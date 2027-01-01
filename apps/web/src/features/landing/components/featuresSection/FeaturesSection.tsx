"use client";

import { useEffect, useState } from "react";
import { FEATURE_HISTORY_ITEMS } from "../../data/landing.data";
import {
  CloseIcon,
  HistoryIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
  WaveIcon,
} from "../landingIcons/LandingIcons";
import { ShortcutDemo } from "../shortcutDemo/ShortcutDemo";

export const FeaturesSection = () => {
  const miniBars = [6, 11, 16, 8, 18, 12, 17, 9, 14, 10, 7];
  const [activeHistory, setActiveHistory] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveHistory((prev) => (prev + 1) % FEATURE_HISTORY_ITEMS.length);
    }, 2200);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="features"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-24 text-white sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
            Small on screen. Thoughtful everywhere else.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            The parts you touch stay simple. The parts that matter — capture,
            playback, history, and privacy — are built to disappear into your
            routine.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-12">
          <article className="feature-card group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-6 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.14] md:col-span-7 sm:p-8">
            <div className="flex items-center gap-2 text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
              <WaveIcon className="h-4 w-4" />
              <span className="text-xs font-medium">
                Floating playback badge
              </span>
            </div>
            <h3 className="mt-5 max-w-md font-instrument text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              A badge, not another window.
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400">
              The always-on-top pill stays out of the way, with click-through
              space around it. Scrub the waveform, skip five seconds, or keep
              both hands on the keyboard.
            </p>

            <div className="mt-8 flex flex-col items-center">
              <div className="relative z-20 flex h-[26px] min-w-[52px] items-center justify-center rounded-full border border-white/10 bg-[#0b0b0d]/95 px-1.5 text-[12px] leading-none font-medium tracking-[-0.01em] text-white tabular-nums shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]">
                0:14
              </div>
              <div className="relative mt-[6px] flex h-12 w-[200px] items-center justify-center gap-0.5 rounded-full border border-white/[0.07] bg-[linear-gradient(180deg,rgba(26,26,29,0.97)_0%,rgba(11,11,13,0.98)_100%)] p-3 shadow-[0_8px_20px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
                <span
                  aria-hidden="true"
                  className="absolute -top-[5px] left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#c81e1e] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                />
                <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[#9a9aa0]">
                  <PlayIcon className="h-3 w-3" />
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[#9a9aa0]">
                  <SkipBackIcon className="h-3 w-3" />
                </span>
                <span className="flex h-9 w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(40,40,45,0.95)_0%,rgba(17,17,20,0.98)_100%)] p-2 shadow-[0_4px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]">
                  <span className="flex h-[18px] w-[34px] items-center justify-center gap-[1px]">
                    {miniBars.map((height, index) => (
                      <span
                        key={index}
                        className={`feature-wave-bar w-[2px] shrink-0 rounded-full ${
                          index < 6 ? "bg-zinc-100" : "bg-white/[0.18]"
                        }`}
                        style={{
                          height: `${height}px`,
                          animationDelay: `${index * 35}ms`,
                        }}
                      />
                    ))}
                  </span>
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[#9a9aa0]">
                  <SkipForwardIcon className="h-3 w-3" />
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[#9a9aa0]">
                  <CloseIcon className="h-3 w-3" />
                </span>
              </div>
            </div>
          </article>

          <article className="feature-card group rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-6 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.14] md:col-span-5 sm:p-8">
            <div className="flex items-center gap-2 text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
              <WaveIcon className="h-4 w-4" />
              <span className="text-xs font-medium">Voices</span>
            </div>
            <h3 className="mt-5 font-instrument text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              English, in your preferred category.
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Choose a female or male voice and preview each sample in the
              floating badge before you commit.
            </p>

            <div className="mt-7">
              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0b0b0e] px-3 py-2.5 transition-colors duration-200 group-hover:border-white/[0.12]">
                <span className="text-xs text-zinc-400">Voice category</span>
                <div className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5 text-[11px] font-medium">
                  <span className="rounded-md bg-white/[0.1] px-2.5 py-1 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                    Female
                  </span>
                  <span className="px-2.5 py-1 text-zinc-400">Male</span>
                </div>
              </div>
            </div>
          </article>

          <ShortcutDemo />

          <article className="feature-card group relative overflow-hidden rounded-2xl border border-white/[0.08] h-[410px] bg-[#111113]/80 p-6 transition-[border-color,transform] duration-200 ease-out hover:-translate-y-0.5 hover:border-white/[0.14] md:col-span-7 sm:p-8">
            <div className="flex items-center gap-2 text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
              <HistoryIcon className="h-4 w-4" />
              <span className="text-xs font-medium">Speech history</span>
            </div>
            <h3 className="mt-5 max-w-md font-instrument text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              History that forgets on command.
            </h3>
            <p className="mt-4 max-w-lg text-sm leading-relaxed text-zinc-400">
              Recent utterances stay on this machine so you can replay them in
              one click. Lower the limit to trim old audio, or switch it off to
              erase history completely.
            </p>

            <div className="mt-7 overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0b0e]">
              {FEATURE_HISTORY_ITEMS.map((item, idx) => {
                const isActive = idx === activeHistory;
                return (
                  <div
                    key={item.title}
                    className={`relative flex gap-3 px-4 py-3 transition-colors duration-300 ${
                      isActive ? "bg-white/[0.04]" : "bg-transparent"
                    }`}
                  >
                    {idx < FEATURE_HISTORY_ITEMS.length - 1 ? (
                      <div className="absolute top-9 bottom-0 left-[1.55rem] w-px bg-white/[0.08]" />
                    ) : null}
                    <div
                      className={`z-10 flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${
                        isActive
                          ? "border-white/25 bg-white/[0.1] text-white"
                          : "border-white/10 bg-[#111113] text-zinc-400"
                      }`}
                    >
                      <PlayIcon className="ml-0.5 size-2.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="truncate text-xs font-medium text-zinc-100">
                          {item.title}
                        </div>
                        <div className="text-[11px] text-zinc-500 tabular-nums">
                          {item.time}
                        </div>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-zinc-400">
                          {item.voice}
                        </span>
                        <span className="rounded-full border border-white/[0.08] px-2 py-0.5 text-zinc-500">
                          local wav
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
};
