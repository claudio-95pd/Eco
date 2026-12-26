const C = {
  id: 'nerian',
  calc: 1,
  name: 'Nerian Crogn',
  line: 'Guerriero · Via del Lupo · Umano',
  hd: 10,
  abil: () => ({for: 16, des: 14, cos: 16, int: 10, sag: 8, car: 8}),
  race: 'umano',
  arm: ['l', 'm', 'p', 's'],
  mart: 1,
  feats3: ['gwm'],
  build: {
    role: ['dan'],
    pts: {4: [{k: 'asi'}], 5: []},
    def: {4: {asi: {for: 2}}},
    tips: {
      dan: {
        for: 'Forza 18: +1 a colpire e ai danni, e il −5/+10 di Armi Possenti conviene più spesso',
        fortunato: 'Tre tiri da rifare: rischi il −5 con meno paura',
        allerta: '+5 all’iniziativa: colpisci prima che si muovano',
        colpoGiganti: 'Un effetto in più sui colpi, poche volte al giorno'
      },
      dif: {
        robusto: '+8 punti ferita subito e 2 in più a ogni livello',
        resiliente: 'Su Saggezza: il tiro salvezza più debole del guerriero, quello contro charme e paura',
        sentinella: 'I nemici restano su di te invece di raggiungere gli altri',
        cos: 'Costituzione 18: +1 punto ferita per livello'
      },
      con: {
        sentinella: 'Chi colpisci con l’attacco di opportunità si ferma',
        pam: 'Con un falcione o un’alabarda colpisci chi entra nella tua portata',
        frantumatore: 'Sposti i nemici a ogni colpo contundente'
      },
      sup: {guaritore: 'Cure senza magia con il kit del guaritore'},
      fuo: {osservatore: 'Percezione passiva +5', prodigio: 'Maestria in Percezione o Atletica', atleta: 'Ti arrampichi e salti come pochi'}
    }
  },
  hp: {3: 31, 4: 40, 5: 49},
  ac: D => [
    ['Corazza a scaglie', 14],
    ['Destrezza', 2]
  ],
  speed: 9,
  saves: ['for', 'cos'],
  skills: ['Acrobazia', 'Atletica', 'Intimidire', 'Intuizione', 'Percezione', 'Sopravvivenza'],
  skillDis: {Furtività: 'corazza a scaglie'},
  skillNote: {Percezione: 'vantaggio se usi l’olfatto'},
  senses: 'vantaggio alle prove di Percezione basate sull’olfatto',
  langs: 'Comune, Nanico',
  profs: 'Tutte le armature, scudi, armi semplici e da guerra',
  tools: 'Un set di dadi d’osso, veicoli terrestri',
  gear: 'Corazza a scaglie, mantello di lana scura, spadone, 2 asce da lancio, dotazione da esploratore, la piastrina di riconoscimento sbiadita e abrasa, un set di dadi d’osso, abiti comuni.',
  slots: L => [],
  resources: (L, m, pb, D) => [
    {
      id: 'prey',
      n: 'Fiuto del Branco',
      note: 'azione bonus · 18 m · un uso torna con un riposo breve',
      max: pb,
      rest: 'short1',
      acts: [
        {
          n: 'Designa la preda',
          fx: 'prey',
          say: 'Una creatura che vedi entro 18 m è la tua preda per 1 minuto. Vantaggio contro di lei se un alleato le è accanto.'
        },
        {n: 'Nuova preda', fx: 'prey', nospend: 1, say: 'La preda precedente è caduta: la nuova designazione non spende usi.'}
      ]
    },
    {
      id: 'sw',
      n: 'Recuperare Energie',
      note: 'azione bonus · torna con un riposo breve',
      max: 1,
      rest: 'short',
      acts: [{n: 'Recupera', heal: `1d10+${L}`}]
    },
    {
      id: 'as',
      n: 'Azione Impetuosa',
      note: 'un’azione in più nel tuo turno · torna con un riposo breve',
      max: 1,
      rest: 'short',
      acts: [{n: 'Usa', say: 'Un’azione in più in questo turno.'}]
    }
  ],
  // per la stima degli scontri del master: cosa fa in un turno e che cosa gli resta da spendere (vedi sito/prova.js)
  prova: (D, k) => ({
    f: 1,
    a: {h: D.m.for + D.pb, d: `2d6+${D.m.for}`, n: D.L >= 5 ? 2 : 1, gwf: 1, gwm: 1},
    kb: 1,
    adv: k.r('prey'),
    ap: k.r('as'),
    sc: [`1d10+${D.L}`, k.r('sw')]
  }),
  attacks: D => {
    const m = D.m,
      pb = D.pb,
      L = D.L;
    return [
      {
        ic: `__I_a_spadone__`,
        n: 'Spadone',
        note: 'mischia 1,5 m · tagliente · Armi Possenti' + (L >= 5 ? ' · due attacchi per azione' : ''),
        hit: m.for + pb,
        dmg: `2d6+${m.for}`,
        type: 'taglienti',
        heavy: 1,
        gwf: 1,
        multi: L >= 5 ? 2 : 1
      },
      {
        ic: `__I_a_ascia__`,
        n: 'Ascia da lancio',
        note: 'lancio 6/18 m · tagliente',
        hit: m.for + pb,
        dmg: `1d6+${m.for}`,
        type: 'taglienti'
      }
    ];
  },
  fx: {
    prey: {n: 'Preda designata', r: 10, incap: 1, d: 'la tua preda per 1 minuto; termina se sei incapacitato'},
    pack: {n: 'Alleato accanto alla preda', toggle: 1, adv: 'atk', advIf: 'prey', d: 'vantaggio ai tiri per colpire contro la preda'},
    gwm: {n: 'Colpo potente', toggle: 1, d: '−5 a colpire e +10 ai danni con lo spadone'}
  },
  fxMine: ['prey', 'pack', 'gwm'],
  fxShow: L => ['prey', 'pack', 'gwm', 'bless', 'sof', 'hero', 'aid', 'guide', 'sanct', 'invis'],
  turn: L => [
    ['Azione', [L >= 5 ? 'Attacco, due colpi' : 'Attacco', 'Azione Impetuosa']],
    ['Azione bonus', ['Fiuto del Branco', 'Recuperare Energie']],
    ['Reazione', ['Attacco di opportunità']],
    ['Su un critico o un’uccisione', ['Maestro delle Armi Possenti: un attacco come azione bonus']]
  ],
  spells: [],
  features: [
    {
      cat: 'Via del Lupo',
      n: 'Fiuto del Branco',
      src: '3° livello · azione bonus',
      d: D =>
        `Competenza in Percezione e vantaggio alle prove di Percezione basate sull’olfatto.\nCon un’azione bonus designi come preda una creatura che puoi vedere entro 18 metri, per 1 minuto; termina prima se sei incapacitato o designi un’altra creatura. Se la preda scende a 0 punti ferita prima della fine, in un tuo turno successivo puoi designarne un’altra con un’azione bonus senza spendere usi. Hai vantaggio ai tiri per colpire contro la preda se almeno un tuo alleato non incapacitato le è entro 1,5 metri.\n${D.pb} usi: ne recuperi uno con un riposo breve e tutti con un riposo lungo.`
    },
    {
      cat: 'Via del Lupo',
      n: 'Passo del Cacciatore',
      src: '3° livello',
      d: 'Finché non indossi un’armatura pesante, il terreno difficile non magico non ti costa movimento extra. Quando viaggi per un’ora o più, puoi muoverti furtivamente anche a passo normale.'
    },
    {
      cat: 'Guerriero',
      n: 'Stile di Combattimento: Armi Possenti',
      src: '1° livello',
      d: 'Quando tiri 1 o 2 su un dado dei danni di un’arma da mischia impugnata a due mani, lo ritiri e tieni il nuovo risultato. Lo spadone lo fa da solo nei tiri.'
    },
    {
      cat: 'Guerriero',
      n: 'Recuperare Energie',
      src: '1° livello · azione bonus',
      d: D => `Recuperi 1d10+${D.L} punti ferita. Torna con un riposo breve o lungo.`
    },
    {
      cat: 'Guerriero',
      n: 'Azione Impetuosa',
      src: '2° livello',
      d: 'Nel tuo turno ottieni un’azione in più. Torna con un riposo breve o lungo.'
    },
    {
      cat: 'Guerriero',
      n: 'Attacco Extra',
      src: '5° livello',
      from: 5,
      d: 'Due attacchi ogni volta che usi l’azione di Attacco. Con l’Azione Impetuosa sono quattro.'
    },
    {
      cat: 'Talenti',
      n: 'Maestro delle Armi Possenti',
      src: 'Umano variante',
      d: 'Prima di attaccare in mischia con un’arma pesante puoi prendere −5 al tiro per colpire: se colpisci, +10 ai danni.\nNel tuo turno, quando fai un colpo critico con un’arma da mischia o porti una creatura a 0 punti ferita, puoi fare un attacco con arma da mischia come azione bonus.'
    },
    {
      cat: 'Soldato',
      n: 'Grado Militare',
      src: 'Background',
      d: 'Chi ha servito sotto le insegne di Veltania potrebbe riconoscere in te un commilitone e trattarti con il rispetto dovuto al tuo grado. Il grado, però, sulla piastrina non si legge più.'
    }
  ],
  path: [
    {lv: 4, d: 'Forza 18: +1 a colpire e ai danni, Atletica +6.'},
    {lv: 5, d: 'Attacco Extra e bonus di competenza +3: tre usi di Fiuto del Branco.'}
  ],
  ident: [
    ['Nome', 'Nerian Crogn'],
    ['Età', 'Non la conosce'],
    ['Origine', 'Veltania, a sentire chi ha letto la piastrina'],
    ['Risveglio', 'Ai margini della Foresta del Lupo, circa quindici anni fa'],
    ['Mestiere', 'Spada al servizio di chi paga, chiunque sia'],
    ['Riferimento a Dorea', 'Farren Sanders, lo Schierato dei Fedeli del Luminoso'],
    [
      'Aspetto',
      'Fisico asciutto e allenato da combattente, incarnato pallido, ricci scuri rasati corti, occhi castani con riflessi rossicci, molte cicatrici di cui non ricorda l’origine'
    ],
    ['Fragilità', 'Attacchi di panico. La paura che qualcuno lo veda crollare.']
  ],
  story: [
    {
      t: 'Storia',
      p: [
        'Nerian è un ex militare veltaniano, o almeno così gli è stato detto quando hanno visto la sua piastrina di riconoscimento tutta sbiadita e abrasa dal tempo e dall’usura.',
        'Nerian non sa davvero chi lui sia. Un tempo deve essere stato davvero un combattente, sono il suo fisico e la sua agilità a provarlo per lui. Ma nella sua vita non c’è altra certezza.',
        'Così è finito a far uso delle sue abilità. Da quando si è risvegliato ai margini della Foresta del Lupo, circa quindici anni fa, non ha fatto altro che viaggiare a passo svelto di città in città, di villaggio in villaggio, mettendo la spada al servizio di chi avesse bisogno, chiunque egli fosse, qualunque scopo avesse.',
        'I primi attacchi d’ansia e di panico arrivarono dopo cinque anni; dopo dieci, Nerian rifuggiva il più possibile la compagnia altrui. Aveva paura di trovarsi da solo con qualcun altro, paura che qualcuno potesse vedere il suo stato di crisi, la sua debolezza.',
        'Si avventurò a sud e raggiunse Mesina. Visse lì per qualche tempo, finché non sopraggiunse il Flagello del Lago. Portò distruzione e morte, distrusse tante famiglie. La tranquillità che aveva cercato a Mesina non esisteva più: doveva rimettersi in marcia.',
        'Durante la fuga della popolazione conobbe Farren Sanders, lo Schierato dei Fedeli del Luminoso, che lo invitò a Dorea e a unirsi ai Fedeli. Nerian non era tipo da convenevoli: ringraziò con un cenno laconico.',
        'Sentì anche parlare, dalle comari, di una certa oniromante di Dorea. In un primo momento le liquidò come favolette, poi a poco a poco si convinse che un tentativo, nella sua situazione, non poteva fargli male. Così si ritrovò in marcia tra gli sfollati diretti a Dorea.'
      ]
    },
    {
      t: 'Il sogno',
      p: [
        'Un sogno assillante, che occupa le sue notti e ormai anche i suoi giorni.',
        '«Portala via, proteggi il nostro futuro.» Un vagito. Una mano tesa, un piccolo ciondolo a forma di zanna di lupo. Poi il buio.',
        'È tutto qui. Troppo poco su cui riflettere per quindici anni.'
      ]
    },
    {
      t: 'Fragilità',
      p: [
        'Nerian regge male le avversità che colpiscono la mente, e davanti alle difficoltà estreme rischia il crollo emotivo. Non ha vere paure: ha fragilità, rese più acute da anni di sofferenza.'
      ]
    }
  ]
};
