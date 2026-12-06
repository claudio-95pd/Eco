// lo schermo del tavolo: il tablet al centro registra la serata e mostra a tutti la scena, il volto del PNG che parla,
// l'ordine dei turni, i tiri appena fatti e lo stato del gruppo. Mostra solo quello che possono vedere tutti:
// la parola del master qui serve soltanto per registrare, e la pagina del master su questo tablet la chiede comunque.
import {ready,table} from './sync.js';
import {plain} from './codex.js';
const PG=window.PG||[],$=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LS={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}},d(k){try{localStorage.removeItem(k)}catch(e){}}};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const clock=ms=>{const s=Math.max(0,Math.floor(ms/1000));return Math.floor(s/3600)+':'+String(Math.floor(s%3600/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const pgOf=id=>PG.find(p=>p.id===id);
const ST_N={ok:'Illeso',fer:'Ferito',mal:'Malconcio',str:'Allo stremo',ko:'Sconfitto'};
const ini=n=>{const w=String(n||'?').trim().split(/\s+/);return (w[0][0]+(w[1]?(/^\d+$/.test(w[1])?w[1]:w[1][0]):'')).toUpperCase().slice(0,3)};
const url=u=>'url("'+String(u).replace(/"/g,'%22')+'")';
const KQ='eco-scr-'+(table||''),KON='eco-scr-on-'+(table||'');
let qk=LS.g(KQ);const kcbs=[];
const SES={};let F=null,db=null,PGD={},SC=null,PN=null,FT=null,prevFT=null,seen={ft:0,sc:0,pn:0},rollsSeen={},T0=Date.now(),recapOf=null;

async function keyOf(w){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(table+':'+w));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)}
const sesNow=()=>{const td=ymd(new Date());return Object.values(SES).filter(s=>s.dt===td).sort((a,b)=>(b.n||0)-(a.n||0))[0]||null};
const sesPrev=()=>{const cur=sesNow();return Object.values(SES).filter(s=>(!cur||s.id!==cur.id)&&(s.riassunto||'').trim()).sort((a,b)=>(b.n||0)-(a.n||0))[0]||null};

/* ---------------- i momenti a schermo intero, uno alla volta ---------------- */
const FX=$('#fx'),Q=[];let busy=false;
function fx(html,cls,ms,style){if(Q.length>3)Q.splice(0,Q.length-3);Q.push({html,cls,ms,style});if(!busy)next()}
function next(){const it=Q.shift();if(!it){busy=false;return}busy=true;const el=document.createElement('div');el.className='fxi '+it.cls;if(it.style)el.setAttribute('style',it.style);el.innerHTML=it.html;FX.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>{el.remove();next()},450)},it.ms)}
const fxScene=(t,s)=>fx((s?'<small>'+esc(s)+'</small>':'')+'<b>'+esc(t)+'</b><i></i>','fx-scene',4200);
const fxBig=(t,s,c)=>fx('<b>'+esc(t)+'</b>'+(s?'<small>'+esc(s)+'</small>':''),'fx-big '+(c||''),2900);
const fxCrit=(n,l)=>fx('<b>'+n+'</b><small>'+esc(l)+'</small>','fx-crit '+(n===20?'hi':'lo'),2300);
function fxTurn(e){const p=e.id.startsWith('pg:')&&pgOf(e.id.slice(3));
  fx('<div class="band"></div>'+(p?'<div class="face" style="background-image:url(ritratti/'+encodeURIComponent(p.id)+'.jpg)"></div>':'<div class="medal">'+esc(ini(e.n))+'</div>')+'<div class="tx"><small>Tocca a</small><b>'+esc(p?p.short:e.n)+'</b></div>','fx-turn',1900,'--c:'+(p?p.accent:'#c4473a'))}
let noteT=0;function note(html){const n=$('#note');n.innerHTML=html;n.hidden=false;clearTimeout(noteT);noteT=setTimeout(()=>{n.hidden=true},9000)}
window.__regNote=note;

