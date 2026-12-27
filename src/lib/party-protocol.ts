export const PARTY_COLORS: readonly string[] = [
  "#C3F53C",
  "#FFDE00",
  "#FF5D8F",
  "#00E5FF",
  "#FFFFFF",
  "#FF9F1C",
  "#B388FF",
  "#69F0AE",
];

export const DEFAULT_GUEST_NAME = "GUEST";
export const DEFAULT_HOST_NAME = "HOST";
export const IDENTITY_STORAGE_KEY = "soundoman:identity:v1";

// Public WebSocket MQTT relay. Party codes keep topics isolated; no accounts or server setup.
export const PARTY_BROKER_URL = "wss://broker.hivemq.com:8884/mqtt";

export interface Participant {
  id: string;
  name: string;
  color: string;
  isHost: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export type RelayMessage =
  | { type: "hello"; from: string; name: string; color: string }
  | { type: "identity"; from: string; name: string; color: string }
  | { type: "bye"; from: string }
  | { type: "end"; from: string }
  | { type: "chat"; from: string; message: ChatMessage }
  | {
      type: "welcome";
      from: string;
      to: string;
      host: Participant;
      participants: Participant[];
      chat: ChatMessage[];
    }
  | {
      type: "state";
      from: string;
      host: Participant;
      participants: Participant[];
    };

export interface ListenerIdentity {
  name: string;
  color: string;
}

export function createPartyId(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const values = new Uint8Array(6);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(values);
    for (const value of values) code += alphabet[value % alphabet.length];
  } else {
    for (let i = 0; i < 6; i++) {
      code += alphabet[Math.floor(Math.random() * alphabet.length)];
    }
  }
  return code;
}

export function createClientId(): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return Math.random().toString(36).slice(2, 14);
}

export function normalizePartyId(raw: string): string | null {
  const code = raw.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (code.length < 4 || code.length > 16) return null;
  return code;
}

export function partyInviteUrl(partyId: string): string {
  if (typeof window === "undefined") return `/party/${partyId}`;
  return `${window.location.origin}/party/${partyId}`;
}

export function extractPartyId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    const match = /\/party\/([^/?#]+)/i.exec(url.pathname);
    if (match) return normalizePartyId(match[1]);
    const queryCode = url.searchParams.get("party");
    return queryCode ? normalizePartyId(queryCode) : null;
  } catch {
    return normalizePartyId(trimmed);
  }
}

export function partyTopics(partyId: string) {
  const base = `soundoman/party/v1/${partyId.toUpperCase()}`;
  return {
    msg: `${base}/msg`,
    audio: `${base}/audio`,
  };
}

export function loadIdentity(role: "host" | "listener"): ListenerIdentity {
  const fallback: ListenerIdentity = {
    name: role === "host" ? DEFAULT_HOST_NAME : DEFAULT_GUEST_NAME,
    color: role === "host" ? PARTY_COLORS[0] : PARTY_COLORS[3],
  };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(IDENTITY_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ListenerIdentity>;
    const savedName =
      typeof parsed.name === "string" ? parsed.name.trim().slice(0, 20) : "";
    return {
      name: savedName && savedName !== DEFAULT_GUEST_NAME ? savedName : fallback.name,
      color:
        typeof parsed.color === "string" &&
        PARTY_COLORS.includes(parsed.color)
          ? parsed.color
          : fallback.color,
    };
  } catch {
    return fallback;
  }
}

export function saveIdentity(identity: ListenerIdentity): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(IDENTITY_STORAGE_KEY, JSON.stringify(identity));
  } catch {
    // Ignore storage failures.
  }
}

export function sanitizeName(name: string, fallback: string): string {
  const trimmed = name.trim().replace(/\s+/g, " ").slice(0, 20);
  return trimmed || fallback;
}

export function sanitizeColor(color: string, fallback: string): string {
  return PARTY_COLORS.includes(color) ? color : fallback;
}

export function createChatMessage(
  sender: Pick<Participant, "id" | "name" | "color">,
  text: string,
): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    senderId: sender.id,
    senderName: sender.name,
    senderColor: sender.color,
    text: text.trim().slice(0, 300),
    timestamp: Date.now(),
  };
}

export function createSystemMessage(text: string): ChatMessage {
  return {
    id: `sys-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    senderId: "system",
    senderName: "SYSTEM",
    senderColor: "#000000",
    text,
    timestamp: Date.now(),
    isSystem: true,
  };
}
