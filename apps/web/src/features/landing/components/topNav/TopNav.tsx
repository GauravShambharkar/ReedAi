"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GITHUB_URL } from "../../data/landing.data";
import { DownloadIcon, ReedAiMark } from "../landingIcons/LandingIcons";
import { SoundToggle } from "../soundToggle/SoundToggle";

const navLinks = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#privacy", label: "Privacy" },
];

export const TopNav = () => {
  const [mounted, setMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out ${
        mounted ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"
      } ${
        scrolled
          ? "bg-gradient-to-b from-[#09090b] via-[#09090b]/80 to-transparent pb-4"
          : "bg-gradient-to-b from-[#09090b]/90 via-[#09090b]/50 to-transparent pb-3"
      }`}
    >
      <div className="relative mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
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
          className="hidden items-center gap-1 md:absolute md:left-1/2 md:flex md:-translate-x-1/2"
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
          <Link
            href="/download"
            data-ruido="tap"
            data-ruido-release
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-[11px] border border-zinc-400/25 bg-[linear-gradient(180deg,#484850_0%,#323238_52%,#25252a_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(12,12,15,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform active:translate-y-[1px]"
          >
            <span className="flex h-full items-center justify-center gap-1.5 rounded-[8px] bg-[linear-gradient(180deg,#28282d_0%,#1c1c20_100%)] px-3 text-xs font-semibold tracking-[0.01em] text-zinc-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]">
              <DownloadIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Download for Windows</span>
              <span className="sm:hidden">Download</span>
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
};
