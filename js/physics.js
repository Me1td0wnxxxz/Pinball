import * as space from './table.js';
import { railAt, BALL_R, FL_REST, FL_UP } from './kit.js';
export const GRAV = 150, DT = 1 / 1000;
const rnd = a => (Math.random() * 2 - 1) * a;

export class World {
  constructor(emit, T = space) {
    this.T = T; this.emit = emit; this.more = []; this.added = []; this.flow = 1; this.wind = 0; this.g = 1; this.t = 0; this.segs = [];
    const poly = (pts, closed, o) => {
      for (let i = 0; i < pts.length - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.seg(a, b, o); }
    };
    T.walls.forEach(w => poly(w.pts, false, { w: .5, e: .38 }));
    T.islands.forEach(p => poly(p, true, { w: .3, e: .38 }));
    T.slings.forEach(s => {
      const [a, b, c] = s.pts;
      this.seg(a, b, { w: .6, e: .4 }); this.seg(b, c, { w: .6, e: .3 });
      this.seg(a, c, { w: .6, e: .5, sling: s.id });
    });
    // Einbahn: aus dem Tisch kommt keine Kugel zurück in den Startkanal
    this.seg(...T.oneway, { w: .3, e: .3, oneWay: 1 });
    // Klappen wirken nur von oben: vom Katapult hochgeschossene Kugeln kommen immer durch
    const top = (f, on) => { const s = this.seg(f.a, f.b, { w: .45, e: .3, flap: f.id || 'gate', on }), l = Math.sqrt(s.l2), k = s.dx > 0 ? 1 : -1; s.nx = s.dy / l * k; s.ny = -s.dx / l * k; return s; };
    this.flaps = Object.fromEntries(T.flaps.map(f => [f.id, top(f, false)])); (T.gates || []).forEach(g => top(g, true));
    this.targets = {};
    T.targets.forEach(t => { this.targets[t.id] = this.seg([t.ax, t.ay], [t.bx, t.by], { w: .45, e: .45, target: t.id, drop: t.drop, on: true }); });
    this.bumpers = T.bumpers.map(b => ({ ...b, hit: 0 }));
    this.spin = T.spinners.map(s => ({ ...s, a: 0, w: 0 }));
    this.flip = T.flippers.map(f => ({ ...f, a: FL_REST, w: 0, on: false }));
    this.holes = Object.fromEntries(T.holes.map(h => [h.id, { ...h, active: !h.off, lock: 0 }]));
    this.movers = (T.movers || []).map(m => ({ ...m, x: m.path(0)[0], y: m.path(0)[1], vx: 0, vy: 0, hit: -9 }));
    this.kick = { kickL: true, kickR: true }; this.block = false; this.dead = false;
    this.grid = []; this.ball = null; this.pull = 0;
  }
  seg(a, b, o) {
    const s = { ax: a[0], ay: a[1], bx: b[0], by: b[1], on: true, ...o };
    s.dx = s.bx - s.ax; s.dy = s.by - s.ay; s.l2 = s.dx * s.dx + s.dy * s.dy || 1e-9;
    const m = BALL_R + s.w + .1;
    s.x0 = Math.min(s.ax, s.bx) - m; s.x1 = Math.max(s.ax, s.bx) + m; s.y0 = Math.min(s.ay, s.by) - m; s.y1 = Math.max(s.ay, s.by) + m;
    this.segs.push(s); return s;
  }
  // Banden nach Feldern von 6 × 6 vorsortiert, mit 2 Einheiten Zugabe: Pro Schritt sind nur die nahen zu prüfen, das Ergebnis bleibt gleich
  near(x, y) {
    const C = 6, i = Math.floor(x / C), k = Math.floor(y / C); if (!(i >= -1 && i < 19 && k >= -1 && k < 32)) return this.segs; const n = (k + 1) * 20 + i + 1;
    return this.grid[n] ||= this.segs.filter(s => s.x0 - 2 < (i + 1) * C && s.x1 + 2 > i * C && s.y0 - 2 < (k + 1) * C && s.y1 + 2 > k * C);
  }
  feed() { this.ball = { x: 95.7, y: 168, z: 0, vx: 0, vy: 0, mode: 'lane', s: 0, v: 0, still: 0 }; this.more = []; }
  // Zusätzliche Kugel (Mehrkugel-Spiel)
  addBall(x, y, vx, vy) { this.added.push({ x, y, z: 0, vx, vy, mode: 'free', s: 0, v: 0, still: 0 }); }
  get balls() { return this.ball ? [this.ball, ...this.more] : this.more; }
  // p 0..1: die Steighöhe wächst linear, dadurch ist der Skill Shot gut dosierbar
  plunge(p) {
    const b = this.ball; if (!b || b.mode !== 'lane') return; p = p > 0 ? Math.min(1, p) : 0; // fängt auch NaN ab
    b.mode = 'launch'; b.s = 0; b.v = Math.sqrt(2 * GRAV * (45 + p * 150)); b.gates = 0; b.passed = false;
    this.emit('launch', p);
  }
  free(x, y, vx, vy) { Object.assign(this.ball, { mode: 'free', x, y, z: 0, vx, vy, still: 0 }); }
  release(id, delay, b = this.ball) { if (b && b.mode === 'held') { b.outAt = this.t + delay; b.hole = id; } }
  nudge(x, y) { for (const b of this.balls) if (b.mode === 'free') { b.vx += x; b.vy += y; } }

