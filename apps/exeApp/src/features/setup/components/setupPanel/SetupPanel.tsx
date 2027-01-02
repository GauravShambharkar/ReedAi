import { BadgePositionSetting } from "../badgePositionSetting/BadgePositionSetting";
import { HistoryLimitSetting } from "../historyLimitSetting/HistoryLimitSetting";
import { ModelSetting } from "../modelSetting/ModelSetting";
import { ShortcutSetting } from "../shortcutSetting/ShortcutSetting";
import { SpeechSpeedSetting } from "../speechSpeedSetting/SpeechSpeedSetting";
import { StartupModeSetting } from "../startupModeSetting/StartupModeSetting";
import { TimerDisplaySetting } from "../timerDisplaySetting/TimerDisplaySetting";
import { TranslationPositionSetting } from "../translationPositionSetting/TranslationPositionSetting";
import { TranslationSetting } from "../translationSetting/TranslationSetting";
import { TranslationOutputSetting } from "../translationOutputSetting/TranslationOutputSetting";
import { VoiceSetting } from "../voiceSetting/VoiceSetting";

export const SetupPanel = () => {
  return (
    <div className="mt-8 flex flex-col gap-7">
      <div>
        <h2 className="mb-2.5 text-[17px] font-semibold tracking-tight text-white">
          Read Aloud (TTS)
        </h2>
        <section
          aria-label="Read Aloud (TTS)"
          className="divide-y divide-white/[0.06] overflow-visible rounded-2xl border border-white/[0.08] bg-[#111113]/80"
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
        </section>
      </div>

      <div>
        <h2 className="mb-2.5 text-[17px] font-semibold tracking-tight text-white">
          Translation
        </h2>
        <section
          aria-label="Translation"
          className="divide-y divide-white/[0.06] overflow-visible rounded-2xl border border-white/[0.08] bg-[#111113]/80"
        >
          <ShortcutSetting
            slot="translate"
            label="Translate shortcut"
            description="Global shortcut to translate selected text offline and speak it."
          />
          <TranslationSetting />
          <TranslationOutputSetting />
        </section>
      </div>

      <div>
        <h2 className="mb-2.5 text-[17px] font-semibold tracking-tight text-white">
          Appearance &amp; Behavior
        </h2>
        <section
          aria-label="Appearance & Behavior"
          className="divide-y divide-white/[0.06] overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80"
        >
          <TimerDisplaySetting />
          <BadgePositionSetting />
          <TranslationPositionSetting />
          <HistoryLimitSetting />
          <StartupModeSetting />
        </section>
      </div>
    </div>
  );
};
