import { BOARDS } from './boards/index.js';
import { MULT, fmt } from './core.js';
import { DT } from './physics.js';
import { View } from './render.js';
import * as A from './audio.js';
import * as O from './online.js';
const $ = id => document.getElementById(id), KEY = 'orbit-cadet';
// Gespeichertes nie blind übernehmen: Browserdaten können alt, defekt oder manipuliert sein
const int = (v, lo, hi, d = lo) => Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : d, str = O.clean;
const boardOf = v => Object.hasOwn(BOARDS, v) ? v : 'space'; let B = BOARDS.space;
const store = { board: 'space', scores: [], opt: { sound: true, music: true, vib: true }, name: '', game: null, pending: [] };
const readScores = a => !Array.isArray(a) ? [] : a.filter(e => e && Number.isFinite(e.score) && e.score > 0).map(e => ({ name: str(e.name, 14) || 'Unbekannt', score: int(e.score, 0, 1e15), rank: Object.values(BOARDS).some(b => b.ranks.includes(e.rank)) ? e.rank : '', board: boardOf(e.board) })).sort((a, b) => b.score - a.score).filter((n => e => (n[e.board] = (n[e.board] || 0) + 1) <= 10)({}));
const scoresOf = id => store.scores.filter(e => e.board === id);
const readPending = a => !Array.isArray(a) ? [] : a.filter(e => e && /^[\da-f-]{36}$/i.test(e.id) && str(e.name, 14) && Number.isFinite(e.score) && e.score > 0).map(e => ({ id: e.id, name: str(e.name, 14), score: int(e.score, 1, 1e11), rank: int(e.rank, 1, 9), board: boardOf(e.board) })).slice(-20);
try {
  const s = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k in store.opt) if (typeof s.opt?.[k] === 'boolean') store.opt[k] = s.opt[k]; store.name = str(s.name, 14); store.board = boardOf(s.board);
  store.scores = readScores(s.scores); store.pending = readPending(s.pending);
  const g = s.game; if (g && Array.isArray(g.players) && g.players.length >= 1 && g.players.length <= 4 && g.players.every(p => p && typeof p === 'object')) {
    const ps = g.players.map((p, i) => ({ no: i + 1, score: int(p.score, 0, 1e15), rank: int(p.rank, 1, 9), prog: int(p.prog, 0, 17), balls: int(p.balls, 0, 3), extra: int(p.extra, 0, 99), given: int(p.given, 0, 99), bonus: int(p.bonus, 25000, 5e6), jackpot: int(p.jackpot, 20000, 5e6), hold: p.hold === true, a: int(p.a, 0, 99), b: int(p.b, 0, 999), c: int(p.c, 0, 255) })), cur = int(g.cur, 0, ps.length - 1);
    if (ps[cur].balls > 0) store.game = { board: boardOf(g.board), cur, players: ps };
  }
} catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
// Zweiter Tab: dessen Bestenliste übernehmen, statt sie beim nächsten Speichern zu überschreiben
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const s = JSON.parse(e.newValue); store.scores = readScores(s.scores); store.pending = readPending(s.pending); if (!$('scores').hidden) drawScores(); } catch {} });
let hold = 0, guard = 0, view, ready = false, armed = 0, overTimer = 0, crashes = 0, paused = true, infoEnd = 0, charge = 0, shown = 0, wake, queue = [];
const now = () => performance.now() / 1000;

