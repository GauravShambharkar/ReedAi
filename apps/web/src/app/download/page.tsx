import Link from "next/link";
import { TbArrowLeft, TbCheck, TbDownload, TbMinus } from "react-icons/tb";
import { SiteFooter } from "@/features/landing/components/siteFooter/SiteFooter";
import { TopNav } from "@/features/landing/components/topNav/TopNav";
import { GITHUB_URL } from "@/features/landing/data/landing.data";

const RELEASES = [
  {
    version: "v3.0.0",
    badge: "Latest · Recommended",
    date: "Jan 2027",
    size: "~215 MB setup",
    downloadUrl: `${GITHUB_URL}/releases/tag/v3.0.0`,
    summary:
      "Full offline Read Aloud (Kokoro-82M ONNX) + Offline Translation (Hugging Face ONNX) with dedicated Translation badge and Direct audio mode.",
    features: [
      "Native Kokoro-82M ONNX (q8) TTS in Electron utilityProcess",
      "Offline Hugging Face ONNX translation (Text popup & Direct audio)",
      "Drive free-space check (< 500 MB warning) & zero-leftover cancel",
      "Acrylic UI soundpack (@anaarsonist/ruido) & NSIS Setup Wizard",
    ],
    pros: [
      "Zero Python or external runtime required",
      "Fastest startup & lowest disk footprint (~700 MB installed)",
      "Both TTS and Translation work 100% offline",
    ],
    cons: ["Kokoro-82M ONNX voice synthesis is English-focused"],
  },
  {
    version: "v2.0.0",
    badge: "Previous ONNX",
    date: "Dec 2026",
    size: "~211 MB setup",
    downloadUrl: `${GITHUB_URL}/releases/tag/v2.0.0`,
    summary:
      "Replaced the ~2 GB Python/PyTorch runtime with native ONNX (kokoro-js) and added sentence chunking.",
    features: [
      "Native Kokoro-82M ONNX (q8) TTS",
      "Full-stop sentence chunking + Web Audio queue",
      "Gender-icon voice selector & Speech speed (< 1x)",
    ],
    pros: [
      "2–3x faster CPU inference than v1",
      "No Python or PyTorch installation",
    ],
    cons: ["No offline translation feature", "No drive free-space warning"],
  },
  {
    version: "v1.0.0",
    badge: "Legacy Python",
    date: "Dec 2026",
    size: "~348 MB + ~2 GB runtime",
    downloadUrl: `${GITHUB_URL}/releases/tag/v1.0.0`,
    summary:
      "Initial Windows release powered by local Kokoro-FastAPI (Python 3.12 + PyTorch CPU).",
    features: [
      "Global shortcut capture & floating waveform badge",
      "Local speech history with configurable limit",
      "Kokoro-FastAPI HTTP server on 127.0.0.1:8880",
    ],
    pros: ["Supports full PyTorch Kokoro-FastAPI feature set"],
    cons: [
      "Requires ~2 GB Python + PyTorch download",
      "Slower fp32 CPU inference (3–4s per line)",
    ],
  },
] as const;

export default function DownloadPage() {
  const latest = RELEASES[0];

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#09090b] text-white">
      <TopNav />
      <main className="mx-auto w-full max-w-5xl px-5 py-16 sm:px-8 sm:py-24">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <TbArrowLeft size={14} />
          Back to overview
        </Link>

        <div className="mt-6 flex flex-col justify-between gap-6 border-b border-white/[0.08] pb-10 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-semibold tracking-[-0.035em] text-white sm:text-5xl">
              Download ReedAi
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-zinc-400">
              Windows x64 NSIS installer. Choose the latest release for the
              fastest offline ONNX TTS and Translation experience.
            </p>
          </div>
          <a
            href={latest.downloadUrl}
            download
            data-ruido="tap"
            className="inline-flex w-fit h-10 shrink-0 items-center justify-center rounded-[11px] border border-blue-300/35 bg-[linear-gradient(180deg,#3658f7_0%,#2441e0_52%,#1a34cc_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(9,20,92,0.9),inset_0_1px_0_rgba(255,255,255,0.26)] transition-transform active:translate-y-[1px]"
          >
            <span className="flex h-full items-center justify-center gap-2 rounded-[8px] bg-[linear-gradient(180deg,#1732bf_0%,#10268f_100%)] px-3.5 text-xs font-semibold tracking-[0.01em] text-[#f2f5ff] shadow-[inset_0_2px_4px_rgba(3,10,61,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]">
              <TbDownload size={14} />
              Download {latest.version} (Latest)
            </span>
          </a>
        </div>

        <div className="mt-10 flex flex-col gap-6">
          {RELEASES.map((release, idx) => (
            <article
              key={release.version}
              className={`rounded-2xl border p-6 sm:p-8 ${
                idx === 0
                  ? "border-white/20 bg-[#111115]"
                  : "border-white/[0.08] bg-[#111113]/70"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center max-[700px]:w-full max-[700px]:justify-between gap-3">
                  <h2 className="text-2xl font-semibold text-white">
                    {release.version}
                  </h2>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      idx === 0
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : "border-white/10 bg-white/[0.04] text-zinc-400"
                    }`}
                  >
                    {release.badge}
                  </span>
                </div>
                <div className="flex items-center justify-between w-full gap-3 text-xs text-zinc-500">
                  <div className="">
                    <span>{release.date}</span>
                    {" "}
                    <span>·</span>
                    {" "}
                    <span>{release.size}</span>
                  </div>
                  <a
                    href={release.downloadUrl}
                    download
                    data-ruido="tap"
                    className="ml-2 inline-flex h-8 items-center justify-center rounded-[9px] border border-white/15 bg-[linear-gradient(180deg,#2a2a2f_0%,#1b1b1f_100%)] p-[2px] shadow-[0_3px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] transition-transform active:translate-y-[1px]"
                  >
                    <span className="flex h-full items-center gap-1.5 rounded-[7px] bg-[linear-gradient(180deg,#222226_0%,#161619_100%)] px-2.5 text-[11px] font-medium text-zinc-200">
                      <TbDownload size={12} />
                      Installer
                    </span>
                  </a>
                </div>
              </div>

              <p className="mt-3 text-sm text-zinc-400">{release.summary}</p>

              <div className="mt-6 grid gap-6 md:grid-cols-3">
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                    Features
                  </h3>
                  <ul className="mt-2.5 flex flex-col gap-1.5 text-xs text-zinc-400">
                    {release.features.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <TbCheck
                          size={13}
                          className="mt-0.5 shrink-0 text-zinc-300"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-emerald-400 uppercase">
                    Pros
                  </h3>
                  <ul className="mt-2.5 flex flex-col gap-1.5 text-xs text-zinc-400">
                    {release.pros.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <TbCheck
                          size={13}
                          className="mt-0.5 shrink-0 text-emerald-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="text-xs font-semibold tracking-wider text-amber-400 uppercase">
                    Cons
                  </h3>
                  <ul className="mt-2.5 flex flex-col gap-1.5 text-xs text-zinc-400">
                    {release.cons.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <TbMinus
                          size={13}
                          className="mt-0.5 shrink-0 text-amber-400"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
