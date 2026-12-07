// la mappa: un'immagine caricata dal master, con i luoghi del Codex che si accendono quando li svelate e il segnalino del gruppo.
// tavoli/{t}/mappa/meta {n,v,w,h,vis,grp:{x,y,at}} e tavoli/{t}/mappa/img-{i} {s,v}: l'immagine, a pezzi.
// La posizione di un luogo sta nella sua voce del Codex (mp:[x,y], da 0 a 1): finché la voce è una bozza la conosce solo il master.
// Il gruppo sta dove l'ha messo il master, oppure nell'ultimo luogo mostrato al tavolo, se è sulla mappa.
// tavoli/{t}/stato/mappa {on,at}: la mappa sullo schermo del tavolo.
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const PLACE=c=>c==='luoghi'||c==='attivita';
const pc=v=>(Math.max(0,Math.min(1,+v||0))*100).toFixed(2)+'%';
const SHIELD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.4v6.1c0 4.6 3.1 8.4 7.5 10 4.4-1.6 7.5-5.4 7.5-10V5.4z" fill="currentColor"/><path d="M12 6.2v12.1M7.8 9.6h8.4" stroke="rgba(0,0,0,.55)" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';

// l'immagine si ricompone dai pezzi solo quando sono tutti della stessa versione
export function assemble(docs){const by={};docs.forEach(d=>{by[d.id]=d.data()});const m=by.meta;if(!m||!m.n||!m.v)return {meta:m||null,src:''};
  const p=[];for(let i=0;i<m.n;i++){const c=by['img-'+i];if(!c||c.v!==m.v)return {meta:m,src:''};p.push(c.s)}
  return {meta:m,src:p.join('')}}
export function grpPos(meta,scena,pins){const a=meta&&meta.grp&&typeof meta.grp.x==='number'?meta.grp:null;
  const s=scena&&scena.cx?pins.find(p=>p.id===scena.cx&&p.mp):null;
  if(s&&(!a||(scena.at||0)>(a.at||0)))return {x:s.mp[0],y:s.mp[1],at:scena.at};return a}

export const MAP_CSS=`
.mpz{position:relative;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:10px;background:#0c0d0f}
.mpi{position:relative;width:calc(var(--z,1)*100%);margin:0 auto;line-height:0}
.mpi img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
.mpp{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;padding:0;border:0;background:none;color:#f6ecd2;font:600 12.5px/1.15 system-ui,sans-serif;cursor:pointer;z-index:2;line-height:1.15}
.mpp i{display:block;width:16px;height:16px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff4cf,#e3c77a 45%,#9a7a2c);border:2px solid #2a2112;box-shadow:0 0 0 2px rgba(227,199,122,.55),0 2px 8px rgba(0,0,0,.7)}
.mpp span{padding:2px 7px;border-radius:9px;background:rgba(10,9,7,.78);white-space:nowrap;text-shadow:0 1px 2px #000;max-width:180px;overflow:hidden;text-overflow:ellipsis}
.mpp.dr i{background:#4b4f57;border-style:dashed;border-color:#c9ccd3;box-shadow:none}.mpp.dr span{color:#c9ccd3;font-weight:500;font-style:italic}
.mpp.on i{box-shadow:0 0 0 3px #fff,0 0 18px #e3c77a}.mpp.on span{background:#e3c77a;color:#16120a;text-shadow:none}
.mpp.nw i{animation:mpnew 1.6s ease-in-out infinite}
@keyframes mpnew{0%,100%{box-shadow:0 0 0 2px rgba(227,199,122,.6),0 0 0 0 rgba(255,214,120,.7)}50%{box-shadow:0 0 0 2px rgba(227,199,122,.9),0 0 0 14px rgba(255,214,120,0)}}
.mpg{position:absolute;transform:translate(-50%,-100%);z-index:3;pointer-events:none;display:flex;flex-direction:column;align-items:center}
.mpg i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#e3c77a;border:2px solid #241c0c;box-shadow:0 4px 12px rgba(0,0,0,.6)}
.mpg i svg{width:18px;height:18px;transform:rotate(45deg);color:#241c0c}
.mpg::after{content:'';position:absolute;bottom:-6px;left:50%;width:22px;height:8px;margin-left:-11px;border-radius:50%;background:rgba(227,199,122,.45);animation:mpgp 2s ease-out infinite}
@keyframes mpgp{from{transform:scale(.6);opacity:.9}to{transform:scale(2.2);opacity:0}}
.mpw{position:relative}
.mpzb{position:absolute;top:8px;right:8px;z-index:5;display:flex;flex-direction:column;gap:6px;line-height:1}
.mpzb button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(var(--m-lr,255,255,255),.18);background:rgba(10,11,13,.82);color:#f2ead6;font:600 22px/1 system-ui,sans-serif;cursor:pointer}
@media (prefers-reduced-motion:reduce){.mpp.nw i,.mpg::after{animation:none}}`;

