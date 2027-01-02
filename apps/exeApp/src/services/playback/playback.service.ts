import crypto from "node:crypto";
import type {
  HistoryPlayResult,
} from "../../features/history/types/history.type";
import type { PopupSnapshot } from "../../features/player/types/player.type";
import type { VoicePreviewResult } from "../../features/setup/types/setup.type";
import { analyzeWavPcm16, mergeWavPcm16 } from "../../shared/audio.util";
import { splitTextIntoTtsChunks } from "../../shared/chunkText.util";
import {
  TTS_PEAK_BUCKETS,
  getVoiceDefinition,
  normalizeVoice,
} from "../../shared/ttsProtocol";
import { captureSelectedText, isSelectionCaptureInFlight } from "../capture/capture.service";
import {
  getHistoryAudio,
  saveHistoryEntry,
} from "../history/history.service";
import {
  KokoroError,
  getKokoroErrorMessage,
  isKokoroInstalled,
  synthesizeSpeech,
  synthesizeSpeechStream,
  type SynthesizedSpeech,
} from "../kokoro/kokoro.service";
import { getSettings } from "../settings/settings.service";
import { getKokoroVoiceForLang } from "../translation/translation.config";
import {
  installMmsTtsVoice,
  isMmsTtsVoiceInstalled,
  synthesizeMmsTts,
  translateText,
} from "../translation/translation.service";
import { isMmsTtsSupportedForLang } from "../translation/translation.config";
import { computePeaks, encodeWavPcm16 } from "../../shared/audio.util";
import {
  getPopupSnapshot,
  hidePopup,
  hideTranslationPopup,
  isPopupVisible,
  sendPopupSkip,
  setPopupAudio,
  showPopup,
  showTranslationPopup,
  updatePopupSnapshot,
} from "../window/window.service";

const createSnapshot = (patch: Partial<PopupSnapshot>): PopupSnapshot => ({
  phase: "idle",
  peaks: [],
  durationMs: 0,
  positionMs: 0,
  muted: false,
  message: null,
  truncated: false,
  playbackId: null,
  voice: null,
  ...patch,
});

let runToken = 0;
let activeAbort: AbortController | null = null;

const beginRun = (): { token: number; signal: AbortSignal } => {
  activeAbort?.abort();
  const controller = new AbortController();
  activeAbort = controller;
  runToken += 1;
  return { token: runToken, signal: controller.signal };
};

const isCurrentRun = (token: number): boolean => token === runToken;

/**
 * Cancels any in-flight selection capture/synthesis and invalidates stale
 * results so they can never reopen the badge after the user dismissed it.
 */
export const cancelPlaybackWork = (): void => {
  runToken += 1;
  activeAbort?.abort();
  activeAbort = null;
};

const showFailure = (phase: "error" | "modelMissing", message: string): void => {
  setPopupAudio(null);
  showPopup(
    createSnapshot({
      phase,
      message,
    })
  );
};

const getFailurePhase = (error: unknown): "error" | "modelMissing" =>
  error instanceof KokoroError && error.code === "MODEL_NOT_INSTALLED"
    ? "modelMissing"
    : "error";

const getSpeakableError = (error: unknown): string => {
  if (error instanceof KokoroError && error.code === "MODEL_NOT_INSTALLED") {
    return "Kokoro isn't downloaded yet. Open ReedAi and click Download Kokoro.";
  }
  return getKokoroErrorMessage(error);
};

const playAudio = (input: {
  playbackId: string;
  wavBytes: Uint8Array;
  durationMs: number;
  peaks: number[];
  voice: string;
  truncated: boolean;
}): void => {
  setPopupAudio({
    playbackId: input.playbackId,
    requestId: input.playbackId,
    mimeType: "audio/wav",
    wavBytes: input.wavBytes,
    durationMs: input.durationMs,
    peaks: input.peaks,
  });
  showPopup(
    createSnapshot({
      phase: "playing",
      peaks: input.peaks,
      durationMs: input.durationMs,
      positionMs: 0,
      voice: input.voice,
      truncated: input.truncated,
      playbackId: input.playbackId,
    })
  );
};

/**
 * Full shortcut flow: capture the focused app's selection, synthesize it
 * with the local Kokoro server, store it in history (respecting the limit),
 * and hand the WAV to the floating badge for playback.
 */
