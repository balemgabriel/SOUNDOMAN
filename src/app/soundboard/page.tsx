"use client";

import { useEffect, useRef, useState } from "react";
import { ConfigImportModal } from "@/components/ConfigImportModal";
import { PartyHostBar, PartyHostPanel } from "@/components/PartyHostPanel";
import { PlaylistDock } from "@/components/PlaylistDock";
import { SoundboardGrid } from "@/components/SoundboardGrid";
import { ToastStack } from "@/components/Toast";
import { TopBar } from "@/components/TopBar";
import { usePartyHost } from "@/hooks/usePartyHost";
import { usePartyIdentity } from "@/hooks/usePartyIdentity";
import { useSoundboard } from "@/hooks/useSoundboard";
import { copyToClipboard } from "@/lib/share";
import { createPartyId } from "@/lib/party-protocol";

export default function SoundboardPage() {
  const identity = usePartyIdentity("host");
  const [partyId, setPartyId] = useState<string | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const copiedRef = useRef(false);
  const notifyRef = useRef<(message: string, tone?: "default" | "success" | "danger") => void>(
    () => {},
  );

  const party = usePartyHost({
    partyId,
    identity: identity.identity,
    ready: identity.ready,
    onError: (message) => notifyRef.current(message, "danger"),
  });

  const board = useSoundboard({
    onAudioElement: party.attachAudioElement,
  });
  notifyRef.current = board.notify;

  const activeCount = board.activePads.filter(Boolean).length;
  const inviteUrl = party.inviteUrl;

  useEffect(() => {
    if (party.state.status !== "live" || copiedRef.current || !inviteUrl) return;
    copiedRef.current = true;
    void copyToClipboard(inviteUrl).then((copied) =>
      board.notify(
        copied
          ? `PARTY LIVE — INVITE LINK COPIED! CODE: ${partyId}`
          : `PARTY LIVE — COPY INVITE LINK FROM PARTY PANEL (CODE: ${partyId})`,
        "success",
      ),
    );
  }, [party.state.status, inviteUrl, partyId, board.notify]);

  const handleCopyInvite = () => {
    void copyToClipboard(inviteUrl).then((copied) =>
      board.notify(
        copied ? "INVITE LINK COPIED!" : "COPY FAILED — COPY LINK FROM PANEL",
        copied ? "success" : "danger",
      ),
    );
  };

  const handleHostParty = () => {
    if (partyId) {
      setPanelOpen((open) => !open);
      return;
    }
    copiedRef.current = false;
    setPartyId(createPartyId());
    setPanelOpen(true);
  };

  const handleEndParty = () => {
    party.endParty();
    setPartyId(null);
    setPanelOpen(false);
    copiedRef.current = false;
    board.notify("LISTENING PARTY ENDED");
  };

  return (
    <div className="dot-grid min-h-screen bg-[var(--bg)]">
      <TopBar
        onExportLink={() => void board.exportLink()}
        onStopAll={board.stopAll}
        activeCount={activeCount}
        onHostParty={handleHostParty}
        isHosting={partyId !== null}
        listenerCount={party.state.participants.filter((p) => !p.isHost).length}
        onTogglePartyPanel={() => setPanelOpen((open) => !open)}
        panelOpen={panelOpen}
      />

      {partyId !== null && (
        <PartyHostBar
          partyId={partyId}
          listenerCount={party.state.participants.filter((p) => !p.isHost).length}
          status={party.state.status}
          onCopyInvite={handleCopyInvite}
          onTogglePanel={() => setPanelOpen((open) => !open)}
          onEndParty={handleEndParty}
          panelOpen={panelOpen}
        />
      )}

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

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t-4 border-[var(--border)] pt-4 pb-8 font-mono text-[10px] font-black uppercase tracking-wider">
          <span>SOUNDOMAN // BUILT FOR LOUD ROOMS</span>
          <span>LOCAL-FIRST • NO ACCOUNT • NO SERVER</span>
        </footer>
      </main>

      {partyId !== null && panelOpen && (
        <PartyHostPanel
          partyId={partyId}
          inviteUrl={inviteUrl}
          participants={party.state.participants}
          chat={party.state.chat}
          identity={identity.identity}
          onIdentityChange={identity.update}
          onSendChat={party.sendChat}
          onCopyInvite={handleCopyInvite}
          onClose={() => setPanelOpen(false)}
        />
      )}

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
