const C = {
  id: 'shamat',
  name: 'Shamat Darsen Tetralana',
  line: 'Chierico · Dominio del Padre · Mezzo-tiefling',
  hd: 8,
  cast: 'sag',
  castTitle: 'Il dono del Padre',
  abil: () => ({for: 8, des: 14, cos: 14, int: 10, sag: 17, car: 10}),
  race: 'lignaggio',
  arm: ['l', 'm', 's'],
  mart: 0,
  feats3: ['guaritore'],
  build: {
    role: ['sup'],
    pts: {4: [{k: 'asi'}, {k: 'cant', list: 'c', n: 1}], 5: []},
    def: {4: {feat: 'cuoco', ab: 'sag', cant: ['Fiamma Sacra']}},
    prep: {list: 'c', n: D => Math.max(1, D.m.sag + D.L)},
    tips: {
      sup: {
        cuoco: 'Saggezza 18 e cure in più a ogni riposo breve',
        sag: 'Saggezza più alta: CD e cure migliori. Con 17 conviene un talento che dà +1 Saggezza',
        'Parola Guaritrice': 'Cura con l’azione bonus, da lontano',
        'Preghiera di Guarigione': 'Cura tutto il gruppo dopo lo scontro',
        'Faro di Speranza': 'Le cure danno il massimo per un minuto',
        Guida: '+1d4 alle prove degli alleati'
      },
      dif: {
        magoGuerra: 'Concentrazione sicura su Guardiani Spirituali e Blocca Persone',
        resiliente: 'Su Costituzione: la concentrazione regge',
        robusto: '+8 punti ferita subito e 2 in più a ogni livello',
        'Legame di Interdizione': 'Proteggi chi sta in prima linea',
        'Scudo della Fede': '+2 alla CA'
      },
      dan: {
        'Guardiani Spirituali': 'Dal 5°: danni ogni turno a chi ti sta attorno',
        'Arma Spirituale': 'Un attacco in più ogni turno con l’azione bonus',
        'Parola di Radiosità': 'Colpisce chi ti circonda',
        'Rintocco dei Morti': 'Più danni ai nemici già feriti'
      },
      con: {
        'Blocca Persone': 'Paralizza un umanoide: ogni colpo da vicino è critico',
        Silenzio: 'Niente incantesimi nell’area',
        Comando: 'Una parola e il nemico cade o fugge',
        'Fiamma Sacra': 'Danni anche dietro la copertura'
      },
      fuo: {
        telepatico: '+1 Saggezza e parli nella mente di chi vedi',
        osservatore: '+1 Saggezza e Percezione passiva +5',
        Linguaggi: 'Parli con chiunque',
        'Parlare con i Morti': 'Interroghi chi non può più mentire'
      }
    }
  },
  hp: {3: 24, 4: 31, 5: 38},
  ac: D => [
    ['Giaco di maglia', 13],
    ['Destrezza', 2],
    ['Scudo', 2]
  ],
  speed: 9,
  saves: ['sag', 'car'],
  skills: ['Intuizione', 'Medicina', 'Percezione', 'Persuasione', 'Religione', 'Storia'],
  senses: 'scurovisione 18 m',
  langs: 'Comune, Elfico, Nanico',
  profs: 'Armature leggere e medie, scudi, armi semplici',
  tools: (L, D) => (D.hasF('cuoco') ? 'Borsa da erborista, utensili da cuoco' : 'Borsa da erborista'),
  gear: L =>
    'Giaco di maglia sotto il saio, scudo, mazza, balestra leggera e 20 quadrelli, simbolo sacro del Padre (un pendente di legno), libro dei versetti, kit del guaritore, borsa da erborista, ' +
    (L >= 4 ? 'utensili da cuoco, ' : '') +
    'una pagnotta avvolta in un panno, dotazione da sacerdote.',
  healPlus: D => D.m.sag,
  castNote: D =>
    `Prepari ${D.m.sag + D.L} incantesimi oltre a quelli del Dominio. Ogni incantesimo di cura di 1° livello o superiore restituisce ${D.m.sag} punti ferita in più a ogni creatura curata: sono già nei tiri.`,
  slots: L =>
    [
      {id: '1', lv: 1, max: 4},
      {id: '2', lv: 2, max: L >= 4 ? 3 : 2}
    ].concat(L >= 5 ? [{id: '3', lv: 3, max: 2}] : []),
  restBonus: D => [['Pane della Settima Sfornata', Math.max(1, D.m.sag)]].concat(D.hasF('cuoco') ? [['Cuoco', '1d8']] : []),
  resources: (L, m, pb, D) =>
    [
      {
        id: 'cd',
        n: 'Incanalare Divinità',
        note: 'azione · torna con un riposo breve',
        max: 1,
        rest: 'short',
        acts: [
          {
            n: 'Perdono del Padre',
            fx: 'perd',
            say: `Aura di 9 m che ti segue: chi bersaglia te o un alleato nell’aura fa prima un TS su Saggezza CD ${D.dc}.`
          },
          {
            n: 'Scacciare Non Morti',
            say:
              `I non morti entro 9 m che ti vedono o ti sentono fanno un TS su Saggezza CD ${D.dc}` +
              (L >= 5 ? '; quelli di grado di sfida 1/2 o inferiore che falliscono vengono distrutti.' : '.')
          }
        ]
      },
      {
        id: 'kit',
        n: 'Kit del guaritore',
        note: 'usi rimasti · non si recupera riposando',
        max: 10,
        pool: 1,
        rest: 'none',
        acts: [
          {n: 'Stabilizza', say: 'Azione. La creatura morente torna a 1 punto ferita.'},
          {
            n: 'Cura',
            roll: '1d6+4',
            say: 'Azione. Aggiungi i Dadi Vita massimi del bersaglio. Una volta per creatura tra un riposo e l’altro.'
          }
        ]
      }
    ].concat(
      D.hasF('cuoco')
        ? [
            {
              id: 'boc',
              n: 'Bocconcini',
              note: `azione bonus · ${pb} punti ferita temporanei · durano 8 ore`,
              max: pb,
              rest: 'long',
              acts: [{n: 'Mangiane uno', thp: pb}]
            }
          ]
        : []
    ),
  // per la stima degli scontri del master: cosa fa in un turno e che cosa gli resta da spendere (vedi sito/prova.js)
  prova: (D, k) => {
    const n = D.L >= 5 ? 2 : 1;
    return {
      f: 0,
      a: {ab: 'sag', dc: D.dc, d: `${n}d12`, d0: `${n}d8`, n: 1},
      b: k.on('sw') || k.s('2') ? {h: D.sa, d: `1d8+${D.m.sag}`, cast: k.on('sw') ? 0 : 1} : null,
      cu: [`1d4+${2 * D.m.sag}`, k.s('1')],
      big: D.hasS('Guardiani Spirituali') && k.s('3') ? {ab: 'sag', dc: D.dc, d: '3d8', half: 1, t: 2, n: 1, r: 1} : null
    };
  },
  attacks: D => {
    const m = D.m,
      pb = D.pb,
      L = D.L,
      k = L >= 5 ? 2 : 1,
      swl = (D.fx.sw && D.fx.sw.lv) || 2,
      sgl = (D.fx.sg && D.fx.sg.lv) || 3;
    return [
      {
        ic: `__I_a_campana__`,
        n: 'Rintocco dei Morti',
        note: '18 m · TS Saggezza · necrotici',
        save: 1,
        saveAb: 'Saggezza',
        dmgs: [
          ['illeso', `${k}d8`],
          ['ferito', `${k}d12`]
        ]
      },
      {
        ic: `__I_a_armasp__`,
        n: 'Arma Spirituale',
        note: 'azione bonus · forza · resta 1 minuto',
        cast: 'Arma Spirituale',
        live: 'sw',
        hit: D.sa,
        dmg: `${1 + Math.floor((swl - 2) / 2)}d8+${m.sag}`,
        type: 'forza'
      },
      {
        ic: `__I_a_dardo__`,
        n: 'Dardo Tracciante',
        note: '36 m · radiosi · vantaggio al prossimo attacco contro il bersaglio',
        cast: 'Dardo Tracciante'
      }
    ]
      .concat(
        D.hasS('Guardiani Spirituali')
          ? [
              {
                ic: `__I_a_guardiani__`,
                n: 'Guardiani Spirituali',
                note: '4,5 m · TS Saggezza · radiosi, metà se lo supera',
                cast: 'Guardiani Spirituali',
                live: 'sg',
                save: 1,
                saveAb: 'Saggezza',
                half: 1,
                dmgs: [['radiosi', `${sgl}d8`]]
              }
            ]
          : []
      )
      .concat([
        {
          ic: `__I_a_balestra__`,
          n: 'Balestra leggera',
          note: 'gittata 24/96 m · perforanti',
          hit: m.des + pb,
          dmg: `1d8+${m.des}`,
          type: 'perforanti'
        },
        {
          ic: `__I_a_mazza__`,
          n: 'Mazza',
          note: 'mischia · contundenti',
          hit: m.for + pb,
          dmg: '1d6' + (m.for < 0 ? `-${Math.abs(m.for)}` : `+${m.for}`),
          type: 'contundenti'
        }
      ]);
  },
  fx: {
    sw: {n: 'Arma Spirituale', r: 10, d: 'l’arma resta: ogni turno, con l’azione bonus, si sposta e attacca'},
    sg: {n: 'Guardiani Spirituali', r: 100},
    perd: {n: 'Perdono del Padre', r: 10, incap: 1, d: 'chi bersaglia te o un alleato nell’aura fa prima un TS su Saggezza'}
  },
  fxMine: ['sw', 'sg', 'perd'],
  fxShow: (L, D) =>
    ['bless', 'sof', 'sw'].concat(D.hasS('Guardiani Spirituali') ? ['sg'] : []).concat(['perd', 'hero', 'aid', 'guide', 'sanct', 'invis']),
  turn: (L, D) => [
    [
      'Azione',
      ['Rintocco dei Morti', 'Dardo Tracciante', 'Cura Ferite', 'Perdono del Padre', 'Guaritore'].concat(
        D.hasS('Guardiani Spirituali') ? ['Guardiani Spirituali'] : []
      )
    ],
    [
      'Azione bonus',
      ['Parola Guaritrice', 'Arma Spirituale', 'Santuario']
        .concat(D.hasF('cuoco') ? ['Cuoco'] : [])
        .concat(L >= 5 ? ['Parola Guaritrice di Massa'] : [])
    ],
    ['Reazione', ['Attacco di opportunità con la mazza']]
  ],
  spells: [
    {
      n: 'Guida',
      lv: 0,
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
      n: 'Rintocco dei Morti',
      lv: 0,
      harm: 1,
      comp: 'V, S',
      time: '1 azione',
      range: '18 m',
      dur: 'Istantanea',
      d: D => {
        const k = D.L >= 5 ? 2 : 1;
        return `Una campana lugubre suona attorno al bersaglio. Tiro salvezza su Saggezza (CD ${D.dc}) o subisce ${k}d8 danni necrotici, ${k}d12 se gli manca anche un solo punto ferita.`;
      },
      rolls: D => {
        const k = D.L >= 5 ? 2 : 1;
        return [
          {t: 'illeso', k: 'dmg', e: `${k}d8`, save: 'Saggezza'},
          {t: 'ferito', k: 'dmg', e: `${k}d12`, save: 'Saggezza'}
        ];
      }
    },
    {
      n: 'Taumaturgia',
      lv: 0,
      comp: 'V',
      time: '1 azione',
      range: '9 m',
      dur: 'Fino a 1 minuto',
      d: 'Un piccolo prodigio: la voce tuona tre volte più forte, le fiamme tremano o cambiano colore, il terreno vibra, una porta o una finestra sbatte, gli occhi cambiano aspetto. Fino a tre effetti attivi insieme.'
    },
    {
      n: 'Fiamma Sacra',
      lv: 0,
      opt: 1,
      harm: 1,
      comp: 'V, S',
      time: '1 azione',
      range: '18 m',
      dur: 'Istantanea',
      d: D => `Tiro salvezza su Destrezza (CD ${D.dc}) o ${D.L >= 5 ? 2 : 1}d8 danni radiosi. La copertura non aiuta il bersaglio.`,
      rolls: D => [{t: 'radiosi', k: 'dmg', e: (D.L >= 5 ? 2 : 1) + 'd8', save: 'Destrezza'}]
    },
    {
      n: 'Cura Ferite',
      lv: 1,
      tag: 'Dominio',
      heal: 1,
      comp: 'V, S',
      time: '1 azione',
      range: 'Contatto',
      dur: 'Istantanea',
      d: D =>
        `La creatura toccata recupera 1d8+${2 * D.m.sag} punti ferita, Il Padre Segna la Via incluso, e può usare la reazione per muoversi di metà velocità senza provocare attacchi di opportunità. Con slot superiori: +1d8 per livello.`,
      rolls: (D, lv) => [{t: 'cura', k: 'heal', e: `${lv || 1}d8+${2 * D.m.sag}`}]
    },
    {
      n: 'Santuario',
      lv: 1,
      tag: 'Dominio',
      fx: 'sanct',
      r: 10,
      comp: 'V, S, M (un piccolo specchio d’argento)',
      time: '1 azione bonus',
      range: '9 m',
      dur: '1 minuto',
      d: D =>
        `Chi vuole attaccare la creatura protetta o colpirla con un incantesimo dannoso deve prima superare un tiro salvezza su Saggezza (CD ${D.dc}), altrimenti sceglie un altro bersaglio o perde l’attacco. Termina se la creatura protetta attacca, lancia un incantesimo contro un nemico o infligge danni.`
    },
    {
      n: 'Parola Guaritrice',
      prep: 1,
      lv: 1,
      heal: 1,
      comp: 'V',
      time: '1 azione bonus',
      range: '18 m',
      dur: 'Istantanea',
      d: D =>
        `Una creatura che puoi vedere recupera 1d4+${2 * D.m.sag} punti ferita, Il Padre Segna la Via incluso, e può muoversi di metà velocità con la reazione. Rialza un compagno a terra senza avvicinarti. Con slot superiori: +1d4 per livello.`,
      rolls: (D, lv) => [{t: 'cura', k: 'heal', e: `${lv || 1}d4+${2 * D.m.sag}`}]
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
      n: 'Comando',
      prep: 1,
      lv: 1,
      harm: 1,
      comp: 'V',
      time: '1 azione',
      range: '18 m',
      dur: '1 round',
      d: D =>
        `Pronunci un ordine di una parola. Il bersaglio effettua un tiro salvezza su Saggezza (CD ${D.dc}) o lo esegue nel suo prossimo turno: avvicinati, cadi, fermati, fuggi, lascia. Non ha effetto sui non morti né su chi non capisce la tua lingua. Con slot superiori: una creatura in più per livello.`
    },
    {
      n: 'Dardo Tracciante',
      prep: 1,
      lv: 1,
      harm: 1,
      comp: 'V, S',
      time: '1 azione',
      range: '36 m',
      dur: '1 round',
      d: 'Attacco con incantesimo a distanza: 4d6 danni radiosi, e il prossimo tiro per colpire contro il bersaglio prima della fine del tuo prossimo turno ha vantaggio. Con slot superiori: +1d6 per livello.',
      rolls: (D, lv) => [{t: 'colpire', k: 'atk', atk: {n: 'Dardo Tracciante', hit: D.sa, dmg: `${3 + (lv || 1)}d6`, type: 'radiosi'}}]
    },
    {
      n: 'Aiuto',
      lv: 2,
      tag: 'Dominio',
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
      n: 'Calmare Emozioni',
      lv: 2,
      tag: 'Dominio',
      conc: 1,
      r: 10,
      comp: 'V, S',
      time: '1 azione',
      range: '18 m',
      dur: '1 minuto',
      d: D =>
        `Una sfera di 6 metri di raggio; le creature dentro fanno un tiro salvezza su Carisma (CD ${D.dc}). Puoi sopprimere gli effetti che le rendono affascinate o spaventate, oppure renderle indifferenti verso chi era loro ostile finché non vengono attaccate. Può includerti.`
    },
    {
      n: 'Arma Spirituale',
      prep: 1,
      lv: 2,
      fx: 'sw',
      harm: 1,
      comp: 'V, S',
      time: '1 azione bonus',
      range: '18 m',
      dur: '1 minuto',
      d: D =>
        `Un’arma spettrale di forza compare entro gittata e attacca subito: ${(D.sa >= 0 ? '+' : '') + D.sa} a colpire, 1d8+${D.m.sag} danni da forza. Nei turni successivi, con l’azione bonus la sposti di 6 metri e attacca di nuovo. Non richiede concentrazione. Con slot superiori: +1d8 ogni due livelli oltre il 2°.`,
      rolls: (D, lv) => [
        {
          t: 'colpire',
          k: 'atk',
          atk: {n: 'Arma Spirituale', hit: D.sa, dmg: `${1 + Math.floor(((lv || 2) - 2) / 2)}d8+${D.m.sag}`, type: 'forza'}
        }
      ]
    },
    {
      n: 'Ristorare Inferiore',
      prep: 1,
      lv: 2,
      comp: 'V, S',
      time: '1 azione',
      range: 'Contatto',
      dur: 'Istantanea',
      d: 'Pone fine a una malattia oppure a una condizione tra accecato, assordato, avvelenato e paralizzato.'
    },
    {
      n: 'Blocca Persone',
      prep: 1,
      lv: 2,
      from: 4,
      conc: 1,
      r: 10,
      harm: 1,
      comp: 'V, S, M (un piccolo pezzo di ferro dritto)',
      time: '1 azione',
      range: '18 m',
      dur: '1 minuto',
      d: D =>
        `Un umanoide deve superare un tiro salvezza su Saggezza (CD ${D.dc}) o resta paralizzato. Ripete il tiro alla fine di ogni suo turno. I colpi entro 1,5 metri contro di lui sono critici. Con slot superiori: un umanoide in più per livello.`
    },
    {
      n: 'Scudo della Fede',
      prep: 1,
      lv: 1,
      from: 4,
      to: 4,
      conc: 1,
      r: 100,
      fx: 'sof',
      comp: 'V, S, M (una pergamena con un testo sacro)',
      time: '1 azione bonus',
      range: '18 m',
      dur: '10 minuti',
      d: 'Una creatura a tua scelta ottiene +2 alla CA.'
    },
    {
      n: 'Creare Cibo e Acqua',
      lv: 3,
      from: 5,
      tag: 'Dominio',
      comp: 'V, S',
      time: '1 azione',
      range: '9 m',
      dur: 'Istantanea',
      d: 'Compaiono 22,5 kg di cibo e 120 litri d’acqua, abbastanza per quindici persone o cinque cavalcature per un giorno. Il cibo è insipido ma nutriente e va a male dopo 24 ore.'
    },
    {
      n: 'Parola Guaritrice di Massa',
      lv: 3,
      from: 5,
      tag: 'Dominio',
      heal: 1,
      comp: 'V',
      time: '1 azione bonus',
      range: '18 m',
      dur: 'Istantanea',
      d: D =>
        `Fino a sei creature entro gittata recuperano 1d4+${2 * D.m.sag} punti ferita ciascuna, Il Padre Segna la Via incluso, e possono muoversi di metà velocità con la reazione.`,
      rolls: (D, lv) => [{t: 'cura', k: 'heal', e: `${Math.max(1, (lv || 3) - 2)}d4+${2 * D.m.sag}`}]
    },
    {
      n: 'Guardiani Spirituali',
      prep: 1,
      lv: 3,
      from: 5,
      conc: 1,
      r: 100,
      fx: 'sg',
      harm: 1,
      comp: 'V, S, M (un simbolo sacro)',
      time: '1 azione',
      range: 'Incantatore (4,5 m)',
      dur: '10 minuti',
      d: D =>
        `Spiriti protettori ti circondano. Per i nemici l’area è terreno difficile; chi vi entra per la prima volta in un turno o vi inizia il turno effettua un tiro salvezza su Saggezza (CD ${D.dc}): 3d8 danni radiosi, la metà se lo supera. Con slot superiori: +1d8 per livello.`,
      rolls: (D, lv) => [{t: 'radiosi', k: 'dmg', e: `${lv || 3}d8`, save: 'Saggezza', half: 1}]
    },
    {
      n: 'Rinascita',
      prep: 1,
      lv: 3,
      from: 5,
      comp: 'V, S, M (diamanti per 300 M.O., consumati)',
      time: '1 azione',
      range: 'Contatto',
      dur: 'Istantanea',
      d: 'Una creatura morta da non più di 1 minuto torna in vita con 1 punto ferita. Non funziona su chi è morto di vecchiaia e non restituisce parti del corpo mancanti.'
    }
  ],
  features: [
    {
      cat: 'Dominio del Padre',
      n: 'Il Padre Segna la Via',
      src: '1° livello',
      d: D =>
        `Quando lanci un incantesimo di 1° livello o superiore che fa recuperare punti ferita, ogni creatura curata ne recupera ${D.m.sag} in più e può usare la reazione per muoversi fino a metà della sua velocità senza provocare attacchi di opportunità.`
    },
    {
      cat: 'Dominio del Padre',
      n: 'Pane della Settima Sfornata',
      src: '1° livello',
      d: D =>
        `Alla fine di un riposo breve in cui hai spezzato il pane con altre creature, ognuna di loro che spende almeno un Dado Vita recupera ${D.m.sag} punti ferita in più.`
    },
    {
      cat: 'Dominio del Padre',
      n: 'Perdono del Padre',
      src: 'Incanalare Divinità · azione',
      d: D =>
        `Presenti il simbolo sacro ed emani un’aura di 9 metri che si muove con te per 1 minuto, o finché non sei incapacitato. Quando una creatura ostile bersaglia te o una creatura amica nell’aura con un attacco o un incantesimo dannoso, deve prima superare un tiro salvezza su Saggezza (CD ${D.dc}); se fallisce, sceglie un nuovo bersaglio o perde l’attacco. L’aura non protegge dagli effetti ad area.\nChi di voi attacca una creatura ostile, la influenza con un incantesimo o le infligge danni perde la protezione nei suoi confronti fino all’inizio del tuo turno successivo.`
    },
    {
      cat: 'Dominio del Padre',
      n: 'Competenza Bonus',
      src: '1° livello',
      d: 'Intuizione e Medicina. Medicina l’avevi già dall’Ordine, quindi al suo posto Storia.'
    },
    {
      cat: 'Dominio del Padre',
      n: 'Incantesimi del Dominio',
      src: '1° livello',
      d: D =>
        'Cura Ferite, Santuario, Aiuto e Calmare Emozioni sono sempre preparati e non contano nel numero.' +
        (D.L >= 5 ? ' Dal 5° livello anche Creare Cibo e Acqua e Parola Guaritrice di Massa.' : '')
    },
    {
      cat: 'Chierico',
      n: 'Scacciare Non Morti',
      src: 'Incanalare Divinità · azione',
      d: D =>
        `Ogni non morto entro 9 metri che può vederti o sentirti effettua un tiro salvezza su Saggezza (CD ${D.dc}). Chi fallisce è scacciato per 1 minuto o finché non subisce danni: fugge e non può avvicinarsi volontariamente a te.${D.L >= 5 ? ' I non morti di grado di sfida 1/2 o inferiore che falliscono vengono distrutti.' : ''}`
    },
    {
      cat: 'Chierico',
      n: 'Incantesimi rituali',
      src: '1° livello',
      d: 'Puoi lanciare come rituale un incantesimo preparato che ne abbia il descrittore, senza spendere slot.'
    },
    {
      cat: 'Ordine dei Discepoli',
      n: 'Cure alternative',
      src: 'Background',
      d: 'Hai accesso alla lista delle cure dell’Ordine e sai preparare alcune ricette e medicamenti. Con il talento Guaritore puoi usare medicamenti specifici al posto del kit.'
    },
    {
      cat: 'Talenti',
      n: 'Guaritore',
      src: 'Lignaggio personalizzato',
      d: 'Quando stabilizzi una creatura morente con il kit del guaritore, questa torna a 1 punto ferita.\nCon un’azione e un uso del kit curi 1d6+4 punti ferita, più un numero pari ai Dadi Vita massimi della creatura. Ogni creatura può riceverlo una sola volta tra un riposo e l’altro.'
    },
    {
      cat: 'Talenti',
      n: 'Cuoco',
      src: '4° livello',
      feat: 'cuoco',
      d: D =>
        `Utensili da cuoco. Durante un riposo breve cucini per ${4 + D.pb} creature: chi spende almeno un Dado Vita recupera 1d8 punti ferita in più, che si sommano al Pane della Settima Sfornata.\nDopo un riposo lungo prepari ${D.pb} bocconcini che durano 8 ore. Mangiarne uno è un’azione bonus e dà ${D.pb} punti ferita temporanei.`
    },
    {
      cat: 'Sangue',
      n: 'Mezzo-tiefling',
      src: 'Lignaggio personalizzato',
      d: 'Saggezza +2, scurovisione 18 metri e il talento Guaritore. Del sangue tiefling gli restano due corna ricurve tra i capelli e gli occhi color ambra.'
    }
  ],
  path: [
    {
      lv: 4,
      d: 'Talento Cuoco: Saggezza 18, CD 14 e attacco +6, utensili da cuoco.\nUn terzo slot di 2° livello e un quarto trucchetto, Fiamma Sacra.\nDue incantesimi preparati in più: Blocca Persone e Scudo della Fede.'
    },
    {
      lv: 5,
      d: 'Bonus di competenza +3 e due slot di 3° livello.\nGuardiani Spirituali e Rinascita al posto di Scudo della Fede; dal Dominio Creare Cibo e Acqua e Parola Guaritrice di Massa.\nScacciare Non Morti distrugge i non morti più deboli e i trucchetti raddoppiano i dadi.'
    }
  ],
  ident: [
    ['Nome', 'Shamat Darsen Tetralana'],
    ['Età', 'Poco più di trent’anni'],
    ['Origine', 'Malvasia, ai confini con Solandria'],
    ['Ordine', 'Discepoli, ramo povero del Clero'],
    ['Maestra', 'Amadia Tetralana, da cui ha preso il secondo cognome'],
    ['Riferimento a Dorea', 'Farren Sanders, capo dei Fedeli del Luminoso'],
    ['Aspetto', 'Ricci neri arruffati, barba corta, due corna ricurve, occhi ambra; un saio rattoppato sopra la maglia di ferro'],
    ['Paure', 'Le mostruosità. Scoprirsi un uomo mediocre.']
  ],
  story: [
    {
      t: 'Storia',
      p: [
        'Shamat è un mezzo-tiefling originario di Malvasia, un piccolo paesino ai confini con Solandria, che ha dedicato l’intera esistenza al culto. Abbandonato da neonato davanti a un monastero dell’Ordine dei Discepoli, non ha mai conosciuto davvero altro che la fede. Ha ricevuto il cognome riservato ai bastardi del monastero, Darsen, a cui ha deciso di aggiungere quello della sua maestra di cure, Amadia Tetralana.',
        'Privo di particolari doti se non di una ferrea devozione, ha militato a lungo nell’Ordine, viaggiando di villaggio in villaggio. Più che una fede autentica, la sua era però una profonda mancanza di scopo o di alternative: un cieco abbandonarsi alla ripetitività di un gesto o di una parola, aggrappandosi alla speranza che un giorno prendessero senso, esattamente come accadeva per lui con il libro dei versetti.',
        'Ormai adulto, intorno ai trent’anni, ha infine ricevuto il dono dal Padre, ma a quel punto non c’è stato nessuno in grado di addestrarlo. L’arrivo di quei poteri è stato vissuto quasi come una punizione, un fardello tardivo e una costrizione verso uno scopo superiore a cui non sente di dover aspirare. Poiché non è mai stato sottoposto a un Rituale della Manifestazione, nessuno è a conoscenza delle sue capacità ed egli stesso non sa minimamente come utilizzarle.',
        'Non ha cambiato il suo stile di vita: continua a seguire passivamente e metodicamente la sua routine, muovendosi sempre là dove ci si aspetterebbe di trovarlo. Appena venuto a conoscenza della distruzione di Mesina, si è diretto a Dorea per raggiungere il campo degli sfollati, dove gli è stato indicato il capo dell’Ordine dei Fedeli del Luminoso, Farren Sanders.',
        'Sotto la rigida disciplina nasconde profonde insicurezze: ha una paura folle di rivelarsi un uomo mediocre e, soprattutto, è un grande fifone. Manca di coraggio in generale, ma dalle mostruosità è letteralmente terrorizzato.'
      ]
    },
    {
      t: 'Il sogno',
      p: [
        'Un incubo ricorrente: una tiefling dalle corna adornate di gioielli corre verso un grande arco di pietra illuminato e ricoperto di glifi.',
        'Non sa cosa significhi. Ha sentito le dicerie su un’oniromante a Dorea e spera che possa aiutarlo.'
      ]
    }
  ]
};
