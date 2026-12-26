// l'inventario del gruppo: lo zaino di ogni personaggio, le cose in comune, la cassa e gli oggetti che consegna il master
// tavoli/{t}/inventario/{id}: {o:'comune'|pg, n, q, d, vis:'g'|'m', ev, ms, qs, by:'m'|pg, via, k:'monete', p:[r,a,o,i], at, c}
// tavoli/{t}/cassa/comune: {p:[r,a,o,i]} · tavoli/{t}/semi/{pg}: lo zaino iniziale è già stato creato
// tavoli/{t}/quaderni/{chiave}/oggetti/{id}: {seg} le proprietà nascoste, solo per il master
import {alfa, esc, rid, riduci} from './attrezzi.js';
export const COINS = [
  ['Rame', 'M.R.'],
  ['Argento', 'M.A.'],
  ['Oro', 'M.O.'],
  ['Imperio', 'M.I.']
];
export const purseTxt = p => {
  p = p || [];
  const t = COINS.map((c, i) => (+p[i] || 0 ? `${+p[i]} ${c[1]}` : '')).filter(Boolean);
  return t.join(' · ');
};
// le illustrazioni degli oggetti: rimpicciolite prima di salvarle, così l'inventario resta leggero
const piccola = async f => (await riduci(f, {lato: 900, q: 0.74, peso: 220000})).url;
const okImg = s => typeof s === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(s);
function zoom(src) {
  const v = document.createElement('div');
  v.className = 'ivzoom';
  v.innerHTML = '<img alt="">';
  v.querySelector('img').src = src;
  v.addEventListener('click', () => v.remove());
  document.body.appendChild(v);
}
document.addEventListener(
  'click',
  e => {
    const im = e.target.closest && e.target.closest('img[data-zoom]');
    if (im) {
      e.preventDefault();
      e.stopPropagation();
      zoom(im.src);
    }
  },
  true
);
const ord = (a, b) => (b.ev ? 1 : 0) - (a.ev ? 1 : 0) || (b.qs ? 1 : 0) - (a.qs ? 1 : 0) || alfa(a.n, b.n);
const paras = t =>
  window.__cxRich
    ? window.__cxRich(t)
    : String(t || '')
        .trim()
        .split(/\n\s*\n/)
        .filter(Boolean)
        .map(p => `<p>${esc(p.trim()).replace(/\n/g, '<br>')}</p>`)
        .join('');
