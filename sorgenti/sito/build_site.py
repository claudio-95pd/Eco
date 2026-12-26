"""Costruisce il sito nella radice del repo: le schede già montate (schede/out), le pagine del master, del tablet e d'ingresso, i moduli, le immagini.
Ogni file porta nell'indirizzo la sua impronta, così un dispositivo non mescola mai pezzi vecchi e nuovi. Il codice pubblicato lo stringe strumenti/comprimi.mjs."""
import base64, hashlib, io, json, os, re, shutil, subprocess
from PIL import Image, ImageDraw, ImageFilter, ImageStat

QUI = os.path.dirname(os.path.abspath(__file__))
SORGENTI, SITO = os.path.dirname(QUI), os.path.dirname(os.path.dirname(QUI))
SCHEDE = os.path.join(SORGENTI, 'schede')
ORDINE = ['johan', 'shamat', 'coco', 'nerian']
VESTE = ('cornice', 'fondo', 'tasto', 'acceso', 'tubo', 'gettone', 'ritratto', 'velo', 'inchiostro', 'clip')


def leggi(*p):
    with open(os.path.join(*p), encoding='utf8') as f:
        return f.read()


def scrivi(nome, testo):
    with open(os.path.join(SITO, nome), 'w', encoding='utf8') as f:
        f.write(testo)


def impronta(*p):
    with open(os.path.join(*p), 'rb') as f:
        return hashlib.sha1(f.read()).hexdigest()[:8]


def webp(im, nome, qualita):
    os.makedirs(os.path.dirname(os.path.join(SITO, nome)), exist_ok=True)
    im.convert('RGB').save(os.path.join(SITO, nome), 'WEBP', quality=qualita, method=6)


def stringi(dove):
    subprocess.run(['node', os.path.join(SORGENTI, 'strumenti', 'comprimi.mjs'), dove], check=True)


def cerca(schema, testo):
    return re.search(schema, testo, re.S)[1]


def in_pagina(dati):
    """JSON che si può scrivere dentro una pagina senza chiudere lo <script> per sbaglio."""
    return json.dumps(dati, ensure_ascii=False).replace('<', '\\u003c')


def con_stile(pagina):
    """I fogli di stile stanno in file a parte nei sorgenti e dentro la pagina in quello che si pubblica: si vede subito vestita."""
    return re.sub(r'<link rel="stylesheet" href="([\w-]+\.css)">', lambda m: '<style>\n' + leggi(QUI, m[1]) + '</style>', pagina)


# ---------------------------------------------------------------- che cosa si chiede subito
MODULI = sorted(f for f in os.listdir(QUI) if f.endswith('.js'))
FIREBASE = cerca(r"const V\s*=\s*'([\d.]+)'", leggi(QUI, 'sync.js'))


def catena(radici):
    """Il codice che una pagina usa appena aperta, preso dagli import: si chiede tutto insieme, senza scoprirlo un file alla volta.
    Gli import('…') no: quelli sono per dopo, quando servono."""
    fatti, coda = [], list(radici)
    while coda:
        f = coda.pop(0)
        if f not in fatti:
            fatti.append(f)
            coda += re.findall(r"""^(?:import|export)\b[^;'"()]*?['"]\./([\w-]+\.js)['"]""", leggi(QUI, f), re.M)
    return fatti


def subito(*radici):
    righe = [f'<link rel="modulepreload" href="{f}">' for f in catena(radici)]
    righe += [f'<link rel="modulepreload" href="https://www.gstatic.com/firebasejs/{FIREBASE}/firebase-{x}.js" crossorigin>' for x in ('app', 'firestore')]
    return ''.join(r + '\n' for r in righe)


def immagini(*nomi):
    return ''.join(f'<link rel="preload" as="image" href="{n}">\n' for n in nomi)


