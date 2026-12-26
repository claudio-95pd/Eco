// il campo di battaglia da guardare e da toccare: lo stesso su tablet, telefoni e pagina del master. Disegna diorama.js, le posizioni le tiene posti.js.
// Un dito (o il tasto sinistro) sposta la vista, due la girano e l'avvicinano; una miniatura si trascina, o si tocca e poi si tocca dove va.
import {esc} from './attrezzi.js';
import {BORDI, distanza, metri, area as casArea, presi, daBit} from './campo.js';
import {icon, colOf} from './condizioni.js';
import {gi} from './icone.js';
import {pianta} from './luoghi.js';
import * as Gra from './grafica.js';
const {floor, round, abs, min, max, hypot, atan2, sin, cos, tan, PI} = Math,
  cl = (x, a, b) => max(a, min(b, x));
export const CSS = /* css */ `
.arena {
  position: relative;
  overflow: hidden;
  background: #0b0a0f;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}
.arena canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  outline: none;
}
.arena .sopra {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.arena .velo {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at 50% 45%, #1d1823, #08070b 75%);
  color: #cdbd97;
  font:
    600 18px 'Alegreya SC',
    Georgia,
    serif;
  transition: opacity 0.7s;
  pointer-events: none;
}
.arena .velo.via {
  opacity: 0;
}
.eti {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  flex-direction: column-reverse;
  align-items: center;
  gap: 2px;
  white-space: nowrap;
  transform-origin: 50% 100%;
  transition: opacity 0.25s;
  will-change: transform;
}
.eti b {
  font:
    700 14px/1 'Alegreya Sans',
    sans-serif;
  color: #f7ecd2;
  padding: 3px 8px 4px;
  border-radius: 9px;
  background: rgba(11, 9, 13, 0.74);
  box-shadow:
    0 0 0 1px rgba(227, 199, 122, 0.32),
    0 2px 7px rgba(0, 0, 0, 0.55);
}
.eti.np b {
  color: #ffd6cd;
  box-shadow:
    0 0 0 1px rgba(226, 89, 74, 0.55),
    0 2px 7px rgba(0, 0, 0, 0.55);
}
.eti.al b {
  color: #cdf3d8;
  box-shadow:
    0 0 0 1px rgba(111, 191, 138, 0.5),
    0 2px 7px rgba(0, 0, 0, 0.55);
}
.eti.tur b {
  color: #241803;
  background: linear-gradient(#f9e3a4, #d9a94d);
  box-shadow: 0 0 18px rgba(255, 205, 110, 0.75);
}
.eti.np.tur b {
  color: #fff;
  background: linear-gradient(#d95745, #8f2519);
  box-shadow: 0 0 18px rgba(240, 90, 70, 0.7);
}
.eti.ko {
  opacity: 0.5;
}
.eti.ko b {
  text-decoration: line-through;
}
.eti.nas b {
  opacity: 0.72;
  outline: 1px dashed rgba(255, 214, 205, 0.65);
  outline-offset: 1px;
}
.eti span {
  display: flex;
  gap: 2px;
}
.eti span i {
  display: flex;
  width: 19px;
  height: 19px;
  border-radius: 50%;
  align-items: center;
  justify-content: center;
  background: rgba(9, 8, 11, 0.82);
  color: var(--k);
  box-shadow: 0 0 0 1px var(--k);
}
.eti span svg {
  width: 13px;
  height: 13px;
}
.vola {
  position: absolute;
  left: 0;
  top: 0;
  font:
    700 38px/1 'Alegreya SC',
    Georgia,
    serif;
  color: #ff8d78;
  text-shadow:
    0 2px 3px #000,
    0 0 12px rgba(0, 0, 0, 0.9),
    0 0 22px currentColor;
  will-change: transform;
}
.vola.su {
  color: #9bf0a8;
}
.vola.cr {
  font-size: 54px;
  color: #ffd876;
}
.vola.no {
  font-size: 23px;
  color: #d9d2c4;
}
.acmd {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 7px;
  z-index: 3;
}
.acmd button {
  width: 46px;
  height: 46px;
  padding: 0;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px round;
  background: none;
  color: #e9d9ae;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
.acmd button svg {
  width: 23px;
  height: 23px;
}
.acmd button:active {
  filter: brightness(1.35);
}
.acmd button:focus-visible {
  outline: 2px solid #e3c77a;
}
.acmd button[aria-pressed='true'] {
  border-image-source: url(arte/dorea-acceso.webp);
  color: #231806;
}
.agr {
  position: absolute;
  right: 66px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 5;
  width: min(290px, calc(100% - 84px));
  padding: 14px 15px 13px;
  border-radius: 12px;
  background: rgba(14, 12, 17, 0.95);
  border: 1px solid rgba(227, 199, 122, 0.42);
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.6);
  color: #efe5d1;
  font:
    500 15px/1.35 'Alegreya Sans',
    sans-serif;
}
.agr[hidden] {
  display: none;
}
.agr b {
  display: block;
  font-size: 17px;
  margin-bottom: 9px;
}
.agr button {
  display: block;
  width: 100%;
  text-align: left;
  font:
    600 16px/1.25 'Alegreya Sans',
    sans-serif;
  color: #efe5d1;
  padding: 10px 12px;
  margin-top: 7px;
  border-radius: 8px;
  border: 1px solid rgba(227, 199, 122, 0.28);
  background: rgba(227, 199, 122, 0.07);
  cursor: pointer;
}
.agr button small {
  display: block;
  font-weight: 500;
  font-size: 14px;
  color: #b9ad97;
  margin-top: 1px;
}
.agr button[aria-pressed='true'] {
  background: rgba(227, 199, 122, 0.24);
  border-color: #f0d088;
}
.agr button:focus-visible {
  outline: 2px solid #e3c77a;
}
.agr p {
  margin: 11px 0 0;
  font-size: 14px;
  color: #b9ad97;
}
.agr p.av {
  color: #ffb09f;
}
.abar {
  position: absolute;
  left: 50%;
  bottom: 12px;
  transform: translateX(-50%);
  z-index: 4;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: max-content;
  max-width: calc(100% - 20px);
  padding: 10px 13px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/15px round;
  color: #efe5d1;
  font:
    500 16px/1.25 'Alegreya Sans',
    sans-serif;
  filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.6));
}
.abar[hidden] {
  display: none;
}
.abar .tx {
  flex: 1 1 150px;
  min-width: 0;
  padding: 0 4px;
}
.abar .tx b {
  display: block;
  font-weight: 700;
  font-size: 17px;
}
.abar .tx small {
  display: block;
  color: #b9ad97;
  font-size: 14px;
}
.abar .tx .av {
  color: #ffb09f;
}
.abar button {
  font:
    700 15.5px/1.1 'Alegreya Sans',
    sans-serif;
  padding: 11px 15px;
  min-height: 44px;
  border: 1px solid rgba(227, 199, 122, 0.34);
  border-radius: 7px;
  background: rgba(227, 199, 122, 0.08);
  color: #f0e2bd;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 7px;
}
.abar button svg {
  width: 19px;
  height: 19px;
  flex: none;
}
.abar button.go {
  color: #231806;
  background: linear-gradient(#f6dc97, #cf9b41);
  border-color: #f0d088;
}
.abar button[aria-pressed='true'] {
  background: rgba(227, 199, 122, 0.36);
  border-color: #f0d088;
}
.abar button:focus-visible {
  outline: 2px solid #fff3cf;
  outline-offset: 1px;
}
.abar button:disabled {
  opacity: 0.42;
}
.abar .riga {
  flex-basis: 100%;
  display: flex;
  gap: 7px;
  flex-wrap: wrap;
  justify-content: center;
}
.abar .num {
  display: flex;
  align-items: center;
  gap: 4px;
}
.abar .num button {
  padding: 8px 13px;
  font-size: 19px;
}
.abar .num span {
  min-width: 62px;
  text-align: center;
  font-weight: 700;
}
@media (prefers-reduced-motion: reduce) {
  .arena .velo,
  .eti {
    transition: none;
  }
}
`;
const ST_V = {ok: 1, fer: 0.72, mal: 0.42, str: 0.18, ko: 0},
  SV =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
  ICO = {
    centro: `${SV}<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><circle cx="12" cy="12" r="2.4"/></svg>`,
    alto: `${SV}<path d="M3 16l9-4 9 4-9 4z"/><path d="M12 9V2M9 5l3-3 3 3" /></svg>`,
    gira: `${SV}<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 3v5h-5"/></svg>`,
    graf: `${SV}<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/></svg>`,
    segui: `${SV}<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/></svg>`
  };
