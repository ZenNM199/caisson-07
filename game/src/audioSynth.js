// Procedural Web Audio: sea through iron, brass detents, telegraph tones,
// the surge of a flooded well. No files, unlocked on the first gesture.
export function createProceduralAudio() {
  const A = { ctx: null, master: null, muted: false };
  A.unlock = () => {
    if (A.ctx) { if (A.ctx.state === 'suspended') A.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    A.ctx = new C(); A.master = A.ctx.createGain(); A.master.gain.value = .8;
    A.master.connect(A.ctx.destination); ambience(A);
  };
  A.toggleMute = () => { A.muted = !A.muted;
    if (A.master) A.master.gain.value = A.muted ? 0 : .8; return A.muted; };
  return A;
}
function noiseBuffer(ctx, secs = 2, bright = false) {
  const b = ctx.createBuffer(1, ctx.sampleRate * secs, ctx.sampleRate);
  const d = b.getChannelData(0); let last = 0;
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1;
    last = (last + .02 * w) / 1.02;
    d[i] = bright ? w * .7 : last * 3.2; } // sea is pink; rain and brass need the top end
  return b;
}
function ambience(A) {
  const ctx = A.ctx;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(ctx, 4); src.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 95; bp.Q.value = 1.8;
  const g = ctx.createGain(); g.gain.value = .5;
  src.connect(bp).connect(g).connect(A.master); src.start();
  const hum = ctx.createOscillator(); hum.frequency.value = 52;
  const hg = ctx.createGain(); hg.gain.value = .035;
  hum.connect(hg).connect(A.master); hum.start();
  const rain = ctx.createBufferSource(); rain.buffer = noiseBuffer(ctx, 3, true); rain.loop = true;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3200;
  const rg = ctx.createGain(); rg.gain.value = .05;
  rain.connect(hp).connect(rg).connect(A.master); rain.start();
  // slow swell breathing
  const lfo = ctx.createOscillator(); lfo.frequency.value = .09;
  const lg = ctx.createGain(); lg.gain.value = .18;
  lfo.connect(lg).connect(g.gain); lfo.start();
}
function tone(A, freq, dur, type = 'sine', vol = .2, when = 0, slide = 0) {
  if (!A.ctx || A.muted) return;
  const t = A.ctx.currentTime + when, o = A.ctx.createOscillator(), g = A.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  if (type === 'sawtooth') { const f = A.ctx.createBiquadFilter(); // filtered solenoid, not a buzz saw
    f.type = 'lowpass'; f.frequency.value = 620; o.connect(f).connect(g); } else o.connect(g);
  g.connect(A.master); o.start(t); o.stop(t + dur + .05);
}
function burst(A, freq, dur, vol = .25, type = 'bandpass', when = 0) {
  if (!A.ctx || A.muted) return;
  const t = A.ctx.currentTime + when, s = A.ctx.createBufferSource();
  s.buffer = noiseBuffer(A.ctx, .5, true);
  const f = A.ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 2.2;
  const g = A.ctx.createGain(); g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(A.master); s.start(t); s.stop(t + dur + .05);
}
export function playBrassDetent(A) { burst(A, 1800, .022, .5); tone(A, 640, .055, 'triangle', .14); }
export function playKeypadTone(A) { tone(A, 520, .048, 'sine', .16); tone(A, 780, .048, 'sine', .11); burst(A, 2400, .03, .2); }
export function playPickup(A) { tone(A, 660, .14, 'triangle', .14); tone(A, 990, .2, 'sine', .1, .05); }
export function playLever(A) { burst(A, 300, .3, .5, 'lowpass'); tone(A, 98, .35, 'triangle', .2, .02, 73); }
export function playTideSurge(A) {
  if (!A.ctx || A.muted) return;
  const t = A.ctx.currentTime, s = A.ctx.createBufferSource(); s.buffer = noiseBuffer(A.ctx, 2.4);
  const f = A.ctx.createBiquadFilter(); f.type = 'lowpass';
  f.frequency.setValueAtTime(180, t); f.frequency.linearRampToValueAtTime(920, t + .8);
  f.frequency.linearRampToValueAtTime(260, t + 1.8);
  const g = A.ctx.createGain(); g.gain.setValueAtTime(.001, t);
  g.gain.exponentialRampToValueAtTime(.85, t + .5); g.gain.exponentialRampToValueAtTime(.001, t + 2.1);
  s.connect(f).connect(g).connect(A.master); s.start(t); s.stop(t + 2.3);
}
export function playLockVerdict(A, ok) {
  if (ok) { [330, 495, 660].forEach((f, i) => tone(A, f, .5, 'triangle', .16, i * .09));
    burst(A, 1500, .12, .3, 'bandpass', .02); }
  else tone(A, 140, .4, 'sawtooth', .08, 0, 95);
}
export function playInterkomBell(A) { tone(A, 1120, .42, 'sine', .14); tone(A, 1120, .42, 'sine', .12, .28); }
export function playBulkhead(A) {
  for (let i = 0; i < 6; i++) { burst(A, 220, .25, .6, 'lowpass', i * .13); tone(A, 82, .3, 'triangle', .2, i * .13); }
  burst(A, 500, 1.6, .35, 'lowpass', .8); tone(A, 65, 1.8, 'sine', .18, .8, 49);
  [262, 392, 523, 784].forEach((f, i) => tone(A, f, 1.4, 'triangle', .1, 1.2 + i * .14));
}
