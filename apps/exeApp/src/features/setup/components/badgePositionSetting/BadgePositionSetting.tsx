import { TbArrowDown, TbArrowUp } from "react-icons/tb";
import { BADGE_POSITION_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import type { BadgePosition } from "../../types/setup.type";
import { OptionToggle, type OptionToggleItem } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

const BADGE_POSITION_ITEMS: ReadonlyArray<OptionToggleItem> =
  BADGE_POSITION_OPTIONS.map((option) => ({
    ...option,
    icon:
      option.value === "topCenter" ? (
        <TbArrowUp size={12} />
      ) : (
        <TbArrowDown size={12} />
      ),
  }));

export const BadgePositionSetting = () => {
  const { badgePosition, setBadgePosition } = useSetupPreference();

  return (
    <SettingRow
      label="Badge position"
      description="Where the floating badge appears on the active display."
    >
      <OptionToggle
        ariaLabel="Badge position"
        options={BADGE_POSITION_ITEMS}
        value={badgePosition}
        onChange={(value) => setBadgePosition(value as BadgePosition)}
      />
    </SettingRow>
  );
};
