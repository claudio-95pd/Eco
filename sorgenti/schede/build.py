"""Le quattro schede: un modello solo (template.html), uno stile comune (base.css) e un motore comune (engine.js), vestiti con i dati, i colori e il tema di ogni personaggio.
Escono in out/<id>.html, con ritratti e scene in out/img. A pubblicarle pensa sito/build_site.py."""
import base64, hashlib, io, json, os, re
from PIL import Image

os.chdir(os.path.dirname(os.path.abspath(__file__)))

PERSONAGGI = {
    'johan': dict(title='Johan Carrol', short='Johan', font='Cinzel:wght@400;600', card=.88,
                  bg='#0f1622', surface='#172131', s2='#1f2c40', line='#2a3950', ink='#e9edf3', muted='#93a0b4', accent='#e3c77a', danger='#e0766b', good='#8fcf9a'),
    'shamat': dict(title='Shamat Darsen Tetralana', short='Shamat', font='IM+Fell+English:ital@0;1', card=.88,
                   bg='#17120e', surface='#221a14', s2='#2e231a', line='#3d2f23', ink='#efe6d8', muted='#a89782', accent='#e0a458', danger='#d9705a', good='#a5c98a'),
    'nerian': dict(title='Nerian Crogn', short='Nerian', font='Grenze:wght@400;600', card=.84,
                   bg='#0a0e12', surface='#141a20', s2='#1b232b', line='#2a343e', ink='#e9f0f4', muted='#8f9ca8', accent='#e55c48', danger='#ff8d72', good='#9fd4ab'),
    'coco': dict(title='Costantin Louvren', short='Coco', font='Caveat:wght@500;700', card=.8,
                 bg='#0b0e1a', surface='#131829', s2='#1b2238', line='#28304c', ink='#e4e8f5', muted='#8c95b3', accent='#8fe0cf', danger='#e9839a', good='#9fd6a0'),
}
COLORI = ('bg', 'surface', 's2', 'line', 'ink', 'muted', 'accent', 'danger', 'good')


def leggi(nome):
    with open(nome, encoding='utf8') as f:
        return f.read()


def rgba(esa, alfa):
    r, g, b = (int(esa[i:i + 2], 16) for i in (1, 3, 5))
    return f'rgba({r},{g},{b},{alfa})'


def colori(p):
    sfumati = {'card': ('surface', p['card']), 'hdr': ('surface', .93), 'navbg': ('surface', .96), 'accentL': ('accent', .5), 'dangerL': ('danger', .5), 'goodL': ('good', .5)}
    return ''.join(f'--{n}:{p[n]};' for n in COLORI) + ''.join(f'--{n}:{rgba(p[c], a)};' for n, (c, a) in sfumati.items())


def immagine(nome, im):
    """Le immagini grandi stanno in file a parte: la pagina pesa meno e, dopo un aggiornamento, non si riscaricano."""
    dati = io.BytesIO()
    im.convert('RGB').save(dati, 'WEBP', quality=70, method=6)
    with open(f'out/img/{nome}.webp', 'wb') as f:
        f.write(dati.getvalue())
    return f'url(img/{nome}.webp?h={hashlib.sha1(dati.getvalue()).hexdigest()[:8]})'


def scena(k):
    im = Image.open(f'scene-{k}.jpg').convert('RGB')
    im.thumbnail((1200, 800), Image.LANCZOS)
    return im


def volto(k):
    with open(f'img/{k}-volto.jpg', 'rb') as f:
        return 'data:image/jpeg;base64,' + base64.b64encode(f.read()).decode()


os.makedirs('out/img', exist_ok=True)
MODELLO, STILE = leggi('template.html'), leggi('base.css')
MOTORE = '\n'.join([leggi('opzioni.js'), leggi('momenti.js'), leggi('engine.js').replace('/*@stress*/', leggi('stress.js').rstrip('\n'))])
ICONE = json.loads(leggi('../arte/icone.json'))

for k, p in PERSONAGGI.items():
    def icona(m):
        nome = f'scheda_{k}' if m[1] == 'scheda' else m[1]
        return f'<svg viewBox="0 0 512 512" style="fill:currentColor;stroke:none" aria-hidden="true">{ICONE[nome]}</svg>'

    pezzi = {
        'TOKENS': colori(p), 'SCENE': immagine(f'{k}-scena', scena(k)), 'PORTRAIT': immagine(f'{k}-ritratto', Image.open(f'img/{k}-ritratto.jpg')),
        'BASE': STILE, 'CSS': leggi(f'{k}.css'), 'DATA': leggi(f'{k}.data.js'), 'THEME': leggi(f'{k}.theme2.js'), 'ENGINE': MOTORE,
        'TITLE': p['title'], 'SHORT': p['short'], 'BG': p['bg'], 'FONT': p['font'], 'THUMB': f'url({volto(k)})', 'ICON': volto(k),
    }
    pagina = re.sub(r'__([A-Z]+)__', lambda m: pezzi.get(m[1], m[0]), MODELLO)
    pagina = re.sub(r'__I_(\w+?)__', icona, pagina)
    with open(f'out/{k}.html', 'w', encoding='utf8') as f:
        f.write(pagina)
    print(k, len(pagina) // 1024, 'KB')
