import { clipboard, type NativeImage } from "electron";
import { execFile } from "node:child_process";
import crypto from "node:crypto";
import { sanitizeText } from "../../shared/text.util";
import { getRuntimeRequire } from "../runtime/runtime.util";

/**
 * Waiting briefly after the global shortcut fires gives the user's fingers
 * time to leave the shortcut modifiers before Ctrl+C is synthesized.
 */
const KEY_RELEASE_DELAY_MS = 70;
/** Extra settle window after explicitly clearing modifier state. */
const MODIFIER_SETTLE_DELAY_MS = 45;
const COPY_POLL_INTERVAL_MS = 15;
/** Time to wait for the first Ctrl+C attempt before retrying once. */
const COPY_FIRST_ATTEMPT_TIMEOUT_MS = 750;
/** Time to wait after the retry. Kept short so empty selections fail fast. */
const COPY_RETRY_TIMEOUT_MS = 1_250;
const CLIPBOARD_RESTORE_DELAYS_MS = [0, 35, 90] as const;
const SENTINEL_PREFIX = "__REEDAI_CLIPBOARD_SENTINEL__";

interface LibnutKeyboard {
  keyTap: (key: string, modifiers?: string | string[]) => void;
  keyToggle?: (key: string, down: "down" | "up") => void;
  setKeyboardDelay?: (delayMs: number) => void;
}

interface ClipboardBookmark {
  title: string;
  url: string;
}

interface ClipboardSnapshot {
  text: string;
  html: string;
  rtf: string;
  image: NativeImage | null;
  bookmark: ClipboardBookmark | null;
}

export type CaptureFailureReason = "busy" | "empty" | "unavailable" | "failed";

export type CaptureResult =
  | { ok: true; text: string; truncated: boolean; warning?: string }
  | { ok: false; reason: CaptureFailureReason; message: string };

class CaptureError extends Error {
  readonly reason: CaptureFailureReason;

  constructor(reason: CaptureFailureReason, message: string) {
    super(message);
    this.name = "CaptureError";
    this.reason = reason;
  }
}

const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms);
  });

let captureInFlight = false;

export const isSelectionCaptureInFlight = (): boolean => captureInFlight;

const loadKeyboardHelper = (): LibnutKeyboard => {
  if (process.platform !== "win32") {
    throw new CaptureError(
      "unavailable",
      "Automatic selection capture is currently supported on Windows.",
    );
  }
  try {
    const runtimeRequire = getRuntimeRequire();
    const libnut = runtimeRequire(
      "@nut-tree-fork/libnut-win32",
    ) as Partial<LibnutKeyboard>;
    if (typeof libnut.keyTap === "function") {
      return libnut as LibnutKeyboard;
    }
  } catch (error) {
    console.warn(
      "[capture] libnut unavailable, using PowerShell SendKeys fallback:",
      error instanceof Error ? error.message : error
    );
  }

  return {
    keyTap: (key: string, modifiers?: string | string[]) => {
      const mods = Array.isArray(modifiers)
        ? modifiers
        : modifiers
          ? [modifiers]
          : [];
      if (key.toLowerCase() === "c" && mods.includes("control")) {
        execFile(
          "powershell.exe",
          [
            "-NoProfile",
            "-NonInteractive",
            "-Command",
            "(New-Object -ComObject WScript.Shell).SendKeys('^c')",
          ],
          { windowsHide: true }
        );
      }
    },
  };
};

/**
 * Snapshots every clipboard format ReedAi can round-trip through Electron.
 * Individual format reads are guarded so a single unsupported format never
 * aborts the capture.
 */
const snapshotClipboard = (): ClipboardSnapshot => {
  const safeRead = <T>(read: () => T, fallback: T): T => {
    try {
      return read();
    } catch {
      return fallback;
    }
  };

  const text = safeRead(() => clipboard.readText(), "");
  const html = safeRead(() => clipboard.readHTML(), "");
  const rtf = safeRead(() => clipboard.readRTF(), "");
  const image = safeRead(() => {
    const value = clipboard.readImage();
    return value && !value.isEmpty() ? value : null;
  }, null);
  const bookmark = safeRead(() => {
    const value = clipboard.readBookmark();
    return value && (value.url || value.title) ? value : null;
  }, null);

  return { text, html, rtf, image, bookmark };
};

const writeClipboardSnapshot = (snapshot: ClipboardSnapshot): void => {
  clipboard.clear();
  const data: Electron.Data = {};
  if (snapshot.text) data.text = snapshot.text;
  if (snapshot.html) data.html = snapshot.html;
  if (snapshot.rtf) data.rtf = snapshot.rtf;
  if (snapshot.image) data.image = snapshot.image;
  if (snapshot.bookmark) {
    if (!data.text) data.text = snapshot.bookmark.url;
    if (snapshot.bookmark.title) data.bookmark = snapshot.bookmark.title;
  }
  if (Object.keys(data).length > 0) {
    clipboard.write(data);
  }
};

/**
 * Restores the clipboard in a finally block so the user's clipboard survives
 * empty selections and failures too. Retries once because Windows apps can
 * briefly hold the clipboard open right after a copy.
 */
const restoreClipboard = async (snapshot: ClipboardSnapshot): Promise<boolean> => {
  let lastError: unknown = null;
  for (let attempt = 0; attempt < CLIPBOARD_RESTORE_DELAYS_MS.length; attempt += 1) {
    const waitMs = CLIPBOARD_RESTORE_DELAYS_MS[attempt];
    if (waitMs > 0) await delay(waitMs);
    try {
      writeClipboardSnapshot(snapshot);
      return true;
    } catch (error) {
      lastError = error;
    }
  }
  console.error(
    "[capture] Could not restore clipboard:",
    lastError instanceof Error ? lastError.message : lastError,
  );
  return false;
};

