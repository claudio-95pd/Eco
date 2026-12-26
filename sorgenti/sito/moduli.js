// i moduli della preparazione: schede pronte da compilare dentro una sessione (negozio, PNG, luogo, incontro, indizio).
// Stanno nella preparazione, quindi sotto la parola del master: tavoli/{t}/quaderni/{chiave}/prep/{sessione}.mod
import {alfa, esc, rid} from './attrezzi.js';
import {CN, norm, entryHTML, rich, index, paras} from './codex.js';
export const TIPI = {
  negozio: {
    n: 'Negozio',
    c: 'attivita',
    f: [
      ['nome', 'Nome del negozio', 'i'],
      ['mercante', 'Mercante', 'i', 'Chi lo gestisce'],
      ['merce', 'Cosa vende', 't', 'Un oggetto per riga, con il prezzo'],
      ['speciali', 'Oggetti particolari', 't', 'Quello che non si trova altrove'],
      ['attivita', 'Attività collegate', 't', 'Chi ci lavora, chi ci passa, cosa succede'],
      ['note', 'Solo per te', 't', 'Segreti, debiti, cosa nasconde']
    ],
    pub: [
      ['mercante', 'Mercante'],
      ['merce', 'Cosa vende'],
      ['speciali', 'Oggetti particolari'],
      ['attivita', 'Attività collegate']
    ]
  },
  png: {
    n: 'PNG',
    c: 'personaggi',
    f: [
      ['nome', 'Nome', 'i'],
      ['aspetto', 'Aspetto e voce', 't', 'Come si presenta, come parla'],
      ['vuole', 'Cosa vuole', 't'],
      ['sa', 'Cosa sa', 't'],
      ['note', 'Segreto', 't', 'Solo per te']
    ],
    pub: [['aspetto', '']]
  },
  luogo: {
    n: 'Luogo',
    c: 'luoghi',
    f: [
      ['nome', 'Nome', 'i'],
      ['sensi', 'Cosa si vede, si sente, si annusa', 't'],
      ['dentro', 'Cosa c’è', 't'],
      ['pericoli', 'Pericoli', 't'],
      ['note', 'Indizi e segreti', 't', 'Solo per te']
    ],
    pub: [
      ['sensi', ''],
      ['dentro', '']
    ]
  },
  incontro: {
    n: 'Incontro',
    c: null,
    f: [
      ['nome', 'Chi o cosa', 'i'],
      ['nemici', 'Nemici', 't', 'Uno per riga: nome, PF, CA, bonus di iniziativa'],
      ['tattica', 'Tattica e terreno', 't'],
      ['bottino', 'Ricompense', 't']
    ],
    pub: []
  },
  trappola: {
    n: 'Trappola',
    c: null,
    f: [
      ['nome', 'Che trappola', 'i'],
      ['vista', 'Che cosa si vede', 't'],
      ['cerca', 'Che cosa trova chi cerca', 't'],
      ['scatta', 'Quando scatta, e che cosa fa', 't'],
      ['ferma', 'Come fermarla', 't'],
      ['note', 'Chi l’ha messa, e il resto', 't']
    ],
    pub: []
  },
  indizio: {
    n: 'Indizio',
    c: null,
    f: [
      ['nome', 'Cosa', 'i'],
      ['dove', 'Dove si trova', 't'],
      ['rivela', 'Cosa rivela', 't'],
      ['se', 'Se non lo trovano', 't', 'Un altro modo per arrivarci']
    ],
    pub: []
  }
};
const XMAP = {
  png: {aspetto: 'f.asp', vuole: 'f.vuole', sa: 'note', note: 'sx'},
  negozio: {mercante: 'f.gest', merce: 'f.offre', speciali: 'f.rari', attivita: 'x', note: 'sx'},
  luogo: {sensi: 'f.atm', dentro: 'f.punti', pericoli: 'f.peric', note: 'sx'}
};
// «Spada, 15 mo» · «Spada - 15 mo» · «Spada: 15 mo» diventano righe di listino «Spada | 15 mo»
const listino = t =>
  String(t || '')
    .split('\n')
    .map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, ''))
    .map(l =>
      /\|/.test(l)
        ? l
        : l.replace(/^(.+?)\s*(?:[,:–—-]\s*|\s+)(\d+(?:[.,]\d+)?\s*(?:mo|ma|mr|mp|monete?|oro|argento|rame)\b.*)$/i, '$1 | $2')
    )
    .join('\n');

