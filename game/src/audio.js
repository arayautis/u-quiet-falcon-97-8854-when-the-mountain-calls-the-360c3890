// Tiny WebAudio synth: wind, steps, strikes and the summit bell. No assets.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
export function beep(kind) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { step: [220, 0.05], hit: [140, 0.12], hurt: [90, 0.18], gear: [660, 0.16],
      quest: [523, 0.3], bell: [880, 0.5], eat: [330, 0.1], level: [784, 0.25], die: [65, 0.7] };
    const [freq, dur] = notes[kind] || notes.step;
    const o = ctx.createOscillator(), gain = ctx.createGain();
    o.type = kind === 'bell' || kind === 'quest' ? 'sine' : 'triangle';
    o.frequency.value = freq;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(gain).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
    if (kind === 'quest' || kind === 'level') setTimeout(() => beep('bell'), 140);
  } catch { /* audio is decoration; never break a turn for it */ }
}
