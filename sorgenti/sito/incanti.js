// gli incantesimi: l'elenco dell'SRD 5.1 in italiano (incantesimi.json, si carica solo quando serve), con in più i riassunti di quelli del gruppo che lì non ci sono.
// Un incantesimo: {n,e:nome inglese,a:[altri nomi],l:livello,s:scuola,r:rituale,t:tempo,g:gittata,c:componenti,d:durata,x:testo,u:ai livelli superiori,k:classi,ts:[car,metà],at:1 mischia|2 distanza,dm:[[tipo,[dadi per livello dello slot]]],cu:[cure],br:solo riassunto}
import {alfa, esc} from './attrezzi.js';
import {ABN} from './condizioni.js';
const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9/]+/g, ' ')
    .trim();
const ap = s => esc(String(s || '').replace(/'/g, '’'));
let DB = null,
  P = null,
  IX = null;
export const ready = () => DB;
export function load() {
  return (
    P ||
    (P = fetch('incantesimi.json')
      .then(r => {
        if (!r.ok) throw 0;
        return r.json();
      })
      .then(x => {
        IX = new Map();
        x.forEach(s => {
          s._ = norm(s.n);
          s._a = (s.a || []).map(norm).concat(norm(s.e));
          s._x = norm(s.x);
          IX.set(s._, s);
        });
        x.forEach(s =>
          s._a.forEach(a => {
            if (a && !IX.has(a)) IX.set(a, s);
          })
        );
        DB = x;
        return x;
      })
      .catch(e => {
        P = null;
        throw e;
      }))
  );
}
export const trova = n => (IX ? IX.get(norm(n)) || null : null);
const CLASSI = [
  ['B', 'Bardo'],
  ['C', 'Chierico'],
  ['D', 'Druido'],
  ['P', 'Paladino'],
  ['R', 'Ranger'],
  ['S', 'Stregone'],
  ['W', 'Warlock'],
  ['M', 'Mago']
];
export const livello = l => (l ? `${l}° livello` : 'Trucchetto');
export const conc = s => /^concentrazione/i.test(s.d);
// ogni parola cercata deve stare nel nome (o in un altro nome); se non basta, si guarda anche nel testo
export function cerca(q, f) {
  if (!DB) return [];
  f = f || {};
  const w = norm(q).split(' ').filter(Boolean),
    ok = s => (f.l == null || s.l === f.l) && (!f.k || s.k.includes(f.k)),
    out = [];
  DB.forEach(s => {
    if (!ok(s)) return;
    if (!w.length) {
      out.push([s.l, s]);
      return;
    }
    const N = ` ${s._}`,
      A = s._a.map(a => ` ${a}`).join('|');
    const p =
      s._ === w.join(' ')
        ? 0
        : N.startsWith(` ${w.join(' ')}`)
          ? 1
          : w.every(x => N.includes(` ${x}`))
            ? 2
            : w.every(x => (N + A).includes(` ${x}`))
              ? 3
              : w.every(x => x.length > 2 && (N + A).includes(x))
                ? 4
                : w.every(x => x.length > 3) && w.every(x => ` ${s._x}`.includes(` ${x}`))
                  ? 6
                  : 9;
    if (p < 9) out.push([p, s]);
  });
  const nel = out.some(x => x[0] < 6);
  return out
    .filter(x => !w.length || !nel || x[0] < 6)
    .sort((a, b) => a[0] - b[0] || a[1].l - b[1].l || alfa(a[1]._, b[1]._))
    .map(x => x[1]);
}
const mod = e => e.replace('+MOD', ' + mod').replace(/(\d)([+])(\d)/g, '$1 + $3');
// che cosa fa in una riga: il tiro, i danni, o l'inizio del testo
export function breve(s) {
  const o = [];
  if (s.at) o.push(s.at === 1 ? 'attacco in mischia' : 'attacco a distanza');
  if (s.ts) o.push(`TS ${ABN[s.ts[0]]}`);
  if (s.dm) o.push(s.dm.map(d => `${mod(d[1][0])} ${d[0]}`).join(' + ') + (s.ts && s.ts[1] ? ', metà se riesce' : ''));
  if (s.cu) o.push(`cura ${mod(s.cu[0])}`);
  if (!s.dm && !s.cu) {
    const t = s.x.replace(/'/g, '’').split(/(?<=[.:;])\s/)[0];
    o.push(t.length > 104 ? `${t.slice(0, t.lastIndexOf(' ', 100))}…` : t);
  }
  return o.join(' · ');
}
const tempo = t => (/bonus/.test(t) ? 'azione bonus' : /reazione/.test(t) ? 'reazione' : t === '1 azione' ? '' : t);
const testo = t =>
  ap(t)
    .split('\n')
    .map(p => {
      const v = p.split(' • ');
      return v.length > 1 || p.startsWith('• ')
        ? (p.startsWith('• ') ? '' : `<p>${v.shift()}</p>`) + '<ul>' + v.map(x => `<li>${x.replace(/^• /, '')}</li>`).join('') + '</ul>'
        : `<p>${p}</p>`;
    })
    .join('');
export function carta(s, o) {
  o = o || {};
  const cl = CLASSI.filter(c => s.k.includes(c[0]))
    .map(c => c[1])
    .join(', ');
  return (
    '<div class="mgc' +
    (o.stretta ? ' str' : '') +
    `"><div class="mgt"><b>${ap(s.n)}</b><small>` +
    (s.l ? (s.s ? `${esc(s.s)} di ` : '') + s.l + '° livello' : 'Trucchetto' + (s.s ? ` di ${esc(s.s.toLowerCase())}` : '')) +
    (s.r ? ' · rituale' : '') +
    (cl && !o.stretta ? ` · ${cl}` : '') +
    `</small></div><dl><div><dt>Tempo</dt><dd>${ap(s.t)}</dd></div><div><dt>Gittata</dt><dd>${ap(s.g)}</dd></div><div><dt>Durata</dt><dd>${ap(s.d)}</dd></div><div><dt>Componenti</dt><dd>${ap(s.c)}</dd></div></dl><div class="mgx">${testo(s.x)}` +
    (s.u ? `<p><b>Ai livelli superiori.</b> ${ap(s.u)}</p>` : '') +
    (s.br ? '<p class="mgn">Non è fra quelli ufficiali gratuiti: questo è il riassunto delle schede del gruppo.</p>' : '') +
    '</div></div>'
  );
}
export const CSS = /* css */ `
#mag,
#gen {
  padding: 14px 0 10px;
}
#mag[hidden],
#gen[hidden] {
  display: none;
}
.cph {
  position: sticky;
  top: -6px;
  z-index: 3;
  margin: 0 -22px;
  padding: 4px 22px 10px;
  background: linear-gradient(#1b1822 82%, rgba(27, 24, 34, 0));
}
.cph h2 {
  padding: 4px 50px 0 0;
  font:
    700 22px 'Alegreya SC',
    Georgia,
    serif;
  margin: 0 0 10px;
}
.mgf .mgq,
.mgf select {
  font: inherit;
  font-size: 16px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 8px;
  padding: 10px 12px;
}
.mgf .mgq:focus,
.mgf select:focus {
  outline: none;
  border-color: var(--gold);
}
.mgf {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
}
.mgq {
  width: 100%;
}
.mgl {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin: 2px 0 10px;
}
.mgl .ck {
  padding: 5px 10px;
  font-size: 13.5px;
}
.mgh {
  margin: 14px 0 4px;
  font:
    700 15px 'Alegreya SC',
    Georgia,
    serif;
  letter-spacing: 0.03em;
  color: var(--gold);
}
.mgr {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0 10px;
  align-items: baseline;
  width: 100%;
  text-align: left;
  font: inherit;
  color: var(--ink);
  background: none;
  border: 0;
  border-top: 1px solid rgba(var(--m-lr), 0.08);
  padding: 8px 10px;
  cursor: pointer;
  content-visibility: auto;
  contain-intrinsic-size: auto 52px;
}
.mgr:hover,
.mgr:focus-visible {
  background: rgba(227, 199, 122, 0.08);
  outline: none;
}
.mgr b {
  font-weight: 700;
  font-size: 16px;
}
.mgr em {
  font-style: normal;
  font-size: 12.5px;
  color: var(--gold);
  white-space: nowrap;
}
.mgr small {
  grid-column: 1/-1;
  font-size: 13.5px;
  line-height: 1.35;
  color: var(--muted);
}
.mgr[aria-expanded='true'] {
  background: rgba(227, 199, 122, 0.1);
  border-top-color: transparent;
  border-radius: 7px 7px 0 0;
}
.mgr[aria-expanded='true'] small {
  display: none;
}
.mgc {
  padding: 12px 14px 6px;
  margin: 0 0 8px;
  border-radius: 8px;
  background: rgba(17, 14, 22, 0.62);
  border: 1px solid rgba(227, 199, 122, 0.3);
}
.mgr + .mgc {
  border-radius: 0 0 8px 8px;
  border-top: 0;
}
.mgr + .mgc .mgt b {
  display: none;
}
.mgt b {
  display: block;
  font:
    700 19px/1.15 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold-hi);
}
.mgt small {
  font-size: 13.5px;
  color: var(--gold);
}
.mgc dl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 4px 16px;
  margin: 9px 0;
  padding: 8px 0;
  border: solid rgba(var(--m-lr), 0.1);
  border-width: 1px 0;
}
.mgc dl div {
  display: flex;
  gap: 7px;
  font-size: 14px;
  line-height: 1.35;
}
.mgc dt {
  color: var(--muted);
  flex: none;
}
.mgc dd {
  margin: 0;
}
.mgx {
  font-size: 15.5px;
  line-height: 1.5;
}
.mgx p {
  margin: 0 0 8px;
}
.mgx ul {
  margin: 0 0 8px;
  padding-left: 18px;
}
.mgx li {
  margin: 3px 0;
}
.mgx b {
  color: var(--gold-hi);
}
.mgx .mgn {
  font-size: 13px;
  color: var(--muted);
}
.mgc.str .mgx {
  font-size: 14.5px;
  max-height: 210px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.mg0 {
  color: var(--muted);
  font-size: 15px;
  margin: 14px 0;
}
@media (max-width: 760px) {
  .cph {
    margin: 0 -14px;
    padding: 4px 14px 10px;
  }
}
`;
// ---------------------------------------------------------------- il pannello del master
export function master({db, table}) {
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'mag';
  S.hidden = true;
  let lv = null,
    cl = '',
    q = '',
    open = '',
    err = false,
    H = '';
  S.innerHTML =
    '<div class="cph"><h2>Incantesimi</h2><div class="mgf"><input class="mgq" type="search" autocomplete="off" placeholder="Nome, anche in inglese, o una parola del testo" aria-label="Cerca un incantesimo"><select aria-label="Classe"><option value="">Ogni classe</option>' +
    CLASSI.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('') +
    '</select></div></div><div class="mgl" role="group" aria-label="Livello">' +
    [
      ['', 'Tutti'],
      ['0', 'Trucchetti']
    ]
      .concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(l => [String(l), `${l}°`]))
      .map(([v, n]) => '<button type="button" class="ck' + (v === '' ? ' on' : '') + `" data-ml="${v}">${n}</button>`)
      .join('') +
    '</div><div class="mgs"></div>';
  const L = S.querySelector('.mgs');
  function draw() {
    if (S.hidden) return;
    if (!DB) {
      L.innerHTML = err
        ? '<p class="mg0">Gli incantesimi non si sono caricati: controlla la rete e riapri.</p>'
        : '<p class="mg0">Un momento…</p>';
      H = '';
      return;
    }
    const T = cerca(q, {l: lv, k: cl});
    let h = '',
      g = null;
    if (!T.length)
      h =
        '<p class="mg0">Nessun incantesimo ' +
        (q ? 'con queste parole' : 'qui') +
        (lv != null || cl ? '. Prova a togliere i filtri.' : '.') +
        '</p>';
    T.forEach(s => {
      if (!q && lv == null && s.l !== g) {
        g = s.l;
        h += '<h3 class="mgh">' + (g ? `${g}° livello` : 'Trucchetti') + '</h3>';
      }
      const on = open === s._,
        t = [q || (lv != null && 0) ? livello(s.l) : '', tempo(s.t), conc(s) ? 'concentrazione' : '', s.r ? 'rituale' : '']
          .filter(Boolean)
          .join(' · ');
      h +=
        `<button type="button" class="mgr" data-ms="${esc(s._)}" aria-expanded="${on}"><b>${ap(s.n)}</b><em>${t}</em><small>${esc(breve(s))}</small></button>` +
        (on ? carta(s) : '');
    });
    if (T.length)
      h +=
        '<p class="blc">Testi dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0. <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    if (h !== H) L.innerHTML = H = h;
  }
  const apri = () => {
    if (!DB) {
      err = false;
      load()
        .then(draw)
        .catch(() => {
          err = true;
          draw();
        });
    }
    draw();
  };
  S.addEventListener('input', e => {
    if (e.target.classList.contains('mgq')) {
      q = e.target.value.trim();
      const T = q && DB ? cerca(q, {l: lv, k: cl}) : [];
      open = T.length === 1 || (T[0] && T[0]._ === norm(q)) ? T[0]._ : '';
      draw();
    }
  });
  S.addEventListener('change', e => {
    if (e.target.tagName === 'SELECT') {
      cl = e.target.value;
      draw();
    }
  });
  S.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('mgq')) {
      const b = S.querySelector('.mgr');
      if (b && b.dataset.ms !== open) b.click();
    }
  });
  S.addEventListener('click', e => {
    const f = e.target.closest('[data-ml]'),
      r = e.target.closest('[data-ms]');
    if (f) {
      lv = f.dataset.ml === '' ? null : +f.dataset.ml;
      S.querySelectorAll('[data-ml]').forEach(b => b.classList.toggle('on', b === f));
      draw();
      return;
    }
    if (r) {
      const y = r.getBoundingClientRect().top,
        k = r.dataset.ms,
        C = S.closest('#cass') || document.scrollingElement;
      open = open === k ? '' : k;
      draw();
      const n = [...S.querySelectorAll('[data-ms]')].find(b => b.dataset.ms === k);
      if (n) {
        C.scrollTop += n.getBoundingClientRect().top - y;
        n.focus({preventScroll: true});
      }
    }
  });
  addEventListener('eco-regia', e => {
    const R = document.getElementById('regia');
    if (R && S.parentNode !== R.parentNode) R.after(S);
    const on = !!(e.detail && e.detail.panel === 'mag');
    const era = S.hidden;
    S.hidden = !on;
    if (on && era) {
      apri();
      if (matchMedia('(hover:hover)').matches) S.querySelector('.mgq').focus({preventScroll: true});
    }
  });
  // da un altro pannello: «mostrami questo»
  window.__incanti = {
    mostra: n => {
      q = n;
      S.querySelector('.mgq').value = n;
      lv = null;
      cl = '';
      S.querySelector('select').value = '';
      S.querySelectorAll('[data-ml]').forEach(b => b.classList.toggle('on', b.dataset.ml === ''));
      const s = trova(n);
      open = s ? s._ : '';
      apri();
    }
  };
}
