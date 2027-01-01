import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  TbCheck,
  TbChevronDown,
  TbGenderFemale,
  TbGenderMale,
  TbLoader2,
  TbPlayerPlayFilled,
} from "react-icons/tb";
import {
  getDefaultVoiceFor,
  getVoiceDefinition,
  getVoiceGender,
  getVoiceLanguage,
  getVoicesFor,
  type TtsVoiceGender,
} from "../../../../shared/ttsProtocol";
import { cn } from "../../../../utils/cn.util";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { useVoices } from "../../hooks/setup/useVoices.hook";
import { SettingRow } from "../settingRow/SettingRow";

const PREVIEW_BUTTON_CLASS =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-0 text-zinc-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100";

const GENDER_OPTIONS: ReadonlyArray<{
  value: TtsVoiceGender;
  label: string;
  Icon: typeof TbGenderFemale;
}> = [
  { value: "Female", label: "Female", Icon: TbGenderFemale },
  { value: "Male", label: "Male", Icon: TbGenderMale },
];

export const VoiceSetting = () => {
  const { voice, setVoice } = useSetupPreference();
  const {
    isModelReady,
    previewingVoice,
    previewError,
    preview,
    clearPreviewError,
  } = useVoices();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const language = getVoiceLanguage();
  const gender = getVoiceGender(voice);
  const activeVoice = getVoiceDefinition(voice);
  const genderVoices = useMemo(
    () => getVoicesFor(language, gender),
    [language, gender]
  );

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent): void => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    };
    const handleBlur = (): void => setIsOpen(false);

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", handleBlur);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isOpen]);

  const handleGenderSelect = (nextGender: TtsVoiceGender): void => {
    clearPreviewError();
    if (nextGender !== gender) {
      setVoice(getDefaultVoiceFor(language, nextGender));
    }
    setIsOpen(true);
  };

  const handleVoiceSelect = (nextVoiceId: string): void => {
    setIsOpen(false);
    if (nextVoiceId === voice) return;
    clearPreviewError();
    setVoice(nextVoiceId);
  };

  const previewDisabled = !isModelReady || previewingVoice !== null;

  return (
    <SettingRow
      label="Voice"
      description="Pick a gender icon to list voices for the selected language, then preview or select a voice."
    >
      <div className="flex w-full flex-col items-stretch gap-1.5 sm:w-[248px]">
        <div className="flex items-center gap-1.5">
          <div
            role="group"
            aria-label="Voice gender"
            className="inline-flex h-8 shrink-0 items-center gap-0.5 rounded-lg border border-white/10 bg-[#18181b] p-0.5"
          >
            {GENDER_OPTIONS.map(({ value, label, Icon }) => {
              const isSelected = value === gender;
              return (
                <button
                  key={value}
                  type="button"
                  data-ruido="select"
                  aria-label={`${label} voices`}
                  aria-pressed={isSelected}
                  title={label}
                  onClick={() => handleGenderSelect(value)}
                  className={cn(
                    "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-0 p-0 transition-colors duration-150 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none",
                    isSelected
                      ? "bg-white/[0.12] text-white"
                      : "bg-transparent text-zinc-500 hover:bg-white/[0.05] hover:text-zinc-200"
                  )}
                >
                  <Icon size={15} aria-hidden="true" />
                </button>
              );
            })}
          </div>

          <div ref={containerRef} className="relative min-w-0 flex-1">
            <button
              ref={triggerRef}
              type="button"
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-label={`Voice: ${activeVoice?.name ?? voice}`}
              onClick={() => setIsOpen((open) => !open)}
              className={cn(
                "flex h-8 w-full cursor-pointer items-center gap-2 rounded-lg border bg-[#18181b] px-2.5 text-left text-xs font-medium text-zinc-100 transition-colors duration-150 hover:bg-[#1f1f23] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none",
                isOpen ? "border-white/20 bg-[#1f1f23]" : "border-white/10"
              )}
            >
              <span className="min-w-0 flex-1 truncate">
                {activeVoice?.name ?? voice}
              </span>
              <TbChevronDown
                size={14}
                aria-hidden="true"
                className={cn(
                  "shrink-0 text-zinc-500 transition-transform duration-150",
                  isOpen && "rotate-180"
                )}
              />
            </button>

            {isOpen ? (
              <div
                id={listboxId}
                role="listbox"
                aria-label={`${gender} voices`}
                className="absolute top-[calc(100%+6px)] right-0 z-30 max-h-[240px] w-full min-w-[216px] overflow-y-auto rounded-xl border border-white/[0.10] bg-[#121215]/98 p-1.5 shadow-[0_20px_50px_rgba(0,0,0,0.65),0_4px_14px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-xl"
              >
                <div className="flex flex-col gap-0.5">
                  {genderVoices.map((option) => {
                    const isSelected = option.id === voice;
                    const isOptionPreviewing = previewingVoice === option.id;

                    return (
                      <div
                        key={option.id}
                        role="option"
                        data-ruido="select"
                        aria-selected={isSelected}
                        tabIndex={0}
                        onClick={() => handleVoiceSelect(option.id)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            handleVoiceSelect(option.id);
                          }
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5 text-left text-xs font-medium transition-colors duration-150 focus-visible:ring-1 focus-visible:ring-white/35 focus-visible:outline-none",
                          isSelected
                            ? "border-white/[0.10] bg-white/[0.08] text-white"
                            : "border-transparent text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100"
                        )}
                      >
                        <span className="min-w-0 flex-1 truncate">
                          {option.name}
                        </span>
                        {isSelected ? (
                          <TbCheck
                            size={14}
                            aria-hidden="true"
                            className="shrink-0 text-zinc-200"
                          />
                        ) : null}
                        <button
                          type="button"
                          aria-label={`Preview ${option.name}`}
                          title={
                            isModelReady
                              ? `Preview ${option.name}`
                              : "Start Kokoro engine to preview"
                          }
                          onClick={(event) => {
                            event.stopPropagation();
                            clearPreviewError();
                            void preview(option.id);
                          }}
                          disabled={previewDisabled}
                          className={cn(PREVIEW_BUTTON_CLASS, "h-6 w-6")}
                        >
                          {isOptionPreviewing ? (
                            <TbLoader2 size={11} className="animate-spin" />
                          ) : (
                            <TbPlayerPlayFilled size={9} />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </div>
        {previewError ? (
          <p
            role="alert"
            className="text-right text-[11px] leading-snug text-red-400"
          >
            {previewError}
          </p>
        ) : null}
      </div>
    </SettingRow>
  );
};
