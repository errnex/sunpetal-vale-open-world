// Tiny WebAudio synth: no audio files, every sound is a few oscillators.
let ctx = null;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.12, slide = 0) {
  const a = ensure(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(vol, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
export const sfx = {
  coin() { tone(988, 0.12, 'triangle', 0.14); setTimeout(() => tone(1319, 0.2, 'triangle', 0.12), 70); },
  lantern() { [659, 880, 1175].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'sine', 0.13), i * 90)); },
  quest() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.14), i * 110)); },
  swing() { tone(720, 0.14, 'sawtooth', 0.045, -520); },
  pop() { tone(320, 0.16, 'sine', 0.16, 380); },
  neigh() { tone(880, 0.28, 'sawtooth', 0.05, -360); setTimeout(() => tone(740, 0.22, 'sawtooth', 0.045, -260), 130); },
  splash() { tone(240, 0.3, 'sine', 0.1, -120); },
  talk() { tone(587, 0.1, 'triangle', 0.1); setTimeout(() => tone(740, 0.14, 'triangle', 0.1), 90); },
};
let musicTimer = null;
export function startMusic() {
  if (musicTimer) return;
  const scale = [523, 587, 659, 784, 880, 784, 659, 587];
  let step = 0;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    tone(scale[step % scale.length], 0.9, 'triangle', 0.028);
    if (step % 4 === 0) tone(262, 1.6, 'sine', 0.035);
    step++;
  }, 620);
}