// «Cotta di maglia, 5 giavellotti, scudo (simbolo sacro)» → un oggetto per voce, con la quantità davanti
function parseGear(txt) {
  const out = [];
  let d = 0,
    cur = '';
  for (const ch of String(txt || '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.$/, '')) {
    if (ch === '(') d++;
    if (ch === ')') d--;
    if (ch === ',' && d <= 0) {
      out.push(cur);
      cur = '';
    } else cur += ch;
  }
  out.push(cur);
  return out
    .map(s => s.trim())
    .filter(Boolean)
    .map(s => {
      let q = 1,
        n = s;
      const m = s.match(/^(\d+)\s+(.+)$/);
      if (m) {
        q = +m[1];
        n = m[2];
      }
      n = n.replace(/^(?:il|lo|la|i|gli|le|un|uno|una)\s+/i, '').replace(/^(?:l|un)['’]\s*/i, '');
      return {n: n.charAt(0).toUpperCase() + n.slice(1), q};
    });
}

// ---------------------------------------------------------------- sulla scheda di un giocatore
export function giocatore({E, LS, code, ready}) {
  const me = E.id,
    META = window.ECO_PG || [],
    nameOf = id =>
      id === 'comune' ? 'In comune' : (META.find(p => p.id === id) || {}).short || (META.find(p => p.id === id) || {}).name || id;
  let F = null,
    db = null,
    IT = {},
    cassa = [0, 0, 0, 0],
    seeded = null,
    loaded = false,
    gear = null,
    open = null,
    first = true;
  const SK = `eco-inv-${code}-${me}`;
  let seenAt = +LS.g(SK) || 0;
  const st = document.createElement('style');
  st.textContent = /* css */ `
.zaino .zl {
  display: flex;
  flex-direction: column;
}
.zaino .zi {
  border-top: 1px solid var(--line);
}
.zaino .zi:first-child {
  border-top: 0;
}
.zaino .zr {
  display: flex;
  align-items: baseline;
  gap: 8px;
  width: 100%;
  padding: 10px 0;
  text-align: left;
  color: var(--ink);
}
.zaino .zn {
  flex: 1;
  min-width: 0;
  font-size: 16px;
  line-height: 1.3;
}
.zaino .zq {
  color: var(--muted);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.zaino .zi.zev .zn {
  color: var(--accent);
  font-weight: 700;
}
.zaino .zm {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: -5px 0 9px;
}
.zaino .zb {
  font-style: normal;
  font-size: 13px;
  line-height: 1.5;
  padding: 0 8px;
  border-radius: 20px;
  border: 1px solid var(--line);
  color: var(--muted);
}
.zaino .zb.ms {
  border-color: var(--accent);
  color: var(--accent);
}
.zaino .zx {
  padding: 0 0 12px;
}
.zaino .zx p {
  font-size: 15px;
  line-height: 1.5;
  margin: 0 0 8px;
}
.zaino .zx .zms {
  color: var(--accent);
  font-style: italic;
}
.zaino .za {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
.zaino .za button,
.zaino .za select {
  font-size: 13.5px;
  padding: 7px 10px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  color: var(--ink);
}
.zaino .za .zqn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-right: 4px;
  font-variant-numeric: tabular-nums;
}
.zaino .za .zqn button {
  width: 36px;
  padding: 7px 0;
  text-align: center;
}
.zaino .za input {
  font-size: 14.5px;
  padding: 8px 10px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  flex: 1 1 100%;
  min-width: 0;
}
.zaino .za .zgo {
  border-color: var(--accent);
  color: var(--accent);
}
.zaino .zadd {
  display: flex;
  gap: 6px;
  margin-top: 10px;
}
.zaino .zadd input {
  font-size: 15px;
  padding: 9px 10px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  min-width: 0;
}
.zaino .zadd .zan {
  flex: 1;
}
.zaino .zadd .zaq {
  width: 58px;
  text-align: center;
}
.zaino .zadd button {
  padding: 9px 12px;
  border-radius: var(--r);
  border: 1px solid var(--accent);
  color: var(--accent);
  font-size: 14px;
  white-space: nowrap;
}
.zaino .zg summary {
  color: var(--muted);
  font-size: 14px;
  padding: 12px 0 4px;
  cursor: pointer;
}
.zaino .zgr {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 6px 0;
  color: var(--muted);
  font-size: 14.5px;
}
.zaino .zgr button {
  color: var(--accent);
  font-size: 13.5px;
}
.zaino .z0 {
  color: var(--muted);
  font-size: 14.5px;
  padding: 6px 0;
}
.zaino .zcoin {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  margin: 4px 0 8px;
  border: 1px dashed var(--accent);
  border-radius: var(--r);
}
.zaino .zcoin span {
  flex: 1;
  font-size: 15px;
}
.zaino .zcoin button {
  color: var(--accent);
  font-weight: 700;
  font-size: 14px;
}
.zlink {
  display: block;
  width: 100%;
  margin-top: 12px;
}
.zaino .zth {
  width: 34px;
  height: 34px;
  object-fit: cover;
  border-radius: 6px;
  border: 1px solid var(--line);
  flex: none;
  align-self: center;
}
.zaino .zim {
  display: block;
  width: 100%;
  max-height: 260px;
  object-fit: contain;
  background: var(--s2);
  border-radius: var(--r);
  border: 1px solid var(--line);
  margin: 2px 0 10px;
  cursor: zoom-in;
}
.zaino .za .zpic {
  font-size: 13.5px;
  padding: 7px 10px;
  border-radius: var(--r);
  border: 1px dashed var(--line);
  color: var(--muted);
  cursor: pointer;
}
.ivzoom {
  position: fixed;
  left: 0;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 96;
  background: rgba(0, 0, 0, 0.93);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  cursor: zoom-out;
}
.ivzoom img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
}
#dia .ivk {
  padding: 15px 16px 15px 19px;
  margin-top: 20px;
}
#dia .ivk h3 {
  color: var(--accent);
}
#dia .ivk h3 {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-family: var(--display);
  font-weight: 400;
  font-size: 20px;
  margin-bottom: 6px;
}
#dia .ivk h3 small {
  font-family: var(--body);
  font-size: 13px;
  color: var(--muted);
}
#dia .ivk.ivke {
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/14px round;
  padding: 14px 18px;
  margin-top: 0;
}
#dia .ivcs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  margin: 4px 0 6px;
}
#dia .ivcs label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  font-size: 13.5px;
  color: var(--muted);
}
#dia .ivcs input {
  width: 100%;
  text-align: center;
  font-size: 17px;
  padding: 8px 2px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
}
#dia .ivw {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
#dia .ivw div {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 15px;
  padding: 4px 0;
}
#dia .ivw div span {
  color: var(--muted);
  font-size: 13.5px;
  white-space: nowrap;
}
`;
  document.head.appendChild(st);

  const live = () => Object.values(IT).filter(i => !i.via);
  const visible = i => i.o === me || i.o === 'comune' || i.vis === 'g';
  const put = (id, o) => {
    IT[id] = Object.assign({}, IT[id] || {}, o);
    redraw();
    if (F) F.setDoc(F.doc(db, 'tavoli', code, 'inventario', id), o, {merge: true}).catch(() => {});
  };
  const isGift = i => i.by === 'm' && (i.o === me || i.o === 'comune');
  const unread = () => live().filter(i => isGift(i) && (i.c || i.at || 0) > seenAt).length;
  function badges(i, ctx) {
    const b = [];
    if (i.ev) b.push('<i class="zb ms">da non dimenticare</i>');
    if (i.qs) b.push('<i class="zb">missione</i>');
    if (i.ms) b.push('<i class="zb ms">proprietà da scoprire</i>');
    if (i.by === 'm') b.push('<i class="zb">dal master</i>');
    if (ctx === 'mine' && i.vis === 'g' && i.by !== 'm') b.push('<i class="zb">lo vede il gruppo</i>');
    return b.length ? `<div class="zm">${b.join('')}</div>` : '';
  }
  function rowHTML(i, ctx) {
    if (i.k === 'monete') {
      return i.o === me
        ? `<div class="zcoin"><span>Il master ti ha dato ${esc(purseTxt(i.p))}</span><button data-a="zcoin" data-v="${esc(i.id)}">Mettile nella borsa</button></div>`
        : '';
    }
    const op = open === i.id && ctx !== 'altri',
      mine = i.by !== 'm';
    let h =
      '<div class="zi' +
      (i.ev ? ' zev' : '') +
      `" data-id="${esc(i.id)}"><button class="zr" data-a="zt" data-v="${esc(i.id)}"` +
      (ctx === 'altri' ? ' disabled' : '') +
      ` aria-expanded="${op}">` +
      (okImg(i.img) ? `<img class="zth" alt="" src="${i.img}">` : '') +
      '<span class="zn">' +
      (i.ev ? '★ ' : '') +
      `${esc(i.n || 'Oggetto')}</span>` +
      ((+i.q || 1) > 1 ? `<span class="zq">×${+i.q}</span>` : '') +
      `</button>${badges(i, ctx)}`;
    if (ctx === 'altri' && (i.d || okImg(i.img)))
      h +=
        '<div class="zx">' +
        (okImg(i.img) ? `<img class="zim" alt="" data-zoom="1" src="${i.img}">` : '') +
        (i.d ? paras(i.d) : '') +
        '</div>';
    if (op) {
      h +=
        '<div class="zx">' +
        (okImg(i.img) ? `<img class="zim" alt="" data-zoom="1" src="${i.img}">` : '') +
        (i.d && !mine ? paras(i.d) : '') +
        (i.ms ? '<p class="zms">Le sue proprietà sono ancora da scoprire.</p>' : '') +
        `<div class="za"><span class="zqn"><button data-a="zq" data-v="${esc(i.id)}|-1" aria-label="Uno in meno">−</button><b>${+i.q || 1}</b><button data-a="zq" data-v="${esc(i.id)}|1" aria-label="Uno in più">+</button></span>` +
        (ctx === 'mine'
          ? (mine
              ? `<button data-a="zvis" data-v="${esc(i.id)}">` + (i.vis === 'g' ? 'Tienilo per te' : 'Mostralo al gruppo') + '</button>'
              : '') +
            `<button data-a="zmove" data-v="${esc(i.id)}|comune">Metti in comune</button><select class="zgive" data-id="${esc(i.id)}" aria-label="Dallo a un compagno"><option value="">Dallo a…</option>` +
            META.filter(p => p.id !== me)
              .map(p => `<option value="${esc(p.id)}">${esc(p.short || p.name)}</option>`)
              .join('') +
            '</select>'
          : `<button class="zgo" data-a="zmove" data-v="${esc(i.id)}|${esc(me)}">Lo prendo io</button>`) +
        `<button data-a="zvia" data-v="${esc(i.id)}">Non c’è più</button>` +
        (mine
          ? okImg(i.img)
            ? `<button data-a="znoimg" data-v="${esc(i.id)}">Togli l’immagine</button>`
            : `<label class="zpic">Aggiungi un’immagine<input type="file" accept="image/*" data-zimg="${esc(i.id)}" hidden></label>`
          : '') +
        (mine
          ? `<input class="zren" data-id="${esc(i.id)}" value="${esc(i.n || '')}" aria-label="Nome dell’oggetto"><input class="znote" data-id="${esc(i.id)}" value="${esc(i.d || '')}" placeholder="Una nota, se serve" aria-label="Nota">`
          : '') +
        '</div></div>';
    }
    return `${h}</div>`;
  }
  const addHTML = ctx =>
    '<div class="zadd"><input class="zan" placeholder="' +
    (ctx === 'comune' ? 'Aggiungi alle cose in comune' : 'Aggiungi un oggetto') +
    `" autocomplete="off" enterkeyhint="done" aria-label="Nuovo oggetto"><input class="zaq" type="number" min="1" value="1" inputmode="numeric" aria-label="Quantità"><button data-a="zadd" data-v="${ctx}">Aggiungi</button></div>`;
  function listOf(ctx) {
    return live()
      .filter(i => (ctx === 'mine' ? i.o === me : i.o === 'comune'))
      .sort(ord);
  }
  function goneOf(ctx) {
    return Object.values(IT)
      .filter(i => i.via && i.k !== 'monete' && (ctx === 'mine' ? i.o === me : i.o === 'comune'))
      .sort(ord);
  }
  const listHTML = ctx => {
    const l = listOf(ctx);
    return l.length
      ? l.map(i => rowHTML(i, ctx)).join('')
      : '<p class="z0">' + (ctx === 'mine' ? (loaded ? 'Lo zaino è vuoto.' : '…') : 'Ancora niente in comune.') + '</p>';
  };
  const goneHTML = ctx => {
    const g = goneOf(ctx);
    return g.length
      ? '<details class="zg"><summary>' +
          (ctx === 'mine' ? 'Non più con te' : 'Non più in comune') +
          ` · ${g.length}</summary>` +
          g
            .map(
              i =>
                `<div class="zgr"><span>${esc(i.n)}` +
                ((+i.q || 1) > 1 ? ` ×${+i.q}` : '') +
                `</span><button data-a="zback" data-v="${esc(i.id)}">Riprendi</button></div>`
            )
            .join('') +
          '</details>'
      : '';
  };
  const box = ctx =>
    `<div class="zaino" data-ctx="${ctx}"><div class="zl">${listHTML(ctx)}</div>${addHTML(ctx)}<div class="zgw">${goneHTML(ctx)}</div></div>`;
  // la sezione Inventario del diario
  function others() {
    return META.filter(p => p.id !== me)
      .map(p => {
        const l = live()
          .filter(i => i.o === p.id && i.vis === 'g' && i.k !== 'monete')
          .sort(ord);
        return (
          `<div class="ivk card"><h3>${esc(p.short || p.name)}<small>` +
          (l.length ? l.length + (l.length === 1 ? ' oggetto' : ' oggetti') + ' in vista' : 'niente in vista') +
          '</small></h3>' +
          (l.length ? '<div class="zaino"><div class="zl">' + l.map(i => rowHTML(i, 'altri')).join('') + '</div></div>' : '') +
          '</div>'
        );
      })
      .join('');
  }
  function evHTML() {
    const l = live()
      .filter(i => i.ev && visible(i) && i.k !== 'monete')
      .sort(ord);
    return l.length
      ? '<div class="ivk ivke"><h3>Da non dimenticare</h3><div class="ivw">' +
          l
            .map(
              i =>
                `<div>${esc(i.n)}<span>` +
                esc(i.o === me ? 'nel tuo zaino' : i.o === 'comune' ? 'in comune' : `ce l’ha ${nameOf(i.o)}`) +
                '</span></div>'
            )
            .join('') +
          '</div></div>'
      : '';
  }
  const cassaHTML = () =>
    '<div class="ivcs">' +
    COINS.map(
      (c, i) =>
        `<label>${c[0]}<input type="number" min="0" inputmode="numeric" data-cassa="${i}" value="${+cassa[i] || 0}" aria-label="Cassa comune: ${c[0]}"></label>`
    ).join('') +
    '</div>';
  function section() {
    seenAt = Date.now();
    LS.s(SK, String(seenAt));
    const pp = purseTxt(E.S().purse);
    return (
      `<div class="ivx ivev">${evHTML()}</div><div class="ivk card"><h3>Il tuo zaino<small>` +
      (pp ? esc(pp) : 'borsa vuota') +
      `</small></h3>${box('mine')}</div><div class="ivk card"><h3>In comune<small>la cassa e le cose del gruppo</small></h3><div class="ivx ivca">${cassaHTML()}</div>${box('comune')}</div><div class="ivx ivot">${others()}</div>`
    );
  }
  // aggiorna solo le parti che cambiano: chi sta scrivendo nel campo «Aggiungi» non perde il testo
  function redraw() {
    document.querySelectorAll('.zaino[data-ctx]').forEach(z => {
      const c = z.dataset.ctx,
        l = z.querySelector('.zl'),
        g = z.querySelector('.zgw');
      const ae = document.activeElement;
      if (l && !(ae && l.contains(ae) && ae.tagName === 'INPUT')) {
        const h = listHTML(c);
        if (l.innerHTML !== h) l.innerHTML = h;
      }
      if (g) {
        const h = goneHTML(c);
        if (g.innerHTML !== h) g.innerHTML = h;
      }
    });
    const ev = document.querySelector('#dia .ivev');
    if (ev) ev.innerHTML = evHTML();
    const ot = document.querySelector('#dia .ivot');
    if (ot) ot.innerHTML = others();
    document.querySelectorAll('[data-cassa]').forEach(inp => {
      if (document.activeElement !== inp) inp.value = +cassa[+inp.dataset.cassa] || 0;
    });
    if (window.__diaInv) window.__diaInv();
  }
  // le cose che questo personaggio può vedere e che non sono già nel suo zaino, sulla scheda
  const cose = () =>
    live()
      .filter(i => i.o !== me && visible(i) && i.k !== 'monete')
      .map(i => ({n: i.n, d: i.d || '', q: i.q || 1, di: i.o === 'comune' ? 'in comune' : `di ${nameOf(i.o)}`}));
  window.__inv = {section, unread, redraw, cose};

  // sulla scheda: lo zaino prende il posto dell'elenco dell'equipaggiamento
  const prev = window.__ecoExtra;
  window.__ecoExtra = (t, sec) => {
    if (prev) prev(t, sec);
    if (t === 'scheda') onScheda(sec);
  };
  function onScheda(sec) {
    if (!sec) return;
    const c = [...sec.querySelectorAll('.card')].find(x => {
      const h = x.querySelector('.ch h2');
      return h && /equipaggiamento|zaino/i.test(h.textContent);
    });
    if (!c) return;
    const pr = c.querySelector('.prose');
    if (pr) {
      if (gear === null) gear = pr.textContent;
      pr.outerHTML = box('mine');
    }
    const h2 = c.querySelector('.ch h2');
    if (h2) h2.textContent = 'Zaino';
    if (!c.querySelector('.zlink'))
      c.insertAdjacentHTML('beforeend', '<button class="btn zlink" data-a="diario" data-v="inv">Inventario del gruppo</button>');
    trySeed();
  }
  // la scheda può essere già aperta quando questo modulo arriva
  if (E.S().tab === 'scheda') onScheda(document.getElementById('s-scheda'));

  function trySeed() {
    if (!F || seeded !== false || gear === null || !loaded) return;
    seeded = true;
    if (live().some(i => i.o === me && i.by === me))
      return F.setDoc(F.doc(db, 'tavoli', code, 'semi', me), {at: Date.now()}).catch(() => {});
    const t = Date.now();
    parseGear(gear).forEach((g, n) => put(`g-${me}-${n}`, {o: me, n: g.n, q: g.q, vis: 'm', by: me, at: t, c: t}));
    F.setDoc(F.doc(db, 'tavoli', code, 'semi', me), {at: t}).catch(() => {});
  }

  E.ACT.zt = id => {
    open = open === id ? null : id;
    redraw();
  };
  E.ACT.zq = v => {
    const [id, d] = v.split('|'),
      i = IT[id];
    if (!i) return;
    const q = Math.max(0, (+i.q || 1) + +d);
    if (q === 0) put(id, {via: true, q: 1, at: Date.now()});
    else put(id, {q, at: Date.now()});
  };
  E.ACT.zvis = id => {
    const i = IT[id];
    if (i) put(id, {vis: i.vis === 'g' ? 'm' : 'g', at: Date.now()});
  };
  E.ACT.zmove = v => {
    const [id, o] = v.split('|');
    put(id, {o, at: Date.now()});
    if (o !== me) open = null;
    E.say({
      rows: [{big: '✓', cls: 'acc', l: esc((IT[id] || {}).n || ''), s: o === 'comune' ? 'ora è in comune' : 'ora è nel tuo zaino'}],
      ms: 3500
    });
  };
  E.ACT.zvia = id => {
    put(id, {via: true, at: Date.now()});
    open = null;
  };
  E.ACT.znoimg = id => put(id, {img: '', at: Date.now()});
  E.ACT.zback = id => put(id, {via: false, at: Date.now()});
  E.ACT.zadd = (ctx, t) => {
    const w = t.closest('.zadd'),
      n = w.querySelector('.zan').value.trim();
    if (!n) return;
    const q = Math.max(1, parseInt(w.querySelector('.zaq').value, 10) || 1);
    w.querySelector('.zan').value = '';
    w.querySelector('.zaq').value = 1;
    const at = Date.now();
    put(`${me}-${rid()}`, {o: ctx === 'comune' ? 'comune' : me, n, q, vis: 'm', by: me, at, c: at});
  };
  E.ACT.zcoin = id => {
    const i = IT[id];
    if (!i || i.via) return;
    const S = E.S();
    S.purse = S.purse || [0, 0, 0, 0];
    (i.p || []).forEach((x, k) => {
      S.purse[k] = (+S.purse[k] || 0) + (+x || 0);
    });
    put(id, {via: true, at: Date.now()});
    E.refresh();
    E.say({rows: [{big: '✓', cls: 'acc', l: esc(purseTxt(i.p)), s: 'nella tua borsa'}], ms: 3500});
  };
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.dataset && t.dataset.zimg && t.files && t.files[0]) {
      try {
        const img = await piccola(t.files[0]);
        put(t.dataset.zimg, {img, at: Date.now()});
      } catch (x) {
        E.say({rows: [{big: '', l: 'Immagine non valida'}], ms: 3000});
      }
      return;
    }
    if (t.classList.contains('zgive') && t.value) {
      const o = t.value,
        id = t.dataset.id;
      put(id, {o, at: Date.now()});
      open = null;
      E.say({rows: [{big: '✓', cls: 'acc', l: esc((IT[id] || {}).n || ''), s: `l’hai dato a ${esc(nameOf(o))}`}], ms: 3500});
      return;
    }
    if (t.classList.contains('zren')) {
      const n = t.value.trim();
      if (n) put(t.dataset.id, {n, at: Date.now()});
      return;
    }
    if (t.classList.contains('znote')) {
      put(t.dataset.id, {d: t.value.trim(), at: Date.now()});
      return;
    }
    if (t.dataset && t.dataset.cassa != null && F) {
      cassa = cassa.slice();
      cassa[+t.dataset.cassa] = Math.max(0, parseInt(t.value, 10) || 0);
      F.setDoc(F.doc(db, 'tavoli', code, 'cassa', 'comune'), {p: cassa, at: Date.now()}).catch(() => {});
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList && e.target.classList.contains('zan')) {
      e.preventDefault();
      const b = e.target.closest('.zadd').querySelector('button');
      if (b) b.click();
    }
  });

  // avvisi: un oggetto consegnato dal master, le proprietà che si svelano
  function notify(old) {
    if (first) {
      first = false;
      return;
    }
    live().forEach(i => {
      const o = old[i.id];
      if (!isGift(i)) return;
      if (!o && i.k === 'monete' && i.o === me)
        E.say({
          rows: [{big: '✦', cls: 'acc', l: esc(purseTxt(i.p)), s: 'te le dà il master'}],
          btns: [{t: 'Prendile', a: 'zcoin', v: i.id}],
          ms: 8000
        });
      else if (!o)
        E.say({
          rows: [{big: '✦', cls: 'acc', l: esc(i.n), s: i.o === 'comune' ? 'il master lo mette in comune' : 'te lo dà il master'}],
          btns: [{t: 'Vedi', a: 'diario', v: 'inv'}],
          ms: 7000
        });
      else if (o.ms && !i.ms)
        E.say({
          rows: [{big: '✦', cls: 'acc', l: esc(i.n), s: 'le sue proprietà si sono svelate'}],
          btns: [{t: 'Vedi', a: 'diario', v: 'inv'}],
          ms: 7000
        });
    });
  }
  ready.then(x => {
    if (!x) return;
    F = x.F;
    db = x.db;
    F.onSnapshot(
      F.collection(db, 'tavoli', code, 'inventario'),
      qs => {
        const old = IT;
        IT = {};
        qs.docs.forEach(d => {
          IT[d.id] = Object.assign({}, d.data(), {id: d.id});
        });
        notify(old);
        loaded = true;
        redraw();
        trySeed();
      },
      () => {}
    );
    F.onSnapshot(
      F.doc(db, 'tavoli', code, 'cassa', 'comune'),
      s => {
        cassa = (s.exists() && s.data().p) || [0, 0, 0, 0];
        redraw();
      },
      () => {}
    );
    F.onSnapshot(
      F.doc(db, 'tavoli', code, 'semi', me),
      s => {
        if (seeded !== true) seeded = s.exists();
        trySeed();
      },
      () => {}
    );
  });
}

