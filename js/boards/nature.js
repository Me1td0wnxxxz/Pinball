// Wilde Natur: Fluss mit echter Strömung, vier Jahreszeiten mit eigener Physik, wachsender Baum, Foto-Safari und Bienenschwarm.
import { bank, rail, lampKit, front, lower, dome, SKILL_Y } from '../kit.js';
import { fmt } from '../core.js';
import { Quest } from './quest.js';

const D = dome(55, 52, 43.5, 48.5, 236), mid = [47, 125], bloomX = [36.5, 43.5, 50.5];
export const river = [[8, 35], [22, 42], [36, 51], [52, 55], [68, 61], [77, 72], [79, 88], [79, 104]];
export const T = {
  id: 'nature', cycle: ['bloom'], launch: D.launch, oneway: D.oneway, SKILL_Y, CHUTE_EXIT_Y: 116, exit: { x: 89.8, y: 116, vx: -75, vy: -20 },
  fade: (x, y) => y < 66, fadeEnd: 80,
  walls: [
    { pts: [[30, 183], [1.5, 167], [1.5, 42], [5, 29], [13, 18.5], ...D.outer, [98.5, 178]], outer: true }, { pts: [...D.inner, [92.8, 167], [64, 183]] }, ...lower.walls,
    ...[33, 40, 47, 54].map(x => ({ pts: [[x, 17.5], [x, 23.5]] })), { pts: [[1.5, 112], [5.6, 119]] },
  ],
  islands: [
    // Waldhang mit der Mündung des Adlerflugs
    [[9.5, 46], [14, 44], [26, 52], [34, 63], [34.2, 83], [33.4, 83], [33.4, 73], [26.8, 73], [26.8, 81], [10, 93], [9.5, 88]],
    // Baum mit Eulenhöhle
    [[47, 62], [54, 65], [55.5, 72], [53.5, 80], [51, 80], [51, 71.5], [43, 71.5], [43, 80], [41.2, 80], [40.8, 67]],
    // linkes Ufer der Mündung mit den Tieren
    [[65.5, 68], [70.5, 74], [73, 84], [73, 96], [72, 96], [62.6, 77]],
    // rechtes Ufer und Bärenhöhle
    [[78, 58], [92.8, 50], [92.8, 74], [85.6, 74], [85.6, 98], [84.8, 98], [84, 80], [81.5, 68]],
  ],
  slings: lower.slings, flippers: lower.flippers, kickers: lower.kickers, flaps: lower.flaps, blocker: lower.blocker,
  bumpers: [{ id: 'pilz1', x: 40, y: 34, r: 3.3, g: 'pilz' }, { id: 'pilz2', x: 54, y: 31, r: 3.3, g: 'pilz' }, { id: 'pilz3', x: 68, y: 33, r: 3.3, g: 'pilz' }, { id: 'pilz4', x: 59, y: 43, r: 4, g: 'hive' }],
  targets: [...bank(['wald1', 'wald2', 'wald3', 'wald4'], [10, 93], [26.6, 81.2], mid, 1.3, true, 'wald'), ...bank(['tier1', 'tier2', 'tier3'], [62.6, 77], [72, 96], mid, 1.2, false, 'tier')],
  rolls: [...lower.rolls, ...bloomX.map((x, i) => ({ id: 'bloom' + (i + 1), x, y: 20.5, r: 2.6 })), { id: 'path', x: 5.4, y: 56, r: 4 }, { id: 'lachs', x: 74.5, y: 68, r: 6 }],
  holes: [{ id: 'owl', x: 47, y: 75.6, r: 3, out: [0, 70], col: 0xffc857 }, { id: 'den', x: 89.2, y: 79, r: 3, out: [-5, 85], col: 0xd9874a }],
  spinners: [{ id: 'sun', x: 5.5, y: 74, hw: 3.6 }],
  movers: [{ id: 'biber', r: 1.9, path: t => [77.5 + 5 * Math.sin(t * .9), 108 + 1.2 * Math.sin(t * 1.8)] }],
  rails: [{ id: 'adler', tag: 'adler', rail: rail([[30.1, 80.4, 0], [30, 72, 5], [33, 62, 9], [39, 50, 12], [35, 41, 13], [22, 39, 13], [11, 46, 12], [6.5, 62, 11], [5.8, 82, 9.5], [7, 106, 7.5], [12, 126, 4], [13.4, 133, 0]], true), in: { x0: 27.2, x1: 33, y: 80.6, dir: -1 }, up: 1.15, down: .3, drag: .45, look: [2.6, .5] }],
  currents: river.slice(1).map(([x, y], i) => ({ x: river[i][0], y: river[i][1], dx: x - river[i][0], dy: y - river[i][1], hw: 5.5, f: 130 })),
};
const [lamps, lamp] = lampKit(); T.lamps = lamps; D.lamps(lamp); lower.lamps(lamp);
bloomX.forEach((x, i) => lamp('bloom' + i, x, 14.6, 'o', 'k', 1.5));
for (const g of ['wald', 'tier']) front(T.targets, g, 2.8).forEach((p, i) => lamp(g + i, ...p, 'o', g === 'wald' ? 'g' : 'o', 1.25));
['g', 'y', 'o', 'b'].forEach((c, i) => { const a = (i * 90 - 90) * Math.PI / 180; lamp('season' + i, 47 + 9.5 * Math.cos(a), 116 + 9.5 * Math.sin(a), 'o', c, 2.3); });
for (let i = 0; i < 8; i++) { const a = (i * 45 - 67.5) * Math.PI / 180; lamp('foto' + i, 47 + 15.6 * Math.cos(a), 116 + 15.6 * Math.sin(a), 'o', 'w', 1.35); }
for (let i = 0; i < 9; i++) lamp('rank' + i, 29 + i * 4.5, 140.5 - 3.2 * Math.cos((i - 4) * .36), 'o', 'y', 1.25);
for (let i = 0; i < 4; i++) lamp('mult' + i, 40.4 + i * 4.4, 146, 'o', 'p', 1.2);
const A = (id, x, y, rot = 0) => { lamp('go_' + id, x, y, '^', 'g', 1.9, rot); lamp('cam_' + id, x, y + 4.6, 'o', 'w', 1.3); };
A('adler', 30, 88); A('owl', 47, 86); A('den', 89.2, 92); A('lachs', 78.6, 96); A('biber', 71.5, 106, 80); A('tier1', 58.5, 83, 65); A('tier2', 61.5, 90, 65); A('tier3', 65.5, 97, 65);
const Go = (id, x, y, rot = 0) => lamp('go_' + id, x, y, '^', 'g', 1.9, rot); Go('wald', 21.5, 92.5, -35); Go('path', 5.5, 92); Go('pilz', 49, 39, 60); Go('bloom', 43.5, 28);

