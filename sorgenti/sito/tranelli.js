// le trappole del generatore. Quelle con la u finale vengono dal System Reference Document 5.1 (riassunte); le altre sono scritte per quest'app.
// # Nome | x meccanica, g magica, n naturale | ambienti | luoghi | punti | chi | quanto è nascosta (0–3) | u | s: niente congegni, solo gente che aspetta (t: una tela)
//   ambienti: c città, k campagna, f foresta, m montagna, d deserto, p palude, s costa, g ghiacci, * tutti · luoghi: u urbano, d dungeon, g grotta, a all'aperto
//   punti: c corridoio, p passerella, s soglia, l scala, t stanza, o oggetto · chi: m mostri, u umani e altri popoli, n nessuno, è il posto
// V che cosa si vede senza tirare · C che cosa trova chi cerca · I quando scatta · F come fermarla
// 1 leggera, 2 invalidante, 3 letale: tiro|danni|che cosa succede|condizione. Tiro: car (½ = metà danni se riesce), att (per colpire), att>cos (chi è colpito fa anche il tiro salvezza), - (nessuno).
//   danni: il tipo (quanti, dipende da livello e gravità), «caduta», dadi già scritti, oppure ~tipo per quelli che si ripetono
// {cop} con che cosa è coperta, {peso} che cosa cade, {filo} con che cosa è tesa, {fondo} che cosa c'è sotto, {bestie}, {alt} metri di caduta, {cd} CD del tiro salvezza, {cf} CD per liberarsi, {cs} CD per disinnescarla
const TESTI = `
# Fossa coperta|x|*|udga|ct|mu|0|u
V Il passaggio è libero e silenzioso. Di impronte, in mezzo, non ce n’è nemmeno una.
C Una buca, coperta con {cop}. Il bordo si vede, se ci si china.
I Qualcuno ci mette il piede.
F Basta girarci intorno, o metterci sopra un’asse. Tastare il terreno con un bastone la fa cedere a vuoto.
1 des|caduta|Si cade per {alt} metri. Chi riesce si aggrappa al bordo.|Prono
2 des|caduta|Si cade per {alt} metri. Sul fondo, {fondo}. Le pareti sono lisce: per uscire da soli serve Atletica CD {cf}, oppure una corda.|Prono
3 des|perforanti|In fondo ci sono pali aguzzi. I danni contano già la caduta.|Prono

# Fossa richiudibile|x|*|ud|ctsl|u|2|u
V Il pavimento è fatto di lastre tutte uguali. È pulito, quasi troppo.
C La polvere si ferma lungo una fessura dritta. Oltre, il pavimento non lo calpesta nessuno.
I Sulla copertura preme il peso di una persona.
F Un chiodo di ferro infilato nella fessura la blocca. Poi ci si cammina sopra.
1 des|caduta|Si cade per {alt} metri, e la copertura torna su con uno scatto. Da dentro si riapre con un’azione.|
2 des|caduta|Si cade per {alt} metri e la copertura si richiude a molla. Per forzarla: Forza CD 20, oppure arnesi da scasso CD {cs} da dentro.|
3 des|perforanti|Sotto ci sono spuntoni di ferro, e la copertura si richiude a molla. Per forzarla: Forza CD 20, oppure arnesi da scasso CD {cs} da dentro.|Prono

# Rete in caduta|x|*|udga|cst|mu|0|u
V In alto è tutto un groviglio, e la luce non ci arriva.
C {Filo}, a un palmo da terra. Nel groviglio c’è una rete piegata.
I Qualcuno tocca il filo.
F Il filo si taglia con arnesi da scasso, CD {cs}. Con una lama qualsiasi si può provare, ma con svantaggio.
1 for||Una rete cade su un quadrato di 3 metri. Chi fallisce finisce a terra; gli altri se la tolgono di dosso e basta.|Prono
2 des||Una rete copre un quadrato di 3 metri. Per liberarsi: un’azione e Forza CD {cf}, oppure 5 danni taglienti alla rete (CA 10).|Trattenuto
3 des|perforanti|La rete è cucita con ami e lame, e copre un quadrato di 3 metri. Per liberarsi: un’azione e Forza CD {cf}, oppure 5 danni taglienti alla rete (CA 10).|Trattenuto

# Crollo del tetto|x|*|udg|cts|mu|0|u
V Il soffitto è pieno di crepe e due travi lo tengono su. Ogni tanto scende un po’ di polvere.
C {Filo} unisce le due travi. Sono solo incastrate: basta poco per buttarle giù.
I Qualcuno tocca il filo o sposta una trave.
F Il filo si disattiva con arnesi da scasso, CD {cs}. Oppure si puntellano le travi e si passa uno alla volta.
1 des½|contundenti|Vengono giù calcinacci, su un quadrato di 3 metri. Poi resta terreno difficile.|
2 des½|contundenti|Crolla un pezzo di soffitto. Chi fallisce resta con le gambe sotto: per tirarlo fuori, un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Crolla tutto: {peso}. Dopo, la zona è terreno difficile e il passaggio è mezzo chiuso.|Prono

# Dardi avvelenati|x|*|ud|cslt|u|2|u
V Un fregio corre lungo le pareti: foglie, facce, piccoli fiori di pietra.
C Nel fregio ci sono buchi larghi come un dito. Davanti, una lastra ha la malta più chiara.
I Qualcuno pesta la lastra.
F Un chiodo di ferro sotto la lastra la blocca. Stoffa o cera nei buchi fermano i dardi.
1 att|perforanti|Dal muro parte un dardo. La punta è sporca, ma il veleno è secco da anni.|
2 att>cos|perforanti|Partono quattro dardi, contro chi è entro 3 metri. Chi è colpito fa anche un tiro salvezza su Costituzione, CD {cd}: se fallisce è avvelenato per 1 ora.|Avvelenato
3 att>cos½|da veleno|Partono quattro dardi, contro chi è entro 3 metri. Chi è colpito fa un tiro salvezza su Costituzione, CD {cd}: se riesce, metà danni.|

# Ago avvelenato|x|*|udga|os|u|3|u
V La serratura è nuova. Il legno intorno no.
C Il foro della chiave è stato allargato. Dentro luccica una punta.
I Si apre senza la chiave giusta, o si sbaglia a scassinare.
F Arnesi da scasso, CD {cs}: l’ago si sfila dalla serratura. Un guanto spesso, o aprire da lontano, bastano a evitarlo.
1 cos||L’ago punge e la mano si addormenta. Per 10 minuti, svantaggio a tutto quello che si fa con quella mano.|
2 cos½|da veleno|L’ago esce di qualche centimetro e punge. Chi fallisce è anche avvelenato per 1 ora.|Avvelenato
3 cos½|da veleno|L’ago porta una dose piena. Chi fallisce è anche avvelenato per 1 ora.|Avvelenato

# Statua del soffio di fuoco|g|*|ud|cts|u|2|u
V Una statua a bocca aperta guarda il passaggio. Il pavimento davanti a lei è più scuro.
C Le macchie scure sono bruciature, aperte a ventaglio. In mezzo c’è una lastra che cede appena.
I Qualcuno pesta la lastra.
F Un chiodo di ferro sotto la lastra la blocca. Dissolvi magie, CD {cd}, spegne la statua per sempre.
1 des½|da fuoco|Una vampata corta, un cono di 3 metri. Le torce spente si accendono.|
2 des½|da fuoco|Un cono di fuoco di 9 metri, e un fumo che brucia gli occhi. Chi fallisce non vede niente fino alla fine del suo prossimo turno.|Accecato
3 des½|da fuoco|Un cono di fuoco di 9 metri. Quello che può bruciare, e che nessuno porta addosso, prende fuoco.|

# Sfera rotolante|x|*|dg|cl|mu|2|u
V Il passaggio scende piano, in curva. Le pareti sono lisce, come lucidate.
C In alto si vede il bordo di un’apertura, larga quanto il passaggio. Sotto, una pietra che balla.
I Qualcuno pesta la pietra che balla.
F Un chiodo di ferro sotto la pietra la blocca. Una nicchia nel muro basta a salvarsi.
2 des½|contundenti|Una palla di pietra rotola giù e si incastra di colpo. Chi fallisce resta stretto fra lei e il muro: per liberarlo, un’azione e Forza CD {cf}.|Trattenuto
3 des|contundenti|Una palla di pietra di 3 metri. Tirate l’iniziativa: lei ha +8, fa 18 metri per turno in linea retta e travolge chi trova. Un’azione e Forza CD 20 le tolgono 4,5 metri di velocità.|Prono

# Bocca nera|g|*|d|sto|u|1|u
V Una grande faccia di pietra esce dal muro. La bocca è spalancata, e dentro è buio.
C La luce della torcia nella bocca non entra. Il pulviscolo ci arriva e sparisce. Arcano CD 20 per capire che cos’è.
I Qualcosa, o qualcuno, entra nella bocca.
F Non si spegne e non si sposta. Si può coprire, o lasciare dov’è.
3 -|da forza|Dentro c’è una sfera annientatrice: quello che entra non esiste più. Chi ci infila una mano prende i danni subito, e di nuovo ogni turno finché non la toglie.|

# Scala a scivolo|x|*|udg|l|u|2
V Gradini larghi e regolari, scavati bene. Quello a metà è un filo più basso.
C Sul bordo dei gradini ci sono cerniere sottili. Quello più basso non è consumato come gli altri.
I Qualcuno pesta il gradino più basso.
F Si salta il gradino. Con arnesi da scasso, CD {cs}, si blocca la cerniera.
1 des|contundenti|I gradini si appiattiscono. Chi fallisce scivola fino in fondo, addosso agli altri.|Prono
2 des|contundenti|La scala diventa uno scivolo che finisce in una cella, e una grata cade dietro l’ultimo che arriva. Per sollevarla: Forza CD {cf}.|Prono
3 des½|taglienti|La scala diventa uno scivolo, e in fondo c’è una fila di lame. Chi riesce si ferma prima.|Prono

# Passerella segata|x|*|udga|p|mu|1
V Assi e corde che scricchiolano. Sembra reggere.
C Due assi sono segate da sotto. Il taglio è chiaro, fresco.
I Passa il secondo. Il primo l’ha solo fatta scricchiolare.
F Il taglio si vede guardando da sotto. Si passa legati, uno alla volta, camminando sui lati.
1 des||Un’asse si spezza e una gamba va giù fino alla coscia. Per tirarla fuori serve un’azione. Quello che si aveva in mano cade di sotto.|Trattenuto
2 des|caduta|Due assi cedono: si cade per {alt} metri. Chi riesce resta appeso, e ha bisogno di una mano per risalire.|Prono
3 des|caduta|La corda si strappa e la passerella si ribalta, con tutti quelli sopra. Sono {alt} metri.|Prono

# Passerella girevole|x|*|ud|p|u|2
V Una lunga lastra di pietra attraversa il vuoto, stretta e senza parapetto.
C La lastra poggia su un perno, al centro. Ai due capi non è fissata a niente.
I Qualcuno supera la metà, e il peso la fa girare.
F In due, uno per parte, la tengono in equilibrio. Un cuneo nel perno la ferma: arnesi da scasso, CD {cs}.
1 des||La lastra si inclina e torna su. Chi fallisce resta appeso con le mani: tirarlo su costa un’azione.|
2 des|caduta|La lastra gira e scarica chi fallisce {alt} metri più sotto. Là in fondo, {fondo}. Poi torna dritta, come se niente fosse.|Prono
3 des|caduta|La lastra gira di scatto: {alt} metri di vuoto. Poi torna dritta, pronta per i prossimi.|Prono

# Lama a pendolo|x|*|ud|cps|u|1
V Un solco dritto attraversa il soffitto, da una parete all’altra. Sotto, il pavimento è rigato.
C Nel solco si vede il filo di una lama. Una lastra del pavimento è più bassa di un dito.
I Qualcuno pesta la lastra.
F Si passa strisciando lungo il muro. Con arnesi da scasso, CD {cs}, si blocca la lastra; una barra di ferro nel solco ferma la lama.
1 des½|taglienti|La lama passa alta, lenta di ruggine. Chi fallisce perde anche una cosa che portava appesa fuori dallo zaino.|
2 des½|taglienti|La lama passa bassa, all’altezza delle ginocchia. Chi fallisce ha la velocità dimezzata finché qualcuno non lo cura.|Prono
3 des½|taglienti|La lama scende e continua a oscillare. Chi attraversa nei 10 round dopo rifà il tiro.|

# Secchio sopra la porta|x|*|ud|s|mu|0||s
V È socchiusa, come se qualcuno fosse appena uscito.
C In cima al battente c’è qualcosa in bilico. Si vede il bordo di un secchio.
I Qualcuno spinge la porta.
F Si apre con un’asta, da un passo di distanza. Oppure si toglie il secchio dall’alto.
1 des||Acqua sporca, e di peggio. Niente danni, ma l’odore resta fino al prossimo bagno: svantaggio a Furtività contro chi ha buon naso.|
2 des|da acido|Calce viva, dritta negli occhi. Chi fallisce non vede finché non usa un’azione per lavarsi con l’acqua.|Accecato
3 des½|da fuoco|Olio bollente, un secchio pieno, su chi entra e su chi gli sta accanto. Dietro la porta c’è il braciere che lo teneva caldo.|

# Maniglia stregata|g|*|udg|so|u|2
V Una maniglia di ottone, lucida. È più pulita di tutto quello che ha intorno.
C Avvicinando la mano, i peli del braccio si alzano. Individuazione del magico dice Invocazione.
I Qualcuno la stringe a mano nuda.
F Un guanto di cuoio o un panno bastano. Dissolvi magie, CD {cd}, la spegne.
1 cos|da fuoco|Scotta. La mano si apre da sola, e quello che teneva cade.|
2 cos|da freddo|La mano resta attaccata, bianca di gelo. Per staccarla: un’azione e Forza CD {cf}, oppure acqua calda.|Trattenuto
3 cos½|da fulmine|Una scarica attraversa chi la stringe e chiunque lo stia toccando.|

# Glifo di interdizione|g|*|udga|soct|u|3|u
V Non c’è niente da vedere. Solo un graffio lungo, che a guardarlo bene sembra un disegno.
C Il graffio è un pezzo di un segno quasi invisibile: un glifo.
I Chi non sa la parola giusta passa, tocca o apre.
F Dissolvi magie, CD {cd}. Se quello che lo porta viene spostato di più di 3 metri, il glifo si rompe da solo.
1 -||Una voce grida nella lingua di chi ha scritto il glifo. Si sente a 90 metri.|
2 sag||Il glifo contiene «blocca persone», contro chi l’ha fatto scattare. Si ripete il tiro alla fine di ogni proprio turno, per 1 minuto.|Paralizzato
3 des½|da fuoco|Rune esplosive: lo scoppio prende tutti entro 6 metri, anche dietro l’angolo. Invece del fuoco puoi scegliere freddo, fulmine, acido o tuono.|

# Filo dei campanelli|x|*|udga|cslp|mu|1
V È tutto fermo. Da qualche parte, qualcosa di metallo tintinna appena.
C {Filo}, a un palmo da terra. In fondo ci sono campanelli, cocci e ossa.
I Qualcuno tocca il filo.
F Si scavalca. Oppure si taglia tenendo fermo il capo giusto: arnesi da scasso, CD {cs}.
1 -||Nessun danno, solo un gran baccano. Chi sta di guardia lo sente a 90 metri, e da adesso non si può più sorprendere.|

# Laccio a scatto|x|*|dga|cs|mu|1
V Un punto stretto: si passa solo in fila.
C A terra c’è un cappio, coperto alla meglio. In alto, un contrappeso legato corto.
I Qualcuno mette il piede nel cappio.
F Un sasso nel cappio lo fa scattare a vuoto. Il nodo del contrappeso si allenta con arnesi da scasso, CD {cs}.
1 des||Il cappio stringe la caviglia e tira. Per tagliarlo basta un’azione.|Prono
2 des|contundenti|Si finisce appesi a testa in giù, a 3 metri da terra. Per liberarsi: un’azione e Acrobazia CD {cf}, oppure 5 danni taglienti alla corda. Poi si cade.|Trattenuto
3 des|contundenti|Il contrappeso è troppo pesante, apposta: chi fallisce sbatte contro tutto quello che trova e resta appeso a 6 metri. Per liberarsi: un’azione e Acrobazia CD {cf}. Poi si cade.|Trattenuto

# Tagliola|x|*|udga|cstl|mu|1
V Per terra c’è uno strato di foglie, polvere e roba portata dal vento.
C Sotto lo strato c’è un cerchio di ferro dentato, con una catena fissata a terra.
I Qualcuno ci mette il piede.
F Un bastone nel mezzo la fa chiudere. Con arnesi da scasso, CD {cs}, si smonta e si può riusare.
1 des|1d4 perforanti|È vecchia e scatta male: graffia ma non tiene. Il rumore del ferro, però, si sente lontano.|
2 des|perforanti|I denti si chiudono sulla gamba e la catena tiene. Per aprirli: un’azione e Forza CD {cf}. Ogni volta che non riesce, 1 danno perforante.|Trattenuto
3 des|perforanti|È una tagliola per bestie grosse. Per aprirla: un’azione e Forza CD {cf}. Finché tiene la gamba, 1d4 danni perforanti all’inizio di ogni turno.|Trattenuto

# Tronco a pendolo|x|kfmps|a|csp|mu|1
V Due corde salgono e si perdono in alto.
C Le corde reggono un tronco, tirato indietro e legato. A trattenerlo c’è {filo}.
I Qualcuno tocca il filo.
F Si striscia sotto. Oppure si taglia il filo restando di lato: arnesi da scasso, CD {cs}.
1 des|contundenti|Il tronco passa alto. Chi fallisce finisce a terra per scansarlo male.|Prono
2 for|contundenti|Il tronco arriva di fianco e spinge chi fallisce a 4,5 metri, fuori dal passaggio.|Prono
3 des½|contundenti|Il tronco ha chiodi lunghi un palmo, e torna indietro: chi è ancora lì il round dopo rifà il tiro.|Prono

# Serratura con la fiala|x|*|udg|os|u|3
V Una serratura pesante, fatta da qualcuno bravo.
C Dentro la toppa c’è un riflesso: vetro. Una fiala sottile, appoggiata al chiavistello.
I Si forza la serratura, o si gira la chiave dalla parte sbagliata.
F Arnesi da scasso, CD {cs}, sfilando la fiala per prima. Oppure si passa dalle cerniere.
1 des||La fiala si rompe e spruzza tintura viola. Non va via per una settimana, e chi cerca un ladro sa che cosa guardare.|
2 cos||Un gas dolciastro riempie 3 metri. Chi fallisce dorme per 1 minuto, o finché non subisce danni o qualcuno non lo scuote.|Privo di sensi
3 des½|da acido|L’acido schizza in faccia e cola nella serratura. Se dietro c’erano carte, sono perdute.|

# Fondo che morde|x|*|udga|o|mu|2
V Dentro c’è qualcosa che luccica, proprio in fondo. Bisogna allungare il braccio.
C Il fondo è più alto di come dovrebbe essere. Ai lati corrono due guide di metallo, unte da poco.
I Si solleva quello che c’è sul fondo.
F Si tiene giù il fondo con un cuneo, o si usa un bastone al posto della mano.
1 des|taglienti|Una lametta scatta di lato e prende le dita. Il sangue macchia tutto, anche quello che si voleva prendere.|
2 des|contundenti|Due ganasce si chiudono sul braccio. Per aprirle: un’azione e Forza CD {cf}, oppure arnesi da scasso CD {cs}.|Trattenuto
3 des½|taglienti|Cade una lama pesante, all’altezza del gomito. Chi fallisce non può usare quel braccio finché non riceve cure magiche o finisce un riposo lungo.|

# Stanza che si allaga|x|*|udg|t|u|2
V Un posto spoglio, in leggera discesa. Odore di umido, e una riga scura sulle pareti, alta.
C La riga scura è il livello dell’acqua. Negli angoli ci sono quattro grate.
I Entra l’ultimo, e la porta si chiude.
F Ogni grata tappata fa guadagnare 1 round. Dalla porta si esce con Forza CD 20, o arnesi da scasso CD {cs}.
1 for||L’acqua sale di colpo fino alle ginocchia e lì si ferma: il meccanismo è rotto. Le torce a terra sono spente, e tutto è terreno difficile.|Prono
2 for|contundenti|L’acqua entra a fiotti e arriva alla vita. Chi fallisce sbatte contro il muro e resta bloccato contro una grata: per staccarsi, un’azione e Forza CD {cf}.|Trattenuto
3 cos|~da soffocamento|In 4 round l’acqua arriva al soffitto. Da lì, ogni round sott’acqua si rifà il tiro.|

# Pareti che si stringono|x|*|d|tc|u|2
V Le pareti sono lisce, senza una ragnatela. Sul pavimento ci sono solchi dritti, paralleli.
C I solchi arrivano fino ai muri e ci passano sotto: i muri si muovono.
I Entra l’ultimo, e dietro di lui si chiude.
F Una barra di ferro fra le pareti fa guadagnare 1 round. Il meccanismo è dietro una pietra: Indagare CD {cs}, poi arnesi da scasso CD {cs}.
2 for|contundenti|Le pareti si fermano a mezzo metro l’una dall’altra. Chi fallisce resta incastrato di traverso, finché qualcuno non trova il meccanismo.|Trattenuto
3 for½|contundenti|In 3 round le pareti si toccano. Il tiro si fa al terzo, e poi ogni round finché non si esce o non si fermano.|

# Olio per terra|x|*|udg|cltp|mu|0||s
V Per terra c’è un riflesso lucido, e un odore grasso, di lampada.
C È olio, versato da poco. Più avanti c’è una lampada accesa, legata a {filo}.
I Il primo passo sull’olio. Il fuoco arriva se si tocca il filo, o se cade una torcia.
F Sabbia, terra o una coperta coprono l’olio. La lampada si spegne con un sasso ben tirato.
1 des||Si scivola. Finché si resta sull’olio, per rialzarsi bisogna rifare il tiro.|Prono
2 des|contundenti|Si scivola fino in fondo, lontano dagli altri. Finché non ci si lava, svantaggio per arrampicarsi e per tenere le cose in mano.|Prono
3 des½|da fuoco|L’olio prende fuoco e brucia per 2 round. Chi ci entra, o ci resta, rifà il tiro.|

# Soffio di polvere|x|*|udga|os|mu|2
V È chiuso, ma non a chiave. Strano.
C Intorno alla fessura c’è una polvere gialla, fine come farina. Dietro si vede un piccolo mantice.
I Si apre.
F Si apre dal lato opposto, trattenendo il fiato. Un panno bagnato sulla faccia dà vantaggio al tiro.
1 cos||Un minuto di starnuti. Nascondersi è impossibile, e le prove di Percezione hanno svantaggio.|
2 cos||Pepe e vetro macinato negli occhi. Chi fallisce non vede per 1 minuto, o finché non usa un’azione per sciacquarsi.|Accecato
3 cos½|da veleno|Spore raccolte da qualcuno che sapeva dove cercarle. Prendono tutti entro 3 metri; chi fallisce è anche avvelenato per 1 ora.|Avvelenato

# Allarme silenzioso|g|*|udga|scplot|u|3
V Non c’è niente. È il posto più tranquillo da quando siete partiti.
C Solo con individuazione del magico: un velo sottile di Abiurazione, largo quanto il passaggio.
I Qualcuno che non è atteso lo attraversa, o tocca quello che protegge.
F Dissolvi magie, CD {cd}. Chi l’ha lanciato può aver lasciato passare qualcuno: un prigioniero potrebbe saperlo.
1 -||Nessuno sente niente. Chi ha lanciato l’incantesimo sì, fino a 1,5 chilometri: si sveglia, e sa che siete arrivati.|

# Pavimento che non c’è|g|*|udga|cptl|u|2
V Si va avanti lisci fino in fondo. Un granello di polvere cade più in là, e non si posa.
C Un sassolino tirato avanti sparisce senza rumore. Quel pezzo è un’illusione.
I Si fa un passo sull’illusione.
F Farina o sabbia mostrano dove finisce il pavimento vero. Dissolvi magie, CD {cd}, cancella l’illusione.
1 des|caduta|Sotto l’illusione c’è un vuoto di {alt} metri. Chi riesce si ferma con un piede nel nulla.|Prono
2 des|caduta|Sotto l’illusione ci sono {alt} metri di vuoto. Sul fondo, {fondo}. Chi cade vede gli altri; gli altri vedono solo il pavimento.|Prono
3 des|caduta|Sotto l’illusione c’è un pozzo di {alt} metri.|Prono

# Runa del gelo|g|*|udga|cstlp|u|2
V Qui fa più freddo che due passi indietro. Il fiato si vede.
C Sotto la brina c’è una runa, larga quanto uno scudo.
I Qualcuno ci passa sopra.
F Si graffia da lontano, con un ferro: Arcano CD {cs}. Un fuoco acceso accanto la cancella in 10 minuti.
1 cos|da freddo|Una folata gelida. Le torce si spengono e l’acqua nelle borracce ghiaccia.|
2 for|da freddo|Il ghiaccio sale fino alle ginocchia di chi è entro 3 metri. Per liberarsi: un’azione e Forza CD {cf}, oppure 5 danni da fuoco.|Trattenuto
3 cos½|da freddo|Uno scoppio di ghiaccio, 6 metri intorno alla runa. Dopo, tutto è terreno difficile.|

# Scritta che parla|g|*|udga|stoc|mu|2
V Qualcuno ha scritto una frase, a lettere piccole. Verrebbe da avvicinarsi per leggerla.
C Le lettere cambiano, se si guardano di lato. È un incantesimo che aspetta qualcuno che legga.
I Qualcuno legge la frase, anche solo con gli occhi.
F Coprirla senza guardarla, o cancellarne una lettera a tastoni. Dissolvi magie, CD {cd}.
1 sag||Chi fallisce la ripete ad alta voce per 1 minuto, e non riesce a smettere.|
2 sag||Chi fallisce sente alle spalle quello che teme di più. Dura 1 minuto; si ripete il tiro alla fine di ogni proprio turno.|Spaventato
3 sag½|psichici|La frase si legge da sola nella testa, sempre più forte. Chi fallisce è anche stordito fino alla fine del suo prossimo turno.|Stordito

# Balestra sotto il telo|x|*|udga|slc|u|1
V In fondo, dritto davanti, c’è qualcosa sotto un telo.
C Sotto il telo c’è una balestra carica. Dal grilletto parte {filo}.
I Si apre, o si tocca il filo.
F Si resta di lato: il colpo va a vuoto. Il filo si taglia con arnesi da scasso, CD {cs}.
1 att|perforanti|Una quadrella, tirata troppo alta: chi non è colpito la sente piantarsi dietro la testa.|
2 att|perforanti|La quadrella ha un arpione e un cavo. Chi è colpito non può allontanarsi: per staccarsi, un’azione e Forza CD {cf}.|Trattenuto
3 att|perforanti|Tre balestre, puntate tutte sullo stesso posto. I danni le contano già insieme.|

# Triboli|x|*|udga|clspt|mu|1|u|s
V Per terra c’è roba sparsa: sassi, schegge, foglie.
C Fra i sassi ci sono chiodi a quattro punte, sparsi per un paio di metri.
I Si attraversa a passo normale.
F A metà velocità si passa senza tirare niente. Con una scopa si fanno da parte.
1 des|1 perforante|Chi fallisce si ferma, e la sua velocità cala di 3 metri finché non recupera almeno 1 punto ferita.|
2 des|1 perforante|I chiodi sono unti di veleno. Chi fallisce si ferma, la sua velocità cala di 3 metri finché non si cura, ed è avvelenato per 1 ora.|Avvelenato

# Moneta inchiodata|x|*|udga|otc|mu|1
V Una moneta d’oro per terra, proprio nel mezzo.
C La moneta non si muove: è fissata a qualcosa che va giù.
I Qualcuno tira la moneta.
F Si lascia dov’è. Oppure si stacca con calma, arnesi da scasso CD {cs}: vale davvero 1 oro.
1 des|1d4 contundenti|Una molla schiaccia le dita. Da qualche parte, qualcuno ride.|
2 des||Quattro paletti scattano su, e una rete si chiude intorno a chi è chinato. Per liberarsi: un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|La moneta era l’ultimo perno. Viene giù tutto quello che c’era sopra: {peso}.|Prono

# Gabbia che cala|x|*|udg|toc|mu|1
V Il posto è vuoto, tranne che nel mezzo. Tutto il resto è stato spostato lungo i lati.
C Per terra c’è un cerchio di fori. In alto, larga uguale, una gabbia.
I Si prende quello che c’è nel mezzo, o ci si mette nel cerchio.
F Una trave di traverso la ferma a metà. Se scatta quando si toglie un peso, si può metterne un altro uguale: Rapidità di mano CD {cs}.
1 des||La gabbia è storta e si incastra a metà. Chi fallisce è dentro, ma esce strisciando con un’azione.|
2 des|contundenti|La gabbia cade e si blocca nei fori. Per sollevarla: Forza CD 20. Per la serratura: arnesi da scasso CD {cs}.|
3 des½|perforanti|La gabbia ha le punte rivolte in basso, e chi fallisce è proprio sotto il bordo. Per tirarlo fuori: un’azione e Forza CD {cf}.|Trattenuto

# Cancello che cala|x|*|ud|scl|u|1
V Un arco più spesso degli altri. La volta è troppo buia per vederne il fondo.
C Nella volta c’è una fila di punte. Le pietre sotto l’arco hanno i buchi per riceverle.
I Passa il secondo del gruppo.
F Un tronco o uno scudo di ferro sotto l’arco lo tengono alto. Il contrappeso è nel muro: arnesi da scasso CD {cs}.
1 -||Il cancello scende piano, con un gran rumore, e c’è tempo per spostarsi. Ma adesso il gruppo è diviso in due. Per alzarlo: Forza CD {cf}.|
2 des|contundenti|Il cancello cade di colpo e taglia in due il gruppo. Chi fallisce finisce dalla parte sbagliata. Per alzarlo: Forza CD 20, o la leva dall’altra parte.|Prono
3 des½|perforanti|Il cancello cade di colpo. Chi fallisce è proprio sotto, e ci resta finché non lo alzano: Forza CD 20.|Trattenuto

# Barili d’olio|x|*|udga|ctps|mu|0||s
V Una fila di barili, accostati di lato. Uno perde.
C Perdono olio. Fra i barili c’è una miccia, che va a finire dietro l’angolo.
I Chi sta nascosto accende la miccia, o qualcuno porta una fiamma troppo vicino.
F Si taglia la miccia, o si bagna. Un barile spinto via da solo è un’arma anche per il gruppo.
1 des|contundenti|I barili sono vuoti, ma rotolano tutti insieme. Chi fallisce finisce a gambe all’aria.|Prono
2 cos||Una fiammata e un muro di fumo nero. Per 1 minuto non si vede a un passo, e chi fallisce tossisce finché resta dentro.|Avvelenato
3 des½|da fuoco|I barili scoppiano uno dopo l’altro: prendono tutti entro 6 metri. Poi il fuoco va avanti per 1 minuto.|

# Braciere del sonno|x|*|ud|to|u|1
V Un braciere manda un filo di fumo dolce. È acceso da poco.
C Il fumo sta basso e non sale. Per terra, intorno, le mosche dormono.
I Si resta vicino per più di 1 minuto, o si smuove il braciere.
F Un mantello bagnato lo spegne. Oppure si apre tutto e si aspetta fuori, 10 minuti.
1 cos||Testa pesante. Per 10 minuti, svantaggio all’iniziativa e a Percezione.|
2 cos||Chi fallisce dorme per 10 minuti, o finché non subisce danni o qualcuno non lo scuote.|Privo di sensi
3 cos½|~da veleno|Il fumo è veleno. Il tiro si rifà ogni round, finché si respira lì dentro.|Avvelenato

# Tela tesa|x|*|udga|cstplo|m|1||t
V L’aria è ferma. Non vola un insetto, e da qualche parte qualcosa gocciola.
C Una tela fitta, quasi trasparente. Vibra appena quando qualcuno si avvicina.
I Qualcuno la tocca.
F Il fuoco la consuma in un round, ma si vede da lontano. Per tagliarla senza farla vibrare: Furtività CD {cs}.
1 for||I fili si attaccano a mani e vestiti: per staccarsi basta un’azione. Ma chi l’ha tessuta adesso sa dove siete.|Trattenuto
2 for||La tela tiene. Per liberarsi: un’azione e Forza CD {cf}, oppure 5 danni da fuoco o taglienti (CA 10). Chi l’ha tessuta arriva in 1d4 round.|Trattenuto
3 for|da veleno|Fra i fili ci sono sacche di veleno, che si rompono addosso a chi si agita. Per liberarsi: un’azione e Forza CD {cf}. Chi l’ha tessuta arriva subito.|Trattenuto

# Fossa con l’inquilino|x|*|udga|ct|m|1||s
V C’è odore di bestia. Qualcosa ha rosicchiato un osso e l’ha lasciato lì.
C Una buca, coperta con {cop}. Da sotto viene un respiro.
I Qualcuno ci mette il piede.
F Carne o una torcia gettate dentro lo tengono occupato. La copertura si toglie con un bastone.
1 des|caduta|Si cade per {alt} metri. L’inquilino è uscito, ma si vede che torna.|Prono
2 des|caduta|Si cade per {alt} metri, in mezzo a {bestie}. Chi fallisce è avvelenato per 1 ora.|Avvelenato
3 des|perforanti|Là sotto qualcosa ha fame. I danni sono la caduta e il primo morso; poi si combatte, da soli, finché gli altri non scendono.|Prono

# Pioggia di sassi|x|*|udga|clps|mu|1||s
V Un punto stretto, con qualcosa di alto da tutti e due i lati.
C In alto c’è una catasta tenuta da un palo. Lì vicino la polvere è smossa, da poco.
I Qualcuno tira via il palo, dall’alto, quando il gruppo è sotto.
F Il palo si può legare, arrivandoci da sopra. Oppure si manda avanti uno solo, sotto uno scudo.
1 des|contundenti|Ghiaia, e poi un sasso grosso. Il passaggio diventa terreno difficile.|
2 des½|contundenti|Il carico chiude il passaggio alle spalle del gruppo. Chi fallisce resta sotto: per tirarlo fuori, un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Viene giù tutto insieme, su un tratto di 9 metri: {peso}.|Prono

# Lamento finto|x|*|udga|tocs|m|2||s
V Qualcuno piange, piano.
C Il pianto è sempre uguale, con la stessa pausa. Non è una persona: è qualcosa che la imita.
I Qualcuno si avvicina a meno di 3 metri.
F Rispondere da lontano: chi imita ripete, e si tradisce. Intuizione CD {cs}.
1 sag||Era un’esca per far voltare tutti. Chi fallisce si accorge tardi che gli manca la borsa delle monete.|
2 for|contundenti|Qualcosa scatta dal buio, prende chi fallisce e lo trascina per 6 metri. Per liberarsi: un’azione e Forza CD {cf}.|Afferrato
3 des½|perforanti|È un’imboscata: lance da tre lati, tutte insieme. Poi si tira l’iniziativa, e chi ha fallito è sorpreso.|

# Grappolo di uova|n|*|udga|tsoc|m|0
V Pendono dall’alto sacche chiare, grandi come una testa. Una si muove.
C Sono piene e tese. Fra l’una e l’altra ci passa appena una persona.
I Qualcuno ne urta una, o fa un rumore forte.
F Si passa uno alla volta: Furtività CD {cs}. Il freddo le addormenta, il fuoco le fa scoppiare.
1 des||Un liquido appiccicoso che puzza. Finché non ci si lava, chi ha deposto le uova sente l’odore da lontano.|
2 cos|da veleno|Escono {bestie} appena nati, a centinaia. Chi fallisce è avvelenato per 1 ora.|Avvelenato
3 cos½|~da veleno|Si rompono una dopo l’altra. {Bestie} appena nati coprono tutti entro 6 metri; il tiro si rifà ogni round, finché non ci si allontana.|Avvelenato

# Muco che incolla|n|*|udga|soplt|mn|1
V Una superficie lucida, come bagnata. Odora di aceto.
C Un topo ci è rimasto attaccato. Muove ancora le orecchie.
I Qualcuno la tocca, o ci si appoggia.
F Sabbia o farina la rendono innocua. Per provarla basta un bastone, che poi resta lì.
1 for||La mano si stacca, il guanto no. Chi fallisce lascia lì una cosa che toccava la superficie.|
2 for||La mano, il piede o l’arma restano attaccati. Per liberarsi: un’azione e Forza CD {cf}, oppure aceto o alcol.|Trattenuto
3 for|~da acido|Incolla e digerisce: i danni si ripetono ogni turno, finché non ci si libera. Un’azione e Forza CD {cf}, oppure aceto o alcol.|Trattenuto

# Vesciche appese|x|*|udga|sct|m|1||s
V Dall’alto pendono sacchetti di pelle, gonfi. Puzzano.
C Dentro, qualcosa fa le bolle. I sacchetti sono legati tutti insieme, con {filo}.
I Qualcuno tocca il filo, o urta un sacchetto.
F Si staccano con una pertica, da lontano. Bucarli stando sotto è una cattiva idea.
1 cos||Liquame. Chi fallisce vomita, e perde la prossima azione.|
2 cos||Una nuvola verde, larga 3 metri. Chi fallisce è avvelenato per 10 minuti.|Avvelenato
3 des½|da acido|Succhi gastrici, a secchiate, su un quadrato di 3 metri. Il cuoio fuma.|

# Totem dei ringhi|g|*|udga|csptl|m|1
V Un palo con teschi di animali, piume e stracci.
C I teschi guardano tutti chi arriva. Si girano, se ci si sposta.
I Un estraneo passa entro 9 metri.
F Si voltano i teschi verso il palo, uno alla volta: Religione o Arcano CD {cs}. O si abbatte da lontano: CA 13, 15 punti ferita.
1 sag||I teschi ringhiano. Chi fallisce arretra di 6 metri senza volerlo, e ora la tana sa che c’è qualcuno.|
2 sag||I teschi urlano. Chi fallisce non riesce ad avvicinarsi al palo, per 1 minuto; ripete il tiro alla fine di ogni proprio turno.|Spaventato
3 cos½|necrotici|I teschi tirano il fiato a chi è entro 9 metri. Dopo, uno di loro ha la voce di chi ha preso più danni.|

# Buchi per le lance|x|*|udg|csl|mu|1||s
V Ai lati ci sono buchi rotondi, all’altezza della cintola. Ne esce aria.
C Dietro i buchi c’è un altro passaggio, e qualcuno che trattiene il fiato.
I Il primo del gruppo arriva a metà.
F Un’asse o uno scudo contro i buchi bastano. Una lancia si può afferrare: Forza contro Forza.
1 att|perforanti|Un bastone appuntito, infilato a caso. Poi risatine, e passi che corrono via.|
2 att|perforanti|Una lancia uncinata si pianta nei vestiti e tira. Chi è colpito resta contro il muro: per staccarsi, un’azione e Forza CD {cf}.|Trattenuto
3 att|perforanti|Le lance escono tutte insieme, dai due lati. I danni le contano già tutte, e il round dopo si ripete.|

# Gradino falso|x|*|udga|l|mu|1
V Una salita ripida. Qualche appoggio è più scuro degli altri.
C Uno degli appoggi è solo incastrato. Sotto è vuoto.
I Qualcuno ci mette tutto il peso.
F Si prova ogni appoggio prima di caricarlo. Quello falso si può segnare con il gesso.
1 des|contundenti|L’appoggio salta via e si scivola giù di qualche metro.|Prono
2 des|perforanti|La gamba finisce in un buco pieno di chiodi rivolti in basso: entra facile, non esce. Per tirarla fuori: un’azione e Forza CD {cf}.|Trattenuto
3 des|caduta|Cede l’appoggio, e con lui un pezzo di salita: {alt} metri.|Prono

# Tesoro maledetto|g|*|udga|o|mu|3
V Una coppa bellissima, da sola. Non ha un filo di polvere addosso.
C Per terra, intorno, ci sono ossa di mani. Individuazione del magico dice Necromanzia.
I Qualcuno la prende.
F Si prende con un panno, senza toccarla. Rimuovi maledizione, o dissolvi magie CD {cd}, la rende una coppa qualunque.
1 sag||Per 1 ora chi fallisce non riesce a posarla, e ne parla di continuo.|
2 sag||Chi fallisce la vuole per sé: per 1 minuto non fa altro che guardarla, e non lascia che altri la tocchino.|Affascinato
3 cos½|~necrotici|La coppa beve dalla mano che la stringe. Il tiro si rifà ogni turno; quando riesce, la mano si apre.|

# La cosa nel buco|n|*|udga|os|mn|1
V Un buco profondo un braccio. In fondo c’è qualcosa che brilla.
C Quello che brilla sono due occhi.
I Qualcuno ci infila la mano.
F Una torcia davanti al buco fa uscire chi ci vive. Un bastone con un gancio arriva dove serve.
1 des|1d4 perforanti|Un morso, piccolo e offeso.|
2 cos|da veleno|Il morso brucia. Chi fallisce è avvelenato per 1 ora.|Avvelenato
3 des|~perforanti|Qualcosa prende il polso e tira. I danni si ripetono ogni turno; per liberarsi, un’azione e Forza CD {cf}.|Afferrato

# Terreno che cede|n|*|udga|ctps|n|1
V Sotto i piedi si sente un suono vuoto.
C Una ragnatela di crepe, e la polvere che ci scende dentro.
I Passa il più pesante, o passano in due.
F Si passa uno alla volta, legati, lungo i bordi. Distesi si pesa meno.
1 des|caduta|Si apre un buco: {alt} metri. Sul fondo, {fondo}.|Prono
2 des|contundenti|Si sprofonda fino al petto e si resta incastrati. Per uscire: un’azione e Forza CD {cf}, con vantaggio se qualcuno tira.|Trattenuto
3 des|caduta|Cede tutto, per 6 metri intorno. Il fondo è {alt} metri più sotto.|Prono

# Scivoloso|n|*|udga|lp|n|0
V È tutto bagnato e lucido, e consumato nel mezzo.
C Una patina scivola come sapone. Da un lato non c’è niente a cui tenersi.
I Si va a passo normale, o si corre.
F A metà velocità non si tira. Una corda tesa dà vantaggio.
1 des|1d4 contundenti|Si scivola, e si arriva in fondo di schiena.|Prono
2 des|contundenti|Si cade male. Chi fallisce ha una caviglia storta: velocità dimezzata fino al prossimo riposo breve.|Prono
3 des|caduta|Si vola di lato, per {alt} metri.|Prono

# Crollo in arrivo|n|*|udga|cstl|n|0
V Ogni tanto cade un sassolino. Poi un altro.
C Le crepe sono larghe e fresche. Tiene per miracolo.
I Un rumore forte, un’esplosione, un colpo dato male.
F Silenzio e passi leggeri: prova di Furtività di gruppo, CD {cs}. Per puntellare servono 10 minuti.
1 des½|contundenti|Una scarica di sassi, e una nuvola di polvere: per 1 round non si vede a un passo.|
2 des½|contundenti|Crolla un lato. Chi fallisce resta bloccato sotto il peso: per tirarlo fuori, un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Viene giù tutto, su un tratto di 9 metri: {peso}. Il passaggio non c’è più.|Prono

# Muffa che soffia|n|*|udga|ostc|n|1
V Una muffa pelosa, di un bel giallo, copre tutto quello che è rimasto umido.
C I peli si piegano verso chi respira.
I Qualcuno la tocca, o apre quello che copre.
F Il fuoco la uccide in un round. Un panno bagnato sulla bocca dà vantaggio al tiro.
1 cos||Occhi rossi e tosse. Per 1 ora, svantaggio alle prove di Percezione.|
2 cos|da veleno|Una nuvola di spore, larga 3 metri. Chi fallisce è avvelenato per 1 ora.|Avvelenato
3 cos½|~da veleno|Una nuvola larga 6 metri. Chi fallisce continua a tossire spore: rifà il tiro ogni turno, finché non riesce.|Avvelenato

# Nido disturbato|n|*|udga|osctl|n|1
V Un fruscio, come carta che si muove da sola.
C In una fessura lì accanto ci sono {bestie}. Tanti.
I Qualcuno sposta o urta quello che li copre.
F Il fumo li calma. Il cibo li sposta.
1 des|1d4 perforanti|Qualche morso, e un bello spavento.|
2 cos|da veleno|Escono {bestie}, e mordono la prima cosa calda. Chi fallisce è avvelenato per 1 ora.|Avvelenato
3 cos½|~da veleno|Escono a centinaia e coprono chi è entro 3 metri. Il tiro si rifà ogni round, finché non ci si allontana.|Avvelenato

# Aria cattiva|n|*|udg|ctlspo|n|1
V Le fiamme si abbassano. C’è odore di uova marce.
C Per terra ci sono insetti e un topo, morti senza un segno.
I Si resta più di 1 minuto, o ci si entra con una fiamma.
F Si spengono le fiamme e si passa trattenendo il fiato. Se si apre qualcosa dall’altra parte, l’aria gira.
1 cos||Mal di testa e nausea. Svantaggio alle prove di Intelligenza e di Saggezza, finché non si sta 10 minuti all’aria.|
2 cos||Chi fallisce sviene. Si riprende dopo 1 minuto all’aria buona.|Privo di sensi
3 des½|da fuoco|Il gas prende fuoco alla prima fiamma, e la vampata riempie tutto lo spazio.|

# Terreno che inghiotte|n|dpsfg|ga|ct|n|1
V Un tratto piatto e liscio. Non ci cresce niente.
C La superficie trema un po’, quando ci si cammina vicino.
I Si fa un passo dentro.
F Un bastone davanti ai piedi. Chi ci finisce si sdraia, e gli altri tirano una corda.
1 for||Si esce, ma uno stivale resta dentro. Finché non lo si recupera, il terreno normale vale come difficile.|
2 for||Si affonda fino alla vita. Per uscire: un’azione e Forza CD {cf}, con vantaggio se qualcuno tira.|Trattenuto
3 for|~da soffocamento|In 3 round si va sotto del tutto; da lì, danni ogni turno. Per uscire: un’azione e Forza CD {cf}, con vantaggio se qualcuno tira.|Trattenuto

# Ghiaccio sottile|n|gm|ga|cpt|n|1
V Una lastra bianca, liscia. Qualcosa scricchiola, ma lontano.
C In mezzo il ghiaccio è più scuro: lì l’acqua è vicina.
I Passa il più pesante, o passano in due.
F Distesi, lontani uno dall’altro, con una corda fra tutti.
1 des|da freddo|Un piede nell’acqua gelida. Per 1 ora, chi fallisce batte i denti e non riesce a essere silenzioso.|
2 des|da freddo|Si finisce in acqua fino al petto. Per uscire: un’azione e Atletica CD {cf}. Finché non ci si asciuga, svantaggio alle prove di Forza e di Destrezza.|Trattenuto
3 des|~da freddo|Si va sotto, e la corrente porta via dal buco. Ogni round: Atletica CD {cf} per tornarci, o altri danni.|

# Acqua all’improvviso|n|*|udga|clt|n|2
V Per terra è tutto pulito, come lavato. Ai lati ci sono righe orizzontali, più alte di una testa.
C L’aria si muove tutta in una direzione: qualcosa la spinge. Poi si sente il rombo.
I Ha piovuto più su, o qualcuno ha aperto una chiusa. Arriva in 1 round.
F Salire di due metri basta. Chi è legato a qualcosa di fermo ha vantaggio.
1 for||L’acqua arriva alle ginocchia, e porta via tutto quello che è a terra.|Prono
2 for|contundenti|L’onda trascina chi fallisce per 9 metri, lontano dagli altri.|Prono
3 for½|contundenti|Un muro d’acqua, con dentro {peso}. Chi fallisce è trascinato per 18 metri.|Prono

# Rampicante goloso|n|ckfmps|udga|cspol|n|1
V Una pianta dalle foglie larghe, bellissima. Non c’è un uccello in giro.
C Fra le foglie ci sono ossicini. I viticci si girano piano verso chi arriva.
I Qualcuno la sfiora.
F Il fuoco e il sale la fanno ritirare. Per tagliarla tutta servono 10 minuti.
1 for||Un viticcio prende il mantello, o lo zaino, e non lo molla. Si taglia con un’azione.|
2 for|contundenti|I viticci stringono braccia e gambe. Per liberarsi: un’azione e Forza CD {cf}, oppure 10 danni taglienti alla pianta (CA 11).|Trattenuto
3 for|~contundenti|I viticci stringono e sollevano da terra. I danni si ripetono ogni turno. Per liberarsi: un’azione e Forza CD {cf}, oppure 10 danni taglienti (CA 11).|Trattenuto

# Passaggio marcio|n|*|udga|p|n|0
V È vecchio, e due pezzi mancano già.
C I punti su cui poggia sono sbriciolati. Regge una persona, non due.
I Passa il secondo, o qualcuno corre.
F Uno alla volta, leggeri, con una corda in vita. Gli zaini passano dopo.
1 des||Un pezzo si rompe sotto il piede. Chi fallisce si salva, ma perde quello che aveva in mano.|
2 des|contundenti|Una gamba sfonda, e si resta incastrati sopra il vuoto. Per uscire: un’azione e Forza CD {cf}.|Trattenuto
3 des|caduta|Cede di colpo: {alt} metri. Di sotto, {fondo}.|Prono

# Quello che preme dietro|n|*|udga|so|n|1
V È gonfia nel mezzo, come se spingesse verso fuori.
C I bordi sono piegati, e ne esce un filo di sabbia. Dietro c’è qualcosa che preme.
I Si apre.
F Si apre di uno spiraglio, stando di lato, con una corda. Poi si aspetta che si svuoti.
1 for||Esce una valanga di sabbia, fango e roba vecchia.|Prono
2 for|contundenti|Esce tutto insieme, e seppellisce fino al petto chi è davanti. Per liberarsi: un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Escono {peso}, e poi l’acqua. Prende tutti entro 4,5 metri.|Prono

# Cristalli che cantano|n|*|dg|tcops|n|1
V Cristalli sottili, dappertutto. Ogni passo fa un piccolo suono.
C Il suono cresce e non si spegne. Uno dei cristalli è già incrinato.
I Una voce alta, metallo che batte, un incantesimo che fa rumore.
F Si parla piano, e si avvolge il metallo nella stoffa. L’incantesimo «silenzio» risolve tutto.
1 cos||Un fischio nelle orecchie, per 1 minuto.|Assordato
2 cos|da tuono|Il suono piega in due. Chi fallisce non sente più niente per 1 ora.|Assordato
3 cos½|da tuono|Si rompono tutti insieme, su chiunque sia entro 9 metri.|Assordato

# Polvere che brucia|n|*|udg|toscl|nu|1
V L’aria è piena di polvere finissima, che resta sospesa nella luce.
C Farina, carbone o spore: così fitte, bruciano.
I Una fiamma, o una scintilla.
F Acqua. Oppure 10 minuti senza muoversi, finché non si posa. La luce magica non è un pericolo.
1 des|da fuoco|Una fiammata breve. Ciglia e sopracciglia non ci sono più.|
2 des|da fuoco|Un lampo. Chi fallisce non vede niente per 1 minuto.|Accecato
3 des½|da fuoco|L’aria esplode, e prende tutti quelli che ci sono dentro.|

# Fiato della terra|n|mdgs|ga|ctpl|n|1
V Una fessura fischia piano. Intorno, la roccia è bianca e calda.
C Il fischio si ferma, e poco dopo ricomincia: il vapore arriva a ondate.
I Si passa nel momento sbagliato.
F Si conta: fra un getto e l’altro c’è il tempo di passare. Sopravvivenza CD {cs}.
1 des|da fuoco|Un getto breve. Chi fallisce salta indietro, e si ritrova al punto di prima.|
2 des|da fuoco|Il vapore prende in faccia. Chi fallisce non vede niente per 1 minuto.|Accecato
3 des½|da fuoco|Un getto pieno, alto come un campanile. Riparte ogni 1d4 round.|

# Riflesso|n|dgsm|a|ctlp|n|0
V La luce rimbalza dappertutto. Per guardare avanti bisogna strizzare gli occhi.
C Quello che sembra terreno, più avanti, è solo luce.
I Si cammina a lungo senza ripararsi.
F Una benda sottile sugli occhi, o mettersi in viaggio all’alba.
1 cos||Occhi che lacrimano. Svantaggio a Percezione fino al prossimo riposo breve.|
2 cos||Chi fallisce non vede più niente, per 1 ora o finché non riposa al buio.|Accecato
3 des|caduta|Nel bagliore non si vede il bordo: {alt} metri di salto.|Prono

# Sacca di Kaos|g|*|udga|cstplo|n|1
V L’aria sa di metallo. Le ombre vanno dalla parte sbagliata.
C C’è un punto dove lo spazio trema, come sopra un fuoco. Arcano: lì il Kaos è fitto.
I Qualcuno ci passa in mezzo, o lancia un incantesimo entro 9 metri.
F Si scarica da sola, in 1 ora. Dissolvi magie, CD {cd}, la chiude.
1 car||Tira un effetto lieve alla voce Kaos di questo generatore. Lo subisce chi fallisce.|
2 car||Per chi fallisce il peso si rovescia: resta sospeso a 3 metri da terra, per 1 minuto. Si ripete il tiro alla fine di ogni proprio turno.|Trattenuto
3 car½|da forza|Il Kaos si scarica su tutti entro 6 metri. Poi tira un effetto violento alla voce Kaos di questo generatore.|

# Boleto stridente|n|kfmpcsg|udga|ctos|nm|0|u
V Un fungo alto come un uomo, viola e molle. Sembra rivolto verso chi arriva.
C È un boleto stridente: se vede luce o movimento, strilla.
I Una luce, o qualcuno, entro 9 metri.
F Al buio e lentamente: Furtività CD {cs}. Abbatterlo fa rumore una volta sola.
1 -||Strilla, e continua per 1d4 round dopo che ci si allontana. Si sente fino a 90 metri: per 10 minuti, quello che vive qui viene a vedere.|

# Quello che tiene su tutto|n|*|udga|o|n|1
V Sporge a metà da un mucchio, e si capisce che vale qualcosa.
C È lui che regge il resto. Se lo si muove, si muove anche il mucchio.
I Qualcuno lo tira.
F Si toglie il mucchio dall’alto, un pezzo alla volta: 10 minuti. O si puntella: Atletica CD {cs}.
1 des|contundenti|Il mucchio si siede, e pesta le dita. Quello che si voleva prendere adesso è più in fondo.|
2 des|contundenti|Il mucchio si chiude sul braccio. Per tirarlo fuori: un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Il mucchio reggeva anche il resto: {peso}, su tutti entro 3 metri.|Prono

# Pali sott’acqua|x|ps|ga|cpt|mu|2||s
V L’acqua arriva al ginocchio, ferma e marrone.
C Sotto la superficie ci sono punte, tutte rivolte verso chi arriva.
I Si cammina a passo normale, o si cade di sotto.
F Un bastone davanti ai piedi, e metà velocità.
1 des|1d4 perforanti|Uno stivale bucato. Da qui in avanti fa rumore a ogni passo.|
2 des|perforanti|Il palo entra nella gamba. Chi fallisce si ferma, e finché non riceve cure ha la velocità dimezzata.|Prono
3 des|perforanti|I pali sono fitti, e chi inciampa ci cade sopra.|Prono

# Pozza avvelenata|x|dpfmk|uga|ot|mu|1||s
V Acqua limpida, in un posto dove non ci si aspetta di trovarla.
C Niente impronte di animali. Sul fondo c’è un sacchetto, legato a una pietra.
I Qualcuno beve, o ci riempie la borraccia.
F Si toglie il sacchetto e si aspetta un giorno. Purificare cibo e bevande la rende buona subito.
1 cos||Crampi. Per 1 ora non si corre, e non per modo di dire.|
2 cos|da veleno|Chi fallisce è avvelenato fino al prossimo riposo lungo.|Avvelenato
3 cos½|da veleno|Il veleno lavora dopo 10 minuti, quando hanno bevuto tutti.|Avvelenato

# Valanga|x|gm|a|clp|mu|1||s
V Un pendio bianco, senza una traccia. È tutto così silenzioso.
C In alto c’è un taglio nella neve, dritto, fatto con una pala. Qualcuno aspetta lì accanto.
I Un corno, un grido, un botto, quando il gruppo è nel mezzo.
F Uno alla volta, lontani, senza parlare. Chi arriva in cima per primo può far scappare chi aspetta.
1 for||Una lingua di neve porta chi fallisce 9 metri più in basso.|Prono
2 for|contundenti|Chi fallisce è sepolto fino al collo. Per tirarlo fuori: un’azione e Forza CD {cf}.|Trattenuto
3 for|~da soffocamento|Chi fallisce è sepolto del tutto, e prende danni ogni turno finché non lo trovano (Percezione CD {cs}) e non lo tirano fuori (Forza CD {cf}).|Trattenuto

# Tombino|x|c|ua|cl|u|1
V Acqua per terra, e un tombino proprio dove conviene passare.
C Il tombino è appoggiato storto. Sotto si sente gocciolare, molto in basso.
I Qualcuno ci mette il piede.
F Un piede di porco lo rimette dritto. Di sotto, intanto, c’è un passaggio.
1 des||La gamba va giù fino alla coscia. Fa male soprattutto all’orgoglio.|Prono
2 des|caduta|Si cade per {alt} metri, nelle fogne. Il tombino torna a posto da solo.|Prono
3 des|caduta|Qualcuno ha tolto la scala: {alt} metri, dritti.|Prono

# Carro senza freno|x|ckm|ua|lc|mu|1||s
V Una strada in discesa. In cima, un carro carico è fermo di traverso.
C Sotto le ruote c’è solo un cuneo, e al cuneo è legata una corda.
I Qualcuno tira la corda, quando il gruppo è a metà.
F Si taglia la corda, o si arriva al carro per primi. Un portone basta per ripararsi.
1 des|contundenti|Il carro è vuoto e leggero. Fa soprattutto un gran rumore.|Prono
2 des½|contundenti|Il carro si schianta di fianco e blocca chi fallisce contro il muro. Per liberarlo: un’azione e Forza CD {cf}.|Trattenuto
3 des½|contundenti|Il carro porta pietre, e in fondo si rovescia. Prende tutta la strada.|Prono

# Vaso dal terzo piano|x|c|ua|cs|u|0||s
V Finestre aperte, panni stesi. Nessuno affacciato.
C Su un davanzale c’è un vaso molto grande. Una mano lo sta girando.
I Qualcuno passa sotto la finestra.
F Si cammina rasenti all’altro muro. O si saluta: chi si sente visto lascia perdere.
1 des|contundenti|Terra, cocci e gerani. La finestra si chiude.|
2 des|contundenti|Il vaso era pieno di calce. Chi fallisce non vede finché non usa un’azione per lavarsi.|Accecato
3 des½|contundenti|Non era un vaso, era un’incudine.|Prono

# Fuoco nelle stoppie|x|kfd|a|ct|mu|0||s
V Erba secca, alta fino alla vita. Il vento viene di fronte.
C C’è una striscia d’erba tagliata, tutto intorno. Odora di olio.
I Qualcuno la accende, dalla parte del vento.
F Si brucia un pezzo per primi e ci si mette dove è già bruciato: Sopravvivenza CD {cs}.
1 cos||Fumo e scintille. Per 10 minuti chi fallisce tossisce, e non può nascondersi.|
2 cos|da fuoco|Il fuoco chiude tutte le uscite tranne una. Chi fallisce è avvelenato dal fumo per 10 minuti.|Avvelenato
3 des½|da fuoco|Il fuoco corre più di un cavallo. Chi è ancora nell’erba il round dopo rifà il tiro.|

# Lumini nella nebbia|g|psf|ga|ctp|mn|2
V Nebbia bassa. Più avanti c’è una luce, come una lanterna portata a mano.
C La luce si ferma quando ci si ferma. Non ha una mano che la porta.
I Qualcuno la segue.
F Si spengono tutte le luci, e quella perde interesse. Chi è legato agli altri non si allontana.
1 sag||Chi fallisce la segue per un’ora, e torna dalla parte opposta. Sicuro di essere andato dritto.|
2 sag||Chi fallisce le va dietro per 1 minuto e non sente chi lo chiama. Ripete il tiro se subisce danni, o se qualcuno lo scuote.|Affascinato
3 sag½|~da soffocamento|Chi fallisce la segue nell’acqua fonda. Il tiro si rifà ogni turno; quando riesce, ci si accorge di essere sotto.|

# Stanza della sabbia|x|d|ud|tcs|u|2
V Un filo di sabbia scende da un angolo, sottile. Per terra ce n’è già un mucchietto.
C Il soffitto è fatto di tramogge. La sabbia che scende è solo quella che sfugge.
I Entra l’ultimo, e si chiude.
F I mantelli tappano una bocca su quattro. La porta si apre verso l’interno, quindi bisogna far presto: Forza CD 20 dal terzo round.
1 for||Esce sabbia fino alle caviglie, e poi si inceppa. È terreno difficile.|Prono
2 for||La sabbia arriva al petto e si ferma. Per uscire: un’azione e Forza CD {cf}, con vantaggio se qualcuno tira.|Trattenuto
3 for|~da soffocamento|In 4 round la sabbia arriva sopra la testa. Da lì, ogni round si rifà il tiro.|Trattenuto

# La marea|n|s|ga|ctlso|n|1
V Sabbia bagnata, conchiglie, alghe anche sulle pareti.
C Le alghe sono bagnate fino in alto: qui l’acqua arriva sopra la testa.
I Passa mezz’ora. Se fuori c’è luna piena, meno.
F Si guarda l’ora della marea prima di entrare: Natura CD {cs}. Più in alto c’è una nicchia asciutta.
1 for||Un’onda alla vita. Tutto quello che non era in una borsa chiusa è bagnato.|Prono
2 for|contundenti|La corrente spinge chi fallisce sotto una sporgenza e lo tiene lì. Per uscire: un’azione e Atletica CD {cf}.|Trattenuto
3 cos|~da soffocamento|L’uscita è sott’acqua, 18 metri più in là. A ogni round passato sotto si rifà il tiro.|
`;
const AMB = 'ckfmdpsg';
// {cosa}: per i luoghi chiusi conta il luogo, all'aperto l'ambiente. Due modi per ognuno.
const righe = s =>
  s
    .trim()
    .split('\n')
    .map(l => l.split('|').map(x => x.trim()));
