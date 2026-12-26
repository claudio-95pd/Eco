// la penna del master: una barra di formattazione sopra il riquadro in cui sta scrivendo.
// Seleziona una parola e tocca un colore: il testo resta semplice, i segni li leggono le schede dei giocatori.
const SEL = '#slist .rs, #slist .pr, .mods textarea, #cxe .tx, #cxe .nx, #regia textarea, #inv textarea';
const B = [
  ['B', '**', '**', 'Grassetto (Ctrl+B)', '<b>G</b>'],
  ['o', '*', '*', 'Oro: nomi e cose importanti'],
  ['r', '#', '#', 'Rosso: pericoli e nemici'],
  ['v', '+', '+', 'Verde: alleati e cose buone'],
  ['a', '~', '~', 'Azzurro: magia e misteri'],
  ['l', '[[', ']]', 'Voce del Codex (Ctrl+K): il nome diventa un link, o finisce tra quelli da creare', '[[ ]]']
];
export function start() {
  const css = document.createElement('style');
  css.textContent = /* css */ `
#penna {
  position: fixed;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  background: var(--m-s2, #1a2029);
  border: 1px solid rgba(227, 199, 122, 0.4);
  border-radius: 10px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.45);
}
#penna[hidden] {
  display: none;
}
#penna button {
  min-width: 32px;
  height: 30px;
  padding: 0 8px;
  border: 0;
  border-radius: 7px;
  background: none;
  color: var(--ink);
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
}
#penna button:hover,
#penna button:focus-visible {
  background: #262e3a;
  outline: none;
}
#penna .sw {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  display: block;
}
#penna .sw-o {
  background: #e8c76a;
}
#penna .sw-r {
  background: #ef7d6c;
}
#penna .sw-v {
  background: #86d394;
}
#penna .sw-a {
  background: #82c4f2;
}
#penna .sep {
  width: 1px;
  height: 18px;
  background: rgba(var(--m-lr, 255, 255, 255), 0.14);
  margin: 0 3px;
}
`;
  document.head.appendChild(css);
  const bar = document.createElement('div');
  bar.id = 'penna';
  bar.hidden = true;
  bar.setAttribute('role', 'toolbar');
  bar.setAttribute('aria-label', 'Formattazione del testo');
  bar.innerHTML = B.map(
    (b, i) =>
      (i === 1 || i === 5 ? '<span class="sep"></span>' : '') +
      `<button type="button" data-k="${b[0]}" title="${b[3]}" aria-label="${b[3]}">${b[4] || `<i class="sw sw-${b[0]}"></i>`}</button>`
  ).join('');
  document.body.appendChild(bar);
  let cur = null;
  const place = () => {
    if (!cur) return;
    const r = cur.getBoundingClientRect(),
      h = bar.offsetHeight || 38,
      w = bar.offsetWidth || 260;
    if (r.bottom < 90 || r.top > innerHeight - 20) {
      bar.style.visibility = 'hidden';
      return;
    }
    bar.style.visibility = '';
    bar.style.top = `${Math.max(r.top - h - 6, 58)}px`;
    bar.style.left = Math.max(8, Math.min(r.right - w, innerWidth - w - 8)) + 'px';
  };
  document.addEventListener('focusin', e => {
    if (e.target.matches && e.target.matches(SEL) && !e.target.disabled) {
      cur = e.target;
      bar.hidden = false;
      place();
    }
  });
  document.addEventListener('focusout', e => {
    if (e.target === cur)
      setTimeout(() => {
        if (document.activeElement !== cur) {
          bar.hidden = true;
          cur = null;
        }
      }, 150);
  });
  addEventListener('scroll', place, true);
  addEventListener('resize', place);
  document.addEventListener('input', e => {
    if (e.target === cur) place();
  });
  bar.addEventListener('mousedown', e => e.preventDefault());
  bar.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !cur) return;
    const d = B.find(x => x[0] === b.dataset.k);
    wrap(cur, d[1], d[2]);
  });
  document.addEventListener('keydown', e => {
    if (!cur || document.activeElement !== cur || !(e.ctrlKey || e.metaKey) || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'b') {
      e.preventDefault();
      wrap(cur, '**', '**');
    } else if (k === 'k') {
      e.preventDefault();
      wrap(cur, '[[', ']]');
    }
  });
}
export function wrap(t, a, b) {
  const s = t.selectionStart,
    e = t.selectionEnd,
    sel = t.value.slice(s, e);
  // gli spazi restano fuori dai segni: «*Marta *» non si colorerebbe
  const lead = sel.match(/^\s*/)[0],
    trail = sel.slice(lead.length).match(/\s*$/)[0],
    core = sel.slice(lead.length, sel.length - trail.length),
    ins = lead + a + core + b + trail;
  t.focus();
  let ok = false;
  try {
    ok = document.execCommand('insertText', false, ins);
  } catch (x) {}
  if (!ok) {
    t.setRangeText(ins, s, e, 'end');
    t.dispatchEvent(new Event('input', {bubbles: true}));
  }
  const ps = s + lead.length + a.length;
  t.setSelectionRange(ps, ps + core.length);
}
