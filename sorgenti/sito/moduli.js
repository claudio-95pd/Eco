// i moduli della preparazione: schede pronte da compilare dentro una sessione (negozio, PNG, luogo, incontro, indizio).
// Stanno nella preparazione, quindi sotto la parola del master: tavoli/{t}/quaderni/{chiave}/prep/{sessione}.mod
import {esc} from './codex.js';
export const TIPI={
  negozio:{n:'Negozio',c:'attivita',f:[['nome','Nome del negozio','i'],['mercante','Mercante','i','Chi lo gestisce'],['merce','Cosa vende','t','Un oggetto per riga, con il prezzo'],['speciali','Oggetti particolari','t','Quello che non si trova altrove'],['attivita','Attività collegate','t','Chi ci lavora, chi ci passa, cosa succede'],['note','Solo per te','t','Segreti, debiti, cosa nasconde']],pub:[['mercante','Mercante'],['merce','Cosa vende'],['speciali','Oggetti particolari'],['attivita','Attività collegate']]},
  png:{n:'PNG',c:'personaggi',f:[['nome','Nome','i'],['aspetto','Aspetto e voce','t','Come si presenta, come parla'],['vuole','Cosa vuole','t'],['sa','Cosa sa','t'],['note','Segreto','t','Solo per te']],pub:[['aspetto','']]},
  luogo:{n:'Luogo',c:'luoghi',f:[['nome','Nome','i'],['sensi','Cosa si vede, si sente, si annusa','t'],['dentro','Cosa c’è','t'],['pericoli','Pericoli','t'],['note','Indizi e segreti','t','Solo per te']],pub:[['sensi',''],['dentro','']]},
  incontro:{n:'Incontro',c:null,f:[['nome','Chi o cosa','i'],['nemici','Nemici','t','Uno per riga: nome, PF, CA, bonus di iniziativa'],['tattica','Tattica e terreno','t'],['bottino','Ricompense','t']],pub:[]},
  indizio:{n:'Indizio',c:null,f:[['nome','Cosa','i'],['dove','Dove si trova','t'],['rivela','Cosa rivela','t'],['se','Se non lo trovano','t','Un altro modo per arrivarci']],pub:[]}};
const rid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);

