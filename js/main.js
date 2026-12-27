import { Game, RANKS, MISSIONS, BOARD, fmt } from './rules.js';
import { DT } from './physics.js';
import { View } from './render.js';
import * as A from './audio.js';
const $ = id => document.getElementById(id), KEY = 'orbit-cadet';
let store = { scores: [], opt: { sound: true, music: true, vib: true }, name: '' };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) store = { ...store, ...s, opt: { ...store.opt, ...s.opt } }; } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch {} };
let view, paused = true, infoEnd = 0, charge = 0, shown = 0, wake, queue = [];
const now = () => performance.now() / 1000;

const ui = {
  info(t, d) { $('info').textContent = t; infoEnd = now() + d; },
  big(t) { const b = $('big'); b.textContent = t; b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); },
  sound: (n, a) => A.sound(n, a), music: m => A.music(m), vib(ms) { if (store.opt.vib) navigator.vibrate?.(ms); },
  spark: id => view?.spark(id), shake: (a, x) => view?.shake(a, x), celebrate(v) { view?.celebrate(); ui.big(`Mission erfüllt! +${fmt(v)}`); }, sync() { shown = G.p.score; },
  gameOver(ps) { queue = ps.filter(p => p.score > 0 && (store.scores.length < 10 || p.score > store.scores.at(-1).score)).map(p => ({ no: p.no, score: p.score, rank: RANKS[p.rank - 1] })); setTimeout(() => { paused = true; menu(false); showScores(); }, 1400); },
};
const G = new Game(ui);

// ---- Eingabe: jede Quelle (Finger, Taste) hält einen Flipper unabhängig
const held = { L: new Set(), R: new Set() };
const flip = (s, src, on) => { on ? held[s].add(src) : held[s].delete(src); G.flipper(s, held[s].size > 0); };
const releaseAll = () => { for (const s of 'LR') { held[s].clear(); G.flipper(s, false); } charge = 0; };
const inLane = () => G.w.ball?.mode === 'lane' && !G.over && !paused;
const pullStart = () => { if (inLane() && !charge) charge = now(); };
const pull = () => charge ? Math.min(1, (now() - charge) / 1.5) : 0;
const pullEnd = () => { if (charge) { const p = pull(); charge = 0; if (inLane()) G.plunge(p); } };

const KM = { KeyZ: 'L', ArrowLeft: 'L', ShiftLeft: 'L', KeyA: 'L', Slash: 'R', ArrowRight: 'R', ShiftRight: 'R', KeyD: 'R' };
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' && e.target.type === 'text' || e.ctrlKey || e.metaKey || e.altKey) return; A.unlock();
  if (['KeyP', 'F3', 'Escape'].includes(e.code)) { e.preventDefault(); if (e.repeat) return; if (!$('help').hidden || !$('scores').hidden) return closeSheets(); return paused ? resume() : pause(); }
  if (e.code === 'F2') { e.preventDefault(); return begin(); } if (paused) return;
  const s = KM[e.code]; if (s) { e.preventDefault(); if (!e.repeat) flip(s, e.code, true); }
  else if (e.code === 'Space' || e.code === 'ArrowDown') { e.preventDefault(); if (!e.repeat) pullStart(); }
  else if (!e.repeat) { if (e.code === 'KeyX') G.nudge(1, 0); if (e.code === 'Period') G.nudge(-1, 0); if (e.code === 'ArrowUp') { e.preventDefault(); G.nudge(0, -1); } }
});
addEventListener('keyup', e => { const s = KM[e.code]; if (s) flip(s, e.code, false); if (e.code === 'Space' || e.code === 'ArrowDown') pullEnd(); });
addEventListener('blur', releaseAll);
const down = e => {
  A.unlock(); if (paused || e.button) return; const n = e.target.closest('[data-n]'); if (n) { G.nudge(...n.dataset.n.split(',').map(Number)); return e.preventDefault(); }
  if (e.target.closest('#plunger')) { e.preventDefault(); plungeId = e.pointerId; return pullStart(); }
  if (e.target.closest('#hud')) return; e.preventDefault(); const r = $('stage').getBoundingClientRect(); flip(e.clientX < r.left + r.width / 2 ? 'L' : 'R', e.pointerId, true);
};
let plungeId = null; const up = e => { flip('L', e.pointerId, false); flip('R', e.pointerId, false); if (e.pointerId === plungeId) { plungeId = null; pullEnd(); } };
$('app').addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
$('app').addEventListener('touchstart', e => { if (e.cancelable && !e.target.closest('#menuBtn')) e.preventDefault(); }, { passive: false }); addEventListener('contextmenu', e => e.preventDefault()); addEventListener('gesturestart', e => e.preventDefault());

