"""I materiali del campo di battaglia: pietra, legno, terra, acqua… dipinti qui una volta sola, così sui dispositivi non pesano.
Ogni tessera è un quadrato di 512 punti che si ripete senza giunte e copre 4 caselle. Escono due fogli 5×4:
sito/arte/campo-colore.webp (il colore) e sito/arte/campo-rilievo.webp (l'altezza, da cui il diorama ricava luci e ombre).
python3 materiali.py"""
import os
import numpy as np, cv2
from scipy.spatial import cKDTree
from scipy.ndimage import map_coordinates
N = 512
QUI = os.path.dirname(os.path.abspath(__file__))
YY, XX = np.mgrid[0:N, 0:N].astype(np.float32)


def rumore(seme, beta=2.0, lo=1, hi=200, aniso=(1, 1)):
    """rumore che si ripete ai bordi, 0..1"""
    r = np.random.default_rng(seme); f = np.fft.rfft2(r.standard_normal((N, N)))
    ky = np.fft.fftfreq(N)[:, None] * N * aniso[1]; kx = np.fft.rfftfreq(N)[None, :] * N * aniso[0]; k = np.hypot(kx, ky)
    a = np.where((k >= lo) & (k <= hi), 1 / np.maximum(k, 1) ** (beta / 2), 0); x = np.fft.irfft2(f * a, s=(N, N)); x -= x.mean(); x /= x.std() * 2.6 + 1e-9
    return np.clip(x * .5 + .5, 0, 1).astype(np.float32)


def sfuma(x, s): return cv2.GaussianBlur(np.pad(x, [(64, 64), (64, 64)] + [(0, 0)] * (x.ndim - 2), mode='wrap'), (0, 0), s)[64:-64, 64:-64]
def storci(x, dx, dy): return map_coordinates(x, [(YY + dy) % N, (XX + dx) % N], order=1, mode='wrap').astype(np.float32)
def liscia(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def mesc(a, b, t): return a + (b - a) * (t[..., None] if np.ndim(t) == 2 and np.ndim(a) != 2 else t)
def col(h): return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)
def tavola(t, *cs):
    """una sfumatura fra più colori, t in 0..1"""
    C = np.array([col(c) for c in cs]); x = np.clip(t, 0, 1) * (len(cs) - 1); i = np.clip(x.astype(int), 0, len(cs) - 2); f = (x - i)[..., None]
    return (C[i] * (1 - f) + C[i + 1] * f).astype(np.float32)


def celle(P, storto=None):
    """voronoi che si ripete: distanza dal bordo, distanza dal centro, numero della cella"""
    n = len(P); T = np.concatenate([P + [i * N, j * N] for i in (-1, 0, 1) for j in (-1, 0, 1)]); q = np.stack([XX, YY], -1).reshape(-1, 2)
    if storto is not None: q = q + storto.reshape(-1, 2)
    d, i = cKDTree(T).query(q, k=2); a, b = T[i[:, 0]], T[i[:, 1]]; m = (a + b) / 2; v = b - a; v /= np.linalg.norm(v, axis=1, keepdims=True) + 1e-9
    bordo = np.abs(((m - q) * v).sum(1)); return bordo.reshape(N, N).astype(np.float32), d[:, 0].reshape(N, N).astype(np.float32), (i[:, 0] % n).reshape(N, N)


def sparsi(seme, passo, scarto=.42, sfasa=False):
    r = np.random.default_rng(seme); k = round(N / passo); s = N / k; P = []
    for j in range(k):
        for i in range(k): P.append(((i + .5 + (.5 * (j % 2) if sfasa else 0) + r.uniform(-scarto, scarto)) * s % N, (j + .5 + r.uniform(-scarto, scarto)) * s % N))
    return np.array(P)


def caso(seme, i, a=0., b=1.): return np.random.default_rng(seme).uniform(a, b, int(i.max()) + 1)[i].astype(np.float32)


