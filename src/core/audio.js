/**
 * AUDIO ENGINE — Web Audio API Synthesizer + Optional Custom File Overrides
 * ---------------------------------------------------------------------------
 * Works 100% offline with zero external audio files required, including a
 * gloriously authentic dual-oscillator goose HONK!
 */
import { config } from '../../config/index.js';
import { getState } from './state.js';

let audioCtx = null;

function ensureContext() {
  if (!getState().audioEnabled) return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function tryPlayCustom(key) {
  const url = config.media.sounds?.[key];
  if (!url || !getState().audioEnabled) return false;
  try {
    const audio = new Audio(url);
    audio.volume = 0.5;
    audio.play().catch(() => {});
    return true;
  } catch {
    return false;
  }
}

export function playClick() {
  if (tryPlayCustom('click')) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(620, t);
  osc.frequency.exponentialRampToValueAtTime(220, t + 0.045);
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.055);
}

export function playStamp() {
  if (tryPlayCustom('stamp')) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(160, t);
  osc.frequency.exponentialRampToValueAtTime(48, t + 0.14);
  gain.gain.setValueAtTime(0.28, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.17);
}

export function playError() {
  if (tryPlayCustom('error')) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(210, t);
  osc.frequency.setValueAtTime(155, t + 0.1);
  gain.gain.setValueAtTime(0.11, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 0.27);
}

export function playMazeFail() {
  if (tryPlayCustom('mazeFail')) return;
  playError();
}

export function playMazeWin() {
  if (tryPlayCustom('mazeWin')) return;
  playHonk();
  setTimeout(playSuccess, 180);
}

export function playSuccess() {
  if (tryPlayCustom('success')) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const base = ctx.currentTime;
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    const t = base + i * 0.085;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.45);
  });
}

/**
 * Synthesized Dual-Oscillator Nasal Goose HONK!
 */
export function playHonk() {
  if (tryPlayCustom('honk')) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const t = ctx.currentTime;

  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc1.type = 'sawtooth';
  osc2.type = 'square';
  osc1.frequency.setValueAtTime(340, t);
  osc1.frequency.linearRampToValueAtTime(435, t + 0.06);
  osc1.frequency.linearRampToValueAtTime(310, t + 0.24);

  osc2.frequency.setValueAtTime(512, t);
  osc2.frequency.linearRampToValueAtTime(640, t + 0.06);
  osc2.frequency.linearRampToValueAtTime(465, t + 0.24);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(980, t);
  filter.Q.setValueAtTime(3.2, t);

  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(0.18, t + 0.03);
  gain.gain.setValueAtTime(0.16, t + 0.14);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.29);

  osc1.connect(filter);
  osc2.connect(filter);
  filter.connect(gain).connect(ctx.destination);

  osc1.start(t);
  osc2.start(t);
  osc1.stop(t + 0.31);
  osc2.stop(t + 0.31);
}
