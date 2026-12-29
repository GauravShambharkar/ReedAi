import type { TimerDisplayMode } from "../../../setup/types/setup.type";
import { formatTimestamp } from "../../../setup/utils/setup/setup.util";
import type { PopupPhase, PopupSnapshot } from "../../types/player.type";

export const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const getProgress = (positionMs: number, durationMs: number): number =>
  durationMs > 0 ? clamp(positionMs / durationMs, 0, 1) : 0;

export const isBusyPhase = (phase: PopupPhase): boolean =>
  phase === "capturing" || phase === "synthesizing";

export const isUnavailablePhase = (phase: PopupPhase): boolean =>
  phase === "modelMissing" || phase === "error";

export const isTransportDisabled = (phase: PopupPhase): boolean =>
  phase === "idle" || isBusyPhase(phase) || isUnavailablePhase(phase);

export const getTimerLabel = (
  snapshot: PopupSnapshot,
  timerDisplay: TimerDisplayMode
): string => {
  switch (snapshot.phase) {
    case "capturing":
      return "Capturing…";
    case "synthesizing":
      return "Generating…";
    case "modelMissing":
      return snapshot.message || "Model needed";
    case "error":
      return snapshot.message || "Playback error";
    case "done":
      return "Done";
    case "playing":
    case "paused": {
      const elapsed = formatTimestamp(snapshot.positionMs);
      if (timerDisplay === "elapsedTotal") {
        return `${elapsed} / ${formatTimestamp(snapshot.durationMs)}`;
      }
      return elapsed;
    }
    default:
      return "";
  }
};
