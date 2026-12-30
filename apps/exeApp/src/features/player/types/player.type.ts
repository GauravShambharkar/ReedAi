import type { BadgePosition, TimerDisplayMode } from "../../setup/types/setup.type";

export type PopupPhase =
  | "idle"
  | "capturing"
  | "synthesizing"
  | "playing"
  | "paused"
  | "done"
  | "modelMissing"
  | "error";

export interface PopupSnapshot {
  phase: PopupPhase;
  /** Normalized 0..1 waveform amplitude buckets for the current utterance. */
  peaks: number[];
  durationMs: number;
  positionMs: number;
  muted: boolean;
  message: string | null;
  truncated: boolean;
  /** Identifies the current playback/utterance, or null when none is loaded. */
  playbackId: string | null;
  voice: string | null;
}

export interface PopupAudioPayload {
  playbackId: string;
  requestId: string;
  mimeType: "audio/wav";
  wavBytes: Uint8Array;
  durationMs: number;
  peaks: number[];
  chunkIndex?: number;
  isLastChunk?: boolean;
  append?: boolean;
}

export interface PopupPreferences {
  timerDisplay: TimerDisplayMode;
  badgePosition: BadgePosition;
}

export type PopupCommand =
  | { type: "togglePlay"; phase: "playing" | "paused"; positionMs: number }
  | { type: "seek"; positionMs: number }
  | { type: "mute"; muted: boolean }
  | { type: "ended" }
  | { type: "playbackError"; message: string }
  | { type: "stop" }
  | { type: "openApp" };

export interface ReedAiPopupBridge {
  getSnapshot: () => Promise<PopupSnapshot>;
  getAudio: () => Promise<PopupAudioPayload | null>;
  sendCommand: (command: PopupCommand) => void;
  onSnapshot: (listener: (snapshot: PopupSnapshot) => void) => () => void;
  onAudio: (listener: (payload: PopupAudioPayload | null) => void) => () => void;
  getPreferences: () => Promise<PopupPreferences>;
  onPreferences: (listener: (preferences: PopupPreferences) => void) => () => void;
  onSkip: (listener: (deltaMs: number) => void) => () => void;
  /** Toggles OS-level mouse hit testing for the visible badge area. */
  setMouseEvents: (interactive: boolean) => void;
}

declare global {
  interface Window {
    reedAiPopup?: ReedAiPopupBridge;
  }
}
