// tavolo condiviso: le schede scrivono il proprio stato, il master le legge tutte
import cfg from './config.js';
const V='10.12.2';
const LS={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const q=new URLSearchParams(location.search);
let code=q.get('t');
if(code&&code.length>=20)LS.s('eco-tavolo',code);else code=LS.g('eco-tavolo');
let dev=LS.g('eco-dev');if(!dev){dev=Math.random().toString(36).slice(2,12);LS.s('eco-dev',dev)}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});

export const table=code;
export const ready=(async()=>{
  if(!cfg||!cfg.apiKey||!code||code.length<20)return null;
  const A=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const F=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app=A.initializeApp(cfg);let db;
  try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
  return {F,db,code,dev};
})().catch(e=>{console.warn('tavolo',e);return null});

// una scheda: invia il proprio stato e ascolta il master
const E=window.__eco;
if(E&&E.id)ready.then(x=>{
  if(!x)return;const {F,db}=x;
  const ref=F.doc(db,'tavoli',code,'pg',E.id),cref=F.doc(db,'tavoli',code,'cmd',E.id);
  const MK='eco-sync-'+E.id,CK='eco-cmd-'+E.id;
  let meta={};try{meta=JSON.parse(LS.g(MK)||'{}')||{}}catch(e){}
  const J=()=>JSON.stringify(E.state());
  const keep=()=>LS.s(MK,JSON.stringify(meta));
  let first=true,tm=0;
  function push(){if(first)return;const j=J();if(j===meta.j)return;const at=Date.now();meta={j,at};keep();
    F.setDoc(ref,{state:j,sum:E.sum(),dev,at,seen:at,ck:LS.g(CK)||''}).catch(e=>console.warn('tavolo',e))}
  window.__ecoPush=()=>{clearTimeout(tm);tm=setTimeout(push,700)};
  const seen=()=>{if(!first&&!document.hidden)F.setDoc(ref,{seen:Date.now()},{merge:true}).catch(()=>{})};
  setInterval(seen,60000);document.addEventListener('visibilitychange',seen);
  F.onSnapshot(ref,s=>{
    if(s.metadata.hasPendingWrites)return;
    const d=s.exists()?s.data():null;
    if(d&&d.ck&&d.ck!==LS.g(CK))LS.s(CK,d.ck);
    // lo stato scritto da un altro dispositivo dello stesso giocatore vince, se qui non c'è niente di nuovo da inviare
    if(d&&d.state&&d.dev!==dev&&d.state!==meta.j&&(!meta.j||J()===meta.j)){
      if(d.state!==J()){try{E.apply(JSON.parse(d.state))}catch(e){}}
      meta={j:J(),at:d.at||0};keep();
    }
    if(first){first=false;push();
      F.onSnapshot(cref,c=>{if(!c.exists())return;const o=c.data();
        if(o.k&&o.k!==LS.g(CK)){LS.s(CK,o.k);if(typeof o.stress==='number')E.setStress(o.stress);window.__ecoPush()}},()=>{});
    }
  },e=>console.warn('tavolo',e));
});
