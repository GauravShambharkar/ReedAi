import { useCallback, useEffect, useRef, useState } from "react";
import { SAMPLE_TEXT } from "../../data/landing.data";
import type { DemoVoiceGender } from "../../types/landing.type";

const DEMO_DURATION_SECONDS = 48;

export const useBadgeDemo = () => {
  const [gender, setGender] = useState<DemoVoiceGender>("Female");
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;

  useEffect(() => {
    const src =
      gender === "Male"
        ? "/fenrir_voice_preview.wav"
        : "/heart_voice_preview.wav";
    const audio = new Audio(src);
    audioRef.current = audio;

    const onEnded = () => {
      setIsPlaying(false);
      setProgress(0);
    };
    audio.addEventListener("ended", onEnded);

    if (isPlayingRef.current) {
      void audio.play().catch(() => undefined);
    }

    return () => {
      audio.removeEventListener("ended", onEnded);
      audio.pause();
      audioRef.current = null;
    };
  }, [gender]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlayingRef.current) {
      void audio.play().catch(() => undefined);
    } else {
      audio.pause();
    }
  }, [isPlaying]);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) return;

    intervalRef.current = window.setInterval(() => {
      setProgress((current) =>
        current >= 100 ? 0 : current + 100 / (DEMO_DURATION_SECONDS * 10)
      );
    }, 100);

    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying]);

  const resetPlayback = useCallback(() => {
    setIsPlaying(false);
    setProgress(0);
  }, []);

  const handleGenderChange = useCallback(
    (value: DemoVoiceGender) => {
      setGender(value);
      resetPlayback();
    },
    [resetPlayback]
  );

  const togglePlayback = useCallback(() => {
    setIsPlaying((playing) => !playing);
  }, []);

  const skip = useCallback((delta: number) => {
    setProgress((current) => Math.min(100, Math.max(0, current + delta)));
  }, []);

  const elapsedSeconds = Math.round(
    (progress / 100) * DEMO_DURATION_SECONDS
  );
  const elapsedLabel = `0:${String(elapsedSeconds).padStart(2, "0")}`;

  return {
    gender,
    isPlaying,
    progress,
    elapsedLabel,
    sampleText: SAMPLE_TEXT,
    handleGenderChange,
    togglePlayback,
    skip,
  };
};
