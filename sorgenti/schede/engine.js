(function(){
'use strict';
const T=C.theme||{};
const still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= regole ================= */
const AB=[['for','Forza'],['des','Destrezza'],['cos','Costituzione'],['int','Intelligenza'],['sag','Saggezza'],['car','Carisma']];
const ABN={};AB.forEach(a=>{ABN[a[0]]=a[1]});
const SK=[['Acrobazia','des'],['Addestrare Animali','sag'],['Arcano','int'],['Atletica','for'],['Furtività','des'],['Indagare','int'],['Inganno','car'],['Intimidire','car'],['Intrattenere','car'],['Intuizione','sag'],['Medicina','sag'],['Natura','int'],['Percezione','sag'],['Persuasione','car'],['Rapidità di Mano','des'],['Religione','int'],['Sopravvivenza','sag'],['Storia','int']];
const CONDS=[
 ['Accecato','Svantaggio ai tiri per colpire; chi ti attacca ha vantaggio. Fallisci le prove che richiedono la vista.'],
 ['Affascinato','Non puoi attaccare chi ti ha affascinato né colpirlo con effetti dannosi.'],
 ['Afferrato','Velocità 0.'],
 ['Assordato','Fallisci le prove che richiedono l’udito.'],
 ['Avvelenato','Svantaggio ai tiri per colpire e alle prove di caratteristica.'],
 ['Incapacitato','Niente azioni né reazioni. La concentrazione si interrompe.'],
 ['Invisibile','Vantaggio ai tiri per colpire; chi ti attacca ha svantaggio.'],
 ['Paralizzato','Incapacitato e immobile. Fallisci i TS su Forza e Destrezza; i colpi entro 1,5 m sono critici.'],
 ['Pietrificato','Incapacitato. Fallisci i TS su Forza e Destrezza. Resistenza a tutti i danni.'],
 ['Prono','Svantaggio ai tiri per colpire. Chi ti attacca entro 1,5 m ha vantaggio.'],
 ['Spaventato','Svantaggio alle prove e ai tiri per colpire finché vedi la fonte; non puoi avvicinarti.'],
 ['Stordito','Incapacitato. Fallisci i TS su Forza e Destrezza; chi ti attacca ha vantaggio.'],
 ['Trattenuto','Velocità 0. Svantaggio ai tiri per colpire e ai TS su Destrezza; chi ti attacca ha vantaggio.'],
 ['Privo di sensi','Incapacitato e prono. Fallisci i TS su Forza e Destrezza; i colpi entro 1,5 m sono critici.']
];
const INCAP=['Incapacitato','Paralizzato','Pietrificato','Stordito','Privo di sensi'];
const NOSTRDEX=['Paralizzato','Pietrificato','Stordito','Privo di sensi'];
const STOP=['Afferrato','Trattenuto','Paralizzato','Pietrificato','Stordito','Privo di sensi'];
const EXH=['','Svantaggio alle prove di caratteristica.','Velocità dimezzata.','Svantaggio ai tiri per colpire e ai tiri salvezza.','Punti ferita massimi dimezzati.','Velocità 0.','Morte.'];
const FXL={
 bless:{n:'Benedizione',r:10,atk:'1d4',save:'1d4'},
 sof:{n:'Scudo della Fede',r:100,ac:2},
 aid:{n:'Aiuto',r:4800,hp:lv=>5*Math.max(1,(lv||2)-1)},
 guide:{n:'Guida',r:10,check:'1d4'},
 hero:{n:'Eroismo',r:10,thp:3},
 invis:{n:'Invisibilità',r:600,adv:'atk'},
 sanct:{n:'Santuario',r:10}
};
const FX=Object.assign({},FXL,C.fx||{});
const COINS=[['Rame','M.R.'],['Argento','M.A.'],['Oro','M.O.'],['Imperio','M.I.']];
const TABS=C.cast?['scheda','scontro','magia','doti','storia']:['scheda','scontro','doti','storia'];

/* ================= utilità ================= */
const $=s=>document.querySelector(s);
const $$=s=>Array.prototype.slice.call(document.querySelectorAll(s));
const sg=n=>(n>=0?'+':'−')+Math.abs(n);
const mod=s=>Math.floor((s-10)/2);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fn=(v,...a)=>typeof v==='function'?v(...a):v;
const ex=e=>String(e).replace(/-/g,'−');
const fmtM=v=>String(v).replace('.',',')+' m';
function rnd(n){try{const a=new Uint32Array(1);crypto.getRandomValues(a);return 1+a[0]%n}catch(e){return 1+Math.floor(Math.random()*n)}}
function ago(t){const s=(Date.now()-t)/1000;if(s<50)return 'ora';if(s<3600)return Math.round(s/60)+' min';if(s<86400)return Math.round(s/3600)+' h';return Math.round(s/86400)+' g'}

/* ================= stato ================= */
const KEY='eco-scheda-'+C.id;
const DEF=()=>({v:2,L:3,hp:null,thp:0,res:{},slots:{},hd:0,ds:[0,0],stable:false,ko:false,conc:'',concR:null,fx:{},cond:{},exh:0,stress:0,round:0,mark:-1,tab:'scheda',fear:false,insp:false,notes:'',purse:[0,0,0,0],log:[],restAt:0,restBonus:false});
let S=DEF();
try{const j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&typeof j==='object')S=Object.assign(S,j)}catch(e){}
function fix(){const d=DEF();
 ['res','slots','fx','cond'].forEach(k=>{if(!S[k]||typeof S[k]!=='object'||Array.isArray(S[k]))S[k]={}});
 if(!Array.isArray(S.ds)||S.ds.length!==2)S.ds=[0,0];
 if(!Array.isArray(S.purse)||S.purse.length!==4)S.purse=[0,0,0,0];
 if(!Array.isArray(S.log))S.log=[];
 if([3,4,5].indexOf(S.L)<0)S.L=3;
 if(TABS.indexOf(S.tab)<0)S.tab='scheda';
 ['thp','hd','exh','stress','round'].forEach(k=>{if(typeof S[k]!=='number'||isNaN(S[k]))S[k]=d[k]});
 S.stress=Math.max(0,Math.floor(S.stress));
 if(typeof S.conc!=='string')S.conc='';
 for(const id in S.fx){if(!FX[id]||!S.fx[id]||typeof S.fx[id]!=='object')delete S.fx[id]}
 S.v=2}
fix();
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}try{if(window.__ecoPush)window.__ecoPush()}catch(e){}};
let svT;const save=()=>{clearTimeout(svT);svT=setTimeout(persist,150)};
addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
const U=[];
const commit=()=>{U.push(JSON.stringify(S));if(U.length>40)U.shift()};

/* ================= derivati ================= */
let D={};
const on=id=>!!S.fx[id];
function act(){const o=[];for(const id in S.fx){if(FX[id])o.push(Object.assign({id:id},FX[id],S.fx[id]))}return o}
const cond=c=>!!S.cond[c]&&!(c==='Spaventato'&&on('hero'));
function derive(){
 const L=S.L,pb=L>=5?3:2,a=C.abil(L),m={};
 AB.forEach(x=>{m[x[0]]=mod(a[x[0]])});
 D={L:L,pb:pb,a:a,m:m,fx:S.fx};
 D.dc=C.cast?8+pb+m[C.cast]:0;D.sa=C.cast?pb+m[C.cast]:0;
 D.pp=10+m.sag+(C.skills.indexOf('Percezione')>=0?pb:0);
 D.base=C.hp[L];
 let hb=0;act().forEach(f=>{if(f.hp)hb+=f.hp(f.lv)});
 D.hpMax=D.base+hb;if(S.exh>=4)D.hpMax=Math.floor(D.hpMax/2);
 D.slots=C.slots(L).map(s=>Object.assign({n:s.lv+'° livello',rest:'long'},s));
 D.res=C.resources(L,m,pb,D);
 D.atk=C.attacks(D);
 const fxac=act().filter(f=>f.ac);
 D.acParts=C.ac(D).concat(fxac.map(f=>[f.n,f.ac]));
 D.ac=D.acParts.reduce((s,p)=>s+p[1],0);D.acUp=fxac.length>0;
 const stop=STOP.filter(c=>S.cond[c]).map(c=>c.toLowerCase());
 if(S.exh>=5)stop.push('indebolimento');
 D.speed=stop.length?0:(S.exh>=2?C.speed/2:C.speed);
 D.spWhy=stop.length?stop.join(', '):(S.exh>=2?'indebolimento':'');
 if(S.hp==null||typeof S.hp!=='number'||isNaN(S.hp))S.hp=D.hpMax;
 if(S.hp>D.hpMax)S.hp=D.hpMax;if(S.hp<0)S.hp=0;
}
const usedSlot=sl=>Math.min(S.slots[sl.id]||0,sl.max);
const usedRes=r=>Math.min(S.res[r.id]||0,r.max);
const SPL=()=>C.spells.filter(x=>(x.from||1)<=D.L&&(x.to||20)>=D.L);
const spell=n=>SPL().find(x=>x.n===n);
const feat=n=>C.features.find(x=>x.n===n&&(x.from||1)<=D.L&&(x.to||20)>=D.L);
const baseLv=sp=>sp.lv?(C.pact&&!sp.g?D.slots[0].lv:sp.lv):0;
const conB=()=>D.m.cos+(C.saves.indexOf('cos')>=0?D.pb:0);

/* ================= dadi ================= */
function rollE(expr,o){o=o||{};let tot=0;const out=[];
 const terms=String(expr).replace(/−/g,'-').replace(/\s/g,'').match(/[+-]?[^+-]+/g)||[];
 terms.forEach(p=>{const neg=p[0]==='-',q=p.replace(/^[+-]/,''),mm=q.match(/^(\d*)d(\d+)$/i);
  if(mm){let n=+mm[1]||1;const f=+mm[2];if(o.crit)n*=2;const rs=[],tx=[];for(let i=0;i<n;i++){let r=rnd(f);if(o.gwf&&r<=2){const r2=rnd(f);tx.push(r+'↻'+r2);r=r2}else tx.push(String(r));rs.push(r)}const s=rs.reduce((x,y)=>x+y,0);tot+=neg?-s:s;out.push((out.length||neg?(neg?'−':'+'):'')+(rs.length>1||out.length?'('+tx.join('+')+')':tx[0]))}
  else{const v=+q||0;if(v){tot+=neg?-v:v;out.push((neg?'−':'+')+v)}}});
 return {tot:tot,txt:out.join(' ')};
}
function d20(md){const a=rnd(20);if(!md)return {k:a,txt:String(a)};const b=rnd(20);return {k:md==='adv'?Math.max(a,b):Math.min(a,b),txt:'['+a+' · '+b+']'}}
function ctx(k,ab,sk){
 const adv=[],dis=[],dice=[];let fail='';const fr=cond('Spaventato');
 if(k==='atk'){
  if(cond('Accecato'))dis.push('accecato');if(cond('Avvelenato'))dis.push('avvelenato');if(fr)dis.push('spaventato');
  if(cond('Prono'))dis.push('prono');if(cond('Trattenuto'))dis.push('trattenuto');if(S.exh>=3)dis.push('indebolimento');
  if(cond('Invisibile'))adv.push('invisibile');
  act().forEach(f=>{if(f.adv==='atk'&&(!f.advIf||on(f.advIf)))adv.push(f.n.toLowerCase());if(f.atk)dice.push([f.atk,f.n,f.id])});
 }else if(k==='check'||k==='init'){
  if(cond('Avvelenato'))dis.push('avvelenato');if(fr)dis.push('spaventato');if(S.exh>=1)dis.push('indebolimento');
  if(sk&&C.skillDis&&C.skillDis[sk])dis.push(C.skillDis[sk]);
  act().forEach(f=>{if(f.check)dice.push([f.check,f.n,f.id])});
 }else{
  if(S.exh>=3)dis.push('indebolimento');
  if((ab==='for'||ab==='des')&&NOSTRDEX.some(c=>S.cond[c]))fail='fallito in automatico';
  if(ab==='des'&&cond('Trattenuto'))dis.push('trattenuto');
  act().forEach(f=>{if(f.save)dice.push([f.save,f.n,f.id])});
 }
 return {adv:adv,dis:dis,dice:dice,fail:fail};
}
function pickMode(force,c){if(force==='none')return '';if(force)return force;if(c.adv.length&&!c.dis.length)return 'adv';if(c.dis.length&&!c.adv.length)return 'dis';return ''}
function whyTxt(force,md,c){if(force==='none')return '';if(force)return md==='adv'?'vantaggio':'svantaggio';if(md==='adv')return 'vantaggio: '+c.adv.join(', ');if(md==='dis')return 'svantaggio: '+c.dis.join(', ');if(c.adv.length&&c.dis.length)return 'vantaggio e svantaggio si annullano';return ''}
const modeBtns=md=>[{t:'Normale',a:'mode',v:'none',on:!md},{t:'Vantaggio',a:'mode',v:'adv',on:md==='adv'},{t:'Svantaggio',a:'mode',v:'dis',on:md==='dis'}];
function logRoll(l,v,d){S.log.unshift({t:Date.now(),l:String(l),v:String(v),d:String(d||'').replace(/<br>/g,' · ').replace(/<[^>]+>/g,'')});if(S.log.length>25)S.log.length=25;save();const lc=$('#logc');if(lc)lc.outerHTML=logCard()}

