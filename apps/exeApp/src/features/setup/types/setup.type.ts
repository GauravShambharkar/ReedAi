import type { ReedAiHistoryBridge } from "../../history/types/history.type";

export type TimerDisplayMode = "elapsed" | "elapsedTotal";

export type BadgePosition = "topCenter" | "bottomCenter";

export type StartupMode = "autoStart" | "manual";

export type ShortcutSlot = "speak" | "skipBack" | "skipForward";

export interface SetupSettings {
  shortcut: string | null;
  skipBackShortcut: string | null;
  skipForwardShortcut: string | null;
  timerDisplay: TimerDisplayMode;
  badgePosition: BadgePosition;
  voice: string;
  speechSpeed: number;
  historyLimit: number;
  kokoroPath: string | null;
  startupMode: StartupMode;
}

export interface SetupPreferencePatch {
  timerDisplay?: TimerDisplayMode;
  badgePosition?: BadgePosition;
  voice?: string;
  speechSpeed?: number;
  historyLimit?: number;
  startupMode?: StartupMode;
}

export interface OpenModelFolderResult {
  ok: boolean;
  error: string | null;
}

export interface ChooseKokoroPathResult {
  ok: boolean;
  cancelled: boolean;
  status: ModelStatus;
  error: string | null;
}

export type InstallStage =
  | "python"
  | "engine"
  | "dependencies"
  | "model"
  | "verify"
  | "starting";

export type ModelDownloadState =
  | "notDownloaded"
  | "downloading"
  | "starting"
  | "ready"
  | "error";

export interface ModelStatus {
  state: ModelDownloadState;
  /** Current installation or startup stage, when one is running. */
  stage: InstallStage | null;
  /** Human-readable description of the current stage. */
  stageLabel: string;
  /** Overall progress 0-100 across install and startup stages. */
  progress: number;
  error: string | null;
  modelId: string;
  dtype: string;
  /** Directory containing the downloaded Kokoro v1.0 model files. */
  modelPath: string;
  /** Root directory containing the bundled engine, venv, models and logs. */
  installPath: string;
  /** Bytes downloaded for the current model download stage. */
  downloadedBytes: number;
  /** Total bytes of the pinned model files. */
  totalBytes: number;
}

export interface VoiceOption {
  id: string;
  name: string;
  description: string;
}

export interface VoicePreviewResult {
  ok: boolean;
  error: string | null;
}

export interface ShortcutUpdateResult {
  ok: boolean;
  settings: SetupSettings;
  error: string | null;
}

export interface ReedAiAppBridge extends ReedAiHistoryBridge {
  getSettings: () => Promise<SetupSettings>;
  updatePreferences: (patch: SetupPreferencePatch) => Promise<SetupSettings>;
  onSettingsChanged: (listener: (settings: SetupSettings) => void) => () => void;
  beginShortcutCapture: (slot?: ShortcutSlot) => Promise<void>;
  cancelShortcutCapture: (slot?: ShortcutSlot) => Promise<SetupSettings>;
  setShortcut: (
    accelerator: string,
    slot?: ShortcutSlot
  ) => Promise<ShortcutUpdateResult>;
  clearShortcut: (slot?: ShortcutSlot) => Promise<ShortcutUpdateResult>;
  getModelStatus: () => Promise<ModelStatus>;
  startModelDownload: () => Promise<ModelStatus>;
  cancelModelDownload: () => Promise<ModelStatus>;
  onModelStatus: (listener: (status: ModelStatus) => void) => () => void;
  openModelFolder: () => Promise<OpenModelFolderResult>;
  chooseKokoroPath: () => Promise<ChooseKokoroPathResult>;
  getVoices: () => Promise<VoiceOption[]>;
  previewVoice: (voice: string) => Promise<VoicePreviewResult>;
}

declare global {
  interface Window {
    reedAiApp?: ReedAiAppBridge;
  }
}