export const speakSelectedText = async (): Promise<void> => {
  if (isSelectionCaptureInFlight()) return;

  const { token, signal } = beginRun();
  const muted = getPopupSnapshot().muted;

  setPopupAudio(null);
  if (isPopupVisible()) {
    // Keep an active badge rendered and update it in place instead of hiding
    // and re-showing it for every new shortcut-triggered request.
    showPopup(
      createSnapshot({
        phase: "capturing",
        muted,
      })
    );
  } else {
    // Hide (never show) the badge before capturing. Creating or activating a
    // ReedAi window here could steal focus from the user's selected text and
    // make the synthetic Ctrl+C land in the wrong application.
    hidePopup();
  }

  const tShortcut = performance.now();
  const capture = await captureSelectedText();
  const tCaptured = performance.now();
  if (!isCurrentRun(token)) return;

  if ("reason" in capture) {
    if (capture.reason === "busy") return;
    showFailure("error", capture.message);
    return;
  }

  if (capture.warning) {
    console.warn("[capture]", capture.warning);
  }

  if (!isKokoroInstalled()) {
    showFailure(
      "modelMissing",
      "Kokoro isn't downloaded yet. Open ReedAi and click Download Kokoro."
    );
    return;
  }

  showPopup(
    createSnapshot({
      phase: "synthesizing",
      muted,
      truncated: capture.truncated,
    })
  );

  const tHttpStart = performance.now();
  const chunks = splitTextIntoTtsChunks(capture.text);
  const { voice, speechSpeed } = getSettings();
  const playbackId = crypto.randomUUID();
  const wavChunks: Uint8Array[] = [];
  let totalDurationMs = 0;
  let combinedPeaks: number[] = [];
  let lastSpeech: SynthesizedSpeech | null = null;
  let streamChunkIndex = 0;
  let firstAudioLogged = false;

  try {
    for (let index = 0; index < chunks.length; index += 1) {
      const chunkText = chunks[index];
      if (!chunkText) continue;

      await synthesizeSpeechStream(
        {
          text: chunkText,
          voice,
          speed: speechSpeed,
          signal,
        },
        (speech) => {
          if (!isCurrentRun(token) || signal.aborted) return;

          if (!firstAudioLogged) {
            firstAudioLogged = true;
            const tFirstChunk = performance.now();
            console.info(
              `[tts:perf] ${JSON.stringify({
                chars: capture.text.length,
                captureMs: Math.round(tCaptured - tShortcut),
                firstChunkMs: Math.round(tFirstChunk - tHttpStart),
                timeToFirstAudioMs: Math.round(tFirstChunk - tShortcut),
              })}`
            );
          }

          lastSpeech = speech;
          wavChunks.push(speech.wavBytes);
          totalDurationMs += speech.durationMs;
          combinedPeaks =
            streamChunkIndex === 0
              ? speech.peaks
              : [...combinedPeaks, ...speech.peaks];

          if (streamChunkIndex === 0) {
            const currentMuted = getPopupSnapshot().muted;
            setPopupAudio({
              playbackId,
              requestId: speech.requestId,
              mimeType: "audio/wav",
              wavBytes: speech.wavBytes,
              durationMs: totalDurationMs,
              peaks: combinedPeaks,
              chunkIndex: 0,
              isLastChunk: index === chunks.length - 1,
              append: false,
            });
            showPopup(
              createSnapshot({
                phase: "playing",
                peaks: combinedPeaks,
                durationMs: totalDurationMs,
                positionMs: 0,
                muted: currentMuted,
                voice: speech.voice,
                truncated: capture.truncated,
                playbackId,
              })
            );
          } else {
            setPopupAudio({
              playbackId,
              requestId: speech.requestId,
              mimeType: "audio/wav",
              wavBytes: speech.wavBytes,
              durationMs: totalDurationMs,
              peaks: combinedPeaks,
              chunkIndex: streamChunkIndex,
              isLastChunk: index === chunks.length - 1,
              append: true,
            });
            updatePopupSnapshot((current) =>
              current.playbackId === playbackId
                ? {
                    ...current,
                    durationMs: totalDurationMs,
                    peaks: combinedPeaks,
                  }
                : current
            );
          }
          streamChunkIndex += 1;
        }
      );
      if (!isCurrentRun(token) || signal.aborted) return;
    }

    console.info(
      `[tts:perf] total_synthesis_ms=${Math.round(performance.now() - tShortcut)}`
    );
  } catch (error) {
    if (!isCurrentRun(token) || signal.aborted) return;
    if (error instanceof KokoroError && error.code === "ABORTED") return;
    if (wavChunks.length === 0) {
      showFailure(getFailurePhase(error), getSpeakableError(error));
    }
    return;
  }

  if (!isCurrentRun(token) || !lastSpeech || wavChunks.length === 0) return;

  try {
    const mergedWav = mergeWavPcm16(wavChunks);
    saveHistoryEntry({
      text: capture.text,
      voice: lastSpeech.voice,
      speed: lastSpeech.speed,
      durationMs: totalDurationMs,
      sampleRate: lastSpeech.sampleRate,
      wavBytes: mergedWav,
      truncated: capture.truncated,
    });
  } catch (error) {
    // A history write failure must not prevent playback.
    console.error(
      "[history] Could not save utterance:",
      getKokoroErrorMessage(error)
    );
  }
};

