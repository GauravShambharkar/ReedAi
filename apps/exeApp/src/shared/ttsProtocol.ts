export const KOKORO_ONNX_MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
export const KOKORO_ONNX_HF_BASE = `https://huggingface.co/${KOKORO_ONNX_MODEL_ID}/resolve/main`;

export interface KokoroOnnxFile {
  /** Path relative to <modelsDir>/onnx-community/Kokoro-82M-v1.0-ONNX. */
  path: string;
  url: string;
  /** Approximate expected size in bytes for progress UI. */
  size: number;
}

export const KOKORO_ONNX_CORE_FILES: ReadonlyArray<KokoroOnnxFile> = [
  {
    path: "config.json",
    url: `${KOKORO_ONNX_HF_BASE}/config.json`,
    size: 2_351,
  },
  {
    path: "tokenizer.json",
    url: `${KOKORO_ONNX_HF_BASE}/tokenizer.json`,
    size: 3_497,
  },
  {
    path: "tokenizer_config.json",
    url: `${KOKORO_ONNX_HF_BASE}/tokenizer_config.json`,
    size: 113,
  },
  {
    path: "onnx/model_quantized.onnx",
    url: `${KOKORO_ONNX_HF_BASE}/onnx/model_quantized.onnx`,
    size: 92_361_116,
  },
];
export const KOKORO_SERVER_PORT = 8880;
export const KOKORO_SERVER_URL = `http://127.0.0.1:${KOKORO_SERVER_PORT}`;
export const KOKORO_API_VERSION = "v0.11.0";

/** Upstream Kokoro-FastAPI release pin used for the bundled runtime. */
export const KOKORO_REPO_TAG = "v0.11.0";
export const KOKORO_REPO_VERSION = "0.11.0";
export const KOKORO_REPO_ZIP_URL = `https://github.com/remsky/Kokoro-FastAPI/archive/refs/tags/${KOKORO_REPO_TAG}.zip`;

export const KOKORO_TORCH_VERSION = "2.8.0";
export const KOKORO_TORCH_CPU_INDEX_URL =
  "https://download.pytorch.org/whl/cpu";

export const KOKORO_PYTHON_VERSION = "3.12.16";
export const KOKORO_PYTHON_RELEASE_TAG = "20261215";
export const KOKORO_PYTHON_WINDOWS_URL =
  "https://github.com/astral-sh/python-build-standalone/releases/download/20261215/cpython-3.12.16%2B20261215-x86_64-pc-windows-msvc-install_only.tar.gz";
export const KOKORO_PYTHON_WINDOWS_SHA256 =
  "b5bd28026facbca690b9bd546d98e638a1fa9351298de0896f0d31073c4e7a81";

const KOKORO_MODEL_COMMIT = "41e5892b9d8b43e56fc560f892312a328a410973";
const KOKORO_MODEL_HF_BASE = `https://huggingface.co/hexgrad/Kokoro-82M/resolve/${KOKORO_MODEL_COMMIT}`;
const KOKORO_MODEL_FALLBACK_BASE =
  "https://github.com/remsky/Kokoro-FastAPI/releases/download/v0.1.4";

export interface KokoroModelFile {
  /** Path relative to the Kokoro models directory. */
  path: string;
  url: string;
  fallbackUrl: string;
  size: number;
  sha256: string;
}

/** Pinned Kokoro v1.0 weights expected by Kokoro-FastAPI v0.11.0. */
export const KOKORO_MODEL_FILES: ReadonlyArray<KokoroModelFile> = [
  {
    path: "v1_0/kokoro-v1_0.pth",
    url: `${KOKORO_MODEL_HF_BASE}/kokoro-v1_0.pth`,
    fallbackUrl: `${KOKORO_MODEL_FALLBACK_BASE}/kokoro-v1_0.pth`,
    size: 327_212_226,
    sha256:
      "496dba118d1a58f5f3db2efc88dbdc216e0483fc89fe6e47ee1f2c53f18ad1e4",
  },
  {
    path: "v1_0/config.json",
    url: `${KOKORO_MODEL_HF_BASE}/config.json`,
    fallbackUrl: `${KOKORO_MODEL_FALLBACK_BASE}/config.json`,
    size: 2_351,
    sha256:
      "5abb01e2403b072bf03d04fde160443e209d7a0dad49a423be15196b9b43c17f",
  },
];

export const KOKORO_MODEL_TOTAL_BYTES = KOKORO_MODEL_FILES.reduce(
  (total, file) => total + file.size,
  0
);

export const TTS_DEFAULT_VOICE = "af_heart";
export const TTS_MAX_TEXT_LENGTH = 5_000;
export const TTS_SAMPLE_RATE = 24_000;
export const TTS_SPEED = 1;
export const TTS_PEAK_BUCKETS = 300;

export const TTS_VOICE_LANGUAGES = ["en-us", "en-gb"] as const;
export type TtsVoiceLanguage = (typeof TTS_VOICE_LANGUAGES)[number];

