// Gemeinsames Regelgerüst der neuen Tische: Aufträge auf Zeit, Mehrkugel-Spiel, Feldmultiplikator. Der Tisch selbst ergänzt ev(), fresh() und lamps().
import { DT } from '../physics.js';
import { Core, MULT, SKILL, fmt } from '../core.js';

export class Quest extends Core {
  // D: { missions, ranks, ready: Text ohne Auftrag }
  constructor(ui, T, D) { super(ui, T); this.D = D; }
  fresh() { return {}; }
  resetBall() {
    this.s = { mult: 0, multT: 0, save: 0, replay: false, fuel: 0, mb: false, mbSave: 0, spots: {}, ...this.fresh() };
    this.resetTable(); this.M = null; this.mText = 'Warte auf Start';
  }
  onDeploy() { if (!this.M) this.idle(); }
  idle() { this.mText = this.D.ready; }
  get meterName() { return 'Zeit'; }
  get meter() { return this.M ? Math.max(0, Math.min(1, (this.M.end - this.t) / this.D.missions[this.M.id].time)) : 0; }
  get meterLow() { return !!this.M && this.M.end - this.t < 12; }

  add(n) {
    const p = this.p; if (this.tilted || this.over) return 0; const v = n * MULT[this.s.mult];
    p.score += v; p.bonus = Math.min(5e6, p.bonus + Math.round(n / 10)); p.jackpot = Math.min(5e6, p.jackpot + Math.round(n / 5)); return v;
  }
  multUp() { const s = this.s; s.mult = Math.min(4, s.mult + 1); s.multT = this.t + 45; this.info(`Feldmultiplikator ×${MULT[s.mult]}`); this.ui.sound('step'); }
  payJackpot(name = 'Jackpot') { const p = this.p, v = this.special(p.jackpot); p.jackpot = 20000; this.big(`${name}: ${fmt(v)}`); this.ui.sound('extra'); return v; }

  // ---- Aufträge
  next() { return this.p.prog % this.D.missions.length; }
  accept(id = this.next()) {
    if (this.M || this.tilted || this.over) return; const D = this.D.missions[id]; this.M = { id, i: 0, n: 0, got: {}, end: this.t + D.time };
    this.big(D.name); this.ui.sound('accept'); this.ui.music(1); this.stepIn();
  }
  stepIn() { const M = this.M, st = this.D.missions[M.id].steps[M.i]; M.n = st.all ? st.on.length : st.n || 1; M.got = {}; this.showStep(); }
  showStep() { this.mText = this.D.missions[this.M.id].steps[this.M.i].t.replace('{n}', this.M.n); }
  progress(ev) {
    const M = this.M; if (!M || this.tilted) return; const D = this.D.missions[M.id], st = D.steps[M.i]; if (!st.on.includes(ev)) return;
    if (st.all) { if (M.got[ev]) return; M.got[ev] = 1; }
    if (--M.n > 0) return this.showStep();
    if (++M.i < D.steps.length) { this.ui.sound('step'); return this.stepIn(); }
    const p = this.p, v = this.special(D.pts); this.M = null; this.ui.music(this.s.mb ? 1 : 0); this.ui.celebrate(v); this.ui.sound('mission'); this.mText = `${D.name} geschafft! ${fmt(v)}`;
    p.prog = (p.prog + 1) % this.D.missions.length; if (p.rank < 9) { p.rank++; this.after(1.5, () => { this.big(`Neuer Rang: ${this.D.ranks[this.p.rank - 1]}`); this.ui.sound('promote'); }); } else this.extraBall();
    this.solved?.(); this.after(5, () => { if (!this.M) this.idle(); });
  }
  fail() { const D = this.D.missions[this.M.id]; this.M = null; this.ui.music(this.s.mb ? 1 : 0); this.ui.sound('abort'); this.mText = D.lost || 'Zeit abgelaufen'; this.after(4, () => { if (!this.M) this.idle(); }); }

