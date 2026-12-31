import { cn } from "../../../../utils/cn.util";
import { usePlayerStore } from "../../store/player.store";
import {
  getTimerLabel,
  isUnavailablePhase,
} from "../../utils/player/player.util";

export const TimerChip = () => {
  const snapshot = usePlayerStore((state) => state.snapshot);
  const timerDisplay = usePlayerStore(
    (state) => state.preferences.timerDisplay,
  );
  const label = getTimerLabel(snapshot, timerDisplay);
  const isErrorTone = isUnavailablePhase(snapshot.phase);

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "relative z-20 flex items-center justify-center rounded-full border shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]",
        isErrorTone
          ? "min-h-[26px] max-w-[280px] border-red-500/30 bg-[#160b0d]/95 px-2.5 py-1 text-center text-[12px] leading-snug font-medium text-red-100"
          : "h-[26px] min-w-[52px] max-w-[264px] border-white/10 bg-[#0b0b0d]/95 px-1.5 text-[12px] leading-none font-medium tracking-[-0.01em] text-white tabular-nums",
      )}
    >
      <span
        title={label}
        className={isErrorTone ? "whitespace-normal break-words" : "truncate"}
      >
        {label}
      </span>
    </div>
  );
};
