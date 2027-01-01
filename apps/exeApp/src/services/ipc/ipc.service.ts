import { BrowserWindow, clipboard, dialog, ipcMain, screen } from "electron";
import { HISTORY_IPC_CHANNEL } from "../../features/history/data/history.data";
import type { HistoryListResult } from "../../features/history/types/history.type";
import { POPUP_IPC_CHANNEL } from "../../features/player/data/player.data";
import type { PopupCommand } from "../../features/player/types/player.type";
import { SETUP_IPC_CHANNEL } from "../../features/setup/data/setup.data";
import type {
  ChooseKokoroPathResult,
  SetupPreferencePatch,
  ShortcutUpdateResult,
  VoicePreviewResult,
} from "../../features/setup/types/setup.type";
import { isSupportedVoice } from "../../shared/ttsProtocol";
import {
  clearHistory,
  deleteHistoryEntry,
  listHistory,
  subscribeHistoryChanges,
  applyHistoryRetention,
} from "../history/history.service";
import {
  cancelModelDownload,
  getKokoroVoices,
  getModelStatus,
  openKokoroModelFolder,
  setKokoroInstallPath,
  startModelDownload,
  subscribeModelStatus,
} from "../kokoro/kokoro.service";
import {
  getTranslationLanguages,
  getTranslationStatus,
  installTranslationLanguage,
  uninstallTranslationLanguage,
} from "../translation/translation.service";
import {
  cancelPlaybackWork,
  playHistoryEntry,
  previewVoice,
  speakTextDirect,
  stopPlayback,
} from "../playback/playback.service";
import {
  applyStartupMode,
  getSettings,
  updatePreferences,
} from "../settings/settings.service";
import {
  beginShortcutCapture,
  cancelShortcutCapture,
  clearShortcut,
  normalizeShortcutSlot,
  setShortcut,
} from "../shortcut/shortcut.service";
import {
  broadcastPopupPreferences,
  focusMainWindow,
  getPopupAudio,
  getPopupPreferences,
  getPopupSnapshot,
  getTranslationPopupSnapshot,
  hidePopup,
  hideTranslationPopup,
  repositionPopup,
  sendToMainWindow,
  setPopupMouseEvents,
  updatePopupSnapshot,
} from "../window/window.service";

let isRegistered = false;

const handlePopupCommand = (command: PopupCommand): void => {
  switch (command.type) {
    case "togglePlay":
      updatePopupSnapshot((current) => ({
        ...current,
        phase: command.phase,
        positionMs: command.positionMs,
      }));
      break;
    case "seek":
      updatePopupSnapshot((current) => ({
        ...current,
        positionMs: command.positionMs,
      }));
      break;
    case "mute":
      updatePopupSnapshot((current) => ({ ...current, muted: command.muted }));
      break;
    case "ended": {
      const current = getPopupSnapshot();
      updatePopupSnapshot(() => ({
        ...current,
        phase: "done",
        positionMs: current.durationMs,
      }));
      break;
    }
    case "playbackError":
      updatePopupSnapshot((current) => ({
        ...current,
        phase: "error",
        message: command.message || "Could not play the audio.",
      }));
      break;
    case "stop":
      stopPlayback();
      break;
    case "openApp":
      cancelPlaybackWork();
      hidePopup();
      focusMainWindow();
      break;
  }
};