const SLOT = (() => {
  const o = {};
  const k = ['U', 'D', 'G'].concat([...AMB]);
  for (const [n, t] of Object.entries({
    cop: `assi marce e un tappeto|una stuoia e un dito di polvere
una lastra sottile, uguale alle altre|assi dipinte a finta pietra
una pelle tesa e ghiaia|rami e terriccio
assi e terra battuta|un telo e fango secco
paglia e zolle d’erba|canne e letame
rami e foglie secche|muschio e rametti
rami e ghiaia|una pelle e pietrisco
una stuoia e un palmo di sabbia|una vela da carro e sabbia
canne e fango|giunchi e foglie marce
una vela vecchia e sabbia|una rete e alghe
una stuoia e neve fresca|pelli e un dito di neve`,
    peso: `travi, tegole e calcinacci|mattoni e mezzo solaio
blocchi di pietra|pietre squadrate e polvere
massi e stalattiti|rocce grandi come barili
mattoni e travi|tegole e un pezzo di cornicione
tronchi e pietre di confine|balle di fieno e sassi
tronchi|rami grossi e un nido
massi|pietre e mezzo pendio
blocchi di arenaria|sassi e sabbia
tronchi fradici|fango e radici
sassi e casse piene|scogli e un relitto
lastroni di ghiaccio|neve dura e pietre`,
    filo: `uno spago nero|un filo di seta
un filo di ferro sottile|un cavo sottile, senza polvere
un tendine secco|una corda annerita col fumo
uno spago color polvere|un filo da calzolaio
uno spago color terra|un crine di cavallo
una liana sottile|una radice che non è una radice
un laccio di cuoio|una cordicella grigia
un crine intrecciato|un filo color sabbia
una radice sfilacciata|un giunco intrecciato
una lenza da pesca|una cima sottile, chiara di sale
un filo coperto di brina|un nervo teso, bianco di neve`,
    fondo: `acqua di scolo|il pavimento di sotto
ossa vecchie|acqua ferma e nera
acqua nera e gelida|un cumulo di pietre
macerie|acqua di fogna
fango|un vecchio pozzo asciutto
un intrico di radici|foglie marce fino al ginocchio
pietrisco|un torrente che non si vedeva
sabbia dura|una grotta asciutta
acqua torbida|fango fino al ginocchio
acqua di mare|scogli bagnati
ghiaccio vivo|acqua che ghiaccia in fretta`,
    bestie: `ragni neri|scarafaggi col pungiglione
scorpioni|ragni bianchi
millepiedi lunghi un braccio|ragni ciechi
ragni neri|scorpioni di cantina
calabroni|serpentelli
serpentelli|ragni pelosi
serpentelli|scorpioni grigi
scorpioni|ragni color sabbia
serpentelli d’acqua|millepiedi rossi
serpentelli di scoglio|insetti di mare
ragni pallidi|vermi del ghiaccio`
  }))
    o[n] = Object.fromEntries(righe(t).map((r, i) => [k[i], r]));
  return o;
})();
export const AMBIENTI = [
  ['c', 'Città', 'in città'],
  ['k', 'Campagna', 'in campagna'],
  ['f', 'Foresta', 'in una foresta'],
  ['m', 'Montagna', 'in montagna'],
  ['d', 'Deserto', 'nel deserto'],
  ['p', 'Palude', 'in una palude'],
  ['s', 'Costa e mare', 'sulla costa'],
  ['g', 'Ghiacci', 'fra i ghiacci']
];
export const LUOGHI = [
  ['u', 'Urbano'],
  ['d', 'Dungeon'],
  ['g', 'Grotta'],
  ['a', 'All’aperto']
];
export const PUNTI = [
  ['c', 'Corridoio o sentiero'],
  ['p', 'Passerella o ponte'],
  ['s', 'Porta o passaggio'],
  ['l', 'Scala o pendio'],
  ['t', 'Stanza o spiazzo'],
  ['o', 'Forziere o oggetto']
];
export const GRAVI = [
  ['1', 'Leggera'],
  ['2', 'Invalidante'],
  ['3', 'Letale']
];
export const CHI = [
  ['m', 'Mostri'],
  ['u', 'Umani e altri popoli'],
  ['n', 'L’ambiente']
];
export const MODI = [
  ['x', 'Meccanica'],
  ['g', 'Magica'],
  ['n', 'Naturale']
];
// dove sta: luogo e punto insieme
export const DOVE = {
  u: {
    c: 'In un vicolo o in un corridoio',
    p: 'Su una passerella fra due edifici',
    s: 'Su una porta',
    l: 'Su una scala',
    t: 'In una stanza',
    o: 'In un baule o in un mobile'
  },
  d: {
    c: 'In un corridoio del dungeon',
    p: 'Su una passerella del dungeon',
    s: 'Su una porta del dungeon',
    l: 'Su una scala del dungeon',
    t: 'In una sala del dungeon',
    o: 'Su un forziere, nel dungeon'
  },
  g: {
    c: 'In una strettoia della grotta',
    p: 'Su un ponte di roccia, in grotta',
    s: 'All’ingresso di una grotta',
    l: 'Su una discesa, in grotta',
    t: 'In una caverna',
    o: 'In una nicchia della grotta'
  },
  a: {
    c: 'Su un sentiero',
    p: 'Su un ponte',
    s: 'In un punto dove si passa per forza',
    l: 'Su un pendio',
    t: 'In uno spiazzo',
    o: 'Accanto a qualcosa che fa gola'
  }
};
// chi l'ha messa: da che cosa si capisce, e perché
const R = s =>
  s
    .trim()
    .split('\n')
    .map(x => x.trim());
