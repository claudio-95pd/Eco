// la prova di uno scontro: si gioca qualche centinaio di volte con le schede vere del gruppo e i mostri scelti, e si conta come va a finire.
// È una stima: ognuno fa la cosa più semplice che sa fare, senza terreno, idee e colpi di fortuna raccontati bene.
// chi: i personaggi [{id,n,hp,hpM,ca,pv}] (pv è il profilo pubblicato dalla scheda) · cont: i mostri [{n,side:0|1,hp,ca,b}] (side 0 = alleati del gruppo)
import {avg,dpr,turno,misura,svB,mod} from './bestie.js?v=d7597d0cc9';
const R=Math.random,d=n=>1+Math.floor(R()*n),RX=/^(\d+)d(\d+)([+-]\d+)?$/,memo={};
const P=e=>memo[e]||(memo[e]=(m=>m?[+m[1],+m[2],+(m[3]||0)]:[0,1,parseInt(e,10)||0])(RX.exec(String(e).replace(/\s/g,''))));
const tira=(e,c,gwf)=>{const [n,f,k]=P(e);let t=k;for(let i=c?n*2:n;i--;){let x=d(f);if(gwf&&x<3)x=d(f);t+=x}return t>0?t:0};
const colp=(h,ca,ad)=>{let x=d(20);if(ad)x=Math.max(x,d(20));return x===20?2:x!==1&&x+h>=ca?1:0};
// chi non ha ancora aperto la scheda con questa versione: un personaggio medio del suo livello
export function medio(L,front){const pb=L>=5?3:2,m=L>=4?4:3;return {sv:{for:1,des:2,cos:3,int:0,sag:2,car:1},in:2,f:front?1:0,a:{h:pb+m,d:'1d10+'+(m+1),n:L>=5?2:1}}}
// gli incantesimi ad area che decidono uno scontro: caratteristica, dadi, bersagli
const MAG={'disintegrazione':['des','10d6+40',1],'cono di freddo':['cos','8d8',3],'palla di fuoco':['des','8d6',3],'fulmine':['des','8d6',2],'colpo infuocato':['des','8d6',3],'nube mortale':['cos','5d8',3],'inaridire':['cos','8d8',1],'tempesta di ghiaccio':['des','6d6',3],'piaga degli insetti':['cos','4d10',3],'tempesta di fuoco':['des','7d10',3],'guardiani spirituali':['sag','3d8',2],'frantumare':['cos','3d8',2],'onda tonante':['cos','2d8',2]};
// un mostro diventa una sequenza di colpi; chi ha solo i punti ferita prende quelli tipici di uno così robusto
function fiera(c){const b=c.b,o={n:c.n,s:c.side,hp:c.hp,ca:c.ca,ini:0,f:1,atk:[],big:null,sv:{}};
  const med=misura(b&&b.gs!=null?b.gs:gsDaPf(c.hp));o.ca=c.ca||med[2];o.hp=o.hp||med[1];
  ['for','des','cos','int','sag','car'].forEach(a=>{o.sv[a]=b?svB(b,a):1});o.ini=b?mod(b,'des'):1;
  if(b){turno(b).forEach(([i,n])=>{const a=b.az[i];for(let k=0;k<n;k++)o.atk.push({h:a.b||0,d:(a.d||[]).map(x=>x[0]),dd:(a.dd||[]).map(x=>x[0]),dc:a.dc,r:a.k===2})});
    const B=b.az.filter(a=>a.k==='s'&&a.dc&&a.d&&a.d.length).sort((x,y)=>avg(y.d[0][0])-avg(x.d[0][0]))[0];
    if(B)o.big={dc:B.dc,d:B.d.map(x=>x[0]),re:/ricarica (\d)/.test(B.u||'')?+RegExp.$1:0,n:/(\d)\/giorno/.test(B.u||'')?+RegExp.$1:B.u?1:99,t:/ogni creatura|tutt|cono|linea|raggio/i.test(B.t||'')?2:1}}
  const tr=b&&(b.tr||[]).find(x=>/^Incantesimi/.test(x[0])),cd=tr&&/CD (\d+)/.exec(tr[1]);
  if(cd&&!o.big){const k=Object.keys(MAG).find(x=>tr[1].includes(x));if(k)o.big={dc:[MAG[k][0],+cd[1],1],d:[MAG[k][1]],re:0,n:2,t:MAG[k][2]}}
  // chi vale per gli incantesimi (o non ha numeri) colpisce come un mostro del suo grado
  if(!o.atk.length||(tr&&dpr(b)<.6*med[4])){const n=Math.max(1,Math.round(med[5]));o.atk=[];for(let k=0;k<n;k++)o.atk.push({h:med[3],d:[String(Math.max(1,Math.round(med[4]/n)))],dd:[],r:1})}
  return o}