def pittura(rgb, r=4, forza=.85):
    """il colpo di pennello: a ogni punto il quadrante più uniforme intorno (Kuwahara), come nelle illustrazioni a olio"""
    p = 32; x = np.pad(rgb, ((p, p), (p, p), (0, 0)), mode='wrap').astype(np.float32); g = x.mean(2); k = r + 1; best = None; out = None
    for ax in (0, r):
        for ay in (0, r):
            m = cv2.blur(x, (k, k), anchor=(ax, ay)); mg = cv2.blur(g, (k, k), anchor=(ax, ay)); v = cv2.blur(g * g, (k, k), anchor=(ax, ay)) - mg * mg
            if best is None: best, out = v.copy(), m.copy()
            else: t = v < best; best[t] = v[t]; out[t] = m[t]
    o = out[p:-p, p:-p]; return rgb * (1 - forza) + o * forza


def finisci(c, h, cavo=.55, luce=.16, r=4, forza=.8):
    """incavi più scuri e più freddi, spigoli più chiari, poi il pennello"""
    h = np.clip(h, 0, 1); low = sfuma(h, 7); cv = np.clip((low - h) * 3.2, 0, 1); al = np.clip((h - low) * 2.6, 0, 1)
    c = c * (1 - cavo * cv[..., None]) ; c = c + (np.array([-.004, .0, .012], np.float32) * cv[..., None]); c = c * (1 + luce * al[..., None])
    gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0); c = c * (1 + np.clip((-gx - gy) * 1.1, -.14, .14)[..., None])
    return np.clip(pittura(c, r, forza), 0, 1), h


# ------------------------------------------------------------------ i materiali
def ciottoli():
    w = np.stack([rumore(1, 2, 3, 40), rumore(2, 2, 3, 40)], -1) * 14 - 7; b, d, i = celle(sparsi(3, 34, .26, True), w); k = caso(4, i); f = rumore(5, 1.6, 6, 180); g = rumore(6, 2, 1, 6)
    cup = liscia(0, 13, b) ** .75; h = cup * (.62 + .3 * k) + f * .1; c = tavola(np.clip(k * .75 + f * .35 - .05, 0, 1), '4a4742', '69635a', '857b6c', '9a8e7b'); c *= (.86 + .3 * caso(8, i))[..., None]
    c = mesc(c, tavola(f, '2e2a24', '4a4234'), 1 - liscia(1.5, 6, b)); c = mesc(c, tavola(f, '39432a', '56603a'), (1 - liscia(2, 9, b)) * liscia(.52, .74, g) * .75); return finisci(c, h)


def lastre():
    w = np.stack([rumore(11, 2, 2, 30), rumore(12, 2, 2, 30)], -1) * 10 - 5; b, d, i = celle(sparsi(13, 92, .33), w); k = caso(14, i); f = rumore(15, 1.5, 4, 200); g = rumore(16, 2.2, 1, 9)
    cr = liscia(.0, .012, np.abs(rumore(17, 2, 2, 40) - .5)); h = liscia(0, 7, b) * (.72 + .2 * k) + f * .13 - (1 - cr) * .1 * (k > .6)
    c = tavola(np.clip(k * .6 + g * .3 + f * .25 - .08, 0, 1), '4d4a47', '6a655e', '88806f', '9c927e'); c = mesc(c, tavola(f, '26231f', '3e382f'), 1 - liscia(.8, 4.5, b)); c = mesc(c, tavola(f, '3b4430', '5d6442'), (1 - liscia(1, 12, b)) * liscia(.55, .8, g) * .6)
    return finisci(c, h)


