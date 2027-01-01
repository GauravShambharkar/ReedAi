import { useState } from "react";
import {
  TbAlertTriangle,
  TbCheck,
  TbDatabase,
  TbDownload,
  TbFolder,
  TbLoader2,
  TbRefresh,
} from "react-icons/tb";
import { cn } from "../../../../utils/cn.util";
import { useModelSetting } from "../../hooks/setup/useModelSetting.hook";
import type { ModelStatus } from "../../types/setup.type";
import { formatBytes } from "../../utils/setup/setup.util";
import { SettingRow } from "../settingRow/SettingRow";

const ACTION_BUTTON_CLASS =
  "inline-flex h-9 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.05] px-3 text-xs font-medium text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.09] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-[0.98] disabled:cursor-default disabled:opacity-60 disabled:active:scale-100";

export const ModelSetting = () => {
  const {
    modelStatus,
    isStarting,
    isCancelling,
    isChangingPath,
    download,
    cancel,
    openFolder,
    chooseFolder,
  } = useModelSetting();

  const showByteCounter =
    modelStatus.state === "downloading" && modelStatus.stage === "model";

  const renderContent = () => {
    if (isStarting) {
      return (
        <button type="button" disabled className={ACTION_BUTTON_CLASS}>
          <TbLoader2 size={14} className="animate-spin" />
          Starting…
        </button>
      );
    }

    if (modelStatus.state === "downloading") {
      return (
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center justify-between gap-2 text-xs tabular-nums">
            <span
              title={modelStatus.stageLabel || undefined}
              className="min-w-0 flex-1 truncate font-medium text-zinc-200"
            >
              {modelStatus.stageLabel || "Installing Kokoro…"}
            </span>
            <span className="shrink-0 text-zinc-500">
              {modelStatus.progress}%
            </span>
          </div>
          <div
            role="progressbar"
            aria-label={modelStatus.stageLabel || "Kokoro installation progress"}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={modelStatus.progress}
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
          >
            <div
              className="h-full rounded-full bg-white/85 transition-[width] duration-150"
              style={{ width: `${Math.max(2, modelStatus.progress)}%` }}
            />
          </div>
          <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-zinc-500">
            <span>
              {showByteCounter
                ? `${formatBytes(modelStatus.downloadedBytes)} / ${formatBytes(modelStatus.totalBytes)}`
                : modelStatus.stage === "dependencies"
                  ? "Installing PyTorch & Kokoro packages"
                  : modelStatus.stage === "python"
                    ? "Python 3.12 runtime"
                    : modelStatus.stage === "engine"
                      ? "Kokoro-FastAPI engine"
                      : modelStatus.stage === "verify"
                        ? "Verifying files"
                        : ""}
            </span>
            <button
              type="button"
              onClick={() => void cancel()}
              disabled={isCancelling}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-medium text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none disabled:cursor-default disabled:opacity-60"
            >
              {isCancelling ? (
                <>
                  <TbLoader2 size={12} className="animate-spin" />
                  Cancelling…
                </>
              ) : (
                "Cancel"
              )}
            </button>
          </div>
        </div>
      );
    }

    if (modelStatus.state === "starting") {
      return (
        <div className="flex w-full flex-col gap-2">
          <div className="flex items-center justify-end gap-2 text-xs font-medium text-zinc-200">
            <TbLoader2 size={14} className="animate-spin text-zinc-300" />
            <span className="truncate">
              {modelStatus.stageLabel || "Starting Kokoro engine…"}
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Starting Kokoro engine"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={modelStatus.progress}
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]"
          >
            <div className="h-full w-full animate-pulse rounded-full bg-emerald-400/70" />
          </div>
        </div>
      );
    }

    if (modelStatus.state === "ready") {
      return (
        <div className="flex flex-col items-end gap-1">
          <div
            title={modelStatus.modelPath}
            className="flex items-center justify-end gap-2 text-xs font-medium text-emerald-400"
          >
            <TbCheck size={15} />
            Ready
          </div>
          <span className="text-[11px] text-zinc-500">
            Kokoro engine is running locally
          </span>
        </div>
      );
    }

    if (modelStatus.state === "error") {
      return (
        <div className="flex w-full flex-col items-stretch gap-2">
          <p className="flex items-start justify-end gap-1.5 text-right text-[11px] leading-snug text-red-400">
            <TbAlertTriangle size={13} className="mt-0.5 shrink-0" />
            <span>{modelStatus.error ?? "Kokoro setup failed."}</span>
          </p>
          <button
            type="button"
            onClick={() => void download()}
            disabled={isCancelling}
            className={ACTION_BUTTON_CLASS}
          >
            {isCancelling ? (
              <>
                <TbLoader2 size={14} className="animate-spin" />
                Cancelling…
              </>
            ) : (
              <>
                <TbRefresh size={14} />
                Retry
              </>
            )}
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => void download()}
        disabled={isCancelling}
        className={ACTION_BUTTON_CLASS}
      >
        {isCancelling ? (
          <>
            <TbLoader2 size={14} className="animate-spin" />
            Cancelling…
          </>
        ) : (
          <>
            <TbDownload size={14} />
            Download Kokoro
          </>
        )}
      </button>
    );
  };

  return (
    <SettingRow
      label="Kokoro engine"
      description="Local Kokoro-82M ONNX (q8) engine. Downloaded once into your ReedAi folder and started automatically."
    >
      <div className="flex min-h-[54px] w-full flex-col justify-center gap-1.5 sm:w-[248px]">
        {renderContent()}
        <ModelLocation
          status={modelStatus}
          isChangingPath={isChangingPath}
          onOpenFolder={openFolder}
          onChooseFolder={chooseFolder}
        />
      </div>
    </SettingRow>
  );
};

