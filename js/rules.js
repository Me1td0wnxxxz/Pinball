// Spielregeln. Kein DOM, kein Rendering – läuft auch in Node (siehe tests/).
import { World, DT } from './physics.js';
import { lamps } from './table.js';

export const RANKS = ['Kadett', 'Fähnrich', 'Leutnant', 'Captain', 'Lt. Commander', 'Commander', 'Commodore', 'Admiral', 'Flottenadmiral'];
const MULT = [1, 2, 3, 5, 10];
const FUEL_SEC = 11; // Sekunden je Tankstufe
export const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');

const BUMP = ['bump1', 'bump2', 'bump3', 'bump4'], IN = ['in1', 'in2', 'in3'], LL = ['ll1', 'll2', 'll3'];
const g3 = p => [p + '1', p + '2', p + '3'];
const DROP = [...g3('boost'), ...g3('medal'), ...g3('mult')];
const SPOT = [...g3('fuelT'), ...g3('mis'), ...g3('hazL'), ...g3('hazR'), 'dest'];
const ORB = ['orb1', 'orb2', 'orb3', 'orb4'];
const LANES = [...IN, ...LL, ...ORB, 'outL', 'outR', 'retL', 'retR', 'bonus'];
const FLAGS = ['flagL!', 'flagR!'], WORM = ['wormY', 'wormR', 'wormG'];

