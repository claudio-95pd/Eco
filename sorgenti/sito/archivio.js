// la copia di sicurezza del tavolo: tutto quello che il gruppo ha costruito, in un file da tenere al sicuro.
// Il master la scarica quando vuole; il suo dispositivo ne tiene da solo qualcuna (a fine serata e una volta al giorno).
// Dentro: le voci del Codex e le cronache, le mappe, l'inventario, le schede, il manuale, i suoni caricati, i messaggi e i documenti;
// con la parola del master anche il quaderno (preparazione, segreti, PNG, indovinelli, trascrizioni). Le chiavi dei servizi e l'audio no.
// Il file: {app,tipo,v,at,t:impronta del tavolo,q:con il quaderno,n:{gruppo:quanti},d:[[percorso,dati]]}; «~/…» sta sotto il quaderno.
import {esc} from './attrezzi.js';
const GROUPS = [
  {id: 'codex', n: 'Codex e cronache', pub: ['codex', 'sessioni'], q: ['codex', 'segreti', 'meta']},
  {id: 'mappe', n: 'Mappe e segnalini', pub: ['mappa'], sub: [['mappe', 'img']]},
  {id: 'inv', n: 'Inventario e cassa', pub: ['inventario', 'cassa', 'semi'], q: ['oggetti']},
  {id: 'bib', n: 'Biblioteca', pub: ['biblioteca'], q: ['biblioteca']},
  {id: 'posta', n: 'Messaggi e documenti', pub: ['messaggi', 'documenti', 'letti'], q: ['inviati', 'documenti']},
  {id: 'prep', n: 'Preparazione, PNG e indovinelli', q: ['prep', 'nemici', 'enigmi']},
  {id: 'reg', n: 'Trascrizioni e voci', q: ['voci'], qsub: [['reg', 'pz']]},
  {id: 'suoni', n: 'Suoni caricati e banco', pub: ['suonifile'], stato: ['banco']},
  {
    id: 'schede',
    n: 'Schede dei personaggi',
    pub: ['pg', 'eventi'],
    off: true,
    why: 'riporta punti ferita, slot e appunti com’erano: serve solo se una scheda si è persa'
  }
];
const SKIP = new Set(['~/meta/reg']); // le chiavi di Groq e Gemini restano fuori
const fnv = s => {
  let h = 2166136261;
  for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return (h >>> 0).toString(36);
};
export const impronta = fnv;
const plainOf = v =>
  JSON.parse(JSON.stringify(v, (k, x) => (x && typeof x === 'object' && typeof x.toMillis === 'function' ? x.toMillis() : x)));
