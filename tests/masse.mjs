// Massentest: node tests/masse.mjs space|hotel|nature [Spiele] [erstes Spiel] > ergebnis.json. Vollständige Spiele mit Bots in drei Spielstärken.
// Jedes Spiel hat einen festen Zufallsstart und ist damit wiederholbar. Auswertung: node tests/masse.mjs bericht a.json b.json …
import fs from 'node:fs';
const [id = 'space', n = 20, from = 0] = process.argv.slice(2), G5 = 5;
if (id === 'bericht') { report(process.argv.slice(3)); process.exit(); }
let r = 1; Math.random = () => (r = (r + 0x6d2b79f5) | 0, (x => { x = Math.imul(x ^ x >>> 15, 1 | x); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; })(r));
const { BOARDS } = await import('../js/boards/index.js'), { T, Game } = BOARDS[id], out = [];
let warns; console.warn = (...a) => warns.push(a.map(x => x?.stack || x).join(' ').slice(0, 300));
for (let g = +from; g < +from + +n; g++) out.push(play(g));
process.stdout.write(JSON.stringify({ id, out, area: T.rolls.map(r => r.id) }));

function play(g) {
  r = g * 7919 + 13; warns = []; const skill = g % 3, miss = [.3, .12, .03][skill];
  const R = { g, skill, err: [], ev: {}, pts: {}, balls: [], unstick: [], loops: [], stall: [], quick: [], blind: [], far: 0, kick: [0, 0], done: [], heat: {}, back: 0, gap: 0, tmax: 0 };
  const ui = { big() {}, info() {}, sound() {}, vib() {}, spark() {}, shake() {}, music() {}, sync() {}, celebrate() { R.done.push(last); }, gameOver() { ui.end = 1; } };
  let src = '', last = '', t0 = 0, touch = 0, tl = 0, side = 'mitte', loop = {}, kickT = -9, prev = 0; const G = new Game(ui), on = G.on.bind(G), w = G.w;
  const dep = G.deploy.bind(G); G.deploy = a => { if (G.gap > 2.9 || a && G.wd) R.gap++; dep(a); };
  w.emit = (e, d) => {
    const s0 = G.p?.score || 0; try { on(e, d); } catch (x) { R.err.push(`${e}:${d} ${x.stack.slice(0, 250)}`); }
    const k = e + (typeof d === 'string' ? ':' + d : ''); if (!['wall', 'spinStop', 'gate', 'unstick'].includes(e)) R.ev[k] = (R.ev[k] || 0) + 1; const dp = (G.p?.score || 0) - s0; if (dp) R.pts[k] = (R.pts[k] || 0) + dp;
    if (['eject', 'ramp', 'bumper', 'sling', 'target', 'mover', 'deployed', 'kicker'].includes(e)) src = k; if (e === 'unstick') R.unstick.push(d.map(Math.round));
    if (e === 'deployed') { t0 = tl = G.t; touch = 0; side = 'mitte'; loop = {}; } if (e === 'roll' && /^out/.test(d)) side = d; else if (e === 'back') { R.back++; if (w.ball) w.ball.w = 0; }
    if (e === 'kicker') { R.kick[0]++; kickT = G.t; side = 'mitte'; }
    // Schleife: dasselbe Element 12-mal, ohne dass ein Flipper die Kugel berührt hat
    if (['ramp', 'hole', 'target', 'roll', 'rampIn', 'mover', 'kicker'].includes(e) && !w.more.length) { loop[k] = (loop[k] || 0) + 1; if (loop[k] === 12) R.loops.push(k); }
    if (e === 'drain') { const t = G.t - t0; R.balls.push([+t.toFixed(1), side, touch]); if (kickT > 0 && G.t - kickT < 4) R.kick[1]++; if (!touch && !(G.s.again)) R.quick.push([+t.toFixed(1), side]); if (side === 'mitte') { R.mid = (R.mid || 0) + 1; if (w.ball === null && !reach.has(lastBall)) R.blind.push(src); } kickT = -9; }
  };
  const reach = new WeakSet(); let lastBall; const hold = [0, 0], skip = [0, 0]; let cx = 0, cy = 0, ct = 0, i = 0;
  try { G.start(1); } catch (x) { R.err.push(x.stack.slice(0, 300)); return R; }
  while (!ui.end) {
    if (G.M) last = G.M.id; const tm = G.gap;
    try { G.tick(); } catch (x) { R.err.push(x.stack.slice(0, 300)); if (R.err.length > 20) break; } if (tm > 2.9 && G.gap === 0) R.gap++;
    if (++i % 4) continue; const b = w.ball; if (G.t > 5400) { R.long = 1; break; }
    if (b?.mode === 'lane' && b.s === 0 && !b.w) { b.w = 1; G.after(.5, () => G.plunge(skill === 2 ? .5 + Math.random() * .5 : Math.random() < .4 ? 1 : .2 + Math.random() * .8)); }
    if (i % 100 === 0 && b) {
      for (const q of w.balls) { if (!(q.x > -3 && q.x < 103 && q.y > -3 && q.y < 180)) R.err.push(`Kugel außerhalb ${q.x},${q.y} ${q.mode}`); if (q.mode === 'free') { const c = (q.x / G5 | 0) + ',' + (q.y / G5 | 0); R.heat[c] = (R.heat[c] || 0) + 1; } }
      if (w.balls.length > 4) R.err.push('zu viele Kugeln ' + w.balls.length);
      if (!(G.p.score >= prev) && !ui.end) R.err.push('Punkte sinken/NaN ' + G.p.score); prev = G.p.score;
      if (b.mode === 'lane' || Math.hypot(b.x - cx, b.y - cy) > 6) { cx = b.x; cy = b.y; ct = G.t; } else if (G.t - ct > 6) { R.stall.push([Math.round(b.x), Math.round(b.y), b.mode]); ct = G.t; }
      if (!w.more.length && b.mode !== 'lane' && G.t - tl > R.tmax) { R.tmax = +(G.t - tl).toFixed(1); R.tpos = [Math.round(b.x), Math.round(b.y)]; }
    }
    if (b && b.mode === 'free') { lastBall = b; if (b.y < 145) reach.delete(b); }
    for (let k = 0; k < 2; k++) { const f = T.flippers[k]; let near = 0;
      for (const q of w.balls) { if (q.mode !== 'free' || q.y < 153 || q.y > 171) continue; const u = (q.x - f.x) * f.dir; if (u > -1 && u < 13.6) reach.add(q); if (u > -1 && u < 16) { near = 1; if (skip[k] < 1) skip[k] = Math.random() < miss ? 2 : 1; if (hold[k] < G.t && skip[k] === 1 && q.y > 155 && q.y < 169 && u > 3 + Math.random() * 25 && u < 15 && q.vy > -10) { G.flipper('LR'[k], true); hold[k] = G.t + .16; touch++; tl = G.t; loop = {}; } } }
      if (!near) skip[k] = 0; if (hold[k] < G.t && w.flip[k].on) G.flipper('LR'[k], false); }
  }
  const p = G.players[0]; return { ...R, warn: warns.slice(0, 3), score: p.score, rank: p.rank, t: Math.round(G.t) };
}

