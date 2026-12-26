// la mappa: un'immagine caricata dal master, con i luoghi del Codex che si accendono quando li svelate e il segnalino del gruppo.
// tavoli/{t}/mappa/meta {n,v,w,h,vis,grp:{x,y,at}} e tavoli/{t}/mappa/img-{i} {s,v}: l'immagine, a pezzi.
// La posizione di un luogo sta nella sua voce del Codex (mp:[x,y], da 0 a 1): finché la voce è una bozza la conosce solo il master.
// Il gruppo sta dove l'ha messo il master, oppure nell'ultimo luogo mostrato al tavolo, se è sulla mappa.
// tavoli/{t}/stato/mappa {on,at}: la mappa sullo schermo del tavolo.
import {CN,icon,summary,kindIcon,MAPC} from './codex.js?v=8831624042';
import {citta,haGl} from './citta.js?v=8831624042';
import {insegna,iconaInsegna,INSEGNE} from './insegne.js?v=8831624042';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// da posizionare: luoghi, attività e missioni; sulla mappa può stare qualunque voce che il master vi abbia messo
export const PLACE=c=>c==='luoghi'||c==='attivita'||c==='missioni';
export const ONMAP=e=>!!e&&Array.isArray(e.mp)&&(MAPC.has(e.c)||PLACE(e.c));
// l'archivio: la mappa principale sta in mappa/ (com'era), le altre in mappe/{id}; i segnalini sulle voci: mp per la principale, mpm[id] per le altre
export const MAIN='main';
export const posOn=(e,mid)=>!e?null:(!mid||mid===MAIN)?(Array.isArray(e.mp)?e.mp:null):(e.mpm&&Array.isArray(e.mpm[mid])?e.mpm[mid]:null);
export const onMapOf=(e,mid)=>{const p=posOn(e,mid);return p?Object.assign({},e,{mp:p}):null};
export const pinsOn=(L,mid)=>L.map(e=>onMapOf(e,mid)).filter(ONMAP);
// l'elenco delle mappe: dall'indice, con la principale sempre in testa
export function mapList(idx,mainMeta){const L=(idx&&Array.isArray(idx.maps)?idx.maps:[]).filter(m=>m&&m.id);const mm=L.find(m=>m.id===MAIN);
  const main={id:MAIN,nome:(mm&&mm.nome)||(mainMeta&&mainMeta.nome)||'Dorea',vis:mainMeta?mainMeta.vis!==false:!!(mm&&mm.vis),has:!!mainMeta};
  return [main].concat(L.filter(m=>m.id!==MAIN).map(m=>({id:m.id,nome:m.nome||'Mappa',vis:!!m.vis,has:true})))}
// segue una mappa: meta e immagine a pezzi; cb(meta,src,pezzi)
export function watchMap(F,db,table,mid,cb){const D=(...p)=>F.doc(db,'tavoli',table,...p),C=(...p)=>F.collection(db,'tavoli',table,...p);
  if(!mid||mid===MAIN)return F.onSnapshot(C('mappa'),q=>{const a=assemble(q.docs);cb(a.meta,a.src,q.docs.map(d=>d.id).filter(id=>id.startsWith('img-')))},()=>{});
  let meta,parts=[];const go=()=>{if(meta===undefined)return;if(!meta){cb(null,'',[]);return}const by={};parts.forEach(d=>{by[d.id]=d.data()});const p=[];
    for(let i=0;i<(meta.n||0);i++){const c=by[String(i)];if(!c||c.v!==meta.v){cb(meta,'',parts.map(d=>d.id));return}p.push(c.s)}cb(meta,p.join(''),parts.map(d=>d.id))};
  const u1=F.onSnapshot(D('mappe',mid),d=>{meta=d.exists()?d.data():null;go()},()=>{}),u2=F.onSnapshot(C('mappe',mid,'img'),q=>{parts=q.docs;go()},()=>{});
  return ()=>{u1();u2()}}
// un colore per categoria: si riconoscono a colpo d'occhio
export const KC={luoghi:'#e3c77a',attivita:'#eaa25c',missioni:'#e3604f',personaggi:'#b99ae8',fazioni:'#80a9e6',mostri:'#a9c06c',oggetti:'#7fcbd2',fede:'#f2e4b4',altro:'#c9c2b4'};
export const KN={luoghi:'Luoghi',attivita:'Negozi e attività',missioni:'Missioni',personaggi:'Personaggi',fazioni:'Fazioni',mostri:'Creature',oggetti:'Oggetti',fede:'Fede',altro:'Altro'};
const kc=c=>KC[c]?c:'altro';
export const pinOf=(e,x)=>Object.assign({id:e.id,t:e.t||'Senza titolo',mp:e.mp,c:kc(e.c),k:kindIcon(e),ins:insegna(e),ss:String(e.ss||'').toLowerCase()},x||{});
const pc=v=>(Math.max(0,Math.min(1,+v||0))*100).toFixed(2)+'%';
const SHIELD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 4.5 5.4v6.1c0 4.6 3.1 8.4 7.5 10 4.4-1.6 7.5-5.4 7.5-10V5.4z" fill="currentColor"/><path d="M12 6.2v12.1M7.8 9.6h8.4" stroke="rgba(0,0,0,.55)" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>';

// l'immagine si ricompone dai pezzi solo quando sono tutti della stessa versione
export function assemble(docs){const by={};docs.forEach(d=>{by[d.id]=d.data()});const m=by.meta;if(!m||!m.n||!m.v)return {meta:m||null,src:''};
  const p=[];for(let i=0;i<m.n;i++){const c=by['img-'+i];if(!c||c.v!==m.v)return {meta:m,src:''};p.push(c.s)}
  return {meta:m,src:p.join('')}}
export function grpPos(meta,scena,pins){const a=meta&&meta.grp&&typeof meta.grp.x==='number'?meta.grp:null;
  const s=scena&&scena.cx?pins.find(p=>p.id===scena.cx&&p.mp):null;
  if(s&&(!a||(scena.at||0)>(a.at||0)))return {x:s.mp[0],y:s.mp[1],at:scena.at};return a}

