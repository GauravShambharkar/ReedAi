export const TRANSLATION_HOST = "127.0.0.1";
export const TRANSLATION_PORT = 8890;
export const TRANSLATION_BASE_URL = `http://${TRANSLATION_HOST}:${TRANSLATION_PORT}`;
export const TRANSLATION_STARTUP_TIMEOUT_MS = 15_000;
export const TRANSLATION_REQUEST_TIMEOUT_MS = 30_000;

export const KOKORO_VOICE_FOR_LANG: Record<string, string> = {
  en: "af_heart",
};

export const MMS_TTS_MODEL_FOR_LANG: Record<string, string> = {
  hi: "Xenova/mms-tts-hin",
  es: "Xenova/mms-tts-spa",
  fr: "Xenova/mms-tts-fra",
  de: "Xenova/mms-tts-deu",
  pt: "Xenova/mms-tts-por",
  ru: "Xenova/mms-tts-rus",
  ar: "Xenova/mms-tts-ara",
  ko: "Xenova/mms-tts-kor",
  it: "Xenova/mms-tts-ita",
};

export const getMmsTtsModelForLang = (langCode: string): string | null => {
  const normalized = langCode.trim().toLowerCase().split("-")[0] ?? "";
  return MMS_TTS_MODEL_FOR_LANG[normalized] ?? null;
};

export const isMmsTtsSupportedForLang = (langCode: string): boolean =>
  getMmsTtsModelForLang(langCode) !== null;

export const getKokoroVoiceForLang = (langCode: string): string | null => {
  const normalized = langCode.trim().toLowerCase().split("-")[0] ?? "";
  return KOKORO_VOICE_FOR_LANG[normalized] ?? null;
};

export const isKokoroVoiceSupportedForLang = (langCode: string): boolean =>
  getKokoroVoiceForLang(langCode) !== null;
