# Sorgenti del tavolo di Dorea

Il sito pubblicato sta nella radice del repo e lo scrive questa cartella: non si tocca a mano.

## Costruire

```
cd sorgenti
npm install            # una volta: Prettier, ESLint, esbuild. Il sito in sé non dipende da niente
npm run costruisci     # le schede, poi il sito, poi il codice compresso
npm run ordina         # mette in ordine codice e stili
npm run controlla      # ESLint: deve restare a zero
npm run prova          # tutte le prove, in Chrome (npm run prova -- campo. per una parte)
```

Servono anche Python 3 con Pillow e Playwright. Dopo un commit su `main` GitHub Pages pubblica la radice.

## Dove sta che cosa

- `schede/`: le quattro schede. Un modello (`template.html`), uno stile (`base.css`), un motore (`engine.js`, `opzioni.js`, `momenti.js`, `stress.js`); per ogni personaggio i dati (`<id>.data.js`), i colori (`<id>.css`) e il tema (`<id>.theme2.js`). Il motore finisce dentro la pagina: i suoi pezzi si vedono fra loro.
- `sito/`: un modulo per compito. Le pagine sono `index.html`, `master.html` (con `master.js`), `schermo.html` (con `schermo.js`, il tablet) e le schede (`sync.js`, `tavolo.js`, `diario.js`, `inventario.js`). Gli stili dentro il codice hanno davanti `/* css */`, così gli attrezzi li riconoscono.
- `strumenti/`: ordinare e comprimere.
- `arte/`: gli script che hanno disegnato cornici, sfondi e vedute.
- `prove/`: un file per argomento, con un Firestore finto e severo (`mockfs.js`). `safari.py` prova nel motore di Safari, per l'iPad (serve `apt install webkit2gtk-driver xvfb`).

## Regole della casa

- **I dati.** Tutte le scritture e le letture passano da `guardia.js`: conta quelle in sospeso, conserva sul dispositivo del master quelle che la rete non ha ancora portato via, annota gli errori. Un modulo nuovo usa l'`F` che riceve, mai Firestore direttamente. Percorso: `tavoli/<codice>/…`. Il codice del tavolo sta solo nel link condiviso, mai in questo archivio.
- **Niente si muove per sempre.** `quiete.js` ferma le animazioni senza fine quando nessuno tocca; il 3D rallenta e poi si ferma da solo; gli orologi battono solo mentre c'è qualcosa da contare.
- **Tre gradi di grafica.** `grafica.js` decide per tutta l'app: automatica, più bella, più fluida. La classe `lieve` sulla radice toglie trame, ombre e sfondi animati.
- **Gli attrezzi in comune** (`esc`, `LS`, `rid`, ordine alfabetico, immagini rimpicciolite) stanno in `attrezzi.js`: una copia sola.
- **La mappa.** `citta.js` è il visore, con due motori che parlano la stessa lingua: `diorama.js` (3D dal vivo) e `veduta.js` (un'immagine che si sposta: la città fotografata, o il disegno caricato). Le fotografie in `sito/vedute/` si rifanno con `python3 arte/vedute.py` ogni volta che cambia l'aspetto di Dorea.
