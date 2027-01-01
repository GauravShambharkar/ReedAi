import { app } from "electron";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_SETUP_SETTINGS } from "../../features/setup/data/setup.data";
import type {
  BadgePosition,
  SetupPreferencePatch,
  SetupSettings,
  StartupMode,
  TimerDisplayMode,
} from "../../features/setup/types/setup.type";
import { normalizeHistoryLimit } from "../../features/history/data/history.data";
import { isSupportedVoice, TTS_DEFAULT_VOICE } from "../../shared/ttsProtocol";

let settings: SetupSettings | null = null;

const getSettingsFilePath = (): string =>
  path.join(app.getPath("userData"), "settings.json");

const sanitizeSettings = (raw: unknown): SetupSettings => {
  const input =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const shortcut =
    typeof input.shortcut === "string" && input.shortcut.trim().length > 0
      ? input.shortcut.trim()
      : null;

  const skipBackShortcut =
    typeof input.skipBackShortcut === "string" &&
    input.skipBackShortcut.trim().length > 0
      ? input.skipBackShortcut.trim()
      : null;

  const skipForwardShortcut =
    typeof input.skipForwardShortcut === "string" &&
    input.skipForwardShortcut.trim().length > 0
      ? input.skipForwardShortcut.trim()
      : null;

  const translateShortcut =
    typeof input.translateShortcut === "string" &&
    input.translateShortcut.trim().length > 0
      ? input.translateShortcut.trim()
      : null;

  const translationSourceLang =
    typeof input.translationSourceLang === "string" &&
    input.translationSourceLang.trim().length > 0
      ? input.translationSourceLang.trim()
      : "auto";

  const translationTargetLang =
    typeof input.translationTargetLang === "string" &&
    input.translationTargetLang.trim().length > 0
      ? input.translationTargetLang.trim()
      : "hi";

  const translationPopupPosition: BadgePosition =
    input.translationPopupPosition === "bottomCenter"
      ? "bottomCenter"
      : "topCenter";

  const translationOutputMode =
    input.translationOutputMode === "directAudio" ? "directAudio" : "popup";

  const timerDisplay: TimerDisplayMode =
    input.timerDisplay === "elapsedTotal" ? "elapsedTotal" : "elapsed";

  const badgePosition: BadgePosition =
    input.badgePosition === "bottomCenter" ? "bottomCenter" : "topCenter";

  const voice = isSupportedVoice(input.voice)
    ? input.voice
    : TTS_DEFAULT_VOICE;

  const historyLimit = normalizeHistoryLimit(input.historyLimit);

  const rawSpeed =
    typeof input.speechSpeed === "number" && Number.isFinite(input.speechSpeed)
      ? input.speechSpeed
      : 1;
  const speechSpeed = Math.min(1, Math.max(0.5, Math.round(rawSpeed * 100) / 100));

  const kokoroPath =
    typeof input.kokoroPath === "string" && input.kokoroPath.trim().length > 0
      ? path.resolve(input.kokoroPath.trim())
      : null;

  const startupMode: StartupMode =
    input.startupMode === "autoStart" ? "autoStart" : "manual";

  return {
    shortcut,
    skipBackShortcut,
    skipForwardShortcut,
    translateShortcut,
    translationSourceLang,
    translationTargetLang,
    translationPopupPosition,
    translationOutputMode,
    timerDisplay,
    badgePosition,
    voice,
    speechSpeed,
    historyLimit,
    kokoroPath,
    startupMode,
  };
};

export const applyStartupMode = (mode: StartupMode): void => {
  try {
    app.setLoginItemSettings({
      openAtLogin: mode === "autoStart",
      args: mode === "autoStart" ? ["--hidden"] : [],
    });
  } catch (error) {
    console.warn(
      "[settings] Could not update login item settings:",
      error instanceof Error ? error.message : error
    );
  }
};

const persistSettings = (next: SetupSettings): void => {
  const filePath = getSettingsFilePath();
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tempPath = `${filePath}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(next, null, 2), "utf8");
  fs.renameSync(tempPath, filePath);
};

export const loadSettings = (): SetupSettings => {
  if (settings) return settings;

  try {
    const raw = fs
      .readFileSync(getSettingsFilePath(), "utf8")
      .replace(/^\uFEFF/, "");
    settings = sanitizeSettings(JSON.parse(raw));
  } catch {
    settings = { ...DEFAULT_SETUP_SETTINGS };
  }

  return settings;
};

export const getSettings = (): SetupSettings => settings ?? loadSettings();

export const updateSettings = (
  patch: Partial<SetupSettings>
): SetupSettings => {
  const merged: Record<string, unknown> = { ...getSettings() };
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) merged[key] = value;
  }

  const next = sanitizeSettings(merged);
  settings = next;
  persistSettings(next);
  return next;
};

export const updatePreferences = (
  patch: SetupPreferencePatch
): SetupSettings => updateSettings(patch);
