// Baukasten für alle Tische: Bögen, Zielbänke, Schienen und das gemeinsame untere Drittel mit Flippern und Außenbahnen.
export const W = 100, H = 180, BALL_R = 1.8, MX = 94; // MX: Spiegelachse x' = MX - x
export const arc = (cx, cy, r, a0, a1, n, ry = r) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + ry * Math.sin(a)];
});
export const mir = pts => pts.map(([x, y]) => [MX - x, y]);

// Zielbank: drei Ziele auf der Strecke P→Q, um `off` Richtung `ref` versetzt
export function bank(ids, P, Q, ref, off, drop, g) {
  const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy);
  let nx = dy / L, ny = -dx / L;
  if (nx * (ref[0] - P[0]) + ny * (ref[1] - P[1]) < 0) { nx = -nx; ny = -ny; }
  const cell = L / ids.length;
  return ids.map((id, i) => {
    const a = (i * cell + .55) / L, b = ((i + 1) * cell - .55) / L;
    return { id, g, drop, nx, ny,
      ax: P[0] + dx * a + nx * off, ay: P[1] + dy * a + ny * off,
      bx: P[0] + dx * b + nx * off, by: P[1] + dy * b + ny * off };
  });
}

// Schienen: Kugel läuft eindimensional auf einem Pfad mit Höhe z
export function rail(pts, smooth) {
  let P = pts;
  if (smooth) {
    P = [];
    const g = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 8; k++) {
      const t = k / 8, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
      P.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)));
    }
    P.push(pts[pts.length - 1]);
  }
  const S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, S, len: S[S.length - 1] };
}
export function railAt(R, s) {
  s = Math.max(0, Math.min(R.len, s));
  let i = 1; while (i < R.S.length - 1 && R.S[i] < s) i++;
  const a = R.P[i - 1], b = R.P[i], L = R.S[i] - R.S[i - 1] || 1, t = (s - R.S[i - 1]) / L;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, dx: (b[0] - a[0]) / L, dy: (b[1] - a[1]) / L };
}

// Kein Weiß: Eine weiße, runde Lampe sähe aus wie die Kugel (w = Lachs)
export const C = { y: 0xffd23f, o: 0xff8a2a, r: 0xff4436, g: 0x52e86b, b: 0x55b8ff, w: 0xff9468, p: 0xb56bff, k: 0xff5fa2, t: 0x3fe0d0 };
export const FL_REST = 28 * Math.PI / 180, FL_UP = -31 * Math.PI / 180;
// Lampen: (id, x, y, Form, Farbe, Größe, Drehung°)
export const lampKit = () => { const lamps = []; return [lamps, (id, x, y, shape, col, size = 1.3, rot = 0) => lamps.push({ id, x, y, shape, col: C[col], size, rot })]; };
export const front = (targets, g, d) => targets.filter(t => t.g === g).map(t => [(t.ax + t.bx) / 2 + t.nx * d, (t.ay + t.by) / 2 + t.ny * d]);

// Unteres Drittel: bewährt, deshalb auf den neuen Tischen gleich
export const lower = {
  walls: [{ pts: [[8, 129], [8, 147.5], [29.6, 159.4]] }, { pts: [[86, 129], [86, 147.5], [64.4, 159.4]] }],
  slings: [{ id: 'slingL', pts: [[18.5, 129], [18.5, 145.6], [28.5, 151.2]] }, { id: 'slingR', pts: mir([[18.5, 129], [18.5, 145.6], [28.5, 151.2]]) }],
  rolls: [{ id: 'outL', x: 4.8, y: 142, r: 2.8 }, { id: 'outR', x: 89.4, y: 142, r: 2.8 }, { id: 'retL', x: 13.4, y: 140, r: 2.8 }, { id: 'retR', x: 80.6, y: 140, r: 2.8 }],
  flippers: [{ id: 'L', x: 31, y: 161.6, len: 12.4, r: 1.2, dir: 1 }, { id: 'R', x: 63, y: 161.6, len: 12.4, r: 1.2, dir: -1 }],
  kickers: [{ id: 'kickL', x: 4.8, y: 160 }, { id: 'kickR', x: 89.4, y: 160 }],
  flaps: [{ id: 'L', a: [1.9, 122.6], b: [7.8, 128.4] }, { id: 'R', a: [92.4, 122.6], b: [86.2, 128.4] }],
  blocker: { x: 47, y: 172, r: 1.7 },
  lamps(lamp) {
    lamp('kickL', 4.8, 152, '^', 'g', 1.9); lamp('kickR', 89.4, 152, '^', 'g', 1.9); lamp('retL', 13.4, 134.5, 'o', 'y', 1.4); lamp('retR', 80.6, 134.5, 'o', 'y', 1.4);
    lamp('again', 47, 157, 'o', 'o', 2); lamp('replay', 47, 151.5, 'o', 'g', 1.5);
  },
};

// Startkanal mit Kuppel: cx, cy = Mitte, rx/ry = Außenwand; die Kugel läuft 2,8 weiter innen, die Innenwand steht 5,7 weiter innen
export const SKILL_Y = [72, 66, 60, 54, 48];
export function dome(cx, cy, rx, ry, from) {
  const inner = arc(cx, cy, rx - 5.7, 288, 360, 16, ry - 5.7), launch = rail([[95.7, 168, 0], ...arc(cx, cy, rx - 2.8, 360, 288, 26, ry - 2.8).map(p => [...p, 0])]), g = inner[0][0];
  return { outer: arc(cx, cy, rx, from, 360, 28, ry), inner, launch, oneway: [[g, cy - ry * Math.sqrt(1 - ((g - cx) / rx) ** 2) + .3], [g, inner[0][1]]],
    lamps(lamp) { SKILL_Y.forEach((y, i) => lamp('skill' + i, y > cy ? 95.7 : cx + (rx - 2.8) * Math.sqrt(Math.max(0, 1 - ((cy - y) / (ry - 2.8)) ** 2)), y, 'o', i === 2 ? 'r' : 'y', 1.3)); } };
}
