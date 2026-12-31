const WAV_HEADER_BYTES = 44;
const PCM_BITS_PER_SAMPLE = 16;
const PCM_CHANNELS = 1;

const writeAscii = (view: DataView, offset: number, value: string): void => {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
};

/** Encodes mono Float32 PCM in [-1, 1] as a 16-bit PCM WAV file. */
export const encodeWavPcm16 = (
  samples: Float32Array,
  sampleRate: number
): Uint8Array => {
  const bytesPerSample = PCM_BITS_PER_SAMPLE / 8;
  const dataBytes = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(WAV_HEADER_BYTES + dataBytes);
  const view = new DataView(buffer);
  const channelCount = PCM_CHANNELS;
  const blockAlign = channelCount * bytesPerSample;
  const byteRate = sampleRate * blockAlign;

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, PCM_BITS_PER_SAMPLE, true);
  writeAscii(view, 36, "data");
  view.setUint32(40, dataBytes, true);

  let offset = WAV_HEADER_BYTES;
  for (let index = 0; index < samples.length; index += 1) {
    const raw = samples[index] ?? 0;
    const sample = Number.isFinite(raw) ? Math.max(-1, Math.min(1, raw)) : 0;
    const int16 =
      sample < 0 ? Math.round(sample * 0x8000) : Math.round(sample * 0x7fff);
    view.setInt16(offset, int16, true);
    offset += bytesPerSample;
  }

  return new Uint8Array(buffer);
};

/**
 * Downsamples PCM into normalized 0..1 amplitude buckets for the waveform.
 * The loudest bucket is scaled to 1 and a square root curve improves the
 * visibility of quieter speech.
 */
export const computePeaks = (
  samples: Float32Array,
  bucketCount: number
): number[] => {
  if (samples.length === 0 || bucketCount <= 0) {
    return Array.from({ length: Math.max(0, bucketCount) }, () => 0);
  }

  const buckets = new Array<number>(bucketCount).fill(0);
  const bucketSize = samples.length / bucketCount;

  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    const start = Math.floor(bucket * bucketSize);
    const end = Math.max(start + 1, Math.floor((bucket + 1) * bucketSize));
    let peak = 0;
    for (let index = start; index < end && index < samples.length; index += 1) {
      const value = Math.abs(samples[index] ?? 0);
      if (value > peak) peak = value;
    }
    buckets[bucket] = peak;
  }

  const loudest = Math.max(...buckets, 0);
  if (loudest <= 0) return buckets;

  return buckets.map((value) => {
    const normalized = Math.max(0, Math.min(1, value / loudest));
    return Math.round(Math.sqrt(normalized) * 1000) / 1000;
  });
};

export interface WavAnalysis {
  sampleRate: number;
  channels: number;
  durationMs: number;
  peaks: number[];
}

const readAscii = (view: DataView, offset: number, length: number): string => {
  let output = "";
  for (let index = 0; index < length; index += 1) {
    output += String.fromCharCode(view.getUint8(offset + index));
  }
  return output;
};

const findChunk = (
  view: DataView,
  targetId: string
): { offset: number; size: number } | null => {
  let offset = 12;
  while (offset + 8 <= view.byteLength) {
    const id = readAscii(view, offset, 4);
    const size = view.getUint32(offset + 4, true);
    const payloadOffset = offset + 8;
    if (id === targetId) {
      return {
        offset: payloadOffset,
        size: Math.min(size, Math.max(0, view.byteLength - payloadOffset)),
      };
    }
    // Chunks are word-aligned (padded to an even byte count).
    offset = payloadOffset + size + (size % 2);
  }
  return null;
};

/**
 * Fixes streaming WAV headers (where RIFF or data chunk sizes are 0 or
 * 0xFFFFFFFF) so Chromium's HTMLAudioElement can load and seek the Blob.
 */
export const normalizeWavHeader = (bytes: Uint8Array): Uint8Array => {
  if (bytes.byteLength < 44) return bytes;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (readAscii(view, 0, 4) !== "RIFF" || readAscii(view, 8, 4) !== "WAVE") {
    return bytes;
  }

  const data = findChunk(view, "data");
  if (!data) return bytes;

  const expectedRiffSize = bytes.byteLength - 8;
  const expectedDataSize = Math.max(0, bytes.byteLength - data.offset);
  const currentRiffSize = view.getUint32(4, true);
  const currentDataSize = view.getUint32(data.offset - 4, true);

  if (
    currentRiffSize === expectedRiffSize &&
    currentDataSize === expectedDataSize
  ) {
    return bytes;
  }

  const copy = new Uint8Array(bytes);
  const copyView = new DataView(copy.buffer, copy.byteOffset, copy.byteLength);
  copyView.setUint32(4, expectedRiffSize, true);
  copyView.setUint32(data.offset - 4, expectedDataSize, true);
  return copy;
};

/**
 * Parses a 16-bit PCM WAV buffer into duration and normalized waveform peaks.
 * Kokoro-FastAPI returns standard mono 24 kHz WAV files, but multi-channel
 * files are downmixed so stored history audio remains playable too.
 */
