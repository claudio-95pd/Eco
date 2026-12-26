// gli oggetti: quelli ufficiali dell'SRD 5.1 in italiano, le dotazioni con i prezzi, le misture e le reliquie del manuale di Eco (oggetti.json, si carica solo quando serve).
// Un oggetto: {n,e:nome inglese,a:[altri nomi],r:[rarità: -1 senza magia, 0 comune … 4 leggendario, 5 di Eco],c:tipo,z:di che tipo,s:sintonia (1 o «con un…»),b:che cosa fa,v:come si presenta,x:testo,tb:[{t,h,r}],
//  rg:[Regni dove un piatto è di casa],va:[[rarità,nome,che cosa fa,sottotitolo,come si presenta]] se sotto un nome ce ne sono di più,pz:prezzo,kg:peso,o:'eli'|'rel' dal manuale di Eco,'inv' inventato}
import {alfa, esc} from './attrezzi.js';
import {nome} from './generatore.js';
import * as MG from './incanti.js';
import {CSS as FORMA, campo, scelta, spunta, leggiFile, ricevi} from './forma.js';
import {cassetto, vesti, illustra, okI, blobDi} from './volti.js';
const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+/]+/g, ' ')
    .trim();
const alto = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const RARITA = [
  [0, 'Comuni', 'Comune'],
  [1, 'Non comuni', 'Non comune'],
  [2, 'Rari', 'Raro'],
  [3, 'Molto rari', 'Molto raro'],
  [4, 'Leggendari', 'Leggendario'],
  [5, 'Di Eco', 'Di Eco'],
  [-1, 'Senza magia', 'Senza magia']
];
export const TIPI = [
  ['armi', 'Armi', 'arma'],
  ['armature', 'Armature e scudi', 'armatura'],
  ['pozioni', 'Pozioni e misture', 'pozione'],
  ['pergamene', 'Pergamene', 'pergamena'],
  ['anelli', 'Anelli', 'anello'],
  ['bacchette', 'Bacchette, bastoni, verghe', 'bacchetta'],
  ['meraviglie', 'Oggetti meravigliosi', 'oggetto meraviglioso'],
  ['reliquie', 'Reliquie', 'reliquia'],
  ['piatti', 'Piatti e bevande', 'piatto'],
  ['dotazioni', 'Dotazioni e strumenti', '']
];
const POS = Object.fromEntries(RARITA.map((x, i) => [x[0], i])),
  RAR = Object.fromEntries(RARITA.map(x => [x[0], x[2]]));
let R = null,
  P = null,
  BASE = null,
  MIEI = [];