// la mappa con i suoi segnalini; o.act: l'attributo data dei luoghi (per aprirli o selezionarli), o.zoom: i tasti per ingrandire
export function stage(meta,pins,grp,o){o=o||{};const w=meta&&meta.w||4,h=meta&&meta.h||3;
  let s='<div class="mpw">'+(o.zoom?'<div class="mpzb"><button type="button" data-mpz="1" aria-label="Ingrandisci">+</button><button type="button" data-mpz="-1" aria-label="Rimpicciolisci">−</button></div>':'')+'<div class="mpz"'+(o.id?' id="'+o.id+'"':'')+'>';
  s+='<div class="mpi" style="aspect-ratio:'+w+'/'+h+';--z:'+(o.z||1)+'"><img alt="" data-mapimg>';
  pins.filter(p=>p.mp).forEach(p=>{s+='<button type="button" class="mpp'+(p.dr?' dr':'')+(p.nw?' nw':'')+(p.on?' on':'')+'" style="left:'+pc(p.mp[0])+';top:'+pc(p.mp[1])+'" '+(o.act?o.act(p):'')+'><i></i><span>'+esc(p.t)+'</span></button>'});
  if(grp)s+='<div class="mpg" style="left:'+pc(grp.x)+';top:'+pc(grp.y)+'" title="Il gruppo"><i>'+SHIELD+'</i></div>';
  return s+'</div></div></div>'}
// dopo il disegno: l'immagine, l'ingrandimento e il punto da mettere al centro
export function mount(root,src,focus,fill){const im=root.querySelector('img[data-mapimg]');if(!im)return;if(im.src!==src)im.src=src;
  const box=root.querySelector('.mpz'),mi=root.querySelector('.mpi');if(!box||!mi)return;
  // su un telefono in verticale la mappa riempie lo spazio in altezza: si scorre col dito e si parte dal gruppo
  if(fill){const mh=parseFloat(getComputedStyle(box).maxHeight)||box.clientHeight,ar=(parseFloat(getComputedStyle(mi).aspectRatio)||1.33),h1=box.clientWidth/ar;
    if(h1>0&&mh>h1*1.15)mi.style.setProperty('--z',Math.min(3.2,Math.max(+fill||1,mh/h1)).toFixed(3))}
  const center=()=>{if(!focus)return;box.scrollLeft=focus.x*mi.offsetWidth-box.clientWidth/2;box.scrollTop=focus.y*mi.offsetHeight-box.clientHeight/2};
  center();if(!im.complete)im.onload=center;
  root.querySelectorAll('[data-mpz]').forEach(b=>b.onclick=e=>{e.stopPropagation();const z0=+getComputedStyle(mi).getPropertyValue('--z')||1,z=Math.max(1,Math.min(4,z0*(b.dataset.mpz==='1'?1.6:1/1.6)));
    const cx=(box.scrollLeft+box.clientWidth/2)/mi.offsetWidth,cy=(box.scrollTop+box.clientHeight/2)/mi.offsetHeight;mi.style.setProperty('--z',z.toFixed(3));
    box.scrollLeft=cx*mi.offsetWidth-box.clientWidth/2;box.scrollTop=cy*mi.offsetHeight-box.clientHeight/2})}

// rimpicciolita prima di salvarla: al massimo 2400 punti sul lato lungo, e non più di un paio di mega
async function shrinkMap(f){const b=await createImageBitmap(f);let m=2400,q=.82,out='',W=0,H=0;
  for(let i=0;i<7;i++){const s=Math.min(1,m/Math.max(b.width,b.height));W=Math.round(b.width*s);H=Math.round(b.height*s);const c=document.createElement('canvas');c.width=W;c.height=H;
    c.getContext('2d').drawImage(b,0,0,W,H);out=c.toDataURL('image/jpeg',q);if(out.length<2.6e6)break;m=Math.round(m*.85);q=Math.max(.6,q-.05)}
  return {url:out,w:W,h:H}}

