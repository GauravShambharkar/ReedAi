export const DEFAULT_HISTORY_LIMIT = 50;
export const MAX_HISTORY_LIMIT = 500;

export const HISTORY_LIMIT_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
}> = [
  { value: 0, label: "Off" },
  { value: 25, label: "25" },
  { value: 50, label: "50" },
  { value: 100, label: "100" },
  { value: 250, label: "250" },
  { value: 500, label: "500" },
];

export const HISTORY_IPC_CHANNEL = {
  list: "history:list",
  play: "history:play",
  remove: "history:delete",
  clear: "history:clear",
  changed: "history:changed",
} as const;

export const HISTORY_PREVIEW_MAX_CHARS = 220;

export const normalizeHistoryLimit = (value: unknown): number => {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return DEFAULT_HISTORY_LIMIT;
  }
  const rounded = Math.round(value);
  if (rounded <= 0) return 0;
  return Math.min(MAX_HISTORY_LIMIT, rounded);
};
