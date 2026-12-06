// la scena al tavolo: il master mostra un luogo o un volto, e lo schermo del tavolo e i telefoni lo mettono in scena.
// Dati pubblici: tavoli/{t}/stato/scena {t,s,img,cx,at} e tavoli/{t}/stato/png {on,t,s,img,cx,at}.
// cx è l'id della voce del Codex solo se è già svelata: così un luogo in bozza si può mostrare senza svelarne la voce.
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const PRONTE=[
  {k:'piazza',t:'Piazza dell’Ordine del Padre',s:'Dorea',img:'scene/piazza.jpg'},
  {k:'strada',t:'La strada per Dorea',s:'Dintorni di Dorea',img:'scene/strada.jpg'},
  {k:'lago',t:'Lago Chiana',s:'Dintorni di Dorea',img:'scene/lago.jpg'},
  {k:'mesina',t:'Le rovine di Mesina',s:'Lago Gran Occhio',img:'scene/mesina.jpg'},
  {k:'oniromante',t:'L’antro dell’oniromante',s:'Dorea',img:'scene/oniromante.jpg'}];
const FACE=c=>c==='personaggi'||c==='mostri';

/* ---------------- il master ---------------- */
export function master({F,db,table}){
  const D=n=>F.doc(db,'tavoli',table,'stato',n);
  let SC=null,PN=null,on=false,q='';
  const cxAll=()=>window.__cxAll?window.__cxAll():[];
  const pubId=t=>{const id=window.__cxFind?window.__cxFind(t):null,e=id&&cxAll().find(x=>x.id===id);return e&&e.st==='pub'?id:''};
  function show(o){const at=Date.now();
    if(o.k==='png')return F.setDoc(D('png'),{on:true,t:o.t||'',s:o.s||'',img:o.img||'',cx:o.cx||'',at}).catch(()=>{});
    return F.setDoc(D('scena'),{t:o.t||'',s:o.s||'',img:o.img||'',cx:o.cx||'',at}).catch(()=>{})}
  function hide(k){if(k==='png')F.setDoc(D('png'),{on:false,at:Date.now()},{merge:true}).catch(()=>{});else F.setDoc(D('scena'),{t:'',s:'',img:'',cx:'',at:Date.now()}).catch(()=>{})}
  function fromCodex(id){const e=cxAll().find(x=>x.id===id);if(!e)return;show({k:FACE(e.c)?'png':'scena',t:e.t,s:e.g||'',img:e.img||'',cx:e.st==='pub'?e.id:''})}
  window.__scena={show,hide,fromCodex};

  const css=document.createElement('style');css.textContent=`
#scn{margin:0 0 18px;padding:4px max(2.4vw,14px) 10px}#scn[hidden]{display:none}
#scn .snow{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-bottom:12px}
@media(max-width:700px){#scn .snow{grid-template-columns:minmax(0,1fr)}}
#scn .scc{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:12px;align-items:center;background:#12161b;border:1px solid rgba(255,255,255,.1);border-radius:11px;padding:9px 10px}
#scn .scc i{width:72px;height:48px;border-radius:7px;background:#1a2029 center/cover}#scn .scc.face i{width:48px;height:60px;justify-self:center;background-position:center 18%}
#scn .scc small{display:block;font-size:12.5px;color:var(--muted)}#scn .scc b{display:block;font:700 17px "Alegreya SC",Georgia,serif;line-height:1.15}#scn .scc span{font-size:13px;color:var(--muted)}
#scn .scc.empty b{font:400 14.5px "Alegreya Sans",sans-serif;color:var(--muted)}
#scn .sq{width:100%;max-width:420px;font:inherit;font-size:15.5px;color:var(--ink);background:#0e1217;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:9px 12px;margin:2px 0 6px}
#scn .sq:focus{outline:none;border-color:#e3c77a}
#scn h4{margin:12px 0 8px;font-size:14.5px;color:var(--muted);font-weight:500}
#scn .sg{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:9px}
#scn .sct{position:relative;height:96px;border-radius:10px;border:1px solid rgba(255,255,255,.12);background:#161b22 center/cover;overflow:hidden;cursor:pointer;text-align:left;padding:0;font:inherit;color:#fff}
#scn .sct.face{height:132px;background-position:center 18%}
#scn .sct::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(0,0,0,.85))}
#scn .sct span{position:absolute;left:9px;right:9px;bottom:7px;z-index:1;font:700 14.5px/1.15 "Alegreya SC",Georgia,serif;text-shadow:0 1px 3px #000}
#scn .sct .sci{position:absolute;left:0;right:0;top:12px;text-align:center;font:700 46px/1 "Alegreya SC",Georgia,serif;color:rgba(227,199,122,.55)}
#scn .sct em{position:absolute;top:6px;right:6px;z-index:1;font-style:normal;font-size:11.5px;background:rgba(0,0,0,.65);border-radius:5px;padding:2px 6px;color:#e3c77a}
#scn .sct.cur{outline:2px solid #e3c77a;outline-offset:1px}
#scn .sct:focus-visible{outline:2px solid #e3c77a;outline-offset:2px}
#scn .sf{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#scn .sf input{flex:1;min-width:200px;font:inherit;font-size:15px;color:var(--ink);background:#0e1217;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px 11px}
#scn .note{font-size:13.5px;color:var(--muted);margin:10px 0 0}`;
  document.head.appendChild(css);
  const S=document.createElement('section');S.id='scn';S.hidden=true;const G=document.getElementById('grid');if(G)G.before(S);else document.body.appendChild(S);
  addEventListener('eco-regia',e=>{const R=document.getElementById('regia');if(R&&S.previousElementSibling!==R)R.after(S);on=e.detail&&e.detail.panel==='scena';S.hidden=!on;if(on)draw()});
  F.onSnapshot(D('scena'),d=>{SC=d.exists()?d.data():null;draw()},()=>{});
  F.onSnapshot(D('png'),d=>{PN=d.exists()?d.data():null;draw()},()=>{});
  const bg=u=>u?' style="background-image:url(\''+String(u).replace(/'/g,'%27')+'\')"':'';
  function draw(){if(!on)return;const keep=document.activeElement&&document.activeElement.classList.contains('sq');
    const sc=SC&&SC.t?SC:null,pn=PN&&PN.on&&PN.t?PN:null,f=q.trim().toLowerCase(),hit=t=>!f||String(t).toLowerCase().includes(f);
    const all=cxAll().filter(e=>e.t),places=PRONTE.filter(p=>hit(p.t)).map(p=>({k:'scena',t:p.t,s:p.s,img:p.img,b:''}))
      .concat(all.filter(e=>!FACE(e.c)&&e.img&&hit(e.t)&&!PRONTE.some(p=>p.t===e.t)).map(e=>({k:'scena',t:e.t,s:e.g,img:e.img,b:e.st==='pub'?'':'bozza',id:e.id}))),
      faces=all.filter(e=>FACE(e.c)&&hit(e.t)).sort((a,b)=>(b.img?1:0)-(a.img?1:0)).map(e=>({k:'png',t:e.t,s:e.g,img:e.img,b:e.st==='pub'?'':'bozza',id:e.id}));
    S.__L=places.concat(faces);
    const tile=(o,i)=>'<button type="button" class="sct'+(o.k==='png'?' face':'')+((o.k==='png'?pn:sc)&&(o.k==='png'?pn:sc).t===o.t?' cur':'')+'" data-si="'+i+'"'+bg(o.img)+'>'+(o.img?'':'<b class="sci">'+esc(String(o.t).trim().charAt(0))+'</b>')+'<span>'+esc(o.t)+'</span>'+(o.b?'<em>'+o.b+'</em>':'')+'</button>';
    S.innerHTML='<div class="snow"><div class="scc'+(sc?'':' empty')+'"><i'+bg(sc&&sc.img)+'></i><div><small>In scena</small><b>'+(sc?esc(sc.t):'Nessuna scena')+'</b>'+(sc&&sc.s?'<span>'+esc(sc.s)+'</span>':'')+'</div>'+(sc?'<button type="button" class="bt ghost" data-sx="scena">Togli</button>':'')+'</div>'+
      '<div class="scc face'+(pn?'':' empty')+'"><i'+bg(pn&&pn.img)+'></i><div><small>Volto</small><b>'+(pn?esc(pn.t):'Nessun volto')+'</b>'+(pn&&pn.s?'<span>'+esc(pn.s)+'</span>':'')+'</div>'+(pn?'<button type="button" class="bt ghost" data-sx="png">Togli</button>':'')+'</div></div>'+
      '<input class="sq" type="search" placeholder="Cerca un luogo o un volto" aria-label="Cerca un luogo o un volto" value="'+esc(q)+'">'+
      '<h4>Luoghi</h4><div class="sg">'+places.map((o,i)=>tile(o,i)).join('')+'</div>'+
      (faces.length?'<h4>Volti</h4><div class="sg">'+faces.map((o,i)=>tile(o,places.length+i)).join('')+'</div>':'')+
      '<div class="sf"><input class="sft" placeholder="Una scena senza immagine: scrivi il nome del luogo" aria-label="Nome della scena"><button type="button" class="bt" data-sfree>Mostra</button></div>'+
      '<p class="note">Quello che tocchi compare sullo schermo del tavolo e, per un attimo, sui telefoni. Una bozza mostra solo nome e immagine: la voce resta nascosta.</p>';
    if(keep){const i=S.querySelector('.sq');i.focus();i.setSelectionRange(i.value.length,i.value.length)}}
  S.addEventListener('input',e=>{if(e.target.classList.contains('sq')){q=e.target.value;draw()}});
  S.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('sft'))S.querySelector('[data-sfree]').click()});
  S.addEventListener('click',e=>{const t=e.target;const ti=t.closest('[data-si]');
    if(ti){const o=S.__L[+ti.dataset.si];if(o)show({k:o.k,t:o.t,s:o.s,img:o.img,cx:o.id&&!o.b?o.id:pubId(o.t)});return}
    const x=t.closest('[data-sx]');if(x){hide(x.dataset.sx);return}
    if(t.closest('[data-sfree]')){const i=S.querySelector('.sft'),v=i.value.trim();if(!v)return;show({k:'scena',t:v,s:'',img:'',cx:pubId(v)});i.value=''}});
}