export const analyzeWavPcm16 = (
  bytes: Uint8Array,
  bucketCount: number
): WavAnalysis => {
  if (bytes.byteLength < 44) {
    throw new Error("Audio data is too short to be a WAV file.");
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (readAscii(view, 0, 4) !== "RIFF" || readAscii(view, 8, 4) !== "WAVE") {
    throw new Error("Audio data is not a RIFF/WAVE file.");
  }

  const fmt = findChunk(view, "fmt ");
  const data = findChunk(view, "data");
  if (!fmt || fmt.size < 16 || !data) {
    throw new Error("WAV file is missing its format or audio data chunk.");
  }

  const audioFormat = view.getUint16(fmt.offset, true);
  const channels = view.getUint16(fmt.offset + 2, true);
  const sampleRate = view.getUint32(fmt.offset + 4, true);
  const bitsPerSample = view.getUint16(fmt.offset + 14, true);

  if (audioFormat !== 1 || bitsPerSample !== 16) {
    throw new Error("Only 16-bit PCM WAV audio is supported.");
  }
  if (channels < 1 || sampleRate < 1) {
    throw new Error("WAV file has invalid channel or sample-rate metadata.");
  }

  const bytesPerFrame = channels * 2;
  const frameCount = Math.floor(data.size / bytesPerFrame);
  if (frameCount <= 0) {
    throw new Error("WAV file contains no audio samples.");
  }

  const samples = new Float32Array(frameCount);
  for (let frame = 0; frame < frameCount; frame += 1) {
    let sum = 0;
    const frameOffset = data.offset + frame * bytesPerFrame;
    for (let channel = 0; channel < channels; channel += 1) {
      sum += view.getInt16(frameOffset + channel * 2, true) / 32768;
    }
    samples[frame] = sum / channels;
  }

  return {
    sampleRate,
    channels,
    durationMs: Math.round((frameCount / sampleRate) * 1000),
    peaks: computePeaks(samples, bucketCount),
  };
};

/**
 * Concatenates multiple 16-bit PCM WAV buffers (same sample rate & channels)
 * into a single valid WAV file for history storage.
 */
export const mergeWavPcm16 = (wavList: ReadonlyArray<Uint8Array>): Uint8Array => {
  if (wavList.length === 0) return new Uint8Array(0);
  if (wavList.length === 1) return wavList[0] ?? new Uint8Array(0);

  const dataSlices: Uint8Array[] = [];
  let sampleRate = 24_000;
  let channels = 1;
  let bitsPerSample = 16;
  let totalDataBytes = 0;

  for (let i = 0; i < wavList.length; i += 1) {
    const bytes = wavList[i];
    if (!bytes || bytes.byteLength < WAV_HEADER_BYTES) continue;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const fmt = findChunk(view, "fmt ");
    const data = findChunk(view, "data");
    if (!fmt || !data || data.size <= 0) continue;

    if (i === 0 && fmt.size >= 16) {
      channels = view.getUint16(fmt.offset + 2, true);
      sampleRate = view.getUint32(fmt.offset + 4, true);
      bitsPerSample = view.getUint16(fmt.offset + 14, true);
    }

    const slice = bytes.subarray(data.offset, data.offset + data.size);
    dataSlices.push(slice);
    totalDataBytes += slice.byteLength;
  }

  if (dataSlices.length === 0) return wavList[0] ?? new Uint8Array(0);

  const bytesPerSample = bitsPerSample / 8;
  const blockAlign = channels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const output = new Uint8Array(WAV_HEADER_BYTES + totalDataBytes);
  const outView = new DataView(output.buffer);

  writeAscii(outView, 0, "RIFF");
  outView.setUint32(4, 36 + totalDataBytes, true);
  writeAscii(outView, 8, "WAVE");
  writeAscii(outView, 12, "fmt ");
  outView.setUint32(16, 16, true);
  outView.setUint16(20, 1, true);
  outView.setUint16(22, channels, true);
  outView.setUint32(24, sampleRate, true);
  outView.setUint32(28, byteRate, true);
  outView.setUint16(32, blockAlign, true);
  outView.setUint16(34, bitsPerSample, true);
  writeAscii(outView, 36, "data");
  outView.setUint32(40, totalDataBytes, true);

  let writeOffset = WAV_HEADER_BYTES;
  for (const slice of dataSlices) {
    output.set(slice, writeOffset);
    writeOffset += slice.byteLength;
  }

  return output;
};

/** Wraps raw 16-bit mono PCM bytes into a valid RIFF/WAVE buffer. */
export const wrapPcm16AsWav = (
  pcmBytes: Uint8Array,
  sampleRate = 24_000
): Uint8Array => {
  const dataBytes = pcmBytes.byteLength - (pcmBytes.byteLength % 2);
  const output = new Uint8Array(WAV_HEADER_BYTES + dataBytes);
  const view = new DataView(output.buffer);

  writeAscii(view, 0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(view, 8, "WAVE");
  writeAscii(view, 12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, PCM_CHANNELS, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, PCM_BITS_PER_SAMPLE, true);
  writeAscii(view, 36, "data");
  view.setUint32(40, dataBytes, true);
  output.set(pcmBytes.subarray(0, dataBytes), WAV_HEADER_BYTES);
  return output;
};
