export const PAD_COUNT = 10;

export const PAD_IDS: readonly number[] = Array.from(
  { length: PAD_COUNT },
  (_, index) => index,
);

export const DEFAULT_HOTKEYS: readonly string[] = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "0",
];

export const PAD_ACCENTS: readonly string[] = [
  "#C3F53C",
  "#FFDE00",
  "#FF5D8F",
  "#00E5FF",
];

export const PALETTE = {
  cream: "#F4F3EE",
  black: "#000000",
  lime: "#C3F53C",
  yellow: "#FFDE00",
  pink: "#FF5D8F",
  cyan: "#00E5FF",
} as const;

export const PRESS_STATE =
  "active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all";

export const ALLOWED_AUDIO_EXTENSIONS: readonly string[] = [
  ".mp3",
  ".wav",
  ".ogg",
];

export const PLAYLIST_STORAGE_KEY = "soundoman:playlist:v1";