const ini = n => {
  const w = String(n || '?')
    .trim()
    .split(/\s+/);
  return (w[0][0] + (w[1] ? (/^\d+$/.test(w[1]) ? w[1] : w[1][0]) : '')).toUpperCase().slice(0, 3);
};
// lo stesso contratto del diorama, in pianta: per i dispositivi senza WebGL 2
function piatto(tela, O) {
  let C = null,
    P = [],
    zz = [],
    cas = null,
    neb = null,
    px = 10,
    ox = 0,
    oy = 0;
  const g = tela.getContext('2d'),
    fo = document.createElement('canvas');
  let raf = 0,
    im = null;
  const giu = () => {
      raf = 0;
      const r = min(2, devicePixelRatio || 1);
      tela.width = tela.clientWidth * r;
      tela.height = tela.clientHeight * r;
      g.setTransform(r, 0, 0, r, 0, 0);
      g.fillStyle = '#0b0a0f';
      g.fillRect(0, 0, tela.clientWidth, tela.clientHeight);
      if (!C) return;
      px = min(tela.clientWidth / C.w, tela.clientHeight / C.h);
      ox = (tela.clientWidth - C.w * px) / 2;
      oy = (tela.clientHeight - C.h * px) / 2;
      g.drawImage(fo, ox, oy, C.w * px, C.h * px);
      if (cas)
        for (let y = 0; y < C.h; y++)
          for (let x = 0; x < C.w; x++) {
            const v = cas(x, y);
            if (v) {
              g.fillStyle = v[2] ? 'rgba(255,70,50,.45)' : v[1] ? 'rgba(255,235,170,.7)' : 'rgba(240,200,110,.32)';
              g.fillRect(ox + x * px + 1, oy + y * px + 1, px - 2, px - 2);
            }
          }
      if (neb)
        for (let y = 0; y < C.h; y++)
          for (let x = 0; x < C.w; x++)
            if (!neb[y * C.w + x]) {
              g.fillStyle = '#17141d';
              g.fillRect(ox + x * px, oy + y * px, px + 0.5, px + 0.5);
            }
      zz.forEach(z => {
        g.fillStyle = 'rgba(255,130,60,.4)';
        casArea(C, z).forEach(([x, y]) => g.fillRect(ox + x * px, oy + y * px, px, px));
      });
      P.forEach(p => {
        const s = p.s || 1,
          x = ox + (p.x + s / 2) * px,
          y = oy + (p.y + s / 2) * px;
        g.globalAlpha = p.ko ? 0.4 : 1;
        g.beginPath();
        g.arc(x, y, px * s * 0.44, 0, 7);
        g.fillStyle = p.col || '#c4473a';
        g.fill();
        g.lineWidth = p.turno ? 3 : 1.5;
        g.strokeStyle = p.turno ? '#ffe9a8' : '#000';
        g.stroke();
        g.fillStyle = '#fff';
        g.font = `700 ${px * s * 0.5}px sans-serif`;
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(p.sigla || '?', x, y);
        g.globalAlpha = 1;
      });
    },
    su = () => {
      if (!raf) raf = requestAnimationFrame(giu);
    };
  const no = () => {};
  addEventListener('resize', su);
  return {
    piano: 1,
    campo(c) {
      C = c;
      pianta(c, fo, 22);
      if (im) fo.getContext('2d').drawImage(im, 0, 0, fo.width, fo.height);
      su();
    },
    sfondo(i) {
      im = i;
      if (C) this.campo(C);
    },
    pedine(l) {
      P = l;
      su();
    },
    caselle(m) {
      cas = m;
      su();
    },
    zone(l) {
      zz = l || [];
      su();
    },
    sguardo(o) {
      if (!o.neb || !C) {
        neb = null;
        su();
        return;
      }
      neb = C.visti(o.occhi, o.luci);
      if (o.noti)
        o.noti.forEach((v, i) => {
          if (v) neb[i] = 1;
        });
      su();
    },
    tocca(x, y) {
      if (!C) return null;
      const r = tela.getBoundingClientRect(),
        X = (x - r.left - ox) / px,
        Y = (y - r.top - oy) / px,
        a = floor(X),
        b = floor(Y),
        p = P.find(q => a >= q.x && b >= q.y && a < q.x + (q.s || 1) && b < q.y + (q.s || 1));
      return {x: X, y: Y, c: C.dentro(a, b) ? [a, b] : null, p: p ? p.id : null};
    },
    colpo: () => Promise.resolve(),
    scoppio: no,
    cura: no,
    cade: no,
    numero: no,
    segna: no,
    guarda: no,
    riquadra: su,
    adatta: () => ({x: 0, z: 0, d: 20}),
    margini: no,
    camera: () => ({d: 20, y: 0, p: 1, x: 0, z: 0, tx: 0, tz: 0, td: 20, ty: 0, tp: 1}),
    limiti: no,
    sveglia: su,
    misura: su,
    anima: no,
    griglia: no,
    macchie: () => [],
    foto: () => '',
    proietta: () => null,
    quota: () => 0,
    pos: () => null,
    libera() {
      removeEventListener('resize', su);
    }
  };
}

