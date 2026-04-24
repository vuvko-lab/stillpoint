import { useEffect, useRef } from "react";
import { useSettingsStore } from "../stores/settings-store";
import { useGameStore } from "../stores/game-store";

// Public assets are served at root with relative paths (itch.io compatible)
const AMBIENT_TRACK = "./sounds/ambient/ville_seppanen-1_g.ogg";
const SYNC_TRACK = "./sounds/ambient/saturns_ring_-_gl0ryt0th3m4ch1n3.ogg";
const MENU_TRACK = "./sounds/music/menu.ogg";
const SYNC_FADE_IN_MS = 500;
const SYNC_FADE_OUT_MS = 1000;

function fadeTo(
  audio: HTMLAudioElement,
  targetVolume: number,
  durationMs: number,
  onComplete?: () => void,
): ReturnType<typeof setInterval> {
  const startVolume = audio.volume;
  const steps = 20;
  const stepMs = durationMs / steps;
  let step = 0;
  const id = setInterval(() => {
    step++;
    audio.volume = startVolume + (targetVolume - startVolume) * (step / steps);
    if (step >= steps) {
      clearInterval(id);
      audio.volume = targetVolume;
      onComplete?.();
    }
  }, stepMs);
  return id;
}

export function useMusic(screen: "loading" | "menu" | "game"): void {
  const musicVolume = useSettingsStore((s) => s.musicVolume);
  const musicMuted = useSettingsStore((s) => s.musicMuted);
  const musicPauseOnFocusLost = useSettingsStore((s) => s.musicPauseOnFocusLost);
  const gamePhase = useGameStore((s) => s.state.phase);

  const mainRef = useRef<HTMLAudioElement | null>(null);
  const syncRef = useRef<HTMLAudioElement | null>(null);
  const menuRef = useRef<HTMLAudioElement | null>(null);
  const mainFadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncFadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const menuFadeRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startedRef = useRef(false);

  // Create audio elements once
  useEffect(() => {
    const main = new Audio(AMBIENT_TRACK);
    main.loop = true;
    main.preload = "auto";
    main.volume = 0;
    main.muted = musicMuted;
    mainRef.current = main;

    const sync = new Audio(SYNC_TRACK);
    sync.loop = true;
    sync.preload = "auto";
    sync.volume = 0;
    sync.muted = musicMuted;
    syncRef.current = sync;

    const menu = new Audio(MENU_TRACK);
    menu.loop = false;
    menu.preload = "auto";
    menu.volume = 0;
    menu.muted = musicMuted;
    menuRef.current = menu;

    return () => {
      main.pause();
      sync.pause();
      menu.pause();
      if (mainFadeRef.current) clearInterval(mainFadeRef.current);
      if (syncFadeRef.current) clearInterval(syncFadeRef.current);
      if (menuFadeRef.current) clearInterval(menuFadeRef.current);
    };
  }, []);

  // Sync mute state
  useEffect(() => {
    if (mainRef.current) mainRef.current.muted = musicMuted;
    if (syncRef.current) syncRef.current.muted = musicMuted;
    if (menuRef.current) menuRef.current.muted = musicMuted;
  }, [musicMuted]);

  // Handle tab visibility
  useEffect(() => {
    const onVisibility = () => {
      if (!musicPauseOnFocusLost || !mainRef.current) return;
      if (document.hidden) {
        mainRef.current.pause();
        syncRef.current?.pause();
        menuRef.current?.pause();
      } else {
        mainRef.current.play().catch(() => {});
        if (syncRef.current && syncRef.current.volume > 0) {
          syncRef.current.play().catch(() => {});
        }
        if (menuRef.current && menuRef.current.volume > 0) {
          menuRef.current.play().catch(() => {});
        }
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [musicPauseOnFocusLost]);

  // Start/stop ambient and menu music on screen transitions
  useEffect(() => {
    const main = mainRef.current;
    const menu = menuRef.current;
    const sync = syncRef.current;
    if (!main || !menu) return;

    if (screen === "game" && !startedRef.current) {
      startedRef.current = true;
      // Fade out menu music if playing
      if (menuFadeRef.current) clearInterval(menuFadeRef.current);
      menuFadeRef.current = fadeTo(menu, 0, 500, () => menu.pause());
      // Fade in ambient
      main.volume = 0;
      main.play().catch(() => {});
      if (mainFadeRef.current) clearInterval(mainFadeRef.current);
      mainFadeRef.current = fadeTo(main, musicVolume, 1000);
    } else if (screen === "menu") {
      startedRef.current = false;
      // Fade out ambient and sync
      if (mainFadeRef.current) clearInterval(mainFadeRef.current);
      mainFadeRef.current = fadeTo(main, 0, 500, () => main.pause());
      if (sync) {
        if (syncFadeRef.current) clearInterval(syncFadeRef.current);
        syncFadeRef.current = fadeTo(sync, 0, 300, () => sync.pause());
      }
      // Start menu music (autoplay policy may block — handled below)
      menu.currentTime = 0;
      menu.volume = 0;
      const p = menu.play();
      if (p) p.catch(() => {});
      if (menuFadeRef.current) clearInterval(menuFadeRef.current);
      menuFadeRef.current = fadeTo(menu, musicVolume, 500);
    } else if (screen === "loading") {
      startedRef.current = false;
      if (mainFadeRef.current) clearInterval(mainFadeRef.current);
      mainFadeRef.current = fadeTo(main, 0, 300, () => main.pause());
      if (menuFadeRef.current) clearInterval(menuFadeRef.current);
      menuFadeRef.current = fadeTo(menu, 0, 300, () => menu.pause());
    }
  }, [screen]);

  // Browsers block audio until a user gesture. Register a one-shot
  // listener at mount and replay whichever track matches the current
  // screen. We reach into refs instead of closure so the latest
  // screen/muted values are visible even though deps are empty.
  const screenRef = useRef(screen);
  screenRef.current = screen;
  const musicMutedRef = useRef(musicMuted);
  musicMutedRef.current = musicMuted;
  useEffect(() => {
    let done = false;
    const retry = () => {
      if (done) return;
      done = true;
      const main = mainRef.current;
      const menu = menuRef.current;
      const cur = screenRef.current;
      if (cur === "menu" && menu) {
        menu.play().catch(() => {});
      } else if (cur === "game" && main && !musicMutedRef.current) {
        main.play().catch(() => {});
      }
      window.removeEventListener("pointerdown", retry, true);
      window.removeEventListener("keydown", retry, true);
      window.removeEventListener("touchstart", retry, true);
    };
    window.addEventListener("pointerdown", retry, true);
    window.addEventListener("keydown", retry, true);
    window.addEventListener("touchstart", retry, true);
    return () => {
      done = true;
      window.removeEventListener("pointerdown", retry, true);
      window.removeEventListener("keydown", retry, true);
      window.removeEventListener("touchstart", retry, true);
    };
  }, []);

  // Handle sync phase: dim ambient, fade in sync track; restore on exit
  useEffect(() => {
    const main = mainRef.current;
    const sync = syncRef.current;
    if (!main || !sync || screen !== "game") return;

    if (gamePhase === "sync") {
      // Dim ambient immediately
      if (mainFadeRef.current) clearInterval(mainFadeRef.current);
      mainFadeRef.current = fadeTo(main, 0, SYNC_FADE_IN_MS);

      // Fade in sync track
      if (syncFadeRef.current) clearInterval(syncFadeRef.current);
      sync.currentTime = 0;
      sync.volume = 0;
      sync.play().catch(() => {});
      syncFadeRef.current = fadeTo(sync, musicVolume, SYNC_FADE_IN_MS);
    } else {
      // Fade out sync track
      if (syncFadeRef.current) clearInterval(syncFadeRef.current);
      syncFadeRef.current = fadeTo(sync, 0, SYNC_FADE_OUT_MS, () => sync.pause());

      // Restore ambient (only if game is active)
      if (startedRef.current) {
        if (mainFadeRef.current) clearInterval(mainFadeRef.current);
        mainFadeRef.current = fadeTo(main, musicVolume, SYNC_FADE_OUT_MS);
      }
    }
  }, [gamePhase, screen]);

  // Live-update ambient volume when settings change (skip during sync)
  useEffect(() => {
    const main = mainRef.current;
    if (!main || screen !== "game") return;
    if (gamePhase === "sync") return;
    if (mainFadeRef.current) clearInterval(mainFadeRef.current);
    main.volume = musicVolume;
  }, [musicVolume, screen, gamePhase]);
}
