import type { ReedAiHistoryBridge } from "../../history/types/history.type";

export type TimerDisplayMode = "elapsed" | "elapsedTotal";

export type BadgePosition = "topCenter" | "bottomCenter";

export type StartupMode = "autoStart" | "manual";

export type TranslationOutputMode = "popup" | "directAudio";

export type ShortcutSlot = "speak" | "skipBack" | "skipForward" | "translate";

export interface SetupSettings {
  shortcut: string | null;
  skipBackShortcut: string | null;
  skipForwardShortcut: string | null;
  translateShortcut: string | null;
  translationSourceLang: string;
  translationTargetLang: string;
  translationPopupPosition: BadgePosition;
  translationOutputMode: TranslationOutputMode;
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
  translationSourceLang?: string;
  translationTargetLang?: string;
  translationPopupPosition?: BadgePosition;
  translationOutputMode?: TranslationOutputMode;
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
  /** Available bytes on the selected install drive, when readable. */
  freeBytes?: number | null;
  /** Short readable warning when drive free space is below 500 MB. */
  lowSpaceWarning?: string | null;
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
  getTranslationStatus: () => Promise<{ state: string; error: string | null; modelsDir: string }>;
  getTranslationLanguages: () => Promise<{
    ok: boolean;
    installed: Array<{ code: string; name: string; targets: string[] }>;
    available: Array<{
      fromCode: string;
      fromName: string;
      toCode: string;
      toName: string;
      packageVersion: string;
      installed: boolean;
    }>;
    error?: string;
  }>;
  installTranslationLanguage: (
    fromCode: string,
    toCode: string
  ) => Promise<{ ok: boolean; error?: string }>;
  uninstallTranslationLanguage: (
    fromCode: string,
    toCode: string
  ) => Promise<{ ok: boolean; error?: string }>;
}

declare global {
  interface Window {
    reedAiApp?: ReedAiAppBridge;
  }
}
