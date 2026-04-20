import { useEffect, useRef } from "react";
import { useSettingsStore } from "../stores/settings-store";
import { useUIStore } from "../stores/ui-store";

const MUSIC_BASE = "/sounds/music/";
const GAME_TRACKS = ["track1.ogg", "track2.ogg", "track3.ogg"];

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
      audio.preload = "auto";
      audio.volume = musicVolume;
      audio.muted = musicMuted;
      audioRef.current = audio;

      // When a track ends, pick the next one with cross-fade
      audio.addEventListener("ended", () => {
        const currentScreen = useUIStore.getState().screen;
        if (currentScreen === "game") {
          crossFadeToNextTrack();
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

  const pickRandomTrack = (): string => {
    let nextTrack = GAME_TRACKS[Math.floor(Math.random() * GAME_TRACKS.length)];

    // Avoid consecutive repeats
    while (nextTrack === lastGameTrackRef.current && GAME_TRACKS.length > 1) {
      nextTrack = GAME_TRACKS[Math.floor(Math.random() * GAME_TRACKS.length)];
    }

    lastGameTrackRef.current = nextTrack;
    return nextTrack;
  };

  const fade = (
    startVolume: number,
    endVolume: number,
    duration: number,
    onComplete?: () => void
  ) => {
    if (!audioRef.current) return;

    // Cancel any pending fade
    if (fadeIntervalRef.current !== null) {
      clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }

    const steps = 20;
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
      audioRef.current.volume = startVolume + (endVolume - startVolume) * progress;

      if (step >= steps) {
        clearInterval(fadeIntervalRef.current!);
        fadeIntervalRef.current = null;
        audioRef.current.volume = endVolume;
        onComplete?.();
      }
    }, stepDuration);
  };

  const playTrackWithFadeIn = (trackName: string, fadeInDuration: number) => {
    if (!audioRef.current) return;

    audioRef.current.src = MUSIC_BASE + trackName;
    audioRef.current.volume = 0;
    audioRef.current.play().catch(() => {
      // Autoplay may be blocked; silently ignore
    });

    // Fade in from 0 to target volume
    fade(0, musicVolume, fadeInDuration);
  };

  const crossFadeToNextTrack = () => {
    if (!audioRef.current) return;

    const nextTrack = pickRandomTrack();

    // Create a second audio element for cross-fade
    const newAudio = new Audio();
    newAudio.src = MUSIC_BASE + nextTrack;
    newAudio.volume = 0;
    newAudio.muted = musicMuted;

    // Simultaneous fade out/fade in cross-fade (350ms each)
    const crossFadeDuration = 350;

    // Start new track immediately, but at 0 volume
    newAudio.play().catch(() => {
      // Autoplay blocked; fallback to sequential play
      setTimeout(() => {
        newAudio.play().catch(() => {});
      }, crossFadeDuration);
    });

    // Fade out old track and fade in new track simultaneously
    const steps = 20;
    const stepDuration = crossFadeDuration / steps;
    let step = 0;

    const fadeInterval = window.setInterval(() => {
      if (!audioRef.current) {
        clearInterval(fadeInterval);
        return;
      }

      step++;
      const progress = step / steps;

      // Fade out old
      audioRef.current.volume = musicVolume * (1 - progress);

      // Fade in new (same progress)
      newAudio.volume = musicVolume * progress;

      if (step >= steps) {
        clearInterval(fadeInterval);

        // Switch primary audio element
        audioRef.current.pause();
        audioRef.current = newAudio;

        // Set up ended listener for next transition
        audioRef.current.addEventListener("ended", () => {
          const currentScreen = useUIStore.getState().screen;
          if (currentScreen === "game") {
            crossFadeToNextTrack();
          }
        });

        currentTrackRef.current = MUSIC_BASE + nextTrack;
      }
    }, stepDuration);
  };

  const startGameMusic = () => {
    if (!audioRef.current) return;

    const trackName = pickRandomTrack();
    playTrackWithFadeIn(trackName, 250);
    currentTrackRef.current = MUSIC_BASE + trackName;
  };

  // Handle screen changes
  useEffect(() => {
    if (!audioRef.current) return;

    if (screen === "loading") {
      // Stop any music during loading
      if (audioRef.current.src) {
        fade(audioRef.current.volume, 0, 500, () => {
          if (audioRef.current) {
            audioRef.current.pause();
          }
        });
      }
    } else if (screen === "menu") {
      // Menu: play menu.ogg once (no loop)
      const menuSrc = MUSIC_BASE + "menu.ogg";
      if (currentTrackRef.current !== menuSrc) {
        // Fade out any current track
        fade(audioRef.current.volume, 0, 500, () => {
          if (audioRef.current) {
            audioRef.current.src = menuSrc;
            audioRef.current.loop = false;
            audioRef.current.volume = musicVolume;
            audioRef.current.play().catch(() => {});
          }
        });
        currentTrackRef.current = menuSrc;
      }
    } else if (screen === "game") {
      // Game: fade out menu (1s) then start game track
      const isMenuTrack = currentTrackRef.current && currentTrackRef.current.includes("menu");

      if (currentTrackRef.current === null || isMenuTrack) {
        if (isMenuTrack) {
          // Fade out menu in 1s, then start game music
          fade(audioRef.current.volume, 0, 1000, () => {
            if (audioRef.current) {
              audioRef.current.pause();
              startGameMusic();
            }
          });
        } else {
          // Coming from loading, start game music immediately
          startGameMusic();
        }
      }
    }
  }, [screen]);
}
