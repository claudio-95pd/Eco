// i suoni del tavolo, tutti sintetizzati al momento con Web Audio: niente file da scaricare, niente costi.
// Effetti brevi (dadi, critici, turni, avvisi, pagine) e atmosfere che girano finché il master non le cambia.
// tavoli/{t}/stato/atmo {k,vol,fx,auto,at}: l'atmosfera scelta dal master; suona il tablet (o il computer del master).
let AC=null,OUT=null,FXB=null,ATB=null,NB=null;
export function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;
    // prima di un tocco il browser non lascia suonare: si aspetta, senza errori
    const ua=navigator.userActivation;if(ua&&!ua.hasBeenActive)return null;
    AC=new C();OUT=AC.createDynamicsCompressor();OUT.threshold.value=-14;OUT.ratio.value=4;OUT.connect(AC.destination);
    FXB=AC.createGain();FXB.gain.value=.8;FXB.connect(OUT);ATB=AC.createGain();ATB.gain.value=.6;ATB.connect(OUT)}
  if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
export const running=()=>!!AC&&AC.state==='running';
// il primo tocco sblocca l'audio, se il browser l'aveva tenuto fermo
export function unlockOnTouch(cb){const f=()=>{ac();setTimeout(()=>{if(cb)cb(running())},120)};addEventListener('pointerdown',f,{once:true,capture:true});addEventListener('keydown',f,{once:true,capture:true})}
export function volumes(fx,at){if(!AC)return;const t=AC.currentTime;if(fx!=null)FXB.gain.setTargetAtTime(Math.max(0,Math.min(1,fx)),t,.08);if(at!=null)ATB.gain.setTargetAtTime(Math.max(0,Math.min(1,at)),t,.3)}

const R=(a,b)=>a+Math.random()*(b-a);
function noise(){if(NB)return NB;const n=AC.sampleRate*2,b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);let br=0;
  for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NB=b}
function nsrc(loop){const s=AC.createBufferSource();s.buffer=noise();s.loop=!!loop;return s}
const flt=(type,f,q)=>{const x=AC.createBiquadFilter();x.type=type;x.frequency.value=f;if(q!=null)x.Q.value=q;return x};
const gn=v=>{const g=AC.createGain();g.gain.value=v==null?1:v;return g};
const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
// un colpo di rumore filtrato: dadi, scoppiettii, gocce, passi
function burst(out,t,{f=2000,q=1,type='bandpass',dur=.05,g=.3,a=.002}={}){const s=nsrc(),fl=flt(type,f,q),e=gn(0);chain(s,fl,e,out);
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+dur);s.start(t,R(0,1.5));s.stop(t+a+dur+.05)}
// una nota: campane, corni, corde pizzicate
function tone(out,t,{f=440,type='sine',dur=1,g=.2,a=.005,f2=null,lp=null,lp2=null,det=0}={}){const o=AC.createOscillator(),e=gn(0);o.type=type;o.frequency.setValueAtTime(f,t);o.detune.value=det;
  if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.8);let last=o;
  if(lp){const l=flt('lowpass',lp,.7);if(lp2)l.frequency.exponentialRampToValueAtTime(lp2,t+dur);o.connect(l);last=l}
  chain(last,e,out);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+a);e.gain.exponentialRampToValueAtTime(.0001,t+a+dur);o.start(t);o.stop(t+a+dur+.05)}
const bell=(out,t,f,g,d)=>{tone(out,t,{f,g,dur:d||1.6});tone(out,t,{f:f*2.76,g:g*.25,dur:(d||1.6)*.5});tone(out,t,{f:f*5.4,g:g*.08,dur:(d||1.6)*.25})};
const pluck=(out,t,f,g)=>{tone(out,t,{f,type:'sawtooth',g:g*.55,dur:1.3,lp:f*7,lp2:f*1.4,a:.003});tone(out,t,{f:f*2,type:'triangle',g:g*.25,dur:.6,a:.003})};
const drum=(out,t,g,f)=>{tone(out,t,{f:f||140,f2:(f||140)*.32,g,dur:.55,a:.002});burst(out,t,{f:900,type:'lowpass',dur:.08,g:g*.5})};
const N=n=>440*Math.pow(2,(n-69)/12);

