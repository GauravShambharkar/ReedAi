import { useEffect, useMemo, useState } from "react";
import {
  TbArrowsRight,
  TbDownload,
  TbLoader2,
  TbSearch,
  TbTrash,
} from "react-icons/tb";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { SettingRow } from "../settingRow/SettingRow";

interface LangOption {
  code: string;
  name: string;
}

const COMMON_LANGUAGES: LangOption[] = [
  { code: "en", name: "English" },
  { code: "hi", name: "Hindi" },
  { code: "es", name: "Spanish" },
  { code: "fr", name: "French" },
  { code: "de", name: "German" },
  { code: "it", name: "Italian" },
  { code: "pt", name: "Portuguese" },
  { code: "ru", name: "Russian" },
  { code: "ja", name: "Japanese" },
  { code: "ko", name: "Korean" },
  { code: "zh", name: "Chinese" },
  { code: "ar", name: "Arabic" },
];

export const TranslationSetting = () => {
  const {
    translationSourceLang,
    translationTargetLang,
    setTranslationSourceLang,
    setTranslationTargetLang,
  } = useSetupPreference();

  const [fromQuery, setFromQuery] = useState("");
  const [toQuery, setToQuery] = useState("");
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [isInstalling, setIsInstalling] = useState(false);
  const [installedPairs, setInstalledPairs] = useState<Set<string>>(new Set());

  const refreshLanguages = async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;
    try {
      const res = await bridge.getTranslationLanguages();
      if (!res.ok) {
        setStatusMsg(res.error ?? "Translation service unavailable.");
        return;
      }
      const next = new Set<string>();
      for (const pkg of res.available) {
        if (pkg.installed) next.add(`${pkg.fromCode}->${pkg.toCode}`);
      }
      setInstalledPairs(next);
      setStatusMsg(null);
    } catch {
      setStatusMsg("Python 3 + argostranslate required for offline translation.");
    }
  };

  useEffect(() => {
    void refreshLanguages();
  }, []);

  const fromOptions = useMemo(() => {
    const list: LangOption[] = [{ code: "auto", name: "Auto detect" }, ...COMMON_LANGUAGES];
    const q = fromQuery.trim().toLowerCase();
    return q ? list.filter((l) => l.name.toLowerCase().includes(q) || l.code.includes(q)) : list;
  }, [fromQuery]);

  const toOptions = useMemo(() => {
    const q = toQuery.trim().toLowerCase();
    return q
      ? COMMON_LANGUAGES.filter((l) => l.name.toLowerCase().includes(q) || l.code.includes(q))
      : COMMON_LANGUAGES;
  }, [toQuery]);

  const effectiveFrom = translationSourceLang === "auto" ? "en" : translationSourceLang;
  const isSameLanguage = effectiveFrom === translationTargetLang;
  const pairKey = `${effectiveFrom}->${translationTargetLang}`;
  const isPairInstalled = installedPairs.has(pairKey);

  const handleInstall = async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge || isInstalling) return;
    if (isSameLanguage) {
      setStatusMsg("Source and target languages must be different.");
      return;
    }
    setIsInstalling(true);
    setStatusMsg(null);
    try {
      const res = await bridge.installTranslationLanguage(effectiveFrom, translationTargetLang);
      if (!res.ok) {
        const raw = res.error ?? "Failed to install language package.";
        const friendly =
          raw.includes("Unauthorized") || raw.includes("404")
            ? `Offline model not available for ${effectiveFrom} → ${translationTargetLang}.`
            : raw;
        setStatusMsg(friendly);
      } else {
        await refreshLanguages();
      }
    } finally {
      setIsInstalling(false);
    }
  };

  const handleUninstall = async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge || isInstalling) return;
    setIsInstalling(true);
    try {
      await bridge.uninstallTranslationLanguage(effectiveFrom, translationTargetLang);
      await refreshLanguages();
    } finally {
      setIsInstalling(false);
    }
  };

  const labelFor = (code: string) =>
    code === "auto"
      ? "Auto"
      : COMMON_LANGUAGES.find((l) => l.code === code)?.name ?? code.toUpperCase();

  return (
    <SettingRow
      label="Languages"
      description="Offline Argos Translate pair. Auto detects source language."
    >
      <div className="flex w-full flex-col items-stretch gap-2 sm:w-[270px]">
        <div className="flex items-center gap-1.5">
          {/* From selector */}
          <div className="relative flex-1">
            <button
              type="button"
              data-ruido="select"
              onClick={() => {
                setFromOpen((v) => !v);
                setToOpen(false);
              }}
              className="flex h-8 w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#18181b] px-2.5 text-xs font-medium text-zinc-100 hover:bg-[#1f1f23]"
            >
              <span className="truncate">{labelFor(translationSourceLang)}</span>
            </button>
            {fromOpen ? (
              <div className="absolute top-[calc(100%+4px)] left-0 z-30 w-44 rounded-xl border border-white/10 bg-[#121215]/98 p-1.5 shadow-2xl backdrop-blur-xl">
                <div className="mb-1 flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
                  <TbSearch size={12} className="text-zinc-500" />
                  <input
                    type="text"
                    value={fromQuery}
                    onChange={(e) => setFromQuery(e.target.value)}
                    placeholder="Search…"
                    className="w-full bg-transparent text-[11px] text-zinc-100 outline-none placeholder:text-zinc-500"
                  />
                </div>
                <div className="max-h-36 overflow-y-auto">
                  {fromOptions.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      data-ruido="select"
                      onClick={() => {
                        setTranslationSourceLang(opt.code);
                        setFromOpen(false);
                        setFromQuery("");
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <span>{opt.name}</span>
                      <span className="text-[10px] text-zinc-500">{opt.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <TbArrowsRight size={13} className="shrink-0 text-zinc-500" />

          {/* To selector */}
          <div className="relative flex-1">
            <button
              type="button"
              data-ruido="select"
              onClick={() => {
                setToOpen((v) => !v);
                setFromOpen(false);
              }}
              className="flex h-8 w-full cursor-pointer items-center justify-between rounded-lg border border-white/10 bg-[#18181b] px-2.5 text-xs font-medium text-zinc-100 hover:bg-[#1f1f23]"
            >
              <span className="truncate">{labelFor(translationTargetLang)}</span>
            </button>
            {toOpen ? (
              <div className="absolute top-[calc(100%+4px)] right-0 z-30 w-44 rounded-xl border border-white/10 bg-[#121215]/98 p-1.5 shadow-2xl backdrop-blur-xl">
                <div className="mb-1 flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1">
                  <TbSearch size={12} className="text-zinc-500" />
                  <input
                    type="text"
                    value={toQuery}
                    onChange={(e) => setToQuery(e.target.value)}
                    placeholder="Search…"
                    className="w-full bg-transparent text-[11px] text-zinc-100 outline-none placeholder:text-zinc-500"
                  />
                </div>
                <div className="max-h-36 overflow-y-auto">
                  {toOptions.map((opt) => (
                    <button
                      key={opt.code}
                      type="button"
                      data-ruido="select"
                      onClick={() => {
                        setTranslationTargetLang(opt.code);
                        setToOpen(false);
                        setToQuery("");
                      }}
                      className="flex w-full cursor-pointer items-center justify-between rounded-md px-2 py-1 text-left text-[11px] text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <span>{opt.name}</span>
                      <span className="text-[10px] text-zinc-500">{opt.code}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {isPairInstalled ? (
            <button
              type="button"
              data-ruido="tap"
              aria-label="Remove offline language package"
              title="Remove offline language package"
              onClick={() => void handleUninstall()}
              disabled={isInstalling}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/[0.09] disabled:opacity-50"
            >
              {isInstalling ? <TbLoader2 size={13} className="animate-spin" /> : <TbTrash size={13} />}
            </button>
          ) : (
            <button
              type="button"
              data-ruido="tap"
              aria-label={`Download ${effectiveFrom} → ${translationTargetLang} for offline translation`}
              title={
                isSameLanguage
                  ? "Select a different target language"
                  : `Download ${effectiveFrom} → ${translationTargetLang} for offline translation`
              }
              onClick={() => void handleInstall()}
              disabled={isInstalling || isSameLanguage}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/[0.09] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isInstalling ? <TbLoader2 size={13} className="animate-spin" /> : <TbDownload size={13} />}
            </button>
          )}
        </div>

        {statusMsg ? (
          <p className="text-right text-[10px] leading-snug text-amber-400">
            {statusMsg}
          </p>
        ) : null}
      </div>
    </SettingRow>
  );
};
