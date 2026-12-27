"use client";

import { useState, type CSSProperties } from "react";
import { ChevronDown, ChevronUp, Keyboard, Play, Repeat, Trash2, Upload } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";
import type { PadConfig } from "@/lib/types";
import type { PadAudioMeta } from "@/hooks/useSoundboard";

interface SoundPadProps {
  pad: PadConfig;
  accent: string;
  meta: PadAudioMeta;
  isPlaying: boolean;
  isRebinding: boolean;
  onTrigger: () => void;
  onUpload: (file: File) => void;
  onClear: () => void;
  onNameChange: (name: string) => void;
  onVolumeChange: (volume: number) => void;
  onAmbientChange: (ambient: boolean) => void;
  onRebind: () => void;
}

type PadStyle = CSSProperties & {
  "--pad-accent": string;
  "--vol"?: string;
};

export function SoundPad({
  pad,
  accent,
  meta,
  isPlaying,
  isRebinding,
  onTrigger,
  onUpload,
  onClear,
  onNameChange,
  onVolumeChange,
  onAmbientChange,
  onRebind,
}: SoundPadProps) {
  const [collapsed, setCollapsed] = useState(false);
  const padNumber = String(pad.id + 1).padStart(2, "0");
  const volumePercent = Math.round(pad.volume * 100);
  const hasAnySource = meta.hasAudio || Boolean(pad.audioUrl);

  return (
    <article className="flex flex-col border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
      <div
        className="flex items-center justify-between gap-1.5 border-b-4 border-[var(--border)] px-2 py-1"
        style={{ backgroundColor: accent }}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="font-mono text-[11px] font-black uppercase tracking-tight">
            PAD {padNumber}
          </span>
          {pad.ambient && (
            <span className="border border-[var(--border)] bg-black px-1 py-0.5 font-mono text-[9px] font-black uppercase leading-none text-[var(--lime)]">
              AMB
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCollapsed((value) => !value)}
            aria-label={collapsed ? `Expand pad ${padNumber}` : `Collapse pad ${padNumber}`}
            aria-expanded={!collapsed}
            title={collapsed ? "Expand card" : "Collapse card"}
            className={`flex min-h-[32px] w-[32px] items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] shadow-[2px_2px_0px_0px_var(--shadow)] hover:bg-[var(--bg)] ${PRESS_STATE}`}
          >
            {collapsed ? (
              <ChevronDown className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            ) : (
              <ChevronUp className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={onRebind}
            aria-label={`Rebind hotkey for pad ${padNumber}`}
            title="Click and press a key to rebind"
            className={`flex min-h-[32px] min-w-[42px] items-center justify-center gap-1 border-2 border-[var(--border)] px-1.5 font-mono text-[11px] font-black uppercase shadow-[2px_2px_0px_0px_var(--shadow)] ${PRESS_STATE} ${
              isRebinding
                ? "animate-blink-hard bg-black text-[var(--lime)]"
                : "bg-[var(--surface)] text-[var(--fg)] hover:bg-[var(--bg)]"
            }`}
          >
            <Keyboard className="h-3 w-3 stroke-[3]" aria-hidden="true" />
            {isRebinding ? "..." : pad.hotkey.toUpperCase()}
          </button>
        </div>
      </div>

      <button
        type="button"
        onClick={onTrigger}
        aria-label={`Play pad ${padNumber}: ${pad.name}`}
        style={
          {
            "--pad-accent": accent,
            backgroundColor: accent,
            "--bitmap-dir": "to bottom",
            "--bitmap-shade": `oklch(from ${accent} calc(l * 0.80) calc(c * 1.14) h)`,
          } as PadStyle
        }
        className={`bitmap-surface relative flex min-h-[92px] w-full flex-col items-center justify-center gap-1 overflow-hidden border-b-4 border-[var(--border)] px-2 py-2.5 text-center text-[var(--fg)] sm:min-h-[104px] ${
          isPlaying ? "brightness-[0.92]" : "transition-transform"
        }`}
      >
        <span
          className="pointer-events-none absolute right-1 top-0 z-0 font-display text-5xl font-black leading-none opacity-15"
          aria-hidden="true"
        >
          {padNumber}
        </span>

        {isPlaying && (
          <span
            className="pointer-events-none absolute left-2 top-2 z-10 border border-[var(--border)] bg-black px-1.5 py-0.5 font-mono text-[8px] font-black uppercase text-[var(--lime)]"
            aria-hidden="true"
          >
            {pad.ambient ? "LOOP" : "LIVE"}
          </span>
        )}

        <span className="relative z-10 flex h-8 w-8 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] shadow-[2px_2px_0px_0px_var(--shadow)]">
          {hasAnySource ? (
            <Play className="h-4 w-4 fill-black stroke-[2]" aria-hidden="true" />
          ) : (
            <Upload className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          )}
        </span>

        <span className="relative z-10 line-clamp-2 max-w-full break-words font-display text-sm font-black uppercase leading-tight tracking-tight sm:text-base">
          {pad.name || `PAD ${padNumber}`}
        </span>

        <span className="relative z-10 font-mono text-[9px] font-black uppercase tracking-wide">
          {isPlaying
            ? pad.ambient
              ? "∞ AMBIENT LOOP"
              : "▶ PLAYING"
            : hasAnySource
              ? pad.ambient
                ? "AMBIENT / LOOP"
                : "HIT TO PLAY"
              : "UPLOAD AUDIO"}
        </span>
      </button>

      {!collapsed && (
        <div className="flex flex-1 flex-col gap-2 p-2">
          <input
            type="text"
            value={pad.name}
            onChange={(event) => onNameChange(event.target.value)}
            placeholder={`PAD ${padNumber}`}
            maxLength={32}
            aria-label={`Label for pad ${padNumber}`}
            className="min-h-[38px] w-full border-2 border-black bg-[var(--bg)] px-2 font-display text-[11px] font-black uppercase tracking-tight outline-none placeholder:text-black/40 focus:bg-[var(--yellow)]"
          />

          <p
            className="truncate font-mono text-[9px] font-bold uppercase text-[var(--fg)] opacity-70"
            title={meta.name ?? pad.audioUrl ?? "No audio loaded"}
          >
            {meta.hasAudio
              ? `FILE: ${meta.name ?? "LOCAL AUDIO"}`
              : pad.audioUrl
                ? "EXTERNAL AUDIO URL"
                : "NO AUDIO LOADED"}
          </p>

          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-[9px] font-black uppercase">
                <span>VOL</span>
                <span>{volumePercent}%</span>
              </div>
              <button
                type="button"
                onClick={() => onAmbientChange(!pad.ambient)}
                aria-pressed={pad.ambient}
                aria-label={`Toggle ambient loop for pad ${padNumber}`}
                title={pad.ambient ? "Ambient loop ON" : "Set as ambient loop"}
                className={`flex min-h-[30px] items-center gap-1 border-2 border-[var(--border)] px-1.5 font-mono text-[9px] font-black uppercase shadow-[2px_2px_0px_0px_var(--shadow)] ${PRESS_STATE} ${
                  pad.ambient
                    ? "bg-black text-[var(--lime)]"
                    : "bg-[var(--surface)] text-black hover:bg-[var(--lime)]"
                }`}
              >
                <Repeat className="h-3 w-3 stroke-[3]" aria-hidden="true" />
                AMB
              </button>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={pad.volume}
              onChange={(event) => onVolumeChange(Number(event.target.value))}
              aria-label={`Volume for pad ${padNumber}`}
              className="neo-range"
              style={
                {
                  "--pad-accent": accent,
                  "--vol": `${volumePercent}%`,
                } as PadStyle
              }
            />
          </div>

          <div className="mt-auto grid grid-cols-2 gap-2 pt-0.5">
            <label
              className={`flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-black bg-[#00E5FF] px-1.5 font-display text-[10px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] hover:bg-[var(--lime)] ${PRESS_STATE}`}
            >
              <Upload className="h-3.5 w-3.5 shrink-0 stroke-[3]" aria-hidden="true" />
              LOAD
              <input
                type="file"
                accept=".mp3,.wav,.ogg,audio/mpeg,audio/wav,audio/ogg"
                className="sr-only"
                aria-label={`Upload audio for pad ${padNumber}`}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onUpload(file);
                  event.target.value = "";
                }}
              />
            </label>

            <button
              type="button"
              onClick={onClear}
              className={`flex min-h-[42px] items-center justify-center gap-1.5 border-2 border-black bg-[var(--surface)] px-1.5 font-display text-[10px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] hover:bg-[#FF5D8F] ${PRESS_STATE}`}
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0 stroke-[3]" aria-hidden="true" />
              RESET
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
