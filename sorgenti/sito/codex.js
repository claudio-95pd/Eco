// il Codex: quello che i personaggi sanno del mondo. Il master lo scrive, lo svela un pezzo alla volta;
// i nomi delle voci svelate diventano link nelle cronache, nei messaggi e nelle altre voci
export const CATS=[['luoghi','Luoghi'],['personaggi','Personaggi'],['fazioni','Fazioni'],['fede','Fede'],['magia','Magia'],['storia','Storia'],['oggetti','Oggetti'],['altro','Altro']];
const CN={};CATS.forEach(c=>{CN[c[0]]=c[1]});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ART=/^(?:(?:il|lo|la|i|gli|le)\s+|l[’']\s*)/i;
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
export function link(txt,ix,skip){txt=String(txt==null?'':txt);if(!ix||!ix.re)return esc(txt);
  const out=[],used=new Set();let last=0,m;ix.re.lastIndex=0;
  while((m=ix.re.exec(txt))){const w=m[2],s=m.index+m[1].length,id=ix.map.get(norm(w));
    if(!id||id===skip||used.has(id))continue;used.add(id);
    out.push(esc(txt.slice(last,s)),'<a class="cxl" data-a="cx" data-v="'+esc(id)+'" role="link" tabindex="0">'+esc(w)+'</a>');last=s+w.length}
  out.push(esc(txt.slice(last)));return out.join('')}
export const sentences=t=>(String(t||'').match(/[^.!?…\n]+[.!?…]*["»”)]*/g)||[]).map(x=>x.trim()).filter(x=>x.length>2);
const hits=(re,t)=>{if(!re)return false;re.lastIndex=0;return re.test(t)};
export function mentions(e,ses){const re=index([e]).re,out=[];if(!re)return out;
  ses.forEach(s=>sentences(s.riassunto).forEach(q=>{if(hits(re,q))out.push({s,q})}));return out}
const paras=(t,f)=>String(t||'').trim().split(/\n\s*\n/).filter(p=>p.trim()).map(p=>'<p>'+f(p.trim()).replace(/\n/g,'<br>')+'</p>').join('');
const first=t=>{const s=sentences(t)[0]||'';return s.length>110?s.slice(0,107).replace(/\s+\S*$/,'')+'…':s};
const sesName=s=>(s.titolo||('Sessione '+(s.n||''))).trim();

// ---------------------------------------------------------------- sulla scheda di un giocatore
export function giocatore({F,db,code,E,LS}){
  const SK='eco-cx-'+code;let seen=new Set();try{JSON.parse(LS.g(SK)||'[]').forEach(x=>seen.add(x))}catch(e){}
  const keep=()=>LS.s(SK,JSON.stringify([...seen].slice(-500)));
  let L=[],by={},ix=index([]),ses=[],stack=[],q='',cat='',loaded=false,fresh=[],ft=0;
  // le voci svelate insieme arrivano in un solo avviso
  function announce(){const f=fresh.map(id=>by[id]).filter(Boolean);fresh=[];if(!f.length||!ov.hidden)return;
    E.say({rows:[{big:'✦',cls:'acc',l:f.length===1?esc(f[0].t):f.length+' nuove voci',s:'nel Codex'}],btns:[{t:'Leggi',a:'cx',v:f.length===1?f[0].id:''}],ms:7000})}
  const st=document.createElement('style');st.textContent=`
.cxl{color:var(--accent);text-decoration:underline;text-decoration-color:var(--accentL);text-decoration-thickness:1px;text-underline-offset:3px;cursor:pointer}
#cxc .cxk{display:flex;flex-direction:column}
#cxc .cxi{display:flex;align-items:baseline;gap:10px;padding:9px 0;border-top:1px solid var(--line);text-align:left;width:100%}
#cxc .cxi:first-child{border-top:0;padding-top:2px}
#cxc .cxi b{flex:1;min-width:0;font-family:var(--display);font-weight:400;font-size:18px;line-height:1.2}
#cxc .cxi small{color:var(--muted);font-size:13px;white-space:nowrap}
#cxc .cxi.nw b{color:var(--accent)}
#cxc .cxo{display:block;width:100%;margin-top:10px}
#cxc .cxn{font-size:13px;color:var(--accent);white-space:nowrap}
#cx{position:fixed;left:0;top:0;right:0;bottom:0;z-index:71;background:var(--bg);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;animation:cxin .24s cubic-bezier(.22,.8,.24,1)}
#cx[hidden]{display:none}
@keyframes cxin{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#cx{animation:none}}
#cx .cxh{position:sticky;top:0;z-index:2;display:grid;grid-template-columns:48px minmax(0,1fr) 48px;align-items:center;padding:calc(6px + env(safe-area-inset-top,0px)) 6px 6px;background:var(--hdr);border-bottom:1px solid var(--line)}
#cx .cxh h2{text-align:center;font-size:20px;color:var(--accent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#cx .cxb{width:48px;height:42px;font-size:26px;line-height:1;color:var(--muted);border-radius:var(--r);text-align:center}
#cx .cxw{max-width:640px;margin:0 auto;padding:16px 16px calc(70px + env(safe-area-inset-bottom,0px))}
#cxq{width:100%;font-size:17px;padding:11px 13px;border-radius:var(--r);border:1px solid var(--line);background:var(--s2);-webkit-appearance:none;appearance:none}
#cxq:focus{outline:none;border-color:var(--accent)}
#cx .cxcats{display:flex;gap:6px;overflow-x:auto;margin:12px -16px 2px;padding:0 16px 4px;scrollbar-width:none}
#cx .cxcats::-webkit-scrollbar{display:none}
#cx .cxcats button{flex:none;font-size:14.5px;padding:7px 13px;border-radius:20px;border:1px solid var(--line);color:var(--muted);background:var(--s2)}
#cx .cxcats button.on{color:var(--accent);border-color:var(--accent)}
#cx .cxg{font-size:15px;color:var(--muted);margin:20px 0 2px}
#cx .cxr{display:block;width:100%;text-align:left;padding:11px 0;border-top:1px solid var(--line)}
#cx .cxg+.cxr{border-top:0}
#cx .cxr b{display:block;font-family:var(--display);font-weight:400;font-size:19px;line-height:1.2;color:var(--ink)}
#cx .cxr small{display:block;color:var(--muted);font-size:14px;line-height:1.35;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#cx .cxr.nw b::after{content:'';display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--accent);margin-left:9px;vertical-align:3px}
#cx .cx0{color:var(--muted);padding:26px 0;text-align:center}
#cx .cxe h1{font-size:34px;line-height:1.08;color:var(--accent)}
#cx .cxm{color:var(--muted);font-size:14.5px;margin-top:7px;line-height:1.4}
#cx .cxe img{display:block;width:100%;border-radius:var(--r);border:1px solid var(--line);margin:18px 0 0;cursor:zoom-in}
#cx .cxt{margin-top:18px}
#cx .cxt p{font-size:17px;line-height:1.62;margin:0 0 13px;max-width:62ch}
#cx .cxx{margin-top:26px;border-top:1px solid var(--line);padding-top:14px}
#cx .cxx h3{font-size:17px;color:var(--muted);margin-bottom:10px}
#cx blockquote{margin:0 0 14px;padding:0 0 0 12px;border-left:2px solid var(--accentL);font-size:16px;line-height:1.5}
#cx blockquote cite{display:block;font-style:normal;color:var(--muted);font-size:13px;margin-top:4px}
#cx .cxj{display:flex;flex-wrap:wrap;gap:7px}
#cx .cxj button{font-size:15px;padding:7px 13px;border-radius:20px;border:1px solid var(--line);background:var(--s2)}
#cxv{position:fixed;left:0;top:0;right:0;bottom:0;z-index:95;background:rgba(0,0,0,.93);display:flex;align-items:center;justify-content:center;padding:14px}
#cxv img{max-width:100%;max-height:100%;border-radius:6px}`;
  document.head.appendChild(st);
  const ov=document.createElement('div');ov.id='cx';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Codex');document.body.appendChild(ov);

  window.__cxLink=t=>link(t,ix);
  const pubSes=()=>ses.filter(s=>(s.riassunto||'').trim()).sort((a,b)=>(b.n||0)-(a.n||0));
  const isNew=e=>!seen.has(e.id);
  const curSec=()=>E.S().tab==='storia'?document.getElementById('s-storia'):null;

  // la carta nella scheda Storia
  function cardHTML(){if(!L.length)return '';
    const nw=L.filter(isNew).sort((a,b)=>(b.rv||0)-(a.rv||0)),rec=(nw.length?nw:L.slice().sort((a,b)=>(b.rv||0)-(a.rv||0))).slice(0,3);
    const h='<div class="cxk">'+rec.map(e=>'<button class="cxi'+(isNew(e)?' nw':'')+'" data-a="cx" data-v="'+esc(e.id)+'"><b>'+esc(e.t)+'</b><small>'+esc(CN[e.c]||'')+'</small></button>').join('')+'</div>'+
      '<button class="btn cxo" data-a="cx" data-v="">Sfoglia il Codex · '+L.length+(L.length===1?' voce':' voci')+'</button>';
    return E.card('Codex',h,{id:'cxc',x:nw.length?'<span class="cxn">'+nw.length+(nw.length===1?' nuova':' nuove')+'</span>':''})}
  function placeCard(sec){const el=document.getElementById('cxc'),h=cardHTML();
    if(el){if(h)el.outerHTML=h;else el.remove();return}
    if(!h||!sec)return;const a=sec.querySelector('#cron')||sec.querySelector('#msg');
    if(a)a.insertAdjacentHTML('afterend',h);else sec.insertAdjacentHTML('afterbegin',h)}
  // i testi già a schermo prendono i nuovi link senza ridisegnare la scheda (gli appunti restano dove sono)
  function relink(){document.querySelectorAll('#cron .ct,#msg .mt').forEach(el=>{const t=el.textContent,h=link(t,ix);if(el.innerHTML!==h)el.innerHTML=h})}
  const prev=window.__ecoExtra;
  window.__ecoExtra=(t,sec)=>{if(prev)prev(t,sec);if(t==='storia'){placeCard(sec);relink()}};

  // la pagina del Codex
  function listHTML(){const qq=norm(q);let l=L.filter(e=>!cat||e.c===cat);
    if(qq){l=l.filter(e=>norm([e.t].concat(e.al||[]).join(' ')+' '+e.x).includes(qq));
      const sc=e=>norm([e.t].concat(e.al||[]).join(' ')).includes(qq)?0:1;l.sort((a,b)=>sc(a)-sc(b)||a.t.localeCompare(b.t,'it'))}
    if(!l.length)return '<p class="cx0">'+(qq?'Nessuna voce con «'+esc(q)+'».':'Ancora niente qui.')+'</p>';
    const row=e=>'<button class="cxr'+(isNew(e)?' nw':'')+'" data-a="cx" data-v="'+esc(e.id)+'"><b>'+esc(e.t)+'</b><small>'+esc(first(e.x))+'</small></button>';
    if(qq||cat)return l.map(row).join('');
    return CATS.map(c=>{const g=l.filter(e=>e.c===c[0]);return g.length?'<h3 class="cxg">'+c[1]+'</h3>'+g.map(row).join(''):''}).join('')+
      (l.some(e=>!CN[e.c])?'<h3 class="cxg">Altro</h3>'+l.filter(e=>!CN[e.c]).map(row).join(''):'')}
  function entryHTML(e){const ms=mentions(e,pubSes()).slice(0,8),re=index([e]).re;
    const back=L.filter(o=>o.id!==e.id&&hits(re,o.x));
    let h='<article class="cxe"><h1>'+esc(e.t)+'</h1><p class="cxm">'+esc(CN[e.c]||'Altro')+((e.al||[]).length?'<br>Altri nomi: '+esc(e.al.join(', ')):'')+'</p>';
    if(e.img&&/^data:image\//.test(e.img))h+='<img alt="" id="cximg">';
    h+='<div class="cxt">'+paras(e.x,p=>link(p,ix,e.id))+'</div>';
    if(ms.length)h+='<div class="cxx"><h3>Nelle cronache</h3>'+ms.map(m=>'<blockquote>'+link(m.q,ix,e.id)+'<cite>'+esc(sesName(m.s))+'</cite></blockquote>').join('')+'</div>';
    if(back.length)h+='<div class="cxx"><h3>Se ne parla anche in</h3><div class="cxj">'+back.map(o=>'<button data-a="cx" data-v="'+esc(o.id)+'">'+esc(o.t)+'</button>').join('')+'</div></div>';
    return h+'</article>'}
  function render(){const top=stack[stack.length-1],e=top&&top!=='*'?by[top]:null;
    let h='<div class="cxh"><button class="cxb" data-a="cxback" aria-label="Indietro">‹</button><h2>Codex</h2><button class="cxb" data-a="cxclose" aria-label="Chiudi">✕</button></div><div class="cxw">';
    if(e)h+=entryHTML(e);
    else h+='<input id="cxq" type="search" placeholder="Cerca un nome, un luogo…" autocomplete="off" aria-label="Cerca nel Codex" value="'+esc(q)+'"><div class="cxcats">'+
      [['','Tutto']].concat(CATS.filter(c=>L.some(x=>x.c===c[0]))).map(c=>'<button data-a="cxcat" data-v="'+c[0]+'"'+(cat===c[0]?' class="on"':'')+'>'+c[1]+'</button>').join('')+'</div><div id="cxlst">'+listHTML()+'</div>';
    ov.innerHTML=h+'</div>';
    const im=ov.querySelector('#cximg');if(im&&e){im.src=e.img;im.onclick=()=>{const v=document.createElement('div');v.id='cxv';v.innerHTML='<img alt="">';v.querySelector('img').src=e.img;v.addEventListener('click',()=>v.remove());document.body.appendChild(v)}}}
  function show(v){if(ov.hidden){ov.hidden=false;stack=[];const t=document.getElementById('toast');if(t)t.classList.remove('on')}
    if(v!=='*'&&!by[v])v='*';
    stack.push(v);try{history.pushState({cx:stack.length},'')}catch(x){}
    if(v!=='*'){seen.add(v);keep()}
    render();ov.scrollTop=0}
  function hide(){if(ov.hidden)return;ov.hidden=true;stack=[];ov.innerHTML='';placeCard(curSec());if(window.__ecoBadge)window.__ecoBadge()}
  addEventListener('popstate',e=>{if(ov.hidden)return;const n=(e.state&&e.state.cx)||0;stack=stack.slice(0,n);if(!stack.length)hide();else{render();ov.scrollTop=0}});
  E.ACT.cx=v=>show(v||'*');
  E.ACT.cxback=()=>{if(history.state&&history.state.cx)history.back();else hide()};
  E.ACT.cxclose=()=>{const n=history.state&&history.state.cx;if(n)history.go(-n);else hide()};
  E.ACT.cxcat=v=>{cat=v||'';render()};
  ov.addEventListener('input',e=>{if(e.target.id==='cxq'){q=e.target.value;const l=ov.querySelector('#cxlst');if(l)l.innerHTML=listHTML()}});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)E.ACT.cxclose();
    if((e.key==='Enter'||e.key===' ')&&e.target.classList&&e.target.classList.contains('cxl')){e.preventDefault();e.target.click()}});

  F.onSnapshot(F.collection(db,'tavoli',code,'codex'),qs=>{
    const had=new Set(L.map(e=>e.id));
    L=qs.docs.map(d=>Object.assign({},d.data(),{id:d.id})).filter(e=>e.t&&String(e.t).trim());
    L.sort((a,b)=>a.t.localeCompare(b.t,'it'));by={};L.forEach(e=>{by[e.id]=e});ix=index(L);
    window.__cxNewest=Math.max(0,...L.map(e=>e.rv||0));
    if(loaded)L.forEach(e=>{if(!had.has(e.id)&&isNew(e)&&fresh.indexOf(e.id)<0)fresh.push(e.id)});loaded=true;
    if(fresh.length){clearTimeout(ft);ft=setTimeout(announce,900)}
    placeCard(curSec());relink();if(window.__ecoBadge)window.__ecoBadge();
    if(!ov.hidden){const top=stack[stack.length-1];if(top!=='*'&&!by[top]){stack[stack.length-1]='*'}const y=ov.scrollTop,f=document.activeElement&&document.activeElement.id==='cxq';
      if(f){const l=ov.querySelector('#cxlst');if(l)l.innerHTML=listHTML()}else{render();ov.scrollTop=y}}
  },()=>{});
  F.onSnapshot(F.collection(db,'tavoli',code,'sessioni'),qs=>{ses=qs.docs.map(d=>Object.assign({id:d.id},d.data()))},()=>{});
}

// ---------------------------------------------------------------- sulla pagina del master
export function master({F,db,table,getKey,onKey}){
  const $=s=>document.querySelector(s);
  const D=(...p)=>F.doc(db,'tavoli',table,...p),Cl=(...p)=>F.collection(db,'tavoli',table,...p);
  let pub={},drafts={},seeds=[],via=new Set(),ses=[],open_=new Set(),dirty={},timers={},q='',filt='',unD=null,unM=null;
  // finché una scrittura locale non torna indietro dal server, vale la versione locale
  const hold={},held=id=>hold[id]&&Date.now()-hold[id]<4000,touch=id=>{hold[id]=Date.now()};
  const merge=(n,cur)=>{Object.keys(hold).forEach(id=>{if(held(id)){if(cur[id])n[id]=cur[id];else delete n[id]}});return n};
  const css=document.createElement('style');css.textContent=`
#cxm .sh select{font:inherit;font-size:15px;background:#0e1217;color:var(--ink);border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:9px 10px}
#cxm .sh .cnt{font-size:14px;color:var(--muted);margin-right:auto}
#cxm .sh h2{margin-right:0}
.cxa{background:#12161b;border:1px solid rgba(255,255,255,.09);border-radius:10px;margin-bottom:8px}
.cxa.open{border-color:rgba(227,199,122,.35)}
.cxrw{display:flex;align-items:center;gap:10px;padding:7px 10px}
.cxtg{width:34px;height:34px;flex:none;border-radius:8px;border:0;background:none;color:#e3c77a;font-size:16px;cursor:pointer}
.cxnm{flex:1;min-width:0;cursor:pointer}.cxnm b{display:block;font:700 18px "Alegreya SC",Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cxnm small{display:block;color:var(--muted);font-size:13px}
.pl{font-size:12.5px;padding:3px 10px;border-radius:20px;border:1px solid rgba(255,255,255,.15);color:var(--muted);white-space:nowrap}
.pl.pub{color:var(--good);border-color:rgba(143,207,154,.5)}
.cxrw .bt{padding:7px 12px;font-size:14px;min-width:96px}
.cxed{display:none;grid-template-columns:minmax(0,1fr) minmax(0,1.7fr);gap:14px;padding:4px 14px 14px}
.cxa.open .cxed{display:grid}
.cxf{display:flex;flex-direction:column;gap:12px}
.cxed input,.cxed select{font:inherit;font-size:16px;color:var(--ink);background:#0e1217;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:9px 11px;width:100%}
.cxed input:focus,.cxed select:focus{outline:none;border-color:#e3c77a}
.cxim{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.cxim img{max-width:100%;max-height:150px;border-radius:8px;display:block;flex-basis:100%;width:auto}
.cxft{grid-column:1/-1;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cxft .note{flex:1;font-size:13px;color:var(--muted)}.cxft .sv{font-size:13px;color:var(--muted)}
.cxft .cxdel.armed{border-color:var(--danger);color:var(--danger)}
.cxorf{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 14px}
.cxorf>span{font-size:14px;color:var(--muted);margin-right:4px}
.cxorf button{font:inherit;font-size:14px;color:var(--ink);background:none;border:1px dashed rgba(227,199,122,.5);border-radius:20px;padding:5px 11px;cursor:pointer}
.cxorf button small{color:var(--muted);margin-left:4px}
.cxorf button:hover{border-style:solid}
.cxmsg{font-size:14px;color:var(--muted);margin:0 0 12px}
@media(max-width:900px){.cxed{grid-template-columns:minmax(0,1fr)}.cxrw .bt{min-width:0}}`;
  document.head.appendChild(css);
  const S=document.createElement('section');S.className='ses';S.id='cxm';
  S.innerHTML='<div class="sh"><h2>Codex</h2><span class="cnt" id="cxcnt"></span><input id="cxq" type="search" placeholder="Cerca" aria-label="Cerca nel Codex"><select id="cxf" aria-label="Quali voci"><option value="">Tutte le voci</option><option value="pub">Svelate</option><option value="draft">Bozze</option>'+CATS.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select><button class="bt gold" id="cxnew" type="button">Nuova voce</button></div><p class="cxmsg" id="cxmsg"></p><div class="cxorf" id="cxorf"></div><div id="cxlist"></div>';
  ($('#ses')||$('#grid')).after(S);

  function items(){const m=new Map();
    Object.keys(pub).forEach(id=>m.set(id,{id,e:pub[id],st:'pub'}));
    if(getKey()){Object.keys(drafts).forEach(id=>{if(!m.has(id))m.set(id,{id,e:drafts[id],st:'draft'})});
      seeds.forEach(s=>{if(!m.has(s.id)&&!via.has(s.id))m.set(s.id,{id:s.id,e:s,st:'seed'})})}
    return m}
  const clean=o=>{const r={};['t','c','al','x','img','rv'].forEach(k=>{if(o[k]!==undefined&&o[k]!==null&&o[k]!=='')r[k]=o[k]});r.al=r.al||[];r.x=r.x||'';r.t=r.t||'';r.c=r.c||'altro';r.at=Date.now();return r};
  const pubSes=()=>ses.filter(s=>(s.riassunto||'').trim()).sort((a,b)=>(a.n||0)-(b.n||0));
  function cites(e){const re=index([e]).re;if(!re)return [];return pubSes().filter(s=>sentences(s.riassunto).some(x=>hits(re,x)))}
  const STOP=new Set('Sessione Sessioni PF PG PNG CA CD DM GM Master Round Tiro Turno Dopo Poi Ma Il La Lo Le Gli Un Una Uno Quando Mentre In Con Per Da Di Del Della Dei Nel Nella Al Alla Sul Sulla Non Che Chi Come Dove Se Così Anche Infine Allora Intanto Nessuno Tutti Tutto Questo Questa Quello Quella Ci Si Vi Ne Lì Là Qui Qua Ora Oggi Ieri Domani Mai Già Eppure Però Quindi Inoltre Arrivati Giunti'.split(' '));
  function orphans(all){const known=new Set();all.forEach(it=>names(it.e).forEach(n=>known.add(norm(n))));
    const parts=new Set();known.forEach(k=>{if(k.indexOf(' ')>0)k.split(' ').forEach(w=>{if(w.length>=4)parts.add(w)})});
    const cnt=new Map();
    pubSes().forEach(s=>sentences(s.riassunto).forEach(t=>{const start=t.search(/\p{L}/u);
      const re=/(^|[^\p{L}\p{N}])(\p{Lu}[\p{L}'’-]*(?:\s+(?:(?:di|de|del|della|dei|degli|delle|da|dal|dalla)\s+)?\p{Lu}[\p{L}'’-]*)*)/gu;let m;
      while((m=re.exec(t))){const at=m.index+m[1].length;let w=m[2].replace(/['’-]+$/,'');const multi=/\s/.test(w);
        if(at===start&&!multi)continue;
        w=w.replace(ART,'').trim();const ws=w.split(/\s+/);while(ws.length&&STOP.has(ws[0]))ws.shift();w=ws.join(' ');
        if(w.length<3||STOP.has(w)||/^\p{Lu}+$/u.test(w))continue;
        const k=norm(w);if(known.has(k)||parts.has(k))continue;cnt.set(w,(cnt.get(w)||0)+1)}}));
    return [...cnt].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'it')).slice(0,14)}
  function grow(t){t.style.height='auto';t.style.height=Math.max(150,t.scrollHeight+2)+'px'}
  function art(id){const a=document.createElement('article');a.className='cxa';a.dataset.id=id;
    a.innerHTML='<div class="cxrw"><button class="cxtg" type="button" aria-label="Apri o chiudi">▸</button><div class="cxnm"><b></b><small></small></div><span class="pl"></span><button class="bt cxsv" type="button"></button></div>'+
      '<div class="cxed"><div class="cxf"><label class="fl"><span>Titolo</span><input class="ti" autocomplete="off"></label><label class="fl"><span>Categoria</span><select class="ca">'+CATS.map(c=>'<option value="'+c[0]+'">'+c[1]+'</option>').join('')+'</select></label>'+
      '<label class="fl"><span>Altri nomi<small>separati da virgole</small></span><input class="al" autocomplete="off"></label><div class="fl"><span>Immagine<small>facoltativa</small></span><div class="cxim"><span class="pv"></span><label class="bt" style="cursor:pointer">Scegli<input type="file" accept="image/*" class="fi" hidden></label><button class="bt ghost rmi" type="button">Togli</button></div></div></div>'+
      '<label class="fl"><span>Testo<small>quello che sanno i personaggi</small></span><textarea class="tx" placeholder="Cosa si sa, cosa si dice in giro"></textarea></label>'+
      '<div class="cxft"><span class="note"></span><span class="sv"></span><button class="bt cxdel" type="button">Elimina</button></div></div>';
    return a}
  function fill(a,it){const e=it.e,k=getKey(),c=cites(e),o=open_.has(it.id);
    a.querySelector('.cxnm b').textContent=e.t||'Senza titolo';
    a.querySelector('.cxnm small').textContent=(CN[e.c]||'Altro')+(c.length?' · citata in '+c.length+(c.length===1?' cronaca':' cronache'):'');
    const pl=a.querySelector('.pl');pl.className='pl'+(it.st==='pub'?' pub':'');pl.textContent=it.st==='pub'?'svelata':it.st==='seed'?'bozza di partenza':'bozza';
    const sv=a.querySelector('.cxsv');sv.textContent=it.st==='pub'?'Nascondi':'Svela';sv.disabled=it.st==='pub'&&!k;sv.title=sv.disabled?'Serve la parola del master':'';
    a.classList.toggle('open',o);a.querySelector('.cxtg').textContent=o?'▾':'▸';
    if(!o)return;
    const ae=document.activeElement,set=(s,v)=>{const el=a.querySelector(s);if(ae!==el&&!dirty[it.id]&&el.value!==v){el.value=v;if(el.tagName==='TEXTAREA')grow(el)}};
    set('.ti',e.t||'');set('.ca',CN[e.c]?e.c:'altro');set('.al',(e.al||[]).join(', '));set('.tx',e.x||'');
    const pv=a.querySelector('.pv');if(e.img&&/^data:image\//.test(e.img)){if(!pv.querySelector('img')||pv.querySelector('img').src!==e.img){pv.innerHTML='<img alt="">';pv.querySelector('img').src=e.img}}else pv.innerHTML='';
    a.querySelector('.rmi').hidden=!e.img;
    a.querySelector('.note').textContent=c.length?'Citata in: '+c.map(sesName).join(', '):'';
    grow(a.querySelector('.tx'))}
  function render(){const k=getKey(),m=items(),all=[...m.values()],qq=norm(q);
    const np=all.filter(x=>x.st==='pub').length,nd=all.length-np;
    $('#cxcnt').textContent=np+(np===1?' svelata':' svelate')+(k?' · '+nd+(nd===1?' bozza':' bozze'):'');
    $('#cxmsg').textContent=k?'':'Le bozze si vedono e si scrivono con la parola del master. Le voci svelate si possono correggere anche senza.';
    $('#cxmsg').hidden=!!k;
    const orf=k?orphans(all):[];
    $('#cxorf').innerHTML=orf.length?'<span>Nomi nelle cronache senza voce</span>'+orf.map(o=>'<button type="button" data-orf="'+esc(o[0])+'">'+esc(o[0])+(o[1]>1?'<small>'+o[1]+'</small>':'')+'</button>').join(''):'';
    let l=all.filter(it=>(!filt||(filt==='pub'?it.st==='pub':filt==='draft'?it.st!=='pub':it.e.c===filt))&&(!qq||norm([it.e.t].concat(it.e.al||[]).join(' ')+' '+(it.e.x||'')).includes(qq)||open_.has(it.id)));
    l.sort((a,b)=>(a.st==='pub'?0:1)-(b.st==='pub'?0:1)||String(a.e.t||'').localeCompare(String(b.e.t||''),'it'));
    const L=$('#cxlist'),ids=new Set(l.map(x=>x.id));
    [...L.children].forEach(a=>{if(!ids.has(a.dataset.id))a.remove()});
    l.forEach((it,i)=>{let a=L.querySelector('[data-id="'+CSS.escape(it.id)+'"]');if(!a)a=art(it.id);if(L.children[i]!==a)L.insertBefore(a,L.children[i]||null);fill(a,it)})}
  const mark=(id,t)=>{const a=$('#cxlist [data-id="'+CSS.escape(id)+'"]');if(a)a.querySelector('.sv').textContent=t};
  function write(it,o){const k=getKey();
    touch(it.id);if(it.st==='pub'){pub[it.id]=o;return F.setDoc(D('codex',it.id),o)}
    if(!k)return Promise.reject(new Error('parola'));drafts[it.id]=o;it.st='draft';return F.setDoc(D('quaderni',k,'codex',it.id),o)}
  function save(id){clearTimeout(timers[id]);mark(id,'…');timers[id]=setTimeout(()=>{
    const a=$('#cxlist [data-id="'+CSS.escape(id)+'"]'),it=items().get(id);if(!a||!it)return;
    const o=clean(Object.assign({},it.e,{t:a.querySelector('.ti').value.trim(),c:a.querySelector('.ca').value,al:a.querySelector('.al').value.split(',').map(s=>s.trim()).filter(Boolean),x:a.querySelector('.tx').value}));
    write(it,o).then(()=>{dirty[id]=0;mark(id,'salvato');render()}).catch(()=>mark(id,'non salvato'))},700)}
  async function shrink(f){const b=await createImageBitmap(f);let m=1000,q=.74,out='';
    for(let i=0;i<5;i++){const s=Math.min(1,m/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<300000)break;m*=.82;q-=.05}
    return out}
  function newEntry(t){const k=getKey();if(!k){$('#cxmsg').textContent='Per scrivere una voce nuova serve la parola del master.';const p=$('#parola');if(p)p.focus();return}
    const id='v'+rid(),o=clean({t:t||'',c:'altro',al:[],x:''});touch(id);drafts[id]=o;open_.add(id);filt='';q='';$('#cxf').value='';$('#cxq').value='';
    F.setDoc(D('quaderni',k,'codex',id),o).catch(()=>{});render();const ti=$('#cxlist [data-id="'+id+'"] .ti');if(ti){ti.focus();ti.scrollIntoView({block:'center'})}}
  S.addEventListener('input',e=>{const t=e.target;
    if(t.id==='cxq'){q=t.value;render();return}
    const a=t.closest('.cxa');if(!a||t.type==='file')return;if(t.tagName==='TEXTAREA')grow(t);dirty[a.dataset.id]=1;save(a.dataset.id)});
  S.addEventListener('change',async e=>{const t=e.target;
    if(t.id==='cxf'){filt=t.value;render();return}
    const a=t.closest('.cxa');if(!a)return;const id=a.dataset.id;
    if(t.classList.contains('ca')){dirty[id]=1;save(id);return}
    if(t.classList.contains('fi')&&t.files[0]){const it=items().get(id);if(!it)return;try{const img=await shrink(t.files[0]);t.value='';
      write(it,clean(Object.assign({},it.e,{img}))).then(()=>{mark(id,'salvato');render()}).catch(()=>mark(id,'non salvato'));render()}catch(x){mark(id,'immagine non valida')}}});
  S.addEventListener('click',async e=>{const t=e.target,a=t.closest('.cxa'),id=a&&a.dataset.id,k=getKey();
    if(t.id==='cxnew'){newEntry('');return}
    const ob=t.closest('[data-orf]');if(ob){newEntry(ob.dataset.orf);return}
    if(!a)return;const it=items().get(id);if(!it)return;
    if(t.closest('.cxtg')||t.closest('.cxnm')){open_.has(id)?open_.delete(id):open_.add(id);render();return}
    if(t.closest('.rmi')){write(it,clean(Object.assign({},it.e,{img:''}))).then(render).catch(()=>{});render();return}
    if(t.closest('.cxsv')){
      touch(id);if(it.st==='pub'){if(!k)return;const o=clean(pub[id]);delete o.rv;drafts[id]=o;delete pub[id];render();
        await F.setDoc(D('quaderni',k,'codex',id),o).catch(()=>{});F.deleteDoc(D('codex',id)).catch(()=>{})}
      else{const o=clean(Object.assign({},it.e,{rv:Date.now()}));pub[id]=o;delete drafts[id];render();
        await F.setDoc(D('codex',id),o).catch(()=>{});if(k)F.deleteDoc(D('quaderni',k,'codex',id)).catch(()=>{})}
      return}
    if(t.closest('.cxdel')){const b=t.closest('.cxdel');
      if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Conferma';setTimeout(()=>{b.classList.remove('armed');b.textContent='Elimina'},3500);return}
      touch(id);delete pub[id];delete drafts[id];open_.delete(id);F.deleteDoc(D('codex',id)).catch(()=>{});
      if(k){F.deleteDoc(D('quaderni',k,'codex',id)).catch(()=>{});if(seeds.some(s=>s.id===id)){via.add(id);F.setDoc(D('quaderni',k,'meta','codex'),{via:[...via]}).catch(()=>{})}}
      render()}});

  fetch('codex-bozze.json').then(r=>r.ok?r.json():[]).then(j=>{seeds=(Array.isArray(j)?j:[]).filter(s=>s&&s.id&&s.t);render()}).catch(()=>{});
  F.onSnapshot(Cl('codex'),qs=>{const n={};qs.docs.forEach(d=>{n[d.id]=d.data()});pub=merge(n,pub);render()},()=>{});
  F.onSnapshot(Cl('sessioni'),qs=>{ses=qs.docs.map(d=>Object.assign({id:d.id},d.data()));render()},()=>{});
  function keyed(){const k=getKey();if(unD)unD();if(unM)unM();unD=unM=null;drafts={};via=new Set();
    if(k){unD=F.onSnapshot(Cl('quaderni',k,'codex'),qs=>{const n={};qs.docs.forEach(d=>{n[d.id]=d.data()});drafts=merge(n,drafts);render()},()=>{});
      unM=F.onSnapshot(D('quaderni',k,'meta','codex'),s=>{via=new Set(s.exists()&&s.data().via||[]);render()},()=>{})}
    render()}
  onKey(keyed);keyed();
}