  // ---- Mehrkugel-Spiel
  multiball(n, name, spots) {
    const s = this.s, w = this.w; for (let i = 0; i < n; i++) this.after(.4 + i * .7, () => { if (s === this.s && s.mb && !this.tilted && w.ball && w.balls.length + w.added.length < 4) { w.addBall(...spots[i % spots.length]); this.ui.sound('eject'); } });
    s.mb = true; s.mbSave = this.t + 10; this.big(name); this.ui.sound('promote'); this.ui.music(1); this.ui.shake(.8);
  }
  lost() {
    const s = this.s, w = this.w, left = (w.crowd || w.balls).filter(b => !b.gone).length + w.added.length;
    if (this.t < s.mbSave) { this.after(.6, () => { if (s === this.s && s.mb && !this.tilted && w.ball && w.balls.length + w.added.length < 4) { w.addBall(89.8, 116, -75, -20); this.ui.sound('eject'); } }); return; }
    this.ui.sound('low'); if (left <= 1 && s.mb) { s.mb = false; if (!this.M) this.ui.music(0); this.info('Eine Kugel übrig'); }
  }
  // Zielgruppe, in der jeder Treffer die nächste Lampe füllt; true, wenn alle leuchten
  fill(g, n) {
    const c = this.s.spots[g] = (this.s.spots[g] || 0) + 1; this.flash(g + (c - 1), .8, true); if (c < n) return false;
    this.s.spots[g] = 0; for (let i = 0; i < n; i++) this.flash(g + i, 1.6, false); return true;
  }
  // Überrollbahnen, die sich mit den Flippern verschieben lassen; true, wenn alle leuchten
  lane(g, i, n) {
    const l = this.L[g + i]; if (l.bl > this.t) return false; l.on = true; for (let k = 0; k < n; k++) if (!this.L[g + k].on) return false;
    for (let k = 0; k < n; k++) this.flash(g + k, 2); return true;
  }
  // Kugel im Loch `from` festhalten und nach `wait` Sekunden bei `out` auswerfen
  move(from, out, wait) {
    const w = this.w, b = w.ball; w.release(out, wait, b);
    if (out !== from) this.after(wait * .6, () => { if (b.mode === 'held') { b.x = w.holes[out].x; b.y = w.holes[out].y; } });
  }

  on(e, d) {
    if (this.over) return; const s = this.s, w = this.w, U = this.ui;
    if (e === 'drain') { s.mb = false; return this.drain(); }
    if (this.tilted) { if (e === 'hole') w.release(d, .3); return; }
    switch (e) {
      case 'launch': U.sound('launch', d); U.shake(d * .6); break;
      case 'gate': U.sound('gate', d); if (this.skill) this.set('skill' + d, 1); break;
      case 'back': for (let i = 0; i < 5; i++) this.set('skill' + i, 0); break;
      case 'deployed':
        this.launched = true; if (this.skill) { this.skill = false; const v = this.add(SKILL[d]); if (v) this.info(`${d === 3 ? 'Perfekter ' : ''}Skill Shot: ${fmt(v)}`); if (d === 3) U.sound('extra'); for (let i = 0; i < 5; i++) if (this.lit('skill' + i)) this.flash('skill' + i, 1.4); }
        s.save = this.t + 10; break;
      case 'lost': this.lost(); break;
      case 'wall': U.sound('wall', d); break;
      case 'block': U.sound('wall', 90); break;
      case 'sling': this.add(500); U.sound('sling'); U.vib(8); break;
      case 'kicker': this.rescue(d); U.sound('kick'); U.vib(30); this.info('Gerettet!'); break;
      case 'roll':
        if (d === 'outL' || d === 'outR') { this.add(20000); U.sound('out'); break; }
        if (d === 'retL' || d === 'retR') { this.add(2500); U.sound('roll', 4); break; }
      default: this.ev(e, d);
    }
  }

  rules(t) {
    const s = this.s, w = this.w, L = this.L;
    if (!this.launched || !w.ball) { if (this.M) this.M.end += 16 * DT; if (s.mult) s.multT += 16 * DT; }
    if (this.M && t > this.M.end) this.fail(); if (s.mult && t > s.multT) { s.mult--; s.multT = t + 45; } if (s.block && t > s.block) { s.block = 0; w.block = false; }
    // 2 = blinkt
    const st = (id, v) => { L[id].on = v === true || v === 1; if (v === 2) L[id].bl = t + .1; }, near = u => u > t ? (u - t < 6 ? 2 : 1) : 0;
    st('again', this.launched ? near(s.mb ? Math.max(s.save, s.mbSave) : s.save) : 1); st('replay', s.replay); for (let i = 0; i < 4; i++) st('mult' + i, i < s.mult); for (let i = 0; i < 9; i++) st('rank' + i, i < this.p.rank);
    if (L.kickL.bl < t) st('kickL', w.kick.kickL); if (L.kickR.bl < t) st('kickR', w.kick.kickR); st('retL', 0); st('retR', 0);
    if (!this.launched && this.skill && w.ball?.mode === 'lane') for (let i = 0; i < 5; i++) st('skill' + i, Math.floor(t * 8) % 7 === i || i === 2 && Math.floor(t * 4) % 2 === 0 ? 1 : 0);
    const go = [...this.M ? this.D.missions[this.M.id].steps[this.M.i].go : [], ...this.hints(t)];
    for (const k in L) if (k.startsWith('go_')) st(k, this.launched && go.includes(k.slice(3)) ? 2 : 0);
    this.beat?.(t, st);
  }
  hints() { return []; }
}
