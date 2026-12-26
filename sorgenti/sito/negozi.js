// i negozi: chi ci sta dietro, che cosa vende e a quanto. La merce viene dall'elenco degli oggetti (oggetti.js) con i prezzi del documento ufficiale;
// piatti e misture dal manuale di Eco. Insegne, prezzi di piatti, misture e oggetti magici sono proposte dell'app.
import * as OG from './oggetti.js';
import * as MG from './incanti.js';
import {purseTxt} from './inventario.js';
const W = s => s.trim().split(/\s*\|\s*/);
// k, nome, icona, chi c'è dietro (m|f), che tipo di voce diventa nel Codex, insegne
export const TIPI = [
  [
    'locanda',
    'Locanda',
    'locanda',
    'oste|ostessa',
    'Locanda',
    W(
      'Il Remo Storto | Alla Quinta Torre | La Lanterna Sempiterna | Il Luccio Addormentato | Le Due Campane | Al Vescovo Assetato | La Nebbia Buona | Il Cane di Rivié | Alla Rete Asciutta | Il Gigante Seduto'
    )
  ],
  [
    'emporio',
    'Emporio',
    'attivita',
    'bottegaio|bottegaia',
    'Negozio',
    W(
      'Tutto e Subito | Da Capo a Piedi | Emporio della Diga | La Bilancia Dritta | Corde e Conforti | Il Sacco Pieno | Prima di Partire | Ferramenta e Buonsenso'
    )
  ],
  [
    'fabbro',
    'Fabbro',
    'bottega',
    'fabbro|fabbra',
    'Bottega',
    W(
      'L’Incudine Fredda | Ferro e Pazienza | Il Martello di Gola | La Terza Tempra | Chiodi e Corone | Il Mantice | Filo Doppio | La Fucina del Ponte'
    )
  ],
  [
    'erbe',
    'Erborista',
    'erbe',
    'speziale|speziale',
    'Negozio',
    W(
      'La Foglia Lacrima | Radici e Rimedi | Il Mortaio | L’Erba del Giorno Dopo | Tre Gocce | La Serra di Sotto | Amaro ma Giusto | Il Calderone Piccolo'
    )
  ],
  [
    'sarto',
    'Sarto e conciatore',
    'ago',
    'sarto|sarta',
    'Bottega',
    W(
      'Punto e a Capo | L’Ago Dritto | La Quarta Taglia | Pelle e Panno | Il Rammendo Onesto | Il Bottone Perduto | Orlo Doppio | Dal Collo in Giù'
    )
  ],
  [
    'libri',
    'Libri e carte',
    'manuale',
    'libraio|libraia',
    'Negozio',
    W(
      'La Pagina Strappata | Inchiostro e Candele | Il Segnalibro | Carta Canta | La Mappa Sbagliata | Il Dorso Rosso | Note a Margine | Vecchi Titoli'
    )
  ],
  [
    'usato',
    'Rigattiere',
    'negozio',
    'rigattiere|rigattiera',
    'Negozio',
    W('Seconda Vita | Quel Che Resta | La Soffitta | Cose di Altri | Il Cassetto | Non Chiedere | Tutto Usato | La Roba Buona')
  ],
  [
    'arcano',
    'Bottega dell’arcano',
    'magie',
    'mercante di amuleti|mercante di amuleti',
    'Bottega',
    W(
      'Il Sesto Cerchio | La Scintilla | Non Toccare | Il Cassetto Chiuso a Chiave | Focus e Altri Guai | Sotto la Polvere | La Pietra Tiepida | Cenere e Argento'
    )
  ],
  [
    'orafo',
    'Orafo',
    'oggetti',
    'orafo|orafa',
    'Bottega',
    W('Il Castone | Oro Vero | La Lente | Pietre e Promesse | Il Punzone | La Perla Nera | Carato | Lo Scrigno')
  ],
  [
    'stalla',
    'Stalla e carri',
    'stalla',
    'stalliere|stalliera',
    'Servizi',
    W(
      'Il Ferro di Cavallo | Quattro Zoccoli | Biada e Paglia | La Ruota Tonda | Il Mulo Contento | Alla Staffa | La Bardatura | Briglia Sciolta'
    )
  ]
];
export const LUOGHI = [
  ['villaggio', 'In un villaggio', 50, 0],
  ['citta', 'In città', 500, 1],
  ['capitale', 'In una capitale', 1e9, 2]
];
// chi vende per strada: come si chiama il mestiere, chi è (m|f), le insegne. La carovana porta un po' di tutto ed esiste solo così
const STRADA = {
  locanda: [
    'Cucina ambulante',
    'cuoco di strada|cuoca di strada',
    W('La Pentola che Cammina | Brodo e Strada | Il Carro del Fumo | Due Ruote e un Mestolo')
  ],
  emporio: ['Merciaio ambulante', 'merciaio|merciaia', W('Il Sacco Lungo | Di Porta in Porta | Cassetta e Cordino | Tutto sul Mulo')],
  fabbro: ['Fabbro di strada', 'arrotino|arrotina', W('Mola e Martello | Il Filo che Torna | Ferri in Cammino | L’Incudine sul Carro')],
  erbe: ['Erborista di passaggio', 'erborista|erborista', W('La Gerla Verde | Radici di Strada | Tre Boccette | L’Unguento del Viandante')],
  sarto: ['Pellaio e stracciaio', 'stracciaio|stracciaia', W('Pezze e Pelli | Il Filo Lungo | Stoffe da Lontano | La Toppa')],
  libri: [
    'Libraio girovago',
    'libraio girovago|libraia girovaga',
    W('Fogli Volanti | Almanacchi e Bugie | Il Carro delle Carte | Storie a Peso')
  ],
  usato: ['Rigattiere con la carretta', 'rigattiere|rigattiera', W('Roba d’Altri Paesi | La Carretta Storta | Senza Domande | Il Baratto')],
  arcano: [
    'Mercante di curiosità',
    'mercante di curiosità|mercante di curiosità',
    W('Il Baule Sigillato | Cose che Brillano | Non Aprite il Terzo | La Tenda Blu')
  ],
  orafo: [
    'Orafo viaggiatore',
    'orafo viaggiatore|orafa viaggiatrice',
    W('La Valigetta | Oro in Cammino | Pietre di Passo | La Lente Appesa')
  ],
  stalla: [
    'Mercante di bestie',
    'mercante di cavalli|mercante di cavalli',
    W('Zoccoli al Seguito | La Mandria di Passo | Il Morso d’Argento | Denti Buoni')
  ],
  carovana: [
    'Carovana',
    'capocarovana|capocarovana',
    W('La Lunga Fila | Sei Carri | Vento alle Spalle | Da Mare a Monte | I Campanelli | La Ruota di Scorta')
  ]
};
const VIAGGIA = W(
    'Un carro coperto tirato da due muli | A piedi, con una gerla carica fin sopra la testa | Una carretta a mano che cigola | Un mulo carico fino alle orecchie | Una chiatta legata alla riva | Un carrozzone dipinto di due colori diversi | Due cani che tirano un carretto basso | Un cavallo vecchio che conosce la strada meglio di tutti'
  ),
  VIAGGIANO = W(
    'Sei carri in fila e una dozzina di persone | Quattro carri, due guardie e un cuoco | Muli legati in lunga fila, con i campanelli al collo | Tre famiglie sullo stesso convoglio | Carri vuoti all’andata, pieni al ritorno: questo è il ritorno'
  ),
  INCONTRO = W(
    'A un bivio, con il fuoco già acceso | Al guado, in attesa che l’acqua scenda | Sotto un ponte, per la pioggia | In piazza, il giorno di mercato | Fuori dalle mura, perché dentro si paga il posto | Accanto a una ruota rotta | In un casolare vuoto, per passare la notte | Lungo la strada, in senso contrario al vostro | Al molo, prima che faccia giorno'
  ),
  RESTA = W(
    'Riparte all’alba | Resta finché non smette di piovere | Due giorni, poi chissà | Se ne va appena vede una divisa | Finché non ha venduto un terzo della merce | Aspetta qualcuno che è in ritardo'
  ),
  PATTO = W(
    'Accetta anche baratti: valuta la roba a metà prezzo. | Se gli date una mano con l’asse rotto, toglie qualcosa dal conto. | Paga bene le notizie sulla strada che avete fatto. | Cerca una scorta fino al prossimo paese. | Compra quello che trovate nelle rovine, senza fare domande. | Vorrebbe che portaste una lettera: il prezzo scende se accettate. | Ha una cassa che non apre davanti a nessuno. | Vende solo dopo aver mangiato insieme.'
  );