interface ModelLocationProps {
  status: ModelStatus;
  isChangingPath: boolean;
  onOpenFolder: () => Promise<string | null>;
  onChooseFolder: () => Promise<string | null>;
}

const ModelLocation = ({
  status,
  isChangingPath,
  onOpenFolder,
  onChooseFolder,
}: ModelLocationProps) => {
  const location = status.installPath || status.modelPath;
  const [folderError, setFolderError] = useState<string | null>(null);
  const canChange = status.state !== "downloading" && !isChangingPath;

  if (!location) return null;

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex max-w-full items-center gap-1.5">
        <span
          title={location}
          className="truncate text-[10px] leading-tight text-zinc-500"
        >
          {location}
        </span>
        {typeof status.freeBytes === "number" ? (
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1 text-[10px] leading-tight tabular-nums",
              status.lowSpaceWarning ? "text-amber-400" : "text-zinc-500"
            )}
          >
            {status.lowSpaceWarning ? (
              <TbAlertTriangle size={11} aria-hidden="true" />
            ) : (
              <TbDatabase size={11} aria-hidden="true" />
            )}
            {status.freeBytes >= 1000 * 1024 * 1024
              ? `${(status.freeBytes / (1024 * 1024 * 1024)).toFixed(1)} GB free`
              : `${Math.round(status.freeBytes / (1024 * 1024))} MB free`}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => {
            setFolderError(null);
            void onChooseFolder().then((error) => setFolderError(error));
          }}
          disabled={!canChange}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border-0 bg-transparent p-0.5 text-[10px] font-medium text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none disabled:cursor-default disabled:opacity-50"
          )}
        >
          {isChangingPath ? "Moving…" : "Change"}
        </button>
        <button
          type="button"
          aria-label="Open Kokoro folder"
          title="Open Kokoro folder"
          onClick={() => {
            setFolderError(null);
            void onOpenFolder().then((error) => setFolderError(error));
          }}
          className={cn(
            "inline-flex shrink-0 cursor-pointer items-center gap-1 rounded border-0 bg-transparent p-0.5 text-[10px] font-medium text-zinc-400 transition-colors duration-150 hover:text-white focus-visible:text-white focus-visible:outline-none"
          )}
        >
          <TbFolder size={12} />
        </button>
      </div>
      {status.lowSpaceWarning ? (
        <p className="text-right text-[10px] leading-snug text-amber-400">
          {status.lowSpaceWarning}
        </p>
      ) : null}
      {folderError ? (
        <p className="text-right text-[10px] text-red-400">{folderError}</p>
      ) : null}
    </div>
  );
};
