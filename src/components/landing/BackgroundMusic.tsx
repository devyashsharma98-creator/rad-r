import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "rad-room:music-enabled";
const AUDIO_SRC = "/audio/bg-music.mp3";
const DEFAULT_VOLUME = 0.35;
const PULSE_VAR = "--music-pulse";
const BEAT_VAR = "--music-beat";

const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const pendingAutoplayRef = useRef(false);
  const [isOn, setIsOn] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = DEFAULT_VOLUME;
    audioRef.current = audio;
    document.documentElement.style.setProperty(PULSE_VAR, "0");
    document.documentElement.style.setProperty(BEAT_VAR, "0");

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      document.documentElement.style.setProperty(PULSE_VAR, "0");
      document.documentElement.style.setProperty(BEAT_VAR, "0");
      audio.pause();
      audioRef.current = null;
      sourceRef.current = null;
      analyserRef.current = null;
      audioContextRef.current?.close().catch(() => {});
      audioContextRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "true") {
      setIsOn(true);
      pendingAutoplayRef.current = true;
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEY, String(isOn));
  }, [isOn]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleFirstInteraction = () => {
      if (pendingAutoplayRef.current) {
        pendingAutoplayRef.current = false;
        startPlayback();
      }
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  const initAudioGraph = () => {
    if (!audioRef.current) return;
    if (!audioContextRef.current) {
      audioContextRef.current = new AudioContext();
    }

    if (!sourceRef.current) {
      sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
    }

    if (!analyserRef.current) {
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.8;
      sourceRef.current.connect(analyser);
      analyser.connect(audioContextRef.current.destination);
      analyserRef.current = analyser;
    }
  };

  const startVisualizer = () => {
    if (!analyserRef.current) return;
    const analyser = analyserRef.current;
    const data = new Uint8Array(analyser.frequencyBinCount);

    let lastTs = 0;
    const tick = (ts: number) => {
      if (ts - lastTs < 33) {
        rafRef.current = requestAnimationFrame(tick);
        return;
      }
      lastTs = ts;
      analyser.getByteFrequencyData(data);
      let sum = 0;
      let lowSum = 0;
      const lowEnd = Math.max(8, Math.floor(data.length * 0.2));
      for (let i = 0; i < data.length; i += 1) {
        const value = data[i];
        sum += value;
        if (i < lowEnd) lowSum += value;
      }
      const avg = sum / data.length;
      const lowAvg = lowSum / lowEnd;
      const pulse = Math.min(1, Math.pow(avg / 255, 0.6) * 1.8);
      const beat = Math.min(1, Math.pow(lowAvg / 255, 0.5) * 2.2);
      document.documentElement.style.setProperty(PULSE_VAR, pulse.toFixed(3));
      document.documentElement.style.setProperty(BEAT_VAR, beat.toFixed(3));
      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  };

  const stopVisualizer = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    document.documentElement.style.setProperty(PULSE_VAR, "0");
    document.documentElement.style.setProperty(BEAT_VAR, "0");
  };

  const startPlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    initAudioGraph();
    audioContextRef.current?.resume().catch(() => {});
    audio.play()
      .then(() => {
        setIsPlaying(true);
        startVisualizer();
      })
      .catch(() => {});
  };

  const handleToggle = () => {
    const audio = audioRef.current;
    const next = !isOn;
    setIsOn(next);
    pendingAutoplayRef.current = false;

    if (!audio) return;

    if (next) {
      startPlayback();
    } else {
      audio.pause();
      stopVisualizer();
      setIsPlaying(false);
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 transition-opacity duration-500"
        style={{
          opacity: isPlaying ? 1 : 0,
          transform: "scale(calc(1 + var(--music-beat) * 0.05))",
          willChange: "opacity, transform",
          background:
            "radial-gradient(520px 340px at 82% 82%, hsl(var(--accent) / calc(0.12 + var(--music-beat) * 0.5)), transparent 60%)," +
            "radial-gradient(760px 480px at 18% 18%, hsl(var(--primary) / calc(0.1 + var(--music-pulse) * 0.4)), transparent 65%)",
        }}
      />
      <Button
        type="button"
        variant="secondary"
        size="sm"
        className="fixed bottom-4 right-4 z-50 shadow-lg"
        onClick={handleToggle}
        aria-pressed={isOn}
      >
        {isOn ? "Sound ON" : "Sound OFF"}
      </Button>
    </>
  );
};

export { BackgroundMusic };
