// sulla scheda di un giocatore: tiri chiesti dal master, turni di combattimento, messaggi dal master
import {deviceKey,open,can} from './cripta.js';
export function start({F,db,code,dev,E,LS}){
  const esc=E.esc,me=E.id,AGO=t=>{const s=(Date.now()-t)/1000;return s<60?'ora':s<3600?Math.floor(s/60)+' min fa':s<86400?Math.floor(s/3600)+' h fa':Math.floor(s/86400)+' g fa'};
  const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
  const ref=F.doc(db,'tavoli',code,'pg',me);
  // la chiave di questo dispositivo, perché il master possa scrivergli in riservato
  if(can)deviceKey().then(kp=>{const K='eco-pk-'+code+'-'+me;if(LS.g(K))return;
    F.setDoc(ref,{pk:{[dev]:{k:kp.pub,at:Date.now()}}},{merge:true}).then(()=>LS.s(K,'1')).catch(()=>{})}).catch(()=>{});

  const st=document.createElement('style');st.textContent=`
#tv{position:fixed;left:0;right:0;z-index:72;display:flex;flex-direction:column;gap:8px;padding:0 12px;pointer-events:none}
#tv .tvi{pointer-events:auto;max-width:620px;width:100%;margin:0 auto;display:flex;align-items:center;gap:12px;padding:11px 12px 11px 14px;border-radius:12px;background:var(--surface);border:1px solid var(--accent);box-shadow:0 10px 28px rgba(0,0,0,.55);animation:tvin .35s cubic-bezier(.2,.8,.2,1)}
#tv .tvi.turn{background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 26%,var(--surface)),var(--surface));border-width:2px}
#tv .tvi.soft{border-color:var(--line);opacity:.95;padding:8px 12px}#tv .tvi.soft .tx b{font-size:14.5px}
#tv .tx{flex:1;min-width:0}#tv .tx b{display:block;font-size:16px;line-height:1.2}#tv .tx small{display:block;color:var(--muted);font-size:13px;margin-top:2px}
#tv .turn .tx b{font-size:20px;color:var(--accent)}
#tv button{flex:none;font:inherit;font-size:15px;font-weight:700;border-radius:9px;padding:10px 14px;border:1px solid var(--accent);background:var(--accent);color:var(--bg);cursor:pointer}
#tv button.gh{background:none;color:var(--muted);border-color:var(--line);font-weight:400;padding:10px 12px}
@keyframes tvin{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#tv .tvi{animation:none}}
#msg .mm{border-top:1px solid var(--line);padding:12px 0}#msg .mm:first-of-type{border-top:0;padding-top:4px}
#msg .mh{display:flex;align-items:baseline;gap:8px}#msg .mh b{flex:1}#msg .mh small{color:var(--muted);font-size:12.5px;white-space:nowrap}
#msg .pv{display:inline-block;font-size:11.5px;color:var(--accent);border:1px solid var(--accent);border-radius:20px;padding:1px 8px;margin-left:6px;vertical-align:2px}
#msg .mt{white-space:pre-wrap;line-height:1.55;margin-top:6px}
#msg img{display:block;width:100%;border-radius:8px;margin-top:10px;border:1px solid var(--line);cursor:zoom-in}
#msg .nw b{color:var(--accent)}
.mdot{position:absolute;top:6px;right:calc(50% - 26px);width:8px;height:8px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 2px var(--bg)}
#mview{position:fixed;inset:0;z-index:95;background:rgba(0,0,0,.92);display:flex;align-items:center;justify-content:center;padding:14px}
#mview img{max-width:100%;max-height:100%;border-radius:6px}`;
  document.head.appendChild(st);
  const tv=document.createElement('div');tv.id='tv';document.body.appendChild(tv);
  const hd=document.querySelector('header');
  const pos=()=>{tv.style.top=((hd?hd.getBoundingClientRect().bottom:0)+8)+'px'};
  if(hd&&window.ResizeObserver)new ResizeObserver(pos).observe(hd);addEventListener('resize',pos);pos();

  // --- tiri chiesti dal master
  let reqs=[],done=new Set(),pend=null,stato=null,msgs=[],seenM=new Set(),hideM=new Set();
  try{JSON.parse(LS.g('eco-ans-'+code)||'[]').forEach(x=>done.add(x))}catch(e){}
  try{JSON.parse(LS.g('eco-msg-'+code+'-'+me)||'[]').forEach(x=>seenM.add(x))}catch(e){}
  const keepDone=()=>LS.s('eco-ans-'+code,JSON.stringify([...done].slice(-80)));
  const keepSeen=()=>LS.s('eco-msg-'+code+'-'+me,JSON.stringify([...seenM].slice(-200)));
  const AB={};E.AB.forEach(a=>{AB[a[0]]=a[1]});
  const what=r=>r.t==='save'?'Tiro salvezza su '+(AB[r.ab]||''):r.t==='skill'?r.sk:r.t==='check'?'Prova di '+(AB[r.ab]||''):'Iniziativa';
  window.__ecoOn=(ev,d)=>{
    if(ev!=='roll'||!pend||Date.now()-pend.t>90000)return;
    if(pend.l&&d.label!==pend.l)return;pend.l=d.label;
    F.setDoc(F.doc(db,'tavoli',code,'risposte',pend.id),{[me]:{v:d.total,n:d.nat,at:Date.now()}},{merge:true}).catch(()=>{});
    done.add(pend.id);keepDone();draw()};
  E.ACT.tira=v=>{const r=reqs.find(x=>x.id===v);if(!r)return;pend={id:r.id,t:Date.now(),l:null};E.ask(r)};
  E.ACT.finturno=()=>{if(!stato)return;F.setDoc(F.doc(db,'tavoli',code,'scontro','fine'),{pg:me,r:stato.round,t:stato.turn,at:Date.now()}).catch(()=>{});
    stato=Object.assign({},stato,{_sent:1});draw()};
  E.ACT.leggi=()=>{E.ACT.tab('storia')};
  E.ACT.chiudimsg=v=>{hideM.add(v);draw()};
  let lastTurn='';
  function draw(){
    let h='';
    reqs.filter(r=>!done.has(r.id)).slice(0,2).forEach(r=>{h+='<div class="tvi"><div class="tx"><b>'+esc(what(r))+'</b><small>lo chiede il master</small></div><button data-a="tira" data-v="'+esc(r.id)+'">Tira</button></div>'});
    if(stato&&stato.on&&stato.order&&stato.order.length){const o=stato.order,c=o[stato.turn],n=o[(stato.turn+1)%o.length];
      if(c&&c.id==='pg:'+me&&!stato._sent)h+='<div class="tvi turn"><div class="tx"><b>Tocca a te</b><small>Round '+(stato.round||1)+'</small></div><button class="gh" data-a="finturno">Fine del turno</button></div>';
      else if(n&&n.id==='pg:'+me&&o.length>1)h+='<div class="tvi soft"><div class="tx"><b>Dopo tocca a te</b><small>ora agisce '+esc(c?c.n:'')+'</small></div></div>'}
    const fresh=msgs.filter(m=>!seenM.has(m.id)&&!hideM.has(m.id)&&Date.now()-m.at<15*60e3);
    if(fresh.length&&E.S().tab!=='storia')h+='<div class="tvi soft"><div class="tx"><b>Il master ti ha scritto</b><small>'+esc(fresh[0].titolo||'')+'</small></div><button data-a="leggi">Leggi</button><button class="gh" data-a="chiudimsg" data-v="'+esc(fresh[0].id)+'" aria-label="Chiudi">✕</button></div>';
    tv.innerHTML=h;pos();const mn=document.getElementById('main');if(mn)mn.style.paddingTop=h?(tv.offsetHeight+18)+'px':'';
    const b=document.querySelector('nav [data-v="storia"]');if(b){let d=b.querySelector('.mdot');const un=msgs.some(m=>!seenM.has(m.id));
      if(un&&!d){d=document.createElement('i');d.className='mdot';b.style.position='relative';b.appendChild(d)}else if(!un&&d)d.remove()}}

  F.onSnapshot(F.collection(db,'tavoli',code,'richieste'),q=>{
    const before=new Set(reqs.map(r=>r.id));
    reqs=q.docs.map(d=>Object.assign({id:d.id},d.data())).filter(r=>(r.a||[]).indexOf(me)>=0&&Date.now()-(r.at||0)<30*60e3).sort((a,b)=>b.at-a.at);
    if(reqs.some(r=>!before.has(r.id)&&!done.has(r.id)))vib([70,50,70]);draw()},()=>{});
  F.onSnapshot(F.doc(db,'tavoli',code,'scontro','stato'),s=>{
    stato=s.exists()?s.data():null;
    const k=stato&&stato.on?stato.round+':'+stato.turn:'';
    const mine=stato&&stato.on&&stato.order&&stato.order[stato.turn]&&stato.order[stato.turn].id==='pg:'+me;
    if(mine&&k!==lastTurn)vib([90,60,90,60,160]);lastTurn=mine?k:'';draw()},()=>{});

  // --- messaggi dal master: a tutti, oppure riservati a questo personaggio
  const mview=src=>{const v=document.createElement('div');v.id='mview';v.innerHTML='<img alt="">';v.querySelector('img').src=src;v.addEventListener('click',()=>v.remove());document.body.appendChild(v)};
  function msgHTML(){if(!msgs.length)return '';
    return E.card('Dal master',msgs.map(m=>'<div class="mm'+(seenM.has(m.id)?'':' nw')+'"><div class="mh"><b>'+esc(m.titolo||'Messaggio')+(m.priv?'<span class="pv">solo per te</span>':'')+'</b><small>'+AGO(m.at)+'</small></div>'+(m.testo?'<div class="mt">'+(window.__cxLink||esc)(m.testo)+'</div>':'')+(m.img&&/^data:image\//.test(m.img)?'<img alt="" data-src="'+m.id+'">':'')+'</div>').join(''),{id:'msg'})}
  function fillImgs(sec){(sec||document).querySelectorAll('#msg img[data-src]').forEach(im=>{const m=msgs.find(x=>x.id===im.dataset.src);if(m&&m.img){im.src=m.img;im.onclick=()=>mview(m.img)}})}
  function markRead(){const un=msgs.filter(m=>!seenM.has(m.id));if(!un.length)return;
    un.forEach(m=>{seenM.add(m.id);F.setDoc(F.doc(db,'tavoli',code,'letti',m.id),{[me]:Date.now()},{merge:true}).catch(()=>{})});keepSeen();
    setTimeout(()=>{document.querySelectorAll('#msg .nw').forEach(x=>x.classList.remove('nw'))},4000)}
  function placeMsg(sec,here){const el=document.getElementById('msg'),h=msgHTML();
    if(el){if(h){el.outerHTML=h}else el.remove()}else if(h&&sec)sec.insertAdjacentHTML('afterbegin',h);
    fillImgs();if((here||E.S().tab==='storia')&&h)markRead()}
  const prev=window.__ecoExtra;
  window.__ecoExtra=(t,sec)=>{if(prev)prev(t,sec);if(t==='storia'){placeMsg(sec,true);setTimeout(draw,0)}};
  F.onSnapshot(F.collection(db,'tavoli',code,'messaggi'),async q=>{
    const out=[];
    for(const d of q.docs){const m=d.data();
      if(m.to==='tutti')out.push({id:d.id,titolo:m.titolo,testo:m.testo,img:m.img,at:m.at||0});
      else if(m.to===me&&m.enc&&can){try{const o=await open(m.enc,dev);if(o)out.push({id:d.id,titolo:o.titolo,testo:o.testo,img:o.img,at:m.at||0,priv:1})}catch(e){}}}
    const nw=out.some(m=>!seenM.has(m.id)&&!msgs.find(x=>x.id===m.id));
    msgs=out.sort((a,b)=>b.at-a.at);if(nw)vib([40,40,40]);
    placeMsg(E.S().tab==='storia'?document.getElementById('s-storia'):null);draw()},()=>{});
  setInterval(draw,60000);
}
