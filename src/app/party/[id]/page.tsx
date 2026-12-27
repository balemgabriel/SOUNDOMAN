"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Headphones,
  Radio,
  Volume2,
  VolumeX,
} from "lucide-react";
import { ChatPanel } from "@/components/ChatPanel";
import { IdentityEditor } from "@/components/IdentityEditor";
import { ParticipantList } from "@/components/ParticipantList";
import { ToastStack } from "@/components/Toast";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useListeningParty } from "@/hooks/useListeningParty";
import { usePartyIdentity } from "@/hooks/usePartyIdentity";
import { PRESS_STATE } from "@/lib/constants";
import {
  normalizePartyId,
  partyInviteUrl,
  type ListenerIdentity,
} from "@/lib/party-protocol";
import type { ToastMessage, ToastTone } from "@/lib/types";

export default function ListeningPartyPage() {
  const params = useParams<{ id: string }>();
  const rawId = typeof params.id === "string" ? params.id : "";
  const partyId = useMemo(() => normalizePartyId(rawId) ?? rawId.toUpperCase(), [rawId]);

  const identity = usePartyIdentity("listener");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMutedState] = useState(false);
  const [inviteUrl, setInviteUrl] = useState(`/party/${partyId}`);
  const toastIdRef = useRef(0);

  useEffect(() => {
    setInviteUrl(partyInviteUrl(partyId));
  }, [partyId]);

  const pushToast = useCallback(
    (text: string, tone: ToastTone = "default") => {
      const id = ++toastIdRef.current;
      setToasts((current) => [...current.slice(-2), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 2800);
    },
    [],
  );

  const party = useListeningParty({
    partyId,
    identity: identity.identity,
    ready: identity.ready,
    onError: (message) => pushToast(message, "danger"),
  });

  const handleVolumeChange = (value: number) => {
    setVolumeState(value);
    party.setVolume(value);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMutedState(next);
    party.setMuted(next);
  };

  const handleIdentityChange = (patch: Partial<ListenerIdentity>) => {
    identity.update(patch);
  };

  const statusLabel =
    party.status === "connecting"
      ? "CONNECTING TO PARTY..."
      : party.status === "connected"
        ? party.host
          ? `CONNECTED — HOST: ${party.host.name}`
          : "CONNECTED"
        : party.status === "ended"
          ? "PARTY ENDED BY HOST"
          : "COULD NOT CONNECT";

  return (
    <div className="dot-grid min-h-screen bg-[var(--bg)]">
      <header
        className="bitmap-surface sticky top-0 z-30 border-b-4 border-black bg-[#00E5FF] text-black [--bg:#F4F3EE] [--fg:#000000] [--surface:#FFFFFF] [--surface-muted:#F4F3EE] [--border:#000000] [--shadow:#000000] [--shadow-soft:rgba(0,0,0,0.15)] [--dot:rgba(0,0,0,0.14)] [--lime:#C3F53C] [--yellow:#FFDE00]"
        style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #00E5FF calc(l * 0.80) calc(c * 1.1) h)" }}
      >
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            aria-label="Back to main menu"
            className={`flex h-12 w-12 shrink-0 items-center justify-center border-4 border-black bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)] hover:bg-[var(--lime)] ${PRESS_STATE}`}
          >
            <ArrowLeft className="h-6 w-6 stroke-[3]" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-black uppercase leading-none tracking-tight sm:text-3xl">
              SOUNDOMAN // PARTY
            </h1>
            <p className="mt-1 font-mono text-[10px] font-black uppercase tracking-[0.14em]">
              CODE: {partyId}
            </p>
          </div>
          <div className="ml-auto flex flex-wrap items-center gap-2.5">
            <ThemeToggle />
            <div
              className={`flex min-h-[40px] items-center gap-2 border-2 border-[var(--border)] px-2.5 font-mono text-[11px] font-black uppercase ${
                party.status === "connected"
                  ? "bg-[var(--lime)]"
                  : party.status === "connecting"
                    ? "bg-[var(--yellow)]"
                    : "bg-[#FF5D8F]"
              }`}
              aria-live="polite"
            >
              <Radio className="h-4 w-4 stroke-[3]" aria-hidden="true" />
              {statusLabel}
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-[1200px] flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
        {party.audioStatus === "blocked" && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-4 border-black bg-[var(--yellow)] p-4 shadow-[4px_4px_0px_0px_var(--shadow)]">
            <p className="font-display text-sm font-black uppercase">
              BROWSER BLOCKED AUTOPLAY — TAP TO HEAR THE PARTY
            </p>
            <button
              type="button"
              onClick={party.enableAudio}
              className={`flex min-h-[44px] items-center gap-2 border-4 border-black bg-[var(--lime)] px-4 font-display text-xs font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
            >
              <Headphones className="h-4 w-4 stroke-[3]" aria-hidden="true" />
              ENABLE AUDIO
            </button>
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <section className="border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
              <div className="flex items-center gap-2 border-b-4 border-black bg-[var(--lime)] px-3 py-1.5">
                <Volume2 className="h-4 w-4 stroke-[3]" aria-hidden="true" />
                <span className="font-display text-xs font-black uppercase tracking-tight">
                  YOUR PARTY SOUND
                </span>
              </div>
              <div className="space-y-4 p-3">
                <div>
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] font-black uppercase">
                    <span>MASTER VOLUME</span>
                    <span>{Math.round(volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volume}
                    onChange={(event) =>
                      handleVolumeChange(Number(event.target.value))
                    }
                    aria-label="Party master volume"
                    className="neo-range"
                    style={
                      {
                        "--pad-accent": "#00E5FF",
                        "--vol": `${Math.round(volume * 100)}%`,
                      } as CSSProperties
                    }
                  />
                </div>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  className={`flex min-h-[48px] w-full items-center justify-center gap-2 border-4 border-[var(--border)] px-4 font-display text-xs font-black uppercase shadow-[4px_4px_0px_0px_var(--shadow)] ${PRESS_STATE} ${
                    muted
                      ? "bg-[#FF5D8F] hover:bg-[#ff427f]"
                      : "bg-[#00E5FF] hover:bg-[var(--lime)]"
                  }`}
                >
                  {muted ? (
                    <VolumeX className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-5 w-5 stroke-[3]" aria-hidden="true" />
                  )}
                  {muted ? "UNMUTE PARTY" : "MUTE PARTY"}
                </button>
              </div>
            </section>

            <IdentityEditor
              identity={identity.identity}
              onChange={handleIdentityChange}
              title="YOUR LISTENER IDENTITY"
            />

            <ParticipantList
              participants={party.participants}
              selfId={party.selfId ?? undefined}
            />
          </div>

          <ChatPanel
            messages={party.chat}
            selfId={party.selfId ?? undefined}
            onSend={party.sendChat}
            disabled={party.status !== "connected"}
            maxHeightClass="max-h-[560px] min-h-[340px]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t-4 border-[var(--border)] pt-4 pb-6 font-mono text-[10px] font-black uppercase tracking-wider">
          <span>INVITE FRIENDS: {inviteUrl}</span>
          <Link href="/" className="underline decoration-2 underline-offset-4">
            BACK TO MENU
          </Link>
        </div>
      </main>

      <ToastStack toasts={toasts} />
    </div>
  );
}
