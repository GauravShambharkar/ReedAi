import {
  getDefaultVoiceFor,
  getVoiceGender,
  getVoiceLanguage,
  type TtsLanguage,
} from "../../../../shared/ttsProtocol";
import { LANGUAGE_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { OptionToggle } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

export const LanguageSetting = () => {
  const { voice, setVoice } = useSetupPreference();
  const language = getVoiceLanguage();
  const gender = getVoiceGender(voice);

  const handleChange = (value: string): void => {
    const nextLanguage = value as TtsLanguage;
    if (nextLanguage === language) return;
    setVoice(getDefaultVoiceFor(nextLanguage, gender));
  };

  return (
    <SettingRow
      label="Language"
      description="Language spoken by the floating badge. Choose a voice category below for this language."
    >
      <OptionToggle
        ariaLabel="Language"
        options={LANGUAGE_OPTIONS}
        value={language}
        onChange={handleChange}
      />
    </SettingRow>
  );
};
