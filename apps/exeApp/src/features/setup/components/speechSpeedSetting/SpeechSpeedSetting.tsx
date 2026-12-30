import { SPEECH_SPEED_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { OptionToggle } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

export const SpeechSpeedSetting = () => {
  const { speechSpeed, setSpeechSpeed } = useSetupPreference();

  return (
    <SettingRow
      label="Speech speed"
      description="Slower speeds (below 1x) give the background chunker extra time to prepare the next sentence."
    >
      <OptionToggle
        ariaLabel="Speech speed"
        options={SPEECH_SPEED_OPTIONS}
        value={String(speechSpeed)}
        onChange={(value) => {
          const parsed = Number(value);
          if (Number.isFinite(parsed)) setSpeechSpeed(parsed);
        }}
      />
    </SettingRow>
  );
};
