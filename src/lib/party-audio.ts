/** PCM audio relay helpers: host capture into mono chunks, listener buffered playback. */

const CHUNK_SECONDS = 0.2;
const HEADER_BYTES = 4;
const HEADER_MAGIC_0 = 0x53; // "S"
const HEADER_MAGIC_1 = 0x4d; // "M"
const TARGET_RATE = 24000;
const PLAYBACK_LEAD_SECONDS = 0.16;
const MAX_BUFFER_SECONDS = 1.4;

function getAudioContextClass(): typeof AudioContext | null {
  if (typeof window === "undefined") return null;
  return (
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext ??
    null
  );
}

export class PartyAudioCapture {
  private ctx: AudioContext | null = null;
  private processor: ScriptProcessorNode | null = null;
  private silent: GainNode | null = null;
  private tapped = new WeakSet<HTMLAudioElement>();
  private buffer: Float32Array | null = null;
  private offset = 0;
  private rate = TARGET_RATE;
  private destroyed = false;

  constructor(private onChunk: (data: Uint8Array) => void) {}

  private ensureContext(): boolean {
    if (this.ctx) return true;
    const AudioCtx = getAudioContextClass();
    if (!AudioCtx) return false;

    try {
      this.ctx = new AudioCtx({ sampleRate: TARGET_RATE });
    } catch {
      this.ctx = new AudioCtx();
    }
    const ctx = this.ctx;
    const nativeRate = ctx.sampleRate;
    const factor = nativeRate % TARGET_RATE === 0 ? nativeRate / TARGET_RATE : 1;
    this.rate = nativeRate / factor;

    this.processor = ctx.createScriptProcessor(4096, 2, 1);
    this.silent = ctx.createGain();
    this.silent.gain.value = 0;
    this.processor.connect(this.silent);
    this.silent.connect(ctx.destination);
    this.processor.onaudioprocess = (event) => {
      if (this.destroyed) return;
      this.consume(
        event.inputBuffer.getChannelData(0),
        event.inputBuffer.numberOfChannels > 1
          ? event.inputBuffer.getChannelData(1)
          : null,
        factor,
      );
    };
    return true;
  }

  private consume(left: Float32Array, right: Float32Array | null, factor: number): void {
    if (!this.buffer) {
      this.buffer = new Float32Array(Math.round(this.rate * CHUNK_SECONDS));
      this.offset = 0;
    }

    const count = Math.floor(left.length / factor);
    for (let i = 0; i < count; i++) {
      let sum = 0;
      for (let j = 0; j < factor; j++) {
        const index = i * factor + j;
        sum += right ? (left[index] + right[index]) * 0.5 : left[index];
      }
      this.buffer[this.offset++] = sum / factor;
      if (this.offset === this.buffer.length) {
        this.emit(this.buffer);
        this.buffer = new Float32Array(Math.round(this.rate * CHUNK_SECONDS));
        this.offset = 0;
      }
    }
  }

  private emit(samples: Float32Array): void {
    const out = new Uint8Array(HEADER_BYTES + samples.length * 2);
    out[0] = HEADER_MAGIC_0;
    out[1] = HEADER_MAGIC_1;
    out[2] = this.rate & 0xff;
    out[3] = (this.rate >> 8) & 0xff;
    const view = new DataView(out.buffer);
    for (let i = 0; i < samples.length; i++) {
      const clamped = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(HEADER_BYTES + i * 2, Math.round(clamped * 32767), true);
    }
    try {
      this.onChunk(out);
    } catch {
      // Client may have disconnected mid-chunk.
    }
  }

