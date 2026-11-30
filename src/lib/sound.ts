import { useStore } from './store';

/**
 * Tiny synthesized UI sounds (WebAudio, no files). Everything is silent until
 * the visitor unmutes; the AudioContext is created lazily on first unmuted use
 * so browsers' autoplay rules are respected.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastHover = 0;

function audio(): AudioContext | null {
  if (useStore.getState().muted) return null;
  if (!ctx) {
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, glideTo?: number) {
  const ac = audio();
  if (!ac || !master) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + 0.008);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(env).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noiseSweep(dur: number, from: number, to: number, gain: number) {
  const ac = audio();
  if (!ac || !master) return;
  const t = ac.currentTime;
  const buffer = ac.createBuffer(1, Math.floor(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 1.4;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const env = ac.createGain();
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + dur * 0.35);
  env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t);
}

export const sfx = {
  hover() {
    const now = performance.now();
    if (now - lastHover < 45) return;
    lastHover = now;
    tone(1850, 0.045, 'sine', 0.05);
  },
  click() {
    tone(620, 0.09, 'triangle', 0.12, 980);
  },
  open() {
    tone(320, 0.22, 'sine', 0.1, 760);
    noiseSweep(0.28, 600, 3200, 0.05);
  },
  close() {
    tone(700, 0.18, 'sine', 0.08, 300);
  },
  whoosh() {
    noiseSweep(0.6, 300, 2400, 0.06);
  },
  type() {
    tone(2400 + Math.random() * 400, 0.02, 'square', 0.015);
  },
  unmute() {
    // Called right after unmuting so the visitor hears it worked.
    tone(520, 0.12, 'sine', 0.1, 1040);
    window.setTimeout(() => tone(1040, 0.16, 'sine', 0.08), 90);
  },
};
