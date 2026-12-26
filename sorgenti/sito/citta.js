// Dorea in 3D dentro la mappa: la città del disegno, con sopra i segnalini del Codex e il gruppo che cammina per le strade.
// Una tela sola, che passa da un ridisegno all'altro della pagina senza ricominciare. La usano il master, i telefoni e il tablet.
// Dove il 3D dal vivo è troppo (tablet, computer senza scheda grafica) la città è una veduta ferma, e una mappa qualunque è il suo disegno: le muove veduta.js.
// tavoli/{t}/mappa/d3 {on,ora,meteo,velo,T:[6 numeri]}: se il gruppo la vede, che ora è, i quartieri in ombra, come il foglio caricato combacia col mio.
import {alfa, esc} from './attrezzi.js';
import {icon} from './codex.js';
import {iconaInsegna} from './insegne.js';
import {porta, rovescia} from './combacia.js';
import * as Gra from './grafica.js';
const {PI, min, max, hypot, atan2, sin, cos, tan, round} = Math,
  cl = (x, a, b) => max(a, min(b, x));
export const CSS = /* css */ `
.c3 {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 300px;
  overflow: hidden;
  border-radius: 10px;
  background: #0b0a0e;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}
.c3 canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  display: block;
  outline: none;
  cursor: grab;
}
.c3 canvas:active {
  cursor: grabbing;
}
.c3.pick canvas {
  cursor: crosshair;
}
.c3s {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}
.c3s .eti {
  position: absolute;
  left: 0;
  top: 0;
  font:
    700 13px/1 'Alegreya Sans',
    system-ui,
    sans-serif;
  color: #fff;
  background: rgba(12, 10, 14, 0.82);
  padding: 4px 8px;
  border-radius: 8px;
  white-space: nowrap;
  transform-origin: 50% 100%;
  will-change: transform;
}
.c3v {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #0b0a0e;
  color: #d9cba6;
  font:
    600 17px 'Alegreya SC',
    Georgia,
    serif;
  transition: opacity 0.8s;
  z-index: 4;
  text-align: center;
  padding: 20px;
}
.c3v.via {
  opacity: 0;
  pointer-events: none;
}
.c3p {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0;
  border: 0;
  background: none;
  font:
    700 14px/1.1 'Alegreya Sans',
    system-ui,
    sans-serif;
  color: #f6ecd2;
  cursor: pointer;
  pointer-events: auto;
  --k: #e3c77a;
  will-change: transform;
}
.c3p i {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: radial-gradient(
    circle at 38% 32%,
    color-mix(in srgb, var(--k) 55%, #fff),
    var(--k) 52%,
    color-mix(in srgb, var(--k) 62%, #000)
  );
  border: 2px solid #1d160c;
  box-shadow:
    0 0 0 2px color-mix(in srgb, var(--k) 55%, transparent),
    0 3px 9px rgba(0, 0, 0, 0.75);
}
.c3p i .ci {
  width: 18px;
  height: 18px;
  color: #1a1309;
  fill: none;
  stroke: #1a1309;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.c3p span {
  position: absolute;
  bottom: 100%;
  margin-bottom: 5px;
  padding: 4px 9px;
  border-radius: 9px;
  background: rgba(10, 9, 7, 0.86);
  white-space: nowrap;
  max-width: 210px;
  overflow: hidden;
  text-overflow: ellipsis;
  border: 1px solid color-mix(in srgb, var(--k) 45%, transparent);
}
.c3p.muto span {
  display: none;
}
.c3p::after {
  content: '';
  width: 2px;
  height: 13px;
  background: linear-gradient(var(--k), transparent);
  margin-top: -1px;
}
.c3p.dr i {
  background: #4b4f57;
  border: 2px dashed #c9ccd3;
  box-shadow: none;
}
.c3p.dr i .ci {
  stroke: #e6e8ec;
}
.c3p.dr span {
  color: #c9ccd3;
  font-weight: 500;
  font-style: italic;
}
.c3p.on {
  z-index: 3;
}
.c3p.on i {
  box-shadow:
    0 0 0 3px #fff,
    0 0 18px var(--k);
}
.c3p.on span {
  background: var(--k);
  color: #16120a;
}
.c3p.nw i {
  animation: c3n 1.6s ease-in-out infinite;
}
.c3p:focus-visible {
  outline: none;
}
.c3p:focus-visible i {
  box-shadow: 0 0 0 3px #fff;
}
.c3p i {
  transition:
    transform 0.16s,
    opacity 0.16s;
}
.c3p.k-attivita i {
  border-radius: 9px;
}
.c3p.k-missioni i {
  border-radius: 6px;
  transform: rotate(45deg) scale(0.88);
}
.c3p.k-missioni i .ci {
  transform: rotate(-45deg);
}
.c3p.k-personaggi i {
  border-radius: 50% 50% 12px 12px;
}
.c3p i .ci {
  width: 19px;
  height: 19px;
}
.c3p.mini i {
  transform: scale(0.42);
}
.c3p.mini i .ci {
  opacity: 0;
}
.c3p.mini::after {
  height: 4px;
}
.c3p.mini.k-missioni i {
  transform: rotate(45deg) scale(0.4);
}
.c3p.su {
  z-index: 4;
}
.c3p.su i,
.c3p.on i {
  transform: scale(1.18);
}
.c3p.k-missioni.su i,
.c3p.k-missioni.on i {
  transform: rotate(45deg) scale(1.04);
}
.c3p.mini.su i .ci,
.c3p.mini.on i .ci {
  opacity: 1;
}
.c3p.muto.su span {
  display: block;
}
.c3p.s-conclusa i,
.c3p.s-fallita i {
  filter: saturate(0.25) brightness(0.8);
}
@keyframes c3n {
  0%,
  100% {
    box-shadow:
      0 0 0 2px var(--k),
      0 0 0 0 rgba(255, 214, 120, 0.7);
  }
  50% {
    box-shadow:
      0 0 0 2px var(--k),
      0 0 0 14px rgba(255, 214, 120, 0);
  }
}
.c3n {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  font:
    italic 600 15px/1 'Alegreya',
    Georgia,
    serif;
  color: #f4e8c8;
  text-shadow:
    0 1px 3px #000,
    0 0 9px rgba(0, 0, 0, 0.9);
  white-space: nowrap;
  opacity: 0.94;
}
.c3n.l {
  color: #bfe0e6;
  font-size: 18px;
}
.c3n.f {
  color: #d9e8bd;
  font-size: 16px;
}
.c3g {
  position: absolute;
  left: 0;
  top: 0;
  pointer-events: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  will-change: transform;
  z-index: 2;
}
.c3g i {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50% 50% 50% 0;
  transform: rotate(-45deg);
  background: linear-gradient(135deg, #ffeeb8, #d9a743);
  border: 2px solid #241c0c;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);
}
.c3g svg {
  width: 17px;
  height: 17px;
  transform: rotate(45deg);
  color: #241c0c;
}
.c3b {
  position: absolute;
  right: 10px;
  top: 10px;
  z-index: 3;
  display: flex;
  flex-direction: column;
  gap: 7px;
}
.c3b button {
  width: 44px;
  height: 44px;
  border-radius: 9px;
  border: 1px solid rgba(227, 199, 122, 0.42);
  background: rgba(12, 10, 14, 0.84);
  color: #ecd9a4;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0;
}
.c3b button svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.c3b button[aria-pressed='true'] {
  background: #e3c77a;
  color: #1b140a;
}
.c3b button:focus-visible {
  outline: 2px solid #fff3cf;
}
.c3l {
  position: absolute;
  left: 10px;
  top: 10px;
  z-index: 5;
  display: flex;
  max-width: calc(100% - 74px);
  border-radius: 11px;
  overflow: hidden;
  border: 1px solid rgba(227, 199, 122, 0.42);
  background: rgba(12, 10, 14, 0.86);
  color: #ecd9a4;
}
.c3l[hidden] {
  display: none;
}
.c3l button {
  font:
    700 16px/1.1 'Alegreya Sans',
    system-ui,
    sans-serif;
  min-height: 44px;
  border: 0;
  background: none;
  color: inherit;
  cursor: pointer;
  padding: 0 13px;
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}
.c3l button + button {
  border-left: 1px solid rgba(227, 199, 122, 0.24);
}
.c3l .f {
  flex: none;
  width: 44px;
  padding: 0;
  justify-content: center;
}
.c3l .f svg {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.c3l .t span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 230px;
}
.c3l .t svg.ci {
  width: 19px;
  height: 19px;
  flex: none;
}
.c3l .t small {
  font-size: 14px;
  opacity: 0.72;
  font-weight: 600;
}
.c3l button:hover {
  background: rgba(227, 199, 122, 0.14);
}
.c3l button:focus-visible {
  outline: 2px solid #fff3cf;
  outline-offset: -3px;
}
.c3l button[aria-expanded='true'] {
  background: #e3c77a;
  color: #1b140a;
}
.c3e {
  position: absolute;
  left: 10px;
  top: 62px;
  bottom: 10px;
  width: min(310px, calc(100% - 20px));
  z-index: 7;
  overflow: auto;
  overscroll-behavior: contain;
  border-radius: 13px;
  border: 1px solid rgba(227, 199, 122, 0.42);
  background: rgba(16, 13, 18, 0.96);
  color: #efe5d1;
  padding: 6px 6px 10px;
  box-shadow: 0 18px 40px -12px #000;
  touch-action: pan-y;
  height: max-content;
  max-height: calc(100% - 72px);
}
.c3e[hidden] {
  display: none;
}
.c3e h4 {
  margin: 9px 9px 3px;
  font:
    700 14.5px 'Alegreya SC',
    Georgia,
    serif;
  color: #cdb98a;
}
.c3e button {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  min-height: 46px;
  padding: 4px 9px;
  border: 0;
  border-radius: 9px;
  background: none;
  color: inherit;
  font:
    600 16.5px/1.15 'Alegreya Sans',
    system-ui,
    sans-serif;
  text-align: left;
  cursor: pointer;
}
.c3e button:hover {
  background: rgba(227, 199, 122, 0.12);
}
.c3e button.on {
  background: rgba(227, 199, 122, 0.22);
}
.c3e button:focus-visible {
  outline: 2px solid #fff3cf;
  outline-offset: -2px;
}
.c3e i {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--k);
}
.c3e i .ci {
  width: 20px;
  height: 20px;
  color: #1a1309;
}
.c3e .dr i {
  background: #4b4f57;
}
.c3e .dr i .ci {
  color: #e6e8ec;
}
.c3e small {
  display: block;
  font-size: 13.5px;
  font-weight: 500;
  opacity: 0.7;
  margin-top: 1px;
}
.c3e .fi span {
  opacity: 0.6;
}
.c3h {
  position: absolute;
  left: 50%;
  bottom: 16px;
  transform: translateX(-50%);
  z-index: 4;
  max-width: calc(100% - 28px);
  width: max-content;
  padding: 11px 16px;
  border-radius: 12px;
  background: rgba(12, 10, 14, 0.88);
  border: 1px solid rgba(227, 199, 122, 0.42);
  color: #f2e6c8;
  font:
    600 16px/1.35 'Alegreya Sans',
    system-ui,
    sans-serif;
  text-align: center;
  pointer-events: none;
  transition: opacity 0.5s;
}
.c3h.via {
  opacity: 0;
}
.c3.mano canvas {
  cursor: pointer;
}
.c3b button.tx {
  width: auto;
  height: 40px;
  padding: 0 13px;
  font:
    700 14.5px/1 'Alegreya Sans',
    system-ui,
    sans-serif;
  align-self: flex-end;
}
.c3b {
  align-items: flex-end;
}
.c3b button[hidden],
.c3.fermo [data-c3='alto'],
.c3.fermo [data-c3='gira'] {
  display: none;
}
.c3t {
  position: absolute;
  left: 0;
  top: 0;
  will-change: transform;
  z-index: 1;
}
.c3t i {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #1a1f27 50% 12% / cover;
  border: 3px solid var(--k);
  box-shadow:
    0 0 0 2px #120e08,
    0 5px 12px rgba(0, 0, 0, 0.75);
  font:
    700 17px/1 'Alegreya SC',
    Georgia,
    serif;
  color: var(--k);
}
@media (prefers-reduced-motion: reduce) {
  .c3p.nw i {
    animation: none;
  }
  .c3p i {
    transition: none;
  }
}
`;
const IC = {
  centro:
    '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/><circle cx="12" cy="12" r="2.6"/>',
  alto: '<path d="M3 15l9 5 9-5-9-4z"/><path d="M12 10V2M8.5 5.5 12 2l3.5 3.5"/>',
  gira: '<path d="M20 11a8 8 0 1 0-2.3 6.3"/><path d="M20 4v7h-7"/>',
  freccia: '<path d="M15 5l-7 7 7 7"/>',
  pieno: '<path d="M9 4H4v5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  gruppo: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>'
};
const haGl = () => {
  if (haGl.v != null) return haGl.v;
  if (window.__no3d) return (haGl.v = false);
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    haGl.v = !!g;
    const x = g && g.getExtension('WEBGL_lose_context');
    if (x) x.loseContext();
  } catch (e) {
    haGl.v = false;
  }
  return haGl.v;
};
// chi partirà dalla veduta ferma se la scarica prima, con calma: al tavolo si apre subito
export function prepara(ruolo, d3) {
  if (Gra.vivo(ruolo, haGl())) return;
  import('./veduta-dorea.js')
    .then(v => {
      const d = d3 || {};
      new Image().src = v.IMG[(d.ora || 'giorno') + (d.meteo ? `-${d.meteo}` : '')] || v.IMG.giorno;
      import('./veduta.js');
      import('./dorea.js');
    })
    .catch(() => {});
}
let css = 0;
// O: {ruolo:'master'|'pg'|'tavolo',PG,qualita,pin(id),suolo(mp,xy),gruppo(mp),segnalino(id,mp),disegno: mostra il disegno caricato (dati({fg:{src,v,w,h}})),ferma: sempre la veduta,pieno(): il tasto dello schermo intero}
export function citta(O) {
  if (!css) {
    css = 1;
    const s = document.createElement('style');
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  const el = document.createElement('div');
  el.className = 'c3';
  el.innerHTML =
    '<canvas tabindex="0" aria-label="' +
    (O.disegno ? 'La mappa' : 'Dorea in 3D') +
    '"></canvas><div class="c3s"></div><div class="c3s c3w"></div><div class="c3b">' +
    (O.pieno ? [['pieno', 'Schermo intero']] : [])
      .concat(
        [['centro', O.disegno ? 'Tutta la mappa' : 'Tutta la città']],
        O.ruolo === 'tavolo'
          ? []
          : [
              ['alto', 'Dall’alto'],
              ['gira', 'Gira'],
              ['gruppo', 'Dov’è il gruppo']
            ]
      )
      .map(
        ([k, n]) =>
          `<button type="button" data-c3="${k}" aria-label="${n}" title="${n}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg></button>`
      )
      .join('') +
    (O.disegno || O.ferma ? '' : '<button type="button" class="tx" data-c3="vivo"></button>') +
    '</div>' +
    (O.ruolo === 'tavolo'
      ? ''
      : `<div class="c3l" role="group" aria-label="I luoghi" hidden><button type="button" class="f" data-c3="prima" aria-label="Luogo precedente"><svg viewBox="0 0 24 24" aria-hidden="true">${IC.freccia}</svg></button><button type="button" class="t" data-c3="elenco" aria-expanded="false"></button><button type="button" class="f" data-c3="dopo" aria-label="Luogo successivo"><svg viewBox="0 0 24 24" style="transform:scaleX(-1)" aria-hidden="true">${IC.freccia}</svg></button></div><div class="c3e" hidden></div>`) +
    '<div class="c3v"></div>';
  let tela = el.querySelector('canvas');
  const [sop, seg] = el.querySelectorAll('.c3s'),
    velo = el.querySelector('.c3v');
  const GR = document.createElement('div');
  GR.className = 'c3g';
  GR.style.opacity = 0;
  GR.innerHTML =
    '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.4v6.1c0 4.6 3.1 8.4 7.5 10 4.4-1.6 7.5-5.4 7.5-10V5.4z" fill="currentColor"/></svg></i>';
  seg.appendChild(GR);
  let D3 = null,
    Q = null,
    C = null,
    va = null,
    S = {P: [], g: null, d3: {}, T: null, ar: 0.727},
    PN = new Map(),
    NM = [],
    fuori = 0,
    alto = false,
    mano = 0,
    morto = false,
    era = '',
    gEra = '',
    ombraK = '',
    fEra = null,
    V = null,
    DV = null,
    postiK = '',
    scelto = '',
    PM = null,
    agT = 0,
    scorre = 0,
    quieta = true,
    avT = 0,
    foglioV = '';
  const fermo = matchMedia('(prefers-reduced-motion:reduce)').matches,
    barra = el.querySelector('.c3l'),
    foglio_ = el.querySelector('.c3e');
  const T = () =>
    O.disegno
      ? [1, 0, 0, 0, 1, 0]
      : S.d3 && Array.isArray(S.d3.T) && S.d3.T.length === 6
        ? S.d3.T
        : [1, 0, 0, 0, 861 / 1184 / (S.ar || 0.727), 0];
  // da un punto della mappa caricata (0–1) alla città, e ritorno
  const dove = mp => Q.daLarg(porta(T(), [mp[0], mp[1] * (S.ar || 0.727)])),
    foglio = (x, y) => {
      const p = porta(rovescia(T()), Q.aLarg([x, y]));
      return [+cl(p[0], 0, 1).toFixed(4), +cl(p[1] / (S.ar || 0.727), 0, 1).toFixed(4)];
    };
  // la veduta ferma se il dispositivo non regge il 3D, o se l'ha chiesta chi guarda; il disegno è sempre un foglio visto dall'alto
  async function avvia() {
    if (D3 || va || morto || (O.disegno && !(S.fg && S.fg.src))) return va;
    quieta = !!(O.disegno || O.ferma) || !Gra.vivo(O.ruolo, haGl());
    el.classList.toggle('fermo', quieta);
    velo.textContent = O.disegno ? 'La mappa si sta aprendo…' : quieta ? 'Dorea si sta aprendo…' : 'Dorea si sta costruendo…';
    const tv = el.querySelector('[data-c3=vivo]');
    if (tv) {
      tv.hidden = quieta && !haGl();
      tv.textContent = quieta ? 'Dal vivo' : 'Veduta ferma';
      tv.title = quieta
        ? 'La città che si gira e si anima: chiede di più al dispositivo'
        : 'Una sola immagine, leggera: non affatica il dispositivo';
    }
    va = (quieta ? avviaFerma() : avviaViva())
      .catch(e => {
        console.warn('città', e);
        if (D3) pulisci();
        velo.textContent = O.disegno
          ? 'La mappa non si è aperta: riprova fra un momento.'
          : 'La città non si è caricata: controlla la linea e riapri la mappa.';
        if (O.ko && quieta && !O.disegno) O.ko();
      })
      .then(() => {
        va = null;
      });
    return va;
  }
  async function avviaViva() {
    const [a, b] = await Promise.all([import('./diorama.js'), import('./dorea.js')]);
    Q = b;
    const q = Gra.motore(O.qualita, 'c-');
    D3 = await a.diorama(tela, {
      sopra: sop,
      qualita: q,
      bello: true,
      dpr: window.__c3dpr || 0,
      griglia: 0,
      incl: 0.86,
      svelto: 1,
      grafica: Gra.modo(),
      grado: Gra.grado(`c-${q}`),
      gradoNuovo: i => {
        if (Gra.modo() === 'auto' && !O.fps) Gra.impara(`c-${q}`, i);
      },
      quadro: posa,
      fps: O.fps || 0,
      foto: O.foto,
      perso: () => {
        if (!morto) rinasci();
      },
      // va a scatti: prima si alleggerisce, poi diventa una veduta ferma. Mai lasciare il dispositivo inchiodato
      lento: O.fps
        ? null
        : subito => {
            if (q === 'alta' && !subito) Gra.fatica('c-');
            else {
              Gra.troppo();
              avviso('Qui il 3D dal vivo andava a scatti: la città resta come veduta ferma.');
            }
            rinasci(60);
          }
    });
    if (!D3 || morto) {
      if (D3) D3.libera();
      D3 = null;
      if (!morto) {
        Gra.troppo();
        rinasci(60);
      }
      return;
    }
    await new Promise(r => requestAnimationFrame(() => setTimeout(r, 20)));
    C = Q.dorea(S.d3.ora, S.d3.meteo, q === 'bassa');
    D3.margini(O.margini ? O.margini() : [0, 0, 0, 0]);
    D3.campo(C, {nuovo: true, monta: O.monta !== false && !fermo, segni: [], neb: false});
    tutta(true);
    aggiorna();
    D3.anima(true);
    velo.classList.add('via');
    aiuto();
    vive();
  }
  async function avviaFerma() {
    const V_ = await import('./veduta.js');
    let o;
    if (O.disegno) {
      const f = S.fg,
        w = 104,
        h = (w * (f.h || 3)) / (f.w || 4);
      foglioV = f.v;
      S.ar = (f.h || 3) / (f.w || 4);
      Q = {
        W: w,
        H: h,
        alt: () => 0,
        casaA: () => null,
        cima: () => 0,
        davanti: (x, y) => [x, y],
        zona: () => '',
        NOMI: [],
        daLarg: p => [p[0] * w, p[1] * w],
        aLarg: p => [p[0] / w, p[1] / w],
        dorea: () => ({w, h, ora: '', meteo: '', ver: 1, velo: null, adombra() {}})
      };
      o = {iw: f.w || 4, ih: f.h || 3, img: () => f.src};
    } else {
      const [b, v] = await Promise.all([import('./dorea.js'), import('./veduta-dorea.js')]);
      Q = b;
      o = {
        foto: v.FOTO,
        alt: (x, y) => b.alt(cl(x, 0, b.W), cl(y, 0, b.H)),
        img: (ora, meteo) => v.IMG[(ora || 'giorno') + (meteo ? `-${meteo}` : '')] || v.IMG.giorno
      };
    }
    if (morto) return;
    D3 = V_.veduta(tela, Object.assign(o, {W: Q.W, H: Q.H, sopra: sop, quadro: posa}));
    C = Q.dorea(O.disegno ? '' : S.d3.ora, O.disegno ? '' : S.d3.meteo);
    D3.margini(O.margini ? O.margini() : [0, 0, 0, 0]);
    const D = D3;
    await D.mostra(o.img(C.ora, C.meteo));
    if (morto || D3 !== D) return;
    D3.campo(C);
    tutta(true);
    aggiorna();
    velo.classList.add('via');
    aiuto();
  }
  // una riga che spiega, e poi se ne va
  function avviso(t) {
    el.querySelectorAll('.c3h').forEach(e => e.remove());
    const h = document.createElement('div');
    h.className = 'c3h';
    h.setAttribute('role', 'status');
    h.textContent = t;
    el.appendChild(h);
    clearTimeout(avT);
    avT = setTimeout(() => {
      h.classList.add('via');
      setTimeout(() => h.remove(), 600);
    }, 9000);
  }
  // la gente e le cose dei posti arrivano un attimo dopo la città, così l'attesa non si allunga
  function vive() {
    const D = D3;
    import('./dorea-vita.js')
      .then(v =>
        setTimeout(
          () => {
            if (D3 !== D || !D3 || !C) return;
            V = v;
            D3.vita(V.vita(C, {poca: O.qualita === 'bassa', ferma: fermo}));
            arreda();
            if (scelto) vaiA(scelto);
          },
          O.monta === false ? 0 : 260
        )
      )
      .catch(e => console.warn('vita', e));
  }
  // davanti a ogni segnalino le sue cose: si rifanno solo quando un segnalino cambia posto o insegna
  function arreda() {
    if (!V || !D3) return;
    const L = S.P.map(p => {
        const [x, y] = dove(p.mp);
        return {
          id: p.id,
          x: +x.toFixed(2),
          y: +y.toFixed(2),
          t: p.ins || 'cartello',
          c: p.kc,
          fine: /^(conclusa|fallita)$/.test(p.ss || '')
        };
      })
        .filter(p => p.x > 0.3 && p.y > 0.3 && p.x < Q.W - 0.3 && p.y < Q.H - 0.3)
        .sort((a, b) => (a.id < b.id ? -1 : 1)),
      k = JSON.stringify(L);
    if (k === postiK) return;
    postiK = k;
    clearTimeout(agT);
    agT = setTimeout(
      () => {
        if (!D3 || !V) return;
        DV = V.posti(L);
        D3.aggiunte(DV);
        anello();
      },
      DV ? 120 : 0
    );
  }
  // la prima volta: come ci si muove
  function aiuto() {
    if (O.ruolo === 'tavolo' || O.monta === false) return;
    try {
      if (localStorage.getItem('eco-c3-aiuto')) return;
      localStorage.setItem('eco-c3-aiuto', '1');
    } catch (x) {
      return;
    }
    const h = document.createElement('div'),
      dito = matchMedia('(pointer:coarse)').matches,
      gira = quieta ? '' : dito ? ' e girare' : ', tasto destro per girare';
    h.className = 'c3h';
    h.setAttribute('role', 'status');
    h.textContent = dito
      ? `Un dito per spostarti, due per avvicinarti${gira}. Tocca un posto per aprirlo.`
      : `Trascina per spostarti, rotella per avvicinarti${gira}. Fai clic su un posto per aprirlo.`;
    el.appendChild(h);
    const via = () => {
      h.classList.add('via');
      setTimeout(() => h.remove(), 600);
    };
    setTimeout(via, 12000);
    el.addEventListener('pointerdown', () => setTimeout(via, 900), {once: true});
  }
  // si ricomincia da una tela nuova; chi continua a perdere il 3D passa alla veduta
  function pulisci() {
    const t = tela.cloneNode();
    tela.replaceWith(t);
    tela = t;
    if (D3) D3.libera();
    D3 = null;
    C = null;
    era = gEra = ombraK = postiK = '';
    DV = V = PM = null;
    alto = false;
    const b = el.querySelector('[data-c3=alto]');
    if (b) b.setAttribute('aria-pressed', 'false');
    NM.forEach(n => n.e.remove());
    NM = [];
    velo.classList.remove('via');
  }
  function rinasci(ms) {
    pulisci();
    if (++fuori === 3) Gra.troppo();
    if (fuori < 6) setTimeout(avvia, ms || 900);
  }
  function tutta(subito, dritta) {
    if (!D3) return;
    const K = D3.camera(),
      giro = dritta ? round(K.ty / (2 * PI)) * 2 * PI : K.ty,
      stretto = el.clientWidth < el.clientHeight * 0.9;
    if (O.disegno) {
      const a = D3.adatta(0, 0, null, 1, stretto),
        g = stretto && S.g ? dove([S.g.x, S.g.y]) : null;
      D3.guarda({x: g ? g[0] : a.x, y: g ? g[1] : a.z, d: a.d, subito});
      return;
    }
    const incl = alto ? 1.5 : stretto ? 1.16 : 0.86;
    // su un telefono in verticale si parte dalla città, non da tutto il foglio
    const pt = stretto
        ? [
            [19, 0, 2],
            [83, 0, 2],
            [19, 0, 56],
            [83, 0, 56]
          ]
        : null,
      a = D3.adatta(giro, incl, pt, pt ? 1.02 : 1);
    D3.guarda({x: a.x, y: a.z, d: a.d * (pt || quieta ? 1 : 0.92), giro, incl, subito});
  }
  function vola(x, y, d) {
    if (!D3) return;
    D3.guarda({x, y, d: d || (O.ruolo === 'pg' ? 21 : 26), incl: alto ? 1.5 : 0.74});
  }
  function fermati(p, ms, d) {
    vola(p[0], p[1], d);
    clearTimeout(fEra);
    fEra = setTimeout(() => {
      if (Date.now() - mano > ms) tutta();
    }, ms);
  }
  // ---- lo stato: segnalini, gruppo, ora
  function dati(o) {
    Object.assign(S, o);
    if (O.disegno && S.fg && foglioV && S.fg.v !== foglioV && !va) {
      foglioV = '';
      if (D3) {
        pulisci();
        avvia();
        return;
      }
    }
    if (D3 && C && velo.classList.contains('via')) aggiorna();
  }
  function aggiorna() {
    if (!D3 || !C) return;
    const d = S.d3 || {},
      k = `${d.ora || 'giorno'}|${d.meteo || ''}`;
    if (era && era !== k) {
      C.ora = d.ora || 'giorno';
      C.meteo = d.meteo || '';
      C.ver++;
      D3.campo(C, {nuovo: false, neb: !!C.velo});
    } else if (!era && (C.ora !== (d.ora || 'giorno') || C.meteo !== (d.meteo || ''))) {
      C.ora = d.ora || 'giorno';
      C.meteo = d.meteo || '';
      C.ver++;
      D3.campo(C, {nuovo: false});
    }
    era = k;
    segnalini();
    gruppo();
    arreda();
    const on = S.P.find(p => p.on),
      ok_ = on ? on.id : ind;
    if (ok_ !== scelto) {
      scelto = ok_;
      if (scelto) {
        chiudi();
        vaiA(scelto);
      }
    }
    anello();
    scrivi();
    setTimeout(spazio, 40);
    const L = d.velo
        ? S.P.filter(p => !p.dr)
            .map(p => dove(p.mp))
            .concat(S.g ? [dove([S.g.x, S.g.y])] : [])
        : null,
      ok = L ? JSON.stringify(L.map(p => p.map(v => round(v * 4)))) : '';
    if (ok !== ombraK) {
      ombraK = ok;
      C.adombra(L);
      D3.sguardo({neb: !!L, occhi: [], luci: [], subito: true});
    }
    D3.sveglia();
  }
  // ---- il posto scelto: ci si va, girando quel tanto che basta per vedere la facciata, e la scheda non lo copre
  function vaiA(id) {
    const b = PN.get(id);
    if (!b || !D3) return;
    const K = D3.camera(),
      w = DV && DV.dove[id],
      c = w ? w.o : [b.x, b.y],
      st = el.clientWidth < 640,
      g = w ? cl(w.r > PI ? w.r - 2 * PI : w.r, -0.9, 0.9) * 0.75 : 0,
      largo = /^(tempio|piazza|porta|molo|acqua|bosco|campi)$/.test(b.p.ins) ? 1.35 : 1;
    D3.guarda({
      x: (b.x + c[0]) / 2,
      y: (b.y + c[1]) / 2,
      d: (st ? 19 : 20) * largo,
      giro: g + round((K.ty - g) / (2 * PI)) * 2 * PI,
      incl: alto ? 1.5 : 0.82
    });
    if (O.ruolo !== 'tavolo') mano = Date.now();
    spazio();
  }
  // sul tablet in mezzo al tavolo: chi tocca un posto lo mostra a tutti per qualche secondo
  let ind = '',
    indT = 0;
  function indica(id) {
    if (!PN.has(id)) return;
    ind = scelto = id;
    sopra(id);
    vaiA(id);
    anello();
    clearTimeout(indT);
    indT = setTimeout(() => {
      ind = scelto = '';
      sopra(null);
      anello();
      if (Date.now() - mano > 12000) tutta();
    }, 14000);
  }
  function anello() {
    if (!D3 || tr) return;
    const b = scelto && PN.get(scelto),
      w = b && DV && DV.dove[scelto],
      c = b && (w ? w.o : [b.x, b.y]);
    D3.zone(c ? [{t: 'sfera', x: c[0], y: c[1], r: 1.5, tinta: 'radioso', a: 0.8}] : []);
  }
  function spazio() {
    if (!D3 || O.margini || !el.isConnected) return;
    const h = el.closest('.mpw'),
      p = h && h.querySelector('.mpop'),
      w = el.clientWidth,
      a = el.clientHeight;
    let m = [0, 0, 0, 0];
    if (p && w && a) {
      const q = p.getBoundingClientRect(),
        e = el.getBoundingClientRect();
      m = q.width > w * 0.6 ? [0.2, 0, cl((e.bottom - q.top) / a, 0, 0.6), 0] : [0, 0, 0, cl((q.right - e.left) / w, 0, 0.45)];
    }
    if (JSON.stringify(m) !== JSON.stringify(PM)) {
      PM = m;
      D3.margini(m, true);
    }
  }
  // ---- l'elenco dei luoghi: un tocco e ci sei; le frecce fanno il giro
  const GRUPPI = ['luoghi', 'fede', 'attivita', 'missioni', 'personaggi', 'fazioni', 'mostri', 'oggetti', 'altro'],
    ordine = () => S.P.slice().sort((a, b) => GRUPPI.indexOf(a.c) - GRUPPI.indexOf(b.c) || alfa(a.t, b.t)),
    segno = p => (p.ins ? iconaInsegna(p.ins, p) : icon(p.k || p.c));
  function scrivi() {
    if (!barra) return;
    barra.hidden = !S.P.length || el.classList.contains('pick');
    const t = barra.querySelector('.t'),
      p = scelto && S.P.find(q => q.id === scelto),
      h = p ? `${segno(p)}<span>${esc(p.t)}</span>` : `${icon('luoghi')}<span>Luoghi</span><small>${S.P.length}</small>`;
    if (t.__h !== h) {
      t.__h = h;
      t.innerHTML = h;
    }
    barra.querySelectorAll('.f').forEach(b => {
      b.hidden = S.P.length < 2;
      b.style.display = b.hidden ? 'none' : '';
    });
    if (!foglio_.hidden) elenco();
  }
  function elenco() {
    let g = '',
      h = '';
    ordine().forEach(p => {
      if (p.c !== g) {
        g = p.c;
        h += `<h4>${esc(p.cn || '')}</h4>`;
      }
      h +=
        `<button type="button" data-c3v="${esc(p.id)}" class="` +
        (p.on ? 'on ' : '') +
        (p.dr ? 'dr ' : '') +
        (/^(conclusa|fallita)$/.test(p.ss || '') ? 'fi' : '') +
        `" style="--k:${p.kc || '#e3c77a'}"><i>${segno(p)}</i><span>${esc(p.t)}` +
        (p.dr ? '<small>bozza, la vedi solo tu</small>' : p.nw ? '<small>appena scoperto</small>' : '') +
        '</span></button>';
    });
    if (foglio_.__h !== h) {
      foglio_.__h = h;
      foglio_.innerHTML = h;
    }
  }
  // la pagina si ridisegna sotto l'elenco aperto: resta dov'era
  if (foglio_)
    foglio_.addEventListener(
      'scroll',
      () => {
        if (el.isConnected) scorre = foglio_.scrollTop;
      },
      {passive: true}
    );
  function chiudi() {
    if (!foglio_ || foglio_.hidden) return;
    foglio_.hidden = true;
    barra.querySelector('.t').setAttribute('aria-expanded', 'false');
  }
  function giro(v) {
    const L = ordine();
    if (!L.length || !O.pin) return;
    const i = L.findIndex(p => p.id === scelto);
    O.pin(L[i < 0 ? (v > 0 ? 0 : L.length - 1) : (i + v + L.length) % L.length].id);
  }
  // ---- che posto c'è sotto il dito: il raggio cade sui tetti, poi per strada
  const stessa = (a, b) => !!a && !!b && a.c === b.c && a.n === b.n;
  function sotto(px, py) {
    if (!D3 || !Q) return null;
    const r = D3.mira(px, py);
    if (!r || r.d[1] >= -0.02) return null;
    let t = max(0, (8 - r.o[1]) / r.d[1]),
      K = null,
      x = 0,
      z = 0;
    for (let i = 0; i < 420; i++, t += 0.12) {
      x = r.o[0] + r.d[0] * t;
      z = r.o[2] + r.d[2] * t;
      const y = r.o[1] + r.d[1] * t;
      if (x < 0 || z < 0 || x > Q.W || z > Q.H) {
        if (y < -0.3) return null;
        continue;
      }
      if (y <= Q.alt(x, z) + 0.02) break;
      if (y < 5 || r.o[1] < 8) {
        const k = Q.casaA(x, z, 0);
        if (k && y <= k.y1 + (k.c === 'cattedrale' ? 1 : 0.25)) {
          K = k;
          break;
        }
      }
    }
    let best = null,
      bd = K ? 1e9 : 1.5;
    for (const [id, b] of PN) {
      if (b.casa === undefined) b.casa = Q.casaA(b.x, b.y, 1.1);
      const w = DV && DV.dove[id];
      let d = 1e9;
      if (K) {
        if (stessa(K, b.casa)) d = hypot(b.x - x, b.y - z);
      } else d = min(hypot(b.x - x, b.y - z), w ? hypot(w.o[0] - x, w.o[1] - z) : 1e9) - (b.p.ins === 'piazza' ? 1 : 0);
      if (d < bd) {
        bd = d;
        best = id;
      }
    }
    return best;
  }
  function segnalini() {
    const vis = new Set();
    S.P.forEach(p => {
      vis.add(p.id);
      let b = PN.get(p.id);
      if (!b) {
        const e = document.createElement('button');
        e.type = 'button';
        seg.appendChild(e);
        b = {e};
        PN.set(p.id, b);
        e.addEventListener('click', ev => {
          ev.stopPropagation();
          if (e.__mosso) {
            e.__mosso = false;
            return;
          }
          if (O.pin) O.pin(p.id);
          else if (O.ruolo === 'tavolo') indica(p.id);
        });
        spingi(e, p.id);
      }
      const [x, y] = dove(p.mp);
      if (b.x !== x || b.y !== y) b.casa = undefined;
      b.x = x;
      b.y = y;
      b.h = Q.cima(x, y) + 0.25;
      b.p = p;
      const c = `c3p k-${esc(p.c)}` + (p.dr ? ' dr' : '') + (p.nw ? ' nw' : '') + (p.on ? ' on' : '') + (p.ss ? ` s-${esc(p.ss)}` : '');
      if (b.c !== c) {
        b.c = c;
        b.e.className = c + (b.muto ? ' muto' : '') + (b.mini ? ' mini' : '');
      }
      const h = `<i>${segno(p)}</i><span>${esc(p.t)}</span>`;
      if (b.hh !== h) {
        b.hh = h;
        b.e.innerHTML = h;
        b.e.setAttribute('aria-label', p.t);
        b.w = 0;
      }
      b.e.style.setProperty('--k', p.kc || '#e3c77a');
    });
    for (const [k, b] of PN)
      if (!vis.has(k)) {
        b.e.remove();
        PN.delete(k);
      }
    if (!NM.length)
      NM = Q.NOMI.map(n => {
        const e = document.createElement('div');
        e.className = `c3n ${n.k}`;
        e.textContent = n.n;
        seg.prepend(e);
        return {e, x: n.x, y: n.y, k: n.k, h: Q.alt(cl(n.x, 0, Q.W), cl(n.y, 0, Q.H)) + (n.k === 'f' ? 2.6 : 0.2)};
      });
    // un nome che è già su un segnalino non si scrive due volte
    const nt = t =>
        String(t || '')
          .toLowerCase()
          .replace(/[^a-zà-ù]+/g, ' ')
          .replace(/\b(il|lo|la|i|gli|le|di|del|della|dell|a|al)\b/g, '')
          .replace(/\s+/g, ' ')
          .trim(),
      TT = new Set(S.P.map(p => nt(p.t)));
    NM.forEach(n => {
      n.no = TT.has(nt(n.e.textContent));
    });
  }
  // le quattro miniature stanno in strada, davanti al posto dove le ha messe il master
  function gruppo() {
    const g = S.g;
    if (!g || !O.PG) {
      D3.pedine([]);
      return;
    }
    const p = dove([g.x, g.y]),
      k = p.map(v => v.toFixed(1)).join();
    if (k === gEra) return;
    const primo = !gEra;
    gEra = k;
    const L = [];
    O.PG.forEach((q, i) => {
      const z = Q.davanti(p[0] + [0, 1.2, -1.2, 0.1][i % 4], p[1] + [1, 0.2, 0.3, -0.9][i % 4], (a, b) =>
        L.some(l => hypot(l.x + 0.75 - a, l.y + 0.75 - b) < 1.2)
      );
      L.push({
        id: `pg:${q.id}`,
        x: z[0] - 0.75,
        y: z[1] - 0.75,
        s: 1.5,
        lato: 'pg',
        col: q.accent,
        img: `ritratti/${q.id}.webp`,
        sigla: (q.short || '?')[0],
        eti: '',
        vita: 1
      });
    });
    D3.pedine(L);
    if (!primo && O.ruolo === 'pg') vola(p[0], p[1], 19);
    else if (!primo && O.ruolo === 'tavolo') fermati(p, 12000, 24);
  }
  // ---- a ogni quadro: segnalini e nomi al loro posto; le scritte che si pestano si nascondono
  let nq = 0;
  function posa(ultimo) {
    if (!D3 || !Q) return;
    const w = tela.clientWidth,
      h = tela.clientHeight,
      vic = [],
      lista = [...PN.values()];
    for (const b of lista) {
      const q = D3.proietta(b.x, b.h, b.y);
      if (!q || q[0] < -60 || q[0] > w + 60 || q[1] < -30 || q[1] > h + 90) {
        if (b.tr !== '-') {
          b.tr = '-';
          b.e.style.visibility = 'hidden';
        }
        b.q = null;
        continue;
      }
      b.q = q;
      const s = cl(q[2] / 17, O.ruolo === 'tavolo' ? 0.86 : 0.72, 1.12),
        tr_ = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%) scale(${s.toFixed(2)})`;
      b.s = s;
      if (b.tr !== tr_) {
        b.tr = tr_;
        b.e.style.visibility = '';
        b.e.style.transform = tr_;
      }
    }
    {
      const L = (O.PG || []).map(q => D3.pos(`pg:${q.id}`)).filter(Boolean),
        q = L.length
          ? D3.proietta(
              L.reduce((a, p) => a + p[0], 0) / L.length,
              Q.alt(cl(L[0][0], 0, Q.W), cl(L[0][1], 0, Q.H)) + 2.5,
              L.reduce((a, p) => a + p[1], 0) / L.length
            )
          : null,
        on = q && q[2] < (quieta ? 24 : 38) && !O.disegno;
      GR.style.opacity = on ? 1 : 0;
      if (on) GR.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%)`;
    }
    for (const n of NM) {
      if (n.no) {
        n.e.style.opacity = 0;
        continue;
      }
      const q = D3.proietta(n.x, n.h, n.y),
        pic = q ? q[2] : 0,
        si = q && (n.k === 'v' ? pic > 15 : n.k === 'p' ? pic > 12 : pic > 6) && q[0] > 30 && q[0] < w - 30 && q[1] > 14 && q[1] < h - 6;
      n.e.style.opacity = si ? '' : 0;
      if (si)
        n.e.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) scale(${cl(pic / 16, 0.8, 1.5).toFixed(2)})`;
    }
    if (nq++ % 6 && ultimo !== true) return;
    const peso = b =>
      b.p.on ? 0 : b.p.nw ? 1 : b.p.c === 'missioni' ? 2 : b.p.c === 'luoghi' || b.p.c === 'fede' ? 3 : b.p.c === 'attivita' ? 4 : 5;
    lista.sort((a, b) => peso(a) - peso(b) || (a.p.id < b.p.id ? -1 : 1));
    // chi sta sopra un altro si fa piccolo, e da lontano parlano solo i posti principali
    const IC_ = [];
    for (const b of lista) {
      if (!b.q) continue;
      const x = b.q[0],
        y = b.q[1] - 28 * b.s,
        m = !b.p.on && !b.su && IC_.some(o => hypot(o[0] - x, o[1] - y) < (b.mini ? 33 : 27) * b.s);
      if (!m) IC_.push([x, y, b]);
      if (m !== !!b.mini) {
        b.mini = m;
        b.e.classList.toggle('mini', m);
      }
    }
    for (const b of lista) {
      if (!b.q) continue;
      if (!b.w) {
        b.muto = false;
        b.e.classList.remove('muto');
        const z = b.e.querySelector('span');
        b.w = z ? z.offsetWidth : 80;
      }
      const x = b.q[0],
        y = b.q[1] - 58 * b.s,
        r = [x - (b.w / 2) * b.s - 3, y - 14 * b.s, x + (b.w / 2) * b.s + 3, y + 14 * b.s],
        lont = b.q[2] < (w < 700 ? 11.5 : 15) && peso(b) > 3,
        m =
          !b.p.on &&
          (b.mini ||
            lont ||
            vic.some(v => r[0] < v[2] && r[2] > v[0] && r[1] < v[3] && r[3] > v[1]) ||
            IC_.some(o => o[2] !== b && o[0] > r[0] - 9 && o[0] < r[2] + 9 && o[1] > r[1] - 9 && o[1] < r[3] + 9));
      if (!m) vic.push(r);
      if (m !== !!b.muto) {
        b.muto = m;
        b.e.classList.toggle('muto', m);
      }
    }
  }
  // ---- le mani: trascinare, pizzicare, girare; il master sposta il gruppo e i segnalini
  let PT = new Map(),
    pin = null,
    moss = 0,
    tr = null;
  const unita = () => {
    const K = D3.camera();
    return (2 * tan(0.28) * K.d) / max(1, tela.clientHeight);
  };
  function sposta(dx, dy) {
    if (quieta) {
      D3.trascina(dx, dy);
      return;
    }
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
  const libero = e => !e.target.closest('.c3b,.c3l,.c3e');
  let colpo = null,
    attesa = 0,
    suT = 0;
  function mani() {
    el.addEventListener('contextmenu', e => {
      if (libero(e)) e.preventDefault();
    });
    el.addEventListener('pointerdown', e => {
      if (!D3 || !libero(e)) return;
      chiudi();
      const b = e.target.closest('.c3p');
      if (b && O.mobili && O.mobili()) return;
      PT.set(e.pointerId, {x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, b: e.button, p: !!b});
      moss = 0;
      mano = Date.now();
      if (PT.size === 2) {
        tr = null;
        for (const id of PT.keys())
          try {
            el.setPointerCapture(id);
          } catch (x) {}
        const [a, c] = [...PT.values()];
        pin = {d: hypot(a.x - c.x, a.y - c.y), a: atan2(c.y - a.y, c.x - a.x), cx: (a.x + c.x) / 2, cy: (a.y + c.y) / 2};
        return;
      }
      if (b) return;
      const h = D3.tocca(e.clientX, e.clientY);
      if (O.gruppo && e.button === 0 && h && h.p) tr = {g: 1};
    });
    el.addEventListener('pointermove', e => {
      const p = PT.get(e.pointerId);
      if (!p || !D3) {
        if (D3 && e.pointerType === 'mouse' && !e.buttons && !ind && Date.now() - suT > 70) {
          suT = Date.now();
          sopra(
            libero(e) && !el.classList.contains('pick') && !(O.mobili && O.mobili())
              ? e.target.closest('.c3p') || sotto(e.clientX, e.clientY)
              : null
          );
        }
        return;
      }
      const dx = e.clientX - p.x,
        dy = e.clientY - p.y;
      p.x = e.clientX;
      p.y = e.clientY;
      const v = moss;
      moss = max(moss, hypot(p.x - p.x0, p.y - p.y0));
      mano = Date.now();
      const K = D3.camera();
      if (pin && PT.size >= 2) {
        const [a, b] = [...PT.values()],
          d = hypot(a.x - b.x, a.y - b.y),
          an = atan2(b.y - a.y, b.x - a.x),
          cx = (a.x + b.x) / 2,
          cy = (a.y + b.y) / 2;
        if (quieta) {
          D3.zooma(max(20, d) / pin.d, cx, cy);
          D3.trascina(cx - pin.cx, cy - pin.cy);
          pin = {d: max(20, d), a: an, cx, cy};
          return;
        }
        let da = an - pin.a;
        if (da > PI) da -= 2 * PI;
        if (da < -PI) da += 2 * PI;
        K.td = (K.td * pin.d) / max(20, d);
        K.d += (K.td - K.d) * 0.6;
        K.ty -= da;
        K.y = K.ty;
        sposta(cx - pin.cx, cy - pin.cy);
        pin = {d, a: an, cx, cy};
        return;
      }
      if (moss < 6) return;
      if (v < 6) {
        if (!ind) sopra(null);
        try {
          el.setPointerCapture(e.pointerId);
        } catch (x) {}
      }
      if (tr) {
        const h = D3.tocca(e.clientX, e.clientY);
        if (h) {
          tr.x = h.x;
          tr.y = h.y;
          D3.zone([{t: 'sfera', x: h.x, y: h.y, r: 1.4, tinta: 'radioso'}]);
        }
        return;
      }
      if (!quieta && (p.b === 2 || p.b === 1 || e.ctrlKey || e.shiftKey)) {
        K.ty -= dx * 0.006;
        K.tp = cl(K.tp + dy * 0.005, 0.35, 1.52);
        K.y = K.ty;
        K.p = K.tp;
        D3.sveglia();
      } else sposta(dx, dy);
    });
    const fine = e => {
      const p = PT.get(e.pointerId);
      if (!p || !D3) return;
      PT.delete(e.pointerId);
      const due = !!pin;
      if (PT.size < 2) pin = null;
      const t = tr;
      tr = null;
      if (t) {
        anello();
        if (t.x != null && moss >= 6 && e.type === 'pointerup') {
          O.gruppo(foglio(t.x, t.y));
          return;
        }
      }
      if (PT.size || due || moss >= 6 || p.p || p.b || e.type !== 'pointerup') return;
      tocco(e.clientX, e.clientY);
    };
    el.addEventListener('pointerup', fine);
    el.addEventListener('pointercancel', fine);
    el.addEventListener('pointerleave', e => {
      if (e.pointerType === 'mouse' && !ind) sopra(null);
    });
    el.addEventListener(
      'wheel',
      e => {
        if (!D3 || e.target.closest('.c3e')) return;
        e.preventDefault();
        mano = Date.now();
        const K = D3.camera(),
          k = Math.exp(cl(e.deltaY, -120, 120) * 0.0016),
          h = quieta ? null : D3.tocca(e.clientX, e.clientY);
        if (quieta) {
          D3.zooma(1 / k, e.clientX, e.clientY, true);
          return;
        }
        const v = K.td;
        K.td *= k;
        D3.limiti();
        if (h) {
          const q = 1 - K.td / v;
          K.tx += (h.x - K.tx) * q;
          K.tz += (h.y - K.tz) * q;
        }
        D3.limiti();
        D3.sveglia();
      },
      {passive: false}
    );
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape' && foglio_ && !foglio_.hidden) {
        chiudi();
        e.stopPropagation();
        return;
      }
      if (!D3 || !libero(e)) return;
      const k = e.key,
        K = D3.camera();
      if (k === '+' || k === '-') {
        K.td *= k === '+' ? 0.85 : 1.18;
        D3.limiti();
        D3.sveglia();
      } else if (/^Arrow/.test(k))
        sposta(k === 'ArrowLeft' ? 60 : k === 'ArrowRight' ? -60 : 0, k === 'ArrowUp' ? 60 : k === 'ArrowDown' ? -60 : 0);
      else return;
      e.preventDefault();
    });
  }
  // il mouse sopra una casa col segnalino: si accende il suo nome
  let suId = '';
  function sopra(q) {
    const id = !q ? '' : typeof q === 'string' ? q : ([...PN].find(([, b]) => b.e === q) || [''])[0];
    if (id === suId) return;
    const a = PN.get(suId),
      b = PN.get(id);
    suId = id;
    if (a) {
      a.su = 0;
      a.e.classList.remove('su');
    }
    if (b) {
      b.su = 1;
      b.e.classList.add('su');
    }
    el.classList.toggle('mano', !!b);
  }
  // un tocco apre il posto che c'è lì; due tocchi nello stesso punto avvicinano
  function tocco(px, py) {
    const h = D3.tocca(px, py),
      pk = el.classList.contains('pick'),
      agg = O.mobili && O.mobili();
    if (!pk && !agg) {
      const c = colpo;
      colpo = {t: Date.now(), x: px, y: py};
      if (c && Date.now() - c.t < 330 && hypot(c.x - px, c.y - py) < 32) {
        colpo = null;
        clearTimeout(attesa);
        attesa = 0;
        if (quieta) D3.zooma(1.9, px, py, true);
        else if (h) {
          const K = D3.camera();
          D3.guarda({x: K.tx + (h.x - K.tx) * 0.75, y: K.tz + (h.y - K.tz) * 0.75, d: max(9, K.td * 0.55)});
        }
        return;
      }
      const id = !(h && h.p) && sotto(px, py);
      if (id) {
        if (O.pin) O.pin(id);
        else if (O.ruolo === 'tavolo') indica(id);
        return;
      }
    }
    if (!h || !O.suolo) return;
    const fa = () => {
      attesa = 0;
      O.suolo(foglio(h.x, h.y), [h.x, h.y], h.p);
    };
    if (pk || agg || O.ruolo !== 'master') fa();
    else {
      clearTimeout(attesa);
      attesa = setTimeout(fa, 300);
    }
  }
  // il master trascina un segnalino per metterlo al suo posto
  function spingi(e, id) {
    let g = null;
    e.addEventListener('pointerdown', ev => {
      if (!O.segnalino || !O.mobili || !O.mobili()) return;
      ev.stopPropagation();
      g = {x: ev.clientX, y: ev.clientY, m: 0};
      try {
        e.setPointerCapture(ev.pointerId);
      } catch (x) {}
    });
    e.addEventListener('pointermove', ev => {
      if (!g || !D3) return;
      g.m = max(g.m, hypot(ev.clientX - g.x, ev.clientY - g.y));
      if (g.m < 5) return;
      const b = PN.get(id),
        h = D3.tocca(ev.clientX, ev.clientY + 14);
      if (b && h) {
        b.casa = undefined;
        b.x = h.x;
        b.y = h.y;
        b.h = Q.cima(h.x, h.y) + 0.25;
        D3.sveglia();
      }
    });
    e.addEventListener('pointerup', () => {
      if (!g) return;
      const m = g.m;
      g = null;
      if (m < 5) return;
      e.__mosso = true;
      setTimeout(() => {
        e.__mosso = false;
      }, 300);
      const b = PN.get(id);
      if (b) O.segnalino(id, [b.x, b.y]);
    });
  }
  mani();
  el.addEventListener('click', e => {
    const v = e.target.closest('[data-c3v]');
    if (v && D3) {
      const id = v.dataset.c3v;
      chiudi();
      if (id === scelto) vaiA(id);
      else if (O.pin) O.pin(id);
      return;
    }
    const b = e.target.closest('[data-c3]');
    if (!b || !D3) return;
    const k = b.dataset.c3;
    mano = Date.now();
    if (k === 'elenco') {
      const ap = foglio_.hidden;
      foglio_.hidden = !ap;
      b.setAttribute('aria-expanded', ap);
      if (ap) {
        elenco();
        foglio_.scrollTop = scorre = 0;
      }
      return;
    }
    if (k === 'prima' || k === 'dopo') {
      giro(k === 'dopo' ? 1 : -1);
      return;
    }
    if (k === 'pieno') {
      O.pieno();
      return;
    }
    if (k === 'vivo') {
      Gra.scegliVivo(quieta);
      fuori = 0;
      pulisci();
      avvia();
      return;
    }
    if (k === 'centro') {
      if (ind) {
        ind = scelto = '';
        sopra(null);
        anello();
      }
      tutta(false, true);
    } else if (k === 'alto') {
      alto = !alto;
      b.setAttribute('aria-pressed', alto);
      D3.guarda({incl: alto ? 1.5 : 0.86});
    } else if (k === 'gira') {
      const K = D3.camera();
      D3.guarda({giro: (round(K.ty / (PI / 2)) * PI) / 2 + PI / 2});
    } else if (k === 'gruppo' && S.g) {
      const p = dove([S.g.x, S.g.y]);
      vola(p[0], p[1]);
    }
  });
  // quando non si vede si ferma; se resta chiusa a lungo libera la memoria del dispositivo
  let via = 0;
  const tm = setInterval(() => {
    if (!D3) return;
    const su = el.isConnected && !document.hidden && el.clientWidth > 0;
    if (su) {
      via = 0;
      D3.anima(true);
    } else {
      D3.anima(false);
      if (!via) via = Date.now();
      else if (Date.now() - via > (O.ruolo === 'master' ? 300000 : 70000) && !document.hidden) {
        pulisci();
        via = 0;
      }
    }
  }, 900);
  return {
    el,
    dati,
    avvia,
    tutta,
    vola,
    dove: mp => (D3 ? dove(mp) : null),
    foglio,
    zona: (x, y) => (Q ? Q.zona(x, y) : 'vicoli'),
    citta: () => Q,
    ferma: () => quieta,
    pronta: () => !!(D3 && C && velo.classList.contains('via')),
    D: () => D3,
    // guarda un posto per un po', poi torna a tutta la città
    mostra(mp, ms) {
      if (D3 && C && mp) fermati(dove(mp), ms || 9000, 27);
    },
    occupata: () => PT.size > 0,
    prendi(on) {
      el.classList.toggle('pick', !!on);
      if (on) chiudi();
      scrivi();
    },
    misura() {
      if (D3) {
        if (O.margini) D3.margini(O.margini());
        D3.misura();
      }
    },
    entra(host) {
      if (el.parentNode !== host) {
        host.appendChild(el);
        if (foglio_ && !foglio_.hidden) foglio_.scrollTop = scorre;
      }
      avvia();
      if (D3) {
        D3.misura();
        D3.sveglia();
        setTimeout(() => {
          if (D3) D3.misura();
          spazio();
        }, 60);
      }
    },
    libera() {
      morto = true;
      clearInterval(tm);
      if (D3) D3.libera();
      D3 = null;
      el.remove();
    }
  };
}
