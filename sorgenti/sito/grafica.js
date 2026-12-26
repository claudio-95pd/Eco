// quanto è ricca la grafica 3D su questo dispositivo: la scelta e quello che si è imparato restano qui, per i campi di battaglia e per Dorea.
// modo: 'auto' (si adatta da sola) · 'bella' (tutto acceso) · 'fluida' (il minimo indispensabile)
const L = (k, v) => {
  try {
    if (v === undefined) return localStorage.getItem(k);
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch (e) {}
  return null;
};
export const MODI = [
  ['auto', 'Automatica', 'Si adatta da sola a questo dispositivo.'],
  ['bella', 'Più bella', 'Sempre al massimo, anche se va più lenta.'],
  ['fluida', 'Più fluida', 'Meno dettagli: per i dispositivi che faticano.']
];
export const modo = () => {
  const m = L('eco-grafica');
  return m === 'bella' || m === 'fluida' ? m : 'auto';
};
export function scegliModo(m) {
  L('eco-grafica', m === 'auto' ? null : m);
  ['', 'c-', 'v-', 'u-'].forEach(k => {
    L(`eco-leggera${k}`, null);
    L(`eco-grado-${k}alta`, null);
    L(`eco-grado-${k}bassa`, null);
  });
  vesti();
}
// da che gradino ripartire, senza rifare ogni volta la prova
export const grado = q => {
  const g = L(`eco-grado-${q}`);
  return g == null || g === '' ? null : Math.max(0, Math.min(3, +g || 0));
};
export const impara = (q, i) => L(`eco-grado-${q}`, String(i));
// chi non ce la fa neanche al gradino più basso passa alla grafica leggera, per una settimana: poi si riprova. dove: '' i campi, 'c-' la città
export const leggera = dove => {
  const t = +L(`eco-leggera${dove || ''}`) || 0;
  return t > 0 && Date.now() - t < 7 * 864e5;
};
export const fatica = dove => L(`eco-leggera${dove || ''}`, String(Date.now()));
const memoria = () => navigator.deviceMemory || 8;
// che motore serve: 'alta' o 'bassa'
export function motore(q, dove) {
  if (q === 'bassa') return 'bassa';
  const m = modo();
  if (m === 'bella') return 'alta';
  return m === 'fluida' || leggera(dove) || memoria() <= 3 ? 'bassa' : 'alta';
}
// la pagina intera, non solo il 3D: «lieve» toglie sfondi animati, trame, ombre e sfocature a chi fatica (quiete.js se ne accorge) o l'ha chiesto. Le cornici e i colori restano
export const lieve = () => modo() === 'fluida' || (modo() === 'auto' && (leggera('u-') || memoria() <= 2));
export const vesti = () => document.documentElement.classList.toggle('lieve', lieve());
export const seguente = () => {
  const K = MODI.map(m => m[0]);
  scegliModo(K[(K.indexOf(modo()) + 1) % K.length]);
};
export const nome = () => MODI.find(m => m[0] === modo())[1].toLowerCase() + (modo() === 'auto' && lieve() ? ', leggera' : '');
// che cosa disegna su questo dispositivo: il nome della scheda, e se il browser sta facendo tutto a mano (lento: succede quando l'accelerazione è spenta)
let S = null;
export function scheda() {
  if (S) return S;
  S = {ok: false, nome: '', finta: false};
  try {
    const g = document.createElement('canvas').getContext('webgl2');
    if (g) {
      const e = g.getExtension('WEBGL_debug_renderer_info'),
        t = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || ''),
        m = /^ANGLE \([^,]*, (?:ANGLE Metal Renderer: )?(.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*|, .*)?\)$/i.exec(t);
      S = {ok: true, nome: (m ? m[1] : t).slice(0, 60), finta: /swiftshader|llvmpipe|softpipe|basic render|software/i.test(t)};
      const x = g.getExtension('WEBGL_lose_context');
      if (x) x.loseContext();
    }
  } catch (e) {}
  return S;
}
// Dorea dal vivo, o come veduta ferma (veduta.js)? Decide chi tocca il tasto; altrimenti i tablet partono dalla veduta, e anche chi dal vivo è andato a scatti
export const scelta = () => L('eco-c3-vivo');
export function scegliVivo(si) {
  L('eco-c3-vivo', si ? '1' : '0');
  if (si) L('eco-leggerav-', null);
}
export const troppo = () => {
  L('eco-c3-vivo', null);
  fatica('v-');
};
export function vivo(ruolo, gl) {
  if (!gl) return false;
  const s = scelta();
  if (s === '1') return true;
  if (s === '0' || modo() === 'fluida' || leggera('v-') || (window.__grafica == null && scheda().finta)) return false;
  if (modo() === 'bella') return true;
  return ruolo === 'pg' || !matchMedia('(pointer:coarse)').matches;
}
export const COME_ACCENDERLA = 'nelle impostazioni del browser attiva «Usa accelerazione grafica quando disponibile», poi riaprilo';
L('eco-campo-leggero', null); // il vecchio segno di «dispositivo lento»: lo metteva anche a chi andava benissimo
