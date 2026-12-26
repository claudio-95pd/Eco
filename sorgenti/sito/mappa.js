// la mappa: un'immagine caricata dal master, con i luoghi del Codex che si accendono quando li svelate e il segnalino del gruppo.
// tavoli/{t}/mappa/meta {n,v,w,h,vis,grp:{x,y,at}} e tavoli/{t}/mappa/img-{i} {s,v}: l'immagine, a pezzi.
// La posizione di un luogo sta nella sua voce del Codex (mp:[x,y], da 0 a 1): finché la voce è una bozza la conosce solo il master.
// Il gruppo sta dove l'ha messo il master, oppure nell'ultimo luogo mostrato al tavolo, se è sulla mappa.
// tavoli/{t}/stato/mappa {on,mid,at,v:'2d'|'3d',sg:'no' senza segnalini,hd:[categorie spente]}: la mappa sul tablet del tavolo.
// Tablet e telefoni sono due cose separate: il tablet segue stato/mappa, i telefoni meta.vis (la vedono?) e mappa/d3.on (in 3D?).
import {alfa, esc, riduci} from './attrezzi.js';
import {CN, icon, summary, kindIcon, MAPC} from './codex.js';
import {citta} from './citta.js';
import {insegna, iconaInsegna, INSEGNE} from './insegne.js';
// da posizionare: luoghi, attività e missioni; sulla mappa può stare qualunque voce che il master vi abbia messo
export const PLACE = c => c === 'luoghi' || c === 'attivita' || c === 'missioni';
const ONMAP = e => !!e && Array.isArray(e.mp) && (MAPC.has(e.c) || PLACE(e.c));
// l'archivio: la mappa principale sta in mappa/ (com'era), le altre in mappe/{id}; i segnalini sulle voci: mp per la principale, mpm[id] per le altre
export const MAIN = 'main';
const posOn = (e, mid) =>
  !e ? null : !mid || mid === MAIN ? (Array.isArray(e.mp) ? e.mp : null) : e.mpm && Array.isArray(e.mpm[mid]) ? e.mpm[mid] : null;
const onMapOf = (e, mid) => {
  const p = posOn(e, mid);
  return p ? Object.assign({}, e, {mp: p}) : null;
};
export const pinsOn = (L, mid) => L.map(e => onMapOf(e, mid)).filter(ONMAP);
// l'elenco delle mappe: dall'indice, con la principale sempre in testa
function mapList(idx, mainMeta) {
  const L = (idx && Array.isArray(idx.maps) ? idx.maps : []).filter(m => m && m.id);
  const mm = L.find(m => m.id === MAIN);
  const main = {
    id: MAIN,
    nome: (mm && mm.nome) || (mainMeta && mainMeta.nome) || 'Dorea',
    vis: mainMeta ? mainMeta.vis !== false : !!(mm && mm.vis),
    has: !!mainMeta
  };
  return [main].concat(L.filter(m => m.id !== MAIN).map(m => ({id: m.id, nome: m.nome || 'Mappa', vis: !!m.vis, has: true})));
}
// segue una mappa: meta e immagine a pezzi; cb(meta,src,pezzi)
export function watchMap(F, db, table, mid, cb) {
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    C = (...p) => F.collection(db, 'tavoli', table, ...p);
  if (!mid || mid === MAIN)
    return F.onSnapshot(
      C('mappa'),
      q => {
        const a = assemble(q.docs);
        cb(
          a.meta,
          a.src,
          q.docs.map(d => d.id).filter(id => id.startsWith('img-'))
        );
      },
      () => {}
    );
  let meta,
    parts = [];
  const go = () => {
    if (meta === undefined) return;
    if (!meta) {
      cb(null, '', []);
      return;
    }
    const by = {};
    parts.forEach(d => {
      by[d.id] = d.data();
    });
    const p = [];
    for (let i = 0; i < (meta.n || 0); i++) {
      const c = by[String(i)];
      if (!c || c.v !== meta.v) {
        cb(
          meta,
          '',
          parts.map(d => d.id)
        );
        return;
      }
      p.push(c.s);
    }
    cb(
      meta,
      p.join(''),
      parts.map(d => d.id)
    );
  };
  const u1 = F.onSnapshot(
      D('mappe', mid),
      d => {
        meta = d.exists() ? d.data() : null;
        go();
      },
      () => {}
    ),
    u2 = F.onSnapshot(
      C('mappe', mid, 'img'),
      q => {
        parts = q.docs;
        go();
      },
      () => {}
    );
  return () => {
    u1();
    u2();
  };
}
// un colore per categoria: si riconoscono a colpo d'occhio
const KC = {
  luoghi: '#e3c77a',
  attivita: '#eaa25c',
  missioni: '#e3604f',
  personaggi: '#b99ae8',
  fazioni: '#80a9e6',
  mostri: '#a9c06c',
  oggetti: '#7fcbd2',
  fede: '#f2e4b4',
  altro: '#c9c2b4'
};
export const KN = {
  luoghi: 'Luoghi',
  attivita: 'Negozi e attività',
  missioni: 'Missioni',
  personaggi: 'Personaggi',
  fazioni: 'Fazioni',
  mostri: 'Creature',
  oggetti: 'Oggetti',
  fede: 'Fede',
  altro: 'Altro'
};
const kc = c => (KC[c] ? c : 'altro');
export const pinOf = (e, x) =>
  Object.assign(
    {id: e.id, t: e.t || 'Senza titolo', mp: e.mp, c: kc(e.c), k: kindIcon(e), ins: insegna(e), ss: String(e.ss || '').toLowerCase()},
    x || {}
  );

// l'immagine si ricompone dai pezzi solo quando sono tutti della stessa versione
function assemble(docs) {
  const by = {};
  docs.forEach(d => {
    by[d.id] = d.data();
  });
  const m = by.meta;
  if (!m || !m.n || !m.v) return {meta: m || null, src: ''};
  const p = [];
  for (let i = 0; i < m.n; i++) {
    const c = by[`img-${i}`];
    if (!c || c.v !== m.v) return {meta: m, src: ''};
    p.push(c.s);
  }
  return {meta: m, src: p.join('')};
}
export function grpPos(meta, scena, pins) {
  const a = meta && meta.grp && typeof meta.grp.x === 'number' ? meta.grp : null;
  const s = scena && scena.cx ? pins.find(p => p.id === scena.cx && p.mp) : null;
  if (s && (!a || (scena.at || 0) > (a.at || 0))) return {x: s.mp[0], y: s.mp[1], at: scena.at};
  return a;
}

// Dorea si può vedere anche in 3D: è la città del disegno, quindi vale solo per quella mappa
export const eDorea = (mid, nome) => (!mid || mid === MAIN) && /dorea/i.test(nome || 'Dorea');
export const spille = (L, hide) =>
  L.filter(p => p.mp && !(hide && hide.has(p.c || 'luoghi'))).map(p =>
    Object.assign({}, p, {kc: KC[p.c] || KC.altro, cn: KN[p.c] || KN.altro})
  );
