/* ================= le opzioni del passaggio di livello: talenti, suppliche e incantesimi (regole 2014) =================
   Ruoli: dan = danni · dif = difesa, chi incassa · sup = supporto, cure e aiuti · con = controllo del campo · fuo = fuori dagli scontri, esplorazione e dialogo.
   Per i manuali più recenti senza un nome italiano certo, il nome è tradotto qui. */
const ROLES = [
  ['dan', 'Danni', 'Colpire forte e far cadere i nemici'],
  ['dif', 'Difesa', 'Stare in prima linea e incassare'],
  ['sup', 'Supporto', 'Curare, proteggere, rendere più forti gli altri'],
  ['con', 'Controllo', 'Bloccare, spostare e mettere fuori gioco i nemici'],
  ['fuo', 'Fuori dagli scontri', 'Esplorare, parlare, scoprire']
];
const SRC = {
  PHB: 'Manuale del Giocatore',
  XGE: 'Xanathar',
  TCE: 'Tasha',
  FTD: 'Fizban',
  SCC: 'Strixhaven',
  DSQ: 'Dragonlance',
  BGG: 'Giganti',
  SIS: 'Planescape',
  BMT: 'Il Libro delle Molte Cose',
  ERW: 'Eberron'
};
const OFF = new Set(['FTD', 'SCC', 'DSQ', 'BGG', 'SIS', 'BMT', 'ERW']); // da approvare col master
const ANY = ['for', 'des', 'cos', 'int', 'sag', 'car'];
// requisiti: c = sa lanciare incantesimi · a = armature (l, m, p, s) · m = armi da guerra · r = razza · f = un altro talento · s = punteggio minimo
const FEATS = [
  // ---- Manuale del Giocatore
  {
    id: 'allerta',
    n: 'Allerta',
    src: 'PHB',
    r: ['dan', 'dif', 'con'],
    fx: {ini: 5},
    d: '+5 all’iniziativa. Non puoi essere sorpreso finché sei cosciente, e chi non vedi non ha vantaggio contro di te per questo.'
  },
  {
    id: 'atleta',
    n: 'Atleta',
    src: 'PHB',
    ab: ['for', 'des'],
    r: ['fuo'],
    d: 'Ti rialzi da prono con 1,5 metri di movimento, arrampicarti non ti rallenta e salti con solo 1,5 metri di rincorsa.'
  },
  {
    id: 'attore',
    n: 'Attore',
    src: 'PHB',
    ab: ['car'],
    r: ['fuo'],
    d: 'Vantaggio a Inganno e Intrattenere quando ti fingi un altro. Imiti voci e suoni che hai sentito per almeno un minuto.'
  },
  {
    id: 'carica',
    n: 'Carica',
    src: 'PHB',
    r: ['dan'],
    d: 'Dopo uno Scatto, con l’azione bonus attacchi in mischia con +5 ai danni oppure spingi il bersaglio di 3 metri, se ti sei mosso di almeno 3 metri in linea retta.'
  },
  {
    id: 'balestre',
    n: 'Esperto di Balestre',
    src: 'PHB',
    r: ['dan'],
    d: 'Ignori la proprietà ricarica delle balestre, non hai svantaggio a tirare da vicino, e dopo un attacco con un’arma a una mano usi l’azione bonus per tirare con la balestra a mano.'
  },
  {
    id: 'duellante',
    n: 'Duellante Difensivo',
    src: 'PHB',
    req: {s: {des: 13}},
    r: ['dif'],
    d: 'Con un’arma accurata in mano, come reazione aggiungi il bonus di competenza alla CA contro un attacco in mischia che ti colpirebbe.'
  },
  {
    id: 'dueArmi',
    n: 'Combattente a Due Armi',
    src: 'PHB',
    r: ['dan', 'dif'],
    d: '+1 alla CA mentre impugni un’arma in ogni mano, combatti con due armi anche se non sono leggere, ed estrai o riponi due armi insieme.'
  },
  {
    id: 'sotterranei',
    n: 'Esploratore dei Sotterranei',
    src: 'PHB',
    r: ['fuo'],
    d: 'Vantaggio a trovare porte segrete e ai tiri salvezza contro le trappole, resistenza ai loro danni, e cerchi trappole a passo normale.'
  },
  {
    id: 'resistente',
    n: 'Resistente',
    src: 'PHB',
    ab: ['cos'],
    r: ['dif'],
    d: 'Quando spendi un Dado Vita recuperi almeno il doppio del modificatore di Costituzione.'
  },
  {
    id: 'adeptoElem',
    n: 'Adepto Elementale',
    src: 'PHB',
    req: {c: 1},
    r: ['dan'],
    pick: {opt: ['acido', 'freddo', 'fuoco', 'fulmine', 'tuono']},
    d: 'Scegli un tipo di danno: i tuoi incantesimi ignorano la resistenza a quel tipo, e nei loro danni ogni 1 conta come 2.'
  },
  {
    id: 'lottatore',
    n: 'Lottatore',
    src: 'PHB',
    req: {s: {for: 13}},
    r: ['con'],
    d: 'Vantaggio agli attacchi contro chi stai afferrando, e puoi provare a immobilizzarlo: restate trattenuti tutti e due.'
  },
  {
    id: 'gwm',
    n: 'Maestro delle Armi Possenti',
    src: 'PHB',
    req: {m: 1},
    r: ['dan'],
    d: 'Con un critico o un colpo che porta un nemico a 0 PF attacchi di nuovo con l’azione bonus. Con un’arma pesante puoi prendere −5 a colpire per +10 ai danni.'
  },
  {
    id: 'guaritore',
    n: 'Guaritore',
    src: 'PHB',
    r: ['sup'],
    d: 'Stabilizzando con il kit da guaritore la creatura torna a 1 PF. Con un’azione e un uso del kit cura 1d6+4 più i suoi Dadi Vita massimi, una volta per riposo per creatura.'
  },
  {id: 'corPesante', n: 'Armatura Pesante', src: 'PHB', req: {a: 'm'}, ab: ['for'], r: ['dif'], d: 'Competenza nelle armature pesanti.'},
  {
    id: 'hamaster',
    n: 'Maestro delle Armature Pesanti',
    src: 'PHB',
    req: {a: 'p'},
    ab: ['for'],
    r: ['dif'],
    d: 'Con un’armatura pesante i danni contundenti, perforanti e taglienti delle armi non magiche ti arrivano ridotti di 3.'
  },
  {
    id: 'leader',
    n: 'Leader Ispiratore',
    src: 'PHB',
    req: {s: {car: 13}},
    r: ['sup'],
    d: 'Con 10 minuti di discorso, fino a sei creature (te compreso) ottengono PF temporanei pari al tuo livello più il modificatore di Carisma, una volta per riposo.'
  },
  {
    id: 'menteAcuta',
    n: 'Mente Acuta',
    src: 'PHB',
    ab: ['int'],
    r: ['fuo'],
    d: 'Sai sempre dov’è il nord e quante ore mancano all’alba, e ricordi con precisione tutto ciò che hai visto o sentito nell’ultimo mese.'
  },
  {id: 'corLeggero', n: 'Armatura Leggera', src: 'PHB', ab: ['for', 'des'], r: ['dif'], d: 'Competenza nelle armature leggere.'},
  {
    id: 'linguista',
    n: 'Linguista',
    src: 'PHB',
    ab: ['int'],
    r: ['fuo'],
    d: 'Tre lingue in più, e sai creare cifrari che si decifrano solo con una prova di Intelligenza difficile.'
  },
  {
    id: 'fortunato',
    n: 'Fortunato',
    src: 'PHB',
    r: ['dan', 'dif', 'sup', 'con'],
    fx: {res: [{id: 'luck', n: 'Punti fortuna', note: 'tira un d20 in più e scegli quale tenere', max: 3, rest: 'long'}]},
    d: 'Tre punti fortuna per riposo lungo: dopo un tiro per colpire, una prova o un tiro salvezza tiri un altro d20 e scegli. Funziona anche contro chi attacca te.'
  },
  {
    id: 'uccisoreMaghi',
    n: 'Uccisore di Maghi',
    src: 'PHB',
    r: ['con', 'dif'],
    d: 'Quando chi ti sta accanto lancia un incantesimo lo attacchi come reazione; chi colpisci ha svantaggio a restare concentrato; vantaggio ai TS contro gli incantesimi di chi ti è accanto.'
  },
  {
    id: 'iniziatoMagia',
    n: 'Iniziato alla Magia',
    src: 'PHB',
    r: ['sup', 'fuo', 'dan'],
    pick: {txt: 'Classe, due trucchetti e un incantesimo di 1° livello'},
    fx: {res: [{id: 'mi', n: 'Incantesimo dell’Iniziato', note: 'una volta senza slot', max: 1, rest: 'long'}]},
    d: 'Scegli bardo, chierico, druido, mago, stregone o warlock: due trucchetti e un incantesimo di 1° livello di quella lista, che lanci una volta per riposo lungo.'
  },
  {
    id: 'adeptoMarziale',
    n: 'Adepto Marziale',
    src: 'PHB',
    r: ['dan', 'con'],
    pick: {txt: 'Due manovre del Maestro di Battaglia'},
    fx: {res: [{id: 'sup', n: 'Dado di superiorità', note: 'd6 · per le manovre', max: 1, rest: 'short'}]},
    d: 'Due manovre del Maestro di Battaglia e un dado di superiorità d6 che torna con un riposo breve.'
  },
  {
    id: 'mamaster',
    n: 'Maestro delle Armature Medie',
    src: 'PHB',
    req: {a: 'm'},
    r: ['dif'],
    d: 'Le armature medie non ti danno svantaggio a Furtività e, con Destrezza 16 o più, aggiungono fino a +3 alla CA invece di +2.'
  },
  {
    id: 'mobile',
    n: 'Mobile',
    src: 'PHB',
    r: ['dan', 'con'],
    fx: {spd: 3},
    d: '+3 metri di velocità, lo Scatto ignora il terreno difficile, e chi attacchi in mischia non ti fa attacchi di opportunità per quel turno.'
  },
  {
    id: 'corMedio',
    n: 'Armatura Moderata',
    src: 'PHB',
    req: {a: 'l'},
    ab: ['for', 'des'],
    r: ['dif'],
    d: 'Competenza nelle armature medie e negli scudi.'
  },
  {
    id: 'sella',
    n: 'Combattente in Sella',
    src: 'PHB',
    r: ['dif', 'dan'],
    d: 'In sella hai vantaggio contro chi è più piccolo della cavalcatura e non è in sella, puoi farti colpire al posto suo, e lei dimezza o evita i danni dei TS su Destrezza.'
  },
  {
    id: 'osservatore',
    n: 'Osservatore',
    src: 'PHB',
    ab: ['int', 'sag'],
    r: ['fuo'],
    fx: {pp: 5, pi: 5},
    d: 'Leggi le labbra, e +5 a Percezione e Indagare passive.'
  },
  {
    id: 'pam',
    n: 'Maestro delle Armi su Asta',
    src: 'PHB',
    r: ['dan', 'con'],
    d: 'Con un’arma inastata attacchi anche con il calcio (1d4) come azione bonus, e chi entra nella tua portata subisce un attacco di opportunità.'
  },
  {
    id: 'resiliente',
    n: 'Resiliente',
    src: 'PHB',
    ab: ANY,
    r: ['dif'],
    fx: {saveAb: 1},
    d: '+1 a una caratteristica e competenza nei suoi tiri salvezza. Su Costituzione aiuta a non perdere la concentrazione.'
  },
  {
    id: 'rituale',
    n: 'Incantatore Rituale',
    src: 'PHB',
    req: {s: {int: 13, sag: 13}, any: 1},
    r: ['fuo', 'sup'],
    pick: {txt: 'Classe e due rituali di 1° livello'},
    d: 'Un libro di rituali di una classe a scelta, con due rituali di 1° livello; ne copi altri che trovi.'
  },
  {
    id: 'selvaggio',
    n: 'Attaccante Selvaggio',
    src: 'PHB',
    r: ['dan'],
    d: 'Una volta per turno ritiri i dadi di danno di un attacco con un’arma e tieni il risultato migliore.'
  },
  {
    id: 'sentinella',
    n: 'Sentinella',
    src: 'PHB',
    r: ['dif', 'con'],
    d: 'Chi colpisci con un attacco di opportunità si ferma, Disimpegnarsi non lo salva, e quando qualcuno accanto a te attacca un altro gli attacchi tu come reazione.'
  },
  {
    id: 'tiratore',
    n: 'Tiratore Scelto',
    src: 'PHB',
    r: ['dan'],
    d: 'Nessuno svantaggio a lunga gittata, ignori la copertura parziale, e con un’arma a distanza puoi prendere −5 a colpire per +10 ai danni.'
  },
  {
    id: 'maestroScudi',
    n: 'Maestro degli Scudi',
    src: 'PHB',
    r: ['dif', 'con'],
    d: 'Dopo l’Attacco spingi con lo scudo come azione bonus; aggiungi lo scudo ai TS su Destrezza contro chi colpisce solo te, e se lo superi non subisci danni.'
  },
  {id: 'abile', n: 'Abile', src: 'PHB', r: ['fuo'], pick: {sk: 3}, d: 'Competenza in tre abilità o strumenti a scelta.'},
  {
    id: 'furtivo',
    n: 'Furtivo',
    src: 'PHB',
    req: {s: {des: 13}},
    r: ['fuo', 'dan'],
    d: 'Ti nascondi anche se sei solo leggermente oscurato, un attacco a distanza mancato non ti rivela, e la luce fioca non ti dà svantaggio a Percezione.'
  },
  {
    id: 'cecchinoMagico',
    n: 'Cecchino Magico',
    src: 'PHB',
    req: {c: 1},
    r: ['dan'],
    pick: {txt: 'Un trucchetto con tiro per colpire'},
    d: 'La gittata degli incantesimi con tiro per colpire raddoppia e ignorano la copertura parziale. Impari un trucchetto d’attacco di un’altra classe.'
  },
  {
    id: 'rissaiolo',
    n: 'Rissaiolo da Taverna',
    src: 'PHB',
    ab: ['for', 'cos'],
    r: ['con'],
    d: 'Colpi senz’armi da 1d4, competenza nelle armi improvvisate, e dopo averne colpito uno lo afferri come azione bonus.'
  },
  {
    id: 'robusto',
    n: 'Robusto',
    src: 'PHB',
    r: ['dif'],
    fx: {hpL: 2},
    d: '+2 punti ferita massimi per ogni livello, anche quelli che verranno.'
  },
  {
    id: 'magoGuerra',
    n: 'Mago da Guerra',
    src: 'PHB',
    req: {c: 1},
    r: ['dif', 'con'],
    fx: {conc: 1},
    d: 'Vantaggio ai TS su Costituzione per mantenere la concentrazione, componenti somatiche con le mani occupate, e un incantesimo al posto dell’attacco di opportunità.'
  },
  {id: 'maestroArmi', n: 'Maestro d’Armi', src: 'PHB', ab: ['for', 'des'], r: ['dan'], d: 'Competenza in quattro armi a scelta.'},
  // ---- Xanathar: talenti di razza (solo per chi ne ha i requisiti)
  {
    id: 'prodigio',
    n: 'Prodigio',
    src: 'XGE',
    req: {r: ['umano', 'mezzelfo', 'mezzorco']},
    r: ['fuo'],
    pick: {sk: 1, exp: 1},
    d: 'Un’abilità, uno strumento e una lingua in più, e maestria in un’abilità che conosci.'
  },
  {
    id: 'fiammeFlegetonte',
    n: 'Fiamme di Flegetonte',
    src: 'XGE',
    req: {r: ['tiefling']},
    ab: ['int', 'car'],
    r: ['dan'],
    d: 'Ritiri gli 1 dei danni da fuoco dei tuoi incantesimi, e quando ne lanci uno ti avvolgono le fiamme.'
  },
  {
    id: 'costInfernale',
    n: 'Costituzione Infernale',
    src: 'XGE',
    req: {r: ['tiefling']},
    ab: ['cos'],
    r: ['dif'],
    d: 'Resistenza a freddo e veleno, e vantaggio ai TS contro l’avvelenamento.'
  },
  // ---- Tasha
  {
    id: 'iniziatoArtefice',
    n: 'Iniziato Artefice',
    src: 'TCE',
    r: ['sup', 'fuo'],
    pick: {txt: 'Un trucchetto e un incantesimo di 1° livello da artefice'},
    fx: {res: [{id: 'ai', n: 'Incantesimo dell’Artefice', note: 'una volta senza slot', max: 1, rest: 'long'}]},
    d: 'Un trucchetto e un incantesimo di 1° livello da artefice (una volta per riposo lungo), e competenza in uno strumento da artigiano.'
  },
  {
    id: 'cuoco',
    n: 'Cuoco',
    src: 'TCE',
    ab: ['cos', 'sag'],
    r: ['sup'],
    fx: {
      res: [{id: 'boc', n: 'Bocconcini', note: 'azione bonus: PF temporanei pari al bonus di competenza', max: D => D.pb, rest: 'long'}]
    },
    d: 'Durante un riposo breve chi mangia la tua cucina recupera 1d8 in più; dopo un riposo lungo prepari bocconcini che danno PF temporanei.'
  },
  {
    id: 'frantumatore',
    n: 'Frantumatore',
    src: 'TCE',
    ab: ['for', 'cos'],
    r: ['con', 'dan'],
    d: 'Una volta per turno, con danni contundenti sposti il bersaglio di 1,5 metri; con un critico, per un turno tutti hanno vantaggio contro di lui.'
  },
  {
    id: 'adeptoOcculto',
    n: 'Adepto Occulto',
    src: 'TCE',
    req: {c: 1},
    r: ['fuo', 'con'],
    pick: {txt: 'Una supplica occulta'},
    d: 'Impari una supplica occulta senza requisiti di livello o di patto.'
  },
  {
    id: 'toccatoFata',
    n: 'Toccato dai Folletti',
    src: 'TCE',
    ab: ['int', 'sag', 'car'],
    r: ['con', 'sup', 'fuo'],
    pick: {txt: 'Un incantesimo di 1° livello di divinazione o ammaliamento'},
    fx: {
      spells: ['Passo Velato'],
      res: [
        {id: 'ftms', free: 'Passo Velato', n: 'Passo Velato', note: 'senza slot · Toccato dai Folletti', max: 1, rest: 'long'},
        {id: 'ft1', n: 'Incantesimo dei Folletti', note: 'senza slot', max: 1, rest: 'long'}
      ]
    },
    d: 'Impari Passo Velato e un incantesimo di 1° livello di divinazione o ammaliamento: ognuno una volta per riposo lungo senza slot, e con gli slot quando vuoi.'
  },
  {
    id: 'iniziatoCombattimento',
    n: 'Iniziato al Combattimento',
    src: 'TCE',
    req: {m: 1},
    r: ['dan', 'dif'],
    pick: {
      opt: [
        'Combattere con Armi Possenti',
        'Difesa',
        'Duellare',
        'Protezione',
        'Tiro',
        'Combattere alla Cieca',
        'Combattere senza Armi',
        'Intercettare',
        'Lanciare Armi',
        'Combattere con Due Armi'
      ]
    },
    d: 'Uno stile di combattimento a scelta.'
  },
  {
    id: 'pistolero',
    n: 'Pistolero',
    src: 'TCE',
    ab: ['des'],
    r: ['dan'],
    d: 'Competenza nelle armi da fuoco, ignori la ricarica e non hai svantaggio a sparare da vicino.'
  },
  {
    id: 'metamagia',
    n: 'Adepto della Metamagia',
    src: 'TCE',
    req: {c: 1},
    r: ['dan', 'con'],
    fx: {res: [{id: 'sp', n: 'Punti stregoneria', note: 'solo per la Metamagia', max: 2, rest: 'long'}]},
    pick: {txt: 'Due opzioni di Metamagia'},
    d: 'Due opzioni di Metamagia e due punti stregoneria per riposo lungo per usarle.'
  },
  {
    id: 'perforatore',
    n: 'Perforatore',
    src: 'TCE',
    ab: ['for', 'des'],
    r: ['dan'],
    d: 'Una volta per turno ritiri un dado dei danni perforanti; con un critico aggiungi un dado in più.'
  },
  {
    id: 'avvelenatore',
    n: 'Avvelenatore',
    src: 'TCE',
    r: ['dan', 'con'],
    d: 'I tuoi danni da veleno ignorano la resistenza, e prepari veleni potenti (2d8 e avvelenato) con un kit da avvelenatore.'
  },
  {
    id: 'toccatoOmbra',
    n: 'Toccato dall’Ombra',
    src: 'TCE',
    ab: ['int', 'sag', 'car'],
    r: ['con', 'fuo'],
    pick: {txt: 'Un incantesimo di 1° livello di illusione o necromanzia'},
    fx: {
      spells: ['Invisibilità'],
      res: [
        {id: 'stin', free: 'Invisibilità', n: 'Invisibilità', note: 'senza slot · Toccato dall’Ombra', max: 1, rest: 'long'},
        {id: 'st1', n: 'Incantesimo dell’Ombra', note: 'senza slot', max: 1, rest: 'long'}
      ]
    },
    d: 'Impari Invisibilità e un incantesimo di 1° livello di illusione o necromanzia: ognuno una volta per riposo lungo senza slot, e con gli slot quando vuoi.'
  },
  {
    id: 'esperto',
    n: 'Esperto di Abilità',
    src: 'TCE',
    ab: ANY,
    r: ['fuo'],
    pick: {sk: 1, exp: 1},
    d: '+1 a una caratteristica, competenza in un’abilità e maestria in un’abilità che conosci.'
  },
  {
    id: 'squartatore',
    n: 'Squartatore',
    src: 'TCE',
    ab: ['for', 'des'],
    r: ['dan', 'con'],
    d: 'Una volta per turno, con danni taglienti riduci di 3 metri la velocità del bersaglio; con un critico ha svantaggio ai tiri per colpire per un turno.'
  },
  {
    id: 'telecinetico',
    n: 'Telecinetico',
    src: 'TCE',
    ab: ['int', 'sag', 'car'],
    r: ['con'],
    d: 'Mano Magica invisibile e più lontana; con l’azione bonus spingi o tiri di 1,5 metri una creatura entro 9 metri (TS su Forza).'
  },
  {
    id: 'telepatico',
    n: 'Telepatico',
    src: 'TCE',
    ab: ['int', 'sag', 'car'],
    r: ['fuo', 'con'],
    fx: {
      res: [
        {
          id: 'dt',
          free: 'Individuazione dei Pensieri',
          n: 'Individuazione dei Pensieri',
          note: 'senza slot né componenti · Telepatico',
          max: 1,
          rest: 'long'
        }
      ],
      spells: ['Individuazione dei Pensieri']
    },
    d: 'Parli nella mente di chi vedi entro 18 metri, e lanci Individuazione dei Pensieri una volta per riposo lungo senza slot.'
  },
  // ---- Fizban
  {
    id: 'donoCromatico',
    n: 'Dono del Drago Cromatico',
    src: 'FTD',
    r: ['dan', 'dif'],
    pick: {opt: ['acido', 'freddo', 'fuoco', 'fulmine', 'veleno']},
    fx: {
      res: [
        {id: 'cinf', n: 'Infusione cromatica', note: 'azione bonus · +1d4 all’arma per 1 minuto', max: 1, rest: 'long'},
        {id: 'crea', n: 'Resistenza reattiva', note: 'reazione · resistenza a un colpo', max: D => D.pb, rest: 'long'}
      ]
    },
    d: 'Infondi un’arma: +1d4 danni di un elemento per un minuto. Come reazione ottieni resistenza a un colpo di quell’elemento.'
  },
  {
    id: 'donoGemma',
    n: 'Dono del Drago Gemma',
    src: 'FTD',
    ab: ['int', 'sag', 'car'],
    r: ['con', 'dif'],
    fx: {res: [{id: 'tele', n: 'Reazione telecinetica', note: 'reazione · 2d8 forza e spinta di 3 m', max: D => D.pb, rest: 'long'}]},
    d: 'Quando una creatura entro 3 metri ti colpisce, come reazione le infliggi 2d8 forza e la spingi di 3 metri (TS su Forza).'
  },
  {
    id: 'donoMetallico',
    n: 'Dono del Drago Metallico',
    src: 'FTD',
    r: ['sup', 'dif'],
    fx: {
      res: [
        {id: 'cw', n: 'Cura Ferite', note: 'senza slot · Dono del Drago Metallico', max: 1, rest: 'long'},
        {id: 'pw', n: 'Ali protettive', note: 'reazione · +bonus di competenza alla CA di chi è colpito', max: D => D.pb, rest: 'long'}
      ]
    },
    d: 'Lanci Cura Ferite una volta senza slot, e come reazione le ali spettrali danno + bonus di competenza alla CA di un alleato colpito.'
  },
  // ---- Strixhaven
  {
    id: 'iniziatoStrix',
    n: 'Iniziato di Strixhaven',
    src: 'SCC',
    r: ['sup', 'fuo', 'dan'],
    pick: {txt: 'Collegio, due trucchetti e un incantesimo di 1° livello'},
    fx: {res: [{id: 'si', n: 'Incantesimo di Strixhaven', note: 'una volta senza slot', max: 1, rest: 'long'}]},
    d: 'Scegli un collegio di Strixhaven: due trucchetti e un incantesimo di 1° livello dalle sue liste.'
  },
  {
    id: 'mascotte',
    n: 'Mascotte di Strixhaven',
    src: 'SCC',
    req: {f: 'iniziatoStrix'},
    r: ['fuo'],
    d: 'Lanci Trova Famiglio come rituale e il famiglio prende la forma della mascotte del tuo collegio.'
  },
  // ---- Dragonlance
  {
    id: 'favorito',
    n: 'Favorito degli Dei',
    src: 'DSQ',
    r: ['sup'],
    pick: {txt: 'Un trucchetto e un incantesimo di 1° livello'},
    d: 'Un trucchetto e un incantesimo di 1° livello legati all’allineamento della tua divinità, e Augurio una volta per riposo lungo.'
  },
  {
    id: 'altaStregoneria',
    n: 'Iniziato dell’Alta Stregoneria',
    src: 'DSQ',
    r: ['sup', 'con'],
    pick: {txt: 'Un trucchetto e due incantesimi della tua luna'},
    d: 'Un trucchetto e due incantesimi di 1° livello legati alla luna dei maghi che segui.'
  },
  {
    id: 'scudiero',
    n: 'Scudiero di Solamnia',
    src: 'DSQ',
    r: ['dan'],
    fx: {
      res: [
        {id: 'sol', n: 'Colpo Preciso', note: 'vantaggio e, se colpisci, +1d8 · si spende solo se colpisci', max: D => D.pb, rest: 'long'}
      ]
    },
    d: 'Montare e smontare ti costa solo 1,5 metri. Una volta per turno un attacco con un’arma ha vantaggio e, se colpisce, +1d8 ai danni: un numero di volte pari al bonus di competenza, e l’uso si spende solo se colpisci.'
  },
  {
    id: 'cavCorona',
    n: 'Cavaliere della Corona',
    src: 'DSQ',
    req: {f: 'scudiero'},
    r: ['dan', 'sup'],
    d: 'Il tuo comando fa attaccare un alleato come reazione.'
  },
  {
    id: 'cavRosa',
    n: 'Cavaliere della Rosa',
    src: 'DSQ',
    req: {f: 'scudiero'},
    r: ['sup'],
    d: 'Il tuo esempio dà PF temporanei agli alleati che ti vedono.'
  },
  {
    id: 'cavSpada',
    n: 'Cavaliere della Spada',
    src: 'DSQ',
    req: {f: 'scudiero'},
    r: ['dif'],
    d: 'Un nemico che attacca un altro deve fare i conti con te.'
  },
  // ---- Giganti
  {
    id: 'colpoGiganti',
    n: 'Colpo dei Giganti',
    src: 'BGG',
    req: {m: 1},
    r: ['dan', 'con'],
    pick: {opt: ['Fuoco', 'Gelo', 'Collina', 'Pietra', 'Nuvole', 'Tempesta']},
    fx: {res: [{id: 'gs', n: 'Colpo dei Giganti', note: 'su un colpo con un’arma', max: D => D.pb, rest: 'long'}]},
    d: 'Su un colpo con un’arma aggiungi l’effetto del gigante scelto: fuoco, gelo, spinta, prono o altro, un numero di volte pari al bonus di competenza.'
  },
  {
    id: 'rune',
    n: 'Plasmatore di Rune',
    src: 'BGG',
    r: ['fuo', 'sup'],
    d: 'Incidi rune magiche che ti fanno lanciare un incantesimo legato a ciascuna.'
  },
  // ---- Planescape
  {
    id: 'scionPiani',
    n: 'Discendente dei Piani Esterni',
    src: 'SIS',
    r: ['dif', 'fuo'],
    pick: {opt: ['Caotico', 'Legale', 'Buono', 'Malvagio', 'Neutrale']},
    d: 'Resistenza a un tipo di danno e un trucchetto legato al piano da cui discendi.'
  },
  // ---- Il Libro delle Molte Cose
  {
    id: 'cartomante',
    n: 'Cartomante',
    src: 'BMT',
    req: {c: 1},
    r: ['con', 'dan'],
    d: 'Infondi un incantesimo in una carta e lo lanci più tardi con un’azione bonus.'
  },
  // ---- Eberron
  {
    id: 'marchio',
    n: 'Marchio del Drago Aberrante',
    src: 'ERW',
    ab: ['cos'],
    r: ['dif', 'dan'],
    pick: {txt: 'Un trucchetto e un incantesimo di 1° livello da stregone'},
    fx: {res: [{id: 'ad', n: 'Marchio aberrante', note: 'una volta senza slot', max: 1, rest: 'long'}]},
    d: 'Un trucchetto e un incantesimo di 1° livello da stregone; lanciandolo puoi spendere un Dado Vita per PF temporanei.'
  }
];

