"""Le icone dell'app: da game-icons.net (CC BY 3.0, vedi ../sito/arte/CREDITI.md). Serve @iconify-json/game-icons (npm).
Uso: python3 icone.py <cartella node_modules>. Scrive icone.json (per le schede) e ../sito/icone.js (per le altre pagine)."""
import json, os, re, sys
QUI = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(os.path.join(sys.argv[1], '@iconify-json', 'game-icons', 'icons.json')))['icons']
NOMI = dict(
    # le sezioni della scheda e del diario
    scheda_nerian='wolf-head', scheda_johan='visored-helm', scheda_shamat='candle-holder', scheda_coco='old-lantern', scontro='crossed-swords', magia='magic-swirl', doti='laurel-crown', storia='scroll-unfurled', diario='secret-book',
    cronache='quill-ink', codex='spell-book', posta='envelope', zaino='knapsack', manuale='bookshelf',
    # le caratteristiche
    FOR='mailed-fist', DES='feather', COS='oak', INT='open-book', SAG='barn-owl', CAR='drama-masks',
    # le voci del Codex
    luoghi='castle', attivita='shop', personaggi='cowled', missioni='flag-objective', mostri='direwolf', fazioni='tattered-banner', fede='heraldic-sun', magie='star-swirl', antico='tied-scroll', oggetti='gem-pendant', altro='perspective-dice-six-faces-random', negozio='swap-bag', locanda='beer-stein', bottega='anvil', servizi='key',
    # il tavolo del master
    tavolo='tabletop-players', mappa='treasure-map', dado='dice-twenty-faces-twenty', scena='theater-curtains', clessidra='hourglass', falo='campfire', notte='night-sleep', livello='laurels', legami='linked-rings', suoni='lyre', schermo='lantern-flame', master='crown', attacco='broadsword', prova='crystal-ball', genera='cauldron', kaos='bolt-spell-cast', bottino='locked-chest', ancora='cycle', pozione='round-bottom-flask', difesa='shield-reflect', chiudi='cancel', regole='scales', cerca='magnifying-glass', ago='sewing-needle', stalla='horseshoe', trappola='box-trap', erbe='herbs-bundle',
    # il campo di battaglia
    campo='hill-conquest', passi='footsteps', porta='entry-door', torcia='primitive-torch', muro='brick-wall', area='explosion-rays', occhio='semi-closed-eye', pennello='large-paint-brush', corsa='run', cassa='wooden-crate',
    # le condizioni
    accecato='blindfold', affascinato='charm', afferrato='grab', assordato='hearing-disabled', avvelenato='poison-bottle', incapacitato='knockout', invisibile='invisible', paralizzato='frozen-body', pietrificato='stone-bust', prono='falling', spaventato='terror', stordito='stoned-skull', trattenuto='manacles', svenuto='coma', concentrazione='meditation', benedetto='prayer', anatema='evil-eyes', marchiato='convergence-target')
# le armi e gli incantesimi negli attacchi: servono solo alle schede, le altre pagine non le caricano
SOLO_SCHEDE = dict(a_spadone='broadsword', a_ascia='war-axe', a_lancia='stone-spear', a_calcio='bo', a_giavellotto='barbed-spear', a_punizione='winged-sword', a_campana='ringing-bell', a_armasp='spinning-sword', a_dardo='comet-spark',
    a_balestra='crossbow', a_mazza='flanged-mace', a_guardiani='angel-wings', a_raggio='sinusoidal-beam', a_pugnale='plain-dagger', a_sussurri='psychic-waves', a_marchio='evil-eyes', a_sortilegio='cursed-star')
# i posti della città: le usano solo la mappa e Dorea in 3D (sito/insegne.js)
SOLO_MAPPA = dict(molo='anchor', pesce='double-fish', cantiere='sailboat', legno='hand-saw', forno='bread', macello='meat-cleaver', tempio='church', cimitero='tombstone', guardia='stone-tower', porta='medieval-gate', piazza='well', bosco='pine-tree', casa='family-house', covo='cave-entrance', cripta='crypt-entrance', soldi='two-coins', acqua='waves', ponte='bridge', quartiere='village', libri='book-pile', cartello='direction-signs', campi='windmill', bottega='flat-hammer')
def corto(b): return re.sub(r'(?<=\d)\.(\d)\d+', r'.\1', b.replace(' fill="currentColor"', '').replace('fill="currentColor" ', ''))
manca = [v for v in list(NOMI.values()) + list(SOLO_SCHEDE.values()) + list(SOLO_MAPPA.values()) if v not in d]; assert not manca, manca
G = {k: corto(d[v]['body']) for k, v in NOMI.items()}
json.dump(dict(G, **{k: corto(d[v]['body']) for k, v in SOLO_SCHEDE.items()}), open(os.path.join(QUI, 'icone.json'), 'w'), ensure_ascii=False, indent=0)
open(os.path.join(QUI, '..', 'sito', 'icone.js'), 'w').write('// le icone dell\'app, da game-icons.net (CC BY 3.0, crediti in arte/CREDITI.md); si rigenera con sorgenti/arte/icone.py\nexport const G=' + json.dumps(G, ensure_ascii=False, separators=(',', ':')) + ";\n// cls: classi in più; sz: lato in punti, se non lo decide lo stile\nexport const gi=(n,cls,sz)=>'<svg class=\"gi'+(cls?' '+cls:'')+'\" viewBox=\"0 0 512 512\"'+(sz?' width=\"'+sz+'\" height=\"'+sz+'\"':'')+' style=\"fill:currentColor;stroke:none\" aria-hidden=\"true\">'+(G[n]||G.altro)+'</svg>';\n")
open(os.path.join(QUI, '..', 'sito', 'icone-mappa.js'), 'w').write('// le icone dei posti, da game-icons.net (CC BY 3.0, crediti in arte/CREDITI.md); si rigenera con sorgenti/arte/icone.py\nexport const M=' + json.dumps({k: corto(d[v]['body']) for k, v in SOLO_MAPPA.items()}, ensure_ascii=False, separators=(',', ':')) + ';\n')
print(len(G), 'icone', os.path.getsize(os.path.join(QUI, '..', 'sito', 'icone.js')) // 1024, 'KB')