export const MAP_CSS = /* css */ `
.mpins {
  flex: 1 0 100%;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(42px, 1fr));
  gap: 5px;
  margin-top: 4px;
}
.mpop .mpb .mpins button {
  min-height: 42px;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  border: 1px solid rgba(227, 199, 122, 0.28);
  background: rgba(255, 255, 255, 0.04);
  color: #ecd9a4;
  font-size: 14.5px;
}
.mpop .mpb .mpins button:first-child {
  grid-column: 1/-1;
}
.mpins .ci {
  width: 23px;
  height: 23px;
}
.mpop .mpb .mpins button.on {
  background: #e3c77a;
  color: #1b140a;
  border-color: #e3c77a;
}
.mpop .mpb .mpins button.au {
  border-color: #e3c77a;
}
.c3host {
  height: var(--c3h, calc(100vh - 250px));
  min-height: 360px;
  border-radius: 10px;
  overflow: hidden;
}
.m3s {
  display: inline-flex;
  border: 1px solid rgba(227, 199, 122, 0.45);
  border-radius: 9px;
  overflow: hidden;
}
.m3s button {
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  min-height: 40px;
  padding: 6px 15px;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
}
.m3s button.on {
  background: linear-gradient(#f0d58c, #c89a44);
  color: #231806;
}
.m3s button:focus-visible {
  outline: 2px solid #fff3cf;
  outline-offset: -3px;
}
.mpleg {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0 0 8px;
  line-height: 1.2;
}
.mpleg button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font: inherit;
  font-size: 13px;
  color: inherit;
  background: rgba(127, 127, 127, 0.1);
  border: 1px solid rgba(127, 127, 127, 0.3);
  border-radius: 999px;
  padding: 5px 11px 5px 7px;
  cursor: pointer;
}
.mpleg button i {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--k);
  flex: none;
}
.mpleg button i .ci {
  width: 12px;
  height: 12px;
  fill: none;
  stroke: #1a1309;
  stroke-width: 2.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.mpleg button small {
  opacity: 0.65;
}
.mpleg button.off {
  opacity: 0.45;
  text-decoration: line-through;
}
.mpleg button.off i {
  filter: grayscale(1);
}
.mpop {
  position: absolute;
  left: 10px;
  bottom: 10px;
  z-index: 6;
  width: min(380px, calc(100% - 20px));
  max-height: calc(100% - 20px);
  overflow: auto;
  padding: 14px 15px 12px;
  border-radius: 14px;
  background: rgba(18, 15, 22, 0.95);
  color: #efe5d1;
  border: 1px solid color-mix(in srgb, var(--k, #e3c77a) 55%, transparent);
  box-shadow:
    0 18px 40px -12px rgba(0, 0, 0, 0.9),
    inset 0 0 0 1px rgba(0, 0, 0, 0.4);
  line-height: 1.4;
  font:
    15px/1.4 'Alegreya Sans',
    system-ui,
    sans-serif;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: mpopin 0.18s ease-out;
}
@keyframes mpopin {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}
.mpop .mpx {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(0, 0, 0, 0.3);
  color: inherit;
  font: 22px/1 system-ui;
  cursor: pointer;
}
.mpop .mph2 {
  display: flex;
  align-items: center;
  gap: 11px;
  padding-right: 34px;
}
.mpop .mph2 i {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  flex: none;
  background: var(--k, #e3c77a);
}
.mpop .mph2 i .ci {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: #1a1309;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.mpop .mph2 small {
  display: block;
  font-size: 12.5px;
  color: color-mix(in srgb, var(--k, #e3c77a) 80%, #fff);
}
.mpop .mph2 b {
  display: block;
  font:
    700 20px/1.15 'Alegreya SC',
    Georgia,
    serif;
}
.mpop .mpim {
  display: block;
  width: 100%;
  max-height: 150px;
  object-fit: cover;
  border-radius: 10px;
  margin: 11px 0 2px;
}
.mpop dl {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 11px 0 0;
}
.mpop dl div {
  display: flex;
  gap: 8px;
}
.mpop dt {
  flex: none;
  min-width: 84px;
  font-size: 13px;
  color: #b5aa98;
}
.mpop dd {
  margin: 0;
  font-weight: 600;
}
.mpop p {
  margin: 10px 0 0;
  color: #ddd2bd;
}
.mpop .mpsec {
  margin-top: 10px;
  padding: 8px 10px;
  border-radius: 9px;
  border: 1px solid rgba(226, 120, 107, 0.45);
  background: rgba(226, 120, 107, 0.1);
  font-size: 14px;
}
.mpop .mpsec b {
  display: block;
  color: #ec8b7e;
  font-size: 12.5px;
}
.mpop .mpb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 13px;
}
.mpop .mpb button {
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  padding: 8px 13px;
  border-radius: 9px;
  cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--k, #e3c77a) 55%, transparent);
  background: color-mix(in srgb, var(--k, #e3c77a) 16%, transparent);
  color: inherit;
}
.mpop .mpb button.g {
  background: none;
  border-color: rgba(255, 255, 255, 0.18);
}
.mpw {
  position: relative;
}
.mpleg button.tt {
  padding: 5px 13px;
  font-weight: 700;
  border-color: rgba(227, 199, 122, 0.55);
  text-decoration: none;
  opacity: 1;
}
.mpleg .lb {
  align-self: center;
  font-weight: 700;
  margin-right: 2px;
}
html.mpieno {
  overflow: hidden;
}
html.mpieno .mpw {
  position: fixed;
  inset: 0;
  z-index: 9000;
  background: #0b0a0e;
}
html.mpieno .mpw .c3host {
  height: 100%;
  border: 0;
  border-radius: 0;
}
html.mpieno .mpw .c3 {
  border-radius: 0;
}
html.mpieno .mpw [data-c3='pieno'] {
  background: #e3c77a;
  color: #1b140a;
}
@media (prefers-reduced-motion: reduce) {
  .mpop {
    animation: none;
  }
}
`;