/* ================= toast ================= */
let tT=0,last=null;
function say(o){
 const el=$('#toast');
 const rows=(o.rows||[]).map(r=>{
  const big=r.anim?'<b data-n="'+esc(r.big)+'">'+r.big+'</b>':'<b>'+r.big+'</b>';
  const rt=r.rt!=null?'<span class="rt"><b'+(r.anim?' data-n="'+esc(r.rt)+'"':'')+'>'+r.rt+'</b><small>'+(r.rs||'')+'</small></span>':'';
  return '<div class="tr'+(r.cls?' '+r.cls:'')+(r.sm?' sm':'')+(r.anim?' nw':'')+'">'+big+'<span class="l">'+r.l+(r.s?'<small>'+r.s+'</small>':'')+'</span>'+rt+'</div>'}).join('');
 const foot=o.foot?'<div class="tf">'+o.foot+'</div>':'';
 const btns=(o.btns||[]).length?'<div class="tb">'+o.btns.map(b=>'<button class="'+(b.on?'on ':'')+(b.cls||'')+'" data-a="'+b.a+'" data-v="'+esc(b.v==null?'':b.v)+'">'+b.t+'</button>').join('')+'</div>':'';
 el.innerHTML=rows+foot+btns;
 el.classList.remove('pop');void el.offsetWidth;el.classList.add('on','pop');
 el.scrollTop=0;
 animNums(el);
 try{sxSay(el)}catch(e){}
 clearTimeout(tT);tT=setTimeout(hideToast,o.ms||((o.btns&&o.btns.length)?8000:3800));
}
function hideToast(){clearTimeout(tT);$('#toast').classList.remove('on')}
function animNums(root){
 const els=Array.prototype.slice.call(root.querySelectorAll('[data-n]'));if(!els.length)return;
 if(still){els.forEach(e=>{e.textContent=e.dataset.n});return}
 const t0=performance.now();
 const step=t=>{const done=t-t0>320;els.forEach(e=>{const f=e.dataset.n,n=parseInt(String(f).replace('−','-'),10);e.textContent=(done||isNaN(n)||/[^\d−-]/.test(f))?f:String(1+Math.floor(Math.random()*Math.max(20,Math.abs(n))))});if(!done)requestAnimationFrame(step)};
 requestAnimationFrame(step);
}

/* ================= tiri ================= */
function test(spec){
 const c=ctx(spec.k,spec.ab,spec.sk);
 last={kind:'test',spec:spec};
 if(c.fail){say({rows:[{big:'✕',cls:'lo',l:spec.l,s:c.fail}]});logRoll(spec.l,'✕',c.fail);return}
 const md=pickMode(spec.force,c),r=spec.nat?{k:spec.nat,txt:spec.nat+' col dado vero'}:d20(md);
 let tot=r.k+spec.b;const bits=['d20'+sg(spec.b)+' → '+r.txt+' '+sg(spec.b)];let guide=false;
 c.dice.forEach(x=>{const y=rollE(x[0]);tot+=y.tot;bits.push(x[1]+' +'+y.tot);if(x[2]==='guide')guide=true});
 const w=whyTxt(spec.force,md,c);
 const row={big:tot,cls:r.k===20?'hi':r.k===1?'lo':'',l:spec.l,s:bits.join(' · ')+(w?'<br>'+w:'')+(guide?'<br>Guida usata':''),anim:1};
 const out={rows:[row],btns:spec.nat?[]:modeBtns(md)};
 if(guide)delete S.fx.guide;
 if(spec.k==='death')deathResolve(r.k,tot,out);
 else if(spec.k==='conc')concResolve(tot,spec.dc,out);
 else if(guide)soft();
 say(out);
 logRoll(spec.l,tot,bits.join(' · '));
 emit('roll',{k:spec.k,label:spec.l,total:tot,nat:r.k,crit:false,real:spec.nat?1:0});
}
function deathResolve(nat,tot,out){
 commit();let m;
 if(nat===20){healSelf(1);m='torni a 1 punto ferita'}
 else if(nat===1){S.ds[1]=Math.min(3,S.ds[1]+2);m='due fallimenti'}
 else if(tot>=10){S.ds[0]=Math.min(3,S.ds[0]+1);m='successo'}
 else{S.ds[1]=Math.min(3,S.ds[1]+1);m='fallimento'}
 if(S.ds[1]>=3)m='tre fallimenti: la morte';
 else if(S.ds[0]>=3){S.stable=true;S.ds=[0,0];m='stabile'}
 out.rows[0].s+='<br><b>'+m+'</b>';out.btns=[{t:'Annulla',a:'undo'}];
 soft();
}
function concResolve(tot,dc,out){
 out.btns=[];
 if(tot>=dc){out.rows[0].s+='<br><b>CD '+dc+': mantenuta</b>';return}
 commit();const n=endConc();out.rows[0].cls='lo';out.rows[0].s+='<br><b>CD '+dc+': '+n+' si interrompe</b>';out.btns=[{t:'Annulla',a:'undo'}];soft();
}
function rawRoll(e,l,o){o=o||{};const x=rollE(e,{crit:o.crit,gwf:o.gwf});last={kind:'raw',e:e,l:l,gwf:o.gwf};
 say({rows:[{big:x.tot,cls:o.cls||'',l:l+(o.crit?' · critico':''),s:ex(e)+(o.crit?' (dadi ×2)':'')+' → '+x.txt,anim:1}],btns:o.crit||o.nocrit?[]:[{t:'Critico',a:'rawcrit'}]});
 logRoll(l,x.tot,ex(e)+' → '+x.txt);emit('roll',{k:'raw',label:l,total:x.tot});
}
function dmgSave(n,t,e,save,half){
 breakOn('harm');const x=rollE(e);last={kind:'raw',e:e,l:n};
 say({rows:[{big:x.tot,l:n+' · '+t,s:ex(e)+' → '+x.txt+'<br>TS '+save+' CD '+D.dc+(half?' · se lo supera: '+Math.floor(x.tot/2):' · nessun danno se lo supera'),anim:1}]});
 logRoll(n,x.tot,t);emit('roll',{k:'dmg',label:n,total:x.tot});
}

/* attacchi con danni nello stesso tiro */
function attack(a,force,nn){
 if(force&&last&&last.kind==='atk'&&last.a0===a)S.mark=last.markWas;
 const a0=a;
 const markWas=S.mark;
 const c=ctx('atk'),md=pickMode(force,c),w=whyTxt(force,md,c);
 if(a.heavy&&on('gwm'))a=Object.assign({},a,{hit:a.hit-5,dmg:a.dmg+'+10',pw:1});
 const n=nn||a.beams||1,hexOn=!!(a.hex&&on('hex')),markOk=!!(a.mark&&(!S.round||S.mark!==S.round));
 const beams=[];let given=false;
 for(let i=0;i<n;i++){
  const r=d20(md);let tot=r.k+a.hit;const bits=['d20'+sg(a.hit)+' → '+r.txt+' '+sg(a.hit)];
  c.dice.forEach(x=>{const y=rollE(x[0]);tot+=y.tot;bits.push(x[1]+' +'+y.tot)});
  const b={tot:tot,nat:r.k,crit:r.k===20};
  if(C.calc&&S.tacSet){b.hit=r.k===20||(r.k!==1&&tot>=S.tac);bits.push((b.hit?'colpisce':'manca')+' la CA '+S.tac)}
  b.bits=bits.join(' · ');
  beamDmg(a,b,hexOn,markOk&&!given);if(b.mark)given=true;beams.push(b);
 }
 if(given&&S.round)S.mark=S.round;
 const br=breakOn('atk');
 const gw=[];if(a.pw)gw.push('colpo potente −5/+10');if(a.heavy&&beams.some(b=>b.crit))gw.push('attacco bonus: Maestro delle Armi Possenti');
 last={kind:'atk',a:a,a0:a0,n:nn,force:force,md:md,w:[w].concat(gw).concat(br.map(x=>x+' termina')).filter(Boolean).join(' · '),beams:beams,extra:[],markWas:markWas,hexOn:hexOn};
 sayAtk(true);
 logRoll(a.n,beams.map(b=>b.tot).join(' · '),beams.map(b=>'danni '+b.dt).join(' · '));
 emit('roll',{k:'atk',label:a.n,total:beams[0].tot,nat:beams[0].nat,crit:beams.some(b=>b.crit),hit:beams.some(b=>b.hit!==false),dmg:beams.reduce((t,b)=>t+(b.hit===false?0:(+b.dt||0)),0)});
}
function beamDmg(a,b,hexOn,mark){
 const x=rollE(a.dmg,{crit:b.crit,gwf:a.gwf});b.dt=x.tot;b.dtxt=ex(a.dmg)+(b.crit?' critico':'')+' → '+x.txt;b.parts=[a.type+' '+x.tot];
 if(hexOn){const h=rollE('1d6',{crit:b.crit});b.dt+=h.tot;b.parts.push('necrotici '+h.tot)}
 if(mark){b.dt+=D.pb;b.parts.push('psichici '+D.pb);b.mark=true}
 b.dt=Math.max(0,b.dt);
}
function sayAtk(fresh){
 const L=last;
 const rows=L.beams.map((b,i)=>({big:b.tot,cls:b.nat===20?'hi':b.nat===1?'lo':'',l:L.a.n+(L.beams.length>1?(L.a.beams?' · raggio ':' · colpo ')+(i+1):''),s:b.bits+'<br>danni '+b.dtxt+(i===0&&L.w?'<br>'+L.w:''),rt:b.hit===false?'—':b.dt,rs:b.hit===false?'mancato':b.parts.join(' · '),anim:fresh?1:0}));
 L.extra.forEach(x=>rows.push(x));
 let foot='';
 const hitSum=L.beams.reduce((s,b)=>s+(b.hit===false?0:b.dt),0);
 if(L.extra.length)foot='<span>Totale danni</span><span>'+(hitSum+L.extra.reduce((s,x)=>s+(+x.big||0),0))+'</span>';
 else if(L.beams.length>1&&L.beams.some(b=>b.hit!=null))foot='<span>A segno</span><span>'+hitSum+'</span>';
 let btns=[];
 if(!L.extra.length){btns=modeBtns(L.md);if(!L.beams.some(b=>b.crit))btns.push({t:'Critico',a:'crit'})}
 if(L.a.smite&&!L.smited){D.slots.forEach(sl=>{if(usedSlot(sl)<sl.max)btns.push({t:'Punizione '+sl.lv+'° · '+smiteE(sl.lv),a:'smite',v:sl.lv,cls:'acc'})})}
 if(L.a.smite&&on('wrath')&&!S.fx.wrath.done&&!L.wrathed)btns.push({t:'Punizione Collerica · 1d6',a:'wrath',cls:'acc'});
 if(L.a.heavy)btns.push({t:'Attacco bonus',a:'atkb',cls:'acc'});
 if(L.extra.length)btns.push({t:'Annulla',a:'undo'});
 say({rows:rows,foot:foot,btns:btns,ms:10000});
 L.extra.forEach(x=>{x.anim=0});
}
const smiteE=lv=>Math.min(5,(+lv)+1)+'d8'+(on('undead')?'+1d8':'');

/* ================= effetti, concentrazione ================= */
function endConc(){const n=S.conc;if(!n)return '';S.conc='';S.concR=null;for(const id in S.fx){if(S.fx[id].own&&S.fx[id].conc)delete S.fx[id]}return n}
function breakOn(k){const ended=[];
 if(S.fx.invis){if(S.fx.invis.own&&S.fx.invis.conc&&S.conc==='Invisibilità'){S.conc='';S.concR=null}delete S.fx.invis;ended.push('Invisibilità')}
 if(S.fx.sanct&&(k==='atk'||k==='harm')){delete S.fx.sanct;ended.push('Santuario')}
 if(ended.length)soft();
 return ended;
}
function incapEnd(notes){const n=endConc();if(n)notes.push('concentrazione persa: '+n);for(const id in S.fx){if(FX[id]&&FX[id].incap){delete S.fx[id];notes.push(FX[id].n+' termina')}}}
function healSelf(n){const was=S.hp;S.hp=Math.min(D.hpMax,S.hp+n);if(was<=0&&S.hp>0){S.ds=[0,0];S.stable=false;if(S.ko){delete S.cond['Privo di sensi'];S.ko=false}}}
function damage(n){
 const notes=[];const wasZero=S.hp<=0;const agath=on('aoa')&&S.thp>0;
 let rest=n;
 if(S.thp){const a=Math.min(S.thp,rest);S.thp-=a;rest-=a;if(a)notes.push(a+' assorbiti dai temporanei')}
 if(agath){notes.push('Armatura di Agathys: '+(5*(S.fx.aoa.lv||1))+' danni da freddo a chi ti ha colpito in mischia');if(S.thp<=0){delete S.fx.aoa;notes.push('l’armatura si dissolve')}}
 if(wasZero){if(n>0){S.stable=false;S.ds[1]=Math.min(3,S.ds[1]+1);notes.push('a terra: un fallimento');if(n>=D.hpMax){S.ds[1]=3;notes.push('danno massiccio: morte istantanea')}}return notes}
 S.hp-=rest;
 if(S.hp<=0){const over=-S.hp;S.hp=0;S.cond['Privo di sensi']=true;S.ko=true;incapEnd(notes);
  notes.push(over>=D.hpMax?'danno massiccio: morte istantanea':'a terra, privo di sensi');if(over>=D.hpMax)S.ds[1]=3}
 return notes;
}

