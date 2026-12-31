import { DOWNLOAD_URL, GITHUB_URL } from "../../data/landing.data";
import { DownloadIcon, ReedAiMark } from "../landingIcons/LandingIcons";
import { SoundToggle } from "../soundToggle/SoundToggle";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#privacy", label: "Privacy" },
];

export const TopNav = () => {
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-[#09090b]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          aria-label="ReedAi home"
        >
          <ReedAiMark className="h-7 w-9" />
          <span className="text-base font-semibold tracking-[-0.02em] text-white">
            ReedAi
          </span>
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-colors duration-150 hover:text-zinc-100 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
            >
              {link.label}
            </a>
          ))}
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-3 py-2 text-xs font-medium text-zinc-400 transition-colors duration-150 hover:text-zinc-100 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
          >
            GitHub
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <SoundToggle />
          <a
            href={DOWNLOAD_URL}
            target="_blank"
            rel="noreferrer"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-3 text-xs font-medium text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.98]"
          >
            <DownloadIcon className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Download for Windows</span>
            <span className="sm:hidden">Download</span>
          </a>
        </div>
      </div>
    </header>
  );
};
