// Taschen-Suche: Kugeln fallen von überall auf den Tisch (Flipper ruhen) und müssen unten ankommen, ohne irgendwo zu klemmen.
//   node tests/drop.mjs [Sekunden Rechenzeit] [Teil] [space|hotel|nature]
import { World } from '../js/physics.js';
const id = process.argv[4] || 'space', T = id === 'space' ? await import('../js/table.js') : (await import(`../js/boards/${id}.js`)).T;
import { BALL_R } from '../js/kit.js';
import assert from 'node:assert';
let seed = 7919 * (+process.argv[3] || 1); const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const near = (x, y) => { const w = near.w ||= new World(() => {}, T); return w.segs.some(s => { let t = ((x - s.ax) * s.dx + (y - s.ay) * s.dy) / s.l2; t = Math.max(0, Math.min(1, t)); return Math.hypot(x - s.ax - s.dx * t, y - s.ay - s.dy * t) < BALL_R + s.w; }) || T.bumpers.some(b => Math.hypot(x - b.x, y - b.y) < b.r + BALL_R); };
const solid = (x, y) => near(x, y) || [...T.islands, ...T.slings.map(s => s.pts)].some(p => inside(p, x, y)) || (y < 52 && ((x - 55) / 38.5) ** 2 + ((y - 52) / 43.5) ** 2 > 1 && x > 30.6) || (id === 'space' && x < 30.6 && y < 28 && Math.hypot(x - 16, y - 19) > 13) || x > 91 || x < 3 || id !== 'space' && y < 40 && ((x - 50) / 42) ** 2 + ((y - 52) / 41) ** 2 > 1;
const end = Date.now() + (+process.argv[2] || 20) * 1000, at = {}, start = {}; let n = 0, un = 0, slow = 0;
while (Date.now() < end) {
  const x = 3 + R() * 88, y = 8 + R() * 140; if (solid(x, y)) continue; n++;
  const w = new World((e, d) => { if (e === 'hole') w.release(d, .1); if (e === 'unstick') { un++; const k = d.map(v => Math.round(v / 2) * 2) + ''; at[k] = (at[k] || 0) + 1; start[k] ||= [x, y].map(Math.round) + ''; } }, T);
  if (id === 'nature') { const k = n % 4; w.flow = [1.25, 1, 1, 0][k]; w.g = k === 3 ? .82 : 1; w.wind = k === 2 ? [70, -70][n >> 2 & 1] : 0; } // alle Jahreszeiten
  const gust = w.wind; // Böen wie im Spiel: 1,8 s, dann Pause
  const trio = id !== 'space' && n % 3 === 0; w.kick.kickL = w.kick.kickR = false; w.feed(); w.free(x, y, R() * 160 - 80, R() * 160 - 80); if (trio) for (const o of [38, 62]) w.addBall(o, 100, R() * 200 - 100, -300 * R()); let s = 0; for (; s < 40000 && (w.ball || w.added.length); s++) { if (gust) w.wind = s % 7000 < 1800 ? gust : 0; w.step(); } if (w.ball) { slow++; const k = 'ENDE ' + [w.ball.x, w.ball.y].map(Math.round); at[k] = (at[k] || 0) + 1; }
}
const rate = un / n; console.log(`${id}: ${n} Kugeln, freigerüttelt ${un}, nach 40 s noch im Spiel ${slow}`, Object.entries(at).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => `${k}: ${v} (von ${start[k] || '-'})`).join('  '));
assert(slow / n < .01 && rate < .01, 'Tasche im Tisch');