/* ---------------- la scena ---------------- */
let bgi=0;
function setBg(u){const L=document.querySelectorAll('#bg .l'),nx=L[bgi^1],src=u||'dorea.jpg';if(setBg.cur===src)return;setBg.cur=src;
  const im=new Image();im.onload=im.onerror=()=>{if(setBg.cur!==src)return;nx.style.backgroundImage=url(src);L[bgi].classList.remove('on');nx.classList.add('on');bgi^=1};im.src=src}
function drawScene(){const s=SC&&SC.t?SC:null;$('#where b').textContent=s?s.t:'I segreti di Dorea';$('#where span').textContent=s?(s.s||''):'';setBg(s&&s.img)}
function drawNpc(){const box=$('#npc'),p=PN&&PN.on&&PN.t?PN:null;if(!p){box.classList.remove('on');return}
  const pf=box.querySelector('.pf'),k=p.t+'|'+p.at;if(box.__k===k&&box.classList.contains('on'))return;box.__k=k;
  const fill=()=>{pf.className='pf'+(p.img?'':' none');pf.style.backgroundImage=p.img?url(p.img):'';pf.textContent=p.img?'':ini(p.t).slice(0,1);
    box.querySelector('.nb b').textContent=p.t;box.querySelector('.nb span').textContent=p.s||'';box.classList.add('on')};
  if(box.classList.contains('on')){box.classList.remove('on');setTimeout(fill,450)}else fill()}

/* ---------------- il gruppo ---------------- */
const party=$('#party');
party.innerHTML=PG.map(p=>'<div class="pc win" data-pg="'+esc(p.id)+'" style="--a:'+p.accent+';--f:'+p.font+'"><div class="pt" style="background-image:url(ritratti/'+encodeURIComponent(p.id)+'.jpg)"></div><div class="pb"><div class="pn">'+esc(p.short)+'</div><div class="st"></div></div></div>').join('');
function drawParty(){const cur=FT&&FT.on&&FT.order&&FT.order[FT.turn];
  PG.forEach(p=>{const el=party.querySelector('[data-pg="'+p.id+'"]'),d=PGD[p.id],s=d&&d.sum,away=!s||Date.now()-(d.seen||d.at||0)>20*60e3;
    el.classList.toggle('away',away);el.classList.toggle('now',!!(cur&&cur.id==='pg:'+p.id));const st=el.querySelector('.st');
    if(!s){if(st.__h!=='x'){st.__h='x';st.innerHTML='<div class="aw">Non ancora al tavolo</div>'}return}
    const hp=Math.max(0,s.hp|0),M=Math.max(1,s.hpM|0),down=(s.hp|0)<=0,pc=Math.max(0,Math.min(100,hp/M*100)),col=pc>50?'#6fbf73':pc>25?'#e3c77a':'#e2594a';
    el.classList.toggle('down',down);
    if(!st.querySelector('.hv')){st.__h='';st.innerHTML='<div class="hp"><span class="hv"></span><span class="hm"></span><span class="tp"></span></div><div class="bar"><i></i></div><div class="cd"></div>'}
    st.querySelector('.hv').textContent=hp;st.querySelector('.hm').textContent='/ '+M;st.querySelector('.tp').textContent=s.thp?'+'+s.thp:'';
    const b=st.querySelector('.bar i');b.style.width=pc+'%';b.style.background=col;
    const ch=[];if(down){const ds=Array.isArray(s.ds)?s.ds:[0,0];ch.push('<span>A terra</span><span class="ds">'+[0,1,2].map(i=>'<b class="'+(i<ds[0]?'s':'')+'"></b>').join('')+' '+[0,1,2].map(i=>'<b class="'+(i<ds[1]?'f':'')+'"></b>').join('')+'</span>')}
    (s.cond||[]).forEach(c=>ch.push('<span>'+esc(c)+'</span>'));if(s.exh)ch.push('<span>Indebolimento '+s.exh+'</span>');if(s.fear)ch.push('<span>'+esc(s.fearN||'Paura')+'</span>');
    if(s.conc)ch.push('<span class="cc">◆ '+esc(s.conc)+'</span>');if(s.insp)ch.push('<span class="in">★ Ispirazione</span>');
    const cd=st.querySelector('.cd'),h=ch.join('');if(cd.__h!==h){cd.__h=h;cd.innerHTML=h}})}

