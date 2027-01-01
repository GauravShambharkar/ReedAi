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
      className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-[11px] border border-zinc-400/25 bg-[linear-gradient(180deg,#484850_0%,#323238_52%,#25252a_100%)] p-[3px] shadow-[0_4px_10px_rgba(0,0,0,0.55),0_1px_0_rgba(12,12,15,0.9),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:translate-y-[1px]"
    >
      <span className="flex h-full w-full items-center justify-center rounded-[8px] bg-[linear-gradient(180deg,#28282d_0%,#1c1c20_100%)] text-zinc-100 shadow-[inset_0_2px_4px_rgba(0,0,0,0.5),inset_0_-1px_0_rgba(255,255,255,0.08)]">
        {isEnabled ? (
          <VolumeIcon className="h-3.5 w-3.5" />
        ) : (
          <VolumeOffIcon className="h-3.5 w-3.5" />
        )}
      </span>
    </button>
  );
};
