// gli oggetti: quelli ufficiali dell'SRD 5.1 in italiano, le dotazioni con i prezzi, le misture e le reliquie del manuale di Eco (oggetti.json, si carica solo quando serve).
// Un oggetto: {n,e:nome inglese,a:[altri nomi],r:[rarità: -1 senza magia, 0 comune … 4 leggendario, 5 di Eco],c:tipo,z:di che tipo,s:sintonia (1 o «con un…»),b:che cosa fa,v:come si presenta,x:testo,tb:[{t,h,r}],
//  rg:[Regni dove un piatto è di casa],va:[[rarità,nome,che cosa fa,sottotitolo,come si presenta]] se sotto un nome ce ne sono di più,pz:prezzo,kg:peso,o:'eli'|'rel' dal manuale di Eco,'inv' inventato}
import {nome} from './generatore.js?v=7b94089d3d';
import * as MG from './incanti.js?v=7b94089d3d';
const norm=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9+/]+/g,' ').trim();
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),alto=s=>s?s[0].toUpperCase()+s.slice(1):s;
export const RARITA=[[0,'Comuni','Comune'],[1,'Non comuni','Non comune'],[2,'Rari','Raro'],[3,'Molto rari','Molto raro'],[4,'Leggendari','Leggendario'],[5,'Di Eco','Di Eco'],[-1,'Senza magia','Senza magia']];
export const TIPI=[['armi','Armi','arma'],['armature','Armature e scudi','armatura'],['pozioni','Pozioni e misture','pozione'],['pergamene','Pergamene','pergamena'],['anelli','Anelli','anello'],['bacchette','Bacchette, bastoni, verghe','bacchetta'],['meraviglie','Oggetti meravigliosi','oggetto meraviglioso'],['reliquie','Reliquie','reliquia'],['piatti','Piatti e bevande','piatto'],['dotazioni','Dotazioni e strumenti','']];
const POS=Object.fromEntries(RARITA.map((x,i)=>[x[0],i])),RAR=Object.fromEntries(RARITA.map(x=>[x[0],x[2]]));
let R=null,P=null;
export const ready=()=>R;
// una riga per ogni cosa che si può trovare: la pozione di guarigione ne fa quattro, una per rarità
export function righe(D){const l=[];D.forEach((i,k)=>{const base={i,k,_a:[i.n].concat(i.a||[],i.e||[]).map(norm).join(' | '),_x:norm(i.x)};
  if(i.va)i.va.forEach(v=>l.push(Object.assign({},base,{r:v[0],n:v[1],b:v[2],h:v[3]||'',v:v[4]||i.v})));else i.r.forEach(r=>l.push(Object.assign({},base,{r,n:i.n,b:i.b,h:'',v:i.v||''})))});
  l.forEach(o=>{o._=norm(o.n);o.id=o._+'~'+o.r});return l}
export function load(){return P||(P=fetch('oggetti.json?h=69d96084').then(r=>{if(!r.ok)throw 0;return r.json()}).then(x=>R=righe(x)).catch(e=>{P=null;throw e}))}
// ogni parola cercata deve stare nel nome (o in un altro nome); se non basta, si guarda che cosa fa e poi tutto il testo
export function cerca(q,f){if(!R)return [];f=f||{};const w=norm(q).split(' ').filter(Boolean),t=w.join(' '),out=[];
  R.forEach(o=>{if(f.r!=null&&o.r!==f.r||f.c&&o.i.c!==f.c)return;if(!w.length){out.push([0,o]);return}const N=' '+o._,A=N+' | '+o._a+' | '+norm(RAR[o.r]),B=' '+norm(o.b)+' '+o._x;
    const p=o._===t?0:N.startsWith(' '+t)?1:w.every(x=>N.includes(' '+x))?2:w.every(x=>A.includes(' '+x))?3:w.every(x=>x.length>2&&A.includes(x))?4:w.every(x=>x.length>3&&B.includes(' '+x))?6:9;if(p<9)out.push([p,o])});
  const nel=out.some(x=>x[0]<6),g=o=>o.r===-1||o.r===5;
  return out.filter(x=>!w.length||!nel||x[0]<6).sort((a,b)=>a[0]-b[0]||POS[a[1].r]-POS[b[1].r]||(g(a[1])?a[1].k-b[1].k:a[1]._.localeCompare(b[1]._))).map(x=>x[1])}
