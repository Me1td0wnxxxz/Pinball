// Heartbreak Hotel: symmetrischer Neon-Tisch mit Aufzug, zerbrochenem Herz, zwei Treppen, Portier und Gästen auf Zeit.
import { mir, bank, rail, lampKit, front, lower, dome, SKILL_Y } from '../kit.js';
import { fmt } from '../core.js';
import { Quest } from './quest.js';

const D = dome(50, 52, 48.5, 48, 180), mid = [47, 125], hotX = [25.5, 32.5, 39.5, 46.5, 53.5];
// Sockel der Räume mit der Mündung der Treppe; darüber liegt links der Tanzsaal, rechts der Pool. Hinein von oben, hinaus zur Mitte
const flank = [[9.3, 69], [31.6, 78], [34.4, 88.5], [33.5, 88.5], [31, 80], [23.4, 80], [20.4, 88.6], [11.5, 94], [9.3, 88]];
const room = [[[9.3, 69], [9.3, 53], [12, 49]], [[27, 51], [31.6, 58], [31.6, 65]]];
const still = (id, x, y, r) => ({ id, r, path: () => [x, y] });
const stairs = [[27, 85.5, 0], [27.2, 78, 5], [25, 70, 8], [19, 65, 9.5], [12, 66, 9.5], [7.5, 74, 9], [6.2, 90, 8.5], [7.5, 110, 7.5], [12, 126, 4], [13.4, 133, 0]];
const floorT = [[13.2, 62.5], [18.5, 69], [28.6, 72.4]], loveT = [[29, 109], [34, 121], [60, 121], [65, 109]];
export const T = {
  id: 'hotel', cycle: ['hot'], launch: D.launch, oneway: D.oneway, SKILL_Y, CHUTE_EXIT_Y: 116, exit: { x: 89.8, y: 116, vx: -75, vy: -20 },
  fade: (x, y) => y < 76, fadeEnd: 80,
  walls: [
    { pts: [[30, 183], [1.5, 167], ...D.outer, [98.5, 178]], outer: true }, { pts: [...D.inner, [92.8, 167], [64, 183]] }, ...lower.walls,
    ...[22, 29, 36, 43, 50, 57].map(x => ({ pts: [[x, 20], [x, 27]] })), { pts: [[1.5, 113], [5.6, 119]] }, ...room.flatMap(p => [{ pts: p }, { pts: mir(p) }]),
  ],
  // Einbahn-Tor: Der Startball prallt ab und fällt in die Bahnen, Schüsse über die linke Außenbahn kommen durch
  gates: [{ a: [21.6, 12.6], b: [22, 20] }],
  islands: [flank, mir(flank), [[47, 53], [54.5, 57], [54.5, 76], [51.8, 76], [51.8, 62], [42.2, 62], [42.2, 76], [39.5, 76], [39.5, 57]]],
  slings: lower.slings, flippers: lower.flippers, kickers: lower.kickers, flaps: lower.flaps, blocker: lower.blocker,
  bumpers: [{ id: 'disc1', x: 31, y: 38.5, r: 3.7, g: 'disc' }, { id: 'disc2', x: 47, y: 42.5, r: 3.7, g: 'disc' }, { id: 'disc3', x: 63, y: 38.5, r: 3.7, g: 'disc' }, { id: 'disc4', x: 21.5, y: 34.5, r: 3, g: 'disc' }, { id: 'disc5', x: 72.5, y: 34.5, r: 3, g: 'disc' }, { id: 'disc6', x: 36.5, y: 50, r: 2.8, g: 'disc' }, { id: 'disc7', x: 57.5, y: 50, r: 2.8, g: 'disc' },
    { id: 'tanz1', x: 17.5, y: 57, r: 2.6, g: 'tanz' }, { id: 'tanz2', x: 24.5, y: 66, r: 2.6, g: 'tanz' }, { id: 'tanz3', x: 69.5, y: 63, r: 2.6, g: 'tanz' }],
  targets: [
    ...bank(['hl1', 'hl2', 'hl3'], [11.5, 94], [20.2, 88.8], mid, 1.3, true, 'hl'), ...bank(['hr1', 'hr2', 'hr3'], [73.8, 88.8], [82.5, 94], mid, 1.3, true, 'hr'),
    ...bank(['key1', 'key2', 'key3'], [1.5, 99], [1.5, 112], mid, 1.2, false, 'key'), ...bank(['gast1', 'gast2', 'gast3'], [92.8, 99], [92.8, 112], mid, 1.2, false, 'gast'),
    ...bank(['bad1', 'bad2', 'bad3'], [84.7, 54], [84.7, 67], [70, 60], 1.2, false, 'bad'),
  ],
  rolls: [...lower.rolls, ...hotX.map((x, i) => ({ id: 'hot' + (i + 1), x, y: 23.5, r: 2.6 })), { id: 'orbit', x: 5.4, y: 58, r: 4 },
    ...floorT.map(([x, y], i) => ({ id: 'saal' + (i + 1), x, y, r: 2.5 })), ...loveT.map(([x, y], i) => ({ id: 'love' + (i + 1), x, y, r: 2.8 }))],
  // Der Aufzug fängt nur unten; die übrigen Etagen sind reine Ausgänge
  holes: [
    { id: 'lift', x: 47, y: 67, r: 3.2, out: [20, 75], swing: true, col: 0xffc857 }, { id: 'bar', x: 88.4, y: 58, r: 3.1, out: [-6, 90], col: 0x3fe0d0 },
    { id: 'et1', x: 15, y: 40, r: 2.4, out: [55, -15], col: 0xff5fa2, off: true }, { id: 'pool', x: 76.8, y: 67.6, r: 2.7, out: [-95, -90], col: 0x55b8ff }, { id: 'et2', x: 79, y: 40, r: 2.4, out: [-55, -15], col: 0xff5fa2, off: true }, { id: 'dach', x: 40, y: 11.5, r: 2.4, out: [0, 25], col: 0xffd23f, off: true },
  ],
  spinners: [{ id: 'door', x: 5.5, y: 78, hw: 3.6 }, { id: 'flurL', x: 35.5, y: 60.5, hw: 3.6 }, { id: 'flurR', x: 58.5, y: 60.5, hw: 3.6 }],
  // Zwei große Tischglocken stehen fest im Feld, zwischen den Schüssen auf Aufzug und Treppen
  movers: [{ id: 'porter', r: 2, path: t => [47 + 9 * Math.sin(t * 1.1), 85] }, still('bell1', 37.5, 96, 2.5), still('bell2', 56.5, 96, 2.5)],
  rails: [
    { id: 'treppe', tag: 'L', rail: rail(stairs, true), in: { x0: 22.6, x1: 32.2, y: 85.6, dir: -1 }, up: 2.4, down: .35, drag: .5, look: [3.2, .5] },
    { id: 'leiter', tag: 'R', rail: rail(stairs.map(([x, y, z]) => [94 - x, y, z]), true), in: { x0: 61.8, x1: 71.4, y: 85.6, dir: -1 }, up: 2.4, down: .35, drag: .5, look: [3.2, .5] },
  ],
};
const [lamps, lamp] = lampKit(); T.lamps = lamps; D.lamps(lamp); lower.lamps(lamp);
hotX.forEach((x, i) => lamp('hot' + i, x, 17, 'o', 'k', 1.5));
for (let i = 0; i < 5; i++) lamp('floor' + i, 47, 108 - i * 4.2, 'o', i === 4 ? 'y' : 'w', 1.35);
[['herzL', 40.8], ['herzR', 53.2]].forEach(([id, x]) => lamp(id, x, 118.5, 'o', 'r', 2.4)); for (let i = 0; i < 3; i++) lamp('herz' + i, 42.8 + i * 4.2, 128, 'o', 'k', 1.3);
for (let i = 0; i < 9; i++) lamp('rank' + i, 29 + i * 4.5, 140.5 - 3.2 * Math.cos((i - 4) * .36), 'o', 'y', 1.25);
for (let i = 0; i < 4; i++) lamp('mult' + i, 40.4 + i * 4.4, 146, 'o', 'p', 1.2);
for (const g of ['hl', 'hr', 'key', 'gast']) front(T.targets, g, 2.8).forEach((p, i) => lamp(g + i, ...p, 'o', { hl: 'r', hr: 'r', key: 'y', gast: 't' }[g], 1.2));
const G = (id, x, y, rot = 0) => lamp('go_' + id, x, y, '^', 'g', 1.9, rot);
floorT.forEach(([x, y], i) => lamp('saal' + i, x, y, 'o', ['k', 'y', 't'][i], 1.6)); loveT.forEach(([x, y], i) => lamp('love' + i, x, y, 'o', 'k', 1.9)); front(T.targets, 'bad', 3.6).forEach((p, i) => lamp('bad' + i, ...p, 'o', 'b', 1.2)); for (let i = 0; i < 3; i++) lamp('pool' + i, 66 + i * 3.1, 71.2 - i * 1.2, 'o', 'b', 1);
G('bell1', 37.5, 101.5); G('bell2', 56.5, 101.5); G('saal', 20.6, 48.3, 180); G('pool', 74.5, 49.5, 180); G('L', 27.5, 94); G('R', 66.5, 94); G('lift', 47, 80); G('bar', 88.4, 90); G('orbit', 5.5, 92); G('hl', 20.5, 97, -30); G('hr', 73.5, 97, 30); G('key', 9, 104, -90); G('gast', 85, 104, 90); G('disc', 39, 41.5); G('hot', 39.5, 31.5); G('porter', 47, 90.5);

