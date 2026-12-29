// Heartbreak Hotel: Neon-Lobby. Boden, Dächer, Farben und bewegte Kulissen.
import { canvas, path, text } from '../art.js';
import { T } from './hotel.js';
const cream = '#ffe9d6', pink = '#ff5fa2', teal = '#3fe0d0', wine = '#4a0f2c';
export const theme = {
  dim: .42,
  env: 0x1a0714, glow: [0xff5fa2, 0x3fe0d0], hemi: [0xffd9e6, 0x3a0d26], trim: 0xff5fa2, cab: 0x3b0c24, side: 0xb04a78, flipper: 0xff5fa2, ramp: [0x0f6f78, 0x3fe0d0], levels: [0xff5fa2, 0xffb056, 0xffe14d, 0x7df9ff],
  bumper: { disc: { body: 0x18090f, dome: 0x9c1f57 }, tanz: { body: 0xe8c9a0, dome: 0xff5fa2 } }, targets: { hl: 0xff3355, hr: 0xff3355, key: 0xffd23f, gast: 0x3fe0d0, bad: 0x55b8ff },
};
const heart = (g, x, y, s, side = 0) => { // side: -1 linke, 1 rechte Hälfte mit Bruchkante
  g.save(); g.translate(x, y); g.scale(s, s); if (side) { path(g, [[0, -1.4], [.22, -.75], [-.2, -.3], [.24, .2], [-.12, .6], [0, 1.4], [side * 2, 1.4], [side * 2, -1.4]], true); g.clip(); }
  g.beginPath(); g.moveTo(0, 1.05); g.bezierCurveTo(-1.5, .1, -1.25, -1, -.6, -1); g.bezierCurveTo(-.2, -1, 0, -.75, 0, -.5); g.bezierCurveTo(0, -.75, .2, -1, .6, -1); g.bezierCurveTo(1.25, -1, 1.5, .1, 0, 1.05); g.closePath(); g.restore();
};
export function field(scale) {
  const [c, g] = canvas(scale), bg = g.createLinearGradient(0, 0, 0, 180); bg.addColorStop(0, '#12061c'); bg.addColorStop(.4, '#31081f'); bg.addColorStop(1, '#5a1030'); g.fillStyle = bg; g.fillRect(0, 0, 100, 180);
  // Lobbyboden im Schachbrett, um 45° gedreht
  g.save(); g.beginPath(); g.rect(0, 80, 94, 100); g.clip(); g.translate(47, 118); g.rotate(Math.PI / 4); for (let i = -14; i < 14; i++) for (let k = -14; k < 14; k++) if ((i + k) % 2) { const r = Math.hypot(i + .5, k + .5) / 14; g.fillStyle = `rgba(255,214,196,${Math.max(0, .17 - r * .12)})`; g.fillRect(i * 7, k * 7, 7, 7); } g.restore();
  // Messingtafel mit den Etagen des Aufzugs
  g.fillStyle = '#c98b3a'; g.beginPath(); g.roundRect(41, 86.4, 14.6, 24.6, 2); g.fill(); g.fillStyle = '#1f0a14'; g.beginPath(); g.roundRect(41.6, 87, 13.4, 23.4, 1.6); g.fill();
  // Tanzsaal links: Parkett im Karo unter Scheinwerfern; Pool rechts: Fliesen und Wasser
  const saal = [[9.3, 69], [9.3, 53], [12, 49], [27, 51], [31.6, 58], [31.6, 78]], bad = saal.map(([x, y]) => [94 - x, y]);
  g.save(); path(g, saal, true); g.clip(); g.fillStyle = '#6e1540'; g.fillRect(0, 40, 47, 50); g.translate(20, 62); g.rotate(.5); for (let i = -6; i < 6; i++) for (let k = -6; k < 6; k++) { g.fillStyle = (i + k) % 2 ? '#a3265c' : '#4a0d2e'; g.fillRect(i * 3.6, k * 3.6, 3.6, 3.6); } g.restore();
  g.save(); path(g, saal, true); g.clip(); for (const [x, k] of [[14, '#ffd23f'], [21, '#ff8fd0'], [28, '#3fe0d0']]) { const q = g.createLinearGradient(0, 48, 0, 76); q.addColorStop(0, k + '88'); q.addColorStop(1, k + '00'); g.fillStyle = q; path(g, [[x - .6, 48], [x + .6, 48], [x + 6, 80], [x - 6, 80]], true); g.fill(); } g.restore();
  g.save(); path(g, bad, true); g.clip(); g.fillStyle = '#5d8a90'; g.fillRect(50, 40, 44, 50); g.strokeStyle = '#7fb4b8'; g.lineWidth = .25; for (let k = 40; k < 90; k += 2) { path(g, [[60, k], [88, k]]); g.stroke(); path(g, [[k + 20, 45], [k + 20, 82]]); g.stroke(); }
  g.fillStyle = '#0a5670'; g.beginPath(); g.ellipse(76.5, 64, 8.8, 9.4, .35, 0, 7); g.fill(); g.fillStyle = '#14809c'; g.beginPath(); g.ellipse(76.5, 64, 7.9, 8.5, .35, 0, 7); g.fill(); g.strokeStyle = 'rgba(235,255,255,.7)'; g.lineWidth = .4; for (let i = 0; i < 9; i++) { const x = 70 + (i * 5) % 12, y = 57 + i * 1.6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 1, y + 1, x + 2, y); g.quadraticCurveTo(x + 3, y - 1, x + 4, y); g.stroke(); } g.restore();
  for (const [p, k] of [[saal, pink], [bad, teal]]) { g.strokeStyle = k + '88'; g.lineWidth = .5; path(g, p); g.stroke(); }
  // Neonstrahlen hinter den Schallplatten
  g.save(); g.globalAlpha = .5; for (let i = 0; i < 22; i++) { const a = Math.PI + (i + .5) * Math.PI / 22; g.strokeStyle = i % 2 ? '#ff5fa233' : '#3fe0d033'; g.lineWidth = 2.6; path(g, [[47 + 9 * Math.cos(a), 52 + 9 * Math.sin(a)], [47 + 60 * Math.cos(a), 52 + 60 * Math.sin(a)]]); g.stroke(); } g.restore();
  // Mondfenster und Straßenlaternen-Schein
  for (const [x, y, r, k] of [[12, 30, 16, '#ff5fa2'], [80, 26, 16, '#3fe0d0'], [47, 44, 20, '#ff9f6a'], [47, 165, 26, '#ff5fa2']]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, k + '55'); q.addColorStop(1, k + '00'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  // Schallplatten unter den Bumpern
  T.bumpers.filter(b => b.g === 'disc').forEach(b => { for (let r = b.r + 3.6; r > b.r; r -= .6) { g.fillStyle = Math.round(r / .6) % 2 ? '#0c0409' : '#241019'; g.beginPath(); g.arc(b.x, b.y, r, 0, 7); g.fill(); } g.strokeStyle = pink; g.lineWidth = .35; g.beginPath(); g.arc(b.x, b.y, b.r + 3.6, 0, 7); g.stroke(); });
  const lane = (x, y, w, h, k = 'rgba(10,2,8,.55)') => { g.fillStyle = k; g.beginPath(); g.roundRect(x, y, w, h, 1.6); g.fill(); };
  lane(2.4, 52, 6.2, 42); lane(85.4, 52, 6.6, 42); lane(2.4, 130, 4.8, 27, 'rgba(255,51,85,.28)'); lane(87, 130, 4.8, 27, 'rgba(255,51,85,.28)'); lane(9, 129, 8.6, 17); lane(76.4, 129, 8.6, 17); lane(22.8, 80.4, 8.4, 8.6); lane(62.8, 80.4, 8.4, 8.6);
  g.strokeStyle = 'rgba(10,2,8,.6)'; g.lineWidth = 4.6; path(g, T.launch.P); g.stroke();
  [25.5, 32.5, 39.5, 46.5, 53.5].forEach((x, i) => { lane(x - 2.6, 20, 5.2, 7.4); text(g, 'HOTEL'[i], x, 23.8, 4.4, pink); });
  // Zerbrochenes Herz: zwei Hälften mit Riss
  g.fillStyle = '#1b0711'; heart(g, 47, 119, 10.4); g.fill(); for (const s of [-1, 1]) { g.fillStyle = '#7d1433'; heart(g, 47 + s * .5, 119, 9.2, s); g.fill(); } g.strokeStyle = pink; g.lineWidth = .5; heart(g, 47, 119, 10.4); g.stroke();
  // L-O-V-E-Felder um das Herz und Matten unter den Glocken
  T.rolls.filter(r => r.id.startsWith('love')).forEach((r, i) => { g.strokeStyle = '#ff5fa299'; g.lineWidth = .5; g.beginPath(); g.arc(r.x, r.y, 3.1, 0, 7); g.stroke(); text(g, 'LOVE'[i], r.x, r.y + 5.2, 3, pink, 0, .25); });
  T.movers.filter(m => m.id !== 'porter').forEach(m => { const [x, y] = m.path(0); g.fillStyle = 'rgba(10,2,8,.7)'; g.beginPath(); g.arc(x, y, 3.9, 0, 7); g.fill(); g.strokeStyle = '#ffc857'; g.lineWidth = .45; g.beginPath(); g.arc(x, y, 3.9, 0, 7); g.stroke(); });
  T.lamps.forEach(l => { if (l.shape === 'o') { g.fillStyle = 'rgba(12,3,8,.9)'; g.beginPath(); g.arc(l.x, l.y, l.size + .45, 0, 7); g.fill(); } });
  text(g, 'HEARTBREAK HOTEL', 47, 133.4, 3, cream, 0, .25); text(g, 'NOCHMAL', 47, 161, 1.7, cream, 0, .1); text(g, 'TREPPE', 27.5, 98, 1.6, cream); text(g, 'FEUERLEITER', 66.5, 98, 1.5, cream); text(g, 'BAR', 88.4, 70, 2.4, teal); text(g, 'DREHTÜR', 5.4, 70, 1.35, teal);
  text(g, 'ZIMMER 13', 11.6, 106, 1.6, '#ffd23f', Math.PI / 2); text(g, 'EMPFANG', 82.4, 106, 1.7, teal, -Math.PI / 2);
  text(g, 'KLINGEL', 34, 91.2, 1.25, '#ffd98a'); text(g, 'KLINGEL', 60, 91.2, 1.25, '#ffd98a');
  ['E', '1', '2', '3', 'DACH'].forEach((t, i) => text(g, t, 47 + (i === 4 ? 4.6 : 3.4), 108 - i * 4.2, 1.7, cream));
  return c;
}
export function tops(scale) {
  const [c, g] = canvas(scale); g.fillStyle = wine; g.fillRect(0, 0, 100, 180);
  // Fassaden mit erleuchteten Fenstern
  for (const [n, k] of [[0, '#5d1238'], [1, '#0f4a55'], [2, '#6e1a2f']]) { g.save(); path(g, T.islands[n], true); g.clip(); g.fillStyle = k; g.fillRect(0, 40, 100, 60); for (let y = 50; y < 96; y += 5) for (let x = 11 + (n === 1 ? 52 : n === 2 ? 30 : 0); x < 100; x += 4) { const on = (x * 7 + y * 13) % 11 > 4; g.fillStyle = on ? '#ffd98a' : '#1b0711'; g.fillRect(x, y, 2, 3); } g.restore(); g.strokeStyle = n === 1 ? teal : pink; g.lineWidth = .8; path(g, T.islands[n], true); g.stroke(); }
  // Namen der Räume auf den Sockeln davor
  for (const [t, x, k] of [['TANZSAAL', 17.4, '#ffe14d'], ['POOL', 76.6, '#9ff3ff']]) { g.fillStyle = '#1b0711'; g.beginPath(); g.roundRect(x - 6.3, 75.8, 12.6, 3.8, 1); g.fill(); text(g, t, x, 77.8, 2, k, 0, .1); }
  T.slings.forEach((s, i) => { const cx = s.pts.reduce((a, p) => a + p[0], 0) / 3, cy = s.pts.reduce((a, p) => a + p[1], 0) / 3; [[1, '#1b0711'], [.75, i ? teal : pink], [.45, cream]].forEach(([f, k]) => { path(g, s.pts.map(p => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f]), true); g.fillStyle = k; g.fill(); }); });
  return c;
}
export function decor({ THREE, S, X, Z, tex, std, add, top, calm }) {
  const neon = (pts, col) => { const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }), P = [...pts, pts[0]]; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), o = add(new THREE.CylinderGeometry(.28, .28, L, 6).rotateZ(Math.PI / 2), m, X((a[0] + b[0]) / 2), top + .4, Z((a[1] + b[1]) / 2), false); o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); } return m; };
  const tubes = [neon(T.islands[0], 0xff5fa2), neon(T.islands[1], 0x3fe0d0), neon(T.islands[2], 0xffc857)];
  // Leuchtschild auf dem Aufzugturm
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#1b0711'; g.fillRect(0, 0, 512, 160); g.strokeStyle = '#ffc857'; g.lineWidth = 10; g.strokeRect(9, 9, 494, 142); g.scale(8, 8); text(g, 'HOTEL', 32, 10.6, 13, '#ff7db4', 0, .8);
  const sign = add(new THREE.PlaneGeometry(14.6, 4.6), new THREE.MeshBasicMaterial({ map: tex(c), side: 2, toneMapped: false }), X(47), top + 2.7, Z(59.6), false); sign.rotation.x = -.5; for (const s of [-1, 1]) add(new THREE.CylinderGeometry(.25, .25, 4, 8), std(0xc9cfe2, { metalness: .8, roughness: .3 }), X(47 + s * 5), top + 1.1, Z(59.2));
  // Herzhälften, die aufleuchten
  const half = s => { const h = new THREE.Shape(), k = 9; h.moveTo(0, -1.05 * k); h.bezierCurveTo(s * 1.5 * k, -.1 * k, s * 1.25 * k, k, s * .6 * k, k); h.bezierCurveTo(s * .2 * k, k, 0, .75 * k, 0, .5 * k); for (const [x, y] of [[-.1, .2], [.12, -.2], [-.08, -.6]]) h.lineTo(x * k, y * k); h.closePath(); const m = new THREE.MeshBasicMaterial({ color: 0xff2f57, transparent: true, opacity: 0, depthWrite: false, side: 2, toneMapped: false }); add(new THREE.ShapeGeometry(h).rotateX(-Math.PI / 2), m, X(47 + s * .5), .07, Z(119), false); return m; }, H = [half(-1), half(1)];
  // Nachtportier
  const man = new THREE.Group(), put = (geo, col, y) => { const o = new THREE.Mesh(geo, std(col, { roughness: .4 })); o.position.y = y; man.add(o); }, bells = [1, 2].map(i => { const b = new THREE.Group(), gold = std(0xffc23d, { metalness: .75, roughness: .22, emissive: 0x5a3000, emissiveIntensity: .7 }), p = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; b.add(o); return o; }; p(new THREE.CylinderGeometry(2.7, 2.9, .6, 28), std(0x2a0c18, { roughness: .4 }), .3); const kopf = p(new THREE.SphereGeometry(2.35, 28, 14, 0, 7, 0, Math.PI / 2), gold, .7); kopf.scale.y = .95; const knopf = p(new THREE.CylinderGeometry(.45, .45, 1, 14), gold, 3.2); S.add(b); return { b, kopf, knopf, i }; }); put(new THREE.CylinderGeometry(1.2, 1.9, 4, 18), 0xb01238, 2); put(new THREE.CylinderGeometry(1.3, 1.3, .35, 18), 0xffc857, 3.6); put(new THREE.SphereGeometry(1.15, 18, 12), 0xe8b48c, 5); put(new THREE.CylinderGeometry(1.15, 1.15, .9, 18), 0xb01238, 6.1); put(new THREE.CylinderGeometry(1.2, 1.2, .2, 18), 0xffc857, 5.75); S.add(man);
  return (G, dt, t) => {
    const w = G.w, m = w.movers[0], s = G.s, p = Math.max(0, 1 - (w.t - m.hit) * 2.5); man.position.set(X(m.x), p * 1.6, Z(m.y)); man.rotation.z = calm ? 0 : -m.vx * .012; man.rotation.y = p * 6;
    for (const { b, kopf, knopf, i } of bells) { const q = w.movers[i], d = w.t - q.hit, f = Math.max(0, 1 - d * 1.6); b.position.set(X(q.x), 0, Z(q.y)); kopf.rotation.z = calm ? 0 : Math.sin(d * 60) * .16 * f; knopf.position.y = 3.2 - .5 * Math.max(0, 1 - d * 8); }
    ['L', 'R'].forEach((k, i) => { const on = G.over ? .25 + .2 * Math.sin(t * 2 + i * 2) : s?.mb ? .55 + .4 * Math.sin(t * 9) : s?.half?.[k] ? .8 : 0; H[i].opacity += (on - H[i].opacity) * Math.min(1, dt * 10); });
    tubes.forEach((m, i) => m.color.setHex([0xff5fa2, 0x3fe0d0, 0xffc857][i]).multiplyScalar(calm ? 1 : .82 + .18 * Math.sin(t * 2.2 + i * 2))); sign.material.color.setScalar(calm ? 1 : Math.sin(t * 1.7) > -.96 ? 1 : .35);
  };
}
