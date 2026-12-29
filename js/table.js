// Geometrie des Tisches. Einheiten: Breite 100, Länge 180, y zeigt nach unten (zum Spieler).
// Physik und Darstellung lesen beide diese Daten – es gibt keine zweite Wahrheit.
import { arc, mir, bank, rail, lampKit, front as frontOf } from './kit.js';
export { W, H, BALL_R, MX, FL_REST, FL_UP } from './kit.js';
export const id = 'space';

// Offene Wandzüge. Der Startkanal läuft als großer Bogen über den Tisch und mündet oben links in die Bumper-Nische.
export const walls = [
  { pts: [[30, 183], [1.5, 167], [1.5, 56], [1.9, 46], [3.8, 38], [6.6, 31.5], ...arc(16, 19, 13.5, 142, 332, 16), [30.6, 12.6], ...arc(55, 52, 43.5, 240, 360, 26, 48.5), [98.5, 178]], outer: true },
  { pts: [...arc(55, 52, 37.8, 288, 360, 16, 42.8), [92.8, 167], [64, 183]] },
  { pts: [[8, 129], [8, 147.5], [29.6, 159.4]] },
  { pts: [[14, 129], [14, 137.5]] },
  { pts: [[86, 129], [86, 147.5], [64.4, 159.4]] },
  ...[44.7, 51.3].map(x => ({ pts: [[x, 25.5], [x, 32.5]] })),
  // Jackpot-Schacht rechts ist oben zu
  { pts: [[69.5, 18.6], [64, 23.4]] },
  // Leitwände: über den Randbumpern des Decks bleibt keine Kugel liegen
  { pts: [[1.5, 93.4], [5.4, 98.2]] }, { pts: [[23.6, 97.4], [19.6, 100.7]] },
  // Bumper-Deck links: Bahnteiler, Trichter und Auslauf
  { pts: [[1.5, 64], [8, 76], [13, 81.5], [20.8, 90], [24, 99.5], [24, 112], [14.5, 122], [9, 122], [1.5, 114.5]] },
  ...[7.6, 13.5].map(x => ({ pts: [[x, 86.2], [x, 90.2]] })),
];

// Massive Inseln
export const islands = [
  // zwischen Treibstoffschacht und Startrampe
  [[9.3, 48], [15, 65], [30, 70.5], [41.2, 85], [42.6, 90.6], [41.7, 90.6], [40, 83.5], [31.6, 83.5], [31.6, 93], [30.8, 93], [20, 78], [12, 68], [8.8, 60], [8.2, 52]],
  // Multiplikator-Insel mit gelbem Wurmloch
  [[33.5, 22.3], [37.8, 25], [38.5, 34.5], [28, 42], [32, 35], [30.4, 26]],
  // Sichel zwischen Bumperfeld und Jackpot-Schacht mit grünem Wurmloch
  [[58, 25.5], [63.5, 23.5], [66.5, 28.5], [73, 37], [77.5, 50], [76, 63.5], [67.4, 70.4], [65, 67.2], [70.3, 62], [72, 53], [67.9, 45], [63.8, 38.4], [66.6, 36], [62.8, 31.2], [60, 33.5], [58, 31]],
  // Boosterinsel unter dem vorderen Bumper
  [[44.2, 60], [50.2, 60], [52.8, 66], [51, 73], [39, 69.5], [40.2, 65]],
  // rechte Masse: Außenwand des Jackpot-Schachts, Orden, rotes Wurmloch
  [...arc(55, 52, 37.8, 288, 360, 12, 42.8), [92.8, 104], [82, 104], [82, 113], [81, 113], [81, 95.5], [75.8, 95.5], [75.8, 100], [75, 100], [73, 87], [76.6, 80], [82, 64], [83.5, 52], [80.5, 39.6], [74.5, 28], [68.5, 17.5]],
];

export const slings = [
  { id: 'slingL', pts: [[20, 129], [20, 146], [29, 151.2]] },
  { id: 'slingR', pts: mir([[18.5, 129], [18.5, 145.6], [28.5, 151.2]]) },
];

