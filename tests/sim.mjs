// Headless-Simulation: ein einfacher Bot spielt; prüft, dass nichts hängt und alles erreichbar ist.
import { Game, MISSIONS, BOARD } from '../js/rules.js';
import { World } from '../js/physics.js';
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
  while (!ui.end && G.t < 12000) {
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
// Klappen: zu = Kugel landet in der Rücklaufbahn, offen = Außenbahn, von unten immer durchlässig
// links kommt die Kugel vom Spielfeld unter dem Bumper-Deck durch, rechts aus der Tasche am Startkanal
for (const [side, x, y, vx] of [['L', 10.8, 125.2, -45], ['R', 88.8, 112, 0]]) for (const shut of [true, false]) for (const dx of [-.3, 0, .3]) {
  const G = new Game(ui); G.start(1); const w = G.w, seen = []; w.emit = (e, d) => { if (e === 'roll') seen.push(d); }; w.flaps[side].on = shut; w.free(x + dx, y, vx, 0); for (let i = 0; i < 1500; i++) w.step();
  assert.equal(seen.find(r => /^(out|ret)/.test(r)), (shut ? 'ret' : 'out') + side, `Klappe ${side} ${shut ? 'zu' : 'offen'} ${dx}`);
  w.flaps[side].on = true; w.free(side === 'L' ? 4.8 : 89.4, 150, 0, -280); let top = 999; for (let i = 0; i < 500 && w.ball?.mode === 'free'; i++) { w.step(); if (w.ball) top = Math.min(top, w.ball.y); } assert(top < 123, 'Katapult bleibt an Klappe hängen');
}
{ const G = new Game(ui); G.start(1); G.w.free(47, 92, 0, 0); G.launched = true; let both = 0, open = { L: 0, R: 0 }, n = 0; for (let i = 0; i < 95000; i++) { G.w.free(47, 92, 0, 0); G.tick(); if (G.t > 16) { n++; const o = ['L', 'R'].filter(k => !G.w.flaps[k].on); o.forEach(k => open[k]++); if (o.length > 1) both++; } } assert.equal(both, 0); for (const k of 'LR') assert(open[k] / n > .2 && open[k] / n < .45, 'Anteil offen ' + open[k] / n); console.log('Klappen offen', (open.L / n).toFixed(2), (open.R / n).toFixed(2)); }
// Wurmlöcher: nie aus demselben Loch, beide anderen kommen vor; gesetztes Ziel bestimmt den Ausgang
for (const id of ['wormY', 'wormR', 'wormG']) for (const dest of [0, 1, 2, 3]) {
  const all = ['wormY', 'wormR', 'wormG'], out = {}; for (let i = 0; i < 40; i++) { const G = new Game(ui); G.start(1); G.s.dest = dest; let o; G.w.release = x => { o = x; }; G.hole(id); out[o] = 1; if (dest && all[dest - 1] === id) assert(G.s.replay); }
  assert(!out[id]); assert.deepEqual(Object.keys(out).sort(), dest && all[dest - 1] !== id ? [all[dest - 1]] : all.filter(x => x !== id).sort());
}
// Umlaufbahn: vier Felder um den Bumper oben links, je 1.000, komplett 50.000, danach wieder von vorn
{ const G = new Game(ui); G.start(1); for (let i = 0; i < 1000; i++) G.tick(); const lap = () => { const a = G.p.score; for (let i = 1; i < 5; i++) G.roll('orb' + i); return G.p.score - a; };
  assert.equal(lap(), 54000); for (let i = 0; i < 4000; i++) G.tick(); assert.equal(lap(), 54000); }
// Startkanal: schwach = kurzer Ausgang rechts, voll = oben im Bogen; Skill Shot an der gelben Marke (62 %)
{ const go = p => { let g; const w = new World((e, d) => { if (e === 'deployed') g = [d, w.ball.y]; }); w.feed(); w.plunge(p); for (let i = 0; i < 6000 && !g; i++) w.step(); return g; };
  assert.equal(go(.62)[0], 3); assert(go(.2)[1] > 100); assert(go(1)[1] < 20); }
console.log('OK');