const handlePreferencesUpdate = (patch: unknown) => {
  const nextPatch: SetupPreferencePatch = {};

  if (patch && typeof patch === "object") {
    const candidate = patch as Record<string, unknown>;
    if (
      candidate.timerDisplay === "elapsed" ||
      candidate.timerDisplay === "elapsedTotal"
    ) {
      nextPatch.timerDisplay = candidate.timerDisplay;
    }
    if (
      candidate.badgePosition === "topCenter" ||
      candidate.badgePosition === "bottomCenter"
    ) {
      nextPatch.badgePosition = candidate.badgePosition;
    }
    if (isSupportedVoice(candidate.voice)) {
      nextPatch.voice = candidate.voice;
    }
    if (
      typeof candidate.speechSpeed === "number" &&
      Number.isFinite(candidate.speechSpeed)
    ) {
      nextPatch.speechSpeed = candidate.speechSpeed;
    }
    if (
      typeof candidate.historyLimit === "number" &&
      Number.isFinite(candidate.historyLimit)
    ) {
      nextPatch.historyLimit = candidate.historyLimit;
    }
    if (
      candidate.startupMode === "autoStart" ||
      candidate.startupMode === "manual"
    ) {
      nextPatch.startupMode = candidate.startupMode;
    }
    if (
      typeof candidate.translationSourceLang === "string" &&
      candidate.translationSourceLang.trim().length > 0
    ) {
      nextPatch.translationSourceLang = candidate.translationSourceLang.trim();
    }
    if (
      typeof candidate.translationTargetLang === "string" &&
      candidate.translationTargetLang.trim().length > 0
    ) {
      nextPatch.translationTargetLang = candidate.translationTargetLang.trim();
    }
    if (
      candidate.translationPopupPosition === "topCenter" ||
      candidate.translationPopupPosition === "bottomCenter"
    ) {
      nextPatch.translationPopupPosition = candidate.translationPopupPosition;
    }
    if (
      candidate.translationOutputMode === "popup" ||
      candidate.translationOutputMode === "directAudio"
    ) {
      nextPatch.translationOutputMode = candidate.translationOutputMode;
    }
  }

  const previous = getSettings();
  const next = updatePreferences(nextPatch);
  if (next.historyLimit !== previous.historyLimit) {
    // Lowering the limit trims oldest entries immediately; 0 purges storage.
    applyHistoryRetention();
  }
  if (next.startupMode !== previous.startupMode) {
    applyStartupMode(next.startupMode);
  }
  sendToMainWindow(SETUP_IPC_CHANNEL.settingsChanged, next);
  broadcastPopupPreferences();
  repositionPopup();
  return next;
};

