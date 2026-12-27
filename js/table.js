// Geometrie des Tisches. Einheiten: Breite 100, Länge 180, y zeigt nach unten (zum Spieler).
// Physik und Darstellung lesen beide diese Daten – es gibt keine zweite Wahrheit.
export const W = 100, H = 180, BALL_R = 1.8, MX = 94; // MX: Spiegelachse x' = MX - x

const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
});
const mir = pts => pts.map(([x, y]) => [MX - x, y]);

// Offene Wandzüge
export const walls = [
  { pts: [[30, 183], [1.5, 167], [1.5, 13], ...arc(11, 13, 9.5, 180, 270, 8), [72, 3.5], ...arc(72, 30, 26.5, 270, 360, 18), [98.5, 178]], outer: true },
  { pts: [[60, 9.2], ...arc(72, 30, 20.8, 270, 360, 18), [92.8, 167], [64, 183]] },
  { pts: [[8, 129], [8, 147.5], [29.6, 159.4]] },
  { pts: [[86, 129], [86, 147.5], [64.4, 159.4]] },
  { pts: [[41, 15.5], [41, 40]] },
  ...[49.2, 56.8, 64.4].map(x => ({ pts: [[x, 15.5], [x, 22]] })),
  ...[12, 19.3, 26.6, 33.9].map(x => ({ pts: [[x, 14.5], [x, 20.5]] })),
];

// Massive Inseln
export const islands = [
  [[9.2, 57], [24, 51], [50, 73], [50, 82], [36.4, 84.6], [36.4, 91], [35.7, 91], [35.7, 85], [26.2, 85], [26.2, 91], [25.5, 91], [25.4, 87], [17.2, 97], [16.4, 97], [16.4, 87], [9.8, 87], [9.8, 101], [9.2, 101]],
  [[57, 68], [60, 62], [66, 60], [80, 66], [84, 74], [84, 98], [74.2, 89.5], [73.4, 89.5], [73.4, 79.5], [66.4, 79.5], [66.4, 90], [65.4, 90], [65.4, 70], [58, 70], [58, 90], [57, 90]],
];

export const slings = [
  { id: 'slingL', pts: [[18.5, 129], [18.5, 145.6], [28.5, 151.2]] },
  { id: 'slingR', pts: mir([[18.5, 129], [18.5, 145.6], [28.5, 151.2]]) },
];

export const bumpers = [
  { id: 'bump1', x: 52.5, y: 37, r: 4.3, g: 'attack' },
  { id: 'bump2', x: 65.7, y: 36, r: 4.3, g: 'attack' },
  { id: 'bump3', x: 58.5, y: 49, r: 4.3, g: 'attack' },
  { id: 'bump4', x: 79, y: 41, r: 4.3, g: 'attack' },
  { id: 'bump5', x: 13.9, y: 31, r: 4.3, g: 'launch' },
  { id: 'bump6', x: 31.1, y: 31, r: 4.3, g: 'launch' },
  { id: 'bump7', x: 22.5, y: 42, r: 4.3, g: 'launch' },
];

