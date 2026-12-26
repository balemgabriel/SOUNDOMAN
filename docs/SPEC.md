# Functional Specification

## 1. Layout & Sections
Single-page dashboard divided into 3 clear blocks:
1. **Top Bar:** App title, "Share / Export Link" button (copies URL to clipboard with visual toast feedback), and "Stop All Sounds" panic button.
2. **Soundboard Grid (10 Slots):** 10 customizable sound pads (`0` to `9` default hotkeys).
3. **Music Playlist Dock:** Input bar to paste a Spotify or YouTube playlist URL + embedded responsive player.

## 2. Soundboard Pad Features (10 Pads)
Each of the 10 pads must store:
- `id`: 0–9
- `name`: Custom label (default: `PAD 01` ... `PAD 10`)
- `hotkey`: Single keyboard key (default: `1` through `0`), editable by clicking a key-bind badge and pressing a key.
- `volume`: Float `0.0` to `1.0` (controlled via a chunky neo-brutalist range slider on the pad).
- `audioBlob`: Stored in IndexedDB via `idb-keyval` (supports `.mp3`, `.wav`, `.ogg`).
- `audioUrl` (optional): Fallback external URL if imported via share link without local file.

### Pad Interactions
- **Trigger:** Clicking the main pad area OR pressing its assigned `hotkey` plays the sound immediately from `0:00`. Show a visual active flash while playing.
- **Edit Mode / Controls on Pad:**
  - Upload audio button (file picker).
  - Inline editable name.
  - Hotkey badge (click to rebind).
  - Volume slider (`0%` to `100%`).
  - Clear/reset pad button.

## 3. Music Playlist Player (Spotify & YouTube)
- Input field accepting any Spotify playlist URL (`open.spotify.com/playlist/...`) or YouTube playlist/video URL (`youtube.com/playlist?list=...` or `youtu.be/...`).
- Automatically parse the URL and render the appropriate `<iframe>` embed (`https://open.spotify.com/embed/playlist/{id}` or `https://www.youtube.com/embed/videoseries?list={id}`).
- Persist the current playlist URL in `localStorage`.

## 4. State Sharing via URL (`?config=...`)
- Clicking **"Export Link"** serializes:
  - Current Playlist URL
  - Array of the 10 pads' metadata (`name`, `hotkey`, `volume`, and `audioUrl` if external).
- Compress the JSON string using `lz-string` (`compressToEncodedURIComponent`) and append it to `window.location.origin + '?config=' + compressed`.
- Copy to clipboard and show `"LINK COPIED!"`.
- On initial page load, if `?config=` is present in the URL, decode it, apply the playlist and pad configurations (preserving any existing local IndexedDB audio blobs if the user clicks "Merge" or loading as a fresh preset with upload prompts on empty pads).
