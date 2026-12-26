import { DEFAULT_HOTKEYS, PAD_IDS } from "@/lib/constants";
import type { PadConfig } from "@/lib/types";

export function clampVolume(value: unknown): number {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return 1;
  return Math.min(1, Math.max(0, numeric));
}

export function defaultPadName(id: number): string {
  return `PAD ${String(id + 1).padStart(2, "0")}`;
}

export function createDefaultPads(): PadConfig[] {
  return PAD_IDS.map((id) => ({
    id,
    name: defaultPadName(id),
    hotkey: DEFAULT_HOTKEYS[id],
    volume: 1,
    ambient: false,
  }));
}

const IGNORED_KEYS = new Set([
  "shift",
  "control",
  "alt",
  "meta",
  "tab",
  "enter",
  "escape",
  "backspace",
  "delete",
  "capslock",
  "contextmenu",
  "dead",
  "process",
  "unidentified",
]);

export function normalizeHotkey(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const key = value.trim().toLowerCase();
  if (key.length !== 1) return null;
  if (IGNORED_KEYS.has(key)) return null;
  if (/[\x00-\x1f\x7f]/.test(key)) return null;
  return key;
}

export function isBindableKeyboardEvent(event: KeyboardEvent): boolean {
  if (event.ctrlKey || event.metaKey || event.altKey) return false;
  return normalizeHotkey(event.key) !== null;
}

export function sanitizeAudioUrl(value: unknown): string | undefined {
  if (typeof value !== "string" || value.trim().length === 0) return undefined;
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return undefined;
    }
    return parsed.toString();
  } catch {
    return undefined;
  }
}

export function normalizePadConfig(
  raw: unknown,
  index: number,
): PadConfig {
  const input =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {};

  const name =
    typeof input.name === "string" && input.name.trim().length > 0
      ? input.name.trim().slice(0, 32)
      : defaultPadName(index);

  const hotkey = normalizeHotkey(input.hotkey) ?? DEFAULT_HOTKEYS[index];

  return {
    id: index,
    name,
    hotkey,
    volume: clampVolume(input.volume),
    ambient: input.ambient === true,
    ...(sanitizeAudioUrl(input.audioUrl)
      ? { audioUrl: sanitizeAudioUrl(input.audioUrl) }
      : {}),
  };
}

export function normalizePadConfigs(raw: unknown): PadConfig[] {
  const defaults = createDefaultPads();
  if (!Array.isArray(raw)) return defaults;

  const pads = defaults.map((fallback, index) =>
    normalizePadConfig(raw[index], index),
  );

  // Guarantee unique hotkeys in a loaded/saved configuration.
  const seen = new Set<string>();
  for (const pad of pads) {
    if (seen.has(pad.hotkey)) {
      pad.hotkey = findFreeHotkey(seen, DEFAULT_HOTKEYS[pad.id]);
    }
    seen.add(pad.hotkey);
  }

  return pads;
}

export function findFreeHotkey(
  used: Set<string>,
  preferred?: string,
): string {
  if (preferred && !used.has(preferred)) return preferred;
  const candidates = [...DEFAULT_HOTKEYS, ..."qwertyuiopasdfghjklzxcvbnm"];
  for (const candidate of candidates) {
    if (!used.has(candidate)) return candidate;
  }
  return String(Math.floor(Math.random() * 10));
}

export function resolveHotkeyConflicts(
  pads: PadConfig[],
  targetId: number,
  newHotkey: string,
): PadConfig[] {
  const previousHotkey = pads[targetId]?.hotkey;
  return normalizePadConfigs(
    pads.map((pad) => {
      if (pad.id === targetId) return { ...pad, hotkey: newHotkey };
      if (pad.hotkey === newHotkey) {
        return {
          ...pad,
          hotkey:
            previousHotkey && previousHotkey !== newHotkey
              ? previousHotkey
              : findFreeHotkey(new Set([newHotkey])),
        };
      }
      return pad;
    }),
  );
}
