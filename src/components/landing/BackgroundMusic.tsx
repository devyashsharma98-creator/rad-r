import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Disc3 } from "lucide-react";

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
  const desiredOnRef = useRef(false);
  const playRequestIdRef = useRef(0);
  const startPlaybackRef = useRef<() => void>(() => {});
  const [isOn, setIsOn] = useState(false);

  const ensureAudio = () => {
    if (audioRef.current) return audioRef.current;
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "none";
    audio.volume = DEFAULT_VOLUME;
    audioRef.current = audio;
    return audio;
  };

  useEffect(() => {
    document.documentElement.style.setProperty(PULSE_VAR, "0");
    document.documentElement.style.setProperty(BEAT_VAR, "0");

    return () => {
      const audio = audioRef.current;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      desiredOnRef.current = false;
      playRequestIdRef.current += 1;
      document.documentElement.style.setProperty(PULSE_VAR, "0");
      document.documentElement.style.setProperty(BEAT_VAR, "0");
      audio?.pause();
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
      desiredOnRef.current = true;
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
        startPlaybackRef.current();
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
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.85;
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
      for (let i = 0; i < data.length; i += 2) {
        const value = data[i];
        sum += value;
        if (i < lowEnd) lowSum += value;
      }
      const avg = sum / (data.length / 2);
      const lowAvg = lowSum / Math.ceil(lowEnd / 2);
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
    const audio = ensureAudio();
    const requestId = ++playRequestIdRef.current;
    initAudioGraph();
    audioContextRef.current?.resume().catch(() => {});
    audio.play()
      .then(() => {
        if (!desiredOnRef.current || requestId !== playRequestIdRef.current) {
          audio.pause();
          return;
        }
        startVisualizer();
      })
      .catch(() => {});
  };

  // Keep a stable reference for effects that should not re-run on every render.
  startPlaybackRef.current = startPlayback;

  const handleToggle = () => {
    const next = !isOn;
    desiredOnRef.current = next;
    setIsOn(next);
    pendingAutoplayRef.current = false;

    if (next) {
      startPlayback();
    } else {
      playRequestIdRef.current += 1;
      audioRef.current?.pause();
      stopVisualizer();
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40 transition-opacity duration-500"
        style={{ opacity: isOn ? 1 : 0 }}
      >
        <div
          className="absolute inset-0"
          style={{
            transform: "translate3d(0,0,0) scale(calc(1 + var(--music-beat) * 0.35))",
            opacity: "calc(0.20 + var(--music-beat) * 0.70)",
            willChange: "opacity, transform",
            background:
              "radial-gradient(620px 420px at 82% 82%, hsl(var(--accent) / 0.65), transparent 60%)," +
              "radial-gradient(920px 560px at 18% 18%, hsl(var(--primary) / 0.50), transparent 65%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            transform: "translate3d(0,0,0) scale(calc(1 + var(--music-pulse) * 0.22))",
            opacity: "calc(0.08 + var(--music-pulse) * 0.28)",
            willChange: "opacity, transform",
            background:
              "radial-gradient(820px 280px at 50% 110%, hsl(var(--primary) / 0.35), transparent 70%)",
          }}
        />
        <div
          className="absolute inset-0"
          style={{
            opacity: "calc(0.04 + var(--music-beat) * 0.18)",
            willChange: "opacity",
            background:
              "linear-gradient(115deg, transparent 10%, hsl(var(--accent) / 0.20) 50%, transparent 90%)",
          }}
        />
      </div>
      <Button
        type="button"
        size="sm"
        className={`hidden fixed bottom-4 right-4 z-50 shadow-lg border transition-all duration-300 ${
          isOn
            ? "bg-gradient-to-br from-primary/80 to-accent/60 border-primary/60 hover:from-primary hover:to-accent/80 text-white shadow-[0_0_16px_hsl(var(--primary)/0.5)]"
            : "bg-red-950/80 border-red-900/50 hover:bg-red-900/80 hover:border-red-500/50 text-white/60"
        }`}
        onClick={handleToggle}
        aria-pressed={isOn}
        aria-label={isOn ? "Mute background music" : "Unmute background music"}
      >
        <Disc3 className={`w-7 h-7 ${isOn ? "animate-spin [animation-duration:3s]" : ""}`} />
      </Button>
    </>
  );
};

export { BackgroundMusic };
