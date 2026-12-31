import type { ReactNode } from "react";
import { cn } from "../../../../utils/cn.util";

export interface OptionToggleItem {
  value: string;
  label: string;
  icon?: ReactNode;
}

interface OptionToggleProps {
  options: ReadonlyArray<OptionToggleItem>;
  value: string;
  onChange: (value: string) => void;
  ariaLabel: string;
}

export const OptionToggle = ({
  options,
  value,
  onChange,
  ariaLabel,
}: OptionToggleProps) => {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5"
    >
      {options.map((option) => {
        const isSelected = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            data-ruido="toggle"
            aria-pressed={isSelected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-[background-color,color] duration-150 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none",
              isSelected
                ? "bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                : "text-zinc-400 hover:text-zinc-200"
            )}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
};