export const bumpers = [
  { id: 'bump1', x: 15.5, y: 21, r: 3.5, g: 'attack' },
  { id: 'bump2', x: 40, y: 49.5, r: 3.5, g: 'attack' },
  { id: 'bump3', x: 55.5, y: 45, r: 3.5, g: 'attack' },
  { id: 'bump4', x: 47.2, y: 60.5, r: 3.5, g: 'attack' },
  { id: 'bump5', x: 5.6, y: 101, r: 2.7, g: 'launch' },
  { id: 'bump6', x: 19.4, y: 103.5, r: 2.7, g: 'launch' },
  { id: 'bump7', x: 12, y: 110.8, r: 2.7, g: 'launch' },
];

const mid = [47, 125];
export const targets = [
  ...bank(['boost1', 'boost2', 'boost3'], [39.4, 69.6], [50.6, 72.9], mid, 1.5, true, 'boost'),
  ...bank(['medal1', 'medal2', 'medal3'], [73, 87], [75, 100], mid, 1.5, true, 'medal'),
  ...bank(['mult1', 'mult2', 'mult3'], [28, 42], [38.5, 34.5], mid, 1.5, true, 'mult'),
  ...bank(['fuelT1', 'fuelT2', 'fuelT3'], [81, 102], [81, 113], mid, 1.2, false, 'fuelT'),
  ...bank(['mis1', 'mis2', 'mis3'], [24, 99.8], [24, 112], mid, 1.2, false, 'mis'),
  ...bank(['hazL1', 'hazL2', 'hazL3'], [10.4, 51], [15, 65], mid, 1.2, false, 'hazL'),
  ...bank(['hazR1', 'hazR2', 'hazR3'], [67.9, 45], [71.8, 59], mid, 1.2, false, 'hazR'),
  ...bank(['dest'], [64.3, 66.3], [68, 71.2], mid, 1.2, false, 'dest'),
];

// Überrollkontakte
const fuelLane = [[27, 96], [23.2, 90.4], [19.3, 84.8], [15.3, 79], [11, 73], [7, 66.5]];
const orbit = [[24.4, 15.6], [15.8, 10], [6.8, 18.6], [9.6, 28]]; // Felder rund um den Bumper oben links
export const rolls = [
  { id: 'in1', x: 41.6, y: 29.5, r: 2.4 }, { id: 'in2', x: 48, y: 29.5, r: 2.4 }, { id: 'in3', x: 54.6, y: 29.5, r: 2.4 },
  { id: 'll1', x: 4.6, y: 88.2, r: 2.2 }, { id: 'll2', x: 10.5, y: 88.2, r: 2.2 }, { id: 'll3', x: 16.2, y: 89, r: 2.2 },
  { id: 'outL', x: 4.8, y: 142, r: 2.8 }, { id: 'outR', x: 89.4, y: 142, r: 2.8 },
  { id: 'retL', x: 10.9, y: 140, r: 2.2 }, { id: 'retL', x: 17, y: 140, r: 2.4 }, { id: 'retR', x: 80, y: 140, r: 3 },
  { id: 'bonus', x: 5, y: 51, r: 3 }, { id: 'warp', x: 27, y: 118, r: 3.6 },
  ...orbit.map(([x, y], i) => ({ id: 'orb' + (i + 1), x, y, r: 2.6 })),
  ...fuelLane.map(([x, y], i) => ({ id: 'fuel' + (i + 1), x, y, r: 2.8 })),
];

// Löcher / Auswurfmulden
export const holes = [
  { id: 'hyper', x: 71.4, y: 29.6, r: 3.2, out: [147, 190], col: 0x9fe8ff },
  { id: 'black', x: 19, y: 46, r: 2.4, out: [55, -60], col: 0x7a5cff, vmax: 220 },
  { id: 'wormY', x: 27.6, y: 31.4, r: 2.5, out: [-45, 25], col: 0xffd23f },
  { id: 'wormR', x: 78.4, y: 98.8, r: 2.5, out: [-14, 90], col: 0xff4d4d },
  { id: 'wormG', x: 63.2, y: 35, r: 2.5, out: [-50, 45], col: 0x59e36a },
  { id: 'well', x: 47, y: 118, r: 3, out: [18, -110], swing: true, col: 0xff9f43, pull: 24, off: true },
];

