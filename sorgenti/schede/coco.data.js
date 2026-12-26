const C = {
  id: 'coco',
  name: 'Costantin Louvren',
  line: 'Posseduto · L’Altrove · Patto del Tomo · Umano',
  hd: 8,
  cast: 'car',
  castTitle: 'La voce',
  pact: 1,
  abil: () => ({for: 8, des: 14, cos: 16, int: 8, sag: 10, car: 17}),
  race: 'umano',
  arm: ['l'],
  mart: 0,
  feats3: [],
  pactBoon: 'Tomo',
  inv3: ['agonizzante', 'antichiSegreti'],
  build: {
    role: ['con'],
    pts: {
      4: [
        {k: 'asi'},
        {k: 'cant', list: 'w', n: 1},
        {
          k: 'spell',
          list: 'w',
          n: 1,
          swap: 1,
          extra: [
            'Individuazione del Magico',
            'Sussurri Dissonanti',
            'Individuazione dei Pensieri',
            'Vedere l’Invisibilità',
            'Chiaroveggenza',
            'Intermittenza'
          ]
        }
      ],
      5: [
        {k: 'inv', n: 1, swap: 1},
        {
          k: 'spell',
          list: 'w',
          n: 1,
          swap: 1,
          extra: [
            'Individuazione del Magico',
            'Sussurri Dissonanti',
            'Individuazione dei Pensieri',
            'Vedere l’Invisibilità',
            'Chiaroveggenza',
            'Intermittenza'
          ]
        }
      ]
    },
    def: {
      4: {feat: 'telepatico', ab: 'car', cant: ['Mano Magica'], sp: ['Suggestione']},
      5: {inv: ['respingente'], sp: ['Trama Ipnotica']}
    },
    tips: {
      con: {
        telepatico: '+1 Carisma e Individuazione dei Pensieri gratis',
        respingente: 'Tieni i nemici lontani dalla prima linea',
        presaHadar: 'Tiri i nemici dove vuoi tu',
        'Trama Ipnotica': 'Dal 5°: mette fuori gioco più nemici insieme',
        Suggestione: 'Convinci un nemico a fare quello che vuoi',
        'Scheggia Mentale': '−1d4 al prossimo tiro salvezza: perfetta prima di Blocca Persone',
        'Nube di Pugnali': 'Una zona che nessuno vuole attraversare'
      },
      dan: {
        car: 'Carisma 18: +1 a colpire e ai danni di ogni raggio e CD più alta',
        lancia: 'La Deflagrazione arriva a 90 metri',
        cecchinoMagico: 'Gittata doppia e niente copertura per i bersagli',
        'Fitta Mentale': 'Danni psichici e sai sempre dov’è',
        'Rintocco dei Morti': 'Più danni ai nemici già feriti'
      },
      dif: {
        magoGuerra: 'La concentrazione su Blocca Persone e Sortilegio regge',
        resiliente: 'Su Costituzione: la concentrazione regge',
        menteOcculta: 'Vantaggio a tenere la concentrazione',
        vistaDiavolo: 'Vedi nel buio magico: con Oscurità diventa una trappola',
        'Immagine Speculare': 'Tre copie che si prendono i colpi al posto tuo'
      },
      sup: {
        'Dissolvi Magie': 'Liberi un alleato da un incantesimo',
        Invisibilità: 'Nasconde un alleato',
        Linguaggi: 'Il gruppo parla con chiunque'
      },
      fuo: {
        telepatico: 'Parli nella mente di chi vedi',
        molteFacce: 'Camuffare Sé Stesso quando vuoi',
        visioniNebbie: 'Illusioni silenziose a volontà',
        ammaliante: 'Competenza in Inganno e Persuasione',
        'Mano Magica': 'Apri, prendi e sposti a distanza'
      }
    }
  },
  hp: {3: 27, 4: 35, 5: 43},
  ac: D => [
    ['Armatura di cuoio', 11],
    ['Destrezza', 2]
  ],
  speed: 9,
  saves: ['sag', 'car'],
  saveNote: 'Vantaggio ai tiri salvezza per non essere spaventato. Resistenza ai danni psichici.',
  skills: ['Arcano', 'Furtività', 'Inganno', 'Percezione', 'Rapidità di Mano'],
  senses: 'il patrono ti sveglia se una creatura ostile arriva entro 9 m mentre dormi',
  langs: 'Comune, Orchesco',
  profs: 'Armature leggere, armi semplici',
  tools: 'Arnesi da scasso, trucchi per il camuffamento',
  gear: 'Armatura di cuoio, 2 pugnali, borsa per componenti, il Libro delle Ombre, lanterna schermabile con 3 fiaschette d’olio, acciarino, candele, arnesi da scasso, trucchi per il camuffamento, dotazione da esploratore.',
  castNote: D => `Gli slot del patto sono di ${D.slots[0].lv}° livello e tornano con un riposo breve. Il focus è la borsa per componenti.`,
  slots: L => [{id: 'p', lv: L >= 5 ? 3 : 2, max: 2, rest: 'short', n: 'Slot del patto · ' + (L >= 5 ? 3 : 2) + '°'}],
  resources: (L, m, pb, D) => [
    {
      id: 'sus',
      n: 'Sussurro del Patrono',
      note: 'azione bonus · 18 m',
      max: pb,
      rest: 'long',
      acts: [
        {
          n: 'Chiedi',
          say: 'Scegli una cosa da sapere: il tipo di creatura · immunità, resistenze e vulnerabilità ai danni · se si concentra o è sotto un incantesimo.'
        }
      ]
    },
    {id: 'ms', free: 'Passo Velato', n: 'Passo Velato', note: 'senza slot · Toccato dall’Altrove', max: 1, rest: 'long'},
    {id: 'hex', free: 'Sortilegio', n: 'Sortilegio', note: 'senza slot · Toccato dall’Altrove', max: 1, rest: 'long'}
  ],
  // per la stima degli scontri del master: cosa fa in un turno e che cosa gli resta da spendere (vedi sito/prova.js)
  prova: (D, k) => ({
    f: 0,
    a: {h: D.sa, d: '1d10' + (D.hasI('agonizzante') ? `+${D.m.car}` : ''), n: D.L >= 5 ? 2 : 1},
    x: k.on('hex') || k.r('hex') || k.s('p') ? '1d6' : '',
    o: D.pb,
    big: {ab: 'sag', dc: D.dc, d: (D.L >= 5 ? 5 : 4) + 'd6', half: 1, t: 1, n: k.s('p')}
  }),
  attacks: D => {
    const m = D.m,
      pb = D.pb,
      L = D.L;
    return [
      {
        ic: `__I_a_raggio__`,
        n: 'Deflagrazione Occulta',
        note:
          (D.hasI('lancia') ? '90 m' : '36 m') +
          ' · forza' +
          (L >= 5 ? ' · due raggi' : '') +
          (D.hasI('respingente') ? ' · ogni raggio spinge di 3 m' : ''),
        hit: D.sa,
        dmg: '1d10' + (D.hasI('agonizzante') ? `+${m.car}` : ''),
        type: 'forza',
        beams: L >= 5 ? 2 : 1,
        hex: 1,
        mark: 1
      },
      {
        ic: `__I_a_pugnale__`,
        n: 'Pugnale',
        note: 'mischia o lancio 6/18 m · perforanti',
        hit: m.des + pb,
        dmg: `1d4+${m.des}`,
        type: 'perforanti',
        hex: 1,
        mark: 1
      },
      {
        ic: `__I_a_sussurri__`,
        n: 'Sussurri Dissonanti',
        note: '18 m · TS Saggezza · psichici, e il bersaglio fugge',
        cast: 'Sussurri Dissonanti'
      },
      {ic: `__I_a_marchio__`, n: 'Marchio del Patto', note: 'una volta per turno, su un colpo · psichici · già negli attacchi', flat: pb},
      {
        ic: `__I_a_sortilegio__`,
        n: 'Sortilegio',
        note: 'su ogni colpo al bersaglio maledetto · necrotici · già negli attacchi',
        dmg: '1d6',
        type: 'necrotici',
        only: 1
      }
    ];
  },
  fx: {
    hex: {n: 'Sortilegio', r: 600, d: '+1d6 necrotici a ogni tuo colpo sul bersaglio maledetto'},
    aoa: {n: 'Armatura di Agathys', r: 600, d: 'finché hai i temporanei, chi ti colpisce in mischia subisce danni da freddo'}
  },
  fxMine: ['hex', 'aoa', 'invis'],
  fxShow: L => ['hex', 'aoa', 'invis', 'bless', 'sof', 'hero', 'aid', 'guide', 'sanct'],
  turn: (L, D) => [
    [
      'Azione',
      ['Deflagrazione Occulta', 'Sussurri Dissonanti', 'Blocca Persone', 'Invisibilità'].concat(
        ['Suggestione', 'Trama Ipnotica'].filter(n => D.hasS(n))
      )
    ],
    ['Azione bonus', ['Sortilegio', 'Passo Velato', 'Sussurro del Patrono']],
    ['Reazione', ['Attacco di opportunità con il pugnale']]
  ],
  spells: [
    {
      n: 'Deflagrazione Occulta',
      lv: 0,
      harm: 1,
      comp: 'V, S',
      time: '1 azione',
      range: '36 m',
      dur: 'Istantanea',
      d: D =>
        (D.L >= 5
          ? 'Due raggi, sullo stesso bersaglio o su bersagli diversi, ognuno con il suo tiro per colpire: '
          : 'Un raggio di energia crepitante: ') +
        (D.hasI('agonizzante') ? `1d10+${D.m.car} danni da forza, Deflagrazione Agonizzante inclusa` : '1d10 danni da forza') +
        (D.hasI('respingente') ? '. Ogni raggio che colpisce può spingere il bersaglio di 3 metri lontano da te.' : '.'),
      rolls: D => [{t: 'colpire', k: 'atkref', ref: 'Deflagrazione Occulta'}]
    },
    {
      n: 'Illusione Minore',
      lv: 0,
      comp: 'S, M (un ciuffo di lana)',
      time: '1 azione',
      range: '9 m',
      dur: '1 minuto',
      d: D =>
        `Un suono oppure l’immagine di un oggetto grande al massimo un cubo di 1,5 metri. Chi la esamina con un’azione la smaschera con una prova di Intelligenza (Indagare) contro CD ${D.dc}.`
    },
    {
      n: 'Mano Magica',
      lv: 0,
      opt: 1,
      comp: 'V, S',
      time: '1 azione',
      range: '9 m',
      dur: '1 minuto',
      d: 'Una mano spettrale apre porte e contenitori, porge oggetti, rovescia fiale. Non attacca e non regge più di 5 chili.'
    },
    {
      n: 'Luce',
      lv: 0,
      tag: 'Tomo',
      comp: 'V, M (una lucciola o del muschio fosforescente)',
      time: '1 azione',
      range: 'Contatto',
      dur: '1 ora',
      d: 'Un oggetto toccato emana luce intensa per 6 metri e luce fioca per altri 6. Dura un’ora, senza olio e senza fiamma.'
    },
    {
      n: 'Guida',
      lv: 0,
      tag: 'Tomo',
      conc: 1,
      r: 10,
      fx: 'guide',
      comp: 'V, S',
      time: '1 azione',
      range: 'Contatto',
      dur: '1 minuto',
      d: 'La creatura toccata aggiunge 1d4 a una prova di caratteristica a sua scelta, prima o dopo aver tirato il dado.'
    },
    {
      n: 'Prestidigitazione',
      lv: 0,
      tag: 'Tomo',
      comp: 'V, S',
      time: '1 azione',
      range: '3 m',
      dur: 'Fino a 1 ora',
      d: 'Piccoli trucchi: accendere o spegnere una candela, pulire o sporcare, scaldare o insaporire, far comparire un segno o un ninnolo che dura fino alla fine del turno.'
    },
    {
      n: 'Sussurri Dissonanti',
      lv: 1,
      tag: 'Altrove',
      harm: 1,
      comp: 'V',
      time: '1 azione',
      range: '18 m',
      dur: 'Istantanea',
      d: D =>
        `Solo il bersaglio sente la melodia. Tiro salvezza su Saggezza (CD ${D.dc}): se fallisce subisce ${D.slots[0].lv + 2}d6 danni psichici con lo slot del patto e deve usare subito la reazione per allontanarsi da te quanto può; se lo supera, metà danni e resta dov’è. La fuga provoca attacchi di opportunità.`,
      rolls: (D, lv) => [{t: 'psichici', k: 'dmg', e: `${(lv || D.slots[0].lv) + 2}d6`, save: 'Saggezza', half: 1}]
    },
    {
      n: 'Sortilegio',
      lv: 1,
      tag: 'Toccato',
      conc: 1,
      r: 600,
      fx: 'hex',
      harm: 1,
      comp: 'V, S, M (l’occhio pietrificato di un tritone)',
      time: '1 azione bonus',
      range: '27 m',
      dur: '1 ora',
      d: 'Maledici una creatura: ogni tuo attacco che la colpisce infligge 1d6 danni necrotici in più, e lei ha svantaggio alle prove della caratteristica che scegli. Se scende a 0 punti ferita, in un turno successivo sposti la maledizione su un’altra creatura con un’azione bonus. Con uno slot di 3° livello dura fino a 8 ore.',
      onCast: (D, lv, S, notes) => {
        const r = lv >= 3 ? 4800 : 600;
        S.fx.hex.r = r;
        S.concR = r;
        if (lv >= 3) notes.push('dura fino a 8 ore');
      }
    },
    {
      n: 'Armatura di Agathys',
      lv: 1,
      fx: 'aoa',
      comp: 'V, S, M (una coppa d’acqua)',
      time: '1 azione',
      range: 'Incantatore',
      dur: '1 ora',
      d: D => {
        const v = 5 * D.slots[0].lv;
        return `Una brina spettrale ti ricopre: ${v} punti ferita temporanei con lo slot del patto. Finché ne resta anche uno, chi ti colpisce in mischia subisce ${v} danni da freddo.`;
      },
      onCast: (D, lv, S, notes) => {
        const v = 5 * lv;
        if (v > S.thp) S.thp = v;
        notes.push(`${v} punti ferita temporanei`);
      }
    },
    {
      n: 'Passo Velato',
      lv: 2,
      tag: 'Toccato',
      comp: 'V',
      time: '1 azione bonus',
      range: 'Incantatore',
      dur: 'Istantanea',
      d: 'Una nebbia argentea ti avvolge e ricompari in uno spazio libero che puoi vedere entro 9 metri.'
    },
    {
      n: 'Blocca Persone',
      lv: 2,
      conc: 1,
      r: 10,
      harm: 1,
      comp: 'V, S, M (un piccolo pezzo di ferro dritto)',
      time: '1 azione',
      range: '18 m',
      dur: '1 minuto',
      d: D =>
        `${D.L >= 5 ? 'Due umanoidi, con lo slot di 3° livello, devono' : 'Un umanoide deve'} superare un tiro salvezza su Saggezza (CD ${D.dc}) o restare paralizzati. Ripetono il tiro alla fine di ogni loro turno. I colpi entro 1,5 metri contro di loro sono critici.`
    },
    {
      n: 'Invisibilità',
      lv: 2,
      conc: 1,
      r: 600,
      fx: 'invis',
      comp: 'V, S, M (un ciglio avvolto nella gomma arabica)',
      time: '1 azione',
      range: 'Contatto',
      dur: '1 ora',
      d: D =>
        `${D.L >= 5 ? 'Due creature toccate, con lo slot di 3° livello, diventano' : 'La creatura toccata diventa'} invisibile con tutto ciò che porta. Termina per chi attacca o lancia un incantesimo.`
    },
    {
      n: 'Suggestione',
      lv: 2,
      opt: 1,
      conc: 1,
      r: 4800,
      harm: 1,
      comp: 'V, M (una lingua di serpente e un po’ di miele o una goccia d’olio dolce)',
      time: '1 azione',
      range: '9 m',
      dur: 'Fino a 8 ore',
      d: D =>
        `Una frase o due che suonino ragionevoli. Tiro salvezza su Saggezza (CD ${D.dc}) o la creatura segue il suggerimento come meglio può. Termina se tu o i tuoi compagni la ferite.`
    },
    {
      n: 'Individuazione dei Pensieri',
      lv: 2,
      opt: 1,
      tag: 'Telepatico',
      conc: 1,
      r: 10,
      comp: 'V, S, M (una moneta di rame)',
      time: '1 azione',
      range: 'Incantatore',
      dur: '1 minuto',
      d: D =>
        `Leggi i pensieri di superficie di una creatura entro 9 metri. Con un’azione puoi scavare più a fondo: tiro salvezza su Saggezza (CD ${D.dc}), e in ogni caso lei si accorge dell’intrusione. Lanciato con Telepatico non richiede componenti.`
    },
    {
      n: 'Trama Ipnotica',
      lv: 3,
      opt: 1,
      conc: 1,
      r: 10,
      harm: 1,
      comp: 'S, M (un bastoncino d’incenso acceso o una fiala piena di materiale fosforescente)',
      time: '1 azione',
      range: '36 m',
      dur: '1 minuto',
      d: D =>
        `Colori intrecciati in un cubo di 9 metri. Chi li vede effettua un tiro salvezza su Saggezza (CD ${D.dc}) o resta affascinato, incapacitato e fermo finché non subisce danni o qualcuno non lo scuote con un’azione.`
    },
    {
      n: 'Trova Famiglio',
      lv: 1,
      g: 'Rituali del Tomo',
      rit: 1,
      comp: 'V, S, M (carbone, incenso ed erbe per 10 M.O., consumati in un braciere d’ottone)',
      time: '1 ora e 10 minuti',
      range: '3 m',
      dur: 'Istantanea',
      d: 'Uno spirito in forma di animale. Il gufo vola via senza provocare attacchi di opportunità e può usare l’azione Aiuto per darti vantaggio. Vedi e senti attraverso i suoi sensi entro 30 metri, e può consegnare i tuoi incantesimi a contatto.'
    },
    {
      n: 'Individuazione del Magico',
      lv: 1,
      g: 'Rituali del Tomo',
      rit: 1,
      conc: 1,
      r: 100,
      comp: 'V, S',
      time: '11 minuti',
      range: 'Incantatore',
      dur: '10 minuti',
      d: 'Percepisci la presenza di magia entro 9 metri e, con un’azione, ne vedi l’aura e la scuola.'
    }
  ],
  features: [
    {
      cat: 'L’Altrove',
      n: 'Sussurro del Patrono',
      src: '1° livello · azione bonus',
      d: D =>
        `Chiedi al patrono di una creatura che puoi vedere entro 18 metri e scegli una cosa da sapere: il suo tipo di creatura; le sue immunità, resistenze e vulnerabilità ai danni; se mantiene la concentrazione su un incantesimo o è sotto l’effetto di uno. ${D.pb} usi per riposo lungo.\nIl patrono veglia sul tuo sonno: se una creatura ostile si avvicina entro 9 metri mentre dormi, ti svegli.`
    },
    {
      cat: 'L’Altrove',
      n: 'Marchio del Patto',
      src: '1° livello',
      d: D =>
        `Resistenza ai danni psichici e vantaggio ai tiri salvezza per non essere spaventato. Una volta in ciascuno dei tuoi turni, quando colpisci una creatura con un tiro per colpire, puoi infliggerle ${D.pb} danni psichici in più.\nIl tuo segno sono gli occhi, che a tratti cambiano colore. Chi venera o teme presenze simili lo riconosce d’istinto, nel bene e nel male.`
    },
    {
      cat: 'L’Altrove',
      n: 'Lista di Incantesimi Espansa',
      src: '1° livello',
      d: 'Si aggiungono alla tua lista da warlock: Individuazione del Magico e Sussurri Dissonanti al 1° livello, Individuazione dei Pensieri e Vedere l’Invisibilità al 2°, Chiaroveggenza e Intermittenza al 3°.'
    },
    {
      cat: 'Patto e suppliche',
      n: 'Patto del Tomo',
      src: '3° livello',
      d: 'Il Libro delle Ombre: un quaderno fitto di incisioni ricopiate a memoria. Finché lo hai con te lanci a volontà tre trucchetti scelti da qualsiasi lista: Luce, Guida e Prestidigitazione.'
    },
    {
      cat: 'Patto e suppliche',
      n: 'Deflagrazione Agonizzante',
      inv: 'agonizzante',
      src: 'Supplica',
      d: D => `Aggiungi il modificatore di Carisma (${D.m.car}) ai danni di ogni raggio della Deflagrazione Occulta.`
    },
    {
      cat: 'Patto e suppliche',
      n: 'Libro degli Antichi Segreti',
      inv: 'antichiSegreti',
      src: 'Supplica',
      d: 'Nel Libro trascrivi incantesimi rituali di qualunque classe e li lanci come rituali, senza spendere slot. Dentro ci sono già Trova Famiglio e Individuazione del Magico. Ogni rituale trovato in viaggio si può copiare: 2 ore e 50 M.O. per livello.'
    },
    {
      cat: 'Patto e suppliche',
      n: 'Deflagrazione Respingente',
      src: 'Supplica',
      inv: 'respingente',
      d: 'Ogni raggio della Deflagrazione Occulta che colpisce può spingere il bersaglio di 3 metri in linea retta lontano da te.'
    },
    {
      cat: 'Talenti',
      n: 'Toccato dall’Altrove',
      src: 'Umano variante',
      d: 'Carisma +1. Conosci Passo Velato e Sortilegio: puoi lanciare ciascuno una volta per riposo lungo senza slot, e quando vuoi con gli slot del patto.'
    },
    {
      cat: 'Talenti',
      n: 'Telepatico',
      src: '4° livello',
      feat: 'telepatico',
      d: D =>
        `Parli nella mente di una creatura che puoi vedere entro 18 metri, in una lingua che conosci; lei non può risponderti allo stesso modo.\nUna volta per riposo lungo lanci Individuazione dei Pensieri senza slot e senza componenti (CD ${D.dc}).`
    }
  ],
  path: [
    {
      lv: 4,
      d: 'Talento Telepatico: Carisma 18, CD 14 e attacco +6.\nUn terzo trucchetto, Mano Magica, e un quinto incantesimo, Suggestione.'
    },
    {
      lv: 5,
      d: 'Bonus di competenza +3: Marchio del Patto a 3 danni e tre Sussurri al giorno.\nSlot del patto di 3° livello e due raggi di Deflagrazione Occulta.\nUna terza supplica, Deflagrazione Respingente, e un sesto incantesimo, Trama Ipnotica.'
    }
  ],
  ident: [
    ['Nome', 'Costantin Louvren, detto Coco'],
    ['Origine', 'Mesina, sul Lago Gran Occhio'],
    ['Famiglia', 'Carrenina Swan, la madre. Serafin Louvren, il padre, dei Fedeli del Luminoso'],
    ['Condizione', 'Posseduto. In viaggio da quando era bambino'],
    [
      'Aspetto',
      'Capelli lunghi e sporchi, barba incolta, occhi di due colori, uno verde e uno viola; il cappuccio sempre alzato e una lanterna in mano'
    ],
    ['Paure', 'Il buio. Quello che è diventato.'],
    ['Divieto', 'La voce gli ha ordinato di non tornare mai più a Dorea']
  ],
  story: [
    {
      t: 'Storia',
      p: [
        'Costantin, soprannominato Coco, è un Posseduto ed è originario di un villaggio di nome Mesina, sorto nei pressi del Lago Gran Occhio. Aveva appena dieci anni quando, durante un viaggio a Dorea con la famiglia per acquistare dei barili dal miglior maestro d’ascia, si allontanò dalla madre, Carrenina Swan, inoltrandosi nella foresta di Delatar. Suo padre, Serafin Louvren, militante nei Fedeli del Luminoso, si spinse disperatamente alla sua ricerca per giorni.',
        'Il bambino vagò sperduto finché, calata la notte, trovò rifugio in un piccolo cunicolo ricavato in una fenditura della roccia sporgente. Quella cavità, coperta di strane incisioni, reagì al suo contatto illuminandosi.',
        'Al risveglio, una sola voce imperativa e martellante occupava la sua mente, ordinandogli di non fare mai più ritorno a Dorea. Spinto da quel richiamo, Costantin raggiunse il limitare del bosco giusto in tempo per vedere in lontananza dei carri neri che entravano in città, dando inizio al Rituale della Manifestazione, prima di svenire a terra sopraffatto.',
        'Da quel momento ha iniziato a sentire voci nella sua testa. Terrorizzato dai suoi nuovi poteri e dalla sua stessa essenza, è rimasto bloccato in uno stadio infantile dell’esistenza, arrivando a sviluppare una profonda paura del buio. Sconvolto e in fuga, ha trascorso i successivi trent’anni ininterrottamente in viaggio, alla ricerca disperata di qualcuno che potesse aiutarlo. Lungo la strada, in molti gli hanno parlato di un’oniromante a Dorea.'
      ]
    },
    {
      t: 'Il ritorno',
      p: [
        'È venuto a sapere della distruzione di Mesina ad opera del Flagello del lago. Alcuni degli sfollati hanno raggiunto Dorea, proprio lì dove tutto è iniziato.',
        'Si è rimesso in cammino nella speranza di trovare risposte ai suoi tormenti e, nel profondo del cuore, di poter riabbracciare la sua famiglia.'
      ]
    }
  ]
};
