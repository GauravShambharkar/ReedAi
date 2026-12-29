import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { usePlayerStore } from "../../store/player.store";
import {
  clamp,
  getProgress,
  isTransportDisabled,
} from "../../utils/player/player.util";

const BAR_COUNT = 9;
const CANVAS_WIDTH = 34;
const CANVAS_HEIGHT = 18;
const BAR_WIDTH = 2;
const BAR_GAP = 2;
const BAR_MIN_HEIGHT = 2;
const FRAME_INTERVAL_MS = 50;

const FALLBACK_PEAKS = [
  0.32, 0.48, 0.7, 0.86, 0.62, 0.9, 0.55, 0.38, 0.66, 0.92, 0.74, 0.45,
];

const samplePeaks = (peaks: number[], progress: number): number[] => {
  const source = peaks.length > 0 ? peaks : FALLBACK_PEAKS;
  const length = source.length;
  const cursor = clamp(progress, 0, 1) * (length - 1);
  const step = Math.max(1, Math.floor(length / 36));

  return Array.from({ length: BAR_COUNT }, (_, index) => {
    const centered = Math.round(cursor + (index - (BAR_COUNT - 1) / 2) * step);
    const wrapped = ((centered % length) + length) % length;
    return clamp(source[wrapped] ?? 0.35, 0.12, 0.95);
  });
};

const createActiveLevels = (
  peaks: number[],
  progress: number,
  elapsedMs: number
): number[] => {
  const base = samplePeaks(peaks, progress);

  return base.map((value, index) => {
    const waveA = 0.62 + 0.28 * Math.sin(elapsedMs / 110 + index * 1.17);
    const waveB = 0.14 * Math.sin(elapsedMs / 63 + index * 2.31 + 0.7);
    return clamp(value * waveA + waveB * value, 0.12, 0.96);
  });
};

const normalizeLiveBands = (bands: number[]): number[] => {
  if (bands.length === 0) return [];
  if (bands.length === BAR_COUNT) {
    return bands.map((value) => clamp(value, 0.08, 0.98));
  }

  return Array.from({ length: BAR_COUNT }, (_, index) => {
    const sourceIndex = Math.min(
      bands.length - 1,
      Math.floor((index / BAR_COUNT) * bands.length)
    );
    return clamp(bands[sourceIndex] ?? 0.12, 0.08, 0.98);
  });
};

export const useWaveformScrubber = () => {
  const phase = usePlayerStore((state) => state.snapshot.phase);
  const peaks = usePlayerStore((state) => state.snapshot.peaks);
  const positionMs = usePlayerStore((state) => state.snapshot.positionMs);
  const durationMs = usePlayerStore((state) => state.snapshot.durationMs);
  const liveBands = usePlayerStore((state) => state.liveBands);
  const isScrubbing = usePlayerStore((state) => state.isScrubbing);

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const draggingRef = useRef(false);

  const isActive = phase === "playing";
  const isDimmed = !isActive;
  const canScrub = !isTransportDisabled(phase) && durationMs > 0;
  const progress = getProgress(positionMs, durationMs);

  const staticLevels = useMemo(
    () => samplePeaks(peaks, progress),
    [peaks, progress]
  );
  const [activeLevels, setActiveLevels] = useState<number[]>(staticLevels);

  useEffect(() => {
    if (isActive) return;
    setActiveLevels(staticLevels);
  }, [isActive, staticLevels]);

  useEffect(() => {
    if (!isActive) return;

    const live = normalizeLiveBands(liveBands);
    if (live.length > 0) {
      setActiveLevels(live);
      return;
    }

    let frameId = 0;
    let lastUpdate = 0;
    const startedAt = performance.now();

    const loop = (now: number): void => {
      if (now - lastUpdate >= FRAME_INTERVAL_MS) {
        lastUpdate = now;
        const current = usePlayerStore.getState().snapshot;
        const currentProgress = getProgress(
          current.positionMs,
          current.durationMs
        );
        const sourcePeaks = current.peaks.length > 0 ? current.peaks : peaks;
        setActiveLevels(
          createActiveLevels(sourcePeaks, currentProgress, now - startedAt)
        );
      }
      frameId = requestAnimationFrame(loop);
    };

    frameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frameId);
  }, [isActive, liveBands, peaks]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = CANVAS_HEIGHT * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const levels =
      activeLevels.length === BAR_COUNT
        ? activeLevels
        : samplePeaks(peaks, progress);

    for (let index = 0; index < BAR_COUNT; index += 1) {
      const level = clamp(levels[index] ?? 0.2, 0.08, 1);
      const barHeight = Math.max(
        BAR_MIN_HEIGHT,
        level * CANVAS_HEIGHT * 0.92
      );
      const x = index * (BAR_WIDTH + BAR_GAP);
      const y = (CANVAS_HEIGHT - barHeight) / 2;

      ctx.globalAlpha = isDimmed ? 0.38 : 0.55 + level * 0.45;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.roundRect(x, y, BAR_WIDTH, barHeight, 1);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }, [activeLevels, isDimmed, peaks, progress]);

  const seekFromPointer = useCallback((clientX: number): void => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    if (rect.width <= 0) return;

    const ratio = 1 - clamp((clientX - rect.left) / rect.width, 0, 1);
    const duration = usePlayerStore.getState().snapshot.durationMs;
    usePlayerStore.getState().seekTo(ratio * duration);
  }, []);

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      if (event.button !== 0) return;

      const state = usePlayerStore.getState();
      if (
        isTransportDisabled(state.snapshot.phase) ||
        state.snapshot.durationMs <= 0
      ) {
        return;
      }

      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      draggingRef.current = true;
      state.beginScrub();
      seekFromPointer(event.clientX);
    },
    [seekFromPointer]
  );

  const handlePointerMove = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      if (!draggingRef.current) return;
      seekFromPointer(event.clientX);
    },
    [seekFromPointer]
  );

  const finishDrag = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>): void => {
      if (!draggingRef.current) return;
      draggingRef.current = false;

      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Pointer capture may already be released when the window loses focus.
      }

      usePlayerStore.getState().endScrub();
    },
    []
  );

  return {
    containerRef,
    canvasRef,
    canScrub,
    isScrubbing,
    durationMs,
    positionMs,
    handlers: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: finishDrag,
      onPointerCancel: finishDrag,
    },
  };
};