export const spinners = [
  { id: 'flagL', x: 5, y: 57, hw: 3.4 }, { id: 'flagR', x: 79, y: 64, hw: 3 },
];

export const flippers = [
  { id: 'L', x: 31, y: 161.6, len: 12.4, r: 1.2, dir: 1 },
  { id: 'R', x: 63, y: 161.6, len: 12.4, r: 1.2, dir: -1 },
];

export const kickers = [{ id: 'kickL', x: 4.8, y: 160 }, { id: 'kickR', x: 89.4, y: 160 }];
// Klappen über den Außenbahnen: a = Drehpunkt an der Wand, b = Spitze am Bahnteiler. Zu: Kugel rollt in die Rücklaufbahn.
export const flaps = [{ id: 'L', a: [1.9, 122.6], b: [7.8, 128.4] }, { id: 'R', a: [92.4, 122.6], b: [86.2, 128.4] }];
// Einbahn-Tore: Kugeln kommen nur von unten hindurch, von oben rollen sie darüber ab
export const gates = [{ a: [1.7, 43.5], b: [9.3, 48] }];
export const blocker = { x: 47, y: 172, r: 1.7 };

// Startrampe: über den Treibstoffschacht hinweg auf das Bumper-Deck; drop: vom Deck in die linke Rücklaufbahn
export const ramp = rail([[36, 89, 0], [34.4, 81, 5.5], [29.5, 74, 8.5], [22, 69.5, 9], [13.5, 69, 9], [7.6, 71.6, 8], [6, 76, 5], [8.2, 81.6, 0]], true);
export const drop = rail([[11.75, 118.8, 0], [11.5, 124, 5], [11, 131, 4], [11, 138, 0]], true);
// Ellipsenbogen des Startkanals, endet im Tor oberhalb der Eintrittsbahnen
export const launch = rail([[95.7, 168, 0], ...arc(55, 52, 40.7, 360, 288, 26, 45.6).map(p => [...p, 0])]);
export const RAMP_IN = { x0: 32, x1: 41, y: 89.6 }, DROP_IN = { x0: 9, x1: 14.5, y: 118.8 };
export const CHUTE_EXIT_Y = 116, SKILL_Y = [72, 66, 60, 54, 48];
const chuteX = y => y > 52 ? 95.7 : 55 + 40.7 * Math.sqrt(1 - ((52 - y) / 45.6) ** 2);

// Schienen mit Einlauf (dir -1: von unten, 1: von oben), Bergauf-Bremse und Auswurf am Ende
export const rails = [
  { id: 'ramp', rail: ramp, in: { ...RAMP_IN, dir: -1 }, up: 2.5, down: .5, drag: .3, end: { r: 45, vy: 35 }, look: [3.9, .72] },
  { id: 'drop', rail: drop, in: { ...DROP_IN, dir: 1 }, up: .5, down: .5, drag: .8, look: [2.7, .8] },
];
export const oneway = [[66.7, 3.5], [66.7, 11.4]], exit = { x: 89.8, y: CHUTE_EXIT_Y, vx: -75, vy: -20 };
// Zone, in der lange pendelnde Kugeln gebremst werden
export const fade = (x, y) => y < 76 || x < 24 && y > 80 && y < 122, fadeEnd = 80;
export const cycle = ['in', 'll'];

