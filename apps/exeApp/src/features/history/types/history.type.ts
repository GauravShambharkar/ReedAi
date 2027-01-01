export interface HistoryEntry {
  id: string;
  text: string;
  voice: string;
  speed: number;
  createdAt: string;
  durationMs: number;
  sampleRate: number;
  audioFileName: string;
  sizeBytes: number;
  truncated: boolean;
  kind?: "tts" | "translation";
}

export interface HistoryListResult {
  entries: HistoryEntry[];
  limit: number;
  totalBytes: number;
  historyDir: string;
}

export interface HistoryPlayResult {
  ok: boolean;
  error: string | null;
}

export interface ReedAiHistoryBridge {
  list: () => Promise<HistoryListResult>;
  play: (id: string) => Promise<HistoryPlayResult>;
  remove: (id: string) => Promise<HistoryListResult>;
  clear: () => Promise<HistoryListResult>;
  onChanged: (listener: (result: HistoryListResult) => void) => () => void;
}
