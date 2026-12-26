import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { normalizePadConfigs, sanitizeAudioUrl } from "@/lib/pads";
import type { PadConfig, ShareConfig } from "@/lib/types";

export const CONFIG_QUERY_PARAM = "config";

export function buildShareConfig(
  playlistUrl: string | null,
  pads: PadConfig[],
): ShareConfig {
  return {
    v: 1,
    playlistUrl: sanitizeAudioUrl(playlistUrl) ?? null,
    pads: pads.map((pad) => ({
      id: pad.id,
      name: pad.name,
      hotkey: pad.hotkey,
      volume: pad.volume,
      ambient: pad.ambient,
      ...(sanitizeAudioUrl(pad.audioUrl)
        ? { audioUrl: sanitizeAudioUrl(pad.audioUrl) }
        : {}),
    })),
  };
}

export function encodeShareConfig(config: ShareConfig): string {
  return compressToEncodedURIComponent(JSON.stringify(config));
}

export function buildShareUrl(config: ShareConfig): string {
  const origin =
    typeof window !== "undefined"
      ? `${window.location.origin}${window.location.pathname}`
      : "";
  return `${origin}?${CONFIG_QUERY_PARAM}=${encodeShareConfig(config)}`;
}

export function decodeShareConfig(raw: string): ShareConfig | null {
  if (!raw.trim()) return null;
  try {
    const json = decompressFromEncodedURIComponent(raw);
    if (!json) return null;
    const parsed: unknown = JSON.parse(json);
    if (typeof parsed !== "object" || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    const playlist =
      typeof record.playlistUrl === "string"
        ? sanitizeAudioUrl(record.playlistUrl)
        : null;

    return {
      v: 1,
      playlistUrl: playlist ?? null,
      pads: normalizePadConfigs(record.pads),
    };
  } catch {
    return null;
  }
}

export function readConfigFromUrl(): ShareConfig | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get(
    CONFIG_QUERY_PARAM,
  );
  return raw ? decodeShareConfig(raw) : null;
}

export function clearConfigFromUrl(): void {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete(CONFIG_QUERY_PARAM);
  window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy copy method.
    }
  }

  if (typeof document === "undefined") return false;
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
