import { app, utilityProcess, type UtilityProcess } from "electron";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { resolveKokoroRoot } from "../kokoro/kokoro.service";
import {
  TRANSLATION_REQUEST_TIMEOUT_MS,
  getMmsTtsModelForLang,
  isKokoroVoiceSupportedForLang,
} from "./translation.config";
import type {
  LanguagesResponse,
  TranslateResult,
  TranslationLanguagePackage,
  TranslationServiceStatus,
} from "./translation.types";

const SUPPORTED_PAIRS: ReadonlyArray<{
  fromCode: string;
  fromName: string;
  toCode: string;
  toName: string;
}> = [
  { fromCode: "en", fromName: "English", toCode: "hi", toName: "Hindi" },
  { fromCode: "hi", fromName: "Hindi", toCode: "en", toName: "English" },
  { fromCode: "en", fromName: "English", toCode: "es", toName: "Spanish" },
  { fromCode: "es", fromName: "Spanish", toCode: "en", toName: "English" },
  { fromCode: "en", fromName: "English", toCode: "fr", toName: "French" },
  { fromCode: "fr", fromName: "French", toCode: "en", toName: "English" },
  { fromCode: "en", fromName: "English", toCode: "de", toName: "German" },
  { fromCode: "de", fromName: "German", toCode: "en", toName: "English" },
];

let worker: UtilityProcess | null = null;
const pending = new Map<
  string,
  {
    resolve: (value: Record<string, unknown>) => void;
    reject: (error: Error) => void;
    timer: NodeJS.Timeout;
  }
>();

const getModelsDir = (): string =>
  path.join(resolveKokoroRoot(), "translation-models");

const getPairModelDir = (fromCode: string, toCode: string): string =>
  path.join(getModelsDir(), "Xenova", `opus-mt-${fromCode}-${toCode}`);

const isPairInstalled = (fromCode: string, toCode: string): boolean => {
  const dir = getPairModelDir(fromCode, toCode);
  return fs.existsSync(path.join(dir, ".ready"));
};

const resolveWorkerPath = (): string =>
  app.isPackaged
    ? path.join(process.resourcesPath, "onnx-runtime", "translationWorker.mjs")
    : path.join(
        app.getAppPath(),
        "src",
        "services",
        "translation",
        "translationWorker.mjs"
      );

const ensureWorker = (): UtilityProcess => {
  if (worker) return worker;
  const proc = utilityProcess.fork(resolveWorkerPath(), [], { stdio: "pipe" });
  proc.on("message", (msg: unknown) => {
    if (!msg || typeof msg !== "object") return;
    const data = msg as Record<string, unknown>;
    const id = typeof data.id === "string" ? data.id : "";
    const entry = pending.get(id);
    if (!entry) return;
    pending.delete(id);
    clearTimeout(entry.timer);
    if (data.type === "error") {
      entry.reject(
        new Error(
          typeof data.message === "string"
            ? data.message
            : "Translation failed."
        )
      );
      return;
    }
    entry.resolve(data);
  });
  proc.on("exit", () => {
    if (worker === proc) worker = null;
    for (const [id, entry] of pending) {
      clearTimeout(entry.timer);
      entry.reject(new Error("Translation worker stopped."));
      pending.delete(id);
    }
  });
  worker = proc;
  return proc;
};

const sendWorkerRequest = (
  payload: Record<string, unknown>,
  timeoutMs = TRANSLATION_REQUEST_TIMEOUT_MS
): Promise<Record<string, unknown>> => {
  const proc = ensureWorker();
  const id = crypto.randomUUID();
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(new Error("Translation request timed out."));
    }, timeoutMs);
    pending.set(id, { resolve, reject, timer });
    proc.postMessage({ ...payload, id, modelDir: getModelsDir() });
  });
};

export const getTranslationStatus = (): TranslationServiceStatus => ({
  state: "ready",
  error: null,
  port: 0,
  modelsDir: getModelsDir(),
});

export const getTranslationLanguages = async (): Promise<LanguagesResponse> => {
  const available: TranslationLanguagePackage[] = SUPPORTED_PAIRS.map((p) => ({
    ...p,
    packageVersion: "q8",
    installed: isPairInstalled(p.fromCode, p.toCode),
  }));
  return { ok: true, installed: [], available };
};

