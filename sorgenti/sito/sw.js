// l'app resta apribile anche senza rete o con la rete lenta del tavolo.
// Pagine e codice: prima la rete, ma se tarda più di tre secondi e mezzo si apre la copia salvata.
// Immagini, suoni, caratteri e librerie con versione: subito dalla copia salvata, e intanto si aggiorna.
const C='dorea-2';
const MEDIA=/\.(jpe?g|png|webp|gif|svg|mp3|ogg|opus|m4a|wav|woff2?|ttf)$/i;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
function net(r){return fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl)).catch(()=>{})}return res})}
function fallback(r,own){return caches.match(r,{ignoreSearch:own}).then(m=>m||(own&&r.mode==='navigate'?caches.match('./',{ignoreSearch:true}):null))}
function networkFirst(r,own){
  return new Promise(ok=>{let done=false;const end=x=>{if(!done){done=true;ok(x)}};
    const t=setTimeout(()=>fallback(r,own).then(m=>{if(m)end(m)}),3500);
    net(r).then(res=>{clearTimeout(t);end(res)}).catch(()=>{clearTimeout(t);fallback(r,own).then(m=>end(m||Response.error()))})})}
function cacheFirst(r,own){
  return caches.match(r,{ignoreSearch:own}).then(m=>{const n=net(r).catch(()=>null);if(m){n.catch(()=>{});return m}return n.then(x=>x||Response.error())})}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url),own=u.origin===location.origin,lib=u.hostname==='www.gstatic.com'||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(!(own||lib))return;
  e.respondWith((lib&&u.hostname!=='fonts.googleapis.com')||(own&&MEDIA.test(u.pathname))?cacheFirst(r,false):networkFirst(r,own));
});
