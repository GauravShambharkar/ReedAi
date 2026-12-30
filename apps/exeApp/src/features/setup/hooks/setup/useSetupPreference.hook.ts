import { useCallback } from "react";
import { useSetupStore } from "../../store/setup.store";
import type {
  BadgePosition,
  SetupPreferencePatch,
  StartupMode,
  TimerDisplayMode,
} from "../../types/setup.type";

export const useSetupPreference = () => {
  const timerDisplay = useSetupStore((state) => state.settings.timerDisplay);
  const badgePosition = useSetupStore((state) => state.settings.badgePosition);
  const voice = useSetupStore((state) => state.settings.voice);
  const speechSpeed = useSetupStore((state) => state.settings.speechSpeed);
  const historyLimit = useSetupStore((state) => state.settings.historyLimit);
  const startupMode = useSetupStore((state) => state.settings.startupMode);

  const updatePreference = useCallback(
    async (patch: SetupPreferencePatch): Promise<void> => {
      const bridge = window.reedAiApp;
      if (!bridge) return;

      const previous = useSetupStore.getState().settings;
      useSetupStore.getState().applySettings({ ...previous, ...patch });

      try {
        const next = await bridge.updatePreferences(patch);
        useSetupStore.getState().applySettings(next);
      } catch {
        useSetupStore.getState().applySettings(previous);
      }
    },
    []
  );

  const setTimerDisplay = useCallback(
    (value: TimerDisplayMode): void => {
      void updatePreference({ timerDisplay: value });
    },
    [updatePreference]
  );

  const setBadgePosition = useCallback(
    (value: BadgePosition): void => {
      void updatePreference({ badgePosition: value });
    },
    [updatePreference]
  );

  const setVoice = useCallback(
    (value: string): void => {
      void updatePreference({ voice: value });
    },
    [updatePreference]
  );

  const setSpeechSpeed = useCallback(
    (value: number): void => {
      void updatePreference({ speechSpeed: value });
    },
    [updatePreference]
  );

  const setHistoryLimit = useCallback(
    (value: number): void => {
      void updatePreference({ historyLimit: value });
    },
    [updatePreference]
  );

  const setStartupMode = useCallback(
    (value: StartupMode): void => {
      void updatePreference({ startupMode: value });
    },
    [updatePreference]
  );

  return {
    timerDisplay,
    badgePosition,
    voice,
    speechSpeed,
    historyLimit,
    startupMode,
    setTimerDisplay,
    setBadgePosition,
    setVoice,
    setSpeechSpeed,
    setHistoryLimit,
    setStartupMode,
  };
};
