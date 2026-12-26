export interface PadConfig {
  id: number;
  name: string;
  hotkey: string;
  volume: number;
  ambient: boolean;
  audioUrl?: string;
}

export interface StoredAudio {
  blob: Blob;
  name: string;
}

export interface ShareConfig {
  v: 1;
  playlistUrl: string | null;
  pads: PadConfig[];
}

export type ToastTone = "default" | "success" | "danger";

export interface ToastMessage {
  id: number;
  text: string;
  tone: ToastTone;
}

export type ConfigApplyMode = "merge" | "fresh";

export type PlaylistPlatform = "spotify" | "youtube";

export interface ParsedPlaylist {
  embedUrl: string;
  platform: PlaylistPlatform;
  originalUrl: string;
}
