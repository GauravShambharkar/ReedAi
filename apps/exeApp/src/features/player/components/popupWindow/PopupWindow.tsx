import { useEffect, useState } from "react";
import { cn } from "../../../../utils/cn.util";
import { POPUP_LAYOUT } from "../../data/player.data";
import { usePlayerController } from "../../hooks/player/usePlayerController.hook";
import { usePlayerStore } from "../../store/player.store";
import { ControlDock } from "../controlDock/ControlDock";
import { TimerChip } from "../timerChip/TimerChip";

export const PopupWindow = () => {
  usePlayerController();
  const phase = usePlayerStore((state) => state.snapshot.phase);
  const isClosing = usePlayerStore((state) => state.isClosing);
  const badgePosition = usePlayerStore(
    (state) => state.preferences.badgePosition
  );

  const [isEntered, setIsEntered] = useState(false);

  useEffect(() => {
    if (phase === "idle") {
      setIsEntered(false);
      return;
    }

    const frameId = requestAnimationFrame(() => {
      setIsEntered(true);
    });
    return () => cancelAnimationFrame(frameId);
  }, [phase]);

  if (phase === "idle") return null;

  const isBottom = badgePosition === "bottomCenter";
  const isVisible = isEntered && !isClosing;

  return (
    <div
      className="flex h-full w-full flex-col items-center font-sans antialiased select-none"
      style={
        isBottom
          ? {
              justifyContent: "flex-end",
              paddingBottom: POPUP_LAYOUT.bottomEdgeOffsetPx,
            }
          : {
              justifyContent: "flex-start",
              paddingTop: POPUP_LAYOUT.topEdgeOffsetPx,
            }
      }
    >
      <div
        className={cn(
          "flex flex-col items-center transition-[opacity,transform] duration-200 ease-out will-change-[opacity,transform]",
          isVisible
            ? "translate-y-0 scale-100 opacity-100"
            : isBottom
              ? "translate-y-2 scale-95 opacity-0"
              : "-translate-y-2 scale-95 opacity-0"
        )}
      >
        <TimerChip />
        <ControlDock />
      </div>
    </div>
  );
};
