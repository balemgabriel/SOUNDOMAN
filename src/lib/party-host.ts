import { connect, type MqttClient } from "mqtt";
import { PartyAudioCapture } from "@/lib/party-audio";
import {
  createChatMessage,
  createClientId,
  createSystemMessage,
  DEFAULT_HOST_NAME,
  PARTY_BROKER_URL,
  partyTopics,
  sanitizeColor,
  sanitizeName,
  type ChatMessage,
  type ListenerIdentity,
  type Participant,
  type RelayMessage,
} from "@/lib/party-protocol";

export type PartyHostStatus = "connecting" | "live" | "error" | "ended";

export interface HostPartyState {
  status: PartyHostStatus;
  host: Participant;
  participants: Participant[];
  chat: ChatMessage[];
}

interface PartyHostCallbacks {
  onState: (state: HostPartyState) => void;
  onError: (message: string) => void;
}

export class PartyHost {
  private client: MqttClient | null = null;
  private capture: PartyAudioCapture;
  private participants = new Map<string, Participant>();
  private chat: ChatMessage[] = [];
  private destroyed = false;
  private status: PartyHostStatus = "connecting";
  private host: Participant;
  private topics;

  constructor(
    private partyId: string,
    hostName: string,
    hostColor: string,
    private callbacks: PartyHostCallbacks,
  ) {
    this.topics = partyTopics(partyId);
    this.host = {
      id: "host",
      name: sanitizeName(hostName, DEFAULT_HOST_NAME),
      color: sanitizeColor(hostColor, "#C3F53C"),
      isHost: true,
    };
    this.participants.set("host", this.host);
    this.capture = new PartyAudioCapture((data) => {
      if (this.destroyed || !this.client?.connected) return;
      this.client.publish(this.topics.audio, data as unknown as Buffer, { qos: 0 });
    });
    this.emitState();
  }

  async start(): Promise<void> {
    if (this.destroyed) return;

    const client = connect(PARTY_BROKER_URL, {
      clientId: `sm-host-${createClientId()}`,
      clean: true,
      keepalive: 30,
      reconnectPeriod: 2500,
      protocolVersion: 4,
    });
    this.client = client;

    client.on("connect", () => {
      if (this.destroyed) return;
      this.status = "live";
      client.subscribe(this.topics.msg, { qos: 0 });
      this.emitState();
    });

    client.on("message", (topic, payload) => {
      if (this.destroyed || topic !== this.topics.msg) return;
      let msg: RelayMessage;
      try {
        msg = JSON.parse(payload.toString()) as RelayMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg !== "object" || !msg.from || msg.from === "host") {
        return;
      }
      this.handleMessage(msg);
    });

    client.on("error", (error) => {
      if (this.destroyed) return;
      this.status = "error";
      this.callbacks.onError(`PARTY CONNECTION ERROR: ${error.message}`);
      this.emitState();
    });

    client.on("close", () => {
      if (this.destroyed) return;
      this.status = "connecting";
      this.emitState();
    });
  }

  private handleMessage(msg: RelayMessage): void {
    switch (msg.type) {
      case "hello": {
        const participant: Participant = {
          id: msg.from,
          name: sanitizeName(msg.name, "GUEST"),
          color: sanitizeColor(msg.color, "#00E5FF"),
          isHost: false,
        };
        this.participants.set(msg.from, participant);
        const system = createSystemMessage(`${participant.name} joined the party`);
        this.appendChat(system);
        this.publish({ type: "chat", from: "host", message: system });
        this.publish({
          type: "welcome",
          from: "host",
          to: msg.from,
          host: this.host,
          participants: this.getParticipants(),
          chat: this.chat,
        });
        this.publishState();
        break;
      }
      case "identity": {
        const existing = this.participants.get(msg.from);
        if (!existing) return;
        this.participants.set(msg.from, {
          ...existing,
          name: sanitizeName(msg.name, "GUEST"),
          color: sanitizeColor(msg.color, "#00E5FF"),
        });
        this.publishState();
        break;
      }
      case "chat": {
        const sender = this.participants.get(msg.from);
        if (!sender) return;
        const incoming = msg.message;
        if (!incoming?.id || !incoming.text?.trim()) return;
        // Guests publish chat directly to the shared topic; host only records it.
        this.appendChat({
          ...incoming,
          senderId: sender.id,
          senderName: sender.name,
          senderColor: sender.color,
          text: incoming.text.trim().slice(0, 300),
        });
        break;
      }
      case "bye": {
        const leaving = this.participants.get(msg.from);
        if (!leaving) return;
        this.participants.delete(msg.from);
        const system = createSystemMessage(`${leaving.name} left the party`);
        this.appendChat(system);
        this.publish({ type: "chat", from: "host", message: system });
        this.publishState();
        break;
      }
    }
  }

  private appendChat(message: ChatMessage): void {
    this.chat = [...this.chat, message].slice(-80);
    this.emitState();
  }

  private publish(message: RelayMessage): void {
    if (!this.client?.connected) return;
    try {
      this.client.publish(this.topics.msg, JSON.stringify(message), { qos: 0 });
    } catch {
      // Client may have disconnected mid-send.
    }
  }

  private publishState(): void {
    this.publish({
      type: "state",
      from: "host",
      host: this.host,
      participants: this.getParticipants(),
    });
  }

  private getParticipants(): Participant[] {
    return [...this.participants.values()];
  }

  private emitState(): void {
    this.callbacks.onState({
      status: this.status,
      host: this.host,
      participants: this.getParticipants(),
      chat: this.chat,
    });
  }

  /** Routes a host soundboard voice into both local speakers and the party relay. */
  attachAudioElement(element: HTMLAudioElement): void {
    if (!this.destroyed) this.capture.attachAudioElement(element);
  }

  setHostIdentity(name: string, color: string): void {
    this.host = {
      ...this.host,
      name: sanitizeName(name, DEFAULT_HOST_NAME),
      color: sanitizeColor(color, "#C3F53C"),
    };
    this.participants.set("host", this.host);
    this.publishState();
    this.emitState();
  }

  setIdentity(identity: ListenerIdentity): void {
    this.setHostIdentity(identity.name, identity.color);
  }

  sendChat(text: string): void {
    const trimmed = text.trim().slice(0, 300);
    if (!trimmed) return;
    const message = createChatMessage(this.host, trimmed);
    this.appendChat(message);
    this.publish({ type: "chat", from: "host", message });
  }

  destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.status = "ended";
    this.capture.destroy();
    if (this.client) {
      try {
        this.client.publish(
          this.topics.msg,
          JSON.stringify({ type: "end", from: "host" } satisfies RelayMessage),
          { qos: 0 },
        );
      } catch {
        // Ignore publish errors during shutdown.
      }
      this.client.end(true);
      this.client = null;
    }
    this.participants.clear();
    this.callbacks.onState({
      status: "ended",
      host: this.host,
      participants: [],
      chat: this.chat,
    });
  }
}
