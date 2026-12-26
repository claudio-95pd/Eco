// lo schermo del tavolo: il tablet al centro registra la serata e mostra a tutti la scena, il volto del PNG che parla,
// l'ordine dei turni, i tiri appena fatti e lo stato del gruppo. Mostra solo quello che possono vedere tutti:
// la parola del master qui serve soltanto per registrare, e la pagina del master su questo tablet la chiede comunque.
import {esc} from './attrezzi.js';
import {ready, table, devInfo, reloadOnce} from './sync.js';
import {plain, paras, rich, index} from './codex.js';
import {left, leggera} from './scena.js';
import {RULE, SHEET, icon, colOf, durTxt} from './condizioni.js';
import {SCREEN_CSS, FIRE_CSS, screenHTML, countUp, fireHTML, restTxt} from './serata.js';
import {MAP_CSS, pinOf, pinsOn, watchMap, MAIN, grpPos, eDorea, spille} from './mappa.js';
import {citta, prepara} from './citta.js';
import * as SND from './suoni.js';
import {qrSVG, joinURL, showInvite} from './invito.js';
import {docHTML, DOC_CSS} from './documenti.js';
import {screen as clScreen} from './clessidra.js';
import * as D3 from './dadi3d.js';
import {respira} from './quiete.js';
import * as Gra from './grafica.js';
import {galleria} from './volti.js';
{
  const c = document.createElement('style');
  c.textContent =
    DOC_CSS +
    /* css */ `
#sdoc {
  position: fixed;
  inset: 0;
  z-index: 32;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  padding: 4vh 4vw;
  background: radial-gradient(ellipse at 50% 40%, rgba(30, 22, 12, 0.78), rgba(4, 4, 6, 0.94));
  cursor: pointer;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.6s,
    visibility 0s 0.6s;
}
#sdoc.on {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.6s;
}
#sdoc .sdw {
  max-height: 84vh;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  transform: translateY(18px) scale(0.97);
  transition: transform 0.8s cubic-bezier(0.2, 0.8, 0.2, 1);
}
#sdoc.on .sdw {
  transform: none;
}
#sdoc .dpap {
  max-height: 84vh;
  overflow: hidden;
}
#sdoc .sdc {
  font:
    600 20px/1.2 'Alegreya SC',
    Georgia,
    serif;
  color: #f3e2b8;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.8);
  letter-spacing: 0.02em;
}
@media (prefers-reduced-motion: reduce) {
  #sdoc,
  #sdoc .sdw {
    transition: none;
  }
}
`;
  document.head.appendChild(c);
}
{
  const c = document.createElement('style');
  c.textContent = MAP_CSS;
  document.head.appendChild(c);
}
{
  const c = document.createElement('style');
  c.textContent = SCREEN_CSS + FIRE_CSS;
  document.head.appendChild(c);
}
const PG = window.PG || [],
  $ = s => document.querySelector(s);
// «vista»: la stessa pagina nella casellina del master (vista.js). Riceve tutto, non scrive niente, non suona e non registra
const VISTA = /[?&]vista=1/.test(location.search);
const LS = VISTA
  ? {
      g() {
        return null;
      },
      s() {},
      d() {}
    }
  : {
      g(k) {
        try {
          return localStorage.getItem(k);
        } catch (e) {
          return null;
        }
      },
      s(k, v) {
        try {
          localStorage.setItem(k, v);
        } catch (e) {}
      },
      d(k) {
        try {
          localStorage.removeItem(k);
        } catch (e) {}
      }
    };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const clock = ms => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(s / 3600)}:` + String(Math.floor((s % 3600) / 60)).padStart(2, '0') + `:${String(s % 60).padStart(2, '0')}`;
};
const pgOf = id => PG.find(p => p.id === id);
const ST_N = {ok: 'Illeso', fer: 'Ferito', mal: 'Malconcio', str: 'Allo stremo', ko: 'Sconfitto'};
// tre schieramenti, tre colori fissi: il gruppo in oro, gli alleati in verde, i nemici in rosso (e a rombo)
const side = e => (e.id.startsWith('pg:') ? 'pg' : e.id.startsWith('al:') ? 'al' : 'en');
const SIDE_C = {pg: '#e3c77a', al: '#6fbf8a', en: '#c4473a'};
const stName = e => (side(e) === 'al' && e.st === 'ko' ? 'A terra' : ST_N[e.st]);
const ini = n => {
  const w = String(n || '?')
    .trim()
    .split(/\s+/);
  return (w[0][0] + (w[1] ? (/^\d+$/.test(w[1]) ? w[1] : w[1][0]) : '')).toUpperCase().slice(0, 3);
};
const url = u => `url("${String(u).replace(/"/g, '%22')}")`;
const KQ = `eco-scr-${table || ''}`,
  KON = `eco-scr-on-${table || ''}`,
  KR = `eco-scr-rec-${table || ''}`;
let qk = LS.g(KQ);
const kcbs = [];
const SES = {};
let F = null,
  db = null,
  PGD = {},
  SC = null,
  PN = null,
  EN = null,
  TEN = [],
  FT = null,
  prevFT = null,
  seen = {ft: 0, sc: 0, pn: 0},
  rollsSeen = {},
  recapOf = null;

async function keyOf(w) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${table}:${w}`));
  return [...new Uint8Array(b)]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 40);
}
const sesNow = () => {
  const td = ymd(new Date());
  return (
    Object.values(SES)
      .filter(s => s.dt === td)
      .sort((a, b) => (b.n || 0) - (a.n || 0))[0] || null
  );
};
const sesPrev = () => {
  const cur = sesNow();
  return (
    Object.values(SES)
      .filter(s => (!cur || s.id !== cur.id) && (s.riassunto || '').trim())
      .sort((a, b) => (b.n || 0) - (a.n || 0))[0] || null
  );
};

/* ---------------- i momenti a schermo intero, uno alla volta ---------------- */
const FX = $('#fx'),
  Q = [];
let busy = false;
function fx(html, cls, ms, style, go) {
  if (Q.length > 3) Q.splice(0, Q.length - 3);
  Q.push({html, cls, ms, style, go});
  if (!busy) next();
}
function next() {
  const it = Q.shift();
  if (!it) {
    busy = false;
    return;
  }
  busy = true;
  const el = document.createElement('div');
  el.className = `fxi ${it.cls}`;
  if (it.style) el.setAttribute('style', it.style);
  el.innerHTML = it.html;
  FX.appendChild(el);
  if (it.go) it.go(el, it.ms);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => {
      el.remove();
      next();
    }, 450);
  }, it.ms);
}
const fxScene = (t, s) => fx((s ? `<small>${esc(s)}</small>` : '') + `<b>${esc(t)}</b><i></i>`, 'fx-scene', 4200);
const fxBig = (t, s, c) => fx(`<b>${esc(t)}</b>` + (s ? `<small>${esc(s)}</small>` : ''), `fx-big ${c || ''}`, 2900);
// il d20 che rotola sullo schermo del tavolo, col colore e il ritratto di chi l'ha tirato
const D20F = [
  ['c', '50,29 74,70 26,70'],
  ['a', '74,70 26,70 50,99'],
  ['a', '50,29 74,70 92,27'],
  ['a', '26,70 50,29 8,27'],
  ['t', '50,3 50,29 92,27'],
  ['t', '50,3 8,27 50,29'],
  ['s', '92,27 92,75 74,70'],
  ['b', '92,75 50,99 74,70'],
  ['b', '50,99 8,75 26,70'],
  ['s', '8,75 8,27 26,70']
]
  .map(f => `<polygon class="${f[0]}" points="${f[1]}"/>`)
  .join('');
const fxCrit = (n, l, p, dd) => {
  const hi = n === 20;
  let sp = '';
  if (hi)
    for (let i = 0; i < 26; i++)
      sp += `<i class="spk" style="--a:${(i * 360) / 26 + Math.random() * 8}deg;--d:${22 + Math.random() * 20}vh;--t:${700 + Math.random() * 600}ms"></i>`;
  fx(
    `<div class="cdw">${sp}<i class="ring"></i><i class="ring r2"></i><svg class="cd20" viewBox="0 0 100 102" aria-hidden="true">${D20F}` +
      (hi ? '' : '<path class="crk" pathLength="1" d="M50 31 L46 44 L53 51 L45 63 L49 70 M53 51 L62 56 L68 66"/>') +
      `<text x="50" y="57">${n}</text></svg>` +
      (p ? `<i class="who" style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"></i>` : '') +
      '</div><b>' +
      (hi ? 'Venti naturale' : 'Uno naturale') +
      `</b><small>${esc(l)}</small>`,
    'fx-crit ' + (hi ? 'hi' : 'lo'),
    hi ? 3200 : 2600,
    p ? `--dc:${p.accent}` : '',
    dd
      ? (el, ms) => {
          // il dado che è appena rotolato sul tavolo si solleva e prende il posto del disegno
          const c = el.querySelector('.cdw');
          if (c && dd.hero(c, n, ms)) c.classList.add('d3');
        }
      : null
  );
};
// i dadi sul tavolo: partono dal ritratto di chi tira e si fermano in mezzo allo schermo
const D3K = 'eco-scr-dadi',
  d3on = () => !VISTA && LS.g(D3K) !== '0';
