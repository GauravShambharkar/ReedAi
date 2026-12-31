"use client";

import { useBadgeDemo } from "../../hooks/landing/useBadgeDemo.hook";
import {
  VOICE_CATEGORY_OPTIONS,
  WAVEFORM_BARS,
} from "../../data/landing.data";
import type { DemoVoiceGender } from "../../types/landing.type";
import { Keycap } from "../keycap/Keycap";
import {
  CloseIcon,
  PauseIcon,
  PlayIcon,
  ReedAiMark,
  SkipBackIcon,
  SkipForwardIcon,
} from "../landingIcons/LandingIcons";

const DOCK_BUTTON_CLASS =
  "flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[#9a9aa0] transition-[color,opacity,transform] duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none active:scale-95 disabled:pointer-events-none disabled:cursor-default disabled:opacity-35";

const segmentClass = (active: boolean) =>
  `inline-flex h-7 cursor-pointer items-center justify-center rounded-md px-2.5 text-[11px] font-medium transition-[background-color,color] duration-150 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none ${
    active
      ? "bg-white/[0.1] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
      : "text-zinc-400 hover:text-zinc-200"
  }`;

const TINY_WAVEFORM_BARS = WAVEFORM_BARS.slice(0, 11).map((height) =>
  Math.min(18, Math.max(4, Math.round(height * 0.62)))
);

