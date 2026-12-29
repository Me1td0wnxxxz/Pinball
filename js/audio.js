// Alle Klänge werden live synthetisiert – keine Samples, keine fremden Aufnahmen.
let ctx, master, mus, noiseBuf, last = {}, want = { sound: true, music: true }, mode = 0, step = 0, next = 0, timer;
let broken = false;
// Ton ist Beiwerk: Kann das Gerät keinen öffnen, läuft das Spiel stumm weiter
export function unlock() {
  if (broken) return; try { open(); } catch (e) { broken = true; ctx = null; clearInterval(timer); console.warn('Kein Ton:', e); }
}
function open() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = .5; master.connect(comp); mus = ctx.createGain(); mus.gain.value = .16; mus.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    timer = setInterval(sched, 60);
  }
  if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
}
export const suspend = () => ctx?.suspend()?.catch(() => {});
export const setAudio = o => Object.assign(want, o);
export const music = m => { mode = m; };
function tone(f0, f1, dur, type = 'square', vol = .2, at = 0, out = master) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .004); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + .02);
}
function noise(dur, freq, vol = .3, q = 1, type = 'bandpass', at = 0) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f).connect(g).connect(master); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
}
const seq = (notes, d, type, vol) => notes.forEach((n, i) => n && tone(n, n, d * 1.6, type, vol, i * d));
const S = {
  flip: () => { noise(.05, 900, .5); tone(140, 70, .06, 'triangle', .4); }, flipOff: () => noise(.04, 500, .18),
  flapShut: () => { noise(.05, 600, .35); tone(300, 420, .07, 'triangle', .2); }, flapOpen: () => tone(420, 240, .1, 'triangle', .2),
  wall: v => { const k = Math.min(1, v / 250); noise(.04, 1800, .05 + k * .2, 2); }, sling: () => { noise(.06, 1400, .5); tone(320, 120, .09, 'sawtooth', .16); },
  bump: l => { tone(240 + l * 70, 90, .13, 'square', .22); noise(.04, 2400, .25); }, target: () => tone(880, 1320, .09, 'square', .12), drop: () => { noise(.07, 700, .45); tone(660, 330, .1, 'square', .14); },
  spin: () => tone(1500, 1200, .025, 'square', .07), flag: () => noise(.08, 3000, .15), roll: n => tone(500 + (n || 1) * 90, 520 + (n || 1) * 90, .08, 'triangle', .28),
  gate: d => tone(420 * 1.19 ** d, 440 * 1.19 ** d, .09, 'square', .13), feed: () => { noise(.05, 300, .4); noise(.05, 420, .3, 1, 'bandpass', .12); }, launch: p => { noise(.18, 260, .7); tone(90, 260 + p * 300, .3, 'sawtooth', .16); },
  rampIn: () => tone(200, 700, .4, 'sawtooth', .07), ramp: () => seq([523, 659, 784, 1047], .06, 'square', .12), hyper: () => { tone(120, 1600, .9, 'sawtooth', .1); tone(123, 1640, .9, 'sawtooth', .1); noise(.9, 1200, .1, 3); },
  warp: () => { tone(1400, 180, .5, 'sine', .3); tone(1420, 140, .55, 'triangle', .14); }, eject: () => { noise(.09, 420, .55); tone(120, 420, .1, 'square', .14); }, kick: () => { noise(.14, 320, .8); tone(100, 900, .25, 'sawtooth', .14); },
  out: () => tone(420, 160, .4, 'triangle', .3), drain: () => { tone(400, 55, .9, 'sawtooth', .14); noise(.3, 200, .4); }, fuel: () => seq([392, 523, 659], .05, 'triangle', .26), low: () => seq([880, 0, 880, 0, 880], .08, 'square', .12),
  select: () => seq([784, 1047], .07, 'square', .11), accept: () => seq([392, 523, 659, 784, 1047], .07, 'square', .14), step: () => seq([659, 880, 1175], .06, 'square', .13), abort: () => seq([392, 330, 262, 196], .12, 'sawtooth', .1),
  mission: () => seq([523, 523, 523, 698, 880, 784, 1047], .1, 'square', .15), promote: () => { seq([523, 659, 784, 1047, 784, 1047, 1319], .12, 'square', .15); seq([262, 0, 392, 0, 523, 0, 659], .12, 'triangle', .25); },
  extra: () => seq([784, 988, 1175, 1568, 1175, 1568], .07, 'square', .13), nudge: () => noise(.12, 140, .8), tilt: () => { tone(110, 60, 1.2, 'sawtooth', .25); tone(116, 58, 1.2, 'sawtooth', .2); },
};
export function sound(n, a) {
  if (!want.sound || !ctx || ctx.state !== 'running' || !S[n]) return; const t = ctx.currentTime; if (t - (last[n] || -1) < (n === 'wall' ? .05 : .02)) return; last[n] = t; S[n](a);
}
// Eigene Hintergrundmusik: Bass + Arpeggio, in Missionen schneller und dichter
const CH = [[45, 57, 60, 64], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 59, 62]], hz = m => 440 * 2 ** ((m - 69) / 12);
function sched() { try { beat(); } catch (e) { console.warn(e); clearInterval(timer); } }
function beat() {
  if (!ctx || ctx.state !== 'running') return; if (!want.music) { next = 0; return; } if (next < ctx.currentTime) next = ctx.currentTime + .05;
  while (next < ctx.currentTime + .2) {
    const d = mode ? .125 : .17, c = CH[(step >> 4) % 4], at = next - ctx.currentTime, i = step % 16;
    if (i % 4 === 0 || mode && i % 4 === 2) tone(hz(c[0] - 12 + (i === 12 ? 7 : 0)), hz(c[0] - 12), d * 2.2, 'triangle', .9, at, mus);
    if (mode || i % 2 === 0) tone(hz(c[1 + [0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + (i > 7 ? 12 : 0)), hz(c[1 + [0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + (i > 7 ? 12 : 0)), d * 1.6, 'square', .22, at, mus);
    if (i === 0) c.slice(1).forEach(n => tone(hz(n), hz(n), d * 15, 'sine', .3, at, mus)); step++; next += d;
  }
}
