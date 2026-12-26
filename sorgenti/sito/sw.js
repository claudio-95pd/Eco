// l'app resta apribile anche senza rete o con la rete lenta del tavolo, e quando esce una versione nuova arriva tutta insieme.
// Il codice ha la versione nell'indirizzo (sync.js?v=…): ogni pagina carica solo i file nati con lei, mai un misto di vecchio e nuovo.
// Pagine: sempre chieste alla rete (la memoria del browser le terrebbe ferme dieci minuti); se tarda più di tre secondi e mezzo si apre la copia salvata.
// Immagini, suoni, caratteri e librerie: subito dalla copia salvata, e intanto si aggiorna.
const C='dorea-2',APP='__APPV__',MODS=__MODS__,ARTE=__ARTE__,FOTO=__FOTO__,VEDUTE=__VEDUTE__;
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
  for(const r of ks){const v=verOf(r.url),h=artOf(r.url);if((v&&!keep.has(v))||(h&&!ARTE.concat(FOTO,VEDUTE).some(a=>a.endsWith(h)))||/versione\.json|\/(dorea|ritratti\/\w+|img\/[\w-]+)\.jpg/.test(r.url))await c.delete(r)}}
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
