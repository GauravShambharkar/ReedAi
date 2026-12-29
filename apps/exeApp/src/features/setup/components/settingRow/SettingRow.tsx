import type { ReactNode } from "react";

interface SettingRowProps {
  label: string;
  description: string;
  children: ReactNode;
}

export const SettingRow = ({
  label,
  description,
  children,
}: SettingRowProps) => {
  return (
    <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-100">{label}</p>
        <p className="mt-1 text-xs leading-relaxed text-zinc-500">
          {description}
        </p>
      </div>
      <div className="sm:shrink-0">{children}</div>
    </div>
  );
};
