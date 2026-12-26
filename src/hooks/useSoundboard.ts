"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AudioEngine } from "@/lib/audio-engine";
import {
  ALLOWED_AUDIO_EXTENSIONS,
  PAD_COUNT,
  PAD_IDS,
} from "@/lib/constants";
import {
  clampVolume,
  createDefaultPads,
  defaultPadName,
  isBindableKeyboardEvent,
  normalizeHotkey,
  normalizePadConfigs,
  resolveHotkeyConflicts,
} from "@/lib/pads";
import { parsePlaylistUrl } from "@/lib/playlist";
import {
  buildShareConfig,
  buildShareUrl,
  clearConfigFromUrl,
  copyToClipboard,
  readConfigFromUrl,
} from "@/lib/share";
import {
  clearAllAudio,
  deleteAudio,
  loadAudio,
  loadPadConfigs,
  loadPlaylistUrl,
  saveAudio,
  savePadConfigs,
  savePlaylistUrl,
} from "@/lib/storage";
import type {
  ConfigApplyMode,
  PadConfig,
  ParsedPlaylist,
  ShareConfig,
  StoredAudio,
  ToastMessage,
  ToastTone,
} from "@/lib/types";

export interface PadAudioMeta {
  hasAudio: boolean;
  name: string | null;
}

type PadAudioMetaMap = Record<number, PadAudioMeta>;

function emptyAudioMeta(): PadAudioMetaMap {
  return Object.fromEntries(
    PAD_IDS.map((id) => [id, { hasAudio: false, name: null }]),
  ) as PadAudioMetaMap;
}

function isAllowedAudioFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const hasAllowedExtension = ALLOWED_AUDIO_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext),
  );
  const allowedMimeTypes = new Set([
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/x-wav",
    "audio/wave",
    "audio/ogg",
    "application/ogg",
  ]);
  return hasAllowedExtension || allowedMimeTypes.has(file.type.toLowerCase());
}