export function start({F, db, table, getKey, PREP}) {
  const css = document.createElement('style');
  css.textContent = /* css */ `
.pcol {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}
.mods {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.mods[hidden] {
  display: none;
}
.md {
  background: var(--m-in, #0f1318);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  border-left: 3px solid #82c4f2;
  border-radius: 9px;
}
.md[data-t='negozio'] {
  border-left-color: #e8c76a;
}
.md[data-t='png'] {
  border-left-color: #86d394;
}
.md[data-t='luogo'] {
  border-left-color: #82c4f2;
}
.md[data-t='incontro'] {
  border-left-color: #ef7d6c;
}
.md[data-t='indizio'] {
  border-left-color: #c9a4f0;
}
.md[data-t='trappola'] {
  border-left-color: #e79a55;
}
.mdh {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 8px 7px 10px;
}
.mdt {
  font-size: 12px;
  letter-spacing: 0.06em;
  color: var(--muted);
  white-space: nowrap;
}
.mdh .mdn {
  flex: 1;
  min-width: 0;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--ink);
  background: none;
  border: 1px solid transparent;
  border-radius: 7px;
  padding: 4px 7px;
}
.mdh .mdn:hover {
  border-color: rgba(var(--m-lr, 255, 255, 255), 0.12);
}
.mdh .mdn:focus {
  outline: none;
  border-color: #e3c77a;
  background: var(--m-bg, #0b0e12);
}
.mdh button {
  background: none;
  border: 0;
  color: var(--muted);
  font: inherit;
  font-size: 13.5px;
  cursor: pointer;
  padding: 5px 7px;
  border-radius: 6px;
}
.mdh button:hover {
  color: var(--ink);
  background: var(--m-s2, #1a2029);
}
.mdh .mdd.armed {
  color: var(--danger);
}
.mdb {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  padding: 2px 12px 12px;
}
.md.shut .mdb {
  display: none;
}
.mdb label {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}
.mdb label.w {
  grid-column: 1/-1;
}
.mdb input,
.mdb textarea {
  font: inherit;
  font-size: 15px;
  font-weight: 400;
  color: var(--ink);
  background: var(--m-bg, #0b0e12);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 7px;
  padding: 8px 10px;
}
.mdb textarea {
  min-height: 64px;
  resize: vertical;
  line-height: 1.5;
}
.mdb input:focus,
.mdb textarea:focus {
  outline: none;
  border-color: #e3c77a;
}
.mda {
  grid-column: 1/-1;
  display: flex;
  align-items: center;
  gap: 10px;
}
.mda .sv {
  flex: 1;
  font-size: 12.5px;
  color: var(--muted);
}
.mda .bt {
  padding: 7px 12px;
  font-size: 14px;
}
.madd {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 13.5px;
  color: var(--muted);
}
.madd button {
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: none;
  border: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.22);
  border-radius: 20px;
  padding: 4px 11px;
  cursor: pointer;
}
.madd button:hover {
  border-style: solid;
  border-color: #e3c77a;
}
.madd button.mpk {
  border-style: solid;
  border-color: rgba(227, 199, 122, 0.55);
  color: #f4dfa0;
}
.md[data-t='cx'] {
  border-left-color: #e3c77a;
}
.mdh .mdr {
  flex: 1;
  min-width: 0;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--ink);
  padding: 4px 7px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.mdv {
  grid-column: 1/-1;
  font-size: 15px;
  line-height: 1.5;
  color: var(--ink);
  padding: 4px 2px 0;
  min-width: 0;
}
.mdv > :first-child {
  margin-top: 0;
}
.mdv .cx-fs {
  margin: 0.6em 0;
}
.mdv .mdsec {
  margin: 0.6em 0 0;
  padding: 0.6em 0.8em;
  border-radius: 9px;
  border: 1px solid rgba(226, 120, 107, 0.45);
  background: rgba(226, 120, 107, 0.08);
}
.mdv .mdsec b {
  display: block;
  color: #ec8b7e;
  font-size: 12.5px;
  margin-bottom: 2px;
}
.mdv .mdgone {
  color: var(--danger);
}
.mpkw {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border: 1px solid rgba(227, 199, 122, 0.3);
  border-radius: 10px;
  background: var(--m-in, #0f1318);
}
.mpkw input {
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-bg, #0b0e12);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.16);
  border-radius: 8px;
  padding: 8px 10px;
}
.mpkw input:focus {
  outline: none;
  border-color: #e3c77a;
}
.mpkr {
  display: flex;
  flex-direction: column;
  max-height: 280px;
  overflow: auto;
}
.mpkr button {
  display: flex;
  align-items: baseline;
  gap: 9px;
  text-align: left;
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: none;
  border: 0;
  border-radius: 7px;
  padding: 7px 8px;
  cursor: pointer;
}
.mpkr button:hover,
.mpkr button:focus-visible {
  background: var(--m-s2, #1a2029);
  outline: none;
}
.mpkr button small {
  color: var(--muted);
  font-size: 12.5px;
  white-space: nowrap;
}
.mpkr button[disabled] {
  opacity: 0.45;
  cursor: default;
}
.mpkr p {
  margin: 4px 8px;
  color: var(--muted);
  font-size: 13.5px;
}
`;
  document.head.appendChild(css);
  const shut = new Set(),
    timers = {},
    dirty = {};
  const D = sid => F.doc(db, 'tavoli', table, 'quaderni', getKey(), 'prep', sid);
  const mods = sid => (PREP[sid] && PREP[sid].mod) || [];
  // una voce del Codex dentro la preparazione: si legge com'è nel Codex, qui si scrivono solo le note di stasera
  function cardCx(m) {
    const d = document.createElement('div');
    d.className = 'md';
    d.dataset.k = m.k;
    d.dataset.t = 'cx';
    d.dataset.ref = m.ref || '';
    d.innerHTML =
      '<div class="mdh"><span class="mdt"></span><b class="mdr"></b><button type="button" class="mdo">Modifica nel Codex</button><button type="button" class="mdc" aria-label="Riduci o apri">▾</button><button type="button" class="mdd">Togli</button></div>' +
      '<div class="mdb"><div class="mdv"></div><label class="w"><span>Note per questa sessione</span><textarea data-f="note" placeholder="Cosa serve stasera: cosa sanno, cosa è cambiato, cosa mostrare"></textarea></label>' +
      '<div class="mda"><span class="sv"></span><button type="button" class="bt mdnt">Porta le note nella voce</button></div></div>';
    paintCx(d);
    return d;
  }
  const cxGet = id => (window.__cxAll ? window.__cxAll() : []).find(e => e.id === id);
  function paintCx(el) {
    const id = el.dataset.ref,
      e = cxGet(id),
      sx = window.__cxSec ? window.__cxSec(id) : '';
    el.querySelector('.mdt').textContent = e ? (CN[e.c] || 'Codex') + (e.st === 'pub' ? '' : ' · bozza') : 'Codex';
    el.querySelector('.mdr').textContent = e ? e.t || 'Senza titolo' : 'Voce eliminata';
    let h;
    if (!e) h = '<p class="mdgone">La voce non è più nel Codex. Le note di questa sessione restano qui sotto.</p>';
    else {
      const all = window.__cxAll ? window.__cxAll() : [],
        ix = index(all.map(x => ({id: x.id, t: x.t, al: x.al || []})));
      h =
        entryHTML(e, p => rich(p, ix, {skip: id})) ||
        '<p style="color:var(--muted)">La voce è ancora vuota: scrivila nel Codex con «Modifica nel Codex».</p>';
      if (sx && sx.trim()) h += `<div class="mdsec"><b>Segreti, solo per te</b>${paras(sx, esc)}</div>`;
    }
    const v = el.querySelector('.mdv');
    if (v.dataset.h !== h) {
      v.innerHTML = h;
      v.dataset.h = h;
    }
  }
  addEventListener('eco-cx', () => document.querySelectorAll('.md[data-t=cx]').forEach(paintCx));
  function card(m) {
    if (m.t === 'cx') return cardCx(m);
    const T = TIPI[m.t] || TIPI.indizio,
      d = document.createElement('div');
    d.className = 'md';
    d.dataset.k = m.k;
    d.dataset.t = m.t;
    d.innerHTML =
      `<div class="mdh"><span class="mdt">${T.n}</span><input class="mdn" data-f="nome" placeholder="${esc(T.f[0][1])}" autocomplete="off" aria-label="${esc(T.f[0][1])}"><button type="button" class="mdc" aria-label="Riduci o apri">▾</button><button type="button" class="mdd">Togli</button></div><div class="mdb">` +
      T.f
        .slice(1)
        .map(
          f =>
            '<label class="' +
            (f[2] === 't' && T.f.length <= 5 ? 'w' : '') +
            `"><span>${esc(f[1])}</span>` +
            (f[2] === 'i'
              ? `<input data-f="${f[0]}" autocomplete="off"` + (f[3] ? ` placeholder="${esc(f[3])}"` : '') + '>'
              : `<textarea data-f="${f[0]}"` + (f[3] ? ` placeholder="${esc(f[3])}"` : '') + '></textarea>') +
            '</label>'
        )
        .join('') +
      '<div class="mda"><span class="sv"></span>' +
      (m.t === 'trappola' && m.ref ? '<button type="button" class="bt mtr">Falla scattare</button>' : '') +
      (T.c ? '<button type="button" class="bt mdx"></button>' : '') +
      '</div></div>';
    return d;
  }
  // compilati mentre la sessione era chiusa: i campi prendono la loro altezza quando si vede
  const larghe = new WeakMap(),
    cresci = window.ResizeObserver
      ? new ResizeObserver(l =>
          l.forEach(e => {
            const w = Math.round(e.contentRect.width);
            if (w && larghe.get(e.target) !== w) {
              larghe.set(e.target, w);
              requestAnimationFrame(() => e.target.querySelectorAll('textarea').forEach(grow));
            } else if (!w) larghe.delete(e.target);
          })
        )
      : null;
  function grow(t) {
    if (!t.offsetParent) return;
    t.style.height = 'auto';
    t.style.height = `${Math.max(64, t.scrollHeight + 2)}px`;
  }
  // chiamata da master.html ogni volta che una sessione si ridisegna
  function fill(a, sid) {
    const col = a.querySelector('.pcol');
    if (!col) return;
    let box = col.querySelector('.mods');
    if (!box) {
      box = document.createElement('div');
      box.className = 'mods';
      col.appendChild(box);
    }
    if (!getKey()) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.inert = !window.__ecoPrepOk;
    if (!box.querySelector('.madd')) {
      if (cresci) cresci.observe(box);
      box.innerHTML =
        '<div class="mdl"></div><div class="madd"><span>Aggiungi un modulo:</span>' +
        Object.keys(TIPI)
          .map(t => `<button type="button" data-mt="${t}">${TIPI[t].n}</button>`)
          .join('') +
        '<button type="button" class="mpk" data-mpk>Dal Codex…</button></div><div class="mpkw" hidden><input type="search" placeholder="Cerca una voce del Codex: nome, categoria…" aria-label="Cerca una voce del Codex"><div class="mpkr"></div></div>';
    }
    const l = box.querySelector('.mdl'),
      ms = mods(sid),
      ae = document.activeElement,
      keys = ms.map(m => m.k);
    [...l.children].forEach(el => {
      if (keys.indexOf(el.dataset.k) < 0 && !el.contains(ae)) el.remove();
    });
    ms.forEach((m, i) => {
      let el = l.querySelector(`[data-k="${CSS.escape(m.k)}"]`);
      if (!el) el = card(m);
      if (l.children[i] !== el && !el.contains(ae)) l.insertBefore(el, l.children[i] || null);
      el.classList.toggle('shut', shut.has(m.k));
      el.querySelector('.mdc').textContent = shut.has(m.k) ? '▸' : '▾';
      el.querySelectorAll('[data-f]').forEach(inp => {
        const v = (m.f && m.f[inp.dataset.f]) || '';
        if (inp !== ae && !dirty[sid] && inp.value !== v) inp.value = v;
        if (inp.tagName === 'TEXTAREA') grow(inp);
      });
      if (m.t === 'trappola' && m.ref) el.dataset.ref = m.ref;
      if (m.t === 'cx') {
        if (el.dataset.ref !== (m.ref || '')) {
          el.dataset.ref = m.ref || '';
        }
        paintCx(el);
      }
      const x = el.querySelector('.mdx');
      if (x) {
        const id = window.__cxFind && m.f && m.f.nome ? window.__cxFind(m.f.nome) : null;
        x.textContent = id ? 'Collega alla voce del Codex' : 'Porta nel Codex';
        x.dataset.id = id || '';
      }
    });
  }
  function collect(sid, box) {
    return [...box.querySelectorAll('.md')].map(el => {
      const f = {};
      el.querySelectorAll('[data-f]').forEach(i => {
        if (i.value.trim()) f[i.dataset.f] = i.value;
      });
      const m = {k: el.dataset.k, t: el.dataset.t, f};
      if (el.dataset.ref) m.ref = el.dataset.ref;
      return m;
    });
  }
  const boxes = {};
  function save(sid, box, now) {
    clearTimeout(timers[sid]);
    boxes[sid] = box;
    const go = () => {
      timers[sid] = 0;
      if (!getKey()) return;
      const mod = collect(sid, box);
      PREP[sid] = Object.assign({}, PREP[sid], {mod});
      box.querySelectorAll('.sv').forEach(s => {
        s.textContent = '…';
      });
      F.setDoc(D(sid), {mod, at: Date.now()}, {merge: true})
        .then(() => {
          if (!timers[sid]) dirty[sid] = 0;
          box.querySelectorAll('.sv').forEach(s => {
            s.textContent = 'salvato';
          });
        })
        .catch(() =>
          box.querySelectorAll('.sv').forEach(s => {
            s.textContent = 'non salvato';
          })
        );
    };
    if (now) go();
    else timers[sid] = setTimeout(go, 600);
  }
  const flush = () => {
    for (const sid in timers) if (timers[sid]) save(sid, boxes[sid], true);
  };
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  const sidOf = el => {
    const a = el.closest('.ss');
    return a && a.dataset.id;
  };
  function pick(box, sid) {
    const w = box.querySelector('.mpkw'),
      q = norm(w.querySelector('input').value),
      have = new Set(
        mods(sid)
          .filter(m => m.ref)
          .map(m => m.ref)
      );
    const all = (window.__cxAll ? window.__cxAll() : [])
      .filter(e => !q || norm([e.t, (e.al || []).join(' '), CN[e.c] || '', e.g || ''].join(' ')).indexOf(q) >= 0)
      .sort((a, b) => alfa(String(a.t), String(b.t)))
      .slice(0, 14);
    w.querySelector('.mpkr').innerHTML = all.length
      ? all
          .map(
            e =>
              `<button type="button" data-mref="${esc(e.id)}"` +
              (have.has(e.id) ? ' disabled' : '') +
              `>${esc(e.t || 'Senza titolo')}<small>${esc(CN[e.c] || '')}` +
              (e.st === 'pub' ? '' : ' · bozza') +
              (have.has(e.id) ? ' · già qui' : '') +
              '</small></button>'
          )
          .join('')
      : '<p>Nessuna voce con questo nome.</p>';
  }
  function addCx(box, sid, id, f) {
    const m = {k: rid(), t: 'cx', ref: id, f: f || {}};
    PREP[sid] = Object.assign({}, PREP[sid], {mod: mods(sid).concat(m)});
    fill(box.closest('.ss'), sid);
    save(sid, box, true);
    return m;
  }
  // un modulo scritto a mano diventa collegato: i campi finiscono nella voce (o restano qui come note), niente si perde
  function link(box, sid, el, create) {
    const T = TIPI[el.dataset.t],
      M = XMAP[el.dataset.t] || {},
      v = f => {
        const i = el.querySelector(`[data-f="${f}"]`);
        return i ? i.value.trim() : '';
      },
      nome = v('nome');
    if (!nome) {
      el.querySelector('.mdn').focus();
      return;
    }
    const lab = f => (T.f.find(x => x[0] === f) || [f, f])[1],
      note = [],
      o = {t: nome, c: T.c, x: '', f: {}};
    let sx = '';
    T.f.slice(1).forEach(([k]) => {
      const val = v(k);
      if (!val) return;
      const to = create ? M[k] || 'note' : 'note';
      if (to === 'sx') sx = (sx ? `${sx}\n\n` : '') + val;
      else if (to === 'x') o.x = (o.x ? `${o.x}\n\n` : '') + `## ${lab(k)}\n${val}`;
      else if (to.indexOf('f.') === 0) o.f[to.slice(2)] = to === 'f.offre' ? listino(val) : val;
      else note.push(`**${lab(k)}:** ` + (val.indexOf('\n') >= 0 ? `\n${val}` : val));
    });
    let id = create ? null : el.querySelector('.mdx').dataset.id;
    if (create) {
      id = window.__cxDraft && window.__cxDraft(o);
      if (!id) return;
      if (sx && window.__cxSecSet) window.__cxSecSet(id, sx);
    } else if (sx) note.push(`**${lab('note')}:** ${sx}`);
    const ms = mods(sid),
      i = ms.findIndex(m => m.k === el.dataset.k);
    if (i < 0) return;
    const nm = {k: ms[i].k, t: 'cx', ref: id, f: note.length ? {note: note.join('\n')} : {}};
    PREP[sid] = Object.assign({}, PREP[sid], {mod: ms.slice(0, i).concat(nm, ms.slice(i + 1))});
    el.remove();
    fill(box.closest('.ss'), sid);
    save(sid, box, true);
  }
  document.addEventListener('input', e => {
    const box = e.target.closest && e.target.closest('.mods');
    if (!box) return;
    const sid = sidOf(box);
    if (!sid) return;
    if (e.target.closest('.mpkw')) {
      pick(box, sid);
      return;
    }
    if (e.target.tagName === 'TEXTAREA') grow(e.target);
    dirty[sid] = 1;
    save(sid, box);
  });
  document.addEventListener('click', e => {
    const t = e.target,
      box = t.closest && t.closest('.mods');
    if (!box) return;
    const sid = sidOf(box);
    if (!sid) return;
    if (t.closest('[data-mpk]')) {
      const w = box.querySelector('.mpkw');
      w.hidden = !w.hidden;
      if (!w.hidden) {
        pick(box, sid);
        w.querySelector('input').focus();
      }
      return;
    }
    const mr = t.closest('[data-mref]');
    if (mr) {
      if (mr.disabled) return;
      const w = box.querySelector('.mpkw');
      w.hidden = true;
      w.querySelector('input').value = '';
      addCx(box, sid, mr.dataset.mref);
      return;
    }
    const mt = t.closest('[data-mt]');
    if (mt) {
      const m = {k: rid(), t: mt.dataset.mt, f: {}};
      PREP[sid] = Object.assign({}, PREP[sid], {mod: mods(sid).concat(m)});
      const a = box.closest('.ss');
      fill(a, sid);
      save(sid, box, true);
      const n = box.querySelector(`[data-k="${m.k}"] .mdn`);
      if (n) n.focus();
      return;
    }
    const el = t.closest('.md');
    if (!el) return;
    const k = el.dataset.k;
    if (t.closest('.mdc')) {
      shut.has(k) ? shut.delete(k) : shut.add(k);
      fill(box.closest('.ss'), sid);
      return;
    }
    if (t.closest('.mdd')) {
      const b = t.closest('.mdd');
      if (!b.classList.contains('armed')) {
        b.classList.add('armed');
        b.textContent = 'Conferma';
        setTimeout(() => {
          b.classList.remove('armed');
          b.textContent = 'Togli';
        }, 3500);
        return;
      }
      el.remove();
      save(sid, box, true);
      return;
    }
    if (t.closest('.mtr')) {
      if (window.__trappole) window.__trappole.apri(el.dataset.ref);
      return;
    }
    if (t.closest('.mdo')) {
      if (el.dataset.ref) location.hash = `codex/${encodeURIComponent(el.dataset.ref)}`;
      return;
    }
    const nb = t.closest('.mdnt');
    if (nb) {
      const ta = el.querySelector('[data-f=note]'),
        x = ta.value.trim(),
        sv = el.querySelector('.sv');
      if (!x) {
        ta.focus();
        return;
      }
      if (!window.__cxNote || !cxGet(el.dataset.ref)) {
        sv.textContent = 'la voce non c’è più';
        return;
      }
      window
        .__cxNote(el.dataset.ref, sid, x)
        .then(() => {
          sv.textContent = 'aggiunte alla voce, tra gli appunti di questa sessione';
        })
        .catch(() => {
          sv.textContent = 'non aggiunte';
        });
      return;
    }
    const x = t.closest('.mdx');
    if (x) {
      link(box, sid, el, !x.dataset.id);
      return;
    }
  });
  // un modulo già compilato che arriva da un'altra parte dell'app (le trappole del generatore)
  function aggiungi(sid, o) {
    if (!getKey() || !window.__ecoPrepOk) return false;
    const m = Object.assign({k: rid()}, o);
    const a = document.querySelector(`.ss[data-id="${CSS.escape(sid)}"]`),
      box = a && a.querySelector('.mods');
    if (timers[sid] && boxes[sid]) save(sid, boxes[sid], true);
    const mod = mods(sid).concat(m);
    PREP[sid] = Object.assign({}, PREP[sid], {mod});
    if (box && box.querySelector('.madd')) fill(a, sid);
    F.setDoc(D(sid), {mod, at: Date.now()}, {merge: true}).catch(() => {});
    return true;
  }
  window.__mods = {fill, aggiungi};
}
