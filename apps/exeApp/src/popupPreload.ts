import {
  contextBridge,
  ipcRenderer,
  type IpcRendererEvent,
} from "electron";
import { POPUP_IPC_CHANNEL } from "./features/player/data/player.data";
import type {
  PopupAudioPayload,
  PopupCommand,
  PopupPreferences,
  PopupSnapshot,
  ReedAiPopupBridge,
} from "./features/player/types/player.type";

const popupBridge: ReedAiPopupBridge = {
  getSnapshot: (): Promise<PopupSnapshot> =>
    ipcRenderer.invoke(POPUP_IPC_CHANNEL.getSnapshot),

  getAudio: (): Promise<PopupAudioPayload | null> =>
    ipcRenderer.invoke(POPUP_IPC_CHANNEL.getAudio),

  sendCommand: (command: PopupCommand): void => {
    ipcRenderer.send(POPUP_IPC_CHANNEL.command, command);
  },

  onSnapshot: (listener: (snapshot: PopupSnapshot) => void): (() => void) => {
    const handleSnapshot = (
      _event: IpcRendererEvent,
      snapshot: PopupSnapshot
    ): void => {
      listener(snapshot);
    };

    ipcRenderer.on(POPUP_IPC_CHANNEL.snapshot, handleSnapshot);

    return () => {
      ipcRenderer.removeListener(POPUP_IPC_CHANNEL.snapshot, handleSnapshot);
    };
  },

  onAudio: (
    listener: (payload: PopupAudioPayload | null) => void
  ): (() => void) => {
    const handleAudio = (
      _event: IpcRendererEvent,
      payload: PopupAudioPayload | null
    ): void => {
      listener(payload);
    };

    ipcRenderer.on(POPUP_IPC_CHANNEL.audio, handleAudio);

    return () => {
      ipcRenderer.removeListener(POPUP_IPC_CHANNEL.audio, handleAudio);
    };
  },

  getPreferences: (): Promise<PopupPreferences> =>
    ipcRenderer.invoke(POPUP_IPC_CHANNEL.getPreferences),

  onPreferences: (
    listener: (preferences: PopupPreferences) => void
  ): (() => void) => {
    const handlePreferences = (
      _event: IpcRendererEvent,
      preferences: PopupPreferences
    ): void => {
      listener(preferences);
    };

    ipcRenderer.on(POPUP_IPC_CHANNEL.preferences, handlePreferences);

    return () => {
      ipcRenderer.removeListener(
        POPUP_IPC_CHANNEL.preferences,
        handlePreferences
      );
    };
  },

  onSkip: (listener: (deltaMs: number) => void): (() => void) => {
    const handleSkip = (
      _event: IpcRendererEvent,
      deltaMs: number
    ): void => {
      listener(deltaMs);
    };

    ipcRenderer.on(POPUP_IPC_CHANNEL.skip, handleSkip);

    return () => {
      ipcRenderer.removeListener(POPUP_IPC_CHANNEL.skip, handleSkip);
    };
  },

  setMouseEvents: (interactive: boolean): void => {
    ipcRenderer.send(POPUP_IPC_CHANNEL.mouseEvents, interactive);
  },
};

contextBridge.exposeInMainWorld("reedAiPopup", popupBridge);
