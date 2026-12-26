"""I dettagli delle case e delle piante: finestre, imposte, porte, vetrate, fogliame. Dodici tessere di 256 punti, dipinte qui una volta sola.
Escono due fogli 4×3: sito/arte/campo-dettagli.webp (il colore) e sito/arte/campo-sagome.webp (l'altezza; nei vetri è bassa, nelle foglie dice anche dove c'è il vuoto).
Serve cairocffi. python3 dettagli.py"""
import os
import numpy as np, cv2, cairocffi as ca
from math import pi, sin, cos
import materiali as M
from materiali import N, rumore, tavola, finisci, mesc, col, liscia, celle, sparsi, caso
QUI = os.path.dirname(os.path.abspath(__file__))


def maschera(fn, linea=0):
    """una forma disegnata con cairo, 0..1"""
    s = ca.ImageSurface(ca.FORMAT_A8, N, N); g = ca.Context(s); g.set_source_rgba(1, 1, 1, 1); g.set_line_cap(ca.LINE_CAP_ROUND); g.set_line_join(ca.LINE_JOIN_ROUND); fn(g)
    if linea: g.set_line_width(linea); g.stroke()
    else: g.fill()
    return np.frombuffer(s.get_data(), np.uint8).reshape(N, s.get_stride())[:, :N].astype(np.float32) / 255
def rett(x, y, w, h): return lambda g: g.rectangle(x, y, w, h)
def arco(x, w, y0, ya, acuto=0):
    """una luce ad arco: larga w, dal davanzale y0 all'imposta ya; acuto la fa gotica"""
    def f(g):
        g.move_to(x, y0); g.line_to(x, ya)
        if acuto: r = w * acuto; g.arc(x + r, ya, r, pi, pi + np.arccos((r - w / 2) / r)); g.arc(x + w - r, ya, r, -np.arccos((r - w / 2) / r), 0)
        else: g.arc(x + w / 2, ya, w / 2, pi, 0)
        g.line_to(x + w, y0); g.close_path()
    return f
def allarga(m, k): return cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * k + 1, 2 * k + 1)))
def ombra(m, k, s): return cv2.GaussianBlur(m, (0, 0), k) * s
def legno(seme, cs=('3d2918', '5a3d25', '78563a', '95704d'), vert=True):
    v = rumore(seme, 1.4, 2, 220, (.09, 1) if vert else (1, .09)); return tavola(np.clip(v * .8 + rumore(seme + 1, 2, 1, 8) * .25, 0, 1), *cs), v
PIETRA = None
def pietra():
    global PIETRA
    if PIETRA is None: c, h = M.muro(); PIETRA = (np.clip(c * 1.2 + .03, 0, 1), h)
    return PIETRA


def vetro(seme, scuro=('26333d', '3a4c56', '5b7078')):
    f = rumore(seme, 2.2, 1, 7); return tavola(f, *scuro)


def finestra():
    c, v = legno(301); h = np.full((N, N), .82, np.float32) + v * .08; lu = [(58 + i * 204, 52 + j * 140, 192, 128) for i in range(2) for j in range(3)]; m = sum(maschera(rett(*q)) for q in lu); g = vetro(303)
    for n, q in enumerate(lu): k = maschera(rett(*q)); g = mesc(g, g * (.72 + .5 * ((n * 37) % 11) / 11), k); g = mesc(g, np.broadcast_to(col('9db4bb'), g.shape), k * maschera(lambda G, q=q: (G.move_to(q[0] + 20, q[1] + q[3]), G.line_to(q[0] + 90, q[1]), G.line_to(q[0] + 130, q[1]), G.line_to(q[0] + 60, q[1] + q[3]))) * .3)
    g = g * (1 - ombra(1 - m, 9, .75)[..., None]); c = mesc(c, g, m); h = mesc(h, .1 + 0 * h, m); est = 1 - maschera(rett(16, 14, 480, 484)); h = h - est * .25; c = c * (1 - est * .5)[..., None]; return finisci_(c, h)


def finisci_(c, h):
    c2, _ = finisci(c, h, .4, .22, 3, .45); return c2, np.clip(h, 0, 1)


