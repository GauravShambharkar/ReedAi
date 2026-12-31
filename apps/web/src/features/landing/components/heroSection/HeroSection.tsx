import { DOWNLOAD_URL } from "../../data/landing.data";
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
          voices that run entirely on your PC. No cloud, no accounts, no
          monthly limits.
        </p>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] px-5 text-sm font-semibold text-white shadow-[0_4px_0_rgba(8,16,64,0.9),0_10px_24px_rgba(13,28,120,0.35),inset_0_1px_0_rgba(255,255,255,0.22)] transition-[filter,transform] duration-150 hover:brightness-110 focus-visible:ring-2 focus-visible:ring-blue-300/60 focus-visible:outline-none active:translate-y-px active:scale-[0.99]"
          >
            <DownloadIcon className="h-4 w-4" />
            Download for Windows
          </a>
          <a
            href="#how-it-works"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-11 items-center rounded-lg border border-white/10 bg-white/[0.05] px-5 text-sm font-medium text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.98]"
          >
            See how it works
          </a>
        </div>

        <p className="mt-5 text-[11px] text-zinc-500">
          Windows 10/11 · One-time ~330 MB engine download · Offline after
          setup
        </p>

        <div className="mt-14 w-full sm:mt-20">
          <BadgeDemo />
        </div>
      </div>
    </section>
  );
};
