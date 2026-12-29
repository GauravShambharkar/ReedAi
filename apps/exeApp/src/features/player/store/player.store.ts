import { create } from "zustand";
import type {
  PopupCommand,
  PopupPreferences,
  PopupSnapshot,
} from "../types/player.type";
import { clamp, isTransportDisabled } from "../utils/player/player.util";
import { getPlayerAudioController } from "../utils/player/playerAudio.util";

export const EMPTY_POPUP_SNAPSHOT: PopupSnapshot = {
  phase: "idle",
  peaks: [],
  durationMs: 0,
  positionMs: 0,
  muted: false,
  message: null,
  truncated: false,
  playbackId: null,
  voice: null,
};

export const DEFAULT_POPUP_PREFERENCES: PopupPreferences = {
  timerDisplay: "elapsed",
  badgePosition: "topCenter",
};

const emitCommand = (command: PopupCommand): void => {
  window.reedAiPopup?.sendCommand(command);
};

const POPUP_EXIT_DURATION_MS = 180;
let closeTimer: number | null = null;

const clearCloseTimer = (): void => {
  if (closeTimer !== null) {
    window.clearTimeout(closeTimer);
    closeTimer = null;
  }
};

interface PlayerStoreState {
  snapshot: PopupSnapshot;
  preferences: PopupPreferences;
  /** Live normalized frequency bands from the audio analyser, when available. */
  liveBands: number[];
  isScrubbing: boolean;
  isClosing: boolean;
  applySnapshot: (snapshot: PopupSnapshot) => void;
  applyPreferences: (preferences: PopupPreferences) => void;
  setLiveBands: (bands: number[]) => void;
  togglePlay: () => void;
  requestClose: () => void;
  stop: () => void;
  skipRelative: (deltaMs: number) => void;
  seekTo: (positionMs: number) => void;
  beginScrub: () => void;
  endScrub: () => void;
  toggleMute: () => void;
  syncPosition: (positionMs: number) => void;
  finishPlaybackFromAudio: () => void;
  reportPlaybackError: (message: string) => void;
  openApp: () => void;
}

export const usePlayerStore = create<PlayerStoreState>((set, get) => ({
  snapshot: EMPTY_POPUP_SNAPSHOT,
  preferences: DEFAULT_POPUP_PREFERENCES,
  liveBands: [],
  isScrubbing: false,
  isClosing: false,

  applySnapshot: (snapshot) => {
    const previous = get().snapshot;
    const nextState: Partial<PlayerStoreState> = { snapshot };
    if (snapshot.phase !== "idle") {
      clearCloseTimer();
      nextState.isClosing = false;
    }
    if (snapshot.playbackId !== previous.playbackId || snapshot.phase === "idle") {
      nextState.liveBands = [];
      nextState.isScrubbing = false;
    }
    set(nextState);
  },

  applyPreferences: (preferences) => set({ preferences }),

  setLiveBands: (bands) => set({ liveBands: bands }),

  togglePlay: () => {
    const { snapshot } = get();
    if (
      snapshot.phase !== "playing" &&
      snapshot.phase !== "paused" &&
      snapshot.phase !== "done"
    ) {
      return;
    }

    const positionMs = snapshot.phase === "done" ? 0 : snapshot.positionMs;
    const phase = snapshot.phase === "playing" ? "paused" : "playing";
    const controller = getPlayerAudioController();

    if (phase === "playing") {
      controller?.play(positionMs);
    } else {
      controller?.pause();
    }

    set({ snapshot: { ...snapshot, phase, positionMs } });
    emitCommand({ type: "togglePlay", phase, positionMs });
  },

  requestClose: () => {
    const { snapshot, isClosing } = get();
    if (isClosing || snapshot.phase === "idle") return;

    getPlayerAudioController()?.stop();
    set({ isClosing: true });
    clearCloseTimer();
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      usePlayerStore.getState().stop();
    }, POPUP_EXIT_DURATION_MS);
  },

  stop: () => {
    clearCloseTimer();
    getPlayerAudioController()?.stop();
    emitCommand({ type: "stop" });
    set((state) => ({
      snapshot: { ...EMPTY_POPUP_SNAPSHOT, muted: state.snapshot.muted },
      liveBands: [],
      isScrubbing: false,
      isClosing: false,
    }));
  },

  skipRelative: (deltaMs) => {
    const { snapshot } = get();
    if (isTransportDisabled(snapshot.phase)) return;

    const positionMs = clamp(snapshot.positionMs + deltaMs, 0, snapshot.durationMs);
    const controller = getPlayerAudioController();

    if (snapshot.phase === "done") {
      set({ snapshot: { ...snapshot, phase: "paused", positionMs } });
      controller?.seek(positionMs);
      emitCommand({ type: "togglePlay", phase: "paused", positionMs });
      return;
    }

    set({ snapshot: { ...snapshot, positionMs } });
    controller?.seek(positionMs);
    emitCommand({ type: "seek", positionMs });
  },

  seekTo: (positionMs) => {
    const { snapshot } = get();
    if (isTransportDisabled(snapshot.phase) || snapshot.durationMs <= 0) return;

    const clamped = clamp(positionMs, 0, snapshot.durationMs);
    const controller = getPlayerAudioController();

    if (snapshot.phase === "done") {
      set({ snapshot: { ...snapshot, phase: "paused", positionMs: clamped } });
      controller?.seek(clamped);
      emitCommand({ type: "togglePlay", phase: "paused", positionMs: clamped });
      return;
    }

    set({ snapshot: { ...snapshot, positionMs: clamped } });
    controller?.seek(clamped);
    emitCommand({ type: "seek", positionMs: clamped });
  },

  beginScrub: () => set({ isScrubbing: true }),

  endScrub: () => {
    const { snapshot } = get();
    set({ isScrubbing: false });

    if (!isTransportDisabled(snapshot.phase) && snapshot.durationMs > 0) {
      getPlayerAudioController()?.seek(snapshot.positionMs);
      emitCommand({ type: "seek", positionMs: snapshot.positionMs });
    }
  },

  toggleMute: () => {
    const { snapshot } = get();
    if (isTransportDisabled(snapshot.phase)) return;

    const muted = !snapshot.muted;
    getPlayerAudioController()?.setMuted(muted);
    set({ snapshot: { ...snapshot, muted } });
    emitCommand({ type: "mute", muted });
  },

  syncPosition: (positionMs) => {
    const { snapshot, isScrubbing } = get();
    if (isScrubbing || snapshot.phase !== "playing" || snapshot.durationMs <= 0) {
      return;
    }

    const clamped = clamp(positionMs, 0, snapshot.durationMs);
    if (Math.abs(clamped - snapshot.positionMs) < 20) return;
    set({ snapshot: { ...snapshot, positionMs: clamped } });
  },

  finishPlaybackFromAudio: () => {
    const { snapshot } = get();
    if (snapshot.phase !== "playing") return;

    set({
      snapshot: {
        ...snapshot,
        phase: "done",
        positionMs: snapshot.durationMs,
      },
      liveBands: [],
    });
    emitCommand({ type: "ended" });
  },

  reportPlaybackError: (message) => {
    const { snapshot } = get();
    set({
      snapshot: {
        ...snapshot,
        phase: "error",
        message,
      },
      liveBands: [],
    });
    emitCommand({ type: "playbackError", message });
  },

  openApp: () => {
    getPlayerAudioController()?.stop();
    emitCommand({ type: "openApp" });
    set({ snapshot: { ...EMPTY_POPUP_SNAPSHOT, phase: "idle" }, liveBands: [] });
  },
}));
