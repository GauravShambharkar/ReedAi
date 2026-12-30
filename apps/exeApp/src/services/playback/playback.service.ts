import crypto from "node:crypto";
import type {
  HistoryPlayResult,
} from "../../features/history/types/history.type";
import type { PopupSnapshot } from "../../features/player/types/player.type";
import type { VoicePreviewResult } from "../../features/setup/types/setup.type";
import { analyzeWavPcm16 } from "../../shared/audio.util";
import {
  TTS_PEAK_BUCKETS,
  TTS_SPEED,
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
  type SynthesizedSpeech,
} from "../kokoro/kokoro.service";
import { getSettings } from "../settings/settings.service";
import {
  getPopupSnapshot,
  hidePopup,
  isPopupVisible,
  sendPopupSkip,
  setPopupAudio,
  showPopup,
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

  const capture = await captureSelectedText();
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

  let speech: SynthesizedSpeech;
  try {
    speech = await synthesizeSpeech({
      text: capture.text,
      voice: getSettings().voice,
      speed: TTS_SPEED,
      signal,
    });
  } catch (error) {
    if (!isCurrentRun(token) || signal.aborted) return;
    if (error instanceof KokoroError && error.code === "ABORTED") return;
    showFailure(getFailurePhase(error), getSpeakableError(error));
    return;
  }

  if (!isCurrentRun(token)) return;

  try {
    saveHistoryEntry({
      text: capture.text,
      voice: speech.voice,
      speed: speech.speed,
      durationMs: speech.durationMs,
      sampleRate: speech.sampleRate,
      wavBytes: speech.wavBytes,
      truncated: capture.truncated,
    });
  } catch (error) {
    // A history write failure must not prevent playback.
    console.error(
      "[history] Could not save utterance:",
      getKokoroErrorMessage(error)
    );
  }

  const currentMuted = getPopupSnapshot().muted;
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
      muted: currentMuted,
      voice: speech.voice,
      truncated: capture.truncated,
      playbackId: speech.requestId,
    })
  );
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
  const { token, signal } = beginRun();

  try {
    const speech = await synthesizeSpeech({
      text: `Hello! This is a preview of the ${definition?.name ?? normalized} voice.`,
      voice: normalized,
      speed: TTS_SPEED,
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

/** Called when the user dismisses the badge mid-request. */
export const stopPlayback = (): void => {
  cancelPlaybackWork();
  hidePopup();
};
