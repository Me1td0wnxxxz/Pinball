// Trägt die Prüfsumme aller ausgelieferten Dateien als Cache-Version in sw.js ein; mit „check“ wird nur geprüft.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url), sw = new URL('sw.js', root), src = fs.readFileSync(sw, 'utf8'), h = createHash('sha256');
for (const f of [...src.match(/F = \[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map(m => m[1])) h.update(f).update(fs.readFileSync(new URL(f === './' ? 'index.html' : f, root)));
const v = 'orbit-cadet-' + h.digest('hex').slice(0, 10), now = src.match(/C = '([^']+)'/)[1];
if (process.argv[2] === 'check') { if (now !== v) { console.error('sw.js ist nicht gestempelt: node tests/stamp.mjs'); process.exit(1); } console.log('Cache-Version passt'); }
else { fs.writeFileSync(sw, src.replace(now, v)); console.log(v); }
