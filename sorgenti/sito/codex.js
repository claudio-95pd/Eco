// il Codex: quello che i personaggi sanno del mondo. Il master lo scrive e lo svela un pezzo alla volta;
// i nomi delle voci svelate diventano link nelle cronache, nei messaggi e nelle altre voci
import {alfa, esc, rid, riduci} from './attrezzi.js';
import {G, gi} from './icone.js';
export const CATS = [
  ['luoghi', 'Luoghi'],
  ['attivita', 'Attività'],
  ['personaggi', 'Personaggi'],
  ['missioni', 'Missioni'],
  ['mostri', 'Mostri e creature'],
  ['fazioni', 'Fazioni'],
  ['fede', 'Fede'],
  ['magia', 'Magia'],
  ['storia', 'Storia'],
  ['oggetti', 'Oggetti'],
  ['altro', 'Altro']
];
export const CN = {};
CATS.forEach(c => {
  CN[c[0]] = c[1];
});
// le icone stanno in icone.js; qui solo i nomi che non coincidono con la categoria
const IN = {magia: 'magie', tutto: 'codex'},
  IP = c => G[IN[c] || c];
export const icon = c => gi(IP(c) ? IN[c] || c : 'altro', 'ci');
const ART = /^(?:(?:il|lo|la|i|gli|le)\s+|l[’']\s*)/i;
export const norm = s =>
  String(s || '')
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

// i nomi con cui una voce può comparire nel testo: titolo, altri nomi, e gli stessi senza articolo
export function names(e) {
  const s = new Map();
  [e.t].concat(e.al || []).forEach(n => {
    n = String(n || '').trim();
    [n, n.replace(ART, '')].forEach(x => {
      x = x.trim();
      if (x.length >= 3 && !s.has(norm(x))) s.set(norm(x), x);
    });
  });
  return [...s.values()];
}
// i nomi propri si riconoscono solo con la maiuscola (così «mio padre» non porta al Padre); quelli scritti minuscoli valgono in entrambi i modi
const pat = n => {
  const b = n
      .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      .replace(/['’]/g, "['’]")
      .replace(/\s+/g, '\\s+'),
    c = n[0];
  return c !== c.toUpperCase() ? `[${c.toUpperCase()}${c}]${b.slice(1)}` : b;
};
export function index(list) {
  const map = new Map(),
    all = [];
  list.forEach(e => {
    if (e && e.t)
      names(e).forEach(n => {
        const k = norm(n);
        if (!map.has(k)) {
          map.set(k, e.id);
          all.push(n);
        }
      });
  });
  all.sort((a, b) => b.length - a.length);
  let re = null;
  try {
    if (all.length) re = new RegExp(`(^|[^\\p{L}\\p{N}])(${all.map(pat).join('|')})(?![\\p{L}\\p{N}])`, 'gu');
  } catch (x) {
    re = null;
  }
  return {re, map};
}
export function link(txt, ix, skip, used) {
  txt = String(txt == null ? '' : txt);
  if (!ix || !ix.re) return esc(txt);
  used = used || new Set();
  const out = [];
  let last = 0,
    m;
  ix.re.lastIndex = 0;
  while ((m = ix.re.exec(txt))) {
    const w = m[2],
      s = m.index + m[1].length,
      id = ix.map.get(norm(w));
    if (!id || id === skip || used.has(id)) continue;
    used.add(id);
    out.push(esc(txt.slice(last, s)), `<a class="cxl" data-a="cx" data-v="${esc(id)}" role="link" tabindex="0">${esc(w)}</a>`);
    last = s + w.length;
  }
  out.push(esc(txt.slice(last)));
  return out.join('');
}
// ---- formattazione rapida, la stessa per master e giocatori:
// **grassetto**  _corsivo_  *oro*  #rosso#  +verde+  ~azzurro~  [[Voce]]  [[Voce|testo da mostrare]]
const MK = {'*': 'o', '#': 'r', '+': 'v', '~': 'a', _: 'i'};
const isW = c => !!c && /[\p{L}\p{N}]/u.test(c);
function tokens(s) {
  s = String(s == null ? '' : s);
  const out = [];
  let buf = '',
    i = 0;
  const flush = () => {
    if (buf) {
      out.push({k: 't', v: buf});
      buf = '';
    }
  };
  while (i < s.length) {
    const c = s[i],
      eol = (x => (x < 0 ? s.length : x))(s.indexOf('\n', i));
    if (c === '[' && s[i + 1] === '[') {
      const j = s.indexOf(']]', i + 2);
      if (j > i + 2 && j < eol) {
        const body = s.slice(i + 2, j);
        if (body.indexOf('[') < 0 && body.trim()) {
          const p = body.split('|');
          flush();
          out.push({k: 'l', t: p[0].trim(), v: (p[1] || p[0]).trim()});
          i = j + 2;
          continue;
        }
      }
    }
    if (c === '*' && s[i + 1] === '*') {
      const j = s.indexOf('**', i + 2);
      if (j > i + 2 && j < eol && !/\s/.test(s[i + 2]) && !/\s/.test(s[j - 1])) {
        flush();
        out.push({k: 'B', v: s.slice(i + 2, j)});
        i = j + 2;
        continue;
      }
    }
    if (MK[c] && !isW(s[i - 1]) && s[i - 1] !== c && s[i + 1] && !/\s/.test(s[i + 1]) && s[i + 1] !== c) {
      let j = i + 1;
      while (j < eol) {
        if (s[j] === c && !/\s/.test(s[j - 1]) && !isW(s[j + 1]) && s[j + 1] !== c) break;
        j++;
      }
      if (j < eol && j > i + 1) {
        flush();
        out.push({k: MK[c], v: s.slice(i + 1, j)});
        i = j + 1;
        continue;
      }
    }
    buf += c;
    i++;
  }
  flush();
  return out;
}
export function plain(s) {
  return tokens(s)
    .map(t => (t.k === 't' ? t.v : t.k === 'l' ? t.v : plain(t.v)))
    .join('');
}
function refs(s) {
  const out = [];
  (function walk(x) {
    tokens(x).forEach(t => {
      if (t.k === 'l') out.push(t);
      else if (t.k !== 't') walk(t.v);
    });
  })(s);
  return out;
}
const lookup = (ix, name) => ix && (ix.map.get(norm(name)) || ix.map.get(norm(String(name || '').replace(ART, ''))));
const FXC = {o: 'fx-o', r: 'fx-r', v: 'fx-v', a: 'fx-a'};
// o.skip: la voce che si sta leggendo · o.all: tutte le voci, anche le bozze (per il master: in rosso quelle da creare)
export function rich(s, ix, o) {
  o = o || {};
  const used = o.used || new Set(),
    oo = Object.assign({}, o, {used});
  return tokens(s)
    .map(t => {
      if (t.k === 't') return link(t.v, ix, o.skip, used);
      if (t.k === 'l') {
        const id = lookup(ix, t.t);
        if (id && id !== o.skip) {
          used.add(id);
          return `<a class="cxl" data-a="cx" data-v="${esc(id)}" role="link" tabindex="0">${esc(t.v)}</a>`;
        }
        if (!id && o.all) {
          const d = lookup(o.all, t.t);
          return (
            '<span class="' +
            (d ? 'fx-d' : 'fx-m') +
            '" title="' +
            (d ? 'Voce ancora da svelare' : 'Voce ancora da creare') +
            `">${esc(t.v)}</span>`
          );
        }
        return `<span class="fx-n">${esc(t.v)}</span>`;
      }
      const inner = rich(t.v, ix, oo);
      return t.k === 'B' ? `<strong>${inner}</strong>` : t.k === 'i' ? `<em>${inner}</em>` : `<span class="${FXC[t.k]}">${inner}</span>`;
    })
    .join('');
}
export const FXCSS = /* css */ `
.fx-o {
  color: #e8c76a;
  font-weight: 600;
}
.fx-r {
  color: #ef7d6c;
  font-weight: 600;
}
.fx-v {
  color: #86d394;
  font-weight: 600;
}
.fx-a {
  color: #82c4f2;
  font-weight: 600;
}
.fx-n {
  font-weight: 700;
}
.fx-m {
  color: #ef7d6c;
  font-weight: 700;
  text-decoration: underline wavy rgba(239, 125, 108, 0.6);
  text-underline-offset: 3px;
}
.fx-d {
  color: #e8c76a;
  font-weight: 700;
  text-decoration: underline dashed rgba(232, 199, 106, 0.6);
  text-underline-offset: 3px;
}
.cx-h {
  margin: 1.15em 0 0.45em;
  font: 700 1.08em/1.2 var(--display, 'Alegreya SC', Georgia, serif);
  color: var(--accent, #e3c77a);
  display: flex;
  align-items: center;
  gap: 9px;
}
.cx-h::after {
  content: '';
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--line, rgba(255, 255, 255, 0.14)), transparent);
}
.cx-h.cx-h3 {
  font-size: 1em;
  color: inherit;
}
.cx-h3::after {
  display: none;
}
.cx-l {
  margin: 0.35em 0 0.8em;
  padding-left: 1.3em;
}
.cx-l li {
  margin: 0.18em 0;
}
.cx-l li::marker {
  color: var(--accent, #e3c77a);
}
ul.cx-l > li {
  list-style: none;
  position: relative;
}
ul.cx-l > li::before {
  content: '';
  position: absolute;
  left: -1em;
  top: 0.62em;
  width: 5px;
  height: 5px;
  transform: rotate(45deg);
  background: var(--accent, #e3c77a);
  opacity: 0.85;
}
ul.cx-l ul.cx-l > li::before {
  background: none;
  border: 1px solid var(--accent, #e3c77a);
}
.cx-box {
  margin: 0.7em 0;
  padding: 0.7em 0.95em;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--accent, #e3c77a) 38%, transparent);
  border-left: 3px solid var(--accent, #e3c77a);
  background: color-mix(in srgb, var(--accent, #e3c77a) 8%, transparent);
}
.cx-box > p:first-child {
  margin-top: 0;
}
.cx-box > :last-child {
  margin-bottom: 0;
}
.cx-box.al {
  border-color: rgba(226, 120, 107, 0.45);
  border-left-color: #e2786b;
  background: rgba(226, 120, 107, 0.08);
}
.cx-det {
  margin: 0.7em 0;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.14));
  border-radius: 10px;
  background: rgba(127, 127, 127, 0.06);
}
.cx-det > summary {
  cursor: pointer;
  padding: 0.6em 0.9em;
  font-weight: 700;
  list-style: none;
  display: flex;
  align-items: center;
  gap: 9px;
}
.cx-det > summary::-webkit-details-marker {
  display: none;
}
.cx-det > summary::before {
  content: '';
  width: 7px;
  height: 7px;
  flex: none;
  border-right: 2px solid var(--accent, #e3c77a);
  border-bottom: 2px solid var(--accent, #e3c77a);
  transform: rotate(-45deg);
  transition: transform 0.15s;
}
.cx-det[open] > summary::before {
  transform: rotate(45deg);
}
.cx-det > div {
  padding: 0 0.95em 0.7em;
}
.cx-hr {
  position: relative;
  border: 0;
  height: 9px;
  margin: 1em auto;
  width: 60%;
  overflow: visible;
  background: linear-gradient(
      90deg,
      transparent,
      var(--line, rgba(255, 255, 255, 0.2)) 45%,
      transparent 45% 55%,
      var(--line, rgba(255, 255, 255, 0.2)) 55%,
      transparent
    )
    center/100% 1px no-repeat;
}
.cx-hr::after {
  content: '';
  position: absolute;
  left: 50%;
  top: 1px;
  width: 7px;
  height: 7px;
  margin-left: -3.5px;
  transform: rotate(45deg);
  background: var(--accent, #e3c77a);
}
.cx-tw {
  overflow-x: auto;
  margin: 0.5em 0 0.8em;
}
.cx-tab {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95em;
}
.cx-tab th,
.cx-tab td {
  padding: 0.42em 0.6em;
  text-align: left;
  border-bottom: 1px solid var(--line, rgba(255, 255, 255, 0.12));
  vertical-align: top;
}
.cx-tab th {
  font-size: 0.86em;
  color: var(--accent, #e3c77a);
  font-weight: 700;
  border-bottom-color: color-mix(in srgb, var(--accent, #e3c77a) 45%, transparent);
}
.cx-tab tr:last-child td {
  border-bottom: 0;
}
.cx-lst td:nth-child(2) {
  white-space: nowrap;
  color: var(--accent, #e3c77a);
  font-weight: 600;
}
.cx-lst td:first-child {
  font-weight: 600;
}
.cx-lb {
  color: var(--accent, #e3c77a);
}
.cx-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0.4em 0 1em;
  padding: 0;
}
.cx-meta div {
  padding: 0.4em 0.75em;
  border-radius: 9px;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.14));
  background: rgba(127, 127, 127, 0.07);
}
.cx-meta dt {
  font-size: 0.8em;
  opacity: 0.72;
  margin: 0;
}
.cx-meta dd {
  margin: 0.1em 0 0;
  font-weight: 600;
}
.cx-st {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.cx-st::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--accent, #e3c77a);
}
.cx-st-conclusa::before {
  background: #86d394;
}
.cx-st-fallita::before {
  background: #e2786b;
}
.cx-st-aperta::before {
  background: #e8c76a;
  box-shadow: 0 0 6px #e8c76a;
}
.cx-fs {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 12px;
  margin: 1em 0;
}
.cx-f {
  padding: 0.75em 0.95em 0.5em;
  border-radius: 12px;
  border: 1px solid var(--line, rgba(255, 255, 255, 0.14));
  background: linear-gradient(180deg, color-mix(in srgb, var(--accent, #e3c77a) 6%, transparent), transparent 70px);
  min-width: 0;
}
.cx-f > h4 {
  margin: 0 0 0.45em;
  font: 700 1.02em/1.2 var(--display, 'Alegreya SC', Georgia, serif);
  letter-spacing: 0.02em;
  color: var(--accent, #e3c77a);
  display: flex;
  align-items: center;
  gap: 8px;
}
.cx-f > h4::before {
  content: '';
  width: 6px;
  height: 6px;
  transform: rotate(45deg);
  background: var(--accent, #e3c77a);
  flex: none;
}
.cx-f > p:first-of-type {
  margin-top: 0;
}
.cx-f.cx-f-offre {
  grid-column: 1/-1;
}
`;
const sentences = t => (String(t || '').match(/[^.!?…\n]+[.!?…]*["»”)]*/g) || []).map(x => x.trim()).filter(x => x.length > 2);
export const hits = (re, t) => {
  if (!re) return false;
  re.lastIndex = 0;
  return re.test(t);
};
// ---- i template: ogni categoria ha i suoi riquadri. [chiave, titolo, suggerimento, tipo ('line' = un dato breve in testa, 'tab' = listino), colonne]
export const TPL = {
  attivita: {
    sel: ['tp', 'Tipo', ['Negozio', 'Locanda', 'Bottega', 'Servizi', 'Altro']],
    f: [
      ['offre', 'Cosa offre', 'una riga per voce: Oggetto | prezzo | note', 'tab', ['Oggetto', 'Prezzo', 'Note']],
      ['rari', 'Oggetti particolari o rari', 'quello che non è in vetrina, e a che prezzo'],
      ['gest', 'Chi la gestisce', '[[Nome]] e due parole su di lui', 'line'],
      ['dove', 'Dove e quando', 'indirizzo, orari, come ci si arriva'],
      ['voci', 'Voci e dicerie', 'cosa si dice in giro di questo posto']
    ]
  },
  personaggi: {
    f: [
      ['ruolo', 'Ruolo', 'chi è e cosa fa, in una riga', 'line'],
      ['asp', 'Aspetto', 'come si presenta'],
      ['tratti', 'Carattere e tratti', 'modi di fare, come parla'],
      ['legami', 'Legami', '- [[Nome]]: che rapporto'],
      ['inv', 'Cosa porta con sé', ''],
      ['vuole', 'Cosa vuole', '']
    ]
  },
  missioni: {
    sel: ['ss', 'Stato', ['Aperta', 'Conclusa', 'Fallita']],
    f: [
      ['comm', 'Committente', '[[Nome]] di chi l’ha affidata', 'line'],
      ['ric', 'Ricompensa', '', 'line'],
      ['obj', 'Obiettivo', 'cosa c’è da fare'],
      ['tappe', 'Indizi e tappe', '- una tappa per riga'],
      ['esito', 'Esito', 'come è andata a finire']
    ]
  },
  luoghi: {
    f: [
      ['atm', 'Atmosfera', 'cosa si vede, si sente, si annusa'],
      ['chi', 'Chi ci si trova', ''],
      ['punti', 'Cosa c’è da vedere', ''],
      ['peric', 'Pericoli', '']
    ]
  },
  mostri: {
    f: [
      ['asp', 'Aspetto', ''],
      ['comp', 'Comportamento', ''],
      ['deb', 'Punti deboli', ''],
      ['dove', 'Dove si trova', '']
    ]
  },
  fazioni: {
    f: [
      ['scopo', 'Scopo', ''],
      ['capi', 'Chi la guida', '', 'line'],
      ['membri', 'Membri noti', ''],
      ['rapp', 'Alleati e nemici', ''],
      ['simb', 'Simboli e segni', '']
    ]
  },
  oggetti: {
    f: [
      ['chi', 'Chi lo possiede', '', 'line'],
      ['asp', 'Aspetto', ''],
      ['prop', 'Proprietà', ''],
      ['orig', 'Provenienza', '']
    ]
  }
};
const has = v => String(v == null ? '' : v).trim() !== '';
// le categorie che si possono mettere sulla mappa
export const MAPC = new Set(['luoghi', 'attivita', 'missioni', 'personaggi', 'fazioni', 'mostri', 'oggetti', 'fede']);
export const kindIcon = e =>
  e && e.c === 'attivita' && e.tp && IP(String(e.tp).toLowerCase()) ? String(e.tp).toLowerCase() : e && CN[e.c] ? e.c : 'altro';
// la voce come la leggono tutti: i dati in testa, la descrizione, poi un riquadro per ogni parte del template
export function entryHTML(e, f) {
  f = f || esc;
  const T = TPL[e.c],
    F = e.f || {},
    meta = [];
  let h = '';
  if (T && T.sel && has(e[T.sel[0]]))
    meta.push([T.sel[1], `<span class="cx-st cx-st-${esc(norm(e[T.sel[0]]))}">${esc(e[T.sel[0]])}</span>`]);
  if (T) T.f.filter(x => x[3] === 'line' && has(F[x[0]])).forEach(x => meta.push([x[1], f(String(F[x[0]]).trim())]));
  if (meta.length) h += '<dl class="cx-meta">' + meta.map(m => `<div><dt>${esc(m[0])}</dt><dd>${m[1]}</dd></div>`).join('') + '</dl>';
  if (has(e.x)) h += `<div class="cx-desc">${paras(e.x, f)}</div>`;
  const bx = T ? T.f.filter(x => x[3] !== 'line' && has(F[x[0]])) : [];
  if (bx.length)
    h +=
      '<div class="cx-fs">' +
      bx
        .map(
          x =>
            `<div class="cx-f cx-f-${x[0]}"><h4>${esc(x[1])}</h4>` +
            paras(F[x[0]], f, x[3] === 'tab' ? {tab: 1, cols: x[4]} : null) +
            '</div>'
        )
        .join('') +
      '</div>';
  return h;
}
export const hasBody = e => has(e.x) || Object.values(e.f || {}).some(has);
export const fieldText = e =>
  [e.x]
    .concat(Object.values(e.f || {}))
    .filter(has)
    .join('\n');
// due righe per la scheda della mappa
export function summary(e) {
  const T = TPL[e.c],
    F = e.f || {},
    out = [];
  if (T && T.sel && has(e[T.sel[0]])) out.push([T.sel[1], String(e[T.sel[0]])]);
  if (T) T.f.filter(x => x[3] === 'line' && has(F[x[0]])).forEach(x => out.push([x[1], plain(String(F[x[0]]).split('\n')[0]).trim()]));
  if (e.c === 'attivita' && has(F.offre)) {
    const it = String(F.offre)
      .split('\n')
      .map(l => plain(l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').split('|')[0]).trim())
      .filter(Boolean);
    if (it.length) out.push(['Offre', it.slice(0, 4).join(', ') + (it.length > 4 ? ' e altro' : '')]);
  }
  const src = has(e.x)
    ? e.x
    : T
      ? T.f
          .filter(x => x[3] !== 'line')
          .map(x => F[x[0]])
          .find(v => has(v) && !/\|/.test(v)) || ''
      : '';
  return {facts: out, txt: first(String(src).replace(/^\s*(?:#{1,6}|>+!?|[-*•]|\d+[.)])\s*/gm, ''))};
}
// ---- la struttura del testo, la stessa ovunque (voci, appunti, cronache, messaggi):
// ## Titolo · - elenco (rientro di due spazi per i sottopunti) · 1. elenco numerato · > riquadro · >! riquadro rosso
// >> Titolo di una sezione a scomparsa … << · righe con « | » una tabella · --- un separatore · «Etichetta: valore» mette l'etichetta in grassetto
const LI = /^(\s*)(?:[-*•–·▪◦]|(\d+)[.)])\s+(.*)$/,
  TBL = s => /^\s*\|.*\|\s*$/.test(s) || /\S\s+\|\s+\S/.test(s),
  SEP = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/,
  HR = /^\s*(?:-{3,}|\*{3,}|(?:\*\s){2,}\*|—{2,})\s*$/;
const LABEL = /^([\p{Lu}][\p{L}'’ ]{1,28}):\s+(?=\S)/u;
function lab(x, f) {
  const m = x.match(LABEL);
  if (m && m[1].split(' ').length <= 4) return `<b class="cx-lb">${esc(m[1])}:</b> ${f(x.slice(m[0].length))}`;
  return f(x);
}
const cells = s =>
  s
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split('|')
    .map(c => c.trim());
export function paras(t, f, o) {
  f = f || esc;
  o = o || {};
  const L = String(t || '')
    .replace(/\r/g, '')
    .replace(/\t/g, '  ')
    .split('\n');
  let out = '',
    i = 0;
  const start = s =>
    /^\s*#{1,6}\s+\S/.test(s) || /^\s*>/.test(s) || LI.test(s) || HR.test(s) || (o.tab ? /\S/.test(s) : TBL(s)) || /^\s*<<\s*$/.test(s);
  while (i < L.length) {
    const s = L[i];
    if (!s.trim()) {
      i++;
      continue;
    }
    let m = s.match(/^\s*(#{1,6})\s+(.*)$/);
    if (m) {
      out += '<h4 class="cx-h' + (m[1].length > 2 ? ' cx-h3' : '') + `">${f(m[2].replace(/\s*#+\s*$/, ''))}</h4>`;
      i++;
      continue;
    }
    if (HR.test(s) && !o.tab) {
      out += '<hr class="cx-hr">';
      i++;
      continue;
    }
    if (/^\s*<<\s*$/.test(s)) {
      i++;
      continue;
    }
    m = s.match(/^\s*>>\s*(.*)$/);
    if (m) {
      const body = [];
      i++;
      while (i < L.length && !/^\s*(?:>>|<<\s*$|#{1,2}\s)/.test(L[i])) body.push(L[i++]);
      if (i < L.length && /^\s*<<\s*$/.test(L[i])) i++;
      out += `<details class="cx-det"><summary>${f(m[1] || 'Altro')}</summary><div>` + paras(body.join('\n'), f) + '</div></details>';
      continue;
    }
    if (/^\s*>/.test(s)) {
      const body = [];
      const al = /^\s*>!/.test(s);
      while (i < L.length && /^\s*>(?!>)/.test(L[i])) {
        body.push(L[i].replace(/^\s*>!?\s?/, ''));
        i++;
      }
      out += '<div class="cx-box' + (al ? ' al' : '') + '">' + paras(body.join('\n'), f) + '</div>';
      continue;
    }
    if (LI.test(s)) {
      const items = [];
      while (i < L.length && (LI.test(L[i]) || (L[i].trim() && /^\s{2,}\S/.test(L[i]) && items.length && !start(L[i].trim())))) {
        const mm = L[i].match(LI);
        if (mm) items.push({d: mm[1].length, n: !!mm[2], x: mm[3]});
        else items[items.length - 1].x += `\n${L[i].trim()}`;
        i++;
      }
      out += list(items, f);
      continue;
    }
    if (o.tab || TBL(s)) {
      const rows = [];
      let head = false;
      while (i < L.length && L[i].trim() && (o.tab || TBL(L[i]) || SEP.test(L[i]))) {
        if (SEP.test(L[i])) {
          if (rows.length === 1) head = true;
        } else rows.push(cells(o.tab ? L[i].replace(/^\s*(?:[-*•–·]|\d+[.)])\s+/, '') : L[i]));
        i++;
      }
      if (rows.length) {
        const n = Math.max(...rows.map(r => r.length)),
          cols = o.cols || [];
        out +=
          '<div class="cx-tw"><table class="cx-tab' +
          (o.tab ? ' cx-lst' : '') +
          '">' +
          (cols.length
            ? '<thead><tr>' +
              cols
                .slice(0, Math.max(n, 1))
                .map(c => `<th>${esc(c)}</th>`)
                .join('') +
              '</tr></thead>'
            : '') +
          rows
            .map((r, k) => {
              const tag = head && k === 0 ? 'th' : 'td';
              while (r.length < n) r.push('');
              return (
                (head && k === 0 ? '<thead>' : '') +
                '<tr>' +
                r.map(c => `<${tag}>${f(c)}</${tag}>`).join('') +
                '</tr>' +
                (head && k === 0 ? '</thead>' : '')
              );
            })
            .join('') +
          '</table></div>';
      }
      continue;
    }
    const para = [];
    while (i < L.length && L[i].trim() && !(para.length && start(L[i]))) {
      para.push(L[i].trim());
      i++;
      if (para.length === 1 && start(para[0])) break;
    }
    out += '<p>' + para.map(x => lab(x, f)).join('<br>') + '</p>';
  }
  return out;
}
function list(items, f) {
  let h = '',
    stack = [];
  items.forEach(it => {
    const tag = it.n ? 'ol' : 'ul';
    while (stack.length && it.d < stack[stack.length - 1].d) {
      h += `</li></${stack.pop().tag}>`;
    }
    let top = stack[stack.length - 1];
    if (top && it.d === top.d && top.tag !== tag) {
      h += `</li></${stack.pop().tag}>`;
      top = stack[stack.length - 1];
      if (top && it.d <= top.d) h += '</li>';
    }
    if (!top || it.d > top.d) {
      stack.push({d: it.d, tag});
      h += `<${tag} class="cx-l">`;
    } else if (stack[stack.length - 1].tag === tag && h.slice(-5) !== '</li>') h += '</li>';
    h +=
      '<li>' +
      it.x
        .split('\n')
        .map(x => lab(x, f))
        .join('<br>');
  });
  while (stack.length) h += `</li></${stack.pop().tag}>`;
  return h;
}
export const first = t => {
  const s = sentences(plain(t))[0] || '';
  return s.length > 110 ? `${s.slice(0, 107).replace(/\s+\S*$/, '')}…` : s;
};
export const sesName = s => (s.titolo || `Sessione ${s.n || ''}`).trim();
// le voci citate in un testo, nell'ordine in cui compaiono
export function cited(txt, ix) {
  const out = [];
  if (!ix) return out;
  const add = id => {
    if (id && out.indexOf(id) < 0) out.push(id);
  };
  refs(txt).forEach(r => add(lookup(ix, r.t)));
  if (ix.re) {
    let m;
    const p = plain(txt);
    ix.re.lastIndex = 0;
    while ((m = ix.re.exec(p))) add(ix.map.get(norm(m[2])));
  }
  return out;
}
export const byTitle = (a, b) => alfa(a.t, b.t);
// la data di una sessione: quella nel mondo e quella al tavolo
const fmtDate = d => {
  if (!d) return '';
  const t = new Date(`${d}T12:00:00`);
  return isNaN(t) ? '' : t.toLocaleDateString('it-IT', {day: 'numeric', month: 'long', year: 'numeric'});
};
export const sesWhen = s =>
  [s && s.dm ? String(s.dm).trim() : '', s && s.dt ? `giocata il ${fmtDate(s.dt)}` : ''].filter(Boolean).join(' · ');
// il diario di una voce: gli appunti del master e le frasi delle cronache, sessione per sessione
export const liveNotes = e => ((e && e.nt) || []).filter(n => n && String(n.x || '').trim());
export function timeline(e, ses) {
  const byId = {};
  ses.forEach(s => {
    byId[s.id] = s;
  });
  const B = new Map(),
    re = index([e]).re;
  const blk = (key, s, n) => {
    if (!B.has(key)) B.set(key, {key, s: s || null, n: s ? s.n || 0 : n || 0, notes: [], quotes: []});
    return B.get(key);
  };
  liveNotes(e).forEach(n => {
    const s = n.s ? byId[n.s] : null;
    blk(s ? s.id : n.s ? `x:${n.s}` : '_', s, n.s ? n.sn : 0).notes.push(n);
  });
  if (re)
    ses
      .filter(s => (s.riassunto || '').trim())
      .forEach(s =>
        sentences(s.riassunto).forEach(q => {
          if (hits(re, q)) blk(s.id, s).quotes.push(q);
        })
      );
  B.forEach(b => b.notes.sort((a, z) => (a.c || a.at || 0) - (z.c || z.at || 0)));
  return [...B.values()].sort((a, b) => (a.key === '_') - (b.key === '_') || a.n - b.n);
}
export const firstSes = (e, ses) => timeline(e, ses).find(b => b.key !== '_' && b.n > 0) || null;
// ru: l'ultima volta che il master ha svelato un riquadro di una voce già svelata
export const stamp = e => Math.max(e.rv || 0, e.ru || 0, ...liveNotes(e).map(n => n.c || 0));

// ---- incollare senza perdere la struttura: da Notion, Word, Google Docs, pagine web o testo semplice
export function tidy(t) {
  return String(t || '')
    .replace(/\r\n?/g, '\n')
    .replace(/ /g, ' ')
    .split('\n')
    .map(l =>
      l
        .replace(/\s+$/, '')
        .replace(/^(\s*)[•◦▪▫●○■□➢➤►▶·∙⁃–](?=\s|$)\s*/, '$1- ')
        .replace(/^(\s*)(\d+)\)\s+/, '$1$2. ')
        .replace(/^(\s*)\*\s+/, '$1- ')
    )
    .join('\n')
    .replace(/\*\*\s*\*\*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
const BLK =
  'P,DIV,H1,H2,H3,H4,H5,H6,UL,OL,LI,TABLE,BLOCKQUOTE,ASIDE,DETAILS,HR,PRE,SECTION,ARTICLE,HEADER,FOOTER,MAIN,FIGURE,FIGCAPTION,DL,DT,DD';
const BSET = new Set(BLK.split(','));
function fromHTML(html) {
  let doc;
  try {
    doc = new DOMParser().parseFromString(String(html || ''), 'text/html');
  } catch (x) {
    return '';
  }
  const B = doc && doc.body;
  if (!B) return '';
  B.querySelectorAll('style,script,meta,title,link,svg,img,button').forEach(n => n.remove());
  const isB = el => {
    const w = el.style && el.style.fontWeight;
    if (el.tagName === 'B' && w === 'normal') return false;
    return /^(B|STRONG)$/.test(el.tagName) || w === 'bold' || +w >= 600;
  };
  const isI = el => /^(I|EM)$/.test(el.tagName) || (el.style && el.style.fontStyle === 'italic');
  const wrap = (x, m) => {
    const r = x.match(/^(\s*)([\s\S]*?)(\s*)$/);
    return r[2] && !/\n/.test(r[2]) && r[2].indexOf(m) < 0 ? r[1] + m + r[2] + m + r[3] : x;
  };
  const sq = t =>
    t
      .replace(/[ \t]+/g, ' ')
      .replace(/ *\n */g, '\n')
      .trim();
  function inl(n) {
    if (n.nodeType === 3) return n.nodeValue.replace(/\s+/g, ' ');
    if (n.nodeType !== 1) return '';
    if (n.tagName === 'BR') return '\n';
    if (/^(UL|OL|TABLE)$/.test(n.tagName)) return '';
    let x = [...n.childNodes].map(inl).join('');
    if (!x.trim()) return x;
    if (isB(n)) x = wrap(x, '**');
    else if (isI(n)) x = wrap(x, '_');
    return x;
  }
  const hasBlk = el => !!el.querySelector(BLK);
  function conv(root) {
    const out = [];
    let buf = '';
    const flush = gap => {
      const t = sq(buf);
      buf = '';
      if (t) out.push(t);
      if (gap) out.push('');
    };
    function list(el, d) {
      [...el.children]
        .filter(c => c.tagName === 'LI')
        .forEach((li, k) => {
          const cl = li.cloneNode(true);
          const subs = [...li.children].filter(c => c.tagName === 'UL' || c.tagName === 'OL');
          [...cl.children].filter(c => c.tagName === 'UL' || c.tagName === 'OL').forEach(c => c.remove());
          const tx = sq([...cl.childNodes].map(c => (c.nodeType === 1 && BSET.has(c.tagName) ? `${inl(c)} ` : inl(c))).join('')).replace(
            /\n+/g,
            ' '
          );
          if (tx) out.push('  '.repeat(d) + (el.tagName === 'OL' ? `${k + 1}. ` : '- ') + tx);
          subs.forEach(c => list(c, d + 1));
        });
    }
    function walk(el) {
      for (const c of el.childNodes) {
        if (c.nodeType !== 1) {
          buf += inl(c);
          continue;
        }
        const tg = c.tagName;
        if (!BSET.has(tg)) {
          if (hasBlk(c)) {
            flush();
            walk(c);
            flush();
          } else buf += inl(c);
          continue;
        }
        flush();
        if (/^H[1-3]$/.test(tg)) {
          const t = sq(inl(c)).replace(/\*\*/g, '');
          if (t) {
            out.push('');
            out.push(`## ${t.replace(/\n/g, ' ')}`);
            out.push('');
          }
          continue;
        }
        if (/^H[4-6]$/.test(tg)) {
          const t = sq(inl(c)).replace(/\*\*/g, '');
          if (t) {
            out.push('');
            out.push(`### ${t.replace(/\n/g, ' ')}`);
            out.push('');
          }
          continue;
        }
        if (tg === 'UL' || tg === 'OL') {
          list(c, 0);
          out.push('');
          continue;
        }
        if (tg === 'TABLE') {
          const rows = [...c.querySelectorAll('tr')].filter(r => r.closest('table') === c);
          rows.forEach((r, k) => {
            const cs = [...r.children].filter(x => /^T[DH]$/.test(x.tagName));
            out.push('| ' + cs.map(x => sq(inl(x)).replace(/\n+/g, ' ').replace(/\|/g, '/')).join(' | ') + ' |');
            if (k === 0 && cs.some(x => x.tagName === 'TH')) out.push('|' + cs.map(() => '---').join('|') + '|');
          });
          out.push('');
          continue;
        }
        if (tg === 'BLOCKQUOTE' || tg === 'ASIDE') {
          const sub = conv(c);
          if (sub) {
            out.push('');
            sub.split('\n').forEach(l => out.push(l.trim() ? `> ${l}` : '>'));
            out.push('');
          }
          continue;
        }
        if (tg === 'DETAILS') {
          const sm = [...c.children].find(x => x.tagName === 'SUMMARY'),
            t = sm ? sq(inl(sm)).replace(/\*\*/g, '') : 'Altro';
          const cl = c.cloneNode(true);
          const s2 = [...cl.children].find(x => x.tagName === 'SUMMARY');
          if (s2) s2.remove();
          out.push('');
          out.push(`>> ${t || 'Altro'}`);
          const sub = conv(cl);
          if (sub) out.push(sub);
          out.push('<<');
          out.push('');
          continue;
        }
        if (tg === 'HR') {
          out.push('');
          out.push('---');
          out.push('');
          continue;
        }
        if (tg === 'PRE') {
          out.push(c.textContent.replace(/\s+$/, ''));
          out.push('');
          continue;
        }
        if (hasBlk(c)) {
          walk(c);
          flush();
          continue;
        }
        buf = inl(c);
        flush(tg === 'P' || tg === 'DD');
      }
      flush();
    }
    walk(root);
    return out.join('\n');
  }
  return tidy(conv(B));
}

// ---------------------------------------------------------------- la pagina del Codex per il master
const FMT = [
  ['h', 'Titolo', 'Titolo di sezione: ## all’inizio della riga'],
  ['ul', 'Elenco', 'Elenco puntato: - all’inizio della riga'],
  ['ol', '1. 2. 3.', 'Elenco numerato'],
  ['b', '<b>G</b>', 'Grassetto: **testo**'],
  ['box', 'Riquadro', 'Riquadro in evidenza: > all’inizio della riga'],
  ['al', 'Avviso', 'Riquadro rosso: >! all’inizio della riga'],
  ['det', 'A scomparsa', 'Sezione che si apre con un tocco: >> Titolo … <<'],
  ['tab', 'Tabella', 'Tabella: colonne separate da |'],
  ['hr', 'Separatore', 'Una riga ornata: ---'],
  ['cx', '[[Voce]]', 'Collegamento a una voce del Codex']
];
export function master({F, db, table, getKey, onKey, root}) {
  const $ = s => root.querySelector(s);
  const D = (...p) => F.doc(db, 'tavoli', table, ...p),
    Cl = (...p) => F.collection(db, 'tavoli', table, ...p);
  const got = {p: 0, d: 0, s: 0};
  let secGo = null,
    pub = {},
    drafts = {},
    seeds = [],
    via = new Set(),
    ses = [],
    sel = null,
    want = null,
    cat = '',
    st = '',
    q = '',
    dirty = 0,
    timer = 0,
    timerId = null,
    unD = null,
    unM = null,
    mode = 'g',
    pendNote = null,
    ign = new Set(),
    fdOpen = false,
    pvOpen = new Set(),
    sec = {},
    hid = {},
    unS = null,
    secT = 0,
    hidT = 0;
  try {
    mode = localStorage.getItem('eco-cxm-mode') === 's' ? 's' : 'g';
  } catch (x) {}
  // finché una scrittura locale non torna indietro dal server, vale la versione locale
  const hold = {},
    held = id => hold[id] && Date.now() - hold[id] < 4000,
    touch = id => {
      hold[id] = Date.now();
    };
  const merge = (n, cur) => {
    Object.keys(hold).forEach(id => {
      if (held(id)) {
        if (cur[id]) n[id] = cur[id];
        else delete n[id];
      }
    });
    return n;
  };
  const css = document.createElement('style');
  css.textContent = /* css */ `
#cxe.wait {
  opacity: 0.55;
  cursor: progress;
}
#cxm {
  display: grid;
  grid-template-columns: 250px minmax(270px, 350px) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  padding: 16px max(2.4vw, 14px) 48px;
}
.cxs {
  position: sticky;
  top: 98px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: calc(100vh - 112px);
  overflow: auto;
  padding-bottom: 6px;
}
#cxq {
  width: 100%;
  font: inherit;
  font-size: 15.5px;
  background: var(--m-in, #0e1217);
  color: var(--ink);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 9px 12px;
}
#cxq:focus {
  outline: none;
  border-color: #e3c77a;
}
.cxst {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  overflow: hidden;
}
.cxst button {
  background: none;
  border: 0;
  padding: 7px 4px;
  font-size: 14px;
  color: var(--muted);
  cursor: pointer;
}
.cxst button + button {
  border-left: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
}
.cxst button.on {
  background: var(--m-s2, #1a2029);
  color: #e3c77a;
}
.cxcats {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.cxcats button {
  display: flex;
  align-items: center;
  gap: 11px;
  padding: 8px 10px;
  border-radius: 8px;
  border: 0;
  background: none;
  color: var(--ink);
  cursor: pointer;
  text-align: left;
  font-size: 15.5px;
}
.cxcats button:hover {
  background: var(--m-s1, #141920);
}
.cxcats button.on {
  background: var(--m-s2, #1a2029);
  color: #e3c77a;
}
.cxcats button span {
  flex: 1;
}
.cxcats button small {
  color: var(--muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.cxcats .emp {
  opacity: 0.55;
}
.ci {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex: none;
}
.cxorf h3 {
  font-size: 13px;
  color: var(--muted);
  font-weight: 700;
  margin: 4px 0 8px;
}
.cxorf h3 small {
  display: block;
  font-weight: 400;
  font-size: 12px;
}
.orow {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px 6px;
  padding: 4px 0;
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.06);
}
.orow .ow {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  flex: 1;
}
.cxorf .orow .on {
  border-style: dashed;
}
.cxorf .orow.ex .on {
  border: 1px solid rgba(239, 125, 108, 0.6);
  color: #ef7d6c;
}
.cxorf .oj,
.cxh .oj {
  font-size: 12px !important;
  padding: 1px 7px !important;
  border-radius: 6px !important;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14) !important;
  color: var(--muted) !important;
}
.cxorf .ox {
  border: 0 !important;
  padding: 2px 6px !important;
  color: var(--muted) !important;
  font-size: 16px !important;
}
.cxorf details summary {
  font-size: 13px;
  color: var(--muted);
  cursor: pointer;
  padding: 8px 0 4px;
}
.cxorf .ore {
  border: 0 !important;
  padding: 6px 0 !important;
  font-size: 12.5px !important;
  color: var(--muted) !important;
  text-decoration: underline;
}
.cxh button.ex {
  border: 1px solid rgba(239, 125, 108, 0.6);
  color: #ef7d6c;
}
.cxh .pvb {
  border: 0;
  text-decoration: underline;
  color: var(--muted);
  padding: 4px 2px;
  margin-left: auto;
}
.cxpvs {
  grid-column: 2;
  background: var(--m-in, #0f1318);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  border-radius: 8px;
  padding: 12px 14px;
  line-height: 1.55;
}
.cxpvs p {
  margin: 0 0 10px;
}
.cxpvs a,
.cxpv a {
  color: #e3c77a;
}
@media (max-width: 900px) {
  .cxpvs {
    grid-column: auto;
  }
}
textarea.flash {
  outline: 2px solid #e3c77a;
  outline-offset: 2px;
  transition: outline-color 0.3s;
}
.cxorf div {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.cxorf button,
.cxh button {
  font: inherit;
  font-size: 14px;
  color: var(--ink);
  background: none;
  border: 1px dashed rgba(227, 199, 122, 0.5);
  border-radius: 20px;
  padding: 4px 11px;
  cursor: pointer;
}
.cxorf button small {
  color: var(--muted);
  margin-left: 5px;
}
.cxorf button:hover,
.cxh button:hover {
  border-style: solid;
}
.cxlh {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
  min-height: 42px;
}
.cxlh h2 {
  flex: 1;
  min-width: 0;
  margin: 0;
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  display: flex;
  align-items: center;
  gap: 10px;
}
.cxlh h2 .ci {
  width: 24px;
  height: 24px;
  color: #e3c77a;
}
.cxmsg {
  font-size: 14px;
  color: var(--muted);
  margin: 0 0 10px;
  line-height: 1.4;
}
.cxg {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: var(--muted);
  font-weight: 700;
  margin: 16px 0 4px;
  padding: 0 10px;
}
.cxg:first-child {
  margin-top: 4px;
}
.cxrow {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  padding: 8px 10px;
  border: 1px solid transparent;
  border-radius: 8px;
  background: none;
  color: var(--ink);
  cursor: pointer;
  text-align: left;
  font: inherit;
}
.cxrow:hover {
  background: var(--m-s1, #12161b);
}
.cxrow.on {
  background: var(--m-s2, #1a2029);
  border-color: rgba(227, 199, 122, 0.45);
}
.cxrow b {
  flex: 1;
  font-weight: 500;
  font-size: 15.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cxrow small {
  color: var(--muted);
  font-size: 12.5px;
  white-space: nowrap;
}
.cxrow .sd {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  flex: none;
  border: 1.5px solid #6a7480;
}
.cxrow .sd.pub {
  background: var(--good);
  border-color: var(--good);
}
.cx0 {
  color: var(--muted);
  font-size: 15px;
  padding: 18px 10px;
}
.cxe0 {
  border: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 12px;
  padding: 46px 20px;
  text-align: center;
  color: var(--muted);
  position: sticky;
  top: 98px;
}
.cxe {
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.09);
  border-radius: 12px;
  padding: 14px 18px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  position: sticky;
  top: 98px;
  max-height: calc(100vh - 112px);
  overflow: auto;
}
.cxtop {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.cxe .tt {
  flex: 1;
  min-width: 200px;
  font:
    700 26px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--ink);
  background: none;
  border: 1px solid transparent;
  border-radius: 8px;
  padding: 4px 8px;
  margin-left: -8px;
}
.cxe .tt:hover {
  border-color: rgba(var(--m-lr, 255, 255, 255), 0.12);
}
.cxe .tt:focus {
  outline: none;
  border-color: rgba(var(--m-lr, 255, 255, 255), 0.22);
  background: var(--m-in, #0e1217);
}
.pl {
  font-size: 12.5px;
  padding: 3px 10px;
  border-radius: 20px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.15);
  color: var(--muted);
  white-space: nowrap;
}
.pl.pub {
  color: var(--good);
  border-color: rgba(143, 207, 154, 0.5);
}
.cxrw3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.cxe .fl input,
.cxe select {
  font: inherit;
  font-size: 15.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 8px;
  padding: 9px 11px;
  width: 100%;
}
.cxe .fl input:focus,
.cxe select:focus {
  outline: none;
  border-color: #e3c77a;
}
.cxe .fl textarea {
  min-height: 200px;
}
.cxe .cxtpl textarea {
  min-height: 74px;
}
.cxtpl {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cxtpl:empty {
  display: none;
}
.cxtl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}
.cxtl:empty {
  display: none;
}
.cxfb > span {
  color: #e3c77a;
}
/* i riquadri nascosti: il testo sta nel quaderno del master finché non lo sveli */
.cxtpl .fl > span {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 2px 6px;
}
.cxtpl .fl > span small {
  margin-left: 0;
}
.cxtpl .fhid {
  margin-left: auto;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.16);
  background: none;
  color: var(--muted);
  font: 600 12.5px/1 inherit;
  padding: 5px 10px;
  border-radius: 999px;
  cursor: pointer;
}
.cxtpl .fhid svg {
  width: 15px;
  height: 15px;
  flex: none;
}
.cxtpl .fhid:hover {
  color: var(--ink);
  border-color: rgba(var(--m-lr, 255, 255, 255), 0.32);
}
.cxtpl .fht {
  display: none;
}
.cxtpl .hidf .fht {
  display: inline;
  color: #ec8b7e !important;
  font-weight: 600 !important;
}
.cxtpl .hidf > span {
  color: #ec8b7e;
}
.cxtpl .hidf .fx {
  border-style: dashed !important;
  border-color: rgba(226, 120, 107, 0.55) !important;
  background: repeating-linear-gradient(135deg, rgba(226, 120, 107, 0.06) 0 10px, transparent 10px 20px), var(--m-in, #0e1217) !important;
}
.cxtpl .hidf .fhid {
  color: #fff0ec;
  border-color: rgba(226, 120, 107, 0.6);
  background: rgba(226, 120, 107, 0.18);
}
.cxtpl .hidf .fhid:hover {
  background: rgba(226, 120, 107, 0.3);
}
.cxtpl .fl.flash .fx {
  animation: cxflash 1.4s ease-out;
}
@keyframes cxflash {
  0% {
    box-shadow: 0 0 0 3px rgba(227, 199, 122, 0.55);
  }
  100% {
    box-shadow: 0 0 0 3px rgba(227, 199, 122, 0);
  }
}
.cxsec > span {
  color: #ec8b7e;
}
.cxsec textarea {
  min-height: 74px !important;
  border-color: rgba(226, 120, 107, 0.45) !important;
  background: linear-gradient(180deg, rgba(226, 120, 107, 0.07), transparent 60px), var(--m-in, #0e1217) !important;
}
.cxsec textarea:focus {
  border-color: #e2786b !important;
  box-shadow: 0 0 0 3px rgba(226, 120, 107, 0.18) !important;
}
.cxfmt {
  position: sticky;
  top: -14px;
  z-index: 4;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin: 0 -6px;
  padding: 8px 6px;
  background: #17151d;
  border-bottom: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
}
.cxfmt button {
  font: inherit;
  font-size: 13px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 7px;
  padding: 5px 9px;
  cursor: pointer;
}
.cxfmt button:hover,
.cxfmt button:focus-visible {
  border-color: #e3c77a;
  outline: none;
}
.cxft-t {
  font-size: 12.5px;
  color: var(--muted);
  margin-right: 4px;
  min-width: 84px;
}
.cxft-t::before {
  content: 'Formatta: ';
}
.cxim {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
.cxim .pv:empty {
  display: none;
}
.cxim img {
  max-height: 150px;
  max-width: 100%;
  border-radius: 8px;
  display: block;
}
.cxim .pv {
  flex-basis: 100%;
}
.cxpv {
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.09);
  padding-top: 12px;
}
.cxpv h3 {
  font-size: 13px;
  color: var(--muted);
  margin: 0 0 8px;
  font-weight: 700;
}
.cxpv .pvt p {
  margin: 0 0 10px;
  line-height: 1.55;
  max-width: 72ch;
}
.cxpv .pvt:empty::before {
  content: 'Ancora nessun testo.';
  color: var(--muted);
  font-size: 14px;
}
.cxpv a {
  color: #e3c77a;
  text-decoration: underline;
  text-decoration-color: rgba(227, 199, 122, 0.45);
  text-underline-offset: 3px;
  cursor: pointer;
}
.cxpv .pvc h3 {
  margin-top: 14px;
}
.cxpv blockquote {
  margin: 0 0 10px;
  padding-left: 11px;
  border-left: 2px solid rgba(227, 199, 122, 0.45);
  font-size: 15px;
  line-height: 1.5;
}
.cxpv cite {
  display: block;
  font-style: normal;
  color: var(--muted);
  font-size: 12.5px;
  margin-top: 2px;
}
.cxft {
  display: flex;
  align-items: center;
  gap: 10px;
}
.cxft .sv {
  flex: 1;
  font-size: 13px;
  color: var(--muted);
}
.nts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.nts:empty {
  display: none;
}
.nt {
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-left: 3px solid rgba(227, 199, 122, 0.55);
  border-radius: 8px;
  padding: 8px 10px 10px;
  background: var(--m-in, #0f1318);
}
.nth {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 6px;
}
.nth select {
  flex: 1;
}
.nt textarea.nx {
  min-height: 80px !important;
}
.nth .ntdel {
  padding: 6px 10px;
  font-size: 13px;
}
.nth .ntdel.armed {
  border-color: var(--danger);
  color: var(--danger);
}
.ntadd {
  align-self: flex-start;
}
.cxpv .tlb {
  position: relative;
  padding: 0 0 12px 18px;
  border-left: 2px solid rgba(227, 199, 122, 0.3);
  margin-left: 4px;
}
.cxpv .tlb::before {
  content: '';
  position: absolute;
  left: -6px;
  top: 4px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #e3c77a;
}
.cxpv .tlh {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  align-items: baseline;
  margin-bottom: 6px;
}
.cxpv .tlh b {
  font-size: 15px;
}
.cxpv .tlh span {
  font-size: 13px;
  color: var(--muted);
}
.cxpv .tln p {
  margin: 0 0 8px;
  line-height: 1.5;
}
.cxpv .tlq small {
  display: block;
  font-size: 12.5px;
  color: var(--muted);
  margin-bottom: 4px;
}
#cxmode {
  display: grid;
  grid-template-columns: 1fr 1fr;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  overflow: hidden;
  margin: 0 0 8px;
}
#cxmode[hidden] {
  display: none;
}
#cxmode button {
  background: none;
  border: 0;
  padding: 7px 10px;
  font-size: 14px;
  color: var(--muted);
  cursor: pointer;
}
#cxmode button + button {
  border-left: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
}
#cxmode button.on {
  background: var(--m-s2, #1a2029);
  color: #e3c77a;
}
.cxh .hb {
  display: inline-flex;
}
.cxh .hb button:first-child {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.cxh .hb button + button {
  border-left: 0;
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  padding: 4px 9px;
}
.cxdel.armed {
  border-color: var(--danger);
  color: var(--danger);
}
.cxh {
  grid-column: 2;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--muted);
  margin-top: -4px;
}
.cxh > span {
  margin: 0 2px 0 6px;
}
.cxh > span:first-child {
  margin-left: 0;
}
.cxh button.pub {
  border-style: solid;
  border-color: rgba(143, 207, 154, 0.45);
}
.cxh button.dr {
  border-color: rgba(var(--m-lr, 255, 255, 255), 0.25);
}
@media (max-width: 1280px) {
  #cxm {
    grid-template-columns: 220px minmax(0, 1fr);
  }
  .cxe,
  .cxe0 {
    grid-column: 2;
    position: static;
    max-height: none;
  }
}
@media (max-width: 900px) {
  .cxh {
    grid-column: auto;
  }
}
@media (max-width: 780px) {
  #cxm {
    grid-template-columns: minmax(0, 1fr);
  }
  .cxe,
  .cxe0 {
    grid-column: auto;
  }
  .cxs {
    position: static;
    max-height: none;
  }
  .cxrw3 {
    grid-template-columns: minmax(0, 1fr);
  }
}
`;
  css.textContent += FXCSS;
  document.head.appendChild(css);
  const opts = CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('');
  root.innerHTML =
    `<div id="cxm"><aside class="cxs"><input id="cxq" type="search" placeholder="Cerca in tutto il Codex" aria-label="Cerca nel Codex" autocomplete="off"><div class="cxst" role="group" aria-label="Quali voci"><button type="button" data-st="" class="on">Tutte</button><button type="button" data-st="pub">Svelate</button><button type="button" data-st="draft">Bozze</button></div><nav class="cxcats" id="cxcats" aria-label="Categorie"></nav><div class="cxorf" id="cxorf"></div></aside><div class="cxl2"><div class="cxlh"><h2 id="cxct"></h2><button class="bt gold" id="cxnew" type="button">Nuova voce</button></div><div class="seg" id="cxmode" role="group" aria-label="Come dividere le voci"><button type="button" data-m="g">Per gruppo</button><button type="button" data-m="s">Per sessione</button></div><p class="cxmsg" id="cxmsg" hidden></p><div id="cxlist"></div></div><div class="cxe0" id="cxe0">Scegli una voce dall’elenco, oppure creane una nuova.</div><div class="cxe" id="cxe" hidden><div class="cxtop"><input class="tt" aria-label="Titolo" placeholder="Titolo della voce" autocomplete="off"><span class="pl"></span><button class="bt cxsv" type="button"></button></div><div class="cxrw3"><label class="fl"><span>Categoria</span><select class="ca">${opts}</select></label><label class="fl"><span>Gruppo<small>per esempio «Dorea»</small></span><input class="gr" list="cxgl" autocomplete="off"></label><label class="fl"><span>Altri nomi<small>separati da virgole</small></span><input class="al" autocomplete="off"></label></div><datalist id="cxgl"></datalist><div class="cxfmt" role="toolbar" aria-label="Formattazione del testo"><span class="cxft-t">Descrizione</span>` +
    FMT.map(b => `<button type="button" data-fmt="${b[0]}" title="${esc(b[2])}">${b[1]}</button>`).join('') +
    '</div>' +
    '<label class="fl"><span>Descrizione<small>cosa si sa in generale</small></span><textarea class="tx" placeholder="Cosa si sa, cosa si dice in giro"></textarea></label><div class="cxtpl"></div><label class="fl cxsec"><span>Segreti<small>solo tu: i giocatori non li vedono mai, neanche a voce svelata</small></span><textarea class="sx" data-l="Segreti" placeholder="Cosa nasconde, cosa non sanno ancora, come rivelarlo"></textarea></label><div class="cxscr"></div>' +
    '<div class="fl ntw"><span>Appunti per sessione<small>il diario della voce: un appunto ogni volta che la si ritrova</small></span><div class="nts"></div><button class="bt ntadd" type="button">Aggiungi un appunto</button></div>' +
    '<div class="fl"><span>Immagine<small>facoltativa</small></span><div class="cxim"><span class="pv"></span><label class="bt" style="cursor:pointer">Scegli<input type="file" accept="image/*" class="fi" hidden></label><button class="bt ghost rmi" type="button">Togli</button></div><div class="cxsimg"></div></div>' +
    '<div class="cxpv"><h3>Come la leggono i giocatori</h3><div class="pvt"></div><div class="pvc"></div></div>' +
    '<div class="cxft"><span class="sv"></span><button class="bt cxshow" type="button">Mostra al tavolo</button><button class="bt cxmap" type="button" hidden>Sulla mappa</button><button class="bt cxzoom" type="button" hidden>A schermo intero</button><button class="bt cxmk" type="button" hidden></button><button class="bt cxdel" type="button">Elimina</button></div></div></div>';
  const ED = $('#cxe');
  // ---- i riquadri del template della categoria
  let lastTA = null;
  function renderTpl(e, force) {
    const box = ED.querySelector('.cxtpl'),
      c = CN[e.c] ? e.c : 'altro',
      T = TPL[c],
      key = `${sel}:${c}`,
      ae = document.activeElement,
      fresh = force || box.dataset.k !== key;
    if (fresh) {
      box.dataset.k = key;
      if (!T) {
        box.innerHTML = '';
        return;
      }
      const ln = T.f.filter(x => x[3] === 'line'),
        bx = T.f.filter(x => x[3] !== 'line');
      let h =
        '<div class="cxtl">' +
        (T.sel
          ? `<label class="fl"><span>${esc(T.sel[1])}</span><select class="fsel" data-k="${T.sel[0]}"><option value="">—</option>` +
            T.sel[2].map(v => `<option>${esc(v)}</option>`).join('') +
            '</select></label>'
          : '') +
        ln
          .map(
            x =>
              `<label class="fl" data-fk="${x[0]}"><span>${esc(x[1])}${hidB(x[0])}</span><input class="fx" data-k="${x[0]}" data-l="${esc(x[1])}" placeholder="${esc(x[2] || '')}" autocomplete="off"></label>`
          )
          .join('') +
        '</div>';
      h += bx
        .map(
          x =>
            `<label class="fl cxfb" data-fk="${x[0]}"><span>${esc(x[1])}` +
            (x[2] ? `<small>${esc(x[2])}</small>` : '') +
            `${hidB(x[0])}</span><textarea class="fx" data-k="${x[0]}" data-l="${esc(x[1])}"` +
            (x[3] === 'tab' ? ' data-tab="1"' : '') +
            ' placeholder="' +
            esc(x[3] === 'tab' ? 'Spada lunga | 15 mo | ben bilanciata' : '') +
            '"></textarea></label>'
        )
        .join('');
      box.innerHTML = h;
    }
    if (!T) return;
    const F = e.f || {},
      Hf = hid[sel] || {},
      it = items().get(sel),
      pubE = !!(it && it.st === 'pub'),
      kk = !!getKey();
    box.querySelectorAll('[data-fk]').forEach(lb => {
      const k = lb.dataset.fk,
        h = k in Hf,
        b = lb.querySelector('.fhid'),
        tg = lb.querySelector('.fht');
      lb.classList.toggle('hidf', h);
      if (b) {
        b.hidden = !kk;
        const want = h ? 's' : 'n';
        if (b.dataset.st !== want) {
          b.dataset.st = want;
          b.innerHTML = h
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><span>Svela</span>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg><span>Nascondi</span>';
        }
        b.title = h
          ? pubE
            ? 'Svela questo riquadro: i giocatori lo leggono subito'
            : 'Rendilo visibile: lo leggeranno quando sveli la voce'
          : 'Nascondi questo riquadro ai giocatori finché non lo sveli';
      }
      if (tg) tg.textContent = pubE ? 'nascosto ai giocatori' : 'resterà nascosto anche a voce svelata';
    });
    box.querySelectorAll('.fx').forEach(el => {
      const v = (el.dataset.k in Hf ? Hf[el.dataset.k] : F[el.dataset.k]) || '';
      if (fresh || (el !== ae && !dirty && el.value !== v)) el.value = v;
      if (el.tagName === 'TEXTAREA') growF(el);
    });
    const fs = box.querySelector('.fsel');
    if (fs && (fresh || (fs !== ae && !dirty))) fs.value = e[fs.dataset.k] || '';
  }
  // il tasto di ogni riquadro: si ridisegna solo quando cambia stato
  function hidB(k) {
    return `<small class="fht"></small><button type="button" class="fhid" data-fh="${k}"></button>`;
  }
  const isHid = k => !!(sel && hid[sel] && k in hid[sel]);
  // segreti e riquadri nascosti stanno nello stesso documento del quaderno: si riscrive sempre intero
  function writeSec(id) {
    const k = getKey();
    if (!k || !id) return Promise.resolve();
    if (id === sel && hid[id]) {
      const H = Object.assign({}, hid[id]);
      ED.querySelectorAll('.cxtpl .fx').forEach(el => {
        if (el.dataset.k in H) H[el.dataset.k] = el.value;
      });
      hid[id] = H;
    }
    const x = sec[id] || '',
      hf = hid[id] || {};
    if (!x.trim() && !Object.keys(hf).length) return F.deleteDoc(D('quaderni', k, 'segreti', id));
    return F.setDoc(D('quaderni', k, 'segreti', id), {x, hf, at: Date.now()});
  }
  function renderSec() {
    const ta = ED.querySelector('.sx');
    if (!ta) return;
    const lb = ta.closest('.cxsec'),
      k = getKey();
    lb.hidden = !k || !sel;
    if (!sel) return;
    const v = sec[sel] || '';
    if (ta.dataset.id !== sel || (document.activeElement !== ta && !secT && ta.value !== v)) {
      ta.value = v;
      ta.dataset.id = sel;
    }
    growF(ta);
  }
  function saveSec() {
    clearTimeout(secT);
    const id = sel,
      ta = ED.querySelector('.sx'),
      v = ta.value,
      k = getKey();
    secGo = () => {
      secT = 0;
      secGo = null;
      if (!k || !id) return;
      if (v.trim()) sec[id] = v;
      else delete sec[id];
      writeSec(id)
        .then(() => mark('salvato'))
        .catch(() => mark('non salvato'));
    };
    secT = setTimeout(secGo, 700);
  }
  window.__cxSec = id => sec[id] || '';
  window.__cxSecSet = (id, x) => {
    const k = getKey();
    if (!k || !id || !String(x || '').trim()) return;
    sec[id] = String(x);
    writeSec(id).catch(() => {});
  };
  function growF(t) {
    t.style.height = 'auto';
    t.style.height = `${Math.max(74, t.scrollHeight + 2)}px`;
  }
  // la barra agisce sul campo dove si sta scrivendo
  function fmt(a) {
    const t = lastTA && ED.contains(lastTA) ? lastTA : ED.querySelector('.tx');
    if (!t) return;
    const v = t.value,
      s0 = t.selectionStart,
      s1 = t.selectionEnd;
    const ls = v.lastIndexOf('\n', s0 - 1) + 1,
      le = (x => (x < 0 ? v.length : x))(v.indexOf('\n', Math.max(s1 - (s1 > s0 && v[s1 - 1] === '\n' ? 1 : 0), s0))),
      sel = v.slice(s0, s1),
      lines = v.slice(ls, le);
    const pre = (p, num) => {
      let k = 0;
      const out = lines
        .split('\n')
        .map(l => {
          if (!l.trim()) return l;
          k++;
          return (num ? `${k}. ` : p) + l.replace(/^\s*(?:#{1,6}\s+|>+!?\s?|[-*•]\s+|\d+[.)]\s+)/, '');
        })
        .join('\n');
      t.setRangeText(out, ls, le, 'select');
    };
    if (a === 'h') pre('## ');
    else if (a === 'ul') pre('- ');
    else if (a === 'ol') pre('', 1);
    else if (a === 'box') pre('> ');
    else if (a === 'al') pre('>! ');
    else if (a === 'b') {
      t.setRangeText(`**${sel || 'testo'}**`, s0, s1, 'select');
    } else if (a === 'cx') {
      t.setRangeText(`[[${sel || 'Nome della voce'}]]`, s0, s1, 'select');
    } else if (a === 'det') {
      const body = sel || 'Il testo che resta chiuso finché non lo si apre';
      t.setRangeText((s0 > 0 && v[s0 - 1] !== '\n' ? '\n' : '') + `>> Titolo della sezione\n${body}\n<<\n`, s0, s1, 'select');
    } else if (a === 'tab') {
      t.setRangeText((s0 > 0 && v[s0 - 1] !== '\n' ? '\n' : '') + '| Colonna | Colonna |\n|---|---|\n|  |  |\n', s0, s1, 'end');
    } else if (a === 'hr') {
      t.setRangeText((s0 > 0 && v[s0 - 1] !== '\n' ? '\n' : '') + '---\n', s0, s1, 'end');
    }
    t.focus();
    t.dispatchEvent(new Event('input', {bubbles: true}));
  }
  ED.addEventListener('focusin', e => {
    const t = e.target;
    if (t.tagName === 'TEXTAREA' && ED.contains(t)) {
      lastTA = t;
      const l = t.classList.contains('tx') ? 'Descrizione' : t.classList.contains('nx') ? 'Appunto' : t.dataset.l || '';
      ED.querySelector('.cxft-t').textContent = l;
    }
  });
  ED.addEventListener('mousedown', e => {
    if (e.target.closest('[data-fmt]')) e.preventDefault();
  });
  ED.addEventListener('click', e => {
    const b = e.target.closest('[data-fmt]');
    if (b) fmt(b.dataset.fmt);
  });
  // incollare: titoli, elenchi, grassetti e tabelle restano
  ED.addEventListener('paste', e => {
    const t = e.target;
    if (t.tagName !== 'TEXTAREA' || !e.clipboardData) return;
    const html = e.clipboardData.getData('text/html'),
      txt = e.clipboardData.getData('text/plain');
    let out = html ? fromHTML(html) : '';
    if (!out.trim()) out = tidy(txt);
    if (t.dataset.tab)
      out = out
        .split('\n')
        .filter(l => l.trim() && !/^\s*\|?\s*:?-{3,}/.test(l))
        .map(l =>
          l
            .replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '')
            .replace(/^\s*\|\s*/, '')
            .replace(/\s*\|\s*$/, '')
            .replace(/\s+[–—-]\s+(?=\d)/, ' | ')
        )
        .join('\n');
    if (!out || out === txt) return;
    e.preventDefault();
    t.setRangeText(out, t.selectionStart, t.selectionEnd, 'end');
    t.dispatchEvent(new Event('input', {bubbles: true}));
  });

  function items() {
    const m = new Map();
    Object.keys(pub).forEach(id => m.set(id, {id, e: pub[id], st: 'pub'}));
    if (getKey()) {
      Object.keys(drafts).forEach(id => {
        if (!m.has(id)) m.set(id, {id, e: drafts[id], st: 'draft'});
      });
      seeds.forEach(s => {
        if (!m.has(s.id) && !via.has(s.id)) m.set(s.id, {id: s.id, e: s, st: 'seed'});
      });
    }
    return m;
  }
  const cleanN = a =>
    (Array.isArray(a) ? a : [])
      .filter(n => n && n.k)
      .map(n => {
        const r = {k: String(n.k), s: n.s || '', x: String(n.x || ''), at: n.at || Date.now()};
        if (n.sn) r.sn = n.sn;
        if (n.c) r.c = n.c;
        return r;
      });
  const cleanF = f => {
    const r = {};
    if (f && typeof f === 'object')
      Object.keys(f).forEach(k => {
        if (/^[a-z]{1,12}$/.test(k) && typeof f[k] === 'string' && f[k].trim()) r[k] = f[k].slice(0, 20000);
      });
    return r;
  };
  const clean = o => {
    const r = {};
    ['t', 'c', 'g', 'al', 'x', 'img', 'rv', 'ru', 'nt', 'mp', 'mpm', 'f', 'tp', 'ss', 'sg'].forEach(k => {
      if (o[k] !== undefined && o[k] !== null && o[k] !== '') r[k] = o[k];
    });
    if (r.mpm) {
      const m = {};
      if (typeof r.mpm === 'object')
        Object.keys(r.mpm).forEach(k => {
          const v = r.mpm[k];
          if (/^[a-z0-9]{1,16}$/i.test(k) && Array.isArray(v) && v.length === 2) m[k] = v;
        });
      if (Object.keys(m).length) r.mpm = m;
      else delete r.mpm;
    }
    if (r.f) {
      r.f = cleanF(r.f);
      if (!Object.keys(r.f).length) delete r.f;
    }
    ['tp', 'ss'].forEach(k => {
      if (r[k] != null && typeof r[k] !== 'string') delete r[k];
    });
    r.al = r.al || [];
    r.x = r.x || '';
    r.t = r.t || '';
    r.nt = cleanN(r.nt);
    if (!r.nt.length) delete r.nt;
    r.c = CN[r.c] ? r.c : 'altro';
    r.at = Date.now();
    return r;
  };
  const pubSes = () => ses.filter(s => (s.riassunto || '').trim()).sort((a, b) => (a.n || 0) - (b.n || 0));
  const asE = it => Object.assign({}, it.e, {id: it.id});
  const pubIx = () => index(Object.keys(pub).map(id => Object.assign({}, pub[id], {id})));
  function cites(e) {
    const re = index([e]).re;
    if (!re) return [];
    return pubSes().filter(s => sentences(s.riassunto).some(x => hits(re, x)));
  }
  const STOP = new Set(
    'Sessione Sessioni PF PG PNG CA CD DM GM Master Round Tiro Turno Dopo Poi Ma Il La Lo Le Gli Un Una Uno Quando Mentre In Con Per Da Di Del Della Dei Nel Nella Al Alla Sul Sulla Non Che Chi Come Dove Se Così Anche Infine Allora Intanto Nessuno Tutti Tutto Questo Questa Quello Quella Ci Si Vi Ne Lì Là Qui Qua Ora Oggi Ieri Domani Mai Già Eppure Però Quindi Inoltre Arrivati Giunti'.split(
      ' '
    )
  );
  // i personaggi giocanti non sono «nomi senza voce»
  const PGN = new Set();
  (window.PG || []).forEach(p =>
    [p.name, p.short].forEach(n => {
      n = String(n || '')
        .replace(/[«»"]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!n) return;
      PGN.add(norm(n));
      n.split(' ').forEach(w => {
        if (w.length >= 3) PGN.add(norm(w));
      });
    })
  );
  // distanza tra due parole: serve a non proporre «Faren» quando esiste già «Farren»
  function lev(a, b) {
    if (a === b) return 0;
    const m = a.length,
      n = b.length;
    if (Math.abs(m - n) > 2) return 9;
    let p = Array.from({length: n + 1}, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const c = [i];
      for (let j = 1; j <= n; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      p = c;
    }
    return p[n];
  }
  const near = (a, b) => {
    const L = Math.min(a.length, b.length);
    return L >= 5 && lev(a, b) <= (L >= 8 ? 2 : 1);
  };
  // i testi in cui cercare: riassunti, preparazioni e moduli (con la parola), voci e appunti del Codex
  function sources(all) {
    const out = [],
      P = window.__ecoPrep || {};
    ses.forEach(x => {
      if (x.riassunto) out.push({k: 's', sid: x.id, n: x.n || 0, f: 'rs', t: x.riassunto});
      const pr = getKey() && P[x.id];
      if (pr) {
        if (pr.testo) out.push({k: 's', sid: x.id, n: x.n || 0, f: 'pr', t: pr.testo});
        (pr.mod || []).forEach(m =>
          Object.values(m.f || {}).forEach(v => {
            if (v) out.push({k: 's', sid: x.id, n: x.n || 0, f: 'md', t: String(v)});
          })
        );
      }
    });
    all.forEach(it => {
      const e = it.e;
      [e.x].concat((e.nt || []).map(n => n.x)).forEach(t => {
        if (t) out.push({k: 'e', id: it.id, tt: e.t, t: String(t)});
      });
    });
    return out;
  }
  function findNames(all, only) {
    const known = new Set(PGN),
      kn = [];
    all.forEach(it =>
      names(it.e).forEach(n => {
        known.add(norm(n));
        kn.push(norm(n));
      })
    );
    PGN.forEach(k => kn.push(k));
    const parts = new Set();
    known.forEach(k => {
      if (k.indexOf(' ') > 0)
        k.split(' ').forEach(w => {
          if (w.length >= 4) parts.add(w);
        });
    });
    const src = only || sources(all),
      EX = new Map(),
      FD = new Map();
    const srcOf = (x, i, len) => (x.k === 's' ? {k: 's', sid: x.sid, n: x.n, f: x.f, i, len} : {k: 'e', id: x.id, tt: x.tt});
    const push = (M, w, x, i, len) => {
      const k = norm(w);
      if (!M.has(k)) M.set(k, {w, n: 0, src: []});
      const o = M.get(k);
      o.n++;
      if (!o.src.some(z => z.k === x.k && (z.sid || z.id) === (x.sid || x.id) && z.f === x.f)) o.src.push(srcOf(x, i, len));
    };
    // segnati dal master: [[Marta]]
    src.forEach(x => {
      const re = /\[\[([^[\]\n|]{1,80})(?:\|[^[\]\n]{1,80})?\]\]/g;
      let m;
      while ((m = re.exec(x.t))) {
        const w = m[1].trim(),
          k = norm(w);
        if (!w || known.has(k) || known.has(norm(w.replace(ART, '')))) continue;
        push(EX, w, x, m.index, m[0].length);
      }
    });
    // trovati nei riassunti: nomi con la maiuscola, esclusi quelli noti, simili a quelli noti, ignorati o già segnati
    src
      .filter(x => x.k === 's' && x.f === 'rs')
      .forEach(x => {
        const raw = x.t,
          pl = plain(raw);
        const add = w => {
          w = w.replace(ART, '').trim();
          if (w.length < 3 || STOP.has(w)) return;
          const k = norm(w);
          if (known.has(k) || parts.has(k) || ign.has(k) || EX.has(k) || kn.some(z => near(z, k))) return;
          const i = raw.indexOf(w);
          push(FD, w, x, i < 0 ? 0 : i, w.length);
        };
        sentences(pl).forEach(t => {
          // un nome tra virgolette vale intero: «Quartiere delle torri», non solo «Quartiere»
          t = t.replace(/["“«]([^"”»\n]{2,60})["”»]/g, (m0, inner) => {
            inner = inner.trim();
            if (/^\p{Lu}/u.test(inner) && inner.split(/\s+/).length <= 6) add(inner);
            return ' '.repeat(m0.length);
          });
          const start = t.search(/\p{L}/u);
          const re =
            /(^|[^\p{L}\p{N}])(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:di|de|del|della|dei|degli|delle|da|dal|dalla)\s+)?\p{Lu}[\p{L}'’-]*)*)/gu;
          let m;
          while ((m = re.exec(t))) {
            const at = m.index + m[1].length;
            let w = m[2].replace(/['’-]+$/, '');
            const multi = /\s/.test(w);
            if (at === start && !multi) continue;
            w = w.replace(ART, '').trim();
            const ws = w.split(/\s+/);
            while (ws.length && STOP.has(ws[0])) ws.shift();
            w = ws.join(' ');
            if (w.length < 3 || STOP.has(w) || /^\p{Lu}+$/u.test(w)) continue;
            add(w);
          }
        });
      });
    // «Adalbert» da solo conta per «Adalbert Ariel»; due grafie quasi uguali sono lo stesso nome
    const L = [...FD.values()].sort((a, b) => b.n - a.n),
      keep = [];
    L.forEach(o => {
      const k = norm(o.w),
        ws = o.w.split(/\s+/);
      const host = keep.find(h => {
        const hw = h.w.split(/\s+/);
        return near(norm(h.w), k) || (ws.length === 1 && hw.length > 1 && (hw[0] === o.w || hw[hw.length - 1] === o.w));
      });
      if (host) {
        host.n += o.n;
        o.src.forEach(z => {
          if (!host.src.some(y => y.sid === z.sid && y.f === z.f)) host.src.push(z);
        });
      } else keep.push(o);
    });
    keep.forEach(o => {
      if (!/\s/.test(o.w)) {
        const h = keep.find(x => x !== o && /\s/.test(x.w) && (x.w.split(/\s+/)[0] === o.w || x.w.split(/\s+/).slice(-1)[0] === o.w));
        if (h) {
          h.n += o.n;
          o.n = 0;
        }
      }
    });
    const by = (a, b) => b.n - a.n || alfa(a.w, b.w);
    return {ex: [...EX.values()].sort(by), fd: keep.filter(o => o.n > 0).sort(by)};
  }
  const srcBtn = z =>
    '<button type="button" class="oj" data-jump="' +
    (z.k === 's' ? `s|${esc(z.sid)}|${z.f}|${z.i}|${z.len}` : `e|${esc(z.id)}`) +
    '" title="Vai al punto in cui compare">' +
    (z.k === 's' ? `S${esc(z.n)}` + (z.f === 'rs' ? '' : ' prep') : esc(z.tt || 'voce')) +
    '</button>';
  const nameRow = (o, ex) =>
    '<div class="orow' +
    (ex ? ' ex' : '') +
    `"><button type="button" class="on" data-orf="${esc(o.w)}" title="Crea una bozza con questo nome">${esc(o.w)}` +
    (o.n > 1 ? `<small>${o.n}</small>` : '') +
    `</button><span class="ow">${o.src.slice(0, 4).map(srcBtn).join('')}</span>` +
    (ex
      ? ''
      : `<button type="button" class="ox" data-ign="${esc(o.w)}" title="Non è un nome da Codex: non mostrarlo più" aria-label="Ignora ${esc(o.w)}">×</button>`) +
    '</div>';
  const matchQ = (it, qq) => !qq || norm([it.e.t].concat(it.e.al || []).join(' ') + ` ${it.e.g || ''} ${it.e.x || ''}`).includes(qq);
  const matchSt = it => !st || (st === 'pub' ? it.st === 'pub' : it.st !== 'pub');

  function renderSide(all) {
    const k = getKey();
    root.querySelectorAll('.cxst button').forEach(b => b.classList.toggle('on', b.dataset.st === st));
    const vis = all.filter(matchSt);
    $('#cxcats').innerHTML = [['', 'Tutto il Codex']]
      .concat(CATS)
      .map(c => {
        const n = c[0] ? vis.filter(it => (CN[it.e.c] ? it.e.c : 'altro') === c[0]).length : vis.length;
        return (
          `<button type="button" data-c="${c[0]}" class="` +
          (cat === c[0] && !q ? 'on' : '') +
          (n ? '' : ' emp') +
          `">${icon(c[0] || 'tutto')}<span>${c[1]}</span><small>${n}</small></button>`
        );
      })
      .join('');
    if (!k) {
      $('#cxorf').innerHTML = '';
      return;
    }
    const f = findNames(all),
      op = $('#cxorf details');
    const wasOpen = op ? op.open : fdOpen;
    $('#cxorf').innerHTML =
      (f.ex.length ? '<h3>Da creare<small>li hai segnati con [[ ]]</small></h3>' + f.ex.map(o => nameRow(o, 1)).join('') : '') +
      (f.fd.length
        ? '<details' +
          (wasOpen ? ' open' : '') +
          `><summary>Altri nomi trovati nelle cronache · ${f.fd.length}</summary>` +
          f.fd
            .slice(0, 30)
            .map(o => nameRow(o, 0))
            .join('') +
          '</details>'
        : '') +
      (ign.size
        ? '<button type="button" class="ore" data-unign="1">' +
          (ign.size === 1 ? 'Mostra di nuovo il nome ignorato' : `Mostra di nuovo i ${ign.size} nomi ignorati`) +
          '</button>'
        : '');
  }
  function renderList(all) {
    const k = getKey(),
      qq = norm(q);
    const np = all.filter(x => x.st === 'pub').length;
    $('#cxct').innerHTML = q ? `Risultati per «${esc(q)}»` : cat ? icon(cat) + esc(CN[cat]) : `${icon('tutto')}Tutto il Codex`;
    const msg = $('#cxmsg');
    msg.hidden = !!k;
    msg.textContent = k
      ? ''
      : `Senza la parola del master vedi solo le ${np} voci svelate: le bozze e le voci nuove si aprono con la parola, in alto.`;
    $('#cxnew').disabled = !k;
    $('#cxnew').title = k ? '' : 'Serve la parola del master';
    const l = all.filter(it => matchSt(it) && matchQ(it, qq) && (q || !cat || (CN[it.e.c] ? it.e.c : 'altro') === cat));
    if (!l.length) {
      $('#cxlist').innerHTML =
        '<p class="cx0">' +
        (q ? 'Nessuna voce con queste parole.' : st === 'pub' ? 'Nessuna voce svelata qui.' : 'Ancora nessuna voce qui.') +
        '</p>';
      return;
    }
    const cc = cites,
      row = it => {
        const n = it.st === 'pub' ? cc(it.e).length : 0,
          a = liveNotes(it.e).length,
          m = [a ? a + (a === 1 ? ' appunto' : ' appunti') : '', n ? n + (n === 1 ? ' cronaca' : ' cronache') : '']
            .filter(Boolean)
            .join(' · ');
        return (
          '<button type="button" class="cxrow' +
          (it.id === sel ? ' on' : '') +
          `" data-id="${esc(it.id)}"><i class="sd` +
          (it.st === 'pub' ? ' pub' : '') +
          '" title="' +
          (it.st === 'pub' ? 'svelata' : 'bozza') +
          `"></i><b>${esc(it.e.t || 'Senza titolo')}</b>` +
          (m ? `<small>${m}</small>` : '') +
          '</button>'
        );
      };
    l.sort(byTitleE);
    let h = '';
    const sm = $('#cxmode');
    sm.hidden = !!(q || !cat);
    sm.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === mode));
    if (!q && cat && mode === 's') {
      const G = new Map();
      l.forEach(it => {
        const f = firstSes(asE(it), ses),
          k = f ? f.key : '_';
        if (!G.has(k)) G.set(k, {f, r: []});
        G.get(k).r.push(it);
      });
      [...G.values()]
        .sort((a, b) => (a.f ? a.f.n : -1) - (b.f ? b.f.n : -1))
        .forEach(g => {
          h +=
            '<h4 class="cxg"><span>' +
            (g.f ? esc(g.f.s ? sesName(g.f.s) : `Sessione ${g.f.n}`) : 'Conoscenze di partenza') +
            `</span><span>${g.r.length}</span></h4>${g.r.map(row).join('')}`;
        });
      $('#cxlist').innerHTML = h;
      return;
    }
    if (q || !cat) {
      CATS.forEach(c => {
        const g = l.filter(it => (CN[it.e.c] ? it.e.c : 'altro') === c[0]);
        if (g.length) h += `<h4 class="cxg"><span>${c[1]}</span><span>${g.length}</span></h4>${g.map(row).join('')}`;
      });
    } else {
      const gs = [...new Set(l.map(it => (it.e.g || '').trim()))].sort((a, b) => (a ? (b ? alfa(a, b) : 1) : -1));
      gs.forEach(g => {
        const r = l.filter(it => (it.e.g || '').trim() === g);
        h +=
          (gs.length > 1 || g ? '<h4 class="cxg"><span>' + (g ? esc(g) : 'Senza gruppo') + `</span><span>${r.length}</span></h4>` : '') +
          r.map(row).join('');
      });
    }
    $('#cxlist').innerHTML = h;
  }
  function byTitleE(a, b) {
    return alfa(a.e.t, b.e.t);
  }
  function preview() {
    const it = items().get(sel);
    if (!it) return;
    const e = Object.assign(collect(it), {id: sel}),
      ix = pubIx();
    const ax = index([...items().values()].map(asE));
    ED.querySelector('.pvt').innerHTML = entryHTML(e, p => rich(p, ix, {skip: sel, all: ax}));
    const tl = timeline(e, it.st === 'pub' ? ses : ses.map(x => Object.assign({}, x, {riassunto: ''}))),
      back = Object.keys(pub)
        .filter(id => id !== sel && hits(index([e]).re, pub[id].x))
        .map(id => pub[id]);
    ED.querySelector('.pvc').innerHTML =
      (tl.length
        ? '<h3>Diario della voce</h3>' +
          tl
            .map(b => {
              const sl = b.s ? esc(sesName(b.s)) : b.key === '_' ? 'Altri appunti' : `Sessione ${esc(b.n || '')}`,
                w = b.s ? sesWhen(b.s) : '';
              return (
                `<div class="tlb"><div class="tlh"><b>${sl}</b>` +
                (w ? `<span>${esc(w)}</span>` : '') +
                '</div>' +
                b.notes.map(n => '<div class="tln">' + paras(n.x, p => rich(p, ix, {skip: sel, all: ax})) + '</div>').join('') +
                (b.quotes.length
                  ? '<div class="tlq"><small>dalle cronache</small>' +
                    b.quotes
                      .slice(0, 4)
                      .map(q => '<blockquote>' + rich(q, ix, {skip: sel, all: ax}) + '</blockquote>')
                      .join('') +
                    '</div>'
                  : '') +
                '</div>'
              );
            })
            .join('')
        : '') +
      (back.length ? '<h3>Se ne parla anche in</h3><p>' + back.map(o => esc(o.t)).join(', ') + '</p>' : '') +
      (it.st !== 'pub' ? '<p class="cxmsg">Le frasi delle cronache compariranno qui quando sveli la voce.</p>' : '');
  }
  const sesOpts = () =>
    '<option value="">Senza sessione</option>' +
    ses
      .slice()
      .sort((a, b) => (b.n || 0) - (a.n || 0))
      .map(x => `<option value="${esc(x.id)}">${esc(sesName(x))}` + (x.dm ? ` · ${esc(x.dm)}` : '') + '</option>')
      .join('');
  function growN(t) {
    t.style.height = 'auto';
    t.style.height = `${Math.max(80, t.scrollHeight + 2)}px`;
  }
  function fillNotes(e) {
    const box = ED.querySelector('.nts'),
      ae = document.activeElement,
      nts = e.nt || [],
      keys = nts.map(n => n.k),
      o = sesOpts();
    [...box.children].forEach(el => {
      if (keys.indexOf(el.dataset.k) < 0 && !el.contains(ae)) el.remove();
    });
    nts.forEach((n, i) => {
      let el = box.querySelector(`[data-k="${CSS.escape(n.k)}"]`);
      if (!el) {
        el = document.createElement('div');
        el.className = 'nt';
        el.dataset.k = n.k;
        el.innerHTML =
          '<div class="nth"><select class="ns" aria-label="Sessione dell’appunto"></select><button class="bt ghost ntdel" type="button">Togli</button></div><textarea class="nx" placeholder="Cosa si è scoperto o cosa è successo in questa sessione"></textarea>';
      }
      if (box.children[i] !== el && !el.contains(ae)) box.insertBefore(el, box.children[i] || null);
      const sl = el.querySelector('.ns');
      if (sl.dataset.o !== o) {
        const v = sl.value;
        sl.innerHTML = o;
        sl.dataset.o = o;
        sl.value = v;
      }
      if (ae !== sl && !dirty) sl.value = n.s && ses.some(x => x.id === n.s) ? n.s : '';
      const tx = el.querySelector('.nx');
      if (ae !== tx && !dirty && tx.value !== (n.x || '')) tx.value = n.x || '';
      growN(tx);
    });
  }
  // lo Scriba scrive la descrizione partendo dalla Biblioteca; il testo si usa solo se lo scegli
  const setTx = v => {
    const tx = ED.querySelector('.tx');
    tx.value = v;
    tx.dispatchEvent(new Event('input', {bubbles: true}));
  };
  function scriba() {
    const el = ED.querySelector('.cxscr');
    if (!el || !window.__scriba) return;
    if (!el.__o)
      window.__scriba.box(el, {
        kind: 'voce',
        label: 'Scrivi la descrizione con lo Scriba',
        input: () => {
          const t = ED.querySelector('.tt').value.trim();
          return t
            ? {
                t,
                c: CN[ED.querySelector('.ca').value] || '',
                g: ED.querySelector('.gr').value.trim(),
                al: ED.querySelector('.al')
                  .value.split(',')
                  .map(s => s.trim())
                  .filter(Boolean),
                x: ED.querySelector('.tx').value.trim()
              }
            : null;
        },
        actions: [
          {t: 'Sostituisci la descrizione', fn: r => setTx(r.testo || '')},
          {t: 'Aggiungi in fondo', fn: r => setTx(`${ED.querySelector('.tx').value.trim()}\n\n${r.testo || ''}`.trim())}
        ]
      });
    if (el.__id !== sel) {
      el.__id = sel;
      const o = el.querySelector('.scrout');
      if (o) o.innerHTML = '';
    }
    const im = ED.querySelector('.cxsimg');
    if (!im) return;
    if (!im.__o)
      window.__scriba.imgBox(im, {
        label: 'Crea l’immagine con lo Scriba',
        field: 'Indicazioni per l’immagine (facoltative)',
        input: v => {
          const t = ED.querySelector('.tt').value.trim(),
            c = ED.querySelector('.ca').value;
          return t
            ? {
                soggetto: t,
                descr: ED.querySelector('.tx').value.trim(),
                note: v,
                tipo: c === 'personaggi' || c === 'mostri' ? 'volto' : c === 'luoghi' ? 'luogo' : c === 'oggetti' ? 'oggetto' : 'scena'
              }
            : null;
        },
        actions: [
          {
            t: 'Usa come immagine della voce',
            fn: img => {
              const it = items().get(sel);
              if (!it) return;
              flush();
              write(it, clean(Object.assign({}, it.e, {img})))
                .then(() => {
                  mark('salvato');
                  render();
                })
                .catch(() => mark('non salvato'));
              render();
            }
          }
        ]
      });
    if (im.__id !== sel) {
      im.__id = sel;
      const o = im.querySelector('.scrout');
      if (o) o.innerHTML = '';
    }
  }
  function renderEd() {
    const it = sel && items().get(sel);
    $('#cxe0').hidden = !!it;
    ED.hidden = !it;
    if (!it) return;
    scriba();
    const e = it.e,
      k = getKey(),
      ae = document.activeElement;
    // finché segreti e riquadri nascosti non sono arrivati non si scrive: si rischierebbe di cancellarli o di svelarli
    ED.inert = !!k && !(got.p && got.d && got.s);
    ED.classList.toggle('wait', ED.inert);
    const set = (s, v) => {
      const el = ED.querySelector(s);
      if (ae !== el && !dirty && el.value !== v) el.value = v;
    };
    set('.tt', e.t || '');
    set('.ca', CN[e.c] ? e.c : 'altro');
    set('.gr', e.g || '');
    set('.al', (e.al || []).join(', '));
    const tx = ED.querySelector('.tx');
    if (ae !== tx && !dirty && tx.value !== (e.x || '')) {
      tx.value = e.x || '';
    }
    growT(tx);
    renderTpl(e);
    renderSec();
    fillNotes(e);
    ED.querySelector('.ntadd').disabled = it.st !== 'pub' && !k;
    const pl = ED.querySelector('.pl');
    pl.className = 'pl' + (it.st === 'pub' ? ' pub' : '');
    pl.textContent = it.st === 'pub' ? 'svelata' : it.st === 'seed' ? 'bozza di partenza' : 'bozza';
    const sv = ED.querySelector('.cxsv');
    sv.textContent = it.st === 'pub' ? 'Nascondi' : 'Svela ai giocatori';
    sv.className = 'bt cxsv' + (it.st === 'pub' ? '' : ' gold');
    sv.disabled = it.st === 'pub' && !k;
    sv.title = sv.disabled ? 'Serve la parola del master' : '';
    const c = CN[e.c] ? e.c : 'altro',
      gs = [
        ...new Set(
          [...items().values()]
            .filter(x => (CN[x.e.c] ? x.e.c : 'altro') === c)
            .map(x => (x.e.g || '').trim())
            .filter(Boolean)
        )
      ].sort();
    $('#cxgl').innerHTML = gs.map(g => `<option value="${esc(g)}">`).join('');
    const pv = ED.querySelector('.pv');
    if (e.img && /^data:image\//.test(e.img)) {
      const im = pv.querySelector('img');
      if (!im || im.src !== e.img) {
        pv.innerHTML = '<img alt="">';
        pv.querySelector('img').src = e.img;
      }
    } else pv.innerHTML = '';
    ED.querySelector('.rmi').hidden = !e.img;
    const d = ED.querySelector('.cxdel');
    if (!d.classList.contains('armed')) d.textContent = 'Elimina';
    const mb = ED.querySelector('.cxmap');
    if (mb) {
      const om = Array.isArray(it.e.mp) || !!(it.e.mpm && Object.keys(it.e.mpm).length);
      mb.hidden = !(MAPC.has(it.e.c) || om);
      mb.textContent = om ? 'Sulla mappa' : 'Mettilo sulla mappa';
    }
    const sh = ED.querySelector('.cxshow');
    if (sh) {
      const face = it.e.c === 'personaggi' || it.e.c === 'mostri';
      sh.hidden = !window.__scena;
      sh.textContent = face ? 'Mostra il volto al tavolo' : 'Mostra la scena al tavolo';
      sh.title = it.e.img ? '' : 'Senza immagine si vede solo il nome';
    }
    // la voce racconta, la scheda fa i conti: un mostro o un personaggio ha la sua nel bestiario, un oggetto fra gli oggetti
    const mk = ED.querySelector('.cxmk');
    if (mk) {
      const mo = it.e.c === 'personaggi' || it.e.c === 'mostri',
        og = it.e.c === 'oggetti',
        B_ = window.__bestiario,
        O_ = window.__oggetti;
      mk.hidden = !(it.e.t && ((mo && B_) || (og && O_ && O_.daCodex)));
      mk.textContent = mo
        ? B_ && B_.haCodex(Object.assign({id: it.id}, it.e))
          ? 'Apri la scheda da scontro'
          : 'Crea la scheda da scontro'
        : 'Crea l’oggetto con i poteri';
    }
    const zb = ED.querySelector('.cxzoom');
    if (zb) zb.hidden = !(window.__scena && it.e.img && (it.e.c === 'personaggi' || it.e.c === 'mostri'));
    preview();
  }
  function growT(t) {
    t.style.height = 'auto';
    t.style.height = `${Math.max(200, t.scrollHeight + 2)}px`;
  }
  function render() {
    const all = [...items().values()];
    if (sel && !items().has(sel) && !held(sel)) sel = null;
    renderSide(all);
    renderList(all);
    renderEd();
    sesHints();
    dispatchEvent(new Event('eco-cx'));
  }
  const mark = t => {
    ED.querySelector('.sv').textContent = t;
  };
  function write(it, o) {
    const k = getKey();
    touch(it.id);
    if (it.st === 'pub') {
      pub[it.id] = o;
      return F.setDoc(D('codex', it.id), o);
    }
    if (!k) return Promise.reject(new Error('parola'));
    drafts[it.id] = o;
    return F.setDoc(D('quaderni', k, 'codex', it.id), o);
  }
  function collect(it) {
    return clean(
      Object.assign({}, it.e, {
        t: ED.querySelector('.tt').value.trim(),
        c: ED.querySelector('.ca').value,
        g: ED.querySelector('.gr').value.trim(),
        al: ED.querySelector('.al')
          .value.split(',')
          .map(s => s.trim())
          .filter(Boolean),
        x: ED.querySelector('.tx').value,
        f: (() => {
          const f = Object.assign({}, it.e.f || {}),
            H = hid[it.id] || {};
          Object.keys(H).forEach(k => {
            delete f[k];
          });
          ED.querySelectorAll('.cxtpl .fx').forEach(el => {
            if (el.dataset.k in H) return;
            if (el.value.trim()) f[el.dataset.k] = el.value;
            else delete f[el.dataset.k];
          });
          return f;
        })(),
        ...(() => {
          const fs = ED.querySelector('.cxtpl .fsel'),
            o = {};
          if (fs) o[fs.dataset.k] = fs.value || null;
          return o;
        })(),
        nt: [...ED.querySelectorAll('.nts .nt')].map(el => {
          const k = el.dataset.k,
            old = (it.e.nt || []).find(n => n.k === k) || {},
            sid = el.querySelector('.ns').value,
            x = el.querySelector('.nx').value,
            sx = ses.find(z => z.id === sid);
          const n = {k, s: sid, x, at: old.x === x && old.s === sid ? old.at || Date.now() : Date.now()};
          if (sx) n.sn = sx.n;
          else if (old.sn && old.s === sid) n.sn = old.sn;
          if (old.c) n.c = old.c;
          else if (x.trim()) n.c = Date.now();
          return n;
        })
      })
    );
  }
  function doSave(id) {
    timer = 0;
    const it = items().get(id);
    if (!it || id !== sel) return;
    const o = collect(it);
    write(it, o)
      .then(() => {
        if (sel === id && !timer) {
          dirty = 0;
          mark('salvato');
        }
        render();
      })
      .catch(() => {
        if (sel === id) mark('non salvato: serve la parola del master');
      });
  }
  function save() {
    clearTimeout(timer);
    timerId = sel;
    mark('…');
    timer = setTimeout(() => doSave(timerId), 650);
  }
  function flush() {
    if (timer) {
      clearTimeout(timer);
      doSave(timerId);
    }
  }
  const flushAll = () => {
    flush();
    if (hidT) {
      clearTimeout(hidT);
      hidT = 0;
      writeSec(sel).catch(() => {});
    }
    if (secT && secGo) {
      clearTimeout(secT);
      secGo();
    }
  };
  addEventListener('pagehide', flushAll);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flushAll();
  });
  function select(id) {
    if (id === sel) return;
    flushAll();
    sel = id;
    dirty = 0;
    mark('');
    ED.querySelector('.nts').innerHTML = '';
    render();
    try {
      history.replaceState(null, '', `#codex/${encodeURIComponent(id)}`);
    } catch (x) {}
    if (matchMedia('(max-width:1280px)').matches) ED.scrollIntoView({block: 'start', behavior: 'smooth'});
  }
  function addNote(sid) {
    const it = items().get(sel);
    if (!it) return;
    flush();
    const last = ses.slice().sort((a, b) => (b.n || 0) - (a.n || 0))[0],
      s0 = sid !== undefined ? sid : last ? last.id : '',
      sx = ses.find(z => z.id === s0),
      k = rid();
    const n = {k, s: s0 || '', x: '', at: Date.now()};
    if (sx) n.sn = sx.n;
    const nt = (it.e.nt || [])
      .concat(n)
      .sort((a, b) => ((ses.find(z => z.id === a.s) || {}).n || a.sn || 1e9) - ((ses.find(z => z.id === b.s) || {}).n || b.sn || 1e9));
    write(it, clean(Object.assign({}, it.e, {nt})))
      .then(() => {
        mark('salvato');
        render();
      })
      .catch(() => mark('non salvato: serve la parola del master'));
    render();
    const f = ED.querySelector(`.nts [data-k="${k}"] .nx`);
    if (f) {
      f.focus();
      f.scrollIntoView({block: 'center', behavior: 'smooth'});
    }
  }
  window.__cxDraft = o => {
    const k = getKey();
    if (!k) return null;
    const id = `v${rid()}`,
      d = clean(Object.assign({al: [], x: ''}, o));
    touch(id);
    drafts[id] = d;
    F.setDoc(D('quaderni', k, 'codex', id), d).catch(() => {});
    render();
    return id;
  };
  window.__cxFind = t => {
    const id = lookup(index([...items().values()].map(asE)), t);
    return id || null;
  };
  // dalla registrazione: l'elenco delle voci e un appunto nuovo nel diario di una voce
  window.__cxAll = () =>
    [...items().values()].map(it => ({
      id: it.id,
      t: it.e.t || '',
      al: it.e.al || [],
      c: it.e.c,
      st: it.st,
      g: it.e.g || '',
      img: it.e.img || '',
      x: it.e.x || '',
      f: it.e.f || null,
      tp: it.e.tp || '',
      ss: it.e.ss || '',
      sg: it.e.sg || '',
      mp: Array.isArray(it.e.mp) ? it.e.mp : null,
      mpm: it.e.mpm || null,
      rv: it.e.rv || 0,
      nt: it.e.nt || null
    }));
  window.__cxOpen = id => {
    if (!items().has(id)) return;
    sel = null;
    select(id);
    if (root.hidden) dispatchEvent(new Event('hashchange'));
  }; // select cambia già l'indirizzo: da un'altra pagina bisogna anche dirlo
  // la posizione sulla mappa (mappa.js): sta nella voce, così una bozza resta del master finché non la sveli
  window.__cxPin = (id, mp, mid) => {
    const it = items().get(id);
    if (!it) return;
    const o = Object.assign({}, it.e);
    if (mid && mid !== 'main') {
      const m = Object.assign({}, o.mpm || {});
      if (mp) m[mid] = mp;
      else delete m[mid];
      o.mpm = m;
    } else if (mp) o.mp = mp;
    else delete o.mp;
    write(it, clean(o))
      .then(render)
      .catch(() => {});
    render();
  };
  window.__cxSg = (id, k) => {
    const it = items().get(id);
    if (!it) return;
    const o = Object.assign({}, it.e);
    if (k) o.sg = k;
    else delete o.sg;
    write(it, clean(o))
      .then(render)
      .catch(() => {});
    render();
  };
  window.__cxNote = (id, sid, x) => {
    const it = items().get(id);
    if (!it) return Promise.reject(new Error('voce'));
    if (sel === id) flush();
    const cur = items().get(id),
      sx = ses.find(z => z.id === sid),
      n = {k: rid(), s: sid || '', x: String(x || ''), at: Date.now(), c: Date.now()};
    if (sx) n.sn = sx.n;
    const nt = (cur.e.nt || [])
      .concat(n)
      .sort((a, b) => ((ses.find(z => z.id === a.s) || {}).n || a.sn || 1e9) - ((ses.find(z => z.id === b.s) || {}).n || b.sn || 1e9));
    return write(cur, clean(Object.assign({}, cur.e, {nt}))).then(() => {
      render();
    });
  };
  function newEntry(t, c) {
    const k = getKey();
    if (!k) {
      const p = document.getElementById('parola');
      if (p) p.focus();
      return null;
    }
    flush();
    const id = `v${rid()}`,
      o = clean({t: t || '', c: c || cat || 'altro', al: [], x: ''});
    touch(id);
    drafts[id] = o;
    F.setDoc(D('quaderni', k, 'codex', id), o).catch(() => {});
    if (st === 'pub') st = '';
    q = '';
    $('#cxq').value = '';
    if (cat && cat !== o.c) cat = o.c;
    sel = null;
    select(id);
    const f = ED.querySelector(t ? '.tx' : '.tt');
    if (f) f.focus();
    return id;
  }
  root.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'cxq') {
      q = t.value.trim();
      const all = [...items().values()];
      renderSide(all);
      renderList(all);
      return;
    }
    if (!ED.contains(t) || t.type === 'file' || !sel) return;
    if (t.classList.contains('sx')) {
      growF(t);
      mark('…');
      saveSec();
      return;
    }
    // un riquadro nascosto si salva nel quaderno, non nella voce
    if (t.classList.contains('fx') && isHid(t.dataset.k)) {
      if (t.tagName === 'TEXTAREA') growF(t);
      const id = sel;
      hid[id] = Object.assign({}, hid[id], {[t.dataset.k]: t.value});
      mark('…');
      clearTimeout(hidT);
      hidT = setTimeout(() => {
        hidT = 0;
        writeSec(id)
          .then(() => {
            if (sel === id) mark('salvato');
          })
          .catch(() => {
            if (sel === id) mark('non salvato');
          });
      }, 700);
      return;
    }
    if (t.tagName === 'TEXTAREA') (t.classList.contains('nx') ? growN : t.classList.contains('fx') ? growF : growT)(t);
    dirty = 1;
    save();
    preview();
  });
  root.addEventListener('change', async e => {
    const t = e.target;
    if (!ED.contains(t) || !sel) return;
    const id = sel;
    if (t.classList.contains('ca')) {
      dirty = 1;
      if (cat && !q) cat = t.value;
      const it = items().get(id);
      if (it) renderTpl(Object.assign({}, collect(it), {c: t.value}), true);
      flush();
      save();
      preview();
      return;
    }
    if (t.classList.contains('fsel')) {
      dirty = 1;
      save();
      preview();
      return;
    }
    if (t.classList.contains('fi') && t.files[0]) {
      const it = items().get(id);
      if (!it) return;
      try {
        const img = (await riduci(t.files[0], {lato: 1000, q: 0.74})).url;
        t.value = '';
        flush();
        write(it, clean(Object.assign({}, it.e, {img})))
          .then(() => {
            mark('salvato');
            render();
          })
          .catch(() => mark('non salvato'));
        render();
      } catch (x) {
        mark('immagine non valida');
      }
    }
  });
  root.addEventListener('click', async e => {
    const t = e.target,
      k = getKey();
    const sb = t.closest('.cxst button');
    if (sb) {
      st = sb.dataset.st;
      render();
      return;
    }
    const mb = t.closest('#cxmode button');
    if (mb) {
      mode = mb.dataset.m;
      try {
        localStorage.setItem('eco-cxm-mode', mode);
      } catch (x) {}
      render();
      return;
    }
    const cb = t.closest('.cxcats button');
    if (cb) {
      cat = cb.dataset.c;
      q = '';
      $('#cxq').value = '';
      render();
      return;
    }
    const rw = t.closest('.cxrow');
    if (rw) {
      select(rw.dataset.id);
      return;
    }
    if (t.closest('#cxnew')) {
      newEntry('');
      return;
    }
    const ob = t.closest('[data-orf]');
    if (ob) {
      newEntry(ob.dataset.orf);
      return;
    }
    const ig = t.closest('[data-ign]');
    if (ig && k) {
      ign.add(norm(ig.dataset.ign));
      F.setDoc(D('quaderni', k, 'meta', 'codex'), {ign: [...ign]}, {merge: true}).catch(() => {});
      render();
      return;
    }
    if (t.closest('[data-unign]') && k) {
      ign = new Set();
      F.setDoc(D('quaderni', k, 'meta', 'codex'), {ign: []}, {merge: true}).catch(() => {});
      render();
      return;
    }
    const dt = t.closest('#cxorf details > summary');
    if (dt) {
      fdOpen = !dt.parentNode.open;
      return;
    }
    const pa = t.closest('.cxpv a[data-v]');
    if (pa) {
      e.preventDefault();
      select(pa.dataset.v);
      return;
    }
    if (!sel) return;
    const id = sel,
      it = items().get(id);
    if (!it) return;
    // nascondere o svelare un riquadro: il testo passa tra la voce e il quaderno del master
    const fh = t.closest('.fhid');
    if (fh) {
      e.preventDefault();
      if (!k) return;
      const fk = fh.dataset.fh;
      flush();
      clearTimeout(hidT);
      hidT = 0;
      const cur = items().get(id);
      if (!cur) return;
      const el = ED.querySelector(`.cxtpl .fx[data-k="${fk}"]`),
        v = el ? el.value : '',
        H = Object.assign({}, hid[id] || {}),
        f = Object.assign({}, cur.e.f || {});
      try {
        if (fk in H) {
          delete H[fk];
          if (v.trim()) f[fk] = v;
          else delete f[fk];
          await write(cur, clean(Object.assign({}, cur.e, {f}, cur.st === 'pub' && v.trim() ? {ru: Date.now()} : {})));
          hid[id] = H;
          await writeSec(id);
        } else {
          H[fk] = v;
          hid[id] = H;
          await writeSec(id);
          delete f[fk];
          await write(cur, clean(Object.assign({}, cur.e, {f})));
        }
        mark('salvato');
      } catch (x) {
        mark('non salvato');
      }
      render();
      const lb = ED.querySelector(`.cxtpl [data-fk="${fk}"]`);
      if (lb) {
        lb.classList.remove('flash');
        void lb.offsetWidth;
        lb.classList.add('flash');
      }
      return;
    }
    if (t.closest('.ntadd')) {
      addNote();
      return;
    }
    const nd = t.closest('.ntdel');
    if (nd) {
      if (!nd.classList.contains('armed')) {
        nd.classList.add('armed');
        nd.textContent = 'Conferma';
        setTimeout(() => {
          nd.classList.remove('armed');
          nd.textContent = 'Togli';
        }, 3500);
        return;
      }
      const k = nd.closest('.nt').dataset.k;
      nd.closest('.nt').remove();
      flush();
      const cur = items().get(id);
      write(cur, clean(Object.assign({}, cur.e, {nt: (cur.e.nt || []).filter(n => n.k !== k)})))
        .then(() => {
          mark('salvato');
          render();
        })
        .catch(() => mark('non salvato'));
      render();
      return;
    }
    if (t.closest('.rmi')) {
      flush();
      write(it, clean(Object.assign({}, it.e, {img: ''})))
        .then(render)
        .catch(() => {});
      render();
      return;
    }
    if (t.closest('.cxsv')) {
      flush();
      const cur = items().get(id);
      touch(id);
      if (cur.st === 'pub') {
        if (!k) return;
        const o = clean(pub[id]);
        delete o.rv;
        delete o.ru;
        drafts[id] = o;
        delete pub[id];
        render();
        const b = F.writeBatch(db);
        b.set(D('quaderni', k, 'codex', id), o);
        b.delete(D('codex', id));
        b.commit().catch(() => {
          pub[id] = cur.e;
          delete drafts[id];
          render();
          mark('non riuscito: riprova');
        });
      } else {
        const o = clean(Object.assign({}, cur.e, {rv: Date.now()}));
        pub[id] = o;
        delete drafts[id];
        render();
        const b = F.writeBatch(db);
        b.set(D('codex', id), o);
        if (k) b.delete(D('quaderni', k, 'codex', id));
        b.commit().catch(() => {
          delete pub[id];
          if (cur.st === 'draft') drafts[id] = cur.e;
          render();
          mark('non riuscito: riprova');
        });
      }
      return;
    }
    if (t.closest('.cxzoom')) {
      flush();
      const cur = items().get(id);
      if (cur && window.__scena) {
        window.__scena.fromCodex(cur.id, {z: true});
        const b = t.closest('.cxzoom'),
          o = b.textContent;
        b.textContent = 'A schermo intero sul tablet';
        setTimeout(() => {
          b.textContent = o;
        }, 2000);
      }
      return;
    }
    if (t.closest('.cxmap')) {
      flush();
      location.hash = `mappa/${id}`;
      return;
    }
    if (t.closest('.cxmk')) {
      flush();
      const cur = items().get(id);
      if (cur) {
        const X = cur.e.c === 'oggetti' ? window.__oggetti : window.__bestiario;
        if (X) X.daCodex(Object.assign({id: cur.id}, cur.e));
      }
      return;
    }
    if (t.closest('.cxshow')) {
      flush();
      const cur = items().get(id);
      if (cur && window.__scena) {
        window.__scena.fromCodex(cur.id);
        const b = t.closest('.cxshow'),
          o = b.textContent;
        b.textContent = 'Mostrata al tavolo';
        setTimeout(() => {
          b.textContent = o;
        }, 2000);
      }
      return;
    }
    if (t.closest('.cxdel')) {
      const b = t.closest('.cxdel');
      if (!b.classList.contains('armed')) {
        b.classList.add('armed');
        b.textContent = 'Conferma';
        setTimeout(() => {
          b.classList.remove('armed');
          b.textContent = 'Elimina';
        }, 3500);
        return;
      }
      b.classList.remove('armed');
      clearTimeout(timer);
      timer = 0;
      touch(id);
      delete pub[id];
      delete drafts[id];
      sel = null;
      F.deleteDoc(D('codex', id)).catch(() => {});
      if (k) {
        F.deleteDoc(D('quaderni', k, 'codex', id)).catch(() => {});
        F.deleteDoc(D('quaderni', k, 'segreti', id)).catch(() => {});
        delete sec[id];
        if (seeds.some(s => s.id === id)) {
          via.add(id);
          F.setDoc(D('quaderni', k, 'meta', 'codex'), {via: [...via]}, {merge: true}).catch(() => {});
        }
      }
      try {
        history.replaceState(null, '', '#codex');
      } catch (x) {}
      render();
    }
  });

  // sotto ogni riassunto: quali nomi diventano link, quali sono ancora bozze, quali non hanno voce
  let hintT = 0;
  function sesHints() {
    const all = [...items().values()],
      aix = index(all.map(asE)),
      k = getKey(),
      pix = pubIx();
    document.querySelectorAll('#slist .ss').forEach(a => {
      const rs = a.querySelector('.rs'),
        sb = a.querySelector('.sb');
      if (!rs || !sb) return;
      const sid = a.dataset.id;
      let h = a.querySelector('.cxh');
      if (!h) {
        h = document.createElement('div');
        h.className = 'cxh';
        sb.appendChild(h);
      }
      let pv = a.querySelector('.cxpvs');
      if (!pv) {
        pv = document.createElement('div');
        pv.className = 'cxpvs';
        sb.appendChild(pv);
      }
      const ids = cited(rs.value, aix),
        x0 = (ses.find(z => z.id === sid) || {}).n || 0;
      const pb = ids.filter(id => pub[id]),
        dr = ids.filter(id => !pub[id]),
        f = k ? findNames(all, [{k: 's', sid, n: x0, f: 'rs', t: rs.value}]) : {ex: [], fd: []};
      let x = '';
      const hb = (id, cl, t) =>
        `<span class="hb"><button type="button" class="${cl}" data-cxgo="${esc(id)}">${esc(t)}</button>` +
        (k || cl === 'pub'
          ? `<button type="button" class="${cl}" data-cxnote="${esc(id)}|${esc(sid)}" title="Aggiungi a questa voce un appunto per questa sessione">+</button>`
          : '') +
        '</span>';
      if (pb.length) x += '<span>Link per i giocatori:</span>' + pb.map(id => hb(id, 'pub', pub[id].t)).join('');
      if (dr.length) x += '<span>Ancora bozze:</span>' + dr.map(id => hb(id, 'dr', items().get(id).e.t)).join('');
      if (f.ex.length)
        x +=
          '<span>Da creare:</span>' +
          f.ex.map(o => `<button type="button" class="ex" data-cxnew="${esc(o.w)}">${esc(o.w)}</button>`).join('');
      if (f.fd.length)
        x +=
          '<span>Senza voce:</span>' +
          f.fd
            .map(
              o =>
                `<span class="hb"><button type="button" data-cxnew="${esc(o.w)}">${esc(o.w)}</button><button type="button" data-ign="${esc(o.w)}" title="Non è un nome da Codex">×</button></span>`
            )
            .join('');
      const op = pvOpen.has(sid);
      x +=
        `<button type="button" class="pvb" data-pvs="${esc(sid)}" aria-expanded="${op}">` +
        (op ? 'Chiudi l’anteprima' : 'Come lo leggono i giocatori') +
        '</button>';
      if (h.innerHTML !== x) h.innerHTML = x;
      h.hidden = false;
      pv.hidden = !op;
      if (op) {
        const y = paras(rs.value, p => rich(p, pix, {all: aix}));
        if (pv.innerHTML !== y) pv.innerHTML = y || '<p class="cxmsg">Ancora nessun testo.</p>';
      }
    });
  }
  window.__cxSesHint = sesHints;
  document.addEventListener('input', e => {
    if (e.target.matches && e.target.matches('#slist .rs')) {
      clearTimeout(hintT);
      hintT = setTimeout(sesHints, 400);
    }
  });
  // dal nome al punto esatto del testo in cui è scritto
  function caretY(ta, pos) {
    const cs = getComputedStyle(ta),
      d = document.createElement('div');
    [
      'fontFamily',
      'fontSize',
      'fontWeight',
      'lineHeight',
      'letterSpacing',
      'paddingTop',
      'paddingLeft',
      'paddingRight',
      'borderTopWidth',
      'borderLeftWidth',
      'boxSizing'
    ].forEach(k => {
      d.style[k] = cs[k];
    });
    Object.assign(d.style, {
      position: 'absolute',
      visibility: 'hidden',
      whiteSpace: 'pre-wrap',
      wordWrap: 'break-word',
      width: `${ta.offsetWidth}px`,
      left: '-9999px',
      top: '0'
    });
    d.textContent = ta.value.slice(0, pos);
    const sp = document.createElement('span');
    sp.textContent = '\u200b';
    d.appendChild(sp);
    document.body.appendChild(d);
    const y = sp.offsetTop;
    d.remove();
    return y;
  }
  function jump(v) {
    const p = v.split('|');
    if (p[0] === 'e') {
      location.hash = `codex/${encodeURIComponent(p[1])}`;
      return;
    }
    const sid = p[1],
      f = p[2],
      i = +p[3] || 0,
      len = +p[4] || 0;
    location.hash = 'sessioni';
    setTimeout(() => {
      const a = document.querySelector(`#slist .ss[data-id="${CSS.escape(sid)}"]`);
      if (!a) return;
      if (a.classList.contains('closed')) a.querySelector('.tg2').click();
      setTimeout(() => {
        const ta = a.querySelector(f === 'pr' ? '.pr' : f === 'md' ? '.mods textarea, .mods input' : '.rs');
        if (!ta) {
          a.scrollIntoView({block: 'start', behavior: 'smooth'});
          return;
        }
        ta.focus({preventScroll: true});
        if (f !== 'md') ta.setSelectionRange(i, i + len);
        const y = f === 'md' ? 0 : caretY(ta, i);
        window.scrollTo({top: ta.getBoundingClientRect().top + scrollY + y - 170, behavior: 'smooth'});
        ta.classList.add('flash');
        setTimeout(() => ta.classList.remove('flash'), 1800);
      }, 80);
    }, 60);
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-cxgo]'),
      n = e.target.closest('[data-cxnew]'),
      an = e.target.closest('[data-cxnote]'),
      jp = e.target.closest('[data-jump]'),
      pvb = e.target.closest('[data-pvs]'),
      ig = e.target.closest('#slist [data-ign]');
    if (jp) {
      jump(jp.dataset.jump);
      return;
    }
    if (pvb) {
      const id = pvb.dataset.pvs;
      pvOpen.has(id) ? pvOpen.delete(id) : pvOpen.add(id);
      sesHints();
      return;
    }
    if (ig) {
      const k = getKey();
      if (k) {
        ign.add(norm(ig.dataset.ign));
        F.setDoc(D('quaderni', k, 'meta', 'codex'), {ign: [...ign]}, {merge: true}).catch(() => {});
        render();
      }
      return;
    }
    if (an) {
      const [id, sid] = an.dataset.cxnote.split('|');
      pendNote = sid;
      if (location.hash === `#codex/${encodeURIComponent(id)}`) {
        select(id);
        addNote(pendNote);
        pendNote = null;
      } else location.hash = `codex/${encodeURIComponent(id)}`;
      return;
    }
    if (g) {
      location.hash = `codex/${encodeURIComponent(g.dataset.cxgo)}`;
      return;
    }
    if (n) {
      const id = newEntry(n.dataset.cxnew);
      if (id) location.hash = `codex/${encodeURIComponent(id)}`;
    }
  });
  addEventListener('eco-pane', e => {
    const d = e.detail || {};
    if (d.p !== 'codex') return;
    if (d.arg) {
      const id = decodeURIComponent(d.arg);
      if (items().has(id)) {
        sel === id ? render() : select(id);
        want = null;
        if (pendNote !== null) {
          addNote(pendNote);
          pendNote = null;
        }
      } else want = id;
    }
    render();
  });
  const tryWant = () => {
    if (want && items().has(want)) {
      const w = want;
      want = null;
      select(w);
      if (pendNote !== null) {
        addNote(pendNote);
        pendNote = null;
      }
    }
  };

  fetch('codex-bozze.json')
    .then(r => (r.ok ? r.json() : []))
    .then(j => {
      seeds = (Array.isArray(j) ? j : []).filter(s => s && s.id && s.t);
      tryWant();
      render();
    })
    .catch(() => {});
  const MC = {includeMetadataChanges: true},
    seen = (x, q) => {
      if (!q.metadata.fromCache) got[x] = 1;
    };
  F.onSnapshot(
    Cl('codex'),
    MC,
    qs => {
      seen('p', qs);
      const n = {};
      qs.docs.forEach(d => {
        n[d.id] = d.data();
      });
      pub = merge(n, pub);
      tryWant();
      render();
    },
    () => {}
  );
  F.onSnapshot(
    Cl('sessioni'),
    qs => {
      ses = qs.docs.map(d => Object.assign({id: d.id}, d.data()));
      render();
    },
    () => {}
  );
  function keyed() {
    const k = getKey();
    if (unD) unD();
    if (unM) unM();
    if (unS) unS();
    unD = unM = unS = null;
    drafts = {};
    via = new Set();
    sec = {};
    hid = {};
    got.d = got.s = 0;
    if (k) {
      unD = F.onSnapshot(
        Cl('quaderni', k, 'codex'),
        MC,
        qs => {
          seen('d', qs);
          const n = {};
          qs.docs.forEach(d => {
            n[d.id] = d.data();
          });
          drafts = merge(n, drafts);
          tryWant();
          render();
        },
        () => {}
      );
      // i segreti delle voci: nel quaderno del master, mai nel documento pubblico della voce
      unS = F.onSnapshot(
        Cl('quaderni', k, 'segreti'),
        MC,
        qs => {
          seen('s', qs);
          const n = {},
            h = {};
          qs.docs.forEach(d => {
            const o = d.data();
            if (o.x) n[d.id] = o.x;
            if (o.hf && typeof o.hf === 'object' && Object.keys(o.hf).length) h[d.id] = o.hf;
          });
          // mentre scrivi in un riquadro nascosto vale quello che hai scritto
          if (hidT && sel && hid[sel]) h[sel] = hid[sel];
          sec = n;
          hid = h;
          renderSec();
          if (sel) renderEd();
          dispatchEvent(new Event('eco-cx'));
        },
        () => {}
      );
      unM = F.onSnapshot(
        D('quaderni', k, 'meta', 'codex'),
        s => {
          via = new Set((s.exists() && s.data().via) || []);
          ign = new Set((s.exists() && s.data().ign) || []);
          render();
        },
        () => {}
      );
    }
    render();
  }
  onKey(keyed);
  keyed();
  const h = location.hash.slice(1).split('/');
  if (h[0] === 'codex' && h[1]) want = decodeURIComponent(h[1]);
}