def assi(sm, largo, cs, usura, luce_=.0, fuga=2.2, nod=True):
    r = np.random.default_rng(sm); n = round(N / largo); L = N / n; i = (YY / L).astype(int) % n; v = YY / L - np.floor(YY / L); taglio = r.uniform(0, N, n)[i]; taglio2 = (taglio + r.uniform(.38, .62, n)[i] * N) % N
    dx = np.minimum(np.abs((XX - taglio + N / 2) % N - N / 2), np.abs((XX - taglio2 + N / 2) % N - N / 2)); s1 = ((XX - taglio) % N) < ((taglio2 - taglio) % N); ident = i * 2 + s1; k = caso(sm + 1, ident)
    sf = (np.random.default_rng(sm + 2).integers(0, N, 2 * n)[ident]); v1 = rumore(sm + 3, 1.3, 2, 220, (1, .09)); v2 = rumore(sm + 4, 1.8, 1, 60, (1, .12)); vena = v1[YY.astype(int), (XX.astype(int) + sf) % N] * .6 + v2[(YY.astype(int) + sf) % N, XX.astype(int)] * .4
    if nod:
        P = r.uniform(0, N, (n * 2, 2)); T = np.concatenate([P + [a * N, b * N] for a in (-1, 0, 1) for b in (-1, 0, 1)]); d, j = cKDTree(T * [.5, 1]).query(np.stack([XX * .5, YY], -1).reshape(-1, 2)); d = d.reshape(N, N); an = .5 + .5 * np.sin(d * 1.25); vena = mesc(vena, an.astype(np.float32), np.exp(-(d / 6.5) ** 2).astype(np.float32) * .85)
    by = np.minimum(v, 1 - v) * L; b = np.minimum(by, dx * .8); f = rumore(sm + 6, 1.4, 5, 220); g = rumore(sm + 7, 2, 1, 7); bom = 1 - ((v - .5) * 2) ** 4 * .25
    h = liscia(0, fuga * 1.6, b) * bom * (.66 + .16 * k) + vena * .2; c = tavola(np.clip(vena * .66 + k * .38 - .08 + (g - .5) * .25, 0, 1), *cs); c *= (.82 + .34 * caso(sm + 8, ident))[..., None]; c = mesc(c, np.broadcast_to(col('15100b'), c.shape), (1 - liscia(.5, fuga, b)) * .9)
    # i chiodi alle teste delle assi
    ch = (np.abs(dx - 9) < 1.9) & (np.abs(np.abs(v - .5) * L - L * .28) < 1.9); c[ch] = c[ch] * .32; h = np.where(ch, h + .06, h); c = mesc(c, np.broadcast_to(col(usura), c.shape), liscia(.6, .95, f * .5 + g * .6) * .3); return finisci(c * (1 + luce_), h, r=3)


def terra():
    g = rumore(31, 2.4, 1, 14); f = rumore(32, 1.4, 5, 220); b, d, i = celle(sparsi(33, 26, .5)); k = caso(34, i); s = np.where(k > .8, 1 - liscia(2, 3 + 5 * caso(35, i), d), 0) * (1 - 0 * k); m = rumore(36, 1.8, 3, 60)
    h = .3 + g * .28 + f * .16 + s * .34 + m * .1; c = tavola(np.clip(g * .7 + f * .45 - .12, 0, 1), '3c2c1f', '58422d', '71583c', '8a6f4d'); c = mesc(c, tavola(caso(37, i), '6d6558', '948873'), s * .9); return finisci(c, h, .5)


