import { app } from "electron";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  normalizeHistoryLimit,
} from "../../features/history/data/history.data";
import type {
  HistoryEntry,
  HistoryListResult,
} from "../../features/history/types/history.type";
import { getSettings } from "../settings/settings.service";

const INDEX_FILE = "history.json";
const AUDIO_DIR = "audio";
const INDEX_VERSION = 1;

type HistoryListener = (result: HistoryListResult) => void;

interface HistoryIndex {
  version: number;
  entries: HistoryEntry[];
}

const listeners = new Set<HistoryListener>();
let initialized = false;
let entries: HistoryEntry[] = [];
let entriesLoaded = false;

const getHistoryDir = (): string =>
  path.join(app.getPath("userData"), "history");

const getIndexPath = (): string => path.join(getHistoryDir(), INDEX_FILE);

const getAudioDir = (): string => path.join(getHistoryDir(), AUDIO_DIR);

const getLimit = (): number => normalizeHistoryLimit(getSettings().historyLimit);

const getTotalBytes = (list: HistoryEntry[]): number =>
  list.reduce((total, entry) => total + (Number.isFinite(entry.sizeBytes) ? entry.sizeBytes : 0), 0);

const cloneEntry = (entry: HistoryEntry): HistoryEntry => ({ ...entry });

const buildListResult = (): HistoryListResult => ({
  entries: entries.map(cloneEntry),
  limit: getLimit(),
  totalBytes: getTotalBytes(entries),
  historyDir: getHistoryDir(),
});

const notifyChanged = (): void => {
  const result = buildListResult();
  for (const listener of listeners) {
    listener(result);
  }
};

export const subscribeHistoryChanges = (
  listener: HistoryListener
): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const removeDirectoryIfEmpty = (dir: string): void => {
  try {
    if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
  } catch {
    // Directory is missing or not empty.
  }
};

const purgeHistoryStorage = (): void => {
  const historyDir = getHistoryDir();
  const audioDir = getAudioDir();
  try {
    fs.rmSync(getIndexPath(), { force: true });
    fs.rmSync(`${getIndexPath()}.tmp`, { force: true });
  } catch {
    // Ignore index cleanup errors.
  }
  try {
    if (fs.existsSync(audioDir)) {
      for (const name of fs.readdirSync(audioDir)) {
        fs.rmSync(path.join(audioDir, name), { force: true });
      }
    }
  } catch {
    // Ignore audio cleanup errors.
  }
  removeDirectoryIfEmpty(audioDir);
  removeDirectoryIfEmpty(historyDir);
  entries = [];
  entriesLoaded = true;
};

const writeIndex = (): void => {
  const historyDir = getHistoryDir();
  fs.mkdirSync(historyDir, { recursive: true });
  const indexPath = getIndexPath();
  const tempPath = `${indexPath}.tmp`;
  const payload: HistoryIndex = {
    version: INDEX_VERSION,
    entries,
  };
  fs.writeFileSync(tempPath, JSON.stringify(payload, null, 2), "utf8");
  fs.renameSync(tempPath, indexPath);
};

const isHistoryEntry = (value: unknown): value is HistoryEntry => {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as Record<string, unknown>;
  return (
    typeof entry.id === "string" &&
    entry.id.length > 0 &&
    typeof entry.text === "string" &&
    typeof entry.voice === "string" &&
    typeof entry.speed === "number" &&
    typeof entry.createdAt === "string" &&
    typeof entry.durationMs === "number" &&
    typeof entry.sampleRate === "number" &&
    typeof entry.audioFileName === "string" &&
    !entry.audioFileName.includes("/") &&
    !entry.audioFileName.includes("\\") &&
    !entry.audioFileName.includes("..") &&
    typeof entry.sizeBytes === "number" &&
    typeof entry.truncated === "boolean"
  );
};

const removeAudioFile = (audioFileName: string): void => {
  if (!audioFileName || audioFileName.includes("/") || audioFileName.includes("\\")) {
    return;
  }
  try {
    fs.rmSync(path.join(getAudioDir(), audioFileName), { force: true });
  } catch {
    // Ignore missing files.
  }
};

const trimToLimit = (): boolean => {
  const limit = getLimit();
  let changed = false;
  if (limit <= 0) {
    if (entries.length > 0 || fs.existsSync(getHistoryDir())) {
      purgeHistoryStorage();
    }
    return true;
  }

  while (entries.length > limit) {
    const removed = entries.pop();
    if (removed) removeAudioFile(removed.audioFileName);
    changed = true;
  }
  return changed;
};

const pruneAndCleanAudio = (): boolean => {
  const audioDir = getAudioDir();
  const referenced = new Set(entries.map((entry) => entry.audioFileName));
  let changed = false;

  const validEntries: HistoryEntry[] = [];
  for (const entry of entries) {
    if (fs.existsSync(path.join(audioDir, entry.audioFileName))) {
      validEntries.push(entry);
    } else {
      changed = true;
    }
  }
  entries = validEntries;

  if (fs.existsSync(audioDir)) {
    for (const fileName of fs.readdirSync(audioDir)) {
      const fullPath = path.join(audioDir, fileName);
      if (fileName.endsWith(".tmp")) {
        fs.rmSync(fullPath, { force: true });
        continue;
      }
      if (!referenced.has(fileName) || !entries.some((e) => e.audioFileName === fileName)) {
        fs.rmSync(fullPath, { force: true });
      }
    }
  }

  return trimToLimit() || changed;
};

