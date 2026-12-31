import { play, setEnabled, unlock } from "@anaarsonist/ruido";

const SOUND_STORAGE_KEY = "reedai-landing-sound";

export const restoreSoundPreference = (): boolean => {
  if (typeof window === "undefined") return true;
  const enabled = window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  setEnabled(enabled);
  return enabled;
};

export const setSoundPreference = async (enabled: boolean): Promise<void> => {
  window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off");
  setEnabled(enabled);
  if (!enabled) return;
  await unlock();
  play("toggle");
};
