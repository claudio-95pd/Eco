// i mostri del master: il bestiario dell'SRD 5.1 in italiano (bestiario.json, si carica solo quando serve), quelli ritoccati e quelli improvvisati
// un mostro: {n,i:tipo,gs,ca,pf,v,c:[FOR…CAR],ts:{des:4},az:[{n,k:1 mischia|2 distanza|3 tutt'e due|'s' senza tiro per colpire,b:bonus,p:portata,d:[[dadi,tipo]],dc:[car,CD,metà],dd:danni dietro al TS,u:usi,t:testo}],mm:[[azione,volte]],mu,tr,re,le}
import {alfa} from './attrezzi.js';
const AB = ['for', 'des', 'cos', 'int', 'sag', 'car'];
export const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
let DB = null,
  P = null;
export const ready = () => DB;
export function load() {
  return (
    P ||
    (P = fetch('bestiario.json')
      .then(r => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(x => {
        x.m.forEach(b => {
          b._ = norm(b.n);
          b._i = norm(b.i);
        });
        DB = x;
        return x;
      })
      .catch(e => {
        P = null;
        throw e;
      }))
  );
}
export const gsTxt = g => (g === 0.125 ? '1/8' : g === 0.25 ? '1/4' : g === 0.5 ? '1/2' : String(g));
export const mod = (b, ab) => (b && b.c ? Math.floor((b.c[AB.indexOf(ab)] - 10) / 2) : 0);
export const svB = (b, ab) => (b ? (b.ts && b.ts[ab] != null ? b.ts[ab] : mod(b, ab)) : 0);
export const sg = n => (n < 0 ? `−${Math.abs(n)}` : `+${n}`);
// ---- dadi: '2d6+3' → tiro, media; il critico raddoppia i dadi e non il resto
const RX = /^(\d+)d(\d+)([+-]\d+)?$/;
const d = n => {
  const a = new Uint32Array(1),
    m = Math.floor(4294967296 / n) * n;
  do {
    crypto.getRandomValues(a);
  } while (a[0] >= m);
  return (a[0] % n) + 1;
};
export const d20 = () => d(20),
  d6 = () => d(6);
export function tira(e, crit) {
  const m = RX.exec(String(e).replace(/\s/g, ''));
  if (!m) return Math.max(0, parseInt(e, 10) || 0);
  let t = +(m[3] || 0);
  for (let i = +m[1] * (crit ? 2 : 1); i--;) t += d(+m[2]);
  return Math.max(0, t);
}
export const avg = e => {
  const m = RX.exec(String(e).replace(/\s/g, ''));
  return m ? (m[1] * (+m[2] + 1)) / 2 + +(m[3] || 0) : parseFloat(e) || 0;
};
export const okDadi = e => RX.test(String(e).replace(/\s/g, '')) || /^\d+$/.test(String(e).trim());
const hit = a => (a.d || []).reduce((t, x) => t + avg(x[0]), 0) + 0.5 * (a.dd || []).reduce((t, x) => t + avg(x[0]), 0);
// che cosa fa di solito in un turno: il multiattacco o il colpo più forte
export function turno(b) {
  const mm = (b.mm || []).filter(([i]) => b.az[i] && b.az[i].k !== 's'),
    A = (b.az || []).map((a, i) => [i, a]).filter(x => x[1].k !== 's' && (x[1].d || x[1].dd));
  const best = A.sort((x, y) => hit(y[1]) - hit(x[1]))[0],
    tot = mm.reduce((t, [i, c]) => t + hit(b.az[i]) * c, 0);
  return mm.length && (!best || tot >= hit(best[1])) ? mm : best ? [[best[0], 1]] : [];
}
export const dpr = b => turno(b).reduce((t, [i, c]) => t + hit(b.az[i]) * c, 0);
export function riga(b) {
  const T = turno(b),
    n = T.reduce((t, x) => t + x[1], 0),
    a = T[0] && b.az[T[0][0]];
  return (
    (b.gs != null ? `GS ${gsTxt(b.gs)} · ` : '') +
    `CA ${b.ca} · ${b.pf} PF` +
    (a ? ' · ' + (n > 1 ? `${n} attacchi ` : '') + `${sg(a.b)}, ${Math.round(dpr(b))} danni` : '') +
    ((b.tr || []).some(x => /^Incantesimi/.test(x[0])) ? ' · lancia incantesimi' : '')
  );
}
// ---- la ricerca: prima chi comincia così, poi chi contiene la parola, poi il tipo («non morto», «bestia»)
const ALIAS = {
  brigante: 'bandito',
  ladro: 'spia',
  ladra: 'spia',
  pirata: 'bandito',
  teppista: 'malvivente',
  soldato: 'guardia',
  milite: 'guardia',
  contadino: 'popolano',
  paesano: 'popolano',
  ratto: 'topo',
  ratti: 'topi',
  strega: 'megera',
  demone: 'immondo',
  diavolo: 'diavolo',
  capitano: 'capo dei banditi',
  generale: 'cavaliere',
  orco: 'orco',
  statua: 'golem',
  pianta: 'vegetale',
  spirito: 'fantasma',
  spettri: 'spettro',
  zombie: 'zombi',
  vampira: 'vampiro',
  serpe: 'serpente',
  verme: 'verme',
  lombrico: 'verme',
  mercenario: 'veterano',
  monaco: 'accolito',
  prete: 'sacerdote',
  stregone: 'mago',
  cinghiale: 'cinghiale',
  blob: 'melma'
};
export const TIPI = [
  ['umanoid', 'Umanoidi'],
  ['besti', 'Bestie'],
  ['non morto', 'Non morti'],
  ['mostruosita', 'Mostruosità'],
  ['immondo', 'Immondi'],
  ['gigante', 'Giganti'],
  ['drago', 'Draghi'],
  ['elementale', 'Elementali'],
  ['folletto', 'Folletti'],
  ['altro', 'Altro']
];
const ofTipo = (b, t) =>
  t === 'altro'
    ? !TIPI.some(x => x[0] !== 'altro' && b._i.startsWith(x[0])) && !/^sciame/.test(b._i)
    : t === 'besti'
      ? /^(besti|sciame)/.test(b._i)
      : b._i.startsWith(t);
export const diTipo = (t, max) =>
  DB ? DB.m.filter(b => ofTipo(b, t) && (max == null || b.gs <= max)).sort((x, y) => x.gs - y.gs || alfa(x._, y._)) : [];
export function cerca(q, max) {
  if (!DB) return [];
  const k = norm(q).replace(/\s+\d+$/, '');
  if (!k) return [];
  const S = [],
    al = Object.keys(ALIAS)
      .filter(a => (k.length >= 4 && a.startsWith(k)) || a === k)
      .map(a => ALIAS[a]);
  DB.m.forEach(b => {
    const w = ` ${b._}`.indexOf(` ${k}`);
    const p =
      b._ === k
        ? 0
        : b._.startsWith(k)
          ? 1
          : w >= 0
            ? 2
            : k.length > 2 && b._.includes(k)
              ? 3
              : al.some(a => b._ === a)
                ? 2.2
                : al.some(a => b._.startsWith(a) || b._i.startsWith(a))
                  ? 4
                  : k.length > 3 && b._i.includes(k)
                    ? 5
                    : 9;
    if (p < 9) S.push([p, b]);
  });
  return S.sort((x, y) => x[0] - y[0] || x[1].gs - y[1].gs || x[1]._.length - y[1]._.length)
    .slice(0, max || 40)
    .map(x => x[1]);
}
export const esatto = q => {
  if (!DB) return null;
  const k = norm(q).replace(/\s+\d+$/, '');
  return DB.m.find(b => b._ === k) || null;
};
// ---- gli incantesimi di un mostro, letti dal tratto «Incantesimi»: CD, bonus e gruppi (g.k è la chiave con cui si segnano quelli spesi)
const MGP = {};
export function magie(b) {
  const T = ((b && b.tr) || []).filter(x => /^Incantesimi/.test(x[0]));
  if (!T.length) return null;
  const c = JSON.stringify([T, b.sc || 0, b.gs]);
  if (MGP[c]) return MGP[c];
  const tx = T.map(x => x[1]).join(' '),
    sc = b.sc || 0,
    pb = b.gs >= 17 ? 6 : b.gs >= 13 ? 5 : b.gs >= 9 ? 4 : b.gs >= 5 ? 3 : 2,
    cd0 = /CD (\d+)/.exec(tx),
    at0 = /\+(\d+) per colpire/.exec(tx),
    cd = cd0 ? +cd0[1] : at0 ? +at0[1] + 8 : 12,
    at = at0 ? +at0[1] : cd - 8,
    g = [],
    RG = /(Trucchetti|A volontà|(\d)\/giorno|(\d)° livello(?: \((\d) slot\))?): ([^.]+)/g;
  let m;
  while ((m = RG.exec(tx)))
    g.push({
      k: `g${m[3] || (m[2] && `d${m[2]}`) || m[1][0]}`,
      lv: m[3] ? +m[3] : null,
      n: m[1].replace(/ \(.*/, ''),
      max: m[3] ? +(m[4] || 0) : m[2] ? +m[2] : 0,
      l: m[5]
        .split(',')
        .map(x => x.trim())
        .filter(Boolean)
    });
  const mx = Math.max(0, ...g.map(x => x.lv || 0));
  return (MGP[c] = {
    cd: cd + (sc > 0 ? Math.ceil(sc / 2) : Math.floor(sc / 2)),
    at: at + Math.round(sc * 0.67),
    mod: at - pb,
    g,
    gr: mx ? (mx >= 9 ? 3 : mx >= 6 ? 2 : mx >= 3 ? 1 : 0) : b.gs >= 17 ? 3 : b.gs >= 11 ? 2 : b.gs >= 5 ? 1 : 0
  });
}
// ---- più debole o più forte, a passi
const add = (e, n) => {
  const m = RX.exec(String(e).replace(/\s/g, ''));
  if (!m) return String(Math.max(1, (parseInt(e, 10) || 0) + n));
  const f = +(m[3] || 0) + n;
  return `${m[1]}d${m[2]}` + (f ? (f > 0 ? '+' : '') + f : '');
};
export const copia = b => {
  const x = JSON.parse(JSON.stringify(b));
  delete x._;
  delete x._i;
  return x;
};
export function scala(b, s) {
  const x = copia(b);
  if (!s) return x;
  const h = Math.round(s * 0.67),
    c = s > 0 ? Math.ceil(s / 2) : Math.floor(s / 2);
  x.pf = Math.max(1, Math.round(x.pf * (1 + 0.25 * s)));
  x.ca += c;
  x.az.forEach(a => {
    if (a.b != null) a.b += h;
    if (a.dc) a.dc[1] = Math.max(8, a.dc[1] + c);
    const l = a.d && a.d.length ? a.d : a.dd;
    if (l && l.length) {
      const v = avg(l[0][0]);
      l[0][0] = add(l[0][0], Math.sign(s) * Math.max(1, Math.round(Math.abs(s) * v * 0.18)));
    }
  });
  // il testo dice i numeri di prima: quando si ritocca, valgono quelli dei tasti
  if (s) x.rit = x.sc = s;
  return x;
}
// ---- un mostro inventato sul momento: quattro misure, con i numeri tipici di un grado di sfida adatto al livello del gruppo
export const MISURE = [
  ['comparsa', 'Comparsa', 'cade in un colpo o due'],
  ['normale', 'Normale', 'tiene testa a uno di voi'],
  ['duro', 'Duro', 'serve mezzo gruppo'],
  ['capo', 'Capo', 'per tutto il gruppo']
];
export function misura(gs) {
  const M = DB
    ? DB.med
    : [
        [0.25, 13, 12, 4, 5, 1, 11],
        [1, 30, 13, 4, 11, 2, 12],
        [2, 45, 13, 5, 15, 2, 12],
        [4, 85, 15, 6, 26, 2, 13]
      ];
  let r = M[0];
  M.forEach(x => {
    if (x[0] <= gs) r = x;
  });
  return r;
}
const gsPer = (k, L) =>
  k === 'comparsa'
    ? L <= 2
      ? 0.125
      : L <= 4
        ? 0.25
        : 0.5
    : k === 'normale'
      ? L <= 2
        ? 0.5
        : L <= 4
          ? 1
          : 2
      : k === 'duro'
        ? Math.max(1, Math.round(L * 0.75))
        : L + 1;
const inDadi = (v, m) => {
  const x = Math.max(1, v - m),
    F = x < 3 ? 4 : x < 9 ? 6 : x < 20 ? 8 : 10,
    n = Math.max(1, Math.round(x / ((F + 1) / 2))),
    f = Math.round(v - (n * (F + 1)) / 2);
  return `${n}d${F}` + (f > 0 ? `+${f}` : '');
};
export const alvolo = (nome, k, L) => tipico(nome, gsPer(k, L || 3), k);
export function tipico(nome, gs, k) {
  const [, pf, ca, b, dm, nn, cd] = misura(gs),
    boss = k === 'capo',
    n = boss ? Math.max(2, Math.round(nn)) : Math.max(1, Math.round(nn)),
    pb = gs >= 9 ? 4 : gs >= 5 ? 3 : 2,
    m = Math.max(1, b - pb),
    v = dm / n,
    CD = Math.max(10, cd || 8 + pb + m);
  const x = {
    n: nome,
    i: 'Improvvisato' + (k ? ' · ' + MISURE.find(y => y[0] === k)[1].toLowerCase() : ''),
    gs,
    ca: Math.round(ca),
    pf: Math.round(pf * (boss ? 1.35 : 1)),
    v: '9 m',
    c: [10 + 2 * m, 10 + 2 * Math.max(1, m - 1), 10 + 2 * Math.max(1, m - 1), 10, 12, 10],
    az: [
      {n: 'Colpo', k: 1, b: Math.round(b), p: 'portata 1,5 m', d: [[inDadi(v, m), '']]},
      {n: 'Colpo da lontano', k: 2, b: Math.round(b), p: 'gittata 18/36 m', d: [[inDadi(v * 0.85, m), '']]}
    ],
    mm: [[0, n]]
  };
  if (boss)
    x.az.push({
      n: 'Attacco ad area',
      k: 's',
      u: 'ricarica 5-6',
      dc: ['des', CD, 1],
      d: [[inDadi(dm * 0.9, 0), '']],
      t: 'Tutti quelli che scegli entro 6 metri.'
    });
  return x;
}
