import { DOWNLOAD_URL, GITHUB_URL } from "../../data/landing.data";
import { ReedAiMark } from "../landingIcons/LandingIcons";

export const SiteFooter = () => {
  return (
    <footer className="border-t border-white/[0.06] bg-[#09090b] px-5 py-10 text-white sm:px-8">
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
            href={DOWNLOAD_URL}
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
          © 2026 ReedAi. Built for quiet focus.
        </p>
      </div>
    </footer>
  );
};