const MODI = [
  [0.9, 'a buon prezzo', 3],
  [1, 'al prezzo giusto', 5],
  [1.2, 'caro', 3],
  [1.5, 'carissimo', 1]
];
// un prezzo è un numero di monete di rame: 1 oro = 10 argento = 100 rame
const K = {mo: 100, ma: 10, mr: 1, oro: 100, argento: 10, rame: 1};
const inRame = t => {
  const m = /([\d.]+)(?:,(\d))? (mo|ma|mr|oro|argento|rame)\b/.exec(String(t || ''));
  return m ? Math.round((+m[1].replace(/\./g, '') + (m[2] ? +m[2] / 10 : 0)) * K[m[3]]) : 0;
};
export const tondo = t => {
  t = Math.max(1, Math.round(t));
  for (const [s, p] of [
    [1e5, 5e3],
    [1e4, 500],
    [1e3, 100],
    [300, 50],
    [100, 10],
    [20, 5]
  ])
    if (t >= s) return Math.round(t / p) * p;
  return t;
};
export const scritto = t => {
  const o = Math.floor(t / 100),
    a = Math.floor((t % 100) / 10),
    r = t % 10,
    l = [];
  if (o) l.push(o.toLocaleString('it-IT', {useGrouping: 'always'}) + ' oro');
  if (a) l.push(`${a} argento`);
  if (r) l.push(`${r} rame`);
  return l.join(' e ') || 'niente';
};
// quello che esce dalla cassa per pagare, con il resto: null se non basta. p: [rame,argento,oro,imperio]
export function paga(p, T) {
  const c = p.map(x => +x || 0);
  if (c[0] + c[1] * 10 + c[2] * 100 < T) return null;
  let o = Math.min(c[2], Math.floor(T / 100));
  T -= o * 100;
  let a = Math.min(c[1], Math.floor(T / 10));
  T -= a * 10;
  const r = Math.min(c[0], T);
  T -= r;
  while (T > 0) {
    if (c[1] > a) {
      a++;
      T -= 10;
    } else {
      o++;
      T -= 100;
    }
  }
  const re = -T;
  return [-r + (re % 10), -a + Math.floor(re / 10), -o, 0];
}
export function apri({G, PG, esc, R, uno, forse, tira, pesato, chiunque, dico, again, X, short, getKey, draw}) {
  let N = null,
    tipo = '',
    luogo = 'citta',
    pop = '',
    cassa = true,
    sconto = false;
  const J = t => TIPI.find(x => x[0] === t) || ['carovana', 'Carovana', 'missioni', '', 'Negozio', []],
    che = () => (N.st ? STRADA[N.t][0] : J(N.t)[1]),
    riga = n => OG.ready().find(o => o.n === n);
  const mischia = l => {
    l = l.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = R(i + 1);
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  };
  const alcuni = (l, n) => mischia(l).slice(0, Math.max(0, n));
  // ---- la merce
  const roba = (o, x) => o && Object.assign({o, n: o.n, b: o.b, p: inRame(OG.prezzo(o.i)), q: 1}, x);
  const MAGIA = {0: [40, 90], 1: [180, 420], 2: [1500, 3500]};
  const magico = (o, x) => {
    const c = o.i.c === 'pozioni' || o.i.c === 'pergamene' ? 0.5 : 1,
      [a, b] = MAGIA[o.r];
    return roba(
      o,
      Object.assign(
        {
          p:
            o.i.o === 'mio' && o.i.pz
              ? inRame(OG.prezzo(o.i))
              : o.n === 'Pozione di guarigione'
                ? 5000
                : Math.round((a + R(b - a + 1)) * c) * 100,
          mg: 1
        },
        x
      )
    );
  };
  function pergamena(max) {
    const l = MG.ready().filter(s => s.l <= max && !s.br);
    const s = uno(l);
    return {
      n: `Pergamena magica: ${s.n.toLowerCase()}`,
      b: (s.l ? `${s.l}° livello` : 'Trucchetto') + `. ${MG.breve(s)}`,
      p: [30, 60, 150, 300, 900][s.l] * 100,
      q: 1,
      mg: 1,
      d:
        `Contiene l’incantesimo «${s.n.toLowerCase()}» (` +
        (s.l ? `${s.l}° livello` : 'trucchetto') +
        '). Chi lo ha nella lista della sua classe lo legge e lo lancia; poi la pergamena si consuma.'
    };
  }
  function merce(t, L, rg, mxS) {
    const mx = (mxS || LUOGHI[L][2]) * 100,
      D = OG.inGiro(),
      base = D.filter(o => o.r === -1),
      q = () => 1 + R(3),
      da = (f, n) =>
        alcuni(
          base.filter(o => f(o) && inRame(OG.prezzo(o.i)) <= mx),
          n
        ).map(o => roba(o, {q: q()})),
      nomi = l =>
        l
          .map(n => {
            const o = riga(n);
            return o && (o.r >= 0 ? magico(o, {mg: 0, q: q()}) : roba(o, {q: q() + 1}));
          })
          .filter(Boolean),
      dot = o => o.i.c === 'dotazioni' && !o.i.z && !/^(Focus|Simbolo)/.test(o.n);
    // la carovana: un po' di tutto, e qualcosa che qui non si trova
    if (t === 'carovana') {
      const via = (k, n) =>
        alcuni(
          merce(k, 0, rg, mxS).filter(x => x && !x.sv),
          n
        );
      return via('emporio', 4).concat(
        via('usato', 2),
        via('sarto', 2),
        via('libri', 1),
        alcuni(
          D.filter(o => o.i.o === 'eli' && inRame(OG.prezzo(o.i)) <= mx),
          2
        ).map(o => roba(o, {q: 1 + R(2), nt: 'da lontano'})),
        alcuni(
          D.filter(o => o.i.o === 'gas' && o.i.z === 'bevanda' && o.i.rg.includes(rg)),
          1
        ).map(o => roba(o, {q: 2 + R(4), nt: 'da casa sua'})),
        forse(0.6) ? [magico(uno(D.filter(o => o.r === 0 && (o.i.o === 'inv' || o.i.o === 'mio'))))] : [],
        forse(0.25) ? [magico(uno(D.filter(o => o.r === 1 && !/^(Arma|Scudo|Munizione|Statuina|Pergamena)/.test(o.n))))] : []
      );
    }
    if (t === 'emporio') {
      const f = ['Corda di canapa (15 metri)', 'Razioni (1 giornata)', 'Torcia', 'Olio (ampolla)', 'Otre'];
      return nomi(f).concat(da(o => dot(o) && !f.includes(o.n), 6 + L * 3));
    }
    if (t === 'fabbro') {
      const l = nomi(['Pugnale', 'Frecce (20)']).concat(
        da(
          o => o.i.c === 'armi' && o.n !== 'Pugnale' && !/Arco|Balestra|Fionda|Frusta|Rete|Cerbottana|Bastone|Randello/.test(o.n),
          4 + L * 2
        ),
        da(o => o.i.c === 'armature' && !/cuoio|pelle|imbottita/.test(o.n), 1 + L),
        da(o => o.n === 'Scudo', 1)
      );
      if (L === 2 || (L === 1 && forse(0.3))) l.push(magico(riga(uno(['Arma +1', 'Scudo +1', 'Munizione +1']))));
      return l;
    }
    if (t === 'erbe') {
      const l = nomi(['Pozione di guarigione', 'Borsa del guaritore', 'Antitossina (fiala)', 'Borsa da erborista']);
      l[0].q = 1 + R(1 + L);
      alcuni(
        D.filter(o => o.i.o === 'eli' && inRame(OG.prezzo(o.i)) <= [7000, 12000, 1e9][L]),
        2 + L * 2
      ).forEach(o => l.push(roba(o, {q: 1 + R(2)})));
      if (L && forse(0.5)) l.push(magico(riga('Pozione di guarigione maggiore')));
      if (forse(0.35)) l.push(roba(riga('Veleno base (fiala)'), {nt: 'sottobanco'}));
      return l;
    }
    if (t === 'sarto')
      return nomi(['Abito comune', 'Abito da viaggiatore', 'Coperta', 'Zaino'])
        .concat(
          da(
            o =>
              /^(Abito pregiato|Abito da costume|Borsa|Sacco|Giaciglio|Tenda|Veste|Faretra|Sella da galoppo|Bisacce)/.test(o.n) &&
              !/guaritore|erborista|componenti/.test(o.n),
            3 + L * 2
          ),
          da(o => /^Armatura (imbottita|di cuoio|di pelle)/.test(o.n), 1 + L)
        )
        .concat(forse(0.3) ? [magico(riga(uno(['Ago del rammendo', 'Bottone del silenzio', 'Stivali asciutti'])))] : []);
    if (t === 'libri') {
      const l = nomi(['Carta (un foglio)', 'Inchiostro (boccetta)', 'Pennino', 'Libro']).concat(
        da(
          o =>
            /^(Pergamena|Custodia per mappe|Cera|Abaco|Lente|Libro degli|Cannocchiale|Gessetto|Strumenti da cartografo|Scorte da calligrafo|Clessidra)/.test(
              o.n
            ),
          4 + L
        )
      );
      for (let i = L + (forse(0.4) ? 1 : 0); i > 0; i--) l.push(pergamena(1 + L));
      return l;
    }
    if (t === 'usato') {
      const l = da(o => (dot(o) || o.i.z === 'strumento' || o.i.c === 'armi') && inRame(OG.prezzo(o.i)) >= 20, 5 + L).map(x =>
        Object.assign(x, {p: Math.max(1, x.p / 2), q: 1, nt: 'usato'})
      );
      alcuni(G.CIANFRUSAGLIE, 4).forEach(c => l.push({n: c.replace(/\.$/, ''), b: '', p: 2 + R(28), q: 1, ci: 1}));
      if (forse(0.6)) {
        const o = uno(D.filter(o => o.r === 0 && (o.i.o === 'inv' || o.i.o === 'mio')));
        l.push(roba(o, {p: 30 + R(60), mg: 1, ig: 1}));
      }
      return l;
    }
    if (t === 'arcano') {
      const l = nomi(['Borsa per componenti', 'Pozione di guarigione']).concat(da(o => /^Focus arcano/.test(o.n), 2));
      alcuni(
        D.filter(o => o.r === 0 && (o.i.o === 'inv' || o.i.o === 'mio')),
        2 + L
      ).forEach(o => l.push(magico(o)));
      alcuni(
        D.filter(o => o.r === 1 && !/^(Arma|Scudo|Munizione|Statuina|Pergamena)/.test(o.n)),
        L * 2
      ).forEach(o => l.push(magico(o)));
      if (L === 2)
        l.push(
          magico(
            uno(
              D.filter(
                o => o.r === 2 && o.i.c !== 'armi' && o.i.c !== 'armature' && !/^(Pietra di Ioun|Statuina|Cintura|Pergamena)/.test(o.n)
              )
            )
          )
        );
      for (let i = 1 + L; i > 0; i--) l.push(pergamena(1 + L));
      l.slice(0, 2).forEach(x => {
        x.q = 1 + R(2);
      });
      return l;
    }
    if (t === 'orafo') {
      const l = nomi(['Anello con sigillo']).concat(L ? da(o => /^(Bilancia|Lente d)/.test(o.n), 1) : []);
      alcuni(
        G.VALORI.filter(x => x[1] * 100 <= Math.max(mx, 7500)),
        5 + L * 2
      ).forEach(x => l.push({n: x[0], b: '', p: x[1] * 100, q: 1}));
      return l;
    }
    if (t === 'stalla')
      return [{n: 'Una notte in stalla, con la biada', b: '', p: 50, q: 0, sv: 1}].concat(
        nomi(['Asino o mulo', 'Bisacce', 'Morso e briglie']),
        da(
          o =>
            /^(Cavallo da galoppo|Cavallo da tiro|Pony|Mastino|Sella|Carretto|Carro|Carrozza|Slitta|Cavallo da guerra|Cammello)/.test(o.n),
          3 + L * 2
        )
      );
    // la locanda: i piatti di casa prima, qualcuno che viene da lontano nelle città
    const P = D.filter(o => o.i.o === 'gas' && inRame(OG.prezzo(o.i)) <= [25, 200, 1e9][L]),
      pf = (z, n) => {
        const c = mischia(P.filter(o => o.i.z === z && o.i.rg.includes(rg))),
          a = mischia(P.filter(o => o.i.z === z && !o.i.rg.includes(rg)));
        return c
          .slice(0, n)
          .concat(a.slice(0, Math.max(n - c.length, L ? 1 : 0)))
          .map(o => roba(o, {q: 0}));
      };
    const S = (n, p, b) => ({n, p, b: b || '', q: 0, sv: 1});
    return pf('primo', 2).concat(
      pf('secondo', 1 + Math.min(1, L)),
      pf('dolce', L ? 1 : 0),
      pf('bevanda', 2),
      [S('Pane e brocca di vino', 2), S('Un letto nello stanzone', 4), S('Una stanza modesta, per una notte', 10)],
      L ? [S('Una stanza buona, col camino', 30)] : [],
      L === 2 ? [S('La stanza migliore, col bagno', 100)] : []
    );
  }
  function nuovo() {
    const t =
        tipo ||
        pesato(
          TIPI.map(x => [x[0], x[0] === 'locanda' ? 3 : x[0] === 'arcano' || x[0] === 'orafo' ? 1 : 2]).concat(
            luogo === 'strada' ? [['carovana', 3]] : []
          )
        ),
      st = luogo === 'strada',
      L = st ? 0 : LUOGHI.findIndex(x => x[0] === luogo),
      j = J(t),
      p = chiunque({pop, me: st ? STRADA[t][1] : j[3]}),
      m = MODI[pesato(MODI.map((x, i) => [i, x[2]]))];
    N = {t, L, n: uno((st ? STRADA[t][2] : j[5]).filter(x => !N || x !== N.n)), p, m, cd: 11 + R(7), l: []};
    if (st) N.st = viaggio(t);
    N.l = ordina(merce(t, L, p.pop, st ? 150 : 0).filter(Boolean));
    // chi gira porta sempre qualcosa in più di quello che venderebbe un villaggio
    if (st && t === 'arcano' && forse(0.5))
      N.l.push(magico(uno(OG.inGiro().filter(o => o.r === 1 && !/^(Arma|Scudo|Munizione|Statuina|Pergamena)/.test(o.n)))));
    N.l = ordina(N.l.filter(Boolean));
    sconto = false;
  }
  // chi arriva in barca non sta in piazza, e chi va a piedi non ha una ruota da aggiustare
  const viaggio = t => {
    const v = uno(t === 'carovana' ? VIAGGIANO : t === 'stalla' ? VIAGGIA.filter(x => !/gerla|cani|mano/.test(x)) : VIAGGIA),
      r = /carr/i.test(v),
      b = /chiatta/.test(v);
    return {
      v,
      d: uno(INCONTRO.filter(x => (b ? /guado|molo|ponte/.test(x) : r || !/ruota/.test(x)))),
      r: uno(RESTA),
      p: uno(PATTO.filter(x => r || !/asse/.test(x)))
    };
  };
  const ordina = l => {
    const v = new Set();
    return l.filter(x => !v.has(x.n) && v.add(x.n));
  };
  const costo = x => tondo(x.p * (x.sv ? 1 : N.m[0]) * (sconto ? 0.9 : 1)),
    visto = x => {
      const o = x.o;
      return OG.pacco(o, true).n;
    };
  const nomeDi = x => (x.ig ? visto(x) : x.n);
  // ---- com'è fatto
  function h() {
    const sel = (k, l, v, a) =>
      `<select data-nf="${k}" aria-label="${a}">` +
      l.map(([x, n]) => `<option value="${x}"` + (x === v ? ' selected' : '') + `>${n}</option>`).join('') +
      '</select>';
    let s =
      '<div class="gnc gnq gn3">' +
      sel(
        't',
        [['', luogo === 'strada' ? 'Ogni mercante' : 'Ogni negozio']].concat(
          luogo === 'strada' ? Object.keys(STRADA).map(k => [k, STRADA[k][0]]) : TIPI.map(x => [x[0], x[1]])
        ),
        tipo,
        'Che negozio'
      ) +
      sel('l', LUOGHI.concat([['strada', 'Itinerante']]), luogo, 'Dove si trova') +
      sel(
        'p',
        [['', 'Ogni Regno']].concat(Object.keys(G.POPOLI).map(k => [k, (k === 'aurithia' ? 'Ad ' : 'A ') + G.POPOLI[k].n])),
        pop,
        'Chi ci sta'
      ) +
      '<button type="button" class="bt gold" data-nn>' +
      (N ? 'Un altro' : luogo === 'strada' ? 'Chi passa?' : 'Entrate') +
      '</button></div>';
    if (!N)
      return `${s}<p class="mg0">Un’insegna, chi sta dietro il banco e la merce con i prezzi. Quello che vendi finisce nell’inventario di chi compra. Le locande servono i piatti del Gastronomicon. Con «Itinerante» arrivano merciai, cucine su ruote e carovane.</p>`;
    const p = N.p,
      pc = window.__inv && window.__inv.cassa && window.__inv.cassa(),
      nt = dico();
    s +=
      `<div class="gnp"><h3>${esc(N.n)}` +
      again('nome-n', 'l’insegna').replace('data-ga', 'data-na') +
      '</h3><p>' +
      esc(che() + (N.st ? '' : `, ${LUOGHI[N.L][1].toLowerCase()}`) + '. Vende ' + N.m[1] + '.') +
      '</p>' +
      (N.st
        ? `<div class="gnr"><span>Viaggia</span><div>${esc(N.st.v)}.<small>${esc(N.st.d)}. ${esc(N.st.r)}.</small></div>` +
          again('strada', 'il viaggio').replace('data-ga', 'data-na') +
          '</div>'
        : '') +
      '<div class="gnr"><span>' +
      (N.st ? 'Chi vende' : 'Al banco') +
      `</span><div><b>${esc(p.n)}</b>, ${esc(p.fa)}.<small>${esc(p.asp)} ${esc(p.voce)}</small></div>` +
      again('chi', 'chi c’è al banco').replace('data-ga', 'data-na') +
      `</div><div class="gnr"><span>Se trattano</span><div>Persuasione CD ${N.cd}: se riesce, un decimo in meno. <button type="button" class="ck` +
      (sconto ? ' on' : '') +
      `" data-ns aria-pressed="${sconto}" style="padding:4px 10px;font-size:13.5px">Sconto fatto</button>` +
      (N.st ? `<small>${esc(N.st.p)}</small>` : '') +
      '</div><i></i></div>' +
      '<div class="gna"><button type="button" class="bt" data-nm' +
      (N.ms ? ' disabled' : '') +
      '>' +
      (N.ms ? '✓ L’hanno visto' : 'Fai vedere la merce a tutti') +
      '</button>' +
      (N.cx
        ? `<button type="button" class="bt" data-gcx="${esc(N.cx)}">Apri nel Codex</button>`
        : '<button type="button" class="bt" data-nc>Salva nel Codex</button>') +
      (pc
        ? '<button type="button" class="ck' +
          (cassa ? ' on' : '') +
          `" data-np aria-pressed="${cassa}">Paga la cassa comune (${esc(purseTxt(pc) || 'vuota')})</button>`
        : '') +
      '</div>' +
      (nt ? `<p class="gnm" style="margin:9px 0 0">${esc(nt)}</p>` : '') +
      '</div>';
    const G1 = x =>
      x.sv
        ? N.t === 'locanda' && /letto|stanza/.test(x.n)
          ? 'Per dormire'
          : N.t === 'locanda'
            ? 'Da bere'
            : ''
        : x.o && x.o.i.o === 'gas'
          ? {primo: 'Primi', secondo: 'Secondi', dolce: 'Dolci', bevanda: 'Da bere'}[x.o.i.z]
          : x.mg
            ? 'Roba magica'
            : '';
    let g = '';
    const ord = ['', 'Primi', 'Secondi', 'Dolci', 'Da bere', 'Roba magica', 'Per dormire'];
    s +=
      '<div class="gnl gnn2">' +
      N.l
        .map((x, i) => [x, i])
        .sort((a, b) => ord.indexOf(G1(a[0])) - ord.indexOf(G1(b[0])) || a[1] - b[1])
        .map(([x, i]) => {
          const k = G1(x),
            t = k !== g ? ((g = k), `<h4 class="gnh">${k}</h4>`) : '',
            fin = x.a && x.q === 0 && !x.inf;
          return (
            `${t}<div class="gni nz` +
            (fin ? ' fat' : '') +
            `"><div><b>${esc(nomeDi(x))}` +
            (x.q > 1 ? `<em>ne ha ${x.q}</em>` : '') +
            (x.nt ? `<em>${x.nt}</em>` : '') +
            '</b>' +
            (x.ig
              ? `<small>In realtà: ${esc(x.n)}. ${esc(x.b)} Chi vende non lo sa.</small>`
              : x.b
                ? `<small>${esc(x.b)}` +
                  (x.o && !x.sv ? ` <button type="button" class="ogi" data-gog="${esc(x.n)}">Leggi tutto</button>` : '') +
                  '</small>'
                : '') +
            `</div><span class="nzp">${esc(scritto(costo(x)))}</span><div class="az">` +
            (x.a ? '<span class="ok">✓ ' + (x.a === 'comune' ? 'in comune' : esc(short(x.a))) + '</span>' : '') +
            (fin
              ? ''
              : `<select data-nd="${i}" aria-label="Vendi ${esc(nomeDi(x))} a"><option value="">Vendi a…</option><option value="comune">` +
                (x.sv || (x.o && x.o.i.o === 'gas') ? 'A tutti' : 'In comune') +
                '</option>' +
                PG.map(p => `<option value="${esc(p.id)}">${esc(p.short)}</option>`).join('') +
                '</select>') +
            '</div></div>'
          );
        })
        .join('') +
      '</div><p class="blc">Prezzi delle dotazioni dal System Reference Document 5.1 (CC BY 4.0). Quelli di piatti, misture e magia sono proposte.</p>';
    return s;
  }
  function vendi(i, to) {
    const x = N.l[i];
    if (!x) return;
    const c = costo(x),
      pc = window.__inv && window.__inv.cassa && window.__inv.cassa();
    if (cassa && pc) {
      const d = paga(pc, c);
      if (!d) {
        dico(`In cassa non bastano: servono ${scritto(c)}. Se paga qualcuno di tasca sua, spegni «Paga la cassa comune».`);
        return;
      }
      window.__cassa(d);
    }
    // una stanza o un piatto non si mettono nello zaino: il piatto sì, se l'effetto serve scritto
    if (!x.sv && window.__dai) {
      let o;
      if (x.d) o = {n: x.n, d: x.d};
      else if (x.o) o = OG.pacco(x.o, !!x.ig && !!getKey());
      else o = {n: x.n.length > 46 ? G0(x.n) : x.n, d: x.ci ? `${x.n}.` : ''};
      o.o = to;
      window.__dai(o);
    }
    if (x.q > 0) {
      x.q--;
      if (!x.q) x.fin = 1;
    } else x.inf = 1;
    x.a = to;
    dico(
      (x.sv ? 'Pagato' : 'Venduto') +
        `: ${nomeDi(x)} per ${scritto(c)}` +
        (cassa && pc ? ', dalla cassa.' : '. Ricorda a chi compra di togliere le monete.')
    );
  }
  const G0 = t => {
    const s = t
      .split(/[.:;,«(]/)[0]
      .replace(/^(Un’|Una |Uno |Un |Il |La |Lo |L’)/, '')
      .trim();
    return s[0].toUpperCase() + s.slice(1, 46);
  };
  function codex() {
    const p = N.p,
      l = x =>
        `${nomeDi(x)} | ${scritto(costo(x))}` + (x.b && !x.ig ? ` | ${x.b.replace(/\|/g, '/').slice(0, 140)}` : x.nt ? ` | ${x.nt}` : '');
    const id =
      window.__cxDraft &&
      window.__cxDraft({
        c: 'attivita',
        t: N.n,
        tp: J(N.t)[4],
        f: {
          gest: `${p.n}, ${p.fa}`,
          dove: N.st ? `${N.st.v}. ${N.st.d}. ${N.st.r}.` : '',
          offre: N.l
            .filter(x => !x.mg)
            .map(l)
            .join('\n'),
          rari: N.l
            .filter(x => x.mg)
            .map(x => `- ${nomeDi(x)}: ${scritto(costo(x))}`)
            .join('\n')
        }
      });
    if (!id) {
      dico('Serve la parola del master.');
      return;
    }
    N.cx = id;
    const ig = N.l.filter(x => x.ig).map(x => `${nomeDi(x)} è in realtà «${x.n}»: ${x.b}`);
    if (window.__cxSecSet)
      window.__cxSecSet(
        id,
        [`${p.asp} ${p.voce}`, N.st ? N.st.p : '', `Vuole: ${p.vuo}`, `Nasconde: ${p.nas}`].concat(ig).filter(Boolean).join('\n')
      );
    draw();
  }
  function click(d) {
    if (d.nn !== undefined) {
      nuovo();
      draw();
      return true;
    }
    if (!N) return false;
    if (d.na) {
      if (d.na === 'chi') {
        N.p = chiunque({pop: N.p.pop, me: N.st ? STRADA[N.t][1] : J(N.t)[3]});
      } else if (d.na === 'strada') N.st = viaggio(N.t);
      else N.n = uno((N.st ? STRADA[N.t][2] : J(N.t)[5]).filter(x => x !== N.n));
      N.cx = null;
      draw();
      return true;
    }
    if (d.ns !== undefined) {
      sconto = !sconto;
      draw();
      return true;
    }
    if (d.np !== undefined) {
      cassa = !cassa;
      draw();
      return true;
    }
    if (d.nc !== undefined) {
      codex();
      return true;
    }
    if (d.nm !== undefined) {
      const n = N;
      X()
        .scrivi(
          N.n,
          `${che()}. ` +
            (N.st ? 'Vende ' : 'Al banco c’è ') +
            `${N.p.n}.\n\nMerce | Prezzo\n` +
            N.l
              .filter(x => !x.fin && x.nt !== 'sottobanco')
              .map(x => `${nomeDi(x)} | ${scritto(costo(x))}`)
              .join('\n')
        )
        .then(() => {
          n.ms = 1;
          draw();
        })
        .catch(() => dico('Non è partito: riprova.'));
      return true;
    }
    return false;
  }
  function change(t) {
    if (t.dataset.nf) {
      const v = t.value;
      if (t.dataset.nf === 't') tipo = v;
      else if (t.dataset.nf === 'l') {
        luogo = v;
        if (v !== 'strada' && tipo === 'carovana') tipo = '';
        draw();
      } else pop = v;
      return true;
    }
    if (t.dataset.nd && t.value) {
      vendi(+t.dataset.nd, t.value);
      draw();
      return true;
    }
    return false;
  }
  return {h, click, change, _: () => N};
}