// suppliche occulte (2014) con i requisiti fino al 5° livello; p = patto richiesto
const INVS = [
  {
    id: 'agonizzante',
    n: 'Deflagrazione Agonizzante',
    src: 'PHB',
    req: 'Deflagrazione Occulta',
    r: ['dan'],
    d: 'Aggiungi il modificatore di Carisma ai danni di ogni raggio della Deflagrazione Occulta.'
  },
  {
    id: 'armaturaOmbre',
    n: 'Armatura delle Ombre',
    src: 'PHB',
    r: ['dif'],
    d: 'Lanci Armatura Magica su di te a volontà, senza slot né componenti.'
  },
  {id: 'bestie', n: 'Linguaggio delle Bestie', src: 'PHB', r: ['fuo'], d: 'Lanci Parlare con gli Animali a volontà, senza slot.'},
  {
    id: 'ammaliante',
    n: 'Influenza Ammaliante',
    src: 'PHB',
    r: ['fuo'],
    fx: {sk: ['Inganno', 'Persuasione']},
    d: 'Competenza in Inganno e Persuasione.'
  },
  {
    id: 'antichiSegreti',
    n: 'Libro degli Antichi Segreti',
    src: 'PHB',
    p: 'Tomo',
    r: ['fuo', 'sup'],
    d: 'Trascrivi rituali di qualunque classe nel Libro delle Ombre e li lanci come rituali.'
  },
  {
    id: 'vistaDiavolo',
    n: 'Vista del Diavolo',
    src: 'PHB',
    r: ['dif', 'con'],
    d: 'Vedi normalmente nell’oscurità, anche magica, fino a 36 metri.'
  },
  {id: 'vistaOcculta', n: 'Vista Occulta', src: 'PHB', r: ['fuo'], d: 'Lanci Individuazione del Magico a volontà, senza slot.'},
  {
    id: 'lancia',
    n: 'Lancia Occulta',
    src: 'PHB',
    req: 'Deflagrazione Occulta',
    r: ['dan'],
    d: 'La Deflagrazione Occulta arriva a 90 metri.'
  },
  {id: 'occhiRune', n: 'Occhi del Custode delle Rune', src: 'PHB', r: ['fuo'], d: 'Leggi qualunque scrittura.'},
  {id: 'vigore', n: 'Vigore Immondo', src: 'PHB', r: ['dif'], d: 'Lanci Vita Falsata su di te a volontà come incantesimo di 1° livello.'},
  {
    id: 'dueMenti',
    n: 'Sguardo di Due Menti',
    src: 'PHB',
    r: ['fuo'],
    d: 'Toccando un umanoide consenziente vedi e senti attraverso i suoi sensi.'
  },
  {id: 'molteFacce', n: 'Maschera dai Molti Volti', src: 'PHB', r: ['fuo'], d: 'Lanci Camuffare Sé Stesso a volontà, senza slot.'},
  {
    id: 'visioniNebbie',
    n: 'Visioni Nebbiose',
    src: 'PHB',
    r: ['fuo', 'con'],
    d: 'Lanci Immagine Silenziosa a volontà, senza slot né componenti materiali.'
  },
  {
    id: 'respingente',
    n: 'Deflagrazione Respingente',
    src: 'PHB',
    req: 'Deflagrazione Occulta',
    r: ['con', 'dif'],
    d: 'Ogni raggio della Deflagrazione Occulta che colpisce spinge il bersaglio di 3 metri lontano da te.'
  },
  {
    id: 'cinqueFati',
    n: 'Ladro dei Cinque Fati',
    src: 'PHB',
    r: ['con'],
    d: 'Lanci Anatema una volta con uno slot da warlock, una volta per riposo lungo.'
  },
  {
    id: 'impantanare',
    n: 'Impantanare la Mente',
    src: 'PHB',
    lv: 5,
    r: ['con'],
    d: 'Lanci Lentezza una volta con uno slot da warlock, una volta per riposo lungo.'
  },
  {
    id: 'unoOmbre',
    n: 'Un Tutt’uno con le Ombre',
    src: 'PHB',
    lv: 5,
    r: ['fuo', 'dif'],
    d: 'In un’area di luce fioca o oscurità diventi invisibile finché non ti muovi o agisci.'
  },
  {
    id: 'malaugurio',
    n: 'Segno del Malaugurio',
    src: 'PHB',
    lv: 5,
    r: ['con'],
    d: 'Lanci Scagliare Maledizione una volta con uno slot da warlock, una volta per riposo lungo.'
  },
  {
    id: 'aspettoLuna',
    n: 'Aspetto della Luna',
    src: 'XGE',
    p: 'Tomo',
    r: ['fuo'],
    d: 'Non hai bisogno di dormire: anche il riposo lungo lo passi vigile.'
  },
  {
    id: 'mantelloMosche',
    n: 'Mantello di Mosche',
    src: 'XGE',
    lv: 5,
    r: ['dif', 'con'],
    fx: {res: [{id: 'flies', n: 'Mantello di Mosche', note: 'azione bonus', max: 1, rest: 'short'}]},
    d: 'Con l’azione bonus uno sciame ti circonda: vantaggio a Intimidire, svantaggio alle altre prove su Carisma, e danni da veleno a chi ti finisce il turno accanto.'
  },
  {
    id: 'presaHadar',
    n: 'Presa di Hadar',
    src: 'XGE',
    req: 'Deflagrazione Occulta',
    r: ['con'],
    d: 'Una volta per turno, un raggio della Deflagrazione Occulta che colpisce tira il bersaglio di 3 metri verso di te.'
  },
  {
    id: 'letargia',
    n: 'Lancia della Letargia',
    src: 'XGE',
    req: 'Deflagrazione Occulta',
    r: ['con'],
    d: 'Una volta per turno, un raggio della Deflagrazione Occulta che colpisce riduce di 3 metri la velocità del bersaglio fino al tuo prossimo turno.'
  },
  {
    id: 'esagonoFollia',
    n: 'Sortilegio della Follia',
    src: 'XGE',
    lv: 5,
    req: 'Sortilegio o una maledizione da warlock',
    r: ['dan'],
    d: 'Con l’azione bonus il bersaglio del tuo Sortilegio e chi gli sta vicino subiscono danni psichici pari al modificatore di Carisma.'
  },
  {
    id: 'tombaLevistus',
    n: 'Tomba di Levistus',
    src: 'XGE',
    lv: 5,
    r: ['dif'],
    fx: {res: [{id: 'tomb', n: 'Tomba di Levistus', note: 'reazione · 10 PF temporanei per livello', max: 1, rest: 'short'}]},
    d: 'Come reazione a un danno ti chiudi nel ghiaccio: PF temporanei pari a 10 per livello, ma resti incapacitato fino al tuo prossimo turno.'
  },
  {
    id: 'menteOcculta',
    n: 'Mente Occulta',
    src: 'TCE',
    r: ['dif'],
    fx: {conc: 1},
    d: 'Vantaggio ai TS su Costituzione per mantenere la concentrazione.'
  },
  {
    id: 'scribaLontano',
    n: 'Scriba Lontano',
    src: 'TCE',
    lv: 5,
    p: 'Tomo',
    r: ['fuo'],
    d: 'Chi scrive il suo nome nel tuo Libro delle Ombre riceve i tuoi messaggi: lanci Inviare verso di lui senza spendere slot.'
  },
  {
    id: 'servitu',
    n: 'Servitù Immortale',
    src: 'TCE',
    lv: 5,
    r: ['dif', 'con'],
    d: 'Lanci Animare Morti una volta senza slot, una volta per riposo lungo.'
  }
];