/* ================= lancio ================= */
function castOpts(sp){const o=[];
 const fr=D.res.find(r=>r.free===sp.n);if(fr&&usedRes(fr)<fr.max)o.push({k:'free',id:fr.id,lv:sp.lv,t:'Senza slot'});
 D.slots.forEach(sl=>{const left=sl.max-usedSlot(sl);if(sl.lv>=sp.lv&&left>0)o.push({k:'slot',id:sl.id,lv:sl.lv,t:sl.lv+'° · '+left+(left===1?' rimasto':' rimasti')})});
 return o;
}
function castStart(name){
 const sp=spell(name);if(!sp)return;
 if(sp.g)return castDo(sp,{k:'rit',lv:sp.lv});
 const o=castOpts(sp);
 if(!o.length){say({rows:[{big:'—',l:sp.n,s:'nessuno slot disponibile'}]});return}
 if(o.length===1)return castDo(sp,o[0]);
 last={kind:'pick',sp:sp.n,opts:o};
 say({rows:[{big:'✦',cls:'acc',l:sp.n,s:sp.time+' · '+sp.range+(sp.conc?' · concentrazione':'')}],btns:o.map((x,i)=>({t:x.t,a:'castopt',v:i,cls:'acc'})),ms:12000});
}
function castDo(sp,o){
 commit();
 const notes=[o.k==='free'?'senza slot':o.k==='rit'?'come rituale, 10 minuti in più':'slot di '+o.lv+'° livello'];
 breakOn(sp.harm?'harm':'cast').forEach(x=>notes.push(x+' termina'));
 if(o.k==='free')S.res[o.id]=(S.res[o.id]||0)+1;else if(o.k==='slot')S.slots[o.id]=(S.slots[o.id]||0)+1;
 if(sp.conc){if(S.conc&&S.conc!==sp.n)notes.push(S.conc+' termina');endConc();S.conc=sp.n;S.concR=sp.r||null;notes.push('concentrazione')}
 if(sp.fx){S.fx[sp.fx]={r:sp.r||FX[sp.fx].r||null,lv:o.lv,own:1,conc:sp.conc?1:0}}
 derive();
 if(sp.onCast)sp.onCast(D,o.lv,S,notes);
 soft();
 const rolls=sp.rolls?sp.rolls(D,o.lv):[];
 last={kind:'cast',sp:sp.n,lv:o.lv};
 say({rows:[{big:'✦',cls:'acc',l:sp.n,s:notes.join(' · ')}],btns:rolls.map((r,i)=>({t:rollLabel(r),a:'sproll',v:i,cls:'acc'})).concat([{t:'Annulla',a:'undo'}]),ms:10000});
 logRoll(sp.n,'✦',notes[0]);
 emit('cast',{name:sp.n,lv:o.lv,heal:!!sp.heal,free:o.k!=='slot'});
}
const rollLabel=r=>r.k==='atk'?'Colpire '+sg(r.atk.hit)+' · '+ex(r.atk.dmg):r.k==='atkref'?'Colpire':(r.t.charAt(0).toUpperCase()+r.t.slice(1))+' '+ex(r.e);
function spellRoll(sp,r){
 if(!r)return;
 if(r.k==='atk')return attack(r.atk);
 if(r.k==='atkref'){const a=D.atk.find(x=>x.n===r.ref);return a&&attack(a)}
 if(r.k==='heal'){breakOn('cast');const x=rollE(r.e);last={kind:'heal',v:x.tot,l:sp.n};
  say({rows:[{big:x.tot,cls:'ok',l:sp.n+' · cura',s:ex(r.e)+' → '+x.txt,anim:1}],btns:[{t:'Su di me',a:'selfheal',cls:'acc'}]});
  logRoll(sp.n,x.tot,'cura');emit('roll',{k:'heal',label:sp.n,total:x.tot});return}
 if(r.save)return dmgSave(sp.n,r.t,r.e,r.save,r.half);
 breakOn('harm');rawRoll(r.e,sp.n+' · '+r.t);
}