/* ---------------- i tiri ---------------- */
function roll(id,t){const p=pgOf(id);if(!p)return;const box=$('#rolls'),n20=t.n===20,n1=t.n===1;
  const el=document.createElement('div');el.className='rl win'+(n20?' n20':n1?' n1':'');el.style.setProperty('--c',p.accent);
  el.innerHTML='<i style="background-image:url(ritratti/'+encodeURIComponent(p.id)+'.jpg)"></i><div><b>'+esc(p.short)+'</b><span>'+esc(t.l||'Tiro')+(n20||n1?' · '+t.n+' naturale':'')+'</span></div><em>'+esc(t.v)+'</em>';
  box.appendChild(el);while(box.children.length>4)box.firstChild.remove();
  setTimeout(()=>{el.classList.add('old');setTimeout(()=>el.remove(),900)},n20||n1?45000:30000);
  if(n20||n1)fxCrit(t.n,p.short+' · '+(t.l||'tiro'))}

/* ---------------- gli scontri ---------------- */
function drawTl(){const tl=$('#tl'),o=FT&&FT.on&&FT.order||[];if(!o.length){tl.hidden=true;return}tl.hidden=false;
  tl.querySelector('.rd').textContent='Round '+(FT.round||1);const t=Math.min(FT.turn||0,o.length-1),fit=Math.max(4,Math.min(9,Math.floor((innerWidth-240)/84))),rot=o.slice(t).concat(o.slice(0,t)).slice(0,fit);
  const h=rot.map((e,i)=>{const p=e.id.startsWith('pg:')&&pgOf(e.id.slice(3)),ko=e.st==='ko';
    return '<li class="'+(p?'pg':'en')+(i===0?' cur':'')+(ko?' ko':'')+'" style="--c:'+(p?p.accent:'#c4473a')+'"><div class="av"'+(p?' style="background-image:url(ritratti/'+encodeURIComponent(p.id)+'.jpg)"':'')+'>'+(p?'':esc(ini(e.n)))+'</div><div class="nm">'+esc(p?p.short:e.n)+'</div>'+(!p&&e.st?'<span class="sv s-'+e.st+'">'+ST_N[e.st]+'</span>':'')+'</li>'}).join('');
  const ol=tl.querySelector('ol');if(ol.__h!==h){ol.__h=h;ol.innerHTML=h}}
function onFight(ft){const was=prevFT&&prevFT.on,is=ft&&ft.on;
  if(seen.ft){if(is&&!was)fxBig('Scontro!','Tirate l’iniziativa','war');
    else if(!is&&was){const en=(prevFT.order||[]).filter(x=>x.id.startsWith('np:')),win=en.length>0&&en.every(x=>x.st==='ko');fxBig(win?'Vittoria':'Fine dello scontro','Al round '+(prevFT.round||1),win?'vit':'')}
    else if(is&&was&&ft.order&&ft.order[ft.turn]&&(prevFT.round!==ft.round||prevFT.turn!==ft.turn))fxTurn(ft.order[ft.turn])}
  seen.ft=1;FT=ft;prevFT=ft?JSON.parse(JSON.stringify(ft)):null;drawTl();drawParty()}