// incantesimi: [nome, livello, liste (w warlock, c chierico, p paladino), segni (C concentrazione, R rituale, H ostile, G cura),
//   tempo, gittata, durata, componenti, ruoli, descrizione ({CD} e {M} diventano i numeri della scheda), tiri, manuale]
// tiri: 'dmg:3d6:radiosi:1d6' (base, tipo, per slot superiore) · 'cant:1d10:forza' (trucchetto che cresce al 5°) · 'heal:1d8+M:1d8'
const SPX = [
  [
    'Tocco Gelido',
    0,
    'w',
    'H',
    '1 azione',
    '36 m',
    '1 round',
    'V, S',
    'dan',
    'Attacco a distanza con incantesimo: necrotici, e fino al tuo prossimo turno il bersaglio non recupera punti ferita. Un non morto ha anche svantaggio ad attaccarti.',
    'cant:1d8:necrotici'
  ],
  [
    'Spruzzo Velenoso',
    0,
    'w',
    'H',
    '1 azione',
    '3 m',
    'Istantanea',
    'V, S',
    'dan',
    'Tiro salvezza su Costituzione (CD {CD}) o danni da veleno.',
    'cant:1d12:veleno'
  ],
  [
    'Colpo Accurato',
    0,
    'w',
    'C',
    '1 azione',
    '9 m',
    '1 round',
    'S',
    'dan',
    'Al tuo prossimo turno hai vantaggio al primo tiro per colpire contro il bersaglio.'
  ],
  [
    'Interdizione alle Lame',
    0,
    'w',
    '',
    '1 azione',
    'Incantatore',
    '1 round',
    'V, S',
    'dif',
    'Fino alla fine del tuo prossimo turno hai resistenza ai danni contundenti, perforanti e taglienti delle armi.'
  ],
  [
    'Amicizia',
    0,
    'w',
    'C',
    '1 azione',
    'Incantatore',
    '1 minuto',
    'S, M',
    'fuo',
    'Vantaggio alle prove di Carisma contro una creatura non ostile. Alla fine se ne accorge, e si offende.'
  ],
  [
    'Creare Falò',
    0,
    'w',
    'CH',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S',
    'con',
    'Un falò in un quadrato di 1,5 metri: chi c’è dentro o ci entra fa un TS su Destrezza (CD {CD}) o subisce danni da fuoco.',
    'cant:1d8:fuoco',
    'XGE'
  ],
  [
    'Morsa del Gelo',
    0,
    'w',
    'H',
    '1 azione',
    '18 m',
    'Istantanea',
    'V, S',
    'dan',
    'TS su Costituzione (CD {CD}) o danni da freddo, e svantaggio al prossimo attacco con un’arma.',
    'cant:1d6:freddo',
    'XGE'
  ],
  [
    'Infestazione',
    0,
    'w',
    'H',
    '1 azione',
    '9 m',
    'Istantanea',
    'V, S, M',
    'con',
    'TS su Costituzione (CD {CD}) o danni da veleno, e il bersaglio si sposta di 1,5 metri in una direzione a caso.',
    'cant:1d6:veleno',
    'XGE'
  ],
  [
    'Pietra Magica',
    0,
    'w',
    '',
    '1 azione bonus',
    'Contatto',
    '1 minuto',
    'V, S',
    'dan',
    'Fino a tre sassolini diventano proiettili magici: con l’attacco del tuo incantesimo fanno 1d6 + {M} contundenti.',
    'dmg:1d6+M:contundenti',
    'XGE'
  ],
  [
    'Rombo di Tuono',
    0,
    'w',
    'H',
    '1 azione',
    '1,5 m',
    'Istantanea',
    'S',
    'dan',
    'Chi ti sta accanto fa un TS su Costituzione (CD {CD}) o subisce danni da tuono.',
    'cant:1d6:tuono',
    'XGE'
  ],
  [
    'Rintocco dei Morti',
    0,
    'wc',
    'H',
    '1 azione',
    '18 m',
    'Istantanea',
    'V, S',
    'dan',
    'TS su Saggezza (CD {CD}) o danni necrotici: d8 se è illeso, d12 se è già ferito.',
    'cant:1d12:necrotici',
    'XGE'
  ],
  [
    'Lama Roboante',
    0,
    'w',
    'H',
    '1 azione',
    '1,5 m',
    '1 round',
    'S, M',
    'dan',
    'Un attacco in mischia con l’arma: se colpisci, il bersaglio è avvolto da energia di tuono e se si muove prima del tuo turno subisce 1d8 danni da tuono (che crescono al 5°).',
    '',
    'TCE'
  ],
  [
    'Lama della Fiamma Verde',
    0,
    'w',
    'H',
    '1 azione',
    '1,5 m',
    'Istantanea',
    'S, M',
    'dan',
    'Un attacco in mischia con l’arma: se colpisci, una fiamma verde salta su un’altra creatura entro 1,5 metri e le infligge {M} danni da fuoco (di più dal 5°).',
    '',
    'TCE'
  ],
  [
    'Esca del Fulmine',
    0,
    'w',
    'H',
    '1 azione',
    '4,5 m',
    'Istantanea',
    'V',
    'con',
    'TS su Forza (CD {CD}) o il bersaglio viene tirato di 3 metri verso di te e, se finisce accanto a te, subisce danni da fulmine.',
    'cant:1d8:fulmine',
    'TCE'
  ],
  [
    'Scheggia Mentale',
    0,
    'w',
    'H',
    '1 azione',
    '18 m',
    '1 round',
    'V',
    'con',
    'TS su Intelligenza (CD {CD}) o danni psichici, e −1d4 al suo prossimo tiro salvezza.',
    'cant:1d6:psichici',
    'TCE'
  ],
  [
    'Esplosione di Lame',
    0,
    'w',
    'H',
    '1 azione',
    '1,5 m',
    'Istantanea',
    'V',
    'dan',
    'Ogni creatura accanto a te fa un TS su Destrezza (CD {CD}) o subisce danni da forza.',
    'cant:1d6:forza',
    'TCE'
  ],
  ['Luce', 0, 'c', '', '1 azione', 'Contatto', '1 ora', 'V, M', 'fuo', 'Un oggetto emana luce intensa per 6 metri e fioca per altri 6.'],
  ['Riparare', 0, 'c', '', '1 minuto', 'Contatto', 'Istantanea', 'V, S, M', 'fuo', 'Ripari una singola rottura o strappo in un oggetto.'],
  [
    'Resistenza',
    0,
    'c',
    'C',
    '1 azione',
    'Contatto',
    '1 minuto',
    'V, S, M',
    'sup',
    'Una creatura aggiunge 1d4 a un tiro salvezza a sua scelta.'
  ],
  [
    'Fiamma Sacra',
    0,
    'c',
    'H',
    '1 azione',
    '18 m',
    'Istantanea',
    'V, S',
    'dan',
    'TS su Destrezza (CD {CD}) o danni radiosi; la copertura non aiuta.',
    'cant:1d8:radiosi'
  ],
  ['Salvare i Morenti', 0, 'c', '', '1 azione', 'Contatto', 'Istantanea', 'V, S', 'sup', 'Una creatura viva a 0 PF diventa stabile.'],
  [
    'Taumaturgia',
    0,
    'c',
    '',
    '1 azione',
    '9 m',
    'Fino a 1 minuto',
    'V',
    'fuo',
    'Piccoli prodigi: voce tonante, fiamme che tremano, porte che sbattono, occhi che cambiano.'
  ],
  [
    'Guida',
    0,
    'c',
    'C',
    '1 azione',
    'Contatto',
    '1 minuto',
    'V, S',
    'sup',
    'La creatura aggiunge 1d4 a una prova di caratteristica a sua scelta.'
  ],
  [
    'Parola di Radiosità',
    0,
    'c',
    'H',
    '1 azione',
    '1,5 m',
    'Istantanea',
    'V, M',
    'dan',
    'Chi scegli entro 1,5 metri fa un TS su Costituzione (CD {CD}) o subisce danni radiosi.',
    'cant:1d6:radiosi',
    'XGE'
  ],
  // 1° livello
  [
    'Armatura di Agathys',
    1,
    'w',
    '',
    '1 azione',
    'Incantatore',
    '1 ora',
    'V, S, M',
    'dif',
    '5 PF temporanei per livello dello slot; chi ti colpisce in mischia mentre li hai subisce altrettanti danni da freddo.'
  ],
  [
    'Braccia di Hadar',
    1,
    'w',
    'H',
    '1 azione',
    'Incantatore (3 m)',
    'Istantanea',
    'V, S',
    'con',
    'Chi ti sta entro 3 metri fa un TS su Forza (CD {CD}): se fallisce subisce danni necrotici e perde la reazione, se lo supera subisce solo metà danni.',
    'dmg:2d6:necrotici:1d6'
  ],
  [
    'Charme su Persone',
    1,
    'w',
    '',
    '1 azione',
    '9 m',
    '1 ora',
    'V, S',
    'fuo',
    'Un umanoide fa un TS su Saggezza (CD {CD}), con vantaggio se lo state combattendo, o ti considera un amico. Poi sa di essere stato ammaliato.'
  ],
  [
    'Comprensione dei Linguaggi',
    1,
    'w',
    'R',
    '1 azione',
    'Incantatore',
    '1 ora',
    'V, S, M',
    'fuo',
    'Capisci ogni lingua parlata e scritta.'
  ],
  [
    'Ritirata Rapida',
    1,
    'w',
    'C',
    '1 azione bonus',
    'Incantatore',
    '10 minuti',
    'V, S',
    'dif',
    'Puoi fare lo Scatto con l’azione bonus a ogni turno.'
  ],
  [
    'Rimprovero Infernale',
    1,
    'w',
    'H',
    '1 reazione',
    '18 m',
    'Istantanea',
    'V, S',
    'dan',
    'Chi ti ha appena ferito fa un TS su Destrezza (CD {CD}) o subisce danni da fuoco, la metà se lo supera.',
    'dmg:2d10:fuoco:1d10'
  ],
  [
    'Sortilegio',
    1,
    'w',
    'CH',
    '1 azione bonus',
    '27 m',
    '1 ora',
    'V, S, M',
    'dan',
    'Maledici una creatura: +1d6 necrotici a ogni tuo colpo su di lei e svantaggio alle prove di una caratteristica. Se cade, sposti la maledizione.'
  ],
  [
    'Scrittura Illusoria',
    1,
    'w',
    'R',
    '1 minuto',
    'Contatto',
    '10 giorni',
    'S, M',
    'fuo',
    'Un messaggio leggibile solo da chi scegli; gli altri vedono un testo qualunque.'
  ],
  [
    'Protezione dal Bene e dal Male',
    1,
    'wcp',
    'C',
    '1 azione',
    'Contatto',
    '10 minuti',
    'V, S, M',
    'dif',
    'Aberrazioni, celestiali, elementali, folletti, immondi e non morti hanno svantaggio contro la creatura protetta, che non può essere ammaliata, spaventata o posseduta da loro.'
  ],
  [
    'Servitore Inosservato',
    1,
    'w',
    'R',
    '1 azione',
    '18 m',
    '1 ora',
    'V, S, M',
    'fuo',
    'Una forza invisibile esegue piccoli compiti per te.'
  ],
  [
    'Dardo Stregato',
    1,
    'w',
    'CH',
    '1 azione',
    '9 m',
    '1 minuto',
    'V, S, M',
    'dan',
    'Attacco con incantesimo: 1d12 fulmine; finché ti concentri, a ogni tuo turno con l’azione infliggi di nuovo 1d12.',
    'dmg:1d12:fulmine:1d12'
  ],
  [
    'Incutere Paura',
    1,
    'w',
    'CH',
    '1 azione',
    '18 m',
    '1 minuto',
    'V',
    'con',
    'TS su Saggezza (CD {CD}) o il bersaglio è spaventato da te; ripete il tiro a fine turno.',
    '',
    'XGE'
  ],
  [
    'Anatema',
    1,
    'c',
    'CH',
    '1 azione',
    '9 m',
    '1 minuto',
    'V, S, M',
    'con',
    'Fino a tre creature fanno un TS su Carisma (CD {CD}) o sottraggono 1d4 ai tiri per colpire e ai tiri salvezza.'
  ],
  [
    'Benedizione',
    1,
    'cp',
    'C',
    '1 azione',
    '9 m',
    '1 minuto',
    'V, S, M',
    'sup',
    'Fino a tre creature aggiungono 1d4 ai tiri per colpire e ai tiri salvezza.'
  ],
  [
    'Comando',
    1,
    'cp',
    'H',
    '1 azione',
    '18 m',
    '1 round',
    'V',
    'con',
    'Un ordine di una parola: TS su Saggezza (CD {CD}) o il bersaglio lo esegue (avvicinati, cadi, fermati, fuggi, lascia).'
  ],
  [
    'Creare o Distruggere Acqua',
    1,
    'c',
    '',
    '1 azione',
    '9 m',
    'Istantanea',
    'V, S, M',
    'fuo',
    'Crei o distruggi fino a 40 litri d’acqua.'
  ],
  [
    'Cura Ferite',
    1,
    'cp',
    'G',
    '1 azione',
    'Contatto',
    'Istantanea',
    'V, S',
    'sup',
    'La creatura toccata recupera 1d8 + {M} punti ferita.',
    'heal:1d8+M:1d8'
  ],
  [
    'Individuazione del Bene e del Male',
    1,
    'cp',
    'C',
    '1 azione',
    'Incantatore',
    '10 minuti',
    'V, S',
    'fuo',
    'Percepisci aberrazioni, celestiali, elementali, folletti, immondi e non morti entro 9 metri, e i luoghi consacrati o profanati.'
  ],
  [
    'Individuazione del Magico',
    1,
    'cp',
    'CR',
    '1 azione',
    'Incantatore',
    '10 minuti',
    'V, S',
    'fuo',
    'Percepisci la magia entro 9 metri e ne vedi l’aura e la scuola.'
  ],
  [
    'Individuazione di Veleni e Malattie',
    1,
    'cp',
    'CR',
    '1 azione',
    'Incantatore',
    '10 minuti',
    'V, S, M',
    'fuo',
    'Percepisci veleni, creature velenose e malattie entro 9 metri.'
  ],
  [
    'Dardo Tracciante',
    1,
    'c',
    'H',
    '1 azione',
    '36 m',
    '1 round',
    'V, S',
    'dan',
    'Attacco con incantesimo: radiosi, e il prossimo attacco contro il bersaglio ha vantaggio.',
    'dmg:4d6:radiosi:1d6'
  ],
  [
    'Parola Guaritrice',
    1,
    'c',
    'G',
    '1 azione bonus',
    '18 m',
    'Istantanea',
    'V',
    'sup',
    'Una creatura che vedi recupera 1d4 + {M} punti ferita.',
    'heal:1d4+M:1d4'
  ],
  [
    'Infliggi Ferite',
    1,
    'c',
    'H',
    '1 azione',
    'Contatto',
    'Istantanea',
    'V, S',
    'dan',
    'Attacco in mischia con incantesimo: danni necrotici.',
    'dmg:3d10:necrotici:1d10'
  ],
  ['Purificare Cibo e Bevande', 1, 'cp', 'R', '1 azione', '3 m', 'Istantanea', 'V, S', 'fuo', 'Rendi puri cibo e bevande entro 1,5 metri.'],
  [
    'Santuario',
    1,
    'c',
    '',
    '1 azione bonus',
    '9 m',
    '1 minuto',
    'V, S, M',
    'sup',
    'Chi vuole attaccare la creatura protetta fa prima un TS su Saggezza (CD {CD}); se fallisce deve scegliere un altro bersaglio. Finisce se lei attacca.'
  ],
  ['Scudo della Fede', 1, 'cp', 'C', '1 azione bonus', '18 m', '10 minuti', 'V, S, M', 'dif', 'Una creatura ottiene +2 alla CA.'],
  [
    'Cerimonia',
    1,
    'cp',
    'R',
    '1 ora',
    'Contatto',
    'Istantanea',
    'V, S, M',
    'fuo',
    'Uno dei riti sacri: benedire l’acqua, un matrimonio, una veglia, una sepoltura e altri.',
    '',
    'XGE'
  ],
  [
    'Duello Obbligato',
    1,
    'p',
    'C',
    '1 azione bonus',
    '9 m',
    '1 minuto',
    'V',
    'dif',
    'TS su Saggezza (CD {CD}) o la creatura ha svantaggio ad attaccare altri che non siano te e non può allontanarsi da te.'
  ],
  [
    'Eroismo',
    1,
    'p',
    'C',
    '1 azione',
    'Contatto',
    '1 minuto',
    'V, S',
    'sup',
    'Immune allo spavento, e {M} PF temporanei all’inizio di ogni suo turno.'
  ],
  [
    'Favore Divino',
    1,
    'p',
    'C',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dan',
    'I tuoi attacchi con le armi infliggono 1d4 radiosi in più.',
    'dmg:1d4:radiosi'
  ],
  [
    'Punizione Ardente',
    1,
    'p',
    'CH',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V',
    'dan',
    'Il prossimo colpo in mischia infligge 1d6 fuoco in più e il bersaglio brucia: 1d6 a ogni suo turno finché non supera un TS su Costituzione (CD {CD}).',
    'dmg:1d6:fuoco:1d6'
  ],
  [
    'Punizione Tonante',
    1,
    'p',
    'CH',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V',
    'con',
    'Il prossimo colpo in mischia infligge 2d6 tuono in più e, se il bersaglio fallisce un TS su Forza (CD {CD}), viene spinto di 3 metri e cade prono.',
    'dmg:2d6:tuono'
  ],
  [
    'Punizione Collerica',
    1,
    'p',
    'CH',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V',
    'con',
    'Il prossimo colpo in mischia infligge 1d6 psichici in più e il bersaglio rischia di restare spaventato (TS su Saggezza, CD {CD}).',
    'dmg:1d6:psichici'
  ],
  // 2° livello
  [
    'Nube di Pugnali',
    2,
    'w',
    'CH',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S, M',
    'con',
    'Un cubo di 1,5 metri di lame vorticanti: 4d4 taglienti a chi ci entra o ci inizia il turno.',
    'dmg:4d4:taglienti:2d4'
  ],
  [
    'Corona di Follia',
    2,
    'w',
    'CH',
    '1 azione',
    '36 m',
    '1 minuto',
    'V, S',
    'con',
    'TS su Saggezza (CD {CD}) o un umanoide attacca chi scegli tu prima di muoversi; ogni turno spendi l’azione per mantenerlo.'
  ],
  [
    'Oscurità',
    2,
    'w',
    'C',
    '1 azione',
    '18 m',
    '10 minuti',
    'V, M',
    'con',
    'Una sfera di 4,5 metri di oscurità magica: la scurovisione non vede attraverso.'
  ],
  [
    'Affascinare',
    2,
    'w',
    'H',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S',
    'con',
    'Chi ti sente fa un TS su Saggezza (CD {CD}) o ha svantaggio a Percezione per notare altri che non siano te.'
  ],
  [
    'Blocca Persone',
    2,
    'wc',
    'CH',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S, M',
    'con',
    'Un umanoide fa un TS su Saggezza (CD {CD}) o è paralizzato: ogni colpo da vicino è un critico. Ripete il tiro a fine turno. Un bersaglio in più per slot superiore.'
  ],
  [
    'Invisibilità',
    2,
    'w',
    'C',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S, M',
    'fuo',
    'La creatura toccata diventa invisibile finché non attacca o lancia un incantesimo.'
  ],
  [
    'Immagine Speculare',
    2,
    'w',
    '',
    '1 azione',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dif',
    'Tre copie illusorie ti circondano e possono attirare gli attacchi al posto tuo.'
  ],
  [
    'Passo Velato',
    2,
    'w',
    '',
    '1 azione bonus',
    'Incantatore',
    'Istantanea',
    'V',
    'dif',
    'Ti teletrasporti in uno spazio libero che vedi entro 9 metri.'
  ],
  [
    'Raggio di Indebolimento',
    2,
    'w',
    'CH',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S',
    'con',
    'Attacco con incantesimo: il bersaglio infligge metà danni con le armi basate sulla Forza.'
  ],
  [
    'Frantumare',
    2,
    'w',
    'H',
    '1 azione',
    '18 m',
    'Istantanea',
    'V, S, M',
    'dan',
    'Una sfera di 3 metri: TS su Costituzione (CD {CD}) o danni da tuono, la metà se lo supera.',
    'dmg:3d8:tuono:1d8'
  ],
  [
    'Movimenti del Ragno',
    2,
    'w',
    'C',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S, M',
    'fuo',
    'La creatura cammina su pareti e soffitti con le mani libere.'
  ],
  [
    'Suggestione',
    2,
    'w',
    'CH',
    '1 azione',
    '9 m',
    '8 ore',
    'V, M',
    'fuo',
    'Una frase ragionevole: TS su Saggezza (CD {CD}) o la creatura segue il consiglio.'
  ],
  [
    'Vincolo Terrestre',
    2,
    'w',
    'CH',
    '1 azione',
    '90 m',
    '1 minuto',
    'V',
    'con',
    'Una creatura che vola fa un TS su Forza (CD {CD}) o scende a terra e non può più volare.',
    '',
    'XGE'
  ],
  [
    'Fitta Mentale',
    2,
    'w',
    'CH',
    '1 azione',
    '18 m',
    '1 ora',
    'S',
    'dan',
    'TS su Saggezza (CD {CD}) o danni psichici, e per un’ora sai sempre dov’è; se lo supera subisce solo metà danni.',
    'dmg:3d8:psichici:1d8',
    'XGE'
  ],
  [
    'Lama d’Ombra',
    2,
    'w',
    'C',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dan',
    'Una spada d’ombra: 2d8 psichici, con vantaggio nella luce fioca o al buio.',
    'dmg:2d8:psichici',
    'XGE'
  ],
  [
    'Conoscenza Presa in Prestito',
    2,
    'wc',
    '',
    '1 azione',
    'Incantatore',
    '1 ora',
    'V, S, M',
    'fuo',
    'Per un’ora hai competenza in un’abilità a scelta.',
    '',
    'SCC'
  ],
  [
    'Balzo Cinetico',
    2,
    '',
    'C',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'S',
    'dif',
    '+3 metri di velocità, salti di 3 metri e attraversi le creature senza attacchi di opportunità.',
    '',
    'SCC'
  ],
  ['Aiuto', 2, 'cp', '', '1 azione', '9 m', '8 ore', 'V, S, M', 'sup', 'Fino a tre creature aumentano di 5 i PF massimi e attuali.'],
  [
    'Augurio',
    2,
    'c',
    'R',
    '1 minuto',
    'Incantatore',
    'Istantanea',
    'V, S, M',
    'fuo',
    'Chiedi se un’azione nei prossimi 30 minuti porterà bene, male, entrambi o niente.'
  ],
  [
    'Cecità/Sordità',
    2,
    'c',
    'H',
    '1 azione',
    '9 m',
    '1 minuto',
    'V',
    'con',
    'TS su Costituzione (CD {CD}) o il bersaglio è accecato o assordato.'
  ],
  [
    'Calmare Emozioni',
    2,
    'c',
    'C',
    '1 azione',
    '18 m',
    '1 minuto',
    'V, S',
    'con',
    'In una sfera di 6 metri spegni charme e paura, o rendi indifferenti gli ostili (TS su Carisma, CD {CD}).'
  ],
  [
    'Fiamma Perenne',
    2,
    'c',
    '',
    '1 azione',
    'Contatto',
    'Finché dissolta',
    'V, S, M',
    'fuo',
    'Una fiamma che non scalda e non si consuma.'
  ],
  [
    'Potenziare Caratteristica',
    2,
    'c',
    'C',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S, M',
    'sup',
    'Vantaggio alle prove di una caratteristica a scelta e altri benefici.'
  ],
  ['Trovare Trappole', 2, 'c', '', '1 azione', '36 m', 'Istantanea', 'V, S', 'fuo', 'Percepisci la presenza di trappole che vedi.'],
  [
    'Riposo Inviolato',
    2,
    'c',
    'R',
    '1 azione',
    'Contatto',
    '10 giorni',
    'V, S, M',
    'fuo',
    'Un cadavere non si decompone e non può diventare non morto.'
  ],
  [
    'Ristorare Inferiore',
    2,
    'cp',
    '',
    '1 azione',
    'Contatto',
    'Istantanea',
    'V, S',
    'sup',
    'Togli una malattia o una condizione: accecato, assordato, paralizzato o avvelenato.'
  ],
  [
    'Localizzare Oggetto',
    2,
    'cp',
    'C',
    '1 azione',
    'Incantatore',
    '10 minuti',
    'V, S, M',
    'fuo',
    'Senti la direzione di un oggetto che conosci entro 300 metri.'
  ],
  [
    'Preghiera di Guarigione',
    2,
    'c',
    'G',
    '10 minuti',
    '9 m',
    'Istantanea',
    'V',
    'sup',
    'Fino a sei creature recuperano 2d8 + {M} punti ferita.',
    'heal:2d8+M:1d8'
  ],
  [
    'Protezione dal Veleno',
    2,
    'cp',
    '',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S',
    'dif',
    'Neutralizzi un veleno; vantaggio ai TS contro l’avvelenamento e resistenza ai danni da veleno.'
  ],
  [
    'Silenzio',
    2,
    'c',
    'CR',
    '1 azione',
    '36 m',
    '10 minuti',
    'V, S',
    'con',
    'Una sfera di 6 metri dove non passa alcun suono: niente incantesimi con componenti verbali.'
  ],
  [
    'Arma Spirituale',
    2,
    'c',
    'H',
    '1 azione bonus',
    '18 m',
    '1 minuto',
    'V, S',
    'dan',
    'Un’arma spettrale che attacca con l’azione bonus a ogni turno: 1d8 + {M} forza.',
    'dmg:1d8+M:forza'
  ],
  [
    'Legame di Interdizione',
    2,
    'c',
    '',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S, M',
    'dif',
    'La creatura toccata ha +1 a CA e TS e resistenza a tutti i danni; tu subisci gli stessi danni che subisce lei.'
  ],
  [
    'Zona di Verità',
    2,
    'cp',
    '',
    '1 azione',
    '18 m',
    '10 minuti',
    'V, S',
    'fuo',
    'In una sfera di 4,5 metri chi fallisce un TS su Carisma (CD {CD}) non può mentire.'
  ],
  [
    'Punizione Marchiante',
    2,
    'p',
    'CH',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V',
    'con',
    'Il prossimo colpo con un’arma infligge 2d6 radiosi in più; il bersaglio, se invisibile, diventa visibile ed emette luce.',
    'dmg:2d6:radiosi:1d6'
  ],
  [
    'Trova Cavalcatura',
    2,
    'p',
    '',
    '10 minuti',
    '9 m',
    'Istantanea',
    'V, S',
    'fuo',
    'Uno spirito ti serve come cavalcatura leale e intelligente.'
  ],
  ['Arma Magica', 2, 'p', 'C', '1 azione bonus', 'Contatto', '1 ora', 'V, S', 'dan', 'Un’arma non magica diventa +1 a colpire e ai danni.'],
  // 3° livello
  [
    'Controincantesimo',
    3,
    'w',
    '',
    '1 reazione',
    '18 m',
    'Istantanea',
    'S',
    'con',
    'Interrompi un incantesimo mentre viene lanciato: riesce da solo fino al 3° livello, oltre serve una prova.'
  ],
  [
    'Dissolvi Magie',
    3,
    'wcp',
    '',
    '1 azione',
    '36 m',
    'Istantanea',
    'V, S',
    'sup',
    'Termina gli incantesimi su una creatura o un oggetto: fino al 3° livello da solo, oltre con una prova.'
  ],
  [
    'Paura',
    3,
    'w',
    'CH',
    '1 azione',
    'Incantatore (cono di 9 m)',
    '1 minuto',
    'V, S, M',
    'con',
    'Chi è nel cono fa un TS su Saggezza (CD {CD}) o lascia cadere ciò che tiene ed è costretto a fuggire, spaventato.'
  ],
  ['Volare', 3, 'w', 'C', '1 azione', 'Contatto', '10 minuti', 'V, S, M', 'fuo', 'La creatura toccata vola a 18 metri.'],
  ['Forma Gassosa', 3, 'w', 'C', '1 azione', 'Contatto', '1 ora', 'V, S, M', 'fuo', 'Diventi una nebbia che passa per le fessure.'],
  [
    'Fame di Hadar',
    3,
    'w',
    'CH',
    '1 azione',
    '45 m',
    '1 minuto',
    'V, S, M',
    'con',
    'Una sfera di 6 metri di buio e gelo: 2d6 freddo all’inizio del turno e 2d6 acido alla fine a chi c’è dentro.',
    'dmg:2d6:freddo'
  ],
  [
    'Trama Ipnotica',
    3,
    'w',
    'CH',
    '1 azione',
    '36 m',
    '1 minuto',
    'S, M',
    'con',
    'Un cubo di 9 metri di colori: chi lo vede fa un TS su Saggezza (CD {CD}) o resta incapacitato e affascinato finché non subisce danni o non lo scuotono.'
  ],
  [
    'Cerchio Magico',
    3,
    'wcp',
    '',
    '1 minuto',
    '3 m',
    '1 ora',
    'V, S, M',
    'dif',
    'Un cilindro che tiene fuori, o dentro, un tipo di creatura.'
  ],
  ['Immagine Maggiore', 3, 'w', 'C', '1 azione', '36 m', '10 minuti', 'V, S, M', 'fuo', 'Un’illusione grande, con suoni, odori e calore.'],
  [
    'Rimuovi Maledizione',
    3,
    'wcp',
    '',
    '1 azione',
    'Contatto',
    'Istantanea',
    'V, S',
    'sup',
    'Termina tutte le maledizioni su una creatura o un oggetto.'
  ],
  ['Linguaggi', 3, 'wc', '', '1 azione', 'Contatto', '1 ora', 'V, M', 'fuo', 'La creatura capisce e parla ogni lingua.'],
  [
    'Tocco del Vampiro',
    3,
    'w',
    'CH',
    '1 azione',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dan',
    'Attacco in mischia con incantesimo: 3d6 necrotici e recuperi metà dei danni; ripetibile a ogni turno.',
    'dmg:3d6:necrotici:1d6'
  ],
  [
    'Nemici Ovunque',
    3,
    'w',
    'CH',
    '1 azione',
    '36 m',
    '1 minuto',
    'V, S',
    'con',
    'TS su Intelligenza (CD {CD}) o la creatura non distingue amici e nemici.',
    '',
    'XGE'
  ],
  [
    'Fortezza dell’Intelletto',
    3,
    'w',
    'C',
    '1 azione',
    '9 m',
    '1 ora',
    'V',
    'dif',
    'Resistenza ai danni psichici e vantaggio ai TS su Intelligenza, Saggezza e Carisma.',
    '',
    'TCE'
  ],
  [
    'Manto Spirituale',
    3,
    'wcp',
    'C',
    '1 azione bonus',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dan',
    'I tuoi colpi entro 3 metri infliggono 1d8 in più (radiosi, necrotici o freddo) e chi ti sta vicino perde 3 metri di velocità.',
    'dmg:1d8:radiosi',
    'TCE'
  ],
  [
    'Passo Tonante',
    3,
    'w',
    'H',
    '1 azione',
    '27 m',
    'Istantanea',
    'V',
    'dif',
    'Ti teletrasporti in uno spazio che vedi, anche con un compagno accanto a te. Chi era entro 3 metri da dove sei sparito fa un TS su Costituzione (CD {CD}) o subisce danni da tuono, la metà se lo supera.',
    'dmg:3d10:tuono:1d10',
    'XGE'
  ],
  [
    'Evoca Demoni Minori',
    3,
    'w',
    'C',
    '1 azione',
    '18 m',
    '1 ora',
    'V, S, M',
    'con',
    'Un tiro di dado decide quali demoni compaiono: sono ostili a tutti, te compreso. Con il sangue di un umanoide ucciso da poco tracci un cerchio che non possono attraversare.',
    '',
    'XGE'
  ],
  ['Evoca Folletto', 3, 'w', 'C', '1 azione', '27 m', '1 ora', 'V, S, M', 'dan', 'Uno spirito fatato combatte al tuo fianco.', '', 'TCE'],
  [
    'Evoca Prole delle Ombre',
    3,
    'w',
    'C',
    '1 azione',
    '36 m',
    '1 ora',
    'V, S, M',
    'con',
    'Uno spirito d’ombra che spaventa e combatte al tuo fianco.',
    '',
    'TCE'
  ],
  [
    'Evoca Non Morto',
    3,
    'w',
    'C',
    '1 azione',
    '27 m',
    '1 ora',
    'V, S, M',
    'dan',
    'Uno spirito non morto combatte al tuo fianco.',
    '',
    'TCE'
  ],
  [
    'Chiaroveggenza',
    3,
    'c',
    'C',
    '10 minuti',
    '1,5 km',
    '10 minuti',
    'V, S, M',
    'fuo',
    'Un sensore invisibile in un luogo che conosci: vedi o senti attraverso.'
  ],
  [
    'Intermittenza',
    3,
    '',
    '',
    '1 azione',
    'Incantatore',
    '1 minuto',
    'V, S',
    'dif',
    'Alla fine di ogni tuo turno, con un 11 o più sul d20 sparisci nel Piano Etereo fino al tuo turno dopo.'
  ],
  [
    'Animare Morti',
    3,
    'c',
    '',
    '1 minuto',
    '3 m',
    'Istantanea',
    'V, S, M',
    'dan',
    'Un cadavere diventa uno scheletro o uno zombi al tuo servizio.'
  ],
  [
    'Faro di Speranza',
    3,
    'c',
    'C',
    '1 azione',
    '9 m',
    '1 minuto',
    'V, S',
    'sup',
    'Vantaggio ai TS su Saggezza e contro la morte, e le cure danno il massimo.'
  ],
  [
    'Scagliare Maledizione',
    3,
    'c',
    'CH',
    '1 azione',
    'Contatto',
    '1 minuto',
    'V, S',
    'con',
    'TS su Saggezza (CD {CD}) o una maledizione a scelta: svantaggio, azioni perse o 1d8 necrotici in più dai tuoi colpi.'
  ],
  [
    'Luce Diurna',
    3,
    'cp',
    '',
    '1 azione',
    '18 m',
    '1 ora',
    'V, S',
    'fuo',
    'Una sfera di 18 metri di luce intensa che dissolve l’oscurità magica.'
  ],
  [
    'Glifo di Interdizione',
    3,
    'c',
    '',
    '1 ora',
    'Contatto',
    'Finché dissolto',
    'V, S, M',
    'con',
    'Un glifo che esplode o rilascia un incantesimo quando scatta.'
  ],
  [
    'Parola Guaritrice di Massa',
    3,
    'c',
    'G',
    '1 azione bonus',
    '18 m',
    'Istantanea',
    'V',
    'sup',
    'Fino a sei creature recuperano 1d4 + {M} punti ferita.',
    'heal:1d4+M:1d4'
  ],
  [
    'Fondersi nella Pietra',
    3,
    'c',
    'R',
    '1 azione',
    'Contatto',
    '8 ore',
    'V, S',
    'fuo',
    'Entri in un blocco di pietra abbastanza grande da contenerti.'
  ],
  [
    'Protezione dall’Energia',
    3,
    'c',
    'C',
    '1 azione',
    'Contatto',
    '1 ora',
    'V, S',
    'dif',
    'Resistenza a un tipo di danno: acido, freddo, fuoco, fulmine o tuono.'
  ],
  [
    'Rinascita',
    3,
    'cp',
    '',
    '1 azione',
    'Contatto',
    'Istantanea',
    'V, S, M',
    'sup',
    'Una creatura morta da non più di un minuto torna in vita con 1 PF (diamanti per 300 M.O.).'
  ],
  [
    'Inviare',
    3,
    'c',
    '',
    '1 azione',
    'Illimitata',
    '1 round',
    'V, S, M',
    'fuo',
    'Un messaggio di 25 parole a una creatura che conosci, che può rispondere.'
  ],
  ['Parlare con i Morti', 3, 'c', '', '1 azione', '3 m', '10 minuti', 'V, S, M', 'fuo', 'Un cadavere risponde a cinque domande.'],
  [
    'Guardiani Spirituali',
    3,
    'c',
    'CH',
    '1 azione',
    'Incantatore (4,5 m)',
    '10 minuti',
    'V, S, M',
    'dan',
    'Spiriti attorno a te: chi entra o inizia il turno nell’area dimezza la velocità e fa un TS su Saggezza (CD {CD}) o subisce 3d8 radiosi.',
    'dmg:3d8:radiosi:1d8'
  ],
  [
    'Camminare sull’Acqua',
    3,
    'c',
    'R',
    '1 azione',
    '9 m',
    '1 ora',
    'V, S, M',
    'fuo',
    'Fino a dieci creature camminano su acqua e liquidi.'
  ],
  [
    'Vedere l’Invisibilità',
    2,
    '',
    '',
    '1 azione',
    'Incantatore',
    '1 ora',
    'V, S, M',
    'fuo',
    'Vedi le creature e gli oggetti invisibili, e quello che sta nel Piano Etereo.'
  ]
];
