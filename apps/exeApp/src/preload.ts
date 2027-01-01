import {
  contextBridge,
  ipcRenderer,
  type IpcRendererEvent,
} from "electron";
import { HISTORY_IPC_CHANNEL } from "./features/history/data/history.data";
import type {
  HistoryListResult,
  HistoryPlayResult,
} from "./features/history/types/history.type";
import { SETUP_IPC_CHANNEL } from "./features/setup/data/setup.data";
import type {
  ChooseKokoroPathResult,
  ModelStatus,
  OpenModelFolderResult,
  ReedAiAppBridge,
  SetupPreferencePatch,
  SetupSettings,
  ShortcutSlot,
  ShortcutUpdateResult,
  VoiceOption,
  VoicePreviewResult,
} from "./features/setup/types/setup.type";

const subscribe = <T>(channel: string, listener: (payload: T) => void): (() => void) => {
  const handlePayload = (_event: IpcRendererEvent, payload: T): void => {
    listener(payload);
  };

  ipcRenderer.on(channel, handlePayload);

  return () => {
    ipcRenderer.removeListener(channel, handlePayload);
  };
};

const appBridge: ReedAiAppBridge = {
  getSettings: (): Promise<SetupSettings> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.getSettings),

  updatePreferences: (patch: SetupPreferencePatch): Promise<SetupSettings> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.updatePreferences, patch),

  onSettingsChanged: (listener: (settings: SetupSettings) => void): (() => void) =>
    subscribe(SETUP_IPC_CHANNEL.settingsChanged, listener),

  beginShortcutCapture: (slot?: ShortcutSlot): Promise<void> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.beginShortcutCapture, slot),

  cancelShortcutCapture: (slot?: ShortcutSlot): Promise<SetupSettings> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.cancelShortcutCapture, slot),

  setShortcut: (
    accelerator: string,
    slot?: ShortcutSlot
  ): Promise<ShortcutUpdateResult> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.setShortcut, accelerator, slot),

  clearShortcut: (slot?: ShortcutSlot): Promise<ShortcutUpdateResult> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.clearShortcut, slot),

  getModelStatus: (): Promise<ModelStatus> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.getModelStatus),

  startModelDownload: (): Promise<ModelStatus> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.startModelDownload),

  cancelModelDownload: (): Promise<ModelStatus> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.cancelModelDownload),

  onModelStatus: (listener: (status: ModelStatus) => void): (() => void) =>
    subscribe(SETUP_IPC_CHANNEL.modelStatus, listener),

  openModelFolder: (): Promise<OpenModelFolderResult> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.openModelFolder),

  chooseKokoroPath: (): Promise<ChooseKokoroPathResult> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.chooseKokoroPath),

  getVoices: (): Promise<VoiceOption[]> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.getVoices),

  previewVoice: (voice: string): Promise<VoicePreviewResult> =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.previewVoice, voice),

  getTranslationStatus: () =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.getTranslationStatus),

  getTranslationLanguages: () =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.getTranslationLanguages),

  installTranslationLanguage: (fromCode: string, toCode: string) =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.installTranslationLanguage, fromCode, toCode),

  uninstallTranslationLanguage: (fromCode: string, toCode: string) =>
    ipcRenderer.invoke(SETUP_IPC_CHANNEL.uninstallTranslationLanguage, fromCode, toCode),

  list: (): Promise<HistoryListResult> =>
    ipcRenderer.invoke(HISTORY_IPC_CHANNEL.list),

  play: (id: string): Promise<HistoryPlayResult> =>
    ipcRenderer.invoke(HISTORY_IPC_CHANNEL.play, id),

  remove: (id: string): Promise<HistoryListResult> =>
    ipcRenderer.invoke(HISTORY_IPC_CHANNEL.remove, id),

  clear: (): Promise<HistoryListResult> =>
    ipcRenderer.invoke(HISTORY_IPC_CHANNEL.clear),

  onChanged: (
    listener: (result: HistoryListResult) => void
  ): (() => void) =>
    subscribe(HISTORY_IPC_CHANNEL.changed, listener),
};

contextBridge.exposeInMainWorld("reedAiApp", appBridge);
