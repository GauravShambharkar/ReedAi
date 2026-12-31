import { play } from "@anaarsonist/ruido";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  acceleratorToKeycaps,
  buildAccelerator,
  getHeldModifierLabels,
} from "../../utils/shortcut/shortcut.util";

const DEFAULT_ACCELERATOR = "Control+Alt+S";
const SAVE_DELAY_MS = 220;

export const useShortcutDemo = () => {
  const [recordedKeycaps, setRecordedKeycaps] = useState<string[]>(() =>
    acceleratorToKeycaps(DEFAULT_ACCELERATOR)
  );
  const [isRecording, setIsRecording] = useState(false);
  const [liveModifiers, setLiveModifiers] = useState<string[]>([]);
  const [pendingKeycaps, setPendingKeycaps] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const isLocked = pendingKeycaps !== null;

  useEffect(
    () => () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    []
  );

  const resetLiveState = useCallback(() => {
    setLiveModifiers([]);
    setPendingKeycaps(null);
  }, []);

  const startRecording = useCallback(() => {
    if (isRecording || isLocked) return;
    void play("tap");
    setError(null);
    resetLiveState();
    setIsRecording(true);
  }, [isLocked, isRecording, resetLiveState]);

  const clearShortcut = useCallback(() => {
    if (isRecording || isLocked) return;
    void play("close");
    setError(null);
    resetLiveState();
    setRecordedKeycaps([]);
  }, [isLocked, isRecording, resetLiveState]);

  useEffect(() => {
    if (!isRecording) return;

    const cancelRecording = (): void => {
      resetLiveState();
      setError(null);
      setIsRecording(false);
    };

    const handleKeyDown = (event: KeyboardEvent): void => {
      event.preventDefault();
      event.stopPropagation();

      if (event.repeat) return;

      void play("tap");
      const modifiers = getHeldModifierLabels({
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
      });

      if (event.key === "Escape") {
        cancelRecording();
        return;
      }

      setLiveModifiers(modifiers);

      const result = buildAccelerator({
        code: event.code,
        key: event.key,
        ctrlKey: event.ctrlKey,
        altKey: event.altKey,
        shiftKey: event.shiftKey,
        metaKey: event.metaKey,
      });

      if (result.isModifierOnly) return;

      if (!result.accelerator) {
        if (result.error) {
          void play("error");
          setError(result.error);
        }
        return;
      }

      const lockedKeycaps = acceleratorToKeycaps(result.accelerator);
      setPendingKeycaps(lockedKeycaps);
      setLiveModifiers([]);
      setIsRecording(false);

      timeoutRef.current = window.setTimeout(() => {
        setRecordedKeycaps(lockedKeycaps);
        setPendingKeycaps(null);
        setError(null);
        void play("success");
        timeoutRef.current = null;
      }, SAVE_DELAY_MS);
    };

    const handleKeyUp = (event: KeyboardEvent): void => {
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

    const handleBlur = (): void => cancelRecording();

    window.addEventListener("keydown", handleKeyDown, true);
    window.addEventListener("keyup", handleKeyUp, true);
    window.addEventListener("blur", handleBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
      window.removeEventListener("keyup", handleKeyUp, true);
      window.removeEventListener("blur", handleBlur);
    };
  }, [isRecording, resetLiveState]);

  return {
    recordedKeycaps,
    isRecording,
    isLocked,
    liveModifiers,
    pendingKeycaps,
    error,
    startRecording,
    clearShortcut,
  };
};
