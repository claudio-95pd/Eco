// la scena al tavolo: il master mostra un luogo, un volto o un indovinello, e lo schermo del tavolo e i telefoni lo mettono in scena.
// Dati pubblici: tavoli/{t}/stato/scena {t,s,img,cx,at}, tavoli/{t}/stato/png {on,t,s,img,cx,z,om,rv,at},
// tavoli/{t}/stato/enigma {on,k,tit,x,src,ind,ni,hs,t0,dur,tel,st,by,ans,at} e tavoli/{t}/tentativi/{id} {e,pg,x,ok,at}.
// L'immagine di un indovinello sta in tavoli/{t}/stato/enigmaimg {k,img,at}: scritta una volta, così indizi e tentativi non la rispediscono a tutti.
// cx è l'id della voce del Codex solo se è già svelata: così un luogo in bozza si può mostrare senza svelarne la voce.
// La risposta di un indovinello non è mai pubblica finché non viene risolto: i telefoni la verificano confrontando un'impronta.
// L'archivio degli indovinelli sta sotto la parola del master: tavoli/{t}/quaderni/{chiave}/enigmi/{id}.
// le scene pronte messe in scena prima di dicembre 2026 puntano ai vecchi .jpg: si mostra la copia leggera
import {alfa, esc, rid, riduci} from './attrezzi.js';
export const leggera = u => String(u || '').replace(/^scene\/([\w-]+)\.jpg$/, 'scene/$1.webp');
const PRONTE = [
  {k: 'piazza', t: 'Piazza dell’Ordine del Padre', s: 'Dorea', img: 'scene/piazza.webp'},
  {k: 'strada', t: 'La strada per Dorea', s: 'Dintorni di Dorea', img: 'scene/strada.webp'},
  {k: 'lago', t: 'Lago Chiana', s: 'Dintorni di Dorea', img: 'scene/lago.webp'},
  {k: 'mesina', t: 'Le rovine di Mesina', s: 'Lago Gran Occhio', img: 'scene/mesina.webp'},
  {k: 'oniromante', t: 'L’antro dell’oniromante', s: 'Dorea', img: 'scene/oniromante.webp'}
];
const FACE = c => c === 'personaggi' || c === 'mostri',
  PLACE = c => c === 'luoghi' || c === 'attivita';
const CATN = {fazioni: 'Fazioni', fede: 'Fede', magia: 'Magia', storia: 'Storia', oggetti: 'Oggetti', altro: 'Altro'};
// la risposta si confronta senza maiuscole, accenti, articoli iniziali e punteggiatura: «L’Eco!» vale «eco»
export const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’`´]/g, "'")
    .trim()
    .replace(/^(?:(?:il|lo|la|i|gli|le|un|uno|una)\s+|(?:l|un|gl)')/, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
export async function impronta(k, s) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`enigma|${k}|${norm(s)}`));
  return [...new Uint8Array(b)]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 32);
}
export const left = e => (e && e.dur ? Math.max(0, e.t0 + e.dur * 1000 - Date.now()) : null);
const mmss = ms => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
/* ---------------- il master ---------------- */
export function master({F, db, table, PG, getKey, onKey}) {
  const D = n => F.doc(db, 'tavoli', table, 'stato', n),
    QK = (...p) => (getKey && getKey() ? F.doc(db, 'tavoli', table, 'quaderni', getKey(), ...p) : null);
  let SC = null,
    PN = null,
    EN = null,
    LIB = {},
    TEN = [],
    on = false,
    q = '',
    tab = 'scena',
    sel = null,
    dirty = false,
    unLib = null,
    omb = false,
    fimg = '';
  const cxAll = () => (window.__cxAll ? window.__cxAll() : []);
  const pg = id => (PG || []).find(p => p.id === id);
  const pubId = t => {
    const id = window.__cxFind ? window.__cxFind(t) : null,
      e = id && cxAll().find(x => x.id === id);
    return e && e.st === 'pub' ? id : '';
  };
  function show(o) {
    const at = Date.now();
    if (o.k === 'png')
      return F.setDoc(D('png'), {
        on: true,
        t: o.t || '',
        s: o.s || '',
        img: o.img || '',
        cx: o.cx || '',
        z: !!(o.z && o.img),
        om: !!o.om,
        rv: 0,
        at
      }).catch(() => {});
    return F.setDoc(D('scena'), {t: o.t || '', s: o.s || '', img: o.img || '', cx: o.cx || '', at}).catch(() => {});
  }
  function hide(k) {
    if (k === 'png') F.setDoc(D('png'), {on: false, z: false, at: Date.now()}, {merge: true}).catch(() => {});
    else F.setDoc(D('scena'), {t: '', s: '', img: '', cx: '', at: Date.now()}).catch(() => {});
  }
  const png = o => F.setDoc(D('png'), Object.assign({at: Date.now()}, o), {merge: true}).catch(() => {});
  function fromCodex(id, o) {
    const e = cxAll().find(x => x.id === id);
    if (!e) return;
    show({
      k: FACE(e.c) ? 'png' : 'scena',
      t: e.t,
      s: e.g || '',
      img: e.img || '',
      cx: e.st === 'pub' ? e.id : '',
      om: o && o.om,
      z: o && o.z
    });
  }
  window.__scena = {show, hide, fromCodex, zoom: z => png({z: !!z})};

  /* indovinelli */
  const libRef = () => (getKey && getKey() ? F.collection(db, 'tavoli', table, 'quaderni', getKey(), 'enigmi') : null);
  function listen() {
    if (unLib) {
      unLib();
      unLib = null;
    }
    LIB = {};
    const r = libRef();
    if (r)
      unLib = F.onSnapshot(
        r,
        s => {
          LIB = {};
          s.docs.forEach(d => {
            LIB[d.id] = Object.assign({id: d.id}, d.data());
          });
          draw();
        },
        () => {}
      );
    draw();
  }
  if (onKey) onKey(listen);
  async function showEnigma(e) {
    const k = `${e.id}-${Date.now().toString(36)}`,
      acc = [e.ans]
        .concat(String(e.alt || '').split(/[,;\n]/))
        .map(s => s.trim())
        .filter(Boolean);
    const hs = [];
    for (const a of acc) {
      const h = await impronta(k, a);
      if (!hs.includes(h)) hs.push(h);
    }
    const old = EN && EN.on && EN.k;
    if (old) wipe(old);
    await F.setDoc(D('enigma'), {
      on: true,
      k,
      id: e.id,
      tit: e.tit || '',
      x: e.x || '',
      src: e.src || '',
      ind: [],
      ni: (e.ind || []).length,
      hs,
      t0: Date.now(),
      dur: +e.dur || 0,
      tel: e.tel !== false,
      st: 'aperto',
      by: '',
      ans: '',
      at: Date.now()
    }).catch(() => {});
    F.setDoc(D('enigmaimg'), {k, img: e.img || '', at: Date.now()}).catch(() => {});
    if (QK('enigmi', e.id)) F.setDoc(QK('enigmi', e.id), {usato: Date.now()}, {merge: true}).catch(() => {});
  }
  const en = o => F.setDoc(D('enigma'), Object.assign({at: Date.now()}, o), {merge: true}).catch(() => {});
  function wipe(k) {
    TEN.filter(t => t.e === k).forEach(t => F.deleteDoc(F.doc(db, 'tavoli', table, 'tentativi', t.id)).catch(() => {}));
  }
  const libOf = () => EN && EN.id && LIB[EN.id];
  // se un telefono indovina, qui la risposta prende la sua grafia giusta
  F.onSnapshot(
    D('enigma'),
    d => {
      EN = d.exists() ? d.data() : null;
      const L = libOf();
      if (EN && EN.on && EN.st === 'risolto' && L && L.ans && EN.ans !== L.ans) en({ans: L.ans});
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    F.collection(db, 'tavoli', table, 'tentativi'),
    s => {
      TEN = s.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => a.at - b.at);
      draw();
    },
    () => {}
  );

  const css = document.createElement('style');
  css.textContent = /* css */ `
