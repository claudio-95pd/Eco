// La quiete: niente si muove per sempre. Quando nessuno tocca e niente cambia da un po', le animazioni senza fine si fermano dove sono:
// un telefono o un tablet posato sul tavolo per quattro ore non deve scaldare. Al primo tocco, o alla prima novità che si anima, tutto riparte.
// Qui si guarda anche se il dispositivo ha il fiato corto: se mentre si scorre troppi quadri arrivano in ritardo, la pagina si veste più leggera (grafica.js).
import {modo, lieve, vesti, fatica} from './grafica.js';

const ATTESA = {bella: 300e3, auto: 60e3, fluida: 5e3};
let ultimo = performance.now(),
  sveglio = true,
  orologio = 0,
  ferme = [];

const senzaFine = a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity;

function guarda() {
  orologio = 0;
  const manca = ATTESA[modo()] - (performance.now() - ultimo);
  // un'occhiata ogni cinque secondi, perché la scelta della grafica può cambiare nel frattempo
  if (manca > 0) orologio = setTimeout(guarda, Math.min(5000, manca + 50));
  else {
    sveglio = false;
    ferme = document.getAnimations ? document.getAnimations().filter(senzaFine) : [];
    ferme.forEach(a => a.pause());
  }
}

export function sveglia() {
  ultimo = performance.now();
  if (!sveglio) {
    sveglio = true;
    ferme.forEach(a => {
      if (a.playState === 'paused') a.play();
    });
    ferme = [];
  }
  if (!orologio) guarda();
}

// il fiato: per un secondo si contano i quadri arrivati tardi. Servono almeno due secondi buoni di movimento prima di decidere
let quadri = 0,
  tardi = 0,
  conta = false;
export function respira() {
  if (conta || lieve() || modo() !== 'auto' || window.__grafica != null) return;
  conta = true;
  const fine = performance.now() + 1000;
  let prima = 0;
  const passo = t => {
    if (prima) {
      quadri++;
      if (t - prima > 29) tardi++;
    }
    prima = t;
    if (t < fine && !document.hidden) return requestAnimationFrame(passo);
    conta = false;
    if (quadri + tardi < 120) return;
    if (tardi / quadri > 0.4) {
      fatica('u-');
      vesti();
    }
    quadri = tardi = 0;
  };
  requestAnimationFrame(passo);
}

vesti();
['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(e => addEventListener(e, sveglia, {passive: true, capture: true}));
// un'animazione senza fine che nasce durante la quiete vuol dire che è successo qualcosa
document.addEventListener(
  'animationstart',
  () => {
    if (!sveglio) sveglia();
  },
  true
);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) sveglia();
});
addEventListener('scroll', respira, {passive: true, capture: true});
sveglia();
