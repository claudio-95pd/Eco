// lo Scriba: scrive per il master con Gemini (piano gratuito, la chiave è quella salvata per la registrazione),
// partendo da quello che la Biblioteca sa: manuale, quaderno, Codex e cronache. Quello che inventa lo dice sempre.
import {esc} from './attrezzi.js';
import {md} from './biblioteca.js';
import {crea as creaFonti} from './fonti.js';
import {crea as creaMemoria} from './memoria.js';
const GEM = 'https://generativelanguage.googleapis.com/v1beta/models/';
// ogni modello ha le sue richieste gratuite al giorno: il migliore si tiene per quello che lo merita, le cose svelte partono da quello prima
const BUONI = ['gemini-3.8-flash', 'gemini-flash-latest', 'gemini-3.6-flash', 'gemini-flash-lite-latest'],
  SVELTI = ['gemini-3.6-flash', 'gemini-flash-latest', 'gemini-3.8-flash', 'gemini-flash-lite-latest'],
  LAMPO = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite'];
const nomeM = m => {
  const n = String(m || '')
    .replace(/^models\//, '')
    .replace(/-(\d{3}|preview.*|latest)$/, '')
    .split('-')
    .map(x => (x[0] ? x[0].toUpperCase() + x.slice(1) : x))
    .join(' ');
  return n.replace('Flash Lite', 'Flash-Lite');
};
// a che cosa serve ogni richiesta (lo legge chi sceglie le fonti), quanto ci deve ragionare e se basta il modello svelto
const COSA = {
  domanda: {per: 'rispondere a una domanda del master sul mondo o sulla storia'},
  voce: {per: 'scrivere una voce del Codex'},
  indovinello: {per: 'inventare un indovinello', th: 'high'},
  scena: {per: 'descrivere un luogo ad alta voce'},
  battute: {per: 'far parlare un personaggio', s: 1},
  nomi: {per: 'inventare nomi adatti a una cultura', s: 1},
  immagine: {per: 'descrivere a un pittore come appare qualcosa', s: 1},
  libero: {per: 'scrivere un testo per la serata'},
  mostro: {per: 'creare un mostro da combattere', th: 'high'},
  oggetto: {per: 'creare un oggetto', th: 'high'},
  oggettoimg: {per: 'creare un oggetto', th: 'high'},
  regola: {per: 'scrivere una regola della casa'},
  ritoccamostro: {per: 'cambiare un mostro', th: 'high'},
  campo: {per: 'costruire il luogo di uno scontro', th: 'high'},
  ritoccaoggetto: {per: 'cambiare un oggetto'},
  memoria: {per: '', th: 'high'},
  leggimostri: {s: 1},
  leggioggetti: {s: 1},
  magiemostro: {s: 1}
};
const TAG = {man: 'MANUALE', qua: 'QUADERNO', cx: 'CODEX', cr: 'CRONACA', svl: 'QUADERNO', pr: 'PREPARAZIONE'};
const BASE =
  'Sei lo Scriba del tavolo di «I segreti di Dorea», una campagna di D&D 5e (regole del 2014) ambientata a Eco, nel Continente Centrale dell’Impero di Luminaris. Lavori per il master.\n' +
  'Scrivi in un italiano naturale e scorrevole, come lo scriverebbe una persona: frasi pulite e concrete, niente enfasi, niente formule da intelligenza artificiale, niente titoletti.\n' +
  'Le FONTI sono il canone e vengono prima di quello che sai: non contraddirle e non cambiare nomi, luoghi, date o fazioni. Se ti serve un dettaglio che nelle fonti non c’è puoi inventarlo, ma ogni invenzione va elencata nel campo "inventato" con una frase breve, così il master la approva o la toglie.\n' +
  'Etichette delle fonti: [MANUALE] il manuale pubblico dell’ambientazione; [QUADERNO] appunti riservati del master; [CODEX] voci che i giocatori conoscono (o bozze del master); [CRONACA] i riassunti delle sessioni giocate; [PREPARAZIONE] quello che il master ha in mente per le prossime.\n' +
  'La MEMORIA DELLA CAMPAGNA la scrive il master e vale quanto le fonti. Quello che i personaggi non sanno, i segreti e la preparazione non devono comparire nei testi che leggeranno o sentiranno i giocatori: usali solo per non contraddirli, e se proprio servono mettili in "dal_quaderno".\n' +
  'Prima di rispondere rileggi quello che stai per scrivere: se qualcosa contraddice le fonti o la memoria, o se un nome è sbagliato, correggilo.\n' +
  'Nel campo "fonti" metti gli id (quelli tra parentesi quadre dopo l’etichetta) delle fonti che hai davvero usato.\n' +
  'Rispondi solo con un oggetto JSON valido, nella forma richiesta.';
const TASKS = {
  domanda: i => ({
    q: i.q,
    n: 12,
    t: `Il master chiede: «${i.q}».\nRispondi usando solo le fonti, in modo diretto, con i nomi giusti. Se le fonti non bastano dillo chiaramente e non inventare.\nJSON: {"testo":"la risposta, anche in più paragrafi separati da una riga vuota","fonti":["id"],"inventato":[]}`
  }),
  voce: i => ({
    q: [i.t].concat(i.al || []).join(' ') + ` ${i.g || ''}`,
    n: 8,
    t:
      `Scrivi la descrizione della voce del Codex «${i.t}»` +
      (i.c ? ` (categoria: ${i.c})` : '') +
      (i.g ? `, gruppo «${i.g}»` : '') +
      '.\n' +
      (i.x ? `Il master ha già scritto: «${i.x}». Tienine conto e migliorala senza perdere niente.\n` : '') +
      'Il Codex lo leggono i giocatori: scrivi quello che un abitante di Dorea potrebbe sapere o sentir dire, in 1–3 paragrafi brevi. Dal manuale e dal Codex prendi liberamente; dal quaderno del master prendi solo ciò che è noto a tutti, e metti nel campo "dal_quaderno" ogni informazione che viene da lì, così il master controlla che non sia un segreto.\n' +
      'JSON: {"testo":"…","fonti":["id"],"inventato":[],"dal_quaderno":[]}'
  }),
  indovinello: i => ({
    q: i.tema || 'enigma mistero antico',
    n: 6,
    t:
      'Scrivi un indovinello in versi per i giocatori' +
      (i.tema ? ` sul tema «${i.tema}»` : '') +
      (i.risposta ? ` la cui risposta sia «${i.risposta}»` : '') +
      `. Difficoltà: ${i.diff || 'media'}.\nDa 4 a 8 versi, risolvibile e corretto: ogni verso deve essere vero per la risposta. La risposta è una parola o un nome breve. Se si lega al mondo di Eco, meglio. Dai anche una provenienza nel mondo (dove è scritto o chi lo pronuncia), tre indizi dal più vago al più chiaro e qualche altra risposta accettabile (sinonimi, forme con l’articolo non servono).\nJSON: {"titolo":"…","testo":"un verso per riga, separati da \\n","risposta":"…","altre":["…"],"indizi":["…","…","…"],"provenienza":"…","fonti":["id"],"inventato":[]}`
  }),
  scena: i => ({
    q: `${i.luogo} ${i.s || ''}`,
    n: 6,
    t:
      `Scrivi il testo che il master legge ad alta voce quando i personaggi arrivano in «${i.luogo}»` +
      (i.s ? ` (${i.s})` : '') +
      '.' +
      (i.note ? ` Indicazioni del master: «${i.note}».` : '') +
      '\n' +
      'Da 3 a 5 frasi, al presente e in seconda persona plurale («vedete», «sentite»), con dettagli che si vedono, si sentono e si annusano. Nessuna azione dei personaggi, nessun dialogo, nessun segreto.\n' +
      'JSON: {"testo":"…","fonti":["id"],"inventato":[]}'
  }),
  battute: i => ({
    q: `${i.chi} ${i.sit || ''}`,
    n: 6,
    t:
      `Il master deve dar voce a «${i.chi}».` +
      (i.sit ? ` La situazione: «${i.sit}».` : '') +
      '\nProponi 4 battute diverse che il personaggio potrebbe dire, coerenti con chi è e con quello che sa secondo le fonti, ognuna di una o due frasi. Varia il tono (cordiale, sospettoso, evasivo, minaccioso). Niente didascalie.\n' +
      'JSON: {"battute":["…","…","…","…"],"tono":"come parla, in una frase","fonti":["id"],"inventato":[]}'
  }),
  nomi: i => ({
    q: i.per,
    n: 6,
    t: `Proponi 8 nomi per: «${i.per}». Devono suonare giusti per la cultura e la regione indicata secondo le fonti (lingua, stile dei nomi già presenti). Per ognuno una nota di poche parole.\nJSON: {"nomi":[{"nome":"…","nota":"…"}],"fonti":["id"],"inventato":[]}`
  }),
  immagine: i => ({
    q: `${i.soggetto} ${String(i.descr || '').slice(0, 200)}`,
    n: 5,
    t:
      `Prepara la descrizione per un generatore di immagini che non conosce Eco né i suoi nomi propri. Soggetto: «${i.soggetto}».` +
      (i.descr ? ` Quello che si sa: «${String(i.descr).slice(0, 1400)}».` : '') +
      (i.note ? ` Indicazioni del master: «${i.note}».` : '') +
      '\n' +
      'Scrivi la descrizione in inglese, massimo 80 parole, solo cose visibili: ' +
      ({
        volto:
          'head-and-shoulders portrait of one person, their age, build, face, hair, clothing and materials, expression; plain dark background',
        luogo: 'wide establishing view of the place, architecture, materials, weather, time of day, light, a few figures for scale at most',
        oggetto: 'a single object seen close, its materials, wear, details, on a dark neutral background',
        scena: 'a wide view of the scene, setting, light, atmosphere'
      }[i.tipo] || '') +
      '. Rispetta l’aspetto descritto nelle fonti (colori, abiti, stemmi, materiali). Niente nomi propri, niente scritte, niente stili di artisti.\n' +
      'JSON: {"prompt":"…","didascalia":"una frase in italiano su cosa mostra","fonti":["id"],"inventato":[]}'
  }),
  libero: i => ({
    q: i.q,
    n: 8,
    t: `Richiesta del master: «${i.q}».\nScrivi quello che serve, breve e pronto da usare al tavolo.\nJSON: {"testo":"…","fonti":["id"],"inventato":[]}`
  })
};
// ---- le cose con i numeri: lo Scriba propone, l'app controlla e il master ritocca prima di salvare
const MOSTRO =
  '{"nome":"…","tipo":"Umanoide Medio, neutrale malvagio","gs":"3 oppure 1/2","ca":14,"pf":58,"velocita":"9 m","car":[FOR,DES,COS,INT,SAG,CAR],"ts":{"des":4},"abilita":"Percezione +5","sensi":"scurovisione 18 m, Percezione passiva 15","resistenze":"","immunita":"","vulnerabilita":"","condizioni":"condizioni a cui è immune",' +
  '"azioni":[{"nome":"…","tipo":"mischia|distanza|entrambe|ts|testo","colpire":5,"portata":"portata 1,5 m","danni":"2d6+3 taglienti + 1d6 fuoco","ts":"for|des|cos|int|sag|car (vuoto se non c’è)","cd":13,"meta":true,"extra":"danni in più per chi fallisce il tiro salvezza di un attacco","usi":"ricarica 5-6 | 1/giorno | vuoto","testo":"effetti, senza ripetere i numeri","volte":2}],"multi":"che cosa fa col multiattacco, se ce l’ha",' +
  '"incantesimi":null oppure {"cd":13,"colpire":5,"trucchetti":["…"],"a_volonta":[],"al_giorno_3":[],"al_giorno_1":[],"livelli":[{"livello":1,"slot":4,"lista":["…"]}]},"tratti":[{"nome":"…","testo":"…"}],"reazioni":[{"nome":"…","testo":"…"}],' +
  '"resleg":0,"nleg":3,"leggendarie":[{"nome":"…","costo":1,"azione":"nome di una delle azioni, se è quella","ts":"","cd":0,"danni":"","meta":false,"testo":"…"}],"tana":[{"nome":"…","ts":"des","cd":15,"danni":"3d6 fuoco","meta":true,"testo":"…"}]}';
const REG =
  'Regole del 2014, in italiano: distanze in metri, tipi di danno al plurale maschile (taglienti, necrotici) o col nome (fuoco, freddo). "volte" è quante volte usa quell’azione in un turno normale: la somma deve corrispondere al multiattacco. "tipo" vale "ts" quando non c’è un tiro per colpire ma un tiro salvezza.';
const TIPIOG = 'armi|armature|pozioni|pergamene|anelli|bacchette|meraviglie|reliquie|dotazioni';
const listaMg = l => (l && l.length ? `Gli incantesimi sceglili solo da questo elenco, scritti così: ${l.join(', ')}.\n` : '');
Object.assign(TASKS, {
  // cambiare quello che c'è senza ripartire da capo: si manda la scheda com'è adesso, ritocchi del master compresi
  ritoccamostro: i => ({
    q: `${i.r} ${i.nome}`,
    n: 6,
    t: `Questa è la scheda di un mostro, com’è adesso:\n${i.ora}\n\nIl master chiede: «${i.r}».\nCambia solo quello che serve a esaudirlo e lascia tutto il resto identico, nomi compresi. Se la richiesta non cambia il grado di sfida, resta ${i.gs} e i numeri devono starci dentro: ${i.num}. Se lo cambia, metti il grado nuovo in "gs" e adegua i numeri.\n${listaMg(i.lista)}${REG}\nRestituisci la scheda intera. JSON: {"mostro":${MOSTRO},"tattica":"come combatte, in due frasi","cambiato":"che cosa hai cambiato, in una frase","fonti":["id"],"inventato":[]}`
  }),
  ritoccaoggetto: i => ({
    q: `${i.r} ${i.nome}`,
    n: 6,
    t: `Questo è un oggetto, com’è adesso:\n${i.ora}\n\nIl master chiede: «${i.r}».\nCambia solo quello che serve a esaudirlo e lascia tutto il resto identico. La potenza deve restare giusta per la rarità secondo le regole del 2014. "breve" riassume "testo" in una riga; "aspetto" non svela il potere; quello che deve sapere solo il master va in "segreto".\nRestituisci l’oggetto intero. JSON: {"oggetto":{"nome":"…","tipo":"${TIPIOG}","rarita":"senza magia|comune|non comune|raro|molto raro|leggendario","sintonia":"","breve":"massimo 90 caratteri","aspetto":"…","testo":"…","prezzo_oro":0,"peso":"0,5 kg","segreto":""},"cambiato":"che cosa hai cambiato, in una frase","fonti":["id"],"inventato":[]}`
  }),
  // la memoria: solo proposte, riga per riga, che il master accetta o no
  memoria: i => ({
    q: 'personaggi missioni fazioni trame in corso',
    n: 0,
    fonti: i.prima,
    t:
      `Tieni la memoria della campagna: poche righe che servono a chi scrive per il master per non sbagliare. Le sezioni sono «pg» (chi sono i personaggi giocanti, che cosa vogliono, i legami), «trame» (che cosa è in sospeso e chi c’è dietro), «sanno» (che cosa il gruppo ha scoperto, e che cosa ancora non sa), «fatti» (cose decise che non si possono contraddire: morti, promesse, date), «tono» (come vuole che si scriva: la decide il master, tu lasciala stare).\n\nEcco la memoria di adesso, con le righe numerate:\n\n${i.ora}\n\n` +
      (i.cronache.length
        ? 'LE CRONACHE ' +
          (i.prima ? 'DELLE SESSIONI' : 'NUOVE') +
          ':\n\n' +
          i.cronache
            .map(s => `Sessione ${s.n || ''}, «${s.titolo || ''}»\n${String(s.riassunto || '').slice(0, 9000)}`)
            .join('\n\n')
            .slice(-60000) +
          '\n\n'
        : '') +
      'Proponi ' +
      (i.prima
        ? 'una prima memoria, da 8 a 30 righe in tutto'
        : 'solo quello che cambia: fatti nuovi che conteranno ancora fra qualche sessione, righe superate da correggere, trame chiuse da togliere; al massimo 12 proposte, anche nessuna') +
      '. Una riga per fatto, al massimo 200 caratteri, con i nomi giusti. Non ripetere quello che c’è già. Non inventare e non dedurre: ogni riga deve venire dalle cronache o dalle fonti. In «sanno» scrivi sempre chi sa e chi non sa.\n' +
      'JSON: {"proposte":[{"op":"aggiungi|cambia|togli","dove":"pg|trame|sanno|fatti","riga":"T3, solo per cambia e togli","testo":"la riga nuova","perche":"da dove viene, in poche parole"}],"fonti":["id"],"inventato":[]}'
  }),
  mostro: i => ({
    q: `${i.t} ${i.nome || ''}`,
    n: i.t || i.nome ? 6 : 0,
    img: i.img,
    t:
      'Crea un mostro da combattere, pronto da giocare.\n' +
      (i.img
        ? 'È quello dell’immagine. Parti da quello che si vede davvero: corpo, armi, armatura, segni, luogo. Attacchi e poteri devono nascere da lì. Se nell’immagine non c’è nessuna creatura rispondi {"errore":"che cosa si vede, in una frase"}.\n'
        : '') +
      (i.t ? (i.img ? 'Il master aggiunge' : 'Com’è') + `: «${i.t}».` : '') +
      (i.nome ? ` Si chiama «${i.nome}».` : '') +
      `\nGrado di sfida: ${i.gs}. Numeri tipici di quel grado, da non superare di molto: ${i.num}.\n` +
      (i.boss
        ? 'È un capo da affrontare in tanti: dagli 3 azioni leggendarie diverse (una può costare 2), da 1 a 3 resistenze leggendarie al giorno e, se ha un suo luogo, 2 o 3 azioni di tana.\n'
        : 'Non è un capo: niente azioni leggendarie, resistenze leggendarie o azioni di tana.\n') +
      (i.mg
        ? 'Lancia incantesimi: dagliene pochi e utili in combattimento, adatti a chi è.\n'
        : 'Dagli incantesimi solo se la descrizione lo chiede.\n') +
      `${listaMg(i.lista)}Da 2 a 4 azioni e da 1 a 3 tratti, con almeno una cosa che lo renda diverso dagli altri e che i giocatori possano capire e aggirare. Testi brevi, da leggere al volo.\n${REG}\nJSON: {"mostro":${MOSTRO},"tattica":"come combatte, in due frasi","fonti":["id"],"inventato":[]}`
  }),
  leggimostri: i => ({
    q: '',
    n: 0,
    img: i.img,
    t:
      'Trascrivi le schede dei mostri che trovi ' +
      (i.testo ? 'nel testo qui sotto' : 'nelle pagine allegate') +
      `, al massimo 6. Non inventare e non completare quello che manca: lascia vuoto. Se sono in inglese traducile in italiano (1 piede = 0,3 metri: 5 ft = 1,5 m, 30 ft = 9 m).\n${listaMg(i.lista)}${REG}\nJSON: {"mostri":[${MOSTRO}],"fonti":[],"inventato":[]}` +
      (i.testo ? `\n\nTESTO:\n${i.testo}` : '')
  }),
  magiemostro: i => ({
    q: '',
    n: 0,
    t:
      `Scegli gli incantesimi per questo mostro: «${i.chi}», grado di sfida ${i.gs}.` +
      (i.note ? ` Indicazioni del master: «${i.note}».` : '') +
      `\n${listaMg(i.lista)}Pochi e adatti a chi è: 2 o 3 trucchetti e da 4 a 8 incantesimi di livello non superiore a ${i.max}, soprattutto da combattimento, più uno o due che dicano qualcosa di lui.\nJSON: {"incantesimi":{"trucchetti":["…"],"livelli":[{"livello":1,"slot":4,"lista":["…"]}]},"perche":"una frase","fonti":[],"inventato":[]}`
  }),
  oggetto: i => ({
    q: i.t,
    n: 6,
    t:
      `Crea un oggetto per il gioco.\nChe cosa serve: «${i.t}».\nTipo: ${i.tipo}. Rarità: ${i.rar}.` +
      (i.sint ? ' Richiede sintonia.' : ' Non richiede sintonia.') +
      (i.mal ? ' Nasconde un difetto o una maledizione: scrivila in "segreto".' : '') +
      (i.per ? ` È pensato per «${i.per}».` : '') +
      '\n' +
      'Potenza giusta per la rarità secondo le regole del 2014, ed effetti chiari con numeri precisi (bonus, CD, dadi, usi al giorno). Se è senza magia, dai solo quello che serve. Le regole vanno in "testo", in frasi brevi; "breve" le riassume in una riga; "aspetto" è come si presenta a chi non sa che cosa sia, senza svelare il potere.\n' +
      'JSON: {"oggetto":{"nome":"…","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…","prezzo_oro":0,"peso":"0,5 kg","segreto":""},"fonti":["id"],"inventato":[]}'
  }),
  // da un disegno: si descrive quello che si vede, il resto si inventa
  oggettoimg: i => ({
    q: i.t,
    n: i.t ? 6 : 0,
    img: i.img,
    t:
      'Nell’immagine c’è un oggetto. Fanne un oggetto per il gioco.\nParti da quello che si vede davvero: forma, materiali, segni, colori. Potere e nome devono nascere da lì. Se nell’immagine c’è scritto come si chiama o che cosa fa, tieni quello. Se ci sono più cose, prendi quella in primo piano.\n' +
      (i.t ? `Il master aggiunge: «${i.t}».\n` : '') +
      (i.tipo ? `Tipo: ${i.tipo}.` : 'Il tipo sceglilo dall’immagine.') +
      ` Rarità: ${i.rar}.` +
      (i.sint ? ' Richiede sintonia.' : ' Non richiede sintonia.') +
      (i.mal ? ' Nasconde un difetto o una maledizione: scrivila in "segreto".' : '') +
      (i.per ? ` È pensato per «${i.per}».` : '') +
      `\nPotenza giusta per la rarità secondo le regole del 2014, ed effetti chiari con numeri precisi (bonus, CD, dadi, usi al giorno). Se è senza magia, dai solo quello che serve. Le regole vanno in "testo", in frasi brevi; "breve" le riassume in una riga; "aspetto" descrive quello che si vede nell’immagine, senza svelare il potere.\nSe nell’immagine non c’è nessun oggetto rispondi {"errore":"che cosa si vede, in una frase"}.\nJSON: {"oggetto":{"nome":"…","tipo":"${TIPIOG}","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…","prezzo_oro":0,"peso":"0,5 kg","segreto":""},"fonti":[],"inventato":[]}`
  }),
  // da una pagina: si trascrive e basta
  leggioggetti: i => ({
    q: '',
    n: 0,
    img: i.img,
    t:
      'Trascrivi gli oggetti che trovi ' +
      (i.testo ? (i.img && i.img.length ? 'nelle immagini allegate e ' : '') + 'nel testo qui sotto' : 'nelle immagini allegate') +
      `, al massimo 8. Non inventare poteri, numeri o prezzi e non completare quello che manca: lascia vuoto. Se sono in inglese traducili in italiano (1 piede = 0,3 metri: 5 ft = 1,5 m, 30 ft = 9 m; 1 lb = 0,5 kg; gp = mo, sp = ma, cp = mr).\n"testo" è la regola intera, un paragrafo per riga, senza riassumere; "breve" la riassume in una riga; "aspetto" è come si presenta a chi non sa che cosa sia, preso dalla descrizione o dal tipo di oggetto, senza svelare il potere; "sintonia" è vuoto se non la richiede, "sì" se la richiede, oppure con chi ("con un chierico").\nJSON: {"oggetti":[{"nome":"…","tipo":"${TIPIOG}","rarita":"senza magia|comune|non comune|raro|molto raro|leggendario","sintonia":"","prezzo":"50 mo","peso":"0,5 kg","breve":"massimo 90 caratteri","aspetto":"Un anello di ferro brunito…","testo":"…"}],"fonti":[],"inventato":[]}` +
      (i.testo ? `\n\nTESTO:\n${i.testo}` : '')
  }),
  campo: i => ({
    q: i.t,
    n: i.t ? 4 : 0,
    img: i.img,
    t:
      'Disegna la pianta del luogo di uno scontro, su una griglia di caselle da 1,5 metri: diventerà un campo di battaglia in tre dimensioni.\n' +
      (i.img
        ? 'Parti dall’immagine. Se è una mappa o una pianta, ricopiane stanze, muri, porte e arredi con le proporzioni giuste. Se è un’illustrazione, costruisci il luogo che si vede. Se non c’è nessun luogo rispondi {"errore":"che cosa si vede, in una frase"}.\n'
        : '') +
      (i.t ? (i.img ? 'Il master aggiunge' : 'Com’è') + `: «${i.t}».\n` : '') +
      `Le coordinate partono da 0: x cresce verso est (destra), y verso sud (basso).\nCi sono due modi.\n1) Se il posto è quasi uno di questi già pronti, metti il suo nome in "base" e in "cose" solo quello che va aggiunto: ${i.leg.luoghi.join(', ')}. In questo caso lascia vuoti stanze e porte.\n2) Se no lascia "base" vuota e costruiscilo: "larga" da 12 a 40 e "alta" da 10 a 30 caselle; "fondo" è quello che c’è dove non metti stanze ("pieno" è roccia piena, giusto per sotterranei e grotte). "stanze" sono rettangoli di pavimento: stanze, corridoi, strade, laghi, ponti, palchi; quelle scritte dopo coprono quelle prima. "muro" le chiude tutto intorno, senza "muro" restano aperte; "quota" le alza o le abbassa a gradini di 40 cm (da -3 a 5: un palco 2, una fossa -2). "porte" sta su un lato di una casella che ha un muro. Ogni stanza deve potersi raggiungere, con almeno una porta o un’apertura.\nUno scontro ha bisogno di spazio per muoversi, ripari sparsi, almeno due strade per girare intorno al nemico e un po’ di luce: arreda con generosità ma lascia libero più di metà del pavimento, e non mettere cose davanti alle porte. "gruppo" è dove entrano i personaggi, "nemici" dove stanno gli altri: lontani fra loro almeno otto caselle. "tetto" dice dove non piove e non nevica: "tutto" se il posto è al chiuso o sotto terra, "stanze" se il tetto ce l’hanno solo le stanze, "niente" se è all’aperto.\nFondi e pavimenti: ${i.leg.fondi.join(', ')}.\nMuri: ${i.leg.muri.join(', ')}.\nCose (usa solo questi nomi): ${i.leg.cose.join(', ')}. "torcia" va accanto a un muro. Se di una cosa te ne servono tante sparse a caso scrivi "quante" senza x e y.\nJSON: {"campo":{"nome":"…","base":"","misura":"p|m|g","larga":26,"alta":18,"ora":"giorno|tramonto|notte|buio","meteo":"sereno|pioggia|nebbia|neve","tetto":"tutto|stanze|niente","fondo":"pieno","muro":"pietra","stanze":[{"x":2,"y":2,"larga":9,"alta":7,"fondo":"lastre","muro":"pietra","quota":0}],"porte":[{"x":5,"y":8,"lato":"nord|sud|est|ovest","tipo":"chiusa|aperta|chiave|segreta|finestra"}],"cose":[{"cosa":"barile","x":4,"y":3,"giro":"sud"},{"cosa":"casse","quante":4}],"gruppo":{"x":5,"y":7},"nemici":{"x":20,"y":3}},"fonti":["id"],"inventato":[]}`
  }),
  regola: i => ({
    q: i.t,
    n: 4,
    t:
      `Il master vuole una regola della casa: «${i.t}».` +
      (i.x ? `\nHa già scritto: «${i.x}». Tieni tutto quello che dice, rendilo più chiaro.` : '') +
      '\nScrivila perché al tavolo si capisca al volo: "breve" è la regola in una o due frasi, "testo" i casi e le eccezioni, un punto per riga che comincia con «• ». Niente premesse. Se cambia una regola del 2014, dillo.\n' +
      'JSON: {"nome":"…","breve":"…","testo":"…","fonti":["id"],"inventato":[]}'
  })
});
function pj(t) {
  t = String(t || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/```\s*$/, '');
  try {
    return JSON.parse(t);
  } catch (e) {
    const a = t.indexOf('{'),
      b = t.lastIndexOf('}');
    if (a >= 0 && b > a)
      try {
        return JSON.parse(t.slice(a, b + 1));
      } catch (x) {}
  }
  return null;
}

export const STILE =
  'Painterly fantasy illustration in the manner of classic early-2000s western tabletop RPG rulebook art: traditional oil and gouache look with visible brushwork, muted earthy palette, warm candle and lantern light against cool shadows, grounded realistic anatomy and costume detail, a dark Renaissance world with early steampunk touches in brass and iron. Atmospheric depth, cinematic composition. No text, no letters, no watermark, no border. ';
export function start({F, db, table, getKey, onKey, SES, PREP}) {
  let KEY = '',
    un = null,
    PONTE = '';
  const PGL = window.PG || [];
  F.onSnapshot(
    F.doc(db, 'tavoli', table, 'stato', 'ponte'),
    d => {
      PONTE = (d.exists() && d.data().url) || '';
    },
    () => {}
  );
  const ME = creaMemoria({
      F,
      D: (...p) => F.doc(db, 'tavoli', table, ...p),
      PG: PGL,
      SES,
      getKey,
      chiedi: (k, i) => ask(k, i),
      pronto: () => !!KEY
    }),
    FO = creaFonti({SES, PREP, leggi: ME.leggi});
  function keyed() {
    if (un) {
      un();
      un = null;
    }
    KEY = '';
    ME.keyed();
    const k = getKey();
    if (!k) return;
    un = F.onSnapshot(
      F.doc(db, 'tavoli', table, 'quaderni', k, 'meta', 'reg'),
      d => {
        KEY = (d.exists() && d.data().gemini) || '';
        document.querySelectorAll('.scrb').forEach(b => paintIdle(b));
        dispatchEvent(new Event('eco-memoria'));
      },
      () => {}
    );
  }
  if (onKey) onKey(keyed);
  keyed();
  const fmt = L =>
    L.map(
      s =>
        `[${TAG[s.src] || 'FONTE'} · ${s.id}] ` +
        (s.h || []).concat([s.t]).filter(Boolean).join(' › ') +
        (s.st && s.st !== 'pub' && s.src === 'cx' ? ' (bozza, i giocatori non la vedono)' : '') +
        `\n${String(s.x || '').slice(0, 5000)}`
    ).join('\n\n---\n\n');
  // la prova del controllo: una richiesta minuscola, per sapere se la chiave va e quale modello risponde
  const prova = () =>
    chiama([{role: 'user', parts: [{text: 'Rispondi con questo JSON: {"ok":true}'}]}], {modelli: BUONI, ms: 25000, sys: ''}).then(
      x => x.nome
    );
  // perché Gemini si è fermato, quando lo dice: riprovare uguale non servirebbe
  const FERMO = {
    RECITATION: 'Gemini non ha voluto ricopiarlo: lo riconosce come testo pubblicato. Prova con un pezzo più piccolo o scrivilo a mano.',
    SAFETY: 'Gemini si è rifiutato di rispondere a questa richiesta: prova a cambiare le parole.',
    PROHIBITED_CONTENT: 'Gemini si è rifiutato di rispondere a questa richiesta: prova a cambiare le parole.',
    MAX_TOKENS: 'È troppo lungo per una volta sola: prova con meno pagine.'
  };
  // chi ha finito le richieste gratuite di oggi si salta fino a domattina: ripartono a mezzanotte della California, le nove da noi
  const FINITI = (() => {
      try {
        return JSON.parse(localStorage.getItem('eco-scr-fin') || '{}');
      } catch (e) {
        return {};
      }
    })(),
    domani = () => {
      const p = new Date(new Date().toLocaleString('en-US', {timeZone: 'America/Los_Angeles'}));
      return Date.now() + ((23 - p.getHours()) * 3600 + (59 - p.getMinutes()) * 60 + 90) * 1e3;
    },
    segna = m => {
      FINITI[m] = domani();
      try {
        localStorage.setItem('eco-scr-fin', JSON.stringify(FINITI));
      } catch (e) {}
    };
  // una chiamata a Gemini: prova i modelli in ordine e torna l'oggetto JSON, con chi ha risposto. o: {modelli,ms,th,sys,una}
  async function chiama(contents, o) {
    const cfg = {responseMimeType: 'application/json'};
    if (o.th) cfg.thinkingConfig = {thinkingLevel: o.th};
    const body = {contents, generationConfig: cfg};
    if (o.sys) body.systemInstruction = {parts: [{text: o.sys}]};
    let last = null,
      giu = '',
      oggi = 0;
    for (const m of o.modelli) {
      if ((FINITI[m] || 0) > Date.now()) {
        giu = giu || m;
        oggi = 1;
        last = last || new Error('Lo Scriba ha finito le richieste gratuite di oggi: ripartono alle nove di domattina.');
        continue;
      }
      let r;
      // quando Google è sovraccarico (500, 503) si riprova due volte con calma prima di passare al modello dopo
      for (let a = 0; a < 3; a++) {
        const c = new AbortController(),
          t = setTimeout(() => c.abort(), o.ms || 120000);
        try {
          r = await fetch(GEM + m + ':generateContent', {
            method: 'POST',
            headers: {'Content-Type': 'application/json', 'x-goog-api-key': KEY},
            body: JSON.stringify(body),
            signal: c.signal
          });
        } catch (e) {
          r = null;
        }
        clearTimeout(t);
        if (!r) break;
        if (r.status === 400 && cfg.thinkingConfig) {
          const x = await r
            .clone()
            .text()
            .catch(() => '');
          if (/thinking/i.test(x)) {
            delete cfg.thinkingConfig;
            continue;
          }
        }
        if ((r.status === 500 || r.status === 503) && a < 2 && !o.una) {
          await new Promise(ok => setTimeout(ok, a ? 5000 : 2000));
          continue;
        }
        break;
      }
      if (!r) {
        last = new Error('Gemini non risponde: controlla la rete.');
        if (o.una) break;
        continue;
      }
      if (r.status === 429) {
        const x = await r.text().catch(() => '');
        if (/PerDay/i.test(x)) {
          segna(m);
          oggi = 1;
        }
        giu = giu || m;
        last = new Error('Lo Scriba ha finito le richieste gratuite: riprova più tardi.');
        continue;
      }
      if ([404, 500, 503].includes(r.status)) {
        if (r.status !== 404 || !last)
          last = new Error(
            r.status === 404
              ? 'Gemini non trova il modello: avvisa chi cura l’app.'
              : `Gemini è sovraccarico in questo momento (errore ${r.status} dai server di Google, non dall’app): riprova tra qualche minuto.`
          );
        continue;
      }
      if (!r.ok) {
        const t = await r.text().catch(() => '');
        throw Object.assign(new Error(/API_KEY|API key/i.test(t) ? 'La chiave Gemini non è valida.' : `Gemini ${r.status}`), {
          chiave: /API_KEY|API key/i.test(t)
        });
      }
      const j = await r.json(),
        c = j.candidates && j.candidates[0],
        t =
          c && c.content && c.content.parts
            ? c.content.parts
                .filter(p => !p.thought)
                .map(p => p.text || '')
                .join('')
            : '',
        x = pj(t);
      if (!x) {
        const f = (c && c.finishReason) || (j.promptFeedback && j.promptFeedback.blockReason);
        last = new Error(
          FERMO[f] || (f && f !== 'STOP' ? `Gemini si è fermato a metà (${f}): riprova.` : 'Lo Scriba ha risposto male: riprova.')
        );
        continue;
      }
      const nome = nomeM(j.modelVersion || m);
      return {o: x, t, nome, giu: giu && nomeM(giu) !== nome ? nomeM(giu) : '', oggi};
    }
    throw last || new Error('Gemini non risponde.');
  }
  const sistema = () => `${BASE}\n\nMEMORIA DELLA CAMPAGNA (riservata al master):\n${ME.testo() || '(vuota)'}`;
  // il bibliotecario: il modello più svelto, poche parole di risposta. Se tarda o sbaglia si va avanti senza
  const bib = async t =>
    (
      await chiama(
        [
          {
            role: 'user',
            parts: [
              {
                text:
                  'Aiuti a trovare le pagine giuste negli appunti di una campagna di D&D ambientata a Eco.\n' +
                  (ME.vuota() ? '' : `\nChe cosa sta succedendo:\n${ME.testo().slice(0, 6000)}\n`) +
                  `\n${t}`
              }
            ]
          }
        ],
        {modelli: LAMPO, ms: 16000, th: 'low', una: 1}
      )
    ).o;
  // la risposta vestita: le fonti diventano sezioni vere, e si sa chi ha scritto e quanto ha letto
  function vesti(x, L) {
    const o = x.o,
      ids = new Set(L.map(s => s.id));
    o.fonti = [
      ...new Set(
        (Array.isArray(o.fonti) ? o.fonti : []).map(id =>
          String(id)
            .replace(/^.*·\s*/, '')
            .replace(/[[\]]/g, '')
            .trim()
        )
      )
    ]
      .filter(id => ids.has(id))
      .map(id => L.find(s => s.id === id));
    ['inventato', 'dal_quaderno'].forEach(k => {
      o[k] = (Array.isArray(o[k]) ? o[k] : o[k] ? [o[k]] : []).map(v => (typeof v === 'string' ? v : JSON.stringify(v))).filter(Boolean);
    });
    o.m = x.nome;
    o.letti = L.length;
    o.giu = x.giu;
    o.chi = x.nome + (L.length ? ' · ' + (L.length === 1 ? 'ha letto una fonte' : `ha letto ${L.length} fonti`) : '');
    return o;
  }
  const limiti = (x, K) =>
    !x.giu || K.s
      ? ''
      : x.oggi
        ? `Per oggi ${x.giu} ha finito le richieste gratuite: ha risposto ${x.nome}, meno capace. Ripartono alle nove di domattina.`
        : `${x.giu} ha avuto troppe richieste in poco tempo: ha risposto ${x.nome}, meno capace. Fra un minuto puoi riprovare.`;
  async function ask(kind, input, opt) {
    if (!KEY) throw new Error('Serve la chiave Gemini: Sessioni → Registrazione.');
    opt = opt || {};
    const T = TASKS[kind](input),
      K = COSA[kind] || {},
      passo = opt.passo || (() => {});
    let L = [];
    if (T.n || T.fonti) {
      passo('Lo Scriba cerca nelle fonti…');
      L = (await FO.raccogli(T.q, {n: T.n || 10, per: K.per || 'riassumere a che punto è la campagna', bib})).L;
      passo(
        L.length ? 'Ha trovato ' + (L.length === 1 ? 'una fonte' : `${L.length} fonti`) + ': adesso scrive…' : 'Lo Scriba sta scrivendo…'
      );
    }
    const contents = [
        {
          role: 'user',
          parts: (T.img || [])
            .map(x => ({inlineData: {mimeType: x.m, data: x.d}}))
            .concat({text: (T.n || T.fonti ? `FONTI:\n\n${fmt(L) || '(nessuna)'}\n\n=====\n\n` : '') + T.t})
        }
      ],
      sys = sistema(),
      x = await chiama(contents, {modelli: K.s ? SVELTI : BUONI, th: K.th, ms: K.th === 'high' ? 200000 : 120000, sys});
    const o = vesti(x, L);
    o.avviso = limiti(x, K);
    // il filo del discorso, per continuare: resta nella pagina, non si salva da nessuna parte
    Object.defineProperty(o, '__filo', {value: {kind, sys, L, q: T.q, n: T.n, c: contents.concat({role: 'model', parts: [{text: x.t}]})}});
    return o;
  }
  // «più cupo», «cambia il finale», «e chi lo sostituisce?»: la stessa conversazione va avanti, con le fonti che servono in più
  async function segui(r, dice, opt) {
    const f = r && r.__filo;
    if (!f) throw new Error('Ricomincia da capo: questa risposta è di prima.');
    if (!KEY) throw new Error('Serve la chiave Gemini: Sessioni → Registrazione.');
    const passo = (opt && opt.passo) || (() => {}),
      K = COSA[f.kind] || {};
    let P = [];
    if (f.n) {
      passo('Lo Scriba cerca nelle fonti…');
      P = (
        await FO.raccogli(`${dice} ${String(f.q || '').slice(0, 300)}`, {
          n: 4,
          max: 24000,
          per: `continuare una conversazione: ${K.per || ''}`,
          bib,
          no: f.L.map(s => s.id)
        })
      ).L;
    }
    passo('Lo Scriba sta scrivendo…');
    let c = f.c.concat({
      role: 'user',
      parts: [
        {
          text:
            (P.length ? `ALTRE FONTI:\n\n${fmt(P)}\n\n=====\n\n` : '') +
            `Il master risponde: «${dice}».\nSe chiede di cambiare qualcosa, rifai la risposta intera tenendo tutto quello che non ha criticato. Se è una domanda nuova, rispondi a quella. Usa la stessa forma JSON di prima, con "fonti" e "inventato" aggiornati.`
        }
      ]
    });
    if (c.length > 9) c = c.slice(0, 2).concat(c.slice(-7));
    const x = await chiama(c, {modelli: K.s ? SVELTI : BUONI, th: K.th, ms: K.th === 'high' ? 200000 : 120000, sys: f.sys}),
      L = f.L.concat(P),
      o = vesti(x, L);
    o.avviso = limiti(x, K);
    Object.defineProperty(o, '__filo', {value: Object.assign({}, f, {L, c: c.concat({role: 'model', parts: [{text: x.t}]})})});
    return o;
  }

  const css = document.createElement('style');
  css.textContent = /* css */ `
.scrb {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 8px 0;
}
.scrb .scrr {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.scrb .scrr input {
  flex: 1;
  min-width: 180px;
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 8px 10px;
}
.scrb .scrgo {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}
.scrb .scrgo svg {
  width: 16px;
  height: 16px;
}
.scrb .scrn {
  font-size: 13px;
  color: var(--muted);
}
.scrb .scrn.bad {
  color: var(--danger);
}
.scrb .scro {
  border: 1px solid rgba(201, 162, 240, 0.45);
  background: rgba(201, 162, 240, 0.06);
  border-radius: 11px;
  padding: 12px 14px;
}
.scrb .scro .tx {
  font-size: 16px;
  line-height: 1.6;
}
.scrb .scro .tx p {
  margin: 0 0 10px;
}
.scrb .scro .tx ul,
.scrb .scro .tx ol {
  margin: 0 0 10px;
  padding-left: 20px;
}
.scrb .scro .inv,
.scrb .scro .dq {
  margin-top: 8px;
  font-size: 13.5px;
  padding: 7px 10px;
  border-radius: 8px;
}
.scrb .scro .inv {
  background: rgba(240, 176, 107, 0.1);
  color: #f0c690;
}
.scrb .scro .dq {
  background: rgba(224, 118, 107, 0.1);
  color: #f0a99f;
}
.scrb .scro .inv b,
.scrb .scro .dq b {
  display: block;
  margin-bottom: 3px;
}
.scrb .scro .inv ul,
.scrb .scro .dq ul {
  margin: 0;
  padding-left: 18px;
}
.scrb .scro .src {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-top: 8px;
  font-size: 12.5px;
  color: var(--muted);
  align-items: center;
}
.scrb .scro .src a {
  color: var(--muted);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 12px;
  padding: 2px 8px;
  text-decoration: none;
}
.scrb .scro .src a:hover {
  color: var(--ink);
}
.scrb .scro .act {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 10px;
}
.scrb .scro .act .bt {
  font-size: 14px;
  padding: 7px 12px;
}
.scrb .scro ol.bat {
  margin: 0;
  padding-left: 20px;
}
.scrb .scro ol.bat li {
  margin-bottom: 7px;
}
.scrb.busy .scrgo,
.scrb.busy .scro .bt {
  opacity: 0.6;
  pointer-events: none;
}
.scseg {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}
.scseg input {
  flex: 1;
  min-width: 0;
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.16);
  border-radius: 8px;
  padding: 9px 11px;
}
.scseg input:focus {
  outline: none;
  border-color: #c9a2f0;
}
.scm {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 14px;
  margin-top: 9px;
  font-size: 13.5px;
  color: var(--muted);
}
.scm .sca {
  flex-basis: 100%;
  color: #f0c690;
}
.scv {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--ink);
}
.scv button {
  font: 700 18px/1 inherit;
  color: var(--ink);
  background: none;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.18);
  border-radius: 7px;
  width: 32px;
  height: 30px;
  cursor: pointer;
}
.scv button:disabled {
  opacity: 0.35;
  cursor: default;
}
.scrb .scim {
  display: block;
  max-width: min(100%, 420px);
  border-radius: 9px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
}
.scrb .scped {
  margin-top: 8px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.scrb .scpt {
  width: 100%;
  min-height: 90px;
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 8px 10px;
}
@keyframes scrp {
  0%,
  100% {
    opacity: 0.4;
  }
  50% {
    opacity: 1;
  }
}
.scrb .scrn.wait {
  animation: scrp 1.4s ease-in-out infinite;
}
`;
  document.head.appendChild(css);
  const PEN =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20c4-1 7-4 10-9l3-6-6 3c-5 3-8 6-9 10z"/><path d="M4 20l7-7"/></svg>';
  function paintIdle(b) {
    const o = b.__o;
    if (!o || b.__busy) return;
    const n = b.querySelector('.scrn');
    if (n && !b.__res) {
      n.className = 'scrn';
      n.textContent = KEY
        ? ''
        : getKey()
          ? 'Per lo Scriba serve la chiave Gemini: Sessioni → Registrazione.'
          : 'Lo Scriba lavora con la parola del master.';
    }
  }
  // un riquadro dello Scriba: un pulsante (e, se serve, una riga per le indicazioni), poi il risultato con le azioni
  function box(el, o) {
    if (!el) return;
    el.classList.add('scrb');
    el.__o = o;
    el.__res = null;
    el.innerHTML =
      '<div class="scrr">' +
      (o.field
        ? `<input class="scri" name="scr-${o.kind}" autocomplete="off" placeholder="${esc(o.field)}" aria-label="${esc(o.field)}">`
        : '') +
      `<button type="button" class="bt scrgo">${PEN}${esc(o.label || 'Chiedi allo Scriba')}</button></div><span class="scrn"></span><div class="scrout"></div>`;
    paintIdle(el);
    const lavora = async f => {
      const n = el.querySelector('.scrn');
      if (el.__busy) return;
      el.__busy = true;
      el.classList.add('busy');
      n.className = 'scrn wait';
      n.textContent = 'Lo Scriba sta scrivendo…';
      try {
        const r = await f(t => {
          n.textContent = t;
        });
        el.__v = (el.__v || []).slice(0, (el.__vi == null ? -1 : el.__vi) + 1).concat(r);
        el.__vi = el.__v.length - 1;
        n.className = 'scrn';
        n.textContent = '';
        show(el, r);
      } catch (e) {
        n.className = 'scrn bad';
        n.textContent = e.message;
      }
      el.__busy = false;
      el.classList.remove('busy');
    };
    el.__segui = t => lavora(p => segui(el.__res, t, {passo: p}));
    const go = async () => {
      if (el.__busy) return;
      const f = el.querySelector('.scri'),
        out = el.querySelector('.scrout');
      let inp;
      try {
        inp = o.input(f ? f.value.trim() : '');
      } catch (e) {
        inp = null;
      }
      if (!inp) return;
      out.innerHTML = '';
      el.__v = [];
      el.__vi = null;
      await lavora(p => ask(o.kind, inp, {passo: p}));
    };
    el.querySelector('.scrgo').addEventListener('click', go);
    const f = el.querySelector('.scri');
    if (f)
      f.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          go();
        }
      });
    el.__go = go;
  }
  function show(el, r) {
    const o = el.__o,
      out = el.querySelector('.scrout'),
      V = el.__v || [r],
      vi = el.__vi || 0;
    el.__res = r;
    let body = o.render ? o.render(r) : '';
    if (!body) {
      if (r.battute)
        body =
          '<ol class="bat">' +
          r.battute.map(b => `<li>${esc(b)}</li>`).join('') +
          '</ol>' +
          (r.tono ? `<p class="scrn">${esc(r.tono)}</p>` : '');
      else if (r.nomi)
        body = '<ul>' + r.nomi.map(x => `<li><b>${esc(x.nome)}</b>` + (x.nota ? ` — ${esc(x.nota)}` : '') + '</li>').join('') + '</ul>';
      else body = md(r.testo || '');
    }
    out.innerHTML =
      `<div class="scro"><div class="tx">${body}</div>` +
      (r.dal_quaderno.length
        ? '<div class="dq"><b>Viene dal tuo quaderno: controlla che non sia un segreto</b><ul>' +
          r.dal_quaderno.map(x => `<li>${esc(x)}</li>`).join('') +
          '</ul></div>'
        : '') +
      (r.inventato.length
        ? '<div class="inv"><b>Inventato dallo Scriba</b><ul>' + r.inventato.map(x => `<li>${esc(x)}</li>`).join('') + '</ul></div>'
        : '') +
      (r.fonti.length
        ? '<div class="src">Fonti:' +
          r.fonti.map(s => `<a href="#biblioteca/${encodeURIComponent(s.id)}" target="_blank" rel="noopener">${esc(s.t)}</a>`).join('') +
          '</div>'
        : '') +
      (r.__filo
        ? '<div class="scseg"><input class="scs" autocomplete="off" aria-label="Continua con lo Scriba" placeholder="' +
          (o.kind === 'domanda' ? 'Chiedi ancora, o correggilo' : 'Che cosa cambio? Più cupo, più breve, un altro finale…') +
          '"><button type="button" class="bt" data-sa="segui">' +
          (o.kind === 'domanda' ? 'Continua' : 'Cambia') +
          '</button></div>'
        : '') +
      '<div class="scm">' +
      (V.length > 1
        ? '<span class="scv"><button type="button" data-sa="prima" aria-label="Versione precedente"' +
          (vi ? '' : ' disabled') +
          `>‹</button>${vi + 1} di ${V.length}<button type="button" data-sa="dopo" aria-label="Versione successiva"` +
          (vi < V.length - 1 ? '' : ' disabled') +
          '>›</button></span>'
        : '') +
      `<span>${esc(r.chi || '')}</span>` +
      (r.avviso ? `<span class="sca">${esc(r.avviso)}</span>` : '') +
      '</div>' +
      '<div class="act">' +
      (o.actions || [])
        .map((a, i) => '<button type="button" class="bt' + (i ? '' : ' gold') + `" data-sa="${i}">${esc(a.t)}</button>`)
        .join('') +
      '<button type="button" class="bt" data-sa="copy">Copia</button><button type="button" class="bt ghost" data-sa="again">Riprova</button><button type="button" class="bt ghost" data-sa="drop">Scarta</button></div></div>';
    out.querySelectorAll('[data-sa]').forEach(b =>
      b.addEventListener('click', () => {
        const k = b.dataset.sa;
        if (k === 'again') {
          el.__go();
          return;
        }
        if (k === 'drop') {
          out.innerHTML = '';
          el.__res = null;
          return;
        }
        if (k === 'segui') {
          const i = out.querySelector('.scs'),
            t = i.value.trim();
          if (!t) i.focus();
          else el.__segui(t);
          return;
        }
        if (k === 'prima' || k === 'dopo') {
          const i = vi + (k === 'dopo' ? 1 : -1);
          if (V[i]) {
            el.__vi = i;
            show(el, V[i]);
          }
          return;
        }
        if (k === 'copy') {
          const t = r.battute
            ? r.battute.join('\n')
            : r.nomi
              ? r.nomi.map(x => x.nome + (x.nota ? ` — ${x.nota}` : '')).join('\n')
              : r.testo || '';
          try {
            navigator.clipboard.writeText(t);
            b.textContent = 'Copiato';
          } catch (e) {}
          return;
        }
        const a = (o.actions || [])[+k];
        if (a) {
          a.fn(r);
          if (a.close !== false) out.innerHTML = '';
        }
      })
    );
    const si = out.querySelector('.scs');
    if (si)
      si.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          if (si.value.trim()) el.__segui(si.value.trim());
        }
      });
  }
  // le immagini: lo Scriba scrive la descrizione in inglese, il ponte su Cloudflare la dipinge
  const small = (src, max) =>
    new Promise(ok => {
      const im = new Image();
      im.onload = () => {
        const s = Math.min(1, max / Math.max(im.width, im.height)),
          c = document.createElement('canvas');
        c.width = Math.round(im.width * s);
        c.height = Math.round(im.height * s);
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL('image/jpeg', 0.82));
      };
      im.onerror = () => ok(src);
      im.src = src;
    });
  async function paint(prompt) {
    if (!PONTE) throw new Error('Manca il ponte per le immagini: Biblioteca → Le fonti.');
    let r;
    try {
      r = await fetch(`${PONTE.replace(/\/$/, '')}/immagine`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json', 'X-Tavolo': table},
        body: JSON.stringify({prompt: STILE + prompt, seed: Math.floor(Math.random() * 1e9)})
      });
    } catch (e) {
      throw new Error('Il ponte non risponde: controlla l’indirizzo o la rete.');
    }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.img) throw new Error(j.errore || `Il ponte ha risposto ${r.status}.`);
    return small(j.img, 900);
  }
  function imgBox(el, o) {
    if (!el) return;
    el.classList.add('scrb');
    el.__o = o;
    el.innerHTML = `<div class="scrr"><input class="scri" name="scr-img-${o.tipo || ''}" autocomplete="off" placeholder="${esc(o.field || 'Indicazioni (facoltative)')}" aria-label="Indicazioni per l’immagine"><button type="button" class="bt scrgo">${PEN}${esc(o.label || 'Crea un’immagine')}</button></div><span class="scrn"></span><div class="scrout"></div>`;
    paintIdle(el);
    const n = el.querySelector('.scrn');
    const run = async prompt => {
      if (el.__busy) return;
      el.__busy = true;
      el.classList.add('busy');
      n.className = 'scrn wait';
      try {
        let meta = el.__meta;
        if (!prompt) {
          const inp = o.input(el.querySelector('.scri').value.trim());
          if (!inp) {
            el.__busy = false;
            el.classList.remove('busy');
            n.textContent = '';
            return;
          }
          n.textContent = 'Lo Scriba descrive l’immagine…';
          meta = await ask('immagine', Object.assign({tipo: o.tipo || 'scena'}, inp));
          prompt = meta.prompt;
        }
        n.textContent = 'Il ponte dipinge…';
        const img = await paint(prompt);
        el.__meta = Object.assign({}, meta || {}, {prompt});
        el.__img = img;
        n.className = 'scrn';
        n.textContent = '';
        showImg(el);
      } catch (e) {
        n.className = 'scrn bad';
        n.textContent = e.message;
      }
      el.__busy = false;
      el.classList.remove('busy');
    };
    el.__run = run;
    el.querySelector('.scrgo').addEventListener('click', () => run(''));
    el.querySelector('.scri').addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        e.preventDefault();
        run('');
      }
    });
  }
  function showImg(el) {
    const o = el.__o,
      m = el.__meta || {},
      out = el.querySelector('.scrout');
    out.innerHTML =
      `<div class="scro"><img class="scim" alt="${esc(m.didascalia || '')}" src="${el.__img}">` +
      (m.didascalia ? `<p class="scrn">${esc(m.didascalia)}</p>` : '') +
      ((m.inventato || []).length
        ? '<div class="inv"><b>Inventato dallo Scriba</b><ul>' + m.inventato.map(x => `<li>${esc(x)}</li>`).join('') + '</ul></div>'
        : '') +
      '<div class="act">' +
      (o.actions || [])
        .map((a, i) => '<button type="button" class="bt' + (i ? '' : ' gold') + `" data-sa="${i}">${esc(a.t)}</button>`)
        .join('') +
      `<button type="button" class="bt" data-sa="again">Rifai</button><button type="button" class="bt ghost" data-sa="edit">Ritocca la descrizione</button><button type="button" class="bt ghost" data-sa="drop">Scarta</button></div><div class="scped" hidden><textarea class="scpt" aria-label="Descrizione per il disegno, in inglese">${esc(m.prompt || '')}</textarea><button type="button" class="bt" data-sa="redo">Rifai con questa descrizione</button></div></div>`;
    out.querySelectorAll('[data-sa]').forEach(b =>
      b.addEventListener('click', () => {
        const k = b.dataset.sa;
        if (k === 'again') {
          el.__run(m.prompt);
          return;
        }
        if (k === 'drop') {
          out.innerHTML = '';
          return;
        }
        if (k === 'edit') {
          out.querySelector('.scped').hidden = false;
          out.querySelector('.scpt').focus();
          return;
        }
        if (k === 'redo') {
          el.__run(out.querySelector('.scpt').value.trim());
          return;
        }
        const a = (o.actions || [])[+k];
        if (a) {
          a.fn(el.__img, m);
          b.textContent = 'Fatto';
          b.disabled = true;
        }
      })
    );
  }
  window.__scriba = {ask, segui, memoria: ME, prova, box, imgBox, paint, ready: () => !!KEY, ponte: () => PONTE};
}
