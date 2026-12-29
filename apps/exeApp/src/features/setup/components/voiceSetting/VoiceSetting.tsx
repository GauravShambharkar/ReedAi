import {
  TbChevronDown,
  TbLoader2,
  TbPlayerPlayFilled,
} from "react-icons/tb";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { useVoices } from "../../hooks/setup/useVoices.hook";
import { SettingRow } from "../settingRow/SettingRow";

export const VoiceSetting = () => {
  const { voice, setVoice } = useSetupPreference();
  const {
    voices,
    isModelReady,
    isPreviewing,
    previewError,
    preview,
    clearPreviewError,
  } = useVoices();

  // Kokoro ships many voices; only offer a selector when more than one exists.
  if (voices.length <= 1) return null;

  return (
    <SettingRow
      label="Voice"
      description="Kokoro voice used for new speech. Preview plays a short sample in the floating badge."
    >
      <div className="flex w-full flex-col items-stretch gap-1.5 sm:w-[248px]">
        <div className="flex items-center gap-1.5">
          <div className="relative min-w-0 flex-1">
            <select
              aria-label="Voice"
              value={voice}
              onChange={(event) => {
                clearPreviewError();
                setVoice(event.target.value);
              }}
              className="h-9 w-full cursor-pointer appearance-none truncate rounded-lg border border-white/10 bg-[#18181b] py-0 pr-7 pl-3 text-xs font-medium text-zinc-100 transition-colors duration-150 hover:bg-[#1f1f23] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none"
            >
              {voices.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name} - {option.description}
                </option>
              ))}
            </select>
            <TbChevronDown
              size={14}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-zinc-500"
            />
          </div>
          <button
            type="button"
            aria-label="Preview voice"
            title={
              isModelReady
                ? "Preview voice"
                : "Start Kokoro engine to preview"
            }
            onClick={() => void preview()}
            disabled={!isModelReady || isPreviewing}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] p-0 text-zinc-200 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100"
          >
            {isPreviewing ? (
              <TbLoader2 size={14} className="animate-spin" />
            ) : (
              <TbPlayerPlayFilled size={12} />
            )}
          </button>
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
