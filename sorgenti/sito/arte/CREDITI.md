# Crediti della veste grafica

Cornici, placche, materiali e fondali sono disegnati per quest'app: nascono da `sorgenti/arte/pezzi.py`.

Le icone vengono da [game-icons.net](https://game-icons.net), di Lorc, Delapouite e altri autori, con licenza [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). I tracciati sono arrotondati, le forme non sono cambiate.

## I mostri del bestiario (`bestiario.json`)

Questo lavoro include materiale del System Reference Document 5.1 (“SRD 5.1”) di Wizards of the Coast LLC disponibile al sito https://dnd.wizards.com/it/resources/systems-reference-document. L’SRD 5.1 è concesso in licenza sotto l’Attribuzione 4.0 Internazionale di Creative Commons disponibile al sito https://creativecommons.org/licenses/by/4.0/legalcode.it.

I testi vengono dall’edizione italiana dell’SRD 5.1 e sono stati riordinati e in qualche punto accorciati; i numeri sono stati controllati con [5e-database](https://github.com/5e-bits/5e-database) (licenza MIT) e i nomi con [odm-italiano](https://github.com/ziomik/odm-italiano) (CC BY 4.0). Le quattro misure dei mostri improvvisati sono medie calcolate su quei numeri. Si rigenera con `sorgenti/bestiario/estrai.py`.

Gli incantesimi (`incantesimi.json`) vengono dallo stesso documento e sono interi; tiri, dadi e classi sono stati controllati con 5e-database. Quaranta incantesimi che nell’SRD non ci sono compaiono solo con il breve riassunto delle schede del gruppo, segnalato. Si rigenera con `sorgenti/bestiario/magie.py` e poi `magie_gruppo.mjs`. Persone, cianfrusaglie, effetti del Kaos e scontri casuali sono scritti per questa campagna.

Gli oggetti magici (`oggetti.json`) e le dotazioni con i prezzi vengono dallo stesso documento e sono interi; rarità, sintonia, dadi e pesi sono stati controllati con 5e-database. La riga che dice in breve che cosa fanno e il modo in cui si presentano a chi non li conosce sono scritti per quest’app. Le misture dell’Elixirium, i piatti del Gastronomicon e le reliquie del Reliquarium vengono dal manuale di Eco, riassunti; i loro prezzi sono proposte dell’app. Ventidue piccoli oggetti comuni sono inventati, ed è segnalato. Si rigenera con `sorgenti/bestiario/oggetti.py`.

Le regole in breve (`regole.js`) sono riassunte dallo stesso documento, edizione 2014; i numeri sono i suoi. Insegne, clienti e prezzi degli oggetti magici nei negozi (`negozi.js`) sono scritti per quest’app.

Le trappole (`tranelli.js`) segnate con la «u» vengono dallo stesso documento, riassunte; le altre sono scritte per quest’app. CD, bonus e danni seguono le sue tabelle.

Le cifre della scheda di Shamat vengono da EB Garamond (Georg Duffner, Octavio Pardo; SIL Open Font License 1.1).