export function start({F,db,table,getKey,PREP}){
  const css=document.createElement('style');css.textContent=`
.pcol{display:flex;flex-direction:column;gap:12px;min-width:0}
.mods{display:flex;flex-direction:column;gap:10px}
.mods[hidden]{display:none}
.md{background:var(--m-in,#0f1318);border:1px solid rgba(var(--m-lr,255,255,255),.1);border-left:3px solid #82c4f2;border-radius:9px}
.md[data-t=negozio]{border-left-color:#e8c76a}.md[data-t=png]{border-left-color:#86d394}.md[data-t=luogo]{border-left-color:#82c4f2}.md[data-t=incontro]{border-left-color:#ef7d6c}.md[data-t=indizio]{border-left-color:#c9a4f0}
.mdh{display:flex;align-items:center;gap:8px;padding:7px 8px 7px 10px}
.mdt{font-size:12px;letter-spacing:.06em;color:var(--muted);white-space:nowrap}
.mdh .mdn{flex:1;min-width:0;font:700 17px "Alegreya SC",Georgia,serif;color:var(--ink);background:none;border:1px solid transparent;border-radius:7px;padding:4px 7px}
.mdh .mdn:hover{border-color:rgba(var(--m-lr,255,255,255),.12)}.mdh .mdn:focus{outline:none;border-color:#e3c77a;background:var(--m-bg,#0b0e12)}
.mdh button{background:none;border:0;color:var(--muted);font:inherit;font-size:13.5px;cursor:pointer;padding:5px 7px;border-radius:6px}
.mdh button:hover{color:var(--ink);background:var(--m-s2,#1a2029)}.mdh .mdd.armed{color:var(--danger)}
.mdb{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:2px 12px 12px}
.md.shut .mdb{display:none}
.mdb label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700;color:var(--muted)}
.mdb label.w{grid-column:1/-1}
.mdb input,.mdb textarea{font:inherit;font-size:15px;font-weight:400;color:var(--ink);background:var(--m-bg,#0b0e12);border:1px solid rgba(var(--m-lr,255,255,255),.12);border-radius:7px;padding:8px 10px}
.mdb textarea{min-height:64px;resize:vertical;line-height:1.5}
.mdb input:focus,.mdb textarea:focus{outline:none;border-color:#e3c77a}
.mda{grid-column:1/-1;display:flex;align-items:center;gap:10px}.mda .sv{flex:1;font-size:12.5px;color:var(--muted)}
.mda .bt{padding:7px 12px;font-size:14px}
.madd{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:13.5px;color:var(--muted)}
.madd button{font:inherit;font-size:13.5px;color:var(--ink);background:none;border:1px dashed rgba(var(--m-lr,255,255,255),.22);border-radius:20px;padding:4px 11px;cursor:pointer}
.madd button:hover{border-style:solid;border-color:#e3c77a}`;
  document.head.appendChild(css);
  const shut=new Set(),timers={},dirty={};
  const D=sid=>F.doc(db,'tavoli',table,'quaderni',getKey(),'prep',sid);
  const mods=sid=>((PREP[sid]&&PREP[sid].mod)||[]);
  function card(m){const T=TIPI[m.t]||TIPI.indizio,d=document.createElement('div');d.className='md';d.dataset.k=m.k;d.dataset.t=m.t;
    d.innerHTML='<div class="mdh"><span class="mdt">'+T.n+'</span><input class="mdn" data-f="nome" placeholder="'+esc(T.f[0][1])+'" autocomplete="off" aria-label="'+esc(T.f[0][1])+'"><button type="button" class="mdc" aria-label="Riduci o apri">▾</button><button type="button" class="mdd">Togli</button></div>'+
      '<div class="mdb">'+T.f.slice(1).map(f=>'<label class="'+(f[2]==='t'&&T.f.length<=5?'w':'')+'"><span>'+esc(f[1])+'</span>'+(f[2]==='i'?'<input data-f="'+f[0]+'" autocomplete="off"'+(f[3]?' placeholder="'+esc(f[3])+'"':'')+'>':'<textarea data-f="'+f[0]+'"'+(f[3]?' placeholder="'+esc(f[3])+'"':'')+'></textarea>')+'</label>').join('')+
      '<div class="mda"><span class="sv"></span>'+(T.c?'<button type="button" class="bt mdx"></button>':'')+'</div></div>';
    return d}
  function grow(t){if(!t.offsetParent)return;t.style.height='auto';t.style.height=Math.max(64,t.scrollHeight+2)+'px'}
  // chiamata da master.html ogni volta che una sessione si ridisegna
  function fill(a,sid){const col=a.querySelector('.pcol');if(!col)return;let box=col.querySelector('.mods');
    if(!box){box=document.createElement('div');box.className='mods';col.appendChild(box)}
    if(!getKey()){box.hidden=true;return}box.hidden=false;
    if(!box.querySelector('.madd')){box.innerHTML='<div class="mdl"></div><div class="madd"><span>Aggiungi un modulo:</span>'+Object.keys(TIPI).map(t=>'<button type="button" data-mt="'+t+'">'+TIPI[t].n+'</button>').join('')+'</div>'}
    const l=box.querySelector('.mdl'),ms=mods(sid),ae=document.activeElement,keys=ms.map(m=>m.k);
    [...l.children].forEach(el=>{if(keys.indexOf(el.dataset.k)<0&&!el.contains(ae))el.remove()});
    ms.forEach((m,i)=>{let el=l.querySelector('[data-k="'+CSS.escape(m.k)+'"]');if(!el)el=card(m);if(l.children[i]!==el&&!el.contains(ae))l.insertBefore(el,l.children[i]||null);
      el.classList.toggle('shut',shut.has(m.k));el.querySelector('.mdc').textContent=shut.has(m.k)?'▸':'▾';
      el.querySelectorAll('[data-f]').forEach(inp=>{const v=(m.f&&m.f[inp.dataset.f])||'';if(inp!==ae&&!dirty[sid]&&inp.value!==v)inp.value=v;if(inp.tagName==='TEXTAREA')grow(inp)});
      const x=el.querySelector('.mdx');if(x){const id=window.__cxFind&&m.f&&m.f.nome?window.__cxFind(m.f.nome):null;x.textContent=id?'Apri nel Codex':'Porta nel Codex';x.dataset.id=id||''}})}
  function collect(sid,box){return [...box.querySelectorAll('.md')].map(el=>{const f={};el.querySelectorAll('[data-f]').forEach(i=>{if(i.value.trim())f[i.dataset.f]=i.value});return {k:el.dataset.k,t:el.dataset.t,f}})}
  function save(sid,box,now){clearTimeout(timers[sid]);const go=()=>{if(!getKey())return;const mod=collect(sid,box);PREP[sid]=Object.assign({},PREP[sid],{mod});
      box.querySelectorAll('.sv').forEach(s=>{s.textContent='…'});
      F.setDoc(D(sid),{mod,at:Date.now()},{merge:true}).then(()=>{dirty[sid]=0;box.querySelectorAll('.sv').forEach(s=>{s.textContent='salvato'})}).catch(()=>box.querySelectorAll('.sv').forEach(s=>{s.textContent='non salvato'}))};
    if(now)go();else timers[sid]=setTimeout(go,600)}
  const sidOf=el=>{const a=el.closest('.ss');return a&&a.dataset.id};
  document.addEventListener('input',e=>{const box=e.target.closest&&e.target.closest('.mods');if(!box)return;const sid=sidOf(box);if(!sid)return;
    if(e.target.tagName==='TEXTAREA')grow(e.target);dirty[sid]=1;save(sid,box)});
  document.addEventListener('click',e=>{const t=e.target,box=t.closest&&t.closest('.mods');if(!box)return;const sid=sidOf(box);if(!sid)return;
    const mt=t.closest('[data-mt]');if(mt){const m={k:rid(),t:mt.dataset.mt,f:{}};PREP[sid]=Object.assign({},PREP[sid],{mod:mods(sid).concat(m)});
      const a=box.closest('.ss');fill(a,sid);save(sid,box,true);const n=box.querySelector('[data-k="'+m.k+'"] .mdn');if(n)n.focus();return}
    const el=t.closest('.md');if(!el)return;const k=el.dataset.k;
    if(t.closest('.mdc')){shut.has(k)?shut.delete(k):shut.add(k);fill(box.closest('.ss'),sid);return}
    if(t.closest('.mdd')){const b=t.closest('.mdd');if(!b.classList.contains('armed')){b.classList.add('armed');b.textContent='Conferma';setTimeout(()=>{b.classList.remove('armed');b.textContent='Togli'},3500);return}
      el.remove();save(sid,box,true);return}
    const x=t.closest('.mdx');if(x){
      if(x.dataset.id){location.hash='codex/'+encodeURIComponent(x.dataset.id);return}
      const T=TIPI[el.dataset.t],v=f=>{const i=el.querySelector('[data-f="'+f+'"]');return i?i.value.trim():''};const nome=v('nome');if(!nome){el.querySelector('.mdn').focus();return}
      const x0=T.pub.map(p=>{const val=v(p[0]);return val?(p[1]?p[1]+':'+(val.indexOf('\n')>=0?'\n':' ')+val:val):''}).filter(Boolean).join('\n\n');
      const id=window.__cxDraft&&window.__cxDraft({t:nome,c:T.c,x:x0});if(id){x.textContent='Apri nel Codex';x.dataset.id=id;const sv=el.querySelector('.sv');if(sv)sv.textContent='bozza creata nel Codex'}}});
  window.__mods={fill};
}
