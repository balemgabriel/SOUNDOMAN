"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  ExternalLink,
  Music2,
  Radio,
  X,
} from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";
import { parsePlaylistUrl, platformLabel } from "@/lib/playlist";
import type { ParsedPlaylist } from "@/lib/types";

interface PlaylistDockProps {
  playlistUrl: string | null;
  parsedPlaylist: ParsedPlaylist | null;
  onUrlChange: (url: string | null) => void;
}

export function PlaylistDock({
  playlistUrl,
  parsedPlaylist,
  onUrlChange,
}: PlaylistDockProps) {
  const [inputValue, setInputValue] = useState(playlistUrl ?? "");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setInputValue(playlistUrl ?? "");
  }, [playlistUrl]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = inputValue.trim();

    if (!trimmed) {
      setError(null);
      onUrlChange(null);
      return;
    }

    const parsed = parsePlaylistUrl(trimmed);
    if (!parsed) {
      setError("UNRECOGNIZED URL — PASTE A SPOTIFY OR YOUTUBE PLAYLIST LINK");
      return;
    }

    setError(null);
    setInputValue(parsed.originalUrl);
    onUrlChange(parsed.originalUrl);
  }

  function handleClear() {
    setInputValue("");
    setError(null);
    onUrlChange(null);
  }

  return (
    <section aria-labelledby="playlist-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-black uppercase tracking-[0.2em]">
            02 / MUSIC DOCK
          </p>
          <h2
            id="playlist-heading"
            className="font-display text-2xl font-black uppercase tracking-tight sm:text-3xl"
          >
            PLAYLIST PLAYER
          </h2>
        </div>
        <div className="flex items-center gap-2 border-2 border-black bg-[#FF5D8F] px-3 py-1.5 font-mono text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)]">
          <Radio className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          SPOTIFY + YOUTUBE
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={inputValue}
            onChange={(event) => {
              setInputValue(event.target.value);
              if (error) setError(null);
            }}
            placeholder="PASTE SPOTIFY OR YOUTUBE PLAYLIST URL..."
            aria-label="Spotify or YouTube playlist URL"
            spellCheck={false}
            className="min-h-[52px] w-full flex-1 border-4 border-black bg-[var(--surface)] px-3 font-mono text-xs font-bold uppercase shadow-[4px_4px_0px_0px_var(--shadow)] outline-none placeholder:text-black/40 focus:bg-[var(--yellow)] sm:text-sm"
          />
          <div className="flex gap-3">
            <button
              type="submit"
              className={`flex min-h-[52px] flex-1 items-center justify-center gap-2 border-4 border-black bg-[#00E5FF] px-5 font-display text-sm font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--lime)] sm:flex-none ${PRESS_STATE}`}
            >
              LOAD PLAYLIST
            </button>
            {playlistUrl && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear playlist"
                title="Clear playlist"
                className={`flex min-h-[52px] w-[52px] items-center justify-center border-4 border-black bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[#FF5D8F] ${PRESS_STATE}`}
              >
                <X className="h-5 w-5 stroke-[3]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 border-2 border-black bg-[#FF5D8F] px-3 py-2 font-mono text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)]"
          >
            <AlertTriangle className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
            {error}
          </div>
        )}
      </form>

      {parsedPlaylist ? (
        <div className="border-4 border-[var(--border)] bg-black shadow-[6px_6px_0px_0px_var(--shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b-4 border-black bg-[var(--lime)] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 border-2 border-[var(--border)] bg-black px-2 py-0.5 font-mono text-[11px] font-black uppercase text-[var(--lime)]">
                {platformLabel(parsedPlaylist.platform)}
              </span>
              <span className="truncate font-mono text-[11px] font-bold uppercase">
                {parsedPlaylist.originalUrl}
              </span>
            </div>
            <a
              href={parsedPlaylist.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[32px] items-center gap-1 border-2 border-black bg-[var(--surface)] px-2 font-mono text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_var(--shadow)] hover:bg-[#00E5FF]"
            >
              OPEN ORIGINAL
              <ExternalLink className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            </a>
          </div>

          <iframe
            key={parsedPlaylist.embedUrl}
            src={parsedPlaylist.embedUrl}
            title={`${platformLabel(parsedPlaylist.platform)} playlist player`}
            className={`block w-full border-0 bg-black ${
              parsedPlaylist.platform === "youtube"
                ? "aspect-video min-h-[240px]"
                : "h-[352px] sm:h-[380px]"
            }`}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; fullscreen; picture-in-picture; web-share"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-3 border-4 border-black bg-[var(--yellow)] px-4 py-10 text-center shadow-[6px_6px_0px_0px_var(--shadow)]">
          <div className="flex h-14 w-14 items-center justify-center border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
            <Music2 className="h-7 w-7 stroke-[3]" aria-hidden="true" />
          </div>
          <p className="font-display text-xl font-black uppercase tracking-tight">
            NO PLAYLIST LOADED
          </p>
          <p className="max-w-xl font-mono text-[11px] font-bold uppercase leading-relaxed">
            PASTE open.spotify.com/playlist/... OR youtube.com/playlist?list=...
            ABOVE TO EMBED YOUR MUSIC.
          </p>
        </div>
      )}
    </section>
  );
}