# ---------------------------------------------------------------- i personaggi, presi dalle loro schede
PG, CARATTERI, schede = [], [], {k: leggi(SCHEDE, 'out', f'{k}.html') for k in ORDINE}
for k, h in schede.items():
    def colore(nome):
        return cerca(rf'--{nome}:([^;]+);', h)
    dati, carattere = leggi(SCHEDE, f'{k}.data.js'), cerca(r'css2\?family=([^&"]+)', h)
    CARATTERI.append('family=' + carattere)
    # i volti piccoli (il gruppo sulla scheda, le carte del master) sono file: le pagine pesano meno
    volto = Image.open(os.path.join(SCHEDE, 'img', f'{k}-volto.jpg'))
    volto.thumbnail((180, 225), Image.LANCZOS)
    webp(volto, f'volti/{k}.webp', 80)
    PG.append({
        'id': k, 'name': cerca(r"\bname:\s*'([^']+)'", dati), 'short': cerca(r'<meta name="apple-mobile-web-app-title" content="([^"]+)"', h),
        'line': colore('line'), 'font': "'" + carattere.split(':')[0].replace('+', ' ') + "'",
        **{c: colore(c) for c in ('accent', 'surface', 's2', 'muted')},
        'thumb': f'volti/{k}.webp?h=' + impronta(SITO, 'volti', f'{k}.webp'), 'role': cerca(r"\bline:\s*'([^']+)'", dati),
    })


def veste(k):
    """La materia di un personaggio (cornice, tasti, gettoni…), presa dal suo tema: la usano le carte del master e del tavolo."""
    pezzi = {n: ' '.join(v.split()) for n, v in re.findall(r'--a-(\w+):([^;}]+)', leggi(SCHEDE, f'{k}.css'))}
    return f'[data-pg="{k}"]{{' + ';'.join(f'--a-{n}:{pezzi[n]}' for n in VESTE if n in pezzi) + '}'


ICONE = json.loads(leggi(SORGENTI, 'arte', 'icone.json'))


def icona(m):
    return f'<svg class="gi" viewBox="0 0 512 512" style="fill:currentColor;stroke:none" aria-hidden="true">{ICONE[m[1]]}</svg>'


# ---------------------------------------------------------------- le pagine
pagine = {}
APERTURA = con_stile(leggi(QUI, 'splash.html'))


def con_apertura(pagina):
    return re.sub(r'<body([^>]*)>', lambda m: m[0] + '\n' + APERTURA, pagina, count=1)


mini = in_pagina([{c: p[c] for c in ('id', 'short', 'name', 'accent', 'thumb')} for p in PG])
for k, h in schede.items():
    h = re.sub(r'<link rel="icon" href="data:[^"]+">', '<link rel="icon" href="icon-192.png">', h, count=1)
    h = re.sub(r'<link rel="apple-touch-icon" href="data:[^"]+">', '<link rel="apple-touch-icon" href="apple-touch-icon.png">', h, count=1)
    h = re.sub(r'(fonts\.googleapis\.com/css2\?[^"]*?)&display=swap', r'\1&family=Alegreya+SC:wght@700&display=swap', h, count=1)
    # i pezzi che si vedono per primi si chiedono subito, così la scheda nasce già vestita
    testa = immagini(*(f'arte/{k}-{x}.webp' for x in ('cornice', 'fondo', 'tasto', 'listello'))) + subito('sync.js', 'guardia.js', 'diario.js', 'inventario.js', 'scena.js', 'tavolo.js')
    testa += f'<link rel="manifest" href="manifest.webmanifest">\n<script>window.ECO_PG={mini};</script>\n'
    h = h.replace('</head>', testa + '</head>', 1).replace('</body>', '<script type="module" src="sync.js"></script>\n</body>', 1)
    pagine[f'{k}.html'] = con_apertura(h)

