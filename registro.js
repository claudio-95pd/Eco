// la registrazione della sessione, tutta con servizi gratuiti.
// Il telefono al tavolo registra a pezzi da 5 minuti e li trascrive mentre si gioca (Groq; Gemini se Groq non risponde).
// Il PC riconosce le voci con un modello che gira nel browser e chiede a Gemini la bozza del riassunto.
// Tutto sotto la parola del master: tavoli/{t}/quaderni/{chiave}/meta/reg (chiavi), voci/{chi}, reg/{sessione}/pz|au.
// Ai giocatori arriva solo tavoli/{t}/stato/reg, per sapere che si sta registrando.
import {esc} from './codex.js';

const CHUNK=()=>window.__regChunkMs||300000,SLICE=15000,SAMPLE=()=>window.__regSampleMs||10000,PART=600000;
const TJS=()=>window.__regTJS||'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3';
const SVM='Xenova/wavlm-base-plus-sv';
const GROQ='https://api.groq.com/openai/v1/audio/transcriptions',GEM='https://generativelanguage.googleapis.com/v1beta/models/';
const M_TX=['gemini-flash-lite-latest','gemini-3.5-flash-lite','gemini-2.5-flash-lite','gemini-flash-latest'];
const M_SUM=['gemini-flash-latest','gemini-3.6-flash','gemini-2.5-flash','gemini-flash-lite-latest'];
// frasi che Whisper inventa sui silenzi
const HALL=/sottotitoli|amara\.org|qtss|iscriviti al canale|grazie (a tutti )?per (la visione|l['’]ascolto|aver guardato)/i;
const CATS=['luoghi','attivita','personaggi','mostri','fazioni','fede','magia','storia','oggetti','altro'];
const CATN={luoghi:'Luoghi',attivita:'Attività',personaggi:'Personaggi',mostri:'Mostri e creature',fazioni:'Fazioni',fede:'Fede',magia:'Magia',storia:'Storia',oggetti:'Oggetti',altro:'Altro'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const pid=n=>'p'+String(n).padStart(3,'0');
const hm=t=>{const d=new Date(t);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
const durS=ms=>{if(ms<60000)return Math.round(ms/1000)+' s';const m=Math.round(ms/60000),h=Math.floor(m/60);return h?h+' h '+String(m%60).padStart(2,'0')+' min':m+' min'};
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const day=t=>new Date(t).toLocaleDateString('it-IT',{day:'numeric',month:'short'});

// archivio locale dei pezzi: se la pagina si chiude a metà, al prossimo avvio si riparte da qui
const idb=(()=>{let p=null;
  const open=()=>p||(p=new Promise((res,rej)=>{const r=indexedDB.open('eco-reg',1);r.onupgradeneeded=()=>r.result.createObjectStore('pz',{keyPath:'k'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}));
  const run=async(mode,fn)=>{const db=await open();return new Promise((res,rej)=>{const t=db.transaction('pz',mode),rq=fn(t.objectStore('pz'));t.oncomplete=()=>res(rq?rq.result:undefined);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})};
  return {get:k=>run('readonly',s=>s.get(k)),put:o=>run('readwrite',s=>s.put(o)),del:k=>run('readwrite',s=>s.delete(k)),all:()=>run('readonly',s=>s.getAll())}})();

function u8b64(u){let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)}
function b64u8(s){const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
// audio a 16 kHz, mono: quello che serve sia a Gemini sia al modello delle voci
async function pcm16k(blob){const ab=await blob.arrayBuffer(),C=window.OfflineAudioContext||window.webkitOfflineAudioContext,ctx=new C(1,16000,16000);
  const buf=await ctx.decodeAudioData(ab);if(buf.numberOfChannels===1)return buf.getChannelData(0);
  const o=new Float32Array(buf.length);for(let c=0;c<buf.numberOfChannels;c++){const d=buf.getChannelData(c);for(let i=0;i<d.length;i++)o[i]+=d[i]/buf.numberOfChannels}return o}
function wav(f,sr){const n=f.length,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,f[i]));v.setInt16(44+i*2,x<0?x*0x8000:x*0x7fff,true)}return new Blob([b],{type:'audio/wav'})}
function pj(t){t=String(t||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'');try{return JSON.parse(t)}catch(e){const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)try{return JSON.parse(t.slice(a,b+1))}catch(x){}}return null}
const MIMES=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm'];
const pickMime=()=>{try{return MIMES.find(m=>MediaRecorder.isTypeSupported(m))||''}catch(e){return ''}};
const ext=t=>/ogg/.test(t)?'ogg':/mp4|aac|m4a/.test(t)?'m4a':/wav/.test(t)?'wav':'webm';
const unit=v=>{let s=0;for(let i=0;i<v.length;i++)s+=v[i]*v[i];s=Math.sqrt(s)||1;const o=new Float32Array(v.length);for(let i=0;i<v.length;i++)o[i]=v[i]/s;return o};
const dot=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};
const mean=L=>{const o=new Float32Array(L[0].length);L.forEach(v=>{for(let i=0;i<v.length;i++)o[i]+=v[i]});return unit(o)};

// i due servizi gratuiti
async function groqTx(key,blob,prompt){const fd=new FormData();fd.append('file',blob,'pezzo.'+ext(blob.type));fd.append('model','whisper-large-v3');fd.append('language','it');fd.append('response_format','verbose_json');fd.append('temperature','0');if(prompt)fd.append('prompt',prompt);
  const r=await fetch(GROQ,{method:'POST',headers:{Authorization:'Bearer '+key},body:fd});
  if(r.status===429){const e=new Error('Groq: limite gratuito raggiunto');e.wait=Math.max(20,+(r.headers.get('retry-after')||60))*1000;throw e}
  if(!r.ok){const t=await r.text().catch(()=>'');throw Object.assign(new Error(r.status===401?'Groq: la chiave non è valida':'Groq '+r.status+': '+t.slice(0,160)),{http:r.status})}
  const j=await r.json();
  return (j.segments||[]).filter(s=>!(s.no_speech_prob>.6&&s.avg_logprob<-.7)&&!(s.compression_ratio>2.6)&&!HALL.test(s.text||'')).map(s=>({s:+(+s.start).toFixed(2),e:+(+s.end).toFixed(2),x:String(s.text||'').trim()})).filter(s=>s.x)}
async function gemini(key,models,parts,json){let last=null;
  for(const m of models){
    const r=await fetch(GEM+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:json?{responseMimeType:'application/json'}:{}})});
    if([404,429,500,503].includes(r.status)){last=Object.assign(new Error(r.status===429?'Gemini: limite gratuito di oggi raggiunto':'Gemini '+r.status),{http:r.status});continue}
    if(!r.ok){const t=await r.text().catch(()=>'');throw Object.assign(new Error(/API_KEY|API key/i.test(t)?'Gemini: la chiave non è valida':'Gemini '+r.status+': '+t.slice(0,200)),{http:r.status})}
    const j=await r.json(),c=j.candidates&&j.candidates[0],t=c&&c.content&&c.content.parts?c.content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''):'';
    if(!t){last=new Error('Gemini non ha risposto'+(c&&c.finishReason?' ('+c.finishReason+')':''));continue}
    return {t,m}}
  throw last||new Error('Gemini non risponde')}
async function gemTx(key,blob,names){const d=u8b64(new Uint8Array(await wav(await pcm16k(blob),16000).arrayBuffer()));
  const pr='Trascrivi fedelmente, in italiano, questo audio registrato a un tavolo di gioco di ruolo, dove parlano più persone. Rispondi solo con JSON: {"segmenti":[{"inizio":0.0,"fine":4.2,"testo":"..."}]}. Tempi in secondi dall’inizio del file. Una frase per segmento, al massimo 15 secondi l’una. Salta silenzi e rumori; se un pezzo non si capisce scrivi [incomprensibile]. Non riassumere e non inventare.'+(names?' Nomi che possono comparire: '+names:'');
  const {t}=await gemini(key,M_TX,[{inline_data:{mime_type:'audio/wav',data:d}},{text:pr}],true);const o=pj(t);
  return ((o&&o.segmenti)||[]).map(s=>({s:+(+s.inizio||0).toFixed(2),e:+(+s.fine||0).toFixed(2),x:String(s.testo||'').trim()})).filter(s=>s.x&&!HALL.test(s.x))}

