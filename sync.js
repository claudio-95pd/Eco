// tavolo condiviso: le schede scrivono il proprio stato, il master le legge tutte
import cfg from './config.js';
const V='10.12.2';
const LS={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
const q=new URLSearchParams(location.search);
let code=q.get('t');
if(code&&code.length>=20)LS.s('eco-tavolo',code);else code=LS.g('eco-tavolo');
let dev=LS.g('eco-dev');if(!dev){dev=Math.random().toString(36).slice(2,12);LS.s('eco-dev',dev)}
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
// lo schermo resta acceso finché l'app è aperta
let wl=null;const wake=async()=>{try{if('wakeLock' in navigator&&document.visibilityState==='visible'&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}}catch(e){}};
wake();document.addEventListener('visibilitychange',wake);addEventListener('pointerdown',wake,{passive:true});

export const table=code;
export const ready=(async()=>{
  if(!cfg||!cfg.apiKey||!code||code.length<20)return null;
  const A=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const F=await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app=A.initializeApp(cfg);let db;
  // su iPhone e iPad la copia locale nel database del browser si inceppa (Safari perde la connessione a IndexedDB): lì si tiene tutto in memoria
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  try{db=F.initializeFirestore(app,{localCache:IOS?F.memoryLocalCache():F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
  return {F,db,code,dev};
})().catch(e=>{console.warn('tavolo',e);return null});

// una scheda: invia il proprio stato, ascolta il master, mostra il gruppo; cronache, Codex e messaggi stanno nel diario
const E=window.__eco;
if(E&&E.id){
  const META=window.ECO_PG||[],metaOf=id=>META.find(p=>p.id===id)||{id,short:id,thumb:'none'};
  const esc=E.esc;
  let grp={};
  E.ACT.posto=()=>{location.href='index.html'+(code?'?t='+encodeURIComponent(code):'')+'#scegli'};
  const st=document.createElement('style');st.textContent=`
#grp .gm{display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}
#grp .gm:first-of-type{border-top:0}
#grp .gt{width:34px;height:34px;border-radius:50%;background:var(--s2) center 15%/cover;border:1px solid var(--line)}
#grp .gn b{display:block}#grp .gn small{display:block;font-size:12.5px;color:var(--danger);line-height:1.25}
#grp .gh{min-width:88px;text-align:right}#grp .gh b{font-size:17px;font-variant-numeric:tabular-nums}
#grp .gh b span{color:var(--muted);font-size:13px;font-weight:400}#grp .gh em{font-style:normal;color:var(--accent);font-size:12px;margin-left:4px}
#grp .gb{height:5px;border-radius:3px;background:rgba(0,0,0,.35);margin-top:4px;overflow:hidden}#grp .gb i{display:block;height:100%;border-radius:3px}
#grp .gc{font-size:12.5px;color:var(--muted);white-space:nowrap}#grp .down .gn b{color:var(--danger)}#grp .away{opacity:.55}`;
  document.head.appendChild(st);
  function grpHTML(){
    const rows=META.filter(p=>p.id!==E.id).map(p=>{const g=grp[p.id],s=g&&g.sum;if(!s)return '';
      const hp=Math.max(0,s.hp|0),pct=Math.max(0,Math.min(100,100*hp/s.hpM)),col=pct>50?'var(--good)':pct>25?'var(--accent)':'var(--danger)',down=s.hp<=0;
      const t=[];if(down)t.push(s.ds&&s.ds[1]>=3?'Morto':s.stable?'Stabile':'A terra');(s.cond||[]).forEach(c=>t.push(c));if(s.exh)t.push('Indebolimento '+s.exh);if(s.fear)t.push(s.fearN);
      const away=!(g.seen&&Date.now()-g.seen<20*60e3);
      return '<div class="gm'+(down?' down':'')+(away?' away':'')+'"><i class="gt" style="background-image:url('+p.thumb+')"></i><div class="gn"><b>'+esc(p.short)+'</b>'+(t.length?'<small>'+esc(t.join(' · '))+'</small>':'')+'</div><div class="gh"><b>'+hp+'<span> / '+s.hpM+'</span>'+(s.thp?'<em>+'+s.thp+'</em>':'')+'</b><div class="gb"><i style="width:'+pct+'%;background:'+col+'"></i></div></div><span class="gc">CA '+s.ac+'</span></div>'}).join('');
    return rows?E.card('Il gruppo',rows,{id:'grp'}):''}
  const sOn=()=>LS.g('eco-suoni')==='1';
  const postoHTML=()=>E.card('Il tavolo','<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-a="diario" data-v="">Diario</button><button class="btn" data-a="posto">Cambia posto</button><button class="btn" data-a="suoni" style="grid-column:1/-1">'+(sOn()?'Suoni accesi':'Suoni spenti')+'</button></div>',{id:'posto'});
  // i suoni del telefono: spenti finché non li accendi tu, e valgono solo su questo dispositivo
  E.ACT.suoni=()=>{const on=!sOn();LS.s('eco-suoni',on?'1':'0');place('posto',postoHTML(),sec('storia'),'end');
    if(on)import('./suoni.js').then(m=>{m.ac();setTimeout(()=>m.sfx('dado'),60)}).catch(()=>{})};
  function place(id,html,sec,where){const el=document.getElementById(id);
    if(el){if(html)el.outerHTML=html;else el.remove();return}
    if(!html||!sec)return;
    if(where==='second'){const f=sec.querySelector('.card');if(f){f.insertAdjacentHTML('afterend',html);return}}
    sec.insertAdjacentHTML(where==='top'?'afterbegin':'beforeend',html)}
  window.__ecoExtra=(t,sec)=>{
    if(t==='scontro')place('grp',grpHTML(),sec,'second');
    if(t==='storia')place('posto',postoHTML(),sec,'end')};
  // il diario (cronache, Codex, messaggi) è pronto subito, i contenuti arrivano quando il tavolo è collegato
  if(code)import('./diario.js').then(m=>m.start({E,LS,code,ready})).catch(e=>console.warn('diario',e));
  if(code)import('./inventario.js').then(m=>m.giocatore({E,LS,code,ready})).catch(e=>console.warn('inventario',e));
  if(code)import('./scena.js').then(m=>m.giocatore({E,LS,code,ready})).catch(e=>console.warn('scena',e));
  if(code)import('./biblioteca.js').then(m=>m.giocatore({E,LS,code,ready})).catch(e=>console.warn('biblioteca',e));
  if(code)import('./mappa.js').then(m=>m.giocatore({E,LS,code,ready})).catch(e=>console.warn('mappa',e));
  E.refresh();
  try{if(sessionStorage.getItem('eco-scelto')===E.id){sessionStorage.removeItem('eco-scelto');
    setTimeout(()=>E.say({rows:[{big:'',l:esc(metaOf(E.id).name||E.id),s:'il tuo posto al tavolo'}],btns:[{t:'Cambia posto',a:'posto'}],ms:7000}),500)}}catch(e){}
  const sec=t=>E.S().tab===t?document.getElementById('s-'+t):null;
  ready.then(x=>{
    if(!x)return;const {F,db}=x;
    const ref=F.doc(db,'tavoli',code,'pg',E.id),cref=F.doc(db,'tavoli',code,'cmd',E.id);
    const MK='eco-sync-'+E.id,CK='eco-cmd-'+E.id;
    let meta={};try{meta=JSON.parse(LS.g(MK)||'{}')||{}}catch(e){}
    const J=()=>JSON.stringify(E.state());
    const keep=()=>LS.s(MK,JSON.stringify(meta));
    let first=true,tm=0;
    function push(){if(first)return;const j=J();if(j===meta.j)return;const at=Date.now();meta={j,at};keep();
      F.setDoc(ref,{state:j,sum:E.sum(),dev,at,seen:at,ck:LS.g(CK)||''},{merge:true}).catch(e=>console.warn('tavolo',e))}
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
      if(first){first=false;if(J()===meta.j)seen();else push();
        F.onSnapshot(cref,c=>{if(!c.exists())return;const o=c.data();
          if(o.k&&o.k!==LS.g(CK)){LS.s(CK,o.k);if(typeof o.stress==='number')E.setStress(o.stress);window.__ecoPush()}},()=>{});
      }
    },e=>console.warn('tavolo',e));
    import('./tavolo.js').then(m=>m.start({F,db,code,dev,E,LS})).catch(e=>console.warn('tavolo',e));
    F.onSnapshot(F.collection(db,'tavoli',code,'pg'),q=>{q.docs.forEach(d=>{if(d.id!==E.id)grp[d.id]=d.data()});place('grp',grpHTML(),sec('scontro'),'second')},()=>{});
    // quando il master registra la sessione, tutti lo vedono
    let rg=null;const pill=()=>{let p=document.getElementById('recpill');const on=!!(rg&&rg.on&&Date.now()-(rg.at||0)<10*60e3);
      if(!p){if(!on)return;p=document.createElement('div');p.id='recpill';p.setAttribute('role','status');p.innerHTML='<i></i>Si registra';p.title='Il master sta registrando la sessione';document.body.appendChild(p);
        const c=document.createElement('style');c.textContent='#recpill{position:fixed;left:10px;bottom:64px;z-index:80;display:flex;align-items:center;gap:7px;font:600 12.5px/1 system-ui,sans-serif;color:#fff;background:rgba(110,16,16,.9);border:1px solid rgba(255,140,120,.45);border-radius:20px;padding:5px 11px 5px 9px;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.4)}#recpill i{width:8px;height:8px;border-radius:50%;background:#ff6b5c;animation:recp 1.4s ease-in-out infinite}@keyframes recp{50%{opacity:.3}}@media (prefers-reduced-motion:reduce){#recpill i{animation:none}}#recpill[hidden]{display:none}';document.head.appendChild(c)}
      p.hidden=!on;place()};
    // sopra la barra in basso, quella della scheda o quella del diario
    const place=()=>{const p=document.getElementById('recpill');if(!p||p.hidden)return;const d=document.getElementById('dia'),n=d&&!d.hidden?d.querySelector('.dn'):document.querySelector('nav');p.style.bottom=((n?n.getBoundingClientRect().height:0)+10)+'px'};
    addEventListener('click',()=>setTimeout(place,80));addEventListener('resize',place);
    F.onSnapshot(F.doc(db,'tavoli',code,'stato','reg'),d=>{rg=d.exists()?d.data():null;pill()},()=>{});setInterval(pill,60000);
  });
}