// ---- Menü
function menu(resumable) { $('menu').hidden = false; $('resume').hidden = !resumable; $('play').textContent = resumable ? 'Neues Spiel' : 'Spiel starten'; $('play').classList.toggle('main', !resumable); $('menuText').textContent = resumable ? 'Pause' : 'Missionen annehmen, Treibstoff halten, zum Flottenadmiral aufsteigen.'; }
function pause() { if (paused || G.over) return; paused = true; releaseAll(); menu(true); A.suspend(); }
function resume() { if (G.over || !G.players.length) return; closeSheets(); $('menu').hidden = true; paused = false; A.unlock(); lock(); document.activeElement?.blur(); }
function begin() { closeSheets(); A.unlock(); A.music(0); releaseAll(); G.start(+document.querySelector('[name=n]:checked').value); $('menu').hidden = true; paused = false; shown = 0; $('info').textContent = ''; lock(); document.activeElement?.blur(); }
const closeSheets = () => { $('help').hidden = $('scores').hidden = true; };
async function lock() { try { wake = await navigator.wakeLock?.request('screen'); } catch {} }
$('play').onclick = begin; $('resume').onclick = resume; $('menuBtn').onclick = () => G.over ? menu(false) : pause();
$('bHelp').onclick = () => { $('help').hidden = false; $('help').scrollTop = 0; }; $('bScores').onclick = () => showScores();
document.querySelectorAll('[data-close]').forEach(b => b.onclick = closeSheets);
if (document.documentElement.requestFullscreen) $('bFull').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {}); }; else $('bFull').hidden = true;
for (const [id, k] of [['oSound', 'sound'], ['oMusic', 'music'], ['oVib', 'vib']]) { $(id).checked = store.opt[k]; $(id).onchange = e => { store.opt[k] = e.target.checked; A.setAudio(store.opt); save(); }; } A.setAudio(store.opt); if (!navigator.vibrate) $('oVib').parentNode.hidden = true;
document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); A.suspend(); } });

function showScores(me) {
  $('scores').hidden = false; const q = queue[0]; $('entry').hidden = !q; if (q) { $('entry').querySelector('label').textContent = `Spieler ${q.no}: ${fmt(q.score)} Punkte – neuer Bestwert! Dein Name`; $('name').value = store.name; }
  const T = $('table'); T.textContent = ''; if (!store.scores.length) { const li = document.createElement('li'); li.textContent = 'Noch keine Einträge. Hol dir den ersten!'; T.append(li); }
  store.scores.forEach((s, i) => { const li = document.createElement('li'), a = document.createElement('span'), r = document.createElement('small'), b = document.createElement('b'); a.textContent = `${i + 1}. ${s.name}`; r.textContent = s.rank; b.textContent = fmt(s.score); if (s === me) li.className = 'me'; li.append(a, r, b); T.append(li); });
}
$('entry').onsubmit = e => { e.preventDefault(); const q = queue.shift(); if (!q) return; store.name = $('name').value.trim() || `Spieler ${q.no}`; const s = { name: store.name, score: q.score, rank: q.rank }; store.scores.push(s); store.scores.sort((a, b) => b.score - a.score); store.scores.length = Math.min(10, store.scores.length); save(); $('name').blur(); showScores(s); };
$('missions').innerHTML = [['Kadett', 0], ['Fähnrich, Leutnant', 1], ['Captain, Lt. Commander', 2], ['Commander, Commodore', 3], ['Admiral, Flottenadmiral', 4]].map(([n, i]) => `<h4>${n}</h4>` + BOARD[i].map((id, k) => { const m = MISSIONS[id]; return `<p><b>${m.name}</b> (${k < 3 ? 'Ziel ' + (k + 1) : 'alle drei'}, ${fmt(m.pts)}): ${m.steps.map(s => s.t.replace(/: noch \{n\}×?/, `, ${s.n}×`).replace(/noch \{n\}/, s.n)).join(' → ')}</p>`; }).join('')).join('');

// ---- Anzeige
const cache = {}, txt = (id, v) => { if (cache[id] !== v) { cache[id] = v; $(id).textContent = v; } };
function hud() {
  if (infoEnd && now() > infoEnd) { infoEnd = 0; $('info').textContent = ''; } const p = G.p; if (!p) return;
  shown += (p.score - shown) * .25; if (Math.abs(p.score - shown) < 5) shown = p.score; txt('score', String(Math.round(shown))); txt('mission', G.mText); txt('rank', RANKS[p.rank - 1]); txt('mult', '×' + [1, 2, 3, 5, 10][G.s.mult]);
  txt('balls', G.over ? '–' : `${Math.min(3, 4 - p.balls)}/3${p.extra ? ' +' + p.extra : ''}`); const f = G.s.fuel; if (cache.f !== f) { cache.f = f; $('fuel').style.width = f / 11 * 100 + '%'; $('fuel').className = f < 3 ? 'low' : ''; }
  const k = G.players.length > 1 ? G.cur + ':' + G.players.map(p => p.score) : ''; if (cache.k !== k) { cache.k = k; $('players').innerHTML = k && G.players.map((q, i) => `<li class="${i === G.cur ? 'on' : ''}"><span>Spieler ${q.no}</span><span>${fmt(q.score)}</span></li>`).join(''); }
  const L = inLane(); $('plunger').classList.toggle('off', !L); $('plunger').firstChild.style.transform = `scaleX(${pull()})`;
}
let prev = 0, acc = 0;
function loop(ms) {
  requestAnimationFrame(loop); const dt = Math.min(.05, (ms - prev) / 1000 || 0); prev = ms;
  if (!paused) { acc += dt; while (acc >= DT) { G.tick(); acc -= DT; } } hud(); view.frame(G, dt, pull());
}
(async () => {
  try { await Promise.race([Promise.all([document.fonts.load('700 20px "Chakra Petch"'), document.fonts.load('20px DSEG')]), new Promise(r => setTimeout(r, 2500))]); } catch {}
  try { view = new View($('cv')); } catch (e) { console.error(e); $('menuText').textContent = 'Dein Browser stellt kein WebGL bereit. Bitte Hardwarebeschleunigung einschalten oder einen anderen Browser nutzen.'; $('play').disabled = true; return; }
  new ResizeObserver(() => view.resize()).observe($('stage')); view.resize(); window.game = G; window.view = view; requestAnimationFrame(loop);
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
