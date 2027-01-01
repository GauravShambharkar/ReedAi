import { globalShortcut } from "electron";
import type {
  SetupSettings,
  ShortcutSlot,
  ShortcutUpdateResult,
} from "../../features/setup/types/setup.type";
import { getSettings, updateSettings } from "../settings/settings.service";

export interface ShortcutHandlers {
  onSpeak: () => void;
  onSkipBack?: () => void;
  onSkipForward?: () => void;
  onTranslate?: () => void;
}

const SLOT_SETTING_KEY: Record<
  ShortcutSlot,
  "shortcut" | "skipBackShortcut" | "skipForwardShortcut" | "translateShortcut"
> = {
  speak: "shortcut",
  skipBack: "skipBackShortcut",
  skipForward: "skipForwardShortcut",
  translate: "translateShortcut",
};

const ALL_SLOTS: ReadonlyArray<ShortcutSlot> = [
  "speak",
  "skipBack",
  "skipForward",
  "translate",
];

let handlers: ShortcutHandlers = {
  onSpeak: () => undefined,
};
let capturingSlot: ShortcutSlot | null = null;

export const normalizeShortcutSlot = (value: unknown): ShortcutSlot =>
  value === "skipBack" || value === "skipForward" || value === "translate"
    ? value
    : "speak";

const getSlotAccelerator = (
  settings: SetupSettings,
  slot: ShortcutSlot
): string | null => settings[SLOT_SETTING_KEY[slot]];

const setSlotAccelerator = (
  slot: ShortcutSlot,
  accelerator: string | null
): SetupSettings =>
  updateSettings({ [SLOT_SETTING_KEY[slot]]: accelerator });

const invokeSlotHandler = (slot: ShortcutSlot): void => {
  if (slot === "skipBack") {
    handlers.onSkipBack?.();
    return;
  }
  if (slot === "skipForward") {
    handlers.onSkipForward?.();
    return;
  }
  if (slot === "translate") {
    handlers.onTranslate?.();
    return;
  }
  handlers.onSpeak();
};

const isAcceleratorRegistered = (accelerator: string): boolean => {
  try {
    return globalShortcut.isRegistered(accelerator);
  } catch {
    return false;
  }
};

const unregisterAccelerator = (accelerator: string | null): void => {
  if (!accelerator) return;

  try {
    if (globalShortcut.isRegistered(accelerator)) {
      globalShortcut.unregister(accelerator);
    }
  } catch {
    // Electron throws for malformed accelerators; nothing to unregister.
  }
};

const tryRegisterAccelerator = (
  accelerator: string,
  slot: ShortcutSlot
): boolean => {
  try {
    return globalShortcut.register(accelerator, () => {
      invokeSlotHandler(slot);
    });
  } catch {
    return false;
  }
};

/**
 * Asks Electron's globalShortcut registry whether the accelerator can be
 * claimed right now. Registering a temporary no-op handler and immediately
 * unregistering it catches OS-reserved combos and shortcuts owned by other
 * applications, not just ReedAi's own slots.
 */
export const isShortcutAvailable = (accelerator: string): boolean => {
  const candidate = accelerator.trim();
  if (!candidate) return false;
  if (isAcceleratorRegistered(candidate)) return false;

  try {
    const registered = globalShortcut.register(candidate, () => undefined);
    if (!registered) return false;
    globalShortcut.unregister(candidate);
    return true;
  } catch {
    return false;
  }
};

const MODIFIER_TOKENS = new Set([
  "command",
  "cmd",
  "control",
  "ctrl",
  "commandorcontrol",
  "cmdorctrl",
  "alt",
  "option",
  "altgr",
  "shift",
  "super",
  "meta",
]);

const NAMED_KEY_TOKENS = new Set([
  "space",
  "tab",
  "return",
  "enter",
  "backspace",
  "delete",
  "insert",
  "home",
  "end",
  "pageup",
  "pagedown",
  "up",
  "down",
  "left",
  "right",
  "escape",
  "esc",
  "plus",
  "-",
  "=",
  "[",
  "]",
  "\\",
  ";",
  "'",
  ",",
  ".",
  "/",
  "`",
  "+",
]);

const splitAcceleratorTokens = (accelerator: string): string[] => {
  const raw = accelerator.trim();
  if (raw.endsWith("++")) {
    return [...raw.slice(0, -2).split("+").filter(Boolean), "+"];
  }
  return raw.split("+").filter(Boolean);
};

/**
 * Rejects malformed accelerators before they reach Electron. Some invalid key
 * names still make globalShortcut.register() return true on Windows, leaving
 * a saved shortcut that can never fire.
 */
const isValidAccelerator = (accelerator: string): boolean => {
  const tokens = splitAcceleratorTokens(accelerator);
  if (tokens.length === 0) return false;

  const key = tokens[tokens.length - 1];
  const modifiers = tokens.slice(0, -1).map((token) => token.toLowerCase());
  if (modifiers.some((token) => !MODIFIER_TOKENS.has(token))) return false;
  if (new Set(modifiers).size !== modifiers.length) return false;

  const lowerKey = key.toLowerCase();
  const isFunctionKey = /^f([1-9]|1[0-9]|2[0-4])$/.test(lowerKey);
  const isSingleKey = /^[a-z0-9]$/.test(lowerKey);
  const isNamedKey = NAMED_KEY_TOKENS.has(lowerKey);
  if (!isFunctionKey && !isSingleKey && !isNamedKey) return false;
  if (modifiers.length === 0 && !isFunctionKey) return false;
  return true;
};