/* ---------------------------------------------------------------- il master */
export function master({F,db,table,getKey,onKey,root}){
  const D=(...p)=>F.doc(db,'tavoli',table,...p),C=(...p)=>F.collection(db,'tavoli',table,...p);
  let meta=null,src='',sel=null,moving=false,busy='',SC=null,TAB=null,olds=[];
  const st=document.createElement('style');st.textContent=MAP_CSS+`
#mapm{padding:14px max(2.4vw,14px) 30px}
#mapm .mbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:12px}
#mapm .mbar .sp{flex:1}#mapm .mbz{font-size:13.5px;color:var(--muted)}
#mapm .mbar label.bt{position:relative;overflow:hidden}#mapm .mbar label.bt input{position:absolute;inset:0;opacity:0;cursor:pointer}
#mapm .mwrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:14px;align-items:start}
#mapm .mpz{max-height:calc(100vh - 220px);border:1px solid rgba(var(--m-lr,255,255,255),.1)}
#mapm .mpz.pick{cursor:crosshair}#mapm .mpz.pick .mpp{pointer-events:none}
#mapm .mside{background:var(--m-s1,#12161b);border:1px solid rgba(var(--m-lr,255,255,255),.09);border-radius:12px;padding:12px;max-height:calc(100vh - 220px);overflow:auto}
#mapm .mside h3{margin:4px 0 8px;font:700 16px "Alegreya SC",Georgia,serif;color:#e3c77a}#mapm .mside h3+p{margin:-4px 0 8px;font-size:13px;color:var(--muted)}
#mapm .ml{display:flex;flex-direction:column;gap:4px;margin-bottom:14px}
#mapm .ml button{display:flex;align-items:center;gap:8px;text-align:left;font:inherit;font-size:14.5px;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.08);border-radius:8px;padding:8px 10px;cursor:pointer}
#mapm .ml button.on{border-color:#e3c77a;background:rgba(227,199,122,.08)}
#mapm .ml button i{width:9px;height:9px;border-radius:50%;flex:none;background:#e3c77a}#mapm .ml button i.dr{background:none;border:1.5px dashed var(--m-mu,#9aa1ab)}
#mapm .ml button small{margin-left:auto;font-size:12px;color:var(--muted)}
#mapm .msel{margin-bottom:14px;padding:10px;border-radius:9px;border:1px solid rgba(227,199,122,.4);background:rgba(227,199,122,.06);font-size:14px}
#mapm .msel b{display:block;font-size:15px;margin-bottom:4px}#mapm .msel .bt{margin-top:8px}
#mapm .m0{padding:60px 20px;text-align:center;color:var(--muted);border:1px dashed rgba(var(--m-lr,255,255,255),.15);border-radius:12px}
@media (max-width:900px){#mapm .mwrap{grid-template-columns:1fr}}`;document.head.appendChild(st);
  root.innerHTML='<section id="mapm"></section>';const R=root.querySelector('#mapm');
  const places=()=>(window.__cxAll?window.__cxAll():[]).filter(e=>PLACE(e.c)).sort((a,b)=>String(a.t).localeCompare(String(b.t),'it'));
  function draw(){const L=places(),k=getKey();
    const pins=L.map(e=>({id:e.id,t:e.t||'Senza titolo',mp:e.mp,dr:e.st!=='pub',on:e.id===sel,nw:false}));
    const grp=meta?grpPos(meta,SC,L.filter(e=>e.st==='pub')):null,vis=meta&&meta.vis!==false,tab=!!(TAB&&TAB.on);
    let h='<div class="mbar"><label class="bt">'+(meta?'Cambia la mappa':'Carica la mappa')+'<input type="file" accept="image/*" data-mup></label>';
    if(meta)h+='<button class="bt'+(vis?' gold':'')+'" type="button" data-mvis>'+(vis?'Visibile ai giocatori':'Nascosta ai giocatori')+'</button><button class="bt'+(tab?' gold':'')+'" type="button" data-mtab>'+(tab?'Sul tablet':'Mostra sul tablet')+'</button><button class="bt'+(moving?' gold':'')+'" type="button" data-mgrp>'+(moving?'Tocca la mappa dove si trova il gruppo':'Sposta il gruppo')+'</button>';
    h+='<span class="sp"></span><span class="mbz">'+esc(busy)+'</span></div>';
    if(!meta||!src){R.innerHTML=h+(meta&&!src?'<p class="m0">La mappa si sta caricando…</p>':'<p class="m0">Carica una mappa: i luoghi del Codex si posizionano con un tocco e si accendono per i giocatori quando li sveli.</p>');return}
    h+='<div class="mwrap"><div>'+stage(meta,pins,grp,{act:p=>'data-mpin="'+esc(p.id)+'"',zoom:true})+'</div><aside class="mside">';
    const s=sel&&L.find(e=>e.id===sel);
    if(s)h+='<div class="msel"><b>'+esc(s.t)+'</b>'+(s.mp?'Tocca la mappa per spostarlo.':'Tocca la mappa dove si trova.')+'<br>'+(s.st==='pub'?'Svelato: i giocatori lo vedono sulla mappa.':'Bozza: lo vedi solo tu finché non lo sveli.')+'<div>'+(s.mp?'<button class="bt ghost" type="button" data-mrm>Togli dalla mappa</button> ':'')+'<button class="bt ghost" type="button" data-mx>Fatto</button></div></div>';
    const on=L.filter(e=>e.mp),off=L.filter(e=>!e.mp),row=e=>'<button type="button" class="'+(e.id===sel?'on':'')+'" data-msel="'+esc(e.id)+'"><i class="'+(e.st==='pub'?'':'dr')+'"></i>'+esc(e.t||'Senza titolo')+'<small>'+(e.st==='pub'?'svelato':'bozza')+'</small></button>';
    h+='<h3>Da posizionare</h3>'+(off.length?'<div class="ml">'+off.map(row).join('')+'</div>':'<p>'+(L.length?'Tutti i luoghi sono sulla mappa.':'Nel Codex non ci sono ancora luoghi.')+'</p>');
    if(on.length)h+='<h3>Sulla mappa</h3><div class="ml">'+on.map(row).join('')+'</div>';
    if(!k)h+='<p class="mbz">Con la parola del master vedi anche le bozze.</p>';
    const box=R.querySelector('.mpz'),keep=box?{l:box.scrollLeft,t:box.scrollTop,z:R.querySelector('.mpi').style.getPropertyValue('--z')}:null;
    R.innerHTML=h+'</aside></div>';mount(R,src,null);
    const nb=R.querySelector('.mpz');nb.classList.toggle('pick',!!(sel||moving));
    if(keep){if(keep.z)R.querySelector('.mpi').style.setProperty('--z',keep.z);nb.scrollLeft=keep.l;nb.scrollTop=keep.t}}
  R.addEventListener('click',e=>{const t=e.target;
    const ps=t.closest('[data-msel]');if(ps){sel=sel===ps.dataset.msel?null:ps.dataset.msel;moving=false;draw();return}
    const pp=t.closest('[data-mpin]');if(pp&&!sel&&!moving){sel=pp.dataset.mpin;draw();return}
    if(t.closest('[data-mx]')){sel=null;draw();return}
    if(t.closest('[data-mrm]')&&sel){if(window.__cxPin)window.__cxPin(sel,null);setTimeout(draw,60);return}
    if(t.closest('[data-mgrp]')){moving=!moving;sel=null;draw();return}
    if(t.closest('[data-mvis]')){F.setDoc(D('mappa','meta'),{vis:!(meta&&meta.vis!==false)},{merge:true}).catch(()=>{});return}
    if(t.closest('[data-mtab]')){const on=!(TAB&&TAB.on);TAB={on,at:Date.now()};draw();F.setDoc(D('stato','mappa'),TAB).catch(()=>{});return}
    const mi=t.closest('.mpi');if(mi&&(sel||moving)){const r=mi.getBoundingClientRect(),x=+((e.clientX-r.left)/r.width).toFixed(4),y=+((e.clientY-r.top)/r.height).toFixed(4);
      if(moving){moving=false;meta=Object.assign({},meta,{grp:{x,y,at:Date.now()}});draw();F.setDoc(D('mappa','meta'),{grp:meta.grp},{merge:true}).catch(()=>{});return}
      if(window.__cxPin)window.__cxPin(sel,[x,y]);setTimeout(draw,60)}});
  R.addEventListener('change',async e=>{const f=e.target.closest('[data-mup]');if(!f||!f.files[0])return;
    busy='Preparo la mappa…';draw();
    try{const m=await shrinkMap(f.files[0]),v=Date.now(),parts=[];for(let i=0;i<m.url.length;i+=700000)parts.push(m.url.slice(i,i+700000));
      for(let i=0;i<parts.length;i++){busy='Carico la mappa: '+(i+1)+' di '+parts.length+'…';draw();await F.setDoc(D('mappa','img-'+i),{s:parts[i],v})}
      await F.setDoc(D('mappa','meta'),{n:parts.length,v,w:m.w,h:m.h,vis:meta?meta.vis!==false:true},{merge:true});
      olds.filter(id=>+id.slice(4)>=parts.length).forEach(id=>F.deleteDoc(D('mappa',id)).catch(()=>{}));busy=''}
    catch(x){busy='Questa immagine non si apre: prova con un JPG o un PNG.'}draw()});
  F.onSnapshot(C('mappa'),q=>{const a=assemble(q.docs);meta=a.meta;src=a.src;olds=q.docs.map(d=>d.id).filter(id=>id.startsWith('img-'));draw()},()=>{});
  F.onSnapshot(D('stato','scena'),d=>{SC=d.exists()?d.data():null;draw()},()=>{});
  F.onSnapshot(D('stato','mappa'),d=>{TAB=d.exists()?d.data():null;draw()},()=>{});
  addEventListener('eco-cx',()=>{if(!root.hidden)draw()});
  addEventListener('eco-pane',e=>{if(e.detail&&e.detail.p==='mappa'){if(e.detail.arg){sel=e.detail.arg;moving=false}draw()}});
  if(onKey)onKey(draw);draw()}

