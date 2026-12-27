// Spielfluss-Messung: Wie enden Kugeln, wie lange hängen sie oben rechts fest?  node tests/flow.mjs [Partien]
import { Game } from '../js/rules.js';
import * as T from '../js/table.js';
const N = +process.argv[2] || 20, ui = { info() {}, sound() {}, vib() {}, spark() {}, shake() {}, music() {}, celebrate() {}, sync() {}, gameOver() { this.end = 1; } };
const times = [], drains = { aussen: 0, mitte: 0 }, dwell = [], inTop = []; let holes = 0, repeat = 0, reach = 0, outs = 0, balls = 0;
for (let g = 0; g < N; g++) {
  const G = new Game(ui); ui.end = 0; const on = G.on.bind(G); let out = 0, lastG = -99, hold = [0, 0], t0 = 0, top = 0, flips = 0;
  G.w.emit = (e, d) => { if (e === 'back') G.w.ball.w = 0; if (e === 'launch') { t0 = G.t; balls++; out = 0; }
    if (e === 'roll' && /^out/.test(d)) { out = 1; outs++; } if (e === 'kicker') out = 0; if (e === 'hole' && d === 'wormG') { holes++; if (G.t - lastG < 12) repeat++; lastG = G.t; }
    if (e === 'drain') { drains[out ? 'aussen' : 'mitte']++; times.push(G.t - t0); } on(e, d); };
  G.start(1);
  while (!ui.end && G.t < 3000) { G.tick(); const b = G.w.ball;
    if (b?.mode === 'lane' && b.s === 0 && !b.w) { b.w = 1; G.after(.5, () => G.plunge(.3 + Math.random() * .7)); }
    const up = b && b.mode !== 'launch' && b.mode !== 'lane' && b.x > 42 && b.y < 62; if (up) top ||= G.t; else if (top) { dwell.push(G.t - top); top = 0; }
    if (b?.mode === 'free') ['L', 'R'].forEach((s, i) => { const f = T.flippers[i], u = (b.x - f.x) * f.dir;
      if (hold[i] < G.t && b.y > 155 && b.y < 169 && u > 3 + Math.random() * 60 && u < 15 && b.vy > -10) { G.flipper(s, true); hold[i] = G.t + .16; flips++; } else if (hold[i] < G.t) G.flipper(s, false); }); }
}
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)]?.toFixed(1);
console.log(JSON.stringify({ kugeln: balls, ballzeitMedian: q(times, .5), enden: drains, aussenbahnJeKugel: (outs / balls).toFixed(2), obenMedian: q(dwell, .5), oben95: q(dwell, .95), obenMax: q(dwell, .999), wurmGruen: holes, davonSchleife: repeat }));
