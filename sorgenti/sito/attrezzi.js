// Gli attrezzi che servono a tutti: una copia sola per tutta l'app.

const ENTITA = {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'};
// un testo di chiunque, reso innocuo prima di finire in una pagina
export const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ENTITA[c]);

export const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

// la memoria di questo dispositivo: in una finestra privata può mancare, e allora si fa senza
export const LS = {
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

// l'ordine alfabetico italiano: preparare le regole della lingua costa, quindi lo si fa una volta e solo se serve
let ordine = null;
export const alfa = (a, b) => (ordine || (ordine = new Intl.Collator('it'))).compare(a || '', b || '');

// un'immagine rimpicciolita finché pesa meno di così: a ogni giro un po' più piccola e un po' più compressa. fondo: il colore sotto le parti trasparenti
export async function riduci(file, {lato = 1280, peso = 300000, q = 0.78, fondo = ''} = {}) {
  const b = await createImageBitmap(file),
    c = document.createElement('canvas'),
    x = c.getContext('2d');
  let url = '';
  for (let i = 0; i < 7; i++) {
    const k = Math.min(1, lato / Math.max(b.width, b.height));
    c.width = Math.max(1, Math.round(b.width * k));
    c.height = Math.max(1, Math.round(b.height * k));
    if (fondo) {
      x.fillStyle = fondo;
      x.fillRect(0, 0, c.width, c.height);
    }
    x.drawImage(b, 0, 0, c.width, c.height);
    url = c.toDataURL('image/jpeg', q);
    if (url.length < peso) break;
    lato *= 0.83;
    q = Math.max(0.6, q - 0.05);
  }
  if (b.close) b.close();
  return {url, w: c.width, h: c.height};
}
