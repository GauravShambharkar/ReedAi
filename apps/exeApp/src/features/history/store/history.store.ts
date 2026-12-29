import { create } from "zustand";
import { DEFAULT_HISTORY_LIMIT } from "../data/history.data";
import type { HistoryListResult } from "../types/history.type";

export const EMPTY_HISTORY_RESULT: HistoryListResult = {
  entries: [],
  limit: DEFAULT_HISTORY_LIMIT,
  totalBytes: 0,
  historyDir: "",
};

interface HistoryStoreState {
  hydrated: boolean;
  result: HistoryListResult;
  error: string | null;
  setHydrated: (hydrated: boolean) => void;
  applyResult: (result: HistoryListResult) => void;
  setError: (error: string | null) => void;
}

export const useHistoryStore = create<HistoryStoreState>((set) => ({
  hydrated: false,
  result: EMPTY_HISTORY_RESULT,
  error: null,

  setHydrated: (hydrated) => set({ hydrated }),

  applyResult: (result) => set({ result, hydrated: true }),

  setError: (error) => set({ error }),
}));
