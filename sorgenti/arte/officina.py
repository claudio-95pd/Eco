"""L'officina: scolpisce le cornici, le placche e i materiali dell'app.
Ogni pezzo è un rilievo (una mappa di altezze) illuminato da una lampada in alto a sinistra: smussi, incisioni, ribattini e venature prendono luce e ombra vere.
Si disegna al doppio, si riduce, si salva in WebP. Uso: python3 officina.py [nome…]; i pezzi finiti vanno in ../sito/arte/."""
import os, sys, math
import numpy as np, cv2, cairocffi as cairo

QUI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(QUI, '..', 'sito', 'arte'); os.makedirs(OUT, exist_ok=True)
F = np.float32
lin = lambda h: np.array([(int(h[i:i + 2], 16) / 255) ** 2.2 for i in (1, 3, 5)], F)
smooth = lambda x, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
blur = lambda a, s: cv2.GaussianBlur(a.astype(F), (0, 0), s, borderType=cv2.BORDER_REPLICATE)
wblur = lambda a, s: (lambda p: cv2.GaussianBlur(np.pad(a.astype(F), p, mode='wrap'), (0, 0), s)[p:-p, p:-p])(int(s * 4) + 2)


def rumore(h, w, scala, seme=0, ottave=4, wrap=False, sx=1., sy=1.):
    """rumore morbido tra 0 e 1; wrap: si ripete senza giunte"""
    r = np.random.default_rng(seme); out = np.zeros((h, w), F); amp, tot = 1., 0.
    for o in range(ottave):
        ny, nx = max(2, round(h / scala * 2 ** o * sy)), max(2, round(w / scala * 2 ** o * sx)); g = r.random((ny, nx)).astype(F)
        if wrap:
            g = np.pad(g, 3, mode='wrap'); yy = (np.arange(h) + .5) / h * ny + 2.5; xx = (np.arange(w) + .5) / w * nx + 2.5
            mx, my = np.meshgrid(xx.astype(F), yy.astype(F)); a = cv2.remap(g, mx, my, cv2.INTER_CUBIC)
        else: a = cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        out += amp * a; tot += amp; amp *= .55
    out /= tot; return np.clip((out - out.mean()) / (out.std() * 5) + .5, 0, 1)


class Tela:
    """si disegna una forma in bianco su nero; ss: quante volte più grande del pezzo finito"""
    def __init__(s, w, h, k=1.): s.w, s.h = int(w), int(h); s.s = cairo.ImageSurface(cairo.FORMAT_A8, s.w, s.h); s.c = cairo.Context(s.s); s.c.scale(k, k); s.c.set_source_rgba(0, 0, 0, 1)
    def a(s): b = np.frombuffer(bytes(s.s.get_data()), np.uint8).reshape(s.h, s.s.get_stride())[:, :s.w]; return b.astype(F) / 255


def forma(w, h, k, disegna): t = Tela(w, h, k); disegna(t.c); return t.a()
def dist(m): return cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5).astype(F)


def smusso(m, larg, alt, tondo=1.):
    """un bordo che sale: tondo 1 curva, 0 taglio dritto"""
    t = np.clip(dist(m) / larg, 0, 1); return alt * (tondo * np.sqrt(1 - (1 - t) ** 2) + (1 - tondo) * t)


def ambiente(x, y, z, freddo=1.):
    """quello che un metallo riflette: buio sotto, soffitto tiepido, la lampada a sinistra, un filo di finestra a destra"""
    L = np.array([-.46, -.62, .636], F); k = np.clip(x * L[0] + y * L[1] + z * L[2], 0, 1); L2 = np.array([.75, .35, .56], F); r = np.clip(x * L2[0] + y * L2[1] + z * L2[2], 0, 1); u = np.clip(-y * .6 + z * .4 + .3, 0, 1)
    c = np.stack([.05 + .30 * u, .05 + .28 * u, .055 + .28 * u], -1)
    c += np.array([1., .88, .70], F) * (smooth(k, .86, .98) * 1.7 + k ** 6 * .5)[..., None]; c += np.array([.42, .58, .95], F) * (smooth(r, .86, .98) * .55 * freddo + r ** 5 * .10 * freddo)[..., None]; return c