/* ---------------------------------------------------------------- nel diario dei giocatori */
export function giocatore({E,LS,code,ready}){
  let meta=null,src='',SC=null,cx={};const seenK='eco-map-seen-'+code;let seen=+LS.g(seenK)||0;
  const st=document.createElement('style');st.textContent=MAP_CSS+'#dia .mpz{max-height:calc(100vh - 230px);border:1px solid var(--line)}#dia .mph{margin:12px 0 0;font-size:13.5px;color:var(--muted)}';document.head.appendChild(st);
  const pins=()=>Object.keys(cx).map(id=>Object.assign({id},cx[id])).filter(e=>PLACE(e.c)&&Array.isArray(e.mp));
  window.__mappa={
    has:()=>!!(meta&&src&&meta.vis!==false),
    body(focus){const P=pins(),g=grpPos(meta,SC,P),now=Date.now();
      const L=P.map(e=>({id:e.id,t:e.t,mp:e.mp,on:e.id===focus,nw:now-(e.rv||0)<20*60e3||((e.rv||0)>seen&&now-(e.rv||0)<3*86400e3)}));
      return stage(meta,L,g,{act:p=>'data-a="dv" data-v="e:'+esc(p.id)+'"',zoom:true})+(P.length?'':'<p class="mph">I luoghi compaiono sulla mappa man mano che li scoprite.</p>')},
    after(root,focus){const P=pins(),f=focus&&P.find(e=>e.id===focus),g=grpPos(meta,SC,P);mount(root,src,f?{x:f.mp[0],y:f.mp[1]}:g,focus?2:1);
      if(!focus){seen=Date.now();LS.s(seenK,String(seen))}},
    at:id=>{const e=cx[id];return !!(e&&Array.isArray(e.mp)&&meta&&src&&meta.vis!==false)},
    nw:()=>pins().some(e=>(e.rv||0)>seen)};
  const re=()=>{if(window.__diaRefresh)window.__diaRefresh()};
  ready.then(x=>{if(!x)return;const {F,db}=x,D=(...p)=>F.doc(db,'tavoli',code,...p),C=(...p)=>F.collection(db,'tavoli',code,...p);
    F.onSnapshot(C('mappa'),q=>{const a=assemble(q.docs);meta=a.meta;src=a.src;re()},()=>{});
    F.onSnapshot(C('codex'),q=>{cx={};q.docs.forEach(d=>{cx[d.id]=d.data()});re()},()=>{});
    F.onSnapshot(D('stato','scena'),d=>{SC=d.exists()?d.data():null;re()},()=>{})})}
