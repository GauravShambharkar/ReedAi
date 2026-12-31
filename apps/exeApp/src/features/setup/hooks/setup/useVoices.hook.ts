import { play } from "@anaarsonist/ruido";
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
  const [previewingVoice, setPreviewingVoice] = useState<string | null>(null);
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

  const preview = useCallback(
    async (targetVoice?: string): Promise<void> => {
      const bridge = window.reedAiApp;
      const requestedVoice = targetVoice ?? voice;
      if (!bridge || !isModelReady || previewingVoice !== null) return;

      setPreviewingVoice(requestedVoice);
      setPreviewError(null);
      try {
        const result = await bridge.previewVoice(requestedVoice);
        if (!result.ok) {
          void play("error");
          setPreviewError(result.error ?? "Couldn't preview this voice.");
        }
      } catch {
        void play("error");
        setPreviewError("Couldn't preview this voice.");
      } finally {
        setPreviewingVoice(null);
      }
    },
    [voice, isModelReady, previewingVoice]
  );

  return {
    voice,
    voices,
    isModelReady,
    isPreviewing: previewingVoice !== null,
    previewingVoice,
    previewError,
    preview,
    clearPreviewError: () => setPreviewError(null),
  };
};