export function useSoundboard(options?: {
  onAudioElement?: (element: HTMLAudioElement) => void;
}) {
  const [pads, setPads] = useState<PadConfig[]>(createDefaultPads);
  const [audioMeta, setAudioMeta] = useState<PadAudioMetaMap>(emptyAudioMeta);
  const [activePads, setActivePads] = useState<boolean[]>(
    () => Array<boolean>(PAD_COUNT).fill(false),
  );
  const [rebindingId, setRebindingId] = useState<number | null>(null);
  const [playlistUrl, setPlaylistUrlState] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [pendingConfig, setPendingConfig] = useState<ShareConfig | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const engineRef = useRef<AudioEngine | null>(null);
  const padsRef = useRef<PadConfig[]>(pads);
  const activePadsRef = useRef<boolean[]>(activePads);
  const blobsRef = useRef<Map<number, StoredAudio>>(new Map());
  const toastIdRef = useRef(0);
  const toastTimersRef = useRef<number[]>([]);
  const audioTapRef = useRef(options?.onAudioElement);
  audioTapRef.current = options?.onAudioElement;

  const pushToast = useCallback((text: string, tone: ToastTone = "default") => {
    const id = ++toastIdRef.current;
    setToasts((current) => [...current.slice(-2), { id, text, tone }]);
    const timer = window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id));
    }, 2800);
    toastTimersRef.current.push(timer);
  }, []);

  const updatePads = useCallback(
    (updater: (current: PadConfig[]) => PadConfig[]) => {
      const next = updater(padsRef.current);
      padsRef.current = next;
      setPads(next);
    },
    [],
  );

  // Hydrate IndexedDB, localStorage, and any incoming ?config= share link.
  useEffect(() => {
    let cancelled = false;

    const engine = new AudioEngine({
      onActiveChange: (padId, playing) => {
        setActivePads((current) => {
          if (current[padId] === playing) return current;
          const next = [...current];
          next[padId] = playing;
          activePadsRef.current = next;
          return next;
        });
      },
      onError: (message) => pushToast(message, "danger"),
      onAudioElement: (element) => audioTapRef.current?.(element),
    });
    engineRef.current = engine;

    async function hydrate() {
      const [storedPads, ...storedAudios] = await Promise.all([
        loadPadConfigs(),
        ...PAD_IDS.map((id) => loadAudio(id)),
      ]);

      if (cancelled) return;

      const initialPads = storedPads ?? createDefaultPads();
      padsRef.current = initialPads;
      setPads(initialPads);
      setPlaylistUrlState(loadPlaylistUrl());

      const meta = emptyAudioMeta();
      PAD_IDS.forEach((id, index) => {
        const audio = storedAudios[index];
        if (audio) {
          blobsRef.current.set(id, audio);
          engine.setBlobSource(id, audio.blob);
          meta[id] = { hasAudio: true, name: audio.name };
        }
      });
      setAudioMeta(meta);
      setHydrated(true);

      const shared = readConfigFromUrl();
      if (shared) setPendingConfig(shared);
    }

    void hydrate();

    return () => {
      cancelled = true;
      engine.dispose();
      engineRef.current = null;
      for (const timer of toastTimersRef.current) {
        window.clearTimeout(timer);
      }
      toastTimersRef.current = [];
    };
  }, [pushToast]);

  useEffect(() => {
    if (hydrated) void savePadConfigs(pads);
  }, [pads, hydrated]);

  useEffect(() => {
    if (hydrated) savePlaylistUrl(playlistUrl);
  }, [playlistUrl, hydrated]);

  const triggerPad = useCallback(
    (id: number) => {
      const pad = padsRef.current[id];
      const engine = engineRef.current;
      if (!pad || !engine) return;

      const storedAudio = blobsRef.current.get(id);
      const source = storedAudio?.blob ?? pad.audioUrl ?? null;
      const started = engine.play(id, source, pad.volume, {
        loop: pad.ambient,
      });

      if (!started) {
        pushToast(`${pad.name.toUpperCase()} EMPTY — UPLOAD A SOUND`, "danger");
      }
    },
    [pushToast],
  );

  const cancelRebind = useCallback(() => setRebindingId(null), []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented) return;
      if (pendingConfig !== null) return;

      if (rebindingId !== null) {
        event.preventDefault();
        if (event.key === "Escape") {
          cancelRebind();
          pushToast("KEY BIND CANCELLED");
          return;
        }
        if (!isBindableKeyboardEvent(event)) return;
        const key = normalizeHotkey(event.key);
        if (!key) return;

        updatePads((current) =>
          resolveHotkeyConflicts(current, rebindingId, key),
        );
        setRebindingId(null);
        pushToast(`HOTKEY BOUND: ${key.toUpperCase()}`, "success");
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (target) {
        if (target.isContentEditable) return;
        const tag = target.tagName;
        if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      }

      const key = normalizeHotkey(event.key);
      if (!key) return;

      const matchedPad = padsRef.current.find((pad) => pad.hotkey === key);
      if (!matchedPad) return;

      event.preventDefault();
      triggerPad(matchedPad.id);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [pendingConfig, rebindingId, cancelRebind, pushToast, triggerPad, updatePads]);

  const uploadAudio = useCallback(
    async (id: number, file: File) => {
      if (!isAllowedAudioFile(file)) {
        pushToast("UNSUPPORTED FILE — USE .MP3, .WAV OR .OGG", "danger");
        return;
      }

      const padLabel = padsRef.current[id]?.name ?? defaultPadName(id);
      try {
        const audio: StoredAudio = { blob: file, name: file.name };
        await saveAudio(id, audio);
        blobsRef.current.set(id, audio);
        engineRef.current?.setBlobSource(id, file);
        setAudioMeta((current) => ({
          ...current,
          [id]: { hasAudio: true, name: file.name },
        }));
        pushToast(`${padLabel.toUpperCase()} LOADED`, "success");
      } catch {
        pushToast("COULD NOT SAVE AUDIO IN THIS BROWSER", "danger");
      }
    },
    [pushToast],
  );

  const clearPad = useCallback(
    async (id: number) => {
      await deleteAudio(id);
      blobsRef.current.delete(id);
      engineRef.current?.setBlobSource(id, null);
      setAudioMeta((current) => ({
        ...current,
        [id]: { hasAudio: false, name: null },
      }));
      updatePads((current) =>
        normalizePadConfigs(
          current.map((pad) =>
            pad.id === id ? createDefaultPads()[id] : pad,
          ),
        ),
      );
      if (rebindingId === id) setRebindingId(null);
      pushToast(`${defaultPadName(id)} RESET`);
    },
    [pushToast, rebindingId, updatePads],
  );

  const setPadName = useCallback(
    (id: number, name: string) => {
      updatePads((current) =>
        current.map((pad) =>
          pad.id === id ? { ...pad, name: name.slice(0, 32) } : pad,
        ),
      );
    },
    [updatePads],
  );

  const setPadVolume = useCallback(
    (id: number, volume: number) => {
      const clamped = clampVolume(volume);
      updatePads((current) =>
        current.map((pad) =>
          pad.id === id ? { ...pad, volume: clamped } : pad,
        ),
      );
      engineRef.current?.setVolume(id, clamped);
    },
    [updatePads],
  );

  const setPadAmbient = useCallback(
    (id: number, ambient: boolean) => {
      updatePads((current) =>
        current.map((pad) => (pad.id === id ? { ...pad, ambient } : pad)),
      );

      const pad = padsRef.current[id];
      const engine = engineRef.current;
      if (!pad || !engine || !activePadsRef.current[id]) return;

      if (ambient) {
        const storedAudio = blobsRef.current.get(id);
        const source = storedAudio?.blob ?? pad.audioUrl ?? null;
        engine.play(id, source, pad.volume, { loop: true });
      } else {
        engine.stopPad(id);
      }
    },
    [updatePads],
  );

  const beginRebind = useCallback(
    (id: number) => {
      setRebindingId(id);
      pushToast(`PRESS ANY KEY TO BIND PAD ${String(id + 1).padStart(2, "0")} (ESC TO CANCEL)`);
    },
    [pushToast],
  );

  const stopAll = useCallback(() => {
    engineRef.current?.stopAll();
    pushToast("ALL SOUNDS STOPPED!", "danger");
  }, [pushToast]);

  const exportLink = useCallback(async () => {
    const shareUrl = buildShareUrl(
      buildShareConfig(playlistUrl, padsRef.current),
    );
    const copied = await copyToClipboard(shareUrl);
    pushToast(
      copied ? "LINK COPIED!" : "COPY FAILED — CHECK CLIPBOARD ACCESS",
      copied ? "success" : "danger",
    );
  }, [playlistUrl, pushToast]);

  const setPlaylistUrl = useCallback((url: string | null) => {
    setPlaylistUrlState(url);
  }, []);

  const applyPendingConfig = useCallback(
    async (mode: ConfigApplyMode) => {
      if (!pendingConfig) return;

      if (mode === "fresh") {
        await clearAllAudio();
        blobsRef.current.clear();
        for (const id of PAD_IDS) {
          engineRef.current?.setBlobSource(id, null);
        }
        setAudioMeta(emptyAudioMeta());
        updatePads(() => pendingConfig.pads);
        setPlaylistUrlState(pendingConfig.playlistUrl);
      } else {
        updatePads(() => pendingConfig.pads);
        if (pendingConfig.playlistUrl) {
          setPlaylistUrlState(pendingConfig.playlistUrl);
        }
      }

      setPendingConfig(null);
      clearConfigFromUrl();
      pushToast(
        mode === "fresh"
          ? "FRESH PRESET LOADED!"
          : "CONFIG MERGED — LOCAL AUDIO KEPT",
        "success",
      );
    },
    [pendingConfig, pushToast, updatePads],
  );

  const dismissPendingConfig = useCallback(() => {
    setPendingConfig(null);
    clearConfigFromUrl();
    pushToast("SHARED CONFIG IGNORED");
  }, [pushToast]);

  const parsedPlaylist: ParsedPlaylist | null = playlistUrl
    ? parsePlaylistUrl(playlistUrl)
    : null;

  return {
    pads,
    audioMeta,
    activePads,
    rebindingId,
    playlistUrl,
    parsedPlaylist,
    toasts,
    pendingConfig,
    hydrated,
    notify: pushToast,
    triggerPad,
    uploadAudio,
    clearPad,
    setPadName,
    setPadVolume,
    setPadAmbient,
    beginRebind,
    cancelRebind,
    stopAll,
    exportLink,
    setPlaylistUrl,
    applyPendingConfig,
    dismissPendingConfig,
  };
}