// Schritt: t Text ({n} = Restzähler), on Ereignisse, n Anzahl, go Pfeile, all: jedes Ereignis einzeln nötig
export const MISSIONS = {
  practice: { name: 'Zielübung', pts: 500e3, prog: 6, steps: [{ t: 'Angriffs-Bumper treffen: noch {n}', on: BUMP, n: 8, go: ['attack'] }] },
  launch: { name: 'Starttraining', pts: 500e3, prog: 6, steps: [{ t: 'Startrampe hinauf: noch {n}×', on: ['ramp'], n: 3, go: ['ramp'] }] },
  reentry: { name: 'Wiedereintritt', pts: 500e3, prog: 6, steps: [{ t: 'Durch die Eintrittsbahnen: noch {n}×', on: IN, n: 3, go: ['in'] }] },
  science: { name: 'Wissenschaft', pts: 750e3, prog: 9, steps: [{ t: 'Fallziele abräumen: noch {n}', on: DROP, n: 9, go: ['boost', 'medal', 'mult'] }] },
  comet: { name: 'Irrläufer-Komet', pts: 1e6, prog: 8, steps: [{ t: 'Alle 3 Gefahrenziele rechts treffen', on: g3('hazR'), all: true, go: ['hazR'] }, { t: 'Jetzt in den Hyperraum!', on: ['hyper'], n: 1, go: ['hyper'] }] },
  blackhole: { name: 'Schwarzes Loch', pts: 1e6, prog: 8, steps: [{ t: 'Start-Bumper aufrüsten: alle 3 Startbahnen', on: ['upLaunch'], n: 1, go: ['ll'] }, { t: 'Ins schwarze Loch fliegen!', on: ['black'], n: 1, go: ['black'] }] },
  radiation: { name: 'Weltraumstrahlung', pts: 1e6, prog: 8, steps: [{ t: 'Alle 3 Gefahrenziele links treffen', on: g3('hazL'), all: true, go: ['hazL'] }, { t: 'Durch ein beliebiges Wurmloch!', on: WORM, n: 1, go: ['wormY', 'wormR', 'wormG'] }] },
  bughunt: { name: 'Käferjagd', pts: 750e3, prog: 7, steps: [{ t: 'Beliebige Ziele treffen: noch {n}', on: [...DROP, ...SPOT], n: 15, go: ['boost', 'medal', 'mult', 'mis', 'hazL', 'hazR'] }] },
  alien: { name: 'Alien-Bedrohung', pts: 750e3, prog: 7, steps: [{ t: 'Angriffs-Bumper aufrüsten: alle 3 Eintrittsbahnen', on: ['upAttack'], n: 1, go: ['in'] }, { t: 'Angriffs-Bumper treffen: noch {n}', on: BUMP, n: 8, go: ['attack'] }] },
  rescue: { name: 'Rettungsmission', pts: 750e3, prog: 7, steps: [{ t: 'Flaggen hissen: Booster-Ziele abräumen', on: ['flagsUp'], n: 1, go: ['boost'] }, { t: 'In den Hyperraum zur Rettung!', on: ['hyper'], n: 1, go: ['hyper'] }] },
  satellite: { name: 'Satellit bergen', pts: 1.25e6, prog: 9, steps: [{ t: 'Äußeren Bumper treffen: noch {n}×', on: ['bump4'], n: 3, go: ['bump4'] }] },
  recon: { name: 'Aufklärung', pts: 1.25e6, prog: 9, steps: [{ t: 'Beliebige Bahnen durchfliegen: noch {n}', on: LANES, n: 15, go: ['in', 'll', 'ramp'] }] },
  doomsday: { name: 'Weltvernichter', pts: 1.25e6, prog: 9, steps: [{ t: 'Durch die Außenbahnen: noch {n}×', on: ['outL', 'outR'], n: 3, go: ['outL', 'outR'] }] },
  plague: { name: 'Kosmische Seuche', pts: 1.75e6, prog: 11, steps: [{ t: 'Flaggen drehen: noch {n} Umdrehungen', on: ['spin'], n: 75, go: ['flagL', 'flagR'] }, { t: 'Über den Raumkrümmer rollen!', on: ['warp'], n: 1, go: ['warp'] }] },
  secret: { name: 'Geheimmission', pts: 1.5e6, prog: 10, steps: [{ t: 'Gelbes Wurmloch', on: ['wormY'], n: 1, go: ['wormY'] }, { t: 'Rotes Wurmloch', on: ['wormR'], n: 1, go: ['wormR'] }, { t: 'Grünes Wurmloch', on: ['wormG'], n: 1, go: ['wormG'] }] },
  timewarp: { name: 'Zeitsprung', pts: 2e6, prog: 12, steps: [{ t: 'Banden treffen: noch {n}', on: ['rebound'], n: 25, go: [] }, { t: 'Rampe = Zukunft (Rang hoch) · Hyperraum = Vergangenheit', on: ['ramp', 'hyper'], n: 1, go: ['ramp', 'hyper'] }] },
  maelstrom: { name: 'Mahlstrom', pts: 5e6, prog: 18, steps: [
    { t: 'Fallziele: noch {n}', on: DROP, n: 3, go: ['boost', 'medal', 'mult'] }, { t: 'Feste Ziele: noch {n}', on: SPOT, n: 3, go: ['mis', 'hazL', 'hazR', 'fuelT'] },
    { t: 'Bahnen: noch {n}', on: LANES, n: 5, go: ['in', 'll'] }, { t: 'Treibstoffschacht bis ganz oben', on: ['fuel6'], n: 1, go: ['fuel6'] },
    { t: 'Startrampe hinauf', on: ['ramp'], n: 1, go: ['ramp'] }, { t: 'Eine Flagge drehen', on: FLAGS, n: 1, go: ['flagL', 'flagR'] },
    { t: 'Durch ein Wurmloch', on: WORM, n: 1, go: ['wormY', 'wormR', 'wormG'] }, { t: 'In den Hyperraum!', on: ['hyper'], n: 1, go: ['hyper'] }] },
};
// je Ranggruppe: Ziel 1, 2, 3 – und alle drei zusammen
export const BOARD = [['launch', 'reentry', 'practice', 'science'], ['bughunt', 'rescue', 'alien', 'secret'], ['comet', 'radiation', 'blackhole', 'plague'], ['satellite', 'recon', 'doomsday', 'timewarp'], ['plague', 'secret', 'timewarp', 'maelstrom']];
export const tierOf = rank => rank === 1 ? 0 : rank <= 3 ? 1 : rank <= 5 ? 2 : rank <= 7 ? 3 : 4;
const ACCEPT = [10e3, 20e3, 20e3, 20e3, 30e3];
const BUMP_A = [500, 1000, 1500, 2000], BUMP_L = [1500, 2500, 3500, 4500], SKILL = [0, 15000, 30000, 75000, 30000, 15000, 7500];

export class Game {
  constructor(ui) {
    this.ui = ui; this.w = new World((e, d) => this.on(e, d)); this.L = {}; lamps.forEach(l => this.L[l.id] = { on: false, bl: 0, off: 0 });
    this.players = []; this.over = true; this.mText = ''; this.timers = [];
  }
  get t() { return this.w.t; }
  get p() { return this.players[this.cur]; }

