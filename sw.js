// l'app resta apribile anche senza rete: prima la rete, poi la copia salvata
const C='dorea-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url),own=u.origin===location.origin;
  if(!(own||u.hostname==='www.gstatic.com'||/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)))return;
  e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cl=res.clone();caches.open(C).then(c=>c.put(r,cl))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:own}).then(m=>m||(own&&r.mode==='navigate'?caches.match('./',{ignoreSearch:true}):null)).then(m=>m||Response.error())));
});