TESTE = {
    'index.html': immagini('arte/dorea-titolo.webp', 'dorea.webp'),
    'master.html': subito('master.js', 'sync.js', 'guardia.js', 'invito.js', 'regia.js', 'controllo.js', 'nemici.js', 'bestiario.js', 'inventario.js', 'incanti.js', 'oggetti.js', 'regole.js',
                          'cerca.js', 'generatore.js', 'scena.js', 'registro.js', 'codex.js', 'moduli.js', 'banco.js', 'mappa.js'),
    'schermo.html': subito('schermo.js'),
}
for nome, testa in TESTE.items():
    h = con_stile(leggi(QUI, nome)).replace('/*__VESTE__*/', '\n'.join(map(veste, ORDINE))).replace('</head>', testa + '</head>', 1)
    if nome != 'schermo.html':
        h = con_apertura(h)
    # le miniature servono solo alle carte del master
    pg = PG if nome == 'master.html' else [{c: v for c, v in p.items() if c != 'thumb'} for p in PG]
    h = h.replace('__FONTS__', '&'.join(CARATTERI)).replace('__PG__', in_pagina(pg))
    pagine[nome] = re.sub(r'__I_(\w+?)__', icona, h)

# ---------------------------------------------------------------- le impronte
ARTE, VEDUTE = ({f: impronta(QUI, d, f) for f in sorted(os.listdir(os.path.join(QUI, d))) if f.endswith('.webp')} for d in ('arte', 'vedute'))
DATI = {n: f'{n}?h={impronta(QUI, n)}' for n in ('bestiario.json', 'incantesimi.json', 'oggetti.json')}


def versione():
    """L'impronta di tutti i sorgenti. Le pagine la confrontano con versione.json e, se è cambiata, propongono «Aggiorna»."""
    h = hashlib.sha1()
    for d, tipi in ((QUI, ('.js', '.html', '.css')), (os.path.join(SCHEDE, 'out'), ('.html',)), (os.path.join(QUI, 'arte'), ('.webp',)), (os.path.join(QUI, 'vedute'), ('.webp',))):
        for f in sorted(os.listdir(d)):
            if f.endswith(tipi):
                h.update((f + impronta(d, f)).encode())
    return h.hexdigest()[:10]


VERSIONE = versione()
NOMI = '|'.join(re.escape(f) for f in MODULI if f != 'sw.js')


def timbra(t):
    # il codice si chiama con la versione dell'app (sync.js?v=…), le immagini e i dati con la loro impronta (arte/…?h=…)
    t = re.sub(rf'''(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])\./({NOMI})\2''', rf'\1\2./\3?v={VERSIONE}\2', t)
    t = re.sub(rf'(<script type="module" src="|<link rel="modulepreload" href=")({NOMI})"', rf'\1\2?v={VERSIONE}"', t)
    for cartella, impronte in (('arte', ARTE), ('vedute', VEDUTE)):
        t = re.sub(rf'{cartella}/([\w-]+\.webp)(?!\?)', lambda m: f'{m[0]}?h={impronte[m[1]]}' if m[1] in impronte else m[0], t)
    for nome, indirizzo in DATI.items():
        t = t.replace(f"'{nome}'", f"'{indirizzo}'")
    return t.replace("'__APPV__'", f"'{VERSIONE}'")


for nome, h in pagine.items():
    scrivi(nome, timbra(h))
for f in MODULI:
    if f != 'sw.js':
        scrivi(f, timbra(leggi(QUI, f)))
stringi(SITO)
# l'impronta di ogni modulo senza il timbro della versione: dice al dispositivo che cosa è cambiato davvero (sw.js)
IMPRONTE = {f: hashlib.sha1(leggi(SITO, f).replace(VERSIONE, '').encode()).hexdigest()[:8] for f in MODULI if f != 'sw.js'}

# il lavoro senza rete: che cosa tenere sul dispositivo. Prima le cornici, poi gli sfondi dei campi di battaglia, che pesano
elenchi = {
    'MODS': IMPRONTE,
    'ARTE': [f'arte/{f}?h={ARTE[f]}' for f in sorted(ARTE, key=lambda f: (f.startswith('campo-'), f))] + [p['thumb'] for p in PG],
    'FOTO': sorted(set(re.findall(r'img/[\w-]+\.webp\?h=\w+', ''.join(schede.values()))) | set(DATI.values())),
    'VEDUTE': [f'vedute/{f}?h={h}' for f, h in VEDUTE.items()],
}
sw = leggi(QUI, 'sw.js').replace('__APPV__', VERSIONE)
for nome, elenco in elenchi.items():
    sw = sw.replace(f'__{nome}__', json.dumps(elenco))
