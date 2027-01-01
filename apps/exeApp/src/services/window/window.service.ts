import { BrowserWindow } from "electron";
import {
  POPUP_IPC_CHANNEL,
  POPUP_LAYOUT,
} from "../../features/player/data/player.data";
import type {
  PopupAudioPayload,
  PopupPreferences,
  PopupSnapshot,
} from "../../features/player/types/player.type";
import type { TranslationPopupSnapshot } from "../../translationPreload";
import {
  getPopupDisplay,
  getPopupPosition,
} from "../../utils/display/popupPosition.util";
import { hardenWindowContents } from "../../utils/security/hardening.util";
import { getSettings } from "../settings/settings.service";

declare const POPUP_WINDOW_WEBPACK_ENTRY: string;
declare const POPUP_WINDOW_PRELOAD_WEBPACK_ENTRY: string;
declare const TRANSLATION_WINDOW_WEBPACK_ENTRY: string;
declare const TRANSLATION_WINDOW_PRELOAD_WEBPACK_ENTRY: string;

let popupWindow: BrowserWindow | null = null;
let popupSnapshot: PopupSnapshot = createIdleSnapshot();
let popupAudio: PopupAudioPayload | null = null;
let mainWindow: BrowserWindow | null = null;
let createMainWindowFactory: (() => BrowserWindow) | null = null;
let isQuitting = false;
let popupInteractive = false;
let lastPopupDisplayId: number | null = null;

const setPopupPassthrough = (win: BrowserWindow): void => {
  try {
    win.setIgnoreMouseEvents(true, { forward: true });
  } catch {
    // Window may be in the middle of being destroyed.
  }
};

/**
 * Transparent regions of the popup must pass clicks through to the app below.
 * The renderer enables hit testing only while the pointer is over the badge.
 */
export const setPopupMouseEvents = (interactive: boolean): void => {
  if (
    !popupWindow ||
    popupWindow.isDestroyed() ||
    !popupWindow.isVisible() ||
    popupInteractive === interactive
  ) {
    return;
  }

  popupInteractive = interactive;
  try {
    popupWindow.setIgnoreMouseEvents(!interactive, { forward: true });
  } catch {
    popupInteractive = false;
  }
};

function createIdleSnapshot(): PopupSnapshot {
  return {
    phase: "idle",
    peaks: [],
    durationMs: 0,
    positionMs: 0,
    muted: false,
    message: null,
    truncated: false,
    playbackId: null,
    voice: null,
  };
}

export const getPopupPreferences = (): PopupPreferences => {
  const settings = getSettings();
  return {
    timerDisplay: settings.timerDisplay,
    badgePosition: settings.badgePosition,
  };
};

const positionPopup = (win: BrowserWindow, force = false): void => {
  const display = getPopupDisplay();
  // Snapshot/phase updates on an already-visible badge must not call
  // setPosition again: on Windows each call can round the transparent window
  // to a slightly different pixel and make the badge drift left/right.
  if (!force && win.isVisible() && lastPopupDisplayId === display.id) {
    return;
  }

  const bounds = win.getBounds();
  const { x, y } = getPopupPosition(
    getSettings().badgePosition,
    {
      width: bounds.width,
      height: bounds.height,
    },
    display
  );
  win.setPosition(x, y, false);
  lastPopupDisplayId = display.id;
};

const sendPopupPreferences = (win: BrowserWindow): void => {
  if (win.webContents.isLoading()) return;
  win.webContents.send(POPUP_IPC_CHANNEL.preferences, getPopupPreferences());
};

const sendPopupAudio = (win: BrowserWindow): void => {
  if (win.webContents.isLoading()) return;
  win.webContents.send(POPUP_IPC_CHANNEL.audio, popupAudio);
};

