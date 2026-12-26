// l'app resta apribile anche senza rete o con la rete lenta del tavolo, e quando esce una versione nuova arriva tutta insieme.
// Il codice ha la versione nell'indirizzo (sync.js?v=…): ogni pagina carica solo i file nati con lei, mai un misto di vecchio e nuovo.
// Pagine: sempre chieste alla rete (la memoria del browser le terrebbe ferme dieci minuti); se tarda più di tre secondi e mezzo si apre la copia salvata.
// Immagini, suoni, caratteri e librerie: subito dalla copia salvata, e intanto si aggiorna.
const C = 'dorea-2',
  APP = '__APPV__',
  MODS = __MODS__,
  ARTE = __ARTE__,
  FOTO = __FOTO__,
  VEDUTE = __VEDUTE__;
const MEDIA = /\.(jpe?g|png|webp|gif|svg|mp3|ogg|opus|m4a|wav|woff2?|ttf)$/i;
const verOf = u => {
    const x = new URL(u);
    return /\.js$/.test(x.pathname) ? x.searchParams.get('v') : null;
  },
  artOf = u => new URL(u).searchParams.get('h');
const qui = nome => new URL(nome, self.registration.scope).href;

// ---- i moduli di una versione: {file: impronta}. L'elenco resta sul dispositivo accanto al codice, così la versione dopo sa che cosa è cambiato davvero
const ELENCHI = new Map();
function elenco(c, v) {
  if (!ELENCHI.has(v))
    ELENCHI.set(
      v,
      leggiElenco(c, v).catch(() => {
        ELENCHI.delete(v);
        return null;
      })
    );
  return ELENCHI.get(v);
}
async function leggiElenco(c, v) {
  if (v === APP) return MODS;
  const salvato = await c.match(qui(`moduli.js?v=${v}`));
  if (salvato) return salvato.json();
  const r = await fetch(qui(`moduli.json?x=${v}`), {cache: 'no-store'}),
    j = r.ok ? await r.json() : {};
  if (j.v !== v) return null;
  await c.put(qui(`moduli.js?v=${v}`), new Response(JSON.stringify(j.m)));
  return j.m;
}
// Un modulo che c'è già si prende da lì. Se ce n'è uno di una versione passata con lo stesso contenuto, gli si cambia il timbro invece di riscaricarlo:
// a ogni aggiornamento viaggiano solo i file cambiati
async function modulo(r) {
  const c = await caches.open(C),
    gia = await c.match(r);
  if (gia) return gia;
  try {
    const u = new URL(r.url),
      nome = u.pathname.split('/').pop(),
      v = u.searchParams.get('v'),
      nuovi = await elenco(c, v);
    for (const k of nuovi && nuovi[nome] ? await c.keys(qui('moduli.js'), {ignoreSearch: true}) : []) {
      const w = verOf(k.url),
        vecchi = w !== v && (await elenco(c, w)),
        uguale = vecchi && vecchi[nome] === nuovi[nome] && (await c.match(qui(`${nome}?v=${w}`)));
      if (!uguale) continue;
      const testo = (await uguale.text()).split(w).join(v),
        nuovo = new Response(testo, {headers: {'content-type': 'text/javascript; charset=utf-8'}});
      await c.put(r, nuovo.clone());
      return nuovo;
    }
  } catch (e) {}
  return net(new Request(r.url, {cache: 'no-cache'}));
}
self.addEventListener('install', e => {
  self.skipWaiting();
  // tutto il codice della versione nuova è pronto subito, così funziona anche se poi la rete manca
  e.waitUntil(
    caches
      .open(C)
      .then(c => c.put(qui(`moduli.js?v=${APP}`), new Response(JSON.stringify(MODS))))
      .then(() => Promise.all(Object.keys(MODS).map(m => modulo(new Request(qui(`${m}?v=${APP}`))))))
      .catch(() => {})
  );
  // e intanto la veste: cornici, carte e fondi, così il diario è di carta anche la prima volta che si apre senza rete
  caches
    .open(C)
    .then(c =>
      ARTE.reduce(
        (p, a) =>
          p
            .then(() => {
              const u = qui(a);
              return c.match(u).then(
                x =>
                  x ||
                  fetch(u).then(r => {
                    if (r.ok) return c.put(u, r);
                  })
              );
            })
            .catch(() => {}),
        Promise.resolve()
      )
    )
    .catch(() => {});
});
// restano la versione in uso e quella prima (una pagina ancora aperta può averne bisogno)
async function tidy() {
  for (const k of await caches.keys()) if (k !== C) await caches.delete(k);
  const c = await caches.open(C),
    ks = await c.keys(),
    vs = [];
  ks.forEach(r => {
    const v = verOf(r.url);
    if (v && !vs.includes(v)) vs.push(v);
  });
  const keep = new Set([APP, ...vs.filter(v => v !== APP).slice(-1)]);
  for (const r of ks) {
    const v = verOf(r.url),
      h = artOf(r.url);
    if (
      (v && !keep.has(v)) ||
      (h && !ARTE.concat(FOTO, VEDUTE).some(a => a.endsWith(h))) ||
      /versione\.json|\/(dorea|ritratti\/\w+|img\/[\w-]+)\.jpg/.test(r.url)
    )
      await c.delete(r);
  }
}
self.addEventListener('activate', e =>
  e.waitUntil(
    tidy()
      .catch(() => {})
      .then(() => self.clients.claim())
  )
);
function net(r, o) {
  return fetch(r, o).then(res => {
    if (res && (res.ok || res.type === 'opaque')) {
      const cl = res.clone();
      caches
        .open(C)
        .then(c => c.put(r, cl))
        .catch(() => {});
    }
    return res;
  });
}
function fallback(r, own) {
  return caches
    .match(r, {ignoreSearch: own})
    .then(m => m || (own && r.mode === 'navigate' ? caches.match('./', {ignoreSearch: true}) : null));
}
// una pagina: si chiede al sito se è cambiata, senza fidarsi della memoria del browser
const fresh = r => new Request(r.url, {cache: 'no-cache', credentials: 'same-origin'});
function networkFirst(r, own) {
  return new Promise(ok => {
    let done = false;
    const end = x => {
      if (!done) {
        done = true;
        ok(x);
      }
    };
    const t = setTimeout(
      () =>
        fallback(r, own).then(m => {
          if (m) end(m);
        }),
      3500
    );
    (own ? net(fresh(r)) : net(r))
      .then(res => {
        clearTimeout(t);
        end(res);
      })
      .catch(() => {
        clearTimeout(t);
        fallback(r, own).then(m => end(m || Response.error()));
      });
  });
}
function cacheFirst(r) {
  return caches.match(r).then(m => {
    const n = net(r).catch(() => null);
    if (m) {
      n.catch(() => {});
      return m;
    }
    return n.then(x => x || Response.error());
  });
}
// i pezzi della veste hanno l'impronta nell'indirizzo (arte/…?h=…) e non cambiano mai: se ci sono già non si riscaricano
const fixed = r => caches.match(r).then(m => m || net(r));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url),
    own = u.origin === location.origin,
    lib = u.hostname === 'www.gstatic.com' || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!(own || lib) || (own && /(versione|moduli)\.json$/.test(u.pathname))) return;
  e.respondWith(
    own && u.searchParams.has('v') && /\.js$/.test(u.pathname)
      ? modulo(r)
      : own && u.searchParams.has('h')
        ? fixed(r)
        : lib || (own && MEDIA.test(u.pathname))
          ? cacheFirst(r)
          : networkFirst(r, own)
  );
});
