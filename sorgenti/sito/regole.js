// le regole in breve: lo schermo del master, e quello che i giocatori trovano con la lente della scheda. Dall'SRD 5.1 in italiano (CC BY 4.0), regole 2014, riassunte; i numeri sono quelli del documento.
// una regola: {n:nome,c:gruppo,a:altri modi di chiamarla,b:in una riga,x:[righe, «• » per i punti],tb:[{h:[intestazioni],r:[[celle]]}]}
import {alfa, esc} from './attrezzi.js';
import {CSS as FORMA, campo} from './forma.js';
// quelle scritte dal master (c:'casa') stanno con le altre: private nel suo quaderno (meta/regole) o condivise con tutti (stato/regole)
export const GRUPPI = [
  ['casa', 'Della casa'],
  ['turno', 'Il turno'],
  ['attacchi', 'Attacchi'],
  ['ferite', 'Ferite e morte'],
  ['cond', 'Condizioni'],
  ['prove', 'Prove'],
  ['mov', 'Movimento'],
  ['mondo', 'Viaggio e ambiente'],
  ['magia', 'Magia'],
  ['cose', 'Oggetti e trappole'],
  ['veleni', 'Veleni e malattie'],
  ['prezzi', 'Prezzi']
];
export const REGOLE = [
  // ---- il turno
  {
    n: 'Che cosa si fa in un turno',
    c: 'turno',
    a: 'azione movimento round',
    b: 'Movimento e un’azione, più un’azione bonus se qualcosa la concede.',
    x: [
      'Un round dura circa 6 secondi. Nel proprio turno ci si muove fino alla propria velocità e si fa un’azione, nell’ordine che si vuole.',
      '• Il movimento si può spezzare: prima e dopo l’azione, e anche fra un attacco e l’altro.',
      '• Azione bonus: una sola, e solo se un privilegio, un incantesimo o altro la concede.',
      '• Una reazione fino all’inizio del turno successivo.',
      '• Un’interazione gratuita con un oggetto: estrarre un’arma, aprire una porta. Per la seconda serve l’azione.',
      '• Parlare in breve non costa niente.'
    ]
  },
  {
    n: 'Azioni in combattimento',
    c: 'turno',
    a: 'elenco azioni lista',
    b: 'Attacco, incantesimo, Aiuto, Cercare, Disimpegno, Nascondersi, Prepararsi, Scatto, Schivata, usare un oggetto.',
    x: [
      '**Attacco.** Uno, o di più con Attacco Extra. Un attacco si può cambiare con lottare o spingere.',
      '**Lanciare un incantesimo.** Secondo il suo tempo di lancio.',
      '**Aiuto.** Vantaggio alla prossima prova di un compagno, o al suo primo attacco contro un nemico entro 1,5 metri da chi aiuta.',
      '**Cercare.** Percezione o Indagare.',
      '**Disimpegno.** Per questo turno il movimento non provoca attacchi di opportunità.',
      '**Nascondersi.** Una prova di Furtività.',
      '**Prepararsi.** Si decide che cosa fare e quando: poi si usa la reazione.',
      '**Scatto.** Altro movimento pari alla velocità.',
      '**Schivata.** Chi attacca ha svantaggio, e vantaggio ai TS su Destrezza, fino al turno dopo.',
      '**Usare un oggetto.** Quando l’oggetto chiede un’azione, o è il secondo del turno.'
    ]
  },
  {
    n: 'Iniziativa e sorpresa',
    c: 'turno',
    a: 'imboscata agguato sorpresi',
    b: 'Chi non si accorge della minaccia è sorpreso: primo turno fermo, niente reazioni fino alla sua fine.',
    x: [
      '• Ognuno fa una prova di Destrezza; un gruppo di creature uguali tira una volta sola.',
      '• A pari iniziativa decide il master tra i suoi e tra mostri e personaggi, i giocatori tra di loro.',
      '• Sorpresa: la Furtività di chi si nasconde contro la Percezione passiva degli altri, uno per uno. Chi non si accorge di niente è sorpreso, anche se i suoi compagni no.',
      '• Chi è sorpreso nel primo turno non si muove e non agisce, e non ha reazioni finché quel turno non finisce.'
    ]
  },
  {
    n: 'Reazioni e attacchi di opportunità',
    c: 'turno',
    a: 'reazione opportunita fuga allontanarsi',
    b: 'Un attacco in mischia, con la reazione, contro chi esce dalla propria portata.',
    x: [
      '• Serve vedere il nemico, e che si allontani muovendosi da solo.',
      '• L’attacco arriva un attimo prima che esca dalla portata.',
      '• Non lo provoca chi usa Disimpegno, chi si teletrasporta o chi viene spostato da altri.',
      '• Una sola reazione, poi si aspetta l’inizio del proprio turno.'
    ]
  },
  {
    n: 'Prepararsi',
    c: 'turno',
    a: 'preparare azione pronta attesa',
    b: 'Si sceglie un segnale e che cosa fare: quando succede, si usa la reazione.',
    x: [
      '• Il segnale deve essere qualcosa che si percepisce. Quando arriva si può anche lasciar perdere.',
      '• Al posto di un’azione si può preparare un movimento.',
      '• Un incantesimo preparato si lancia subito e si trattiene: deve durare 1 azione, richiede concentrazione e lo slot è speso comunque.'
    ]
  },
  {
    n: 'Nascondersi',
    c: 'turno',
    a: 'furtivita nascosto invisibile',
    b: 'Furtività contro la Percezione di chi cerca, o contro la passiva di chi non sta cercando.',
    x: [
      '• Non ci si nasconde da chi vede chiaramente, e fare rumore tradisce.',
      '• Chi è nascosto ha vantaggio all’attacco. Colpito o mancato, da quel momento si sa dov’è.',
      '• In combattimento chi esce allo scoperto e si avvicina di solito viene notato.',
      '• Chi è invisibile può sempre provarci, ma restano rumori e tracce.'
    ]
  },
  // ---- attacchi
  {
    n: 'Copertura',
    c: 'attacchi',
    a: 'riparo muretto feritoia',
    b: 'Mezza: +2 a CA e TS su Destrezza. Tre quarti: +5. Totale: non si può bersagliare.',
    x: ['Vale solo la migliore, non si sommano. Anche una creatura in mezzo dà mezza copertura.'],
    tb: [
      {
        h: ['Copertura', 'CA e TS Destrezza', 'Per esempio'],
        r: [
          ['Mezza', '+2', 'muretto, mobile, tronco sottile, una creatura'],
          ['Tre quarti', '+5', 'saracinesca, feritoia, tronco grosso'],
          ['Totale', 'non bersagliabile', 'nascosto del tutto (le aree possono raggiungerlo)']
        ]
      }
    ]
  },
  {
    n: 'Vantaggio e svantaggio',
    c: 'attacchi',
    a: 'due dadi',
    b: 'Due d20 e si tiene il più alto, o il più basso. Se ci sono tutti e due si annullano.',
    x: [
      '• Più vantaggi non si sommano: si tirano sempre due dadi.',
      '• Se c’è almeno un vantaggio e almeno uno svantaggio si tira un dado solo, anche se da una parte sono di più.',
      '• Attaccare con vantaggio: bersaglio accecato, paralizzato, trattenuto, stordito, privo di sensi; prono ed entro 1,5 metri; oppure chi attacca non è visto.',
      '• Attaccare con svantaggio: bersaglio che non si vede, prono e lontano, che schiva, oltre la gittata normale; oppure un tiro a distanza con un nemico entro 1,5 metri.'
    ]
  },
  {
    n: 'Attacchi a distanza',
    c: 'attacchi',
    a: 'arco balestra gittata lanciare tiro',
    b: 'Svantaggio oltre la gittata normale, e con un nemico entro 1,5 metri.',
    x: [
      '• Due numeri: gittata normale e gittata lunga. Oltre la prima svantaggio, oltre la seconda non si tira.',
      '• Svantaggio se entro 1,5 metri c’è un nemico che vede chi tira e non è incapacitato. Vale anche per gli incantesimi con tiro per colpire.'
    ]
  },
  {
    n: 'Colpo critico',
    c: 'attacchi',
    a: 'venti naturale 20 uno 1 critici',
    b: 'Con un 20 si colpisce sempre e i dadi del danno si tirano due volte. Con un 1 si manca sempre.',
    x: [
      '• Si raddoppiano tutti i dadi dell’attacco, anche quelli in più (attacco furtivo, punizione). I bonus fissi si sommano una volta sola.',
      '• Sono critici anche i colpi entro 1,5 metri contro chi è paralizzato o privo di sensi.'
    ]
  },
  {
    n: 'Lottare e afferrare',
    c: 'attacchi',
    a: 'presa afferrato bloccare lotta trascinare',
    b: 'Al posto di un attacco: Atletica contro Atletica o Acrobazia del bersaglio, che sceglie.',
    x: [
      '• Serve una mano libera; il bersaglio può essere al massimo di una taglia più grande.',
      '• Se riesce, il bersaglio è afferrato: velocità 0.',
      '• Per liberarsi: un’azione, e la stessa prova contrapposta.',
      '• Chi tiene può trascinare, a metà velocità (piena se l’altro è di due taglie più piccolo).',
      '• La presa finisce se chi tiene è incapacitato, o se qualcosa li separa.'
    ]
  },
  {
    n: 'Spingere o buttare a terra',
    c: 'attacchi',
    a: 'spinta prono atterrare gettare',
    b: 'Al posto di un attacco: Atletica contro Atletica o Acrobazia. 1,5 metri indietro, oppure prono.',
    x: ['Il bersaglio può essere al massimo di una taglia più grande, ed entro la portata.']
  },
  {
    n: 'Combattere con due armi',
    c: 'attacchi',
    a: 'due armi seconda mano',
    b: 'Azione Attacco con un’arma leggera: con l’azione bonus un colpo con l’altra, leggera anche lei.',
    x: [
      '• Ai danni del secondo colpo non si aggiunge il modificatore, a meno che sia negativo.',
      '• Se una delle due è da lancio, si può lanciare.'
    ]
  },
  {
    n: 'Colpo senz’armi',
    c: 'attacchi',
    a: 'pugno calcio mani nude',
    b: '1 + modificatore di Forza danni contundenti. Tutti sono competenti.',
    x: []
  },
  {
    n: 'Bersagli che non si vedono',
    c: 'attacchi',
    a: 'buio invisibile alla cieca indovinare',
    b: 'Svantaggio per colpire chi non si vede; vantaggio contro chi non vede chi attacca.',
    x: ['Si può tirare anche solo indovinando dove si trova. Se lì non c’è nessuno il colpo manca, e il master dice solo che è mancato.']
  },
  {
    n: 'Combattere in sella',
    c: 'attacchi',
    a: 'cavallo cavalcatura cavalcare montare',
    b: 'Salire o scendere costa metà della velocità. Una cavalcatura guidata può solo scattare, schivare o disimpegnarsi.',
    x: [
      '• La cavalcatura deve essere almeno di una taglia più grande.',
      '• Se è addestrata e la guida chi la monta, si muove con la sua iniziativa. Se decide da sola tiene la propria.',
      '• Se viene spostata contro la sua volontà, o il cavaliere finisce prono: TS Destrezza CD 10 o si cade a terra.',
      '• Se è la cavalcatura a cadere, con la reazione si smonta in piedi.',
      '• Un attacco di opportunità può colpire l’uno o l’altra, a scelta di chi attacca.'
    ]
  },
  {
    n: 'Combattere sott’acqua',
    c: 'attacchi',
    a: 'acqua nuotare subacqueo lago mare',
    b: 'Svantaggio in mischia per chi non sa nuotare davvero, tranne che con pugnale, giavellotto, spada corta, lancia, tridente.',
    x: [
      '• A distanza: si manca sempre oltre la gittata normale, e entro quella c’è svantaggio, tranne con balestre, reti e armi da lancio come il giavellotto.',
      '• Chi è immerso del tutto ha resistenza al fuoco.'
    ]
  },
  // ---- ferite
  {
    n: 'A 0 punti ferita',
    c: 'ferite',
    a: 'morte morire tiri salvezza contro morte ko a terra stabilizzare',
    b: 'A terra, privo di sensi. A ogni turno un d20: da 10 in su è un successo. Tre e tre.',
    x: [
      '• Tre successi: stabile. Tre fallimenti: morto. Non serve che siano di fila.',
      '• Con un 1 sono due fallimenti. Con un 20 si torna a 1 punto ferita.',
      '• Un danno a 0 PF è un fallimento, due se è critico. Se il danno è pari ai PF massimi si muore.',
      '• Qualunque cura rimette in piedi, e i conti si azzerano.',
      '• Stabilizzare: un’azione e Medicina CD 10 (con la borsa del guaritore riesce da solo). Chi è stabile torna a 1 PF dopo 1d4 ore.'
    ]
  },
  {
    n: 'Morte istantanea',
    c: 'ferite',
    a: 'danni massicci',
    b: 'Se il danno che avanza dopo essere scesi a 0 arriva ai punti ferita massimi, si muore subito.',
    x: ['Per esempio: 12 PF massimi, 6 rimasti, 18 danni. Ne avanzano 12: morto.']
  },
  {
    n: 'Tramortire',
    c: 'ferite',
    a: 'svenire non uccidere stordire prigioniero catturare vivo',
    b: 'Chi porta a 0 PF qualcuno con un attacco in mischia può scegliere di non ucciderlo.',
    x: ['Lo si decide quando si fanno i danni. L’altro cade privo di sensi, stabile.']
  },
  {
    n: 'Punti ferita temporanei',
    c: 'ferite',
    a: 'temporanei pf',
    b: 'Si perdono per primi e non si sommano: si tengono i vecchi o i nuovi.',
    x: ['• Nessuna cura li ridà, e a 0 PF non fanno rialzare.', '• Durano finché non si consumano, o fino a un riposo lungo.']
  },
  {
    n: 'Resistenza e vulnerabilità',
    c: 'ferite',
    a: 'immunita dimezzare raddoppiare tipi di danno',
    b: 'Resistenza: metà danni. Vulnerabilità: il doppio. Si contano per ultime, una volta sola.',
    x: [
      'Prima i bonus e le riduzioni, poi si dimezza o si raddoppia. Due resistenze allo stesso danno valgono una.',
      'I tipi: acido, contundente, forza, freddo, fulmine, fuoco, necrotico, perforante, psichico, radioso, tagliente, tuono, veleno.'
    ]
  },
  {
    n: 'Riposo breve e riposo lungo',
    c: 'ferite',
    a: 'riposare dormire dadi vita accampamento',
    b: 'Breve: 1 ora, si spendono Dadi Vita. Lungo: 8 ore, tutti i PF e metà dei Dadi Vita.',
    x: [
      '**Breve.** Almeno 1 ora tranquilla. Per ogni Dado Vita speso si recupera il dado più il modificatore di Costituzione.',
      '**Lungo.** Almeno 8 ore: 6 di sonno, e non più di 2 di guardia o di attività leggere. Si recuperano tutti i PF e fino a metà dei Dadi Vita (almeno uno). Uno solo ogni 24 ore, e serve avere almeno 1 PF.',
      'Un’ora di marcia, di combattimento o di magia interrompe il riposo lungo: si ricomincia.'
    ]
  },
  {
    n: 'Indebolimento',
    c: 'cond',
    a: 'sfinimento esaurimento stanchezza livelli',
    b: 'Sei livelli, che si sommano. Un riposo lungo, con cibo e acqua, ne toglie uno.',
    x: [],
    tb: [
      {
        h: ['Livello', 'Effetto'],
        r: [
          ['1', 'Svantaggio alle prove di caratteristica'],
          ['2', 'Velocità dimezzata'],
          ['3', 'Svantaggio ai tiri per colpire e ai tiri salvezza'],
          ['4', 'Punti ferita massimi dimezzati'],
          ['5', 'Velocità 0'],
          ['6', 'Morte']
        ]
      }
    ]
  },
  // ---- prove
  {
    n: 'Difficoltà delle prove',
    c: 'prove',
    a: 'cd classe difficolta quanto difficile',
    b: '5 molto facile, 10 facile, 15 media, 20 difficile, 25 molto difficile, 30 quasi impossibile.',
    x: [
      'Per dire a colpo d’occhio che cosa vuol dire: con +5, una CD 10 riesce 4 volte su 5, una CD 15 poco più di metà, una CD 20 tre su dieci.'
    ],
    tb: [
      {
        h: ['Difficoltà', 'CD'],
        r: [
          ['Molto facile', '5'],
          ['Facile', '10'],
          ['Media', '15'],
          ['Difficile', '20'],
          ['Molto difficile', '25'],
          ['Quasi impossibile', '30']
        ]
      }
    ]
  },
  {
    n: 'Quale abilità',
    c: 'prove',
    a: 'abilita elenco caratteristica prova quale tiro',
    b: 'Le diciotto abilità, con la loro caratteristica e quando servono.',
    x: [],
    tb: [
      {
        h: ['Abilità', 'Car.', 'Quando'],
        r: [
          ['Atletica', 'For', 'scalare, saltare, nuotare, lottare, spingere'],
          ['Acrobazia', 'Des', 'equilibrio, capriole, atterrare in piedi'],
          ['Furtività', 'Des', 'nascondersi, muoversi in silenzio'],
          ['Rapidità di Mano', 'Des', 'borseggiare, nascondere o piazzare un oggetto'],
          ['Arcano', 'Int', 'incantesimi, oggetti magici, simboli, altri piani'],
          ['Indagare', 'Int', 'cercare indizi e trarne conclusioni'],
          ['Natura', 'Int', 'terreno, piante, animali, tempo'],
          ['Religione', 'Int', 'divinità, riti, simboli sacri, culti'],
          ['Storia', 'Int', 'fatti, guerre, regni, popoli del passato'],
          ['Addestrare Animali', 'Sag', 'calmare o capire una bestia'],
          ['Intuizione', 'Sag', 'capire se mente, che cosa vuole davvero'],
          ['Medicina', 'Sag', 'stabilizzare, riconoscere una malattia'],
          ['Percezione', 'Sag', 'vedere, sentire, accorgersi'],
          ['Sopravvivenza', 'Sag', 'tracce, caccia, orientarsi'],
          ['Inganno', 'Car', 'mentire, travestirsi, raggirare'],
          ['Intimidire', 'Car', 'minacciare'],
          ['Intrattenere', 'Car', 'musica, danza, racconto'],
          ['Persuasione', 'Car', 'convincere con buone maniere']
        ]
      }
    ]
  },
  {
    n: 'Prove passive',
    c: 'prove',
    a: 'percezione passiva senza tirare',
    b: '10 più i modificatori. +5 con vantaggio, −5 con svantaggio.',
    x: ['Servono per quello che si fa di continuo, o quando il master non vuole far tirare.']
  },
  {
    n: 'Collaborare e prove di gruppo',
    c: 'prove',
    a: 'aiutare insieme gruppo tutti',
    b: 'Chi è aiutato ha vantaggio. In gruppo tirano tutti: basta che riesca almeno metà.',
    x: ['Aiuta solo chi saprebbe provarci anche da solo, e dove due persone servono davvero più di una.']
  },
  {
    n: 'Prove contrapposte',
    c: 'prove',
    a: 'contesa sfida braccio di ferro',
    b: 'Tirano tutti e due, vince il più alto. In parità resta tutto com’era.',
    x: ['La porta che uno spinge e l’altro tiene chiusa resta chiusa.']
  },
  {
    n: 'Quanto si può portare',
    c: 'prove',
    a: 'peso sollevare capacita trasporto ingombro forza',
    b: 'Forza × 7,5 kg addosso. Forza × 15 kg per spingere, trascinare o sollevare.',
    x: [
      '• Chi spinge o trascina più di quanto può portare si muove di 1,5 metri.',
      '• Per ogni taglia sopra la Media i pesi raddoppiano; per una creatura Minuscola si dimezzano.'
    ]
  },
  // ---- movimento
  {
    n: 'Terreno difficile, scalare, nuotare, strisciare',
    c: 'mov',
    a: 'macerie fango neve arrampicarsi rallentare',
    b: 'Ogni metro ne costa due. Se si sommano, tre.',
    x: [
      '• Terreno difficile: macerie, sterpi, neve, scale ripide, acqua bassa, lo spazio di un’altra creatura.',
      '• Scalare e nuotare costano il doppio, a meno di avere la velocità apposta. Dove è scivoloso o agitato, Atletica.',
      '• Buttarsi a terra è gratis; rialzarsi costa metà della velocità.'
    ]
  },
  {
    n: 'Saltare',
    c: 'mov',
    a: 'salto lungo alto fossato',
    b: 'In lungo: 30 cm per ogni punto di Forza. In alto: 30 cm × (3 + modificatore di Forza).',
    x: [
      'Con 3 metri di rincorsa. Da fermi, metà. La distanza saltata conta come movimento.',
      '• Un ostacolo basso in mezzo al salto: Atletica CD 10.',
      '• Atterrare su terreno difficile: Acrobazia CD 10, o si cade proni.'
    ],
    tb: [
      {
        h: ['Forza', 'In lungo', 'In alto'],
        r: [
          ['8', '2,4 m', '60 cm'],
          ['10', '3 m', '90 cm'],
          ['12', '3,6 m', '1,2 m'],
          ['14', '4,2 m', '1,5 m'],
          ['16', '4,8 m', '1,8 m'],
          ['18', '5,4 m', '2,1 m']
        ]
      }
    ]
  },
  {
    n: 'Cadere',
    c: 'mov',
    a: 'caduta precipitare altezza volare',
    b: '1d6 danni contundenti ogni 3 metri, fino a 20d6. Si finisce proni.',
    x: ['Chi vola cade se è buttato a terra, se la sua velocità scende a 0 o se perde il volo, a meno che sappia fluttuare.']
  },
  {
    n: 'Passare fra gli altri',
    c: 'mov',
    a: 'attraversare spazio stretto infilarsi taglia',
    b: 'Attraverso un amico sì. Attraverso un nemico solo se è di due taglie più grande o più piccolo.',
    x: [
      '• Lo spazio di un’altra creatura è terreno difficile, e non ci si può fermare dentro.',
      '• In un passaggio largo per una taglia in meno ci si infila: ogni metro ne costa due, svantaggio agli attacchi e ai TS su Destrezza, e chi attacca ha vantaggio.'
    ],
    tb: [
      {
        h: ['Taglia', 'Spazio'],
        r: [
          ['Minuscola', '75 cm'],
          ['Piccola, Media', '1,5 m'],
          ['Grande', '3 m'],
          ['Enorme', '4,5 m'],
          ['Mastodontica', '6 m o più']
        ]
      }
    ]
  },
  // ---- viaggio e ambiente
  {
    n: 'Passo di viaggio',
    c: 'mondo',
    a: 'marcia distanza al giorno viaggiare quanto tempo km',
    b: 'Normale: 4,5 km l’ora, 36 al giorno. Veloce 45 al giorno, lento 27.',
    x: [
      '• Su terreno difficile (foresta fitta, palude, montagna) metà strada.',
      '• Un cavallo al galoppo fa il doppio del passo veloce, ma per un’ora sola.',
      '• Marcia forzata: per ogni ora oltre l’ottava, TS Costituzione CD 10 + 1 per ogni ora in più, o un livello di indebolimento.'
    ],
    tb: [
      {
        h: ['Passo', 'Minuto', 'Ora', 'Giorno', 'Effetto'],
        r: [
          ['Veloce', '120 m', '6 km', '45 km', '−5 alla Percezione passiva'],
          ['Normale', '90 m', '4,5 km', '36 km', ''],
          ['Lento', '60 m', '3 km', '27 km', 'ci si può muovere di nascosto']
        ]
      }
    ]
  },
  {
    n: 'Luce e buio',
    c: 'mondo',
    a: 'oscurita torcia lanterna vedere scurovisione nebbia penombra',
    b: 'Luce fioca: svantaggio a Percezione con la vista. Buio: come accecati.',
    x: [
      '• Luce fioca, nebbia leggera, fogliame: leggermente oscurato.',
      '• Buio, nebbia fitta: pesantemente oscurato.',
      '• Scurovisione: entro il suo raggio il buio diventa luce fioca (in grigio) e la luce fioca luce piena.',
      '• Vista cieca: si percepisce senza vedere. Vista pura: si vede nel buio magico, l’invisibile, le illusioni e la vera forma.'
    ],
    tb: [
      {
        h: ['Fonte', 'Intensa', 'Fioca', 'Durata'],
        r: [
          ['Candela', '1,5 m', 'altri 1,5 m', '1 ora'],
          ['Torcia', '6 m', 'altri 6 m', '1 ora'],
          ['Lampada', '4,5 m', 'altri 9 m', '6 ore'],
          ['Lanterna schermabile', '9 m', 'altri 9 m', '6 ore'],
          ['Lanterna a lente', 'cono di 18 m', 'altri 18 m', '6 ore']
        ]
      }
    ]
  },
  {
    n: 'Soffocare',
    c: 'mondo',
    a: 'fiato respirare annegare apnea trattenere',
    b: 'Si trattiene il fiato per 1 + modificatore di Costituzione minuti (almeno 30 secondi).',
    x: [
      'Finito il fiato restano tanti round quanto il modificatore di Costituzione (almeno 1). Poi si va a 0 PF, e finché non si respira non ci si può stabilizzare né curare.'
    ]
  },
  {
    n: 'Cibo e acqua',
    c: 'mondo',
    a: 'fame sete razioni digiuno mangiare bere',
    b: 'Mezzo chilo di cibo e 4 litri d’acqua al giorno, 8 se fa caldo.',
    x: [
      '• Senza cibo si resiste 3 + modificatore di Costituzione giorni (almeno 1), poi un livello di indebolimento al giorno.',
      '• Con metà dell’acqua: TS Costituzione CD 15 o un livello di indebolimento. Con meno, è automatico. Se si era già indeboliti i livelli sono due.'
    ]
  },
  // ---- magia
  {
    n: 'Concentrazione',
    c: 'magia',
    a: 'mantenere incantesimo perdere',
    b: 'A ogni danno, TS Costituzione: CD 10 o metà del danno, la più alta.',
    x: [
      '• Un incantesimo alla volta: lanciarne un altro che la richiede chiude il primo.',
      '• Un tiro per ogni fonte di danno.',
      '• Si perde se si è incapacitati o si muore. Smettere non costa niente.',
      '• Un’onda, uno scossone, la tempesta: il master può chiedere un TS Costituzione CD 10.'
    ]
  },
  {
    n: 'Componenti',
    c: 'magia',
    a: 'verbale somatica materiale mani libere silenzio focus',
    b: 'V: serve poter parlare. S: una mano libera. M: l’oggetto, o un focus se non ha un prezzo.',
    x: [
      '• Imbavagliati o nel «silenzio» non si lanciano incantesimi con V.',
      '• La mano che regge il focus può fare anche i gesti.',
      '• Se la componente ha un costo serve proprio quella, e se dice che si consuma va ricomprata ogni volta.'
    ]
  },
  {
    n: 'Due incantesimi in un turno',
    c: 'magia',
    a: 'azione bonus trucchetto incantesimo bonus',
    b: 'Se se ne lancia uno con l’azione bonus, l’altro può essere solo un trucchetto da 1 azione.',
    x: ['Vale per tutto il turno, prima o dopo.']
  },
  {
    n: 'Tiri salvezza e aree',
    c: 'magia',
    a: 'cd incantesimo area cono linea sfera cubo',
    b: 'CD 8 + competenza + caratteristica da incantatore. I danni di un’area si tirano una volta per tutti.',
    x: [
      '• Un ostacolo che dà copertura totale ferma l’effetto.',
      '• Gli effetti dello stesso incantesimo lanciato più volte non si sommano: vale il più forte.'
    ]
  },
  {
    n: 'Oggetti magici e sintonia',
    c: 'magia',
    a: 'identificare sintonia maledizione quanti oggetti',
    b: 'Un riposo breve con l’oggetto in mano. Al massimo tre oggetti in sintonia per volta.',
    x: [
      '• Per capire che cosa fa: «identificare», oppure un riposo breve passato a studiarlo. Non lo stesso in cui si entra in sintonia.',
      '• Un oggetto è in sintonia con una sola creatura.'
    ]
  },
  // ---- oggetti e trappole
  {
    n: 'Rompere un oggetto',
    c: 'cose',
    a: 'porta sfondare distruggere ca punti ferita spaccare muro corda',
    b: 'CA secondo il materiale, PF secondo la taglia. Immuni a veleno e danni psichici.',
    x: [
      'Oppure una prova di Forza, con la CD che decide il master: una corda ha CD 17, una catena o le manette CD 20.',
      'Certe cose enormi hanno una soglia: sotto quel danno, in un colpo solo, non sentono niente.'
    ],
    tb: [
      {
        h: ['Materiale', 'CA'],
        r: [
          ['Stoffa, carta, corda', '11'],
          ['Cristallo, vetro, ghiaccio', '13'],
          ['Legno, osso', '15'],
          ['Pietra', '17'],
          ['Ferro, acciaio', '19'],
          ['Mithral', '21'],
          ['Adamantio', '23']
        ]
      },
      {
        h: ['Taglia', 'Fragile', 'Resistente'],
        r: [
          ['Minuscola (bottiglia, serratura)', '2 (1d4)', '5 (2d4)'],
          ['Piccola (forziere, liuto)', '3 (1d6)', '10 (3d6)'],
          ['Media (barile, lampadario)', '4 (1d8)', '18 (4d8)'],
          ['Grande (carretto, finestra)', '5 (1d10)', '27 (5d10)']
        ]
      }
    ]
  },
  {
    n: 'Trappole',
    c: 'cose',
    a: 'trappola disinnescare piastra danni improvvisare',
    b: 'Percezione per vederla, Indagare per capirla, arnesi da scasso per disinnescarla.',
    x: [
      'Quella magica si può individuare e disattivare anche con Arcano, o con «dissolvi magie». I danni vanno bene anche per un pericolo inventato lì per lì.'
    ],
    tb: [
      {
        h: ['Pericolo', 'CD', 'Attacco'],
        r: [
          ['Imprevisto', '10–11', '+3 / +5'],
          ['Pericolosa', '12–15', '+6 / +8'],
          ['Letale', '16–20', '+9 / +12']
        ]
      },
      {
        h: ['Livello', 'Imprevisto', 'Pericolosa', 'Letale'],
        r: [
          ['1–4', '1d10', '2d10', '4d10'],
          ['5–10', '2d10', '4d10', '10d10'],
          ['11–16', '4d10', '10d10', '18d10'],
          ['17–20', '10d10', '18d10', '24d10']
        ]
      }
    ]
  },
  {
    n: 'Porte e serrature',
    c: 'cose',
    a: 'scassinare chiave lucchetto aprire porta',
    b: 'Una serratura comune: CD 15 con gli arnesi da scasso, per chi li sa usare.',
    x: [
      '• Le manette: CD 15 per scassinarle, CD 20 di Destrezza per sfilarle o di Forza per romperle.',
      '• Il piede di porco dà vantaggio a far leva; l’ariete portatile +4, e vantaggio se si è in due.'
    ]
  },
  // ---- veleni e malattie
  {
    n: 'Come agiscono i veleni',
    c: 'veleni',
    a: 'veleno tipo contatto ferimento inalazione ingestione',
    b: 'Per contatto, ferimento, inalazione o ingestione.',
    x: [
      '**Contatto.** Su un oggetto, finché qualcuno lo tocca con la pelle.',
      '**Ferimento.** Su un’arma o una munizione, finché non ferisce o non si lava via.',
      '**Inalazione.** Un cubo di 1,5 metri. Trattenere il fiato non serve.',
      '**Ingestione.** Serve la dose intera; con meno, vantaggio al TS o metà danni.'
    ]
  },
  {
    n: 'Quattordici veleni',
    c: 'veleni',
    a: 'essenza etere othur lacrime mezzanotte malizia vermeiena taggit sangue assassino siero verita tintura pallida torpore drow serpente verme viverna',
    b: 'Tiro salvezza su Costituzione, effetto e prezzo di ognuno.',
    x: ['Il siero della verità impedisce di mentire. Le lacrime di mezzanotte fanno effetto solo allo scoccare della mezzanotte.'],
    tb: [
      {
        h: ['Veleno', 'CD', 'Se fallisce', 'Oro'],
        r: [
          ['Essenza di etere (inal.)', '15', 'privo di sensi 8 ore', '300'],
          ['Fumi di othur (inal.)', '13', '3d6, poi 1d6 a turno fino a tre successi', '500'],
          ['Lacrime di mezzanotte (ing.)', '17', '9d6, metà se riesce', '1.500'],
          ['Malizia (inal.)', '15', 'accecato 1 ora', '250'],
          ['Muco di vermeiena (cont.)', '13', 'paralizzato 1 minuto, ripete ogni turno', '200'],
          ['Olio di taggit (cont.)', '13', 'privo di sensi 24 ore', '400'],
          ['Sangue dell’assassino (ing.)', '10', '1d12 e avvelenato 24 ore; metà danni se riesce', '150'],
          ['Siero della verità (ing.)', '11', 'per 1 ora non può mentire', '150'],
          ['Tintura pallida (ing.)', '16', '1d6 ogni 24 ore, incurabile; sette successi', '250'],
          ['Torpore (ing.)', '15', 'incapacitato 4d6 ore', '600'],
          ['Veleno di drow (fer.)', '13', 'avvelenato 1 ora; svenuto se fallisce di 5', '200'],
          ['Veleno di serpente (fer.)', '11', '3d6, metà se riesce', '200'],
          ['Veleno di viverna (fer.)', '15', '7d6, metà se riesce', '1.200'],
          ['Veleno di verme purpureo (fer.)', '19', '12d6, metà se riesce', '2.000']
        ]
      }
    ]
  },
  {
    n: 'Tre malattie',
    c: 'veleni',
    a: 'malattia febbre contagio epidemia infezione',
    b: 'Epidemia fognaria, febbre giuliva, vista putrefatta. «Ristorare inferiore» le cura.',
    x: [
      '**Epidemia fognaria.** Morsi di topo, liquami: TS Costituzione CD 11. Dopo 1d4 giorni un livello di indebolimento, metà cure dai Dadi Vita e nessuna dal riposo lungo. A ogni riposo lungo CD 11: se riesce il livello cala, se fallisce sale.',
      '**Febbre giuliva.** Un livello di indebolimento e, sotto tensione, TS Costituzione CD 13 o 1d10 danni psichici e un minuto di risate che lasciano incapacitati. Chi è entro 3 metri: CD 10 o si contagia.',
      '**Vista putrefatta.** Acqua sporca: TS Costituzione CD 15. Dal giorno dopo −1 agli attacchi e alle prove con la vista, e peggiora di 1 a ogni riposo lungo; a −5 si è ciechi.'
    ]
  },
  // ---- prezzi
  {
    n: 'Mangiare e dormire',
    c: 'prezzi',
    a: 'locanda taverna birra vino pasto camera letto',
    b: 'Secondo il manuale di Eco: pane e brocca di vino 2 rame, una notte in una locanda modesta 1 argento.',
    x: [
      'Il manuale di Eco dà anche: cavallo da soma 8 oro, piccola nave da carico 1 Imperio.',
      'Qui sotto i prezzi delle regole ufficiali, più alti: servono per le proporzioni.'
    ],
    tb: [
      {
        h: ['Tenore', 'Locanda', 'Vitto al giorno'],
        r: [
          ['Squallido', '7 rame', '3 rame'],
          ['Povero', '1 argento', '6 rame'],
          ['Modesto', '5 argento', '3 argento'],
          ['Agiato', '8 argento', '5 argento'],
          ['Ricco', '2 oro', '8 argento'],
          ['Aristocratico', '4 oro', '2 oro']
        ]
      },
      {
        h: ['', ''],
        r: [
          ['Boccale di birra', '4 rame'],
          ['Birra, 4 litri', '2 argento'],
          ['Caraffa di vino', '2 argento'],
          ['Bottiglia di vino pregiato', '10 oro'],
          ['Pagnotta', '2 rame'],
          ['Pezzo di carne', '3 argento'],
          ['Pezzo di formaggio', '1 argento'],
          ['Banchetto, a persona', '10 oro']
        ]
      }
    ]
  },
  {
    n: 'Servizi',
    c: 'prezzi',
    a: 'mercenario guida messaggero nave carrozza ingaggiare paga',
    b: 'Al giorno: 2 oro chi sa fare un mestiere (mercenario, artigiano, scriba), 2 argento chi fa fatica.',
    x: [
      'Un incantesimo di 1° o 2° livello lanciato su richiesta: 10–50 oro, più le componenti costose. Sopra, si paga spesso con un favore.'
    ],
    tb: [
      {
        h: ['Servizio', 'Costo'],
        r: [
          ['Aiutante esperto', '2 oro al giorno'],
          ['Aiutante qualunque', '2 argento al giorno'],
          ['Messaggero', '2 rame ogni 1,5 km'],
          ['Carrozza in città', '1 rame'],
          ['Carrozza fra due paesi', '3 rame ogni 1,5 km'],
          ['Passaggio in nave', '1 argento ogni 1,5 km'],
          ['Pedaggio di una strada o di una porta', '1 rame']
        ]
      }
    ]
  },
  {
    n: 'Quanto costa vivere',
    c: 'prezzi',
    a: 'stile di vita tenore spese mensili',
    b: 'Al giorno: povero 2 argento, modesto 1 oro, agiato 2, ricco 4, aristocratico da 10 in su.',
    x: ['Comprende vitto, alloggio e il resto. Squallido 1 argento; miserabile niente, ma si vede.']
  }
];

