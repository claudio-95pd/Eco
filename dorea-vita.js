// Dorea che vive: davanti a ogni segnalino le cose giuste per quel posto (l'insegna, i tavoli della locanda, l'incudine del fabbro…),
// e in giro la gente, i carri, le barche, i gabbiani. Tutto si aggiunge sopra la città di dorea.js senza rifarla.
// Sono decorazioni inventate dall'app: non dicono niente che il segnalino non dica già.
import {Malla,FARE,F_ALTO,F_COSA,F_FIN,F_MURO} from './forme3d.js?v=8831624042';
import {W,H,alt,davanti,casaA,pezzi} from './dorea.js?v=8831624042';
const {PI,sin,cos,abs,min,max,floor,ceil,round,hypot,sqrt,atan2}=Math,TAU=PI*2,{DATI,dentro,lati,verso,allarga,centro,caso,poligono,panno,tutti,riva,sulPonte}=pezzi;
const F_TINTA=32,LE=[.62,.56,.52],LC=[1,.92,.82],FE=[.5,.5,.54],OR=[1.3,.95,.42],BI=[1.35,1.3,1.18];

/* ---------------------------------------------------------------- disegni in rilievo per le insegne */
// una sagoma piatta: P in ordine antiorario, a stella attorno al centro
function sagoma(m,P,z,cx,cy){const n=P.length;let x=0,y=0;if(cx==null){P.forEach(p=>{x+=p[0]/n;y+=p[1]/n})}else{x=cx;y=cy}for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];m.tri([x,y,z],[a[0],a[1],z],[b[0],b[1],z],[.5,.5],[a[0],a[1]],[b[0],b[1]]);m.tri([x,y,-z],[b[0],b[1],-z],[a[0],a[1],-z],[.5,.5],[b[0],b[1]],[a[0],a[1]])}}
const tondo=(m,x,y,rx,ry,z,n=12)=>sagoma(m,[...Array(n).keys()].map(i=>[x+cos(i/n*TAU)*rx,y+sin(i/n*TAU)*(ry||rx)]),z,x,y),ret=(m,x,y,w,h,z)=>sagoma(m,[[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z);
const riga=(m,L,r,z)=>{for(let i=1;i<L.length;i++)for(const s of z?[z,-z]:[0])m.asta([L[i-1][0],L[i-1][1],s],[L[i][0],L[i][1],s],r,r,4)},arco=(x,y,r,a,b,n=8)=>[...Array(n+1).keys()].map(i=>{const t=a+(b-a)*i/n;return [x+cos(t)*r,y+sin(t)*r]});
const Z=.05,co=(m,c,e)=>m.m('stoffa',c,e||.22);
const SIMB={
  locanda:m=>{co(m,[1.35,.8,.25]);ret(m,-.05,-.05,.36,.42,Z);riga(m,arco(.16,-.05,.12,-1.3,1.3,6),.03,Z);co(m,BI);for(const x of [-.19,-.05,.09])tondo(m,x,.19,.09,.08,Z+.012,8)},
  negozio:m=>{co(m,[1.2,.85,.45]);sagoma(m,[[-.26,-.25],[.26,-.25],[.3,0],[.12,.14],[.17,.3],[-.17,.3],[-.12,.14],[-.3,0]],Z);co(m,[.5,.25,.12]);riga(m,[[-.13,.14],[.13,.14]],.03,Z)},
  bottega:m=>{co(m,[1,.72,.42]);riga(m,[[-.22,-.27],[.12,.12]],.045,Z);co(m,[.85,.88,.95]);sagoma(m,[[.02,.22],[.24,.0],[.34,.1],[.12,.32]],Z)},
  fabbro:m=>{co(m,[.9,.93,1.02]);sagoma(m,[[-.34,.2],[-.16,.05],[-.08,-.1],[.1,-.1],[.18,.05],[.32,.08],[.32,.22]],Z,0,.1);ret(m,.02,-.18,.36,.14,Z)},
  legno:m=>{co(m,[1.2,.72,.35]);sagoma(m,[[.1,-.05],[.33,-.05],[.33,.2],[.1,.2]],Z);co(m,[.92,.95,1]);const P=[[.12,.17]];for(let i=0;i<=7;i++)P.push([.1-i*.07,.02-(i%2?.07:0)-i*.012]);P.push([-.4,.08]);sagoma(m,P,Z,-.08,.07)},
  cantiere:m=>{co(m,[1.15,.68,.34]);sagoma(m,[[-.34,-.1],[-.22,-.28],[.22,-.28],[.34,-.1]],Z);co(m,BI);sagoma(m,[[-.02,-.05],[-.02,.34],[-.28,-.05]],Z);sagoma(m,[[.04,-.05],[.26,-.05],[.04,.26]],Z)},
  molo:m=>{co(m,[.85,.9,1]);riga(m,[[0,-.28],[0,.2]],.035,Z);riga(m,arco(0,.27,.075,0,TAU,8),.026,Z);riga(m,[[-.14,.1],[.14,.1]],.03,Z);riga(m,arco(0,-.02,.27,-PI*.95,-PI*.05,8),.036,Z)},
  pesce:m=>{co(m,[.6,.86,1.15]);sagoma(m,[[-.12,-.0],[.04,-.15],[.24,-.1],[.34,0],[.24,.1],[.04,.15]],Z);sagoma(m,[[-.1,0],[-.34,-.15],[-.27,0],[-.34,.15]].reverse(),Z,-.24,0);co(m,[.05,.05,.08]);tondo(m,.22,.03,.025,.025,Z+.01,6)},
  stalla:m=>{co(m,[1,1.02,1.08]);riga(m,arco(0,.02,.22,-PI*.3,PI*1.3,10),.055,Z)},
  forno:m=>{co(m,[1.3,.78,.32]);tondo(m,0,0,.34,.17,Z,14);co(m,[1.4,1.15,.7]);for(const x of [-.17,0,.17])riga(m,[[x-.05,-.08],[x+.05,.09]],.022,Z+.01)},
  macello:m=>{co(m,[.92,.95,1.02]);sagoma(m,[[-.3,-.08],[.12,-.08],[.12,.22],[-.3,.22]],Z);co(m,[.7,.36,.2]);riga(m,[[.1,.16],[.34,.16]],.045,Z)},
  erbe:m=>{co(m,[.45,1.2,.5]);tondo(m,0,-.1,.21,.19,Z,12);co(m,[.8,.95,.9]);ret(m,0,.13,.1,.14,Z);co(m,[.9,.55,.28]);ret(m,0,.24,.13,.07,Z+.01)},
  magia:m=>{co(m,[.8,.55,1.6],.5);sagoma(m,[...Array(10).keys()].map(i=>{const r=i%2?.13:.33,a=PI/2+i/10*TAU;return [cos(a)*r,sin(a)*r]}),Z,0,0)},
  sarto:m=>{co(m,[.95,.98,1.05]);riga(m,[[-.12,-.05],[.16,.3]],.03,Z);riga(m,[[.12,-.05],[-.16,.3]],.03,Z);riga(m,arco(-.15,-.15,.09,0,TAU,8),.03,Z);riga(m,arco(.15,-.15,.09,0,TAU,8),.03,Z)},
  libri:m=>{co(m,[1.35,1.28,1.05]);sagoma(m,[[-.33,-.14],[0,-.2],[0,.16],[-.33,.22]],Z);sagoma(m,[[0,-.2],[.33,-.14],[.33,.22],[0,.16]],Z);co(m,[.6,.2,.16]);riga(m,[[0,-.2],[0,.17]],.026,Z)},
  soldi:m=>{co(m,OR);tondo(m,-.09,-.06,.19,.19,Z,14);co(m,[1.5,1.15,.55]);tondo(m,.12,.08,.19,.19,Z+.02,14);co(m,[.8,.5,.16]);tondo(m,.12,.08,.1,.1,Z+.03,10)},
  teatro:m=>{co(m,BI);sagoma(m,[[-.24,.24],[-.2,-.1],[0,-.28],[.2,-.1],[.24,.24]],Z,0,.04);co(m,[.08,.06,.1]);tondo(m,-.1,.08,.05,.03,Z+.012,7);tondo(m,.1,.08,.05,.03,Z+.012,7);riga(m,arco(0,-.03,.1,-PI*.9,-PI*.1,5),.018,Z+.01)},
  tempio:m=>{co(m,OR,.4);tondo(m,0,0,.17,.17,Z,14);for(let i=0;i<8;i++){const a=i/8*TAU;riga(m,[[cos(a)*.22,sin(a)*.22],[cos(a)*.34,sin(a)*.34]],.028,Z)}},
  cimitero:m=>{co(m,[.85,.88,.92]);sagoma(m,[[-.19,-.25],[.19,-.25],...arco(0,.08,.19,0,PI,7)],Z,0,0)},
  guardia:m=>{co(m,[.3,.42,.85]);sagoma(m,[[0,-.34],[.24,-.12],[.27,.25],[0,.32],[-.27,.25],[-.24,-.12]],Z);co(m,OR);ret(m,0,-.06,.2,.2,Z+.012);for(const x of [-.085,0,.085])ret(m,x,.075,.05,.07,Z+.012);co(m,[.12,.14,.24]);ret(m,0,-.11,.07,.1,Z+.02)},
  campi:m=>{co(m,[1.35,1.05,.4]);riga(m,[[0,-.3],[0,.25]],.022,Z);for(let i=0;i<4;i++)for(const s of [-1,1])tondo(m,s*.08,-.02+i*.1,.07,.045,Z,7);tondo(m,0,.33,.04,.07,Z,7)},
  servizi:m=>{co(m,OR);riga(m,arco(0,.17,.1,0,TAU,8),.036,Z);riga(m,[[0,.08],[0,-.28]],.036,Z);riga(m,[[0,-.25],[.12,-.25]],.034,Z);riga(m,[[0,-.14],[.1,-.14]],.034,Z)}};
SIMB.porta=SIMB.guardia;

/* ---------------------------------------------------------------- dove si mette la roba */
// dove c'è già un muro: una pianta a punti, fatta una volta sola
let PIENO=null;const QP=8;function pieno(){if(PIENO)return PIENO;const w=W*QP,h=H*QP,B=new Uint8Array(w*h),riempi=(P)=>{const x0=max(0,floor(min(...P.map(p=>p[0]))*QP)),x1=min(w-1,ceil(max(...P.map(p=>p[0]))*QP)),y0=max(0,floor(min(...P.map(p=>p[1]))*QP)),y1=min(h-1,ceil(max(...P.map(p=>p[1]))*QP));for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++)if(!B[j*w+i]&&dentro(P,(i+.5)/QP,(j+.5)/QP))B[j*w+i]=1};
  tutti.forEach(t=>riempi(t.P));DATI.giardini.forEach(P=>riempi(allarga(verso(P),.12)));DATI.nave.forEach(riempi);riempi(poligono(...DATI.abside,3.95,14));DATI.case.forEach(c=>{if(c.k!=='c')riempi(poligono(c.x[0],c.x[1],c.r+.05,10))});DATI.bastioni.forEach(b=>{riempi(b.p);b.t.forEach(t=>riempi(poligono(...t,1.45,10)))});DATI.pozzi.forEach(p=>riempi(poligono(...p,.5,8)));riempi(poligono(...DATI.fonte,.75,8));riempi(poligono(...DATI.statua,1.5,10));riempi(poligono(...DATI.cascina.reduce((a,p)=>[a[0]+p[0]/4,a[1]+p[1]/4],[0,0]),2,8));return PIENO={B,w,h}}
const punto=(x,z)=>{const {B,w,h}=pieno(),i=floor(x*QP),j=floor(z*QP);return i<0||j<0||i>=w||j>=h?1:B[j*w+i]},occupato=(x,z,g)=>{if(punto(x,z))return true;if(g)for(let i=0;i<8;i++)if(punto(x+cos(i/8*TAU)*g,z+sin(i/8*TAU)*g))return true;return false};
// il muro giusto: quello più lungo e più in vista verso la strada, con spazio davanti
function muro(x,y){const K=casaA(x,y,1.1);if(!K||typeof K.c==='string'||K.c.k!=='c')return {K};let best=null,bs=-1e9;for(const P0 of K.P){const P=verso(P0);for(const E of lati(P)){if(E.l<.8)continue;const mz=[(E.a[0]+E.b[0])/2,(E.a[1]+E.b[1])/2],q=k=>[mz[0]+E.n[0]*k,mz[1]+E.n[1]*k];if(occupato(...q(.16))||occupato(...q(.55)))continue;let lar=0;for(const k of [1,1.5,2,2.7,3.4])if(!occupato(...q(k)))lar++;else break;const s=min(E.l,3)*.35+E.n[1]*.8+lar*.42-hypot(mz[0]-x,mz[1]-y)*.16-(riva(...q(.8))<.2?2:0);if(s>bs){bs=s;best={K,o:mz,r:atan2(E.n[0],E.n[1]),L:E.l,E}}}}return best||{K}}
function telaio(p){const q=muro(p.x,p.y);if(q.o)return q;const x=p.x,y=p.y,K=q.K;if(K&&K.c==='cattedrale'){const S=DATI.statua,a=atan2(S[0]-48.35,S[1]-30.6);return {K,o:[48.35+sin(a)*.75,30.6+cos(a)*.75],r:a,L:2.6,libero:1}}
  if(K&&K.c==='bastione'){let b=null,bd=1e9;DATI.vie.slice(0,2).forEach((v,i)=>{const e=v.p[v.p.length-1],u=v.p[v.p.length-2],d=hypot(e[0]-x,e[1]-y);if(d<bd){bd=d;b=[e,u]}});const [e,u]=b,a=atan2(u[0]-e[0],u[1]-e[1]);return {K,o:[e[0]+sin(a)*2.1,e[1]+cos(a)*2.1],r:a,L:2.6,libero:1,varco:1}}
  if(K||occupato(x,y)){// una torre, la cattedrale, i bastioni: si sta sulla strada davanti
    const f=davanti(x,y),a=atan2(f[0]-x,f[1]-y);return {K,o:[f[0]-sin(a)*.35,f[1]-cos(a)*.35],r:a,L:2.2,libero:1}}
  return {o:[x,y-.2],r:0,L:2.4,libero:1,aperto:1}}

/* ---------------------------------------------------------------- le cose di ogni posto */
// [cosa, lungo il muro, verso la strada, scala, giro]; u e v sono in unità, la porta è a zero
const ROBA={
  locanda:[['tavolata',.95,.62,.4,0],['botte',-1.05,.34,.62,.5],['barile',-.72,.62,.55,0],['tavolo',2.05,.66,.62,0],['sgabello',2.05,1.06,.62,0],['sgabello',1.7,.5,.62,0],['barile',-1.42,.7,.5,0]],
  negozio:[['casse',-1.05,.42,.5,.2],['sacchi',1.1,.4,.6,.4],['cesta',.55,.82,.75,0],['cesta',.92,.9,.7,1],['barile',-1.42,.8,.5,0]],
  bottega:[['bancone',.85,.5,.62,0],['casse',-1,.42,.5,.3],['sgabello',.85,.98,.6,0],['barile',-1.42,.62,.5,0]],
  fabbro:[['braciere',.75,.55,.95,0],['barile',1.35,.45,.55,0],['cassa',-1.05,.4,.5,.3]],
  legno:[['tronco',-1.1,.55,.42,.1],['tronco',-1.05,.85,.42,-.05],['ceppo',.5,.95,.7,0],['casse',1.6,.45,.45,.4]],
  cantiere:[['casse',-1.3,.45,.48,.2],['barile',-.85,.5,.52,0],['tronco',-1,1.05,.4,.1]],
  molo:[['casse',-.85,.45,.52,.3],['rete',.8,.5,.75,.4],['barile',-.4,.75,.52,0],['cesta',.45,.85,.72,0],['barile',1.2,.4,.5,0]],
  pesce:[['cesta',-.75,.6,.8,0],['cesta',-1.08,.85,.7,2],['rete',1.15,.55,.7,.4],['barile',1.55,.75,.5,0]],
  stalla:[['carro',1.15,.85,.6,.25]],
  forno:[['sacchi',1.15,.45,.65,.3],['cesta',.7,.85,.8,0],['cesta',1,1,.7,1]],
  macello:[['barile',-1.05,.45,.52,0],['tavolo',.6,.65,.62,0]],
  erbe:[['fiori',-.65,.38,.85,0],['fiori',-1.05,.5,.8,1],['cespuglio',-1.4,.45,.6,0],['funghi',1.55,.8,.9,0]],
  magia:[['cristallo',-.95,.55,.85,0],['cristallo',1.15,.6,1.05,2]],
  sarto:[['casse',-1.15,.42,.45,.3],['cesta',-.72,.6,.75,1]],
  libri:[['tavolo',.8,.6,.62,0],['casse',-1.1,.4,.46,.2],['sgabello',.8,1,.6,0]],
  soldi:[['forziere',.8,.45,.62,-.2],['lanterna',-.8,.4,.62,0]],
  teatro:[['panca',-.6,1.35,.55,0],['panca',.75,1.35,.55,0],['botte',1.7,.45,.5,.6]],
  cimitero:[['lapide',-1.1,.35,.85,.1],['lapide',-.55,.3,.8,-.1],['lapide',.05,.36,.85,.05],['lapide',.62,.3,.8,0],['lapide',-.82,.95,.8,0],['lapide',-.25,1,.85,.1],['lapide',.35,.96,.75,-.1],['lapide',.95,.92,.82,.1]],
  cripta:[['sarcofago',.9,.7,.5,.4],['lapide',-.9,.4,.8,.1],['macerie',-1.15,.85,.8,0]],
  tempio:[['fiori',-.62,.5,.8,0],['fiori',.62,.5,.8,2],['panca',1.5,.8,.5,-.3]],
  porta:[['cassa',-1.5,.55,.5,.3],['barile',1.5,.55,.52,0]],guardia:[['cassa',-1.45,.5,.5,.3],['barile',1.5,.5,.52,0]],
  piazza:[],ponte:[],campi:[['carro',1.3,.7,.6,.4]],
  bosco:[['ceppo',.7,.5,.85,0],['funghi',-.6,.55,1,0],['tronco',1.4,1.05,.42,.5]],
  acqua:[],covo:[['ossa',.55,.9,.95,0],['macerie',-.95,.7,.9,0]],
  casa:[['fiori',-.55,.32,.8,0],['fiori',.55,.32,.8,1],['panca',1.15,.45,.5,0],['cespuglio',-1.1,.35,.6,0]],
  quartiere:[['fiori',-.5,.35,.7,0]],servizi:[['panca',.95,.45,.52,0],['fiori',-.75,.35,.75,0]],
  cartello:[['fiori',.45,.4,.65,0]],missione:[],persona:[],fazione:[],pericolo:[['ossa',.5,.6,1.05,0],['ossa',-.45,.75,.8,1]],oggetto:[['forziere',0,.55,.8,0]]};
const LUCE={fabbro:[1,.5,.2,3.2],magia:[.62,.4,1,3],erbe:[.55,1,.5,2.2],cripta:[.4,.85,.7,2.2],cimitero:[.5,.65,1,2],covo:[1,.5,.25,2.4],pericolo:[1,.28,.18,2.6],missione:[1,.82,.42,2.8],oggetto:[1,.85,.5,2],tempio:[1,.88,.66,3],locanda:[1,.7,.36,3.6]};
// quanto sono grandi le cose accanto alle persone
const MISURA={casse:.68,cassa:.7,barile:.8,cesta:.68,sacchi:.75,tavolata:.86,tavolo:.7,sgabello:.7,botte:.82,bancone:.7,lanterna:.72,panca:.72,forziere:.8,carro:.84,lapide:.72,sarcofago:.9,ceppo:.8,braciere:.78};
const SENZA=new Set(['piazza','ponte','acqua','bosco','casa','quartiere','cartello','missione','persona','fazione','pericolo','oggetto','covo','cimitero','cripta','campi']);

// L: [{id,x,y,t:insegna,c:'#colore',fine}] nelle unità della città. Dà {malla,fiamme,camini,lumi,conta}
export function posti(L,O){O=O||{};const m=new Malla(1<<15),out={malla:m,fiamme:[],camini:[],lumi:[],conta:{},dove:{}},presi=[];let R=caso(5);
  m.fiamma=(x,y,z,k,t)=>{const K=m.k,X=x*K,Q=z*K;out.fiamme.push([m.o[0]+X*m.co+Q*m.si,m.o[1]+y*K,m.o[2]-X*m.si+Q*m.co,k*K,t,m.cx,m.cy])};m.acqua=()=>{};m.getto=()=>{};
  const terra=(x,z)=>sulPonte(x,z)?.02:alt(max(0,min(W,x)),max(0,min(H,z)));
  L.forEach((p,pi)=>{R=caso(17+round(p.x*13+p.y*7));const T=ROBA[p.t]?p.t:'cartello',F=telaio(p),n=[sin(F.r),cos(F.r)],d=[cos(F.r),-sin(F.r)],n0=m.n,mol=sulPonte(p.x,p.y),qui=(u,v)=>[F.o[0]+d[0]*u+n[0]*v,F.o[1]+d[1]*u+n[1]*v],mezzo=F.L/2,col=tinta(p.c);
    // c'è posto? niente case, niente acqua, niente roba di un altro segnalino
    const lib=(x,z,g)=>x>.6&&z>.6&&x<W-.6&&z<H-.6&&(mol?sulPonte(x,z):riva(x,z)>.35)&&!occupato(x,z,g*.45)&&!presi.some(q=>q[3]!==pi&&hypot(q[0]-x,q[1]-z)<q[2]+g*.6);
    const va=(u,v,r,s,g=.3)=>{for(const [a,b] of [[u,v],[-u,v],[u*.7,v+.35],[-u*.7,v+.5]]){const [x,z]=qui(a,b);if(!lib(x,z,g))continue;if(presi.some(q=>q[3]===pi&&hypot(q[0]-x,q[1]-z)<(q[2]+g)*.62))continue;presi.push([x,z,g,pi]);m.cx=floor(x);m.cy=floor(z);m.fl=F_COSA;m.a(x,terra(x,z),z,F.r+(r||0),s||1);return [x,z]}return null};
    const metti=(k,u,v,s,r)=>{const g={tavolata:.55,tronco:.55,carro:.5,casse:.24,barca:.8,bancarella:.62,panca:.36,sarcofago:.42}[k]||.16,q=va(u,v,r,s*(MISURA[k]||1),g);if(q){FARE[k](m,R,null);m.sw=0;m.em=0}m.a(0,0,0);return q};
    const luce=(u,v,c,r)=>{const [x,z]=qui(u,v);out.lumi.push({x,y:z,c,r,i:0})};
    const palo=(u,v,h,k)=>{const q=va(u,v,0,1,.14);if(!q)return null;m.m('legno',LE).asta([0,-.1,0],[0,h,0],.045,.036,6);m.m('metallo',OR).asta([0,h,0],[0,h+.09,0],.055,.01,6);return q};
    // uno stendardo al vento
    const bandiera=(u,v,h,c,w=.34,l=.62,c2)=>{if(!palo(u,v,h))return;m.fl=F_COSA|F_ALTO;m.m('legno',LE).asta([-w/2-.03,h-.12,.05],[w/2+.03,h-.12,.05],.02,.02,4);m.m('stoffa',c);telo(m,w,h-.13,l,.06,c2)};
    // l'insegna: attaccata al muro se c'è, altrimenti a un palo
    const cartellone=()=>{const S=SIMB[T];if(!S)return;const y=1.02;let u=-mezzo+.34,q=null;if(F.E&&!F.aperto){for(const a of [mezzo>1.2?-.62:-mezzo+.3,mezzo-.3]){const [x,z]=qui(a,.5);if(!occupato(x,z)){q=[...qui(a,.42)];u=a;break}}}
      if(q){m.cx=floor(q[0]);m.cy=floor(q[1]);m.fl=F_COSA|F_ALTO;const yb=terra(...qui(u,.1));m.a(q[0],yb,q[1],F.r);m.m('metallo',FE).asta([0,y+.42,-.44],[0,y+.42,.36],.022,.022,5);m.asta([0,y+.2,-.42],[0,y+.42,.05],.014,.014,4)}else{if(!palo(F.varco?-1.9:F.libero?-.75:-mezzo-.1,F.varco?1.2:.42,1.62))return;m.fl=F_COSA|F_ALTO;m.m('metallo',FE).asta([0,1.46,0],[0,1.46,.7],.022,.022,5);m.o=[m.o[0]+n[0]*.4,m.o[1],m.o[2]+n[1]*.4]}
      // la tavola guarda la strada di tre quarti: si legge da davanti e di lato
      const o=m.o,g=(((F.r+PI/2)%PI+PI)%PI-PI/2)*.55;m.a(o[0],o[1]+y,o[2],g,1);m.m('legno',[.36,.3,.27]);m.k=.84;tondo(m,0,0,.43,.43,.035,18);m.m('metallo',col.map(v=>v*1.25+.06),.18);riga(m,arco(0,0,.42,0,TAU,18),.034);m.m('metallo',FE);for(const s of [-1,1])m.asta([s*.2,.37,0],[s*.2,.52,0],.012,.012,4);S(m);m.a(0,0,0)};
    // una tenda a righe sul muro
    const tendone=(c,c2)=>{if(!F.E)return;const w=min(F.L*.86,2.1),k=7,y=terra(...qui(0,.1));const q=qui(0,0);m.cx=floor(q[0]);m.cy=floor(q[1]);m.fl=F_COSA|F_ALTO;m.a(q[0],y,q[1],F.r);for(let i=0;i<k;i++){const x0=-w/2+i*w/k,x1=x0+w/k;m.m('stoffa',i%2?c2||BI:c);m.q([x0,.58,.62],[x1,.58,.62],[x1,.84,.03],[x0,.84,.03],[0,0,.2,.6]);m.q([x1,.575,.62],[x0,.575,.62],[x0,.835,.03],[x1,.835,.03],[0,0,.2,.6],[.45,.45,.45,.45]);m.tri([x0,.58,.62],[(x0+x1)/2,.48,.63],[x1,.58,.62],[0,0],[.1,.1],[.2,0]);m.tri([x1,.58,.62],[(x0+x1)/2,.48,.63],[x0,.58,.62],[0,0],[.1,.1],[.2,0],[.6,.6,.6])}m.m('legno',LE);for(const x of [-w/2+.04,w/2-.04])m.asta([x,0,.6],[x,.6,.6],.022,.022,4);m.a(0,0,0)};
    // le lanterne ai lati della porta
    const lanterne=c=>{if(!F.E)return;for(const u of [-.26,.26]){const q=qui(u,.09);m.fl=F_COSA|F_FIN;m.cx=floor(q[0]);m.cy=floor(q[1]);m.a(q[0],terra(...qui(0,.1))+.36,q[1],F.r);m.m('stoffa',c||[1.8,1.25,.6],1).tornio([[.03,0],[.05,.02],[.045,.1],[.02,.13]],6);m.fl=F_COSA;m.m('metallo',FE).tornio([[.055,.12],[.02,.17],[0,.18]],6);m.a(0,0,0)}};
    // fili di bandierine o di lanternine fra due punti
    const filo=(a,b,h,k)=>{const n_=k==='luci'?7:max(6,round(hypot(a[0]-b[0],a[1]-b[1])/.42)),A=[a[0],terra(...a)+h,a[1]],B=[b[0],terra(...b)+h,b[1]],P=t=>[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t-sin(t*PI)*.24,A[2]+(B[2]-A[2])*t],an=atan2(B[0]-A[0],B[2]-A[2])-PI/2;m.a(0,0,0);m.fl=F_COSA|F_ALTO;m.cx=floor(a[0]);m.cy=floor(a[1]);m.m('stoffa',[.5,.42,.3]);for(let i=0;i<8;i++)m.asta(P(i/8),P((i+1)/8),.009,.009,3);if(k!=='corda')for(let i=1;i<n_;i++){const q=P(i/n_);m.a(q[0],q[1],q[2],an);if(k==='luci'){m.m('stoffa',[[1.8,1.2,.5],[1.8,.7,.4],[1.6,1.5,.8]][i%3],1).tornio([[.02,-.02],[.05,-.06],[.045,-.13],[.015,-.16]],6)}else{m.m('stoffa',[[1.1,.24,.2],[1.3,1,.35],[.3,.5,1],[.35,.85,.45]][i%4]);m.tri([-.12,0,0],[0,-.28,0],[.12,0,0],[0,0],[.1,.2],[.2,0]);m.tri([.12,0,0],[0,-.28,0],[-.12,0,0],[0,0],[.1,.2],[.2,0])}}m.a(0,0,0)};
    const oggetto=(u,v,r,s,g,f)=>{const q=va(u,v,r,s,g);if(q)f(q);m.sw=0;m.em=0;m.a(0,0,0);return q};

    if(!SENZA.has(T))cartellone();
    if(T==='locanda'){lanterne();const a=qui(-1.5,1.55),b=qui(1.7,1.55);if(lib(...a,.1)&&lib(...b,.1)){let A=palo(-1.5,1.55,1.05),B=A&&palo(1.7,1.55,1.05);m.a(0,0,0);if(A&&B)filo(A,B,1.02,'luci')}fumo(1)}
    else if(T==='negozio')tendone([.95,.26,.2]);else if(T==='forno'){tendone([1.2,.72,.3]);fumo(1)}else if(T==='pesce')tendone([.3,.52,.8]);else if(T==='macello')tendone([.72,.16,.16]);else if(T==='erbe')tendone([.34,.66,.36]);else if(T==='sarto')tendone([.62,.34,.75]);else if(T==='bottega')tendone([.75,.55,.35]);else if(T==='soldi'||T==='libri'||T==='servizi'||T==='casa')lanterne();
    function fumo(k){if(!F.K||!F.K.c||!F.K.c.p)return;const c=centro(verso(F.K.c.p[0]));out.camini.push([c[0],F.K.y1+.35,c[1]])}
    if(T==='fabbro'){oggetto(.12,.8,.2,1,.24,()=>{m.m('legno',LE).tornio([[.15,0],[.13,.2]],8,{g:1});m.m('metallo',[.42,.43,.48]).box(0,.2,0,.2,.07,.13);m.box(0,.27,0,.34,.09,.16);m.asta([.17,.32,0],[.32,.33,0],.045,.008,6);m.m('stoffa',[1.9,.62,.16],1).box(-.03,.362,0,.14,.02,.035)});luce(.7,.8,LUCE.fabbro.slice(0,3),LUCE.fabbro[3]);fumo(1)}
    if(T==='legno'){oggetto(1,.75,.15,1,.42,()=>{m.m('legno',LE);for(const x of [-.32,.32])for(const s of [-1,1])m.asta([x,0,s*.15],[x,.34,s*-.05],.022,.022,4);m.m('corteccia').asta([-.52,.35,0],[.52,.35,0],.08,.075,8);m.m('metallo',FE).box(.12,.3,0,.02,.22,.36)});oggetto(-.45,.42,0,1,.3,()=>{for(let i=0;i<7;i++){m.m('legno',LC.map(v=>v*(1.05+R()*.2))).box((R()-.5)*.04,i*.05,((i%3)-1)*.02,.86,.045,.24,{s:1,r:(R()-.5)*.1})}})}
    if(T==='cantiere'){oggetto(1.15,1.15,PI/2+.15,.82,.95,()=>{m.m('legno',LE);for(const z of [-.7,.1,.8]){m.box(0,0,z,.72,.06,.08);for(const s of [-1,1])m.asta([s*.34,0,z],[s*.2,.42,z],.03,.03,4)}const o=m.o;m.o=[o[0],o[1]+.42*.82,o[2]];FARE.barca(m,R,null);m.m('legno',LC);for(let i=0;i<5;i++){const z=-.85+i*.42;for(const s of [-1,1])m.asta([s*.3,.14,z],[s*.44,.56,z],.024,.02,4)}m.o=o});oggetto(-.4,.7,.1,1,.3,()=>{for(let i=0;i<5;i++)m.m('legno',LC).box(0,i*.05,0,.95,.045,.2,{s:1,r:(R()-.5)*.12})})}
    if(T==='molo'){oggetto(1.75,.55,.5,.72,.4,()=>{m.k*=.82;FARE.gru(m,R,null)});luce(0,.7,[1,.74,.42],2.6)}
    if(T==='pesce'){oggetto(.2,.62,0,1,.4,()=>{m.m('legno',LE);for(const x of [-.5,.5])m.asta([x,0,0],[x,.72,0],.026,.022,4);m.asta([-.55,.68,0],[.55,.68,0],.02,.02,4);for(let i=0;i<5;i++){const x=-.4+i*.2;m.m('stoffa',[[.75,.95,1.1],[1.05,.85,.7],[.65,.85,.95]][i%3]);const o=m.o;m.o=[o[0]+x*m.co,o[1]+.5,o[2]-x*m.si];sagoma(m,[[-.045,-.1],[.045,-.1],[.06,.02],[0,.14],[-.06,.02]],.02);sagoma(m,[[0,-.09],[-.06,-.2],[.06,-.2]],.02);m.o=o}})}
    if(T==='stalla'){for(const [u,v,s] of [[-.75,.45,1],[-1.15,.5,.95],[-.95,.85,.9]])oggetto(u,v,R(),s,.2,()=>{m.m('paglia',[.8,.74,.62]).box(0,0,0,.36,.22,.24,{s:3});m.m('stoffa',[.7,.5,.25]);for(const x of [-.09,.09])m.box(x,-.002,0,.02,.226,.248)});oggetto(.2,.75,PI/2+.3,1,.35,()=>cavallo(m,[.62,.4,.24]))}
    if(T==='forno')oggetto(-.85,.55,0,1,.4,()=>{m.m('mattoni',[1,.9,.82]).box(0,0,0,.62,.26,.5,{s:1});m.m('intonaco',[1.1,.95,.8]).tornio([[.31,.26],[.29,.42],[.18,.54],[.05,.58],[0,.58]],10);m.m('mattoni',[.3,.2,.16]).box(0,.27,.2,.22,.16,.14);m.m('corteccia',[1.9,.6,.15],1).box(0,.285,.262,.16,.1,.02);m.fiamma(0,.26,.3,.2,1)});
    if(T==='macello')oggetto(-.35,.6,0,1,.35,()=>{m.m('legno',LE);for(const x of [-.4,.4])m.asta([x,0,0],[x,.7,0],.026,.022,4);m.asta([-.45,.67,0],[.45,.67,0],.02,.02,4);for(let i=0;i<4;i++){m.m('stoffa',[1.15,.42,.32]).blob(-.3+i*.2,.45,0,.065,.12,.06,R,{liscio:1,a:.1});m.m('stoffa',BI).asta([-.3+i*.2,.55,0],[-.3+i*.2,.66,0],.014,.014,4)}});
    if(T==='erbe'){oggetto(.75,.62,0,1,.3,()=>{m.m('metallo',[.3,.31,.34]).tornio([[.1,.08],[.22,.14],[.26,.28],[.2,.4],[.23,.43],[.19,.43]],10);m.m('stoffa',[.5,1.7,.6],1).disco(0,.4,0,.19,10,1);m.m('corteccia',[1.6,.5,.14],.9);m.blob(0,.03,0,.16,.04,.16,R,{});out.camini.push([m.o[0],m.o[1]+.45,m.o[2]])});oggetto(1.3,.4,0,1,.3,()=>{m.m('legno',LE);for(const x of [-.32,.32])m.asta([x,0,0],[x,.72,0],.022,.02,4);m.asta([-.36,.7,0],[.36,.7,0],.018,.018,4);for(let i=0;i<5;i++)m.m('foglie',[[.7,1.2,.5],[1,.8,1.3],[1.3,1.1,.5]][i%3]).blob(-.28+i*.14,.55,0,.055,.13,.05,R,{liscio:1,a:.3})});luce(.7,.75,LUCE.erbe.slice(0,3),LUCE.erbe[3])}
    if(T==='magia'){lanterne([.9,.6,1.9]);const y=terra(...qui(0,.2)),q=qui(0,.3);m.fl=F_COSA;m.a(q[0],F.K?F.K.y1+1.15:y+1.6,q[1]);m.m('stoffa',[.75,.5,1.8],1);for(let k=0;k<2;k++){const r=.34+k*.12;for(let i=0;i<14;i++){const a=i/14*TAU,b=(i+.72)/14*TAU;m.asta([cos(a)*r,sin(a*2+k)*.05,sin(a)*r],[cos(b)*r,sin(b*2+k)*.05,sin(b)*r],.016,.016,3)}}m.a(0,0,0);luce(0,.7,LUCE.magia.slice(0,3),LUCE.magia[3])}
    if(T==='sarto'){const a=palo(.35,.95,.86);m.a(0,0,0);const b=a&&palo(1.75,.95,.86);m.a(0,0,0);if(a&&b){filo(a,b,.84,'corda');for(let i=0;i<4;i++){const t=(i+.6)/4.2,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;m.fl=F_COSA;m.a(x,terra(x,z),z,F.r);m.m('stoffa',[[1.1,.25,.3],[.3,.5,1.1],[1.3,1,.35],[.55,.9,.6]][i]);telo(m,.27,.78-sin(t*PI)*.16,.5,.05);m.a(0,0,0)}}}
    if(T==='libri')oggetto(-.45,.4,0,.52,.3,()=>FARE.scaffale(m,R,null));
    if(T==='teatro'){oggetto(0,.6,0,1,.75,()=>{m.m('legno',LC).box(0,0,0,1.7,.16,.7,{s:1});m.m('legno',LE);for(const x of [-.82,.82])m.asta([x,.1,-.28],[x,1.15,-.28],.03,.026,5);m.m('stoffa',[.85,.14,.16]);for(const s of [-1,1])for(let i=0;i<3;i++){const x=s*(.78-i*.12);m.q([x-.07,.16,-.26+i%2*.03],[x+.07,.16,-.26+(i+1)%2*.03],[x+.07,1.08,-.26],[x-.07,1.08,-.26],[0,0,.2,1])}m.box(0,1,-.27,1.7,.14,.03);m.m('metallo',OR).box(0,.98,-.25,1.72,.025,.02)});filo(qui(-1.1,1.5),qui(1.1,1.5),1.2,'luci')}
    if(T==='cimitero'||T==='cripta'){oggetto(T==='cripta'?0:-1.5,T==='cripta'?.55:.65,0,1,.35,()=>{if(T==='cripta'){m.m('cripta',[1.15,1.12,1.1]).box(-.34,0,0,.18,.62,.5);m.box(.34,0,0,.18,.62,.5);m.box(0,.62,0,.92,.14,.54);m.m('stoffa',[.25,.9,.7],.35).box(0,.02,-.12,.5,.58,.02);m.m('cripta',[.6,.6,.6]).box(0,0,.12,.5,.06,.4)}else{m.m('corteccia',[.75,.72,.72]);m.asta([0,0,0],[.04,.6,0],.06,.035,5);for(const [x,y,z] of [[.3,.95,.1],[-.28,.9,-.1],[.1,1.05,-.2],[-.1,.85,.25]])m.asta([.03,.5,0],[x,y,z],.03,.008,4)}});oggetto(1.25,.55,0,.95,.12,()=>(m.k*=.74,FARE.lanterna(m,R,null)));luce(.4,.7,LUCE[T].slice(0,3),LUCE[T][3])}
    if(T==='tempio'){const c=[1.35,1.28,1.1];bandiera(-1.15,.62,1.75,c,.4,.95,OR);m.a(0,0,0);bandiera(1.15,.62,1.75,c,.4,.95,OR);m.a(0,0,0);for(const u of [-.75,.75])oggetto(u,1,0,.72,.18,()=>{m.k*=.78;FARE.braciere(m,R,null)});luce(0,.9,LUCE.tempio.slice(0,3),LUCE.tempio[3])}
    if(T==='porta'||T==='guardia'){{const a=F.varco?1.25:1.05;bandiera(-a,.5,1.8,[.82,.16,.15],.38,.9,OR);m.a(0,0,0);bandiera(a,.5,1.8,[.82,.16,.15],.38,.9,OR)}m.a(0,0,0);oggetto(F.varco?1.85:.45,.45,0,1,.3,()=>{m.m('legno',LE).box(0,.0,0,.6,.06,.22);m.asta([-.3,0,0],[-.3,.42,0],.024,.024,4);m.asta([.3,0,0],[.3,.42,0],.024,.024,4);m.asta([-.32,.4,0],[.32,.4,0],.022,.022,4);for(let i=0;i<5;i++){const x=-.22+i*.11;m.m('legno',LC).asta([x,.05,.08],[x,.92,-.05],.011,.011,3);m.m('metallo',[.8,.82,.88]).asta([x,.9,-.05],[x,1.04,-.068],.022,.002,4)}});oggetto(F.varco?-1.8:-.5,.75,0,.85,.2,()=>{m.k*=.78;FARE.braciere(m,R,null)});luce(-.4,.8,[1,.62,.3],2.6)}
    if(T==='piazza'){const c=[p.x,p.y],P=[];const r0=hypot(p.x-DATI.statua[0],p.y-DATI.statua[1])<7?[DATI.statua[0],DATI.statua[1],5.9,4.6]:[p.x,p.y,1.9,1.7];for(let i=0;i<6;i++){const a=i/6*TAU+.52,x=r0[0]+cos(a)*r0[2],z=r0[1]+sin(a)*r0[3];if(occupato(x,z)||riva(x,z)<.5){P.push(null);continue}m.a(x,terra(x,z),z);m.fl=F_COSA|F_ALTO;m.cx=floor(x);m.cy=floor(z);m.m('legno',LE).asta([0,-.1,0],[0,1.5,0],.045,.034,6);m.m('metallo',OR).tornio([[.06,1.48],[.02,1.56],[0,1.62]],6);m.a(0,0,0);P.push([x,z])}for(let i=0;i<6;i++)if(P[i]&&P[(i+1)%6])filo(P[i],P[(i+1)%6],1.46,'bandierine');luce(0,0,[1,.78,.46],3)}
    if(T==='ponte')for(const u of [-.7,.7])oggetto(u,.4,0,1,.12,()=>(m.k*=.74,FARE.lanterna(m,R,null)));
    if(T==='campi'){for(const [u,v,s] of [[-.8,.4,1],[-1.3,.6,.85],[-.95,.95,.7]])oggetto(u,v,0,s,.26,()=>{m.m('paglia',[.8,.74,.62]).tornio([[.24,0],[.27,.12],[.2,.34],[.06,.5],[0,.52]],11,{s:2})});oggetto(.2,.6,0,1,.15,()=>{m.m('legno',LE).asta([0,0,0],[0,.7,0],.02,.02,4);m.asta([-.24,.5,0],[.24,.5,0],.018,.018,4);m.m('stoffa',[.7,.42,.3]).box(0,.3,0,.2,.26,.1);m.m('stoffa',[1.3,1.05,.55]).blob(0,.68,0,.08,.085,.08,R,{liscio:1,a:.05});m.tornio([[.17,.73],[.07,.75],[.05,.86],[0,.87]],8)})}
    if(T==='bosco'||T==='cartello'||T==='quartiere'||T==='casa'||T==='acqua'){if(T==='acqua'&&riva(p.x,p.y)<.2){m.fl=F_COSA;m.a(p.x,-.07,p.y,.7,.8);FARE.barca(m,R,null);m.m('legno',LE).asta([0,.1,1.1],[0,1,1.1],.03,.025,5);m.m('stoffa',[1.8,1.3,.6],1).tornio([[.05,.98],[.07,1.04],[.06,1.16],[.02,1.2]],6,{z:1.1});m.a(0,0,0);out.lumi.push({x:p.x,y:p.y,c:[1,.75,.42],r:2.6,i:0})}
      else{oggetto(F.E?-min(.75,mezzo):0,F.E?.5:.2,0,1,.14,()=>{m.fl=F_COSA|F_ALTO;m.m('legno',LE).asta([0,-.1,0],[0,1.02,0],.045,.036,6);m.m('legno',LC);for(const [y,r,s] of [[.78,.25,1],[.56,-.35,-1]]){const cr=cos(r)*s,sr=sin(r)*s,A=(x,h)=>[x*cr,y+h,x*sr*-1+.05];for(const f of [1,-1]){const Q=[A(-.08,0),A(.36,0),A(.46,.08),A(.36,.16),A(-.08,.16)];const c=A(.18,.08);for(let i=0;i<5;i++){const a=Q[i],b=Q[(i+1)%5];f>0?m.tri(c,a,b,[.5,.5],[0,0],[.2,0]):m.tri(c,b,a,[.5,.5],[.2,0],[0,0])}}}});oggetto(F.E?min(.75,mezzo):.6,F.E?.45:.3,0,.95,.12,()=>(m.k*=.74,FARE.lanterna(m,R,null)));luce(0,.5,[1,.74,.42],2.2)}}
    if(T==='covo'){oggetto(-.1,.25,0,1,.5,()=>{m.fl|=F_ALTO;m.m('roccia',[.92,.9,.88]);m.blob(-.36,.3,-.05,.26,.5,.3,R,{s:.7,a:.3});m.blob(.36,.28,-.05,.27,.46,.3,R,{s:.7,a:.3});m.blob(0,.66,-.08,.5,.24,.34,R,{s:.7,a:.3});m.m('stoffa',[.03,.025,.03]).box(0,0,-.06,.5,.56,.05)});oggetto(.7,.45,0,.8,.18,()=>{m.k*=.78;FARE.braciere(m,R,null)});luce(.5,.6,LUCE.covo.slice(0,3),LUCE.covo[3])}
    if(T==='missione'){const c=p.fine?[.5,.5,.5]:[1.05,.2,.16];if(palo(0,.55,2.7)){const o=m.o.slice();m.fl=F_COSA|F_ALTO;m.m('stoffa',c);telo(m,.78,2.6,.85,.05,p.fine?[.7,.7,.7]:OR,1);if(!p.fine){m.a(o[0],o[1]+.03,o[2]);m.m('stoffa',[1.7,1.2,.45],1);for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU;m.asta([cos(a)*.62,0,sin(a)*.62],[cos(b)*.62,0,sin(b)*.62],.02,.02,4)}}}m.a(0,0,0);if(!p.fine)luce(0,.55,LUCE.missione.slice(0,3),LUCE.missione[3])}
    if(T==='fazione'){for(const u of [-.45,.45]){bandiera(u,.45,1.7,col.map(v=>v*1.1),.38,.95,OR);m.a(0,0,0)}}
    if(T==='persona'){oggetto(0,.55,0,1.7,.2,()=>{m.m('lastre',[1.05,1,.95]).tornio([[.17,0],[.17,.03],[.14,.04],[0,.04]],12);const o=m.o;m.o=[o[0],o[1]+.06,o[2]];corpoUmano(m,col.map(v=>v*1.1),.3,{ferma:1,t:'cappa'});m.o=o});oggetto(.5,.5,0,.9,.12,()=>(m.k*=.74,FARE.lanterna(m,R,null)));luce(.2,.6,[1,.76,.46],2)}
    if(T==='pericolo'){for(const u of [-.75,.8])oggetto(u,.5,0,1,.14,()=>{m.m('legno',LE).asta([0,-.05,0],[0,.72,0],.035,.028,5);m.m('stoffa',BI).blob(0,.8,0,.09,.1,.1,R,{liscio:1,a:.05});m.m('stoffa',[.06,.04,.04]);m.blob(-.035,.8,.085,.022,.025,.02,R,{a:0});m.blob(.035,.8,.085,.022,.025,.02,R,{a:0});m.fiamma(0,.92,0,.26,0)});luce(0,.6,LUCE.pericolo.slice(0,3),LUCE.pericolo[3])}
    if(T==='oggetto')luce(0,.6,LUCE.oggetto.slice(0,3),LUCE.oggetto[3]);
    ROBA[T].forEach(([k,u,v,s,r])=>metti(k,u,v,s,r));
    if(T==='locanda')luce(.3,.9,LUCE.locanda.slice(0,3),LUCE.locanda[3]);else if(F.E&&!LUCE[T]&&T!=='molo'&&T!=='casa'&&T!=='cartello'&&T!=='quartiere')luce(0,.6,[1,.76,.44],2.4);
    out.dove[p.id]={o:qui(0,.7),K:F.K,r:F.r};out.conta[T]=(out.conta[T]||0)+m.n-n0});
  // le bandiere che ci sono sempre: in cima alle torri e ai bastioni
  m.a(0,0,0);for(const c of DATI.case)if(c.k==='t'){m.fl=F_COSA|F_ALTO;m.cx=floor(c.x[0]);m.cy=floor(c.x[1]);m.a(c.x[0],alt(...c.x)+3.7,c.x[1]);pennone(m,c.r*.92,0,1.15,[.95,.75,.3]);m.a(0,0,0)}
  DATI.bastioni.forEach(b=>b.t.forEach((t,i)=>{m.fl=F_COSA|F_ALTO;m.cx=floor(t[0]);m.cy=floor(t[1]);m.a(t[0],alt(...t)+2.45+(i?0:.3),t[1]);pennone(m,0,0,1.3,[.85,.18,.16]);m.a(0,0,0)}));
  return out}