const PREZZO={mo:'oro',ma:'argento',mr:'rame'};export const prezzo=i=>i.pz?i.pz.replace(/ (mo|ma|mr)$/,(m,x)=>' '+PREZZO[x]):'';
const sint=i=>i.s?'sintonia'+(i.s===1?'':' '+i.s):'';
// il testo: solo la parte che riguarda quella riga, se sotto lo stesso nome ce ne sono tante
function brani(o){const l=(o.i.x||'').split('\n').filter(Boolean);if(!o.h)return l;const cap=/^\*\*/,i=l.findIndex(p=>cap.test(p)),a=l.findIndex(p=>norm(p.slice(2)).startsWith(norm(o.h)+' '));if(i<0||a<0)return l;let z=a+1;while(z<l.length&&!cap.test(l[z]))z++;return l.slice(0,i).concat(l.slice(a,z))}
// gli incantesimi nominati nel testo si aprono lì: i nomi che sono anche parole di tutti i giorni («luce», «volare», «arma magica») contano solo se il testo dice che si lanciano
let RI=null;const nomiMg=()=>{if(RI||!MG.ready())return RI;const l=MG.ready().map(s=>esc(s.n.toLowerCase().replace(/'/g,'’'))).sort((a,b)=>b.length-a.length),x=s=>s.replace(/[.*+?^${}()|[\]\\/]/g,'\\$&'),amb=n=>!n.includes(' ')||/^(respirare sott’acqua|rombo di tuono|arma magica|visione del vero|forma eterea)$/.test(n),due=l.filter(n=>!amb(n)).map(x).join('|'),una=l.filter(amb).map(x).join('|');
  return RI=new RegExp('(?<![\\p{L}’])(?:('+due+')|(?<=(?:incantesimo|lanciare|lancia|lanciato|ottenere|, | o |: |anche|con) ?)('+una+')(?= \\((?:\\d|versione|CD|opale|rubino|diamante)|[.,;]| a volontà| su | per | che | o ))(?![\\p{L}])','gu')};
const magie=(h,on)=>{const r=on&&nomiMg();return r?h.replace(r,(m,a,b,i,t)=>b&&!/incantesim|lanci/.test(t.slice(Math.max(0,i-420),i))?m:'<button type="button" class="ogi" data-oi="'+m+'">'+m+'</button>'):h};
const grassi=s=>esc(s).replace(/^\*\*(.+?)\*\*/,'<b>$1</b>');
const testo=l=>{let h='',ul=0;l.forEach(p=>{const v=p.startsWith('• ');if(v&&!ul)h+='<ul>';if(!v&&ul)h+='</ul>';ul=v;h+=v?'<li>'+esc(p.slice(2))+'</li>':'<p>'+grassi(p)+'</p>'});return h+(ul?'</ul>':'')};
const tab=t=>'<div class="ogt"><table>'+(t.t?'<caption>'+esc(t.t)+'</caption>':'')+(t.h.some(Boolean)?'<thead><tr>'+t.h.map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr></thead>':'')+'<tbody>'+t.r.map(r=>'<tr>'+r.map(x=>'<td>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const FONTE={eli:'Dall’Elixirium del manuale di Eco, in breve. Il prezzo lo propone l’app: nel manuale non c’è.',rel:'Dal Reliquarium del manuale di Eco, in breve. Il manuale ne racconta la storia ma non dice che cosa fa: i poteri li decidi tu.',gas:'Dal Gastronomicon del manuale di Eco, in breve. Il prezzo lo propone l’app: nel manuale non c’è.',inv:'Inventato per questa app: fra gli oggetti ufficiali gratuiti quelli comuni sono pochissimi.'};
const tipo=o=>{const i=o.i;if(i.o==='gas')return i.z==='primo'||i.z==='secondo'?i.z+' piatto':i.z;if(i.z==='scudo')return 'scudo';if(i.c==='dotazioni')return i.z==='cavalcature e veicoli'?'':i.z||'';if(o.r===-1)return i.z||'';const t=(TIPI.find(x=>x[0]===i.c)||[])[2]||'';return i.o==='rel'?'reliquia':i.o==='eli'?'mistura':(i.c==='bacchette'?(/^(Bastone|Verga)/.exec(i.n)||['bacchetta'])[0].toLowerCase():t)+(i.z&&i.z!=='scudo'?' ('+i.z+')':'')};
export function carta(o,sotto,mg){const i=o.i,b=brani(o),d=[['Prezzo',prezzo(i)],['Peso',i.kg&&i.kg!=='—'?i.kg:'']].filter(x=>x[1]);
  return '<div class="mgc ogc" data-r="'+o.r+'"><div class="mgt"><b>'+esc(o.n)+'</b><small>'+esc([RAR[o.r],tipo(o),sint(i)].filter(Boolean).join(' · '))+'</small></div>'+
    (d.length?'<dl>'+d.map(x=>'<div><dt>'+x[0]+'</dt><dd>'+esc(x[1])+'</dd></div>').join('')+'</dl>':'')+
    '<div class="mgx">'+(i.o==='gas'?'<p><b>'+esc(o.b)+'</b></p>':'')+magie((i.va?'<p><b>'+esc(o.b)+'</b></p>':'')+(b.length?testo(b):o.b?'<p>'+esc(alto(o.b))+'</p>':'')+(i.tb&&!o.h?i.tb.map(tab).join(''):''),mg!=null)+(mg&&MG.trova(mg)?'<div class="ogm">'+MG.carta(MG.trova(mg),{stretta:1})+'</div>':'')+(o.v?'<p class="mgn">Come si presenta: '+esc(o.v[0].toLowerCase()+o.v.slice(1))+'.</p>':'')+(i.o?'<p class="mgn">'+FONTE[i.o]+'</p>':'')+'</div>'+(sotto||'')+'</div>'}
// come un oggetto finisce in un inventario: nome e testo, oppure (sc) solo come si presenta, con il resto nel segreto del master
export function pacco(o,sc){const i=o.i,b=brani(o).map(p=>p.replace(/\*\*/g,'')).join('\n'),tx=!(i.va&&!o.h)&&i.o!=='gas'&&b&&b.length<=900&&!(i.tb&&!o.h)?b:alto(o.b||''),mg=o.r>=0&&!!o.v;
  if(mg&&sc)return {n:/^(Un’|Una |Uno |Un |Stivali|Guanti|Bracciali|Due|Tre|Quattro)/.test(o.v)?nome(o.v):o.n.split(' ')[0],d:o.v+'.',ms:true,seg:o.n+' ('+RAR[o.r].toLowerCase()+(i.s?', richiede '+sint(i):'')+'). '+tx};
  return {n:o.n,d:tx+(mg&&i.s?(tx?'\n':'')+'Richiede '+sint(i)+'.':'')}}
export const CSS=`
#ogg{padding:14px 0 10px}#ogg[hidden]{display:none}
#ogg .mgr{grid-template-columns:auto minmax(0,1fr) auto;gap:0 9px}#ogg .mgr small{grid-column:2/-1}
.mgr i.ogd{width:8px;height:8px;align-self:center;transform:rotate(45deg);background:var(--rk);box-shadow:0 0 7px -1px var(--rk)}
[data-r="0"]{--rk:#c9c2b4}[data-r="1"]{--rk:#79c274}[data-r="2"]{--rk:#6fa9ec}[data-r="3"]{--rk:#bb8cea}[data-r="4"]{--rk:#f1a04c}[data-r="5"]{--rk:#e3c77a}
[data-r="-1"] i.ogd,i.ogd[data-r="-1"]{background:none;box-shadow:inset 0 0 0 1px rgba(var(--m-lr),.35)}
.mgl .ck i.ogd{display:inline-block;flex:none;width:8px;height:8px;transform:rotate(45deg);background:var(--rk)}
.ogc .mgt small{display:block;margin-bottom:7px}.ogi{font:inherit;color:inherit;background:none;border:0;border-bottom:1px dotted var(--gold);padding:0;cursor:pointer}.ogi:hover,.ogi:focus-visible{color:var(--gold-hi);outline:none;border-bottom-style:solid}.ogm{margin:4px 0 10px}.ogm .mgc{margin:0}.mgr+.mgc .ogm .mgt b{display:block}
.ogc .mgn{margin-top:4px}.ogt{overflow-x:auto;margin:2px 0 10px}.ogt table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.35}.ogt caption{text-align:left;font-weight:700;color:var(--gold-hi);padding:4px 0}
.ogt th{text-align:left;font-weight:500;color:var(--muted);padding:4px 10px 4px 0}.ogt td{vertical-align:top;padding:5px 10px 5px 0;border-top:1px solid rgba(var(--m-lr),.1)}.ogt td:first-child{white-space:nowrap}.ogt.lar td:first-child{white-space:normal}
.oga{display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:4px 0 8px;padding-top:9px;border-top:1px solid rgba(var(--m-lr),.1);font-size:14px;color:var(--muted)}.oga .ck{padding:6px 11px;font-size:14px}.oga .ok{color:#a5d28f}
body .oga select{font:inherit;font-size:14.5px;color:var(--ink);background:var(--m-in);border:1px solid rgba(var(--m-lr),.16);border-radius:7px;padding:7px 9px}`;
// ---------------------------------------------------------------- il pannello del master
export function master({PG,getKey}){
  const css=document.createElement('style');css.textContent=CSS;document.head.appendChild(css);
  const S=document.createElement('section');S.id='ogg';S.hidden=true;let ra=null,ti='',q='',open='',err=false,H='',sc=true,dato={},inc='';
  S.innerHTML='<div class="cph"><h2>Oggetti</h2><div class="mgf"><input class="mgq" type="search" autocomplete="off" placeholder="Nome, anche in inglese, o una parola del testo" aria-label="Cerca un oggetto"><select aria-label="Tipo"><option value="">Ogni tipo</option>'+TIPI.map(t=>'<option value="'+t[0]+'">'+t[1]+'</option>').join('')+'</select></div></div><div class="mgl" role="group" aria-label="Rarità">'+
    '<button type="button" class="ck on" data-or="">Tutti</button>'+RARITA.map(([v,n])=>'<button type="button" class="ck" data-or="'+v+'"><i class="ogd" data-r="'+v+'"></i>'+n+'</button>').join('')+'</div><div class="mgs"></div>';
  const L=S.querySelector('.mgs'),short=id=>(PG.find(p=>p.id===id)||{}).short||id,magico=o=>o.r>=0&&!!o.v;
  const gruppo=o=>ra==null?(RARITA.find(x=>x[0]===o.r)||[])[1]:ra===5?({eli:'Misture dell’Elixirium',rel:'Reliquie',primo:'Primi piatti',secondo:'Secondi piatti',dolce:'Dolci',bevanda:'Bevande'})[o.i.o==='gas'?o.i.z:o.i.o]:ra===-1?alto((o.i.z||'dotazioni').replace(/^arma (semplice|da guerra)/,(m,x)=>'armi '+(x==='semplice'?'semplici':x)).replace(/^armatura (legger|medi|pesant)[ae]$/,(m,x)=>'armature '+x+(x==='pesant'?'i':'e')).replace('scudo','scudi').replace('strumento','strumenti')):'';
  function sotto(o){const d=dato[o.id];return '<div class="oga">'+(d?'<span class="ok">✓ '+(d==='comune'?'in comune':'a '+esc(short(d)))+'</span>':'')+'<select data-od="'+esc(o.id)+'" aria-label="Dai a"><option value="">'+(d?'Dallo anche a…':'Dai a…')+'</option><option value="comune">In comune</option>'+PG.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.short)+'</option>').join('')+'</select>'+
    (magico(o)&&getKey()?'<button type="button" class="ck'+(sc?' on':'')+'" data-os aria-pressed="'+sc+'">Da scoprire</button><span>'+(sc?'Vedono solo come si presenta. I poteri li sveli dall’inventario.':'Leggono subito che cosa fa.')+'</span>':'')+'</div>'}
  function draw(){if(S.hidden)return;if(!R){L.innerHTML=err?'<p class="mg0">Gli oggetti non si sono caricati: controlla la rete e riapri.</p>':'<p class="mg0">Un momento…</p>';H='';return}
    const T=cerca(q,{r:ra,c:ti});let h='',g=null;
    if(!T.length)h='<p class="mg0">Nessun oggetto '+(q?'con queste parole':'qui')+(ra!=null||ti?'. Prova a togliere i filtri.':'.')+'</p>';
    T.forEach(o=>{const k=q?'':gruppo(o);if(k&&k!==g){g=k;h+='<h3 class="mgh">'+esc(k)+'</h3>'}const on=open===o.id,em=[o.i.o==='inv'?'inventato':'',q&&o.r>=0?RAR[o.r].toLowerCase().replace('eco','Eco'):'',o.i.s?'sintonia':'',prezzo(o.i)].filter(Boolean).join(' · ');
      h+='<button type="button" class="mgr" data-r="'+o.r+'" data-oo="'+esc(o.id)+'" aria-expanded="'+on+'"><i class="ogd"></i><b>'+esc(o.n)+'</b><em>'+esc(em)+'</em>'+(o.b?'<small>'+esc(o.b)+'</small>':'')+'</button>'+(on?carta(o,sotto(o),inc):'')});
    if(T.length)h+='<p class="blc">Testi e prezzi dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0. Misture, piatti e reliquie dal manuale di Eco. <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    if(h!==H)L.innerHTML=H=h}
  const apri=()=>{if(!R){err=false;load().then(draw).catch(()=>{err=true;draw()})}MG.load().then(draw).catch(()=>{});draw()};
  // l'oggetto arriva nell'inventario come se l'avesse scritto il master; se è da scoprire, nome e poteri restano a lui finché non li svela
  function dai(o,to){if(!window.__dai)return;dato[o.id]=to;window.__dai(Object.assign(pacco(o,sc&&!!getKey()),{o:to}));draw()}
  const di=k=>R.find(o=>o.id===k);
  S.addEventListener('input',e=>{if(e.target.classList.contains('mgq')){q=e.target.value.trim();inc='';const T=q&&R?cerca(q,{r:ra,c:ti}):[];open=T.length===1||T[0]&&T[0]._===norm(q)?T[0].id:'';draw()}});
  S.addEventListener('change',e=>{const t=e.target;if(t.dataset.od){if(t.value)dai(di(t.dataset.od),t.value)}else if(t.tagName==='SELECT'){ti=t.value;draw()}});
  S.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.classList.contains('mgq')){const b=S.querySelector('.mgr');if(b&&b.dataset.oo!==open)b.click()}});
  const filtro=v=>{ra=v;S.querySelectorAll('[data-or]').forEach(b=>b.classList.toggle('on',b.dataset.or===(v==null?'':String(v))))};
  S.addEventListener('click',e=>{const f=e.target.closest('[data-or]'),r=e.target.closest('[data-oo]');
    if(e.target.closest('[data-os]')){sc=!sc;draw();return}
    const m=e.target.closest('[data-oi]');if(m){inc=inc===m.dataset.oi?'':m.dataset.oi;draw();const c=S.querySelector('.ogm');if(c)c.scrollIntoView({block:'nearest',behavior:'smooth'});return}
    if(f){filtro(f.dataset.or===''?null:+f.dataset.or);draw();return}
    if(r){const y=r.getBoundingClientRect().top,k=r.dataset.oo,C=S.closest('#cass')||document.scrollingElement;open=open===k?'':k;inc='';draw();const n=[...S.querySelectorAll('[data-oo]')].find(b=>b.dataset.oo===k);if(n){C.scrollTop+=n.getBoundingClientRect().top-y;n.focus({preventScroll:true})}}});
  addEventListener('eco-regia',e=>{const Rg=document.getElementById('regia');if(Rg&&S.parentNode!==Rg.parentNode)Rg.after(S);const on=!!(e.detail&&e.detail.panel==='ogg'),era=S.hidden;S.hidden=!on;if(on&&era){apri();if(matchMedia('(hover:hover)').matches)S.querySelector('.mgq').focus({preventScroll:true})}});
  // da un altro pannello: «mostrami questo»
  window.__oggetti={mostra:n=>{q=n;inc='';S.querySelector('.mgq').value=n;filtro(null);ti='';S.querySelector('.mgf select').value='';load().then(()=>{const T=cerca(n);open=T[0]?T[0].id:'';draw()}).catch(()=>{err=true;draw()});if(window.__regia)window.__regia.apri('ogg')}};
}
