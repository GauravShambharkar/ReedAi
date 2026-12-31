const MIN_CHUNKING_LENGTH = 100;
const FIRST_CHUNK_TARGET_CHARS = 55;
const NEXT_CHUNK_TARGET_CHARS = 260;

const splitLongSegment = (segment: string, maxChars: number): string[] => {
  if (segment.length <= maxChars) return [segment];

  const parts: string[] = [];
  let remaining = segment.trim();

  while (remaining.length > maxChars) {
    const slice = remaining.slice(0, maxChars + 1);
    let splitAt = Math.max(
      slice.lastIndexOf(", "),
      slice.lastIndexOf("; "),
      slice.lastIndexOf(": ")
    );
    if (splitAt > Math.floor(maxChars * 0.35)) {
      splitAt += 1;
    } else {
      splitAt = slice.lastIndexOf(" ");
    }
    if (splitAt <= 0) splitAt = maxChars;

    const head = remaining.slice(0, splitAt).trim();
    if (head) parts.push(head);
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) parts.push(remaining);
  return parts;
};

/**
 * Splits sanitized text into natural sentence/clause chunks for pipelined TTS.
 * Keeps the first chunk short so speech starts quickly, then groups remaining
 * sentences into larger chunks to minimize HTTP round-trips.
 */
export const splitTextIntoTtsChunks = (text: string): string[] => {
  const normalized = text.trim();
  if (!normalized) return [];
  if (normalized.length <= MIN_CHUNKING_LENGTH) return [normalized];

  const rawSentences = normalized
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean);

  const pieces = rawSentences.flatMap((sentence, index) =>
    splitLongSegment(
      sentence,
      index === 0 ? FIRST_CHUNK_TARGET_CHARS : NEXT_CHUNK_TARGET_CHARS
    )
  );

  if (pieces.length <= 1) return pieces;

  const chunks: string[] = [];
  let buffer = "";

  for (const piece of pieces) {
    const target =
      chunks.length === 0 ? FIRST_CHUNK_TARGET_CHARS : NEXT_CHUNK_TARGET_CHARS;

    if (!buffer) {
      buffer = piece;
      continue;
    }

    if (buffer.length + 1 + piece.length <= target) {
      buffer = `${buffer} ${piece}`;
    } else {
      chunks.push(buffer);
      buffer = piece;
    }
  }

  if (buffer) chunks.push(buffer);
  return chunks;
};
