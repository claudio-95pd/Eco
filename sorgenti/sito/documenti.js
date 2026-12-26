// i documenti: lettere, pergamene, appunti, avvisi e disegni che il master consegna a uno o più personaggi.
// Restano nel diario di chi li riceve, cifrati per i suoi dispositivi; chi li ha può mostrarli al gruppo, e allora diventano di tutti.
// tavoli/{t}/documenti/{id} {to:[pg]|'tutti', enc, pub:{tit,tx,img,k,fi,se}, sh:{by,at}, op:{pg:at}, at}
// tavoli/{t}/quaderni/{chiave}/documenti/{id} {tit,tx,img,k,fi,se,to,at}: la copia del master, per i telefoni che arrivano dopo
// tavoli/{t}/stato/documento {id,by,on,at}: il documento sullo schermo del tavolo
import {esc, riduci} from './attrezzi.js';
import {seal, can} from './cripta.js';
import {paras, rich, index} from './codex.js';
const KINDS = [
  ['lettera', 'Lettera'],
  ['pergamena', 'Pergamena'],
  ['appunto', 'Appunto'],
  ['avviso', 'Avviso pubblico'],
  ['disegno', 'Disegno o mappa']
];
export const KN = {};
KINDS.forEach(k => {
  KN[k[0]] = k[1];
});
const keep = o => ({
  tit: String(o.tit || ''),
  tx: String(o.tx || ''),
  img: o.img || null,
  k: KN[o.k] ? o.k : 'lettera',
  fi: String(o.fi || ''),
  se: !!o.se
});

// il bordo strappato di pergamene e appunti: sempre lo stesso per lo stesso documento
function rag(id, n) {
  let h = 2166136261;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0) % 1000) / 1000;
  const p = [],
    e = n || 1.6;
  for (let i = 0; i <= 20; i++) p.push(`${i * 5}% ${(r() * e).toFixed(2)}%`);
  for (let i = 0; i <= 20; i++) p.push(`${(100 - r() * e * 0.7).toFixed(2)}% ${i * 5}%`);
  for (let i = 20; i >= 0; i--) p.push(`${i * 5}% ${(100 - r() * e).toFixed(2)}%`);
  for (let i = 20; i >= 0; i--) p.push(`${(r() * e * 0.7).toFixed(2)}% ${i * 5}%`);
  return `polygon(${p.join(',')})`;
}