const size = n => (n > 1048576 ? `${(n / 1048576).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const when = t => {
  const d = new Date(t),
    o = new Date(),
    y = new Date(Date.now() - 864e5),
    hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  return d.toDateString() === o.toDateString()
    ? `oggi alle ${hm}`
    : d.toDateString() === y.toDateString()
      ? `ieri alle ${hm}`
      : d.toLocaleDateString('it-IT', {day: 'numeric', month: 'long'}) + ` alle ${hm}`;
};

// ---------------- leggere tutto ----------------
export async function collect({F, db, table, getKey}, prog) {
  const k = getKey && getKey(),
    out = [],
    n = {};
  const T = (...p) => ['tavoli', table, ...p],
    add = (g, p, d) => {
      if (SKIP.has(p)) return;
      out.push([p, plainOf(d)]);
      n[g] = (n[g] || 0) + 1;
    };
  const steps = [];
  GROUPS.forEach(g => {
    (g.pub || []).forEach(c => steps.push([g.id, c, 0]));
    (g.sub || []).forEach(c => steps.push([g.id, c, 0, 1]));
    (g.stato || []).forEach(c => steps.push([g.id, c, 0, 2]));
    if (k) {
      (g.q || []).forEach(c => steps.push([g.id, c, 1]));
      (g.qsub || []).forEach(c => steps.push([g.id, c, 1, 1]));
    }
  });
  let i = 0;
  for (const [g, c, inq, kind] of steps) {
    prog && prog(++i, steps.length);
    const base = inq ? ['quaderni', k] : [],
      pre = inq ? '~/' : '';
    if (kind === 2) {
      const s = await F.getDoc(F.doc(db, ...T('stato', c)));
      if (s.exists()) add(g, `stato/${c}`, s.data());
      continue;
    }
    const coll = kind === 1 ? c[0] : c,
      q = await F.getDocs(F.collection(db, ...T(...base, coll)));
    for (const d of q.docs) {
      add(g, pre + coll + '/' + d.id, d.data());
      if (kind === 1) {
        const s = await F.getDocs(F.collection(db, ...T(...base, coll, d.id, c[1])));
        s.docs.forEach(x => add(g, pre + coll + '/' + d.id + '/' + c[1] + '/' + x.id, x.data()));
      }
    }
  }
  return {app: 'I segreti di Dorea', tipo: 'copia di sicurezza', v: 1, at: Date.now(), t: fnv(table), q: !!k, n, d: out};
}

// ---------------- le copie tenute su questo dispositivo ----------------
const DB = 'eco-copie',
  ST = 'copie',
  KEEP = 6;
function idb() {
  return new Promise((res, rej) => {
    if (!window.indexedDB) {
      rej(new Error('niente IndexedDB'));
      return;
    }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => {
      if (!r.result.objectStoreNames.contains(ST)) r.result.createObjectStore(ST, {keyPath: 'at'});
    };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function tx(mode, f) {
  const d = await idb();
  return new Promise((res, rej) => {
    const t = d.transaction(ST, mode),
      s = t.objectStore(ST);
    let v;
    Promise.resolve(f(s)).then(x => {
      v = x;
    });
    t.oncomplete = () => {
      d.close();
      res(v);
    };
    t.onerror = () => {
      d.close();
      rej(t.error);
    };
  });
}
const req = r =>
  new Promise((res, rej) => {
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
export async function listLocal(t) {
  try {
    const all = await tx('readonly', s => req(s.getAll()));
    return (all || [])
      .filter(x => !t || x.t === t)
      .map(x => ({at: x.at, size: x.size, q: x.q, why: x.why, n: x.n}))
      .sort((a, b) => b.at - a.at);
  } catch (e) {
    return [];
  }
}
async function getLocal(at) {
  return tx('readonly', s => req(s.get(at)));
}
async function putLocal(o, why) {
  const j = JSON.stringify(o);
  await tx('readwrite', s => {
    s.put({at: o.at, t: o.t, q: o.q, n: o.n, why, size: j.length, j});
  });
  const l = await listLocal(o.t);
  if (l.length > KEEP)
    await tx('readwrite', s => {
      l.slice(KEEP).forEach(x => s.delete(x.at));
    });
}
const LK = t => `eco-copia-${t}`;
// una copia da sola, senza disturbare: a fine serata e, se l'ultima ha più di venti ore, poco dopo l'apertura
export async function auto(ctx, why) {
  try {
    const o = await collect(ctx);
    if (!o.d.length) return null;
    await putLocal(o, why || 'automatica');
    try {
      localStorage.setItem(LK(o.t), String(o.at));
    } catch (e) {}
    return o;
  } catch (e) {
    console.warn('copia', e);
    return null;
  }
}
export function autoDaily(ctx) {
  const t = fnv(ctx.table);
  let last = 0;
  try {
    last = +localStorage.getItem(LK(t)) || 0;
  } catch (e) {}
  if (Date.now() - last > 20 * 3600e3) setTimeout(() => auto(ctx, 'del giorno'), 90000);
}

// ---------------- rimettere a posto ----------------
async function restore({F, db, table, getKey}, o, groups, prog) {
  const k = getKey && getKey(),
    pick = new Set(groups),
    T = (...p) => ['tavoli', table, ...p];
  const of = p => {
    const inq = p.startsWith('~/'),
      rel = inq ? p.slice(2) : p,
      top = rel.split('/')[0];
    const g = GROUPS.find(g =>
      inq
        ? (g.q || []).includes(top) || (g.qsub || []).some(x => x[0] === top)
        : (g.pub || []).includes(top) ||
          (g.sub || []).some(x => x[0] === top) ||
          (top === 'stato' && (g.stato || []).includes(rel.split('/')[1]))
    );
    return g && g.id;
  };
  const todo = o.d.filter(([p]) => {
    const g = of(p);
    return g && pick.has(g) && (!p.startsWith('~/') || k);
  });
  let done = 0,
    bad = 0;
  const at = Date.now();
  const one = async ([p, d]) => {
    const inq = p.startsWith('~/'),
      parts = (inq ? p.slice(2) : p).split('/'),
      ref = F.doc(db, ...T(...(inq ? ['quaderni', k] : []), ...parts));
    // le schede ripristinate si fanno riconoscere come nuove, così i telefoni le riprendono
    if (!inq && parts[0] === 'pg' && parts.length === 2) d = Object.assign({}, d, {dev: 'copia', at});
    try {
      await F.setDoc(ref, d);
    } catch (e) {
      bad++;
    }
    prog && prog(++done, todo.length);
  };
  for (let i = 0; i < todo.length; i += 8) await Promise.all(todo.slice(i, i + 8).map(one));
  return {n: todo.length, bad, skippedQ: !k && o.d.some(([p]) => p.startsWith('~/'))};
}

// ---------------- la finestra ----------------
const CSS = /* css */ `
.arov {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  overflow: auto;
  padding: 6vh 20px 20px;
  background: rgba(8, 6, 12, 0.82);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.arbox {
  width: min(620px, 100%);
  background:
    linear-gradient(rgba(22, 20, 29, 0.5), rgba(22, 20, 29, 0.5)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-cornice.webp) 114/38px/5px round;
  border-radius: 4px;
  padding: 30px 32px 26px;
  color: #efe6d4;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
  font:
    15px/1.45 system-ui,
    sans-serif;
}
.arbox h2 {
  margin: 0 0 6px;
  font:
    600 24px/1.2 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
}
.arbox h3 {
  margin: 20px 0 8px;
  font:
    600 15px/1.2 system-ui,
    sans-serif;
  color: #cdbf9f;
  letter-spacing: 0.02em;
}
.arbox p {
  margin: 0 0 10px;
  color: #bfb39b;
}
.arbox button,
.arbox label.arf {
  font: inherit;
  font-weight: 600;
  padding: 12px 17px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px round;
  background: none;
  color: #efe6d4;
  cursor: pointer;
}
.arbox button.gold {
  border-image-source: url(arte/dorea-acceso.webp);
  color: #231806;
}
.arbox button.gh {
  border-image: none;
  border-radius: 4px;
  background: none;
  color: #a99d86;
  border-color: rgba(255, 255, 255, 0.14);
  font-weight: 400;
}
.arbox button.armed {
  border-image: none;
  border-radius: 4px;
  background: #c4473a;
  border-color: #c4473a;
  color: #fff;
}
.arbox button:disabled {
  opacity: 0.5;
  cursor: default;
}
.arbox .arr {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.arbox .arl {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.arbox .ari {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 11px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid rgba(255, 255, 255, 0.07);
}
.arbox .ari .tx {
  flex: 1;
  min-width: 0;
}
.arbox .ari b {
  display: block;
  font-weight: 600;
}
.arbox .ari small {
  color: #a99d86;
}
.arbox .ari button {
  padding: 6px 11px;
  font-size: 14px;
}
.arbox .arg {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 2px;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
}
.arbox .arg:first-child {
  border-top: 0;
}
.arbox .arg input {
  margin-top: 3px;
  width: 17px;
  height: 17px;
  accent-color: #e3c77a;
}
.arbox .arg b {
  font-weight: 600;
}
.arbox .arg small {
  display: block;
  color: #a99d86;
}
.arbox .arp {
  height: 6px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  overflow: hidden;
  margin: 10px 0 4px;
}
.arbox .arp i {
  display: block;
  height: 100%;
  width: 0;
  background: #e3c77a;
  transition: width 0.2s;
}
.arbox .ok {
  color: #8fcf9a;
}
.arbox .bad {
  color: #e2786b;
}
.arbox .arx {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
`;
let ov = null,
  busy = false;
export function showArchive(ctx) {
  if (!document.getElementById('arcss')) {
    const s = document.createElement('style');
    s.id = 'arcss';
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  if (!ov) {
    ov = document.createElement('div');
    ov.className = 'arov';
    ov.setAttribute('role', 'dialog');
    ov.setAttribute('aria-label', 'Copia di sicurezza');
    document.body.appendChild(ov);
    ov.addEventListener('click', e => {
      if (e.target === ov && !busy) ov.hidden = true;
    });
    addEventListener('keydown', e => {
      if (e.key === 'Escape' && ov && !busy) ov.hidden = true;
    });
  }
  ov.hidden = false;
  home(ctx);
}
const box = h => {
  ov.innerHTML = `<div class="arbox">${h}</div>`;
};
const bar = (i, n, t) => {
  const p = ov.querySelector('.arp i'),
    l = ov.querySelector('.arpl');
  if (p) p.style.width = `${Math.round((100 * i) / Math.max(1, n))}%`;
  if (l && t) l.textContent = t;
};
function dl(o) {
  const j = JSON.stringify(o),
    d = new Date(o.at),
    pad = x => String(x).padStart(2, '0');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([j], {type: 'application/json'}));
  a.download = `dorea-copia-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}.json`;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 4000);
  return j.length;
}
const tot = o => Object.values(o.n || {}).reduce((s, x) => s + x, 0);
async function home(ctx) {
  const k = ctx.getKey && ctx.getKey(),
    L = await listLocal(fnv(ctx.table));
  box(
    '<h2>Copia di sicurezza</h2><p>Tutto quello che avete costruito, in un file da tenere al sicuro: Codex e cronache, mappe, inventario, schede, manuale, suoni, messaggi e documenti' +
      (k ? ', e il tuo quaderno.' : '.') +
      '</p>' +
      (k
        ? ''
        : '<p class="bad">Senza la parola del master il quaderno resta fuori: preparazione, segreti, PNG e trascrizioni. Inseriscila in alto per salvare anche quelli.</p>') +
      '<div class="arr"><button class="gold" data-ar="get" type="button">Scarica una copia adesso</button><label class="arf">Ripristina da un file<input type="file" accept=".json,application/json" data-ar="file" hidden></label></div>' +
      '<h3>Copie su questo dispositivo</h3>' +
      (L.length
        ? '<div class="arl">' +
          L.map(
            x =>
              `<div class="ari"><div class="tx"><b>${esc(when(x.at))}</b><small>${esc(x.why || 'automatica')} · ${size(x.size)}` +
              (x.q ? ' · con il quaderno' : ' · senza il quaderno') +
              `</small></div><button data-ar="ldl" data-v="${x.at}" type="button">Scarica</button><button class="gh" data-ar="lrs" data-v="${x.at}" type="button">Ripristina</button></div>`
          ).join('') +
          '</div>'
        : `<p>Ancora nessuna. Se ne fa una da sola alla fine di ogni serata e una volta al giorno quando apri questa pagina; ne restano le ultime ${KEEP}.</p>`) +
      '<div class="arx"><button class="gh" data-ar="x" type="button">Chiudi</button></div>'
  );
  wire(ctx);
}
function wire(ctx) {
  ov.onclick = async e => {
    const b = e.target.closest('[data-ar]');
    if (!b || b.tagName === 'INPUT') return;
    const a = b.dataset.ar;
    if (a === 'x') {
      if (!busy) ov.hidden = true;
      return;
    }
    if (a === 'back') {
      home(ctx);
      return;
    }
    if (a === 'get') {
      busy = true;
      box('<h2>Copia di sicurezza</h2><p class="arpl">Raccolgo tutto…</p><div class="arp"><i></i></div>');
      try {
        const o = await collect(ctx, (i, n) => bar(i, n, `Raccolgo tutto… ${i} di ${n}`));
        await putLocal(o, 'scaricata').catch(() => {});
        try {
          localStorage.setItem(LK(o.t), String(o.at));
        } catch (x) {}
        const n = dl(o);
        box(
          `<h2>Copia pronta</h2><p class="ok">Scaricata: ${tot(o)} elementi, ${size(n)}` +
            (o.q ? ', con il quaderno' : '') +
            '.</p><p>Tienila in un posto sicuro, fuori da questo dispositivo: una cartella sul computer, il cloud, una chiavetta.</p><div class="arx"><button class="gh" data-ar="back" type="button">Indietro</button></div>'
        );
      } catch (x) {
        box(
          '<h2>Copia di sicurezza</h2><p class="bad">Non sono riuscito a raccogliere tutto: controlla il collegamento e riprova.</p><div class="arx"><button class="gh" data-ar="back" type="button">Indietro</button></div>'
        );
      }
      busy = false;
      return;
    }
    if (a === 'ldl') {
      const x = await getLocal(+b.dataset.v).catch(() => null);
      if (x) dl(JSON.parse(x.j));
      return;
    }
    if (a === 'lrs') {
      const x = await getLocal(+b.dataset.v).catch(() => null);
      if (x) pickGroups(ctx, JSON.parse(x.j));
      return;
    }
  };
  ov.onchange = async e => {
    const i = e.target;
    if (i.dataset.ar !== 'file' || !i.files[0]) return;
    try {
      const o = JSON.parse(await i.files[0].text());
      if (!o || o.tipo !== 'copia di sicurezza' || !Array.isArray(o.d)) throw new Error('non è una copia');
      pickGroups(ctx, o);
    } catch (x) {
      box(
        '<h2>Ripristina</h2><p class="bad">Questo file non è una copia di sicurezza del tavolo.</p><div class="arx"><button class="gh" data-ar="back" type="button">Indietro</button></div>'
      );
    }
  };
}
function pickGroups(ctx, o) {
  const k = ctx.getKey && ctx.getKey(),
    other = o.t !== fnv(ctx.table);
  box(
    `<h2>Ripristina la copia</h2><p>Copia di ${esc(when(o.at))} · ${tot(o)} elementi` +
      (o.q ? ', con il quaderno' : '') +
      '.</p>' +
      (other ? '<p class="bad">Viene da un altro tavolo: le sue cose si aggiungono a questo.</p>' : '') +
      '<p>Quello che scegli torna com’era nella copia. Le cose create dopo restano.</p><div class="arl">' +
      GROUPS.map(g => {
        const n = (o.n && o.n[g.id]) || 0;
        if (!n) return '';
        return (
          `<label class="arg"><input type="checkbox" data-g="${g.id}"` +
          (g.off ? '' : ' checked') +
          `><span><b>${esc(g.n)}</b> <small style="display:inline">· ${n}</small>` +
          (g.why ? `<small>${esc(g.why)}</small>` : '') +
          '</span></label>'
        );
      }).join('') +
      '</div>' +
      (o.q && !k ? '<p class="bad">Per rimettere a posto anche il quaderno inserisci prima la parola del master.</p>' : '') +
      '<div class="arx arr"><button class="gh" data-ar="back" type="button">Annulla</button><button class="gold" data-rs="go" type="button">Ripristina</button></div>'
  );
  const go = ov.querySelector('[data-rs]');
  let armT = 0;
  go.addEventListener('click', async e => {
    e.stopPropagation();
    const g = [...ov.querySelectorAll('[data-g]')].filter(x => x.checked).map(x => x.dataset.g);
    if (!g.length) return;
    if (!go.classList.contains('armed')) {
      go.classList.add('armed');
      go.textContent = 'Conferma: ripristina';
      clearTimeout(armT);
      armT = setTimeout(() => {
        go.classList.remove('armed');
        go.textContent = 'Ripristina';
      }, 4000);
      return;
    }
    busy = true;
    box('<h2>Ripristino</h2><p class="arpl">Rimetto a posto…</p><div class="arp"><i></i></div>');
    const r = await restore(ctx, o, g, (i, n) => bar(i, n, `Rimetto a posto… ${i} di ${n}`));
    busy = false;
    box(
      '<h2>Fatto</h2><p class="' +
        (r.bad ? 'bad' : 'ok') +
        `">${r.n - r.bad} elementi rimessi a posto` +
        (r.bad ? `, ${r.bad} non sono passati: riprova tra poco` : '') +
        '.</p>' +
        (r.skippedQ ? '<p>Il quaderno è rimasto fuori: serve la parola del master.</p>' : '') +
        '<p>I telefoni e lo schermo si aggiornano da soli.</p><div class="arx"><button class="gh" data-ar="back" type="button">Indietro</button></div>'
    );
  });
}