const norm = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
const diCasa = r => ({id: r.id, n: r.n, c: 'casa', a: r.a || '', b: r.b || '', x: (r.x || []).slice()});
const pronte = l =>
  l.map(r =>
    r._
      ? r
      : Object.assign(r, {
          _: norm(r.n),
          _a: norm(r.a),
          _x: norm(
            [r.b]
              .concat(
                r.x || [],
                (r.tb || []).flatMap(t => t.r.flat())
              )
              .join(' ')
          )
        })
  );
// prima il nome, poi gli altri modi di chiamarla, poi il testo
export function cerca(q, l, g) {
  const w = norm(q).split(' ').filter(Boolean),
    t = w.join(' '),
    out = [];
  pronte(l || REGOLE).forEach((r, i) => {
    if (g && r.c !== g) return;
    if (!w.length) {
      out.push([0, i, r]);
      return;
    }
    const N = ` ${r._}`,
      A = `${N} ${r._a}`;
    const p =
      r._ === t
        ? 0
        : N.startsWith(` ${t}`)
          ? 1
          : w.every(x => N.includes(` ${x}`))
            ? 2
            : w.every(x => A.includes(` ${x}`))
              ? 3
              : w.every(x => x.length > 3 && ` ${r._x}`.includes(` ${x}`))
                ? 6
                : 9;
    if (p < 9) out.push([p, i, r]);
  });
  return out.sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
}
// quanto è buona la risposta (la usa la ricerca del master per mettere in ordine)
export const forza = (r, q) => {
  const t = norm(q);
  pronte([r]);
  return r._ === t ? 0 : r._.startsWith(t) ? 1 : ` ${r._}`.includes(` ${t}`) ? 2 : ` ${r._a}`.includes(` ${t}`) ? 3 : 6;
};
const grassi = s => esc(s).replace(/^\*\*(.+?)\*\*/, '<b>$1</b>');
export function testo(r) {
  let h = '',
    ul = 0;
  (r.x || []).forEach(p => {
    const v = p.startsWith('• ');
    if (v && !ul) h += '<ul>';
    if (!v && ul) h += '</ul>';
    ul = v;
    h += v ? `<li>${esc(p.slice(2))}</li>` : `<p>${grassi(p)}</p>`;
  });
  h += ul ? '</ul>' : '';
  return (
    h +
    (r.tb || [])
      .map(
        t =>
          '<div class="ogt"><table>' +
          (t.h.some(Boolean) ? '<thead><tr>' + t.h.map(x => `<th>${esc(x)}</th>`).join('') + '</tr></thead>' : '') +
          '<tbody>' +
          t.r.map(c => '<tr>' + c.map(x => `<td>${esc(x)}</td>`).join('') + '</tr>').join('') +
          '</tbody></table></div>'
      )
      .join('')
  );
}
export const carta = (r, o) =>
  `<div class="mgc rgc"><div class="mgt"><b>${esc(r.n)}</b><small>` +
  esc((GRUPPI.find(g => g[0] === r.c) || ['', ''])[1]) +
  '</small></div><div class="mgx">' +
  (o && o.senza ? '' : `<p class="rgb">${esc(r.b)}</p>`) +
  `${testo(r)}</div></div>`;