// Lampen: [id, x, y, Form, Farbe, Größe, Drehung°]
export const [lamps, lamp] = lampKit();
SKILL_Y.forEach((y, i) => lamp('skill' + i, chuteX(y), y, 'o', i === 2 ? 'r' : 'y', 1.3));
[41.6, 48, 54.6].forEach((x, i) => lamp('in' + i, x, 23.8, 'o', 'b', 1.2));
[4.6, 10.5, 16.2].forEach((x, i) => lamp('ll' + i, x, 88.2 + (i === 2 ? .8 : 0), 'o', 'o', 1.3));
orbit.forEach(([x, y], i) => lamp('orb' + i, x + (i === 1 ? .5 : 0), y - (i === 1 ? 1 : 0), 'o', i % 2 ? 'r' : 'y', 1.5));
[[79.8, 58, 3], [80.4, 51, -6], [79, 44.6, -17], [76.4, 38.4, -28]].forEach(([x, y, r], i) => lamp('hyper' + i, x, y, '^', 'b', 1.6, r));
for (let i = 0; i < 11; i++) { const k = i / 2, a = fuelLane[Math.floor(k)], b = fuelLane[Math.ceil(k)]; lamp('fuel' + i, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 'o', i < 3 ? 'r' : i < 6 ? 'y' : 'g', 1.15); }
for (let i = 0; i < 18; i++) { const a = (i * 20 - 90) * Math.PI / 180; lamp('outer' + i, 47 + 15.5 * Math.cos(a), 118 + 15.5 * Math.sin(a), 'o', 'o', 1.25); }
for (let i = 0; i < 9; i++) { const a = (i * 40 - 90) * Math.PI / 180; lamp('rank' + i, 47 + 9.6 * Math.cos(a), 118 + 9.6 * Math.sin(a), 'o', 'y', 1.6); }
const front = (g, d) => frontOf(targets, g, d);
front('mis', 3).forEach((p, i) => lamp('mis' + i, ...p, 'o', 'y', 1.3));
front('fuelT', 2.6).forEach((p, i) => lamp('fuelT' + i, ...p, 'o', 'g', 1.2));
front('hazL', 2.8).forEach((p, i) => lamp('hazL' + i, ...p, 'o', 'r', 1.2));
front('hazR', 2.8).forEach((p, i) => lamp('hazR' + i, ...p, 'o', 'r', 1.2));
front('dest', 2.4).forEach(p => lamp('dest', ...p, 'o', 'p', 1.2));
front('medal', 3).forEach((p, i) => lamp('medal' + i, ...p, 'o', 'w', 1.3));
front('mult', 1.9).forEach((p, i) => lamp('mult' + i, ...p, 'o', 'p', 1));
[['bFlags', 'b'], ['bJack', 'r'], ['bBonus', 'y'], ['bHold', 'g']].forEach(([id, c], i) => lamp(id, 40.6 + i * 2.9, 77.4 + i * .85, 'o', c, 1));
lamp('wormY', 23.6, 33.6, '^', 'y', 1.4, 60); lamp('wormR', 78, 104.4, '^', 'r', 1.5); lamp('wormG', 61.1, 38.9, '^', 'g', 1.4, 45);
lamp('kickL', 4.8, 152, '^', 'g', 1.9); lamp('kickR', 89.4, 152, '^', 'g', 1.9);
lamp('xL', 4.8, 135.5, 'o', 'r', 1.5); lamp('xR', 89.4, 135.5, 'o', 'r', 1.5);
lamp('retL', 17, 134.5, 'o', 'y', 1.4); lamp('retR', 80, 134.5, 'o', 'y', 1.4);
lamp('rfRamp', 35.4, 94.5, '^', 'r', 1.7); lamp('bonus', 5.3, 62, '^', 'y', 1.4);
lamp('again', 47, 157, 'o', 'o', 2); lamp('replay', 47, 151.5, 'o', 'g', 1.5);
// Missionspfeile
const G = (id, x, y, rot = 0) => lamp('go_' + id, x, y, '^', 'g', 1.8, rot);
G('ramp', 36, 99.5); G('mis', 31.5, 106, -90); G('hyper', 67, 82, 20); G('attack', 49.6, 49.4); G('launch', 13.9, 102.4);
G('black', 19, 50.6); G('warp', 30.8, 122, -45); G('flagL', 34.6, 104.8, -34); G('flagR', 74.5, 73, 25); G('worm', 70, 93); G('wormY', 21.2, 35, 60); G('wormR', 77.4, 108); G('wormG', 60.9, 42.7, 45);
G('in', 48, 19.8, 180); G('ll', 10.5, 84, 180); G('outL', 4.8, 131.6, 180); G('outR', 89.4, 131.6, 180);
G('boost', 44, 81.6, 15); G('medal', 67.4, 96, 78); G('mult', 34.4, 46.1, -35); G('hazL', 18, 57, -108); G('hazR', 65.2, 55, 75); G('fuelT', 74.6, 110, 90); G('fuel6', 31.6, 100.5, -34); G('bump4', 45.2, 49.4);
