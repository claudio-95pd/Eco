// le condizioni e gli stati degli scontri: regole in breve (le stesse delle schede), icone e incantesimi più comuni.
// Una condizione su chi combatte vive in scontro/stato.order[].cd come {i,c,n?,ts?:{ab,cd},fi?,sk?,co?,dm?,src?,p?,at}:
// n = round che restano (scendono alla fine del suo turno); ts = tiro salvezza alla fine del suo turno;
// fi = finisce alla fine del prossimo turno di quell'id (sk: salta il turno in corso); co = dipende dalla concentrazione di quell'id;
// dm = finisce se subisce danni; src = l'incantesimo o la capacità; p = mandata alla scheda del personaggio.
export const CONDS=[
 ['Accecato','Svantaggio ai tiri per colpire; chi lo attacca ha vantaggio. Fallisce le prove che richiedono la vista.'],
 ['Affascinato','Non può attaccare chi l’ha affascinato né colpirlo con effetti dannosi; chi l’ha affascinato ha vantaggio nelle prove sociali con lui.'],
 ['Afferrato','Velocità 0.'],
 ['Assordato','Fallisce le prove che richiedono l’udito.'],
 ['Avvelenato','Svantaggio ai tiri per colpire e alle prove di caratteristica.'],
 ['Incapacitato','Niente azioni né reazioni.'],
 ['Invisibile','Vantaggio ai tiri per colpire; chi lo attacca ha svantaggio.'],
 ['Paralizzato','Incapacitato, non si muove né parla. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio e i colpi entro 1,5 m sono critici.'],
 ['Pietrificato','Incapacitato. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio. Resistenza a tutti i danni.'],
 ['Prono','Svantaggio ai tiri per colpire. Chi lo attacca entro 1,5 m ha vantaggio, da più lontano svantaggio. Rialzarsi costa metà del movimento.'],
 ['Spaventato','Svantaggio alle prove e ai tiri per colpire finché vede la fonte della paura; non può avvicinarsi a lei.'],
 ['Stordito','Incapacitato, non si muove e parla a fatica. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio.'],
 ['Trattenuto','Velocità 0. Svantaggio ai tiri per colpire e ai TS su Destrezza; chi lo attacca ha vantaggio.'],
 ['Privo di sensi','Incapacitato e prono, lascia cadere ciò che tiene. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio e i colpi entro 1,5 m sono critici.']
];
// stati che non sono condizioni del manuale ma tornano spesso
export const STATI=[
 ['Concentrazione','Se subisce danni: TS su Costituzione con CD 10 o metà del danno, se è più alta. Se fallisce, l’effetto finisce.'],
 ['Benedetto','Aggiunge 1d4 ai tiri per colpire e ai tiri salvezza.'],
 ['Anatema','Sottrae 1d4 ai tiri per colpire e ai tiri salvezza.'],
 ['Marchiato','Chi l’ha marchiato gli infligge danni extra e lo trova più facilmente.']
];
export const SHEET=new Set(CONDS.map(c=>c[0]));
export const RULE={};CONDS.concat(STATI).forEach(c=>{RULE[c[0]]=c[1]});
export const AB=[['for','Forza'],['des','Destrezza'],['cos','Costituzione'],['int','Intelligenza'],['sag','Saggezza'],['car','Carisma']];
export const ABN={};AB.forEach(a=>{ABN[a[0]]=a[1]});
// incantesimi e capacità che mettono condizioni (regole 2014): riempiono condizioni, durata e tiro salvezza
export const PRESET=[
 {n:'Blocca Persone',c:['Paralizzato'],r:10,ts:'sag',co:1},
 {n:'Trama Ipnotica',c:['Affascinato','Incapacitato'],r:10,co:1,dm:1},
 {n:'Sonno',c:['Privo di sensi'],r:10,dm:1},
 {n:'Intralciare',c:['Trattenuto'],r:10,co:1},
 {n:'Risata Incontenibile di Tasha',c:['Prono','Incapacitato'],r:10,ts:'sag',co:1},
 {n:'Paura',c:['Spaventato'],r:10,co:1},
 {n:'Cecità/Sordità',c:['Accecato'],r:10,ts:'cos'},
 {n:'Comando',c:['Prono']},
 {n:'Colpo Stordente',c:['Stordito'],fi:1},
 {n:'Benedizione',c:['Benedetto'],r:10,co:1},
 {n:'Anatema',c:['Anatema'],r:10,co:1},
 {n:'Marchio del Cacciatore',c:['Marchiato'],co:1}
];
// icone a tratto, 24×24
const P={
 'Accecato':'<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/><path d="M4 4l16 16"/>',
 'Affascinato':'<path d="M12 20s-7.5-4.6-7.5-10.2A4.1 4.1 0 0 1 12 7.4a4.1 4.1 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
 'Afferrato':'<path d="M7.5 12V6.5a1.5 1.5 0 0 1 3 0V11M10.5 10.5V4.8a1.5 1.5 0 0 1 3 0V10.5M13.5 10.5V6a1.5 1.5 0 0 1 3 0v5M16.5 11V8.5a1.5 1.5 0 0 1 3 0V14c0 4-3 7-7 7-3 0-5-1.6-6.2-4.4L4.6 13.2a1.5 1.5 0 0 1 2.7-1.3L8.5 14"/>',
 'Assordato':'<path d="M4 9.5h3.6L12.5 5v14l-4.9-4.5H4z"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5"/>',
 'Avvelenato':'<path d="M12 3.5s6 6.6 6 10.6a6 6 0 0 1-12 0c0-4 6-10.6 6-10.6z"/><circle cx="10" cy="14.5" r="1.4"/><circle cx="14" cy="16.6" r="0.9"/>',
 'Incapacitato':'<circle cx="12" cy="12" r="8.5"/><path d="M6 18L18 6"/>',
 'Invisibile':'<circle cx="12" cy="8" r="3.4" stroke-dasharray="2.6 2.4"/><path d="M5 20.5c.8-4 3.6-6.4 7-6.4s6.2 2.4 7 6.4" stroke-dasharray="2.6 2.4"/>',
 'Paralizzato':'<path d="M13.5 2.5L5 13.5h6.2l-1.4 8 8.7-11.2h-6.3z"/>',
 'Pietrificato':'<path d="M3 19l3.6-8.6L12 5.5l6 2.8L21 19z"/><path d="M12 5.5l-1.2 5.3 3 2.6-.8 3.4"/>',
 'Prono':'<circle cx="5.2" cy="14.5" r="2.2"/><path d="M8.5 15.5H21M11.5 15.5l2.6-3.6h4.2"/>',
 'Spaventato':'<path d="M12 3.5l9.5 16.5h-19z"/><path d="M12 10v4.6M12 17.2v.4"/>',
 'Stordito':'<path d="M12 3l1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7z"/><path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8zM5 15.5l.6 1.5 1.5.6-1.5.6L5 19.7l-.6-1.5-1.5-.6 1.5-.6z"/>',
 'Trattenuto':'<path d="M9.6 14.4l-2.4 2.4a3.2 3.2 0 0 1-4.5-4.5l2.4-2.4a3.2 3.2 0 0 1 4.5 0M14.4 9.6l2.4-2.4a3.2 3.2 0 0 1 4.5 4.5l-2.4 2.4a3.2 3.2 0 0 1-4.5 0M8.8 15.2l6.4-6.4"/>',
 'Privo di sensi':'<path d="M4.5 6h6l-6 7h6M13.5 11h6l-6 7h6"/>',
 'Concentrazione':'<path d="M12 3l7 9-7 9-7-9z"/>',
 'Benedetto':'<path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M18.7 5.3l-2.8 2.8M8.1 15.9l-2.8 2.8"/><circle cx="12" cy="12" r="3"/>',
 'Anatema':'<path d="M12 4v13M6.5 11.5L12 17l5.5-5.5"/><path d="M5 20.5h14"/>',
 'Marchiato':'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4.5M12 17.5V22M2 12h4.5M17.5 12H22"/>'
};
const COL={'Avvelenato':'#8fd18f','Affascinato':'#c9a2f0','Spaventato':'#c9a2f0','Concentrazione':'#8cc8f0','Benedetto':'#e3c77a','Marchiato':'#f0b06b','Invisibile':'#b9c6d6'};
export const colOf=c=>COL[c]||(RULE[c]?'#ef8f7f':'#cfc7b4');
export const icon=(c,sz)=>'<svg viewBox="0 0 24 24" width="'+(sz||16)+'" height="'+(sz||16)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(P[c]||'<circle cx="12" cy="12" r="4.5"/>')+'</svg>';
// come scrivere la durata, per chi guarda: mai la CD
export function durTxt(x,nameOf,withDc){const o=[];if(x.n)o.push(x.n===1?'ancora 1 round':'ancora '+x.n+' round');
  if(x.ts)o.push('TS su '+(ABN[x.ts.ab]||'')+(withDc&&x.ts.cd?' CD '+x.ts.cd:'')+' a fine turno');
  if(x.fi)o.push('fino alla fine del prossimo turno di '+nameOf(x.fi));
  if(x.co)o.push('dura finché '+nameOf(x.co)+' si concentra');
  if(x.dm)o.push('finisce se subisce danni');
  return o.join(' · ')}