/* ---------------- avvio, riassunto, impostazioni ---------------- */
function drawStart(){const cur=sesNow(),n=cur?cur.n:Math.max(0,...Object.values(SES).map(s=>s.n||0))+1;
  $('#start .sub').textContent=(cur?(cur.titolo||'Sessione '+n):'Sessione '+n)+(cur&&cur.dm?' · '+cur.dm:'');
  const rq=$('#start .rq');if(rq.contains(document.activeElement))return;
  rq.innerHTML=!table?'Apri questa pagina dal link del tavolo.':qk?'<i></i><span>La serata si registra da questo tablet</span>':'<span>Per registrare la serata serve la parola del master:</span><input type="password" id="pw" placeholder="Parola del master" autocomplete="off"><button type="button" id="pwok">Ricorda</button>';
  const sl=$('#ses');if(sl)sl.textContent=cur?(cur.titolo||'Sessione '+cur.n)+(cur.dm?' · '+cur.dm:''):''}
async function setWord(w){w=String(w||'').trim();if(!w||!crypto.subtle)return;qk=await keyOf(w);LS.s(KQ,qk);kcbs.forEach(f=>f());if(document.activeElement)document.activeElement.blur();drawStart();drawMenu()}
function play(){$('#start').hidden=true;LS.s(KON,ymd(new Date()));if(qk&&window.__reg)window.__reg.quick();else if(qk)setTimeout(()=>{if(window.__reg)window.__reg.quick()},1500)}
function showRecap(s){if(!s)return;recapOf=s;$('#recap h2').textContent=s.titolo||('Sessione '+s.n);
  $('#recap .tx').innerHTML=plain(s.riassunto||'').split(/\n\s*\n/).filter(x=>x.trim()).map(p=>'<p>'+esc(p.trim())+'</p>').join('');$('#recap').hidden=false;$('#recap .tx').scrollTop=0}
function stopVoice(){try{speechSynthesis.cancel()}catch(e){}$('#voice').textContent='Leggi ad alta voce'}
function voice(){if(!('speechSynthesis' in window)||!recapOf)return;if(speechSynthesis.speaking){stopVoice();return}
  const u=new SpeechSynthesisUtterance(plain(recapOf.riassunto||''));u.lang='it-IT';u.rate=.95;const v=speechSynthesis.getVoices().find(v=>/^it/i.test(v.lang));if(v)u.voice=v;
  u.onend=()=>{$('#voice').textContent='Leggi ad alta voce'};speechSynthesis.speak(u);$('#voice').textContent='Basta così'}
function drawMenu(){const m=$('#menu .mb'),s=window.__reg&&window.__reg.state(),p=sesPrev();
  m.innerHTML=(qk?(s&&s.on?'<button type="button" data-m="stop">Ferma la registrazione</button>':'<button type="button" data-m="rec">Registra la serata</button>'):'<p>Per registrare serve la parola del master.</p><input type="password" id="pw2" placeholder="Parola del master" autocomplete="off" style="font:inherit;font-size:17px;color:var(--ink);background:rgba(0,0,0,.55);border:1px solid rgba(255,255,255,.2);border-radius:9px;padding:9px 12px"><button type="button" data-m="pw">Ricorda</button>')+
    (p?'<button type="button" data-m="recap">Il riassunto della volta prima</button>':'')+'<button type="button" data-m="fs">Schermo intero</button><button type="button" data-m="end">Fine della serata</button>'+
    (qk?'<button type="button" data-m="forget">Dimentica la parola su questo tablet</button>':'')+'<button type="button" data-m="seat">Cambia posto</button><button type="button" data-m="close">Chiudi</button>'}
