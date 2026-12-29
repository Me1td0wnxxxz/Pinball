// Spielfluss: Bot spielt; Ballzeit, Verlustwege und Ereignisse je Kugel.  node tests/flow.mjs [v = alle Ereignisse]
import { Game } from '../js/rules.js'; import * as T from '../js/table.js';
const ui = { info() {}, sound() {}, vib() {}, spark() {}, shake() {}, music() {}, celebrate() {}, sync() {}, gameOver() { this.end = 1; } };
const end = Date.now() + 40000; const bt = [], cnt = {}; let balls = 0, games = 0, vis = {}, longest = [0], out = 0, dr = { aussen: 0, mitte: 0 };
while (Date.now() < end) { const G = new Game(ui); ui.end = 0; games++; const on = G.on.bind(G), hold = [0, 0]; let t0 = 0, trail = [];
  G.w.emit = (e, d) => { if (e === 'back') G.w.ball.w = 0; if (e === 'launch') { t0 = G.t; balls++; trail = []; out = 0; } if (e === 'roll' && /^out/.test(d)) out = 1; if (e === 'kicker') out = 0; if (!['wall', 'spin', 'spinStop', 'launch', 'gate', 'sling'].includes(e)) { const k = e + (Array.isArray(d) ? d.map(v => Math.round(v / 3) * 3) : d ?? ''); cnt[k] = (cnt[k] || 0) + 1; trail.push(k); } if (e === 'drain') { bt.push(G.t - t0); dr[out ? 'aussen' : 'mitte']++; } on(e, d); };
  G.start(1); while (!ui.end && Date.now() < end) { G.tick(); const b = G.w.ball; if (b?.mode === 'lane' && b.s === 0 && !b.w) { b.w = 1; G.after(.5, () => G.plunge(.25 + Math.random() * .75)); }
    if (G.launched && b && G.t - t0 > longest[0]) longest = [G.t - t0, b.mode, b.x.toFixed(), b.y.toFixed(), trail.slice(-14).join(' ')];
    if (G.t > 5000) { console.log('hängt', JSON.stringify(b), trail.slice(-12).join(' ')); break; }
    if (b?.mode === 'free') ['L', 'R'].forEach((s, i) => { const f = T.flippers[i], u = (b.x - f.x) * f.dir; if (hold[i] < G.t && b.y > 155 && b.y < 169 && u > 3 + Math.random() * 60 && u < 15 && b.vy > -10) { G.flipper(s, true); hold[i] = G.t + .16; } else if (hold[i] < G.t) G.flipper(s, false); }); } }
bt.sort((a, b) => a - b); console.log('Partien', games, 'Kugeln', balls, 'Ballzeit Median', bt[bt.length >> 1]?.toFixed(0), JSON.stringify(dr), 'längste', longest.join(' '));
if (process.argv[2]) console.log(Object.entries(cnt).map(([k, v]) => [k, v / balls]).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v.toFixed(2)).join(' | '));