export const CSS =
  FORMA +
  /* css */ `
.rga {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  align-items: center;
  margin: 6px 0 10px;
  padding-top: 9px;
  border-top: 1px solid rgba(var(--m-lr), 0.1);
  font-size: 14px;
  color: var(--muted);
}
.rga span {
  flex: 1;
  min-width: 120px;
}
.rga .ok {
  color: #a5d28f;
}
.rga .bt {
  padding: 7px 12px;
  font-size: 14px;
}
#reg {
  padding: 14px 0 10px;
}
#reg[hidden] {
  display: none;
}
#reg .mgr {
  display: block;
}
#reg .mgr small {
  display: block;
  color: var(--ink);
  opacity: 0.86;
  font-size: 14.5px;
  line-height: 1.4;
  margin-top: 1px;
}
#reg .mgr[aria-expanded='true'] small {
  display: block;
  opacity: 1;
}
#reg .mgr b {
  color: var(--gold-hi);
}
#reg .rgc .mgt {
  display: none;
}
#reg .rgc {
  padding-top: 10px;
}
.rgb {
  font-weight: 600;
}
.ogt td {
  font-variant-numeric: tabular-nums;
}
`;
// ---------------------------------------------------------------- il pannello del master: tutto lo schermo in un cassetto
export function master(o) {
  const {F, db, table, getKey, onKey} = o || {};
  let PUB = [],
    PRI = [],
    E = null,
    OR = '',
    del = '',
    INV = null,
    detto = {};
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'reg';
  S.hidden = true;
  let g = '',
    q = '',
    open = '',
    H = '',
    T = REGOLE;
  S.innerHTML =
    '<div class="rel"><div class="cph"><h2>Regole</h2><div class="mgf"><input class="mgq" type="search" autocomplete="off" placeholder="Copertura, cadere, veleno, quanto costa…" aria-label="Cerca una regola"><button type="button" class="bt gold" data-rn>Nuova regola</button></div></div><div class="mgl" role="group" aria-label="Argomento"></div><div class="mgs"></div></div><div class="ree" hidden></div>';
  const LE = S.querySelector('.rel'),
    ED = S.querySelector('.ree'),
    L = S.querySelector('.mgs'),
    C = S.querySelector('.mgl');
  C.innerHTML = [['', 'Tutte']]
    .concat(GRUPPI)
    .map(([k, n]) => '<button type="button" class="ck' + (k === '' ? ' on' : '') + `" data-rg="${k}">${n}</button>`)
    .join('');
  let UFF = REGOLE;
  const unisci = () => {
    T = PUB.map(r => Object.assign(diCasa(r), {pub: 1}))
      .concat(PRI.map(diCasa))
      .sort((a, b) => alfa(a.n, b.n))
      .concat(UFF);
    H = '';
    if (!E) draw();
  };
  // ---- quelle della casa: lette, scritte, condivise
  const LS = 'eco-regole',
    ls = v => {
      try {
        if (v === undefined) return JSON.parse(localStorage.getItem(LS) || 'null');
        localStorage.setItem(LS, JSON.stringify(v));
      } catch (e) {
        return null;
      }
    },
    rif = () => {
      const k = getKey && getKey();
      return k && F ? F.doc(db, 'tavoli', table, 'quaderni', k, 'meta', 'regole') : null;
    },
    pulita = r => ({id: r.id, n: r.n, a: r.a || '', b: r.b || '', x: r.x || [], at: r.at || 0});
  let un = null;
  function keyed() {
    if (un) un();
    un = null;
    PRI = ls() || [];
    const r = rif();
    if (r)
      un = F.onSnapshot(
        r,
        d => {
          const l = (d.exists() && d.data().l) || [];
          PRI = l.concat((ls() || []).filter(x => !l.some(y => y.id === x.id) && !PUB.some(y => y.id === x.id)));
          unisci();
        },
        () => {}
      );
    unisci();
  }
  if (F)
    F.onSnapshot(
      F.doc(db, 'tavoli', table, 'stato', 'regole'),
      d => {
        PUB = (d.exists() && d.data().r) || [];
        unisci();
      },
      () => {}
    );
  const tieni = () => {
      const r = rif(),
        l = PRI.map(pulita);
      if (r) F.setDoc(r, {l}).catch(() => {});
      else ls(l);
    },
    mostra = () => F && F.setDoc(F.doc(db, 'tavoli', table, 'stato', 'regole'), {r: PUB.map(pulita), at: Date.now()}).catch(() => {});
  // da una parte all'altra: una regola condivisa sta solo nel documento di tutti
  function metti(r, pub) {
    const era = PUB.some(x => x.id === r.id);
    PUB = PUB.filter(x => x.id !== r.id);
    PRI = PRI.filter(x => x.id !== r.id);
    (pub ? PUB : PRI).push(r);
    tieni();
    if (pub || era) mostra();
    unisci();
  }
  const dellaCasa = id => PUB.concat(PRI).find(x => x.id === id);
  const azioni = r =>
    '<div class="rga"><span class="' +
    (r.pub ? 'ok' : '') +
    '">' +
    (r.pub ? '✓ La leggono i giocatori' : 'La vedi solo tu') +
    '</span>' +
    (r.pub
      ? detto[r.id]
        ? '<span class="ok" style="flex:none">✓ Avvisati</span>'
        : `<button type="button" class="lnkb" data-rv="${esc(r.id)}">Avvisali con un messaggio</button>`
      : '') +
    '<button type="button" class="bt' +
    (r.pub ? ' ghost' : ' gold') +
    `" data-rc="${esc(r.id)}">` +
    (r.pub ? 'Nascondi' : 'Condividi') +
    `</button><button type="button" class="lnkb" data-re2="${esc(r.id)}">Modifica</button><button type="button" class="lnkb" data-rd="${esc(r.id)}">` +
    (del === r.id ? 'Conferma: elimina' : 'Elimina') +
    '</button></div>';
  const scr = () => window.__scriba && window.__scriba.ready();
  function formH() {
    const pub = OR && PUB.some(x => x.id === OR);
    return (
      `<div class="bz"><h3>${esc(E.n || 'Nuova regola')}</h3>` +
      (INV && INV.length
        ? '<div class="bzi"><b>Inventato dallo Scriba</b><ul>' + INV.map(x => `<li>${esc(x)}</li>`).join('') + '</ul></div>'
        : '') +
      '<fieldset><legend>La regola</legend><div class="bzr">' +
      campo('n', 'Nome', E.n, 12, {max: 70, ph: 'Bere una pozione'}) +
      campo('b', 'In breve: quello che si legge subito', E.b, 12, {
        area: 1,
        ph: 'Berla tu è un’azione bonus. Darla a un altro resta un’azione.'
      }) +
      campo('x', 'I casi, uno per riga (facoltativi)', E.x, 12, {area: 1, righe: 5, ph: '• Con un’azione intera recuperi il massimo.'}) +
      campo('a', 'Altre parole con cui cercarla', E.a, 12, {ph: 'pozioni, curarsi'}) +
      '</div>' +
      '<p style="margin:10px 0 0"><button type="button" class="lnkb" data-rs' +
      (scr() ? '' : ' disabled') +
      '>' +
      (E.b || E.x ? 'Falla sistemare allo Scriba' : 'Falla scrivere allo Scriba') +
      '</button> <span class="bzw" data-ws>' +
      (scr() ? 'Scrivi l’idea nel nome o in breve, al resto pensa lui.' : '') +
      '</span></p></fieldset>' +
      '<div class="bzf"><button type="button" class="bt gold" data-ro="1">' +
      (pub ? 'Salva' : 'Salva e condividi') +
      '</button><button type="button" class="bt" data-ro="0">' +
      (pub ? 'Salva e nascondi' : 'Salva solo per me') +
      '</button><button type="button" class="bt ghost" data-rz>' +
      (del === 'bozza' ? 'Conferma: butta via' : 'Annulla') +
      '</button><span class="bzw" data-w></span></div></div>'
    );
  }
  const inCima = () => {
    (S.closest('#cass') || document.scrollingElement).scrollTop = 0;
    const e = ED.querySelector('[data-k]');
    if (e && matchMedia('(hover:hover)').matches) e.focus({preventScroll: true});
  };
  const scrivi = r => {
    E = r ? {n: r.n, b: r.b || '', x: (r.x || []).join('\n'), a: r.a || ''} : {n: '', b: '', x: '', a: ''};
    OR = r ? r.id : '';
    INV = null;
    del = '';
    draw();
    inCima();
  };
  function salva(pub) {
    const t = (v, n) =>
        String(v || '')
          .trim()
          .slice(0, n),
      n = t(E.n, 70),
      x = t(E.x, 4000)
        .split('\n')
        .map(y => y.trim().replace(/^[-*]\s+/, '• '))
        .filter(Boolean),
      b = t(E.b, 500) || (x[0] || '').replace(/^• /, '');
    if (!n || !b) {
      const w = ED.querySelector('[data-w]');
      w.className = 'bzw bad';
      w.textContent = n ? 'Scrivi almeno che cosa dice.' : 'Dalle un nome.';
      return;
    }
    const r = {id: OR || `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, n, a: t(E.a, 120), b, x, at: Date.now()};
    E = null;
    INV = null;
    q = '';
    S.querySelector('.mgq').value = '';
    gruppo('casa');
    open = norm(n);
    metti(r, pub);
    (S.closest('#cass') || document.scrollingElement).scrollTop = 0;
  }
  const gruppo = v => {
    g = v;
    C.querySelectorAll('.ck').forEach(b => b.classList.toggle('on', b.dataset.rg === v));
  };
  let lavora = false;
  async function scriba() {
    const w = () => ED.querySelector('[data-ws]'),
      dico = (t, k) => {
        const e = w();
        if (e) {
          e.textContent = t;
          e.className = 'bzw' + (k ? ` ${k}` : '');
        }
      };
    if (lavora) return;
    const t = [E.n, E.b].filter(Boolean).join(': ').trim();
    if (!t) {
      dico('Scrivi prima l’idea, anche in due parole.', 'bad');
      return;
    }
    lavora = true;
    dico('Lo Scriba ci sta pensando…', 'wait');
    const G = E;
    try {
      const r = await window.__scriba.ask('regola', {t, x: G.x.trim()});
      if (E !== G) {
        lavora = false;
        return;
      }
      if (!r.breve && !r.testo) throw new Error('Lo Scriba ha risposto male: riprova.');
      E = {n: String(G.n && G.n.length < 40 ? G.n : r.nome || G.n), b: String(r.breve || G.b), x: String(r.testo || ''), a: G.a};
      INV = r.inventato;
      draw();
    } catch (e) {
      if (E === G) dico(e.message || 'Non è riuscito: riprova.', 'bad');
    }
    lavora = false;
  }
  ED.addEventListener('input', e => {
    const d = e.target.dataset;
    if (d.k && E) {
      E[d.k] = e.target.value;
      if (d.k === 'n') ED.querySelector('h3').textContent = e.target.value || 'Nuova regola';
    }
  });
  S.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (d.rn !== undefined) {
      scrivi();
      return;
    }
    if (d.rs !== undefined) {
      scriba();
      return;
    }
    if (d.ro) {
      salva(d.ro === '1');
      return;
    }
    if (d.rz !== undefined) {
      if ((E.n || E.b || E.x) && del !== 'bozza') {
        del = 'bozza';
        t.textContent = 'Conferma: butta via';
        return;
      }
      del = '';
      E = null;
      INV = null;
      draw();
      return;
    }
    if (d.re2) {
      const r = dellaCasa(d.re2);
      if (r) scrivi(r);
      return;
    }
    if (d.rc) {
      const r = dellaCasa(d.rc);
      if (r) metti(r, !PUB.includes(r));
      return;
    }
    if (d.rv) {
      const r = dellaCasa(d.rv);
      if (r && window.__regia)
        window.__regia
          .scrivi(`Regola della casa: ${r.n}`, r.b + (r.x && r.x.length ? '\n\n' + r.x.map(x => x.replace(/^• /, '- ')).join('\n') : ''))
          .then(() => {
            detto[r.id] = 1;
            H = '';
            draw();
          })
          .catch(() => {});
      return;
    }
    if (d.rd) {
      if (del !== d.rd) {
        del = d.rd;
        H = '';
        draw();
        return;
      }
      del = '';
      const era = PUB.some(x => x.id === d.rd);
      PUB = PUB.filter(x => x.id !== d.rd);
      PRI = PRI.filter(x => x.id !== d.rd);
      tieni();
      if (era) mostra();
      open = '';
      unisci();
    }
  });
  if (onKey) onKey(() => keyed());
  // le condizioni sono le stesse delle schede e degli scontri
  const pronto = import('./condizioni.js')
    .then(m => {
      const i = REGOLE.findIndex(r => r.c === 'cond'),
        c = m.CONDS.map(x => ({n: x[0], c: 'cond', b: x[1], a: 'condizione', x: []}));
      UFF = REGOLE.slice(0, i).concat(c, REGOLE.slice(i));
      unisci();
      return T;
    })
    .catch(() => T);
  function draw() {
    if (S.hidden) return;
    LE.hidden = !!E;
    ED.hidden = !E;
    if (E) {
      ED.innerHTML = formH();
      return;
    }
    const l = cerca(q, T, q ? '' : g);
    let h = '',
      c = null;
    if (!l.length)
      h =
        g === 'casa' && !q
          ? '<p class="mg0">Qui stanno le regole che scrivi tu. Quelle condivise i giocatori le trovano con la lente e nel Diario, alla voce Manuale.</p>'
          : '<p class="mg0">Nessuna regola con queste parole. Qui ci sono solo quelle che servono più spesso.</p>';
    l.forEach(r => {
      if (!q && !g && r.c !== c) {
        c = r.c;
        h += '<h3 class="mgh">' + GRUPPI.find(x => x[0] === c)[1] + '</h3>';
      }
      const mia = r.c === 'casa',
        piu = mia || (r.x || []).length || r.tb,
        on = piu && open === r._;
      h +=
        `<button type="button" class="mgr" data-rr="${esc(r._)}"` +
        (piu ? ` aria-expanded="${on}"` : ' disabled style="cursor:default;opacity:1"') +
        `><b>${esc(r.n)}</b><small>${esc(r.b)}</small></button>` +
        (on ? (mia ? `<div class="mgc rgc"><div class="mgx">${testo(r)}</div>${azioni(r)}</div>` : carta(r, {senza: 1})) : '');
    });
    if (l.some(r => r.c !== 'casa'))
      h +=
        '<p class="blc">Riassunte dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0 (regole 2014). <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    if (h !== H) L.innerHTML = H = h;
  }
  S.addEventListener('input', e => {
    if (e.target.classList.contains('mgq')) {
      q = e.target.value.trim();
      const l = q ? cerca(q, T) : [];
      open = l.length === 1 || (l[0] && l[0]._ === norm(q)) ? l[0]._ : '';
      draw();
    }
  });
  S.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.classList.contains('mgq')) {
      const b = S.querySelector('.mgr');
      if (b && b.dataset.rr !== open) b.click();
    }
  });
  S.addEventListener('click', e => {
    const f = e.target.closest('[data-rg]'),
      r = e.target.closest('[data-rr]');
    if (f) {
      g = f.dataset.rg;
      q = S.querySelector('.mgq').value = '';
      open = '';
      C.querySelectorAll('.ck').forEach(b => b.classList.toggle('on', b === f));
      draw();
      return;
    }
    if (r) {
      const y = r.getBoundingClientRect().top,
        k = r.dataset.rr,
        B = S.closest('#cass') || document.scrollingElement;
      open = open === k ? '' : k;
      draw();
      const n = [...S.querySelectorAll('[data-rr]')].find(b => b.dataset.rr === k);
      if (n) {
        B.scrollTop += n.getBoundingClientRect().top - y;
        n.focus({preventScroll: true});
      }
    }
  });
  addEventListener('eco-regia', e => {
    const Rg = document.getElementById('regia');
    if (Rg && S.parentNode !== Rg.parentNode) Rg.after(S);
    const on = !!(e.detail && e.detail.panel === 'reg'),
      era = S.hidden;
    S.hidden = !on;
    if (on && era) {
      draw();
      if (matchMedia('(hover:hover)').matches) S.querySelector('.mgq').focus({preventScroll: true});
    }
  });
  window.__regole = {
    tutte: () => pronto.then(() => T),
    mostra: n => {
      E = null;
      q = n;
      S.querySelector('.mgq').value = n;
      g = '';
      C.querySelectorAll('.ck').forEach(b => b.classList.toggle('on', !b.dataset.rg));
      const l = cerca(n, T);
      open = l[0] ? l[0]._ : '';
      if (window.__regia) window.__regia.apri('reg');
      draw();
    }
  };
  keyed();
}
