// la regia del master: tiri da chiedere, turni di combattimento, messaggi ai giocatori
import {seal,can} from './cripta.js';
export function start({F,db,table,PG,getKey,onKey}){
  const $=s=>document.querySelector(s);
  const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ago=t=>{const s=(Date.now()-t)/1000;return s<60?'ora':s<3600?Math.floor(s/60)+' min fa':s<86400?Math.floor(s/3600)+' h fa':Math.floor(s/86400)+' g fa'};
  const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const D=(...p)=>F.doc(db,'tavoli',table,...p),Cl=(...p)=>F.collection(db,'tavoli',table,...p);
  const short=id=>(PG.find(p=>p.id===id)||{short:id}).short;
  const AB=[['for','Forza'],['des','Destrezza'],['cos','Costituzione'],['int','Intelligenza'],['sag','Saggezza'],['car','Carisma']];
  const SK=['Acrobazia','Addestrare Animali','Arcano','Atletica','Furtività','Indagare','Inganno','Intimidire','Intrattenere','Intuizione','Medicina','Natura','Percezione','Persuasione','Rapidità di Mano','Religione','Sopravvivenza','Storia'];
  const ABN={};AB.forEach(a=>{ABN[a[0]]=a[1]});
  const what=r=>r.t==='save'?'Tiro salvezza su '+ABN[r.ab]:r.t==='skill'?r.sk:r.t==='check'?'Prova di '+ABN[r.ab]:'Iniziativa';
  let pg={},reqs=[],ans={},stato=null,nem={},msgs=[],letti={},copie={},panel='',unNem=null,unCop=null,side='np';
  // nello scontro: pg: i personaggi, np: i nemici, al: gli alleati del gruppo mossi dal master

  const css=document.createElement('style');css.textContent=`
#regia{padding:4px max(2.4vw,14px) 10px}
.rbar{display:flex;flex-wrap:wrap;gap:8px}
.rbar .bt.on{border-color:#e3c77a;color:#e3c77a}
.pan{margin-top:12px;background:#12161b;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:14px}
.pan h3{margin:0 0 10px;font:700 19px "Alegreya SC",Georgia,serif}
.frm{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.frm select,.frm input,.frm textarea{font:inherit;font-size:15px;color:var(--ink);background:#0e1217;border:1px solid rgba(255,255,255,.14);border-radius:8px;padding:9px 10px}
.frm input[type=number]{width:84px}.frm textarea{width:100%;min-height:110px;line-height:1.5;resize:vertical}
.frm .grow{flex:1;min-width:180px}
.ck{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border-radius:20px;border:1px solid rgba(255,255,255,.14);cursor:pointer;font-size:14px;user-select:none}
.ck.on{border-color:#e3c77a;color:#e3c77a}
.res{margin-top:12px;display:flex;flex-direction:column;gap:8px}
.rq{border-top:1px solid rgba(255,255,255,.08);padding-top:8px}.rq:first-child{border-top:0;padding-top:0}
.rq .h{font-size:14px;color:var(--muted)}.rq .h b{color:var(--ink);font-weight:700}
.rq .v{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.pill{font-size:14px;padding:5px 10px;border-radius:20px;background:#0e1217;border:1px solid rgba(255,255,255,.1)}
.pill b{font-size:16px;margin-left:4px}.pill.ok{border-color:rgba(143,207,154,.6);color:var(--good)}.pill.no{border-color:rgba(224,118,107,.6);color:var(--danger)}.pill.w{color:var(--muted)}
.trk{display:flex;flex-direction:column;gap:6px;margin:6px 0 12px}
.tr{display:grid;grid-template-columns:64px minmax(0,1fr) auto auto;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;background:#0e1217;border:1px solid rgba(255,255,255,.06)}
.tr.cur{border:2px solid #e3c77a;background:rgba(227,199,122,.08)}
.tr.f-pg{border-left:4px solid #e3c77a}.tr.f-en{border-left:4px solid #d0574a}.tr.f-al{border-left:4px solid #6fbf8a}
.tr .tag{display:inline-block;margin-left:7px;font-size:12px;font-weight:500;padding:1px 7px;border-radius:9px;vertical-align:2px}.tr.f-en .tag{background:rgba(208,87,74,.18);color:#f0a99f}.tr.f-al .tag{background:rgba(111,191,138,.18);color:#a8e0bb}
.tr .sw{background:none;border:1px solid rgba(255,255,255,.14);border-radius:7px;color:var(--muted);font-size:13px;cursor:pointer;padding:4px 8px;min-width:86px}
.ck.side.on.al{border-color:#6fbf8a;color:#a8e0bb}.ck.side.on.np{border-color:#d0574a;color:#f0a99f}
.tr .act{display:flex;align-items:center;gap:4px}
.tr.dead{opacity:.45}.tr.dead .nm{text-decoration:line-through}
.tr input{width:56px;font:inherit;font-size:16px;text-align:center;color:var(--ink);background:#12161b;border:1px solid rgba(255,255,255,.14);border-radius:7px;padding:6px 4px}
.tr .nm b{display:block}.tr .nm small{display:block;color:var(--muted);font-size:13px}
.tr .nm small.bad{color:var(--danger)}
.tr .hp{display:flex;align-items:center;gap:6px}
.tr .hp input{width:64px}
.tr .x{background:none;border:0;color:var(--muted);font-size:18px;cursor:pointer;padding:4px 8px}
.rnd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.rnd b{font:700 22px "Alegreya SC",Georgia,serif;margin-right:auto}
.ml{margin-top:12px;display:flex;flex-direction:column;gap:6px}
.mi{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:9px;background:#0e1217}
.mi .tx{flex:1;min-width:0}.mi .tx b{display:block}.mi .tx small{color:var(--muted);font-size:13px}
.note{font-size:13px;color:var(--muted)}.note.bad{color:var(--danger)}
.prev img{max-width:160px;max-height:120px;border-radius:6px;display:block}
@media(max-width:640px){.tr{grid-template-columns:52px minmax(0,1fr) auto}.tr .act{grid-column:3}}`;
  document.head.appendChild(css);
  const R=document.createElement('section');R.id='regia';$('#grid').before(R);

  // ------- disegno
  function draw(){
    let h='<div class="rbar"><button class="bt'+(panel==='tiro'?' on':'')+'" data-p="tiro" type="button">Chiedi un tiro</button><button class="bt'+(panel==='scontro'||(stato&&stato.on)?' on':'')+'" data-p="scontro" type="button">'+(stato&&stato.on?'Scontro · round '+stato.round:'Scontro')+'</button><button class="bt'+(panel==='msg'?' on':'')+'" data-p="msg" type="button">Messaggio</button><button class="bt'+(panel==='inv'?' on':'')+'" data-p="inv" type="button">Inventario</button><button class="bt'+(panel==='scena'?' on':'')+'" data-p="scena" type="button">Scena</button></div>';
    if(stato&&stato.on||panel==='scontro')h+=fight();
    if(panel==='tiro')h+=tiro();
    if(panel==='msg')h+=posta();
    const keep=saveForm();R.innerHTML=h;restoreForm(keep);
    dispatchEvent(new CustomEvent('eco-regia',{detail:{panel}}));
  }
  // i campi aperti non si perdono quando arrivano aggiornamenti
  function saveForm(){const o={},act=document.activeElement;R.querySelectorAll('[data-f]').forEach(e=>{if(e.dataset.f.startsWith('ini:')&&e!==act)return;o[e.dataset.f]=e.type==='checkbox'?e.checked:e.value});const a=document.activeElement;return {o,f:a&&a.dataset?a.dataset.f:null}}
  function restoreForm(k){R.querySelectorAll('[data-f]').forEach(e=>{if(k.o[e.dataset.f]!==undefined&&e.type!=='file'){if(e.type==='checkbox')e.checked=k.o[e.dataset.f];else e.value=k.o[e.dataset.f]}});
    if(k.f){const e=R.querySelector('[data-f="'+k.f+'"]');if(e)e.focus()}syncDet()}
  let tgt=new Set(PG.map(p=>p.id));
  function tiro(){
    let h='<div class="pan"><h3>Chiedi un tiro</h3><div class="frm"><select data-f="tt"><option value="save">Tiro salvezza</option><option value="skill">Abilità</option><option value="check">Caratteristica</option><option value="init">Iniziativa</option></select>';
    h+='<select data-f="ab">'+AB.map(a=>'<option value="'+a[0]+'">'+a[1]+'</option>').join('')+'</select><select data-f="sk">'+SK.map(s=>'<option>'+s+'</option>').join('')+'</select>';
    h+='<input type="number" data-f="cd" placeholder="CD" min="1" max="40" aria-label="Classe Difficoltà">';
    h+=PG.map(p=>'<span class="ck'+(tgt.has(p.id)?' on':'')+'" data-t="'+p.id+'">'+esc(p.short)+'</span>').join('')+'<button class="bt gold" id="chiedi" type="button">Chiedi</button></div>';
    const last=reqs.slice(0,4);
    if(last.length)h+='<div class="res">'+last.map(r=>{const a=ans[r.id]||{};
      return '<div class="rq"><div class="h"><b>'+esc(what(r))+'</b>'+(r.dc?' · CD '+r.dc:'')+' · '+ago(r.at)+'</div><div class="v">'+(r.a||[]).map(id=>{const x=a[id];
        if(!x)return '<span class="pill w">'+esc(short(id))+' …</span>';const ok=r.dc?x.v>=r.dc:null;
        return '<span class="pill'+(ok===true?' ok':ok===false?' no':'')+'">'+esc(short(id))+'<b>'+x.v+'</b>'+(x.n===20?' · 20 naturale':x.n===1?' · 1 naturale':'')+'</span>'}).join('')+'</div></div>'}).join('')+'</div>';
    return h+'</div>'}
  function syncDet(){const t=R.querySelector('[data-f="tt"]');if(!t)return;const ab=R.querySelector('[data-f="ab"]'),sk=R.querySelector('[data-f="sk"]');
    ab.style.display=t.value==='save'||t.value==='check'?'':'none';sk.style.display=t.value==='skill'?'':'none'}
  function hpOf(e){const n=nem[e.id.slice(3)];return n||null}
  function fight(){
    const k=getKey();let h='<div class="pan">';
    if(stato&&stato.on){const o=stato.order||[];
      h+='<div class="rnd"><b>Round '+(stato.round||1)+'</b><button class="bt" data-c="prev" type="button">Indietro</button><button class="bt gold" data-c="next" type="button">Turno successivo</button><button class="bt ghost" data-c="end" type="button">Fine dello scontro</button></div><div class="trk">';
      o.forEach((e,i)=>{const isPg=e.id.startsWith('pg:'),isAl=e.id.startsWith('al:');let sub='',cls='';
        if(isPg){const s=pg[e.id.slice(3)]&&pg[e.id.slice(3)].sum;if(s){sub=Math.max(0,s.hp|0)+' / '+s.hpM+' PF · CA '+s.ac+((s.cond||[]).length?' · '+s.cond.join(', '):'');if(s.hp<=0)cls=' bad'}}
        else{const n=hpOf(e);if(n){sub=Math.max(0,n.hp)+' / '+n.hpM+' PF'+(n.ca?' · CA '+n.ca:'')}else if(!k)sub='i punti ferita si vedono con la parola del master'}
        const dead=!isPg&&hpOf(e)&&hpOf(e).hp<=0;
        h+='<div class="tr f-'+(isPg?'pg':isAl?'al':'en')+(i===stato.turn?' cur':'')+(dead?' dead':'')+'"><input type="number" value="'+(e.ini==null?'':e.ini)+'" data-ini="'+esc(e.id)+'" data-f="ini:'+esc(e.id)+'" aria-label="Iniziativa di '+esc(e.n)+'"><div class="nm"><b>'+esc(e.n)+(isPg?'':'<span class="tag">'+(isAl?'alleato':'nemico')+'</span>')+'</b>'+(sub?'<small class="'+cls.trim()+'">'+esc(sub)+'</small>':'')+'</div>';
        if(!isPg&&k)h+='<div class="hp"><input type="number" min="1" placeholder="PF" data-hpv="'+esc(e.id)+'" data-f="hpv:'+esc(e.id)+'" aria-label="Punti ferita"><button class="bt" data-dmg="'+esc(e.id)+'" type="button">Danno</button><button class="bt ghost" data-heal="'+esc(e.id)+'" type="button">Cura</button></div>';
        else h+='<span></span>';
        h+='<div class="act">'+(isPg?'':'<button class="sw" data-sw="'+esc(e.id)+'" type="button" title="'+(isAl?'Passa con i nemici':'Passa con gli alleati')+'">'+(isAl?'→ nemici':'→ alleati')+'</button>')+'<button class="x" data-rm="'+esc(e.id)+'" aria-label="Togli '+esc(e.n)+'" type="button">✕</button></div></div>'});
      h+='</div>'}
    else h+='<h3>Scontro</h3><p class="note">Aggiungi nemici e alleati, poi inizia: ai giocatori arriva la richiesta dell’iniziativa e l’ordine si compone da solo.</p>';
    const al=side==='al';
    h+='<div class="frm"><span class="ck side np'+(al?'':' on')+'" data-side="np">Nemici</span><span class="ck side al'+(al?' on':'')+'" data-side="al">Alleati</span><input class="grow" data-f="nn" list="cxnomi" placeholder="'+(al?'Alleato':'Nemico')+'" aria-label="'+(al?'Nome dell’alleato':'Nome del nemico')+'"><input type="number" data-f="np" placeholder="PF" min="1"><input type="number" data-f="nc" placeholder="CA" min="1"><input type="number" data-f="ni" placeholder="Iniz. +" aria-label="Modificatore di iniziativa"><input type="number" data-f="nq" placeholder="Quanti" min="1" max="12"><button class="bt" id="addn" type="button">Aggiungi</button>'+(stato&&stato.on?'':'<button class="bt gold" id="via" type="button">Inizia lo scontro</button>')+'</div>';
    if(!(stato&&stato.on)&&stato&&stato.order&&stato.order.length){const w=pre=>stato.order.filter(e=>e.id.startsWith(pre)).map(e=>esc(e.n)).join(', '),en=w('np:'),aa=w('al:');
      h+='<p class="note">In attesa: '+[en&&'nemici '+en,aa&&'alleati '+aa].filter(Boolean).join(' · ')+'</p>'}
    // i nomi del Codex (personaggi e mostri) come suggerimenti
    const nomi=(window.__cxAll?window.__cxAll():[]).filter(x=>x.t&&(x.c==='personaggi'||x.c==='mostri')).map(x=>x.t);
    if(nomi.length)h+='<datalist id="cxnomi">'+[...new Set(nomi)].map(t=>'<option value="'+esc(t)+'">').join('')+'</datalist>';
    return h+'</div>'}
  function posta(){
    const k=getKey();let h='<div class="pan"><h3>Messaggio</h3><div class="frm"><select data-f="to"><option value="tutti">A tutti</option>'+PG.map(p=>'<option value="'+p.id+'">Solo a '+esc(p.short)+'</option>').join('')+'</select><input class="grow" data-f="mt" placeholder="Titolo"><textarea data-f="mx" placeholder="Il testo, una lettera, un indizio"></textarea><label class="bt" style="cursor:pointer">Immagine<input type="file" accept="image/*" id="mimg" hidden></label><span class="prev" id="mprev"></span><button class="bt gold" id="invia" type="button">Invia</button></div><p class="note" id="mnote"></p>';
    if(msgs.length)h+='<div class="ml">'+msgs.slice(0,12).map(m=>{const l=letti[m.id]||{};
      const ks=Object.keys(l),stt=m.to==='tutti'?(ks.length?'letto da '+ks.map(short).join(', '):'non ancora letto'):(l[m.to]?'letto':'non ancora letto');
      const t=m.to==='tutti'?m.titolo:(copie[m.id]&&copie[m.id].titolo)||'messaggio riservato';
      return '<div class="mi"><div class="tx"><b>'+esc(t||'Messaggio')+'</b><small>'+(m.to==='tutti'?'a tutti':'solo a '+esc(short(m.to)))+' · '+ago(m.at)+' · '+esc(stt)+'</small></div><button class="bt ghost" data-del="'+esc(m.id)+'" type="button">Elimina</button></div>'}).join('')+'</div>';
    if(!k)h+='<p class="note">Dei messaggi riservati qui resta solo il destinatario. Con la parola del master ne conservi anche il testo.</p>';
    return h+'</div>'}
  function note(t,bad){const n=$('#mnote');if(n){n.textContent=t;n.className='note'+(bad?' bad':'')}}

  // ------- azioni
  let img=null;
  async function shrink(f){const b=await createImageBitmap(f);let w=b.width,h=b.height,m=1280,q=.76,out='';
    for(let i=0;i<4;i++){const s=Math.min(1,m/Math.max(w,h)),c=document.createElement('canvas');c.width=Math.round(w*s);c.height=Math.round(h*s);c.getContext('2d').drawImage(b,0,0,c.width,c.height);out=c.toDataURL('image/jpeg',q);if(out.length<650000)break;m*=.8;q-=.06}
    return out}
  R.addEventListener('change',async e=>{
    if(e.target.dataset.f==='tt')syncDet();
    if(e.target.id==='mimg'&&e.target.files[0]){try{img=await shrink(e.target.files[0]);$('#mprev').innerHTML='<img alt="">';$('#mprev img').src=img}catch(x){note('Questa immagine non si apre.',1)}}
    if(e.target.dataset.ini!==undefined&&stato){const o=stato.order.map(x=>x.id===e.target.dataset.ini?Object.assign({},x,{ini:e.target.value===''?null:+e.target.value}):x);setOrder(o)}});
  R.addEventListener('click',async e=>{const t=e.target.closest('button,.ck');if(!t)return;
    if(t.dataset.p){panel=panel===t.dataset.p?'':t.dataset.p;draw();return}
    if(t.dataset.t){tgt.has(t.dataset.t)?tgt.delete(t.dataset.t):tgt.add(t.dataset.t);t.classList.toggle('on');return}
    if(t.dataset.side){side=t.dataset.side;draw();const i=R.querySelector('[data-f="nn"]');if(i)i.focus();return}
    if(t.dataset.sw&&stato){const id=t.dataset.sw,o=stato.order.map(x=>x.id===id?Object.assign({},x,{id:(x.id.startsWith('al:')?'np:':'al:')+x.id.slice(3)}):x);write({order:o});return}
    if(t.id==='chiedi'){const v=f=>R.querySelector('[data-f="'+f+'"]').value,ty=v('tt');if(!tgt.size)return;
      const r={t:ty,a:[...tgt],at:Date.now()};if(ty==='save'||ty==='check')r.ab=v('ab');if(ty==='skill')r.sk=v('sk');if(v('cd'))r.dc=+v('cd');
      const id=rid();reqs.unshift(Object.assign({id},r));draw();F.setDoc(D('richieste',id),r).catch(()=>{});return}
    if(t.id==='addn'){const v=f=>R.querySelector('[data-f="'+f+'"]').value.trim();const nm=v('nn');if(!nm)return;
      const q=Math.max(1,Math.min(12,+v('nq')||1)),hp=+v('np')||0,ca=+v('nc')||0,mod=+v('ni')||0,o=(stato&&stato.order||[]).slice();
      for(let i=0;i<q;i++){const id=side+':'+rid(),n=q>1?nm+' '+(i+1):nm;o.push({id,n,ini:1+Math.floor(Math.random()*20)+mod,st:hp?'ok':''});if(hp)saveNem(id.slice(3),{hp,hpM:hp,ca})}
      ['nn','np','nc','ni','nq'].forEach(f=>{R.querySelector('[data-f="'+f+'"]').value=''});
      setOrder(o,stato&&stato.on?undefined:{on:false});return}
    if(t.id==='via'){const o=(stato&&stato.order||[]).filter(x=>!x.id.startsWith('pg:'));
      PG.forEach(p=>{const s=pg[p.id]&&pg[p.id].sum,ok=s&&s.ini&&Date.now()-s.ini.t<20*60e3;o.push({id:'pg:'+p.id,n:p.short,ini:ok?parseInt(s.ini.v,10):null})});
      const ir=rid();F.setDoc(D('richieste',ir),{t:'init',a:PG.map(p=>p.id),at:Date.now()}).catch(()=>{});
      setOrder(o,{on:true,round:1,turn:0,ir});return}
    if(t.dataset.c==='next')return step(1);if(t.dataset.c==='prev')return step(-1);
    if(t.dataset.c==='end'){if(!t.classList.contains('armed')){t.classList.add('armed');t.textContent='Conferma';setTimeout(()=>{t.classList.remove('armed');t.textContent='Fine dello scontro'},3500);return}
      const o=stato.order.filter(x=>!x.id.startsWith('pg:')&&!(hpOf(x)&&hpOf(x).hp<=0));write({on:false,order:[],round:0,turn:0});void o;return}
    if(t.dataset.rm){const o=stato.order.filter(x=>x.id!==t.dataset.rm);let turn=stato.turn;const i=stato.order.findIndex(x=>x.id===t.dataset.rm);if(i<turn)turn--;write({order:o,turn:Math.max(0,Math.min(turn,o.length-1))});return}
    if(t.dataset.dmg||t.dataset.heal){const id=t.dataset.dmg||t.dataset.heal,inp=R.querySelector('[data-hpv="'+id+'"]'),v=+inp.value;if(!v)return;inp.value='';const n=hpOf({id})||{hp:0,hpM:0};
      saveNem(id.slice(3),Object.assign({},n,{hp:Math.max(0,Math.min(n.hpM||9999,n.hp+(t.dataset.heal?v:-v)))}));return}
    if(t.id==='invia'){const v=f=>R.querySelector('[data-f="'+f+'"]').value,to=v('to'),tit=v('mt').trim(),tx=v('mx').trim();if(!tit&&!tx&&!img)return;
      const id=rid(),at=Date.now();
      if(to==='tutti'){const m={to,titolo:tit,testo:tx,at};if(img)m.img=img;F.setDoc(D('messaggi',id),m).catch(()=>note('Messaggio non inviato.',1))}
      else{const d=pg[to],pks={};if(d&&d.pk)Object.keys(d.pk).forEach(k=>{if(d.pk[k]&&d.pk[k].k)pks[k]=d.pk[k].k});
        if(!Object.keys(pks).length||!can){note(short(to)+' non ha ancora aperto l’app su nessun dispositivo: il messaggio riservato non può ancora arrivargli.',1);return}
        const enc=await seal({titolo:tit,testo:tx,img},pks);F.setDoc(D('messaggi',id),{to,enc,at}).catch(()=>note('Messaggio non inviato.',1));
        const k=getKey();if(k)F.setDoc(D('quaderni',k,'inviati',id),{titolo:tit,testo:tx,at}).catch(()=>{});copie[id]={titolo:tit}}
      R.querySelector('[data-f="mt"]').value='';R.querySelector('[data-f="mx"]').value='';img=null;const p=$('#mprev');if(p)p.innerHTML='';note('Inviato.');return}
    if(t.dataset.del){if(!t.classList.contains('armed')){t.classList.add('armed');t.textContent='Conferma';setTimeout(()=>{t.classList.remove('armed');t.textContent='Elimina'},3500);return}
      F.deleteDoc(D('messaggi',t.dataset.del)).catch(()=>{});msgs=msgs.filter(m=>m.id!==t.dataset.del);draw()}
  });
  function sortO(o){return o.slice().sort((a,b)=>(b.ini==null?-99:b.ini)-(a.ini==null?-99:a.ini))}
  function write(p){stato=Object.assign({},stato||{},p,{at:Date.now()});draw();F.setDoc(D('scontro','stato'),stato).catch(()=>{})}
  function setOrder(o,extra){const cur=stato&&stato.order&&stato.order[stato.turn],s=sortO(o);let turn=0;
    if(cur&&stato.on&&stato.moved){const i=s.findIndex(x=>x.id===cur.id);turn=i>=0?i:0}
    write(Object.assign({order:s,turn},extra||{}))}
  function step(d,fh){const o=stato.order||[];if(!o.length)return;let t=stato.turn,r=stato.round||1;
    for(let k=0;k<o.length;k++){t+=d;if(t>=o.length){t=0;r++}if(t<0){t=o.length-1;r=Math.max(1,r-1)}const e=o[t];if(e.id.startsWith('pg:')||!(hpOf(e)&&hpOf(e).hp<=0))break}
    write(fh?{turn:t,round:r,fh,moved:true}:{turn:t,round:r,moved:true})}
  // per lo schermo e i telefoni: come sta un nemico, a parole e senza numeri
  const stOf=n=>!n||!n.hpM?'':n.hp<=0?'ko':n.hp>=n.hpM?'ok':n.hp/n.hpM>.5?'fer':n.hp/n.hpM>.25?'mal':'str';
  const npc=(x,id)=>!x.id.startsWith('pg:')&&x.id.slice(3)===id;
  function saveNem(id,v){nem[id]=v;if(stato&&stato.order&&stato.order.some(x=>npc(x,id)&&x.st!==stOf(v))){stato.order=stato.order.map(x=>npc(x,id)?Object.assign({},x,{st:stOf(v)}):x);write({order:stato.order})}const k=getKey();if(k)F.setDoc(D('quaderni',k,'nemici',id),v).catch(()=>{});else{try{localStorage.setItem('eco-nem-'+table,JSON.stringify(nem))}catch(e){}}draw()}

  // ------- ascolto
  try{nem=JSON.parse(localStorage.getItem('eco-nem-'+table)||'{}')||{}}catch(e){}
  F.onSnapshot(Cl('pg'),q=>{q.docs.forEach(d=>{pg[d.id]=d.data()});draw()},()=>{});
  F.onSnapshot(Cl('richieste'),q=>{reqs=q.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>b.at-a.at);draw()},()=>{});
  F.onSnapshot(Cl('risposte'),q=>{q.docs.forEach(d=>{ans[d.id]=d.data()});
    if(stato&&stato.on&&stato.ir&&ans[stato.ir]){const a=ans[stato.ir];let ch=false;const o=stato.order.map(x=>{const p=x.id.startsWith('pg:')&&a[x.id.slice(3)];if(p&&x.ini!==p.v){ch=true;return Object.assign({},x,{ini:p.v})}return x});if(ch)setOrder(o)}
    draw()},()=>{});
  F.onSnapshot(D('scontro','stato'),s=>{if(s.metadata&&s.metadata.hasPendingWrites)return;stato=s.exists()?s.data():null;draw()},()=>{});
  F.onSnapshot(D('scontro','fine'),s=>{if(!s.exists()||!stato||!stato.on)return;const f=s.data(),c=stato.order[stato.turn];
    if(stato.fh===f.at)return;if(c&&c.id==='pg:'+f.pg&&f.r===stato.round&&f.t===stato.turn)step(1,f.at)},()=>{});
  F.onSnapshot(Cl('messaggi'),q=>{msgs=q.docs.map(d=>Object.assign({id:d.id},d.data())).sort((a,b)=>b.at-a.at);draw()},()=>{});
  F.onSnapshot(Cl('letti'),q=>{q.docs.forEach(d=>{letti[d.id]=d.data()});draw()},()=>{});
  function keyed(){const k=getKey();if(unNem)unNem();if(unCop)unCop();unNem=unCop=null;
    if(k){unNem=F.onSnapshot(Cl('quaderni',k,'nemici'),q=>{q.docs.forEach(d=>{nem[d.id]=d.data()});draw()},()=>{});
      unCop=F.onSnapshot(Cl('quaderni',k,'inviati'),q=>{q.docs.forEach(d=>{copie[d.id]=d.data()});draw()},()=>{})}draw()}
  onKey(keyed);keyed();setInterval(draw,30000);
}
