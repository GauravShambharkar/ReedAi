import { useCallback, useEffect, useRef, useState } from "react";
import { useSetupStore } from "../../store/setup.store";
import {
  acceleratorToKeycaps,
  buildAccelerator,
  getHeldModifierLabels,
} from "../../utils/setup/setup.util";

export const useShortcutRecorder = () => {
  const shortcut = useSetupStore((state) => state.settings.shortcut);
  const isRecording = useSetupStore((state) => state.isRecordingShortcut);
  const error = useSetupStore((state) => state.shortcutError);
  const pendingRef = useRef(false);
  /** Modifier keycaps currently held down while recording. */
  const [liveModifiers, setLiveModifiers] = useState<string[]>([]);
  /** Combo keycaps locked in once the main key is pressed, until saved. */
  const [pendingKeycaps, setPendingKeycaps] = useState<string[] | null>(null);

  const resetLiveState = useCallback((): void => {
    setLiveModifiers([]);
    setPendingKeycaps(null);
  }, []);

  const cancelRecording = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    resetLiveState();
    useSetupStore.getState().setRecordingShortcut(false);
    useSetupStore.getState().setShortcutError(null);

    try {
      const settings = await bridge.cancelShortcutCapture();
      useSetupStore.getState().applySettings(settings);
    } catch {
      // Keep the last known settings if cancellation fails.
    }
  }, [resetLiveState]);

  const startRecording = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    resetLiveState();
    useSetupStore.getState().setShortcutError(null);
    useSetupStore.getState().setRecordingShortcut(true);
    pendingRef.current = false;

    try {
      await bridge.beginShortcutCapture();
    } catch {
      useSetupStore.getState().setRecordingShortcut(false);
      useSetupStore
        .getState()
        .setShortcutError("Couldn't start shortcut recording.");
    }
  }, [resetLiveState]);

  const clearShortcut = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    useSetupStore.getState().setShortcutError(null);

    try {
      const result = await bridge.clearShortcut();
      useSetupStore.getState().applySettings(result.settings);
      if (!result.ok) {
        useSetupStore.getState().setShortcutError(result.error);
      }
    } catch {
      useSetupStore
        .getState()
        .setShortcutError("Couldn't clear the shortcut.");
    }
  }, []);

  useEffect(() => {
    if (!isRecording) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopPropagation();

      if (event.repeat || pendingRef.current) return;

      const modifiers = getHeldModifierLabels(event);

      if (event.key === "Escape") {
        pendingRef.current = true;
        setLiveModifiers(modifiers);
        void cancelRecording().finally(() => {
          pendingRef.current = false;
        });
        return;
      }

      const result = buildAccelerator({
        code: event.code,
        key: event.key,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
      });

      // Show held modifiers live as the user builds the combination.
      setLiveModifiers(modifiers);

      if (result.isModifierOnly) return;

      if (!result.accelerator) {
        if (result.error) {
          useSetupStore.getState().setShortcutError(result.error);
        }
        return;
      }

      const bridge = window.reedAiApp;
      if (!bridge) return;

      pendingRef.current = true;
      const lockedKeycaps = acceleratorToKeycaps(result.accelerator);
      // Lock the pressed combination on screen while it is being saved.
      setPendingKeycaps(lockedKeycaps);
      setLiveModifiers([]);

      void bridge
        .setShortcut(result.accelerator)
        .then((response) => {
          useSetupStore.getState().applySettings(response.settings);
          useSetupStore.getState().setShortcutError(response.error);
          useSetupStore.getState().setRecordingShortcut(false);
          resetLiveState();
        })
        .catch(() => {
          useSetupStore
            .getState()
            .setShortcutError("Couldn't save the shortcut.");
          useSetupStore.getState().setRecordingShortcut(false);
          resetLiveState();
        })
        .finally(() => {
          pendingRef.current = false;
        });
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
      if (pendingRef.current) return;
      event.preventDefault();
      setLiveModifiers(
        getHeldModifierLabels({
          ctrlKey: event.ctrlKey,
          altKey: event.altKey,
          shiftKey: event.shiftKey,
          metaKey: event.metaKey,
        })
      );
    };

    const handleBlur = (): void => {
      void cancelRecording();
    };

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isRecording, cancelRecording, resetLiveState]);

  return {
    shortcut,
    shortcutKeycaps: acceleratorToKeycaps(shortcut),
    isRecording,
    liveModifiers,
    pendingKeycaps,
    isLocked: pendingKeycaps !== null,
    error,
    startRecording,
    clearShortcut,
  };
};
