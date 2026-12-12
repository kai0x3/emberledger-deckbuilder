// Generated WebAudio: paper tears, lantern chimes, bell tolls. No audio files.
let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ctx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, freq = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
  const g = ctx.createGain(); g.gain.value = gain;
  src.connect(filter).connect(g).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  draw: () => noise(0.09, 0.05, 2400),
  play: () => { noise(0.14, 0.09, 1700); tone(520, 0.12, 'triangle', 0.06, 760); },
  hit: () => { noise(0.12, 0.14, 700); tone(150, 0.16, 'square', 0.07, 70); },
  block: () => tone(340, 0.14, 'triangle', 0.1, 300),
  hurt: () => tone(220, 0.22, 'sawtooth', 0.09, 110),
  burn: () => noise(0.3, 0.07, 900),
  coin: () => { tone(1180, 0.09, 'sine', 0.09); tone(1560, 0.14, 'sine', 0.09, null, 0.07); },
  heal: () => { tone(523, 0.25, 'sine', 0.08); tone(784, 0.35, 'sine', 0.08, null, 0.12); },
  bell: () => { tone(196, 1.1, 'sine', 0.14); tone(294, 0.9, 'sine', 0.07); tone(392, 0.6, 'sine', 0.04); },
  select: () => tone(880, 0.06, 'sine', 0.05),
  endTurn: () => tone(392, 0.16, 'triangle', 0.09, 330),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.1, null, i * 0.14)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.5, 'sine', 0.1, null, i * 0.2)),
};
