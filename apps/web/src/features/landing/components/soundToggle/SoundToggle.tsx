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
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.05] text-zinc-300 transition-[background-color,color,transform] duration-150 hover:bg-white/[0.09] hover:text-zinc-100 focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.96]"
    >
      {isEnabled ? (
        <VolumeIcon className="h-4 w-4" />
      ) : (
        <VolumeOffIcon className="h-4 w-4" />
      )}
    </button>
  );
};