export const ready = () => R;
// quelli creati dal master stanno in fondo allo stesso elenco: si cercano, si danno e, se lui vuole (gz), escono nei negozi e nel bottino
const componi = () => {
  if (BASE) R = BASE.concat(righe(MIEI));
};
export function miei(l) {
  if (l) {
    MIEI = l;
    componi();
  }
  return MIEI;
}
export const inGiro = () => (R || []).filter(o => o.i.o !== 'mio' || o.i.gz);
// una riga per ogni cosa che si può trovare: la pozione di guarigione ne fa quattro, una per rarità
export function righe(D) {
  const l = [];
  D.forEach((i, k) => {
    const base = {
      i,
      k,
      _a: [i.n]
        .concat(i.a || [], i.e || [])
        .map(norm)
        .join(' | '),
      _x: norm(i.x)
    };
    if (i.va) i.va.forEach(v => l.push(Object.assign({}, base, {r: v[0], n: v[1], b: v[2], h: v[3] || '', v: v[4] || i.v})));
    else i.r.forEach(r => l.push(Object.assign({}, base, {r, n: i.n, b: i.b, h: '', v: i.v || ''})));
  });
  l.forEach(o => {
    o._ = norm(o.n);
    o.id = `${o._}~${o.r}`;
  });
  return l;
}
export function load() {
  return (
    P ||
    (P = fetch('oggetti.json')
      .then(r => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(x => {
        BASE = righe(x);
        componi();
        return R;
      })
      .catch(e => {
        P = null;
        throw e;
      }))
  );
}
// ogni parola cercata deve stare nel nome (o in un altro nome); se non basta, si guarda che cosa fa e poi tutto il testo
export function cerca(q, f) {
  if (!R) return [];
  f = f || {};
  const w = norm(q).split(' ').filter(Boolean),
    t = w.join(' '),
    out = [];
  R.forEach(o => {
    if ((f.m && o.i.o !== 'mio') || (f.r != null && o.r !== f.r) || (f.c && o.i.c !== f.c)) return;
    if (!w.length) {
      out.push([0, o]);
      return;
    }
    const N = ` ${o._}`,
      A = `${N} | ${o._a} | ${norm(RAR[o.r])}`,
      B = ` ${norm(o.b)} ${o._x}`;
    const p =
      o._ === t
        ? 0
        : N.startsWith(` ${t}`)
          ? 1
          : w.every(x => N.includes(` ${x}`))
            ? 2
            : w.every(x => A.includes(` ${x}`))
              ? 3
              : w.every(x => x.length > 2 && A.includes(x))
                ? 4
                : w.every(x => x.length > 3 && B.includes(` ${x}`))
                  ? 6
                  : 9;
    if (p < 9) out.push([p, o]);
  });
  const nel = out.some(x => x[0] < 6),
    g = o => o.r === -1 || o.r === 5;
  return out
    .filter(x => !w.length || !nel || x[0] < 6)
    .sort((a, b) => a[0] - b[0] || POS[a[1].r] - POS[b[1].r] || (g(a[1]) ? a[1].k - b[1].k : alfa(a[1]._, b[1]._)))
    .map(x => x[1]);
}
const PREZZO = {mo: 'oro', ma: 'argento', mr: 'rame'};
export const prezzo = i => (i.pz ? i.pz.replace(/ (mo|ma|mr)$/, (m, x) => ` ${PREZZO[x]}`) : '');
const sint = i => (i.s ? 'sintonia' + (i.s === 1 ? '' : ` ${i.s}`) : '');
// il testo: solo la parte che riguarda quella riga, se sotto lo stesso nome ce ne sono tante
function brani(o) {
  const l = (o.i.x || '').split('\n').filter(Boolean);
  if (!o.h) return l;
  const cap = /^\*\*/,
    i = l.findIndex(p => cap.test(p)),
    a = l.findIndex(p => norm(p.slice(2)).startsWith(`${norm(o.h)} `));
  if (i < 0 || a < 0) return l;
  let z = a + 1;
  while (z < l.length && !cap.test(l[z])) z++;
  return l.slice(0, i).concat(l.slice(a, z));
}
// gli incantesimi nominati nel testo si aprono lì: i nomi che sono anche parole di tutti i giorni («luce», «volare», «arma magica») contano solo se il testo dice che si lanciano
let RI = null;
const nomiMg = () => {
  if (RI || !MG.ready()) return RI;
  const l = MG.ready()
      .map(s => esc(s.n.toLowerCase().replace(/'/g, '’')))
      .sort((a, b) => b.length - a.length),
    x = s => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&'),
    amb = n => !n.includes(' ') || /^(respirare sott’acqua|rombo di tuono|arma magica|visione del vero|forma eterea)$/.test(n),
    due = l
      .filter(n => !amb(n))
      .map(x)
      .join('|'),
    una = l.filter(amb).map(x).join('|');
  return (RI = new RegExp(
    `(?<![\\p{L}’])(?:(${due})|(?<=(?:incantesimo|lanciare|lancia|lanciato|ottenere|, | o |: |anche|con) ?)(${una})(?= \\((?:\\d|versione|CD|opale|rubino|diamante)|[.,;]| a volontà| su | per | che | o ))(?![\\p{L}])`,
    'gu'
  ));
};
const magie = (h, on) => {
  const r = on && nomiMg();
  return r
    ? h.replace(r, (m, a, b, i, t) =>
        b && !/incantesim|lanci/.test(t.slice(Math.max(0, i - 420), i))
          ? m
          : `<button type="button" class="ogi" data-oi="${m}">${m}</button>`
      )
    : h;
};
const grassi = s => esc(s).replace(/^\*\*(.+?)\*\*/, '<b>$1</b>');
const testo = l => {
  let h = '',
    ul = 0;
  l.forEach(p => {
    const v = p.startsWith('• ');
    if (v && !ul) h += '<ul>';
    if (!v && ul) h += '</ul>';
    ul = v;
    h += v ? `<li>${esc(p.slice(2))}</li>` : `<p>${grassi(p)}</p>`;
  });
  return h + (ul ? '</ul>' : '');
};
const tab = t =>
  '<div class="ogt"><table>' +
  (t.t ? `<caption>${esc(t.t)}</caption>` : '') +
  (t.h.some(Boolean) ? '<thead><tr>' + t.h.map(x => `<th>${esc(x)}</th>`).join('') + '</tr></thead>' : '') +
  '<tbody>' +
  t.r.map(r => '<tr>' + r.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') +
  '</tbody></table></div>';
const FONTE = {
  eli: 'Dall’Elixirium del manuale di Eco, in breve. Il prezzo lo propone l’app: nel manuale non c’è.',
  rel: 'Dal Reliquarium del manuale di Eco, in breve. Il manuale ne racconta la storia ma non dice che cosa fa: i poteri li decidi tu.',
  mio: 'L’hai creato tu.',
  gas: 'Dal Gastronomicon del manuale di Eco, in breve. Il prezzo lo propone l’app: nel manuale non c’è.',
  inv: 'Inventato per questa app: fra gli oggetti ufficiali gratuiti quelli comuni sono pochissimi.'
};
const tipo = o => {
  const i = o.i;
  if (i.o === 'gas') return i.z === 'primo' || i.z === 'secondo' ? `${i.z} piatto` : i.z;
  if (i.z === 'scudo') return 'scudo';
  if (i.c === 'dotazioni') return i.z === 'cavalcature e veicoli' ? '' : i.z || '';
  if (o.r === -1) return i.z || '';
  const t = (TIPI.find(x => x[0] === i.c) || [])[2] || '';
  return i.o === 'rel'
    ? 'reliquia'
    : i.o === 'eli'
      ? 'mistura'
      : (i.c === 'bacchette' ? (/^(Bastone|Verga)/.exec(i.n) || ['bacchetta'])[0].toLowerCase() : t) +
        (i.z && i.z !== 'scudo' ? ` (${i.z})` : '');
};
export function carta(o, sotto, mg) {
  const i = o.i,
    b = brani(o),
    d = [
      ['Prezzo', prezzo(i)],
      ['Peso', i.kg && i.kg !== '—' ? i.kg : '']
    ].filter(x => x[1]);
  return (
    `<div class="mgc ogc" data-r="${o.r}"><div class="mgt"><b>${esc(o.n)}</b><small>` +
    esc([RAR[o.r], tipo(o), sint(i)].filter(Boolean).join(' · ')) +
    '</small></div>' +
    (d.length ? '<dl>' + d.map(x => `<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('') + '</dl>' : '') +
    '<div class="mgx">' +
    (i.im ? `<img class="ogim" data-oim="${esc(i.id)}" data-zoom="1" alt="${esc(o.n)}">` : '') +
    (i.o === 'gas' ? `<p><b>${esc(o.b)}</b></p>` : '') +
    magie(
      (i.va ? `<p><b>${esc(o.b)}</b></p>` : '') +
        (b.length ? testo(b) : o.b ? `<p>${esc(alto(o.b))}</p>` : '') +
        (i.tb && !o.h ? i.tb.map(tab).join('') : ''),
      mg != null
    ) +
    (mg && MG.trova(mg) ? '<div class="ogm">' + MG.carta(MG.trova(mg), {stretta: 1}) + '</div>' : '') +
    (o.v ? `<p class="mgn">Come si presenta: ${esc(o.v[0].toLowerCase() + o.v.slice(1))}.</p>` : '') +
    (i.seg ? `<p class="ogs"><b>Solo per te.</b> ${esc(i.seg)}</p>` : '') +
    (i.o ? `<p class="mgn">${FONTE[i.o]}</p>` : '') +
    `</div>${sotto || ''}</div>`
  );
}
// come un oggetto finisce in un inventario: nome e testo, oppure (sc) solo come si presenta, con il resto nel segreto del master
export function pacco(o, sc) {
  const i = o.i,
    b = brani(o)
      .map(p => p.replace(/\*\*/g, ''))
      .join('\n'),
    sg = i.seg ? SOLO + i.seg : '',
    tx = !(i.va && !o.h) && i.o !== 'gas' && b && b.length <= (i.o === 'mio' ? 4000 : 900) && !(i.tb && !o.h) ? b : alto(o.b || ''),
    mg = o.r >= 0 && !!o.v,
    im = i.im ? {oid: i.id} : {};
  if (mg && sc)
    return {
      ...im,
      n: /^(Un’|Una |Uno |Un |Stivali|Guanti|Bracciali|Due|Tre|Quattro)/.test(o.v) ? nome(o.v) : o.n.split(' ')[0],
      d: `${o.v}.`,
      ms: true,
      seg: `${o.n} (${RAR[o.r].toLowerCase()}` + (i.s ? `, richiede ${sint(i)}` : '') + `). ${tx}${sg}`
    };
  return {...im, n: o.n, d: tx + (mg && i.s ? (tx ? '\n' : '') + `Richiede ${sint(i)}.` : ''), ...(sg ? {seg: sg.trim()} : {})};
}
// quello che resta al master anche quando svela i poteri: un difetto, una maledizione
const SOLO = '\n\nSolo per te: ';
export const CSS =
  FORMA +
  /* css */ `
.ogs {
  display: flow-root;
  padding: 9px 12px;
  border-radius: 7px;
  border: 1px solid rgba(239, 125, 108, 0.45);
  background: rgba(120, 20, 20, 0.18);
}
.ogs b {
  color: #ef9a8c !important;
}
.mgf3 {
  grid-template-columns: minmax(0, 1fr) auto auto;
}
@container cassa (max-width:520px) {
  .mgf3 {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .mgf3 .mgq {
    grid-column: 1/-1;
  }
}
/* l'illustrazione: compare quando è arrivata */
.ogim {
  float: right;
  max-width: 44%;
  max-height: 230px;
  margin: 2px 0 10px 16px;
  border-radius: 8px;
  border: 1px solid rgba(var(--m-lr), 0.2);
  cursor: zoom-in;
}
.ogim:not([src]) {
  display: none;
}
.ogc .mgx {
  display: flow-root;
}
#ogg {
  padding: 14px 0 10px;
}
#ogg[hidden] {
  display: none;
}
#ogg .mgr {
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 0 9px;
}
#ogg .mgr small {
  grid-column: 2/-1;
}
.mgr i.ogd {
  width: 8px;
  height: 8px;
  align-self: center;
  transform: rotate(45deg);
  background: var(--rk);
  box-shadow: 0 0 7px -1px var(--rk);
}
[data-r='0'] {
  --rk: #c9c2b4;
}
[data-r='1'] {
  --rk: #79c274;
}
[data-r='2'] {
  --rk: #6fa9ec;
}
[data-r='3'] {
  --rk: #bb8cea;
}
[data-r='4'] {
  --rk: #f1a04c;
}
[data-r='5'] {
  --rk: #e3c77a;
}
[data-r='-1'] i.ogd,
i.ogd[data-r='-1'] {
  background: none;
  box-shadow: inset 0 0 0 1px rgba(var(--m-lr), 0.35);
}
.mgl .ck i.ogd {
  display: inline-block;
  flex: none;
  width: 8px;
  height: 8px;
  transform: rotate(45deg);
  background: var(--rk);
}
.ogc .mgt small {
  display: block;
  margin-bottom: 7px;
}
.ogi {
  font: inherit;
  color: inherit;
  background: none;
  border: 0;
  border-bottom: 1px dotted var(--gold);
  padding: 0;
  cursor: pointer;
}
.ogi:hover,
.ogi:focus-visible {
  color: var(--gold-hi);
  outline: none;
  border-bottom-style: solid;
}
.ogm {
  margin: 4px 0 10px;
}
.ogm .mgc {
  margin: 0;
}
.mgr + .mgc .ogm .mgt b {
  display: block;
}
.ogc .mgn {
  margin-top: 4px;
}
.ogt {
  overflow-x: auto;
  margin: 2px 0 10px;
}
.ogt table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  line-height: 1.35;
}
.ogt caption {
  text-align: left;
  font-weight: 700;
  color: var(--gold-hi);
  padding: 4px 0;
}
.ogt th {
  text-align: left;
  font-weight: 500;
  color: var(--muted);
  padding: 4px 10px 4px 0;
}
.ogt td {
  vertical-align: top;
  padding: 5px 10px 5px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
}
.ogt td:first-child {
  white-space: nowrap;
}
.ogt.lar td:first-child {
  white-space: normal;
}
.oga {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  margin: 4px 0 8px;
  padding-top: 9px;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
  font-size: 14px;
  color: var(--muted);
}
.oga .ck {
  padding: 6px 11px;
  font-size: 14px;
}
.oga .ok {
  color: #a5d28f;
}
body .oga select {
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 7px;
  padding: 7px 9px;
}
`;
// ---------------------------------------------------------------- il pannello del master
export function master({PG, getKey, F, db, table, onKey}) {
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'ogg';
  S.hidden = true;
  let ra = null,
    ti = '',
    q = '',
    open = '',
    err = false,
    H = '',
    sc = true,
    dato = {},
    inc = '',
    mio = false,
    E = null,
    OR = '',
    NU = null,
    INV = null,
    del = '',
    CX = '',
    LT = null,
    suT = '',
    PRIMA = null,
    CAMB = '',
    RES = null,
    DA = null,
    BZ = null; // RES: l'elenco dei «Trovati» a cui tornare dopo averne rivisto uno. DA: la strada da cui viene la bozza aperta. BZ: la bozza che aspetta mentre si prova un'altra strada
  S.innerHTML =
    '<div class="oel"><div class="cph"><h2>Oggetti</h2><div class="mgf mgf3"><input class="mgq" type="search" autocomplete="off" placeholder="Nome, anche in inglese, o una parola del testo" aria-label="Cerca un oggetto"><select aria-label="Tipo"><option value="">Ogni tipo</option>' +
    TIPI.map(t => `<option value="${t[0]}">${t[1]}</option>`).join('') +
    '</select><button type="button" class="bt gold" data-on>Nuovo oggetto</button></div></div><div class="mgl" role="group" aria-label="Rarità">' +
    '<button type="button" class="ck on" data-or="">Tutti</button><button type="button" class="ck" data-or="mio">Tuoi</button>' +
    RARITA.map(([v, n]) => `<button type="button" class="ck" data-or="${v}"><i class="ogd" data-r="${v}"></i>${n}</button>`).join('') +
    '</div><div class="mgs"></div></div><div class="oee" hidden></div>';
  const LE = S.querySelector('.oel'),
    ED = S.querySelector('.oee'),
    L = S.querySelector('.mgs'),
    short = id => (PG.find(p => p.id === id) || {}).short || id,
    magico = o => o.r >= 0 && !!o.v;
  const gruppo = o =>
    ra == null
      ? (RARITA.find(x => x[0] === o.r) || [])[1]
      : ra === 5
        ? {
            eli: 'Misture dell’Elixirium',
            rel: 'Reliquie',
            primo: 'Primi piatti',
            secondo: 'Secondi piatti',
            dolce: 'Dolci',
            bevanda: 'Bevande'
          }[o.i.o === 'gas' ? o.i.z : o.i.o]
        : ra === -1
          ? alto(
              (o.i.z || 'dotazioni')
                .replace(/^arma (semplice|da guerra)/, (m, x) => 'armi ' + (x === 'semplice' ? 'semplici' : x))
                .replace(/^armatura (legger|medi|pesant)[ae]$/, (m, x) => `armature ${x}` + (x === 'pesant' ? 'i' : 'e'))
                .replace('scudo', 'scudi')
                .replace('strumento', 'strumenti')
            )
          : '';
  function sotto(o) {
    const d = dato[o.id];
    return (
      '<div class="oga">' +
      (d ? '<span class="ok">✓ ' + (d === 'comune' ? 'in comune' : `a ${esc(short(d))}`) + '</span>' : '') +
      `<select data-od="${esc(o.id)}" aria-label="Dai a"><option value="">` +
      (d ? 'Dallo anche a…' : 'Dai a…') +
      '</option><option value="comune">In comune</option>' +
      PG.map(p => `<option value="${esc(p.id)}">${esc(p.short)}</option>`).join('') +
      '</select>' +
      (magico(o) && getKey()
        ? '<button type="button" class="ck' +
          (sc ? ' on' : '') +
          `" data-os aria-pressed="${sc}">Da scoprire</button><span>` +
          (sc ? 'Vedono solo come si presenta. I poteri li sveli dall’inventario.' : 'Leggono subito che cosa fa.') +
          '</span>'
        : '') +
      '<span style="flex:1"></span>' +
      (o.i.im && window.__scena
        ? `<button type="button" class="lnkb" data-omt="${esc(o.id)}">` +
          (suT === o.id ? 'Togli dal tavolo' : 'Mostra al tavolo') +
          '</button>'
        : '') +
      `<button type="button" class="lnkb" data-oe="${esc(o.id)}">` +
      (o.i.o === 'mio' ? 'Modifica' : 'Fanne uno tuo') +
      '</button>' +
      (o.i.o === 'mio'
        ? `<button type="button" class="lnkb" data-ox="${esc(o.i.id)}">` + (del === o.i.id ? 'Conferma: elimina' : 'Elimina') + '</button>'
        : '') +
      '</div>'
    );
  }
  function draw() {
    if (S.hidden) return;
    const m = !!(E || NU);
    LE.hidden = m;
    ED.hidden = !m;
    if (m) {
      ED.innerHTML = E ? formH() : nuovoH();
      return;
    }
    DA = BZ = null;
    if (!R) {
      L.innerHTML = err
        ? '<p class="mg0">Gli oggetti non si sono caricati: controlla la rete e riapri.</p>'
        : '<p class="mg0">Un momento…</p>';
      H = '';
      return;
    }
    const T = cerca(q, {r: ra, c: ti, m: mio});
    let h = '',
      g = null;
    if (!T.length)
      h =
        mio && !q && !ti
          ? '<p class="mg0">Qui finiscono gli oggetti che crei.</p>'
          : '<p class="mg0">Nessun oggetto ' +
            (q ? 'con queste parole' : 'qui') +
            (ra != null || ti ? '. Prova a togliere i filtri.' : '.') +
            '</p>';
    T.forEach(o => {
      const k = q ? '' : gruppo(o);
      if (k && k !== g) {
        g = k;
        h += `<h3 class="mgh">${esc(k)}</h3>`;
      }
      const on = open === o.id,
        em = [
          o.i.o === 'mio' ? 'tuo' : o.i.o === 'inv' ? 'inventato' : '',
          q && o.r >= 0 ? RAR[o.r].toLowerCase().replace('eco', 'Eco') : '',
          o.i.s ? 'sintonia' : '',
          prezzo(o.i)
        ]
          .filter(Boolean)
          .join(' · ');
      h +=
        `<button type="button" class="mgr" data-r="${o.r}" data-oo="${esc(o.id)}" aria-expanded="${on}"><i class="ogd"></i><b>${esc(o.n)}</b><em>${esc(em)}</em>` +
        (o.b ? `<small>${esc(o.b)}</small>` : '') +
        '</button>' +
        (on ? carta(o, sotto(o), inc) : '');
    });
    if (T.length)
      h +=
        '<p class="blc">Testi e prezzi dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0. Misture, piatti e reliquie dal manuale di Eco. <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    if (h !== H) L.innerHTML = H = h;
    vesti();
  }
  const apri = () => {
    if (!R) {
      err = false;
      load()
        .then(draw)
        .catch(() => {
          err = true;
          draw();
        });
    }
    MG.load()
      .then(draw)
      .catch(() => {});
    draw();
  };
  // l'oggetto arriva nell'inventario come se l'avesse scritto il master; se è da scoprire, nome e poteri restano a lui finché non li svela
  function dai(o, to) {
    if (!window.__dai) return;
    dato[o.id] = to;
    window.__dai(Object.assign(pacco(o, sc && !!getKey()), {o: to}));
    draw();
  }
  const di = k => R.find(o => o.id === k);
  S.addEventListener('input', e => {
    if (e.target.classList.contains('mgq')) {
      q = e.target.value.trim();
      inc = '';
      const T = q && R ? cerca(q, {r: ra, c: ti, m: mio}) : [];
      open = T.length === 1 || (T[0] && T[0]._ === norm(q)) ? T[0].id : '';
      draw();
    }
  });
  S.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.od) {
      if (t.value) dai(di(t.dataset.od), t.value);
    } else if (t.tagName === 'SELECT' && t.closest('.mgf')) {
      ti = t.value;
      draw();
    }
  });
  S.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('mgq')) {
      const b = S.querySelector('.mgr');
      if (b && b.dataset.oo !== open) b.click();
    }
  });
  const filtro = v => {
    mio = v === 'mio';
    ra = mio ? null : v;
    S.querySelectorAll('[data-or]').forEach(b => b.classList.toggle('on', b.dataset.or === (v == null ? '' : String(v))));
  };
  // ---- crearne uno: con lo Scriba o a mano. Restano nel quaderno del master (quaderni/{k}/meta/oggetti), o su questo computer senza la parola
  const LS_ = 'eco-oggetti',
    ls = v => {
      try {
        if (v === undefined) return JSON.parse(localStorage.getItem(LS_) || 'null');
        localStorage.setItem(LS_, JSON.stringify(v));
      } catch (e) {
        return null;
      }
    },
    rif = () => {
      const k = getKey();
      return k && F ? F.doc(db, 'tavoli', table, 'quaderni', k, 'meta', 'oggetti') : null;
    };
  let un = null;
  function keyed() {
    if (un) un();
    un = null;
    miei(ls() || []);
    const r = rif();
    if (r)
      un = F.onSnapshot(
        r,
        d => {
          const l = (d.exists() && d.data().l) || [],
            loc = (ls() || []).filter(x => !l.some(y => y.id === x.id));
          miei(l.concat(loc));
          H = '';
          if (!E && !NU) draw();
        },
        () => {}
      );
    draw();
  }
  function tieni(l) {
    if (JSON.stringify(l).length > 880000) return false;
    miei(l);
    const r = rif();
    if (r) F.setDoc(r, {l}).catch(() => {});
    else ls(l);
    return true;
  }
  const CA = cassetto('oi-', {F, db, table, getKey}),
    immagine = CA.leggi,
    tieniI = CA.tieni,
    conImg = G => {
      const f = G.come === 'disegno' && G.tieni && G.file[0];
      return f && f.f ? illustra(f.f) : '';
    };
  const scr = () => window.__scriba && window.__scriba.ready(),
    optR = RARITA.filter(x => x[0] !== 5).map(x => [x[0], x[2]]),
    optT = TIPI.filter(t => t[0] !== 'piatti').map(t => [t[0], t[1]]),
    MON = [
      ['mo', 'oro'],
      ['ma', 'argento'],
      ['mr', 'rame']
    ];
  const vuoto = () => ({
    nome: '',
    rar: 1,
    cat: 'meraviglie',
    sint: false,
    sintc: '',
    pz: '',
    mon: 'mo',
    kg: '',
    breve: '',
    aspetto: '',
    testo: '',
    seg: '',
    gz: false,
    img: ''
  });
  const inB = i => {
    const m = /^([\d.,]+) (mo|ma|mr)$/.exec(i.pz || '');
    return Object.assign(vuoto(), {
      nome: i.n,
      rar: i.r && i.r[0] !== 5 ? i.r[0] : 1,
      cat: i.c === 'piatti' ? 'pozioni' : i.c || 'meraviglie',
      sint: !!i.s,
      sintc: typeof i.s === 'string' ? i.s : '',
      pz: m ? m[1] : '',
      mon: m ? m[2] : 'mo',
      kg: i.kg || '',
      breve: i.b || '',
      aspetto: i.v || '',
      testo: (i.x || '').replace(/\*\*/g, ''),
      seg: i.seg || '',
      gz: !!i.gz
    });
  };
  const daB = e => {
    const t = (v, n) =>
        String(v == null ? '' : v)
          .trim()
          .slice(0, n),
      r = +e.rar,
      o = {
        n: t(e.nome, 70),
        a: [],
        r: [r],
        c: e.cat,
        z: e.cat === 'dotazioni' ? '' : (TIPI.find(x => x[0] === e.cat) || [])[2] && r === -1 ? TIPI.find(x => x[0] === e.cat)[2] : '',
        b: t(e.breve, 140),
        x: t(e.testo, 4000),
        o: 'mio',
        at: Date.now()
      };
    if (!o.b) o.b = o.x.split(/(?<=[.:;])\s/)[0].slice(0, 120);
    if (r >= 0) o.v = t(e.aspetto, 200).replace(/\.$/, '') || 'Un oggetto che a guardarlo non dice niente';
    else if (t(e.aspetto, 200)) o.x = `${o.x}\n${t(e.aspetto, 200)}`.trim();
    if (e.sint) o.s = t(e.sintc, 60) || 1;
    const z = t(e.pz, 9).replace(/[^\d.,]/g, '');
    if (z && +z.replace(/[.,]/g, '')) o.pz = `${z} ${e.mon}`;
    if (t(e.kg, 20)) o.kg = t(e.kg, 20);
    if (t(e.seg, 900)) o.seg = t(e.seg, 900);
    if (e.gz) o.gz = 1;
    return o;
  };
  // le tre strade restano sempre in vista, anche a bozza aperta: si passa dall'una all'altra senza perdere niente
  const chip = (a, on, t) => '<button type="button" class="ck' + (on ? ' on' : '') + `" aria-pressed="${!!on}" ${a}>${t}</button>`,
    NOMI = {ia: 'Con lo Scriba', img: 'Da un’immagine o un testo'},
    vie = (m, v) =>
      `<div class="mgl" style="margin:0" role="group" aria-label="Come crearlo">${chip('data-om="ia"', m === 'ia', NOMI.ia)}${chip('data-om="img"', m === 'img', NOMI.img)}` +
      chip('data-og="mano"', m === 'mano', v && v !== 'mano' ? 'La bozza' : 'A mano') +
      '</div>';
  function nuovoH() {
    const u = (k, l, c, x) => `<label style="--c:${c}">${l}${x}</label>`,
      se = (k, op) =>
        `<select data-u="${k}">` +
        op.map(([a, b]) => `<option value="${a}"` + (String(NU[k]) === String(a) ? ' selected' : '') + `>${esc(b)}</option>`).join('') +
        '</select>',
      ck = (k, t) => `<label class="bzk" style="--c:6"><input type="checkbox" data-u="${k}"` + (NU[k] ? ' checked' : '') + `>${t}</label>`;
    const m = NU.modo,
      cj = NU.come,
      tst = m === 'img' && cj === 'testo',
      no = scr()
        ? ''
        : '<p class="bzw">Per lo Scriba serve la parola del master e la chiave Gemini (Sessioni → Registrazione). A mano si può sempre.</p>';
    let h = `<div class="bz"><h3>Nuovo oggetto</h3>${vie(m, BZ && BZ.via)}`;
    const scelte =
      '<div class="bzr"' +
      (m === 'img' ? ' style="margin-top:9px"' : '') +
      '>' +
      u('cat', 'Tipo', 4, se('cat', (m === 'img' ? [['', 'Lo dice l’immagine']] : []).concat(optT))) +
      u('rar', 'Rarità', 4, se('rar', optR)) +
      u('per', 'Pensato per', 4, se('per', [['', 'Nessuno in particolare']].concat(PG.map(p => [p.short, p.short])))) +
      `${ck('sint', 'Richiede sintonia')}${ck('mal', 'Con un difetto nascosto')}</div>`;
    if (m === 'ia')
      h +=
        '<fieldset><legend>Che cosa ti serve</legend><div class="bzr">' +
        u(
          't',
          'Descrivilo come ti viene',
          12,
          `<textarea data-u="t" rows="4" placeholder="Una lanterna che mostra le impronte lasciate nell’ultima ora, ma attira chi le ha lasciate">${esc(NU.t)}</textarea>`
        ) +
        `</div><div style="height:9px"></div>${scelte}</fieldset>`;
    else {
      h +=
        '<fieldset><legend>L’immagine</legend><div class="mgl" style="margin:0 0 11px" role="group" aria-label="Che cosa c’è nell’immagine">' +
        chip('data-oc="disegno"', !tst, 'È l’oggetto: inventa che cosa fa') +
        chip('data-oc="testo"', tst, 'È una pagina: trascrivi quello che c’è scritto') +
        '</div>' +
        '<div class="bzd">' +
        NU.file
          .map(
            (f, i) =>
              '<div class="bzv">' +
              (/jpeg|png|webp/.test(f.m) ? `<img alt="${esc(f.n)}" src="data:${f.m};base64,${f.d}">` : `<span>${esc(f.n)}</span>`) +
              `<button type="button" data-ofx="${i}" aria-label="Togli ${esc(f.n)}">✕</button></div>`
          )
          .join('') +
        '<label class="bt">' +
        (NU.file.length ? (tst ? 'Aggiungine' : 'Cambiala') : 'Scegli ' + (tst ? 'i file' : 'l’immagine')) +
        '<input type="file" accept="image/*' +
        (tst ? ',application/pdf" multiple' : '"') +
        ' hidden data-ofi></label>' +
        (NU.file.length
          ? ''
          : '<p>Un disegno, una foto, uno screenshot' +
            (tst ? ' o un PDF di poche pagine' : '') +
            '. Puoi anche trascinarla qui o incollarla con Ctrl+V.</p>') +
        '</div>' +
        (tst
          ? '<div class="bzr" style="margin-top:9px">' +
            u('testo', 'Oppure incolla il testo, anche in inglese', 12, `<textarea data-u="testo" rows="4">${esc(NU.testo)}</textarea>`) +
            '</div>'
          : '<div class="bzr" style="margin-top:9px">' +
            u(
              't',
              'Vuoi che faccia qualcosa di preciso? (facoltativo)',
              12,
              `<textarea data-u="t" rows="2" placeholder="Deve servire a chi si muove di notte">${esc(NU.t)}</textarea>`
            ) +
            `</div>${scelte}<div class="bzr">` +
            ck('tieni', 'Tienila come illustrazione dell’oggetto').replace('--c:6', '--c:12') +
            '</div>') +
        '</fieldset>';
      if (tst && LT)
        h +=
          '<fieldset><legend>Trovati</legend>' +
          LT.map(
            (e, i) =>
              `<div class="bzl"><div><b>${esc(e.nome)}</b><small>` +
              esc([RAR[e.rar], e.breve].filter(Boolean).join(' · ')) +
              '</small></div>' +
              (e.ok
                ? '<span style="color:#a5d28f">✓ salvato</span>'
                : `<button type="button" class="bt" data-ol="${i}">Rivedi</button><button type="button" class="bt gold" data-ols="${i}">Salva</button>`) +
              '</div>'
          ).join('') +
          '</fieldset>';
    }
    return (
      h +
      no +
      '<div class="bzf"><button type="button" class="bt gold" data-og="' +
      (tst ? 'testo' : m) +
      '"' +
      (scr() ? '' : ' disabled') +
      '>' +
      (tst ? 'Leggi' : 'Inventalo') +
      '</button><button type="button" class="bt ghost" data-oz>' +
      (tst && LT ? 'Fatto' : 'Annulla') +
      '</button><span class="bzw' +
      (lavora ? ' wait' : '') +
      '" data-w>' +
      (lavora ? 'Lo Scriba ci sta ancora lavorando…' : '') +
      '</span></div></div>'
    );
  }
  function formH() {
    const e = E;
    return (
      `<div class="bz"><h3>${esc(e.nome || 'Nuovo oggetto')}</h3>` +
      (DA ? vie('mano', DA.via) : '') +
      (INV && INV.length
        ? '<div class="bzi"><b>Inventato dallo Scriba</b><ul>' + INV.map(x => `<li>${esc(x)}</li>`).join('') + '</ul></div>'
        : '') +
      (scr()
        ? `<fieldset><legend>Fallo cambiare allo Scriba</legend><div class="scseg" style="margin:0"><input data-rit autocomplete="off" aria-label="Che cosa cambia" placeholder="Meno potente, ma che si possa usare più spesso"><button type="button" class="bt" data-ort>Cambia</button></div><p class="bzw" data-wr style="margin:7px 0 0">${esc(CAMB)}</p>` +
          (PRIMA ? '<button type="button" class="lnkb" data-orx>Rimetti com’era</button>' : '') +
          '</fieldset>'
        : '') +
      '<fieldset><legend>Che cos’è</legend><div class="bzr">' +
      campo('nome', 'Nome', e.nome, 12, {max: 70}) +
      scelta('cat', 'Tipo', e.cat, 6, optT) +
      scelta('rar', 'Rarità', e.rar, 6, optR) +
      campo('pz', 'Prezzo', e.pz, 3) +
      scelta('mon', 'Monete', e.mon, 3, MON) +
      campo('kg', 'Peso', e.kg, 6, {ph: '0,5 kg'}) +
      spunta('sint', e.sint, 'Richiede sintonia', 6) +
      campo('sintc', 'Con chi, se conta', e.sintc, 6, {ph: 'con un chierico o un paladino'}) +
      '</div></fieldset>' +
      '<fieldset><legend>Che cosa fa</legend><div class="bzr">' +
      campo('breve', 'In una riga', e.breve, 12, {max: 140}) +
      campo('testo', 'Per esteso', e.testo, 12, {area: 1, righe: 5}) +
      campo('aspetto', 'Come si presenta a chi non sa che cos’è', e.aspetto, 12, {ph: 'Un anello di ferro brunito, freddo anche al sole'}) +
      campo('seg', 'Solo per te: difetti, maledizioni, a chi apparteneva', e.seg, 12, {area: 1}) +
      '</div></fieldset>' +
      '<fieldset><legend>Illustrazione</legend><div class="bzd">' +
      (e.img
        ? `<div class="bzv"><img alt="" data-zoom="1" src="${e.img}"><button type="button" data-oix aria-label="Togli l’illustrazione">✕</button></div>`
        : '') +
      '<label class="bt">' +
      (e.img ? 'Cambiala' : 'Aggiungila') +
      '<input type="file" accept="image/*" hidden data-ofi></label><p>' +
      (e.img
        ? 'Chi riceve l’oggetto la vede, anche se i poteri sono da scoprire.'
        : 'Facoltativa. Puoi anche trascinarla qui o incollarla con Ctrl+V.') +
      '</p></div></fieldset>' +
      spunta('gz', e.gz, 'Può uscire nei negozi e nel bottino del Generatore', 12) +
      '<div class="bzf"><button type="button" class="bt gold" data-ok>Salva fra gli oggetti</button><button type="button" class="bt ghost" data-oz>' +
      (del === 'bozza' ? 'Conferma: butta via' : 'Annulla') +
      '</button><span class="bzw" data-w></span></div></div>'
    );
  }
  const dico = (t, k) => {
      const w = ED.querySelector('[data-w]');
      if (w) {
        w.textContent = t;
        w.className = 'bzw' + (k ? ` ${k}` : '');
      }
    },
    inCima = () => {
      (S.closest('#cass') || document.scrollingElement).scrollTop = 0;
      const e = ED.querySelector('[data-u],[data-k]');
      if (e && matchMedia('(hover:hover)').matches) e.focus({preventScroll: true});
    };
  const nuovo = o => {
      NU = Object.assign(
        {modo: 'ia', come: 'disegno', file: [], testo: '', tieni: true, t: '', cat: 'meraviglie', rar: 1, per: '', sint: false, mal: false},
        o || {}
      );
      LT = null;
      RES = null;
      E = null;
      INV = null;
      DA = BZ = null;
      del = '';
      if (!(o && o.cx)) CX = '';
      draw();
      inCima();
    },
    // via: da quale strada arriva (senza, è un oggetto che c'era già). Se una bozza aspettava, resta a un tocco
    apriB = (e, id, inv, via) => {
      const b = via && via !== 'mano' ? BZ : null;
      E = e;
      OR = id || '';
      imN = !!e.img;
      DA = via ? {nu: NU, lt: LT, via, piena: via !== 'mano', z: JSON.stringify(e), im: e.img} : null;
      BZ = null;
      LT = null;
      RES = null;
      PRIMA = b ? b.E : null;
      CAMB = b ? 'Quello che avevi prima c’è ancora.' : '';
      NU = null;
      INV = inv || null;
      del = '';
      draw();
      inCima();
    };
  const nota = (t, k) => {
      if (k !== 'wait') CAMB = t;
      const w = ED.querySelector('[data-wr]');
      if (w) {
        w.textContent = t;
        w.className = 'bzw' + (k ? ` ${k}` : '');
      }
    },
    // lo Scriba ha finito: se intanto si sta scrivendo a mano non si toglie il foglio di sotto, lo si avvisa
    arriva = (G, e, inv, via) => {
      if (NU === G) apriB(e, '', inv, via);
      else if (DA && DA.nu === G) {
        G.esito = {e, inv, via};
        nota(`Lo Scriba ha finito: lo trovi in «${NOMI[via]}».`);
      }
    },
    fine = () => {
      lavora = false;
      ED.querySelectorAll('.bzw.wait').forEach(w => {
        w.textContent = '';
        w.className = 'bzw';
      });
    },
    guaio = (G, e) => {
      const t = e.message || 'Non è riuscito: riprova.';
      if (NU === G) dico(t, 'bad');
      else if (DA && DA.nu === G) nota(t, 'bad');
    };
  function strada(m) {
    del = '';
    NU.modo = m;
    if (m === 'img' && NU.cat === 'meraviglie') NU.cat = '';
    else if (m === 'ia' && !NU.cat) NU.cat = 'meraviglie';
    const x = NU.esito;
    if (x && x.via === m) {
      NU.esito = null;
      apriB(x.e, '', x.inv, m);
      return;
    }
    draw();
  }
  // dalla bozza a un'altra strada: la bozza aspetta, e quello che si è scritto a mano serve allo Scriba come partenza
  function torna(m) {
    if (lavora === 'rit') {
      nota('Lo Scriba sta ancora cambiando questa bozza: un momento.', 'wait');
      return;
    }
    const j = JSON.stringify(E),
      mutata = j !== DA.z,
      G = DA.nu;
    if (DA.via === 'mano' && mutata) {
      const t = [E.nome, E.breve, E.testo, E.aspetto, E.seg]
        .map(x => String(x || '').trim())
        .filter(Boolean)
        .join('\n');
      if (t) G.t = t;
      G.cat = E.cat;
      G.rar = +E.rar;
      G.sint = !!E.sint;
      if (E.img !== DA.im && (G.come === 'disegno' || !G.file.length)) {
        const x = /^data:([^;]+);base64,(.+)$/.exec(E.img);
        G.come = 'disegno';
        G.file = x ? [{n: 'l’illustrazione', m: x[1], d: x[2], f: blobDi(E.img)}] : [];
      }
    }
    BZ = mutata || DA.piena ? {E, INV, PRIMA, CAMB, via: DA.via, z: j, im: E.img} : null;
    NU = G;
    LT = DA.lt;
    E = DA = PRIMA = INV = null;
    CAMB = '';
    strada(m);
    inCima();
  }
  function riprendi() {
    const b = BZ;
    DA = {nu: NU, lt: LT, via: b.via, piena: true, z: b.z, im: b.im};
    E = b.E;
    INV = b.INV;
    PRIMA = b.PRIMA;
    CAMB = b.CAMB;
    OR = '';
    imN = !!E.img;
    BZ = NU = LT = RES = null;
    del = '';
    draw();
    inCima();
  }
  let imN = false; // l'illustrazione è cambiata rispetto a quella salvata
  // quello che arriva dallo Scriba, da una pagina o da un disegno: tipo, rarità e prezzo si riportano ai nostri
  const RN = [
      ['senza magia', -1],
      ['molto raro', 3],
      ['very rare', 3],
      ['non comune', 1],
      ['uncommon', 1],
      ['leggendari', 4],
      ['legendary', 4],
      ['artefatto', 4],
      ['raro', 2],
      ['rara', 2],
      ['rare', 2],
      ['comune', 0],
      ['common', 0]
    ],
    rarDa = (v, d) => {
      const k = norm(v),
        x = RN.find(r => k.includes(r[0]));
      return x ? x[1] : d;
    },
    catDa = (v, d) => (optT.some(x => x[0] === v) ? v : d);
  const prezzoDa = v => {
    const m = /(\d[\d.,]*)\s*(mo|ma|mr|mp|gp|sp|cp|pp)\b/i.exec(String(v || ''));
    if (!m) return {};
    const u = {gp: 'mo', sp: 'ma', cp: 'mr', mp: 'mo', pp: 'mo'}[m[2].toLowerCase()] || m[2].toLowerCase(),
      n = m[1].replace(/[.,](?=\d{3})/g, '').replace(',', '.');
    return {pz: String(/^(mp|pp)$/i.test(m[2]) ? +n * 10 : +n), mon: u};
  };
  async function daImmagine() {
    if (lavora) return;
    const G = NU,
      f = G.file[0];
    if (!f) {
      dico('Scegli prima un’immagine.', 'bad');
      return;
    }
    lavora = true;
    dico('Lo Scriba la sta guardando…', 'wait');
    try {
      const [r, il] = await Promise.all([
          window.__scriba.ask('oggettoimg', {
            t: G.t.trim(),
            img: [{m: f.m, d: f.d}],
            tipo: G.cat && (optT.find(x => x[0] === G.cat) || ['', ''])[1].toLowerCase(),
            rar: RAR[+G.rar].toLowerCase(),
            sint: G.sint,
            mal: G.mal,
            per: G.per
          }),
          conImg(G)
        ]),
        o = r.oggetto || r;
      if (r.errore) throw new Error(`Non ci vedo un oggetto: ${String(r.errore).slice(0, 160)}`);
      if (!o || !o.nome) throw new Error('Lo Scriba ha risposto male: riprova.');
      arriva(G, Object.assign(daScriba(o, G), {cat: G.cat || catDa(o.tipo, 'meraviglie'), img: il || ''}), r.inventato, 'img');
    } catch (e) {
      guaio(G, e);
    }
    fine();
  }
  const daScriba = (o, G) =>
    Object.assign(vuoto(), {
      nome: String(o.nome),
      rar: +G.rar,
      cat: G.cat,
      sint: G.sint,
      breve: String(o.breve || ''),
      aspetto: String(o.aspetto || ''),
      testo: String(o.testo || ''),
      pz: +o.prezzo_oro > 0 ? String(Math.round(+o.prezzo_oro)) : '',
      kg: String(o.peso || ''),
      seg: String(o.segreto || '')
    });
  async function trascrivi() {
    if (lavora) return;
    const G = NU,
      tx = G.testo.trim();
    if (!tx && !G.file.length) {
      dico('Scegli un file o incolla un testo.', 'bad');
      return;
    }
    lavora = true;
    dico('Lo Scriba sta leggendo…', 'wait');
    try {
      const r = await window.__scriba.ask('leggioggetti', {testo: tx.slice(0, 30000), img: G.file.map(x => ({m: x.m, d: x.d}))}),
        l = (Array.isArray(r.oggetti) ? r.oggetti : r.oggetto ? [r.oggetto] : [])
          .filter(o => o && o.nome)
          .slice(0, 8)
          .map(o => {
            const s = String(o.sintonia === true ? 'sì' : o.sintonia || '').trim(),
              si = !!s && !/^(no|nessuna|non )/i.test(s);
            return Object.assign(
              vuoto(),
              {
                nome: String(o.nome),
                rar: rarDa(o.rarita, -1),
                cat: catDa(o.tipo, 'meraviglie'),
                sint: si,
                sintc: si && !/^s[iì]\b/i.test(s) ? s : '',
                kg: String(o.peso || ''),
                breve: String(o.breve || ''),
                aspetto: String(o.aspetto || ''),
                testo: String(o.testo || '')
              },
              prezzoDa(o.prezzo)
            );
          });
      if (!l.length) throw new Error('Non ci trovo nessun oggetto descritto. Se è un disegno, scegli «È l’oggetto».');
      lavora = false;
      if (l.length === 1) {
        if (NU === G) LT = null;
        arriva(G, l[0], null, 'img');
      } else if (NU === G) {
        LT = l;
        draw();
      } else if (DA && DA.nu === G) {
        DA.lt = l;
        nota(`Lo Scriba ha finito: li trovi in «${NOMI.img}».`);
      }
    } catch (e) {
      guaio(G, e);
    }
    fine();
  }
  // un file scelto, incollato o trascinato: nel modulo è l'illustrazione, prima è l'immagine da cui partire
  async function file(l) {
    if (E) {
      const G = E,
        u = await illustra(l[0]);
      if (E !== G) return;
      if (u) {
        E.img = u;
        imN = true;
        ridisegna();
      } else dico('Quell’immagine non si apre: prova con un JPG o un PNG.', 'bad');
      return;
    }
    if (!NU) return;
    const G = NU,
      tst = G.modo === 'img' && G.come === 'testo',
      r = await leggiFile(l, tst ? {} : {max: 1, solo: 1});
    if (NU !== G) return;
    if (r.ok.length) {
      G.file = tst ? G.file.concat(r.ok).slice(-6) : r.ok;
      if (G.modo !== 'img') {
        G.modo = 'img';
        if (G.cat === 'meraviglie') G.cat = '';
      }
      ridisegna();
    }
    if (r.ko) dico(r.ko, 'bad');
  }
  async function ritocca() {
    const i = ED.querySelector('[data-rit]'),
      r = i && i.value.trim();
    if (!r) {
      if (i) i.focus();
      return;
    }
    if (!E) return;
    if (lavora) {
      if (lavora !== 'rit') nota('Lo Scriba sta ancora finendo l’altra richiesta: un momento.', 'wait');
      return;
    }
    lavora = 'rit';
    const G = E,
      d = (t, k) => {
        const w = ED.querySelector('[data-wr]');
        if (w) {
          w.textContent = t;
          w.className = `bzw ${k || ''}`;
        }
      };
    d('Lo Scriba ci sta pensando…', 'wait');
    try {
      const ora = {
          nome: E.nome,
          tipo: E.cat,
          rarita: RAR[+E.rar].toLowerCase(),
          sintonia: E.sint ? E.sintc || 'sì' : '',
          breve: E.breve,
          aspetto: E.aspetto,
          testo: E.testo,
          prezzo: E.pz ? `${E.pz} ${E.mon}` : '',
          peso: E.kg,
          segreto: E.seg
        },
        x = await window.__scriba.ask('ritoccaoggetto', {ora: JSON.stringify(ora), r, nome: E.nome}, {passo: t => d(t, 'wait')}),
        o = x.oggetto || x;
      if (!o || !o.nome) throw new Error('Lo Scriba ha risposto male: riprova.');
      if (E === G) {
        const si = String(o.sintonia === true ? 'sì' : o.sintonia || '').trim(),
          t = (k, v) => (o[k] == null ? v : String(o[k]));
        PRIMA = G;
        E = Object.assign(
          {},
          G,
          {
            nome: t('nome', G.nome),
            cat: catDa(o.tipo, G.cat),
            rar: rarDa(o.rarita, G.rar),
            sint: o.sintonia == null ? G.sint : !!si && !/^(no|nessuna)/i.test(si),
            sintc: !si || /^s[iì]\b/i.test(si) ? '' : si,
            breve: t('breve', G.breve),
            aspetto: t('aspetto', G.aspetto),
            testo: t('testo', G.testo),
            kg: t('peso', G.kg),
            seg: t('segreto', G.seg)
          },
          +o.prezzo_oro > 0 ? {pz: String(Math.round(+o.prezzo_oro)), mon: 'mo'} : {}
        );
        INV = x.inventato.length ? x.inventato : null;
        CAMB = [String(x.cambiato || 'Fatto.'), x.avviso].filter(Boolean).join(' ');
        ridisegna();
      }
    } catch (e) {
      if (E === G) d(e.message || 'Non è riuscito: riprova.', 'bad');
    }
    lavora = false;
  }
  const ridisegna = () => {
    const C = S.closest('#cass') || document.scrollingElement,
      y = C.scrollTop;
    draw();
    C.scrollTop = y;
  };
  let lavora = false;
  async function inventa() {
    if (lavora) return;
    if (!NU.t.trim()) {
      dico('Dimmi almeno com’è.', 'bad');
      return;
    }
    lavora = true;
    dico('Lo Scriba ci sta pensando…', 'wait');
    const G = NU;
    try {
      const r = await window.__scriba.ask(
          'oggetto',
          {
            t: G.t.trim(),
            tipo: (optT.find(x => x[0] === G.cat) || ['', ''])[1].toLowerCase(),
            rar: RAR[+G.rar].toLowerCase(),
            sint: G.sint,
            mal: G.mal,
            per: G.per
          },
          {
            passo: t => {
              if (NU === G) dico(t, 'wait');
            }
          }
        ),
        o = r.oggetto || r;
      if (!o || !o.nome) throw new Error('Lo Scriba ha risposto male: riprova.');
      const il = await conImg(G);
      arriva(G, Object.assign(daScriba(o, G), {img: il}), r.inventato, 'ia');
    } catch (e) {
      guaio(G, e);
    }
    fine();
  }
  const aiTrovati = () => {
    const r = RES;
    RES = null;
    E = null;
    INV = null;
    del = '';
    DA = null;
    NU = r.nu;
    LT = r.lt;
    BZ = r.bz;
    H = '';
    draw();
    const e = ED.querySelector('.bzl');
    if (e) e.scrollIntoView({block: 'center'});
  };
  const nuovoId = () => `o${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  function salva() {
    const o = daB(E);
    if (!o.n) {
      dico('Dagli un nome.', 'bad');
      return;
    }
    o.id = OR || nuovoId();
    if (CX) o.cx = CX;
    const v = MIEI.find(x => x.id === o.id);
    if (imN ? E.img : v && v.im) o.im = 1;
    if (v && v.cx && !o.cx) o.cx = v.cx;
    if (!tieni(MIEI.filter(x => x.id !== o.id).concat(o))) {
      dico('Non c’è più posto: elimina qualche oggetto tuo.', 'bad');
      return;
    }
    if (imN) tieniI(o.id, E.img);
    if (RES) {
      Object.assign(RES.x, E, {ok: 1});
      CX = '';
      aiTrovati();
      return;
    }
    E = null;
    INV = null;
    CX = '';
    q = '';
    S.querySelector('.mgq').value = '';
    ti = '';
    S.querySelector('.mgf select').value = '';
    filtro('mio');
    open = `${norm(o.n)}~${o.r[0]}`;
    H = '';
    draw();
    (S.closest('#cass') || document.scrollingElement).scrollTop = 0;
  }
  ED.addEventListener('input', e => {
    const t = e.target,
      d = t.dataset,
      v = t.type === 'checkbox' ? t.checked : t.value;
    if (d.u && NU) NU[d.u] = v;
    else if (d.k && E) {
      E[d.k] = v;
      if (d.k === 'nome') ED.querySelector('h3').textContent = v || 'Nuovo oggetto';
    }
  });
  ED.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.dataset.rit !== undefined) {
      e.preventDefault();
      ritocca();
    }
  });
  ED.addEventListener('change', e => {
    const t = e.target,
      d = t.dataset;
    if (d.ofi !== undefined) {
      if (t.files.length) file([...t.files]);
      t.value = '';
      return;
    }
    if (t.tagName !== 'SELECT') return;
    if (d.u && NU) NU[d.u] = t.value;
    else if (d.k && E) E[d.k] = t.value;
  });
  S.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (del === 'bozza' && d.oz === undefined) del = '';
    if (d.on !== undefined) {
      nuovo();
      return;
    }
    if (d.og === 'ia') {
      inventa();
      return;
    }
    if (d.og === 'img') {
      daImmagine();
      return;
    }
    if (d.og === 'testo') {
      trascrivi();
      return;
    }
    if (d.ort !== undefined) {
      ritocca();
      return;
    }
    if (d.orx !== undefined) {
      E = PRIMA;
      if (DA) imN = !!E.img;
      PRIMA = null;
      CAMB = 'Rimesso com’era.';
      INV = null;
      ridisegna();
      return;
    }
    if (d.om) {
      if (NU) strada(d.om);
      else if (DA) torna(d.om);
      return;
    }
    if (d.oc) {
      NU.come = d.oc;
      if (d.oc === 'disegno') NU.file = NU.file.filter(f => /^image/.test(f.m)).slice(0, 1);
      draw();
      return;
    }
    if (d.ofx) {
      NU.file.splice(+d.ofx, 1);
      ridisegna();
      return;
    }
    if (d.oix !== undefined) {
      E.img = '';
      imN = true;
      ridisegna();
      return;
    }
    if (d.ol) {
      const r = {nu: NU, lt: LT, x: LT[+d.ol], bz: BZ};
      apriB(Object.assign({}, r.x), '');
      RES = r;
      return;
    }
    if (d.ols) {
      const x = LT[+d.ols],
        o = daB(x);
      o.id = nuovoId();
      if (tieni(MIEI.concat(o))) x.ok = 1;
      else {
        dico('Non c’è più posto: elimina qualche oggetto tuo.', 'bad');
        return;
      }
      ridisegna();
      return;
    }
    if (d.og === 'mano') {
      if (!NU) return;
      if (BZ) {
        riprendi();
        return;
      }
      const G = NU;
      Promise.resolve(conImg(G)).then(img => {
        if (NU === G)
          apriB(
            Object.assign(vuoto(), {cat: G.cat || 'meraviglie', rar: +G.rar, sint: G.sint, testo: G.t || G.testo.trim(), img}),
            '',
            null,
            'mano'
          );
      });
      return;
    }
    if (d.oz !== undefined) {
      if ((E || BZ) && del !== 'bozza') {
        del = 'bozza';
        t.textContent = 'Conferma: butta via';
        return;
      }
      if (E && RES) {
        aiTrovati();
        return;
      }
      del = '';
      E = NU = LT = null;
      INV = null;
      CX = '';
      H = '';
      draw();
      (S.closest('#cass') || document.scrollingElement).scrollTop = 0;
      return;
    }
    if (d.ok !== undefined) {
      salva();
      return;
    }
    // sul tablet va il disegno col nome che i giocatori possono sapere: quello vero solo se non è più da scoprire
    if (d.omt) {
      const o = R.find(x => x.id === d.omt);
      if (!o) return;
      if (suT === o.id) {
        suT = '';
        window.__scena.hide('png');
      } else {
        suT = o.id;
        const nm = pacco(o, sc && !!getKey()).n;
        immagine(o.i.id).then(u => {
          if (u) window.__scena.show({k: 'png', t: nm, s: '', img: u, z: true});
        });
      }
      H = '';
      draw();
      return;
    }
    if (d.oe) {
      const o = R.find(x => x.id === d.oe);
      if (!o) return;
      const b = inB(Object.assign({}, o.i, o.i.va ? {x: brani(o).join('\n')} : {}, {n: o.n, b: o.b || o.i.b, v: o.v || o.i.v, r: [o.r]}));
      const mio_ = o.i.o === 'mio';
      apriB(b, mio_ ? o.i.id : '');
      if (o.i.im) {
        const G = E;
        immagine(o.i.id).then(u => {
          if (E === G && u && !imN) {
            E.img = u;
            ridisegna();
          }
        });
      }
      return;
    }
    if (d.ox) {
      if (del !== d.ox) {
        del = d.ox;
        H = '';
        draw();
        return;
      }
      del = '';
      open = '';
      const v = MIEI.find(x => x.id === d.ox);
      if (v && v.im) tieniI(d.ox, '');
      tieni(MIEI.filter(x => x.id !== d.ox));
      H = '';
      draw();
    }
  });
  ricevi(S, () => !S.hidden && !!(E || NU), file);
  if (onKey) onKey(keyed);
  keyed();
  S.addEventListener('click', e => {
    const f = e.target.closest('[data-or]'),
      r = e.target.closest('[data-oo]');
    if (e.target.closest('[data-os]')) {
      sc = !sc;
      draw();
      return;
    }
    const m = e.target.closest('[data-oi]');
    if (m) {
      inc = inc === m.dataset.oi ? '' : m.dataset.oi;
      draw();
      const c = S.querySelector('.ogm');
      if (c) c.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      return;
    }
    if (f) {
      const v = f.dataset.or;
      filtro(v === '' ? null : v === 'mio' ? v : +v);
      draw();
      return;
    }
    if (r) {
      const y = r.getBoundingClientRect().top,
        k = r.dataset.oo,
        C = S.closest('#cass') || document.scrollingElement;
      open = open === k ? '' : k;
      inc = '';
      draw();
      const n = [...S.querySelectorAll('[data-oo]')].find(b => b.dataset.oo === k);
      if (n) {
        C.scrollTop += n.getBoundingClientRect().top - y;
        n.focus({preventScroll: true});
      }
    }
  });
  addEventListener('eco-regia', e => {
    const Rg = document.getElementById('regia');
    if (Rg && S.parentNode !== Rg.parentNode) Rg.after(S);
    const on = !!(e.detail && e.detail.panel === 'ogg'),
      era = S.hidden;
    S.hidden = !on;
    if (on && era) {
      apri();
      if (matchMedia('(hover:hover)').matches) S.querySelector('.mgq').focus({preventScroll: true});
    }
  });
  // da un altro pannello: «mostrami questo»
  window.__oggetti = {
    img: immagine,
    vesti,
    miei: r => righe(MIEI).filter(o => o.i.gz && o.r === r),
    daCodex: e => {
      if (window.__regia) window.__regia.apri('ogg');
      const x = MIEI.find(y => y.cx === e.id);
      if (x) {
        E = NU = null;
        q = '';
        S.querySelector('.mgq').value = '';
        filtro('mio');
        open = `${norm(x.n)}~${x.r[0]}`;
        load()
          .then(() => {
            H = '';
            draw();
          })
          .catch(() => {});
        return;
      }
      CX = e.id;
      const f = e.f || {},
        im = okI(e.img) && /^data:([^;]+);base64,(.+)$/.exec(e.img);
      nuovo({
        cx: e.id,
        file: im ? [{n: 'l’immagine del Codex', m: im[1], d: im[2], f: blobDi(e.img)}] : [],
        t: (
          `${e.t}. ` +
          [e.x]
            .concat(Object.values(f))
            .filter(Boolean)
            .join('\n')
            .replace(/\[\[|\]\]|[#*>|]/g, '')
        )
          .replace(/\n{2,}/g, '\n')
          .trim()
          .slice(0, 1200)
      });
    },
    mostra: n => {
      E = NU = null;
      q = n;
      inc = '';
      S.querySelector('.mgq').value = n;
      filtro(null);
      ti = '';
      S.querySelector('.mgf select').value = '';
      load()
        .then(() => {
          const T = cerca(n);
          open = T[0] ? T[0].id : '';
          draw();
        })
        .catch(() => {
          err = true;
          draw();
        });
      if (window.__regia) window.__regia.apri('ogg');
    }
  };
}
