// il Codex: quello che i personaggi sanno del mondo. Il master lo scrive e lo svela un pezzo alla volta;
// i nomi delle voci svelate diventano link nelle cronache, nei messaggi e nelle altre voci
export const CATS=[['luoghi','Luoghi'],['attivita','Attività'],['personaggi','Personaggi'],['mostri','Mostri e creature'],['fazioni','Fazioni'],['fede','Fede'],['magia','Magia'],['storia','Storia'],['oggetti','Oggetti'],['altro','Altro']];
export const CN={};CATS.forEach(c=>{CN[c[0]]=c[1]});
const IP={luoghi:'M5 21V10l2-1.5L9 10V6h6v4l2-1.5 2 1.5v11M3 21h18M10 21v-3.5a2 2 0 0 1 4 0V21',
  attivita:'M5 8h10v8.5a3.5 3.5 0 0 1-3.5 3.5h-3A3.5 3.5 0 0 1 5 16.5zM15 10h1.5a2.5 2.5 0 0 1 0 5H15M8 5.5c0-1 1-1 1-2.5M12 5.5c0-1 1-1 1-2.5',
  personaggi:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 21c.6-4 3.7-6.5 7.5-6.5s6.9 2.5 7.5 6.5',
  mostri:'M5 4c2.5 5 2.5 11-.5 16M11 3c2.5 6 2.5 12-.5 18M17 4c2.5 5 2.5 11-.5 16',
  fazioni:'M6 21V3.5M6 4.5h12l-2.5 4 2.5 4H6',
  fede:'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1',
  magia:'M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9zM19 3v4M17 5h4',
  storia:'M7 4h11a2 2 0 0 1 0 4h-1v10a2 2 0 0 1-2 2H6a2 2 0 0 1 0-4h1zM7 16V6a2 2 0 0 0-2-2M10 9h4M10 12.5h4',
  oggetti:'M7 4h10l3.5 5L12 20 3.5 9zM3.5 9h17M10 4l2 16M14 4l-2 16',
  altro:'M5.5 12h1M11.5 12h1M17.5 12h1',
  tutto:'M3 5.5c3-1.2 6-1.2 9 .5 3-1.7 6-1.7 9-.5V19c-3-1.2-6-1.2-9 .5-3-1.7-6-1.7-9-.5zM12 6v13.5'};
export const icon=c=>'<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(IP[c]||IP.altro)+'"/></svg>';
export const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const ART=/^(?:(?:il|lo|la|i|gli|le)\s+|l[’']\s*)/i;
export const norm=s=>String(s||'').toLowerCase().replace(/’/g,"'").replace(/\s+/g,' ').trim();
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);


// i nomi con cui una voce può comparire nel testo: titolo, altri nomi, e gli stessi senza articolo
export function names(e){const s=new Map();
  [e.t].concat(e.al||[]).forEach(n=>{n=String(n||'').trim();[n,n.replace(ART,'')].forEach(x=>{x=x.trim();if(x.length>=3&&!s.has(norm(x)))s.set(norm(x),x)})});
  return [...s.values()]}
// i nomi propri si riconoscono solo con la maiuscola (così «mio padre» non porta al Padre); quelli scritti minuscoli valgono in entrambi i modi
const pat=n=>{const b=n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').replace(/['’]/g,"['’]").replace(/\s+/g,'\\s+'),c=n[0];
  return c!==c.toUpperCase()?'['+c.toUpperCase()+c+']'+b.slice(1):b};
export function index(list){const map=new Map(),all=[];
  list.forEach(e=>{if(e&&e.t)names(e).forEach(n=>{const k=norm(n);if(!map.has(k)){map.set(k,e.id);all.push(n)}})});
  all.sort((a,b)=>b.length-a.length);
  let re=null;try{if(all.length)re=new RegExp('(^|[^\\p{L}\\p{N}])('+all.map(pat).join('|')+')(?![\\p{L}\\p{N}])','gu')}catch(x){re=null}
  return {re,map}}
export function link(txt,ix,skip,used){txt=String(txt==null?'':txt);if(!ix||!ix.re)return esc(txt);
  used=used||new Set();const out=[];let last=0,m;ix.re.lastIndex=0;
  while((m=ix.re.exec(txt))){const w=m[2],s=m.index+m[1].length,id=ix.map.get(norm(w));
    if(!id||id===skip||used.has(id))continue;used.add(id);
    out.push(esc(txt.slice(last,s)),'<a class="cxl" data-a="cx" data-v="'+esc(id)+'" role="link" tabindex="0">'+esc(w)+'</a>');last=s+w.length}
  out.push(esc(txt.slice(last)));return out.join('')}
// ---- formattazione rapida, la stessa per master e giocatori:
// **grassetto**  _corsivo_  *oro*  #rosso#  +verde+  ~azzurro~  [[Voce]]  [[Voce|testo da mostrare]]
const MK={'*':'o','#':'r','+':'v','~':'a','_':'i'};
const isW=c=>!!c&&/[\p{L}\p{N}]/u.test(c);
export function tokens(s){s=String(s==null?'':s);const out=[];let buf='',i=0;const flush=()=>{if(buf){out.push({k:'t',v:buf});buf=''}};
  while(i<s.length){const c=s[i],eol=(x=>x<0?s.length:x)(s.indexOf('\n',i));
    if(c==='['&&s[i+1]==='['){const j=s.indexOf(']]',i+2);if(j>i+2&&j<eol){const body=s.slice(i+2,j);if(body.indexOf('[')<0&&body.trim()){const p=body.split('|');flush();out.push({k:'l',t:p[0].trim(),v:(p[1]||p[0]).trim()});i=j+2;continue}}}
    if(c==='*'&&s[i+1]==='*'){const j=s.indexOf('**',i+2);if(j>i+2&&j<eol&&!/\s/.test(s[i+2])&&!/\s/.test(s[j-1])){flush();out.push({k:'B',v:s.slice(i+2,j)});i=j+2;continue}}
    if(MK[c]&&!isW(s[i-1])&&s[i-1]!==c&&s[i+1]&&!/\s/.test(s[i+1])&&s[i+1]!==c){let j=i+1;
      while(j<eol){if(s[j]===c&&!/\s/.test(s[j-1])&&!isW(s[j+1])&&s[j+1]!==c)break;j++}
      if(j<eol&&j>i+1){flush();out.push({k:MK[c],v:s.slice(i+1,j)});i=j+1;continue}}
    buf+=c;i++}
  flush();return out}
export function plain(s){return tokens(s).map(t=>t.k==='t'?t.v:t.k==='l'?t.v:plain(t.v)).join('')}
export function refs(s){const out=[];(function walk(x){tokens(x).forEach(t=>{if(t.k==='l')out.push(t);else if(t.k!=='t')walk(t.v)})})(s);return out}
export const lookup=(ix,name)=>ix&&(ix.map.get(norm(name))||ix.map.get(norm(String(name||'').replace(ART,''))));
const FXC={o:'fx-o',r:'fx-r',v:'fx-v',a:'fx-a'};
// o.skip: la voce che si sta leggendo · o.all: tutte le voci, anche le bozze (per il master: in rosso quelle da creare)
export function rich(s,ix,o){o=o||{};const used=o.used||new Set(),oo=Object.assign({},o,{used});
  return tokens(s).map(t=>{
    if(t.k==='t')return link(t.v,ix,o.skip,used);
    if(t.k==='l'){const id=lookup(ix,t.t);
      if(id&&id!==o.skip){used.add(id);return '<a class="cxl" data-a="cx" data-v="'+esc(id)+'" role="link" tabindex="0">'+esc(t.v)+'</a>'}
      if(!id&&o.all){const d=lookup(o.all,t.t);return '<span class="'+(d?'fx-d':'fx-m')+'" title="'+(d?'Voce ancora da svelare':'Voce ancora da creare')+'">'+esc(t.v)+'</span>'}
      return '<span class="fx-n">'+esc(t.v)+'</span>'}
    const inner=rich(t.v,ix,oo);
    return t.k==='B'?'<strong>'+inner+'</strong>':t.k==='i'?'<em>'+inner+'</em>':'<span class="'+FXC[t.k]+'">'+inner+'</span>'}).join('')}
