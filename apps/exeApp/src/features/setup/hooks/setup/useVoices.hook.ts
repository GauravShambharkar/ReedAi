import { useCallback, useEffect, useState } from "react";
import { useSetupStore } from "../../store/setup.store";
import type { VoiceOption } from "../../types/setup.type";

/**
 * Loads the voices provided by the local Kokoro runtime and plays short
 * previews through the floating badge.
 */
export const useVoices = () => {
  const voice = useSetupStore((state) => state.settings.voice);
  const modelState = useSetupStore((state) => state.modelStatus.state);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewError, setPreviewError] = useState<string | null>(null);

  useEffect(() => {
    const bridge = window.reedAiApp;
    if (!bridge) return;
    let isActive = true;

    bridge
      .getVoices()
      .then((list) => {
        if (isActive) setVoices(list);
      })
      .catch(() => {
        // Keep the list empty when voices cannot be loaded.
      });

    return () => {
      isActive = false;
    };
  }, [modelState]);

  const isModelReady = modelState === "ready";

  const preview = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge || !isModelReady || isPreviewing) return;

    setIsPreviewing(true);
    setPreviewError(null);
    try {
      const result = await bridge.previewVoice(voice);
      if (!result.ok) {
        setPreviewError(result.error ?? "Couldn't preview this voice.");
      }
    } catch {
      setPreviewError("Couldn't preview this voice.");
    } finally {
      setIsPreviewing(false);
    }
  }, [voice, isModelReady, isPreviewing]);

  return {
    voice,
    voices,
    isModelReady,
    isPreviewing,
    previewError,
    preview,
    clearPreviewError: () => setPreviewError(null),
  };
};
