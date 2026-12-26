// Firestore finto per le prove. È severo quanto quello vero sulle cose che contano:
//  - rifiuta undefined, liste dentro liste, funzioni, percorsi sbagliati, documenti oltre 1 MB, deleteField fuori da merge
//  - {merge:true} unisce le mappe ma non toglie le chiavi mancanti; una mappa vuota invece sostituisce
//  - chi scrive vede subito la propria scrittura (hasPendingWrites), gli altri dispositivi solo quando il «server» la conferma
//  - più pagine dello stesso browser condividono il server attraverso un BroadcastChannel
const M = (window.__MOCK = window.__MOCK || {offline: false, store: {}, ls: [], pend: [], writes: 0});
M.bad = M.bad || [];
M.lag = M.lag || 40;
M.reads = M.reads || 0;
const path = (...p) => {
  const s = p.filter(x => typeof x === 'string').join('/');
  return s;
};
const segs = s => s.split('/');
const fail = (m, p) => {
  const e = new Error('FirebaseError: ' + m + (p ? ' (' + p + ')' : ''));
  M.bad.push(e.message);
  console.error('ECO: MOCK ' + e.message);
  throw e;
};
export function initializeFirestore(app, o) {
  M.opts = o;
  return {app};
}
export function getFirestore() {
  return {};
}
export function memoryLocalCache() {
  M.cache = 'memory';
  return {kind: 'memory'};
}
export function persistentLocalCache() {
  M.cache = 'persistent';
  return {kind: 'persistent'};
}
export function persistentMultipleTabManager() {
  return {};
}
export function doc(db, ...p) {
  const s = path(...p);
  if (p.some(x => typeof x !== 'string' || !x)) fail('doc() con un pezzo di percorso vuoto o non testuale', JSON.stringify(p));
  if (segs(s).length % 2) fail('percorso di documento dispari', s);
  return {path: s, id: segs(s).pop(), type: 'doc'};
}
export function collection(db, ...p) {
  const s = path(...p);
  if (p.some(x => typeof x !== 'string' || !x)) fail('collection() con un pezzo di percorso vuoto', JSON.stringify(p));
  if (segs(s).length % 2 === 0) fail('percorso di raccolta pari', s);
  return {path: s, id: segs(s).pop(), type: 'coll'};
}
export function query(c) {
  return c;
}
export function where() {
  return {};
}
export function orderBy() {
  return {};
}
export function limit() {
  return {};
}
export function serverTimestamp() {
  return Date.now();
}
export function arrayUnion(...v) {
  return {__au: v};
}
export function arrayRemove(...v) {
  return {__ar: v};
}
export function increment(n) {
  return {__inc: n};
}
export function deleteField() {
  return {__del: 1};
}
const isS = v => v && typeof v === 'object' && (v.__au || v.__ar || v.__del || v.__inc !== undefined);
const isO = v => v && typeof v === 'object' && !Array.isArray(v) && !isS(v);
function check(v, where, merge, inArr) {
  if (v === undefined) fail('valore undefined nel campo ' + where);
  if (typeof v === 'function' || typeof v === 'symbol') fail('funzione nel campo ' + where);
  if (typeof v === 'number' && Number.isNaN(v)) M.bad.push('NaN nel campo ' + where);
  if (v === null || typeof v !== 'object') return;
  if (isS(v)) {
    if (v.__del && !merge) fail('deleteField fuori da merge: ' + where);
    if (inArr) fail('valore speciale dentro una lista: ' + where);
    return;
  }
  if (Array.isArray(v)) {
    if (inArr) fail('lista dentro una lista: ' + where);
    v.forEach((x, i) => check(x, where + '[' + i + ']', merge, true));
    return;
  }
  if (!(v.constructor === Object || v.constructor === undefined)) fail('oggetto non semplice nel campo ' + where);
  for (const k in v) {
    if (k === '') fail('chiave vuota in ' + where);
    if (/^__.*__$/.test(k)) fail('chiave riservata ' + k);
    check(v[k], where + '.' + k, merge, false);
  }
}
const J = o => JSON.parse(JSON.stringify(o)),
  eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const au = (cur, v) => {
  const o = (Array.isArray(cur) ? cur : []).slice();
  v.forEach(x => {
    if (!o.some(y => eq(x, y))) o.push(x);
  });
  return o;
};
function strip(v) {
  if (isS(v)) {
    if (v.__au) return v.__au;
    if (v.__inc !== undefined) return v.__inc;
    return undefined;
  }
  if (!isO(v)) return v;
  const o = {};
  for (const k in v) {
    const x = strip(v[k]);
    if (x !== undefined) o[k] = x;
  }
  return o;
}
function mergeIn(cur, data) {
  const o = Object.assign({}, cur);
  for (const k in data) {
    const v = data[k];
    if (v && v.__au) o[k] = au(o[k], v.__au);
    else if (v && v.__ar) o[k] = (o[k] || []).filter(x => !v.__ar.some(y => eq(x, y)));
    else if (v && v.__del) delete o[k];
    else if (v && v.__inc !== undefined) o[k] = (o[k] || 0) + v.__inc;
    else if (isO(v) && Object.keys(v).length) o[k] = mergeIn(isO(o[k]) ? o[k] : {}, v);
    else o[k] = v;
  }
  return o;
}
function next(cur, op) {
  if (op.del) return undefined;
  if (op.upd) {
    let o = J(cur);
    for (const f in op.data) {
      const ks = f.split('.');
      let t = o;
      ks.slice(0, -1).forEach(k => {
        t[k] = isO(t[k]) ? t[k] : {};
        t = t[k];
      });
      const l = ks[ks.length - 1],
        v = op.data[f];
      if (isS(v)) (Object.assign(t, mergeIn(t, {[l]: v})), v.__del && delete t[l]);
      else t[l] = v;
    }
    return o;
  }
  return op.merge ? mergeIn(cur || {}, op.data) : strip(op.data);
}
const PW = {}; // documenti con scritture locali non ancora confermate
const snapDoc = ref => {
  const d = M.store[ref.path],
    p = !!PW[ref.path];
  return {
    id: ref.id,
    ref,
    exists: () => d !== undefined,
    data: () => (d !== undefined ? J(d) : undefined),
    get: f => d && d[f],
    metadata: {fromCache: !!M.offline, hasPendingWrites: p}
  };
};
const kids = ref => {
  const pre = ref.path + '/';
  return Object.keys(M.store)
    .filter(k => k.startsWith(pre) && !k.slice(pre.length).includes('/'))
    .sort();
};
const snapColl = (ref, l) => {
  const docs = kids(ref).map(k => snapDoc({path: k, id: segs(k).pop()}));
  const was = (l && l.seen) || {},
    now = {},
    ch = [];
  docs.forEach(d => {
    const j = JSON.stringify(M.store[d.ref.path]);
    now[d.id] = j;
    if (!(d.id in was)) ch.push({type: 'added', doc: d});
    else if (was[d.id] !== j) ch.push({type: 'modified', doc: d});
  });
  Object.keys(was).forEach(id => {
    if (!(id in now)) ch.push({type: 'removed', doc: snapDoc({path: ref.path + '/' + id, id})});
  });
  if (l) l.seen = now;
  return {
    docs,
    size: docs.length,
    empty: !docs.length,
    forEach: f => docs.forEach(f),
    metadata: {fromCache: !!M.offline, hasPendingWrites: docs.some(d => d.metadata.hasPendingWrites)},
    docChanges: () => ch
  };
};
const touches = (l, p) =>
  l.ref.type === 'doc' ? l.ref.path === p : p.startsWith(l.ref.path + '/') && !p.slice(l.ref.path.length + 1).includes('/');