/* ---------------------------------------------------------------- gli effetti */
const FX={
  dado(o,t){let k=t;const n=4+Math.floor(R(0,3));for(let i=0;i<n;i++){burst(o,k,{f:R(1800,3600),q:4,dur:.04,g:1.2*(1-i/(n+1))});burst(o,k,{f:R(260,420),q:2,dur:.05,g:.7*(1-i/(n+1))});k+=R(.05,.12)*(1-i*.08)}},
  critico(o,t){[0,4,7,12].forEach((s,i)=>bell(o,t+i*.07,N(74+s),.16,2));burst(o,t,{f:7000,type:'highpass',dur:1.2,g:.05,a:.2})},
  fallimento(o,t){tone(o,t,{f:110,f2:48,type:'triangle',g:.45,dur:.7});burst(o,t,{f:260,type:'lowpass',dur:.25,g:.4})},
  turno(o,t){tone(o,t,{f:N(62),type:'sawtooth',g:.16,dur:.28,lp:1100});tone(o,t+.2,{f:N(69),type:'sawtooth',g:.18,dur:.6,lp:1300,lp2:700});drum(o,t,.35,120)},
  avviso(o,t){tone(o,t,{f:N(81),g:.16,dur:.35});tone(o,t+.12,{f:N(88),g:.14,dur:.5})},
  messaggio(o,t){bell(o,t,N(84),.12,1.1);bell(o,t+.11,N(91),.09,1.2)},
  pagina(o,t){const s=nsrc(),fl=flt('bandpass',900,1.2),e=gn(0);chain(s,fl,e,o);fl.frequency.setValueAtTime(700,t);fl.frequency.exponentialRampToValueAtTime(3400,t+.22);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.4,t+.06);e.gain.exponentialRampToValueAtTime(.0001,t+.3);s.start(t,R(0,1));s.stop(t+.35)},
  scena(o,t){const s=nsrc(),fl=flt('lowpass',200,.8),e=gn(0);chain(s,fl,e,o);fl.frequency.setValueAtTime(180,t);fl.frequency.exponentialRampToValueAtTime(1400,t+.7);fl.frequency.exponentialRampToValueAtTime(160,t+1.6);
    e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.35,t+.6);e.gain.exponentialRampToValueAtTime(.0001,t+1.7);s.start(t,R(0,.5));s.stop(t+1.8);bell(o,t+.55,N(62),.1,2.4)},
  scoperta(o,t){[0,3,7,10,14].forEach((s,i)=>bell(o,t+i*.11,N(69+s),.12,1.8))},
  fanfara(o,t){[[62,0],[66,0],[69,0],[74,.42]].forEach(([n,d])=>tone(o,t+d,{f:N(n),type:'sawtooth',g:.09,dur:d?1.4:.36,lp:700,lp2:d?2600:1400,a:.02}));drum(o,t,.4,110);drum(o,t+.42,.5,90)},
  fuoco(o,t){for(let i=0;i<26;i++)burst(o,t+R(0,2.2),{f:R(1500,4500),q:1.5,dur:R(.004,.02),g:R(.08,.35)});burst(o,t,{f:500,type:'lowpass',dur:2.3,g:.12,a:.4})},
  pagare(o,t){[0,.07,.15].forEach(d=>tone(o,t+d,{f:R(2400,3400),g:.08,dur:.25}))}
};
export function sfx(k){if(!FX[k]||!ac()||!running())return;try{FX[k](FXB,AC.currentTime+.02)}catch(e){}}

