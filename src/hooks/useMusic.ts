import { useEffect, useRef } from "react";
import { useSettingsStore } from "../stores/settings-store";

const MUSIC_BASE = "/sounds/music/";

export function useMusic(screen: "loading" | "menu" | "game"): void {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrackRef = useRef<string | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);
  const lastGameTrackRef = useRef<string | null>(null);

  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const musicMuted = useSettingsStore((s) => s.musicMuted);

  // Initialize audio element once
  useEffect(() => {
    if (!audioRef.current) {
      const audio = new Audio();
      audio.loop = false;
      audio.volume = musicVolume;
      audio.muted = musicMuted;
      audioRef.current = audio;

      // When a track ends, pick the next one
      audio.addEventListener("ended", () => {
        if (screen === "game") {
          playNextGameTrack();
        }
      });
    }
  }, []);

  // Update volume/mute state when settings change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = musicVolume;
      audioRef.current.muted = musicMuted;
    }
  }, [musicVolume, musicMuted]);

  // Handle tab visibility
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (audioRef.current) {
        if (document.hidden) {
          audioRef.current.pause();
        } else {
          audioRef.current.play().catch(() => {
            // Autoplay may be blocked; silently ignore
          });
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  const playNextGameTrack = () => {
    if (!audioRef.current) return;

    const tracks = ["track1.ogg", "track2.ogg", "track3.ogg"];
    let nextTrack = tracks[Math.floor(Math.random() * tracks.length)];

    // Avoid consecutive repeats
    while (nextTrack === lastGameTrackRef.current && tracks.length > 1) {
      nextTrack = tracks[Math.floor(Math.random() * tracks.length)];
    }

    lastGameTrackRef.current = nextTrack;
    audioRef.current.src = MUSIC_BASE + nextTrack;
    audioRef.current
      .play()
      .catch(() => {
        // Autoplay may be blocked; silently ignore
      });
  };

  const fadeOutAndSwitch = (nextSrc: string | null) => {
    if (!audioRef.current) return;

    // Cancel any pending fade
    if (fadeIntervalRef.current !== null) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }

    const startVolume = audioRef.current.volume;
    const duration = 500; // ms
    const steps = 10;
    const stepDuration = duration / steps;
    let step = 0;

    fadeIntervalRef.current = window.setInterval(() => {
      if (!audioRef.current) {
        clearInterval(fadeIntervalRef.current!);
        fadeIntervalRef.current = null;
        return;
      }

      step++;
      const progress = step / steps;
      audioRef.current.volume = startVolume * (1 - progress);

      if (step >= steps) {
        clearInterval(fadeIntervalRef.current!);
        fadeIntervalRef.current = null;
        audioRef.current.pause();

        if (nextSrc) {
          audioRef.current.src = nextSrc;
          audioRef.current.volume = musicVolume;
          audioRef.current
            .play()
            .catch(() => {
              // Autoplay may be blocked; silently ignore
            });
        }
      }
    }, stepDuration);
  };

  // Handle screen changes
  useEffect(() => {
    if (!audioRef.current) return;

    if (screen === "loading") {
      // Stop any music during loading
      fadeOutAndSwitch(null);
    } else if (screen === "menu") {
      // Menu: play menu.ogg once
      const menuSrc = MUSIC_BASE + "menu.ogg";
      if (currentTrackRef.current !== menuSrc) {
        fadeOutAndSwitch(menuSrc);
        currentTrackRef.current = menuSrc;
      }
    } else if (screen === "game") {
      // Game: start with a random track
      if (currentTrackRef.current === null) {
        playNextGameTrack();
        currentTrackRef.current = audioRef.current.src;
      }
    }
  }, [screen]);
}