def arcata():
    c, h = pietra(); c = c.copy(); h = .7 + h * .2; f = arco(118, 276, 470, 210); bordo = maschera(arco(70, 372, 512, 210)); m = maschera(f); r = np.random.default_rng(5)
    # i conci dell'arco
    conci = np.zeros((N, N), np.float32)
    for k in range(10): a = pi + k * pi / 9; conci = np.maximum(conci, maschera(lambda G: (G.move_to(256 + cos(a) * 136, 210 + sin(a) * 136), G.line_to(256 + cos(a) * 190, 210 + sin(a) * 190)), 5))
    for y in (262, 330, 398, 466): conci = np.maximum(conci, maschera(lambda G: (G.move_to(66, y), G.line_to(118, y), G.move_to(394, y), G.line_to(446, y)), 5))
    p = tavola(rumore(311, 2, 1, 40), '9a9080', 'b9ae9b', 'd0c6b2'); c = mesc(c, p, bordo); h = mesc(h, .92 + 0 * h, bordo); c = mesc(c, np.broadcast_to(col('3a342c'), c.shape), conci * bordo * .85); h = h - conci * bordo * .3
    g = tavola(rumore(312, 2, 2, 20), '2c3a42', '46585e', '6c7f7e'); rom = maschera(lambda G: [(G.move_to(-600 + k * 62, 0), G.line_to(-88 + k * 62, 512), G.move_to(1112 - k * 62, 0), G.line_to(600 - k * 62, 512)) for k in range(26)], 7); g = mesc(g, np.broadcast_to(col('15161a'), g.shape), rom); g = g * (1 - ombra(1 - m, 12, .7)[..., None])
    tel = maschera(f, 16); c = mesc(c, g, m); h = mesc(h, .1 + rom * .22, m); c = mesc(c, legno(313)[0], tel); h = mesc(h, .7 + 0 * h, tel); d = maschera(rett(44, 462, 424, 50)); c = mesc(c, p * 1.08, d); h = mesc(h, 1 + 0 * h, d); return finisci_(c, h)


def imposta():
    # chiara, perché il colore glielo dà ogni casa
    v = rumore(321, 1.4, 2, 220, (.09, 1)); c = tavola(v, '8f8b84', 'b1ada5', 'cbc7be'); h = .6 + v * .1; y = np.arange(N)[:, None] + 0 * XX_(); den = maschera(rett(70, 60, 372, 176)) + maschera(rett(70, 282, 372, 176)); st = (y % 32) / 32
    c = mesc(c, c * (.55 + .55 * st)[..., None], den); h = mesc(h, .3 + .4 * st, den); fe = maschera(rett(0, 108, 120, 26)) + maschera(rett(0, 372, 120, 26)); c = mesc(c, np.broadcast_to(col('3a3632'), c.shape), fe); h = h + fe * .2; est = 1 - maschera(rett(14, 12, 484, 488)); c = c * (1 - est * .55)[..., None]; return finisci_(c, h)
def XX_(): return M.XX


def porta():
    c, h = pietra(); c = c.copy(); h = .75 + h * .15; f = arco(110, 292, 512, 214); bordo = maschera(arco(54, 404, 512, 214)); m = maschera(f); p = tavola(rumore(331, 2, 1, 40), '948a7a', 'b4a996', 'ccc1ad'); conci = np.zeros((N, N), np.float32)
    for k in range(10): a = pi + k * pi / 9; conci = np.maximum(conci, maschera(lambda G: (G.move_to(256 + cos(a) * 146, 214 + sin(a) * 146), G.line_to(256 + cos(a) * 204, 214 + sin(a) * 204)), 6))
    for y in (276, 352, 428): conci = np.maximum(conci, maschera(lambda G: (G.move_to(50, y), G.line_to(110, y), G.move_to(402, y), G.line_to(462, y)), 6))
    c = mesc(c, p, bordo); h = mesc(h, .95 + 0 * h, bordo); c = mesc(c, np.broadcast_to(col('38322a'), c.shape), conci * bordo * .85); h -= conci * bordo * .3
    w, v = legno(333, ('4a2c18', '6b4326', '8a5c38', 'a4754c')); fug = maschera(lambda G: [(G.move_to(110 + k * 58.4, 0), G.line_to(110 + k * 58.4, 512)) for k in range(1, 5)], 7); w = mesc(w, np.broadcast_to(col('1a100a'), w.shape), fug); w = w * (1 - ombra(1 - m, 14, .8)[..., None]); c = mesc(c, w, m); h = mesc(h, .45 + v * .1 - fug * .2, m)
    fe = maschera(lambda G: [(G.move_to(118, y), G.line_to(330, y), G.move_to(330, y), G.line_to(352, y - 16), G.move_to(330, y), G.line_to(352, y + 16)) for y in (206, 420)], 20); c = mesc(c, np.broadcast_to(col('2b2a2c'), c.shape), fe * m); h = mesc(h, .7 + 0 * h, fe * m)
    an = maschera(lambda G: G.arc(352, 316, 17, 0, 2 * pi), 8); c = mesc(c, np.broadcast_to(col('c49a4a'), c.shape), an); h = mesc(h, .85 + 0 * h, an); return finisci_(c, h)