  /** Routes a host soundboard voice into both local speakers and the party relay. */
  attachAudioElement(element: HTMLAudioElement): void {
    if (this.destroyed || this.tapped.has(element)) return;
    if (!this.ensureContext() || !this.ctx || !this.processor) return;

    try {
      this.tapped.add(element);
      const source = this.ctx.createMediaElementSource(element);
      source.connect(this.ctx.destination);
      source.connect(this.processor);
      if (this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
    } catch {
      // Element may already be routed; ignore duplicate taps.
    }
  }

  destroy(): void {
    this.destroyed = true;
    if (this.processor) {
      this.processor.onaudioprocess = null;
      try {
        this.processor.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
      this.processor = null;
    }
    try {
      this.silent?.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
    this.silent = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.buffer = null;
    this.offset = 0;
  }
}

export type PartyAudioPlayerStatus = "waiting" | "playing" | "blocked";

export class PartyAudioPlayer {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;
  private nextTime = 0;
  private volume = 1;
  private muted = false;
  private status: PartyAudioPlayerStatus = "waiting";
  private destroyed = false;

  constructor(private onStatus: (status: PartyAudioPlayerStatus) => void) {}

  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    const AudioCtx = getAudioContextClass();
    if (!AudioCtx) return null;
    this.ctx = new AudioCtx();
    this.gain = this.ctx.createGain();
    this.gain.gain.value = this.muted ? 0 : this.volume;
    this.gain.connect(this.ctx.destination);
    return this.ctx;
  }

  private setStatus(status: PartyAudioPlayerStatus): void {
    if (this.status === status) return;
    this.status = status;
    this.onStatus(status);
  }

  async resume(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    try {
      if (ctx.state === "suspended") await ctx.resume();
      const running = ctx.state === "running";
      if (running) this.setStatus("playing");
      else this.setStatus("blocked");
      return running;
    } catch {
      this.setStatus("blocked");
      return false;
    }
  }

  setVolume(volume: number): void {
    this.volume = Math.min(1, Math.max(0, volume));
    this.applyGain();
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.applyGain();
  }

  private applyGain(): void {
    if (!this.ctx || !this.gain) return;
    this.gain.gain.setTargetAtTime(
      this.muted ? 0 : this.volume,
      this.ctx.currentTime,
      0.01,
    );
  }

  pushChunk(data: Uint8Array): void {
    if (this.destroyed) return;
    if (
      data.length < HEADER_BYTES + 2 ||
      data[0] !== HEADER_MAGIC_0 ||
      data[1] !== HEADER_MAGIC_1
    ) {
      return;
    }
    const rate = data[2] | (data[3] << 8);
    if (rate < 8000 || rate > 96000) return;

    const ctx = this.ensureContext();
    if (!ctx || !this.gain) return;
    if (ctx.state !== "running") {
      this.setStatus("blocked");
      return;
    }

    const frameCount = Math.floor((data.length - HEADER_BYTES) / 2);
    const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
    const samples = new Float32Array(frameCount);
    for (let i = 0; i < frameCount; i++) {
      samples[i] = view.getInt16(HEADER_BYTES + i * 2, true) / 32768;
    }

    const outRate = ctx.sampleRate;
    let buffer: AudioBuffer;
    if (rate === outRate) {
      buffer = ctx.createBuffer(1, frameCount, outRate);
      buffer.copyToChannel(samples, 0);
    } else {
      const ratio = rate / outRate;
      const outLength = Math.max(1, Math.round(frameCount / ratio));
      buffer = ctx.createBuffer(1, outLength, outRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < outLength; i++) {
        const pos = i * ratio;
        const start = Math.floor(pos);
        const end = Math.min(frameCount - 1, start + 1);
        const frac = pos - start;
        output[i] = samples[start] * (1 - frac) + samples[end] * frac;
      }
    }

    const now = ctx.currentTime;
    if (this.nextTime < now + PLAYBACK_LEAD_SECONDS) {
      this.nextTime = now + PLAYBACK_LEAD_SECONDS;
    } else if (this.nextTime > now + MAX_BUFFER_SECONDS) {
      this.nextTime = now + PLAYBACK_LEAD_SECONDS;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(this.gain);
    source.start(this.nextTime);
    this.nextTime += buffer.duration;
    this.setStatus("playing");
  }

  destroy(): void {
    this.destroyed = true;
    try {
      this.gain?.disconnect();
    } catch {
      // Ignore disconnect errors.
    }
    this.gain = null;
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.status = "waiting";
  }
}
