// Weltweite Bestenliste über Supabase. Fällt sie aus, läuft das Spiel mit der lokalen Liste weiter.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
const base = SUPABASE_URL.trim().replace(/\/+$/, ''), key = SUPABASE_KEY.trim();
export const enabled = /^https:\/\/[\w.-]+$/.test(base) && !!key && !key.startsWith('sb_secret_');
async function rpc(fn, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 8000);
  try {
    const r = await fetch(`${base}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal });
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { status: r.status }); return await r.json();
  } finally { clearTimeout(t); }
}
// Namen ohne Steuer-, Umkehr- und unsichtbare Zeichen; halbe Emojis am Ende fallen weg
export const clean = (v, n) => typeof v === 'string' ? v.replace(/\p{C}/gu, '').trim().slice(0, n).replace(/\p{Cs}/gu, '').trim() : '';
export const newId = () => crypto.randomUUID ? crypto.randomUUID() : ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
// Der erste Tisch nutzt die ursprünglichen Funktionen, damit er auch ohne Datenbank-Erweiterung weiterläuft
export async function top(board = 'space') {
  const a = await (board === 'space' ? rpc('top_scores', {}) : rpc('top_scores_board', { p_board: board })); if (!Array.isArray(a)) throw new Error('Antwort unlesbar');
  return a.filter(e => e && typeof e.name === 'string' && Number.isFinite(e.score)).slice(0, 50).map(e => ({ id: String(e.id), name: clean(e.name, 14) || 'Unbekannt', score: e.score, rank: Math.min(9, Math.max(1, e.rank | 0)) }));
}
export const submit = e => { const b = { p_id: e.id, p_name: e.name, p_score: e.score, p_rank: e.rank }; return !e.board || e.board === 'space' ? rpc('submit_score', b) : rpc('submit_score_board', { ...b, p_board: e.board }); };
