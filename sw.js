// l'app resta apribile anche senza rete o con la rete lenta del tavolo, e quando esce una versione nuova arriva tutta insieme.
// Il codice ha la versione nell'indirizzo (sync.js?v=…): ogni pagina carica solo i file nati con lei, mai un misto di vecchio e nuovo.
// Pagine: sempre chieste alla rete (la memoria del browser le terrebbe ferme dieci minuti); se tarda più di tre secondi e mezzo si apre la copia salvata.
// Immagini, suoni, caratteri e librerie: subito dalla copia salvata, e intanto si aggiorna.
const C='dorea-2',APP='d7597d0cc9',MODS=["archivio.js", "banco.js", "bestie.js", "biblioteca.js", "clessidra.js", "codex.js", "condizioni.js", "config.js", "cripta.js", "dadi3d.js", "dadipg.js", "diario.js", "documenti.js", "icone.js", "inventario.js", "invito.js", "mappa.js", "moduli.js", "nemici.js", "penna.js", "prova.js", "qrcode.js", "regia.js", "registro.js", "scena.js", "schermo.js", "scriba.js", "serata.js", "suoni.js", "suonilib.js", "sync.js", "tavolo.js"],ARTE=["arte/carta-acceso.webp?h=cbb7abed", "arte/carta-cornice.webp?h=7b99c3ee", "arte/carta-fondo.webp?h=409346f9", "arte/carta-tasto.webp?h=9f567813", "arte/coco-acceso.webp?h=916395cb", "arte/coco-caratt.webp?h=ce72cdd6", "arte/coco-cornice.webp?h=1bf9d52f", "arte/coco-fondo.webp?h=761503f3", "arte/coco-gettone.webp?h=075466b0", "arte/coco-listello.webp?h=1c3cfc6d", "arte/coco-ritratto.webp?h=3d309e44", "arte/coco-sfondo.webp?h=b438aea6", "arte/coco-tasto.webp?h=83344470", "arte/coco-tubo.webp?h=cc95593f", "arte/dorea-acceso.webp?h=333eb383", "arte/dorea-anello.webp?h=14272a5d", "arte/dorea-cornice.webp?h=465d5aeb", "arte/dorea-fondo.webp?h=e9b33597", "arte/dorea-listello.webp?h=08b08aff", "arte/dorea-nicchia.webp?h=0279a2f0", "arte/dorea-rombo.webp?h=7ba2e358", "arte/dorea-tasto.webp?h=51b4959f", "arte/dorea-testata.webp?h=ab481fd3", "arte/dorea-titolo.webp?h=88d36551", "arte/johan-acceso.webp?h=7fc9cee2", "arte/johan-caratt.webp?h=3bb45338", "arte/johan-cornice.webp?h=615eb66e", "arte/johan-fondo.webp?h=1b7f7e81", "arte/johan-gettone.webp?h=fe1dfd3e", "arte/johan-listello.webp?h=77897af3", "arte/johan-ritratto.webp?h=0343d2e5", "arte/johan-sfondo.webp?h=7d848f88", "arte/johan-tasto.webp?h=7dd96d25", "arte/johan-tubo.webp?h=8852da17", "arte/nerian-acceso.webp?h=2f7a37f3", "arte/nerian-caratt.webp?h=2a92ee59", "arte/nerian-cornice.webp?h=6655dc82", "arte/nerian-fondo.webp?h=adb5af3f", "arte/nerian-gettone.webp?h=6deb4237", "arte/nerian-listello.webp?h=a0e57387", "arte/nerian-ritratto.webp?h=b94df5a0", "arte/nerian-sfondo.webp?h=74ab0204", "arte/nerian-tasto.webp?h=2e8e5931", "arte/nerian-tubo.webp?h=60060d09", "arte/shamat-acceso.webp?h=6c87c602", "arte/shamat-caratt.webp?h=7e518806", "arte/shamat-cornice.webp?h=804d832b", "arte/shamat-fondo.webp?h=0af9f63e", "arte/shamat-gettone.webp?h=d0120395", "arte/shamat-listello.webp?h=fe855b51", "arte/shamat-ritratto.webp?h=a70a615d", "arte/shamat-sfondo.webp?h=6858b70d", "arte/shamat-tasto.webp?h=23a88f37", "arte/shamat-tubo.webp?h=ca18ee7b", "volti/johan.webp?h=8acb0152", "volti/shamat.webp?h=66c11354", "volti/coco.webp?h=f371de90", "volti/nerian.webp?h=6c443a7c"],FOTO=["bestiario.json?h=85b79d67", "img/coco-ritratto.webp?h=70182a0e", "img/coco-scena.webp?h=7775b6ff", "img/johan-ritratto.webp?h=ac9c5c83", "img/johan-scena.webp?h=8a7fa7a0", "img/nerian-ritratto.webp?h=a7ac2ece", "img/nerian-scena.webp?h=63bfe95d", "img/shamat-ritratto.webp?h=686075e4", "img/shamat-scena.webp?h=3405dbfc"];
const MEDIA=/\.(jpe?g|png|webp|gif|svg|mp3|ogg|opus|m4a|wav|woff2?|ttf)$/i;
const verOf=u=>{const x=new URL(u);return /\.js$/.test(x.pathname)?x.searchParams.get('v'):null},artOf=u=>new URL(u).searchParams.get('h');
self.addEventListener('install',e=>{self.skipWaiting();
  // tutto il codice della versione nuova si scarica subito, così funziona anche se poi la rete manca
  e.waitUntil(caches.open(C).then(c=>Promise.all(MODS.map(m=>{const u=new URL(m+'?v='+APP,self.registration.scope).href;return c.match(u).then(x=>x||fetch(u,{cache:'no-cache'}).then(r=>{if(r.ok)return c.put(u,r)}))}))).catch(()=>{}));
  // e intanto la veste: cornici, carte e fondi, così il diario è di carta anche la prima volta che si apre senza rete
  caches.open(C).then(c=>ARTE.reduce((p,a)=>p.then(()=>{const u=new URL(a,self.registration.scope).href;return c.match(u).then(x=>x||fetch(u).then(r=>{if(r.ok)return c.put(u,r)}))}).catch(()=>{}),Promise.resolve())).catch(()=>{})});