const loadFromDisk = (): void => {
  const limit = getLimit();
  if (limit <= 0) {
    purgeHistoryStorage();
    return;
  }

  const indexPath = getIndexPath();
  if (!fs.existsSync(indexPath)) {
    entries = [];
    entriesLoaded = true;
    pruneAndCleanAudio();
    return;
  }

  try {
    const raw = JSON.parse(fs.readFileSync(indexPath, "utf8")) as {
      version?: unknown;
      entries?: unknown;
    };
    if (raw.version !== INDEX_VERSION || !Array.isArray(raw.entries)) {
      throw new Error("Unsupported history index.");
    }
    const parsed = raw.entries.filter(isHistoryEntry).map(cloneEntry);
    parsed.sort(
      (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
    );
    entries = parsed;
  } catch {
    // Preserve the corrupt index for diagnostics, then start clean and
    // remove orphan audio so no unsafely indexed data lingers.
    try {
      fs.renameSync(indexPath, `${indexPath}.corrupt-${Date.now()}`);
    } catch {
      // Ignore backup failures.
    }
    entries = [];
    try {
      const audioDir = getAudioDir();
      if (fs.existsSync(audioDir)) {
        for (const name of fs.readdirSync(audioDir)) {
          fs.rmSync(path.join(audioDir, name), { force: true });
        }
      }
    } catch {
      // Ignore audio cleanup errors.
    }
  }

  entriesLoaded = true;
  const changed = pruneAndCleanAudio();
  if (changed) {
    try {
      writeIndex();
    } catch {
      // Best-effort index compaction.
    }
  }
};

const ensureLoaded = (): void => {
  if (entriesLoaded) return;
  loadFromDisk();
};

export const initHistoryService = (): void => {
  if (initialized) return;
  initialized = true;
  entriesLoaded = false;
  ensureLoaded();
};

/**
 * Applies the current retention limit immediately. Switching to Off purges
 * the index and every audio file; lowering the limit drops the oldest entries.
 */
export const applyHistoryRetention = (): HistoryListResult => {
  const limit = getLimit();
  if (limit <= 0) {
    purgeHistoryStorage();
    notifyChanged();
    return buildListResult();
  }

  if (!entriesLoaded) {
    ensureLoaded();
  } else {
    const changed = trimToLimit();
    if (changed) {
      try {
        writeIndex();
      } catch {
        // Best-effort trim persistence.
      }
    }
  }
  notifyChanged();
  return buildListResult();
};

export const listHistory = (): HistoryListResult => {
  ensureLoaded();
  return buildListResult();
};

export interface SaveHistoryInput {
  text: string;
  voice: string;
  speed: number;
  durationMs: number;
  sampleRate: number;
  wavBytes: Uint8Array;
  truncated: boolean;
}

export const saveHistoryEntry = (
  input: SaveHistoryInput
): HistoryEntry | null => {
  const limit = getLimit();
  if (limit <= 0) return null;

  ensureLoaded();
  const audioDir = getAudioDir();
  fs.mkdirSync(audioDir, { recursive: true });

  const id = crypto.randomUUID();
  const audioFileName = `${id}.wav`;
  const destination = path.join(audioDir, audioFileName);
  const tempPath = `${destination}.tmp`;
  const createdAt = new Date().toISOString();
  const entry: HistoryEntry = {
    id,
    text: input.text,
    voice: input.voice,
    speed: input.speed,
    createdAt,
    durationMs: input.durationMs,
    sampleRate: input.sampleRate,
    audioFileName,
    sizeBytes: input.wavBytes.byteLength,
    truncated: input.truncated,
  };

  try {
    fs.writeFileSync(tempPath, input.wavBytes);
    fs.renameSync(tempPath, destination);
  } catch (error) {
    try {
      fs.rmSync(tempPath, { force: true });
      fs.rmSync(destination, { force: true });
    } catch {
      // Ignore cleanup errors.
    }
    throw error;
  }

  entries.unshift(entry);
  trimToLimit();
  try {
    writeIndex();
  } catch (error) {
    // Roll back the in-memory entry and its audio if the index cannot be saved.
    entries = entries.filter((item) => item.id !== id);
    removeAudioFile(audioFileName);
    throw error;
  }

  notifyChanged();
  return cloneEntry(entry);
};

export const deleteHistoryEntry = (id: string): HistoryListResult => {
  ensureLoaded();
  const index = entries.findIndex((entry) => entry.id === id);
  if (index >= 0) {
    const [removed] = entries.splice(index, 1);
    if (removed) removeAudioFile(removed.audioFileName);
    try {
      writeIndex();
    } catch {
      // In-memory state is still consistent; retry on next mutation.
    }
    removeDirectoryIfEmpty(getHistoryDir());
    notifyChanged();
  }
  return buildListResult();
};

export const clearHistory = (): HistoryListResult => {
  purgeHistoryStorage();
  notifyChanged();
  return buildListResult();
};

export const getHistoryAudio = (
  id: string
): { entry: HistoryEntry; wavBytes: Uint8Array } | null => {
  ensureLoaded();
  const entry = entries.find((item) => item.id === id);
  if (!entry) return null;
  try {
    const wavBytes = new Uint8Array(
      fs.readFileSync(path.join(getAudioDir(), entry.audioFileName))
    );
    return { entry: cloneEntry(entry), wavBytes };
  } catch {
    return null;
  }
};
