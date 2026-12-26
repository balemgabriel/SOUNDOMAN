import type { ParsedPlaylist, PlaylistPlatform } from "@/lib/types";

const YOUTUBE_ID = /^[A-Za-z0-9_-]{6,20}$/;
const SPOTIFY_ID = /^[A-Za-z0-9]{10,40}$/;

function normalizeInputUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  let candidate = trimmed;
  if (/^[\w.-]+\.[a-z]{2,}(\/|$|\?)/i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url;
  } catch {
    return null;
  }
}

function isHost(url: URL, ...hosts: string[]): boolean {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  return hosts.includes(host);
}

function parseSpotify(url: URL): ParsedPlaylist | null {
  const parts = url.pathname.split("/").filter(Boolean);
  const resource = parts[0]?.toLowerCase();
  const id = parts[1];

  if (
    (resource === "playlist" || resource === "album" || resource === "track") &&
    id &&
    SPOTIFY_ID.test(id)
  ) {
    return {
      embedUrl: `https://open.spotify.com/embed/${resource}/${id}`,
      platform: "spotify",
      originalUrl: url.toString(),
    };
  }

  return null;
}

function parseYouTube(url: URL): ParsedPlaylist | null {
  const list = url.searchParams.get("list");
  const validList = list && /^[A-Za-z0-9_-]+$/.test(list) ? list : null;
  const indexRaw = url.searchParams.get("index");
  const validIndex =
    indexRaw && /^\d{1,4}$/.test(indexRaw) ? indexRaw : null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be") {
    const videoId = url.pathname.split("/").filter(Boolean)[0];
    if (videoId && YOUTUBE_ID.test(videoId)) {
      const params = new URLSearchParams();
      if (validList) {
        params.set("list", validList);
        if (validIndex) params.set("index", validIndex);
      }
      params.set("rel", "0");
      return {
        embedUrl: `https://www.youtube.com/embed/${videoId}?${params.toString()}`,
        platform: "youtube",
        originalUrl: url.toString(),
      };
    }
  }

  if (
    isHost(
      url,
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtube-nocookie.com",
    )
  ) {
    const parts = url.pathname.split("/").filter(Boolean);
    const videoIdFromPath =
      parts[0] === "embed" || parts[0] === "shorts" || parts[0] === "live"
        ? parts[1]
        : undefined;
    const videoId = url.searchParams.get("v") ?? videoIdFromPath;

    if (videoId && YOUTUBE_ID.test(videoId)) {
      const params = new URLSearchParams();
      if (validList) {
        params.set("list", validList);
        if (validIndex) params.set("index", validIndex);
      }
      params.set("rel", "0");
      return {
        embedUrl: `https://www.youtube.com/embed/${videoId}?${params.toString()}`,
        platform: "youtube",
        originalUrl: url.toString(),
      };
    }

    if (validList && (parts[0] === "playlist" || parts[0] === "watch")) {
      const params = new URLSearchParams();
      params.set("list", validList);
      if (validIndex) params.set("index", validIndex);
      return {
        embedUrl: `https://www.youtube.com/embed/videoseries?${params.toString()}`,
        platform: "youtube",
        originalUrl: url.toString(),
      };
    }
  }

  return null;
}

export function parsePlaylistUrl(input: string): ParsedPlaylist | null {
  const url = normalizeInputUrl(input);
  if (!url) return null;

  if (isHost(url, "open.spotify.com", "playlist.com", "spotify.com")) {
    return parseSpotify(url);
  }

  const spotifyScheme = /^spotify:(playlist|album|track):([A-Za-z0-9]+)$/i.exec(
    input.trim(),
  );
  if (spotifyScheme && SPOTIFY_ID.test(spotifyScheme[2])) {
    const resource = spotifyScheme[1].toLowerCase();
    const id = spotifyScheme[2];
    return {
      embedUrl: `https://open.spotify.com/embed/${resource}/${id}`,
      platform: "spotify",
      originalUrl: `https://open.spotify.com/${resource}/${id}`,
    };
  }

  if (
    isHost(
      url,
      "youtu.be",
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtube-nocookie.com",
    )
  ) {
    return parseYouTube(url);
  }

  return null;
}

export function platformLabel(platform: PlaylistPlatform): string {
  return platform === "spotify" ? "SPOTIFY" : "YOUTUBE";
}