// O: {box,ruolo:'master'|'tavolo'|'pg',me,PG,dati:posti(…),scontro:()=>stato,schede:()=>pg,volto:nome→immagine,suono:k=>…,margini,qualita}
// un'immagine grande sta in più documenti: il primo dice quanti sono
export async function aPezzi(leggi, k) {
  const d = await leggi(0);
  if (!d.exists()) return '';
  const o = d.data();
  if (k && o.id && o.id !== k) return '';
  if (!(o.n > 1)) return o.img || '';
  const L = await Promise.all([...Array(o.n - 1)].map((_, i) => leggi(i + 1)));
  return L.every(q => q.exists() && (!k || !q.data().id || q.data().id === k)) ? o.img + L.map(q => q.data().img).join('') : '';
}
export async function arena(O) {
  const {box, PG, dati, ruolo} = O;
  if (!document.getElementById('arcss')) {
    const s = document.createElement('style');
    s.id = 'arcss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  box.classList.add('arena');
  box.innerHTML =
    '<canvas tabindex="0" aria-label="Il campo di battaglia"></canvas><div class="sopra" aria-hidden="true"></div><div class="velo">Si prepara il campo…</div><div class="acmd"></div><div class="agr" hidden></div><div class="abar" hidden></div>';
  const tela = box.querySelector('canvas'),
    sopra = box.querySelector('.sopra'),
    velo = box.querySelector('.velo'),
    cmd = box.querySelector('.acmd'),
    bar = box.querySelector('.abar'),
    me = O.me ? `pg:${O.me}` : '';
  const A = {};
  let D3 = null,
    sel = null,
    via = null,
    strade = null,
    scel = null,
    inAl = false,
    mano = 0,
    modo = O.modo || '',
    zona = null,
    vista = null,
    ora = '',
    segue = true;
  const suono = (k, x) => {
      if (O.suono) O.suono(k, x);
    },
    stato = () => (O.scontro && O.scontro()) || null,
    pgOf = id => PG.find(p => p.id === id);
  // il motore giusto per questo dispositivo: se si scopre che non ce la fa si rifà più leggero, senza chiudere niente
  let tipo = Gra.motore(O.qualita),
    rifa = 0,
    cadute = 0;
  const nasce = async t => {
    const m = window.__no3d ? null : await import('./diorama.js');
    return (
      m &&
      (await m.diorama(t, {
        sopra,
        qualita: tipo,
        grafica: O.fps ? 'fluida' : Gra.modo(),
        grado: Gra.grado(tipo),
        gradoNuovo: i => {
          if (!O.fps && Gra.modo() === 'auto') Gra.impara(tipo, i);
        },
        fps: O.fps,
        arrivo: () => {},
        lento:
          tipo === 'bassa' || O.fps
            ? null
            : () => {
                Gra.fatica();
                rifai();
              },
        passo: c => {
          const C = dati.campo();
          if (C && c) {
            const x = floor(c[0]),
              y = floor(c[1]);
            suono('passo', C.meteo === 'neve' && !C.coperta(x, y) ? 'n' : C.P[y * C.w + x]);
          }
        }, // il dispositivo ha staccato la grafica (memoria, schermo spento): si riprende da sola appena si torna a guardare
        perso: () => {
          if (rifa || A.finito) return;
          velo.classList.remove('via');
          if (++cadute > 4) {
            velo.textContent = 'La grafica si è fermata: riapri il campo.';
            return;
          }
          velo.textContent = 'Un attimo…';
          if (cadute > 1 && tipo === 'alta') Gra.fatica();
          const su = () => {
            if (document.hidden) {
              document.addEventListener('visibilitychange', su, {once: true});
              return;
            }
            setTimeout(() => rifai(true), 500);
          };
          su();
        }
      }))
    );
  };
  try {
    D3 = await nasce(tela);
  } catch (e) {
    console.warn('campo', e);
  }
  if (!D3) {
    const t = tela.cloneNode();
    tela.replaceWith(t);
    D3 = piatto(t, O);
    A.piatto = true;
  }
  const TE = () => box.querySelector('canvas');
  async function rifai(forza) {
    const q = Gra.motore(O.qualita);
    if (rifa || A.piatto || A.finito) return;
    if (q === tipo && !forza) {
      D3.grafica(Gra.modo());
      return;
    }
    rifa = 1;
    velo.textContent = 'Un attimo: cambio la grafica…';
    velo.classList.remove('via');
    tipo = q;
    const K = Object.assign({}, D3.camera()),
      t = TE().cloneNode();
    D3.libera();
    TE().replaceWith(t);
    let n = null;
    try {
      n = await nasce(t);
    } catch (e) {
      console.warn('campo', e);
    }
    if (A.finito) {
      if (n) n.libera();
      return;
    }
    rifa = 0;
    if (!n) {
      const u = t.cloneNode();
      t.replaceWith(u);
      n = piatto(u, O);
      A.piatto = true;
    }
    D3 = n;
    tasti(TE());
    sfK = '';
    caricato = '';
    presto = true;
    aggiorna('nuovo');
    presto = false;
    if (A.fermo) D3.anima(false);
    D3.guarda({x: K.tx, y: K.tz, d: K.td, giro: K.ty, incl: K.tp, subito: true});
  }

  /* ---- chi c'è sul campo, com'è messo, che cosa gli si può leggere */
  const condiz = e => {
    const o = [],
      cd = e.cd || [];
    if (e.id.startsWith('pg:')) {
      const p = O.schede()[e.id.slice(3)],
        s = (p && p.sum) || {};
      (s.cond || []).forEach(c => o.push(c));
      if (s.conc) o.push('Concentrazione');
      cd.forEach(x => {
        if (!o.includes(x.c)) o.push(x.c);
      });
    } else cd.forEach(x => o.push(x.c));
    return o.slice(0, 4);
  };
  function lista() {
    const s = stato(),
      ord = (s && s.order) || [],
      C = dati.campo(),
      t = s && s.on && ord[s.turn],
      L = [];
    if (!C) return L;
    PG.forEach(p => {
      if ((dati.doc().fuori || []).includes(p.id)) return;
      const id = `pg:${p.id}`,
        q = dati.dove(id),
        d = O.schede()[p.id],
        u = d && d.sum,
        e = ord.find(x => x.id === id) || {id};
      L.push({
        id,
        x: q.x,
        y: q.y,
        s: 1,
        lato: 'pg',
        col: p.accent,
        img: O.ritratto ? O.ritratto(p.id) : `ritratti/${p.id}.webp`,
        sigla: ini(p.short),
        nome: p.short,
        vita: u ? max(0, u.hp) / max(1, u.hpM) : 1,
        fuoco: [0.47, 0.225, 1.55],
        ko: !!(u && u.hp <= 0),
        turno: !!(t && t.id === id),
        cd: condiz(e)
      });
    });
    (O.nemici ? O.nemici() : dati.nemici()).forEach(n => {
      const e = ord.find(x => x.id === n[0]),
        al = n[0].startsWith('al:'),
        nm = e ? e.n : n[4] || '?';
      L.push({
        id: n[0],
        x: n[1],
        y: n[2],
        s: n[3] || 1,
        lato: al ? 'al' : 'np',
        col: al ? '#2f7d4d' : '#a92c20',
        img: O.volto ? O.volto(nm) : '',
        sigla: ini(nm),
        nome: nm,
        vita: n[6] != null ? n[6] : e && e.st ? ST_V[e.st] : 1,
        ko: !!(e && e.st === 'ko'),
        turno: !!(t && t.id === n[0]),
        cd: e ? condiz(e) : [],
        nas: n[5] || 0
      });
    });
    return L.map(p =>
      Object.assign(p, {
        sel: sel === p.id,
        eti: O.nomi === false && !p.turno && sel !== p.id ? '' : esc(p.nome),
        ico: p.cd.length ? '<span>' + p.cd.map(c => `<i style="--k:${colOf(c)}">${icon(c, 13)}</i>`).join('') + '</span>' : ''
      })
    );
  }
  // i margini arrivano in punti dello schermo, alla camera servono in proporzione
  const quote = () => {
    const m = O.margini ? O.margini() : [0, 0, 0, 0],
      e = TE(),
      w = max(1, e.clientWidth),
      h = max(1, e.clientHeight);
    return [min(0.4, m[0] / h), min(0.3, m[1] / w), min(0.4, m[2] / h), min(0.3, m[3] / w)];
  };
  let LS = [];
  const occhi = () =>
      LS.filter(p => p.lato !== 'np' && !(p.lato === 'al' && p.ko)).map(p => {
        const d = p.lato === 'pg' && O.schede()[p.id.slice(3)],
          s = d && d.sum;
        return {x: p.x, y: p.y, s: s && s.dv ? s.dv / 1.5 : 1.5};
      }),
    lumi = () =>
      PG.filter(p => !(dati.doc().fuori || []).includes(p.id) && dati.luce(p.id)).map(p => {
        const q = dati.dove(`pg:${p.id}`);
        return {x: q.x + 0.5, y: q.y + 0.5, r: 4, c: [1, 0.66, 0.34]};
      });
  let eraS = '',
    NOTI = null;
  function sguardo(subito) {
    const C = dati.campo(),
      o = dati.doc();
    if (!C) return;
    if (ruolo === 'master' && D3.schiarisci) D3.schiarisci(!vista);
    const neb = !!o.neb && !(ruolo === 'master' && !vista),
      oc = occhi(),
      lu = lumi(),
      k = JSON.stringify([neb, oc, lu, C.ver, C.ora, NOTI && NOTI.k, o.id]);
    if (k === eraS && !subito) return;
    eraS = k;
    D3.sguardo({neb, occhi: oc, luci: lu, noti: NOTI && NOTI.id === o.id ? NOTI.v : null, subito, azzera: subito});
  }
  // chi si muove resta nell'inquadratura: se la sua miniatura finisce sul bordo la vista le va dietro
  let dv = '';
  function pedine() {
    LS = lista();
    D3.pedine(LS);
    const t = dati.diTurno(),
      id = ruolo === 'pg' ? me : t && t.id,
      p = id && LS.find(q => q.id === id),
      k = p ? id + p.x + ',' + p.y : '';
    if (k === dv) return;
    const era = dv;
    dv = k;
    if (!p || !era.startsWith(id) || !segue || (ruolo === 'pg' && t && t.id !== me && Date.now() - mano < 15000)) return;
    const e = TE(),
      q = D3.proietta(p.x + p.s / 2, D3.quota(p.x + p.s / 2, p.y + p.s / 2), p.y + p.s / 2),
      m = quote();
    if (
      q &&
      (q[0] < e.clientWidth * (m[3] + 0.12) ||
        q[0] > e.clientWidth * (0.86 - m[1]) ||
        q[1] < e.clientHeight * (m[0] + 0.14) ||
        q[1] > e.clientHeight * (0.9 - m[2]))
    )
      D3.guarda({x: p.x + p.s / 2, y: p.y + p.s / 2});
  }
  /* ---- dove si può andare */
  const muovibile = id => (ruolo === 'master' ? !!id : id && (ruolo === 'pg' ? id === me : id.startsWith('pg:')) && dati.puo(id));
  function segnaCaselle() {
    const C = dati.campo();
    if (!C || !strade || !sel) {
      D3.caselle(null);
      return;
    }
    const V = new Set((via || []).slice(1).map(([x, y]) => y * C.w + x)),
      fug = via ? dati.fughe(sel, via, O.nemici && O.nemici()) : [],
      P = new Set(
        fug.flatMap(f => {
          const e = LS.find(p => p.id === f.id);
          return e ? [e.y * C.w + e.x] : [];
        })
      ),
      base = strade.base == null ? 999 : strade.base,
      F = strade.fine;
    D3.caselle(
      (x, y) => {
        const i = y * C.w + x,
          c = strade.C[i],
          r = c <= strade.mx && c > 0 && !F(x, y) && !(ruolo === 'master' && (strade.base == null || c > base));
        return r || V.has(i) || P.has(i)
          ? [r ? (c > base ? 230 : 120) : 0, V.has(i) ? 255 : 0, P.has(i) ? 255 : 0, scel && scel[0] === x && scel[1] === y ? 255 : 0]
          : null;
      },
      (LS.find(p => p.id === sel) || {}).lato === 'np' ? '#ff8a70' : '#f2cf7e'
    );
  }
  function scegli(id) {
    sel = id;
    via = null;
    scel = null;
    strade = null;
    const C = dati.campo();
    if (id && C && muovibile(id)) {
      const pg = id.startsWith('pg:'),
        lib = ruolo === 'master' || dati.libero(),
        q = pg ? dati.passi(id) : null,
        mx = lib ? (ruolo === 'master' ? null : 60) : q.resta,
        oc = dati.occupa(id, O.nemici && O.nemici());
      strade = dati.strade(id, mx, O.nemici && O.nemici());
      if (strade) {
        strade.fine = (x, y) => oc(x, y) !== 0;
        strade.base =
          ruolo === 'master' ? (O.velocita && stato() && stato().on ? O.velocita(id) : null) : lib ? null : max(0, q.base - q.usati);
      }
    }
    pedine();
    segnaCaselle();
    barra();
  }
  function verso(x, y) {
    const C = dati.campo();
    if (!strade || !C) return null;
    if (!(strade.C[y * C.w + x] <= strade.mx) || strade.fine(x, y)) return null;
    return C.via(strade, x, y);
  }
  // il master trascina dove vuole: oltre un muro, una porta chiusa, un dislivello (chi vola, chi si teletrasporta, un boss che entra in scena)
  function salto(x, y) {
    const C = dati.campo(),
      p = sel && dati.dove(sel);
    if (ruolo !== 'master' || !C || !p || (p.x === x && p.y === y)) return null;
    const oc = dati.occupa(sel, O.nemici && O.nemici());
    for (let b = 0; b < p.s; b++)
      for (let a = 0; a < p.s; a++)
        if (!C.dentro(x + a, y + b) || C.piena(x + a, y + b) || C.B[(y + b) * C.w + x + a] || oc(x + a, y + b)) return null;
    return [
      [p.x, p.y],
      [x, y]
    ];
  }
  async function vai() {
    if (!via || !sel || via.length < 2) return;
    const [x, y] = via[via.length - 1],
      C = dati.campo(),
      c = strade ? strade.C[y * C.w + x] : 0,
      id = sel,
      V = via;
    via = null;
    scel = null;
    if (O.mossa && O.mossa(id, x, y, c, V) === false) return;
    if (id.startsWith('pg:')) dati.muovi(id.slice(3), x, y, dati.libero() ? 0 : c, ruolo === 'master' && !dati.libero() ? {u: 0} : null);
    suono('mossa');
    if (ruolo === 'pg' || ruolo === 'tavolo') scegli(dati.puo(id) ? id : null);
    else scegli(null);
  }
  /* ---- la barra in basso */
  let extra = null;
  function barra() {
    let h = '';
    const C = dati.campo();
    if (!C) {
      bar.hidden = true;
      return;
    }
    const mm = c => metri(c);
    if (modo === 'mira' && O.mira)
      h = `<div class="tx"><b>${esc(O.mira.testo())}</b><small>tocca chi li prende</small></div><button data-b="nomira">Lascia stare</button>`;
    else if (modo === 'area') h = areaH();
    else if (via && scel && strade) {
      const c = strade.C[scel[1] * C.w + scel[0]],
        f = dati.fughe(sel, via, O.nemici && O.nemici()),
        q = sel.startsWith('pg:') && dati.passi(sel);
      h =
        `<div class="tx"><b>${mm(c)}` +
        (q && !dati.libero() ? ` <span style="font-weight:400">di ${mm(q.resta)}</span>` : '') +
        '</b>' +
        (f.length
          ? '<small class="av">Lasci la portata di ' + esc(f.map(x => x.n).join(' e ')) + ': può colpirti</small>'
          : '<small>' + (strade.base != null && c > strade.base ? 'con lo Scatto' : '') + '</small>') +
        `</div><button class="go" data-b="vai">${gi('passi')}Muovi</button><button data-b="no">Annulla</button>`;
    } else if (sel && muovibile(sel) && sel.startsWith('pg:') && ruolo !== 'master') {
      const q = dati.passi(sel),
        p = pgOf(sel.slice(3)),
        lib = dati.libero(),
        tor = dati.puoTornare(sel.slice(3)),
        pd = portaDi(sel),
        pk = pd && C.bordo(...pd);
      h =
        '<div class="tx"><b>' +
        (ruolo === 'pg' ? (lib ? 'Muoviti' : `Restano ${mm(q.resta)}`) : esc(p.short) + (lib ? '' : ` · restano ${mm(q.resta)}`)) +
        '</b><small>' +
        (lib
          ? 'tocca dove andare'
          : q.resta
            ? 'tocca una casella illuminata'
            : q.scatto
              ? 'movimento finito'
              : 'movimento finito: serve lo Scatto') +
        '</small></div>' +
        (lib
          ? ''
          : `<button data-b="scatto" aria-pressed="${q.scatto}"` +
            (q.scatto && q.usati > q.base ? ' disabled' : '') +
            `>${gi('corsa')}Scatto</button>`) +
        (pd ? `<button data-b="apri">${gi('porta')}` + (pk === 'A' ? 'Chiudi' : 'Apri') + '</button>' : '') +
        (tor ? '<button data-b="torna">Torna indietro</button>' : '') +
        (ruolo === 'pg' ? `<button data-b="area">${gi('area')}Area</button>` : '') +
        (C.ora !== 'giorno' && C.ora !== 'tramonto'
          ? `<button data-b="luce" aria-pressed="${dati.luce(sel.slice(3))}">${gi('torcia')}Luce</button>`
          : '') +
        (ruolo === 'tavolo' ? '<button data-b="chiudi">Fatto</button>' : '') +
        (ruolo === 'pg' && !lib ? '<button data-b="fine">Fine del turno</button>' : '');
    } else if (ruolo === 'pg')
      h =
        '<div class="tx"><b>' +
        (sel && sel !== me ? esc((LS.find(p => p.id === sel) || {}).nome || '') + ` · ${dati.metriFra(me, sel)}` : 'Non è il tuo turno') +
        '</b><small>' +
        (sel && sel !== me ? dettagli(sel) : 'guarda pure: muovi il campo con un dito') +
        `</small></div><button data-b="area">${gi('area')}Area</button>`;
    else if (ruolo === 'master' && O.barra)
      h =
        O.barra(
          sel,
          LS.find(q => q.id === sel)
        ) || '';
    else if (sel && ruolo === 'tavolo') {
      const p = LS.find(q => q.id === sel);
      if (p) h = `<div class="tx"><b>${esc(p.nome)}</b><small>${dettagli(sel)}</small></div><button data-b="chiudi">Chiudi</button>`;
    }
    if (porta) {
      const k = C.bordo(porta[0], porta[1], porta[2]);
      h =
        '<div class="tx"><b>' +
        (k === 'A' ? 'Porta aperta' : 'Porta') +
        `</b></div><button class="go" data-b="porta">${gi('porta')}` +
        (k === 'A' ? 'Chiudila' : 'Aprila') +
        '</button><button data-b="noporta">Lascia stare</button>';
    }
    if (extra) h = extra(h) || h;
    if (bar.__h !== h) {
      bar.__h = h;
      bar.innerHTML = h;
      bar.hidden = !h;
      box.style.setProperty('--abh', (h ? bar.offsetHeight : 0) + 'px');
      if (O.barraAlta) O.barraAlta();
    }
  }
  const dettagli = id => {
    const p = LS.find(q => q.id === id);
    if (!p) return '';
    const c = dati.campo(),
      q = me && dati.dove(me),
      k = q && id !== me ? c.copertura(q, p) : 0,
      st = p.lato === 'pg' ? '' : {1: 'Illeso', 0.72: 'Ferito', 0.42: 'Malconcio', 0.18: 'Allo stremo', 0: 'Sconfitto'}[p.vita] || '';
    const t = dati.diTurno(),
      da = !me && t && t.id !== id && LS.find(q => q.id === t.id);
    return (
      [
        st,
        p.cd.join(', '),
        da ? `a ${dati.metriFra(da, p)} da ${da.nome}` : '',
        k === 1 ? 'mezza copertura (+2 alla CA)' : k === 2 ? 'coperto per tre quarti (+5 alla CA)' : k === 3 ? 'non lo vedi' : ''
      ]
        .filter(Boolean)
        .map(esc)
        .join(' · ') || '&nbsp;'
    );
  };
  /* ---- le aree degli incantesimi */
  const FORME = [
    ['sfera', 'Sfera'],
    ['cono', 'Cono'],
    ['linea', 'Linea'],
    ['cubo', 'Cubo']
  ];
  let zT = 0;
  function areaH() {
    const z = zona,
      p = presi(
        dati.campo(),
        z,
        LS.filter(q => !q.ko)
      );
    return (
      '<div class="tx"><b>' +
      (z.nome ? esc(z.nome) : 'Un’area') +
      '</b><small>' +
      (p.length ? 'Dentro: ' + esc(p.map(q => q.nome).join(', ')) : 'dentro non c’è nessuno') +
      `</small></div><div class="num"><button data-b="meno" aria-label="Più piccola">−</button><span>${metri(z.r)}</span><button data-b="piu" aria-label="Più grande">+</button></div><div class="riga">` +
      FORME.map(([k, n]) => `<button data-b="forma" data-k="${k}" aria-pressed="${z.t === k}">${n}</button>`).join('') +
      '<button class="go" data-b="scatena">' +
      (O.scatena ? 'Scatena' : 'Mostra') +
      '</button><button data-b="noarea">Togli</button></div>'
    );
  }
  function apriArea(q) {
    const p = dati.dove(me || sel || '');
    modo = 'area';
    zona = Object.assign(
      {t: 'sfera', x: p ? p.x + 0.5 : 5, y: p ? p.y + 0.5 : 5, r: 4, d: -PI / 2, tinta: 'forza', mio: 1},
      zona && zona.mio ? {r: zona.r, t: zona.t} : {},
      q || {}
    );
    if ((zona.t === 'cono' || zona.t === 'linea') && p) {
      zona.x = p.x + (p.s || 1) / 2;
      zona.y = p.y + (p.s || 1) / 2;
    }
    mostraZona();
    barra();
  }
  function mostraZona() {
    D3.zone(zoneTutte());
    if (O.area) {
      clearTimeout(zT);
      zT = setTimeout(() => {
        if (zona) O.area(Object.assign({}, zona));
      }, 220);
    }
  }
  let altre = [];
  const zoneTutte = () => (zona ? [zona] : []).concat(altre);
  function chiudiArea() {
    if (O.areaChiusa) O.areaChiusa();
    modo = '';
    zona = null;
    D3.zone(zoneTutte());
    if (O.area) {
      clearTimeout(zT);
      O.area(null);
    }
    scegli(muovibile(me) ? me : null);
  }
  /* ---- i tasti della vista e della barra */
  cmd.innerHTML =
    `<button type="button" data-v="centro" title="Tutto il campo" aria-label="Tutto il campo">${ICO.centro}</button><button type="button" data-v="alto" title="Dall’alto o inclinata" aria-label="Dall’alto o inclinata" aria-pressed="false">${ICO.alto}</button><button type="button" data-v="gira" title="Gira il campo" aria-label="Gira il campo">${ICO.gira}</button>` +
    (ruolo !== 'tavolo'
      ? ''
      : `<button type="button" data-v="segui" title="Segui chi agisce" aria-label="Segui chi agisce" aria-pressed="true">${ICO.segui}</button>`) +
    (A.piatto || O.fps
      ? ''
      : `<button type="button" data-v="graf" title="Grafica" aria-label="Grafica" aria-expanded="false">${ICO.graf}</button>`);
  // la grafica di questo schermo: di solito fa da sola, ma chi vuole può scegliere
  const gra = box.querySelector('.agr');
  function disGra() {
    const s = D3.grafica && D3.grafica();
    if (!s) return;
    const m = Gra.modo(),
      n = Math.round((s.nitido / min(window.devicePixelRatio || 1, 1.75)) * 100);
    gra.innerHTML =
      '<b>Grafica di questo schermo</b>' +
      Gra.MODI.map(([k, t, d]) => `<button type="button" data-gra="${k}" aria-pressed="${k === m}">${t}<small>${d}</small></button>`).join(
        ''
      ) +
      (s.finta
        ? `<p class="av">Il browser sta disegnando senza la scheda grafica, per questo va piano. Per farlo correre, ${Gra.COME_ACCENDERLA}.</p>`
        : '<p>Adesso: ' +
          (s.leggera ? 'grafica leggera' : s.grado === 0 ? 'tutto al massimo' : s.grado === 1 ? 'dettagli pieni' : 'dettagli ridotti') +
          `, nitidezza ${min(100, n)}%.</p>`);
  }
  function apriGra(si) {
    gra.hidden = !si;
    const b = cmd.querySelector('[data-v=graf]');
    if (b) b.setAttribute('aria-expanded', !!si);
    if (si) disGra();
  }
  gra.addEventListener('click', e => {
    const b = e.target.closest('[data-gra]');
    if (!b) return;
    Gra.scegliModo(b.dataset.gra);
    rifai();
    apriGra(false);
    avviso(
      b.dataset.gra === 'auto'
        ? 'La grafica si adatta da sola.'
        : b.dataset.gra === 'bella'
          ? 'Grafica al massimo.'
          : 'Grafica più leggera.'
    );
  });
  function centra() {
    mano = 0;
    const K = D3.camera(),
      p = inAl ? 1.5 : O.incl || 0.98,
      n = noto(),
      a = n ? D3.adatta(K.ty, p, n, 1.12) : D3.adatta(K.ty, p);
    D3.guarda({x: a.x, y: a.z, d: n ? max(12, a.d) : a.d, incl: p});
  }
  // con la nebbia: le caselle già viste e il gruppo, non tutta la mappa
  function noto() {
    const o = dati.doc(),
      C = dati.campo();
    if (!o || !C || !o.neb || (ruolo === 'master' && !vista) || !LS.length) return null;
    let a = 1e9,
      b = 1e9,
      c = -1,
      d = -1;
    const u = (x, y, m) => {
      a = min(a, x - m);
      b = min(b, y - m);
      c = max(c, x + 1 + m);
      d = max(d, y + 1 + m);
    };
    LS.forEach(p => u(p.x, p.y, 3));
    if (NOTI && NOTI.id === o.id)
      NOTI.v.forEach((v, i) => {
        if (v) u(i % C.w, floor(i / C.w), 0);
      });
    a = max(0, a);
    b = max(0, b);
    c = min(C.w, c);
    d = min(C.h, d);
    return (c - a) * (d - b) > C.w * C.h * 0.8
      ? null
      : [
          [a, 0, b],
          [c, 0, b],
          [a, 0, d],
          [c, 0, d],
          [a, 0.9, b],
          [c, 0.9, b]
        ];
  }
  // inquadra qualcuno e chi gli sta intorno
  function inquadra(id, pochi) {
    const p = LS.find(q => q.id === id);
    if (!p) return;
    const K = D3.camera(),
      V = LS.filter(q => q === p || (!q.ko && distanza(q, p) <= (pochi || (ruolo === 'pg' ? 5 : 7)))),
      C = dati.campo(),
      in_ = inAl ? 1.5 : O.incl || 0.92,
      P = V.flatMap(q => {
        const s = q.s || 1,
          t = 1.75 * s,
          a = max(0, q.x - 1.4),
          b = min(C.w, q.x + s + 1.4),
          c = max(0, q.y - 1.4),
          d = min(C.h, q.y + s + 1.4);
        return [
          [a, 0, c],
          [b, 0, c],
          [a, 0, d],
          [b, 0, d],
          [q.x, t, q.y + s / 2],
          [q.x + s, t, q.y + s / 2]
        ];
      }),
      a = D3.adatta(K.ty, in_, P, 1.25),
      t = D3.adatta(K.ty, in_);
    D3.guarda({x: a.x, y: a.z, d: max(min(ruolo === 'pg' ? 9 : 11, t.d), min(a.d, t.d)), incl: in_});
  }
  cmd.addEventListener('click', e => {
    const b = e.target.closest('[data-v]');
    if (!b) return;
    const k = b.dataset.v,
      K = D3.camera();
    if (k === 'centro') centra();
    else if (k === 'alto') {
      inAl = !inAl;
      b.setAttribute('aria-pressed', inAl);
      D3.guarda({incl: inAl ? 1.5 : O.incl || 0.98});
      if (!mano) centra();
    } else if (k === 'gira') {
      D3.guarda({giro: (round(K.ty / (PI / 2)) * PI) / 2 + PI / 2});
      setTimeout(() => {
        if (!mano) centra();
      }, 0);
    } else if (k === 'graf') apriGra(gra.hidden);
    else if (k === 'segui') {
      segue = !segue;
      b.setAttribute('aria-pressed', segue);
      if (segue) segui(true);
      else centra();
    }
  });
  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-b]');
    if (!b) return;
    const k = b.dataset.b;
    if (k === 'vai') vai();
    else if (k === 'no') {
      via = null;
      scel = null;
      segnaCaselle();
      barra();
    } else if (k === 'scatto') {
      dati.scatta(sel.slice(3));
      scegli(sel);
    } else if (k === 'torna') {
      dati.indietro(sel.slice(3));
      scegli(sel);
    } else if (k === 'luce') dati.accendi(sel.slice(3));
    else if (k === 'chiudi') scegli(null);
    else if (k === 'area') apriArea();
    else if (k === 'noarea') chiudiArea();
    else if (k === 'forma') {
      zona.t = b.dataset.k;
      const p = dati.dove(me || sel || '');
      if (p && /cono|linea/.test(zona.t)) {
        zona.x = p.x + 0.5;
        zona.y = p.y + 0.5;
      }
      mostraZona();
      barra();
    } else if (k === 'meno' || k === 'piu') {
      zona.r = cl(zona.r + (k === 'piu' ? 1 : -1), 1, 20);
      mostraZona();
      barra();
    } else if (k === 'scatena') {
      const p = presi(
        dati.campo(),
        zona,
        LS.filter(q => !q.ko && !q.nas)
      );
      const z = zona;
      if (O.scatena) {
        O.scatena(z, p);
        chiudiArea();
      } else mostraZona();
    } else if (k === 'apri') {
      const p = portaDi(sel),
        c = p && dati.campo().bordo(...p);
      if (!p) return;
      if (c === 'K') {
        avviso('È chiusa a chiave.');
        return;
      }
      (O.apri || dati.apri)(...p, c === 'A' ? 'D' : 'A');
      suono('porta');
    } else if (k === 'nomira') {
      modo = '';
      if (O.mira) O.mira.via();
      barra();
    } else if (k === 'porta') {
      const [x, y, d] = porta,
        c = dati.campo().bordo(x, y, d);
      porta = null;
      (O.apri || dati.apri)(x, y, d, c === 'A' ? 'D' : 'A');
      suono('porta');
      barra();
    } else if (k === 'noporta') {
      porta = null;
      barra();
    } else if (O.comando) O.comando(k, b);
  });
  /* ---- le porte: si toccano; i giocatori solo quelle accanto */
  let porta = null;
  function portaVicina(h) {
    const C = dati.campo();
    if (!h || !h.c) return null;
    let best = null,
      bd = 0.42;
    const [x, y] = h.c;
    for (const [a, b, d, q] of [
      [x, y, 0, abs(h.y - y)],
      [x, y, 2, abs(y + 1 - h.y)],
      [x, y, 3, abs(h.x - x)],
      [x, y, 1, abs(x + 1 - h.x)]
    ]) {
      const k = C.bordo(a, b, d);
      if (BORDI[k] && BORDI[k].porta && (k !== 'S' || ruolo === 'master') && q < bd) {
        bd = q;
        best = [a, b, d];
      }
    }
    if (!best) return null;
    if (best[2] === 2) best = [best[0], best[1] + 1, 0];
    if (best[2] === 1) best = [best[0] + 1, best[1], 3];
    return best;
  }
  // la porta sul lato della casella di chi si muove: c'è anche un tasto, perché la miniatura spesso la copre
  const portaDi = id => {
    const q = dati.dove(id),
      C = dati.campo();
    if (!q || !C) return null;
    for (const d of [0, 2, 3, 1]) {
      const k = C.bordo(q.x, q.y, d);
      if (BORDI[k] && BORDI[k].porta && k !== 'S')
        return d === 0 || d === 3 ? [q.x, q.y, d] : d === 2 ? [q.x, q.y + 1, 0] : [q.x + 1, q.y, 3];
    }
    return null;
  };
  const accanto = (p, q) => {
    const [x, y, d] = p,
      L =
        d === 0
          ? [
              [x, y],
              [x, y - 1]
            ]
          : [
              [x, y],
              [x - 1, y]
            ];
    return L.some(([a, b]) => max(abs(a - q.x), abs(b - q.y)) <= 1);
  };

  /* ---- le mani: trascinare, toccare, girare */
  const PT = new Map();
  let tr = null,
    pin = null,
    moss = 0,
    g0 = null;
  const unita = () => {
    const K = D3.camera();
    return (2 * tan(0.28) * K.d) / max(1, TE().clientHeight);
  };
  function sposta(dx, dy) {
    const K = D3.camera(),
      u = unita(),
      c = cos(K.y),
      s = sin(K.y),
      v = u / max(0.45, sin(K.p));
    K.tx -= dx * u * c + dy * v * s;
    K.tz -= -dx * u * s + dy * v * c;
    D3.limiti();
    K.x += (K.tx - K.x) * 0.55;
    K.z += (K.tz - K.z) * 0.55;
    D3.sveglia();
  }
  box.addEventListener('contextmenu', e => {
    if (e.target === TE()) e.preventDefault();
  });
  box.addEventListener('pointerdown', e => {
    if (e.target !== TE()) return;
    if (!gra.hidden) apriGra(false);
    e.target.focus({preventScroll: true});
    try {
      e.target.setPointerCapture(e.pointerId);
    } catch (x) {}
    PT.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button, t: Date.now()});
    moss = 0;
    if (PT.size === 2) {
      tr = null;
      const [a, b] = [...PT.values()];
      pin = {d: hypot(a.x - b.x, a.y - b.y), a: atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2};
      if (via && !scel) {
        via = null;
        segnaCaselle();
      }
      return;
    }
    const h = D3.tocca(e.clientX, e.clientY);
    g0 = h;
    if (O.gesto && e.button === 0 && O.gesto('giu', h, e)) {
      tr = {fuori: 1};
      return;
    }
    if (modo === 'area' && zona && h && e.button === 0) {
      tr = {area: 1};
      return;
    }
    if (!modo && h && h.p && e.button === 0 && muovibile(h.p)) tr = {id: h.p};
  });
  box.addEventListener('pointermove', e => {
    const p = PT.get(e.pointerId);
    if (!p) {
      if (O.gesto && e.target === TE()) O.gesto('sopra', D3.tocca(e.clientX, e.clientY), e);
      return;
    }
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    moss = max(moss, hypot(p.x - p.x0, p.y - p.y0));
    if (pin && PT.size >= 2) {
      const [a, b] = [...PT.values()],
        d = hypot(a.x - b.x, a.y - b.y),
        an = atan2(b.y - a.y, b.x - a.x),
        cx = (a.x + b.x) / 2,
        cy = (a.y + b.y) / 2,
        K = D3.camera();
      let da = an - pin.a;
      if (da > PI) da -= 2 * PI;
      if (da < -PI) da += 2 * PI;
      K.td = (K.td * pin.d) / max(20, d);
      K.d += (K.td - K.d) * 0.6;
      K.ty -= da;
      K.y = K.ty;
      sposta(cx - pin.cx, cy - pin.cy);
      pin = {d, a: an, cx, cy};
      mano = Date.now();
      return;
    }
    if (moss < 7) return;
    if (tr && tr.fuori) {
      O.gesto('muovi', D3.tocca(e.clientX, e.clientY), e);
      return;
    }
    const h = tr ? D3.tocca(e.clientX, e.clientY) : null;
    if (tr && tr.area) {
      if (!h) return;
      if (/cono|linea/.test(zona.t)) zona.d = atan2(h.y - zona.y, h.x - zona.x);
      else {
        zona.x = round(h.x * 2) / 2;
        zona.y = round(h.y * 2) / 2;
      }
      mostraZona();
      barra();
      return;
    }
    if (tr && tr.id) {
      if (sel !== tr.id || !strade) scegli(tr.id);
      if (h && h.c) {
        const v = verso(...h.c) || salto(...h.c),
          k = h.c.join();
        if (tr.k !== k) {
          tr.k = k;
          via = v;
          scel = v ? h.c : null;
          segnaCaselle();
          barra();
        }
      }
      return;
    }
    mano = Date.now();
    const K = D3.camera();
    if (p.b === 2 || p.b === 1 || e.ctrlKey || e.shiftKey) {
      K.ty -= dx * 0.006;
      K.tp = cl(K.tp + dy * 0.005, 0.35, 1.52);
      K.y = K.ty;
      K.p = K.tp;
      D3.sveglia();
    } else sposta(dx, dy);
  });
  const fine = e => {
    const p = PT.get(e.pointerId);
    if (!p) return;
    PT.delete(e.pointerId);
    if (PT.size < 2) pin = null;
    const T = tr;
    tr = null;
    if (PT.size) return;
    const h = D3.tocca(e.clientX, e.clientY);
    if (T && T.fuori) {
      O.gesto('su', h, e);
      return;
    }
    if (e.type === 'pointercancel') {
      via = null;
      segnaCaselle();
      barra();
      return;
    }
    if (moss >= 7) {
      if (T && T.id && via) {
        const f = ruolo === 'master' ? [] : dati.fughe(sel, via, O.nemici && O.nemici());
        if (!f.length) vai();
        else barra();
      }
      return;
    }
    tocco(h || g0, e);
  };
  box.addEventListener('pointerup', fine);
  box.addEventListener('pointercancel', fine);
  function tocco(h, e) {
    const C = dati.campo();
    if (!C || !h) return;
    if (O.tocco && O.tocco(h, e)) return;
    if (modo === 'area' && zona) {
      if (/cono|linea/.test(zona.t)) zona.d = atan2(h.y - zona.y, h.x - zona.x);
      else {
        const q = h.p && LS.find(z => z.id === h.p);
        zona.x = q ? q.x + q.s / 2 : round(h.x * 2) / 2;
        zona.y = q ? q.y + q.s / 2 : round(h.y * 2) / 2;
      }
      mostraZona();
      barra();
      return;
    }
    if (modo === 'mira' && O.mira) {
      if (h.p && !h.p.startsWith('pg:')) {
        const id = h.p;
        modo = '';
        O.mira.dai(id);
        barra();
      }
      return;
    }
    if (h.p) {
      if (sel === h.p && !via && ruolo !== 'pg') {
        scegli(null);
        return;
      }
      scegli(h.p);
      if (O.scelta) O.scelta(h.p);
      return;
    }
    const po = portaVicina(h);
    if (po) {
      if (ruolo === 'master') {
        const c = C.bordo(...po);
        (O.apri || dati.apri)(...po, c === 'A' ? 'D' : 'A');
        suono('porta');
        return;
      }
      const chi = ruolo === 'pg' ? [me] : PG.map(p => `pg:${p.id}`),
        k = C.bordo(...po);
      if (chi.some(i => muovibile(i) && accanto(po, dati.dove(i)))) {
        if (k === 'K') {
          avviso('È chiusa a chiave.');
          return;
        }
        porta = po;
        barra();
        return;
      }
    }
    if (h.c && sel && strade) {
      if (scel && scel[0] === h.c[0] && scel[1] === h.c[1] && via) {
        vai();
        return;
      }
      const v = verso(...h.c);
      if (v && v.length > 1) {
        via = v;
        scel = h.c;
        if (ruolo === 'master') {
          vai();
          return;
        }
        segnaCaselle();
        barra();
        return;
      }
    }
    if (porta) {
      porta = null;
      barra();
    }
    if (via) {
      via = null;
      scel = null;
      segnaCaselle();
      barra();
    } else if (ruolo !== 'pg' && sel) scegli(null);
    else if (ruolo === 'pg' && sel !== me) scegli(me);
  }
  let avT = 0;
  function avviso(t) {
    extra = () => `<div class="tx"><b>${esc(t)}</b></div>`;
    barra();
    clearTimeout(avT);
    avT = setTimeout(() => {
      extra = null;
      barra();
    }, 2600);
  }
  box.addEventListener(
    'wheel',
    e => {
      if (e.target !== TE()) return;
      e.preventDefault();
      mano = Date.now();
      const K = D3.camera(),
        k = Math.exp(cl(e.deltaY, -120, 120) * 0.0016),
        h = D3.tocca(e.clientX, e.clientY);
      if (e.ctrlKey || !e.shiftKey) {
        const v = K.td;
        K.td *= k;
        D3.limiti();
        if (h) {
          const q = 1 - K.td / v;
          K.tx += (h.x - K.tx) * q;
          K.tz += (h.y - K.tz) * q;
        }
      } else K.ty += e.deltaY * 0.002;
      D3.limiti();
      D3.sveglia();
    },
    {passive: false}
  );
  const tasti = el =>
    el.addEventListener('keydown', e => {
      const k = e.key,
        K = D3.camera();
      if (k === 'Escape') {
        if (via || porta) {
          via = null;
          scel = null;
          porta = null;
          segnaCaselle();
          barra();
        } else if (modo === 'area') chiudiArea();
        else scegli(null);
        e.stopPropagation();
      } else if (k === 'Enter' && via) vai();
      else if (k === '+' || k === '-') {
        K.td *= k === '+' ? 0.85 : 1.18;
        D3.limiti();
        D3.sveglia();
      } else if (/^Arrow/.test(k) && ruolo !== 'master') {
        sposta(k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0, k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0);
      } else return;
      e.preventDefault();
    });
  tasti(TE());

  /* ---- seguire il turno: la camera si avvicina a chi agisce, poi torna a mostrare tutto */
  let sgT = 0;
  function segui(forza) {
    if (!segue || !dati.campo()) return;
    if (!forza && Date.now() - mano < 15000) return;
    const s = stato(),
      t = s && s.on && (s.order || [])[s.turn];
    clearTimeout(sgT);
    if (!t) {
      centra();
      return;
    }
    const p = LS.find(q => q.id === t.id);
    if (!p) {
      centra();
      return;
    }
    inquadra(t.id);
    if (ruolo === 'tavolo')
      sgT = setTimeout(() => {
        if (Date.now() - mano > 9000 && segue) centra();
      }, 14000);
  }
  function turno() {
    const k = dati.turno();
    if (k === ora) return;
    ora = k;
    via = null;
    scel = null;
    porta = null;
    if (modo !== 'area') modo = '';
    const t = dati.diTurno();
    if (ruolo !== 'master') {
      const mio = t && t.id.startsWith('pg:') && (ruolo === 'tavolo' || t.id === me) && dati.puo(t.id);
      scegli(mio ? t.id : ruolo === 'pg' && dati.puo(me) ? me : null);
    } else scegli(t && !t.id.startsWith('pg:') && !(O.occupato && O.occupato()) && LS.some(p => p.id === t.id) ? t.id : null);
    setTimeout(() => segui(), 250);
  }

  /* ---- le novità */
  // l'immagine del master stesa per terra
  let sfK = '';
  function terra(o) {
    const k = o.img || '';
    if (k === sfK) return;
    sfK = k;
    if (!k) {
      D3.sfondo(null);
      return;
    }
    Promise.resolve(O.sfondo ? O.sfondo(k) : aPezzi(i => O.F.getDoc(O.D('stato', 'campoimg' + (i ? `-${i}` : ''))), k))
      .then(u => {
        if (sfK !== k) return;
        if (!u) {
          sfK = '';
          return;
        }
        const i = new Image();
        i.onload = () => {
          if (sfK === k) D3.sfondo(i);
        };
        i.src = u;
      })
      .catch(() => {
        sfK = '';
      });
  }
  let caricato = '',
    presto = false;
  function aggiorna(che) {
    const o = dati.doc(),
      C = dati.campo();
    if (!o || !C || rifa) {
      return;
    }
    terra(o);
    if (caricato !== o.id || che === 'tutto') {
      caricato = o.id;
      eraS = '';
      NOTI = null;
      sel = null;
      via = null;
      strade = null;
      modo = '';
      zona = null;
      D3.margini(quote());
      D3.campo(C, {
        nuovo: true,
        monta: !presto && !A.piatto && che !== 'tutto' && O.monta !== false && !matchMedia('(prefers-reduced-motion:reduce)').matches,
        segni: []
      });
      era = C.ver;
      pedine();
      sguardo(true);
      D3.anima(true);
      velo.classList.add('via');
      if (A.__v && A.__v.id === o.id) A.noti(daBit(A.__v.v || '', C.w * C.h), o.id, A.__v.at);
      ora = '';
      turno();
      if (ruolo === 'pg' && !sel) scegli(dati.puo(me) ? me : null);
      barra();
      return;
    }
    if (A.ferite) A.ferite();
    if (era !== C.ver) {
      era = C.ver;
      D3.campo(C, {neb: !!o.neb && !(ruolo === 'master' && !vista)});
      eraS = '';
    }
    pedine();
    sguardo();
    turno();
    if (sel && !LS.some(p => p.id === sel)) scegli(null);
    else if (sel && !via) scegli(sel);
    else {
      segnaCaselle();
      barra();
    }
  }
  let era = 0,
    agT = 0;
  A.aggiorna = c => {
    if (c === 'nuovo' || c === 'tutto') {
      aggiorna(c);
      return;
    }
    if (!agT)
      agT = requestAnimationFrame(() => {
        agT = 0;
        aggiorna(c);
      });
  };
  // un colpo che si vede: da chi, a chi, di che tipo, quanto
  A.colpo = o => {
    const a = o.da && LS.find(p => p.id === o.da),
      b = LS.find(p => p.id === o.a);
    if (!b) return Promise.resolve();
    const ce = p => [p.x + p.s / 2, p.y + p.s / 2];
    return D3.colpo({
      da: a ? ce(a) : null,
      a: ce(b),
      t: o.t,
      n: o.n,
      crit: o.crit,
      manca: o.manca,
      cl: o.cl,
      lon: a ? distanza(a, b) > 1 : false
    });
  };
  A.numero = (id, t, c) => {
    const p = LS.find(q => q.id === id);
    if (p) D3.numero(p.x + p.s / 2, p.y + p.s / 2, t, c);
  };
  A.cura = id => {
    const p = LS.find(q => q.id === id);
    if (p) D3.cura(p.x + 0.5, p.y + 0.5);
  };
  A.cade = id => {
    const p = LS.find(q => q.id === id);
    if (p) D3.cade(p.x + p.s / 2, p.y + p.s / 2);
  };
  A.scoppio = z => {
    const l = /cono|linea/.test(z.t) ? z.r * 0.55 : 0;
    if (l)
      for (let i = 1; i <= 3; i++)
        setTimeout(
          () =>
            D3.scoppio(z.x + (cos(z.d) * z.r * i) / 3.4, z.y + (sin(z.d) * z.r * i) / 3.4, z.t === 'linea' ? 0.8 : 0.7 + i * 0.45, z.tinta),
          i * 90
        );
    else D3.scoppio(z.x, z.y, z.t === 'cubo' ? z.r * 0.6 : z.r, z.tinta);
  };
  Object.assign(A, {
    D: () => D3,
    sel: () => sel,
    scegli,
    segui,
    centra,
    inquadra,
    barra,
    avviso,
    lista: () => LS,
    raggiungibili() {
      const C = dati.campo(),
        o = [];
      if (C && strade)
        for (let y = 0; y < C.h; y++)
          for (let x = 0; x < C.w; x++) {
            const c = strade.C[y * C.w + x];
            if (c > 0 && c <= strade.mx && !strade.fine(x, y)) o.push([x, y, c]);
          }
      return o;
    },
    noti(v, id, k) {
      NOTI = v ? {v, id, k} : null;
      sguardo();
    },
    zone(l) {
      altre = l;
      D3.zone(zoneTutte());
    },
    area: apriArea,
    mira(si) {
      modo = si ? 'mira' : modo === 'mira' ? '' : modo;
      barra();
    },
    modo: () => modo,
    vista(v) {
      vista = v;
      eraS = '';
      sguardo(true);
    },
    anima: si => {
      D3.anima(si);
      if (si) D3.sveglia();
    },
    misura: () => {
      D3.margini(quote());
      D3.misura();
    },
    libera() {
      A.finito = true;
      clearTimeout(sgT);
      cancelAnimationFrame(agT);
      D3.libera();
      box.innerHTML = '';
      box.classList.remove('arena');
    }
  });
  // quello che succede agli altri: colpi dei nemici, aree degli incantesimi, caselle già viste, ferite e cadute. Il master ha già i suoi
  const EV = [];
  if (O.F && O.D) {
    const {F, D} = O;
    let G = null,
      aV = null,
      hp = {},
      ko = {},
      dan = {};
    if (ruolo !== 'master') {
      EV.push(
        F.onSnapshot(
          D('stato', 'gesti'),
          d => {
            const q = (d.exists() && d.data().q) || [],
              n = G ? q.filter(o => !G.has(o.at)) : [];
            G = new Set(q.map(o => o.at));
            n.forEach((o, i) =>
              setTimeout(() => {
                if (o.n) dan[o.a] = Date.now();
                A.colpo(o);
                suono(o.manca ? 'manca' : 'colpo');
              }, i * 260)
            );
          },
          () => {}
        ),
        F.onSnapshot(
          D('stato', 'visto'),
          d => {
            const v = d.exists() && d.data(),
              C = dati.campo();
            A.__v = v;
            if (v && C && v.id === dati.doc().id) A.noti(daBit(v.v || '', C.w * C.h), v.id, v.at);
          },
          () => {}
        )
      );
    }
    EV.push(
      F.onSnapshot(
        D('stato', 'aree'),
        d => {
          const o = d.exists() ? d.data() : {},
            l = [],
            p0 = !aV;
          aV = aV || {};
          PG.concat(ruolo === 'master' ? [] : [{id: '_m', short: ''}]).forEach(p => {
            const z = o[p.id];
            if (!z || !z.at) return;
            if (z.fatto) {
              if (aV[p.id] !== z.fatto) {
                aV[p.id] = z.fatto;
                if (!p0 && !(ruolo === 'pg' && p.id === O.me)) {
                  A.scoppio(z);
                  if (O.scoppiata) O.scoppiata(p, z);
                }
              }
              return;
            }
            if (!z.via && !(ruolo === 'pg' && p.id === O.me) && Date.now() - z.at < 10 * 60e3) l.push(z);
          });
          A.zone(l);
        },
        () => {}
      )
    );
    // i punti ferita del gruppo che cambiano, e chi va a terra
    A.ferite = () => {
      const S = O.schede();
      PG.forEach(p => {
        const s = S[p.id] && S[p.id].sum;
        if (!s) return;
        const id = `pg:${p.id}`,
          v = max(0, s.hp | 0) + (s.thp | 0),
          e = hp[id];
        hp[id] = v;
        if (e == null || e === v) return;
        if (v > e) {
          A.cura(id);
          A.numero(id, `+${v - e}`, 'su');
        } else if (Date.now() - (dan[id] || 0) > 7000) A.numero(id, `−${e - v}`);
        if ((s.hp | 0) <= 0 && e > 0) A.cade(id);
      });
      LS.forEach(p => {
        if (p.lato === 'pg') return;
        const e = ko[p.id];
        ko[p.id] = p.ko;
        if (e === false && p.ko) A.cade(p.id);
      });
    };
  }
  // quando il campo non si vede (altra sezione, finestra coperta) si ferma
  const io = window.IntersectionObserver
    ? new IntersectionObserver(v => {
        const si = v.some(x => x.isIntersecting);
        D3.anima(si && !A.fermo);
        if (si) D3.misura();
      })
    : null;
  if (io) io.observe(box);
  const lib0 = A.libera;
  A.libera = () => {
    EV.forEach(f => f());
    if (io) io.disconnect();
    lib0();
  };
  box.__arena = A;
  if (dati.campo()) aggiorna('nuovo');
  return A;
}
