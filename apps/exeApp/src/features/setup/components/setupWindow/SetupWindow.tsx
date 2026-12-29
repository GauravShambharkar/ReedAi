import { HistoryPanel } from "../../../history/components/historyPanel/HistoryPanel";
import { useSetupController } from "../../hooks/setup/useSetupController.hook";
import { useSetupStore } from "../../store/setup.store";
import { SetupHero } from "../setupHero/SetupHero";
import { SetupPanel } from "../setupPanel/SetupPanel";
import { SetupSkeleton } from "../setupSkeleton/SetupSkeleton";

export const SetupWindow = () => {
  useSetupController();
  const hydrated = useSetupStore((state) => state.hydrated);

  return (
    <main className="flex min-h-screen w-full justify-center bg-[#09090b] px-6 py-10 text-white">
      {hydrated ? (
        <div className="h-fit w-full max-w-[600px]">
          <SetupHero />
          <SetupPanel />
          <HistoryPanel />
        </div>
      ) : (
        <SetupSkeleton />
      )}
    </main>
  );
};
