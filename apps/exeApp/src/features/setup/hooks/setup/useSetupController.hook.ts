import { play } from "@anaarsonist/ruido";
import { useEffect } from "react";
import { useSetupStore } from "../../store/setup.store";

/**
 * Hydrates setup state from the main process and keeps settings/model status
 * synchronized via IPC events. The main process owns persistence.
 */
export const useSetupController = (): void => {
  useEffect(() => {
    const bridge = window.reedAiApp;

    if (!bridge) {
      useSetupStore.getState().setHydrated(true);
      return;
    }

    let isActive = true;

    Promise.all([bridge.getSettings(), bridge.getModelStatus()])
      .then(([settings, modelStatus]) => {
        if (!isActive) return;
        useSetupStore.setState({ settings, modelStatus, hydrated: true });
      })
      .catch(() => {
        if (isActive) useSetupStore.getState().setHydrated(true);
      });

    const unsubscribeSettings = bridge.onSettingsChanged((settings) => {
      useSetupStore.getState().applySettings(settings);
    });

    const unsubscribeModel = bridge.onModelStatus((status) => {
      const prevState = useSetupStore.getState().modelStatus.state;
      useSetupStore.getState().applyModelStatus(status);
      if (prevState !== "ready" && status.state === "ready") {
        void play("success");
      } else if (prevState !== "error" && status.state === "error") {
        void play("error");
      }
    });

    return () => {
      isActive = false;
      unsubscribeSettings();
      unsubscribeModel();
    };
  }, []);
};