const ensurePopupWindow = (): BrowserWindow => {
  if (popupWindow && !popupWindow.isDestroyed()) return popupWindow;

  const win = new BrowserWindow({
    width: POPUP_LAYOUT.windowWidthPx,
    height: POPUP_LAYOUT.windowHeightPx,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    resizable: false,
    movable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    roundedCorners: false,
    acceptFirstMouse: true,
    show: false,
    // Keep the badge from ever becoming the foreground window, which would
    // steal focus from the app whose selected text is being captured.
    focusable: true,
    webPreferences: {
      preload: POPUP_WINDOW_PRELOAD_WEBPACK_ENTRY,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
      backgroundThrottling: false,
      autoplayPolicy: "no-user-gesture-required",
    },
  });

  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  popupInteractive = false;
  setPopupPassthrough(win);

  win.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      win.hide();
    }
  });

  win.webContents.on("did-finish-load", () => {
    if (win.isDestroyed()) return;
    win.webContents.send(POPUP_IPC_CHANNEL.snapshot, popupSnapshot);
    win.webContents.send(POPUP_IPC_CHANNEL.preferences, getPopupPreferences());
    sendPopupAudio(win);
  });

  hardenWindowContents(win, POPUP_WINDOW_WEBPACK_ENTRY);
  win.loadURL(POPUP_WINDOW_WEBPACK_ENTRY);
  popupWindow = win;
  return win;
};

export const getPopupSnapshot = (): PopupSnapshot => popupSnapshot;

export const getPopupAudio = (): PopupAudioPayload | null => popupAudio;

export const isPopupVisible = (): boolean =>
  Boolean(
    popupWindow &&
      !popupWindow.isDestroyed() &&
      popupWindow.isVisible()
  );

/**
 * Publishes the WAV payload for the current playback. Kept on a separate IPC
 * channel so frequent lightweight snapshot updates never resend audio bytes.
 */
export const setPopupAudio = (payload: PopupAudioPayload | null): void => {
  popupAudio = payload;
  if (
    popupWindow &&
    !popupWindow.isDestroyed() &&
    !popupWindow.webContents.isLoading()
  ) {
    popupWindow.webContents.send(POPUP_IPC_CHANNEL.audio, payload);
  }
};

export const broadcastPopupSnapshot = (snapshot: PopupSnapshot): void => {
  popupSnapshot = snapshot;
  if (
    popupWindow &&
    !popupWindow.isDestroyed() &&
    !popupWindow.webContents.isLoading()
  ) {
    popupWindow.webContents.send(POPUP_IPC_CHANNEL.snapshot, snapshot);
  }
};

export const updatePopupSnapshot = (
  updater: (current: PopupSnapshot) => PopupSnapshot
): void => {
  broadcastPopupSnapshot(updater(popupSnapshot));
};

/**
 * Shows the floating badge. Only the future TTS request pipeline should call
 * this when synthesis starts; app launch and focusing never open the badge.
 */
export const showPopup = (snapshot: PopupSnapshot): void => {
  hideTranslationPopup();
  const win = ensurePopupWindow();
  const wasVisible = win.isVisible();
  popupSnapshot = snapshot;
  positionPopup(win, !wasVisible);

  if (!win.webContents.isLoading()) {
    win.webContents.send(POPUP_IPC_CHANNEL.snapshot, snapshot);
    sendPopupPreferences(win);
  }

  if (win.isVisible()) {
    win.moveTop();
    return;
  }

  popupInteractive = false;
  setPopupPassthrough(win);
  win.showInactive();
};

export const hidePopup = (): void => {
  popupSnapshot = createIdleSnapshot();
  popupAudio = null;
  popupInteractive = false;
  if (!popupWindow || popupWindow.isDestroyed()) return;

  setPopupPassthrough(popupWindow);
  if (!popupWindow.webContents.isLoading()) {
    popupWindow.webContents.send(POPUP_IPC_CHANNEL.snapshot, popupSnapshot);
  }
  popupWindow.hide();
};

export const repositionPopup = (): void => {
  if (popupWindow && !popupWindow.isDestroyed() && popupWindow.isVisible()) {
    positionPopup(popupWindow, true);
  }
};

