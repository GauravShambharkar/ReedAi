import {
  HISTORY_LIMIT_OPTIONS,
} from "../../../history/data/history.data";
import { useHistoryStore } from "../../../history/store/history.store";
import { useSetupPreference } from "../../hooks/setup/useSetupPreference.hook";
import { OptionToggle, type OptionToggleItem } from "../optionToggle/OptionToggle";
import { SettingRow } from "../settingRow/SettingRow";

const HISTORY_LIMIT_ITEMS: ReadonlyArray<OptionToggleItem> =
  HISTORY_LIMIT_OPTIONS.map((option) => ({
    value: String(option.value),
    label: option.label,
  }));

export const HistoryLimitSetting = () => {
  const { historyLimit, setHistoryLimit } = useSetupPreference();
  const entryCount = useHistoryStore((state) => state.result.entries.length);

  const handleChange = (value: string): void => {
    const nextLimit = Number(value);
    if (!Number.isFinite(nextLimit)) return;

    if (nextLimit === 0 && entryCount > 0) {
      const confirmed = window.confirm(
        `This turns history off and deletes ${entryCount} saved ${entryCount === 1 ? "item" : "items"}. Continue?`
      );
      if (!confirmed) return;
    }
    setHistoryLimit(nextLimit);
  };

  return (
    <SettingRow
      label="History"
      description="Audios are saved locally on this device. Lowering the limit trims the oldest entries right away; Off deletes stored audio and never records new speech."
    >
      <OptionToggle
        ariaLabel="History limit"
        options={HISTORY_LIMIT_ITEMS}
        value={String(historyLimit)}
        onChange={handleChange}
      />
    </SettingRow>
  );
};
