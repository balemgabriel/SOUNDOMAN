"use client";

import { Copy, Link2, Radio, X } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";
import type { PartyHostStatus } from "@/lib/party-host";
import type {
  ChatMessage,
  ListenerIdentity,
  Participant,
} from "@/lib/party-protocol";
import { ChatPanel } from "@/components/ChatPanel";
import { IdentityEditor } from "@/components/IdentityEditor";
import { ParticipantList } from "@/components/ParticipantList";

interface PartyHostBarProps {
  partyId: string;
  listenerCount: number;
  status: PartyHostStatus;
  onCopyInvite: () => void;
  onTogglePanel: () => void;
  onEndParty: () => void;
  panelOpen: boolean;
}

export function PartyHostBar({
  partyId,
  listenerCount,
  status,
  onCopyInvite,
  onTogglePanel,
  onEndParty,
  panelOpen,
}: PartyHostBarProps) {
  return (
    <div
      className="bitmap-surface relative border-b-4 border-black bg-[var(--lime)]"
      style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #C3F53C calc(l * 0.80) calc(c * 1.12) h)" }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-2.5 px-4 py-2.5 sm:px-6">
        <span className="flex min-h-[36px] items-center gap-2 border-2 border-[var(--border)] bg-black px-2.5 font-mono text-xs font-black uppercase text-[var(--lime)]">
          <Radio className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          PARTY LIVE: {partyId}
        </span>
        <span className="font-mono text-[11px] font-black uppercase">
          {status === "connecting"
            ? "CONNECTING..."
            : status === "error"
              ? "SIGNALING ISSUE"
              : `${listenerCount} LISTENER${listenerCount === 1 ? "" : "S"}`}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopyInvite}
            className={`flex min-h-[40px] items-center gap-1.5 border-2 border-[var(--border)] bg-[var(--surface)] px-3 font-display text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
          >
            <Copy className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            COPY INVITE LINK
          </button>
          <button
            type="button"
            onClick={onTogglePanel}
            className={`flex min-h-[40px] items-center gap-1.5 border-2 border-black bg-[#00E5FF] px-3 font-display text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
          >
            <Link2 className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
            {panelOpen ? "HIDE CHAT" : "PARTY CHAT"}
          </button>
          <button
            type="button"
            onClick={onEndParty}
            className={`flex min-h-[40px] items-center gap-1.5 border-2 border-black bg-[#FF5D8F] px-3 font-display text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
          >
            END PARTY
          </button>
        </div>
      </div>
    </div>
  );
}

interface PartyHostPanelProps {
  partyId: string;
  inviteUrl: string;
  participants: Participant[];
  chat: ChatMessage[];
  identity: ListenerIdentity;
  onIdentityChange: (patch: Partial<ListenerIdentity>) => void;
  onSendChat: (text: string) => void;
  onCopyInvite: () => void;
  onClose: () => void;
}

export function PartyHostPanel({
  partyId,
  inviteUrl,
  participants,
  chat,
  identity,
  onIdentityChange,
  onSendChat,
  onCopyInvite,
  onClose,
}: PartyHostPanelProps) {
  return (
    <aside
      aria-label="Listening party host panel"
      className="fixed bottom-0 right-0 top-0 z-30 flex w-full max-w-[380px] flex-col gap-3 overflow-y-auto border-l-4 border-[var(--border)] bg-[var(--bg)] p-4 shadow-[-6px_0_0_0_rgba(0,0,0,0.15)]"
    >
      <div className="flex items-center justify-between gap-2 border-b-4 border-[var(--border)] pb-2">
        <div>
          <p className="font-mono text-[10px] font-black uppercase">
            HOST CONTROLS
          </p>
          <h2 className="font-display text-xl font-black uppercase tracking-tight">
            PARTY {partyId}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close party panel"
          className={`flex h-10 w-10 items-center justify-center border-2 border-[var(--border)] bg-[var(--surface)] shadow-[3px_3px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
        >
          <X className="h-4 w-4 stroke-[3]" aria-hidden="true" />
        </button>
      </div>

      <div className="border-2 border-black bg-[var(--yellow)] p-2.5">
        <p className="mb-1 font-mono text-[10px] font-black uppercase">
          INVITE LINK
        </p>
        <p className="truncate font-mono text-[11px] font-bold">{inviteUrl}</p>
        <button
          type="button"
          onClick={onCopyInvite}
          className={`mt-2 flex min-h-[38px] w-full items-center justify-center gap-1.5 border-2 border-[var(--border)] bg-[var(--surface)] font-display text-[10px] font-black uppercase shadow-[2px_2px_0px_0px_var(--shadow)] ${PRESS_STATE}`}
        >
          <Copy className="h-3.5 w-3.5 stroke-[3]" aria-hidden="true" />
          COPY INVITE LINK
        </button>
      </div>

      <ParticipantList participants={participants} selfId="host" />
      <IdentityEditor
        identity={identity}
        onChange={onIdentityChange}
        title="HOST IDENTITY"
      />
      <ChatPanel
        messages={chat}
        selfId="host"
        onSend={onSendChat}
        maxHeightClass="max-h-[240px]"
      />
    </aside>
  );
}
