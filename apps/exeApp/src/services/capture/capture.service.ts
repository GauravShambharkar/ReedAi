import { clipboard, type NativeImage } from "electron";
import crypto from "node:crypto";
import { sanitizeText } from "../../shared/text.util";
import { getRuntimeRequire } from "../runtime/runtime.util";

/**
 * Waiting briefly after the global shortcut fires gives the user's fingers
 * time to leave the shortcut modifiers before Ctrl+C is synthesized.
 */
const KEY_RELEASE_DELAY_MS = 130;
const COPY_POLL_INTERVAL_MS = 25;
const COPY_TIMEOUT_MS = 900;
const SENTINEL_PREFIX = "__REEDAI_CLIPBOARD_SENTINEL__";

interface LibnutKeyboard {
  keyTap: (key: string, modifiers?: string | string[]) => void;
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
  | { ok: true; text: string; truncated: boolean }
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
      "Automatic selection capture is currently supported on Windows."
    );
  }
  try {
    const runtimeRequire = getRuntimeRequire();
    const libnut = runtimeRequire(
      "@nut-tree-fork/libnut-win32"
    ) as Partial<LibnutKeyboard>;
    if (typeof libnut.keyTap !== "function") {
      throw new Error("keyTap is unavailable.");
    }
    return libnut as LibnutKeyboard;
  } catch {
    throw new CaptureError(
      "unavailable",
      "The keyboard helper could not be loaded."
    );
  }
};

const snapshotClipboard = (): ClipboardSnapshot => ({
  text: clipboard.readText(),
  html: clipboard.readHTML(),
  rtf: clipboard.readRTF(),
  image: (() => {
    try {
      const image = clipboard.readImage();
      return image && !image.isEmpty() ? image : null;
    } catch {
      return null;
    }
  })(),
  bookmark: (() => {
    try {
      const bookmark = clipboard.readBookmark();
      return bookmark && (bookmark.url || bookmark.title) ? bookmark : null;
    } catch {
      return null;
    }
  })(),
});

/**
 * Restores the clipboard formats ReedAi can safely round-trip through
 * Electron: plain text, HTML, RTF, images, and bookmark URL/title. This runs
 * in a finally block so the user's clipboard survives empty selections and
 * failures too.
 */
const restoreClipboard = (snapshot: ClipboardSnapshot): void => {
  try {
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
  } catch (error) {
    console.error(
      "[capture] Could not restore clipboard:",
      error instanceof Error ? error.message : error
    );
  }
};

const waitForCopiedText = async (sentinel: string): Promise<string | null> => {
  const deadline = Date.now() + COPY_TIMEOUT_MS;
  while (Date.now() < deadline) {
    let text = "";
    try {
      text = clipboard.readText();
    } catch {
      text = "";
    }
    if (text !== sentinel) {
      return text.length > 0 ? text : null;
    }
    await delay(COPY_POLL_INTERVAL_MS);
  }
  return null;
};

/**
 * Captures the current selection in the focused application without taking
 * focus: snapshots the clipboard, writes a sentinel, synthesizes Ctrl+C via
 * the native helper, waits for the clipboard to change, validates/sanitizes
 * the new text, and always restores the previous clipboard afterwards.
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

  try {
    const keyboard = loadKeyboardHelper();
    // Let physical shortcut modifiers come up before simulating Ctrl+C.
    await delay(KEY_RELEASE_DELAY_MS);

    try {
      snapshot = snapshotClipboard();
    } catch {
      throw new CaptureError("unavailable", "The clipboard is not available.");
    }

    const sentinel = `${SENTINEL_PREFIX}${crypto.randomUUID()}__`;
    didModifyClipboard = true;
    clipboard.clear();
    clipboard.writeText(sentinel);

    try {
      keyboard.setKeyboardDelay?.(0);
    } catch {
      // Optional tuning; keyTap still works with the default delay.
    }

    try {
      keyboard.keyTap("c", ["control"]);
    } catch {
      throw new CaptureError(
        "unavailable",
        "Could not send Ctrl+C to read the selection."
      );
    }

    const copiedText = await waitForCopiedText(sentinel);
    if (copiedText === null) {
      return {
        ok: false,
        reason: "empty",
        message: "No readable text was selected.",
      };
    }

    const sanitized = sanitizeText(copiedText);
    if (!sanitized.readable || !sanitized.text) {
      return {
        ok: false,
        reason: "empty",
        message: "No readable text was selected.",
      };
    }

    return {
      ok: true,
      text: sanitized.text,
      truncated: sanitized.truncated,
    };
  } catch (error) {
    if (error instanceof CaptureError) {
      return { ok: false, reason: error.reason, message: error.message };
    }
    console.error(
      "[capture] Selection capture failed:",
      error instanceof Error ? error.message : error
    );
    return {
      ok: false,
      reason: "failed",
      message: "Could not read the selected text.",
    };
  } finally {
    if (snapshot && didModifyClipboard) {
      // Restore only after the sentinel/copied text has been read or timed out.
      restoreClipboard(snapshot);
    }
    captureInFlight = false;
  }
};