// Dorea si può vedere anche in 3D: è la città del disegno, quindi vale solo per quella mappa
export const eDorea=(mid,nome)=>(!mid||mid===MAIN)&&/dorea/i.test(nome||'Dorea');
export const spille=(L,hide)=>L.filter(p=>p.mp&&!(hide&&hide.has(p.c||'luoghi'))).map(p=>Object.assign({},p,{kc:KC[p.c]||KC.altro,cn:KN[p.c]||KN.altro}));
export const MAP_CSS=`
.mpins{flex:1 0 100%;display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:5px;margin-top:4px}.mpop .mpb .mpins button{min-height:42px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:8px;border:1px solid rgba(227,199,122,.28);background:rgba(255,255,255,.04);color:#ecd9a4;font-size:14.5px}.mpop .mpb .mpins button:first-child{grid-column:1/-1}.mpins .ci{width:23px;height:23px}.mpop .mpb .mpins button.on{background:#e3c77a;color:#1b140a;border-color:#e3c77a}.mpop .mpb .mpins button.au{border-color:#e3c77a}
.c3host{height:var(--c3h,calc(100vh - 250px));min-height:360px;border-radius:10px;overflow:hidden}
.m3s{display:inline-flex;border:1px solid rgba(227,199,122,.45);border-radius:9px;overflow:hidden}.m3s button{font:inherit;font-size:15px;font-weight:700;min-height:40px;padding:6px 15px;border:0;background:none;color:inherit;cursor:pointer}.m3s button.on{background:linear-gradient(#f0d58c,#c89a44);color:#231806}.m3s button:focus-visible{outline:2px solid #fff3cf;outline-offset:-3px}
.mpz{position:relative;overflow:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;border-radius:10px;background:#0c0d0f}
.mpi{position:relative;width:calc(var(--z,1)*100%);margin:0 auto;line-height:0}
.mpi img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
.mpp{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:3px;padding:0;border:0;background:none;color:#f6ecd2;font:700 13.5px/1.15 "Alegreya Sans",system-ui,sans-serif;cursor:pointer;z-index:2;--k:#e3c77a}
.mpp i{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 38% 32%,color-mix(in srgb,var(--k) 55%,#fff),var(--k) 52%,color-mix(in srgb,var(--k) 62%,#000));border:2px solid #1d160c;box-shadow:0 0 0 2px color-mix(in srgb,var(--k) 55%,transparent),0 3px 9px rgba(0,0,0,.75);transition:transform .15s}
.mpp i .ci{width:18px;height:18px;color:#1a1309}
.mpp.k-attivita i{border-radius:8px}.mpp.k-missioni i{border-radius:5px;transform:rotate(45deg);width:24px;height:24px}.mpp.k-missioni i .ci{transform:rotate(-45deg)}
.mpp:hover i,.mpp:focus-visible i{transform:scale(1.15)}.mpp.k-missioni:hover i,.mpp.k-missioni:focus-visible i{transform:rotate(45deg) scale(1.15)}
.mpp:focus-visible{outline:none}.mpp:focus-visible span{outline:2px solid var(--k)}
.mpp span{padding:2px 7px;border-radius:9px;background:rgba(10,9,7,.8);white-space:nowrap;text-shadow:0 1px 2px #000;max-width:180px;overflow:hidden;text-overflow:ellipsis;border:1px solid color-mix(in srgb,var(--k) 35%,transparent)}
.mpp.dr i{background:#4b4f57;border:2px dashed #c9ccd3;box-shadow:none}.mpp.dr i .ci{color:#e6e8ec}.mpp.dr span{color:#c9ccd3;font-weight:500;font-style:italic}
.mpp.s-conclusa i,.mpp.s-fallita i{filter:saturate(.25) brightness(.8)}.mpp.s-conclusa span::after{content:' ✓';color:#86d394}.mpp.s-fallita span{text-decoration:line-through}
.mpp.on i{box-shadow:0 0 0 3px #fff,0 0 18px var(--k)}.mpp.on span{background:var(--k);color:#16120a;text-shadow:none}
.mpp.nw i{animation:mpnew 1.6s ease-in-out infinite}
@keyframes mpnew{0%,100%{box-shadow:0 0 0 2px color-mix(in srgb,var(--k) 60%,transparent),0 0 0 0 rgba(255,214,120,.7)}50%{box-shadow:0 0 0 2px var(--k),0 0 0 14px rgba(255,214,120,0)}}
.mpleg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px;line-height:1.2}
.mpleg button{display:inline-flex;align-items:center;gap:7px;font:inherit;font-size:13px;color:inherit;background:rgba(127,127,127,.1);border:1px solid rgba(127,127,127,.3);border-radius:999px;padding:5px 11px 5px 7px;cursor:pointer}
.mpleg button i{display:flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;background:var(--k);flex:none}.mpleg button i .ci{width:12px;height:12px;fill:none;stroke:#1a1309;stroke-width:2.3;stroke-linecap:round;stroke-linejoin:round}
.mpleg button small{opacity:.65}.mpleg button.off{opacity:.45;text-decoration:line-through}.mpleg button.off i{filter:grayscale(1)}
.mpop{position:absolute;left:10px;bottom:10px;z-index:6;width:min(380px,calc(100% - 20px));max-height:calc(100% - 20px);overflow:auto;padding:14px 15px 12px;border-radius:14px;background:rgba(18,15,22,.95);color:#efe5d1;border:1px solid color-mix(in srgb,var(--k,#e3c77a) 55%,transparent);box-shadow:0 18px 40px -12px rgba(0,0,0,.9),inset 0 0 0 1px rgba(0,0,0,.4);line-height:1.4;font:15px/1.4 "Alegreya Sans",system-ui,sans-serif;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:mpopin .18s ease-out}
@keyframes mpopin{from{opacity:0;transform:translateY(8px)}}
.mpop .mpx{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:rgba(0,0,0,.3);color:inherit;font:22px/1 system-ui;cursor:pointer}
.mpop .mph2{display:flex;align-items:center;gap:11px;padding-right:34px}
.mpop .mph2 i{display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;flex:none;background:var(--k,#e3c77a)}.mpop .mph2 i .ci{width:20px;height:20px;fill:none;stroke:#1a1309;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.mpop .mph2 small{display:block;font-size:12.5px;color:color-mix(in srgb,var(--k,#e3c77a) 80%,#fff)}.mpop .mph2 b{display:block;font:700 20px/1.15 "Alegreya SC",Georgia,serif}
.mpop .mpim{display:block;width:100%;max-height:150px;object-fit:cover;border-radius:10px;margin:11px 0 2px}
.mpop dl{display:flex;flex-direction:column;gap:5px;margin:11px 0 0}.mpop dl div{display:flex;gap:8px}.mpop dt{flex:none;min-width:84px;font-size:13px;color:#b5aa98}.mpop dd{margin:0;font-weight:600}
.mpop p{margin:10px 0 0;color:#ddd2bd}.mpop .mpsec{margin-top:10px;padding:8px 10px;border-radius:9px;border:1px solid rgba(226,120,107,.45);background:rgba(226,120,107,.1);font-size:14px}.mpop .mpsec b{display:block;color:#ec8b7e;font-size:12.5px}.mpop .mpb{display:flex;flex-wrap:wrap;gap:8px;margin-top:13px}
.mpop .mpb button{font:inherit;font-size:14px;font-weight:600;padding:8px 13px;border-radius:9px;cursor:pointer;border:1px solid color-mix(in srgb,var(--k,#e3c77a) 55%,transparent);background:color-mix(in srgb,var(--k,#e3c77a) 16%,transparent);color:inherit}
.mpop .mpb button.g{background:none;border-color:rgba(255,255,255,.18)}
.mpg{position:absolute;transform:translate(-50%,-100%);z-index:3;pointer-events:none;display:flex;flex-direction:column;align-items:center}
.mpg i{display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#e3c77a;border:2px solid #241c0c;box-shadow:0 4px 12px rgba(0,0,0,.6)}
.mpg i svg{width:18px;height:18px;transform:rotate(45deg);color:#241c0c}
.mpg::after{content:'';position:absolute;bottom:-6px;left:50%;width:22px;height:8px;margin-left:-11px;border-radius:50%;background:rgba(227,199,122,.45);animation:mpgp 2s ease-out infinite}
@keyframes mpgp{from{transform:scale(.6);opacity:.9}to{transform:scale(2.2);opacity:0}}
.mpw{position:relative}
.mpzb{position:absolute;top:8px;right:8px;z-index:5;display:flex;flex-direction:column;gap:6px;line-height:1}
.mpzb button{width:40px;height:40px;border-radius:10px;border:1px solid rgba(var(--m-lr,255,255,255),.18);background:rgba(10,11,13,.82);color:#f2ead6;font:600 22px/1 system-ui,sans-serif;cursor:pointer}
@media (prefers-reduced-motion:reduce){.mpp.nw i,.mpg::after,.mpop{animation:none}}`;