  start(n = 1) {
    this.players = Array.from({ length: n }, (_, i) => ({ no: i + 1, score: 0, rank: 1, prog: 0, balls: 3, extra: 0, bonus: 25000, jackpot: 20000, hold: false }));
    this.cur = 0; this.over = false; this.timers = []; this.w.ball = null; this.w.dead = false; this.resetBall(); this.deploy();
  }
  // Gesicherten Stand fortsetzen: neue Kugel, Punkte und Ränge bleiben
  restore(d) { this.players = d.players.map(p => ({ ...p })); this.cur = d.cur; this.over = false; this.timers = []; this.w.ball = null; const { bonus, hold } = this.p; this.resetBall(); if (hold) this.p.bonus = bonus; this.deploy(); }
  resetBall() {
    for (const k in this.L) Object.assign(this.L[k], { on: false, bl: 0, off: 0 });
    const w = this.w;
    this.s = { upA: 0, upL: 0, upAt: 0, upLt: 0, mult: 0, multT: 0, medal: 0, medalT: 0, hyper: 0, hyperT: 0, jackOn: 0, bonusOn: 0, flags: 0, extra: 0, kickT: {}, dest: 0,
      warpLit: { retL: false, retR: false }, bonusLit: false, reflexRamp: 0, reflexHyper: 0, allLit: false, block: 0, save: 0, replay: false, fuel: 0, fuelT: 0, haz: {}, sel: null, selHits: 0 };
    this.flapT = 0; this.flapHold = { L: 0, R: 0 }; w.flaps.L.on = w.flaps.R.on = true; w.flaps.L.warn = w.flaps.R.warn = false; w.holes.wormG.lock = 0;
    this.M = null; this.tilt = 0; this.tilted = false; w.dead = false; w.kick = { kickL: true, kickR: true }; w.block = false; w.holes.well.active = false;
    for (const id in w.targets) w.targets[id].on = true;
    if (!this.p.hold) this.p.bonus = 25000; this.p.hold = false; this.mText = 'Warte auf Start';
  }
  // fresh: neue Kugel (nicht nach Ballrettung)
  deploy(again) {
    this.w.feed(); this.launched = false;
    if (!again) { this.s.fuel = 11; this.s.fuelT = this.t + FUEL_SEC; this.s.mult = 0; }
    this.skill = true; this.ui.sound('feed'); if (!this.M) this.showSelect(); this.ui.sync();
  }

  // ---- Punkte
  add(n) {
    const p = this.p, s = this.s; if (this.tilted || this.over) return 0;
    if (this.t < s.jackOn) p.jackpot = Math.min(5e6, p.jackpot + n);
    if (this.t < s.bonusOn) p.bonus = Math.min(5e6, p.bonus + n);
    const v = n * MULT[s.mult]; p.score += v; return v;
  }
  special(n) { if (!this.tilted && !this.over) this.p.score += n; return n; } // ohne Multiplikator
  info(t, d = 2.5) { this.ui.info(t, d); }
  lit(id) { const l = this.L[id]; return l.on || l.bl > this.t; }
  set(id, on, dur) { const l = this.L[id]; l.on = !!on; l.bl = 0; l.off = on && dur ? this.t + dur : 0; }
  flash(id, d, then) { const l = this.L[id]; l.bl = this.t + d; l.on = !!then; l.off = 0; }
  after(d, fn) { this.timers.push({ at: this.t + d, fn }); }