/** Plays a stored history WAV in the same floating badge. */
export const playHistoryEntry = async (
  id: string
): Promise<HistoryPlayResult> => {
  const record = getHistoryAudio(id);
  if (!record) {
    return { ok: false, error: "This audio is no longer available." };
  }

  beginRun();
  const { entry, wavBytes } = record;

  let durationMs = entry.durationMs;
  let peaks: number[] = [];
  try {
    const analysis = analyzeWavPcm16(wavBytes, TTS_PEAK_BUCKETS);
    durationMs = analysis.durationMs;
    peaks = analysis.peaks;
  } catch {
    // Fall back to the stored metadata; the audio element may still play it.
  }

  playAudio({
    playbackId: crypto.randomUUID(),
    wavBytes,
    durationMs,
    peaks,
    voice: entry.voice,
    truncated: entry.truncated,
  });

  return { ok: true, error: null };
};

/** Synthesizes and plays a short sample without storing it in history. */
export const previewVoice = async (
  voice: string
): Promise<VoicePreviewResult> => {
  const normalized = normalizeVoice(voice);
  if (!isKokoroInstalled()) {
    return {
      ok: false,
      error: "Download Kokoro first to preview voices.",
    };
  }

  const definition = getVoiceDefinition(normalized);
  const previewText = `Hello! This is a preview of the ${definition?.name ?? normalized} voice.`;
  const { token, signal } = beginRun();

  try {
    const speech = await synthesizeSpeech({
      text: previewText,
      voice: normalized,
      speed: getSettings().speechSpeed,
      signal,
    });
    if (!isCurrentRun(token)) {
      return { ok: true, error: null };
    }

    setPopupAudio({
      playbackId: speech.requestId,
      requestId: speech.requestId,
      mimeType: "audio/wav",
      wavBytes: speech.wavBytes,
      durationMs: speech.durationMs,
      peaks: speech.peaks,
    });
    showPopup(
      createSnapshot({
        phase: "playing",
        peaks: speech.peaks,
        durationMs: speech.durationMs,
        positionMs: 0,
        muted: getPopupSnapshot().muted,
        voice: speech.voice,
        playbackId: speech.requestId,
      })
    );
    return { ok: true, error: null };
  } catch (error) {
    if (error instanceof KokoroError && error.code === "ABORTED") {
      return { ok: true, error: null };
    }
    return { ok: false, error: getSpeakableError(error) };
  }
};

/** Skips forward or backward in the currently active floating badge. */
export const skipPlayback = (deltaMs: number): void => {
  const { phase } = getPopupSnapshot();
  if (phase !== "playing" && phase !== "paused" && phase !== "done") return;
  sendPopupSkip(deltaMs);
};

/**
 * Captures selected text, translates it offline, and shows the result in the
 * dedicated Translation popup window (keeping the TTS badge untouched).
 */
