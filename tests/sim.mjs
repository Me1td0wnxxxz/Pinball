// Headless-Simulation: ein einfacher Bot spielt; prüft, dass nichts hängt und alles erreichbar ist.
import { Game, MISSIONS, BOARD } from '../js/rules.js';
import { DT } from '../js/physics.js';
import * as T from '../js/table.js';
import assert from 'node:assert';
const N = +process.argv[2] || 30, ev = {}, done = {}, started = {}; let stuck = {}, ballT = [], scores = [], ranks = [], aborted = 0;
const ui = { info() {}, sound(n) { if (n === 'abort') aborted++; }, vib() {}, spark() {}, shake() {}, music() {}, celebrate() {}, sync() {}, gameOver() { this.end = true; } };
for (let g = 0; g < N; g++) {
  const G = new Game(ui); ui.end = false; const on = G.on.bind(G);
  G.w.emit = (e, d) => { if (e === 'back') G.w.ball.w = 0; const k = ['wall', 'launch', 'spin', 'spinStop'].includes(e) ? e : e + ':' + (Array.isArray(d) ? d.map(x => Math.round(x / 4) * 4) : d ?? ''); ev[k] = (ev[k] || 0) + 1; if (e === 'unstick') stuck[k] = (stuck[k] || 0) + 1; on(e, d); };
  const acc = G.accept.bind(G); G.accept = () => { started[G.s.sel] = (started[G.s.sel] || 0) + 1; acc(); };
  ui.celebrate = () => { done[last] = (done[last] || 0) + 1; }; let last;
  G.start(1); let t0 = G.t, was = null, hold = [0, 0], skillN = 0;
  while (!ui.end && G.t < 3600) {
    if (G.M) last = G.M.id;
    G.tick(); const b = G.w.ball;
    if (b?.mode === 'lane' && b.s === 0 && !b.w) { b.w = 1; G.after(.5, () => G.plunge(.25 + Math.random() * .75)); }
    if (b !== was) { if (!b && was) ballT.push(G.t - t0); if (b) t0 = G.t; was = b; }
    if (b?.mode === 'free') ['L', 'R'].forEach((s, i) => {
      const f = T.flippers[i], u = (b.x - f.x) * f.dir;
      if (hold[i] < G.t && b.y > 155 && b.y < 169 && u > 3 + Math.random() * 60 && u < 15 && b.vy > -10) { G.flipper(s, true); hold[i] = G.t + .16; }
      else if (hold[i] < G.t) G.flipper(s, false);
    }); else ['L', 'R'].forEach(s => G.flipper(s, false));
  }
  assert(ui.end, 'Spiel endet nicht'); scores.push(G.players[0].score); ranks.push(G.players[0].rank);
}
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
console.log('Ballzeit Median s', med(ballT).toFixed(1), 'max', Math.max(...ballT).toFixed(0), '| Score Median', med(scores), 'max', Math.max(...scores), '| Rang max', Math.max(...ranks), '| Abbrüche', aborted);
if (process.argv[3]) console.log(Object.entries(ev).filter(e => !e[0].startsWith('unstick')).sort().map(e => e.join(' ')).join(' | '), '\nstarted', started, '\ndone', done);
console.log('Freigerüttelt:', stuck);
const must = [...T.targets.map(t => 'target:' + t.id), ...T.rolls.map(r => 'roll:' + r.id), ...T.bumpers.map(b => 'bumper:' + b.id), ...T.holes.filter(h => h.id !== 'well').map(h => 'hole:' + h.id), 'ramp:', 'flag:flagL', 'flag:flagR', 'kicker:kickL', 'kicker:kickR'];
const miss = must.filter(k => !ev[k]); console.log('Nie erreicht:', miss);
if (N >= 30) assert.equal(miss.length, 0);
// Jede Mission ist mit ihren eigenen Ereignissen abschließbar
for (const id in MISSIONS) {
  const G = new Game(ui); G.start(1); G.s.sel = id; G.accept(); let guard = 0;
  while (G.M && guard++ < 200) { const st = MISSIONS[id].steps[G.M.i]; G.progress(st.on[guard % st.on.length]); }
  assert(!G.M, id); assert(G.p.score >= MISSIONS[id].pts); assert(BOARD.flat().includes(id));
}
console.log('OK');
