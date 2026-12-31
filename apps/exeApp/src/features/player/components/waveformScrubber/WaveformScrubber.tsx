import { cn } from "../../../../utils/cn.util";
import { ReedAiLogo } from "../../../setup/components/reedAiLogo/ReedAiLogo";
import { useWaveformScrubber } from "../../hooks/player/useWaveformScrubber.hook";

export const WaveformScrubber = () => {
  const {
    containerRef,
    canvasRef,
    isActive,
    canScrub,
    isScrubbing,
    durationMs,
    positionMs,
    handlers,
  } = useWaveformScrubber();

  const showWaveform = isActive || isScrubbing;

  return (
    <div
      ref={containerRef}
      role="slider"
      aria-label="Drag to seek audio"
      aria-valuemin={0}
      aria-valuemax={Math.max(1, Math.round(durationMs))}
      aria-valuenow={Math.round(positionMs)}
      {...handlers}
      className={cn(
        "relative flex h-9 w-[56px] shrink-0 touch-none items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(40,40,45,0.95)_0%,rgba(17,17,20,0.98)_100%)] p-2 shadow-[0_4px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]",
        isScrubbing
          ? "cursor-grabbing"
          : canScrub
            ? "cursor-grab"
            : "cursor-default"
      )}
    >
      <canvas
        ref={canvasRef}
        width={34}
        height={18}
        className={cn(
          "block h-[18px] w-[34px] transition-[opacity,filter] duration-200 ease-out",
          showWaveform ? "opacity-100 blur-0" : "opacity-0 blur-[3px]"
        )}
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      />
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 flex items-center justify-center transition-[transform,opacity,filter] duration-200 ease-out will-change-[transform,opacity,filter]",
          showWaveform
            ? "translate-y-3 scale-90 opacity-0 blur-[4px]"
            : "translate-y-0 scale-100 opacity-100 blur-0"
        )}
      >
        <ReedAiLogo className="h-3.5 w-3.5" />
      </span>
    </div>
  );
};