GEMME = ('8e2f3a', '2f5c9a', 'c08a2e', '3c7f5e', '6d3f8f', '3f8fa8', 'c9642f')
def gemme(seme, passo=44):
    b, d, i = celle(sparsi(seme, passo, .4)); k = (caso(seme + 1, i) * len(GEMME)).astype(int) % len(GEMME); return np.array([col(x) for x in GEMME])[k] * (1.05 + .55 * caso(seme + 2, i))[..., None], 1 - liscia(1.5, 4, b)


def vetrata():
    c, h = pietra(); c = c.copy(); h = .75 + h * .15; p = tavola(rumore(341, 2, 1, 40), 'a29886', 'c2b8a4', 'dad0bc'); e = maschera(arco(60, 392, 500, 230, .95)); c = mesc(c, p, e); h = mesc(h, .95 + 0 * h, e)
    v = np.maximum(np.maximum(maschera(arco(100, 144, 470, 300, .9)), maschera(arco(268, 144, 470, 300, .9))), maschera(lambda G: G.arc(256, 176, 62, 0, 2 * pi))); g, pb = gemme(343, 40); g = mesc(g, np.broadcast_to(col('121014'), g.shape), pb); g = g * (1 - ombra(1 - v, 10, .6)[..., None]); c = mesc(c, g, v); h = mesc(h, .12 + pb * .15, v); return finisci_(c, h)


def rosone():
    c, h = pietra(); c = c.copy(); h = .7 + h * .15; p = tavola(rumore(351, 2, 1, 40), 'a29886', 'c2b8a4', 'dad0bc'); e = maschera(lambda G: G.arc(256, 256, 250, 0, 2 * pi)); c = mesc(c, p, e); h = mesc(h, .95 + 0 * h, e); v = maschera(lambda G: G.arc(256, 256, 44, 0, 2 * pi))
    for k in range(12): a = k * pi / 6; v = np.maximum(v, maschera(lambda G: (G.move_to(256 + cos(a - .1) * 66, 256 + sin(a - .1) * 66), G.line_to(256 + cos(a - .19) * 172, 256 + sin(a - .19) * 172), G.arc(256 + cos(a) * 172, 256 + sin(a) * 172, 33, a - pi / 2, a + pi / 2), G.line_to(256 + cos(a + .1) * 66, 256 + sin(a + .1) * 66), G.close_path())))
    g, pb = gemme(353, 34); g = mesc(g, np.broadcast_to(col('121014'), g.shape), pb); c = mesc(c, g, v); h = mesc(h, .12 + pb * .15, v); return finisci_(c, h)


def foglia(G, x, y, l, w, a):
    G.save(); G.translate(x, y); G.rotate(a); G.move_to(0, 0); G.curve_to(l * .3, -w, l * .75, -w * .8, l, 0); G.curve_to(l * .75, w * .8, l * .3, w, 0, 0); G.restore()