// Zielbank: drei Ziele auf der Strecke P→Q, um `off` Richtung `ref` versetzt
function bank(ids, P, Q, ref, off, drop, g) {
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
const mid = [47, 125];
export const targets = [
  ...bank(['boost1', 'boost2', 'boost3'], [17.2, 97], [25.4, 87], mid, 1.5, true, 'boost'),
  ...bank(['medal1', 'medal2', 'medal3'], [74.4, 89.7], [84, 98], mid, 1.5, true, 'medal'),
  ...bank(['mult1', 'mult2', 'mult3'], [41, 25], [41, 39.5], [60, 30], 1.7, true, 'mult'),
  ...bank(['fuelT1', 'fuelT2', 'fuelT3'], [92.8, 36], [92.8, 53], [60, 45], 1.2, false, 'fuelT'),
  ...bank(['mis1', 'mis2', 'mis3'], [37, 84.5], [49.7, 82.1], mid, 1.2, false, 'mis'),
  ...bank(['hazL1', 'hazL2', 'hazL3'], [1.5, 107], [1.5, 123], mid, 1.2, false, 'hazL'),
  ...bank(['hazR1', 'hazR2', 'hazR3'], [92.8, 107], [92.8, 123], mid, 1.2, false, 'hazR'),
  ...bank(['dest'], [41, 25], [41, 32], [20, 28], 1.2, false, 'dest'),
];

// Überrollkontakte
export const rolls = [
  { id: 'in1', x: 45.4, y: 19, r: 2.6 }, { id: 'in2', x: 53, y: 19, r: 2.6 }, { id: 'in3', x: 60.6, y: 19, r: 2.6 },
  { id: 'll1', x: 15.6, y: 17.5, r: 2.4 }, { id: 'll2', x: 23, y: 17.5, r: 2.4 }, { id: 'll3', x: 30.2, y: 17.5, r: 2.4 },
  { id: 'outL', x: 4.8, y: 142, r: 2.8 }, { id: 'outR', x: 89.4, y: 142, r: 2.8 },
  { id: 'retL', x: 14, y: 140, r: 3 }, { id: 'retR', x: 80, y: 140, r: 3 },
  { id: 'bonus', x: 88.2, y: 78, r: 3.2 }, { id: 'warp', x: 43.5, y: 53, r: 4.5 },
  ...[1, 2, 3, 4, 5, 6].map(i => ({ id: 'fuel' + i, x: 5.3, y: 99 - (i - 1) * 7.4, r: 2.8 })),
];

// Löcher / Auswurfmulden
export const holes = [
  { id: 'hyper', x: 61.7, y: 73.4, r: 2.6, out: [-6, 95], col: 0x9fe8ff },
  { id: 'black', x: 34.5, y: 50, r: 2.4, out: [55, -60], col: 0x7a5cff, vmax: 220 },
  { id: 'wormY', x: 13.1, y: 90.4, r: 2.6, out: [22, 90], col: 0xffd23f },
  { id: 'wormR', x: 69.9, y: 82.9, r: 2.6, out: [-14, 90], col: 0xff4d4d },
  { id: 'wormG', x: 76.5, y: 26, r: 2.4, out: [-45, 40], col: 0x59e36a, vmax: 170 },
  { id: 'well', x: 47, y: 118, r: 3, out: [0, -110], col: 0xff9f43, pull: 24 },
];

export const spinners = [
  { id: 'flagL', x: 5.3, y: 104.2, hw: 3.4 }, { id: 'flagR', x: 88.4, y: 94, hw: 3.9 },
];

export const flippers = [
  { id: 'L', x: 31, y: 161.6, len: 13.4, r: 1.2, dir: 1 },
  { id: 'R', x: 63, y: 161.6, len: 13.4, r: 1.2, dir: -1 },
];
export const FL_REST = 28 * Math.PI / 180, FL_UP = -31 * Math.PI / 180;

export const kickers = [{ id: 'kickL', x: 4.8, y: 160 }, { id: 'kickR', x: 89.4, y: 160 }];
// Klappen über den Außenbahnen: a = Drehpunkt an der Wand, b = Spitze am Bahnteiler. Zu: Kugel rollt in die Rücklaufbahn.
export const flaps = [{ id: 'L', a: [1.9, 122.6], b: [7.8, 128.4] }, { id: 'R', a: [92.4, 122.6], b: [86.2, 128.4] }];
export const blocker = { x: 47, y: 172, r: 1.7 };

// Schienen: Kugel läuft eindimensional auf einem Pfad mit Höhe z
function rail(pts, smooth) {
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
export const ramp = rail([[31, 90, 0], [30.2, 80, 5], [25.5, 68, 8], [15, 58, 9], [7, 47, 9], [5.6, 32, 9], [6.5, 17, 9], [11, 9.5, 9], [21, 7.5, 7]], true);
export const launch = rail([[95.7, 168, 0], [95.7, 30, 0], ...arc(72, 30, 23.7, 360, 270, 18).slice(1).map(p => [...p, 0]), [57.5, 6.3, 0]]);
export const RAMP_IN = { x0: 26.6, x1: 35.2, y: 90.8 };
export const CHUTE_EXIT_Y = 60, SKILL_Y = [56, 48, 40, 32, 24, 16];

export function railAt(R, s) {
  s = Math.max(0, Math.min(R.len, s));
  let i = 1; while (i < R.S.length - 1 && R.S[i] < s) i++;
  const a = R.P[i - 1], b = R.P[i], L = R.S[i] - R.S[i - 1] || 1, t = (s - R.S[i - 1]) / L;
  return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, z: a[2] + (b[2] - a[2]) * t, dx: (b[0] - a[0]) / L, dy: (b[1] - a[1]) / L };
}

// Lampen: [id, x, y, Form, Farbe, Größe, Drehung°]
const C = { y: 0xffd23f, o: 0xff8a2a, r: 0xff4436, g: 0x52e86b, b: 0x55b8ff, w: 0xfff2d6, p: 0xc88bff };
export const lamps = [];
const lamp = (id, x, y, shape, col, size = 1.3, rot = 0) => lamps.push({ id, x, y, shape, col: C[col], size, rot });
SKILL_Y.forEach((y, i) => lamp('skill' + i, 95.7, y, 'o', i === 2 ? 'r' : 'y', 1.3));
[45.4, 53, 60.6].forEach((x, i) => lamp('in' + i, x, 25.4, 'o', 'b', 1.3));
[15.6, 23, 30.2].forEach((x, i) => lamp('ll' + i, x, 23.6, 'o', 'o', 1.2));
for (let i = 0; i < 4; i++) lamp('hyper' + i, 61.7, 92.6 - i * 4.2, '^', 'b', 1.5);
for (let i = 0; i < 11; i++) lamp('fuel' + i, 5.3, 99.6 - i * 3.75, 'o', i < 3 ? 'r' : i < 6 ? 'y' : 'g', 1.15);
for (let i = 0; i < 18; i++) { const a = (i * 20 - 90) * Math.PI / 180; lamp('outer' + i, 47 + 15.5 * Math.cos(a), 118 + 15.5 * Math.sin(a), 'o', 'o', 1.25); }
for (let i = 0; i < 9; i++) { const a = (i * 40 - 90) * Math.PI / 180; lamp('rank' + i, 47 + 9.6 * Math.cos(a), 118 + 9.6 * Math.sin(a), 'o', 'y', 1.6); }
const front = (g, d) => targets.filter(t => t.g === g).map(t => [(t.ax + t.bx) / 2 + t.nx * d, (t.ay + t.by) / 2 + t.ny * d]);
front('mis', 3).forEach((p, i) => lamp('mis' + i, ...p, 'o', 'y', 1.3));
front('fuelT', 2.6).forEach((p, i) => lamp('fuelT' + i, ...p, 'o', 'g', 1.2));
front('hazL', 2.8).forEach((p, i) => lamp('hazL' + i, ...p, 'o', 'r', 1.2));
front('hazR', 2.8).forEach((p, i) => lamp('hazR' + i, ...p, 'o', 'r', 1.2));
front('dest', 2.4).forEach(p => lamp('dest', ...p, 'o', 'p', 1.2));
front('medal', 3).forEach((p, i) => lamp('medal' + i, ...p, 'o', 'w', 1.3));
front('mult', 2.3).forEach((p, i) => lamp('mult' + i, ...p, 'o', 'p', 1));
[['bFlags', 'b'], ['bJack', 'r'], ['bBonus', 'y'], ['bHold', 'g']].forEach(([id, c], i) => lamp(id, 16.6 + i * 2.6, 107.2, 'o', c, 1));
lamp('wormY', 13.1, 96.5, '^', 'y', 1.6); lamp('wormR', 69.9, 88.6, '^', 'r', 1.6); lamp('wormG', 80.6, 27, '^', 'g', 1.5, -90);
lamp('kickL', 4.8, 152, '^', 'g', 1.9); lamp('kickR', 89.4, 152, '^', 'g', 1.9);
lamp('xL', 4.8, 135.5, 'o', 'r', 1.5); lamp('xR', 89.4, 135.5, 'o', 'r', 1.5);
lamp('retL', 14, 134.5, 'o', 'y', 1.4); lamp('retR', 80, 134.5, 'o', 'y', 1.4);
lamp('rfRamp', 31, 96.5, '^', 'r', 1.9); lamp('bonus', 88.4, 71, '^', 'y', 1.6);
lamp('again', 47, 157, 'o', 'o', 2); lamp('replay', 47, 151.5, 'o', 'g', 1.5);
// Missionspfeile
const G = (id, x, y, rot = 0) => lamp('go_' + id, x, y, '^', 'g', 1.8, rot);
G('ramp', 31, 101); G('mis', 43.5, 91.5); G('hyper', 61.7, 97.3); G('attack', 53.5, 65); G('launch', 23.6, 48.8);
G('black', 34.5, 54.6); G('warp', 44, 58.5, -30); G('flagL', 5.3, 110); G('flagR', 88.4, 101); G('worm', 70, 93); G('wormY', 13.1, 101); G('wormR', 72, 97, 0);
G('wormG', 80.6, 22.5, -100); G('in', 53, 12.2, 180); G('ll', 23, 11.7, 180); G('outL', 4.8, 131.6, 180); G('outR', 89.4, 131.6, 180);
G('boost', 25.6, 97.6, -40); G('medal', 73.4, 99.4, 40); G('mult', 47.5, 28, -90); G('hazL', 10, 115, -90); G('hazR', 84.5, 115, 90); G('fuelT', 86.5, 48, 90); G('fuel6', 5.3, 56); G('bump4', 79, 48.5);
