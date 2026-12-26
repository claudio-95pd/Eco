// il diario della campagna, sulla scheda di ogni giocatore: cronache, Codex e messaggi del master in uno spazio a sé
import {alfa, esc} from './attrezzi.js';
import {
  CATS,
  CN,
  icon,
  norm,
  index,
  cited,
  paras,
  first,
  hits,
  sesName,
  byTitle,
  timeline,
  firstSes,
  stamp,
  liveNotes,
  sesWhen,
  rich,
  plain,
  FXCSS,
  entryHTML,
  hasBody,
  fieldText,
  summary
} from './codex.js';
import {docHTML, DOC_CSS, KN} from './documenti.js';
import {gi} from './icone.js';
const SN = {cron: 'Cronache', codex: 'Codex', msg: 'Messaggi', inv: 'Inventario', bib: 'Manuale'};
const SI = {cron: 'cronache', codex: 'codex', msg: 'posta', inv: 'zaino', bib: 'manuale'};
const secOf = v =>
  v === 'bib' || /^b:/.test(v || '')
    ? 'bib'
    : v === 'inv'
      ? 'inv'
      : v === 'codex' || /^(e|cat|map):/.test(v || '')
        ? 'codex'
        : v === 'cron' || /^s:/.test(v || '')
          ? 'cron'
          : v === 'msg' || /^[md]:/.test(v || '')
            ? 'msg'
            : null;
const AGO = t => {
  const s = (Date.now() - t) / 1000;
  return s < 60
    ? 'ora'
    : s < 3600
      ? `${Math.floor(s / 60)} min fa`
      : s < 86400
        ? `${Math.floor(s / 3600)} h fa`
        : Math.floor(s / 86400) + (s < 172800 ? ' giorno fa' : ' giorni fa');
};
const clip = (t, n) => {
  t = String(t || '')
    .replace(/\s+/g, ' ')
    .trim();
  return t.length > n ? `${t.slice(0, n - 1).replace(/\s+\S*$/, '')}…` : t;
};
const DEF = /^Sessione\s+\d+$/i,
  STRIP = /^Sessione\s+\d+\s*[—–:-]\s*/i;
const catOf = e => (CN[e.c] ? e.c : 'altro');