export const registerIpcHandlers = (): void => {
  if (isRegistered) return;
  isRegistered = true;

  ipcMain.handle(POPUP_IPC_CHANNEL.getSnapshot, () => getPopupSnapshot());
  ipcMain.handle(POPUP_IPC_CHANNEL.getAudio, () => getPopupAudio());
  ipcMain.handle(POPUP_IPC_CHANNEL.getPreferences, () => getPopupPreferences());
  ipcMain.on(POPUP_IPC_CHANNEL.command, (_event, command: PopupCommand) =>
    handlePopupCommand(command)
  );
  ipcMain.on(POPUP_IPC_CHANNEL.mouseEvents, (_event, interactive: unknown) =>
    setPopupMouseEvents(interactive === true)
  );

  ipcMain.handle(SETUP_IPC_CHANNEL.getSettings, () => getSettings());
  ipcMain.handle(SETUP_IPC_CHANNEL.updatePreferences, (_event, patch: unknown) =>
    handlePreferencesUpdate(patch)
  );
  ipcMain.handle(SETUP_IPC_CHANNEL.beginShortcutCapture, (_event, slot: unknown) => {
    beginShortcutCapture(normalizeShortcutSlot(slot));
  });
  ipcMain.handle(
    SETUP_IPC_CHANNEL.cancelShortcutCapture,
    (_event, slot: unknown) => {
      cancelShortcutCapture(normalizeShortcutSlot(slot));
      return getSettings();
    }
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.setShortcut,
    (_event, accelerator: unknown, slot: unknown): ShortcutUpdateResult => {
      if (typeof accelerator !== "string") {
        return {
          ok: false,
          settings: getSettings(),
          error: "Invalid shortcut.",
        };
      }

      const result = setShortcut(accelerator, normalizeShortcutSlot(slot));
      if (result.ok) {
        sendToMainWindow(SETUP_IPC_CHANNEL.settingsChanged, result.settings);
      }
      return result;
    }
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.clearShortcut,
    (_event, slot: unknown): ShortcutUpdateResult => {
      const result = clearShortcut(normalizeShortcutSlot(slot));
      if (result.ok) {
        sendToMainWindow(SETUP_IPC_CHANNEL.settingsChanged, result.settings);
      }
      return result;
    }
  );

  ipcMain.handle(SETUP_IPC_CHANNEL.getModelStatus, () => getModelStatus());
  ipcMain.handle(SETUP_IPC_CHANNEL.startModelDownload, () =>
    startModelDownload()
  );
  ipcMain.handle(SETUP_IPC_CHANNEL.cancelModelDownload, () =>
    cancelModelDownload()
  );
  ipcMain.handle(SETUP_IPC_CHANNEL.openModelFolder, () =>
    openKokoroModelFolder()
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.chooseKokoroPath,
    async (event): Promise<ChooseKokoroPathResult> => {
      const owner = BrowserWindow.fromWebContents(event.sender) ?? undefined;
      const dialogOptions: Electron.OpenDialogOptions = {
        title: "Choose Kokoro install folder",
        defaultPath: getModelStatus().installPath || undefined,
        properties: ["openDirectory", "createDirectory"],
      };
      const selection = owner
        ? await dialog.showOpenDialog(owner, dialogOptions)
        : await dialog.showOpenDialog(dialogOptions);

      if (selection.canceled || selection.filePaths.length === 0) {
        return {
          ok: true,
          cancelled: true,
          status: getModelStatus(),
          error: null,
        };
      }

      const selectedPath = selection.filePaths[0];
      if (!selectedPath) {
        return {
          ok: true,
          cancelled: true,
          status: getModelStatus(),
          error: null,
        };
      }

      const result = await setKokoroInstallPath(selectedPath);
      if (result.ok) {
        sendToMainWindow(SETUP_IPC_CHANNEL.settingsChanged, getSettings());
      }
      return {
        ok: result.ok,
        cancelled: false,
        status: result.status,
        error: result.error,
      };
    }
  );
  ipcMain.handle(SETUP_IPC_CHANNEL.getVoices, () => getKokoroVoices());
  ipcMain.handle(SETUP_IPC_CHANNEL.getTranslationStatus, () =>
    getTranslationStatus()
  );
  ipcMain.handle(SETUP_IPC_CHANNEL.getTranslationLanguages, () =>
    getTranslationLanguages()
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.installTranslationLanguage,
    (_event, fromCode: unknown, toCode: unknown) => {
      if (typeof fromCode !== "string" || typeof toCode !== "string") {
        return { ok: false, error: "Invalid language codes." };
      }
      return installTranslationLanguage(fromCode, toCode);
    }
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.uninstallTranslationLanguage,
    (_event, fromCode: unknown, toCode: unknown) => {
      if (typeof fromCode !== "string" || typeof toCode !== "string") {
        return { ok: false, error: "Invalid language codes." };
      }
      return uninstallTranslationLanguage(fromCode, toCode);
    }
  );
  ipcMain.handle(
    SETUP_IPC_CHANNEL.previewVoice,
    async (_event, voice: unknown): Promise<VoicePreviewResult> => {
      if (typeof voice !== "string") {
        return { ok: false, error: "Invalid voice." };
      }
      return previewVoice(voice);
    }
  );

  ipcMain.handle(HISTORY_IPC_CHANNEL.list, (): HistoryListResult =>
    listHistory()
  );
  ipcMain.handle(HISTORY_IPC_CHANNEL.play, (_event, id: unknown) => {
    if (typeof id !== "string" || !id) {
      return { ok: false, error: "Invalid history entry." };
    }
    return playHistoryEntry(id);
  });
  ipcMain.handle(HISTORY_IPC_CHANNEL.remove, (_event, id: unknown) => {
    if (typeof id !== "string" || !id) return listHistory();
    return deleteHistoryEntry(id);
  });
  ipcMain.handle(HISTORY_IPC_CHANNEL.clear, (): HistoryListResult =>
    clearHistory()
  );

  ipcMain.handle("translationPopup:getSnapshot", () =>
    getTranslationPopupSnapshot()
  );
  ipcMain.on("translationPopup:close", () => hideTranslationPopup());
  ipcMain.on("translationPopup:speak", (_event, payload: unknown) => {
    if (payload && typeof payload === "object") {
      const { text, targetLang } = payload as {
        text?: unknown;
        targetLang?: unknown;
      };
      if (typeof text === "string" && text.trim()) {
        void speakTextDirect(
          text.trim(),
          typeof targetLang === "string" ? targetLang : undefined
        );
      }
    }
  });
  ipcMain.on("translationPopup:copy", (_event, text: unknown) => {
    if (typeof text === "string" && text.length > 0) {
      clipboard.writeText(text);
    }
  });

  subscribeModelStatus((status) => {
    sendToMainWindow(SETUP_IPC_CHANNEL.modelStatus, status);
  });

  subscribeHistoryChanges((result) => {
    sendToMainWindow(HISTORY_IPC_CHANNEL.changed, result);
  });

  screen.on("display-metrics-changed", repositionPopup);
  screen.on("display-added", repositionPopup);
  screen.on("display-removed", repositionPopup);
};