const WALD = ['wald1', 'wald2', 'wald3', 'wald4'], PILZ = ['pilz1', 'pilz2', 'pilz3', 'pilz4'];
// Foto-Safari: Ort der Aufnahme und Tier
export const animals = [['adler', 'Adler'], ['owl', 'Eule'], ['den', 'Bär'], ['lachs', 'Lachs'], ['biber', 'Biber'], ['tier1', 'Fuchs'], ['tier2', 'Hirsch'], ['tier3', 'Hase']];
export const seasons = ['Frühling', 'Sommer', 'Herbst', 'Winter'];
export const ranks = ['Spaziergang', 'Pfadfinder', 'Spurenleser', 'Vogelkunde', 'Waldläufer', 'Wildhut', 'Ranger', 'Oberranger', 'Hüter der Wildnis'];
export const missions = [
  { name: 'Aufforsten', pts: 250e3, time: 60, lost: 'Die Setzlinge sind vertrocknet', steps: [{ t: 'Bäume pflanzen: noch {n} Waldziele', on: WALD, n: 3, go: ['wald'] }] },
  { name: 'Adlerflug', pts: 300e3, time: 60, lost: 'Der Adler ist fort', steps: [{ t: 'Flieg mit dem Adler: noch {n}× über die Rampe', on: ['adler'], n: 2, go: ['adler'] }] },
  { name: 'Lachswanderung', pts: 400e3, time: 70, lost: 'Die Lachse sind vorbeigezogen', steps: [{ t: 'Rechts den Fluss hinauf: noch {n}×', on: ['lachs'], n: 2, go: ['lachs'] }] },
  { name: 'Honigdieb', pts: 500e3, time: 80, lost: 'Der Honig ist weg', steps: [{ t: 'Honig sammeln: noch {n} Pilze oder Bienenstock', on: PILZ, n: 12, go: ['pilz', 'path'] }, { t: 'Bring ihn dem Bären in die Höhle rechts', on: ['den'], go: ['den'] }] },
  { name: 'Biberburg', pts: 500e3, time: 70, lost: 'Der Damm ist gebrochen', steps: [{ t: 'Hilf dem Biber beim Bauen: noch {n}× berühren', on: ['biber'], n: 2, go: ['biber'] }] },
  { name: 'Fährtensuche', pts: 600e3, time: 80, lost: 'Die Spur ist kalt', steps: [{ t: 'Fuchs, Hirsch und Hase finden: noch {n}', on: ['tier1', 'tier2', 'tier3'], all: true, go: ['tier1', 'tier2', 'tier3'] }] },
  { name: 'Waldbrand!', pts: 800e3, time: 50, lost: 'Der Regen hat das Feuer gelöscht', steps: [{ t: 'Wasser holen: den Fluss hinauf', on: ['lachs'], go: ['lachs'] }, { t: 'Löschen: noch {n} Waldziele', on: WALD, n: 2, go: ['wald'] }] },
  { name: 'Vogelzug', pts: 700e3, time: 75, lost: 'Die Vögel sind im Süden', steps: [{ t: 'Sonnenrad drehen: noch {n}', on: ['spin'], n: 15, go: ['path'] }, { t: 'Mit dem Adler nach Süden', on: ['adler'], go: ['adler'] }] },
  { name: 'Das große Gleichgewicht', pts: 2e6, time: 120, lost: 'Die Natur braucht mehr Zeit', steps: [{ t: 'Luft, Wasser, Erde: Adler, Fluss und Bärenhöhle, noch {n}', on: ['adler', 'lachs', 'den'], all: true, go: ['adler', 'lachs', 'den'] }, { t: 'Berichte es der Eule', on: ['owl'], go: ['owl'] }] },
];
const YEAR = 80, HIVE = 15, TREE = 6;

