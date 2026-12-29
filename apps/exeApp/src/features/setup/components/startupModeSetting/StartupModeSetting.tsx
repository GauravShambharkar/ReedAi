import { TbHandClick, TbPower } from "react-icons/tb";
import { STARTUP_MODE_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import type { StartupMode } from "../../types/setup.type";
import {
  OptionToggle,
  type OptionToggleItem,
} from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

const STARTUP_MODE_ITEMS: ReadonlyArray<OptionToggleItem> =
  STARTUP_MODE_OPTIONS.map((option) => ({
    ...option,
    icon:
      option.value === "autoStart" ? (
        <TbPower size={12} />
      ) : (
        <TbHandClick size={12} />
      ),
  }));

export const StartupModeSetting = () => {
  const { startupMode, setStartupMode } = useSetupPreference();

  return (
    <SettingRow
      label="Startup"
      description="Auto start launches ReedAi quietly in the system tray when you sign in."
    >
      <OptionToggle
        ariaLabel="Startup"
        options={STARTUP_MODE_ITEMS}
        value={startupMode}
        onChange={(value) => setStartupMode(value as StartupMode)}
      />
    </SettingRow>
  );
};
