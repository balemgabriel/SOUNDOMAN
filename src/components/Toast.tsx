"use client";

import { Check, Info, TriangleAlert } from "lucide-react";
import type { ToastMessage, ToastTone } from "@/lib/types";

interface ToastStackProps {
  toasts: ToastMessage[];
}

const TONE_STYLES: Record<ToastTone, string> = {
  default: "bg-[var(--yellow)]",
  success: "bg-[var(--lime)]",
  danger: "bg-[#FF5D8F]",
};

function ToneIcon({ tone }: { tone: ToastTone }) {
  if (tone === "success") {
    return <Check className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />;
  }
  if (tone === "danger") {
    return (
      <TriangleAlert className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
    );
  }
  return <Info className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />;
}

export function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div
      className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`animate-toast-in flex items-center gap-2.5 border-4 border-[var(--border)] px-3.5 py-3 font-display text-xs font-black uppercase tracking-tight shadow-[4px_4px_0px_0px_var(--shadow)] ${TONE_STYLES[toast.tone]}`}
        >
          <ToneIcon tone={toast.tone} />
          <span className="break-words">{toast.text}</span>
        </div>
      ))}
    </div>
  );
}
