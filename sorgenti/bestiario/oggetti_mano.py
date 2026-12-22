"""Quello che il documento non dà già pronto per oggetti.py: nomi inglesi (per la ricerca), una riga che dice che cosa fa, come si presenta a chi non lo conosce,
le pagine con le colonne mescolate e le tabelle. I numeri di MANO sono le righe del testo ripulito (oggetti.righe)."""
# nome | inglese | a chi serve (le lettere di generi.js) | che cosa fa | come si presenta. Quelli già in generi.js (MAGICI) hanno solo il nome inglese
VOCI = """
Ali del volo|Wings of Flying|T|Per 1 ora il mantello diventa un paio d’ali: voli a 18 metri. Poi riposa 1d12 ore.|Un mantello con una cucitura a forma d’ala
Ammazzadraghi|Dragon Slayer|M|+1; contro i draghi, 3d6 danni in più.|Una spada con una scaglia nel pomolo
Ammazzagiganti|Giant Slayer|M|+1; contro i giganti 2d6 danni in più, e cadono se falliscono un TS su Forza CD 15.|Una lama larga, con tacche alte un palmo
Ampolla di ferro|Iron Flask|I|Imprigiona una creatura di un altro piano (TS Saggezza CD 17). Liberata, obbedisce per 1 ora.|Una bottiglia di ferro con il tappo d’ottone, fredda
Amuleto anti-individuazione e localizzazione|Amulet of Proof against Detection and Location|T|Nessuna divinazione ti trova o ti spia.|Un amuleto opaco, che non riflette niente
Amuleto dei piani|Amulet of the Planes|I|Ti porta su un altro piano (prova di Intelligenza CD 15). Se sbagli, finisci dove capita.|Un amuleto con sei cerchi che girano
Anello accumula incantesimi|Ring of Spell Storing|I|Contiene fino a 5 livelli di incantesimi, che chi lo porta può lanciare.|Un anello che ronza quando è pieno
Anello dei tre desideri|Ring of Three Wishes|T|3 cariche: ognuna è un «desiderio».|Un anello con tre rubini
Anello del comando degli elementali|Ring of Elemental Command|I|Comanda gli elementali di un elemento e te ne dà i poteri. 5 cariche.|Un anello con una pietra che si muove
Anello della caduta morbida|Ring of Feather Falling|T|Cadi piano e non ti fai mai male.|Un anello leggerissimo
Anello della vista a raggi X|Ring of X-ray Vision|T|Per 1 minuto vedi attraverso i muri, fino a 9 metri. Riusarlo stanca.|Un anello con una lente al posto della pietra
Anello delle stelle cadenti|Ring of Shooting Stars|I|Di notte: luci, sfere di fulmini e stelle cadenti (5d4, TS Destrezza CD 15). 6 cariche.|Un anello scuro con punti che brillano solo all’aperto
Anello di evocazione del djinni|Ring of Djinni Summoning|T|Una volta al giorno chiama un djinni che ti obbedisce per 1 ora.|Un anello che soffia aria calda
Anello di influenza sugli animali|Ring of Animal Influence|T|3 cariche: «amicizia con gli animali», «paura» sulle bestie o «parlare con gli animali» (CD 13).|Un anello con denti di bestie diverse
Anello di invisibilità|Ring of Invisibility|F|Invisibile a volontà, finché non attacchi o lanci un incantesimo.|Un anello che si perde di vista facilmente
Anello di resistenza|Ring of Resistance|T|Resistenza a un tipo di danno, secondo la gemma.|Un anello con una gemma tiepida
Anello di rigenerazione|Ring of Regeneration|T|Recuperi 1d6 PF ogni 10 minuti, e le parti perdute ricrescono.|Un anello che sembra fatto d’osso vivo
Anello di telecinesi|Ring of Telekinesis|I|«Telecinesi» a volontà, ma solo sugli oggetti incustoditi.|Un anello che attira le monete sul tavolo
Anello rifletti incantesimo|Ring of Spell Turning|T|Vantaggio contro gli incantesimi diretti a te; con un 20 tornano a chi li ha lanciati.|Un anello lucido come uno specchio
Apparatus del Granchio|Apparatus of the Crab|T|Un barile che diventa un’aragosta di ferro da guidare, anche sott’acqua.|Un barile di ferro pesantissimo, sigillato
Arco del giuramento|Oathbow|D|Scegli un nemico giurato: vantaggio e 3d6 danni in più contro di lui, finché è vivo.|Un arco lungo che sussurra in Elfico
Arma +1, +2 o +3|Weapon, +1, +2, or +3|M|Bonus ai tiri per colpire e ai danni, secondo la rarità.|Un’arma che non prende mai ruggine
Armatura demoniaca|Demon Armor|A|+1 alla CA, artigli da 1d8, parli l’Abissale. È maledetta.|Un’armatura nera con due corna
Armatura +1, +2 o +3|Armor, +1, +2, or +3|A|Bonus alla CA, secondo la rarità.|Un’armatura con un sigillo consumato
Armatura a piastre della forma eterea|Plate Armor of Etherealness|A|Una volta al giorno passi nel Piano Etereo per 10 minuti.|Un’armatura che a tratti sembra vetro
Armatura completa nanica|Dwarven Plate|A|+2 alla CA, e con la reazione riduci di 3 metri le spinte.|Una corazza bassa e larga, di fattura nanica
Armatura dell'invulnerabilità|Armor of Invulnerability|A|Resistenza ai danni non magici; una volta al giorno, immunità per 10 minuti.|Una corazza senza un solo graffio
Armatura della resistenza|Armor of Resistance|A|Resistenza a un tipo di danno.|Un’armatura con un segno inciso sul petto
Armatura della vulnerabilità|Armor of Vulnerability|A|Resistenza a un tipo di colpi, ma è maledetta: sei vulnerabile agli altri due.|Una corazza bellissima, a poco prezzo
Ascia del berserker|Berserker Axe|P|+1 e 1 PF in più per livello. È maledetta: quando ti feriscono puoi perdere il controllo.|Un’ascia con il manico consumato dalle dita
Bacchetta dei fulmini|Wand of Lightning Bolts|I|7 cariche: «fulmine» (CD 15), più forte se ne usi di più.|Una bacchetta storta che pizzica le dita
Bacchetta dei segreti|Wand of Secrets|T|3 cariche: pulsa verso la porta segreta o la trappola più vicina, entro 9 metri.|Una bacchetta che trema vicino ai muri
Bacchetta del mago da guerra +1, +2 o +3|Wand of the War Mage, +1, +2, or +3|I|Bonus agli attacchi con incantesimo, e ignori mezza copertura.|Una bacchetta dritta come un righello
Bacchetta della metamorfosi|Wand of Polymorph|I|7 cariche: «metamorfosi» (CD 15).|Una bacchetta con la testa di un animale, ogni giorno diverso
Bacchetta della paralisi|Wand of Paralysis|I|7 cariche: un raggio blu che paralizza (TS Costituzione CD 15).|Una bacchetta azzurra e gelida
Bacchetta della ragnatela|Wand of Web|I|7 cariche: «ragnatela» (CD 15).|Una bacchetta sempre un po’ appiccicosa
Bacchetta delle meraviglie|Wand of Wonder|I|7 cariche: succede qualcosa a caso, dal fulmine alle farfalle.|Una bacchetta che sembra dipinta da un bambino
Bacchetta delle palle di fuoco|Wand of Fireballs|I|7 cariche: «palla di fuoco» (CD 15), più forte se ne usi di più.|Una bacchetta annerita fino a metà
Bacchetta di individuazione dei nemici|Wand of Enemy Detection|T|7 cariche: per 1 minuto senti in che direzione è il nemico più vicino, anche invisibile (18 metri).|Una bacchetta con un occhio chiuso
Bastone dei boschi|Staff of the Woodlands|N|+2, incantesimi dei boschi, e può diventare un albero. 10 cariche.|Un bastone con una foglia che non cade
Bastone dei magi|Staff of the Magi|W|+2, vantaggio contro gli incantesimi, li assorbe e ne lancia molti. 50 cariche.|Un bastone coperto di scritte fittissime
Bastone dei tuoni e fulmini|Staff of Thunder and Lightning|M|+2, e una volta al giorno ciascuno: fulmine, tuono, o tutti e due.|Un bastone con una spaccatura bruciata
Bastone del colpo possente|Staff of Striking|M|+3, e spendi fino a 3 cariche per 1d6 danni da forza ciascuna.|Un bastone ferrato, molto pesante
Bastone del deperimento|Staff of Withering|C|3 cariche: 2d10 danni necrotici in più, e il bersaglio s’indebolisce per 1 ora (TS Costituzione CD 15).|Un bastone grigio, secco come un osso
Bastone del fuoco|Staff of Fire|W|Resistenza al fuoco; «mani brucianti», «palla di fuoco» e «muro di fuoco». 10 cariche.|Un bastone rosso, tiepido
Bastone del gelo|Staff of Frost|W|Resistenza al freddo; «cono di freddo», «muro di ghiaccio» e altri. 10 cariche.|Un bastone coperto di brina
Bastone del potere|Staff of Power|W|+2 ad attacchi, CA, tiri salvezza e incantesimi, e ne lancia parecchi. 20 cariche.|Un bastone con un pomo di metallo che brilla
Bastone dello charme|Staff of Charming|C|«Charme su persone», «comando» e «comprensione dei linguaggi»; ti protegge dallo charme. 10 cariche.|Un bastone che tutti vogliono toccare
Bastone dello sciame di insetti|Staff of Swarming Insects|C|Incantesimi di insetti, o una nube che ti nasconde. 10 cariche.|Un bastone pieno di buchi minuscoli, che ronza
Biglia di forza|Bead of Force|T|Lanciata, 5d4 danni da forza (TS Destrezza CD 15), e chi fallisce resta chiuso in una sfera.|Una biglia nera, pesante il doppio del dovuto
Boccia del comando degli elementali dell'acqua|Bowl of Commanding Water Elementals|I|Piena d’acqua, una volta al giorno evoca un elementale dell’acqua.|Una ciotola blu con onde incise
Borsa dei fagioli magici|Bag of Beans|T|Fagioli che piantati fanno nascere di tutto. Gettati, esplodono.|Un sacchetto con qualche fagiolo secco
Borsa divorante|Bag of Devouring|T|Sembra una borsa conservante. È la bocca di qualcosa, e ha fame.|Una borsa di tela, vuota, che pesa troppo
Bottiglia dell'efreeti|Efreeti Bottle|T|Ne esce un efreeti: ti attacca, ti serve per 1 ora al giorno o ti concede tre desideri.|Una bottiglia d’ottone, calda, che fuma
Bracciali della difesa|Bracers of Defense|W|+2 alla CA, se non porti armatura né scudo.|Bracciali sottili con uno scudo inciso
Braciere del comando degli elementali del fuoco|Brazier of Commanding Fire Elementals|I|Acceso, una volta al giorno evoca un elementale del fuoco.|Un braciere d’ottone annerito
Buco portatile|Portable Hole|T|Un telo che, steso, diventa un pozzo profondo 3 metri. Ripiegato, sta in tasca.|Un fazzoletto di stoffa nera come la notte
Campana dell'apertura|Chime of Opening|F|Dieci rintocchi: ognuno apre una serratura o un chiavistello entro 36 metri.|Un tubo di metallo che canta da solo
Candela dell'invocazione|Candle of Invocation|C|Chi ne condivide l’allineamento ha vantaggio a tutto finché arde. Oppure apre un «portale».|Una candela lunga, con il simbolo di un dio
Cappa del saltimbanco|Cape of the Mountebank|T|Una volta al giorno «porta dimensionale», lasciando una nuvola di fumo.|Una cappa che odora di zolfo
Cappello del camuffamento|Hat of Disguise|F|«Camuffare se stesso» a volontà.|Un cappello che sta bene a tutti
Cintura della forza dei giganti|Belt of Giant Strength|M|La tua Forza diventa 21, 23, 25, 27 o 29, secondo il gigante.|Una cintura larga due mani
Cintura nanica|Belt of Dwarvenkind|T|+2 Costituzione, scurovisione, resistenza al veleno. E la barba cresce.|Una cintura con la fibbia a forma di incudine
Colla meravigliosa|Sovereign Glue|T|Unisce due cose per sempre. La scioglie solo il solvente universale.|Un barattolo bianco che non si lascia posare
Collana dell'adattamento|Necklace of Adaptation|T|Respiri ovunque, con vantaggio contro gas e vapori.|Una collana con un piccolo soffietto
Collana delle palle di fuoco|Necklace of Fireballs|T|Ogni perla lanciata è una «palla di fuoco» (CD 15).|Una collana di perle rosse, calde
Collana di grani di preghiera|Necklace of Prayer Beads|C|Perle magiche: ognuna lancia un incantesimo sacro al giorno.|Un rosario con qualche grano diverso dagli altri
Corazza di scaglie di drago|Dragon Scale Mail|A|+1 alla CA, resistenza a un tipo di danno, vantaggio contro paura e soffio dei draghi.|Una corazza di scaglie vere
Corda intralciante|Rope of Entanglement|T|La corda afferra una creatura entro 6 metri (TS Destrezza CD 15, o trattenuta).|Una corda arrotolata che si stringe da sola
Corno del Valhalla|Horn of Valhalla|M|Chiama guerrieri spettrali per 1 ora. Una volta ogni 7 giorni.|Un corno da guerra con volti incisi
Corno della distruzione|Horn of Blasting|T|Un cono di tuono da 5d6 (TS Costituzione CD 15). Può esplodere in mano.|Un corno con una crepa
Cubo dei portali|Cubic Gate|I|3 cariche: apre portali verso sei piani diversi.|Un cubo che vibra, con sei simboli
Cubo di forza|Cube of Force|T|36 cariche: una barriera attorno a te, che ferma quello che vuoi.|Un cubetto con un segno per faccia
Difensiva|Defender|M|+3, che a ogni turno puoi spostare in parte sulla CA.|Una spada con l’elsa a forma di scudo
Elmo del teletrasporto|Helm of Teleportation|T|3 cariche: «teletrasporto».|Un elmo che non si trova mai dove lo si è lasciato
Elmo della luminosità|Helm of Brilliance|T|Gemme che lanciano luce, fuoco e spruzzi prismatici; resistenza al fuoco.|Un elmo incrostato di gemme
Elmo della telepatia|Helm of Telepathy|T|«Individuazione dei pensieri» (CD 13), parli nella mente e una volta al giorno «suggestione».|Un elmo che fischia piano nelle orecchie
Faretra efficiente|Efficient Quiver|D|Tre scomparti capienti: 60 frecce, 18 giavellotti, 6 archi. Pesa sempre 1 kg.|Una faretra che non si riempie mai
Fasce metalliche del legame|Iron Bands of Binding|T|La sfera si apre e trattiene una creatura. Prova di Forza CD 20 per spezzarla.|Una palla di ferro arrugginita
Ferri della velocità|Horseshoes of Speed|T|Quattro ferri: il cavallo corre 9 metri in più.|Quattro ferri di cavallo lucidi
Ferri dello zefiro|Horseshoes of a Zephyr|T|Quattro ferri: il cavallo cammina anche sull’acqua e non lascia tracce.|Quattro ferri di cavallo che non toccano il tavolo
Flauto dei topi|Pipes of the Sewers|T|3 cariche: chiama sciami di topi, che puoi convincere a obbedirti.|Un flauto rosicchiato
Fortezza istantanea|Instant Fortress|T|Un cubetto che diventa una torre di adamantio alta 9 metri.|Un cubo di metallo con una porticina incisa
Freccia assassina|Arrow of Slaying|D|6d10 danni in più contro un tipo di creatura (TS Costituzione CD 17, metà). Un colpo solo.|Una freccia nera con un nome sull’asta
Gemma della luminosità|Gem of Brightness|T|50 cariche: fa luce, acceca uno, o acceca tutti in un cono (CD 15).|Un prisma che trattiene il sole
Gemma della visione|Gem of Seeing|T|3 cariche: per 10 minuti vedi le cose come sono davvero, fino a 36 metri.|Una gemma limpida, che a guardarci dentro gira la testa
Gemma elementale|Elemental Gem|T|Rotta, evoca un elementale. Una volta sola.|Una gemma con dentro qualcosa che si muove
Guanti del nuotare e scalare|Gloves of Swimming and Climbing|T|Nuotare e scalare non ti rallentano, e +5 alle prove di Atletica per farlo.|Guanti ruvidi, che si attaccano a tutto
Incensiere del controllo degli elementali dell'aria|Censer of Controlling Air Elementals|I|Con l’incenso acceso, una volta al giorno evoca un elementale dell’aria.|Un incensiere che dondola senza vento
Lama della fortuna|Luck Blade|M|+1 anche ai tiri salvezza, una volta al giorno ritiri un dado, e può contenere dei «desideri».|Una spada con un quadrifoglio sull’elsa
Lenti della visione dettagliata|Eyes of Minute Seeing|T|Da vicino vedi i dettagli più fini: vantaggio alle prove di Indagare.|Due lenti spesse
Lenti dello charme|Eyes of Charming|T|3 cariche: «charme su persone» con lo sguardo (CD 13).|Due lenti di un colore che cambia
Lingua di fiamme|Flame Tongue|P|Si accende con una parola: 2d6 danni da fuoco in più a ogni colpo.|Una spada con la lama annerita
Manette dimensionali|Dimensional Shackles|T|Chi le porta non può teletrasportarsi né cambiare piano.|Un paio di manette coperte di rune
Mantello dell'aracnide|Cloak of Arachnida|T|Resistenza al veleno, cammini sui muri, le ragnatele non ti fermano, e lanci «ragnatela».|Un mantello di seta nera, finissima
Mantello della resistenza agli incantesimi|Mantle of Spell Resistance|T|Vantaggio ai tiri salvezza contro gli incantesimi.|Un mantello su cui la luce scivola via
Manuale dei golem|Manual of Golems|I|Insegna a costruire un golem, con molto tempo e una fortuna in oro.|Un tomo pesante, con schizzi di corpi
Manuale dell'esercizio fisico|Manual of Gainful Exercise|M|48 ore di studio in 6 giorni: +2 Forza, anche oltre il massimo.|Un libro consumato, pieno di figure
Manuale della salute|Manual of Bodily Health|T|48 ore di studio in 6 giorni: +2 Costituzione, anche oltre il massimo.|Un libro che odora di erbe
Manuale della velocità di azione|Manual of Quickness of Action|T|48 ore di studio in 6 giorni: +2 Destrezza, anche oltre il massimo.|Un libro le cui pagine si girano da sole
Martello dei fulmini|Hammer of Thunderbolts|P|+1; con la cintura dei giganti e i guanti orcheschi può uccidere i giganti. 5 cariche: lanciato, rimbomba.|Un maglio che fa rizzare i capelli
Mazzo delle meraviglie|Deck of Many Things|T|Ogni carta pescata cambia la vita a qualcuno. Spesso in peggio.|Una scatola con tredici carte d’avorio
Munizione +1, +2 o +3|Ammunition, +1, +2, or +3|D|Bonus per colpire e ai danni. Dopo aver colpito perde la magia.|Una freccia dalle alette nere
Olio dell'affilatura|Oil of Sharpness|M|Per 1 ora un’arma da taglio o da punta ha +3.|Un olio denso con dentro schegge d’argento
Olio della forma eterea|Oil of Etherealness|T|Chi se ne copre passa nel Piano Etereo per 1 ora.|Un olio grigio che evapora in bolle
Pantofole del ragno|Slippers of Spider Climbing|F|Cammini su muri e soffitti con le mani libere.|Un paio di pantofole leggere, che non cadono
Pergamena magica|Spell Scroll|I|Contiene un incantesimo: chi lo ha nella sua lista lo legge e lo lancia, poi si polverizza.|Una pergamena arrotolata, sigillata
Pietra del controllo degli elementali della terra|Stone of Controlling Earth Elementals|I|Appoggiata a terra, una volta al giorno evoca un elementale della terra.|Un sasso con un volto appena accennato
Pietra della buona fortuna|Stone of Good Luck (Luckstone)
Pietra di Ioun|Ioun Stone|T|Una pietra che ti gira attorno alla testa. Ce n’è di molti tipi, ognuna con il suo beneficio.|Una piccola pietra che non vuole stare ferma
Pigmenti meravigliosi|Marvelous Pigments|T|Quello che dipingi diventa vero: porte, pozzi, oggetti di poco valore.|Una scatola di colori che non si asciugano mai
Piuma magica|Feather Token|T|Un solo uso: diventa un albero, un’ancora, una barca, una frusta, un uccello o un ventaglio.|Una piuma piccola e perfetta
Polvere dello starnuto e del soffocamento|Dust of Sneezing and Choking|T|Tutti entro 9 metri starnutiscono e soffocano (TS Costituzione CD 15). Anche tu.|Un pacchetto di sabbia finissima
Polvere prosciugante|Dust of Dryness|T|Un pizzico chiude in una biglia un cubo d’acqua di 4,5 metri di lato.|Un pacchetto di polvere bianca
Pozione del respirare sott'acqua|Potion of Water Breathing|T|Respiri sott’acqua per 1 ora.|Verde torbido, con una bolla a forma di medusa
Pozione della forza dei giganti|Potion of Giant Strength|M|Per 1 ora la tua Forza diventa 21, 23, 25, 27 o 29, secondo il gigante.|Trasparente, con dentro una scheggia d’unghia
Pozione di amicizia con gli animali|Potion of Animal Friendship|T|Per 1 ora lanci «amicizia con gli animali» (CD 13) a volontà.|Un liquido melmoso, con dentro piccole cose
Pozione di chiaroveggenza|Potion of Clairvoyance|T|L’effetto di «chiaroveggenza».|Un liquido giallo con un occhio che galleggia
Pozione di guarigione|Potion of Healing|T|Recuperi 2d4 + 2 PF. Le più rare: 4d4 + 4, 8d4 + 8, 10d4 + 20.|Un liquido rosso che luccica se lo si agita
Pozione di lettura della mente|Potion of Mind Reading|T|L’effetto di «individuazione dei pensieri» (CD 13).|Viola e densa, con una nuvola rosa
Pozione di velocità|Potion of Speed|M|«Velocità» per 1 minuto, senza concentrarti.|Gialla, striata di nero, che gira da sola
Pozione velenosa|Potion of Poison|T|Sembra una pozione di guarigione. 3d6 danni da veleno e avvelenato (TS Costituzione CD 13).|Un liquido rosso che luccica se lo si agita
Pozzo dei mondi|Well of Many Worlds|I|Un telo che si apre su un altro mondo. Quale, lo decide il master.|Un fazzoletto di stoffa nera come la notte
Pugnale avvelenato|Dagger of Venom|F|+1. Una volta al giorno la lama si copre di veleno: TS Costituzione CD 15 o 2d10 danni e avvelenato.|Un pugnale con una scanalatura nera
Sacro vendicatore|Holy Avenger|L|+3, 2d10 danni radiosi in più contro immondi e non morti, e un’aura che protegge dagli incantesimi.|Una spada che non fa ombra
Scarabeo di protezione|Scarab of Protection|T|Vantaggio contro gli incantesimi; 12 cariche contro necromanzia e non morti.|Uno scarabeo d’oro che sembra dormire
Scimitarra della velocità|Scimitar of Speed|M|+2, e un attacco in più ogni turno con l’azione bonus.|Una scimitarra che fischia
Scopa volante|Broom of Flying|T|Voli a 15 metri; porta fino a 200 kg e torna se la chiami.|Una scopa vecchia, che non spazza bene
Scudo +1, +2 o +3|Shield, +1, +2, or +3|S|Bonus alla CA, oltre a quello dello scudo.|Uno scudo senza un graffio
Scudo animato|Animated Shield|P|Fluttua e ti protegge da solo per 1 minuto, lasciandoti le mani libere.|Uno scudo che pesa meno di quanto dovrebbe
Scudo anti-incantesimi|Spellguard Shield|S|Vantaggio ai TS contro la magia, e gli attacchi con incantesimo contro di te hanno svantaggio.|Uno scudo coperto di vetro scuro
Sfera annientatrice|Sphere of Annihilation|I|Un buco nel mondo: distrugge quello che tocca (4d10 danni). Si comanda con la mente.|Una sfera nera, ferma a mezz’aria
Sfera di cristallo|Crystal Ball|I|«Scrutare» (CD 17). Le versioni leggendarie leggono i pensieri o vedono il vero.|Una sfera di cristallo velata
Solvente universale|Universal Solvent|T|Scioglie qualunque colla, anche quella meravigliosa.|Una boccetta di liquido lattiginoso
Spada affilata|Sword of Sharpness|P|Danno massimo contro gli oggetti; con un 20 fa molto più male e può tagliare un arto.|Una spada che taglia il fodero
Spada danzante|Dancing Sword|M|La lanci in aria e combatte da sola, fino a quattro attacchi.|Una spada che vibra se c’è musica
Spada Ruba nove vite|Nine Lives Stealer|P|+2; con un 20, chi ha meno di 100 PF può morire sul colpo (TS Costituzione CD 15).|Una spada con nove tacche, alcune riempite
Spada vorpal|Vorpal Sword|P|+3, ignora la resistenza ai tagli; con un 20 taglia la testa.|Una spada senza fodero: li ha tagliati tutti
Spadone del gelo|Frost Brand|P|1d6 danni da freddo in più, resistenza al fuoco, e spegne le fiamme attorno.|Una spada con la lama appannata
Specchio imprigionante|Mirror of Life Trapping|T|Chi vi si specchia può restarci chiuso dentro (TS Carisma CD 15). Dodici celle.|Uno specchio in cui si intravedono altre persone
Statuina del potere meraviglioso|Figurine of Wondrous Power|T|Una statuina che diventa un animale vero ai tuoi ordini. Ce n’è di molti tipi.|Una statuina d’animale, fatta benissimo
Stivali della levitazione|Boots of Levitation|T|«Levitazione» su di te, a volontà.|Stivali che lasciano impronte leggere
Talismano del bene puro|Talisman of Pure Good|C|7 cariche: +2 agli attacchi con incantesimo, e inghiotte i malvagi. Brucia chi non è buono.|Un simbolo sacro che scalda le mani
Talismano del male estremo|Talisman of Ultimate Evil|N|6 cariche: come il talismano del bene puro, ma al servizio del male.|Un simbolo rovesciato, gelido
Talismano della sfera|Talisman of the Sphere|I|Rende più facile comandare la sfera annientatrice.|Un cerchio di metallo nero, vuoto al centro
Tappeto volante|Carpet of Flying|T|Vola ai tuoi ordini, con 100–400 kg di carico.|Un tappeto che si arrotola da solo
Tomo del comando e dell'influenza|Tome of Leadership and Influence|W|48 ore di studio in 6 giorni: +2 Carisma, anche oltre il massimo.|Un libro che sembra guardare chi lo legge
Tomo del nitido pensiero|Tome of Clear Thought|I|48 ore di studio in 6 giorni: +2 Intelligenza, anche oltre il massimo.|Un libro di enigmi, senza soluzioni
Tomo della comprensione|Tome of Understanding|C|48 ore di studio in 6 giorni: +2 Saggezza, anche oltre il massimo.|Un libro con metà delle pagine bianche
Tridente del comando dei pesci|Trident of Fish Command|M|3 cariche: «dominare bestie» (CD 15) su chi nuota.|Un tridente incrostato di sale
Tunica degli oggetti utili|Robe of Useful Items|T|Ogni toppa staccata diventa l’oggetto che raffigura: corda, scala, cavallo, fossa…|Una tunica piena di toppe
Tunica dei colori scintillanti|Robe of Scintillating Colors|T|3 cariche: chi ti attacca ha svantaggio, e chi ti vede può restare stordito.|Una tunica con troppi colori
Tunica dell'arcimago|Robe of the Archmagi|W|CA 15 + Destrezza, vantaggio contro la magia, +2 alla CD e agli attacchi dei tuoi incantesimi.|Una tunica ricamata d’argento
Tunica delle stelle|Robe of Stars|T|+1 ai tiri salvezza, sei stelle che diventano «dardi incantati», e si entra nel Piano Astrale.|Una tunica blu notte con sei stelle
Unguento rigenerativo|Restorative Ointment|T|1d4 + 1 dosi: ognuna cura 2d8 + 2 PF, il veleno e le malattie.|Un vasetto di unguento profumato
Ventaglio|Wind Fan|T|«Folata di vento» (CD 13). Se lo usi troppo può strapparsi.|Un ventaglio che muove anche le tende lontane
Verga dell'allerta|Rod of Alertness|T|Vantaggio a Percezione e iniziativa; individua magia e nemici; una luce che dà +1 alla CA e ai TS.|Una verga con la testa flangiata
Verga dell'assorbimento|Rod of Absorption|I|Assorbe gli incantesimi diretti a te e li ridà come slot. 50 livelli in tutto.|Una verga che sembra bere la luce
Verga della potenza divina|Rod of Lordly Might|M|Una mazza +3 con sei pulsanti (spada, ascia, lancia, scala, ariete, bussola) e tre poteri.|Una mazza con sei pulsanti sull’asta
Verga della sicurezza|Rod of Security|T|Porta fino a 200 persone in un paradiso dove si guarisce. Una volta ogni 10 giorni.|Una verga bianca, che mette tranquillità
Verga della sovranità|Rod of Rulership|T|Chi vuoi entro 36 metri ti obbedisce per 8 ore (TS Saggezza CD 15).|Uno scettro con un volto consumato
Zainetto pratico|Handy Haversack|T|Uno zaino molto capiente: quello che cerchi è sempre in cima. Pesa 2,5 kg.|Uno zaino con due tasche laterali
Amuleto della salute|Amulet of Health
Anello del calore|Ring of Warmth
Anello del camminare sull'acqua|Ring of Water Walking
Anello del nuotare|Ring of Swimming
Anello del saltare|Ring of Jumping
Anello dell'ariete|Ring of the Ram
Anello della libertà di azione|Ring of Free Action
Anello di eludere|Ring of Evasion
Anello di protezione|Ring of Protection
Anello di scudo mentale|Ring of Mind Shielding
Arma spietata|Vicious Weapon
Armatura adamantina|Adamantine Armor
Armatura di cuoio borchiato incantata|Glamoured Studded Leather Armor
Armatura in Mithral|Mithral Armor
Bacchetta del legame|Wand of Binding
Bacchetta della paura|Wand of Fear
Bacchetta di individuazione del magico|Wand of Magic Detection
Bacchetta di missili magici|Wand of Magic Missiles
Barca pieghevole|Folding Boat
Bastone del pitone|Staff of the Python
Bastone della guarigione|Staff of Healing
Borsa conservante|Bag of Holding
Borsa dei trucchi|Bag of Tricks
Bottiglia del fumo perenne|Eversmoking Bottle
Bracciali dell'arciere|Bracers of Archery
Caraffa dell'acqua eterna|Decanter of Endless Water
Corda per scalare|Rope of Climbing
Diadema incandescente|Circlet of Blasting
Elmo della comprensione dei linguaggi|Helm of Comprehending Languages
Fascia dell'intelletto|Headband of Intellect
Fermaglio dello scudo|Brooch of Shielding
Filtro d'amore|Philter of Love
Flauto incantatore|Pipes of Haunting
Giaco di maglia elfico|Elven Chain
Giavellotto del fulmine|Javelin of Lightning
Guanti catturaproiettili|Gloves of Missile Snaring
Guanti del potere orchesco|Gauntlets of Ogre Power
Lama del sole|Sun Blade
Lanterna della rivelazione|Lantern of Revealing
Lenti dell'aquila|Eyes of the Eagle
Mantello del pipistrello|Cloak of the Bat
Mantello della manta|Cloak of the Manta Ray
Mantello della protezione|Cloak of Protection
Mantello distorcente|Cloak of Displacement
Mantello elfico|Cloak of Elvenkind
Martello nanico da lancio|Dwarven Thrower
Mazza del terrore|Mace of Terror
Mazza della distruzione|Mace of Disruption
Mazza della punizione|Mace of Smiting
Mazzo delle illusioni|Deck of Illusions
Medaglione dei pensieri|Medallion of Thoughts
Occhiali della Notte|Goggles of Night
Olio della scivolosità|Oil of Slipperiness
Perla del potere|Pearl of Power
Polvere dell'invisibilità|Dust of Disappearance
Pozione della forma gassosa|Potion of Gaseous Form
Pozione dell'invisibilità|Potion of Invisibility
Pozione di crescita|Potion of Growth
Pozione di diminuzione|Potion of Diminution
Pozione di eroismo|Potion of Heroism
Pozione di resistenza|Potion of Resistance
Pozione di scalare|Potion of Climbing
Pozione di volare|Potion of Flying
Scudo attiraproiettili|Shield of Missile Attraction
Scudo catturafrecce|Arrow-Catching Shield
Spada del ferimento|Sword of Wounding
Spada del furto vitale|Sword of Life Stealing
Stivali alati|Winged Boots
Stivali della velocità|Boots of Speed
Stivali dell'inverno|Boots of the Winterlands
Stivali elfici|Boots of Elvenkind
Stivali molleggiati|Boots of Striding and Springing
Talismano della rimarginazione|Periapt of Wound Closure
Talismano della salute|Periapt of Health
Talismano di prova contro il veleno|Periapt of Proof against Poison
Tunica degli occhi|Robe of Eyes
Verga inamovibile|Immovable Rod
"""
# pagine con le colonne mescolate: nome -> (riga del tipo, righe del testo)
MANO = {
"Sfera annientatrice": (5075, "5076-5112"), "Difensiva": (2841, "2843-2855"), "Ampolla di ferro": (43, "44-75"), "Anello di protezione": (492, "493-494"), "Olio della scivolosità": (4165, "4166-4180"),
"Bastone dei magi": (1422, "1424-1487"), "Bastone del potere": (1643, "1645-1696"), "Bottiglia dell'efreeti": (2136, "2137-2144"), "Ventaglio": (5992, "5993-6000"),
"Amuleto dei piani": (154, "136-147"), "Anello dei tre desideri": (194, "149-152"), "Anello di scudo mentale": (583, "584-585 496-513"),
"Anello di resistenza": (519, "523-526"), "Anello di telecinesi": (521, "528-531"), "Apparatus del Granchio": (604, "605-648"),
"Armatura della resistenza": (844, "846-848"), "Bacchetta dei segreti": (1022, "998-1004"), "Bacchetta della paralisi": (1069, "1006-1020"),
"Bacchetta della ragnatela": (1123, "1110-1118"), "Bacchetta delle meraviglie": (1130, "1131-1151"), "Borsa dei fagioli magici": (1865, "1867-1884"),
"Borsa dei trucchi": (1984, "1985-2007"), "Candela dell'invocazione": (2259, "2260-2266 2289-2311"),
"Cappello del camuffamento": (2336, "2350-2353"), "Cintura della forza dei giganti": (2333, "2338-2348"),
"Caraffa dell'acqua eterna": (2359, "2363-2372 2379-2393"), "Cintura nanica": (2361, "2374-2375 2416-2431"),
"Collana di grani di preghiera": (2478, "2480-2495"), "Corazza di scaglie di drago": (2527, "2529-2547"),
"Corno del Valhalla": (2635, "2637-2650 2689-2693"), "Cubo di forza": (2740, "2741-2765 2810-2813"),
"Elmo della luminosità": (2904, "2880-2886 2906-2945"), "Elmo della telepatia": (2947, "2888-2902"),
"Gemma elementale": (3238, "3239-3244"), "Lingua di fiamme": (3456, "3439-3448"), "Mantello della manta": (3497, "3450-3454"),
"Manuale dei golem": (3567, "3568-3576 3601-3613"), "Mazzo delle illusioni": (3759, "3760-3795"),
"Mazzo delle meraviglie": (3868, "3869-3892 3940-4048 4091-4118"), "Olio dell'affilatura": (4224, "4203-4209"),
"Pergamena magica": (4241, "4242-4251 4182-4197 4291-4300"), "Piuma magica": (4498, "4499-4502 4523-4591"),
"Pozione del respirare sott'acqua": (4672, "4659-4662"), "Pozione di amicizia con gli animali": (4730, "4664-4670"),
"Pozione della forza dei giganti": (4685, "4687-4697"), "Pozione di guarigione": (4795, "4783-4788"), "Pozione di velocità": (4797, "4790-4793"),
"Pozione di resistenza": (4828, "4830-4833"), "Pugnale avvelenato": (4947, "4929-4940"), "Scimitarra della velocità": (4987, "4942-4945"),
"Statuina del potere meraviglioso": (5378, "5380-5497 5527-5542"), "Tappeto volante": (5722, "5723-5730 5757-5759"),
"Tunica degli oggetti utili": (5846, "5847-5864"), "Verga dell'allerta": (6169, "6091-6115"), "Verga della sicurezza": (6089, "6119-6150"),
"Verga della sovranità": (6152, "6153-6165"), "Verga dell'assorbimento": (6254, "6178-6212"), "Zainetto pratico": (6272, "6214-6252")}
DANNI = ["Acido", "Forza", "Freddo", "Fulmine", "Fuoco", "Necrotico", "Psichico", "Radioso", "Tuono", "Veleno"]
D10 = [[str(i + 1), d] for i, d in enumerate(DANNI)]
# tabelle: nome -> [(titolo, [intestazioni], righe)]. Una riga «@inizio delle parole» prende il testo del documento da lì alla riga dopo
COLPO = ("Colpo del castigo", ["Distanza dall’origine", "Danni"], [["3 m o meno", "8 × le cariche nel bastone"], ["Più di 3 m, fino a 6", "6 × le cariche nel bastone"], ["Più di 6 m, fino a 9", "4 × le cariche nel bastone"]])
TAB = {
"Bastone dei magi": [COLPO], "Bastone del potere": [COLPO],
"Sfera annientatrice": [("", ["d100", "Risultato"], [r.split("|") for r in "01–50|@La sfera è distrutta;51–85|@La sfera si muove;86–00|@Uno squarcio".split(";")], "5118-5125")],
"Bottiglia dell'efreeti": [("", ["d100", "Effetto"], [r.split("|") for r in "01–10|@L'efreeti attacca;11–90|@L'efreeti serve;91–00|@L'efreeti può lanciare".split(";")], "2152-2166")],
"Ampolla di ferro": [("", ["d100", "Contenuto"], [r.split("|") for r in "1–50|Vuota;51–53|Cacciatore invisibile;54–57|Demone (tipo 1);58–61|Demone (tipo 2);62–65|Demone (tipo 3);66–67|Demone (tipo 4);68|Demone (tipo 5);69|Demone (tipo 6);70|Deva;71–72|Diavolo (maggiore);73–76|Diavolo (minore);77–78|Djinni;79–80|Efreeti;81–86|Elementale (qualsiasi);87–90|Megera notturna;91|Planetar;92–95|Salamandra;96|Solar;97–99|Succube/incubo;100|Xorn".split(";")])],
"Anello di resistenza": [("", ["d10", "Danno", "Gemma"], [a + [g] for a, g in zip(D10, "Perla Zaffiro Tormalina Citrino Granato Giaietto Giada Topazio Spinello Ametista".split())])],
"Armatura della resistenza": [("", ["d10", "Danno"], D10)], "Pozione di resistenza": [("", ["d10", "Danno"], D10)],
"Apparatus del Granchio": [("Leve", ["Leva", "Su", "Giù"], [
 ["1", "Le zampe e la coda si estendono: l’Apparatus può camminare e nuotare.", "Le zampe e la coda si ritirano: velocità 0, e nessun bonus alla velocità."],
 ["2", "La saracinesca dell’oblò anteriore si apre.", "La saracinesca dell’oblò anteriore si chiude."],
 ["3", "Le saracinesche degli oblò laterali si aprono (due per lato).", "Le saracinesche degli oblò laterali si chiudono (due per lato)."],
 ["4", "Dalla zona anteriore si estendono due chele.", "Le chele si ritraggono."],
 ["5", "Ogni chela estesa attacca: +8 per colpire, portata 1,5 m, 7 (2d6) danni contundenti.", "Ogni chela estesa attacca: +8 per colpire, portata 1,5 m; il bersaglio è afferrato (CD 15 per sfuggire)."],
 ["6", "L’Apparatus cammina o nuota in avanti.", "L’Apparatus cammina o nuota all’indietro."],
 ["7", "Si gira di 90 gradi verso sinistra.", "Si gira di 90 gradi verso destra."],
 ["8", "Strutture simili a occhi proiettano luce intensa per 9 metri e fioca per altri 9.", "Le luci si spengono."],
 ["9", "Si immerge di 6 metri.", "Risale di 6 metri."], ["10", "Lo sportello posteriore si sblocca e si apre.", "Lo sportello posteriore si chiude e sigilla l’abitacolo."]])],
"Bacchetta delle meraviglie": [("", ["d100", "Effetto"], [r.split("|") for r in "01–05|@Il personaggio lancia lentezza;06–10|@Il personaggio lancia luminescenza;11–15|@Il personaggio è stordito;16–20|@Il personaggio lancia folata;21–25|@Il personaggio lancia individuazione;26–30|@Il personaggio lancia nube;31–33|@Una fitta pioggia;34–36|@Un animale compare;37–46|@Il personaggio lancia fulmine;47–49|@Una nube di 600;50–53|@Il personaggio ingrandisce;54–58|@Il personaggio lancia oscurità;59–62|@Dal terreno spunta;63–65|@Un oggetto a scelta;66–69|@Il personaggio si restringe;70–79|@Il personaggio lancia palla;80–84|@Il personaggio lancia invisibilità;85–87|@Sul bersaglio cresce;88–90|@La punta della bacchetta;91–95|@Un'esplosione;96–97|@La pelle del bersaglio;98–00|@Se il personaggio ha scelto una creatura".split(";")], "1163-1178 1195-1248 1259-1278")],
"Borsa dei fagioli magici": [("", ["d100", "Effetto"], [r.split("|") for r in "01|@Spuntano 5d4;02–10|@Scaturisce;11–20|@Spunta un treant;21–30|@Dal terreno emerge una statua;31–40|@Dal terreno si sprigiona;41–50|@Spuntano dal terreno;51–60|@1d4 + 8 rospi;61–70|@Un bulette;71–80|@Dal terreno cresce un albero;81–90|@Dal terreno spunta un nido;91–99|@Una piramide;00|@Dal terreno si innalza".split(";")], "1897-1926 1944-1981")],
"Borsa dei trucchi": [("Tira un d8 secondo il colore", ["d8", "Grigia", "Ruggine", "Marrone"], [list(x) for x in zip("12345678", "Faina,Topo gigante,Tasso,Cinghiale,Pantera,Tasso gigante,Lupo feroce,Alce gigante".split(","), "Topo,Gufo,Mastino,Capra,Capra gigante,Cinghiale gigante,Leone,Orso bruno".split(","), "Sciacallo,Gorilla,Babbuino,Beccoaguzzo,Orso nero,Faina gigante,Iena gigante,Tigre".split(","))])],
"Candela dell'invocazione": [("", ["d20", "Allineamento"], [r.split("|") for r in "1–2|Caotico malvagio;3–4|Caotico neutrale;5–7|Caotico buono;8–9|Neutrale malvagio;10–11|Neutrale;12–13|Neutrale buono;14–15|Legale malvagio;16–17|Legale neutrale;18–20|Legale buono".split(";")])],
"Cintura della forza dei giganti": [("", ["Giganti", "Forza", "Rarità"], [r.split("|") for r in "Delle colline|21|Rara;Delle pietre o del gelo|23|Molto rara;Del fuoco|25|Molto rara;Delle nuvole|27|Leggendaria;Delle tempeste|29|Leggendaria".split(";")])],
"Pozione della forza dei giganti": [("", ["Giganti", "Forza", "Rarità"], [r.split("|") for r in "Delle colline|21|Non comune;Del gelo o delle pietre|23|Rara;Del fuoco|25|Rara;Delle nuvole|27|Molto rara;Delle tempeste|29|Leggendaria".split(";")])],
"Collana di grani di preghiera": [("", ["d20", "Perla", "Incantesimo"], [r.split("|") for r in "1–6|della benedizione|Benedizione;7–12|della guarigione|Cura ferite (2° livello) o ristorare inferiore;13–16|del favore|Ristorare superiore;17–18|della punizione|Punizione marchiante;19|dell’evocazione|Alleato planare;20|del camminare nel vento|Camminare nel vento".split(";")])],
"Corazza di scaglie di drago": [("", ["Drago", "Resistenza"], [r.split("|") for r in "Argento|Freddo;Bianco|Freddo;Blu|Fulmine;Bronzo|Fulmine;Nero|Acido;Oro|Fuoco;Ottone|Fuoco;Rame|Acido;Rosso|Fuoco;Verde|Veleno".split(";")])],
"Corno del Valhalla": [("", ["d100", "Corno", "Berserker", "Requisiti"], [r.split("|") for r in "01–40|Argento|2d4 + 2|Nessuno;41–75|Ottone|3d4 + 3|Competenza in tutte le armi semplici;76–90|Bronzo|4d4 + 4|Competenza in tutte le armature medie;91–00|Ferro|5d4 + 5|Competenza in tutte le armi da guerra".split(";")])],
"Cubo di forza": [("Facce", ["Faccia", "Cariche", "Effetto"], [r.split("|") for r in "1|1|Gas, vento e nebbia non possono attraversare la barriera.;2|2|Il materiale inorganico non può attraversarla. Pareti, pavimenti e soffitti sì, se vuoi.;3|3|Il materiale organico non può attraversarla.;4|4|Gli effetti degli incantesimi non possono attraversarla.;5|5|Nulla può attraversarla. Pareti, pavimenti e soffitti sì, se vuoi.;6|0|La barriera si disattiva.".split(";")]),
 ("Cariche perse", ["Incantesimo o oggetto", "Cariche"], [r.split("|") for r in "Corno della distruzione|1d10;Disintegrazione|1d12;Muro di fuoco|1d4;Passapareti|1d6;Spruzzo prismatico|1d20".split(";")])],
"Gemma elementale": [("", ["Gemma", "Elementale"], [r.split("|") for r in "Smeraldo|dell’acqua;Zaffiro blu|dell’aria;Corindone rosso|del fuoco;Diamante giallo|della terra".split(";")])],
"Manuale dei golem": [("", ["d20", "Golem", "Tempo", "Costo"], [r.split("|") for r in "1–5|Argilla|30 giorni|65.000 mo;6–17|Carne|60 giorni|50.000 mo;18|Ferro|120 giorni|100.000 mo;19–20|Pietra|90 giorni|80.000 mo".split(";")])],
"Mazzo delle illusioni": [("", ["Carta", "Illusione"], [[a, b] for a, b in zip([f"{v} di {s}" for s in ("cuori", "quadri", "picche", "fiori") for v in ("Asso", "Re", "Regina", "Jack", "Dieci", "Nove", "Otto", "Due")] + ["Jolly (2)"], "Drago rosso;Cavaliere e quattro guardie;Succube o incubo;Druido;Gigante delle nuvole;Ettin;Bugbear;Goblin;Beholder;Arcimago e apprendista mago;Megera notturna;Assassino;Gigante del fuoco;Ogre mago;Gnoll;Coboldo;Lich;Sacerdote e due accoliti;Medusa;Veterano;Gigante del gelo;Troll;Hobgoblin;Goblin;Golem di ferro;Capitano bandito e tre banditi;Erinni;Berserker;Gigante delle colline;Ogre;Orco;Coboldo;Il proprietario del mazzo".split(";"))])],
"Mazzo delle meraviglie": [("Con un mazzo normale (* solo nei mazzi da 22)", ["Carta da gioco", "Carta"], [r.split("|") for r in "Asso di quadri|Visir*;Re di quadri|Sole;Regina di quadri|Luna;Jack di quadri|Stella;Due di quadri|Cometa*;Asso di cuori|Destino*;Re di cuori|Trono;Regina di cuori|Chiave;Jack di cuori|Cavaliere;Due di cuori|Gemma*;Asso di fiori|Artigli*;Re di fiori|Il vuoto;Regina di fiori|Fiamme;Jack di fiori|Teschio;Due di fiori|Idiota*;Asso di picche|Prigione*;Re di picche|Rovina;Regina di picche|Eurialo;Jack di picche|Ladro;Due di picche|Bilancia*;Jolly con marca|Matta*;Jolly senza marca|Giullare".split(";")]),
 ("Avatar della morte", ["", ""], [["CA 20, PF", "metà dei PF massimi di chi lo ha evocato"], ["Velocità", "18 m, volare 18 m (fluttuare)"], ["Caratteristiche", "16 (+3) in tutto"], ["Immunità", "danni necrotici e da veleno; affascinato, avvelenato, paralizzato, pietrificato, privo di sensi, spaventato"], ["Sensi", "scurovisione 18 m, vista pura 18 m"], ["Falce", "7 (1d8 + 3) taglienti più 4 (1d8) necrotici, senza tiro per colpire"]])],
"Pergamena magica": [("", ["Livello", "Rarità", "CD", "Attacco"], [r.split("|") for r in "Trucchetto|Comune|13|+5;1°|Comune|13|+5;2°|Non comune|13|+5;3°|Non comune|15|+7;4°|Rara|15|+7;5°|Rara|17|+9;6°|Molto rara|17|+9;7°|Molto rara|18|+10;8°|Molto rara|18|+10;9°|Leggendaria|19|+11".split(";")])],
"Piuma magica": [("", ["d100", "Piuma"], [r.split("|") for r in "01–25|Albero;26–45|Ancora;46–60|Barca cigno;61–70|Frusta;71–85|Uccello;86–100|Ventaglio".split(";")])],
"Pozione di guarigione": [("", ["Pozione di…", "Rarità", "PF"], [r.split("|") for r in "guarigione|Comune|2d4 + 2;guarigione maggiore|Non comune|4d4 + 4;guarigione superiore|Rara|8d4 + 8;guarigione suprema|Molto rara|10d4 + 20".split(";")])],
"Tappeto volante": [("", ["d100", "Misure", "Carico", "Velocità"], [r.split("|") for r in "01–20|90 × 150 cm|100 kg|24 metri;21–55|120 × 180 cm|200 kg|18 metri;56–80|150 × 210 cm|300 kg|12 metri;81–100|180 × 270 cm|400 kg|9 metri".split(";")])],
"Tunica degli oggetti utili": [("", ["d100", "Toppa"], [r.split("|") for r in "01–08|Una borsa con 100 mo;09–15|Un forziere d’argento (30 × 15 × 15 cm) del valore di 500 mo;16–22|Una porta di ferro (fino a 3 × 3 metri, sbarrata da un lato) che si adatta a un’apertura a portata di mano;23–30|10 gemme da 100 mo l’una;31–44|Una scala a pioli di legno, 7,2 metri;45–51|Un cavallo da galoppo con bisacce;52–59|Una fossa (un cubo di 3 metri di lato) entro 3 metri;60–68|4 pozioni di guarigione;69–75|Una barca a remi, 3,6 metri;76–83|Una pergamena magica dal 1° al 3° livello;84–90|2 mastini;91–96|Una finestra (60 × 120 cm, profonda fino a 60) su una parete a portata di mano;97–00|Un ariete portatile".split(";")])]}
# altri nomi con cui li si può cercare (quelli del generatore di bottini, e i modi di dire del tavolo)
ALTRI = {"Arma +1, +2 o +3": ["Arma +1", "Lancia +1", "Spadone +1"], "Armatura +1, +2 o +3": ["Armatura +1"], "Scudo +1, +2 o +3": ["Scudo +1"], "Munizione +1, +2 o +3": ["Dieci quadrelli +1", "Frecce +1"],
 "Bacchetta del mago da guerra +1, +2 o +3": ["Bacchetta del mago da guerra +1"], "Pozione di guarigione": ["Pozione di guarigione maggiore", "Pozione di guarigione superiore", "Pozione di guarigione suprema", "Pozione di cura"],
 "Pozione della forza dei giganti": ["Pozione di forza del gigante delle colline"], "Pietra della buona fortuna": ["Pietrafortuna"], "Pugnale avvelenato": ["Pugnale del veleno"], "Pozione del respirare sott'acqua": ["Pozione di respirare sott'acqua"],
 "Statuina del potere meraviglioso": ["Statuina del potere meraviglioso (corvo d'argento)"], "Borsa conservante": ["Borsa senza fondo"], "Pergamena magica": ["Pergamena di incantesimo"], "Scopa volante": ["Scopa magica"], "Mazzo delle meraviglie": ["Mazzo delle molte cose"]}
