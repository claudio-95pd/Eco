// Che posto è: dal nome e dal tipo della voce del Codex si ricava l'insegna, uguale sulla mappa disegnata e su Dorea in 3D.
// Si guarda solo quello che la voce mostra (nome, tipo, sezione): gli appunti segreti del master non cambiano mai l'insegna. Il master può sceglierne un'altra (campo sg).
import {icon, kindIcon} from './codex.js';
import {gi, G} from './icone.js';
import {M} from './icone-mappa.js';
for (const k in M) G[`p_${k}`] = M[k];
// [chiave, nome, icona, parole nel nome della voce]
export const INSEGNE = [
  ['locanda', 'Locanda o taverna', 'locanda', /\b(locand|tavern|osteri|birreri|bettol|trattori|cantin|ostell|alberg|ristor)/],
  ['cantiere', 'Cantiere delle barche', 'p_cantiere', /\b(ascia|cantier|carpentier\w* naval|barcaiol|calafat)/],
  ['legno', 'Falegname', 'p_legno', /\b(falegnam|segheri|carpent|ebanist|mobili|bottai|liutai|legnam|taglialegna)/],
  ['fabbro', 'Fabbro o armaiolo', 'bottega', /\b(fabbr|fucin|forgi|armaiol|armeri|armi\b|corazz|maniscalc|metall|ferrament)/],
  ['molo', 'Moli e porto', 'p_molo', /\b(mol[oi]\b|porto\b|porticciol|pontil|attracc|banchin|darsen|traghett|imbarc)/],
  ['pesce', 'Pesca e pesce', 'p_pesce', /\b(pesc|ittic|ostric)/],
  ['stalla', 'Stalle e carri', 'stalla', /\b(stall[ae]|scuderi|cavall|carovan|carrett|diligenz|allevator)/],
  ['forno', 'Forno e dolci', 'p_forno', /\b(forn[oai]|panett|panific|pasticc|mugnai|biscott)/],
  ['macello', 'Macelleria', 'p_macello', /\b(macell|beccai|norcin|salum|carni\b)/],
  [
    'erbe',
    'Erbe, pozioni e cure',
    'erbe',
    /\b(erb[oe]|alchim|pozion|elixir|elisir|speziar|spezie|farmac|guarit|cerusic|medic[oi]|infermer|ospedal|lazzarett|botanic|serra\b)/
  ],
  [
    'magia',
    'Magia e oggetti strani',
    'magia',
    /\b(mag[oai]\b|magic|magh[ei]|arcan|incant|stregon|streg[ah]|indovin|veggent|cartomant|occult|reliqu|cristall|astrolog)/
  ],
  [
    'sarto',
    'Sarto e stoffe',
    'ago',
    /\b(sart|stoff|tessut|tessitor|tessitric|abit[oi]\b|vestit|modist|cappell|calzol|concer|pellett|tintor)/
  ],
  ['libri', 'Libri e sapere', 'p_libri', /\b(libr[iae]|bibliotec|archivi|scriban|tipograf|scuol|accadem|universit|cartograf|studi[oa]\b)/],
  ['soldi', 'Banca, gioielli e scambi', 'p_soldi', /\b(banc[ah]|cambi|usurai|prestit|pegn|gioiell|oref|orafo|dogan|mercanti|tesor)/],
  ['teatro', 'Teatro e musica', 'CAR', /\b(teatr|music|bard[oi]|arena\b|circ[oh]|spettacol|bordell|cort?igian|bisc[ah]|gioco d|casin[oò])/],
  ['cimitero', 'Cimitero', 'p_cimitero', /\b(cimiter|tomb[ae]|sepolcr|camposanto|mausole|ossari|becchin)/],
  ['cripta', 'Cripte e sotterranei', 'p_cripta', /\b(cript|catacomb|sotterrane|fogn|cunicol|dungeon)/],
  [
    'tempio',
    'Chiesa o tempio',
    'p_tempio',
    /\b(cattedral|chies|tempi[oe]|santuar|cappella|monaster|convent|abbazi|basilic|altar|sagrest|canonic|padre\b.*\bcasa|confratern)/
  ],
  ['porta', 'Porte e bastioni', 'p_porta', /\b(bastion|mur[ae]\b|porta (nord|sud|est|ovest|della|di|del)\b|cancell|barbacan)/],
  [
    'guardia',
    'Torri e guardie',
    'p_guardia',
    /\b(torr[ei]|torrion|guardi[ae]|caserm|prigion|carcer|forte\b|fortezz|castell|vedett|milizi|sceriff|gendarm|faro\b)/
  ],
  ['piazza', 'Piazza o mercato', 'p_piazza', /\b(piazz|largo\b|mercat|fontan|pozz[oi]\b|statua|monument)/],
  ['ponte', 'Ponte', 'p_ponte', /\bpont[ei]\b/],
  ['campi', 'Campi e fattorie', 'p_campi', /\b(fattori|camp[oi]\b|mulin|cascin|podere|vign|frutteto|granai|fienil|orti?\b)/],
  ['bosco', 'Bosco', 'p_bosco', /\b(forest|bosc|selv[ae]|radur|alber[oi]\b|quercia)/],
  ['acqua', 'Lago o fiume', 'p_acqua', /\b(lag[oh]|fium|palud|canneto|riva\b|spiaggi|ruscell|torrent|cascat|isol[ae])/],
  [
    'covo',
    'Grotta, covo o rovina',
    'p_covo',
    /\b(grott|cavern|covo\b|tan[ae]\b|rovin|rifugio|nascondigli|minier|magazzin.*abbandon|ruder)/
  ],
  ['casa', 'Casa o palazzo', 'p_casa', /\b(cas[ae]\b|vill[ae]\b|palazz|resident|dimor|tenut|municip|stanz[ae])/],
  ['quartiere', 'Quartiere o strada', 'p_quartiere', /\b(quartier|via\b|vicol|borg|citt[aà]|dorea|villagg|rion[ei]|colli?n|strad[ae]\b)/],
  ['bottega', 'Bottega artigiana', 'p_bottega', /\b(botteg|laborator|artigian|officin)/],
  ['negozio', 'Negozio', 'negozio', /\b(negozi|empori|rigatt|mercer|vendit|spaccio)/]
];
// queste valgono solo se il nome non dice di meglio: «Bottega del falegname» è un falegname
const LARGHE = new Set(['casa', 'quartiere', 'bottega', 'negozio']);
// e in un negozio questi dicono solo dove sta: «Emporio della Riva» non è un lago
const DOVE = new Set(['acqua', 'bosco', 'ponte', 'piazza', 'porta', 'campi', 'quartiere', 'casa', 'covo', 'guardia']);
const PER = {negozio: 'negozio', locanda: 'locanda', bottega: 'bottega', servizi: 'servizi', altro: 'cartello'},
  CAT = {
    luoghi: 'cartello',
    attivita: 'negozio',
    missioni: 'missione',
    personaggi: 'persona',
    fazioni: 'fazione',
    mostri: 'pericolo',
    oggetti: 'oggetto',
    fede: 'tempio',
    altro: 'cartello'
  },
  ALTRE = {
    servizi: 'servizi',
    missione: 'missioni',
    persona: 'personaggi',
    fazione: 'fazioni',
    pericolo: 'mostri',
    oggetto: 'oggetti',
    cartello: 'p_cartello'
  };