export const MANO = {
  m: R(`Nodi grossi, stretti coi denti.
Puzza di grasso rancido, e c’è un’impronta a tre dita.
È fatta con pezzi rubati: un chiodo di nave, una fibbia, un cucchiaio.
Accanto c’è un mucchietto di ossa rosicchiate: ha già funzionato.
I segni di artigli hanno un giorno, non di più.
È montata bassa: chi l’ha messa arriva alla cintola di un uomo.
È montata alta: chi l’ha messa non pensava ai piccoli. Chi è alto meno di 1,2 metri ha vantaggio.
Un ciuffo di pelo è rimasto impigliato.
Qualcuno ci ha fatto intorno dei disegni: omini che cadono, e altri che ballano.`),
  u: R(`Tagli netti e legno nuovo: chi l’ha montata sa il mestiere.
È vecchia di secoli, ma qualcuno l’ha oliata da poco.
C’è un marchio piccolo: un’iniziale e un numero.
È copiata da un libro, errore compreso. Chi ha letto lo stesso libro ha vantaggio per disinnescarla.
Materiali buoni, lavoro frettoloso: chi l’ha messa aveva paura.
È stata montata da un mancino.
Lì vicino c’è un segno col gesso, per avvisare gli amici.
Accanto c’è un mozzicone di candela, ancora morbido.
È un lavoro fatto a metà: due arnesi sono rimasti lì.`),
  n: R(`Anni di intemperie, e nessuno che aggiusti.
È così da una scossa di qualche mese fa.
Qualcuno ci è già passato: è rimasto uno stivale, uno solo.
Gli animali girano al largo. Il giro che fanno si vede per terra.
Con più luce si vedrebbe subito.
Chi vive da queste parti lo sa, e di solito avvisa. Di solito.
Peggiora: fra una settimana di qui non si passerà più.
Un incantesimo finito male ha lasciato il segno.
Un cartello c’era. È caduto a faccia in giù.`),
  ms: R(`Impronte a tre dita, tante, tutte fresche.
Puzza di grasso rancido.
Un mucchietto di ossa rosicchiate: aspettano spesso, qui.
Qualcuno ha fatto dei disegni lì accanto: omini che cadono, e altri che ballano.
Un ciuffo di pelo è rimasto impigliato.`),
  us: R(`Lì vicino c’è un segno col gesso, per avvisare gli amici.
Accanto c’è un mozzicone di candela, ancora morbido.
Impronte di stivali buoni. Sono almeno in due.
Una bottiglia vuota e un mazzo di carte: aspettavano da ore.
Un’iniziale incisa col coltello, per noia.`),
  t: R(`Fra i fili c’è un bozzolo grande come un uomo.
Fra i fili c’è uno stivale.
Ci sono fili vecchi e fili nuovi: ci lavorano in tanti.
Il disegno è troppo regolare per un ragno qualunque.
Potrebbero essere i Disgregatori: i ragni del manuale di Eco, vicino alla Valle del Grifone, tendono proprio reti così.`),
  ug: R(`Il segno è tracciato con mano sicura, in una volta sola.
È vecchia di anni, ma la magia è ancora viva.
È opera di uno studente: un simbolo è cancellato e riscritto.
Intorno c’è polvere d’argento, spazzata male.
In un angolo c’è una firma, piccolissima.
È stata rinnovata da poco: qualcuno torna a controllarla.
Per terra c’è cera di candela: chi l’ha fatta ci ha messo una notte.`),
  mg: R(`Intorno c’è sangue, ancora lucido.
Offerte marce tutto intorno: frutta, piume, un dente.
È roba vecchia, di un altro popolo: loro la usano e basta.
Le tracce di chi l’ha fatta arrivano fin qui e tornano indietro, sempre uguali.
Chi l’ha fatta si è tagliato: c’è un filo di sangue che si allontana.`),
  ng: R(`Un incantesimo finito male, chissà quando.
Qualcuno ha provato a studiarla: c’è un quaderno, bruciato a metà.
Gli animali girano al largo. Il giro che fanno si vede per terra.
Ieri era un po’ più in là.
Chi vive da queste parti lo sa, e di solito avvisa. Di solito.`),
  mn: R(`Chi ci vive è uscito a cercare da mangiare.
Ci sono resti di almeno tre animali diversi. Uno portava gli stivali.
È qui da una stagione, non di più.
Qualcuno se ne prende cura: ci sono tracce tutto intorno.
Un cacciatore ha lasciato un avviso: tre graffi su una pietra.`),
  un: R(`Un sacco rotto, trascinato fin qui da qualcuno.
È rimasta dopo un lavoro finito in fretta.
Qualcuno l’ha sparsa apposta: ci sono impronte di scarpe dappertutto.`)
};
// ogni trappola prende gli indizi del suo genere: chi la mette, e se è un congegno, una magia o una cosa viva
export const genere = (t, chi) => (t.po === 't' ? 't' : t.po === 's' ? `${chi}s` : t.m === 'x' || chi + t.m === 'nn' ? chi : chi + t.m);
export const PERCHE = {
  m: R(`Difende la tana: i piccoli sono vicini.
Serve a cenare senza fare fatica.
L’hanno messa per gioco, e da qualche parte stanno guardando.
Tiene lontano un altro branco.
Tiene chiuso qualcosa che fa paura anche a loro.
Qualcuno più furbo li paga per tenerla pronta.
Quando scatta, si muovono tutti.
Era per la selvaggina.`),
  u: R(`Protegge un nascondiglio di contrabbandieri.
Serve a guadagnare tempo: di là qualcuno sta scappando.
È una prova: chi la supera è degno di entrare.
Doveva fermare i ladri, e il padrone se n’è dimenticato.
Serve a tenere dentro qualcosa, non fuori qualcuno.
È per una persona precisa, che passa di qui tutti i giorni.
L’ha messa una guardia, ed è perfino legale.
Chi ci cade paga per uscire: è un pedaggio.`),
  n: [''],
  mn: [''],
  t: R(`Protegge le uova.
Serve a cenare senza fare fatica.
Quando vibra, si muovono tutti.`)
};
export const motivi = (t, chi) => PERCHE[genere(t, chi)] || PERCHE[chi];
// un imprevisto in più: testo, genere (x meccanica, c congegno vero, g magica, n naturale, s gente che aspetta), luoghi, chi, punti
export const INPIU = `Fa rumore: chi è lì vicino arriva in 1d4 round.|xn|udga|mun|cpslto
Scatta con un round di ritardo: prende chi chiude la fila, non chi la apre.|cg|udga|mun|cpsl
Ce n’è una seconda, uguale, tre metri più avanti.|xg|udga|mu|ctl
Qualcuno l’ha già fatta scattare, ed è mezza rotta: vantaggio per notarla.|x|udga|mu|cpslto
Chi ci è cascato prima è ancora lì, con le tasche piene: tira un bottino, alla voce Tasche.|xgnst|udga|mun|cpslto
Si ricarica da sola in 1 minuto.|cg|udga|mu|cpslto
La leva per fermarla c’è, ma è dall’altra parte.|c|udg|u|cpslt
Quando scatta, si spengono tutte le luci.|cg|udg|mun|cpslto
Chi l’ha studiata può usarla contro chi insegue.|xgs|udga|mu|cpslt
C’è un modo sicuro di passare: rasenti al lato sinistro.|xg|udga|mu|cplt
Qualcuno c’è già finito, è vivo, e chiede aiuto da ieri.|xnst|udga|mun|cplt
Dissolvi magie la spegne solo per 1 minuto.|g|udga|mu|cpslto
Un incantesimo lanciato lì accanto la fa scattare subito.|g|udga|mu|cpslto
Gocciola: il primo tentativo di disinnescarla ha svantaggio.|x|ga|mu|cpslto
Quando scatta, si apre anche un passaggio che prima non si vedeva.|cg|ud|u|cpslto
È più grande di come sembra: prende anche il passaggio accanto.|n|udga|n|cpslto
Un animale ci è finito dentro, e ne attira altri.|n|ga|n|cpslto
Chi l’ha messa ci ha lasciato un biglietto: «Ve l’avevo detto».|xs|udga|u|cpslto
Chi l’ha preparata è ancora lì vicino, nascosto.|st|udga|mu|cpslto
Sono in pochi: se va male, scappano.|s|udga|mu|cpslto`
  .split('\n')
  .map(l => l.split('|'));
