// la regia del master: tiri da chiedere, turni di combattimento, messaggi ai giocatori
import {esc, riduci} from './attrezzi.js';
import {gi} from './icone.js';
import {seal, can} from './cripta.js';
import {CONDS, STATI, SHEET, PRESET, icon, colOf, durTxt, AB as CAB, ABN as CABN} from './condizioni.js';
import {calc, empty} from './serata.js';
import {latestV, devTxt, sendCmd} from './sync.js';
import {crea as creaControllo, CSS as CTR_CSS} from './controllo.js';
import {master as docMaster} from './documenti.js';
import {master as clMaster, MASTER_CSS as CL_CSS} from './clessidra.js';
import {master as nemMaster, CSS as NEM_CSS} from './nemici.js';
export function start({F, db, table, PG, getKey, onKey}) {
  const $ = s => document.querySelector(s);

  const ago = t => {
    const s = (Date.now() - t) / 1000;
    return s < 60
      ? 'ora'
      : s < 3600
        ? `${Math.floor(s / 60)} min fa`
        : s < 86400
          ? `${Math.floor(s / 3600)} h fa`
          : `${Math.floor(s / 86400)} g fa`;
  };
  const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    Cl = (...p) => F.collection(db, 'tavoli', table, ...p);
  const short = id => (PG.find(p => p.id === id) || {short: id}).short;
  const AB = [
    ['for', 'Forza'],
    ['des', 'Destrezza'],
    ['cos', 'Costituzione'],
    ['int', 'Intelligenza'],
    ['sag', 'Saggezza'],
    ['car', 'Carisma']
  ];
  const SK = [
    'Acrobazia',
    'Addestrare Animali',
    'Arcano',
    'Atletica',
    'Furtività',
    'Indagare',
    'Inganno',
    'Intimidire',
    'Intrattenere',
    'Intuizione',
    'Medicina',
    'Natura',
    'Percezione',
    'Persuasione',
    'Rapidità di Mano',
    'Religione',
    'Sopravvivenza',
    'Storia'
  ];
  const ABN = {};
  AB.forEach(a => {
    ABN[a[0]] = a[1];
  });
  const what = r =>
    (r.t === 'save' ? `Tiro salvezza su ${ABN[r.ab]}` : r.t === 'skill' ? r.sk : r.t === 'check' ? `Prova di ${ABN[r.ab]}` : 'Iniziativa') +
    (r.why ? ` · ${r.why}` : '');
  let SCR = null,
    AP = null,
    lnkT = 0;
  let pg = {},
    reqs = [],
    ans = {},
    stato = null,
    nem = {},
    msgs = [],
    letti = {},
    copie = {},
    panel = '',
    unNem = null,
    unCop = null,
    side = 'np',
    comp = null,
    clog = [];
  // nello scontro: pg: i personaggi, np: i nemici, al: gli alleati del gruppo mossi dal master

  const css = document.createElement('style');
  css.textContent =
    CTR_CSS +
    /* css */ `
/* i comandi stanno a sinistra, in una colonna sempre in vista; il cassetto si apre accanto e le carte dei personaggi restano dove sono */
#rail {
  position: fixed;
  left: 0;
  top: var(--testa, 80px);
  bottom: 0;
  width: 104px;
  z-index: 28;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 14px 8px 10px;
  overflow-y: auto;
  scrollbar-width: none;
  background:
    linear-gradient(90deg, rgba(17, 14, 22, 0.72), rgba(17, 14, 22, 0.55)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border-right: 1px solid rgba(227, 199, 122, 0.22);
  box-shadow: 12px 0 26px -18px #000;
}
#rail::-webkit-scrollbar {
  display: none;
}
#rail .rsp {
  flex: 0 0 1px;
  margin: 7px 14px;
  background: linear-gradient(90deg, transparent, rgba(227, 199, 122, 0.45), transparent);
}
body #rail .bt {
  flex: 0 1 74px;
  min-height: 50px;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  padding: 4px 2px;
  border: 1px solid transparent;
  border-image: none;
  border-radius: 5px;
  background: none;
  color: var(--ink);
  font:
    500 14px/1.1 'Alegreya Sans',
    sans-serif;
  text-shadow: none;
  cursor: pointer;
  transition:
    background 0.15s,
    color 0.15s;
}
#rail .bt svg {
  width: 25px;
  height: 25px;
  flex: none;
  color: var(--gold);
}
#rail .bt span {
  display: block;
  text-align: center;
  max-width: 100%;
}
body #rail .bt:hover {
  background: rgba(227, 199, 122, 0.09);
  filter: none;
}
body #rail .bt:focus-visible {
  outline-offset: -2px;
}
body #rail .bt.live {
  color: var(--gold-hi);
}
body #rail .bt.live svg {
  color: var(--gold-hi);
  filter: drop-shadow(0 0 7px rgba(255, 190, 90, 0.75));
}
body #rail .bt.on {
  color: #231806;
  font-weight: 700;
  border-image: url(arte/dorea-acceso.webp) 42 fill/13px/1px round;
}
body #rail .bt.on svg {
  color: inherit;
  filter: none;
}
body #rail .bt.lnkw {
  color: #f0a99f;
}
body #rail .bt.lnkw.on {
  color: #231806;
}
@media (max-height: 990px) {
  #rail {
    padding: 8px 8px 6px;
    gap: 1px;
  }
  body #rail .bt {
    min-height: 40px;
    gap: 2px;
    padding: 2px;
    font-size: 13px;
  }
  #rail .bt svg {
    width: 21px;
    height: 21px;
  }
  #rail .rsp {
    margin: 4px 14px;
  }
}
@media (max-height: 805px) {
  #rail {
    padding-top: 5px;
    gap: 0;
  }
  body #rail .bt {
    min-height: 36px;
    gap: 1px;
    font-size: 12.5px;
    line-height: 1;
  }
  #rail .bt svg {
    width: 19px;
    height: 19px;
  }
  #rail .rsp {
    margin: 3px 14px;
  }
}
@media (max-height: 672px) {
  #rail {
    padding: 3px 8px 2px;
  }
  body #rail .bt {
    min-height: 33px;
    font-size: 12px;
  }
  #rail .bt svg {
    width: 18px;
    height: 18px;
  }
  #rail .rsp {
    margin: 2px 14px;
  }
}
#cass {
  position: fixed;
  left: 104px;
  top: var(--testa, 80px);
  bottom: 0;
  width: var(--cw, 480px);
  max-width: calc(100vw - 104px);
  z-index: 27;
  overflow-y: auto;
  overscroll-behavior: contain;
  padding: 6px 22px 40px;
  container: cassa/inline-size;
  background:
    linear-gradient(rgba(22, 20, 29, 0.72), rgba(22, 20, 29, 0.72)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border-right: 1px solid rgba(227, 199, 122, 0.28);
  box-shadow: 24px 0 48px -26px rgba(0, 0, 0, 0.95);
}
#cass[hidden] {
  display: none;
}
#cass.nuovo {
  animation: cassa 0.2s cubic-bezier(0.2, 0.8, 0.3, 1);
}
@keyframes cassa {
  from {
    transform: translateX(-26px);
    opacity: 0;
  }
}
#cassx {
  position: sticky;
  top: 4px;
  display: block;
  z-index: 4;
  width: 44px;
  height: 44px;
  margin: 4px -14px -48px auto;
  border: 0;
  border-radius: 50%;
  background: rgba(22, 20, 29, 0.86);
  color: var(--muted);
  font-size: 20px;
  cursor: pointer;
}
#cassx:hover {
  color: var(--gold-hi);
}
#cassx:focus-visible {
  outline: 2px solid var(--gold);
}
body #cass .pan {
  border: 0;
  border-image: none;
  background: none;
  box-shadow: none;
  margin: 0;
  padding: 2px 0 4px;
}
body #cass #scn,
body #cass #inv {
  padding: 14px 0 10px;
  margin: 0;
}
#cass .strip + .pan {
  padding-top: 16px;
}
/* il titolo del cassetto resta in vista mentre si scorre: nello scontro porta con sé i tasti del turno */
body #cass .pan > h3:first-child,
#cass .rnd {
  position: sticky;
  top: -6px;
  z-index: 3;
  margin: 0 -22px 6px;
  padding: 12px 64px 10px 22px;
  background: linear-gradient(#1b1822 78%, rgba(27, 24, 34, 0));
}
.strip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 8px 34px 0 0;
  padding: 8px 8px 8px 14px;
  border-radius: 6px;
  background: rgba(227, 199, 122, 0.1);
  border: 1px solid rgba(227, 199, 122, 0.34);
  font-size: 15px;
}
.strip span {
  flex: 1;
  min-width: 0;
}
.strip b {
  color: var(--gold-hi);
}
.strip .bt {
  padding: 7px 12px;
  font-size: 14px;
}
@media (min-width: 1100px) {
  body.cassa:not(.sopra) {
    --sx: calc(104px + var(--cw, 480px));
  }
}
@media (max-width: 760px) {
  #rail {
    top: auto;
    right: 0;
    width: auto;
    height: 68px;
    flex-direction: row;
    padding: 5px 8px;
    overflow: auto hidden;
    border-right: 0;
    border-top: 1px solid rgba(227, 199, 122, 0.3);
  }
  #rail .rsp {
    flex: 0 0 1px;
    margin: 8px 4px;
  }
  body #rail .bt {
    flex: 0 0 76px;
    font-size: 12.5px;
    min-height: 0;
  }
  #cass {
    left: 0;
    right: 0;
    bottom: 68px;
    width: auto;
    max-width: none;
    padding: 6px 14px 30px;
  }
  body #cass .pan > h3:first-child,
  #cass .rnd {
    margin: 0 -14px 6px;
    padding: 12px 56px 10px 14px;
  }
  #cassx {
    margin-right: -8px;
  }
}
.pan {
  margin-top: 12px;
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.09);
  border-radius: 12px;
  padding: 14px;
}
.pan h3 {
  margin: 0 0 10px;
  font:
    700 19px 'Alegreya SC',
    Georgia,
    serif;
}
.frm {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.frm select,
.frm input,
.frm textarea {
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 9px 10px;
}
.frm input[type='number'] {
  width: 84px;
}
.frm textarea {
  width: 100%;
  min-height: 110px;
  line-height: 1.5;
  resize: vertical;
}
.frm .grow {
  flex: 1;
  min-width: 180px;
}
.ck {
  font: inherit;
  color: inherit;
  background: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border-radius: 20px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  cursor: pointer;
  font-size: 14px;
  user-select: none;
}
.ck.on {
  border-color: #e3c77a;
  color: #e3c77a;
}
.res {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.rq {
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  padding-top: 8px;
}
.rq:first-child {
  border-top: 0;
  padding-top: 0;
}
.rq .h {
  font-size: 14px;
  color: var(--muted);
}
.rq .h b {
  color: var(--ink);
  font-weight: 700;
}
.rq .v {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
}
.pill {
  font-size: 14px;
  padding: 5px 10px;
  border-radius: 20px;
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
}
.pill b {
  font-size: 16px;
  margin-left: 4px;
}
.pill i {
  font-style: normal;
  font-size: 12px;
  opacity: 0.7;
  margin-left: 5px;
}
.pill i.dm {
  opacity: 1;
  color: #ef9b8c;
}
.pill.w {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.pill.w input {
  width: 70px;
  padding: 3px 6px;
  font-size: 14px;
  border-radius: 7px;
}
.pill.w button {
  font: inherit;
  font-size: 13px;
  padding: 3px 9px;
  border-radius: 7px;
  border: 1px solid rgba(227, 199, 122, 0.5);
  background: none;
  color: #e3c77a;
  cursor: pointer;
}
.pill.ok {
  border-color: rgba(143, 207, 154, 0.6);
  color: var(--good);
}
.pill.no {
  border-color: rgba(224, 118, 107, 0.6);
  color: var(--danger);
}
.pill.w {
  color: var(--muted);
}
.trk {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 6px 0 12px;
}
.tr {
  display: grid;
  grid-template-columns: 50px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 10px;
  padding: 8px 8px 8px 10px;
  border-radius: 9px;
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.06);
}
.tr.cur {
  border: 2px solid #e3c77a;
  background: rgba(227, 199, 122, 0.08);
}
.tr.f-pg {
  border-left: 4px solid #e3c77a;
}
.tr.f-en {
  border-left: 4px solid #d0574a;
}
.tr.f-al {
  border-left: 4px solid #6fbf8a;
}
.tr .tag {
  display: inline-block;
  margin-left: 7px;
  font-size: 12px;
  font-weight: 500;
  padding: 1px 7px;
  border-radius: 9px;
  vertical-align: 2px;
}
.tr.f-en .tag {
  background: rgba(208, 87, 74, 0.18);
  color: #f0a99f;
}
.tr.f-al .tag {
  background: rgba(111, 191, 138, 0.18);
  color: #a8e0bb;
}
.ck.side.on.al {
  border-color: #6fbf8a;
  color: #a8e0bb;
}
.ck.side.on.np {
  border-color: #d0574a;
  color: #f0a99f;
}
.tr .act {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 4px;
  min-width: 112px;
}
.tr.op {
  border-radius: 9px 9px 0 0;
  margin-bottom: 0;
}
.tr .nm small b {
  display: inline;
  color: var(--ink);
  font-size: 14.5px;
}
.hb {
  display: block;
  height: 4px;
  border-radius: 3px;
  background: rgba(0, 0, 0, 0.5);
  margin-top: 4px;
  max-width: 210px;
  overflow: hidden;
}
.hb u {
  display: block;
  height: 100%;
  background: #86d394;
  border-radius: 3px;
  transition: width 0.35s;
}
.hb.md u {
  background: #e3c77a;
}
.hb.lo u {
  background: #e2786b;
}
.tr .ib {
  width: 36px;
  height: 36px;
  display: grid;
  place-items: center;
  padding: 0;
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 6px;
  background: none;
  color: var(--muted);
  cursor: pointer;
}
.tr .ib svg {
  width: 20px;
  height: 20px;
}
.tr .ib:hover {
  color: var(--gold-hi);
  border-color: var(--gold);
}
.tr .ib.on {
  background: rgba(227, 199, 122, 0.16);
  border-color: var(--gold);
  color: var(--gold-hi);
}
.tr .hp .bt {
  padding: 7px 11px;
  font-size: 14px;
}
.addo {
  margin-top: 12px;
  padding-top: 14px;
  border-top: 1px solid rgba(var(--m-lr), 0.12);
}
@container cassa (max-width:560px) {
  .tr {
    grid-template-columns: 50px minmax(0, 1fr) auto;
  }
  .tr .hp {
    grid-column: 2/-1;
    grid-row: 2;
  }
  .tr .act {
    grid-column: 3;
    grid-row: 1;
  }
}
.tr.dead {
  opacity: 0.45;
}
.tr.dead .nm {
  text-decoration: line-through;
}
.tr input {
  width: 56px;
  font: inherit;
  font-size: 16px;
  text-align: center;
  color: var(--ink);
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 7px;
  padding: 6px 4px;
}
.tr .nm b {
  display: block;
}
.tr .nm small {
  display: block;
  color: var(--muted);
  font-size: 13px;
}
.tr .nm small.bad {
  color: var(--danger);
}
.tr .hp {
  display: flex;
  align-items: center;
  gap: 6px;
}
.tr .hp input {
  width: 58px;
}
.tr .x {
  background: none;
  border: 0;
  color: var(--muted);
  font-size: 18px;
  cursor: pointer;
  padding: 4px 8px;
}
.rnd {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.rnd b {
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  margin-right: auto;
}
.ml {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.mi {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--m-in, #0e1217);
}
.mi .tx {
  flex: 1;
  min-width: 0;
}
.mi .tx b {
  display: block;
}
.mi .tx small {
  color: var(--muted);
  font-size: 13px;
}
.note {
  font-size: 13px;
  color: var(--muted);
}
.note.bad {
  color: var(--danger);
}
.prev img {
  max-width: 160px;
  max-height: 120px;
  border-radius: 6px;
  display: block;
}
.cds {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 5px;
}
.cdc {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  padding: 3px 4px 3px 7px;
  border-radius: 14px;
  background: rgba(var(--m-lr, 255, 255, 255), 0.05);
  border: 1px solid color-mix(in srgb, var(--k) 55%, transparent);
  color: var(--ink);
}
.cdc svg {
  color: var(--k);
  flex: none;
}
.cdc small {
  color: var(--muted);
  font-size: 12px;
}
.cdc button {
  background: none;
  border: 0;
  color: var(--muted);
  cursor: pointer;
  font-size: 13px;
  padding: 0 4px;
  line-height: 1;
}
.cmp {
  margin: -2px 0 6px 0;
  padding: 12px;
  border-radius: 10px;
  background: var(--m-s1b, #161b21);
  border: 1px solid rgba(227, 199, 122, 0.4);
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.crow {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.crow.end {
  justify-content: flex-end;
}
.crow .lb {
  font-size: 13px;
  color: var(--muted);
  min-width: 48px;
}
.crow select,
.crow input:not([type='radio']):not([type='checkbox']) {
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 7px 9px;
}
.crow input[type='number'] {
  width: 70px;
}
.crow .grow {
  flex: 1;
  min-width: 200px;
}
.crow .ck.tg {
  padding: 5px 10px;
  font-size: 13.5px;
}
.cgrid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
  gap: 6px;
}
.cc {
  display: flex;
  align-items: center;
  gap: 7px;
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-radius: 9px;
  padding: 7px 9px;
  cursor: pointer;
  text-align: left;
}
.cc svg {
  color: var(--k);
  flex: none;
}
.cc.on {
  border-color: var(--k);
  background: color-mix(in srgb, var(--k) 16%, var(--m-in, #0e1217));
}
.rd {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  padding: 5px 10px;
  border-radius: 18px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  cursor: pointer;
}
.rd.on {
  border-color: #e3c77a;
}
.rd input[type='number'] {
  width: 58px;
  padding: 4px 6px;
}
.pq {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 8px 0 4px;
}
.pi {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  padding: 8px 10px;
  border-radius: 9px;
  background: rgba(140, 200, 240, 0.07);
  border: 1px solid rgba(140, 200, 240, 0.35);
}
.pi .tx {
  flex: 1;
  min-width: 220px;
  font-size: 14.5px;
}
.pi .tx small {
  display: block;
  color: var(--muted);
  font-size: 12.5px;
}
.pi input {
  width: 76px;
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 6px 8px;
}
.pq .note {
  margin: 0;
}
.fz {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 10px;
}
.lnh {
  margin: 0 0 6px;
  color: var(--muted);
  font-size: 14px;
}
.lnr {
  display: grid;
  grid-template-columns: 14px minmax(140px, 1fr) minmax(150px, 1.2fr) minmax(110px, 0.9fr) auto;
  align-items: center;
  gap: 12px;
  padding: 10px 0;
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
}
.lnr:first-of-type {
  margin-top: 10px;
}
.lnn b {
  display: block;
}
.lnn small,
.lnd {
  font-size: 13px;
  color: var(--muted);
}
.ld {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #e2786b;
  box-shadow: 0 0 0 3px rgba(226, 120, 107, 0.18);
}
.ld.ok {
  background: #86d394;
  box-shadow: 0 0 0 3px rgba(134, 211, 148, 0.18);
}
.ld.mid {
  background: #e8c76a;
  box-shadow: 0 0 0 3px rgba(232, 199, 106, 0.18);
}
.lok {
  color: #86d394;
}
.lko {
  color: #e2786b;
  font-weight: 600;
}
.lmu {
  color: var(--muted);
  font-size: 13.5px;
}
.lnr.lvr {
  grid-template-columns: auto minmax(130px, 0.5fr) 1fr;
}
.lnr.lvr .bt.ghost {
  padding: 4px 10px;
  font-size: 13px;
  margin-left: 8px;
}
.frm select.grow {
  min-width: 120px;
}
.frr {
  margin-top: 12px;
}
.frr .bt.gold {
  margin-left: auto;
}
.sdn {
  display: inline-flex;
  gap: 8px;
  align-items: center;
}
.pseg {
  display: flex;
  gap: 6px;
  margin: 0 0 10px;
}
.frm .lab {
  font-size: 14px;
  color: var(--muted);
  margin-right: 2px;
}
.ckb {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  color: var(--muted);
  cursor: pointer;
}
.fz .ck input {
  display: none;
}
.fzst {
  margin-top: 10px;
  font-size: 14px;
  color: var(--muted);
}
.fzst b {
  color: var(--ink);
  font-weight: 600;
}
.srt {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
  font-size: 14px;
}
.srt th,
.srt td {
  padding: 7px 8px;
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.07);
  text-align: left;
  vertical-align: top;
}
.srt th {
  font-weight: 600;
  color: var(--muted);
  font-size: 12.5px;
}
.srt td b {
  color: #e3c77a;
  font-weight: 600;
}
.srt td small {
  display: block;
  color: var(--muted);
  font-size: 12.5px;
}
.srx {
  margin-top: 10px;
  font-size: 14px;
  line-height: 1.5;
}
.srx b {
  color: var(--muted);
  font-weight: 500;
}
.frm input[type='time'] {
  width: 132px;
}
`;
  css.textContent += CL_CSS + NEM_CSS;
  document.head.appendChild(css);
  // la clessidra: il riquadro si ridisegna dopo, quando la regia è pronta
  const CLM = clMaster({
    F,
    D,
    rid,
    redraw: () =>
      setTimeout(() => {
        if (panel === 'cles') draw();
      }, 0),
    note: (t, b) => note(t, b)
  });
  // la colonna dei comandi e il cassetto: fuori dalle pagine, così restano a portata da qualunque sezione
  const R = document.createElement('section');
  R.id = 'regia';
  const RAIL = document.createElement('nav');
  RAIL.id = 'rail';
  RAIL.className = 'rbar';
  RAIL.setAttribute('aria-label', 'Comandi del master');
  const CASS = document.createElement('aside');
  CASS.id = 'cass';
  CASS.hidden = true;
  CASS.setAttribute('aria-label', 'Comando aperto');
  CASS.innerHTML = '<button type="button" id="cassx" aria-label="Chiudi" title="Chiudi (Esc)">✕</button>';
  CASS.append(R);
  $('.top').after(RAIL, CASS);
  const CMD = [
    ['tiro', 'dado', 'Tiro', 'Chiedi un tiro (T)'],
    ['scontro', 'scontro', 'Scontro', 'Scontro (S)'],
    ['msg', 'posta', 'Messaggio', 'Messaggio o documento (M)'],
    ['campo', 'campo', 'Campo', 'Il campo di battaglia (K)'],
    ['scena', 'scena', 'Scena', 'Scena sullo schermo del tavolo'],
    ['cles', 'clessidra', 'Clessidra', 'Clessidra'],
    ['inv', 'zaino', 'Inventario', 'Inventario del gruppo'],
    ['mag', 'magie', 'Incantesimi', 'Incantesimi con effetto (I)'],
    ['ogg', 'oggetti', 'Oggetti', 'Oggetti con effetto, per rarità (O)'],
    ['bes', 'mostri', 'Bestiario', 'Le schede dei mostri: leggerle, ritoccarle, crearne di nuovi (B)'],
    ['reg', 'regole', 'Regole', 'Regole in breve: lo schermo del master (R)'],
    ['gen', 'genera', 'Generatore', 'Persone, cianfrusaglie, Kaos e bottino (G)'],
    0,
    ['falo', 'falo', 'Falò', 'Riposo al falò (F)'],
    ['fine', 'notte', 'Fine serata', 'Riepilogo della serata'],
    ['lv', 'livello', 'Livello', 'Passaggio di livello (L)'],
    ['lnk', 'legami', 'Collegati', 'Chi è collegato (C)']
  ];
  RAIL.innerHTML = CMD.map(c =>
    c
      ? `<button type="button" class="bt" data-p="${c[0]}" title="${c[3]}" aria-expanded="false" aria-controls="cass">${gi(c[1])}<span></span></button>`
      : '<i class="rsp"></i>'
  ).join('');
  // quanto è largo il cassetto: lo scontro e le tabelle hanno bisogno di più spazio
  const WID = {
    scontro: 700,
    campo: 560,
    scena: 620,
    inv: 700,
    mag: 640,
    ogg: 640,
    bes: 700,
    reg: 640,
    gen: 640,
    fine: 700,
    lnk: 660,
    lv: 580
  };
  let wasP = '',
    onSeen = 0;
  function shell() {
    CMD.forEach(c => {
      if (!c) return;
      const b = RAIL.querySelector(`[data-p="${c[0]}"]`),
        on = panel === c[0];
      const live =
        c[0] === 'scontro'
          ? !!(stato && stato.on)
          : c[0] === 'cles'
            ? CLM.live()
            : c[0] === 'fine'
              ? !!(SER && SER.on)
              : c[0] === 'campo'
                ? !!(window.__campo && window.__campo.on())
                : false;
      const l =
        c[0] === 'scontro' && stato && stato.on
          ? `Round ${stato.round || 1}`
          : c[0] === 'cles'
            ? CLM.label()
            : c[0] === 'lnk'
              ? `Collegati ${liveN()}/${PG.length}`
              : c[2];
      b.classList.toggle('on', on);
      b.classList.toggle('live', live && !on);
      if (c[0] === 'lnk') b.classList.toggle('lnkw', liveN() < PG.length);
      if (b.getAttribute('aria-expanded') !== String(on)) b.setAttribute('aria-expanded', on);
      const sp = b.lastChild;
      if (sp.textContent !== l) sp.textContent = l;
    });
    const w = Math.min(WID[panel] || 480, Math.max(480, innerWidth - 104 - 560));
    document.documentElement.style.setProperty('--cw', `${w}px`);
    posto(w);
    if (panel !== wasP) {
      const first = !wasP;
      wasP = panel;
      CASS.hidden = !panel;
      document.body.classList.toggle('cassa', !!panel);
      CASS.scrollTop = 0;
      CASS.classList.remove('nuovo');
      if (panel && first) {
        void CASS.offsetWidth;
        CASS.classList.add('nuovo');
      }
      testa();
      dispatchEvent(new Event('resize'));
    }
  }
  // nelle altre sezioni il cassetto si affianca solo se resta abbastanza posto per leggere: se no ci passa sopra
  const NEED = {tavolo: 380, sessioni: 560, codex: 900, mappa: 760, biblioteca: 760};
  function posto(w) {
    const p = location.hash.slice(1).split('/')[0] || 'tavolo';
    document.body.classList.toggle('sopra', innerWidth - 104 - w < (NEED[p] || 380));
  }
  addEventListener('eco-pane', () => {
    if (panel) shell();
  });
  // la testata scorre in parte via sugli schermi stretti: la colonna comincia sempre dove finisce lei
  let hT = -1;
  function testa() {
    const b = Math.max(0, Math.round($('.top').getBoundingClientRect().bottom));
    if (b !== hT) {
      hT = b;
      document.documentElement.style.setProperty('--testa', `${b}px`);
    }
  }
  addEventListener('scroll', testa, {passive: true});
  addEventListener('resize', () => {
    testa();
    if (panel) shell();
  });
  if (window.ResizeObserver) new ResizeObserver(testa).observe($('.top'));
  testa();
  const openP = p => {
    panel = p;
    if (!p) comp = null;
    draw();
  };
  RAIL.addEventListener('click', e => {
    const t = e.target.closest('[data-p]');
    if (t) openP(panel === t.dataset.p ? '' : t.dataset.p);
  });
  CASS.querySelector('#cassx').addEventListener('click', () => {
    const b = RAIL.querySelector(`[data-p="${panel}"]`);
    openP('');
    if (b) b.focus({preventScroll: true});
  });
  // con uno scontro in corso e un altro comando aperto, di chi è il turno resta in cima
  function strip() {
    const o = stato.order || [],
      c = o[stato.turn];
    return (
      `<div class="strip"><span>Round ${stato.round || 1}` +
      (c ? ` · tocca a <b>${esc(c.n)}</b>` : '') +
      '</span><button class="bt ghost" type="button" data-p="scontro">Torna allo scontro</button><button class="bt gold" type="button" data-c="next">Turno successivo</button></div>'
    );
  }

  // ------- disegno
  // si ridisegna solo se qualcosa è cambiato davvero: gli aggiornamenti dei telefoni non disturbano chi scrive o ha un menu aperto
  let lastH = null;
  function draw() {
    if (stato && stato.on) {
      if (!onSeen) {
        onSeen = 1;
        if (!panel) panel = 'scontro';
      }
    } else onSeen = 0;
    shell();
    let h = '';
    NEM.turno();
    if (panel === 'scontro') h += fight();
    else if (panel && stato && stato.on) h += strip();
    if (panel === 'tiro') h += tiro();
    if (panel === 'msg') h += posta();
    if (panel === 'falo') h += falo();
    if (panel === 'cles') h += CLM.html();
    if (panel === 'lnk') h += colleg();
    if (panel === 'lv') h += livello();
    if (panel === 'fine') {
      wantSer();
      h += fine();
    }
    const hk = `${panel}|${h}`;
    if (hk === lastH) return;
    lastH = hk;
    const keep = saveForm();
    R.innerHTML = h;
    restoreForm(keep);
    rearm();
    CLM.tick(R, RAIL);
    if (panel === 'scontro') NEM.after();
    if (img) {
      const p = $('#mprev');
      if (p && !p.firstChild) {
        p.innerHTML = '<img alt="">';
        p.firstChild.src = img;
      }
    }
    dispatchEvent(new CustomEvent('eco-regia', {detail: {panel}}));
  }
  // le conferme in due tocchi restano armate anche se nel frattempo lo schermo si aggiorna
  const ARM = {},
    akey = t => {
      if (t.id) return `#${t.id}`;
      const k = Object.keys(t.dataset)[0];
      return k
        ? '[data-' + k.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`) + '="' + String(t.dataset[k]).replace(/"/g, '\\"') + '"]'
        : 'button';
    };
  function confirmed(t, txt, back) {
    const k = akey(t);
    if (ARM[k] && ARM[k].u > Date.now()) {
      delete ARM[k];
      return true;
    }
    ARM[k] = {u: Date.now() + 3500, txt};
    t.classList.add('armed');
    t.textContent = txt;
    setTimeout(() => {
      if (ARM[k] && ARM[k].u <= Date.now() + 60) {
        delete ARM[k];
        const b = R.querySelector(k);
        if (b) {
          b.classList.remove('armed');
          b.textContent = back;
        }
      }
    }, 3600);
    return false;
  }
  function rearm() {
    for (const k in ARM) {
      if (ARM[k].u <= Date.now()) {
        delete ARM[k];
        continue;
      }
      const b = R.querySelector(k);
      if (b) {
        b.classList.add('armed');
        b.textContent = ARM[k].txt;
      }
    }
  }
  // i campi aperti non si perdono quando arrivano aggiornamenti
  function saveForm() {
    const o = {},
      act = document.activeElement;
    R.querySelectorAll('[data-f]').forEach(e => {
      if (e.dataset.f.startsWith('ini:') && e !== act) return;
      o[e.dataset.f] = e.type === 'checkbox' ? e.checked : e.value;
    });
    const a = document.activeElement;
    let c = null;
    try {
      if (a && a.dataset && a.dataset.f && a.selectionStart != null) c = [a.selectionStart, a.selectionEnd, a.scrollTop];
    } catch (x) {}
    return {o, f: a && a.dataset ? a.dataset.f : null, c};
  }
  function restoreForm(k) {
    R.querySelectorAll('[data-f]').forEach(e => {
      if (k.o[e.dataset.f] !== undefined && e.type !== 'file') {
        if (e.type === 'checkbox') e.checked = k.o[e.dataset.f];
        else e.value = k.o[e.dataset.f];
      }
    });
    if (k.f) {
      const e = R.querySelector(`[data-f="${k.f}"]`);
      if (e) {
        e.focus({preventScroll: true});
        if (k.c)
          try {
            e.setSelectionRange(k.c[0], k.c[1]);
            e.scrollTop = k.c[2];
          } catch (x) {}
      }
    }
    syncDet();
  }
  const tgt = new Set(PG.map(p => p.id));
  let halfDmg = true;
  const dmgOf = (r, v) => (!r.dmg || !r.dc ? 0 : v >= r.dc ? (r.half ? Math.floor(r.dmg / 2) : 0) : r.dmg);
  const reqHTML = (r, solo) => {
    const a = ans[r.id] || {};
    return (
      '<div class="rq">' +
      (solo
        ? ''
        : `<div class="h"><b>${esc(what(r))}</b>` +
          (r.dc ? ` · CD ${r.dc}` : '') +
          (r.dmg ? ` · ${r.dmg} danni` + (r.half ? ', metà se riesce' : '') : '') +
          ` · ${ago(r.at)}</div>`) +
      '<div class="v">' +
      (r.a || [])
        .map(id => {
          const x = a[id];
          if (!x)
            return `<span class="pill w">${esc(short(id))} …<input type="number" inputmode="numeric" data-f="man:${esc(r.id)}:${esc(id)}" placeholder="a voce" aria-label="Il risultato detto da ${esc(short(id))}"><button type="button" data-man="${esc(r.id)}|${esc(id)}">Segna</button></span>`;
          const ok = x.f ? false : r.dc ? x.v >= r.dc : null;
          return (
            '<span class="pill' +
            (ok === true ? ' ok' : ok === false ? ' no' : '') +
            `">${esc(short(id))}<b>` +
            (x.f ? '✕' : x.v) +
            '</b>' +
            (x.f ? '<i>fallito in automatico</i>' : '') +
            (x.n === 20 ? ' · 20 naturale' : x.n === 1 ? ' · 1 naturale' : '') +
            (x.m ? '<i>a voce</i>' : x.d ? '<i>dadi veri</i>' : '') +
            (r.dmg ? '<i class="dm">' + (dmgOf(r, x.v) ? `−${dmgOf(r, x.v)} PF` : 'nessun danno') + '</i>' : '') +
            '</span>'
          );
        })
        .join('') +
      '</div></div>'
    );
  };
  function tiro() {
    let h =
      '<div class="pan"><h3>Chiedi un tiro</h3><div class="frm"><select data-f="tt" class="grow" aria-label="Che tiro"><option value="save">Tiro salvezza</option><option value="skill">Abilità</option><option value="check">Caratteristica</option><option value="init">Iniziativa</option></select>';
    h +=
      '<select data-f="ab" class="grow" aria-label="Caratteristica">' +
      AB.map(a => `<option value="${a[0]}">${a[1]}</option>`).join('') +
      '</select><select data-f="sk" class="grow" aria-label="Abilità">' +
      SK.map(s => `<option>${s}</option>`).join('') +
      '</select>';
    h += '<input type="number" data-f="cd" placeholder="CD" min="1" max="40" aria-label="Classe Difficoltà"></div>';
    h +=
      '<div class="frm frr"><span class="lab">A chi</span>' +
      PG.map(p => '<span class="ck' + (tgt.has(p.id) ? ' on' : '') + `" data-t="${p.id}">${esc(p.short)}</span>`).join('') +
      '</div>';
    // un tiro salvezza può portare danni: chi fallisce li prende interi, chi riesce la metà (o niente); i telefoni li applicano da soli
    h +=
      '<div class="frm frr"><span class="sdn"><input type="number" data-f="dg" placeholder="Danni" min="1" max="999" aria-label="Danni se fallisce il tiro salvezza" title="Danni a chi fallisce il tiro salvezza"><label class="ck' +
      (halfDmg ? ' on' : '') +
      '" data-half="1" title="Chi riesce prende metà danni">metà se riesce</label></span><button class="bt gold" id="chiedi" type="button">Chiedi il tiro</button></div>';
    const last = reqs.slice(0, 4);
    if (last.length)
      h +=
        '<div class="res">' +
        last.map(r => reqHTML(r)).join('') +
        '</div><p class="note">Chi tira con i dadi veri può segnare il numero dal telefono. Se non lo fa, scrivi tu il risultato che ti dice e premi «Segna».</p>';
    return `${h}</div>`;
  }
  // il risultato detto a voce da chi tira con i dadi veri: lo segna il master
  function manual(k, dove) {
    const [rq, id] = k.split('|'),
      i = (dove || R).querySelector(`[data-f="man:${rq}:${id}"]`),
      v = i ? parseInt(i.value, 10) : NaN;
    if (isNaN(v)) {
      if (i) i.focus();
      return;
    }
    ans[rq] = Object.assign({}, ans[rq] || {}, {[id]: {v, at: Date.now(), m: 1}});
    if (i) i.value = '';
    draw();
    dispatchEvent(new Event('eco-risposte'));
    F.setDoc(D('risposte', rq), {[id]: {v, at: Date.now(), m: 1}}, {merge: true}).catch(() =>
      note('Il risultato non è stato salvato: riprova.', 1)
    );
    const rr = reqs.find(x => x.id === rq),
      dn = rr ? dmgOf(rr, v) : 0;
    if (dn > 0)
      sendCmd(F, db, id, {op: 'hp', t: 'dmg', n: dn, why: 'TS ' + (v >= rr.dc ? 'riuscito: metà danni' : 'fallito')})[1].catch(() => {});
  }
  R.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key === 'Enter' && t.dataset && t.dataset.pgv) {
      e.preventDefault();
      const b = R.querySelector('[data-' + (e.shiftKey ? 'pgh' : 'pgd') + `="${t.dataset.pgv}"]`);
      if (b) b.click();
      return;
    }
  });
  R.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key === 'Enter' && t.dataset && t.dataset.f && t.dataset.f.startsWith('man:')) {
      e.preventDefault();
      const [, rq, id] = t.dataset.f.split(':');
      manual(`${rq}|${id}`);
    }
  });
  // gli stessi campi, quando il risultato si legge in un altro pannello (generatore)
  CASS.addEventListener('click', e => {
    const b = e.target.closest('[data-man]');
    if (b && !R.contains(b)) manual(b.dataset.man, b.closest('.rq'));
  });
  CASS.addEventListener('keydown', e => {
    const t = e.target,
      f = t.dataset && t.dataset.f;
    if (e.key === 'Enter' && f && f.startsWith('man:') && !R.contains(t)) {
      e.preventDefault();
      const [, rq, id] = f.split(':');
      manual(`${rq}|${id}`, t.closest('.rq'));
    }
  });
  function syncDet() {
    const t = R.querySelector('[data-f="tt"]');
    if (!t) return;
    const ab = R.querySelector('[data-f="ab"]'),
      sk = R.querySelector('[data-f="sk"]');
    ab.style.display = t.value === 'save' || t.value === 'check' ? '' : 'none';
    sk.style.display = t.value === 'skill' ? '' : 'none';
    const d = R.querySelector('.sdn');
    if (d) d.style.display = t.value === 'save' ? '' : 'none';
  }
  function hpOf(e) {
    const n = nem[e.id.slice(3)];
    return n || null;
  }
  // ------- condizioni e stati
  const nameOf = id => {
    const e = stato && stato.order && stato.order.find(x => x.id === id);
    return e ? e.n : id && id.startsWith('pg:') ? short(id.slice(3)) : '?';
  };
  const sumOf = id => (id && id.startsWith('pg:') && pg[id.slice(3)] && pg[id.slice(3)].sum) || null;
  const cl = () => (stato.order || []).map(e => Object.assign({}, e, {cd: (e.cd || []).map(x => Object.assign({}, x))}));
  function condsOf(e) {
    const out = [],
      cd = e.cd || [];
    if (e.id.startsWith('pg:')) {
      const s = sumOf(e.id) || {},
        sc = s.cond || [];
      sc.forEach(c => out.push({c, x: cd.find(x => x.c === c), sh: 1}));
      cd.filter(x => SHEET.has(x.c) && sc.indexOf(x.c) < 0).forEach(x => out.push({c: x.c, x}));
      if (s.conc) out.push({c: 'Concentrazione', l: s.conc, sh: 1});
      cd.filter(x => !SHEET.has(x.c) && !(x.c === 'Concentrazione' && s.conc)).forEach(x => out.push({c: x.c, x}));
    } else cd.forEach(x => out.push({c: x.c, x}));
    return out;
  }
  function chips(e) {
    const L = condsOf(e);
    if (!L.length) return '';
    return (
      '<div class="cds">' +
      L.map(o => {
        const info = [(o.x && o.x.src) || o.l || '', o.x ? durTxt(o.x, nameOf, true) : ''].filter(Boolean).join(' · ');
        return (
          `<span class="cdc" style="--k:${colOf(o.c)}" title="${esc(info)}">${icon(o.c, 15)}${esc(o.c)}` +
          (info ? `<small>${esc(info)}</small>` : '') +
          '<button type="button" data-cx="' +
          esc(`${e.id}|${o.c}|` + (o.x ? o.x.i : '')) +
          `" aria-label="Togli ${esc(o.c)}">✕</button></span>`
        );
      }).join('') +
      '</div>'
    );
  }
  // toglie una condizione; se era una concentrazione, cadono anche gli effetti che ne dipendono
  function dropIn(o, who, i, push) {
    const e = o.find(x => x.id === who);
    if (!e || !e.cd) return o;
    const x = e.cd.find(y => y.i === i);
    if (!x) return o;
    e.cd = e.cd.filter(y => y.i !== i);
    if (who.startsWith('pg:') && x.p && SHEET.has(x.c)) push.push([who.slice(3), x.c, false]);
    if (x.c === 'Concentrazione') o = dropLinked(o, who, push);
    return o;
  }
  function dropLinked(o, co, push) {
    o.forEach(e => {
      (e.cd || [])
        .filter(y => y.co === co)
        .forEach(y => {
          o = dropIn(o, e.id, y.i, push);
        });
    });
    return o;
  }
  const cleanPend = (o, P) =>
    (P || []).filter(p => {
      const e = o.find(x => x.id === p.who);
      return e && (e.cd || []).some(x => x.i === p.ci);
    });
  function pushAll(L) {
    L.forEach(([p, c, on, src]) => F.setDoc(D('effetti', rid()), {pg: p, c, on, src: src || '', at: Date.now()}).catch(() => {}));
  }
  function commit(o, pend, extra) {
    if (JSON.stringify(o) === JSON.stringify(stato.order) && JSON.stringify(pend || []) === JSON.stringify(stato.pend || []) && !extra)
      return;
    write(Object.assign({order: o, pend: cleanPend(o, pend)}, extra || {}));
  }
  // alla fine del turno di qualcuno: round che scendono, tiri salvezza da fare, effetti «fino alla fine del prossimo turno»
  function endTurn(id) {
    let o = cl();
    const push = [],
      pend = (stato.pend || []).slice();
    o.forEach(e => {
      (e.cd || []).slice().forEach(x => {
        if (x.fi === id) {
          if (x.sk) x.sk = 0;
          else o = dropIn(o, e.id, x.i, push);
        }
      });
    });
    const e = o.find(x => x.id === id);
    if (e && e.cd)
      e.cd.slice().forEach(x => {
        if (x.ts && x.ts.cd && !pend.some(q => q.who === id && q.ci === x.i)) {
          const p = {id: rid(), who: id, k: 'ts', ci: x.i, cn: x.c, ab: x.ts.ab, cd: x.ts.cd};
          if (id.startsWith('pg:')) {
            p.rq = rid();
            F.setDoc(D('richieste', p.rq), {t: 'save', ab: x.ts.ab, dc: x.ts.cd, a: [id.slice(3)], at: Date.now(), why: x.c}).catch(
              () => {}
            );
          }
          pend.push(p);
        }
        if (x.n) {
          x.n--;
          if (x.n <= 0) o = dropIn(o, id, x.i, push);
        }
      });
    pushAll(push);
    return {o, pend: cleanPend(o, pend)};
  }
  function afterDamage(id, v, hp) {
    if (!stato || !stato.on) return;
    let o = cl();
    const push = [],
      pend = (stato.pend || []).slice(),
      e = o.find(x => x.id === id);
    if (!e) return;
    (e.cd || [])
      .filter(x => x.dm)
      .forEach(x => {
        o = dropIn(o, id, x.i, push);
      });
    const c = ((o.find(x => x.id === id) || {}).cd || []).find(x => x.c === 'Concentrazione');
    if (c) {
      if (hp <= 0) o = dropIn(o, id, c.i, push);
      else pend.push({id: rid(), who: id, k: 'conc', ci: c.i, cn: 'Concentrazione', ab: 'cos', cd: Math.max(10, Math.floor(v / 2))});
    }
    commit(o, pend);
    pushAll(push);
  }
  function resolve(pid, ok, how) {
    const P = stato.pend || [],
      p = P.find(x => x.id === pid);
    if (!p) return;
    let o = cl();
    const push = [],
      nm = nameOf(p.who);
    if (ok) {
      if (p.k !== 'conc') o = dropIn(o, p.who, p.ci, push);
    } else if (p.k === 'conc') o = dropIn(o, p.who, p.ci, push);
    clog.unshift(
      nm +
        (how ? ` (${how})` : '') +
        ': ' +
        (ok ? 'riuscito' : 'fallito') +
        (p.k === 'conc' ? (ok ? ', resta concentrato' : ', perde la concentrazione') : ok ? `, ${p.cn} termina` : `, resta ${p.cn}`)
    );
    clog = clog.slice(0, 3);
    commit(
      o,
      P.filter(x => x.id !== pid),
      {}
    );
    pushAll(push);
  }
  const svOf = (id, ab) => {
    const t = (nem[id] || {}).tsb || {};
    return t[ab] != null ? t[ab] : NEM.sv(id, ab);
  };
  function pendHTML() {
    const P = stato.pend || [];
    if (!P.length && !clog.length) return '';
    return (
      '<div class="pq">' +
      P.map(p => {
        const isPg = p.who.startsWith('pg:'),
          b = isPg ? null : svOf(p.who.slice(3), p.ab);
        return (
          `<div class="pi"><div class="tx"><b>${esc(nameOf(p.who))}</b> · TS su ${esc(CABN[p.ab] || '')} CD ${p.cd} · ` +
          (p.k === 'conc' ? 'per restare concentrato' : `contro ${esc(p.cn)}`) +
          (p.rq ? '<small>il tiro arriva dal suo telefono</small>' : '') +
          '</div>' +
          (isPg
            ? ''
            : `<input type="number" data-f="pb:${esc(p.id)}" placeholder="bonus" value="` +
              (b != null ? b : '') +
              `" aria-label="Bonus al tiro salvezza"><button class="bt" type="button" data-pr="${esc(p.id)}">Tira</button>`) +
          `<button class="bt ghost" type="button" data-pok="${esc(p.id)}">Riuscito</button><button class="bt ghost" type="button" data-pko="${esc(p.id)}">Fallito</button></div>`
        );
      }).join('') +
      clog
        .map(l =>
          typeof l === 'string'
            ? `<p class="note">${esc(l)}</p>`
            : `<p class="note">${esc(l.t)}` +
              (l.u && !l.done
                ? ` <button class="bt ghost cu" type="button" data-cundo="${esc(l.u)}">Annulla</button>`
                : l.done
                  ? ' · annullato'
                  : '') +
              '</p>'
        )
        .join('') +
      '</div>'
    );
  }
  function compHTML() {
    const o = stato.order,
      cur = o[stato.turn],
      by = cur ? cur.id : '';
    return (
      '<div class="cmp">' +
      '<div class="crow"><span class="lb">Su</span>' +
      o.map(e => '<span class="ck tg' + (comp.t.has(e.id) ? ' on' : '') + `" data-ct="${esc(e.id)}">${esc(e.n)}</span>`).join('') +
      '</div>' +
      '<div class="crow"><span class="lb">Da</span><select data-f="cby" aria-label="Chi la causa">' +
      o.map(e => `<option value="${esc(e.id)}"` + (e.id === by ? ' selected' : '') + `>${esc(e.n)}</option>`).join('') +
      '<option value="">nessuno</option></select>' +
      '<select data-f="cpre" aria-label="Incantesimo o capacità"><option value="">Incantesimo o capacità…</option>' +
      PRESET.map(p => `<option>${esc(p.n)}</option>`).join('') +
      '</select></div>' +
      '<div class="cgrid">' +
      CONDS.concat(STATI)
        .map(
          c =>
            '<button type="button" class="cc' +
            (comp.c.has(c[0]) ? ' on' : '') +
            `" data-cc="${esc(c[0])}" style="--k:${colOf(c[0])}" title="${esc(c[1])}">${icon(c[0], 18)}<span>${esc(c[0])}</span></button>`
        )
        .join('') +
      '</div>' +
      '<div class="crow"><input class="grow" data-f="cx" maxlength="40" placeholder="Un altro stato, per esempio In fiamme" aria-label="Un altro stato"></div>' +
      '<div class="crow"><span class="lb">Durata</span>' +
      [
        ['sem', 'Finché la tolgo'],
        ['rnd', 'Per'],
        ['fi', 'Fino alla fine del prossimo turno di chi la causa']
      ]
        .map(
          ([k, l]) =>
            '<label class="rd' +
            (comp.du === k ? ' on' : '') +
            `"><input type="radio" name="cdu" data-cdu="${k}"` +
            (comp.du === k ? ' checked' : '') +
            `>${l}` +
            (k === 'rnd' ? ' <input type="number" data-f="cn" value="10" min="1" max="100" aria-label="Quanti round"> round' : '') +
            '</label>'
        )
        .join('') +
      '</div>' +
      '<div class="crow"><label class="rd"><input type="checkbox" data-f="cts">Tiro salvezza a fine turno su</label><select data-f="cab" aria-label="Caratteristica">' +
      CAB.map(a => `<option value="${a[0]}">${a[1]}</option>`).join('') +
      '</select><input type="number" data-f="ccd" placeholder="CD" min="1" max="40" aria-label="CD"></div>' +
      '<div class="crow"><label class="rd"><input type="checkbox" data-f="cco">Dura finché chi la causa si concentra</label><label class="rd"><input type="checkbox" data-f="cdm">Finisce se subisce danni</label></div>' +
      '<div class="crow end"><button type="button" class="bt ghost" data-cclose>Annulla</button><button type="button" class="bt gold" data-capply>Applica</button></div></div>'
    );
  }
  // i nemici già incontrati: PF, CA e iniziativa tornano da soli quando se ne riscrive il nome (restano su questo computer)
  const NK = 'eco-nemici',
    nkey = n =>
      String(n || '')
        .trim()
        .toLowerCase()
        .replace(/\s+\d+$/, '');
  const known = () => {
    try {
      return JSON.parse(localStorage.getItem(NK) || '{}') || {};
    } catch (e) {
      return {};
    }
  };
  function setF(f, v) {
    const e = R.querySelector(`[data-f="${f}"]`);
    if (!e) return;
    if (e.type === 'checkbox') e.checked = !!v;
    else e.value = v;
  }
  function getF(f) {
    const e = R.querySelector(`[data-f="${f}"]`);
    return e ? (e.type === 'checkbox' ? e.checked : e.value.trim()) : '';
  }
  function preset(n) {
    const p = PRESET.find(x => x.n === n);
    if (!p || !comp) return;
    comp.c = new Set(p.c);
    comp.du = p.r ? 'rnd' : p.fi ? 'fi' : 'sem';
    setF('cn', p.r || 10);
    setF('cts', !!p.ts);
    if (p.ts) setF('cab', p.ts);
    setF('cco', !!p.co);
    setF('cdm', !!p.dm);
    const s = sumOf(getF('cby'));
    if (p.ts && s && s.dc) setF('ccd', s.dc);
    draw();
  }
  function applyComp() {
    const names = [...comp.c],
      cx = getF('cx');
    if (cx) names.push(cx.slice(0, 40));
    if (!names.length || !comp.t.size) return;
    const by = getF('cby'),
      pre = PRESET.find(p => p.n === getF('cpre')),
      src = pre ? pre.n : '',
      now = Date.now(),
      cur = stato.order[stato.turn];
    const n = comp.du === 'rnd' ? Math.max(1, Math.min(100, +getF('cn') || 1)) : 0,
      fi = comp.du === 'fi' && by ? by : '',
      ts = getF('cts') && +getF('ccd') ? {ab: getF('cab'), cd: +getF('ccd')} : null,
      co = getF('cco') && by ? by : '',
      dm = getF('cdm');
    let o = cl();
    const push = [];
    if (co && !co.startsWith('pg:')) {
      let ce = o.find(x => x.id === co);
      const old = ce && ce.cd.find(x => x.c === 'Concentrazione');
      if (old && old.src !== src) o = dropIn(o, co, old.i, push);
      ce = o.find(x => x.id === co);
      if (ce && !ce.cd.some(x => x.c === 'Concentrazione')) ce.cd.push({i: rid(), c: 'Concentrazione', src, at: now});
    }
    comp.t.forEach(id => {
      const e = o.find(x => x.id === id);
      if (!e) return;
      names.forEach(c => {
        const ex = e.cd.find(x => x.c === c),
          it = {i: ex ? ex.i : rid(), c, at: now};
        if (n) it.n = n;
        if (ts) it.ts = ts;
        if (fi) {
          it.fi = fi;
          if (cur && cur.id === fi) it.sk = 1;
        }
        if (co && co !== id) it.co = co;
        if (dm) it.dm = 1;
        if (src) it.src = src;
        if (id.startsWith('pg:') && SHEET.has(c)) {
          it.p = 1;
          push.push([id.slice(3), c, true, src]);
        }
        if (ex) {
          Object.keys(ex).forEach(k => delete ex[k]);
          Object.assign(ex, it);
        } else e.cd.push(it);
      });
    });
    comp = null;
    commit(o, stato.pend || [], {});
    pushAll(push);
  }
  function removeChip(id, c, i) {
    let o = cl();
    const push = [];
    const e = o.find(x => x.id === id);
    if (!e) return;
    if (i) o = dropIn(o, id, i, push);
    if (id.startsWith('pg:')) {
      if (SHEET.has(c) && !push.some(p => p[1] === c)) push.push([id.slice(3), c, false]);
      if (c === 'Concentrazione') {
        push.push([id.slice(3), c, false]);
        o = dropLinked(o, id, push);
      }
    }
    commit(o, stato.pend || [], {});
    pushAll(push);
  }
  // al tavolo: chi ha la scheda aperta da meno di dieci minuti (se nessuno, tutti: si sta provando)
  const present = () => {
    const h = PG.filter(p => pg[p.id] && pg[p.id].seen && Date.now() - pg[p.id].seen < 10 * 60e3);
    return h.length ? h : PG;
  };
  let addO = false;
  // il master al computer: scorciatoie da tastiera (mai mentre scrive in un campo)
  document.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    const tg = e.target;
    // nella ricerca di incantesimi e oggetti Esc prima svuota il campo, poi chiude
    if (
      tg &&
      (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) &&
      !(e.key === 'Escape' && tg.classList.contains('mgq') && !tg.value)
    )
      return;
    // le frecce e lo spazio nelle altre sezioni servono a scorrere: lì il turno passa solo con N e P
    const pt = document.getElementById('p-tavolo'),
      tav = pt && !pt.hidden;
    const k = (e.key || '').toLowerCase();
    if (stato && stato.on && (k === 'n' || (tav && (k === 'arrowright' || k === ' ')))) {
      e.preventDefault();
      step(1);
      return;
    }
    if (stato && stato.on && (k === 'p' || (tav && k === 'arrowleft'))) {
      e.preventDefault();
      step(-1);
      return;
    }
    const map = {
      t: 'tiro',
      s: 'scontro',
      k: 'campo',
      m: 'msg',
      i: 'mag',
      o: 'ogg',
      b: 'bes',
      r: 'reg',
      g: 'gen',
      f: 'falo',
      l: 'lv',
      c: 'lnk'
    };
    if (map[k]) {
      e.preventDefault();
      openP(panel === map[k] ? '' : map[k]);
      return;
    }
    // Esc torna allo scontro, se ce n'è uno in corso, e poi chiude
    if (k === 'escape' && panel) openP(stato && stato.on && panel !== 'scontro' ? 'scontro' : '');
  });
  const vita = (v, m) => {
    const p = m ? Math.max(0, Math.min(100, (100 * v) / m)) : 0;
    return '<i class="hb' + (p > 50 ? '' : p > 25 ? ' md' : ' lo') + `"><u style="width:${p}%"></u></i>`;
  };
  // il campo di battaglia si prepara da qui, se non c'è ancora
  const campoV = () =>
    window.__campo && window.__campo.on() && !window.__campo.visibile()
      ? '<button class="bt gold" type="button" data-cmv>Apri il campo e muovi i nemici</button>'
      : '';
  const campoH = () =>
    window.__campo && !window.__campo.on()
      ? '<p class="fz" style="margin:12px 0 0"><button type="button" class="bt" data-cmp>Prepara il campo di battaglia</button></p>'
      : '';
  function fight() {
    const k = getKey();
    let h = '<div class="pan">';
    if (!(stato && stato.on))
      return `${h}<h3>Scontro</h3>${NEM.form()}${NEM.campo()}` + (NEM.has() ? campoH() + NEM.pronti() : '') + '</div>';
    const o = stato.order || [];
    h += `<div class="rnd"><b>Round ${stato.round || 1}</b><button class="bt ghost" data-c="prev" type="button" title="Tasto P o freccia sinistra">Indietro</button><button class="bt gold" data-c="next" type="button" title="Tasto N o freccia destra">Turno successivo</button></div>${pendHTML()}${NEM.capi()}<div class="trk">`;
    o.forEach((e, i) => {
      const isPg = e.id.startsWith('pg:'),
        isAl = e.id.startsWith('al:'),
        s = isPg && pg[e.id.slice(3)] && pg[e.id.slice(3)].sum,
        n = !isPg && hpOf(e);
      let sub = '',
        cls = '',
        bar = '';
      if (s) {
        sub = `<b>${Math.max(0, s.hp | 0)}</b> / ${s.hpM} PF · CA ${s.ac}`;
        bar = vita(s.hp | 0, s.hpM);
        if (s.hp <= 0) cls = ' bad';
      } else if (n && (n.hpM || n.ca)) {
        sub = (n.hpM ? `<b>${Math.max(0, n.hp)}</b> / ${n.hpM} PF` : '') + (n.ca ? (n.hpM ? ' · ' : '') + `CA ${n.ca}` : '');
        if (n.hpM) bar = vita(n.hp, n.hpM);
      } else if (!isPg && !k) sub = 'i punti ferita si vedono con la parola del master';
      const dead = !isPg && n && n.hpM && n.hp <= 0,
        op = !isPg && NEM.isOpen(e.id),
        id = esc(isPg ? e.id.slice(3) : e.id);
      h +=
        '<div class="tr f-' +
        (isPg ? 'pg' : isAl ? 'al' : 'en') +
        (i === stato.turn ? ' cur' : '') +
        (dead ? ' dead' : '') +
        (op ? ' op' : '') +
        '"><input type="number" value="' +
        (e.ini == null ? '' : e.ini) +
        `" data-ini="${esc(e.id)}" data-f="ini:${esc(e.id)}" aria-label="Iniziativa di ${esc(e.n)}"><div class="nm"><b>${esc(e.n)}` +
        (isAl ? '<span class="tag">alleato</span>' : '') +
        '</b>' +
        (sub ? `<small class="${cls.trim()}">${sub}</small>` : '') +
        `${bar}${chips(e)}</div>`;
      // anche i personaggi si colpiscono da qui: il danno arriva sul telefono, che fa i conti e permette di annullare
      if (isPg ? s : k || (n && n.hpM))
        h +=
          '<div class="hp"><input type="number" min="1" placeholder="PF" data-' +
          (isPg ? 'pgv' : 'hpv') +
          `="${id}" data-f="` +
          (isPg ? 'pgv' : 'hpv') +
          `:${id}" aria-label="Punti ferita da togliere o ridare"><button class="bt" data-` +
          (isPg ? 'pgd' : 'dmg') +
          `="${id}" type="button">Danno</button><button class="bt ghost" data-` +
          (isPg ? 'pgh' : 'heal') +
          `="${id}" type="button">Cura</button></div>`;
      else h += '<span></span>';
      h +=
        '<div class="act">' +
        (isPg
          ? ''
          : '<button class="ib' +
            (op ? ' on' : '') +
            `" data-nop="${esc(e.id)}" type="button" aria-expanded="${op}" title="Attacchi e scheda" aria-label="Attacchi e scheda di ${esc(e.n)}">${gi('attacco')}</button>`) +
        '<button class="ib cnd' +
        (comp && comp.row === e.id ? ' on' : '') +
        `" data-cnd="${esc(e.id)}" type="button" title="Condizioni" aria-label="Condizioni di ${esc(e.n)}">${gi('stordito')}</button><button class="x" data-rm="${esc(e.id)}" title="Togli dallo scontro" aria-label="Togli ${esc(e.n)}" type="button">✕</button></div></div>`;
      if (comp && comp.row === e.id) h += compHTML();
      if (op) h += NEM.sheet(e);
    });
    h += '</div>';
    const out = PG.filter(p => !o.some(e => e.id === `pg:${p.id}`));
    h +=
      '<div class="fz">' +
      out.map(p => `<button class="bt ghost" type="button" data-addpg="${p.id}">+ ${esc(p.short)}</button>`).join('') +
      '<button class="bt' +
      (addO ? ' on' : '') +
      `" type="button" id="addo" aria-expanded="${addO}">` +
      (addO ? 'Basta così' : 'Arriva qualcuno') +
      '</button>' +
      (window.__campo && !window.__campo.on() ? '<button class="bt ghost" type="button" data-cmp>Prepara il campo</button>' : '') +
      `${campoV()}<button class="bt ghost" type="button" data-prv>Come andrà a finire?</button><button class="bt ghost" data-c="end" type="button" style="margin-left:auto">Fine dello scontro</button></div>`;
    if (addO) h += `<div class="addo">${NEM.form()}</div>`;
    return h + NEM.esito() + '</div>';
  }
  function posta() {
    const seg =
      '<div class="pseg"><button class="bt' +
      (pmode === 'msg' ? ' on' : '') +
      '" data-pm="msg" type="button">Messaggio</button><button class="bt' +
      (pmode === 'doc' ? ' on' : '') +
      '" data-pm="doc" type="button">Documento</button></div>';
    if (pmode === 'doc') return `<div class="pan"><h3>Documento</h3>${seg}${ntH()}${DOCM.html()}</div>`;
    const k = getKey();
    let h =
      `<div class="pan"><h3>Messaggio</h3>${seg}<div class="frm"><select data-f="to"><option value="tutti">A tutti</option>` +
      PG.map(p => `<option value="${p.id}">Solo a ${esc(p.short)}</option>`).join('') +
      `</select><input class="grow" data-f="mt" placeholder="Titolo"><textarea data-f="mx" placeholder="Il testo, una lettera, un indizio"></textarea><label class="bt" style="cursor:pointer">Immagine<input type="file" accept="image/*" id="mimg" hidden></label><span class="prev" id="mprev"></span><button class="bt gold" id="invia" type="button">Invia</button></div>${ntH()}`;
    if (msgs.length)
      h +=
        '<div class="ml">' +
        msgs
          .slice(0, 12)
          .map(m => {
            const l = letti[m.id] || {};
            const ks = Object.keys(l),
              stt =
                m.to === 'tutti'
                  ? ks.length
                    ? `letto da ${ks.map(short).join(', ')}`
                    : 'non ancora letto'
                  : l[m.to]
                    ? 'letto'
                    : 'non ancora letto';
            const t = m.to === 'tutti' ? m.titolo : (copie[m.id] && copie[m.id].titolo) || 'messaggio riservato';
            return (
              `<div class="mi"><div class="tx"><b>${esc(t || 'Messaggio')}</b><small>` +
              (m.to === 'tutti' ? 'a tutti' : `solo a ${esc(short(m.to))}`) +
              ` · ${ago(m.at)} · ${esc(stt)}</small></div><button class="bt ghost" data-del="${esc(m.id)}" type="button">Elimina</button></div>`
            );
          })
          .join('') +
        '</div>';
    if (!k)
      h +=
        '<p class="note">Dei messaggi riservati qui resta solo il destinatario. Con la parola del master ne conservi anche il testo.</p>';
    return `${h}</div>`;
  }
  // ------- il falò: un riposo per tutto il gruppo, ogni scheda recupera da sola
  let fzT = new Set(PG.map(p => p.id)),
    fzL = false,
    FZ = null;
  // ---- il passaggio di livello: il master lo concede, ogni scheda mostra cosa cambia e il giocatore conferma
  let LVG = null,
    lvT = new Set(PG.map(p => p.id)),
    lvN = 0;
  const LVMAX = 5;
  const lvOf = id => {
    const d = pg[id];
    return (d && d.sum && d.sum.L) || null;
  };
  function livello() {
    const sel = PG.filter(p => lvT.has(p.id)),
      low = sel.length ? Math.min(...sel.map(p => lvOf(p.id) || 3)) : 3;
    const N = lvN && lvN > low && lvN <= LVMAX ? lvN : Math.min(LVMAX, low + 1),
      g = (LVG && LVG.pg) || {};
    let h =
      '<div class="pan"><h3>Passaggio di livello</h3><p class="note">Scegli chi sale e a quale livello. Ogni giocatore fa le sue scelte sulla scheda (punteggi o talento, incantesimi, suppliche) con i consigli per il suo ruolo, e conferma da sé; se il telefono è chiuso, glielo propone appena lo apre. Per correggere un errore usa «Riporta».</p>';
    h += PG.map(p => {
      const L = lvOf(p.id),
        x = g[p.id],
        st = x
          ? L != null && L >= x.L
            ? `<span class="lok">✓ è al livello ${L}</span>`
            : `<span class="lmu">livello ${x.L} concesso · deve ancora confermare</span> <button class="bt ghost" data-lvx="${p.id}" type="button">Ritira</button>`
          : '';
      const dn =
        L && L > 3 && !(x && !x.down && x.L > L)
          ? ` <button class="bt ghost" data-lvd="${p.id}" type="button">Riporta al ${L - 1}°</button>`
          : '';
      return (
        '<div class="lnr lvr"><span class="ck' +
        (lvT.has(p.id) ? ' on' : '') +
        `" data-lt="${p.id}">${esc(p.short)}</span><span class="lmu">` +
        (L ? `livello ${L}` : 'non ancora collegato') +
        '</span><span>' +
        (x && x.down ? '' : st) +
        `${dn}</span></div>`
      );
    }).join('');
    const can = low < LVMAX && sel.length;
    h +=
      '<div class="frm" style="margin-top:10px">' +
      (low < LVMAX
        ? [...Array(LVMAX - low).keys()]
            .map(i => low + 1 + i)
            .map(l => '<span class="ck' + (l === N ? ' on' : '') + `" data-lvn="${l}">Livello ${l}</span>`)
            .join('')
        : '') +
      '<button class="bt gold" id="lvgo" type="button"' +
      (can ? '' : ' disabled') +
      '>' +
      (can
        ? `Concedi il livello ${N}` + (sel.length < PG.length ? ' a ' + sel.map(p => esc(p.short)).join(', ') : ' a tutti')
        : sel.length
          ? 'Sono già al livello massimo delle schede'
          : 'Scegli chi sale') +
      '</button></div>';
    return `${h}</div>`;
  }
  function lvWrite(m) {
    LVG = Object.assign({}, LVG || {}, {pg: m, at: Date.now()});
    draw();
    F.setDoc(D('stato', 'livello'), {pg: m, at: Date.now()}).catch(() => {});
  }
  F.onSnapshot(
    D('stato', 'livello'),
    d => {
      LVG = d.exists() ? d.data() : null;
      if (panel === 'lv') draw();
    },
    () => {}
  );
  // ---- i collegamenti: chi c'è, da cosa, con quale versione; ricaricare a distanza; la prova del tavolo
  const chiama = () => {
    AP = {id: rid(), at: Date.now()};
    const p = F.setDoc(D('stato', 'appello'), AP);
    p.catch(() => {});
    return {id: AP.id, p};
  };
  const CT = creaControllo({
    F,
    D,
    PG,
    table,
    getKey,
    pg: () => pg,
    SCR: () => SCR,
    appello: chiama,
    draw: () => {
      if (panel === 'lnk') draw();
    }
  });
  const LIVE = 150e3,
    live = d => !!(d && d.seen && Date.now() - d.seen < LIVE),
    liveN = () => PG.filter(p => live(pg[p.id])).length;
  function lrow(id, name, d, rl) {
    const c = d && d.cli,
      ok = live(d),
      mid = !ok && d && d.seen && Date.now() - d.seen < 10 * 60e3;
    const st = ok
      ? 'collegato'
      : d && d.seen
        ? mid
          ? `visto ${ago(d.seen)}`
          : `non collegato · ultimo contatto ${ago(d.seen)}`
        : 'mai collegato';
    const L = latestV(),
      ver = !c || !c.v ? '' : c.v === L ? '<span class="lok">versione aggiornata</span>' : '<span class="lko">versione vecchia</span>';
    const ap =
      AP && Date.now() - (AP.at || 0) < 3 * 60e3
        ? d && d.app && d.app.id === AP.id
          ? d.app.t
            ? '<span class="lok">✓ ci sono</span>'
            : '<span class="lok">✓ ricevuta</span>'
          : '<span class="lmu">in attesa…</span>'
        : '';
    return (
      '<div class="lnr"><i class="ld ' +
      (ok ? 'ok' : mid ? 'mid' : 'off') +
      `"></i><div class="lnn"><b>${esc(name)}</b><small>${esc(st)}</small></div><div class="lnd">${esc(devTxt(c) || '—')}` +
      (ver ? `<br>${ver}` : '') +
      (d && d.err && Date.now() - (d.err.at || 0) < 12 * 3600e3
        ? `<br><span class="lko" title="${esc(d.err.m || '')}">` +
          (d.err.n > 1 ? `${d.err.n} errori` : 'un errore') +
          ` ${ago(d.err.at)}: ${esc(String(d.err.m || '').slice(0, 70))}</span>`
        : '') +
      `</div><div class="lna">${ap}</div><button class="bt ghost" type="button" data-rl="${esc(rl)}">Ricarica</button></div>`
    );
  }
  function colleg() {
    const fresh = AP && Date.now() - (AP.at || 0) < 3 * 60e3,
      n = fresh ? PG.filter(p => pg[p.id] && pg[p.id].app && pg[p.id].app.id === AP.id).length : 0,
      t = fresh ? PG.filter(p => pg[p.id] && pg[p.id].app && pg[p.id].app.id === AP.id && pg[p.id].app.t).length : 0;
    let h =
      '<div class="pan lnk"><h3>Collegamenti</h3><p class="lnh">Un giocatore è collegato se il suo telefono si è fatto sentire negli ultimi due minuti e mezzo. «Ricarica» fa ricaricare la sua pagina a distanza: serve quando è bloccato o ha una versione vecchia.</p>' +
      '<div class="fz"><button class="bt gold" type="button" id="ping">Prova tutto</button><button class="bt" type="button" id="rlall">Ricarica tutti</button>' +
      (fresh
        ? `<span class="lmu">Prova inviata ${ago(AP.at)}: ${n} su ${PG.length} l’hanno ricevuta, ${t}` +
          (t === 1 ? ' ha' : ' hanno') +
          ' risposto «Ci sono»</span>'
        : '<span class="lmu">Prima di giocare: prova tablet, telefoni, salvataggi, Scriba e trascrizione. Ai giocatori compare «Ci sei?».</span>') +
      `</div>${CT.html()}`;
    h += PG.map(p => lrow(p.id, p.short || p.name || p.id, pg[p.id], p.id)).join('');
    h += lrow('schermo', 'Schermo del tavolo', SCR, 'schermo');
    return `${h}</div>`;
  }
  function falo() {
    let h = '<div class="pan"><h3>Il falò</h3>';
    if (stato && stato.on) return `${h}<p class="note">Durante lo scontro non si riposa: chiudi prima lo scontro.</p></div>`;
    h +=
      '<div class="frm"><button type="button" class="ck' +
      (fzL ? '' : ' on') +
      '" data-fz="s">Riposo breve</button><button type="button" class="ck' +
      (fzL ? ' on' : '') +
      '" data-fz="l">Riposo lungo</button></div>';
    h +=
      '<div class="fz">' +
      PG.map(p => '<button type="button" class="ck' + (fzT.has(p.id) ? ' on' : '') + `" data-fzt="${p.id}">${esc(p.short)}</button>`).join(
        ''
      ) +
      '<button class="bt gold" id="fzgo" type="button">Accendi il falò</button></div>';
    if (FZ && FZ.id && Date.now() - (FZ.at || 0) < 3 * 3600e3) {
      const done = (FZ.a || []).filter(id => pg[id] && pg[id].falo === FZ.id).map(short),
        wait = (FZ.a || []).filter(id => !(pg[id] && pg[id].falo === FZ.id)).map(short);
      h +=
        '<p class="fzst">' +
        (FZ.long ? 'Riposo lungo' : 'Riposo breve') +
        ' delle ' +
        new Date(FZ.at).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'}) +
        (done.length ? ` · hanno riposato <b>${esc(done.join(', '))}</b>` : '') +
        (wait.length ? ` · in attesa: ${esc(wait.join(', '))} (riposeranno appena aprono la scheda, entro venti minuti)` : '') +
        '</p>';
    }
    return `${h}</div>`;
  }
  function lightFire() {
    const a = [...fzT];
    if (!a.length) return;
    const o = {id: rid(), long: fzL, a, at: Date.now()};
    FZ = o;
    draw();
    F.setDoc(D('stato', 'falo'), o).catch(() => note('Il falò non si è acceso: riprova.', 1));
  }
  F.onSnapshot(
    D('stato', 'schermo'),
    d => {
      SCR = d.exists() ? d.data() : null;
      if (panel === 'lnk') draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'appello'),
    d => {
      AP = d.exists() ? d.data() : null;
      if (panel === 'lnk') draw();
    },
    () => {}
  );
  setInterval(() => {
    if (panel === 'lnk' || Date.now() - lnkT > 60e3) {
      lnkT = Date.now();
      draw();
    }
  }, 20000);
  F.onSnapshot(
    D('stato', 'falo'),
    d => {
      FZ = d.exists() ? d.data() : null;
      if (panel === 'falo') draw();
    },
    () => {}
  );

  // ------- la fine della serata: il riepilogo si calcola qui e va su telefoni e schermo
  let SER = null,
    SD = null,
    srFrom = '';
  const SRC = {ev: {}, m: [], cx: [], inv: [], ten: [], ses: []};
  F.onSnapshot(
    D('stato', 'serata'),
    d => {
      SER = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  function wantSer() {
    if (SD) return;
    SD = 1;
    const re = () => {
      if (panel === 'fine') draw();
    };
    F.onSnapshot(
      Cl('eventi'),
      q => {
        SRC.ev = {};
        SRC.m = [];
        q.docs.forEach(d => {
          const e = d.data().ev || [];
          if (d.id === '_m') SRC.m = e;
          else SRC.ev[d.id] = e;
        });
        re();
      },
      () => {}
    );
    F.onSnapshot(
      Cl('codex'),
      q => {
        SRC.cx = q.docs.map(d => Object.assign({id: d.id}, d.data()));
        re();
      },
      () => {}
    );
    F.onSnapshot(
      Cl('inventario'),
      q => {
        SRC.inv = q.docs.map(d => Object.assign({id: d.id}, d.data()));
        re();
      },
      () => {}
    );
    F.onSnapshot(
      Cl('tentativi'),
      q => {
        SRC.ten = q.docs.map(d => d.data());
        re();
      },
      () => {}
    );
    F.onSnapshot(
      Cl('sessioni'),
      q => {
        SRC.ses = q.docs.map(d => d.data());
        re();
      },
      () => {}
    );
  }
  // la serata comincia dall'ora scelta (di base: dalla fine della serata precedente, al massimo dieci ore fa)
  function window_() {
    const now = Date.now();
    let da = Math.max(SER && SER.fine && SER.fine < now - 60e3 ? SER.fine : 0, now - 10 * 3600e3);
    if (srFrom) {
      const [H, M] = srFrom.split(':').map(Number),
        d = new Date();
      d.setHours(H, M, 0, 0);
      let t = d.getTime();
      if (t > now) t -= 86400e3;
      da = t;
    }
    return {da, fine: now};
  }
  const hm = t => new Date(t).toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'});
  function sesTitle() {
    const d = new Date(),
      td = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const x = SRC.ses.filter(s => s.dt === td).sort((a, b) => (b.n || 0) - (a.n || 0))[0];
    return x ? x.titolo || '' : '';
  }
  function serata() {
    const w = window_();
    return Object.assign(calc({PG, ev: SRC.ev, m: SRC.m, cx: SRC.cx, inv: SRC.inv, ten: SRC.ten, da: w.da, fine: w.fine}), {
      tt: sesTitle()
    });
  }
  function fine() {
    const w = window_(),
      r = serata();
    let h = `<div class="pan"><h3>Fine della serata</h3><div class="frm"><label class="note">Dalle <input type="time" data-f="srfrom" value="${srFrom || hm(w.da)}"></label><span class="note">alle ${hm(w.fine)}</span>`;
    h +=
      '<button class="bt gold" id="srgo" type="button">' +
      (SER && SER.on ? 'Aggiorna e mostra' : 'Mostra a tutti') +
      '</button>' +
      (SER && SER.on ? '<button class="bt ghost" id="srhide" type="button">Nascondi</button>' : '') +
      '</div>';
    if (SER && SER.on) h += `<p class="fzst">Sui telefoni e sullo schermo dalle <b>${hm(SER.at)}</b>.</p>`;
    if (empty(r)) return `${h}<p class="note">In questo intervallo le schede non hanno registrato niente.</p></div>`;
    h +=
      '<table class="srt"><tr><th></th><th>Riconoscimento</th><th>Tiri</th><th>20 / 1</th><th>Danni tirati</th><th>Subiti</th><th>Cure</th><th>Trovato</th></tr>';
    PG.forEach(p => {
      const o = r.pg[p.id];
      h +=
        `<tr><td>${esc(p.short)}</td><td>` +
        (o.tit ? `<b>${esc(o.tit.n)}</b><small>${esc(o.tit.s)}</small>` : '—') +
        `</td><td>${o.d}</td><td>${o.h20} / ${o.h1}</td><td>${o.out}</td><td>${o.sub}</td><td>${o.ric + o.cure}</td><td>${esc(o.ogg.join(', ') || '—')}</td></tr>`;
    });
    h += '</table><div class="srx">';
    if (r.cx.length) h += '<div><b>Scoperte:</b> ' + esc(r.cx.map(c => c.t).join(', ')) + '</div>';
    if (r.sc.n)
      h +=
        `<div><b>Scontri:</b> ${r.sc.n}` +
        (r.sc.k ? ` · nemici sconfitti ${r.sc.k}` : '') +
        (r.sc.foes.length ? ` (${esc(r.sc.foes.join(', '))})` : '') +
        '</div>';
    if (r.top) h += '<div><b>Il tiro della serata:</b> ' + esc(`${short(r.top.pg)} · ${r.top.l} · ${r.top.v}`) + '</div>';
    if (r.com.length) h += `<div><b>In comune:</b> ${esc(r.com.join(', '))}</div>`;
    return `${h}</div></div>`;
  }
  // gli scontri finiscono nel registro del master: quanti, e chi è caduto
  const gone = [];
  function logFight() {
    if (!stato) return;
    const foes = (stato.order || []).filter(x => x.id.startsWith('np:')),
      ko = foes
        .filter(x => x.st === 'ko')
        .map(x => x.n)
        .concat(gone.splice(0));
    if (!foes.length && !ko.length) return;
    F.setDoc(
      D('eventi', '_m'),
      {ev: F.arrayUnion({t: Date.now(), e: 'f', r: stato.round || 1, k: ko.length, nn: ko.slice(0, 20)}), at: Date.now()},
      {merge: true}
    ).catch(() => {});
  }

  const NEM = nemMaster({
    F,
    db,
    table,
    D,
    R,
    PG,
    esc,
    rid,
    short,
    getKey,
    onKey,
    draw: () => draw(),
    stato: () => stato,
    nem: () => nem,
    pg: () => pg,
    side: () => side,
    known,
    forget: k => {
      const o = known();
      Object.keys(o).forEach(x => {
        if (x === k || nkey(o[x].n || x) === k) delete o[x];
      });
      try {
        localStorage.setItem(NK, JSON.stringify(o));
      } catch (e) {}
    },
    saveNem: (i, v) => saveNem(i, v),
    quiet: (id, v) => {
      nem[id] = v;
      keepNem(id, v);
    },
    dropNem: i => dropNem(i),
    afterDamage: (i, v, h) => afterDamage(i, v, h),
    setOrder: (o, x) => setOrder(o, x),
    log: l => {
      clog.unshift(l);
      clog = clog.slice(0, 8);
    },
    send: (id, c) => sendCmd(F, db, id, c)[1].catch(() => note('Non è arrivato: riprova.', 1)),
    reqs: () => reqs,
    reqHTML: (r, s) => reqHTML(r, s),
    ask: r => {
      const id = rid();
      reqs.unshift(Object.assign({id}, r));
      F.setDoc(D('richieste', id), r).catch(() => {});
      return id;
    }
  });

  // per gli altri pannelli (generatore, incantesimi): mettere qualcuno in campo, chiedere un tiro, scrivere a tutti, aprire un comando
  window.__regia = {
    apri: p => openP(p),
    ridisegna: () => draw(),
    nemico: id => {
      openP('scontro');
      NEM.apri(id);
      const c = R.querySelector('.nsc');
      if (c && c.scrollIntoView) c.scrollIntoView({block: 'nearest'});
    },
    riga: l => {
      clog.unshift(l);
      clog = clog.slice(0, 8);
      if (panel === 'scontro') draw();
    },
    L: () => NEM.L(),
    campo: (n, sd, hp, ca, m, b) => NEM.add(n, sd, 1, hp, ca, m, b),
    on: () => !!(stato && stato.on),
    comandi: CMD.filter(Boolean).map(c => ({p: c[0], ic: c[1], n: c[2], d: c[3]})),
    miei: () => NEM.miei(),
    bestie: NEM.bestie,
    mostro: n => {
      if (stato && stato.on) addO = true;
      openP('scontro');
      draw();
      NEM.prendi(n);
    },
    chiedi: r => {
      const id = rid(),
        o = Object.assign({at: Date.now()}, r);
      reqs.unshift(Object.assign({id}, o));
      draw();
      F.setDoc(D('richieste', id), o).catch(() => {});
      return id;
    },
    esito: id => {
      const r = reqs.find(x => x.id === id);
      return r ? reqHTML(r, 1) : '';
    },
    risposte: id => ans[id] || {},
    gruppo: () => PG.map(p => ({id: p.id, short: p.short, s: (pg[p.id] && pg[p.id].sum) || null})),
    danno: (id, n, why) =>
      sendCmd(F, db, id, {op: 'hp', t: 'dmg', n: Math.max(1, Math.min(999, n)), why})[1].catch(() => note('Non è arrivato: riprova.', 1)),
    // una condizione sulla scheda di qualcuno; se c'è uno scontro, anche nella sua riga
    segna: (ids, c, on, src) => {
      if (stato && stato.on) {
        const o = cl();
        ids.forEach(id => {
          const e = o.find(x => x.id === `pg:${id}`);
          if (!e) return;
          e.cd = (e.cd || []).filter(x => x.c !== c);
          if (on) e.cd.push({i: rid(), c, at: Date.now(), src: src || '', p: 1});
        });
        commit(o, stato.pend || [], {});
      }
      pushAll(ids.map(id => [id, c, !!on, src || '']));
    },
    scrivi: (titolo, testo) => F.setDoc(D('messaggi', rid()), {to: 'tutti', titolo, testo, at: Date.now()})
  };

  let NT = null;
  const ntH = () =>
    NT && Date.now() - NT.at < 7000
      ? '<p class="note' + (NT.bad ? ' bad' : '') + `" id="mnote">${esc(NT.t)}</p>`
      : '<p class="note" id="mnote"></p>';
  function note(t, bad) {
    NT = {t, bad, at: Date.now()};
    const n = $('#mnote');
    if (n) {
      n.textContent = t;
      n.className = 'note' + (bad ? ' bad' : '');
    }
  }

  // ------- azioni
  let img = null;
  // ------- i documenti: lettere, pergamene, appunti, avvisi e disegni
  let pmode = 'msg';
  const DOCM = docMaster({
    F,
    db,
    table,
    PG,
    getKey,
    pg: () => pg,
    short,
    ago,
    note: (t, b) => note(t, b),
    redraw: (w, f) => {
      if (panel === 'msg' && (f || pmode === 'doc')) draw();
    }
  });
  R.addEventListener('change', async e => {
    if (e.target.id === 'dimg' && e.target.files[0]) {
      DOCM.file(e.target.files[0]);
      return;
    }
    if (e.target.dataset.f === 'tt') syncDet();
    if (e.target.dataset.f === 'srfrom') {
      srFrom = e.target.value;
      draw();
      return;
    }
    if (e.target.dataset.cdu && comp) {
      comp.du = e.target.dataset.cdu;
      draw();
      return;
    }
    if (e.target.dataset.f === 'cpre') {
      preset(e.target.value);
      return;
    }
    if (e.target.dataset.f === 'cby' && getF('cts') && !getF('ccd')) {
      const s = sumOf(e.target.value);
      if (s && s.dc) setF('ccd', s.dc);
    }
    if (e.target.id === 'mimg' && e.target.files[0]) {
      try {
        img = (await riduci(e.target.files[0], {q: 0.76, peso: 650000})).url;
        $('#mprev').innerHTML = '<img alt="">';
        $('#mprev img').src = img;
      } catch (x) {
        note('Questa immagine non si apre.', 1);
      }
    }
    if (e.target.dataset.ini !== undefined && stato) {
      const o = stato.order.map(x =>
        x.id === e.target.dataset.ini
          ? Object.assign(
              {},
              x,
              {ini: e.target.value === '' ? null : +e.target.value},
              x.id.startsWith('pg:') && iniAns(x.id.slice(3)) ? {ia: iniAns(x.id.slice(3)).at} : {}
            )
          : x
      );
      setOrder(o);
    }
  });
  R.addEventListener('click', async e => {
    const t = e.target.closest('button,.ck');
    if (!t) return;
    if (t.dataset.p) {
      openP(t.dataset.p);
      return;
    }
    if (CLM.click(t)) return;
    if (t.id === 'ping') {
      CT.prova();
      draw();
      return;
    }
    if (t.closest('[data-ctc]')) {
      CT.copia();
      return;
    }
    if (t.dataset.rl) {
      const id = t.dataset.rl;
      F.setDoc(D('cmd', id), {reload: Date.now()}, {merge: true}).catch(() => {});
      t.textContent = 'Ricarico…';
      t.disabled = true;
      lastH = null;
      return;
    }
    if (t.id === 'rlall') {
      if (!confirmed(t, 'Conferma: ricarica tutti', 'Ricarica tutti')) return;
      const at = Date.now();
      PG.concat([{id: 'schermo'}]).forEach(p => F.setDoc(D('cmd', p.id), {reload: at}, {merge: true}).catch(() => {}));
      draw();
      return;
    }
    if (t.dataset.cmv !== undefined) {
      if (window.__campo) window.__campo.finestra();
      return;
    }
    if (t.dataset.cmp !== undefined) {
      if (window.__campo) window.__campo.apri(NEM.dove());
      return;
    }
    if (t.dataset.sb !== undefined) {
      if (window.__banco) window.__banco.open();
      return;
    }
    if (t.dataset.fz) {
      fzL = t.dataset.fz === 'l';
      draw();
      return;
    }
    if (t.dataset.fzt) {
      fzT.has(t.dataset.fzt) ? fzT.delete(t.dataset.fzt) : fzT.add(t.dataset.fzt);
      draw();
      return;
    }
    if (t.id === 'fzgo') {
      if (!confirmed(t, fzL ? 'Conferma il riposo lungo' : 'Conferma il riposo breve', 'Accendi il falò')) return;
      lightFire();
      return;
    }
    if (t.id === 'srgo') {
      const r = serata(),
        w = window_();
      SER = {on: true, da: w.da, fine: w.fine, r, at: Date.now()};
      draw();
      F.setDoc(D('stato', 'serata'), SER).catch(() => note('Il riepilogo non è partito: riprova.', 1));
      setTimeout(() => import('./archivio.js').then(m => m.auto({F, db, table, getKey}, 'fine serata')).catch(() => {}), 8000);
      return;
    }
    if (t.id === 'srhide') {
      SER = Object.assign({}, SER, {on: false});
      draw();
      F.setDoc(D('stato', 'serata'), {on: false}, {merge: true}).catch(() => {});
      return;
    }
    if (t.dataset.t) {
      tgt.has(t.dataset.t) ? tgt.delete(t.dataset.t) : tgt.add(t.dataset.t);
      t.classList.toggle('on');
      return;
    }
    if (t.dataset.cnd) {
      comp = comp && comp.row === t.dataset.cnd ? null : {row: t.dataset.cnd, t: new Set([t.dataset.cnd]), c: new Set(), du: 'sem'};
      draw();
      return;
    }
    if (t.dataset.ct && comp) {
      comp.t.has(t.dataset.ct) ? comp.t.delete(t.dataset.ct) : comp.t.add(t.dataset.ct);
      draw();
      return;
    }
    if (t.dataset.cc && comp) {
      comp.c.has(t.dataset.cc) ? comp.c.delete(t.dataset.cc) : comp.c.add(t.dataset.cc);
      draw();
      return;
    }
    if (t.dataset.cclose !== undefined) {
      comp = null;
      draw();
      return;
    }
    if (t.dataset.capply !== undefined) {
      applyComp();
      return;
    }
    if (t.dataset.cx) {
      const [id, c, i] = t.dataset.cx.split('|');
      removeChip(id, c, i);
      return;
    }
    if (t.dataset.pok || t.dataset.pko) {
      resolve(t.dataset.pok || t.dataset.pko, !!t.dataset.pok);
      return;
    }
    if (t.dataset.pr) {
      const p = (stato.pend || []).find(x => x.id === t.dataset.pr);
      if (!p) return;
      const b = parseInt(getF(`pb:${p.id}`), 10) || 0,
        d = 1 + Math.floor(Math.random() * 20),
        tot = d + b;
      const k = p.who.slice(3),
        n = nem[k] || {};
      if (n.hpM || n.tsb || b) {
        nem[k] = Object.assign({}, n, {tsb: Object.assign({}, n.tsb || {}, {[p.ab]: b})});
        saveNem(k, nem[k]);
      }
      resolve(p.id, tot >= p.cd, `d20 ${d}` + (b ? (b > 0 ? '+' : '') + b : '') + ` = ${tot}`);
      return;
    }
    if (t.dataset.side) {
      side = t.dataset.side;
      draw();
      const i = R.querySelector('[data-f="nn"]');
      if (i) i.focus();
      return;
    }
    if (t.dataset.sw && stato) {
      const id = t.dataset.sw,
        o = stato.order.map(x => (x.id === id ? Object.assign({}, x, {id: (x.id.startsWith('al:') ? 'np:' : 'al:') + x.id.slice(3)}) : x));
      write({order: o});
      return;
    }
    if (t.dataset.pm) {
      pmode = t.dataset.pm;
      draw();
      return;
    }
    if (panel === 'msg' && pmode === 'doc' && DOCM.click(t, confirmed, R)) return;
    if (t.dataset.man) {
      manual(t.dataset.man);
      return;
    }
    if (t.dataset.pgd || t.dataset.pgh) {
      const id = t.dataset.pgd || t.dataset.pgh,
        inp = R.querySelector(`[data-pgv="${id}"]`),
        v = parseInt(inp && inp.value, 10);
      if (!(v > 0)) {
        if (inp) inp.focus();
        return;
      }
      inp.value = '';
      sendCmd(F, db, id, {op: 'hp', t: t.dataset.pgd ? 'dmg' : 'heal', n: Math.min(999, v)})[1].catch(() =>
        note('Non è arrivato: riprova.', 1)
      );
      clog.unshift(`${short(id)}: ` + (t.dataset.pgd ? '−' : '+') + `${v} PF dal master`);
      clog = clog.slice(0, 8);
      draw();
      return;
    }
    if (t.dataset.cundo) {
      const u = CU[t.dataset.cundo];
      if (!u) return;
      delete CU[t.dataset.cundo];
      const n = hpOf({id: u.id});
      if (n) {
        saveNem(u.id.slice(3), Object.assign({}, n, {hp: Math.min(n.hpM || 9999, (n.hp | 0) + u.d)}));
      }
      clog = clog.map(l => (typeof l === 'object' && l.u === t.dataset.cundo ? Object.assign({}, l, {done: 1}) : l));
      draw();
      return;
    }
    if (t.dataset.half) {
      halfDmg = !halfDmg;
      t.classList.toggle('on', halfDmg);
      return;
    }
    if (t.dataset.lt) {
      lvT.has(t.dataset.lt) ? lvT.delete(t.dataset.lt) : lvT.add(t.dataset.lt);
      draw();
      return;
    }
    if (t.dataset.lvn) {
      lvN = +t.dataset.lvn;
      draw();
      return;
    }
    if (t.dataset.lvd) {
      const id = t.dataset.lvd,
        L = lvOf(id);
      if (!L || L <= 3) return;
      if (!confirmed(t, `Conferma: livello ${L - 1}`, `Riporta al ${L - 1}°`)) return;
      const m = Object.assign({}, (LVG && LVG.pg) || {});
      m[id] = {L: L - 1, at: Date.now(), down: 1};
      lvWrite(m);
      return;
    }
    if (t.dataset.lvx) {
      const m = Object.assign({}, (LVG && LVG.pg) || {});
      delete m[t.dataset.lvx];
      lvWrite(m);
      return;
    }
    if (t.id === 'lvgo') {
      const sel = PG.filter(p => lvT.has(p.id)),
        low = Math.min(...sel.map(p => lvOf(p.id) || 3)),
        N = lvN && lvN > low && lvN <= LVMAX ? lvN : Math.min(LVMAX, low + 1);
      if (!sel.length || low >= LVMAX) return;
      if (!confirmed(t, `Conferma: livello ${N}`, `Concedi il livello ${N}`)) return;
      const m = Object.assign({}, (LVG && LVG.pg) || {}),
        at = Date.now();
      sel.forEach(p => {
        if ((lvOf(p.id) || 0) < N) m[p.id] = {L: N, at};
      });
      lvWrite(m);
      return;
    }
    if (t.id === 'chiedi') {
      const v = f => R.querySelector(`[data-f="${f}"]`).value,
        ty = v('tt');
      if (!tgt.size) return;
      const r = {t: ty, a: [...tgt], at: Date.now()};
      if (ty === 'save' || ty === 'check') r.ab = v('ab');
      if (ty === 'skill') r.sk = v('sk');
      if (v('cd')) r.dc = +v('cd');
      if (ty === 'save' && r.dc && +v('dg') > 0) {
        r.dmg = Math.min(999, +v('dg'));
        if (halfDmg) r.half = 1;
        R.querySelector('[data-f="dg"]').value = '';
      }
      const id = rid();
      reqs.unshift(Object.assign({id}, r));
      draw();
      F.setDoc(D('richieste', id), r).catch(() => {});
      return;
    }
    if (t.id === 'addo') {
      addO = !addO;
      draw();
      const i = addO && R.querySelector('[data-f="nn"]');
      if (i) i.focus();
      return;
    }
    if (NEM.click(t, confirmed)) return;
    if (t.id === 'via') {
      const o = ((stato && stato.order) || []).filter(x => !x.id.startsWith('pg:')),
        who = present();
      who.forEach(p => {
        const s = pg[p.id] && pg[p.id].sum,
          ok = iniFresh(p.id);
        o.push({id: `pg:${p.id}`, n: p.short, ini: ok ? parseInt(s.ini.v, 10) : null});
      });
      const ir = rid();
      F.setDoc(D('richieste', ir), {t: 'init', a: who.map(p => p.id), at: Date.now()}).catch(() => {});
      setOrder(o, {on: true, round: 1, turn: 0, ir, irs: [ir], moved: false, fh: 0});
      return;
    }
    if (t.dataset.addpg) {
      const p = PG.find(x => x.id === t.dataset.addpg);
      if (!p || !stato) return;
      const s = pg[p.id] && pg[p.id].sum,
        ok = iniFresh(p.id);
      const ir = ok ? '' : rid();
      setOrder(
        (stato.order || []).concat({id: `pg:${p.id}`, n: p.short, ini: ok ? parseInt(s.ini.v, 10) : null}),
        ir ? {irs: irs().concat(ir)} : undefined
      );
      if (ir) F.setDoc(D('richieste', ir), {t: 'init', a: [p.id], at: Date.now()}).catch(() => {});
      return;
    }
    if (t.dataset.c === 'next') return step(1);
    if (t.dataset.c === 'prev') return step(-1);
    if (t.dataset.c === 'end') {
      if (!confirmed(t, 'Conferma', 'Fine dello scontro')) return;
      const push = [];
      stato.order.forEach(e => {
        if (e.id.startsWith('pg:'))
          (e.cd || []).forEach(x => {
            if (x.p && (x.n || x.ts || x.fi || x.co)) push.push([e.id.slice(3), x.c, false]);
          });
      });
      logFight();
      comp = null;
      clog = [];
      addO = false;
      {
        const k = getKey();
        stato.order.forEach(e => {
          if (e.id.startsWith('pg:')) return;
          const id = e.id.slice(3);
          delete nem[id];
          if (k) F.deleteDoc(D('quaderni', k, 'nemici', id)).catch(() => {});
        });
      }
      const usi = {};
      PG.forEach(p => {
        const s = pg[p.id] && pg[p.id].sum;
        if (s && s.ini) usi[p.id] = s.ini.t;
      });
      write({on: false, order: [], round: 0, turn: 0, pend: [], irs: [], ir: '', moved: false, usi});
      pushAll(push);
      return;
    }
    if (t.dataset.rm) {
      const push = [];
      if (stato && stato.on && t.dataset.rm.startsWith('np:')) {
        const x = (stato.order || []).find(y => y.id === t.dataset.rm);
        if (x) gone.push(x.n);
      }
      const o = dropLinked(cl(), t.dataset.rm, push).filter(x => x.id !== t.dataset.rm);
      pushAll(push);
      if (comp && comp.row === t.dataset.rm) comp = null;
      if (!t.dataset.rm.startsWith('pg:')) dropNem(t.dataset.rm.slice(3));
      let turn = stato.turn;
      const i = stato.order.findIndex(x => x.id === t.dataset.rm);
      if (i < turn) turn--;
      write({order: o, pend: cleanPend(o, stato.pend || []), turn: Math.max(0, Math.min(turn, o.length - 1))});
      return;
    }
    if (t.dataset.dmg || t.dataset.heal) {
      const id = t.dataset.dmg || t.dataset.heal,
        inp = R.querySelector(`[data-hpv="${id}"]`),
        v = +inp.value;
      if (!v) return;
      inp.value = '';
      const n = hpOf({id}) || {hp: 0, hpM: 0};
      const hp = Math.max(0, Math.min(n.hpM || 9999, n.hp + (t.dataset.heal ? v : -v)));
      saveNem(id.slice(3), Object.assign({}, n, {hp}));
      if (t.dataset.dmg) afterDamage(id, v, hp);
      return;
    }
    if (t.id === 'invia') {
      const v = f => R.querySelector(`[data-f="${f}"]`).value,
        to = v('to'),
        tit = v('mt').trim(),
        tx = v('mx').trim();
      if (!tit && !tx && !img) return;
      const id = rid(),
        at = Date.now();
      if (to === 'tutti') {
        const m = {to, titolo: tit, testo: tx, at};
        if (img) m.img = img;
        F.setDoc(D('messaggi', id), m).catch(() => note('Messaggio non inviato.', 1));
      } else {
        const d = pg[to],
          pks = {};
        if (d && d.pk)
          Object.keys(d.pk).forEach(k => {
            if (d.pk[k] && d.pk[k].k) pks[k] = d.pk[k].k;
          });
        if (!Object.keys(pks).length || !can) {
          note(`${short(to)} non ha ancora aperto l’app su nessun dispositivo: il messaggio riservato non può ancora arrivargli.`, 1);
          return;
        }
        const enc = await seal({titolo: tit, testo: tx, img}, pks);
        F.setDoc(D('messaggi', id), {to, enc, at}).catch(() => note('Messaggio non inviato.', 1));
        const k = getKey();
        if (k) F.setDoc(D('quaderni', k, 'inviati', id), Object.assign({titolo: tit, testo: tx, to, at}, img ? {img} : {})).catch(() => {});
        copie[id] = {titolo: tit};
      }
      R.querySelector('[data-f="mt"]').value = '';
      R.querySelector('[data-f="mx"]').value = '';
      img = null;
      const p = $('#mprev');
      if (p) p.innerHTML = '';
      note('Inviato.');
      return;
    }
    if (t.dataset.del) {
      if (!confirmed(t, 'Conferma', 'Elimina')) return;
      F.deleteDoc(D('messaggi', t.dataset.del)).catch(() => {});
      msgs = msgs.filter(m => m.id !== t.dataset.del);
      draw();
    }
  });
  // un'iniziativa tirata poco prima dell'inizio vale, ma non quella già usata nello scontro precedente
  const iniFresh = id => {
    const s = pg[id] && pg[id].sum;
    return !!(s && s.ini && Date.now() - s.ini.t < 20 * 60e3 && !(stato && stato.usi && stato.usi[id] === s.ini.t));
  };
  // l'ultima iniziativa tirata da un personaggio per questo scontro; ia ricorda quale è già stata usata, così una correzione a mano resta
  const irs = () => (stato && (stato.irs || (stato.ir ? [stato.ir] : []))) || [];
  const iniAns = id =>
    irs()
      .map(r => ans[r] && ans[r][id])
      .filter(Boolean)
      .sort((a, b) => (b.at || 0) - (a.at || 0))[0] || null;
  function sortO(o) {
    return o.slice().sort((a, b) => (b.ini == null ? -99 : b.ini) - (a.ini == null ? -99 : a.ini));
  }
  function write(p) {
    stato = Object.assign({}, stato || {}, p, {at: Date.now()});
    draw();
    F.setDoc(D('scontro', 'stato'), stato).catch(() => {});
  }
  function setOrder(o, extra) {
    const cur = stato && stato.order && stato.order[stato.turn],
      s = sortO(o);
    let turn = 0;
    if (cur && stato.on && stato.moved) {
      const i = s.findIndex(x => x.id === cur.id);
      turn = i >= 0 ? i : 0;
    }
    write(Object.assign({order: s, turn}, extra || {}));
  }
  function step(d, fh) {
    let o = stato.order || [];
    if (!o.length) return;
    let t = stato.turn,
      r = stato.round || 1,
      pend = stato.pend || [];
    if (d > 0 && stato.on && o[t]) {
      const x = endTurn(o[t].id);
      o = x.o;
      pend = x.pend;
    }
    for (let k = 0; k < o.length; k++) {
      t += d;
      if (t >= o.length) {
        t = 0;
        r++;
      }
      if (t < 0) {
        t = o.length - 1;
        r = Math.max(1, r - 1);
      }
      const e = o[t];
      if (e.id.startsWith('pg:') || !(hpOf(e) && hpOf(e).hp <= 0)) break;
    }
    write(Object.assign({turn: t, round: r, moved: true, order: o, pend}, fh ? {fh} : {}));
  }
  // per lo schermo e i telefoni: come sta un nemico, a parole e senza numeri
  const stOf = n =>
    !n || !n.hpM ? '' : n.hp <= 0 ? 'ko' : n.hp >= n.hpM ? 'ok' : n.hp / n.hpM > 0.5 ? 'fer' : n.hp / n.hpM > 0.25 ? 'mal' : 'str';
  const npc = (x, id) => !x.id.startsWith('pg:') && x.id.slice(3) === id;
  function dropNem(id) {
    delete nem[id];
    const k = getKey();
    if (k) F.deleteDoc(D('quaderni', k, 'nemici', id)).catch(() => {});
    else {
      try {
        localStorage.setItem(`eco-nem-${table}`, JSON.stringify(nem));
      } catch (e) {}
    }
  }
  function saveNem(id, v) {
    nem[id] = v;
    if (stato && stato.order && stato.order.some(x => npc(x, id) && x.st !== stOf(v))) {
      stato.order = stato.order.map(x => (npc(x, id) ? Object.assign({}, x, {st: stOf(v)}) : x));
      write({order: stato.order});
    }
    keepNem(id, v);
    draw();
  }
  function keepNem(id, v) {
    const k = getKey();
    if (k) F.setDoc(D('quaderni', k, 'nemici', id), v).catch(() => {});
    else {
      try {
        localStorage.setItem(`eco-nem-${table}`, JSON.stringify(nem));
      } catch (e) {}
    }
  }

  // ------- ascolto
  try {
    nem = JSON.parse(localStorage.getItem(`eco-nem-${table}`) || '{}') || {};
  } catch (e) {}
  F.onSnapshot(
    Cl('pg'),
    q => {
      const prev = {};
      Object.keys(pg).forEach(k => {
        prev[k] = pg[k] && pg[k].sum;
      });
      q.docs.forEach(d => {
        pg[d.id] = d.data();
      });
      pgSync(prev);
      draw();
      dispatchEvent(new Event('eco-risposte'));
      DOCM.pgChanged();
      resealMsgs();
    },
    () => {}
  );
  // quello che succede sulle schede si riflette sullo scontro
  function pgSync(prev) {
    if (!stato || !stato.on || !stato.order) return;
    let o = cl();
    const push = [];
    PG.forEach(p => {
      const d = pg[p.id],
        s = d && d.sum,
        ps = prev[p.id],
        id = `pg:${p.id}`;
      if (!s || !ps) return;
      if (ps.conc && !s.conc) o = dropLinked(o, id, push);
      if (s.hp < ps.hp) {
        const e = o.find(x => x.id === id);
        if (e)
          (e.cd || [])
            .filter(x => x.dm)
            .forEach(x => {
              o = dropIn(o, id, x.i, push);
            });
      }
      const e = o.find(x => x.id === id),
        sc = s.cond || [],
        at = d.at || 0;
      if (e && e.cd) e.cd = e.cd.filter(x => !(x.p && SHEET.has(x.c) && sc.indexOf(x.c) < 0 && at > x.at + 15000));
    });
    commit(o, stato.pend || []);
    pushAll(push);
  }
  // tiri chiesti, risposte e colpi delle serate passate si cancellano da soli: ogni telefono li rileggerebbe tutti a ogni apertura
  setTimeout(async () => {
    try {
      const old = t => Date.now() - (t || 0) > 36 * 3600e3,
        rs = await F.getDocs(Cl('richieste')),
        keep = new Set();
      let n = 0;
      const del = (c, id) => {
        if (n++ < 150) F.deleteDoc(D(c, id)).catch(() => {});
      };
      rs.docs.forEach(d => {
        if (old(d.data().at)) del('richieste', d.id);
        else keep.add(d.id);
      });
      (await F.getDocs(Cl('risposte'))).docs.forEach(d => {
        const a = d.data(),
          t = Math.max(0, ...Object.values(a).map(x => (x && x.at) || 0));
        if (!keep.has(d.id) && old(t)) del('risposte', d.id);
      });
      (await F.getDocs(Cl('colpi'))).docs.forEach(d => {
        if (old(d.data().at)) del('colpi', d.id);
      });
    } catch (e) {}
  }, 9000);
  // le vecchie condizioni mandate ai telefoni si puliscono da sole
  {
    let un = null;
    un = F.onSnapshot(
      Cl('effetti'),
      q => {
        if (un) un();
        q.docs.forEach(d => {
          if (Date.now() - (d.data().at || 0) > 12 * 3600e3) F.deleteDoc(D('effetti', d.id)).catch(() => {});
        });
      },
      () => {}
    );
  }
  // i colpi mandati dai telefoni: il danno scende dai PF del nemico e finisce nel registro dello scontro
  const seenC = new Set(),
    CU = {},
    pendC = {};
  let nemOK = false,
    statoOK = false;
  const keyWait = () => {
    try {
      return !getKey() && !!localStorage.getItem('eco-parola');
    } catch (e) {
      return false;
    }
  };
  const flushC = () => {
    if (!statoOK || keyWait() || (getKey() && !nemOK)) return;
    Object.keys(pendC)
      .sort((a, b) => (pendC[a].at || 0) - (pendC[b].at || 0))
      .forEach(id => {
        const o = pendC[id];
        delete pendC[id];
        colpoIn(id, o);
      });
  };
  function colpoIn(id, o) {
    if (seenC.has(id)) return;
    const e = ((stato && stato.order) || []).find(x => x.id === o.to);
    if (!e) return;
    seenC.add(id);
    const k = getKey(),
      n = hpOf(e);
    let line = `${short(o.by)} → ${e.n}: `;
    let un = null;
    if (n && n.hpM) {
      const hp = Math.max(0, (n.hp | 0) - o.n);
      un = {id: o.to, d: (n.hp | 0) - hp};
      saveNem(o.to.slice(3), Object.assign({}, n, {hp}));
      afterDamage(o.to, o.n, hp);
      line += `−${o.n} PF` + (hp <= 0 ? ', a terra' : ` (${hp} / ${n.hpM})`);
    } else line += `${o.n} danni` + (k ? ' (i suoi PF non sono segnati)' : ' (serve la parola del master per aggiornare i PF)');
    // un tocco sbagliato del giocatore si rimedia da qui: «Annulla» ridà al nemico i PF tolti
    if (un) {
      CU[id] = un;
      clog.unshift({t: line + (o.l ? ` · ${o.l}` : ''), u: id});
    } else clog.unshift(line + (o.l ? ` · ${o.l}` : ''));
    clog = clog.slice(0, 8);
    F.setDoc(D('colpi', id), {ok: Date.now()}, {merge: true}).catch(() => {});
    draw();
  }
  F.onSnapshot(
    Cl('colpi'),
    q => {
      q.docs.forEach(d => {
        const o = d.data();
        if (o.ok || seenC.has(d.id) || Date.now() - (o.at || 0) > 3600e3) return;
        pendC[d.id] = o;
      });
      flushC();
    },
    () => {}
  );
  F.onSnapshot(
    Cl('richieste'),
    q => {
      reqs = q.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => b.at - a.at);
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    Cl('risposte'),
    q => {
      q.docs.forEach(d => {
        ans[d.id] = d.data();
      });
      setTimeout(() => dispatchEvent(new Event('eco-risposte')), 0);
      if (stato && stato.on)
        (stato.pend || []).forEach(p => {
          if (!p.rq || !ans[p.rq]) return;
          const a = ans[p.rq][p.who.slice(3)];
          if (a) resolve(p.id, a.v >= p.cd, `tiro ${a.v}`);
        });
      if (stato && stato.on && irs().length) {
        let ch = false;
        const o = stato.order.map(x => {
          const p = x.id.startsWith('pg:') && iniAns(x.id.slice(3));
          if (p && x.ia !== p.at) {
            ch = true;
            return Object.assign({}, x, {ini: p.v, ia: p.at});
          }
          return x;
        });
        if (ch) setOrder(o);
      }
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('scontro', 'stato'),
    s => {
      if (s.metadata && s.metadata.hasPendingWrites) return;
      stato = s.exists() ? s.data() : null;
      statoOK = true;
      draw();
      flushC();
    },
    () => {}
  );
  F.onSnapshot(
    D('scontro', 'fine'),
    s => {
      if (!s.exists() || !stato || !stato.on) return;
      const f = s.data(),
        c = stato.order[stato.turn];
      if (stato.fh === f.at) return;
      if (c && c.id === `pg:${f.pg}` && f.r === stato.round && f.t === stato.turn) step(1, f.at);
    },
    () => {}
  );
  F.onSnapshot(
    Cl('messaggi'),
    q => {
      msgs = q.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => b.at - a.at);
      draw();
      resealMsgs();
    },
    () => {}
  );
  // i messaggi riservati arrivano anche sui dispositivi aperti dopo l'invio, finché il master ne ha la copia
  const msgSealing = new Set();
  async function resealMsgs() {
    if (!can || !getKey()) return;
    for (const m of msgs) {
      if (m.to === 'tutti' || !m.enc || msgSealing.has(m.id)) continue;
      const c = copie[m.id];
      if (!c || !c.to) continue;
      const d = pg[m.to],
        pks = {};
      if (d && d.pk) for (const dv in d.pk) if (d.pk[dv] && d.pk[dv].k) pks[dv] = d.pk[dv].k;
      if (!Object.keys(pks).some(dv => !(m.enc.c && m.enc.c[dv]))) continue;
      msgSealing.add(m.id);
      try {
        const enc = await seal({titolo: c.titolo || '', testo: c.testo || '', img: c.img || null}, pks);
        await F.setDoc(D('messaggi', m.id), {enc}, {merge: true});
      } catch (e) {
      } finally {
        setTimeout(() => msgSealing.delete(m.id), 5000);
      }
    }
  }
  F.onSnapshot(
    Cl('letti'),
    q => {
      q.docs.forEach(d => {
        letti[d.id] = d.data();
      });
      draw();
    },
    () => {}
  );
  function keyed() {
    const k = getKey();
    if (unNem) unNem();
    if (unCop) unCop();
    unNem = unCop = null;
    nemOK = false;
    if (k) {
      unNem = F.onSnapshot(
        Cl('quaderni', k, 'nemici'),
        q => {
          q.docs.forEach(d => {
            nem[d.id] = d.data();
          });
          nemOK = true;
          draw();
          flushC();
        },
        () => {}
      );
      unCop = F.onSnapshot(
        Cl('quaderni', k, 'inviati'),
        q => {
          q.docs.forEach(d => {
            copie[d.id] = d.data();
          });
          draw();
          resealMsgs();
        },
        () => {}
      );
    }
    draw();
  }
  onKey(keyed);
  keyed();
  onKey(() => DOCM.keyChanged());
  setInterval(draw, 30000);
}
