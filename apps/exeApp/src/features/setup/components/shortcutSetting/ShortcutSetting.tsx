import { Fragment, type ReactNode } from "react";
import { TbKeyboard, TbLoader2, TbPlus, TbX } from "react-icons/tb";
import { cn } from "../../../../utils/cn.util";
import { useShortcutRecorder } from "../../hooks/setup/useShortcutRecorder.hook";
import type { ShortcutSlot } from "../../types/setup.type";
import { Keycap } from "../keycap/Keycap";
import { SettingRow } from "../settingRow/SettingRow";

interface ShortcutSettingProps {
  slot?: ShortcutSlot;
  label?: string;
  description?: string;
}

const withSeparators = (items: ReactNode[]): ReactNode[] =>
  items.map((item, index) => (
    <Fragment key={index}>
      {index > 0 ? (
        <TbPlus
          size={10}
          aria-hidden="true"
          className="shrink-0 text-zinc-600"
        />
      ) : null}
      {item}
    </Fragment>
  ));

export const ShortcutSetting = ({
  slot = "speak",
  label = "Shortcut",
  description = "Press a key combination to read selected text aloud from anywhere.",
}: ShortcutSettingProps) => {
  const {
    shortcutKeycaps,
    isRecording,
    isOtherRecording,
    liveModifiers,
    pendingKeycaps,
    isLocked,
    error,
    startRecording,
    clearShortcut,
  } = useShortcutRecorder(slot);

  const hasShortcut = shortcutKeycaps.length > 0;

  const renderKeycaps = (): ReactNode => {
    if (pendingKeycaps) {
      return withSeparators(
        pendingKeycaps.map((label, index) => (
          <Keycap key={`${label}-${index}`} pressed>
            {label}
          </Keycap>
        )),
      );
    }

    if (isRecording) {
      if (liveModifiers.length === 0) {
        return (
          <span className="flex items-center gap-2">
            <Keycap ghost className="animate-pulse">
              ?
            </Keycap>
            <span className="text-[11px] text-zinc-500">Press keys…</span>
          </span>
        );
      }
      return withSeparators([
        ...liveModifiers.map((label) => (
          <Keycap key={label} pressed>
            {label}
          </Keycap>
        )),
        <Keycap key="next" ghost className="animate-pulse">
          ?
        </Keycap>,
      ]);
    }

    if (hasShortcut) {
      return withSeparators(
        shortcutKeycaps.map((label, index) => (
          <Keycap key={`${label}-${index}`}>{label}</Keycap>
        )),
      );
    }

    return (
      <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
        <TbKeyboard size={14} className="text-zinc-500" />
        Not set — click to record
      </span>
    );
  };

  return (
    <SettingRow label={label} description={description}>
      <div className="flex flex-col items-stretch gap-1.5 sm:items-end">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-ruido="tap"
            onClick={() => void startRecording()}
            disabled={isRecording || isOtherRecording || isLocked}
            aria-label={
              isRecording
                ? `Recording ${label.toLowerCase()}, press a key combination`
                : `Record ${label.toLowerCase()}`
            }
            aria-busy={isLocked}
            className={cn(
              "inline-flex h-11 min-w-[210px] cursor-pointer items-center justify-center gap-1 rounded-xl border px-3 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] transition-[border-color,background-color] duration-150 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-default",
              isRecording || isLocked
                ? "border-white/25 bg-[#0b0b0e]"
                : "border-white/10 bg-[#0b0b0e] hover:border-white/20 hover:bg-[#101014]",
            )}
          >
            {renderKeycaps()}
          </button>

          {hasShortcut && !isRecording && !isLocked ? (
            <button
              type="button"
              aria-label="Clear shortcut"
              title="Clear shortcut"
              onClick={() => void clearShortcut()}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-zinc-500 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white focus-visible:text-white focus-visible:outline-none"
            >
              <TbX size={14} />
            </button>
          ) : null}
        </div>

        {error ? (
          <p
            role="alert"
            className="max-w-[250px] text-right text-[11px] leading-snug text-red-400"
          >
            {error}
          </p>
        ) : isLocked ? (
          <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <TbLoader2 size={11} className="animate-spin" />
            Saving shortcut…
          </p>
        ) : isRecording ? (
          <p className="text-[11px] text-zinc-500">
            Hold Ctrl, Alt, Shift or Win + key, or press F1-F24 · Esc to cancel
          </p>
        ) : null}
      </div>
    </SettingRow>
  );
};