def chiaroscuro(sem, disegni, fondo):
    """tante foglie una sull'altra, ognuna col suo colore: quelle sotto più scure"""
    c = np.broadcast_to(col(fondo), (N, N, 3)).astype(np.float32).copy(); h = np.zeros((N, N), np.float32)
    s = ca.ImageSurface(ca.FORMAT_ARGB32, N, N); g = ca.Context(s)
    for f, q in disegni: g.set_source_rgba(*[float(x) for x in np.clip(q, 0, 1)], 1); f(g); g.fill()
    d = np.frombuffer(s.get_data(), np.uint8).reshape(N, N, 4).astype(np.float32) / 255; a = d[..., 3]; rgb = d[..., 2::-1]; vis = np.where(a[..., None] > .01, rgb / np.maximum(a[..., None], .01), 0)
    # il colore si allarga oltre il bordo, così da lontano non resta un alone scuro
    pr = cv2.GaussianBlur(a, (0, 0), 14); largo = cv2.GaussianBlur(rgb, (0, 0), 14) / np.maximum(pr, 1e-3)[..., None]; c = np.where(pr[..., None] > 1e-3, largo, c); c = c * (1 - a[..., None]) + vis * a[..., None]; return np.clip(c, 0, 1), a


def fogliame():
    r = np.random.default_rng(361); L = []
    for k in range(400):
        t = k / 400; d = (r.random() ** .8) * 222 * (1 - .1 * t); a = r.random() * 2 * pi; x, y = 256 + cos(a) * d, 262 + sin(a) * d * .92; q = tavola(np.array([np.clip(.02 + .72 * t + r.random() * .34 - (y - 256) / 1100, 0, 1)]), '26391b', '476530', '74953f', 'aec468')[0]; l = 32 + r.random() * 20; L.append((lambda G, x=x, y=y, l=l, a=a + r.uniform(-1.2, 1.2): foglia(G, x, y, l, l * .33, a), q))
    c, a = chiaroscuro(1, L, '5f8436'); return c, a


def abete():
    r = np.random.default_rng(371); L = []
    for k in range(17):
        y = 40 + k * 26; w = 40 + 196 * min(1, (k + 1.5) / 13) * (1 if k < 13 else (17 - k) / 5)
        for s in (-1, 1):
            for j in range(15):
                t = j / 14; x0, y0 = 256 + s * w * t, y + w * t * .42; q = tavola(np.array([np.clip(.15 + .55 * t + r.random() * .3, 0, 1)]), '24422a', '3b6338', '5a8447', '86a85f')[0]
                for g, l, k in ((pi / 2 - s * .95, 42, 1), (pi / 2 - s * 2.0, 34, .88)): g += r.uniform(-.2, .2); L.append((lambda G, x=x0, y=y0, g=g, l=l: foglia(G, x, y, l, 6.5, g), q * k))
    c, a = chiaroscuro(1, L, '3b6338'); return c, a


def fiori():
    r = np.random.default_rng(381); L = []; F = []
    for k in range(200): d = r.random() ** .6 * 200; a = r.random() * 2 * pi; x, y = 256 + cos(a) * d, 270 + sin(a) * d * .85; q = tavola(np.array([r.random()]), '35552a', '56803a', '7aa050')[0]; L.append((lambda G, x=x, y=y, a=a + r.uniform(-1, 1): foglia(G, x, y, 56, 14, a), q))
    P = []
    for k in range(34):
        d = r.random() ** .6 * 185; a = r.random() * 2 * pi; x, y = 256 + cos(a) * d, 250 + sin(a) * d * .85; R = 17 + r.random() * 10; P.append((x, y, R))
        for j in range(5): b = j * 2 * pi / 5 + r.random(); L.append((lambda G, x=x + cos(b) * R * .6, y=y + sin(b) * R * .6, R=R: G.arc(x, y, R * .58, 0, 2 * pi), np.array([.93, .91, .9]) * (.86 + r.random() * .14)))
        L.append((lambda G, x=x, y=y, R=R: G.arc(x, y, R * .3, 0, 2 * pi), np.array([.95, .75, .3])))
    c, a = chiaroscuro(1, L, '56803a'); pet = sum(maschera(lambda G, q=q: G.arc(q[0], q[1], q[2] * 1.15, 0, 2 * pi)) for q in P); return c, a * (.72 + .28 * np.clip(pet, 0, 1))


