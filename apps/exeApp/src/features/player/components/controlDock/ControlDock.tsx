import {
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbRewindBackward5,
  TbRewindForward5,
  TbX,
} from "react-icons/tb";
import { usePlayerStore } from "../../store/player.store";
import { isTransportDisabled } from "../../utils/player/player.util";
import { DockButton } from "../dockButton/DockButton";
import { WaveformScrubber } from "../waveformScrubber/WaveformScrubber";

const ICON_SIZE = 12;
const SKIP_STEP_MS = 5_000;

export const ControlDock = () => {
  const phase = usePlayerStore((state) => state.snapshot.phase);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const skipRelative = usePlayerStore((state) => state.skipRelative);
  const requestClose = usePlayerStore((state) => state.requestClose);

  const transportDisabled = isTransportDisabled(phase);
  const isPlaying = phase === "playing";

  return (
    <div className="relative mt-[6px] flex w-[200px] items-center justify-center gap-1.5 rounded-full border border-white/[0.07] bg-[linear-gradient(180deg,rgba(26,26,29,0.97)_0%,rgba(11,11,13,0.98)_100%)] px-3 py-[3px] shadow-[0_18px_38px_rgba(0,0,0,0.6),0_3px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)]">
      <span
        aria-hidden="true"
        className="absolute -top-[5px] left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#c81e1e] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
      />

      <DockButton
        label={isPlaying ? "Pause" : "Play"}
        onClick={togglePlay}
        disabled={transportDisabled}
        icon={
          isPlaying ? (
            <TbPlayerPauseFilled size={ICON_SIZE} />
          ) : (
            <TbPlayerPlayFilled size={ICON_SIZE} />
          )
        }
      />
      <DockButton
        label="Back 5 seconds"
        onClick={() => skipRelative(-SKIP_STEP_MS)}
        disabled={transportDisabled}
        icon={<TbRewindBackward5 size={ICON_SIZE} />}
      />
      <WaveformScrubber />
      <DockButton
        label="Forward 5 seconds"
        onClick={() => skipRelative(SKIP_STEP_MS)}
        disabled={transportDisabled}
        icon={<TbRewindForward5 size={ICON_SIZE} />}
      />
      <DockButton
        label="Close"
        onClick={requestClose}
        icon={<TbX size={ICON_SIZE} />}
      />
    </div>
  );
};
