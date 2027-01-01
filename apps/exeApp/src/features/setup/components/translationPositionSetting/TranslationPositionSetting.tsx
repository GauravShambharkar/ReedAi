import { TbArrowDown, TbArrowUp } from "react-icons/tb";
import { BADGE_POSITION_OPTIONS } from "../../data/setup.data";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import type { BadgePosition } from "../../types/setup.type";
import { OptionToggle, type OptionToggleItem } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

const POSITION_ITEMS: ReadonlyArray<OptionToggleItem> =
  BADGE_POSITION_OPTIONS.map((option) => ({
    ...option,
    icon:
      option.value === "topCenter" ? (
        <TbArrowUp size={12} />
      ) : (
        <TbArrowDown size={12} />
      ),
  }));

export const TranslationPositionSetting = () => {
  const { translationPopupPosition, setTranslationPopupPosition } =
    useSetupPreference();

  return (
    <SettingRow
      label="Translation badge"
      description="Where the translation card appears on the active display."
    >
      <OptionToggle
        ariaLabel="Translation popup position"
        options={POSITION_ITEMS}
        value={translationPopupPosition}
        onChange={(value) => setTranslationPopupPosition(value as BadgePosition)}
      />
    </SettingRow>
  );
};