// il foglio: fmt trasforma il testo in HTML (nel diario con i link del Codex, sullo schermo così com'è)
export function docHTML(d, fmt, o) {
  o = o || {};
  const k = KN[d.k] ? d.k : 'lettera',
    torn = k === 'pergamena' || k === 'appunto';
  let h =
    `<div class="dpap k-${k}` +
    (o.big ? ' big' : '') +
    (o.sealed ? ' sealed' : '') +
    '"' +
    (torn ? ' style="clip-path:' + rag(d.id || d.tit, k === 'appunto' ? 2.4 : 1.4) + '"' : '') +
    '>';
  if (k === 'avviso') h += '<i class="nail a"></i><i class="nail b"></i>';
  if (d.se && !o.sealed && k === 'lettera') h += '<i class="wax broken" aria-hidden="true"><b></b><b></b></i>';
  if (d.tit) h += `<h2 class="dpt">${esc(d.tit)}</h2>`;
  if (d.img && /^data:image\//.test(d.img)) h += '<img class="dpi" alt=""' + (o.imgAttr ? ` ${o.imgAttr}` : ` src="${esc(d.img)}"`) + '>';
  if (d.tx) h += '<div class="dpx">' + (fmt ? fmt(d.tx) : esc(d.tx).replace(/\n/g, '<br>')) + '</div>';
  if (d.fi) h += `<p class="dpf">${esc(d.fi)}</p>`;
  h += '</div>';
  if (o.sealed)
    h = `<div class="dseal" data-a="dbreak" data-v="${esc(d.id || '')}" role="button" aria-label="Rompi il sigillo">${h}<div class="dsx"><i class="wax"><b></b><b></b></i><span>Tocca per rompere il sigillo</span></div></div>`;
  return h;
}

export const DOC_CSS = /* css */ `
.dpap {
  --ink: #2b2017;
  position: relative;
  margin: 4px auto 8px;
  max-width: 620px;
  padding: 30px 28px 26px;
  color: var(--ink);
  font:
    400 17px/1.55 'Alegreya',
    'IM Fell English',
    Georgia,
    serif;
  background: radial-gradient(ellipse at 30% 15%, #fbf3df, #efe1c0 55%, #dcc596 100%);
  box-shadow:
    0 14px 34px rgba(0, 0, 0, 0.45),
    inset 0 0 40px rgba(120, 80, 30, 0.18);
  border-radius: 2px;
  text-align: left;
}
.dpap .dpt {
  font:
    600 23px/1.2 'Alegreya SC',
    'IM Fell English',
    Georgia,
    serif;
  color: #3a2614;
  margin: 0 0 12px;
  letter-spacing: 0.01em;
}
.dpap .dpx p {
  margin: 0 0 0.7em;
}
.dpap .dpx p:last-child {
  margin-bottom: 0;
}
.dpap .dpx,
.dpap .dpx * {
  color: inherit;
}
.dpap .fx-o {
  color: #7d4f0c !important;
}
.dpap .fx-r {
  color: #8e2418 !important;
}
.dpap .fx-v {
  color: #2f6a2c !important;
}
.dpap .fx-a {
  color: #1f5679 !important;
}
.dpap a,
.dpap .cxl {
  color: #5b3a12 !important;
  text-decoration: underline;
  text-decoration-color: rgba(91, 58, 18, 0.4);
}
.dpap .dpi {
  display: block;
  max-width: 100%;
  margin: 6px auto 14px;
  border-radius: 2px;
  box-shadow: 0 2px 8px rgba(60, 35, 10, 0.35);
  cursor: zoom-in;
}
.dpap .dpf {
  margin: 16px 0 0;
  text-align: right;
  font-style: italic;
  font-size: 18px;
}
.dpap.k-lettera {
  background: radial-gradient(ellipse at 30% 10%, #fffaf0, #f3e8d0 60%, #e2d1ac 100%);
  padding-top: 36px;
}
.dpap.k-lettera .dpx {
  font-style: italic;
}
.dpap.k-pergamena {
  padding: 40px 34px 36px;
  background: radial-gradient(ellipse at 50% 45%, #f1e0b4, #e0c58c 62%, #b8945a 100%);
  text-align: center;
}
.dpap.k-pergamena .dpt {
  font-size: 26px;
  text-align: center;
}
.dpap.k-pergamena .dpx {
  text-align: left;
}
.dpap.k-appunto {
  max-width: 420px;
  padding: 26px 22px 22px;
  background: linear-gradient(180deg, #f4ecc8, #e9dca8);
  transform: rotate(-1.1deg);
  font-size: 17.5px;
}
.dpap.k-appunto .dpt {
  font-size: 19px;
}
.dpap.k-appunto .dpx {
  font-style: italic;
}
.dpap.k-avviso {
  padding: 34px 30px 30px;
  text-align: center;
  background: radial-gradient(ellipse at 50% 30%, #efe3c3, #dcc896 70%, #c3a76c 100%);
}
.dpap.k-avviso .dpt {
  font-size: 30px;
  line-height: 1.1;
  border-bottom: 2px solid rgba(58, 38, 20, 0.45);
  padding-bottom: 10px;
}
.dpap .nail {
  position: absolute;
  top: 12px;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #9a948a, #3a352e 70%);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.5);
}
.dpap .nail.a {
  left: 14px;
}
.dpap .nail.b {
  right: 14px;
}
.dpap.k-disegno {
  padding: 16px 16px 18px;
  background: #f3ead3;
}
.dpap.k-disegno .dpi {
  margin: 0 auto 12px;
}
.dpap.k-disegno .dpt {
  font-size: 19px;
  text-align: center;
  margin: 4px 0 6px;
}
.dpap.big {
  max-width: min(1000px, 88vw);
  font-size: 22px;
  padding: 46px 52px 40px;
}
.dpap.big .dpt {
  font-size: 34px;
}
.dpap.big .dpi {
  max-height: 52vh;
}
.wax {
  position: absolute;
  left: 50%;
  top: -14px;
  width: 54px;
  height: 54px;
  margin-left: -27px;
  display: block;
  pointer-events: none;
}
.wax b {
  position: absolute;
  top: 0;
  width: 27px;
  height: 54px;
  overflow: hidden;
}
.wax b::before {
  content: '';
  position: absolute;
  top: 0;
  width: 54px;
  height: 54px;
  border-radius: 50%;
  background: radial-gradient(circle at 38% 32%, #d0473a, #8f1d16 60%, #5d0f0b);
  box-shadow:
    0 3px 8px rgba(0, 0, 0, 0.45),
    inset 0 0 0 5px rgba(0, 0, 0, 0.12);
}
.wax b:first-child {
  left: 0;
}
.wax b:first-child::before {
  left: 0;
}
.wax b:last-child {
  right: 0;
}
.wax b:last-child::before {
  right: 0;
}
.wax b::after {
  content: '';
  position: absolute;
  top: 13px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid rgba(255, 200, 180, 0.28);
}
.wax b:first-child::after {
  left: 13px;
}
.wax b:last-child::after {
  right: 13px;
}
.wax.broken b:first-child {
  transform: translate(-5px, 2px) rotate(-14deg);
}
.wax.broken b:last-child {
  transform: translate(5px, 3px) rotate(12deg);
}
.dseal {
  position: relative;
  cursor: pointer;
  display: block;
}
.dseal .dpap {
  filter: blur(7px) saturate(0.6);
  transform: scaleY(0.94);
  transition:
    filter 0.7s ease,
    transform 0.7s ease;
}
.dseal .dsx {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: #f6e7c6;
  font-weight: 600;
  text-shadow: 0 2px 6px rgba(0, 0, 0, 0.8);
}
.dseal .dsx .wax {
  position: relative;
  left: auto;
  top: auto;
  margin: 0;
  width: 86px;
  height: 86px;
}
.dseal .dsx .wax b {
  width: 43px;
  height: 86px;
}
.dseal .dsx .wax b::before {
  width: 86px;
  height: 86px;
}
.dseal .dsx .wax b::after {
  top: 21px;
  width: 44px;
  height: 44px;
}
.dseal .dsx .wax b:first-child::after {
  left: 21px;
}
.dseal .dsx .wax b:last-child::after {
  right: 21px;
}
.dseal.open .dpap {
  filter: none;
  transform: none;
}
.dseal.open .dsx {
  pointer-events: none;
  animation: dsout 0.7s 0.35s ease both;
}
.dseal.open .dsx .wax b {
  transition:
    transform 0.6s cubic-bezier(0.3, 0.7, 0.3, 1),
    opacity 0.6s 0.2s;
}
.dseal.open .dsx .wax b:first-child {
  transform: translate(-60px, 40px) rotate(-40deg);
  opacity: 0;
}
.dseal.open .dsx .wax b:last-child {
  transform: translate(60px, 46px) rotate(36deg);
  opacity: 0;
}
@keyframes dsout {
  to {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dseal .dpap,
  .dseal.open .dsx,
  .dseal.open .dsx .wax b {
    transition: none;
    animation: none;
  }
  .dseal.open .dsx {
    opacity: 0;
  }
}
`;

// ---------------- dalla parte del master ----------------
// La composizione sta nel pannello «Messaggio» della regia; qui la scrittura, l'elenco e i telefoni nuovi.
export function master({F, db, table, PG, getKey, pg, short, ago, note, redraw}) {
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    Cl = (...p) => F.collection(db, 'tavoli', table, ...p);
  let docs = [],
    copies = {},
    toSel = new Set(),
    img = null,
    scr = null,
    unCp = null;
  const sealing = new Set();
  const pksOf = ids => {
    const o = {},
      P = pg();
    ids.forEach(id => {
      const d = P[id];
      if (d && d.pk) for (const dv in d.pk) if (d.pk[dv] && d.pk[dv].k) o[dv] = d.pk[dv].k;
    });
    return o;
  };
  F.onSnapshot(
    Cl('documenti'),
    q => {
      docs = q.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => (b.at || 0) - (a.at || 0));
      reseal();
      redraw('doc');
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'documento'),
    d => {
      scr = d.exists() ? d.data() : null;
      redraw('doc');
    },
    () => {}
  );
  const watchCopies = () => {
    if (unCp) {
      unCp();
      unCp = null;
    }
    copies = {};
    const k = getKey();
    if (!k) return;
    unCp = F.onSnapshot(
      Cl('quaderni', k, 'documenti'),
      q => {
        copies = {};
        q.docs.forEach(d => {
          copies[d.id] = d.data();
        });
        reseal();
        redraw('doc');
      },
      () => {}
    );
  };
  watchCopies();
  // un giocatore apre l'app su un dispositivo nuovo: i suoi documenti riservati gli arrivano anche lì
  async function reseal() {
    if (!can) return;
    for (const d of docs) {
      if (d.pub || !Array.isArray(d.to) || !d.enc || sealing.has(d.id)) continue;
      const c = copies[d.id];
      if (!c) continue;
      const pks = pksOf(d.to),
        miss = Object.keys(pks).filter(dv => !(d.enc.c && d.enc.c[dv]));
      if (!miss.length) continue;
      sealing.add(d.id);
      try {
        const enc = await seal(keep(c), pks);
        await F.setDoc(D('documenti', d.id), {enc}, {merge: true});
      } catch (e) {
      } finally {
        setTimeout(() => sealing.delete(d.id), 5000);
      }
    }
  }
  return {
    pgChanged: reseal,
    keyChanged: watchCopies,
    async file(f) {
      try {
        img = (await riduci(f, {q: 0.76, peso: 420000})).url;
        const p = document.getElementById('dprev');
        if (p) {
          p.innerHTML = '<img alt="">';
          p.querySelector('img').src = img;
        }
      } catch (x) {
        note('Questa immagine non si apre.', 1);
      }
    },
    html() {
      const k = getKey();
      let h =
        '<div class="frm"><span class="lab">A chi</span>' +
        PG.map(p => '<span class="ck' + (toSel.has(p.id) ? ' on' : '') + `" data-dto="${p.id}">${esc(p.short)}</span>`).join('') +
        '<span class="ck' +
        (toSel.has('tutti') ? ' on' : '') +
        '" data-dto="tutti">Tutto il gruppo</span></div>';
      h +=
        '<div class="frm"><select data-f="dk" aria-label="Tipo di documento">' +
        KINDS.map(x => `<option value="${x[0]}">${x[1]}</option>`).join('') +
        '</select><input class="grow" data-f="dt" placeholder="Titolo (si legge sul foglio)"><label class="ckb"><input type="checkbox" data-f="dse"> sigillata</label></div>';
      h += '<div class="frm"><textarea data-f="dx" placeholder="Il testo del documento, come lo leggerà il personaggio"></textarea></div>';
      h +=
        '<div class="frm"><input class="grow" data-f="df" placeholder="Firma (facoltativa)"><label class="bt" style="cursor:pointer">Immagine<input type="file" accept="image/*" id="dimg" hidden></label><span class="prev" id="dprev">' +
        (img ? `<img alt="" src="${img}">` : '') +
        '</span><button class="bt" id="dpv" type="button">Anteprima</button><button class="bt gold" id="dgo" type="button">Consegna</button></div>';
      h +=
        '<p class="note">' +
        (k
          ? 'Il documento resta nel diario di chi lo riceve. Chi lo ha può mostrarlo al gruppo; se cambia telefono gli arriva anche lì.'
          : 'Il documento resta nel diario di chi lo riceve. Apri con la parola del master: così arriva anche sui telefoni nuovi e puoi mostrarlo a tutti quando vuoi.') +
        '</p>';
      if (docs.length)
        h +=
          '<div class="ml">' +
          docs
            .slice(0, 15)
            .map(d => {
              const c = copies[d.id],
                pub = d.pub,
                t = (pub && pub.tit) || (c && c.tit) || 'Documento riservato',
                kk = (pub && pub.k) || (c && c.k) || 'lettera';
              const who = d.to === 'tutti' ? 'a tutto il gruppo' : 'a ' + (d.to || []).map(short).join(', '),
                op = d.op || {};
              const st =
                d.to === 'tutti' ? '' : (d.to || []).map(id => short(id) + (op[id] ? ' l’ha letto' : ' non l’ha ancora letto')).join(' · ');
              const shown = d.sh ? (d.sh.by === 'm' ? 'mostrato a tutti' : `mostrato al gruppo da ${short(d.sh.by)}`) : '';
              const onS = scr && scr.on && scr.id === d.id;
              return (
                `<div class="mi"><div class="tx"><b>${esc(t)}</b><small>${esc(KN[kk] || 'Documento')} · ${esc(who)} · ${ago(d.at)}` +
                (st ? ` · ${esc(st)}` : '') +
                (shown ? ` · ${esc(shown)}` : '') +
                '</small></div>' +
                (pub
                  ? `<button class="bt" data-dscr="${esc(d.id)}" type="button">` +
                    (onS ? 'Togli dallo schermo' : 'Sullo schermo') +
                    '</button>'
                  : c
                    ? `<button class="bt" data-dpub="${esc(d.id)}" type="button">Mostra a tutti</button>`
                    : '') +
                `<button class="bt ghost" data-ddel="${esc(d.id)}" type="button">Ritira</button></div>`
              );
            })
            .join('') +
          '</div>';
      return h;
    },
    // true se il clic era suo
    click(t, confirmed, R) {
      if (t.dataset.dto) {
        const v = t.dataset.dto;
        if (v === 'tutti') {
          toSel = toSel.has('tutti') ? new Set() : new Set(['tutti']);
        } else {
          toSel.delete('tutti');
          toSel.has(v) ? toSel.delete(v) : toSel.add(v);
        }
        redraw('doc', 1);
        return true;
      }
      if (t.id === 'dgo') {
        send(R);
        return true;
      }
      if (t.id === 'dpv') {
        const o = form(R);
        if (!document.getElementById('dpcss')) {
          const c = document.createElement('style');
          c.id = 'dpcss';
          c.textContent = `${DOC_CSS}#dpvw{position:fixed;inset:0;z-index:120;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:6vh 4vw;background:rgba(5,5,8,.9);cursor:pointer}#dpvw>div{width:min(620px,100%)}`;
          document.head.appendChild(c);
        }
        const w = document.createElement('div');
        w.id = 'dpvw';
        w.title = 'Tocca per chiudere';
        w.innerHTML = '<div>' + docHTML(Object.assign({id: 'anteprima'}, o), t => paras(t, p => rich(p, index([]))), {}) + '</div>';
        const via = () => {
            w.remove();
            document.removeEventListener('keydown', esc_);
          },
          esc_ = e => {
            if (e.key === 'Escape') via();
          };
        w.addEventListener('click', via);
        document.addEventListener('keydown', esc_);
        document.body.appendChild(w);
        return true;
      }
      if (t.dataset.ddel) {
        if (!confirmed(t, 'Conferma: ritira', 'Ritira')) return true;
        const id = t.dataset.ddel;
        docs = docs.filter(d => d.id !== id);
        redraw('doc', 1);
        F.deleteDoc(D('documenti', id)).catch(() => {});
        const k = getKey();
        if (k) F.deleteDoc(D('quaderni', k, 'documenti', id)).catch(() => {});
        if (scr && scr.id === id) F.setDoc(D('stato', 'documento'), {on: false, at: Date.now()}, {merge: true}).catch(() => {});
        return true;
      }
      if (t.dataset.dpub) {
        const id = t.dataset.dpub,
          c = copies[id];
        if (!c) return true;
        if (!confirmed(t, 'Conferma: lo vedono tutti', 'Mostra a tutti')) return true;
        F.setDoc(D('documenti', id), {pub: keep(c), sh: {by: 'm', at: Date.now()}, enc: F.deleteField()}, {merge: true}).catch(() =>
          note('Non è partito: riprova.', 1)
        );
        return true;
      }
      if (t.dataset.dscr) {
        const id = t.dataset.dscr,
          on = !(scr && scr.on && scr.id === id);
        scr = {id, on, by: 'm', at: Date.now()};
        redraw('doc', 1);
        F.setDoc(D('stato', 'documento'), scr).catch(() => {});
        return true;
      }
      return false;
    }
  };
  function form(R) {
    const v = f => {
      const e = R.querySelector(`[data-f="${f}"]`);
      return e ? (e.type === 'checkbox' ? e.checked : e.value) : '';
    };
    return keep({tit: v('dt').trim(), tx: v('dx').trim(), img, k: v('dk'), fi: v('df').trim(), se: v('dse')});
  }
  async function send(R) {
    const o = form(R);
    if (!o.tit && !o.tx && !o.img) {
      note('Scrivi almeno il titolo o il testo.', 1);
      return;
    }
    if (!toSel.size) {
      note('Scegli a chi consegnarlo.', 1);
      return;
    }
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      at = Date.now(),
      k = getKey();
    if (toSel.has('tutti')) {
      await F.setDoc(D('documenti', id), {to: 'tutti', pub: o, sh: {by: 'm', at}, at}).catch(() =>
        note('Il documento non è partito: riprova.', 1)
      );
    } else {
      const to = [...toSel],
        pks = pksOf(to),
        none = to.filter(id => !Object.keys(pksOf([id])).length);
      if (!can) {
        note('Questo browser non sa cifrare: usa Chrome, Safari o Firefox aggiornati.', 1);
        return;
      }
      if (none.length && !k) {
        note(
          `${none.map(short).join(', ')} non ha ancora aperto l’app: apri con la parola del master e il documento gli arriverà appena la apre.`,
          1
        );
        return;
      }
      const enc = await seal(o, pks);
      await F.setDoc(D('documenti', id), {to, enc, at}).catch(() => note('Il documento non è partito: riprova.', 1));
      if (k) F.setDoc(D('quaderni', k, 'documenti', id), Object.assign({}, o, {to, at})).catch(() => {});
    }
    ['dt', 'dx', 'df'].forEach(f => {
      const e = R.querySelector(`[data-f="${f}"]`);
      if (e) e.value = '';
    });
    const se = R.querySelector('[data-f="dse"]');
    if (se) se.checked = false;
    img = null;
    toSel = new Set();
    redraw('doc', 1);
    note('Consegnato.');
  }
}