/* ================= azioni ================= */
const ACT={};
let tabNext=null;
ACT.tab=v=>{if(sliding){tabNext=v;return}const i=TABS.indexOf(v),j=TABS.indexOf(S.tab);if(i<0||i===j)return;if(still){tab(v,'');return}slideTo(v,i>j?1:-1)};
ACT.motto=()=>{emit('motto',{});head()};
ACT.init=()=>test({k:'init',ab:'des',b:D.m.des,l:'Iniziativa'});
ACT.test=(v,el)=>test({k:el.dataset.k,ab:el.dataset.ab,sk:el.dataset.sk,b:+el.dataset.b,l:el.dataset.l});
ACT.spatk=()=>test({k:'atk',b:D.sa,l:'Attacco con incantesimo'});
ACT.vital=v=>{
 if(v==='hp')return ACT.tab('scontro');
 if(v==='ac')return say({rows:[{big:D.ac,l:'Classe Armatura',s:D.acParts.map((p,i)=>p[0]+' '+(i?'+':'')+p[1]).join(' · ')}]});
 if(v==='spd')return say({rows:[{big:fmtM(D.speed),l:'Velocità',s:D.spWhy?'base '+fmtM(C.speed)+' · '+D.spWhy:'camminare'}]});
 if(v==='pp')return test({k:'check',ab:'sag',sk:'Percezione',b:D.pp-10,l:'Percezione'});
 if(v==='dc')return say({rows:[{big:D.dc,l:'CD degli incantesimi',s:'attacco con incantesimo '+sg(D.sa)+' · '+ABN[C.cast]}],btns:[{t:'Attacco '+sg(D.sa),a:'spatk',cls:'acc'}]});
};
ACT.mode=v=>{if(!last)return;if(last.kind==='test')test(Object.assign({},last.spec,{force:v}));else if(last.kind==='atk'&&!last.extra.length)attack(last.a0,v,last.n)};
ACT.crit=()=>{const L=last;if(!L||L.kind!=='atk')return;L.beams.forEach(b=>{b.crit=true;const mk=b.mark;b.mark=false;beamDmg(L.a,b,L.hexOn,mk)});L.w=[L.w,'danni da critico'].filter(Boolean).join(' · ');sayAtk(true)};
ACT.rawcrit=()=>{if(last&&last.kind==='raw')rawRoll(last.e,last.l,{crit:true,gwf:last.gwf})};
ACT.atk=v=>{const a=D.atk[+v];if(a)attack(a)};
ACT.atk2=v=>{const a=D.atk[+v];if(a)attack(a,undefined,a.multi)};
ACT.atkb=()=>{if(last&&last.kind==='atk')attack(last.a0)};
ACT.tac=v=>{S.tac=Math.max(5,Math.min(30,(S.tac||14)+(+v)));S.tacSet=true;soft()};
ACT.gwmset=v=>{const want=v==='1';if(want!==on('gwm'))ACT.fx('gwm')};
ACT.roll=(v,el)=>rawRoll(el.dataset.e,el.dataset.l,{gwf:el.dataset.g==='1'});
ACT.sdmg=(v,el)=>{const a=D.atk[+v];if(!a)return;const x=a.dmgs[+el.dataset.j];dmgSave(a.n,x[0],x[1],a.saveAb||'Saggezza',a.half)};
ACT.smite=v=>{
 const L=last;if(!L||L.kind!=='atk'||L.smited)return;const sl=D.slots.find(s=>s.lv===+v);if(!sl||usedSlot(sl)>=sl.max)return;
 commit();S.slots[sl.id]=usedSlot(sl)+1;L.smited=true;
 const e=smiteE(v),crit=L.beams.some(b=>b.crit),x=rollE(e,{crit:crit});
 L.extra.push({big:x.tot,cls:'acc',sm:1,anim:1,l:'Punizione Divina · '+v+'°',s:'radiosi '+ex(e)+(crit?' critico':'')+' → '+x.txt});
  soft();sayAtk(false);logRoll('Punizione Divina '+v+'°',x.tot,'radiosi');emit('smite',{lv:+v});
};
ACT.wrath=()=>{
 const L=last;if(!L||L.kind!=='atk'||L.wrathed||!on('wrath'))return;
 commit();S.fx.wrath.done=1;L.wrathed=true;const crit=L.beams.some(b=>b.crit),x=rollE('1d6',{crit:crit});
 L.extra.push({big:x.tot,cls:'acc',sm:1,anim:1,l:'Punizione Collerica',s:'psichici 1d6'+(crit?' critico':'')+' → '+x.txt+'<br>TS Saggezza CD '+D.dc+' o spaventato'});
 soft();sayAtk(false);emit('smite',{lv:0});
};
ACT.smiterow=v=>{
 const sl=D.slots.find(s=>s.lv===+v);if(!sl)return;
 if(usedSlot(sl)>=sl.max){say({rows:[{big:'—',l:'Punizione Divina',s:'nessuno slot di '+v+'° livello'}]});return}
 commit();S.slots[sl.id]=usedSlot(sl)+1;soft();
 const e=smiteE(v),x=rollE(e);last={kind:'raw',e:e,l:'Punizione Divina · '+v+'°'};
 say({rows:[{big:x.tot,cls:'acc',l:'Punizione Divina · '+v+'°',s:'radiosi '+ex(e)+' → '+x.txt,anim:1}],btns:[{t:'Critico',a:'rawcrit'},{t:'Annulla',a:'undo'}]});
 logRoll('Punizione Divina '+v+'°',x.tot,'radiosi');emit('smite',{lv:+v});
};
ACT.cast=v=>castStart(v);
ACT.castopt=v=>{if(last&&last.kind==='pick'){const sp=spell(last.sp),o=last.opts[+v];if(sp&&o)castDo(sp,o)}};
ACT.sproll=v=>{if(last&&last.kind==='cast'){const sp=spell(last.sp);if(sp&&sp.rolls)spellRoll(sp,sp.rolls(D,last.lv)[+v])}};
ACT.sproll2=(v,el)=>{const sp=spell(el.dataset.sp);if(sp&&sp.rolls)spellRoll(sp,sp.rolls(D,baseLv(sp))[+el.dataset.i])};
ACT.selfheal=()=>{if(!last||last.kind!=='heal'||last.applied)return;commit();last.applied=1;healSelf(last.v);soft();say({rows:[{big:'+'+last.v,cls:'ok',l:last.l+' su di te',s:'PF '+S.hp+' / '+D.hpMax}],btns:[{t:'Annulla',a:'undo'}]});emit('hp',{kind:'heal',n:last.v,hp:S.hp,max:D.hpMax})};
ACT.undo=()=>{if(!U.length)return;const keep={tab:S.tab,log:S.log,notes:S.notes,purse:S.purse};S=Object.assign(JSON.parse(U.pop()),keep);soft();say({rows:[{big:'↺',l:'Annullato',s:'PF '+S.hp+' / '+D.hpMax}],ms:1800});last=null};
ACT.conc=v=>{
 if(!v){if(!S.conc)return;commit();const n=endConc();soft();say({rows:[{big:'◇',l:'Concentrazione interrotta',s:n}],btns:[{t:'Annulla',a:'undo'}]});emit('conc',{name:''});return}
 commit();const prev=endConc();S.conc=v;const sp=spell(v);S.concR=sp&&sp.r||null;soft();say({rows:[{big:'◆',cls:'acc',l:'Concentrazione',s:v+(prev&&prev!==v?' · '+prev+' termina':'')}],btns:[{t:'Annulla',a:'undo'}]});emit('conc',{name:v});
};
ACT.fx=v=>{
 const d=FX[v];if(!d)return;commit();
 if(S.fx[v]){const f=S.fx[v];if(f.own&&f.conc&&S.conc){S.conc='';S.concR=null}delete S.fx[v]}
 else{S.fx[v]={r:d.toggle?null:(d.r||null),lv:2,own:0,conc:0};if(d.hp){derive();S.hp+=d.hp(2)}}
 soft();const onNow=!!S.fx[v];
 say({rows:[{big:onNow?'●':'○',cls:onNow?'acc':'',l:d.n,s:onNow?fxTxt(v):'termina'}],btns:[{t:'Annulla',a:'undo'}],ms:2600});
 emit('fx',{id:v,on:onNow});
};
function fxTxt(id){const d=FX[id];if(d.d)return d.d;const o=[];if(d.atk)o.push('+'+d.atk+' ai tiri per colpire');if(d.save)o.push('+'+d.save+' ai tiri salvezza');if(d.ac)o.push('+'+d.ac+' alla CA');if(d.hp)o.push('+'+d.hp(2)+' PF massimi e attuali');if(d.check)o.push('+'+d.check+' alla prossima prova');if(d.adv==='atk')o.push('vantaggio ai tiri per colpire');if(d.thp)o.push('PF temporanei a inizio turno, immune a spaventato');return o.join(' · ')||'attivo'}
ACT.cond=v=>{
 commit();const notes=[];
 if(S.cond[v]){delete S.cond[v];if(v==='Privo di sensi')S.ko=false}
 else{S.cond[v]=true;if(INCAP.indexOf(v)>=0)incapEnd(notes);if(v==='Spaventato'&&on('hero'))notes.push('Eroismo ti rende immune')}
 soft();const c=CONDS.find(x=>x[0]===v);
 say({rows:[{big:S.cond[v]?'●':'○',cls:S.cond[v]?'lo':'',l:v,s:S.cond[v]?[c?c[1]:''].concat(notes).join('<br>'):'termina'}],btns:[{t:'Annulla',a:'undo'}],ms:3200});
 emit('cond',{c:v,on:!!S.cond[v]});
};
ACT.stress=v=>{commit();S.stress=Math.max(0,S.stress+(+v));soft();say({rows:[{big:S.stress,cls:S.stress?'lo':'',l:'Punti Stress'}],btns:[{t:'Annulla',a:'undo'}],ms:2400})};
ACT.exh=v=>{commit();S.exh=Math.max(0,Math.min(6,S.exh+(+v)));soft();say({rows:[{big:S.exh,cls:S.exh?'lo':'',l:'Indebolimento',s:S.exh?EXH.slice(1,S.exh+1).join(' '):'nessun effetto'}],btns:[{t:'Annulla',a:'undo'}],ms:3200})};
let hpN=1,lohN=5;
ACT.hp=v=>{
 const inp=$('#hp-n');const n=Math.max(0,parseInt(inp&&inp.value,10)||0);if(!n)return;hpN=n;
 commit();const before=S.hp;
 if(v==='dmg'){
  const notes=damage(n);derive();
  const rows=[{big:'−'+n,cls:'lo',l:'Danno',s:'PF '+S.hp+' / '+D.hpMax+(notes.length?'<br>'+notes.join(' · '):'')}];
  const btns=[];let ms=5000;
  if(S.conc&&S.hp>0){const dc=Math.max(10,Math.floor(n/2));rows.push({big:dc,sm:1,l:'Concentrazione · '+S.conc,s:'TS Costituzione CD '+dc});btns.push({t:'Tira '+sg(conB()),a:'concsave',v:dc,cls:'acc'});ms=14000}
  if(before<=0)btns.push({t:'Era un critico',a:'dsextra'});
  btns.push({t:'Annulla',a:'undo'});
  soft();say({rows:rows,btns:btns,ms:ms});
  emit('hp',{kind:'dmg',n:n,hp:S.hp,max:D.hpMax});if(S.hp<=0&&before>0){$('#main').scrollTop=0;emit('down',{})}
 }else if(v==='heal'){healSelf(n);soft();say({rows:[{big:'+'+n,cls:'ok',l:'Cura',s:'PF '+S.hp+' / '+D.hpMax}],btns:[{t:'Annulla',a:'undo'}]});emit('hp',{kind:'heal',n:n,hp:S.hp,max:D.hpMax})}
 else{S.thp=Math.max(S.thp,n);soft();say({rows:[{big:'+'+S.thp,cls:'acc',l:'Punti ferita temporanei',s:'non si sommano: tieni il valore più alto'}],btns:[{t:'Annulla',a:'undo'}]})}
};
ACT.dsextra=()=>{commit();S.ds[1]=Math.min(3,S.ds[1]+1);soft();say({rows:[{big:S.ds[1],cls:'lo',l:'Fallimenti',s:S.ds[1]>=3?'tre fallimenti: la morte':'un colpo critico vale due fallimenti'}],btns:[{t:'Annulla',a:'undo'}]})};
ACT.death=()=>test({k:'death',b:0,l:'Tiro salvezza contro morte'});
ACT.concsave=v=>{if(S.conc)test({k:'conc',ab:'cos',b:conB(),l:'Concentrazione · '+S.conc,dc:+v})};
ACT.pip=(v,el)=>{
 const g=el.dataset.g,id=el.dataset.id,i=+el.dataset.i,max=+el.dataset.max,f=el.classList.contains('f');
 if(g==='ds0'||g==='ds1'){S.ds[g==='ds0'?0:1]=f?i:i+1}
 else if(g==='insp'){S.insp=!S.insp}
 else{const used=f?max-i:max-i-1;if(g==='res')S.res[id]=used;else if(g==='slot')S.slots[id]=used;else if(g==='hd')S.hd=used}
 soft();emit('pip',{g:g,id:id,spent:f});
};
ACT.pool=(v,el)=>{const r=D.res.find(x=>x.id===el.dataset.id);if(!r)return;S.res[r.id]=Math.max(0,Math.min(r.max,usedRes(r)+(+v)));soft()};
ACT.resact=(v,el)=>{
 const r=D.res.find(x=>x.id===el.dataset.id),a=r&&r.acts&&r.acts[+el.dataset.i];if(!r||!a)return;
 if(!a.nospend&&usedRes(r)>=r.max){say({rows:[{big:'—',l:r.n,s:'nessun uso rimasto'}]});return}
 commit();if(!a.nospend)S.res[r.id]=usedRes(r)+1;const notes=[];
 if(a.fx){S.fx[a.fx]={r:FX[a.fx].r||null,lv:1,own:1,conc:0};notes.push(FX[a.fx].n+' attivo per 1 minuto')}
 if(a.thp){if(a.thp>S.thp)S.thp=a.thp;notes.push(a.thp+' punti ferita temporanei')}
 if(a.clear)a.clear.forEach(c=>{if(S.cond[c]){delete S.cond[c];notes.push(c+' termina')}});
 if(a.calm&&S.fear){S.fear=false;notes.push('la paura si scioglie')}
 let rows=[{big:'✦',cls:'acc',l:a.n,s:[a.say].concat(notes).filter(Boolean).join('<br>')}];
 if(a.roll){const x=rollE(a.roll);rows=[{big:x.tot,cls:'ok',l:a.n,s:ex(a.roll)+' → '+x.txt+(a.say?'<br>'+a.say:''),anim:1}];logRoll(a.n,x.tot,ex(a.roll))}
 if(a.heal){const x=rollE(a.heal);healSelf(x.tot);rows=[{big:'+'+x.tot,cls:'ok',l:r.n,s:ex(a.heal)+' → '+x.txt+'<br>PF '+S.hp+' / '+D.hpMax,anim:1}];logRoll(r.n,'+'+x.tot,ex(a.heal))}
 soft();say({rows:rows,btns:[{t:'Annulla',a:'undo'}],ms:7000});emit('res',{id:r.id,act:a.n});
};
ACT.loh=v=>{
 const r=D.res.find(x=>x.id==='loh');if(!r)return;const left=r.max-usedRes(r);const inp=$('#loh-n');
 const n=v==='cure'?5:Math.max(1,parseInt(inp&&inp.value,10)||0);if(v!=='cure')lohN=n;
 if(n>left){say({rows:[{big:left,l:'Imposizione delle Mani',s:'restano solo '+left+' punti'}]});return}
 commit();S.res.loh=usedRes(r)+n;
 if(v==='self')healSelf(n);
 soft();
 say({rows:[{big:v==='cure'?'5':'+'+n,cls:'ok',l:v==='self'?'Imposizione delle Mani su di te':v==='ally'?'Imposizione delle Mani':'Malattia o veleno curati',s:'restano '+(left-n)+' punti'+(v==='self'?' · PF '+S.hp+' / '+D.hpMax:'')}],btns:[{t:'Annulla',a:'undo'}]});
 emit('res',{id:'loh',act:v});
};
ACT.hd=()=>{
 if(S.hd>=D.L){say({rows:[{big:'—',l:'Dadi Vita',s:'nessun dado rimasto'}]});return}
 commit();const r=rnd(C.hd);let v=Math.max(0,r+D.m.cos);const bits=['d'+C.hd+sg(D.m.cos)+' → '+r+' '+sg(D.m.cos)];
 if(C.restBonus&&S.restBonus&&Date.now()-S.restAt<30*60000){C.restBonus(D).forEach(x=>{const y=rollE(String(x[1]));v+=y.tot;bits.push(x[0]+' +'+y.tot)});S.restBonus=false}
 S.hd++;healSelf(v);soft();
 const left=D.L-S.hd;
 say({rows:[{big:'+'+v,cls:'ok',l:'Dado Vita',s:bits.join(' · ')+'<br>PF '+S.hp+' / '+D.hpMax,anim:0}],btns:(left?[{t:'Un altro · '+left,a:'hd',cls:'acc'}]:[]).concat([{t:'Annulla',a:'undo'}]),ms:9000});
 logRoll('Dado Vita','+'+v,bits.join(' · '));emit('hp',{kind:'heal',n:v,hp:S.hp,max:D.hpMax});
};
let armed=null,armT=0;
function arm(k){if(armed!==k){armed=k;clearTimeout(armT);armT=setTimeout(()=>{armed=null;soft()},3500);soft();return false}armed=null;clearTimeout(armT);return true}
ACT.rest=v=>{if(arm(v))restNow(v)};
// il riposo vero e proprio: dalla scheda con doppio tocco, oppure dal falò acceso dal master (tavolo.js)
function restNow(v){
 commit();const notes=[];
 if(v==='short'){
  D.res.forEach(r=>{if(r.rest==='short'&&usedRes(r)){S.res[r.id]=0;notes.push(r.n)}else if(r.rest==='short1'&&usedRes(r)){S.res[r.id]=usedRes(r)-1;notes.push(r.n+' (un uso)')}});
  D.slots.forEach(s=>{if(s.rest==='short'&&usedSlot(s)){S.slots[s.id]=0;notes.push(s.n)}});
  const ended=[];for(const id in S.fx){const f=S.fx[id],d=FX[id];if(d.toggle||(f.r!=null&&f.r<=600)){ended.push(d.n);if(f.own&&f.conc){S.conc='';S.concR=null}delete S.fx[id]}}
  if(S.conc&&(S.concR==null||S.concR<=600)){ended.push(S.conc);S.conc='';S.concR=null}
  S.round=0;S.mark=-1;S.table=0;S.restAt=Date.now();S.restBonus=!!C.restBonus;
  soft();const left=D.L-Math.min(S.hd,D.L);
  const s=[notes.length?'recuperi: '+notes.join(', '):'',ended.length?'terminano: '+ended.join(', '):'',C.restBonus&&left?'il primo Dado Vita: '+C.restBonus(D).map(x=>x[0]+' +'+x[1]).join(', '):''].filter(Boolean).join('<br>');
  say({rows:[{big:'☾',cls:'acc',l:'Riposo breve',s:s||'un’ora di sosta'}],btns:(left?[{t:'Spendi un Dado Vita · '+left,a:'hd',cls:'acc'}]:[]).concat([{t:'Annulla',a:'undo'}]),ms:14000});
  emit('rest',{long:false});
 }else{
  D.res.forEach(r=>{if(r.rest!=='none')S.res[r.id]=0});
  S.slots={};S.hd=Math.max(0,Math.min(S.hd,D.L)-Math.max(1,Math.floor(D.L/2)));
  S.fx={};S.conc='';S.concR=null;S.cond={};S.ko=false;S.stable=false;S.ds=[0,0];S.round=0;S.mark=-1;S.table=0;S.thp=0;S.fear=false;S.restBonus=false;
  if(S.exh>0)S.exh--;derive();S.hp=D.hpMax;soft();
  say({rows:[{big:'☀',cls:'acc',l:'Riposo lungo',s:'punti ferita, slot e risorse al massimo · Dadi Vita recuperati: '+Math.max(1,Math.floor(D.L/2))+(S.exh?' · indebolimento '+S.exh:'')}],btns:[{t:'Annulla',a:'undo'}],ms:5000});
  emit('rest',{long:true});
 }
}
// k round passati: gli effetti a tempo scalano, la concentrazione pure, Eroismo ridà i PF temporanei
function roundTick(k,notes){
 for(const id in S.fx){const f=S.fx[id];if(f.r!=null){f.r-=k;if(f.r<=0){notes.push(FX[id].n+' termina');if(f.own&&f.conc&&S.conc){S.conc='';S.concR=null}delete S.fx[id]}}}
 if(S.conc&&S.concR!=null){S.concR-=k;if(S.concR<=0){notes.push(S.conc+' termina');endConc()}}
 if(on('hero')){const val=S.fx.hero.own?Math.max(1,D.m[C.cast]):FX.hero.thp;if(val>S.thp){S.thp=val;notes.push('Eroismo: '+val+' PF temporanei')}}}