  // ---- Missionen
  showSelect() {
    if (this.s.fuel <= 0) this.mText = 'Kein Treibstoff – Schacht links hinauf!';
    else if (this.s.sel) this.mText = `${MISSIONS[this.s.sel].name}: Startrampe hinauf zum Annehmen`;
    else this.mText = 'Missionsziele treffen, um eine Mission zu wählen';
  }
  showStep() {
    const st = MISSIONS[this.M.id].steps[this.M.i]; let n = this.M.n;
    this.mText = st.t.replace('{n}', n);
  }
  stepIn() {
    const M = this.M, st = MISSIONS[M.id].steps[M.i]; M.n = st.all ? 3 : st.n; M.got = {};
    if (M.id === 'rescue' && M.i === 0 && this.t < this.s.flags) { M.i++; return this.stepIn(); }
    if (M.id === 'blackhole' && M.i === 0) this.s.upL = 0;
    if (M.id === 'alien' && M.i === 0) this.s.upA = 0;
    if (st.on === DROP) DROP.forEach(id => this.w.targets[id].on = true);
    this.showStep();
  }
  accept() {
    const id = this.s.sel; this.s.sel = null; this.s.selHits = 0; this.M = { id, i: 0, n: 0, got: {} };
    ['mis0', 'mis1', 'mis2'].forEach(k => this.set(k, 0));
    const v = this.special(ACCEPT[BOARD.findIndex(b => b.includes(id))]);
    this.info(`Mission angenommen: ${fmt(v)}`); this.ui.sound('accept'); this.ui.music(1); this.stepIn();
  }
  progress(ev) {
    const M = this.M; if (!M || this.tilted) return;
    const D = MISSIONS[M.id], st = D.steps[M.i]; if (!st.on.includes(ev)) return;
    if (st.all) { if (M.got[ev]) return; M.got[ev] = 1; }
    if (--M.n > 0) return this.showStep();
    if (++M.i < D.steps.length) { this.ui.sound('step'); return this.stepIn(); }
    // geschafft
    this.M = null; const v = this.special(D.pts); this.ui.music(0); this.ui.celebrate(D.pts);
    if (M.id === 'timewarp') {
      const p = this.p;
      if (ev === 'hyper') { if (p.rank > 1) { p.rank--; this.big(`Zeitsprung zurück: ${RANKS[p.rank - 1]}`); } }
      else if (p.rank < 9) { p.rank++; this.big(`Zeitsprung! Neuer Rang: ${RANKS[p.rank - 1]}`); }
    }
    if (M.id === 'maelstrom') this.s.allLit = true;
    this.mText = `${D.name} erfüllt! ${fmt(v)}`;
    if (!this.rankUp(D.prog)) this.ui.sound('mission');
    this.after(5, () => { if (!this.M) this.showSelect(); });
  }
  rankUp(n) {
    const p = this.p; this.s.bonusLit = true; p.prog += n; if (p.prog < 18) return false;
    p.prog = 0; if (p.rank < 9) { p.rank++; this.big(`Beförderung: ${RANKS[p.rank - 1]}`); this.ui.sound('promote'); }
    this.s.sel = null; this.s.selHits = 0; return true;
  }
  big(t) { this.info(t, 5); this.ui.big?.(t); }
  abort(why) { this.M = null; this.ui.music(0); this.ui.sound('abort'); this.mText = why; this.after(4, () => { if (!this.M) this.showSelect(); }); }
  refuel(n) {
    const s = this.s; if (s.fuel >= n) return; s.fuel = n; s.fuelT = this.t + FUEL_SEC; this.info(n === 11 ? 'Voll getankt' : 'Treibstoff'); this.ui.sound('fuel'); if (!this.M) this.showSelect();
  }

  // ---- Boni
  setFlags() { this.s.flags = this.t + 60; this.info('Flaggen aufgewertet'); this.progress('flagsUp'); }
  setJackpot() { this.s.jackOn = this.t + 60; this.info('Jackpot aktiviert'); }
  setBonus() { this.s.bonusOn = this.t + 60; this.info('Bonus aktiviert'); }
  setHold() { this.p.hold = true; this.info('Bonus wird gehalten'); }
  extraBall() { this.p.extra++; this.big('Extraball!'); this.ui.sound('extra'); }
  setReplay() { this.s.replay = true; this.info('Wiederholungsball!'); this.ui.sound('extra'); }
  openWell() { this.w.holes.well.active = true; this.flash('again', 0); this.info('Gravitationsschacht offen!', 4); }
  allDown(p) { return g3(p).every(i => !this.w.targets[i].on); }
  raise(p) { this.after(.45, () => g3(p).forEach(i => this.w.targets[i].on = true)); }
  spots(p, id) {
    const i = +id.slice(-1) - 1, h = this.s.haz[p] ||= [0, 0, 0]; h[i] = 1; this.flash(p + i, 2, true); this.ui.sound('target');
    if (!h.every(Boolean)) return false; this.s.haz[p] = [0, 0, 0]; [0, 1, 2].forEach(k => this.flash(p + k, 2, false)); return true;
  }

