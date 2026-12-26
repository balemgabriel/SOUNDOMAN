# Project: Neo-Brutalist Audio & Soundboard Companion

## Tech Stack
- Framework: Next.js (App Router), TypeScript
- Styling: Tailwind CSS
- Icons: lucide-react
- Local Storage (Audio Blobs): idb-keyval
- URL Compression (Share Link): lz-string

## Aesthetic & UI Guidelines (Neo-Brutalism)
- **Colors:** High-contrast palette. Off-white/cream background (`#F4F3EE`), pure black borders (`#000000`), and vibrant accent colors per pad/section (acid lime `#C3F53C`, electric yellow `#FFDE00`, hot pink `#FF5D8F`, cyan `#00E5FF`).
- **Borders & Shadows:** Thick solid black borders (`border-2` or `border-4 border-black`) on all cards, buttons, and inputs. Hard, unblurred offset drop shadows (`shadow-[4px_4px_0px_0px_#000]`).
- **Interactions:** Active press states MUST translate the element into its shadow (`active:translate-x-[3px] active:translate-y-[3px] active:shadow-none transition-all`).
- **Typography:** Bold, uppercase display headers (`font-black tracking-tight uppercase`) paired with monospace (`font-mono`) for keyboard shortcuts, volume percentages, and URLs.
- **Responsiveness:** Mobile-first grid. 2 columns of sound pads on mobile (`grid-cols-2`), 5 columns on desktop (`md:grid-cols-5`). Touch-friendly targets (min 48px height).

## Coding Rules
- Keep components modular under `src/components/`.
- Handle Web Audio / HTML5 Audio cleanly so multiple soundboard clips can overlap or re-trigger instantly on rapid clicks/keypresses (`audio.currentTime = 0`).
- Disable keyboard shortcut triggers when the user is typing inside an `<input>` or `<textarea>`.