def illumina(H, col, metal=0., lucido=.4, em=None, ao=1., forza=1., amb=.55, freddo=1.):
    """H altezze in pixel, col colore lineare (h,w,3)"""
    H = np.asarray(H, F); col = np.asarray(col, F)
    gx = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3, borderType=cv2.BORDER_REPLICATE) / 8 * forza; gy = cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3, borderType=cv2.BORDER_REPLICATE) / 8 * forza
    n = 1 / np.sqrt(gx * gx + gy * gy + 1); nx, ny, nz = -gx * n, -gy * n, n
    L = np.array([-.46, -.62, .636], F); d = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1); d2 = np.clip(nx * .75 + ny * .35 + nz * .56, 0, 1)
    occ = np.ones_like(H)
    for s, w in ((2.5, .5), (7, .35), (18, .2)): occ -= np.clip((blur(H, s) - H) / s, 0, 1) * w * ao
    occ = np.clip(occ, .12, 1)[..., None]; metal = np.broadcast_to(np.asarray(metal, F), H.shape)[..., None]; lucido = np.broadcast_to(np.asarray(lucido, F), H.shape)[..., None]
    lit = np.array([1., .90, .76], F) * d[..., None] * 1.35 + np.array([.45, .58, .9], F) * d2[..., None] * .22 * freddo + amb * .45
    rx, ry, rz = 2 * nz * nx, 2 * nz * ny, 2 * nz * nz - 1; e = ambiente(rx, ry, rz, freddo)
    c = col * (1 - metal * .82) * lit * occ + e * (col * metal * 2.1 + (1 - metal) * .10) * lucido * occ
    if em is not None: c = c + em
    return c


def tono(c): c = np.clip(c * (2.51 * c + .03) / (c * (2.43 * c + .59) + .14), 0, 1); return c ** (1 / 2.2)


def salva(nome, c, a=None, meta=2, q=86, ombra=None):
    """riduce di «meta» volte e salva; ombra=(dx,dy,sfoca,forza): l'ombra che il pezzo getta sul fondo"""
    c = tono(c).astype(F)
    if a is None: im = np.round(c * 255).astype(np.uint8); im = cv2.resize(im, None, fx=1 / meta, fy=1 / meta, interpolation=cv2.INTER_AREA) if meta != 1 else im; im = im[..., ::-1]
    else:
        a = a.astype(F); p = c * a[..., None]
        if ombra:
            dx, dy, s, f = ombra; sh = blur(cv2.warpAffine(a, np.float32([[1, 0, dx], [0, 1, dy]]), (a.shape[1], a.shape[0])), s) * f; A = a + sh * (1 - a)
        else: A = a
        p = cv2.resize(p, None, fx=1 / meta, fy=1 / meta, interpolation=cv2.INTER_AREA); A = cv2.resize(A, None, fx=1 / meta, fy=1 / meta, interpolation=cv2.INTER_AREA)
        rgb = p / np.maximum(A, 1e-4)[..., None]; im = np.dstack([np.clip(rgb[..., ::-1], 0, 1), np.clip(A, 0, 1)]); im = np.round(im * 255).astype(np.uint8)
    f = os.path.join(OUT, nome + '.webp'); cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, q]); print(f'{nome:22s} {im.shape[1]}×{im.shape[0]}  {os.path.getsize(f) / 1024:.0f} KB'); return im


# ---------------------------------------------------------------- forme ricorrenti
def rr(c, x, y, w, h, r):
    c.new_sub_path(); c.arc(x + w - r, y + r, r, -math.pi / 2, 0); c.arc(x + w - r, y + h - r, r, 0, math.pi / 2); c.arc(x + r, y + h - r, r, math.pi / 2, math.pi); c.arc(x + r, y + r, r, math.pi, 1.5 * math.pi); c.close_path()
def smussato(c, x, y, w, h, t): c.move_to(x + t, y); c.line_to(x + w - t, y); c.line_to(x + w, y + t); c.line_to(x + w, y + h - t); c.line_to(x + w - t, y + h); c.line_to(x + t, y + h); c.line_to(x, y + h - t); c.line_to(x, y + t); c.close_path()
def quattro(c, w, h, f):
    """disegna f nei quattro angoli, specchiata"""
    for sx, sy in ((0, 0), (1, 0), (1, 1), (0, 1)):
        c.save(); c.translate(w if sx else 0, h if sy else 0); c.scale(-1 if sx else 1, -1 if sy else 1); f(c); c.restore()
def mat(h, w, col): return np.broadcast_to(lin(col), (h, w, 3)).copy()
def mescola(a, b, t): return a * (1 - t[..., None]) + b * t[..., None]
