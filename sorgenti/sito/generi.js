// i materiali del generatore: persone, cianfrusaglie, effetti del Kaos, bottino e scontri casuali.
// Popoli, tratti, monete, pozioni e luoghi vengono dal manuale di Eco; il resto è inventato qui, nello stesso tono, e il master lo cambia come vuole.
// {o|a}: prima il maschile, poi il femminile.
const R = s =>
    s
      .trim()
      .split('\n')
      .map(x => x.trim())
      .filter(Boolean),
  W = s => s.trim().split(/\s*,\s*/);
// ------------------------------------------------------------------ le persone
export const POPOLI = {
  luminaris: {
    n: 'Luminaris',
    m: W(
      'Astore, Aurelio, Casto, Corvino, Edmondo, Elio, Fausto, Gapio, Ilario, Leandro, Luciano, Manlio, Marziale, Olindo, Ottavio, Publio, Rufo, Settimio, Silvano, Teofilo, Ulderico, Vero, Zeno, Adriel'
    ),
    f: W(
      'Aurelia, Camilla, Clelia, Diamante, Domizia, Elara, Flaminia, Ginevra, Ilaria, Livia, Lucilla, Marila, Mercuria, Nives, Olimpia, Priscilla, Selina, Serena, Tullia, Vesta, Viola, Zelia, Fosca, Alba'
    ),
    c: W(
      'Arvis, Cantalupo, Castris, Colonnis, Dorsalis, Faventis, Ferrantis, Galensis, Lanternaio, Laudensis, Lucernari, Marensis, Molinaris, Navalis, Olivaris, Pontanis, Quercis, Salvensis, Serravalle, Silvensis, Torrensis, Valdoris, Vesperis, Vitalis'
    ),
    asp: R(`occhi viola chiaro, quasi grigi
occhi color ametista
occhi di un viola così scuro da sembrare neri
occhi violacei, l’unica cosa che si ricorda di {lui|lei}`),
    cap: R(`capelli castani ben pettinati
capelli neri raccolti
capelli grigi tagliati corti
capelli ramati e un po’ spettinati
capelli radi, coperti da un berretto`)
  },
  aurithia: {
    n: 'Aurithia',
    m: W(
      'Alexios, Damon, Evander, Farid, Iason, Idris, Kimon, Kyros, Leandros, Lykos, Myron, Nadir, Nikias, Orestes, Pavlos, Samir, Sostrato, Stavros, Theron, Timon, Xanthos, Zenon, Zoran, Azar'
    ),
    f: W(
      'Althea, Danae, Eudora, Iole, Ismene, Kalliope, Kassandra, Leda, Melina, Myrto, Nadira, Nysa, Phaedra, Rhea, Samira, Thais, Xenia, Yasmin, Zahra, Zoe, Kleio, Dione, Ariadne, Roxane'
    ),
    c: W(
      'Achillas, Amaris, Corallis, Damaskos, Elytis, Kandaris, Karras, Kouris, Laskaris, Marinos, Melas, Nerantzis, Pallas, Petrakis, Salinas, Sarantis, Spezis, Stavrou, Talassis, Vasilis, Xenakis, Zafiris, Zerbas, Halikos'
    ),
    asp: R(`pelle d’ebano e venature dorate nell’iride
pelle scura e palpebre semichiuse, come se avesse sempre il sole in faccia
pelle d’ebano e un filo d’oro negli occhi castani`),
    cap: R(`treccine fino alla schiena, con piccole perline di corallo
capelli raccolti in grossi rasta sotto un fazzoletto
testa rasata e lucida d’olio
treccine corte, legate con filo di rame`)
  },
  dracania: {
    n: 'Dracania',
    m: W(
      'Albrecht, Anselm, Bruno, Detlef, Dietrich, Eckart, Egon, Falk, Gerhard, Gunther, Hagen, Hartmut, Helmut, Konrad, Lothar, Ludger, Manfred, Otto, Reinhard, Rolf, Siegfried, Ulrich, Volker, Wolfram'
    ),
    f: W(
      'Adelheid, Astrid, Brunhild, Dagmar, Edda, Frieda, Gerda, Gisela, Gudrun, Hedwig, Helga, Hilde, Ingrid, Irmgard, Karin, Kunigunde, Liesel, Mathilde, Ottilie, Roswitha, Sigrid, Thea, Ursula, Walburga'
    ),
    c: W(
      'Bergmann, Brandt, Eberhart, Eisenhardt, Erzberg, Falkner, Frostholm, Grauwacke, Grubenwald, Hammerl, Hochfeld, Kaltenbach, Kohlbrenner, Nebeltal, Rabenau, Schmied, Silberstein, Steinmetz, Tannhauser, von Lanzen, von Rabenfels, Weissbart, Winterfeld, Zimmer'
    ),
    asp: R(`una statura che costringe tutti ad alzare la testa
spalle larghe e mani da cava
occhi chiari come ghiaccio`),
    cap: R(`capelli biondo platino in una treccia sola
{barba|chioma} quasi bianca, anche se non è {vecchio|vecchia}
capelli biondi lunghi e incolti
{barba intrecciata con anelli di ferro|trecce fermate con anelli di ferro}`)
  },
  solandria: {
    n: 'Solandria',
    m: W(
      'Adrien, Alain, Armand, Aubin, Bastien, Blaise, Cedric, Clément, Édouard, Étienne, Florent, Gaspard, Geoffroy, Gilles, Hubert, Jules, Lucien, Marcel, Olivier, Philibert, Quentin, Raoul, Thibault, Yves'
    ),
    f: W(
      'Adèle, Agathe, Aurore, Béatrice, Camille, Clémence, Delphine, Éloïse, Estelle, Florette, Geneviève, Hélène, Isabeau, Jacqueline, Margaux, Mireille, Océane, Odette, Rosalie, Solène, Sylvie, Violette, Yvette, Corinne'
    ),
    c: W(
      'Beaumont, Chardon, Clairval, d’Albaval, de Montclair, de Rosefort, Delacour, Dubois, Fleury, Fontaine, Garance, Leclerc, Maraval, Marchand, Merlot, Montferrand, Rivière, Rousselle, Sauvigne, Tournesol, Valcourt, Vermeil, Vignerot, Lavande'
    ),
    asp: R(`lineamenti gentili e occhi azzurri venati di cobalto
fisico asciutto, viso liscio, mani curate
occhi azzurri e un’aria da chi sta per andarsene`),
    cap: R(`capelli biondo miele legati con un nastro
capelli castani e lucidi, profumati di lavanda
capelli mossi portati sciolti sulle spalle
riccioli chiari sistemati con cura`)
  },
  veltania: {
    n: 'Veltania',
    m: W(
      'Aulo, Caio, Decimo, Gneo, Lelio, Lucio, Manio, Marco, Numerio, Publio, Quinto, Servio, Sesto, Settimio, Spurio, Tiberio, Tito, Valiano, Varo, Vibio, Appio, Tullio, Cassio, Druso'
    ),
    f: W(
      'Aemilia, Albia, Antonia, Aquilia, Cassia, Claudia, Cornelia, Domitia, Fabia, Flavia, Fulvia, Giunia, Livilla, Lucrezia, Marcia, Minervina, Ottavia, Petronia, Rufina, Sabina, Servilia, Tullia, Vibia, Vipsania'
    ),
    c: W(
      'Agricola, Aquilino, Barbato, Bruto, Calvo, Cestio, Cocceio, Crasso, Falerno, Frontone, Galba, Labieno, Lupo, Marcello, Massimo, Nerva, Novello, Pansa, Regolo, Rullo, Scauro, Severo, Silano, Torquato'
    ),
    asp: R(`pelle pallida e occhi castani con una sfumatura rossa
cicatrici sulle braccia, lasciate bene in vista
fisico asciutto e allenato, anche se ormai fa altro`),
    cap: R(`riccioli scuri tagliati corti
testa rasata
capelli castani, cortissimi ai lati
riccioli biondo scuro tenuti indietro da una fascia di cuoio`)
  }
};
// le razze del manuale: prima quelle descritte in «Le altre razze dell'Impero», poi quelle nominate parlando dei singoli Regni.
// I nomi e i cognomi restano quelli della terra dove uno è cresciuto. Quanto è facile incontrarle (w) segue il manuale: elfi banditi da Veltania, tiefling assenti al nord, le razze del sud che non reggono il freddo…
// k chiave · g gruppo nel menu · n nome m|f · w quanto capita in [Luminaris, Aurithia, Dracania, Solandria, Veltania] · eta quante volte la vita di un umano · car ritocchi alle caratteristiche [For,Des,Cos,Int,Sag,Car]
// um:1 può avere anche gli occhi o i segni della gente del posto · sb:1 niente barba
// x aspetto (dopo la @ solo se cresciuto lì) · cap capelli e barba propri · pe:1 niente capelli né barba: piume, squame o pelo · tr che cosa sa fare · ca CA naturale, 'd'/'c' più Destrezza/Costituzione · vo modi propri
const Z = (k, g, n, w, eta, car, x, o) => Object.assign({k, g, n, w, eta, car, x: R(x)}, o);
export const SPECIE = [
  Z('umano', 0, 'umano|umana', [76, 45, 52, 55, 76], 1, [], ''),
  Z(
    'nano-montagna',
    0,
    'nano della montagna|nana della montagna',
    [2, 0.5, 17, 0.5, 2],
    2.6,
    [2, 0, 2],
    `{alto per un nano, e largo|alta per una nana, e larga} come una porta
carnagione chiara e spalle da cava
mani enormi, callose, sorprendentemente precise`,
    {
      cap: R(`{barba nera divisa in due trecce|trecce nere lunghe fino alla cintura}
{barba e capelli scuri|capelli scuri e folti}, con dentro polvere di miniera
{barba scura fermata da anelli di ferro|capelli scuri fermati da anelli di ferro}`),
      tr: 'vede al buio e resiste al veleno'
    }
  ),
  Z(
    'nano-collina',
    0,
    'nano della collina|nana della collina',
    [4, 1.5, 3, 3, 7],
    2.6,
    [0, 0, 2, 0, 1],
    `{basso e tozzo|bassa e tozza}, con una stretta che fa male
{basso e largo|bassa e larga} come una botte
guance piene e mani da distillatore|guance piene e mani da distillatrice`,
    {
      cap: R(`{barba bionda|treccia bionda} curata meglio dei vestiti
{barba castana|capelli castani}, con un nastro in fondo
{barba rada, come tanti nani del posto|capelli fini e braccia lisce, come tanti nani del posto} @solandria`),
      tr: 'vede al buio, resiste al veleno e regge più colpi (1 PF in più per livello)'
    }
  ),
  Z(
    'nano-sottosuolo',
    0,
    'nano del sottosuolo|nana del sottosuolo',
    [0.5, 0, 6, 0, 1],
    2.6,
    [1, 0, 2],
    `pelle scura come la pietra bagnata
occhi pallidi che si stringono appena c’è sole
pelle scura, solcata di polvere chiara`,
    {
      cap: R(`barba bianchissima, tagliata corta|capelli bianchissimi, tagliati corti
peluria chiara sulle braccia e {sul mento|sulla nuca}`),
      tr: 'vede al buio fino a 36 metri, resiste al veleno, soffre la luce del sole'
    }
  ),
  Z(
    'mezzuomo',
    0,
    'mezzuomo|halfling',
    [6, 4, 0.3, 10, 3],
    1.4,
    [0, 2],
    `{alto|alta} poco più di un tavolo, e lo sa
piedi scalzi anche d’inverno
guance rosse e tasche piene di roba da mangiare
un passo così leggero che bisogna abbassare gli occhi per accorgersene`,
    {um: 1, tr: 'ritira gli 1 sul d20 e non si spaventa facilmente'}
  ),
  Z(
    'elfo',
    0,
    'elfo|elfa',
    [3, 3, 1, 13, 0],
    7,
    [0, 2],
    `orecchie a punta coperte da un cappuccio, per abitudine
viso senza età e modi di un altro secolo
un ricamo a foglie sul bordo della manica, fatto a mano
al collo una tavoletta di legno con una riga del Vor-Kelma`,
    {um: 1, sb: 1, tr: 'vede al buio, non si addormenta per magia, vantaggio contro lo charme'}
  ),
  Z(
    'elfo-ghiacci',
    0,
    'elfo dei ghiacci|elfa dei ghiacci',
    [0.3, 0, 6, 0, 0],
    7,
    [0, 2],
    `pelle chiara come la brina e orecchie a punta segnate dal gelo
orecchie a punta e ciglia quasi bianche
viso senza età, e il fiato che non fa mai nuvola`,
    {
      cap: R(`capelli color neve, legati stretti
capelli grigio chiaro, con piccoli ossi intrecciati`),
      tr: 'vede al buio, non si addormenta per magia, vantaggio contro lo charme'
    }
  ),
  Z(
    'mezzelfo',
    0,
    'mezzelfo|mezzelfa',
    [2, 1.5, 0.5, 3, 0.3],
    1.8,
    [0, 0, 0, 0, 0, 2],
    `orecchie appena a punta, che copre con i capelli
lineamenti che i suoi vicini chiamano «forestieri»
un viso più giovane delle mani`,
    {um: 1, tr: 'vede al buio, non si addormenta per magia, vantaggio contro lo charme'}
  ),
  Z(
    'quarterone',
    0,
    'quarterone|quarterona',
    [2, 1.5, 0.5, 4, 0.5],
    1.3,
    [0, 0, 0, 0, 0, 1],
    `orecchie da {umano|umana}, zigomi da {elfo|elfa}
{umano|umana} a prima vista: sono gli occhi, troppo fermi, a tradire {un nonno elfo|una nonna elfa}
orecchie con una punta minuscola, che si nota solo sapendolo`,
    {um: 1}
  ),
  Z(
    'tiefling',
    0,
    'tiefling|tiefling',
    [1.5, 3, 0, 4, 0],
    1.1,
    [0, 0, 0, 1, 0, 2],
    `corna limate quasi alla radice
corna sottili piegate all’indietro, con un anello d’ottone
una coda che tiene arrotolata alla vita, sotto la giacca
corna ornate di catenelle d’argento, alla moda dei nobili @solandria
corna lucidate a cera, con una pietra incastonata in punta @solandria`,
    {tr: 'vede al buio e resiste al fuoco'}
  ),
  Z(
    'gnomo',
    0,
    'gnomo|gnoma',
    [2, 2, 0.5, 1, 4],
    3.2,
    [0, 0, 0, 2],
    `occhiali fatti in casa, con tre lenti di ricambio
le dita macchiate d’olio e di grafite
{piccolo e asciutto|piccola e asciutta}, con le tasche che tintinnano`,
    {um: 1, tr: 'vede al buio e ha vantaggio quando la magia attacca la sua mente'}
  ),
  Z(
    'mezzorco',
    0,
    'mezzorco|mezzorca',
    [1, 9, 0, 0.2, 0],
    0.85,
    [2, 0, 1],
    `pelle verdastra e un canino scheggiato
braccia come remi e una voce sorprendentemente bassa
zanne corte, una coperta da una capsula d’oro
pelle scura, non verde: l’orco si vede solo nella mandibola`,
    {tr: 'vede al buio; la prima volta che cadrebbe a 0 PF resta a 1'}
  ),
  Z(
    'orco',
    0,
    'orco|orchessa',
    [0.4, 7, 0, 0, 0],
    0.75,
    [2, 0, 1],
    `pelle verde scuro e zanne che spingono sul labbro
{alto|alta} una testa più di chiunque altro nella stanza
tatuaggi di onde e di stelle, da navigatori delle isole
una collana di denti di squalo, consumati dal sale`,
    {tr: 'vede al buio e, quando carica un nemico, si avvicina con l’azione bonus'}
  ),
  Z(
    'arakocra',
    1,
    'arakocra|arakocra',
    [0.2, 2.5, 0, 0.2, 0],
    0.5,
    [0, 2, 0, 0, 1],
    `piume grigio sabbia e un becco scheggiato
ali chiuse sotto un mantello troppo corto
artigli che graffiano il pavimento quando si agita
penne dipinte d’azzurro, una per ogni viaggio`,
    {pe: 1, tr: 'vola, se non porta armature pesanti, e ha artigli da 1d4'}
  ),
  Z(
    'bugbear',
    1,
    'bugbear|bugbear',
    [0.2, 0.2, 3, 0, 0],
    0.85,
    [2, 1],
    `pelo ruvido color castagna e orecchie che si girano da sole
braccia lunghe fino al ginocchio
{alto più della porta, e sempre un po’ chino|alta più della porta, e sempre un po’ china}
una fiasca di Kalirat legata al collo`,
    {pe: 1, tr: 'vede al buio, arriva 1,5 metri più lontano e colpisce più forte chi coglie di sorpresa'}
  ),
  Z(
    'coboldo',
    1,
    'coboldo|coboldo',
    [0.2, 0, 0.8, 0, 0],
    1.1,
    [-2, 2],
    `squame rosso mattone e un corno più corto dell’altro
muso lungo, sempre in movimento
una coda che batte per terra quando si concentra
occhi gialli e una sciarpa enorme`,
    {pe: 1, tr: 'vede al buio, ha vantaggio se un alleato è vicino al bersaglio, soffre la luce del sole'}
  ),
  Z(
    'draconide',
    1,
    'draconide|draconide',
    [1.5, 1, 5, 5, 3],
    0.8,
    [2, 0, 0, 0, 0, 1],
    `squame color rame, più chiare sulla gola
squame blu notte, opache sulle nocche
una cresta spezzata sopra l’occhio destro
squame bianche e un fiato che sa di neve
squame verdi lucidate con l’olio
un muso lungo, attraversato da un taglio vecchio
artigli limati corti, da chi lavora con le mani
denti come chiodi, e un modo educatissimo di tenerli coperti`,
    {pe: 1, tr: 'soffia fuoco, gelo o altro (2d6, TS CD {cd}, metà se riesce) e resiste a quello stesso danno'}
  ),
  Z(
    'firbolg',
    1,
    'firbolg|firbolg',
    [0.5, 0.5, 0.8, 0.3, 0.8],
    4,
    [1, 0, 0, 0, 2],
    `pelle azzurra e naso largo
due metri e mezzo di pazienza
orecchie cadenti e muschio tra le pieghe del mantello
mani grandi come piatti, e un modo di muoverle piano`,
    {
      cap: R(`{barba|chioma} rossiccia piena di semi
capelli lunghi intrecciati con erba secca`),
      tr: 'una volta per riposo sparisce fino al turno dopo; si fa capire dalle bestie'
    }
  ),
  Z(
    'goblin',
    1,
    'goblin|goblin',
    [0.3, 4, 0.8, 0.2, 0],
    0.7,
    [0, 2, 1],
    `pelle gialla come lo zafferano, orecchie bucate da tre anelli @aurithia solandria luminaris
pelle grigio verde e un berretto di pelo @dracania
{basso|bassa}, {nervoso|nervosa}, con denti piccoli e fitti
orecchie enormi che si abbassano quando mente
dita lunghissime, sempre a sistemare qualcosa`,
    {pe: 1, tr: 'vede al buio e con l’azione bonus si nasconde o si disimpegna'}
  ),
  Z(
    'goliath',
    1,
    'goliath|goliath',
    [0.5, 0, 4, 0.2, 1.5],
    0.9,
    [2, 0, 1],
    `pelle grigia come la roccia, con macchie più scure
due metri e venti, e la testa china per le porte
linee chiare tatuate sul cranio e lungo le braccia
una mandibola che sembra scolpita`,
    {
      cap: R(`cranio rasato
{cranio rasato|una treccia nera sola, lunghissima}`),
      tr: 'porta il doppio del peso e una volta per riposo assorbe 1d12 + Costituzione danni'
    }
  ),
  Z(
    'hobgoblin',
    1,
    'hobgoblin|hobgoblin',
    [0.2, 3, 0, 0.1, 0],
    0.95,
    [0, 0, 2, 1],
    `pelle rosso scuro e schiena dritta da caserma
naso blu, segno di buona famiglia fra i suoi
pelle arancio e una cicatrice in fila con l’altra`,
    {
      cap: R(`capelli neri tirati in una coda
capelli cortissimi, da soldato`),
      tr: 'vede al buio; una volta per riposo, con gli alleati vicini, raddrizza un tiro fallito'
    }
  ),
  Z(
    'kenku',
    1,
    'kenku|kenku',
    [0.6, 3, 0, 0.5, 0],
    0.7,
    [0, 2, 0, 0, 1],
    `penne nere e lucide, becco sempre un po’ aperto
occhi neri che si fermano sulle cose che brillano
un cappuccio fatto su misura per il becco
dita nere e sottili, veloci`,
    {
      pe: 1,
      vo: R(`parla solo con voci e rumori rubati ad altri
risponde con la voce di chi ha appena parlato
quando non trova la parola giusta fa il verso di una porta che cigola
per dire di sì suona una campanella: con la gola`),
      tr: 'imita voci e suoni che ha sentito, e copia scritture altrui'
    }
  ),
  Z(
    'lexodonte',
    1,
    'lexodonte|lexodonte',
    [0.2, 0.8, 0, 0, 0],
    4,
    [0, 0, 2, 0, 1],
    `una proboscide che sistema il cappello mentre le mani lavorano
pelle grigia e grinzosa, zanne incise a spirale
una zanna sola, fasciata di rame
occhi piccoli e gentili in una testa enorme`,
    {pe: 1, ca: [12, 'c'], tr: 'ha la pelle spessa, usa la proboscide come una mano, vantaggio contro charme e paura'}
  ),
  Z(
    'lucertoloide',
    1,
    'lucertoloide|lucertoloide',
    [0.3, 3, 0, 0.2, 0],
    0.75,
    [0, 0, 2, 0, 1],
    `squame color sabbia e una membrana che gli attraversa gli occhi|squame color sabbia e una membrana che le attraversa gli occhi
una coda mozza a metà
squame verde oliva, asciutte e polverose
una lingua sottile che assaggia l’aria`,
    {pe: 1, ca: [13, 'd'], tr: 'ha squame come un’armatura, morde (1d6) e trattiene il fiato un quarto d’ora'}
  ),
  Z(
    'mannaro',
    1,
    'mannaro|mannara',
    [0.1, 0, 0.5, 0, 0.1],
    1,
    [1, 0, 1],
    `troppo pelo sui polsi, e le maniche sempre abbottonate
occhi che al buio riflettono la luce
unghie spesse, limate di fresco
annusa l’aria prima di entrare`,
    {
      cap: R(`capelli grigi da quando era {ragazzo|ragazza}
{barba che ricresce in un pomeriggio|capelli che ricrescono in una settimana}`),
      tr: 'si trasforma: per la forma di lupo usa il «Lupo mannaro» del bestiario'
    }
  ),
  Z(
    'mezzogigante',
    1,
    'mezzogigante|mezzogigante',
    [0.2, 0.5, 0.3, 0, 0],
    0.9,
    [2, 0, 1],
    `due metri e mezzo, e nessuna sedia adatta
una voce che fa tremare i bicchieri
mani che chiudono un barile
cammina di lato nei vicoli, per abitudine`,
    {tr: 'porta e solleva il doppio degli altri'}
  ),
  Z(
    'owlin',
    1,
    'owlin|owlin',
    [0.3, 0, 0.5, 0.3, 0],
    0.9,
    [0, 2, 0, 0, 1],
    `occhi gialli enormi e la testa che gira troppo
piume bianche macchiate di grigio
piume a ciuffo sopra gli occhi, come due sopracciglia
un mantello che sono le sue ali, ripiegate`,
    {pe: 1, tr: 'vola senza far rumore e vede al buio fino a 36 metri'}
  ),
  Z(
    'tabaxi',
    1,
    'tabaxi|tabaxi',
    [0.6, 6, 0, 0.5, 0],
    1,
    [0, 2, 0, 0, 0, 1],
    `pelo fulvo a macchie e una coda che non sta mai ferma
pelo grigio cenere e occhi verdi
un orecchio strappato, con un anello di corallo
baffi bianchi in un muso nero
si lecca il dorso della mano, poi si ricorda di avere compagnia`,
    {pe: 1, tr: 'vede al buio, si arrampica con gli artigli e per un turno raddoppia la velocità'}
  ),
  Z(
    'tortle',
    1,
    'tortle|tortle',
    [0.3, 3, 0, 0.2, 0],
    0.7,
    [2, 0, 0, 0, 1],
    `un guscio dipinto con la mappa di un viaggio
un guscio scheggiato, riparato con la resina
pelle rugosa e un becco che sembra sorridere
porta tutto quello che ha legato al guscio`,
    {pe: 1, ca: [17, ''], tr: 'CA 17 senza armatura, e si può chiudere nel guscio'}
  ),
  Z(
    'tritone',
    1,
    'tritone|tritone',
    [0.4, 3, 0, 0.3, 0],
    1.8,
    [1, 0, 1, 0, 0, 1],
    `pelle azzurra sempre un po’ umida
dita unite da una membrana sottile
branchie chiuse sul collo, che sembrano cicatrici`,
    {
      cap: R(`capelli verde alga, pesanti
capelli blu scuro raccolti in una rete da pesca`),
      tr: 'respira anche sott’acqua, nuota come cammina e resiste al freddo'
    }
  ),
  Z(
    'yuan-ti',
    1,
    'yuan-ti|yuan-ti',
    [0.3, 1, 0, 0.2, 0],
    1,
    [0, 0, 0, 1, 0, 2],
    `pupille verticali dietro lenti scure
squame sottili dietro le orecchie, coperte da un foulard
una lingua biforcuta, che cerca di non mostrare
non sbatte mai le palpebre`,
    {tr: 'vede al buio, è immune al veleno e ha vantaggio contro la magia'}
  )
];
// quello che il manuale dice di una razza in un Regno (o dovunque, con *): il master lo vede sotto la razza. Vale la prima riga che va bene
const CANTO = [
  ['elfo elfo-ghiacci', 'veltania', 'A Veltania gli elfi sono banditi.'],
  ['tiefling', 'veltania', 'A Veltania i tiefling sono odiati, e ci sono stati i roghi.'],
  ['tiefling', 'solandria', 'A Solandria quasi tutta la nobiltà è tiefling.'],
  ['tiefling', '*', 'I tiefling vengono dall’Isola Luna Nuova.'],
  ['orco mezzorco goblin hobgoblin', 'solandria', 'A Solandria orchi e goblin sono odiati dai tempi della guerra.'],
  ['arakocra kenku lucertoloide owlin tabaxi tortle', 'solandria', 'A Solandria li trattano poco meglio delle bestie.'],
  ['mezzuomo', 'dracania', 'A Dracania i mezzuomini non ci sono quasi.'],
  [
    'orco mezzorco arakocra kenku lucertoloide tabaxi tortle tritone yuan-ti hobgoblin',
    'dracania',
    'Le razze del sud non reggono il freddo di Dracania.'
  ],
  ['goliath firbolg nano-sottosuolo', 'veltania', 'A Veltania li accettano da una trentina d’anni, per i trattati.'],
  ['draconide', 'veltania', 'A Veltania i draconidi sono rispettati come discendenti dei draghi.'],
  ['gnomo', 'veltania', 'Molti gnomi di Veltania sono studiosi o inventori.'],
  ['mezzelfo', '*', 'La Libera Società Elfica non accetta i mezzelfi.'],
  ['elfo elfo-ghiacci', '*', 'Gli elfi seguono il Vor-Kelma e pregano Asilef.'],
  ['nano-montagna nano-collina nano-sottosuolo', '*', 'I nani venerano la Sacra Triade.'],
  ['goblin coboldo', 'dracania', 'A Dracania vivono in luoghi separati, o nei circoli druidici.'],
  ['orco mezzorco', 'aurithia', 'La lingua di Aurithia viene dall’orchesco.'],
  ['orco mezzorco', '*', 'Al nord li credono tutti guerrieri assetati di sangue.'],
  [
    'arakocra bugbear coboldo firbolg goblin goliath hobgoblin kenku lexodonte lucertoloide mannaro mezzogigante owlin tabaxi tortle tritone yuan-ti gnomo mezzuomo quarterone',
    'veltania',
    'A Veltania stranieri e non umani restano ai margini.'
  ]
].map(x => [x[0].split(' '), x[1], x[2]]);
export const canto = (k, pop) => (CANTO.find(x => x[0].includes(k) && (x[1] === pop || x[1] === '*')) || [])[2] || '';
export const SEGNI = R(`gli manca il lobo dell’orecchio sinistro|le manca il lobo dell’orecchio sinistro
due dita della mano destra non si piegano più
una bruciatura a forma di chiave sul polso
un occhio più chiaro dell’altro
denti perfetti, tranne uno d’ottone
lentiggini fin sulle palpebre
una cicatrice che gli divide il sopracciglio|una cicatrice che le divide il sopracciglio
le unghie nere di pece
zoppica quando il tempo cambia
un tatuaggio da marinaio che nasconde con la manica
le nocche spaccate di fresco
odora di pesce affumicato, e non lavora il pesce
odora sempre di incenso
un neo sotto l’occhio che la gente scambia per una lacrima
ha addosso tre cappotti, uno sopra l’altro
porta un anello da matrimonio appeso al collo
scarpe molto più belle del resto
una voglia rossa che gli sale dal colletto|una voglia rossa che le sale dal colletto
le mani tremano, tranne quando lavora
una benda sull’occhio, ma non sempre sullo stesso
i polsi segnati da vecchie catene
un colpo di tosse ogni volta che sta per mentire
macchie d’inchiostro sulle labbra
un braccio più forte dell’altro, da rematore|un braccio più forte dell’altro, da rematrice
la schiena curva di chi ha portato sacchi per vent’anni
una ciocca bianca comparsa in una notte sola
gli occhi rossi di chi non dorme
un dente di lupo cucito al bavero
due anelli per dito, tutti falsi
una pipa spenta sempre in bocca
i vestiti di qualcuno più grande
una spilla di gilda appuntata storta
le orecchie rosse, sempre
un grosso mazzo di chiavi alla cintura
una cicatrice da morso sull’avambraccio
la pelle screpolata dal vento del lago
una mano sempre in tasca
sopracciglia bruciate a metà
un guanto solo
si muove senza far rumore, e la gente trasale`);
export const VOCI = R(`parla piano, così gli altri devono avvicinarsi
finisce le frasi degli altri, di solito sbagliando
dà del voi a tutti, anche ai bambini
ride prima di dire la battuta
cita proverbi e li storpia
risponde a una domanda con un’altra
abbassa la voce ogni volta che nomina l’Impero
parla di sé come se fosse qualcun altro
conta sulle dita mentre ragiona
mangia mentre parla
non guarda mai negli occhi
guarda negli occhi troppo a lungo
ripete l’ultima parola di quello che gli dicono|ripete l’ultima parola di quello che le dicono
ha un accento che non è di qui, e nega
fischietta quando qualcuno tace
si scusa per qualsiasi cosa
parla velocissimo, poi si ferma di colpo
tocca il braccio di chi ha davanti
usa parole difficili e non sempre quelle giuste
bestemmia sottovoce e poi si segna
fa pause lunghe, come se traducesse
grida, perché ci sente poco
chiama tutti «amico mio», anche quando minaccia
borbotta con il suo cane, che a volte non c’è`);
export const CARATTERI = R(`gentile con tutti, tranne che con chi gli somiglia|gentile con tutti, tranne che con chi le somiglia
{orgoglioso|orgogliosa} fino a rimetterci
{generoso|generosa} con i soldi degli altri
{sospettoso|sospettosa} di chi paga subito
incapace di tenere un segreto, e lo sa
{paziente|paziente} come un pescatore
{convinto|convinta} che il peggio debba ancora arrivare
{allegro|allegra}, con uno sforzo che si vede
{pigro|pigra}, ma se comincia finisce
{devoto|devota}, e un po’ offes{o|a} con il Padre
{ambizioso|ambiziosa} senza sapere bene di che cosa
{leale|leale} con chi l’ha {aiutato|aiutata} una volta
{permaloso|permalosa}, poi se ne pente
{curioso|curiosa} di tutto quello che non lo riguarda|{curioso|curiosa} di tutto quello che non la riguarda
{pratico|pratica}: le lacrime dopo il lavoro
{vanitoso|vanitosa} e simpatic{o|a}
{timoroso|timorosa} delle guardie, senza motivo apparente
{testardo|testarda} anche quando ha capito di avere torto
{onesto|onesta}, e la gente se ne approfitta
{superstizioso|superstiziosa}: niente fischi dopo il tramonto
{geloso|gelosa} dei suoi attrezzi
{cortese|cortese} come chi vuole vendere qualcosa
{stanco|stanca} di essere {compatito|compatita}
{coraggioso|coraggiosa} solo se qualcuno guarda
{nostalgico|nostalgica} di un posto dove stava male
{calmo|calma} in un modo che innervosisce`);
export const VUOLE = R(`comprarsi una barca sua
sapere che fine ha fatto suo fratello, partito con una carovana
lasciare Dorea prima dell’inverno
ripagare un debito senza che la famiglia lo sappia
entrare in una gilda che l’ha già {rifiutato|rifiutata} due volte
far studiare la figlia a Luminaria, lontano dall’Accademia
ritrovare una lettera data alla persona sbagliata
che qualcuno gli dica che non è stata colpa sua|che qualcuno le dica che non è stata colpa sua
mettere le mani su un oggetto che vede ogni giorno e non può permettersi
vendicarsi di un doganiere, con calma
essere {invitato|invitata} dove invitano tutti tranne {lui|lei}
smettere di bere, da lunedì
vendere la casa del padre prima che crolli
sposarsi, e non ha ancora avvisato l’altra persona
che riaprano la vecchia strada del lago
un posto tranquillo dove seppellire una cosa
dimostrare che la storia che racconta è vera
rivedere il mare di Aurithia almeno una volta
pagare meno tasse, come tutti, ma ci sta lavorando
trovare un medico che non faccia domande
rimettere insieme la vecchia compagnia
farsi perdonare dalla sorella, che abita dall’altra parte della strada
sapere chi lascia fiori sulla tomba di sua madre
comprare la libertà di qualcuno
diventare qualcuno di cui si parla sulla «Voce dell’Impero»
che i figli non facciano il suo mestiere
tornare a dormire
scoprire chi gli ruba le reti|scoprire chi le ruba le reti
un pasto caldo e nessuna domanda
vincere una volta, una sola, alla fiera d’estate`);
export const NASCONDE = R(`sa scrivere, e fa finta di no
ha un sigillo imperiale falso cucito nella giacca
da bambin{o|a} vedeva lampi neri tra le dita, e i Suscitatori non l’hanno mai saputo
passa informazioni alle guardie, per pochi argenti
la persona che dice di aver sposato non esiste
ha {disertato|disertato} dai Custodes, con un altro nome
tiene in cantina qualcuno che i Cani Neri stanno cercando
ha trovato un corpo nel canneto e non l’ha detto a nessuno
non è di Dorea: è scappat{o|a} da Mesina, e ha lasciato indietro qualcuno
il suo negozio è pagato da una famiglia della Concordia Cremisi
prega ancora i Celesti, di notte
ha bruciato un testamento
sa chi ha rubato l’elemosina della cattedrale: è suo figlio
è malat{o|a}, e il medico gli ha dato una stagione|è malat{o|a}, e il medico le ha dato una stagione
vende acqua colorata come rimedio, e qualcuno è morto
ha riconosciuto uno del gruppo da un vecchio manifesto, o crede
conta i giorni: qualcuno deve arrivare
ha venduto un amico per una cifra ridicola
sotto il letto ha più oro di quanto potrebbe spiegare
sente una voce quando è vicin{o|a} all’acqua
il nome che usa è quello di un morto
ha visto una luce nella foresta e da allora ci torna
sua madre era un’Artefice, e qualcosa in casa funziona ancora
ha truccato i conti del capo per anni, a suo favore
non ricorda niente di prima dei dodici anni
niente di grave. Ma se glielo chiedono, suda`);
// n: mestiere (m|f) · b: il mostro del bestiario da cui prende i numeri · d: dove si incontra
export const MESTIERI = [
  ['pescatore|pescatrice', 'Popolano', 'molo'],
  ['barcaiolo|barcaiola', 'Popolano', 'molo'],
  ['scaricatore di porto|scaricatrice di porto', 'Popolano', 'molo'],
  ['maestro d’ascia|maestra d’ascia', 'Popolano', 'molo'],
  ['affumicatore di pesce|affumicatrice di pesce', 'Popolano', 'molo'],
  ['guardiano del faro|guardiana del faro', 'Popolano', 'molo'],
  ['contrabbandiere|contrabbandiera', 'Bandito', 'molo'],
  ['palombaro|palombara del lago', 'Esploratore', 'molo'],
  ['oste|ostessa', 'Popolano', 'citta'],
  ['fornaio|fornaia', 'Popolano', 'citta'],
  ['falegname|falegname', 'Popolano', 'citta'],
  ['sarto|sarta', 'Popolano', 'citta'],
  ['speziale|speziale', 'Accolito', 'citta'],
  ['ambulante di amuleti|ambulante di amuleti', 'Popolano', 'citta'],
  ['lampionaio|lampionaia', 'Popolano', 'citta'],
  ['scrivano|scrivana', 'Popolano', 'citta'],
  ['barbiere e cavadenti|barbiera e cavadenti', 'Popolano', 'citta'],
  ['fabbro|fabbra', 'Popolano', 'citta'],
  ['spazzacamino|spazzacamino', 'Popolano', 'citta'],
  ['maestro di scuola|maestra di scuola', 'Popolano', 'citta'],
  ['cantastorie|cantastorie', 'Popolano', 'citta'],
  ['strillone della «Voce dell’Impero»|strillona della «Voce dell’Impero»', 'Popolano', 'citta'],
  ['lavandaio|lavandaia', 'Popolano', 'citta'],
  ['orologiaio|orologiaia', 'Popolano', 'citta'],
  ['chierico della cattedrale|chierica della cattedrale', 'Accolito', 'chiesa'],
  ['sagrestano|sagrestana', 'Popolano', 'chiesa'],
  ['discepolo che cura i poveri|discepola che cura i poveri', 'Accolito', 'chiesa'],
  ['pellegrino|pellegrina', 'Popolano', 'chiesa'],
  ['becchino|becchina', 'Popolano', 'chiesa'],
  ['campanaro|campanara', 'Popolano', 'chiesa'],
  ['predicatore di strada|predicatrice di strada', 'Cultista', 'chiesa'],
  ['guardia dei bastioni|guardia dei bastioni', 'Guardia', 'autorita'],
  ['sergente dei Custodes Regnorum|sergente dei Custodes Regnorum', 'Veterano', 'autorita'],
  ['doganiere|doganiera', 'Guardia', 'autorita'],
  ['esattore|esattrice', 'Nobile', 'autorita'],
  ['messo imperiale|messa imperiale', 'Nobile', 'autorita'],
  ['scudiero dei Paladini del Padre|scudiera dei Paladini del Padre', 'Guardia', 'autorita'],
  ['carrettiere|carrettiera', 'Popolano', 'strada'],
  ['cacciatore|cacciatrice', 'Esploratore', 'strada'],
  ['boscaiolo|boscaiola', 'Popolano', 'strada'],
  ['erborista|erborista', 'Popolano', 'strada'],
  ['profugo di Mesina|profuga di Mesina', 'Popolano', 'strada'],
  ['mercante di passaggio|mercante di passaggio', 'Nobile', 'strada'],
  ['pastore|pastora', 'Popolano', 'strada'],
  ['corriere|corriera', 'Esploratore', 'strada'],
  ['mercenario a spasso|mercenaria a spasso', 'Veterano', 'strada'],
  ['cercatore di funghi|cercatrice di funghi', 'Popolano', 'strada'],
  ['borseggiatore|borseggiatrice', 'Bandito', 'malaffare'],
  ['ricettatore|ricettatrice', 'Spia', 'malaffare'],
  ['buttafuori|buttafuori', 'Malvivente', 'malaffare'],
  ['strozzino|strozzina', 'Spia', 'malaffare'],
  ['falsario|falsaria', 'Spia', 'malaffare'],
  ['esattore della Concordia Cremisi|esattrice della Concordia Cremisi', 'Malvivente', 'malaffare'],
  ['baro|bara', 'Bandito', 'malaffare'],
  ['informatore|informatrice', 'Spia', 'malaffare'],
  ['nobile decaduto|nobile decaduta', 'Nobile', 'ricchi'],
  ['armatore|armatrice', 'Nobile', 'ricchi'],
  ['banchiere|banchiera', 'Nobile', 'ricchi'],
  ['collezionista|collezionista', 'Nobile', 'ricchi'],
  ['maggiordomo|governante', 'Popolano', 'ricchi'],
  ['studioso venuto da Luminaria|studiosa venuta da Luminaria', 'Popolano', 'ricchi']
];
export const DOVE = [
  ['', 'Ovunque'],
  ['molo', 'Ai moli'],
  ['citta', 'In città'],
  ['chiesa', 'In cattedrale'],
  ['autorita', 'Autorità'],
  ['strada', 'Per strada'],
  ['malaffare', 'Malaffare'],
  ['ricchi', 'Gente ricca']
];
// ------------------------------------------------------------------ cianfrusaglie
export const CIANFRUSAGLIE = R(`Una chiave di ferro con il numero 7 grattato via.
Un bottone d’osso con inciso un lupo che dorme.
Mezza moneta d’oro veltaniana, di quelle che non accetta più nessuno.
Una boccetta d’acqua del Lago Chiana, torbida, che non si schiarisce mai.
Una lettera d’amore bagnata: si leggono solo i saluti.
Un dado a sei facce con due quattro.
Una spilla della Gilda dei Mercanti con la bilancia piegata da un lato.
Un dente umano avvolto in un fazzoletto ricamato.
Una bambola di pezza senza bocca.
Un frammento di vetro di lampione sempiterno. Al buio si scalda appena.
Un biglietto di sola andata per un’aeronave partita tre anni fa.
Un fischietto che nessuno sente, tranne i cani e una donna al mercato.
Il ritratto in miniatura di un ragazzo, con il viso bruciato.
Una pagina strappata dal «Breviario delle preghiere», con un’aggiunta a matita: «non funziona».
Un sasso piatto con un buco al centro. Chi ci guarda attraverso vede il mondo un po’ più grigio.
Un ago da rete in osso di pesce, con ventidue tacche.
Una candela mai accesa che odora di temporale.
Un paio d’occhiali con le lenti dipinte di nero.
Un orologio da tasca fermo. Ogni tanto fa un solo tic.
Una ricevuta: «Un pianoforte, da consegnare a Mesina».
Un piccolo campanello senza battaglio, che a volte suona lo stesso.
Una penna di corvo che lascia righe d’inchiostro anche senza calamaio, per una parola o due.
Un sacchetto di sale rosso di Aurithia, cucito e mai aperto.
Una lista della spesa. L’ultima voce è un nome di persona.
Un guanto di ferro da bambino.
Un mazzo di carte a cui manca il fante di coppe. Ce ne sono due di spade.
Una fede nuziale troppo grande per qualunque dito.
Un vecchio numero della «Voce dell’Impero», con tutte le «i» ritagliate.
Un cucchiaio d’argento piegato a uncino.
Un ciondolo di Kilarat, col volto limato via.
Tre semi neri in una scatolina di latta. Pesano più di quanto dovrebbero.
Un’unghia di drago. O di qualcuno che ci teneva a farlo credere.
Una mappa di Dorea che segna una quinta torre.
Un rosario del Culto con un grano di piombo.
Una bussola che indica sempre il lago.
Un coltello da burro affilatissimo.
La gamba di legno di qualcuno alto un metro e mezzo.
Un barattolo di miele con dentro un’ape viva.
Un pezzo di sapone a forma di vescovo.
Una fiaschetta con un’incisione: «A Otto, che non l’ha finita».
Un permesso di soggiorno imperiale intestato a «Nessuno».
Il guinzaglio di un cane, rosicchiato dal lato del padrone.
Un foglio di musica con una sola nota, ripetuta per quattro pagine.
Una maschera da ballo con una crepa e un odore di vino.
Un piccolo ingranaggio d’ottone che gira da solo se lo si appoggia.
Un fazzoletto con una macchia che cambia forma quando piove.
Un anello di ottone con scritto dentro «torna».
Una tessera di mosaico con un occhio viola.
La testa di una statuina di terracotta. Sorride.
Un gomitolo di spago annodato ogni palmo: diciannove nodi.
Una pipa con un nome scritto dentro il fornello, dove non lo può leggere nessuno.
Un pettine d’osso con un capello bianco lunghissimo.
Uno specchietto che riflette con un attimo di ritardo.
Una pagnotta dura come pietra, con un morso.
Una medaglia al valore della Guerra dei Vessilli, dal lato sbagliato.
Un sonaglio pieno di denti di latte.
Un flauto con un foro in più, che non serve a niente.
Un biglietto: «Se lo leggi, sono già al molo».
Un sigillo di ceralacca nera ancora intatto, senza la lettera.
Una scarpa sola, nuova.
Un chiodo di bara arrotolato in un santino.
Un uovo di legno che dentro ne ha un altro, e un altro ancora. L’ultimo è chiuso a chiave.
Una foglia della Foresta Delatar che non appassisce.
Un amo grande come una mano.
Il collare di un gatto, con una medaglietta: «Imperatore».
Un quaderno di conti. Tutti i totali sono sbagliati della stessa cifra.
Una lanterna minuscola che fa ombra e non luce.
Un pezzo di stoffa scura, liscia, senza trama. Sembra pelle.
Una dentiera d’avorio.
Una boccetta di profumo quasi vuota. Ognuno ci sente dentro casa sua.
Un biglietto da visita: «Riparazioni. Di ogni genere. Di notte».
Una corda di liuto che si tende da sola quando qualcuno mente. O per l’umidità.
Una moneta da 1 Imperio di cioccolato, molto vecchia.
Un santino del vescovo Settimio Silente con i baffi disegnati.
Un pezzo di carbone che non sporca.
Una manica, solo la manica, di una veste da mago.
Un vasetto di grasso con l’etichetta «NON MANGIARE», e un assaggio che manca.
Un cavallino di stagno con il fantino saldato al contrario.
Un ditale con dentro una goccia di mercurio.
Due biglie nere che si respingono.
Un cartello con scritto «Torno subito», inchiodato a un pezzo di porta.
Un rotolo di nastro da misura che segna unità sconosciute.
Una conchiglia di mare. Se ci si ascolta dentro, si sente una taverna.
Un tappo di bottiglia con l’impronta di un pollice bruciato.
Un piccolo libro rilegato in pelle, con tutte le pagine incollate.
Una spina di pesce lunga come un pugnale.
Un braccialetto di capelli intrecciati, di tre colori diversi.
Un timbro della dogana di un confine che non esiste più.
Un guscio di tortuga dipinto a scacchiera.
Una fiala con scritto «Ultimo respiro». È vuota, naturalmente.
Una mano di gesso con sei dita.
Un foglio con il disegno di una porta. Dalla fessura disegnata passa uno spiffero.
Un piccolo martello di legno da giudice.
Una lama di luna di vetro, scheggiata: era di un lampadario, forse.
Un frammento di corallo aurithiano che sanguina un po’ se lo si gratta.
Un elenco di sette nomi. Quattro sono barrati.
Un fiasco di sidro con dentro una lucertola ben conservata.
Un pezzo di gesso bianco che scrive nero.
Un orecchino solo. L’altro lo porta la statua all’ingresso della cattedrale.
Una fionda da bambino con incise otto vittorie.`);
// ------------------------------------------------------------------ gli effetti del Kaos
// [testo, tiro salvezza [caratteristica, CD, metà], danni]
export const KAOS = {
  lieve: [
    ['Piccoli lampi neri corrono tra le dita di chi lancia e si spengono con un odore di ferro bagnato.'],
    ['Per 1 minuto l’ombra di chi lancia si muove con mezzo respiro di ritardo.'],
    ['Tutte le fiamme entro 9 metri diventano nere per 1 minuto. Scaldano ancora, ma non fanno luce.'],
    ['Fino alla fine del suo prossimo turno chi lancia parla al contrario. Gli incantesimi riescono lo stesso.'],
    ['Ogni lama entro 9 metri vibra e canta la stessa nota per 1 round. Chi dorme si sveglia.'],
    ['Nelle tasche di chi lancia compaiono 1d6 monete di rame di un impero mai esistito.'],
    ['Per 1 ora quello che chi lancia mangia sa di cenere, e la cenere sa di miele.'],
    ['Una brezza gira in tondo attorno a chi lancia e gli tiene i capelli dritti per 1 ora.'],
    ['I capelli di chi lancia diventano viola ametista. Tornano normali dopo 1d10 giorni.'],
    ['Ogni specchio e ogni pozza d’acqua entro 18 metri mostra per 1 minuto il posto com’era un’ora prima.'],
    ['Un profumo di pane appena sfornato riempie l’aria per 10 minuti. Le bestie affamate lo sentono da lontano.'],
    ['Per 1 minuto chi lancia sente i battiti del cuore di chiunque entro 9 metri: vantaggio alle prove di Intuizione.'],
    ['Tutte le porte non chiuse a chiave entro 18 metri si aprono. Quelle già aperte si chiudono.'],
    ['Per 1 ora chi lancia lascia impronte bagnate, anche sulla pietra asciutta.'],
    ['Un corvo di fumo si posa sulla spalla di chi lancia, ripete la sua ultima frase e svanisce all’alba.'],
    ['Gli occhi di chi lancia diventano tutti neri fino al prossimo riposo lungo.'],
    ['Per 1 minuto cade una neve grigia e tiepida, in un raggio di 9 metri. È cenere.'],
    ['L’oggetto più piccolo che chi lancia ha addosso finisce nella tasca della creatura più vicina.'],
    ['Per 1 minuto chi lancia non fa alcun rumore: vantaggio alle prove di Furtività, ma niente componenti verbali.'],
    ['Chi lancia ricorda per un istante una cosa successa a qualcun altro. Il master decide a chi.'],
    ['La campana più vicina suona un rintocco da sola.'],
    ['Per 1 ora i cani ringhiano a chi lancia, e i gatti lo seguono.'],
    ['Chi lancia fluttua a un palmo da terra fino alla fine del suo prossimo turno.'],
    ['Tutto il ferro entro 3 metri si copre di un velo di ruggine, che viene via strofinando.'],
    ['Per 10 minuti chi lancia vede al buio fino a 18 metri. La luce viva però gli fa lacrimare gli occhi.'],
    ['I fiori entro 18 metri sbocciano tutti insieme, anche quelli secchi e quelli dipinti.'],
    ['Per 1 minuto la voce di chi lancia esce dalla bocca della creatura più vicina.'],
    ['Una riga in una lingua sconosciuta compare sull’avambraccio di chi lancia. Sparisce dopo 1d4 giorni.'],
    ['Chi lancia ha fame come se non mangiasse da tre giorni, finché non finisce un pasto intero.'],
    ['Per 1 ora, la prossima volta che tira l’iniziativa, chi lancia ha vantaggio.'],
    ['Ogni candela entro 18 metri si consuma in un respiro.'],
    ['Per 10 minuti chi lancia non riesce a dire bugie. Può sempre tacere.'],
    ['Per 1 minuto piove soltanto su chi lancia, anche al chiuso.'],
    ['Un lampo nero disegna a terra la sagoma di chi lancia. Non si cancella più.']
  ],
  forte: [
    ['Chi lancia e una creatura a caso entro 9 metri si scambiano di posto.'],
    ['Chi lancia diventa invisibile finché resta fermo, al massimo per 1 minuto. Se si muove, lampi neri ne segnano i contorni.'],
    ['Un’onda nera parte da chi lancia: chi è entro 3 metri deve resistere o cade a terra prono.', ['for', 13, 0]],
    ['L’incantesimo riparte da solo: chi lancia sceglie un altro bersaglio entro gittata e l’effetto si ripete, senza spendere slot.'],
    ['Chi lancia recupera 2d8 punti ferita. La creatura più vicina ne perde altrettanti.'],
    ['Per 1 minuto chi lancia pesa come una piuma: salta tre volte più lontano e non si fa male cadendo.'],
    ['Un fischio che solo i presenti sentono: chi è entro 6 metri e fallisce resta assordato per 1 minuto.', ['cos', 13, 0]],
    ['Il prossimo colpo che va a segno contro chi lancia, entro 1 minuto, infligge il doppio dei danni.'],
    ['Il prossimo attacco a segno di chi lancia, entro 1 minuto, infligge 2d6 danni da forza in più.'],
    ['Chi lancia cresce di una taglia per 1 minuto, vestiti compresi, come con «ingrandire».'],
    ['Chi lancia rimpicciolisce di una taglia per 1 minuto, come con «ridurre».'],
    ['Fino alla fine del turno tutto quello che non è fissato entro 6 metri si solleva di un metro e mezzo. Poi ricade.'],
    [
      'Una nebbia nera riempie una sfera di 6 metri attorno a chi lancia: dentro non si vede niente. Dura 1 minuto o finché non la porta via il vento.'
    ],
    ['Per 1 minuto chi lancia e il suo bersaglio si dividono il dolore: quando uno subisce danni, l’altro subisce 1d4 danni psichici.'],
    ['Per 1 minuto la CA di chi lancia aumenta di 2: schegge di vetro nero gli girano attorno.'],
    ['Lampi neri scattano verso i metalli: chi indossa un’armatura di metallo entro 6 metri viene colpito.', ['des', 13, 1], '2d6'],
    ['Chi lancia non può parlare fino alla fine del suo prossimo turno. Dalla bocca gli esce solo fumo.'],
    [
      'Appare una copia di chi lancia, fatta d’ombra. Per 1 minuto ne ripete i gesti: il primo attacco contro di lui colpisce la copia, che si dissolve.'
    ],
    ['Il terreno entro 4,5 metri diventa vischioso come pece: terreno difficile per 1 minuto.'],
    ['Chi lancia dimentica un incantesimo a caso fino al prossimo riposo breve.'],
    ['Chi lancia recupera uno slot di 1° livello già speso.'],
    ['Un vento gelido soffia dal nulla: chi è entro 4,5 metri si copre di brina.', ['cos', 13, 1], '2d6'],
    [
      'Per 1 minuto ogni volta che chi lancia si ferma, attorno ai suoi piedi crescono rovi neri: chi gli finisce accanto subisce 1d4 danni perforanti.'
    ],
    ['Chi lancia vede per 1 minuto tutto ciò che è invisibile entro 18 metri. Non sempre è un bene.'],
    ['Un ricordo di chi lancia prende corpo per 1 round, muto e immobile. Lo vedono tutti.'],
    ['L’incantesimo ha il massimo dell’effetto: i dadi dei danni o delle cure valgono il loro numero più alto.'],
    ['L’incantesimo ha il minimo dell’effetto: i dadi dei danni o delle cure valgono 1.'],
    ['Per 1 minuto chi lancia respira sott’acqua e soffoca un po’ all’aria: svantaggio alle prove di Forza e Costituzione.'],
    [
      'Ogni creatura entro 9 metri sente la stessa parola nella testa. Chi fallisce resta spaventato da chi ha lanciato fino alla fine del suo prossimo turno.',
      ['sag', 13, 0]
    ],
    ['Chi lancia si teletrasporta di 1d6 × 3 metri in una direzione a caso, nel primo spazio libero.'],
    ['Per 1 minuto chi lancia ha resistenza ai danni da fulmine e da forza.'],
    ['Le armi di metallo entro 9 metri diventano bollenti: chi ne impugna una e fallisce la lascia cadere.', ['cos', 13, 0]],
    ['Il tempo inciampa: chi lancia gioca subito un altro turno, poi salta il prossimo.']
  ],
  violento: [
    ['Il Kaos esplode attorno a chi lancia: lampi neri per 6 metri in ogni direzione, su amici e nemici.', ['des', 14, 1], '4d6'],
    ['Chi lancia subisce 2d6 danni psichici, che non si possono ridurre. Per 1 minuto i suoi incantesimi hanno +2 alla CD.'],
    ['Uno strappo nero si apre a mezz’aria per 1 round: chi è entro 4,5 metri viene trascinato fin lì e cade prono.', ['for', 14, 0]],
    ['L’incantesimo sceglie da solo: colpisce la creatura più vicina a chi lancia, alleati compresi.'],
    ['L’incantesimo si ritorce: chi lancia ne diventa il bersaglio.'],
    ['Chi lancia guadagna un livello di indebolimento, e recupera lo slot che ha appena speso.'],
    [
      'Per 1 minuto chi lancia diventa di pietra nera: è pietrificato, ma capisce tutto. Può ripetere il tiro alla fine di ogni suo turno.',
      ['cos', 14, 0]
    ],
    ['Il pavimento cede al silenzio: per 1 minuto nessun suono e nessuna componente verbale entro 9 metri da chi lancia.'],
    ['Dall’ombra di chi lancia esce un’Ombra ostile, che attacca la creatura più vicina. Svanisce dopo 1 minuto o a 0 punti ferita.'],
    ['Tutte le luci entro 36 metri si spengono e non si riaccendono per 10 minuti, nemmeno con la magia.'],
    ['Chi è entro 9 metri e fallisce resta accecato dal lampo fino alla fine del suo prossimo turno.', ['cos', 14, 0]],
    ['Una scarica nera salta da chi lancia al suo bersaglio e poi a chi gli è più vicino.', ['des', 14, 1], '5d6'],
    ['Chi lancia sviene per 1 round. Quando si sveglia ha vantaggio a tutto fino alla fine del suo turno.'],
    [
      'Fuoco nero avvolge chi lancia per 1 minuto: chi lo colpisce in mischia subisce 2d6 danni da fuoco, e lui ne subisce 1d6 all’inizio di ogni suo turno.'
    ],
    ['Ogni creatura entro 9 metri, chi lancia compreso, recupera 3d8 punti ferita.'],
    ['Il cielo si apre. Per 1 minuto un fulmine nero cade ogni round su una creatura a caso entro 18 metri.', ['des', 14, 1], '3d6'],
    ['Chi lancia e una creatura a caso entro 18 metri si scambiano le voci e il volto per 1 ora. I corpi restano quelli di prima.'],
    [
      'Una mano d’ombra afferra chi lancia alla gola: è trattenuto e subisce 2d6 danni necrotici a ogni inizio turno, finché non si libera con un’azione.',
      ['for', 14, 0]
    ],
    ['Il terreno trema in un raggio di 9 metri: chi fallisce cade prono, e quello che è fragile si rompe.', ['des', 14, 0]],
    ['Per 1 minuto ogni incantesimo lanciato entro 18 metri, da chiunque, scatena un effetto del Kaos lieve.'],
    ['Chi lancia vede per un istante chi abita dall’altra parte. E viene visto. 1d10 danni psichici, e un Punto Stress.'],
    [
      'Tutto il metallo addosso a chi lancia si spezza in schegge lucide, che poi si ricompongono dopo 1 ora. Nel frattempo armi e armature non ci sono.'
    ],
    ['Per 1 minuto chi lancia può volare a 9 metri. Quando finisce, cade.'],
    ['Un ago di gelo trafigge chi lancia: perde la concentrazione e per 1 minuto non può concentrarsi su niente.'],
    ['La morte passa vicino: la prima creatura entro 18 metri che scende a 0 punti ferita entro 1 minuto torna subito a 1.'],
    ['Uno sciame di mosche nere esce dalle maniche di chi lancia e attacca chiunque entro 3 metri.', ['cos', 14, 1], '4d4'],
    [
      'Il Kaos chiama: chi lancia deve usare il suo prossimo turno per lanciare un altro incantesimo, se può, contro la creatura più vicina.',
      ['sag', 14, 0]
    ],
    ['Chi lancia invecchia di 1d10 anni in un respiro. Torna com’era dopo un riposo lungo. Quasi.'],
    ['La creatura più debole entro 18 metri raddoppia i suoi punti ferita per 1 minuto. Le vengono gli occhi neri.'],
    ['Per 24 ore i Cani Neri sentono chi lancia da chilometri di distanza. Lui non lo sa.'],
    ['Un cerchio di 6 metri attorno a chi lancia resta «vuoto» per 1 ora: lì dentro la magia non funziona.'],
    ['Chi lancia e tutti quelli entro 3 metri spariscono. Ricompaiono dopo 1 round, negli stessi posti, con un’ora in meno di memoria.'],
    ['Il Kaos ringrazia: chi lancia sceglie un effetto forte, e lo subisce la creatura che indica.']
  ]
};
// ------------------------------------------------------------------ il bottino
// oggetti di valore: [nome, valore in monete d'oro]
export const VALORI = [
  ['Fermacapelli d’argento con una pietra viola', 10],
  ['Fiasca d’argento con le iniziali grattate', 10],
  ['Sacchetto di spezie di Aurithia', 10],
  ['Fibbia d’ottone a testa di lupo', 8],
  ['Pettine di tartaruga', 6],
  ['Rosario del Culto in argento', 12],
  ['Bilancina da orafo con i suoi pesi', 15],
  ['Mazzo di carte dipinte a mano', 12],
  ['Calice di peltro inciso', 7],
  ['Taglio di seta solandrina, un braccio', 15],
  ['Anello d’oro sottile', 25],
  ['Orologio da taschino che funziona', 30],
  ['Coralli aurithiani in una scatola di sale', 25],
  ['Statuetta di giada, alta un dito', 30],
  ['Pugnale da cerimonia, senza filo', 25],
  ['Spilla d’oro della Gilda degli Orafi', 35],
  ['Ambra con dentro una vespa', 25],
  ['Bottiglia di Rosso di Viteargento ancora sigillata', 20],
  ['Cannocchiale con una lente graffiata', 40],
  ['Cofanetto laccato con serratura', 30],
  ['Granato grezzo grande come una nocciola', 50],
  ['Perla nera del sud', 50],
  ['Candeliere d’argento da viaggio', 50],
  ['Medaglione d’oro con due ritratti', 60],
  ['Trattato di erboristeria miniato', 50],
  ['Mantello di pelliccia dracaniana', 60],
  ['Ametista di Luminaris, tagliata', 75],
  ['Icona del Padre su fondo oro', 75],
  ['Zaffiro cobalto di Solandria', 100],
  ['Diadema d’argento e perle', 120],
  ['Coppa d’oro da brindisi', 150],
  ['Libro d’ore di prima dell’Impero', 150],
  ['Arazzo piccolo: il lupo Veltan e il cacciatore', 120],
  ['Collana di opali', 200],
  ['Rubino dracaniano', 250],
  ['Maschera funebre d’oro', 250],
  ['Scettro da parata con pietre vere', 400],
  ['Smeraldo grande come un occhio', 500]
];
export const PRATICI = [
  'Corda di canapa, 15 metri',
  'Una torcia e mezza',
  'Acciarino e pietra focaia',
  'Tre candele',
  'Una fiala d’olio',
  'Razioni per 1d4 giorni',
  'Otre pieno a metà',
  'Piede di porco',
  'Gesso e spago',
  'Sacco di tela',
  'Una pentola ammaccata',
  'Coperta pesante',
  'Lanterna schermabile',
  'Dieci chiodi da roccia',
  'Un tascapane quasi nuovo',
  'Ago, filo e bende',
  'Una bottiglia di sidro di Tortaradice',
  'Tabacco e una pipa',
  '20 frecce',
  '10 quadrelli',
  'Arnesi da scasso, a cui manca un pezzo',
  'Kit del guaritore con 1d6 usi',
  'Una mappa della zona, non proprio esatta',
  'Amo, lenza e piombi'
];
// le misture del manuale di Eco (Elixirium): [nome, effetto, valore, livello del gruppo da cui è comune trovarla]
export const ELISIR = [
  ['Tintura del Golem maggiore', 'Resistenza ai danni contundenti, perforanti e taglienti da attacchi non magici per 10 minuti.', 150, 4],
  ['Tintura di Bile d’orso', 'Vantaggio alle prove di Forza e 2d10 punti ferita temporanei per 1 ora.', 90, 2],
  ['Tintura dell’artiglio di Lupo', 'Per 10 minuti, vantaggio ai tiri per colpire se un alleato è entro 1,5 metri dal bersaglio.', 150, 4],
  [
    'Tintura del Centurione',
    'Per 10 minuti non puoi essere spaventato, e con la reazione attacchi in mischia se un alleato vicino viene colpito.',
    110,
    3
  ],
  ['Tintura del golem minore', '+2 alla CA per 10 minuti, ma la velocità scende di 3 metri.', 100, 3],
  ['Mistura del Centritopo', 'L’effetto di «passare senza tracce» per 10 minuti, e puoi stare nello spazio di un’altra creatura.', 80, 2],
  ['Pozione Sabbiafine', 'Per 8 ore, resistenza ai danni da fuoco e vista chiara tra sabbia e neve.', 80, 2],
  ['Pozione Lacrima di Genusine', 'Per 8 ore, resistenza al freddo e +2 alle prove di Atletica.', 80, 2],
  ['Pozione Grazia di Asilef', 'Vantaggio alle prove di Intuizione, Percezione e Indagare per 1 ora.', 60, 1],
  ['Elixir dell’Acromantula minore', 'Per 1 ora scali veloce come cammini, anche su pareti e soffitti.', 90, 2],
  ['Elixir dei Vilkrum', 'Scurovisione fino a 36 metri e +1,5 metri di velocità per 1 ora.', 50, 1],
  ['Mistura di Falena lunare', 'Per 1 minuto emetti luce fioca (3 metri) e cadi piano, come con «caduta morbida».', 40, 1],
  ['Mistura di Dentefungo', 'Per 1 minuto puoi mordere con l’azione bonus: 1d4 + Forza, e TS su Costituzione CD 13 o avvelenato.', 70, 2],
  ['Miscela densa di Sakat', 'Rotta o esalata, crea «oscurità» attorno a te per 1 minuto.', 60, 1],
  ['Unguento del Lago della Capra', 'Per 1 ora salti il triplo e hai vantaggio alle prove di Atletica per scalare.', 50, 1],
  ['Tintura della Malia', 'Vantaggio a tutte le prove di Carisma contro una creatura non ostile per 1 ora.', 90, 2],
  ['Pozione Non ti scordar di me', 'Ricordi alla perfezione una conversazione, un’immagine o un testo delle ultime 24 ore.', 40, 1],
  ['Benedizione di Asilef', 'L’effetto di «ristorare inferiore».', 80, 2],
  ['Pozione Furor di rosa', 'Dopo averla bevuta puoi Scattare e fare un attacco in mischia con l’azione bonus.', 60, 2],
  ['Pozione di rospo di palude', 'Per 1 ora respiri sott’acqua e nuoti a 9 metri. La pelle diventa verde e viscida.', 60, 1],
  ['Pozione di Luce lunare', 'Bevuta al buio, il corpo fa luce e per 1 minuto i tuoi attacchi contano come magici.', 70, 2],
  [
    'Pozione kaotica di Kilarat',
    'Tira 1d4 (dura fino alla fine del tuo prossimo turno): 1 velocità +3 metri; 2 +1 alla CA contro il prossimo attacco; 3 il prossimo colpo +1d4 da forza; 4 ritiri un d20.',
    50,
    1
  ],
  ['Distillato volontà di Lakitra', 'Per 1 ora, +1 alla CD e agli attacchi dei tuoi incantesimi.', 200, 4],
  ['Miscela di Aluon', 'Per 10 minuti vedi il magico senza concentrarti, e vedi nell’oscurità magica fino a 9 metri.', 120, 3]
];
// oggetti magici dell'SRD 5.1, con l'effetto in breve: [nome, rarità 0 comune 1 non comune 2 raro 3 molto raro, a chi serve, effetto, sintonia, come si presenta]
// a chi serve: T tutti · M chi combatte in mischia · P arma pesante · S scudo · A armatura · D distanza · I incantatori · C chierici · L paladini · W warlock · F furtivi
export const MAGICI = [
  ['Pozione di guarigione', 0, 'T', 'Recuperi 2d4 + 2 punti ferita.', 0, 'Un liquido rosso che luccica se lo si agita'],
  ['Pozione di guarigione maggiore', 1, 'T', 'Recuperi 4d4 + 4 punti ferita.', 0, 'Un liquido rosso denso, che resta tiepido'],
  ['Pozione di guarigione superiore', 2, 'T', 'Recuperi 8d4 + 8 punti ferita.', 0, 'Un liquido rosso che pulsa piano'],
  [
    'Pozione di scalare',
    0,
    'T',
    'Per 1 ora scali veloce come cammini e hai vantaggio alle prove di Atletica per scalare.',
    0,
    'Tre strati: bruno, argento e grigio, che non si mescolano'
  ],
  ['Pozione di resistenza', 1, 'T', 'Resistenza a un tipo di danno per 1 ora.', 0, 'Una fiala che cambia temperatura in mano'],
  [
    'Pozione di crescita',
    1,
    'M',
    'Diventi più grande di una taglia per 1d4 ore, come con «ingrandire».',
    0,
    'Una goccia rossa che si gonfia e si sgonfia'
  ],
  ['Pozione di respirare sott’acqua', 1, 'T', 'Respiri sott’acqua per 1 ora.', 0, 'Verde torbido, con una bolla a forma di medusa'],
  [
    'Pozione di forza del gigante delle colline',
    1,
    'M',
    'La tua Forza diventa 21 per 1 ora.',
    0,
    'Trasparente, con dentro una scheggia d’unghia'
  ],
  [
    'Pozione di eroismo',
    2,
    'T',
    'Per 1 ora hai 10 punti ferita temporanei e l’effetto di «benedizione».',
    0,
    'Un liquido azzurro che bolle senza scaldarsi'
  ],
  ['Pozione della forma gassosa', 2, 'F', 'Diventi una nube per 1 ora, come con «forma gassosa».', 0, 'La fiala sembra piena di nebbia'],
  ['Pozione di diminuzione', 2, 'F', 'Rimpicciolisci per 1d4 ore, come con «ridurre».', 0, 'La goccia rossa si stringe fino a sparire'],
  ['Pozione di volare', 3, 'T', 'Voli per 1 ora.', 0, 'La boccetta tende a salire, se la si lascia'],
  [
    'Pozione dell’invisibilità',
    3,
    'F',
    'Invisibile per 1 ora, o finché attacchi o lanci un incantesimo.',
    0,
    'La fiala sembra vuota, ma pesa'
  ],
  [
    'Olio della scivolosità',
    1,
    'F',
    'Per 8 ore ti muovi come con «libertà di movimento», oppure lo versi a terra come «unto».',
    0,
    'Olio nero che non sta fermo sulle dita'
  ],
  [
    'Filtro d’amore',
    1,
    'T',
    'Chi lo beve resta affascinato per 1 ora dalla prima creatura che vede.',
    0,
    'Rosa e frizzante, con una bolla a forma di cuore'
  ],
  ['Arma +1', 1, 'M', '+1 ai tiri per colpire e ai danni. L’arma la scegli tu.', 0, 'Un’arma che non prende mai ruggine'],
  ['Spadone +1', 1, 'P', '+1 ai tiri per colpire e ai danni.', 0, 'Uno spadone con il filo intatto e una runa sull’elsa'],
  ['Lancia +1', 1, 'L', '+1 ai tiri per colpire e ai danni.', 0, 'Una lancia dalla punta scura, sempre fredda'],
  [
    'Dieci quadrelli +1',
    1,
    'D',
    '+1 per colpire e ai danni. Dopo aver colpito perdono la magia.',
    0,
    'Un astuccio con dieci quadrelli dalle alette nere'
  ],
  [
    'Giavellotto del fulmine',
    1,
    'M',
    'Una volta al giorno lo lanci come un fulmine: 4d6 a tutti sulla linea (TS Destrezza CD 13, metà) e il bersaglio subisce anche il colpo.',
    0,
    'Un giavellotto che fa rizzare i peli del braccio'
  ],
  ['Arma spietata', 2, 'M', 'Con un 20 naturale, 2d6 danni in più.', 0, 'Una lama tornita con cura cattiva'],
  [
    'Mazza della punizione',
    2,
    'C',
    '+1 a colpire e ai danni, +3 contro i costrutti; con un 20 fa 2d6 danni in più (4d6 ai costrutti).',
    0,
    'Una mazza con incisa una bilancia'
  ],
  [
    'Mazza del terrore',
    2,
    'C',
    '3 cariche: chi vuoi entro 9 metri fa un TS su Saggezza CD 15 o fugge spaventato per 1 minuto.',
    1,
    'Il volto sulla mazza non è mai lo stesso'
  ],
  [
    'Mazza della distruzione',
    2,
    'C',
    '2d6 danni radiosi in più a immondi e non morti; sotto i 25 PF rischiano di essere distrutti. Fa luce.',
    1,
    'Un oggetto bianco che scalda le mani'
  ],
  [
    'Spada del ferimento',
    2,
    'P',
    'Le ferite che fa sanguinano: 1d4 danni necrotici all’inizio dei turni del bersaglio.',
    1,
    'Una lama che non si asciuga del tutto'
  ],
  [
    'Spada del furto vitale',
    2,
    'P',
    'Con un 20 naturale, 3d6 danni necrotici in più e altrettanti PF temporanei per te.',
    1,
    'Il metallo è tiepido, come una mano'
  ],
  ['Lama del sole', 2, 'M', 'Un’elsa che accende una lama di luce: +2, danni radiosi, 1d8 in più ai non morti.', 1, 'Un’elsa senza lama'],
  [
    'Pugnale del veleno',
    2,
    'F',
    '+1. Una volta al giorno la lama si copre di veleno: TS Costituzione CD 15 o 2d10 danni e avvelenato.',
    0,
    'Un pugnale con una scanalatura nera'
  ],
  [
    'Martello nanico da lancio',
    3,
    'M',
    '+3, si lancia a 6/18 metri e torna; 1d8 in più, 2d8 contro i giganti.',
    1,
    'Un martello che pesa nel verso sbagliato'
  ],
  ['Scudo +1', 1, 'S', '+1 alla CA, oltre a quello dello scudo.', 0, 'Uno scudo senza un graffio'],
  [
    'Scudo attiraproiettili',
    2,
    'S',
    'Resistenza ai danni dalle armi a distanza. È maledetto: le frecce cercano te.',
    1,
    'Uno scudo con troppi fori riparati'
  ],
  [
    'Scudo catturafrecce',
    2,
    'S',
    '+2 alla CA contro gli attacchi a distanza, e puoi farti bersaglio al posto di un vicino.',
    1,
    'Uno scudo leggero, con un’aquila sbalzata'
  ],
  ['Armatura adamantina', 1, 'A', 'I critici contro di te diventano colpi normali.', 0, 'Un’armatura scura che non si ammacca'],
  ['Armatura in mithral', 1, 'A', 'Niente svantaggio alla Furtività e niente Forza minima.', 0, 'Un’armatura che pesa come una camicia'],
  ['Armatura +1', 2, 'A', '+1 alla CA.', 0, 'Un’armatura con un sigillo consumato'],
  [
    'Armatura di cuoio borchiato incantata',
    2,
    'F',
    '+1 alla CA, e con un’azione bonus prende l’aspetto di vestiti normali.',
    0,
    'Una giacca di cuoio anonima'
  ],
  ['Giaco di maglia elfico', 2, 'C', '+1 alla CA, e lo puoi portare anche senza competenza.', 0, 'Anelli finissimi, a forma di foglia'],
  ['Anello del calore', 1, 'T', 'Resistenza al freddo, e stai bene fino a −45 gradi.', 1, 'Un anello d’osso sempre tiepido'],
  [
    'Anello del saltare',
    1,
    'F',
    'Con un’azione bonus lanci «saltare» su di te, a volontà.',
    1,
    'Un anello che non sta mai piatto sul tavolo'
  ],
  ['Anello del camminare sull’acqua', 1, 'T', 'Cammini sui liquidi come sulla terra.', 0, 'Un anello d’argento con un’onda incisa'],
  ['Anello del nuotare', 1, 'T', 'Nuoti a 12 metri.', 0, 'Un anello di scaglie'],
  [
    'Anello di scudo mentale',
    1,
    'T',
    'Nessuno legge i tuoi pensieri o sa se menti. Se muori, l’anima può restare nell’anello.',
    1,
    'Un anello di piombo, molto brutto'
  ],
  ['Anello di protezione', 2, 'T', '+1 alla CA e ai tiri salvezza.', 1, 'Un anello di ferro con inciso «torna»'],
  [
    'Anello della libertà di azione',
    2,
    'M',
    'Il terreno difficile non ti rallenta, e la magia non ti paralizza né ti trattiene.',
    1,
    'Un anello che gira da solo attorno al dito'
  ],
  ['Anello dell’ariete', 2, 'M', '3 cariche: ogni carica 2d10 danni da forza e una spinta.', 1, 'Un anello con due piccole corna'],
  [
    'Anello di eludere',
    2,
    'F',
    '3 cariche: trasformi un TS su Destrezza fallito in uno riuscito.',
    1,
    'Un anello così sottile che si dimentica di averlo'
  ],
  ['Mantello della protezione', 1, 'T', '+1 alla CA e ai tiri salvezza.', 1, 'Un mantello grigio che non si bagna'],
  [
    'Mantello elfico',
    1,
    'F',
    'Con il cappuccio alzato, chi ti cerca ha svantaggio e tu hai vantaggio a nasconderti.',
    1,
    'Un mantello del colore di quello che ha dietro'
  ],
  ['Mantello della manta', 1, 'T', 'Con il cappuccio respiri sott’acqua e nuoti a 18 metri.', 0, 'Un mantello liscio e umido'],
  [
    'Mantello distorcente',
    2,
    'T',
    'Chi ti attacca ha svantaggio, finché non subisci danni nel turno.',
    1,
    'Chi lo guarda sbaglia sempre la distanza'
  ],
  [
    'Mantello del pipistrello',
    2,
    'F',
    'Vantaggio alla Furtività; al buio puoi volare a 12 metri o trasformarti in pipistrello.',
    1,
    'Un mantello che odora di grotta'
  ],
  ['Stivali elfici', 1, 'F', 'I passi non fanno rumore: vantaggio alla Furtività.', 0, 'Stivali morbidi, senza una piega'],
  ['Stivali dell’inverno', 1, 'T', 'Resistenza al freddo, e neve e ghiaccio non ti rallentano.', 1, 'Stivali di pelliccia bianca'],
  [
    'Stivali molleggiati',
    1,
    'M',
    'La velocità è almeno 9 metri, il carico non ti rallenta e salti il triplo.',
    1,
    'Stivali con la suola elastica'
  ],
  ['Stivali alati', 1, 'T', '4 ore di volo al giorno.', 1, 'Stivali con due piume cucite alla caviglia'],
  [
    'Stivali della velocità',
    2,
    'M',
    'Raddoppi la velocità per 10 minuti e chi ti attacca di opportunità ha svantaggio.',
    1,
    'Stivali che battono il tempo da soli'
  ],
  ['Guanti del potere orchesco', 1, 'M', 'La tua Forza diventa 19.', 1, 'Guanti di ferro troppo grandi, finché non li infili'],
  [
    'Guanti catturaproiettili',
    1,
    'T',
    'Con la reazione riduci di 1d10 + Destrezza i danni di un proiettile, e se li azzeri lo prendi al volo.',
    1,
    'Guanti che sembrano dipinti sulla pelle'
  ],
  ['Fascia dell’intelletto', 1, 'I', 'La tua Intelligenza diventa 19.', 1, 'Una fascia che stringe un po’ alle tempie'],
  ['Amuleto della salute', 2, 'T', 'La tua Costituzione diventa 19.', 1, 'Un amuleto che batte come un cuore lento'],
  ['Bracciali dell’arciere', 1, 'D', 'Competenza negli archi e +2 ai danni con gli archi.', 1, 'Bracciali di cuoio consumati dalla corda'],
  [
    'Fermaglio dello scudo',
    1,
    'I',
    'Resistenza ai danni da forza, e «dardo incantato» non ti fa niente.',
    1,
    'Un fermaglio a forma di scudo'
  ],
  ['Pietra della buona fortuna', 1, 'T', '+1 alle prove di caratteristica e ai tiri salvezza.', 1, 'Un’agata liscia, che sta bene in mano'],
  ['Talismano della salute', 1, 'T', 'Non prendi malattie.', 0, 'Una pietra rossa a forma di cuore'],
  [
    'Talismano della rimarginazione',
    1,
    'T',
    'A 0 PF ti stabilizzi da solo, e i Dadi Vita ti curano il doppio.',
    1,
    'Un ciondolo che lascia un segno rosso'
  ],
  ['Talismano di prova contro il veleno', 2, 'T', 'Immune al veleno e all’avvelenamento.', 0, 'Una pietra nera su una catena sottile'],
  ['Perla del potere', 1, 'I', 'Una volta al giorno recuperi uno slot fino al 3° livello.', 1, 'Una perla che riflette un’altra stanza'],
  ['Bacchetta di missili magici', 1, 'I', '7 cariche: «dardo incantato», una carica per livello.', 0, 'Una bacchetta che ronza'],
  ['Bacchetta di individuazione del magico', 1, 'I', '3 cariche: «individuazione del magico».', 0, 'Una bacchetta con la punta annerita'],
  [
    'Bacchetta del mago da guerra +1',
    1,
    'I',
    '+1 agli attacchi con incantesimo, e ignori mezza copertura.',
    1,
    'Una bacchetta dritta come un righello'
  ],
  [
    'Bacchetta della paura',
    2,
    'I',
    '7 cariche: «comando» (fuggi o striscia) o un cono di 18 metri che spaventa (CD 15).',
    1,
    'Nessuno la guarda volentieri'
  ],
  ['Bacchetta del legame', 2, 'I', '7 cariche: «blocca persone» o «blocca mostri» (CD 17).', 1, 'Una bacchetta avvolta in filo d’argento'],
  [
    'Bastone della guarigione',
    2,
    'C',
    '10 cariche: «cura ferite», «ristorare inferiore» o «cura ferite di massa».',
    1,
    'Un bastone di legno bianco che mette gemme'
  ],
  [
    'Bastone del pitone',
    1,
    'C',
    'Lo getti a terra e diventa un serpente stritolatore gigante ai tuoi ordini.',
    1,
    'Un bastone con la testa di serpente. Gli occhi seguono'
  ],
  ['Diadema incandescente', 1, 'I', 'Una volta al giorno lanci «raggio rovente».', 0, 'Un cerchietto sempre caldo'],
  ['Medaglione dei pensieri', 1, 'I', '3 cariche: «individuazione dei pensieri» (CD 13).', 1, 'Un medaglione che non si apre'],
  [
    'Elmo della comprensione dei linguaggi',
    1,
    'T',
    'Lanci «comprensione dei linguaggi» a volontà.',
    0,
    'Un elmetto leggero, pieno di scritte'
  ],
  [
    'Tunica degli occhi',
    2,
    'T',
    'Vedi in ogni direzione, al buio e l’invisibile. La luce forte può accecarti.',
    1,
    'Una tunica ricamata di occhi chiusi'
  ],
  ['Borsa conservante', 1, 'T', 'Dentro ci stanno 250 kg; pesa sempre 7,5 kg.', 0, 'Una borsa di tela, vuota, che pesa troppo'],
  ['Borsa dei trucchi', 1, 'T', 'Tre volte al giorno ne esce un animale amico, a caso.', 0, 'Un sacchetto che si muove appena'],
  [
    'Caraffa dell’acqua eterna',
    1,
    'T',
    'Fa uscire acqua dolce o salata, da un rivolo a un getto che butta a terra.',
    0,
    'Una caraffa che gocciola sempre'
  ],
  [
    'Corda per scalare',
    1,
    'T',
    '18 metri di corda che si muove, si annoda e si arrampica da sola.',
    0,
    'Una corda arrotolata con troppo ordine'
  ],
  [
    'Verga inamovibile',
    1,
    'T',
    'Premi il pulsante e resta ferma a mezz’aria: regge fino a 4 tonnellate.',
    0,
    'Una sbarra di ferro con un pulsante'
  ],
  ['Occhiali della Notte', 1, 'T', 'Scurovisione fino a 18 metri.', 0, 'Lenti scure su una montatura d’osso'],
  ['Lenti dell’aquila', 1, 'D', 'Vantaggio alle prove di Percezione basate sulla vista.', 1, 'Due lenti sottili, in un astuccio'],
  [
    'Lanterna della rivelazione',
    1,
    'T',
    'Entro 9 metri la sua luce mostra ciò che è invisibile.',
    0,
    'Una lanterna con il vetro verdognolo'
  ],
  [
    'Bottiglia del fumo perenne',
    1,
    'T',
    'Stappata, riempie di fumo un raggio di 18 metri e continua a crescere.',
    0,
    'Una bottiglia di vetro spesso, chiusa col piombo'
  ],
  [
    'Mazzo delle illusioni',
    1,
    'I',
    'Ogni carta gettata a terra diventa l’illusione di una creatura.',
    0,
    'Un mazzo di carte dai disegni troppo vivi'
  ],
  [
    'Polvere dell’invisibilità',
    1,
    'T',
    'Una manciata rende invisibili tutti entro 3 metri per 2d4 minuti.',
    0,
    'Un pacchetto di sabbia finissima'
  ],
  [
    'Flauto incantatore',
    1,
    'T',
    '3 cariche: chi lo sente entro 9 metri fa un TS su Saggezza CD 15 o resta spaventato.',
    0,
    'Un flauto che fischia da solo se c’è vento'
  ],
  [
    'Statuina del potere meraviglioso (corvo d’argento)',
    1,
    'T',
    'Diventa un corvo per 12 ore: porta messaggi.',
    0,
    'Un piccolo corvo d’argento'
  ],
  ['Barca pieghevole', 2, 'T', 'Una scatola che si apre in una barca, o in una nave.', 0, 'Una scatola di legno con troppi cardini']
];
// a chi serve cosa, nel gruppo di Dorea
export const ADATTI = {nerian: 'TMPA', johan: 'TMLSA', shamat: 'TICSA', coco: 'TIWF'};
// ------------------------------------------------------------------ scontri casuali
export const LUOGHI = [
  ['citta', 'In città'],
  ['molo', 'Ai moli'],
  ['lago', 'Sul lago e nel canneto'],
  ['strada', 'Per strada'],
  ['foresta', 'Foresta Delatar'],
  ['rovine', 'Rovine e cripte'],
  ['fogne', 'Sotto la città'],
  ['monti', 'Colline e passi']
];
export const ORE = [
  ['', 'Quando capita'],
  ['g', 'Di giorno'],
  ['n', 'Di notte']
];
// [nome del gruppo, luoghi, ora, chi comanda (o vuoto), la truppa, come si chiamano al posto del nome del bestiario]
export const BANDE = [
  [
    'Contrabbandieri del lago',
    'molo lago',
    'n',
    'Capo dei banditi',
    'Bandito Malvivente',
    {Bandito: 'Contrabbandiere', 'Capo dei banditi': 'Capo dei contrabbandieri'}
  ],
  [
    'Picchiatori della Concordia',
    'citta molo fogne',
    '',
    'Capo dei banditi',
    'Malvivente Spia',
    {Malvivente: 'Picchiatore', 'Capo dei banditi': 'Uomo della Concordia'}
  ],
  ['Tagliaborse', 'citta strada', '', 'Spia', 'Bandito', {Bandito: 'Tagliaborse'}],
  [
    'Predoni di strada',
    'strada monti foresta',
    '',
    'Capo dei banditi',
    'Bandito Esploratore',
    {Bandito: 'Predone', 'Capo dei banditi': 'Capo dei predoni'}
  ],
  ['Disertori', 'strada foresta monti', '', 'Veterano', 'Guardia', {Veterano: 'Sergente disertore', Guardia: 'Disertore'}],
  ['Ronda dei Custodes', 'citta molo strada', '', 'Veterano', 'Guardia', {Veterano: 'Sergente dei Custodes', Guardia: 'Custode'}],
  ['Cultisti', 'citta rovine fogne', 'n', 'Cultista fanatico', 'Cultista', {}],
  ['Fanatici in processione', 'citta strada', 'g', 'Cultista fanatico', 'Cultista Popolano', {Cultista: 'Penitente', Popolano: 'Fedele'}],
  ['Mercenari', 'strada citta monti', '', 'Veterano', 'Malvivente Guardia', {Malvivente: 'Mercenario', Guardia: 'Balestriere'}],
  ['Assassini su commissione', 'citta molo', 'n', 'Assassino', 'Spia', {Spia: 'Complice'}],
  ['Branco di lupi', 'foresta monti strada', '', 'Lupo feroce', 'Lupo', {'Lupo feroce': 'Capobranco'}],
  ['Cani randagi', 'citta fogne strada', '', 'Lupo feroce', 'Mastino', {Mastino: 'Cane randagio', 'Lupo feroce': 'Cane mostruoso'}],
  ['Cinghiali', 'foresta monti', 'g', 'Cinghiale gigante', 'Cinghiale', {}],
  ['Orso', 'foresta monti', '', '', 'Orso bruno', {}],
  ['Orsogufo', 'foresta', 'n', '', 'Orsogufo', {}],
  ['Ragni', 'foresta rovine fogne', '', 'Ragno gigante', 'Ragno lupo gigante', {}],
  ['Sciame di ratti', 'fogne citta molo', '', 'Topo gigante', 'Sciame di topi', {}],
  ['Vespe giganti', 'foresta strada', 'g', '', 'Vespa gigante', {}],
  ['Corvi', 'strada foresta monti', '', '', 'Sciame di corvi', {}],
  ['Pipistrelli', 'rovine fogne foresta', 'n', 'Pipistrello gigante', 'Sciame di pipistrelli', {}],
  ['Serpenti di palude', 'lago foresta', 'g', 'Serpente stritolatore gigante', 'Serpente velenoso gigante', {}],
  ['Rane giganti', 'lago', '', '', 'Rana gigante', {}],
  ['Coccodrilli', 'lago', '', 'Coccodrillo gigante', 'Coccodrillo', {}],
  ['Granchi giganti', 'lago molo', '', '', 'Granchio gigante', {}],
  ['Piovra', 'lago molo', '', '', 'Piovra gigante', {}],
  ['Lucci affamati', 'lago', '', '', 'Sciame di quipper', {'Sciame di quipper': 'Banco di lucci'}],
  ['Leoni di montagna', 'monti foresta', '', '', 'Pantera', {Pantera: 'Lince delle rocce'}],
  ['Grifoni', 'monti', 'g', '', 'Grifone', {}],
  ['Manticora', 'monti', '', '', 'Manticora', {}],
  ['Goblin', 'foresta monti rovine', 'n', 'Bugbear', 'Goblin', {}],
  ['Hobgoblin in marcia', 'strada monti', '', 'Bugbear', 'Hobgoblin', {}],
  ['Coboldi', 'rovine monti fogne', '', '', 'Coboldo', {}],
  ['Gnoll', 'strada monti foresta', '', '', 'Gnoll Iena', {}],
  ['Orchi', 'monti strada', '', '', 'Orco', {}],
  ['Ogre', 'monti foresta strada', '', '', 'Ogre', {}],
  ['Troll del ponte', 'lago strada monti', '', '', 'Troll', {}],
  ['Uomini lucertola', 'lago', '', '', 'Lucertoloide', {}],
  ['Merrow', 'lago', 'n', '', 'Merrow Sahuagin', {}],
  ['Megera del canneto', 'lago foresta', 'n', 'Megera verde', 'Rospo gigante', {}],
  ['Arpie', 'monti lago', '', '', 'Arpia', {}],
  ['Ettercap', 'foresta', '', 'Ettercap', 'Ragno gigante', {}],
  ['Lupi mannari', 'foresta strada', 'n', '', 'Lupo mannaro (forma ibrida)', {'Lupo mannaro (forma ibrida)': 'Lupo mannaro'}],
  ['Topi mannari', 'fogne citta', 'n', 'Topo mannaro (forma ibrida)', 'Topo gigante', {'Topo mannaro (forma ibrida)': 'Topo mannaro'}],
  ['Morti che camminano', 'rovine fogne lago', 'n', 'Zombi ogre', 'Zombi', {}],
  ['Scheletri', 'rovine', '', 'Scheletro di minotauro', 'Scheletro', {}],
  ['Annegati', 'lago molo', 'n', 'Wight', 'Zombi', {Zombi: 'Annegato', Wight: 'Annegato antico'}],
  ['Ghoul', 'rovine fogne citta', 'n', 'Ghast', 'Ghoul', {}],
  ['Ombre', 'rovine fogne', 'n', 'Spettro', 'Ombra', {}],
  ['Fuochi fatui', 'lago foresta', 'n', '', 'Fuoco fatuo', {}],
  ['Mummia', 'rovine', '', 'Mummia', 'Scheletro', {}],
  ['Armature vuote', 'rovine citta', '', 'Armatura animata', 'Spada volante', {}],
  ['Melme', 'fogne rovine', '', 'Cubo gelatinoso', 'Melma grigia', {}],
  ['Mimic', 'rovine citta', '', '', 'Mimic', {}],
  ['Imp', 'rovine citta', 'n', '', 'Imp Dretch', {}],
  ['Segugi infernali', 'rovine monti', 'n', '', 'Segugio infernale', {}],
  ['Gargoyle', 'citta rovine', 'n', '', 'Gargoyle', {}],
  ['Minotauro', 'rovine', '', '', 'Minotauro', {}],
  ['Basilisco', 'monti rovine', '', '', 'Basilisco', {}]
];
// che cosa sta succedendo: va bene per tutti, solo per chi parla e ragiona, solo per bestie e mostri, solo per i morti. Dopo la @ i luoghi dove ha senso
export const SITUAZIONI = {
  tutti: R(`Il posto è stretto: si passa uno alla volta. Chi sta dietro può solo tirare o lanciare.
C’è un rialzo da 2 metri: chi ci sta sopra ha mezza copertura.
Nebbia: oltre i 9 metri non si vede. I tiri da lontano hanno svantaggio. @molo lago strada foresta monti
Il terreno è viscido: chi Scatta fa una prova di Acrobazia CD 10, o cade prono.
C’è qualcosa che brucia. Ogni round il fuoco prende un altro metro e mezzo. @citta molo strada foresta rovine
Stavano dormendo: nel primo round la metà di loro si alza e basta.
Fuggono da qualcosa di peggio, e guardano alle spalle.
Piove forte: svantaggio alle prove di Percezione, e le torce si spengono. @citta molo lago strada foresta monti
Il pavimento non regge: dopo il terzo round, chi sta al centro fa un TS su Destrezza CD 12 o cade di sotto (1d6). @citta molo rovine fogne
L’acqua sale: ogni due round il terreno basso diventa difficile. @molo lago fogne rovine
L’unica luce è quella che porta il gruppo. @rovine fogne foresta`),
  gente: R(`Imboscata: sono nascosti. Chi ha la Percezione passiva più bassa della loro Furtività è sorpreso nel primo round.
Stanno dividendo un bottino e litigano. Il gruppo può sorprenderli, o ascoltare.
Uno di loro è ferito e gli altri hanno fretta. Se cade il più forte, scappano.
Sono di guardia e annoiati: al primo rumore uno corre a chiamare aiuto, che arriva dopo 1d4 round.
Tengono prigioniero qualcuno. Al terzo round, se perdono, gli mettono una lama alla gola.
Non vogliono combattere: vogliono una cosa che ha il gruppo. Se la ottengono, se ne vanno.
C’è gente intorno. Ogni incantesimo del Kaos in pubblico è un problema con l’Impero. @citta molo strada
Combattono fino a metà, poi trattano.
Uno conosce di vista un personaggio, e lo chiama per nome.
Hanno preparato una trappola: una rete (TS su Destrezza CD 12 o trattenuto) sul passaggio.
Stanno mangiando. Rovesciano il tavolo e lo usano come riparo. @citta molo strada rovine fogne
Un corno suona in lontananza: tra cinque round arriva qualcun altro, non si sa per chi.
Credono di avere davanti altre persone. Con due parole giuste si può evitare tutto.
Hanno una lanterna sola. Se si spegne, al buio sono nei guai anche loro.`),
  bestie: R(`Hanno fame. Se qualcuno butta loro da mangiare, la metà smette di combattere per 1d4 round.
Difendono la tana: chi si allontana non viene inseguito.
Stanno mangiando qualcuno. Forse respira ancora.
Arrivano da sotto, o da dietro: il primo round è una sorpresa per chi ha Percezione passiva sotto 13.
Puntano chi è rimasto più lontano dagli altri.
La luce viva li infastidisce: finché c’è una torcia vicina hanno svantaggio.
Sono in agitazione da giorni. Qualcosa li ha spinti fuori da dove stavano.
Al primo che cade gli altri arretrano, girano intorno, e tornano due round dopo.
Il sangue li eccita: vantaggio contro chi ha già perso metà dei punti ferita.
Uno porta un collare, o un marchio. Qualcuno li ha liberati apposta.`),
  morti: R(`Si muovono solo se qualcuno tocca quello che custodiscono.
Finché resta accesa la candela nera, il primo che cade si rialza dopo 1d4 round con 1 punto ferita.
Non inseguono oltre la soglia: qualcuno ha tracciato un segno per terra.
Ripetono sempre gli stessi gesti, e all’inizio non badano al gruppo.
Uno di loro ha addosso qualcosa che apparteneva a uno scomparso di Dorea.
Un simbolo sacro mostrato con decisione li fa esitare: perdono il primo turno.
Non fanno rumore. Li si vede quando sono già vicini.
Si fermano se nessuno si muove.`)
};
export const RARITA = ['comune', 'non comune', 'raro', 'molto raro'];
