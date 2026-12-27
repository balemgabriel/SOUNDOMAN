"use client";

import { Check, UserRound } from "lucide-react";
import {
  PARTY_COLORS,
  type ListenerIdentity,
} from "@/lib/party-protocol";
import { PRESS_STATE } from "@/lib/constants";

interface IdentityEditorProps {
  identity: ListenerIdentity;
  onChange: (patch: Partial<ListenerIdentity>) => void;
  title?: string;
}

export function IdentityEditor({
  identity,
  onChange,
  title = "YOUR IDENTITY",
}: IdentityEditorProps) {
  return (
    <div className="border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
      <div className="flex items-center gap-2 border-b-4 border-black bg-[#00E5FF] px-3 py-1.5">
        <UserRound className="h-4 w-4 stroke-[3]" aria-hidden="true" />
        <span className="font-display text-xs font-black uppercase tracking-tight">
          {title}
        </span>
      </div>
      <div className="space-y-3 p-3">
        <label className="block">
          <span className="mb-1 block font-mono text-[10px] font-black uppercase">
            DISPLAY NAME
          </span>
          <input
            type="text"
            value={identity.name}
            onChange={(event) => onChange({ name: event.target.value })}
            maxLength={20}
            placeholder="GUEST"
            aria-label="Display name"
            className="min-h-[44px] w-full border-2 border-black bg-[var(--bg)] px-2.5 font-display text-xs font-black uppercase outline-none placeholder:text-black/40 focus:bg-[var(--yellow)]"
          />
        </label>

        <div>
          <span className="mb-1.5 block font-mono text-[10px] font-black uppercase">
            YOUR COLOR
          </span>
          <div className="flex flex-wrap gap-2">
            {PARTY_COLORS.map((color) => {
              const selected = identity.color === color;
              return (
                <button
                  key={color}
                  type="button"
                  onClick={() => onChange({ color })}
                  aria-label={`Choose color ${color}`}
                  aria-pressed={selected}
                  className={`flex h-9 w-9 items-center justify-center border-2 border-[var(--border)] shadow-[2px_2px_0px_0px_var(--shadow)] ${PRESS_STATE} ${
                    selected ? "outline-2 outline-offset-2 outline-black" : ""
                  }`}
                  style={{ backgroundColor: color }}
                >
                  {selected && (
                    <Check className="h-4 w-4 stroke-[3] text-[var(--fg)]" aria-hidden="true" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
