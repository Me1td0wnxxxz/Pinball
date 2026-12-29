// Wilde Natur: Boden als Wanderkarte mit Höhenlinien, dazu Fluss, Baum, Tiere und Jahreszeiten.
import { canvas, path, text } from '../art.js';
import { T, river } from './nature.js';
const ink = '#f3f0d2', moss = '#2f5a3a';
export const theme = {
  dim: .3,
  env: 0x0c1f1a, glow: [0xffc877, 0x7fd8ff], hemi: [0xeaf6dc, 0x1f3a22], trim: 0xd98a3d, cab: 0x4a2f1c, side: 0x7a5a38, flipper: 0xffa63d, ramp: [0x8a5a2c, 0xd6a35c], levels: [0x9fd8ff, 0xff8fb8, 0xffd23f, 0xff7a2a],
  bumper: { pilz: { body: 0xf3ead2, dome: 0xd8432f }, hive: { body: 0xc98a24, dome: 0xffc93d }, tanne: { body: 0x6b4423, dome: 0x3f8a48 } }, targets: { wald: 0x4fbf5a, tier: 0xffa63d, holz: 0xb5793f, angel: 0x3fb0e0 },
};
// Höhenfeld für die Höhenlinien der Karte
const hills = [[16, 66, 20, 1.2], [47, 70, 12, .8], [86, 62, 15, 1.1], [60, 30, 26, .7], [20, 22, 16, .8], [47, 116, 34, -.6], [84, 150, 22, .5], [10, 150, 20, .5]], alt = (x, y) => hills.reduce((a, [hx, hy, r, h]) => a + h * Math.exp(-((x - hx) ** 2 + (y - hy) ** 2) / (r * r)), 0) + .05 * Math.sin(x * .21) * Math.cos(y * .17);
export function field(scale) {
  const [c, g] = canvas(scale), bg = g.createLinearGradient(0, 0, 0, 180); bg.addColorStop(0, '#1d4a4a'); bg.addColorStop(.35, moss); bg.addColorStop(.7, '#47703a'); bg.addColorStop(1, '#23402b'); g.fillStyle = bg; g.fillRect(0, 0, 100, 180);
  // Höhenlinien: Marschierende Quadrate auf einem Raster
  const q = 2, A = Array.from({ length: 92 }, (_, j) => Array.from({ length: 49 }, (_, i) => alt(i * q, j * q))); for (let lv = -.5, n = 0; lv < 1.6; lv += .11, n++) { g.strokeStyle = n % 4 ? 'rgba(243,240,210,.13)' : 'rgba(243,240,210,.28)'; g.lineWidth = n % 4 ? .22 : .38; g.beginPath(); for (let y = 0; y < 180; y += q) for (let x = 0; x < 94; x += q) { const v = [A[y / q][x / q], A[y / q][x / q + 1], A[y / q + 1][x / q + 1], A[y / q + 1][x / q]].map(a => a - lv), P = [[x, y], [x + q, y], [x + q, y + q], [x, y + q]], o = []; for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; if (v[i] > 0 !== v[k] > 0) { const f = v[i] / (v[i] - v[k]); o.push([P[i][0] + (P[k][0] - P[i][0]) * f, P[i][1] + (P[k][1] - P[i][1]) * f]); } } for (let i = 0; i + 1 < o.length; i += 2) { g.moveTo(...o[i]); g.lineTo(...o[i + 1]); } } g.stroke(); }
  // Der begehbare Wald: moosiger Boden mit Farn und Laub
  const wald = [[9.3, 66], [9.3, 48], [14, 45.5], [20, 47], [31, 55], [35, 63], [34.2, 73.5]]; let z = 7; const R = () => (z = z * 16807 % 2147483647) / 2147483647;
  g.save(); path(g, wald, true); g.clip(); g.fillStyle = '#1f4a2b'; g.fillRect(0, 40, 47, 40); for (let i = 0; i < 260; i++) { g.fillStyle = ['#2f6b3a', '#3f7f3f', '#5c8a3c', '#7a5a2c'][i % 4] + '99'; g.beginPath(); g.ellipse(9 + R() * 27, 45 + R() * 30, .5 + R() * 1.1, .3 + R() * .5, R() * 3, 0, 7); g.fill(); } g.setLineDash([1.6, 1.2]); g.strokeStyle = '#ffd98a'; g.lineWidth = .6; path(g, [[24, 50], [21, 59], [13, 62.8]]); g.stroke(); path(g, [[21, 59], [30, 67], [37, 74]]); g.stroke(); g.setLineDash([]); g.restore();
  // Tierspur im Mittelfeld
  T.rolls.filter(r => r.id.startsWith('spur')).forEach((r, i) => { g.fillStyle = 'rgba(20,34,20,.55)'; g.beginPath(); g.arc(r.x, r.y, 3.3, 0, 7); g.fill(); g.fillStyle = '#d9c08a'; for (const a of [-1, -.35, .35, 1]) { g.beginPath(); g.ellipse(r.x + 2.6 * Math.sin(a), r.y - 2.5 * Math.cos(a), .42, .62, a, 0, 7); g.fill(); } });
  // Fluss mit Sandufer
  g.lineCap = g.lineJoin = 'round'; [[14.5, '#c9b277'], [12.6, '#2f7f9a'], [10, '#3b9bb8']].forEach(([w, k]) => { g.strokeStyle = k; g.lineWidth = w; path(g, river); g.stroke(); });
  // Wanderweg, gestrichelt
  g.setLineDash([2.2, 1.6]); g.strokeStyle = '#ffd98a'; g.lineWidth = .8; for (const p of [[[5.5, 118], [5.5, 50], [8, 40]], [[30, 97], [30, 82]], [[47, 100], [47, 82]], [[89.2, 112], [89.2, 84]]]) { path(g, p); g.stroke(); } g.setLineDash([]);
  // Baumscheibe mit Jahresringen: Jahreszeiten und Fotoalbum
  g.fillStyle = '#5b3a1e'; g.beginPath(); g.arc(47, 116, 18.6, 0, 7); g.fill(); g.fillStyle = '#ab7f48'; g.beginPath(); g.arc(47, 116, 17.4, 0, 7); g.fill(); g.strokeStyle = 'rgba(110,66,28,.5)'; g.lineWidth = .3; for (let r = 1.2; r < 17; r += .8 + (r * 7 % 1) * .7) { g.beginPath(); for (let a = 0; a <= 6.3; a += .12) { const k = r + .22 * Math.sin(a * 5 + r) + .15 * Math.sin(a * 2); g[a ? 'lineTo' : 'moveTo'](47 + k * Math.cos(a), 116 + k * Math.sin(a)); } g.stroke(); }
  ['FRÜHLING', 'SOMMER', 'HERBST', 'WINTER'].forEach((t, i) => { const a = (i * 90 - 90) * Math.PI / 180; text(g, t, 47 + 5 * Math.cos(a), 116 + 5.6 * Math.sin(a), 1.35, '#4a2a10', i % 2 ? (i === 1 ? 1 : -1) * Math.PI / 2 : 0); });
  const lane = (x, y, w, h, k = 'rgba(12,30,22,.5)') => { g.fillStyle = k; g.beginPath(); g.roundRect(x, y, w, h, 1.6); g.fill(); }; lane(2.4, 130, 4.8, 27, 'rgba(150,40,20,.45)'); lane(87, 130, 4.8, 27, 'rgba(150,40,20,.45)'); lane(9, 129, 8.6, 17); lane(76.4, 129, 8.6, 17); lane(25.4, 75.5, 8.6, 8.5);
  g.strokeStyle = 'rgba(12,30,22,.6)'; g.lineCap = 'butt'; g.lineWidth = 4.6; path(g, T.launch.P); g.stroke();
  // Blüten in den oberen Bahnen
  [36.5, 43.5, 50.5].forEach((x, i) => { for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.fillStyle = ['#ff9ac0', '#ffd98a', '#c9a2ff'][i]; g.beginPath(); g.arc(x + 1.3 * Math.cos(a), 21 + 1.3 * Math.sin(a), .95, 0, 7); g.fill(); } g.fillStyle = '#fff6d0'; g.beginPath(); g.arc(x, 21, .8, 0, 7); g.fill(); });
  T.bumpers.forEach(b => { g.fillStyle = 'rgba(12,30,22,.45)'; g.beginPath(); g.arc(b.x, b.y, b.r + 2, 0, 7); g.fill(); });
  T.lamps.forEach(l => { if (l.shape === 'o') { g.fillStyle = 'rgba(16,28,18,.88)'; g.beginPath(); g.arc(l.x, l.y, l.size + .45, 0, 7); g.fill(); } });
  text(g, 'NOCHMAL', 47, 161, 1.7, ink, 0, .1); text(g, 'ADLERFLUG', 30.4, 97, 1.5, ink); text(g, 'EULE', 47, 94, 1.6, ink); text(g, 'BÄR', 89.2, 101, 1.8, ink); text(g, 'FLUSSAUF', 78.6, 113.4, 1.4, ink); text(g, 'LAGERFEUER', 12.4, 114.6, 1.2, ink); text(g, 'ANGELN', 88.6, 117, 1.2, ink); text(g, 'SONNENRAD', 5.4, 66, 1.05, ink); text(g, 'WALD', 16.6, 99.4, 1.6, ink);
  return c;
}
export function tops(scale) {
  const [c, g] = canvas(scale); g.fillStyle = '#3d6b3f'; g.fillRect(0, 0, 100, 180); let r = 5; const R = () => (r = r * 16807 % 2147483647) / 2147483647;
  T.islands.forEach((p, i) => { g.save(); path(g, p, true); g.clip(); g.fillStyle = ['#356b3b', '#4b7a3e', '#8a6b3c', '#5d7a48'][i]; g.fillRect(0, 0, 100, 180); for (let k = 0; k < 500; k++) { g.fillStyle = `rgba(${R() < .5 ? '20,50,25' : '170,200,110'},${.12 + R() * .2})`; g.beginPath(); g.arc(R() * 94, 40 + R() * 62, .4 + R() * 1.1, 0, 7); g.fill(); } g.restore(); g.strokeStyle = '#e8dca8'; g.lineWidth = .5; path(g, p, true); g.stroke(); });
  T.slings.forEach(s => { const cx = s.pts.reduce((a, p) => a + p[0], 0) / 3, cy = s.pts.reduce((a, p) => a + p[1], 0) / 3; [[1, '#5b3a1e'], [.72, '#8a5a2c'], [.4, '#d3a566']].forEach(([f, k]) => { path(g, s.pts.map(p => [cx + (p[0] - cx) * f, cy + (p[1] - cy) * f]), true); g.fillStyle = k; g.fill(); }); });
  text(g, 'FUCHSBAU', 15.6, 70.6, 1.5, '#ffe9a8', .29); text(g, 'FUCHS · HIRSCH · HASE', 69.6, 83, .9, ink, 1.15); return c;
}
export function decor({ THREE, S, X, Z, tex, std, add, top, calm }) {
  // Fluss: Band mit wandernder Wellentextur, im Winter Eis
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#4fb3d0'; g.fillRect(0, 0, 64, 128); g.strokeStyle = 'rgba(235,252,255,.75)'; g.lineWidth = 3; g.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 6 + (i * 23) % 50, y = i * 14 + 6; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 6, y + 9, x + 12, y); g.stroke(); }
  const wt = tex(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; const curve = new THREE.CatmullRomCurve3(river.map(([x, y]) => new THREE.Vector3(X(x), .045, Z(y)))), pos = [], uv = [], idx = [], N = 60; for (let i = 0; i <= N; i++) { const p = curve.getPointAt(i / N), d = curve.getTangentAt(i / N), w = 5.4; pos.push(p.x + d.z * w, p.y, p.z - d.x * w, p.x - d.z * w, p.y, p.z + d.x * w); uv.push(0, -i * .16, 1, -i * .16); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); rg.setIndex(idx); rg.computeVertexNormals(); const wm = std(0xffffff, { map: wt, roughness: .15, metalness: .1, side: 2, transparent: true, opacity: .85, depthWrite: false }); add(rg, wm, 0, 0, 0, false);
  // Schneedecke
  const snow = new THREE.MeshStandardMaterial({ color: 0x587b94, transparent: true, opacity: 0, depthWrite: false, roughness: .9 }); add(new THREE.PlaneGeometry(94, 180).rotateX(-Math.PI / 2), snow, X(47), .055, 0, false);
  // Tannen auf den Hängen
  const green = std(0x2f6b3a, { roughness: .85 }), bark = std(0x6b4423, { roughness: .9 }), kegel = new THREE.ConeGeometry(1.5, 3.6, 9), stamm = new THREE.CylinderGeometry(.35, .4, 1.2, 7);
  [[17, 56, 1.15], [24.5, 63.3, 1.15], [13, 74, 1], [15, 81, 1.1], [21, 76, 1], [87, 58, 1.1], [90, 64, 1.2], [85, 65, .9], [89.5, 70.5, .9]].forEach(([x, y, k], i) => { const b = i < 2 ? 5.3 : top; const a = add(kegel, green, X(x), b + .1 + 2.6 * k, Z(y)); a.scale.setScalar(k); add(stamm, bark, X(x), b + .5, Z(y)); });
  // Lagerfeuer am Holzstapel, brennt nach allen drei Holzzielen
  const flamme = add(new THREE.ConeGeometry(1, 3, 8), new THREE.MeshBasicMaterial({ color: 0xff9a2e, transparent: true, opacity: .9, toneMapped: false }), X(2.6), 2, Z(117.2), false);
  // Der große Baum wächst mit
  const leaf = std(0x5fbf52, { roughness: .8 }), tree = new THREE.Group(), trunk = new THREE.Mesh(new THREE.CylinderGeometry(.6, 1.1, 4.5, 10), bark); trunk.position.y = 2.2; tree.add(trunk); for (const [x, y, z, r] of [[0, 6, 0, 2.6], [-1.8, 4.8, .6, 1.8], [1.9, 5, .3, 1.9], [.2, 4.6, 1.5, 1.7]]) { const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf); o.position.set(x, y, z); tree.add(o); } tree.position.set(X(47.4), top - .3, Z(67.5)); S.add(tree); let size = .4;
  // Biber
  const bib = new THREE.Group(), fur = std(0x8a5a34, { roughness: .8 }), put = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); bib.add(o); return o; }; put(new THREE.SphereGeometry(1.9, 18, 12), fur, 0, 1.3, 0).scale.set(1.15, .85, 1); put(new THREE.SphereGeometry(1.05, 16, 10), fur, 1.7, 2.2, 0); put(new THREE.BoxGeometry(.3, .5, .6), std(0xfff6dc), 2.65, 1.75, 0); put(new THREE.CylinderGeometry(1, 1, .3, 14), std(0x3f2a1a), -2.5, .8, 0).scale.set(1.4, 1, .8); for (const z of [-.45, .45]) put(new THREE.SphereGeometry(.18, 8, 6), std(0x120a06), 2.35, 2.55, z); S.add(bib);
  // Blüten, Pollen, Laub, Schnee
  const n = calm ? 0 : 70, P = new Float32Array(n * 3), v = Array.from({ length: n }, (_, i) => { P.set([Math.random() * 100 - 50, Math.random() * 26, Math.random() * 170 - 85], i * 3); return Math.random(); }), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(P, 3)); const pm = new THREE.PointsMaterial({ color: 0xffffff, size: 1.1, transparent: true, opacity: .8, depthWrite: false }), pts = new THREE.Points(pg, pm); pts.frustumCulled = false; S.add(pts);
  const LEAF = [0x7ad25f, 0x3f9a45, 0xe8792b, 0xe9f3f7].map(k => new THREE.Color(k)), FIR = [0x35763f, 0x2a6434, 0x4f6b36, 0xcfe0e2].map(k => new THREE.Color(k)), AIR = [0xffb3d0, 0xffe58a, 0xe8792b, 0xffffff].map(k => new THREE.Color(k)), WATER = [0xffffff, 0xffffff, 0xf2e6c8, 0xf4fdff].map(k => new THREE.Color(k).multiplyScalar(.42));
  const field = S.children.find(o => o.isMesh && o.material.map), TINT = [0xffffff, 0xfff3c0, 0xffc98e, 0xc8dcea].map(k => new THREE.Color(k).multiplyScalar(theme.dim)); let flow = 1;
  wm.color.copy(WATER[0]);
  return (G, dt, t) => {
    const k = G.over ? Math.floor(t / 6) % 4 : G.season, e = Math.min(1, dt * 1.6), w = G.w, m = w.movers[0]; for (const [a, b] of [[leaf.color, LEAF], [green.color, FIR], [pm.color, AIR], [wm.color, WATER], [field.material.color, TINT]]) a.lerp(b[k], e);
    snow.opacity += ((k === 3 ? .4 : 0) - snow.opacity) * e; flow += ((k === 3 ? 0 : 1) - flow) * e; if (!calm) wt.offset.y = (wt.offset.y + dt * .55 * flow) % 1; size += ((G.over ? 1 : .42 + .62 * G.growth) - size) * e; tree.scale.setScalar(size); tree.rotation.z = calm ? 0 : Math.sin(t * 1.3) * .03 - (w.wind || 0) * .002;
    const f = G.flapHold?.L > G.t ? 1 : .35; flamme.scale.setScalar(f * (calm ? 1 : 1 + .15 * Math.sin(t * 13)));
    const h = Math.max(0, 1 - (w.t - m.hit) * 2.5); bib.position.set(X(m.x), h * 1.4, Z(m.y)); bib.rotation.y = m.vx < 0 ? Math.PI : 0; bib.rotation.z = h * .5;
    if (n) { const fall = [3, 1.5, 6, 5][k], wind = (w.wind || 0) * .3 + 2; for (let i = 0; i < n; i++) { const j = i * 3; P[j + 1] -= fall * (.6 + v[i]) * dt; P[j] += (wind * (.5 + v[i]) + Math.sin(t * 2 + i) * 2) * dt; if (P[j + 1] < .3) P[j + 1] = 24; if (P[j] > 50) P[j] -= 100; if (P[j] < -50) P[j] += 100; } pg.attributes.position.needsUpdate = true; }
  };
}
