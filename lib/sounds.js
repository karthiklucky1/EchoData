/**
 * lib/sounds.js
 * Web Audio API sound utility for EchoData.
 * Lazy AudioContext creation – safe for SSR and blocked contexts.
 */

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

/**
 * Play a single oscillator tone.
 * @param {AudioContext} ctx
 * @param {number} frequency  Hz
 * @param {number} startTime  seconds from ctx.currentTime
 * @param {number} duration   seconds
 * @param {string} type       OscillatorType ('sine' | 'square' | 'sawtooth' | 'triangle')
 * @param {number} gain       0-1 peak gain
 */
function playTone(ctx, frequency, startTime, duration, type = 'sine', gain = 0.3) {
  try {
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);

    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(gain, startTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.01);
  } catch {
    // Silently ignore if audio is unavailable
  }
}

// ─── Sound Definitions ────────────────────────────────────────────────────────

function xpDing() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 880, ctx.currentTime, 0.1, 'sine', 0.35);
}

function levelUp() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Ascending C5-E5-G5 chord with overlapping notes
  playTone(ctx, 523.25, now,        0.5, 'sine', 0.3);  // C5
  playTone(ctx, 659.25, now + 0.15, 0.5, 'sine', 0.3);  // E5
  playTone(ctx, 783.99, now + 0.30, 0.5, 'sine', 0.35); // G5
}

function taskComplete() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 600, now,       0.15, 'sine', 0.3);
  playTone(ctx, 800, now + 0.2, 0.2,  'sine', 0.35);
}

function duelStart() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // Descending dramatic 3-tone
  playTone(ctx, 880, now,        0.25, 'sawtooth', 0.25);
  playTone(ctx, 660, now + 0.28, 0.25, 'sawtooth', 0.25);
  playTone(ctx, 440, now + 0.56, 0.4,  'sawtooth', 0.3);
}

function buttonClick() {
  const ctx = getAudioContext();
  if (!ctx) return;
  playTone(ctx, 440, ctx.currentTime, 0.05, 'sine', 0.2);
}

// ─── Public API ───────────────────────────────────────────────────────────────

const SOUNDS = {
  xpDing,
  levelUp,
  taskComplete,
  duelStart,
  buttonClick,
};

/**
 * Play a named sound effect.
 * @param {'xpDing'|'levelUp'|'taskComplete'|'duelStart'|'buttonClick'} type
 */
export function playSound(type) {
  if (typeof window === 'undefined') return;
  const fn = SOUNDS[type];
  if (fn) {
    try {
      fn();
    } catch {
      // Never crash on audio errors
    }
  }
}

export default playSound;
