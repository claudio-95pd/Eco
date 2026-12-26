// i campi dei moduli del master: gli stessi per un mostro, un oggetto e una regola. data-k è il percorso del dato nella bozza, data-re dice di ridisegnare
import {esc} from './attrezzi.js';
export const campo = (k, l, v, c, o) => {
  o = o || {};
  const at = ` data-k="${k}"` + (o.ph ? ` placeholder="${esc(o.ph)}"` : '') + (o.max ? ` maxlength="${o.max}"` : '');
  return (
    `<label style="--c:${c || 12}"` +
    (o.num ? ' class="num"' : '') +
    `>${l}` +
    (o.area
      ? `<textarea${at} rows="${o.righe || 2}">${esc(v)}</textarea>`
      : `<input${at} value="${esc(v)}"` + (o.num ? ' type="number"' : '') + '>') +
    '</label>'
  );
};
export const scelta = (k, l, v, c, op) =>
  `<label style="--c:${c}">${l}<select data-k="${k}"` +
  (/tipo$|\.ts$/.test(k) ? ' data-re' : '') +
  '>' +
  op.map(([a, b]) => `<option value="${esc(a)}"` + (String(a) === String(v) ? ' selected' : '') + `>${esc(b)}</option>`).join('') +
  '</select></label>';
export const spunta = (k, v, t, c) =>
  `<label class="bzk" style="--c:${c || 6}"><input type="checkbox" data-k="${k}"` + (v ? ' checked' : '') + `>${t}</label>`;
// le immagini diventano JPEG grandi quanto basta per leggerci dentro (su fondo bianco: un ritaglio trasparente diventerebbe nero su nero), i PDF restano com'erano
const intero = f =>
  new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result).split(',')[1]);
    r.onerror = no;
    r.readAsDataURL(f);
  });
