import { BadgePositionSetting } from "../badgePositionSetting/BadgePositionSetting";
import { HistoryLimitSetting } from "../historyLimitSetting/HistoryLimitSetting";
import { ModelSetting } from "../modelSetting/ModelSetting";
import { ShortcutSetting } from "../shortcutSetting/ShortcutSetting";
import { SpeechSpeedSetting } from "../speechSpeedSetting/SpeechSpeedSetting";
import { StartupModeSetting } from "../startupModeSetting/StartupModeSetting";
import { TimerDisplaySetting } from "../timerDisplaySetting/TimerDisplaySetting";
import { VoiceSetting } from "../voiceSetting/VoiceSetting";

export const SetupPanel = () => {
  return (
    <section
      aria-label="Setup"
      className="mt-8 divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80"
    >
      <ShortcutSetting />
      <ShortcutSetting
        slot="skipBack"
        label="Skip back (-5s)"
        description="Global shortcut to rewind 5 seconds while the floating badge is open."
      />
      <ShortcutSetting
        slot="skipForward"
        label="Skip forward (+5s)"
        description="Global shortcut to skip forward 5 seconds while the floating badge is open."
      />
      <ModelSetting />
      <VoiceSetting />
      <SpeechSpeedSetting />
      <TimerDisplaySetting />
      <BadgePositionSetting />
      <HistoryLimitSetting />
      <StartupModeSetting />
    </section>
  );
};
