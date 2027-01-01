import { env, pipeline } from "@huggingface/transformers";

const translators = new Map();

const post = (message) => {
  if (process.parentPort) {
    process.parentPort.postMessage(message);
  }
};

const HF_LANG_MAP = {
  ja: "jap",
};

const getModelId = (fromCode, toCode) => {
  const from = HF_LANG_MAP[fromCode] ?? fromCode;
  const to = HF_LANG_MAP[toCode] ?? toCode;
  return `Xenova/opus-mt-${from}-${to}`;
};

const getTranslator = async (modelDir, fromCode, toCode, allowRemote) => {
  const key = `${fromCode}->${toCode}`;
  if (translators.has(key)) return translators.get(key);

  env.cacheDir = modelDir;
  env.localModelPath = modelDir;
  env.allowRemoteModels = allowRemote;
  env.allowLocalModels = true;

  const modelId = getModelId(fromCode, toCode);
  const pipe = await pipeline("translation", modelId, {
    dtype: "q8",
    device: "cpu",
  });
  translators.set(key, pipe);
  return pipe;
};

const handleTranslate = async ({ id, modelDir, text, fromCode, toCode }) => {
  const started = performance.now();
  try {
    const pipe = await getTranslator(modelDir, fromCode, toCode, false);
    const out = await pipe(text);
    const translatedText = Array.isArray(out)
      ? out[0]?.translation_text ?? ""
      : out?.translation_text ?? "";
    post({
      type: "translated",
      id,
      translatedText,
      latencyMs: Math.round(performance.now() - started),
    });
  } catch (error) {
    post({
      type: "error",
      id,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

const handleInstall = async ({ id, modelDir, fromCode, toCode }) => {
  try {
    await getTranslator(modelDir, fromCode, toCode, true);
    post({ type: "installed", id, fromCode, toCode });
  } catch (error) {
    post({
      type: "error",
      id,
      message: error instanceof Error ? error.message : String(error),
    });
  }
};

if (process.parentPort) {
  process.parentPort.on("message", (event) => {
    const msg = event.data;
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "translate") {
      void handleTranslate(msg);
    } else if (msg.type === "install") {
      void handleInstall(msg);
    }
  });
}