const ui = {
  info(t, d) { $('info').textContent = t; infoEnd = now() + d; },
  big(t) { const b = $('big'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); },
  sound(n, a) { try { A.sound(n, a); } catch (e) { console.warn(e); } }, music: m => A.music(m), vib(ms) { if (store.opt.vib) navigator.vibrate?.(ms); },
  spark: id => view?.spark(id), shake: (a, x) => view?.shake(a, x), celebrate(v) { view?.celebrate(); ui.big(`Mission erfüllt! +${fmt(v)}`); }, sync() { shown = G.p.score; keep(); },
  gameOver(ps) { mine = null; queue = ps.filter(p => p.score > 0 && (O.enabled || scoresOf(B.id).length < 10 || p.score > scoresOf(B.id).at(-1).score)).map(p => ({ no: p.no, score: p.score, rank: B.ranks[p.rank - 1], board: B.id })); lb = B.id; store.game = null; save(); overTimer = setTimeout(() => { overTimer = 0; paused = true; menu(false); showScores(); guard = now() + .6; }, 1400); },
};
let G = new B.Game(ui);
// Tisch wechseln: neue Regeln, neue Szene, eigene Farben und Musik
function setBoard(id) {
  if (B.id === id && document.documentElement.dataset.board === id) return true; const N = BOARDS[id];
  // Erst die Grafik: Klappt sie nicht, bleibt der bisherige Tisch vollständig stehen
  try { view?.setBoard(N); view?.resize(); } catch (e) { console.error(e); try { view.setBoard(B); view.resize(); } catch {} pick(B.id); $('menuText').textContent = `${N.name} lässt sich gerade nicht laden.`; return false; }
  B = N; if (G.T !== B.T) G = window.game = new B.Game(ui); A.style(id);
  document.documentElement.dataset.board = id; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--deep').trim() || '#160b33'; document.title = B.id === 'space' ? 'Orbit Cadet Pinball' : `${B.name} · Orbit Cadet Pinball`; for (const e of document.querySelectorAll('.logo')) e.innerHTML = `${B.logo[0]} <b>${B.logo[1]}</b>`; for (const k in cache) delete cache[k]; return true;
}
const picked = () => document.querySelector('[name=board]:checked')?.value || 'space', pick = id => { const r = document.querySelector(`[name=board][value=${id}]`); if (r) r.checked = true; help(id); };
function help(id) { document.querySelectorAll('[data-help]').forEach(e => { e.hidden = e.dataset.help !== id; }); $('missions').innerHTML = BOARDS[id].missions(); }
// Spielstand sichern: ein Neuladen oder ein vom Handy beendeter Tab kostet nur die laufende Kugel
const keep = () => { store.game = G.over || !G.players.length ? null : { board: B.id, cur: G.cur, players: G.players }; save(); };

// ---- Eingabe: jede Quelle (Finger, Taste) hält einen Flipper unabhängig
const held = { L: new Set(), R: new Set() };
const flip = (s, src, on) => { on ? held[s].add(src) : held[s].delete(src); G.flipper(s, held[s].size > 0); };
const releaseAll = () => { for (const s of 'LR') { held[s].clear(); G.flipper(s, false); } charge = 0; };
const inLane = () => G.w.ball?.mode === 'lane' && !G.over && !paused;
const pullStart = () => { if (!inLane() || charge) return false; charge = now(); return true; };
const pull = () => charge ? Math.min(1, (now() - charge) / 1.5) : 0;
const pullEnd = () => { if (charge) { const p = pull(); charge = 0; if (inLane()) G.plunge(p); } };

