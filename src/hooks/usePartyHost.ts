"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PartyHost, type HostPartyState } from "@/lib/party-host";
import {
  partyInviteUrl,
  type ListenerIdentity,
} from "@/lib/party-protocol";

interface UsePartyHostOptions {
  partyId: string | null;
  identity: ListenerIdentity;
  ready: boolean;
  onError: (message: string) => void;
}

export function usePartyHost({
  partyId,
  identity,
  ready,
  onError,
}: UsePartyHostOptions) {
  const [state, setState] = useState<HostPartyState>({
    status: "connecting",
    host: {
      id: "host",
      name: identity.name,
      color: identity.color,
      isHost: true,
    },
    participants: [],
    chat: [],
  });
  const hostRef = useRef<PartyHost | null>(null);
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!partyId || !ready) return;

    const host = new PartyHost(partyId, identity.name, identity.color, {
      onState: setState,
      onError: (message) => onErrorRef.current(message),
    });
    hostRef.current = host;
    void host.start();

    return () => {
      host.destroy();
      hostRef.current = null;
    };
    // Identity updates are propagated via setIdentity without recreating the peer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyId, ready]);

  useEffect(() => {
    if (ready) hostRef.current?.setHostIdentity(identity.name, identity.color);
  }, [identity.name, identity.color, ready]);

  const attachAudioElement = useCallback((element: HTMLAudioElement) => {
    hostRef.current?.attachAudioElement(element);
  }, []);

  const sendChat = useCallback((text: string) => {
    hostRef.current?.sendChat(text);
  }, []);

  const endParty = useCallback(() => {
    hostRef.current?.destroy();
  }, []);

  return {
    state,
    inviteUrl: partyId ? partyInviteUrl(partyId) : "",
    attachAudioElement,
    sendChat,
    endParty,
  };
}
