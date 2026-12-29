// Alle Tische an einem Ort. Ein neuer Tisch braucht: Geometrie T, Regeln Game, Ränge, Farben theme, Zeichnungen field/tops und einen Hilfetext.
import * as spaceT from '../table.js';
import { Game as Space, RANKS, MISSIONS, BOARD } from '../rules.js';
import { paintField, paintTops } from '../art.js';
import * as hotel from './hotel.js';
import * as hotelArt from './hotel-art.js';
import * as nature from './nature.js';
import * as natureArt from './nature-art.js';
import { fmt } from '../core.js';

const steps = m => m.steps.map(s => s.t.replace(/: noch \{n\}×?/, `, ${s.n || s.on.length}×`).replace(/noch \{n\}/, s.n || s.on.length)).join(' → ');
const list = ms => ms.map((m, i) => `<p><b>${i + 1}. ${m.name}</b> (${fmt(m.pts)}, ${m.time} s): ${steps(m)}</p>`).join('');
export const BOARDS = {
  space: {
    id: 'space', name: 'Orbit Cadet', logo: ['Orbit', 'Cadet'], tag: 'Missionen annehmen, Treibstoff halten, zum Flottenadmiral aufsteigen.', Game: Space, T: spaceT, ranks: RANKS, field: paintField, tops: paintTops,
    theme: { dim: .32, env: 0x140a30, glow: [0xff7f50, 0x55b8ff], hemi: [0xd8ccff, 0x3a1a50], trim: 0xf2545b, cab: 0x2a1257, side: 0x8f7bd8, flipper: 0xffa040, ramp: [0x7a45c8, 0xb58cff], levels: [0x3fa7ff, 0x46e06a, 0xffd23f, 0xff4436],
      bumper: { attack: { body: 0xffe9c4, dome: 0x3350c8 }, launch: { body: 0xffe9c4, dome: 0xf2545b } }, targets: { boost: 0x55b8ff, medal: 0xffe9c4, mult: 0xc88bff, fuelT: 0x52e86b, mis: 0xffd23f, hazL: 0xff4436, hazR: 0xff4436, dest: 0xc88bff } },
    missions: () => [['Kadett', 0], ['Fähnrich, Leutnant', 1], ['Captain, Lt. Commander', 2], ['Commander, Commodore', 3], ['Admiral, Flottenadmiral', 4]].map(([n, i]) => `<h4>${n}</h4>` + BOARD[i].map((id, k) => { const m = MISSIONS[id]; return `<p><b>${m.name}</b> (${k < 3 ? 'Ziel ' + (k + 1) : 'alle drei'}, ${fmt(m.pts)}): ${steps(m)}</p>`; }).join('')).join(''),
  },
  hotel: { id: 'hotel', name: 'Heartbreak Hotel', logo: ['Heartbreak', 'Hotel'], tag: 'Gäste glücklich machen, Herzen heilen, mit dem Aufzug bis aufs Dach und mit den Schwajas einen trinken.', Game: hotel.Game, T: hotel.T, ranks: hotel.ranks, ...hotelArt, missions: () => list(hotel.missions) },
  nature: { id: 'nature', name: 'Wilde Natur', logo: ['Wilde', 'Natur'], tag: 'Vier Jahreszeiten, ein wilder Fluss und acht Tiere fürs Fotoalbum.', Game: nature.Game, T: nature.T, ranks: nature.ranks, ...natureArt, missions: () => list(nature.missions) },
};