const BY = new Map(INSEGNE.map(v => [v[0], v])),
  nudo = t =>
    String(t || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[’'`]/g, ' ');
// la chiave dell'insegna di una voce: scelta dal master, poi il nome, poi la sezione, poi il tipo, poi la categoria
export function insegna(e) {
  if (!e) return 'cartello';
  if (e.sg && BY.has(e.sg)) return e.sg;
  const c = e.c,
    cerca = t => {
      const s = nudo(t);
      if (!s) return '';
      let best = '',
        bi = 1e9;
      for (const [k, , , re] of INSEGNE) {
        const m = re.exec(s),
          i = m ? m.index + (c === 'attivita' && DOVE.has(k) ? 2e4 : LARGHE.has(k) ? 1e4 : 0) : 1e9;
        if (i < bi) {
          bi = i;
          best = k;
        }
      }
      return best;
    };
  if (c === 'missioni' || c === 'mostri' || c === 'oggetti' || c === 'fazioni' || c === 'personaggi') return CAT[c];
  const tp = PER[String(e.tp || '').toLowerCase()];
  // «Alla Torre Storta» segnata come Locanda resta una locanda
  if (c === 'attivita' && tp === 'locanda') return tp;
  const n = cerca(e.t);
  if (c === 'attivita' && DOVE.has(n) && tp) return tp;
  return n || (c === 'attivita' ? tp || cerca(e.tp) || cerca(e.g) : cerca(e.tp) || cerca(e.g)) || CAT[c] || 'cartello';
}
export const iconaInsegna = (k, e) => {
  const v = BY.get(k),
    n = v ? v[2] : ALTRE[k];
  return n && G[n] ? gi(n, 'ci') : icon(e ? kindIcon(e) : 'luoghi');
};
