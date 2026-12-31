import { play } from "@anaarsonist/ruido";
import { useEffect } from "react";
import { usePlayerStore } from "../../store/player.store";
import { usePopupAudio } from "./usePopupAudio.hook";

/**
 * Wires the popup renderer to the main process bridge, drives real audio
 * playback (including live waveform bands), and handles keyboard shortcuts.
 */
export const usePlayerController = (): void => {
  usePopupAudio();

  useEffect(() => {
    const bridge = window.reedAiPopup;
    if (!bridge) return;

    let isActive = true;

    bridge
      .getSnapshot()
      .then((snapshot): void => {
        if (isActive) usePlayerStore.getState().applySnapshot(snapshot);
      })
      .catch((): void => {
        // Main process not reachable (e.g., standalone renderer preview).
      });

    bridge
      .getPreferences()
      .then((preferences): void => {
        if (isActive) usePlayerStore.getState().applyPreferences(preferences);
      })
      .catch((): void => {
        // Keep defaults when preferences cannot be loaded.
      });

    const unsubscribeSnapshot = bridge.onSnapshot((snapshot) => {
      usePlayerStore.getState().applySnapshot(snapshot);
    });

    const unsubscribePreferences = bridge.onPreferences((preferences) => {
      usePlayerStore.getState().applyPreferences(preferences);
    });

    const unsubscribeSkip = bridge.onSkip((deltaMs) => {
      usePlayerStore.getState().skipRelative(deltaMs);
    });

    return () => {
      isActive = false;
      unsubscribeSnapshot();
      unsubscribePreferences();
      unsubscribeSkip();
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        usePlayerStore.getState().requestClose();
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        usePlayerStore.getState().skipRelative(-5_000);
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        usePlayerStore.getState().skipRelative(5_000);
        return;
      }

      if (event.code !== "Space") return;

      const target = event.target as HTMLElement | null;
      if (target?.tagName === "BUTTON") return;

      event.preventDefault();
      usePlayerStore.getState().togglePlay();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const phase = usePlayerStore((state) => state.snapshot.phase);
  useEffect(() => {
    if (phase === "error" || phase === "modelMissing") {
      void play("error");
    }
  }, [phase]);
};
