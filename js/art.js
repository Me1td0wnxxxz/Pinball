// Spielfeldgrafik, komplett gezeichnet. Koordinaten = Tischeinheiten.
import * as T from './table.js';
const F = '"Chakra Petch",sans-serif';
let seed = 7; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
export function canvas(scale) { const c = document.createElement('canvas'); c.width = T.W * scale; c.height = T.H * scale; const g = c.getContext('2d'); g.scale(scale, scale); return [c, g]; }
const path = (g, pts, close) => { g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1])); if (close) g.closePath(); };
function text(g, s, x, y, size, col, rot = 0, sp = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.font = `700 ${size}px ${F}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; if ('letterSpacing' in g) g.letterSpacing = sp + 'px'; g.fillText(s, 0, 0); g.restore(); }

export function paintField(scale) {
  const [c, g] = canvas(scale), cream = '#ffe9c4', cx = 47, cy = 118;
  const bg = g.createLinearGradient(0, 0, 0, 180); bg.addColorStop(0, '#120a35'); bg.addColorStop(.45, '#2a1257'); bg.addColorStop(.75, '#4a1a5e'); bg.addColorStop(1, '#1c0d3a'); g.fillStyle = bg; g.fillRect(0, 0, 100, 180);
  // Strahlen vom Kommandokreis
  g.save(); g.beginPath(); g.rect(0, 0, 100, 180); g.clip();
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, w = .05; g.fillStyle = i % 2 ? 'rgba(255,140,80,.10)' : 'rgba(255,90,120,.07)'; path(g, [[cx, cy], [cx + 220 * Math.cos(a - w), cy + 220 * Math.sin(a - w)], [cx + 220 * Math.cos(a + w), cy + 220 * Math.sin(a + w)]], true); g.fill(); }
  // Nebel
  for (let i = 0; i < 26; i++) { const x = R() * 95, y = R() * 95, r = 8 + R() * 20, n = g.createRadialGradient(x, y, 0, x, y, r), h = [285, 325, 205][i % 3]; n.addColorStop(0, `hsla(${h},80%,55%,.20)`); n.addColorStop(1, `hsla(${h},80%,40%,0)`); g.fillStyle = n; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  for (let i = 0; i < 520; i++) { const y = R() * 180, r = .08 + R() ** 5 * .5; g.fillStyle = `rgba(255,${225 + R() * 30 | 0},${200 + R() * 55 | 0},${.3 + R() * .7})`; g.beginPath(); g.arc(R() * 93, y, r, 0, 7); g.fill(); }
  // Ringplanet oben
  planet(g, 72, 24, 8.5, ['#ffb056', '#ff7f50', '#f2545b', '#a8327a'], true);
  planet(g, 47, 47.5, 4.6, ['#7de3e1', '#3fa7c9', '#2b6ca8', '#253a7c']);
  planet(g, 10, 72, 0.1, ['#fff']);
  // Kommandokreis: Sonnenringe
  [['#f2545b', 25], ['#ff7f50', 23.2], ['#ffb056', 21.4], ['#ffdf8e', 19.6]].forEach(([k, r]) => { g.fillStyle = k; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); });
  const d = g.createRadialGradient(cx, cy, 2, cx, cy, 18); d.addColorStop(0, '#05030f'); d.addColorStop(.4, '#170b3c'); d.addColorStop(1, '#241051'); g.fillStyle = d; g.beginPath(); g.arc(cx, cy, 18, 0, 7); g.fill();
  g.strokeStyle = cream; g.lineWidth = .35; [18, 12.6, 6.4].forEach(r => { g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); });
  g.lineWidth = .18; for (let i = 0; i < 9; i++) { const a = (i * 40 - 70) * Math.PI / 180; g.beginPath(); g.moveTo(cx + 6.4 * Math.cos(a), cy + 6.4 * Math.sin(a)); g.lineTo(cx + 12.6 * Math.cos(a), cy + 12.6 * Math.sin(a)); g.stroke(); }
  // Bahnen
  const lane = (x, y, w, h, k) => { g.fillStyle = k; g.beginPath(); g.roundRect(x, y, w, h, 1.4); g.fill(); };
  lane(3, 58, 4.8, 44, 'rgba(6,3,24,.72)'); lane(94.2, 8, 3.2, 164, 'rgba(6,3,24,.72)'); lane(59, 72, 5.6, 24, 'rgba(6,3,24,.55)'); lane(67, 80, 5.8, 12, 'rgba(90,10,30,.6)'); lane(10.4, 88, 5.6, 11, 'rgba(110,80,0,.5)');
  lane(2.4, 130, 4.8, 27, 'rgba(120,20,40,.55)'); lane(87, 130, 4.8, 27, 'rgba(120,20,40,.55)'); lane(11.2, 129, 5.6, 17, 'rgba(6,3,24,.5)'); lane(77.2, 129, 5.6, 17, 'rgba(6,3,24,.5)');
  // Bumpersockel
  T.bumpers.forEach(b => { g.fillStyle = 'rgba(6,3,24,.6)'; g.beginPath(); g.arc(b.x, b.y, b.r + 2, 0, 7); g.fill(); g.strokeStyle = b.g === 'attack' ? '#7de3e1' : '#ffb056'; g.lineWidth = .4; g.stroke(); });
  // Bodenstreifen Richtung Abfluss
  ['#f2545b', '#ff7f50', '#ffb056'].forEach((k, i) => { g.strokeStyle = k; g.lineWidth = 1.1; path(g, [[33 + i * 2.2, 180], [47, 166 + i * 3.2], [61 - i * 2.2, 180]]); g.stroke(); });
  // Lampenfassungen
  T.lamps.forEach(l => { g.fillStyle = 'rgba(5,2,18,.85)'; g.beginPath(); g.arc(l.x, l.y, l.size + .45, 0, 7); if (l.shape === 'o') g.fill(); });
  // Beschriftung
  text(g, 'MISSION', 43.3, 95.4, 1.7, cream, 0, .1); text(g, 'BOOSTER', 20.4, 104.2, 1.6, cream); text(g, 'ORDEN', 79.8, 101.6, 1.7, cream, .68); text(g, 'BONUS', 88.4, 104.4, 1.6, cream); text(g, 'NOCHMAL', 47, 161, 1.7, cream, 0, .1);
  text(g, 'GEFAHR', 14, 115, 1.7, '#ff9a8a', -Math.PI / 2, .3); text(g, 'GEFAHR', 80.5, 115, 1.7, '#ff9a8a', Math.PI / 2, .3);
  text(g, 'ORBIT CADET', 47, 146.6, 3.5, cream, 0, .5); g.restore();
  return c;
}
function planet(g, x, y, r, cols, ring) {
  g.save(); g.translate(x, y); g.rotate(-.35);
  if (ring) { g.strokeStyle = 'rgba(255,223,142,.9)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * .42, 0, Math.PI, 2 * Math.PI); g.stroke(); }
  g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); cols.forEach((c, i) => { g.fillStyle = c; g.fillRect(-r, -r + i * 2 * r / cols.length, 2 * r, 2 * r / cols.length + .1); });
  const s = g.createRadialGradient(-r * .4, -r * .5, r * .2, 0, 0, r * 1.1); s.addColorStop(0, 'rgba(10,0,30,0)'); s.addColorStop(1, 'rgba(10,0,30,.75)'); g.fillStyle = s; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  if (ring) { g.strokeStyle = 'rgba(255,223,142,.95)'; g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, r * 1.75, r * .42, 0, 0, Math.PI); g.stroke(); g.lineWidth = .35; g.beginPath(); g.ellipse(0, 0, r * 2, r * .5, 0, 0, Math.PI); g.stroke(); }
  g.restore();
}
// Oberseiten der Inseln: Plastik-Paneele
export function paintTops(scale) {
  const [c, g] = canvas(scale); g.fillStyle = '#2c1a63'; g.fillRect(0, 0, 100, 180);
  const pan = (pts, k) => { path(g, pts, true); g.fillStyle = k; g.fill(); };
  // Insel links: Startrampen-Panorama
  pan([[9, 57], [24, 50.5], [51, 73], [51, 83], [9, 102]], '#5b2183'); ['#f2545b', '#ff7f50', '#ffb056', '#ffdf8e'].forEach((k, i) => { g.fillStyle = k; g.beginPath(); g.arc(50, 86, 27 - i * 5, 0, 7); g.fill(); });
  rocket(g, 17.5, 73, 1.05, .28); text(g, 'STARTRAMPE', 39, 77.7, 2.3, '#2b0f4a', .02, .1);
  // Insel rechts
  pan([[56, 60], [86, 60], [86, 100], [56, 100]], '#1f5f8f'); g.fillStyle = '#3fa7c9'; g.beginPath(); g.arc(79, 82, 9, 0, 7); g.fill(); g.fillStyle = '#7de3e1'; g.beginPath(); g.arc(79, 82, 5.6, 0, 7); g.fill();
  text(g, 'TREIBSTOFF', 11.6, 74, 1.9, '#ffe9c4', -Math.PI / 2, .1);
  text(g, 'HYPERRAUM', 69.5, 66.3, 2.1, '#ffe9c4', .22, .1); text(g, 'WURM', 79, 81, 2, '#0f2c52'); text(g, 'LOCH', 79, 83.4, 2, '#0f2c52');
  g.strokeStyle = 'rgba(255,233,196,.9)'; g.lineWidth = .55; T.islands.forEach(p => { path(g, p, true); g.stroke(); });
  T.slings.forEach(s => { const cx = s.pts.reduce((a, p) => a + p[0], 0) / 3, cy = s.pts.reduce((a, p) => a + p[1], 0) / 3; path(g, s.pts, true); g.fillStyle = '#f2545b'; g.fill(); path(g, s.pts.map(p => [cx + (p[0] - cx) * .6, cy + (p[1] - cy) * .6]), true); g.fillStyle = '#ffb056'; g.fill(); path(g, s.pts.map(p => [cx + (p[0] - cx) * .3, cy + (p[1] - cy) * .3]), true); g.fillStyle = '#ffdf8e'; g.fill(); });
  return c;
}
function rocket(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.fillStyle = '#f2545b'; path(g, [[-3.6, 9], [-1.8, 3], [1.8, 3], [3.6, 9]], true); g.fill(); g.fillStyle = '#ffe9c4'; g.beginPath(); g.moveTo(0, -9); g.bezierCurveTo(3.4, -4, 3, 3, 2, 7); g.lineTo(-2, 7); g.bezierCurveTo(-3, 3, -3.4, -4, 0, -9); g.fill();
  g.fillStyle = '#2b6ca8'; g.beginPath(); g.arc(0, -1.6, 1.15, 0, 7); g.fill(); g.fillStyle = '#ffb056'; path(g, [[-1.5, 7.4], [0, 12.5], [1.5, 7.4]], true); g.fill(); g.restore();
}
export function glowTex() { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; }
export function swirlTex() { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.translate(64, 64); for (let k = 0; k < 3; k++) { g.rotate(Math.PI * 2 / 3); for (let i = 0; i < 60; i++) { const a = i * .09, r = 8 + i * .88; g.fillStyle = `rgba(255,255,255,${1 - i / 62})`; g.beginPath(); g.arc(r * Math.cos(a), r * Math.sin(a), 7 - i * .08, 0, 7); g.fill(); } } g.fillStyle = '#000'; g.beginPath(); g.arc(0, 0, 11, 0, 7); g.fill(); return c; }
