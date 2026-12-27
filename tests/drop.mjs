// Fallkarte Start-Bumper: Kugel fällt bei x aus den Startbahnen – Anteil ohne Berührung und mittlere Trefferzahl
import { World } from '../js/physics.js';
import * as T from '../js/table.js';
import assert from 'node:assert';
const old = [[17, 31, 3.8], [31, 31, 3.8], [24, 41, 3.8]], cur = T.bumpers.filter(b => b.g === 'launch').map(b => [b.x, b.y, b.r]);
function run(label, pos) {
  T.bumpers.filter(b => b.g === 'launch').forEach((b, i) => { [b.x, b.y, b.r] = pos[i]; }); let row = [], n0 = 0, N = 0, hits = 0, mid = 0, midN = 0;
  for (let x = 4; x <= 39; x += 1.75) { let miss = 0, n = 0;
    for (const vx of [-30, -15, -5, 5, 15, 30]) for (const vy of [20, 50, 90]) { let h = 0, w = new World((e, d) => { if (e === 'bumper' && +d.slice(-1) > 4) h++; }); w.feed(); w.free(x, 22.5, vx, vy); for (let i = 0; i < 6000 && w.ball?.mode === 'free' && w.ball.y < 57 && w.ball.x < 41; i++) w.step(); n++; if (!h) miss++; hits += h; if (x > 13 && x < 33) { midN++; if (!h) mid++; } }
    row.push(Math.round(miss / n * 100)); n0 += miss; N += n; }
  console.log(label, 'ohne Treffer', (n0 / N * 100).toFixed(1) + '%', '| aus den Bahnen', (mid / midN * 100).toFixed(1) + '%', '| Treffer/Besuch', (hits / N).toFixed(1), '| je x:', row.join(' ')); return { all: n0 / N, lanes: mid / midN };
}
if (process.argv[2]) run('altes Layout', old);
const r = run('aktuell', cur); assert(r.lanes < .02, 'Kugeln fallen ungebremst durch die Start-Bumper');
// Keine Taschen: Jeder Spalt neben einem Start-Bumper ist breiter als die Kugel
const B = cur; for (const [i, a] of B.entries()) for (const b of B.slice(i + 1)) assert(Math.hypot(a[0] - b[0], a[1] - b[1]) - a[2] - b[2] > 2 * T.BALL_R + .5, 'Spalt zwischen Bumpern zu eng');
assert(41 - B[1][0] - B[1][2] > 2 * T.BALL_R + .8, 'Spalt zur Trennwand zu eng');
