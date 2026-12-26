// le novità dell'app, una volta sola per dispositivo: una riga discreta, mai durante uno scontro. Chi apre l'app per la prima volta non le vede.
// In cima la più recente. id: la data; pg: per i giocatori; master: per il master. Solo cose che cambiano quello che si può fare.
const NOVITA = [
  {
    id: '2026-12-26e',
    pg: [
      [
        'La batteria dura di più',
        'Se lasci il telefono sul tavolo gli sfondi si fermano, e ripartono al primo tocco. Se il telefono fatica, in Storia, nella carta «Il tavolo», passa a «Grafica: più fluida».'
      ]
    ],
    master: [
      [
        'Il tablet lavora molto meno',
        'Lo sfondo si muove solo quando cambi scena, e il 3D si ferma se per tre minuti nessuno tocca niente. Nel menu «⋯» del tablet c’è anche «Grafica», per scegliere quella più fluida.'
      ],
      ['Aggiornamenti più leggeri', 'A ogni versione nuova i dispositivi scaricano solo i pezzi cambiati.']
    ]
  },
  {
    id: '2026-12-26d',
    pg: [
      [
        'La mappa a schermo intero',
        'Sulla mappa c’è il tasto per aprirla a tutto schermo, e «Nascondi tutti» toglie i segnalini. Se la città in 3D va a scatti sul tuo telefono, diventa da sola un’immagine ferma: ti sposti e tocchi i posti come prima.'
      ]
    ],
    master: [
      [
        'Dorea sul tablet non si blocca più',
        'La città non gira più da sola. Sui tablet parte come veduta ferma: stessa città, a ogni ora e con ogni tempo, ma senza fatica per il dispositivo. «Dal vivo» riaccende il 3D che si anima; se va a scatti, torna ferma da sola.'
      ],
      [
        'Il disegno a schermo intero sul tablet',
        'Nella «Mappa» scegli «Disegno» o «In 3D» per il tablet: in tutti e due i casi riempie lo schermo, e il gruppo si stringe in una striscia in basso.'
      ],
      [
        'Segnalini: sì, no, solo alcuni',
        'Per il tablet scegli «Con i segnalini» o «Senza». Le categorie che spegni sopra la mappa spariscono anche dal tablet.'
      ],
      [
        'Chi vede che cosa',
        '«Tablet al tavolo», «Telefoni dei giocatori» e «Questo schermo» ora sono tre scelte separate: accendere la mappa sul tablet non la apre sui telefoni, e viceversa.'
      ]
    ]
  },
  {
    id: '2026-12-26c',
    pg: [
      [
        'Campi di battaglia più nitidi e fluidi',
        'La grafica resta nitida anche a lungo e si adatta da sola al tuo dispositivo. Se vuoi scegliere tu, sul campo c’è il tasto «Grafica».'
      ]
    ],
    master: [
      [
        'Dentro non nevica più',
        'Neve, pioggia e nebbia restano fuori dalle stanze: il campo capisce da solo dove c’è un tetto, anche sulle mappe importate. Se sbaglia, in «Campo» lo correggi con «Dove c’è un tetto».'
      ],
      [
        'Niente più immagine sgranata',
        'La grafica non si abbassa più da sola quando il campo resta fermo, e se il dispositivo fatica scende di poco e poi risale. Il tasto «Grafica» sul campo fa scegliere fra più bella e più fluida.'
      ],
      [
        'Ora e tempo cambiano ovunque',
        'Se cambi ora, tempo o muri a un campo già mostrato, tablet e telefoni si aggiornano subito. E le fiamme delle stanze non ancora esplorate non si vedono più.'
      ]
    ]
  },
  {
    id: '2026-12-26b',
    pg: [
      [
        'Dorea da vicino',
        'Case, alberi, statue, cattedrale e bastioni sono stati rimodellati: finestre con le imposte, tetti con i colmi, vetrate, gente riconoscibile. Avvicinati e guarda.'
      ]
    ],
    master: [
      [
        'Dorea da vicino',
        'Case, alberi, statue, cattedrale, torri, bastioni e passanti sono rimodellati da capo, con una luce più da plastico. Se un dispositivo fatica, l’app toglie da sola gli effetti più pesanti.'
      ]
    ]
  },
  {
    id: '2026-12-26',
    pg: [
      [
        'Dorea ha preso vita',
        'Ogni posto si riconosce dalla sua insegna: la locanda ha i tavoli fuori, il fabbro la forgia accesa, il cantiere una barca sui cavalletti. Per le strade cammina gente, sul lago passano le vele. Tocca una casa per aprirne la scheda, o premi «Luoghi» in alto e scegli dove andare.'
      ]
    ],
    master: [
      [
        'Dorea ha preso vita',
        'Davanti a ogni segnalino compaiono le cose giuste per quel posto, uguali su tablet e telefoni; quelle delle bozze le vedi solo tu. In giro c’è gente, di notte quasi nessuno e le guardie con la torcia.'
      ],
      [
        'Le insegne',
        'L’app le sceglie dal nome e dal tipo della voce. Se sbaglia, tocca il posto e premi «Insegna»: ne scegli un’altra e cambia per tutti, anche sul disegno.'
      ],
      [
        'Muoversi in città',
        'Clic su una casa per aprire il suo posto. In alto «Luoghi» li elenca tutti, le frecce passano dall’uno all’altro, due clic avvicinano. Sul tablet in mezzo al tavolo, chi tocca un posto lo mostra a tutti per qualche secondo.'
      ]
    ]
  },
  {
    id: '2026-12-25b',
    pg: [
      [
        'Dorea in 3D',
        'Quando il master la mostra, la mappa nel Codex diventa la città vera e propria: la giri con le dita, tocchi i luoghi che avete scoperto e vedi il gruppo camminare per le strade. «Disegno» riporta la mappa di sempre.'
      ]
    ],
    master: [
      [
        'Dorea in 3D',
        'In «Mappa»: è il tuo disegno, casa per casa, con i tuoi segnalini già al loro posto. La vedi solo tu finché non premi «Mostrala in 3D anche al gruppo». Trascini le miniature e il gruppo cammina per le strade su tutti gli schermi.'
      ],
      [
        'Da un luogo allo scontro',
        'Tocca un segnalino o un punto della città: «Prepara qui il campo di battaglia» sceglie il posto adatto, con la stessa ora e lo stesso tempo.'
      ],
      [
        'Importa una mappa',
        'In «Campo»: un’immagine di un dungeon o un file .dd2vtt, .uvtt, .df2vtt. Griglia, muri e roccia si riconoscono da soli; la mappa resta per terra, oppure diventa un dungeon di pietra in 3D.'
      ],
      [
        'I nemici si muovono sempre',
        'Anche quelli che il gruppo non vede, anche oltre muri e porte chiuse. Il campo si apre da ogni pagina, in una finestra che puoi ingrandire.'
      ]
    ]
  },
  {
    id: '2026-12-25',
    pg: [
      [
        'Il campo di battaglia',
        'Quando il master ne mostra uno, in fondo alla scheda compare «Campo». Nel tuo turno tocchi una casella illuminata e la tua miniatura ci va, con i metri già contati. Chi colpisci si sceglie toccandolo, e un incantesimo ad area fa vedere chi c’è dentro.'
      ]
    ],
    master: [
      [
        'Il campo di battaglia',
        'Comando nuovo, tasto K. Scegli un luogo, descrivilo allo Scriba o stendi una tua mappa: il tablet diventa un plastico in tre dimensioni con le miniature di tutti. È facoltativo: senza, gli scontri funzionano come prima.'
      ],
      [
        'I nemici prendono posto da soli',
        'Quelli che metti in «Scontro» compaiono sul campo. Li trascini, li nascondi, ne apri la scheda. I giocatori vedono solo quello che vedono i loro personaggi: muri, porte e buio contano.'
      ],
      [
        'Distanze e coperture',
        'Negli attacchi dei nemici ogni bersaglio ha la sua distanza, e copertura, tiro lungo e nemico addosso entrano nel tiro da soli.'
      ]
    ]
  },
  {
    id: '2026-12-24c',
    master: [
      [
        'Mostri e oggetti: cambi idea quando vuoi',
        '«Con lo Scriba», «Da un’immagine o un testo» e «A mano» restano in alto anche mentre compili la scheda. Passi dall’una all’altra senza perdere quello che hai scritto, e lo Scriba parte da lì.'
      ]
    ]
  },
  {
    id: '2026-12-24b',
    master: [
      [
        'La memoria dello Scriba',
        'In Biblioteca, «La memoria»: poche righe su personaggi, trame e segreti che lo Scriba rilegge prima di ogni risposta. La prima te la prepara lui; dopo ogni cronaca ti propone che cosa aggiornare, e decidi tu.'
      ],
      [
        'Cerca meglio',
        'Prima di scrivere sceglie che cosa leggere fra manuale, quaderno, Codex e cronache, anche se usi parole diverse. Sotto ogni risposta c’è quale modello ha risposto e quante fonti ha letto.'
      ],
      [
        'Correggilo a parole',
        'Sotto ogni risposta scrivi «più cupo» o «cambia il finale» e la rifà. Vale anche per mostri e oggetti: «Fallo cambiare allo Scriba», e se non ti piace rimetti com’era.'
      ]
    ]
  },
  {
    id: '2026-12-24',
    pg: [
      [
        'Il volto dei nemici',
        'Durante uno scontro, i nemici che hanno un’immagine si riconoscono nell’ordine dei turni e quando scegli chi hai colpito.'
      ]
    ],
    master: [
      [
        'Salvataggi al sicuro',
        '«In linea», in alto, adesso dice la verità: tocca lì per vedere che cosa sta aspettando. Se la rete cade e chiudi la pagina, alla riapertura ritrovi quello che non era ancora arrivato.'
      ],
      [
        'Prova tutto',
        'In Collegati: prima di giocare prova tablet, telefoni, salvataggi, Scriba e trascrizione. Se qualcosa non va, «Copia il resoconto».'
      ],
      [
        'Il volto dei nemici',
        'Dai un’immagine a un mostro tuo e sul tablet compare il suo volto, nell’ordine dei turni e quando tocca a lui.'
      ],
      ['Mostri da un disegno', 'In «Nuovo mostro», voce «Da un’immagine o un testo»: lo Scriba inventa la scheda da quello che vede.'],
      ['Mostra al tavolo', 'Nelle schede di mostri e oggetti con un’immagine: la porta a schermo intero sul tablet.']
    ]
  },
  {
    id: '2026-12-23d',
    master: [
      [
        'Oggetti da un’immagine',
        'In «Nuovo oggetto», voce «Da un’immagine o un testo». Da un disegno o da una foto lo Scriba inventa che cosa fa; da una pagina trascrive tutti gli oggetti che trova. Il disegno può restare come illustrazione: chi riceve l’oggetto lo vede.'
      ]
    ]
  },
  {
    id: '2026-12-23c',
    pg: [['Regole della casa', 'Quando il master ne condivide una, la trovi con la lente e nel Diario, alla voce Manuale.']],
    master: [
      [
        'Bestiario',
        'Comando nuovo, tasto B: le schede intere dei mostri. Con «Nuovo mostro» ne crei uno con lo Scriba, da un testo, da una foto o a mano. Anche partendo da una voce del Codex.'
      ],
      ['Capi', 'Azioni leggendarie, resistenze e azioni di tana. Nello scontro compaiono da sole quando si possono usare.'],
      ['Incantesimi ai nemici', 'Nella scheda di un nemico in campo, «Dagli un incantesimo».'],
      ['Oggetti tuoi', 'In Oggetti, «Nuovo oggetto»: si cercano e si danno come gli altri, e se vuoi escono nei negozi.'],
      ['Regole della casa', 'In Regole, «Nuova regola»: la tieni per te o la condividi con i giocatori.'],
      ['Mercanti itineranti', 'Nel Generatore, voce Negozio, scegli «Itinerante».'],
      ['Tablet', 'Il tasto accanto a Tavolo, o la V: che cosa si vede adesso sullo schermo del tavolo.']
    ]
  },
  {
    id: '2026-12-23b',
    pg: [
      [
        'Incantesimi senza aprirli',
        'Per chi ha la pagina Magia: ogni riga dice che cosa fa l’incantesimo e ha il suo «Lancia». Gli slot stanno accanto al titolo del livello. Per il testo intero tocca il nome.'
      ],
      ['Appunti in cima', 'In Storia i tuoi appunti sono la prima cosa. Li leggi solo tu.']
    ]
  },
  {
    id: '2026-12-23',
    pg: [
      [
        'Il tuo turno',
        'Durante uno scontro, in Scontro vedi chi agisce e fra quanto tocca a te. Sotto ci sono azione, bonus e reazione: si spengono quando le usi. Con i dadi veri tocchi tu il gettone.'
      ],
      [
        'La lente cerca ovunque',
        'In alto, accanto al dado. Oltre alla scheda trova nomi, luoghi, cronache, messaggi, regole e pagine del manuale.'
      ],
      ['Regole in breve', 'Nella lente scrivi «copertura», «lottare» o «riposo»: due righe, e il resto se serve.']
    ],
    master: [
      ['Trappole', 'Nel Generatore, voce «Trappola»: scegli ambiente, luogo ed effetto. Quando scatta, tiro e danni arrivano ai telefoni.'],
      ['Negozi', 'Nel Generatore, voce «Negozio»: insegna, chi vende e merce con i prezzi, da mostrare e vendere.'],
      ['Regole in breve', 'Tasto R: lo schermo del master, con condizioni e tabelle.'],
      ['Ricerca dappertutto', 'La lente in alto, Ctrl+K o il tasto /.'],
      ['Il turno sui telefoni', 'I giocatori vedono l’ordine e che cosa resta loro da fare. Tu non devi toccare niente.']
    ]
  }
];
const K = 'eco-novita-',
  g = k => {
    try {
      return localStorage.getItem(k);
    } catch (e) {
      return null;
    }
  },
  s = (k, v) => {
    try {
      localStorage.setItem(k, v);
    } catch (e) {}
  };
