"use client";

import { play } from "@anaarsonist/ruido";
import { useEffect, useRef, useState } from "react";
import {
  TbCheck,
  TbCopy,
  TbDatabase,
  TbPlayerPlayFilled,
  TbPlayerStopFilled,
  TbX,
} from "react-icons/tb";
import {
  CloseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "../landingIcons/LandingIcons";

const MINI_BARS = [6, 11, 16, 8, 18, 12, 17, 9, 14, 10, 7];

const SAMPLES = [
  {
    source: "en",
    target: "es",
    label: "English → Spanish",
    audioSrc: "/english_to_spanish.mp3",
    text: "ReedAi traduce y lee cualquier texto seleccionado sin conexión.",
  },
  {
    source: "en",
    target: "ja",
    label: "English → Japanese",
    audioSrc: "/english_to_japanese.mp3",
    text: "ReedAiは選択したテキストをオフラインで翻訳して読み上げます。",
  },
  {
    source: "en",
    target: "hi",
    label: "English → Hindi",
    audioSrc: "/english_to_hindi.mp3",
    text: "ReedAi किसी भी चयनित पाठ का ऑफ़लाइन अनुवाद करता है।",
  },
] as const;

export const TranslationSection = () => {
  const [mode, setMode] = useState<"popup" | "directAudio">("popup");
  const [sampleIndex, setSampleIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const sample = SAMPLES[sampleIndex] ?? SAMPLES[0];

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audioRef.current = null;
    }
    setIsPlaying(false);
  }, [sampleIndex, mode]);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
    };
  }, []);

  const handleTogglePlay = (): void => {
    void play("tap");
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      return;
    }
    const audio = new Audio(sample.audioSrc);
    audioRef.current = audio;
    audio.onended = () => setIsPlaying(false);
    setIsPlaying(true);
    void audio.play().catch(() => setIsPlaying(false));
  };

  const handleCopy = (): void => {
    void navigator.clipboard?.writeText(sample.text);
    void play("tap");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <section
      id="translation"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-24 text-white sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="max-w-2xl">
          <h2 className="font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
            Translate &amp; speak, offline.
          </h2>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Select text in any app and press your Translate shortcut. Read and
            copy in a compact card, or switch to Direct audio to hear it in the
            floating badge.
          </p>
        </div>

        <div className="mt-12 grid gap-4 md:grid-cols-12">
          <article className="feature-card flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-6 sm:p-8 md:col-span-6">
            <div>
              <span className="text-xs font-medium text-zinc-400">
                Offline ONNX translation
              </span>
              <h3 className="mt-4 font-instrument text-2xl leading-tight font-semibold tracking-[-0.03em] text-white sm:text-3xl">
                Text popup or direct audio.
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Auto-detects source language, remembers your target pair, and
                checks drive space before downloading models.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                {SAMPLES.map((item, idx) => (
                  <button
                    key={item.target}
                    type="button"
                    data-ruido="select"
                    onClick={() => {
                      setSampleIndex(idx);
                      setCopied(false);
                    }}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      idx === sampleIndex
                        ? "border-white/20 bg-white/[0.1] text-white"
                        : "border-white/10 bg-[#18181b] text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="mt-4 inline-flex rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5">
                <button
                  type="button"
                  data-ruido="toggle"
                  onClick={() => setMode("popup")}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === "popup"
                      ? "bg-white/[0.1] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Text popup
                </button>
                <button
                  type="button"
                  data-ruido="toggle"
                  onClick={() => setMode("directAudio")}
                  className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    mode === "directAudio"
                      ? "bg-white/[0.1] text-white"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Direct audio
                </button>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 text-xs text-zinc-500">
              <TbDatabase size={13} className="text-zinc-400" />
              <span>
                Smart storage: live drive space check &amp; clean cancel with
                zero leftover files.
              </span>
            </div>
          </article>

          <article className="feature-card flex items-center justify-center rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-6 sm:p-8 md:col-span-6">
            {mode === "popup" ? (
              <div className="relative  flex w-full max-w-[340px] flex-col gap-1.5 rounded-[14px] border border-white/10 bg-[#111114]/96 p-1 shadow-[0_12px_28px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-xl">
                <div className="flex items-center justify-between px-2 pt-1">
                  <span className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
                    {sample.source} → {sample.target}
                  </span>
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-md text-zinc-500">
                    <TbX size={12} />
                  </span>
                </div>
                <div className="px-2 py-1 text-xs leading-relaxed text-zinc-100">
                  {sample.text}
                </div>
                <div className="flex  items-center justify-end gap-1 px-1.5 pb-1">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.1]"
                  >
                    {copied ? (
                      <TbCheck size={11} className="text-emerald-400" />
                    ) : (
                      <TbCopy size={11} />
                    )}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    type="button"
                    data-ruido="tap"
                    onClick={handleTogglePlay}
                    className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.1]"
                  >
                    {isPlaying ? (
                      <TbPlayerStopFilled size={10} className="text-red-600" />
                    ) : (
                      <TbPlayerPlayFilled size={10} className="text-green-700" />
                    )}

                    {isPlaying ? "Stop" : "Play"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="relative z-20 flex h-[26px] min-w-[52px] items-center justify-center rounded-full border border-white/10 bg-[#0b0b0d]/95 px-2 text-[12px] leading-none font-medium tracking-[-0.01em] text-white tabular-nums shadow-[0_10px_24px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.07)]">
                  0:03
                </div>
                <div className="relative mt-[6px] flex h-12 w-[200px] items-center justify-center gap-0.5 rounded-full border border-white/[0.07] bg-[linear-gradient(180deg,rgba(26,26,29,0.97)_0%,rgba(11,11,13,0.98)_100%)] p-3 shadow-[0_8px_20px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-[5px] left-1/2 z-10 h-0 w-0 -translate-x-1/2 border-x-[5px] border-t-[7px] border-x-transparent border-t-[#c81e1e] drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
                  />
                  <button
                    type="button"
                    aria-label={isPlaying ? "Stop audio" : "Play audio"}
                    onClick={handleTogglePlay}
                    className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center text-[#9a9aa0] transition-colors hover:text-white"
                  >
                    <PlayIcon className="h-3 w-3" />
                  </button>
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center text-[#9a9aa0]">
                    <SkipBackIcon className="h-3 w-3" />
                  </span>
                  <span className="flex h-9 w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/10 bg-[linear-gradient(180deg,rgba(40,40,45,0.95)_0%,rgba(17,17,20,0.98)_100%)] p-2 shadow-[0_4px_10px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.14)]">
                    <span className="flex h-[18px] w-[34px] items-center justify-center gap-[1px]">
                      {MINI_BARS.map((height, index) => (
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
            )}
          </article>
        </div>
      </div>
    </section>
  );
};
