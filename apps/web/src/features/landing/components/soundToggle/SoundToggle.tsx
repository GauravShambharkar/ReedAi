"use client";

import { useEffect, useState } from "react";
import {
  restoreSoundPreference,
  setSoundPreference,
} from "../../utils/sound/soundPreference.util";
import { VolumeIcon, VolumeOffIcon } from "../landingIcons/LandingIcons";

export const SoundToggle = () => {
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    setIsEnabled(restoreSoundPreference());
  }, []);

  const handleToggle = async (): Promise<void> => {
    const next = !isEnabled;
    setIsEnabled(next);
    await setSoundPreference(next);
  };

  return (
    <button
      type="button"
      aria-label={isEnabled ? "Mute interface sounds" : "Enable interface sounds"}
      aria-pressed={isEnabled}
      title={isEnabled ? "Interface sounds on" : "Interface sounds off"}
      onClick={() => void handleToggle()}
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] border border-white/15 bg-[linear-gradient(180deg,#2a2a2f_0%,#1b1b1f_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.14)] transition-transform focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:translate-y-[1px]"
    >
      <span className="flex h-full w-full items-center justify-center rounded-[8px] bg-[linear-gradient(180deg,#222226_0%,#161619_100%)] text-zinc-200">
        {isEnabled ? (
          <VolumeIcon className="h-3.5 w-3.5" />
        ) : (
          <VolumeOffIcon className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
};