#scn {
  margin: 0 0 18px;
  padding: 4px max(2.4vw, 14px) 10px;
}
#scn[hidden] {
  display: none;
}
#scn .tabs {
  display: inline-flex;
  gap: 4px;
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-radius: 10px;
  padding: 3px;
  margin: 0 0 12px;
}
#scn .tabs button {
  font: inherit;
  font-size: 15px;
  color: var(--muted);
  background: none;
  border: 0;
  border-radius: 8px;
  padding: 7px 14px;
  cursor: pointer;
}
#scn .tabs button.on {
  background: var(--m-s2, #1f2630);
  color: var(--ink);
}
#scn .snow {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-bottom: 12px;
}
@media (max-width: 700px) {
  #scn .snow {
    grid-template-columns: minmax(0, 1fr);
  }
}
#scn .scc {
  display: grid;
  grid-template-columns: 72px minmax(0, 1fr);
  gap: 12px;
  align-items: center;
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-radius: 11px;
  padding: 9px 10px;
}
#scn .scc i {
  width: 72px;
  height: 48px;
  border-radius: 7px;
  background: var(--m-s2, #1a2029) center/cover;
}
#scn .scc.face i {
  width: 48px;
  height: 60px;
  justify-self: center;
  background-position: center 18%;
}
#scn .scc small {
  display: block;
  font-size: 12.5px;
  color: var(--muted);
}
#scn .scc b {
  display: block;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  line-height: 1.15;
}
#scn .scc span {
  font-size: 13px;
  color: var(--muted);
}
#scn .scc.empty b {
  font:
    400 14.5px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
}
#scn .scc .ac {
  grid-column: 1/-1;
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}
#scn .scc .ac .bt {
  font-size: 13.5px;
  padding: 6px 10px;
}
#scn .scc.om i {
  filter: blur(3px) brightness(0.45);
}
#scn .sq,
#scn .fi input,
#scn .fi textarea,
#scn .fi select {
  font: inherit;
  font-size: 15.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 8px;
  padding: 9px 12px;
}
#scn .sq {
  width: 100%;
  max-width: 420px;
  margin: 2px 0 6px;
}
#scn .sq:focus,
#scn .fi input:focus,
#scn .fi textarea:focus,
#scn .fi select:focus {
  outline: none;
  border-color: #e3c77a;
}
#scn h4 {
  margin: 12px 0 8px;
  font-size: 14.5px;
  color: var(--muted);
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
#scn h4 label {
  font-size: 13.5px;
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
}
#scn .sg {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 9px;
}
#scn .sct {
  position: relative;
  height: 96px;
  border-radius: 10px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  background: var(--m-s1b, #161b22) center/cover;
  overflow: hidden;
  cursor: pointer;
  text-align: left;
  padding: 0;
  font: inherit;
  color: #fff;
}
#scn .sct.face {
  height: 132px;
  background-position: center 18%;
}
#scn .sct::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0) 35%, rgba(0, 0, 0, 0.85));
}
#scn .sct span {
  position: absolute;
  left: 9px;
  right: 9px;
  bottom: 7px;
  z-index: 1;
  font:
    700 14.5px/1.15 'Alegreya SC',
    Georgia,
    serif;
  text-shadow: 0 1px 3px #000;
}
#scn .sct .sci {
  position: absolute;
  left: 0;
  right: 0;
  top: 12px;
  text-align: center;
  font:
    700 46px/1 'Alegreya SC',
    Georgia,
    serif;
  color: rgba(227, 199, 122, 0.55);
}
#scn .sct em {
  position: absolute;
  top: 6px;
  right: 6px;
  z-index: 1;
  font-style: normal;
  font-size: 11.5px;
  background: rgba(0, 0, 0, 0.65);
  border-radius: 5px;
  padding: 2px 6px;
  color: #e3c77a;
}
#scn .sct.cur {
  outline: 2px solid #e3c77a;
  outline-offset: 1px;
}
#scn .sct:focus-visible {
  outline: 2px solid #e3c77a;
  outline-offset: 2px;
}
#scn .sf {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 12px;
}
#scn .sf input {
  flex: 1;
  min-width: 200px;
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 8px;
  padding: 8px 11px;
}
#scn .note {
  font-size: 13.5px;
  color: var(--muted);
  margin: 10px 0 0;
}
#scn .eg {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.2fr);
  gap: 16px;
  align-items: start;
}
@media (max-width: 900px) {
  #scn .eg {
    grid-template-columns: minmax(0, 1fr);
  }
}
@container cassa (max-width:900px) {
  #scn .eg {
    grid-template-columns: minmax(0, 1fr);
  }
}
#scn .el {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#scn .ei {
  text-align: left;
  font: inherit;
  color: var(--ink);
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
}
#scn .ei.on {
  border-color: #e3c77a;
}
#scn .ei b {
  display: block;
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
}
#scn .ei span {
  display: block;
  font-size: 13.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#scn .fi {
  display: flex;
  flex-direction: column;
  gap: 9px;
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-radius: 11px;
  padding: 12px 14px;
}
#scn .fi label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13.5px;
  color: var(--muted);
}
#scn .fi textarea {
  min-height: 110px;
  resize: vertical;
  line-height: 1.5;
}
#scn .fi textarea.ind {
  min-height: 70px;
}
#scn .fi .row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 9px;
}
#scn .fi label.ck {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  color: var(--ink);
  font-size: 14.5px;
}
#scn .fi .eim {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
#scn .fi .eim .lb {
  font-size: 13.5px;
  color: var(--muted);
}
#scn .fi .eimb {
  min-height: 84px;
  border: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.22);
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  background: var(--m-in, #0e1217);
}
#scn .fi .eimb.over {
  border-color: #e3c77a;
  background: rgba(227, 199, 122, 0.08);
}
#scn .fi .eimb img {
  display: block;
  max-width: 100%;
  max-height: 220px;
  border-radius: 6px;
}
#scn .fi .eimb em {
  font-style: normal;
  font-size: 13.5px;
  color: var(--muted);
  text-align: center;
  padding: 0 10px;
}
#scn .fi .eib {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}
#scn .fi .eim label.bt {
  display: inline-flex;
  flex-direction: row;
  align-items: center;
  color: var(--ink);
  font-size: 14px;
  cursor: pointer;
}
#scn .fi .bts {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}
#scn .fi .bts .sv {
  font-size: 13px;
  color: var(--muted);
}
#scn .bt.armed {
  border-color: var(--danger);
  color: var(--danger);
}
#scn .live {
  border: 1px solid rgba(227, 199, 122, 0.45);
  border-radius: 12px;
  padding: 12px 14px;
  margin: 0 0 14px;
  background: #14130f;
}
#scn .live h5 {
  margin: 0 0 4px;
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  display: flex;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}
#scn .live h5 small {
  font:
    500 14px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
}
#scn .live h5 small.ok {
  color: var(--good);
}
#scn .live .bts {
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
  margin-top: 8px;
}
#scn .live .bts .bt {
  font-size: 14px;
  padding: 7px 12px;
}
#scn .live select {
  font: inherit;
  font-size: 14px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 8px;
  padding: 6px 8px;
}
#scn .tn {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 10px;
}
#scn .tn div {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14.5px;
}
#scn .tn b {
  color: var(--c);
}
#scn .tn s {
  color: var(--muted);
}
#scn .tn .ok {
  color: var(--good);
}
#scn .tn .bt {
  font-size: 12.5px;
  padding: 3px 8px;
}
`;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'scn';
  S.hidden = true;
  const G = document.getElementById('grid');
  if (G) G.before(S);
  else document.body.appendChild(S);
  addEventListener('eco-regia', e => {
    const R = document.getElementById('regia');
    if (R && S.parentNode !== R.parentNode) R.after(S);
    on = e.detail && e.detail.panel === 'scena';
    S.hidden = !on;
    if (on) draw();
  });
  F.onSnapshot(
    D('scena'),
    d => {
      SC = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('png'),
    d => {
      PN = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  setInterval(() => {
    if (on && tab === 'enigmi' && EN && EN.on && EN.dur) {
      const el = S.querySelector('.live .tl');
      if (el) {
        const l = left(EN);
        el.textContent = l > 0 ? `tempo: ${mmss(l)}` : 'il tempo è scaduto';
      }
    }
  }, 1000);
  const bg = u => ((u = leggera(u)) ? ` style="background-image:url('${String(u).replace(/'/g, '%27')}')"` : '');

  function draw() {
    if (!on) return;
    const ae = document.activeElement,
      keep = ae && S.contains(ae) && ae.matches('input,textarea,select') ? {c: ae.className, n: ae.name, s: ae.selectionStart} : null;
    if (tab === 'enigmi' && S.querySelector('.fi') && (dirty || (keep && ae.closest('.fi')))) {
      drawLive();
      drawList();
      return;
    }
    S.innerHTML =
      '<div class="tabs" role="tablist"><button type="button" role="tab" data-tab="scena" class="' +
      (tab === 'scena' ? 'on' : '') +
      '">Luoghi e volti</button><button type="button" role="tab" data-tab="enigmi" class="' +
      (tab === 'enigmi' ? 'on' : '') +
      '">Indovinelli' +
      (EN && EN.on ? ' ●' : '') +
      '</button></div><div class="pane"></div>';
    const P = S.querySelector('.pane');
    if (tab === 'scena') drawScena(P);
    else drawEnigmi(P);
    if (keep) {
      const i = S.querySelector(keep.n ? `[name="${keep.n}"]` : `.${String(keep.c).split(' ')[0]}`);
      if (i) {
        i.focus();
        try {
          if (keep.s != null) i.setSelectionRange(keep.s, keep.s);
        } catch (x) {}
      }
    }
  }
  function drawScena(P) {
    const sc = SC && SC.t ? SC : null,
      pn = PN && PN.on && PN.t ? PN : null,
      f = q.trim().toLowerCase(),
      hit = t => !f || String(t).toLowerCase().includes(f);
    const all = cxAll().filter(e => e.t),
      places = PRONTE.filter(p => hit(p.t))
        .map(p => ({k: 'scena', t: p.t, s: p.s, img: p.img, b: ''}))
        .concat(
          all
            .filter(e => PLACE(e.c) && e.img && hit(e.t) && !PRONTE.some(p => p.t === e.t))
            .map(e => ({k: 'scena', t: e.t, s: e.g, img: e.img, b: e.st === 'pub' ? '' : 'bozza', id: e.id}))
        ),
      faces = all
        .filter(e => FACE(e.c) && hit(e.t))
        .sort((a, b) => (b.img ? 1 : 0) - (a.img ? 1 : 0))
        .map(e => ({k: 'png', t: e.t, s: e.g, img: e.img, b: e.st === 'pub' ? '' : 'bozza', id: e.id})),
      // il resto del Codex con un'immagine (fazioni, oggetti, magia…): si mostra come una scena, ma sta nel suo gruppo
      other = all
        .filter(e => !PLACE(e.c) && !FACE(e.c) && e.c !== 'missioni' && e.img && hit(e.t))
        .sort((a, b) => alfa(String(a.c), String(b.c)) || alfa(String(a.t), String(b.t)))
        .map(e => ({k: 'scena', t: e.t, s: e.g, img: e.img, b: e.st === 'pub' ? CATN[e.c] || '' : 'bozza', id: e.id}));
    S.__L = places.concat(faces, other);
    const tile = (o, i) =>
      '<button type="button" class="sct' +
      (o.k === 'png' ? ' face' : '') +
      ((o.k === 'png' ? pn : sc) && (o.k === 'png' ? pn : sc).t === o.t ? ' cur' : '') +
      `" data-si="${i}"${bg(o.img)}>` +
      (o.img ? '' : `<b class="sci">${esc(String(o.t).trim().charAt(0))}</b>`) +
      `<span>${esc(o.t)}</span>` +
      (o.b ? `<em>${o.b}</em>` : '') +
      '</button>';
    P.innerHTML =
      '<div class="snow"><div class="scc' +
      (sc ? '' : ' empty') +
      `"><i${bg(sc && sc.img)}></i><div><small>In scena</small><b>` +
      (sc ? esc(sc.t) : 'Nessuna scena') +
      '</b>' +
      (sc && sc.s ? `<span>${esc(sc.s)}</span>` : '') +
      '</div>' +
      (sc ? '<div class="ac"><button type="button" class="bt ghost" data-sx="scena">Togli</button></div>' : '') +
      '</div>' +
      '<div class="scc face' +
      (pn ? '' : ' empty') +
      (pn && pn.om ? ' om' : '') +
      `"><i${bg(pn && pn.img)}></i><div><small>Volto` +
      (pn && pn.om ? ' · nell’ombra' : '') +
      (pn && pn.z ? ' · a schermo intero' : '') +
      '</small><b>' +
      (pn ? esc(pn.t) : 'Nessun volto') +
      '</b>' +
      (pn && pn.s ? `<span>${esc(pn.s)}</span>` : '') +
      '</div>' +
      (pn
        ? '<div class="ac">' +
          (pn.img
            ? '<button type="button" class="bt' +
              (pn.z ? ' on' : '') +
              '" data-pz>' +
              (pn.z ? 'Riduci' : 'Ingrandisci a schermo intero') +
              '</button>'
            : '') +
          (pn.om
            ? '<button type="button" class="bt gold" data-pv>Svela</button>'
            : '<button type="button" class="bt" data-po>Nell’ombra</button>') +
          '<button type="button" class="bt ghost" data-sx="png">Togli</button></div>'
        : '') +
      `</div></div><input class="sq" name="sq" type="search" placeholder="Cerca un luogo o un volto" aria-label="Cerca un luogo o un volto" value="${esc(q)}"><h4>Luoghi</h4><div class="sg">` +
      places.map((o, i) => tile(o, i)).join('') +
      '</div>' +
      (faces.length
        ? '<h4>Volti<label><input type="checkbox" data-omb' +
          (omb ? ' checked' : '') +
          '> entrano nell’ombra, senza nome</label></h4><div class="sg">' +
          faces.map((o, i) => tile(o, places.length + i)).join('') +
          '</div>'
        : '') +
      (other.length
        ? '<h4>Dal Codex</h4><div class="sg">' + other.map((o, i) => tile(o, places.length + faces.length + i)).join('') + '</div>'
        : '') +
      '<div class="sf"><input class="sft" name="sft" placeholder="Una scena senza immagine: scrivi il nome del luogo" aria-label="Nome della scena"><button type="button" class="bt" data-sfree>Mostra</button></div>' +
      '<p class="note">Quello che tocchi compare sullo schermo del tavolo e, per un attimo, sui telefoni. Una bozza mostra solo nome e immagine: la voce resta nascosta.</p>';
    P.querySelector('.snow').insertAdjacentHTML(
      'afterend',
      (sc ? '<div data-scr="desc"></div><div data-scr="dimg"></div>' : '') +
        (pn ? '<div data-scr="bat"></div><div data-scr="pimg"></div>' : '')
    );
    scr(P);
  }
  function liveHTML() {
    if (!EN || !EN.on) return '';
    const L = libOf(),
      done = EN.st === 'risolto' || EN.st === 'svelato',
      l = left(EN),
      T = TEN.filter(t => t.e === EN.k);
    return (
      `<div class="live"><h5><span>«${esc(EN.tit || 'Indovinello')}» al tavolo</span><small class="` +
      (done ? 'ok' : '') +
      '">' +
      (EN.st === 'risolto'
        ? 'risolto' + (EN.by && pg(EN.by) ? ` da ${esc(pg(EN.by).short)}` : '')
        : EN.st === 'svelato'
          ? 'risposta mostrata'
          : 'aperto') +
      (EN.dur && !done ? ' · <span class="tl">' + (l > 0 ? `tempo: ${mmss(l)}` : 'il tempo è scaduto') + '</span>' : '') +
      '</small></h5>' +
      (L && L.ans ? `<small style="color:var(--muted)">Risposta: <b style="color:var(--ink)">${esc(L.ans)}</b></small>` : '') +
      '<div class="bts">' +
      (!done && EN.ind.length < EN.ni
        ? `<button type="button" class="bt gold" data-eh title="${esc((L && L.ind && L.ind[EN.ind.length]) || '')}">Dai un indizio (${EN.ind.length + 1} di ${EN.ni})</button>`
        : '') +
      (!done && EN.dur ? '<button type="button" class="bt" data-et>+1 minuto</button>' : '') +
      (!done
        ? '<select data-eby aria-label="Chi l’ha risolto"><option value="">il gruppo</option>' +
          (PG || []).map(p => `<option value="${esc(p.id)}">${esc(p.short)}</option>`).join('') +
          '</select><button type="button" class="bt" data-er>Risolto</button><button type="button" class="bt" data-ea>Mostra la risposta</button>'
        : '') +
      '<button type="button" class="bt ghost" data-ec>Togli dal tavolo</button></div>' +
      (T.length
        ? '<div class="tn">' +
          T.slice(-8)
            .map(t => {
              const p = pg(t.pg);
              return (
                '<div style="--c:' +
                (p ? p.accent : '#ccc') +
                '"><b>' +
                esc(p ? p.short : '?') +
                '</b>' +
                (t.ok
                  ? `<span class="ok">${esc(t.x)} ✓</span>`
                  : `<s>${esc(t.x)}</s>` + (!done ? `<button type="button" class="bt" data-eok="${esc(t.id)}">Accetta</button>` : '')) +
                '</div>'
              );
            })
            .join('') +
          '</div>'
        : '') +
      '</div>'
    );
  }
  function drawLive() {
    const old = S.querySelector('.live'),
      h = liveHTML();
    if (old) {
      if (h) {
        const t = document.createElement('div');
        t.innerHTML = h;
        old.replaceWith(t.firstChild);
      } else old.remove();
    } else if (h) {
      const P = S.querySelector('.pane');
      if (P) P.insertAdjacentHTML('afterbegin', h);
    }
  }
  const listHTML = () => {
    const list = Object.values(LIB).sort((a, b) => (b.at || 0) - (a.at || 0));
    return (
      '<button type="button" class="bt gold" data-en>Nuovo indovinello</button>' +
      (list.length
        ? list
            .map(
              x =>
                '<button type="button" class="ei' +
                (x.id === sel ? ' on' : '') +
                `" data-es="${esc(x.id)}"><b>${esc(x.tit || 'Senza titolo')}</b><span>` +
                esc(String(x.x || '').split('\n')[0]) +
                '</span></button>'
            )
            .join('')
        : '<p class="note">Ancora nessun indovinello: scrivine uno con «Nuovo indovinello».</p>')
    );
  };
  function drawList() {
    const el = S.querySelector('.el');
    if (el) el.innerHTML = listHTML();
  }
  function drawEnigmi(P) {
    const e = sel && sel !== 'new' ? LIB[sel] : null,
      nw = sel === 'new';
    if (!getKey || !getKey()) {
      P.innerHTML = `<p class="note">Gli indovinelli si scrivono con la parola del master.</p>${liveHTML()}`;
      return;
    }
    const f = e || {tit: '', x: '', src: '', ans: '', alt: '', ind: [], dur: 0, tel: true, img: ''};
    fimg = f.img || '';
    P.innerHTML =
      `${liveHTML()}<div data-scr="en"></div><div class="eg"><div class="el">${listHTML()}</div>` +
      (e || nw
        ? `<div class="fi"><label>Titolo<input name="tit" value="${esc(f.tit)}" placeholder="L’iscrizione sulla porta"></label><label>L’indovinello<textarea name="x" placeholder="Un verso per riga">${esc(f.x)}</textarea></label><label>Da dove viene (facoltativo)<input name="src" value="${esc(f.src)}" placeholder="Inciso sull’architrave della cripta"></label><div class="eim">${eimHTML()}</div><div class="row"><label>La risposta, solo per te<input name="ans" value="${esc(f.ans)}" autocomplete="off"></label><label>Altre risposte buone<input name="alt" value="${esc(f.alt)}" placeholder="separate da virgole" autocomplete="off"></label></div><label>Indizi, uno per riga, da dare quando vuoi<textarea class="ind" name="ind">` +
          esc((f.ind || []).join('\n')) +
          '</textarea></label>' +
          '<div class="row"><label>Tempo<select name="dur">' +
          [
            [0, 'Senza tempo'],
            [60, '1 minuto'],
            [120, '2 minuti'],
            [180, '3 minuti'],
            [300, '5 minuti'],
            [600, '10 minuti']
          ]
            .map(([v, t]) => `<option value="${v}"` + (+f.dur === v ? ' selected' : '') + `>${t}</option>`)
            .join('') +
          '</select></label>' +
          '<label class="ck"><input type="checkbox" name="tel"' +
          (f.tel !== false ? ' checked' : '') +
          '> si può rispondere dal telefono</label></div>' +
          '<div class="bts"><button type="button" class="bt gold" data-eshow>Mostra al tavolo</button><button type="button" class="bt" data-esave>Salva</button>' +
          (e ? '<button type="button" class="bt ghost" data-edel>Elimina</button>' : '') +
          '<span class="sv"></span></div>' +
          '<p class="note">La risposta non arriva mai ai telefoni: controllano solo se quella proposta è giusta. Maiuscole, accenti, articoli e punteggiatura non contano.</p></div>'
        : '<p class="note">Scegli un indovinello per modificarlo e mostrarlo, o scrivine uno nuovo.</p>') +
      '</div>';
    scr(P);
  }
  // lo Scriba: propone indovinelli, descrive la scena in corso, fa parlare il volto in scena
  const SCR = {};
  const SCFG = {
    en: () => ({
      kind: 'indovinello',
      label: 'Proponi un indovinello',
      field: 'Tema, risposta o luogo (facoltativo)',
      input: v => ({tema: v, diff: 'media'}),
      render: r =>
        `<p><b>${esc(r.titolo || 'Indovinello')}</b>` +
        (r.provenienza ? ` <i>— ${esc(r.provenienza)}</i>` : '') +
        `</p><p style="white-space:pre-line;font-style:italic">${esc(r.testo || '')}</p><p>Risposta: <b>${esc(r.risposta || '')}</b>` +
        ((r.altre || []).length ? ` · vale anche: ${esc(r.altre.join(', '))}` : '') +
        '</p>' +
        ((r.indizi || []).length ? '<ol>' + r.indizi.map(x => `<li>${esc(x)}</li>`).join('') + '</ol>' : ''),
      actions: [{t: 'Usa questo indovinello', fn: r => fillRiddle(r)}]
    }),
    desc: () => ({
      kind: 'scena',
      label: 'Descrivi la scena',
      field: 'Indicazioni (facoltative): ora del giorno, tempo, cosa c’è',
      input: v => (SC && SC.t ? {luogo: SC.t, s: SC.s, note: v} : null),
      actions: [
        {
          t: 'Mostra al tavolo',
          fn: r => F.setDoc(D('scena'), {nar: r.testo || '', narAt: Date.now()}, {merge: true}).catch(() => {}),
          close: false
        }
      ]
    }),
    dimg: () => ({
      img: 1,
      label: 'Crea l’immagine del luogo',
      field: 'Indicazioni per l’immagine (facoltative)',
      input: v => (SC && SC.t ? {soggetto: SC.t + (SC.s ? `, ${SC.s}` : ''), tipo: 'luogo', note: v, descr: cxText(SC.t) || ''} : null),
      actions: [
        {
          t: 'Mostra al tavolo',
          fn: img => {
            if (SC && SC.t) show({k: 'scena', t: SC.t, s: SC.s, img, cx: SC.cx || ''});
          }
        }
      ]
    }),
    pimg: () => ({
      img: 1,
      label: 'Crea il ritratto del volto',
      field: 'Indicazioni per il ritratto (facoltative)',
      input: v => (PN && PN.t ? {soggetto: PN.t, tipo: 'volto', note: v, descr: cxText(PN.t) || ''} : null),
      actions: [
        {
          t: 'Mostra al tavolo',
          fn: img => {
            if (PN && PN.t) show({k: 'png', t: PN.t, s: PN.s, img, cx: PN.cx || '', om: PN.om});
          }
        }
      ]
    }),
    bat: () => ({
      kind: 'battute',
      label: 'Fai parlare il volto in scena',
      field: 'La situazione (facoltativa)',
      input: v => (PN && PN.on && PN.t && !PN.om ? {chi: PN.t, sit: v} : PN && PN.t ? {chi: PN.t, sit: v} : null)
    })
  };
  const cxText = t => {
    const e = cxAll().find(x => x.t === t);
    return e ? e.x : '';
  };
  // l'immagine dell'indovinello nel modulo: si sceglie, si trascina o si incolla
  function eimHTML() {
    return (
      '<span class="lb">Immagine (facoltativa): la vedono il tablet e i telefoni</span><div class="eimb">' +
      (fimg ? `<img alt="" src="${fimg}">` : '<em>Scegli un’immagine, trascinala qui o incollala con Ctrl+V</em>') +
      '</div>' +
      '<div class="eib"><label class="bt">' +
      (fimg ? 'Cambia immagine' : 'Scegli un’immagine') +
      '<input type="file" accept="image/*" name="eimgf" hidden></label>' +
      (fimg ? '<button type="button" class="bt ghost" data-eimx>Togli l’immagine</button>' : '') +
      '<span class="eimm note" style="margin:0"></span></div>'
    );
  }
  function setImg(v) {
    fimg = v || '';
    const b = S.querySelector('.fi .eim');
    if (b) b.innerHTML = eimHTML();
    dirty = true;
    later();
  }
  async function takeImg(f) {
    if (!f || !/^image\//.test(f.type || '')) return;
    const m = S.querySelector('.fi .eimm');
    if (m) m.textContent = 'preparo l’immagine…';
    try {
      setImg((await riduci(f, {lato: 1600, q: 0.82, peso: 430000, fondo: '#efe3c5'})).url);
    } catch (x) {
      const m2 = S.querySelector('.fi .eimm');
      if (m2) m2.textContent = 'Questa immagine non si apre.';
    }
  }
  function scr(P) {
    if (!window.__scriba) return;
    P.querySelectorAll('[data-scr]').forEach(ph => {
      const k = ph.dataset.scr;
      let el = SCR[k];
      if (!el) {
        el = SCR[k] = document.createElement('div');
        const c = SCFG[k]();
        if (c.img) window.__scriba.imgBox(el, c);
        else window.__scriba.box(el, c);
      }
      const key = k === 'desc' || k === 'dimg' ? SC && SC.t : k === 'bat' || k === 'pimg' ? PN && PN.t : '';
      if (el.__k !== key) {
        el.__k = key;
        const o = el.querySelector('.scrout');
        if (o) o.innerHTML = '';
      }
      ph.replaceWith(el);
    });
  }
  async function fillRiddle(r) {
    await flush();
    tab = 'enigmi';
    sel = 'new';
    dirty = false;
    draw();
    const fi = S.querySelector('.fi');
    if (!fi) return;
    const set = (n, v) => {
      const e = fi.querySelector(`[name="${n}"]`);
      if (e) e.value = v;
    };
    set('tit', r.titolo || '');
    set('x', r.testo || '');
    set('src', r.provenienza || '');
    set('ans', r.risposta || '');
    set('alt', (r.altre || []).join(', '));
    set('ind', (r.indizi || []).join('\n'));
    dirty = true;
    later();
  }
  function form() {
    const fi = S.querySelector('.fi'),
      v = n => fi.querySelector(`[name="${n}"]`);
    return {
      tit: v('tit').value.trim(),
      x: v('x').value.replace(/\s+$/, ''),
      src: v('src').value.trim(),
      ans: v('ans').value.trim(),
      alt: v('alt').value.trim(),
      ind: v('ind')
        .value.split('\n')
        .map(s => s.trim())
        .filter(Boolean),
      dur: +v('dur').value,
      tel: v('tel').checked,
      img: fimg
    };
  }
  async function save(quiet) {
    const o = form();
    if (!o.x) {
      if (!quiet) S.querySelector('.fi [name=x]').focus();
      return null;
    }
    const id = sel && sel !== 'new' ? sel : `e${Date.now().toString(36)}${rid().slice(0, 3)}`;
    o.at = Date.now();
    LIB[id] = Object.assign({id}, LIB[id] || {}, o);
    sel = id;
    dirty = false;
    try {
      await F.setDoc(QK('enigmi', id), o, {merge: true});
    } catch (e) {}
    return LIB[id];
  }

  let tSave = 0;
  const later = () => {
    clearTimeout(tSave);
    const sv = S.querySelector('.fi .sv');
    if (sv) sv.textContent = '';
    tSave = setTimeout(async () => {
      if (!dirty || !S.querySelector('.fi')) return;
      const r = await save(true);
      if (r) {
        drawList();
        const b = S.querySelector('.fi .bts');
        if (b && !b.querySelector('[data-edel]'))
          b.querySelector('.sv').insertAdjacentHTML('beforebegin', '<button type="button" class="bt ghost" data-edel>Elimina</button>');
        const sv = S.querySelector('.fi .sv');
        if (sv) sv.textContent = 'salvato';
      }
    }, 1400);
  };
  // prima di cambiare scheda o indovinello, quello che hai scritto si salva da solo
  const flush = async () => {
    clearTimeout(tSave);
    if (dirty && S.querySelector('.fi')) await save(true);
  };
  S.addEventListener('input', e => {
    if (e.target.classList.contains('sq')) {
      q = e.target.value;
      draw();
      return;
    }
    if (e.target.closest('.fi')) {
      dirty = true;
      later();
    }
  });
  S.addEventListener('change', e => {
    if (e.target.name === 'eimgf') {
      takeImg(e.target.files && e.target.files[0]);
      return;
    }
    if (e.target.matches('[data-omb]')) omb = e.target.checked;
    else if (e.target.closest('.fi')) {
      dirty = true;
      later();
    }
  });
  S.addEventListener('paste', e => {
    if (!S.querySelector('.fi')) return;
    const it = [...((e.clipboardData && e.clipboardData.items) || [])].find(i => i.kind === 'file' && /^image\//.test(i.type));
    if (!it) return;
    e.preventDefault();
    takeImg(it.getAsFile());
  });
  S.addEventListener('dragover', e => {
    const b = e.target.closest && e.target.closest('.eimb');
    if (!b) return;
    e.preventDefault();
    b.classList.add('over');
  });
  S.addEventListener('dragleave', e => {
    const b = e.target.closest && e.target.closest('.eimb');
    if (b) b.classList.remove('over');
  });
  S.addEventListener('drop', e => {
    const b = e.target.closest && e.target.closest('.eimb');
    if (!b) return;
    e.preventDefault();
    b.classList.remove('over');
    takeImg(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]);
  });
  S.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('sft')) S.querySelector('[data-sfree]').click();
  });
  S.addEventListener('click', async e => {
    const t = e.target;
    const tb = t.closest('[data-tab]');
    if (tb) {
      await flush();
      tab = tb.dataset.tab;
      draw();
      return;
    }
    const ti = t.closest('[data-si]');
    if (ti) {
      const o = S.__L[+ti.dataset.si];
      if (o) show({k: o.k, t: o.t, s: o.s, img: o.img, cx: o.id && !o.b ? o.id : pubId(o.t), om: o.k === 'png' && omb});
      return;
    }
    const x = t.closest('[data-sx]');
    if (x) {
      hide(x.dataset.sx);
      return;
    }
    if (t.closest('[data-pz]')) {
      png({z: !(PN && PN.z)});
      return;
    }
    if (t.closest('[data-po]')) {
      png({om: true});
      return;
    }
    if (t.closest('[data-pv]')) {
      png({om: false, rv: Date.now()});
      return;
    }
    if (t.closest('[data-sfree]')) {
      const i = S.querySelector('.sft'),
        v = i.value.trim();
      if (!v) return;
      show({k: 'scena', t: v, s: '', img: '', cx: pubId(v)});
      i.value = '';
      return;
    }
    if (t.closest('[data-eimx]')) {
      setImg('');
      return;
    }
    if (t.closest('[data-en]')) {
      await flush();
      sel = 'new';
      dirty = false;
      draw();
      const i = S.querySelector('.fi [name=tit]');
      if (i) i.focus();
      return;
    }
    const es = t.closest('[data-es]');
    if (es) {
      await flush();
      sel = es.dataset.es;
      dirty = false;
      draw();
      return;
    }
    if (t.closest('[data-esave]')) {
      clearTimeout(tSave);
      const r = await save();
      if (r) {
        draw();
        const sv = S.querySelector('.fi .sv');
        if (sv) sv.textContent = 'salvato';
      }
      return;
    }
    if (t.closest('[data-eshow]')) {
      clearTimeout(tSave);
      const r = await save();
      if (r) {
        await showEnigma(r);
        draw();
      }
      return;
    }
    const dl = t.closest('[data-edel]');
    if (dl) {
      if (!dl.classList.contains('armed')) {
        dl.classList.add('armed');
        dl.textContent = 'Conferma';
        setTimeout(() => {
          dl.classList.remove('armed');
          dl.textContent = 'Elimina';
        }, 3500);
        return;
      }
      clearTimeout(tSave);
      F.deleteDoc(QK('enigmi', sel)).catch(() => {});
      delete LIB[sel];
      sel = null;
      dirty = false;
      draw();
      return;
    }
    if (!EN || !EN.on) return;
    const L = libOf();
    if (t.closest('[data-eh]')) {
      const ind = ((L && L.ind) || []).slice(0, EN.ind.length + 1);
      if (ind.length > EN.ind.length) en({ind});
      return;
    }
    if (t.closest('[data-et]')) {
      const l = left(EN) || 0;
      en(l > 0 ? {dur: EN.dur + 60} : {dur: Math.ceil((Date.now() - EN.t0) / 1000) + 60});
      return;
    }
    if (t.closest('[data-er]')) {
      const by = S.querySelector('[data-eby]');
      en({st: 'risolto', by: by ? by.value : '', ans: (L && L.ans) || EN.ans || ''});
      return;
    }
    if (t.closest('[data-ea]')) {
      en({st: 'svelato', ans: (L && L.ans) || ''});
      return;
    }
    const ok = t.closest('[data-eok]');
    if (ok) {
      const a = TEN.find(x => x.id === ok.dataset.eok);
      if (a) {
        F.setDoc(F.doc(db, 'tavoli', table, 'tentativi', a.id), {ok: true}, {merge: true}).catch(() => {});
        en({st: 'risolto', by: a.pg, ans: (L && L.ans) || a.x});
      }
      return;
    }
    if (t.closest('[data-ec]')) {
      const k = EN.k;
      en({on: false});
      wipe(k);
      F.setDoc(D('enigmaimg'), {k: '', img: '', at: Date.now()}).catch(() => {});
      return;
    }
  });
  listen();
}