// la mappa con i suoi segnalini; o.act: l'attributo data dei luoghi (per aprirli o selezionarli), o.zoom: i tasti per ingrandire
export function stage(meta,pins,grp,o){o=o||{};const w=meta&&meta.w||4,h=meta&&meta.h||3;
  let s='<div class="mpw">'+(o.zoom?'<div class="mpzb"><button type="button" data-mpz="1" aria-label="Ingrandisci">+</button><button type="button" data-mpz="-1" aria-label="Rimpicciolisci">−</button></div>':'')+'<div class="mpz"'+(o.id?' id="'+o.id+'"':'')+'>';
  s+='<div class="mpi" style="aspect-ratio:'+w+'/'+h+';--z:'+(o.z||1)+'"><img alt="" data-mapimg>';
  const hide=o.hide||new Set();
  pins.filter(p=>p.mp&&!hide.has(p.c||'luoghi')).forEach(p=>{const c=p.c||'luoghi';s+='<button type="button" class="mpp k-'+c+(p.dr?' dr':'')+(p.nw?' nw':'')+(p.on?' on':'')+(p.ss?' s-'+esc(p.ss):'')+'" style="left:'+pc(p.mp[0])+';top:'+pc(p.mp[1])+';--k:'+(KC[c]||KC.altro)+'" aria-label="'+esc(p.t)+'" '+(o.act?o.act(p):'')+'><i>'+(p.ins?iconaInsegna(p.ins,p):icon(p.k||c))+'</i><span>'+esc(p.t)+'</span></button>'});
  if(grp)s+='<div class="mpg" style="left:'+pc(grp.x)+';top:'+pc(grp.y)+'" title="Il gruppo"><i>'+SHIELD+'</i></div>';
  s+='</div></div>';if(o.pop)s+=o.pop;return s+'</div>'}
// la legenda: tocca una categoria per nasconderla o rimostrarla
export function legend(pins,hide){const n={};pins.filter(p=>p.mp).forEach(p=>{const c=p.c||'luoghi';n[c]=(n[c]||0)+1});const ks=Object.keys(KC).filter(c=>n[c]);if(ks.length<2&&!hide.size)return '';
  return '<div class="mpleg" role="group" aria-label="Cosa mostrare sulla mappa">'+ks.map(c=>'<button type="button" data-mpk="'+c+'" class="'+(hide.has(c)?'off':'')+'" aria-pressed="'+!hide.has(c)+'" style="--k:'+KC[c]+'"><i>'+icon(c==='attivita'?'negozio':c)+'</i>'+KN[c]+' <small>'+n[c]+'</small></button>').join('')+'</div>'}
