export interface TranslationLanguagePackage {
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
  packageVersion: string;
  installed: boolean;
}

export interface TranslationServiceStatus {
  state: "stopped" | "starting" | "ready" | "unavailable" | "error";
  error: string | null;
  port: number;
  modelsDir: string;
}

export interface TranslateResult {
  ok: boolean;
  translatedText?: string;
  detectedSourceLang?: string;
  targetLang?: string;
  latencyMs?: number;
  voiceSupported?: boolean;
  error?: string;
}

export interface LanguagesResponse {
  ok: boolean;
  installed: Array<{ code: string; name: string; targets: string[] }>;
  available: TranslationLanguagePackage[];
  error?: string;
}