export const BadgeDemo = () => {
  const {
    gender,
    isPlaying,
    progress,
    elapsedLabel,
    sampleText,
    handleGenderChange,
    togglePlayback,
    skip,
  } = useBadgeDemo();

  const showWaveform = isPlaying || progress > 0;

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[min(920px,100vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(200,30,30,0.14)_0%,rgba(36,65,224,0.1)_38%,transparent_70%)] blur-2xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80 shadow-[0_40px_120px_rgba(0,0,0,0.55)] backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full border border-black/20 bg-[#ff5f57] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]" />
            <span className="h-2.5 w-2.5 rounded-full border border-black/20 bg-[#febc2e] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]" />
            <span className="h-2.5 w-2.5 rounded-full border border-black/20 bg-[#28c840] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]" />
          </div>
          <p className="text-[11px] font-medium text-zinc-500">
            Selected text — any app on your desktop
          </p>
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            Local
          </div>
        </div>

        <div className="relative px-4 pt-6 pb-8 sm:px-8 sm:pt-10 sm:pb-10">
          <div className="mx-auto max-w-2xl rounded-xl border border-white/[0.06] bg-[#0b0b0e] p-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)] sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-3 text-[11px] text-zinc-500">
              <span className="min-w-0 truncate">
                Quarterly report · page 4
              </span>
              <span className="flex shrink-0 items-center gap-1.5">
                <Keycap>Ctrl</Keycap>
                <Keycap>Alt</Keycap>
                <Keycap>S</Keycap>
              </span>
            </div>
            <p className="text-left text-sm leading-7 text-zinc-400 sm:text-base sm:leading-8">
              <mark className="box-decoration-clone rounded-[4px] bg-[#2441e0]/35 px-1 py-0.5 text-zinc-100 decoration-clone">
                {sampleText}
              </mark>{" "}
              <span className="text-zinc-600">
                The rest of the document stays exactly where you left it.
              </span>
            </p>
          </div>

          <div className="mt-8 flex justify-center sm:mt-10">
            <div className="flex flex-col items-center">
              <div
                role="status"
                aria-live="polite"
                className="relative z-20 flex h-[26px] min-w-[52px] max-w-[264px] items-center justify-center rounded-full border border-white/10 bg-[#0b0b0d]/95 px-1.5 text-[12px] leading-none font-medium tracking-[-0.01em] text-white tabular-nums shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]"
              >
                <span className="truncate">{elapsedLabel}</span>
              </div>

              <div className="relative mt-[6px] flex h-12 w-[200px] items-center justify-center gap-0.5 rounded-full border border-white/[0.07] bg-[linear-gradient(180deg,rgba(26,26,29,0.97)_0%,rgba(11,11,13,0.98)_100%)] p-3 shadow-[0_8px_20px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <span
                  aria-hidden="true"
                  className="absolute -top-[5px] left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#c81e1e] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                />

                <button
                  type="button"
                  aria-label={isPlaying ? "Pause" : "Play"}
                  title={isPlaying ? "Pause" : "Play"}
                  data-ruido="toggle"
                  onClick={togglePlayback}
                  className={DOCK_BUTTON_CLASS}
                >
                  {isPlaying ? (
                    <PauseIcon className="h-3 w-3" />
                  ) : (
                    <PlayIcon className="h-3 w-3" />
                  )}
                </button>

                <button
                  type="button"
                  aria-label="Back 5 seconds"
                  title="Back 5 seconds"
                  data-ruido="tap"
                  data-ruido-release
                  onClick={() => skip(-7)}
                  className={DOCK_BUTTON_CLASS}
                >
                  <SkipBackIcon className="h-3 w-3" />
                </button>

                <div
                  role="slider"
                  aria-label="Drag to seek audio"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                  className="relative flex h-9 w-[56px] shrink-0 touch-none items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(40,40,45,0.95)_0%,rgba(17,17,20,0.98)_100%)] p-2 shadow-[0_4px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]"
                >
                  <div
                    className={`flex h-[18px] w-[34px] items-center justify-center gap-[1px] transition-[opacity,filter] duration-200 ease-out ${
                      showWaveform
                        ? "opacity-100 blur-0"
                        : "opacity-0 blur-[3px]"
                    }`}
                    style={{
                      maskImage:
                        "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
                      WebkitMaskImage:
                        "linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)",
                    }}
                  >
                    {TINY_WAVEFORM_BARS.map((height, index) => {
                      const barProgress =
                        (index / TINY_WAVEFORM_BARS.length) * 100;
                      const isActive = barProgress <= progress;
                      return (
                        <span
                          key={index}
                          className={`w-[2px] shrink-0 rounded-full transition-colors duration-150 ${
                            isActive ? "bg-zinc-100" : "bg-white/[0.18]"
                          } ${
                            isActive && isPlaying ? "wave-bar-active" : ""
                          }`}
                          style={{
                            height: `${height}px`,
                            animationDelay: `${index * 38}ms`,
                          }}
                        />
                      );
                    })}
                  </div>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-0 flex items-center justify-center transition-[transform,opacity,filter] duration-200 ease-out will-change-[transform,opacity,filter] ${
                      showWaveform
                        ? "translate-y-3 scale-90 opacity-0 blur-[4px]"
                        : "translate-y-0 scale-100 opacity-100 blur-0"
                    }`}
                  >
                    <ReedAiMark className="h-3.5 w-3.5" />
                  </span>
                </div>

                <button
                  type="button"
                  aria-label="Forward 5 seconds"
                  title="Forward 5 seconds"
                  data-ruido="tap"
                  data-ruido-release
                  onClick={() => skip(7)}
                  className={DOCK_BUTTON_CLASS}
                >
                  <SkipForwardIcon className="h-3 w-3" />
                </button>

                <button
                  type="button"
                  aria-label="Close"
                  title="Close"
                  data-ruido="close"
                  className={DOCK_BUTTON_CLASS}
                >
                  <CloseIcon className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 border-t border-white/[0.06] bg-[#0e0e10]/70 px-4 py-4 sm:flex-row sm:justify-center sm:gap-4">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div
              role="group"
              aria-label="Demo voice category"
              className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5"
            >
              {VOICE_CATEGORY_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={gender === option.value}
                  data-ruido="select"
                  onClick={() =>
                    handleGenderChange(option.value as DemoVoiceGender)
                  }
                  className={segmentClass(gender === option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            data-ruido="toggle"
            onClick={togglePlayback}
            className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3.5 text-xs font-medium text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.98]"
          >
            {isPlaying ? (
              <PauseIcon className="h-3.5 w-3.5" />
            ) : (
              <PlayIcon className="h-3.5 w-3.5" />
            )}
            {isPlaying ? "Pause sample" : "Preview voice"}
          </button>
        </div>
      </div>
    </div>
  );
};
