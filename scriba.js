// lo Scriba: scrive per il master con Gemini (piano gratuito, la chiave è quella salvata per la registrazione),
// partendo da quello che la Biblioteca sa: manuale, quaderno, Codex e cronache. Quello che inventa lo dice sempre.
import {md} from './biblioteca.js?v=f51d063ceb';
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GEM='https://generativelanguage.googleapis.com/v1beta/models/';
const MODELS=['gemini-flash-latest','gemini-3.8-flash','gemini-3.6-flash','gemini-flash-lite-latest'];
const TAG={man:'MANUALE',qua:'QUADERNO',cx:'CODEX',cr:'CRONACA',svl:'QUADERNO'};
const BASE='Sei lo Scriba del tavolo di «I segreti di Dorea», una campagna di D&D 5e (regole del 2014) ambientata a Eco, nel Continente Centrale dell’Impero di Luminaris. Lavori per il master.\n'+
 'Scrivi in un italiano naturale e scorrevole, come lo scriverebbe una persona: frasi pulite e concrete, niente enfasi, niente formule da intelligenza artificiale, niente titoletti.\n'+
 'Le FONTI sono il canone e vengono prima di quello che sai: non contraddirle e non cambiare nomi, luoghi, date o fazioni. Se ti serve un dettaglio che nelle fonti non c’è puoi inventarlo, ma ogni invenzione va elencata nel campo "inventato" con una frase breve, così il master la approva o la toglie.\n'+
 'Etichette delle fonti: [MANUALE] il manuale pubblico dell’ambientazione; [QUADERNO] appunti riservati del master; [CODEX] voci che i giocatori conoscono (o bozze del master); [CRONACA] i riassunti delle sessioni giocate.\n'+
 'Nel campo "fonti" metti gli id (quelli tra parentesi quadre dopo l’etichetta) delle fonti che hai davvero usato.\n'+
 'Rispondi solo con un oggetto JSON valido, nella forma richiesta.';