def erba():
    g = rumore(41, 2.3, 1, 12); r = np.random.default_rng(42); im = np.zeros((N, N, 3), np.float32) + tavola(g, '272f18', '3b4522'); h = np.zeros((N, N), np.float32) + .1; A = [col(x) for x in ('3a4a20', '4a5b28', '5d6d30', '728038', '8a8c45', '55622c')]
    for q in range(15000):
        x, y = r.uniform(0, N, 2); a = r.normal(-1.45, .62); l = r.uniform(7, 17); z = q / 15000; c = A[r.integers(0, len(A))] * (.55 + .62 * z) * (.82 + .36 * g[int(y), int(x)]); x2, y2 = x + np.cos(a) * l, y + np.sin(a) * l
        for ox in ((0, N, -N) if min(x, x2) < 0 or max(x, x2) > N - 1 else (0,)):
            for oy in ((0, N, -N) if min(y, y2) < 0 or max(y, y2) > N - 1 else (0,)): p, p2 = (int((x + ox) * 16), int((y + oy) * 16)), (int((x2 + ox) * 16), int((y2 + oy) * 16)); cv2.line(im, p, p2, tuple(float(v) for v in c), 2 if z < .7 else 1, cv2.LINE_AA, 4); cv2.line(h, p, p2, float(.2 + .6 * z), 2 if z < .7 else 1, cv2.LINE_AA, 4)
    return finisci(im, sfuma(h, .8) * .8 + g * .2, .45, .1, 3, .6)


def fango():
    g = rumore(51, 2.6, 1, 16); f = rumore(52, 1.7, 5, 160); w = storci(g, (rumore(53, 2, 2, 20) - .5) * 60, (rumore(54, 2, 2, 20) - .5) * 60); h = .25 + w * .5 + f * .13; c = tavola(np.clip(w * .8 + f * .25, 0, 1), '241c15', '3a2e21', '4f4030', '66543d'); return finisci(c, h, .5)


def ghiaia():
    b, d, i = celle(sparsi(61, 15, .46)); k = caso(62, i); f = rumore(63, 1.6, 4, 220); g = rumore(64, 2.3, 1, 10); cup = 1 - np.clip(d / (5.5 + 4 * caso(65, i)), 0, 1) ** 2; h = np.clip(cup, 0, 1) * (.4 + .4 * k) + g * .15 + f * .08
    c = tavola(np.clip(k * .8 + f * .25, 0, 1), '4a4338', '6a604f', '8a7d65', 'a29475'); c = mesc(c, tavola(g, '463c30', '6d6049'), 1 - liscia(.05, .4, cup)); return finisci(c, h, .5)


def roccia():
    # pietra viva spaccata: facce piane inclinate ognuna per conto suo, grandi e piccole, con le crepe solo dove si toccano due facce diverse
    def facce(seme, passo, storta):
        P = sparsi(seme, passo, .48); b, d, i = celle(P, storta); C = P[i]; q = np.stack([XX, YY], -1) + storta; v = (q - C + N / 2) % N - N / 2; a = caso(seme + 1, i, 0, 6.283); return b, i, (v[..., 0] * np.cos(a) + v[..., 1] * np.sin(a)) / passo
    w = np.stack([rumore(71, 2.4, 2, 40), rumore(72, 2.4, 2, 40)], -1) * 17 - 8.5; b, i, p = facce(73, 118, w); b2, i2, p2 = facce(174, 46, w * .6); f = rumore(76, 1.5, 6, 230); g = rumore(77, 2.2, 1, 9); m = rumore(78, 2.4, 3, 40)
    cr = (1 - liscia(0, 3.2, b)) * liscia(.35, .7, m) * .8; h = .5 + p * .34 + (caso(75, i) - .5) * .16 + p2 * .16 + (caso(80, i2) - .5) * .07 + (m - .5) * .16 + (f - .5) * .16 - cr * .3 - (1 - liscia(0, 1.8, b2)) * .05
    c = tavola(np.clip(.5 + (h - .5) * .75 + (g - .5) * .3 + (f - .5) * .3, 0, 1), '474542', '5f5c57', '736f68', '89847a'); c = mesc(c, tavola(f, '4c5140', '666a52'), liscia(.62, .9, g) * liscia(.45, .7, m) * .45); return finisci(c, h, .5, .13)