// la scheda che si apre toccando un segnalino: i dati principali della voce, senza cambiare pagina
export function popHTML(e,btns,secret){if(!e)return '';const c=kc(e.c),S=summary(e),sub=[CN[e.c]||'Altro'].concat(e.c==='attivita'&&e.tp?[e.tp]:[]).concat(e.g?[e.g]:[]).join(' · ');
  return '<div class="mpop" role="dialog" aria-label="'+esc(e.t)+'" style="--k:'+KC[c]+'"><button type="button" class="mpx" data-mpx aria-label="Chiudi">×</button>'+
    '<div class="mph2"><i>'+(ONMAP(e)||e.mp?iconaInsegna(insegna(e),e):icon(kindIcon(e)))+'</i><div><small>'+esc(sub)+'</small><b>'+esc(e.t||'Senza titolo')+'</b></div></div>'+
    (e.img&&/^data:image\//.test(e.img)?'<img class="mpim" alt="" src="'+e.img+'">':'')+
    (S.facts.length?'<dl>'+S.facts.map(f=>'<div><dt>'+esc(f[0])+'</dt><dd>'+esc(f[1])+'</dd></div>').join('')+'</dl>':'')+
    (S.txt?'<p>'+esc(S.txt)+'</p>':'')+(secret&&String(secret).trim()?'<div class="mpsec"><b>Segreto</b>'+esc(String(secret).trim().split('\n').slice(0,3).join(' · ')).slice(0,260)+'</div>':'')+(btns?'<div class="mpb">'+btns+'</div>':'')+'</div>'}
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
  let scIns='',T3=null,C3=null,in3=true,agg=null,terra=null,d3n='',d3v=false,rinvio=0;try{in3=localStorage.getItem('eco-map-3d-m')!=='0'}catch(x){}
  let meta=null,src='',sel=null,moving=false,busy='',SC=null,TAB=null,olds=[],pop=null,hide=new Set(),IDX=null,mainMeta=null,vm=MAIN,unW=null,armDel=0;
  try{hide=new Set(JSON.parse(localStorage.getItem('eco-map-hide-m')||'[]'))}catch(x){}
  try{vm=localStorage.getItem('eco-map-vm')||MAIN}catch(x){}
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
#mapm .mmaps{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch;margin-bottom:12px}
#mapm .mmaps>button,#mapm .mmaps>label{display:flex;flex-direction:column;align-items:flex-start;gap:2px;font:inherit;font-size:15px;font-weight:600;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.12);border-radius:10px;padding:8px 13px;cursor:pointer;min-width:120px;text-align:left}
#mapm .mmaps>button small{font-size:12px;font-weight:400;color:var(--muted)}
#mapm .mmaps>button.on{border-color:#e3c77a;background:rgba(227,199,122,.1);box-shadow:0 0 0 3px rgba(227,199,122,.1)}
#mapm .mmaps>label{position:relative;overflow:hidden;justify-content:center;border-style:dashed;color:var(--muted)}#mapm .mmaps>label input{position:absolute;inset:0;opacity:0;cursor:pointer}
#mapm .mname{font:700 16px "Alegreya SC",Georgia,serif;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;padding:6px 10px;width:200px}
#mapm .mname:focus{outline:none;border-color:#e3c77a}
#mapm .m3bar{gap:7px 8px;margin:-2px 0 8px}#mapm .ck3{font-size:14.5px;padding:6px 11px;opacity:.78}#mapm .ck3.on,#mapm .ck3.on:hover{opacity:1;color:#231806;text-shadow:none}#mapm .m3n{margin:0 0 10px;font-size:14.5px;line-height:1.4;color:var(--muted)}#mapm .c3host{border:1px solid rgba(var(--m-lr,255,255,255),.12)}
#mapm .mdel.armed{border-color:var(--danger);color:var(--danger)}
@media (max-width:900px){#mapm .mwrap{grid-template-columns:1fr}}`;document.head.appendChild(st);
  root.innerHTML='<section id="mapm"></section>';const R=root.querySelector('#mapm');
  const places=()=>(window.__cxAll?window.__cxAll():[]).filter(e=>PLACE(e.c)||ONMAP(e)||posOn(e,vm)).sort((a,b)=>String(a.t).localeCompare(String(b.t),'it'));
  const maps=()=>mapList(IDX,mainMeta),cur=()=>maps().find(m=>m.id===vm)||maps()[0];
  const metaRef=mid=>mid===MAIN?D('mappa','meta'):D('mappe',mid);
  // l'indice tiene nome e visibilità di ogni mappa: lo leggono anche i telefoni
  function setIdx(mid,o){const L=maps().map(m=>({id:m.id,nome:m.nome,vis:m.vis}));const i=L.findIndex(m=>m.id===mid);if(i<0)L.push(Object.assign({id:mid},o));else Object.assign(L[i],o);
    IDX=Object.assign({},IDX,{maps:L});return F.setDoc(D('mappa','indice'),{maps:L},{merge:true}).catch(()=>{})}
  function view(mid){if(mid!==vm||!unW){vm=mid;try{localStorage.setItem('eco-map-vm',mid)}catch(x){}sel=null;pop=null;moving=false;meta=null;src='';olds=[];
      if(unW)unW();unW=watchMap(F,db,table,mid,(m,sr,ids)=>{meta=m;src=sr;olds=ids;if(mid===MAIN)mainMeta=m;draw()})}}
  /* ---- Dorea in 3D */
  const puo3=()=>!!(meta&&src&&eDorea(vm,(cur()||{}).nome)&&haGl()),scrivi3=o=>{T3=Object.assign({},T3,o);F.setDoc(D('mappa','d3'),o,{merge:true}).catch(()=>{});draw()};
  const metti3=mp=>{moving=false;meta=Object.assign({},meta,{grp:{x:mp[0],y:mp[1],at:Date.now()}});draw();F.setDoc(metaRef(vm),{grp:meta.grp},{merge:true}).catch(()=>{})};
  const nuova3=()=>C3||(C3=citta({ruolo:'master',PG:window.PG||[],qualita:'alta',pin:id=>{if(sel||moving)return;terra=null;pop=pop===id?null:id;draw()},gruppo:metti3,mobili:()=>!!agg,
    suolo:(mp,xy)=>{if(moving){metti3(mp);return}if(sel){if(window.__cxPin)window.__cxPin(sel,mp,vm);setTimeout(draw,60);return}if(agg)return;if(pop){pop=null;draw();return}terra=terra?null:{mp,z:C3.zona(xy[0],xy[1])};draw()},
    // un segnalino rimesso al suo posto insegna come il foglio combacia: con due, gli altri si sistemano da soli
    segnalino:(id,xy)=>{const e=places().find(q=>q.id===id),p=e&&posOn(e,vm);if(!p||!agg)return;import('./combacia.js?v=8831624042').then(K=>{agg[id]=[[p[0],p[1]*(meta.h||3)/(meta.w||4)],C3.citta().aLarg(xy)];const V=Object.values(agg),T=K.daPunti(V.map(v=>v[0]),V.map(v=>v[1]));if(T)scrivi3({T:T.map(v=>+v.toFixed(6)),tv:meta.v,tn:-1})})},
    ko:()=>{in3=false;draw()}}));
  // la prima volta (e quando cambia l'immagine) il foglio caricato si confronta col mio, guardando le macchie di colore
  async function combacia3(forza){if(d3n||!src||!meta||!T3&&!d3v||T3&&T3.tv===meta.v&&!forza)return;d3n='…';const v=meta.v;try{const [K,Q]=await Promise.all([import('./combacia.js?v=8831624042'),import('./dorea.js?v=8831624042')]),im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});const c=document.createElement('canvas'),k=Math.min(1,1600/im.naturalWidth);c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);const r=K.combacia(K.macchie(c),Q.RIF);d3n='';if(meta&&meta.v===v)scrivi3(r?{T:r.T.map(x=>+x.toFixed(6)),tv:v,tn:r.n}:{T:null,tv:v,tn:0})}catch(e){d3n='';console.warn('combacia',e)}}
  const LUOGO=[[/tavern|locand|osteri|birr|ostell/i,'taverna'],[/molo|moli|porto|ascia|barc|pesc/i,'moli'],[/catacomb|cripta|cimiter|tomb|sotterran/i,'cripta'],[/fogn|cunicol/i,'fogne'],[/piazza|mercat/i,'piazza'],[/magazz|deposit|falegn|fucina|fabbr|bottega/i,'magazzino'],[/bosc|forest/i,'foresta'],[/fattori|campi|strada|sentier/i,'strada'],[/palazz|villa|residenz|cattedral|torre|bastion|caserm/i,'palazzo'],[/lago|canne|palud/i,'canneto'],[/vicol/i,'vicoli']],NL={taverna:'una taverna',moli:'i moli',cripta:'una cripta',fogne:'i cunicoli',piazza:'una piazza',magazzino:'un magazzino',foresta:'la foresta',strada:'una strada di campagna',palazzo:'un palazzo',canneto:'la riva del lago',vicoli:'i vicoli'};
  const LINS={locanda:'taverna',cantiere:'moli',molo:'moli',pesce:'moli',cripta:'cripta',cimitero:'cripta',piazza:'piazza',bosco:'foresta',acqua:'canneto',porta:'strada',campi:'strada',tempio:'palazzo',casa:'palazzo'},luogoDi=(e,mp)=>{const t=e?[e.t,e.tp,e.g,e.k].join(' '):'',m=e&&LUOGO.find(l=>l[0].test(t))||e&&LINS[insegna(e)]&&[0,LINS[insegna(e)]];if(m)return m[1];const p=C3&&C3.pronta()&&C3.dove(mp);return p?C3.zona(p[0],p[1]):'vicoli'};
  function draw(){if(C3&&C3.occupata()){clearTimeout(rinvio);rinvio=setTimeout(draw,220);return}const L=places(),k=getKey(),M=maps(),cm=cur(),tre=puo3()&&in3;if(!tre){terra=null;agg=null}
    const pins=pinsOn(L,vm).map(e=>pinOf(e,{dr:e.st!=='pub',on:e.id===sel||e.id===pop,nw:false}));
    if(pop&&!pins.some(p=>p.id===pop))pop=null;const pe=pop&&L.find(e=>e.id===pop);
    const grp=meta?grpPos(meta,SC,pinsOn(L.filter(e=>e.st==='pub'),vm)):null,vis=meta&&meta.vis!==false,tab=!!(TAB&&TAB.on&&(TAB.mid||MAIN)===vm);
    let h='<div class="mmaps" role="group" aria-label="Le mappe">'+M.filter(m=>m.has||m.id!==MAIN||!M.some(x=>x.id!==MAIN)).map(m=>{const n=L.filter(e=>posOn(e,m.id)).length;
      return '<button type="button" data-mview="'+esc(m.id)+'" class="'+(m.id===vm?'on':'')+'">'+esc(m.nome)+'<small>'+n+(n===1?' segnalino':' segnalini')+' · '+(m.vis?'visibile':'nascosta')+(TAB&&TAB.on&&(TAB.mid||MAIN)===m.id?' · sul tablet':'')+'</small></button>'}).join('')+
      '<label>+ Nuova mappa<input type="file" accept="image/*" data-mnew></label></div>';
    h+='<div class="mbar">'+(meta?'<input class="mname" data-mname value="'+esc(cm?cm.nome:'')+'" aria-label="Nome della mappa">':'')+'<label class="bt">'+(meta?'Cambia l’immagine':'Carica la mappa')+'<input type="file" accept="image/*" data-mup></label>';
    if(meta)h+='<button class="bt'+(vis?' gold':'')+'" type="button" data-mvis>'+(vis?'Visibile ai giocatori':'Nascosta ai giocatori')+'</button><button class="bt'+(tab?' gold':'')+'" type="button" data-mtab>'+(tab?'Sul tablet':'Mostra sul tablet')+'</button><button class="bt'+(moving?' gold':'')+'" type="button" data-mgrp>'+(moving?'Tocca dove si trova il gruppo':'Il gruppo è qui')+'</button>'+(vm!==MAIN?'<button class="bt mdel" type="button" data-mdel>Elimina mappa</button>':'');
    h+='<span class="sp"></span><span class="mbz">'+esc(busy)+'</span></div>';
    if(!meta||!src){R.innerHTML=h+(meta&&!src?'<p class="m0">La mappa si sta caricando…</p>':'<p class="m0">Carica una mappa: i luoghi del Codex si posizionano con un tocco e si accendono per i giocatori quando li sveli.</p>');return}
    const pb=pe?'<button type="button" data-mgo="'+esc(pe.id)+'">Apri nel Codex</button><button type="button" class="g" data-mmove="'+esc(pe.id)+'">Sposta</button><button type="button" class="g" data-msgn aria-expanded="'+(scIns===pe.id)+'">Insegna</button>'+(pe.st==='pub'?'':'<span class="mbz" style="align-self:center">bozza: la vedi solo tu</span>'):'';
    if(puo3()){const d=T3||{},ck=(a,on,t)=>'<button type="button" class="bt ck3'+(on?' on':'')+'" aria-pressed="'+!!on+'" '+a+'>'+t+'</button>';h+='<div class="mbar m3bar"><span class="m3s" role="group" aria-label="Come guardarla"><button type="button" data-m3="0" class="'+(tre?'':'on')+'">Disegno</button><button type="button" data-m3="1" class="'+(tre?'on':'')+'">In 3D</button></span>'+(tre?'<button class="bt'+(d.on?' gold':'')+'" type="button" data-m3on>'+(d.on?'Il gruppo la vede in 3D':'Mostrala in 3D anche al gruppo')+'</button>'+[['giorno','Giorno'],['tramonto','Tramonto'],['notte','Notte']].map(([v,n])=>ck('data-m3o="'+v+'"',(d.ora||'giorno')===v,n)).join('')+[['','Sereno'],['nebbia','Nebbia'],['pioggia','Pioggia'],['neve','Neve']].map(([v,n])=>ck('data-m3w="'+v+'"',(d.meteo||'')===v,n)).join('')+ck('data-m3v',d.velo,'Quartieri mai visti in ombra')+ck('data-m3a',agg,agg?'Fatto':'Sistema i segnalini'):'')+'</div>';
      if(tre)h+='<p class="m3n">'+(agg?'Trascina un segnalino sulla casa giusta: con due al loro posto, gli altri si sistemano da soli. <button type="button" class="lnkb" data-m3auto>Riprova da solo</button>':d.tn===0?'Non riconosco questo disegno: se i segnalini non cadono sulle case giuste, premi «Sistema i segnalini».':!d.on?'Per ora la vedi solo tu. Strade, case e luoghi sono quelli del tuo disegno; altezze, tetti e finestre li ha immaginati l’app.':'Trascina le miniature per spostare il gruppo: cammina per le strade su tutti gli schermi. Tocca un punto della città per prepararci uno scontro.')+'</p>'}
    const zt=pe?luogoDi(pe,posOn(pe,vm)):terra?terra.z:'',cb=zt&&window.__campo&&window.__campo.proponi?'<button type="button" class="g" data-mcampo="'+zt+'" data-mcn="'+esc(pe?pe.t:'')+'">Prepara qui il campo di battaglia</button>':'';
    const gri=pe&&scIns===pe.id?'<div class="mpins" role="group" aria-label="Scegli l’insegna"><button type="button" class="'+(pe.sg?'':'on')+'" data-msg="" title="La sceglie l’app dal nome">Automatica</button>'+INSEGNE.map(v=>'<button type="button" class="'+(insegna(pe)===v[0]?pe.sg?'on':'au':'')+'" data-msg="'+v[0]+'" title="'+esc(v[1])+'" aria-label="'+esc(v[1])+'">'+iconaInsegna(v[0])+'</button>').join('')+'</div>':'';
    const popH=pe?popHTML(pe,pb+(puo3()?cb:'')+gri,window.__cxSec&&window.__cxSec(pe.id)):tre&&terra&&cb?'<div class="mpop mpt" role="dialog" aria-label="Questo punto della città"><button type="button" class="mpx" data-mpx aria-label="Chiudi">×</button><div class="mph2"><div><small>Questo punto della città</small><b>'+esc(NL[terra.z].replace(/^./,c=>c.toUpperCase()))+'</b></div></div><div class="mpb">'+cb+'<button type="button" class="g" data-mqui>Il gruppo è qui</button></div></div>':'';
    h+='<div class="mwrap"><div>'+legend(pins,hide)+(tre?'<div class="mpw"><div class="c3host"></div>'+popH+'</div>':stage(meta,pins,grp,{act:p=>'data-mpin="'+esc(p.id)+'"',zoom:true,hide,pop:popH}))+'</div><aside class="mside">';
    const s=sel&&L.find(e=>e.id===sel),sp=s&&posOn(s,vm);
    if(s)h+='<div class="msel"><b>'+esc(s.t)+'</b>'+(sp?'Tocca la mappa per spostarlo.':'Tocca la mappa dove si trova.')+'<br>'+(s.st==='pub'?'Svelato: i giocatori lo vedono sulla mappa.':'Bozza: lo vedi solo tu finché non lo sveli.')+'<div>'+(sp?'<button class="bt ghost" type="button" data-mrm>Togli da questa mappa</button> ':'')+'<button class="bt ghost" type="button" data-mx>Fatto</button></div></div>';
    const on=L.filter(e=>posOn(e,vm)),off=L.filter(e=>!posOn(e,vm)&&PLACE(e.c)),row=e=>'<button type="button" class="'+(e.id===sel?'on':'')+'" data-msel="'+esc(e.id)+'"><i class="'+(e.st==='pub'?'':'dr')+'" style="background:'+(e.st==='pub'?KC[kc(e.c)]:'none')+'"></i>'+esc(e.t||'Senza titolo')+'<small>'+(e.st==='pub'?'svelato':'bozza')+'</small></button>';
    h+='<h3>Da posizionare</h3><p>Luoghi, attività e missioni. Le altre voci si mettono sulla mappa dal Codex.</p>'+(off.length?'<div class="ml">'+off.map(row).join('')+'</div>':'<p>'+(L.length?'Tutti i luoghi sono su questa mappa.':'Nel Codex non ci sono ancora luoghi.')+'</p>');
    if(on.length)h+='<h3>Su questa mappa</h3><div class="ml">'+on.map(row).join('')+'</div>';
    if(!k)h+='<p class="mbz">Con la parola del master vedi anche le bozze.</p>';
    const box=R.querySelector('.mpz'),keep=box&&R.dataset.vm===vm?{l:box.scrollLeft,t:box.scrollTop,z:R.querySelector('.mpi').style.getPropertyValue('--z')}:null;
    const ae=document.activeElement,nmF=ae&&ae.matches&&ae.matches('[data-mname]')?ae.value:null;
    R.innerHTML=h+'</aside></div>';R.dataset.vm=vm;mount(R,src,null);
    if(tre){const c=nuova3();c.dati({P:spille(pins,hide),g:grp,d3:T3||{},ar:(meta.h||3)/(meta.w||4)});c.prendi(!!(sel||moving));if(!root.hidden){const h=R.querySelector('.c3host'),t=h.getBoundingClientRect().top+scrollY;h.style.setProperty('--c3h',Math.max(440,innerHeight-Math.min(t,innerHeight*.45)-22)+'px');c.entra(h)}combacia3()}
    if(nmF!==null){const n=R.querySelector('[data-mname]');if(n){n.value=nmF;n.focus()}}
    const nb=R.querySelector('.mpz');if(nb)nb.classList.toggle('pick',!!(sel||moving));
    if(keep&&nb){if(keep.z)R.querySelector('.mpi').style.setProperty('--z',keep.z);nb.scrollLeft=keep.l;nb.scrollTop=keep.t}}
  R.addEventListener('click',e=>{const t=e.target;
    const mv0=t.closest('[data-mview]');if(mv0){view(mv0.dataset.mview);draw();return}
    const ps=t.closest('[data-msel]');if(ps){sel=sel===ps.dataset.msel?null:ps.dataset.msel;moving=false;pop=null;draw();return}
    const pk=t.closest('[data-mpk]');if(pk){const c=pk.dataset.mpk;hide.has(c)?hide.delete(c):hide.add(c);try{localStorage.setItem('eco-map-hide-m',JSON.stringify([...hide]))}catch(x){}draw();return}
    if(t.closest('[data-mpx]')){pop=null;terra=null;draw();return}
    if(t.closest('[data-msgn]')){scIns=scIns===pop?'':pop;draw();return}const sg=t.closest('[data-msg]');if(sg&&pop){if(window.__cxSg)window.__cxSg(pop,sg.dataset.msg);setTimeout(draw,60);return}
    const m3=t.closest('[data-m3]');if(m3){in3=m3.dataset.m3==='1';try{localStorage.setItem('eco-map-3d-m',in3?'1':'0')}catch(x){}pop=null;terra=null;draw();return}
    if(t.closest('[data-m3on]')){scrivi3({on:T3&&T3.on?0:1});return}const mo=t.closest('[data-m3o]');if(mo){scrivi3({ora:mo.dataset.m3o});return}const mw=t.closest('[data-m3w]');if(mw){scrivi3({meteo:mw.dataset.m3w});return}
    if(t.closest('[data-m3v]')){scrivi3({velo:T3&&T3.velo?0:1});return}if(t.closest('[data-m3a]')){agg=agg?null:{};pop=null;terra=null;draw();if(agg&&C3)C3.tutta(false,true);return}if(t.closest('[data-m3auto]')){agg={};d3v=true;combacia3(true);return}
    if(t.closest('[data-mqui]')&&terra){const p=terra.mp;terra=null;metti3(p);return}
    const mc=t.closest('[data-mcampo]');if(mc){const d=T3||{},z=mc.dataset.mcampo;pop=null;terra=null;draw();window.__campo.proponi(z,mc.dataset.mcn||'',/^(cripta|fogne)$/.test(z)?'':d.ora||'',d.meteo||'');return}
    const go=t.closest('[data-mgo]');if(go){pop=null;location.hash='codex/'+encodeURIComponent(go.dataset.mgo);return}
    const mv=t.closest('[data-mmove]');if(mv){sel=mv.dataset.mmove;pop=null;moving=false;draw();return}
    const pp=t.closest('[data-mpin]');if(pp&&!sel&&!moving){pop=pop===pp.dataset.mpin?null:pp.dataset.mpin;draw();return}
    if(pop&&!sel&&!moving&&t.closest('.mpi')&&!t.closest('.mpop')){pop=null;draw();return}
    if(t.closest('[data-mx]')){sel=null;draw();return}
    if(t.closest('[data-mrm]')&&sel){if(window.__cxPin)window.__cxPin(sel,null,vm);setTimeout(draw,60);return}
    if(t.closest('[data-mgrp]')){moving=!moving;sel=null;draw();return}
    if(t.closest('[data-mvis]')){const v=!(meta&&meta.vis!==false);meta=Object.assign({},meta,{vis:v});if(vm===MAIN)mainMeta=meta;F.setDoc(metaRef(vm),{vis:v},{merge:true}).catch(()=>{});setIdx(vm,{vis:v});draw();return}
    if(t.closest('[data-mtab]')){const on=!(TAB&&TAB.on&&(TAB.mid||MAIN)===vm);TAB={on,mid:vm,at:Date.now()};draw();F.setDoc(D('stato','mappa'),TAB).catch(()=>{});return}
    const dl=t.closest('[data-mdel]');if(dl&&vm!==MAIN){if(Date.now()-armDel>3500){armDel=Date.now();dl.classList.add('armed');dl.textContent='Conferma: elimina «'+(cur()?cur().nome:'')+'»';setTimeout(()=>{if(Date.now()-armDel>=3400)draw()},3500);return}
      armDel=0;const mid=vm,ids=olds.slice();view(MAIN);const L=maps().filter(m=>m.id!==mid).map(m=>({id:m.id,nome:m.nome,vis:m.vis}));IDX=Object.assign({},IDX,{maps:L});
      F.setDoc(D('mappa','indice'),{maps:L},{merge:true}).catch(()=>{});F.deleteDoc(D('mappe',mid)).catch(()=>{});ids.forEach(i=>F.deleteDoc(D('mappe',mid,'img',i)).catch(()=>{}));
      if(TAB&&TAB.mid===mid){TAB={on:false,mid:MAIN,at:Date.now()};F.setDoc(D('stato','mappa'),TAB).catch(()=>{})}draw();return}
    const mi=t.closest('.mpi');if(mi&&(sel||moving)){const r=mi.getBoundingClientRect(),x=+((e.clientX-r.left)/r.width).toFixed(4),y=+((e.clientY-r.top)/r.height).toFixed(4);
      if(moving){moving=false;meta=Object.assign({},meta,{grp:{x,y,at:Date.now()}});draw();F.setDoc(metaRef(vm),{grp:meta.grp},{merge:true}).catch(()=>{});return}
      if(window.__cxPin)window.__cxPin(sel,[x,y],vm);setTimeout(draw,60)}});
  R.addEventListener('change',e=>{const n=e.target.closest('[data-mname]');if(n){const v=n.value.trim()||'Mappa';F.setDoc(metaRef(vm),{nome:v},{merge:true}).catch(()=>{});setIdx(vm,{nome:v});n.blur();draw()}});
  R.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('[data-mname]'))e.target.blur()});
  R.addEventListener('focusout',e=>{const n=e.target.closest&&e.target.closest('[data-mname]');if(n)setTimeout(draw,0)});
  // carica un'immagine: sulla mappa che stai guardando, oppure come mappa nuova (nascosta ai giocatori finché non la mostri)
  async function upload(file,mid,fresh){busy='Preparo la mappa…';draw();
    try{const m=await shrinkMap(file),v=Date.now(),parts=[];for(let i=0;i<m.url.length;i+=700000)parts.push(m.url.slice(i,i+700000));
      const put=(i,d)=>mid===MAIN?F.setDoc(D('mappa','img-'+i),d):F.setDoc(D('mappe',mid,'img',String(i)),d);
      for(let i=0;i<parts.length;i++){busy='Carico la mappa: '+(i+1)+' di '+parts.length+'…';draw();await put(i,{s:parts[i],v})}
      const nome=fresh?(String(file.name||'').replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ').trim().slice(0,40)||'Nuova mappa'):null;
      const o={n:parts.length,v,w:m.w,h:m.h,vis:fresh?false:(meta?meta.vis!==false:true)};if(nome)o.nome=nome;
      await F.setDoc(metaRef(mid),o,{merge:true});if(fresh)await setIdx(mid,{nome,vis:false});
      if(!fresh)olds.filter(id=>+(mid===MAIN?id.slice(4):id)>=parts.length).forEach(id=>F.deleteDoc(mid===MAIN?D('mappa',id):D('mappe',mid,'img',id)).catch(()=>{}));busy=''}
    catch(x){busy='Questa immagine non si apre: prova con un JPG o un PNG.'}draw()}
  R.addEventListener('change',e=>{const f=e.target.closest('[data-mup]');if(f&&f.files[0]){upload(f.files[0],vm,false);return}
    const nf=e.target.closest('[data-mnew]');if(nf&&nf.files[0]){const file=nf.files[0];if(!mainMeta&&vm===MAIN){upload(file,MAIN,false);return}
      const mid='m'+Date.now().toString(36);view(mid);upload(file,mid,true)}});
  F.onSnapshot(D('mappa','indice'),d=>{IDX=d.exists()?d.data():null;if(vm!==MAIN&&!busy&&!maps().some(m=>m.id===vm))view(MAIN);draw()},()=>{});
  F.onSnapshot(D('mappa','meta'),d=>{mainMeta=d.exists()?d.data():null;if(vm===MAIN)return;draw()},()=>{});
  F.onSnapshot(D('mappa','d3'),d=>{T3=d.exists()?d.data():null;d3v=true;draw()},()=>{});
  F.onSnapshot(D('stato','scena'),d=>{SC=d.exists()?d.data():null;draw()},()=>{});
  F.onSnapshot(D('stato','mappa'),d=>{TAB=d.exists()?d.data():null;draw()},()=>{});
  addEventListener('eco-cx',()=>{if(!root.hidden)draw()});
  // «Sulla mappa» da una voce: si apre la mappa dove sta, oppure quella che stai guardando
  addEventListener('eco-pane',e=>{if(e.detail&&e.detail.p==='mappa'){if(e.detail.arg){sel=e.detail.arg;moving=false;const it=(window.__cxAll?window.__cxAll():[]).find(x=>x.id===sel);
      if(it&&!posOn(it,vm)){const m=maps().find(m=>posOn(it,m.id));if(m)view(m.id)}}draw()}});
  view(vm);if(onKey)onKey(draw);draw()}