const HL = ['hl1', 'hl2', 'hl3'], HR = ['hr1', 'hr2', 'hr3'], TANZ = ['saal1', 'saal2', 'saal3'], KEY = ['key1', 'key2', 'key3'];
export const ranks = ['Page', 'Zimmerservice', 'Portier', 'Barkraft', 'Concierge', 'Empfangschef', 'Hausdame', 'Direktion', 'Hotellegende'];
export const missions = [
  { name: 'Flitterwochen', pts: 250e3, time: 60, lost: 'Das Paar ist abgereist', steps: [{ t: 'Rosen aufs Zimmer: noch {n} Herzziele', on: [...HL, ...HR], n: 3, go: ['hl', 'hr'] }] },
  { name: 'Weckruf', pts: 300e3, time: 60, lost: 'Der Gast hat verschlafen', steps: [{ t: 'Weck den Gast: noch {n}× eine Treppe hinauf', on: ['L', 'R'], n: 2, go: ['L', 'R'] }] },
  { name: 'Zimmerservice', pts: 400e3, time: 75, lost: 'Das Essen ist kalt', steps: [{ t: 'Bestellung an der Bar rechts abholen', on: ['bar'], go: ['bar'] }, { t: 'Mit dem Aufzug nach oben bringen', on: ['lift'], go: ['lift'] }] },
  { name: 'Schlüssel verloren', pts: 400e3, time: 60, lost: 'Der Gast schläft im Flur', steps: [{ t: 'Alle drei Schlüsselziele links treffen: noch {n}', on: KEY, all: true, go: ['key'] }] },
  { name: 'Rockstar in Suite 9', pts: 500e3, time: 75, lost: 'Die Band ist weitergezogen', steps: [{ t: 'Dreh auf: noch {n} Plattenbumper', on: ['disc1', 'disc2', 'disc3', 'disc4', 'disc5', 'disc6', 'disc7'], n: 15, go: ['hot', 'orbit'] }, { t: 'Zugabe an der Bar!', on: ['bar'], go: ['bar'] }] },
  { name: 'Umzug in die Suite', pts: 600e3, time: 80, lost: 'Die Koffer stehen noch unten', steps: [{ t: 'Koffer über beide Treppen tragen: noch {n}', on: ['L', 'R'], all: true, go: ['L', 'R'] }] },
  { name: 'Nachtschwärmer', pts: 600e3, time: 75, lost: 'Die Nacht ist vorbei', steps: [{ t: 'Drehtür in Schwung bringen: noch {n}', on: ['spin'], n: 60, go: ['orbit'] }, { t: 'Am Nachtportier vorbei: triff ihn', on: ['porter'], go: ['porter'] }] },
  { name: 'Die Hochzeit', pts: 800e3, time: 90, lost: 'Die Hochzeit ist geplatzt', steps: [{ t: 'Eine Herzhälfte füllen', on: ['halfL', 'halfR'], go: ['hl', 'hr'] }, { t: 'Zur Trauung in den Aufzug', on: ['lift'], go: ['lift'] }] },
  { name: 'Tanzmarathon', pts: 600e3, time: 90, lost: 'Die Kapelle packt ein', steps: [{ t: 'Im Tanzsaal links alle Tanzfelder: noch {n}', on: TANZ, all: true, go: ['saal', 'L'] }] },
  { name: 'Poolparty', pts: 700e3, time: 90, lost: 'Das Wasser ist abgelassen', steps: [{ t: 'Kopfsprung in den Pool rechts', on: ['pool'], go: ['pool'] }, { t: 'Abtrocknen: noch {n} Handtuchziele oder Glocken', on: ['bad1', 'bad2', 'bad3', 'bell'], n: 2, go: ['bell1', 'bell2', 'pool'] }] },
  { name: 'Der letzte Gast', pts: 2e6, time: 120, lost: 'Der letzte Gast ist fort', steps: [{ t: 'Letzte Runde an der Bar', on: ['bar'], go: ['bar'] }, { t: 'Beide Treppen: noch {n}', on: ['L', 'R'], all: true, go: ['L', 'R'] }, { t: 'Und jetzt hinauf aufs Dach', on: ['lift'], go: ['lift'] }] },
];
const FLOOR = ['Erdgeschoss', '1. Etage', '2. Etage', '3. Etage', 'Dachterrasse'];

