"use client";

import HowItWorks, { type Step } from "@/components/ui/how-it-works";

const privacySteps: Step[] = [
  {
    title: "Selected text",
    description:
      "Captured from the focused app as clean plain text. Your clipboard is restored after every capture.",
    colorTheme: "blue",
  },
  {
    title: "Kokoro-82M ONNX",
    description:
      "Speech and translation models run 100% on your CPU from files stored on disk — zero cloud calls.",
    colorTheme: "purple",
  },
  {
    title: "Floating badge",
    description:
      "Audio and waveform peaks play right on your desktop with no outbound network requests after setup.",
    colorTheme: "orange",
  },
  {
    title: "Local history",
    description:
      "History and audio stay in your local app data folder, and can be trimmed or erased on command.",
    colorTheme: "blue",
  },
];

export const PrivacySection = () => {
  return (
    <section
      id="privacy"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-24 text-white sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
            Your words never leave this machine.
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-zinc-400 sm:text-base">
            ReedAi is not a cloud service with a desktop wrapper. Both speech
            and translation models run on your processor, from files stored on
            your disk. Once setup finishes, it works with the internet
            disconnected.
          </p>
        </div>

        <div className="mt-8">
          <HowItWorks features={privacySteps} />
        </div>
      </div>
    </section>
  );
};
