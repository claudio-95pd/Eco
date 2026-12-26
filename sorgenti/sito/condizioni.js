import {G, gi} from './icone.js';
// le condizioni e gli stati degli scontri: regole in breve (le stesse delle schede), icone e incantesimi più comuni.
// Una condizione su chi combatte vive in scontro/stato.order[].cd come {i,c,n?,ts?:{ab,cd},fi?,sk?,co?,dm?,src?,p?,at}:
// n = round che restano (scendono alla fine del suo turno); ts = tiro salvezza alla fine del suo turno;
// fi = finisce alla fine del prossimo turno di quell'id (sk: salta il turno in corso); co = dipende dalla concentrazione di quell'id;
// dm = finisce se subisce danni; src = l'incantesimo o la capacità; p = mandata alla scheda del personaggio.
export const CONDS = [
  ['Accecato', 'Svantaggio ai tiri per colpire; chi lo attacca ha vantaggio. Fallisce le prove che richiedono la vista.'],
  [
    'Affascinato',
    'Non può attaccare chi l’ha affascinato né colpirlo con effetti dannosi; chi l’ha affascinato ha vantaggio nelle prove sociali con lui.'
  ],
  ['Afferrato', 'Velocità 0.'],
  ['Assordato', 'Fallisce le prove che richiedono l’udito.'],
  ['Avvelenato', 'Svantaggio ai tiri per colpire e alle prove di caratteristica.'],
  ['Incapacitato', 'Niente azioni né reazioni.'],
  ['Invisibile', 'Vantaggio ai tiri per colpire; chi lo attacca ha svantaggio.'],
  [
    'Paralizzato',
    'Incapacitato, non si muove né parla. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio e i colpi entro 1,5 m sono critici.'
  ],
  ['Pietrificato', 'Incapacitato. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio. Resistenza a tutti i danni.'],
  [
    'Prono',
    'Svantaggio ai tiri per colpire. Chi lo attacca entro 1,5 m ha vantaggio, da più lontano svantaggio. Rialzarsi costa metà del movimento.'
  ],
  ['Spaventato', 'Svantaggio alle prove e ai tiri per colpire finché vede la fonte della paura; non può avvicinarsi a lei.'],
  ['Stordito', 'Incapacitato, non si muove e parla a fatica. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio.'],
  ['Trattenuto', 'Velocità 0. Svantaggio ai tiri per colpire e ai TS su Destrezza; chi lo attacca ha vantaggio.'],
  [
    'Privo di sensi',
    'Incapacitato e prono, lascia cadere ciò che tiene. Fallisce i TS su Forza e Destrezza; chi lo attacca ha vantaggio e i colpi entro 1,5 m sono critici.'
  ]
];
// stati che non sono condizioni del manuale ma tornano spesso
export const STATI = [
  ['Concentrazione', 'Se subisce danni: TS su Costituzione con CD 10 o metà del danno, se è più alta. Se fallisce, l’effetto finisce.'],
  ['Benedetto', 'Aggiunge 1d4 ai tiri per colpire e ai tiri salvezza.'],
  ['Anatema', 'Sottrae 1d4 ai tiri per colpire e ai tiri salvezza.'],
  ['Marchiato', 'Chi l’ha marchiato gli infligge danni extra e lo trova più facilmente.']
];
export const SHEET = new Set(CONDS.map(c => c[0]));
export const RULE = {};
CONDS.concat(STATI).forEach(c => {
  RULE[c[0]] = c[1];
});
export const AB = [
  ['for', 'Forza'],
  ['des', 'Destrezza'],
  ['cos', 'Costituzione'],
  ['int', 'Intelligenza'],
  ['sag', 'Saggezza'],
  ['car', 'Carisma']
];
export const ABN = {};
AB.forEach(a => {
  ABN[a[0]] = a[1];
});
// incantesimi e capacità che mettono condizioni (regole 2014): riempiono condizioni, durata e tiro salvezza
export const PRESET = [
  {n: 'Blocca Persone', c: ['Paralizzato'], r: 10, ts: 'sag', co: 1},
  {n: 'Trama Ipnotica', c: ['Affascinato', 'Incapacitato'], r: 10, co: 1, dm: 1},
  {n: 'Sonno', c: ['Privo di sensi'], r: 10, dm: 1},
  {n: 'Intralciare', c: ['Trattenuto'], r: 10, co: 1},
  {n: 'Risata Incontenibile di Tasha', c: ['Prono', 'Incapacitato'], r: 10, ts: 'sag', co: 1},
  {n: 'Paura', c: ['Spaventato'], r: 10, co: 1},
  {n: 'Cecità/Sordità', c: ['Accecato'], r: 10, ts: 'cos'},
  {n: 'Comando', c: ['Prono']},
  {n: 'Colpo Stordente', c: ['Stordito'], fi: 1},
  {n: 'Benedizione', c: ['Benedetto'], r: 10, co: 1},
  {n: 'Anatema', c: ['Anatema'], r: 10, co: 1},
  {n: 'Marchio del Cacciatore', c: ['Marchiato'], co: 1}
];
const COL = {
  Avvelenato: '#8fd18f',
  Affascinato: '#c9a2f0',
  Spaventato: '#c9a2f0',
  Concentrazione: '#8cc8f0',
  Benedetto: '#e3c77a',
  Marchiato: '#f0b06b',
  Invisibile: '#b9c6d6'
};
export const colOf = c => COL[c] || (RULE[c] ? '#ef8f7f' : '#cfc7b4');
const IC = {'Privo di sensi': 'svenuto'};
export const icon = (c, sz) => {
  const n = IC[c] || String(c).toLowerCase();
  return gi(G[n] ? n : 'altro', '', sz || 16);
};
// come scrivere la durata, per chi guarda: mai la CD
export function durTxt(x, nameOf, withDc) {
  const o = [];
  if (x.n) o.push(x.n === 1 ? 'ancora 1 round' : `ancora ${x.n} round`);
  if (x.ts) o.push(`TS su ${ABN[x.ts.ab] || ''}` + (withDc && x.ts.cd ? ` CD ${x.ts.cd}` : '') + ' a fine turno');
  if (x.fi) o.push(`fino alla fine del prossimo turno di ${nameOf(x.fi)}`);
  if (x.co) o.push(`dura finché ${nameOf(x.co)} si concentra`);
  if (x.dm) o.push('finisce se subisce danni');
  return o.join(' · ');
}
