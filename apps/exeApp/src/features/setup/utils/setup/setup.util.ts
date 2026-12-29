const MODIFIER_CODES = new Set([
  "ControlLeft",
  "ControlRight",
  "AltLeft",
  "AltRight",
  "ShiftLeft",
  "ShiftRight",
  "MetaLeft",
  "MetaRight",
  "OSLeft",
  "OSRight",
  "CapsLock",
]);

const CODE_KEY_MAP: Record<string, string> = {
  Space: "Space",
  Tab: "Tab",
  Enter: "Return",
  NumpadEnter: "Return",
  Backspace: "Backspace",
  Delete: "Delete",
  Insert: "Insert",
  Home: "Home",
  End: "End",
  PageUp: "PageUp",
  PageDown: "PageDown",
  ArrowUp: "Up",
  ArrowDown: "Down",
  ArrowLeft: "Left",
  ArrowRight: "Right",
  Minus: "-",
  Equal: "=",
  BracketLeft: "[",
  BracketRight: "]",
  Backslash: "\\",
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Backquote: "`",
  NumpadAdd: "+",
  NumpadSubtract: "-",
  NumpadMultiply: "*",
  NumpadDivide: "/",
  NumpadDecimal: ".",
};

const ACCELERATOR_LABELS: Record<string, string> = {
  CommandOrControl: "Ctrl",
  CmdOrCtrl: "Ctrl",
  Command: "Cmd",
  Cmd: "Cmd",
  Control: "Ctrl",
  Ctrl: "Ctrl",
  Alt: "Alt",
  Option: "Alt",
  AltGr: "AltGr",
  Shift: "Shift",
  Super: "Win",
  Meta: "Win",
  Return: "Enter",
  Escape: "Esc",
  Up: "\u2191",
  Down: "\u2193",
  Left: "\u2190",
  Right: "\u2192",
};

export interface ShortcutKeyboardInput {
  code: string;
  key: string;
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

export interface AcceleratorBuildResult {
  accelerator: string | null;
  error: string | null;
  isModifierOnly: boolean;
}

export interface HeldModifierKeys {
  ctrlKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  metaKey: boolean;
}

/** Returns display labels for currently held modifier keys, in canonical order. */
export const getHeldModifierLabels = (keys: HeldModifierKeys): string[] => {
  const labels: string[] = [];
  if (keys.ctrlKey) labels.push("Ctrl");
  if (keys.altKey) labels.push("Alt");
  if (keys.shiftKey) labels.push("Shift");
  if (keys.metaKey) labels.push("Win");
  return labels;
};

const getKeyToken = (event: ShortcutKeyboardInput): string | null => {
  if (/^Key[A-Z]$/.test(event.code)) return event.code.slice(3);
  if (/^Digit[0-9]$/.test(event.code)) return event.code.slice(5);
  if (/^Numpad[0-9]$/.test(event.code)) return event.code.slice(6);
  if (/^F([1-9]|1[0-9]|2[0-4])$/.test(event.code)) return event.code;
  if (CODE_KEY_MAP[event.code]) return CODE_KEY_MAP[event.code];
  if (event.key.length === 1 && event.key.trim().length > 0) {
    return event.key.toUpperCase();
  }
  return null;
};

export const buildAccelerator = (
  event: ShortcutKeyboardInput
): AcceleratorBuildResult => {
  if (event.code === "Fn" || event.key === "Fn") {
    return {
      accelerator: null,
      error:
        "The Fn key is handled by your keyboard and can't be used in a global shortcut. Use F1-F24 or Alt instead.",
      isModifierOnly: false,
    };
  }

  if (MODIFIER_CODES.has(event.code)) {
    return { accelerator: null, error: null, isModifierOnly: true };
  }

  const keyToken = getKeyToken(event);
  if (!keyToken) {
    return {
      accelerator: null,
      error: "This key can't be used in a shortcut.",
      isModifierOnly: false,
    };
  }

  const modifiers: string[] = [];
  if (event.ctrlKey) modifiers.push("Control");
  if (event.altKey) modifiers.push("Alt");
  if (event.shiftKey) modifiers.push("Shift");
  if (event.metaKey) modifiers.push("Meta");

  if (modifiers.length === 0 && !/^F([1-9]|1[0-9]|2[0-4])$/.test(keyToken)) {
    return {
      accelerator: null,
      error: "Include Ctrl, Alt, Shift, or Win in the shortcut.",
      isModifierOnly: false,
    };
  }

  return {
    accelerator: [...modifiers, keyToken].join("+"),
    error: null,
    isModifierOnly: false,
  };
};

/**
 * Splits an Electron accelerator into keycap labels, e.g.
 * "Control+Shift+R" -> ["Ctrl", "Shift", "R"].
 */
export const acceleratorToKeycaps = (accelerator: string | null): string[] => {
  if (!accelerator) return [];
  const raw = accelerator.trim();
  if (!raw) return [];
  // A trailing "+" represents the plus key itself ("Control++").
  const tokens = raw.endsWith("++")
    ? [...raw.slice(0, -2).split("+").filter(Boolean), "+"]
    : raw.split("+").filter(Boolean);
  return tokens.map((token) => ACCELERATOR_LABELS[token] ?? token);
};

export const formatAccelerator = (accelerator: string | null): string =>
  acceleratorToKeycaps(accelerator).join(" + ");

export const formatBytes = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 MB";
  const megabyte = 1024 * 1024;
  if (bytes >= megabyte) return `${(bytes / megabyte).toFixed(1)} MB`;
  const kilobyte = 1024;
  if (bytes >= kilobyte) return `${Math.round(bytes / kilobyte)} KB`;
  return `${Math.round(bytes)} B`;
};

export const formatTimestamp = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
};

export const formatRelativeTime = (isoDate: string, nowMs: number = Date.now()): string => {
  const timestamp = Date.parse(isoDate);
  if (!Number.isFinite(timestamp)) return "";
  const diffMs = Math.max(0, nowMs - timestamp);
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
};
