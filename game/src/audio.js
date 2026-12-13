// Tiny WebAudio lake sounds: plip, splash, reel clicks, catch chime. No files.
let ctx = null;
function ac() { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx; }
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), a.currentTime + dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
  } catch { /* sound is decoration */ }
}
export const sfx = {
  cast: () => tone(620, 0.18, 'sine', 0.07, -380),
  plip: () => tone(880, 0.12, 'sine', 0.1, -520),
  bite: () => { tone(1180, 0.1, 'square', 0.05); setTimeout(() => tone(1180, 0.1, 'square', 0.05), 110); },
  reel: () => tone(1500 + Math.random() * 500, 0.03, 'square', 0.02),
  splash: () => tone(300, 0.25, 'triangle', 0.14, -180),
  catch: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'sine', 0.1), i * 90)),
  coin: () => tone(1568, 0.16, 'sine', 0.09),
  snap: () => tone(180, 0.3, 'sawtooth', 0.1, -120),
};