scrivi('sw.js', sw)
stringi(os.path.join(SITO, 'sw.js'))
scrivi('versione.json', json.dumps({'v': VERSIONE}))
scrivi('moduli.json', json.dumps({'v': VERSIONE, 'm': IMPRONTE}))

# ---------------------------------------------------------------- immagini, suoni e dati
for f in os.listdir(QUI):
    if f.endswith('.json'):
        shutil.copy(os.path.join(QUI, f), SITO)
for d in ('scene', 'suoni', 'arte', 'vedute'):
    shutil.copytree(os.path.join(QUI, d), os.path.join(SITO, d), dirs_exist_ok=True)
shutil.copytree(os.path.join(SCHEDE, 'out', 'img'), os.path.join(SITO, 'img'), dirs_exist_ok=True)
webp(Image.open(os.path.join(QUI, 'dorea.jpg')), 'dorea.webp', 74)
# ritratti e scene in WebP; le scene .jpg restano nel sito perché una scena già aperta può ancora chiamarle
for d, qualita in (('ritratti', 76), ('scene', 74)):
    for f in sorted(os.listdir(os.path.join(QUI, d))):
        if f.endswith('.jpg'):
            webp(Image.open(os.path.join(QUI, d, f)), f'{d}/{f[:-4]}.webp', qualita)

# ---------------------------------------------------------------- l'app installata
scrivi('.nojekyll', '')
scrivi('manifest.webmanifest', json.dumps({
    'name': 'I segreti di Dorea', 'short_name': 'Dorea', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#0b0d10', 'theme_color': '#0b0d10',
    'icons': [{'src': f'icon-{m}{s}.png', 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': scopo} for m, scopo in (('', 'any'), ('maskable-', 'maskable')) for s in (192, 512)],
}, ensure_ascii=False))


def icona_tonda(im):
    """Per Android: lo stemma dentro la zona sicura, su un fondo dello stesso colore dei suoi bordi, con la stessa grana."""
    lato, n = im.size[0], 1024
    b = max(8, lato // 30)
    bordi = [im.crop(r) for r in ((0, 0, lato, b), (0, lato - b, lato, lato), (0, 0, b, lato), (lato - b, 0, lato, lato))]
    fondo = tuple(int(sum(ImageStat.Stat(x).median[i] for x in bordi) / 4) for i in range(3))
    grana = Image.effect_noise((n, n), 22).convert('L').filter(ImageFilter.GaussianBlur(1.2)).point(lambda v: int(max(0, v - 118) * 1.6))
    tonda = Image.composite(Image.new('RGB', (n, n), tuple(min(255, x + 14) for x in fondo)), Image.new('RGB', (n, n), fondo), grana)
    f = int(n * .9)
    sfumata = Image.new('L', (f, f), 0)
    ImageDraw.Draw(sfumata).rectangle((int(f * .04), int(f * .04), int(f * .96), int(f * .96)), fill=255)
    tonda.paste(im.resize((f, f), Image.LANCZOS), ((n - f) // 2, (n - f) // 2), sfumata.filter(ImageFilter.GaussianBlur(f * .03)))
    return tonda


def icone():
    # si rifanno solo se cambia il disegno: la grana è casuale, e a ogni giro sembrerebbero nuove
    origine, segno = os.path.join(QUI, 'icona.png'), os.path.join(SITO, 'icon-512.png')
    if os.path.exists(segno) and os.path.getmtime(segno) >= os.path.getmtime(origine):
        return
    im = Image.open(origine).convert('RGB')
    piena, tonda = im.resize((1024, 1024), Image.LANCZOS), icona_tonda(im)
    for nome, disegno, lato in (('icon-512', piena, 512), ('icon-192', piena, 192), ('apple-touch-icon', piena, 180), ('icon-maskable-512', tonda, 512), ('icon-maskable-192', tonda, 192)):
        # 256 colori bastano a un'icona e pesa un terzo
        disegno.resize((lato, lato), Image.LANCZOS).quantize(256, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(SITO, nome + '.png'), optimize=True)


icone()
print('ok')
