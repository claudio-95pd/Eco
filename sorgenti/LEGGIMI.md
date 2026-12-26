# Sorgenti del tavolo di Dorea

- `schede/`: le quattro schede. Motore comune in `engine.js` (+ `stress.js`), stile comune in `base.css`, per ogni personaggio `<id>.data.js`, `<id>.css`, `<id>.theme2.js` e `scene-<id>.jpg`. `python3 build.py` scrive le schede in `schede/out/`; i ritratti, se le immagini originali mancano, vengono ripresi dalle schede già pubblicate nella radice. `python3 qa.py` le controlla.
- `sito/`: scelta del posto (`index.html`), riepilogo del master (`master.html`), sincronizzazione con Firebase (`sync.js`, `config.js`), lavoro offline (`sw.js`). `python3 build_site.py` copia le schede nella radice del sito e genera manifest e icone.

Ordine: `cd sorgenti/schede && python3 build.py && cd ../sito && python3 build_site.py`, poi commit e push: GitHub Pages pubblica da `main`, cartella radice.

Prove: `python3 sorgenti/prove/prove.py [nome]` in Chrome; `python3 sorgenti/prove/safari.py` nel motore di Safari, per l'iPad (serve `apt install webkit2gtk-driver xvfb`).

La mappa: `sito/citta.js` è il visore, con due motori che parlano la stessa lingua: `diorama.js` (3D dal vivo) e `veduta.js` (un'immagine che si sposta: la città fotografata, o il disegno caricato). Le fotografie in `sito/vedute/` si rifanno con `python3 arte/vedute.py` ogni volta che cambia l'aspetto di Dorea.

Tutte le scritture e le letture passano da `sito/guardia.js`: conta quelle in sospeso, conserva sul dispositivo del master quelle che la rete non ha ancora portato via, annota gli errori. Un modulo nuovo usa l'`F` che riceve, mai Firestore direttamente.

Dati di gioco: Firestore, percorso `tavoli/<codice>/pg/<id>` (stato e riepilogo di ogni scheda) e `tavoli/<codice>/cmd/<id>` (stress assegnato dal master). Il codice del tavolo sta solo nel link condiviso, non in questo archivio.
