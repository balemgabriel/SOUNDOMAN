"use client";

import Link from "next/link";
import { Home, Link2, OctagonX, Radio, Users, Volume2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PRESS_STATE } from "@/lib/constants";

interface TopBarProps {
  onExportLink: () => void;
  onStopAll: () => void;
  activeCount: number;
  onHostParty?: () => void;
  isHosting?: boolean;
  listenerCount?: number;
  onTogglePartyPanel?: () => void;
  panelOpen?: boolean;
}

export function TopBar({
  onExportLink,
  onStopAll,
  activeCount,
  onHostParty,
  isHosting = false,
  listenerCount = 0,
  onTogglePartyPanel,
  panelOpen = false,
}: TopBarProps) {
  return (
    <header
      className="bitmap-surface sticky top-0 z-30 border-b-4 border-black bg-[#F4F3EE] text-black [--bg:#F4F3EE] [--fg:#000000] [--surface:#FFFFFF] [--surface-muted:#F4F3EE] [--border:#000000] [--shadow:#000000] [--shadow-soft:rgba(0,0,0,0.15)] [--dot:rgba(0,0,0,0.14)] [--lime:#C3F53C] [--yellow:#FFDE00]"
      style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #F4F3EE calc(l * 0.82) calc(c * 1.4) h)" }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to main menu"
            title="Main menu"
            className={`flex h-12 w-12 shrink-0 items-center justify-center border-4 border-black bg-[var(--lime)] shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--yellow)] ${PRESS_STATE}`}
          >
            <Volume2 className="h-6 w-6 stroke-[3]" aria-hidden="true" />
          </Link>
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
          <ThemeToggle />
          <div
            className={`flex min-h-[40px] items-center gap-2 border-2 border-[var(--border)] px-2.5 font-mono text-[11px] font-bold uppercase ${
              activeCount > 0 ? "bg-[#00E5FF]" : "bg-[var(--surface)]"
            }`}
            aria-live="polite"
          >
            <span
              className={`h-2.5 w-2.5 border border-[var(--border)] ${
                activeCount > 0 ? "animate-blink-hard bg-black" : "bg-[#00E5FF]"
              }`}
            />
            {activeCount > 0 ? `LIVE: ${activeCount}` : "IDLE"}
          </div>

          <Link
            href="/"
            className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-[var(--border)] bg-[var(--surface)] px-3 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--bg)] ${PRESS_STATE}`}
          >
            <Home className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            MENU
          </Link>

          {isHosting ? (
            <button
              type="button"
              onClick={onTogglePartyPanel}
              className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[#00E5FF] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--lime)] ${PRESS_STATE}`}
            >
              <Users className="h-4 w-4 stroke-[3]" aria-hidden="true" />
              {panelOpen ? "HIDE PARTY" : `PARTY (${listenerCount + 1})`}
            </button>
          ) : (
            onHostParty && (
              <button
                type="button"
                onClick={onHostParty}
                className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[#00E5FF] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--lime)] ${PRESS_STATE}`}
              >
                <Radio className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                HOST PARTY
              </button>
            )
          )}

          <button
            type="button"
            onClick={onExportLink}
            className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[var(--lime)] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--yellow)] sm:px-4 sm:text-sm ${PRESS_STATE}`}
          >
            <Link2 className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            SHARE / EXPORT LINK
          </button>

          <button
            type="button"
            onClick={onStopAll}
            className={`flex min-h-[48px] items-center justify-center gap-2 border-4 border-black bg-[#FF5D8F] px-3.5 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[#ff427f] sm:px-4 sm:text-sm ${PRESS_STATE}`}
          >
            <OctagonX className="h-4 w-4 stroke-[3]" aria-hidden="true" />
            STOP ALL SOUNDS
          </button>
        </div>
      </div>
    </header>
  );
}
