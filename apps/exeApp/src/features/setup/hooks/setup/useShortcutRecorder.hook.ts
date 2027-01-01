import { play } from "@anaarsonist/ruido";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSetupStore } from "../../store/setup.store";
import type { SetupSettings, ShortcutSlot } from "../../types/setup.type";
import {
  acceleratorToKeycaps,
  buildAccelerator,
  getHeldModifierLabels,
} from "../../utils/setup/setup.util";

const SLOT_KEY: Record<
  ShortcutSlot,
  keyof Pick<
    SetupSettings,
    "shortcut" | "skipBackShortcut" | "skipForwardShortcut" | "translateShortcut"
  >
> = {
  speak: "shortcut",
  skipBack: "skipBackShortcut",
  skipForward: "skipForwardShortcut",
  translate: "translateShortcut",
};

export const useShortcutRecorder = (slot: ShortcutSlot = "speak") => {
  const shortcut = useSetupStore((state) => state.settings[SLOT_KEY[slot]]);
  const recordingSlot = useSetupStore((state) => state.recordingShortcutSlot);
  const isRecording = recordingSlot === slot;
  const isOtherRecording = recordingSlot !== null && recordingSlot !== slot;
  const error = useSetupStore((state) => state.shortcutErrors[slot] ?? null);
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
    useSetupStore.getState().setRecordingShortcutSlot(null);
    useSetupStore.getState().setShortcutError(slot, null);

    try {
      const settings = await bridge.cancelShortcutCapture(slot);
      useSetupStore.getState().applySettings(settings);
    } catch {
      // Keep the last known settings if cancellation fails.
    }
  }, [resetLiveState, slot]);

  const startRecording = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    resetLiveState();
    useSetupStore.getState().setShortcutError(slot, null);
    useSetupStore.getState().setRecordingShortcutSlot(slot);
    pendingRef.current = false;

    try {
      await bridge.beginShortcutCapture(slot);
    } catch {
      useSetupStore.getState().setRecordingShortcutSlot(null);
      useSetupStore
        .getState()
        .setShortcutError(slot, "Couldn't start shortcut recording.");
    }
  }, [resetLiveState, slot]);

  const clearShortcut = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    useSetupStore.getState().setShortcutError(slot, null);

    try {
      const result = await bridge.clearShortcut(slot);
      useSetupStore.getState().applySettings(result.settings);
      if (!result.ok) {
        useSetupStore.getState().setShortcutError(slot, result.error);
      }
    } catch {
      useSetupStore
        .getState()
        .setShortcutError(slot, "Couldn't clear the shortcut.");
    }
  }, [slot]);

  useEffect(() => {
    if (!isRecording) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopPropagation();

      if (event.repeat || pendingRef.current) return;

      void play("tap");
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
          void play("error");
          useSetupStore.getState().setShortcutError(slot, result.error);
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
        .setShortcut(result.accelerator, slot)
        .then((response) => {
          void play(response.ok ? "success" : "error");
          useSetupStore.getState().applySettings(response.settings);
          useSetupStore.getState().setShortcutError(slot, response.error);
          useSetupStore.getState().setRecordingShortcutSlot(null);
          resetLiveState();
        })
        .catch(() => {
          useSetupStore
            .getState()
            .setShortcutError(slot, "Couldn't save the shortcut.");
          useSetupStore.getState().setRecordingShortcutSlot(null);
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
  }, [isRecording, cancelRecording, resetLiveState, slot]);

  return {
    shortcut,
    shortcutKeycaps: acceleratorToKeycaps(shortcut),
    isRecording,
    isOtherRecording,
    liveModifiers,
    pendingKeycaps,
    isLocked: pendingKeycaps !== null,
    error,
    startRecording,
    clearShortcut,
  };
};
