// la scheda di un mostro: come si legge, come si scrive a mano o con lo Scriba, e che cosa fanno le azioni leggendarie e quelle di tana.
// Il formato compatto è quello di bestie.js, con in più: le:[[nome,testo,{dc,d,az}]], ln: quante a round, ta:[[nome,testo,{dc,d}]] azioni di tana, mio:1 scritto dal master.
// La «bozza» è lo stesso mostro con le chiavi in chiaro: è quella che si modifica nel bestiario e che risponde lo Scriba.
import {esc} from './attrezzi.js';
import * as B from './bestie.js';
import * as MG from './incanti.js';
import {ABN} from './condizioni.js';
const AB = ['for', 'des', 'cos', 'int', 'sag', 'car'],
  ap = s => esc(String(s || '').replace(/'/g, '’'));
const T = (s, n) =>
    String(s == null ? '' : s)
      .replace(/\r/g, '')
      .trim()
      .slice(0, n || 80),
  N = (v, a, b, d) => {
    const x = parseInt(
      String(v == null ? '' : v)
        .replace('−', '-')
        .replace(/[^\d-]/g, ''),
      10
    );
    return isNaN(x) ? d : Math.max(a, Math.min(b, x));
  };
// ---- i dadi scritti come si parla: «2d6 + 3 taglienti + 1d6 fuoco» ↔ [['2d6+3','taglienti'],['1d6','fuoco']]
export function inDadi(s) {
  const o = [],
    t = String(s || '')
      .replace(/−/g, '-')
      .replace(/\d+\s*\(\s*(\d+d\d+[^)]*)\)/g, ' $1 ')
      .replace(/\s*([+-])\s*/g, '$1')
      .replace(/\bdanni\b|\bda\b|\bdi\b/g, ' '),
    R = /(\d+d\d+(?:[+-]\d+(?![d\d]))?|\d+)([^\d+]*)/g;
  let m;
  while ((m = R.exec(t)) && o.length < 4) {
    const e = m[1],
      ty = m[2]
        .replace(/[^a-zà-ù ]/gi, ' ')
        .replace(/^ *(e|più) +/i, ' ')
        .replace(/ +(e|più) *$/i, ' ')
        .trim()
        .toLowerCase()
        .slice(0, 24),
      k = /^(\d+)d(\d+)/.exec(e);
    if (k && (+k[1] > 40 || +k[2] > 100 || +k[1] < 1 || +k[2] < 2)) continue;
    o.push([e, ty]);
  }
  return o;
}
const daDadi = l => (l || []).map(x => x[0].replace('-', '−') + (x[1] ? ` ${x[1]}` : '')).join(' + ');
// ---- gli incantesimi stanno nel tratto «Incantesimi», scritti sempre allo stesso modo: così li leggono la scheda, lo scontro e la prova
export const COME = [
  ['t', 'Trucchetti'],
  ['v', 'A volontà'],
  ['3', '3/giorno'],
  ['2', '2/giorno'],
  ['1', '1/giorno']
];
const testoMg = I =>
  `CD ${I.cd}, +${I.at} per colpire. ` +
  I.g
    .filter(g => g.l.length)
    .sort((a, b) => ord(a.k) - ord(b.k))
    .map(
      g =>
        (g.k === 't'
          ? 'Trucchetti'
          : g.k === 'v'
            ? 'A volontà'
            : /^\d$/.test(g.k)
              ? `${g.k}/giorno`
              : `${g.k.slice(1)}° livello (${g.s} slot)`) +
        ': ' +
        g.l.map(x => x.replace(/[.,:]/g, '').toLowerCase()).join(', ')
    )
    .join('. ') +
  '.';
const ord = k => (k === 't' ? 0 : k === 'v' ? 1 : /^\d$/.test(k) ? 5 - k : 10 + +k.slice(1));
// dal mostro com'è: {cd,at,g:[{k:'t'|'v'|'1'…'3'|'L1'…'L9',s:slot,l:[nomi]}]}
export function incantesimi(b) {
  const M = B.magie(b);
  return M
    ? {
        cd: M.cd,
        at: M.at,
        g: M.g.map(g => ({
          k: g.lv != null ? `L${g.lv}` : g.max ? String(Math.min(3, g.max)) : g.k === 'gA' ? 'v' : 't',
          s: g.lv != null ? g.max || 1 : 0,
          l: g.l.slice()
        }))
      }
    : null;
}
// i numeri tipici di un grado: la tabella si ferma a 13, da lì in su si va dritti
export const tipici = gs => {
  const m = B.misura(gs).slice(),
    k = Math.max(0, gs - 13);
  if (k) {
    m[1] += 22 * k;
    m[2] += 0.35 * k;
    m[3] += 0.45 * k;
    m[4] += 6 * k;
    m[6] = (m[6] || 17) + 0.45 * k;
  }
  return m;
};
export const cdTipica = gs => {
  const m = tipici(gs);
  return {cd: Math.max(11, Math.round(m[6] || 8 + m[3])), at: Math.max(3, Math.round(m[3]))};
};
const SLOT = {1: 4, 2: 3, 3: 3, 4: 3, 5: 2, 6: 1, 7: 1, 8: 1, 9: 1};
// aggiunge un incantesimo: i trucchetti da soli al loro posto, gli altri come si è scelto ('L' con gli slot del loro livello)
export function conMagia(I, s, come) {
  I.g.forEach(g => {
    g.l = g.l.filter(x => MG.trova(x) !== s);
  });
  I.g = I.g.filter(g => g.l.length);
  const k = !s.l && come !== 'v' ? 't' : come === 'L' ? `L${s.l}` : come,
    g = I.g.find(x => x.k === k);
  if (g) g.l.push(s.n.toLowerCase());
  else I.g.push({k, s: k[0] === 'L' ? SLOT[s.l] || 1 : 0, l: [s.n.toLowerCase()]});
  I.g.sort((a, b) => ord(a.k) - ord(b.k));
  return I;
}
export function metti(b, I) {
  const x = B.copia(b);
  x.tr = (x.tr || []).filter(t => !/^Incantesimi/.test(t[0]));
  if (I && I.g.some(g => g.l.length)) {
    x.tr.push(['Incantesimi', testoMg(I)]);
  }
  delete x.sc;
  return x;
}
// ---- azioni leggendarie e di tana: che cosa si tira. Quelle ufficiali sono solo testo, e il tiro si legge da lì
export function mosse(b, q) {
  return (b[q] || []).map(x => {
    const c = /costa (\d) azioni/.exec(x[0]),
      t = x[1] || '',
      e = x[2] || {},
      ts = /tiro salvezza su (Forza|Destrezza|Costituzione|Intelligenza|Saggezza|Carisma) con CD (\d+)/.exec(t),
      dn = [...t.matchAll(/\((\d+d\d+(?: ?[+-] ?\d+)?)\) danni (?:da |di )?([a-zà-ù]+)/g)]
        .filter((x, i, l) => !i || x.index - l[i - 1].index - l[i - 1][0].length < 9)
        .map(x => [x[1].replace(/ /g, ''), x[2]]),
      k = ts && AB.find(a => ABN[a] === ts[1]);
    const o = {
      n: x[0].replace(/ \(costa \d azioni\)/, ''),
      c: c ? +c[1] : 1,
      t,
      dc: e.dc || (ts ? [k, +ts[2], /metà/.test(t) ? 1 : 0] : null),
      d: e.d || dn,
      az: -1
    };
    if (e.az) o.az = b.az.findIndex(a => B.norm(a.n) === B.norm(e.az));
    else if (!o.dc) {
      const w = B.norm(`${o.n} ${t}`);
      o.az = b.az.findIndex(a => {
        const p = B.norm(a.n).split(' ')[0].slice(0, 5);
        return p.length > 3 && ` ${w}`.includes(` ${p}`) && /attacc|usa |effettua|sferra|compie/.test(w);
      });
    }
    if (b.sc && !e.dc && o.dc) o.dc[1] += Math.round(b.sc / 2);
    return o;
  });
}
export const quante = b => (b.le && b.le.length ? b.ln || 3 : 0);
export const resist = b => {
  const x = (b.tr || []).map(t => /^Resistenza leggendaria \((\d)\/giorno\)/i.exec(t[0])).find(Boolean);
  return x ? +x[1] : 0;
};
// ---- la bozza
const vuota = () => ({
  nome: '',
  tipo: '',
  gs: 1,
  ca: 13,
  pf: 30,
  velocita: '9 m',
  car: [10, 10, 10, 10, 10, 10],
  ts: {},
  abilita: '',
  sensi: '',
  resistenze: '',
  immunita: '',
  vulnerabilita: '',
  condizioni: '',
  azioni: [],
  multi: '',
  incantesimi: null,
  tratti: [],
  reazioni: [],
  leggendarie: [],
  nleg: 3,
  resleg: 0,
  tana: [],
  tattica: ''
});
const GS = [0, 0.125, 0.25, 0.5];
export const gradi = GS.concat([...Array(30).keys()].map(i => i + 1));
const gsV = v => {
  const s = String(v == null ? '' : v)
      .replace(',', '.')
      .trim(),
    f = /^1\/(\d)$/.exec(s),
    x = f ? 1 / f[1] : parseFloat(s);
  return isNaN(x) ? 1 : gradi.reduce((a, g) => (Math.abs(g - x) < Math.abs(a - x) ? g : a), 0);
};
const tipoAz = a => (a.k === 's' ? (a.dc ? 'ts' : 'testo') : a.k === 2 ? 'distanza' : a.k === 3 ? 'entrambe' : 'mischia');
export function inBozza(b) {
  const o = vuota(),
    mm = Object.fromEntries(b.mm || []);
  Object.assign(o, {
    nome: b.n || '',
    tipo: b.i || '',
    gs: b.gs == null ? 1 : b.gs,
    ca: b.ca || 10,
    pf: b.pf || 1,
    velocita: b.v || '9 m',
    car: (b.c || o.car).slice(),
    ts: Object.assign({}, b.ts || {}),
    abilita: b.ab || '',
    sensi: b.se || '',
    resistenze: b.res || '',
    immunita: b.imm || '',
    vulnerabilita: b.vul || '',
    condizioni: b.cim || '',
    multi: b.mu || '',
    tattica: b.tat || ''
  });
  o.azioni = (b.az || []).map((a, i) => ({
    nome: a.n,
    tipo: tipoAz(a),
    colpire: a.b == null ? '' : a.b,
    portata: a.p || '',
    danni: daDadi(a.d),
    ts: a.dc ? a.dc[0] : '',
    cd: a.dc ? a.dc[1] : '',
    meta: !!(a.dc && a.dc[2]),
    extra: daDadi(a.dd),
    usi: a.u || '',
    testo: a.t || '',
    volte: mm[i] || 0
  }));
  if (!(b.mm || []).length && o.azioni.length) {
    const t = B.turno(b)[0];
    if (t) o.azioni[t[0]].volte = 1;
  }
  o.incantesimi = incantesimi(b);
  const R = resist(b);
  o.resleg = R;
  o.tratti = (b.tr || [])
    .filter(x => !/^Incantesimi/.test(x[0]) && !/^Resistenza leggendaria/i.test(x[0]))
    .map(x => ({nome: x[0], testo: x[1] || ''}));
  o.reazioni = (b.re || []).map(x => ({nome: x[0], testo: x[1] || ''}));
  o.nleg = b.ln || 3;
  const mo = q =>
    mosse(b, q).map((m, i) => ({
      nome: m.n,
      costo: m.c,
      azione: m.az >= 0 ? b.az[m.az].n : '',
      ts: m.dc ? m.dc[0] : '',
      cd: m.dc ? m.dc[1] : '',
      meta: !!(m.dc && m.dc[2]),
      danni: daDadi(m.d),
      testo: m.t
    }));
  o.leggendarie = mo('le');
  o.tana = mo('ta');
  return o;
}
const abil = v => {
    const k = B.norm(v).slice(0, 3);
    return AB.includes(k) ? k : '';
  },
  lista = v => (Array.isArray(v) ? v : []),
  unisci = v => (Array.isArray(v) ? v.join(', ') : v);
const usi = v => {
  const s = B.norm(v),
    r = /ricarica\D*(\d)(?:\D+(\d))?/.exec(s),
    g = /(\d)\D*(?:giorno|al di)/.exec(s);
  return r ? `ricarica ${r[1]}` + (r[1] === '6' ? '' : '-6') : g ? `${g[1]}/giorno` : /riposo/.test(s) ? '1/giorno' : '';
};
// qualunque cosa arrivi (a mano, dallo Scriba, da un testo incollato) esce un mostro che l'app sa usare
export function daBozza(o) {
  o = Object.assign(vuota(), o || {});
  const g = gsV(o.gs),
    m = tipici(g),
    tip = cdTipica(g),
    x = {
      n: T(o.nome, 60) || 'Senza nome',
      i: T(o.tipo, 70),
      gs: g,
      ca: N(o.ca, 1, 30, Math.round(m[2])),
      pf: N(o.pf, 1, 2000, Math.round(m[1])),
      v: T(o.velocita, 70) || '9 m',
      c: AB.map((a, i) => N(Array.isArray(o.car) ? o.car[i] : (o.car || {})[a], 1, 30, 10)),
      mio: 1
    };
  const ts = {};
  AB.forEach(a => {
    const v = N((o.ts || {})[a], -5, 20, null);
    if (v != null) ts[a] = v;
  });
  if (Object.keys(ts).length) x.ts = ts;
  [
    ['ab', 'abilita'],
    ['se', 'sensi'],
    ['res', 'resistenze'],
    ['imm', 'immunita'],
    ['vul', 'vulnerabilita'],
    ['cim', 'condizioni']
  ].forEach(([k, f]) => {
    const v = T(unisci(o[f]), 200);
    if (v) x[k] = v;
  });
  const mm = [];
  x.az = [];
  lista(o.azioni)
    .slice(0, 14)
    .forEach(a => {
      if (!a || !T(a.nome)) return;
      const t = a.tipo === 'ts' || a.tipo === 'testo' || a.tipo === 'distanza' || a.tipo === 'entrambe' ? a.tipo : 'mischia',
        ab = abil(a.ts),
        d = inDadi(a.danni),
        dd = inDadi(a.extra),
        u = usi(a.usi),
        y = {n: T(a.nome, 50)},
        dc = ab ? [ab, N(a.cd, 5, 30, tip.cd), a.meta ? 1 : 0] : null;
      if (t === 'ts' || t === 'testo') {
        y.k = 's';
        if (t === 'ts' && dc) {
          y.dc = dc;
          if (d.length) y.d = d;
        }
      } else {
        y.k = t === 'distanza' ? 2 : t === 'entrambe' ? 3 : 1;
        y.b = N(a.colpire, -5, 25, Math.round(m[3]));
        y.p = T(a.portata, 50) || (y.k === 2 ? 'gittata 24/96 m' : 'portata 1,5 m');
        if (d.length) y.d = d;
        else if (!dc && !T(a.testo)) y.d = [['1d6', '']];
        if (dc) {
          y.dc = dc;
          if (dd.length) y.dd = dd;
        }
      }
      if (u) y.u = u;
      const tx = T(a.testo, 900);
      if (tx) y.t = tx;
      const v = N(a.volte, 0, 6, 0);
      if (v && y.k !== 's') mm.push([x.az.length, v]);
      x.az.push(y);
    });
  if (mm.reduce((s, y) => s + y[1], 0) > 1) x.mm = mm;
  const mu = T(o.multi, 300),
    tat = T(o.tattica, 400);
  if (mu) x.mu = mu;
  if (tat) x.tat = tat;
  const cop = l =>
    lista(l)
      .filter(t => t && (T(t.nome) || T(t.testo)))
      .slice(0, 14)
      .map(t => [T(t.nome, 60) || 'Tratto', T(t.testo, 900)]);
  x.tr = cop(o.tratti);
  const R = N(o.resleg, 0, 9, 0);
  if (R) x.tr.unshift([`Resistenza leggendaria (${R}/giorno)`, 'Se fallisce un tiro salvezza, può scegliere di superarlo comunque.']);
  const re = cop(o.reazioni);
  if (re.length) x.re = re;
  const mo = (l, leg) =>
    lista(l)
      .filter(t => t && T(t.nome))
      .slice(0, 8)
      .map(t => {
        const e = {},
          ab = abil(t.ts),
          d = inDadi(t.danni),
          c = leg ? N(t.costo, 1, 3, 1) : 1,
          az = leg && T(t.azione) && x.az.find(y => B.norm(y.n) === B.norm(t.azione));
        if (az) e.az = az.n;
        else {
          if (ab) e.dc = [ab, N(t.cd, 5, 30, tip.cd), t.meta ? 1 : 0];
          if (d.length) e.d = d;
        }
        return [T(t.nome, 50).replace(/ \(costa \d azioni\)/, '') + (c > 1 ? ` (costa ${c} azioni)` : ''), T(t.testo, 700)].concat(
          Object.keys(e).length ? [e] : []
        );
      });
  const le = mo(o.leggendarie, 1),
    ta = mo(o.tana);
  if (le.length) {
    x.le = le;
    const n = N(o.nleg, 1, 5, 3);
    if (n !== 3) x.ln = n;
  }
  if (ta.length) x.ta = ta;
  return metti(x, magieDi(o.incantesimi, tip));
}
// gli incantesimi: con i gruppi già fatti, o come elenchi per livello come li scrive lo Scriba
// la bozza come la capisce lo Scriba: le stesse parole che usa lui
export function perScriba(E) {
  const o = {};
  [
    'nome',
    'tipo',
    'ca',
    'pf',
    'velocita',
    'car',
    'ts',
    'abilita',
    'sensi',
    'resistenze',
    'immunita',
    'vulnerabilita',
    'condizioni',
    'azioni',
    'multi',
    'tratti',
    'reazioni',
    'resleg',
    'nleg',
    'leggendarie',
    'tana',
    'tattica'
  ].forEach(k => {
    const v = E[k];
    if (v === '' || v == null || (Array.isArray(v) && !v.length)) return;
    o[k] = v;
  });
  o.gs = B.gsTxt(+E.gs);
  const I = E.incantesimi;
  if (I && I.g && I.g.length) {
    const m = (o.incantesimi = {cd: I.cd, colpire: I.at});
    I.g.forEach(g => {
      if (g.k === 't') m.trucchetti = g.l;
      else if (g.k === 'v') m.a_volonta = g.l;
      else if (g.k[0] === 'L') (m.livelli = m.livelli || []).push({livello: +g.k.slice(1), slot: g.s, lista: g.l});
      else m[`al_giorno_${g.k}`] = g.l;
    });
  }
  return o;
}
export function magieDi(I, tip) {
  if (!I) return null;
  const o = {cd: N(I.cd, 8, 30, tip.cd), at: N(I.at != null ? I.at : I.colpire, 0, 20, tip.at), g: []},
    add = (k, s, l) => {
      l = lista(l)
        .map(x => T(x, 60))
        .filter(Boolean)
        .slice(0, 14);
      if (MG.ready()) l = l.filter(x => MG.trova(x)).map(x => MG.trova(x).n.toLowerCase());
      if (l.length) o.g.push({k, s, l: [...new Set(l)]});
    };
  if (Array.isArray(I.g)) I.g.forEach(g => add(g.k, N(g.s, 1, 9, 1), g.l));
  else {
    add('t', 0, I.trucchetti);
    add('v', 0, I.a_volonta);
    ['3', '2', '1'].forEach(k => add(k, 0, I[`al_giorno_${k}`]));
    lista(I.livelli).forEach(l => {
      const v = N(l && l.livello, 1, 9, 0);
      if (v) add(`L${v}`, N(l.slot, 1, 9, SLOT[v]), l.lista);
    });
  }
  return o.g.length ? o : null;
}
// ---- quanto è forte davvero, contro i numeri tipici del suo grado: serve a chi lo inventa
export function peso(b) {
  const m = tipici(b.gs),
    d = dannoPieno(b),
    r = (v, t) => v / Math.max(1, t),
    q = (r(d, m[4]) + r(b.pf * (1 + 0.05 * (b.ca - m[2])), m[1])) / 2;
  return {
    d: Math.round(d),
    dt: Math.round(m[4]),
    pf: Math.round(m[1]),
    ca: Math.round(m[2]),
    b: Math.round(m[3]),
    cd: tipCd(b.gs),
    q,
    t:
      q < 0.62
        ? 'Più debole del suo grado: potrebbe valere meno.'
        : q > 1.55
          ? 'Più forte del suo grado: potrebbe valere di più.'
          : 'In linea con il suo grado.'
  };
}
const tipCd = g => cdTipica(g).cd;
function dannoPieno(b) {
  let t = B.dpr(b);
  const L = mosse(b, 'le'),
    A = x =>
      x.az >= 0
        ? (b.az[x.az].d || []).reduce((s, y) => s + B.avg(y[0]), 0) * 0.65
        : (x.d || []).reduce((s, y) => s + B.avg(y[0]), 0) * 0.75,
    S = (b.az || [])
      .filter(a => a.k === 's' && a.dc && a.d)
      .map(a => a.d.reduce((s, y) => s + B.avg(y[0]), 0) * (/ricarica/.test(a.u || '') ? 0.8 : 0.5));
  if (L.length) t += Math.max(...L.map(x => A(x) / x.c)) * quante(b);
  t = Math.max(t, ...S);
  return B.magie(b) ? Math.max(t, tipici(b.gs)[4] * 0.85) : t;
}
// ---- la scheda da leggere. o.mg: l'incantesimo aperto; gli incantesimi sono tasti data-oi, come negli oggetti
const mg = v => B.sg(Math.floor((v - 10) / 2));
// o.img: l'illustrazione già pronta, o.im: il suo nome nel cassetto dei mostri
export function carta(b, o) {
  o = o || {};
  const p = (n, t) => `<p><b>${ap(n)}.</b> ${ap(t)}</p>`,
    M = B.magie(b),
    riga = [
      ['CA', b.ca],
      ['PF', b.pf + (b.dv ? ` (${b.dv.replace('+', ' + ')})` : '')],
      ['Velocità', b.v]
    ].filter(x => x[1]),
    det = [
      [
        'Tiri salvezza',
        b.ts &&
          AB.filter(k => b.ts[k] != null)
            .map(k => `${ABN[k]} ${B.sg(b.ts[k])}`)
            .join(', ')
      ],
      ['Abilità', b.ab],
      ['Resistenze ai danni', b.res],
      ['Immunità ai danni', b.imm],
      ['Vulnerabilità', b.vul],
      ['Immunità alle condizioni', b.cim],
      ['Sensi', b.se]
    ].filter(x => x[1]);
  const tiro = a =>
    (a.k === 's' ? '' : `${B.sg(a.b)} a colpire` + (a.p ? `, ${a.p}` : '') + (a.d ? `: ${daDadi(a.d)}` : '') + '. ') +
    (a.dc && !/tiro salvezza/.test(a.t || '')
      ? `TS ${ABN[a.dc[0]]} CD ${a.dc[1]}` +
        (a.d && a.k === 's' && a.d.length
          ? `: ${daDadi(a.d)}` + (a.dc[2] ? ', metà se riesce' : '')
          : a.dd
            ? `: ${daDadi(a.dd)}` + (a.dc[2] ? ', metà se riesce' : '')
            : '') +
        '. '
      : '');
  const mossa = x => {
    const m = x[2] || {};
    return p(
      x[0],
      (m.dc
        ? `TS ${ABN[m.dc[0]]} CD ${m.dc[1]}` + (m.d ? `: ${daDadi(m.d)}` + (m.dc[2] ? ', metà se riesce' : '') : '') + '. '
        : m.d
          ? `${daDadi(m.d)}. `
          : m.az && !x[1]
            ? `Fa un attacco: ${m.az.toLowerCase()}.`
            : '') + (x[1] || '')
    );
  };
  let h =
    `<div class="mgc msc"><div class="mgt"><b>${ap(b.n)}</b><small>` +
    ap([b.i, b.gs != null ? `GS ${B.gsTxt(b.gs)}` : ''].filter(Boolean).join(' · ')) +
    '</small></div><dl>' +
    riga.map(x => `<div><dt>${x[0]}</dt><dd>${ap(x[1])}</dd></div>`).join('') +
    '</dl>';
  if (b.c)
    h +=
      '<div class="msq">' +
      b.c.map((x, i) => `<span><small>${ABN[AB[i]].slice(0, 3)}</small>${x}<i>${mg(x)}</i></span>`).join('') +
      '</div>';
  h +=
    '<div class="mgx">' +
    (o.im || o.img
      ? `<img class="ogim" data-zoom="1" alt="${ap(b.n)}"` + (o.img ? ` src="${o.img}"` : ` data-cas="bi-" data-oim="${o.im}"`) + '>'
      : '') +
    (b.tat ? `<p class="mst">${ap(b.tat)}</p>` : '') +
    det.map(x => p(x[0], x[1])).join('') +
    (b.tr || [])
      .filter(x => !/^Incantesimi/.test(x[0]))
      .map(x => p(x[0], x[1]))
      .join('');
  if (M)
    h +=
      `<h4>Incantesimi<small>CD ${M.cd} · ${B.sg(M.at)} per colpire</small></h4>` +
      M.g
        .map(
          g =>
            `<p class="msm"><b>${ap(g.n)}` +
            (g.lv != null && g.max ? ` (${g.max} slot)` : '') +
            '.</b> ' +
            g.l
              .map(x =>
                MG.trova(x)
                  ? '<button type="button" class="ogi' + (o.mg === x ? ' on' : '') + `" data-oi="${esc(x)}">${ap(x)}</button>`
                  : ap(x)
              )
              .join(', ') +
            '</p>'
        )
        .join('') +
      (o.mg && MG.trova(o.mg) ? '<div class="ogm">' + MG.carta(MG.trova(o.mg), {stretta: 1}) + '</div>' : '');
  h +=
    '<h4>Azioni</h4>' +
    (b.mu
      ? p('Multiattacco', b.mu)
      : (b.mm || []).length
        ? p('Multiattacco', 'Ogni turno ' + b.mm.map(([i, c]) => b.az[i].n.toLowerCase() + (c > 1 ? ` ×${c}` : '')).join(', ') + '.')
        : '') +
    (b.az || []).map(a => p(a.n + (a.u ? ` (${a.u})` : ''), tiro(a) + (a.t || ''))).join('');
  if (b.re && b.re.length) h += '<h4>Reazioni</h4>' + b.re.map(x => p(x[0], x[1])).join('');
  if (b.le && b.le.length)
    h += `<h4>Azioni leggendarie<small>${quante(b)} a round, alla fine del turno di qualcun altro</small></h4>${b.le.map(mossa).join('')}`;
  if (b.ta && b.ta.length) h += `<h4>Azioni di tana<small>una a round, a iniziativa 20</small></h4>${b.ta.map(mossa).join('')}`;
  return `${h}</div>${o.sotto || ''}</div>`;
}
export const CSS = /* css */ `
.msc .msq {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 4px;
  text-align: center;
  margin: 0 0 10px;
  padding: 0 0 9px;
  border-bottom: 1px solid rgba(var(--m-lr), 0.1);
  font-size: 16px;
}
.msq small {
  display: block;
  color: var(--muted);
  font-size: 13px;
}
.msq i {
  display: block;
  font-style: normal;
  font-size: 13.5px;
  color: var(--gold);
}
.msc h4 {
  display: flow-root;
  margin: 14px 0 5px;
  padding-bottom: 3px;
  border-bottom: 1px solid rgba(227, 199, 122, 0.3);
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.msc h4 small {
  font:
    500 13.5px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
  margin-left: 9px;
}
.msc .mgx p {
  white-space: pre-line;
}
.msc .mst {
  padding: 0 0 9px;
  color: var(--gold-hi);
}
.msm button {
  white-space: nowrap;
}
.msm button.on {
  color: var(--gold-hi);
  border-bottom-style: solid;
}
`;
