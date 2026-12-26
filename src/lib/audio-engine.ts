import { clampVolume, sanitizeAudioUrl } from "@/lib/pads";

interface Voice {
  element: HTMLAudioElement;
  padId: number;
}

interface AudioEngineCallbacks {
  onActiveChange: (padId: number, playing: boolean) => void;
  onError?: (message: string) => void;
  onAudioElement?: (element: HTMLAudioElement) => void;
}

/**
 * Each trigger creates its own HTMLAudioElement so rapid re-triggers always
 * restart at 0:00 without overlapping old voices. Object URLs for local blobs
 * are cached per pad and revoked when replaced or disposed.
 */
export class AudioEngine {
  private blobUrls = new Map<number, string>();
  private voices = new Set<Voice>();
  private onActiveChange: (padId: number, playing: boolean) => void;
  private onError?: (message: string) => void;
  private onAudioElement?: (element: HTMLAudioElement) => void;

  constructor(callbacks: AudioEngineCallbacks) {
    this.onActiveChange = callbacks.onActiveChange;
    this.onError = callbacks.onError;
    this.onAudioElement = callbacks.onAudioElement;
  }

  setBlobSource(padId: number, blob: Blob | null): void {
    this.stopPad(padId);
    const previous = this.blobUrls.get(padId);
    if (previous) {
      URL.revokeObjectURL(previous);
      this.blobUrls.delete(padId);
    }
    if (blob) {
      this.blobUrls.set(padId, URL.createObjectURL(blob));
    }
  }

  hasSource(padId: number, externalUrl?: string): boolean {
    return Boolean(this.blobUrls.get(padId) || sanitizeAudioUrl(externalUrl));
  }

  play(
    padId: number,
    source: Blob | string | null,
    volume: number,
    options?: { loop?: boolean },
  ): boolean {
    let src = this.blobUrls.get(padId);

    if (!src && source instanceof Blob) {
      this.setBlobSource(padId, source);
      src = this.blobUrls.get(padId);
    }

    if (!src && typeof source === "string") {
      src = sanitizeAudioUrl(source);
    }

    if (!src) return false;

    const loop = options?.loop === true;
    // Retriggering should restart from 0:00 without overlapping old voices.
    this.stopPad(padId);

    const element = new Audio(src);
    element.preload = "auto";
    element.volume = clampVolume(volume);
    element.loop = loop;
    try {
      element.currentTime = 0;
    } catch {
      // Metadata is not loaded yet; a fresh Audio element already starts at 0.
    }
    this.onAudioElement?.(element);

    const voice: Voice = { element, padId };
    this.voices.add(voice);
    this.notifyIfActive(padId);

    const cleanup = () => {
      this.removeVoice(voice);
    };

    element.onended = cleanup;
    element.onerror = () => {
      cleanup();
      this.onError?.("AUDIO FAILED TO LOAD");
    };

    void element.play().catch(() => {
      cleanup();
      this.onError?.("PLAYBACK BLOCKED — TAP THE PAD AGAIN");
    });

    return true;
  }

  isPlaying(padId: number): boolean {
    return [...this.voices].some((v) => v.padId === padId);
  }

  setVolume(padId: number, volume: number): void {
    const clamped = clampVolume(volume);
    for (const voice of this.voices) {
      if (voice.padId === padId) {
        voice.element.volume = clamped;
      }
    }
  }

  stopPad(padId: number): void {
    for (const voice of [...this.voices]) {
      if (voice.padId === padId) {
        this.removeVoice(voice);
      }
    }
  }

  stopAll(): void {
    for (const voice of [...this.voices]) {
      this.removeVoice(voice);
    }
  }

  dispose(): void {
    this.stopAll();
    for (const url of this.blobUrls.values()) {
      URL.revokeObjectURL(url);
    }
    this.blobUrls.clear();
    this.onActiveChange = () => {};
    this.onError = undefined;
  }

  private removeVoice(voice: Voice): void {
    if (!this.voices.delete(voice)) return;
    voice.element.onended = null;
    voice.element.onerror = null;
    try {
      voice.element.pause();
      voice.element.currentTime = 0;
    } catch {
      // Ignore pause/seek errors on unloaded media.
    }
    voice.element.removeAttribute("src");
    voice.element.load();
    this.notifyIfActive(voice.padId);
  }

  private notifyIfActive(padId: number): void {
    const stillPlaying = [...this.voices].some((v) => v.padId === padId);
    this.onActiveChange(padId, stillPlaying);
  }
}
