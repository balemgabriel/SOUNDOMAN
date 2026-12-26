import { del, get, set } from "idb-keyval";
import { PLAYLIST_STORAGE_KEY, PAD_IDS } from "@/lib/constants";
import { normalizePadConfigs, sanitizeAudioUrl } from "@/lib/pads";
import type { PadConfig, StoredAudio } from "@/lib/types";

const PADS_KEY = "soundoman:pads:v1";
const audioKey = (id: number) => `soundoman:audio:v1:${id}`;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

export async function loadPadConfigs(): Promise<PadConfig[] | null> {
  if (!isBrowser()) return null;
  try {
    const stored = await get<unknown>(PADS_KEY);
    return stored === undefined ? null : normalizePadConfigs(stored);
  } catch {
    return null;
  }
}

export async function savePadConfigs(pads: PadConfig[]): Promise<void> {
  if (!isBrowser()) return;
  try {
    await set(PADS_KEY, pads);
  } catch {
    // Storage may be unavailable (private mode / blocked IndexedDB).
  }
}

export async function loadAudio(id: number): Promise<StoredAudio | null> {
  if (!isBrowser()) return null;
  try {
    const stored = await get<StoredAudio>(audioKey(id));
    if (!stored || !(stored.blob instanceof Blob)) return null;
    return stored;
  } catch {
    return null;
  }
}

export async function saveAudio(id: number, audio: StoredAudio): Promise<void> {
  if (!isBrowser()) return;
  try {
    await set(audioKey(id), audio);
  } catch {
    throw new Error("Could not save audio in IndexedDB");
  }
}

export async function deleteAudio(id: number): Promise<void> {
  if (!isBrowser()) return;
  try {
    await del(audioKey(id));
  } catch {
    // Ignore cleanup errors.
  }
}

export async function clearAllAudio(): Promise<void> {
  await Promise.all(PAD_IDS.map((id) => deleteAudio(id)));
}

export function loadPlaylistUrl(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const value = window.localStorage.getItem(PLAYLIST_STORAGE_KEY);
    return sanitizeAudioUrl(value) ?? null;
  } catch {
    return null;
  }
}

export function savePlaylistUrl(url: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (url) {
      window.localStorage.setItem(PLAYLIST_STORAGE_KEY, url);
    } else {
      window.localStorage.removeItem(PLAYLIST_STORAGE_KEY);
    }
  } catch {
    // Ignore localStorage errors.
  }
}