export class Game extends Quest {
  constructor(ui) { super(ui, T, { missions, ranks, ready: 'Triff die Eule im Baum: Sie hat einen Auftrag' }); }
  // Spieler: a = Jahreszeit, b = Größe des Baums, c = Fotoalbum (ein Bit je Tier)
  fresh() { return { year: 0, hive: 0, cam: -1, camT: 0, gust: 0, gustT: 0, waldN: 0 }; }
  onDeploy(again) { super.onDeploy(again); this.weather(); }
  get season() { return this.p ? this.p.a % 4 : 0; }
  get growth() { return this.p ? Math.min(1, this.p.b / TREE) : 0; }
  get meterName() { return this.M ? 'Zeit' : seasons[this.season]; }
  get meter() { return this.M ? super.meter : Math.min(1, this.s.year / YEAR); }
  bumpLevel(g) { return g === 'hive' ? Math.min(3, Math.floor(this.s.hive / HIVE * 4)) : [1, 2, 3, 0][this.season]; }
  // Jede Jahreszeit spielt sich anders
  weather() { const w = this.w, k = this.season; w.flow = k === 3 ? 0 : k === 0 ? 1.25 : 1; w.g = k === 3 ? .82 : 1; w.wind = 0; this.s.gust = 0; this.s.gustT = this.t + 6; }
  turn() {
    const p = this.p; p.a = (p.a + 1) % 4; this.s.year = 0; this.weather(); const v = this.add(25000); this.ui.sound(['fuel', 'step', 'wind', 'warp'][p.a]);
    this.info(['Frühling: Der Baum wächst doppelt', 'Sommer: Pilze und Bienen zählen doppelt', 'Herbst: Achtung, Windböen!', 'Winter: Der Fluss ist zugefroren'][p.a], 4); if (p.a === 0) { this.big(`Ein Jahr überstanden: ${fmt(this.special(150000))}`); } return v;
  }
  onTilt() { this.w.g = 1; }
  ev(e, d) {
    const s = this.s, U = this.ui, k = this.season;
    if (e === 'bumper') {
      this.add((d === 'pilz4' ? 1500 : 750) * (k === 1 ? 2 : 1)); U.sound('bump', d === 'pilz4' ? 3 : 1); U.vib(10); U.spark(d);
      if (s.mb) { if (d === 'pilz4') this.info(`Honig-Jackpot: ${fmt(this.special(25000))}`); } else { s.hive += (d === 'pilz4' ? 2 : 1) * (k === 1 ? 2 : 1); if (s.hive >= HIVE) { s.hive = 0; U.sound('bee'); this.multiball(2, 'Bienenschwarm!', [[59, 49.5, -30, 40], [68, 39, 30, 30]]); } }
      this.progress(d);
    } else if (e === 'mover') { this.add(5000); U.sound('splash'); U.spark('biber'); this.shot('biber'); }
    else if (e === 'flag') U.sound('flag'); else if (e === 'spin') { this.add(1000); s.year += 2.5; U.sound('spin'); this.progress('spin'); }
    else if (e === 'rampIn') U.sound('rampIn');
    else if (e === 'ramp') { U.sound('bird'); if (s.mb) this.payJackpot('Schwarm-Jackpot'); else this.add(10000); this.shot('adler'); }
    else if (e === 'roll') this.roll(d); else if (e === 'target') this.target(d); else if (e === 'hole') this.hole(d);
    else if (e === 'eject') { U.sound('eject'); if (d === 'den') this.flapHold.R = Math.max(this.flapHold.R, this.t + 4); }
  }
  // Ein Ort wurde getroffen: Auftrag und Fotosafari
  shot(id) {
    this.progress(id); const s = this.s, p = this.p, i = animals.findIndex(a => a[0] === id); if (i !== s.cam || i < 0) return;
    p.c |= 1 << i; const n = [...Array(8).keys()].filter(k => p.c >> k & 1).length, v = this.add(15000 * n * (this.season === 3 ? 2 : 1)); this.ui.sound('photo'); this.info(`Foto: ${animals[i][1]}! ${fmt(v)}`, 3); s.cam = -1; s.camT = this.t + 3;
    if (n === 8) { p.c = 0; this.big(`Fotoalbum voll: ${fmt(this.special(1e6))}`); this.extraBall(); }
  }
  roll(id) {
    const U = this.ui, b = this.w.ball;
    if (id === 'path') { this.add(2500); U.sound('roll', 2); return this.progress('path'); }
    // Nur flussaufwärts zählt es
    if (id === 'lachs') { if (b && b.vy < -20) { this.info(`Flussaufwärts: ${fmt(this.add(12500))}`); U.sound('splash'); this.shot('lachs'); } return; }
    const i = +id.slice(-1) - 1; this.add(1500); U.sound('roll', i + 1); if (this.lane('bloom', i, 3)) { this.multUp(); this.add(10000); }
  }
  target(id) {
    const s = this.s, U = this.ui, g = id.replace(/\d$/, ''), W = this.w.targets; U.spark(id); U.vib(6);
    if (g === 'tier') { this.add(3000); U.sound('target'); this.flash('tier' + (+id.slice(-1) - 1), 1); return this.shot(id); }
    this.add(2000); U.sound('drop'); this.set('wald' + (+id.slice(-1) - 1), 1); this.progress(id); if (!WALD.every(i => !W[i].on)) return;
    this.after(.8, () => { if (s === this.s) WALD.forEach((i, k) => { W[i].on = true; this.set('wald' + k, 0); }); }); this.grow(this.season === 0 ? 2 : 1);
  }
  grow(n) {
    const p = this.p; p.b += n; this.add(20000); this.flapHold.L = this.t + 25; this.w.kick.kickL = true; this.ui.sound('fuel');
    if (p.b < TREE) return this.info(`Der Baum wächst: ${p.b} von ${TREE}`); p.b = 0; this.big(`Mammutbaum! ${fmt(this.special(500000))}`); this.extraBall();
  }
  hole(id) {
    const U = this.ui; U.vib(20);
    if (id === 'owl') { U.sound('owl'); this.add(5000); const had = this.M; this.shot('owl'); if (!had && !this.M) this.accept(); return this.move('owl', 'owl', 1.2); }
    U.sound('hyper'); if (this.s.mb) this.payJackpot('Bären-Jackpot'); else this.info(`Bärenhöhle: ${fmt(this.add(10000))}`); this.shot('den'); this.move('den', 'den', 1);
  }
  hints() { return [...this.M ? [] : ['owl'], ...this.s.mb ? ['adler', 'den'] : []]; }
  beat(t, st) {
    const s = this.s, p = this.p, k = this.season, live = this.launched && this.w.ball;
    if (live) { s.year += .016; if (s.year >= YEAR) this.turn(); } else { s.gustT += .016; s.camT += .016; }
    if (k === 2 && live && t > s.gustT) { if (s.gust) { s.gust = 0; s.gustT = t + 5 + Math.random() * 5; } else { s.gust = Math.random() < .5 ? -1 : 1; s.gustT = t + 1.8; this.info(s.gust < 0 ? '← Windböe' : 'Windböe →', 1.6); this.ui.sound('wind'); } this.w.wind = s.gust * 70; }
    // Das gesuchte Tier wechselt alle 25 s; bevorzugt eins, das im Album fehlt
    if (live && t > s.camT) { const o = [...Array(8).keys()].filter(i => !(p.c >> i & 1) && i !== s.cam); s.cam = o.length ? o[Math.floor(Math.random() * o.length)] : s.cam; s.camT = t + 25; }
    animals.forEach(([id], i) => { st('cam_' + id, i === s.cam ? 2 : 0); st('foto' + i, p.c >> i & 1 ? 1 : i === s.cam ? 2 : 0); }); for (let i = 0; i < 4; i++) st('season' + i, i === k);
  }
}
