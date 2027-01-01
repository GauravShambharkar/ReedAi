import { play } from "@anaarsonist/ruido";
import { useEffect, useState } from "react";
import { TbCheck, TbCopy, TbPlayerPlayFilled, TbX } from "react-icons/tb";
import type { TranslationPopupSnapshot } from "../../../../translationPreload";

declare global {
  interface Window {
    reedAiTranslation?: {
      getSnapshot: () => Promise<TranslationPopupSnapshot>;
      onSnapshot: (
        listener: (snapshot: TranslationPopupSnapshot) => void
      ) => () => void;
      close: () => void;
      speak: (text: string, targetLang: string) => void;
      copy: (text: string) => void;
    };
  }
}

export const TranslationPopup = () => {
  const [snapshot, setSnapshot] = useState<TranslationPopupSnapshot>({
    visible: false,
    sourceLang: "en",
    targetLang: "hi",
    translatedText: "",
    voiceSupported: false,
    error: null,
  });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const bridge = window.reedAiTranslation;
    if (!bridge) return;
    let active = true;
    bridge
      .getSnapshot()
      .then((s) => {
        if (active) setSnapshot(s);
      })
      .catch((): void => undefined);
    const unsub = bridge.onSnapshot((s) => {
      setSnapshot(s);
      setCopied(false);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent): void => {
      if (e.key === "Escape") {
        window.reedAiTranslation?.close();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  if (!snapshot.visible) return null;

  const handleCopy = (): void => {
    if (!snapshot.translatedText) return;
    window.reedAiTranslation?.copy(snapshot.translatedText);
    void play("tap");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const handleSpeak = (): void => {
    if (!snapshot.translatedText) return;
    void play("tap");
    window.reedAiTranslation?.speak(
      snapshot.translatedText,
      snapshot.targetLang
    );
  };

  return (
    <div className="flex h-full w-full items-center justify-center p-2 font-sans antialiased select-none">
      <div className="relative flex w-full max-w-[360px] flex-col gap-1.5 rounded-[16px] border border-white/10 bg-[#111114] p-1 shadow-[0_10px_18px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="flex items-center justify-between px-2 pt-1">
          <span className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
            {snapshot.sourceLang} → {snapshot.targetLang}
          </span>
          <button
            type="button"
            aria-label="Close translation"
            onClick={() => window.reedAiTranslation?.close()}
            className="inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
          >
            <TbX size={12} />
          </button>
        </div>

        <div className="max-h-[96px] overflow-y-auto px-2 py-0.5 text-xs leading-relaxed text-zinc-100 select-text">
          {snapshot.error ? (
            <span className="text-red-300">{snapshot.error}</span>
          ) : (
            snapshot.translatedText
          )}
        </div>

        {!snapshot.error ? (
          <div className="flex items-center justify-end gap-1 px-1.5 pb-1">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.1]"
            >
              {copied ? <TbCheck size={11} className="text-emerald-400" /> : <TbCopy size={11} />}
              {copied ? "Copied" : "Copy"}
            </button>
            <button
              type="button"
              onClick={handleSpeak}
              disabled={!snapshot.voiceSupported}
              title={
                snapshot.voiceSupported
                  ? "Speak translated text"
                  : `Kokoro voice unavailable for ${snapshot.targetLang}`
              }
              className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.05] px-2 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.1] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <TbPlayerPlayFilled size={10} />
              Play
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
};
