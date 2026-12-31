import { DOWNLOAD_URL, GITHUB_URL } from "../../data/landing.data";
import {
  ArrowUpRightIcon,
  DownloadIcon,
  ReedAiMark,
} from "../landingIcons/LandingIcons";

export const DownloadSection = () => {
  return (
    <section
      id="download"
      className="border-t border-white/[0.06] bg-[#09090b] px-5 py-20 text-white sm:px-8 sm:py-28"
    >
      <div className="mx-auto w-full max-w-6xl">
        <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[linear-gradient(180deg,rgba(26,26,29,0.97)_0%,rgba(11,11,13,0.98)_100%)] px-6 py-14 text-center shadow-[0_8px_20px_rgba(0,0,0,0.5),0_2px_6px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.08)] sm:px-10 sm:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-1/2 h-[300px] w-[620px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(36,65,224,0.22)_0%,transparent_68%)] blur-2xl"
          />
          <div className="relative mx-auto flex max-w-2xl flex-col items-center">
            <ReedAiMark className="h-10 w-[52px]" />
            <h2 className="mt-6 font-instrument text-3xl leading-[1.08] font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              Give your eyes a rest. Keep your flow.
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
              Install ReedAi on Windows, download the local engine once, and
              turn any selection into speech from then on.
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
                Download ReedAi for Windows
              </a>
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noreferrer"
                data-ruido="tap"
                data-ruido-release
                className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-5 text-sm font-medium text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.98]"
              >
                View source
                <ArrowUpRightIcon className="h-3.5 w-3.5 text-zinc-400" />
              </a>
            </div>

            <p className="mt-5 text-[11px] text-zinc-500">
              Free and local · Windows 10/11 x64 · No account required
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