// ---------------------------------------------------------------- sulla pagina del master
export function master({F, db, table, PG, getKey, onKey}) {
  const $ = s => document.querySelector(s),
    D = (...p) => F.doc(db, 'tavoli', table, ...p),
    Cl = (...p) => F.collection(db, 'tavoli', table, ...p);
  const nameOf = id => (id === 'comune' ? 'In comune' : (PG.find(p => p.id === id) || {}).short || id);
  let secOk = false,
    casOk = false,
    IT = {},
    cassa = [0, 0, 0, 0],
    purse = {},
    SEC = {},
    sel = null,
    q = '',
    unS = null,
    dirty = 0,
    tm = 0,
    pend = false,
    gImg = '';
  const css = document.createElement('style');
  css.textContent = /* css */ `
#inv {
  padding: 6px max(2.4vw, 14px) 18px;
}
#inv[hidden] {
  display: none;
}
.ivh {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  margin: 6px 0 12px;
}
.ivh h2 {
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  margin: 0 auto 0 0;
}
#inv input,
#inv select,
#inv textarea {
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.13);
  border-radius: 8px;
  padding: 8px 10px;
}
#inv input:focus,
#inv select:focus,
#inv textarea:focus {
  outline: none;
  border-color: #e3c77a;
}
#inv textarea {
  width: 100%;
  min-height: 76px;
  resize: vertical;
  line-height: 1.5;
}
.ivp {
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(227, 199, 122, 0.35);
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 14px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px 14px;
}
.ivp[hidden] {
  display: none;
}
.ivp label {
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-size: 13.5px;
  font-weight: 700;
}
.ivp label small {
  font-weight: 400;
  color: var(--muted);
}
.ivp .w2 {
  grid-column: span 2;
}
.ivp .w4 {
  grid-column: 1/-1;
}
.ivp .ivck {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  font-weight: 400;
  font-size: 14.5px;
}
.ivp .ivck input {
  width: 18px;
  height: 18px;
}
.ivp .row {
  grid-column: 1/-1;
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}
.ivp .row .note {
  flex: 1;
  font-size: 13.5px;
  color: var(--muted);
}
.ivp .coins {
  display: flex;
  gap: 8px;
}
.ivp .coins label {
  flex: 1;
}
.ivpic {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.ivpic .ivpv img {
  display: block;
  max-height: 120px;
  max-width: 220px;
  border-radius: 8px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  cursor: zoom-in;
}
.ivpic .ivpv:empty {
  display: none;
}
.ivzoom {
  position: fixed;
  inset: 0;
  z-index: 96;
  background: rgba(0, 0, 0, 0.93);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  cursor: zoom-out;
}
.ivzoom img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
}
.ivh {
  padding-right: 44px;
}
#inv #ivq {
  width: 100%;
  margin: 0 0 14px;
}
/* le cose in comune in una fascia sola in cima; sotto, i quattro inventari a due a due, con righe basse e allineate */
.ivg {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  align-items: stretch;
}
body #inv .ivc {
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.13);
  border-image: none;
  border-radius: 8px;
  background: rgba(17, 14, 22, 0.55);
  box-shadow: none;
  padding: 12px 12px 10px;
  display: flex;
  flex-direction: column;
}
body #inv .ivc.com {
  grid-column: 1/-1;
  border-color: rgba(227, 199, 122, 0.38);
  background: linear-gradient(100deg, rgba(227, 199, 122, 0.1), rgba(227, 199, 122, 0.02) 60%), rgba(17, 14, 22, 0.55);
}
.ivct {
  display: flex;
  align-items: center;
  gap: 8px 18px;
  flex-wrap: wrap;
}
.ivct .ivch {
  flex: 0 0 auto;
}
.ivch {
  display: flex;
  align-items: center;
  gap: 9px;
}
.ivch b {
  font:
    700 18px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
.ivch i {
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 50%;
  background: var(--th) 50% 18% / cover;
  border: 1px solid var(--a, rgba(227, 199, 122, 0.4));
}
.ivch small {
  margin-left: auto;
  color: var(--muted);
  font-size: 13px;
  text-align: right;
}
.ivc:not(.com) .ivch {
  padding-bottom: 8px;
  margin-bottom: 5px;
  border-bottom: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
}
.ivcs {
  display: flex;
  gap: 6px 14px;
  flex-wrap: wrap;
  margin-left: auto;
}
.ivcs label {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--muted);
}
#inv .ivcs input {
  width: 62px;
  text-align: center;
  padding: 5px 2px;
}
.ivl {
  display: flex;
  flex-direction: column;
}
.com .ivl {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 4px 6px;
  margin-top: 9px;
}
.ivr {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-height: 27px;
  text-align: left;
  background: none;
  border: 0;
  border-radius: 5px;
  padding: 3px 6px;
  margin: 0;
  color: var(--ink);
  font: inherit;
  font-size: 14.5px;
  line-height: 1.25;
  cursor: pointer;
}
.ivr:hover,
.ivr:focus-visible {
  background: rgba(227, 199, 122, 0.1);
  outline: none;
}
.ivr.on {
  background: rgba(227, 199, 122, 0.16);
  box-shadow: inset 0 0 0 1px rgba(227, 199, 122, 0.5);
}
.ivr b {
  font-weight: 400;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}
.ivr.spc b {
  font-weight: 700;
}
.ivr.iev b {
  color: var(--gold-hi);
}
.ivr .ist {
  color: var(--gold);
  flex: none;
  font-size: 12px;
}
.ivr .qq {
  color: var(--muted);
  font-size: 13.5px;
  flex: none;
}
.ivr .bb {
  display: flex;
  gap: 4px;
  margin-left: auto;
  flex: none;
}
.ivr i {
  font-style: normal;
  font-size: 11.5px;
  padding: 0 7px;
  border-radius: 20px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.18);
  color: var(--muted);
  white-space: nowrap;
}
.ivr i.y {
  border-color: rgba(227, 199, 122, 0.5);
  color: #e3c77a;
}
.com .ivr {
  width: auto;
  max-width: 100%;
  padding: 4px 11px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.15);
  background: rgba(17, 14, 22, 0.5);
}
.com .ivr .bb {
  margin-left: 3px;
}
.ivs {
  margin: 6px 0 2px;
  border: 0;
  border-top: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.16);
}
.ivr .th {
  width: 22px;
  height: 22px;
  object-fit: cover;
  border-radius: 4px;
  flex: none;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
}
.iv0 {
  color: var(--muted);
  font-size: 14px;
  margin: 0;
  padding: 4px 6px;
}
.ivc details {
  margin-top: auto;
  padding-top: 6px;
}
.ivc details summary {
  color: var(--muted);
  font-size: 13px;
  padding: 4px 6px 0;
  cursor: pointer;
}
.ivc details .ivr {
  opacity: 0.65;
}
.ive h3 {
  grid-column: 1/-1;
  margin: 0;
  font:
    700 20px 'Alegreya SC',
    Georgia,
    serif;
  display: flex;
  align-items: center;
  gap: 10px;
}
.ive h3 span {
  font:
    400 13px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
}
.ive .x {
  margin-left: auto;
}
.bt.armed {
  border-color: var(--danger);
  color: var(--danger);
}
@media (max-width: 1200px) {
  .ivg {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container cassa (max-width:1000px) {
  .ivg {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container cassa (max-width:480px) {
  .ivg {
    grid-template-columns: minmax(0, 1fr);
  }
  .ivp {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 760px) {
  .ivg {
    grid-template-columns: minmax(0, 1fr);
  }
  .ivp {
    grid-template-columns: minmax(0, 1fr);
  }
  .ivp .w2 {
    grid-column: auto;
  }
}
`;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'inv';
  S.hidden = true;
  const who =
    '<option value="comune">In comune</option>' + PG.map(p => `<option value="${esc(p.id)}">${esc(p.short || p.name)}</option>`).join('');
  S.innerHTML =
    `<div class="ivh"><h2>Inventario</h2><button class="bt gold" id="ivdai" type="button">Dai un oggetto</button><button class="bt" id="ivsol" type="button">Dai monete</button></div><input id="ivq" type="search" placeholder="Cerca un oggetto fra tutti gli inventari" aria-label="Cerca un oggetto"><div class="ivp" id="ivf" hidden><label class="w2">Oggetto<input id="gn" autocomplete="off" placeholder="es. Anello d’ossidiana"></label><label>Quantità<input id="gq" type="number" min="1" value="1"></label><label>A chi<select id="gto">${who}</select></label><label class="w2">Descrizione<small>la leggono i giocatori</small><textarea id="gd" placeholder="Com’è fatto, cosa si sa"></textarea></label><label class="w2">Proprietà nascoste<small>solo per te, le sveli quando vuoi</small><textarea id="gs" placeholder="Cosa fa davvero"></textarea></label><label class="ivck"><input type="checkbox" id="gev">Da non dimenticare</label><label class="ivck"><input type="checkbox" id="gms">Proprietà da scoprire</label><label class="ivck"><input type="checkbox" id="gqs">Oggetto di missione</label><label>Chi lo vede<select id="gvis"><option value="g">Tutto il gruppo</option><option value="m">Solo chi lo riceve</option></select></label><div class="w4 ivpic"><span class="ivpv" id="gimp"></span><label class="bt" style="cursor:pointer">Aggiungi un’illustrazione<input type="file" accept="image/*" id="gimg" hidden></label><button class="bt ghost" id="gimx" type="button" hidden>Togli</button></div><div class="row"><span class="note" id="gnote"></span><button class="bt ghost" id="gno" type="button">Annulla</button><button class="bt gold" id="gok" type="button">Consegna</button></div></div><div class="ivp" id="ivm" hidden><div class="coins w2">` +
    COINS.map((c, i) => `<label>${c[0]}<input type="number" min="0" value="0" data-gc="${i}"></label>`).join('') +
    `</div><label>A chi<select id="mto">${who}</select></label><div class="row" style="grid-column:auto"><span class="note" id="mnote"></span><button class="bt gold" id="mok" type="button">Dai</button></div></div><div class="ivp ive" id="ive" hidden></div><div class="ivg" id="ivg"></div>`;
  const R = $('#regia');
  (R || $('#grid')).after(S);
  addEventListener('eco-regia', e => {
    const R = $('#regia');
    if (R && S.parentNode !== R.parentNode) R.after(S);
    const on = e.detail && e.detail.panel === 'inv';
    S.hidden = !on;
    if (on) draw();
  });

  const put = (id, o) => {
    IT[id] = Object.assign({}, IT[id] || {}, o);
    return F.setDoc(D('inventario', id), o, {merge: true}).catch(() => {});
  };
  const ordAll = (a, b) =>
    (a.via ? 1 : 0) - (b.via ? 1 : 0) || (b.ev ? 1 : 0) - (a.ev ? 1 : 0) || (b.qs ? 1 : 0) - (a.qs ? 1 : 0) || alfa(a.n, b.n);
  // speciale: quello che il master ha dato, da ricordare, da scoprire o con un segreto; il resto è equipaggiamento
  const spec = i => !!(i.ev || i.ms || i.qs || i.k === 'monete' || i.by === 'm' || (SEC[i.id] && SEC[i.id].seg));
  function rowHTML(i) {
    const b = [];
    if (i.k === 'monete') b.push('<i class="y">da ritirare</i>');
    if (i.ms) b.push('<i class="y">da scoprire</i>');
    if (i.qs) b.push('<i class="y">missione</i>');
    if (i.o !== 'comune' && i.k !== 'monete') {
      if (i.by !== 'm' && i.vis === 'g') b.push('<i title="Lo vede tutto il gruppo">in vista</i>');
      if (i.by === 'm' && i.vis === 'm') b.push(`<i title="Lo vede solo ${esc(nameOf(i.o))}">riservato</i>`);
    }
    if (SEC[i.id] && SEC[i.id].seg) b.push('<i class="y">segreto</i>');
    return (
      '<button type="button" class="ivr' +
      (i.ev ? ' iev' : '') +
      (spec(i) ? ' spc' : '') +
      (sel === i.id ? ' on' : '') +
      `" data-id="${esc(i.id)}"` +
      (i.by === 'm' ? ' title="Dato da te"' : '') +
      '>' +
      (okImg(i.img) ? `<img class="th" alt="" src="${i.img}">` : '') +
      (i.ev ? '<span class="ist" aria-label="Da non dimenticare">★</span>' : '') +
      '<b>' +
      esc(i.k === 'monete' ? purseTxt(i.p) : i.n || 'Oggetto') +
      '</b>' +
      ((+i.q || 1) > 1 ? `<span class="qq">×${+i.q}</span>` : '') +
      (b.length ? `<span class="bb">${b.join('')}</span>` : '') +
      '</button>'
    );
  }
  function colHTML(id) {
    const qq = q.toLowerCase(),
      all = Object.values(IT)
        .filter(
          i =>
            i.o === id &&
            (!qq ||
              String(`${i.n} ${i.d || ''}`)
                .toLowerCase()
                .includes(qq))
        )
        .sort(ordAll);
    const l = all.filter(i => !i.via),
      g = all.filter(i => i.via && i.k !== 'monete'),
      sp = l.filter(spec),
      eq = l.filter(i => !spec(i)),
      com = id === 'comune',
      P = PG.find(p => p.id === id) || {};
    const via = g.length
      ? '<details' +
        (g.some(i => i.id === sel) ? ' open' : '') +
        '><summary>Non più con ' +
        (com ? 'il gruppo' : 'lui') +
        ` · ${g.length}</summary>${g.map(rowHTML).join('')}</details>`
      : '';
    if (com)
      return (
        '<div class="ivc com" data-o="comune"><div class="ivct"><div class="ivch"><b>In comune</b></div><div class="ivcs">' +
        COINS.map((c, k) => `<label>${c[0]}<input type="number" min="0" data-cassa="${k}" value="${+cassa[k] || 0}"></label>`).join('') +
        '</div></div>' +
        (l.length ? `<div class="ivl">${l.map(rowHTML).join('')}</div>` : qq ? '' : '<p class="iv0">Nessun oggetto in comune.</p>') +
        `${via}</div>`
      );
    return (
      `<div class="ivc" data-o="${id}" style="--a:${esc(P.accent || '')};--th:url(${esc(P.thumb || '')})"><div class="ivch"><i></i><b>${esc(nameOf(id))}</b><small>${esc(purseTxt(purse[id]) || 'borsa vuota')}</small></div>` +
      (l.length
        ? `<div class="ivl">${sp.map(rowHTML).join('')}` +
          (sp.length && eq.length ? '<hr class="ivs">' : '') +
          `${eq.map(rowHTML).join('')}</div>`
        : '<p class="iv0">' + (qq ? 'Niente con queste parole.' : 'Niente.') + '</p>') +
      `${via}</div>`
    );
  }
  function edHTML(i) {
    const k = getKey(),
      own =
        '<option value="comune">In comune</option>' +
        PG.map(p => `<option value="${esc(p.id)}">${esc(p.short || p.name)}</option>`).join('');
    return (
      `<h3>${esc(i.n || 'Oggetto')}<span>` +
      (i.by === 'm' ? 'consegnato da te' : `scritto da ${esc(nameOf(i.by))}`) +
      (i.via ? ' · non c’è più' : '') +
      `</span><button class="bt ghost x" data-ed="close" type="button">Chiudi</button></h3><label class="w2">Oggetto<input data-e="n" autocomplete="off"></label><label>Quantità<input data-e="q" type="number" min="1"></label><label>Di chi<select data-e="o">${own}</select></label><label class="w2">Descrizione<small>la leggono i giocatori</small><textarea data-e="d"></textarea></label><label class="w2">Proprietà nascoste<small>` +
      (k ? 'solo per te' : 'serve la parola del master') +
      '</small><textarea data-e="seg"' +
      (k ? '' : ' disabled') +
      '></textarea></label>' +
      '<label class="ivck"><input type="checkbox" data-e="ev">Da non dimenticare</label><label class="ivck"><input type="checkbox" data-e="ms">Proprietà da scoprire</label><label class="ivck"><input type="checkbox" data-e="qs">Oggetto di missione</label><label>Chi lo vede<select data-e="vis"><option value="g">Tutto il gruppo</option><option value="m">Solo chi ce l’ha</option></select></label>' +
      '<div class="w4 ivpic"><span class="ivpv">' +
      (okImg(i.img) ? `<img alt="" data-zoom="1" src="${i.img}">` : '') +
      '</span><label class="bt" style="cursor:pointer">' +
      (okImg(i.img) ? 'Cambia l’illustrazione' : 'Aggiungi un’illustrazione') +
      '<input type="file" accept="image/*" data-edimg="1" hidden></label>' +
      (okImg(i.img) ? '<button class="bt ghost" data-ed="noimg" type="button">Togli</button>' : '') +
      '</div>' +
      '<div class="row"><span class="note" data-ed="sv"></span>' +
      (i.ms && k ? '<button class="bt gold" data-ed="svela" type="button">Svela le proprietà</button>' : '') +
      '<button class="bt" data-ed="via" type="button">' +
      (i.via ? 'Riprendi' : 'Non c’è più') +
      '</button><button class="bt" data-ed="del" type="button">Elimina</button></div>'
    );
  }
  function fillEd() {
    const ed = $('#ive'),
      i = sel && IT[sel];
    ed.hidden = !i || i.k === 'monete';
    if (!i || i.k === 'monete') return;
    if (ed.dataset.id !== sel) {
      ed.innerHTML = edHTML(i);
      ed.dataset.id = sel;
    }
    {
      const sg = ed.querySelector('[data-e=seg]');
      if (sg && getKey()) sg.disabled = !secOk;
    }
    const ae = document.activeElement,
      v = {n: i.n || '', q: +i.q || 1, o: i.o, d: i.d || '', vis: i.vis === 'm' ? 'm' : 'g', seg: (SEC[sel] && SEC[sel].seg) || ''};
    ed.querySelectorAll('[data-e]').forEach(el => {
      if (el === ae || dirty) return;
      const k = el.dataset.e;
      if (el.type === 'checkbox') el.checked = !!i[k];
      else if (String(el.value) !== String(v[k])) el.value = v[k];
    });
  }
  function draw() {
    if (S.hidden) return;
    const ae = document.activeElement;
    if (sel && !IT[sel]) sel = null;
    fillEd();
    if (ae && ae.closest && ae.closest('#ivg') && ae.matches('input,select,textarea')) {
      pend = true;
      return;
    }
    pend = false;
    $('#ivg').innerHTML = ['comune']
      .concat(PG.map(p => p.id))
      .map(colHTML)
      .join('');
  }
  S.addEventListener('focusout', () =>
    setTimeout(() => {
      if (pend) draw();
    }, 0)
  );
  // passando a un altro oggetto (o chiudendo) si salva subito quello che si stava scrivendo
  let goEd = null;
  const flushEd = () => {
    if (goEd) {
      clearTimeout(tm);
      const f = goEd;
      goEd = null;
      f();
    }
  };
  function saveEd() {
    clearTimeout(tm);
    const id = sel;
    const sv = S.querySelector('[data-ed=sv]');
    if (sv) sv.textContent = '…';
    goEd = () => {
      goEd = null;
      const ed = $('#ive'),
        i = IT[id];
      if (!i || ed.dataset.id !== id) return;
      const o = {at: Date.now()};
      ed.querySelectorAll('[data-e]').forEach(el => {
        const k = el.dataset.e;
        if (k === 'seg') return;
        o[k] = el.type === 'checkbox' ? el.checked : k === 'q' ? Math.max(1, parseInt(el.value, 10) || 1) : el.value.trim();
      });
      if (!o.n) delete o.n;
      put(id, o).then(() => {
        if (!goEd) dirty = 0;
        const s = S.querySelector('[data-ed=sv]');
        if (s) s.textContent = 'salvato';
      });
      const k = getKey(),
        sg = ed.querySelector('[data-e=seg]');
      if (k && secOk && sg && !sg.disabled) {
        SEC[id] = {seg: sg.value};
        F.setDoc(D('quaderni', k, 'oggetti', id), {seg: sg.value, at: Date.now()}).catch(() => {});
      }
      draw();
    };
    tm = setTimeout(() => {
      if (goEd) goEd();
    }, 600);
  }
  addEventListener('pagehide', flushEd);
  S.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'ivq') {
      q = t.value.trim();
      draw();
      return;
    }
    if (t.closest('#ive') && t.dataset.e) {
      dirty = 1;
      saveEd();
    }
  });
  S.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'gimg' && t.files[0]) {
      try {
        gImg = await piccola(t.files[0]);
        $('#gimp').innerHTML = `<img alt="" data-zoom="1" src="${gImg}">`;
        $('#gimx').hidden = false;
      } catch (x) {
        note('#gnote', 'Immagine non valida');
      }
      t.value = '';
      return;
    }
    if (t.dataset.edimg && t.files[0] && sel) {
      const id = sel;
      try {
        const img = await piccola(t.files[0]);
        put(id, {img, at: Date.now()});
        $('#ive').dataset.id = '';
        draw();
      } catch (x) {}
      t.value = '';
      return;
    }
    if (t.closest('#ive') && t.dataset.e && (t.tagName === 'SELECT' || t.type === 'checkbox')) {
      dirty = 1;
      saveEd();
      return;
    }
    if (t.dataset.cassa != null) {
      if (!casOk) {
        draw();
        return;
      }
      cassa = cassa.slice();
      cassa[+t.dataset.cassa] = Math.max(0, parseInt(t.value, 10) || 0);
      F.setDoc(D('cassa', 'comune'), {p: cassa, at: Date.now()}).catch(() => {});
    }
  });
  const note = (id, t) => {
    const n = $(id);
    if (n) {
      n.textContent = t;
      setTimeout(() => {
        if (n.textContent === t) n.textContent = '';
      }, 4000);
    }
  };
  S.addEventListener('click', e => {
    const t = e.target,
      k = getKey();
    if (t.id === 'ivdai') {
      $('#ivf').hidden = !$('#ivf').hidden;
      $('#ivm').hidden = true;
      $('#gs').disabled = !k;
      $('#gs').placeholder = k ? 'Cosa fa davvero' : 'Serve la parola del master';
      if (!$('#ivf').hidden) $('#gn').focus();
      return;
    }
    if (t.id === 'ivsol') {
      $('#ivm').hidden = !$('#ivm').hidden;
      $('#ivf').hidden = true;
      return;
    }
    if (t.id === 'gno') {
      $('#ivf').hidden = true;
      return;
    }
    if (t.id === 'gimx') {
      gImg = '';
      $('#gimp').innerHTML = '';
      $('#gimx').hidden = true;
      return;
    }
    if (t.id === 'gok') {
      const n = $('#gn').value.trim();
      if (!n) {
        $('#gn').focus();
        return;
      }
      const id = `m-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
        at = Date.now(),
        to = $('#gto').value;
      const o = {
        o: to,
        n,
        q: Math.max(1, +$('#gq').value || 1),
        d: $('#gd').value.trim(),
        vis: $('#gvis').value,
        ev: $('#gev').checked,
        ms: $('#gms').checked,
        qs: $('#gqs').checked,
        by: 'm',
        at,
        c: at
      };
      if (gImg) o.img = gImg;
      put(id, o);
      gImg = '';
      $('#gimp').innerHTML = '';
      $('#gimx').hidden = true;
      const sg = $('#gs').value.trim();
      if (sg && k) {
        SEC[id] = {seg: sg};
        F.setDoc(D('quaderni', k, 'oggetti', id), {seg: sg, at}).catch(() => {});
      }
      ['gn', 'gd', 'gs'].forEach(x => {
        $(`#${x}`).value = '';
      });
      $('#gq').value = 1;
      ['gev', 'gms', 'gqs'].forEach(x => {
        $(`#${x}`).checked = false;
      });
      note('#gnote', `Consegnato: ${n}` + (to === 'comune' ? ', in comune' : ` a ${nameOf(to)}`));
      draw();
      return;
    }
    if (t.id === 'mok') {
      const p = COINS.map((c, i) => Math.max(0, parseInt(S.querySelector(`[data-gc="${i}"]`).value, 10) || 0));
      if (!p.some(Boolean)) return;
      const to = $('#mto').value;
      if (to === 'comune' && !casOk) {
        note('#mnote', 'La cassa non è ancora arrivata: riprova tra un attimo');
        return;
      }
      if (to === 'comune') {
        cassa = cassa.map((x, i) => (+x || 0) + p[i]);
        F.setDoc(D('cassa', 'comune'), {p: cassa, at: Date.now()}).catch(() => {});
      } else {
        const at = Date.now();
        put(`m-${at.toString(36)}`, {o: to, k: 'monete', p, n: 'Monete', q: 1, vis: 'm', by: 'm', at, c: at});
      }
      S.querySelectorAll('[data-gc]').forEach(x => {
        x.value = 0;
      });
      note('#mnote', purseTxt(p) + (to === 'comune' ? ' nella cassa comune' : ` a ${nameOf(to)}`));
      draw();
      return;
    }
    const r = t.closest('.ivr');
    if (r) {
      flushEd();
      sel = sel === r.dataset.id ? null : r.dataset.id;
      dirty = 0;
      $('#ive').dataset.id = '';
      draw();
      if (sel) $('#ive').scrollIntoView({block: 'nearest', behavior: 'smooth'});
      return;
    }
    const b = t.closest('[data-ed]');
    if (!b || !sel) return;
    const i = IT[sel],
      a = b.dataset.ed;
    if (a !== 'del') flushEd();
    if (a === 'close') {
      sel = null;
      draw();
      return;
    }
    if (a === 'noimg') {
      put(sel, {img: '', at: Date.now()});
      $('#ive').dataset.id = '';
      draw();
      return;
    }
    if (a === 'via') {
      put(sel, {via: !i.via, at: Date.now()});
      $('#ive').dataset.id = '';
      draw();
      return;
    }
    if (a === 'svela') {
      const [sg, solo] = ((SEC[sel] && SEC[sel].seg) || '')
        .trim()
        .split(/(?:^|\n\n)Solo per te: /)
        .map(x => x.trim());
      /* il difetto nascosto resta al master */ const re = solo ? `Solo per te: ${solo}` : '';
      put(sel, {ms: false, d: [i.d || '', sg].filter(Boolean).join('\n\n'), at: Date.now()});
      if (k) {
        SEC[sel] = {seg: re};
        F.setDoc(D('quaderni', k, 'oggetti', sel), {seg: re, at: Date.now()}).catch(() => {});
      }
      $('#ive').dataset.id = '';
      draw();
      return;
    }
    if (a === 'del') {
      if (!b.classList.contains('armed')) {
        b.classList.add('armed');
        b.textContent = 'Conferma';
        setTimeout(() => {
          b.classList.remove('armed');
          b.textContent = 'Elimina';
        }, 3500);
        return;
      }
      const id = sel;
      sel = null;
      delete IT[id];
      F.deleteDoc(D('inventario', id)).catch(() => {});
      if (k) F.deleteDoc(D('quaderni', k, 'oggetti', id)).catch(() => {});
      draw();
    }
  });

  // dal generatore: un oggetto a qualcuno (con le proprietà ancora da scoprire, se ne ha) e le monete nella cassa comune
  window.__dai = x => {
    const at = Date.now(),
      id = `m-${at.toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      k = getKey();
    put(id, {
      o: x.o,
      n: String(x.n || 'Oggetto').slice(0, 80),
      q: x.q || 1,
      d: x.d || '',
      vis: 'g',
      ev: false,
      ms: !!x.ms,
      qs: false,
      by: 'm',
      at,
      c: at
    });
    if (x.seg && k) {
      SEC[id] = {seg: x.seg};
      F.setDoc(D('quaderni', k, 'oggetti', id), {seg: x.seg, at}).catch(() => {});
    }
    // un oggetto creato dal master porta con sé la sua illustrazione
    if (x.oid && window.__oggetti && window.__oggetti.img)
      window.__oggetti.img(x.oid).then(img => {
        if (okImg(img) && IT[id]) put(id, {img, at: Date.now()});
      });
    draw();
    return id;
  };
  // dalla ricerca: che cosa c'è e chi ce l'ha
  window.__inv = {
    tutti: () => Object.values(IT),
    cassa: () => (casOk ? cassa.slice() : null),
    apri: id => {
      if (window.__regia) window.__regia.apri('inv');
      sel = id;
      dirty = 0;
      $('#ive').dataset.id = '';
      draw();
      const e = $('#ive');
      if (e) e.scrollIntoView({block: 'nearest'});
    }
  };
  window.__cassa = p => {
    if (!casOk) return false;
    cassa = cassa.map((x, i) => (+x || 0) + (p[i] || 0));
    F.setDoc(D('cassa', 'comune'), {p: cassa, at: Date.now()}).catch(() => {});
    draw();
    return true;
  };
  F.onSnapshot(
    Cl('inventario'),
    qs => {
      IT = {};
      qs.docs.forEach(d => {
        IT[d.id] = Object.assign({}, d.data(), {id: d.id});
      });
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('cassa', 'comune'),
    {includeMetadataChanges: true},
    s => {
      if (!s.metadata.fromCache) casOk = true;
      cassa = (s.exists() && s.data().p) || [0, 0, 0, 0];
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    Cl('pg'),
    qs => {
      qs.docs.forEach(d => {
        try {
          purse[d.id] = JSON.parse(d.data().state || '{}').purse || [];
        } catch (x) {}
      });
      draw();
    },
    () => {}
  );
  function keyed() {
    if (unS) unS();
    unS = null;
    SEC = {};
    secOk = false;
    const k = getKey();
    if (k)
      unS = F.onSnapshot(
        Cl('quaderni', k, 'oggetti'),
        {includeMetadataChanges: true},
        qs => {
          if (!qs.metadata.fromCache) secOk = true;
          SEC = {};
          qs.docs.forEach(d => {
            SEC[d.id] = d.data();
          });
          draw();
        },
        () => {}
      );
    draw();
  }
  onKey(keyed);
  keyed();
}