// fine dello scontro: si chiudono gli effetti che durano un minuto o meno
function fightEnd(notes){S.round=0;S.mark=-1;S.table=0;
 for(const id in S.fx){const f=S.fx[id],d=FX[id];if(d.toggle||(f.r!=null&&f.r<=10)){notes.push(d.n);if(f.own&&f.conc&&S.conc){S.conc='';S.concR=null}delete S.fx[id]}}
 if(S.conc&&S.concR!=null&&S.concR<=10){notes.push(S.conc);S.conc='';S.concR=null}}
ACT.round=v=>{
 if(v==='start'){commit();S.round=1;S.mark=-1;soft();test({k:'init',ab:'des',b:D.m.des,l:'Iniziativa · round 1'});emit('round',{n:1});return}
 commit();const notes=[];
 if(v==='next'){
  S.round++;roundTick(1,notes);
  soft();say({rows:[{big:S.round,cls:'acc',l:'Round '+S.round,s:notes.join(' · ')||'tocca a te'}],btns:[{t:'Annulla',a:'undo'}],ms:3200});emit('round',{n:S.round});
 }else{
  fightEnd(notes);
  soft();say({rows:[{big:'—',l:'Fine dello scontro',s:notes.length?'terminano: '+notes.join(', '):'nessun effetto da chiudere'}],btns:[{t:'Annulla',a:'undo'}],ms:3200});
 }
};
// lo scontro del tavolo (tavolo.js): la scheda segue i round del master senza tirare di nuovo l'iniziativa.
// 'start' quando lo scontro comincia, 'turn' all'inizio di ogni turno del personaggio, 'end' quando il master lo chiude
function tableCombat(v,n){n=Math.max(1,n|0);
 if(v==='turn'&&S.round&&S.table&&n<=S.round&&S.hp<=0&&!S.stable&&S.ds[1]<3)return say({rows:[{big:'☠',cls:'lo',l:'A terra',s:'tocca a te: tiro salvezza contro la morte'}],btns:[{t:'Tira contro la morte',a:'death',cls:'acc'}],ms:20000});
 if(v==='start'){if(S.round&&S.table)return;S.round=n;S.mark=-1;S.table=1;soft();return}
 if(v==='turn'){if(!S.round||!S.table){S.round=n;S.mark=-1;S.table=1;soft();return}if(n<=S.round)return;
  commit();const notes=[];roundTick(n-S.round,notes);S.round=n;soft();emit('round',{n:n});
  if(S.hp<=0&&!S.stable&&S.ds[1]<3)return say({rows:[{big:n,cls:'lo',l:'A terra · round '+n,s:(notes.length?notes.join(' · ')+'<br>':'')+'tocca a te: tiro salvezza contro la morte'}],btns:[{t:'Tira contro la morte',a:'death',cls:'acc'}],ms:20000});
  if(notes.length)say({rows:[{big:n,cls:'acc',l:'Round '+n,s:notes.join(' · ')}],btns:[{t:'Annulla',a:'undo'}],ms:4200});return}
 if(v==='end'){if(!S.round)return;commit();const notes=[];fightEnd(notes);soft();
  if(notes.length)say({rows:[{big:'—',l:'Fine dello scontro',s:'terminano: '+notes.join(', ')}],btns:[{t:'Annulla',a:'undo'}],ms:3600})}}
// salire di livello passa dalla schermata che mostra cosa cambia; scendere (una correzione) è immediato
ACT.level=v=>{const L=+v;if(L===S.L||LVS.indexOf(L)<0)return;if(L>S.L){levelUp(L);return}setLevel(L)};
function setLevel(L,up){
 commit();const old=D.hpMax;S.L=L;derive();
 if(D.hpMax>old)S.hp=Math.min(D.hpMax,S.hp+(D.hpMax-old));
 soft();const p=C.path.find(x=>x.lv===L);
 say({rows:[{big:L,cls:'acc',l:'Livello '+L,s:up?'punti ferita massimi '+D.hpMax+' · la scheda è aggiornata':p?p.d.replace(/\n/g,'<br>'):'punti ferita massimi '+D.hpMax}],btns:[{t:'Annulla',a:'undo'}],ms:6000});emit('level',{L:L});
}

/* ================= il passaggio di livello ================= */
const LVS=[3,4,5];
// la scheda com'è a un certo livello, senza toccare quella vera
function snapAt(L){const kL=S.L,kH=S.hp;S.L=L;derive();
 const o={L:L,pb:D.pb,a:Object.assign({},D.a),m:Object.assign({},D.m),hp:D.base,dc:D.dc,sa:D.sa,
  slots:D.slots.map(x=>({id:x.id,lv:x.lv,n:x.n,max:x.max})),res:D.res.map(r=>({id:r.id,n:r.n,max:r.max})),
  atk:D.atk.filter(a=>a&&a.n&&a.kind!=='smite').map(a=>({n:a.n,hit:a.hit,dmg:a.dmg,note:a.note||''})),
  feat:C.features.filter(x=>(x.from||1)<=L&&(x.to||20)>=L).map(x=>({n:x.n,cat:x.cat,src:x.src,d:fn(x.d,D)})),
  spl:(C.spells||[]).filter(x=>(x.from||1)<=L&&(x.to||20)>=L).map(x=>({n:x.n,lv:x.lv}))};
 S.L=kL;S.hp=kH;derive();return o}
function lvDiff(A,B){const sec=[],row=(l,a,b,x)=>'<div class="lvr"><span>'+l+'</span>'+(a!=null&&a!==''?'<s>'+a+'</s><i aria-hidden="true">→</i>':'<s></s><i></i>')+'<b>'+b+'</b>'+(x?'<em>'+x+'</em>':'<em></em>')+'</div>';
 let h=row('Punti ferita massimi',A.hp,B.hp,'+'+(B.hp-A.hp))+row('Dadi Vita',A.L+'d'+C.hd,B.L+'d'+C.hd,'+'+(B.L-A.L));
 if(B.pb!==A.pb)h+=row('Bonus di competenza',sg(A.pb),sg(B.pb),'');
 sec.push(['Vita',h]);
 h='';AB.forEach(x=>{const k=x[0];if(A.a[k]!==B.a[k])h+=row(x[1],A.a[k]+' ('+sg(A.m[k])+')',B.a[k]+' ('+sg(B.m[k])+')','')});
 if(h)sec.push(['Caratteristiche',h]);
 h='';if(C.cast&&B.dc!==A.dc)h+=row('CD degli incantesimi',A.dc,B.dc,'');if(C.cast&&B.sa!==A.sa)h+=row('Attacco con incantesimi',sg(A.sa),sg(B.sa),'');
 const sn=n=>/^\d/.test(n)?'Slot di '+n:n;
 B.slots.forEach(b=>{const a=A.slots.find(x=>x.id===b.id);if(!a)h+=row(sn(b.n),'',b.max,'nuovi');
  else if(a.lv!==b.lv)h+=row(b.n.replace(/\s*·?\s*\d+°.*$/,'')||'Slot',a.max+' di '+a.lv+'°',b.max+' di '+b.lv+'°','');
  else if(a.max!==b.max)h+=row(sn(b.n),a.max,b.max,'+'+(b.max-a.max))});
 if(h)sec.push(['Magia',h]);
 h='';B.res.forEach(b=>{const a=A.res.find(x=>x.id===b.id);if(!a)h+=row(esc(b.n),'',b.max,'nuova');else if(a.max!==b.max)h+=row(esc(b.n),a.max,b.max,(b.max>a.max?'+':'')+(b.max-a.max))});
 if(h)sec.push(['Risorse',h]);
 h='';B.atk.forEach(b=>{const a=A.atk.find(x=>x.n===b.n);if(!a){h+=row(esc(b.n),'',sg(b.hit)+' · '+esc(b.dmg),'nuovo');return}
  if(a.hit!==b.hit||a.dmg!==b.dmg)h+=row(esc(b.n),sg(a.hit)+' · '+esc(a.dmg),sg(b.hit)+' · '+esc(b.dmg),'');
  const na=a.note.split(' · '),nb=b.note.split(' · ').filter(x=>na.indexOf(x)<0);if(nb.length)h+='<p class="lvn2">'+esc(b.n)+': '+esc(nb.join(' · '))+'</p>'});
 if(h)sec.push(['Attacchi',h]);
 const nf=B.feat.filter(b=>!A.feat.some(a=>a.n===b.n));
 if(nf.length)sec.push(['Capacità nuove',nf.map(f=>'<div class="lvf"><h4>'+f.n+'</h4><div class="src">'+f.src+'</div>'+String(f.d).split('\n').map(x=>'<p>'+x+'</p>').join('')+'</div>').join('')]);
 const ns=B.spl.filter(b=>!A.spl.some(a=>a.n===b.n)),gs=A.spl.filter(a=>!B.spl.some(b=>b.n===a.n));
 if(ns.length||gs.length)sec.push(['Incantesimi',(ns.length?'<div class="lvt">'+ns.map(x=>'<span class="on">'+esc(x.n)+'<small>'+(x.lv?x.lv+'°':'trucchetto')+'</small></span>').join('')+'</div>':'')+(gs.length?'<p class="lvn2">Lasciano il posto: '+gs.map(x=>esc(x.n)).join(', ')+'</p>':'')]);
 return sec}
function levelUp(L){if(LVS.indexOf(L)<0||L<=S.L)return;const o=document.getElementById('lvup');if(o)o.remove();
 const A=snapAt(S.L),B=snapAt(L),p=C.path.find(x=>x.lv===L),sec=lvDiff(A,B);
 const w=document.createElement('div');w.id='lvup';w.setAttribute('role','dialog');w.setAttribute('aria-label','Livello '+L);
 w.innerHTML='<div class="lvw"><div class="lvh">'+(C.noPortrait?'':'<div class="lvp" aria-hidden="true"></div>')+'<small>'+esc(C.name)+'</small><b class="lvb" aria-hidden="true">'+L+'</b><h2>Livello '+L+'</h2>'+(p?'<p class="lvi">'+p.d.split('\n').map(esc).join('<br>')+'</p>':'')+'</div>'
  +sec.map((x,i)=>'<div class="lvs" style="--i:'+i+'"><h3>'+x[0]+'</h3>'+x[1]+'</div>').join('')
  +'<div class="lvk"><button class="btn acc" data-a="lvok" data-v="'+L+'">Sali al livello '+L+'</button><button class="btn ghost" data-a="lvno">Più tardi</button></div></div>';
 document.body.appendChild(w);API.buzz([30,40,30,40,120]);emit('lvopen',{L:L});
 requestAnimationFrame(()=>w.classList.add('on'))}
const lvClose=()=>{const o=document.getElementById('lvup');if(!o)return;o.classList.remove('on');o.classList.add('out');setTimeout(()=>o.remove(),still?0:380)};
ACT.lvok=v=>{const L=+v;lvClose();if(LVS.indexOf(L)<0||L<=S.L)return;setLevel(L,true);try{const b=document.body;b.classList.add('lvflash');setTimeout(()=>b.classList.remove('lvflash'),1300)}catch(e){}};
ACT.lvno=()=>{lvClose();emit('lvlater',{})};
ACT.reset=()=>{if(!arm('reset'))return;commit();const k={L:S.L,tab:S.tab,notes:S.notes,purse:S.purse};S=Object.assign(DEF(),k);soft();say({rows:[{big:'↺',l:'Scheda azzerata',s:'note e borsa restano'}],btns:[{t:'Annulla',a:'undo'}]})};
ACT.fear=()=>{S.fear=!S.fear;soft();emit('fear',{on:S.fear})};
ACT.view=v=>{if(v==='1'&&C.noPortrait)return;const w=$('#view'),o=v==='1'||v==='2';w.classList.toggle('on',o);w.classList.toggle('sc',v==='2');if(o){w.querySelector('.cap').textContent=C.name;emit('view',{})}};
ACT.goto=v=>{
 const sp=spell(v),t=sp?'magia':'doti';ACT.tab(t);
 requestAnimationFrame(()=>{let x=null;
  if(sp)$$('#s-magia details').forEach(d=>{const n=d.querySelector('.nm');if(n&&n.textContent===v){d.open=true;x=d}});
  else $$('#s-doti .feat').forEach(f=>{const h=f.querySelector('h3');if(h&&h.textContent===v)x=f});
  if(x){x.scrollIntoView({block:'center',behavior:still?'auto':'smooth'});x.classList.remove('hl');void x.offsetWidth;x.classList.add('hl')}});
};