const TASKS={
 domanda:i=>({q:i.q,n:12,t:'Il master chiede: «'+i.q+'».\nRispondi usando solo le fonti, in modo diretto, con i nomi giusti. Se le fonti non bastano dillo chiaramente e non inventare.\nJSON: {"testo":"la risposta, anche in più paragrafi separati da una riga vuota","fonti":["id"],"inventato":[]}'}),
 voce:i=>({q:[i.t].concat(i.al||[]).join(' ')+' '+(i.g||''),n:8,t:'Scrivi la descrizione della voce del Codex «'+i.t+'»'+(i.c?' (categoria: '+i.c+')':'')+(i.g?', gruppo «'+i.g+'»':'')+'.\n'+(i.x?'Il master ha già scritto: «'+i.x+'». Tienine conto e migliorala senza perdere niente.\n':'')+
   'Il Codex lo leggono i giocatori: scrivi quello che un abitante di Dorea potrebbe sapere o sentir dire, in 1–3 paragrafi brevi. Dal manuale e dal Codex prendi liberamente; dal quaderno del master prendi solo ciò che è noto a tutti, e metti nel campo "dal_quaderno" ogni informazione che viene da lì, così il master controlla che non sia un segreto.\n'+
   'JSON: {"testo":"…","fonti":["id"],"inventato":[],"dal_quaderno":[]}'}),
 indovinello:i=>({q:i.tema||'enigma mistero antico',n:6,t:'Scrivi un indovinello in versi per i giocatori'+(i.tema?' sul tema «'+i.tema+'»':'')+(i.risposta?' la cui risposta sia «'+i.risposta+'»':'')+'. Difficoltà: '+(i.diff||'media')+'.\n'+
   'Da 4 a 8 versi, risolvibile e corretto: ogni verso deve essere vero per la risposta. La risposta è una parola o un nome breve. Se si lega al mondo di Eco, meglio. Dai anche una provenienza nel mondo (dove è scritto o chi lo pronuncia), tre indizi dal più vago al più chiaro e qualche altra risposta accettabile (sinonimi, forme con l’articolo non servono).\n'+
   'JSON: {"titolo":"…","testo":"un verso per riga, separati da \\n","risposta":"…","altre":["…"],"indizi":["…","…","…"],"provenienza":"…","fonti":["id"],"inventato":[]}'}),
 scena:i=>({q:i.luogo+' '+(i.s||''),n:6,t:'Scrivi il testo che il master legge ad alta voce quando i personaggi arrivano in «'+i.luogo+'»'+(i.s?' ('+i.s+')':'')+'.'+(i.note?' Indicazioni del master: «'+i.note+'».':'')+'\n'+
   'Da 3 a 5 frasi, al presente e in seconda persona plurale («vedete», «sentite»), con dettagli che si vedono, si sentono e si annusano. Nessuna azione dei personaggi, nessun dialogo, nessun segreto.\n'+
   'JSON: {"testo":"…","fonti":["id"],"inventato":[]}'}),
 battute:i=>({q:i.chi+' '+(i.sit||''),n:6,t:'Il master deve dar voce a «'+i.chi+'».'+(i.sit?' La situazione: «'+i.sit+'».':'')+'\nProponi 4 battute diverse che il personaggio potrebbe dire, coerenti con chi è e con quello che sa secondo le fonti, ognuna di una o due frasi. Varia il tono (cordiale, sospettoso, evasivo, minaccioso). Niente didascalie.\n'+
   'JSON: {"battute":["…","…","…","…"],"tono":"come parla, in una frase","fonti":["id"],"inventato":[]}'}),
 nomi:i=>({q:i.per,n:6,t:'Proponi 8 nomi per: «'+i.per+'». Devono suonare giusti per la cultura e la regione indicata secondo le fonti (lingua, stile dei nomi già presenti). Per ognuno una nota di poche parole.\n'+
   'JSON: {"nomi":[{"nome":"…","nota":"…"}],"fonti":["id"],"inventato":[]}'}),
 immagine:i=>({q:i.soggetto+' '+String(i.descr||'').slice(0,200),n:5,t:'Prepara la descrizione per un generatore di immagini che non conosce Eco né i suoi nomi propri. Soggetto: «'+i.soggetto+'».'+(i.descr?' Quello che si sa: «'+String(i.descr).slice(0,1400)+'».':'')+(i.note?' Indicazioni del master: «'+i.note+'».':'')+'\n'+
   'Scrivi la descrizione in inglese, massimo 80 parole, solo cose visibili: '+({volto:'head-and-shoulders portrait of one person, their age, build, face, hair, clothing and materials, expression; plain dark background',luogo:'wide establishing view of the place, architecture, materials, weather, time of day, light, a few figures for scale at most',oggetto:'a single object seen close, its materials, wear, details, on a dark neutral background',scena:'a wide view of the scene, setting, light, atmosphere'}[i.tipo]||'')+'. Rispetta l’aspetto descritto nelle fonti (colori, abiti, stemmi, materiali). Niente nomi propri, niente scritte, niente stili di artisti.\n'+
   'JSON: {"prompt":"…","didascalia":"una frase in italiano su cosa mostra","fonti":["id"],"inventato":[]}'}),
 libero:i=>({q:i.q,n:8,t:'Richiesta del master: «'+i.q+'».\nScrivi quello che serve, breve e pronto da usare al tavolo.\nJSON: {"testo":"…","fonti":["id"],"inventato":[]}'})
};
// ---- le cose con i numeri: lo Scriba propone, l'app controlla e il master ritocca prima di salvare
const MOSTRO='{"nome":"…","tipo":"Umanoide Medio, neutrale malvagio","gs":"3 oppure 1/2","ca":14,"pf":58,"velocita":"9 m","car":[FOR,DES,COS,INT,SAG,CAR],"ts":{"des":4},"abilita":"Percezione +5","sensi":"scurovisione 18 m, Percezione passiva 15","resistenze":"","immunita":"","vulnerabilita":"","condizioni":"condizioni a cui è immune",'+
 '"azioni":[{"nome":"…","tipo":"mischia|distanza|entrambe|ts|testo","colpire":5,"portata":"portata 1,5 m","danni":"2d6+3 taglienti + 1d6 fuoco","ts":"for|des|cos|int|sag|car (vuoto se non c’è)","cd":13,"meta":true,"extra":"danni in più per chi fallisce il tiro salvezza di un attacco","usi":"ricarica 5-6 | 1/giorno | vuoto","testo":"effetti, senza ripetere i numeri","volte":2}],"multi":"che cosa fa col multiattacco, se ce l’ha",'+
 '"incantesimi":null oppure {"cd":13,"colpire":5,"trucchetti":["…"],"a_volonta":[],"al_giorno_3":[],"al_giorno_1":[],"livelli":[{"livello":1,"slot":4,"lista":["…"]}]},"tratti":[{"nome":"…","testo":"…"}],"reazioni":[{"nome":"…","testo":"…"}],'+
 '"resleg":0,"nleg":3,"leggendarie":[{"nome":"…","costo":1,"azione":"nome di una delle azioni, se è quella","ts":"","cd":0,"danni":"","meta":false,"testo":"…"}],"tana":[{"nome":"…","ts":"des","cd":15,"danni":"3d6 fuoco","meta":true,"testo":"…"}]}';