export function gsDaPf(pf){let g=.25;[[7,.125],[13,.25],[20,.5],[28,1],[45,2],[60,3],[85,4],[102,5],[115,6],[126,7],[140,8],[154,9]].forEach(x=>{if(pf>=x[0])g=x[1]});return g}
function eroe(p){const v=p.pv,o={id:p.id,n:p.n,s:0,pc:1,hp:p.hp,hpM:p.hpM,ca:p.ca,sv:v.sv||{},ini:v.in||0,f:v.f?1:0,v,adv:v.adv||0,ap:v.ap||0,sc:v.sc?v.sc[1]:0,cu:v.cu?v.cu[1]:0,sm:(v.sm||[]).slice(),bg:v.big?v.big.n:0,cast:0,aur:0,prey:null,df:0,ds:0};return o}
const vivi=l=>l.filter(x=>x.hp>0);
const salva=(c,ab,dc)=>d(20)+(c.sv[ab]||0)>=dc;
function scegli(c,L,r){if(!L.length)return null;if(c.last&&c.last.hp>0&&R()<(c.pc?.7:.45))return c.last;
  // i personaggi finiscono chi è già ferito; i mostri vanno più spesso su chi sta davanti
  let t;if(c.pc)t=R()<.6?L.slice().sort((a,b)=>a.hp-b.hp)[0]:L[Math.floor(R()*L.length)];else{const w=L.map(x=>x.f?(r?1.3:2.4):1);let k=R()*w.reduce((a,b)=>a+b,0),i=0;while(k>w[i]&&i<w.length-1)k-=w[i++];t=L[i]}
  c.last=t;return t}
function giro(c,A,N,r){// A: i suoi, N: gli altri, r: il round
  // nel primo round non sempre si arriva addosso a qualcuno
  c.lont=r===1&&R()<.3;
  if(c.pc)return giroPG(c,A,N);
  let L=vivi(N);if(!L.length)return;
  if(c.big&&c.big.n>0&&(!c.sp||(c.big.re&&d(6)>=c.big.re))){c.sp=1;if(!c.big.re){c.big={...c.big,n:c.big.n-1};c.sp=0}const g=c.big.d.reduce((t,e)=>t+tira(e),0);
    for(let i=0;i<c.big.t&&L.length;i++){const t=L.splice(Math.floor(R()*L.length),1)[0];t.hp-=salva(t,c.big.dc[0],c.big.dc[1])?(c.big.dc[2]?g>>1:0):g}return}
  c.atk.forEach(a=>{if(c.lont&&!a.r)return;L=vivi(N);const t=scegli(c,L,a.r);if(!t)return;const h=colp(a.h,t.ca);if(!h)return;let g=a.d.reduce((s,e)=>s+tira(e,h===2),0);
    if(a.dd.length&&a.dc){const x=a.dd.reduce((s,e)=>s+tira(e),0);g+=salva(t,a.dc[0],a.dc[1])?(a.dc[2]?x>>1:0):x}t.hp-=g})}
