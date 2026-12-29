import { cn } from "../../../../utils/cn.util";
import { useWaveformScrubber } from "../../hooks/player/useWaveformScrubber.hook";

export const WaveformScrubber = () => {
  const {
    containerRef,
    canvasRef,
    canScrub,
    isScrubbing,
    durationMs,
    positionMs,
    handlers,
  } = useWaveformScrubber();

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
        "relative flex h-8 w-[48px] shrink-0 touch-none items-center justify-center rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(40,40,45,0.95)_0%,rgba(17,17,20,0.98)_100%)] p-2 shadow-[0_4px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]",
        isScrubbing
          ? "cursor-grabbing"
          : canScrub
            ? "cursor-grab"
            : "cursor-default",
      )}
    >
      <canvas
        ref={canvasRef}
        width={34}
        height={18}
        className="block h-[18px] w-[34px]"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
        }}
      />
    </div>
  );
};