/* ---------------------------------------------------------------- nel diario dei giocatori */
export function giocatore({E,LS,code,ready}){
  let T3=null,C3=null,no3=LS.g('eco-map-3d')==='0',riT=0;
  let meta=null,src='',SC=null,cx={},pop=null,hide=new Set(),IDX=null,mainMeta=null,TAB=null,vm=null,pick=LS.g('eco-map-pick')||'',unW=null,FX=null;const seenK='eco-map-seen-'+code;let seen=+LS.g(seenK)||0,seen0=0;
  try{hide=new Set(JSON.parse(LS.g('eco-map-hide')||'[]'))}catch(x){}
  const st=document.createElement('style');st.textContent=MAP_CSS+'#dia .c3host{--c3h:max(360px,calc(100vh - 372px))}@media(min-width:900px){#dia .c3host{--c3h:calc(100vh - 300px)}}#dia .mpz{max-height:calc(100vh - 230px);border:1px solid var(--line)}#dia .mph{margin:12px 0 0;font-size:13.5px;color:var(--muted)}#dia .mmsel{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 8px}#dia .mmsel button{font:inherit;font-size:14px;font-weight:600;color:inherit;background:none;border:1px solid var(--line);border-radius:999px;padding:6px 13px;cursor:pointer}#dia .mmsel button.on{border-color:var(--accent);color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent)}';document.head.appendChild(st);
  const all=()=>Object.keys(cx).map(id=>Object.assign({id},cx[id]));
  const visible=()=>mapList(IDX,mainMeta).filter(m=>m.vis&&m.has);
  // quale mappa: quella scelta dal giocatore, se è ancora visibile; altrimenti quella sul tablet; altrimenti la prima
  const want=()=>{const V=visible();if(!V.length)return null;const tm=TAB&&TAB.on?(TAB.mid||MAIN):null;
    if(pick&&V.some(m=>m.id===pick))return pick;if(tm&&V.some(m=>m.id===tm))return tm;return V[0].id};
  function sync(){const w=want();if(w===vm&&(unW||!FX))return;vm=w;meta=null;src='';if(unW){unW();unW=null}
    if(w&&FX)unW=watchMap(FX.F,FX.db,code,w,(m,sr)=>{meta=m;src=sr;if(w===MAIN)mainMeta=m;re()});re()}
  const pins=()=>vm?pinsOn(all(),vm):[];
  // aprire o chiudere la scheda non sposta la mappa
  const tre=()=>!!(T3&&T3.on&&meta&&eDorea(vm,(mapList(IDX,mainMeta)[0]||{}).nome)&&haGl()),su3=()=>tre()&&!no3;
  const nuova3=()=>C3||(C3=citta({ruolo:'pg',PG:window.ECO_PG||[],qualita:'bassa',pin:id=>{pop=pop===id?null:id;re0()},suolo:()=>{if(pop){pop=null;re0()}},ko:()=>{haGl.v=false;C3=null;re0()}}));
  let keep=null;const re0=()=>{if(C3&&C3.occupata()){clearTimeout(riT);riT=setTimeout(re0,220);return}const box=document.querySelector('#dia .dmap .mpz'),mi=box&&box.querySelector('.mpi');keep=box?{l:box.scrollLeft,t:box.scrollTop,z:mi&&mi.style.getPropertyValue('--z')}:null;if(window.__diaRefresh)window.__diaRefresh()};
  document.addEventListener('click',e=>{const t=e.target;if(!t.closest||!t.closest('#dia .dmap'))return;
    const m3=t.closest('[data-m3]');if(m3){no3=m3.dataset.m3==='0';LS.s('eco-map-3d',no3?'0':'1');pop=null;re0();return}
    const mm=t.closest('[data-mmap]');if(mm){pick=mm.dataset.mmap;LS.s('eco-map-pick',pick);pop=null;keep=null;sync();if(window.__diaRefresh)window.__diaRefresh();return}
    const pk=t.closest('[data-mpk]');if(pk){const c=pk.dataset.mpk;hide.has(c)?hide.delete(c):hide.add(c);LS.s('eco-map-hide',JSON.stringify([...hide]));re0();return}
    if(t.closest('[data-mpx]')){pop=null;re0();return}
    const pp=t.closest('[data-mpop]');if(pp){e.stopPropagation();pop=pop===pp.dataset.mpop?null:pp.dataset.mpop;re0();return}
    if(pop&&t.closest('.mpi')&&!t.closest('.mpop')){pop=null;re0()}},true);
  window.__mappa={
    has:()=>visible().length>0,
    body(focus){if(focus){const e=cx[focus],V=visible();if(e&&!posOn(Object.assign({id:focus},e),vm)){const m=V.find(m=>posOn(e,m.id));if(m&&m.id!==vm){pick=m.id;LS.s('eco-map-pick',pick);sync()}}}
      const V=visible(),sw=V.length>1?'<div class="mmsel" role="group" aria-label="Le mappe">'+V.map(m=>'<button type="button" data-mmap="'+esc(m.id)+'" class="'+(m.id===vm?'on':'')+'">'+esc(m.nome)+'</button>').join('')+'</div>':'';
      if(!meta||!src)return sw+'<p class="mph">La mappa si sta caricando…</p>';
      const P=pins(),g=grpPos(meta,SC,P),now=Date.now();
      const L=P.map(e=>pinOf(e,{on:e.id===focus||e.id===pop,nw:now-(e.rv||0)<20*60e3||((e.rv||0)>seen&&now-(e.rv||0)<3*86400e3)}));
      if(pop&&!P.some(e=>e.id===pop))pop=null;const pe=pop&&P.find(e=>e.id===pop);
      const pp=pe?popHTML(pe,'<button type="button" data-a="dv" data-v="e:'+esc(pe.id)+'">Apri la voce</button>'):'',s3=tre()?'<div style="margin:0 0 9px"><span class="m3s" role="group" aria-label="Come guardarla"><button type="button" data-m3="1" class="'+(no3?'':'on')+'">In 3D</button><button type="button" data-m3="0" class="'+(no3?'on':'')+'">Disegno</button></span></div>':'';
      return sw+s3+legend(L,hide)+(su3()?'<div class="mpw"><div class="c3host"></div>'+pp+'</div>':stage(meta,L,g,{act:p=>'data-mpop="'+esc(p.id)+'"',zoom:true,hide,pop:pp}))+(P.length?'':'<p class="mph">I luoghi compaiono sulla mappa man mano che li scoprite.</p>')},
    after(root,focus){if(!meta||!src)return;const P=pins(),f=focus&&P.find(e=>e.id===focus),g=grpPos(meta,SC,P);
      const h3=root.querySelector('.c3host');if(h3){const c=nuova3(),now=Date.now();c.dati({P:spille(P.map(e=>pinOf(e,{on:e.id===focus||e.id===pop,nw:now-(e.rv||0)<20*60e3||((e.rv||0)>seen&&now-(e.rv||0)<3*86400e3)})),hide),g,d3:T3||{},ar:(meta.h||3)/(meta.w||4)});c.entra(h3);if(f&&c.__f!==focus){c.__f=focus;const v=()=>c.pronta()?setTimeout(()=>c.mostra(f.mp,60000),900):setTimeout(v,300);v()}else if(!focus)c.__f=null;if(!focus&&!seen0){seen0=1;setTimeout(()=>{seen=Date.now();LS.s(seenK,String(seen))},20000)}return}
      if(keep){const k=keep;keep=null;mount(root,src,null);const box=root.querySelector('.mpz'),mi=root.querySelector('.mpi');if(box&&mi){if(k.z)mi.style.setProperty('--z',k.z);box.scrollLeft=k.l;box.scrollTop=k.t}return}
      mount(root,src,f?{x:f.mp[0],y:f.mp[1]}:g,focus?2:1);
      if(!focus){seen=Date.now();LS.s(seenK,String(seen))}},
    at:id=>{const e=cx[id];return !!(e&&visible().some(m=>posOn(e,m.id)))},
    nw:()=>visible().some(m=>pinsOn(all(),m.id).some(e=>(e.rv||0)>seen))};
  const re=()=>re0();
  ready.then(x=>{if(!x)return;const {F,db}=x,D=(...p)=>F.doc(db,'tavoli',code,...p),C=(...p)=>F.collection(db,'tavoli',code,...p);FX={F,db};
    F.onSnapshot(D('mappa','d3'),d=>{T3=d.exists()?d.data():null;re()},()=>{});
    F.onSnapshot(D('mappa','indice'),d=>{IDX=d.exists()?d.data():null;sync();re()},()=>{});
    F.onSnapshot(D('mappa','meta'),d=>{mainMeta=d.exists()?d.data():null;sync();re()},()=>{});
    F.onSnapshot(D('stato','mappa'),d=>{const o=d.exists()?d.data():null,ch=!TAB||!o||(TAB.mid||MAIN)!==(o.mid||MAIN)||!!TAB.on!==!!o.on;TAB=o;if(ch&&o&&o.on){pick='';LS.s('eco-map-pick','')}sync()},()=>{});
    F.onSnapshot(C('codex'),q=>{cx={};q.docs.forEach(d=>{cx[d.id]=d.data()});re()},()=>{});
    F.onSnapshot(D('stato','scena'),d=>{SC=d.exists()?d.data():null;re()},()=>{});sync()})}