export const TTS_LANGUAGES = ["en"] as const;
export type TtsLanguage = (typeof TTS_LANGUAGES)[number];

export const TTS_VOICE_GENDERS = ["Female", "Male"] as const;
export type TtsVoiceGender = (typeof TTS_VOICE_GENDERS)[number];

export interface TtsVoiceDefinition {
  id: string;
  name: string;
  language: TtsVoiceLanguage;
  gender: TtsVoiceGender;
  quality: "A" | "B" | "C" | "D";
}

/** American and British English voices shipped with Kokoro-82M v1.0. */
export const TTS_ENGLISH_VOICES: ReadonlyArray<TtsVoiceDefinition> = [
  { id: "af_heart", name: "Heart", language: "en-us", gender: "Female", quality: "A" },
  { id: "af_alloy", name: "Alloy", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_aoede", name: "Aoede", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_bella", name: "Bella", language: "en-us", gender: "Female", quality: "A" },
  { id: "af_jessica", name: "Jessica", language: "en-us", gender: "Female", quality: "C" },
  { id: "af_kore", name: "Kore", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_nicole", name: "Nicole", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_nova", name: "Nova", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_river", name: "River", language: "en-us", gender: "Female", quality: "C" },
  { id: "af_sarah", name: "Sarah", language: "en-us", gender: "Female", quality: "B" },
  { id: "af_sky", name: "Sky", language: "en-us", gender: "Female", quality: "B" },
  { id: "am_adam", name: "Adam", language: "en-us", gender: "Male", quality: "D" },
  { id: "am_echo", name: "Echo", language: "en-us", gender: "Male", quality: "C" },
  { id: "am_eric", name: "Eric", language: "en-us", gender: "Male", quality: "C" },
  { id: "am_fenrir", name: "Fenrir", language: "en-us", gender: "Male", quality: "B" },
  { id: "am_liam", name: "Liam", language: "en-us", gender: "Male", quality: "C" },
  { id: "am_michael", name: "Michael", language: "en-us", gender: "Male", quality: "B" },
  { id: "am_onyx", name: "Onyx", language: "en-us", gender: "Male", quality: "C" },
  { id: "am_puck", name: "Puck", language: "en-us", gender: "Male", quality: "B" },
  { id: "am_santa", name: "Santa", language: "en-us", gender: "Male", quality: "C" },
  { id: "bf_emma", name: "Emma", language: "en-gb", gender: "Female", quality: "B" },
  { id: "bf_isabella", name: "Isabella", language: "en-gb", gender: "Female", quality: "B" },
  { id: "bf_alice", name: "Alice", language: "en-gb", gender: "Female", quality: "C" },
  { id: "bf_lily", name: "Lily", language: "en-gb", gender: "Female", quality: "C" },
  { id: "bm_george", name: "George", language: "en-gb", gender: "Male", quality: "B" },
  { id: "bm_lewis", name: "Lewis", language: "en-gb", gender: "Male", quality: "C" },
  { id: "bm_daniel", name: "Daniel", language: "en-gb", gender: "Male", quality: "C" },
  { id: "bm_fable", name: "Fable", language: "en-gb", gender: "Male", quality: "B" },
];

export const TTS_VOICES: ReadonlyArray<TtsVoiceDefinition> = [
  ...TTS_ENGLISH_VOICES,
];

const DEFAULT_VOICE_BY_LANGUAGE_GENDER: Record<
  TtsLanguage,
  Record<TtsVoiceGender, string>
> = {
  en: {
    Female: "af_heart",
    Male: "am_michael",
  },
};

const VOICE_IDS = new Set(TTS_VOICES.map((voice) => voice.id));

export const isSupportedVoice = (voice: unknown): voice is string =>
  typeof voice === "string" && VOICE_IDS.has(voice);

export const normalizeVoice = (voice: unknown): string =>
  isSupportedVoice(voice) ? voice : TTS_DEFAULT_VOICE;

export const getVoiceDefinition = (
  id: string
): TtsVoiceDefinition | undefined =>
  TTS_VOICES.find((voice) => voice.id === id);

export const getVoiceLanguage = (): TtsLanguage => "en";

export const getVoiceGender = (voiceId: string): TtsVoiceGender =>
  getVoiceDefinition(voiceId)?.gender ?? "Female";

export const getDefaultVoiceFor = (
  language: TtsLanguage,
  gender: TtsVoiceGender
): string => DEFAULT_VOICE_BY_LANGUAGE_GENDER[language][gender];

export const getVoicesFor = (
  _language: TtsLanguage,
  gender: TtsVoiceGender
): TtsVoiceDefinition[] =>
  TTS_VOICES.filter((voice) => voice.gender === gender);

export const describeVoice = (voice: TtsVoiceDefinition): string => {
  const region = voice.language === "en-us" ? "US" : "UK";
  return `${region} ${voice.gender.toLowerCase()} · grade ${voice.quality}`;
};
