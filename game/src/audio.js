// WebAudio SFX, all synthesised: card snap, hit thud, block chime, tide wash.
let ctx = null;
let muted = false;
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type, gain, slideTo) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  amp.gain.setValueAtTime(gain, t);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t); osc.stop(t + dur + 0.02);
}
function noise(dur, gain, lowpass) {
  if (muted || !ensure()) return;
  const t = ctx.currentTime;
  const buf = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * dur), ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = lowpass;
  const amp = ctx.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t);
}
export const sfx = {
  card() { noise(0.09, 0.16, 5200); tone(660, 0.08, 'triangle', 0.05, 920); },
  hit(big) { noise(0.16, big ? 0.4 : 0.24, 900); tone(big ? 90 : 130, 0.2, 'sine', 0.3, 48); },
  block() { tone(1180, 0.16, 'sine', 0.12, 1560); tone(1760, 0.22, 'sine', 0.06); },
  hurt() { tone(220, 0.22, 'sawtooth', 0.1, 110); noise(0.12, 0.14, 700); },
  salt() { noise(0.2, 0.1, 3400); tone(440, 0.18, 'triangle', 0.06, 330); },
  power() { [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.24, 'triangle', 0.09), i * 80)); },
  gold() { tone(1568, 0.12, 'square', 0.045); setTimeout(() => tone(2093, 0.18, 'square', 0.04), 70); },
  turn() { noise(0.5, 0.07, 620); tone(196, 0.4, 'sine', 0.05, 147); },
  win() { [392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.4, 'triangle', 0.1), i * 130)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.09), i * 160)); },
  toggleMute() { muted = !muted; return muted; },
};
