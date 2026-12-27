"use client";

import { Users } from "lucide-react";
import type { Participant } from "@/lib/party-protocol";

interface ParticipantListProps {
  participants: Participant[];
  selfId?: string;
}

export function ParticipantList({
  participants,
  selfId,
}: ParticipantListProps) {
  return (
    <div className="border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
      <div className="flex items-center justify-between border-b-4 border-black bg-[#FF5D8F] px-3 py-1.5">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          <span className="font-display text-xs font-black uppercase tracking-tight">
            IN THE PARTY
          </span>
        </div>
        <span className="font-mono text-xs font-black uppercase">
          {participants.length}
        </span>
      </div>
      <div className="flex flex-wrap gap-2 p-3">
        {participants.length === 0 && (
          <p className="font-mono text-[10px] font-bold uppercase text-[var(--fg)] opacity-50">
            WAITING FOR PARTICIPANTS...
          </p>
        )}
        {participants.map((participant) => (
          <div
            key={participant.id}
            className="flex items-center gap-1.5 border-2 border-[var(--border)] px-2 py-1 shadow-[2px_2px_0px_0px_var(--shadow)]"
            style={{ backgroundColor: participant.color }}
          >
            <span className="h-2.5 w-2.5 border border-[var(--border)] bg-black" aria-hidden="true" />
            <span className="font-mono text-[10px] font-black uppercase">
              {participant.name}
            </span>
            <span className="font-mono text-[9px] font-black uppercase opacity-70">
              {participant.id === selfId
                ? "YOU"
                : participant.isHost
                  ? "HOST"
                  : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
