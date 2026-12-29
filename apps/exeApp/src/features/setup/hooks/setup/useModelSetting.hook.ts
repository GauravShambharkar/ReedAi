import { useCallback, useState } from "react";
import { MIN_MUTATION_SPINNER_MS } from "../../data/setup.data";
import { useSetupStore } from "../../store/setup.store";

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });

export const useModelSetting = () => {
  const modelStatus = useSetupStore((state) => state.modelStatus);
  const isStarting = useSetupStore((state) => state.isStartingDownload);
  const isCancelling = useSetupStore((state) => state.isCancellingDownload);
  const [isChangingPath, setIsChangingPath] = useState(false);

  const download = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    const state = useSetupStore.getState();
    if (
      state.isStartingDownload ||
      state.modelStatus.state === "downloading" ||
      state.modelStatus.state === "ready" ||
      state.modelStatus.state === "starting"
    ) {
      return;
    }

    state.setStartingDownload(true);
    const startedAt = Date.now();

    try {
      const status = await bridge.startModelDownload();
      useSetupStore.getState().applyModelStatus(status);
      const remaining = Math.max(
        0,
        MIN_MUTATION_SPINNER_MS - (Date.now() - startedAt)
      );
      if (remaining > 0) await wait(remaining);
    } catch {
      const current = useSetupStore.getState().modelStatus;
      useSetupStore.getState().applyModelStatus({
        ...current,
        state: "error",
        error: "Couldn't start the Kokoro download.",
      });
    } finally {
      useSetupStore.getState().setStartingDownload(false);
    }
  }, []);

  const cancel = useCallback(async (): Promise<void> => {
    const bridge = window.reedAiApp;
    if (!bridge) return;

    const state = useSetupStore.getState();
    if (
      state.isCancellingDownload ||
      state.modelStatus.state !== "downloading"
    ) {
      return;
    }

    state.setCancellingDownload(true);
    const startedAt = Date.now();

    try {
      const status = await bridge.cancelModelDownload();
      useSetupStore.getState().applyModelStatus(status);
      const remaining = Math.max(
        0,
        MIN_MUTATION_SPINNER_MS - (Date.now() - startedAt)
      );
      if (remaining > 0) await wait(remaining);
    } catch {
      const current = useSetupStore.getState().modelStatus;
      useSetupStore.getState().applyModelStatus({
        ...current,
        state: "error",
        error: "Couldn't cancel the download.",
      });
    } finally {
      useSetupStore.getState().setCancellingDownload(false);
    }
  }, []);

  const openFolder = useCallback(async (): Promise<string | null> => {
    const bridge = window.reedAiApp;
    if (!bridge) return "Folder is unavailable.";
    try {
      const result = await bridge.openModelFolder();
      return result.ok ? null : (result.error ?? "Couldn't open the folder.");
    } catch {
      return "Couldn't open the folder.";
    }
  }, []);

  const chooseFolder = useCallback(async (): Promise<string | null> => {
    const bridge = window.reedAiApp;
    if (!bridge || isChangingPath) return null;

    setIsChangingPath(true);
    try {
      const result = await bridge.chooseKokoroPath();
      if (result.status) {
        useSetupStore.getState().applyModelStatus(result.status);
      }
      if (result.cancelled) return null;
      return result.ok
        ? null
        : (result.error ?? "Couldn't change the Kokoro folder.");
    } catch {
      return "Couldn't change the Kokoro folder.";
    } finally {
      setIsChangingPath(false);
    }
  }, [isChangingPath]);

  return {
    modelStatus,
    isStarting,
    isCancelling,
    isChangingPath,
    download,
    cancel,
    openFolder,
    chooseFolder,
  };
};
