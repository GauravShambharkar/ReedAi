import { TIMER_DISPLAY_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import type { TimerDisplayMode } from "../../types/setup.type";
import { OptionToggle } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

export const TimerDisplaySetting = () => {
  const { timerDisplay, setTimerDisplay } = useSetupPreference();

  return (
    <SettingRow
      label="Timer display"
      description="What the timer chip above the badge shows during playback."
    >
      <OptionToggle
        ariaLabel="Timer display"
        options={TIMER_DISPLAY_OPTIONS}
        value={timerDisplay}
        onChange={(value) => setTimerDisplay(value as TimerDisplayMode)}
      />
    </SettingRow>
  );
};