export const installTranslationLanguage = async (
  fromCode: string,
  toCode: string
): Promise<{ ok: boolean; error?: string }> => {
  try {
    await sendWorkerRequest(
      { type: "install", fromCode, toCode },
      300_000
    );
    const dir = getPairModelDir(fromCode, toCode);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, ".ready"), new Date().toISOString(), "utf8");
    return { ok: true };
  } catch (error) {
    // Clean up any partial files on failure/cancel.
    fs.rmSync(getPairModelDir(fromCode, toCode), {
      recursive: true,
      force: true,
    });
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

export const uninstallTranslationLanguage = async (
  fromCode: string,
  toCode: string
): Promise<{ ok: boolean; error?: string }> => {
  try {
    fs.rmSync(getPairModelDir(fromCode, toCode), {
      recursive: true,
      force: true,
    });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

export const translateText = async (
  text: string,
  fromCode: string,
  toCode: string
): Promise<TranslateResult> => {
  const resolvedFrom = fromCode === "auto" ? "en" : fromCode;
  if (resolvedFrom === toCode) {
    return {
      ok: true,
      translatedText: text,
      detectedSourceLang: resolvedFrom,
      targetLang: toCode,
      latencyMs: 0,
      voiceSupported: isKokoroVoiceSupportedForLang(toCode),
    };
  }

  if (!isPairInstalled(resolvedFrom, toCode)) {
    return {
      ok: false,
      error: `Language pair ${resolvedFrom} → ${toCode} is not installed. Download it in Translation setup.`,
    };
  }

  try {
    const res = await sendWorkerRequest({
      type: "translate",
      text,
      fromCode: resolvedFrom,
      toCode,
    });
    return {
      ok: true,
      translatedText: String(res.translatedText ?? ""),
      detectedSourceLang: resolvedFrom,
      targetLang: toCode,
      latencyMs: Number(res.latencyMs ?? 0),
      voiceSupported: isKokoroVoiceSupportedForLang(toCode),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

const getMmsTtsDir = (langCode: string): string | null => {
  const modelId = getMmsTtsModelForLang(langCode);
  if (!modelId) return null;
  return path.join(getModelsDir(), ...modelId.split("/"));
};

export const isMmsTtsVoiceInstalled = (langCode: string): boolean => {
  const dir = getMmsTtsDir(langCode);
  if (!dir) return false;
  return fs.existsSync(path.join(dir, ".ready"));
};

export const installMmsTtsVoice = async (
  langCode: string
): Promise<{ ok: boolean; error?: string }> => {
  const dir = getMmsTtsDir(langCode);
  if (!dir) {
    return {
      ok: false,
      error: `No offline MMS-TTS voice available for "${langCode}".`,
    };
  }
  try {
    fs.mkdirSync(dir, { recursive: true });
    await sendWorkerRequest(
      { type: "installTts", langCode },
      10 * 60_000
    );
    fs.writeFileSync(path.join(dir, ".ready"), new Date().toISOString(), "utf8");
    return { ok: true };
  } catch (error) {
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch {
      // Ignore cleanup errors.
    }
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

export const uninstallMmsTtsVoice = (
  langCode: string
): { ok: boolean; error?: string } => {
  const dir = getMmsTtsDir(langCode);
  if (!dir) return { ok: true };
  try {
    fs.rmSync(dir, { recursive: true, force: true });
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
};

export const synthesizeMmsTts = async (
  text: string,
  langCode: string
): Promise<{ samples: Float32Array; sampleRate: number }> => {
  const res = await sendWorkerRequest(
    { type: "speak", text, langCode },
    120_000
  );
  const raw = Array.isArray(res.audio) ? (res.audio as number[]) : [];
  const sampleRate = Number(res.samplingRate) || 16_000;
  return { samples: new Float32Array(raw), sampleRate };
};

export const shutdownTranslationService = (): void => {
  if (worker) {
    try {
      worker.kill();
    } catch {
      // Ignore kill errors.
    }
    worker = null;
  }
};
