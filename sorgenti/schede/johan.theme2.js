C.stress={kind:'claws',glyphs:'ɐǝɹʇɯʞɥʌʍ',words:['ringhia','denti','catena','zanne','fiuto','abbaia'],whispers:['Ascolta. C’è un cane dietro quella porta.','Chiedi all’oste se tiene cani.','Non dare le spalle a chi tiene un cane al guinzaglio.','Annusa l’aria. Qualcuno ti segue da ore.','Tieni la mano sull’elsa. Sempre.','Quel latrato era troppo vicino.']};
C.crest='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M17 3 L28 7 V17 C28 24 23 29 17 31 C11 29 6 24 6 17 V7 Z"/><path d="M17 8 V27"/><path d="M17 8 L14.5 13 H19.5 Z" fill="currentColor"/><path d="M12 19 H22"/></svg>';
C.fear={n:'I cani',note:'Eroismo e Grido di Fedeltà la tengono a bada',on:'Un cane',off:'Respira'};
C.ident[1][1]='<span class="veil">Johanna Tetralana</span>';
C.theme={
 vows:['Fedeltà prima di tutto.','La parola è un patto.','Il Culto è la casa di tutti.','Proteggi chi crede.'],i:1,surge:0,rec:0,
 motto(){return '«'+this.vows[this.i]+'»'},
 init(A){const n=A.$('#h-name');let h;
  const show=()=>{n.textContent='Johanna Tetralana';n.classList.add('true');A.buzz(12)},hide=()=>{clearTimeout(h);if(n.classList.contains('true')){n.textContent=C.name;n.classList.remove('true')}};
  n.addEventListener('pointerdown',()=>{clearTimeout(h);h=setTimeout(show,600)});['pointerup','pointerleave','pointercancel'].forEach(e=>n.addEventListener(e,hide));
  n.addEventListener('contextmenu',e=>e.preventDefault())},
 recite(A){clearInterval(this.rec);this.i=0;A.head();let k=1;this.rec=setInterval(()=>{if(k>3){clearInterval(this.rec);return}this.i=k++;A.head()},1150)},
 on(e,d,A){
  if(e==='motto')this.i=(this.i+1)%this.vows.length;
  if(e==='smite'&&d.lv){this.surge=1;A.flash('radial-gradient(circle at 50% 60%,rgba(255,246,214,.95),rgba(227,199,122,.55) 45%,transparent 75%)');A.buzz([30,30,90])}
  if(e==='smite'&&!d.lv)this.surge=Math.max(this.surge,.6);
  if(e==='roll'&&d.crit){this.surge=Math.max(this.surge,.7);A.flash('linear-gradient(0deg,rgba(227,199,122,.7),transparent 70%)')}
  if(e==='res'&&d.act==='Nome del Traditore'){this.i=0;A.head();this.surge=1;A.flash('linear-gradient(0deg,rgba(255,246,214,.8),transparent 80%)');A.buzz(60)}
  if(e==='res'&&d.act==='Grido di Fedeltà'){this.recite(A);this.surge=1;A.flash('radial-gradient(circle at 50% 30%,rgba(255,246,214,.9),transparent 75%)');A.buzz([40,40,40,40,120])}
  if(e==='res'&&d.id==='loh')this.surge=Math.max(this.surge,.4);
  if(e==='cast')this.surge=Math.max(this.surge,.35);
  if(e==='fear'&&d.on)A.buzz([70,110,70,500,70,110,70]);
 },
 draw(ctx,w,h,t,A,dt){
  if(!this.m){this.m=Array.from({length:26},()=>({x:Math.random(),y:Math.random(),s:.2+Math.random()*.6,r:5+Math.random()*9,p:Math.random()*6.28}));
   this.sp=A.sprite(32,32,(c)=>{const g=c.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(250,238,196,1)');g.addColorStop(.25,'rgba(236,208,132,.55)');g.addColorStop(1,'rgba(227,199,122,0)');c.fillStyle=g;c.fillRect(0,0,32,32)});
   this.col=A.sprite(1,128,(c)=>{const g=c.createLinearGradient(0,128,0,0);g.addColorStop(0,'rgba(227,199,122,1)');g.addColorStop(1,'rgba(227,199,122,0)');c.fillStyle=g;c.fillRect(0,0,1,128)})}
  const dim=A.S().fear?.25:1,k=dt/16;this.surge*=Math.pow(.965,k);ctx.clearRect(0,0,w,h);
  ctx.globalAlpha=Math.min(1,(.08+this.surge*.3)*dim);ctx.drawImage(this.col,0,h*.3,w,h*.7);
  this.m.forEach(m=>{m.y-=m.s*(1+this.surge*9)*.0006*k;if(m.y<-.03){m.y=1.03;m.x=Math.random()}
   ctx.globalAlpha=Math.min(.9,(.24+.22*Math.sin(t/900+m.p))*(1+this.surge*2.5)*dim);ctx.drawImage(this.sp,m.x*w+Math.sin(t/1700+m.p)*8-m.r/2,m.y*h-m.r/2,m.r,m.r)});
  ctx.globalAlpha=1}
};