export const letto = chi => s(K + chi, NOVITA[0].id);
// gia: questo dispositivo usava già l'app
export function daLeggere(chi, gia) {
  const v = g(K + chi),
    l = NOVITA.filter(n => (n[chi] || []).length);
  if (!l.length) return [];
  if (!v) {
    if (!gia) {
      letto(chi);
      return [];
    }
    return l.filter(n => n.id.slice(0, 10) === l[0].id.slice(0, 10));
  }
  return l.filter(n => n.id > v);
}
export const voci = (l, chi) => [].concat(...l.map(n => n[chi]));
export const breve = (l, chi) => {
  const t = voci(l, chi).map(x => x[0].toLowerCase());
  return t.length > 1 ? `${t.slice(0, -1).join(', ')} e ${t[t.length - 1]}` : t[0] || '';
};
export const testo = (l, chi) =>
  '<div class="nvl">' +
  voci(l, chi)
    .map(x => `<p><b>${x[0]}</b>${x[1]}</p>`)
    .join('') +
  '</div>';
export async function master({getKey}) {
  // subito, insieme alle carte: se arrivasse dopo le sposterebbe sotto le dita. Si aspetta solo di sapere se c'è uno scontro
  for (let i = 0; i < 30 && !window.__regia; i++) await new Promise(r => setTimeout(r, 60));
  const l = daLeggere('master', !!getKey()),
    p = document.getElementById('p-tavolo');
  if (!l.length || !p || (window.__regia && window.__regia.on && window.__regia.on())) return;
  const st = document.createElement('style');
  st.textContent = /* css */ `
#nvm {
  margin: 0 clamp(12px, 2.1vw, 32px) 12px;
  padding: 10px 12px 10px 16px;
  border-radius: 8px;
  border: 1px solid rgba(227, 199, 122, 0.34);
  background: linear-gradient(100deg, rgba(227, 199, 122, 0.12), rgba(227, 199, 122, 0.03));
  font-size: 15.5px;
}
#nvm .nvr {
  display: flex;
  align-items: center;
  gap: 10px;
}
#nvm .nvr span {
  flex: 1;
  min-width: 0;
}
#nvm .nvr b {
  color: var(--gold-hi);
}
#nvm .bt {
  flex: none;
  padding: 8px 14px;
}
#nvm .nvl {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px 24px;
  padding: 12px 0 6px;
}
#nvm .nvl p {
  margin: 0;
  line-height: 1.45;
  color: var(--muted);
}
#nvm .nvl b {
  display: block;
  color: var(--ink);
}
`;
  document.head.appendChild(st);
  const a = document.createElement('aside');
  a.id = 'nvm';
  a.innerHTML = `<div class="nvr"><span><b>Novità:</b> ${breve(l, 'master')}.</span><button type="button" class="bt" data-nv="1">Leggi</button><button type="button" class="bt" data-nv="0">Chiudi</button></div>`;
  p.prepend(a);
  a.addEventListener('click', e => {
    const b = e.target.closest('[data-nv]');
    if (!b) return;
    letto('master');
    if (b.dataset.nv === '1') {
      b.remove();
      a.insertAdjacentHTML('beforeend', testo(l, 'master'));
    } else a.remove();
  });
}
