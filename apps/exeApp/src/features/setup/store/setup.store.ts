import { create } from "zustand";
import { DEFAULT_MODEL_STATUS, DEFAULT_SETUP_SETTINGS } from "../data/setup.data";
import type {
  ModelStatus,
  SetupSettings,
  ShortcutSlot,
} from "../types/setup.type";

interface SetupStoreState {
  hydrated: boolean;
  settings: SetupSettings;
  modelStatus: ModelStatus;
  recordingShortcutSlot: ShortcutSlot | null;
  shortcutErrors: Partial<Record<ShortcutSlot, string | null>>;
  isStartingDownload: boolean;
  isCancellingDownload: boolean;
  setHydrated: (hydrated: boolean) => void;
  applySettings: (settings: SetupSettings) => void;
  applyModelStatus: (status: ModelStatus) => void;
  setRecordingShortcutSlot: (slot: ShortcutSlot | null) => void;
  setShortcutError: (slot: ShortcutSlot, error: string | null) => void;
  setStartingDownload: (isStarting: boolean) => void;
  setCancellingDownload: (isCancelling: boolean) => void;
}

export const useSetupStore = create<SetupStoreState>((set) => ({
  hydrated: false,
  settings: DEFAULT_SETUP_SETTINGS,
  modelStatus: DEFAULT_MODEL_STATUS,
  recordingShortcutSlot: null,
  shortcutErrors: {},
  isStartingDownload: false,
  isCancellingDownload: false,

  setHydrated: (hydrated) => set({ hydrated }),

  applySettings: (settings) => set({ settings }),

  applyModelStatus: (modelStatus) => set({ modelStatus }),

  setRecordingShortcutSlot: (recordingShortcutSlot) =>
    set({ recordingShortcutSlot }),

  setShortcutError: (slot, error) =>
    set((state) => ({
      shortcutErrors: { ...state.shortcutErrors, [slot]: error },
    })),

  setStartingDownload: (isStartingDownload) => set({ isStartingDownload }),

  setCancellingDownload: (isCancellingDownload) =>
    set({ isCancellingDownload }),
}));
