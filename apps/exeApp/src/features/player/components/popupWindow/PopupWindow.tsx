import { useEffect, useRef, useState } from "react";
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
  const badgeRef = useRef<HTMLDivElement>(null);
  const isInteractiveRef = useRef(false);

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

  // The popup window is larger than the visible badge so shadows can render.
  // Keep it click-through until the pointer actually sits over the badge.
  useEffect(() => {
    const bridge = window.reedAiPopup;
    if (!bridge) return;

    const applyInteractive = (interactive: boolean): void => {
      if (isInteractiveRef.current === interactive) return;
      isInteractiveRef.current = interactive;
      bridge.setMouseEvents(interactive);
    };

    const handleMouseMove = (event: MouseEvent): void => {
      const state = usePlayerStore.getState();
      const badge = badgeRef.current;
      if (!badge || state.snapshot.phase === "idle" || state.isClosing) {
        applyInteractive(false);
        return;
      }

      const rect = badge.getBoundingClientRect();
      applyInteractive(
        event.clientX >= rect.left &&
          event.clientX <= rect.right &&
          event.clientY >= rect.top &&
          event.clientY <= rect.bottom
      );
    };

    const handleMouseLeave = (): void => applyInteractive(false);
    const handleMouseOut = (event: MouseEvent): void => {
      if (!event.relatedTarget) applyInteractive(false);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseout", handleMouseOut);
    document.addEventListener("mouseleave", handleMouseLeave);
    window.addEventListener("blur", handleMouseLeave);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseout", handleMouseOut);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("blur", handleMouseLeave);
      applyInteractive(false);
    };
  }, []);

  useEffect(() => {
    if (phase !== "idle" && !isClosing) return;
    if (!isInteractiveRef.current) return;
    isInteractiveRef.current = false;
    window.reedAiPopup?.setMouseEvents(false);
  }, [phase, isClosing]);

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
        ref={badgeRef}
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