export function start({E, LS, code, ready}) {
  const J = (k, d) => {
    try {
      const v = JSON.parse(LS.g(k) || 'null');
      return v == null ? d : v;
    } catch (e) {
      return d;
    }
  };
  // per ogni voce, quando l'hai letta l'ultima volta: così si accende anche per un appunto nuovo
  let seenCx = J(`eco-cx-${code}`, {});
  if (Array.isArray(seenCx)) {
    const m = {},
      t = Date.now();
    seenCx.forEach(id => {
      m[id] = t;
    });
    seenCx = m;
  }
  const oldTK = +LS.g(`eco-cron-${code}`) || 0;
  const seenCr = J(`eco-cr-${code}`, {});
  const keepCx = () => {
      const k = Object.keys(seenCx);
      if (k.length > 600)
        k.slice(0, k.length - 600).forEach(x => {
          delete seenCx[x];
        });
      LS.s(`eco-cx-${code}`, JSON.stringify(seenCx));
    },
    keepCr = () => LS.s(`eco-cr-${code}`, JSON.stringify(seenCr));
  let L = [],
    by = {},
    ix = index([]),
    ses = [],
    stack = [],
    q = '',
    pending = null,
    loaded = false,
    fresh = [],
    upd = [],
    ft = 0,
    ut = 0;
  let mode = LS.g('eco-cx-mode') === 's' ? 's' : 'g',
    home = ['chr', 'map'].includes(LS.g('eco-cx-home')) ? LS.g('eco-cx-home') : 'cat',
    ordNew = LS.g('eco-cx-ord') === '1';
  let lastSec = LS.g(`eco-dia-${code}`);
  if (!SN[lastSec]) lastSec = 'cron';
  const Mx = () => window.__ecoMsgs,
    msgs = () => (Mx() ? Mx().all() : []),
    msgNew = m => (Mx() ? Mx().isNew(m.id) : false);
  const Dx = () => window.__ecoDocs,
    docs = () => (Dx() ? Dx().all() : []),
    docNew = d => (Dx() ? Dx().isNew(d.id) : false);
  const pgName = id => {
    const p = (window.ECO_PG || []).find(x => x.id === id);
    return p ? p.short || p.name : id;
  };
  let broken = J(`eco-sigilli-${code}`, []);
  const pubSes = () => ses.filter(s => (s.riassunto || '').trim()).sort((a, b) => (b.n || 0) - (a.n || 0));
  const crNew = s => !((seenCr[s.id] || 0) >= (s.at || 0)) && !(oldTK && (s.at || 0) <= oldTK);
  const cxNew = e => !seenCx[e.id] || seenCx[e.id] < stamp(e),
    upd8 = e => !!seenCx[e.id] && cxNew(e);

  const st = document.createElement('style');
  st.textContent = /* css */ `
#hd .vitals {
  grid-template-columns: 1.45fr repeat(4, 1fr) 56px;
}
#diar {
  position: relative;
  color: var(--accent);
  cursor: pointer;
}
#diar b {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 24px;
}
#diar svg {
  width: 25px;
  height: 25px;
}
#diar .dd {
  position: absolute;
  top: 5px;
  right: 5px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
  display: none;
}
#diar.un .dd {
  display: block;
}
#diar.un {
  border-color: var(--accentL);
}
header.slim #diar b {
  height: 22px;
}
header.slim #diar svg {
  width: 21px;
  height: 21px;
}
.cxl {
  color: var(--accent);
  text-decoration: underline;
  text-decoration-color: var(--accentL);
  text-decoration-thickness: 1px;
  text-underline-offset: 3px;
  cursor: pointer;
}
#dia {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 71;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  animation: diain 0.26s cubic-bezier(0.22, 0.8, 0.24, 1);
}
#dia[hidden] {
  display: none;
}
@keyframes diain {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  #dia {
    animation: none;
  }
}
/* la legatura: testata e linguette sono della materia del personaggio */
#dia .dh,
#dia .dn {
  position: relative;
  z-index: 2;
  flex: none;
  display: grid;
  align-items: center;
  background:
    linear-gradient(var(--a-velo2), var(--a-velo2)),
    var(--a-fondo) 0 0/256px;
}
#dia .dh {
  grid-template-columns: 48px minmax(0, 1fr) 48px;
  padding: calc(6px + env(safe-area-inset-top, 0px)) 6px 11px;
  box-shadow: 0 8px 18px rgba(0, 0, 0, 0.45);
}
#dia .dh::after,
#dia .dn::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  height: 12px;
  background: var(--a-listello) 50% 0/42px 12px repeat-x;
  pointer-events: none;
}
#dia .dh::after {
  bottom: -6px;
}
#dia .dn::before {
  top: -6px;
}
#dia .dh h2 {
  text-align: center;
  font-family: var(--display);
  font-size: 22px;
  letter-spacing: 0.03em;
  color: var(--accent);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#dia .db {
  width: 48px;
  height: 42px;
  font-size: 26px;
  line-height: 1;
  color: var(--muted);
  border-radius: var(--r);
  text-align: center;
}
#dia .dw {
  flex: 1;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
#dia .dwi {
  max-width: 660px;
  margin: 0 auto;
  padding: 16px 16px calc(44px + var(--tvh, 0px));
}
#dia .dn {
  grid-template-columns: repeat(5, 1fr);
  padding: 5px 0 env(safe-area-inset-bottom, 0px);
  box-shadow: 0 -8px 18px rgba(0, 0, 0, 0.45);
}
#dia .dn button {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 8px 1px 9px;
  font-size: 13.5px;
  color: color-mix(in srgb, var(--muted) 86%, transparent);
  font-weight: 700;
  text-align: center;
  transition: color 0.15s;
}
#dia .dn svg {
  width: 25px;
  height: 25px;
}
#dia .dn button.on {
  color: var(--accent);
}
#dia .dn button.on svg {
  filter: drop-shadow(0 0 7px color-mix(in srgb, var(--accent) 55%, transparent));
}
@media (min-width: 760px) and (min-height: 640px) {
  #dia .dwi {
    max-width: 720px;
    font-size: 17px;
  }
  #dia .dn {
    padding-left: max(0px, calc((100% - 720px) / 2));
    padding-right: max(0px, calc((100% - 720px) / 2));
  }
  #dia .dn button {
    font-size: 15px;
    padding: 10px 2px 11px;
  }
  #dia .dh h2 {
    font-size: 25px;
  }
}
#dia .dn button i {
  position: absolute;
  top: 7px;
  left: 50%;
  margin-left: 12px;
  width: 8px;
  height: 8px;
  box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  background: var(--accent);
  display: none;
}
#dia .dn button.un i {
  display: block;
}
#dia .ci {
  width: 22px;
  height: 22px;
  flex: none;
}
#dq {
  width: 100%;
  font-size: 17px;
  padding: 11px 13px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  -webkit-appearance: none;
  appearance: none;
}
#dq:focus {
  outline: none;
  border-color: var(--accent);
}
#dia .d0 {
  color: var(--muted);
  padding: 30px 8px;
  text-align: center;
  line-height: 1.5;
}
#dia .dg {
  font-size: 15px;
  color: var(--muted);
  margin: 22px 0 4px;
  font-weight: 400;
}
#dia .dj {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
#dia .dj button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 15px;
  padding: 9px 13px;
  border-radius: 21px;
  border: 1px solid var(--line);
  background: var(--s2);
  text-align: left;
}
#dia .dj .ci {
  width: 17px;
  height: 17px;
  color: var(--accent);
}
#dia .dcats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 16px;
}
#dia .dcat {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9px;
  padding: 14px 14px 12px 18px;
  text-align: left;
  min-height: 104px;
  margin: 0;
}
#dia .dcat:active {
  border-color: var(--accent);
}
#dia .dcat .ci {
  width: 28px;
  height: 28px;
  color: var(--accent);
}
#dia .dcat b {
  font-family: var(--display);
  font-weight: 400;
  font-size: 21px;
  line-height: 1.1;
}
#dia .dcat small {
  color: var(--muted);
  font-size: 13.5px;
  margin-top: -5px;
}
#dia .dcat i {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
}
#dia .dhd {
  display: flex;
  align-items: center;
  gap: 14px;
  margin: 4px 0 6px;
}
#dia .dhd .ci {
  width: 34px;
  height: 34px;
  color: var(--accent);
}
#dia .dhd h1,
#dia .dread h1,
#dia .dent h1 {
  font-size: 32px;
  line-height: 1.08;
  color: var(--accent);
}
#dia .dhd small {
  display: block;
  color: var(--muted);
  font-size: 14px;
  margin-top: 3px;
}
#dia .dr {
  display: block;
  width: 100%;
  text-align: left;
  padding: 11px 0;
  border-top: 1px solid var(--line);
}
#dia .dg + .dr,
#dia .dhd + .dr,
#dia #dres > .dr:first-child {
  border-top: 0;
}
#dia .dr b {
  display: block;
  font-family: var(--display);
  font-weight: 400;
  font-size: 19px;
  line-height: 1.2;
}
#dia .dr small {
  display: block;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.35;
  margin-top: 3px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#dia .nw b::after {
  content: '';
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
  margin-left: 9px;
  vertical-align: 3px;
}
#dia .dk {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  color: var(--muted);
  font-size: 14.5px;
  margin-bottom: 8px;
}
#dia .dk button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--accent);
  font-size: 14.5px;
}
#dia .dk .ci {
  width: 17px;
  height: 17px;
}
#dia .dal {
  color: var(--muted);
  font-size: 14.5px;
  margin-top: 7px;
}
#dia .dim {
  display: block;
  width: 100%;
  border-radius: var(--r);
  border: 1px solid var(--line);
  margin: 18px 0 0;
  cursor: zoom-in;
}
#dia .dtx {
  margin-top: 18px;
}
#dia .dtx p {
  font-size: 17px;
  line-height: 1.64;
  margin: 0 0 14px;
  max-width: 62ch;
}
#dia .dx {
  margin-top: 26px;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}
#dia .dx h3 {
  font-size: 17px;
  color: var(--muted);
  margin-bottom: 10px;
  font-weight: 400;
}
#dia blockquote {
  margin: 0 0 14px;
  padding: 0 0 0 12px;
  border-left: 2px solid var(--accentL);
  font-size: 16px;
  line-height: 1.5;
}
#dia blockquote cite {
  display: block;
  font-style: normal;
  margin-top: 4px;
}
#dia blockquote cite button {
  color: var(--muted);
  font-size: 13.5px;
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 3px;
}
#dia .dses {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
#dia .dsc,
#dia .dms {
  position: relative;
  display: block;
  width: 100%;
  text-align: left;
  padding: 13px 14px;
  border-radius: var(--r);
  background: var(--card);
  border: 1px solid var(--line);
}
#dia .dsc:active,
#dia .dms:active {
  border-color: var(--accent);
}
#dia .dsc small {
  display: block;
  color: var(--muted);
  font-size: 13.5px;
  margin-bottom: 2px;
}
#dia .dsc b {
  display: block;
  font-family: var(--display);
  font-weight: 400;
  font-size: 21px;
  line-height: 1.15;
}
#dia .dsc span {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.45;
  margin-top: 6px;
}
#dia .dms {
  margin-bottom: 10px;
}
#dia .dms .mh {
  display: flex;
  align-items: baseline;
  gap: 10px;
}
#dia .dms .mh b {
  flex: 1;
  font-size: 17px;
}
#dia .dms .mh small {
  color: var(--muted);
  font-size: 13px;
  white-space: nowrap;
}
#dia .dms em {
  display: inline-block;
  font-style: normal;
  font-size: 13px;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 20px;
  padding: 1px 8px;
  margin-top: 6px;
}
#dia .dms .mx {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.45;
  margin-top: 6px;
}
#dia .dms .mx i {
  font-style: normal;
  color: var(--accent);
}
#dia .dms.nw .mh b {
  color: var(--accent);
}
#dia .dms.nw .mh b::after {
  content: none;
}
#dia .dms.nw::before,
#dia .dsc.nw::before {
  content: '';
  position: absolute;
  top: 14px;
  right: 14px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent);
}
#dia .dsc.nw b::after {
  content: none;
}
#dia .dpn {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 28px;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}
#dia .dpn button {
  font-size: 15px;
  color: var(--accent);
  padding: 6px 0;
  max-width: 48%;
  text-align: left;
}
#dia .dpn button:last-child {
  text-align: right;
}
#dia .dseg {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: 1fr;
  border: 1px solid var(--line);
  border-radius: var(--r);
  overflow: hidden;
  margin: 14px 0 4px;
}
#dia .dseg button {
  padding: 9px 6px;
  font-size: 14.5px;
  color: var(--muted);
  background: var(--s2);
  text-align: center;
}
#dia .dseg button + button {
  border-left: 1px solid var(--line);
}
#dia .dseg button.on {
  color: var(--accent);
  background: var(--card);
}
#dia .dg small {
  margin-left: 8px;
  font-size: 13px;
  color: var(--accent);
}
#dia .dr small em {
  font-style: normal;
  color: var(--accent);
}
#dia .dsc em {
  display: block;
  font-style: normal;
  font-size: 13.5px;
  color: var(--accent);
  margin-top: 3px;
}
#dia .dtl {
  margin-top: 26px;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}
#dia .dtlh {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 14px;
}
#dia .dtlh h3 {
  font-size: 17px;
  color: var(--muted);
  font-weight: 400;
}
#dia .dtlh button {
  font-size: 13.5px;
  color: var(--accent);
}
#dia .tlb {
  position: relative;
  padding: 0 0 20px 20px;
  margin-left: 5px;
  border-left: 2px solid var(--line);
}
#dia .tlb:last-child {
  border-left-color: transparent;
  padding-bottom: 2px;
}
#dia .tlb::before {
  content: '';
  position: absolute;
  left: -7px;
  top: 6px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--bg);
  border: 2px solid var(--accent);
}
#dia .tlb.nw::before {
  background: var(--accent);
}
#dia .tlh {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 3px 10px;
  margin-bottom: 8px;
}
#dia .tlh b,
#dia .tlh button {
  font-family: var(--display);
  font-weight: 400;
  font-size: 19px;
  line-height: 1.2;
  color: var(--ink);
  text-align: left;
}
#dia .tlh button {
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 4px;
}
#dia .tlh span {
  flex-basis: 100%;
  font-size: 13.5px;
  color: var(--muted);
}
#dia .tlh em {
  font-style: normal;
  font-size: 13px;
  color: var(--accent);
  border: 1px solid var(--accent);
  border-radius: 20px;
  padding: 0 7px;
}
#dia .tln p {
  font-size: 16.5px;
  line-height: 1.6;
  margin: 0 0 10px;
  max-width: 62ch;
}
#dia .tlq small {
  display: block;
  font-size: 13.5px;
  color: var(--muted);
  margin-bottom: 6px;
}
#dia .tlq blockquote {
  font-size: 15px;
  color: var(--muted);
}
#dia .dchs {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 14px;
}
#dia .dch {
  padding: 13px 14px;
  border-radius: var(--r);
  background: var(--card);
  border: 1px solid var(--line);
}
#dia .dchh b,
#dia .dchh button {
  display: block;
  font-family: var(--display);
  font-weight: 400;
  font-size: 20px;
  line-height: 1.2;
  text-align: left;
  color: var(--ink);
}
#dia .dchh button {
  text-decoration: underline;
  text-decoration-color: var(--line);
  text-underline-offset: 4px;
}
#dia .dchh span {
  display: block;
  font-size: 13.5px;
  color: var(--muted);
  margin-top: 3px;
}
#dia .dcl {
  font-size: 13px;
  color: var(--muted);
  margin: 12px 0 7px;
}
#diav {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 95;
  background: rgba(0, 0, 0, 0.93);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
}
#diav img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
}
#dia .d0 {
  position: relative;
  font-family: var(--display);
  font-size: 18px;
  line-height: 1.45;
  padding: 62px 20px 30px;
  max-width: 420px;
  margin: 0 auto;
}
#dia .d0::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 32px;
  width: 150px;
  height: 1px;
  margin-left: -75px;
  background: linear-gradient(90deg, transparent, var(--accent) 38%, transparent 38% 62%, var(--accent) 62%, transparent);
  opacity: 0.65;
}
#dia .d0::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 28px;
  width: 8px;
  height: 8px;
  margin-left: -4px;
  transform: rotate(45deg);
  background: var(--accent);
  opacity: 0.85;
}
#dia .dg {
  display: flex;
  align-items: center;
  gap: 10px;
  font-family: var(--display);
  font-size: 17px;
  color: var(--accent);
  margin: 26px 0 6px;
}
#dia .dg::after {
  content: '';
  flex: 1;
  min-width: 24px;
  height: 1px;
  background: linear-gradient(90deg, var(--line), transparent);
}
#dia .dg small {
  font-family: inherit;
  color: var(--muted);
  font-size: 13px;
}
#dia .dcasa {
  margin-bottom: 22px;
}
#dia .dcasa .dr p {
  margin: 5px 0 0;
  font-size: 16.5px;
  line-height: 1.5;
}
#dia .dcasa ul {
  margin: 7px 0 0;
  padding-left: 20px;
  font-size: 16px;
  line-height: 1.5;
}
#dia .dhd h1,
#dia .dread h1,
#dia .dent h1 {
  letter-spacing: 0.01em;
}
#dia .dcat b {
  color: var(--ink);
}
`;
  st.textContent +=
    FXCSS +
    DOC_CSS +
    /* css */ `
#dia .dsh {
  font: 400 15px/1.2 var(--display);
  color: var(--muted);
  letter-spacing: 0.04em;
  margin: 4px 0 10px;
}
#dia .dshelf {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  margin-bottom: 22px;
}
#dia .dcard {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-height: 112px;
  padding: 14px 13px 12px;
  text-align: left;
  color: #2b2017;
  border-radius: 2px;
  background: radial-gradient(ellipse at 30% 15%, #fbf3df, #ecdcb6 70%, #d6bd8a);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
  font-family: 'Alegreya', 'IM Fell English', Georgia, serif;
}
#dia .dcard.k-pergamena {
  background: radial-gradient(ellipse at 50% 45%, #f1e0b4, #dcbf85 70%, #b8945a);
}
#dia .dcard.k-appunto {
  background: linear-gradient(180deg, #f4ecc8, #e6d8a2);
  transform: rotate(-1deg);
}
#dia .dcard.k-avviso {
  background: radial-gradient(ellipse at 50% 30%, #efe3c3, #cdb47c);
}
#dia .dcard.k-disegno {
  background: #f1e8d0;
}
#dia .dcard b {
  font:
    600 16.5px/1.2 'Alegreya SC',
    'IM Fell English',
    Georgia,
    serif;
  color: #3a2614;
}
#dia .dcard small {
  font-size: 12.5px;
  color: #6b5236;
  font-family: system-ui, sans-serif;
}
#dia .dcard em {
  margin-top: auto;
  font-style: normal;
  font-size: 13px;
  font-family: system-ui, sans-serif;
  color: #7d4f0c;
}
#dia .dcard.nw::after {
  content: '';
  position: absolute;
  top: 8px;
  right: 8px;
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #a3261a;
  box-shadow: 0 0 0 2px #f6ead0;
}
#dia .dcard.lk {
  background: repeating-linear-gradient(135deg, #2a2622 0 8px, #24201c 8px 16px);
  color: var(--muted);
}
#dia .dcard.lk b {
  color: var(--ink);
}
#dia .dcard.lk small,
#dia .dcard.lk em {
  color: var(--muted);
}
#dia .ddoc {
  padding-top: 6px;
}
#dia .ddoc .dpap {
  margin-top: 14px;
}
#dia .dact {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 16px;
}
#dia .dact .btn {
  flex: 1;
  min-width: 150px;
}
#dia .dact .btn.arm {
  border-color: var(--accent);
  color: var(--accent);
}
#dia .dnote {
  margin: 10px 2px 0;
  font-size: 14px;
  line-height: 1.45;
  color: var(--muted);
}
#dia .dcard b::after,
#dia .dcard b::before {
  display: none !important;
}
#dia .dlock {
  padding: 14px;
  border: 1px dashed var(--line);
  border-radius: var(--r);
  color: var(--muted);
  line-height: 1.5;
}
/* le pagine: carta vecchia e inchiostro. Dentro .dw cambiano solo le variabili, e tutto quello che ci sta scritto le segue */
#dia .dw {
  --ink: #28190c;
  --muted: #513a1b;
  --line: rgba(74, 43, 18, 0.34);
  --s2: rgba(255, 247, 222, 0.42);
  --card: rgba(255, 247, 222, 0.3);
  --accent: var(--a-penna);
  --accentL: color-mix(in srgb, var(--a-penna) 55%, transparent);
  --danger: #7f1c11;
  --good: #25491e;
  --crit: #7f1c11;
  --a-cornice: url(arte/carta-cornice.webp);
  --a-tasto: url(arte/carta-tasto.webp);
  --a-acceso: url(arte/carta-acceso.webp);
  --a-inchiostro: #f6e8c6;
  color: var(--ink);
  color-scheme: light;
  background:
    radial-gradient(130% 75% at 50% 46%, transparent 58%, rgba(66, 38, 10, 0.42)),
    url(arte/carta-fondo.webp) 0 0/256px,
    #d5bd8e;
  background-attachment: scroll, local;
  scrollbar-color: rgba(74, 43, 18, 0.5) transparent;
}
#dia .dwi {
  padding-top: 26px;
}
#dia .dw .card {
  background: none;
  box-shadow: none;
}
#dia .dw .fx-o,
#dia .dw .fx-d {
  color: #613f00;
}
#dia .dw .fx-r,
#dia .dw .fx-m {
  color: #7f1c11;
}
#dia .dw .fx-v {
  color: #24481d;
}
#dia .dw .fx-a {
  color: #163f69;
}
#dia .dw .cx-box {
  border-radius: 3px;
  background: rgba(255, 247, 222, 0.34);
}
#dia .dw .cx-box.al {
  border-color: rgba(150, 39, 26, 0.5);
  border-left-color: #96271a;
  background: rgba(150, 39, 26, 0.08);
}
#dia .dw .cx-det,
#dia .dw .cx-f,
#dia .dw .cx-meta div {
  border-radius: 3px;
  background: rgba(255, 247, 222, 0.26);
}
#dia .dw .cx-st-conclusa::before {
  background: #33602a;
}
#dia .dw .cx-st-fallita::before {
  background: #96271a;
}
#dia .dw .cx-st-aperta::before {
  background: #a26a00;
  box-shadow: none;
}
#dia .dsc,
#dia .dms,
#dia .dch,
#dia .bri {
  border: 1px solid transparent;
  border-radius: 0;
  background: none;
  border-image: var(--a-tasto) 42 fill/14px round;
  padding: 15px 16px;
}
#dia .dsc:active,
#dia .dms:active,
#dia .bri:active {
  filter: brightness(0.93);
}
#dia .dseg {
  border: 0;
  border-radius: 0;
  overflow: visible;
  gap: 4px;
}
#dia .dseg button,
#dia .dseg button + button {
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/12px round;
  background: none;
  padding: 10px 6px;
}
#dia .dseg button.on {
  border-image-source: var(--a-acceso);
  background: none;
  color: var(--a-inchiostro);
}
#dia .dj button {
  background: rgba(255, 247, 222, 0.4);
  border-color: rgba(74, 43, 18, 0.42);
}
#dia #dq,
#dia .bq,
#dia .dw input,
#dia .dw select,
#dia .dw textarea {
  background: rgba(255, 247, 222, 0.5);
  border-color: rgba(74, 43, 18, 0.42);
  border-radius: 3px;
  color: var(--ink);
}
#dia .dw ::placeholder {
  color: #5c4525;
  opacity: 1;
}
#dia .dcats {
  gap: 13px 11px;
  margin-top: 22px;
}
#dia .dcat {
  border-image-outset: 3px;
  padding: 17px 16px 15px 19px;
  min-height: 112px;
}
#dia .dcat .ci {
  width: 38px;
  height: 38px;
}
#dia .dhd .ci {
  width: 46px;
  height: 46px;
}
#dia .dcat i {
  top: 15px;
  right: 15px;
}
#dia .tlb::before {
  background: #e2cd9e;
}
#dia .cx-det > summary::after {
  display: none;
}
/* il capolettera delle cronache */
#dia .dread .dcap > p:first-child::first-letter {
  float: left;
  font: 400 58px/0.82 var(--display);
  color: var(--accent);
  padding: 6px 9px 0 0;
}
@media (min-width: 820px) {
  #dia .dw {
    background:
      radial-gradient(120% 80% at 50% 46%, transparent 40%, rgba(0, 0, 0, 0.5)),
      linear-gradient(var(--a-velo), var(--a-velo)),
      var(--a-fondo) 0 0/256px;
  }
  #dia .dwi {
    max-width: 760px;
    min-height: 100%;
    padding: 34px 44px 60px;
    background:
      linear-gradient(90deg, rgba(66, 38, 10, 0.34), transparent 7%, transparent 93%, rgba(66, 38, 10, 0.34)),
      url(arte/carta-fondo.webp) 0 0/256px,
      #d5bd8e;
    box-shadow:
      0 0 34px rgba(0, 0, 0, 0.75),
      3px 0 0 #b59a68,
      -3px 0 0 #b59a68,
      4px 0 0 #6b5230,
      -4px 0 0 #6b5230,
      7px 0 0 #a98d5b,
      -7px 0 0 #a98d5b,
      8px 0 0 #5f4727,
      -8px 0 0 #5f4727;
  }
}
`;
  document.head.appendChild(st);
  window.__cxRich = t => paras(t, p => rich(p, ix));

  // il pulsante nell'intestazione della scheda
  const hb = document.createElement('button');
  hb.id = 'diar';
  hb.type = 'button';
  hb.dataset.a = 'diario';
  hb.dataset.v = '';
  hb.setAttribute('aria-label', 'Diario della campagna');
  hb.title = 'Diario: cronache, Codex e messaggi';
  hb.className = 'vital';
  hb.innerHTML = `<b>${gi('diario')}</b><span>Diario</span><i class="dd"></i>`;
  const vit = document.querySelector('#hd .vitals');
  if (vit) vit.appendChild(hb);

  const ov = document.createElement('div');
  ov.id = 'dia';
  ov.hidden = true;
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-label', 'Diario della campagna');
  ov.innerHTML =
    '<div class="dh"><button class="db" data-a="dback" aria-label="Torna alla scheda">‹</button><h2></h2><button class="db" data-a="dclose" aria-label="Chiudi il diario">✕</button></div><div class="dw"><div class="dwi"></div></div>' +
    '<div class="dn" role="navigation" aria-label="Sezioni del diario">' +
    ['cron', 'codex', 'msg', 'inv', 'bib']
      .map(s => `<button data-a="dsec" data-v="${s}">${gi(SI[s])}<span>${SN[s]}</span><i></i></button>`)
      .join('') +
    '</div>';
  document.body.appendChild(ov);
  const title = ov.querySelector('.dh h2'),
    dw = ov.querySelector('.dw'),
    dwi = ov.querySelector('.dwi'),
    backB = ov.querySelector('[data-a=dback]');

  function dots() {
    const u = {
      cron: pubSes().filter(crNew).length,
      codex: L.filter(cxNew).length,
      msg: msgs().filter(msgNew).length + docs().filter(docNew).length,
      inv: window.__inv ? window.__inv.unread() : 0
    };
    hb.classList.toggle('un', !!(u.cron || u.codex || u.msg || u.inv));
    const cur = stack.length ? secOf(stack[stack.length - 1]) : null;
    ov.querySelectorAll('.dn button').forEach(b => {
      b.classList.toggle('on', b.dataset.v === cur);
      b.classList.toggle('un', !!u[b.dataset.v]);
    });
  }
  window.__diaSec = () => (ov.hidden || !stack.length ? null : secOf(stack[stack.length - 1]));

  // ---- Codex
  const row = (e, wc) =>
    '<button class="dr' +
    (cxNew(e) ? ' nw' : '') +
    `" data-a="dv" data-v="e:${esc(e.id)}"><b>${esc(e.t)}</b><small>` +
    (upd8(e) ? '<em>' + ((e.ru || 0) > (seenCx[e.id] || 0) ? 'nuove informazioni' : 'nuovo appunto') + '</em> ' : '') +
    (wc ? esc(CN[catOf(e)]) + (e.g ? ` · ${esc(e.g)}` : '') + ' — ' : '') +
    `${esc(rowSub(e))}</small></button>`;
  const rowSub = e => {
    const S = summary(e),
      f = S.facts
        .filter(x => x[0] !== 'Offre')
        .slice(0, 1)
        .map(x => x[1])
        .join('');
    return [f, S.txt].filter(Boolean).join(' · ') || first((liveNotes(e).slice(-1)[0] || {}).x);
  };
  const hay = e =>
    norm(
      plain(
        [e.t].concat(e.al || []).join(' ') +
          ` ${e.g || ''} ${fieldText(e)} ${e.tp || ''} ${e.ss || ''} ` +
          liveNotes(e)
            .map(n => n.x)
            .join(' ')
      )
    );
  const seg = (a, cur, o) =>
    '<div class="dseg" role="group">' +
    o
      .map(
        x =>
          `<button data-a="${a}" data-v="${x[0]}" aria-pressed="${cur === x[0]}"` +
          (cur === x[0] ? ' class="on"' : '') +
          `>${x[1]}</button>`
      )
      .join('') +
    '</div>';
  const chip = e => `<button data-a="dv" data-v="e:${esc(e.id)}">${icon(catOf(e))}${esc(e.t)}</button>`;
  function cxBody() {
    const qq = norm(q);
    if (!L.length) return '<p class="d0">Il Codex è ancora vuoto: si riempie man mano che scoprite il mondo.</p>';
    if (qq) {
      const r = L.filter(e => hay(e).includes(qq)),
        sc = e => (norm([e.t].concat(e.al || []).join(' ')).includes(qq) ? 0 : 1);
      r.sort((a, b) => sc(a) - sc(b) || byTitle(a, b));
      return r.length ? r.map(e => row(e, 1)).join('') : `<p class="d0">Nessuna voce con «${esc(q)}».</p>`;
    }
    const M = window.__mappa && window.__mappa.has(),
      hm = home === 'map' && !M ? 'cat' : home;
    const nw = L.filter(cxNew).sort((a, b) => stamp(b) - stamp(a));
    let h = seg(
      'dhome',
      hm,
      [
        ['cat', 'Categorie'],
        ['chr', 'Cronologia']
      ].concat(M ? [['map', 'Mappa']] : [])
    );
    if (hm === 'map') return `${h}<div class="dmap">${window.__mappa.body()}</div>`;
    if (nw.length) h += `<h3 class="dg">Da leggere</h3><div class="dj">${nw.slice(0, 10).map(chip).join('')}</div>`;
    if (hm === 'chr') return h + cxChrono();
    return (
      `${h}<div class="dcats">` +
      CATS.filter(c => L.some(e => catOf(e) === c[0]))
        .map(c => {
          const l = L.filter(e => catOf(e) === c[0]);
          return (
            `<button class="dcat card" data-a="dv" data-v="cat:${c[0]}">${icon(c[0])}<b>${c[1]}</b><small>${l.length}` +
            (l.length === 1 ? ' voce' : ' voci') +
            '</small>' +
            (l.some(cxNew) ? '<i></i>' : '') +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }
  // la cronologia: sessione per sessione, chi compare per la prima volta e chi ritorna
  function cxChrono() {
    const B = new Map(),
      base = [];
    L.forEach(e => {
      const tl = timeline(e, ses).filter(b => b.key !== '_' && b.n > 0);
      if (!tl.length) {
        base.push(e);
        return;
      }
      tl.forEach((b, i) => {
        if (!B.has(b.key)) B.set(b.key, {b, a: [], r: []});
        (i ? B.get(b.key).r : B.get(b.key).a).push(e);
      });
    });
    let h = [...B.values()]
      .sort((x, y) => y.b.n - x.b.n)
      .map(g => {
        const s = g.b.s,
          w = s ? sesWhen(s) : '';
        return (
          '<div class="dch"><div class="dchh">' +
          (s && (s.riassunto || '').trim()
            ? `<button data-a="dv" data-v="s:${esc(s.id)}">${esc(sesName(s))}</button>`
            : '<b>' + (s ? esc(sesName(s)) : `Sessione ${esc(g.b.n)}`) + '</b>') +
          (w ? `<span>${esc(w)}</span>` : '') +
          '</div>' +
          (g.a.length ? `<p class="dcl">Prima apparizione</p><div class="dj">${g.a.sort(byTitle).map(chip).join('')}</div>` : '') +
          (g.r.length ? `<p class="dcl">Ritornano</p><div class="dj">${g.r.sort(byTitle).map(chip).join('')}</div>` : '') +
          '</div>'
        );
      })
      .join('');
    if (base.length)
      h += `<div class="dch"><div class="dchh"><b>Conoscenze di partenza</b><span>quello che sapevate già prima di cominciare</span></div><div class="dj" style="margin-top:10px">${base.sort(byTitle).map(chip).join('')}</div></div>`;
    return `<div class="dchs">${h}</div>`;
  }
  const cxHome = () =>
    `<input id="dq" type="search" placeholder="Cerca un nome, un luogo…" autocomplete="off" aria-label="Cerca nel Codex" value="${esc(q)}"><div id="dres">${cxBody()}</div>`;
  function cxCat(c) {
    const l = L.filter(e => catOf(e) === c).sort(byTitle);
    let h =
      `<div class="dhd">${icon(c)}<div><h1>${esc(CN[c] || 'Altro')}</h1><small>${l.length}` +
      (l.length === 1 ? ' voce' : ' voci') +
      '</small></div></div>';
    if (!l.length) return `${h}<p class="d0">Ancora niente qui.</p>`;
    h += seg('dmode', mode, [
      ['g', 'Per gruppo'],
      ['s', 'Per sessione']
    ]);
    if (mode === 's') {
      const G = new Map();
      l.forEach(e => {
        const f = firstSes(e, ses),
          k = f ? f.key : '_';
        if (!G.has(k)) G.set(k, {f, r: []});
        G.get(k).r.push(e);
      });
      [...G.values()]
        .sort((a, b) => (a.f ? a.f.n : -1) - (b.f ? b.f.n : -1))
        .forEach(g => {
          h +=
            '<h3 class="dg">' +
            (g.f
              ? (g.f.s ? esc(sesName(g.f.s)) : `Sessione ${esc(g.f.n)}`) + (g.f.s && g.f.s.dm ? `<small>${esc(g.f.s.dm)}</small>` : '')
              : 'Conoscenze di partenza') +
            '</h3>' +
            g.r.map(e => row(e)).join('');
        });
      return h;
    }
    const gs = [...new Set(l.map(e => (e.g || '').trim()))].sort((a, b) => (a ? (b ? alfa(a, b) : 1) : -1));
    gs.forEach(g => {
      if (gs.length > 1 || g) h += '<h3 class="dg">' + (g ? esc(g) : 'Varie') + '</h3>';
      h += l
        .filter(e => (e.g || '').trim() === g)
        .map(e => row(e))
        .join('');
    });
    return h;
  }
  // una tappa del diario della voce: gli appunti del master e le frasi della cronaca di quella sessione
  function tlBlock(b, prev, self) {
    const s = b.s,
      lab = s ? esc(sesName(s)) : b.key === '_' ? 'Altri appunti' : `Sessione ${esc(b.n || '')}`,
      w = s ? sesWhen(s) : '',
      nw = prev > 0 && b.notes.some(n => (n.c || 0) > prev);
    return (
      '<div class="tlb' +
      (nw ? ' nw' : '') +
      '"><div class="tlh">' +
      (s && (s.riassunto || '').trim() ? `<button data-a="dv" data-v="s:${esc(s.id)}">${lab}</button>` : `<b>${lab}</b>`) +
      (nw ? '<em>nuovo</em>' : '') +
      (w ? `<span>${esc(w)}</span>` : '') +
      '</div>' +
      b.notes.map(n => '<div class="tln">' + paras(n.x, p => rich(p, ix, {skip: self})) + '</div>').join('') +
      (b.quotes.length
        ? '<div class="tlq"><small>dalla cronaca</small>' +
          b.quotes
            .slice(0, 4)
            .map(q => '<blockquote>' + rich(q, ix, {skip: self}) + '</blockquote>')
            .join('') +
          '</div>'
        : '') +
      '</div>'
    );
  }
  function cxEntry(e) {
    const prev = seenCx[e.id] || 0;
    if (cxNew(e)) {
      seenCx[e.id] = Date.now();
      keepCx();
    }
    const c = catOf(e),
      tl = timeline(e, ses),
      re = index([e]).re,
      back = L.filter(o => o.id !== e.id && (hits(re, o.x) || liveNotes(o).some(n => hits(re, n.x))));
    let h =
      `<article class="dent"><p class="dk"><button data-a="dv" data-v="cat:${c}">${icon(c)}${esc(CN[c])}</button>` +
      (e.g ? `<span>${esc(e.g)}</span>` : '') +
      `</p><h1>${esc(e.t)}</h1>`;
    if ((e.al || []).length) h += `<p class="dal">Altri nomi: ${esc(e.al.join(', '))}</p>`;
    if (e.img && /^data:image\//.test(e.img)) h += `<img class="dim" alt="" data-img="e:${esc(e.id)}">`;
    if (hasBody(e) || e.tp || e.ss) h += '<div class="dtx">' + entryHTML(e, p => rich(p, ix, {skip: e.id})) + '</div>';
    if (tl.length)
      h +=
        '<div class="dtl"><div class="dtlh"><h3>Diario</h3>' +
        (tl.length > 1 ? '<button data-a="dord">' + (ordNew ? 'Dal primo incontro' : 'Prima i più recenti') + '</button>' : '') +
        '</div>' +
        (ordNew ? tl.slice().reverse() : tl).map(b => tlBlock(b, prev, e.id)).join('') +
        '</div>';
    if (back.length) h += `<div class="dx"><h3>Se ne parla anche in</h3><div class="dj">${back.map(chip).join('')}</div></div>`;
    if (window.__mappa && window.__mappa.at(e.id))
      h += `<div class="dx"><div class="dj"><button data-a="dv" data-v="map:${esc(e.id)}">${icon('luoghi')}Sulla mappa</button></div></div>`;
    const mb = window.__bib ? window.__bib.find([e.t].concat(e.al || [])) : [];
    if (mb.length)
      h +=
        '<div class="dx"><h3>Nel manuale</h3><div class="dj">' +
        mb.map(s => `<button data-a="dv" data-v="b:${esc(s.id)}">${esc(s.t)}</button>`).join('') +
        '</div></div>';
    return `${h}</article>`;
  }
  // ---- Cronache
  const sesTitle = s => {
    const n = sesName(s);
    return DEF.test(n) ? n : n.replace(STRIP, '');
  };
  function crList() {
    const l = pubSes();
    if (!l.length) return '<p class="d0">Qui arriveranno i riassunti delle sessioni.</p>';
    return (
      '<div class="dses">' +
      l
        .map(s => {
          const def = DEF.test(sesName(s));
          return (
            '<button class="dsc' +
            (crNew(s) ? ' nw' : '') +
            `" data-a="dv" data-v="s:${esc(s.id)}">` +
            (def ? '' : `<small>Sessione ${esc(s.n || '')}</small>`) +
            `<b>${esc(sesTitle(s))}</b>` +
            (sesWhen(s) ? `<em>${esc(sesWhen(s))}</em>` : '') +
            `<span>${esc(clip(plain(s.riassunto), 220))}</span></button>`
          );
        })
        .join('') +
      '</div>'
    );
  }
  function crRead(s) {
    if (crNew(s)) {
      seenCr[s.id] = s.at || Date.now();
      keepCr();
    }
    const l = pubSes(),
      i = l.findIndex(x => x.id === s.id),
      newer = l[i - 1],
      older = l[i + 1],
      ids = cited(s.riassunto, ix).filter(id => by[id]),
      w = sesWhen(s);
    L.forEach(e => {
      if (ids.indexOf(e.id) < 0 && liveNotes(e).some(n => n.s === s.id)) ids.push(e.id);
    });
    let h =
      '<article class="dread">' +
      (DEF.test(sesName(s)) && !w
        ? ''
        : '<p class="dk">' +
          (DEF.test(sesName(s)) ? '' : `<span>Sessione ${esc(s.n || '')}</span>`) +
          (w ? `<span>${esc(w)}</span>` : '') +
          '</p>') +
      `<h1>${esc(sesTitle(s))}</h1><div class="dtx dcap">` +
      paras(s.riassunto, p => rich(p, ix)) +
      '</div>';
    if (ids.length)
      h +=
        '<div class="dx"><h3>In questa sessione</h3><div class="dj">' +
        ids.map(id => `<button data-a="dv" data-v="e:${esc(id)}">${icon(catOf(by[id]))}${esc(by[id].t)}</button>`).join('') +
        '</div></div>';
    if (older || newer)
      h +=
        '<div class="dpn">' +
        (older ? `<button data-a="dgo" data-v="s:${esc(older.id)}">‹ ${esc(sesName(older))}</button>` : '<span></span>') +
        (newer ? `<button data-a="dgo" data-v="s:${esc(newer.id)}">${esc(sesName(newer))} ›</button>` : '<span></span>') +
        '</div>';
    return `${h}</article>`;
  }
  // ---- Messaggi
  // ---- Documenti: lettere, pergamene e appunti che il personaggio ha in tasca, sopra i messaggi
  const docWho = d =>
    d.locked
      ? 'per te'
      : d.sh && d.sh.by && d.sh.by !== 'm'
        ? d.sh.by === E.id
          ? 'l’hai mostrato al gruppo'
          : `mostrato da ${pgName(d.sh.by)}`
        : d.to === 'tutti' || d.pub
          ? 'per tutto il gruppo'
          : Array.isArray(d.to) && d.to.length > 1
            ? 'per te e ' +
              d.to
                .filter(x => x !== E.id)
                .map(pgName)
                .join(', ')
            : 'solo per te';
  function docShelf() {
    const l = docs();
    if (!l.length) return '';
    return (
      '<h3 class="dsh">Documenti</h3><div class="dshelf">' +
      l
        .map(
          d =>
            `<button class="dcard k-${esc(d.k || 'lettera')}` +
            (docNew(d) ? ' nw' : '') +
            (d.locked ? ' lk' : '') +
            `" data-a="dv" data-v="d:${esc(d.id)}"><small>` +
            esc(d.locked ? 'Documento' : KN[d.k] || 'Documento') +
            ` · ${AGO(d.at)}</small><b>` +
            esc(d.locked ? 'Sigillato per un altro tuo dispositivo' : d.tit || KN[d.k] || 'Documento') +
            `</b><em>${esc(docWho(d))}</em></button>`
        )
        .join('') +
      '</div><h3 class="dsh">Messaggi</h3>'
    );
  }
  let armShow = '';
  function docRead(d) {
    if (docNew(d) && Dx()) Dx().read(d.id);
    let h = `<article class="dread ddoc"><p class="dk"><span>${esc(KN[d.k] || 'Documento')} · ${esc(docWho(d))}</span><span>${AGO(d.at)}</span></p>`;
    if (d.locked)
      return `${h}<p class="dlock">Questo documento è stato chiuso per i dispositivi che avevi quando il master l’ha consegnato. Arriva anche qui appena il master apre la sua pagina con la parola del master.</p></article>`;
    const sealed = d.se && !d.pub && broken.indexOf(d.id) < 0;
    h += docHTML(d, t => paras(t, p => rich(p, ix)), {sealed, imgAttr: `data-img="d:${esc(d.id)}"`});
    h +=
      '<div class="dact">' +
      (!d.pub
        ? '<button class="btn' +
          (armShow === d.id ? ' arm' : '') +
          `" data-a="dshow" data-v="${esc(d.id)}">` +
          (armShow === d.id ? 'Conferma: lo vedranno tutti' : 'Mostra al gruppo') +
          '</button>'
        : `<button class="btn" data-a="dscr" data-v="${esc(d.id)}">Mostra sullo schermo del tavolo</button>`) +
      '</div>';
    if (!d.pub) h += '<p class="dnote">Mostrarlo è come passarlo agli altri: compare nel loro diario e sullo schermo del tavolo.</p>';
    return `${h}</article>`;
  }
  E.ACT.dbreak = v => {
    const w = dwi.querySelector('.dseal');
    if (!w || w.classList.contains('open')) return;
    w.classList.add('open');
    if (broken.indexOf(v) < 0) {
      broken.push(v);
      broken = broken.slice(-200);
      LS.s(`eco-sigilli-${code}`, JSON.stringify(broken));
    }
    try {
      navigator.vibrate && navigator.vibrate([20, 30, 60]);
    } catch (e) {}
    if (window.__sfx) window.__sfx('pagina');
  };
  E.ACT.dshow = v => {
    if (armShow !== v) {
      armShow = v;
      render(false);
      setTimeout(() => {
        if (armShow === v) {
          armShow = '';
          render(false);
        }
      }, 3800);
      return;
    }
    armShow = '';
    if (Dx())
      Dx()
        .show(v)
        .then(() => E.say({rows: [{big: '', l: 'Mostrato al gruppo', s: 'ora lo vedono tutti, anche sullo schermo del tavolo'}], ms: 3500}))
        .catch(() => E.say({rows: [{big: '✕', cls: 'lo', l: 'Non è partito', s: 'riprova tra poco'}]}));
  };
  E.ACT.dscr = v => {
    if (Dx()) Dx().screen(v);
    E.say({rows: [{big: '', l: 'Sullo schermo del tavolo', s: 'lo vedono tutti'}], ms: 3000});
  };
  function msList() {
    const l = msgs(),
      dh = docShelf();
    if (!l.length) return `${dh}<p class="d0">Nessun messaggio dal master, per ora.</p>`;
    return (
      dh +
      l
        .map(
          m =>
            '<button class="dms' +
            (msgNew(m) ? ' nw' : '') +
            `" data-a="dv" data-v="m:${esc(m.id)}"><span class="mh"><b>${esc(m.titolo || 'Messaggio')}</b><small>${AGO(m.at)}</small></span>` +
            (m.priv ? '<em>solo per te</em>' : '') +
            (m.testo || m.img
              ? `<span class="mx">${esc(clip(plain(m.testo), 160))}` +
                (m.img ? (m.testo ? ' ' : '') + '<i>con immagine</i>' : '') +
                '</span>'
              : '') +
            '</button>'
        )
        .join('')
    );
  }
  function msRead(m) {
    if (msgNew(m) && Mx()) Mx().read(m.id);
    let h =
      '<article class="dread"><p class="dk"><span>' +
      (m.priv ? 'Solo per te' : 'A tutto il gruppo') +
      `</span><span>${AGO(m.at)}</span></p><h1>${esc(m.titolo || 'Messaggio')}</h1>`;
    if (m.testo) h += '<div class="dtx">' + paras(m.testo, p => rich(p, ix)) + '</div>';
    if (m.img && /^data:image\//.test(m.img)) h += `<img class="dim" alt="" data-img="m:${esc(m.id)}">`;
    return `${h}</article>`;
  }

  // le regole scritte dal master per questo tavolo, in cima al manuale
  const casaH = () => {
    const l = window.__casa || [];
    return l.length
      ? '<div class="dcasa"><h3 class="dg" style="margin-top:0">Regole della casa</h3>' +
          l
            .map(
              r =>
                `<div class="dr"><b>${esc(r.n)}</b><p>${esc(r.b)}</p>` +
                (r.x.length ? '<ul>' + r.x.map(x => `<li>${esc(x.replace(/^• /, ''))}</li>`).join('') + '</ul>' : '') +
                '</div>'
            )
            .join('') +
          '</div>'
      : '';
  };
  const gone = '<p class="d0">Questa pagina non c’è più.</p>';
  function view(v) {
    if (v === 'inv') return window.__inv ? window.__inv.section() : '<p class="d0">L’inventario arriva appena il tavolo è collegato.</p>';
    if (v === 'bib')
      return casaH() + (window.__bib ? window.__bib.home() : '<p class="d0">Il manuale arriva appena il tavolo è collegato.</p>');
    if (v.startsWith('b:')) return window.__bib ? window.__bib.read(v.slice(2)) : gone;
    if (v === 'codex') return cxHome();
    if (v === 'cron') return crList();
    if (v === 'msg') return msList();
    const id = v.slice(v.indexOf(':') + 1);
    if (v.startsWith('cat:')) return cxCat(id);
    if (v.startsWith('e:')) return by[id] ? cxEntry(by[id]) : gone;
    if (v.startsWith('map:')) return window.__mappa && window.__mappa.has() ? `<div class="dmap">${window.__mappa.body(id)}</div>` : gone;
    if (v.startsWith('s:')) {
      const s = ses.find(x => x.id === id && (x.riassunto || '').trim());
      return s ? crRead(s) : gone;
    }
    if (v.startsWith('m:')) {
      const m = msgs().find(x => x.id === id);
      return m ? msRead(m) : gone;
    }
    if (v.startsWith('d:')) {
      const d = docs().find(x => x.id === id);
      return d ? docRead(d) : gone;
    }
    return gone;
  }
  function zoom(src) {
    const v = document.createElement('div');
    v.id = 'diav';
    v.innerHTML = '<img alt="">';
    v.querySelector('img').src = src;
    v.addEventListener('click', () => v.remove());
    document.body.appendChild(v);
  }
  function render(reset) {
    if (ov.hidden || !stack.length) return;
    const v = stack[stack.length - 1],
      s = secOf(v);
    if (lastSec !== s) {
      lastSec = s;
      LS.s(`eco-dia-${code}`, s);
    }
    title.textContent = SN[s];
    backB.setAttribute('aria-label', stack.length > 1 ? 'Indietro' : 'Torna alla scheda');
    const ae = document.activeElement;
    if (!reset && v === 'bib' && ae && ae.id === 'bq') {
      const r = dwi.querySelector('#bres');
      if (r && window.__bib) r.innerHTML = window.__bib.results(ae.value);
      const c = dwi.querySelector('.dcasa'),
        h = casaH();
      if (c) c.outerHTML = h;
      else if (h) dwi.insertAdjacentHTML('afterbegin', h);
      dots();
      return;
    }
    if (!reset && v === 'codex' && ae && ae.id === 'dq') {
      const r = dwi.querySelector('#dres');
      if (r) r.innerHTML = cxBody();
      dots();
      return;
    }
    const y = dw.scrollTop;
    dwi.innerHTML = view(v);
    dwi.querySelectorAll('img[data-img]').forEach(im => {
      const k = im.dataset.img,
        id = k.slice(2);
      const src =
        k[0] === 'e'
          ? (by[id] || {}).img
          : k[0] === 'd'
            ? (docs().find(m => m.id === id) || {}).img
            : (msgs().find(m => m.id === id) || {}).img;
      if (src) {
        im.src = src;
        im.onclick = () => zoom(src);
      }
    });
    const dm = dwi.querySelector('.dmap');
    if (dm && window.__mappa) window.__mappa.after(dm, v.startsWith('map:') ? v.slice(4) : null);
    dots();
    dw.scrollTop = reset ? 0 : y;
  }
  // la mappa cambia (un luogo svelato, il gruppo che si sposta): si ridisegna solo se la stai guardando
  window.__diaRefresh = () => {
    if (ov.hidden || !stack.length) return;
    const v = stack[stack.length - 1];
    if (/^map:/.test(v) || (v === 'codex' && home === 'map')) render(false);
  };

  // navigazione: ogni passo è anche un passo della cronologia, così il tasto Indietro di Android torna dove eri
  const pushH = () => {
    try {
      history.pushState({dia: stack.length}, '');
    } catch (e) {}
  };
  function open(v) {
    const s = secOf(v) || lastSec;
    if (ov.hidden) {
      ov.hidden = false;
      stack = [s];
      pushH();
      if (v && v !== s) {
        stack.push(v);
        pushH();
      }
      const t = document.getElementById('toast');
      if (t) t.classList.remove('on');
      render(true);
      if (window.__tvPos) window.__tvPos();
      return;
    }
    if (!v || v === s) sec(s);
    else go(v);
  }
  function go(v) {
    if (stack[stack.length - 1] === v) return;
    stack.push(v);
    pushH();
    render(true);
    if (window.__sfx) window.__sfx('pagina');
  }
  function sec(s) {
    if (stack.length <= 1) {
      stack = [s];
      render(true);
      return;
    }
    pending = s;
    history.go(-(stack.length - 1));
  }
  function hide() {
    if (ov.hidden) return;
    ov.hidden = true;
    stack = [];
    pending = null;
    dwi.innerHTML = '';
    dots();
    if (window.__tvPos) window.__tvPos();
  }
  addEventListener('popstate', e => {
    if (ov.hidden) return;
    const n = (e.state && e.state.dia) || 0;
    stack = stack.slice(0, n);
    if (pending && stack.length) stack = [pending];
    pending = null;
    if (!stack.length) hide();
    else render(true);
  });
  E.ACT.diario = v => open(v || '');
  E.ACT.dv = v => {
    if (ov.hidden) open(v);
    else go(v);
  };
  E.ACT.cx = id => E.ACT.dv(`e:${id}`);
  E.ACT.dgo = v => {
    stack[stack.length - 1] = v;
    render(true);
  };
  E.ACT.dsec = s => sec(s);
  E.ACT.dmode = v => {
    mode = v === 's' ? 's' : 'g';
    LS.s('eco-cx-mode', mode);
    render(false);
  };
  E.ACT.dhome = v => {
    home = ['chr', 'map'].includes(v) ? v : 'cat';
    LS.s('eco-cx-home', home);
    render(false);
  };
  E.ACT.dord = () => {
    ordNew = !ordNew;
    LS.s('eco-cx-ord', ordNew ? '1' : '0');
    render(false);
  };
  E.ACT.dback = () => {
    if (history.state && history.state.dia) history.back();
    else hide();
  };
  E.ACT.dclose = () => {
    const n = history.state && history.state.dia;
    if (n) history.go(-n);
    else hide();
  };
  ov.addEventListener('input', e => {
    if (e.target.id === 'bq' && window.__bib) {
      const r = dwi.querySelector('#bres');
      if (r) r.innerHTML = window.__bib.results(e.target.value);
      return;
    }
    if (e.target.id === 'dq') {
      q = e.target.value;
      const r = dwi.querySelector('#dres');
      if (r) r.innerHTML = cxBody();
    }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape' && !ov.hidden) E.ACT.dclose();
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('cxl')) {
      e.preventDefault();
      e.target.click();
    }
  });
  window.__diaBib = () => {
    const v = stack[stack.length - 1];
    if (!ov.hidden && secOf(v) === 'bib') render(false);
  };
  window.__diaMsgs = () => {
    dots();
    const v = stack[stack.length - 1];
    if (!ov.hidden && secOf(v) === 'msg') render(false);
  };

  // le voci svelate insieme arrivano in un solo avviso
  // gli appunti nuovi su voci già note arrivano con calma: il master potrebbe stare ancora scrivendo
  function announce(k) {
    const ids = k === 'u' ? upd : fresh,
      f = ids.map(id => by[id]).filter(e => e && cxNew(e));
    if (k === 'u') upd = [];
    else fresh = [];
    if (!f.length || (!ov.hidden && window.__diaSec() === 'codex')) return;
    const one = f.length === 1;
    E.say({
      rows: [
        {
          big: '✦',
          cls: 'acc',
          l: one ? esc(f[0].t) : f.length + (k === 'u' ? ' voci aggiornate' : ' nuove voci'),
          s: k === 'u' && one ? 'nuovo appunto nel Codex' : 'nel Codex'
        }
      ],
      btns: [{t: 'Leggi', a: 'dv', v: one ? `e:${f[0].id}` : 'codex'}],
      ms: 7000
    });
  }
  const live = () => {
    dots();
    if (!ov.hidden && window.__diaSec() !== 'inv') render(false);
  };
  window.__diaInv = () => dots();
  // per la lente della scheda: tutto quello che il diario sa, con il posto dove si apre. Il manuale è lungo e si cerca a parte (biblioteca.js)
  window.__diaCerca = () => {
    const piano = t =>
        plain(t)
          .replace(/(^|\s)(?:#{1,3}|[-•>|])(?=\s)/g, '$1')
          .replace(/\s+/g, ' ')
          .trim(),
      f = e =>
        Object.values(e.f || {})
          .filter(x => typeof x === 'string')
          .join(' ');
    return L.map(e => ({
      dia: `e:${e.id}`,
      ti: e.t,
      ctx: `Codex · ${CN[catOf(e)] || ''}`,
      tx: piano(e.x || f(e)),
      al: (e.al || []).join(' ') + ` ${piano(f(e))}`
    }))
      .concat(
        ses
          .filter(s => (s.riassunto || '').trim())
          .map(s => ({dia: `s:${s.id}`, ti: sesTitle(s), ctx: `Cronache · sessione ${s.n || ''}`, tx: piano(s.riassunto)}))
      )
      .concat(msgs().map(m => ({dia: `m:${m.id}`, ti: m.titolo || 'Messaggio', ctx: 'Messaggi', tx: piano(m.testo || '')})))
      .concat(
        docs()
          .filter(d => !d.locked)
          .map(d => ({
            dia: `d:${d.id}`,
            ti: d.tit || 'Documento',
            ctx: 'Documenti',
            tx: d.se && broken.indexOf(d.id) < 0 ? 'chiuso col sigillo' : piano(d.tx || '')
          }))
      )
      .concat(
        window.__inv && window.__inv.cose
          ? window.__inv
              .cose()
              .map(i => ({dia: 'inv', ti: i.n, ctx: `Inventario · ${i.di}`, tx: i.d || (i.q > 1 ? `ce ne sono ${i.q}` : '')}))
          : []
      );
  };
  ready.then(x => {
    if (!x) return;
    const {F, db} = x;
    F.onSnapshot(
      F.collection(db, 'tavoli', code, 'codex'),
      qs => {
        const had = new Set(L.map(e => e.id)),
          cnt = {};
        L.forEach(e => {
          cnt[e.id] = liveNotes(e).length;
        });
        L = qs.docs
          .map(d => Object.assign({}, d.data(), {id: d.id}))
          .filter(e => e.t && String(e.t).trim())
          .sort(byTitle);
        by = {};
        L.forEach(e => {
          by[e.id] = e;
        });
        ix = index(L);
        if (loaded)
          L.forEach(e => {
            if (!had.has(e.id)) {
              if (cxNew(e) && fresh.indexOf(e.id) < 0) fresh.push(e.id);
            } else if (liveNotes(e).length > (cnt[e.id] || 0) && upd.indexOf(e.id) < 0) upd.push(e.id);
          });
        loaded = true;
        if (fresh.length) {
          clearTimeout(ft);
          ft = setTimeout(() => announce('f'), 900);
        }
        if (upd.length) {
          clearTimeout(ut);
          ut = setTimeout(() => announce('u'), 25000);
        }
        live();
      },
      () => {}
    );
    F.onSnapshot(
      F.collection(db, 'tavoli', code, 'sessioni'),
      qs => {
        ses = qs.docs.map(d => Object.assign({id: d.id}, d.data()));
        live();
      },
      () => {}
    );
  });
  dots();
}
