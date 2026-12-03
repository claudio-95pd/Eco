C.stress={kind:'tunnel',glyphs:'stutter',words:['solo','respira','uscita','branco','vicino','troppo vicino'],whispers:['Non restare solo con nessuno.','Trova l’uscita. Tienila d’occhio.','Ti stanno lasciando indietro.','Siediti con le spalle al muro.','Chi ti sta più vicino? Perché?','Il branco ha già scelto chi lasciare indietro.']};
C.crest='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M11.5 4 C12 13.5 14.8 22.5 20.5 30.5 C22.6 22 23.2 12.5 22.4 4 Z"/><path d="M14.2 9.2 L19.6 8.6 M14.9 14.4 L20.6 13.9 M16.3 19.6 L20.9 19.2"/></svg>';
C.fear={n:'Attacco di panico',note:'quando resta solo con qualcuno o la situazione precipita',on:'Crisi',off:'Respira'};
C.identTop=(function(){
 let a=7;const R=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 let sc='';for(let i=0;i<70;i++){const x=40+R()*230,y=26+R()*108,l=8+R()*46,an=(R()-.5)*.7;sc+='<path d="M'+x.toFixed(1)+' '+y.toFixed(1)+' l'+(Math.cos(an)*l).toFixed(1)+' '+(Math.sin(an)*l).toFixed(1)+'" stroke="rgba(255,255,255,'+(.08+R()*.22).toFixed(2)+')" stroke-width="'+(.4+R()*.8).toFixed(2)+'"/>'}
 let wear='';for(let i=0;i<3;i++){const y=96+i*20;let x=78;while(x<262){const w=4+R()*13;wear+='<rect x="'+x.toFixed(1)+'" y="'+(y-8)+'" width="'+w.toFixed(1)+'" height="'+(5+R()*6).toFixed(1)+'" rx="2" fill="rgba(40,48,54,'+(.18+R()*.32).toFixed(2)+')"/>';x+=w+3+R()*9}}
 const L=(t,x,y,f)=>'<text x="'+x+'" y="'+(y+1)+'" fill="rgba(255,255,255,.35)">'+t+'</text><text x="'+x+'" y="'+y+'" fill="#3b444b"'+(f?' opacity="'+f+'"':'')+'>'+t+'</text>';
 return '<svg class="tag" viewBox="0 0 300 168" role="img" aria-label="La piastrina, quasi illeggibile"><defs><linearGradient id="tgm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c3ccd2"/><stop offset=".45" stop-color="#8b969e"/><stop offset=".7" stop-color="#aab4bb"/><stop offset="1" stop-color="#78838b"/></linearGradient></defs>'+
  '<path d="M30 10 H270 Q292 10 292 32 V136 Q292 158 270 158 H30 Q8 158 8 136 V32 Q8 10 30 10 Z" fill="url(#tgm)" stroke="#4d575e" stroke-width="2"/>'+
  '<path d="M30 15 H270 Q287 15 287 32 V136 Q287 153 270 153 H30 Q13 153 13 136 V32 Q13 15 30 15 Z" fill="none" stroke="rgba(255,255,255,.28)"/>'+
  '<circle cx="42" cy="84" r="11" fill="#0a0e12" stroke="#4d575e" stroke-width="2"/>'+
  '<g font-family="\'Courier New\',Courier,monospace" font-weight="700" font-size="21" letter-spacing="3">'+L('V·LTAN·A',78,58,'.85')+L('▒▒▒ ▒▒▒▒',78,96,'.35')+L('▒▒▒▒▒▒',78,116,'.25')+L('▒▒ ▒▒▒',78,136,'.2')+'</g>'+wear+sc+'</svg>';
})();
C.theme={
 v:['«Portala via, proteggi il nostro futuro.»','Un vagito.','Una mano tesa.','Una zanna di lupo.','Poi il buio.'],i:0,surge:0,eyes:0,ex:.5,ey:.4,fc:-1,
 motto(S){const t=S.fear?'Inspira. Espira.':this.v[this.i];return '<span class="'+(S.fear?'br':'dr')+'">'+Array.from(t).map((ch,k)=>'<i style="animation-delay:'+(k*32)+'ms">'+ch+'</i>').join('')+'</span>'},
 rng(seed){let a=seed;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},
 init(A){
  this.dpr=Math.min(2,window.devicePixelRatio||1);
  const mk=(id,z)=>{const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');c.style.cssText='position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:'+z;document.body.insertBefore(c,document.body.firstChild);return c};
  this.tc=mk('pines',0);this.fcv=mk('frost',58);this.gcv=mk('glint',58);this.cc=mk('claw',61);
  this.glint=A.sprite(24,24,(c)=>{const g=c.createRadialGradient(12,12,0,12,12,12);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(235,246,255,.75)');g.addColorStop(1,'rgba(235,246,255,0)');c.fillStyle=g;c.fillRect(0,0,24,24);
   c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1;c.beginPath();c.moveTo(12,1);c.lineTo(12,23);c.moveTo(1,12);c.lineTo(23,12);c.stroke()});
  this.flakes=[1.4,2.4,3.6].map(r=>A.sprite(Math.ceil(r*4),Math.ceil(r*4),(c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(240,248,255,1)');g.addColorStop(.35,'rgba(232,243,251,.8)');g.addColorStop(1,'rgba(232,243,251,0)');c.fillStyle=g;c.fillRect(0,0,w,h)}));
  this.size();addEventListener('resize',()=>this.size());
 },
 fit(c){const d=this.dpr;c.width=Math.round(this.w*d);c.height=Math.round(this.h*d);const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);return g},
 size(){
  const w=innerWidth,h=innerHeight;this.w=w;this.h=h;
  const g=this.fit(this.tc);
  const R=this.rng(11);
  const layer=(base,hmin,hmax,col,count,mist)=>{g.fillStyle=col;for(let i=0;i<count;i++){const x=R()*w*1.1-w*.05,ph=hmin+R()*(hmax-hmin),bw=ph*(.28+R()*.08),by=base+R()*h*.02;
    for(let k=0;k<4;k++){const ty=by-ph+k*ph*.22,tw=bw*(.45+k*.2);g.beginPath();g.moveTo(x,ty);g.lineTo(x-tw,ty+ph*.34);g.lineTo(x+tw,ty+ph*.34);g.closePath();g.fill()}
    g.fillRect(x-bw*.06,by-ph*.1,bw*.12,ph*.12)}
   g.fillRect(0,base+h*.01,w,h);
   if(mist){const m=g.createLinearGradient(0,base-h*.12,0,base+h*.04);m.addColorStop(0,'rgba(190,210,225,0)');m.addColorStop(1,'rgba(190,210,225,'+mist+')');g.fillStyle=m;g.fillRect(0,base-h*.12,w,h*.16)}};
  layer(h*.80,h*.10,h*.17,'rgba(30,40,49,.55)',Math.ceil(w/26),.05);
  layer(h*.87,h*.11,h*.2,'rgba(16,22,28,.85)',Math.ceil(w/34),.04);
  layer(h*.95,h*.14,h*.26,'#07090c',Math.ceil(w/48),0);
  this.fx=this.fit(this.fcv);this.gx=this.fit(this.gcv);this.fit(this.cc);
  this.grow();this.drawn=-1;
 },
 /* la brina sul vetro: felci di ghiaccio a 60°, che partono dai bordi e si infittiscono negli angoli */
 grow(){
  const w=this.w,h=this.h,Q=this.rng(23),segs=[],tips=[],H=Math.PI/3;
  const dep=(x,y)=>Math.max(0,Math.min(x,w-x,y*1.6,(h-y)*1.5));
  const fern=(x,y,an,len,lv,wd)=>{const n=Math.max(3,Math.round(len/6)),st=len/n;let px=x,py=y,a=an;
   for(let i=0;i<n;i++){a+=(Q()-.5)*.1;const nx=px+Math.cos(a)*st,ny=py+Math.sin(a)*st,t=i/n;
    segs.push([px,py,nx,ny,wd*(1-t*.55),(lv===2?.5:lv===1?.4:.3)*(1-t*.45),Math.max(dep(px,py),dep(nx,ny))]);
    if(lv>0&&i>0&&i<n-1&&Q()<(lv===2?.62:.38)){const bl=len*(1-t)*(.25+Q()*.25);
     if(bl>3){if(Q()<.9)fern(nx,ny,a+H+(Q()-.5)*.08,bl,lv-1,wd*.72);if(Q()<.9)fern(nx,ny,a-H+(Q()-.5)*.08,bl,lv-1,wd*.72)}}
    px=nx;py=ny}
   if(lv>0)tips.push([px,py,dep(px,py),Q()*6.283,.6+Q()*.9])};
  const per=2*(w+h),n=Math.round(per/15),m=Math.min(w,h);
  for(let i=0;i<n;i++){const s=Q()*per;let x,y,an;
   if(s<w){x=s;y=0;an=Math.PI/2}else if(s<w+h){x=w;y=s-w;an=Math.PI}else if(s<2*w+h){x=s-w-h;y=h;an=-Math.PI/2}else{x=0;y=s-2*w-h;an=0}
   const cd=Math.min(Math.hypot(x,y),Math.hypot(w-x,y),Math.hypot(x,h-y),Math.hypot(w-x,h-y)),cf=Math.max(0,1-cd/(m*.6));
   fern(x,y,an+(Q()-.5)*1.1,(14+Q()*30)*(1+cf*1.15),2,.8+cf*.4)}
  segs.sort((a,b)=>a[6]-b[6]);tips.sort((a,b)=>a[2]-b[2]);this.fseg=segs;this.ftip=tips;
  const rw=Math.ceil(w/4),rh=Math.ceil(h/4),R=document.createElement('canvas');R.width=rw;R.height=rh;const rg=R.getContext('2d'),im=rg.createImageData(rw,rh);
  for(let i=0;i<rw*rh;i++){const v=Q();im.data[i*4]=226;im.data[i*4+1]=238;im.data[i*4+2]=248;im.data[i*4+3]=v*v*200}
  rg.putImageData(im,0,0);this.rime=R;
  this.lay=document.createElement('canvas');this.lay.width=w;this.lay.height=h;
 },
 paint(reach){
  const w=this.w,h=this.h,g=this.fx;g.clearRect(0,0,w,h);
  const L=this.lay,l=L.getContext('2d');l.globalCompositeOperation='source-over';l.clearRect(0,0,w,h);l.imageSmoothingEnabled=true;l.drawImage(this.rime,0,0,w,h);
  l.globalCompositeOperation='destination-in';
  const M=document.createElement('canvas');M.width=w;M.height=h;const mg=M.getContext('2d');mg.globalCompositeOperation='lighter';
  const ed=(x0,y0,x1,y1,k)=>{const gr=mg.createLinearGradient(x0,y0,x1,y1);gr.addColorStop(0,'rgba(0,0,0,.95)');gr.addColorStop(.55,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');mg.fillStyle=gr;mg.fillRect(0,0,w,h)};
  ed(0,0,reach*1.05,0);ed(w,0,w-reach*1.05,0);ed(0,0,0,reach/1.6);ed(0,h,0,h-reach/1.5);
  l.drawImage(M,0,0);l.globalCompositeOperation='source-over';
  g.globalAlpha=.34;g.drawImage(L,0,0,w,h);g.globalAlpha=1;
  const top=8+Math.min(w,h)*.24,S=this.fseg,lv=10,halo=[],core=[];for(let i=0;i<lv;i++){halo.push(new Path2D());core.push(new Path2D())}
  const wh=[[],[]];
  for(let i=0;i<S.length;i++){const s=S[i];if(s[6]>reach)break;const a=s[5]*Math.min(1,(reach-s[6])/14)*Math.max(.22,1-s[6]/top),b=Math.min(lv-1,Math.round(a*lv*1.6));
   const p=core[b];p.moveTo(s[0],s[1]);p.lineTo(s[2],s[3]);if(s[4]>.75){const q=halo[b];q.moveTo(s[0],s[1]);q.lineTo(s[2],s[3])}}
  g.lineCap='round';
  for(let b=0;b<lv;b++){const a=(b+.5)/(lv*1.6);g.strokeStyle='rgba(180,214,242,'+(a*.22).toFixed(3)+')';g.lineWidth=2.4;g.stroke(halo[b]);
   g.strokeStyle='rgba(226,240,252,'+(a*.85).toFixed(3)+')';g.lineWidth=.7;g.stroke(core[b])}
  this.drawn=reach;
 },
 on(e,d,A){
  if(e==='motto')this.i=(this.i+1)%this.v.length;
  if(e==='res'&&d.id==='prey'){this.eyes=1;this.ex=.12+Math.random()*.72;this.ey=.2+Math.random()*.4;A.flash('radial-gradient(circle at 50% 40%,rgba(212,80,63,.35),transparent 70%)');A.buzz([60,30,120])}
  if(e==='res'&&d.id==='as'){this.surge=1;A.flash('linear-gradient(0deg,rgba(232,243,251,.6),transparent 75%)');A.buzz([30,30,30])}
  if(e==='res'&&d.id==='sw'){this.surge=Math.max(this.surge,.6);A.flash('radial-gradient(ellipse at 50% 100%,rgba(240,246,250,.55),transparent 65%)')}
  if(e==='roll'&&d.k==='atk'&&d.hit!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches){this.claw={t0:0,crit:!!d.crit,s:.85+Math.random()*.3,dx:(Math.random()-.5)*.12};A.buzz(d.crit?[20,20,90]:25)}
  if(e==='roll'&&d.crit){this.surge=1;A.flash('radial-gradient(circle at 50% 50%,rgba(212,80,63,.45),transparent 70%)')}
  if(e==='fx'&&d.id==='pack'&&d.on)this.eyes=Math.max(this.eyes,.7);
  if(e==='fear'&&d.on)A.buzz([80,120,80,600,80,120,80]);
 },
 draw(ctx,w,h,t,A,dt){
  if(!this.fl){this.fl=Array.from({length:70},()=>{const z=Math.random();return {x:Math.random(),y:Math.random(),z,s:.35+z*1.1,k:z<.55?0:z<.88?1:2,ph:Math.random()*6.28}});
   this.eye=A.sprite(26,26,c=>{const g=c.createRadialGradient(13,13,0,13,13,13);g.addColorStop(0,'rgba(255,150,120,1)');g.addColorStop(.28,'rgba(212,80,63,.7)');g.addColorStop(1,'rgba(212,80,63,0)');c.fillStyle=g;c.fillRect(0,0,26,26)})}
  const S=A.S(),D=A.D(),fear=S.fear,k=dt/16;this.surge*=Math.pow(.965,k);this.eyes*=Math.pow(.986,k);ctx.clearRect(0,0,w,h);
  const sp=(fear?3.4:1)+this.surge*2.5;
  this.fl.forEach(f=>{f.y+=f.s*.00042*sp*k;f.x+=Math.sin(t/(fear?380:2200)+f.ph)*.00022*k*(fear?3:1)*(.5+f.z);if(f.y>1.03){f.y=-.03;f.x=Math.random()}
   const im=this.flakes[f.k];ctx.globalAlpha=Math.min(.85,.18+.5*f.z+this.surge*.25);ctx.drawImage(im,f.x*w-im.width/2,f.y*h-im.height/2)});
  if(this.eyes>.02){const fl=.75+.25*Math.sin(t/90);ctx.globalAlpha=Math.min(1,this.eyes*1.4)*fl;const x=this.ex*w,y=this.ey*h;ctx.drawImage(this.eye,x-13,y-13);ctx.drawImage(this.eye,x+7,y-13)}
  ctx.globalAlpha=1;
  if(this.claw||this.cdirty){const g=this.cc.getContext('2d');g.clearRect(0,0,w,h);this.cdirty=false;
   const c=this.claw;if(c){if(!c.t0)c.t0=t;const el=t-c.t0,p=Math.min(1,el/230),al=el<480?1:Math.max(0,1-(el-480)/420);
    if(al<=0){this.claw=null;this.cdirty=true}else{
     const L=Math.min(w,h)*.62*c.s,cx=w*(.5+c.dx),cy=h*.4,W=(c.crit?9:6)*c.s;
     g.fillStyle=c.crit?'rgba(212,80,63,'+al+')':'rgba(238,246,252,'+al+')';g.shadowColor=c.crit?'rgba(212,80,63,.95)':'rgba(200,225,240,.9)';g.shadowBlur=c.crit?16:10;
     [-1,0,1].forEach((o,j)=>{const pj=Math.max(0,Math.min(1,p*1.3-j*.15));if(!pj)return;
      const q=[[-.32+o*.17,-.5],[-.1+o*.17,-.16],[.08+o*.17,.18],[.2+o*.17,.5]];
      const pt=u=>{const iu=1-u;return [iu*iu*iu*q[0][0]+3*iu*iu*u*q[1][0]+3*iu*u*u*q[2][0]+u*u*u*q[3][0],iu*iu*iu*q[0][1]+3*iu*iu*u*q[1][1]+3*iu*u*u*q[2][1]+u*u*u*q[3][1]]};
      const N=26,Lf=[],Rt=[];for(let k=0;k<=N;k++){const u=k/N*pj,a0=pt(u),a1=pt(Math.min(1,u+.01));let tx=a1[0]-a0[0],ty=a1[1]-a0[1];const m=Math.hypot(tx,ty)||1;tx/=m;ty/=m;
       const hw=W*Math.pow(Math.sin(Math.PI*u),.75)*(o?0.85:1);const X=cx+a0[0]*L,Y=cy+a0[1]*L;Lf.push([X-ty*hw,Y+tx*hw]);Rt.push([X+ty*hw,Y-tx*hw])}
      g.beginPath();Lf.forEach((v,k)=>k?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));for(let k=Rt.length-1;k>=0;k--)g.lineTo(Rt[k][0],Rt[k][1]);g.closePath();g.fill()});
     g.shadowBlur=0;this.cdirty=true}}}
  if(!this.fseg)return;
  const hpf=D.hpMax?Math.max(0,Math.min(1,S.hp/D.hpMax)):1;
  let target=.1+(1-hpf)*.55+(fear?.42:0)+(S.hp<=0?.3:0);target=Math.min(1,target);
  if(this.fc<0)this.fc=target;else this.fc+=(target-this.fc)*Math.min(1,.05*k);
  const reach=8+this.fc*Math.min(w,h)*.24;
  if(Math.abs(reach-this.drawn)>2.5)this.paint(reach);
  const gx=this.gx;gx.clearRect(0,0,w,h);const T=this.ftip,G=this.glint;
  for(let i=0;i<T.length;i++){const q=T[i];if(q[2]>this.drawn)break;const v=Math.sin(t/900*q[4]+q[3]);if(v<.965)continue;
   const a=(v-.965)/.035,z=6+a*8;gx.globalAlpha=a*.9;gx.drawImage(G,q[0]-z/2,q[1]-z/2,z,z)}
  gx.globalAlpha=1;
 }
};