  on(e, d) {
    if (this.over) return;
    const s = this.s, w = this.w, p = this.p, U = this.ui;
    if (e === 'drain') return this.drain();
    if (this.tilted) { if (e === 'hole') w.release(d, .3); return; }
    switch (e) {
      case 'launch': U.sound('launch', d); U.shake(d * .6); break;
      case 'gate': U.sound('gate', d); if (this.skill) this.set('skill' + d, 1); break;
      case 'back': for (let i = 0; i < 6; i++) this.set('skill' + i, 0); break;
      case 'deployed':
        this.launched = true; if (this.skill) {
          this.skill = false; const v = this.add(SKILL[d]); if (v) this.info(`${d === 3 ? 'Perfekter ' : ''}Skill Shot: ${fmt(v)}`); if (d === 3) U.sound('extra');
          for (let i = 0; i < 6; i++) if (this.lit('skill' + i)) this.flash('skill' + i, 1.4);
          s.reflexRamp = s.reflexHyper = this.t + 5;
        }
        s.save = this.t + 10; break;
      case 'wall': U.sound('wall', d); break;
      case 'sling': this.add(500); U.sound('sling'); U.vib(8); this.progress('rebound'); break;
      case 'bumper': {
        const a = +d.slice(-1) < 5; this.add(a ? BUMP_A[s.upA] : BUMP_L[s.upL]); U.sound('bump', a ? s.upA : s.upL + 1); U.vib(10); U.spark(d);
        this.progress(d); if (a || 1) this.progress('rebound'); break;
      }
      case 'target': this.target(d); break;
      case 'flag': U.sound('flag'); this.progress(d + '!'); break;
      case 'spin': this.add(this.t < s.flags ? 2500 : 500); U.sound('spin'); this.progress('spin'); break;
      case 'spinStop': if (s.dest) s.dest = s.dest % 3 + 1; break;
      case 'roll': this.roll(d); break;
      case 'rampIn': U.sound('rampIn'); break;
      case 'ramp': {
        let v = 0;
        if (this.t < s.reflexRamp) { v = this.special(25000); this.info(`Reflex-Schuss: ${fmt(v)}`); s.reflexRamp = 0; }
        else if (!s.sel) this.add(5000);
        U.sound('ramp'); if (!this.M && s.sel && s.fuel > 0) this.accept(); else this.progress('ramp'); break;
      }
      case 'hole': this.hole(d); break;
      case 'eject': U.sound(d === 'hyper' ? 'kick' : 'eject'); if (d === 'hyper') { U.shake(.8); U.vib(30); s.reflexHyper = this.t + 5; } if (d === 'black' || d === 'hyper') s.reflexRamp = Math.max(s.reflexRamp, this.t + 5); break;
      case 'kicker': U.sound('kick'); U.vib(30); this.info('Gerettet!'); break;
      case 'block': U.sound('wall', 90); break;
    }
  }
  target(id) {
    const s = this.s, U = this.ui, g = id.replace(/\d$/, ''); U.spark(id); U.vib(6);
    if (g === 'boost') {
      U.sound('drop'); if (!this.allDown(g)) this.add(500); else {
        if (this.t >= s.flags) this.setFlags(); else if (this.t >= s.jackOn) this.setJackpot(); else if (this.t >= s.bonusOn) this.setBonus(); else if (!this.p.hold) this.setHold();
        this.add(5000); this.raise(g);
      }
    } else if (g === 'medal') {
      U.sound('drop'); if (!this.allDown(g)) this.add(1500); else {
        s.medal = Math.min(3, s.medal + 1); s.medalT = this.t + 30;
        if (s.medal === 1) { this.add(10000); this.info('Orden Stufe 1'); } else if (s.medal === 2) { this.add(50000); this.info('Orden Stufe 2'); } else this.extraBall();
        this.raise(g);
      }
    } else if (g === 'mult') {
      U.sound('drop'); if (!this.allDown(g)) this.add(500); else {
        this.add(1500); s.mult = Math.min(4, s.mult + 1); s.multT = this.t + 30; this.info(`Feldmultiplikator ×${MULT[s.mult]}`); U.sound('step'); this.raise(g);
      }
    } else if (g === 'fuelT') { this.add(750); if (this.spots(g, id)) this.refuel(11); }
    else if (g === 'hazL' || g === 'hazR') { this.add(750); if (this.spots(g, id)) { const k = g === 'hazL' ? 'kickL' : 'kickR'; this.w.kick[k] = true; this.flash(k, 3, true); this.flapHold[g.slice(-1)] = this.t + 30; this.info('Klappe zu, Rettungskatapult geladen'); } }
    else if (g === 'mis') {
      this.add(1000); this.spots(g, id);
      if (!this.M) {
        const n = +id.slice(-1); s.selHits |= 1 << (n - 1); let k = n - 1; if (s.selHits === 7) { s.selHits = 0; k = 3; }
        s.sel = BOARD[tierOf(this.p.rank)][k]; this.showSelect(); U.sound('select');
      }
    } else { this.add(750); U.sound('target'); if (!s.dest) this.info('Wurmloch-Ziel gesetzt'); s.dest = s.dest % 3 + 1; }
    this.progress(id);
  }
  roll(id) {
    const s = this.s, U = this.ui, n = +id.slice(-1), g = id.replace(/\d$/, '');
    if (g === 'in' || g === 'll') {
      const k = g + (n - 1), l = this.L[k]; U.sound('roll', n);
      if (l.bl < this.t) { l.on = !l.on; if ([0, 1, 2].every(i => this.L[g + i].on)) {
        [0, 1, 2].forEach(i => this.flash(g + i, 3)); const a = g === 'in';
        if (a) { s.upA = Math.min(3, s.upA + 1); s.upAt = this.t + 60; } else { s.upL = Math.min(3, s.upL + 1); s.upLt = this.t + 60; }
        this.info(a ? 'Angriffs-Bumper aufgerüstet' : 'Start-Bumper aufgerüstet'); U.sound('step'); this.progress(a ? 'upAttack' : 'upLaunch');
      } }
      this.add(g === 'in' ? 2000 : 500);
    } else if (g === 'orb') { // Umlaufbahn: alle vier Felder um den Bumper oben links
      this.add(1000); U.sound('roll', n); const l = this.L['orb' + (n - 1)];
      if (l.bl < this.t) { l.on = true; if (ORB.every((_, i) => this.L['orb' + i].on)) { ORB.forEach((_, i) => this.flash('orb' + i, 3)); this.info(`Umlaufbahn komplett: ${fmt(this.add(50000))}`); U.sound('extra'); } }
    } else if (g === 'fuel') { this.add(500); U.sound('roll', n); this.refuel(n * 2 - 1); }
    else if (g === 'outL' || g === 'outR') { if (this.t < s.extra) { s.extra = 0; this.extraBall(); } this.add(20000); U.sound('out'); }
    else if (g === 'retL' || g === 'retR') { U.sound('roll', 4); if (s.warpLit[g]) { s.warpLit[g] = false; this.add(25000); this.info('Rückkehrbahn: 25.000'); } else this.add(5000); }
    else if (g === 'bonus') { U.sound('fuel'); if (s.bonusLit) { s.bonusLit = false; const v = this.special(this.p.bonus); this.info(`Bonus: ${fmt(v)}`); } else this.add(10000); this.refuel(11); }
    else if (g === 'warp') { this.add(10000); U.sound('warp'); s.warpLit = { retL: true, retR: true }; }
    this.progress(id);
  }
  hole(id) {
    const s = this.s, w = this.w, p = this.p, U = this.ui; U.vib(20); let wait = 1.2, out = id;
    if (id === 'hyper') { wait = .7;
      const n = s.hyper; s.hyper = Math.min(4, n + 1); s.hyperT = this.t + 60; U.sound('hyper');
      if (n === 0) this.info(`Hyperraum: ${fmt(this.add(10000))}`);
      else if (n === 1) { this.big(`Jackpot: ${fmt(this.special(p.jackpot))}`); p.jackpot = 20000; U.sound('extra'); }
      else if (n === 2) { this.blockOn(); this.info(`Abflusssperre: ${fmt(this.add(20000))}`); }
      else if (n === 3) { s.extra = this.t + 60; this.info(`Extraball leuchtet: ${fmt(this.add(50000))}`); }
      else { s.hyper = 0; this.add(150000); this.openWell(); }
      if (this.t < s.reflexHyper) { this.info(`Reflex-Schuss: ${fmt(this.special(25000))}`); s.reflexHyper = 0; }
      if (s.allLit) {
        s.allLit = false; s.mult = 4; s.multT = this.t + 30; s.medal = 2; s.medalT = this.t + 30; s.flags = s.jackOn = s.bonusOn = s.extra = this.t + 60; p.hold = true; s.warpLit = { retL: true, retR: true };
        p.jackpot = Math.max(p.jackpot, 1e5); p.bonus = Math.max(p.bonus, 1e5); this.blockOn(); this.openWell(); this.big('Mahlstrom: alles leuchtet!');
      }
    } else if (id === 'black') { this.info(`Schwarzes Loch: ${fmt(this.add(20000))}`); U.sound('hyper'); }
    else if (id === 'well') { w.holes.well.active = false; this.big(`Gravitationsschacht: ${fmt(this.add(50000))}`); U.sound('hyper'); wait = 1.8; }
    else {
      const n = WORM.indexOf(id) + 1; U.sound('warp'); this.info('Wurmloch');
      if (s.dest) { if (s.dest === n) { this.add(5000); this.setReplay(); } else { this.add(7500); out = WORM[s.dest - 1]; } s.dest = 0; } else this.add(2500);
      // Alle drei sind verbunden: ohne gesetztes Ziel geht es zufällig zu einem der beiden anderen
      if (out === id) { const o = WORM.filter(k => k !== id); out = o[Math.floor(Math.random() * o.length)]; }
      // Grün liegt mitten im Bumperfeld und macht nach jeder Benutzung Pause, damit keine Schleife entsteht
      if (id === 'wormG' || out === 'wormG') w.holes.wormG.lock = this.t + 10;
    }
    this.progress(id);
    if (out !== id) this.after(wait * .6, () => { const b = w.ball; if (b?.mode === 'held') { b.x = w.holes[out].x; b.y = w.holes[out].y; U.sound('warp'); } });
    w.release(out, wait);
  }
  blockOn() { this.s.block = this.t + 45; this.w.block = true; }

