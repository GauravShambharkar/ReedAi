import { useEffect } from "react";
import type { PopupAudioPayload } from "../../types/player.type";
import { usePlayerStore } from "../../store/player.store";
import {
  registerPlayerAudioController,
  type PlayerAudioController,
} from "../../utils/player/playerAudio.util";

const BAR_COUNT = 9;
const BANDS_UPDATE_INTERVAL_MS = 50;

const ignore = (): void => undefined;

type WebkitWindow = Window & {
  webkitAudioContext?: typeof AudioContext;
};

const toUint8Array = (raw: unknown): Uint8Array => {
  if (raw instanceof Uint8Array) return raw;
  if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
  if (ArrayBuffer.isView(raw)) {
    return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
  }
  if (Array.isArray(raw)) return new Uint8Array(raw);
  if (raw && typeof raw === "object") {
    const values = Object.values(raw as Record<string, number>);
    if (values.length > 0 && typeof values[0] === "number") {
      return new Uint8Array(values);
    }
  }
  return new Uint8Array(0);
};

/**
 * Decodes and plays WAV payloads delivered over IPC using Web Audio API.
 * Supports both single-buffer playback and chunked streaming (append: true)
 * so multi-sentence selections start speaking immediately on chunk 0 while
 * subsequent chunks are decoded and queued seamlessly.
 */
