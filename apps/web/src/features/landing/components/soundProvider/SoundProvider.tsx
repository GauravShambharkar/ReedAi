"use client";

import { useEffect } from "react";
import { useBind, useTheme } from "@anaarsonist/ruido/react";
import { acrylic } from "../../utils/sound/acrylic";
import { restoreSoundPreference } from "../../utils/sound/soundPreference.util";

/**
 * Binds ruido's document listeners once and applies the same acrylic sound
 * theme used by the ReedAi desktop app.
 */
export const SoundProvider = () => {
  useBind();
  useTheme(acrylic);

  useEffect(() => {
    restoreSoundPreference();
  }, []);

  return null;
};