/* ================= rendering ================= */
const card=(t,body,o)=>{o=o||{};return '<div class="card'+(o.cls?' '+o.cls:'')+'"'+(o.id?' id="'+o.id+'"':'')+'><div class="ch"><h2>'+t+'</h2>'+(o.x||'')+'</div>'+body+'</div>'};
function pips(g,id,max,filled,o){o=o||{};let h='';for(let i=0;i<max;i++)h+='<button class="pp'+(o.sq?' sq':'')+(i<filled?' f':'')+'" data-a="pip" data-g="'+g+'" data-id="'+(id||'')+'" data-i="'+i+'" data-max="'+max+'" aria-label="'+(o.lab||'')+' '+(i+1)+'"></button>';return '<div class="pips">'+h+'</div>'}
function head(){
 $('#h-name').textContent=C.name;
 $('#h-lv').textContent='Livello '+D.L;
 $('#h-sub').textContent=C.line;
 const mh=T.motto?T.motto(S,D):'';if(mh!==head.m){$('#motto').innerHTML=mh;head.m=mh}
 $('#v-hp b').innerHTML=S.hp+(S.thp?'<i>+'+S.thp+'</i>':'')+'<small>/'+D.hpMax+'</small>';
 $('#v-ac b').textContent=D.ac;$('#v-ac').classList.toggle('up',D.acUp);
 $('#v-ini b').textContent=sg(D.m.des);
 $('#v-spd b').textContent=fmtM(D.speed);$('#v-spd').classList.toggle('low',D.speed<C.speed);
 if(C.cast){$('#v-dc b').textContent=D.dc}else{$('#v-dc b').textContent=D.pp;$('#v-dc span').textContent='Perc.';$('#v-dc').dataset.v='pp'}
 document.body.setAttribute('data-hp',S.hp<=0?'down':S.hp<=D.hpMax/4?'low':'');
 document.body.classList.toggle('fear',!!S.fear);
 $('#status').innerHTML=status();
 const nb=$('nav [data-v="scontro"]');if(nb)nb.classList.toggle('dot',!!S.round||S.hp<=0);
}
function status(){
 const o=[];
 if(S.hp<=0)o.push('<span class="st bad">'+(S.ds[1]>=3?'Morte':S.stable?'Stabile':'A terra')+'</span>');
 if(S.round)o.push('<span class="st">Round '+S.round+'</span>');
 if(S.conc)o.push('<span class="st c">◆ '+S.conc+(S.round&&S.concR!=null&&S.concR<=100?' · '+S.concR:'')+'</span>');
 act().forEach(f=>{if(!(f.own&&f.conc))o.push('<span class="st ok">'+f.n+(S.round&&f.r!=null&&f.r<=100?' · '+f.r:'')+'</span>')});
 for(const c in S.cond)if(S.cond[c]&&!(c==='Privo di sensi'&&S.hp<=0))o.push('<span class="st bad">'+c+'</span>');
 if(S.exh)o.push('<span class="st bad">Indebolimento '+S.exh+'</span>');
 if(S.stress)o.push('<span class="st bad">Stress '+S.stress+'</span>');
 if(S.fear&&C.fear)o.push('<span class="st bad">Paura</span>');
 if(S.insp)o.push('<span class="st c">Ispirazione</span>');
 return o.length?'<button class="stl" data-a="tab" data-v="scontro" aria-label="Stato">'+o.join('')+'</button>':'';
}
function rScheda(){
 let h='';
 h+=card('Caratteristiche','<div class="abil">'+AB.map(x=>'<button class="ab" data-a="test" data-k="check" data-ab="'+x[0]+'" data-b="'+D.m[x[0]]+'" data-l="Prova di '+x[1]+'"><span>'+x[0]+'</span><b>'+sg(D.m[x[0]])+'</b><i>'+D.a[x[0]]+'</i></button>').join('')+'</div>');
 h+=card('Tiri salvezza','<div class="two">'+AB.map(x=>{const p=C.saves.indexOf(x[0])>=0,b=D.m[x[0]]+(p?D.pb:0);return '<button class="row" data-a="test" data-k="save" data-ab="'+x[0]+'" data-b="'+b+'" data-l="Tiro salvezza su '+x[1]+'"><i class="pip'+(p?' p':'')+'"></i><span class="nm">'+x[1]+'</span><span class="v">'+sg(b)+'</span></button>'}).join('')+'</div>'+(C.saveNote?'<p class="note">'+C.saveNote+'</p>':''));
 h+=card('Abilità','<div class="rows">'+SK.map(x=>{const n=x[0],k=x[1],p=C.skills.indexOf(n)>=0,b=D.m[k]+(p?D.pb:0),dz=C.skillDis&&C.skillDis[n];return '<button class="row" data-a="test" data-k="check" data-ab="'+k+'" data-sk="'+n+'" data-b="'+b+'" data-l="'+n+'"><i class="pip'+(p?' p':'')+'"></i><span class="nm">'+n+'<small>'+k.toUpperCase()+(dz?' · svantaggio':'')+(C.skillNote&&C.skillNote[n]?' · '+C.skillNote[n]:'')+'</small></span><span class="v">'+sg(b)+'</span></button>'}).join('')+'</div>');
 const c=ctx('check');let pp=10+D.m.sag+(C.skills.indexOf('Percezione')>=0?D.pb:0);const ppd=c.dis.length&&!c.adv.length;if(ppd)pp-=5;
 h+=card('Sensi e competenze','<div class="kv"><div><b>Percezione passiva</b>'+pp+(ppd?' (svantaggio)':'')+(C.senses?' · '+C.senses:'')+'</div><div><b>Velocità</b>'+fmtM(C.speed)+'</div><div><b>Linguaggi</b>'+C.langs+'</div><div><b>Armature e armi</b>'+C.profs+'</div><div><b>Strumenti</b>'+fn(C.tools,D.L)+'</div></div>');
 h+=card('Equipaggiamento','<div class="prose"><p>'+fn(C.gear,D.L)+'</p></div><div class="purse">'+COINS.map((x,i)=>'<label class="coin"><span>'+x[0]+'</span><input type="number" inputmode="numeric" min="0" data-coin="'+i+'" value="'+(S.purse[i]||0)+'" aria-label="Monete di '+x[0]+'"><small>'+x[1]+'</small></label>').join('')+'</div>');
 $('#s-scheda').innerHTML=h;
}
function dAvg(e,gwf){let dice=0,mod=0;(String(e).replace(/−/g,'-').replace(/\s/g,'').match(/[+-]?[^+-]+/g)||[]).forEach(p=>{const neg=p[0]==='-',q=p.replace(/^[+-]/,''),mm=q.match(/^(\d*)d(\d+)$/i);if(mm){const n=+mm[1]||1,f=+mm[2];const per=gwf?(2/f)*(f+1)/2+((f-2)/f)*(f+3)/2:(f+1)/2;dice+=(neg?-1:1)*n*per}else mod+=(neg?-1:1)*(+q||0)});return {dice:dice,mod:mod}}
function ev(a,ac,pw){
 const h=a.hit-(pw?5:0),da=dAvg(a.dmg,a.gwf),avg=da.dice+da.mod+(pw?10:0),cr=avg+da.dice;
 const c=ctx('atk'),md=pickMode('',c),B=c.dice.some(x=>x[0]==='1d4')?[1,2,3,4]:[0];
 let e=0,ph=0;
 for(let r=1;r<=20;r++){const pr=md==='adv'?(r*r-(r-1)*(r-1))/400:md==='dis'?((21-r)*(21-r)-(20-r)*(20-r))/400:.05;
  if(r===20){e+=pr*cr;ph+=pr}else if(r>1){let q=0;B.forEach(b=>{if(r+h+b>=ac)q+=1/B.length});e+=pr*q*avg;ph+=pr*q}}
 return {e:e,p:ph,md:md,c:c};
}
const f1=x=>x.toFixed(1).replace('.',',');
function calcCard(){
 const a=D.atk.find(x=>x.heavy);if(!a)return '';const ac=S.tac||14,k=a.multi||1;
 const n=ev(a,ac,false),p=ev(a,ac,true),best=p.e>n.e;
 const why=n.md==='adv'?'con vantaggio':n.md==='dis'?'con svantaggio':'senza vantaggio';
 const t=(x,lab,v,sel,b)=>'<button class="ev'+(b?' best':'')+(sel?' sel':'')+'" data-a="gwmset" data-v="'+v+'"><small>'+lab+'</small><b>'+f1(x.e*k)+'</b><i>'+Math.round(x.p*100)+'% a segno</i></button>';
 return card('Bersaglio','<div class="trk"><div class="nm">Classe Armatura<small>'+why+(n.c.dice.length?' · '+n.c.dice.map(x=>x[1]).join(', '):'')+' · danni attesi '+(k>1?'per azione':'per attacco')+'</small></div><div class="pool"><button class="btn" data-a="tac" data-v="-1" aria-label="Meno">−</button><b>'+ac+'</b><button class="btn" data-a="tac" data-v="1" aria-label="Più">+</button></div></div><div class="evs">'+t(n,'colpo normale','0',!on('gwm'),!best)+t(p,'colpo potente','1',on('gwm'),best)+'</div>');
}
function atkRow(a,i){
 const hd='<div class="nm"><b>'+a.n+'</b><small>'+(a.note||'')+'</small></div>';
 if(a.kind==='smite')return '<div class="atk">'+'<div class="nm"><b>'+a.n+'</b><small>'+a.note+(on('undead')?' · +1d8 a non morti e immondi':'')+'</small></div>'+D.slots.map(sl=>'<button class="die" data-a="smiterow" data-v="'+sl.lv+'"'+(usedSlot(sl)>=sl.max?' disabled':'')+'><small>'+sl.lv+'° livello</small>'+smiteE(sl.lv)+'</button>').join('')+'</div>';
 if(a.flat!=null)return '<div class="atk">'+hd+'<div class="die st"><small>danni</small>+'+a.flat+'</div></div>';
 if(a.cast&&!(a.live&&on(a.live)))return '<div class="atk">'+hd+'<button class="die cast" data-a="cast" data-v="'+esc(a.cast)+'"><small>incantesimo</small>Lancia</button></div>';
 if(a.save)return '<div class="atk'+(a.live&&on(a.live)?' live':'')+'">'+hd+'<div class="die st"><small>TS</small>CD '+D.dc+'</div>'+a.dmgs.map((x,j)=>'<button class="die" data-a="sdmg" data-v="'+i+'" data-j="'+j+'"><small>'+x[0]+'</small>'+ex(x[1])+'</button>').join('')+'</div>';
 if(a.only)return '<div class="atk">'+hd+'<button class="die" data-a="roll" data-e="'+a.dmg+'" data-l="'+esc(a.n)+'"><small>danni</small>'+ex(a.dmg)+'</button></div>';
 const pw=a.heavy&&on('gwm'),eh=pw?a.hit-5:a.hit,ed=pw?a.dmg+'+10':a.dmg;
 return '<div class="atk'+(a.live&&on(a.live)||pw?' live':'')+'">'+hd+'<button class="die" data-a="atk" data-v="'+i+'"><small>colpire</small>'+sg(eh)+'</button>'+(a.multi>1?'<button class="die" data-a="atk2" data-v="'+i+'"><small>'+a.multi+' colpi</small>×'+a.multi+'</button>':'')+'<button class="die" data-a="roll" data-e="'+ed+'" data-l="'+esc(a.n)+' · danni"'+(a.gwf?' data-g="1"':'')+'><small>danni</small>'+ex(ed)+'</button></div>';
}
function resRow(r){
 const left=r.max-usedRes(r);
 const acts=r.acts?'<div class="acts">'+r.acts.map((x,j)=>'<button class="mini" data-a="resact" data-id="'+r.id+'" data-i="'+j+'"'+(left<=0&&!x.nospend?' disabled':'')+'>'+x.n+'</button>').join('')+'</div>':'';
 if(r.loh)return '<div class="trk col"><div class="nm">'+r.n+'<small>'+r.note+'</small></div><div class="pool"><b>'+left+'<span> / '+r.max+'</span></b></div><div class="lohctl"><input id="loh-n" type="number" inputmode="numeric" min="1" value="'+lohN+'" aria-label="Punti da usare"><button class="btn" data-a="loh" data-v="self"'+(left?'':' disabled')+'>Su di me</button><button class="btn" data-a="loh" data-v="ally"'+(left?'':' disabled')+'>Su altri</button><button class="btn" data-a="loh" data-v="cure"'+(left<5?' disabled':'')+'>Malattia · 5</button></div></div>';
 if(r.pool)return '<div class="trk"><div class="nm">'+r.n+'<small>'+r.note+'</small>'+acts+'</div><div class="pool"><button class="btn" data-a="pool" data-id="'+r.id+'" data-v="1" aria-label="Usa">−</button><b>'+left+'<span> / '+r.max+'</span></b><button class="btn" data-a="pool" data-id="'+r.id+'" data-v="-1" aria-label="Recupera">+</button></div></div>';
 return '<div class="trk"><div class="nm">'+r.n+'<small>'+r.note+'</small>'+acts+'</div>'+pips('res',r.id,r.max,left,{lab:r.n})+'</div>';
}
function deathCard(top){
 return card('Tiri salvezza contro morte','<div class="trk"><div class="nm">Tiro<small>10 o più è un successo · 20 ti rialza · 1 vale due fallimenti</small></div><button class="die" data-a="death"'+(S.ds[1]>=3||S.stable?' disabled':'')+'><small>tira</small>d20</button></div><div class="trk"><div class="nm">Successi</div>'+pips('ds0','',3,S.ds[0],{sq:1,lab:'Successo'})+'</div><div class="trk"><div class="nm">Fallimenti</div>'+pips('ds1','',3,S.ds[1],{sq:1,lab:'Fallimento'})+'</div>',{cls:top?'urgent':'',x:S.stable?'<span class="cnt ok">Stabile</span>':S.ds[1]>=3?'<span class="cnt">Morte</span>':''});
}
function logCard(){return card('Ultimi tiri',S.log.length?'<div class="log">'+S.log.slice(0,10).map(e=>'<div><b>'+esc(e.v)+'</b><span>'+esc(e.l)+'<small>'+esc(e.d)+'</small></span><i>'+ago(e.t)+'</i></div>').join('')+'</div>':'<p class="note">Ancora nessun tiro.</p>',{id:'logc'})}
const lk=x=>(spell(x)||feat(x))?'<button class="lk" data-a="goto" data-v="'+esc(x)+'">'+x+'</button>':x;
function rScontro(){
 const down=S.hp<=0;let h='';
 if(down)h+=deathCard(1);
 const pct=Math.max(0,Math.min(100,100*S.hp/D.hpMax)),tp=S.thp?Math.min(100,100*S.thp/D.hpMax):0;
 h+=card('Punti ferita','<div class="hpbig"><b>'+S.hp+'</b><span>/ '+D.hpMax+'</span>'+(S.thp?'<em>+'+S.thp+' temporanei</em>':'')+'</div><div class="bar"><i style="width:'+pct+'%"></i>'+(tp?'<u style="width:'+tp+'%"></u>':'')+'</div><div class="hpctl"><button class="btn dmg" data-a="hp" data-v="dmg">Danno</button><input id="hp-n" type="number" inputmode="numeric" min="0" value="'+hpN+'" aria-label="Quantità"><button class="btn heal" data-a="hp" data-v="heal">Cura</button><button class="btn acc" data-a="hp" data-v="thp">Temp</button></div>');
 const ids=C.fxShow(D.L).filter(id=>FX[id]);
 const chips=ids.map(id=>{const f=S.fx[id];const r=f&&S.round&&f.r!=null&&f.r<=100?'<i>'+f.r+'</i>':'';return '<button class="chip'+(f?' on':'')+(f&&f.own&&f.conc?' own':'')+'" data-a="fx" data-v="'+id+'">'+FX[id].n+r+'</button>'}).join('');
 const concL=S.conc?'<div class="conc"><span>Concentrazione<b>'+S.conc+(S.round&&S.concR!=null&&S.concR<=100?' · '+S.concR+' round':'')+'</b></span><button class="btn sm" data-a="conc" data-v="">Interrompi</button></div>':'';
 const ctl=S.round&&S.table?'<p class="note" style="margin-top:0">I round li segna il master: gli effetti scalano da soli all’inizio di ogni tuo turno.</p>':S.round?'<div class="duo"><button class="btn acc" data-a="round" data-v="next">Nuovo turno</button><button class="btn" data-a="round" data-v="end">Fine scontro</button></div>':'<button class="btn acc wide" data-a="round" data-v="start">Inizia lo scontro · iniziativa '+sg(D.m.des)+'</button>';
 h+=card(S.round?'Round '+S.round:'Scontro',ctl+concL+'<div class="chips">'+chips+'</div>',{cls:'turn'});
 if(C.calc)h+=calcCard();
 h+=card('Attacchi',D.atk.map(atkRow).join(''));
 h+=card('Risorse',D.res.map(resRow).join('')+(()=>{const left=D.L-Math.min(S.hd,D.L);return '<div class="trk"><div class="nm">Dadi Vita<small>d'+C.hd+' '+sg(D.m.cos)+'</small></div><button class="die" data-a="hd"'+(left?'':' disabled')+'><small>spendi</small>d'+C.hd+'</button>'+pips('hd','',D.L,left,{sq:1,lab:'Dado Vita'})+'</div>'})()+'<div class="trk"><div class="nm">Ispirazione</div>'+pips('insp','',1,S.insp?1:0,{sq:1,lab:'Ispirazione'})+'</div>');
 if(C.turn)h+=card('Nel turno','<div class="turnl">'+C.turn(D.L).map(x=>'<div><b>'+x[0]+'</b>'+x[1].map(lk).join(' · ')+'</div>').join('')+'</div>');
 const ac=CONDS.filter(c=>S.cond[c[0]]);const nC=ac.length+(S.exh?1:0);
 const lines=ac.map(c=>'<p><b>'+c[0]+'.</b> '+c[1]+(c[0]==='Spaventato'&&on('hero')?' Eroismo ti rende immune.':'')+'</p>').join('')+(S.exh?'<p><b>Indebolimento '+S.exh+'.</b> '+EXH.slice(1,S.exh+1).join(' ')+'</p>':'');
 h+=card('Condizioni','<div class="chips">'+CONDS.map(c=>'<button class="chip bad'+(S.cond[c[0]]?' on':'')+'" data-a="cond" data-v="'+c[0]+'">'+c[0]+'</button>').join('')+'</div><div class="trk exh"><div class="nm">Indebolimento</div><div class="pool"><button class="btn" data-a="exh" data-v="-1" aria-label="Meno">−</button><b>'+S.exh+'<span> / 6</span></b><button class="btn" data-a="exh" data-v="1" aria-label="Più">+</button></div></div>'+'<div class="trk exh"><div class="nm">Punti Stress</div><div class="pool"><button class="btn" data-a="stress" data-v="-1" aria-label="Meno stress"'+(S.stress?'':' disabled')+'>−</button><b>'+S.stress+'</b><button class="btn" data-a="stress" data-v="1" aria-label="Più stress">+</button></div></div>'+(lines?'<div class="cfx">'+lines+'</div>':''),{x:nC?'<span class="cnt">'+nC+'</span>':''});
 if(C.fear)h+=card('Paura','<div class="trk"><div class="nm">'+C.fear.n+'<small>'+C.fear.note+'</small></div><button class="btn'+(S.fear?' arm':'')+'" data-a="fear">'+(S.fear?C.fear.off:C.fear.on)+'</button></div>');
 if(!down)h+=deathCard(0);
 h+=logCard();
 h+='<div class="duo rest"><button class="btn'+(armed==='short'?' arm':'')+'" data-a="rest" data-v="short">'+(armed==='short'?'Conferma riposo breve':'Riposo breve')+'</button><button class="btn'+(armed==='long'?' arm':'')+'" data-a="rest" data-v="long">'+(armed==='long'?'Conferma riposo lungo':'Riposo lungo')+'</button></div>';
 $('#s-scontro').innerHTML=h;
}
function spellHtml(sp){
 const lv=sp.lv?sp.lv+'° livello':'Trucchetto';
 const tags=(sp.conc?'<span class="tg c">Conc.</span>':'')+(sp.rit?'<span class="tg c">Rituale</span>':'')+(sp.tag?'<span class="tg">'+sp.tag+'</span>':'');
 const b=[];
 if(sp.lv)b.push('<button class="btn acc sm" data-a="cast" data-v="'+esc(sp.n)+'">'+(sp.g?'Rituale':'Lancia')+'</button>');
 else if(sp.conc)b.push('<button class="btn sm" data-a="conc" data-v="'+esc(sp.n)+'">Concentrati</button>');
 const blv=baseLv(sp);
 (sp.rolls?sp.rolls(D,blv):[]).forEach((r,i)=>b.push('<button class="die in" data-a="sproll2" data-sp="'+esc(sp.n)+'" data-i="'+i+'"><small>'+(r.k==='atk'||r.k==='atkref'?'colpire':r.t)+'</small>'+(r.k==='atk'?sg(r.atk.hit):r.k==='atkref'?sg((D.atk.find(a=>a.n===r.ref)||{}).hit||0):ex(r.e))+'</button>'));
 return '<details'+(S.conc===sp.n?' class="active"':'')+'><summary><span class="nm">'+sp.n+'</span>'+tags+'</summary><div class="body"><div class="meta">'+lv+' · '+sp.time+' · '+sp.range+' · '+sp.dur+'</div><div class="meta comp">'+sp.comp+'</div><p>'+fn(sp.d,D)+'</p>'+(b.length?'<div class="rollrow">'+b.join('')+'</div>':'')+'</div></details>';
}
function rMagia(){
 let h='';
 h+=card(C.castTitle,'<div class="castline"><div class="vital"><b>'+D.dc+'</b><span>CD</span></div><button class="vital" data-a="spatk"><b>'+sg(D.sa)+'</b><span>Attacco</span></button><div class="vital"><b>'+C.cast.toUpperCase()+'</b><span>Caratt.</span></div></div><p class="note">'+C.castNote(D)+'</p>');
 h+=card('Slot e concentrazione',D.slots.map(sl=>'<div class="trk"><div class="nm">'+sl.n+'<small>'+(sl.rest==='short'?'tornano con un riposo breve':'tornano con un riposo lungo')+'</small></div>'+pips('slot',sl.id,sl.max,sl.max-usedSlot(sl),{lab:sl.n})+'</div>').join('')+'<div class="trk"><div class="nm">Concentrazione<small>'+(S.conc?'<b class="cc">'+S.conc+'</b>':'nessuna')+'</small></div>'+(S.conc?'<button class="btn sm" data-a="conc" data-v="">Interrompi</button>':'')+'</div>');
 const G={},NM={'0':'Trucchetti','1':'1° livello','2':'2° livello','3':'3° livello'};
 SPL().forEach(x=>{const g=x.g||String(x.lv);(G[g]=G[g]||[]).push(x)});
 Object.keys(G).sort((a,b)=>(isNaN(a)?9:+a)-(isNaN(b)?9:+b)).forEach(g=>{h+=card(NM[g]||g,G[g].map(spellHtml).join(''))});
 $('#s-magia').innerHTML=h;
}
function rDoti(){
 let h='';
 h+=card('Livello','<div class="seg">'+[3,4,5].map(l=>'<button class="btn'+(l===D.L?' on':'')+'" data-a="level" data-v="'+l+'">'+l+'</button>').join('')+'</div><div class="kv pair"><div><b>Competenza</b>'+sg(D.pb)+'</div><div><b>Dadi Vita</b>'+D.L+'d'+C.hd+'</div><div><b>PF massimi</b>'+D.base+'</div></div>');
 const f=C.features.filter(x=>(x.from||1)<=D.L&&(x.to||20)>=D.L);
 f.map(x=>x.cat).filter((c,i,a)=>a.indexOf(c)===i).forEach(c=>{h+=card(c,f.filter(x=>x.cat===c).map(x=>'<div class="feat"><h3>'+x.n+'</h3><div class="src">'+x.src+'</div>'+fn(x.d,D).split('\n').map(p=>'<p>'+p+'</p>').join('')+'</div>').join(''))});
 const nx=C.path.filter(p=>p.lv>D.L);
 if(nx.length)h+=card('Cammino',nx.map(p=>'<div class="feat"><h3>'+p.lv+'° livello</h3>'+p.d.split('\n').map(x=>'<p>'+x+'</p>').join('')+'</div>').join(''));
 h+='<button class="btn wide ghost'+(armed==='reset'?' arm':'')+'" data-a="reset">'+(armed==='reset'?'Conferma: azzera la scheda':'Azzera la scheda')+'</button>';
 $('#s-doti').innerHTML=h;
}
function rStoria(){
 let h=C.scene?'<button class="hero scene" data-a="view" data-v="2" aria-label="Immagine della storia"></button>':'';
 h+=card('Identità',(C.identTop||'')+'<div class="kv">'+C.ident.map(x=>'<div><b>'+x[0]+'</b>'+x[1]+'</div>').join('')+'</div>');
 C.story.forEach(b=>{h+=card(b.t,'<div class="prose">'+b.p.map(x=>'<p>'+x+'</p>').join('')+'</div>')});
 h+=card('Appunti','<textarea id="notes" aria-label="Appunti" rows="7">'+esc(S.notes||'')+'</textarea>');
 $('#s-storia').innerHTML=h;
}
const R={scheda:rScheda,scontro:rScontro,magia:rMagia,doti:rDoti,storia:rStoria};
Object.keys(R).forEach(k=>{const f=R[k];R[k]=function(){f();try{if(window.__ecoExtra)window.__ecoExtra(k,$('#s-'+k))}catch(e){}}});
function show(dir){$$('main section').forEach(x=>{const o=x.id==='s-'+S.tab;x.classList.remove('fr','fl','noanim');x.classList.toggle('on',o);if(o&&dir)x.classList.add(dir)});$$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.tab))}
function tab(t,dir){if(!R[t])return;S.tab=t;R[t]();show(dir);$('#main').scrollTop=0;slimOff();save();emit('tab',{t:t})}
function soft(){
 derive();head();
 const sec=$('#s-'+S.tab);
 if(sec){const m=$('#main'),y=m.scrollTop;const open=Array.prototype.map.call(sec.querySelectorAll('details[open] .nm'),x=>x.textContent);R[S.tab]();if(open.length)sec.querySelectorAll('details').forEach(d=>{const n=d.querySelector('.nm');if(n&&open.indexOf(n.textContent)>=0)d.open=true});m.scrollTop=y}
 save();
 try{sxSync()}catch(e){}
}

