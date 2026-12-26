// una ricerca sola per il master: regole, incantesimi, oggetti, mostri, Codex, manuale, quaderno, cronache, inventario e comandi. Ctrl K o / da qualunque pagina.
// La risposta si legge lì; Invio porta al suo posto. Ogni fonte cerca con la sua funzione, qui si decide solo l'ordine: prima chi si chiama così, poi chi ne parla.
import {esc} from './attrezzi.js';
import {gi} from './icone.js';
import * as MG from './incanti.js';
import * as OG from './oggetti.js';
import * as RG from './regole.js';
import * as B from './bestie.js';
import * as MS from './mostro.js';
import {CATS, entryHTML, kindIcon} from './codex.js';
import {md, snippet} from './biblioteca.js';
const ap = s => esc(String(s || '').replace(/'/g, '’'));
const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9+]+/g, ' ')
    .trim();
// 0 si chiama così · 1 comincia così · 2 una parola del nome · 3 un altro nome · 6 ne parla il testo
const grado = (t, n, altri) => {
  const N = norm(n),
    w = t.split(' ');
  return N === t
    ? 0
    : N.startsWith(t)
      ? 1
      : w.every(x => ` ${N}`.includes(` ${x}`))
        ? 2
        : (altri || []).some(a => w.every(x => ` ${norm(a)}`.includes(` ${x}`)))
          ? 3
          : 6;
};
const CSS = /* css */ `
#crc {
  position: fixed;
  inset: 0;
  z-index: 95;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: clamp(10px, 8vh, 84px) 14px 14px;
  background: rgba(6, 5, 9, 0.66);
}
#crc[hidden] {
  display: none;
}
.crp {
  display: flex;
  flex-direction: column;
  width: min(1040px, 100%);
  height: min(660px, 100%);
  border: 1px solid transparent;
  border-radius: 10px;
  overflow: hidden;
  background:
    linear-gradient(rgba(22, 20, 29, 0.86), rgba(22, 20, 29, 0.86)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border-color: rgba(227, 199, 122, 0.42);
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.75);
  animation: crc 0.16s cubic-bezier(0.2, 0.8, 0.3, 1);
}
@keyframes crc {
  from {
    transform: translateY(-10px);
    opacity: 0;
  }
}
.crt {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 0 18px;
  border-bottom: 1px solid rgba(227, 199, 122, 0.28);
}
.crt svg {
  width: 24px;
  height: 24px;
  color: var(--gold);
  flex: none;
}
.crt input {
  flex: 1;
  min-width: 0;
  font:
    500 21px 'Alegreya Sans',
    sans-serif;
  color: var(--ink);
  background: none;
  border: 0;
  outline: none;
  padding: 17px 0;
}
.crt input:focus-visible {
  outline: none !important;
  box-shadow: none !important;
}
.crt input::placeholder {
  color: var(--muted);
  opacity: 0.8;
}
.crt button {
  font: inherit;
  font-size: 14.5px;
  color: var(--muted);
  background: none;
  border: 0;
  padding: 12px;
  cursor: pointer;
}
.crt button:hover {
  color: var(--gold-hi);
}
.crb {
  flex: 1;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 390px) minmax(0, 1fr);
}
.crl {
  overflow-y: auto;
  padding: 8px;
  border-right: 1px solid rgba(var(--m-lr), 0.1);
}
.crr {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr);
  gap: 0 12px;
  width: 100%;
  text-align: left;
  font: inherit;
  color: var(--ink);
  background: none;
  border: 0;
  border-radius: 7px;
  padding: 8px 10px;
  cursor: pointer;
  scroll-margin: 8px;
}
.crr svg {
  width: 22px;
  height: 22px;
  color: var(--gold);
  grid-row: 1/3;
  align-self: center;
}
.crr b {
  font-weight: 700;
  font-size: 16px;
  line-height: 1.25;
}
.crr small {
  font-size: 13.5px;
  line-height: 1.35;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.crr small i {
  font-style: normal;
  color: var(--gold);
}
.crr[aria-selected='true'] {
  background: rgba(227, 199, 122, 0.15);
  box-shadow: inset 3px 0 0 var(--gold);
}
.crr:hover {
  background: rgba(227, 199, 122, 0.08);
}
.crh {
  margin: 12px 10px 4px;
  font:
    700 14px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.crl .crh:first-child {
  margin-top: 4px;
}
.cra {
  overflow-y: auto;
  padding: 18px 22px 24px;
  overscroll-behavior: contain;
}
.cra .mgc {
  background: none;
  border: 0;
  padding: 0;
  margin: 0;
}
.cra .mgr + .mgc .mgt b,
.cra .mgt b {
  display: block;
  font-size: 24px;
}
.cra .mgt small {
  display: block;
  margin-bottom: 8px;
  font-size: 14.5px;
}
.cra .mgx {
  font-size: 16px;
}
.cra .mgc.str .mgx {
  max-height: none;
}
.cra .cro {
  position: sticky;
  bottom: -24px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin: 10px -22px -24px;
  padding: 16px 22px 16px;
  background: linear-gradient(transparent, #191720 34%);
}
.cra .cro .bt {
  padding: 9px 15px;
}
.cra .crs {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid rgba(239, 125, 108, 0.45);
  background: rgba(120, 20, 20, 0.18);
  font-size: 15.5px;
  line-height: 1.5;
  white-space: pre-line;
}
.cra .crs b {
  display: block;
  color: #ef9a8c;
}
.crm {
  font-size: 15.5px;
  line-height: 1.5;
}
.crm p {
  margin: 0 0 8px;
}
.crm ul {
  margin: 0 0 8px;
  padding-left: 18px;
}
.crm table {
  border-collapse: collapse;
  font-size: 14.5px;
}
.crm td,
.crm th {
  border-top: 1px solid rgba(var(--m-lr), 0.12);
  padding: 4px 10px 4px 0;
  text-align: left;
  vertical-align: top;
}
.crm h3,
.crm h4 {
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
  margin: 12px 0 4px;
}
.crv {
  color: var(--muted);
  font-size: 15.5px;
  line-height: 1.5;
  padding: 8px 10px;
}
#crcb {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 6px;
  background: none;
  color: var(--gold);
  cursor: pointer;
}
#crcb svg {
  width: 23px;
  height: 23px;
}
#crcb:hover {
  color: var(--gold-hi);
}
#crcb:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: -2px;
}
@media (max-width: 820px) {
  #crc {
    padding: 0;
  }
  .crp {
    height: 100%;
    border-radius: 0;
    border-width: 0;
  }
  .crb {
    grid-template-columns: minmax(0, 1fr);
  }
  .crl {
    border-right: 0;
  }
  .crb.letto .crl {
    display: none;
  }
  .crb:not(.letto) .cra {
    display: none;
  }
  .crr small {
    white-space: normal;
  }
}
@media (prefers-reduced-motion: reduce) {
  .crp {
    animation: none;
  }
}
`;
export function start({PG}) {
  const css = document.createElement('style');
  css.textContent = CSS + RG.CSS;
  document.head.appendChild(css);
  const btn = document.createElement('button');
  btn.id = 'crcb';
  btn.type = 'button';
  btn.title = 'Cerca dappertutto (Ctrl K)';
  btn.setAttribute('aria-label', 'Cerca dappertutto');
  btn.innerHTML = gi('cerca');
  const net = document.getElementById('net');
  if (net) net.after(btn);
  const K = document.createElement('div');
  K.id = 'crc';
  K.hidden = true;
  K.setAttribute('role', 'dialog');
  K.setAttribute('aria-modal', 'true');
  K.setAttribute('aria-label', 'Cerca dappertutto');
  K.innerHTML = `<div class="crp"><div class="crt">${gi('cerca')}<input type="search" autocomplete="off" spellcheck="false" placeholder="Copertura, palla di fuoco, orsogufo, un nome del Codex…" aria-label="Cerca" role="combobox" aria-expanded="true" aria-controls="crl"><button type="button" data-x>Chiudi</button></div><div class="crb"><div class="crl" id="crl" role="listbox" aria-label="Risultati"></div><div class="cra"></div></div></div>`;
  document.body.appendChild(K);
  const I = K.querySelector('input'),
    L = K.querySelector('.crl'),
    A = K.querySelector('.cra'),
    Bx = K.querySelector('.crb'),
    short = id => (PG.find(p => p.id === id) || {}).short || (id === 'comune' ? 'In comune' : id);
  let T = [],
    sel = 0,
    q = '',
    torna = null,
    RT = RG.REGOLE,
    TP = null;
  const LS = 'eco-cercati';
  let ieri = [];
  try {
    ieri = JSON.parse(localStorage.getItem(LS) || '[]') || [];
  } catch (e) {}
  const vai = h => {
      location.hash = h;
    },
    reg = () => window.__regia;
  // l'anteprima del tablet non è un cassetto: si apre da sola
  const SEZ = [
    ['tavolo', 'tavolo', 'Tavolo'],
    ['sessioni', 'cronache', 'Sessioni'],
    ['codex', 'codex', 'Codex'],
    ['mappa', 'mappa', 'Mappa'],
    ['biblioteca', 'manuale', 'Biblioteca']
  ];
  // ---- le fonti: ognuna dà {g:grado,o:ordine a parità,ic:icona,n:nome,s:che cos'è,d:di che parla,a:la risposta,f:dove porta,t:testo del tasto}
  function trova(q) {
    const t = norm(q),
      out = [];
    if (!t) return out;
    const lungo = t.length > 2,
      add = (o, l) =>
        l.forEach(x => {
          x.o = o;
          out.push(x);
        });
    add(
      0,
      RG.cerca(q, RT)
        .slice(0, 12)
        .map(r => ({
          g: grado(t, r.n, [r.a]),
          ic: 'regole',
          n: r.n,
          s: 'Regola',
          d: r.b,
          a: () => RG.carta(r),
          f: () => window.__regole && window.__regole.mostra(r.n)
        }))
    );
    if (MG.ready())
      add(
        1,
        MG.cerca(q)
          .slice(0, 14)
          .map(s => ({
            g: grado(t, s.n, (s.a || []).concat(s.e)),
            ic: 'magie',
            n: s.n,
            s: `Incantesimo · ${MG.livello(s.l).toLowerCase()}`,
            d: MG.breve(s),
            x: s._x,
            a: () => MG.carta(s),
            f: () => {
              if (window.__incanti) {
                reg() && reg().apri('mag');
                window.__incanti.mostra(s.n);
              }
            }
          }))
      );
    if (OG.ready())
      add(
        2,
        OG.cerca(q)
          .slice(0, 14)
          .map(o => ({
            g: grado(t, o.n, (o.i.a || []).concat(o.i.e || [])),
            ic: 'oggetti',
            n: o.n,
            s:
              'Oggetto · ' +
              OG.RARITA.find(x => x[0] === o.r)[2]
                .toLowerCase()
                .replace('eco', 'Eco'),
            d: o.b,
            x: `${norm(o.b)} ${o._x}`,
            a: () => OG.carta(o),
            f: () => window.__oggetti && window.__oggetti.mostra(o.n)
          }))
      );
    if (TP)
      add(
        4,
        TP.TRAPPOLE.filter(x => grado(t, x.n) < 6 || /^trappol[ae]?$/.test(t))
          .slice(0, 8)
          .map(x => ({
            g: /^trappol[ae]?$/.test(t) ? 3.5 : grado(t, x.n),
            ic: 'trappola',
            n: x.n,
            s: 'Trappola',
            d: trap(x, x.V),
            a: () =>
              `<div class="mgt"><b>${esc(x.n)}</b><small>` +
              esc(TP.MODI.find(y => y[0] === x.m)[1]) +
              ' · ' +
              esc(
                TP.GRAVI.filter(g => x.e[g[0]])
                  .map(g => g[1].toLowerCase())
                  .join(', ')
              ) +
              '</small></div><div class="crm">' +
              [
                ['Si vede', x.V],
                ['Chi cerca', x.C],
                ['Scatta', x.I],
                ['Per fermarla', x.F]
              ]
                .map(y => `<p><b>${y[0]}.</b> ${esc(trap(x, y[1]))}</p>`)
                .join('') +
              '</div>',
            f: () => window.__trappole && window.__trappole.mostra(x.k),
            t: 'Apri nel Generatore'
          }))
      );
    const miei =
      reg() && reg().miei
        ? reg()
            .miei()
            .filter(x => grado(t, x.n) < 6)
        : [];
    if (B.ready())
      add(
        3,
        B.cerca(q, 10)
          .filter(b => !miei.some(m => norm(m.n) === b._))
          .map(b => ({
            g: grado(t, b.n),
            ic: 'mostri',
            n: b.n,
            s: `Mostro · GS ${B.gsTxt(b.gs)}`,
            d: B.riga(b).replace(/^GS [^·]+· /, ''),
            a: () => mostro(b),
            f: () => reg() && reg().mostro(b.n),
            t: 'Scegli per lo scontro'
          }))
      );
    add(
      3,
      miei.slice(0, 6).map(x => ({
        g: grado(t, x.n),
        ic: 'mostri',
        n: x.n,
        s: 'Mostro tuo',
        d: [x.ca && `CA ${x.ca}`, x.hp && `${x.hp} PF`].filter(Boolean).join(' · '),
        a: () => {
          let b = null;
          try {
            b = x.b && JSON.parse(x.b);
          } catch (e) {}
          return b
            ? mostro(Object.assign(b, {n: x.n, ca: x.ca || b.ca, pf: x.hp || b.pf}))
            : `<div class="mgt"><b>${esc(x.n)}</b><small>` +
                esc([x.ca && `CA ${x.ca}`, x.hp && `${x.hp} PF`].filter(Boolean).join(' · ')) +
                '</small></div>';
        },
        f: () => reg() && reg().mostro(x.n),
        t: 'Scegli per lo scontro'
      }))
    );
    const CX = window.__cxAll ? window.__cxAll() : [];
    add(
      -1,
      CX.map(e => ({e, g: grado(t, e.t, e.al)}))
        .filter(x => x.g < 6)
        .slice(0, 14)
        .map(({e, g}) => ({
          g,
          ic: kindIcon(e),
          n: e.t,
          s: 'Codex · ' + (CATS.find(c => c[0] === e.c) || ['', ''])[1].toLowerCase() + (e.st === 'pub' ? '' : ' · bozza'),
          d: String(e.x || (e.f && Object.values(e.f).find(Boolean)) || '')
            .replace(/[#*>[\]|_]+/g, ' ')
            .trim()
            .slice(0, 120),
          a: () => voce(e),
          f: () => {
            if (window.__cxOpen) window.__cxOpen(e.id);
          }
        }))
    );
    if (lungo && window.__bibCtx)
      add(
        4,
        window
          .__bibCtx(q, 14)
          .map(s => ({s, g: s.src === 'cx' ? 6.2 : grado(t, s.t) < 3 ? grado(t, s.t) + 0.4 : 6}))
          .filter(x => x.s.src !== 'cx' || !out.some(y => y.o === -1 && norm(y.n) === norm(x.s.t)))
          .map(({s, g}) => ({
            g,
            ic: s.src === 'man' ? 'manuale' : s.src === 'qua' ? 'cronache' : s.src === 'cx' ? 'codex' : 'cronache',
            n: s.t,
            s: s.src === 'man' ? 'Manuale di Eco' : s.src === 'qua' ? 'Il tuo quaderno' : s.src === 'cx' ? 'Codex' : 'Cronache',
            d: snippet(s, q, 110).replace(/<[^>]+>/g, ''),
            a: () =>
              `<div class="mgt"><b>${esc(s.t)}</b><small>` +
              esc(
                [s.src === 'man' ? 'Manuale di Eco' : s.src === 'qua' ? 'Il tuo quaderno' : s.src === 'cx' ? 'Codex' : 'Cronache']
                  .concat((s.h || []).filter(x => x && x !== s.t))
                  .join(' · ')
              ) +
              `</small></div><div class="crm">${md(s.x)}</div>`,
            f: () => vai(`biblioteca/${encodeURIComponent(s.id)}`)
          }))
      );
    add(
      5,
      (window.__inv ? window.__inv.tutti() : [])
        .filter(i => i.n && i.k !== 'monete' && grado(t, i.n) < 6)
        .slice(0, 8)
        .map(i => ({
          g: grado(t, i.n) + 0.2,
          ic: 'zaino',
          n: i.n + (i.q > 1 ? ` ×${i.q}` : ''),
          s: 'Inventario · ' + (i.o === 'comune' ? 'in comune' : short(i.o)),
          d: i.d || '',
          a: () =>
            `<div class="mgt"><b>${esc(i.n)}</b><small>` +
            (i.o === 'comune' ? 'In comune' : `Ce l’ha ${esc(short(i.o))}`) +
            (i.q > 1 ? ` · ${i.q}` : '') +
            (i.ms ? ' · da scoprire' : '') +
            `</small></div><div class="crm"><p style="white-space:pre-line">${esc(i.d || 'Senza descrizione.')}</p></div>`,
          f: () => window.__inv.apri(i.id)
        }))
    );
    const S = window.__ecoSes ? window.__ecoSes() : [];
    add(
      4,
      S.filter(s => grado(t, s.titolo) < 6)
        .slice(0, 6)
        .map(s => ({
          g: grado(t, s.titolo),
          ic: 'cronache',
          n: s.titolo,
          s: 'Sessione' + (s.dt ? ` · ${s.dt.split('-').reverse().join('/')}` : ''),
          d: String(s.riassunto || '').slice(0, 120),
          a: () =>
            `<div class="mgt"><b>${esc(s.titolo)}</b><small>Sessione ${esc(s.n)}</small></div><div class="crm">` +
            (s.riassunto ? md(s.riassunto) : '<p>Ancora senza riassunto.</p>') +
            '</div>',
          f: () => window.__ecoOpenSes && window.__ecoOpenSes(s.id)
        }))
    );
    add(
      -2,
      ((reg() && reg().comandi) || [])
        .filter(c => grado(t, c.n, [c.d]) < 4)
        .map(c => ({g: Math.min(2, grado(t, c.n, [c.d])) + 0.1, ic: c.ic, n: c.n, s: 'Comando', d: c.d, a: null, f: () => reg().apri(c.p)}))
        .concat(
          SEZ.filter(s => grado(t, s[2]) < 3).map(s => ({
            g: grado(t, s[2]) + 0.1,
            ic: s[1],
            n: s[2],
            s: 'Pagina',
            d: '',
            a: null,
            f: () => vai(s[0])
          })),
          window.__vista && grado(t, 'Tablet', ['schermo', 'anteprima']) < 4
            ? [
                {
                  g: 0.2,
                  ic: 'schermo',
                  n: 'Tablet',
                  s: 'Comando',
                  d: 'Che cosa si vede adesso sullo schermo del tavolo (V)',
                  a: null,
                  f: () => window.__vista.apri()
                }
              ]
            : []
        )
    );
    // se qualcuno si chiama proprio così, chi ne parla e basta sta in fondo ed è poco
    const w = t.split(' '),
      nomi = out.filter(x => x.g < 4),
      altri = out
        .filter(x => x.g >= 4 && (!nomi.length || x.x == null || w.every(y => ` ${x.x}`.includes(` ${y}`))))
        .sort((a, b) => a.g - b.g),
      per = {};
    return nomi
      .sort((a, b) => Math.floor(a.g) - Math.floor(b.g) || a.o - b.o || a.g - b.g || a.n.length - b.n.length)
      .slice(0, 26)
      .concat(altri.filter(x => (per[x.s] = (per[x.s] || 0) + 1) <= (nomi.length ? 3 : 6)).slice(0, nomi.length ? 10 : 24));
  }
  // fuori dal generatore il posto non è ancora scelto: i pezzi che cambiano prendono quelli del primo ambiente, le CD restano a parole
  const trap = (x, s) => TP.riempi(s.replace(/,? ?CD \{c[dfs]\}/g, ''), {am: x.am[0], lu: x.lu[0], v: 0}, {alt: 'alcuni'});
  const mostro = b => MS.carta(b);
  const voce = e => {
    const sg = window.__cxSec ? window.__cxSec(e.id) : '';
    return (
      `<div class="mgt"><b>${esc(e.t)}</b><small>` +
      esc((CATS.find(c => c[0] === e.c) || ['', ''])[1]) +
      (e.st === 'pub' ? '' : ' · bozza, la vedi solo tu') +
      '</small></div>' +
      (okImg(e.img) ? `<img alt="" src="${e.img}" style="max-width:100%;max-height:260px;border-radius:8px;margin:0 0 10px">` : '') +
      `<div class="crm">${entryHTML(e) || '<p>Ancora vuota.</p>'}</div>` +
      (sg ? `<div class="crs"><b>Segreti</b>${esc(sg)}</div>` : '')
    );
  };
  const okImg = u => /^data:image\/[a-z+.-]+;base64,[A-Za-z0-9+/=]+$/.test(String(u || ''));
  // ---- la lista e la risposta
  function lista() {
    if (!q) {
      const r = ieri.map(x => trova(x).find(y => y.n === x)).filter(Boolean);
      T = r;
      L.innerHTML = r.length
        ? `<h3 class="crh">Aperti da poco</h3>${r.map(riga).join('')}`
        : '<p class="crv">Scrivi una parola: cerco fra regole, incantesimi, oggetti, mostri, Codex, manuale, quaderno, cronache e inventario.</p>';
      sel = 0;
      segna();
      return;
    }
    T = trova(q);
    sel = 0;
    const n = T.findIndex(x => x.g >= 4);
    L.innerHTML = T.length
      ? T.map((x, i) => (i === n && n > 0 ? '<h3 class="crh">Ne parlano</h3>' : '') + riga(x, i)).join('')
      : `<p class="crv">Niente con «${esc(q)}».</p>`;
    L.scrollTop = 0;
    segna();
  }
  const riga = (x, i) =>
    `<button type="button" class="crr" role="option" id="crr${i}" data-i="${i}" tabindex="-1">${gi(x.ic)}<b>${ap(x.n)}</b><small><i>${esc(x.s)}</i>` +
    (x.d ? ` · ${ap(x.d)}` : '') +
    '</small></button>';
  function segna() {
    L.querySelectorAll('.crr').forEach((b, i) => b.setAttribute('aria-selected', i === sel));
    const x = T[sel],
      e = L.querySelector(`[data-i="${sel}"]`);
    I.setAttribute('aria-activedescendant', x ? `crr${sel}` : '');
    if (e) e.scrollIntoView({block: 'nearest'});
    A.innerHTML = x
      ? (x.a
          ? x.a()
          : `<div class="mgt"><b>${ap(x.n)}</b><small>${esc(x.s)}</small></div><div class="crm"><p>${esc(x.d || '')}</p></div>`) +
        `<div class="cro"><button type="button" class="bt gold" data-vai>${x.t || 'Apri'}</button><button type="button" class="bt ghost" data-ind hidden>Torna ai risultati</button></div>`
      : '';
    A.scrollTop = 0;
    if (window.__oggetti && window.__oggetti.vesti) window.__oggetti.vesti();
    const b = A.querySelector('[data-ind]');
    if (b) b.hidden = innerWidth > 820;
  }
  function porta(x) {
    if (!x) return;
    ieri = [x.n].concat(ieri.filter(y => y !== x.n)).slice(0, 7);
    try {
      localStorage.setItem(LS, JSON.stringify(ieri));
    } catch (e) {}
    torna = null;
    chiudi();
    x.f();
  }
  function apri() {
    if (!K.hidden) return;
    torna = document.activeElement;
    K.hidden = false;
    Bx.classList.remove('letto');
    I.value = q = '';
    lista();
    I.focus();
    Promise.all(
      [
        MG.load(),
        OG.load(),
        B.load(),
        window.__regole
          ? window.__regole.tutte().then(t => {
              RT = t;
            })
          : 0,
        import('./tranelli.js').then(m => {
          TP = m;
        })
      ].map(p => Promise.resolve(p).catch(() => {}))
    ).then(() => {
      if (!K.hidden) lista();
    });
  }
  function chiudi() {
    if (K.hidden) return;
    K.hidden = true;
    A.innerHTML = '';
    if (torna && torna.isConnected && torna.focus) torna.focus({preventScroll: true});
  }
  btn.addEventListener('click', apri);
  let tm = 0;
  I.addEventListener('input', () => {
    clearTimeout(tm);
    tm = setTimeout(() => {
      q = I.value.trim();
      Bx.classList.remove('letto');
      lista();
    }, 60);
  });
  K.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Escape') {
      e.preventDefault();
      if (Bx.classList.contains('letto')) {
        Bx.classList.remove('letto');
        I.focus();
      } else chiudi();
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!T.length) return;
      e.preventDefault();
      sel = (sel + (e.key === 'ArrowDown' ? 1 : T.length - 1)) % T.length;
      segna();
      return;
    }
    if (e.key === 'Enter' && e.target === I) {
      e.preventDefault();
      clearTimeout(tm);
      const v = I.value.trim();
      if (v !== q) {
        q = v;
        lista();
      }
      porta(T[sel]);
      return;
    }
    if (e.key === 'Tab') {
      const f = [I, K.querySelector('[data-x]')].concat([...A.querySelectorAll('button:not([hidden]),a[href]')]),
        i = f.indexOf(document.activeElement);
      e.preventDefault();
      f[(i + (e.shiftKey ? f.length - 1 : 1) + f.length) % f.length].focus();
    }
  });
  K.addEventListener('click', e => {
    const r = e.target.closest('[data-i]');
    if (e.target === K || e.target.closest('[data-x]')) {
      chiudi();
      return;
    }
    if (r) {
      const i = +r.dataset.i,
        x = T[i];
      if (!x) return;
      if ((innerWidth > 820 && i === sel && !x.a) || !x.a) {
        porta(x);
        return;
      }
      sel = i;
      segna();
      if (innerWidth <= 820) {
        Bx.classList.add('letto');
        const v = A.querySelector('[data-ind]');
        if (v) v.focus({preventScroll: true});
      } else I.focus();
      return;
    }
    if (e.target.closest('[data-vai]')) {
      porta(T[sel]);
      return;
    }
    if (e.target.closest('[data-ind]')) {
      Bx.classList.remove('letto');
      return;
    }
    // dentro una risposta: un incantesimo nominato in un oggetto diventa la nuova ricerca
    const m = e.target.closest('[data-oi]');
    if (m) {
      I.value = q = m.dataset.oi;
      lista();
      I.focus();
    }
  });
  K.addEventListener('dblclick', e => {
    if (e.target.closest('[data-i]')) porta(T[sel]);
  });
  document.addEventListener('keydown', e => {
    const k = (e.key || '').toLowerCase(),
      tg = e.target,
      scrive = tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName));
    if ((e.ctrlKey || e.metaKey) && !e.altKey && k === 'k' && !e.defaultPrevented) {
      e.preventDefault();
      K.hidden ? apri() : chiudi();
    } else if (k === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !scrive) {
      e.preventDefault();
      apri();
    }
  });
  window.__cerca = {apri};
}