export class Game extends Quest {
  constructor(ui) { super(ui, T, { missions, ranks, ready: 'Klingel zweimal: Triff die goldenen Glocken' }); }
  // Spieler: a = Etage des Aufzugs, b = geheilte Herzen
  fresh() { return { tip: 2500, hits: 0, disc: 0, half: { L: false, R: false }, combo: 0, comboT: 0, last: '', dive: 0 }; }
  bumpLevel() { return this.s.disc; }
  ev(e, d) {
    const s = this.s, w = this.w, p = this.p, U = this.ui;
    if (e === 'bumper' && d.startsWith('tanz')) { this.add(this.t < (s.fever || 0) ? 4000 : 1000); U.sound('bump', 2); U.vib(8); U.spark(d); s.hits++; }
    else if (e === 'bumper') {
      this.add([500, 1000, 2000, 4000][s.disc]); U.sound('bump', s.disc); U.vib(10); U.spark(d); if (++s.hits % 25 === 0 && s.disc < 3) { s.disc++; this.info('Neue Platte: Bumper zählen doppelt'); U.sound('step'); } this.progress(d);
    } else if (e === 'mover' && d !== 'porter') { U.spark(d); U.vib(12); this.add(2000); this.ring(); this.progress('bell'); }
    else if (e === 'mover') {
      this.info(`Trinkgeld: ${fmt(this.special(s.tip))}`); s.tip = Math.min(20000, s.tip * 2); U.sound('bell'); U.spark('porter'); this.progress('porter');
    } else if (e === 'flag') { U.sound('flag'); } else if (e === 'spin') { this.add(d === 'door' ? 250 : 400); U.sound('spin'); if (d === 'door') this.progress('spin'); }
    else if (e === 'rampIn') U.sound('rampIn');
    else if (e === 'ramp') {
      // Im Wechsel über beide Treppen steigt der Wert
      const chain = this.t < s.comboT && s.last !== d; s.combo = chain ? Math.min(5, s.combo + 1) : 1; s.comboT = this.t + 9; s.last = d; U.sound('ramp');
      if (s.mb) this.payJackpot('Herzklopfen'); else { const v = this.add(7500 * s.combo); if (s.combo > 1) this.info(`Treppen-Kombi ×${s.combo}: ${fmt(v)}`); } this.progress(d);
    } else if (e === 'roll') this.roll(d);
    else if (e === 'target') this.target(d); else if (e === 'hole') this.hole(d);
    else if (e === 'eject') { U.sound(d === 'dach' ? 'kick' : 'eject'); if (d === 'bar') this.holdFlaps(6, 'R'); if (d === 'pool') U.sound('splash'); }
  }
  roll(id) {
    const U = this.ui; if (id === 'orbit') { this.add(2500); U.sound('roll', 2); return this.progress('orbit'); }
    if (id.startsWith('saal')) { this.add(2500); U.sound('roll', +id.slice(-1) + 2); const all = this.lane('saal', +id.slice(-1) - 1, 3); this.progress(id); if (all) { this.s.fever = this.t + 30; this.big(`Tanzfieber! ${fmt(this.add(40000))}`); U.sound('extra'); } return; }
    if (id.startsWith('love')) { this.add(1000); U.sound('roll', +id.slice(-1)); if (this.lane('love', +id.slice(-1) - 1, 4)) { this.p.jackpot = Math.min(5e6, this.p.jackpot + 50000); this.info(`L-O-V-E: Jackpot steigt auf ${fmt(this.p.jackpot)}`, 3); U.sound('heart'); } return; }
    const i = +id.slice(-1) - 1; this.add(1500); U.sound('roll', i + 1);
    if (this.lane('hot', i, 5)) { this.multUp(); this.info(`H-O-T-E-L komplett: ${fmt(this.add(25000))}`); this.progress('hotel'); }
  }
  target(id) {
    const s = this.s, U = this.ui, g = id.replace(/\d$/, ''); U.spark(id); U.vib(6); this.progress(id);
    if (g === 'hl' || g === 'hr') {
      const k = g === 'hl' ? 'L' : 'R', W = this.w.targets; this.add(2000); U.sound('drop'); this.set(g + (+id.slice(-1) - 1), 1);
      if (!(g === 'hl' ? HL : HR).every(i => !W[i].on)) return;
      s.half[k] = true; this.add(15000); U.sound('step'); this.progress('half' + k);
      if (s.half.L && s.half.R) return this.heal(); this.info('Eine Herzhälfte leuchtet, die andere fehlt');
      // Wer auf die zweite Hälfte wartet, soll in Aufträgen trotzdem Ziele finden
      this.after(12, () => { if (s === this.s && !(s.half.L && s.half.R)) (k === 'L' ? HL : HR).forEach(i => W[i].on = true); });
    } else if (g === 'key') {
      this.add(1500); U.sound('target'); if (this.fill('key', 3)) this.room13();
    } else if (g === 'bad') { this.add(2000); U.sound('target'); if (this.fill('bad', 3)) { this.holdFlaps(20); this.info(`Frische Handtücher: Klappen zu, ${fmt(this.add(15000))}`); } }
    else { this.add(1500); this.ring(); }
  }
  // Zweimal klingeln, egal an welcher Glocke, und der nächste Gast checkt ein
  ring() { this.ui.sound('bell'); if (this.M) return; if (this.fill('gast', 2)) this.accept(); else this.info('Noch einmal klingeln!'); }
  heal() {
    const s = this.s, p = this.p; p.b++; s.half = { L: false, R: false }; this.special(50000);
    this.after(1, () => { if (s === this.s) { [...HL, ...HR].forEach(i => this.w.targets[i].on = true); for (let i = 0; i < 3; i++) { this.set('hl' + i, 0); this.set('hr' + i, 0); } } });
    if (p.b % 3 === 0) this.extraBall(); this.ui.sound('heart'); 
    // Das erste Herz startet das Mehrkugel-Spiel sofort, danach jedes zweite
    if (!s.mb && p.b % 2) this.multiball(p.b > 1 ? 2 : 1, 'Herz geheilt! Herzklopfen!', [[40, 11.5, 0, 25], [79, 40, -55, -15]]); else this.big('Herz geheilt!');
  }
  // Zimmer 13: eine Überraschung
  room13() {
    const U = this.ui, k = Math.floor(Math.random() * 5); U.sound('warp');
    if (k === 0) { this.w.kick.kickL = this.w.kick.kickR = true; this.holdFlaps(25); this.info('Zimmer 13: Beide Klappen zu!', 4); }
    else if (k === 1) { this.s.block = this.t + 40; this.w.block = true; this.info('Zimmer 13: Abfluss gesperrt!', 4); }
    else if (k === 2) this.multUp(); else if (k === 3) { this.info('Zimmer 13 ist bewohnt …', 4); this.setReplay(); } else this.big(`Zimmer 13: ${fmt(this.special(130000))}`);
  }
  hole(id) {
    const p = this.p, U = this.ui, s = this.s; U.vib(20);
    if (id === 'bar') { const v = this.special(Math.min(200000, 10000 + s.hits * 1000)); s.hits = 0; this.info(`Jukebox kassiert: ${fmt(v)}`); U.sound('hyper'); this.progress('bar'); return this.move('bar', 'bar', 1.1); }
    if (id === 'pool') { s.dive = Math.min(3, s.dive + 1); U.sound('splash'); if (s.dive === 3) { s.dive = 0; this.payJackpot('Dreifacher Salto'); } else this.info(`Kopfsprung: ${fmt(this.add(10000 * s.dive))}`); this.progress('pool'); return this.move('pool', 'pool', 1); }
    p.a = p.a % 4 + 1; const f = p.a; U.sound('hyper'); let out = ['', 'et1', 'et2', 'lift', 'dach'][f];
    if (f === 1) this.info(`1. Etage: ${fmt(this.add(10000))}`); else if (f === 2) { this.add(20000); this.multUp(); this.info('2. Etage, Minibar: Multiplikator'); }
    else if (f === 3) { this.add(30000); s.save = this.t + 25; this.info('3. Etage, Suite: 20 s Ballrettung'); } else this.payJackpot('Dachterrasse');
    this.progress('lift'); this.move('lift', out, 1.5);
  }
  hints() { return [...this.M ? [] : ['gast', 'bell1', 'bell2'], ...this.s.mb ? ['L', 'R'] : []]; }
  beat(t, st) { const p = this.p, s = this.s, h = s.mb && Math.floor(t * 4) % 2; for (let i = 0; i < 5; i++) st('floor' + i, i === p.a % 5); for (let i = 0; i < 3; i++) st('pool' + i, i < s.dive); st('herzL', s.half.L || h); st('herzR', s.half.R || h); for (let i = 0; i < 3; i++) st('herz' + i, i < p.b % 3); }
}
export const floorName = i => FLOOR[i];