// il modello delle voci gira in un worker, scaricato una volta e poi tenuto dal browser
const WK=`let P=null,M=null;
self.onmessage=async e=>{const d=e.data;try{
  if(d.t==='init'){let T=null,last=null;for(const u of d.urls){try{const m=await import(u);if(m&&m.AutoProcessor){T=m;break}}catch(x){last=x}}if(!T)throw last||new Error('libreria non trovata');if(T.env)T.env.allowLocalModels=false;
    const cb=p=>{if(p&&p.status==='progress')self.postMessage({t:'dl',f:p.file,p:p.progress})};
    P=await T.AutoProcessor.from_pretrained(d.model,{progress_callback:cb});M=await (T.WavLMForXVector||T.AutoModel).from_pretrained(d.model,{dtype:'q8',device:'wasm',progress_callback:cb});self.postMessage({t:'ready'});return}
  if(d.t==='emb'){const o=await M(await P(d.a)),x=o.embeddings||o.logits;self.postMessage({t:'emb',id:d.id,v:Array.from(x.data)});return}
}catch(err){self.postMessage({t:'err',id:d.id||0,m:String(err&&err.message||err)})}};`;
let SVW=null,svDl=null;
function sv(onDl){svDl=onDl;if(SVW)return SVW;
  SVW=new Promise((res,rej)=>{let w;try{w=new Worker(URL.createObjectURL(new Blob([WK],{type:'text/javascript'})),{type:'module'})}catch(e){SVW=null;rej(e);return}
    const wait=new Map();let id=0;
    w.onmessage=e=>{const d=e.data;
      if(d.t==='dl'){if(svDl&&/onnx/.test(d.f||''))svDl(d.p);return}
      if(d.t==='ready'){res({emb:a=>new Promise((ok,ko)=>{const k=++id,c=a.slice();wait.set(k,{ok,ko});w.postMessage({t:'emb',id:k,a:c},[c.buffer])})});return}
      if(d.t==='emb'){const x=wait.get(d.id);wait.delete(d.id);if(x)x.ok(unit(new Float32Array(d.v)));return}
      if(d.t==='err'){const x=d.id&&wait.get(d.id);if(x){wait.delete(d.id);x.ko(new Error(d.m))}else{SVW=null;rej(new Error(d.m))}}};
    w.onerror=e=>{SVW=null;rej(new Error(e.message||'Il modello delle voci non parte'))};
    w.postMessage({t:'init',urls:[TJS(),'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.0.2','https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm'],model:SVM})});
  return SVW}