const tinta=c=>{const q=/^#?([0-9a-f]{6})/i.exec(c||'');return q?[0,2,4].map(i=>(parseInt(q[1].slice(i,i+2),16)/255)**1.5*1.15):[1,.8,.45]};
// un telo che pende da y, largo w e lungo l: ondeggia in basso; a punta se c2 dà il bordo
function telo(m,w,y,l,z,c2,lato){const n=4,x0=lato?.04:-w/2;for(let i=0;i<n;i++)for(let j=0;j<2;j++){const ya=y-l*i/n,yb=y-l*(i+1)/n,xa=x0+w*j/2,xb=x0+w*(j+1)/2,za=z+sin(i*1.4)*.012,zb=z+sin((i+1)*1.4)*.012,U=[xa*2,-ya,xb*2,-yb];m.pa=0;const q=(P,d)=>{P.forEach(([a,b,c,k])=>{m.pa=lato?.1*(a-x0)/w:.07*k;m.v(a,b,c,0,0,d,a*2,b*2,1-.12*(j%2))});m.pa=0};const A=[xa,ya,za,i/n],B=[xb,ya,za,i/n],C=[xb,yb,zb,(i+1)/n],D=[xa,yb,zb,(i+1)/n];q([D,C,B,D,B,A],1);q([B,C,D,A,B,D],-1)}
  if(c2){const e=m.em;m.m('metallo',c2);for(const s of [z+.022,z-.022]){m.a_=0;const yb=y-l;m.pa=.07;m.tri([x0,yb+.07,s],[x0+w,yb+.07,s],[x0+w/2,yb-.14,s],[0,0],[.3,0],[.15,.2]);m.tri([x0+w,yb+.07,s],[x0,yb+.07,s],[x0+w/2,yb-.14,s],[.3,0],[0,0],[.15,.2]);m.pa=0}m.em=e}}
function pennone(m,x,z,h,c){m.m('legno',LE).asta([x,0,z],[x,h,z],.035,.025,5);m.m('metallo',OR).tornio([[.05,h-.02],[.02,h+.06],[0,h+.09]],6,{x,z});m.m('stoffa',c);const n=5,l=.72,q=(i)=>{const t=i/n;return [[x+.02+l*t,h-.04-.12*t,z],[x+.02+l*t,h-.4+.12*t,z],t]};for(let i=0;i<n;i++){const [a,b,t]=q(i),[d,e,u]=q(i+1);const v=(p,k,s)=>{m.pa=.16*k;m.v(p[0],p[1],p[2],0,0,s,p[0],p[1],1)};for(const [L,s] of [[[[b,t],[e,u],[d,u],[b,t],[d,u],[a,t]],1],[[[d,u],[e,u],[b,t],[a,t],[d,u],[b,t]],-1]])L.forEach(([p,k])=>v(p,k,s))}m.pa=0}

/* ---------------------------------------------------------------- la gente, i carri, le barche, i gabbiani */
// quanto si muove ogni punto quando cammina: niente all'anca, tutto al piede (si scrive dopo, vertice per vertice)
const muovi=(m,n0,f)=>{const q=new Float32Array(m.b);for(let i=n0;i<m.n;i++)m.i8[i*32+15]=max(-127,min(127,f(q[i*8],q[i*8+1],q[i*8+2])*127))};
const PELLI=[[1.2,.84,.62],[1.35,1,.8],[.82,.54,.38]],CAPELLI=[[.22,.15,.11],[.62,.3,.15],[.1,.08,.08]];
// una persona alta h. t: 'uomo', 'donna', 'cappa', 'guardia'; c: il colore del vestito, oppure lo dà l'istanza
function corpoUmano(m,c,h,o){o=o||{};const t=o.t||'uomo',k0=m.k,tin=c?0:F_TINTA,C=c||[1,1,1],q=t==='donna'?1:t==='cappa'?2:0,PE=PELLI[q],CA=o.capelli||CAPELLI[q],n00=m.n,y0=m.o[1];m.k=k0*h;const Y=y=>(y-y0)/(k0*h),pan=(P,n,am,k,o)=>panno(m,P,n,am,k,Object.assign({s:3},o)),parte=(f,g)=>{const n=m.n;f();if(!o.ferma)muovi(m,n,g)},ov=(x,y,z,rx,ry,rz,n)=>{const P=[];for(let i=0;i<=5;i++){const a=-PI/2+i/5*PI;P.push([cos(a)*rx+.001,y+sin(a)*ry])}m.tornio(P,n||8,{x,z,s:3})};m.fl=0;m.pa=0;
  // le gambe con gli stivali
  const lungo=t==='donna'||t==='cappa';for(const s of [-1,1])parte(()=>{if(!lungo){m.m('stoffa',o.calze||[.42,.34,.27]);m.asta([s*.06,.5,0],[s*.062,.26,.012],.062,.046,6,3);m.asta([s*.062,.26,.012],[s*.062,.09,0],.046,.036,6,3)}m.m('stoffa',[.24,.17,.13]);m.asta([s*.062,.19,0],[s*.062,.02,0],.048,.042,6,3);m.box(s*.062,0,.028,.074,.055,.135,{s:3,b:.7})},(x,y)=>s*.42*max(0,min(1,(.5-Y(y))/.5)));
  // il vestito
  m.fl=tin;m.m('stoffa',C);if(t==='donna'){pan([[.215,.045],[.2,.14],[.165,.32],[.118,.5],[.092,.575]],12,.13,6);m.m('stoffa',C.map(v=>v*.92));pan([[.095,.565],[.108,.66],[.122,.755],[.1,.82],[.05,.855]],10,.02,3,{z:.8});m.fl=0;m.m('stoffa',[1.32,1.26,1.12]);const g=(u,v)=>[u*(.085+.035*(1-v)),.16+v*.4,.108+.095*(1-v)];m.q(g(-1,0),g(1,0),g(1,1),g(-1,1),[0,0,.5,1]);m.m('stoffa',[.5,.32,.22]);m.tornio([[.1,.545],[.106,.565],[.1,.588]],10,{s:3})}
  else if(t==='cappa'){pan([[.2,.05],[.185,.2],[.165,.42],[.15,.6],[.152,.74],[.115,.82],[.055,.865]],12,.12,5,{z:.86});m.fl=0;m.m('stoffa',[.5,.42,.34]);m.asta([0,.8,.1],[0,.1,.17],.02,.03,4)}
  else{pan([[.142,.36],[.136,.45],[.112,.545],[.122,.66],[.14,.765],[.108,.825],[.055,.858]],12,.07,6,{z:.74});m.fl=0;m.m('stoffa',[.3,.2,.13]);panno(m,[[.119,.53],[.125,.548],[.119,.568]],10,0,1,{z:.76,s:3});m.m('metallo',OR).box(0,.532,.092,.036,.034,.014,{b:1});if(t==='guardia'){m.m('metallo',[.82,.85,.92]);panno(m,[[.128,.6],[.146,.7],[.15,.775],[.112,.834],[.062,.862]],12,0,1,{z:.76,s:3});for(const s of [-1,1])ov(s*.148,.785,0,.052,.045,.05,7)}}
  // le braccia: maniche, mani
  for(const s of [-1,1])parte(()=>{const su=t==='guardia'&&s>0,a=[s*.135,.79,0],b=su?[.19,.66,.02]:[s*.178,.645,-.005],d=su?[.17,.62,.13]:[s*.172,.51,.045];m.fl=tin;m.m('stoffa',C.map(v=>v*.86));m.asta(a,b,.047,.04,6,3);m.m('stoffa',C.map(v=>v*.8));m.asta(b,d,.041,.03,6,3);m.fl=0;m.m('stoffa',PE);ov(d[0],d[1]-.012,d[2]+.008,.028,.034,.028,6)},(x,y)=>t==='guardia'&&s>0?0:-s*.26*max(0,min(1,(.79-Y(y))/.3)));
  // il collo e la testa: occhi, capelli, copricapo
  m.fl=0;m.m('stoffa',PE.map(v=>v*.9));m.asta([0,.84,0],[0,.9,.004],.036,.034,6,3);m.m('stoffa',PE);ov(0,.945,.006,.074,.086,.074,9);m.asta([0,.938,.076],[0,.93,.092],.014,.01,4,3);m.m('stoffa',[.08,.06,.07]);for(const s of [-1,1])m.box(s*.028,.946,.073,.015,.02,.008,{b:1});
  m.m('stoffa',CA);if(t==='cappa'){m.fl=tin;m.m('stoffa',C.map(v=>v*.94));m.tornio([[.105,.845],[.118,.9],[.112,.97],[.078,1.04],[.02,1.075],[0,1.076]],9,{z:-.032,s:3});m.fl=0}
  else if(t==='donna'){ov(0,.965,-.016,.084,.082,.078,9);ov(0,.94,-.088,.044,.042,.04,7);m.fl=tin;m.m('stoffa',[1.25,1.2,1.1]);m.tornio([[.088,.99],[.08,1.03],[.045,1.058],[0,1.064]],9,{z:-.016,s:3});m.fl=0}
  else if(t==='guardia'){m.m('metallo',[.86,.89,.96]);m.tornio([[.088,.955],[.09,.985],[.074,1.035],[.03,1.07],[.008,1.1],[0,1.102]],10,{s:3});m.tornio([[.088,.95],[.12,.962],[.088,.975]],12,{s:3});m.box(0,.905,.088,.012,.075,.01,{b:1})}
  else{ov(0,.967,-.012,.083,.08,.078,9);m.m('stoffa',o.cappello||[.86,.68,.38]);m.tornio([[.145,.99],[.14,1],[.08,1.004],[.076,1.05],[.05,1.07],[0,1.072]],11,{z:-.006,s:3});m.m('stoffa',[.4,.2,.15]);m.tornio([[.083,1.003],[.082,1.022]],11,{z:-.006,s:3})}
  // proporzioni da miniatura: un po' più larghe e con la testa grande, si leggono anche da lontano
  const V=new Float32Array(m.b),ox=m.o[0],oz=m.o[2];for(let i=n00;i<m.n;i++){const j=i*8,y=Y(V[j+1]),k=y>.865?1.5:1.24;V[j]=ox+(V[j]-ox)*k;V[j+2]=oz+(V[j+2]-oz)*k;if(y>.865)V[j+1]=y0+(.865+(y-.865)*1.42)*k0*h}m.fl=0;m.k=k0;return n00}
// un cavallo da tiro, che guarda verso z
function cavallo(m,c){const n0=m.n,y0=m.o[1],k0=m.k;m.pa=0;const p=(x)=>m.m('stoffa',x),lo=(P,n)=>{for(let j=0;j<P.length-1;j++){const [z0,y0_,r0]=P[j],[z1,y1,r1]=P[j+1];m.asta([0,y0_,z0],[0,y1,z1],r0,r1,n||9,2)}};p(c);lo([[-.245,.33,.012],[-.225,.33,.06],[-.15,.335,.088],[0,.32,.086],[.12,.33,.09],[.19,.34,.07],[.215,.345,.012]],10);lo([[.13,.36,.076],[.2,.45,.056],[.255,.545,.046]]);lo([[.24,.565,.03],[.275,.56,.045],[.33,.525,.037],[.4,.475,.028],[.42,.465,.008]],8);for(const s of [-1,1])m.asta([s*.022,.59,.255],[s*.026,.635,.25],.013,.003,4);p(c.map(v=>v*.3));for(let i=0;i<6;i++){const t=i/5;m.blob(0,.4+t*.19,.125+t*.115,.017,.036,.03,()=>.5,{liscio:1,a:.2})}m.asta([0,.36,-.235],[0,.3,-.285],.022,.03,6,3);m.asta([0,.3,-.285],[0,.13,-.29],.03,.012,6,3);m.box(-.02,.54,.36,.006,.012,.012,{});
  const n1=m.n;for(const x of [-.05,.05])for(const z of [-.17,.14]){const n=m.n;p(c.map(v=>v*.94));m.asta([x,.3,z],[x,.16,z+(z<0?-.018:.004)],.036,.024,6,3);m.asta([x,.16,z+(z<0?-.018:.004)],[x,.05,z],.022,.018,6,3);p(c.map(v=>v*.35));m.asta([x,.055,z],[x,0,z+.006],.02,.028,6,3);const s=(x>0?1:-1)*(z>0?1:-1);muovi(m,n,(X,y)=>s*.42*max(0,min(1,(.3-(y-y0)/k0)/.3)))}
  // i finimenti
  p([.35,.2,.13]);lo([[.145,.34,.093],[.175,.35,.09]],10);return [n0,n1]}
const ombra=(m,r)=>{m.fl=0;m.m('fango',[.25,.22,.2]).disco(0,.004,0,r,9,1,.6)};
const mallaPersona=t=>{const m=new Malla(1<<12);corpoUmano(m,null,.325,{t});if(t==='cappa'){m.m('legno',LE).asta([.075,.0,.06],[.07,.34,.045],.007,.006,4)}ombra(m,.075);return m};
const mallaGuardia=()=>{const m=new Malla(1<<12);corpoUmano(m,null,.345,{t:'guardia'});m.m('legno',LE).asta([.06,.0,.048],[.06,.5,.048],.008,.008,5);m.m('metallo',[1,1.02,1.1]).asta([.06,.5,.048],[.06,.53,.048],.02,.024,4);m.asta([.06,.53,.048],[.06,.61,.048],.024,.002,4);ombra(m,.08);return m};
const mallaCarro=()=>{const m=new Malla(1<<12);m.a(0,0,-.55,PI/2,.52);m.o=[0,0,-.52];m.co=0;m.si=-1;FARE.carro(m,()=>.5,null);m.a(0,0,.3,0,1);cavallo(m,[.62,.4,.25]);m.a(0,0,0);m.a(0,.3,-.18);corpoUmano(m,[.5,.42,.32],.31,{ferma:1});m.a(0,0,0);return m};
const mallaVela=()=>{const m=new Malla(1<<12);m.a(0,.04,0,0,.8);FARE.barca(m,()=>.4,null);m.m('legno',LE).asta([0,-.05,.12],[0,1.75,.12],.035,.022,5);m.asta([0,.42,.12],[0,.5,-1.05],.022,.018,4);m.fl=F_TINTA;m.m('stoffa',[1.2,1.15,1.02]);const P=[];for(let i=0;i<=4;i++)for(let j=0;j<=4-i;j++){const u=j/4,v=i/4;P[i*5+j]=[.2*sin((u+v*.4)*PI*.85),.52+1.15*v,.1-1.1*u*(1)]}for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){const a=P[i*5+j],b=P[i*5+j+1],c=P[(i+1)*5+j];const T=(p,q,r)=>{m.tri(p,q,r,[p[2],p[1]],[q[2],q[1]],[r[2],r[1]]);m.tri(r,q,p,[r[2],r[1]],[q[2],q[1]],[p[2],p[1]])};T(a,b,c);if(j<3-i)T(b,P[(i+1)*5+j+1],c)}m.fl=0;m.a(0,.16,-.5,0,1);corpoUmano(m,[.35,.42,.6],.31,{ferma:1});m.a(0,0,0);return m};
const mallaGabbiano=()=>{const m=new Malla(1<<9);m.m('stoffa',[1.4,1.4,1.42]);m.asta([0,0,-.11],[0,.005,.1],.012,.026,5);m.asta([0,.005,.1],[0,.0,.15],.024,.004,5);const ala=(s)=>{const v=(x,y,z,k,c)=>{m.pa=k*.9;m.m('stoffa',c||[1.4,1.4,1.42]);m.v(x*s,y,z,0,1,0,x,z,1)};const Q=[[.01,0,.05,0],[.01,0,-.05,0],[.15,.02,-.035,.35],[.15,.02,.06,.35],[.31,.01,-.06,.9],[.3,.01,.0,.85]];for(const T of [[0,1,2],[0,2,3],[3,2,4],[3,4,5]]){for(const o of [T,[T[2],T[1],T[0]]])o.forEach(i=>v(...Q[i],i===4?[.35,.35,.4]:null))}m.pa=0};ala(1);ala(-1);return m};
const PANNI=[[.72,.22,.18],[.25,.38,.62],[.3,.5,.3],[.8,.6,.28],[.5,.32,.5],[.55,.42,.3],[.85,.8,.7],[.24,.24,.3],[.66,.42,.25],[.4,.55,.6]];
// quanta gente c'è in giro: di notte e con la pioggia poca
const FOLLA={giorno:1,tramonto:.75,notte:.2,buio:.12};
export function vita(C,O){O=O||{};const R=caso(303),q=O.poca?.55:1,fermo=!!O.ferma,G=DATI.giri.map(L=>{const S=[0];for(let i=1;i<L.length;i++)S.push(S[i-1]+hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]));// quanto ci si può scostare dal mezzo della strada senza finire contro un muro
    const m=L.map((p,i)=>{const a=L[max(0,i-1)],b=L[min(L.length-1,i+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;for(const k of [.34,.26,.18,.1])if([1,-1].every(s=>!occupato(p[0]+nx*k*s,p[1]+nz*k*s,.1)&&(sulPonte(p[0]+nx*k*s,p[1]+nz*k*s)||riva(p[0]+nx*k*s,p[1]+nz*k*s)>.15)))return k;return 0});
    return {L,S,m,l:S[S.length-1],y:L.map(p=>sulPonte(...p)?.02:alt(...p))}}).filter(g=>g.l>4);
  const NP=round(58*q),NG=round(12*q),PE=[],GU=[],CA=[],VE=[],GA=[];
  // chi cammina: ognuno ha la sua strada, il suo passo, un vestito
  for(let i=0;i<NP;i++){const g=G[floor(R()*G.length)];PE.push({g,v:.2+R()*.13,f:R()*400,lat:.1+R()*.2,c:PANNI[floor(R()*PANNI.length)].map(v=>v*(.85+R()*.4)),s:.9+R()*.25})}
  // chi sta fermo a parlare o a comprare, in piazza e ai pozzi
  const S=DATI.statua;for(let i=0;i<14*q;i++){const a=i*2.399,r=3+R()*3.4,x=S[0]+cos(a)*r*1.12,z=S[1]+sin(a)*r*.86;if(riva(x,z)<.5||casaA(x,z,.2))continue;for(let j=0;j<(R()<.7?2:1);j++){const b=R()*TAU;PE.push({x:x+(j?.17:0),z:z+(j?.05:0),a:j?-PI/2:PI/2+b*.1,f:R()*9,c:PANNI[floor(R()*PANNI.length)],s:.92+R()*.2,y:alt(x,z)})}}
  DATI.pozzi.forEach(p=>{if(R()<.8)PE.push({x:p[0]+.62,z:p[1]+.15,a:-PI/2,f:R()*9,c:PANNI[floor(R()*PANNI.length)],s:1,y:alt(p[0]+.62,p[1]+.15)})});
  // le guardie: ai bastioni ferme, le altre di ronda
  DATI.bastioni.forEach((b,i)=>{const v=DATI.vie[i].p,e=v[v.length-1],u=v[v.length-2],l=hypot(e[0]-u[0],e[1]-u[1]),d=[(e[0]-u[0])/l,(e[1]-u[1])/l];for(const s of [-1,1]){const x=e[0]-d[0]*1.7-d[1]*.62*s,z=e[1]-d[1]*1.7+d[0]*.62*s;GU.push({x,z,y:alt(x,z),a:atan2(-d[0],-d[1]),f:R()*9})}});
  for(let i=0;i<NG;i++)GU.push({g:G[i*3%G.length],v:.19,f:R()*300,lat:.12,ronda:1});
  const lunghe=G.filter(g=>g.l>19);for(let i=0;i<(O.poca?2:4);i++)CA.push({g:lunghe[i%lunghe.length],v:.24,f:i*61,lat:.16,largo:1});
  for(let i=0;i<(O.poca?3:5);i++)VE.push({cx:[14,20,9,24,9][i],cz:[50,58,42,64,62][i],rx:[7,9,5,8,5][i],rz:[5,5,6,4,4][i],v:.018+i*.003,f:i*1.7,c:[[1.1,1,.85],[1.1,.55,.42],[1,.92,.7],[.75,.85,1],[1.1,.8,.5]][i]});
  // le vele stanno al largo: se il giro tocca la riva si stringe
  VE.forEach(p=>{for(let k=0;k<8;k++){let ok=true;for(let a=0;a<16&&ok;a++){const x=p.cx+cos(a/16*TAU)*p.rx,z=p.cz+sin(a/16*TAU)*p.rz;ok=x>1.5&&z<H-1.5&&riva(x,z)<-1.8}if(ok)break;p.rx*=.84;p.rz*=.84;p.cx-=.35;p.cz+=.1}});
  for(let i=0;i<round(12*q);i++)GA.push({cx:22+R()*16,cz:38+R()*16,r:2.5+R()*6,h:3+R()*3.4,v:.22+R()*.16,f:R()*9,s:.9+R()*.4,g:R()<.5?1:-1});
  const st=n=>({d:new Float32Array(n*12),n:0}),B=[st(PE.length),st(PE.length),st(PE.length),st(GU.length),st(CA.length),st(VE.length),st(GA.length)],lumi=[];
  const P=[0,0,0,0,0];// x y z giro cammina
  // dove si trova uno che va e viene per la sua strada, con una sosta a ogni capo
  function passo(p,t){const g=p.g,so=2.4/p.v*.2,T=g.l/p.v,per=2*(T+so);let u=(t+p.f)%per,dir=1,s,muove=1;if(u<T)s=u*p.v;else if(u<T+so){s=g.l;muove=0;dir=1-2*min(1,(u-T)/so*1.6)}else if(u<2*T+so){s=g.l-(u-T-so)*p.v;dir=-1}else{s=0;muove=0;dir=-1+2*min(1,(u-2*T-so)/so*1.6)}
    let i=1;const S=g.S;let a=0,b=S.length-1;while(b-a>1){const c=(a+b)>>1;if(S[c]<=s)a=c;else b=c}i=b;const k=(s-S[i-1])/(S[i]-S[i-1]||1),A=g.L[i-1],Z=g.L[i],dx=Z[0]-A[0],dz=Z[1]-A[1],l=hypot(dx,dz)||1;
    // la direzione si ammorbidisce guardando il tratto dopo
    const N=g.L[min(g.L.length-1,i+1)],M=g.L[max(0,i-2)],w=k,ex=(1-w)*(Z[0]-M[0])+w*(N[0]-A[0]),ez=(1-w)*(Z[1]-M[1])+w*(N[1]-A[1]),m=hypot(ex,ez)||1;const la=min(p.lat,g.m[i-1]+(g.m[i]-g.m[i-1])*k)*dir;P[0]=A[0]+dx*k-ez/m*la;P[2]=A[1]+dz*k+ex/m*la;P[1]=g.y[i-1]+(g.y[i]-g.y[i-1])*k;P[3]=dir>=0?atan2(ex,ez)+(1-dir)*PI/2:atan2(-ex,-ez)-(1+dir)*PI/2;P[4]=muove}
  const scrivi=(o,x,y,z,a,c,s,f,am,mo,ro)=>{const d=o.d,i=o.n*12;d[i]=x;d[i+1]=y;d[i+2]=z;d[i+3]=a;d[i+4]=c[0];d[i+5]=c[1];d[i+6]=c[2];d[i+7]=s;d[i+8]=f;d[i+9]=am;d[i+10]=mo||0;d[i+11]=ro||0;o.n++},DIV=[.62,.2,.18],UNO=[1,1,1];
  PE.forEach((p,i)=>{p.t=[0,1,0,1,2,1,0][i%7];if(p.t<2&&i%9===4)p.s*=.68});
  return {tipi:[mallaPersona('uomo'),mallaPersona('donna'),mallaPersona('cappa'),mallaGuardia(),mallaCarro(),mallaVela(),mallaGabbiano()],lumi,gente:()=>[B[0].n+B[1].n+B[2].n].concat(B.slice(3).map(b=>b.n)),
    passo(t,dist){if(fermo)t=40;const notte=C.ora==='notte'||C.ora==='buio',brutto=C.meteo==='pioggia'||C.meteo==='neve',k=(FOLLA[C.ora]||1)*(brutto?.4:C.meteo==='nebbia'?.7:1);B.forEach(b=>{b.n=0});lumi.length=0;const lontano=O.poca&&dist>88;
      if(!lontano){const n=ceil(PE.length*k);for(let i=0;i<n;i++){const p=PE[i*7%PE.length===undefined?i:(i*7)%PE.length];if(!p)continue;if(p.g){passo(p,t);const f=(t+p.f)*p.v*26;scrivi(B[p.t],P[0],P[1]+(P[4]?abs(sin(f))*.012:0),P[2],P[3],p.c,p.s,f,P[4]?.11:0)}else scrivi(B[p.t],p.x,p.y,p.z,p.a+sin(t*.5+p.f)*.25,p.c,p.s,t*2+p.f,.012)}
        GU.forEach((p,i)=>{if(p.ronda&&!notte&&i%2)return;if(p.g){passo(p,t);const f=(t+p.f)*p.v*26;scrivi(B[3],P[0],P[1],P[2],P[3],DIV,1.06,f,P[4]?.11:0);if(notte&&lumi.length<14)lumi.push([P[0]+.12,P[1]+.42,P[2],.75,1,.62,.28,.55])}else scrivi(B[3],p.x,p.y,p.z,p.a+sin(t*.3+p.f)*.12,DIV,1.08,0,0)})}
      if(!notte&&!brutto||C.ora==='tramonto')CA.forEach(p=>{passo(p,t);const f=(t+p.f)*p.v*20;scrivi(B[4],P[0],P[1],P[2],P[3],UNO,1,f,P[4]?.13:0)});
      if(!brutto)VE.forEach((p,i)=>{const a=t*p.v+p.f,x=p.cx+cos(a)*p.rx,z=p.cz+sin(a)*p.rz,dx=-sin(a)*p.rx,dz=cos(a)*p.rz;scrivi(B[5],x,-.1+sin(t*.9+i)*.015,z,atan2(dx,dz),p.c,1,0,0,0,sin(t*.7+i*2)*.045);if(notte&&lumi.length<16)lumi.push([x,.55,z,.8,1,.72,.36,.5])});
      if(!notte&&!brutto)GA.forEach(p=>{const a=t*p.v*p.g+p.f,r=p.r*(1+.25*sin(t*.13+p.f)),x=p.cx+cos(a)*r,z=p.cz+sin(a)*r*.8,pl=sin(t*.35+p.f*2)>.25;scrivi(B[6],x,p.h+sin(t*.4+p.f)*.6,z,atan2(-sin(a)*p.g,cos(a)*p.g*.8),UNO,p.s,t*9+p.f*5,pl?.02:.24,1,-p.g*.35)});
      return B}}}
