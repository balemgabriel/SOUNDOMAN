"use client";

import { ConfigImportModal } from "@/components/ConfigImportModal";
import { PlaylistDock } from "@/components/PlaylistDock";
import { SoundboardGrid } from "@/components/SoundboardGrid";
import { ToastStack } from "@/components/Toast";
import { TopBar } from "@/components/TopBar";
import { useSoundboard } from "@/hooks/useSoundboard";

export default function HomePage() {
  const board = useSoundboard();
  const activeCount = board.activePads.filter(Boolean).length;

  return (
    <div className="dot-grid min-h-screen bg-[#F4F3EE]">
      <TopBar
        onExportLink={() => void board.exportLink()}
        onStopAll={board.stopAll}
        activeCount={activeCount}
      />

      <main className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 py-6 sm:px-6 sm:py-8">
        <SoundboardGrid
          pads={board.pads}
          audioMeta={board.audioMeta}
          activePads={board.activePads}
          rebindingId={board.rebindingId}
          onTrigger={board.triggerPad}
          onUpload={(id, file) => void board.uploadAudio(id, file)}
          onClear={(id) => void board.clearPad(id)}
          onNameChange={board.setPadName}
          onVolumeChange={board.setPadVolume}
          onAmbientChange={board.setPadAmbient}
          onRebind={board.beginRebind}
        />

        <PlaylistDock
          playlistUrl={board.playlistUrl}
          parsedPlaylist={board.parsedPlaylist}
          onUrlChange={board.setPlaylistUrl}
        />

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t-4 border-black pt-4 pb-8 font-mono text-[10px] font-black uppercase tracking-wider">
          <span>SOUNDOMAN // BUILT FOR LOUD ROOMS</span>
          <span>LOCAL-FIRST • NO ACCOUNT • NO SERVER</span>
        </footer>
      </main>

      {board.pendingConfig && (
        <ConfigImportModal
          config={board.pendingConfig}
          onApply={(mode) => void board.applyPendingConfig(mode)}
          onDismiss={board.dismissPendingConfig}
        />
      )}

      <ToastStack toasts={board.toasts} />
    </div>
  );
}