def muro():
    r = np.random.default_rng(91); file_ = 8; H = N / file_; w1 = (rumore(92, 2, 2, 26) - .5) * 5; w2 = (rumore(93, 2, 2, 26) - .5) * 5; y = (YY + w1) % N; j = (y / H).astype(int) % file_; vy = y / H - np.floor(y / H); ident = np.zeros((N, N), int); bx = np.full((N, N), 99., np.float32); n = 0
    for q in range(file_):
        t = np.cumsum(r.uniform(.7, 1.45, 6)); t = t / t[-1] * N; t0 = r.uniform(0, N); x = (XX + w2 - t0) % N; m = j == q; e = np.concatenate([[0], t]); s = np.clip(np.searchsorted(e, x, 'right') - 1, 0, 5); dd = np.minimum(x - e[s], e[s + 1] - x); ident[m] = n + s[m]; bx[m] = dd[m]; n += 6
    b = np.minimum(bx, np.minimum(vy, 1 - vy) * H); k = caso(94, ident); f = rumore(95, 1.5, 4, 220); g = rumore(96, 2.2, 1, 10); h = liscia(0, 9, b) * (.55 + .3 * k) + f * .2; c = tavola(np.clip(k * .6 + f * .35 + (g - .5) * .3, 0, 1), '4b4640', '6b645a', '8a8071', 'a39783'); c *= (.85 + .28 * caso(97, ident))[..., None]
    c = mesc(c, tavola(f, '2b2722', '463f35'), 1 - liscia(1, 4.5, b)); return finisci(c, h)


def mattoni():
    file_ = 16; H = N / file_; Lm = N / 8; w = (rumore(101, 2, 3, 40) - .5) * 3.4; y = (YY + w) % N; j = (y / H).astype(int) % file_; x = (XX + (j % 2) * Lm / 2 + w) % N; i = (x / Lm).astype(int) % 8; vx, vy = x / Lm % 1, y / H % 1; b = np.minimum(np.minimum(vx, 1 - vx) * Lm, np.minimum(vy, 1 - vy) * H); ident = j * 8 + i; k = caso(102, ident); f = rumore(103, 1.5, 4, 220); g = rumore(104, 2.2, 1, 9)
    h = liscia(0, 5, b) * (.6 + .25 * k) + f * .18; c = tavola(np.clip(k * .75 + f * .3 - .02, 0, 1), '4e2c21', '6f3e2c', '8a5239', 'a0694b'); c = mesc(c, tavola(f, '57504a', '857b6d'), 1 - liscia(1, 3.4, b)); c = mesc(c, tavola(f, '3a3029', '57483a'), liscia(.6, .9, g) * .35); return finisci(c, h)


def intonaco():
    g = rumore(111, 2.4, 1, 12); f = rumore(112, 1.6, 5, 200); s = rumore(113, 2, 1, 40, (1, .22)); cr = liscia(0, .009, np.abs(rumore(114, 2.1, 2, 30) - .5)); h = .55 + (g - .5) * .3 + f * .16 - (1 - cr) * .12; c = tavola(np.clip(g * .55 + f * .25 + s * .28 - .04, 0, 1), '8d7d63', 'a8977a', 'c0b092', 'd0c3a6'); c = mesc(c, np.broadcast_to(col('5c4d3a'), c.shape), (1 - cr) * .4); return finisci(c, h, .5, .1, 5)


def tegole():
    file_ = 8; H = N / file_; nc = 10; L = N / nc; w = (rumore(121, 2, 2, 20) - .5) * 5; y = (YY + w) % N; j = (y / H).astype(int) % file_; x = (XX + (j % 2) * L / 2) % N; i = (x / L).astype(int) % nc; vx, vy = x / L % 1, y / H % 1; ident = j * nc + i; k = caso(122, ident); f = rumore(123, 1.5, 4, 220); g = rumore(124, 2.2, 1, 9)
    cp = np.sqrt(np.clip(1 - ((vx - .5) * 2.05) ** 2, 0, 1)); lab = 1 - liscia(.86, 1., vy); h = cp * (.35 + .5 * vy) * lab + f * .1 + k * .06; c = tavola(np.clip(k * .7 + f * .3 + (g - .5) * .25, 0, 1), '4a2a20', '6d3d2b', '8b523a', 'a56c4c'); c *= (.45 + .6 * cp * (.55 + .45 * vy))[..., None]; c = mesc(c, tavola(f, '3c4329', '5d6238'), liscia(.62, .85, g) * .45); return finisci(c, h, .6)


