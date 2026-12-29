import type { ReactNode } from "react";

interface DockButtonProps {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

export const DockButton = ({
  label,
  icon,
  onClick,
  disabled = false,
}: DockButtonProps) => {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#9a9aa0] transition-[color,opacity,transform] duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:cursor-default disabled:opacity-35 disabled:hover:text-[#9a9aa0]"
    >
      {icon}
    </button>
  );
};
