import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BackgroundMusic } from "../BackgroundMusic";

class MockAudio {
  loop = false;
  preload = "";
  volume = 1;
  pause = vi.fn();
  play = vi.fn().mockResolvedValue(undefined);
}

class MockAudioContext {
  destination = {};
  close = vi.fn().mockResolvedValue(undefined);
  resume = vi.fn().mockResolvedValue(undefined);
  createAnalyser = vi.fn(() => ({
    fftSize: 0,
    smoothingTimeConstant: 0,
    frequencyBinCount: 128,
    connect: vi.fn(),
    getByteFrequencyData: vi.fn(),
  }));
  createMediaElementSource = vi.fn(() => ({
    connect: vi.fn(),
  }));
}

describe("BackgroundMusic", () => {
  const audioInstances: MockAudio[] = [];
  let audioConstructor: ReturnType<typeof vi.fn>;
  let storage: Map<string, string>;

  beforeEach(() => {
    audioInstances.length = 0;
    storage = new Map();
    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key: string) => storage.get(key) ?? null),
      setItem: vi.fn((key: string, value: string) => storage.set(key, value)),
      removeItem: vi.fn((key: string) => storage.delete(key)),
      clear: vi.fn(() => storage.clear()),
    });
    audioConstructor = vi.fn(() => {
      const audio = new MockAudio();
      audioInstances.push(audio);
      return audio;
    });
    vi.stubGlobal("Audio", audioConstructor);
    vi.stubGlobal("AudioContext", MockAudioContext);
    vi.stubGlobal("requestAnimationFrame", vi.fn(() => 1));
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("does not create or preload the music file until the user turns it on", () => {
    render(<BackgroundMusic />);

    expect(audioConstructor).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: /unmute background music/i }));

    expect(audioConstructor).toHaveBeenCalledTimes(1);
    expect(audioInstances[0].preload).toBe("none");
    expect(audioInstances[0].play).toHaveBeenCalled();
  });

  it("unmounts without crashing before audio has been created", () => {
    const { unmount } = render(<BackgroundMusic />);

    expect(() => unmount()).not.toThrow();
    expect(audioConstructor).not.toHaveBeenCalled();
  });
});