const KM = { KeyZ: 'L', ArrowLeft: 'L', ShiftLeft: 'L', KeyA: 'L', Slash: 'R', ArrowRight: 'R', ShiftRight: 'R', KeyD: 'R' };
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || !ready) return; if (e.target.id === 'name' && e.code !== 'Escape') return; A.unlock();
  if (['KeyP', 'F3', 'Escape'].includes(e.code)) { e.preventDefault(); if (e.repeat) return; if (!$('help').hidden || !$('scores').hidden) return closeSheets(); return G.over ? null : paused ? resume() : pause(); }
  if (e.code === 'F2') { e.preventDefault(); if (e.repeat) return; return G.over ? begin() : (closeSheets(), pause(), arm()); } if (paused) return;
  const s = KM[e.code]; if (s) { e.preventDefault(); if (!e.repeat) flip(s, e.code, true); }
  else if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) pullStart(); }
  else if (!e.repeat) { if (e.code === 'KeyX') G.nudge(1, 0); if (e.code === 'Period') G.nudge(-1, 0); if (e.code === 'ArrowUp') { e.preventDefault(); G.nudge(0, -1); } }
});
addEventListener('keyup', e => { const s = KM[e.code]; if (s) flip(s, e.code, false); if (e.code === 'Space' || e.code === 'ArrowDown') pullEnd(); });
addEventListener('blur', () => { releaseAll(); plungeId = null; });
const down = e => {
  A.unlock(); if (paused || e.button) return; const n = e.target.closest('[data-n]'); if (n) { G.nudge(...n.dataset.n.split(',').map(Number)); return e.preventDefault(); }
  if (e.target.closest('#plunger')) { e.preventDefault(); if (pullStart()) plungeId = e.pointerId; return; }
  if (e.target.closest('#hud')) return; e.preventDefault(); const r = $('stage').getBoundingClientRect(); flip(e.clientX < r.left + r.width / 2 ? 'L' : 'R', e.pointerId, true);
};
let plungeId = null; const up = e => { flip('L', e.pointerId, false); flip('R', e.pointerId, false); if (e.pointerId === plungeId) { plungeId = null; pullEnd(); } };
$('app').addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
$('app').addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('#menuBtn')) e.preventDefault(); }, { passive: false }); addEventListener('contextmenu', e => { if (e.target.id !== 'name') e.preventDefault(); });
// Die Bestenliste erscheint, während noch auf die Flipper getippt wird: Tipper der ersten Momente zählen nicht
$('scores').addEventListener('click', e => { if (now() < guard) { e.preventDefault(); e.stopPropagation(); } }, true); addEventListener('gesturestart', e => e.preventDefault());

// ---- Menü
function menu(resumable) { armed = 0; $('menu').hidden = false; $('resume').hidden = !resumable; $('play').textContent = resumable ? 'Neues Spiel' : 'Spiel starten'; $('play').classList.toggle('main', !resumable); $('menuText').textContent = resumable ? 'Pause' : B.tag; if (ready) pick(B.id); sheets(); if (store.pending.length) loadWorld(); }
function pause() { if (paused || G.over) return; paused = true; releaseAll(); keep(); menu(true); A.suspend(); unlockScreen(); }
function resume() {
  if (!ready) return; if (!G.players.length && store.game) { clearTimeout(overTimer); if (!setBoard(store.game.board)) return; G.restore(store.game); shown = G.p.score; }
  if (G.over || !G.players.length) return; closeSheets(); $('menu').hidden = true; sheets(); paused = false; prev = performance.now(); acc = 0; A.unlock();
  // Kugel unterwegs: erst die Finger sortieren lassen
  hold = 0; if (G.w.ball && G.w.ball.mode !== 'lane') { hold = now() + 1.5; ui.big('Gleich geht’s weiter'); } lock(); document.activeElement?.blur(); }
// Laufendes Spiel nur nach zweitem Tippen verwerfen
function arm() { if (!armed) armedAt = now(); armed = now() + 4; $('play').textContent = 'Wirklich? Spiel geht verloren'; setTimeout(() => { if (armed && now() >= armed) disarm(); }, 4100); }
function disarm() { armed = 0; if (!$('resume').hidden) $('play').textContent = 'Neues Spiel'; }
function begin() {
  if (!ready) return; clearTimeout(overTimer); overTimer = 0; flushQueue(); closeSheets(); armed = 0; A.unlock(); A.music(0); releaseAll(); hold = 0; const id = picked(); if (id !== B.id) setBoard(id); store.board = B.id; G.start(+document.querySelector('[name=n]:checked').value); $('menu').hidden = true; sheets(); paused = false; shown = 0; prev = performance.now(); acc = 0; $('info').textContent = ''; lock(); document.activeElement?.blur(); }