/** Copy must keep working normally, so it can never be a ReedAi shortcut. */
const isReservedAccelerator = (accelerator: string): boolean => {
  const normalized = accelerator
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/commandorcontrol|cmdorctrl/g, "control");
  return normalized === "control+c";
};

const registerSlotAccelerator = (
  settings: SetupSettings,
  slot: ShortcutSlot
): void => {
  const accelerator = getSlotAccelerator(settings, slot);
  if (!accelerator || isAcceleratorRegistered(accelerator)) return;
  if (!tryRegisterAccelerator(accelerator, slot)) {
    setSlotAccelerator(slot, null);
  }
};

/**
 * Restores every configured shortcut from persisted settings. Used after a
 * recording session, during which all of ReedAi's global shortcuts are
 * suspended so pressing another ReedAi combo can't fire an action.
 */
const restoreAllShortcuts = (): void => {
  const settings = getSettings();
  for (const slot of ALL_SLOTS) {
    registerSlotAccelerator(settings, slot);
  }
};

const restoreOtherShortcuts = (skipSlot: ShortcutSlot): void => {
  const settings = getSettings();
  for (const slot of ALL_SLOTS) {
    if (slot === skipSlot) continue;
    registerSlotAccelerator(settings, slot);
  }
};

export const initShortcutService = (
  nextHandlers: (() => void) | ShortcutHandlers
): void => {
  handlers =
    typeof nextHandlers === "function"
      ? { onSpeak: nextHandlers }
      : nextHandlers;

  restoreAllShortcuts();
};

export const beginShortcutCapture = (slot: ShortcutSlot = "speak"): void => {
  if (capturingSlot === slot) return;

  if (capturingSlot !== null) {
    cancelShortcutCapture(capturingSlot);
  }

  capturingSlot = slot;
  const settings = getSettings();
  for (const otherSlot of ALL_SLOTS) {
    unregisterAccelerator(getSlotAccelerator(settings, otherSlot));
  }
};

export const cancelShortcutCapture = (slot?: ShortcutSlot): void => {
  if (capturingSlot === null) return;
  const targetSlot = slot ?? capturingSlot;
  if (targetSlot !== capturingSlot) return;

  capturingSlot = null;
  restoreAllShortcuts();
};

export const setShortcut = (
  accelerator: string,
  slot: ShortcutSlot = "speak"
): ShortcutUpdateResult => {
  const candidate = accelerator.trim();
  const settings = getSettings();
  if (!candidate) {
    return {
      ok: false,
      settings,
      error: "Press a key combination with at least one modifier.",
    };
  }

  if (!isValidAccelerator(candidate)) {
    cancelShortcutCapture(slot);
    return {
      ok: false,
      settings: getSettings(),
      error: "That isn't a valid shortcut combination.",
    };
  }

  if (isReservedAccelerator(candidate)) {
    cancelShortcutCapture(slot);
    return {
      ok: false,
      settings: getSettings(),
      error: "Ctrl+C is reserved so ReedAi never interferes with copying.",
    };
  }

  const normalizedCandidate = candidate.toLowerCase();
  const duplicateSlot = ALL_SLOTS.find((otherSlot) => {
    if (otherSlot === slot) return false;
    const other = getSlotAccelerator(settings, otherSlot);
    return other !== null && other.toLowerCase() === normalizedCandidate;
  });

  if (duplicateSlot) {
    cancelShortcutCapture(slot);
    return {
      ok: false,
      settings: getSettings(),
      error: "That shortcut is already assigned to another ReedAi action.",
    };
  }

  const wasCapturing = capturingSlot !== null;
  const previous = getSlotAccelerator(settings, slot);
  unregisterAccelerator(previous);

  if (
    !isShortcutAvailable(candidate) ||
    !tryRegisterAccelerator(candidate, slot)
  ) {
    capturingSlot = null;
    if (wasCapturing) {
      restoreAllShortcuts();
    } else if (previous) {
      tryRegisterAccelerator(previous, slot);
    }
    return {
      ok: false,
      settings: getSettings(),
      error: "That shortcut is already in use by another application.",
    };
  }

  capturingSlot = null;
  setSlotAccelerator(slot, candidate);
  if (wasCapturing) {
    restoreOtherShortcuts(slot);
  }
  return { ok: true, settings: getSettings(), error: null };
};

export const clearShortcut = (
  slot: ShortcutSlot = "speak"
): ShortcutUpdateResult => {
  const previous = getSlotAccelerator(getSettings(), slot);
  unregisterAccelerator(previous);
  const wasCapturingThisSlot = capturingSlot === slot;
  if (wasCapturingThisSlot) capturingSlot = null;
  setSlotAccelerator(slot, null);
  if (wasCapturingThisSlot) restoreOtherShortcuts(slot);
  return { ok: true, settings: getSettings(), error: null };
};

export const unregisterAllShortcuts = (): void => {
  globalShortcut.unregisterAll();
};
