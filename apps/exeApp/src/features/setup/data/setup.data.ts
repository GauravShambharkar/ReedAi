import { DEFAULT_HISTORY_LIMIT } from "../../history/data/history.data";
import {
  KOKORO_MODEL_TOTAL_BYTES,
  KOKORO_REPO_TAG,
  TTS_DEFAULT_VOICE,
  type TtsLanguage,
  type TtsVoiceGender,
} from "../../../shared/ttsProtocol";
import type {
  BadgePosition,
  ModelStatus,
  SetupSettings,
  StartupMode,
  TimerDisplayMode,
} from "../types/setup.type";

export const KOKORO_DEFAULT_VOICE = TTS_DEFAULT_VOICE;
export const KOKORO_RUNTIME_LABEL = `Kokoro-FastAPI ${KOKORO_REPO_TAG}`;
export const KOKORO_RUNTIME_DTYPE = "PyTorch CPU · 24 kHz";

export const DEFAULT_SETUP_SETTINGS: SetupSettings = {
  shortcut: null,
  skipBackShortcut: null,
  skipForwardShortcut: null,
  translateShortcut: null,
  translationSourceLang: "auto",
  translationTargetLang: "hi",
  translationPopupPosition: "topCenter",
  translationOutputMode: "popup",
  timerDisplay: "elapsed",
  badgePosition: "topCenter",
  voice: KOKORO_DEFAULT_VOICE,
  speechSpeed: 1,
  historyLimit: DEFAULT_HISTORY_LIMIT,
  kokoroPath: null,
  startupMode: "manual",
};

export const DEFAULT_MODEL_STATUS: ModelStatus = {
  state: "notDownloaded",
  stage: null,
  stageLabel: "",
  progress: 0,
  error: null,
  modelId: KOKORO_RUNTIME_LABEL,
  dtype: KOKORO_RUNTIME_DTYPE,
  modelPath: "",
  installPath: "",
  downloadedBytes: 0,
  totalBytes: KOKORO_MODEL_TOTAL_BYTES,
};

export const SETUP_IPC_CHANNEL = {
  getSettings: "setup:getSettings",
  updatePreferences: "setup:updatePreferences",
  settingsChanged: "setup:settingsChanged",
  beginShortcutCapture: "setup:beginShortcutCapture",
  cancelShortcutCapture: "setup:cancelShortcutCapture",
  setShortcut: "setup:setShortcut",
  clearShortcut: "setup:clearShortcut",
  getModelStatus: "model:getStatus",
  startModelDownload: "model:download",
  cancelModelDownload: "model:cancel",
  modelStatus: "model:status",
  openModelFolder: "model:openFolder",
  chooseKokoroPath: "model:choosePath",
  getVoices: "kokoro:getVoices",
  previewVoice: "kokoro:previewVoice",
  getTranslationStatus: "translation:getStatus",
  getTranslationLanguages: "translation:getLanguages",
  installTranslationLanguage: "translation:installLanguage",
  uninstallTranslationLanguage: "translation:uninstallLanguage",
} as const;

export const TIMER_DISPLAY_OPTIONS: ReadonlyArray<{
  value: TimerDisplayMode;
  label: string;
}> = [
  { value: "elapsed", label: "Elapsed" },
  { value: "elapsedTotal", label: "Elapsed / total" },
];

export const BADGE_POSITION_OPTIONS: ReadonlyArray<{
  value: BadgePosition;
  label: string;
}> = [
  { value: "topCenter", label: "Top center" },
  { value: "bottomCenter", label: "Bottom center" },
];

export const STARTUP_MODE_OPTIONS: ReadonlyArray<{
  value: StartupMode;
  label: string;
}> = [
  { value: "autoStart", label: "Auto start" },
  { value: "manual", label: "Manual" },
];

export const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: TtsLanguage;
  label: string;
}> = [{ value: "en", label: "English" }];

export const VOICE_CATEGORY_OPTIONS: ReadonlyArray<{
  value: TtsVoiceGender;
  label: string;
}> = [
  { value: "Female", label: "Female" },
  { value: "Male", label: "Male" },
];

export const SPEECH_SPEED_OPTIONS: ReadonlyArray<{
  value: string;
  label: string;
}> = [
  { value: "0.75", label: "0.75x" },
  { value: "0.85", label: "0.85x" },
  { value: "0.9", label: "0.9x" },
  { value: "1", label: "1x" },
];

export const MIN_MUTATION_SPINNER_MS = 1_500;
