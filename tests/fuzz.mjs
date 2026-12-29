// Belastungstest: node tests/fuzz.mjs [Sekunden je Teil] [space|hotel|nature]. Sucht Endlos-Zustände, durchschossene Wände und kaputte Zustände.
import { World } from '../js/physics.js';
import { MISSIONS } from '../js/rules.js';
const id = process.argv[3] || 'space', { Game } = await import(id === 'space' ? '../js/rules.js' : `../js/boards/${id}.js`), T = id === 'space' ? await import('../js/table.js') : (await import(`../js/boards/${id}.js`)).T;
console.warn = () => {}; const SEC = (+process.argv[2] || 12) * 1000, bad = {}, fail = (k, x) => { (bad[k] ||= []).push(x); }, R = a => (Math.random() * 2 - 1) * a, pick = a => a[Math.floor(Math.random() * a.length)];
const quiet = () => ({ info() {}, sound() {}, vib() {}, spark() {}, shake() {}, music() {}, celebrate() {}, sync() {}, gameOver() {} });
// 1. Schienen: aus jeder Geschwindigkeit kommt die Kugel in endlicher Zeit wieder herunter
for (const rail of T.rails.map(r => r.id)) for (let v = 20; v <= 480; v += .5) { const w = new World(() => {}, T); w.feed(); Object.assign(w.ball, { mode: 'ramp', rail, s: 0, v }); let i = 0; while (w.ball?.mode === "ramp" && i++ < 15000) w.step(); if (w.ball?.mode === 'ramp') fail('Schiene ' + rail + ' hängt', v); }
for (let p = 0; p <= 1; p += .002) { const w = new World(() => {}, T); w.feed(); w.plunge(p); let i = 0; while (w.ball?.mode === 'launch' && i++ < 15000) w.step(); if (w.ball?.mode === 'launch') fail('Startkanal hängt', p); }
for (const p of [NaN, -1, 5, undefined, Infinity]) { const w = new World(() => {}, T); w.feed(); w.plunge(p); for (let i = 0; i < 20000 && w.ball?.mode === 'launch'; i++) w.step(); if (w.ball && !Number.isFinite(w.ball.x + w.ball.y)) fail('Startkraft ungültig', String(p)); }
// 2. Keine Kugel dringt in Wände oder Inseln ein, auch nicht bei Höchsttempo und hämmernden Flippern
const inside = (p, x, y) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const solids = [...T.islands, ...T.slings.map(s => s.pts)]; let end = Date.now() + SEC;
while (Date.now() < end) {
  const w = new World((e, d) => { if (e === 'hole') w.release(d, .05); }, T); w.feed(); w.free(47, 95, R(480), R(480)); if (id !== 'space') for (const x of [40, 54]) w.addBall(x, 100, R(480), R(480)); let last = [47, 95];
  for (let i = 0; i < 12000 && w.ball; i++) { if (i % 90 === 0) w.flip.forEach(f => { f.on = Math.random() < .5; }); if (i % 700 === 0) w.nudge(R(300), R(300)); w.step(); const b = pick(w.balls); if (b?.mode !== 'free') continue; if (solids.some(p => inside(p, b.x, b.y))) { fail('Kugel in Insel', [last, b.x, b.y].flat().map(v => +v.toFixed(1)) + ''); break; } if (b.x > 94.3 || b.x < 1) { fail('Kugel hinter der Wand', [last, b.x, b.y].flat().map(v => +v.toFixed(1)) + ''); break; } last = [b.x, b.y]; }
}
// 3. Regeln unter Zufallsereignissen: Zustand bleibt gültig
const EV = [...T.targets.map(t => ['target', t.id]), ...T.rolls.map(r => ['roll', r.id]), ...T.bumpers.map(b => ['bumper', b.id]), ...T.rails.map(r => ['ramp', r.tag]), ...T.spinners.flatMap(s => [['flag', s.id], ['spin', s.id], ['spinStop', s.id]]), ...(T.movers || []).map(m => ['mover', m.id]), ['lost'], ['sling', 'slingL'], ['drain'], ['kicker', 'kickL'], ['deployed', 3], ['eject', T.holes[0].id], ['block'], ['rampIn']];
end = Date.now() + SEC;
while (Date.now() < end) {
  const G = new Game(quiet()); G.start(1 + Math.floor(Math.random() * 4)); let ball = 0;
  for (let k = 0; k < 2500 && !G.over; k++) {
    const r = Math.random(), [e, d] = pick(EV); try {
      if (r < .5) { if (e !== 'drain' || G.w.ball) { if (e === 'drain') G.w.ball = null; G.on(e, d); } } else if (r < .56) { const h = pick(T.holes.filter(h => !h.off || h.id === 'well')).id; if (G.w.ball) { G.w.free(47, 95, 0, 0); G.w.ball.mode = 'held'; G.on('hole', h); } } else if (r < .6) G.nudge(R(1), R(1)); else if (r < .7) G.flipper(pick('LR'), Math.random() < .5); else if (r < .75) G.plunge(Math.random()); else if (r < .76) { if (id === 'space') { G.s.sel = pick(Object.keys(MISSIONS)); if (!G.M) G.accept(); } else G.accept(); }
      for (let i = Math.random() * 300 | 0; i > 0; i--) G.tick();
    } catch (x) { fail('Ausnahme: ' + x.message, e + ':' + d); break; }
    const p = G.p, s = G.s; if (!p) { fail('kein Spieler', G.cur); break; }
    if (![p.score, p.bonus, p.jackpot, p.prog, p.extra].every(v => Number.isSafeInteger(v) && v >= 0) || (p.given || 0) > 4 || p.rank < 1 || p.rank > 9 || p.balls < 0 || p.balls > 3 || G.w.balls.length > 6 || s.fuel < 0 || s.fuel > 11 || s.mult < 0 || s.mult > 4 || /undefined|NaN|\{n\}/.test(G.mText)) { fail('Zustand ungültig', JSON.stringify([p, s.fuel, s.mult, G.mText, G.w.balls.length])); break; }
    if (G.timers.length > 60) { fail('Zeitgeber stauen sich', G.timers.length); break; }
    if (!G.w.ball && !G.over) { if (++ball > 400) { fail('Keine Kugel mehr im Spiel', G.mText); break; } } else ball = 0;
  }
}
// 4. Ein Fehler in Ton oder Grafik darf die Kugel nicht für immer festhalten
{ const G = new Game({ ...quiet(), sound(n) { if (['hyper', 'owl'].includes(n)) throw new Error('Ton'); } }); G.start(1); G.w.free(...['x', 'y'].map(k => T.holes[0][k]), 0, 0); for (let i = 0; i < 9000; i++) try { G.tick(); } catch {} if (G.w.ball?.mode === 'held') fail('Kugel bleibt nach Fehler im Loch', 1); }
// 5. Chaos: Ton, Anzeige und Punkteregeln werfen zufällig Fehler. Keine Kugel darf sich verdoppeln, verschwinden oder das Spiel stehen bleiben
end = Date.now() + SEC;
while (Date.now() < end) {
  let chaos = true; const u = quiet(); for (const n of ['sound', 'info', 'spark', 'sync', 'big', 'celebrate']) u[n] = () => { if (chaos && Math.random() < .04) throw new Error('Chaos'); };
  const G = new Game(u); for (const n of ['add', 'special']) { const f = G[n].bind(G); G[n] = v => { if (Math.random() < .01) throw new Error('Chaos'); return f(v); }; } const t = () => { try { G.tick(); } catch (e) { if (e.message !== 'Chaos') fail('Ausnahme: ' + e.message, e.stack.split('\n')[1]); } }; try { G.start(1); } catch {} let none = 0, much = 0;
  for (let i = 0; i < 60000 && !G.over; i++) {
    const b = G.w.ball; if (b?.mode === 'lane' && b.s === 0) try { G.plunge(Math.random()); } catch {} if (id !== 'space' && i % 9000 === 5000 && b) try { G.multiball(2, 'x', [[47, 100, 60, -60], [40, 100, -60, -60]]); } catch {}
    if (i % 60 === 0) for (const s of 'LR') try { G.flipper(s, Math.random() < .5); } catch {} t(); const all = G.w.balls;
    if (new Set(all).size !== all.length) { fail('Kugel doppelt', all.length); break; } if (all.length > 5) { fail('Zu viele Kugeln', all.length); break; }
    none = G.w.ball ? 0 : none + 1; if (none > 12000) { fail('Spiel steht: keine Kugel mehr', G.mText); break; }
  }
}
// 6. Mehrkugel-Spiel und Kugelverlust im selben Moment: Keine Zusatzkugel fällt ins Feld, solange die neue Kugel im Startkanal wartet
if (id !== 'space') for (let k = 0; k < 60; k++) { const G = new Game(quiet()); G.start(1); G.launched = true; G.s.save = 99; G.w.free(47, 100, 0, 0); G.multiball(2, 'x', [[47, 100, 0, 0], [40, 100, 0, 0]]); for (let i = 0; i < k * 20; i++) G.tick(); G.w.free(47, 176.5, 0, 200); for (let i = 0; i < 2500; i++) { G.tick(); if (G.w.ball?.mode === 'lane' && G.w.more.length) { fail('Zusatzkugel vor dem Start', k * 20 + ' ms'); break; } } }
// 7. Kein Ereignis verkürzt eine laufende Klappenzeit
for (let n = 0; n < 40; n++) { const G = new Game(quiet()); G.start(1); G.launched = true; const end = G.t + 60; G.flapHold.L = G.flapHold.R = end; for (let i = 0; i < 300; i++) { const [e, d] = pick(EV.filter(v => v[0] !== 'drain')); G.on(e, d); if (G.flapHold.L < end || G.flapHold.R < end) { fail('Klappenzeit verkürzt', e + ':' + d); break; } } }
// 8. Rettungskatapult: Bei offener Klappe muss die Kugel wirklich gerettet sein, statt gleich wieder ins Loch zu fallen
for (const K of T.kickers) { let lost = 0, n = 0; for (; n < 150; n++) { const G = new Game(quiet()); G.start(1); G.launched = true; G.flapT = K.id === 'kickL' ? 17 : 27; let fired = 0, end = 0; const on = G.w.emit; G.w.emit = (e, d) => { if (e === 'kicker') fired = 1; on(e, d); }; for (let i = 0; i < 32; i++) G.tick(); G.w.free(K.x + R(1.5), 148, 0, 60); for (let i = 0; i < 6000 && !end; i++) { G.tick(); const b = G.w.ball; if (!b) end = 1; else if (fired && b.y < 158 && Math.abs(b.x - K.x) > 5) end = 2; else if (fired && b.y > 172) end = 1; } if (!fired || end !== 2) lost++; } if (lost) fail(`Katapult ${K.id} rettet nicht`, `${lost} von ${n}`); }
const k = Object.keys(bad); for (const n of k) console.log('FEHLER', n, '×' + bad[n].length, '| z. B.', bad[n].slice(0, 3).join('  ')); console.log(k.length ? k.length + ' Fehlerarten' : 'Belastungstest OK ' + id); process.exit(k.length ? 1 : 0);
