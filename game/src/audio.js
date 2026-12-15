// Tiny WebAudio sound effects, synthesised on the spot: a soft two-note
// chime for a find (rising with the streak), a low buzz for a miss, and
// little arpeggios for level clears. The context is created lazily on the
// first user gesture, as browsers require.
let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return false;
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
    return true;
  } catch {
    return false;
  }
}

function tone(freq, at, dur, type = 'sine', gain = 1) {
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(env);
  env.connect(master);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export const sound = {
  /** Call from any click/key handler so the context may start. */
  unlock() {
    ensureContext();
  },
  found(streak = 1) {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    const lift = Math.min(streak - 1, 6) * 40;
    tone(880 + lift, t, 0.22, 'sine', 0.9);
    tone(1318 + lift, t + 0.07, 0.3, 'sine', 0.8);
    tone(1760 + lift, t + 0.14, 0.34, 'triangle', 0.45);
  },
  wrong() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    tone(196, t, 0.2, 'square', 0.32);
    tone(147, t + 0.05, 0.26, 'square', 0.28);
  },
  hint() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    tone(1046, t, 0.16, 'triangle', 0.6);
    tone(1568, t + 0.09, 0.24, 'triangle', 0.55);
  },
  click() {
    if (!ensureContext()) return;
    tone(660, ctx.currentTime, 0.08, 'triangle', 0.5);
  },
  levelDone() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, t + i * 0.11, 0.34, 'triangle', 0.8));
  },
  victory() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, t + i * 0.13, 0.4, 'triangle', 0.85));
  },
  gameOver() {
    if (!ensureContext()) return;
    const t = ctx.currentTime;
    [392, 370, 349, 311].forEach((f, i) => tone(f, t + i * 0.16, 0.36, 'sine', 0.7));
  },
};
