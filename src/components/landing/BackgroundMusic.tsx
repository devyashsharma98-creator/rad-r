import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "rad-room:music-enabled";
const AUDIO_SRC = "/audio/bg-music.mp3";
const DEFAULT_VOLUME = 0.35;

const BackgroundMusic = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingAutoplayRef = useRef(false);
  const [isOn, setIsOn] = useState(false);

  useEffect(() => {
    const audio = new Audio(AUDIO_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = DEFAULT_VOLUME;
    audioRef.current = audio;

    return () => {
      audio.pause();
      audioRef.current = null;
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
      if (pendingAutoplayRef.current && audioRef.current) {
        pendingAutoplayRef.current = false;
        audioRef.current.play().catch(() => {});
      }
    };

    window.addEventListener("pointerdown", handleFirstInteraction, { once: true });
    window.addEventListener("keydown", handleFirstInteraction, { once: true });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };
  }, []);

  const handleToggle = () => {
    const audio = audioRef.current;
    const next = !isOn;
    setIsOn(next);
    pendingAutoplayRef.current = false;

    if (!audio) return;

    if (next) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  };

  return (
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
  );
};

export { BackgroundMusic };