/* ---------------- i telefoni dei giocatori ---------------- */
export async function giocatore({E, LS, code, ready}) {
  const x = await ready;
  if (!x) return;
  const {F, db} = x,
    D = n => F.doc(db, 'tavoli', code, 'stato', n),
    me = E.id;
  const css = document.createElement('style');
  css.textContent = /* css */ `
#scnc {
  position: fixed;
  inset: 0;
  z-index: 96;
  background: #050608;
  display: flex;
  align-items: flex-end;
  cursor: pointer;
  animation: scin 0.45s ease both;
}
#scnc .sx-i {
  position: absolute;
  inset: 0;
  background: var(--m-bg, #0b0d10) center/cover;
  animation: sczoom 4.2s ease-out both;
}
#scnc::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(5, 6, 8, 0.15) 30%, rgba(5, 6, 8, 0.92) 82%);
}
#scnc .sx-t {
  position: relative;
  z-index: 1;
  width: 100%;
  padding: 0 26px calc(env(safe-area-inset-bottom, 0px) + 64px);
  text-align: center;
}
#scnc .sx-t small {
  display: block;
  color: #cdbb86;
  font:
    600 14px/1.2 'Alegreya Sans',
    system-ui,
    sans-serif;
  letter-spacing: 0.08em;
  margin-bottom: 10px;
  animation: scup 0.7s 0.35s ease both;
}
#scnc .sx-t b {
  display: block;
  color: #f4ecd8;
  font:
    700 clamp(30px, 9vw, 46px)/1.08 'Alegreya SC',
    Georgia,
    serif;
  text-shadow: 0 2px 18px rgba(0, 0, 0, 0.8);
  animation: sctr 1.1s 0.2s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}
#scnc .sx-r {
  display: block;
  width: 120px;
  height: 1px;
  margin: 16px auto 0;
  background: linear-gradient(90deg, transparent, #e3c77a, transparent);
  animation: scup 0.8s 0.6s ease both;
}
#scnc.out {
  animation: scout 0.5s ease both;
}
@keyframes scin {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}
@keyframes scout {
  to {
    opacity: 0;
  }
}
@keyframes sczoom {
  from {
    transform: scale(1.12);
  }
  to {
    transform: scale(1.02);
  }
}
@keyframes sctr {
  from {
    opacity: 0;
    letter-spacing: 0.18em;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    letter-spacing: 0.01em;
    transform: none;
  }
}
@keyframes scup {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
#tv .tvi.npc i,
#tv .tvi.enx i {
  flex: none;
  width: 44px;
  height: 54px;
  border-radius: 7px;
  background: var(--m-s2, #1a2029) center 18% / cover;
  border: 1px solid var(--line);
  display: flex;
  align-items: center;
  justify-content: center;
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  font-style: normal;
  color: var(--accent);
}
#tv .tvi.npc.om i {
  filter: blur(2px) brightness(0.4);
}
#tv .tvi.enx i {
  background: linear-gradient(160deg, #efe2c4, #c9ad78);
  color: #3a2812;
  font-size: 26px;
}
/* l'indovinello sul telefono: una pergamena da leggere da vicino */
#enig {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(5, 6, 8, 0.72);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  animation: scin 0.25s ease both;
}
#enig .pg {
  width: 100%;
  max-width: 560px;
  max-height: 92vh;
  overflow: auto;
  background: radial-gradient(ellipse at 50% 30%, #f3e8cf, #e2cfa6 70%, #c9ad78);
  color: #2b1d0e;
  border-radius: 18px 18px 0 0;
  padding: 22px 22px calc(env(safe-area-inset-bottom, 0px) + 18px);
  box-shadow: 0 -10px 40px rgba(0, 0, 0, 0.6);
}
#enig .hd {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
}
#enig h3 {
  margin: 0;
  font:
    700 26px/1.1 'Alegreya SC',
    Georgia,
    serif;
}
#enig .src {
  margin: 4px 0 0;
  font-style: italic;
  font-size: 15px;
  color: #6b5230;
}
#enig .im {
  display: block;
  width: 100%;
  max-height: 44vh;
  object-fit: contain;
  margin: 14px 0 0;
  border-radius: 10px;
  cursor: zoom-in;
}
#enig .x {
  margin: 16px 0 0;
  font:
    500 19px/1.55 'Alegreya',
    'Alegreya Sans',
    Georgia,
    serif;
  white-space: pre-line;
}
#enig .cl {
  background: none;
  border: 0;
  font-size: 24px;
  line-height: 1;
  color: #6b5230;
  padding: 2px 4px;
  cursor: pointer;
}
#enig .hi {
  margin: 14px 0 0;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(107, 82, 48, 0.12);
  font-size: 15.5px;
}
#enig .hi b {
  color: #7a4f12;
}
#enig .tm {
  margin-top: 12px;
  font-size: 14px;
  color: #6b5230;
  font-weight: 700;
}
#enig .tr {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}
#enig .tr span {
  font-size: 14px;
  padding: 3px 8px;
  border-radius: 7px;
  background: rgba(0, 0, 0, 0.08);
}
#enig .tr s {
  color: #7c6a52;
}
#enig form {
  display: flex;
  gap: 8px;
  margin-top: 16px;
}
#enig input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 17px;
  color: #2b1d0e;
  background: rgba(var(--m-lr, 255, 255, 255), 0.55);
  border: 1px solid #a88a58;
  border-radius: 10px;
  padding: 11px 12px;
}
#enig input:focus {
  outline: 2px solid #7a4f12;
}
#enig form button,
#enig .go {
  font:
    700 17px 'Alegreya Sans',
    sans-serif;
  border: 0;
  border-radius: 10px;
  padding: 11px 18px;
  background: #3a2812;
  color: #f3e8cf;
  cursor: pointer;
}
#enig .fb {
  margin: 10px 0 0;
  font-weight: 700;
  font-size: 16px;
  min-height: 22px;
}
#enig .fb.no {
  color: #9b2c1f;
}
#enig .fb.si {
  color: #2f6b2a;
}
#enig .ans {
  margin-top: 16px;
  padding: 14px;
  border-radius: 12px;
  background: rgba(122, 79, 18, 0.14);
  text-align: center;
}
#enig .ans small {
  display: block;
  font-size: 14px;
  color: #6b5230;
}
#enig .ans b {
  display: block;
  font:
    700 28px 'Alegreya SC',
    Georgia,
    serif;
  color: #5a3608;
  margin-top: 4px;
}
#enig.shake .pg {
  animation: sh 0.45s;
}
@keyframes sh {
  20% {
    transform: translateX(-10px);
  }
  40% {
    transform: translateX(8px);
  }
  60% {
    transform: translateX(-5px);
  }
  80% {
    transform: translateX(3px);
  }
}
@media (prefers-reduced-motion: reduce) {
  #scnc,
  #scnc *,
  #enig,
  #enig * {
    animation: none !important;
  }
}
`;
  document.head.appendChild(css);
  let PN = null,
    EN = null,
    ENI = null,
    TEN = [],
    last = 0,
    openE = false,
    fb = '';
  const card = o => {
    const old = document.getElementById('scnc');
    if (old) old.remove();
    const c = document.createElement('div');
    c.id = 'scnc';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', `Nuova scena: ${o.t}`);
    c.innerHTML =
      '<div class="sx-i"></div><div class="sx-t">' +
      (o.s ? `<small>${esc(o.s)}</small>` : '') +
      `<b>${esc(o.t)}</b><i class="sx-r"></i></div>`;
    if (o.img) c.querySelector('.sx-i').style.backgroundImage = `url("${leggera(o.img).replace(/"/g, '%22')}")`;
    const close = () => {
      if (!c.isConnected) return;
      c.classList.add('out');
      setTimeout(() => c.remove(), 480);
    };
    c.addEventListener('click', close);
    document.body.appendChild(c);
    setTimeout(close, 3800);
    try {
      navigator.vibrate && navigator.vibrate(30);
    } catch (e) {}
  };
  const redraw = () => {
    if (window.__tvDraw) window.__tvDraw();
  };
  F.onSnapshot(
    D('scena'),
    d => {
      const o = d.exists() ? d.data() : null;
      if (!o || !o.t || !o.at || Date.now() - o.at > 10 * 60e3) return;
      const k = `eco-scn-${code}`;
      if (LS.g(k) === String(o.at)) return;
      LS.s(k, String(o.at));
      card(o);
    },
    () => {}
  );
  F.onSnapshot(
    D('png'),
    d => {
      PN = d.exists() ? d.data() : null;
      redraw();
    },
    () => {}
  );
  F.onSnapshot(
    D('enigma'),
    d => {
      const o = d.exists() ? d.data() : null,
        nuovo = o && o.on && (!EN || EN.k !== o.k),
        vinto = o && o.on && EN && EN.k === o.k && EN.st === 'aperto' && o.st === 'risolto';
      EN = o;
      if (nuovo) {
        fb = '';
        try {
          navigator.vibrate && navigator.vibrate([40, 60, 40]);
        } catch (e) {}
      }
      if (vinto && o.by !== me) {
        try {
          navigator.vibrate && navigator.vibrate([30, 40, 30, 40, 160]);
        } catch (e) {}
      }
      if (!o || !o.on) openE = false;
      redraw();
      paint();
    },
    () => {}
  );
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'tentativi'),
    s => {
      TEN = s.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => a.at - b.at);
      paint();
    },
    () => {}
  );
  F.onSnapshot(
    D('enigmaimg'),
    d => {
      ENI = d.exists() ? d.data() : null;
      paint();
    },
    () => {}
  );
  setInterval(() => {
    if (openE && EN && EN.dur) paint(true);
  }, 1000);
  const pgN = id => {
    const p = (window.ECO_PG || window.PG || []).find(x => x.id === id);
    return p ? p.short || p.name : id || '?';
  };
  // nella striscia sotto l'intestazione: il volto in scena e l'indovinello aperto
  window.__tvExtra = () => {
    let h = '';
    if (EN && EN.on)
      h +=
        `<div class="tvi soft enx"><i>?</i><div class="tx"><b>${esc(EN.tit || 'Un indovinello')}</b><small>` +
        (EN.st === 'risolto'
          ? 'risolto' + (EN.by ? ` da ${esc(pgN(EN.by))}` : '')
          : EN.st === 'svelato'
            ? 'ecco la risposta'
            : 'indovinello' + (EN.ind && EN.ind.length ? ` · ${EN.ind.length}` + (EN.ind.length === 1 ? ' indizio' : ' indizi') : '')) +
        '</small></div><button data-a="enl">Leggi</button></div>';
    if (PN && PN.on && PN.t && Date.now() - (PN.at || 0) < 3 * 3600e3 && LS.g(`eco-npcx-${code}`) !== String(PN.at)) {
      const om = !!PN.om;
      h +=
        '<div class="tvi soft npc' +
        (om ? ' om' : '') +
        '"><i' +
        (PN.img ? ` style="background-image:url('${String(PN.img).replace(/'/g, '%27')}')"` : '') +
        '>' +
        (PN.img ? '' : om ? '?' : esc(String(PN.t).trim().charAt(0))) +
        '</i><div class="tx"><b>' +
        (om ? '???' : esc(PN.t)) +
        '</b><small>' +
        (om ? 'qualcuno è nell’ombra' : (PN.s ? `${esc(PN.s)} · ` : '') + 'in scena') +
        '</small></div>' +
        (!om && (PN.cx || PN.img) ? '<button data-a="npcv">Guarda</button>' : '') +
        '<button class="gh" data-a="npcx" aria-label="Nascondi">✕</button></div>';
    }
    return h;
  };
  E.ACT.npcx = () => {
    if (PN) LS.s(`eco-npcx-${code}`, String(PN.at));
    redraw();
  };
  E.ACT.npcv = () => {
    if (!PN || PN.om) return;
    if (PN.cx && E.ACT.diario) E.ACT.diario(`e:${PN.cx}`);
    else if (PN.img && window.__ecoMsgs) window.__ecoMsgs.view(PN.img);
  };
  E.ACT.enl = () => {
    openE = true;
    fb = '';
    paint();
  };
  function paint(tick) {
    let o = document.getElementById('enig');
    if (!openE || !EN || !EN.on) {
      if (o) o.remove();
      return;
    }
    const done = EN.st === 'risolto' || EN.st === 'svelato',
      l = left(EN),
      late = l === 0,
      T = TEN.filter(t => t.e === EN.k),
      canTry = EN.tel && !done && !late && me;
    if (tick && o) {
      const tm = o.querySelector('.tm');
      if (tm) tm.textContent = l > 0 ? `Tempo: ${mmss(l)}` : 'Il tempo è scaduto';
      return;
    }
    const keep = o && o.querySelector('input'),
      val = keep ? keep.value : '',
      foc = keep && document.activeElement === keep;
    if (!o) {
      o = document.createElement('div');
      o.id = 'enig';
      o.setAttribute('role', 'dialog');
      o.setAttribute('aria-label', 'Indovinello');
      document.body.appendChild(o);
      o.addEventListener('click', e => {
        if (e.target.closest('.im')) {
          if (window.__ecoMsgs) window.__ecoMsgs.view(e.target.closest('.im').src);
          return;
        }
        if (e.target === o || e.target.closest('.cl')) {
          openE = false;
          o.remove();
        }
      });
      o.addEventListener('submit', e => {
        e.preventDefault();
        try_(o.querySelector('input').value);
      });
    }
    o.innerHTML =
      `<div class="pg"><div class="hd"><div><h3>${esc(EN.tit || 'Indovinello')}</h3>` +
      (EN.src ? `<p class="src">${esc(EN.src)}</p>` : '') +
      '</div><button class="cl" type="button" aria-label="Chiudi">✕</button></div>' +
      (ENI && ENI.k === EN.k && ENI.img ? `<img class="im" alt="L’immagine dell’indovinello" src="${ENI.img}">` : '') +
      `<p class="x">${esc(EN.x)}</p>` +
      (EN.ind || []).map((h, i) => `<p class="hi"><b>Indizio ${i + 1}.</b> ${esc(h)}</p>`).join('') +
      (EN.dur && !done ? '<p class="tm">' + (l > 0 ? `Tempo: ${mmss(l)}` : 'Il tempo è scaduto') + '</p>' : '') +
      (T.length
        ? '<div class="tr">' +
          T.slice(-10)
            .map(t => `<span>${esc(pgN(t.pg))}: ` + (t.ok ? `${esc(t.x)} ✓` : `<s>${esc(t.x)}</s>`) + '</span>')
            .join('') +
          '</div>'
        : '') +
      (done
        ? '<div class="ans"><small>' +
          (EN.st === 'risolto' ? 'Risolto' + (EN.by ? ` da ${esc(pgN(EN.by))}` : '') : 'La risposta') +
          `</small><b>${esc(EN.ans || '')}</b></div>`
        : canTry
          ? '<form><input aria-label="La vostra risposta" placeholder="La vostra risposta" autocomplete="off" enterkeyhint="send"><button>Prova</button></form><p class="fb' +
            (fb === 'no' ? ' no' : fb === 'si' ? ' si' : '') +
            '">' +
            (fb === 'no' ? 'Non è questa.' : fb === 'si' ? 'Esatto!' : '') +
            '</p>'
          : !done && !EN.tel
            ? '<p class="tm">Si risponde a voce, al tavolo.</p>'
            : '') +
      '</div>';
    const i = o.querySelector('input');
    if (i) {
      i.value = val;
      if (foc) i.focus();
    }
  }
  async function try_(v) {
    v = String(v || '').trim();
    if (!v || !EN || !EN.on || Date.now() - last < 2500) return;
    last = Date.now();
    const k = EN.k;
    let ok = false;
    try {
      ok = (EN.hs || []).includes(await impronta(k, v));
    } catch (e) {}
    F.setDoc(F.doc(db, 'tavoli', code, 'tentativi', `${k.slice(-8)}-${me}-${Date.now().toString(36)}`), {
      e: k,
      pg: me,
      x: v.slice(0, 80),
      ok,
      at: Date.now()
    }).catch(() => {});
    if (ok) {
      fb = 'si';
      F.setDoc(D('enigma'), {st: 'risolto', by: me, ans: v.slice(0, 80), at: Date.now()}, {merge: true}).catch(() => {});
      try {
        navigator.vibrate && navigator.vibrate([30, 40, 30, 40, 160]);
      } catch (e) {}
    } else {
      fb = 'no';
      const o = document.getElementById('enig');
      if (o) {
        o.classList.remove('shake');
        void o.offsetWidth;
        o.classList.add('shake');
      }
      try {
        navigator.vibrate && navigator.vibrate(120);
      } catch (e) {}
      const i = o && o.querySelector('input');
      if (i) i.value = '';
    }
    paint();
  }
  redraw();
}