# un nome, più oggetti: nome -> [(rarità 0 comune … 4 leggendario, nome, che cosa fa[, sottotitolo del testo che lo riguarda[, come si presenta]])]
_gig = lambda c, r: [(r[0], c + " delle colline", "La tua Forza diventa 21."), (r[1], c + " del gelo o delle pietre", "La tua Forza diventa 23."), (r[2], c + " del fuoco", "La tua Forza diventa 25."), (r[3], c + " delle nuvole", "La tua Forza diventa 27."), (r[4], c + " delle tempeste", "La tua Forza diventa 29.")]
_ioun = lambda r, n, b, v: (r, "Pietra di Ioun: " + n.lower(), b, n, "Una pietruzza che gira in aria: " + v)
_stat = lambda r, n, b, v: (r, "Statuina: " + n[0].lower() + n[1:], b, n, v)
VAR = {
"Arma +1, +2 o +3": [(i, f"Arma +{i}", f"+{i} ai tiri per colpire e ai danni.") for i in (1, 2, 3)],
"Munizione +1, +2 o +3": [(i, f"Munizione +{i}", f"+{i} ai tiri per colpire e ai danni. Dopo aver colpito perde la magia.") for i in (1, 2, 3)],
"Armatura +1, +2 o +3": [(i + 1, f"Armatura +{i}", f"+{i} alla CA, oltre a quella dell’armatura.") for i in (1, 2, 3)],
"Scudo +1, +2 o +3": [(i, f"Scudo +{i}", f"+{i} alla CA, oltre al +2 dello scudo.") for i in (1, 2, 3)],
"Bacchetta del mago da guerra +1, +2 o +3": [(i, f"Bacchetta del mago da guerra +{i}", f"+{i} agli attacchi con incantesimo, e ignori mezza copertura.") for i in (1, 2, 3)],
"Pozione di guarigione": [(0, "Pozione di guarigione", "Recuperi 2d4 + 2 punti ferita."), (1, "Pozione di guarigione maggiore", "Recuperi 4d4 + 4 punti ferita."), (2, "Pozione di guarigione superiore", "Recuperi 8d4 + 8 punti ferita."), (3, "Pozione di guarigione suprema", "Recuperi 10d4 + 20 punti ferita.")],
"Pozione della forza dei giganti": [(r, n, b[:-1] + " per 1 ora.") for r, n, b in _gig("Pozione della forza dei giganti", (1, 2, 2, 3, 4))],
"Cintura della forza dei giganti": _gig("Cintura della forza dei giganti", (2, 3, 3, 4, 4)),
"Pergamena magica": [(0, "Pergamena magica: trucchetto o 1° livello", "CD 13, attacco +5."), (1, "Pergamena magica: 2° o 3° livello", "CD 13 e attacco +5 (2°), CD 15 e attacco +7 (3°)."), (2, "Pergamena magica: 4° o 5° livello", "CD 15 e attacco +7 (4°), CD 17 e attacco +9 (5°)."), (3, "Pergamena magica: 6°, 7° o 8° livello", "CD 17 e attacco +9 (6°), CD 18 e attacco +10 (7° e 8°)."), (4, "Pergamena magica: 9° livello", "CD 19, attacco +11.")],
"Corno del Valhalla": [(2, "Corno del Valhalla d’argento", "Chiama 2d4 + 2 berserker per 1 ora, ogni 7 giorni."), (2, "Corno del Valhalla d’ottone", "Chiama 3d4 + 3 berserker per 1 ora, se sai usare tutte le armi semplici."), (3, "Corno del Valhalla di bronzo", "Chiama 4d4 + 4 berserker per 1 ora, se sai portare tutte le armature medie."), (4, "Corno del Valhalla di ferro", "Chiama 5d4 + 5 berserker per 1 ora, se sai usare tutte le armi da guerra.")],
"Sfera di cristallo": [(3, "Sfera di cristallo", "«Scrutare» (CD 17)."), (4, "Sfera di cristallo della lettura del pensiero", "«Scrutare», e «individuazione dei pensieri» su chi vedi (CD 17).", "Sfera di cristallo della lettura del pensiero"), (4, "Sfera di cristallo della telepatia", "«Scrutare», parli con chi vedi e una volta al giorno «suggestione» (CD 17).", "Sfera di cristallo della telepatia"), (4, "Sfera di cristallo della visione del vero", "«Scrutare», con vista pura fino a 36 metri.", "Sfera di cristallo della visione del vero")],
"Pietra di Ioun": [_ioun(3, "Agilità", "+2 Destrezza, fino a 20.", "una sfera rosso scuro"), _ioun(3, "Assorbimento", "Con la reazione annulli un incantesimo diretto a te, fino al 4° livello. 20 livelli in tutto.", "un ellissoide lavanda chiaro"),
 _ioun(4, "Assorbimento superiore", "Con la reazione annulli un incantesimo diretto a te, fino all’8° livello. 50 livelli in tutto.", "un ellissoide verde e lavanda"), _ioun(3, "Autorità", "+2 Carisma, fino a 20.", "una sfera rosa e verde"), _ioun(2, "Consapevolezza", "Non puoi essere sorpreso.", "un romboide blu scuro"),
 _ioun(3, "Forza", "+2 Forza, fino a 20.", "un romboide azzurro"), _ioun(3, "Intelletto", "+2 Intelligenza, fino a 20.", "una sfera blu e scarlatta"), _ioun(3, "Intuizione", "+2 Saggezza, fino a 20.", "una sfera blu incandescente"), _ioun(4, "Maestria", "+1 al bonus di competenza.", "un prisma verde chiaro"),
 _ioun(2, "Protezione", "+1 alla CA.", "un prisma rosa antico"), _ioun(4, "Rigenerazione", "15 punti ferita ogni ora, se ne hai almeno 1.", "un fuso color madreperla"), _ioun(2, "Riserva", "Contiene fino a 3 livelli di incantesimi, pronti da lanciare.", "un prisma viola acceso"), _ioun(2, "Sostentamento", "Non hai bisogno di mangiare né di bere.", "un fuso trasparente"), _ioun(3, "Tempra", "+2 Costituzione, fino a 20.", "un romboide rosa")],
"Statuina del potere meraviglioso": [_stat(1, "Corvo d'argento", "Un corvo per 12 ore, ogni 2 giorni. «Animale messaggero» a volontà.", "Un piccolo corvo d’argento"), _stat(2, "Cane di onice", "Un mastino per 6 ore, ogni 7 giorni. Parla il Comune e vede l’invisibile.", "Un piccolo cane d’onice"),
 _stat(2, "Capre d'avorio", "Tre capre: una da cavalcare, una da battaglia, una che terrorizza e ha corna magiche.", "Tre caprette d’avorio, una diversa dall’altra"), _stat(2, "Elefante di marmo", "Un elefante per 24 ore, ogni 7 giorni.", "Un elefante di marmo grande un palmo"), _stat(2, "Grifone di bronzo", "Un grifone per 6 ore, ogni 5 giorni.", "Un piccolo grifone di bronzo"),
 _stat(2, "Gufo di serpentino", "Un gufo gigante per 8 ore, ogni 2 giorni. Vi parlate nella mente a ogni distanza.", "Un piccolo gufo di pietra verde"), _stat(2, "Leoni d'oro", "Due leoni, 1 ora ciascuno, ogni 7 giorni.", "Due leoncini d’oro"), _stat(2, "Mosca d'ebano", "Una mosca gigante da cavalcare per 12 ore, ogni 2 giorni.", "Una mosca di legno nero"),
 _stat(3, "Stallone di ossidiana", "Un cavallo degli incubi per 24 ore, ogni 5 giorni. Se sei buono, ogni tanto non ti ascolta.", "Un piccolo cavallo di vetro nero")]}
