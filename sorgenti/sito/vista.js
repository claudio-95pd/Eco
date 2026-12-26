// che cosa si vede in questo momento sul tablet: una casellina sulla pagina del master.
// Dentro c'è la stessa pagina del tavolo (schermo.html?vista=1), muta e intoccabile: riceve gli stessi dati, non ne scrive, e prende dal tablet le misure e quello che ha aperto
import {gi} from './icone.js';
const CSS = /* css */ `
.mtabs .vtb {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  letter-spacing: 0.03em;
  color: var(--muted);
  background: none;
  border: 0;
  padding: 0 13px;
  margin: 0 4px 0 -6px;
  cursor: pointer;
  white-space: nowrap;
  text-shadow: 0 1px 3px rgba(0, 0, 0, 0.9);
  transition: color 0.15s;
}
.vtb svg {
  width: 22px;
  height: 22px;
  flex: none;
}
.vtb:hover {
  color: var(--ink);
}
.vtb[aria-pressed='true'] {
  color: var(--gold-hi);
}
.vtb[aria-pressed='true'] svg {
  filter: drop-shadow(0 0 8px rgba(255, 190, 90, 0.7));
}
.mtabs .vtb:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: -6px;
}
#vst {
  position: fixed;
  z-index: 60;
  width: var(--vw, 440px);
  border-radius: 10px;
  overflow: hidden;
  background: #131019;
  border: 1px solid rgba(227, 199, 122, 0.5);
  box-shadow: 0 22px 60px rgba(0, 0, 0, 0.75);
  animation: vst 0.2s cubic-bezier(0.2, 0.8, 0.3, 1);
}
@keyframes vst {
  from {
    transform: translateY(14px);
    opacity: 0;
  }
}
.vsh {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 0 4px 0 13px;
  min-height: 42px;
  cursor: grab;
  touch-action: none;
  user-select: none;
  background:
    linear-gradient(rgba(22, 20, 29, 0.6), rgba(22, 20, 29, 0.6)),
    url(arte/dorea-fondo.webp) 0 0/256px;
}
.vsh:active {
  cursor: grabbing;
}
.vsh i {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #e2786b;
  flex: none;
}
.vsh i.ok {
  background: #86d394;
}
.vsh b {
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
  white-space: nowrap;
}
.vsh span {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.vsh button {
  flex: none;
  width: 40px;
  height: 40px;
  border: 0;
  background: none;
  color: var(--muted);
  font-size: 17px;
  cursor: pointer;
  border-radius: 6px;
}
.vsh button:hover {
  color: var(--gold-hi);
}
.vsh button:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: -3px;
}
.vsh button svg {
  width: 19px;
  height: 19px;
  vertical-align: middle;
}
.vsb {
  position: relative;
  overflow: hidden;
  background: #07080b;
}
.vsb iframe {
  position: absolute;
  left: 0;
  top: 0;
  border: 0;
  transform-origin: 0 0;
  pointer-events: none;
  background: #07080b;
}
.vsf {
  display: block;
  width: 100%;
  min-height: 46px;
  border: 0;
  border-top: 1px solid rgba(227, 199, 122, 0.4);
  font:
    700 16px 'Alegreya Sans',
    sans-serif;
  color: #231806;
  background: linear-gradient(#f6dc97, #cf9b41);
  cursor: pointer;
}
.vsf[hidden] {
  display: none;
}
.vsf:hover {
  filter: brightness(1.08);
}
.vsf:focus-visible {
  outline: 3px solid #fff3cf;
  outline-offset: -4px;
}
.vsb.tocca {
  cursor: pointer;
}
.vsb p {
  position: absolute;
  inset: auto 0 0;
  margin: 0;
  padding: 22px 14px 11px;
  font-size: 14px;
  line-height: 1.35;
  color: #e9dcc0;
  background: linear-gradient(transparent, rgba(7, 6, 10, 0.92));
}
@media (max-width: 1439px) and (min-width: 1240px) {
  .vtb span {
    display: none;
  }
}
@media (max-width: 760px) {
  .mtabs .vtb {
    padding: 12px 11px 14px;
    margin: 0;
    font-size: 16px;
  }
  .vtb svg {
    display: none;
  }
  #vst {
    left: 8px !important;
    right: 8px;
    width: auto;
    top: auto !important;
    bottom: 76px !important;
  }
}
@media (prefers-reduced-motion: reduce) {
  #vst {
    animation: none;
  }
}
`;
const PIU =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>';
export function master({F, D, table}) {
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const nav = document.querySelector('.mtabs'),
    dopo = nav && nav.querySelector('[data-p="tavolo"]');
  if (!dopo) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'vtb';
  b.title = 'Che cosa si vede sul tablet (V)';
  b.setAttribute('aria-label', 'Tablet: che cosa si vede adesso');
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `${gi('schermo')}<span>Tablet</span>`;
  dopo.after(b);
  const K = 'eco-vista';
  let P = {};
  try {
    P = JSON.parse(localStorage.getItem(K) || '{}') || {};
  } catch (e) {}
  const tieni = () => {
    try {
      localStorage.setItem(K, JSON.stringify(P));
    } catch (e) {}
  };
  let box = null,
    un = null,
    T = null,
    iv = 0;
  const vivo = () => !!(T && T.seen && Date.now() - T.seen < 150e3),
    mis = () => {
      const v = T && T.vs;
      return v && v.w > 200 && v.h > 200 ? [v.w, v.h] : [1280, 800];
    };
  // la larghezza della casella: piccola in un angolo, o grande per leggere
  function misura() {
    if (!box) return;
    const [w, h] = mis(),
      mx = innerWidth - (innerWidth > 760 ? 24 : 16),
      mh = innerHeight - 150,
      L = innerWidth <= 760 ? mx : Math.round(Math.min(P.g ? Math.max(640, innerWidth * 0.6) : 440, mx, (mh * w) / h)),
      s = L / w,
      f = box.querySelector('iframe'),
      q = box.querySelector('.vsb');
    box.style.setProperty('--vw', `${L}px`);
    q.style.height = `${Math.round(h * s)}px`;
    f.style.width = `${w}px`;
    f.style.height = `${h}px`;
    f.style.transform = `scale(${s})`;
    const H = Math.round(h * s) + 44 + (conCampo() ? 47 : 0),
      x = Math.max(6, Math.min(innerWidth - L - 6, P.x == null ? innerWidth - L - 20 : P.x * innerWidth)),
      y = Math.max(6, Math.min(innerHeight - H - 6, P.y == null ? innerHeight - H - 20 : P.y * innerHeight));
    box.style.left = `${x}px`;
    box.style.top = `${y}px`;
  }
  // qui dentro non si tocca niente: se c'è un campo di battaglia, un clic porta a quello vero, dove i nemici si trascinano
  const conCampo = () => !!(window.__campo && window.__campo.on());
  function stato() {
    if (!box) return;
    box.querySelector('.vsf').hidden = !conCampo();
    box.querySelector('.vsb').classList.toggle('tocca', conCampo());
    const ok = vivo(),
      k = T && T.vs && T.vs.k,
      t =
        !T || !T.seen
          ? 'mai collegato'
          : ok
            ? {
                inizio: 'in diretta · è sulla schermata d’inizio',
                riassunto: 'in diretta · mostra il riassunto',
                menu: 'in diretta · qualcuno ha il menu aperto'
              }[k] || 'in diretta'
            : 'non è collegato';
    box.querySelector('.vsh i').className = ok ? 'ok' : '';
    box.querySelector('.vsh span').textContent = t;
    const p = box.querySelector('.vsb p');
    p.hidden = ok;
    p.textContent = ok ? '' : 'Il tablet non risponde: qui vedi quello che mostrerebbe adesso.';
  }
  function apri() {
    if (box) return;
    box = document.createElement('section');
    box.id = 'vst';
    box.setAttribute('aria-label', 'Anteprima del tablet');
    box.innerHTML = `<div class="vsh"><i></i><b>Tablet</b><span></span><button type="button" data-g title="Più grande o più piccola" aria-label="Più grande o più piccola">${PIU}</button><button type="button" data-x title="Chiudi" aria-label="Chiudi l’anteprima">✕</button></div><div class="vsb"><iframe title="Quello che si vede sul tablet" tabindex="-1" aria-hidden="true" src="schermo.html?vista=1&t=${encodeURIComponent(table)}"></iframe><p hidden></p></div><button type="button" class="vsf" data-m hidden>Muovi i nemici sul campo</button>`;
    document.body.appendChild(box);
    b.setAttribute('aria-pressed', 'true');
    misura();
    stato();
    un = F.onSnapshot(
      D('stato', 'schermo'),
      d => {
        T = d.exists() ? d.data() : null;
        misura();
        stato();
      },
      () => {}
    );
    iv = setInterval(stato, 15000);
    const h = box.querySelector('.vsh');
    box.addEventListener('click', e => {
      if (e.target.closest('[data-x]')) chiudi();
      else if (e.target.closest('[data-m]') || (e.target.closest('.vsb') && conCampo())) {
        chiudi();
        window.__campo.finestra();
      } else if (e.target.closest('[data-g]')) {
        P.g = !P.g;
        tieni();
        misura();
      }
    });
    h.addEventListener('dblclick', e => {
      if (!e.target.closest('button')) {
        P.g = !P.g;
        tieni();
        misura();
      }
    });
    h.addEventListener('pointerdown', e => {
      if (e.target.closest('button') || innerWidth <= 760) return;
      const r = box.getBoundingClientRect(),
        dx = e.clientX - r.left,
        dy = e.clientY - r.top;
      h.setPointerCapture(e.pointerId);
      const mv = v => {
          P.x = (v.clientX - dx) / innerWidth;
          P.y = (v.clientY - dy) / innerHeight;
          misura();
        },
        su = () => {
          h.removeEventListener('pointermove', mv);
          h.removeEventListener('pointerup', su);
          h.removeEventListener('pointercancel', su);
          tieni();
        };
      h.addEventListener('pointermove', mv);
      h.addEventListener('pointerup', su);
      h.addEventListener('pointercancel', su);
    });
  }
  function chiudi() {
    if (!box) return;
    if (un) un();
    un = null;
    clearInterval(iv);
    box.remove();
    box = null;
    b.setAttribute('aria-pressed', 'false');
    b.focus({preventScroll: true});
  }
  b.addEventListener('click', () => (box ? chiudi() : apri()));
  addEventListener('resize', misura);
  addEventListener('eco-campo', () => {
    stato();
    misura();
  });
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat ||
      (e.key || '').toLowerCase() !== 'v' ||
      (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) ||
      document.querySelector('#crc:not([hidden])')
    )
      return;
    e.preventDefault();
    box ? chiudi() : apri();
  });
  window.__vista = {apri, chiudi, on: () => !!box};
}
