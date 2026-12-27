"use client";

import { useEffect } from "react";
import { Link2, Layers, Sparkles, X } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";
import type { ConfigApplyMode, ShareConfig } from "@/lib/types";

interface ConfigImportModalProps {
  config: ShareConfig;
  onApply: (mode: ConfigApplyMode) => void;
  onDismiss: () => void;
}

export function ConfigImportModal({
  config,
  onApply,
  onDismiss,
}: ConfigImportModalProps) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onDismiss();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onDismiss]);

  const externalCount = config.pads.filter((pad) => pad.audioUrl).length;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="config-import-title"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto border-4 border-[var(--border)] bg-[var(--bg)] shadow-[8px_8px_0px_0px_var(--lime)]"
      >
        <div
          className="bitmap-surface relative flex items-center justify-between gap-3 border-b-4 border-black bg-[var(--lime)] px-4 py-3"
          style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #C3F53C calc(l * 0.80) calc(c * 1.12) h)" }}
        >
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5 stroke-[3]" aria-hidden="true" />
            <h2
              id="config-import-title"
              className="font-display text-lg font-black uppercase tracking-tight"
            >
              SHARED CONFIG DETECTED
            </h2>
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss shared config"
            className={`flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] shadow-[2px_2px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
          >
            <X className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-4 p-4">
          <p className="font-mono text-xs font-bold uppercase leading-relaxed">
            THIS LINK CONTAINS A PLAYLIST AND 10 PAD SETTINGS. CHOOSE HOW TO
            APPLY IT — YOUR UPLOADED AUDIO FILES STAY ON THIS DEVICE.
          </p>

          <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="mb-1 font-mono text-[10px] font-black uppercase text-[var(--fg)] opacity-60">
              PLAYLIST
            </p>
            <p className="truncate font-mono text-xs font-black uppercase">
              {config.playlistUrl ?? "NONE INCLUDED"}
            </p>
          </div>

          <div className="border-2 border-[var(--border)] bg-[var(--surface)] p-3">
            <p className="mb-2 font-mono text-[10px] font-black uppercase text-[var(--fg)] opacity-60">
              PADS ({externalCount} EXTERNAL AUDIO LINK
              {externalCount === 1 ? "" : "S"})
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {config.pads.map((pad) => (
                <div
                  key={pad.id}
                  className="border-2 border-[var(--border)] bg-[var(--bg)] p-1.5"
                >
                  <div className="flex items-center justify-between font-mono text-[10px] font-black uppercase">
                    <span>[{pad.hotkey.toUpperCase()}]</span>
                    <span>{Math.round(pad.volume * 100)}%</span>
                  </div>
                  <p className="mt-1 truncate font-display text-[10px] font-black uppercase">
                    {pad.name}
                  </p>
                  <div className="mt-0.5 flex flex-wrap gap-1">
                    {pad.ambient && (
                      <span className="font-mono text-[9px] font-black uppercase text-[var(--fg)] opacity-70">
                        AMB
                      </span>
                    )}
                    {pad.audioUrl && (
                      <span className="font-mono text-[9px] font-black uppercase text-[var(--fg)] opacity-60">
                        URL AUDIO
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onApply("merge")}
              className={`flex min-h-[56px] items-center justify-center gap-2 border-4 border-black bg-[var(--lime)] px-3 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--yellow)] ${PRESS_STATE}`}
            >
              <Layers className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
              MERGE (KEEP LOCAL AUDIO)
            </button>

            <button
              type="button"
              onClick={() => onApply("fresh")}
              className={`flex min-h-[56px] items-center justify-center gap-2 border-4 border-black bg-[#00E5FF] px-3 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[#FF5D8F] ${PRESS_STATE}`}
            >
              <Sparkles className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
              LOAD FRESH PRESET
            </button>
          </div>

          <p className="font-mono text-[10px] font-bold uppercase text-[var(--fg)] opacity-70">
            MERGE KEEPS YOUR EXISTING INDEXEDDB CLIPS. FRESH CLEARS LOCAL CLIPS
            AND PROMPTS YOU TO UPLOAD AUDIO ON EMPTY PADS.
          </p>
        </div>
      </div>
    </div>
  );
}