const REG='Regole del 2014, in italiano: distanze in metri, tipi di danno al plurale maschile (taglienti, necrotici) o col nome (fuoco, freddo). "volte" è quante volte usa quell’azione in un turno normale: la somma deve corrispondere al multiattacco. "tipo" vale "ts" quando non c’è un tiro per colpire ma un tiro salvezza.';
const TIPIOG='armi|armature|pozioni|pergamene|anelli|bacchette|meraviglie|reliquie|dotazioni';
const listaMg=l=>l&&l.length?'Gli incantesimi sceglili solo da questo elenco, scritti così: '+l.join(', ')+'.\n':'';
Object.assign(TASKS,{
 mostro:i=>({q:i.t+' '+(i.nome||''),n:i.t||i.nome?6:0,img:i.img,t:'Crea un mostro da combattere, pronto da giocare.\n'+(i.img?'È quello dell’immagine. Parti da quello che si vede davvero: corpo, armi, armatura, segni, luogo. Attacchi e poteri devono nascere da lì. Se nell’immagine non c’è nessuna creatura rispondi {"errore":"che cosa si vede, in una frase"}.\n':'')+(i.t?(i.img?'Il master aggiunge':'Com’è')+': «'+i.t+'».':'')+(i.nome?' Si chiama «'+i.nome+'».':'')+'\nGrado di sfida: '+i.gs+'. Numeri tipici di quel grado, da non superare di molto: '+i.num+'.\n'+
   (i.boss?'È un capo da affrontare in tanti: dagli 3 azioni leggendarie diverse (una può costare 2), da 1 a 3 resistenze leggendarie al giorno e, se ha un suo luogo, 2 o 3 azioni di tana.\n':'Non è un capo: niente azioni leggendarie, resistenze leggendarie o azioni di tana.\n')+
   (i.mg?'Lancia incantesimi: dagliene pochi e utili in combattimento, adatti a chi è.\n':'Dagli incantesimi solo se la descrizione lo chiede.\n')+listaMg(i.lista)+
   'Da 2 a 4 azioni e da 1 a 3 tratti, con almeno una cosa che lo renda diverso dagli altri e che i giocatori possano capire e aggirare. Testi brevi, da leggere al volo.\n'+REG+'\nJSON: {"mostro":'+MOSTRO+',"tattica":"come combatte, in due frasi","fonti":["id"],"inventato":[]}'}),
 leggimostri:i=>({q:'',n:0,img:i.img,t:'Trascrivi le schede dei mostri che trovi '+(i.testo?'nel testo qui sotto':'nelle pagine allegate')+', al massimo 6. Non inventare e non completare quello che manca: lascia vuoto. Se sono in inglese traducile in italiano (1 piede = 0,3 metri: 5 ft = 1,5 m, 30 ft = 9 m).\n'+listaMg(i.lista)+REG+
   '\nJSON: {"mostri":['+MOSTRO+'],"fonti":[],"inventato":[]}'+(i.testo?'\n\nTESTO:\n'+i.testo:'')}),
 magiemostro:i=>({q:'',n:0,t:'Scegli gli incantesimi per questo mostro: «'+i.chi+'», grado di sfida '+i.gs+'.'+(i.note?' Indicazioni del master: «'+i.note+'».':'')+'\n'+listaMg(i.lista)+
   'Pochi e adatti a chi è: 2 o 3 trucchetti e da 4 a 8 incantesimi di livello non superiore a '+i.max+', soprattutto da combattimento, più uno o due che dicano qualcosa di lui.\nJSON: {"incantesimi":{"trucchetti":["…"],"livelli":[{"livello":1,"slot":4,"lista":["…"]}]},"perche":"una frase","fonti":[],"inventato":[]}'}),
 oggetto:i=>({q:i.t,n:6,t:'Crea un oggetto per il gioco.\nChe cosa serve: «'+i.t+'».\nTipo: '+i.tipo+'. Rarità: '+i.rar+'.'+(i.sint?' Richiede sintonia.':' Non richiede sintonia.')+(i.mal?' Nasconde un difetto o una maledizione: scrivila in "segreto".':'')+(i.per?' È pensato per «'+i.per+'».':'')+'\n'+
   'Potenza giusta per la rarità secondo le regole del 2014, ed effetti chiari con numeri precisi (bonus, CD, dadi, usi al giorno). Se è senza magia, dai solo quello che serve. Le regole vanno in "testo", in frasi brevi; "breve" le riassume in una riga; "aspetto" è come si presenta a chi non sa che cosa sia, senza svelare il potere.\n'+
   'JSON: {"oggetto":{"nome":"…","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…","prezzo_oro":0,"peso":"0,5 kg","segreto":""},"fonti":["id"],"inventato":[]}'}),
 // da un disegno: si descrive quello che si vede, il resto si inventa
 oggettoimg:i=>({q:i.t,n:i.t?6:0,img:i.img,t:'Nell’immagine c’è un oggetto. Fanne un oggetto per il gioco.\nParti da quello che si vede davvero: forma, materiali, segni, colori. Potere e nome devono nascere da lì. Se nell’immagine c’è scritto come si chiama o che cosa fa, tieni quello. Se ci sono più cose, prendi quella in primo piano.\n'+
   (i.t?'Il master aggiunge: «'+i.t+'».\n':'')+(i.tipo?'Tipo: '+i.tipo+'.':'Il tipo sceglilo dall’immagine.')+' Rarità: '+i.rar+'.'+(i.sint?' Richiede sintonia.':' Non richiede sintonia.')+(i.mal?' Nasconde un difetto o una maledizione: scrivila in "segreto".':'')+(i.per?' È pensato per «'+i.per+'».':'')+'\n'+
   'Potenza giusta per la rarità secondo le regole del 2014, ed effetti chiari con numeri precisi (bonus, CD, dadi, usi al giorno). Se è senza magia, dai solo quello che serve. Le regole vanno in "testo", in frasi brevi; "breve" le riassume in una riga; "aspetto" descrive quello che si vede nell’immagine, senza svelare il potere.\n'+
   'Se nell’immagine non c’è nessun oggetto rispondi {"errore":"che cosa si vede, in una frase"}.\nJSON: {"oggetto":{"nome":"…","tipo":"'+TIPIOG+'","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…","prezzo_oro":0,"peso":"0,5 kg","segreto":""},"fonti":[],"inventato":[]}'}),
 // da una pagina: si trascrive e basta
 leggioggetti:i=>({q:'',n:0,img:i.img,t:'Trascrivi gli oggetti che trovi '+(i.testo?(i.img&&i.img.length?'nelle immagini allegate e ':'')+'nel testo qui sotto':'nelle immagini allegate')+', al massimo 8. Non inventare poteri, numeri o prezzi e non completare quello che manca: lascia vuoto. Se sono in inglese traducili in italiano (1 piede = 0,3 metri: 5 ft = 1,5 m, 30 ft = 9 m; 1 lb = 0,5 kg; gp = mo, sp = ma, cp = mr).\n'+
   '"testo" è la regola intera, un paragrafo per riga, senza riassumere; "breve" la riassume in una riga; "aspetto" è come si presenta a chi non sa che cosa sia, preso dalla descrizione o dal tipo di oggetto, senza svelare il potere; "sintonia" è vuoto se non la richiede, "sì" se la richiede, oppure con chi ("con un chierico").\n'+
   'JSON: {"oggetti":[{"nome":"…","tipo":"'+TIPIOG+'","rarita":"senza magia|comune|non comune|raro|molto raro|leggendario","sintonia":"","prezzo":"50 mo","peso":"0,5 kg","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…"}],"fonti":[],"inventato":[]}'+(i.testo?'\n\nTESTO:\n'+i.testo:'')}),
 regola:i=>({q:i.t,n:4,t:'Il master vuole una regola della casa: «'+i.t+'».'+(i.x?'\nHa già scritto: «'+i.x+'». Tieni tutto quello che dice, rendilo più chiaro.':'')+'\nScrivila perché al tavolo si capisca al volo: "breve" è la regola in una o due frasi, "testo" i casi e le eccezioni, un punto per riga che comincia con «• ». Niente premesse. Se cambia una regola del 2014, dillo.\n'+
   'JSON: {"nome":"…","breve":"…","testo":"…","fonti":["id"],"inventato":[]}'})
});
function pj(t){t=String(t||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/```\s*$/,'');try{return JSON.parse(t)}catch(e){const a=t.indexOf('{'),b=t.lastIndexOf('}');if(a>=0&&b>a)try{return JSON.parse(t.slice(a,b+1))}catch(x){}}return null}

export const STILE='Painterly fantasy illustration in the manner of classic early-2000s western tabletop RPG rulebook art: traditional oil and gouache look with visible brushwork, muted earthy palette, warm candle and lantern light against cool shadows, grounded realistic anatomy and costume detail, a dark Renaissance world with early steampunk touches in brass and iron. Atmospheric depth, cinematic composition. No text, no letters, no watermark, no border. ';
export function start({F,db,table,getKey,onKey,SES}){
  let KEY='',un=null,PONTE='';
  F.onSnapshot(F.doc(db,'tavoli',table,'stato','ponte'),d=>{PONTE=d.exists()&&d.data().url||''},()=>{});
  function keyed(){if(un){un();un=null}KEY='';const k=getKey();if(!k)return;
    un=F.onSnapshot(F.doc(db,'tavoli',table,'quaderni',k,'meta','reg'),d=>{KEY=d.exists()&&d.data().gemini||'';document.querySelectorAll('.scrb').forEach(b=>paintIdle(b))},()=>{})}
  if(onKey)onKey(keyed);keyed();
  const ctxOf=(q,n)=>{let L=window.__bibCtx?window.__bibCtx(q,n):[];
    const last=Object.values(SES||{}).filter(s=>String(s.riassunto||'').trim()).sort((a,b)=>(b.n||0)-(a.n||0)||(b.at||0)-(a.at||0)).slice(0,2);
    last.forEach(s=>{if(!L.some(x=>x.id==='cr:'+s.id))L=L.concat([{id:'cr:'+s.id,src:'cr',h:[],t:s.titolo||'Sessione',x:s.riassunto}])});
    return L};
  const fmt=L=>L.map(s=>'['+(TAG[s.src]||'FONTE')+' · '+s.id+'] '+(s.h||[]).concat([s.t]).filter(Boolean).join(' › ')+(s.st&&s.st!=='pub'&&s.src==='cx'?' (bozza)':'')+'\n'+String(s.x||'').slice(0,2600)).join('\n\n---\n\n');
  // la prova del controllo: una richiesta minuscola, per sapere se la chiave va e quale modello risponde
  const prova=()=>ask('prova',{}).then(o=>o.m);
  // perché Gemini si è fermato, quando lo dice: riprovare uguale non servirebbe
  const FERMO={RECITATION:'Gemini non ha voluto ricopiarlo: lo riconosce come testo pubblicato. Prova con un pezzo più piccolo o scrivilo a mano.',SAFETY:'Gemini si è rifiutato di rispondere a questa richiesta: prova a cambiare le parole.',PROHIBITED_CONTENT:'Gemini si è rifiutato di rispondere a questa richiesta: prova a cambiare le parole.',MAX_TOKENS:'È troppo lungo per una volta sola: prova con meno pagine.'};
  async function ask(kind,input){if(!KEY)throw new Error('Serve la chiave Gemini: Sessioni → Registrazione.');const T=kind==='prova'?{t:'Rispondi con questo JSON: {"ok":true}'}:TASKS[kind](input),L=T.n?ctxOf(T.q,T.n):[],scade=()=>{const c=new AbortController();setTimeout(()=>c.abort(),kind==='prova'?25000:120000);return c.signal};
    const body={systemInstruction:{parts:[{text:BASE}]},contents:[{role:'user',parts:(T.img||[]).map(x=>({inlineData:{mimeType:x.m,data:x.d}})).concat({text:(T.n?'FONTI:\n\n'+(fmt(L)||'(nessuna)')+'\n\n=====\n\n':'')+T.t})}],generationConfig:{responseMimeType:'application/json'}};let last=null;
    // quando Google è sovraccarico (500, 503) si riprova due volte con calma prima di passare al modello dopo
    for(const m of MODELS){let r;for(let a=0;a<3;a++){try{r=await fetch(GEM+m+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':KEY},body:JSON.stringify(body),signal:scade()})}catch(e){r=null;break}
        if((r.status===500||r.status===503)&&a<2){await new Promise(ok=>setTimeout(ok,a?5000:2000));continue}break}
      if(!r){last=new Error('Gemini non risponde: controlla la rete.');continue}
      if([404,429,500,503].includes(r.status)){if(r.status!==404||!last)last=new Error(r.status===429?'Lo Scriba ha finito le richieste gratuite: riprova più tardi.':r.status===404?'Gemini non trova il modello: avvisa chi cura l’app.':'Gemini è sovraccarico in questo momento (errore '+r.status+' dai server di Google, non dall’app): riprova tra qualche minuto.');continue}
      if(!r.ok){const t=await r.text().catch(()=>'');throw new Error(/API_KEY|API key/i.test(t)?'La chiave Gemini non è valida.':'Gemini '+r.status)}
      const j=await r.json(),c=j.candidates&&j.candidates[0],t=c&&c.content&&c.content.parts?c.content.parts.filter(p=>!p.thought).map(p=>p.text||'').join(''):'',o=pj(t);
      if(!o){const f=c&&c.finishReason||j.promptFeedback&&j.promptFeedback.blockReason;last=new Error(FERMO[f]||(f&&f!=='STOP'?'Gemini si è fermato a metà ('+f+'): riprova.':'Lo Scriba ha risposto male: riprova.'));continue}
      const ids=new Set(L.map(s=>s.id));o.fonti=(o.fonti||[]).filter(id=>ids.has(id)).map(id=>L.find(s=>s.id===id));o.inventato=(o.inventato||[]).filter(Boolean);o.dal_quaderno=(o.dal_quaderno||[]).filter(Boolean);o.m=m;return o}
    throw last||new Error('Gemini non risponde.')}

  const css=document.createElement('style');css.textContent=`
.scrb{display:flex;flex-direction:column;gap:8px;margin:8px 0}
.scrb .scrr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.scrb .scrr input{flex:1;min-width:180px;font:inherit;font-size:14.5px;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;padding:8px 10px}
.scrb .scrgo{display:inline-flex;align-items:center;gap:7px}.scrb .scrgo svg{width:16px;height:16px}
.scrb .scrn{font-size:13px;color:var(--muted)}.scrb .scrn.bad{color:var(--danger)}
.scrb .scro{border:1px solid rgba(201,162,240,.45);background:rgba(201,162,240,.06);border-radius:11px;padding:12px 14px}
.scrb .scro .tx{font-size:16px;line-height:1.6}.scrb .scro .tx p{margin:0 0 10px}.scrb .scro .tx ul,.scrb .scro .tx ol{margin:0 0 10px;padding-left:20px}
.scrb .scro .inv,.scrb .scro .dq{margin-top:8px;font-size:13.5px;padding:7px 10px;border-radius:8px}.scrb .scro .inv{background:rgba(240,176,107,.1);color:#f0c690}.scrb .scro .dq{background:rgba(224,118,107,.1);color:#f0a99f}
.scrb .scro .inv b,.scrb .scro .dq b{display:block;margin-bottom:3px}.scrb .scro .inv ul,.scrb .scro .dq ul{margin:0;padding-left:18px}
.scrb .scro .src{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px;font-size:12.5px;color:var(--muted);align-items:center}
.scrb .scro .src a{color:var(--muted);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:12px;padding:2px 8px;text-decoration:none}.scrb .scro .src a:hover{color:var(--ink)}
.scrb .scro .act{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}.scrb .scro .act .bt{font-size:14px;padding:7px 12px}
.scrb .scro ol.bat{margin:0;padding-left:20px}.scrb .scro ol.bat li{margin-bottom:7px}
.scrb.busy .scrgo{opacity:.6;pointer-events:none}
.scrb .scim{display:block;max-width:min(100%,420px);border-radius:9px;border:1px solid rgba(var(--m-lr,255,255,255),.12)}
.scrb .scped{margin-top:8px;display:flex;flex-direction:column;gap:6px}.scrb .scpt{width:100%;min-height:90px;font:inherit;font-size:13.5px;color:var(--ink);background:var(--m-in,#0e1217);border:1px solid rgba(var(--m-lr,255,255,255),.14);border-radius:8px;padding:8px 10px}
@keyframes scrp{0%,100%{opacity:.4}50%{opacity:1}}.scrb .scrn.wait{animation:scrp 1.4s ease-in-out infinite}`;
  document.head.appendChild(css);
  const PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20c4-1 7-4 10-9l3-6-6 3c-5 3-8 6-9 10z"/><path d="M4 20l7-7"/></svg>';
  function paintIdle(b){const o=b.__o;if(!o||b.__busy)return;const n=b.querySelector('.scrn');if(n&&!b.__res){n.className='scrn';n.textContent=KEY?'':(getKey()?'Per lo Scriba serve la chiave Gemini: Sessioni → Registrazione.':'Lo Scriba lavora con la parola del master.')}}
  // un riquadro dello Scriba: un pulsante (e, se serve, una riga per le indicazioni), poi il risultato con le azioni
  function box(el,o){if(!el)return;el.classList.add('scrb');el.__o=o;el.__res=null;
    el.innerHTML='<div class="scrr">'+(o.field?'<input class="scri" name="scr-'+o.kind+'" autocomplete="off" placeholder="'+esc(o.field)+'" aria-label="'+esc(o.field)+'">':'')+'<button type="button" class="bt scrgo">'+PEN+esc(o.label||'Chiedi allo Scriba')+'</button></div><span class="scrn"></span><div class="scrout"></div>';
    paintIdle(el);
    const go=async()=>{if(el.__busy)return;const f=el.querySelector('.scri'),n=el.querySelector('.scrn'),out=el.querySelector('.scrout');let inp;try{inp=o.input(f?f.value.trim():'')}catch(e){inp=null}if(!inp)return;
      el.__busy=true;el.classList.add('busy');n.className='scrn wait';n.textContent='Lo Scriba sta scrivendo…';out.innerHTML='';
      try{const r=await ask(o.kind,inp);el.__res=r;n.className='scrn';n.textContent='';show(el,r)}catch(e){n.className='scrn bad';n.textContent=e.message}
      el.__busy=false;el.classList.remove('busy')};
    el.querySelector('.scrgo').addEventListener('click',go);const f=el.querySelector('.scri');if(f)f.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}});
    el.__go=go}
  function show(el,r){const o=el.__o,out=el.querySelector('.scrout');
    let body=o.render?o.render(r):'';if(!body){if(r.battute)body='<ol class="bat">'+r.battute.map(b=>'<li>'+esc(b)+'</li>').join('')+'</ol>'+(r.tono?'<p class="scrn">'+esc(r.tono)+'</p>':'');
      else if(r.nomi)body='<ul>'+r.nomi.map(x=>'<li><b>'+esc(x.nome)+'</b>'+(x.nota?' — '+esc(x.nota):'')+'</li>').join('')+'</ul>';else body=md(r.testo||'')}
    out.innerHTML='<div class="scro"><div class="tx">'+body+'</div>'+
      (r.dal_quaderno.length?'<div class="dq"><b>Viene dal tuo quaderno: controlla che non sia un segreto</b><ul>'+r.dal_quaderno.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+
      (r.inventato.length?'<div class="inv"><b>Inventato dallo Scriba</b><ul>'+r.inventato.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+
      (r.fonti.length?'<div class="src">Fonti:'+r.fonti.map(s=>'<a href="#biblioteca/'+encodeURIComponent(s.id)+'" target="_blank" rel="noopener">'+esc(s.t)+'</a>').join('')+'</div>':'')+
      '<div class="act">'+(o.actions||[]).map((a,i)=>'<button type="button" class="bt'+(i?'':' gold')+'" data-sa="'+i+'">'+esc(a.t)+'</button>').join('')+'<button type="button" class="bt" data-sa="copy">Copia</button><button type="button" class="bt ghost" data-sa="again">Riprova</button><button type="button" class="bt ghost" data-sa="drop">Scarta</button></div></div>';
    out.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.sa;
      if(k==='again'){el.__go();return}if(k==='drop'){out.innerHTML='';el.__res=null;return}
      if(k==='copy'){const t=r.battute?r.battute.join('\n'):r.nomi?r.nomi.map(x=>x.nome+(x.nota?' — '+x.nota:'')).join('\n'):r.testo||'';try{navigator.clipboard.writeText(t);b.textContent='Copiato'}catch(e){}return}
      const a=(o.actions||[])[+k];if(a){a.fn(r);if(a.close!==false)out.innerHTML=''}}))}
  // le immagini: lo Scriba scrive la descrizione in inglese, il ponte su Cloudflare la dipinge
  const small=(src,max)=>new Promise(ok=>{const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.82))};im.onerror=()=>ok(src);im.src=src});
  async function paint(prompt){if(!PONTE)throw new Error('Manca il ponte per le immagini: Biblioteca → Le fonti.');let r;
    try{r=await fetch(PONTE.replace(/\/$/,'')+'/immagine',{method:'POST',headers:{'Content-Type':'application/json','X-Tavolo':table},body:JSON.stringify({prompt:STILE+prompt,seed:Math.floor(Math.random()*1e9)})})}catch(e){throw new Error('Il ponte non risponde: controlla l’indirizzo o la rete.')}
    const j=await r.json().catch(()=>({}));if(!r.ok||!j.img)throw new Error(j.errore||'Il ponte ha risposto '+r.status+'.');return small(j.img,900)}
  function imgBox(el,o){if(!el)return;el.classList.add('scrb');el.__o=o;
    el.innerHTML='<div class="scrr"><input class="scri" name="scr-img-'+(o.tipo||'')+'" autocomplete="off" placeholder="'+esc(o.field||'Indicazioni (facoltative)')+'" aria-label="Indicazioni per l’immagine"><button type="button" class="bt scrgo">'+PEN+esc(o.label||'Crea un’immagine')+'</button></div><span class="scrn"></span><div class="scrout"></div>';
    paintIdle(el);const n=el.querySelector('.scrn'),out=el.querySelector('.scrout');
    const run=async(prompt)=>{if(el.__busy)return;el.__busy=true;el.classList.add('busy');n.className='scrn wait';
      try{let meta=el.__meta;if(!prompt){const inp=o.input(el.querySelector('.scri').value.trim());if(!inp){el.__busy=false;el.classList.remove('busy');n.textContent='';return}
          n.textContent='Lo Scriba descrive l’immagine…';meta=await ask('immagine',Object.assign({tipo:o.tipo||'scena'},inp));prompt=meta.prompt}
        n.textContent='Il ponte dipinge…';const img=await paint(prompt);el.__meta=Object.assign({},meta||{},{prompt});el.__img=img;n.className='scrn';n.textContent='';showImg(el)}
      catch(e){n.className='scrn bad';n.textContent=e.message}el.__busy=false;el.classList.remove('busy')};
    el.__run=run;el.querySelector('.scrgo').addEventListener('click',()=>run(''));el.querySelector('.scri').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();run('')}})}
  function showImg(el){const o=el.__o,m=el.__meta||{},out=el.querySelector('.scrout');
    out.innerHTML='<div class="scro"><img class="scim" alt="'+esc(m.didascalia||'')+'" src="'+el.__img+'">'+(m.didascalia?'<p class="scrn">'+esc(m.didascalia)+'</p>':'')+
      ((m.inventato||[]).length?'<div class="inv"><b>Inventato dallo Scriba</b><ul>'+m.inventato.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'')+
      '<div class="act">'+(o.actions||[]).map((a,i)=>'<button type="button" class="bt'+(i?'':' gold')+'" data-sa="'+i+'">'+esc(a.t)+'</button>').join('')+
      '<button type="button" class="bt" data-sa="again">Rifai</button><button type="button" class="bt ghost" data-sa="edit">Ritocca la descrizione</button><button type="button" class="bt ghost" data-sa="drop">Scarta</button></div>'+
      '<div class="scped" hidden><textarea class="scpt" aria-label="Descrizione per il disegno, in inglese">'+esc(m.prompt||'')+'</textarea><button type="button" class="bt" data-sa="redo">Rifai con questa descrizione</button></div></div>';
    out.querySelectorAll('[data-sa]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.sa;
      if(k==='again'){el.__run(m.prompt);return}if(k==='drop'){out.innerHTML='';return}
      if(k==='edit'){out.querySelector('.scped').hidden=false;out.querySelector('.scpt').focus();return}
      if(k==='redo'){el.__run(out.querySelector('.scpt').value.trim());return}
      const a=(o.actions||[])[+k];if(a){a.fn(el.__img,m);b.textContent='Fatto';b.disabled=true}}))}
  window.__scriba={ask,prova,box,imgBox,paint,ready:()=>!!KEY,ponte:()=>PONTE};
}