function giroPG(c,A,N){const v=c.v;let L=vivi(N);if(!L.length)return;let bonus=1,azioni=1;
  if(c.sc&&c.hp<c.hpM*.45){c.hp=Math.min(c.hpM,c.hp+tira(v.sc[0]));c.sc--;bonus=0}
  // chi cura rialza subito chi è a terra
  if(bonus&&c.cu){const g=A.find(x=>x.pc&&x.hp<=0&&!x.morto);if(g){g.hp=tira(v.cu[0]);g.df=g.ds=0;c.cu--;bonus=0}}
  if(c.ap&&!c.lont&&N.reduce((t,x)=>t+Math.max(0,x.hp),0)>25){azioni++;c.ap--}
  const att=(a,x)=>{if(c.lont&&c.f)return;L=vivi(N);const t=scegli(c,L);if(!t)return;
    if(a.dc){if(!salva(t,a.ab,a.dc))t.hp-=tira(t.hpM&&t.hp>=t.hpM&&a.d0?a.d0:a.d);return}
    const ad=c.prey&&c.prey===t&&R()<.75;let hb=a.h,xtra=0;
    if(a.gwm){const [n,f,k]=P(a.d),m=n*(f+1)/2+k,p=(h)=>{const q=Math.min(.95,Math.max(.05,(21+h-t.ca)/20));return ad?1-(1-q)*(1-q):q};if(p(a.h-5)*(m+10)>p(a.h)*m){hb-=5;xtra=10}}
    const h=colp(hb,t.ca,ad);if(!h)return;let g=tira(a.d,h===2,a.gwf)+xtra;if(v.x)g+=tira(v.x,h===2);if(v.o&&!c.once){g+=v.o;c.once=1}
    if(x&&c.sm.length&&(h===2||t.hp>g)){g+=tira(c.sm.shift(),h===2)}
    t.hp-=g;if(v.kb&&bonus&&(h===2||t.hp<=0)){bonus=0;att(a)}};
  c.once=0;
  if(bonus&&c.adv&&!(c.prey&&c.prey.hp>0)&&L.some(x=>x.hp>12)){c.prey=L.slice().sort((a,b)=>b.hp-a.hp)[0];c.last=c.prey;c.adv--;bonus=0}
  if(c.aur&&v.big)vivi(N).slice(0,v.big.t).forEach(t=>{const g=tira(v.big.d);t.hp-=salva(t,v.big.ab,v.big.dc)?g>>1:g});
  while(azioni-->0){
    if(c.bg&&v.big&&(L.length>1||L[0]&&L[0].hp>14)){c.bg--;if(v.big.r){c.aur=1;continue}for(let i=0;i<v.big.t;i++){L=vivi(N);const t=scegli(c,L);if(!t)break;const g=tira(v.big.d);t.hp-=salva(t,v.big.ab,v.big.dc)?(v.big.half?g>>1:0):g}continue}
    for(let i=0;i<v.a.n;i++)att(v.a,1)}
  if(bonus&&v.b&&vivi(N).length&&(c.cast||!v.b.cast||N.reduce((t,x)=>t+Math.max(0,x.hp),0)>20)){c.cast=1;att(v.b,1)}}
function una(chi,cont){const S=[chi.map(eroe).concat(cont.filter(c=>c.s===0).map(c=>({...c}))),cont.filter(c=>c.s===1).map(c=>({...c}))],O=S[0].concat(S[1]);O.forEach(c=>{c.k=d(20)+c.ini+R();if(!c.hpM)c.hpM=c.hp});O.sort((a,b)=>b.k-a.k);
  const giu=new Set();let r=1;S[0].forEach(c=>{if(c.pc&&c.hp<=0)giu.add(c.id)});
  for(;r<=25;r++){for(const c of O){if(c.pc&&c.hp<=0&&!c.morto){giu.add(c.id);const x=d(20);if(x===20){c.hp=1;c.df=c.ds=0}else if(x<10)c.df+=x===1?2:1;else c.ds++;if(c.df>=3)c.morto=1;continue}
      if(c.hp<=0||c.morto)continue;if(c.ds>=3)continue;giro(c,S[c.s],S[1-c.s],r);S[0].forEach(x=>{if(x.pc&&x.hp<=0)giu.add(x.id)})}
    if(!vivi(S[1]).length||!S[0].some(c=>c.pc&&c.hp>0))break}
  const win=!vivi(S[1]).length,pcs=S[0].filter(c=>c.pc);
  return {win,r:Math.min(r,25),giu,morti:pcs.filter(c=>c.morto).map(c=>c.id),pf:pcs.reduce((t,c)=>t+Math.max(0,c.hp),0)/Math.max(1,pcs.reduce((t,c)=>t+c.hpM,0))}}
export function prova(chi,cont,volte){const n=volte||400,F=cont.map(fiera);let win=0,rr=0,pf=0,any=0,mor=0;const giu={},T0=performance.now();let k=0;
  for(;k<n;k++){const x=una(chi,F);if(x.win)win++;rr+=x.r;pf+=x.pf;if(x.giu.size)any++;if(x.morti.length)mor++;x.giu.forEach(i=>{giu[i]=(giu[i]||0)+1});if(k>120&&performance.now()-T0>1500){k++;break}}
  const q=v=>Math.round(100*v/k);return {n:k,win:q(win),round:Math.round(rr/k*10)/10,pf:q(pf),giu:q(any),morti:q(mor),chi:Object.keys(giu).map(i=>[i,q(giu[i])]).sort((a,b)=>b[1]-a[1])}}
// a parole: conta chi vince, ma anche quanto costa
export const giudizio=x=>x.win>=98&&x.giu<10&&x.pf>=82?['Una passeggiata','f0']:x.win>=95&&x.giu<35&&x.pf>=60?['Alla loro portata','f1']:x.win>=88&&x.giu<75?['Duro','f2']:x.win>=50?['Molto rischioso','f3']:['Quasi una condanna','f4'];