def ciuffo():
    r = np.random.default_rng(391); L = []
    for k in range(120):
        t = k / 120; x = 256 + r.normal() * 62; h = 190 + r.random() * 270; pi_ = r.uniform(-.55, .55) + (x - 256) / 330; q = tavola(np.array([np.clip(.2 + .5 * t + r.random() * .3, 0, 1)]), '4a6428', '6d8a38', '97ae55', 'c2cc7c')[0]
        L.append((lambda G, x=x, h=h, p=pi_: (G.move_to(x - 7, 512), G.curve_to(x - 5, 512 - h * .5, x + p * h * .3, 512 - h * .8, x + p * h * .75, 512 - h), G.curve_to(x + p * h * .3 + 6, 512 - h * .75, x + 8, 512 - h * .5, x + 8, 512), G.close_path()), q))
    c, a = chiaroscuro(1, L, '6d8a38'); return c, a


def rame():
    g = rumore(401, 2.1, 1, 16); f = rumore(402, 1.5, 4, 200); col_ = rumore(403, 1.6, 2, 160, (.16, 1)); x, y = M.XX, M.YY; i = (x / 128).astype(int); vx = x / 128 % 1; yy = (y + (i % 2) * 128) % 512; vy = yy / 256 % 1; agg = np.exp(-((vx - .5) * 128 / 7) ** 2 * 0) * 0
    c = tavola(np.clip(g * .55 + f * .25 + col_ * .3 - .05, 0, 1), '3f7a70', '5a9c8d', '7cbba8', 'a3d3bf'); c = mesc(c, tavola(f, '5b4630', '8a6a45'), liscia(.62, .86, col_ * .7 + g * .35) * .55); b = np.minimum(vx, 1 - vx) * 128; cost = 1 - liscia(5, 10, b); gi = 1 - liscia(1, 4, np.minimum(vy, 1 - vy) * 256); h = .5 + f * .08 + cost * .42 - gi * .25; c = c * (1 + cost * .18 - gi * .4)[..., None]; return finisci(c, h, .5, .2, 3, .6)


def paglia():
    y, x = M.YY, M.XX; w = (rumore(411, 2, 2, 26) - .5) * 26; v = ((y + w) / 128) % 1; f = rumore(412, 1.0, 6, 256, (.07, 1)); g = rumore(413, 2, 1, 9); h = (1 - v) ** .0 * (.35 + .55 * v) + f * .3; c = tavola(np.clip(f * .75 + (v - .5) * .35 + g * .2, 0, 1), '6d5228', '94743c', 'b8965a', 'd9bd80'); c = c * (.55 + .5 * liscia(0, .35, v))[..., None]; return finisci(c, h, .6, .2, 2, .35)


LISTA = [('finestra', finestra), ('arcata', arcata), ('imposta', imposta), ('porta', porta), ('vetrata', vetrata), ('rosone', rosone), ('fogliame', fogliame), ('abete', abete), ('fiori', fiori), ('ciuffo', ciuffo), ('rame', rame), ('paglia', paglia)]
if __name__ == '__main__':
    from PIL import Image
    P = 256; F = np.zeros((3 * P, 4 * P, 3), np.float32); Hh = np.zeros((3 * P, 4 * P), np.float32); pic = lambda a: cv2.resize(a, (P, P), interpolation=cv2.INTER_AREA)
    for q, (n, f) in enumerate(LISTA): c, h = f(); y, x = q // 4 * P, q % 4 * P; F[y:y + P, x:x + P] = pic(c); Hh[y:y + P, x:x + P] = pic(np.clip(h, 0, 1).astype(np.float32)); print(n, end=' ', flush=True)
    A = os.path.join(QUI, '..', 'sito', 'arte'); Image.fromarray((np.clip(F, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(A, 'campo-dettagli.webp'), 'WEBP', quality=86, method=6); Image.fromarray((np.clip(Hh, 0, 1) * 255 + .5).astype(np.uint8)).convert('RGB').save(os.path.join(A, 'campo-sagome.webp'), 'WEBP', quality=90, method=6)
    print(); print([(f, os.path.getsize(os.path.join(A, f)) // 1024) for f in ('campo-dettagli.webp', 'campo-sagome.webp')])