// Offene Dialoge: nur der oberste ist bedienbar, der Fokus kehrt beim Schließen zurück
let armedAt = 0, opener = null, topSheet = null;
function sheets() {
  const top = ['help', 'scores', 'menu'].map($).find(e => !e.hidden) || null; for (const e of [$('app'), $('menu'), $('scores'), $('help')]) e.inert = !!top && e !== top;
  if (top === topSheet) return; topSheet = top; if (!top) return; const back = top.id === 'menu' && opener; opener = back ? null : opener; (back || top.querySelector('.card')).focus({ preventScroll: true });
}
function openSheet(id) { opener = document.activeElement?.closest?.('#menu button') || null; $(id).hidden = false; $(id).scrollTop = 0; sheets(); }
function closeSheets() { if (!$('scores').hidden) flushQueue(); $('help').hidden = $('scores').hidden = true; sheets(); }
async function lock() { if (wake && !wake.released) return; try { wake = await navigator.wakeLock?.request('screen'); if (paused) unlockScreen(); } catch {} }
function unlockScreen() { wake?.release?.().catch(() => {}); wake = null; }
$('play').onclick = () => { if ($('resume').hidden || armed && now() < armed && now() > armedAt + .4) begin(); else if (!armed || now() >= armed) { armed = 0; arm(); } }; $('resume').onclick = resume; $('menuBtn').onclick = () => G.over ? menu(false) : pause();
$('bHelp').onclick = () => { openSheet('help'); }; $('bScores').onclick = () => { lb = picked(); openSheet('scores'); showScores(); }; const deep = () => { const m = /^#bestenliste(?:-(\w+))?$/.exec(location.hash); if (!m || !ready || !paused) return; $('help').hidden = true; if (queue.length) return; const id = boardOf(m[1]); if ($('scores').hidden) openSheet('scores'); lb = id; showScores(); }; addEventListener('hashchange', deep);
document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheets);
if (document.documentElement.requestFullscreen) $('bFull').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }; else $('bFull').hidden = true;
for (const [id, k] of [['oSound', 'sound'], ['oMusic', 'music'], ['oVib', 'vib']]) { $(id).checked = store.opt[k]; $(id).onchange = e => { store.opt[k] = e.target.checked; A.setAudio(store.opt); save(); }; } A.setAudio(store.opt); if (!navigator.vibrate) $('oVib').parentNode.hidden = true;
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); A.suspend(); } });
addEventListener('pagehide', () => { if (G.players.length) keep(); });
if (document.fullscreenEnabled === false) $('bFull').hidden = true; document.addEventListener('fullscreenchange', () => { $('bFull').textContent = document.fullscreenElement ? 'Vollbild aus' : 'Vollbild'; });