/* ---------------------------------------------------------------- le atmosfere */
// ognuna monta i suoi rumori di fondo e programma gli eventi a caso (gocce, scoppiettii, note) poco prima che suonino
function loopRnd(st,fn,every){st.next=AC.currentTime+.2;
  if(st.until){while(st.next<st.until){fn(st.next);st.next+=every()}return}
  const tick=()=>{if(st.off)return;const t=AC.currentTime;while(st.next<t+1.5){fn(Math.max(st.next,t+.05));st.next+=every()}};st.iv.push(setInterval(tick,400));tick()}
function bed(out,{type='lowpass',f=800,q=.7,g=.2,lfo=0,lfoF=0}={}){const s=nsrc(true),fl=flt(type,f,q),e=gn(g);chain(s,fl,e,out);s.start(0,R(0,1.9));
  if(lfo){const o=AC.createOscillator(),og=gn(lfoF);o.frequency.value=lfo;o.connect(og);og.connect(fl.frequency);o.start()}return {s,fl,e}}
const ATM={
  pioggia(out,st){bed(out,{type:'highpass',f:500,g:.16});bed(out,{type:'lowpass',f:6000,g:.08});bed(out,{f:180,g:.18});
    loopRnd(st,t=>burst(out,t,{f:R(2000,6000),q:3,dur:R(.01,.03),g:R(.03,.12)}),()=>R(.02,.08))},
  vento(out,st){const b=bed(out,{type:'bandpass',f:500,q:.9,g:.3});const b2=bed(out,{type:'bandpass',f:1400,q:3,g:.05});
    loopRnd(st,t=>{b.fl.frequency.setTargetAtTime(R(260,900),t,R(.8,1.8));b.e.gain.setTargetAtTime(R(.12,.4),t,R(.8,1.6));b2.fl.frequency.setTargetAtTime(R(900,2200),t,1.2);b2.e.gain.setTargetAtTime(R(0,.08),t,1)},()=>R(1.6,3.4))},
  fuoco(out,st){bed(out,{f:420,g:.14});bed(out,{type:'bandpass',f:1200,q:.6,g:.03});
    loopRnd(st,t=>burst(out,t,{f:R(1400,5000),q:1.4,dur:R(.003,.02),g:R(.05,.3)}),()=>R(.03,.25));
    loopRnd(st,t=>{burst(out,t,{f:R(600,1200),q:1,dur:.05,g:.35});for(let i=1;i<4;i++)burst(out,t+i*R(.02,.05),{f:R(2500,5000),q:2,dur:.008,g:.15})},()=>R(2,6))},
  lago(out,st){const w=bed(out,{f:350,g:.12});loopRnd(st,t=>{w.e.gain.setTargetAtTime(R(.04,.2),t,R(.6,1.4))},()=>R(1.2,2.6));
    loopRnd(st,t=>{const f=R(4200,5200);for(let i=0;i<3;i++)tone(out,t+i*.055,{f,g:.025,dur:.035,a:.004})},()=>R(.25,.9));
    loopRnd(st,t=>{burst(out,t,{f:R(500,900),q:4,dur:.12,g:.06})},()=>R(1,3.5));
    loopRnd(st,t=>{if(Math.random()<.5){tone(out,t,{f:390,f2:370,g:.05,dur:.45,a:.08});tone(out,t+.55,{f:370,f2:350,g:.045,dur:.7,a:.08})}},()=>R(14,26))},
  mistero(out,st){[[38,0],[45,4],[50,-5],[57,6]].forEach(([n,d],i)=>{const o=AC.createOscillator(),l=flt('lowpass',500,1),e=gn(i<2?.07:.035);o.type=i%2?'triangle':'sawtooth';o.frequency.value=N(n);o.detune.value=d;chain(o,l,e,out);o.start();
      const lf=AC.createOscillator(),lg=gn(240);lf.frequency.value=.05+i*.02;lf.connect(lg);lg.connect(l.frequency);lf.start();st.n.push(o,lf)});
    loopRnd(st,t=>bell(out,t,N([62,65,69,72,74,77][Math.floor(R(0,6))]),.05,3.5),()=>R(3,7))},
  scontro(out,st){const o=AC.createOscillator(),l=flt('lowpass',260,1),e=gn(.08);o.type='sawtooth';o.frequency.value=N(26);chain(o,l,e,out);o.start();st.n.push(o);
    const P=[1,0,0,1,0,1,0,0, 1,0,1,0,1,0,0,0],beat=60/104/2;let i=0;
    loopRnd(st,t=>{const k=P[i%16];if(k)drum(out,t,i%8===0?.55:.38,i%8===0?95:130);if(i%4===2)burst(out,t,{f:3200,q:.8,dur:.06,g:.07});
      if(i%32===28)burst(out,t,{f:R(2500,4000),q:8,dur:.9,g:.1});i++},()=>beat)},
  taverna(out,st){bed(out,{f:380,g:.07});loopRnd(st,t=>burst(out,t,{f:R(1500,4500),q:1.4,dur:R(.003,.015),g:R(.03,.14)}),()=>R(.08,.4));
    const S=[50,52,53,55,57,59,60,62,64,65,67,69];let p=5;
    loopRnd(st,t=>{p=Math.max(0,Math.min(S.length-1,p+Math.floor(R(-2,3))));pluck(out,t,N(S[p]),.12);if(Math.random()<.3)pluck(out,t,N(S[p]-12),.08)},()=>R(.28,.62));
    loopRnd(st,t=>{if(Math.random()<.6)FX.pagare(out,t)},()=>R(5,12))}
};
// ogni atmosfera al suo volume, perché passando dall'una all'altra non si debba toccare la manopola
const LEVEL={taverna:2.6,pioggia:.6,vento:1.7,fuoco:3,lago:3.6,mistero:1,scontro:.85};
export const ATMO=[['','Silenzio'],['taverna','Taverna'],['pioggia','Pioggia'],['vento','Vento'],['fuoco','Fuoco'],['lago','Notte sul lago'],['mistero','Mistero'],['scontro','Scontro']];
let cur=null;
// cambia atmosfera con una dissolvenza; '' la spegne
export function atmo(k){if(!k&&!AC)return;if(!ac())return;if(cur&&cur.k===k)return;const t=AC.currentTime;
  if(cur){const c=cur;c.off=true;c.iv.forEach(clearInterval);c.g.gain.cancelScheduledValues(t);c.g.gain.setValueAtTime(c.g.gain.value,t);c.g.gain.linearRampToValueAtTime(0,t+2.2);
    setTimeout(()=>{c.n.forEach(x=>{try{x.stop()}catch(e){}});try{c.g.disconnect()}catch(e){}},2600)}
  cur=null;if(!k||!ATM[k])return;const g=gn(0);g.connect(ATB);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LEVEL[k]||1,t+2.4);
  const st={k,g,iv:[],n:[],off:false};
  // i rumori di fondo partono qui dentro: li raccolgo per poterli fermare
  const orig=AC.createBufferSource.bind(AC);AC.createBufferSource=()=>{const s=orig();st.n.push(s);return s};
  try{ATM[k](g,st)}finally{AC.createBufferSource=orig}
  cur=st}
export const atmoNow=()=>cur?cur.k:'';

// per le prove: qualche secondo di un'atmosfera o di un effetto, calcolato senza suonarlo
export async function renderOffline(k,secs,isFx){const keep=[AC,OUT,FXB,ATB,NB];const C=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  AC=new C(2,Math.round(44100*secs),44100);NB=null;OUT=AC.createDynamicsCompressor();OUT.threshold.value=-14;OUT.ratio.value=4;OUT.connect(AC.destination);
  FXB=AC.createGain();FXB.gain.value=.8;FXB.connect(OUT);ATB=AC.createGain();ATB.gain.value=.6;ATB.connect(OUT);
  try{if(isFx)FX[k](FXB,.05);else{const g=gn(LEVEL[k]||1);g.connect(ATB);ATM[k](g,{k,g,iv:[],n:[],until:secs})}const b=await AC.startRendering();return b.getChannelData(0)}
  finally{[AC,OUT,FXB,ATB,NB]=keep}}