export const FXCSS='.fx-o{color:#e8c76a;font-weight:600}.fx-r{color:#ef7d6c;font-weight:600}.fx-v{color:#86d394;font-weight:600}.fx-a{color:#82c4f2;font-weight:600}.fx-n{font-weight:700}.fx-m{color:#ef7d6c;font-weight:700;text-decoration:underline wavy rgba(239,125,108,.6);text-underline-offset:3px}.fx-d{color:#e8c76a;font-weight:700;text-decoration:underline dashed rgba(232,199,106,.6);text-underline-offset:3px}';
export const sentences=t=>(String(t||'').match(/[^.!?…\n]+[.!?…]*["»”)]*/g)||[]).map(x=>x.trim()).filter(x=>x.length>2);
export const hits=(re,t)=>{if(!re)return false;re.lastIndex=0;return re.test(t)};
export function mentions(e,ses){const re=index([e]).re,out=[];if(!re)return out;
  ses.forEach(s=>sentences(s.riassunto).forEach(q=>{if(hits(re,q))out.push({s,q})}));return out}
export const paras=(t,f)=>String(t||'').trim().split(/\n\s*\n/).filter(p=>p.trim()).map(p=>'<p>'+f(p.trim()).replace(/\n/g,'<br>')+'</p>').join('');
export const first=t=>{const s=sentences(plain(t))[0]||'';return s.length>110?s.slice(0,107).replace(/\s+\S*$/,'')+'…':s};
export const sesName=s=>(s.titolo||('Sessione '+(s.n||''))).trim();
// le voci citate in un testo, nell'ordine in cui compaiono
export function cited(txt,ix){const out=[];if(!ix)return out;const add=id=>{if(id&&out.indexOf(id)<0)out.push(id)};
  refs(txt).forEach(r=>add(lookup(ix,r.t)));
  if(ix.re){let m;const p=plain(txt);ix.re.lastIndex=0;while((m=ix.re.exec(p)))add(ix.map.get(norm(m[2])))}return out}
export const byTitle=(a,b)=>String(a.t||'').localeCompare(String(b.t||''),'it');
// la data di una sessione: quella nel mondo e quella al tavolo
export const fmtDate=d=>{if(!d)return '';const t=new Date(d+'T12:00:00');return isNaN(t)?'':t.toLocaleDateString('it-IT',{day:'numeric',month:'long',year:'numeric'})};
export const sesWhen=s=>[s&&s.dm?String(s.dm).trim():'',s&&s.dt?'giocata il '+fmtDate(s.dt):''].filter(Boolean).join(' · ');
// il diario di una voce: gli appunti del master e le frasi delle cronache, sessione per sessione
export const liveNotes=e=>(e&&e.nt||[]).filter(n=>n&&String(n.x||'').trim());
export function timeline(e,ses){const byId={};ses.forEach(s=>{byId[s.id]=s});const B=new Map(),re=index([e]).re;
  const blk=(key,s,n)=>{if(!B.has(key))B.set(key,{key,s:s||null,n:s?(s.n||0):(n||0),notes:[],quotes:[]});return B.get(key)};
  liveNotes(e).forEach(n=>{const s=n.s?byId[n.s]:null;blk(s?s.id:(n.s?'x:'+n.s:'_'),s,n.s?n.sn:0).notes.push(n)});
  if(re)ses.filter(s=>(s.riassunto||'').trim()).forEach(s=>sentences(s.riassunto).forEach(q=>{if(hits(re,q))blk(s.id,s).quotes.push(q)}));
  B.forEach(b=>b.notes.sort((a,z)=>(a.c||a.at||0)-(z.c||z.at||0)));
  return [...B.values()].sort((a,b)=>(a.key==='_')-(b.key==='_')||a.n-b.n)}
export const firstSes=(e,ses)=>timeline(e,ses).find(b=>b.key!=='_'&&b.n>0)||null;
export const stamp=e=>Math.max(e.rv||0,...liveNotes(e).map(n=>n.c||0));

// ---------------------------------------------------------------- la pagina del Codex per il master
export function master({F,db,table,getKey,onKey,root}){
  const $=s=>root.querySelector(s);
  const D=(...p)=>F.doc(db,'tavoli',table,...p),Cl=(...p)=>F.collection(db,'tavoli',table,...p);
  let pub={},drafts={},seeds=[],via=new Set(),ses=[],sel=null,want=null,cat='',st='',q='',dirty=0,timer=0,timerId=null,unD=null,unM=null,mode='g',pendNote=null,ign=new Set(),fdOpen=false,pvOpen=new Set();
  try{mode=localStorage.getItem('eco-cxm-mode')==='s'?'s':'g'}catch(x){}
  // finché una scrittura locale non torna indietro dal server, vale la versione locale
  const hold={},held=id=>hold[id]&&Date.now()-hold[id]<4000,touch=id=>{hold[id]=Date.now()};
  const merge=(n,cur)=>{Object.keys(hold).forEach(id=>{if(held(id)){if(cur[id])n[id]=cur[id];else delete n[id]}});return n};
  const css=document.createElement('style');css.textContent=`
#cxm{display:grid;grid-template-columns:250px minmax(270px,350px) minmax(0,1fr);gap:20px;align-items:start;padding:16px max(2.4vw,14px) 48px}
.cxs{position:sticky;top:66px;display:flex;flex-direction:column;gap:14px;max-height:calc(100vh - 80px);overflow:auto;padding-bottom:6px}
#cxq{width:100%;font:inherit;font-size:15.5px;background:var(--m-in,#0e1217);color:var(--ink);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;padding:9px 12px}
#cxq:focus{outline:none;border-color:#e3c77a}
.cxst{display:grid;grid-template-columns:repeat(3,1fr);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;overflow:hidden}
.cxst button{background:none;border:0;padding:7px 4px;font-size:14px;color:var(--muted);cursor:pointer}
.cxst button+button{border-left:1px solid rgba(var(--m-lr,255,255,255),.1)}
.cxst button.on{background:var(--m-s2,#1a2029);color:#e3c77a}
.cxcats{display:flex;flex-direction:column;gap:1px}
.cxcats button{display:flex;align-items:center;gap:11px;padding:8px 10px;border-radius:8px;border:0;background:none;color:var(--ink);cursor:pointer;text-align:left;font-size:15.5px}
.cxcats button:hover{background:var(--m-s1,#141920)}.cxcats button.on{background:var(--m-s2,#1a2029);color:#e3c77a}
.cxcats button span{flex:1}.cxcats button small{color:var(--muted);font-size:13px;font-variant-numeric:tabular-nums}
.cxcats .emp{opacity:.55}
.ci{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cxorf h3{font-size:13px;color:var(--muted);font-weight:700;margin:4px 0 8px}.cxorf h3 small{display:block;font-weight:400;font-size:12px}
.orow{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;padding:4px 0;border-top:1px solid rgba(var(--m-lr,255,255,255),.06)}
.orow .ow{display:flex;flex-wrap:wrap;gap:4px;flex:1}
.cxorf .orow .on{border-style:dashed}.cxorf .orow.ex .on{border:1px solid rgba(239,125,108,.6);color:#ef7d6c}
.cxorf .oj,.cxh .oj{font-size:12px!important;padding:1px 7px!important;border-radius:6px!important;border:1px solid rgba(var(--m-lr,255,255,255),.14)!important;color:var(--muted)!important}
.cxorf .ox{border:0!important;padding:2px 6px!important;color:var(--muted)!important;font-size:16px!important}
.cxorf details summary{font-size:13px;color:var(--muted);cursor:pointer;padding:8px 0 4px}
.cxorf .ore{border:0!important;padding:6px 0!important;font-size:12.5px!important;color:var(--muted)!important;text-decoration:underline}
.cxh button.ex{border:1px solid rgba(239,125,108,.6);color:#ef7d6c}
.cxh .pvb{border:0;text-decoration:underline;color:var(--muted);padding:4px 2px;margin-left:auto}
.cxpvs{grid-column:2;background:var(--m-in,#0f1318);border:1px solid rgba(var(--m-lr,255,255,255),.08);border-radius:8px;padding:12px 14px;line-height:1.55}.cxpvs p{margin:0 0 10px}
.cxpvs a,.cxpv a{color:#e3c77a}
@media(max-width:900px){.cxpvs{grid-column:auto}}
textarea.flash{outline:2px solid #e3c77a;outline-offset:2px;transition:outline-color .3s}
.cxorf div{display:flex;flex-wrap:wrap;gap:6px}
.cxorf button,.cxh button{font:inherit;font-size:14px;color:var(--ink);background:none;border:1px dashed rgba(227,199,122,.5);border-radius:20px;padding:4px 11px;cursor:pointer}
.cxorf button small{color:var(--muted);margin-left:5px}
.cxorf button:hover,.cxh button:hover{border-style:solid}
.cxlh{display:flex;align-items:center;gap:10px;margin-bottom:8px;min-height:42px}
.cxlh h2{flex:1;min-width:0;margin:0;font:700 22px "Alegreya SC",Georgia,serif;display:flex;align-items:center;gap:10px}
.cxlh h2 .ci{width:24px;height:24px;color:#e3c77a}
.cxmsg{font-size:14px;color:var(--muted);margin:0 0 10px;line-height:1.4}
.cxg{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);font-weight:700;margin:16px 0 4px;padding:0 10px}
.cxg:first-child{margin-top:4px}
.cxrow{display:flex;align-items:center;gap:9px;width:100%;padding:8px 10px;border:1px solid transparent;border-radius:8px;background:none;color:var(--ink);cursor:pointer;text-align:left;font:inherit}
.cxrow:hover{background:var(--m-s1,#12161b)}.cxrow.on{background:var(--m-s2,#1a2029);border-color:rgba(227,199,122,.45)}
.cxrow b{flex:1;font-weight:500;font-size:15.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cxrow small{color:var(--muted);font-size:12.5px;white-space:nowrap}
.cxrow .sd{width:9px;height:9px;border-radius:50%;flex:none;border:1.5px solid #6a7480}
.cxrow .sd.pub{background:var(--good);border-color:var(--good)}
.cx0{color:var(--muted);font-size:15px;padding:18px 10px}
.cxe0{border:1px dashed rgba(var(--m-lr,255,255,255),.14);border-radius:12px;padding:46px 20px;text-align:center;color:var(--muted);position:sticky;top:66px}
.cxe{background:var(--m-s1,#12161b);border:1px solid rgba(var(--m-lr,255,255,255),.09);border-radius:12px;padding:14px 18px 16px;display:flex;flex-direction:column;gap:14px;position:sticky;top:66px;max-height:calc(100vh - 80px);overflow:auto}
.cxtop{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cxe .tt{flex:1;min-width:200px;font:700 26px "Alegreya SC",Georgia,serif;color:var(--ink);background:none;border:1px solid transparent;border-radius:8px;padding:4px 8px;margin-left:-8px}
.cxe .tt:hover{border-color:rgba(var(--m-lr,255,255,255),.12)}.cxe .tt:focus{outline:none;border-color:rgba(var(--m-lr,255,255,255),.22);background:var(--m-in,#0e1217)}
.pl{font-size:12.5px;padding:3px 10px;border-radius:20px;border:1px solid rgba(var(--m-lr,255,255,255),.15);color:var(--muted);white-space:nowrap}
.pl.pub{color:var(--good);border-color:rgba(143,207,154,.5)}
.cxrw3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cxe .fl input,.cxe select{font:inherit;font-size:15.5px;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.12);border-radius:8px;padding:9px 11px;width:100%}
.cxe .fl input:focus,.cxe select:focus{outline:none;border-color:#e3c77a}
.cxe .fl textarea{min-height:200px}
.cxim{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cxim .pv:empty{display:none}.cxim img{max-height:150px;max-width:100%;border-radius:8px;display:block}
.cxim .pv{flex-basis:100%}
.cxpv{border-top:1px solid rgba(var(--m-lr,255,255,255),.09);padding-top:12px}
.cxpv h3{font-size:13px;color:var(--muted);margin:0 0 8px;font-weight:700}
.cxpv .pvt p{margin:0 0 10px;line-height:1.55;max-width:72ch}
.cxpv .pvt:empty::before{content:'Ancora nessun testo.';color:var(--muted);font-size:14px}
.cxpv a{color:#e3c77a;text-decoration:underline;text-decoration-color:rgba(227,199,122,.45);text-underline-offset:3px;cursor:pointer}
.cxpv .pvc h3{margin-top:14px}
.cxpv blockquote{margin:0 0 10px;padding-left:11px;border-left:2px solid rgba(227,199,122,.45);font-size:15px;line-height:1.5}
.cxpv cite{display:block;font-style:normal;color:var(--muted);font-size:12.5px;margin-top:2px}
.cxft{display:flex;align-items:center;gap:10px}.cxft .sv{flex:1;font-size:13px;color:var(--muted)}
.nts{display:flex;flex-direction:column;gap:10px}.nts:empty{display:none}
.nt{border:1px solid rgba(var(--m-lr,255,255,255),.1);border-left:3px solid rgba(227,199,122,.55);border-radius:8px;padding:8px 10px 10px;background:var(--m-in,#0f1318)}
.nth{display:flex;gap:8px;align-items:center;margin-bottom:6px}.nth select{flex:1}
.nt textarea.nx{min-height:80px!important}
.nth .ntdel{padding:6px 10px;font-size:13px}.nth .ntdel.armed{border-color:var(--danger);color:var(--danger)}
.ntadd{align-self:flex-start}
.cxpv .tlb{position:relative;padding:0 0 12px 18px;border-left:2px solid rgba(227,199,122,.3);margin-left:4px}
.cxpv .tlb::before{content:'';position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:#e3c77a}
.cxpv .tlh{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:baseline;margin-bottom:6px}.cxpv .tlh b{font-size:15px}.cxpv .tlh span{font-size:13px;color:var(--muted)}
.cxpv .tln p{margin:0 0 8px;line-height:1.5}
.cxpv .tlq small{display:block;font-size:12.5px;color:var(--muted);margin-bottom:4px}
#cxmode{display:grid;grid-template-columns:1fr 1fr;border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;overflow:hidden;margin:0 0 8px}#cxmode[hidden]{display:none}#cxmode button{background:none;border:0;padding:7px 10px;font-size:14px;color:var(--muted);cursor:pointer}
#cxmode button+button{border-left:1px solid rgba(var(--m-lr,255,255,255),.1)}#cxmode button.on{background:var(--m-s2,#1a2029);color:#e3c77a}
.cxh .hb{display:inline-flex}.cxh .hb button:first-child{border-top-right-radius:0;border-bottom-right-radius:0}.cxh .hb button+button{border-left:0;border-top-left-radius:0;border-bottom-left-radius:0;padding:4px 9px}
.cxdel.armed{border-color:var(--danger);color:var(--danger)}
.cxh{grid-column:2;display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13.5px;color:var(--muted);margin-top:-4px}
.cxh>span{margin:0 2px 0 6px}.cxh>span:first-child{margin-left:0}
.cxh button.pub{border-style:solid;border-color:rgba(143,207,154,.45)}
.cxh button.dr{border-color:rgba(var(--m-lr,255,255,255),.25)}
@media(max-width:1280px){#cxm{grid-template-columns:220px minmax(0,1fr)}.cxe,.cxe0{grid-column:2;position:static;max-height:none}}
@media(max-width:900px){.cxh{grid-column:auto}}
@media(max-width:780px){#cxm{grid-template-columns:minmax(0,1fr)}.cxe,.cxe0{grid-column:auto}.cxs{position:static;max-height:none}.cxrw3{grid-template-columns:minmax(0,1fr)}}`;
  css.textContent+=FXCSS;document.head.appendChild(css);
  const opts=CATS.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('');
  root.innerHTML='<div id="cxm"><aside class="cxs"><input id="cxq" type="search" placeholder="Cerca in tutto il Codex" aria-label="Cerca nel Codex" autocomplete="off">'+
    '<div class="cxst" role="group" aria-label="Quali voci"><button type="button" data-st="" class="on">Tutte</button><button type="button" data-st="pub">Svelate</button><button type="button" data-st="draft">Bozze</button></div>'+
    '<nav class="cxcats" id="cxcats" aria-label="Categorie"></nav><div class="cxorf" id="cxorf"></div></aside>'+
    '<div class="cxl2"><div class="cxlh"><h2 id="cxct"></h2><button class="bt gold" id="cxnew" type="button">Nuova voce</button></div><div class="seg" id="cxmode" role="group" aria-label="Come dividere le voci"><button type="button" data-m="g">Per gruppo</button><button type="button" data-m="s">Per sessione</button></div><p class="cxmsg" id="cxmsg" hidden></p><div id="cxlist"></div></div>'+
    '<div class="cxe0" id="cxe0">Scegli una voce dall’elenco, oppure creane una nuova.</div>'+
    '<div class="cxe" id="cxe" hidden><div class="cxtop"><input class="tt" aria-label="Titolo" placeholder="Titolo della voce" autocomplete="off"><span class="pl"></span><button class="bt cxsv" type="button"></button></div>'+
    '<div class="cxrw3"><label class="fl"><span>Categoria</span><select class="ca">'+opts+'</select></label><label class="fl"><span>Gruppo<small>per esempio «Dorea»</small></span><input class="gr" list="cxgl" autocomplete="off"></label><label class="fl"><span>Altri nomi<small>separati da virgole</small></span><input class="al" autocomplete="off"></label></div><datalist id="cxgl"></datalist>'+
    '<label class="fl"><span>Descrizione<small>cosa si sa in generale</small></span><textarea class="tx" placeholder="Cosa si sa, cosa si dice in giro"></textarea></label><div class="cxscr"></div>'+
    '<div class="fl ntw"><span>Appunti per sessione<small>il diario della voce: un appunto ogni volta che la si ritrova</small></span><div class="nts"></div><button class="bt ntadd" type="button">Aggiungi un appunto</button></div>'+
    '<div class="fl"><span>Immagine<small>facoltativa</small></span><div class="cxim"><span class="pv"></span><label class="bt" style="cursor:pointer">Scegli<input type="file" accept="image/*" class="fi" hidden></label><button class="bt ghost rmi" type="button">Togli</button></div><div class="cxsimg"></div></div>'+
    '<div class="cxpv"><h3>Come la leggono i giocatori</h3><div class="pvt"></div><div class="pvc"></div></div>'+
    '<div class="cxft"><span class="sv"></span><button class="bt cxshow" type="button">Mostra al tavolo</button><button class="bt cxmap" type="button" hidden>Sulla mappa</button><button class="bt cxzoom" type="button" hidden>A schermo intero</button><button class="bt cxdel" type="button">Elimina</button></div></div></div>';
  const ED=$('#cxe');

  function items(){const m=new Map();
    Object.keys(pub).forEach(id=>m.set(id,{id,e:pub[id],st:'pub'}));
    if(getKey()){Object.keys(drafts).forEach(id=>{if(!m.has(id))m.set(id,{id,e:drafts[id],st:'draft'})});
      seeds.forEach(s=>{if(!m.has(s.id)&&!via.has(s.id))m.set(s.id,{id:s.id,e:s,st:'seed'})})}
    return m}
  const cleanN=a=>(Array.isArray(a)?a:[]).filter(n=>n&&n.k).map(n=>{const r={k:String(n.k),s:n.s||'',x:String(n.x||''),at:n.at||Date.now()};if(n.sn)r.sn=n.sn;if(n.c)r.c=n.c;return r});
  const clean=o=>{const r={};['t','c','g','al','x','img','rv','nt','mp'].forEach(k=>{if(o[k]!==undefined&&o[k]!==null&&o[k]!=='')r[k]=o[k]});r.al=r.al||[];r.x=r.x||'';r.t=r.t||'';r.nt=cleanN(r.nt);if(!r.nt.length)delete r.nt;r.c=CN[r.c]?r.c:'altro';r.at=Date.now();return r};
  const pubSes=()=>ses.filter(s=>(s.riassunto||'').trim()).sort((a,b)=>(a.n||0)-(b.n||0));
  const asE=it=>Object.assign({},it.e,{id:it.id});
  const pubIx=()=>index(Object.keys(pub).map(id=>Object.assign({},pub[id],{id})));
  function cites(e){const re=index([e]).re;if(!re)return [];return pubSes().filter(s=>sentences(s.riassunto).some(x=>hits(re,x)))}
  const STOP=new Set('Sessione Sessioni PF PG PNG CA CD DM GM Master Round Tiro Turno Dopo Poi Ma Il La Lo Le Gli Un Una Uno Quando Mentre In Con Per Da Di Del Della Dei Nel Nella Al Alla Sul Sulla Non Che Chi Come Dove Se Così Anche Infine Allora Intanto Nessuno Tutti Tutto Questo Questa Quello Quella Ci Si Vi Ne Lì Là Qui Qua Ora Oggi Ieri Domani Mai Già Eppure Però Quindi Inoltre Arrivati Giunti'.split(' '));
  // i personaggi giocanti non sono «nomi senza voce»
  const PGN=new Set();(window.PG||[]).forEach(p=>[p.name,p.short].forEach(n=>{n=String(n||'').replace(/[«»"]/g,' ').replace(/\s+/g,' ').trim();if(!n)return;PGN.add(norm(n));n.split(' ').forEach(w=>{if(w.length>=3)PGN.add(norm(w))})}));
  // distanza tra due parole: serve a non proporre «Faren» quando esiste già «Farren»
  function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;let p=Array.from({length:n+1},(_,j)=>j);
    for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
  const near=(a,b)=>{const L=Math.min(a.length,b.length);return L>=5&&lev(a,b)<=(L>=8?2:1)};
  // i testi in cui cercare: riassunti, preparazioni e moduli (con la parola), voci e appunti del Codex
  function sources(all){const out=[],P=window.__ecoPrep||{};
    ses.forEach(x=>{if(x.riassunto)out.push({k:'s',sid:x.id,n:x.n||0,f:'rs',t:x.riassunto});
      const pr=getKey()&&P[x.id];if(pr){if(pr.testo)out.push({k:'s',sid:x.id,n:x.n||0,f:'pr',t:pr.testo});(pr.mod||[]).forEach(m=>Object.values(m.f||{}).forEach(v=>{if(v)out.push({k:'s',sid:x.id,n:x.n||0,f:'md',t:String(v)})}))}});
    all.forEach(it=>{const e=it.e;[e.x].concat((e.nt||[]).map(n=>n.x)).forEach(t=>{if(t)out.push({k:'e',id:it.id,tt:e.t,t:String(t)})})});
    return out}
  function findNames(all,only){const known=new Set(PGN),kn=[];all.forEach(it=>names(it.e).forEach(n=>{known.add(norm(n));kn.push(norm(n))}));PGN.forEach(k=>kn.push(k));
    const parts=new Set();known.forEach(k=>{if(k.indexOf(' ')>0)k.split(' ').forEach(w=>{if(w.length>=4)parts.add(w)})});
    const src=only||sources(all),EX=new Map(),FD=new Map();
    const srcOf=(x,i,len)=>x.k==='s'?{k:'s',sid:x.sid,n:x.n,f:x.f,i,len}:{k:'e',id:x.id,tt:x.tt};
    const push=(M,w,x,i,len)=>{const k=norm(w);if(!M.has(k))M.set(k,{w,n:0,src:[]});const o=M.get(k);o.n++;if(!o.src.some(z=>z.k===x.k&&(z.sid||z.id)===(x.sid||x.id)&&z.f===x.f))o.src.push(srcOf(x,i,len))};
    // segnati dal master: [[Marta]]
    src.forEach(x=>{const re=/\[\[([^\[\]\n|]{1,80})(?:\|[^\[\]\n]{1,80})?\]\]/g;let m;while((m=re.exec(x.t))){const w=m[1].trim(),k=norm(w);
      if(!w||known.has(k)||known.has(norm(w.replace(ART,''))))continue;push(EX,w,x,m.index,m[0].length)}});
    // trovati nei riassunti: nomi con la maiuscola, esclusi quelli noti, simili a quelli noti, ignorati o già segnati
    src.filter(x=>x.k==='s'&&x.f==='rs').forEach(x=>{const raw=x.t,pl=plain(raw);
      const add=w=>{w=w.replace(ART,'').trim();if(w.length<3||STOP.has(w))return;const k=norm(w);
        if(known.has(k)||parts.has(k)||ign.has(k)||EX.has(k)||kn.some(z=>near(z,k)))return;const i=raw.indexOf(w);push(FD,w,x,i<0?0:i,w.length)};
      sentences(pl).forEach(t=>{
        // un nome tra virgolette vale intero: «Quartiere delle torri», non solo «Quartiere»
        t=t.replace(/["“«]([^"”»\n]{2,60})["”»]/g,(m0,inner)=>{inner=inner.trim();if(/^\p{Lu}/u.test(inner)&&inner.split(/\s+/).length<=6)add(inner);return ' '.repeat(m0.length)});
        const start=t.search(/\p{L}/u);
        const re=/(^|[^\p{L}\p{N}])(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:di|de|del|della|dei|degli|delle|da|dal|dalla)\s+)?\p{Lu}[\p{L}'’-]*)*)/gu;let m;
        while((m=re.exec(t))){const at=m.index+m[1].length;let w=m[2].replace(/['’-]+$/,'');const multi=/\s/.test(w);
          if(at===start&&!multi)continue;
          w=w.replace(ART,'').trim();const ws=w.split(/\s+/);while(ws.length&&STOP.has(ws[0]))ws.shift();w=ws.join(' ');
          if(w.length<3||STOP.has(w)||/^\p{Lu}+$/u.test(w))continue;add(w)}})});
    // «Adalbert» da solo conta per «Adalbert Ariel»; due grafie quasi uguali sono lo stesso nome
    const L=[...FD.values()].sort((a,b)=>b.n-a.n),keep=[];
    L.forEach(o=>{const k=norm(o.w),ws=o.w.split(/\s+/);
      const host=keep.find(h=>{const hw=h.w.split(/\s+/);return near(norm(h.w),k)||(ws.length===1&&hw.length>1&&(hw[0]===o.w||hw[hw.length-1]===o.w))});
      if(host){host.n+=o.n;o.src.forEach(z=>{if(!host.src.some(y=>y.sid===z.sid&&y.f===z.f))host.src.push(z)})}else keep.push(o)});
    keep.forEach(o=>{if(!/\s/.test(o.w)){const h=keep.find(x=>x!==o&&/\s/.test(x.w)&&(x.w.split(/\s+/)[0]===o.w||x.w.split(/\s+/).slice(-1)[0]===o.w));if(h){h.n+=o.n;o.n=0}}});
    const by=(a,b)=>b.n-a.n||a.w.localeCompare(b.w,'it');
    return {ex:[...EX.values()].sort(by),fd:keep.filter(o=>o.n>0).sort(by)}}
  const srcBtn=z=>'<button type="button" class="oj" data-jump="'+(z.k==='s'?'s|'+esc(z.sid)+'|'+z.f+'|'+z.i+'|'+z.len:'e|'+esc(z.id))+'" title="Vai al punto in cui compare">'+(z.k==='s'?'S'+esc(z.n)+(z.f==='rs'?'':' prep'):esc(z.tt||'voce'))+'</button>';
  const nameRow=(o,ex)=>'<div class="orow'+(ex?' ex':'')+'"><button type="button" class="on" data-orf="'+esc(o.w)+'" title="Crea una bozza con questo nome">'+esc(o.w)+(o.n>1?'<small>'+o.n+'</small>':'')+'</button><span class="ow">'+o.src.slice(0,4).map(srcBtn).join('')+'</span>'+(ex?'':'<button type="button" class="ox" data-ign="'+esc(o.w)+'" title="Non è un nome da Codex: non mostrarlo più" aria-label="Ignora '+esc(o.w)+'">×</button>')+'</div>';
  const matchQ=(it,qq)=>!qq||norm([it.e.t].concat(it.e.al||[]).join(' ')+' '+(it.e.g||'')+' '+(it.e.x||'')).includes(qq);
  const matchSt=it=>!st||(st==='pub'?it.st==='pub':it.st!=='pub');

  function renderSide(all){const k=getKey();
    root.querySelectorAll('.cxst button').forEach(b=>b.classList.toggle('on',b.dataset.st===st));
    const vis=all.filter(matchSt);
    $('#cxcats').innerHTML=[['','Tutto il Codex']].concat(CATS).map(c=>{const n=c[0]?vis.filter(it=>(CN[it.e.c]?it.e.c:'altro')===c[0]).length:vis.length;
      return '<button type="button" data-c="'+c[0]+'" class="'+(cat===c[0]&&!q?'on':'')+(n?'':' emp')+'">'+icon(c[0]||'tutto')+'<span>'+c[1]+'</span><small>'+n+'</small></button>'}).join('');
    if(!k){$('#cxorf').innerHTML='';return}
    const f=findNames(all),op=$('#cxorf details');const wasOpen=op?op.open:fdOpen;
    $('#cxorf').innerHTML=(f.ex.length?'<h3>Da creare<small>li hai segnati con [[ ]]</small></h3>'+f.ex.map(o=>nameRow(o,1)).join(''):'')+
      (f.fd.length?'<details'+(wasOpen?' open':'')+'><summary>Altri nomi trovati nelle cronache · '+f.fd.length+'</summary>'+f.fd.slice(0,30).map(o=>nameRow(o,0)).join('')+'</details>':'')+
      (ign.size?'<button type="button" class="ore" data-unign="1">'+(ign.size===1?'Mostra di nuovo il nome ignorato':'Mostra di nuovo i '+ign.size+' nomi ignorati')+'</button>':'')}
  function renderList(all){const k=getKey(),qq=norm(q);
    const np=all.filter(x=>x.st==='pub').length;
    $('#cxct').innerHTML=q?'Risultati per «'+esc(q)+'»':cat?icon(cat)+esc(CN[cat]):icon('tutto')+'Tutto il Codex';
    const msg=$('#cxmsg');msg.hidden=!!k;msg.textContent=k?'':'Senza la parola del master vedi solo le '+np+' voci svelate: le bozze e le voci nuove si aprono con la parola, in alto.';
    $('#cxnew').disabled=!k;$('#cxnew').title=k?'':'Serve la parola del master';
    let l=all.filter(it=>matchSt(it)&&matchQ(it,qq)&&(q||!cat||(CN[it.e.c]?it.e.c:'altro')===cat));
    if(!l.length){$('#cxlist').innerHTML='<p class="cx0">'+(q?'Nessuna voce con queste parole.':st==='pub'?'Nessuna voce svelata qui.':'Ancora nessuna voce qui.')+'</p>';return}
    const cc=cites,row=it=>{const n=it.st==='pub'?cc(it.e).length:0,a=liveNotes(it.e).length,m=[a?a+(a===1?' appunto':' appunti'):'',n?n+(n===1?' cronaca':' cronache'):''].filter(Boolean).join(' · ');
      return '<button type="button" class="cxrow'+(it.id===sel?' on':'')+'" data-id="'+esc(it.id)+'"><i class="sd'+(it.st==='pub'?' pub':'')+'" title="'+(it.st==='pub'?'svelata':'bozza')+'"></i><b>'+esc(it.e.t||'Senza titolo')+'</b>'+(m?'<small>'+m+'</small>':'')+'</button>'};
    l.sort(byTitleE);let h='';
    const sm=$('#cxmode');sm.hidden=!!(q||!cat);sm.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===mode));
    if(!q&&cat&&mode==='s'){const G=new Map();l.forEach(it=>{const f=firstSes(asE(it),ses),k=f?f.key:'_';if(!G.has(k))G.set(k,{f,r:[]});G.get(k).r.push(it)});
      [...G.values()].sort((a,b)=>(a.f?a.f.n:-1)-(b.f?b.f.n:-1)).forEach(g=>{h+='<h4 class="cxg"><span>'+(g.f?esc(g.f.s?sesName(g.f.s):'Sessione '+g.f.n):'Conoscenze di partenza')+'</span><span>'+g.r.length+'</span></h4>'+g.r.map(row).join('')});
      $('#cxlist').innerHTML=h;return}
    if(q||!cat){CATS.forEach(c=>{const g=l.filter(it=>(CN[it.e.c]?it.e.c:'altro')===c[0]);if(g.length)h+='<h4 class="cxg"><span>'+c[1]+'</span><span>'+g.length+'</span></h4>'+g.map(row).join('')})}
    else{const gs=[...new Set(l.map(it=>(it.e.g||'').trim()))].sort((a,b)=>a?b?a.localeCompare(b,'it'):1:-1);
      gs.forEach(g=>{const r=l.filter(it=>(it.e.g||'').trim()===g);h+=(gs.length>1||g?'<h4 class="cxg"><span>'+(g?esc(g):'Senza gruppo')+'</span><span>'+r.length+'</span></h4>':'')+r.map(row).join('')})}
    $('#cxlist').innerHTML=h}
  function byTitleE(a,b){return String(a.e.t||'').localeCompare(String(b.e.t||''),'it')}
  function preview(){const it=items().get(sel);if(!it)return;
    const e=Object.assign(collect(it),{id:sel}),ix=pubIx();
    const ax=index([...items().values()].map(asE));ED.querySelector('.pvt').innerHTML=paras(e.x,p=>rich(p,ix,{skip:sel,all:ax}));
    const tl=timeline(e,it.st==='pub'?ses:ses.map(x=>Object.assign({},x,{riassunto:''}))),back=Object.keys(pub).filter(id=>id!==sel&&hits(index([e]).re,pub[id].x)).map(id=>pub[id]);
    ED.querySelector('.pvc').innerHTML=(tl.length?'<h3>Diario della voce</h3>'+tl.map(b=>{const sl=b.s?esc(sesName(b.s)):b.key==='_'?'Altri appunti':'Sessione '+esc(b.n||''),w=b.s?sesWhen(b.s):'';
        return '<div class="tlb"><div class="tlh"><b>'+sl+'</b>'+(w?'<span>'+esc(w)+'</span>':'')+'</div>'+b.notes.map(n=>'<div class="tln">'+paras(n.x,p=>rich(p,ix,{skip:sel,all:ax}))+'</div>').join('')+
          (b.quotes.length?'<div class="tlq"><small>dalle cronache</small>'+b.quotes.slice(0,4).map(q=>'<blockquote>'+rich(q,ix,{skip:sel,all:ax})+'</blockquote>').join('')+'</div>':'')+'</div>'}).join(''):'')+
      (back.length?'<h3>Se ne parla anche in</h3><p>'+back.map(o=>esc(o.t)).join(', ')+'</p>':'')+
      (it.st!=='pub'?'<p class="cxmsg">Le frasi delle cronache compariranno qui quando sveli la voce.</p>':'')}
  const sesOpts=()=>'<option value="">Senza sessione</option>'+ses.slice().sort((a,b)=>(b.n||0)-(a.n||0)).map(x=>'<option value="'+esc(x.id)+'">'+esc(sesName(x))+(x.dm?' · '+esc(x.dm):'')+'</option>').join('');
  function growN(t){t.style.height='auto';t.style.height=Math.max(80,t.scrollHeight+2)+'px'}
  function fillNotes(e){const box=ED.querySelector('.nts'),ae=document.activeElement,nts=e.nt||[],keys=nts.map(n=>n.k),o=sesOpts();
    [...box.children].forEach(el=>{if(keys.indexOf(el.dataset.k)<0&&!el.contains(ae))el.remove()});
    nts.forEach((n,i)=>{let el=box.querySelector('[data-k="'+CSS.escape(n.k)+'"]');
      if(!el){el=document.createElement('div');el.className='nt';el.dataset.k=n.k;el.innerHTML='<div class="nth"><select class="ns" aria-label="Sessione dell’appunto"></select><button class="bt ghost ntdel" type="button">Togli</button></div><textarea class="nx" placeholder="Cosa si è scoperto o cosa è successo in questa sessione"></textarea>'}
      if(box.children[i]!==el&&!el.contains(ae))box.insertBefore(el,box.children[i]||null);
      const sl=el.querySelector('.ns');if(sl.dataset.o!==o){const v=sl.value;sl.innerHTML=o;sl.dataset.o=o;sl.value=v}
      if(ae!==sl&&!dirty)sl.value=n.s&&ses.some(x=>x.id===n.s)?n.s:'';
      const tx=el.querySelector('.nx');if(ae!==tx&&!dirty&&tx.value!==(n.x||''))tx.value=n.x||'';growN(tx)})}
  // lo Scriba scrive la descrizione partendo dalla Biblioteca; il testo si usa solo se lo scegli
  const setTx=v=>{const tx=ED.querySelector('.tx');tx.value=v;tx.dispatchEvent(new Event('input',{bubbles:true}))};
  function scriba(){const el=ED.querySelector('.cxscr');if(!el||!window.__scriba)return;
    if(!el.__o)window.__scriba.box(el,{kind:'voce',label:'Scrivi la descrizione con lo Scriba',
      input:()=>{const t=ED.querySelector('.tt').value.trim();return t?{t,c:CN[ED.querySelector('.ca').value]||'',g:ED.querySelector('.gr').value.trim(),al:ED.querySelector('.al').value.split(',').map(s=>s.trim()).filter(Boolean),x:ED.querySelector('.tx').value.trim()}:null},
      actions:[{t:'Sostituisci la descrizione',fn:r=>setTx(r.testo||'')},{t:'Aggiungi in fondo',fn:r=>setTx((ED.querySelector('.tx').value.trim()+'\n\n'+(r.testo||'')).trim())}]});
    if(el.__id!==sel){el.__id=sel;const o=el.querySelector('.scrout');if(o)o.innerHTML=''}
    const im=ED.querySelector('.cxsimg');if(!im)return;
    if(!im.__o)window.__scriba.imgBox(im,{label:'Crea l’immagine con lo Scriba',field:'Indicazioni per l’immagine (facoltative)',
      input:v=>{const t=ED.querySelector('.tt').value.trim(),c=ED.querySelector('.ca').value;return t?{soggetto:t,descr:ED.querySelector('.tx').value.trim(),note:v,tipo:c==='personaggi'||c==='mostri'?'volto':c==='luoghi'?'luogo':c==='oggetti'?'oggetto':'scena'}:null},
      actions:[{t:'Usa come immagine della voce',fn:img=>{const it=items().get(sel);if(!it)return;flush();write(it,clean(Object.assign({},it.e,{img}))).then(()=>{mark('salvato');render()}).catch(()=>mark('non salvato'));render()}}]});
    if(im.__id!==sel){im.__id=sel;const o=im.querySelector('.scrout');if(o)o.innerHTML=''}}
  function renderEd(){const it=sel&&items().get(sel);
    $('#cxe0').hidden=!!it;ED.hidden=!it;if(!it)return;scriba();
    const e=it.e,k=getKey(),ae=document.activeElement;
    const set=(s,v)=>{const el=ED.querySelector(s);if(ae!==el&&!dirty&&el.value!==v)el.value=v};
    set('.tt',e.t||'');set('.ca',CN[e.c]?e.c:'altro');set('.gr',e.g||'');set('.al',(e.al||[]).join(', '));
    const tx=ED.querySelector('.tx');if(ae!==tx&&!dirty&&tx.value!==(e.x||'')){tx.value=e.x||''}growT(tx);fillNotes(e);
    ED.querySelector('.ntadd').disabled=it.st!=='pub'&&!k;
    const pl=ED.querySelector('.pl');pl.className='pl'+(it.st==='pub'?' pub':'');pl.textContent=it.st==='pub'?'svelata':it.st==='seed'?'bozza di partenza':'bozza';
    const sv=ED.querySelector('.cxsv');sv.textContent=it.st==='pub'?'Nascondi':'Svela ai giocatori';sv.className='bt cxsv'+(it.st==='pub'?'':' gold');sv.disabled=it.st==='pub'&&!k;sv.title=sv.disabled?'Serve la parola del master':'';
    const c=CN[e.c]?e.c:'altro',gs=[...new Set([...items().values()].filter(x=>(CN[x.e.c]?x.e.c:'altro')===c).map(x=>(x.e.g||'').trim()).filter(Boolean))].sort();
    $('#cxgl').innerHTML=gs.map(g=>'<option value="'+esc(g)+'">').join('');
    const pv=ED.querySelector('.pv');if(e.img&&/^data:image\//.test(e.img)){const im=pv.querySelector('img');if(!im||im.src!==e.img){pv.innerHTML='<img alt="">';pv.querySelector('img').src=e.img}}else pv.innerHTML='';
    ED.querySelector('.rmi').hidden=!e.img;
    const d=ED.querySelector('.cxdel');if(!d.classList.contains('armed'))d.textContent='Elimina';
    const mb=ED.querySelector('.cxmap');if(mb){mb.hidden=!(it.e.c==='luoghi'||it.e.c==='attivita');mb.textContent=Array.isArray(it.e.mp)?'Sulla mappa':'Mettilo sulla mappa'}
    const sh=ED.querySelector('.cxshow');if(sh){const face=it.e.c==='personaggi'||it.e.c==='mostri';sh.hidden=!window.__scena;sh.textContent=face?'Mostra il volto al tavolo':'Mostra la scena al tavolo';sh.title=it.e.img?'':'Senza immagine si vede solo il nome'}
    const zb=ED.querySelector('.cxzoom');if(zb)zb.hidden=!(window.__scena&&it.e.img&&(it.e.c==='personaggi'||it.e.c==='mostri'));
    preview()}
  function growT(t){t.style.height='auto';t.style.height=Math.max(200,t.scrollHeight+2)+'px'}
  function render(){const all=[...items().values()];
    if(sel&&!items().has(sel)&&!held(sel))sel=null;
    renderSide(all);renderList(all);renderEd();sesHints();dispatchEvent(new Event('eco-cx'))}
  const mark=t=>{ED.querySelector('.sv').textContent=t};
  function write(it,o){const k=getKey();touch(it.id);
    if(it.st==='pub'){pub[it.id]=o;return F.setDoc(D('codex',it.id),o)}
    if(!k)return Promise.reject(new Error('parola'));drafts[it.id]=o;return F.setDoc(D('quaderni',k,'codex',it.id),o)}
  function collect(it){return clean(Object.assign({},it.e,{t:ED.querySelector('.tt').value.trim(),c:ED.querySelector('.ca').value,g:ED.querySelector('.gr').value.trim(),
    al:ED.querySelector('.al').value.split(',').map(s=>s.trim()).filter(Boolean),x:ED.querySelector('.tx').value,
    nt:[...ED.querySelectorAll('.nts .nt')].map(el=>{const k=el.dataset.k,old=(it.e.nt||[]).find(n=>n.k===k)||{},sid=el.querySelector('.ns').value,x=el.querySelector('.nx').value,sx=ses.find(z=>z.id===sid);
      const n={k,s:sid,x,at:old.x===x&&old.s===sid?(old.at||Date.now()):Date.now()};if(sx)n.sn=sx.n;else if(old.sn&&old.s===sid)n.sn=old.sn;if(old.c)n.c=old.c;else if(x.trim())n.c=Date.now();return n})}))}
  function doSave(id){timer=0;const it=items().get(id);if(!it||id!==sel)return;
    const o=collect(it);write(it,o).then(()=>{if(sel===id){dirty=0;mark('salvato')}render()}).catch(()=>{if(sel===id)mark('non salvato: serve la parola del master')})}
  function save(){clearTimeout(timer);timerId=sel;mark('…');timer=setTimeout(()=>doSave(timerId),650)}
  function flush(){if(timer){clearTimeout(timer);doSave(timerId)}}
  function select(id){if(id===sel)return;flush();sel=id;dirty=0;mark('');ED.querySelector('.nts').innerHTML='';render();
    try{history.replaceState(null,'','#codex/'+encodeURIComponent(id))}catch(x){}
    if(matchMedia('(max-width:1280px)').matches)ED.scrollIntoView({block:'start',behavior:'smooth'})}
  function addNote(sid){const it=items().get(sel);if(!it)return;flush();
    const last=ses.slice().sort((a,b)=>(b.n||0)-(a.n||0))[0],s0=sid!==undefined?sid:(last?last.id:''),sx=ses.find(z=>z.id===s0),k=rid();
    const n={k,s:s0||'',x:'',at:Date.now()};if(sx)n.sn=sx.n;
    const nt=(it.e.nt||[]).concat(n).sort((a,b)=>((ses.find(z=>z.id===a.s)||{}).n||a.sn||1e9)-((ses.find(z=>z.id===b.s)||{}).n||b.sn||1e9));
    write(it,clean(Object.assign({},it.e,{nt}))).then(()=>{mark('salvato');render()}).catch(()=>mark('non salvato: serve la parola del master'));render();
    const f=ED.querySelector('.nts [data-k="'+k+'"] .nx');if(f){f.focus();f.scrollIntoView({block:'center',behavior:'smooth'})}}
  window.__cxDraft=o=>{const k=getKey();if(!k)return null;const id='v'+rid(),d=clean(Object.assign({al:[],x:''},o));touch(id);drafts[id]=d;F.setDoc(D('quaderni',k,'codex',id),d).catch(()=>{});render();return id};
  window.__cxFind=t=>{const id=lookup(index([...items().values()].map(asE)),t);return id||null};
  // dalla registrazione: l'elenco delle voci e un appunto nuovo nel diario di una voce
  window.__cxAll=()=>[...items().values()].map(it=>({id:it.id,t:it.e.t||'',al:it.e.al||[],c:it.e.c,st:it.st,g:it.e.g||'',img:it.e.img||'',x:it.e.x||'',mp:Array.isArray(it.e.mp)?it.e.mp:null,rv:it.e.rv||0}));
  // la posizione sulla mappa (mappa.js): sta nella voce, così una bozza resta del master finché non la sveli
  window.__cxPin=(id,mp)=>{const it=items().get(id);if(!it)return;const o=Object.assign({},it.e);if(mp)o.mp=mp;else delete o.mp;write(it,clean(o)).then(render).catch(()=>{});render()};
  window.__cxNote=(id,sid,x)=>{const it=items().get(id);if(!it)return Promise.reject(new Error('voce'));if(sel===id)flush();
    const cur=items().get(id),sx=ses.find(z=>z.id===sid),n={k:rid(),s:sid||'',x:String(x||''),at:Date.now(),c:Date.now()};if(sx)n.sn=sx.n;
    const nt=(cur.e.nt||[]).concat(n).sort((a,b)=>((ses.find(z=>z.id===a.s)||{}).n||a.sn||1e9)-((ses.find(z=>z.id===b.s)||{}).n||b.sn||1e9));
    return write(cur,clean(Object.assign({},cur.e,{nt}))).then(()=>{render()})};
  async function shrink(f){const b=await createImageBitmap(f);let m=1000,qq=.74,out='';
    for(let i=0;i<5;i++){const s=Math.min(1,m/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',qq);if(out.length<300000)break;m*=.82;qq-=.05}
    return out}
  function newEntry(t,c){const k=getKey();if(!k){const p=document.getElementById('parola');if(p)p.focus();return null}
    flush();const id='v'+rid(),o=clean({t:t||'',c:c||cat||'altro',al:[],x:''});touch(id);drafts[id]=o;
    F.setDoc(D('quaderni',k,'codex',id),o).catch(()=>{});if(st==='pub')st='';q='';$('#cxq').value='';if(cat&&cat!==o.c)cat=o.c;
    sel=null;select(id);const f=ED.querySelector(t?'.tx':'.tt');if(f)f.focus();return id}
  root.addEventListener('input',e=>{const t=e.target;
    if(t.id==='cxq'){q=t.value.trim();const all=[...items().values()];renderSide(all);renderList(all);return}
    if(!ED.contains(t)||t.type==='file'||!sel)return;
    if(t.tagName==='TEXTAREA')(t.classList.contains('nx')?growN:growT)(t);dirty=1;save();preview()});
  root.addEventListener('change',async e=>{const t=e.target;if(!ED.contains(t)||!sel)return;const id=sel;
    if(t.classList.contains('ca')){dirty=1;if(cat&&!q)cat=t.value;flush();save();return}
    if(t.classList.contains('fi')&&t.files[0]){const it=items().get(id);if(!it)return;try{const img=await shrink(t.files[0]);t.value='';flush();
      write(it,clean(Object.assign({},it.e,{img}))).then(()=>{mark('salvato');render()}).catch(()=>mark('non salvato'));render()}catch(x){mark('immagine non valida')}}});
  root.addEventListener('click',async e=>{const t=e.target,k=getKey();
    const sb=t.closest('.cxst button');if(sb){st=sb.dataset.st;render();return}
    const mb=t.closest('#cxmode button');if(mb){mode=mb.dataset.m;try{localStorage.setItem('eco-cxm-mode',mode)}catch(x){}render();return}
    const cb=t.closest('.cxcats button');if(cb){cat=cb.dataset.c;q='';$('#cxq').value='';render();return}
    const rw=t.closest('.cxrow');if(rw){select(rw.dataset.id);return}
    if(t.closest('#cxnew')){newEntry('');return}
    const ob=t.closest('[data-orf]');if(ob){newEntry(ob.dataset.orf);return}
    const ig=t.closest('[data-ign]');if(ig&&k){ign.add(norm(ig.dataset.ign));F.setDoc(D('quaderni',k,'meta','codex'),{ign:[...ign]},{merge:true}).catch(()=>{});render();return}
    if(t.closest('[data-unign]')&&k){ign=new Set();F.setDoc(D('quaderni',k,'meta','codex'),{ign:[]},{merge:true}).catch(()=>{});render();return}
    const dt=t.closest('#cxorf details > summary');if(dt){fdOpen=!dt.parentNode.open;return}
    const pa=t.closest('.cxpv a[data-v]');if(pa){e.preventDefault();select(pa.dataset.v);return}
    if(!sel)return;const id=sel,it=items().get(id);if(!it)return;
    if(t.closest('.ntadd')){addNote();return}
    const nd=t.closest('.ntdel');if(nd){if(!nd.classList.contains('armed')){nd.classList.add('armed');nd.textContent='Conferma';setTimeout(()=>{nd.classList.remove('armed');nd.textContent='Togli'},3500);return}
      const k=nd.closest('.nt').dataset.k;nd.closest('.nt').remove();flush();const cur=items().get(id);write(cur,clean(Object.assign({},cur.e,{nt:(cur.e.nt||[]).filter(n=>n.k!==k)}))).then(()=>{mark('salvato');render()}).catch(()=>mark('non salvato'));render();return}
    if(t.closest('.rmi')){flush();write(it,clean(Object.assign({},it.e,{img:''}))).then(render).catch(()=>{});render();return}
    if(t.closest('.cxsv')){flush();const cur=items().get(id);touch(id);
      if(cur.st==='pub'){if(!k)return;const o=clean(pub[id]);delete o.rv;drafts[id]=o;delete pub[id];render();
        await F.setDoc(D('quaderni',k,'codex',id),o).catch(()=>{});F.deleteDoc(D('codex',id)).catch(()=>{})}
      else{const o=clean(Object.assign({},cur.e,{rv:Date.now()}));pub[id]=o;delete drafts[id];render();
        await F.setDoc(D('codex',id),o).catch(()=>{});if(k)F.deleteDoc(D('quaderni',k,'codex',id)).catch(()=>{})}
      return}
    if(t.closest('.cxzoom')){flush();const cur=items().get(id);if(cur&&window.__scena){window.__scena.fromCodex(cur.id,{z:true});const b=t.closest('.cxzoom'),o=b.textContent;b.textContent='A schermo intero sul tablet';setTimeout(()=>{b.textContent=o},2000)}return}
    if(t.closest('.cxmap')){flush();location.hash='mappa/'+id;return}
    if(t.closest('.cxshow')){flush();const cur=items().get(id);if(cur&&window.__scena){window.__scena.fromCodex(cur.id);const b=t.closest('.cxshow'),o=b.textContent;b.textContent='Mostrata al tavolo';setTimeout(()=>{b.textContent=o},2000)}return}
    if(t.closest('.cxdel')){const b=t.closest('.cxdel');
      if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Conferma';setTimeout(()=>{b.classList.remove('armed');b.textContent='Elimina'},3500);return}
      b.classList.remove('armed');clearTimeout(timer);timer=0;touch(id);delete pub[id];delete drafts[id];sel=null;F.deleteDoc(D('codex',id)).catch(()=>{});
      if(k){F.deleteDoc(D('quaderni',k,'codex',id)).catch(()=>{});if(seeds.some(s=>s.id===id)){via.add(id);F.setDoc(D('quaderni',k,'meta','codex'),{via:[...via]},{merge:true}).catch(()=>{})}}
      try{history.replaceState(null,'','#codex')}catch(x){}render()}});

  // sotto ogni riassunto: quali nomi diventano link, quali sono ancora bozze, quali non hanno voce
  let hintT=0;
  function sesHints(){const all=[...items().values()],aix=index(all.map(asE)),k=getKey(),pix=pubIx();
    document.querySelectorAll('#slist .ss').forEach(a=>{const rs=a.querySelector('.rs'),sb=a.querySelector('.sb');if(!rs||!sb)return;const sid=a.dataset.id;
    let h=a.querySelector('.cxh');if(!h){h=document.createElement('div');h.className='cxh';sb.appendChild(h)}
    let pv=a.querySelector('.cxpvs');if(!pv){pv=document.createElement('div');pv.className='cxpvs';sb.appendChild(pv)}
    const ids=cited(rs.value,aix),x0=(ses.find(z=>z.id===sid)||{}).n||0;
    const pb=ids.filter(id=>pub[id]),dr=ids.filter(id=>!pub[id]),f=k?findNames(all,[{k:'s',sid,n:x0,f:'rs',t:rs.value}]):{ex:[],fd:[]};
    let x='';
    const hb=(id,cl,t)=>'<span class="hb"><button type="button" class="'+cl+'" data-cxgo="'+esc(id)+'">'+esc(t)+'</button>'+(k||cl==='pub'?'<button type="button" class="'+cl+'" data-cxnote="'+esc(id)+'|'+esc(sid)+'" title="Aggiungi a questa voce un appunto per questa sessione">+</button>':'')+'</span>';
    if(pb.length)x+='<span>Link per i giocatori:</span>'+pb.map(id=>hb(id,'pub',pub[id].t)).join('');
    if(dr.length)x+='<span>Ancora bozze:</span>'+dr.map(id=>hb(id,'dr',items().get(id).e.t)).join('');
    if(f.ex.length)x+='<span>Da creare:</span>'+f.ex.map(o=>'<button type="button" class="ex" data-cxnew="'+esc(o.w)+'">'+esc(o.w)+'</button>').join('');
    if(f.fd.length)x+='<span>Senza voce:</span>'+f.fd.map(o=>'<span class="hb"><button type="button" data-cxnew="'+esc(o.w)+'">'+esc(o.w)+'</button><button type="button" data-ign="'+esc(o.w)+'" title="Non è un nome da Codex">×</button></span>').join('');
    const op=pvOpen.has(sid);x+='<button type="button" class="pvb" data-pvs="'+esc(sid)+'" aria-expanded="'+op+'">'+(op?'Chiudi l’anteprima':'Come lo leggono i giocatori')+'</button>';
    if(h.innerHTML!==x)h.innerHTML=x;h.hidden=false;
    pv.hidden=!op;if(op){const y=paras(rs.value,p=>rich(p,pix,{all:aix}));if(pv.innerHTML!==y)pv.innerHTML=y||'<p class="cxmsg">Ancora nessun testo.</p>'}})}
  window.__cxSesHint=sesHints;
  document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('#slist .rs')){clearTimeout(hintT);hintT=setTimeout(sesHints,400)}});
  // dal nome al punto esatto del testo in cui è scritto
  function caretY(ta,pos){const cs=getComputedStyle(ta),d=document.createElement('div');
    ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','paddingTop','paddingLeft','paddingRight','borderTopWidth','borderLeftWidth','boxSizing'].forEach(k=>{d.style[k]=cs[k]});
    Object.assign(d.style,{position:'absolute',visibility:'hidden',whiteSpace:'pre-wrap',wordWrap:'break-word',width:ta.offsetWidth+'px',left:'-9999px',top:'0'});
    d.textContent=ta.value.slice(0,pos);const sp=document.createElement('span');sp.textContent='\u200b';d.appendChild(sp);document.body.appendChild(d);const y=sp.offsetTop;d.remove();return y}
  function jump(v){const p=v.split('|');if(p[0]==='e'){location.hash='codex/'+encodeURIComponent(p[1]);return}
    const sid=p[1],f=p[2],i=+p[3]||0,len=+p[4]||0;location.hash='sessioni';
    setTimeout(()=>{const a=document.querySelector('#slist .ss[data-id="'+CSS.escape(sid)+'"]');if(!a)return;
      if(a.classList.contains('closed'))a.querySelector('.tg2').click();
      setTimeout(()=>{const ta=a.querySelector(f==='pr'?'.pr':f==='md'?'.mods textarea, .mods input':'.rs');if(!ta){a.scrollIntoView({block:'start',behavior:'smooth'});return}
        ta.focus({preventScroll:true});if(f!=='md')ta.setSelectionRange(i,i+len);
        const y=f==='md'?0:caretY(ta,i);window.scrollTo({top:ta.getBoundingClientRect().top+scrollY+y-170,behavior:'smooth'});
        ta.classList.add('flash');setTimeout(()=>ta.classList.remove('flash'),1800)},80)},60)}
  document.addEventListener('click',e=>{const g=e.target.closest('[data-cxgo]'),n=e.target.closest('[data-cxnew]'),an=e.target.closest('[data-cxnote]'),jp=e.target.closest('[data-jump]'),pvb=e.target.closest('[data-pvs]'),ig=e.target.closest('#slist [data-ign]');
    if(jp){jump(jp.dataset.jump);return}
    if(pvb){const id=pvb.dataset.pvs;pvOpen.has(id)?pvOpen.delete(id):pvOpen.add(id);sesHints();return}
    if(ig){const k=getKey();if(k){ign.add(norm(ig.dataset.ign));F.setDoc(D('quaderni',k,'meta','codex'),{ign:[...ign]},{merge:true}).catch(()=>{});render()}return}
    if(an){const [id,sid]=an.dataset.cxnote.split('|');pendNote=sid;if(location.hash==='#codex/'+encodeURIComponent(id)){select(id);addNote(pendNote);pendNote=null}else location.hash='codex/'+encodeURIComponent(id);return}
    if(g){location.hash='codex/'+encodeURIComponent(g.dataset.cxgo);return}
    if(n){const id=newEntry(n.dataset.cxnew);if(id)location.hash='codex/'+encodeURIComponent(id)}});
  addEventListener('eco-pane',e=>{const d=e.detail||{};if(d.p!=='codex')return;
    if(d.arg){const id=decodeURIComponent(d.arg);if(items().has(id)){sel===id?render():select(id);want=null;if(pendNote!==null){addNote(pendNote);pendNote=null}}else want=id}
    render()});
  const tryWant=()=>{if(want&&items().has(want)){const w=want;want=null;select(w);if(pendNote!==null){addNote(pendNote);pendNote=null}}};

  fetch('codex-bozze.json').then(r=>r.ok?r.json():[]).then(j=>{seeds=(Array.isArray(j)?j:[]).filter(s=>s&&s.id&&s.t);tryWant();render()}).catch(()=>{});
  F.onSnapshot(Cl('codex'),qs=>{const n={};qs.docs.forEach(d=>{n[d.id]=d.data()});pub=merge(n,pub);tryWant();render()},()=>{});
  F.onSnapshot(Cl('sessioni'),qs=>{ses=qs.docs.map(d=>Object.assign({id:d.id},d.data()));render()},()=>{});
  function keyed(){const k=getKey();if(unD)unD();if(unM)unM();unD=unM=null;drafts={};via=new Set();
    if(k){unD=F.onSnapshot(Cl('quaderni',k,'codex'),qs=>{const n={};qs.docs.forEach(d=>{n[d.id]=d.data()});drafts=merge(n,drafts);tryWant();render()},()=>{});
      unM=F.onSnapshot(D('quaderni',k,'meta','codex'),s=>{via=new Set(s.exists()&&s.data().via||[]);ign=new Set(s.exists()&&s.data().ign||[]);render()},()=>{})}
    render()}
  onKey(keyed);keyed();
  const h=location.hash.slice(1).split('/');if(h[0]==='codex'&&h[1])want=decodeURIComponent(h[1]);
}
