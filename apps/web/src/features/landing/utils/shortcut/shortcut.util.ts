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
  const mappedKey = CODE_KEY_MAP[event.code];
  if (mappedKey) return mappedKey;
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

export const acceleratorToKeycaps = (
  accelerator: string | null
): string[] => {
  if (!accelerator) return [];
  const raw = accelerator.trim();
  if (!raw) return [];
  const tokens = raw.endsWith("++")
    ? [...raw.slice(0, -2).split("+").filter(Boolean), "+"]
    : raw.split("+").filter(Boolean);
  return tokens.map((token) => ACCELERATOR_LABELS[token] ?? token);
};
