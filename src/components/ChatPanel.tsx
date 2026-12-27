"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Send } from "lucide-react";
import { PRESS_STATE } from "@/lib/constants";
import type { ChatMessage } from "@/lib/party-protocol";

interface ChatPanelProps {
  messages: ChatMessage[];
  selfId?: string;
  onSend: (text: string) => void;
  disabled?: boolean;
  maxHeightClass?: string;
}

export function ChatPanel({
  messages,
  selfId,
  onSend,
  disabled = false,
  maxHeightClass = "max-h-[280px]",
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages.length]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text || disabled) return;
    onSend(text);
    setDraft("");
  }

  return (
    <div className="flex flex-col border-4 border-[var(--border)] bg-[var(--surface)] shadow-[4px_4px_0px_0px_var(--shadow)]">
      <div
        className="bitmap-surface relative flex items-center gap-2 border-b-4 border-black bg-[var(--yellow)] px-3 py-1.5"
        style={{ ["--bitmap-dir" as string]: "to right", ["--bitmap-shade" as string]: "oklch(from #FFDE00 calc(l * 0.80) calc(c * 1.1) h)" }}
      >
        <MessageSquare className="h-4 w-4 stroke-[3]" aria-hidden="true" />
        <span className="font-display text-xs font-black uppercase tracking-tight">
          PARTY CHAT
        </span>
      </div>

      <div
        className={`flex flex-col gap-2 overflow-y-auto p-3 ${maxHeightClass}`}
        aria-live="polite"
      >
        {messages.length === 0 && (
          <p className="font-mono text-[10px] font-bold uppercase text-[var(--fg)] opacity-50">
            NO MESSAGES YET — SAY HELLO!
          </p>
        )}
        {messages.map((message) =>
          message.isSystem ? (
            <p
              key={message.id}
              className="text-center font-mono text-[10px] font-black uppercase text-[var(--fg)] opacity-60"
            >
              — {message.text} —
            </p>
          ) : (
            <div
              key={message.id}
              className="border-2 border-[var(--border)] bg-[var(--bg)] px-2.5 py-1.5"
              style={{ borderLeftWidth: "8px", borderLeftColor: message.senderColor }}
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                <span>
                  {message.senderName}
                  {message.senderId === selfId ? " (YOU)" : ""}
                </span>
                <span className="text-[var(--fg)] opacity-50">
                  {new Date(message.timestamp).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </div>
              <p className="mt-0.5 break-words font-body text-xs font-bold">
                {message.text}
              </p>
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex gap-2 border-t-4 border-[var(--border)] bg-[var(--bg)] p-2.5"
      >
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="TYPE A MESSAGE..."
          maxLength={300}
          disabled={disabled}
          aria-label="Chat message"
          className="min-h-[44px] min-w-0 flex-1 border-2 border-black bg-[var(--surface)] px-2.5 font-mono text-xs font-bold uppercase outline-none placeholder:text-black/40 focus:bg-[var(--yellow)] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={disabled || !draft.trim()}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 border-2 border-black bg-[var(--lime)] px-3 font-display text-xs font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)] hover:bg-[#00E5FF] disabled:opacity-50 ${PRESS_STATE}`}
        >
          <Send className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          SEND
        </button>
      </form>
    </div>
  );
}