export function start({F,db,table,PG,getKey,onKey,SES}){
  const $=s=>document.querySelector(s);
  const LS={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  let dev=LS.g('eco-dev');if(!dev){dev=Math.random().toString(36).slice(2,12);LS.s('eco-dev',dev)}
  const Q=(...p)=>F.doc(db,'tavoli',table,'quaderni',getKey(),...p),QC=(...p)=>F.collection(db,'tavoli',table,'quaderni',getKey(),...p);
  const PZ=(sid,n)=>Q('reg',sid,'pz',pid(n)),AU=(sid,n,i)=>Q('reg',sid,'au',pid(n)+'-'+i);
  const WHO=PG.map(p=>({id:p.id,n:p.short||p.name,c:p.accent||'#e3c77a',th:p.thumb})).concat([{id:'master',n:'Master',c:'#d9dde3'}]);
  const whoOf=id=>WHO.find(w=>w.id===id);
  let KEYS={},VOCI={},REG={},PZS={},LOC={},unsub=[],pzUn={},noGroq=+(LS.g('eco-reg-nogroq')||0)>Date.now();
  const UI={},ui=sid=>UI[sid]||(UI[sid]={open:false,busy:'',prog:'',err:'',msg:'',ver:0});
  const R={on:false,sid:null,stream:null,rec:null,n:0,t0:0,base:0,acc:0,ac:null,an:null,timers:[]};
  const EMB=new Map(),DEC=new Map();
  const ses=sid=>(SES&&SES[sid])||{};
  const sesName=sid=>{const x=ses(sid);return x.titolo||('Sessione '+(x.n||''))};

  const css=document.createElement('style');css.textContent=`
.rg{grid-column:1/-1;border-top:1px solid var(--line);padding-top:12px;display:flex;flex-direction:column;gap:10px}
.rgh{display:flex;align-items:baseline;gap:12px;flex-wrap:wrap}.rgh h3{margin:0;font:700 18px "Alegreya SC",Georgia,serif}
.rgs{font-size:13.5px;color:var(--muted)}
.rgc{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.rgclock{font-weight:700;font-size:19px;font-variant-numeric:tabular-nums}
.rglv{width:90px;height:6px;border-radius:4px;background:rgba(255,255,255,.08);overflow:hidden}.rglv i{display:block;height:100%;width:0;background:var(--good);transition:width .2s}
.rgmut{font-size:14px;color:var(--muted)}
.rgrec{color:#ef5b4c;animation:rgp 1.4s ease-in-out infinite}@keyframes rgp{50%{opacity:.3}}
@media (prefers-reduced-motion:reduce){.rgrec{animation:none}}
.bt.rgstop{border-color:#ef5b4c;color:#ffb4aa}
.rgsteps{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.rgsteps li{background:#0f1318;border:1px solid rgba(255,255,255,.09);border-radius:9px;padding:10px 12px;display:flex;flex-direction:column;gap:6px}
.rgsteps li b{font-size:14.5px}.rgsteps li span{font-size:13.5px;color:var(--muted);line-height:1.35}.rgsteps li.ok b::after{content:' ✓';color:var(--good)}
.rgsteps .bt,.rgx .bt,.rgdr .bt{align-self:flex-start;font-size:14px;padding:7px 12px}
@media(max-width:900px){.rgsteps{grid-template-columns:minmax(0,1fr)}}
.rgx{display:flex;gap:8px;flex-wrap:wrap}.rgx .bt.armed{border-color:var(--danger);color:var(--danger)}
.rgmsg{margin:0;font-size:14px;color:var(--muted)}.rgmsg.err{color:var(--danger)}
.rgt{max-height:540px;overflow:auto;border:1px solid rgba(255,255,255,.09);border-radius:9px;background:#0e1217}
.rgt[hidden]{display:none}
.rl{display:grid;grid-template-columns:92px 42px minmax(0,1fr) 28px;gap:8px;align-items:start;padding:7px 10px;border-top:1px solid rgba(255,255,255,.05)}
.rl:first-child{border-top:0}
.rwho{font:inherit;font-size:13.5px;font-weight:700;color:var(--c);background:none;border:1px solid transparent;border-radius:6px;padding:1px 6px;cursor:pointer;text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rwho:hover,.rwho:focus-visible{border-color:var(--c);outline:none}.rwho.low{opacity:.62;font-style:italic}.rwho.man::after{content:' ✓';font-weight:400;font-size:11px}
.rtm{font-size:12.5px;color:var(--muted);padding-top:2px}
.rl p{margin:0;font-size:15px;line-height:1.45}
.rply{background:none;border:0;color:var(--muted);cursor:pointer;font-size:12px;padding:3px;border-radius:5px}.rply:hover{color:var(--ink);background:#1a2029}
#rgmenu{position:absolute;z-index:90;background:#161b22;border:1px solid rgba(255,255,255,.16);border-radius:9px;padding:5px;display:flex;flex-direction:column;min-width:160px;box-shadow:0 8px 24px rgba(0,0,0,.5)}
#rgmenu button{font:inherit;font-size:14.5px;text-align:left;background:none;border:0;color:var(--c,var(--ink));padding:7px 10px;border-radius:6px;cursor:pointer}#rgmenu button:hover,#rgmenu button:focus-visible{background:#1f2630;outline:none}
.rgdr{border:1px solid rgba(227,199,122,.35);border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;gap:10px;background:#12151a}
.rgdr h4{margin:4px 0 0;font-size:15.5px}.rgdr h4 small{font-weight:400;color:var(--muted);margin-left:6px}
.rgdr input,.rgdr textarea,.rgdr select,#regset input{font:inherit;font-size:15.5px;color:var(--ink);background:#0e1217;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px 11px}
.rgdr textarea{min-height:240px;resize:vertical;line-height:1.55}
.rgdr input:focus,.rgdr textarea:focus,.rgdr select:focus,#regset input:focus{outline:none;border-color:#e3c77a}
.rga{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.rga .sv{font-size:13px;color:var(--muted)}
.rgv{display:flex;flex-direction:column;gap:2px}
.rgv label,.rgn{display:grid;grid-template-columns:22px minmax(0,1fr);gap:2px 8px;font-size:14.5px;align-items:start;padding:6px 0;border-top:1px solid rgba(255,255,255,.05)}
.rgv label:first-child,.rgn:first-child{border-top:0}
.rgv input{margin-top:3px}.rgv em,.rgn em{font-style:normal;font-size:12.5px;color:var(--muted)}.rgv em.pub{color:#e3c77a}
.rgn{grid-template-columns:minmax(0,1fr) auto}.rgn .rgnr{display:flex;gap:6px;align-items:center}.rgn select{font-size:14px;padding:6px 8px}
#regset{background:#12161b;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:14px 16px;margin:0 0 14px;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
#regset[hidden]{display:none}
@media(max-width:900px){#regset{grid-template-columns:minmax(0,1fr)}}
#regset h3{margin:0 0 6px;font:700 18px "Alegreya SC",Georgia,serif}
#regset p{margin:0 0 10px;font-size:14px;color:var(--muted);line-height:1.45}
#regset label{display:flex;flex-direction:column;gap:5px;font-size:14px;font-weight:700;margin-bottom:10px}
#regset label small{font-weight:400;color:var(--muted)}#regset label a{color:#e3c77a}
.rvr{display:grid;grid-template-columns:34px minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:7px 0;border-top:1px solid rgba(255,255,255,.06)}
.rvr:first-of-type{border-top:0}.rvr i{width:34px;height:34px;border-radius:50%;background:#1a2029 center 15%/cover;border:1.5px solid var(--c)}
.rvr b{color:var(--c);font-size:15px}.rvr small{display:block;font-size:12.5px;color:var(--muted)}.rvr .bt{font-size:13.5px;padding:6px 10px}
.rvr .bt.live{border-color:#ef5b4c;color:#ffb4aa}
#regbtn.on::before{content:'● ';color:#ef5b4c}
#regbar{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:10px;background:#161b22;border:1px solid rgba(239,91,76,.5);border-radius:30px;padding:6px 8px 6px 14px;box-shadow:0 8px 24px rgba(0,0,0,.5);font-size:14px}
#regbar[hidden]{display:none}#regbar .bt{padding:6px 12px;font-size:14px;border-radius:20px}#regbar .rgclock{font-size:16px}`;
  document.head.appendChild(css);

  /* ---------------- dati ---------------- */
  function listen(){unsub.forEach(f=>f());unsub=[];Object.values(pzUn).forEach(f=>f());pzUn={};PZS={};KEYS={};VOCI={};REG={};
    if(getKey()){
      unsub.push(F.onSnapshot(Q('meta','reg'),d=>{KEYS=(d.exists()&&d.data())||{};paintAll();if(KEYS.groq||KEYS.gemini)pump()},()=>{}));
      unsub.push(F.onSnapshot(QC('voci'),q=>{VOCI={};q.docs.forEach(d=>{VOCI[d.id]=d.data()});paintAll()},()=>{}));
      unsub.push(F.onSnapshot(QC('reg'),q=>{REG={};q.docs.forEach(d=>{REG[d.id]=d.data()});paintAll()},()=>{}));
      pump()}
    paintAll()}
  function watch(sid){if(pzUn[sid]||!getKey())return;pzUn[sid]=F.onSnapshot(QC('reg',sid,'pz'),q=>{const o={};q.docs.forEach(d=>{o[d.id]=d.data()});PZS[sid]=o;ui(sid).ver++;paintSes(sid)},()=>{})}
  const pzs=sid=>Object.values(PZS[sid]||{}).filter(p=>p&&p.n!=null).sort((a,b)=>a.n-b.n);
  async function refreshLoc(){try{const all=await idb.all(),o={};all.filter(r=>r.tb===table).forEach(r=>{(o[r.sid]=o[r.sid]||[]).push({n:r.n,up:!!r.up,tx:!!r.tx,dur:r.dur||0,done:!!r.done})});LOC=o}catch(e){}paintAll()}
  function stats(sid){const P=pzs(sid),L=LOC[sid]||[],ns=new Set(P.map(p=>p.n));L.forEach(r=>ns.add(r.n));
    let seg=0,rec=0,man=0;P.forEach(p=>(p.seg||[]).forEach(s=>{seg++;if(typeof s.p==='string')rec++;if(s.m)man++}));
    const ms=P.reduce((a,p)=>a+(p.dur||0),0)+L.filter(r=>r.done&&!P.some(p=>p.n===r.n)).reduce((a,r)=>a+r.dur,0);
    return {P,tot:ns.size,au:P.filter(p=>p.au).length,ok:P.filter(p=>p.st==='ok').length,err:P.filter(p=>p.st==='err'),run:P.filter(p=>p.st==='tx'&&Date.now()-(p.txAt||0)<180000).length,
      pend:L.filter(r=>r.done&&!r.up).length,seg,rec,man,ms,audio:P.some(p=>p.au&&p.np)||L.length>0}}
  async function audioOf(sid,p){const r=await idb.get(sid+'/'+p.n).catch(()=>null);if(r&&r.parts&&r.parts.length)return new Blob(r.parts,{type:r.mime});
    if(!p.au||!p.np)return null;const parts=[];for(let i=0;i<p.np;i++){const d=await F.getDoc(AU(sid,p.n,i));const o=d.exists()?d.data():null;if(!o||!o.d)return null;parts.push(b64u8(o.d))}
    return new Blob(parts,{type:p.mime||'audio/webm'})}
  function vocab(){const n=new Set();PG.forEach(p=>{n.add(p.name);if(p.short)n.add(p.short)});(window.__cxAll?window.__cxAll():[]).forEach(e=>{if(e.t)n.add(e.t)});
    let s='Sessione di gioco di ruolo a Dorea.';for(const x of n){const y=String(x).trim();if(!y)continue;if((s+' '+y).length>600)break;s+=' '+y+','}return s.replace(/,$/,'.')}

  /* ---------------- registrazione ---------------- */
  async function startRec(sid){if(R.on||!getKey())return;const u=ui(sid);u.err='';
    let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true,channelCount:1}})}
    catch(e){u.err='Il browser non dà il microfono: controlla il permesso del sito e riprova.';paintSes(sid);return}
    Object.assign(R,{on:true,sid,stream,base:stats(sid).ms,acc:0});
    const ns=pzs(sid).map(p=>p.n).concat((LOC[sid]||[]).map(r=>r.n));R.n=ns.length?Math.max(...ns)+1:0;
    try{const ac=new (window.AudioContext||window.webkitAudioContext)(),an=ac.createAnalyser();an.fftSize=1024;ac.createMediaStreamSource(stream).connect(an);R.ac=ac;R.an=an}catch(e){}
    chunk();
    R.timers=[setInterval(()=>{if(R.on&&Date.now()-R.t0>=CHUNK())chunk()},1000),setInterval(tick,250),setInterval(()=>beat(true),120000)];
    beat(true);addEventListener('beforeunload',warn);paintAll()}
  function chunk(){const old=R.rec,mt=pickMime();let r;
    try{r=new MediaRecorder(R.stream,mt?{mimeType:mt,audioBitsPerSecond:24000}:{audioBitsPerSecond:24000})}catch(e){r=new MediaRecorder(R.stream)}
    const n=R.n++,t0=Date.now(),sid=R.sid,rec={k:sid+'/'+n,tb:table,sid,n,t0,mime:(r.mimeType||mt||'audio/webm').split(';')[0],parts:[],done:false,up:false,tx:false};
    idb.put(rec).catch(()=>{});
    r.ondataavailable=e=>{if(e.data&&e.data.size){rec.parts.push(e.data);rec.last=Date.now();idb.put(rec).catch(()=>{})}};
    r.onstop=()=>{rec.done=true;rec.dur=Date.now()-t0;R.acc+=rec.dur*(R.sid===sid?1:0);idb.put(rec).then(refreshLoc).then(pump).catch(()=>{});if(r.__after)r.__after()};
    r.start(SLICE);R.rec=r;R.t0=t0;if(old&&old.state!=='inactive')old.stop();refreshLoc()}
  function stopRec(){if(!R.on)return;const r=R.rec,st=R.stream,ac=R.ac,sid=R.sid;R.timers.forEach(clearInterval);R.timers=[];R.on=false;R.rec=null;
    const end=()=>{st.getTracks().forEach(t=>t.stop());try{ac&&ac.close()}catch(e){}};
    if(r&&r.state!=='inactive'){r.__after=end;r.stop()}else end();
    removeEventListener('beforeunload',warn);beat(false,sid);paintAll()}
  function warn(e){if(R.on){e.preventDefault();e.returnValue=''}}
  function beat(on,sid){sid=sid||R.sid;if(!getKey()||!sid)return;const at=Date.now();
    F.setDoc(Q('reg',sid),{on,dev,at},{merge:true}).catch(()=>{});
    F.setDoc(F.doc(db,'tavoli',table,'stato','reg'),{on,at}).catch(()=>{})}
  function tick(){if(!R.on)return;const t=clock(R.base+R.acc+Date.now()-R.t0);document.querySelectorAll('.rgclock').forEach(el=>{el.textContent=t});
    if(R.an){const d=new Float32Array(R.an.fftSize);R.an.getFloatTimeDomainData(d);let s=0;for(let i=0;i<d.length;i++)s+=d[i]*d[i];const v=Math.min(100,Math.sqrt(s/d.length)*400);
      document.querySelectorAll('.rglv i').forEach(el=>{el.style.width=v+'%'})}}

  /* ---------------- invio e trascrizione ---------------- */
  async function upload(r){const u8=new Uint8Array(await new Blob(r.parts,{type:r.mime}).arrayBuffer()),np=Math.max(1,Math.ceil(u8.length/PART));
    for(let i=0;i<np;i++)await F.setDoc(AU(r.sid,r.n,i),{d:u8b64(u8.subarray(i*PART,(i+1)*PART))});
    await F.setDoc(PZ(r.sid,r.n),{n:r.n,t0:r.t0,dur:r.dur||0,mime:r.mime,np,size:u8.length,au:true,at:Date.now()},{merge:true})}
  async function transcribe(sid,n,blob){const ref=PZ(sid,n);let seg=null,eng='',cors=false;
    await F.setDoc(ref,{n,st:'tx',txBy:dev,txAt:Date.now()},{merge:true});
    try{
      if(KEYS.groq&&!noGroq){try{seg=await groqTx(KEYS.groq,blob,vocab());eng='groq'}catch(e){if(e instanceof TypeError&&KEYS.gemini)cors=true;else throw e}}
      if(!seg){if(!KEYS.gemini)throw new Error(KEYS.groq?'Groq non risponde: aggiungi anche la chiave di Gemini':'Mancano le chiavi: aprile da «Registrazione» in alto');seg=await gemTx(KEYS.gemini,blob,vocab());eng='gemini';
        if(cors){noGroq=true;LS.s('eco-reg-nogroq',String(Date.now()+7*864e5))}}
      await F.setDoc(ref,{n,st:'ok',seg,eng,txAt:Date.now(),err:''},{merge:true})}
    catch(e){await F.setDoc(ref,{n,st:e.wait||e instanceof TypeError?'au':'err',err:String(e.message||e).slice(0,200)},{merge:true}).catch(()=>{});throw e}}
  const ksig=()=>(KEYS.groq||'')+'|'+(KEYS.gemini||'');
  let pumping=false,again=false;
  async function pump(){if(pumping){again=true;return}pumping=true;
    try{do{again=false;if(!getKey())break;
      const recs=(await idb.all()).filter(r=>r.tb===table&&r.done).sort((a,b)=>a.t0-b.t0);
      for(const r of recs){if(r.up)continue;try{await upload(r);r.up=true;await idb.put(r)}catch(e){await sleep(15000);again=true;break}}
      if(!(KEYS.groq||KEYS.gemini))break;
      for(const r of recs){if(!r.up||r.tx||(r.txErr&&r.txK===ksig()))continue;const p=(PZS[r.sid]||{})[pid(r.n)];if(p&&p.st==='ok'){r.tx=true;await idb.put(r);continue}
        try{await transcribe(r.sid,r.n,new Blob(r.parts,{type:r.mime}));r.tx=true;await idb.put(r)}
        catch(e){const u=ui(r.sid);if(e.wait){u.msg='Groq chiede una pausa: riprendo alle '+hm(Date.now()+e.wait)+'.';paintSes(r.sid);await sleep(e.wait);u.msg='';again=true;break}
          if(e instanceof TypeError){await sleep(20000);again=true;break}r.txErr=String(e.message||e);r.txK=ksig();await idb.put(r)}}
      await refreshLoc()}while(again)}
    finally{pumping=false}}
  // al riavvio: chiude i pezzi rimasti a metà e rimanda quelli non inviati
  (async()=>{try{const all=await idb.all();for(const r of all){if(r.tb!==table||r.done)continue;if(R.on&&R.rec&&r.k===R.sid+'/'+(R.n-1))continue;r.done=true;r.dur=(r.last||r.t0)-r.t0;await idb.put(r)}
    // i pezzi già inviati da più di due settimane non servono più sul dispositivo
    for(const r of all)if(r.tb===table&&r.up&&r.tx&&Date.now()-r.t0>14*864e5)await idb.del(r.k)}catch(e){}refreshLoc();pump()})();
  async function txMissing(sid){const u=ui(sid);if(u.busy)return;u.busy='tx';u.err='';paintSes(sid);
    const todo=pzs(sid).filter(p=>p.st!=='ok'&&!(p.st==='tx'&&p.txBy!==dev&&Date.now()-(p.txAt||0)<180000));let k=0;
    try{for(let j=0;j<todo.length;j++){const p=todo[j];u.prog='Trascrivo il pezzo '+(j+1)+' di '+todo.length+'…';paintSes(sid);
        const blob=await audioOf(sid,p);if(!blob)continue;
        try{await transcribe(sid,p.n,blob);k++}catch(e){if(e.wait){u.prog='Groq chiede una pausa: riprendo alle '+hm(Date.now()+e.wait)+'.';paintSes(sid);await sleep(e.wait);j--;continue}throw e}}
      u.msg=k?'Trascritti '+k+' pezzi.':'Niente da trascrivere.'}
    catch(e){u.err=String(e.message||e)}
    u.busy='';u.prog='';paintSes(sid)}

  /* ---------------- voci ---------------- */
  let sampling=null;
  async function sample(who){if(sampling||!getKey())return;let st=R.on?R.stream:null,own=false;
    try{if(!st){st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true,channelCount:1}});own=true}}
    catch(e){setMsg('Il browser non dà il microfono: controlla il permesso del sito.');return}
    const mt=pickMime(),r=mt?new MediaRecorder(st,{mimeType:mt,audioBitsPerSecond:32000}):new MediaRecorder(st),parts=[];sampling={who,end:Date.now()+SAMPLE()};paintSet();
    const done=new Promise(res=>{r.onstop=res});r.ondataavailable=e=>{if(e.data&&e.data.size)parts.push(e.data)};r.start();
    const iv=setInterval(()=>{const b=document.querySelector('.rvr [data-vrec="'+who+'"]');if(b&&sampling)b.textContent='Parla… '+Math.max(0,Math.ceil((sampling.end-Date.now())/1000))},250);
    await sleep(SAMPLE());r.stop();await done;clearInterval(iv);if(own)st.getTracks().forEach(t=>t.stop());
    const blob=new Blob(parts,{type:(r.mimeType||mt||'audio/webm').split(';')[0]});sampling=null;paintSet();
    try{await F.setDoc(Q('voci',who),{d:u8b64(new Uint8Array(await blob.arrayBuffer())),mime:blob.type,dur:SAMPLE(),at:Date.now()});setMsg('')}catch(e){setMsg('Voce non salvata: riprova.')}}
  let msgSet='';const setMsg=t=>{msgSet=t;paintSet()};
  let AC=null;const actx=()=>AC||(AC=new (window.AudioContext||window.webkitAudioContext)());
  async function playBlob(blob,s,e){const ac=actx();if(ac.state==='suspended')await ac.resume();
    const buf=blob.__buf||(blob.__buf=await ac.decodeAudioData(await blob.arrayBuffer()));
    if(playBlob.cur)try{playBlob.cur.stop()}catch(x){}const src=ac.createBufferSource();src.buffer=buf;src.connect(ac.destination);
    src.start(0,Math.max(0,s||0),e!=null?Math.max(.2,e-(s||0)):undefined);playBlob.cur=src}
  async function playSeg(sid,n,s,e){const p=(PZS[sid]||{})[pid(n)];if(!p)return;let b=DEC.get(sid+':'+n);
    if(!b){b=await audioOf(sid,p);if(!b){ui(sid).err='L’audio di questo pezzo non c’è più.';paintSes(sid);return}DEC.set(sid+':'+n,b);if(DEC.size>4)DEC.delete(DEC.keys().next().value)}
    await playBlob(b,Math.max(0,s-.3),e+.3)}

  // riconoscere chi parla: ogni frase si confronta con le voci registrate e con le frasi già corrette a mano
  async function recognize(sid){const u=ui(sid);if(u.busy)return;
    const vo=WHO.filter(w=>VOCI[w.id]&&VOCI[w.id].d);if(vo.length<2){u.err='Registra prima almeno due voci del tavolo (pulsante «Registrazione» in alto).';paintSes(sid);return}
    u.busy='voci';u.err='';u.msg='';u.stop=false;u.prog='Preparo il modello delle voci…';paintSes(sid);
    try{const W=await sv(p=>{u.prog='Scarico il modello delle voci, una volta sola: '+Math.round(p||0)+'%';paintSes(sid)});
      u.prog='Ascolto le voci del tavolo…';paintSes(sid);
      const C={};for(const w of vo){const a=await pcm16k(new Blob([b64u8(VOCI[w.id].d)],{type:VOCI[w.id].mime||'audio/webm'})),L=[];
        for(let s=0;s<a.length;s+=24000){const c=a.subarray(s,Math.min(a.length,s+48000));if(c.length<19200&&L.length)break;if(c.length<8000)break;L.push(await W.emb(c))}if(L.length)C[w.id]=L}
      const P=pzs(sid).filter(p=>p.st==='ok'&&(p.seg||[]).length),tot=P.reduce((a,p)=>a+p.seg.length,0),t0=Date.now();let k=0,done=0,miss=0;
      for(const p of P){if(u.stop)break;const need=p.seg.map((s,i)=>i).filter(i=>!EMB.has(sid+':'+p.n+':'+i)&&p.seg[i].e-p.seg[i].s>=.8);
        if(need.length){const blob=await audioOf(sid,p);if(!blob){miss++;k+=p.seg.length;continue}const a=await pcm16k(blob);
          for(const i of need){if(u.stop)break;const s=p.seg[i],mid=(s.s+s.e)/2,a0=Math.max(s.s,mid-2),a1=Math.min(s.e,a0+4),c=a.subarray(Math.floor(a0*16000),Math.floor(a1*16000));
            if(c.length>=12000)EMB.set(sid+':'+p.n+':'+i,await W.emb(c));done++;
            if(done%4===0){const left=(Date.now()-t0)/done*(tot-k-done);u.prog='Riconosco le voci: '+(k+done)+' frasi su '+tot+(done>8?' · ancora circa '+Math.max(1,Math.round(left/60000))+' min':'');paintSes(sid)}}}
        k+=p.seg.length-need.length}
      if(u.stop){u.msg='Fermato: le frasi già ascoltate restano, riparti quando vuoi.';return}
      P.forEach(p=>p.seg.forEach((s,i)=>{const v=EMB.get(sid+':'+p.n+':'+i);if(s.m&&s.p&&v&&C[s.p])C[s.p].push(v)}));
      const cen={};Object.keys(C).forEach(id=>{cen[id]=mean(C[id])});const ids=Object.keys(cen);let ch=0;
      for(const p of P){const seg=p.seg.map((s,i)=>{if(s.m)return s;const v=EMB.get(sid+':'+p.n+':'+i);const o={s:s.s,e:s.e,x:s.x};
          if(!v){if(typeof s.p==='string'&&s.p)return s;o.p='';o.c=0;return o}const sc=ids.map(id=>[id,dot(v,cen[id])]).sort((a,b)=>b[1]-a[1]);o.p=sc[0][0];o.c=+((sc[0][1]-(sc[1]?sc[1][1]:0))).toFixed(3);return o});
        // le frasi troppo corte prendono la voce della vicina
        seg.forEach((s,i)=>{if(s.m||s.p)return;const a=seg[i-1],b=seg[i+1];if(a&&a.p&&s.s-a.e<1.5){s.p=a.p;s.c=0}else if(b&&b.p&&b.s-s.e<1.5){s.p=b.p;s.c=0}});
        if(JSON.stringify(seg)!==JSON.stringify(p.seg)){ch++;p.seg=seg;await F.setDoc(PZ(sid,p.n),{seg},{merge:true})}}
      u.msg='Voci riconosciute'+(miss?' (senza audio per '+miss+' pezzi)':'')+'. Controlla le frasi in corsivo: sono le più incerte.'}
    catch(e){u.err='Il riconoscimento delle voci non è riuscito: '+String(e.message||e)}
    finally{u.busy='';u.prog='';ui(sid).ver++;paintSes(sid)}}

  /* ---------------- trascrizione leggibile ---------------- */
  function groups(sid){const G=[];
    pzs(sid).forEach(p=>(p.seg||[]).forEach((s,i)=>{const t=p.t0+s.s*1000,who=typeof s.p==='string'?s.p:null,last=G[G.length-1];
      if(last&&last.n===p.n&&last.p===who&&s.s-last.e<6){last.e=s.e;last.x+=' '+s.x;last.i1=i;if(s.m)last.m=1;if(s.c!=null)last.c=Math.min(last.c,s.c)}
      else G.push({n:p.n,i0:i,i1:i,t,s:s.s,e:s.e,x:s.x,p:who,m:s.m?1:0,c:s.c!=null?s.c:1})}));return G}
  const label=p=>p===null?'':p===''?'?':(whoOf(p)||{n:'?'}).n;
  function text(sid){return groups(sid).map(g=>'['+hm(g.t)+'] '+(g.p===null?'':(label(g.p)||'?')+': ')+g.x).join('\n')}
  function trHTML(sid){const G=groups(sid);if(!G.length)return '<p class="rgmut" style="padding:12px">La trascrizione compare qui man mano che i pezzi vengono trascritti.</p>';
    return G.map(g=>{const w=whoOf(g.p),low=!g.m&&g.p&&g.c<.04;
      return '<div class="rl"><button type="button" class="rwho'+(low?' low':'')+(g.m?' man':'')+'" data-rwho="'+g.n+':'+g.i0+':'+g.i1+'" style="--c:'+(w?w.c:'#8d97a3')+'" title="Chi parla? Tocca per correggere">'+esc(g.p===null?'Chi parla?':label(g.p))+'</button><span class="rtm">'+hm(g.t)+'</span><p>'+esc(g.x)+'</p><button type="button" class="rply" data-rply="'+g.n+':'+g.s+':'+g.e+'" aria-label="Ascolta questo pezzo" title="Ascolta">▶</button></div>'}).join('')}
  function menu(btn){closeMenu();const [n,i0,i1]=btn.dataset.rwho.split(':').map(Number),sid=btn.closest('.rg').dataset.sid,m=document.createElement('div');m.id='rgmenu';m.setAttribute('role','menu');
    m.innerHTML=WHO.map(w=>'<button type="button" role="menuitem" data-rset="'+w.id+'" style="--c:'+w.c+'">'+esc(w.n)+'</button>').join('')+'<button type="button" role="menuitem" data-rset="" style="--c:#8d97a3">Non si capisce</button>';
    const r=btn.getBoundingClientRect();m.style.left=(r.left+scrollX)+'px';m.style.top=(r.bottom+scrollY+4)+'px';document.body.appendChild(m);m.__t={sid,n,i0,i1};const f=m.querySelector('button');if(f)f.focus()}
  function closeMenu(){const m=$('#rgmenu');if(m)m.remove()}
  async function setWho(t,who){const p=(PZS[t.sid]||{})[pid(t.n)];if(!p)return;const seg=(p.seg||[]).map((s,i)=>i>=t.i0&&i<=t.i1?Object.assign({},s,{p:who,c:1,m:1}):s);p.seg=seg;ui(t.sid).ver++;paintSes(t.sid);
    try{await F.setDoc(PZ(t.sid,t.n),{seg},{merge:true})}catch(e){}}

  /* ---------------- riassunto ---------------- */
  function context(sid){const pg=PG.map(p=>'- '+(p.short||p.name)+(p.name&&p.name!==p.short?' ('+p.name+')':'')).join('\n');
    const cx=(window.__cxAll?window.__cxAll():[]).filter(e=>e.t).map(e=>'- '+e.t+(e.al&&e.al.length?' (anche: '+e.al.join(', ')+')':'')).join('\n');
    const me=ses(sid),prev=Object.values(SES||{}).filter(x=>x.id!==sid&&(x.n||0)<(me.n||0)&&(x.riassunto||'').trim()).sort((a,b)=>(b.n||0)-(a.n||0))[0];
    return 'Sei il cronista di una campagna di Dungeons & Dragons ambientata a Dorea, nel mondo di Eco. Ti do la trascrizione automatica di una sessione giocata dal vivo attorno a un tavolo.\n\n'+
      'Come leggere la trascrizione:\n- Ogni riga è «[ora] Chi parla: testo». «Master» è il master: descrive il mondo e dà voce a tutti i personaggi non giocanti. Gli altri nomi sono i giocatori, che parlano per il loro personaggio. «?» è una voce non riconosciuta.\n- Trascrizione e riconoscimento delle voci possono sbagliare: parole storpiate, frasi attribuite alla persona sbagliata, pezzi mancanti. Usa il contesto.\n- Ci sono chiacchiere fuori dal gioco, regole, tiri di dado e pause: ignorali.\n\n'+
      'I personaggi giocanti:\n'+pg+'\n\n'+(cx?'Le voci del Codex della campagna, con la grafia giusta:\n'+cx+'\n\n':'')+
      (prev?'Il riassunto della sessione precedente, solo per contesto:\n'+prev.riassunto.trim()+'\n\n':'')}
  const TASK='Cosa devi scrivere, in italiano:\n1. Un titolo breve ed evocativo per la sessione, al massimo sei parole.\n2. Il riassunto: la cronaca della sessione per i giocatori. Al passato, in terza persona, con i personaggi chiamati per nome; tono narrativo ma sobrio; paragrafi separati da una riga vuota; da 250 a 600 parole secondo quanto è successo. Racconta solo quello che i personaggi hanno vissuto o scoperto: niente regole, numeri, tiri di dado, battute fuori dal gioco. Non inventare: se un passaggio è confuso, restalo sul vago. Non svelare quello che i personaggi non possono sapere.\n3. Gli appunti per le voci del Codex: per ogni voce dell’elenco che ha avuto un ruolo nella sessione, una o due frasi su cosa è successo o cosa si è scoperto. Usa il titolo esatto della voce.\n4. I nomi nuovi: i nomi propri importanti (persone, luoghi, gruppi, creature, oggetti) che compaiono nella sessione e non sono né nel Codex né personaggi giocanti. Correggi la grafia se la trascrizione la storpia. Al massimo dieci, ognuno con categoria (una tra luoghi, attivita, personaggi, mostri, fazioni, fede, magia, storia, oggetti, altro) e una frase su cosa si sa.\n\n';
  const JSONF='Rispondi solo con un oggetto JSON: {"titolo":"...","riassunto":"...","voci":[{"voce":"...","appunto":"..."}],"nuovi":[{"nome":"...","categoria":"...","descrizione":"..."}]}\n\n';
  const CHATF='Scrivi prima il titolo, poi il riassunto, poi «Appunti per il Codex» (voce: appunto) e infine «Nomi nuovi» (nome · categoria · descrizione).\n\n';
  async function summarize(sid){const u=ui(sid);if(u.busy)return;if(!KEYS.gemini){u.err='Serve la chiave di Gemini: aprila da «Registrazione» in alto.';paintSes(sid);return}
    const tr=text(sid);if(!tr.trim()){u.err='Non c’è ancora una trascrizione da riassumere.';paintSes(sid);return}
    u.busy='sum';u.err='';u.msg='';u.prog='Gemini sta leggendo la sessione: può volerci un minuto…';paintSes(sid);
    try{const {t,m}=await gemini(KEYS.gemini,M_SUM,[{text:context(sid)+TASK+JSONF+'La trascrizione:\n'+tr}],true);const o=pj(t);
      if(!o||!o.riassunto)throw new Error('la risposta non si legge, riprova');
      const bozza={titolo:String(o.titolo||'').trim(),riassunto:String(o.riassunto).trim(),
        voci:(Array.isArray(o.voci)?o.voci:[]).filter(v=>v&&v.voce&&v.appunto).slice(0,30).map(v=>({voce:String(v.voce).trim(),appunto:String(v.appunto).trim(),ok:false})),
        nuovi:(Array.isArray(o.nuovi)?o.nuovi:[]).filter(v=>v&&v.nome).slice(0,12).map(v=>({nome:String(v.nome).trim(),c:CATS.includes(v.categoria)?v.categoria:'altro',x:String(v.descrizione||'').trim(),ok:false})),m,at:Date.now()};
      REG[sid]=Object.assign({},REG[sid],{bozza});dr[sid]=0;await F.setDoc(Q('reg',sid),{bozza},{merge:true});u.msg='Bozza pronta: controllala qui sotto.'}
    catch(e){u.err='Il riassunto non è riuscito: '+String(e.message||e)}
    finally{u.busy='';u.prog='';paintSes(sid)}}
  async function copyChat(sid){const u=ui(sid),txt=context(sid)+TASK+CHATF+'La trascrizione:\n'+text(sid);
    try{await navigator.clipboard.writeText(txt);u.msg='Copiato: incollalo in una chat di Claude, ChatGPT o Gemini.'}catch(e){download(sid,txt,'istruzioni e trascrizione');u.msg='Non riesco a copiare: ho scaricato un file da incollare in una chat.'}paintSes(sid)}
  function download(sid,txt,what){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain;charset=utf-8'}));a.download=sesName(sid)+' - '+what+'.txt';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
  async function dropAudio(sid){const u=ui(sid);u.busy='del';paintSes(sid);
    try{for(const p of pzs(sid)){for(let i=0;i<(p.np||0);i++)await F.deleteDoc(AU(sid,p.n,i)).catch(()=>{});if(p.au)await F.setDoc(PZ(sid,p.n),{au:false,np:0},{merge:true})}
      for(const r of await idb.all())if(r.sid===sid&&r.tb===table&&(r.up||!r.done)&&!(R.on&&R.sid===sid))await idb.del(r.k);
      [...DEC.keys()].forEach(k=>{if(k.startsWith(sid+':'))DEC.delete(k)});u.msg='Audio cancellato: la trascrizione resta.'}
    catch(e){u.err='Non sono riuscito a cancellare tutto l’audio: riprova.'}
    u.busy='';await refreshLoc();paintSes(sid)}
  async function drop(sid){if(!getKey())return;if(R.on&&R.sid===sid)stopRec();const P=pzs(sid);
    for(const p of P){for(let i=0;i<(p.np||0);i++)F.deleteDoc(AU(sid,p.n,i)).catch(()=>{});F.deleteDoc(PZ(sid,p.n)).catch(()=>{})}F.deleteDoc(Q('reg',sid)).catch(()=>{});
    for(const r of await idb.all().catch(()=>[]))if(r.sid===sid&&r.tb===table)await idb.del(r.k).catch(()=>{});refreshLoc()}

  /* ---------------- disegno ---------------- */
  const put=(el,h)=>{if(el&&el.__h!==h){el.__h=h;el.innerHTML=h}};
  const dr={},drT={};
  function paintAll(){document.querySelectorAll('.rg[data-sid]').forEach(b=>paintSes(b.dataset.sid));paintSet();paintBar()}
  function fill(a,sid){const sb=a.querySelector('.sb');if(!sb)return;let box=sb.querySelector('.rg');
    if(!getKey()){if(box)box.remove();return}
    if(!box){box=document.createElement('div');box.className='rg';box.dataset.sid=sid;
      box.innerHTML='<div class="rgh"><h3>Registrazione</h3><span class="rgs"></span></div><div class="rgc"></div><div class="rgp"></div><p class="rgmsg" hidden></p><div class="rgd"></div><div class="rgt" hidden></div>';sb.appendChild(box)}
    if(sb.lastElementChild!==box)sb.appendChild(box);
    if(a.classList.contains('closed')&&!(R.on&&R.sid===sid))return;watch(sid);paintSes(sid)}
  function paintSes(sid){const box=document.querySelector('.rg[data-sid="'+CSS.escape(sid)+'"]');if(!box)return;const u=ui(sid),st=stats(sid),me=R.on&&R.sid===sid,rg=REG[sid]||{};
    const other=!me&&rg.on&&rg.dev!==dev&&Date.now()-(rg.at||0)<6*60e3,nv=WHO.filter(w=>VOCI[w.id]&&VOCI[w.id].d).length;
    put(box.querySelector('.rgs'),st.tot?durS(st.ms+(me?Date.now()-R.t0:0))+' registrati · '+st.tot+(st.tot===1?' pezzo':' pezzi'):'');
    put(box.querySelector('.rgc'),me?'<button type="button" class="bt rgstop" data-rg="stop">■ Ferma</button><span class="rgclock">'+clock(R.base+R.acc+Date.now()-R.t0)+'</span><span class="rglv" title="Volume del microfono"><i></i></span><span class="rgmut">Lascia questa pagina aperta: lo schermo resta acceso.</span>'
      :R.on?'<span class="rgmut"><b class="rgrec">●</b> Stai registrando «'+esc(sesName(R.sid))+'».</span>'
      :other?'<span class="rgmut"><b class="rgrec">●</b> Si sta registrando da un altro dispositivo.</span>'
      :'<button type="button" class="bt gold" data-rg="rec">● '+(st.tot?'Riprendi la registrazione':'Registra la sessione')+'</button>'+(nv<2?'<span class="rgmut">Prima registrate le voci del tavolo: «Registrazione», in alto.</span>':'<span class="rgmut">I giocatori vedono un avviso finché si registra.</span>'));
    let pipe='';
    if(st.tot){const txOk=st.ok>=st.tot&&st.tot>0,vOk=st.seg>0&&st.rec>=st.seg,bz=rg.bozza;
      const txs=st.ok+' di '+st.tot+(st.tot===1?' pezzo trascritto':' pezzi trascritti')+(st.run?' · '+st.run+' in corso':'')+(st.pend?' · '+st.pend+' da inviare':'')+(st.err.length?' · '+st.err.length+' con errore':'');
      pipe='<ol class="rgsteps"><li class="'+(txOk?'ok':'')+'"><b>Trascrizione</b><span>'+txs+'</span>'+(!txOk&&!me&&st.P.some(p=>p.st!=='ok')?'<button type="button" class="bt" data-rg="tx"'+(u.busy?' disabled':'')+'>Trascrivi i mancanti</button>':'')+'</li>'+
        '<li class="'+(vOk?'ok':'')+'"><b>Voci</b><span>'+(st.seg?st.rec+' frasi su '+st.seg+' assegnate'+(st.man?' · '+st.man+' corrette a mano':''):'Dopo la trascrizione')+'</span>'+(st.seg?(u.busy==='voci'?'<button type="button" class="bt" data-rg="vstop">Ferma</button>':'<button type="button" class="bt" data-rg="voci"'+(u.busy||!st.audio?' disabled':'')+' title="'+(st.audio?'Meglio dal PC: il modello è pesante':'L’audio è stato cancellato')+'">'+(st.rec?'Riconosci di nuovo':'Riconosci le voci')+'</button>'):'')+'</li>'+
        '<li class="'+(bz?'ok':'')+'"><b>Riassunto</b><span>'+(bz?'Bozza del '+day(bz.at)+' '+hm(bz.at):'Gemini scrive una bozza da controllare')+'</span>'+(st.ok?'<button type="button" class="bt'+(bz?'':' gold')+'" data-rg="sum"'+(u.busy?' disabled':'')+'>'+(bz?'Riscrivi la bozza':'Scrivi il riassunto')+'</button>':'')+'</li></ol>'+
        '<div class="rgx"><button type="button" class="bt" data-rg="open">'+(u.open?'Chiudi la trascrizione':'Leggi la trascrizione')+'</button>'+(st.seg?'<button type="button" class="bt" data-rg="copy">Copia per una chat</button><button type="button" class="bt" data-rg="txt">Scarica il testo</button>':'')+(st.audio&&!me?'<button type="button" class="bt" data-rg="del">Cancella l’audio</button>':'')+'</div>'}
    put(box.querySelector('.rgp'),pipe);
    const m=box.querySelector('.rgmsg'),mt=u.err||u.prog||u.msg||(st.err.length&&!u.busy?'Errore: '+(st.err[0].err||'trascrizione non riuscita'):'');m.hidden=!mt;m.textContent=mt;m.classList.toggle('err',!!u.err||(!u.prog&&!u.msg&&!!st.err.length));
    paintDraft(box.querySelector('.rgd'),sid);
    const t=box.querySelector('.rgt');t.hidden=!u.open;if(u.open&&t.__v!==u.ver+':'+st.seg){t.__v=u.ver+':'+st.seg;put(t,trHTML(sid))}
    paintBar()}
  function paintDraft(el,sid){const bz=(REG[sid]||{}).bozza;if(!bz){put(el,'');return}
    const key=bz.at+':'+(bz.voci||[]).map(v=>v.ok?1:0).join('')+':'+(bz.nuovi||[]).map(v=>v.ok?1:0).join('')+':'+(window.__cxAll?window.__cxAll().length:0);
    if(el.__k!==key){el.__k=key;const all=window.__cxAll?window.__cxAll():[];
      const voci=(bz.voci||[]).map((v,i)=>{const id=window.__cxFind?window.__cxFind(v.voce):null,e=id&&all.find(x=>x.id===id);
        return '<label><input type="checkbox" data-bv="'+i+'"'+(v.ok?' checked disabled':id?' checked':' disabled')+'><span><b>'+esc(e?e.t:v.voce)+'</b> '+esc(v.appunto)+'<br>'+(v.ok?'<em>aggiunto al diario della voce</em>':!id?'<em>non è nel Codex</em>':e.st==='pub'?'<em class="pub">voce svelata: i giocatori lo leggeranno subito</em>':'<em>bozza: lo leggeranno quando la sveli</em>')+'</span></label>'}).join('');
      const nuovi=(bz.nuovi||[]).map((v,i)=>{const id=window.__cxFind?window.__cxFind(v.nome):null;
        return '<div class="rgn"><span><b>'+esc(v.nome)+'</b> '+esc(v.x)+'</span><span class="rgnr">'+(v.ok||id?'<em>'+(v.ok?'bozza creata':'già nel Codex')+'</em>':'<select data-bnc="'+i+'" aria-label="Categoria di '+esc(v.nome)+'">'+CATS.map(c=>'<option value="'+c+'"'+(c===v.c?' selected':'')+'>'+CATN[c]+'</option>').join('')+'</select><button type="button" class="bt" data-bn="'+i+'">Crea bozza</button>')+'</span></div>'}).join('');
      el.innerHTML='<div class="rgdr"><h4>Bozza del riassunto<small>scritta da Gemini: rileggila prima di usarla</small></h4>'+
        '<input class="rgti" aria-label="Titolo proposto" placeholder="Titolo"><textarea class="rgtx" aria-label="Testo della bozza"></textarea>'+
        '<div class="rga"><button type="button" class="bt gold" data-rg="use">Metti nel riassunto</button><button type="button" class="bt" data-rg="add">Aggiungi in fondo al riassunto</button><span class="sv"></span></div>'+
        (voci?'<h4>Appunti per il Codex<small>uno per voce, nel diario della sessione</small></h4><div class="rgv">'+voci+'</div><div class="rga"><button type="button" class="bt" data-rg="notes">Aggiungi gli appunti scelti</button></div>':'')+
        (nuovi?'<h4>Nomi nuovi<small>diventano bozze del Codex, solo per te</small></h4><div>'+nuovi+'</div>':'')+'</div>'}
    const ti=el.querySelector('.rgti'),tx=el.querySelector('.rgtx'),ae=document.activeElement;
    if(ti&&ae!==ti&&!dr[sid]&&ti.value!==(bz.titolo||''))ti.value=bz.titolo||'';
    if(tx&&ae!==tx&&!dr[sid]&&tx.value!==(bz.riassunto||'')){tx.value=bz.riassunto||'';tx.style.height='auto';tx.style.height=Math.max(240,tx.scrollHeight+2)+'px'}}
  function paintBar(){let b=$('#regbar');if(!b){b=document.createElement('div');b.id='regbar';b.hidden=true;document.body.appendChild(b)}
    b.hidden=!R.on;if(R.on)put(b,'<b class="rgrec">●</b><span>'+esc(sesName(R.sid))+'</span><span class="rgclock">'+clock(R.base+R.acc+Date.now()-R.t0)+'</span><button type="button" class="bt" data-rg="stop">Ferma</button>');
    const rb=$('#regbtn');if(rb)rb.classList.toggle('on',R.on)}
  // il pannello «Registrazione»: chiavi e voci del tavolo
  function head(){const sh=$('#ses .sh');if(!sh||$('#regbtn'))return;const b=document.createElement('button');b.className='bt';b.id='regbtn';b.type='button';b.textContent='Registrazione';sh.insertBefore(b,$('#nuova'));
    const p=document.createElement('div');p.id='regset';p.hidden=true;sh.after(p)}
  function paintSet(){head();const p=$('#regset'),b=$('#regbtn');if(!p)return;b.disabled=!getKey();b.title=getKey()?'':'Serve la parola del master';if(!getKey())p.hidden=true;if(p.hidden)return;
    if(!p.querySelector('.rgk')){p.innerHTML='<div class="rgk"><h3>Le chiavi dei servizi gratuiti</h3><p>Servono una volta sola. Restano nel quaderno del master: le leggono solo i dispositivi con la parola.</p>'+
        '<label>Groq<small>trascrive mentre giocate · <a href="https://console.groq.com/keys" target="_blank" rel="noopener">crea la chiave</a></small><input type="password" data-key="groq" autocomplete="off" spellcheck="false" placeholder="gsk_…"></label>'+
        '<label>Google Gemini<small>scrive il riassunto, e trascrive se Groq non risponde · <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">crea la chiave</a></small><input type="password" data-key="gemini" autocomplete="off" spellcheck="false" placeholder="AIza…"></label>'+
        '<div class="rga"><button type="button" class="bt gold" data-rg="keys">Salva le chiavi</button><span class="sv"></span></div></div>'+
        '<div><h3>Le voci del tavolo</h3><p>Con il telefono che userete al tavolo, messo dove starà durante il gioco, fate parlare ognuno per 10 secondi con la sua voce di sempre. Servono per capire chi dice cosa.</p><div class="rvs"></div><p class="rvm"></p></div>'}
    p.querySelectorAll('[data-key]').forEach(i=>{if(document.activeElement!==i&&!i.__d)i.value=KEYS[i.dataset.key]||''});
    put(p.querySelector('.rvs'),WHO.map(w=>{const v=VOCI[w.id],live=sampling&&sampling.who===w.id;
      return '<div class="rvr" style="--c:'+w.c+'"><i'+(w.th?' style="background-image:url('+w.th+')"':'')+'></i><span><b>'+esc(w.n)+'</b><small>'+(v&&v.d?'registrata il '+day(v.at):'manca')+'</small></span>'+
        '<button type="button" class="bt'+(live?' live':'')+'" data-vrec="'+w.id+'"'+(sampling&&!live?' disabled':'')+'>'+(live?'Parla…':v&&v.d?'Rifai':'Registra 10 s')+'</button><button type="button" class="bt ghost" data-vplay="'+w.id+'"'+(v&&v.d?'':' disabled')+' aria-label="Ascolta la voce di '+esc(w.n)+'">▶</button></div>'}).join(''));
    const m=p.querySelector('.rvm');m.textContent=msgSet;m.hidden=!msgSet}

  /* ---------------- azioni ---------------- */
  document.addEventListener('click',async e=>{const t=e.target;
    if(!t.closest('#rgmenu')&&!t.closest('.rwho'))closeMenu();
    if(t.id==='regbtn'){const p=$('#regset');p.hidden=!p.hidden;paintSet();return}
    const rs=t.closest('[data-rset]');if(rs){const m=$('#rgmenu'),tg=m&&m.__t;closeMenu();if(tg)setWho(tg,rs.dataset.rset);return}
    const rw=t.closest('.rwho');if(rw){$('#rgmenu')&&$('#rgmenu').__btn===rw?closeMenu():(menu(rw),$('#rgmenu').__btn=rw);return}
    const pl=t.closest('[data-rply]');if(pl){const [n,s,en]=pl.dataset.rply.split(':').map(Number);playSeg(pl.closest('.rg').dataset.sid,n,s,en).catch(()=>{});return}
    const vr=t.closest('[data-vrec]');if(vr){sample(vr.dataset.vrec);return}
    const vp=t.closest('[data-vplay]');if(vp){const v=VOCI[vp.dataset.vplay];if(v&&v.d)playBlob(new Blob([b64u8(v.d)],{type:v.mime})).catch(()=>{});return}
    const bn=t.closest('[data-bn]');if(bn){const sid=bn.closest('.rg').dataset.sid,i=+bn.dataset.bn,bz=REG[sid]&&REG[sid].bozza;if(!bz||!window.__cxDraft)return;const v=bz.nuovi[i],sel=bn.parentNode.querySelector('select');
      const id=window.__cxDraft({t:v.nome,c:sel?sel.value:v.c,x:v.x});if(id){v.ok=true;F.setDoc(Q('reg',sid),{bozza:{nuovi:bz.nuovi}},{merge:true}).catch(()=>{});paintSes(sid)}return}
    const b=t.closest('[data-rg]');if(!b)return;const a=b.dataset.rg,box=b.closest('.rg'),sid=box?box.dataset.sid:R.sid;
    if(a==='keys'){const p=$('#regset'),o={at:Date.now()};p.querySelectorAll('[data-key]').forEach(i=>{o[i.dataset.key]=i.value.trim();i.__d=0});const sv=p.querySelector('.rgk .sv');sv.textContent='…';
      F.setDoc(Q('meta','reg'),o,{merge:true}).then(()=>{sv.textContent='salvate'}).catch(()=>{sv.textContent='non salvate'});if(o.groq){noGroq=false;LS.s('eco-reg-nogroq','0')}return}
    if(a==='rec')return startRec(sid);
    if(a==='stop')return stopRec();
    if(a==='tx')return txMissing(sid);
    if(a==='voci')return recognize(sid);
    if(a==='vstop'){ui(sid).stop=true;return}
    if(a==='sum')return summarize(sid);
    if(a==='open'){const u=ui(sid);u.open=!u.open;paintSes(sid);return}
    if(a==='copy')return copyChat(sid);
    if(a==='txt')return download(sid,text(sid),'trascrizione');
    if(a==='del'){if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Conferma: l’audio non si recupera';setTimeout(()=>{b.classList.remove('armed');b.textContent='Cancella l’audio'},4000);return}return dropAudio(sid)}
    if(a==='use'||a==='add'){const art=box.closest('.ss'),rs2=art&&art.querySelector('.rs'),tx=box.querySelector('.rgtx'),ti=box.querySelector('.rgti');if(!rs2||!tx)return;
      if(a==='use'&&rs2.value.trim()&&!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Conferma: sostituisce il riassunto';setTimeout(()=>{b.classList.remove('armed');b.textContent='Metti nel riassunto'},4000);return}
      rs2.value=a==='add'&&rs2.value.trim()?rs2.value.replace(/\s+$/,'')+'\n\n'+tx.value.trim():tx.value.trim();
      const tt=art.querySelector('.tt'),x=ses(sid);if(tt&&ti&&ti.value.trim()&&(!tt.value.trim()||/^Sessione \d+$/.test(tt.value.trim())||tt.value.trim()===('Sessione '+(x.n||''))))tt.value=ti.value.trim();
      rs2.dispatchEvent(new Event('input',{bubbles:true}));const sv=box.querySelector('.rga .sv');if(sv)sv.textContent='messo nel riassunto';rs2.scrollIntoView({block:'center',behavior:'smooth'});return}
    if(a==='notes'){const bz=REG[sid]&&REG[sid].bozza;if(!bz||!window.__cxNote)return;let k=0;
      for(const c of box.querySelectorAll('[data-bv]:checked:not(:disabled)')){const v=bz.voci[+c.dataset.bv],id=window.__cxFind&&window.__cxFind(v.voce);if(!id)continue;
        try{await window.__cxNote(id,sid,v.appunto);v.ok=true;k++}catch(x){}}
      if(k)F.setDoc(Q('reg',sid),{bozza:{voci:bz.voci}},{merge:true}).catch(()=>{});ui(sid).msg=k===1?'Aggiunto un appunto al Codex.':k?'Aggiunti '+k+' appunti al Codex.':'Nessun appunto scelto.';paintSes(sid);return}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#rgmenu')){const b=$('#rgmenu').__btn;closeMenu();if(b)b.focus()}});
  document.addEventListener('input',e=>{const t=e.target;if(t.matches&&t.matches('#regset [data-key]')){t.__d=1;return}
    if(!t.closest||!t.closest('.rgdr'))return;const sid=t.closest('.rg').dataset.sid;
    if(t.matches('.rgtx')){t.style.height='auto';t.style.height=Math.max(240,t.scrollHeight+2)+'px'}
    if(t.matches('.rgtx,.rgti')){dr[sid]=1;clearTimeout(drT[sid]);drT[sid]=setTimeout(()=>{const box=t.closest('.rg'),bz=REG[sid]&&REG[sid].bozza;if(!bz)return;
      bz.riassunto=box.querySelector('.rgtx').value;bz.titolo=box.querySelector('.rgti').value;F.setDoc(Q('reg',sid),{bozza:{riassunto:bz.riassunto,titolo:bz.titolo}},{merge:true}).then(()=>{dr[sid]=0}).catch(()=>{})},800)}});
  document.addEventListener('change',e=>{const s=e.target.closest&&e.target.closest('[data-bnc]');if(!s)return;const sid=s.closest('.rg').dataset.sid,bz=REG[sid]&&REG[sid].bozza;if(bz&&bz.nuovi[+s.dataset.bnc])bz.nuovi[+s.dataset.bnc].c=s.value});
  addEventListener('online',()=>pump());

  onKey(listen);listen();head();
  window.__reg={fill,drop};
}
