const MIN_CHUNKING_LENGTH = 100;
const MAX_SENTENCE_CHARS = 320;

const splitLongSentence = (segment: string, maxChars: number): string[] => {
  if (segment.length <= maxChars) return [segment];

  const parts: string[] = [];
  let remaining = segment.trim();

  while (remaining.length > maxChars) {
    const slice = remaining.slice(0, maxChars + 1);
    let splitAt = slice.lastIndexOf(" ");
    if (splitAt <= 0) splitAt = maxChars;

    const head = remaining.slice(0, splitAt).trim();
    if (head) parts.push(head);
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) parts.push(remaining);
  return parts;
};

/**
 * Splits sanitized text (> 100 chars) on full stops (., !, ?) and newlines
 * without splitting on commas, keeping sentences natural.
 */
export const splitTextIntoTtsChunks = (text: string): string[] => {
  const normalized = text.trim();
  if (!normalized) return [];
  if (normalized.length <= MIN_CHUNKING_LENGTH) return [normalized];

  const rawSentences = normalized
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  return rawSentences.flatMap((sentence) =>
    splitLongSentence(sentence, MAX_SENTENCE_CHARS)
  );
};
