import { create } from "zustand";
import { DEFAULT_MODEL_STATUS, DEFAULT_SETUP_SETTINGS } from "../data/setup.data";
import type { ModelStatus, SetupSettings } from "../types/setup.type";

interface SetupStoreState {
  hydrated: boolean;
  settings: SetupSettings;
  modelStatus: ModelStatus;
  isRecordingShortcut: boolean;
  shortcutError: string | null;
  isStartingDownload: boolean;
  isCancellingDownload: boolean;
  setHydrated: (hydrated: boolean) => void;
  applySettings: (settings: SetupSettings) => void;
  applyModelStatus: (status: ModelStatus) => void;
  setRecordingShortcut: (isRecording: boolean) => void;
  setShortcutError: (error: string | null) => void;
  setStartingDownload: (isStarting: boolean) => void;
  setCancellingDownload: (isCancelling: boolean) => void;
}

export const useSetupStore = create<SetupStoreState>((set) => ({
  hydrated: false,
  settings: DEFAULT_SETUP_SETTINGS,
  modelStatus: DEFAULT_MODEL_STATUS,
  isRecordingShortcut: false,
  shortcutError: null,
  isStartingDownload: false,
  isCancellingDownload: false,

  setHydrated: (hydrated) => set({ hydrated }),

  applySettings: (settings) => set({ settings }),

  applyModelStatus: (modelStatus) => set({ modelStatus }),

  setRecordingShortcut: (isRecordingShortcut) => set({ isRecordingShortcut }),

  setShortcutError: (shortcutError) => set({ shortcutError }),

  setStartingDownload: (isStartingDownload) => set({ isStartingDownload }),

  setCancellingDownload: (isCancellingDownload) =>
    set({ isCancellingDownload }),
}));
