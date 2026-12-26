# SOUNDOMAN

Neo-brutalist 10-pad soundboard and Spotify / YouTube playlist companion built with Next.js (App Router), TypeScript, and Tailwind CSS.

## Features

- **10 sound pads** with customizable labels, single-key hotkeys (`1`–`0` by default), and chunky volume sliders.
- **Local-first audio storage** — uploaded `.mp3`, `.wav`, and `.ogg` files are saved as Blobs in IndexedDB via `idb-keyval`.
- **Instant overlapping playback** — each trigger spawns an independent `HTMLAudioElement` starting at `0:00`, with an active flash and a global **STOP ALL SOUNDS** panic button.
- **Playlist dock** — paste Spotify or YouTube playlist/video URLs to embed a responsive iframe; current URL is saved in `localStorage`.
- **Shareable config links** — `SHARE / EXPORT LINK` compresses the playlist URL and all pad metadata with `lz-string` into `?config=...`. Visitors can **MERGE** (keep local audio) or **LOAD FRESH PRESET** (clear local clips and upload as prompted).
- **Keyboard-aware** — hotkeys are ignored while typing in inputs/textareas, and clicking a pad's key badge lets you rebind it (Esc cancels).

## Development

```bash
npm install
npm run dev
```

## Verify / Deploy

```bash
npm run typecheck
npm run build
```

Deploy on Vercel using the standard Next.js preset (`npm run build`, output `.next`). No environment variables or external services are required.
