import { useCallback, useEffect, useState } from "react";
import { useHistoryStore } from "../../store/history.store";

/**
 * Keeps the locally stored history list in sync with the main process and
 * exposes preview/delete/clear actions. Playback uses the floating badge.
 */
export const useHistoryController = () => {
  const result = useHistoryStore((state) => state.result);
  const hydrated = useHistoryStore((state) => state.hydrated);
  const error = useHistoryStore((state) => state.error);
  const [pendingPlayId, setPendingPlayId] = useState<string | null>(null);

  useEffect(() => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    let isActive = true;

    bridge
      .list()
      .then((history) => {
        if (isActive) useHistoryStore.getState().applyResult(history);
      })
      .catch(() => {
        if (isActive) useHistoryStore.getState().setHydrated(true);
      });

    const unsubscribe = bridge.onChanged((history) => {
      useHistoryStore.getState().applyResult(history);
    });

    return () => {
      isActive = false;
      unsubscribe();
    };
  }, []);

  const play = useCallback(async (id: string): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge || pendingPlayId) return;

    setPendingPlayId(id);
    useHistoryStore.getState().setError(null);
    try {
      const response = await bridge.play(id);
      if (!response.ok) {
        useHistoryStore
          .getState()
          .setError(response.error ?? "Couldn't play this audio.");
      }
    } catch {
      useHistoryStore.getState().setError("Couldn't play this audio.");
    } finally {
      setPendingPlayId(null);
    }
  }, [pendingPlayId]);

  const remove = useCallback(async (id: string): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;
    try {
      const next = await bridge.remove(id);
      useHistoryStore.getState().applyResult(next);
    } catch {
      useHistoryStore.getState().setError("Couldn't delete this entry.");
    }
  }, []);

  const clear = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;
    try {
      const next = await bridge.clear();
      useHistoryStore.getState().applyResult(next);
    } catch {
      useHistoryStore.getState().setError("Couldn't clear history.");
    }
  }, []);

  return {
    result,
    hydrated,
    error,
    pendingPlayId,
    play,
    remove,
    clear,
  };
};
