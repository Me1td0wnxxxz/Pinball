// Gemeinsamer Spielkern aller Tische: Spieler, Punkte, Lampen, Kugelverlust, Klappen, Tilt. Kein DOM, läuft auch in Node.
import { World, DT } from './physics.js';
export const MULT = [1, 2, 3, 5, 10], SKILL = [0, 10000, 25000, 100000, 25000, 5000], MAX_EXTRA = 4;
export const fmt = n => Math.round(n).toString().replace(/\B(?=(\d{3})+$)/g, '.');

// Ton und Anzeige sind Beiwerk: Ihre Fehler werden gemeldet, halten aber nie die Spielregeln an
const safe = ui => { const done = new Map(); return new Proxy(ui, { get(o, k) { const f = o[k]; if (typeof f !== 'function') return f; if (done.get(k)?.f !== f) done.set(k, { f, w: (...a) => { try { return f.apply(o, a); } catch (e) { console.warn('Anzeige:', e); } } }); return done.get(k).w; } }); };

export class Core {
  constructor(ui, T) {
    this.ui = safe(ui); this.T = T; this.gap = 0; this.w = new World((e, d) => this.on(e, d), T); this.L = {}; T.lamps.forEach(l => this.L[l.id] = { on: false, bl: 0, off: 0 });
    this.players = []; this.over = true; this.mText = ''; this.timers = [];
  }
  get t() { return this.w.t; }
  get p() { return this.players[this.cur]; }

  start(n = 1) {
    this.players = Array.from({ length: n }, (_, i) => ({ no: i + 1, score: 0, rank: 1, prog: 0, balls: 3, extra: 0, given: 0, bonus: 25000, jackpot: 20000, hold: false, a: 0, b: 0, c: 0 }));
    this.cur = 0; this.over = false; this.timers = []; this.w.ball = null; this.w.dead = false; this.resetBall(); this.deploy();
  }
  // Gesicherten Stand fortsetzen: neue Kugel, Punkte und Ränge bleiben
  restore(d) { this.players = d.players.map(p => ({ ...p })); this.cur = d.cur; this.over = false; this.timers = []; this.w.ball = null; const { bonus, hold } = this.p; this.resetBall(); if (hold) this.p.bonus = bonus; this.deploy(); }
  // Für jede neue Kugel: Lampen aus, Ziele hoch, Klappen zu
  resetTable() {
    const w = this.w; for (const k in this.L) Object.assign(this.L[k], { on: false, bl: 0, off: 0 });
    this.flapT = 0; this.flapHold = { L: 0, R: 0 }; this.rescued = { L: 0, R: 0 }; w.flaps.L.on = w.flaps.R.on = true; w.flaps.L.warn = w.flaps.R.warn = false;
    this.tilt = 0; this.tilted = false; w.dead = false; w.kick = { kickL: true, kickR: true }; w.block = false; w.flow = w.g = 1; w.wind = 0; w.more = []; w.added = [];
    for (const id in w.targets) w.targets[id].on = true;
    if (!this.p.hold) this.p.bonus = 25000; this.p.hold = false;
  }
  // again: nach einer Ballrettung, der Stand bleibt
  deploy(again) { this.w.feed(); this.launched = false; this.skill = true; this.ui.sound('feed'); this.onDeploy(again); this.ui.sync(); }

  special(n) { if (!this.tilted && !this.over) this.p.score += n; return n; } // ohne Multiplikator
  info(t, d = 2.5) { this.ui.info(t, d); }
  lit(id) { const l = this.L[id]; return l.on || l.bl > this.t; }
  set(id, on, dur) { const l = this.L[id]; l.on = !!on; l.bl = 0; l.off = on && dur ? this.t + dur : 0; }
  flash(id, d, then) { const l = this.L[id]; l.bl = this.t + d; l.on = !!then; l.off = 0; }
  after(d, fn) { this.timers.push({ at: this.t + d, fn }); }

