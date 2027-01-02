"use client";

import { useEffect, useState } from "react";
import { BadgeDemo } from "../badgeDemo/BadgeDemo";
import { DownloadIcon } from "../landingIcons/LandingIcons";

const HERO_KEYCAPS = [
  { label: "Ctrl", accent: false },
  { label: "Shift", accent: false },
  { label: "Alt", accent: false },
  { label: "R", accent: true },
  { label: "T", accent: true },
];

export const HeroSection = () => {
  const [activeIndex, setActiveIndex] = useState<number>(-1);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let cycleTimer: number | undefined;
    let swapTimer: number | undefined;

    const startTimer = window.setTimeout(() => {
      setActiveIndex(0);
      setIsVisible(true);

      cycleTimer = window.setInterval(() => {
        setIsVisible(false);
        swapTimer = window.setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % HERO_KEYCAPS.length);
          setIsVisible(true);
        }, 320);
      }, 1800);
    }, 2000);

    return () => {
      window.clearTimeout(startTimer);
      if (cycleTimer !== undefined) window.clearInterval(cycleTimer);
      if (swapTimer !== undefined) window.clearTimeout(swapTimer);
    };
  }, []);

  const activeKeycap = activeIndex >= 0 ? HERO_KEYCAPS[activeIndex] : null;

  return (
    <section
      id="top"
      className="relative overflow-hidden bg-[#09090b] px-5 pt-20 pb-20 text-white sm:px-8 sm:pt-28 sm:pb-28"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,255,255,0.055)_0%,transparent_46%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(36,65,224,0.13)_0%,transparent_65%)] blur-3xl"
      />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col items-center text-center">
        <h1 className="max-w-4xl text-[44px] leading-[1.04] font-medium tracking-[-0.045em] text-white sm:text-6xl lg:text-[76px]">
          <span
            className={`-mx-2 rounded-xl px-2 transition-all duration-500 ease-out ${
              activeKeycap
                ? "bg-[#2441e0]/30 ring-1 ring-blue-400/30"
                : "bg-transparent ring-0 ring-transparent"
            }`}
          >
            Select text.
          </span>
          <span
            aria-hidden={!activeKeycap}
            className={`inline-flex h-9 items-center justify-center overflow-hidden align-middle transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:h-11 ${
              activeKeycap
                ? "mx-1.5 w-[68px] sm:w-[82px]"
                : "mx-0 w-0"
            }`}
          >
            {activeKeycap ? (
              <button
                type="button"
                data-ruido="type"
                data-ruido-release
                className={`inline-flex h-9 min-w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] p-[2.5px] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:translate-y-[1.5px] sm:h-11 sm:min-w-[44px] ${
                  isVisible
                    ? "scale-100 opacity-100 blur-0"
                    : "scale-90 opacity-0 blur-sm"
                } ${
                  activeKeycap.accent
                    ? "border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(9,20,92,0.9),inset_0_1px_0_rgba(255,255,255,0.26)]"
                    : "border border-zinc-400/25 bg-[linear-gradient(180deg,#484850_0%,#323238_52%,#25252a_100%)] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(12,12,15,0.9),inset_0_1px_0_rgba(255,255,255,0.22)]"
                }`}
              >
                <span
                  className={`flex h-full w-full items-center justify-center rounded-[7px] px-2 font-mono text-sm font-medium tracking-normal sm:text-base ${
                    activeKeycap.accent
                      ? "bg-[linear-gradient(180deg,#1732bf_0%,#10268f_100%)] text-[#f2f5ff] shadow-[inset_0_2px_4px_rgba(3,10,61,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]"
                      : "bg-[linear-gradient(180deg,#28282d_0%,#1c1c20_100%)] text-zinc-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]"
                  }`}
                >
                  {activeKeycap.label}
                </span>
              </button>
            ) : null}
          </span>
          Press once.
          <br />
          Hear it anywhere.
        </h1>

        <p className="mt-6 max-w-[600px] text-sm leading-relaxed text-zinc-400 sm:text-base sm:leading-7">
          ReedAi reads selected text aloud from any app using natural Kokoro
          voices that run entirely on your PC. No cloud, no accounts, no monthly
          limits.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href="/download"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-[11px] border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(9,20,92,0.9),inset_0_1px_0_rgba(255,255,255,0.26)] transition-transform active:translate-y-[1px]"
          >
            <span className="flex h-full items-center justify-center gap-2 rounded-[8px] bg-[linear-gradient(180deg,#1732bf_0%,#10268f_100%)] px-4 text-xs font-semibold tracking-[0.01em] text-[#f2f5ff] shadow-[inset_0_2px_4px_rgba(3,10,61,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]">
              <DownloadIcon className="h-3.5 w-3.5" />
              Download for Windows
            </span>
          </a>
          <a
            href="#how-it-works"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-[11px] border border-zinc-400/25 bg-[linear-gradient(180deg,#484850_0%,#323238_52%,#25252a_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(12,12,15,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform active:translate-y-[1px]"
          >
            <span className="flex h-full items-center justify-center rounded-[8px] bg-[linear-gradient(180deg,#28282d_0%,#1c1c20_100%)] px-4 text-xs font-semibold tracking-[0.01em] text-zinc-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]">
              See how it works
            </span>
          </a>
        </div>

        <p className="mt-5 text-[11px] text-zinc-500">
          Windows 10/11 · One-time ~330 MB engine download · Offline after setup
        </p>

        <div className="mt-14 w-full sm:mt-20">
          <BadgeDemo />
        </div>
      </div>
    </section>
  );
};
