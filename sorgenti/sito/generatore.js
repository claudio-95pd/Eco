// il generatore del master: persone, cianfrusaglie, effetti del Kaos e bottino. I materiali stanno in generi.js.
// Quello che esce resta qui finché il master non lo usa: in campo, nel Codex (come bozza), nell'inventario di qualcuno o in un messaggio.
import {esc} from './attrezzi.js';
import * as B from './bestie.js';
import {gi} from './icone.js';
import {ABN} from './condizioni.js';
let G = null;
const R = n => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  },
  uno = l => l[R(l.length)],
  forse = p => R(1000) < p * 1000;
const pesato = l => {
  const t = l.reduce((s, x) => s + x[1], 0);
  let k = (R(1e6) / 1e6) * t;
  for (const x of l) {
    k -= x[1];
    if (k < 0) return x[0];
  }
  return l[l.length - 1][0];
};
const tira = (n, f, k) => {
  let t = k || 0;
  for (; n-- > 0;) t += 1 + R(f);
  return t;
};
// {o|a} dentro la frase, oppure due frasi intere divise da |: prima il maschile, poi il femminile
export const genere = (t, f) => {
  const x = String(t)
    .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (f ? b : a))
    .split('|');
  return (f && x[1] != null ? x[1] : x[0]).trim();
};
const alto = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
// il nome con cui un oggetto entra nell'inventario: la descrizione senza l'articolo, fino alla prima pausa
export function nome(t) {
  const s = String(t)
    .replace(/^(Un’|Una |Uno |Un |Il |La |Lo |L’|Gli |Le |I )/, '')
    .split(/[.:;,«(]/)[0]
    .trim();
  if (s.length <= 46) return alto(s) || 'Oggetto';
  // troppo lungo: si ferma prima dell'ultimo «con», «che», «su»…, non a metà di una frase
  const c = s.slice(0, s.lastIndexOf(' ', 46)),
    i = [...c.matchAll(/ (?:con|che|su|sul|sulla|sui|sulle|in|per|da|dal|dalla|dai|e|senza|dove) /g)]
      .map(m => m.index)
      .filter(n => n > 10)
      .pop();
  return alto(i ? c.slice(0, i) : c);
}
export const CSS = /* css */ `
.gns {
  display: grid;
  grid-template-columns: repeat(6, auto);
  gap: 0;
  border: 1px solid rgba(227, 199, 122, 0.35);
  border-radius: 8px;
  overflow: hidden;
}
.gns button {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  font:
    700 15px 'Alegreya Sans',
    sans-serif;
  color: var(--ink);
  background: rgba(17, 14, 22, 0.6);
  border: 0;
  border-left: 1px solid rgba(227, 199, 122, 0.2);
  padding: 8px 6px 7px;
  cursor: pointer;
}
.gns button:first-child {
  border-left: 0;
}
.gns svg {
  width: 22px;
  height: 22px;
  color: var(--gold);
  flex: none;
}
.gns button:hover {
  background: rgba(227, 199, 122, 0.1);
}
.gns button.on {
  background: var(--gold);
  color: #231806;
}
.gns button.on svg {
  color: inherit;
}
.gns button:focus-visible {
  outline: 2px solid var(--gold-hi);
  outline-offset: -3px;
}
.gnc {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 4px 0 14px;
}
.gnc select {
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 8px;
  padding: 9px 10px;
  flex: 1;
  min-width: 118px;
}
.gnc .bt.gold {
  margin-left: auto;
}
.gnc .lv {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 15px;
}
.gnc .lv .bt {
  width: 34px;
  height: 34px;
  padding: 0;
  font-size: 18px;
}
.gnp {
  border-radius: 8px;
  border: 1px solid rgba(227, 199, 122, 0.32);
  background: linear-gradient(160deg, rgba(227, 199, 122, 0.08), transparent 42%), rgba(17, 14, 22, 0.6);
  padding: 14px 16px;
}
.gnp h3 {
  margin: 0;
  font:
    700 25px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
  display: flex;
  align-items: center;
  gap: 8px;
}
.gnp h3 + p {
  margin: 3px 0 10px;
  color: var(--muted);
  font-size: 15.5px;
}
.gnr {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr) 34px;
  gap: 10px;
  align-items: start;
  padding: 7px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.09);
  font-size: 16px;
  line-height: 1.4;
}
.gnr > span {
  color: var(--muted);
  font-size: 14px;
  padding-top: 2px;
}
.gnr small {
  display: block;
  font-size: 14px;
  line-height: 1.38;
  color: var(--muted);
  margin-top: 1px;
}
.gnr small.ma {
  color: var(--gold);
}
.gnq {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.gnq select {
  min-width: 0;
  width: 100%;
}
.gnq .bt.gold {
  grid-column: 1/-1;
  justify-self: end;
  margin: 0;
}
.gnb {
  width: 34px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 0;
  background: none;
  color: var(--muted);
  cursor: pointer;
  border-radius: 6px;
  padding: 0;
}
.gnb svg {
  width: 17px;
  height: 17px;
}
.gnb:hover {
  color: var(--gold-hi);
  background: rgba(227, 199, 122, 0.1);
}
.gnb:focus-visible {
  outline: 2px solid var(--gold);
}
.gnn {
  display: flex;
  flex-wrap: wrap;
  gap: 5px 6px;
  align-items: center;
  margin: 0 0 8px;
  font-size: 13.5px;
  color: var(--muted);
}
.gnn button {
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: none;
  border: 0;
  border-bottom: 1px dotted rgba(227, 199, 122, 0.55);
  padding: 2px 1px;
  margin: 0 5px 0 0;
  cursor: pointer;
}
.gnn button:hover {
  color: var(--gold-hi);
}
.gnn .gnb {
  border: 0;
  color: var(--muted);
  margin: 0;
}
.gnv {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 14px;
  padding: 9px 0 2px;
  border-top: 1px solid rgba(var(--m-lr), 0.09);
  font-size: 15px;
  color: var(--muted);
  align-items: baseline;
}
.gnv b {
  color: var(--ink);
  font-weight: 700;
}
.gnv i {
  font-style: normal;
  flex-basis: 100%;
  font-size: 13.5px;
}
.gna {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 12px;
}
.gna .bt {
  padding: 9px 14px;
}
.gnm {
  font-size: 14px;
  color: var(--muted);
  flex: 1;
  min-width: 120px;
}
.gnl {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 0;
}
.gni {
  display: grid;
  grid-template-columns: 26px minmax(0, 1fr) auto;
  gap: 2px 11px;
  align-items: start;
  padding: 10px 10px 10px 12px;
  border-radius: 8px;
  background: rgba(17, 14, 22, 0.6);
  border: 1px solid rgba(var(--m-lr), 0.12);
}
.gni.mg {
  border-color: rgba(227, 199, 122, 0.45);
  background: linear-gradient(100deg, rgba(227, 199, 122, 0.1), transparent 55%), rgba(17, 14, 22, 0.6);
}
.gni.fat {
  opacity: 0.62;
}
.gni > svg {
  width: 24px;
  height: 24px;
  color: var(--gold);
  margin-top: 1px;
}
.gni b {
  font-weight: 700;
  font-size: 16px;
  line-height: 1.3;
}
.gni b em {
  font-style: normal;
  font-weight: 500;
  font-size: 13px;
  color: var(--gold);
  margin-left: 7px;
  white-space: nowrap;
}
.gni small {
  display: block;
  font-size: 14px;
  line-height: 1.4;
  color: var(--muted);
  margin-top: 2px;
}
.gni small.sg {
  color: var(--ink);
}
.gni .az {
  display: flex;
  align-items: center;
  gap: 2px;
}
.gni select {
  font: inherit;
  font-size: 14px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 7px;
  padding: 6px 6px;
  max-width: 112px;
}
.gni .ok {
  font-size: 14px;
  color: #86d394;
  padding: 0 6px;
}
.gnk {
  border-radius: 8px;
  padding: 18px 18px 16px;
  border: 1px solid var(--kk);
  background: radial-gradient(120% 140% at 0 0, color-mix(in srgb, var(--kk) 20%, transparent), transparent 60%), #0f0c14;
  position: relative;
}
.gnk.lieve {
  --kk: #8f86b8;
}
.gnk.forte {
  --kk: #c58bd8;
}
.gnk.violento {
  --kk: #e2786b;
}
.gnk small {
  font-size: 14px;
  color: var(--kk);
  font-weight: 700;
}
.gnk p {
  margin: 5px 0 0;
  font-size: 19px;
  line-height: 1.42;
}
.gnk p u {
  text-decoration: none;
  font-weight: 700;
  color: var(--gold-hi);
}
.gnk .gnd {
  font-size: 14.5px;
  color: var(--muted);
  margin-top: 9px;
}
.gnh {
  margin: 18px 0 6px;
  font:
    700 15px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.gno {
  display: block;
  width: 100%;
  text-align: left;
  font: inherit;
  font-size: 14.5px;
  line-height: 1.35;
  color: var(--muted);
  background: none;
  border: 0;
  border-top: 1px solid rgba(var(--m-lr), 0.08);
  padding: 7px 4px;
  cursor: pointer;
}
.gno:hover {
  color: var(--ink);
}
.gn3 {
  grid-template-columns: repeat(3, minmax(0, 1fr)) auto;
}
.gn3 .bt.gold {
  grid-column: auto;
}
.gni.nz {
  grid-template-columns: minmax(0, 1fr) auto auto;
  align-items: center;
  padding-left: 14px;
}
.nzp {
  font-weight: 700;
  font-size: 15px;
  color: var(--gold-hi);
  white-space: nowrap;
  padding: 0 4px;
}
.gnn2 {
  margin-top: 12px;
}
.gnn2 .gnh {
  margin: 12px 0 2px;
}
.gnn2 .gnh:first-child {
  margin-top: 0;
}
@container cassa (max-width:560px) {
  .gn3 {
    grid-template-columns: 1fr !important;
  }
  .gni.nz {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  .gni.nz .az {
    grid-column: 1/-1;
    justify-self: end;
  }
  .gnq {
    grid-template-columns: 1fr 1fr;
  }
}
@container cassa (max-width:470px) {
  .gns {
    grid-template-columns: repeat(3, 1fr);
  }
  .gns button:nth-child(4) {
    border-left: 0;
  }
  .gns button:nth-child(n + 4) {
    border-top: 1px solid rgba(227, 199, 122, 0.2);
  }
  .gns button {
    font-size: 14px;
    padding: 7px 2px 6px;
  }
  .gnr {
    grid-template-columns: 70px minmax(0, 1fr) 30px;
  }
}
`;
const INT = [
    ['lieve', 'Lieve'],
    ['forte', 'Forte'],
    ['violento', 'Violento']
  ],
  TAG = [
    ['tasche', 'Tasche'],
    ['forziere', 'Forziere'],
    ['tesoro', 'Tesoro']
  ];
export function master({PG, getKey}) {
  const short = id => (PG.find(p => p.id === id) || {short: id}).short,
    X = () => window.__regia;
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'gen';
  S.hidden = true;
  let tab = 'pers',
    err = false,
    H = '',
    nt = '';
  const TAB = [
    ['pers', 'personaggi', 'Persone'],
    ['cian', 'negozio', 'Cianfrusaglie'],
    ['kaos', 'kaos', 'Kaos'],
    ['bott', 'bottino', 'Bottino'],
    ['nego', 'attivita', 'Negozio'],
    ['trap', 'trappola', 'Trappola']
  ];
  S.innerHTML =
    '<div class="cph"><h2>Generatore</h2><div class="gns" role="group" aria-label="Cosa generare">' +
    TAB.map(t => `<button type="button" data-gt="${t[0]}">${gi(t[1])}${t[2]}</button>`).join('') +
    '</div></div><div class="gnx"></div>';
  const E = S.querySelector('.gnx'),
    again = (v, l) =>
      `<button type="button" class="gnb" data-ga="${v}" title="Cambia" aria-label="Cambia ${esc(l)}">${gi('ancora')}</button>`;
  // un mazzo mischiato per lista: finché non è finito, le cose non si ripetono, neanche la sera dopo
  const MZ = 'eco-mazzi';
  let maz = {};
  try {
    maz = JSON.parse(localStorage.getItem(MZ) || '{}') || {};
  } catch (e) {}
  function pesca(k, l, n) {
    let m = Array.isArray(maz[k]) ? maz[k].filter(i => i < l.length) : [];
    const o = [];
    while (n-- > 0) {
      if (!m.length) {
        m = l.map((x, i) => i);
        for (let i = m.length - 1; i > 0; i--) {
          const j = R(i + 1);
          [m[i], m[j]] = [m[j], m[i]];
        }
      }
      o.push(m.pop());
    }
    maz[k] = m;
    try {
      localStorage.setItem(MZ, JSON.stringify(maz));
    } catch (e) {}
    return o;
  }
  const pq = (k, l) => l[pesca(k, l, 1)[0]];

  // ---- le persone
  const PO = () => Object.keys(G.POPOLI),
    PESO = {luminaris: 42, veltania: 18, dracania: 13, solandria: 14, aurithia: 13};
  let f = {raz: '', pop: '', ses: '', dov: ''},
    P = null,
    prima = [];
  const nomi = p => {
    const q = G.POPOLI[p.pop];
    return uno(p.f ? q.f : q.m) + ` ${uno(q.c)}`;
  };
  const RZ = k => G.SPECIE.find(s => s.k === k);
  // le righe con una @ valgono solo per chi è cresciuto in quei Regni
  const del = (l, p) => {
    const a = l
      .map(x => x.split(' @'))
      .filter(x => !x[1] || x[1].split(' ').includes(p.pop))
      .map(x => x[0]);
    return a.length ? a : l.map(x => x.split(' @')[0]);
  };
  // chi ha piume, squame o pelo non può avere le lentiggini; e due righe d’aspetto non parlano della stessa parte del corpo (squame verdi e squame blu)
  const CORPO = [/squam/, /\bpelo\b/, /\bpelle\b/, /pium|penn/, /gusci/, /orecchi/, /\bocchi/, /artigl|\bdita|\bmani/, /zann|dent/];
  const PELLE = /lentiggin|sopraccigl|ciocca|orecchi|dent[ie]|labbra|voglia|unghie|\bneo\b|nocche|pelle|capell|barba|palpebr/;
  const VOCE = {
    asp: p => {
      const q = G.POPOLI[p.pop],
        s = RZ(p.sp);
      if (p.sp === 'umano') return `${alto(genere(uno(q.asp), p.f))}; ${genere(uno(q.cap), p.f)}.`;
      const l = del(s.x, p),
        a = uno(l);
      let b;
      if (s.pe) {
        const l2 = l.filter(x => x !== a),
          l3 = l2.filter(x => !CORPO.some(r => r.test(a) && r.test(x)));
        b = uno(l3.length ? l3 : l2);
      } else if (s.um && /^(lum|vel)/.test(p.pop) && forse(0.45)) b = uno(q.asp);
      else {
        const c = del(s.cap || q.cap, p).filter(x => !s.sb || !/barba/.test(x));
        b = uno(c.length ? c : q.asp);
      }
      return `${alto(genere(a, p.f))}; ${genere(b, p.f)}.`;
    },
    seg: p => {
      let x,
        g = 0;
      do x = pq('segni', G.SEGNI);
      while (RZ(p.sp).pe && PELLE.test(x) && g++ < 40);
      return `${alto(genere(x, p.f))}.`;
    },
    voce: p => alto(genere(RZ(p.sp).vo ? uno(RZ(p.sp).vo) : pq('voci', G.VOCI), p.f)) + '.',
    car: p => alto(genere(pq('caratteri', G.CARATTERI), p.f)) + '.',
    vuo: p => `${alto(genere(pq('vuole', G.VUOLE), p.f))}.`,
    nas: p => alto(genere(pq('nasconde', G.NASCONDE), p.f)).replace(/([^.!?])$/, '$1.')
  };
  function mest(p) {
    const l = G.MESTIERI.filter(m => !f.dov || m[2] === f.dov);
    p.me = pq(`mestieri-${f.dov || 'tutti'}`, l);
    p.b = p.me[1];
  }
  function numeri(p) {
    const b = B.ready() && B.esatto(p.b),
      s = RZ(p.sp),
      m = i => Math.floor((p.c[i] - 10) / 2);
    if (!b) {
      p.c = null;
      return;
    }
    p.c = b.c.map((x, i) => Math.max(3, x + R(5) - 2 + (s.car[i] || 0)));
    p.ca = s.ca ? Math.max(b.ca, s.ca[0] + (s.ca[1] === 'd' ? m(1) : s.ca[1] === 'c' ? m(2) : 0)) : b.ca;
    p.pf = Math.max(2, Math.round(b.pf * (0.85 + R(31) / 100))) + (p.sp === 'nano-collina' ? parseInt(b.dv, 10) || 1 : 0);
  }
  // l'età di un umano, allungata o accorciata secondo la razza
  function eta(p) {
    const v = RZ(p.sp).eta;
    p.et = Math.max(18, Math.round(v > 1 ? p.eb * (1 + (v - 1) * p.er) : 18 + (p.eb - 18) * v));
  }
  // la razza: quella chiesta, oppure una a caso con le proporzioni del Regno. «nano-» vuol dire tutti i nani
  const razze = () => G.SPECIE.filter(s => !f.raz || s.k === f.raz || (f.raz.slice(-1) === '-' && s.k.startsWith(f.raz))),
    peso = (s, pop) => s.w[PO().indexOf(pop)] || 1e-6;
  function razza(p, altra) {
    let l = razze();
    if (altra && l.length > 1) l = l.filter(s => s.k !== p.sp);
    const nob = /^nobile/.test(p.me[0]) && p.pop === 'solandria';
    p.sp = pesato(l.map(s => [s.k, peso(s, p.pop) * (nob && s.k === 'tiefling' ? 30 : 1) * (altra && s.k === 'umano' ? 0.2 : 1)]));
  }
  function persona() {
    const l = razze(),
      p = {
        pop: f.pop || pesato(PO().map(k => [k, PESO[k] * (f.raz ? l.reduce((t, s) => t + peso(s, k), 0) : 1)])),
        f: f.ses ? f.ses === 'f' : forse(0.5),
        er: 0.5 + R(60) / 100
      };
    mest(p);
    razza(p);
    p.n = nomi(p);
    p.eb =
      18 +
      pesato([
        [R(12), 30],
        [12 + R(18), 40],
        [30 + R(16), 22],
        [46 + R(16), 8]
      ]);
    eta(p);
    Object.keys(VOCE).forEach(k => {
      p[k] = VOCE[k](p);
    });
    numeri(p);
    p.alt = altri(p);
    if (P) prima = [P].concat(prima).slice(0, 6);
    P = p;
  }
  function cambiaRazza(p) {
    const era = RZ(p.sp);
    razza(p, 1);
    const s = RZ(p.sp);
    eta(p);
    p.asp = VOCE.asp(p);
    if (s.pe && PELLE.test(p.seg)) p.seg = VOCE.seg(p);
    if (s.vo || era.vo) p.voce = VOCE.voce(p);
    numeri(p);
  }
  const altri = p => {
    const s = new Set();
    while (s.size < 4) {
      const n = nomi(p);
      if (n !== p.n) s.add(n);
    }
    return [...s];
  };
  const nR = p => genere(RZ(p.sp).n, p.f),
    terra = p => (p.pop === 'aurithia' ? 'ad ' : 'a ') + G.POPOLI[p.pop].n,
    origine = p => (p.sp === 'umano' ? `${nR(p)} di ${G.POPOLI[p.pop].n}` : `${nR(p)} cresciut` + (p.f ? 'a' : 'o') + ` ${terra(p)}`);
  const fa = p => `${genere(p.me[0], p.f)}, ${p.et} anni`,
    chi = p => `${fa(p)}, ${origine(p)}`,
    sa = p => {
      const t = RZ(p.sp).tr;
      return t ? alto(t.replace('{cd}', p.c ? 10 + Math.floor((p.c[2] - 10) / 2) : 11)) + '.' : '';
    };
  const SG = ['For', 'Des', 'Cos', 'Int', 'Sag', 'Car'];
  function hPers() {
    const sel = (k, l, a) =>
      `<select data-gf="${k}" aria-label="${a}">` +
      l.map(([v, n]) => `<option value="${v}"` + (f[k] === v ? ' selected' : '') + `>${n}</option>`).join('') +
      '</select>';
    const gr = g => G.SPECIE.filter(s => s.g === g).map(s => [s.k, alto(genere(s.n)) + (s.k === 'mezzuomo' ? ' (halfling)' : '')]),
      op = l => l.map(([v, n]) => `<option value="${v}"` + (f.raz === v ? ' selected' : '') + `>${n}</option>`).join(''),
      g0 = gr(0),
      k0 = g0.findIndex(x => /^nano/.test(x[0]));
    g0.splice(k0, 0, ['nano-', 'Nano, di ogni tipo']);
    let h =
      `<div class="gnc gnq"><select data-gf="raz" aria-label="Razza"><option value="">Ogni razza</option><optgroup label="Le razze dell’Impero">${op(g0)}</optgroup><optgroup label="Nominate nei Regni">${op(gr(1))}</optgroup></select>` +
      sel(
        'dov',
        G.DOVE.map(x => [x[0], x[1]]),
        'Dove si incontra'
      ) +
      sel('pop', [['', 'Di dove capita']].concat(PO().map(k => [k, `Di ${G.POPOLI[k].n}`])), 'Da dove viene') +
      sel(
        'ses',
        [
          ['', 'Uomo o donna'],
          ['f', 'Donna'],
          ['m', 'Uomo']
        ],
        'Uomo o donna'
      ) +
      '<button type="button" class="bt gold" data-gp>' +
      (P ? 'Un’altra persona' : 'Chi c’è?') +
      '</button></div>';
    if (!P)
      return `${h}<p class="mg0">Nome, aspetto, modi, che cosa vuole e che cosa nasconde, con le caratteristiche se serve tirare. Ogni riga si cambia da sola.</p>`;
    const p = P,
      r = (k, l) => `<div class="gnr"><span>${l}</span><div>${esc(p[k])}</div>${again(k, l.toLowerCase())}</div>`;
    h +=
      `<div class="gnp"><h3>${esc(p.n)}</h3><p>${esc(alto(fa(p)))}` +
      again('me', 'il mestiere').replace('gnb"', 'gnb" style="display:inline-grid;vertical-align:-9px;margin-left:4px"') +
      '</p><div class="gnn">Oppure ' +
      p.alt.map(n => `<button type="button" data-gn="${esc(n)}">${esc(n)}</button>`).join('') +
      `${again('alt', 'i nomi')}</div><div class="gnr"><span>Razza</span><div>${esc(alto(origine(p)))}.` +
      (sa(p) ? `<small>${esc(sa(p))}</small>` : '') +
      (G.canto(p.sp, p.pop) ? `<small class="ma">${esc(G.canto(p.sp, p.pop))}</small>` : '') +
      '</div>' +
      (razze().length > 1 ? again('raz', 'la razza') : '<i></i>') +
      `</div>${r('asp', 'Aspetto')}${r('seg', 'Si nota')}${r('voce', 'Modi')}${r('car', 'Carattere')}${r('vuo', 'Vuole')}${r('nas', 'Nasconde')}` +
      (p.c
        ? '<div class="gnv">' +
          p.c.map((x, i) => `<span>${SG[i]} <b>${x}</b> ${B.sg(Math.floor((x - 10) / 2))}</span>`).join('') +
          `<span>CA <b>${p.ca}</b></span><span>PF <b>${p.pf}</b></span><i>Se si arriva alle mani combatte come: ${esc(p.b.toLowerCase())}.</i></div>`
        : '') +
      '<div class="gna">' +
      (p.cx
        ? `<button type="button" class="bt" data-gcx="${esc(p.cx)}">Apri nel Codex</button>`
        : '<button type="button" class="bt" data-gsv>Salva nel Codex</button>') +
      (p.c
        ? '<button type="button" class="bt" data-gfi="np">In campo contro il gruppo</button><button type="button" class="bt" data-gfi="al">In campo col gruppo</button>'
        : '') +
      '<span class="gnm">' +
      esc(nt || (p.cx ? 'È una bozza: la vedi solo tu.' : '')) +
      '</span></div></div>';
    if (prima.length)
      h +=
        '<h4 class="gnh">Usciti prima</h4>' +
        prima
          .map(
            (x, i) =>
              `<button type="button" class="gno" data-gb="${i}"><b style="color:var(--ink)">${esc(x.n)}</b>, ${esc(chi(x))}</button>`
          )
          .join('');
    return h;
  }

  // ---- dare un oggetto a qualcuno: va nell'inventario come se l'avesse scritto il master
  const dai = (k, i) =>
    i.a
      ? '<span class="ok">✓ ' + (i.a === 'comune' ? 'in comune' : `a ${esc(short(i.a))}`) + '</span>'
      : `<select data-gd="${k}" aria-label="Dai a"><option value="">Dai a…</option><option value="comune">In comune</option>` +
        PG.map(p => `<option value="${esc(p.id)}">${esc(p.short)}</option>`).join('') +
        '</select>';
  let C = [];
  const cianf = n => pesca('cianf', G.CIANFRUSAGLIE, n).map(i => ({t: G.CIANFRUSAGLIE[i]}));
  function hCian() {
    const h = `<div class="gnc"><span class="gnm" style="flex:none;min-width:0">Pescane</span><button type="button" class="bt gold" data-gc="1" style="margin:0">una</button><button type="button" class="bt" data-gc="3">tre</button><button type="button" class="bt" data-gc="6">sei</button><span class="gnm">${esc(nt)}</span></div>`;
    if (!C.length)
      return `${h}<p class="mg0">Cose senza valore, ma con una storia. Finché non sono uscite tutte e ${G.CIANFRUSAGLIE.length} non si ripetono.</p>`;
    return (
      `${h}<div class="gnl">` +
      C.map(
        (c, i) =>
          '<div class="gni' +
          (c.a ? ' fat' : '') +
          `">${gi('negozio')}<div><b style="font-weight:500">${esc(c.t)}</b></div><div class="az">${dai(`c${i}`, c)}` +
          (c.a ? '' : again(`c${i}`, 'questa')) +
          '</div></div>'
      ).join('') +
      '</div>'
    );
  }

  // ---- il Kaos: i dadi scritti nell'effetto si tirano subito, il tiro salvezza si chiede ai telefoni
  let ki = '',
    K = null,
    kp = [],
    kt = new Set(PG.map(p => p.id));
  const coiDadi = t => {
    const l = [];
    const s = t.replace(/(\d+)d(\d+)(?: \+ (\d+))?/g, (m, n, d, k) => {
      const v = tira(+n, +d, +(k || 0));
      l.push([m, v]);
      return `${m}\u0001${v}\u0002`;
    });
    return {s, l};
  };
  function kaos() {
    const k =
        ki ||
        pesato([
          ['lieve', 5],
          ['forte', 3],
          ['violento', 2]
        ]),
      l = G.KAOS[k],
      x = pq(`kaos-${k}`, l),
      c = coiDadi(x[0]);
    if (K) kp = [K].concat(kp).slice(0, 5);
    K = {k, s: c.s, ts: x[1] || null, d: x[2] || ''};
    if (K.d) K.g = B.tira(K.d);
  }
  const kH = s => esc(s).replace(/\u0001(\d+)\u0002/g, ' <u>($1)</u>'),
    kT = s => s.replace(/\u0001(\d+)\u0002/g, ' ($1)');
  function hKaos() {
    let h =
      '<div class="gnc"><button type="button" class="ck' +
      (ki ? '' : ' on') +
      '" data-gk="">Quello che viene</button>' +
      INT.map(([v, n]) => '<button type="button" class="ck' + (ki === v ? ' on' : '') + `" data-gk="${v}">${n}</button>`).join('') +
      '<button type="button" class="bt gold" data-gz>' +
      (K ? 'Un altro' : 'Scatena il Kaos') +
      '</button></div>';
    if (!K)
      return `${h}<p class="mg0">Che cosa succede quando il Kaos sfugge di mano. Un’idea per decidere quando: dopo un incantesimo nato dal Kaos, o sotto un’emozione forte, un d20. Con 1 succede.</p>`;
    const t = K.ts;
    h +=
      `<div class="gnk ${K.k}"><small>` +
      INT.find(x => x[0] === K.k)[1] +
      `</small><p>${kH(K.s)}</p>` +
      (t
        ? `<div class="gnd">Tiro salvezza su ${ABN[t[0]]}, CD ${t[1]}` +
          (K.d ? ` · ${K.d}: <b style="color:var(--ink)">${K.g} danni</b>` + (t[2] ? ', metà se riesce' : '') : '') +
          '</div>'
        : '') +
      '</div>' +
      '<div class="gna">' +
      (t && !K.rq
        ? PG.map(
            p => '<button type="button" class="ck' + (kt.has(p.id) ? ' on' : '') + `" data-gw="${esc(p.id)}">${esc(p.short)}</button>`
          ).join('') + '<button type="button" class="bt" data-gts>Chiedi il tiro</button>'
        : '') +
      (K.ms
        ? '<span class="ok gnm">✓ L’hanno letto tutti sul telefono.</span>'
        : '<button type="button" class="bt" data-gmx>Scrivilo a tutti</button>') +
      (nt ? `<span class="gnm">${esc(nt)}</span>` : '') +
      '</div>' +
      (K.rq ? `<div style="margin-top:8px">${X().esito(K.rq)}</div>` : '');
    if (kp.length)
      h +=
        '<h4 class="gnh">Usciti prima</h4>' +
        kp.map((x, i) => `<button type="button" class="gno" data-gkb="${i}">${esc(kT(x.s))}</button>`).join('');
    return h;
  }

  // ---- il bottino
  let bl = 0,
    bt = 'forziere',
    bm = true,
    O = null;
  const liv = () => bl || (X() && X().L()) || 3;
  const MON = ['rame', 'argento', 'oro'],
    monete = (t, L) =>
      t === 'tasche'
        ? [tira(3, 8), tira(1, 6, L - 1), forse(0.45) ? tira(1, Math.max(2, L)) : 0]
        : t === 'forziere'
          ? [tira(6, 10), tira(3, 8) * L, tira(2, 6) * L]
          : [tira(10, 10), tira(6, 10) * L, tira(6, 6) * L * 2];
  // «su misura»: qualcosa che almeno uno del gruppo può usare davvero
  const perChi = x => PG.filter(p => x[2] !== 'T' && (G.ADATTI[p.id] || '').includes(x[2])).map(p => p.id);
  function magico(L, r) {
    const mie = window.__oggetti && window.__oggetti.miei ? window.__oggetti.miei(r) : [];
    if (mie.length && forse(0.25)) {
      const o = uno(mie);
      return {k: 'mag', x: [o.n, r, 'T', o.b, o.i.s ? 1 : 0, o.v, o.i.im ? o.i.id : '']};
    }
    const l = G.MAGICI.filter(x => x[1] === r && !/^Pozione di guarigione/.test(x[0]));
    let m = l;
    if (bm) {
      const a = l.filter(x => perChi(x).length);
      m = a.length && forse(0.75) ? a : l.filter(x => x[2] === 'T' || perChi(x).length);
    }
    const x = m[pesca(`magici-${r}` + (bm ? `-m${m.length}` : ''), m, 1)[0]];
    return {k: 'mag', x};
  }
  const FA = {
    pra: () => ({k: 'pra', t: pq('pratici', G.PRATICI)}),
    cia: () => ({k: 'cia', t: G.CIANFRUSAGLIE[pesca('cianf', G.CIANFRUSAGLIE, 1)[0]]}),
    val: (L, t) => {
      const mx = t === 'tesoro' ? 40 * L + 30 : t === 'forziere' ? 16 * L + 12 : 12,
        mn = t === 'tesoro' ? 8 * L : 0,
        l = G.VALORI.filter(x => x[1] <= mx && x[1] >= mn);
      const x = uno(l);
      return {k: 'val', t: x[0], v: x[1]};
    },
    eli: L => {
      if (forse(0.4)) {
        const h = G.MAGICI.filter(x => /^Pozione di guarigione/.test(x[0]) && x[1] <= (L >= 5 && forse(0.5) ? 1 : L >= 9 ? 2 : 0));
        return {k: 'poz', x: h[h.length - 1]};
      }
      const l = G.ELISIR.filter(x => x[3] <= L + 1);
      return {k: 'eli', x: uno(l)};
    },
    mag: (L, t) =>
      magico(
        L,
        L >= 9
          ? forse(0.3)
            ? 3
            : 2
          : L >= 5
            ? forse(t === 'tesoro' ? 0.4 : 0.12)
              ? 2
              : 1
            : forse(t === 'tesoro' && L >= 4 ? 0.1 : 0)
              ? 2
              : 1
      )
  };
  function bottino() {
    const L = liv(),
      t = bt,
      l = [],
      p = (k, n) => {
        while (n-- > 0) {
          let x,
            g = 0;
          do x = FA[k](L, t);
          while (g++ < 8 && l.some(y => tit(y) === tit(x)));
          l.push(x);
        }
      };
    if (t === 'tasche') {
      p('pra', 1 + R(2));
      if (forse(0.5)) p('cia', 1);
      if (forse(0.18)) p('eli', 1);
      if (forse(0.2)) p('val', 1);
    } else if (t === 'forziere') {
      p('val', 1 + R(2));
      p('eli', 1 + R(2));
      p('pra', 1);
      if (forse(0.5)) p('cia', 1);
      if (forse(Math.min(0.5, 0.1 + 0.06 * L))) p('mag', 1);
    } else {
      p('mag', 1);
      p('val', 2 + R(2));
      p('eli', 1 + R(2));
      if (forse(0.35)) p('mag', 1);
      if (forse(0.5)) p('cia', 1);
    }
    O = {L, t, m: monete(t, L), l: l.sort((a, b) => 'mag poz eli val pra cia'.indexOf(a.k) - 'mag poz eli val pra cia'.indexOf(b.k))};
  }
  const tit = i => (i.x ? i.x[0] : i.t);
  // un oggetto magico arriva ai giocatori per come si presenta: nome e poteri restano al master finché non li svela
  const visto = x => (/^(Un’|Una |Uno |Un |Stivali|Guanti|Bracciali|Anelli|Due lenti|Lenti)/.test(x[5]) ? nome(x[5]) : x[0].split(' ')[0]);
  const ICO = {mag: 'magie', poz: 'pozione', eli: 'pozione', val: 'oggetti', pra: 'zaino', cia: 'negozio'};
  function riga(i, n) {
    const x = i.x,
      mg = i.k === 'mag',
      w = mg ? perChi(x) : [];
    const em =
      mg || i.k === 'poz'
        ? G.RARITA[x[1]] + (x[4] ? ', sintonia' : '')
        : i.k === 'eli'
          ? `circa ${x[2]} oro`
          : i.k === 'val'
            ? `${i.v} oro`
            : '';
    const s = mg || i.k === 'poz' ? x[3] : i.k === 'eli' ? x[1] : '';
    return (
      '<div class="gni' +
      (mg ? ' mg' : '') +
      (i.a ? ' fat' : '') +
      `">${gi(ICO[i.k])}<div><b` +
      (i.k === 'cia' || i.k === 'pra' ? ' style="font-weight:500"' : '') +
      `>${esc(tit(i))}` +
      (em ? `<em>${esc(em)}</em>` : '') +
      '</b>' +
      (s
        ? `<small class="sg">${esc(s)}` +
          (window.__oggetti && i.k !== 'cia' ? ` <button type="button" class="ogi" data-gog="${esc(x[0])}">Leggi tutto</button>` : '') +
          '</small>'
        : '') +
      (mg
        ? `<small>Loro vedono: ${esc(x[5][0].toLowerCase() + x[5].slice(1))}.` +
          (w.length && w.length < PG.length ? ` Adatto a ${esc(w.map(short).join(', '))}.` : '') +
          '</small>'
        : '') +
      `</div><div class="az">${dai(`b${n}`, i)}` +
      (i.a ? '' : again(`b${n}`, 'questo')) +
      '</div></div>'
    );
  }
  function hBott() {
    const L = liv();
    const h =
      `<div class="gnc"><span class="lv"><button type="button" class="bt" data-gl="-1" aria-label="Un livello in meno">−</button>${L}° livello<button type="button" class="bt" data-gl="1" aria-label="Un livello in più">+</button></span>` +
      TAG.map(([v, n]) => '<button type="button" class="ck' + (bt === v ? ' on' : '') + `" data-gg="${v}">${n}</button>`).join('') +
      '<i style="flex-basis:100%"></i><button type="button" class="ck' +
      (bm ? ' on' : '') +
      '" data-gm title="Gli oggetti magici sono scelti fra quelli che qualcuno del gruppo può usare">Su misura per il gruppo</button><button type="button" class="bt gold" data-go>' +
      (O ? 'Un altro bottino' : 'Che cosa c’è?') +
      '</button></div>';
    if (!O)
      return `${h}<p class="mg0">Monete, oggetti di valore, misture dell’Elixirium e, ogni tanto, qualcosa di magico. Gli oggetti magici arrivano ai giocatori per come si presentano: i poteri li sveli tu dall’inventario.</p>`;
    const m = O.m,
      mt = m
        .map((x, i) => (x ? `${x} ${MON[i]}` : ''))
        .filter(Boolean)
        .join(', ');
    return (
      `${h}<div class="gnl"><div class="gni` +
      (O.ma ? ' fat' : '') +
      `">${gi('bottino')}<div><b>${esc(alto(mt))}</b></div><div class="az">` +
      (O.ma
        ? '<span class="ok">✓ nella cassa comune</span>'
        : `<button type="button" class="bt" data-gmo style="padding:7px 11px;font-size:14px">Nella cassa</button>${again('m', 'le monete')}`) +
      `</div></div>${O.l.map(riga).join('')}</div>` +
      (nt ? `<p class="gnm" style="margin-top:8px">${esc(nt)}</p>` : '')
    );
  }
  function consegna(k, to) {
    const i = k[0] === 'c' ? C[+k.slice(1)] : O && O.l[+k.slice(1)];
    if (!i || i.a || !window.__dai) return;
    const o = {o: to};
    if (k[0] === 'c' || i.k === 'cia') {
      o.n = nome(i.t);
      o.d = i.t;
    } else if (i.k === 'pra') o.n = i.t.replace(/\b1d(\d)\b/g, (m, d) => tira(1, +d));
    else if (i.k === 'val') {
      o.n = i.t;
    } else if (i.k === 'eli') {
      o.n = i.x[0];
      o.d = i.x[1];
    } else if (i.k === 'poz') {
      o.n = i.x[0];
      o.d = i.x[3];
    } else {
      const x = i.x;
      if (x[6]) o.oid = x[6];
      if (getKey()) {
        o.n = visto(x);
        o.d = `${x[5]}.`;
        o.ms = true;
        o.seg = `${x[0]} (${G.RARITA[x[1]]}` + (x[4] ? ', richiede sintonia' : '') + `). ${x[3]}`;
      } else {
        o.n = x[0];
        o.d = x[3];
      }
    }
    i.a = to;
    window.__dai(o);
    draw();
  }

  // ---- i negozi (negozi.js): si caricano la prima volta che servono, con l'elenco degli oggetti e degli incantesimi
  function chiunque({pop, me}) {
    const F0 = f,
      P0 = P,
      pr = prima;
    f = {raz: '', pop: pop || '', ses: '', dov: ''};
    persona();
    const p = P;
    P = P0;
    prima = pr;
    f = F0;
    p.me = [me, 'Popolano', 'citta'];
    p.fa = chi(p);
    return p;
  }
  let NG = null,
    ngE = false;
  function hNego() {
    if (NG) return NG.h();
    if (!ngE) {
      ngE = true;
      Promise.all([import('./negozi.js'), import('./oggetti.js').then(m => m.load()), import('./incanti.js').then(m => m.load())])
        .then(([m]) => {
          NG = m.apri({
            G,
            PG,
            esc,
            R,
            uno,
            forse,
            tira,
            pesato,
            chiunque,
            dico: t => {
              if (t) dico(t);
              return nt;
            },
            again,
            X,
            short,
            getKey,
            draw: () => draw()
          });
          draw();
        })
        .catch(() => {
          ngE = false;
          E.innerHTML = H = '<p class="mg0">I negozi non si sono caricati: controlla la rete e riapri.</p>';
        });
    }
    return '<p class="mg0">Un momento…</p>';
  }

  // ---- le trappole (trappole.js): anche queste si caricano la prima volta. «dopo» è quella chiesta da un'altra parte dell'app
  let TR = null,
    trE = false,
    dopo = null;
  function hTrap() {
    if (TR) return TR.h();
    if (!trE) {
      trE = true;
      import('./trappole.js')
        .then(m => {
          TR = m.apri({
            PG,
            esc,
            R,
            tira,
            again,
            X,
            short,
            draw: () => draw(),
            dico: t => {
              if (t) dico(t);
              return nt;
            }
          });
          if (dopo) {
            const f = dopo;
            dopo = null;
            f();
          } else draw();
        })
        .catch(() => {
          trE = false;
          E.innerHTML = H = '<p class="mg0">Le trappole non si sono caricate: controlla la rete e riapri.</p>';
        });
    }
    return '<p class="mg0">Un momento…</p>';
  }
  const portaTrap = f => {
    tab = 'trap';
    nt = '';
    if (TR) f();
    else dopo = f;
    X().apri('gen');
    draw();
  };
  window.__trappole = {
    apri: s =>
      portaTrap(() => {
        if (!TR.da(s)) dico('Questa trappola non si legge più: resta quello che c’è scritto nella preparazione.');
      }),
    mostra: k => portaTrap(() => TR.mostra(k))
  };

  // ridisegnando, quello che si sta scrivendo in un campo resta lì
  function metti(h) {
    const a = document.activeElement,
      k = a && E.contains(a) && a.dataset.f,
      v = [...E.querySelectorAll('input[data-f^="man:"]')].filter(i => i.value).map(i => [i.dataset.f, i.value]);
    E.innerHTML = H = h;
    v.forEach(([f, x]) => {
      const i = E.querySelector(`[data-f="${f}"]`);
      if (i) i.value = x;
    });
    if (k) {
      const i = E.querySelector(`[data-f="${k}"]`);
      if (i) {
        i.value = a.value;
        i.focus({preventScroll: true});
      }
    }
  }
  function draw() {
    if (S.hidden) return;
    S.querySelectorAll('[data-gt]').forEach(b => {
      b.classList.toggle('on', b.dataset.gt === tab);
      b.setAttribute('aria-pressed', b.dataset.gt === tab);
    });
    const h = !G
      ? '<p class="mg0">' + (err ? 'Il generatore non si è caricato: controlla la rete e riapri.' : 'Un momento…') + '</p>'
      : tab === 'pers'
        ? hPers()
        : tab === 'cian'
          ? hCian()
          : tab === 'kaos'
            ? hKaos()
            : tab === 'nego'
              ? hNego()
              : tab === 'trap'
                ? hTrap()
                : hBott();
    if (h !== H) metti(h);
  }
  let tn = 0;
  const dico = t => {
    nt = t;
    clearTimeout(tn);
    tn = setTimeout(() => {
      nt = '';
      draw();
    }, 4500);
    draw();
  };
  function apri() {
    if (!G) {
      err = false;
      Promise.all([import('./generi.js'), B.load().catch(() => null)])
        .then(([m]) => {
          G = m;
          if (P) numeri(P);
          draw();
        })
        .catch(() => {
          err = true;
          draw();
        });
    }
    draw();
  }
  S.addEventListener('change', e => {
    const t = e.target;
    if ((NG && NG.change(t)) || (TR && TR.change(t))) return;
    if (t.dataset.gf) {
      f[t.dataset.gf] = t.value;
      return;
    }
    if (t.dataset.gd && t.value) {
      consegna(t.dataset.gd, t.value);
    }
  });
  S.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.gt) {
      tab = d.gt;
      nt = '';
      draw();
      const c = S.closest('#cass');
      if (c) c.scrollTop = 0;
      return;
    }
    if (!G) return;
    if ((NG && NG.click(d)) || (tab === 'trap' && TR && TR.click(d))) return;
    if (d.gp !== undefined) {
      persona();
      nt = '';
      draw();
      return;
    }
    if (d.gn) {
      P.alt = P.alt.map(x => (x === d.gn ? P.n : x));
      P.n = d.gn;
      draw();
      return;
    }
    if (d.gb) {
      const x = prima.splice(+d.gb, 1)[0];
      prima = [P].concat(prima);
      P = x;
      draw();
      return;
    }
    if (d.ga) {
      const k = d.ga;
      if (k === 'me') {
        mest(P);
        numeri(P);
      } else if (k === 'raz') cambiaRazza(P);
      else if (k === 'alt') P.alt = altri(P);
      else if (VOCE[k]) P[k] = VOCE[k](P);
      else if (k === 'm') O.m = monete(O.t, O.L);
      else if (k[0] === 'c') C[+k.slice(1)] = cianf(1)[0];
      else if (k[0] === 'b') {
        const i = +k.slice(1),
          o = O.l[i];
        let x,
          g = 0;
        do x = FA[o.k === 'poz' ? 'eli' : o.k](O.L, O.t);
        while (g++ < 8 && O.l.some(y => tit(y) === tit(x)));
        O.l[i] = x;
      }
      draw();
      return;
    }
    if (d.gsv !== undefined) {
      const p = P,
        id =
          window.__cxDraft &&
          window.__cxDraft({c: 'personaggi', t: p.n, f: {ruolo: alto(chi(p)), asp: `${p.asp} ${p.seg}`, tratti: `${p.car} ${p.voce}`}});
      if (!id) {
        dico('Serve la parola del master.');
        return;
      }
      p.cx = id;
      if (window.__cxSecSet)
        window.__cxSecSet(
          id,
          `Vuole: ${p.vuo}\nNasconde: ${p.nas}` +
            (p.c
              ? '\n' + p.c.map((x, i) => `${SG[i]} ${x}`).join(', ') + ` · CA ${p.ca} · PF ${p.pf} · combatte come: ${p.b.toLowerCase()}`
              : '') +
            (sa(p) ? `\nDi razza: ${sa(p)}` : '')
        );
      draw();
      return;
    }
    if (d.gcx) {
      if (window.__cxOpen) window.__cxOpen(d.gcx);
      return;
    }
    if (d.gfi) {
      const p = P,
        b = B.esatto(p.b);
      if (!b) return;
      const x = B.copia(b);
      x.c = p.c.slice();
      x.pf = p.pf;
      x.ca = p.ca;
      if (sa(p)) x.tr = (x.tr || []).concat([[alto(nR(p)), sa(p)]]);
      const br = p.n.split(' ')[0];
      X().campo(br, d.gfi, p.pf, p.ca, Math.floor((p.c[1] - 10) / 2), x);
      dico(br + (d.gfi === 'al' ? ' combatte col gruppo' : ' è in campo') + ': lo trovi in Scontro.');
      return;
    }
    if (d.gog) {
      window.__oggetti.mostra(d.gog);
      return;
    }
    if (d.gc) {
      C = cianf(+d.gc);
      draw();
      return;
    }
    if (d.gk !== undefined) {
      ki = d.gk;
      draw();
      return;
    }
    if (d.gz !== undefined) {
      kaos();
      draw();
      return;
    }
    if (d.gkb) {
      const x = kp.splice(+d.gkb, 1)[0];
      kp = [K].concat(kp);
      K = x;
      draw();
      return;
    }
    if (d.gw) {
      kt.has(d.gw) ? kt.delete(d.gw) : kt.add(d.gw);
      draw();
      return;
    }
    if (d.gts !== undefined) {
      if (!kt.size || !K.ts) return;
      K.rq = X().chiedi(
        Object.assign(
          {t: 'save', ab: K.ts[0], dc: K.ts[1], a: [...kt], why: 'il Kaos'},
          K.g ? Object.assign({dmg: K.g}, K.ts[2] ? {half: 1} : {}) : {}
        )
      );
      draw();
      return;
    }
    if (d.gmx !== undefined) {
      const k = K;
      X()
        .scrivi('Il Kaos', kT(k.s))
        .then(() => {
          k.ms = 1;
          draw();
        })
        .catch(() => dico('Non è partito: riprova.'));
      return;
    }
    if (d.gl) {
      bl = Math.max(1, Math.min(20, liv() + +d.gl));
      draw();
      return;
    }
    if (d.gg) {
      bt = d.gg;
      draw();
      return;
    }
    if (d.gm !== undefined) {
      bm = !bm;
      draw();
      return;
    }
    if (d.go !== undefined) {
      bottino();
      draw();
      return;
    }
    if (d.gmo !== undefined) {
      if (window.__cassa && window.__cassa([O.m[0], O.m[1], O.m[2], 0])) {
        O.ma = 1;
        draw();
      } else dico('La cassa non è ancora arrivata: riprova tra un attimo.');
      return;
    }
  });
  // la regia può arrivare dopo: ci si mette accanto a lei la prima volta che serve
  addEventListener('eco-regia', e => {
    const Rg = document.getElementById('regia');
    if (Rg && S.parentNode !== Rg.parentNode) Rg.after(S);
    const on = !!(e.detail && e.detail.panel === 'gen');
    S.hidden = !on;
    if (on) apri();
  });
  // le risposte ai tiri chiesti da qui arrivano mentre il pannello è aperto
  addEventListener('eco-risposte', () => {
    if (!S.hidden && G) draw();
  });
}