  big(t) { this.info(t, 5); this.ui.big?.(t); }
  // Höchstens MAX_EXTRA je Spieler und Spiel, sonst findet eine gute Partie kein Ende. Danach gibt es Punkte
  extraBall() { const p = this.p; if ((p.given || 0) >= MAX_EXTRA) { this.big(`Statt Extraball: ${fmt(this.special(500000))}`); return this.ui.sound('extra'); } p.given = (p.given || 0) + 1; p.extra++; this.big('Extraball!'); this.ui.sound('extra'); }
  setReplay() { this.s.replay = true; this.info('Wiederholungsball!'); this.ui.sound('extra'); }
  wideFlaps() { return false; }
  bumpLevel() { return 0; }
  // Rettungskatapult: Die Klappe derselben Seite schließt sofort, sonst fiele die Kugel gleich wieder ins Loch
  rescue(id) { const k = id.slice(-1), f = this.w.flaps[k]; this.rescued[k] = this.t + 5; if (!f.on) { f.on = true; f.warn = false; this.ui.sound('flapShut'); } }
  // Klappen länger zu halten darf eine schon laufende, längere Zeit nie verkürzen
  holdFlaps(d, sides = 'LR') { for (const k of sides) this.flapHold[k] = Math.max(this.flapHold[k], this.t + d); }

  // ---- Eingaben
  flipper(side, on) {
    const f = this.w.flip[side === 'L' ? 0 : 1]; if (f.on === on) return; f.on = on;
    if (this.over || this.tilted) return; this.ui.sound(on ? 'flip' : 'flipOff');
    if (on) for (const g of this.T.cycle) {
      const a = []; for (let i = 0; this.L[g + i]; i++) a.push(this.L[g + i]); if (a.some(l => l.bl > this.t)) continue;
      const v = a.map(l => l.on), k = side === 'L' ? 1 : a.length - 1; a.forEach((l, i) => l.on = v[(i + k) % a.length]);
    }
  }
  plunge(p) { if (!this.over) this.w.plunge(p); }
  nudge(dx, dy) {
    if (this.over || this.tilted || !this.w.balls.some(b => b.mode === 'free')) return;
    this.w.nudge(dx * 34, dy * 42); this.ui.shake(1, dx); this.ui.vib(25); this.ui.sound('nudge'); this.tilt += 1;
    if (this.tilt > 3.2) { this.tilted = true; this.w.dead = true; this.w.flaps.L.on = this.w.flaps.R.on = false; this.M = null; this.w.wind = 0; this.mText = 'TILT'; this.info('TILT – Tisch gesperrt', 6); this.ui.sound('tilt'); this.ui.music(0); for (const k in this.L) this.set(k, 0); this.s.fuel = 0; this.onTilt?.(); }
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
    // Wächter: keine Kugel im Spiel und nichts geplant heißt, dass unterwegs etwas schiefging. Nach 3 s kommt eine neue
    this.gap = this.w.ball || this.w.added.length || this.timers.length ? 0 : this.gap + 16 * DT; if (this.gap > 3) { this.gap = 0; if (this.tilted) this.resetBall(); this.deploy(true); }
    this.tilt = Math.max(0, this.tilt - .45 * 16 * DT); if (this.tilted) return;
    // Klappen: nach dem Start 15 s zu, danach öffnen sie abwechselnd – nie beide gleichzeitig (außer die Mission verlangt es)
    if (this.launched && this.w.ball) this.flapT += 16 * DT;
    const wide = this.wideFlaps() ? 14 : 7; for (const [k, off] of [['L', 0], ['R', 10]]) {
      const f = this.w.flaps[k], c = this.flapT - 15, ph = (c + off) % 20, held = t < this.rescued[k] || t < this.flapHold[k] && wide === 7, on = c < 0 || held || ph >= wide || (off && c < 10);
      f.warn = on && !held && (c < 0 ? !off && c > -2 : ph > 18); if (f.on !== on) { f.on = on; this.ui.sound(on ? 'flapShut' : 'flapOpen'); }
    }
    this.rules(t);
  }
}
