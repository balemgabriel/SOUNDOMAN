"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Headphones, Radio, Volume2 } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PRESS_STATE } from "@/lib/constants";
import { extractPartyId } from "@/lib/party-protocol";

export function MainMenu() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [partyInput, setPartyInput] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Preserve shared soundboard config links pointing at the root domain.
  useEffect(() => {
    const config = searchParams.get("config");
    if (config) {
      router.replace(`/soundboard?config=${encodeURIComponent(config)}`);
    }
  }, [router, searchParams]);

  function handleJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const partyId = extractPartyId(partyInput);
    if (!partyId) {
      setError("INVALID CODE OR LINK — TRY AGAIN");
      return;
    }
    setError(null);
    router.push(`/party/${partyId}`);
  }

  return (
    <div className="dot-grid flex min-h-screen flex-col bg-[var(--bg)]">
      <header
        className="bitmap-surface relative border-b-4 border-black bg-[var(--lime)] text-black [--bg:#F4F3EE] [--fg:#000000] [--surface:#FFFFFF] [--surface-muted:#F4F3EE] [--border:#000000] [--shadow:#000000] [--shadow-soft:rgba(0,0,0,0.15)] [--dot:rgba(0,0,0,0.14)] [--lime:#C3F53C] [--yellow:#FFDE00]"
        style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #C3F53C calc(l * 0.80) calc(c * 1.12) h)" }}
      >
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center border-4 border-black bg-[var(--bg)] shadow-[4px_4px_0px_0px_var(--shadow)]">
              <Volume2 className="h-7 w-7 stroke-[3]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-3xl font-black uppercase leading-none tracking-tight sm:text-5xl">
                SOUNDOMAN
              </h1>
              <p className="mt-1.5 font-mono text-[10px] font-black uppercase tracking-[0.18em] sm:text-xs">
                NEO-BRUTAL AUDIO COMPANION // LOCAL-FIRST
              </p>
            </div>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col gap-8 px-4 py-8 sm:px-6 sm:py-12">
        <div className="flex flex-col gap-3">
          <span className="w-fit border-2 border-black bg-[var(--yellow)] px-2.5 py-1 font-mono text-[10px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)]">
            PICK YOUR MODE
          </span>
          <h2 className="font-display text-3xl font-black uppercase leading-[0.95] tracking-tight sm:text-5xl">
            MAKE NOISE.
            <br />
            TOGETHER.
          </h2>
          <p className="max-w-xl font-mono text-xs font-bold uppercase leading-relaxed text-[var(--fg)] opacity-70">
            TEN INSTANT HOTKEY PADS, LOCAL AUDIO STORAGE, AND SHAREABLE LINKS — OR
            TUNE INTO A LIVE LISTENING PARTY WITH FRIENDS.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Link
            href="/soundboard"
            className={`bitmap-surface group relative flex flex-col justify-between border-4 border-black bg-[var(--lime)] p-5 shadow-[8px_8px_0px_0px_var(--shadow)] hover:bg-[var(--yellow)] hover:[--bitmap-shade:oklch(from_#FFDE00_calc(l*0.80)_calc(c*1.1)_h)] sm:p-6 ${PRESS_STATE}`}
            style={{ ["--bitmap-dir" as string]: "to bottom", ["--bitmap-shade" as string]: "oklch(from #C3F53C calc(l * 0.80) calc(c * 1.12) h)" }}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-14 w-14 items-center justify-center border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
                  <Volume2 className="h-7 w-7 stroke-[3]" aria-hidden="true" />
                </span>
                <span className="border-2 border-[var(--border)] bg-black px-2 py-1 font-mono text-[10px] font-black uppercase text-[var(--lime)]">
                  01
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-black uppercase leading-none tracking-tight sm:text-3xl">
                CREATE NEW SOUNDBOARD
              </h3>
              <p className="mt-3 font-mono text-[11px] font-bold uppercase leading-relaxed">
                OPEN YOUR 10-PAD SOUNDBOARD. UPLOAD SOUNDS, BIND HOTKEYS, DROP A
                PLAYLIST, AND SHARE YOUR CONFIG.
              </p>
            </div>
            <div className="mt-6 flex min-h-[48px] items-center justify-between border-4 border-[var(--border)] bg-[var(--surface)] px-4 font-display text-xs font-black uppercase shadow-[4px_4px_0px_0px_var(--shadow)]">
              OPEN SOUNDBOARD
              <ArrowRight
                className="h-5 w-5 stroke-[3] transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </div>
          </Link>

          <div
            className="bitmap-surface relative flex flex-col justify-between border-4 border-black bg-[#00E5FF] p-5 shadow-[8px_8px_0px_0px_var(--shadow)] sm:p-6"
            style={{ ["--bitmap-dir" as string]: "to bottom", ["--bitmap-shade" as string]: "oklch(from #00E5FF calc(l * 0.80) calc(c * 1.1) h)" }}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-14 w-14 items-center justify-center border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
                  <Headphones
                    className="h-7 w-7 stroke-[3]"
                    aria-hidden="true"
                  />
                </span>
                <span className="border-2 border-[var(--border)] bg-black px-2 py-1 font-mono text-[10px] font-black uppercase text-[#00E5FF]">
                  02
                </span>
              </div>
              <h3 className="mt-5 font-display text-2xl font-black uppercase leading-none tracking-tight sm:text-3xl">
                JOIN LISTENING PARTY
              </h3>
              <p className="mt-3 font-mono text-[11px] font-bold uppercase leading-relaxed">
                ENTER A PARTY CODE OR PASTE THE HOST&apos;S INVITE LINK. HEAR THE
                HOST&apos;S SOUNDS, CHAT, AND SET YOUR NAME &amp; COLOR.
              </p>
            </div>

            <form onSubmit={handleJoin} className="mt-6 flex flex-col gap-2.5">
              <label className="font-mono text-[10px] font-black uppercase">
                PARTY CODE OR INVITE LINK
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={partyInput}
                  onChange={(event) => {
                    setPartyInput(event.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="6-LETTER CODE / URL"
                  aria-label="Party code or invite link"
                  className="min-h-[48px] min-w-0 flex-1 border-4 border-black bg-[var(--surface)] px-3 font-mono text-xs font-black uppercase outline-none placeholder:text-black/40 focus:bg-[var(--yellow)]"
                />
                <button
                  type="submit"
                  className={`flex min-h-[48px] items-center gap-1.5 border-4 border-black bg-[#FF5D8F] px-3.5 font-display text-xs font-black uppercase shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[#ff427f] sm:px-4 ${PRESS_STATE}`}
                >
                  JOIN
                  <ArrowRight className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                </button>
              </div>
              {error && (
                <p className="border-2 border-black bg-[#FF5D8F] px-2 py-1 font-mono text-[10px] font-black uppercase">
                  {error}
                </p>
              )}
            </form>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-4 border-[var(--border)] pt-4 pb-6 font-mono text-[10px] font-black uppercase tracking-wider">
          <span className="flex items-center gap-1.5">
            <Radio className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            HOST A PARTY FROM INSIDE THE SOUNDBOARD
          </span>
          <span>LOCAL-FIRST • NO ACCOUNT • NO SERVER</span>
        </div>
      </main>
    </div>
  );
}
