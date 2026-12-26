// il campo di battaglia, dalla parte del master: sceglierlo o farlo descrivere allo Scriba, ritoccarlo, mostrarlo, muovere i nemici.
// Tutto sta nel quaderno (quaderni/{k}/meta/campo: anche porte segrete e nemici nascosti); ai giocatori arriva solo quello che possono vedere.
// stato/campo, stato/mosse e stato/visto sono pubblici; stato/gesti porta i colpi dei nemici a tablet e telefoni; stato/aree le aree degli incantesimi.
import {esc} from './attrezzi.js';
import {alCoperto, Campo, FONDI, COSE, GRUPPI, ORE, METEO, taglia, inBit, daBit, metri, distanza} from './campo.js';
import {costruisci, daDisegno, LUOGHI, MISURE, DA_SCONTRO, LEGENDA, pianta} from './luoghi.js';
import {posti, tintaDa} from './posti.js';
import {arena, aPezzi} from './arena.js';
import {
  griglia,
  ritaglio,
  daLarghezza,
  allinea,
  misura,
  pareti,
  eVtt,
  leggiVtt,
  paretiVtt,
  campoDa,
  ingressi,
  comprimi,
  pezzi,
  anteprima
} from './importa.js';
import {gi} from './icone.js';
import {leggiFile, ricevi} from './forma.js';
const {floor, min, max, round, random} = Math;
const CSS = /* css */ `
#campo {
  position: relative;
  margin: 0 30px 20px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-cornice.webp) 114/30px round;
  height: calc(100vh - var(--testa, 80px) - 128px);
  min-height: 360px;
}
#campo[hidden] {
  display: none;
}
#campo .arena {
  position: absolute;
  inset: 7px;
  border-radius: 3px;
}
#campo .cst {
  position: absolute;
  left: 18px;
  top: 16px;
  z-index: 3;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100% - 100px);
  pointer-events: none;
}
#campo .cst b {
  font:
    700 19px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
  text-shadow:
    0 1px 5px #000,
    0 0 12px #000;
}
#campo .cst span {
  font-size: 14px;
  padding: 4px 10px;
  border-radius: 9px;
  background: rgba(12, 10, 14, 0.8);
  color: var(--muted);
}
#campo .cst span.vis {
  color: #a5e0b0;
}
#campo .cst span.nov {
  color: #f2c58c;
}
#campo .cfb {
  display: none;
}
#campo.fin {
  position: fixed;
  z-index: 26;
  margin: 0;
  right: 14px;
  bottom: 14px;
  width: min(58vw, 1000px, calc(100vw - var(--sx, 104px) - 28px));
  height: min(62vh, 700px);
  background: #0b0a0f;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.8);
}
#campo.fin.gr {
  left: calc(var(--sx, 104px) + 12px);
  top: calc(var(--testa, 80px) + 10px);
  width: auto;
  height: auto;
}
#campo.fin .cfb {
  position: absolute;
  right: 14px;
  top: 12px;
  z-index: 5;
  display: flex;
  gap: 6px;
}
#campo .cfb button {
  width: 44px;
  height: 44px;
  border: 0;
  border-radius: 8px;
  background: rgba(12, 10, 14, 0.82);
  color: var(--gold-hi);
  font-size: 18px;
  cursor: pointer;
}
#campo .cfb button svg {
  width: 20px;
  height: 20px;
  vertical-align: middle;
}
#campo .cfb button:hover {
  background: rgba(60, 48, 24, 0.92);
}
#campo .cfb button:focus-visible {
  outline: 2px solid var(--gold);
}
@media (max-width: 1100px) {
  #campo {
    margin: 0 0 16px;
  }
}
@media (max-width: 760px) {
  #campo.fin,
  #campo.fin.gr {
    left: 0;
    right: 0;
    top: auto;
    bottom: 68px;
    width: auto;
    height: 62vh;
  }
}
@media (max-width: 760px) {
  #campo {
    height: 62vh;
  }
}
#cam {
  position: relative;
}
#cam[hidden] {
  display: none;
}
#cam h3 {
  margin: 0;
  padding: 12px 60px 6px 0;
  font:
    700 25px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
#cam h4 {
  margin: 17px 0 7px;
  font:
    700 16.5px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
#cam .mgl {
  margin: 0 0 4px;
}
#cam .ck svg {
  width: 17px;
  height: 17px;
  vertical-align: -3px;
  margin-right: 5px;
}
#cam .riga {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 10px 0;
}
#cam .pia {
  position: relative;
  border-radius: 7px;
  overflow: hidden;
  background: #0b0a0f;
  border: 1px solid rgba(227, 199, 122, 0.25);
  margin-top: 10px;
}
#cam .pia canvas {
  display: block;
  width: 100%;
  max-height: 300px;
  object-fit: contain;
}
#cam .cpr {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
  margin-top: 8px;
}
.cpc {
  position: relative;
  border-radius: 7px;
  overflow: hidden;
  background: rgba(17, 14, 22, 0.7);
  border: 1px solid rgba(var(--m-lr), 0.14);
}
.cpc > button:first-child {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
}
.cpc canvas {
  display: block;
  width: 100%;
  height: 92px;
  object-fit: cover;
}
.cpc b {
  display: block;
  padding: 7px 34px 0 9px;
  font-size: 15px;
  line-height: 1.15;
}
.cpc small {
  display: block;
  padding: 0 9px 8px;
  color: var(--muted);
  font-size: 13px;
}
.cpc > button:first-child:hover {
  filter: brightness(1.2);
}
.cpc .cx {
  position: absolute;
  right: 2px;
  bottom: 3px;
  width: 34px;
  height: 34px;
  border: 0;
  background: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 14px;
}
.cpc .cx.armed {
  width: auto;
  padding: 0 9px;
  color: #ffb0a2;
  background: rgba(40, 12, 12, 0.9);
  border-radius: 6px;
}
#cam .imf {
  display: flex;
  gap: 13px;
  align-items: flex-start;
  margin-top: 4px;
}
#cam .imf img {
  width: 132px;
  max-height: 150px;
  object-fit: cover;
  border-radius: 7px;
  flex: none;
}
#cam input[type='number'] {
  width: 70px;
  font: inherit;
  font-size: 16px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid;
  border-radius: 7px;
  padding: 7px 8px;
}
#cam textarea {
  width: 100%;
  font: inherit;
  font-size: 16px;
  line-height: 1.4;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid;
  border-radius: 8px;
  padding: 10px 12px;
  resize: vertical;
}
#cam .nt {
  font-size: 14.5px;
  line-height: 1.45;
  color: var(--muted);
  margin: 7px 0 0;
}
#cam .nt.bad {
  color: #f0a99f;
}
#cam .nt.wait::after {
  content: '';
  display: inline-block;
  width: 11px;
  height: 11px;
  margin-left: 8px;
  border: 2px solid var(--gold);
  border-right-color: transparent;
  border-radius: 50%;
  animation: cgi 0.8s linear infinite;
  vertical-align: -1px;
}
@keyframes cgi {
  to {
    transform: rotate(1turn);
  }
}
#cam .int {
  display: flex;
  align-items: flex-start;
  gap: 11px;
  width: 100%;
  padding: 10px 2px;
  border: 0;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
  background: none;
  color: var(--ink);
  font: inherit;
  text-align: left;
  cursor: pointer;
}
#cam .int i {
  flex: none;
  position: relative;
  width: 42px;
  height: 24px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.5);
  border: 1px solid rgba(var(--m-lr), 0.25);
  margin-top: 1px;
  transition: background 0.15s;
}
#cam .int i::after {
  content: '';
  position: absolute;
  left: 2px;
  top: 2px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--muted);
  transition:
    transform 0.15s,
    background 0.15s;
}
#cam .int[aria-pressed='true'] i {
  background: rgba(227, 199, 122, 0.35);
  border-color: var(--gold);
}
#cam .int[aria-pressed='true'] i::after {
  transform: translateX(18px);
  background: var(--gold-hi);
}
#cam .int b {
  display: block;
  font-weight: 700;
  font-size: 16px;
}
#cam .int small {
  display: block;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.35;
}
#cam .int:focus-visible {
  outline: 2px solid var(--gold);
}
#cam .imp canvas {
  display: block;
  width: 100%;
  max-height: min(56vh, 560px);
  object-fit: contain;
  border-radius: 7px;
  background: #0b0a0f;
  border: 1px solid rgba(227, 199, 122, 0.25);
  cursor: grab;
  touch-action: none;
}
#cam .imp canvas:active {
  cursor: grabbing;
}
#cam .imp .riga {
  gap: 10px 16px;
}
#cam .imp label {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 16px;
}
#cam .imp input[type='text'] {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 16px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid;
  border-radius: 7px;
  padding: 8px 10px;
}
#cam .imp input[type='range'] {
  flex: 1;
  min-width: 120px;
  accent-color: #e3c77a;
  height: 30px;
}
#cam .imp .lg {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 16px;
  margin: 7px 0 0;
  font-size: 14px;
  color: var(--muted);
}
#cam .imp .lg i {
  display: inline-block;
  width: 15px;
  height: 5px;
  border-radius: 2px;
  margin-right: 6px;
  vertical-align: 3px;
}
#cam .pal {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 8px 0;
}
#cam .pal .ck i {
  display: inline-block;
  width: 14px;
  height: 14px;
  border-radius: 3px;
  margin-right: 6px;
  vertical-align: -2px;
  box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2);
}
body #cam .csal {
  position: sticky;
  top: 0;
  z-index: 2;
}
`;
const PIU =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
const TINF = {
  c: '#6f675a',
  l: '#8a8272',
  a: '#7d5633',
  p: '#8b8172',
  t: '#6b5136',
  e: '#4b5a2a',
  f: '#45372a',
  g: '#9b8d72',
  r: '#6f6a62',
  k: '#5e5c60',
  m: '#c9bda8',
  b: '#4c8a92',
  w: '#24545f',
  v: '#050508',
  '#': '#2a2826',
  H: '#4a3a2c',
  C: '#a14f34',
  X: '#141217'
};
export function master({F, db, table, PG, getKey, onKey, root}) {
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    rid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-3);
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const T = document.createElement('section');
  T.id = 'campo';
  T.hidden = true;
  T.setAttribute('aria-label', 'Il campo di battaglia');
  T.innerHTML = `<div class="cst"></div><div class="cfb"><button type="button" data-f="gr" title="Più grande o più piccolo" aria-label="Più grande o più piccolo">${PIU}</button><button type="button" data-f="x" title="Chiudi la finestra" aria-label="Chiudi la finestra: il campo resta com’è">✕</button></div><div class="abox"></div>`;
  const casa = root || document.getElementById('p-tavolo');
  casa.prepend(T);
  const S = document.createElement('section');
  S.id = 'cam';
  S.hidden = true;
  let PV = null,
    C = null,
    A = null,
    stato = null,
    pg = {},
    NEM = {},
    SAL = [],
    visti = null,
    noti = null,
    notiK = 0,
    err = ''; // PV: il campo del quaderno {id,b,pub,neb,lib,n:{id:{x,y,s,h}},at}
  let sc = {tipo: 'taverna', mis: 'm', ora: '', meteo: '', c: null},
    testo = '',
    FI = null,
    lavora = false,
    nota = '',
    mod = false,
    att = 'muro',
    fondo = 'l',
    cosa = 'barile',
    grp = 'merci',
    giro = 0,
    passi = [],
    vedi = false,
    arm = '';
  // ---- il quaderno: con la parola del master sta nel tavolo, senza sta su questo computer
  const LK = `eco-campo-${table}`,
    LS = (k, v) => {
      try {
        if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null');
        if (v === null) localStorage.removeItem(k);
        else localStorage.setItem(k, JSON.stringify(v));
      } catch (e) {}
      return null;
    };
  const rif = n => {
    const k = getKey();
    return k ? D('quaderni', k, 'meta', n) : null;
  };
  let un = [],
    tS = 0,
    mio = 0;
  function keyed() {
    un.forEach(f => f());
    un = [];
    const r = rif('campo');
    if (!r) {
      prendi(LS(LK));
      SAL = LS('eco-campi') || [];
      pannello();
      return;
    }
    un.push(
      F.onSnapshot(
        r,
        d => {
          const o = d.exists() ? d.data() : null;
          if (o && mio && o.at && o.at < mio) return;
          if (o && PV && o.id === PV.id && o.at === PV.at) return;
          if (!o && !PV) {
            const l = LS(LK);
            if (l && l.b) {
              prendi(l);
              tieni();
              LS(LK, null);
              return;
            }
          }
          prendi(o);
        },
        () => {}
      ),
      F.onSnapshot(
        D('quaderni', getKey(), 'meta', 'campi'),
        d => {
          const x = (d.exists() && d.data().l) || [],
            l = LS('eco-campi') || [];
          SAL = x.concat(l.filter(a => !x.some(b => b.id === a.id)));
          pannello();
        },
        () => {}
      )
    );
  }
  function tieni() {
    if (!PV) return;
    PV.at = mio = Date.now();
    clearTimeout(tS);
    const v = JSON.parse(JSON.stringify(PV)),
      r = rif('campo');
    tS = setTimeout(() => {
      if (r) F.setDoc(r, v).catch(() => {});
      else LS(LK, v);
    }, 260);
  }
  function tieniSal() {
    const r = rif('campi');
    if (r) F.setDoc(r, {l: SAL}).catch(() => {});
    else LS('eco-campi', SAL);
  }
  // un'immagine stesa per terra sta nel quaderno a parte (ci-…); ai giocatori ne arriva una copia quando il campo si mostra
  const IMM = {};
  const sfondo = k => {
    if (IMM[k]) return Promise.resolve(IMM[k]);
    const r = rif(`ci-${k}`);
    if (!r) return Promise.resolve((IMM[k] = LS(`eco-ci-${k}`) || ''));
    return aPezzi(i => F.getDoc(i ? rif(`ci-${k}-${i}`) : r)).then(u => (IMM[k] = u));
  };
  function tieniImm(k, u) {
    IMM[k] = u;
    const r = rif(`ci-${k}`);
    if (r) {
      const L = pezzi(u);
      return Promise.all(L.map((p, i) => F.setDoc(i ? rif(`ci-${k}-${i}`) : r, {img: p, n: L.length, at: Date.now()}))).catch(() => {});
    }
    LS(`eco-ci-${k}`, u);
  }
  // le immagini che nessun campo usa più si tolgono
  function pulisciImm(k) {
    if (!k || (PV && PV.img === k) || SAL.some(s => s.img === k)) return;
    delete IMM[k];
    const r = rif(`ci-${k}`);
    if (r) for (let i = 0; i < 4; i++) F.deleteDoc(i ? rif(`ci-${k}-${i}`) : r).catch(() => {});
    else LS(`eco-ci-${k}`, null);
  }
  // l'immagine scelta: quella intera per riconoscere griglia e muri, una piccola per lo Scriba
  const imm = async f => {
    const b = await createImageBitmap(f),
      k = Math.min(1, 5000 / max(b.width, b.height)),
      c = document.createElement('canvas');
    c.width = round(b.width * k);
    c.height = round(b.height * k);
    c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
    return c;
  };
  const imposta = () => dati.imposta({on: 1, id: PV.id, b: PV.b, neb: PV.neb, lib: PV.lib, img: PV.img || '', fuori: PV.fuori || []});
  function prendi(o) {
    const nuovo = !PV || !o || PV.id !== o.id;
    PV = o && o.b ? o : null;
    if (!PV) {
      C = null;
      dati.imposta(null);
      chiudiT();
      pannello();
      return;
    }
    if (!PV.n) PV.n = {};
    if (nuovo) {
      noti = null;
      visti = null;
      passi = [];
      if (PV.pub)
        F.getDoc(D('stato', 'visto'))
          .then(d => {
            const v = d.exists() && d.data();
            if (v && PV && v.id === PV.id && C) {
              noti = daBit(v.v, C.w * C.h);
              nemici();
            }
          })
          .catch(() => {});
    }
    imposta();
    C = dati.campo();
    apriT();
    sistemaNemici();
    pannello();
  }
  /* ---- le posizioni */
  const dati = posti({
    F,
    D,
    PG,
    privato: true,
    scontro: () => stato,
    schede: () => pg,
    cambia: k => {
      if (!PV) return;
      C = dati.campo();
      if (k === 'porte' && C) {
        // un giocatore ha aperto una porta: entra nella mappa
        const b = C.testo();
        if (b !== PV.b) {
          PV.b = b;
          tieni();
          pubblica();
          dati.scrivi({po: {}});
        }
      }
      if (A) A.aggiorna(k);
      if (k !== 'campo') nemici();
    }
  });
  const nomeDi = id => {
      const e = ((stato && stato.order) || []).find(x => x.id === id);
      return e ? e.n : null;
    },
    ord = () => ((stato && stato.order) || []).filter(e => !e.id.startsWith('pg:'));
  // chi entra nello scontro trova posto da solo; chi ne esce sparisce
  function sistemaNemici() {
    if (!PV || !C) return;
    const O = ord();
    let ch = false;
    for (const id in PV.n)
      if (!O.some(e => e.id === id)) {
        delete PV.n[id];
        ch = true;
      }
    const occ = (x, y) =>
      Object.values(PV.n).some(n => x >= n.x && y >= n.y && x < n.x + n.s && y < n.y + n.s) ||
      PG.some(p => {
        const q = dati.dove(`pg:${p.id}`);
        return q && q.x === x && q.y === y;
      });
    O.forEach((e, i) => {
      if (PV.n[e.id]) return;
      const b = blocco(e.id),
        s = b ? taglia(b.i) : 1,
        al = e.id.startsWith('al:'),
        L = al ? C.ig : C.in,
        p = L[(al ? PG.length + i : i) % max(1, L.length)] || [floor(C.w / 2), floor(C.h / 2)],
        q = C.vicina(p[0], p[1], occ, s) || C.vicina(p[0], p[1], occ, 1);
      if (q) {
        PV.n[e.id] = {x: q[0], y: q[1], s, h: 0};
        ch = true;
      }
    });
    if (ch) tieni();
    nemici();
    if (A) A.aggiorna('mosse');
  }
  const blocco = id => {
    const n = NEM[id.slice(3)];
    if (!n || !n.b) return null;
    if (n.__b === undefined || n.__k !== n.b) {
      n.__k = n.b;
      try {
        n.__b = JSON.parse(n.b);
      } catch (e) {
        n.__b = null;
      }
    }
    return n.__b;
  };
  // quello che il gruppo vede adesso: decide quali nemici arrivano ai giocatori e quali caselle restano svelate
  const inCampo = () => PG.filter(p => !(PV.fuori || []).includes(p.id)),
    occhi = () =>
      inCampo()
        .map(p => {
          const q = dati.dove(`pg:${p.id}`),
            s = pg[p.id] && pg[p.id].sum;
          return q && {x: q.x, y: q.y, s: s && s.dv ? s.dv / 1.5 : 1.5};
        })
        .filter(Boolean)
        .concat(
          Object.entries(PV.n)
            .filter(([id]) => id.startsWith('al:'))
            .map(([, n]) => ({x: n.x, y: n.y, s: 1.5}))
        );
  const lumi = () =>
    inCampo()
      .filter(p => dati.luce(p.id))
      .map(p => {
        const q = dati.dove(`pg:${p.id}`);
        return {x: q.x + 0.5, y: q.y + 0.5, r: 4, c: [1, 0.66, 0.34]};
      });
  const inVista = (id, n) =>
    n.h === 1
      ? false
      : n.h === 2
        ? true
        : !(stato && stato.on)
          ? false
          : !PV.neb || id.startsWith('al:')
            ? true
            : !!visti && [...Array(n.s * n.s).keys()].some(i => visti[(n.y + floor(i / n.s)) * C.w + n.x + (i % n.s)]);
  let tN = 0,
    eraN = '',
    tV = 0,
    vK = '';
  function nemici() {
    clearTimeout(tN);
    tN = setTimeout(() => {
      if (!PV || !C) return;
      const oc = occhi(),
        k = JSON.stringify([oc, lumi(), C.ver, C.ora, PV.neb, PV.id]);
      if (k !== vK) {
        vK = k;
        visti = PV.neb ? C.visti(oc, lumi()) : null;
        if (visti) {
          let ch = !noti || noti.length !== visti.length;
          if (ch) noti = new Uint8Array(visti.length);
          visti.forEach((v, i) => {
            if (v && !noti[i]) {
              noti[i] = 1;
              ch = true;
            }
          });
          if (ch) {
            notiK++;
            if (PV.pub) {
              clearTimeout(tV);
              tV = setTimeout(() => {
                if (PV && noti) F.setDoc(D('stato', 'visto'), {id: PV.id, v: inBit(noti), at: Date.now()}).catch(() => {});
              }, 500);
            }
            if (A && vedi) A.noti(noti, PV.id, notiK);
          }
        }
      }
      const L = Object.entries(PV.n)
          .filter(([id, n]) => inVista(id, n))
          .map(([id, n]) => [id, n.x, n.y, n.s, nomeDi(id) || '?']),
        t = JSON.stringify(L);
      if (PV.pub && t !== eraN) {
        eraN = t;
        dati.scrivi({n: t});
      }
      if (A) {
        A.aggiorna('mosse');
      }
      stat();
    }, 50);
  }
  // i miei nemici, anche quelli che il gruppo non vede: senza, chi sta nascosto non si potrebbe spostare
  dati.miei = () => Object.entries(PV ? PV.n : {}).map(([id, n]) => [id, n.x, n.y, n.s]);
  const listaN = () =>
    Object.entries(PV ? PV.n : {})
      .map(([id, n]) => {
        const q = NEM[id.slice(3)];
        return [id, n.x, n.y, n.s, nomeDi(id) || '?', inVista(id, n) ? 0 : 1, q && q.hpM ? max(0, q.hp) / q.hpM : 1];
      })
      .filter(e => !vedi || !e[5]);
  /* ---- mostrare: la mappa pubblica non dice dove sono le porte segrete */
  const pub = () => {
    const c = Campo.da(PV.b);
    c.N = c.N.map(k => (k === 'S' ? c.muro : k));
    c.O = c.O.map(k => (k === 'S' ? c.muro : k));
    return c.testo();
  };
  function pubblica() {
    if (!PV || !PV.pub) return Promise.resolve();
    const o = {
      on: 1,
      id: PV.id,
      b: pub(),
      neb: PV.neb ? 1 : 0,
      lib: PV.lib ? 1 : 0,
      img: PV.img || '',
      fuori: PV.fuori || [],
      at: Date.now()
    };
    if (o.b.length > 900000) {
      err = 'Il campo è troppo grande.';
      return Promise.resolve();
    }
    return F.setDoc(D('stato', 'campo'), o).catch(() => {
      err = 'Non è arrivato: riprova.';
      pannello();
    });
  }
  function mostra() {
    if (!PV) return;
    if (PV.img && mostra.img !== PV.img) {
      const k = PV.img;
      mostra.img = k;
      sfondo(k)
        .then(async u => {
          if (!u) return;
          const L = pezzi(u);
          for (let i = L.length - 1; i >= 0; i--)
            await F.setDoc(D('stato', 'campoimg' + (i ? `-${i}` : '')), {id: k, img: L[i], n: L.length});
        })
        .catch(() => {
          mostra.img = '';
        })
        .then(() => {
          if (PV && PV.img === k) mostra();
        });
      return;
    }
    PV.pub = 1;
    tieni();
    eraN = '';
    F.setDoc(D('stato', 'mosse'), {id: PV.id, p: (dati.mosse().id === PV.id && dati.mosse().p) || {}, n: '[]', po: {}}).catch(() => {});
    F.setDoc(D('stato', 'visto'), {id: PV.id, v: noti ? inBit(noti) : '', at: Date.now()}).catch(() => {});
    F.setDoc(D('stato', 'aree'), {}).catch(() => {});
    pubblica();
    nemici();
    pannello();
  }
  function togli() {
    if (PV) {
      PV.pub = 0;
      tieni();
    }
    F.setDoc(D('stato', 'campo'), {on: 0, at: Date.now()}).catch(() => {});
    pannello();
  }
  function chiudi() {
    togli();
    const im = PV && PV.img;
    PV = null;
    pulisciImm(im);
    C = null;
    const r = rif('campo');
    clearTimeout(tS);
    if (r) F.deleteDoc(r).catch(() => {});
    LS(LK, null);
    dati.imposta(null);
    chiudiT();
    mod = false;
    pannello();
  }
  function apri(c, nome, img) {
    const era = PV && PV.pub,
      im0 = PV && PV.img;
    if (era) togli();
    mio = 0;
    const id = rid();
    F.setDoc(D('stato', 'mosse'), {id, p: {}, n: '[]', po: {}}).catch(() => {});
    if (nome) c.nome = nome;
    mod = false;
    vedi = false;
    const o = {id, b: c.testo(), pub: 0, neb: c.neb ? 1 : 0, lib: 0, n: {}, at: Date.now()};
    if (img) o.img = img;
    PV = null;
    prendi(o);
    tieni();
    if (im0 !== img) pulisciImm(im0);
    if (era) {
      nota = 'Per adesso lo vedi solo tu: gli schermi hanno smesso di mostrare quello di prima.';
      pannello();
    }
  }
  // dopo un ritocco: la mappa cambia sotto i piedi di tutti
  function cambiata() {
    C.cambiato();
    PV.b = C.testo();
    tieni();
    imposta();
    C = dati.campo();
    pubblica();
    nemici();
    stat();
  }
  /* ---- dove sta il campo sulla pagina: in cima al Tavolo, oppure in una finestra sopra le altre sezioni (Sessioni, Codex, Mappa…) */
  let fin = false,
    gr = false;
  try {
    gr = localStorage.getItem('eco-campo-gr') === '1';
  } catch (e) {}
  const alTavolo = () => !/^(sessioni|codex|mappa|biblioteca)$/.test(location.hash.slice(1).split('/')[0]);
  function posa() {
    const t = alTavolo();
    if (t) {
      if (T.parentNode !== casa) casa.prepend(T);
      T.classList.remove('fin', 'gr');
    } else if (fin) {
      if (T.parentNode !== document.body) document.body.appendChild(T);
      T.classList.add('fin');
      T.classList.toggle('gr', gr);
    }
    T.hidden = !PV || (!t && !fin);
    if (A && !T.hidden)
      setTimeout(() => {
        if (A) A.misura();
      }, 40);
  }
  T.querySelector('.cfb').addEventListener('click', e => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    if (b.dataset.f === 'gr') {
      gr = !gr;
      try {
        localStorage.setItem('eco-campo-gr', gr ? '1' : '');
      } catch (x) {}
    } else fin = false;
    posa();
    if (window.__regia) window.__regia.ridisegna();
  });
  /* ---- il campo sulla pagina */
  async function apriT() {
    posa();
    stat();
    if (A) {
      A.aggiorna('tutto');
      return;
    }
    if (apriT.va) return;
    apriT.va = true;
    try {
      A = await arena({
        box: T.querySelector('.abox'),
        ruolo: 'master',
        PG,
        dati,
        F,
        D,
        sfondo,
        scoppiata: (p, z) => {
          if (window.__regia && window.__regia.riga)
            window.__regia.riga(
              `${p.short} · ${z.nome || 'un’area'}: ` +
                ((z.pr || []).length
                  ? z.pr.map(i => nomeDi(i) || (PG.find(q => `pg:${q.id}` === i) || {}).short || '?').join(', ')
                  : 'nessuno dentro')
            );
        },
        scontro: () => stato,
        schede: () => pg,
        nemici: listaN,
        volto: n => VO(n),
        riposo: 50,
        barra: (id, p) => {
          if (!p || mod) return '';
          if (id.startsWith('pg:'))
            return (
              `<div class="tx"><b>${esc(p.nome)}</b><small>` +
              (stato && stato.on ? `restano ${metri(dati.passi(id).resta)}` : 'trascinalo dove vuoi') +
              `</small></div><button data-b="lucepg">${gi('torcia')}` +
              (dati.luce(id.slice(3)) ? 'Spegni la luce' : 'Accendi la luce') +
              '</button><button data-b="esce">Toglilo dal campo</button>'
            );
          const n = PV.n[id],
            q = NEM[id.slice(3)];
          if (!n) return '';
          const v =
            n.h === 1
              ? 'nascosto ai giocatori'
              : inVista(id, n)
                ? 'il gruppo lo vede'
                : stato && stato.on
                  ? 'il gruppo non lo vede'
                  : 'compare quando inizia lo scontro';
          return (
            `<div class="tx"><b>${esc(p.nome)}` +
            (q && q.hpM ? ` <span style="font-weight:400">${max(0, q.hp)} / ${q.hpM} PF</span>` : '') +
            `</b><small>${v}` +
            (stato && stato.on && vel(id) ? `, ${metri(vel(id))} a turno` : '') +
            '</small></div>' +
            (n.p && (n.p[0] !== n.x || n.p[1] !== n.y) ? '<button data-b="indietro">Torna indietro</button>' : '') +
            `<button data-b="scheda">${gi('attacco')}Scheda</button><button data-b="nasc" aria-pressed="${n.h === 1}">${gi('occhio')}` +
            (n.h === 1 ? 'Mostralo' : 'Nascondilo') +
            '</button>' +
            (n.h === 0 && !inVista(id, n) ? '<button data-b="svela">Svelalo</button>' : '')
          );
        },
        comando: k => {
          const id = A.sel();
          if (!id) return;
          if (k === 'lucepg') {
            dati.accendi(id.slice(3));
            setTimeout(() => A.barra(), 60);
            return;
          }
          if (k === 'esce') {
            PV.fuori = (PV.fuori || []).concat(id.slice(3));
            tieni();
            imposta();
            pubblica();
            nemici();
            A.scegli(null);
            pannello();
            return;
          }
          const n = PV.n[id];
          if (k === 'indietro' && n && n.p) {
            [n.x, n.y] = n.p;
            delete n.p;
            tieni();
            nemici();
            A.scegli(id);
            return;
          }
          if (k === 'scheda') {
            if (window.__regia && window.__regia.nemico) window.__regia.nemico(id);
            return;
          }
          if (!n) return;
          if (k === 'nasc') n.h = n.h === 1 ? 0 : 1;
          if (k === 'svela') n.h = 2;
          tieni();
          nemici();
          setTimeout(() => {
            A.barra();
            pannello();
          }, 90);
        },
        mossa: (id, x, y) => {
          if (id.startsWith('pg:')) return true;
          const n = PV.n[id];
          if (n) {
            n.p = [n.x, n.y];
            n.x = x;
            n.y = y;
            tieni();
            nemici();
            setTimeout(() => {
              if (A) A.scegli(id);
            }, 0);
          }
          return false;
        },
        velocita: id => vel(id),
        occupato: () => mod,
        areaChiusa: () => {
          aCb = null;
        },
        scatena: (z, p) => {
          const f = aCb;
          aCb = null;
          if (PV && PV.pub) {
            const o = {
              t: z.t,
              x: z.x,
              y: z.y,
              r: z.r,
              d: z.d || 0,
              tinta: z.tinta || 'forza',
              nome: z.nome || '',
              at: Date.now(),
              fatto: Date.now()
            };
            if (z.w) o.w = z.w;
            F.setDoc(D('stato', 'aree'), {_m: o}, {merge: true}).catch(() => {});
          }
          if (A) A.scoppio(z);
          if (f) f(p.map(q => q.id));
        },
        apri: (x, y, d, v) => {
          if (!C) return;
          C.metti(x, y, d, v);
          cambiata();
          A.aggiorna('campo');
        },
        gesto,
        tocco: (h, e) => mod
      });
    } catch (e) {
      console.warn('campo', e);
    }
    apriT.va = false;
    if (!A) return;
    if (!PV) chiudiT();
    else if (visti && noti) A.noti(noti, PV.id, notiK);
  }
  // quante caselle fa in un turno: dalla scheda del mostro («9 m, volare 18 m» vale la più lunga)
  let aCb = null;
  const vel = id => {
    if (id.startsWith('pg:')) {
      const q = dati.passi(id);
      return max(0, q.resta);
    }
    const b = blocco(id),
      v = String((b && b.v) || '9 m').match(/\d+(?:,\d+)?/g) || ['9'];
    return floor(max(...v.map(x => +x.replace(',', '.'))) / 1.5 + 0.01);
  };
  function chiudiT() {
    T.hidden = true;
    if (A) {
      A.libera();
      A = null;
    }
  }
  let VO = () => '';
  const VI = {};
  VO = n => {
    const b = window.__regia && window.__regia.bestie,
      x = b && b.volto && b.volto(n);
    if (!x) return '';
    if (VI[x.s] !== undefined) return VI[x.s];
    VI[x.s] = '';
    x.img()
      .then(u => {
        VI[x.s] = u || '';
        if (u && A) A.aggiorna('mosse');
      })
      .catch(() => {});
    return '';
  };
  let vivo = null;
  const stat = () => {
    if (vivo !== !!PV) {
      vivo = !!PV;
      dispatchEvent(new Event('eco-campo'));
      if (window.__regia && window.__regia.ridisegna) window.__regia.ridisegna();
    }
    const e = T.querySelector('.cst');
    if (!PV || !C) return;
    e.innerHTML =
      `<b>${esc(C.nome || 'Campo')}</b><span class="` +
      (PV.pub ? 'vis' : 'nov') +
      '">' +
      (PV.pub ? (vedi ? 'come lo vede il gruppo' : 'sul tablet e sui telefoni') : 'lo vedi solo tu') +
      '</span>' +
      (!vedi && nonVisti()
        ? '<span class="nov">' +
          (nonVisti() === 1 ? 'un nemico che il gruppo non vede' : `${nonVisti()} nemici che il gruppo non vede`) +
          '</span>'
        : '');
  };
  const nonVisti = () =>
    PV && stato && stato.on ? Object.entries(PV.n).filter(([id, n]) => id.startsWith('np:') && !inVista(id, n)).length : 0;
  /* ---- ritoccare: muri, porte, fondi, cose */
  let mano = null;
  const lato = h => {
    if (!h) return null;
    const x = floor(h.x),
      y = floor(h.y);
    if (!C.dentro(x, y)) return null;
    const u = h.x - x,
      v = h.y - y,
      L = [
        [v, x, y, 0],
        [1 - v, x, y + 1, 0],
        [u, x, y, 3],
        [1 - u, x + 1, y, 3]
      ].sort((a, b) => a[0] - b[0])[0];
    return L[0] < 0.34 ? L.slice(1) : null;
  };
  const KM = {
    muro: () => C.muro,
    porta: () => 'D',
    chiave: () => 'K',
    segreta: () => 'S',
    finestra: () => 'F',
    muretto: () => '5',
    staccionata: () => '6'
  };
  function gesto(k, h, e) {
    if (!mod || !C) return false;
    if (k === 'sopra') return false;
    if (k === 'giu') {
      if (!h || !h.c || e.shiftKey) return false;
      passi.push(PV.b);
      if (passi.length > 30) passi.shift();
      mano = {k: 0};
      agisci(h);
      return true;
    }
    if (k === 'muovi') {
      if (mano && h) agisci(h);
      return true;
    }
    if (k === 'su') {
      if (mano && mano.k) cambiata();
      else passi.pop();
      mano = null;
      if (A) A.aggiorna('campo');
      pannello();
      return true;
    }
    return false;
  }
  function agisci(h) {
    const c = h.c;
    if (!c) return;
    const [x, y] = c,
      i = y * C.w + x;
    let ch = false;
    const metti = (a, b, d, k) => {
      if ((d === 0 ? C.N[b * C.w + a] : C.O[b * (C.w + 1) + a]) === k) return;
      if (d === 0) C.N[b * C.w + a] = k;
      else C.O[b * (C.w + 1) + a] = k;
      ch = true;
    };
    if (att === 'ingresso') {
      if (mano.k) return;
      if (C.f(x, y).x) return;
      ingressi(C, [x, y]);
      ch = true;
      nota = 'Il gruppo parte da qui.';
      const p = {};
      PG.forEach((q, i) => {
        const g = C.ig[i % max(1, C.ig.length)];
        p[q.id] = {x: g[0], y: g[1], k: '', u: 0, sc: 0, at: Date.now()};
      });
      dati.scrivi({p});
    } else if (KM[att]) {
      const l = lato(h);
      if (l) metti(...l, KM[att]());
    } else if (att === 'fondo') {
      if (C.P[i] !== fondo) {
        C.P[i] = fondo;
        const F_ = FONDI[fondo];
        if (F_.acqua) C.Q[i] = fondo === 'b' ? 3 : 2;
        else if (F_.s) C.Q[i] = max(7, C.Q[i]);
        else if (C.Q[i] < 3 || C.Q[i] > 6) C.Q[i] = 4;
        ch = true;
      }
    } else if (att === 'su' || att === 'giu') {
      if (!mano[`q${i}`]) {
        mano[`q${i}`] = 1;
        C.Q[i] = max(0, min(9, C.Q[i] + (att === 'su' ? 1 : -1)));
        ch = true;
      }
    } else if (att === 'cosa') {
      if (mano.k) return;
      const z = COSE[cosa].z || [1, 1],
        r = (giro * Math.PI) / 2,
        g = giro % 2,
        W = g ? z[1] : z[0],
        H = g ? z[0] : z[1];
      if (cosa === 'torcia') {
        const l = lato(h);
        if (!l) return;
        const [a, b, d] = l,
          s = d === 0 ? (b === y ? 0 : 2) : a === x ? 3 : 1;
        C.a.push(['torcia', x + [0.5, 0.93, 0.5, 0.07][s], y + [0.07, 0.5, 0.93, 0.5][s], [0, -Math.PI / 2, Math.PI, Math.PI / 2][s]]);
      } else {
        const t = [cosa, W > 1 ? round(h.x - W / 2) + W / 2 : x + 0.5, H > 1 ? round(h.y - H / 2) + H / 2 : y + 0.5, r];
        C.cambiato();
        const o = C.orma(t);
        if (COSE[cosa].b && o.some(j => C.B[j])) return;
        C.a.push(t);
      }
      ch = true;
    } else if (att === 'gomma') {
      const l = lato(h),
        n = C.a.length;
      const j = C.a
        .map((a, q) => [Math.hypot(a[1] - h.x, a[2] - h.y), q])
        .filter(a => a[0] < 0.62 || (C.orma(C.a[a[1]]).includes(i) && COSE[C.a[a[1]][0]].z))
        .sort((a, b) => a[0] - b[0])[0];
      if (j) C.a.splice(j[1], 1);
      else if (l && (l[2] === 0 ? C.N[l[1] * C.w + l[0]] : C.O[l[1] * (C.w + 1) + l[0]]) !== '.') metti(...l, '.');
      if (n !== C.a.length) ch = true;
    }
    if (ch) {
      mano.k++;
      C.cambiato(); // mentre si disegna il plastico si rifà appena può, ma lasciando sempre respirare la mano
      if (!agisci.r) {
        const w = Math.max(0, (agisci.d || 0) * 1.6 - (performance.now() - (agisci.t || 0)));
        agisci.r = setTimeout(() => {
          if (!A || !C) {
            agisci.r = 0;
            return;
          }
          const t = performance.now();
          A.aggiorna('campo');
          requestAnimationFrame(() =>
            requestAnimationFrame(() => {
              agisci.r = 0;
              agisci.t = performance.now();
              agisci.d = Math.min(400, agisci.t - t);
            })
          );
        }, w);
      }
    }
  }
  function annulla() {
    const b = passi.pop();
    if (!b || !PV) return;
    PV.b = b;
    tieni();
    imposta();
    C = dati.campo();
    pubblica();
    nemici();
    if (A) A.aggiorna('campo');
    pannello();
  }

  /* ---- il pannello */
  const ck = (a, on, t) => '<button type="button" class="ck' + (on ? ' on' : '') + `" aria-pressed="${!!on}" ${a}>${t}</button>`,
    int = (k, on, t, s) =>
      `<button type="button" class="int" data-i="${k}" aria-pressed="${!!on}"><i></i><span><b>${t}</b><small>${s}</small></span></button>`;
  const nuovo = () => {
    sc.c = costruisci(sc.tipo, {misura: sc.mis, ora: sc.ora || undefined, meteo: sc.meteo || undefined});
  };
  // dove c'è un tetto: di solito il campo lo capisce da solo, dai muri e dal nome; se sbaglia si corregge con un tocco
  const TETTI = [
      ['c', 'Tutto al coperto'],
      ['a', 'Solo le stanze'],
      ['f', 'Tutto all’aperto']
    ],
    tettoDi = c => c.te || {dentro: 'c', misto: 'a', fuori: 'f'}[c.riparo_()];
  const cieloN = c => {
    const r = c.riparo_(),
      m = {pioggia: 'la pioggia resta', nebbia: 'la nebbia resta', neve: 'la neve resta'}[c.meteo];
    return /^(cripta|fogne)$/.test(c.tipo)
      ? '<p class="nt">Sotto terra il cielo non si vede: l’ora dice solo quanta luce c’è' + (m ? `, e ${m} fuori` : '') + '.</p>'
      : m && r === 'dentro'
        ? `<p class="nt">Qui è tutto al coperto: ${m} fuori.</p>`
        : m && r === 'misto'
          ? `<p class="nt">Dentro è asciutto: ${m} fuori dalle stanze.</p>`
          : '';
  };
  const tettoH = (t, q) =>
    '<h4>Dove c’è un tetto</h4><div class="mgl">' + TETTI.map(([k, n]) => ck(`data-te="${k}"`, t === k, n)).join('') + `</div>${q || ''}`;
  function sceltaH() {
    if (!sc.c) nuovo();
    const c = sc.c,
      scr = window.__scriba && window.__scriba.ready && window.__scriba.ready();
    return (
      '<h3>Il campo di battaglia</h3>' +
      (PV
        ? `<p class="nt">Quello nuovo prende il posto di «${esc((C && C.nome) || '')}»` +
          (PV.pub ? ', che sparisce dagli schermi' : '') +
          '. <button type="button" class="lnkb" data-c="indietro">Torna a quello</button></p>'
        : '') +
      '<h4>Dove si combatte</h4>' +
      (sc.nome ? `<p class="nt" style="margin:0 0 8px">Per «${esc(sc.nome)}».</p>` : '') +
      '<div class="mgl">' +
      LUOGHI.map(([k, n]) => ck(`data-t="${k}"`, sc.tipo === k, n)).join('') +
      '</div><div class="mgl">' +
      MISURE.map(([k, n]) => ck(`data-m="${k}"`, sc.mis === k, n)).join('') +
      '</div><div class="mgl">' +
      Object.entries(ORE)
        .map(([k, v]) => ck(`data-o="${k}"`, c.ora === k, v.n))
        .join('') +
      '</div><div class="mgl">' +
      Object.entries(METEO)
        .map(([k, v]) => ck(`data-w="${k}"`, c.meteo === k, v.n))
        .join('') +
      `</div>${cieloN(c)}<div class="pia"><canvas data-pia></canvas></div><div class="riga"><button type="button" class="bt gold" data-c="usa">Prepara questo</button><button type="button" class="bt" data-c="altro">Un altro</button></div><h4>Oppure descrivilo allo Scriba</h4><textarea data-f="testo" rows="3" placeholder="La cantina di una distilleria: botti lungo i muri, una botola, due ingressi, poca luce" aria-label="Descrivi il luogo">${esc(testo)}</textarea><div class="riga"><button type="button" class="bt" data-c="scriba"` +
      (scr && !lavora ? '' : ' disabled') +
      '>Costruiscilo</button></div><p class="nt' +
      (lavora ? ' wait' : /^!(?!M)/.test(nota) ? ' bad' : '') +
      '" data-n>' +
      esc(
        lavora
          ? 'Lo Scriba sta disegnando…'
          : nota && !nota.startsWith('!M')
            ? nota.replace(/^!/, '')
            : scr
              ? ''
              : 'Per lo Scriba serve la parola del master e la chiave Gemini.'
      ) +
      '</p>' +
      '<h4>Importa una mappa</h4><p class="nt" style="margin:0">Un dungeon o una mappa di combattimento: un’immagine (JPG, PNG, WebP) oppure un file <b>Universal VTT</b> (.dd2vtt, .uvtt, .df2vtt) di Dungeondraft, DungeonFog e simili, che porta con sé muri, porte e luci.</p><div class="riga"><label class="bt gold">Scegli la mappa<input type="file" accept="image/*,.dd2vtt,.uvtt,.df2vtt,.ink2vtt,.vtt" hidden data-cfi></label><span class="nt" style="margin:0">oppure incollala, o trascinala qui</span></div>' +
      (nota && !lavora && nota.startsWith('!M') ? `<p class="nt bad">${esc(nota.slice(2))}</p>` : '') +
      (SAL.length
        ? '<h4>Tenuti da parte</h4><div class="cpr">' +
          SAL.map(
            s =>
              `<div class="cpc"><button type="button" data-apri="${esc(s.id)}"><canvas data-sal="${esc(s.id)}"></canvas><b>${esc(s.n)}</b><small>${esc(s.d || '')}</small></button><button type="button" class="cx` +
              (arm === s.id ? ' armed' : '') +
              `" data-via="${esc(s.id)}" aria-label="Elimina ${esc(s.n)}">` +
              (arm === s.id ? 'Elimina' : '✕') +
              '</button></div>'
          ).join('') +
          '</div>'
        : '')
    );
  }
  const tettoFI = nm => {
    const d = alCoperto(FI.nome);
    return FI.te || (d === 1 ? 'c' : d === 0 ? 'f' : nm ? 'a' : 'f');
  };
  function importaH() {
    const g = FI.r,
      scr = window.__scriba && window.__scriba.ready && window.__scriba.ready(),
      R = FI.R,
      nm = FI.muri && R ? R.muri + R.rocce : 0;
    return (
      '<h3>Importa una mappa</h3><div class="imp"><canvas data-imp aria-label="Anteprima della mappa con la griglia"></canvas><div class="lg">' +
      (FI.V ? '' : '<span>Trascina il disegno per allineare la griglia</span>') +
      '<span><i style="background:#7ab8ff"></i>caselle</span>' +
      (nm
        ? '<span><i style="background:#ffcf5c"></i>muri</span>' +
          (R.rocce ? '<span><i style="background:#a03040"></i>non ci si cammina</span>' : '') +
          (R.porte ? '<span><i style="background:#ff8a4a"></i>porte</span>' : '')
        : '') +
      '</div>' +
      '<p class="nt">' +
      (FI.V
        ? 'Dal file ho preso ' +
          [
            R.muri ? 'i muri' : '',
            R.porte ? (R.porte === 1 ? 'una porta' : `${R.porte} porte`) : '',
            FI.V.luci.length ? (FI.V.luci.length === 1 ? 'una luce' : `${FI.V.luci.length} luci`) : ''
          ]
            .filter(Boolean)
            .join(', ')
            .replace(/, ([^,]*)$/, ' e $1') +
          `: ${g.w} per ${g.h} caselle.`
        : FI.g && FI.g.certa && !FI.mano
          ? `Ho riconosciuto la griglia stampata: ${g.w} per ${g.h} caselle.`
          : FI.mano
            ? `${g.w} per ${g.h} caselle.`
            : 'Non vedo una griglia stampata: dimmi tu quante caselle è larga (una casella è 1,5 metri).') +
      '</p>' +
      '<div class="riga">' +
      (FI.V ? '' : `<label>Larga <input type="number" min="6" max="100" data-f="larga" value="${g.w}"> caselle</label>`) +
      `<label style="flex:1 1 200px">Nome <input type="text" maxlength="60" data-f="nomeimp" value="${esc(FI.nome)}"></label></div>` +
      (FI.V
        ? ''
        : int(
            'muri',
            FI.muri,
            'Riconosci muri e roccia',
            'Fermano il passo e lo sguardo. Quello che non torna si corregge dopo, con «Ritocca».'
          ) +
          (FI.muri
            ? `<div class="riga"><label style="flex:1">Meno<input type="range" min="0" max="100" data-f="quanto" value="${round(FI.quanto * 100)}" aria-label="Quanti muri riconoscere">di più</label></div>` +
              (nm
                ? ''
                : '<p class="nt">Qui non trovo muri: va bene per una mappa all’aperto. Altrimenti sposta il cursore verso «di più».</p>')
            : '')) +
      (nm
        ? '<h4>Come si vede</h4><div class="mgl">' +
          ck('data-come="disegno"', FI.come === 'disegno', 'Il disegno, coi muri in rilievo') +
          ck('data-come="pietra"', FI.come === 'pietra', 'Un dungeon di pietra in 3D') +
          '</div><p class="nt">' +
          (FI.come === 'pietra'
            ? 'Stanze, muri e corridoi del disegno diventano pietra vera, con le torce. L’arredo lo aggiungi con «Ritocca».'
            : 'Per terra resta il disegno del master, i muri si alzano di poco e non lo coprono.') +
          '</p>'
        : '') +
      (FI.come === 'pietra' && nm ? '' : tettoH(tettoFI(nm), '<p class="nt">Sotto un tetto non piove e non nevica.</p>')) +
      '<div class="riga"><button type="button" class="bt gold" data-c="terra">Usa questa mappa</button><button type="button" class="bt ghost" data-c="viaimg">Lascia perdere</button></div>' +
      (scr
        ? '<p class="nt">Oppure lascia che sia lo Scriba a rifarla in 3D, arredi compresi: <button type="button" class="lnkb" data-c="scribaimg">falla costruire a lui</button>. Su mappe grandi è meno preciso.</p>'
        : '') +
      (lavora ? '<p class="nt wait">Lo Scriba sta disegnando…</p>' : nota ? `<p class="nt bad">${esc(nota.replace(/^!M?/, ''))}</p>` : '') +
      '</div>'
    );
  }
  const AT = [
    ['ingresso', 'Ingresso del gruppo'],
    ['muro', 'Muro'],
    ['porta', 'Porta'],
    ['chiave', 'A chiave'],
    ['segreta', 'Porta segreta'],
    ['finestra', 'Finestra'],
    ['muretto', 'Muretto'],
    ['staccionata', 'Staccionata'],
    ['fondo', 'Terreno'],
    ['su', 'Alza'],
    ['giu', 'Abbassa'],
    ['cosa', 'Cose'],
    ['gomma', 'Cancella']
  ];
  function ritoccaH() {
    return (
      '<h3>Ritocca il campo</h3><p class="nt">Trascina sul campo per disegnare. Con il tasto destro lo giri, con la rotella ti avvicini.</p><div class="pal">' +
      AT.map(([k, n]) => ck(`data-at="${k}"`, att === k, n)).join('') +
      '</div>' +
      (att === 'muro' || att === 'segreta'
        ? '<h4>Di che cosa</h4><div class="pal">' +
          [1, 2, 3, 4].map(k => ck(`data-mu="${k}"`, C.muro === String(k), ['Pietra', 'Mattoni', 'Intonaco', 'Legno'][k - 1])).join('') +
          '</div>'
        : att === 'fondo'
          ? '<h4>Terreno</h4><div class="pal">' +
            Object.entries(FONDI)
              .filter(([k]) => k !== ' ')
              .map(([k, v]) => ck(`data-fo="${k}"`, fondo === k, `<i style="background:${TINF[k]}"></i>${v.n}`))
              .join('') +
            '</div>'
          : att === 'cosa'
            ? '<div class="mgl">' +
              GRUPPI.map(([k, n]) => ck(`data-gr="${k}"`, grp === k, n)).join('') +
              '</div><div class="pal">' +
              Object.entries(COSE)
                .filter(([, v]) => v.g === grp)
                .map(([k, v]) => ck(`data-co="${k}"`, cosa === k, v.n))
                .join('') +
              '</div><div class="riga"><button type="button" class="bt" data-c="gira">Girato verso ' +
              ['sud', 'est', 'nord', 'ovest'][giro] +
              '</button></div>'
            : '') +
      '<div class="riga"><button type="button" class="bt gold" data-c="fatto">Fatto</button><button type="button" class="bt" data-c="annulla"' +
      (passi.length ? '' : ' disabled') +
      '>Annulla l’ultimo ritocco</button></div>'
    );
  }
  function apertoH() {
    const n = Object.values(PV.n),
      nas = Object.entries(PV.n).filter(([id, x]) => !inVista(id, x)).length;
    return (
      `<h3>${esc(C.nome || 'Il campo')}</h3><div class="riga">` +
      (PV.pub
        ? '<button type="button" class="bt" data-c="togli">Togli dagli schermi</button>'
        : '<button type="button" class="bt gold" data-c="mostra">Mostra al tavolo</button>') +
      '<button type="button" class="bt" data-c="ritocca">Ritocca</button><button type="button" class="bt" data-c="serba">Tieni da parte</button><button type="button" class="bt ghost" data-c="cambia">Cambia campo</button><button type="button" class="bt ghost" data-c="chiudi">' +
      (arm === 'chiudi' ? 'Conferma: chiudi' : 'Chiudi') +
      '</button></div>' +
      (nota || err ? '<p class="nt' + (err ? ' bad' : '') + `">${esc(err || nota.replace(/^!/, ''))}</p>` : '') +
      '<h4>Che ora è</h4><div class="mgl">' +
      Object.entries(ORE)
        .map(([k, v]) => ck(`data-o="${k}"`, C.ora === k, v.n))
        .join('') +
      '</div><div class="mgl">' +
      Object.entries(METEO)
        .map(([k, v]) => ck(`data-w="${k}"`, C.meteo === k, v.n))
        .join('') +
      `</div>${cieloN(C)}` +
      ((C.meteo || PV.img) && !/^(cripta|fogne)$/.test(C.tipo) ? tettoH(tettoDi(C)) : '') +
      '<div style="margin-top:14px">' +
      int(
        'neb',
        PV.neb,
        'Si scopre camminando',
        'I giocatori vedono solo quello che vedono i loro personaggi: muri, porte e buio contano.'
      ) +
      int('vedi', vedi, 'Guarda come il gruppo', 'Qui e solo qui: nebbia compresa, e senza i nemici che non hanno ancora visto.') +
      int('lib', PV.lib, 'Movimento libero', 'Durante lo scontro si muovono quando vogliono, senza contare i metri.') +
      (PV.img
        ? int('alti', !C.mb, 'Muri alti', 'Alti come nei luoghi già pronti. Spento, restano bassi e lasciano vedere il disegno.')
        : '') +
      '</div>' +
      '<h4>Chi c’è</h4><p class="nt" style="margin:0">' +
      (n.length
        ? (n.length === 1 ? 'Un nemico o alleato' : `${n.length} fra nemici e alleati`) +
          (nas
            ? ', ' +
              (nas === n.length
                ? n.length === 1
                  ? 'che il gruppo non vede'
                  : 'che il gruppo non vede ancora'
                : `${nas} che il gruppo non vede`)
            : '') +
          '. Trascinali sul campo; toccane uno per aprirne la scheda o nasconderlo.'
        : 'I nemici compaiono da soli quando li metti in campo da «Scontro».') +
      '</p><div class="riga">' +
      (n.length
        ? '<button type="button" class="bt" data-c="riposta">Rimettili al loro posto</button>'
        : '<button type="button" class="bt" data-c="scontro">Vai allo scontro</button>') +
      '<button type="button" class="bt" data-c="raduna">Riporta il gruppo all’ingresso</button>' +
      (PV.fuori || [])
        .map(
          p =>
            `<button type="button" class="bt ghost" data-rientra="${esc(p)}">Rimetti ` +
            esc((PG.find(q => q.id === p) || {}).short || p) +
            '</button>'
        )
        .join('') +
      '</div>'
    );
  }
  let cambia = false;
  function pannello() {
    if (S.hidden) {
      stat();
      return;
    }
    const a = document.activeElement,
      f = a && a.dataset && a.dataset.f && S.contains(a) ? [a.dataset.f, a.selectionStart] : null;
    const h = PV && C && !cambia ? (mod ? ritoccaH() : apertoH()) : FI ? importaH() : sceltaH();
    if (S.__h !== h) {
      S.__h = h;
      S.innerHTML = h;
      disImp();
      const p = S.querySelector('[data-pia]');
      if (p) pianta(sc.c, p, 18);
      S.querySelectorAll('[data-sal]').forEach(c => {
        const s = SAL.find(x => x.id === c.dataset.sal),
          k = s && Campo.da(s.b);
        if (!k) return;
        pianta(k, c, 9);
        if (s.img)
          sfondo(s.img)
            .then(u => {
              if (!u || !c.isConnected) return;
              const i = new Image();
              i.onload = () => c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
              i.src = u;
            })
            .catch(() => {});
      });
      if (f) {
        const e = S.querySelector(`[data-f="${f[0]}"]`);
        if (e) {
          e.focus({preventScroll: true});
          try {
            e.setSelectionRange(f[1], f[1]);
          } catch (x) {}
        }
      }
    }
    stat();
  }
  // ---- importare una mappa: griglia, muri, roccia. FI: {im,r:ritaglio,g:griglia,Q:misure,R:pareti,V:file VTT,muri,quanto,come,nome,mano}
  const nomeFile = n => {
    const t = String(n || '')
      .replace(/\.[^.]+$/, '')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\d+\s*x\s*\d+\b/gi, '')
      .replace(/\b(map|battlemap|grid|gridded|day|vtt|final|copy|copia|whatsapp|image|img|screenshot)\b/gi, '')
      .replace(/[\d:.()]{4,}/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return t.length > 2 ? t.slice(0, 60).replace(/^./, c => c.toUpperCase()) : 'La mappa';
  };
  function rifaiImp(tutto) {
    if (!FI || FI.V) return;
    if (tutto) FI.Q = null;
    FI.R = null;
    if (FI.muri) {
      if (!FI.Q) FI.Q = misura(FI.im, FI.r);
      FI.R = pareti(FI.Q, FI.quanto);
    }
  }
  function disImp() {
    const c = S.querySelector('[data-imp]');
    if (c && FI) anteprima(c, FI.im, FI.r, FI.muri || FI.V ? FI.R : null, 1100);
  }
  async function file(l) {
    const f = [...l][0];
    if (!f) return;
    nota = '';
    if (PV && !cambia) cambia = true;
    try {
      if (eVtt(f)) {
        const V = await leggiVtt(f),
          im = await imm(V.im);
        if (V.w > 100 || V.h > 100) throw new Error('È troppo grande: al massimo 100 caselle per lato.');
        FI = {
          im,
          r: {x: 0, y: 0, w: V.w, h: V.h, p: im.width / V.w},
          V,
          R: paretiVtt(V),
          muri: true,
          quanto: 0.5,
          come: 'disegno',
          nome: nomeFile(f.name)
        };
      } else {
        const r = await leggiFile(l, {max: 1, solo: 1});
        if (r.ko || !r.ok[0] || !r.ok[0].f) throw new Error(r.ko || 'Non è un’immagine.');
        const im = await imm(r.ok[0].f),
          g = griglia(im);
        FI = {
          im,
          g,
          r: ritaglio(im, g && g.certa ? g : daLarghezza(im, max(12, min(40, round(im.width / 70))))),
          muri: true,
          quanto: 0.5,
          come: 'disegno',
          nome: nomeFile(f.name),
          m: r.ok[0].m,
          d: r.ok[0].d
        };
        rifaiImp(true);
        if (!FI.R || !FI.R.chiuso) FI.muri = false;
      }
    } catch (e) {
      FI = null;
      nota =
        '!M' +
        (e && e.message && /[àèìòù ]/.test(e.message) && !/decode|source image|Failed/i.test(e.message)
          ? e.message
          : 'Quell’immagine non si apre: prova con un JPG o un PNG.');
    }
    pannello();
  }
  // trascinando l'anteprima la griglia scivola sotto il disegno
  let trI = null;
  S.addEventListener('pointerdown', e => {
    const c = e.target.closest('[data-imp]');
    if (!c || !FI || FI.V) return;
    trI = {
      x: e.clientX,
      y: e.clientY,
      rx: FI.r.x,
      ry: FI.r.y,
      k: (FI.r.w * FI.r.p) / min(c.clientWidth, (c.clientHeight * c.width) / c.height)
    };
    try {
      c.setPointerCapture(e.pointerId);
    } catch (x) {}
  });
  S.addEventListener('pointermove', e => {
    if (!trI || !FI) return;
    const m = FI.r.p;
    const a = trI.rx - (e.clientX - trI.x) * trI.k,
      b = trI.ry - (e.clientY - trI.y) * trI.k;
    FI.r.x = max(-m, min(m, a));
    FI.r.y = max(-m, min(m, b));
    if (!trI.f)
      trI.f = requestAnimationFrame(() => {
        if (trI) trI.f = 0;
        const c = S.querySelector('[data-imp]');
        if (c && FI) anteprima(c, FI.im, FI.r, null, 1100);
      });
  });
  const lascia = () => {
    if (!trI) return;
    const mosso = FI && (FI.r.x !== trI.rx || FI.r.y !== trI.ry);
    trI = null;
    if (!mosso) return;
    const g = {p: FI.r.p, ox: FI.r.x, oy: FI.r.y};
    FI.r = Object.assign(ritaglio(FI.im, g), {});
    FI.mano = true;
    rifaiImp(true);
    S.__h = '';
    pannello();
  };
  S.addEventListener('pointerup', lascia);
  S.addEventListener('pointercancel', lascia);
  ricevi(S, () => !S.hidden && !mod, file);
  S.addEventListener('change', e => {
    if (e.target.matches('[data-cfi]') && e.target.files.length) file(e.target.files);
  });
  function terra() {
    const R =
      FI.muri || FI.V
        ? FI.R
        : {
            w: FI.r.w,
            h: FI.r.h,
            pieno: new Uint8Array(FI.r.w * FI.r.h),
            N: new Uint8Array(FI.r.w * (FI.r.h + 1)),
            O: new Uint8Array((FI.r.w + 1) * FI.r.h),
            muri: 0,
            rocce: 0
          };
    const {w, h} = R;
    if (w < 6 || h < 6) {
      nota = '!MLa mappa è troppo piccola: servono almeno 6 caselle per lato.';
      pannello();
      return;
    }
    const come = R.muri + R.rocce ? FI.come : 'disegno',
      c = campoDa(R, {come, nome: FI.nome.trim() || 'La mappa', luci: FI.V ? FI.V.luci : [], buio: FI.V && FI.V.buio}),
      k = come === 'disegno' ? rid() : '';
    if (come === 'disegno') {
      c.te = tettoFI(R.muri + R.rocce);
      c.cambiato();
    }
    if (k)
      tieniImm(
        k,
        comprimi(
          allinea(FI.im, FI.r, Math.min(110, max(24, round(4096 / max(w, h))), round(FI.r.p * 1.05) || 110)),
          getKey() ? 2400000 : 840000
        )
      );
    FI = null;
    cambia = false;
    nota = '';
    apri(c, '', k);
  }
  async function scriba(im) {
    const t = testo.trim();
    if (lavora) return;
    if (!t && !im) {
      nota = '!Scrivi almeno che posto è.';
      pannello();
      return;
    }
    lavora = true;
    nota = '';
    pannello();
    try {
      const r = await window.__scriba.ask('campo', {t, leg: LEGENDA, img: im ? [{m: im.m, d: im.d}] : undefined});
      if (r.errore) throw new Error(`Non ci vedo un luogo: ${String(r.errore).slice(0, 160)}`);
      const c = daDisegno(r.campo || r);
      FI = null;
      sc.c = c;
      sc.tipo = '';
      nota = `Ecco «${c.nome}». Se non ti convince, cambia la descrizione e rifallo.`;
    } catch (e) {
      nota = `!${e.message || 'Non è riuscito: riprova.'}`;
    }
    lavora = false;
    pannello();
  }
  S.addEventListener('input', e => {
    if (e.target.dataset.f === 'testo') testo = e.target.value;
    if (!FI) return;
    if (e.target.dataset.f === 'nomeimp') FI.nome = e.target.value;
    if (e.target.dataset.f === 'quanto') {
      FI.quanto = e.target.value / 100;
      rifaiImp();
      disImp();
    }
  });
  S.addEventListener('change', e => {
    if (!FI) return;
    if (e.target.dataset.f === 'larga') {
      const n = max(6, min(100, round(+e.target.value) || 24));
      FI.r = ritaglio(FI.im, daLarghezza(FI.im, n));
      FI.mano = true;
      rifaiImp(true);
      S.__h = '';
      pannello();
    } else if (e.target.dataset.f === 'quanto') pannello();
  });
  S.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (arm && d.via !== arm && !(arm === 'chiudi' && d.c === 'chiudi')) arm = '';
    if (d.t) {
      sc.nome = '';
      sc.tipo = d.t;
      sc.ora = '';
      sc.meteo = '';
      nota = '';
      nuovo();
    } else if (d.m) {
      sc.mis = d.m;
      if (!sc.tipo) sc.tipo = 'taverna';
      nuovo();
    } else if (d.o !== undefined || d.w !== undefined) {
      const c = PV && !cambia ? C : sc.c;
      if (d.o !== undefined) c.ora = sc.ora = d.o;
      else c.meteo = sc.meteo = d.w;
      if (PV && !cambia) {
        cambiata();
        if (A) A.aggiorna('campo');
      }
    } else if (d.te) {
      if (FI && !(PV && C && !cambia)) FI.te = d.te;
      else if (PV && !cambia) {
        C.te = d.te;
        cambiata();
        if (A) A.aggiorna('campo');
      }
    } else if (d.apri) {
      const s = SAL.find(x => x.id === d.apri),
        c = s && Campo.da(s.b);
      if (c) {
        cambia = false;
        nota = '';
        apri(c, s.n, s.img);
      }
    } else if (d.via) {
      if (arm === d.via) {
        const im = (SAL.find(s => s.id === d.via) || {}).img;
        SAL = SAL.filter(s => s.id !== d.via);
        arm = '';
        tieniSal();
        pulisciImm(im);
      } else arm = d.via;
    } else if (d.rientra) {
      PV.fuori = (PV.fuori || []).filter(x => x !== d.rientra);
      tieni();
      imposta();
      pubblica();
      nemici();
    } else if (d.come && FI) FI.come = d.come;
    else if (d.i === 'muri' && FI) {
      FI.muri = !FI.muri;
      rifaiImp();
    } else if (d.i) {
      if (d.i === 'alti') {
        C.mb = C.mb ? 0 : 1;
        cambiata();
        if (A) A.aggiorna('campo');
      } else if (d.i === 'vedi') {
        vedi = !vedi;
        if (A) {
          A.vista(vedi);
          if (noti) A.noti(noti, PV.id, notiK);
          A.aggiorna('mosse');
        }
      } else {
        PV[d.i] = PV[d.i] ? 0 : 1;
        tieni();
        imposta();
        pubblica();
        vK = '';
        nemici();
        if (d.i === 'neb')
          setTimeout(() => {
            if (A) A.vista(vedi);
            pannello();
          }, 90);
      }
    } else if (d.at) att = d.at;
    else if (d.mu) C.muro = d.mu;
    else if (d.fo) fondo = d.fo;
    else if (d.gr) {
      grp = d.gr;
      cosa = Object.keys(COSE).find(k => COSE[k].g === grp);
    } else if (d.co) cosa = d.co;
    else if (d.c) {
      const k = d.c;
      if (k !== 'serba') nota = '';
      err = '';
      if (k === 'altro') {
        if (!sc.tipo) sc.tipo = 'taverna';
        nuovo();
      } else if (k === 'usa') {
        cambia = false;
        nota = '';
        const c = sc.c;
        sc.c = null;
        if (sc.nome) c.nome = sc.nome;
        sc.nome = '';
        apri(c);
      } else if (k === 'scriba') {
        scriba();
        return;
      } else if (k === 'scribaimg') {
        const j = FI && (FI.d ? {m: FI.m, d: FI.d} : null);
        if (!j && FI) {
          const c = allinea(FI.im, FI.r, max(8, round(1400 / max(FI.r.w, FI.r.h)))),
            u = c.toDataURL('image/jpeg', 0.82);
          scriba({m: 'image/jpeg', d: u.split(',')[1]});
          return;
        }
        scriba(j);
        return;
      } else if (k === 'viaimg') FI = null;
      else if (k === 'terra') {
        terra();
        return;
      } else if (k === 'indietro') cambia = false;
      else if (k === 'cambia') cambia = true;
      else if (k === 'mostra') mostra();
      else if (k === 'togli') togli();
      else if (k === 'chiudi') {
        if (arm !== 'chiudi') arm = 'chiudi';
        else {
          arm = '';
          chiudi();
        }
      } else if (k === 'serba') {
        const s = {
          id: rid(),
          n: C.nome || 'Campo',
          b: PV.b,
          at: Date.now(),
          d: [ORE[C.ora].n, C.meteo && METEO[C.meteo].n].filter(Boolean).join(', ')
        };
        if (PV.img) s.img = PV.img;
        const g = SAL.filter(x => x.b !== PV.b || x.img !== s.img);
        let n = s.n,
          i = 2;
        while (g.some(x => x.n === n)) n = `${s.n} ` + i++;
        s.n = n;
        SAL = [s].concat(g).slice(0, 40);
        while (SAL.length > 1 && JSON.stringify(SAL).length > 800000) SAL.pop();
        tieniSal();
        nota = 'Tenuto da parte: lo ritrovi in «Cambia campo».';
      } else if (k === 'ritocca') {
        mod = true;
        if (A) {
          A.scegli(null);
          A.barra();
        }
      } else if (k === 'fatto') {
        mod = false;
        if (A) A.barra();
      } else if (k === 'annulla') annulla();
      else if (k === 'gira') giro = (giro + 1) % 4;
      else if (k === 'riposta') {
        PV.n = {};
        sistemaNemici();
      } else if (k === 'scontro') {
        if (window.__regia) window.__regia.apri('scontro');
        return;
      } else if (k === 'raduna') {
        const p = {};
        PG.forEach((q, i) => {
          const g = C.ig[i % max(1, C.ig.length)];
          p[q.id] = {x: g[0], y: g[1], k: '', u: 0, sc: 0, at: Date.now()};
        });
        dati.scrivi({p});
      }
    }
    pannello();
  });
  document.addEventListener('keydown', e => {
    if (!mod || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName || '')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      annulla();
    }
  });
  addEventListener('eco-regia', e => {
    const Rg = document.getElementById('regia');
    if (Rg && S.parentNode !== Rg.parentNode) Rg.after(S);
    const on = !!(e.detail && e.detail.panel === 'campo'),
      era = S.hidden;
    S.hidden = !on;
    if (!on && mod) {
      mod = false;
      if (A) A.barra();
    }
    if (on && era) {
      cambia = false;
      S.__h = '';
      fin = true;
      posa();
      pannello();
    }
  });
  addEventListener('eco-pane', () => {
    posa();
    if (PV && window.__regia) window.__regia.ridisegna();
  });
  /* ---- quello che succede negli altri pannelli */
  F.onSnapshot(
    D('scontro', 'stato'),
    d => {
      stato = d.exists() ? d.data() : null;
      if (PV) {
        sistemaNemici();
        if (A) A.aggiorna('turno');
      }
      pannello();
    },
    () => {}
  );
  F.onSnapshot(
    F.collection(db, 'tavoli', table, 'pg'),
    q => {
      q.docs.forEach(d => {
        pg[d.id] = d.data();
      });
      if (PV) {
        nemici();
        if (A) A.aggiorna('mosse');
      }
    },
    () => {}
  );
  const nemKey = () => {
    const k = getKey();
    if (!k) {
      try {
        NEM = JSON.parse(localStorage.getItem(`eco-nem-${table}`) || '{}') || {};
      } catch (e) {}
      return;
    }
    un.push(
      F.onSnapshot(
        F.collection(db, 'tavoli', table, 'quaderni', k, 'nemici'),
        q => {
          NEM = {};
          q.docs.forEach(d => {
            NEM[d.id] = d.data();
          });
          if (PV) {
            Object.entries(PV.n).forEach(([id, n]) => {
              const b = blocco(id),
                s = b ? taglia(b.i) : 1;
              if (!n.s0 && s !== n.s) {
                n.s = s;
              }
            });
            if (A) A.aggiorna('mosse');
          }
        },
        () => {}
      )
    );
  };
  // i colpi dei giocatori e le loro aree si vedono anche qui
  const vC = new Set();
  let c0 = true;
  F.onSnapshot(
    F.collection(db, 'tavoli', table, 'colpi'),
    q => {
      q.docs.forEach(d => {
        if (vC.has(d.id)) return;
        vC.add(d.id);
        const o = d.data();
        if (!c0 && A) A.colpo({da: `pg:${o.by}`, a: o.to, t: tintaDa(o.l), n: `−${o.n}`});
      });
      c0 = false;
    },
    () => {}
  );
  let gesti = [];
  window.__campo = {
    on: () => !!(PV && C),
    // dalla mappa di Dorea: un luogo adatto a quel punto della città, già scelto nel pannello
    proponi(tipo, nome, ora, meteo) {
      sc = {tipo, mis: 'm', ora: ora || '', meteo: meteo || '', c: null, nome: nome || ''};
      FI = null;
      nota = '';
      nuovo();
      if (window.__regia) window.__regia.apri('campo');
      cambia = !!PV;
      S.__h = '';
      pannello();
    },
    visibile: () => !!(PV && C) && !T.hidden,
    // dall'anteprima del tablet o da «Scontro»: porta qui il campo, dove i nemici si trascinano
    finestra() {
      if (!PV) return;
      fin = true;
      posa();
      if (alTavolo()) T.scrollIntoView({block: 'start', behavior: 'smooth'});
      if (window.__regia) window.__regia.ridisegna();
    },
    testo: () => (C ? C.testo() : ''),
    daTesto: b => {
      const c = Campo.da(b);
      cambia = false;
      if (c) apri(c);
    },
    sposta: (id, x, y) => {
      const n = PV && PV.n[id];
      if (!n) return;
      n.x = x;
      n.y = y;
      tieni();
      nemici();
    },
    dist: (a, b) => (dove(a) && dove(b) ? distanza(dove(a), dove(b)) : null),
    cop: (a, b) => (dove(a) && dove(b) ? C.copertura(dove(a), dove(b)) : 0),
    // un avversario in piedi accanto a chi tira da lontano gli dà fastidio
    ingaggiato: id => {
      const a = dove(id);
      if (!a) return '';
      const np = id.startsWith('np:');
      const L = ((stato && stato.order) || []).filter(
        e =>
          e.id !== id &&
          (np ? !e.id.startsWith('np:') : e.id.startsWith('np:')) &&
          e.st !== 'ko' &&
          !(e.id.startsWith('pg:') && pg[e.id.slice(3)] && pg[e.id.slice(3)].sum && pg[e.id.slice(3)].sum.hp <= 0)
      );
      const x = L.find(e => {
        const b = dove(e.id);
        return b && distanza(a, b) <= 1;
      });
      return x ? x.n : '';
    },
    // il soffio di un drago, una palla di fuoco: si posa l'area e chi c'è dentro diventa il bersaglio
    area(id, z, cb) {
      if (!A || !PV) return false;
      A.scegli(id);
      aCb = cb;
      const b = dove(id);
      if (!b) return false;
      A.area(Object.assign({x: b.x + b.s / 2, y: b.y + b.s / 2}, z));
      T.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      return true;
    },
    gesto(o) {
      o = Object.assign({at: Date.now()}, o);
      if (A) A.colpo(o);
      if (!PV || !PV.pub) return;
      const n = PV.n[o.da];
      if (n && !inVista(o.da, n)) delete o.da;
      for (const k in o) if (o[k] === undefined) delete o[k];
      gesti = gesti.concat(o).slice(-6);
      F.setDoc(D('stato', 'gesti'), {q: gesti}).catch(() => {});
    },
    apri: t => {
      const l = DA_SCONTRO[t];
      if (l) {
        sc.tipo = l[floor(random() * l.length)];
        sc.ora = sc.meteo = '';
      }
      sc.c = null;
      if (window.__regia) window.__regia.apri('campo');
    }
  };
  const dove = id => {
    if (!C || !PV) return null;
    if (id.startsWith('pg:')) return dati.dove(id);
    const n = PV.n[id];
    return n ? {x: n.x, y: n.y, s: n.s} : null;
  };
  if (onKey)
    onKey(() => {
      keyed();
      nemKey();
    });
  keyed();
  nemKey();
}