const d3init = () => {
  if (d3on() && !D3.ready())
    return Promise.race([
      document.fonts && document.fonts.load ? document.fonts.load('700 98px "Alegreya SC"', '20').catch(() => {}) : 0,
      new Promise(r => setTimeout(r, 4000))
    ]).then(() =>
      D3.init({
        knock: (v, k) => {
          if (!AT || AT.fx !== false) SND.knock(v, k);
        },
        lento: () => LS.s(D3K, '0'),
        forza: LS.g(D3K) === '2',
        anche: !!window.__dadiAnche
      })
    );
};
function dadi(id, d) {
  if (
    !d ||
    !d3on() ||
    !D3.ready() ||
    document.hidden ||
    document.body.matches('.enig,.narr') ||
    $('#sdoc.on') ||
    [...document.querySelectorAll('.ov,#fine,#falo')].some(x => !x.hidden)
  )
    return null;
  const p = pgOf(id),
    c = document.querySelector(`#party .pc[data-pg="${id}"]`),
    r = c && c.getBoundingClientRect(),
    i = Math.max(
      0,
      PG.findIndex(x => x.id === id)
    ),
    x = r && r.width ? r.left + r.width / 2 : (innerWidth * (i + 0.5)) / PG.length;
  // quando tirano in più d'uno ognuno ha il suo pezzo di tavolo
  // e non coprono i turni, il volto in scena né l'elenco dei tiri
  const B = s => {
      const e = $(s),
        q = e && !e.hidden && e.getBoundingClientRect();
      return q && q.height > 4 ? q : null;
    },
    tl = B('#tl'),
    np = $('#npc').classList.contains('on') && B('#npc'),
    ft = B('#party'),
    wide = innerWidth > innerHeight,
    ro = $('#rolls').getBoundingClientRect();
  const ar = {
    l: wide && np && np.right < innerWidth * 0.45 ? np.right + 10 : 10,
    t: tl ? tl.bottom + 34 : 96,
    r: wide ? ro.left - 14 : innerWidth - 10,
    b: (ft ? ft.top : innerHeight * 0.8) - 6
  };
  if (ar.r - ar.l < 300 || ar.b - ar.t < 190) return null;
  const z = D3.busy() ? 0.2 + 0.6 * (PG.length > 1 ? i / (PG.length - 1) : 0.5) : 0.5;
  try {
    return D3.roll({
      d,
      who: id,
      accent: p && p.accent,
      from: {x, y: innerHeight},
      area: ar,
      zone: {x: ar.l + (ar.r - ar.l) * z, y: ar.t + (ar.b - ar.t) * 0.5}
    });
  } catch (e) {
    console.warn('dadi', e);
    return null;
  }
}
// le condizioni di chi combatte: per i personaggi quelle della scheda, per gli altri quelle messe dal master
function condList(e) {
  const out = [],
    cd = e.cd || [];
  if (e.id.startsWith('pg:')) {
    const d = PGD[e.id.slice(3)],
      s = (d && d.sum) || {};
    (s.cond || []).forEach(c => out.push({c, x: cd.find(x => x.c === c)}));
    if (s.exh) out.push({c: `Indebolimento ${s.exh}`});
    if (s.conc) out.push({c: 'Concentrazione', l: s.conc});
    cd.filter(x => !SHEET.has(x.c) && !(x.c === 'Concentrazione' && s.conc)).forEach(x => out.push({c: x.c, x, l: x.src}));
  } else cd.forEach(x => out.push({c: x.c, x, l: x.src}));
  return out;
}
const nameOfId = id => {
  const e = FT && (FT.order || []).find(x => x.id === id),
    p = id && id.startsWith('pg:') && pgOf(id.slice(3));
  return p ? p.short : e ? e.n : '?';
};
function fxTurn(e) {
  const p = e.id.startsWith('pg:') && pgOf(e.id.slice(3)),
    al = e.id.startsWith('al:'),
    cs = condList(e).map(o => o.c);
  fx(
    '<div class="band"></div>' +
      (p
        ? `<div class="face" style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"></div>`
        : '<div class="medal">' +
          (vo => (vo ? `<span class="vi"><i style="background-image:url(${vo})"></i></span>` : `<b>${esc(ini(e.n))}</b>`))(facciaDi(e.n)) +
          '</div>') +
      '<div class="tx"><small>' +
      (p ? 'Tocca a' : al ? 'Tocca all’alleato' : 'Tocca al nemico') +
      '</small><b style="--q:' +
      Math.max(0.5, Math.min(1, 12 / (p ? p.short : e.n).length)).toFixed(2) +
      '">' +
      esc(p ? p.short : e.n) +
      '</b>' +
      (cs.length
        ? '<i class="cnds">' + cs.map(c => `<span style="--k:${colOf(c)}">${icon(c, 22)}${esc(c)}</span>`).join('') + '</i>'
        : '') +
      '</div>',
    'fx-turn' + (p ? '' : al ? ' al' : ' en'),
    1900,
    '--c:' + (p ? p.accent : al ? '#4f9e6b' : '#c4473a')
  );
}
let noteT = 0;
function note(html) {
  const n = $('#note');
  n.innerHTML = html;
  n.hidden = false;
  clearTimeout(noteT);
  noteT = setTimeout(() => {
    n.hidden = true;
  }, 9000);
}
window.__regNote = note;

/* ---------------- la scena ---------------- */
let bgi = 0;
function setBg(u) {
  const L = document.querySelectorAll('#bg .l'),
    nx = L[bgi ^ 1],
    src = u || 'dorea.webp';
  if (setBg.cur === src) return;
  setBg.cur = src;
  const im = new Image();
  im.onload = im.onerror = () => {
    if (setBg.cur !== src) return;
    nx.style.backgroundImage = url(src);
    nx.style.animation = 'none';
    void nx.offsetWidth;
    nx.style.animation = '';
    respira();
    L[bgi].classList.remove('on');
    nx.classList.add('on');
    bgi ^= 1;
  };
  im.src = src;
}
function drawScene() {
  const s = SC && SC.t ? SC : null;
  $('#where b').textContent = s ? s.t : 'I segreti di Dorea';
  $('#where span').textContent = s ? s.s || '' : '';
  setBg(s && leggera(s.img));
}
// un volto nell'ombra mostra solo una sagoma e «???»: il nome arriva quando il master lo svela
function drawNpc() {
  const box = $('#npc'),
    p = PN && PN.on && PN.t ? PN : null;
  if (!p) {
    box.classList.remove('on');
    box.__k = '';
    drawZoom();
    return;
  }
  const pf = box.querySelector('.pf'),
    k = `${p.t}|${p.img}`;
  const fill = () => {
    const q = PN && PN.on && PN.t ? PN : p;
    pf.className = 'pf' + (q.img ? '' : ' none');
    pf.style.backgroundImage = q.img ? url(q.img) : '';
    pf.textContent = q.img ? '' : q.om ? '?' : ini(q.t).slice(0, 1);
    box.querySelector('.nb b').textContent = q.om ? '???' : q.t;
    box.querySelector('.nb span').textContent = q.om ? 'Nell’ombra' : q.s || '';
    box.classList.toggle('om', !!q.om);
    box.classList.add('on');
  };
  if (box.__k === k && box.classList.contains('on')) fill();
  else {
    box.__k = k;
    if (box.classList.contains('on')) {
      box.classList.remove('on');
      setTimeout(fill, 450);
    } else fill();
  }
  drawZoom();
}

/* ---------------- il testo da leggere ---------------- */
// quando il master manda la descrizione della scena, compare in basso, una frase dopo l'altra
let narSeen = 0,
  narT = 0;