  // ---- Eingaben
  flipper(side, on) {
    const f = this.w.flip[side === 'L' ? 0 : 1]; if (f.on === on) return; f.on = on;
    if (this.over || this.tilted) return; this.ui.sound(on ? 'flip' : 'flipOff');
    if (on) for (const g of ['in', 'll']) {
      const a = [0, 1, 2].map(i => this.L[g + i]); if (a.some(l => l.bl > this.t)) continue;
      const v = a.map(l => l.on), k = side === 'L' ? 1 : 2; a.forEach((l, i) => l.on = v[(i + k) % 3]);
    }
  }
  plunge(p) { if (!this.over) this.w.plunge(p); }
  nudge(dx, dy) {
    if (this.over || this.tilted || this.w.ball?.mode !== 'free') return;
    this.w.nudge(dx * 34, dy * 42); this.ui.shake(1, dx); this.ui.vib(25); this.ui.sound('nudge'); this.tilt += 1;
    if (this.tilt > 3.2) { this.tilted = true; this.w.dead = true; this.w.flaps.L.on = this.w.flaps.R.on = false; this.M = null; this.mText = 'TILT'; this.info('TILT – Tisch gesperrt', 6); this.ui.sound('tilt'); this.ui.music(0); for (const k in this.L) this.set(k, 0); this.s.fuel = 0; }
    else if (this.tilt > 2.1) this.info('Vorsicht – Tilt-Gefahr!');
  }

