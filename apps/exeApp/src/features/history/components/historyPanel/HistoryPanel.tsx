import { useState } from "react";
import {
  TbChevronDown,
  TbHistory,
  TbLoader2,
  TbPlayerPlayFilled,
  TbTrash,
} from "react-icons/tb";
import { getVoiceDefinition } from "../../../../shared/ttsProtocol";
import { cn } from "../../../../utils/cn.util";
import {
  formatBytes,
  formatRelativeTime,
  formatTimestamp,
} from "../../../setup/utils/setup/setup.util";
import { HISTORY_PREVIEW_MAX_CHARS } from "../../data/history.data";
import { useHistoryController } from "../../hooks/history/useHistoryController.hook";
import type { HistoryEntry } from "../../types/history.type";

const getExcerpt = (text: string): string => {
  if (text.length <= HISTORY_PREVIEW_MAX_CHARS) return text;
  return `${text.slice(0, HISTORY_PREVIEW_MAX_CHARS).trimEnd()}…`;
};

const getVoiceLabel = (voiceId: string): string => {
  const definition = getVoiceDefinition(voiceId);
  if (!definition) return voiceId;
  return `${definition.name} (${definition.language})`;
};

/**
 * Collapsible preview of locally stored speech audios at the bottom of the
 * setup page. Playback reuses the floating badge player.
 */
export const HistoryPanel = () => {
  const {
    result,
    hydrated,
    error,
    pendingPlayId,
    play,
    remove,
    clear,
  } = useHistoryController();
  const [isOpen, setIsOpen] = useState(false);

  const isOff = result.limit <= 0;
  const entryCount = result.entries.length;
  const summary = isOff
    ? "Off - nothing is saved"
    : entryCount === 0
      ? "No saved audio yet"
      : `${entryCount} of ${result.limit} saved${result.totalBytes > 0 ? ` \u00b7 ${formatBytes(result.totalBytes)}` : ""}`;

  const renderBody = () => {
    if (!hydrated) {
      return (
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <TbLoader2 size={13} className="animate-spin" />
          Loading history…
        </div>
      );
    }

    if (isOff) {
      return (
        <p className="text-xs leading-relaxed text-zinc-500">
          History is off. Nothing is written to disk and any previously stored
          audio has been deleted. New speech still plays in the floating badge.
        </p>
      );
    }

    if (entryCount === 0) {
      return (
        <p className="text-xs leading-relaxed text-zinc-500">
          No saved speech yet. Select text anywhere and press your shortcut —
          each utterance appears here and can be replayed in the floating
          badge.
        </p>
      );
    }

    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] text-zinc-500">
            Stored locally on this device
          </span>
          <button
            type="button"
            onClick={() => void clear()}
            className="inline-flex cursor-pointer items-center gap-1.5 border-0 bg-transparent p-0 text-[11px] font-medium text-zinc-400 transition-colors duration-150 hover:text-red-300 focus-visible:text-red-300 focus-visible:outline-none"
          >
            Clear all
          </button>
        </div>
        <ul className="flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-0.5">
          {result.entries.map((entry) => (
            <HistoryRow
              key={entry.id}
              entry={entry}
              isPending={pendingPlayId === entry.id}
              onPlay={() => void play(entry.id)}
              onRemove={() => void remove(entry.id)}
            />
          ))}
        </ul>
      </div>
    );
  };

  return (
    <section
      aria-label="Speech history"
      className="mt-4 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111113]/80"
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full cursor-pointer items-center justify-between gap-3 border-0 bg-transparent px-5 py-4 text-left transition-colors duration-150 hover:bg-white/[0.02] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-inset focus-visible:ring-white/25"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <TbHistory size={16} className="shrink-0 text-zinc-400" />
          <div className="min-w-0">
            <p className="text-sm font-medium text-zinc-100">History</p>
            <p className="mt-0.5 truncate text-xs text-zinc-500">{summary}</p>
          </div>
        </div>
        <TbChevronDown
          size={16}
          aria-hidden="true"
          className={cn(
            "shrink-0 text-zinc-500 transition-transform duration-200",
            isOpen && "rotate-180"
          )}
        />
      </button>

      {isOpen ? (
        <div className="border-t border-white/[0.06] px-5 py-4">
          {renderBody()}
          {error ? (
            <p role="alert" className="mt-2 text-[11px] text-red-400">
              {error}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};

interface HistoryRowProps {
  entry: HistoryEntry;
  isPending: boolean;
  onPlay: () => void;
  onRemove: () => void;
}

const HistoryRow = ({ entry, isPending, onPlay, onRemove }: HistoryRowProps) => {
  return (
    <li className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5">
      <button
        type="button"
        aria-label="Play from history"
        title="Play in floating badge"
        onClick={onPlay}
        disabled={isPending}
        className="mt-0.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.06] p-0 text-zinc-100 transition-[background-color,transform] duration-150 hover:bg-white/[0.12] focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:outline-none active:scale-95 disabled:cursor-default disabled:opacity-60"
      >
        {isPending ? (
          <TbLoader2 size={12} className="animate-spin" />
        ) : (
          <TbPlayerPlayFilled size={11} />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 text-xs leading-relaxed break-words text-zinc-200">
          {getExcerpt(entry.text)}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-[10px] text-zinc-500">
          <span>{formatRelativeTime(entry.createdAt)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatTimestamp(entry.durationMs)}</span>
          <span aria-hidden="true">·</span>
          <span>{getVoiceLabel(entry.voice)}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatBytes(entry.sizeBytes)}</span>
        </p>
      </div>

      <button
        type="button"
        aria-label="Delete history entry"
        title="Delete"
        onClick={onRemove}
        className="mt-0.5 inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 text-zinc-500 transition-colors duration-150 hover:bg-red-500/10 hover:text-red-300 focus-visible:text-red-300 focus-visible:outline-none"
      >
        <TbTrash size={13} />
      </button>
    </li>
  );
};