/* ================= eventi ================= */
function emit(e,d){try{if(T.on)T.on(e,d||{},API)}catch(x){}try{if(window.__ecoOn)window.__ecoOn(e,d||{})}catch(x){}}
const API={$:$,S:()=>S,D:()=>D,head:()=>head(),say:say,
 flash(bg){const f=$('#fxl');f.style.background=bg;f.classList.remove('go');void f.offsetWidth;f.classList.add('go')},
 buzz(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}},
 setFear(v){S.fear=!!v;soft();emit('fear',{on:S.fear})},
 sprite(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}};
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');
 if(t){if(t.disabled)return;const f=ACT[t.dataset.a];if(f){e.preventDefault();if(t.closest('#toast')){clearTimeout(tT);tT=setTimeout(hideToast,9000)}f(t.dataset.v,t)}return}
 if(e.target.closest('#toast')){hideToast();return}
 const v=e.target.closest('.veil');if(v)v.classList.toggle('show');
});
document.addEventListener('input',e=>{const t=e.target;
 if(t.id==='notes'){S.notes=t.value;save()}
 else if(t.dataset&&t.dataset.coin!=null){S.purse[+t.dataset.coin]=Math.max(0,parseInt(t.value,10)||0);save()}
 else if(t.id==='hp-n'){hpN=parseInt(t.value,10)||0}
 else if(t.id==='loh-n'){lohN=parseInt(t.value,10)||0}
});
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.matches&&t.matches('input[type=number]'))setTimeout(()=>{try{t.select()}catch(x){}},0)});
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.tagName==='DETAILS'&&d.open){const n=d.querySelector('.nm');if(n)emit('open',{name:n.textContent})}},true);
let slim=false;const hdr=$('#hd');
function slimOff(){if(slim){slim=false;hdr.classList.remove('slim')}}
$('#main').addEventListener('scroll',()=>{const y=$('#main').scrollTop;if(!slim&&y>90){slim=true;hdr.classList.add('slim')}else if(slim&&y<6)slimOff()},{passive:true});
/* passaggio tra le schede: la scheda segue il dito e si posa con una curva morbida; il tocco sulla barra fa lo stesso scorrimento */
const EASE='transform .3s cubic-bezier(.22,.8,.24,1)';let sliding=false;
function peek(t,off){const m=$('#main'),s=$('#s-'+t);R[t]();s.classList.add('peek');s.style.top=(m.scrollTop+parseFloat(getComputedStyle(m).paddingTop||0))+'px';s.style.transform='translateX('+off+'px)';return s}
function unpeek(s){s.classList.remove('peek');s.style.top='';s.style.transform='';s.style.transition=''}
function land(t,s,cur){unpeek(s);cur.style.transform='';cur.style.transition='';S.tab=t;show('noanim');$('#main').scrollTop=0;slimOff();save();emit('tab',{t:t});sliding=false;if(tabNext){const n=tabNext;tabNext=null;if(n!==S.tab)ACT.tab(n)}}
function slideTo(t,dir){if(sliding)return;sliding=true;const m=$('#main'),W=m.clientWidth,cur=$('#s-'+S.tab),s=peek(t,dir*W);
 $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===t));
 requestAnimationFrame(()=>{cur.style.transition=EASE+',opacity .26s ease';s.style.transition=EASE;cur.style.transform='translateX('+(-dir*W*.35)+'px)';cur.style.opacity='0';s.style.transform='translateX(0)';
  setTimeout(()=>{land(t,s,cur);cur.style.opacity=''},310)})}
