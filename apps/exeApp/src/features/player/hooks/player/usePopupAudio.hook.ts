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
 * Decodes and plays the WAV payload delivered over IPC using Web Audio API
 * (AudioContext + AudioBufferSourceNode + AnalyserNode). This avoids Blob URL
 * and HTMLAudioElement state/header quirks in Electron while providing live
 * frequency bands and accurate seeking.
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
    let audioBuffer: AudioBuffer | null = null;
    let frequencyData: Uint8Array<ArrayBuffer> | null = null;

    let isPlaying = false;
    let offsetSec = 0;
    let startedAtCtxTime = 0;
    let rafId = 0;
    let lastBandsUpdate = 0;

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

    const getCurrentTimeSec = (): number => {
      if (!isPlaying || !audioContext) return offsetSec;
      const elapsed = Math.max(0, audioContext.currentTime - startedAtCtxTime);
      const duration = audioBuffer?.duration ?? Infinity;
      return Math.min(duration, offsetSec + elapsed);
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

    const startFrom = (seconds: number): void => {
      const ctx = ensureGraph();
      if (!ctx || !analyser || !gainNode || !audioBuffer) return;

      stopSourceNode();
      stopRaf();

      if (ctx.state === "suspended") {
        void ctx.resume().catch(ignore);
      }

      gainNode.gain.value = usePlayerStore.getState().snapshot.muted ? 0 : 1;

      const duration = audioBuffer.duration;
      const startSec =
        seconds >= duration ? 0 : Math.max(0, Math.min(seconds, duration));

      const node = ctx.createBufferSource();
      node.buffer = audioBuffer;
      node.connect(analyser);

      offsetSec = startSec;
      startedAtCtxTime = ctx.currentTime;
      isPlaying = true;
      sourceNode = node;

      node.onended = () => {
        if (!active || sourceNode !== node || !isPlaying) return;
        sourceNode = null;
        isPlaying = false;
        stopRaf();
        offsetSec = audioBuffer?.duration ?? 0;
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

    const unload = (): void => {
      loadGeneration += 1;
      stopRaf();
      stopSourceNode();
      audioBuffer = null;
      loadedPlaybackId = null;
      offsetSec = 0;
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
      if (loadedPlaybackId === payload.playbackId && audioBuffer) return;

      const myGeneration = ++loadGeneration;
      stopRaf();
      stopSourceNode();
      audioBuffer = null;
      loadedPlaybackId = payload.playbackId;
      offsetSec = 0;

      const ctx = ensureGraph();
      if (!ctx) {
        reportError("Web Audio API is unavailable.");
        return;
      }

      const bytes = toUint8Array(payload.wavBytes);
      if (bytes.byteLength === 0) {
        reportError("Received empty audio buffer.");
        return;
      }

      try {
        const bufferCopy = bytes.slice().buffer;
        const decoded = await ctx.decodeAudioData(bufferCopy);
        if (!active || myGeneration !== loadGeneration) return;

        audioBuffer = decoded;
        const snapshot = usePlayerStore.getState().snapshot;
        if (
          snapshot.phase === "playing" &&
          (snapshot.playbackId === payload.playbackId || !snapshot.playbackId)
        ) {
          startFrom(snapshot.positionMs / 1000);
        }
      } catch (error) {
        if (!active || myGeneration !== loadGeneration) return;
        reportError(error instanceof Error ? error.message : String(error));
      }
    };

    const controller: PlayerAudioController = {
      play: (positionMs) => {
        if (!audioBuffer) return;
        startFrom(Math.max(0, positionMs) / 1000);
      },
      pause: () => {
        if (!isPlaying) return;
        offsetSec = getCurrentTimeSec();
        stopSourceNode();
        stopRaf();
      },
      seek: (positionMs) => {
        const duration = audioBuffer?.duration ?? Infinity;
        const targetSec = Math.max(0, Math.min(positionMs / 1000, duration));
        offsetSec = targetSec;
        if (isPlaying) {
          startFrom(targetSec);
        }
      },
      setMuted: (muted) => {
        if (gainNode) {
          gainNode.gain.value = muted ? 0 : 1;
        }
      },
      stop: () => {
        stopRaf();
        stopSourceNode();
        offsetSec = 0;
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
        audioBuffer &&
        !isPlaying
      ) {
        startFrom(snapshot.positionMs / 1000);
      }
    });

    bridge
      .getAudio()
      .then((payload) => {
        if (active) void loadPayload(payload);
      })
      .catch(ignore);

    const unsubscribeAudio = bridge.onAudio((payload) => {
      void loadPayload(payload);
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
