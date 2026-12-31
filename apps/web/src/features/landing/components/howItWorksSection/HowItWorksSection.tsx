import { Keycap } from "../keycap/Keycap";

const steps = [
  {
    number: "01",
    title: "Highlight any text",
    body: "A paragraph in a PDF, a paragraph in your inbox, an error in a code editor, or a chat reply. ReedAi works over whatever is on screen.",
  },
  {
    number: "02",
    title: "Press your shortcut",
    body: "ReedAi copies the selection, restores your clipboard, and sends the clean text to the local Kokoro engine. Nothing touches the network.",
  },
  {
    number: "03",
    title: "Listen without switching apps",
    body: "A compact playback badge appears above your work with a live waveform, scrubbing, ±5 second skips, and timer controls.",
  },
];

export const HowItWorksSection = () => {
  return (
    <section
      id="how-it-works"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-24 text-white sm:px-8 sm:py-32"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              One shortcut between reading and listening.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-zinc-400 lg:pb-1">
            No browser extension, no copy-paste ritual, and no second window to
            manage. ReedAi lives in the tray and shows up only when you ask.
          </p>
        </div>

        <div className="mt-14 grid gap-10 border-t border-white/[0.08] pt-8 md:grid-cols-3 md:gap-8">
          {steps.map((step, index) => (
            <article
              key={step.number}
              className="step-item group flex flex-col"
              style={{ animationDelay: `${index * 110}ms` }}
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/[0.08] bg-[#18181b] font-mono text-[11px] font-medium text-zinc-400 transition-[border-color,background-color,color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-blue-300/30 group-hover:bg-blue-500/10 group-hover:text-blue-200">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold tracking-[-0.02em] text-zinc-100 transition-colors duration-200 group-hover:text-white">
                {step.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400 transition-colors duration-200 group-hover:text-zinc-300">
                {step.body}
              </p>
              {step.number === "02" ? (
                <div className="mt-6 flex flex-wrap items-center gap-1.5">
                  <Keycap
                    pressed
                    className="transition-transform duration-200 group-hover:-translate-y-0.5"
                  >
                    Ctrl
                  </Keycap>
                  <Keycap className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    Alt
                  </Keycap>
                  <Keycap className="transition-transform duration-200 group-hover:-translate-y-0.5">
                    S
                  </Keycap>
                  <span className="ml-1.5 text-[11px] text-zinc-500">
                    or bind Alt, F1–F24, and more
                  </span>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
