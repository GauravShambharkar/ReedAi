"use client";

import { useEffect, useState } from "react";
import { play } from "@anaarsonist/ruido";
import { GITHUB_URL } from "../../data/landing.data";
import { ReedAiMark } from "../landingIcons/LandingIcons";

interface FooterKeycap {
  label: string;
  matchKey: string;
  rotate: string;
  offsetY: string;
  delayMs: number;
  durationMs: number;
  wide?: boolean;
  accent?: boolean;
}

const FOOTER_KEYCAPS: FooterKeycap[] = [
  { label: "Esc", matchKey: "escape", rotate: "-rotate-6", offsetY: "translate-y-1", delayMs: 0, durationMs: 2800 },
  { label: "Q", matchKey: "q", rotate: "rotate-3", offsetY: "-translate-y-1", delayMs: 180, durationMs: 3100 },
  { label: "W", matchKey: "w", rotate: "-rotate-2", offsetY: "translate-y-2", delayMs: 320, durationMs: 2900 },
  { label: "R", matchKey: "r", rotate: "rotate-6", offsetY: "-translate-y-2", delayMs: 120, durationMs: 3300, accent: true },
  { label: "E", matchKey: "e", rotate: "-rotate-3", offsetY: "translate-y-0.5", delayMs: 450, durationMs: 3000 },
  { label: "T", matchKey: "t", rotate: "rotate-2", offsetY: "-translate-y-1.5", delayMs: 240, durationMs: 3200, accent: true },
  { label: "Y", matchKey: "y", rotate: "-rotate-5", offsetY: "translate-y-1.5", delayMs: 520, durationMs: 2850 },
  { label: "Ctrl", matchKey: "control", rotate: "rotate-3", offsetY: "-translate-y-0.5", delayMs: 90, durationMs: 3400, wide: true, accent: true },
  { label: "A", matchKey: "a", rotate: "-rotate-4", offsetY: "translate-y-2", delayMs: 380, durationMs: 2950 },
  { label: "S", matchKey: "s", rotate: "rotate-5", offsetY: "-translate-y-1", delayMs: 600, durationMs: 3150, accent: true },
  { label: "D", matchKey: "d", rotate: "-rotate-2", offsetY: "translate-y-1", delayMs: 150, durationMs: 3050 },
  { label: "F", matchKey: "f", rotate: "rotate-3", offsetY: "-translate-y-2", delayMs: 480, durationMs: 2900 },
  { label: "Alt", matchKey: "alt", rotate: "-rotate-6", offsetY: "translate-y-0.5", delayMs: 270, durationMs: 3350, wide: true },
  { label: "G", matchKey: "g", rotate: "rotate-2", offsetY: "-translate-y-1", delayMs: 560, durationMs: 3100 },
  { label: "H", matchKey: "h", rotate: "-rotate-3", offsetY: "translate-y-1.5", delayMs: 210, durationMs: 2800 },
  { label: "J", matchKey: "j", rotate: "rotate-4", offsetY: "-translate-y-0.5", delayMs: 410, durationMs: 3250 },
  { label: "K", matchKey: "k", rotate: "-rotate-5", offsetY: "translate-y-2", delayMs: 640, durationMs: 3000 },
  { label: "L", matchKey: "l", rotate: "rotate-2", offsetY: "-translate-y-1.5", delayMs: 110, durationMs: 2950 },
  { label: "Z", matchKey: "z", rotate: "-rotate-3", offsetY: "translate-y-1", delayMs: 350, durationMs: 3200 },
  { label: "X", matchKey: "x", rotate: "rotate-6", offsetY: "-translate-y-1", delayMs: 500, durationMs: 2850 },
  { label: "C", matchKey: "c", rotate: "-rotate-2", offsetY: "translate-y-0.5", delayMs: 190, durationMs: 3150 },
  { label: "V", matchKey: "v", rotate: "rotate-3", offsetY: "-translate-y-2", delayMs: 430, durationMs: 3050 },
  { label: "Space", matchKey: " ", rotate: "-rotate-1", offsetY: "translate-y-1", delayMs: 290, durationMs: 3450, wide: true },
  { label: "M", matchKey: "m", rotate: "rotate-5", offsetY: "-translate-y-0.5", delayMs: 580, durationMs: 2900 },
];

const isEditableTarget = (target: EventTarget | null) => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
};

export const SiteFooter = () => {
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target) || event.repeat) return;
      const key = event.key.toLowerCase();
      const matched = FOOTER_KEYCAPS.find((k) => k.matchKey === key);
      if (!matched) return;
      setPressedKey(key);
      void play("type");
    };

    const onKeyUp = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      setPressedKey((prev) => (prev === key ? null : prev));
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  return (
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[#09090b] px-5 pt-10 pb-8 text-white sm:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <ReedAiMark className="h-6 w-8" />
          <div>
            <p className="text-sm font-semibold tracking-[-0.02em]">ReedAi</p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Local text-to-speech for Windows
            </p>
          </div>
        </div>

        <nav
          aria-label="Footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500"
        >
          <a
            href="#how-it-works"
            className="transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            How it works
          </a>
          <a
            href="#features"
            className="transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            Features
          </a>
          <a
            href="#privacy"
            className="transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            Privacy
          </a>
          <a
            href="/download"
            target="_blank"
            rel="noreferrer"
            className="transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            Download
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="transition-colors duration-150 hover:text-zinc-200 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            GitHub
          </a>
        </nav>

        <p className="text-[11px] text-zinc-600">
          © 2027 ReedAi. Built for quiet focus.
        </p>
      </div>

      <div
        aria-label="Interactive keycaps"
        className="mx-auto mt-10 flex w-full max-w-6xl flex-wrap items-center justify-center gap-2.5 px-2 py-4 select-none"
      >
        {FOOTER_KEYCAPS.map((keycap, idx) => {
          const isPressed = pressedKey === keycap.matchKey;
          return (
            <div
              key={`${keycap.label}-${idx}`}
              className="animate-bounce"
              style={{
                animationDelay: `${keycap.delayMs}ms`,
                animationDuration: `${keycap.durationMs}ms`,
                animationTimingFunction: "cubic-bezier(0.45, 0.05, 0.55, 0.95)",
              }}
            >
              <button
                type="button"
                data-ruido="type"
                data-ruido-release
                aria-label={`Press ${keycap.label} key`}
                className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-[10px] p-[3px] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-[2px] ${keycap.rotate} ${keycap.offsetY} ${
                  isPressed ? "translate-y-[2px] scale-[0.96]" : ""
                } ${keycap.wide ? "min-w-[54px]" : "w-9"} ${
                  keycap.accent
                    ? "border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(9,20,92,0.9),inset_0_1px_0_rgba(255,255,255,0.26)]"
                    : "border border-zinc-400/25 bg-[linear-gradient(180deg,#484850_0%,#323238_52%,#25252a_100%)] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(12,12,15,0.9),inset_0_1px_0_rgba(255,255,255,0.22)]"
                }`}
              >
                <span
                  className={`flex h-full w-full items-center justify-center rounded-[7px] px-2 font-mono text-[11px] font-semibold tracking-tight ${
                    keycap.accent
                      ? "bg-[linear-gradient(180deg,#1732bf_0%,#10268f_100%)] text-[#f2f5ff] shadow-[inset_0_2px_4px_rgba(3,10,61,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]"
                      : "bg-[linear-gradient(180deg,#28282d_0%,#1c1c20_100%)] text-zinc-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]"
                  }`}
                >
                  {keycap.label}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </footer>
  );
};
