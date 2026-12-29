// Alle Klänge werden live synthetisiert – keine Samples, keine fremden Aufnahmen.
let ctx, master, mus, noiseBuf, last = {}, want = { sound: true, music: true }, mode = 0, song = 'space', step = 0, next = 0, timer;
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
export const style = id => { song = id; step = 0; };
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
  bell: () => { tone(2093, 2093, .5, 'sine', .22); tone(3136, 3136, .35, 'sine', .1); }, heart: () => { [0, .18, .7, .88].forEach((d, i) => tone(i % 2 ? 62 : 74, 40, .16, 'sine', .7, d)); seq([523, 659, 784, 988, 1047], .09, 'triangle', .22); },
  bird: () => [0, .16, .3].forEach((d, i) => { tone(2300 + i * 260, 3300, .07, 'sine', .16, d); tone(3300, 2500, .07, 'sine', .14, d + .07); }), owl: () => { tone(392, 350, .22, 'sine', .4); tone(392, 330, .42, 'sine', .4, .32); }, splash: () => { noise(.28, 1100, .5, .7); noise(.16, 2600, .22, 1, 'bandpass', .06); }, bee: () => { tone(196, 262, .9, 'sawtooth', .1); tone(202, 270, .9, 'sawtooth', .1); }, wind: () => { noise(.9, 420, .35, 2); noise(.7, 700, .22, 3, 'bandpass', .3); }, photo: () => { noise(.03, 3800, .5); noise(.05, 2200, .4, 1, 'bandpass', .09); seq([1047, 1319], .06, 'triangle', .16); },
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
// Hotel: Shuffle im Zwölftakter, Kontrabass und Vibraphon. Natur: ruhige Pentatonik.
const BLUES = [45, 45, 45, 45, 50, 50, 45, 45, 52, 50, 45, 52], PENTA = [0, 2, 4, 7, 9, 12, 14, 16];
function hotelBeat(at, d) {
  const i = step % 12, r = BLUES[Math.floor(step / 12) % 12], w = [0, 4, 7, 9][i / 3]; if (i % 3 === 0) tone(hz(r - 12 + w), hz(r - 12 + w), d * 2.6, 'triangle', .95, at, mus);
  if (i % 3 === 2 && (mode || i === 5 || i === 11)) for (const n of [4, 7, 10]) tone(hz(r + 12 + n), hz(r + 12 + n), d * 1.2, 'sine', .3, at, mus); const m = [0, 3, 4, 7, 9, 7][(step * 5 >> 1) % 6]; if (mode ? i % 3 !== 1 : i === 0 || i === 8) tone(hz(r + 24 + m), hz(r + 24 + m), d * 2.4, 'triangle', .26, at, mus);
}
function natureBeat(at, d) {
  const i = step % 16, r = [48, 53, 45, 55][(step >> 5) % 4]; if (i === 0) { tone(hz(r - 12), hz(r - 12), d * 15, 'sine', .8, at, mus); tone(hz(r + 7), hz(r + 7), d * 15, 'sine', .3, at, mus); }
  if (mode ? i % 2 === 0 : [0, 3, 6, 10, 12].includes(i)) { const n = 60 + PENTA[(step * 7 + (step >> 4) * 3) % 8]; tone(hz(n), hz(n), d * 4, 'triangle', .34, at, mus); if (i % 4 === 0) tone(hz(n + 12), hz(n + 12), d * 3, 'sine', .14, at + d * .5, mus); }
}
function beat() {
  if (!ctx || ctx.state !== 'running') return; if (!want.music) { next = 0; return; } if (next < ctx.currentTime) next = ctx.currentTime + .05;
  while (next < ctx.currentTime + .2) {
    if (song !== 'space') { const at = next - ctx.currentTime, d = song === 'hotel' ? (mode ? .125 : .155) : mode ? .13 : .2; (song === 'hotel' ? hotelBeat : natureBeat)(at, d); step++; next += d; continue; }
    const d = mode ? .125 : .17, c = CH[(step >> 4) % 4], at = next - ctx.currentTime, i = step % 16;
    if (i % 4 === 0 || mode && i % 4 === 2) tone(hz(c[0] - 12 + (i === 12 ? 7 : 0)), hz(c[0] - 12), d * 2.2, 'triangle', .9, at, mus);
    if (mode || i % 2 === 0) tone(hz(c[1 + [0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + (i > 7 ? 12 : 0)), hz(c[1 + [0, 1, 2, 1, 2, 0, 1, 2][i % 8]] + (i > 7 ? 12 : 0)), d * 1.6, 'square', .22, at, mus);
    if (i === 0) c.slice(1).forEach(n => tone(hz(n), hz(n), d * 15, 'sine', .3, at, mus)); step++; next += d;
  }
}