export async function leggiFile(l, o) {
  o = o || {};
  const ok = [];
  let ko = '';
  for (const f of [...l].slice(0, o.max || 6)) {
    const n = f.name && !/^image\.\w+$/.test(f.name) ? f.name : 'immagine incollata',
      pdf = f.type === 'application/pdf';
    try {
      if (pdf) {
        if (o.solo) ko = 'Qui serve un’immagine, non un PDF.';
        else if (f.size > 12e6) ko = 'Il PDF è troppo grande: ritaglia solo le pagine che servono.';
        else ok.push({n, m: f.type, d: await intero(f)});
        continue;
      }
      const b = await createImageBitmap(f),
        s = Math.min(1, 1800 / Math.max(b.width, b.height)),
        c = document.createElement('canvas'),
        x = c.getContext('2d');
      c.width = Math.max(1, Math.round(b.width * s));
      c.height = Math.max(1, Math.round(b.height * s));
      x.fillStyle = '#fff';
      x.fillRect(0, 0, c.width, c.height);
      x.drawImage(b, 0, 0, c.width, c.height);
      ok.push({n, m: 'image/jpeg', d: c.toDataURL('image/jpeg', 0.86).split(',')[1], f});
    } catch (e) {
      if (/hei[cf]/i.test(`${f.type} ${f.name}`) && f.size < 12e6)
        try {
          ok.push({n, m: 'image/heic', d: await intero(f)});
          continue;
        } catch (x) {}
      ko = `«${n}» non si apre: prova con un JPG o un PNG.`;
    }
  }
  return {ok, ko};
}
// Ctrl+V e trascinamento, finché il modulo è aperto. Se negli appunti c'è anche del testo vince il testo
export function ricevi(S, aperto, cb) {
  const buoni = l => [...(l || [])].filter(f => /^image\/|^application\/pdf$/.test(f.type) || /\.hei[cf]$/i.test(f.name || ''));
  document.addEventListener('paste', e => {
    if (!aperto() || !(S.contains(e.target) || e.target === document.body)) return;
    const d = e.clipboardData,
      l = d ? buoni(d.files) : [];
    if (!l.length || d.getData('text/plain').trim()) return;
    e.preventDefault();
    cb(l);
  });
  // si può lasciare il file ovunque: un centimetro fuori dal riquadro il browser aprirebbe l'immagine al posto della pagina
  const su = e => aperto() && e.dataTransfer && [...e.dataTransfer.types].includes('Files'),
    via = () => S.classList.remove('bzover');
  document.addEventListener('dragover', e => {
    if (su(e)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      S.classList.add('bzover');
    }
  });
  document.addEventListener('dragleave', e => {
    if (!e.relatedTarget) via();
  });
  document.addEventListener('drop', e => {
    via();
    if (!su(e)) return;
    e.preventDefault();
    const l = buoni(e.dataTransfer.files);
    if (l.length) cb(l);
  });
}
export const CSS = /* css */ `
.bzd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  padding: 14px;
  border: 1px dashed rgba(227, 199, 122, 0.45);
  border-radius: 9px;
  background: rgba(227, 199, 122, 0.04);
  font-size: 14.5px;
  color: var(--muted);
}
.bzover .bzd {
  border-color: var(--gold-hi);
  background: rgba(227, 199, 122, 0.14);
}
.bz .bzd label {
  display: inline-block;
  grid-column: auto;
  color: var(--ink);
  font-size: 15px;
  cursor: pointer;
  flex: none;
}
.bzd p {
  margin: 0;
  flex: 1;
  min-width: 190px;
  line-height: 1.4;
}
.bzv {
  position: relative;
  flex: none;
}
.bzv img {
  display: block;
  height: 112px;
  max-width: 210px;
  object-fit: contain;
  border-radius: 7px;
  border: 1px solid rgba(var(--m-lr), 0.2);
  background: #0b0a10;
}
.bzv span {
  display: flex;
  align-items: center;
  height: 112px;
  max-width: 150px;
  padding: 0 14px;
  border-radius: 7px;
  border: 1px solid rgba(var(--m-lr), 0.2);
  background: var(--m-in);
  color: var(--ink);
  overflow-wrap: anywhere;
  font-size: 14px;
}
.bzv button {
  position: absolute;
  top: -9px;
  right: -9px;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 1px solid rgba(227, 199, 122, 0.5);
  background: #1a1721;
  color: var(--ink);
  font-size: 14px;
  cursor: pointer;
}
.bzv button:hover {
  color: var(--gold-hi);
}
.bz {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.bz h3 {
  margin: 0;
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  padding-right: 50px;
}
.bz fieldset {
  margin: 0;
  padding: 12px 14px 14px;
  border: 1px solid rgba(var(--m-lr), 0.13);
  border-radius: 9px;
  background: rgba(17, 14, 22, 0.42);
  min-width: 0;
}
.bz legend {
  padding: 0 7px;
  margin-left: -7px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.bzr {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  gap: 9px;
}
.bzr + .bzr,
.bz .bzc + .bzr {
  margin-top: 9px;
}
.bz label {
  display: flex;
  flex-direction: column;
  gap: 3px;
  font-size: 13.5px;
  color: var(--muted);
  min-width: 0;
  grid-column: span var(--c, 12);
}
.bz input:not([type='checkbox']):not([type='file']),
.bz select,
.bz textarea {
  width: 100%;
  font: inherit;
  font-size: 15.5px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 7px;
  padding: 8px 10px;
  min-height: 40px;
}
.bz textarea {
  min-height: 62px;
  line-height: 1.4;
  resize: vertical;
  field-sizing: content;
  max-height: 340px;
}
.bz input:focus,
.bz select:focus,
.bz textarea:focus {
  outline: none;
  border-color: var(--gold);
}
.bz .num input {
  text-align: center;
  padding: 8px 3px;
}
.bz .bzk {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--ink);
  cursor: pointer;
  min-height: 40px;
}
.bzk input {
  width: 19px;
  height: 19px;
  accent-color: var(--gold);
  flex: none;
}
.bzc {
  padding: 11px 12px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.05);
  border: 1px solid rgba(227, 199, 122, 0.2);
  margin-bottom: 9px;
}
.bzx {
  display: flex;
  justify-content: flex-end;
  margin-top: 4px;
}
.bzx .lnkb,
.bz .lnkb {
  font-size: 14.5px;
}
.bzp {
  padding: 10px 13px;
  border-radius: 8px;
  background: rgba(227, 199, 122, 0.08);
  border-left: 3px solid var(--gold);
  font-size: 15px;
  line-height: 1.45;
}
.bzp b {
  color: var(--gold-hi);
}
.bzp.no {
  border-left-color: #e8975a;
}
.bzf {
  position: sticky;
  bottom: -40px;
  z-index: 2;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin: 0 -22px -40px;
  padding: 20px 22px 18px;
  background: linear-gradient(transparent, #1a1721 32%);
}
.bzg {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  padding: 7px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.08);
}
.bzg:first-of-type {
  border-top: 0;
}
.bzg > span {
  min-width: 104px;
  font-size: 14.5px;
  color: var(--muted);
}
.bzg input {
  width: 52px !important;
  min-height: 34px !important;
  padding: 4px !important;
  text-align: center;
}
.bzg .ck {
  padding: 5px 5px 5px 11px;
  font-size: 14.5px;
  gap: 3px;
}
.bzg .ck button {
  font: inherit;
  color: var(--muted);
  background: none;
  border: 0;
  padding: 3px 8px;
  cursor: pointer;
}
.bzg .ck button:hover {
  color: var(--ink);
}
.bzs {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 7px;
}
.bzs .ck {
  padding: 6px 11px;
  font-size: 14.5px;
}
.bzs small {
  color: var(--muted);
  margin-left: 4px;
}
.bzi {
  padding: 9px 12px;
  border-radius: 8px;
  background: rgba(240, 176, 107, 0.1);
  color: #f0c690;
  font-size: 14.5px;
  line-height: 1.4;
}
.bzi ul {
  margin: 3px 0 0;
  padding-left: 18px;
}
.bzl {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
}
.bzl div {
  flex: 1;
  min-width: 0;
}
.bzl small {
  display: block;
  color: var(--muted);
  font-size: 13.5px;
}
.bzw {
  color: var(--muted);
  font-size: 15px;
}
.bzw.bad {
  color: var(--danger);
}
.bzw.wait {
  animation: scrp 1.4s ease-in-out infinite;
}
@media (max-width: 760px) {
  .bzf {
    margin: 0 -14px -30px;
    bottom: -30px;
    padding: 20px 14px 14px;
  }
}
@container cassa (max-width:520px) {
  .bzr {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
  .bz label {
    grid-column: span min(var(--c, 6), 6);
  }
}
`;
