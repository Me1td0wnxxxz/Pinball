// Schusskarte: Kugel rollt vom gehaltenen Flipper ab; wohin geht der Schuss je nach Abspielpunkt?
import { World } from '../js/physics.js';
import * as T from '../js/table.js';
const hitBy = {};
for (const i of [0, 1]) { const row = [];
  for (let u = 3; u <= 14.5; u += .25) {
    let first = null; const w = new World((e, d) => { if (!first && !['wall', 'spin', 'spinStop', 'sling', 'flag'].includes(e) && !(e === 'roll' && /ret|out/.test(d))) first = e === 'flag' || e === 'roll' ? d : e === 'rampIn' ? 'RAMP' : d || e; });
    const f = T.flippers[i], a = T.FL_REST; w.feed();
    w.free(f.x + f.dir * (Math.cos(a) * u + Math.sin(a) * 3.2), f.y + Math.sin(a) * u - Math.cos(a) * 3.2, f.dir * 40, 20);
    for (let k = 0; k < 15; k++) w.step(); w.flip[i].on = true;
    for (let k = 0; k < 2500 && !first && w.ball; k++) w.step();
    row.push(first || '-'); hitBy[first] = 1;
  }
  console.log('Flipper', 'LR'[i], row.join(' '));
}
const need = ['RAMP', 'hyper', 'fuel1']; const miss = need.filter(n => !hitBy[n]); if (miss.length) { console.error('Nicht direkt spielbar:', miss); process.exit(1); }
