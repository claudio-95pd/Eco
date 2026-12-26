// la fine della serata: il riepilogo di ognuno, come la schermata dei risultati a fine livello.
// Ogni scheda tiene il proprio registro in tavoli/{t}/eventi/{pg} {ev:[{t,e,…}]}; il master tiene il suo in eventi/_m (gli scontri).
// Il master calcola il riepilogo e lo mette in tavoli/{t}/stato/serata {on,da,fine,r,at}: telefoni e schermo lo mostrano così com'è.
// Il falò: tavoli/{t}/stato/falo {id,long,a:[pg],at}. Ogni scheda riposa da sola, lo schermo accende il fuoco.
import {esc} from './attrezzi.js';
const MESI = [
  'gennaio',
  'febbraio',
  'marzo',
  'aprile',
  'maggio',
  'giugno',
  'luglio',
  'agosto',
  'settembre',
  'ottobre',
  'novembre',
  'dicembre'
];
const dayTxt = t => {
  const d = new Date(t);
  return `${d.getDate()} ${MESI[d.getMonth()]}`;
};
const NUM = ['zero', 'un', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'];
const nn = n => (n <= 10 ? NUM[n] : String(n));
const base = n =>
  String(n || '')
    .replace(/\s+\d+$/, '')
    .trim();

// i riconoscimenti, in ordine di precedenza: uno per personaggio, solo a chi è davvero in testa
const AW = [
  ['h20', 'Favorito dalla sorte', n => (n === 1 ? 'un 20 naturale' : `${nn(n)} 20 naturali`)],
  ['en', 'Mente acuta', n => (n === 1 ? 'ha sciolto l’indovinello' : `ha sciolto ${nn(n)} indovinelli`)],
  ['out', 'La lama più affilata', n => `${n} danni tirati`],
  ['sub', 'Lo scudo del gruppo', n => `ha incassato ${n} danni`],
  ['cure', 'Mani che curano', n => `${n} punti ferita curati`],
  ['inc', 'Tessitore di incantesimi', n => (n === 1 ? 'un incantesimo' : `${nn(n)} incantesimi lanciati`)],
  ['h1', 'In lite con i dadi', n => (n === 1 ? 'un 1 naturale' : `${nn(n)} volte 1 naturale`)],
  ['d', 'Sempre in prima fila', n => `${n} tiri`]
];

// il riepilogo, dai registri: lo calcola il master
export function calc({PG, ev, m, cx, inv, ten, da, fine}) {
  const inW = t => t >= da && t <= fine,
    r = {da, fine, pg: {}, cx: [], sc: {n: 0, k: 0, r: 0, foes: []}, com: [], top: null};
  PG.forEach(p => {
    const o = {d: 0, h20: 0, h1: 0, best: null, out: 0, cure: 0, sub: 0, ric: 0, ko: 0, inc: 0, rip: 0, en: 0, ogg: []};
    r.pg[p.id] = o;
    (ev[p.id] || [])
      .filter(x => x && inW(x.t))
      .forEach(x => {
        if (x.e === 'd') {
          o.d++;
          if (x.n === 20) o.h20++;
          if (x.n === 1) o.h1++;
          if (x.k !== 'death' && (!o.best || x.v > o.best.v)) o.best = {l: x.l, v: x.v};
          if (x.dm) o.out += x.dm;
        } else if (x.e === 'x') {
          if (x.k === 'heal') o.cure += x.v;
          else o.out += x.v;
        } else if (x.e === 'h') {
          if (x.n < 0) o.sub -= x.n;
          else o.ric += x.n;
        } else if (x.e === 'k') o.ko++;
        else if (x.e === 'c') o.inc++;
        else if (x.e === 'r') o.rip++;
      });
    if (o.best && (!r.top || o.best.v > r.top.v)) r.top = {pg: p.id, l: o.best.l, v: o.best.v};
  });
  (ten || []).filter(t => t.ok && t.pg && r.pg[t.pg] && inW(t.at || 0)).forEach(t => r.pg[t.pg].en++);
  (inv || [])
    .filter(i => i && i.c && inW(i.c) && !String(i.id || '').startsWith('g-'))
    .forEach(i => {
      const n = i.k === 'monete' ? 'Monete' : (i.q > 1 ? `${i.q} × ` : '') + (i.n || '');
      if (!n) return;
      if (i.o === 'comune') r.com.push(n);
      else if (r.pg[i.o]) r.pg[i.o].ogg.push(n);
    });
  (cx || [])
    .filter(c => c && c.rv && inW(c.rv))
    .sort((a, b) => a.rv - b.rv)
    .forEach(c => r.cx.push({t: c.t, c: c.c || 'altro'}));
  const foes = {};
  (m || [])
    .filter(x => x && x.e === 'f' && inW(x.t))
    .forEach(x => {
      r.sc.n++;
      r.sc.k += x.k || 0;
      r.sc.r += x.r || 0;
      (x.nn || []).forEach(n => {
        const b = base(n);
        if (b) foes[b] = (foes[b] || 0) + 1;
      });
    });
  r.sc.foes = Object.keys(foes).map(n => (foes[n] > 1 ? `${foes[n]} × ${n}` : n));
  // i riconoscimenti
  const has = new Set();
  AW.forEach(([k, t, s]) => {
    const L = PG.map(p => ({id: p.id, v: r.pg[p.id][k]}))
      .filter(x => x.v > 0)
      .sort((a, b) => b.v - a.v);
    if (!L.length) return;
    const top = L.filter(x => x.v === L[0].v),
      w = top.find(x => !has.has(x.id));
    if (!w) return;
    has.add(w.id);
    r.pg[w.id].tit = {n: t, s: s(w.v)};
  });
  return r;
}

const empty = r =>
  !r || (!Object.values(r.pg || {}).some(o => o.d || o.ogg.length || o.sub || o.ric) && !(r.cx || []).length && !(r.sc || {}).n);
export {empty};

// le voci di ogni personaggio: solo quelle che contano davvero
const LAB = {
  d: ['tiro', 'tiri'],
  h20: ['20 naturale', '20 naturali'],
  h1: ['1 naturale', '1 naturali'],
  out: ['danno tirato', 'danni tirati'],
  sub: ['danno subito', 'danni subiti'],
  ric: ['cura ricevuta', 'cure ricevute'],
  cure: ['cura data', 'cure date'],
  inc: ['incantesimo', 'incantesimi'],
  ko: ['volta a terra', 'volte a terra'],
  en: ['indovinello', 'indovinelli']
};
function stats(o) {
  return ['d', 'h20', 'h1', 'out', 'sub', 'ric', 'cure', 'inc', 'ko', 'en']
    .filter(k => k === 'd' || o[k])
    .map(k => ({v: o[k], l: LAB[k][o[k] === 1 ? 0 : 1]}));
}
const scTxt = sc =>
  !sc || !sc.n
    ? ''
    : (sc.n === 1 ? 'Uno scontro' : nn(sc.n).replace(/^./, c => c.toUpperCase()) + ' scontri') +
      (sc.k ? ` · ${sc.k}` + (sc.k === 1 ? ' nemico sconfitto' : ' nemici sconfitti') : '');

/* ---------------------------------------------------------------- sul telefono */
export const PHONE_CSS = /* css */ `
#fsr {
  position: fixed;
  inset: 0;
  z-index: 98;
  overflow: auto;
  background:
    radial-gradient(ellipse at 50% 0, color-mix(in srgb, var(--accent) 24%, transparent) 0, transparent 62%),
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px,
    var(--bg);
  color: var(--ink);
  animation: fsin 0.5s ease both;
  -webkit-overflow-scrolling: touch;
}
#fsr .in {
  max-width: 520px;
  margin: 0 auto;
  padding: calc(env(safe-area-inset-top) + 26px) 20px calc(env(safe-area-inset-bottom) + 26px);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}
#fsr .fd {
  font-size: 14px;
  color: var(--muted);
  letter-spacing: 0.04em;
}
#fsr h2 {
  margin: 4px 0 18px;
  font:
    700 clamp(30px, 9vw, 40px)/1.05 'Alegreya SC',
    Georgia,
    serif;
  color: var(--accent);
}
#fsr .fp {
  position: relative;
  width: 126px;
  height: 155px;
  background: center 18% / calc(100% - 10px) auto no-repeat;
  clip-path: var(--a-clip, none);
  animation: fspop 0.7s 0.15s cubic-bezier(0.2, 1.3, 0.4, 1) both;
}
#fsr .fp::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--a-ritratto) 50% 50%/100% 100% no-repeat;
}
#fsr .fn {
  margin-top: 12px;
  font-size: 20px;
  font-weight: 700;
}
#fsr .ft {
  margin: 14px 0 0;
  padding: 16px 26px;
  border: 1px solid transparent;
  border-image: var(--a-cornice) 114/34px round;
  background:
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px;
  animation: fsin 0.6s 0.5s ease both;
}
#fsr .ft b {
  display: block;
  font:
    700 21px/1.15 'Alegreya SC',
    Georgia,
    serif;
  color: var(--accent);
}
#fsr .ft span {
  display: block;
  font-size: 14px;
  color: var(--muted);
  margin-top: 3px;
}
#fsr .fg {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  margin-top: 20px;
}
#fsr .fg div {
  padding: 14px 6px 12px;
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/14px round;
  animation: fsin 0.45s ease both;
  animation-delay: calc(0.7s + var(--i) * 0.07s);
}
#fsr .fg b {
  display: block;
  font:
    700 28px/1 'Alegreya SC',
    Georgia,
    serif;
  font-variant-numeric: tabular-nums;
}
#fsr .fg span {
  display: block;
  font-size: 12.5px;
  color: var(--muted);
  margin-top: 5px;
}
#fsr .fb {
  margin: 16px 0 0;
  font-size: 14px;
  color: var(--muted);
}
#fsr .fb b {
  display: block;
  font-size: 17px;
  color: var(--ink);
  margin-top: 2px;
}
#fsr .sx {
  width: 100%;
  margin-top: 20px;
  text-align: left;
}
#fsr h3 {
  margin: 0 0 8px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--accent);
}
#fsr ul {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
#fsr li {
  padding: 10px 15px;
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/13px round;
  font-size: 15px;
}
#fsr .ch {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-start;
  gap: 7px;
}
#fsr .ch span {
  padding: 8px 13px;
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/12px round;
  font-size: 14px;
}
#fsr .fs {
  margin: 18px 0 0;
  font-size: 14.5px;
  color: var(--muted);
}
#fsr button {
  margin-top: 26px;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  padding: 15px 34px;
  border: 1px solid transparent;
  border-image: var(--a-acceso) 42 fill/16px round;
  background: none;
  color: var(--a-inchiostro);
  cursor: pointer;
}
@keyframes fsin {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
}
@keyframes fspop {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
}
@media (prefers-reduced-motion: reduce) {
  #fsr,
  #fsr * {
    animation: none !important;
  }
}
`;
export function phoneHTML(r, me, name) {
  const o = r.pg[me];
  if (!o) return '';
  let h = `<div class="in"><span class="fd">${esc(dayTxt(r.fine))}</span><h2>Fine della serata</h2><div class="fp" style="background-image:url(ritratti/${encodeURIComponent(me)}.webp)"></div><div class="fn">${esc(name)}</div>`;
  if (o.tit) h += `<p class="ft"><b>${esc(o.tit.n)}</b><span>${esc(o.tit.s)}</span></p>`;
  h +=
    '<div class="fg">' +
    stats(o)
      .map((x, i) => `<div style="--i:${i}"><b data-n="${x.v}">${x.v}</b><span>${esc(x.l)}</span></div>`)
      .join('') +
    '</div>';
  if (o.best) h += `<p class="fb">Il tuo tiro migliore<b>${esc(o.best.l)} · ${o.best.v}</b></p>`;
  if (o.ogg.length) h += '<div class="sx"><h3>Hai trovato</h3><ul>' + o.ogg.map(n => `<li>${esc(n)}</li>`).join('') + '</ul></div>';
  if (r.com.length) h += '<div class="sx"><h3>In comune</h3><ul>' + r.com.map(n => `<li>${esc(n)}</li>`).join('') + '</ul></div>';
  if (r.cx.length)
    h +=
      '<div class="sx"><h3>Il gruppo ha scoperto</h3><div class="ch">' +
      r.cx.map(c => `<span>${esc(c.t)}</span>`).join('') +
      '</div></div>';
  const sc = scTxt(r.sc);
  if (sc) h += `<p class="fs">${esc(sc)}</p>`;
  return `${h}<button type="button" data-fsr="x">Alla prossima</button></div>`;
}

/* ---------------------------------------------------------------- sullo schermo del tavolo */
export const SCREEN_CSS = /* css */ `
#fine {
  position: fixed;
  inset: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 22px;
  padding: 34px 30px;
  background: radial-gradient(ellipse at 50% 30%, rgba(9, 11, 15, 0.86), rgba(5, 6, 8, 0.98));
  animation: fnin 1s ease both;
}
#fine[hidden] {
  display: none;
}
#fine .hd {
  text-align: center;
}
#fine .hd small {
  display: block;
  font-size: 18px;
  color: var(--gold);
  letter-spacing: 0.06em;
}
#fine .hd h1 {
  margin: 2px 0 0;
  font:
    700 clamp(40px, 5vw, 64px)/1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--ink);
  text-shadow: 0 4px 30px rgba(0, 0, 0, 0.8);
}
#fine .cs {
  width: min(1280px, 100%);
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
}
#fine .c {
  position: relative;
  border: 0;
  border-image: none;
  background:
    linear-gradient(rgba(8, 8, 11, 0.42), rgba(8, 8, 11, 0.42)),
    var(--a-fondo) 0 0/256px;
  padding: 0 0 22px;
  display: flex;
  flex-direction: column;
  animation: fnup 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) both;
  animation-delay: calc(0.4s + var(--i) * 0.18s);
}
#fine .c::after {
  content: '';
  position: absolute;
  inset: -6px;
  border: 1px solid transparent;
  border-image: var(--a-cornice) 114/38px round;
  pointer-events: none;
}
#fine .c .pf {
  height: 150px;
  background: #111 center 16% / cover;
  -webkit-mask-image: linear-gradient(#000 55%, transparent);
  mask-image: linear-gradient(#000 55%, transparent);
}
#fine .c .nm {
  margin: -34px 16px 0;
  position: relative;
  font:
    700 26px/1.05 'Alegreya SC',
    Georgia,
    serif;
  color: var(--a, var(--ink));
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.9);
}
#fine .c .tt {
  margin: 8px 16px 0;
  padding: 9px 13px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px round;
}
#fine .c .tt b {
  display: block;
  font:
    700 18px/1.15 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold2);
}
#fine .c .tt span {
  display: block;
  font-size: 14px;
  color: var(--mut);
  margin-top: 2px;
}
#fine .c dl {
  margin: 10px 16px 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 5px 10px;
  font-size: 16.5px;
}
#fine .c dt {
  color: var(--mut);
}
#fine .c dd {
  margin: 0;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
}
#fine .c .og {
  margin: 10px 16px 0;
  font-size: 14.5px;
  color: var(--mut);
  line-height: 1.35;
}
#fine .c .og b {
  color: var(--ink);
  font-weight: 500;
}
#fine .c.away {
  opacity: 0.42;
  filter: grayscale(0.6);
}
#fine .ft {
  width: min(1280px, 100%);
  padding: 16px 22px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  animation: fnup 0.8s 1.3s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
#fine .ft h3 {
  margin: 0 0 6px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
#fine .ft .ch {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
#fine .ft .ch span {
  padding: 5px 11px;
  border-radius: 14px;
  border: 1px solid var(--rim2);
  background: rgba(255, 255, 255, 0.04);
  font-size: 16px;
}
#fine .ft .bx {
  flex: 1;
  min-width: 240px;
}
#fine .ft .sx {
  font-size: 17px;
}
#fine .ft .sx b {
  color: var(--gold2);
}
@keyframes fnin {
  from {
    opacity: 0;
  }
}
@keyframes fnup {
  from {
    opacity: 0;
    transform: translateY(26px);
  }
}
@media (prefers-reduced-motion: reduce) {
  #fine,
  #fine * {
    animation: none !important;
  }
}
`;
export function screenHTML(r, PG, title) {
  let h =
    '<div class="hd"><small>' +
    esc(title ? `${title} · ` : '') +
    `${esc(dayTxt(r.fine))}</small><h1>Fine della serata</h1></div><div class="cs">`;
  PG.forEach((p, i) => {
    const o = r.pg[p.id];
    if (!o) return;
    const idle = !o.d && !o.ogg.length && !o.sub && !o.ric;
    h +=
      '<article class="c win' +
      (idle ? ' away' : '') +
      `" data-pg="${esc(p.id)}" style="--i:${i};--a:${esc(p.accent || '')}"><div class="pf" style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"></div><div class="nm">${esc(p.short)}</div>`;
    if (idle) {
      h += '</article>';
      return;
    }
    if (o.tit) h += `<div class="tt"><b>${esc(o.tit.n)}</b><span>${esc(o.tit.s)}</span></div>`;
    h +=
      '<dl>' +
      stats(o)
        .slice(0, 6)
        .map(x => '<dt>' + esc(x.l.charAt(0).toUpperCase() + x.l.slice(1)) + `</dt><dd data-n="${x.v}">${x.v}</dd>`)
        .join('') +
      '</dl>';
    if (o.ogg.length)
      h += `<p class="og">Ha trovato <b>${esc(o.ogg.slice(0, 4).join(', '))}` + (o.ogg.length > 4 ? ' e altro' : '') + '</b></p>';
    h += '</article>';
  });
  h += '</div>';
  const bits = [];
  if (r.cx.length)
    bits.push(
      '<div class="bx"><h3>Scoperte</h3><div class="ch">' +
        r.cx
          .slice(0, 14)
          .map(c => `<span>${esc(c.t)}</span>`)
          .join('') +
        '</div></div>'
    );
  const sc = scTxt(r.sc),
    tp = r.top && PG.find(p => p.id === r.top.pg);
  if (sc || tp || r.com.length)
    bits.push(
      '<div class="bx">' +
        (sc ? `<p class="sx">${esc(sc)}` + (r.sc.foes.length ? `: <b>${esc(r.sc.foes.slice(0, 5).join(', '))}</b>` : '') + '</p>' : '') +
        (tp ? `<p class="sx">Il tiro della serata: <b>${esc(tp.short)} · ${esc(r.top.l)} · ${r.top.v}</b></p>` : '') +
        (r.com.length ? `<p class="sx">In comune: <b>${esc(r.com.slice(0, 5).join(', '))}</b></p>` : '') +
        '</div>'
    );
  if (bits.length) h += `<div class="ft win">${bits.join('')}</div>`;
  return h;
}

// i numeri salgono da zero, una volta sola
export function countUp(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.querySelectorAll('[data-n]').forEach((el, i) => {
    const n = +el.dataset.n;
    if (!(n > 1)) return;
    const t0 = performance.now() + 500 + i * 40,
      d = 900;
    el.textContent = '0';
    const f = t => {
      const k = Math.max(0, Math.min(1, (t - t0) / d));
      el.textContent = Math.round(n * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  });
}

/* ---------------------------------------------------------------- il fuoco */
// fiamme fatte di gradienti sfocati che tremolano, e scintille che salgono: niente immagini da scaricare
export const FIRE_CSS = /* css */ `
.fire {
  position: relative;
  width: var(--w, 180px);
  height: calc(var(--w, 180px) * 1.15);
}
.fire .lg {
  position: absolute;
  left: 8%;
  right: 8%;
  bottom: 0;
  height: 16%;
  border-radius: 40% 40% 30% 30%;
  background: linear-gradient(90deg, #2a160b, #4a2a14 40%, #2a160b);
  box-shadow: 0 0 30px rgba(255, 140, 40, 0.35);
}
.fire .lg.b {
  transform: rotate(14deg);
  bottom: 4%;
}
.fire .lg.a {
  transform: rotate(-12deg);
}
.fire .fl {
  position: absolute;
  left: 50%;
  bottom: 10%;
  width: 58%;
  height: 78%;
  margin-left: -29%;
  border-radius: 50% 50% 45% 45%/62% 62% 38% 38%;
  background: radial-gradient(ellipse at 50% 85%, #fff3c4 0, #ffc35a 22%, #ff7a1a 48%, rgba(220, 60, 10, 0) 72%);
  filter: blur(5px);
  transform-origin: 50% 100%;
  animation: flk 1.3s ease-in-out infinite alternate;
  mix-blend-mode: screen;
}
.fire .fl.s {
  width: 40%;
  margin-left: -32%;
  height: 58%;
  animation-duration: 1.05s;
  animation-delay: -0.4s;
}
.fire .fl.t {
  width: 38%;
  margin-left: -4%;
  height: 62%;
  animation-duration: 1.5s;
  animation-delay: -0.8s;
}
.fire .gl {
  position: absolute;
  left: -60%;
  right: -60%;
  bottom: -30%;
  height: 90%;
  background: radial-gradient(ellipse at 50% 70%, rgba(255, 150, 50, 0.38), rgba(255, 120, 30, 0) 65%);
  animation: glw 2.2s ease-in-out infinite alternate;
  pointer-events: none;
}
.fire .em {
  position: absolute;
  bottom: 40%;
  left: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: #ffcf7a;
  box-shadow: 0 0 6px #ff9a3a;
  opacity: 0;
  animation: emb 2.6s linear infinite;
  animation-delay: calc(var(--d) * 1s);
}
@keyframes flk {
  0% {
    transform: scale(1, 1) skewX(0);
  }
  35% {
    transform: scale(0.94, 1.06) skewX(2deg);
  }
  70% {
    transform: scale(1.04, 0.95) skewX(-3deg);
  }
  100% {
    transform: scale(0.97, 1.08) skewX(1deg);
  }
}
@keyframes glw {
  from {
    opacity: 0.75;
  }
  to {
    opacity: 1;
  }
}
@keyframes emb {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }
  10% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translate(calc(var(--x) * 1px), calc(var(--w, 180px) * -1.4));
  }
}
@media (prefers-reduced-motion: reduce) {
  .fire * {
    animation: none !important;
  }
  .fire .em {
    display: none;
  }
}
`;
export function fireHTML(w) {
  let e = '';
  for (let i = 0; i < 9; i++) e += `<i class="em" style="--d:${(i * 0.29).toFixed(2)};--x:${Math.round(Math.sin(i * 2.3) * 60)}"></i>`;
  return `<div class="fire" style="--w:${w || 180}px"><div class="gl"></div><div class="lg a"></div><div class="lg b"></div><div class="fl"></div><div class="fl s"></div><div class="fl t"></div>${e}</div>`;
}
export const restTxt = long =>
  long ? ['Riposo lungo', 'Si veglia a turno fino all’alba'] : ['Riposo breve', 'Un’ora di sosta attorno al fuoco'];