(function(){const m=$('#main');let t0=0,x0=0,y0=0,mode=0,dir=0,nb=null,cur=null,W=0,dx=0,lx=0,lt=0,vx=0;
 m.style.touchAction='pan-y pinch-zoom';
 m.addEventListener('touchstart',e=>{mode=0;if(sliding||e.touches.length!==1){mode=-1;return}const t=e.touches[0];x0=lx=t.clientX;y0=t.clientY;lt=t0=e.timeStamp;vx=0;
  if(x0<24||x0>innerWidth-24||e.target.closest('input,textarea,.pips,.seg,.chips'))mode=-1},{passive:true});
 m.addEventListener('touchmove',e=>{if(mode<0||still)return;const t=e.touches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
  if(mode===0){if(Math.abs(ddy)>9&&Math.abs(ddy)>Math.abs(ddx)){mode=-1;return}if(Math.abs(ddx)<10||Math.abs(ddx)<Math.abs(ddy)*1.2)return;
   mode=1;W=m.clientWidth;cur=$('#s-'+S.tab);cur.style.transition='';dir=0;nb=null}
  const d=ddx<0?1:-1;if(d!==dir){if(nb){unpeek(nb.s);nb=null}dir=d;const i=TABS.indexOf(S.tab)+dir;if(i>=0&&i<TABS.length)nb={t:TABS[i],s:peek(TABS[i],dir*W)}}
  dx=nb?ddx:ddx*.25;cur.style.transform='translateX('+dx+'px)';if(nb)nb.s.style.transform='translateX('+(dx+dir*W)+'px)';
  const dt=e.timeStamp-lt;if(dt>0){vx=.7*vx+.3*((t.clientX-lx)/dt)}lx=t.clientX;lt=e.timeStamp},{passive:true});
 const end=e=>{if(mode===0&&e&&e.changedTouches&&e.changedTouches[0]){const t=e.changedTouches[0],ddx=t.clientX-x0,ddy=t.clientY-y0;
   if(e.timeStamp-t0<650&&Math.abs(ddx)>70&&Math.abs(ddx)>2.2*Math.abs(ddy)){const d=ddx<0?1:-1,i=TABS.indexOf(S.tab)+d;if(i>=0&&i<TABS.length){if(still)tab(TABS[i],'');else slideTo(TABS[i],d)}}}
  if(mode!==1){mode=0;return}mode=0;const go=nb&&(Math.abs(dx)>W*.25||(Math.abs(vx)>.45&&Math.sign(vx)===-dir));
  cur.style.transition=EASE;if(nb)nb.s.style.transition=EASE;
  if(go){sliding=true;const n=nb;cur.style.transform='translateX('+(-dir*W)+'px)';n.s.style.transform='translateX(0)';
   $$('nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===n.t));setTimeout(()=>land(n.t,n.s,cur),310)}
  else{cur.style.transform='translateX(0)';const n=nb;if(n)n.s.style.transform='translateX('+(dir*W)+'px)';setTimeout(()=>{cur.style.transition='';if(n)unpeek(n.s)},310)}
  nb=null};
 m.addEventListener('touchend',end,{passive:true});m.addEventListener('touchcancel',end,{passive:true});
})();

/*@stress*/
/* ================= avvio ================= */
if(C.noPortrait){const th=$('#thumb');th.innerHTML=C.crest||'';th.classList.add('ph')}
if(!C.cast){const mb=$('nav [data-v="magia"]');if(mb)mb.style.display='none';$('#nav').style.gridTemplateColumns='repeat(4,1fr)'}
const hs=(location.hash||'').slice(1);if(TABS.indexOf(hs)>=0)S.tab=hs;
derive();head();R[S.tab]();show();
try{if(T.init)T.init(API)}catch(x){}
if(T.draw){
 const cv=$('#amb'),ctx2=cv.getContext('2d');let w=0,h=0,lt=0,run=!document.hidden;
 const size=()=>{w=innerWidth;h=innerHeight;const d=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);ctx2.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size);
 document.addEventListener('visibilitychange',()=>{run=!document.hidden});
 const loop=t=>{if(run&&t-lt>=31){const dt=Math.min(80,lt?t-lt:33);lt=t;try{T.draw(ctx2,w,h,t,API,dt)}catch(x){}}if(!still)requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
}
/* ================= tavolo condiviso ================= */
function syncState(){const o=Object.assign({},S);delete o.tab;return o}
function syncApply(st){if(!st||typeof st!=='object')return;const t=S.tab;S=Object.assign(DEF(),st);S.tab=t;fix();U.length=0;derive();head();R[S.tab]();show();persist();try{sxSync()}catch(e){}}
function syncSum(){derive();const ini=S.log.find(e=>/^Iniziativa/.test(e.l));
 return {n:C.name,L:D.L,hp:S.hp,hpM:D.hpMax,thp:S.thp||0,ac:D.ac,pp:D.pp,dc:D.dc||0,spd:D.speed,cond:Object.keys(S.cond).filter(c=>S.cond[c]),exh:S.exh||0,conc:S.conc||'',st:S.stress||0,
  fear:!!(S.fear&&C.fear),fearN:C.fear?C.fear.n:'',insp:!!S.insp,ds:S.ds,stable:!!S.stable,round:S.round||0,fx:act().filter(f=>!(f.own&&f.conc)).map(f=>f.n),
  sl:D.slots.map(sl=>({n:sl.n,l:sl.max-usedSlot(sl),m:sl.max})),res:D.res.map(r=>({n:r.n,l:r.max-usedRes(r),m:r.max})),hd:D.L-Math.min(S.hd,D.L),
  last:S.log[0]||null,ini:ini?{v:ini.v,t:ini.t}:null}}
function specOf(o){let s=null;
 if(o.t==='save'&&ABN[o.ab]){const p=C.saves.indexOf(o.ab)>=0;s={k:'save',ab:o.ab,b:D.m[o.ab]+(p?D.pb:0),l:'Tiro salvezza su '+ABN[o.ab]}}
 else if(o.t==='skill'){const r=SK.find(x=>x[0]===o.sk);if(r){const p=C.skills.indexOf(o.sk)>=0;s={k:'check',ab:r[1],sk:o.sk,b:D.m[r[1]]+(p?D.pb:0),l:o.sk}}}
 else if(o.t==='check'&&ABN[o.ab])s={k:'check',ab:o.ab,b:D.m[o.ab],l:'Prova di '+ABN[o.ab]};
 else if(o.t==='init')s={k:'init',ab:'des',b:D.m.des,l:'Iniziativa'};
 return s}
function askRoll(o){derive();const s=specOf(o);if(s)test(s);return !!s}
// i dadi veri: il giocatore tira sul tavolo e tocca il numero uscito sul d20; il resto lo somma la scheda
function rollInfo(o){derive();const s=specOf(o);if(!s)return null;const c=ctx(s.k,s.ab,s.sk);if(c.fail)return {l:s.l,fail:c.fail};const md=pickMode(s.force,c);
 return {l:s.l,b:s.b,md:md,why:whyTxt(s.force,md,c),dice:c.dice.map(x=>x[1])}}
function askReal(o,nat){nat=Math.round(+nat);if(!(nat>=1&&nat<=20))return false;derive();const s=specOf(o);if(!s)return false;s.nat=nat;test(s);return true}
function syncStress(n){n=Math.max(0,Math.floor(+n||0));if(n===(S.stress||0))return;commit();S.stress=n;soft();say({rows:[{big:n,cls:n?'lo':'',l:'Punti Stress'}],ms:3200})}
window.__eco={id:C.id,S:()=>S,D:()=>D,ACT:ACT,rest:v=>restNow(v==='long'?'long':'short'),combat:tableCombat,tab:v=>ACT.tab(v),sx:{fire:k=>sxFire(k),tier:()=>sxTier()},state:syncState,apply:syncApply,sum:syncSum,setStress:syncStress,say:say,card:card,esc:esc,refresh:soft,ask:askRoll,info:rollInfo,real:askReal,lvup:L=>levelUp(+L),AB:AB,SK:SK,sg:sg};
})();
