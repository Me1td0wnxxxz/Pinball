import * as THREE from '../vendor/three.module.min.js';
import { BALL_R } from './kit.js';
import { glowTex, swirlTex } from './art.js';
// Inseln und Innenwände bleiben flach, damit sie dahinter keine Löcher, Lampen und Kugeln verdecken
const ISLE = 2.4, WALL = 3.2;
// Kugel zuerst: heller als alles andere, mit dunklem Hof und Leuchtspur. Der Boden bleibt gedämpft (theme.dim), damit sie auch bei Night Shift heraussticht
const TRAIL = 9;
export const haloTex = () => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [k, a] of [[0, 0], [.43, 0], [.46, .92], [.64, .8], [.82, .4], [1, 0]]) r.addColorStop(k, `rgba(6,3,12,${a})`); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };
const X = x => x - 50, Z = y => y - 90, V3 = THREE.Vector3;

export class View {
  constructor(cv, board) {
    this.cv = cv; const r = this.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.pr = Math.min(devicePixelRatio || 1, 2); this.slow = 0; this.shakeA = 0; this.shakeX = 0;
    this.cam = new THREE.PerspectiveCamera(26, 1, 40, 900); this.setBoard(board);
  }
  // Tisch wechseln: alte Szene vollständig freigeben, neue aufbauen
  setBoard(B) {
    if (this.B === B) return;
    if (this.S) { const seen = new Set(), free = o => { if (o && !seen.has(o)) { seen.add(o); o.dispose?.(); } }; this.S.traverse(o => { free(o.geometry); for (const m of [].concat(o.material || [])) { free(m.map); free(m); } if (o.isInstancedMesh || o.isLight) free(o); }); free(this.envT); }
    this.B = B; this.T = B.T; this.S = new THREE.Scene(); this.party = 0; this.gv = null; this.build(); this.w = 0;
  }
  std(color, o = {}) { return new THREE.MeshStandardMaterial({ color, roughness: .45, metalness: .1, ...o }); }
  add(geo, mat, x = 0, y = 0, z = 0, sh = true) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = sh; m.receiveShadow = true; this.S.add(m); return m; }
  build() {
    const S = this.S, T = this.T, th = this.B.theme, big = this.r.capabilities.maxTextureSize >= 4096 && this.pr > 1 ? 20 : 14, tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    // Umgebung für Spiegelungen
    const es = new THREE.Scene(); es.background = new THREE.Color(th.env); const strip = (c, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(5), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
    strip(0xfff0dd, 0, 8, -3, 9, 2); strip(0xfff0dd, 0, 8, 4, 9, 1.4); strip(th.glow[0], -8, 3, 0, 6, 2); strip(th.glow[1], 8, 3, 0, 6, 2); const pm = new THREE.PMREMGenerator(this.r); this.envT = pm.fromScene(es, .03); S.environment = this.envT.texture; S.environmentIntensity = .75; pm.dispose(); es.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
    S.add(new THREE.HemisphereLight(...th.hemi, 1.5)); const sun = new THREE.DirectionalLight(0xfff1dc, 2.4); sun.position.set(-45, 130, -40); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -100, right: 100, top: 110, bottom: -110, near: 10, far: 330 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .3; S.add(sun);
    const metal = this.std(0xc9cfe2, { metalness: .85, roughness: .28 }), coral = this.std(th.trim, { roughness: .5 });
    // Spielfeld
    this.field = this.add(new THREE.PlaneGeometry(100, 180).rotateX(-Math.PI / 2), this.std(new THREE.Color().setScalar(th.dim), { map: tex(this.B.field(big)), roughness: .5, metalness: 0, envMapIntensity: .12 }), 0, 0, 0, false);
    // Gehäuse
    const cab = this.std(th.cab, { roughness: .4 }); for (const s of [-1, 1]) { this.add(new THREE.BoxGeometry(4, 12, 188), cab, s * 52, 1, 0); this.add(new THREE.BoxGeometry(.8, .8, 188), coral, s * 50.6, 7.2, 0); }
    this.add(new THREE.BoxGeometry(108, 13, 4), cab, 0, 1.5, -92); this.add(new THREE.BoxGeometry(108, 6, 4), cab, 0, -1, 92); this.add(new THREE.BoxGeometry(108, .8, .8), coral, 0, 2.3, 91);
    // Inseln, Slingshots
    const top = tex(this.B.tops(big)); top.repeat.set(1 / 100, 1 / 180); top.offset.set(.5, .5); const topM = this.std(new THREE.Color().setScalar(Math.min(1, th.dim * 1.35)), { map: top, roughness: .25 }), side = this.std(th.side, { metalness: .5, roughness: .35 });
    const ext = (pts, h, bev) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(X(p[0]), -Z(p[1])))); return new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: bev, bevelThickness: .3, bevelSize: .3, bevelSegments: 2 }).rotateX(-Math.PI / 2); };
    T.islands.forEach(p => this.add(ext(p, ISLE, true), [topM, side])); T.slings.forEach(s => this.add(ext(s.pts, 4, true), [topM, coral]));
    // Wände als Instanzen
    const segs = [], J = []; T.walls.forEach(w => w.pts.forEach((p, i) => { J.push([p, w.outer]); if (i) segs.push([w.pts[i - 1], p, w.outer]); }));
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new V3(0, 1, 0), wi = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), metal, segs.length), ji = new THREE.InstancedMesh(new THREE.CylinderGeometry(.5, .5, 1, 12), metal, J.length);
    segs.forEach(([a, b, o], i) => { const dx = b[0] - a[0], dy = b[1] - a[1], h = o ? 7 : WALL; wi.setMatrixAt(i, M.compose(new V3(X((a[0] + b[0]) / 2), h / 2, Z((a[1] + b[1]) / 2)), q.setFromAxisAngle(up, -Math.atan2(dy, dx)), new V3(Math.hypot(dx, dy), h, 1))); });
    J.forEach(([p, o], i) => { const h = o ? 7 : WALL; ji.setMatrixAt(i, M.compose(new V3(X(p[0]), h / 2, Z(p[1])), q.identity(), new V3(1, h, 1))); }); for (const m of [wi, ji]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; S.add(m); }
    // Bumper
    this.bump = T.bumpers.map(b => {
      const sk = th.bumper[b.g], x = X(b.x), z = Z(b.y), cap = this.std(th.levels[0], { emissive: th.levels[0], emissiveIntensity: .6, roughness: .3 }), g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
      const put = (geo, m, y) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.castShadow = true; g.add(o); return o; };
      put(new THREE.CylinderGeometry(b.r - .5, b.r, 4, 28), this.std(sk.body), 2); const ring = put(new THREE.TorusGeometry(b.r + .5, .5, 10, 32).rotateX(Math.PI / 2), metal, 3.6);
      put(new THREE.CylinderGeometry(b.r + .4, b.r + .9, 1.5, 32), cap, 5.6); const dome = put(new THREE.SphereGeometry(b.r * .62, 24, 12, 0, 7, 0, Math.PI / 2), this.std(sk.dome, { roughness: .25 }), 6.3); dome.scale.y = .7;
      return { b, cap, ring, b0: w => w.bumpers.find(o => o.id === b.id).hit || -9 };
    });
    // Ziele
    this.tg = T.targets.map(t => {
      const col = th.targets[t.g], m = this.std(col, { emissive: col, emissiveIntensity: .28 });
      const o = this.add(new THREE.BoxGeometry(Math.hypot(t.bx - t.ax, t.by - t.ay) + .3, 4, .9), m, X((t.ax + t.bx) / 2), 2.2, Z((t.ay + t.by) / 2)); o.rotation.y = -Math.atan2(t.by - t.ay, t.bx - t.ax); o.castShadow = false; return { t, o, m, h: 0 };
    });
    // Löcher
    const sw = tex(swirlTex()); this.holeM = {}; T.holes.forEach(h => {
      this.add(new THREE.CircleGeometry(h.r * .98, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x030108 }), X(h.x), .06, Z(h.y), false); const ring = this.add(new THREE.TorusGeometry(h.r + .1, .32, 8, 32).rotateX(Math.PI / 2), this.std(h.col, { emissive: h.col, emissiveIntensity: .7 }), X(h.x), .2, Z(h.y), false);
      const s = this.add(new THREE.CircleGeometry(h.r, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: sw, color: h.col, transparent: true, depthWrite: false }), X(h.x), .1, Z(h.y), false); this.holeM[h.id] = { s, ring };
    });
    // Flaggen
    this.fl = T.spinners.map(s => { const o = this.add(new THREE.BoxGeometry(s.hw * 2 - .6, 3.4, .25), [coral, coral, coral, coral, this.std(0xffdf8e, { side: 2 }), coral], X(s.x), 3, Z(s.y)); o.castShadow = false; this.add(new THREE.CylinderGeometry(.18, .18, s.hw * 2 + .8, 8).rotateZ(Math.PI / 2), metal, X(s.x), 3, Z(s.y), false); return o; });
    // Flipper
    this.flip = T.flippers.map(f => {
      const s = new THREE.Shape(), r0 = 1.8, r1 = 1.2; s.absarc(0, 0, r0, Math.PI / 2, -Math.PI / 2, false); s.absarc(f.len, 0, r1, -Math.PI / 2, Math.PI / 2, false);
      const g = new THREE.Group(), o = { curveSegments: 14, bevelEnabled: true, bevelThickness: .25, bevelSize: .1, bevelSegments: 2 }, body = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { ...o, depth: 2.4 }).rotateX(-Math.PI / 2), this.std(th.flipper, { roughness: .3, emissive: th.flipper, emissiveIntensity: .18 })); body.position.y = .7; g.add(body);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, .6, 20), metal); cap.position.y = 3.6; g.add(cap); g.position.set(X(f.x), 0, Z(f.y)); S.add(g); return g;
    });
    // Klappen: grün = zu, gelb blinkend = öffnet gleich, rot = offen
    this.flapM = T.flaps.map(f => { const L = Math.hypot(f.b[0] - f.a[0], f.b[1] - f.a[1]), m = this.std(0x52e86b, { emissive: 0x52e86b, emissiveIntensity: .7 }), g = new THREE.Group(), b = new THREE.Mesh(new THREE.BoxGeometry(L, 3.6, .9), m); b.position.set(L / 2, 2.2, 0); g.add(b); const pin = new THREE.Mesh(new THREE.CylinderGeometry(.8, .8, 5, 14), metal); pin.position.y = 2.5; g.add(pin); g.position.set(X(f.a[0]), 0, Z(f.a[1])); S.add(g);
      return { g, m, id: f.id, shut: -Math.atan2(f.b[1] - f.a[1], f.b[0] - f.a[0]), open: -Math.PI / 2, a: 0 }; });
    // Einbahn-Tore: am Ende des Startkanals und über der linken Bahn
    for (const [a, b] of [...(T.gates || []).map(o => [o.a, o.b]), T.oneway]) { const o = this.add(new THREE.BoxGeometry(Math.hypot(b[0] - a[0], b[1] - a[1]), 2.6, .5), this.std(0xfff2d6, { emissive: 0xfff2d6, emissiveIntensity: .35 }), X((a[0] + b[0]) / 2), 3.4, Z((a[1] + b[1]) / 2)); o.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]); }
    // Startrampe und Auslauf des Bumper-Decks: gläserne Bänder mit Metallholmen
    for (const { rail: R, look: [hw, op] } of T.rails) {
      const P = R.P, pos = [], col = [], idx = [], L = [], Rr = [], c0 = new THREE.Color(th.ramp[0]), c1 = new THREE.Color(th.ramp[1]); P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * hw, ny = dx / l * hw, y = p[2] + .15; pos.push(X(p[0] + nx), y, Z(p[1] + ny), X(p[0] - nx), y, Z(p[1] - ny)); const c = i % 6 < 3 ? c0 : c1; col.push(c.r, c.g, c.b, c.r, c.g, c.b); L.push(new V3(X(p[0] + nx), y + 1.6, Z(p[1] + ny))); Rr.push(new V3(X(p[0] - nx), y + 1.6, Z(p[1] - ny))); if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); } });
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); rg.setIndex(idx); rg.computeVertexNormals();
      this.add(rg, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, opacity: op * .6, side: 2, roughness: .4, metalness: 0, depthWrite: false }), 0, 0, 0, false).renderOrder = 5;
      [L, Rr].forEach(a => this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(a), 90, .3, 6), metal));
    }
    // Abflusssperre, Startfeder
    this.block = this.add(new THREE.CylinderGeometry(1.6, 1.7, 5, 20), this.std(0x52e86b, { emissive: 0x52e86b, emissiveIntensity: .6 }), X(T.blocker.x), -3, Z(T.blocker.y), false);
    this.rod = this.add(new THREE.CylinderGeometry(.6, .6, 14, 12).rotateX(Math.PI / 2), metal, X(95.7), 1.8, Z(177.2), false); this.knob = this.add(new THREE.CylinderGeometry(1.5, 1.5, 1.2, 20).rotateX(Math.PI / 2), coral, X(95.7), 1.8, Z(170.4), false);
    // Lampen
    const tri = new THREE.Shape([[0, 1.15], [1, -.75], [0, -.3], [-1, -.75]].map(p => new THREE.Vector2(...p))), basic = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o }), n = T.lamps.length;
    const di = new THREE.InstancedMesh(new THREE.CircleGeometry(1, 20).rotateX(-Math.PI / 2), basic({}), n), tr = new THREE.InstancedMesh(new THREE.ShapeGeometry(tri).rotateX(-Math.PI / 2), basic({}), n), gl = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), basic({ map: tex(glowTex()), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), n);
    const zero = new V3(0, 0, 0); T.lamps.forEach((l, i) => { const p = y => new V3(X(l.x), y, Z(l.y)), o = l.shape === 'o'; q.setFromAxisAngle(up, -l.rot * Math.PI / 180); di.setMatrixAt(i, M.compose(p(.08), q, o ? new V3(l.size, 1, l.size) : zero)); tr.setMatrixAt(i, M.compose(p(.08), q, o ? zero : new V3(l.size, 1, l.size))); gl.setMatrixAt(i, M.compose(p(.5), q, new V3(l.size * 3.2, 1, l.size * 3.2))); });
    this.lm = [di, tr, gl]; this.lm.forEach(m => { m.frustumCulled = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); S.add(m); }); gl.renderOrder = 3; this.lc = T.lamps.map(l => new THREE.Color(l.col)); this.lv = T.lamps.map(() => 0);
    // Kugel
    const bg = new THREE.SphereGeometry(BALL_R, 32, 20), bm = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .3, roughness: .18, envMapIntensity: 1.2, emissive: 0xfff6e6, emissiveIntensity: .5, toneMapped: false }), hm = new THREE.SpriteMaterial({ map: tex(haloTex()), transparent: true, depthWrite: false, depthTest: false, toneMapped: false }), sg = new THREE.PlaneGeometry(6.4, 6.4).rotateX(-Math.PI / 2), sm = new THREE.MeshBasicMaterial({ map: tex(glowTex()), color: 0, transparent: true, opacity: .8, depthWrite: false });
    this.balls = Array.from({ length: 5 }, () => { const o = this.add(bg, bm, 0, 0, 0, false), s = this.add(sg, sm, 0, 0, 0, false); const h = new THREE.Sprite(hm); h.scale.setScalar(BALL_R * 4.5); h.renderOrder = 6; S.add(h); o.receiveShadow = false; s.renderOrder = 2; o.visible = s.visible = h.visible = false; return { o, s, h, tr: [] }; });
    this.trail = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tex(glowTex()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }), 5 * TRAIL); this.trail.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(15 * TRAIL), 3); this.trail.frustumCulled = false; this.trail.renderOrder = 7; S.add(this.trail);
    // Funken
    this.pn = 90; this.pp = new Float32Array(this.pn * 3).fill(-999); this.pv = Array.from({ length: this.pn }, () => ({ l: 0 })); this.pi = 0; const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3));
    this.pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffd98a, size: 2.2, map: tex(glowTex()), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); this.pts.frustumCulled = false; S.add(this.pts);
    // Eigene Kulissen des Tisches; liefert eine Funktion, die sie jedes Bild bewegt
    this.decor = this.B.decor?.({ THREE, S, X, Z, T, tex, std: (c, o) => this.std(c, o), add: (...a) => this.add(...a), ext, top: ISLE + .3, calm: this.calm });
    // Statische Schatten nur einmal berechnen
    this.block.visible = false; this.r.shadowMap.autoUpdate = false; this.r.shadowMap.needsUpdate = true;
  }
  spark(id, n = 7) {
    if (this.calm) return; const T = this.T, b = T.bumpers.find(b => b.id === id) || window.game?.w.movers.find(m => m.id === id), t = T.targets.find(t => t.id === id); if (!b && !t) return; const x = b ? b.x : (t.ax + t.bx) / 2, y = b ? b.y : (t.ay + t.by) / 2, k = this.tg.find(o => o.t.id === id); if (k) k.h = 1;
    for (let i = 0; i < n; i++) { const p = this.pi++ % this.pn, a = Math.random() * 6.28, v = 18 + Math.random() * 30; this.pp.set([X(x), 5, Z(y)], p * 3); this.pv[p] = { l: .5, x: Math.cos(a) * v, y: 18 + Math.random() * 25, z: Math.sin(a) * v }; }
  }
  celebrate() { for (const b of this.T.bumpers) this.spark(b.id, 12); this.party = 2.5; }
  shake(a, x = 0) { if (this.calm) return; this.shakeA = Math.max(this.shakeA, a); this.shakeX = x; }
  // Nach einem WebGL-Verlust: Schatten neu backen, Größe neu setzen
  restore() { this.r.shadowMap.needsUpdate = true; this.resize(); }
  // Kamera so wählen, dass der ganze Tisch den Platz möglichst ausfüllt
  resize() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.w = w; this.h = h; this.r.setPixelRatio(this.pr); this.r.setSize(w, h, false);
    const cam = this.cam, box = []; for (const x of [-52.5, 52.5]) for (const z of [-93, 93]) for (const y of [0, 6]) if (z < 0 || y === 0) box.push(new V3(x, y, z)); cam.aspect = w / h; let best = null;
    for (let deg = 48; deg <= 72; deg += 2) {
      const a = deg * Math.PI / 180; let lo = 150, hi = 1600, sh; const fit = d => { cam.position.set(0, Math.sin(a) * d, Math.cos(a) * d); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); cam.clearViewOffset(); cam.updateProjectionMatrix(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const p of box) { const v = p.clone().project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } sh = (y0 + y1) / 2; return x1 - x0 < 1.98 && y1 - y0 < 1.98; };
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; fit(m) ? hi = m : lo = m; } fit(hi); const k = hi * (1 + (deg - 48) * .004); if (!best || k < best.k) best = { k, d: hi, a, sh };
    }
    cam.far = best.d + 300; cam.near = Math.max(10, best.d - 200); this.base = new V3(0, Math.sin(best.a) * best.d, Math.cos(best.a) * best.d); cam.position.copy(this.base); cam.lookAt(0, 0, 0); this.sh = best.sh; cam.updateProjectionMatrix(); cam.projectionMatrix.elements[9] += best.sh; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }
  // Leuchtspur: die letzten Bilder der Kugel, nach hinten kleiner und dunkler
  tail(tr, i, b) {
    const l = tr[0]; if (!b || b.mode === 'held' || this.calm) tr.length = 0; else { if (l && Math.hypot(b.x - l[0], b.y - l[1]) > 16) tr.length = 0; tr.unshift([b.x, b.y, b.z]); if (tr.length > TRAIL) tr.pop(); }
    const M = new THREE.Matrix4(), c = new THREE.Color(); for (let k = 0; k < TRAIL; k++) { const p = tr[k], f = p && k ? 1 - k / TRAIL : 0, far = f && Math.hypot(p[0] - b.x, p[1] - b.y) > BALL_R * .9; M.makeScale(far ? BALL_R * (.5 + f) : 0, 1, far ? BALL_R * (.5 + f) : 0); if (far) M.setPosition(X(p[0]), .6 + p[2], Z(p[1])); this.trail.setMatrixAt(i * TRAIL + k, M); this.trail.setColorAt(i * TRAIL + k, c.setRGB(1, .86, .6).multiplyScalar(f * .8)); }
    this.trail.instanceMatrix.needsUpdate = this.trail.instanceColor.needsUpdate = true;
  }
  frame(G, dt, pull) {
    if (this.cv.clientWidth !== this.w || this.cv.clientHeight !== this.h) this.resize(); const T = this.T, w = G.w, t = G.over ? performance.now() / 1000 : w.t, b = w.ball, all = w.balls;
    this.balls.forEach(({ o, s, h, tr }, i) => { const b = all[i]; o.visible = h.visible = !!b; this.tail(tr, i, b); s.visible = !!b && b.mode !== 'held'; if (b) { o.position.set(X(b.x), BALL_R + b.z, Z(b.y)); h.position.copy(o.position); s.position.set(X(b.x) + .8, Math.max(.12, b.z + .25), Z(b.y) + .5); } });
    this.flip.forEach((g, i) => { const a = w.flip[i].a; g.rotation.y = i ? Math.PI + a : -a; });
    this.bump.forEach(o => { const v = this.B.theme.levels[G.s && G.p ? G.bumpLevel(o.b.g) : 0], h = Math.max(0, 1 - (w.t - o.b0(w)) / .16); o.cap.color.setHex(v); o.cap.emissive.setHex(v); o.cap.emissiveIntensity = .55 + h * 2.4; o.ring.position.y = 3.6 - h * 2; });
    for (const f of this.flapM) { const s = w.flaps[f.id]; f.a += ((s.on ? 1 : 0) - f.a) * Math.min(1, dt * 16); f.g.rotation.y = f.open + (f.shut - f.open) * f.a; const c = !s.on ? 0xff4436 : s.warn && Math.sin(w.t * 18) > 0 ? 0xffd23f : 0x52e86b; f.m.color.setHex(c); f.m.emissive.setHex(c); }
    for (const k of this.tg) { k.h = Math.max(0, k.h - dt * 4); const up = w.targets[k.t.id].on ? 2.2 : -2.1; k.o.position.y += (up - k.o.position.y) * Math.min(1, dt * 22); k.m.emissiveIntensity = .28 + k.h * 2; }
    this.fl.forEach((o, i) => { o.rotation.x = w.spin[i].a; }); for (const id in this.holeM) { const on = w.holes[id].active && w.t >= w.holes[id].lock, m = this.holeM[id]; m.s.visible = on; m.s.rotation.y -= dt * 3; m.ring.material.emissiveIntensity = on ? .7 : .1; }
    this.block.visible = w.block; if (w.block) this.block.position.y = 2; const p = b && b.mode === 'lane' ? pull * 5 : 0; this.rod.position.z = Z(177.2) + p; this.knob.position.z = Z(170.4) + p;
    this.decor?.(G, dt, t);
    // Lampen: weich nachglimmend
    this.party = Math.max(0, (this.party || 0) - dt); const col = new THREE.Color(), bl = Math.sin(t * 13) > -.2; T.lamps.forEach((l, i) => {
      const s = G.L[l.id]; let on = s.bl > w.t ? bl : s.on; if (G.over) on = Math.sin(t * 2.4 - Math.hypot(l.x - 47, l.y - 118) * .16) > .45 && !l.id.startsWith('go_'); else if (this.party) on = Math.sin(t * 16 - l.y * .2) > 0;
      const v = this.lv[i] += ((on ? 1 : 0) - this.lv[i]) * Math.min(1, dt * (on ? 40 : 14)), go = l.id.startsWith('go_'), hide = go ? 0 : .2; if (go && this.gv?.[i] !== (v > .04)) { (this.gv ||= {})[i] = v > .04; const k = v > .04 ? l.size : 0; this.lm[1].setMatrixAt(i, new THREE.Matrix4().compose(new V3(X(l.x), .08, Z(l.y)), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), -l.rot * Math.PI / 180), new V3(k, 1, k))); this.lm[1].instanceMatrix.needsUpdate = true; } col.copy(this.lc[i]).multiplyScalar(hide + v * .95); this.lm[0].setColorAt(i, col); this.lm[1].setColorAt(i, col); col.copy(this.lc[i]).multiplyScalar(v * .75); this.lm[2].setColorAt(i, col);
    }); this.lm.forEach(m => m.instanceColor.needsUpdate = true);
    this.pv.forEach((p, i) => { if (p.l <= 0) return; p.l -= dt; p.y -= 90 * dt; const k = i * 3; if (p.l <= 0) this.pp[k + 1] = -999; else { this.pp[k] += p.x * dt; this.pp[k + 1] += p.y * dt; this.pp[k + 2] += p.z * dt; } }); this.pts.geometry.attributes.position.needsUpdate = true;
    if (this.base) { this.shakeA = Math.max(0, this.shakeA - dt * 5); const a = this.shakeA; this.cam.position.set(this.base.x + a * (this.shakeX * 2.2 + Math.sin(t * 90) * .5), this.base.y, this.base.z + a * Math.cos(t * 75) * 1.2); }
    // Zu langsam? Auflösung stufenweise senken
    if (dt > .026) this.slow++; else this.slow = Math.max(0, this.slow - .5); if (this.slow > 70 && this.pr > 1) { this.pr = Math.max(1, this.pr - .35); this.slow = 0; this.resize(); }
    this.r.render(this.S, this.cam);
  }
}
