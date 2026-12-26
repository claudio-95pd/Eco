const C = {
  id: 'johan',
  name: 'Johan Carrol',
  line: 'Paladino · Giuramento della Fedeltà · Umano',
  hd: 10,
  cast: 'car',
  castTitle: 'Fortitudo',
  abil: () => ({for: 16, des: 8, cos: 14, int: 8, sag: 10, car: 16}),
  race: 'umano',
  arm: ['l', 'm', 'p', 's'],
  mart: 1,
  feats3: ['pam'],
  build: {
    role: ['dif', 'dan'],
    pts: {4: [{k: 'asi'}], 5: []},
    def: {4: {asi: {for: 2}}},
    prep: {list: 'p', n: D => Math.max(1, D.m.car + Math.floor(D.L / 2))},
    tips: {
      dan: {
        for: 'Forza 18: +1 a colpire e ai danni con lancia, calcio e giavellotti',
        fortunato: 'Tre tiri da rifare: non sprechi le Punizioni',
        allerta: 'Agisci per primo e scegli il bersaglio',
        'Favore Divino': '+1d4 radiosi a ogni colpo, anche con il calcio della lancia',
        'Punizione Ardente': 'Danni in più che continuano a bruciare'
      },
      dif: {
        sentinella: 'Con l’arma su asta chi entra nella tua portata si ferma: i nemici restano su di te',
        robusto: '+8 punti ferita subito e 2 in più a ogni livello',
        resiliente: 'Su Costituzione: non perdi la concentrazione su Benedizione e Scudo della Fede',
        'Scudo della Fede': '+2 alla CA, a te o a chi incassa',
        'Duello Obbligato': 'Costringe un nemico a pensare solo a te'
      },
      sup: {
        car: 'Carisma 18: CD più alta e un incantesimo preparato in più',
        leader: 'PF temporanei a tutto il gruppo prima di ogni scontro',
        Benedizione: '+1d4 a colpire e ai tiri salvezza per tre alleati',
        'Ristorare Inferiore': 'Toglie veleni, malattie e paralisi',
        Eroismo: 'Niente paura e PF temporanei ogni turno'
      },
      con: {
        sentinella: 'Ferma chi prova a superarti',
        uccisoreMaghi: 'Punisce gli incantatori che ti stanno accanto',
        Comando: 'Una parola e il nemico cade o fugge',
        'Punizione Tonante': 'Spinge e butta a terra'
      },
      fuo: {
        osservatore: 'Percezione e Indagare passive +5',
        prodigio: 'Maestria in Persuasione o Inganno',
        'Zona di Verità': 'Interrogatori senza bugie',
        'Individuazione del Bene e del Male': 'Scopri chi si nasconde dietro una faccia'
      }
    }
  },
  hp: {3: 28, 4: 36, 5: 44},
  ac: D => [
    ['Cotta di maglia', 16],
    ['Scudo', 2]
  ],
  speed: 9,
  saves: ['sag', 'car'],
  skills: ['Atletica', 'Inganno', 'Percezione', 'Persuasione', 'Religione'],
  skillDis: {Furtività: 'cotta di maglia'},
  senses: '',
  langs: 'Comune, Dragnul, Elfico (qualche frase, senza sapere da dove venga)',
  profs: 'Tutte le armature, scudi, armi semplici e da guerra',
  tools: 'Trucchi per il camuffamento',
  gear: 'Cotta di maglia, scudo con l’emblema del Padre (simbolo sacro), lancia, 5 giavellotti, fasce di lino per il petto, il pendente a forma di zanna di Veliana, trucchi per il camuffamento, dotazione da esploratore, lettera di assegnazione a Dorea.',
  castNote: D =>
    `Prepari ${D.m.car + Math.floor(D.L / 2)} incantesimi oltre a quelli del Giuramento. Il focus è l’emblema sullo scudo: con lancia e scudo in mano lanci gli incantesimi con componente materiale, mentre quelli solo V, S richiedono una mano libera.`,
  slots: L =>
    L >= 5
      ? [
          {id: '1', lv: 1, max: 4},
          {id: '2', lv: 2, max: 2}
        ]
      : [{id: '1', lv: 1, max: 3}],
  resources: (L, m, pb, D) => [
    {
      id: 'loh',
      n: 'Imposizione delle Mani',
      note: 'azione, a contatto · non agisce su non morti e costrutti',
      max: 5 * L,
      loh: 1,
      rest: 'long'
    },
    {
      id: 'cd',
      n: 'Incanalare Divinità',
      note: 'azione bonus · torna con un riposo breve',
      max: 1,
      rest: 'short',
      acts: [
        {
          n: 'Nome del Traditore',
          fx: 'traitor',
          say: `Additi una creatura entro 9 m: vantaggio ai tuoi attacchi contro di lei per 1 minuto. Lei fa un TS su Saggezza CD ${D.dc} o, per lo stesso tempo, ha svantaggio contro chiunque non sia tu.`
        },
        {
          n: 'Grido di Fedeltà',
          thp: L,
          calm: 1,
          clear: ['Affascinato', 'Spaventato'],
          say: `Tu e chi scegli entro 9 m che ti sente: ${L} punti ferita temporanei; chi è affascinato o spaventato smette di esserlo.`
        }
      ]
    },
    {
      id: 'ds',
      n: 'Percezione del Divino',
      note: 'azione · 18 m',
      max: 1 + m.car,
      rest: 'long',
      acts: [
        {
          n: 'Percepisci',
          say: 'Fino alla fine del tuo prossimo turno conosci la posizione e il tipo di celestiali, immondi e non morti entro 18 m, e senti i luoghi consacrati o profanati.'
        }
      ]
    }
  ],
  // per la stima degli scontri del master: cosa fa in un turno e che cosa gli resta da spendere (vedi sito/prova.js)
  prova: (D, k) => ({
    f: 1,
    a: {h: D.m.for + D.pb, d: `1d6+${D.m.for + 2}`, n: D.L >= 5 ? 2 : 1},
    b: {h: D.m.for + D.pb, d: `1d4+${D.m.for + 2}`},
    sm: Array(k.s('2'))
      .fill('3d8')
      .concat(Array(k.s('1')).fill('2d8')),
    adv: k.r('cd')
  }),
  attacks: D => {
    const m = D.m,
      pb = D.pb,
      L = D.L;
    return [
      {
        ic: `__I_a_lancia__`,
        n: 'Lancia',
        note: 'mischia 1,5 m · perforanti · Duellare' + (L >= 5 ? ' · due attacchi per azione' : ''),
        hit: m.for + pb,
        dmg: `1d6+${m.for + 2}`,
        type: 'perforanti',
        smite: 1
      },
      {
        ic: `__I_a_calcio__`,
        n: 'Calcio della lancia',
        note: 'azione bonus dopo l’Attacco · contundenti',
        hit: m.for + pb,
        dmg: `1d4+${m.for + 2}`,
        type: 'contundenti',
        smite: 1
      },
      {
        ic: `__I_a_giavellotto__`,
        n: 'Giavellotto',
        note: 'lancio 9/36 m · perforanti',
        hit: m.for + pb,
        dmg: `1d6+${m.for}`,
        type: 'perforanti'
      },
      {ic: `__I_a_punizione__`, n: 'Punizione Divina', kind: 'smite', note: 'su un colpo in mischia · radiosi'}
    ];
  },
  fx: {
    wrath: {n: 'Punizione Collerica', r: 10, d: '+1d6 psichici al prossimo colpo in mischia, e il bersaglio rischia lo spavento'},
    traitor: {n: 'Nome del Traditore', r: 10, adv: 'atk', incap: 1, d: 'vantaggio ai tiri per colpire contro il traditore'},
    undead: {n: 'Non morto o immondo', toggle: 1, d: 'la Punizione Divina infligge 1d8 in più'}
  },
  fxMine: ['wrath', 'traitor', 'undead'],
  fxShow: L => ['bless', 'sof', 'hero', 'wrath', 'traitor', 'undead', 'aid', 'guide', 'sanct', 'invis'],
  turn: L => [
    [
      'Azione',
      [L >= 5 ? 'Attacco, due colpi' : 'Attacco', 'Imposizione delle Mani', 'Benedizione', 'Eroismo', 'Comando', 'Percezione del Divino']
    ],
    ['Azione bonus', ['Calcio della lancia', 'Scudo della Fede', 'Punizione Collerica', 'Nome del Traditore', 'Grido di Fedeltà']],
    ['Reazione', ['Attacco di opportunità, anche contro chi entra nella tua portata']],
    ['Su un colpo', ['Punizione Divina']]
  ],
  spells: [
    {
      n: 'Comando',
      lv: 1,
      tag: 'Giuramento',
      harm: 1,
      comp: 'V',
      time: '1 azione',
      range: '18 m',
      dur: '1 round',
      d: D =>
        `Pronunci un ordine di una parola. Il bersaglio effettua un tiro salvezza su Saggezza (CD ${D.dc}) o lo esegue nel suo prossimo turno: avvicinati, cadi, fermati, fuggi, lascia. Non ha effetto sui non morti né su chi non capisce la tua lingua. Con slot superiori: una creatura in più per livello.`
    },
    {
      n: 'Allarme',
      lv: 1,
      tag: 'Giuramento',
      comp: 'V, S, M (una campanella e un filo d’argento)',
      time: '1 minuto',
      range: '9 m',
      dur: '8 ore',
      d: 'Sorvegli una porta, una finestra o un’area fino a un cubo di 6 metri. Quando una creatura Minuscola o più grande la tocca o vi entra, ti avvisa con un richiamo mentale che ti sveglia, oppure con una campanella udibile entro 18 metri. Puoi indicare chi non fa scattare l’allarme.'
    },
    {
      n: 'Benedizione',
      prep: 1,
      lv: 1,
      conc: 1,
      r: 10,
      fx: 'bless',
      comp: 'V, S, M (qualche goccia d’acqua santa)',
      time: '1 azione',
      range: '9 m',
      dur: '1 minuto',
      d: 'Fino a tre creature aggiungono 1d4 ai tiri per colpire e ai tiri salvezza. Con slot superiori: una creatura in più per livello.'
    },
    {
      n: 'Scudo della Fede',
      prep: 1,
      lv: 1,
      conc: 1,
      r: 100,
      fx: 'sof',
      comp: 'V, S, M (una pergamena con un testo sacro)',
      time: '1 azione bonus',
      range: '18 m',
      dur: '10 minuti',
      d: 'Una creatura a tua scelta ottiene +2 alla CA. Su di te la porta a 20.'
    },
    {
      n: 'Eroismo',
      prep: 1,
      lv: 1,
      conc: 1,
      r: 10,
      fx: 'hero',
      comp: 'V, S',
      time: '1 azione',
      range: 'Contatto',
      dur: '1 minuto',
      d: D =>
        `La creatura toccata è immune alla condizione spaventato e all’inizio di ogni suo turno ottiene ${D.m.car} punti ferita temporanei. Con slot superiori: una creatura in più per livello. Serve una mano libera.`
    },
    {
      n: 'Punizione Collerica',
      prep: 1,
      lv: 1,
      conc: 1,
      r: 10,
      fx: 'wrath',
      comp: 'V',
      time: '1 azione bonus',
      range: 'Incantatore',
      dur: '1 minuto',
      d: D =>
        `Il tuo prossimo colpo in mischia infligge 1d6 danni psichici in più, e il bersaglio deve superare un tiro salvezza su Saggezza (CD ${D.dc}) o resta spaventato da te. Per liberarsi deve usare l’azione in una prova di Saggezza contro la stessa CD.`
    },
    {
      n: 'Cura Ferite',
      prep: 1,
      lv: 1,
      from: 4,
      to: 4,
      heal: 1,
      comp: 'V, S',
      time: '1 azione',
      range: 'Contatto',
      dur: 'Istantanea',
      d: D => `La creatura toccata recupera 1d8+${D.m.car} punti ferita. Con slot superiori: +1d8 per livello. Serve una mano libera.`,
      rolls: (D, lv) => [{t: 'cura', k: 'heal', e: `${lv || 1}d8+${D.m.car}`}]
    },
    {
      n: 'Aiuto',
      lv: 2,
      from: 5,
      tag: 'Giuramento',
      fx: 'aid',
      comp: 'V, S, M (una striscia di stoffa bianca)',
      time: '1 azione',
      range: '9 m',
      dur: '8 ore',
      d: 'Fino a tre creature aumentano di 5 i punti ferita massimi e attuali. Non richiede concentrazione: lo lanci al mattino e dura la giornata. Con slot superiori: +5 per livello.',
      onCast: (D, lv, S, notes) => {
        const v = 5 * (lv - 1);
        S.hp += v;
        notes.push(`+${v} punti ferita massimi e attuali`);
      }
    },
    {
      n: 'Zona di Verità',
      lv: 2,
      from: 5,
      tag: 'Giuramento',
      comp: 'V, S',
      time: '1 azione',
      range: '18 m',
      dur: '10 minuti',
      d: D =>
        `Una sfera di 4,5 metri di raggio. Chi vi entra o vi inizia il turno effettua un tiro salvezza su Carisma (CD ${D.dc}); se fallisce, finché resta dentro non può mentire deliberatamente. Sai chi ha superato il tiro e chi no.`
    },
    {
      n: 'Trova Cavalcatura',
      prep: 1,
      lv: 2,
      from: 5,
      comp: 'V, S',
      time: '10 minuti',
      range: '9 m',
      dur: 'Istantanea',
      d: 'Evochi uno spirito che prende la forma di una cavalcatura leale: destriero, pony, cammello, alce o mastino. Comunicate telepaticamente entro 1,5 km, e quando la cavalchi un incantesimo che bersaglia solo te può bersagliare anche lei. Resta finché non scende a 0 punti ferita o la congedi.'
    }
  ],
  features: [
    {
      cat: 'Giuramento della Fedeltà',
      n: 'Principi',
      src: 'Ordine di Vetter',
      d: '<b>Fedeltà prima di tutto.</b> Il tuo giuramento viene prima di corone, contratti e persino della legge imperiale, se questa tradisce la parola data.\n<b>La parola è un patto.</b> Non rompi mai una promessa fatta in buona fede, né la chiedi a cuor leggero.\n<b>Il Culto è la casa di tutti.</b> Onori le mille incarnazioni dei valori del Culto, non una sola, e non giudichi chi le venera in modo diverso dal tuo.\n<b>Proteggi chi crede.</b> Difendi tanto i fedeli quanto gli scettici: la fede altrui, o la sua assenza, non è mai un tuo nemico.'
    },
    {
      cat: 'Giuramento della Fedeltà',
      n: 'Nome del Traditore',
      src: 'Incanalare Divinità · azione bonus',
      d: D =>
        `Additi come traditrice una creatura che puoi vedere entro 9 metri. Per 1 minuto hai vantaggio ai tiri per colpire contro di essa. Inoltre deve superare un tiro salvezza su Saggezza (CD ${D.dc}) o, per la stessa durata, ha svantaggio ai tiri per colpire contro le creature diverse da te. L’effetto termina prima se la creatura scende a 0 punti ferita o se sei incapacitato.`
    },
    {
      cat: 'Giuramento della Fedeltà',
      n: 'Grido di Fedeltà',
      src: 'Incanalare Divinità · azione bonus',
      d: D =>
        `Pronunci ad alta voce il giuramento. Tu e ogni creatura a tua scelta entro 9 metri che può sentirti ottenete ${D.L} punti ferita temporanei, e chi tra voi è affascinato o spaventato smette di esserlo.`
    },
    {
      cat: 'Giuramento della Fedeltà',
      n: 'Incantesimi del Giuramento',
      src: '3° livello',
      d: D =>
        'Allarme e Comando sono sempre preparati e non contano nel numero.' +
        (D.L >= 5 ? ' Dal 5° livello anche Aiuto e Zona di Verità.' : ' Al 5° livello si aggiungono Aiuto e Zona di Verità.')
    },
    {
      cat: 'Paladino',
      n: 'Punizione Divina',
      src: '2° livello',
      d: 'Quando colpisci con un’arma da mischia puoi spendere uno slot per infliggere 2d8 danni radiosi in più, +1d8 per ogni livello dello slot oltre il primo, fino a 5d8. Altri 1d8 contro non morti e immondi. Decidi dopo aver visto il colpo: su un critico i dadi raddoppiano.'
    },
    {
      cat: 'Paladino',
      n: 'Imposizione delle Mani',
      src: '1° livello',
      d: D =>
        `Una riserva di ${5 * D.L} punti che si ricarica con un riposo lungo. Con un’azione tocchi una creatura e le restituisci quanti punti vuoi, oppure ne spendi 5 per curare una malattia o neutralizzare un veleno. Non ha effetto su non morti e costrutti.`
    },
    {
      cat: 'Paladino',
      n: 'Stile di Combattimento: Duellare',
      src: '2° livello',
      d: '+2 ai danni quando impugni un’arma da mischia in una mano e nessun’altra arma. Lo scudo non conta, e il bonus vale anche per il calcio della lancia.'
    },
    {
      cat: 'Paladino',
      n: 'Percezione del Divino',
      src: '1° livello',
      d: D =>
        `Con un’azione, fino alla fine del tuo prossimo turno conosci la posizione e il tipo di celestiali, immondi e non morti entro 18 metri che non siano dietro copertura totale, e percepisci i luoghi consacrati o profanati. ${1 + D.m.car} usi per riposo lungo.`
    },
    {cat: 'Paladino', n: 'Salute Divina', src: '3° livello', d: 'Sei immune alle malattie.'},
    {
      cat: 'Paladino',
      n: 'Attacco Extra',
      src: '5° livello',
      from: 5,
      d: 'Due attacchi ogni volta che usi l’azione di Attacco. Con il calcio della lancia sono tre colpi a turno.'
    },
    {
      cat: 'Talenti',
      n: 'Maestro delle Armi su Asta',
      src: 'Umano variante',
      d: 'Quando usi l’azione di Attacco solo con la lancia, puoi usare l’azione bonus per colpire con il calcio dell’asta: 1d4 contundenti, stessi modificatori.\nMentre impugni la lancia, le creature provocano un tuo attacco di opportunità anche quando entrano nella tua portata.'
    }
  ],
  path: [
    {
      lv: 4,
      d: 'Forza 18: +1 a colpire e ai danni, Atletica +6.\nImposizione delle Mani sale a 20 punti.\nUn incantesimo preparato in più: Cura Ferite.'
    },
    {
      lv: 5,
      d: 'Attacco Extra e bonus di competenza +3.\nSlot di 2° livello, con Aiuto e Zona di Verità sempre preparati.\nTrova Cavalcatura prende il posto di Cura Ferite.'
    }
  ],
  ident: [
    ['Nome che porta', 'Johan Carrol'],
    ['Nome di nascita', 'Johanna Tetralana'],
    ['Età', 'Poco più di vent’anni'],
    ['Origine', 'Nata a Mesina, sangue di Veltania'],
    ['Addestramento', 'Cattedrale di Luminaria'],
    ['Incarico', 'Truppa ausiliaria a Dorea, agli ordini di Farren Sanders, Fedeli del Luminoso'],
    ['Aspetto', 'Ricci castani tagliati corti, una cicatrice a croce sulla guancia, fisico statuario; l’armatura non la toglie quasi mai'],
    ['Ricordo', 'Un pendente a forma di zanna, l’unica cosa che le resta di Veliana'],
    ['Paure', 'I cani. Essere scoperta.']
  ],
  story: [
    {
      t: 'Storia',
      p: [
        'Johanna era una bambina nata a Mesina ma originaria di Veltania. Alla morte del padre, la madre Elicia, stanca e sola, si era risposata con un uomo abusivo e violento, Bernard Tetralana. Adottando il cognome del patrigno, la piccola Johanna visse in un clima di tensione, destinato a spezzarsi bruscamente quando un incendio devastò la loro abitazione a Mesina, portando con sé sia il patrigno sia Elicia.',
        'In quella stessa tragedia perse la vita Lerica, madre della loro vicina. Veliana, figlia mezzelfa di Lerica, distrutta dalla perdita e ormai quindicenne, trovò nella piccola Johanna, che all’epoca aveva appena tre anni, l’unica ragione per andare avanti. Adottandola come una sorella e comprendendo l’impossibilità di sopravvivere in una città grande e costosa come Mesina, Veliana decise di trasferirsi a Dorea.',
        'Quella fragile stabilità, tuttavia, fu spezzata dall’arrivo dei Cani neri, che sottoposero entrambe al Rituale della Manifestazione, deportandole a Luminaria. Johanna non vide più Veliana: di lei conserva solo un pendente a forma di zanna.',
        'Oggi Johanna ha più di vent’anni. Sono trascorsi quindici anni dalla sua cattura e dalla prematura esplosione della sua Volontà.',
        'Ha completato l’addestramento come paladina e, dopo un viaggio affrontato per conto della chiesa, è stata richiesta come truppa ausiliaria proprio a Dorea. Ad accoglierla c’è il suo responsabile, Farren Sanders, incaricato di iniziarla alla via dei Fedeli del Luminoso.',
        'Sotto la pesante armatura, i capelli corti e un fisico statuario, cela la sua identità con il nome di Johan Carrol. Vive nel terrore costante di essere scoperta come donna e ha una profonda fobia per i cani.'
      ]
    },
    {
      t: 'Il sogno',
      p: [
        'Ogni notte lo stesso incubo: un volto sorridente che viene portato via da un uomo con un elmo a forma di cane.',
        'A Dorea si dice che ci sia un’oniromante che interpreta i sogni. Ha deciso di andare da lei.'
      ]
    }
  ]
};
