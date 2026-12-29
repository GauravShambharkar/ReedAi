import { globalShortcut } from "electron";
import type { ShortcutUpdateResult } from "../../features/setup/types/setup.type";
import { getSettings, updateSettings } from "../settings/settings.service";

let triggerHandler: () => void = () => undefined;
let isCapturing = false;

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

const tryRegisterAccelerator = (accelerator: string): boolean => {
  try {
    return globalShortcut.register(accelerator, () => {
      triggerHandler();
    });
  } catch {
    return false;
  }
};

export const initShortcutService = (onTrigger: () => void): void => {
  triggerHandler = onTrigger;

  const { shortcut } = getSettings();
  if (!shortcut) return;

  if (!tryRegisterAccelerator(shortcut)) {
    updateSettings({ shortcut: null });
  }
};

export const beginShortcutCapture = (): void => {
  if (isCapturing) return;

  isCapturing = true;
  unregisterAccelerator(getSettings().shortcut);
};

export const cancelShortcutCapture = (): void => {
  if (!isCapturing) return;

  isCapturing = false;
  const { shortcut } = getSettings();
  if (shortcut && !tryRegisterAccelerator(shortcut)) {
    updateSettings({ shortcut: null });
  }
};

export const setShortcut = (accelerator: string): ShortcutUpdateResult => {
  const candidate = accelerator.trim();
  if (!candidate) {
    return {
      ok: false,
      settings: getSettings(),
      error: "Press a key combination with at least one modifier.",
    };
  }

  const previous = getSettings().shortcut;
  unregisterAccelerator(previous);

  if (!tryRegisterAccelerator(candidate)) {
    if (previous) tryRegisterAccelerator(previous);
    isCapturing = false;
    return {
      ok: false,
      settings: getSettings(),
      error: "That shortcut is already in use by another application.",
    };
  }

  isCapturing = false;
  const next = updateSettings({ shortcut: candidate });
  return { ok: true, settings: next, error: null };
};

export const clearShortcut = (): ShortcutUpdateResult => {
  const previous = getSettings().shortcut;
  unregisterAccelerator(previous);
  isCapturing = false;
  const next = updateSettings({ shortcut: null });
  return { ok: true, settings: next, error: null };
};

export const unregisterAllShortcuts = (): void => {
  globalShortcut.unregisterAll();
};
