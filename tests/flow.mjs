// Spielfluss-Messung: Wie enden Kugeln, wie lange hängen sie oben rechts fest?  node tests/flow.mjs [Partien]
import { Game } from '../js/rules.js';
import * as T from '../js/table.js';
const N = +process.argv[2] || 20, ui = { info() {}, sound() {}, vib() {}, spark() {}, shake() {}, music() {}, celebrate() {}, sync() {}, gameOver() { this.end = 1; } };
const times = [], drains = { aussen: 0, mitte: 0 }, dwell = [], inTop = []; const left = []; let visits = 0, clean = 0, cross = 0, holes = 0, repeat = 0, reach = 0, outs = 0, balls = 0;
for (let g = 0; g < N; g++) {
  const G = new Game(ui); ui.end = 0; const on = G.on.bind(G); let out = 0, lastG = -99, hold = [0, 0], t0 = 0, top = 0, flips = 0, vis = null, side = 0;
  G.w.emit = (e, d) => { if (e === 'back') G.w.ball.w = 0; if (e === 'launch') { t0 = G.t; balls++; out = 0; }
    if (e === 'roll' && /^out/.test(d)) { out = 1; outs++; } if (e === 'kicker') out = 0; if (e === 'hole' && d === 'wormG') { holes++; if (G.t - lastG < 12) repeat++; lastG = G.t; }
    if (e === 'hole' && d === 'black' && vis) vis.h = (vis.h || 0) + 1; if (e === 'bumper' && vis && +d.slice(-1) > 4) vis.n++; if (e === 'drain') { drains[out ? 'aussen' : 'mitte']++; times.push(G.t - t0); } on(e, d); };
  G.start(1);
  while (!ui.end && G.t < 3000) { G.tick(); const b = G.w.ball;
    if (b?.mode === 'lane' && b.s === 0 && !b.w) { b.w = 1; G.after(.5, () => G.plunge(.3 + Math.random() * .7)); }
    const up = b && b.mode !== 'launch' && b.mode !== 'lane' && b.x > 42 && b.y < 62; if (up) top ||= G.t; else if (top) { dwell.push(G.t - top); top = 0; }
    // Besuch bei den Start-Bumpern: oben hinein, unten oder zur Seite hinaus
    if (b?.mode === 'free') { if (!vis && b.x < 41 && b.y > 21 && b.y < 23 && b.vy > 0) vis = { n: 0, t: G.t }; else if (vis && (b.x > 41 || b.y > 57)) { visits++; if (!vis.n) clean++; left.push(G.t - vis.t); if (G.t - vis.t > 13) console.log('lang', (G.t - vis.t).toFixed(0) + 's', 'Bumper', vis.n, 'schwarzes Loch', vis.h || 0); vis = null; }
      const sd = b.y < 24 ? Math.sign(b.x - 41) : 0; if (sd && side && sd !== side) cross++; side = sd; }
    if (b?.mode === 'free') ['L', 'R'].forEach((s, i) => { const f = T.flippers[i], u = (b.x - f.x) * f.dir;
      if (hold[i] < G.t && b.y > 155 && b.y < 169 && u > 3 + Math.random() * 60 && u < 15 && b.vy > -10) { G.flipper(s, true); hold[i] = G.t + .16; flips++; } else if (hold[i] < G.t) G.flipper(s, false); }); }
}
const q = (a, p) => a.sort((x, y) => x - y)[Math.floor(a.length * p)]?.toFixed(1);
console.log(JSON.stringify({ kugeln: balls, ballzeitMedian: q(times, .5), enden: drains, aussenbahnJeKugel: (outs / balls).toFixed(2), obenMedian: q(dwell, .5), oben95: q(dwell, .95), obenMax: q(dwell, .999), wurmGruen: holes, davonSchleife: repeat, startBumperBesuche: visits, ohneTreffer: clean, linksMedian: q(left, .5), links95: q(left, .95), linksMax: q(left, .999), querObenJeKugel: (cross / balls).toFixed(2) }));
