// audio.js — every sound in The Tidal Clock Room is synthesised with
// WebAudio at run time: no audio files, nothing to load. The context is
// created on the first user interaction, as browsers require.

let ctx = null;
let master = null;
let muted = false;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, dur, type, gain, slideTo) {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  g.gain.setValueAtTime(0, start);
  g.gain.linearRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g);
  g.connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

function noiseBurst(start, dur, gain, filterFreq) {
  if (!ctx || muted) return;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.9;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, start);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  src.connect(filter);
  filter.connect(g);
  g.connect(master);
  src.start(start);
}

function now() {
  return ctx ? ctx.currentTime : 0;
}

// A short wooden tick for buttons and hotspots.
export function playClick() {
  if (!ensureAudio()) return;
  tone(620, now(), 0.07, 'triangle', 0.16, 380);
  noiseBurst(now(), 0.04, 0.08, 2400);
}

// A ratchet click for turning a drawer dial.
export function playDial() {
  if (!ensureAudio()) return;
  noiseBurst(now(), 0.05, 0.2, 3200);
  tone(1180, now(), 0.05, 'square', 0.05, 900);
}

// A soft paper-and-leather thump for picking something up.
export function playPickup() {
  if (!ensureAudio()) return;
  tone(340, now(), 0.14, 'sine', 0.22, 520);
  tone(680, now() + 0.07, 0.16, 'sine', 0.16, 840);
  noiseBurst(now(), 0.08, 0.05, 900);
}

// Metal on metal: a lock giving way.
export function playUnlock() {
  if (!ensureAudio()) return;
  const t = now();
  noiseBurst(t, 0.09, 0.26, 1800);
  tone(196, t, 0.22, 'triangle', 0.3, 130);
  tone(880, t + 0.09, 0.18, 'sine', 0.14);
  tone(1318, t + 0.16, 0.26, 'sine', 0.12);
}

// A dull buzz for a wrong code.
export function playDenied() {
  if (!ensureAudio()) return;
  const t = now();
  tone(140, t, 0.24, 'sawtooth', 0.14, 110);
  tone(147, t, 0.24, 'sawtooth', 0.1, 116);
}

// Electricity returning: a rising hum and a relay clack.
export function playPower() {
  if (!ensureAudio()) return;
  const t = now();
  tone(90, t, 0.5, 'sine', 0.2, 180);
  tone(720, t + 0.12, 0.3, 'sine', 0.08, 1440);
  noiseBurst(t + 0.3, 0.06, 0.2, 2600);
  tone(1046, t + 0.34, 0.2, 'sine', 0.12);
}

// The escape: bolt, dawn birdsong-ish arpeggio, and a far tide bell.
export function playEscape() {
  if (!ensureAudio()) return;
  const t = now();
  noiseBurst(t, 0.14, 0.3, 1200);
  tone(130, t, 0.4, 'triangle', 0.32, 87);
  const notes = [523, 659, 784, 1046, 1318];
  notes.forEach((f, i) => tone(f, t + 0.18 + i * 0.14, 0.5, 'sine', 0.14));
  // the tide bell, deep and slow, three strokes
  for (let i = 0; i < 3; i++) {
    const bt = t + 0.9 + i * 0.85;
    tone(196, bt, 1.4, 'sine', 0.2);
    tone(294, bt, 1.0, 'sine', 0.08);
    tone(392, bt, 0.7, 'sine', 0.05);
  }
}

// Map a puzzle-logic event name to its sound.
export function playEvent(event) {
  switch (event) {
    case 'pickup': playPickup(); break;
    case 'unlock': playUnlock(); break;
    case 'denied': playDenied(); break;
    case 'power': playPower(); break;
    case 'escape': playEscape(); break;
    case 'dial': playDial(); break;
    case 'select': playClick(); break;
    case 'hint': playPickup(); break;
    case 'examine': playClick(); break;
    case 'start': playUnlock(); break;
    default: break;
  }
}