document.addEventListener('click',async e=>{const t=e.target;
  if(t.id==='go'){try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(x){}play();showRecap(sesPrev());return}
  if(t.id==='pwok'){await setWord($('#pw').value);return}
  if(t.id==='voice'){voice();return}
  if(t.id==='recgo'||t.id==='recap'){stopVoice();$('#recap').hidden=true;return}
  if(t.id==='gear'){drawMenu();$('#menu').hidden=false;return}
  if(t.id==='menu'){$('#menu').hidden=true;return}
  const m=t.closest('[data-m]');if(!m)return;const a=m.dataset.m;
  if(a==='close'){$('#menu').hidden=true;return}
  if(a==='stop'){if(window.__reg)window.__reg.stop();setTimeout(drawMenu,300);return}
  if(a==='rec'){if(window.__reg)window.__reg.quick();setTimeout(drawMenu,800);return}
  if(a==='pw'){await setWord($('#pw2').value);return}
  if(a==='recap'){$('#menu').hidden=true;showRecap(sesPrev());return}
  if(a==='fs'){try{await document.documentElement.requestFullscreen({navigationUI:'hide'})}catch(x){}$('#menu').hidden=true;return}
  if(a==='end'){if(window.__reg&&window.__reg.state().on)window.__reg.stop();LS.d(KON);$('#menu').hidden=true;$('#start').hidden=false;drawStart();try{document.exitFullscreen&&document.fullscreenElement&&document.exitFullscreen()}catch(x){}return}
  if(a==='forget'){qk=null;LS.d(KQ);kcbs.forEach(f=>f());drawMenu();drawStart();return}
  if(a==='seat'){location.href='index.html#scegli'}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.target.id==='pw'||e.target.id==='pw2'))setWord(e.target.value)});
setInterval(()=>{const s=window.__reg&&window.__reg.state(),r=$('#rec');r.hidden=!(s&&s.on);if(s&&s.on)r.querySelector('b').textContent=clock(s.ms)},1000);
setInterval(drawParty,60000);

/* ---------------- dati ---------------- */
drawScene();drawStart();drawParty();
// se la pagina si è chiusa a metà serata, si riparte da soli
const resume=LS.g(KON)===ymd(new Date());if(resume)$('#start').hidden=true;
ready.then(x=>{if(!x){drawStart();return}({F,db}=x);const D=(...p)=>F.doc(db,'tavoli',table,...p),C=(...p)=>F.collection(db,'tavoli',table,...p);
  F.onSnapshot(C('sessioni'),q=>{for(const k in SES)delete SES[k];q.docs.forEach(d=>{SES[d.id]=Object.assign({id:d.id},d.data())});drawStart()},()=>{});
  F.onSnapshot(C('pg'),q=>{q.docs.forEach(d=>{const o=d.data();PGD[d.id]=o;const t=o.tiro;if(t&&t.at>T0&&rollsSeen[d.id]!==t.at){rollsSeen[d.id]=t.at;roll(d.id,t)}});drawParty()},()=>{});
  F.onSnapshot(D('scontro','stato'),s=>onFight(s.exists()?s.data():null),()=>{});
  F.onSnapshot(D('stato','scena'),d=>{const o=d.exists()?d.data():null,old=SC;SC=o;drawScene();
    if(seen.sc&&o&&o.t&&(!old||old.at!==o.at))fxScene(o.t,o.s);seen.sc=1},()=>{});
  F.onSnapshot(D('stato','png'),d=>{PN=d.exists()?d.data():null;drawNpc()},()=>{});
  window.__ecoNewSes=()=>{const n=Math.max(0,...Object.values(SES).map(x=>x.n||0))+1,id='s'+Date.now().toString(36),o={n,titolo:'Sessione '+n,riassunto:'',dm:'',dt:ymd(new Date()),at:Date.now()};
    SES[id]=Object.assign({id},o);F.setDoc(D('sessioni',id),o).catch(()=>{});return id};
  import('./registro.js').then(m=>{m.start({F,db,table,PG,getKey:()=>qk,onKey:cb=>kcbs.push(cb),SES,headless:true});
    if(resume&&qk)setTimeout(()=>{if(window.__reg&&!window.__reg.state().on)window.__reg.quick()},1200)}).catch(e=>console.warn('registro',e))});
