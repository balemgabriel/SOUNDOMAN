"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { connect, type MqttClient } from "mqtt";
import {
  PartyAudioPlayer,
  type PartyAudioPlayerStatus,
} from "@/lib/party-audio";
import {
  createClientId,
  DEFAULT_GUEST_NAME,
  PARTY_BROKER_URL,
  partyTopics,
  type ChatMessage,
  type ListenerIdentity,
  type Participant,
  type RelayMessage,
} from "@/lib/party-protocol";

export type ListenerStatus = "connecting" | "connected" | "error" | "ended";
export type ListenerAudioStatus = PartyAudioPlayerStatus;

interface UseListeningPartyOptions {
  partyId: string;
  identity: ListenerIdentity;
  ready: boolean;
  onError: (message: string) => void;
}

export function useListeningParty({
  partyId,
  identity,
  ready,
  onError,
}: UseListeningPartyOptions) {
  const [selfId] = useState(() => createClientId());
  const [status, setStatus] = useState<ListenerStatus>("connecting");
  const [audioStatus, setAudioStatus] =
    useState<ListenerAudioStatus>("waiting");
  const statusRef = useRef<ListenerStatus>("connecting");
  const setStatusSafe = useCallback((next: ListenerStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);
  const [host, setHost] = useState<Participant | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [chat, setChat] = useState<ChatMessage[]>([]);

  const clientRef = useRef<MqttClient | null>(null);
  const playerRef = useRef<PartyAudioPlayer | null>(null);
  const identityRef = useRef(identity);
  identityRef.current = identity;
  const onErrorRef = useRef(onError);
  onErrorRef.current = onError;

  useEffect(() => {
    if (!ready || !partyId) return;
    let cancelled = false;
    const topics = partyTopics(partyId);
    let welcomeTimer: number | null = null;

    const player = new PartyAudioPlayer((next) => {
      if (!cancelled) setAudioStatus(next);
    });
    playerRef.current = player;

    function clearWelcomeTimer() {
      if (welcomeTimer !== null) {
        window.clearTimeout(welcomeTimer);
        welcomeTimer = null;
      }
    }

    const client = connect(PARTY_BROKER_URL, {
      clientId: `sm-guest-${createClientId()}`,
      clean: true,
      keepalive: 30,
      reconnectPeriod: 2500,
      protocolVersion: 4,
    });
    clientRef.current = client;

    client.on("connect", () => {
      if (cancelled) return;
      client.subscribe([topics.msg, topics.audio], { qos: 0 }, () => {
        if (cancelled) return;
        const current = identityRef.current;
        client.publish(
          topics.msg,
          JSON.stringify({
            type: "hello",
            from: selfId,
            name: current.name || DEFAULT_GUEST_NAME,
            color: current.color,
          } satisfies RelayMessage),
          { qos: 0 },
        );
        clearWelcomeTimer();
        welcomeTimer = window.setTimeout(() => {
          if (cancelled || statusRef.current === "connected") return;
          setStatusSafe("error");
          onErrorRef.current("PARTY NOT FOUND OR HOST IS OFFLINE");
        }, 10000);
      });
    });

    client.on("message", (topic, payload) => {
      if (cancelled) return;
      if (topic === topics.audio) {
        player.pushChunk(new Uint8Array(payload));
        return;
      }
      if (topic !== topics.msg) return;

      let msg: RelayMessage;
      try {
        msg = JSON.parse(payload.toString()) as RelayMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object" || msg.from === selfId) return;

      switch (msg.type) {
        case "welcome": {
          if (msg.to !== selfId) return;
          clearWelcomeTimer();
          setHost(msg.host);
          setParticipants(msg.participants);
          setChat(msg.chat);
          setStatusSafe("connected");
          break;
        }
        case "state": {
          setHost(msg.host);
          setParticipants(msg.participants);
          break;
        }
        case "chat": {
          const message = msg.message;
          if (!message?.id) return;
          setChat((current) => {
            if (current.some((item) => item.id === message.id)) return current;
            return [...current, message].slice(-80);
          });
          break;
        }
        case "end": {
          clearWelcomeTimer();
          setStatusSafe("ended");
          break;
        }
      }
    });

    client.on("error", (error) => {
      if (cancelled) return;
      clearWelcomeTimer();
      setStatusSafe("error");
      onErrorRef.current(`PARTY CONNECTION ERROR: ${error.message}`);
    });

    client.on("close", () => {
      if (cancelled) return;
      setStatusSafe(statusRef.current === "ended" ? "ended" : "connecting");
    });

    return () => {
      cancelled = true;
      clearWelcomeTimer();
      try {
        client.publish(
          topics.msg,
          JSON.stringify({ type: "bye", from: selfId } satisfies RelayMessage),
          { qos: 0 },
        );
      } catch {
        // Ignore cleanup errors.
      }
      client.end(true);
      player.destroy();
      clientRef.current = null;
      playerRef.current = null;
    };
    // `status` is intentionally read via a functional check only; avoid reconnecting on state changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [partyId, ready, selfId]);

  useEffect(() => {
    if (!ready) return;
    const client = clientRef.current;
    if (!client?.connected) return;
    client.publish(
      partyTopics(partyId).msg,
      JSON.stringify({
        type: "identity",
        from: selfId,
        name: identity.name,
        color: identity.color,
      } satisfies RelayMessage),
      { qos: 0 },
    );
  }, [identity.name, identity.color, ready, partyId, selfId]);

  const setVolume = useCallback(
    (volume: number) => {
      const clamped = Math.min(1, Math.max(0, volume));
      playerRef.current?.setVolume(clamped);
      void playerRef.current?.resume();
    },
    [],
  );

  const setMuted = useCallback((muted: boolean) => {
    playerRef.current?.setMuted(muted);
    void playerRef.current?.resume();
  }, []);

  const sendChat = useCallback(
    (text: string) => {
      const trimmed = text.trim().slice(0, 300);
      const client = clientRef.current;
      if (!trimmed || !client?.connected) return;
      const message: ChatMessage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        senderId: selfId,
        senderName: identityRef.current.name,
        senderColor: identityRef.current.color,
        text: trimmed,
        timestamp: Date.now(),
      };
      setChat((current) => [...current, message].slice(-80));
      client.publish(
        partyTopics(partyId).msg,
        JSON.stringify({
          type: "chat",
          from: selfId,
          message,
        } satisfies RelayMessage),
        { qos: 0 },
      );
    },
    [partyId, selfId],
  );

  const enableAudio = useCallback(() => {
    void playerRef.current?.resume();
  }, []);

  return {
    status,
    audioStatus,
    selfId,
    host,
    participants,
    chat,
    setVolume,
    setMuted,
    sendChat,
    enableAudio,
  };
}
