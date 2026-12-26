// l'invito al tavolo: il link del master e il suo QR, da inquadrare con la fotocamera del telefono
import qrcode from './qrcode.js';
export const joinURL = code => {
  const u = new URL('./', location.href);
  u.search = `?t=${encodeURIComponent(code)}`;
  u.hash = '';
  return u.toString();
};
// QR in SVG: moduli scuri su carta chiara, con il margine che serve alle fotocamere
export function qrSVG(text, {dark = '#17131d', light = '#f6eedb', label = ''} = {}) {
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount(),
    m = 4,
    N = n + 2 * m;
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c + m} ${r + m}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N} ${N}" shape-rendering="crispEdges" role="img" aria-label="${label || 'QR per entrare al tavolo'}"><rect width="${N}" height="${N}" rx="1.5" fill="${light}"/><path d="${d}" fill="${dark}"/></svg>`;
}
const CSS = /* css */ `
.invov {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(8, 6, 12, 0.82);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.invov[hidden] {
  display: none;
}
.invbox {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  max-width: min(92vw, 520px);
  padding: 32px 34px 28px;
  border-radius: 4px;
  background:
    linear-gradient(rgba(22, 20, 29, 0.5), rgba(22, 20, 29, 0.5)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-cornice.webp) 114/38px/6px round;
  color: #efe5d1;
  text-align: center;
  font:
    16px/1.4 'Alegreya Sans',
    system-ui,
    sans-serif;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
}
.invbox h2 {
  margin: 0;
  font:
    700 26px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: #f4dfa0;
}
.invbox p {
  margin: 0;
  color: #cfc4b1;
}
.invbox .qr {
  width: min(70vw, 320px);
  aspect-ratio: 1;
}
.invbox .qr svg {
  width: 100%;
  height: 100%;
  display: block;
}
.invbox code {
  display: block;
  max-width: 100%;
  overflow-wrap: anywhere;
  font:
    13px/1.35 ui-monospace,
    monospace;
  color: #e3c77a;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  padding: 8px 10px;
  user-select: all;
}
.invbox .ib {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: center;
}
.invbox button {
  font:
    600 15px system-ui,
    sans-serif;
  color: #efe5d1;
  background: none;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px round;
  padding: 12px 18px;
  cursor: pointer;
}
.invbox button.g {
  color: #231806;
  border-image-source: url(arte/dorea-acceso.webp);
}
`;
let ov = null;
// la finestra dell'invito (master e schermo): QR grande, link, copia e condividi
export function showInvite(code, {share = true} = {}) {
  if (!code) return;
  const url = joinURL(code);
  if (!document.getElementById('invcss')) {
    const s = document.createElement('style');
    s.id = 'invcss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'invov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Entra al tavolo');
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (b && b.dataset.i === 'copy') {
        const t = ov.querySelector('code').textContent;
        (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject())
          .then(() => {
            b.textContent = 'Link copiato';
          })
          .catch(() => {
            const r = document.createRange();
            r.selectNodeContents(ov.querySelector('code'));
            const s = getSelection();
            s.removeAllRanges();
            s.addRange(r);
            b.textContent = 'Selezionato: copialo';
          });
        return;
      }
      if (b && b.dataset.i === 'share') {
        navigator
          .share({title: 'I segreti di Dorea', text: 'Il link del nostro tavolo:', url: ov.querySelector('code').textContent})
          .catch(() => {});
        return;
      }
      if ((b && b.dataset.i === 'x') || e.target === ov) ov.hidden = true;
    });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && ov) ov.hidden = true;
    });
  }
  ov.innerHTML =
    `<div class="invbox"><h2>Entra al tavolo</h2><p>Inquadra il codice con la fotocamera del telefono, poi scegli il tuo personaggio.</p><div class="qr">${qrSVG(url)}</div><code>` +
    url.replace(/[&<>]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[c]) +
    '</code><div class="ib"><button type="button" data-i="copy">Copia il link</button>' +
    (share && navigator.share ? '<button type="button" data-i="share">Condividi</button>' : '') +
    '<button type="button" class="g" data-i="x">Fatto</button></div></div>';
  ov.hidden = false;
  const g = ov.querySelector('.g');
  if (g) g.focus();
}