# le reliquie del manuale di Eco (Reliquarium): il manuale ne racconta la storia, non che cosa fanno
RELIQUIE = """
Cappa del Primo Pastore della Fede|La portava il Primo Pastore nei suoi viaggi per fermare le guerre. Nella cattedrale di Luminaria c’è una copia; l’originale, dicono, è nascosto in un luogo che lui visitò. I devoti ne indossano una simile il Primo di Floris.
Corazza di Valiano Septimus|Con questa il primo Console di Veltania respinse gli invasori dell’Ovest. Andò in pezzi, e un fabbro devoto a Falamur la rifece. Oggi se ne conosce l’aspetto solo dai dipinti; il console ne veste una copia quando prepara la guerra.
Mantello dello straniero|Lo fece tessere il fondatore di Luminaria, e per anni coprì le spalle degli imperatori. È stato rubato più di settant’anni fa, senza riscatto né rivendicazioni. La ricompensa è di 1000 monete d’Imperio.
Cetra di Kaerlan di Luminaria|Lo strumento del grande poeta, nel museo d’arte di Luminaria. A forza di suonarla ha preso potere magico: ogni tanto fa qualche nota da sola.
Bacchetta di Thaerin d’Aubaclaire|Del mago detto «il maestro della luce». Il pomolo è custodito a Rosabella; l’asta è sparita in un furto. Emana ancora una nebbiolina azzurra, ma nessuno è riuscito a ricomporla.
Spilla dei quattro prodigi|Il principe elettivo di Dracania la appuntò ai quattro giovani che sconfissero il drago Voradion. Ne resta una, nella cattedrale di Drachenburg; delle altre tre non si sa niente.
Lanterna di Sakat|Simbolo di Sakat, capace di chiamare il buio. Compare su murales e statue delle rovine dell’Era della Congregazione. C’è chi dubita che sia mai esistita.
Scudo di Valion|Lo scudo del dio Valion. Generali e mercenari lo cercano ancora. Il fregio al centro, dicono gli studiosi, nasconde il segreto della sua invulnerabilità.
Corno di Armisia|La dea della Fortuna è sempre ritratta con questo corno e la sua gemma. Molti ne portano una copia al collo, come portafortuna.
Torquis di Vistenia|Il collare a testa di lupo della sicaria veltaniana mandata a uccidere il principe di Dracania. Sparì con lei la notte della cattura.
Armatura funebre di Gustave d’Aubaclaire|L’armatura nera con cui il fratello onorò il sovrano ucciso in una congiura. L’originale andò perduto nel saccheggio di una carovana; le copie si indossano ancora ai funerali solenni.
Sestante di Talmur d’Aurithia|Apparteneva a Talmur, «il Cavalluccio Marino», che lo faceva benedire nel tempio di Rashaka a ogni approdo. Disperso in un abbordaggio pirata; ogni nave aurithiana ne ha una copia.
Verga del giuramento dei magici|Su questa verga gli ultimi maghi combattenti giurarono odio eterno all’Impero. Si dice sia ancora in una roccaforte ribelle.
Arco di Eioleth|L’arco dell’elfo Eioleth nella rivolta del 380 E.V., e secoli dopo di un altro capo elfico. Gli elfi lo cercano ancora.
Spada d’ombra di Attlas|La spada dall’aspetto ferino del principe usurpatore di Dracania. Gli dava una forza tale da falciare anche gli alleati troppo vicini. Cadde in un crepaccio nella Battaglia dei campi.
"""
# oggetti magici comuni inventati per questa campagna (nell'SRD di comuni ci sono solo due pozioni e le pergamene)
COMUNI = """
Ago del rammendo|Una volta al giorno cuce da solo uno strappo lungo un braccio.|Un ago che non si infila mai nel dito
Bottone del silenzio|Cucito su una veste, le toglie ogni fruscio.|Un bottone d’osso, nero
Candela dell’ora esatta|Arde un’ora precisa e si spegne con un piccolo rintocco.|Una candela con dodici tacche
Chiave fedele|Una volta entrata in una serratura apre solo quella, e scotta un po’ quando si va dalla parte giusta.|Una chiave senza denti
Cucchiaio onesto|Una volta al giorno diventa nero se tocca cibo avvelenato.|Un cucchiaio d’argento molto lucido
Dado di Kilarat|Una volta al giorno cade sul numero che dici. Funziona solo per le scommesse.|Un dado nero, un po’ storto
Fazzoletto del medico|Assorbe una goccia di qualunque cosa e cambia colore: rosso se è sangue, verde se è veleno, viola se è vino.|Un fazzoletto bianchissimo
Fiasca tiepida|Tiene caldo per un giorno quello che ci versi.|Una fiasca di peltro, tiepida
Fischietto del branco|Lo sentono solo i cani, fino a 300 metri. Vengono sempre; non è detto che siano contenti.|Un fischietto che non fa rumore
Gesso dei bambini|Quello che disegni si muove per 1 ora. Al massimo grande un palmo.|Un gessetto di tre colori
Inchiostro del mattino|Quello che scrivi si legge solo alla luce dell’alba.|Una boccetta di inchiostro trasparente
Lampione da tasca|Una scheggia di lampione sempiterno: luce fioca per 3 metri, sempre accesa.|Una scheggia di vetro che fa luce
Moneta che torna|Spesa, torna in tasca all’alba. Di solito chi l’ha ricevuta se ne accorge.|Una moneta d’argento molto consumata
Ombrello del lago|Sotto non piove mai. Se c’è vento, però, vola via.|Un ombrello con un manico a forma di pesce
Pennino della Gilda|Scrive da solo sotto dettatura, finché la voce non si ferma. Fa errori.|Un pennino d’ottone che trema
Pietra del focolare|Si scalda quando piove: una tenda con lei dentro resta asciutta.|Un sasso piatto, annerito
Rete dell’ultimo pesce|Una volta al giorno tira su un pesce, uno solo, da qualunque acqua.|Una rete grande come un fazzoletto
Specchietto della sera|Mostra la tua faccia com’era al tramonto del giorno prima.|Uno specchietto da borsa, con la cornice scheggiata
Spilla della voce|Finché la tocchi, la tua voce è più bassa o più alta, come vuoi.|Una spilla a forma di usignolo
Stivali asciutti|Non si bagnano mai. Solo loro.|Stivali da pescatore, senza una macchia
Tazza del terzo sorso|Al terzo sorso l’acqua sa di vino. Resta acqua.|Una tazza di coccio, crepata
Tappo ostinato|Messo su una bottiglia, lo toglie solo chi l’ha messo.|Un tappo di sughero con un’impronta
"""
# dotazioni comuni, con i nomi del documento: nome | chiave inglese (per prezzo e peso) | a che cosa serve | prezzo, se nei dati è un altro
DOTAZIONI = """
Abaco|abacus|Per fare i conti in fretta.
Abito comune|clothes-common|
Abito da costume|clothes-costume|
Abito da viaggiatore|clothes-travelers|
Abito pregiato|clothes-fine|
Acciarino e pietra focaia|tinderbox|Accende una torcia con un’azione, altri fuochi in 1 minuto.
Acido (fiala)|acid-vial|Lanciato entro 6 metri come arma improvvisata: 2d6 danni da acido.
Acqua santa (ampolla)|holy-water-flask|Lanciata entro 6 metri contro un immondo o un non morto: 2d6 danni radiosi.
Aghi da cerbottana (50)|blowgun-needle|
Ampolla o boccale|flask-or-tankard|Mezzo litro.
Anello con sigillo|signet-ring|
Antitossina (fiala)|antitoxin-vial|Per 1 ora vantaggio ai tiri salvezza contro il veleno.
Ariete portatile|ram-portable|+4 alla prova di Forza per sfondare una porta; vantaggio se qualcuno aiuta.
Asta (3 metri)|pole-10-foot|Per tastare il pavimento prima di metterci il piede.
Attrezzi da scalatore|climbers-kit|Ti ancori: non puoi cadere per più di 7,5 metri.
Barile|barrel|160 litri.
Bilancia da mercante|scale-merchants|Misura il peso esatto di cose piccole, fino a 1 kg.
Borsa|pouch|20 proiettili da fionda o 50 aghi.
Borsa del guaritore|healers-kit|10 usi: con un’azione stabilizzi chi è a 0 PF, senza prova.
Borsa per componenti|component-pouch|Sostituisce le componenti materiali che non hanno un costo.
Campanella|bell|
Candela|candle|Luce intensa per 1,5 metri e fioca per altri 1,5. Dura 1 ora.
Canna da pesca|fishing-tackle|
Cannocchiale|spyglass|Quello che guardi appare grande il doppio.
Carrucola e paranco|block-and-tackle|Sollevi fino a quattro volte il peso che potresti.
Carta (un foglio)|paper-one-sheet|
Catena (3 metri)|chain-10-feet|10 PF. Si spezza con una prova di Forza CD 20.
Cera per sigillo|sealing-wax|
Chiodo da rocciatore|piton|
Clessidra|hourglass|
Coperta|blanket|
Corda di canapa (15 metri)|rope-hempen-50-feet|2 PF. Si spezza con una prova di Forza CD 17.
Corda di seta (15 metri)|rope-silk-50-feet|Come quella di canapa, ma pesa la metà.
Cote per affilare|whetstone|
Custodia per mappe o pergamene|case-map-or-scroll|10 fogli di carta o 5 di pergamena, arrotolati.
Custodia per quadrelli da balestra|case-crossbow-bolt|20 quadrelli.
Faretra|quiver|20 frecce.
Fiala|vial|120 grammi di liquido.
Fischietto da richiamo|signal-whistle|
Focus arcano: bacchetta|wand|Per lanciare incantesimi da mago, stregone o warlock.
Focus arcano: bastone|staff|Per lanciare incantesimi da mago, stregone o warlock.
Focus arcano: cristallo|crystal|Per lanciare incantesimi da mago, stregone o warlock.
Focus arcano: globo|orb|Per lanciare incantesimi da mago, stregone o warlock.
Focus arcano: verga|rod|Per lanciare incantesimi da mago, stregone o warlock.
Focus druidico: bacchetta in legno di tasso|yew-wand|Per lanciare incantesimi da druido.
Focus druidico: bastone di legno|wooden-staff|Per lanciare incantesimi da druido.
Focus druidico: rametto di vischio|sprig-of-mistletoe|Per lanciare incantesimi da druido.
Focus druidico: totem|totem|Per lanciare incantesimi da druido.
Forziere|chest|150 kg di roba.
Frecce (20)|arrow|
Fuoco dell’alchimista (ampolla)|alchemists-fire-flask|Lanciato entro 6 metri: 1d4 danni da fuoco all’inizio di ogni turno. Si spegne con una prova di Destrezza CD 10.
Gavetta|mess-kit|Bicchiere, posate, padella e piatto.
Gessetto (1 pezzo)|chalk-1-piece|
Giaciglio|bedroll|
Inchiostro (boccetta)|ink-1-ounce-bottle|
Lampada|lamp|Luce intensa per 4,5 metri e fioca per altri 9. Dura 6 ore con un’ampolla d’olio.
Lanterna a lente sporgente|lantern-bullseye|Un cono di luce intensa di 18 metri, e fioca per altri 18. Dura 6 ore.
Lanterna schermabile|lantern-hooded|Luce intensa per 9 metri e fioca per altri 9; schermata, solo fioca per 1,5. Dura 6 ore.
Lente d’ingrandimento|magnifying-glass|Vantaggio per esaminare cose piccole o molto dettagliate.
Libro|book|
Libro degli incantesimi|spellbook|100 pagine vuote, per un mago.
Manette|manacles|CD 20 per sfuggire (Destrezza) o romperle (Forza). Hanno 15 PF.
Martello|hammer|
Martello da demolitore|hammer-sledge|
Olio (ampolla)|oil-flask|Versato o lanciato: se poi prende fuoco, 5 danni da fuoco.
Otre|waterskin|2 litri.
Pennino|ink-pen|
Pentola di ferro|pot-iron|4 litri.
Pergamena (un foglio)|parchment-one-sheet|
Piccone da minatore|pick-miners|
Piede di porco|crowbar|Vantaggio alle prove di Forza in cui si può far leva.
Profumo (fiala)|perfume-vial|
Proiettili da fionda (20)|sling-bullet|
Quadrelli da balestra (20)|crossbow-bolt|
Rampino|grappling-hook|
Razioni (1 giornata)|rations-1-day|Carne e frutta secca, gallette e noci.
Sacco|sack|15 kg di roba.
Sapone|soap|
Scala a pioli (3 metri)|ladder-10-foot|
Secchio|bucket|12 litri.
Serratura|lock|Con gli arnesi da scasso si apre con una prova di Destrezza CD 15.
Sfere metalliche (sacchetto)|ball-bearings-bag-of-1000|Coprono 3 metri per 3: TS Destrezza CD 10 o si cade proni.
Simbolo sacro: amuleto|amulet|Per lanciare incantesimi da chierico o paladino.
Simbolo sacro: emblema|emblem|Per lanciare incantesimi da chierico o paladino.
Simbolo sacro: reliquiario|reliquary|Per lanciare incantesimi da chierico o paladino.
Specchio di metallo|mirror-steel|
Spuntoni di ferro (10)|spike-iron||1 mo
Tagliola|hunting-trap|TS Destrezza CD 13 o 1d4 danni e resti bloccato. Prova di Forza CD 13 per liberarsi.
Tenda (due persone)|tent-two-person|
Torcia|torch|Luce intensa per 6 metri e fioca per altri 6. Dura 1 ora. Come arma: 1 danno da fuoco.
Triboli (sacchetto da 20)|caltrops|Un quadrato di 1,5 metri: TS Destrezza CD 15 o ti fermi, 1 danno e 3 metri di velocità in meno.|1 mo
Vanga o badile|shovel|
Veleno base (fiala)|poison-basic-vial|Per 1 minuto l’arma avvelena: TS Costituzione CD 10 o 1d4 danni.
Veste|robes|
Zaino|backpack|15 kg di roba. Fuori si può legare un giaciglio o una corda.
"""
STRUMENTI = """
Arnesi da scasso|thieves-tools|Per disattivare trappole e scassinare serrature.
Arnesi da falsario|forgery-kit|Per creare un documento falso.
Borsa da erborista|herbalism-kit|Per identificare e applicare erbe. Serve per creare antitossine e pozioni di guarigione.
Dadi|dice-set|
Mazzo di carte|playing-card-set|
Scorte da alchimista|alchemists-supplies|
Scorte da birraio|brewers-supplies|
Scorte da calligrafo|calligraphers-supplies|
Sostanze da avvelenatore|poisoners-kit|Per creare e usare veleni.
Strumenti da calzolaio|cobblers-tools|
Strumenti da cartografo|cartographers-tools|
Strumenti da conciatore|leatherworkers-tools|
Strumenti da fabbro|smiths-tools|
Strumenti da falegname|carpenters-tools|
Strumenti da gioielliere|jewelers-tools|
Strumenti da intagliatore|woodcarvers-tools|
Strumenti da inventore|tinkers-tools|
Strumenti da muratore|masons-tools|
Strumenti da navigatore|navigators-tools|Per tracciare una rotta e non perdersi in mare.
Strumenti da pittore|painters-supplies|
Strumenti da soffiatore|glassblowers-tools|
Strumenti da tessitore|weavers-tools|
Strumenti da vasaio|potters-tools|
Trucchi per il camuffamento|disguise-kit|Per creare un travestimento.
Utensili da cuoco|cooks-utensils|
Ciaramella|shawm|
Cornamusa|bagpipes|
Corno|horn|
Dulcimer|dulcimer|
Flauto|flute|
Flauto di pan|pan-flute|
Lira|lyre|
Liuto|lute|
Tamburo|drum|
Viola|viol|
"""
CAVALCATURE = """
Asino o mulo|mule|Velocità 12 metri. Porta 210 kg.
Cammello|camel|Velocità 15 metri. Porta 240 kg.
Cavallo da galoppo|horse-riding|Velocità 18 metri. Porta 240 kg.
Cavallo da guerra|warhorse|Velocità 18 metri. Porta 270 kg.
Cavallo da tiro|horse-draft|Velocità 12 metri. Porta 270 kg.
Elefante|elephant|Velocità 12 metri. Porta 660 kg.
Mastino|mastiff|Velocità 12 metri. Porta 97,5 kg.
Pony|pony|Velocità 12 metri. Porta 112,5 kg.
Bisacce|saddlebags|
Morso e briglie|bit-and-bridle|
Sella da carico|saddle-pack|
Sella da galoppo|saddle-riding|
Sella esotica|saddle-exotic|
Sella militare|saddle-military|
Biga|chariot|
Carretto|cart|
Carro|wagon|
Carrozza|carriage|
Slitta|sled|
Barca a remi|rowboat|2,25 km all’ora.
Barcone|keelboat|1,5 km all’ora.
Galea|galley|6 km all’ora.
Nave a vela|sailing-ship|3 km all’ora.
Nave da guerra|warship|3,75 km all’ora.
Nave lunga|longship|4,5 km all’ora.
"""
# il Gastronomicon del manuale di Eco: nome | che cos'è | dove è di casa (Regni) | prezzo proposto dall'app | effetto, in breve | di che cosa è fatto
PIATTI = """
Zuppa di Veskrenburg|primo|dracania|4 rame|1d4 + 1 PF temporanei; finché ci sono, vantaggio ai TS contro l’indebolimento da freddo.|Zuppa di gran ghianda, nata per sfamare chi fuggiva dalla rotta di Veskrenburg.
Zuppa Vertea|primo|solandria|2 oro|Per 1 ora vantaggio a Percezione in luce fioca.|Pomodoro, ribes e il frutto di Vertea, una mezzaluna nera che cresce solo a Campo firmamento. Piatto da gran ristorante.
Zuppa Cuor di Dragonello|primo|veltania luminaris dracania|5 rame|Al prossimo riposo breve un Dado Vita speso dà il massimo, senza tirarlo.|Spinaci, finocchi, spezie e il fungo Dragonello, che nasce a Gola Brulla, alle pendici del Monte scosceso.
Consommé Cortea|primo|solandria|3 oro|Vantaggio al prossimo TS contro veleno o malattie, entro 8 ore.|Brodo raffinatissimo con un grano di Cortea al centro. La versione originale si mangia solo al Chiaracampana di Forgiacampana.
Risotto di Rigoli|primo|aurithia|3 argento|Per 24 ore vantaggio ai TS contro il caldo estremo.|Riso Ardente del deserto e Rigolo, una pianta dei greti.
Passata di Veltan|primo|veltania|3 rame|Per 4 ore vantaggio ad Atletica per scalare o correre a lungo.|Noci, castagne e fagioli. Resta buona per giorni.
Spaghetti ai semi di Viridia|primo|solandria|4 argento|+2 all’iniziativa nel primo scontro entro 1 ora.|Semi che scoppiettano in bocca: cucina solandrina e mano elfica.
Minestra di funghi delle Silfidi|primo|veltania|5 rame|Vantaggio al prossimo TS contro la paura, entro 4 ore.|Menta azzurra, fave, piselli e il fungo del bosco delle Silfidi.
Minestra di agrumi alla Rashaka|primo|solandria|5 rame|Per 8 ore vantaggio contro il mal di mare e alle prove per trattenere il fiato.|Agrumi, cipolla e aglio, tenuta in barili per le traversate.
Bistecca di Masuf|secondo|luminaris solandria|5 argento|Per 2 ore vantaggio ad Atletica.|Il bovino di Luminaria, alla brace, con ortaggi.
Involtini di Altavite|secondo|solandria|1 argento|1d6 PF temporanei.|Foglie di Altavite stufate e ripiene. In primavera e in estate li fanno tutti.
Confettura incendiaria del deserto|secondo|aurithia|2 argento|Per 10 minuti la luce fioca non dà fastidio, e +2 alla prossima iniziativa.|Peperoni, peperoncino e fiori di Kalmen. «Sputerai fuoco e fiamme», dice l’etichetta.
Panzerotti alla Rosabella|secondo|solandria|2 argento|Vantaggio alla prossima Persuasione entro 1 ora.|Foglie lacrima e piselli, secondo gli elfi di Solirem.
Uovo alla lava|secondo|aurithia|15 oro|Per 4 ore, la prima volta che scendi a 0 PF resti a 1.|L’uovo del Vatib, che nidifica vicino ai vulcani. Solo nei bazar più ricchi.
Carpaccio in salsa di more|secondo|veltania|1 argento|Per 2 ore vantaggio a Sopravvivenza per seguire tracce nel sottobosco e a Percezione con l’olfatto.|Cacciagione cruda tagliata sottile, su un letto di verdure.
Involtini Fogliacurva|secondo|veltania|6 rame|Sazi per 24 ore: niente razioni.|Il pane del bosco, macerato finché diventa croccante.
Stufato di Cort Comer|secondo|dracania|8 rame|Per 4 ore il terreno difficile di roccia o di montagna non rallenta.|Capra delle montagne di Dracania, con tuberi.
Carpaccio di Marlin del Golfo|secondo|aurithia|5 argento|Per 2 ore vantaggio ai TS per non farsi affascinare.|Striscioline di Marlin al limone, e la leggenda di un vecchio pescatore.
Voulevant Cuore del Padre|secondo|luminaris|3 argento|Per 1 ora +2 a Intuizione.|Sfoglia a strati, uno per ogni piano dello spirito, con un ripieno speziato. Si serve nei giorni di festa.
Tartare di Polpo del Deserto|secondo|aurithia|6 argento|Per 12 ore basta metà dell’acqua.|Polpo delle dune, erbe e spezie, servita fredda.
Fagottini alla Genusine|secondo|dracania|2 argento|Mangiati prima di un riposo lungo, lo accorciano di 1 ora.|Mezzelune bianche ripiene di fichi secchi e frutti di bosco, per i riti d’inverno.
Ciambella Nerofumo|dolce|veltania dracania|2 rame|Per 4 ore +1 ai TS contro l’avvelenamento.|Pane cotto male e salvato con miele e semi di papavero.
Gelatina di Ape taurina|dolce|solandria|3 argento|Entro 4 ore, +1 al primo tiro su Forza.|Il miele dei soldati veltaniani, rifatto dai pasticceri di Solandria.
Gelato di Bianchi gigli|dolce|solandria|5 argento|Per 2 ore +2 ai TS per non farsi affascinare o frastornare.|Gigli dell’altopiano Rosaspina, uova e latte.
Tortina Von Alucard|dolce|solandria|2 argento|Entro 4 ore, +1 al primo tiro su Carisma.|Glassa di more. Porta il nome di un vampiro gentiluomo sconfitto duecento anni fa.
Crostata di Rossagrana|dolce|solandria|8 argento|PF temporanei pari al modificatore di Carisma (almeno 1); finché ci sono, +1 a Intimidire.|Una mela rossa anche dentro, intagliata come una pietra preziosa.
Spuma dell’oceano|dolce|aurithia|3 argento|Entro 4 ore, +1 al primo tiro su Saggezza.|Acqua marina, limone e zucchero, montati con un sifone tekno-magico.
Acqua Laguna|bevanda|aurithia|3 rame|Per 8 ore niente sete. A un riposo breve, un Dado Vita speso dà il massimo.|La bevanda dei porti di Aurithia.
Sidro di Tortaradice|bevanda|veltania dracania luminaris|4 rame|+1 alla prossima Furtività per nascondersi in un ambiente naturale.|Denso e zuccherino. Non manca in nessuna taverna.
Fiordiligi|bevanda|solandria|2 argento|Per 1 ora +1 a Intuizione per capire le intenzioni di chi parla.|Fiore, pistilli e gambo, lavorati tre volte. Freddo o caldo.
Whisky di Kalirat|bevanda|dracania|2 argento|2 PF temporanei; finché ci sono, vantaggio ai TS per non cadere a terra.|Radici distillate, invecchiate in legno di Coltino. Ricetta dei bugbear.
Cantus elforum|bevanda|solandria|1 oro|+1 alla prossima prova di Carisma entro 1 ora.|Vino da uve Corina, tekno-magia del vento e maestria elfica.
Rosso di Viteargento|bevanda|solandria luminaris|8 argento|Per 1 ora +1 ai TS su Intelligenza e Saggezza contro le illusioni.|Il classico: quello vero si beve alla vineria dei fratelli Rossaù.
Kalistia|bevanda|aurithia|4 rame|Vantaggio al prossimo TS contro veleno o indebolimento, fino al riposo lungo.|Agrumi e spezie, dalle bancarelle dei bazar.
Birra Alzagur|bevanda|dracania luminaris|3 rame|Per 4 ore vantaggio alle prove di Costituzione contro freddo e fatica.|Sassomalto fermentato, per tavoli affollati.
Essenza di Veltan|bevanda|veltania|3 rame|Per 1 ora niente svantaggio a Percezione con la vista.|Frutti di bosco ed Erbaradice, acidula e poco alcolica.
"""
