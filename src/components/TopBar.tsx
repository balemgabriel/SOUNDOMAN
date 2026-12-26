"use client";

import { Link2, OctagonX, Volume2 } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";

interface TopBarProps {
  onExportLink: () => void;
  onStopAll: () => void;
  activeCount: number;
}

export function TopBar({ onExportLink, onStopAll, activeCount }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b-4 border-black bg-[#F4F3EE]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center border-4 border-black bg-[#C3F53C] shadow-[4px_4px_0px_0px_#000]">
            <Volume2 className="h-6 w-6 stroke-[3]" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-black uppercase leading-none tracking-tight sm:text-3xl">
              SOUNDOMAN
            </h1>
            <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-[0.16em]">
              NEO-BRUTAL AUDIO COMPANION // 10 PADS
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div
            className={`flex min-h-[40px] items-center gap-2 border-2 border-black px-2.5 font-mono text-[11px] font-bold uppercase ${
              activeCount > 0 ? "bg-[#00E5FF]" : "bg-white"
            }`}
            aria-live="polite"
          >
            <span
              className={`h-2.5 w-2.5 border border-black ${
                activeCount > 0 ? "animate-blink-hard bg-black" : "bg-[#00E5FF]"
              }`}
            />
            {activeCount > 0 ? `LIVE: ${activeCount}` : "IDLE"}
          </div>

          <button
            type="button"
            onClick={onExportLink}
            className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[#C3F53C] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_#000] hover:bg-[#FFDE00] sm:px-4 sm:text-sm ${PRESS_STATE}`}
          >
            <Link2 className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            SHARE / EXPORT LINK
          </button>

          <button
            type="button"
            onClick={onStopAll}
            className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[#FF5D8F] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_#000] hover:bg-[#ff427f] sm:px-4 sm:text-sm ${PRESS_STATE}`}
          >
            <OctagonX className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            STOP ALL SOUNDS
          </button>
        </div>
      </div>
    </header>
  );
}