// restano la versione in uso e quella prima (una pagina ancora aperta può averne bisogno)
async function tidy(){for(const k of await caches.keys())if(k!==C)await caches.delete(k);
  const c=await caches.open(C),ks=await c.keys(),vs=[];ks.forEach(r=>{const v=verOf(r.url);if(v&&!vs.includes(v))vs.push(v)});const keep=new Set([APP,...vs.filter(v=>v!==APP).slice(-1)]);
  for(const r of ks){const v=verOf(r.url),h=artOf(r.url);if((v&&!keep.has(v))||(h&&!ARTE.concat(FOTO).some(a=>a.endsWith(h)))||/versione\.json|\/(dorea|ritratti\/\w+|img\/[\w-]+)\.jpg/.test(r.url))await c.delete(r)}}
self.addEventListener('activate',e=>e.waitUntil(tidy().catch(()=>{}).then(()=>self.clients.claim())));
function net(r,o){return fetch(r,o).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl)).catch(()=>{})}return res})}
function fallback(r,own){return caches.match(r,{ignoreSearch:own}).then(m=>m||(own&&r.mode==='navigate'?caches.match('./',{ignoreSearch:true}):null))}
// una pagina: si chiede al sito se è cambiata, senza fidarsi della memoria del browser
const fresh=r=>new Request(r.url,{cache:'no-cache',credentials:'same-origin'});
function networkFirst(r,own){
  return new Promise(ok=>{let done=false;const end=x=>{if(!done){done=true;ok(x)}};
    const t=setTimeout(()=>fallback(r,own).then(m=>{if(m)end(m)}),3500);
    (own?net(fresh(r)):net(r)).then(res=>{clearTimeout(t);end(res)}).catch(()=>{clearTimeout(t);fallback(r,own).then(m=>end(m||Response.error()))})})}
function cacheFirst(r){return caches.match(r).then(m=>{const n=net(r).catch(()=>null);if(m){n.catch(()=>{});return m}return n.then(x=>x||Response.error())})}
// il codice con la versione e i pezzi della veste con la loro impronta (arte/…?h=…) non cambiano mai: se ci sono già non si riscaricano
const fixed=r=>caches.match(r).then(m=>m||net(r));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url),own=u.origin===location.origin,lib=u.hostname==='www.gstatic.com'||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!(own||lib)||(own&&/versione\.json$/.test(u.pathname)))return;
  e.respondWith(own&&((u.searchParams.has('v')&&/\.js$/.test(u.pathname))||u.searchParams.has('h'))?fixed(r):lib||(own&&MEDIA.test(u.pathname))?cacheFirst(r):networkFirst(r,own));
});