/**
 * Releases modifiers that may still be physically held from the global
 * shortcut. Without this, the synthetic keyTap("c", ["control"]) becomes
 * Ctrl+Shift+C (browser inspect element) or Ctrl+Alt+C in other apps.
 */
const releaseHeldModifiers = (keyboard: LibnutKeyboard): void => {
  if (typeof keyboard.keyToggle !== "function") return;
  const modifierKeys = [
    "control",
    "shift",
    "alt",
    "win",
    "meta",
    "command",
    "fn",
  ];
  for (const key of modifierKeys) {
    try {
      keyboard.keyToggle(key, "up");
    } catch {
      // The helper throws for modifiers it does not support on this platform.
    }
  }
};

const triggerCopy = (keyboard: LibnutKeyboard): void => {
  // Make sure no modifier carried over from the previous attempt either.
  releaseHeldModifiers(keyboard);
  keyboard.keyTap("c", ["control"]);
};

type CopyPollResult =
  | { status: "copied"; text: string }
  | { status: "empty" }
  | { status: "timeout" };

const waitForCopiedText = async (
  sentinel: string,
  timeoutMs: number,
): Promise<CopyPollResult> => {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    let text = "";
    try {
      text = clipboard.readText();
    } catch {
      text = "";
    }
    if (text !== sentinel) {
      return text.length > 0 ? { status: "copied", text } : { status: "empty" };
    }
    await delay(COPY_POLL_INTERVAL_MS);
  }
  return { status: "timeout" };
};

/**
 * Captures the current selection in the focused application without taking
 * focus: snapshots the clipboard, writes a sentinel, clears held shortcut
 * modifiers, synthesizes a clean Ctrl+C via the native helper, waits for the
 * clipboard to change (with one retry for slow apps), validates/sanitizes the
 * new text, and always restores the previous clipboard afterwards.
 */
export const captureSelectedText = async (): Promise<CaptureResult> => {
  if (captureInFlight) {
    return {
      ok: false,
      reason: "busy",
      message: "A selection is already being captured.",
    };
  }

  captureInFlight = true;
  let snapshot: ClipboardSnapshot | null = null;
  let didModifyClipboard = false;
  let result: CaptureResult;

  try {
    const keyboard = loadKeyboardHelper();
    // Let physical shortcut modifiers come up before simulating Ctrl+C.
    await delay(KEY_RELEASE_DELAY_MS);

    snapshot = snapshotClipboard();

    const sentinel = `${SENTINEL_PREFIX}${crypto.randomUUID()}__`;
    try {
      clipboard.clear();
      clipboard.writeText(sentinel);
    } catch {
      throw new CaptureError(
        "unavailable",
        "The clipboard is not available.",
      );
    }
    didModifyClipboard = true;

    releaseHeldModifiers(keyboard);
    await delay(MODIFIER_SETTLE_DELAY_MS);

    try {
      keyboard.setKeyboardDelay?.(0);
    } catch {
      // Optional tuning; keyTap still works with the default delay.
    }

    try {
      triggerCopy(keyboard);
    } catch {
      throw new CaptureError(
        "unavailable",
        "Could not send Ctrl+C to read the selection.",
      );
    }

    let copied = await waitForCopiedText(
      sentinel,
      COPY_FIRST_ATTEMPT_TIMEOUT_MS,
    );

    // Some applications update the clipboard slowly or only respond once
    // physical shortcut keys have fully cleared. Retry once if nothing arrived.
    if (copied.status === "timeout") {
      try {
        triggerCopy(keyboard);
      } catch {
        throw new CaptureError(
          "unavailable",
          "Could not send Ctrl+C to read the selection.",
        );
      }
      copied = await waitForCopiedText(sentinel, COPY_RETRY_TIMEOUT_MS);
    }

    if (copied.status === "empty") {
      result = {
        ok: false,
        reason: "empty",
        message: "No readable text was selected.",
      };
    } else if (copied.status === "timeout") {
      result = {
        ok: false,
        reason: "empty",
        message:
          "No readable text was selected. Select text and make sure the app allows copying.",
      };
    } else {
      const sanitized = sanitizeText(copied.text);
      result =
        sanitized.readable && sanitized.text
          ? {
              ok: true,
              text: sanitized.text,
              truncated: sanitized.truncated,
            }
          : {
              ok: false,
              reason: "empty",
              message: "No readable text was selected.",
            };
    }
  } catch (error) {
    if (error instanceof CaptureError) {
      result = { ok: false, reason: error.reason, message: error.message };
    } else {
      console.error(
        "[capture] Selection capture failed:",
        error instanceof Error ? error.message : error,
      );
      result = {
        ok: false,
        reason: "failed",
        message: "Could not read the selected text.",
      };
    }
  } finally {
    if (snapshot && didModifyClipboard) {
      // Restore only after the sentinel/copied text has been read or timed out.
      const restored = await restoreClipboard(snapshot);
      if (!restored) {
        if (result.ok) {
          result.warning =
            "The selected text was captured, but the previous clipboard could not be restored.";
        }
        console.error(
          "[capture] Clipboard restoration failed; previous clipboard may be lost.",
        );
      }
    }
    captureInFlight = false;
  }
  return result;
};
