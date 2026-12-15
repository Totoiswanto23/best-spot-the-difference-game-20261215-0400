// Double Take — WebAudio synth only. No audio files, no network.
// The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensure();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t0 = ac.currentTime + at;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

export const sfx = {
  // Find arpeggio climbs with the combo.
  found(combo = 1) {
    const base = Math.min(SCALE.length - 3, Math.max(0, combo - 1));
    tone(SCALE[base], 0, 0.22, 'triangle', 0.2);
    tone(SCALE[base + 1], 0.07, 0.22, 'triangle', 0.2);
    tone(SCALE[base + 2], 0.14, 0.34, 'triangle', 0.22);
  },
  wrong() {
    tone(160, 0, 0.22, 'sawtooth', 0.1);
    tone(118, 0.05, 0.26, 'sawtooth', 0.1);
  },
  already() {
    tone(392, 0, 0.14, 'sine', 0.12);
  },
  hint() {
    tone(1567.98, 0, 0.3, 'sine', 0.14);
    tone(2093, 0.1, 0.4, 'sine', 0.12);
  },
  click() {
    tone(740, 0, 0.07, 'triangle', 0.1);
  },
  clear() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.11, 0.42, 'triangle', 0.2));
  },
  campaign() {
    [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      tone(f, i * 0.13, 0.5, 'triangle', 0.2));
  },
};