export const translateSelectedText = async (): Promise<void> => {
  if (isSelectionCaptureInFlight()) return;

  const { token, signal } = beginRun();
  const {
    translationSourceLang,
    translationTargetLang,
    translationOutputMode,
  } = getSettings();
  if (translationOutputMode !== "directAudio") {
    showTranslationPopup({
      sourceLang: translationSourceLang,
      targetLang: translationTargetLang,
      translatedText: "",
      voiceSupported: false,
      error: null,
      isLoading: true,
    });
  } else {
    hideTranslationPopup();
  }

  const capture = await captureSelectedText();
  if (!isCurrentRun(token)) return;
  if ("reason" in capture) {
    if (capture.reason === "busy") return;
    showTranslationPopup({
      sourceLang: "auto",
      targetLang: translationTargetLang,
      translatedText: "",
      voiceSupported: false,
      error: capture.message,
      isLoading: false,
    });
    return;
  }

  const translated = await translateText(
    capture.text,
    translationSourceLang,
    translationTargetLang
  );
  if (!isCurrentRun(token) || signal.aborted) return;

  if (!translated.ok || !translated.translatedText) {
    showTranslationPopup({
      sourceLang: translationSourceLang,
      targetLang: translationTargetLang,
      translatedText: "",
      voiceSupported: false,
      error: translated.error ?? "Translation failed.",
    });
    return;
  }

  if (translationOutputMode === "directAudio") {
    hideTranslationPopup();
    await speakTextDirect(translated.translatedText, translationTargetLang);
    return;
  }

  showTranslationPopup({
    sourceLang: translated.detectedSourceLang ?? translationSourceLang,
    targetLang: translationTargetLang,
    translatedText: translated.translatedText,
    voiceSupported: true,
    error: null,
    isLoading: false,
  });
};

/** Speaks translated text directly through Kokoro (English) or MMS-TTS (other languages). */
export const speakTextDirect = async (
  text: string,
  targetLang?: string
): Promise<void> => {
  const { token, signal } = beginRun();
  const { voice, speechSpeed } = getSettings();
  const langVoice = targetLang ? getKokoroVoiceForLang(targetLang) : undefined;

  if (targetLang && langVoice === null) {
    if (!isMmsTtsSupportedForLang(targetLang)) {
      showFailure(
        "error",
        `Audio is not available for ${targetLang.toUpperCase()} yet.`
      );
      return;
    }
    try {
      if (!isMmsTtsVoiceInstalled(targetLang)) {
        const installed = await installMmsTtsVoice(targetLang);
        if (!isCurrentRun(token) || signal.aborted) return;
        if (!installed.ok) {
          showFailure(
            "error",
            installed.error ?? `Failed to download ${targetLang.toUpperCase()} voice.`
          );
          return;
        }
      }
      const { samples, sampleRate } = await synthesizeMmsTts(text, targetLang);
      if (!isCurrentRun(token) || signal.aborted) return;
      const wavBytes = encodeWavPcm16(samples, sampleRate);
      const durationMs = Math.round((samples.length / sampleRate) * 1000);
      const peaks = computePeaks(samples, TTS_PEAK_BUCKETS);
      playAudio({
        playbackId: `mms-${Date.now()}`,
        wavBytes,
        durationMs,
        peaks,
        voice: `mms-tts-${targetLang}`,
        truncated: false,
      });
    } catch (error) {
      if (!isCurrentRun(token) || signal.aborted) return;
      showFailure("error", error instanceof Error ? error.message : String(error));
    }
    return;
  }

  if (!isKokoroInstalled()) {
    showFailure(
      "modelMissing",
      "Kokoro isn't downloaded yet. Open ReedAi and click Download Kokoro."
    );
    return;
  }
  const resolvedVoice = langVoice ?? voice;
  try {
    const speech = await synthesizeSpeech({
      text,
      voice: resolvedVoice,
      speed: speechSpeed,
      signal,
    });
    if (!isCurrentRun(token) || signal.aborted) return;
    playAudio({
      playbackId: speech.requestId,
      wavBytes: speech.wavBytes,
      durationMs: speech.durationMs,
      peaks: speech.peaks,
      voice: speech.voice,
      truncated: false,
    });
  } catch (error) {
    if (!isCurrentRun(token) || signal.aborted) return;
    showFailure(getFailurePhase(error), getSpeakableError(error));
  }
};

/** Called when the user dismisses the badge mid-request. */
export const stopPlayback = (): void => {
  cancelPlaybackWork();
  hidePopup();
};
