"use client";

import { Fragment, type ReactNode } from "react";
import { useShortcutDemo } from "../../hooks/landing/useShortcutDemo.hook";
import { Keycap } from "../keycap/Keycap";
import { CloseIcon, KeyboardIcon } from "../landingIcons/LandingIcons";

const withSeparators = (items: ReactNode[]): ReactNode[] =>
  items.map((item, index) => (
    <Fragment key={index}>
      {index > 0 ? (
        <span
          aria-hidden="true"
          className="shrink-0 text-[10px] leading-none text-zinc-600"
        >
          +
        </span>
      ) : null}
      {item}
    </Fragment>
  ));

export const ShortcutDemo = () => {
  const {
    recordedKeycaps,
    isRecording,
    isLocked,
    liveModifiers,
    pendingKeycaps,
    error,
    startRecording,
    clearShortcut,
  } = useShortcutDemo();

  const hasShortcut = recordedKeycaps.length > 0;

  const renderKeycaps = (): ReactNode => {
    if (pendingKeycaps) {
      return withSeparators(
        pendingKeycaps.map((label, index) => (
          <Keycap key={`${label}-${index}`} pressed>
            {label}
          </Keycap>
        ))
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
        recordedKeycaps.map((label, index) => (
          <Keycap key={`${label}-${index}`}>{label}</Keycap>
        ))
      );
    }

    return (
      <span className="flex items-center gap-1.5 text-[11px] text-zinc-500">
        <KeyboardIcon className="h-3.5 w-3.5 text-zinc-500" />
        Not set — click to record
      </span>
    );
  };

  return (
    <article
      onClick={() => {
        if (window.matchMedia("(min-width: 1024px)").matches) {
          startRecording();
        }
      }}
      className="feature-card group rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-6 transition-[border-color,transform] duration-200 ease-out select-none hover:-translate-y-0.5 hover:border-white/[0.14] md:col-span-5 sm:p-8 lg:cursor-pointer"
    >
      <div className="flex items-center gap-2 text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
        <KeyboardIcon className="h-4 w-4" />
        <span className="text-xs font-medium">Shortcuts</span>
      </div>
      <h3 className="mt-5 font-instrument text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-3xl">
        Shortcuts that fit your hands.
      </h3>
      <p className="mt-4 text-sm leading-relaxed text-zinc-400">
        Record speak, skip back, and skip forward keys with modifier
        combinations, Alt, or F1–F24. Conflicts are checked before saving.
      </p>

      <div className="mt-7 flex min-h-[180px] flex-col items-center justify-center gap-2">
        <div className="flex max-w-full items-center gap-1.5">
          <button
            type="button"
            data-ruido="tap"
            aria-label={
              isRecording
                ? "Recording shortcut, press a key combination"
                : "Record a shortcut"
            }
            aria-busy={isLocked}
            disabled={isRecording || isLocked}
            onClick={(event) => {
              event.stopPropagation();
              startRecording();
            }}
            className={`inline-flex h-11 min-w-[210px] max-w-full cursor-pointer items-center justify-center gap-1 rounded-xl border px-3 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] transition-[border-color,background-color] duration-150 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none disabled:cursor-default ${
              isRecording || isLocked
                ? "border-white/25 bg-[#0b0b0e]"
                : "border-white/10 bg-[#0b0b0e] hover:border-white/20 hover:bg-[#101014]"
            }`}
          >
            {renderKeycaps()}
          </button>

          {hasShortcut && !isRecording && !isLocked ? (
            <button
              type="button"
              aria-label="Clear shortcut"
              title="Clear shortcut"
              onClick={(event) => {
                event.stopPropagation();
                clearShortcut();
              }}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-zinc-500 transition-colors duration-150 hover:bg-white/[0.05] hover:text-white focus-visible:text-white focus-visible:outline-none"
            >
              <CloseIcon className="h-3.5 w-3.5" />
            </button>
          ) : null}
        </div>

        {error ? (
          <p
            role="alert"
            className="max-w-[280px] text-center text-[11px] leading-snug text-red-400"
          >
            {error}
          </p>
        ) : isLocked ? (
          <p className="text-[11px] text-zinc-500">Saving shortcut…</p>
        ) : isRecording ? (
          <p className="text-center text-[11px] text-zinc-500">
            Hold Ctrl, Alt, Shift or Win + key, or press F1–F24 · Esc to cancel
          </p>
        ) : (
          <p className="text-[11px] text-zinc-500">
            Click anywhere on the card to record a shortcut
          </p>
        )}
      </div>
    </article>
  );
};