function report(files) {
  const by = {}; for (const f of files) { const d = JSON.parse(fs.readFileSync(f)); (by[d.id] ||= []).push(...d.out); }
  const q = (a, p) => { a = [...a].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * p))]; }, pc = (a, b) => (100 * a / b).toFixed(1) + ' %', top = (o, n = 12) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => k + ' ' + (v > 99 ? Math.round(v) : +v.toFixed(2))).join(' | ');
  const count = a => a.reduce((o, k) => (o[k] = (o[k] || 0) + 1, o), {});
  for (const id in by) { const S = by[id], B = S.flatMap(s => s.balls), sum = k => S.reduce((o, s) => { for (const x in s[k]) o[x] = (o[x] || 0) + s[k][x]; return o; }, {}), ev = sum('ev'), pts = sum('pts'), all = S.reduce((a, s) => a + s.score, 0);
    console.log(`\n===== ${id}: ${S.length} Spiele, ${B.length} Kugeln, ${(S.reduce((a, s) => a + s.t, 0) / 3600).toFixed(0)} Spielstunden`);
    console.log('Fehler', S.reduce((a, s) => a + s.err.length, 0), JSON.stringify(count(S.flatMap(s => s.err).map(e => e.slice(0, 160)))).slice(0, 700), '| Anzeige', S.reduce((a, s) => a + s.warn.length, 0), '| Wächter', S.reduce((a, s) => a + s.gap, 0), '| endlos', S.filter(s => s.long).map(s => s.g).join());
    console.log('Freigerüttelt', top(count(S.flatMap(s => s.unstick).map(a => a.map(v => Math.round(v / 3) * 3).join())))); console.log('Steht > 6 s', top(count(S.flatMap(s => s.stall).map(String)))); console.log('Schleifen', top(count(S.flatMap(s => s.loops)))); console.log('Längste Zeit ohne Flipper: Median', q(S.map(s => s.tmax), .5), '99 %', q(S.map(s => s.tmax), .99), 'max', Math.max(...S.map(s => s.tmax)), top(count(S.filter(s => s.tmax > 30).map(s => String(s.tpos.map(v => Math.round(v / 8) * 8))))));
    for (const k of [0, 1, 2]) { const x = S.filter(s => s.skill === k), b = x.flatMap(s => s.balls.map(v => v[0])); console.log(['Anfänger', 'Mittel  ', 'Gut     '][k], 'Kugel s 10/50/90 %', q(b, .1), q(b, .5), q(b, .9), '| Spiel min', (q(x.map(s => s.t), .5) / 60).toFixed(1), '| Punkte', q(x.map(s => s.score), .5).toLocaleString('de'), 'max', q(x.map(s => s.score), 1).toLocaleString('de'), '| Rang', q(x.map(s => s.rank), .5), 'max', q(x.map(s => s.rank), 1)); }
    console.log('Verlust', top(count(B.map(b => b[1]))), '| ohne Flipperkontakt', pc(S.reduce((a, s) => a + s.quick.length, 0), B.length), top(count(S.flatMap(s => s.quick).map(b => b[1]))), '| Katapult', S.reduce((a, s) => a + s.kick[0], 0), 'danach < 4 s verloren', S.reduce((a, s) => a + s.kick[1], 0));
    console.log('Unhaltbar durch die Mitte', pc(S.reduce((a, s) => a + s.blind.length, 0), B.length), 'letzter Kontakt:', top(count(S.flatMap(s => s.blind)), 16));
    console.log('Aufträge geschafft', top(count(S.flatMap(s => s.done)), 30)); console.log('Punktequellen', top(Object.fromEntries(Object.entries(pts).map(([k, v]) => [k, 100 * v / all])), 14), '(% aller Punkte)');
    console.log('Treffer je Kugel', top(Object.fromEntries(Object.entries(ev).map(([k, v]) => [k, v / B.length])), 200)); const h = sum('heat'), tot = Object.values(h).reduce((a, b) => a + b, 0); console.log('Aufenthalt (Promille, Raster 5x5)'); for (let y = 0; y < 36; y++) console.log(String(y * 5).padStart(4), Array.from({ length: 20 }, (_, x) => { const v = h[x + ',' + y]; return (v ? (1000 * v / tot).toFixed(1) : '·').padStart(5); }).join('')); }
}