function call(l) {
  try {
    M.reads += l.ref.type === 'doc' ? 1 : kids(l.ref).length;
    l.cb(l.ref.type === 'doc' ? snapDoc(l.ref) : snapColl(l.ref, l));
  } catch (e) {
    console.error('ECO: ' + (e.stack || e));
    M.bad.push('ascolto: ' + e.message);
  }
}
const tell = (p, metaOnly) =>
  M.ls.slice().forEach(l => {
    if (l.ready && touches(l, p) && (!metaOnly || l.meta)) call(l);
  });
// chiamato dalle prove dopo aver cambiato store a mano
function fire() {
  if (M.offline) return;
  M.ls.slice().forEach(l => {
    if (l.ready) call(l);
  });
}
M.fire = fire;
function server(p, op, mine, quiet) {
  // il «server» conferma: gli altri dispositivi ricevono l'operazione, chi l'ha scritta solo il cambio di stato
  if (mine) {
    try {
      M.bc.postMessage({op: {path: p, op}});
    } catch (e) {}
    PW[p] = Math.max(0, (PW[p] || 1) - 1);
    if (!PW[p]) delete PW[p];
    tell(p, true);
  } else {
    const v = next(M.store[p], op);
    if (v === undefined) delete M.store[p];
    else M.store[p] = v;
    if (!quiet) tell(p);
  }
}
if (!M.bc) {
  M.bc = new BroadcastChannel('mockfs');
  M.bc.onmessage = e => {
    const m = e.data;
    if (M.offline && m.op) {
      (M.miss = M.miss || []).push(m.op);
      return;
    }
    if (m.hello) {
      M.bc.postMessage({all: M.store});
      return;
    }
    if (m.all) {
      let ch = false;
      for (const k in m.all)
        if (!(k in M.store)) {
          M.store[k] = m.all[k];
          ch = true;
        }
      if (ch) fire();
      return;
    }
    if (m.op) server(m.op.path, m.op.op, false);
  };
  M.bc.postMessage({hello: 1});
}
export function onSnapshot(ref, a, b, c) {
  const meta = typeof a === 'object' && !!a.includeMetadataChanges,
    cb = typeof a === 'function' ? a : b;
  if (typeof cb !== 'function') fail('onSnapshot senza funzione', ref && ref.path);
  const l = {ref, cb, meta, ready: false};
  M.ls.push(l);
  const go = () => {
    if (!M.ls.includes(l)) return;
    if (M.offline) {
      setTimeout(go, 60);
      return;
    }
    l.ready = true;
    call(l);
  };
  setTimeout(go, window.__LENTO ? window.__LENTO(ref.path) : 30);
  return () => {
    M.ls = M.ls.filter(x => x !== l);
  };
}
function commit(ref, op) {
  M.writes++;
  const p = ref.path;
  const size = op.data ? JSON.stringify(strip(op.data) || {}).length : 0;
  if (size > 1048487) {
    M.bad.push('documento oltre 1 MB: ' + p);
    return Promise.reject(new Error('FirebaseError: documento troppo grande: ' + p));
  }
  if (op.upd && !(p in M.store)) {
    M.bad.push('updateDoc su un documento che non c’è: ' + p);
    return Promise.reject(new Error('FirebaseError: No document to update: ' + p));
  }
  const d = J({v: op});
  const o = d.v;
  const v = next(M.store[p], o);
  if (v === undefined) delete M.store[p];
  else M.store[p] = v;
  PW[p] = (PW[p] || 0) + 1;
  Promise.resolve().then(() => tell(p));
  return new Promise(res => {
    const go = () =>
      setTimeout(() => {
        server(p, o, true);
        res();
      }, M.lag);
    if (M.offline) M.pend.push(go);
    else go();
  });
}
export function setDoc(ref, data, opts) {
  if (!ref || ref.type !== 'doc') fail('setDoc senza documento');
  const merge = !!(opts && opts.merge);
  if (!data || typeof data !== 'object' || Array.isArray(data)) fail('setDoc con dati non validi', ref.path);
  check(data, ref.path, merge);
  return commit(ref, {data, merge});
}
export function updateDoc(ref, data) {
  check(data, ref.path, true);
  return commit(ref, {data, upd: true});
}
export function addDoc(c, data) {
  const id = Math.random().toString(36).slice(2, 10);
  const r = doc({}, c.path, id);
  return setDoc(r, data).then(() => r);
}
export function deleteDoc(ref) {
  if (!ref || ref.type !== 'doc') fail('deleteDoc senza documento');
  return commit(ref, {del: 1});
}
export function getDoc(ref) {
  return M.offline ? Promise.reject(new Error('FirebaseError: client is offline')) : Promise.resolve(snapDoc(ref));
}
export function getDocs(ref) {
  return Promise.resolve(snapColl(ref));
}
export function writeBatch() {
  const ops = [];
  const b = {
    set: (r, d, o) => {
      ops.push(() => setDoc(r, d, o));
      return b;
    },
    update: (r, d) => {
      ops.push(() => updateDoc(r, d));
      return b;
    },
    delete: r => {
      ops.push(() => deleteDoc(r));
      return b;
    },
    commit: () => Promise.all(ops.map(f => f()))
  };
  return b;
}
export function disableNetwork() {
  M.netOff = true;
  return Promise.resolve();
}
export function enableNetwork() {
  M.netOff = false;
  if (!M.blocked) M.back();
  return Promise.resolve();
}
// tornare in linea: partono le scritture in attesa, arrivano quelle degli altri
M.back = () => {
  M.offline = false;
  const p = M.pend;
  M.pend = [];
  p.forEach(f => f());
  const q = M.miss || [];
  M.miss = [];
  q.forEach(m => server(m.path, m.op, false, true));
  fire();
};
export function onSnapshotsInSync() {
  return () => {};
}