def metallo():
    g = rumore(131, 2.2, 1, 14); f = rumore(132, 1.2, 8, 256); s = rumore(133, 1.4, 4, 200, (.12, 1)); r_ = liscia(.58, .8, g); h = .5 + (g - .5) * .2 + s * .12 + r_ * f * .15; c = tavola(np.clip(s * .5 + f * .3 + .1, 0, 1), '6c6a68', '8d8b88', 'b0aeaa'); c = mesc(c, tavola(f, '6b4630', '94664a'), r_ * .45); return finisci(c, h, .4, .2, 3)


def stoffa():
    u = np.sin(XX * 2 * np.pi / 6) * .5 + .5; v = np.sin(YY * 2 * np.pi / 6) * .5 + .5; q = np.where(((XX // 6 + YY // 6) % 2) > 0, u, v); g = rumore(141, 2.4, 1, 10); f = rumore(142, 1.5, 6, 200); h = .4 + q * .25 + g * .25; c = tavola(np.clip(q * .4 + g * .35 + f * .25, 0, 1), '8a8580', 'aaa49c', 'c8c1b6'); return finisci(c, h, .3, .08, 2, .5)


def foglie():
    r = np.random.default_rng(151); im = np.zeros((N, N, 3), np.float32) + col('1a210f'); h = np.zeros((N, N), np.float32); A = [col(x) for x in ('38491f', '4b5e27', '62742f', '7b8a3c', '939a4a')]
    for q in range(5200):
        z = q / 5200; x, y = r.uniform(0, N, 2); a = r.uniform(0, 360); l = r.uniform(7, 12); c = A[min(4, int(r.uniform(0, 1.6 + 3.4 * z)))] * (.5 + .62 * z)
        for ox in (0, N, -N):
            for oy in (0, N, -N):
                if -14 < x + ox < N + 14 and -14 < y + oy < N + 14: cv2.ellipse(im, (int((x + ox) * 16), int((y + oy) * 16)), (int(l * 16), int(l * 7)), a, 0, 360, tuple(float(v) for v in c), -1, cv2.LINE_AA, 4); cv2.ellipse(h, (int((x + ox) * 16), int((y + oy) * 16)), (int(l * 16), int(l * 7)), a, 0, 360, float(.15 + .8 * z), -1, cv2.LINE_AA, 4)
    return finisci(im, sfuma(h, 1), .5, .12, 3, .5)


def corteccia():
    v = rumore(161, 1.6, 2, 160, (.2, 1)); w = storci(v, (rumore(162, 2, 1, 12) - .5) * 50, 0 * XX); f = rumore(163, 1.5, 6, 220); so = liscia(.0, .16, np.abs(w - .5)); h = so * .6 + f * .2 + w * .2; c = tavola(np.clip(h, 0, 1), '221a13', '3f3226', '5c4b39', '786650'); return finisci(c, h, .6)


def cripta():
    k0 = 4; L = N / k0; w = (rumore(171, 2, 2, 24) - .5) * 4; x, y = (XX + w) % N, (YY + w) % N; i, j = (x / L).astype(int) % k0, (y / L).astype(int) % k0; vx, vy = x / L % 1, y / L % 1; b = np.minimum(np.minimum(vx, 1 - vx), np.minimum(vy, 1 - vy)) * L; ident = j * k0 + i; k = caso(172, ident); f = rumore(173, 1.5, 4, 220); g = rumore(174, 2.3, 1, 9); cr = liscia(0, .011, np.abs(rumore(175, 2, 2, 36) - .5))
    ro = np.abs(b - 17) < 1.6; h = liscia(0, 5, b) * (.6 + .22 * k) + f * .16 - ro * .16 - (1 - cr) * .14 * (k > .45); c = tavola(np.clip(k * .5 + f * .3 + g * .3 - .06, 0, 1), '37363a', '504e52', '6c6865', '857f77'); c[ro] *= .62; c = mesc(c, np.broadcast_to(col('151418'), c.shape), np.maximum(1 - liscia(.8, 3.4, b), (1 - cr) * (k > .45) * .55)); return finisci(c, h)


def marmo():
    k0 = 8; L = N / k0; i, j = (XX / L).astype(int), (YY / L).astype(int); vx, vy = XX / L % 1, YY / L % 1; b = np.minimum(np.minimum(vx, 1 - vx), np.minimum(vy, 1 - vy)) * L; sc = (i + j) % 2; f = rumore(181, 1.6, 4, 220); w = storci(rumore(182, 2.1, 1, 40), (rumore(183, 2, 1, 14) - .5) * 80, (rumore(184, 2, 1, 14) - .5) * 80); ve = 1 - liscia(0, .035, np.abs(w - .5)); k = caso(185, j * k0 + i)
    h = liscia(0, 3, b) * .7 + k * .1 + f * .06; a = tavola(np.clip(w * .6 + f * .3 + k * .15, 0, 1), '9d9384', 'b9af9d', 'd0c6b2'); n = tavola(np.clip(w * .6 + f * .3 + k * .15, 0, 1), '2c2a2e', '3e3b3e', '55504f'); c = mesc(a, n, sc.astype(np.float32)); c = mesc(c, mesc(np.broadcast_to(col('7d7160'), c.shape), np.broadcast_to(col('8f8678'), c.shape), sc.astype(np.float32)), ve * .5); c = mesc(c, np.broadcast_to(col('241f1a'), c.shape), 1 - liscia(.4, 2, b)); return finisci(c, h, .5, .1, 5)


LISTA = [('ciottoli', ciottoli), ('lastre', lastre), ('assi', lambda: assi(200, 43, ('4a2f1b', '6b4526', '8a5d35', 'a67646'), '3a2616')), ('pontile', lambda: assi(230, 64, ('4b443b', '675d50', '837767', '9c907d'), '59604c', fuga=4)),
         ('terra', terra), ('erba', erba), ('fango', fango), ('ghiaia', ghiaia), ('roccia', roccia), ('muro', muro), ('mattoni', mattoni), ('intonaco', intonaco), ('legno', lambda: assi(260, 128, ('3b2717', '573a22', '715031', '8d6842'), '2c1d11', fuga=1.6, nod=False)),
         ('tegole', tegole), ('metallo', metallo), ('stoffa', stoffa), ('foglie', foglie), ('corteccia', corteccia), ('cripta', cripta), ('marmo', marmo)]
if __name__ == '__main__':
    F = np.zeros((4 * N, 5 * N, 3), np.float32); Hh = np.zeros((4 * N, 5 * N), np.float32)
    for q, (n, f) in enumerate(LISTA): c, h = f(); y, x = q // 5 * N, q % 5 * N; F[y:y + N, x:x + N] = c; Hh[y:y + N, x:x + N] = (h - h.min()) / (h.max() - h.min() + 1e-6); print(n, end=' ', flush=True)
    A = os.path.join(QUI, '..', 'sito', 'arte'); from PIL import Image
    Image.fromarray((np.clip(F, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(A, 'campo-colore.webp'), 'WEBP', quality=84, method=6)
    Image.fromarray((cv2.resize(Hh, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) * 255 + .5).astype(np.uint8)).convert('RGB').save(os.path.join(A, 'campo-rilievo.webp'), 'WEBP', quality=86, method=6)
    print(); print([(f, os.path.getsize(os.path.join(A, f)) // 1024) for f in ('campo-colore.webp', 'campo-rilievo.webp')])
