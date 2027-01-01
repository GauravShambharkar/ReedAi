import {
  contextBridge,
  ipcRenderer,
  type IpcRendererEvent,
} from "electron";

export interface TranslationPopupSnapshot {
  visible: boolean;
  sourceLang: string;
  targetLang: string;
  translatedText: string;
  voiceSupported: boolean;
  error: string | null;
  isLoading?: boolean;
}

export interface ReedAiTranslationBridge {
  getSnapshot: () => Promise<TranslationPopupSnapshot>;
  onSnapshot: (
    listener: (snapshot: TranslationPopupSnapshot) => void
  ) => () => void;
  close: () => void;
  speak: (text: string, targetLang: string) => void;
  copy: (text: string) => void;
}

const translationBridge: ReedAiTranslationBridge = {
  getSnapshot: (): Promise<TranslationPopupSnapshot> =>
    ipcRenderer.invoke("translationPopup:getSnapshot"),

  onSnapshot: (
    listener: (snapshot: TranslationPopupSnapshot) => void
  ): (() => void) => {
    const handler = (
      _event: IpcRendererEvent,
      snapshot: TranslationPopupSnapshot
    ): void => {
      listener(snapshot);
    };
    ipcRenderer.on("translationPopup:snapshot", handler);
    return () => {
      ipcRenderer.removeListener("translationPopup:snapshot", handler);
    };
  },

  close: (): void => {
    ipcRenderer.send("translationPopup:close");
  },

  speak: (text: string, targetLang: string): void => {
    ipcRenderer.send("translationPopup:speak", { text, targetLang });
  },

  copy: (text: string): void => {
    ipcRenderer.send("translationPopup:copy", text);
  },
};

contextBridge.exposeInMainWorld("reedAiTranslation", translationBridge);
