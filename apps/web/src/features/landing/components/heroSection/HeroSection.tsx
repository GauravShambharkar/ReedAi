import { BadgeDemo } from "../badgeDemo/BadgeDemo";
import { DownloadIcon } from "../landingIcons/LandingIcons";

export const HeroSection = () => {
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
        <h1 className="max-w-4xl font-instrument text-[44px] leading-[1.04] font-semibold tracking-[-0.045em] text-white sm:text-6xl lg:text-[76px]">
          Select text. Press once.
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
