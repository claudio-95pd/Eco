// la guardia: nessuna modifica si perde in silenzio.
// Tutte le scritture e le letture del tavolo passano di qui. Una scrittura che il server non conferma subito finisce in un registro sul dispositivo:
// se la pagina si chiude prima che arrivi, alla riapertura il master la ritrova e decide se rimandarla. Una scrittura rifiutata lo dice.
// Una lettura che si interrompe si riattacca da sola. Gli errori della pagina restano annotati, per il resoconto dei Collegamenti.
import {LS, esc} from './attrezzi.js';
const RUN = Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
  avvisa = () => dispatchEvent(new Event('eco-guardia'));
const codice = e =>
  String((e && e.code) || '').replace(/^firestore\//, '') ||
  (/permission|insufficient/i.test(e && e.message)
    ? 'permission-denied'
    : /longer than|troppo grande|exceeds the maximum/i.test(e && e.message)
      ? 'troppo-grande'
      : '');
export const PERCHE = {
  'permission-denied': 'il tavolo non lo permette',
  'troppo-grande': 'è troppo grande: togli un’immagine o accorcia il testo',
  'invalid-argument': 'è troppo grande o contiene qualcosa che non si può salvare',
  'resource-exhausted': 'il database ha finito le operazioni gratuite di oggi',
  'not-found': 'non c’è più',
  unauthenticated: 'il tavolo non ti riconosce'
};

// ---- gli errori della pagina: gli ultimi quaranta, con quante volte si sono ripetuti
export function guasto(m, w, tipo) {
  m = String((m && m.message) || m || 'errore').slice(0, 240);
  if (/ResizeObserver|Script error/i.test(m)) return;
  const L = errori(),
    x = L[0];
  if (x && x.m === m && x.w === (w || '')) {
    x.n = (x.n || 1) + 1;
    x.at = Date.now();
  } else L.unshift({m, w: w || '', at: Date.now(), t: tipo || ''});
  LS.s('eco-errori', JSON.stringify(L.slice(0, 40)));
  try {
    if (window.__ecoErr) window.__ecoErr({m, w: w || '', at: Date.now()});
  } catch (e) {}
  avvisa();
}
export const errori = () => {
  try {
    return JSON.parse(LS.g('eco-errori') || '[]');
  } catch (e) {
    return [];
  }
};
// le schede dei giocatori hanno già il loro modo di accorgersene (oops, nel motore)
export function ascoltaErrori() {
  addEventListener('error', e => {
    if (e.message)
      guasto(
        e.error || e.message,
        (e.filename || '').replace(/^.*\//, '').replace(/\?.*$/, '') + (e.lineno ? `:${e.lineno}:${e.colno || 0}` : '')
      );
  });
  addEventListener('unhandledrejection', e => {
    const r = e.reason;
    if (r && /network|Failed to fetch|offline|aborted|NotAllowed|play\(\)/i.test(`${String(r.name || '')} ${String(r.message || r)}`))
      return;
    guasto(r, 'promessa');
  });
}

// ---- che cosa vale la pena conservare: i contenuti, non lo stato del momento (scene, turni, comandi ai telefoni)
const pezzi = p => p.split('/').slice(2);
export function dura(p) {
  const s = pezzi(p);
  if (s[0] === 'quaderni') return !['nemici', 'reg'].includes(s[2]);
  return ['codex', 'sessioni', 'inventario', 'cassa', 'mappa', 'mappe', 'documenti', 'messaggi', 'biblioteca', 'suonifile'].includes(s[0]);
}
const META = {
  oggetti: 'Oggetti tuoi',
  bestie: 'Bestiario',
  regole: 'Regole della casa',
  scontri: 'Scontri preparati',
  reg: 'Chiavi',
  codex: 'Codex, voci ignorate',
  memoria: 'La memoria dello Scriba'
};
export function nomeDi(p, d) {
  const s = pezzi(p),
    q = s[0] === 'quaderni',
    c = q ? s[2] : s[0],
    id = q ? s[3] : s[1],
    n = x => (x ? ` «${String(x).slice(0, 50)}»` : '');
  d = d || {};
  if (c === 'meta')
    return META[id] || (/^oi-/.test(id) ? 'L’illustrazione di un oggetto' : /^bi-/.test(id) ? 'L’illustrazione di un mostro' : 'Quaderno');
  return (
    {
      codex: 'Codex' + (q ? ', bozza' : '') + n(d.t),
      segreti: 'Codex, segreti di una voce',
      sessioni: `Sessione${n(d.titolo)}`,
      prep: 'Preparazione di una sessione',
      inventario: `Inventario${n(d.n)}`,
      oggetti: 'Inventario, note tue',
      cassa: 'Cassa comune',
      mappa: 'Mappa',
      mappe: `Mappa${n(d.nome)}`,
      documenti: `Documento${n(d.tit || (d.pub && d.pub.tit))}`,
      messaggi: `Messaggio${n(d.titolo || (d.pub && d.pub.titolo))}`,
      inviati: `Messaggio${n(d.titolo)}`,
      biblioteca: 'Biblioteca',
      suonifile: 'Un suono caricato',
      enigmi: `Indovinello${n(d.tit)}`,
      voci: 'Voci registrate'
    }[c] || 'Quaderno'
  );
}

// ---- il registro sul dispositivo
let dbp = null;
const idb = () =>
  dbp ||
  (dbp = new Promise((ok, ko) => {
    try {
      const r = indexedDB.open('eco-guardia', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('w', {keyPath: 'k'});
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    } catch (e) {
      ko(e);
    }
  }));
const st = async (m, f) => {
  const d = await idb();
  return new Promise((ok, ko) => {
    const t = d.transaction('w', m),
      q = f(t.objectStore('w'));
    t.oncomplete = () => ok(q && q.result);
    t.onerror = t.onabort = () => ko(t.error);
  });
};
const REG = {
  metti: x => st('readwrite', s => s.put(x)).catch(() => {}),
  togli: k => st('readwrite', s => s.delete(k)).catch(() => {}),
  tutti: () => st('readonly', s => s.getAll()).catch(() => [])
};

// ---- i valori speciali di Firestore non si possono conservare così come sono: si ricorda come rifarli
const SP = new WeakMap();
let FF = null;
const chiudi = v => {
  if (!v || typeof v !== 'object') return v;
  const s = SP.get(v);
  if (s) return {$g: s[0], v: s[1].map(chiudi)};
  if (Array.isArray(v)) return v.map(chiudi);
  const o = {};
  for (const k in v) o[k] = chiudi(v[k]);
  return o;
};
const riapri = v => {
  if (!v || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(riapri);
  if (typeof v.$g === 'string' && FF[v.$g]) return FF[v.$g](...v.v.map(riapri));
  const o = {};
  for (const k in v) o[k] = riapri(v[k]);
  return o;
};

// ---- le scritture in viaggio e quelle rifiutate
const VIA = new Map(),
  KO = [];
let seq = 0,
  opz = {};
export const inViaggio = (ms, soloDura) => [...VIA.values()].filter(x => Date.now() - x.at >= (ms || 0) && (!soloDura || dura(x.p)));
export const rifiutate = () => KO;
window.__ecoPend = () => inViaggio(0, true).length;
function parte(op, p, d, merge, f) {
  const x = {k: `${RUN}-` + String(++seq).padStart(6, '0'), run: RUN, op, p, d, m: !!merge, at: Date.now()};
  let q;
  try {
    q = f();
  } catch (e) {
    fallita(x, e);
    throw e;
  }
  VIA.set(x.k, x);
  let reg = 0;
  // appena parte non si conserva niente: la rete di solito conferma in un attimo. Si conserva quello che tarda
  const t1 = setTimeout(() => {
    avvisa();
    if (opz.tieni && dura(p)) {
      reg = 1;
      let c;
      try {
        c = Object.assign({}, x, {d: chiudi(x.d)});
      } catch (e) {
        return;
      }
      REG.metti(c).then(() => {
        if (!VIA.has(x.k) && !KO.includes(x)) REG.togli(x.k);
      });
    }
  }, 1500);
  const t2 = setTimeout(() => {
      if (opz.net) opz.net.set('off');
      avvisa();
    }, 15000),
    via = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      VIA.delete(x.k);
    };
  q.then(
    () => {
      via();
      if (reg) REG.togli(x.k);
      if (opz.net) opz.net.set('ok');
      const i = KO.findIndex(y => y.p === p);
      if (i >= 0) KO.splice(i, 1);
      avvisa();
    },
    e => {
      via();
      fallita(x, e);
      if (reg) REG.togli(x.k);
      if (opz.net && x.c) opz.net.set('ok');
    }
  );
  return q;
}
function fallita(x, e) {
  const c = codice(e);
  x.c = c;
  x.e = String((e && e.message) || e).slice(0, 200);
  guasto(
    `Non salvato, ${nomeDi(x.p, x.d)}: ${c || x.e}`,
    pezzi(x.p)[0] === 'quaderni' ? pezzi(x.p).slice(2).join('/') : pezzi(x.p).join('/'),
    'salva'
  );
  if (dura(x.p)) {
    const i = KO.findIndex(y => y.p === x.p);
    if (i >= 0) KO.splice(i, 1);
    KO.push(x);
    if (KO.length > 30) KO.shift();
  }
  avvisa();
}
function manda(x) {
  const r = FF.doc(opz.db, ...x.p.split('/'));
  const d = x.run === RUN ? x.d : riapri(x.d);
  return x.op === 'del' ? FF.deleteDoc(r) : x.op === 'upd' ? FF.updateDoc(r, d) : FF.setDoc(r, d, x.m ? {merge: true} : undefined);
}
export function riprova() {
  KO.splice(0).forEach(x => {
    try {
      manda(x).catch(() => {});
    } catch (e) {}
  });
  avvisa();
}
export function lascia() {
  KO.length = 0;
  avvisa();
}

// ---- quello che era rimasto indietro l'altra volta
const uguale = (a, b) => {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const x = Object.keys(a),
    y = Object.keys(b);
  return x.length === y.length && x.every(k => uguale(a[k], b[k]));
};
const dentro = (a, b) => {
  if (a && typeof a === 'object' && !Array.isArray(a)) {
    if (a.$g === 'deleteField') return b === undefined;
    if (a.$g === 'arrayUnion') return Array.isArray(b) && a.v.every(x => b.some(y => uguale(x, y)));
    if (a.$g) return false;
    return !!b && typeof b === 'object' && Object.keys(a).every(k => dentro(a[k], b[k]));
  }
  return uguale(a, b);
};
const quando = o => Math.max(0, ...['at', 'rv', 'up'].map(k => (typeof (o && o[k]) === 'number' ? o[k] : 0)));
let RESTI = [],
  cercato = false;
export const resti = () => RESTI;
async function vive() {
  try {
    const q = await navigator.locks.query();
    return new Set(q.held.concat(q.pending).map(l => l.name));
  } catch (e) {
    return null;
  }
}
async function cercaResti() {
  const L = (await REG.tutti()).filter(x => x.run !== RUN && x.p.split('/')[1] === opz.table).sort((a, b) => (a.k < b.k ? -1 : 1));
  if (!L.length) return;
  const V = await vive(),
    out = [];
  // un'altra finestra aperta sullo stesso tavolo sta ancora salvando le sue: non sono resti. E dopo un mese non interessano più
  const mie = [];
  for (const x of L) {
    if (V && V.has(`eco-g-${x.run}`)) continue;
    if (Date.now() - x.at > 30 * 864e5) {
      REG.togli(x.k);
      continue;
    }
    mie.push(x);
  }
  // conta l'ultima scrittura intera di ogni documento, più le aggiunte venute dopo
  mie.forEach((x, i) => {
    if (!x.m && x.op !== 'upd')
      mie.slice(0, i).forEach(y => {
        if (y.p === x.p && !y.via) {
          y.via = 1;
          REG.togli(y.k);
        }
      });
  });
  for (const x of mie.filter(y => !y.via)) {
    let s;
    try {
      s = await FF.getDoc(FF.doc(opz.db, ...x.p.split('/')));
    } catch (e) {
      cercato = false;
      return;
    }
    const c = s.exists() ? s.data() : undefined,
      gia = x.op === 'del' ? !c : !!c && (x.m || x.op === 'upd' ? dentro(x.d, c) : uguale(x.d, c));
    if (gia) {
      REG.togli(x.k);
      continue;
    }
    x.dopo = !!c && quando(c) > x.at + 1000;
    x.si = !x.dopo;
    out.push(x);
  }
  RESTI = out;
  if (out.length) avvisa();
}
export async function rimanda() {
  const L = RESTI.filter(x => x.si),
    B = RESTI,
    poi = [];
  RESTI = [];
  avvisa();
  for (const x of L)
    try {
      // se intanto lo stesso documento è stato cambiato di nuovo, si richiede invece di sovrascriverlo
      if (!x.dopo) {
        const s = await Promise.race([FF.getDoc(FF.doc(opz.db, ...x.p.split('/'))), new Promise((ok, ko) => setTimeout(ko, 4000))]);
        if (s.exists() && quando(s.data()) > x.at + 1000) {
          x.dopo = true;
          x.si = false;
          poi.push(x);
          continue;
        }
      }
      await Promise.race([manda(x), new Promise(ok => setTimeout(ok, 4000))]);
    } catch (e) {
      poi.push(x);
    }
  B.forEach(x => {
    if (!poi.includes(x)) REG.togli(x.k);
  });
  RESTI = poi;
  avvisa();
  return L.length - poi.length;
}
function buttaResti() {
  RESTI.forEach(x => REG.togli(x.k));
  RESTI = [];
  avvisa();
}

// ---- lo stesso Firestore di sempre, sorvegliato. o: {db,table,net,tieni}: tieni solo sulla pagina del master
export function sorveglia(F, o) {
  opz = o || {};
  const W = Object.assign({}, F);
  ['deleteField', 'arrayUnion', 'arrayRemove', 'increment', 'serverTimestamp'].forEach(n => {
    if (F[n])
      W[n] = (...v) => {
        const s = F[n](...v);
        if (s && typeof s === 'object') SP.set(s, [n, v]);
        return s;
      };
  });
  W.setDoc = (r, d, op) => parte('set', r.path, d, op && op.merge, () => (op ? F.setDoc(r, d, op) : F.setDoc(r, d)));
  W.updateDoc = (r, ...a) => (a.length === 1 ? parte('upd', r.path, a[0], false, () => F.updateDoc(r, a[0])) : F.updateDoc(r, ...a));
  W.deleteDoc = r => parte('del', r.path, null, false, () => F.deleteDoc(r));
  // più scritture insieme: si conservano una per una
  W.writeBatch = db => {
    const b = F.writeBatch(db),
      L = [],
      w = {
        set: (r, d, op) => {
          L.push(['set', r, d, op && op.merge]);
          op ? b.set(r, d, op) : b.set(r, d);
          return w;
        },
        update: (r, d) => {
          L.push(['upd', r, d]);
          b.update(r, d);
          return w;
        },
        delete: r => {
          L.push(['del', r, null]);
          b.delete(r);
          return w;
        },
        commit: () => {
          const q = b.commit();
          L.forEach(([k, r, d, m]) => parte(k, r.path, d, m, () => q).catch(() => {}));
          return q;
        }
      };
    return w;
  };
  W.onSnapshot = (r, ...a) => {
    const con = typeof a[0] !== 'function',
      op = con ? a[0] : null,
      cb = a[con ? 1 : 0],
      er = a[con ? 2 : 1];
    if (typeof cb !== 'function') return F.onSnapshot(r, ...a);
    let un = null,
      fine = false,
      n = 0,
      t = 0;
    const ok = s => {
        n = 0;
        cb(s);
      },
      ko = e => {
        const c = codice(e);
        guasto(
          `Lettura interrotta: ${c || (e && e.message)}`,
          String(r.path || '')
            .split('/')
            .slice(2)
            .filter(x => x.length < 30)
            .join('/'),
          'legge'
        );
        try {
          if (er) er(e);
        } catch (x) {}
        if (fine || (c === 'permission-denied' && n > 1)) return;
        t = setTimeout(vai, [3000, 15000, 60000, 180000][Math.min(n++, 3)]);
      },
      vai = () => {
        if (!fine) un = con ? F.onSnapshot(r, op, ok, ko) : F.onSnapshot(r, ok, ko);
      };
    vai();
    return () => {
      fine = true;
      clearTimeout(t);
      if (un) un();
    };
  };
  FF = W;
  if (opz.tieni) {
    try {
      navigator.locks.request(`eco-g-${RUN}`, () => new Promise(() => {})).catch(() => {});
    } catch (e) {}
    if (opz.net)
      opz.net.on(s => {
        if (s === 'ok' && !cercato) {
          cercato = true;
          setTimeout(
            () =>
              cercaResti().catch(() => {
                cercato = false;
              }),
            1200
          );
        }
      });
    addEventListener('beforeunload', e => {
      if (inViaggio(1500, true).length || KO.length) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
  }
  return W;
}

// un pezzo della pagina che non si carica (rete ballerina all'apertura): prima mancava e basta, ora lo dice e offre di ricaricare
let barra = null;
export function manca(nome, e) {
  try {
    console.warn(nome, e);
  } catch (x) {}
  guasto(`Non si è caricato: ${nome} (${String((e && e.message) || e).slice(0, 120)})`, nome, 'carica');
  if (barra || !document.body) return;
  barra = document.createElement('div');
  barra.id = 'mancabar';
  barra.setAttribute('role', 'alert');
  barra.style.cssText =
    'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:97;display:flex;align-items:center;gap:14px;max-width:calc(100% - 24px);padding:11px 12px 11px 18px;border-radius:11px;background:#2a1210;border:1px solid rgba(239,125,108,.6);color:#ffe3dc;font:500 15px/1.35 "Alegreya Sans",system-ui,sans-serif;box-shadow:0 12px 34px rgba(0,0,0,.6)';
  barra.innerHTML =
    '<span>Una parte della pagina non si è caricata.</span><button type="button" style="font:700 15px inherit;color:#231806;background:#e3c77a;border:0;border-radius:8px;padding:9px 15px;cursor:pointer">Ricarica</button>';
  barra.querySelector('button').addEventListener('click', () => location.reload());
  document.body.appendChild(barra);
}

// ---------------------------------------------------------------- sulla pagina del master: la spia accanto alla lente, e che cosa c'è sotto
const ora = t => {
  const d = new Date(t),
    h = d.toLocaleTimeString('it-IT', {hour: '2-digit', minute: '2-digit'});
  return d.toDateString() === new Date().toDateString()
    ? `alle ${h}`
    : 'il ' + d.toLocaleDateString('it-IT', {day: 'numeric', month: 'long'}) + ` alle ${h}`;
};
const CSS = /* css */ `
#net {
  white-space: nowrap;
  appearance: none;
  background: none;
  border: 0;
  font: inherit;
  cursor: pointer;
  border-radius: 8px;
  padding: 7px 9px;
  margin: 0 -9px !important;
}
#net:hover,
#net[aria-expanded='true'] {
  background: rgba(var(--m-lr), 0.08);
}
#net:focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 1px;
}
#net[data-s='salvo'] i {
  background: #e8c76a !important;
  box-shadow: 0 0 8px rgba(232, 199, 106, 0.7) !important;
  animation: guaP 1.1s ease-in-out infinite;
}
#net[data-s='male'] {
  color: #ffb3a3;
}
#net[data-s='male'] i,
#net[data-s='via'] i {
  background: #ef7d6c !important;
  box-shadow: 0 0 8px rgba(239, 125, 108, 0.7) !important;
}
@keyframes guaP {
  50% {
    opacity: 0.35;
  }
}
#gua {
  position: fixed;
  z-index: 88;
  width: min(430px, calc(100vw - 20px));
  max-height: min(70vh, 560px);
  overflow: auto;
  padding: 16px 18px 18px;
  border: 1px solid rgba(227, 199, 122, 0.4);
  border-radius: 11px;
  background: #15121b;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.7);
  color: var(--ink);
  font-size: 15.5px;
  line-height: 1.45;
}
#gua[hidden] {
  display: none;
}
#gua h3 {
  margin: 0 0 6px;
  font:
    700 20px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
#gua p {
  margin: 0 0 10px;
  color: var(--muted);
}
#gua ul {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
}
#gua li {
  padding: 8px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
}
#gua li small {
  display: block;
  color: var(--muted);
  font-size: 14px;
}
#gua label {
  display: flex;
  gap: 10px;
  align-items: flex-start;
  cursor: pointer;
}
#gua input {
  width: 20px;
  height: 20px;
  margin: 2px 0 0;
  flex: none;
  accent-color: #e3c77a;
}
#gua .gb {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
#gua .dopo {
  color: #f0b9a6;
}
`;
export function spia({NET, Rg}) {
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const n = document.getElementById('net'),
    P = document.createElement('div');
  P.id = 'gua';
  P.hidden = true;
  P.setAttribute('role', 'dialog');
  P.setAttribute('aria-label', 'Salvataggi');
  document.body.appendChild(P);
  n.setAttribute('aria-expanded', 'false');
  let visti = false,
    H = '';
  const posa = () => {
    const r = n.getBoundingClientRect();
    P.style.top = `${Math.round(r.bottom + 8)}px`;
    P.style.left = Math.round(Math.max(10, Math.min(r.left - 120, innerWidth - P.offsetWidth - 10))) + 'px';
  };
  const stato = () => {
    const v = inViaggio(1500).length;
    if (NET.st === 'none') return ['via', 'manca il codice del tavolo'];
    if (KO.length) return ['male', KO.length === 1 ? '1 non salvata' : `${KO.length} non salvate`];
    const d = inViaggio(1500, true).length;
    if (NET.st === 'off' || navigator.onLine === false)
      return ['via', d ? `${d} da salvare` : navigator.onLine === false ? 'senza rete' : 'non risponde'];
    if (v) return ['salvo', 'salvo…'];
    if (RESTI.length) return ['male', `${RESTI.length} da rimandare`];
    return NET.st === 'ok' ? ['ok', 'in linea'] : ['', 'in attesa'];
  };
  function dentroP() {
    const v = inViaggio(1500, true),
      riga = x => `<li>${esc(nomeDi(x.p, x.d))}<small>${ora(x.at)}</small></li>`;
    let h = '';
    if (KO.length)
      h +=
        '<h3>Non salvate</h3><p>Il tavolo ha rifiutato queste modifiche. Finché la pagina resta aperta non sono perse.</p><ul>' +
        KO.map(x => `<li>${esc(nomeDi(x.p, x.d))}<small>${esc(PERCHE[x.c] || x.e || '')}</small></li>`).join('') +
        '</ul><div class="gb"><button type="button" class="bt gold" data-g="riprova">Riprova</button><button type="button" class="bt ghost" data-g="lascia">Lascia perdere</button></div>';
    if (RESTI.length)
      h +=
        '<h3>Rimaste indietro</h3><p>L’altra volta la pagina si è chiusa prima che ' +
        (RESTI.length === 1 ? 'questa modifica arrivasse' : 'queste modifiche arrivassero') +
        ' al tavolo.</p><ul>' +
        RESTI.map(
          (x, i) =>
            `<li><label><input type="checkbox" data-gi="${i}"` +
            (x.si ? ' checked' : '') +
            '><span>' +
            esc((x.op === 'del' ? 'Eliminare: ' : '') + nomeDi(x.p, x.d)) +
            `<small>${ora(x.at)}` +
            (x.dopo ? ' · <span class="dopo">dopo è stata cambiata di nuovo</span>' : '') +
            '</small></span></label></li>'
        ).join('') +
        '</ul><div class="gb"><button type="button" class="bt gold" data-g="rimanda">Rimanda quelle scelte</button><button type="button" class="bt ghost" data-g="butta">Buttale via</button></div>';
    if (!KO.length && !RESTI.length) {
      const off = NET.st === 'off' || navigator.onLine === false;
      h +=
        '<h3>' +
        (off ? 'Non collegato' : v.length ? 'Sto salvando' : 'Tutto salvato') +
        '</h3><p>' +
        (off
          ? (navigator.onLine === false ? 'Il computer è senza rete.' : 'Il tavolo non risponde.') +
            ' Puoi continuare: quello che scrivi parte appena torna il collegamento, anche se nel frattempo chiudi la pagina.'
          : v.length
            ? 'Il collegamento è lento, ma le modifiche stanno partendo.'
            : 'Ogni modifica è arrivata al tavolo.') +
        '</p>' +
        (v.length ? `<ul>${v.slice(0, 12).map(riga).join('')}</ul>` : '') +
        '<div class="gb">' +
        (off ? '<button type="button" class="bt gold" data-g="ricollega">Ricollega</button>' : '') +
        '<button type="button" class="bt" data-g="controllo">Controllo del tavolo</button></div>';
    }
    if (h !== H || !P.innerHTML) {
      H = h;
      P.innerHTML = h;
    }
  }
  const apri = si => {
    P.hidden = !si;
    n.setAttribute('aria-expanded', String(si));
    if (si) {
      dentroP();
      posa();
    }
  };
  function disegna() {
    const [s, t] = stato();
    n.dataset.s = s;
    n.classList.toggle('ok', s === 'ok');
    n.lastChild.textContent = t;
    n.title = s === 'ok' ? 'Tutto salvato' : 'Tocca per saperne di più';
    if (!P.hidden) {
      const u = document.activeElement;
      if (!(u && P.contains(u) && u.type === 'checkbox')) dentroP();
    }
    if ((RESTI.length || KO.length) && !visti) {
      visti = true;
      apri(true);
    }
    if (!RESTI.length && !KO.length) visti = false;
  }
  n.addEventListener('click', () => apri(P.hidden));
  document.addEventListener('pointerdown', e => {
    if (!P.hidden && !P.contains(e.target) && !n.contains(e.target)) apri(false);
  });
  document.addEventListener(
    'keydown',
    e => {
      if (e.key === 'Escape' && !P.hidden) {
        e.stopPropagation();
        apri(false);
        n.focus();
      }
    },
    true
  );
  addEventListener('resize', () => {
    if (!P.hidden) posa();
  });
  P.addEventListener('change', e => {
    const i = e.target.dataset.gi;
    if (i != null && RESTI[i]) {
      RESTI[i].si = e.target.checked;
      H = '';
    }
  });
  P.addEventListener('click', e => {
    const b = e.target.closest('[data-g]');
    if (!b) return;
    const g = b.dataset.g;
    if (g === 'riprova') riprova();
    else if (g === 'lascia') lascia();
    else if (g === 'butta') buttaResti();
    else if (g === 'rimanda') rimanda();
    else if (g === 'ricollega') NET.retry();
    else if (g === 'controllo') {
      apri(false);
      if (Rg) Rg();
    }
    if (!KO.length && !RESTI.length && g !== 'ricollega') apri(false);
    disegna();
  });
  addEventListener('eco-guardia', disegna);
  addEventListener('online', () => {
    if (NET.st !== 'ok') NET.retry();
    disegna();
  });
  addEventListener('offline', disegna);
  NET.on(disegna);
  setTimeout(() => {
    if (NET.st === 'wait') NET.set('off');
  }, 20000);
  // se il tavolo non risponde si riprova da soli, senza che il master debba accorgersene
  setInterval(() => {
    if (NET.st === 'off' && !document.hidden && navigator.onLine !== false) NET.retry();
    disegna();
  }, 30000);
  disegna();
}