export const usePopupAudio = (): void => {
  useEffect(() => {
    const bridge = window.reedAiPopup;
    if (!bridge) return;

    let active = true;
    let loadGeneration = 0;
    let loadedPlaybackId: string | null = null;
    let audioContext: AudioContext | null = null;
    let analyser: AnalyserNode | null = null;
    let gainNode: GainNode | null = null;
    let sourceNode: AudioBufferSourceNode | null = null;
    let frequencyData: Uint8Array<ArrayBuffer> | null = null;

    let chunks: AudioBuffer[] = [];
    let currentChunkIndex = 0;
    let isLastChunkLoaded = true;
    let waitingForNextChunk = false;

    let isPlaying = false;
    let chunkOffsetSec = 0;
    let startedAtCtxTime = 0;
    let rafId = 0;
    let lastBandsUpdate = 0;
    let decodeQueue: Promise<void> = Promise.resolve();

    const enqueuePayload = (payload: PopupAudioPayload | null): void => {
      decodeQueue = decodeQueue
        .then(() => loadPayload(payload))
        .catch(ignore);
    };

    const ensureGraph = (): AudioContext | null => {
      if (audioContext && analyser && gainNode) return audioContext;
      const Ctor =
        window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
      if (!Ctor) return null;

      audioContext = new Ctor();
      analyser = audioContext.createAnalyser();
      analyser.fftSize = 128;
      analyser.smoothingTimeConstant = 0.72;
      gainNode = audioContext.createGain();
      analyser.connect(gainNode);
      gainNode.connect(audioContext.destination);
      frequencyData = new Uint8Array(analyser.frequencyBinCount);
      return audioContext;
    };

    const stopRaf = (): void => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const stopSourceNode = (): void => {
      isPlaying = false;
      if (!sourceNode) return;
      const node = sourceNode;
      sourceNode = null;
      node.onended = null;
      try {
        node.stop();
      } catch {
        // Source may already be stopped.
      }
      try {
        node.disconnect();
      } catch {
        // Source may already be disconnected.
      }
    };

    const getChunkStartSec = (index: number): number => {
      let total = 0;
      for (let i = 0; i < index && i < chunks.length; i += 1) {
        total += chunks[i]?.duration ?? 0;
      }
      return total;
    };

    const getTotalDurationSec = (): number =>
      chunks.reduce((sum, buf) => sum + buf.duration, 0);

    const getCurrentTimeSec = (): number => {
      const base = getChunkStartSec(currentChunkIndex);
      if (!isPlaying || !audioContext) return base + chunkOffsetSec;
      const elapsed = Math.max(0, audioContext.currentTime - startedAtCtxTime);
      const chunkDur = chunks[currentChunkIndex]?.duration ?? 0;
      return base + Math.min(chunkDur, chunkOffsetSec + elapsed);
    };

    const resolvePosition = (
      globalSec: number
    ): { index: number; offsetSec: number } => {
      if (chunks.length === 0) return { index: 0, offsetSec: 0 };
      let remaining = Math.max(0, globalSec);
      for (let i = 0; i < chunks.length; i += 1) {
        const dur = chunks[i]?.duration ?? 0;
        if (remaining < dur || i === chunks.length - 1) {
          return { index: i, offsetSec: Math.min(remaining, dur) };
        }
        remaining -= dur;
      }
      return { index: 0, offsetSec: 0 };
    };

    const publishBands = (now: number): void => {
      if (!analyser || !frequencyData) return;
      if (now - lastBandsUpdate < BANDS_UPDATE_INTERVAL_MS) return;
      lastBandsUpdate = now;
      analyser.getByteFrequencyData(frequencyData);

      const binCount = frequencyData.length;
      const usable = Math.max(1, Math.floor(binCount * 0.65));
      const bands = Array.from({ length: BAR_COUNT }, (_, index) => {
        const start = Math.floor((index / BAR_COUNT) * usable);
        const end = Math.max(
          start + 1,
          Math.floor(((index + 1) / BAR_COUNT) * usable)
        );
        let sum = 0;
        let count = 0;
        for (let bin = start; bin < end && bin < binCount; bin += 1) {
          sum += frequencyData?.[bin] ?? 0;
          count += 1;
        }
        const average = count > 0 ? sum / count / 255 : 0;
        return Math.min(0.98, Math.max(0.08, average));
      });
      usePlayerStore.getState().setLiveBands(bands);
    };

    const frame = (now: number): void => {
      rafId = 0;
      if (!active || !isPlaying) return;
      usePlayerStore.getState().syncPosition(getCurrentTimeSec() * 1000);
      publishBands(now);
      rafId = requestAnimationFrame(frame);
    };

    const ensureFrameLoop = (): void => {
      if (!active || !isPlaying || rafId !== 0) return;
      rafId = requestAnimationFrame(frame);
    };

    const reportError = (detail: string): void => {
      console.error("[popupAudio] Playback failed:", detail);
      usePlayerStore
        .getState()
        .reportPlaybackError("Could not play the audio.");
    };

    const startChunk = (index: number, offsetInChunkSec: number): void => {
      const ctx = ensureGraph();
      const buffer = chunks[index];
      if (!ctx || !analyser || !gainNode || !buffer) return;

      stopSourceNode();
      stopRaf();
      waitingForNextChunk = false;

      if (ctx.state === "suspended") {
        void ctx.resume().catch(ignore);
      }

      gainNode.gain.value = usePlayerStore.getState().snapshot.muted ? 0 : 1;

      const startSec =
        offsetInChunkSec >= buffer.duration
          ? 0
          : Math.max(0, Math.min(offsetInChunkSec, buffer.duration));

      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(analyser);

      currentChunkIndex = index;
      chunkOffsetSec = startSec;
      startedAtCtxTime = ctx.currentTime;
      isPlaying = true;
      sourceNode = node;

      node.onended = () => {
        if (!active || sourceNode !== node || !isPlaying) return;
        sourceNode = null;
        isPlaying = false;
        stopRaf();

        const nextIndex = index + 1;
        if (nextIndex < chunks.length) {
          startChunk(nextIndex, 0);
          return;
        }

        if (!isLastChunkLoaded) {
          currentChunkIndex = nextIndex;
          chunkOffsetSec = 0;
          waitingForNextChunk = true;
          usePlayerStore.getState().setLiveBands([]);
          return;
        }

        currentChunkIndex = index;
        chunkOffsetSec = buffer.duration;
        usePlayerStore.getState().setLiveBands([]);
        usePlayerStore.getState().finishPlaybackFromAudio();
      };

      try {
        node.start(0, startSec);
        ensureFrameLoop();
      } catch (error) {
        isPlaying = false;
        sourceNode = null;
        reportError(error instanceof Error ? error.message : String(error));
      }
    };

    const startFromGlobalSec = (seconds: number): void => {
      if (chunks.length === 0) return;
      const total = getTotalDurationSec();
      const clamped = seconds >= total ? 0 : Math.max(0, seconds);
      const { index, offsetSec } = resolvePosition(clamped);
      startChunk(index, offsetSec);
    };

    const unload = (): void => {
      loadGeneration += 1;
      stopRaf();
      stopSourceNode();
      chunks = [];
      currentChunkIndex = 0;
      chunkOffsetSec = 0;
      isLastChunkLoaded = true;
      waitingForNextChunk = false;
      loadedPlaybackId = null;
      usePlayerStore.getState().setLiveBands([]);
    };

    const loadPayload = async (
      payload: PopupAudioPayload | null
    ): Promise<void> => {
      if (!active) return;
      if (!payload) {
        unload();
        return;
      }

      const isAppend =
        Boolean(payload.append) && loadedPlaybackId === payload.playbackId;

      if (!isAppend && loadedPlaybackId === payload.playbackId && chunks.length > 0) {
        return;
      }

      const ctx = ensureGraph();
      if (!ctx) {
        reportError("Web Audio API is unavailable.");
        return;
      }

      const bytes = toUint8Array(payload.wavBytes);
      if (bytes.byteLength === 0) {
        if (isAppend && payload.isLastChunk) {
          isLastChunkLoaded = true;
          if (waitingForNextChunk) {
            waitingForNextChunk = false;
            usePlayerStore.getState().setLiveBands([]);
            usePlayerStore.getState().finishPlaybackFromAudio();
          }
          return;
        }
        reportError("Received empty audio buffer.");
        return;
      }

      if (!isAppend) {
        loadGeneration += 1;
        stopRaf();
        stopSourceNode();
        chunks = [];
        currentChunkIndex = 0;
        chunkOffsetSec = 0;
        waitingForNextChunk = false;
        loadedPlaybackId = payload.playbackId;
      }

      isLastChunkLoaded = payload.isLastChunk ?? true;
      const myGeneration = loadGeneration;

      try {
        const bufferCopy = bytes.slice().buffer;
        const decoded = await ctx.decodeAudioData(bufferCopy);
        if (!active || myGeneration !== loadGeneration) return;

        chunks.push(decoded);

        const snapshot = usePlayerStore.getState().snapshot;
        const shouldPlay =
          snapshot.phase === "playing" &&
          (snapshot.playbackId === payload.playbackId || !snapshot.playbackId);

        if (!isAppend && shouldPlay) {
          startFromGlobalSec(snapshot.positionMs / 1000);
        } else if (isAppend && waitingForNextChunk && snapshot.phase === "playing") {
          startChunk(currentChunkIndex, 0);
        }
      } catch (error) {
        if (!active || myGeneration !== loadGeneration) return;
        reportError(error instanceof Error ? error.message : String(error));
      }
    };

    const controller: PlayerAudioController = {
      play: (positionMs) => {
        if (chunks.length === 0) return;
        startFromGlobalSec(Math.max(0, positionMs) / 1000);
      },
      pause: () => {
        waitingForNextChunk = false;
        if (!isPlaying) return;
        const globalSec = getCurrentTimeSec();
        const { index, offsetSec } = resolvePosition(globalSec);
        currentChunkIndex = index;
        chunkOffsetSec = offsetSec;
        stopSourceNode();
        stopRaf();
      },
      seek: (positionMs) => {
        if (chunks.length === 0) return;
        const total = getTotalDurationSec();
        const targetSec = Math.max(0, Math.min(positionMs / 1000, total));
        const { index, offsetSec } = resolvePosition(targetSec);
        currentChunkIndex = index;
        chunkOffsetSec = offsetSec;
        if (isPlaying || waitingForNextChunk) {
          startChunk(index, offsetSec);
        }
      },
      setMuted: (muted) => {
        if (gainNode) {
          gainNode.gain.value = muted ? 0 : 1;
        }
      },
      stop: () => {
        waitingForNextChunk = false;
        stopRaf();
        stopSourceNode();
        currentChunkIndex = 0;
        chunkOffsetSec = 0;
        usePlayerStore.getState().setLiveBands([]);
      },
    };

    const unregisterController = registerPlayerAudioController(controller);

    const unsubscribeStore = usePlayerStore.subscribe((state, previous) => {
      const snapshot = state.snapshot;
      const previousSnapshot = previous.snapshot;

      if (snapshot.playbackId !== previousSnapshot.playbackId) {
        if (snapshot.phase === "idle" && snapshot.playbackId === null) {
          unload();
          return;
        }
        if (
          loadedPlaybackId &&
          snapshot.playbackId &&
          loadedPlaybackId !== snapshot.playbackId
        ) {
          stopRaf();
          stopSourceNode();
        }
      }

      if (snapshot.phase === "idle" && previousSnapshot.phase !== "idle") {
        unload();
        return;
      }

      if (
        snapshot.phase === "playing" &&
        (previousSnapshot.phase !== "playing" ||
          previousSnapshot.playbackId !== snapshot.playbackId) &&
        loadedPlaybackId === snapshot.playbackId &&
        chunks.length > 0 &&
        !isPlaying
      ) {
        startFromGlobalSec(snapshot.positionMs / 1000);
      }
    });

    bridge
      .getAudio()
      .then((payload) => {
        if (active) enqueuePayload(payload);
      })
      .catch(ignore);

    const unsubscribeAudio = bridge.onAudio((payload) => {
      enqueuePayload(payload);
    });

    return () => {
      active = false;
      loadGeneration += 1;
      stopRaf();
      unsubscribeAudio();
      unsubscribeStore();
      unregisterController();
      stopSourceNode();
      if (audioContext) {
        void audioContext.close().catch(ignore);
      }
    };
  }, []);
};
