import { TTS_MAX_TEXT_LENGTH } from "./ttsProtocol";

export interface SanitizedText {
  text: string;
  truncated: boolean;
  readable: boolean;
}

/**
 * Normalizes captured text before it reaches Kokoro or history storage.
 * Removes control/zero-width characters, collapses whitespace, validates that
 * at least one letter or number remains, and caps the utterance length.
 * The returned text is the only text reused by the capture, TTS, and history
 * flows.
 */
export const sanitizeText = (
  raw: string,
  maxLength: number = TTS_MAX_TEXT_LENGTH
): SanitizedText => {
  const normalized = typeof raw === "string" ? raw : "";
  let text = normalized
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    // Control characters except tab/newline.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ")
    // Zero-width and BOM characters.
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .replace(/\u00A0/g, " ")
    .replace(/[ \t\f\v]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (!/[\p{L}\p{N}]/u.test(text)) {
    return { text: "", truncated: false, readable: false };
  }

  let truncated = false;
  if (text.length > maxLength) {
    truncated = true;
    const cut = text.slice(0, maxLength);
    const lastBreak = Math.max(cut.lastIndexOf(" "), cut.lastIndexOf("\n"));
    text = (lastBreak > maxLength * 0.6 ? cut.slice(0, lastBreak) : cut).trimEnd();
  }

  if (!/[\p{L}\p{N}]/u.test(text)) {
    return { text: "", truncated: false, readable: false };
  }

  return { text, truncated, readable: true };
};

/**
 * Splits sanitized text into sentence-ish chunks no longer than maxChars.
 * Prefers punctuation and whitespace boundaries and only hard-splits a
 * single overlong token as a last resort.
 */
export const splitTextForTts = (
  text: string,
  maxChars: number
): string[] => {
  const limit = Math.max(40, Math.floor(maxChars));
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized) return [];
  if (normalized.length <= limit) return [normalized];

  const sentences = normalized
    .split(/(?<=[.!?…])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const pieces: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= limit) {
      pieces.push(sentence);
      continue;
    }

    // Break long sentences at clause punctuation, then at whitespace.
    const clauses = sentence
      .split(/(?<=[,;:])\s+/)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const clause of clauses) {
      if (clause.length <= limit) {
        pieces.push(clause);
        continue;
      }

      const words = clause.split(/\s+/);
      let current = "";
      for (const word of words) {
        if (word.length > limit) {
          if (current) {
            pieces.push(current);
            current = "";
          }
          for (let index = 0; index < word.length; index += limit) {
            pieces.push(word.slice(index, index + limit));
          }
          continue;
        }

        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= limit) {
          current = candidate;
        } else {
          if (current) pieces.push(current);
          current = word;
        }
      }
      if (current) pieces.push(current);
    }
  }

  const chunks: string[] = [];
  let current = "";

  for (const piece of pieces) {
    const candidate = current ? `${current} ${piece}` : piece;
    if (candidate.length <= limit) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = piece;
    }
  }
  if (current) chunks.push(current);

  return chunks;
};