export const broadcastPopupPreferences = (): void => {
  if (!popupWindow || popupWindow.isDestroyed()) return;
  sendPopupPreferences(popupWindow);
};

export const sendPopupSkip = (deltaMs: number): void => {
  if (
    !popupWindow ||
    popupWindow.isDestroyed() ||
    !popupWindow.isVisible() ||
    popupWindow.webContents.isLoading()
  ) {
    return;
  }
  popupWindow.webContents.send(POPUP_IPC_CHANNEL.skip, deltaMs);
};

let translationWindow: BrowserWindow | null = null;
let translationSnapshot: TranslationPopupSnapshot = {
  visible: false,
  sourceLang: "en",
  targetLang: "hi",
  translatedText: "",
  voiceSupported: false,
  error: null,
};

const ensureTranslationWindow = (): BrowserWindow => {
  if (translationWindow && !translationWindow.isDestroyed()) {
    return translationWindow;
  }

  const win = new BrowserWindow({
    width: 392,
    height: 180,
    frame: false,
    transparent: true,
    backgroundColor: "#00000000",
    resizable: false,
    movable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    hasShadow: false,
    roundedCorners: false,
    show: false,
    focusable: true,
    webPreferences: {
      preload: TRANSLATION_WINDOW_PRELOAD_WEBPACK_ENTRY,
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });

  win.setAlwaysOnTop(true, "screen-saver");
  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.on("close", (e) => {
    if (!isQuitting) {
      e.preventDefault();
      win.hide();
    }
  });
  win.webContents.on("did-finish-load", () => {
    if (!win.isDestroyed()) {
      win.webContents.send("translationPopup:snapshot", translationSnapshot);
    }
  });
  win.loadURL(TRANSLATION_WINDOW_WEBPACK_ENTRY);
  translationWindow = win;
  return win;
};

export const getTranslationPopupSnapshot = (): TranslationPopupSnapshot =>
  translationSnapshot;

export const showTranslationPopup = (
  next: Omit<TranslationPopupSnapshot, "visible">
): void => {
  hidePopup();
  translationSnapshot = { ...next, visible: true };
  const win = ensureTranslationWindow();
  const bounds = win.getBounds();
  const { x, y } = getPopupPosition(getSettings().translationPopupPosition, {
    width: bounds.width,
    height: bounds.height,
  });
  win.setPosition(x, y, false);
  if (!win.webContents.isLoading()) {
    win.webContents.send("translationPopup:snapshot", translationSnapshot);
  }
  if (win.isVisible()) win.moveTop();
  else win.showInactive();
};

export const hideTranslationPopup = (): void => {
  translationSnapshot = { ...translationSnapshot, visible: false };
  if (translationWindow && !translationWindow.isDestroyed()) {
    if (!translationWindow.webContents.isLoading()) {
      translationWindow.webContents.send(
        "translationPopup:snapshot",
        translationSnapshot
      );
    }
    translationWindow.hide();
  }
};

export const setMainWindow = (win: BrowserWindow | null): void => {
  mainWindow = win;
};

export const setMainWindowFactory = (factory: () => BrowserWindow): void => {
  createMainWindowFactory = factory;
};

export const sendToMainWindow = (channel: string, payload: unknown): void => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send(channel, payload);
};

/**
 * Focuses the setup window, recreating it if it was destroyed unexpectedly
 * (e.g. by `window.close()` from the renderer) so tray clicks and second
 * launches always bring ReedAi back.
 */
export const focusMainWindow = (): void => {
  if (isQuitting) return;

  if (!mainWindow || mainWindow.isDestroyed()) {
    if (!createMainWindowFactory) return;
    createMainWindowFactory();
  }

  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
};

export const setPopupQuitting = (quitting: boolean): void => {
  isQuitting = quitting;
};

export const destroyPopup = (): void => {
  if (popupWindow && !popupWindow.isDestroyed()) {
    popupWindow.destroy();
  }
  popupWindow = null;
  popupInteractive = false;
  lastPopupDisplayId = null;
};
