// gli incantesimi che i personaggi possono avere e che nell'SRD non ci sono: solo il riassunto già scritto nelle loro schede (schede/opzioni.js).
// Aggiunge anche i nomi usati nelle schede come altri nomi di quelli ufficiali, così la ricerca li trova tutti e due. Da lanciare dopo magie.py.
import fs from 'fs';
const Q = new URL('.', import.meta.url).pathname,
  OUT = Q + '../sito/incantesimi.json';
const SPX = new Function(fs.readFileSync(Q + '../schede/opzioni.js', 'utf8').replace(/export /g, '') + ';return SPX')();
let L = JSON.parse(fs.readFileSync(OUT)).filter(x => !x.br);
const nm = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z]+/g, ' ')
    .trim();
const EN = {
  Augurio: 'Augury',
  'Potenziare Caratteristica': 'Enhance Ability',
  'Trovare Trappole': 'Find Traps',
  'Localizzare Oggetto': 'Locate Object',
  'Legame di Interdizione': 'Warding Bond',
  'Vedere l’Invisibilità': 'See Invisibility',
  'Individuazione di Veleni e Malattie': 'Detect Poison and Disease',
  'Scrittura Illusoria': 'Illusory Script',
  Affascinare: 'Enthrall'
};
const has = n => L.find(x => nm(x.n) === nm(n) || (x.a || []).some(a => nm(a) === nm(n))),
  K = {w: 'W', c: 'C', p: 'P'},
  AB = {Forza: 'for', Destrezza: 'des', Costituzione: 'cos', Intelligenza: 'int', Saggezza: 'sag', Carisma: 'car'};
const extra = [
  [
    'Sussurri Dissonanti',
    1,
    'b',
    'H',
    '1 azione',
    '18 m',
    'Istantanea',
    'V',
    '',
    'Solo il bersaglio sente la melodia. TS su Saggezza: se fallisce subisce danni psichici e usa subito la reazione per allontanarsi quanto può; se lo supera, metà danni e resta dov’è.',
    'dmg:3d6:psichici:1d6'
  ]
];
let n = 0,
  al = 0;
for (const [nome, l, ls, fl, t, g, d, c, , x, ro] of SPX.concat(extra)) {
  const e = EN[nome] && L.find(y => y.e === EN[nome]);
  if (e) {
    if (nm(e.n) !== nm(nome) && !(e.a || []).some(a => nm(a) === nm(nome))) {
      e.a = (e.a || []).concat(nome.toLowerCase());
      al++;
    }
    continue;
  }
  if (has(nome)) continue;
  const o = {
    n: nome[0] + nome.slice(1).toLowerCase().replace('hadar', 'Hadar').replace('agathys', 'Agathys'),
    l,
    s: '',
    t,
    g,
    c,
    d: /C/.test(fl) ? 'Concentrazione, fino a ' + d : d,
    x: x
      .replace(/ ?\(CD \{CD\}\)/g, '')
      .replace(/, CD \{CD\}/g, '')
      .replace('1d6 + {M}', '1d6 + modificatore')
      .replace('{M} danni', 'danni pari al modificatore,')
      .replace('modificatore, da fuoco', 'modificatore da fuoco'),
    k: [...ls].map(y => (y === 'b' ? 'B' : K[y])).join(''),
    br: 1
  };
  if (/R/.test(fl)) o.r = 1;
  const ts = /(?:^|fa un |fallisce un |\(|\. )TS su (\w+)/.exec(x);
  if (ts) o.ts = [AB[ts[1]], /metà danni|la metà se/.test(x) ? 1 : 0];
  if (/^Attacco con incantesimo/.test(x)) o.at = 2;
  const q = (ro || '').split(':');
  if (q[0] === 'cant') o.dm = [[q[2], [1, 2, 3, 4].map(k => k + q[1].slice(1))]];
  else if (q[0] === 'dmg' && !/M/.test(q[1])) {
    const m = /^(\d+)d(\d+)$/.exec(q[1]),
      u = /^(\d+)d/.exec(q[3] || '');
    o.dm = [[q[2], Array.from({length: u ? 10 - l : 1}, (_, k) => +m[1] + (u ? u[1] * k : 0) + 'd' + m[2])]];
  }
  L.push(o);
  n++;
}
L.sort((a, b) => a.n.localeCompare(b.n, 'it'));
fs.writeFileSync(OUT, JSON.stringify(L));
console.log('riassunti dalle schede:', n, '· altri nomi:', al, '· in tutto', L.length);