// quali imprevisti vanno bene; un semplice allarme non ne ha
export const imprevisti = (t, x) => {
  if (Object.values(t.e).every(e => e.ts === '-' && !e.d)) return [];
  const k = t.po || t.m,
    c = k === 'x' && !t.lu.includes('a');
  return INPIU.map((r, i) => i).filter(i => {
    const r = INPIU[i];
    return (
      (r[1].includes(k) || (c && r[1].includes('c'))) &&
      r[2].includes(x.lu) &&
      r[3].includes(x.chi) &&
      r[4].includes(x.pu) &&
      !(t.k === 'bocca-nera' && r[1] === 'g')
    );
  });
};
const slug = s =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const TRAPPOLE = TESTI.trim()
  .split(/\n\s*\n/)
  .map(b => {
    const L = b.trim().split('\n'),
      h = L[0].slice(2).split('|'),
      o = {
        n: h[0],
        k: slug(h[0]),
        m: h[1],
        am: h[2] === '*' ? AMB : h[2],
        spec: h[2] !== '*',
        lu: h[3],
        pu: h[4],
        chi: h[5],
        oc: +h[6],
        u: h[7] === 'u',
        po: h[8] || '',
        e: {}
      };
    L.slice(1).forEach(l => {
      const c = l[0],
        t = l.slice(2);
      if (/[123]/.test(c)) {
        const p = t.split('|');
        const ts = p[0].replace('½', '').split('>');
        o.e[c] = {ts: ts[0], poi: ts[1] || '', half: p[0].includes('½'), d: p[1], t: p[2], c: p[3] || ''};
      } else o[c] = t;
    });
    return o;
  });
const alto = s => (s ? s[0].toUpperCase() + s.slice(1) : s);
export const riempi = (t, x, v) => {
  const k = x.lu === 'a' ? x.am : x.lu.toUpperCase();
  return t.replace(/\{([a-zA-Z]+)\}/g, (m, n) => {
    const l = n.toLowerCase();
    if (v && v[l] != null) return v[l];
    const s = SLOT[l] && SLOT[l][k];
    if (!s) return m;
    const w = s[(x.v || 0) % s.length];
    return n[0] !== l[0] ? alto(w) : w;
  });
};
