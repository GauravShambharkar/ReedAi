import type { ReactNode } from "react";
import { cn } from "../../../../utils/cn.util";

interface KeycapProps {
  children: ReactNode;
  /** Renders the key as physically pressed down (live/locked state). */
  pressed?: boolean;
  /** Dashed placeholder used while waiting for the next key. */
  ghost?: boolean;
  className?: string;
}

/**
 * Keyboard keycap styled after public/shortcutButtons.png: royal-blue rounded
 * cap with a beveled outer rim, a recessed darker inner key face, white label
 * and a soft drop shadow that collapses when the key is pressed.
 */
export const Keycap = ({
  children,
  pressed = false,
  ghost = false,
  className,
}: KeycapProps) => {
  return (
    <span
      className={cn(
        "inline-flex h-[34px] shrink-0 items-center justify-center rounded-[11px] p-[3px] leading-none select-none",
        ghost
          ? "border border-dashed border-blue-300/30 bg-blue-500/[0.04]"
          : pressed
            ? "translate-y-[2px] border border-blue-300/50 bg-[linear-gradient(180deg,#4f6dff_0%,#2a48e8_55%,#1c36cf_100%)] shadow-[0_1px_2px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.28)]"
            : "border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(9,20,92,0.9),inset_0_1px_0_rgba(255,255,255,0.26)]",
        className
      )}
    >
      <span
        className={cn(
          "flex h-full min-w-[26px] items-center justify-center rounded-[8px] px-2 text-[12px] font-semibold tracking-[0.01em] whitespace-nowrap",
          ghost
            ? "text-blue-200/50"
            : pressed
              ? "bg-[linear-gradient(180deg,#122a9e_0%,#0c1f7d_100%)] text-white shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]"
              : "bg-[linear-gradient(180deg,#1732bf_0%,#10268f_100%)] text-[#f2f5ff] shadow-[inset_0_2px_4px_rgba(3,10,61,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]"
        )}
      >
        {children}
      </span>
    </span>
  );
};