/* ---------------- i telefoni dei giocatori ---------------- */
export async function giocatore({E,LS,code,ready}){
  const x=await ready;if(!x)return;const {F,db}=x,D=n=>F.doc(db,'tavoli',code,'stato',n);
  const css=document.createElement('style');css.textContent=`
#scnc{position:fixed;inset:0;z-index:96;background:#050608;display:flex;align-items:flex-end;cursor:pointer;animation:scin .45s ease both}
#scnc .sx-i{position:absolute;inset:0;background:#0b0d10 center/cover;animation:sczoom 4.2s ease-out both}
#scnc::after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(5,6,8,.15) 30%,rgba(5,6,8,.92) 82%)}
#scnc .sx-t{position:relative;z-index:1;width:100%;padding:0 26px calc(env(safe-area-inset-bottom,0px) + 64px);text-align:center}
#scnc .sx-t small{display:block;color:#cdbb86;font:600 14px/1.2 "Alegreya Sans",system-ui,sans-serif;letter-spacing:.08em;margin-bottom:10px;animation:scup .7s .35s ease both}
#scnc .sx-t b{display:block;color:#f4ecd8;font:700 clamp(30px,9vw,46px)/1.08 "Alegreya SC",Georgia,serif;text-shadow:0 2px 18px rgba(0,0,0,.8);animation:sctr 1.1s .2s cubic-bezier(.2,.7,.2,1) both}
#scnc .sx-r{display:block;width:120px;height:1px;margin:16px auto 0;background:linear-gradient(90deg,transparent,#e3c77a,transparent);animation:scup .8s .6s ease both}
#scnc.out{animation:scout .5s ease both}
@keyframes scin{from{opacity:0}to{opacity:1}}@keyframes scout{to{opacity:0}}
@keyframes sczoom{from{transform:scale(1.12)}to{transform:scale(1.02)}}
@keyframes sctr{from{opacity:0;letter-spacing:.18em;transform:translateY(8px)}to{opacity:1;letter-spacing:.01em;transform:none}}
@keyframes scup{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#scnc,#scnc *{animation:none!important}}
#tv .tvi.npc i{flex:none;width:44px;height:54px;border-radius:7px;background:#1a2029 center 18%/cover;border:1px solid var(--line);display:flex;align-items:center;justify-content:center;font:700 22px "Alegreya SC",Georgia,serif;font-style:normal;color:var(--accent)}`;
  document.head.appendChild(css);
  let PN=null;
  const card=o=>{const old=document.getElementById('scnc');if(old)old.remove();const c=document.createElement('div');c.id='scnc';c.setAttribute('role','dialog');c.setAttribute('aria-label','Nuova scena: '+o.t);
    c.innerHTML='<div class="sx-i"></div><div class="sx-t">'+(o.s?'<small>'+esc(o.s)+'</small>':'')+'<b>'+esc(o.t)+'</b><i class="sx-r"></i></div>';
    if(o.img)c.querySelector('.sx-i').style.backgroundImage='url("'+String(o.img).replace(/"/g,'%22')+'")';
    const close=()=>{if(!c.isConnected)return;c.classList.add('out');setTimeout(()=>c.remove(),480)};c.addEventListener('click',close);document.body.appendChild(c);setTimeout(close,3800);
    try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}};
  F.onSnapshot(D('scena'),d=>{const o=d.exists()?d.data():null;if(!o||!o.t||!o.at||Date.now()-o.at>10*60e3)return;const k='eco-scn-'+code;if(LS.g(k)===String(o.at))return;LS.s(k,String(o.at));card(o)},()=>{});
  F.onSnapshot(D('png'),d=>{PN=d.exists()?d.data():null;if(window.__tvDraw)window.__tvDraw()},()=>{});
  // il volto del PNG che sta parlando, nella striscia sotto l'intestazione
  window.__tvExtra=()=>{if(!PN||!PN.on||!PN.t||Date.now()-(PN.at||0)>3*3600e3||LS.g('eco-npcx-'+code)===String(PN.at))return '';
    return '<div class="tvi soft npc"><i'+(PN.img?' style="background-image:url(\''+String(PN.img).replace(/'/g,'%27')+'\')"':'')+'>'+(PN.img?'':esc(String(PN.t).trim().charAt(0)))+'</i><div class="tx"><b>'+esc(PN.t)+'</b><small>'+(PN.s?esc(PN.s)+' · ':'')+'in scena</small></div>'+(PN.cx||PN.img?'<button data-a="npcv">Guarda</button>':'')+'<button class="gh" data-a="npcx" aria-label="Nascondi">✕</button></div>'};
  E.ACT.npcx=()=>{if(PN)LS.s('eco-npcx-'+code,String(PN.at));if(window.__tvDraw)window.__tvDraw()};
  E.ACT.npcv=()=>{if(!PN)return;if(PN.cx&&E.ACT.diario)E.ACT.diario('e:'+PN.cx);else if(PN.img&&window.__ecoMsgs)window.__ecoMsgs.view(PN.img)};
  if(window.__tvDraw)window.__tvDraw();
}