// ---- Bestenlisten: „Weltweit“ (falls eingerichtet) und „Dieses Gerät“
// lb = Tisch, dessen Liste gerade gezeigt wird
let tab = O.enabled ? 'world' : 'local', lb = 'space', worlds = {}, wState = {}, loading = '', mine = null, sending = null;
const link = () => { const id = mine ? mine.board : lb; return location.href.split('#')[0] + '#bestenliste' + (id === 'space' ? '' : '-' + id); };
function showScores(me) {
  $('scores').hidden = false; sheets(); const q = queue[0]; if (q) lb = q.board; $('entry').hidden = !q; if (me) mine = me;
  if (q) { $('entry').querySelector('label').textContent = `Spieler ${q.no}: ${fmt(q.score)} Punkte. Dein Name`; $('name').value = store.name; }
  drawScores(); if (O.enabled) loadWorld();
}
function drawScores() {
  const w = tab === 'world', world = worlds[lb], list = w ? world || [] : scoresOf(lb), T = $('table'); document.querySelectorAll('[name=tab]').forEach(r => r.checked = r.value === tab); document.querySelectorAll('[name=lb]').forEach(r => r.checked = r.value === lb); T.textContent = '';
  $('worldInfo').textContent = !w ? '' : wState[lb] || (store.pending.some(e => e.board === lb) ? 'Dein Ergebnis wird übertragen, sobald die Verbindung steht.' : ''); $('retry').hidden = !(w && wState[lb] && !sending);
  if (!list.length && !(w && !world)) { const li = document.createElement('li'); li.textContent = 'Noch keine Einträge. Hol dir den ersten!'; T.append(li); }
  list.forEach((s, i) => { const li = document.createElement('li'), a = document.createElement('span'), r = document.createElement('small'), b = document.createElement('b'); a.textContent = `${i + 1}. ${s.name}`; r.textContent = w ? BOARDS[lb].ranks[s.rank - 1] : s.rank; b.textContent = fmt(s.score); if (mine && (w ? s.id === mine.id : s === mine || s.name === mine.name && s.score === mine.score)) li.className = 'me'; li.append(a, r, b); T.append(li); });
  const me = T.querySelector('.me'); if (me) { const a = me.getBoundingClientRect(), b = T.getBoundingClientRect(); if (a.bottom > b.bottom || a.top < b.top) T.scrollTop += a.top - b.top - (b.height - a.height) / 2; }
  $('share').textContent = mine ? 'Mein Ergebnis teilen' : 'Bestenliste teilen'; $('place').hidden = !mine?.place || mine.board !== lb; if (mine?.place) $('place').textContent = `Platz ${fmt(mine.place)} weltweit`;
}
// Offene Ergebnisse senden. Nur vom Server abgelehnte (400) werden verworfen, alles andere bleibt für später liegen.
async function sendPending() {
  for (const e of [...store.pending]) {
    try { const place = await O.submit(e); if (mine?.id === e.id && Number.isFinite(place)) mine.place = place; }
    catch (x) { if (x.status === 404 && e.board !== 'space') continue; if (x.status !== 400) throw x; } // 404: Datenbank kennt die neuen Tische noch nicht, Ergebnis aufheben
    store.pending = store.pending.filter(p => p !== e); save();
  }
}
function loadWorld() {
  if (!O.enabled) return;
  // Läuft schon eine Abfrage für einen anderen Tisch, kommt dieser danach dran
  if (sending) { if (lb !== loading) { wState[lb] = 'Lade weltweite Bestenliste …'; drawScores(); } return sending.then(() => { if (!sending && (lb !== loading || store.pending.some(e => e.board === 'space') && !wState[lb])) loadWorld(); }); }
  const id = loading = lb; wState[id] = 'Lade weltweite Bestenliste …';
  sending = (async () => { let err = null; try { await sendPending(); } catch (e) { err = e; } try { worlds[id] = await O.top(id); } catch (e) { err = e; }
    wState[id] = !err ? '' : err.status === 404 && id !== 'space' ? 'Für diesen Tisch ist die weltweite Liste noch nicht eingerichtet. Deine Ergebnisse sind gesichert.' : err.status === 429 ? 'Gerade viel los. Dein Ergebnis ist gesichert und wird später eingetragen.' : navigator.onLine === false ? 'Du bist offline. Ergebnisse werden später übertragen.' : 'Weltweite Bestenliste ist gerade nicht erreichbar.' + (store.pending.length ? ' Dein Ergebnis ist gesichert.' : ''); })().finally(() => { sending = null; drawScores(); });
  drawScores();
}
function enter(q, name) { const s = { name: name || `Spieler ${q.no}`, score: q.score, rank: q.rank, board: q.board }; store.scores.push(s); store.scores.sort((a, b) => b.score - a.score); const out = scoresOf(q.board)[10]; store.scores = store.scores.filter(e => e !== out); save(); return s; }
// Nicht eingetragene Bestwerte bleiben lokal erhalten. Weltweit geht nur, was jemand bewusst abschickt.
function flushQueue() { const n = str($('name').value, 14); if (queue.length && n && !$('scores').hidden) { store.name = n; enter(queue.shift(), n); } while (queue.length) enter(queue.shift(), queue.length || G.players.length > 1 ? '' : store.name); }
$('entry').onsubmit = e => {
  e.preventDefault(); const q = queue.shift(); if (!q) return; const n = str($('name').value, 14); if (n) store.name = n; const s = enter(q, n);
  if (O.enabled && $('oWorld').checked) { s.id = O.newId(); store.pending.push({ id: s.id, name: s.name, score: s.score, rank: BOARDS[s.board].ranks.indexOf(s.rank) + 1, board: s.board }); store.pending = store.pending.slice(-20); save(); tab = 'world'; }
  $('name').blur(); showScores(s); $('scores').querySelector('.card').focus({ preventScroll: true });
};
document.querySelectorAll('[name=tab]').forEach(r => r.onchange = () => { tab = r.value; drawScores(); if (tab === 'world' && !worlds[lb]) loadWorld(); });
const showList = id => { lb = id; if (sending === null) wState[id] = ''; drawScores(); if (tab === 'world') loadWorld(); }; $('retry').onclick = loadWorld;
$('share').onclick = async () => {
  const text = mine ? `Ich habe ${fmt(mine.score)} Punkte auf dem Tisch „${BOARDS[mine.board].name}“ bei Orbit Cadet Pinball geschafft (${mine.rank}${mine.place ? `, Platz ${mine.place} weltweit` : ''}). Schlägst du mich?` : `Orbit Cadet Pinball: Schaffst du es in die Bestenliste${lb === 'space' ? '' : ` auf dem Tisch „${BOARDS[lb].name}“`}?`, b = $('share'), say = t => { b.textContent = t; setTimeout(drawScores, 2500); };
  if (navigator.share) try { return await navigator.share({ title: 'Orbit Cadet Pinball', text, url: link() }); } catch (e) { if (e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(`${text} ${link()}`); say('Text und Link kopiert'); } catch { $('worldInfo').textContent = `${text} ${link()}`; }
};
if (O.enabled) { $('tabs').hidden = $('worldOpt').hidden = false; addEventListener('online', () => { if (store.pending.length) loadWorld(); }); }
// ---- Tischauswahl: kleine Vorschau aus der echten Tischgrafik
function chooser() {
  for (const b of Object.values(BOARDS)) {
    const l = document.createElement('label'), r = document.createElement('input'), box = document.createElement('span'), n = document.createElement('b'); r.type = 'radio'; r.name = 'board'; r.value = b.id; n.textContent = b.name;
    const c = b.field(1.6), top = b.tops(1.6), g = c.getContext('2d'); g.save(); g.globalAlpha = 1; for (const p of [...b.T.islands, ...b.T.slings.map(s => s.pts)]) { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.save(); g.clip(); g.drawImage(top, 0, 0, 100, 180); g.restore(); } g.restore(); c.setAttribute('aria-hidden', 'true');
    r.onchange = () => { help(b.id); if ($('resume').hidden) { if (!setBoard(b.id)) return; store.board = b.id; save(); $('menuText').textContent = b.tag; } else { disarm(); $('play').textContent = 'Neues Spiel: ' + b.name; } };
    box.append(c, n); l.append(r, box); $('boards').append(l);
    const l2 = document.createElement('label'), r2 = document.createElement('input'), t2 = document.createElement('span'); l2.className = 'sw plain'; r2.type = 'radio'; r2.name = 'lb'; r2.value = b.id; t2.textContent = b.name; r2.onchange = () => showList(b.id); l2.append(r2, t2); $('lbs').append(l2);
  }
  pick(B.id);
}

// ---- Anzeige
const cache = {}, txt = (id, v) => { if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } };
function hud() {
  if (infoEnd && now() > infoEnd) { infoEnd = 0; $('info').textContent = ''; } const p = G.p; if (!p) return;
  shown += (p.score - shown) * .25; if (Math.abs(p.score - shown) < 5) shown = p.score; const sc = String(Math.round(shown)); if (cache.score !== sc) { cache.score = sc; $('score').dataset.v = sc; $('score').setAttribute('aria-label', fmt(shown) + ' Punkte'); } if (cache.len !== sc.length) { cache.len = sc.length; $('score').parentNode.style.setProperty('--n', Math.max(10, sc.length)); } txt('mission', G.mText); txt('rank', B.ranks[p.rank - 1]); txt('mult', '×' + MULT[G.s.mult]); txt('meterT', G.meterName);
  txt('ballsT', G.players.length > 1 ? `Spieler ${p.no} · Kugel` : 'Kugel'); txt('balls', G.over ? '–' : `${Math.min(3, 4 - p.balls)}/3${p.extra ? ' +' + p.extra : ''}`); const f = Math.round(G.meter * 100) + (G.meterLow ? .5 : 0); if (cache.f !== f) { cache.f = f; $('fuel').style.width = Math.floor(f) + '%'; $('fuel').className = G.meterLow ? 'low' : ''; }
  const k = G.players.length > 1 ? G.cur + ':' + G.players.map(p => p.score) : ''; if (cache.k !== k) { cache.k = k; $('players').innerHTML = k && G.players.map((q, i) => `<li class="${i === G.cur ? 'on' : ''}"><span>Spieler ${q.no}</span><span>${fmt(q.score)}</span></li>`).join(''); }
  if (charge && pull() >= 1) pullEnd(); const L = inLane(); $('plunger').classList.toggle('off', !L); $('plunger').firstChild.style.transform = `scaleX(${pull()})`;
}
// Spieltempo: die ganze Spieluhr läuft schneller, Flugbahnen und Balance bleiben gleich
const SPEED = 1.25; let prev = 0, acc = 0;
function loop(ms) {
  requestAnimationFrame(loop); try { frame(ms); crashes = Math.max(0, crashes - .01); } catch (e) { crash(e); }
}
// Ein Fehler im Bild darf das Spiel nicht einfrieren: anhalten, melden, weiterspielen lassen
function crash(e) {
  if (crashes < 3) console.error(e); crashes++; if (!paused && !G.over) { pause(); $('menuText').textContent = 'Es gab einen Fehler. Dein Spielstand ist gesichert – spiel weiter oder lade die Seite neu.'; }
}
function frame(ms) {
  const dt = Math.max(0, Math.min(.05, (ms - prev) / 1000 || 0)); prev = ms; // Der Bildstempel kann vor dem Startmoment liegen: Zeit nie rückwärts
  if (!paused && now() >= hold) { acc += dt * SPEED; while (acc >= DT) { G.tick(); acc -= DT; } } hud(); view.frame(G, dt, pull());
}
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('700 20px "Chakra Petch"'), document.fonts.load('20px DSEG')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  const first = store.game ? store.game.board : store.board; B = BOARDS[first]; G = new B.Game(ui);
  try { view = new View($('cv'), B); } catch (e) { console.error(e); $('menuText').textContent = 'Dein Browser stellt kein WebGL bereit. Bitte Hardwarebeschleunigung einschalten oder einen anderen Browser nutzen.'; $('play').textContent = 'Nicht verfügbar'; return; }
  $('cv').addEventListener('webglcontextlost', e => { e.preventDefault(); pause(); if (!$('menu').hidden) $('menuText').textContent = 'Die Grafik wurde vom Gerät angehalten und wird neu geladen.'; });
  $('cv').addEventListener('webglcontextrestored', () => { view.restore(); if (!G.over) $('menuText').textContent = 'Pause'; });
  new ResizeObserver(() => view.resize()).observe($('stage')); view.resize(); window.game = G; window.view = view; setBoard(first); chooser(); requestAnimationFrame(loop);
  ready = window.ready = true; $('play').disabled = false; if (store.game) { menu(true); $('menuText').textContent = 'Du hast ein angefangenes Spiel.'; } else menu(false);
  deep(); if (store.pending.length) loadWorld();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    // Neue Version ist komplett geladen: sofort wechseln, aber nur, wenn gerade niemand spielt oder liest
    const had = !!navigator.serviceWorker.controller; let done = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done && !G.players.length && $('scores').hidden && $('help').hidden) { done = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { if (had) return r.update(); }).catch(() => {});
  }
})();