function nar(t) {
  const b = $('#nar'),
    F_ = String(t || '').match(/[^.!?…]+[.!?…]+["»”]?|[^.!?…]+$/g) || [t];
  b.innerHTML = '<p>' + F_.map((f, i) => `<span style="--i:${i}">${esc(f.trim())} </span>`).join('') + '</p>';
  b.hidden = false;
  document.body.classList.add('narr');
  b.classList.remove('in');
  void b.offsetWidth;
  b.classList.add('in');
  clearTimeout(narT);
  narT = setTimeout(
    () => {
      b.hidden = true;
      document.body.classList.remove('narr');
    },
    Math.min(70000, 12000 + String(t).split(/\s+/).length * 450)
  );
}

/* ---------------- il volto in grande ---------------- */
// si apre quando il master tocca «Ingrandisci», quando qualcuno tocca il ritratto qui sul tablet, e da solo per lo svelamento
const Z = $('#zoom');
let lz = false,
  zShut = '',
  revealT = 0,
  revealUntil = 0;
function drawZoom() {
  const p = PN && PN.on && PN.t && PN.img ? PN : null,
    want = !!p && (lz || Date.now() < revealUntil || (p.z && zShut !== String(p.at)));
  if (!want) {
    Z.classList.remove('on');
    return;
  }
  const img = Z.querySelector('img');
  if (img.__src !== p.img) {
    img.__src = p.img;
    img.src = p.img;
    Z.querySelector('.zb').style.backgroundImage = url(p.img);
    img.style.animation = 'none';
    void img.offsetWidth;
    img.style.animation = '';
  }
  Z.classList.toggle('om', !!p.om);
  Z.querySelector('figcaption b').textContent = p.om ? '???' : p.t;
  Z.querySelector('figcaption span').textContent = p.om ? '' : p.s || '';
  Z.classList.add('on');
}
function reveal() {
  const b = $('#npc');
  [Z, b].forEach(x => {
    x.classList.remove('rv');
    void x.offsetWidth;
    x.classList.add('rv');
  });
  clearTimeout(revealT);
  if (PN && PN.img && !PN.z) revealUntil = Date.now() + 5600;
  drawZoom();
  revealT = setTimeout(() => {
    Z.classList.remove('rv');
    b.classList.remove('rv');
    drawZoom();
  }, 5800);
}

/* ---------------- l'indovinello ---------------- */
// una pergamena: i versi si scrivono uno alla volta, gli indizi arrivano quando il master li dà,
// i tentativi sbagliati restano barrati, la candela si consuma col tempo. La risposta compare solo a indovinello risolto.
const EB = $('#en');
let enK = '',
  enSt = '',
  enHints = 0,
  enOut = false,
  ENI = null;
const enSeen = new Set();
// l'immagine dell'indovinello arriva a parte (stato/enigmaimg), una volta sola: indizi e tentativi non la rispediscono
function enImg(e) {
  const pp = EB.querySelector('.pp');
  if (!pp) return;
  const im = (ENI && ENI.k === e.k && ENI.img) || '';
  let fg = pp.querySelector('.eimg');
  if (!im) {
    if (fg) {
      fg.remove();
      pp.classList.remove('wi');
      fitEn();
    }
    return;
  }
  if (fg && fg.__src === im) return;
  if (!fg) {
    fg = document.createElement('figure');
    fg.className = 'eimg';
    fg.innerHTML = '<img alt="">';
    pp.querySelector('.hd').after(fg);
  }
  fg.__src = im;
  const i = fg.querySelector('img');
  i.onload = () => fitEn();
  i.src = im;
  pp.classList.add('wi');
  setTimeout(fitEn, 1300);
}
const mmss = ms => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
// il testo si fa più piccolo solo quanto basta perché tutto stia sulla pergamena
function fitEn() {
  const pp = EB.querySelector('.pp');
  if (!pp) return;
  let fs = Math.round(Math.min(44, Math.max(26, innerWidth / 30))),
    n = 0;
  const over = () => {
    const r = pp.getBoundingClientRect(),
      pb = ((parseFloat(getComputedStyle(pp).paddingBottom) || 0) * r.height) / (pp.offsetHeight || 1);
    let m = 0;
    for (const c of pp.children) {
      if (c.hidden || c.matches('.paper,.seal,.cdl')) continue;
      m = Math.max(m, c.getBoundingClientRect().bottom);
    }
    return m > r.bottom - pb + 1;
  };
  pp.style.setProperty('--fs', `${fs}px`);
  while (over() && fs > 18 && n++ < 26) {
    fs -= 2;
    pp.style.setProperty('--fs', `${fs}px`);
  }
}
function drawEn() {
  const e = EN && EN.on ? EN : null;
  document.body.classList.toggle('enig', !!e);
  if (!e) {
    if (!EB.hidden && !EB.classList.contains('out')) {
      EB.classList.add('out');
      setTimeout(() => {
        if (!(EN && EN.on)) {
          EB.hidden = true;
          EB.classList.remove('out');
          EB.innerHTML = '';
          enK = '';
        }
      }, 700);
    }
    {
      const z = $('#eiz');
      if (z) z.remove();
    }
    drawZoom();
    return;
  }
  EB.classList.remove('out');
  EB.hidden = false;
  if (enK !== e.k) {
    enK = e.k;
    enSt = '';
    enHints = 0;
    enOut = false;
    enSeen.clear();
    EB.innerHTML =
      `<div class="pp"><div class="paper"></div><div class="seal">?</div><div class="hd"><h2>${esc(e.tit || 'Un indovinello')}</h2>` +
      (e.src ? `<p>${esc(e.src)}</p>` : '') +
      '</div>' +
      '<div class="x">' +
      String(e.x || '')
        .split('\n')
        .map((l, i) => `<span class="ln" style="--i:${i}">${esc(l)}</span>`)
        .join('') +
      '</div><div class="hs"></div><div class="tr"></div><div class="ans" hidden></div>' +
      '<div class="cdl" hidden><div class="cd"><div class="fl"></div><div class="wk"></div><div class="wx"></div></div><div class="base"></div><div class="tm"></div></div></div>';
    setTimeout(fitEn, 1300);
  }
  const pp = EB.querySelector('.pp'),
    ind = e.ind || [],
    done = e.st === 'risolto' || e.st === 'svelato';
  let fit = enSt === '';
  if (ind.length !== enHints) {
    EB.querySelector('.hs').innerHTML = ind
      .map((h, i) => '<p class="hi"' + (i < enHints ? ' style="animation:none"' : '') + `><b>Indizio ${i + 1}.</b>${esc(h)}</p>`)
      .join('');
    enHints = ind.length;
    fit = true;
  }
  const T = TEN.filter(t => t.e === e.k && !t.ok).slice(-8),
    tr = EB.querySelector('.tr'),
    tk = T.map(t => t.id).join(',');
  if (tr.__k !== tk) {
    tr.__k = tk;
    tr.innerHTML = T.map(t => {
      const p = pgOf(t.pg);
      return (
        '<span style="--c:' +
        (p ? p.accent : '#6b4c25') +
        (enSeen.has(t.id) ? ';animation:none' : '') +
        '">' +
        esc(p ? p.short : '?') +
        ` <s>${esc(t.x)}</s></span>`
      );
    }).join('');
    T.forEach(t => enSeen.add(t.id));
    fit = true;
  }
  pp.classList.toggle('done', done);
  pp.classList.toggle('ok', e.st === 'risolto');
  pp.classList.toggle('nt', !e.dur || done);
  if (done && enSt !== e.st) {
    const a = EB.querySelector('.ans'),
      p = e.st === 'risolto' && e.by && pgOf(e.by);
    a.hidden = false;
    a.style.setProperty('--c', p ? p.accent : '#6b4c25');
    a.innerHTML =
      '<small>' +
      (e.st === 'risolto' ? (p ? `Risolto da ${esc(p.short)}` : 'Risolto!') : 'La risposta') +
      `</small><b>${esc(e.ans || '')}</b>`;
    fit = true;
    if (e.st === 'risolto' && enSt === 'aperto') {
      const b = document.createElement('div');
      b.className = 'burst';
      EB.prepend(b);
      setTimeout(() => b.remove(), 3500);
    }
  } else if (done && e.ans) {
    const b = EB.querySelector('.ans b');
    if (b && b.textContent !== e.ans) b.textContent = e.ans;
  }
  if (!done) {
    const a = EB.querySelector('.ans');
    if (!a.hidden) {
      a.hidden = true;
      a.innerHTML = '';
      fit = true;
    }
  }
  EB.querySelector('.cdl').hidden = !e.dur || done;
  enSt = e.st;
  tickEn();
  enImg(e);
  if (fit) fitEn();
  drawZoom();
}
// mezzo secondo per volta, ma solo finché c'è una candela accesa
let candela = 0;
function tickEn() {
  clearTimeout(candela);
  const e = EN && EN.on ? EN : null;
  if (!e || !e.dur || EB.hidden) return;
  if (left(e) > 0) candela = setTimeout(tickEn, 500);
  const c = EB.querySelector('.cdl');
  if (!c || c.hidden) return;
  const l = left(e),
    f = Math.max(0, Math.min(1, l / (e.dur * 1000))),
    cd = c.querySelector('.cd'),
    pp = EB.querySelector('.pp');
  cd.style.setProperty('--h', `${5 + f * 95}%`);
  c.classList.toggle('low', l > 0 && f < 0.2);
  c.classList.toggle('out', l <= 0);
  pp.classList.toggle('late', l <= 0);
  c.querySelector('.tm').textContent = mmss(l);
  if (l <= 0 && !enOut) {
    enOut = true;
    const k = document.createElement('i');
    k.className = 'smk';
    cd.appendChild(k);
    setTimeout(() => k.remove(), 2500);
    let lt = EB.querySelector('.lt');
    if (!lt) {
      lt = document.createElement('p');
      lt.className = 'lt';
      lt.textContent = 'La candela si è spenta.';
      EB.querySelector('.tr').after(lt);
    }
  } else if (l > 0 && enOut) {
    enOut = false;
    const lt = EB.querySelector('.lt');
    if (lt) lt.remove();
  }
}
const offl = () => {
  $('#offl').hidden = navigator.onLine;
};
addEventListener('online', offl);
addEventListener('offline', offl);
offl();
addEventListener('resize', () => {
  if (EN && EN.on) fitEn();
});

/* ---------------- il gruppo ---------------- */
const party = $('#party');
party.innerHTML = PG.map(
  p =>
    `<div class="pc win" data-pg="${esc(p.id)}" style="--a:${p.accent};--f:${p.font}"><div class="pt" style="--ph:url(ritratti/${encodeURIComponent(p.id)}.webp)"></div><div class="pb"><div class="pn">${esc(p.short)}</div><div class="st"></div></div></div>`
).join('');
function drawParty() {
  const cur = FT && FT.on && FT.order && FT.order[FT.turn];
  PG.forEach(p => {
    const el = party.querySelector(`[data-pg="${p.id}"]`),
      d = PGD[p.id],
      s = d && d.sum,
      away = !s || Date.now() - (d.seen || d.at || 0) > 20 * 60e3;
    el.classList.toggle('away', away);
    el.classList.toggle('now', !!(cur && cur.id === `pg:${p.id}`));
    const st = el.querySelector('.st');
    if (!s) {
      el.__hp = null;
      if (st.__h !== 'x') {
        st.__h = 'x';
        st.innerHTML = '<div class="aw">Non ancora al tavolo</div>';
      }
      return;
    }
    const hp = Math.max(0, s.hp | 0),
      M = Math.max(1, s.hpM | 0),
      down = (s.hp | 0) <= 0,
      pc = Math.max(0, Math.min(100, (hp / M) * 100)),
      col = pc > 50 ? '#6fbf73' : pc > 25 ? '#e3c77a' : '#e2594a';
    el.classList.toggle('down', down);
    if (!st.querySelector('.hv')) {
      st.__h = '';
      st.innerHTML =
        '<div class="hp"><span class="hv"></span><span class="hm"></span><span class="tp"></span></div><div class="bar"><i></i></div><div class="cd"></div>';
    }
    // un colpo o una cura si vedono sul ritratto: il numero sale e svanisce, la carta trema o si illumina
    const tot = hp + (s.thp | 0),
      pv = el.__hp;
    el.__hp = tot;
    if (pv != null && tot !== pv) {
      const dlt = tot - pv,
        fl = document.createElement('b');
      fl.className = 'hpf ' + (dlt < 0 ? 'dn' : 'up');
      fl.textContent = (dlt < 0 ? '−' : '+') + Math.abs(dlt);
      el.appendChild(fl);
      setTimeout(() => fl.remove(), 1800);
      el.classList.remove('hit', 'heal');
      void el.offsetWidth;
      el.classList.add(dlt < 0 ? 'hit' : 'heal');
      setTimeout(() => el.classList.remove('hit', 'heal'), 900);
    }
    st.querySelector('.hv').textContent = hp;
    st.querySelector('.hm').textContent = `/ ${M}`;
    st.querySelector('.tp').textContent = s.thp ? `+${s.thp}` : '';
    const b = st.querySelector('.bar i');
    b.style.width = `${pc}%`;
    b.style.background = col;
    const ch = [];
    if (down) {
      const ds = Array.isArray(s.ds) ? s.ds : [0, 0];
      ch.push(
        '<span>A terra</span><span class="ds">' +
          [0, 1, 2].map(i => '<b class="' + (i < ds[0] ? 's' : '') + '"></b>').join('') +
          ' ' +
          [0, 1, 2].map(i => '<b class="' + (i < ds[1] ? 'f' : '') + '"></b>').join('') +
          '</span>'
      );
    }
    (s.cond || []).forEach(c => ch.push(`<span>${esc(c)}</span>`));
    if (s.exh) ch.push(`<span>Indebolimento ${s.exh}</span>`);
    if (s.fear) ch.push(`<span>${esc(s.fearN || 'Paura')}</span>`);
    if (s.conc) ch.push(`<span class="cc">◆ ${esc(s.conc)}</span>`);
    if (s.insp) ch.push('<span class="in">★ Ispirazione</span>');
    const cd = st.querySelector('.cd'),
      h = ch.join('');
    if (cd.__h !== h) {
      cd.__h = h;
      cd.innerHTML = h;
    }
  });
}

/* ---------------- i tiri ---------------- */
const rollW = {};
function roll(id, t) {
  const p = pgOf(id);
  if (!p) return;
  const box = $('#rolls'),
    n20 = t.n === 20,
    n1 = t.n === 1;
  // un tiro corretto (il vantaggio ricordato dopo) prende il posto di quello di prima
  if (t.re) {
    const old = [...box.querySelectorAll(`.rl[data-pg="${id}"]`)].reverse().find(x => x.dataset.l === String(t.l || ''));
    if (old) old.remove();
  }
  const el = document.createElement('div');
  el.className = 'rl win' + (n20 ? ' n20' : n1 ? ' n1' : '');
  el.dataset.pg = id;
  el.dataset.l = String(t.l || '');
  el.style.setProperty('--c', p.accent);
  el.innerHTML =
    `<i style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"></i><div><b>${esc(p.short)}</b><span>${esc(t.l || 'Tiro')}` +
    (n20 || n1 ? ` · ${t.n} naturale` : '') +
    `</span></div><em>${esc(t.v)}</em>`;
  // prima rotolano i dadi, poi si legge il risultato; un tiro corretto mentre i dadi girano ancora sostituisce quello di prima
  const g = dadi(id, t.d),
    w = rollW[id];
  if (w && t.re && w.l === String(t.l || '')) {
    w.no = true;
    if (w.g) w.g.kill();
  }
  const me = {l: String(t.l || ''), g},
    show = () => {
      if (me.no) return;
      if (rollW[id] === me) delete rollW[id];
      box.appendChild(el);
      while (box.children.length > 4) box.firstChild.remove();
      setTimeout(
        () => {
          el.classList.add('old');
          setTimeout(() => el.remove(), 900);
        },
        n20 || n1 ? 45000 : 30000
      );
      if (n20 || n1) fxCrit(t.n, `${p.short} · ${t.l || 'tiro'}`, p, g);
      if (n20 || n1 || !g) fxs(n20 ? 'critico' : n1 ? 'fallimento' : 'dado');
    };
  if (g) {
    rollW[id] = me;
    g.land.then(show);
  } else show();
}

function feedHit(o) {
  const p = pgOf(o.by);
  if (!p) return;
  const e = FT && (FT.order || []).find(x => x.id === o.to),
    box = $('#rolls'),
    el = document.createElement('div');
  el.className = 'rl win hitf';
  el.style.setProperty('--c', p.accent);
  el.innerHTML =
    `<i style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"></i><div><b>${esc(p.short)} → ` +
    esc(e ? e.n : 'un nemico') +
    `</b><span>${esc(o.l || 'colpo')}</span></div><em>−${esc(o.n)}</em>`;
  const show = () => {
      box.appendChild(el);
      while (box.children.length > 4) box.firstChild.remove();
      setTimeout(() => {
        el.classList.add('old');
        setTimeout(() => el.remove(), 900);
      }, 30000);
      fxs('colpo');
      if (CB) CB.colpo(o);
    },
    g = dadi(o.by, o.d);
  if (g) g.land.then(show);
  else show();
}
/* ---------------- gli scontri ---------------- */
// il ritratto di un nemico, quando il master gliene ha dato uno
let facciaDi = () => '',
  CB = null;
function drawTl() {
  const tl = $('#tl'),
    o = (FT && FT.on && FT.order) || [];
  if (!o.length) {
    tl.hidden = true;
    return;
  }
  tl.hidden = false;
  tl.querySelector('.rd').textContent = `Round ${FT.round || 1}`;
  const t = Math.min(FT.turn || 0, o.length - 1),
    fit = Math.max(4, Math.min(9, Math.floor((innerWidth - 240) / 84))),
    rot = o.slice(t).concat(o.slice(0, t)).slice(0, fit);
  const h = rot
    .map((e, i) => {
      const p = e.id.startsWith('pg:') && pgOf(e.id.slice(3)),
        sd = side(e),
        ko = e.st === 'ko',
        vo = p ? '' : facciaDi(e.n);
      return (
        `<li data-id="${esc(e.id)}" class="${sd}` +
        (i === 0 ? ' cur' : '') +
        (ko ? ' ko' : '') +
        `" style="--c:${SIDE_C[sd]}"><div class="av"` +
        (p ? ` style="background-image:url(ritratti/${encodeURIComponent(p.id)}.webp)"` : '') +
        '>' +
        (p ? '' : vo ? `<span class="vi"><i style="background-image:url(${vo})"></i></span>` : `<b>${esc(ini(e.n))}</b>`) +
        '</div><div class="nm">' +
        esc(p ? p.short : e.n) +
        '</div>' +
        (!p && e.st ? `<span class="sv s-${e.st}">${stName(e)}</span>` : '') +
        `${ciHTML(e)}</li>`
      );
    })
    .join('');
  const ol = tl.querySelector('ol');
  if (ol.__h !== h) {
    ol.__h = h;
    ol.innerHTML = h;
  }
  // un nemico che peggiora trema e si arrossa; uno che cade viene tagliato e si spegne
  const RK = {ok: 0, fer: 1, mal: 2, str: 3, ko: 4};
  o.forEach(e => {
    if (e.id.startsWith('pg:')) return;
    const pv = TLST[e.id];
    TLST[e.id] = e.st || '';
    if (pv == null || !e.st || (RK[e.st] || 0) <= (RK[pv] || 0)) return;
    const li = ol.querySelector(`li[data-id="${CSS.escape(e.id)}"]`);
    if (!li) return;
    li.classList.remove('hurt', 'fall');
    void li.offsetWidth;
    li.classList.add(e.st === 'ko' ? 'fall' : 'hurt');
    setTimeout(() => li.classList.remove('hurt', 'fall'), 1400);
  });
}
const TLST = {};
function ciHTML(e) {
  const L = condList(e);
  if (!L.length) return '';
  const sh = L.slice(0, 4);
  return (
    '<div class="ci">' +
    sh.map(o => `<i style="--k:${colOf(o.c)}" title="${esc(o.c)}">${icon(o.c, 15)}</i>`).join('') +
    (L.length > 4 ? `<i class="more">+${L.length - 4}</i>` : '') +
    '</div>'
  );
}
// toccando qualcuno nell'ordine dei turni: le sue condizioni, con la regola in breve
let tlpT = 0;
function tlPop(id) {
  const e = FT && (FT.order || []).find(x => x.id === id),
    box = $('#tlp');
  if (!e) {
    box.hidden = true;
    return;
  }
  const L = condList(e),
    nm = nameOfId(id);
  box.innerHTML =
    `<b class="tn">${esc(nm)}</b>` +
    (L.length
      ? L.map(o => {
          const r = RULE[o.c] || (/^Indebolimento/.test(o.c) ? 'Livello di indebolimento dalla scheda.' : ''),
            du = o.x ? durTxt(o.x, nameOfId, false) : '';
          return (
            `<div class="tc" style="--k:${colOf(o.c)}"><i>${icon(o.c, 20)}</i><div><b>${esc(o.c)}` +
            (o.l ? ` <small>${esc(o.l)}</small>` : '') +
            '</b>' +
            (r ? `<p>${esc(r)}</p>` : '') +
            (du ? `<p class="du">${esc(du)}</p>` : '') +
            '</div></div>'
          );
        }).join('')
      : '<p class="none">Nessuna condizione.</p>');
  const tb = $('#tl').getBoundingClientRect();
  box.style.top = `${Math.round(tb.bottom + 12)}px`;
  box.hidden = false;
  box.classList.remove('in');
  void box.offsetWidth;
  box.classList.add('in');
  clearTimeout(tlpT);
  tlpT = setTimeout(() => {
    box.hidden = true;
  }, 9000);
}
// cosa cambia nelle condizioni mentre si combatte finisce anche nella colonna dei tiri
let condSeen = null;
function condFeed() {
  if (!FT || !FT.on) {
    condSeen = null;
    return;
  }
  const now = {};
  (FT.order || []).forEach(e => {
    now[e.id] = new Set(condList(e).map(o => o.c));
  });
  if (condSeen)
    Object.keys(now).forEach(id => {
      const was = condSeen[id];
      if (!was) return;
      now[id].forEach(c => {
        if (!was.has(c)) feedCond(id, c, true);
      });
      was.forEach(c => {
        if (!now[id].has(c)) feedCond(id, c, false);
      });
    });
  condSeen = now;
}
function feedCond(id, c, on) {
  if (/^Indebolimento/.test(c)) return;
  const box = $('#rolls'),
    el = document.createElement('div');
  el.className = 'rl win cn' + (on ? '' : ' off');
  el.style.setProperty('--c', colOf(c));
  el.innerHTML =
    `<i class="ic">${icon(c, 24)}</i><div><b>${esc(nameOfId(id))}</b><span>` +
    (on ? esc(c) : `${esc(c)} termina`) +
    '</span></div><em></em>';
  box.appendChild(el);
  while (box.children.length > 4) box.firstChild.remove();
  setTimeout(() => el.classList.add('old'), 24000);
  setTimeout(() => el.remove(), 25000);
}
function onFight(ft) {
  const was = prevFT && prevFT.on,
    is = ft && ft.on;
  if (seen.ft) {
    if (is && !was) {
      fxBig('Scontro!', 'Tirate l’iniziativa', 'war');
      fxs('turno');
    } else if (!is && was) {
      const en = (prevFT.order || []).filter(x => x.id.startsWith('np:')),
        win = en.length > 0 && en.every(x => x.st === 'ko');
      fxBig(win ? 'Vittoria' : 'Fine dello scontro', `Al round ${prevFT.round || 1}`, win ? 'vit' : '');
      if (win) fxs('fanfara');
    } else if (is && was && ft.order && ft.order[ft.turn] && (prevFT.round !== ft.round || prevFT.turn !== ft.turn)) {
      fxTurn(ft.order[ft.turn]);
      fxs('turno');
    }
  }
  seen.ft = 1;
  FT = ft;
  if (!!was !== !!is) atmoApply();
  prevFT = ft ? JSON.parse(JSON.stringify(ft)) : null;
  drawTl();
  drawParty();
  condFeed();
  if (CB) CB.turno();
}

/* ---------------- avvio, riassunto, impostazioni ---------------- */
function drawStart() {
  const sq = $('#sqr');
  if (sq && table) {
    sq.hidden = false;
    if (!sq.dataset.on) {
      sq.dataset.on = '1';
      sq.querySelector('.q').innerHTML = qrSVG(joinURL(table));
    }
  }
  const cur = sesNow(),
    n = cur ? cur.n : Math.max(0, ...Object.values(SES).map(s => s.n || 0)) + 1;
  $('#start .sub').textContent = (cur ? cur.titolo || `Sessione ${n}` : `Sessione ${n}`) + (cur && cur.dm ? ` · ${cur.dm}` : '');
  const rq = $('#start .rq');
  if (rq.contains(document.activeElement)) return;
  rq.innerHTML = !table
    ? 'Apri questa pagina dal link del tavolo.'
    : qk
      ? '<button type="button" id="gorec"><i></i>Si gioca e registra</button>'
      : '<span>Per registrare la serata serve la parola del master:</span><input type="password" id="pw" placeholder="Parola del master" autocomplete="off"><button type="button" id="pwok">Ricorda</button>';
  const sl = $('#ses');
  if (sl) sl.textContent = cur ? (cur.titolo || `Sessione ${cur.n}`) + (cur.dm ? ` · ${cur.dm}` : '') : '';
}
async function setWord(w) {
  w = String(w || '').trim();
  if (!w || !crypto.subtle) return;
  qk = await keyOf(w);
  LS.s(KQ, qk);
  kcbs.forEach(f => f());
  if (document.activeElement) document.activeElement.blur();
  drawStart();
  drawMenu();
}
// «Si gioca» non registra: la registrazione parte solo dal tasto ● in alto, da «Si gioca e registra» o dal menu
function play(rec) {
  $('#start').hidden = true;
  LS.s(KON, ymd(new Date()));
  if (!rec || !qk) return;
  if (window.__reg) window.__reg.quick();
  else
    setTimeout(() => {
      if (window.__reg) window.__reg.quick();
    }, 1500);
}
function showRecap(s) {
  if (!s) return;
  recapOf = s;
  $('#recap h2').textContent = s.titolo || `Sessione ${s.n}`;
  $('#recap .tx').innerHTML = plain(s.riassunto || '')
    .split(/\n\s*\n/)
    .filter(x => x.trim())
    .map(p => `<p>${esc(p.trim())}</p>`)
    .join('');
  $('#recap').hidden = false;
  $('#recap .tx').scrollTop = 0;
}
function stopVoice() {
  try {
    speechSynthesis.cancel();
  } catch (e) {}
  $('#voice').textContent = 'Leggi ad alta voce';
}
function voice() {
  if (!('speechSynthesis' in window) || !recapOf) return;
  if (speechSynthesis.speaking) {
    stopVoice();
    return;
  }
  const u = new SpeechSynthesisUtterance(plain(recapOf.riassunto || ''));
  u.lang = 'it-IT';
  u.rate = 0.95;
  const v = speechSynthesis.getVoices().find(v => /^it/i.test(v.lang));
  if (v) u.voice = v;
  u.onend = () => {
    $('#voice').textContent = 'Leggi ad alta voce';
  };
  speechSynthesis.speak(u);
  $('#voice').textContent = 'Basta così';
}
function drawMenu() {
  const m = $('#menu .mb'),
    s = window.__reg && window.__reg.state(),
    p = sesPrev();
  m.innerHTML =
    (qk
      ? s && s.on
        ? '<button type="button" data-m="stop">Ferma la registrazione</button>'
        : '<button type="button" data-m="rec">Registra la serata</button>'
      : '<p>Per registrare serve la parola del master.</p><input type="password" id="pw2" placeholder="Parola del master" autocomplete="off" style="font:inherit;font-size:17px;color:var(--ink);background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);border-radius:9px;padding:9px 12px"><button type="button" data-m="pw">Ricorda</button>') +
    (p ? '<button type="button" data-m="recap">Il riassunto della volta prima</button>' : '') +
    '<button type="button" data-m="qr">Il QR per entrare al tavolo</button><button type="button" data-m="fs">Schermo intero</button>' +
    '<button type="button" data-m="dadi">Dadi che rotolano: ' +
    (D3.ready() && d3on() ? 'sì' : 'no') +
    '</button>' +
    (D3.ready() && d3on() ? '<button type="button" data-m="provadadi">Prova i dadi</button>' : '') +
    (d3on() && !D3.ready() && D3.why()
      ? '<p>' +
        (D3.why() === 'animazioni'
          ? 'Questo dispositivo ha le animazioni ridotte (spesso è il risparmio energetico): tocca «Dadi che rotolano» per vederli lo stesso.'
          : 'Questo dispositivo non riesce a disegnare in 3D: i tiri compaiono comunque a destra.') +
        '</p>'
      : '') +
    '<button type="button" data-m="grafica">Grafica: ' +
    Gra.nome() +
    '</button><button type="button" data-m="end">Fine della serata</button>' +
    (qk ? '<button type="button" data-m="forget">Dimentica la parola su questo tablet</button>' : '') +
    '<button type="button" data-m="seat">Cambia posto</button><button type="button" data-m="close">Chiudi</button>';
}
document.addEventListener('click', async e => {
  const t = e.target;
  if (document.body.classList.contains('clean') && !t.closest('#menu,#start,#recap')) {
    document.body.classList.remove('clean');
    return;
  }
  if (t.closest('#where')) {
    document.body.classList.add('clean');
    return;
  }
  const li = t.closest('#tl li[data-id]');
  if (li) {
    tlPop(li.dataset.id);
    return;
  }
  if (t.closest('#tlp')) {
    $('#tlp').hidden = true;
    return;
  }
  if (t.closest('#nar')) {
    $('#nar').hidden = true;
    document.body.classList.remove('narr');
    return;
  }
  if (t.closest('#npc')) {
    if (PN && PN.on && PN.img) {
      lz = true;
      drawZoom();
    }
    return;
  }
  if (t.closest('#zoom')) {
    lz = false;
    revealUntil = 0;
    if (PN && PN.z) zShut = String(PN.at);
    drawZoom();
    return;
  }
  if (t.id === 'go' || t.closest('#gorec')) {
    const rec = !!t.closest('#gorec');
    SND.ac();
    setTimeout(() => {
      atmoApply();
      audioState();
    }, 200);
    try {
      await document.documentElement.requestFullscreen({navigationUI: 'hide'});
    } catch (x) {}
    play(rec);
    showRecap(sesPrev());
    return;
  }
  if (t.closest('#regb')) {
    if (window.__reg) window.__reg.quick();
    setTimeout(recUI, 900);
    return;
  }
  if (t.closest('#rec')) {
    drawMenu();
    $('#menu').hidden = false;
    return;
  }
  if (t.closest('#en .eimg')) {
    const s = t.closest('.eimg').__src;
    if (!s) return;
    const z = document.createElement('div');
    z.id = 'eiz';
    z.innerHTML = '<img alt="">';
    z.firstChild.src = s;
    document.body.appendChild(z);
    return;
  }
  if (t.closest('#eiz')) {
    t.closest('#eiz').remove();
    return;
  }
  if (t.id === 'pwok') {
    await setWord($('#pw').value);
    return;
  }
  if (t.id === 'voice') {
    voice();
    return;
  }
  if (t.id === 'recgo' || t.id === 'recap') {
    stopVoice();
    $('#recap').hidden = true;
    return;
  }
  if (t.id === 'gear') {
    drawMenu();
    $('#menu').hidden = false;
    return;
  }
  if (t.id === 'menu') {
    $('#menu').hidden = true;
    return;
  }
  const m = t.closest('[data-m]');
  if (!m) return;
  const a = m.dataset.m;
  if (a === 'close') {
    $('#menu').hidden = true;
    return;
  }
  if (a === 'qr') {
    $('#menu').hidden = true;
    showInvite(table, {share: false});
    return;
  }
  if (a === 'stop') {
    if (window.__reg) window.__reg.stop();
    setTimeout(() => {
      drawMenu();
      recUI();
    }, 300);
    return;
  }
  if (a === 'rec') {
    if (window.__reg) window.__reg.quick();
    setTimeout(() => {
      drawMenu();
      recUI();
    }, 800);
    return;
  }
  if (a === 'pw') {
    await setWord($('#pw2').value);
    return;
  }
  if (a === 'recap') {
    $('#menu').hidden = true;
    showRecap(sesPrev());
    return;
  }
  if (a === 'fs') {
    try {
      await document.documentElement.requestFullscreen({navigationUI: 'hide'});
    } catch (x) {}
    $('#menu').hidden = true;
    return;
  }
  if (a === 'grafica') {
    Gra.seguente();
    drawMenu();
    return;
  }
  if (a === 'dadi') {
    LS.s(D3K, D3.ready() && d3on() ? '0' : '2');
    await d3init();
    drawMenu();
    return;
  }
  // un lancio di prova, solo da vedere: non è il tiro di nessuno
  if (a === 'provadadi') {
    $('#menu').hidden = true;
    PG.forEach((p, i) => setTimeout(() => dadi(p.id, `20:${1 + Math.floor(Math.random() * 20)}`), i * 220));
    return;
  }
  if (a === 'end') {
    if (window.__reg && window.__reg.state().on) window.__reg.stop();
    LS.d(KON);
    $('#menu').hidden = true;
    $('#start').hidden = false;
    drawStart();
    try {
      document.exitFullscreen && document.fullscreenElement && document.exitFullscreen();
    } catch (x) {}
    return;
  }
  if (a === 'forget') {
    qk = null;
    LS.d(KQ);
    kcbs.forEach(f => f());
    drawMenu();
    drawStart();
    return;
  }
  if (a === 'seat') {
    location.href = 'index.html#scegli';
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.target.id === 'pw' || e.target.id === 'pw2')) setWord(e.target.value);
});
// in alto: il tempo della registrazione mentre si registra, altrimenti il tasto per avviarla.
// KR ricorda che si stava registrando: se il tablet si spegne o si ricarica a metà, il tasto propone di riprendere
let recWas = false;
function recUI() {
  const s = window.__reg && window.__reg.state(),
    on = !!(s && s.on),
    r = $('#rec'),
    b = $('#regb');
  r.hidden = !on;
  if (on) r.querySelector('b').textContent = clock(s.ms);
  if (on) LS.s(KR, ymd(new Date()));
  else if (recWas) LS.d(KR);
  recWas = on;
  if (b) {
    b.hidden = on || !qk || !window.__reg;
    const again = LS.g(KR) === ymd(new Date());
    b.classList.toggle('again', again);
    b.lastChild.textContent = again ? 'Riprendi a registrare' : 'Registra';
  }
}
setInterval(recUI, 1000);
setInterval(drawParty, 60000);

/* ---------------- il falò ---------------- */
// il fuoco resta acceso finché il gruppo recupera: mezzo minuto per il riposo breve (si spendono i Dadi Vita), un quarto d'ora di gioco per quello lungo
let faloT = 0;
function falo(o) {
  const el = $('#falo'),
    t = restTxt(o.long);
  clearTimeout(faloT);
  el.innerHTML = `${fireHTML(230)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small>`;
  el.hidden = false;
  document.body.classList.add('rest');
  requestAnimationFrame(() => el.classList.add('on'));
  const left = Math.max(4000, (o.long ? 16000 : 32000) - (Date.now() - (o.at || 0)));
  restOn = true;
  atmoApply();
  faloT = setTimeout(() => {
    restOn = false;
    atmoApply();
    el.classList.remove('on');
    document.body.classList.remove('rest');
    setTimeout(() => {
      if (!el.classList.contains('on')) el.hidden = true;
    }, 1300);
  }, left);
}

/* ---------------- la mappa ---------------- */
// la mostra il master, oppure si apre da sola per qualche secondo quando svelate un luogo che vi è segnato
let MM = null,
  MSRC = '',
  MT = null,
  CXP = {},
  disc = null,
  discT = 0,
  T3 = null,
  C3 = null,
  C2 = null,
  no3 = false,
  c3d = '',
  prepT = 0;
addEventListener('resize', () => {
  [C2, C3].forEach(c => {
    if (c && c.el.isConnected) c.misura();
  });
});
let MID = null,
  unMW = null;
const mapPins = () =>
  pinsOn(
    Object.keys(CXP).map(id => Object.assign({id}, CXP[id])),
    MID || MAIN
  );
// a schermo intero, in 3D o come disegno: lo decide il master (stato/mappa.v), insieme ai segnalini da mostrare (sg, hd). Il gruppo resta in una striscia bassa
const in3d = () => !no3 && eDorea(MID, MM.nome) && (MT && MT.v ? MT.v === '3d' : !!(T3 && T3.on));
const margini = () => {
  const p = document.getElementById('party'),
    r = p && p.getBoundingClientRect(),
    h = innerHeight;
  return [0.012, 0, r && r.height ? Math.min(0.34, (h - r.top + 4) / h) : 0, 0];
};
const vedi3 = () =>
    C3 ||
    (C3 = citta({
      ruolo: 'tavolo',
      PG,
      qualita: 'alta',
      ferma: VISTA,
      margini,
      ko: () => {
        no3 = true;
        setTimeout(() => {
          no3 = false;
        }, 60000);
        drawMap();
      }
    })),
  vedi2 = () => C2 || (C2 = citta({ruolo: 'tavolo', PG, disegno: true, margini}));
function drawMap() {
  const el = $('#mapa'),
    want = !!(MM && MSRC && ((MT && MT.on) || disc));
  document.body.classList.toggle('mappa', want);
  if (!want) {
    el.classList.remove('on');
    clearTimeout(drawMap.t);
    drawMap.t = setTimeout(() => {
      if (!el.classList.contains('on')) el.hidden = true;
    }, 950);
    return;
  }
  const P = mapPins(),
    d = disc && P.find(e => e.id === disc),
    g = grpPos(MM, SC, P),
    tre = in3d(),
    c = tre ? vedi3() : vedi2(),
    altra = tre ? C2 : C3,
    sg = !(MT && MT.sg === 'no'),
    hd = new Set((MT && MT.hd) || []);
  el.classList.toggle('disc', !!d);
  el.querySelector('.mcap small').textContent = d
    ? d.c === 'missioni'
      ? 'Nuova missione'
      : d.c === 'personaggi'
        ? 'Sulla mappa'
        : 'Nuovo luogo'
    : '';
  el.querySelector('.mcap b').textContent = d ? d.t : SC && SC.t ? SC.t : MM.nome || (eDorea(MID, MM.nome) ? 'Dorea' : 'La mappa');
  if (altra) altra.el.remove();
  c.dati({
    P: spille(P.map(e => pinOf(e, {nw: e.id === disc, on: e.id === disc})).filter(p => p.id === disc || (sg && !hd.has(p.c)))),
    g,
    d3: tre ? T3 || {} : {},
    ar: (MM.h || 3) / (MM.w || 4),
    fg: {src: MSRC, v: `${MID || MAIN}:${MM.v}`, w: MM.w, h: MM.h}
  });
  el.hidden = false;
  c.entra(el.querySelector('.mbox'));
  c.misura();
  // un luogo appena scoperto: ci si avvicina per qualche secondo
  if (d && c3d !== disc) {
    c3d = disc;
    const v = () => {
      if (c3d !== d.id) return;
      if (c.pronta()) c.mostra(d.mp, 8000);
      else setTimeout(v, 250);
    };
    v();
  } else if (!d) c3d = '';
  requestAnimationFrame(() => el.classList.add('on'));
}
let cx0 = VISTA;
function onCodex(docs) {
  const prev = CXP;
  CXP = {};
  docs.forEach(d => {
    CXP[d.id] = d.data();
  });
  const last = +LS.g('eco-scr-map-rv') || 0,
    now = Date.now(),
    fresh = mapPins()
      .filter(e => (e.rv || 0) > last && now - (e.rv || 0) < 5 * 60e3 && !(prev[e.id] && prev[e.id].rv === e.rv && prev[e.id].mp))
      .sort((a, b) => b.rv - a.rv)[0];
  const mx = Math.max(last, ...mapPins().map(e => e.rv || 0));
  LS.s('eco-scr-map-rv', String(mx));
  if (cx0) {
    cx0 = false;
    drawMap();
    return;
  }
  if (fresh && MM && MSRC && MM.vis !== false) {
    disc = fresh.id;
    fxs('scoperta');
    clearTimeout(discT);
    discT = setTimeout(() => {
      disc = null;
      drawMap();
    }, 9000);
  }
  drawMap();
}

/* ---------------- la fine della serata ---------------- */
let SR = null;
function drawFine() {
  const el = $('#fine');
  if (!SR || !SR.on || !SR.r || !SR.r.pg || Date.now() - (SR.at || 0) > 8 * 3600e3) {
    el.hidden = true;
    el.__at = 0;
    return;
  }
  if (el.__at === SR.at && !el.hidden) return;
  el.__at = SR.at;
  el.innerHTML = screenHTML(SR.r, PG, SR.r.tt || '');
  el.hidden = false;
  countUp(el);
  fxs('fanfara');
}

/* ---------------- suoni e atmosfera ---------------- */
// il tablet è la cassa del tavolo: atmosfera scelta dal master, lo scontro e il falò la cambiano da soli, gli effetti sui momenti
let AT = null,
  restOn = false,
  audioSaid = null;
function fxs(k) {
  if (!VISTA && AT && AT.fx !== false) SND.sfx(k);
}
// il banco del master (banco.js): sottofondi sovrapposti, ripetizioni e ambiente; scontro e falò aggiungono tamburi e fuoco.
// Se il master ha scelto di far suonare il suo computer, qui restano solo gli effetti sui momenti.
function atmoApply() {
  if (VISTA) return;
  const a = AT || {},
    pc = a.out === 'pc',
    au = a.auto !== false;
  const m = pc ? {} : Object.assign({}, a.mix || (a.k ? {[a.k === 'scontro' ? 'tamburi' : a.k]: 1} : {}));
  if (au && !pc && FT && FT.on) m.tamburi = Math.max(m.tamburi || 0, 0.8);
  if (au && !pc && restOn) m.fuoco = Math.max(m.fuoco || 0, 0.9);
  SND.setMix(m);
  SND.setRnd(pc ? {} : a.rnd || {});
  SND.room(a.room || 'aperto');
  SND.volumes(a.fx === false ? 0 : 0.8, a.vol == null ? 0.6 : a.vol, a.sv == null ? 0.9 : a.sv);
}
// gli effetti lanciati dal master: suonano solo quelli appena arrivati, mai quelli di prima dell'accensione
let sfxAt = Date.now(),
  BKU = [],
  preT = 0;
function onSfx(q) {
  if (VISTA) return;
  if (!(AT && AT.out === 'pc')) q.filter(x => x && x.at > sfxAt && Date.now() - x.at < 8000).forEach(x => SND.play(x.s, x));
  sfxAt = Math.max(sfxAt, ...q.map(x => (x && x.at) || 0));
}
// con l'audio sbloccato scarica piano tutta la libreria, un suono alla volta, così il primo tocco del master suona subito
async function preload() {
  if (preT || !SND.running()) return;
  preT = 1;
  for (const id of Object.keys(SND.BY)) {
    await SND.scarica(id);
    await new Promise(r => setTimeout(r, 150));
  }
}
function audioState() {
  if (VISTA) return;
  const ok = SND.running();
  if (ok === audioSaid || !F) return;
  audioSaid = ok;
  F.setDoc(F.doc(db, 'tavoli', table, 'stato', 'schermo'), {audio: ok, at: Date.now()}, {merge: true}).catch(() => {});
}
if (!VISTA)
  setInterval(() => {
    audioState();
    preload();
  }, 5000);
if (!VISTA)
  SND.unlockOnTouch(() => {
    atmoApply();
    audioState();
    preload();
  });

/* ---------------- l'anteprima per il master ---------------- */
// quello che il tablet ha aperto per conto suo: la schermata d'inizio, il riassunto, un volto ingrandito, un documento chiuso con un tocco
function vista(D) {
  document.documentElement.classList.add('vista');
  const c = document.createElement('style');
  c.textContent = '.vista #updbar,.vista #offl,.vista #gear,.vista #regb,.vista #rec,.vista #start .rq{display:none!important}';
  document.head.appendChild(c);
  let era = '',
    ult = null;
  const f = d => {
    if (!d) return;
    ult = d;
    const o = d.exists() ? d.data() : {},
      v = o.vs || {},
      vivo = Date.now() - (o.seen || 0) < 150e3,
      k = vivo ? v.k : 'gioco';
    $('#start').hidden = k !== 'inizio';
    if (k === 'riassunto') {
      if (era !== k || $('#recap').hidden) showRecap(sesPrev());
    } else $('#recap').hidden = true;
    era = k;
    if (vivo && PN && PN.on && !!v.z !== Z.classList.contains('on') && Date.now() >= revealUntil) {
      lz = !!v.z;
      zShut = v.z ? '' : String(PN.at);
      drawZoom();
    }
    if (vivo && v.d === 0) {
      const s = $('#sdoc.on');
      if (s && Date.now() - (s.__t || 0) > 4000) s.classList.remove('on');
    }
  };
  vista.di_nuovo = () => f(ult);
  F.onSnapshot(D('stato', 'schermo'), f, () => {});
}
/* ---------------- dati ---------------- */
drawScene();
drawStart();
drawParty();
// se la pagina si è chiusa a metà serata, si riparte da soli
const resume = LS.g(KON) === ymd(new Date());
if (resume || VISTA) $('#start').hidden = true;
setTimeout(d3init, 1200);
// durante la serata il tablet non si ricarica da solo: solo dalla schermata d'inizio
window.__ecoAgg = () => VISTA || (!$('#start').hidden && !(window.__reg && window.__reg.state().on));
ready.then(x => {
  if (!x) {
    drawStart();
    return;
  }
  ({F, db} = x);
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    C = (...p) => F.collection(db, 'tavoli', table, ...p);
  // lo schermo si fa vedere dal master (chi è, che versione ha), si lascia ricaricare a distanza e risponde alla prova del tavolo
  if (VISTA) vista(D);
  else {
    let nE = 0,
      uE = 0;
    window.__ecoErr = en => {
      nE++;
      if (Date.now() - uE < 30000) return;
      uE = Date.now();
      F.setDoc(D('stato', 'schermo'), {err: {m: en.m, w: en.w || '', n: nE, at: en.at}}, {merge: true}).catch(() => {});
    };
    const here = () => F.setDoc(D('stato', 'schermo'), {seen: Date.now(), cli: devInfo()}, {merge: true}).catch(() => {});
    here();
    setInterval(here, 60000);
    // al master arriva anche che cosa c'è aperto e quanto è grande lo schermo: l'anteprima è fatta uguale
    const V = () => ({
      k: !$('#start').hidden ? 'inizio' : !$('#recap').hidden ? 'riassunto' : !$('#menu').hidden ? 'menu' : 'gioco',
      w: innerWidth,
      h: innerHeight,
      z: $('#zoom').classList.contains('on') ? 1 : 0,
      d: $('#sdoc.on') ? 1 : 0
    });
    let v0 = '';
    setInterval(() => {
      const v = V(),
        j = JSON.stringify(v);
      if (j === v0) return;
      v0 = j;
      F.setDoc(D('stato', 'schermo'), {vs: v}, {merge: true}).catch(() => {
        v0 = '';
      });
    }, 1200);
    if (!VISTA)
      F.onSnapshot(
        D('cmd', 'schermo'),
        d => {
          const o = d.exists() ? d.data() : null;
          if (o && o.reload) reloadOnce(o.reload);
        },
        () => {}
      );
  }
  let appId = null;
  if (!VISTA)
    F.onSnapshot(
      D('stato', 'appello'),
      d => {
        const o = d.exists() ? d.data() : null;
        if (!o || !o.id || o.id === appId || Date.now() - (o.at || 0) > 3 * 60e3) return;
        appId = o.id;
        F.setDoc(D('stato', 'schermo'), {app: {id: o.id, r: Date.now(), t: Date.now()}}, {merge: true}).catch(() => {});
      },
      () => {}
    );
  F.onSnapshot(
    C('sessioni'),
    q => {
      for (const k in SES) delete SES[k];
      q.docs.forEach(d => {
        SES[d.id] = Object.assign({id: d.id}, d.data());
      });
      drawStart();
      if (vista.di_nuovo) vista.di_nuovo();
    },
    () => {}
  );
  // il campo di battaglia, se il master ne mostra uno
  import('./campotav.js')
    .then(m => {
      CB = m.schermo({
        F,
        D,
        PG,
        VISTA,
        scontro: () => FT,
        schede: () => PGD,
        volto: n => facciaDi(n),
        SND,
        fx: () => !AT || AT.fx !== false,
        pausa: () =>
          document.body.matches('.enig,.rest') ||
          !!$('#zoom.on') ||
          !!$('#mapa.on') ||
          !!$('#sdoc.on') ||
          !$('#start').hidden ||
          !$('#recap').hidden ||
          !$('#fine').hidden
      });
    })
    .catch(e => console.warn('campo', e));
  // i colpi mandati dai telefoni entrano nella colonna dei tiri: chi, contro chi, quanto
  // quello che c'era già all'accensione non si mostra; da lì in poi conta il cambiamento, non l'ora: gli orologi dei telefoni non vanno sempre d'accordo
  const hitSeen = new Set();
  let hit0 = true,
    pg0 = true;
  F.onSnapshot(
    C('colpi'),
    q => {
      q.docs.forEach(d => {
        if (hitSeen.has(d.id)) return;
        hitSeen.add(d.id);
        if (!hit0) feedHit(d.data());
      });
      hit0 = false;
    },
    () => {}
  );
  F.onSnapshot(
    C('pg'),
    q => {
      q.docs.forEach(d => {
        const o = d.data();
        PGD[d.id] = o;
        const t = o.tiro;
        if (t && rollsSeen[d.id] !== t.at) {
          rollsSeen[d.id] = t.at;
          if (!pg0) roll(d.id, t);
        }
      });
      pg0 = false;
      drawParty();
      if (CB) CB.gruppo();
      if (FT && FT.on) {
        drawTl();
        condFeed();
      }
    },
    () => {}
  );
  facciaDi = galleria({
    F,
    D,
    cambia: () => {
      if (FT && FT.on) drawTl();
      if (CB) CB.gruppo();
    }
  });
  F.onSnapshot(
    D('scontro', 'stato'),
    s => onFight(s.exists() ? s.data() : null),
    () => {}
  );
  F.onSnapshot(
    D('stato', 'scena'),
    d => {
      const o = d.exists() ? d.data() : null,
        old = SC;
      SC = o;
      drawScene();
      if (MM) drawMap();
      if (o && o.nar && o.narAt && o.narAt !== narSeen && Date.now() - o.narAt < 120000) {
        narSeen = o.narAt;
        nar(o.nar);
      }
      if (seen.sc && o && o.t && (!old || old.at !== o.at)) {
        fxScene(o.t, o.s);
        fxs('scena');
      }
      seen.sc = 1;
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'png'),
    d => {
      const o = d.exists() ? d.data() : null,
        old = PN;
      PN = o;
      if (!o || !old || o.t !== old.t || o.img !== old.img) {
        lz = false;
        zShut = '';
      }
      if (old && old.z && o && !o.z) lz = false;
      if (o && old && old.om && !o.om && o.t === old.t && o.rv && Date.now() - o.rv < 20000) reveal();
      drawNpc();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'enigma'),
    d => {
      EN = d.exists() ? d.data() : null;
      drawEn();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'enigmaimg'),
    d => {
      ENI = d.exists() ? d.data() : null;
      if (EN && EN.on) drawEn();
    },
    () => {}
  );
  // un documento mostrato al gruppo: il foglio grande al centro, finché lo si tocca o passano tre minuti
  let SDK = '',
    sdT = 0,
    unSD = null;
  const sdEl = () => {
    let e = $('#sdoc');
    if (!e) {
      e = document.createElement('div');
      e.id = 'sdoc';
      e.setAttribute('role', 'dialog');
      e.addEventListener('click', () => sdHide());
      document.body.appendChild(e);
    }
    return e;
  };
  const sdHide = () => {
    const e = $('#sdoc');
    if (e) e.classList.remove('on');
    clearTimeout(sdT);
    if (unSD) {
      unSD();
      unSD = null;
    }
  };
  F.onSnapshot(
    D('stato', 'documento'),
    d => {
      const o = d.exists() ? d.data() : null;
      if (!o || !o.on || !o.id || Date.now() - (o.at || 0) > 180000) {
        sdHide();
        return;
      }
      const k = `${o.id}|${o.at}`;
      if (k === SDK) return;
      SDK = k;
      if (unSD) unSD();
      unSD = F.onSnapshot(
        D('documenti', o.id),
        x => {
          const m = x.exists() ? x.data() : null;
          if (!m || !m.pub) {
            sdHide();
            return;
          }
          const e = sdEl(),
            by = o.by && o.by !== 'm' ? pgOf(o.by) : null;
          e.innerHTML =
            '<div class="sdw">' +
            docHTML(Object.assign({id: o.id}, m.pub), t => paras(t, p => rich(p, index([]))), {big: true}) +
            '</div><div class="sdc">' +
            (by ? `${esc(by.short || by.name)} lo mostra al gruppo` : 'Dal master, per tutto il gruppo') +
            '</div>';
          e.__t = Date.now();
          requestAnimationFrame(() => e.classList.add('on'));
          fxs('pagina');
          clearTimeout(sdT);
          sdT = setTimeout(sdHide, Math.max(5000, 180000 - (Date.now() - (o.at || 0))));
        },
        () => {}
      );
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'falo'),
    d => {
      const o = d.exists() ? d.data() : null;
      if (o && o.id && Date.now() - (o.at || 0) < 16000 + 60000 && LS.g('eco-scr-falo') !== o.id) {
        LS.s('eco-scr-falo', o.id);
        falo(o);
      }
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'serata'),
    d => {
      SR = d.exists() ? d.data() : null;
      drawFine();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'atmo'),
    d => {
      AT = d.exists() ? d.data() : null;
      atmoApply();
    },
    () => {}
  );
  clScreen({F, D, fxs});
  F.onSnapshot(
    D('stato', 'sfx'),
    d => onSfx((d.exists() && d.data().q) || []),
    () => {}
  );
  F.onSnapshot(
    D('stato', 'banco'),
    d => {
      BKU = (d.exists() && d.data().user) || [];
      SND.setUser(BKU);
    },
    () => {}
  );
  SND.setUserLoader(async id => {
    const u = BKU.find(x => x.id === id);
    if (!u) throw new Error('sparito');
    const p = [];
    for (let i = 0; i < u.parts; i++) {
      const x = await F.getDoc(D('suonifile', `${id}-${i}`));
      if (!x.exists()) throw new Error('pezzo mancante');
      p.push(x.data().s);
    }
    return (await fetch(p.join(''))).arrayBuffer();
  });
  // lo schermo segue la mappa scelta dal master (la principale, se non ne ha scelta un'altra)
  const followMap = mid => {
    if (mid === MID && unMW) return;
    MID = mid;
    MM = null;
    MSRC = '';
    if (unMW) unMW();
    unMW = watchMap(F, db, table, mid, (m, sr) => {
      if (MID !== mid) return;
      MM = m;
      MSRC = sr;
      drawMap();
    });
    drawMap();
  };
  followMap(MAIN);
  F.onSnapshot(
    D('mappa', 'd3'),
    d => {
      T3 = d.exists() ? d.data() : null;
      drawMap();
      if (!VISTA) {
        clearTimeout(prepT);
        prepT = setTimeout(() => {
          if (MM && eDorea(MID, MM.nome)) prepara('tavolo', T3);
        }, 6000);
      }
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'mappa'),
    d => {
      MT = d.exists() ? d.data() : null;
      followMap((MT && MT.mid) || MAIN);
      drawMap();
    },
    () => {}
  );
  F.onSnapshot(
    C('codex'),
    q => onCodex(q.docs),
    () => {}
  );
  F.onSnapshot(
    C('tentativi'),
    q => {
      TEN = q.docs.map(d => Object.assign({id: d.id}, d.data())).sort((a, b) => (a.at || 0) - (b.at || 0));
      if (EN && EN.on) drawEn();
    },
    () => {}
  );
  window.__ecoNewSes = () => {
    const n = Math.max(0, ...Object.values(SES).map(x => x.n || 0)) + 1,
      id = `s${Date.now().toString(36)}`,
      o = {n, titolo: `Sessione ${n}`, riassunto: '', dm: '', dt: ymd(new Date()), at: Date.now()};
    SES[id] = Object.assign({id}, o);
    F.setDoc(D('sessioni', id), o).catch(() => {});
    return id;
  };
  if (!VISTA)
    import('./registro.js')
      .then(m => {
        m.start({F, db, table, PG, getKey: () => qk, onKey: cb => kcbs.push(cb), SES, headless: true});
        recUI();
      })
      .catch(e => console.warn('registro', e));
});