// a schermo intero: la pagina si ridisegna sotto, quindi il segno sta sulla radice del documento
export function pieno(si) {
  const h = document.documentElement,
    on = si === undefined ? !h.classList.contains('mpieno') : si;
  if (on === h.classList.contains('mpieno')) return on;
  h.classList.toggle('mpieno', on);
  try {
    if (on && h.requestFullscreen) h.requestFullscreen().catch(() => {});
    else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch (x) {}
  return on;
}
if (typeof document !== 'undefined') {
  document.addEventListener('fullscreenchange', () => {
    if (!document.fullscreenElement) pieno(false);
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') pieno(false);
  });
  addEventListener('hashchange', () => pieno(false));
}
const PALCO = pop => `<div class="mpw"><div class="c3host"></div>${pop || ''}</div>`,
  foglio = (mid, m, src) => ({src, v: `${mid || MAIN}:${m.v}`, w: m.w, h: m.h});
// la legenda: tocca una categoria per nasconderla o rimostrarla
export function legend(pins, hide) {
  const n = {};
  pins
    .filter(p => p.mp)
    .forEach(p => {
      const c = p.c || 'luoghi';
      n[c] = (n[c] || 0) + 1;
    });
  const ks = Object.keys(KC).filter(c => n[c]);
  if (!ks.length) return '';
  const tutti = ks.some(c => !hide.has(c));
  return (
    '<div class="mpleg" role="group" aria-label="Quali segnalini mostrare"><span class="lb">Segnalini</span><button type="button" class="tt" data-mpk="*">' +
    (tutti ? 'Nascondi tutti' : 'Mostra tutti') +
    '</button>' +
    ks
      .map(
        c =>
          `<button type="button" data-mpk="${c}" class="` +
          (hide.has(c) ? 'off' : '') +
          `" aria-pressed="${!hide.has(c)}" style="--k:${KC[c]}"><i>` +
          icon(c === 'attivita' ? 'negozio' : c) +
          `</i>${KN[c]} <small>${n[c]}</small></button>`
      )
      .join('') +
    '</div>'
  );
}
// la scheda che si apre toccando un segnalino: i dati principali della voce, senza cambiare pagina
function popHTML(e, btns, secret) {
  if (!e) return '';
  const c = kc(e.c),
    S = summary(e),
    sub = [CN[e.c] || 'Altro']
      .concat(e.c === 'attivita' && e.tp ? [e.tp] : [])
      .concat(e.g ? [e.g] : [])
      .join(' · ');
  return (
    `<div class="mpop" role="dialog" aria-label="${esc(e.t)}" style="--k:${KC[c]}"><button type="button" class="mpx" data-mpx aria-label="Chiudi">×</button><div class="mph2"><i>` +
    (ONMAP(e) || e.mp ? iconaInsegna(insegna(e), e) : icon(kindIcon(e))) +
    `</i><div><small>${esc(sub)}</small><b>${esc(e.t || 'Senza titolo')}</b></div></div>` +
    (e.img && /^data:image\//.test(e.img) ? `<img class="mpim" alt="" src="${e.img}">` : '') +
    (S.facts.length ? '<dl>' + S.facts.map(f => `<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('') + '</dl>' : '') +
    (S.txt ? `<p>${esc(S.txt)}</p>` : '') +
    (secret && String(secret).trim()
      ? '<div class="mpsec"><b>Segreto</b>' + esc(String(secret).trim().split('\n').slice(0, 3).join(' · ')).slice(0, 260) + '</div>'
      : '') +
    (btns ? `<div class="mpb">${btns}</div>` : '') +
    '</div>'
  );
}
// un tocco su una categoria (o su «tutti») della legenda
export function spegni(hide, k) {
  if (k === '*') {
    if (hide.size && Object.keys(KC).every(c => hide.has(c))) hide.clear();
    else Object.keys(KC).forEach(c => hide.add(c));
  } else if (hide.has(k)) hide.delete(k);
  else hide.add(k);
  return hide;
}

/* ---------------------------------------------------------------- il master */
export function master({F, db, table, getKey, onKey, root}) {
  const D = (...p) => F.doc(db, 'tavoli', table, ...p);
  let scIns = '',
    T3 = null,
    C3 = null,
    C2 = null,
    no3 = 0,
    in3 = true,
    agg = null,
    terra = null,
    d3n = '',
    d3v = false,
    rinvio = 0;
  try {
    in3 = localStorage.getItem('eco-map-3d-m') !== '0';
  } catch (x) {}
  let meta = null,
    src = '',
    sel = null,
    moving = false,
    busy = '',
    SC = null,
    TAB = null,
    olds = [],
    pop = null,
    hide = new Set(),
    IDX = null,
    mainMeta = null,
    vm = MAIN,
    unW = null,
    armDel = 0;
  try {
    hide = new Set(JSON.parse(localStorage.getItem('eco-map-hide-m') || '[]'));
  } catch (x) {}
  try {
    vm = localStorage.getItem('eco-map-vm') || MAIN;
  } catch (x) {}
  const st = document.createElement('style');
  st.textContent =
    MAP_CSS +
    /* css */ `
#mapm {
  padding: 14px max(2.4vw, 14px) 30px;
}
#mapm .mbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
}
#mapm .mbar .sp {
  flex: 1;
}
#mapm .mbz {
  font-size: 13.5px;
  color: var(--muted);
}
#mapm .mbar label.bt {
  position: relative;
  overflow: hidden;
}
#mapm .mbar label.bt input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
#mapm .mwrap {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 14px;
  align-items: start;
}
#mapm .mside {
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.09);
  border-radius: 12px;
  padding: 12px;
  max-height: calc(100vh - 220px);
  overflow: auto;
}
#mapm .mside h3 {
  margin: 4px 0 8px;
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
}
#mapm .mside h3 + p {
  margin: -4px 0 8px;
  font-size: 13px;
  color: var(--muted);
}
#mapm .ml {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 14px;
}
#mapm .ml button {
  display: flex;
  align-items: center;
  gap: 8px;
  text-align: left;
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  border-radius: 8px;
  padding: 8px 10px;
  cursor: pointer;
}
#mapm .ml button.on {
  border-color: #e3c77a;
  background: rgba(227, 199, 122, 0.08);
}
#mapm .ml button i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
  background: #e3c77a;
}
#mapm .ml button i.dr {
  background: none;
  border: 1.5px dashed var(--m-mu, #9aa1ab);
}
#mapm .ml button small {
  margin-left: auto;
  font-size: 12px;
  color: var(--muted);
}
#mapm .msel {
  margin-bottom: 14px;
  padding: 10px;
  border-radius: 9px;
  border: 1px solid rgba(227, 199, 122, 0.4);
  background: rgba(227, 199, 122, 0.06);
  font-size: 14px;
}
#mapm .msel b {
  display: block;
  font-size: 15px;
  margin-bottom: 4px;
}
#mapm .msel .bt {
  margin-top: 8px;
}
#mapm .m0 {
  padding: 60px 20px;
  text-align: center;
  color: var(--muted);
  border: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.15);
  border-radius: 12px;
}
#mapm .mmaps {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: stretch;
  margin-bottom: 12px;
}
#mapm .mmaps > button,
#mapm .mmaps > label {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 10px;
  padding: 8px 13px;
  cursor: pointer;
  min-width: 120px;
  text-align: left;
}
#mapm .mmaps > button small {
  font-size: 12px;
  font-weight: 400;
  color: var(--muted);
}
#mapm .mmaps > button.on {
  border-color: #e3c77a;
  background: rgba(227, 199, 122, 0.1);
  box-shadow: 0 0 0 3px rgba(227, 199, 122, 0.1);
}
#mapm .mmaps > label {
  position: relative;
  overflow: hidden;
  justify-content: center;
  border-style: dashed;
  color: var(--muted);
}
#mapm .mmaps > label input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
#mapm .mname {
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 6px 10px;
  width: 200px;
}
#mapm .mname:focus {
  outline: none;
  border-color: #e3c77a;
}
#mapm .mchi {
  display: grid;
  grid-template-columns: max-content minmax(0, 1fr);
  gap: 9px 16px;
  align-items: center;
  margin: 0 0 12px;
  padding: 12px 14px;
  border: 1px solid rgba(227, 199, 122, 0.3);
  border-radius: 12px;
  background: rgba(227, 199, 122, 0.04);
}
#mapm .mchi > b {
  font:
    700 17px/1.2 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
}
#mapm .mchi > div {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-items: center;
}
#mapm .mchi small {
  font-size: 14px;
  line-height: 1.35;
  color: var(--muted);
}
#mapm .mora {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 8px;
  margin: 0 0 10px;
}
#mapm .ck3 {
  font-size: 14.5px;
  padding: 6px 11px;
  opacity: 0.78;
}
#mapm .ck3.on,
#mapm .ck3.on:hover {
  opacity: 1;
  color: #231806;
  text-shadow: none;
}
#mapm .m3n {
  margin: 0 0 10px;
  font-size: 14.5px;
  line-height: 1.4;
  color: var(--muted);
}
#mapm .c3host {
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
}
#mapm .mdel.armed {
  border-color: var(--danger);
  color: var(--danger);
}
@media (max-width: 900px) {
  #mapm .mwrap {
    grid-template-columns: 1fr;
  }
  #mapm .mside {
    max-height: none;
  }
}
@media (max-width: 640px) {
  #mapm .mchi {
    grid-template-columns: 1fr;
  }
}
`;
  document.head.appendChild(st);
  root.innerHTML = '<section id="mapm"></section>';
  const R = root.querySelector('#mapm');
  const places = () =>
    (window.__cxAll ? window.__cxAll() : [])
      .filter(e => PLACE(e.c) || ONMAP(e) || posOn(e, vm))
      .sort((a, b) => alfa(String(a.t), String(b.t)));
  const maps = () => mapList(IDX, mainMeta),
    cur = () => maps().find(m => m.id === vm) || maps()[0];
  const metaRef = mid => (mid === MAIN ? D('mappa', 'meta') : D('mappe', mid));
  // l'indice tiene nome e visibilità di ogni mappa: lo leggono anche i telefoni
  function setIdx(mid, o) {
    const L = maps().map(m => ({id: m.id, nome: m.nome, vis: m.vis}));
    const i = L.findIndex(m => m.id === mid);
    if (i < 0) L.push(Object.assign({id: mid}, o));
    else Object.assign(L[i], o);
    IDX = Object.assign({}, IDX, {maps: L});
    return F.setDoc(D('mappa', 'indice'), {maps: L}, {merge: true}).catch(() => {});
  }
  function view(mid) {
    if (mid !== vm || !unW) {
      vm = mid;
      try {
        localStorage.setItem('eco-map-vm', mid);
      } catch (x) {}
      sel = null;
      pop = null;
      moving = false;
      meta = null;
      src = '';
      olds = [];
      if (unW) unW();
      unW = watchMap(F, db, table, mid, (m, sr, ids) => {
        meta = m;
        src = sr;
        olds = ids;
        if (mid === MAIN) mainMeta = m;
        draw();
      });
    }
  }
  /* ---- Dorea in 3D */
  const puo3 = () => !!(meta && src && eDorea(vm, (cur() || {}).nome) && Date.now() - no3 > 60000),
    scrivi3 = o => {
      T3 = Object.assign({}, T3, o);
      F.setDoc(D('mappa', 'd3'), o, {merge: true}).catch(() => {});
      draw();
    };
  const metti3 = mp => {
    moving = false;
    meta = Object.assign({}, meta, {grp: {x: mp[0], y: mp[1], at: Date.now()}});
    draw();
    F.setDoc(metaRef(vm), {grp: meta.grp}, {merge: true}).catch(() => {});
  };
  const nuova3 = () =>
      C3 ||
      (C3 = citta({
        ruolo: 'master',
        PG: window.PG || [],
        qualita: 'alta',
        pin: id => {
          if (sel || moving) return;
          terra = null;
          pop = pop === id ? null : id;
          draw();
        },
        gruppo: metti3,
        mobili: () => !!agg,
        suolo: (mp, xy) => {
          if (moving) {
            metti3(mp);
            return;
          }
          if (sel) {
            if (window.__cxPin) window.__cxPin(sel, mp, vm);
            setTimeout(draw, 60);
            return;
          }
          if (agg) return;
          if (pop) {
            pop = null;
            draw();
            return;
          }
          terra = terra ? null : {mp, z: C3.zona(xy[0], xy[1])};
          draw();
        },
        // un segnalino rimesso al suo posto insegna come il foglio combacia: con due, gli altri si sistemano da soli
        segnalino: (id, xy) => {
          const e = places().find(q => q.id === id),
            p = e && posOn(e, vm);
          if (!p || !agg) return;
          import('./combacia.js').then(K => {
            agg[id] = [[p[0], (p[1] * (meta.h || 3)) / (meta.w || 4)], C3.citta().aLarg(xy)];
            const V = Object.values(agg),
              T = K.daPunti(
                V.map(v => v[0]),
                V.map(v => v[1])
              );
            if (T) scrivi3({T: T.map(v => +v.toFixed(6)), tv: meta.v, tn: -1});
          });
        },
        ko: () => {
          no3 = Date.now();
          draw();
        },
        pieno: () => pieno()
      })),
    // il disegno, col suo zoom: le stesse mani e gli stessi segnalini della città in 3D
    nuova2 = () =>
      C2 ||
      (C2 = citta({
        ruolo: 'master',
        PG: window.PG || [],
        disegno: true,
        pin: id => {
          if (sel || moving) return;
          pop = pop === id ? null : id;
          draw();
        },
        gruppo: metti3,
        pieno: () => pieno(),
        suolo: mp => {
          if (moving) {
            metti3(mp);
            return;
          }
          if (sel) {
            if (window.__cxPin) window.__cxPin(sel, mp, vm);
            setTimeout(draw, 60);
            return;
          }
          if (pop) {
            pop = null;
            draw();
          }
        }
      }));
  // che cosa vede il tablet: si scrive tutto insieme, così resta anche quando si spegne e si riaccende
  const tabl = o => {
      TAB = Object.assign({on: false, mid: vm, v: T3 && T3.on ? '3d' : '2d'}, TAB, {hd: [...hide]}, o, {at: Date.now()});
      draw();
      F.setDoc(D('stato', 'mappa'), TAB).catch(() => {});
    },
    tab3 = () => (TAB && TAB.v ? TAB.v === '3d' : !!(T3 && T3.on)),
    svela = v => {
      if ((meta && meta.vis !== false) === v) return;
      meta = Object.assign({}, meta, {vis: v});
      if (vm === MAIN) mainMeta = meta;
      F.setDoc(metaRef(vm), {vis: v}, {merge: true}).catch(() => {});
      setIdx(vm, {vis: v});
    };
  // la prima volta (e quando cambia l'immagine) il foglio caricato si confronta col mio, guardando le macchie di colore
  async function combacia3(forza) {
    if (d3n || !src || !meta || (!T3 && !d3v) || (T3 && T3.tv === meta.v && !forza)) return;
    d3n = '…';
    const v = meta.v;
    try {
      const [K, Q] = await Promise.all([import('./combacia.js'), import('./dorea.js')]),
        im = new Image();
      await new Promise((ok, no) => {
        im.onload = ok;
        im.onerror = no;
        im.src = src;
      });
      const c = document.createElement('canvas'),
        k = Math.min(1, 1600 / im.naturalWidth);
      c.width = Math.round(im.naturalWidth * k);
      c.height = Math.round(im.naturalHeight * k);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      const r = K.combacia(K.macchie(c), Q.RIF);
      d3n = '';
      if (meta && meta.v === v) scrivi3(r ? {T: r.T.map(x => +x.toFixed(6)), tv: v, tn: r.n} : {T: null, tv: v, tn: 0});
    } catch (e) {
      d3n = '';
      console.warn('combacia', e);
    }
  }
  const LUOGO = [
      [/tavern|locand|osteri|birr|ostell/i, 'taverna'],
      [/molo|moli|porto|ascia|barc|pesc/i, 'moli'],
      [/catacomb|cripta|cimiter|tomb|sotterran/i, 'cripta'],
      [/fogn|cunicol/i, 'fogne'],
      [/piazza|mercat/i, 'piazza'],
      [/magazz|deposit|falegn|fucina|fabbr|bottega/i, 'magazzino'],
      [/bosc|forest/i, 'foresta'],
      [/fattori|campi|strada|sentier/i, 'strada'],
      [/palazz|villa|residenz|cattedral|torre|bastion|caserm/i, 'palazzo'],
      [/lago|canne|palud/i, 'canneto'],
      [/vicol/i, 'vicoli']
    ],
    NL = {
      taverna: 'una taverna',
      moli: 'i moli',
      cripta: 'una cripta',
      fogne: 'i cunicoli',
      piazza: 'una piazza',
      magazzino: 'un magazzino',
      foresta: 'la foresta',
      strada: 'una strada di campagna',
      palazzo: 'un palazzo',
      canneto: 'la riva del lago',
      vicoli: 'i vicoli'
    };
  const LINS = {
      locanda: 'taverna',
      cantiere: 'moli',
      molo: 'moli',
      pesce: 'moli',
      cripta: 'cripta',
      cimitero: 'cripta',
      piazza: 'piazza',
      bosco: 'foresta',
      acqua: 'canneto',
      porta: 'strada',
      campi: 'strada',
      tempio: 'palazzo',
      casa: 'palazzo'
    },
    luogoDi = (e, mp) => {
      const t = e ? [e.t, e.tp, e.g, e.k].join(' ') : '',
        m = (e && LUOGO.find(l => l[0].test(t))) || (e && LINS[insegna(e)] && [0, LINS[insegna(e)]]);
      if (m) return m[1];
      const p = C3 && C3.pronta() && C3.dove(mp);
      return p ? C3.zona(p[0], p[1]) : 'vicoli';
    };
  function draw() {
    if ((C3 && C3.occupata()) || (C2 && C2.occupata())) {
      clearTimeout(rinvio);
      rinvio = setTimeout(draw, 220);
      return;
    }
    const L = places(),
      k = getKey(),
      M = maps(),
      cm = cur(),
      tre = puo3() && in3;
    if (!tre) {
      terra = null;
      agg = null;
    }
    const pins = pinsOn(L, vm).map(e => pinOf(e, {dr: e.st !== 'pub', on: e.id === sel || e.id === pop, nw: false}));
    if (pop && !pins.some(p => p.id === pop)) pop = null;
    const pe = pop && L.find(e => e.id === pop);
    const grp = meta
        ? grpPos(
            meta,
            SC,
            pinsOn(
              L.filter(e => e.st === 'pub'),
              vm
            )
          )
        : null,
      vis = meta && meta.vis !== false,
      tab = !!(TAB && TAB.on && (TAB.mid || MAIN) === vm);
    let h =
      '<div class="mmaps" role="group" aria-label="Le mappe">' +
      M.filter(m => m.has || m.id !== MAIN || !M.some(x => x.id !== MAIN))
        .map(m => {
          const n = L.filter(e => posOn(e, m.id)).length;
          return (
            `<button type="button" data-mview="${esc(m.id)}" class="` +
            (m.id === vm ? 'on' : '') +
            `">${esc(m.nome)}<small>${n}` +
            (n === 1 ? ' segnalino' : ' segnalini') +
            ' · ' +
            (m.vis ? 'visibile' : 'nascosta') +
            (TAB && TAB.on && (TAB.mid || MAIN) === m.id ? ' · sul tablet' : '') +
            '</small></button>'
          );
        })
        .join('') +
      '<label>+ Nuova mappa<input type="file" accept="image/*" data-mnew></label></div>';
    h +=
      '<div class="mbar">' +
      (meta ? '<input class="mname" data-mname value="' + esc(cm ? cm.nome : '') + '" aria-label="Nome della mappa">' : '') +
      '<label class="bt">' +
      (meta ? 'Cambia l’immagine' : 'Carica la mappa') +
      '<input type="file" accept="image/*" data-mup></label>';
    if (meta)
      h +=
        '<button class="bt' +
        (moving ? ' gold' : '') +
        '" type="button" data-mgrp>' +
        (moving ? 'Tocca dove si trova il gruppo' : 'Il gruppo è qui') +
        '</button>' +
        (vm !== MAIN ? '<button class="bt mdel" type="button" data-mdel>Elimina mappa</button>' : '');
    h += `<span class="sp"></span><span class="mbz">${esc(busy)}</span></div>`;
    if (!meta || !src) {
      R.innerHTML =
        h +
        (meta && !src
          ? '<p class="m0">La mappa si sta caricando…</p>'
          : '<p class="m0">Carica una mappa: i luoghi del Codex si posizionano con un tocco e si accendono per i giocatori quando li sveli.</p>');
      return;
    }
    const pb = pe
      ? `<button type="button" data-mgo="${esc(pe.id)}">Apri nel Codex</button><button type="button" class="g" data-mmove="${esc(pe.id)}">Sposta</button><button type="button" class="g" data-msgn aria-expanded="${scIns === pe.id}">Insegna</button>` +
        (pe.st === 'pub' ? '' : '<span class="mbz" style="align-self:center">bozza: la vedi solo tu</span>')
      : '';
    // chi la vede, e come: il tablet, i telefoni e questo schermo sono tre cose separate
    const d3 = T3 || {},
      p3 = puo3(),
      seg3 = (a, l) =>
        '<span class="m3s" role="group">' +
        l
          .map(([v, n, on]) => `<button type="button" ${a}="${v}" class="` + (on ? 'on' : '') + `" aria-pressed="${!!on}">${n}</button>`)
          .join('') +
        '</span>',
      ck = (a, on, t) => '<button type="button" class="bt ck3' + (on ? ' on' : '') + `" aria-pressed="${!!on}" ${a}>${t}</button>`,
      t3 = p3 && tab3(),
      no = TAB && TAB.sg === 'no';
    h +=
      '<div class="mchi"><b>Tablet al tavolo</b><div>' +
      seg3(
        'data-mtab',
        [
          ['0', 'Spento', !tab],
          ['2d', p3 ? 'Disegno' : 'Acceso', tab && !t3]
        ].concat(p3 ? [['3d', 'In 3D', tab && t3]] : [])
      ) +
      (tab
        ? seg3('data-msgt', [
            ['1', 'Con i segnalini', !no],
            ['0', 'Senza', no]
          ])
        : '') +
      '<small>' +
      (tab
        ? no
          ? 'Solo la mappa, a schermo intero.'
          : 'A schermo intero, con i segnalini accesi qui sotto.'
        : 'La mappa non è sul tablet.') +
      '</small></div>' +
      '<b>Telefoni dei giocatori</b><div>' +
      seg3(
        'data-mtel',
        [
          ['0', 'Nascosta', !vis],
          ['2d', p3 ? 'Disegno' : 'Visibile', vis && !(p3 && d3.on)]
        ].concat(p3 ? [['3d', 'In 3D', vis && d3.on]] : [])
      ) +
      '<small>' +
      (vis ? 'La aprono loro, dal diario: accenderla non apre niente sui loro schermi.' : 'Nel diario non c’è.') +
      '</small></div>' +
      '<b>Questo schermo</b><div>' +
      (p3
        ? seg3('data-m3', [
            ['0', 'Disegno', !tre],
            ['1', 'In 3D', tre]
          ])
        : '') +
      '<button type="button" class="bt ck3" data-mpieno>Schermo intero</button><small>Lo vedi solo tu, bozze comprese.</small></div></div>';
    if (p3 && (tre || (tab && t3) || (vis && d3.on)))
      h +=
        '<div class="mora">' +
        [
          ['giorno', 'Giorno'],
          ['tramonto', 'Tramonto'],
          ['notte', 'Notte']
        ]
          .map(([v, n]) => ck(`data-m3o="${v}"`, (d3.ora || 'giorno') === v, n))
          .join('') +
        [
          ['', 'Sereno'],
          ['nebbia', 'Nebbia'],
          ['pioggia', 'Pioggia'],
          ['neve', 'Neve']
        ]
          .map(([v, n]) => ck(`data-m3w="${v}"`, (d3.meteo || '') === v, n))
          .join('') +
        ck('data-m3v', d3.velo, 'Quartieri mai visti in ombra') +
        (tre ? ck('data-m3a', agg, agg ? 'Fatto' : 'Sistema i segnalini') : '') +
        '</div>';
    if (tre)
      h +=
        '<p class="m3n">' +
        (agg
          ? 'Trascina un segnalino sulla casa giusta: con due al loro posto, gli altri si sistemano da soli. <button type="button" class="lnkb" data-m3auto>Riprova da solo</button>'
          : d3.tn === 0
            ? 'Non riconosco questo disegno: se i segnalini non cadono sulle case giuste, premi «Sistema i segnalini».'
            : 'Trascina le miniature per spostare il gruppo: cammina per le strade su tutti gli schermi. Tocca un punto della città per prepararci uno scontro.') +
        '</p>';
    const zt = pe ? luogoDi(pe, posOn(pe, vm)) : terra ? terra.z : '',
      cb =
        zt && window.__campo && window.__campo.proponi
          ? `<button type="button" class="g" data-mcampo="${zt}" data-mcn="` +
            esc(pe ? pe.t : '') +
            '">Prepara qui il campo di battaglia</button>'
          : '';
    const gri =
      pe && scIns === pe.id
        ? '<div class="mpins" role="group" aria-label="Scegli l’insegna"><button type="button" class="' +
          (pe.sg ? '' : 'on') +
          '" data-msg="" title="La sceglie l’app dal nome">Automatica</button>' +
          INSEGNE.map(
            v =>
              '<button type="button" class="' +
              (insegna(pe) === v[0] ? (pe.sg ? 'on' : 'au') : '') +
              `" data-msg="${v[0]}" title="${esc(v[1])}" aria-label="${esc(v[1])}">${iconaInsegna(v[0])}</button>`
          ).join('') +
          '</div>'
        : '';
    const popH = pe
      ? popHTML(pe, pb + (puo3() ? cb : '') + gri, window.__cxSec && window.__cxSec(pe.id))
      : tre && terra && cb
        ? '<div class="mpop mpt" role="dialog" aria-label="Questo punto della città"><button type="button" class="mpx" data-mpx aria-label="Chiudi">×</button><div class="mph2"><div><small>Questo punto della città</small><b>' +
          esc(NL[terra.z].replace(/^./, c => c.toUpperCase())) +
          `</b></div></div><div class="mpb">${cb}<button type="button" class="g" data-mqui>Il gruppo è qui</button></div></div>`
        : '';
    h += `<div class="mwrap"><div>${legend(pins, hide)}${PALCO(popH)}</div><aside class="mside">`;
    const s = sel && L.find(e => e.id === sel),
      sp = s && posOn(s, vm);
    if (s)
      h +=
        `<div class="msel"><b>${esc(s.t)}</b>` +
        (sp ? 'Tocca la mappa per spostarlo.' : 'Tocca la mappa dove si trova.') +
        '<br>' +
        (s.st === 'pub' ? 'Svelato: i giocatori lo vedono sulla mappa.' : 'Bozza: lo vedi solo tu finché non lo sveli.') +
        '<div>' +
        (sp ? '<button class="bt ghost" type="button" data-mrm>Togli da questa mappa</button> ' : '') +
        '<button class="bt ghost" type="button" data-mx>Fatto</button></div></div>';
    const on = L.filter(e => posOn(e, vm)),
      off = L.filter(e => !posOn(e, vm) && PLACE(e.c)),
      row = e =>
        '<button type="button" class="' +
        (e.id === sel ? 'on' : '') +
        `" data-msel="${esc(e.id)}"><i class="` +
        (e.st === 'pub' ? '' : 'dr') +
        '" style="background:' +
        (e.st === 'pub' ? KC[kc(e.c)] : 'none') +
        `"></i>${esc(e.t || 'Senza titolo')}<small>` +
        (e.st === 'pub' ? 'svelato' : 'bozza') +
        '</small></button>';
    h +=
      '<h3>Da posizionare</h3><p>Luoghi, attività e missioni. Le altre voci si mettono sulla mappa dal Codex.</p>' +
      (off.length
        ? `<div class="ml">${off.map(row).join('')}</div>`
        : '<p>' + (L.length ? 'Tutti i luoghi sono su questa mappa.' : 'Nel Codex non ci sono ancora luoghi.') + '</p>');
    if (on.length) h += `<h3>Su questa mappa</h3><div class="ml">${on.map(row).join('')}</div>`;
    if (!k) h += '<p class="mbz">Con la parola del master vedi anche le bozze.</p>';
    const ae = document.activeElement,
      nmF = ae && ae.matches && ae.matches('[data-mname]') ? ae.value : null;
    R.innerHTML = `${h}</aside></div>`;
    const c = tre ? nuova3() : nuova2();
    c.dati({P: spille(pins, hide), g: grp, d3: tre ? T3 || {} : {}, ar: (meta.h || 3) / (meta.w || 4), fg: foglio(vm, meta, src)});
    c.prendi(!!(sel || moving));
    if (!root.hidden) {
      const h = R.querySelector('.c3host'),
        t = h.getBoundingClientRect().top + scrollY;
      h.style.setProperty('--c3h', Math.max(440, innerHeight - Math.min(t, innerHeight * 0.45) - 22) + 'px');
      c.entra(h);
    }
    if (p3 && (tre || (tab && t3) || (vis && d3.on))) combacia3();
    if (nmF !== null) {
      const n = R.querySelector('[data-mname]');
      if (n) {
        n.value = nmF;
        n.focus();
      }
    }
  }
  R.addEventListener('click', e => {
    const t = e.target;
    const mv0 = t.closest('[data-mview]');
    if (mv0) {
      view(mv0.dataset.mview);
      draw();
      return;
    }
    const ps = t.closest('[data-msel]');
    if (ps) {
      sel = sel === ps.dataset.msel ? null : ps.dataset.msel;
      moving = false;
      pop = null;
      draw();
      return;
    }
    const pk = t.closest('[data-mpk]');
    if (pk) {
      spegni(hide, pk.dataset.mpk);
      try {
        localStorage.setItem('eco-map-hide-m', JSON.stringify([...hide]));
      } catch (x) {}
      if (TAB && TAB.on) tabl({});
      else draw();
      return;
    }
    if (t.closest('[data-mpieno]')) {
      pieno(true);
      return;
    }
    if (t.closest('[data-mpx]')) {
      pop = null;
      terra = null;
      draw();
      return;
    }
    if (t.closest('[data-msgn]')) {
      scIns = scIns === pop ? '' : pop;
      draw();
      return;
    }
    const sg = t.closest('[data-msg]');
    if (sg && pop) {
      if (window.__cxSg) window.__cxSg(pop, sg.dataset.msg);
      setTimeout(draw, 60);
      return;
    }
    const m3 = t.closest('[data-m3]');
    if (m3) {
      in3 = m3.dataset.m3 === '1';
      try {
        localStorage.setItem('eco-map-3d-m', in3 ? '1' : '0');
      } catch (x) {}
      pop = null;
      terra = null;
      draw();
      return;
    }
    const te = t.closest('[data-mtel]');
    if (te) {
      const v = te.dataset.mtel;
      svela(v !== '0');
      if (v !== '0' && puo3() && !!(T3 && T3.on) !== (v === '3d')) {
        if (TAB && !TAB.v) tabl({v: tab3() ? '3d' : '2d'});
        scrivi3({on: v === '3d' ? 1 : 0});
      } else draw();
      return;
    }
    const mo = t.closest('[data-m3o]');
    if (mo) {
      scrivi3({ora: mo.dataset.m3o});
      return;
    }
    const mw = t.closest('[data-m3w]');
    if (mw) {
      scrivi3({meteo: mw.dataset.m3w});
      return;
    }
    if (t.closest('[data-m3v]')) {
      scrivi3({velo: T3 && T3.velo ? 0 : 1});
      return;
    }
    if (t.closest('[data-m3a]')) {
      agg = agg ? null : {};
      pop = null;
      terra = null;
      draw();
      if (agg && C3) C3.tutta(false, true);
      return;
    }
    if (t.closest('[data-m3auto]')) {
      agg = {};
      d3v = true;
      combacia3(true);
      return;
    }
    if (t.closest('[data-mqui]') && terra) {
      const p = terra.mp;
      terra = null;
      metti3(p);
      return;
    }
    const mc = t.closest('[data-mcampo]');
    if (mc) {
      const d = T3 || {},
        z = mc.dataset.mcampo;
      pop = null;
      terra = null;
      draw();
      window.__campo.proponi(z, mc.dataset.mcn || '', /^(cripta|fogne)$/.test(z) ? '' : d.ora || '', d.meteo || '');
      return;
    }
    const go = t.closest('[data-mgo]');
    if (go) {
      pop = null;
      location.hash = `codex/${encodeURIComponent(go.dataset.mgo)}`;
      return;
    }
    const mv = t.closest('[data-mmove]');
    if (mv) {
      sel = mv.dataset.mmove;
      pop = null;
      moving = false;
      draw();
      return;
    }
    if (t.closest('[data-mx]')) {
      sel = null;
      draw();
      return;
    }
    if (t.closest('[data-mrm]') && sel) {
      if (window.__cxPin) window.__cxPin(sel, null, vm);
      setTimeout(draw, 60);
      return;
    }
    if (t.closest('[data-mgrp]')) {
      moving = !moving;
      sel = null;
      draw();
      return;
    }
    const mt = t.closest('[data-mtab]');
    if (mt) {
      const v = mt.dataset.mtab;
      tabl(v === '0' ? {on: false} : {on: true, mid: vm, v});
      return;
    }
    const ms = t.closest('[data-msgt]');
    if (ms) {
      tabl({sg: ms.dataset.msgt === '0' ? 'no' : 'si'});
      return;
    }
    const dl = t.closest('[data-mdel]');
    if (dl && vm !== MAIN) {
      if (Date.now() - armDel > 3500) {
        armDel = Date.now();
        dl.classList.add('armed');
        dl.textContent = 'Conferma: elimina «' + (cur() ? cur().nome : '') + '»';
        setTimeout(() => {
          if (Date.now() - armDel >= 3400) draw();
        }, 3500);
        return;
      }
      armDel = 0;
      const mid = vm,
        ids = olds.slice();
      view(MAIN);
      const L = maps()
        .filter(m => m.id !== mid)
        .map(m => ({id: m.id, nome: m.nome, vis: m.vis}));
      IDX = Object.assign({}, IDX, {maps: L});
      F.setDoc(D('mappa', 'indice'), {maps: L}, {merge: true}).catch(() => {});
      F.deleteDoc(D('mappe', mid)).catch(() => {});
      ids.forEach(i => F.deleteDoc(D('mappe', mid, 'img', i)).catch(() => {}));
      if (TAB && TAB.mid === mid) tabl({on: false, mid: MAIN});
      draw();
      return;
    }
  });
  R.addEventListener('change', e => {
    const n = e.target.closest('[data-mname]');
    if (n) {
      const v = n.value.trim() || 'Mappa';
      F.setDoc(metaRef(vm), {nome: v}, {merge: true}).catch(() => {});
      setIdx(vm, {nome: v});
      n.blur();
      draw();
    }
  });
  R.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.closest('[data-mname]')) e.target.blur();
  });
  R.addEventListener('focusout', e => {
    const n = e.target.closest && e.target.closest('[data-mname]');
    if (n) setTimeout(draw, 0);
  });
  // carica un'immagine: sulla mappa che stai guardando, oppure come mappa nuova (nascosta ai giocatori finché non la mostri)
  async function upload(file, mid, fresh) {
    busy = 'Preparo la mappa…';
    draw();
    try {
      const m = await riduci(file, {lato: 2400, q: 0.82, peso: 2.6e6}),
        v = Date.now(),
        parts = [];
      for (let i = 0; i < m.url.length; i += 700000) parts.push(m.url.slice(i, i + 700000));
      const put = (i, d) => (mid === MAIN ? F.setDoc(D('mappa', `img-${i}`), d) : F.setDoc(D('mappe', mid, 'img', String(i)), d));
      for (let i = 0; i < parts.length; i++) {
        busy = `Carico la mappa: ${i + 1} di ${parts.length}…`;
        draw();
        await put(i, {s: parts[i], v});
      }
      const nome = fresh
        ? String(file.name || '')
            .replace(/\.[a-z0-9]+$/i, '')
            .replace(/[_-]+/g, ' ')
            .trim()
            .slice(0, 40) || 'Nuova mappa'
        : null;
      const o = {n: parts.length, v, w: m.w, h: m.h, vis: fresh ? false : meta ? meta.vis !== false : true};
      if (nome) o.nome = nome;
      await F.setDoc(metaRef(mid), o, {merge: true});
      if (fresh) await setIdx(mid, {nome, vis: false});
      if (!fresh)
        olds
          .filter(id => +(mid === MAIN ? id.slice(4) : id) >= parts.length)
          .forEach(id => F.deleteDoc(mid === MAIN ? D('mappa', id) : D('mappe', mid, 'img', id)).catch(() => {}));
      busy = '';
    } catch (x) {
      busy = 'Questa immagine non si apre: prova con un JPG o un PNG.';
    }
    draw();
  }
  R.addEventListener('change', e => {
    const f = e.target.closest('[data-mup]');
    if (f && f.files[0]) {
      upload(f.files[0], vm, false);
      return;
    }
    const nf = e.target.closest('[data-mnew]');
    if (nf && nf.files[0]) {
      const file = nf.files[0];
      if (!mainMeta && vm === MAIN) {
        upload(file, MAIN, false);
        return;
      }
      const mid = `m${Date.now().toString(36)}`;
      view(mid);
      upload(file, mid, true);
    }
  });
  F.onSnapshot(
    D('mappa', 'indice'),
    d => {
      IDX = d.exists() ? d.data() : null;
      if (vm !== MAIN && !busy && !maps().some(m => m.id === vm)) view(MAIN);
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('mappa', 'meta'),
    d => {
      mainMeta = d.exists() ? d.data() : null;
      if (vm === MAIN) return;
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('mappa', 'd3'),
    d => {
      T3 = d.exists() ? d.data() : null;
      d3v = true;
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'scena'),
    d => {
      SC = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'mappa'),
    d => {
      TAB = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  addEventListener('eco-cx', () => {
    if (!root.hidden) draw();
  });
  // «Sulla mappa» da una voce: si apre la mappa dove sta, oppure quella che stai guardando
  addEventListener('eco-pane', e => {
    if (e.detail && e.detail.p === 'mappa') {
      if (e.detail.arg) {
        sel = e.detail.arg;
        moving = false;
        const it = (window.__cxAll ? window.__cxAll() : []).find(x => x.id === sel);
        if (it && !posOn(it, vm)) {
          const m = maps().find(m => posOn(it, m.id));
          if (m) view(m.id);
        }
      }
      draw();
    }
  });
  view(vm);
  if (onKey) onKey(draw);
  draw();
}

/* ---------------------------------------------------------------- nel diario dei giocatori */
export function giocatore({E, LS, code, ready}) {
  let T3 = null,
    C3 = null,
    C2 = null,
    rotta = 0,
    no3 = LS.g('eco-map-3d') === '0',
    riT = 0;
  let meta = null,
    src = '',
    SC = null,
    cx = {},
    pop = null,
    hide = new Set(),
    IDX = null,
    mainMeta = null,
    TAB = null,
    vm = null,
    pick = LS.g('eco-map-pick') || '',
    unW = null,
    FX = null;
  const seenK = `eco-map-seen-${code}`;
  let seen = +LS.g(seenK) || 0,
    seen0 = 0;
  try {
    hide = new Set(JSON.parse(LS.g('eco-map-hide') || '[]'));
  } catch (x) {}
  const st = document.createElement('style');
  st.textContent = `${MAP_CSS}#dia .c3host{--c3h:max(360px,calc(100vh - 372px))}@media(min-width:900px){#dia .c3host{--c3h:calc(100vh - 300px)}}#dia .mph{margin:12px 0 0;font-size:13.5px;color:var(--muted)}#dia .mmsel{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#dia .mmsel button{font:inherit;font-size:14px;font-weight:600;color:inherit;background:none;border:1px solid var(--line);border-radius:999px;padding:6px 13px;cursor:pointer}#dia .mmsel button.on{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent)}`;
  document.head.appendChild(st);
  const all = () => Object.keys(cx).map(id => Object.assign({id}, cx[id]));
  const visible = () => mapList(IDX, mainMeta).filter(m => m.vis && m.has);
  // quale mappa: quella scelta dal giocatore, se è ancora visibile; altrimenti quella sul tablet; altrimenti la prima
  const want = () => {
    const V = visible();
    if (!V.length) return null;
    const tm = TAB && TAB.on ? TAB.mid || MAIN : null;
    if (pick && V.some(m => m.id === pick)) return pick;
    if (tm && V.some(m => m.id === tm)) return tm;
    return V[0].id;
  };
  function sync() {
    const w = want();
    if (w === vm && (unW || !FX)) return;
    vm = w;
    meta = null;
    src = '';
    if (unW) {
      unW();
      unW = null;
    }
    if (w && FX)
      unW = watchMap(FX.F, FX.db, code, w, (m, sr) => {
        meta = m;
        src = sr;
        if (w === MAIN) mainMeta = m;
        re();
      });
    re();
  }
  const pins = () => (vm ? pinsOn(all(), vm) : []);
  // aprire o chiudere la scheda non sposta la mappa
  const tre = () => !!(T3 && T3.on && meta && eDorea(vm, (mapList(IDX, mainMeta)[0] || {}).nome) && Date.now() - rotta > 60000),
    su3 = () => tre() && !no3;
  const nuova3 = () =>
      C3 ||
      (C3 = citta({
        ruolo: 'pg',
        PG: window.ECO_PG || [],
        qualita: 'bassa',
        pin: id => {
          pop = pop === id ? null : id;
          re0();
        },
        suolo: () => {
          if (pop) {
            pop = null;
            re0();
          }
        },
        ko: () => {
          rotta = Date.now();
          re0();
        },
        pieno: () => pieno()
      })),
    nuova2 = () =>
      C2 ||
      (C2 = citta({
        ruolo: 'pg',
        PG: window.ECO_PG || [],
        disegno: true,
        pin: id => {
          pop = pop === id ? null : id;
          re0();
        },
        suolo: () => {
          if (pop) {
            pop = null;
            re0();
          }
        },
        pieno: () => pieno()
      }));
  const re0 = () => {
    if ((C3 && C3.occupata()) || (C2 && C2.occupata())) {
      clearTimeout(riT);
      riT = setTimeout(re0, 220);
      return;
    }
    if (window.__diaRefresh) window.__diaRefresh();
  };
  document.addEventListener(
    'click',
    e => {
      const t = e.target;
      if (!t.closest || !t.closest('#dia .dmap')) return;
      const m3 = t.closest('[data-m3]');
      if (m3) {
        no3 = m3.dataset.m3 === '0';
        LS.s('eco-map-3d', no3 ? '0' : '1');
        pop = null;
        re0();
        return;
      }
      const mm = t.closest('[data-mmap]');
      if (mm) {
        pick = mm.dataset.mmap;
        LS.s('eco-map-pick', pick);
        pop = null;
        sync();
        if (window.__diaRefresh) window.__diaRefresh();
        return;
      }
      const pk = t.closest('[data-mpk]');
      if (pk) {
        spegni(hide, pk.dataset.mpk);
        LS.s('eco-map-hide', JSON.stringify([...hide]));
        re0();
        return;
      }
      if (t.closest('[data-mpx]')) {
        pop = null;
        re0();
      }
    },
    true
  );
  window.__mappa = {
    has: () => visible().length > 0,
    body(focus) {
      if (focus) {
        const e = cx[focus],
          V = visible();
        if (e && !posOn(Object.assign({id: focus}, e), vm)) {
          const m = V.find(m => posOn(e, m.id));
          if (m && m.id !== vm) {
            pick = m.id;
            LS.s('eco-map-pick', pick);
            sync();
          }
        }
      }
      const V = visible(),
        sw =
          V.length > 1
            ? '<div class="mmsel" role="group" aria-label="Le mappe">' +
              V.map(
                m => `<button type="button" data-mmap="${esc(m.id)}" class="` + (m.id === vm ? 'on' : '') + `">${esc(m.nome)}</button>`
              ).join('') +
              '</div>'
            : '';
      if (!meta || !src) return `${sw}<p class="mph">La mappa si sta caricando…</p>`;
      const P = pins(),
        now = Date.now();
      const L = P.map(e =>
        pinOf(e, {
          on: e.id === focus || e.id === pop,
          nw: now - (e.rv || 0) < 20 * 60e3 || ((e.rv || 0) > seen && now - (e.rv || 0) < 3 * 86400e3)
        })
      );
      if (pop && !P.some(e => e.id === pop)) pop = null;
      const pe = pop && P.find(e => e.id === pop);
      const pp = pe ? popHTML(pe, `<button type="button" data-a="dv" data-v="e:${esc(pe.id)}">Apri la voce</button>`) : '',
        s3 = tre()
          ? '<div style="margin:0 0 9px"><span class="m3s" role="group" aria-label="Come guardarla"><button type="button" data-m3="1" class="' +
            (no3 ? '' : 'on') +
            '">In 3D</button><button type="button" data-m3="0" class="' +
            (no3 ? 'on' : '') +
            '">Disegno</button></span></div>'
          : '';
      return (
        sw +
        s3 +
        legend(L, hide) +
        PALCO(pp) +
        (P.length ? '' : '<p class="mph">I luoghi compaiono sulla mappa man mano che li scoprite.</p>')
      );
    },
    after(root, focus) {
      if (!meta || !src) return;
      const P = pins(),
        f = focus && P.find(e => e.id === focus),
        g = grpPos(meta, SC, P);
      const h3 = root.querySelector('.c3host');
      if (!h3) return;
      const tr = su3(),
        c = tr ? nuova3() : nuova2(),
        now = Date.now();
      c.dati({
        P: spille(
          P.map(e =>
            pinOf(e, {
              on: e.id === focus || e.id === pop,
              nw: now - (e.rv || 0) < 20 * 60e3 || ((e.rv || 0) > seen && now - (e.rv || 0) < 3 * 86400e3)
            })
          ),
          hide
        ),
        g,
        d3: tr ? T3 || {} : {},
        ar: (meta.h || 3) / (meta.w || 4),
        fg: foglio(vm, meta, src)
      });
      c.entra(h3);
      if (f && c.__f !== focus) {
        c.__f = focus;
        const v = () => (c.pronta() ? setTimeout(() => c.mostra(f.mp, 60000), 900) : setTimeout(v, 300));
        v();
      } else if (!focus) c.__f = null;
      if (!focus && !seen0) {
        seen0 = 1;
        setTimeout(() => {
          seen = Date.now();
          LS.s(seenK, String(seen));
        }, 20000);
      }
    },
    at: id => {
      const e = cx[id];
      return !!(e && visible().some(m => posOn(e, m.id)));
    },
    nw: () => visible().some(m => pinsOn(all(), m.id).some(e => (e.rv || 0) > seen))
  };
  const re = () => re0();
  ready.then(x => {
    if (!x) return;
    const {F, db} = x,
      D = (...p) => F.doc(db, 'tavoli', code, ...p),
      C = (...p) => F.collection(db, 'tavoli', code, ...p);
    FX = {F, db};
    F.onSnapshot(
      D('mappa', 'd3'),
      d => {
        T3 = d.exists() ? d.data() : null;
        re();
      },
      () => {}
    );
    F.onSnapshot(
      D('mappa', 'indice'),
      d => {
        IDX = d.exists() ? d.data() : null;
        sync();
        re();
      },
      () => {}
    );
    F.onSnapshot(
      D('mappa', 'meta'),
      d => {
        mainMeta = d.exists() ? d.data() : null;
        sync();
        re();
      },
      () => {}
    );
    F.onSnapshot(
      D('stato', 'mappa'),
      d => {
        const o = d.exists() ? d.data() : null,
          ch = !TAB || !o || (TAB.mid || MAIN) !== (o.mid || MAIN) || !!TAB.on !== !!o.on;
        TAB = o;
        if (ch && o && o.on) {
          pick = '';
          LS.s('eco-map-pick', '');
        }
        sync();
      },
      () => {}
    );
    F.onSnapshot(
      C('codex'),
      q => {
        cx = {};
        q.docs.forEach(d => {
          cx[d.id] = d.data();
        });
        re();
      },
      () => {}
    );
    F.onSnapshot(
      D('stato', 'scena'),
      d => {
        SC = d.exists() ? d.data() : null;
        re();
      },
      () => {}
    );
    sync();
  });
}