  drain() {
    const s = this.s, p = this.p, U = this.ui; U.sound('drain'); U.vib(60);
    if (!this.tilted) {
      if (this.t < s.save + 1.2) { s.save = 0; this.info('Ballrettung – noch einmal!', 3); return this.after(1, () => this.deploy(true)); }
      if (s.replay) { s.replay = false; this.info('Wiederholungsball!', 3); return this.after(1, () => this.deploy(true)); }
      this.info(`Bonus: ${fmt(this.special(p.bonus))}`, 3);
    }
    U.music(0);
    this.after(2.2, () => {
      if (p.extra > 0) { p.extra--; this.info(`Spieler ${p.no}: Extraball`, 3); }
      else {
        p.balls--; const N = this.players.length; let k = 1; while (k <= N && this.players[(this.cur + k) % N].balls <= 0) k++;
        if (k > N) { this.over = true; this.M = null; this.mText = 'Spiel beendet'; for (const l in this.L) this.set(l, 0); return U.gameOver(this.players); }
        this.cur = (this.cur + k) % N; if (N > 1) this.info(`Spieler ${this.p.no} ist dran`, 3);
      }
      this.resetBall(); this.deploy();
    });
  }

  tick() {
    this.w.step(); const t = this.t;
    if (this.timers.length) for (const x of this.timers.filter(x => t >= x.at)) { this.timers.splice(this.timers.indexOf(x), 1); x.fn(); }
    if ((this._n = (this._n || 0) + 1) % 16 || this.over) return;
    const s = this.s, p = this.p; this.tilt = Math.max(0, this.tilt - .45 * 16 * DT);
    if (this.tilted) return;
    if (!this.launched || !this.w.ball) { for (const k of ['fuelT', 'multT', 'medalT', 'hyperT', 'upAt', 'upLt']) if (s[k]) s[k] += 16 * DT; }
    if (s.fuel && t > s.fuelT) { s.fuel--; s.fuelT = t + FUEL_SEC; if (s.fuel === 1 && this.M) { this.info('Treibstoff fast leer!'); this.ui.sound('low'); } if (!s.fuel) this.M ? this.abort('Mission abgebrochen: kein Treibstoff') : this.showSelect(); }
    if (s.mult && t > s.multT) { s.mult--; s.multT = t + 30; } if (s.medal && t > s.medalT) { s.medal--; s.medalT = t + 30; }
    if (s.hyper && t > s.hyperT) { s.hyper--; s.hyperT = t + 60; } if (s.upA && t > s.upAt) { s.upA--; s.upAt = t + 60; } if (s.upL && t > s.upLt) { s.upL--; s.upLt = t + 60; }
    if (s.block && t > s.block) { s.block = 0; this.w.block = false; }
    // Klappen: nach dem Start 15 s zu, danach öffnen sie abwechselnd – nie beide gleichzeitig (außer die Mission verlangt es)
    if (this.launched && this.w.ball) this.flapT += 16 * DT;
    const wide = this.M?.id === 'doomsday' ? 14 : 7; for (const [k, off] of [['L', 0], ['R', 10]]) {
      const f = this.w.flaps[k], c = this.flapT - 15, ph = (c + off) % 20, held = t < this.flapHold[k] && wide === 7, on = c < 0 || held || ph >= wide || (off && c < 10);
      f.warn = on && !held && (c < 0 ? !off && c > -2 : ph > 18); if (f.on !== on) { f.on = on; this.ui.sound(on ? 'flapShut' : 'flapOpen'); }
    }
    // Lampen, die direkt aus dem Zustand folgen (2 = blinkt)
    const L = this.L, st = (id, v) => { L[id].on = v === true || v === 1; if (v === 2) L[id].bl = t + .1; }, tm = u => u > t ? (u - t < 6 ? 2 : 1) : 0;
    for (let i = 0; i < 11; i++) st('fuel' + i, i < s.fuel ? (s.fuel < 3 ? 2 : 1) : 0);
    for (let i = 0; i < 18; i++) st('outer' + i, i < p.prog || (!!this.M && (Math.floor(t * 10) % 18 === i)));
    for (let i = 0; i < 9; i++) st('rank' + i, i < p.rank);
    for (let i = 0; i < 4; i++) st('hyper' + i, i < s.hyper);
    for (let i = 0; i < 3; i++) { st('medal' + i, i < s.medal); st('mult' + i, i < s.mult); }
    st('bFlags', tm(s.flags)); st('bJack', tm(s.jackOn)); st('bBonus', tm(s.bonusOn)); st('bHold', p.hold);
    st('xL', tm(s.extra)); st('xR', tm(s.extra)); st('retL', s.warpLit.retL); st('retR', s.warpLit.retR); st('bonus', s.bonusLit ? 2 : 0);
    st('rfRamp', t < s.reflexRamp ? 2 : 0); st('again', this.launched ? tm(s.save) : 1); st('replay', s.replay);
    st('wormY', !s.dest || s.dest === 1 ? (s.dest ? 2 : 0) : 0); st('wormR', s.dest === 2 ? 2 : 0); st('wormG', s.dest === 3 ? 2 : 0); st('dest', !!s.dest);
    if (L.kickL.bl < t) st('kickL', this.w.kick.kickL); if (L.kickR.bl < t) st('kickR', this.w.kick.kickR);
    if (!this.launched && this.skill && this.w.ball?.mode === 'lane') for (let i = 0; i < 6; i++) st('skill' + i, Math.floor(t * 8) % 8 === i || i === 2 && Math.floor(t * 4) % 2 === 0);
    const go = this.M ? MISSIONS[this.M.id].steps[this.M.i].go : s.fuel <= 0 ? ['fuel6', 'fuelT'] : s.sel ? ['ramp'] : ['mis'];
    for (const k in L) if (k.startsWith('go_')) st(k, this.launched && go.includes(k.slice(3)) ? 2 : 0);
  }
}
