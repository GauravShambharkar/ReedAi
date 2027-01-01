import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import type { TranslationOutputMode } from "../../types/setup.type";
import { OptionToggle } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

const OUTPUT_OPTIONS = [
  { value: "popup", label: "Text popup" },
  { value: "directAudio", label: "Direct audio" },
] as const;

export const TranslationOutputSetting = () => {
  const { translationOutputMode, setTranslationOutputMode } =
    useSetupPreference();

  return (
    <SettingRow
      label="Translation output"
      description="Show translated text in a popup or speak English translations directly."
    >
      <OptionToggle
        ariaLabel="Translation output"
        options={OUTPUT_OPTIONS}
        value={translationOutputMode}
        onChange={(value) =>
          setTranslationOutputMode(value as TranslationOutputMode)
        }
      />
    </SettingRow>
  );
};
