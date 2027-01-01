"use client";

import { useEffect, useState } from "react";
import { CheckIcon } from "../landingIcons/LandingIcons";

const privacyPoints = [
  "No account, no API key, no telemetry.",
  "Your clipboard is restored after every capture.",
  "100% local ONNX inference on your CPU.",
  "History and audio stay in your local app data folder.",
];

const pipelineSteps = [
  {
    label: "Selected text",
    detail: "Captured from the focused app, clean plain text only",
  },
  {
    label: "Kokoro-82M ONNX",
    detail: "Local ONNX engine · CPU inference",
  },
  {
    label: "Floating badge",
    detail: "Audio and waveform peaks played right on your desktop",
  },
];

export const PrivacySection = () => {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setActiveStep((prev) => (prev + 1) % pipelineSteps.length);
    }, 2400);
    return () => window.clearInterval(id);
  }, []);

  return (
    <section
      id="privacy"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-24 text-white sm:px-8 sm:py-32"
    >
      <div className="mx-auto grid w-full max-w-6xl items-stretch gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-14">
        <div className="flex flex-col justify-center">
          <h2 className="max-w-lg font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
            Your words never leave this machine.
          </h2>
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
            ReedAi is not a cloud service with a desktop wrapper. Both speech
            and translation models run on your processor, from files stored on
            your disk. Once setup finishes, it works with the internet
            disconnected.
          </p>

          <ul className="mt-8 grid gap-2.5 sm:grid-cols-2">
            {privacyPoints.map((point) => (
              <li
                key={point}
                className="group flex items-start gap-2.5 rounded-xl border border-white/[0.08] bg-[#111113]/80 px-3.5 py-3 text-xs leading-relaxed text-zinc-300 transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-white/[0.14] hover:bg-[#151518]/90"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-blue-500/10 text-blue-200 transition-transform duration-200 group-hover:scale-110">
                  <CheckIcon className="h-3 w-3" />
                </span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex h-full flex-col rounded-2xl border border-white/[0.08] bg-[#111113]/80 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.35)] sm:p-7">
          <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
            <div className="flex items-center gap-2 text-xs font-medium text-zinc-200">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]" />
              Engine ready
            </div>
            <span className="rounded-md border border-white/[0.08] bg-[#0b0b0e] px-2 py-1 font-mono text-[10px] text-zinc-400">
              Local ONNX
            </span>
          </div>

          <div className="mt-6 flex-1 space-y-2">
            {pipelineSteps.map((step, index) => {
              const isActive = index === activeStep;
              return (
                <div
                  key={step.label}
                  className={`relative flex gap-4 rounded-xl border p-3 transition-all duration-300 ${
                    isActive
                      ? "translate-x-1 border-blue-300/25 bg-blue-500/[0.06]"
                      : "border-transparent bg-transparent opacity-65"
                  }`}
                >
                  <span
                    className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border font-mono text-[11px] transition-colors duration-300 ${
                      isActive
                        ? "border-blue-300/35 bg-blue-500/15 text-blue-200"
                        : "border-white/10 bg-[#18181b] text-zinc-400"
                    }`}
                  >
                    {index + 1}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-sm font-medium text-zinc-100">
                      {step.label}
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-500">
                      {step.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 rounded-xl border border-white/[0.06] bg-[#0b0b0e] p-4 shadow-[inset_0_2px_6px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between gap-4 text-[11px]">
              <span className="text-zinc-500">Outbound network requests</span>
              <span className="font-medium text-zinc-200">
                None after setup
              </span>
            </div>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-[linear-gradient(90deg,rgba(36,65,224,0.45),rgba(79,109,255,0.9))] transition-all duration-500"
                style={{ width: `${((activeStep + 1) / pipelineSteps.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
