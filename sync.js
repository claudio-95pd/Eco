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
  try{db=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){db=F.getFirestore(app)}
  return {F,db,code,dev};
})().catch(e=>{console.warn('tavolo',e);return null});

// una scheda: invia il proprio stato, ascolta il master, mostra gruppo e cronache
const E=window.__eco;
if(E&&E.id){
  const META=window.ECO_PG||[],metaOf=id=>META.find(p=>p.id===id)||{id,short:id,thumb:'none'};
  const esc=E.esc,TK='eco-cron-'+(code||'');
  let grp={},ses=[];
  E.ACT.posto=()=>{location.href='index.html#scegli'};
  const st=document.createElement('style');st.textContent=`
#grp .gm{display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}
#grp .gm:first-of-type{border-top:0}
#grp .gt{width:34px;height:34px;border-radius:50%;background:var(--s2) center 15%/cover;border:1px solid var(--line)}
#grp .gn b{display:block}#grp .gn small{display:block;font-size:12.5px;color:var(--danger);line-height:1.25}
#grp .gh{min-width:88px;text-align:right}#grp .gh b{font-size:17px;font-variant-numeric:tabular-nums}
#grp .gh b span{color:var(--muted);font-size:13px;font-weight:400}#grp .gh em{font-style:normal;color:var(--accent);font-size:12px;margin-left:4px}
#grp .gb{height:5px;border-radius:3px;background:rgba(0,0,0,.35);margin-top:4px;overflow:hidden}#grp .gb i{display:block;height:100%;border-radius:3px}
#grp .gc{font-size:12.5px;color:var(--muted);white-space:nowrap}#grp .down .gn b{color:var(--danger)}#grp .away{opacity:.55}
#cron details{border-top:1px solid var(--line);padding:2px 0}#cron details:first-of-type{border-top:0}
#cron summary{cursor:pointer;font-weight:700;padding:9px 0;list-style:none}#cron summary::-webkit-details-marker{display:none}
#cron .ct{white-space:pre-wrap;line-height:1.55;padding:0 0 10px}`;
  document.head.appendChild(st);
  function grpHTML(){
    const rows=META.filter(p=>p.id!==E.id).map(p=>{const g=grp[p.id],s=g&&g.sum;if(!s)return '';
      const hp=Math.max(0,s.hp|0),pct=Math.max(0,Math.min(100,100*hp/s.hpM)),col=pct>50?'var(--good)':pct>25?'var(--accent)':'var(--danger)',down=s.hp<=0;
      const t=[];if(down)t.push(s.ds&&s.ds[1]>=3?'Morto':s.stable?'Stabile':'A terra');(s.cond||[]).forEach(c=>t.push(c));if(s.exh)t.push('Indebolimento '+s.exh);if(s.fear)t.push(s.fearN);
      const away=!(g.seen&&Date.now()-g.seen<20*60e3);
      return '<div class="gm'+(down?' down':'')+(away?' away':'')+'"><i class="gt" style="background-image:url('+p.thumb+')"></i><div class="gn"><b>'+esc(p.short)+'</b>'+(t.length?'<small>'+esc(t.join(' · '))+'</small>':'')+'</div><div class="gh"><b>'+hp+'<span> / '+s.hpM+'</span>'+(s.thp?'<em>+'+s.thp+'</em>':'')+'</b><div class="gb"><i style="width:'+pct+'%;background:'+col+'"></i></div></div><span class="gc">CA '+s.ac+'</span></div>'}).join('');
    return rows?E.card('Il gruppo',rows,{id:'grp'}):''}
  const pub=()=>ses.filter(x=>(x.riassunto||'').trim()).sort((a,b)=>(b.n||0)-(a.n||0));
  function cronHTML(){const l=pub();if(!l.length)return '';
    return E.card('Cronache',l.map((x,i)=>'<details'+(i?'':' open')+'><summary>'+esc(x.titolo||('Sessione '+x.n))+'</summary><div class="ct">'+(window.__cxLink||esc)(x.riassunto.trim())+'</div></details>').join(''),{id:'cron'})}
  const postoHTML=()=>E.card('Il tavolo','<button class="btn" data-a="posto">Cambia posto</button>',{id:'posto'});
  const newest=()=>Math.max(window.__cxNewest||0,...pub().map(x=>x.at||0));
  function badge(here){const b=document.querySelector('nav [data-v="storia"]');if(!b)return;
    if(here||E.S().tab==='storia'){LS.s(TK,String(newest()));b.classList.remove('dot')}else b.classList.toggle('dot',newest()>(+LS.g(TK)||0))}
  function place(id,html,sec,where){const el=document.getElementById(id);
    if(el){if(html)el.outerHTML=html;else el.remove();return}
    if(!html||!sec)return;
    if(where==='second'){const f=sec.querySelector('.card');if(f){f.insertAdjacentHTML('afterend',html);return}}
    sec.insertAdjacentHTML(where==='top'?'afterbegin':'beforeend',html)}
  window.__ecoExtra=(t,sec)=>{
    if(t==='scontro')place('grp',grpHTML(),sec,'second');
    if(t==='storia'){place('cron',cronHTML(),sec,'top');place('posto',postoHTML(),sec,'end')}
    badge(t==='storia')};
  window.__ecoBadge=()=>badge();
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
      if(first){first=false;push();
        F.onSnapshot(cref,c=>{if(!c.exists())return;const o=c.data();
          if(o.k&&o.k!==LS.g(CK)){LS.s(CK,o.k);if(typeof o.stress==='number')E.setStress(o.stress);window.__ecoPush()}},()=>{});
      }
    },e=>console.warn('tavolo',e));
    import('./tavolo.js').then(m=>m.start({F,db,code,dev,E,LS})).catch(e=>console.warn('tavolo',e));
    import('./codex.js').then(m=>m.giocatore({F,db,code,E,LS})).catch(e=>console.warn('codex',e));
    F.onSnapshot(F.collection(db,'tavoli',code,'pg'),q=>{q.docs.forEach(d=>{if(d.id!==E.id)grp[d.id]=d.data()});place('grp',grpHTML(),sec('scontro'),'second')},()=>{});
    F.onSnapshot(F.collection(db,'tavoli',code,'sessioni'),q=>{ses=q.docs.map(d=>Object.assign({id:d.id},d.data()));place('cron',cronHTML(),sec('storia'),'top');badge()},()=>{});
  });
}