  step() {
    const dt = DT; this.t += dt;
    for (const f of this.flip) {
      const goal = f.on && !this.dead ? FL_UP : FL_REST, sp = goal < f.a ? -19 : 13;
      const na = goal < f.a ? Math.max(goal, f.a + sp * dt) : goal > f.a ? Math.min(goal, f.a + sp * dt) : f.a;
      f.w = (na - f.a) / dt; f.a = na;
    }
    for (const s of this.spin) if (s.w) {
      const n = Math.floor(s.a / Math.PI); s.a += s.w * dt; s.w *= 1 - 1.1 * dt;
      if (Math.floor(s.a / Math.PI) !== n) this.emit('spin', s.id);
      if (Math.abs(s.w) < 1.5) { s.w = 0; this.emit('spinStop', s.id); }
    }
    for (const m of this.movers) { const [x, y] = m.path(this.t); m.vx = (x - m.x) / dt; m.vy = (y - m.y) / dt; m.x = x; m.y = y; }
    if (this.more.length || this.added.length) {
      // Mehrere Kugeln: jede ist reihum „die“ Kugel; geht eine verloren, spielen die übrigen weiter
      const all = this.balls.concat(this.added); this.added = []; this.crowd = all; let err = null;
      // Ein Fehler bei einer Kugel darf die anderen weder verdoppeln noch verschlucken: erst aufräumen, dann melden
      for (const b of all) { this.ball = b; try { this.stepBall(b, dt); } catch (e) { err ||= e; } }
      for (let i = 0; i < all.length; i++) for (let k = i + 1; k < all.length; k++) this.collide(all[i], all[k]);
      this.crowd = null; const live = all.filter(b => !b.gone); this.ball = live[0] || null; this.more = live.slice(1); if (err) throw err;
    } else if (this.ball) this.stepBall(this.ball, dt);
  }
  collide(a, b) {
    if (a.gone || b.gone || a.mode !== 'free' || b.mode !== 'free') return; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy); if (l >= 2 * BALL_R || !l) return;
    const nx = dx / l, ny = dy / l, o = (2 * BALL_R - l) / 2, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o;
    if (v > 0) { const j = v * .95; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; }
  }
  stepBall(b, dt) {
    if (b.mode === 'free') this.freeStep(b, dt);
    else if (b.mode === 'launch') this.launchStep(b, dt);
    else if (b.mode === 'ramp') this.rampStep(b, dt);
    // Sicherung: Hat niemand die Freigabe geplant (Fehler in Ton oder Anzeige), kommt die Kugel nach 4 s von selbst heraus
    else if (b.mode === 'held' && !b.outAt) { b.wait = (b.wait || 0) + dt; if (b.wait > 4) { b.outAt = this.t; if (!this.holes[b.hole]) b.hole = this.T.holes[0].id; } }
    else if (b.mode === 'held' && this.t >= b.outAt) {
      const h = this.holes[b.hole]; b.outAt = b.wait = 0; b.last = h.id; b.lastT = this.t;
      const k = h.swing && Math.random() < .5 ? -1 : 1; // swing: mal zum linken, mal zum rechten Flipper, nie senkrecht in die Mitte
      this.free(h.x, h.y, h.out[0] * k + rnd(9), h.out[1] + rnd(9)); this.emit('eject', h.id);
    }
  }
  launchStep(b, dt) {
    const T = this.T, p = railAt(T.launch, b.s); b.v += GRAV * p.dy * dt; b.s += b.v * dt;
    const q = railAt(T.launch, b.s); b.x = q.x; b.y = q.y; b.z = 0; b.vx = q.dx * b.v; b.vy = q.dy * b.v;
    if (b.v > 0) {
      if (q.y < T.CHUTE_EXIT_Y) b.passed = true;
      while (b.gates < T.SKILL_Y.length && q.y < T.SKILL_Y[b.gates]) this.emit('gate', b.gates++);
      if (b.s >= T.launch.len) { const v = Math.min(130, Math.max(45, b.v)); this.free(q.x - 1.4, q.y - .3, q.dx * v, q.dy * v); this.emit('deployed', b.gates); }
    } else if (b.passed && q.y >= T.CHUTE_EXIT_Y) { this.free(T.exit.x, T.exit.y, T.exit.vx + rnd(12), T.exit.vy); this.emit('deployed', b.gates); }
    else if (b.s <= 0) { b.mode = 'lane'; b.s = 0; b.v = 0; b.x = 95.7; b.y = 168; this.emit('back'); }
  }
  rampStep(b, dt) {
    const r = this.T.rails.find(r => r.id === b.rail), R = r.rail;
    // bergauf bremst eine Rampe stärker, als die Tischneigung hergibt: Schwache Schüsse rollen zurück
    const p = railAt(R, b.s); b.v += GRAV * (p.dy < 0 ? r.up : r.down) * p.dy * dt; b.v *= 1 - r.drag * dt; b.s += b.v * dt;
    const q = railAt(R, b.s); b.x = q.x + (b.ox || 0) * Math.max(0, 1 - Math.max(0, b.s) / 9); b.y = q.y; b.z = q.z; // seitlich eingetroffene Kugeln gleiten zur Mitte
    b.vx = q.dx * b.v; b.vy = q.dy * b.v;
    if (b.s >= R.len) { if (r.end) this.free(q.x, q.y, rnd(r.end.r), r.end.vy); else this.free(q.x, q.y, rnd(3), Math.min(60, b.v)); if (r.in.dir < 0) this.emit('ramp', r.tag); }
    else if (b.s <= 0) this.free(R.P[0][0] + (b.ox || 0), r.in.y + 1.8, rnd(4), Math.max(15, -b.v));
  }
  freeStep(b, dt) {
    const T = this.T; b.vy += GRAV * this.g * dt; b.vx += this.wind * dt; const d = 1 - .10 * dt; b.vx *= d; b.vy *= d;
    const sp = Math.hypot(b.vx, b.vy); if (sp > 480) { b.vx *= 480 / sp; b.vy *= 480 / sp; }
    // Strömung: zieht die Kugel entlang der Mittellinie mit
    if (T.currents && this.flow) for (const c of T.currents) { const l2 = c.dx * c.dx + c.dy * c.dy, t = ((b.x - c.x) * c.dx + (b.y - c.y) * c.dy) / l2; if (t < 0 || t > 1) continue; if (Math.hypot(b.x - c.x - c.dx * t, b.y - c.y - c.dy * t) < c.hw) { const k = c.f * this.flow * dt / Math.sqrt(l2); b.vx += c.dx * k; b.vy += c.dy * k; break; } }
    const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt;
    for (const s of this.near(b.x, b.y)) {
      if (!s.on || b.x < s.x0 || b.x > s.x1 || b.y < s.y0 || b.y > s.y1) continue;
      if (s.oneWay && (b.vx <= 0 || b.x > s.ax)) continue;
      if (s.flap && (b.x - s.ax) * s.nx + (b.y - s.ay) * s.ny < 0) continue;
      let t = ((b.x - s.ax) * s.dx + (b.y - s.ay) * s.dy) / s.l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const nx = b.x - s.ax - s.dx * t, ny = b.y - s.ay - s.dy * t, R = BALL_R + s.w, d2 = nx * nx + ny * ny;
      if (d2 >= R * R || d2 < 1e-9) continue;
      const v = this.bounce(b, nx, ny, Math.sqrt(d2), R, s.e, 0, 0);
      if (s.sling && v > 28 && t > .06 && t < .94 && !this.dead) { const l = Math.sqrt(d2); b.vx += nx / l * 95; b.vy += ny / l * 95; this.emit('sling', s.sling); }
      else if (s.target && v > 14) { if (s.drop) s.on = false; this.emit('target', s.target); }
      else if (v > 30) this.emit('wall', v);
    }
    // Wer zu lange oben zwischen den Bumpern pendelt, bekommt ab 4 s immer schwächere Stöße (ab 8 s keine) und fällt heraus
    if (T.fade(b.x, b.y)) b.top = (b.top || 0) + dt; else if (b.y > T.fadeEnd) b.top = 0; const power = Math.min(1, Math.max(0, (8 - (b.top || 0)) / 4));
    for (const c of this.bumpers) {
      const nx = b.x - c.x, ny = b.y - c.y, R = BALL_R + c.r, d2 = nx * nx + ny * ny;
      if (d2 >= R * R) continue;
      const l = Math.sqrt(d2) || 1, v = this.bounce(b, nx, ny, l, R, power < 1 ? .15 + .3 * power : .6, 0, 0);
      if (v > 2 && !this.dead) {
        const vn = (b.vx * nx + b.vy * ny) / l, want = 125 * power;
        if (vn < want) { b.vx += nx / l * (want - vn); b.vy += ny / l * (want - vn); }
        const a = rnd(.12), x = b.vx; b.vx = x * Math.cos(a) - b.vy * Math.sin(a); b.vy = x * Math.sin(a) + b.vy * Math.cos(a);
        c.hit = this.t; this.emit('bumper', c.id);
      }
    }
    for (const m of this.movers) {
      const nx = b.x - m.x, ny = b.y - m.y, R = BALL_R + m.r, l = Math.hypot(nx, ny); if (l >= R || !l) continue;
      const v = this.bounce(b, nx, ny, l, R, .75, m.vx, m.vy); if (v > 14 && this.t - m.hit > .25) { m.hit = this.t; this.emit('mover', m.id); }
    }
    if (this.block) {
      const c = T.blocker, nx = b.x - c.x, ny = b.y - c.y, R = BALL_R + c.r, l = Math.hypot(nx, ny);
      if (l < R && l) { this.bounce(b, nx, ny, l, R, .5, 0, 0); b.vx += nx / l * 60; b.vy = Math.min(b.vy, -130); this.emit('block'); }
    }
    for (const f of this.flip) {
      const cx = Math.cos(f.a) * f.dir, sy = Math.sin(f.a);
      let t = (b.x - f.x) * cx + (b.y - f.y) * sy; t = t < 0 ? 0 : t > f.len ? f.len : t;
      const px = cx * t, py2 = sy * t, nx = b.x - f.x - px, ny = b.y - f.y - py2, R = BALL_R + f.r + .5 * (1 - t / f.len), l = Math.hypot(nx, ny);
      if (l >= R || !l) continue;
      const w = f.w * f.dir;
      this.bounce(b, nx, ny, l, R, f.w ? .42 : .3, -w * py2, w * px);
    }
    // Kontakte
    const I = b.inside ||= {}; for (let i = 0; i < T.rolls.length; i++) { const r = T.rolls[i], dx = b.x - r.x, dy = b.y - r.y, on = dx * dx + dy * dy < r.r * r.r; if (on !== !!I[i]) { I[i] = on; if (on) this.emit('roll', r.id); } }
    for (const s of this.spin) if ((py - s.y) * (b.y - s.y) < 0 && Math.abs(b.x - s.x) < s.hw) { s.w = -b.vy * .28; s.a += .01; this.emit('flag', s.id); }
    for (const id in this.holes) {
      const h = this.holes[id]; if (!h.active || this.t < h.lock) continue;
      const dx = h.x - b.x, dy = h.y - b.y, l = Math.hypot(dx, dy) || 1;
      if (b.last === id && this.t - b.lastT < .9) continue;
      if (h.pull && l < h.pull) { const a = 900 * (1 - l / h.pull) + 160; b.vx += dx / l * a * dt; b.vy += dy / l * a * dt; b.vx *= 1 - 1.5 * dt; b.vy *= 1 - 1.5 * dt; }
      if (l < h.r && (!h.vmax || Math.hypot(b.vx, b.vy) < h.vmax)) { Object.assign(b, { mode: 'held', x: h.x, y: h.y, z: -1.4, vx: 0, vy: 0, outAt: 0, hole: id }); this.emit('hole', id); return; }
    }
    for (const r of T.rails) {
      const I = r.in; if (b.x < I.x0 - 1 || b.x > I.x1 + 1) continue;
      if (I.dir < 0 ? b.vy < -20 && py >= I.y && b.y < I.y : b.y > I.y && b.y < I.y + 3.2) { b.mode = 'ramp'; b.rail = r.id; b.s = 0; b.ox = b.x - r.rail.P[0][0]; b.v = I.dir < 0 ? Math.hypot(b.vx, b.vy) : Math.max(25, Math.min(80, b.vy)); b.top = 0; if (I.dir < 0) this.emit('rampIn', r.tag); return; }
    }
    if (!this.dead) for (const k of T.kickers) if (this.kick[k.id] && Math.abs(b.x - k.x) < 3.8 && b.y > k.y && b.y < k.y + 6) {
      b.x = k.x; b.y = k.y; b.vx = rnd(3); b.vy = -(265 + Math.random() * 45); this.kick[k.id] = false; this.emit('kicker', k.id);
    }
    if (b.y > 177 || b.x < -3 || b.x > 103 || b.y < -3 || !(b.x === b.x)) { b.gone = true; this.ball = null; this.emit(this.crowd?.some(o => !o.gone) ? 'lost' : 'drain'); return; }
    // Festsitzende Kugel löst sich von selbst (nicht, wenn sie absichtlich auf dem Flipper gehalten wird)
    if (sp < 6 && !this.flip.some(f => f.on)) { b.still += dt; if (b.still > 2.5) { b.still = 0; b.vx += rnd(70); b.vy -= 60; this.emit('unstick', [b.x, b.y]); } } else if (sp > 12) b.still = 0;
  }
  // Rückgabe: Aufprallgeschwindigkeit entlang der Normalen
  bounce(b, nx, ny, l, R, e, ux, uy) {
    nx /= l; ny /= l; b.x += nx * (R - l); b.y += ny * (R - l);
    const rx = b.vx - ux, ry = b.vy - uy, vn = rx * nx + ry * ny; if (vn >= 0) return 0;
    const k = -vn < 8 ? 0 : e, tx = -ny, ty = nx, vt = rx * tx + ry * ty, fr = .015 * -vn * Math.sign(vt), nt = Math.abs(fr) > Math.abs(vt) ? 0 : vt - fr;
    b.vx = ux + tx * nt - nx * vn * k; b.vy = uy + ty * nt - ny * vn * k; return -vn;
  }
}
