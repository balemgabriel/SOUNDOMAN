"use client";

import { Keyboard, Zap } from "lucide-react";
import { PAD_ACCENTS, PAD_IDS } from "@/lib/constants";
import type { PadConfig } from "@/lib/types";
import type { PadAudioMeta } from "@/hooks/useSoundboard";
import { SoundPad } from "@/components/SoundPad";

interface SoundboardGridProps {
  pads: PadConfig[];
  audioMeta: Record<number, PadAudioMeta>;
  activePads: boolean[];
  rebindingId: number | null;
  onTrigger: (id: number) => void;
  onUpload: (id: number, file: File) => void;
  onClear: (id: number) => void;
  onNameChange: (id: number, name: string) => void;
  onVolumeChange: (id: number, volume: number) => void;
  onAmbientChange: (id: number, ambient: boolean) => void;
  onRebind: (id: number) => void;
}

export function SoundboardGrid({
  pads,
  audioMeta,
  activePads,
  rebindingId,
  onTrigger,
  onUpload,
  onClear,
  onNameChange,
  onVolumeChange,
  onAmbientChange,
  onRebind,
}: SoundboardGridProps) {
  return (
    <section aria-labelledby="soundboard-heading" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-black uppercase tracking-[0.2em]">
            01 / SOUNDBOARD
          </p>
          <h2
            id="soundboard-heading"
            className="font-display text-2xl font-black uppercase tracking-tight sm:text-3xl"
          >
            TEN INSTANT PADS
          </h2>
        </div>
        <div className="flex items-center gap-2 border-2 border-black bg-[var(--yellow)] px-3 py-1.5 font-mono text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)]">
          <Keyboard className="h-4 w-4 stroke-[3]" aria-hidden="true" />
          HOTKEYS 1-0
        </div>
      </div>

      <div className="grid grid-cols-2 items-start gap-3 md:grid-cols-5 md:gap-4">
        {PAD_IDS.map((id) => (
          <SoundPad
            key={id}
            pad={pads[id]}
            accent={PAD_ACCENTS[id % PAD_ACCENTS.length]}
            meta={audioMeta[id] ?? { hasAudio: false, name: null }}
            isPlaying={Boolean(activePads[id])}
            isRebinding={rebindingId === id}
            onTrigger={() => onTrigger(id)}
            onUpload={(file) => onUpload(id, file)}
            onClear={() => onClear(id)}
            onNameChange={(name) => onNameChange(id, name)}
            onVolumeChange={(volume) => onVolumeChange(id, volume)}
            onAmbientChange={(ambient) => onAmbientChange(id, ambient)}
            onRebind={() => onRebind(id)}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-2 border-black bg-[#00E5FF] px-3 py-2 font-mono text-[11px] font-black uppercase shadow-[3px_3px_0px_0px_var(--shadow)]">
        <Zap className="h-4 w-4 shrink-0 stroke-[3]" aria-hidden="true" />
        HIT A PAD OR ITS KEY • REBIND WITH THE KEY BADGE • AMB = LOOPING AMBIENT
        SOUND • AUDIO SAVED LOCALLY
      </div>
    </section>
  );
}
