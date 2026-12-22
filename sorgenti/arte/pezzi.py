"""I pezzi di ogni tema. K: quanti punti per punto CSS prima di ridurre (6 = disegnato a 6×, salvato a 3×)."""
from officina import *
K = 6
CH, MZ = 38, 42                # angolo e tratto centrale delle cornici, in punti CSS
LATO = CH * 2 + MZ


def periodico(scala, seme=0, ott=3, sx=1., sy=1.):
    """rumore che si ripete a ogni tratto centrale: così i lati della cornice si allungano senza giunte"""
    P = MZ * K; t = rumore(P, P, scala * K, seme, ott, True, sx, sy); n = LATO * K; i = (np.arange(n) - CH * K) % P; return t[np.ix_(i, i)]
def cornice_vuota(): n = LATO * K; return n, np.zeros((n, n), F)
def anello(n, a, b, taglio=0, tondo=0):
    """tra «a» e «b» punti CSS dal bordo"""
    def f(c):
        c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD)
        for d in (a, b):
            if taglio: smussato(c, d, d, LATO - 2 * d, LATO - 2 * d, max(.1, taglio - d * .59))
            else: rr(c, d, d, LATO - 2 * d, LATO - 2 * d, max(.1, tondo - d))
        c.fill()
    return forma(n, n, K, f)


# ================================================================ NERIAN · ferro di Veltania
FERRO = dict(a='#20272d', b='#535e68', ruggine='#3b271f')
def ferro(H, m, seme=1, ss=None, scuro=1.):
    h, w = H.shape; g = ss if ss is not None else rumore(h, w, 26 * K / 6, seme, 4); st = rumore(h, w, 5 * K / 6, seme + 5, 2, sx=.25, sy=3.)
    col = mescola(mat(h, w, FERRO['a']), mat(h, w, FERRO['b']), np.clip(g * .7 + st * .3, 0, 1)); r = smooth(rumore(h, w, 60 * K / 6, seme + 9, 5), .62, .8) * .55
    return mescola(col, mat(h, w, FERRO['ruggine']), r) * scuro, .85 - r * .7, .55 + g * .5


def nerian_cornice():
    n, H = cornice_vuota(); ham = periodico(3.2, 3, 3); g = periodico(9, 7, 4)
    barra = anello(n, 1.2, 7.2, 7); filo = anello(n, 8.6, 9.8, 6)
    H = smusso(barra, 1.7 * K, 2.2 * K, .85) + barra * (ham - .5) * 2.6 + smusso(filo, .6 * K, .7 * K)
    # le piastre d'angolo, col ribattino e la zampata
    def piastra(c): c.move_to(1.2 + 4.2, 1.2); c.line_to(31, 1.2); c.line_to(25, 8.6); c.line_to(14.5, 11.5); c.line_to(11.5, 14.5); c.line_to(8.6, 25); c.line_to(1.2, 31); c.line_to(1.2, 5.4); c.close_path(); c.fill()
    pl = forma(n, n, K, lambda c: quattro(c, LATO, LATO, piastra)); H = np.maximum(H, 0) * (1 - pl) + pl * (smusso(pl, 1.3 * K, 2.0 * K, .6) + 1.6 * K + (ham - .5) * 2.2)
    def ribat(c): c.arc(7.9, 7.9, 2.15, 0, 7); c.fill(); c.arc(22.2, 4.7, 1.25, 0, 7); c.fill(); c.arc(4.7, 22.2, 1.25, 0, 7); c.fill()
    rb = forma(n, n, K, lambda c: quattro(c, LATO, LATO, ribat)); H += smusso(rb, 2.1 * K, 1.5 * K); solco = blur(rb, 3) * (1 - rb); H -= solco * 3
    m = np.clip(barra + filo + pl, 0, 1); col, met, luc = ferro(H, m, 1, g); luc = luc * (1 - rb * .1); col = col * (1 - .55 * solco[..., None])
    usura = np.clip((H - blur(H, 5)) / 5, 0, 1); col = mescola(col, mat(n, n, '#8d99a3'), np.clip(usura, 0, .7))
    salva('nerian-cornice', illumina(H, col, met, luc, forza=1.0), m, 2, 88, (3, 8, 11, .85))


def nerian_fondo():
    n = 512; g = rumore(n, n, 190, 21, 5, True); f = rumore(n, n, 9, 22, 2, True); st = rumore(n, n, 14, 23, 2, True, .15, 5.); r = np.random.default_rng(4); gra = np.zeros((n, n), F)
    for _ in range(46):  # i graffi della lamiera
        x, y, an, L = r.random() * n, r.random() * n, r.normal(-.9, .35), r.uniform(20, 120); p = r.uniform(.15, .55)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n): cv2.line(gra, (int((x + ox) * 8), int((y + oy) * 8)), (int((x + ox + math.cos(an) * L) * 8), int((y + oy + math.sin(an) * L) * 8)), p, 1, cv2.LINE_AA, 3)
    H = g * 7 + f * 1.1 + st * .7 - gra * 2.2; col = mescola(mat(n, n, '#12181e'), mat(n, n, '#28323b'), np.clip(g * .8 + st * .25, 0, 1)); col = mescola(col, mat(n, n, '#2a1e1a'), smooth(rumore(n, n, 150, 31, 5, True), .66, .86) * .5)
    salva('nerian-fondo', illumina(H, col, .35, .35, forza=.8, amb=.8), None, 1, 70)


def placca(nome, w, h, disegna, materia, bordo=1.6, alt=2.2, q=88, ombra=(2, 6, 7, .7), extra=None, meta=2):
    """una placca qualsiasi: la forma, il materiale, uno smusso; extra(c) incide"""
    W, Hh = int(w * K), int(h * K); m = forma(W, Hh, K, disegna); H = smusso(m, bordo * K, alt * K, .8); c, met, luc = materia(H, m); e = None
    if extra: H, c, met, luc, e = extra(H, m, c, met, luc)
    return salva(nome, illumina(H, c, met, luc, e), m, meta, q, ombra)


def nerian_caratt():
    """una caratteristica: una lamiera battuta, coi tagli agli angoli e un bordo ripiegato"""
    w, h = 110, 104
    def f(c): c.move_to(12, 3); c.line_to(98, 3); c.line_to(107, 13); c.line_to(107, 78); c.line_to(88, 92); c.line_to(55, 101); c.line_to(22, 92); c.line_to(3, 78); c.line_to(3, 13); c.close_path(); c.fill()
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; ham = rumore(hh, ww, 26, 5, 3); H = H + (ham - .5) * 4.5; campo = smooth(d, 5.4, 6.4); H = H * (1 - campo) + campo * (blur(H, 6) - 1.6 * K)
        col, me, lu = ferro(H, m, 3); us = np.clip((H - blur(H, 5)) / 6, 0, 1); col = mescola(col, mat(hh, ww, '#97a3ad'), np.clip(us, 0, .7)); fondo = mescola(mat(hh, ww, '#0e1317'), mat(hh, ww, '#222b33'), rumore(hh, ww, 90, 12, 3)) * (1.25 - .5 * smooth(d, 5, 40))[..., None]; col = mescola(col, fondo, campo)
        rb = forma(ww, hh, K, lambda c: [(c.arc(x, y, 1.7, 0, 7), c.fill()) for x, y in ((12.2, 12), (97.8, 12), (55, 95.4))]); H += smusso(rb, 1.7 * K, 1.3 * K); H -= blur(rb, 3) * (1 - rb) * 3
        return H, col, me * (1 - campo * .35), lu * (1 - campo * .55), None
    placca('nerian-caratt', w, h, f, lambda H, m: ferro(H, m), 1.5, 2.0, extra=inc)


def nerian_tasto():
    """la placca dei tasti e dei valori: si allunga (angoli 14)"""
    w = h = 44
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 1.7, 2.6); H = H - campo * .7 * K; P = 16 * K; i = (np.arange(ww) - 14 * K) % P; ham = rumore(P, P, 18, 5, 3, True)[np.ix_(i, i)]; H = H + (ham - .5) * .9
        col = mescola(mat(hh, ww, '#66727c'), mescola(mat(hh, ww, '#161c22'), mat(hh, ww, '#28323b'), ham), campo); return H, col, .8 - campo * .4, .7 - campo * .35, None
    placca('nerian-tasto', w, h, lambda c: (smussato(c, 1, 1, w - 2, h - 2.6, 4.2), c.fill()), lambda H, m: ferro(H, m), 1.2, 1.3, extra=inc, ombra=(0, 5, 4, .6))


def nerian_acceso():
    # lo stesso tasto quando è scelto: smalto rosso scheggiato
    w = h = 44
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 1.7, 2.6); H = H - campo * .5 * K; P = 16 * K; i = (np.arange(ww) - 14 * K) % P; g = .3 + .4 * rumore(P, P, 26, 15, 4, True)[np.ix_(i, i)]
        col = mescola(mat(hh, ww, '#66727c'), mescola(mat(hh, ww, '#a5301f'), mat(hh, ww, '#c8472f'), g), campo); return H + (g - .5) * 1.4, col, .75 - campo * .7, .7, None
    placca('nerian-acceso', w, h, lambda c: (smussato(c, 1, 1, w - 2, h - 2.6, 4.2), c.fill()), lambda H, m: ferro(H, m), 1.2, 1.3, extra=inc, ombra=(0, 5, 4, .6))


def listello(nome, materia, disegna, h=12, P=MZ, meta=2):
    """la modanatura sotto l'intestazione e sopra la barra in basso: si ripete in orizzontale"""
    W, Hh = P * K, h * K; t = Tela(W * 3, Hh, K)
    for i in range(3): t.c.save(); t.c.translate(i * P, 0); disegna(t.c, P); t.c.restore()
    m = t.a(); H, c, met, luc, e = materia(np.zeros_like(m), m); im = illumina(H, c, met, luc, e); salva(nome, im, m, meta, 88, (0, 8, 9, .8))
    f = os.path.join(OUT, nome + '.webp'); a = cv2.imread(f, -1); w = a.shape[1] // 3; cv2.imwrite(f, a[:, w:2 * w], [cv2.IMWRITE_WEBP_QUALITY, 88])


def nerian_listello():
    P = MZ
    def dis(c, P): c.rectangle(0, 1.5, P, 5.2); c.fill()
    def ma(H, m):
        h, w = m.shape; i = np.arange(w) % (P * K); ham = rumore(P * K, P * K, 3.2 * K, 3, 3, True)[np.ix_(np.arange(h), i)]; g = rumore(P * K, P * K, 9 * K, 7, 4, True)[np.ix_(np.arange(h), i)]
        H = smusso(m, 1.5 * K, 1.8 * K, .8) + m * (ham - .5) * 2.2; rb = forma(w, h, K, lambda c: [(c.arc(P * (j + .5), 4.1, 1.35, 0, 7), c.fill()) for j in range(3)]); H += smusso(rb, 1.3 * K, 1. * K); H -= blur(rb, 3) * (1 - rb) * 3
        c, me, lu = ferro(H, m, 1, g); us = np.clip((H - blur(H, 5)) / 5, 0, 1); return H, mescola(c, mat(h, w, '#8d99a3'), np.clip(us, 0, .7)), me, lu, None
    listello('nerian-listello', ma, dis)


def tubo(nome, materia, h=20, scava=5.2):
    """la vasca della barra dei punti ferita: angoli 14, dentro vuota"""
    w = 44; W, Hh = w * K, h * K
    def f(c): c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); rr(c, 1, 1, w - 2, h - 3, (h - 3) / 2); rr(c, scava, scava - .6, w - 2 * scava, h - 2 * scava - .8, (h - 2 * scava - .8) / 2); c.fill()
    m = forma(W, Hh, K, f); H, c, met, luc, e = materia(smusso(m, 1.8 * K, 2 * K, .9), m); salva(nome, illumina(H, c, met, luc, e), m, 2, 88, (1, 5, 5, .8))
def nerian_tubo():
    def ma(H, m): h, w = m.shape; i = (np.arange(w) - 14 * K) % (16 * K); ham = rumore(16 * K, 16 * K, 18, 5, 3, True); ham = ham[np.ix_(np.arange(h) % (16 * K), i)]; H = H + (ham - .5) * 2 * m; c = mescola(mat(h, w, FERRO['a']), mat(h, w, '#6b7680'), ham); return H, c, .85, .75, None
    tubo('nerian-tubo', ma)


def gettone(nome, disegna, pieno, vuoto, w=30, h=32):
    """le risorse da spendere, piene e vuote, una accanto all'altra"""
    W, Hh = w * K, h * K; m = forma(W, Hh, K, disegna); d = dist(m)
    a = pieno(m, d); b = vuoto(m, d); M = np.hstack([a[4], b[4]]); salva(nome, np.hstack([illumina(*a[:4], em=a[5]), illumina(*b[:4], em=b[5])]), M, 2, 88, (1, 5, 5, .6))
def nerian_gettone():
    # una zanna: d'osso quando c'è, l'incavo nel ferro quando è spesa
    def z(c): c.move_to(6, 3.5); c.curve_to(12, 1.6, 20, 1.6, 25, 3.6); c.curve_to(25.4, 13, 21, 23, 13.4, 30); c.curve_to(9, 21, 6, 13, 6, 3.5); c.close_path(); c.fill()
    def pi(m, d):
        h, w = m.shape; H = smusso(m, 7 * K, 6.5 * K, 1); g = rumore(h, w, 30, 3, 4, sx=.5, sy=1.4); H += (g - .5) * 2; y = np.linspace(0, 1, h)[:, None]; c = mescola(mat(h, w, '#c22f1c'), mat(h, w, '#6d140c'), np.broadcast_to(smooth(y, .05, .9), (h, w)) * .8 + g * .2); return H, c, .05, .75, m, None
    def vu(m, d):
        h, w = m.shape; H = -smusso(m, 2.2 * K, 2.6 * K, .8); c = mat(h, w, '#0c1014'); bd = 1 - smooth(d, 0, 1.2 * K); c = mescola(c, mat(h, w, '#59656f'), bd); return H, c, .6, .5, m, None
    gettone('nerian-gettone', z, pi, vu)


def ritratto(nome, disegna_fuori, buco, materia, w=60, h=74, meta=2, ombra=(1, 5, 6, .8)):
    """la cornice del ritratto: si posa sopra l'immagine; fuori dal profilo l'immagine è già ritagliata dalla scheda"""
    W, Hh = w * K, h * K
    def f(c): c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD); disegna_fuori(c); buco(c); c.fill()
    m = forma(W, Hh, K, f); H, c, met, luc, e = materia(np.zeros_like(m), m); salva(nome, illumina(H, c, met, luc, e), m, meta, 90, ombra)
def nerian_ritratto():
    def ma(H, m):
        h, w = m.shape; ham = rumore(h, w, 20, 5, 3); H = smusso(m, 1.6 * K, 1.8 * K, .8) + (ham - .5) * 2.4 * m; rb = forma(w, h, K, lambda c: [(c.arc(x, y, 1.15, 0, 7), c.fill()) for x, y in ((5.6, 5.6), (54.4, 5.6), (5.6, 68), (54.4, 68))]); H += smusso(rb, 1.1 * K, 1 * K); H -= blur(rb, 3) * (1 - rb) * 3
        c, me, lu = ferro(H, m, 6); us = np.clip((H - blur(H, 5)) / 5, 0, 1); return H, mescola(c, mat(h, w, '#8d99a3'), np.clip(us, 0, .7)), me, lu, None
    ritratto('nerian-ritratto', lambda c: smussato(c, .5, .5, 59, 72.4, 6), lambda c: smussato(c, 4.6, 4.6, 50.8, 64.2, 4), ma)


# ================================================================ JOHAN · smalto blu e oro
ORO = ('#4e3512', '#c19a55'); SMALTO = ('#0a1428', '#1a3563')
def oro(h, w, seme=1, s=40, sporco=.55): g = rumore(h, w, s, seme, 5); return mescola(mescola(mat(h, w, ORO[0]), mat(h, w, ORO[1]), .15 + .75 * g), mat(h, w, '#3a2a14'), smooth(rumore(h, w, s * .5, seme + 7, 4), .6, .85) * sporco)
def rosetta(c, x, y, r, n=4, a0=0.):
    for i in range(n): a = a0 + i * 2 * math.pi / n; c.arc(x + math.cos(a) * r * .56, y + math.sin(a) * r * .56, r * .46, 0, 7); c.fill()


def johan_cornice():
    n, H = cornice_vuota(); fuori = anello(n, 1, 3.6, tondo=4); canale = anello(n, 3.4, 6.4, tondo=3); dentro = anello(n, 6.2, 7.8, tondo=2)
    g = periodico(8, 3, 3); H = smusso(fuori, 1.3 * K, 1.6 * K) + smusso(dentro, .8 * K, 1. * K) + canale * .2 * K
    # l'angolo: uno scudetto quadrilobo con due foglie che corrono sui lati
    def foglia(c):
        for sw in (0, 1):
            c.save()
            if sw: c.transform(cairo.Matrix(0, 1, 1, 0, 0, 0))
            c.move_to(13.5, 4.5); c.curve_to(18, 1.2, 25, 2.2, 31, 4.6); c.curve_to(25, 7.4, 18, 8.4, 13.5, 4.5); c.close_path(); c.fill(); c.restore()
    fo = forma(n, n, K, lambda c: quattro(c, LATO, LATO, foglia)); qd = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: rosetta(c, 8.6, 8.6, 9.4, 4, 0))); gem = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.move_to(8.6, 5.2), c.line_to(12, 8.6), c.line_to(8.6, 12), c.line_to(5.2, 8.6), c.close_path(), c.fill())))
    nerv = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.set_line_width(.55), c.move_to(14, 4.6), c.line_to(30, 4.6), c.stroke(), c.move_to(4.6, 14), c.line_to(4.6, 30), c.stroke())))
    H = H * (1 - fo) + fo * (smusso(fo, 1.8 * K, 1.8 * K) + .9 * K); H -= nerv * fo * .8 * K; H = H * (1 - qd) + qd * (smusso(qd, 2.2 * K, 2.2 * K) + 1.2 * K); inc = blur(gem, 5) * (1 - gem); H -= inc * 1.6 * K * qd; H += smusso(gem, 1.6 * K, 1.4 * K, 0)
    m = np.clip(fuori + canale + dentro + fo + qd, 0, 1); col = mescola(mat(n, n, ORO[0]), mat(n, n, ORO[1]), .25 + .6 * g); sm = np.clip(canale - fo - qd, 0, 1); col = mescola(col, mescola(mat(n, n, SMALTO[0]), mat(n, n, '#1f427c'), g), sm); col = mescola(col, mat(n, n, '#2f66c8'), gem)
    met = .95 * (1 - np.clip(sm + gem, 0, 1)); salva('johan-cornice', illumina(H, col, met, .8 + .5 * np.clip(sm + gem, 0, 1), freddo=.7), m, 2, 90, (2, 7, 9, .8))


def johan_fondo():
    n = 512; g = rumore(n, n, 170, 2, 5, True); tr = rumore(n, n, 3, 5, 1, True); p = 64  # broccato: rombi e gigli stilizzati
    def giglio(c, k):
        c.save(); c.scale(k, k); c.move_to(0, -15); c.curve_to(5, -9, 4.6, -4, 1.6, 1); c.line_to(-1.6, 1); c.curve_to(-4.6, -4, -5, -9, 0, -15); c.fill()
        for q in (-1, 1): c.move_to(q * 2, 1); c.curve_to(q * 3, -6, q * 9, -10, q * 12, -5); c.curve_to(q * 13.4, -1.6, q * 10, .6, q * 8.4, -1.6); c.curve_to(q * 7.6, -5, q * 4.6, -3, q * 4.2, 1); c.close_path(); c.fill()
        c.rectangle(-6, 2.2, 12, 1.9); c.fill(); c.move_to(-1.8, 5); c.line_to(1.8, 5); c.curve_to(3.6, 8, 2, 11, 0, 13); c.curve_to(-2, 11, -3.6, 8, -1.8, 5); c.fill(); c.restore()
    def f(c):
        for i in range(-1, 9):
            for j in range(-1, 9):
                if (i + j) % 2 == 0: c.save(); c.translate(i * p + 32, j * p + 32); giglio(c, 1.05); c.restore()
        c.set_line_width(1.1)
        for k in range(-9, 18): c.move_to(k * p * 2 - n, -n + n); c.line_to(k * p * 2, n); c.stroke(); c.move_to(k * p * 2, 0); c.line_to(k * p * 2 - n, n); c.stroke()
    pat = forma(n, n, 1, f)
    H = g * 4 + tr * .5 + blur(pat, .8) * .6; col = mescola(mat(n, n, '#0a1322'), mat(n, n, '#122138'), np.clip(g * 1.1 - .05, 0, 1)); col = mescola(col, mat(n, n, '#1c2f4e'), pat * .5)
    salva('johan-fondo', illumina(H, col, .1, .5, forza=.8, amb=.95), None, 1, 72)


def scudo(c, x, y, w, h):
    c.move_to(x, y); c.curve_to(x + w * .3, y + 3, x + w * .42, y + 2, x + w / 2, y - 1.5); c.curve_to(x + w * .58, y + 2, x + w * .7, y + 3, x + w, y); c.line_to(x + w, y + h * .5); c.curve_to(x + w, y + h * .78, x + w * .74, y + h * .92, x + w / 2, y + h); c.curve_to(x + w * .26, y + h * .92, x, y + h * .78, x, y + h * .5); c.close_path()
def johan_caratt():
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 4.2, 4.9); X = np.abs(np.arange(ww) / ww - .5)[None, :] * 2; Y = np.linspace(0, 1, hh)[:, None]; H = smusso(m, 2. * K, 2.2 * K) - campo * 1.6 * K - (np.clip(d - 5, 0, 1) * X * X * 6) * 1.; fil = np.clip(smooth(d, 6.6, 7) - smooth(d, 7.5, 7.9), 0, 1); H += fil * .5 * K
        g = rumore(hh, ww, 120, 5, 4); sm = mescola(mat(hh, ww, '#081226'), mat(hh, ww, '#1b3866'), np.clip(1.0 - Y * 1.15 + (g - .5) * .3, 0, 1) * np.ones((1, ww), F)); col = mescola(oro(hh, ww, 4), sm, campo); col = mescola(col, mat(hh, ww, ORO[1]), fil)
        gem = np.clip(campo - fil, 0, 1); return H, col, .95 * (1 - gem), .85 + gem * .35, None
    placca('johan-caratt', 110, 104, lambda c: (scudo(c, 6, 4.5, 98, 96), c.fill()), lambda H, m: (oro(*H.shape), .95, .9), extra=inc)


def intaccato(c, x, y, w, h, r):
    """angoli rientranti, come un cartiglio"""
    c.new_sub_path(); c.arc_negative(x, y, r, math.pi / 2, 0); c.line_to(x + w - r, y); c.arc_negative(x + w, y, r, math.pi, math.pi / 2); c.line_to(x + w, y + h - r); c.arc_negative(x + w, y + h, r, 1.5 * math.pi, math.pi); c.line_to(x + r, y + h); c.arc_negative(x, y + h, r, 0, -math.pi / 2); c.close_path()
def tasto_oro(nome, dentro, met_in, ombra=(0, 5, 4, .6)):
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 1.3, 2.); P = 16 * K; i = (np.arange(ww) - 14 * K) % P; g = .32 + .36 * rumore(P, P, 30, 15, 4, True)[np.ix_(i, i)]; H = H - campo * .7 * K; col = mescola(mat(hh, ww, ORO[1]), mescola(mat(hh, ww, dentro[0]), mat(hh, ww, dentro[1]), g), campo); return H, col, .95 - campo * (.95 - met_in), .8, None
    placca(nome, 44, 44, lambda c: (intaccato(c, 1, 1, 42, 41.4, 4.4), c.fill()), lambda H, m: (oro(*H.shape), .95, .9), .9, 1.2, extra=inc, ombra=ombra)
def johan_tasto(): tasto_oro('johan-tasto', ('#0e1930', '#172742'), .1)
def johan_acceso(): tasto_oro('johan-acceso', ('#b48a44', '#d9b878'), .5)


def johan_listello():
    def dis(c, P): c.rectangle(0, 2.4, P, 4.6); c.fill()
    def ma(H, m):
        h, w = m.shape; P = MZ; H = smusso(m, 1.2 * K, 1.4 * K)
        def orn(c):
            for j in range(3):
                x = P * (j + .5); rosetta(c, x, 4.7, 4.2, 4, 0)
                for q in (-1, 1): c.move_to(x + q * 4.6, 4.7); c.curve_to(x + q * 8, 2.6, x + q * 13, 2.9, x + q * 17, 4.7); c.curve_to(x + q * 13, 6.5, x + q * 8, 6.8, x + q * 4.6, 4.7); c.fill()
        o = forma(w, h, K, orn); H = H * .55; H = H * (1 - o) + o * (smusso(o, 1.4 * K, 1.6 * K) + .8 * K); sm = np.clip(m * smooth(dist(m) / K, .9, 1.3) - o, 0, 1); M = np.clip(m + o, 0, 1); m[:] = M; i = np.arange(w) % (P * K); g = rumore(P * K, P * K, 50, 7, 4, True)[np.ix_(np.arange(h), i)]
        col = mescola(mescola(mat(h, w, ORO[0]), mat(h, w, ORO[1]), .3 + .6 * g), mat(h, w, '#16305f'), sm); return H, col, .95 * (1 - sm), .85, None
    listello('johan-listello', ma, dis)


def johan_tubo():
    def ma(H, m): h, w = m.shape; return H, mescola(mat(h, w, ORO[0]), mat(h, w, ORO[1]), np.full((h, w), .55, F)), .95, .9, None
    tubo('johan-tubo', ma)
def johan_gettone():
    def z(c): c.move_to(15, 2.5); c.line_to(27.5, 16); c.line_to(15, 29.5); c.line_to(2.5, 16); c.close_path(); c.fill()
    def base(m, d, pieno):
        h, w = m.shape; gem = smooth(d / K, 2.4, 2.9); H = smusso(m, 1.2 * K, 1.4 * K); y, x = np.mgrid[0:h, 0:w].astype(F); x = x / K - 15; y = y / K - 16; far = np.abs(x) / 12.5 + np.abs(y) / 13.5
        if pieno: H = H * (1 - gem) + gem * (np.minimum(1 - far, .42) * 12 * K * .7); col = mescola(oro(h, w, 3), mescola(mat(h, w, '#c98a1e'), mat(h, w, '#ffe49a'), np.clip(.7 - y / 22, 0, 1)), gem); em = (gem * np.clip(1 - far * 1.2, 0, 1) ** 2)[..., None] * lin('#ffd676') * .55
        else: H = H * (1 - gem) - gem * 1.4 * K; col = mescola(oro(h, w, 3) * .6, mat(h, w, '#0a1428'), gem); em = None
        return H, col, .95 * (1 - gem * (.9 if pieno else 1)), .9 + gem * .4 * pieno, m, em
    gettone('johan-gettone', z, lambda m, d: base(m, d, 1), lambda m, d: base(m, d, 0))
def johan_ritratto():
    def ma(H, m): h, w = m.shape; H = smusso(m, 1.3 * K, 1.6 * K); return H, oro(h, w, 5), .95, .9, None
    ritratto('johan-ritratto', lambda c: scudo(c, 1.2, 2.6, 57.6, 69), lambda c: scudo(c, 4.4, 6, 51.2, 61.6), ma)


# ================================================================ SHAMAT · legno intagliato e cera
LEGNO = ('#241307', '#553419', '#8a5c2e')
def vena(h, w, seme, per=False, vert=False, sc=1.):
    a, b = (w, h) if vert else (h, w); g = rumore(a, b, 40 * sc, seme, 5, per, .22, 3.2) * .65 + rumore(a, b, 9 * sc, seme + 1, 2, per, .12, 3.) * .35; return g.T if vert else g
def legno(g, chiaro=0.): h, w = g.shape; return mescola(mescola(mat(h, w, LEGNO[0]), mat(h, w, LEGNO[1]), np.clip(g * 1.15 + chiaro, 0, 1)), mat(h, w, LEGNO[2]), np.clip((g - .62) * 1.6 + chiaro * .7, 0, 1))
def spiga(c, L=26, n=6, s=1.):
    """una spiga distesa lungo x, dall'origine"""
    c.set_line_width(1.1 * s); c.move_to(0, 0); c.line_to(L, 0); c.stroke()
    for i in range(n):
        x = L * .22 + i * L * .72 / n
        for q in (-1, 1): c.save(); c.translate(x, 0); c.rotate(q * .5); c.scale(1, 1); c.move_to(0, 0); c.curve_to(2.2 * s, -2.1 * s, 5.4 * s, -1.6 * s, 7 * s, 0); c.curve_to(5.4 * s, 1.6 * s, 2.2 * s, 2.1 * s, 0, 0); c.fill(); c.restore()
    c.move_to(L * .9, 0); c.curve_to(L * .95, -1.6 * s, L + 4 * s, -1.2 * s, L + 6 * s, 0); c.curve_to(L + 4 * s, 1.2 * s, L * .95, 1.6 * s, L * .9, 0); c.fill()


def shamat_cornice():
    n, H = cornice_vuota(); P = MZ * K; tg = rumore(P, P, 8 * K, 3, 4, True, .3, 3.) * .7 + rumore(P, P, 2 * K, 4, 2, True, .15, 2.5) * .3; i = (np.arange(n) - CH * K) % P; gx = tg[np.ix_(i, i)]; gy = gx.T
    y, x = np.mgrid[0:n, 0:n].astype(F); ex, ey = np.minimum(x, n - x), np.minimum(y, n - y); oriz = ey < ex; g = np.where(oriz, gx, gy); asta = anello(n, 1, 8.6, tondo=7); lab = anello(n, 9.4, 10.8, tondo=5)
    u = np.where(oriz, x, y) / K; v = np.where(oriz, ey, ex) / K; tr = np.sin(2 * math.pi * ((u - CH) / 7 + v / 7.6)); corda = np.clip(anello(n, 3.2, 6.4, tondo=6), 0, 1)
    H = smusso(asta, 2.4 * K, 2.4 * K) * (1 - corda * .35) + corda * (np.abs(tr) ** .6) * 1.1 * K + (g - .5) * 3 * asta + smusso(lab, .7 * K, .8 * K)
    def ang(c):
        c.save(); c.translate(7.6, 7.6); c.rotate(.06); spiga(c, 21, 5, .92); c.restore(); c.save(); c.translate(7.6, 7.6); c.rotate(math.pi / 2 - .06); spiga(c, 21, 5, .92); c.restore()
    pd = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.move_to(1, 9), c.curve_to(1, 3, 3, 1, 9, 1), c.line_to(35, 1), c.curve_to(34, 8, 27, 11.5, 18, 12.5), c.curve_to(14, 13, 13, 14, 12.5, 18), c.curve_to(11.5, 27, 8, 34, 1, 35), c.close_path(), c.fill()))); sp = forma(n, n, K, lambda c: quattro(c, LATO, LATO, ang)); bo = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.arc(7.4, 7.4, 4.4, 0, 7), c.fill())))
    H = H * (1 - pd) + pd * (smusso(pd, 1.6 * K, 1.8 * K) + 1.0 * K + (g - .5) * 3); H -= (blur(sp, 4) * (1 - sp)) * 2.6 * K * .6 * pd; H += smusso(sp, 1.3 * K, 1.7 * K); H = H * (1 - bo) + bo * (smusso(bo, 3 * K, 2.6 * K) + 1.6 * K); H -= blur(bo, 4) * (1 - bo) * 5
    m = np.clip(asta + lab + pd, 0, 1); usura = np.clip((H - blur(H, 6)) / 7, 0, 1); col = legno(g) * (1 + .9 * usura[..., None]); col = mescola(col, mat(n, n, '#a87334'), np.clip(sp * .55 + bo * .4, 0, 1)); cav = np.clip((blur(H, 8) - H) / 7, 0, 1); col = col * (1 - .6 * cav[..., None])
    salva('shamat-cornice', illumina(H, col, .06, .55, freddo=.4), m, 2, 90, (2, 8, 10, .85))


def shamat_fondo():
    n = 512; g = rumore(n, n, 150, 2, 5, True, .3, 2.6); f = rumore(n, n, 14, 3, 3, True, .1, 3.2); ass = np.zeros((n, n), F)
    for y in (128, 256, 384, 0): ass += np.exp(-((np.arange(n) - y + n / 2) % n - n / 2) ** 2 / 5)[:, None]
    H = g * 5 + f * 2.4 - ass * 6; col = mescola(mat(n, n, '#130c07'), mat(n, n, '#2b1b0e'), np.clip(g * .8 + f * .3, 0, 1)); col *= (1 - .6 * np.clip(ass, 0, 1))[..., None]
    salva('shamat-fondo', illumina(H, col, .02, .3, forza=.8, amb=.85, freddo=.3), None, 1, 72)


def shamat_caratt():
    cx, cy, R = 55, 51.5, 48.5
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; y, x = np.mgrid[0:hh, 0:ww].astype(F); x = x / K - cx; y = y / K - cy; r = np.hypot(x, y); g = vena(hh, ww, 6); an = np.arctan2(y, x)
        campo = 1 - smooth(r, 36, 37); H = smusso(m, 2.4 * K, 2.6 * K) - campo * 1.9 * K + (g - .5) * 3
        def cor(c):
            for q in (-1, 1):
                for i in range(8): a = math.pi / 2 + q * (.28 + i * .33); c.save(); c.translate(cx + math.cos(a) * 42.6, cy + math.sin(a) * 42.6); c.rotate(a + q * math.pi / 2); [(c.save(), c.rotate(z * .5), c.move_to(-2, 0), c.curve_to(1.5, -2.6, 6.5, -2, 9, 0), c.curve_to(6.5, 2, 1.5, 2.6, -2, 0), c.fill(), c.restore()) for z in (-1, 1)]; c.restore()
        co = forma(ww, hh, K, cor); H -= blur(co, 4) * (1 - co) * 4 * (1 - campo); H += smusso(co, 1.4 * K, 1.6 * K); us = np.clip((H - blur(H, 6)) / 7, 0, 1); col = legno(g) * (1 + .8 * us[..., None]); col = mescola(col, mat(hh, ww, '#a87334'), co * .5); dentro = mescola(mat(hh, ww, '#140b05'), mat(hh, ww, '#38200f'), np.clip(g * .7 + .3 * (1 - r / 40), 0, 1)); col = mescola(col, dentro, campo); cav = np.clip((blur(H, 8) - H) / 8, 0, 1); return H, col * (1 - .55 * cav[..., None]), .05, .55, None
    placca('shamat-caratt', 110, 104, lambda c: (c.arc(cx, cy, R, 0, 7), c.fill()), lambda H, m: (legno(vena(*H.shape, 6)), .05, .5), extra=inc)


def tasto_legno(nome, col0, col1, luc=.5, em=None):
    def inc(H, m, c, met, lu):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 2., 2.9); P = 16 * K; i = (np.arange(ww) - 14 * K) % P; g = (rumore(P, P, 60, 5, 4, True, .3, 3.) * .7 + rumore(P, P, 14, 6, 2, True, .2, 3.) * .3)[np.ix_(i, i)]; H = H - campo * .9 * K + (g - .5) * 1.6
        col = mescola(legno(g, .12), mescola(mat(hh, ww, col0), mat(hh, ww, col1), g), campo); return H, col, .04, luc, (campo[..., None] * lin(em) * .25 * g[..., None]) if em else None
    placca(nome, 44, 44, lambda c: (rr(c, 1, 1, 42, 41.4, 11), c.fill()), lambda H, m: (legno(vena(*H.shape, 6)), .05, .5), 1.5, 1.7, extra=inc, ombra=(0, 5, 4, .6))
def shamat_tasto(): tasto_legno('shamat-tasto', '#1b1109', '#2f1d10')
def shamat_acceso(): tasto_legno('shamat-acceso', '#a8671f', '#d99a45', .7, '#ff9a2a')
def shamat_listello():
    def dis(c, P): c.rectangle(0, 1.2, P, 7); c.fill()
    def ma(H, m):
        h, w = m.shape; i = np.arange(w) % (MZ * K); g = (rumore(MZ * K, MZ * K, 50, 3, 4, True, .3, 3.))[np.ix_(np.arange(h), i)]; x = np.arange(w)[None, :] / K; y = np.arange(h)[:, None] / K; co = np.clip(smooth(y, 2.4, 2.9) - smooth(y, 6.5, 7), 0, 1); tr = np.abs(np.sin(math.pi * (x / 7 + y / 7.6))) ** .6
        H = smusso(m, 1.4 * K, 1.8 * K) + (g - .5) * 2 + co * (tr * 1.2 - .5) * K; us = np.clip((H - blur(H, 6)) / 7, 0, 1); cav = np.clip((blur(H, 6) - H) / 6, 0, 1); return H, legno(g) * (1 + .9 * us[..., None]) * (1 - .6 * cav[..., None]), .05, .55, None
    listello('shamat-listello', ma, dis)
def shamat_tubo():
    def ma(H, m): h, w = m.shape; i = (np.arange(w) - 14 * K) % (16 * K); g = rumore(16 * K, 16 * K, 40, 5, 4, True, .3, 3.)[np.ix_(np.arange(h) % (16 * K), i)]; return H + (g - .5) * 2 * m, legno(g, .1), .05, .6, None
    tubo('shamat-tubo', ma)
def shamat_gettone():
    # un chicco: dorato quando c'è, l'incavo nella terra quando è seminato
    def z(c): c.save(); c.translate(15, 16); c.rotate(.5); c.move_to(0, -14); c.curve_to(11, -8, 11, 8, 0, 14); c.curve_to(-11, 8, -11, -8, 0, -14); c.close_path(); c.fill(); c.restore()
    def sol(h, w): return forma(w, h, K, lambda c: (c.translate(15, 16), c.rotate(.5), c.set_line_width(1.5), c.move_to(0, -10.5), c.curve_to(1.6, -3, 1.6, 3, 0, 10.5), c.stroke()))
    def pi(m, d): h, w = m.shape; H = smusso(m, 7 * K, 6 * K); s = sol(h, w); H -= blur(s, 4) * 9; g = rumore(h, w, 30, 3, 4); c = mescola(mat(h, w, '#c07a1f'), mat(h, w, '#f3c566'), np.clip(g * .6 + .3, 0, 1)); c *= (1 - .55 * blur(s, 3))[..., None]; return H, c, .15, .9, m, m[..., None] * lin('#ffb347') * .10
    def vu(m, d): h, w = m.shape; H = -smusso(m, 2.5 * K, 3 * K); c = mescola(mat(h, w, '#120904'), mat(h, w, '#6b4322'), 1 - smooth(d, 0, 1.4 * K)); return H, c, .05, .4, m, None
    gettone('shamat-gettone', z, pi, vu)
def shamat_ritratto():
    def arco(c, x, y, w, h): c.new_sub_path(); c.arc(x + w / 2, y + w / 2, w / 2, math.pi, 0); c.line_to(x + w, y + h - 4); c.arc(x + w - 4, y + h - 4, 4, 0, math.pi / 2); c.arc(x + 4, y + h - 4, 4, math.pi / 2, math.pi); c.close_path()
    def ma(H, m): h, w = m.shape; g = vena(h, w, 6, vert=True); H = smusso(m, 1.7 * K, 2 * K) + (g - .5) * 2; us = np.clip((H - blur(H, 6)) / 6, 0, 1); return H, legno(g, .1) * (1 + .8 * us[..., None]), .05, .6, None
    ritratto('shamat-ritratto', lambda c: arco(c, .6, .6, 58.8, 72.4), lambda c: arco(c, 4.8, 4.8, 50.4, 64), ma)


# ================================================================ COCO · inchiostro di luce su carta di notte
LUCE = '#86d4c6'
def mano(seme, n, amp):
    """un tratto a mano libera: scostamenti morbidi che si chiudono su sé stessi"""
    r = np.random.default_rng(seme); a = np.zeros(n); t = np.arange(n) / n * 2 * math.pi
    for k in range(1, 9): a += r.normal(0, 1) * np.cos(k * t + r.uniform(0, 6.3)) / k
    return a / (np.abs(a).max() + 1e-6) * amp
def inchiostro(nome, w, h, tratti, carta, meta=2, q=90, ombra=(1, 5, 7, .6), forza=.75, alone=.55):
    """tratti(c) disegna le linee; carta: (forma, colore scuro, colore chiaro) o None"""
    W, Hh = int(w * K), int(h * K); t = forma(W, Hh, K, tratti); gr = rumore(Hh, W, 10, 7, 3); tt = np.clip(t * (.72 + .5 * gr), 0, 1); al = blur(t, 9) * 1.4 + blur(t, 26) * 1.1
    if carta: m = forma(W, Hh, K, carta[0]); g = rumore(Hh, W, 70, 4, 5); c = mescola(mat(Hh, W, carta[1]), mat(Hh, W, carta[2]), g); H = (g - .5) * 5 + rumore(Hh, W, 7, 9, 2) * 1.6 + smusso(m, 1. * K, .8 * K)
    else: m = np.zeros((Hh, W), F); c = np.zeros((Hh, W, 3), F); H = np.zeros((Hh, W), F)
    em = lin(LUCE) * (tt[..., None] * forza + (al * alone * .32)[..., None]); base = illumina(H, c, 0, .3, amb=.9) * m[..., None]; A = np.clip(np.maximum(m, np.maximum(tt, np.clip(al * alone * .55, 0, .6) * (1 - m))), 0, 1)
    im = base + em; salva(nome, im / np.maximum(A, 1e-3)[..., None] if not carta else np.where(m[..., None] > .5, im, im / np.maximum(A, 1e-3)[..., None]), A, meta, q, ombra if carta else None)


def linea_mossa(c, x0, y0, x1, y1, seme, amp=.55, w=1.1):
    n = 40; o = mano(seme, n + 1, amp); L = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / L, (y1 - y0) / L; c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND)
    for i in range(n + 1): t = i / n; k = math.sin(math.pi * t) ** .5 * o[i]; (c.move_to if i == 0 else c.line_to)(x0 + ux * L * t - uy * k, y0 + uy * L * t + ux * k)
    c.stroke()
def astro(c, x, y, r):
    for i in range(4): a = i * math.pi / 2; c.move_to(x + math.cos(a) * r, y + math.sin(a) * r); c.curve_to(x + math.cos(a + .5) * r * .3, y + math.sin(a + .5) * r * .3, x + math.cos(a + 1.07) * r * .3, y + math.sin(a + 1.07) * r * .3, x + math.cos(a + math.pi / 2) * r, y + math.sin(a + math.pi / 2) * r); c.line_to(x, y); c.close_path()
    c.fill()
def falce(c, x, y, r, a=0.): c.save(); c.translate(x, y); c.rotate(a); c.arc(0, 0, r, .9, 2 * math.pi - .9); c.curve_to(-r * .35, -r * .55, -r * .35, r * .55, r * math.cos(.9), r * math.sin(.9)); c.close_path(); c.fill(); c.restore()


def coco_cornice():
    n = LATO * K; P = MZ
    def tr(c):
        ons = lambda u, f: .42 * math.sin(2 * math.pi * (u - CH) / P * 1 + f) + .22 * math.sin(2 * math.pi * (u - CH) / P * 3 + f * 2.3)
        for d, w, f in ((3.6, 1.25, .4), (6.9, .6, 2.1)):   # due tratti a mano che si ripetono sui lati senza giunte
            for lato in range(4):
                c.save()
                if lato: c.translate(LATO / 2, LATO / 2); c.rotate(lato * math.pi / 2); c.translate(-LATO / 2, -LATO / 2)
                c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND); a, b = 17, LATO - 17; N = 150
                for i in range(N + 1): u = a + (b - a) * i / N; (c.move_to if i == 0 else c.line_to)(u, d + ons(u, f))
                c.stroke(); c.restore()
        def ang(c, k):
            c.set_line_width(1.); c.arc(9.4, 9.4, 6.4, 0, 7); c.stroke(); c.set_line_width(.5); c.arc(9.4, 9.4, 8.2, .3, 5.8); c.stroke()
            if k % 2: astro(c, 9.4, 9.4, 4.8)
            else: falce(c, 9.9, 9.4, 3.9, .5)
            for a in (.1, math.pi / 2 - .1): c.arc(9.4 + math.cos(a) * 11.2, 9.4 + math.sin(a) * 11.2, .8, 0, 7); c.fill()
            c.arc(20.4, 20.4 - 12.6, .5, 0, 7); c.fill(); c.arc(7.6, 20.6, .5, 0, 7); c.fill()
        for k, (sx, sy) in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))): c.save(); c.translate(LATO if sx else 0, LATO if sy else 0); c.scale(-1 if sx else 1, -1 if sy else 1); ang(c, k); c.restore()
    inchiostro('coco-cornice', LATO, LATO, tr, None, forza=.62, alone=.5)


def coco_fondo():
    n = 512; g = rumore(n, n, 190, 2, 5, True); f = rumore(n, n, 6, 3, 2, True); fib = np.zeros((n, n), F); r = np.random.default_rng(3)
    for _ in range(260):
        x, y, a, L = r.random() * n, r.random() * n, r.uniform(0, 6.3), r.uniform(6, 22)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n): cv2.line(fib, (int((x + ox) * 8), int((y + oy) * 8)), (int((x + ox + math.cos(a) * L) * 8), int((y + oy + math.sin(a) * L) * 8)), float(r.uniform(.2, .8)), 1, cv2.LINE_AA, 3)
    st = np.zeros((n, n), F)
    for _ in range(70): x, y = r.integers(4, n - 4, 2); cv2.circle(st, (int(x) * 8, int(y) * 8), int(r.uniform(3, 9)), float(r.uniform(.25, 1)), -1, cv2.LINE_AA, 3)
    H = g * 6 + f * 1.6 + fib * .9; col = mescola(mat(n, n, '#090d19'), mat(n, n, '#171e38'), np.clip(g * 1.1 - .05, 0, 1)); col = mescola(col, mat(n, n, '#2f3a5e'), fib * .2)
    em = lin('#9fd8e6') * ((st * .30 + wblur(st, 3) * .5) * .8)[..., None]; salva('coco-fondo', illumina(H, col, 0, .3, em, forza=.8, amb=1.), None, 1, 74)


def sagoma_carta(w, h, seme, r=6, amp=1.):
    """un foglio strappato a mano: il bordo non è mai dritto"""
    def f(c):
        N = 220; o = mano(seme, N, amp) + mano(seme + 1, N, amp * .5); per = []
        for i in range(N):
            t = i / N * 4; k = int(t); u = t - k; x, y = ((1.6 + u * (w - 3.2), 1.6), (w - 1.6, 1.6 + u * (h - 3.4)), (w - 1.6 - u * (w - 3.2), h - 1.8), (1.6, h - 1.8 - u * (h - 3.4)))[k]; dx, dy = ((0, 1), (-1, 0), (0, -1), (1, 0))[k]; cr = max(0, 1 - min(u * (w if k % 2 == 0 else h), (1 - u) * (w if k % 2 == 0 else h)) / r); q = abs(o[i]) + cr * cr * r * .45; per.append((x + dx * q, y + dy * q))
        c.move_to(*per[0]); [c.line_to(*p) for p in per[1:]]; c.close_path(); c.fill()
    return f
def coco_caratt():
    cx, cy = 55, 51
    def tr(c):
        for r, w, s, a0, a1 in ((45.5, 1.3, 3, .1, 6.2), (42.2, .55, 8, .9, 6.9), (46.8, .45, 5, 2.6, 5.2)):
            N = 160; o = mano(s, N + 1, .55); c.set_line_width(w); c.set_line_cap(cairo.LINE_CAP_ROUND)
            for i in range(N + 1): a = a0 + (a1 - a0) * i / N; (c.move_to if i == 0 else c.line_to)(cx + math.cos(a) * (r + o[i]), cy + math.sin(a) * (r + o[i]))
            c.stroke()
        for i in range(24):
            a = i * math.pi / 12 + .06; L = 3 if i % 6 == 0 else 1.5; c.set_line_width(.6); c.move_to(cx + math.cos(a) * 42, cy + math.sin(a) * 42); c.line_to(cx + math.cos(a) * (42 - L), cy + math.sin(a) * (42 - L)); c.stroke()
        falce(c, cx, cy + 44, 4.2, math.pi / 2); astro(c, cx, cy - 44, 4.4); [(c.arc(cx + q * 44.2, cy, 1.3, 0, 7), c.fill()) for q in (-1, 1)]
    inchiostro('coco-caratt', 110, 104, tr, (lambda c: (c.arc(cx, cy, 44, 0, 7), c.fill()), '#0a0f20', '#1a2342'), forza=.62, alone=.5)
def tasto_carta(nome, a, b, forza, bordo=True):
    def tr(c):
        if not bordo: return
        P = 16; ons = lambda u, f: .30 * math.sin(2 * math.pi * (u - 14) / P + f)
        for lato in range(4):
            c.save(); c.translate(22, 22); c.rotate(lato * math.pi / 2); c.translate(-22, -22); c.set_line_width(.75); c.set_line_cap(cairo.LINE_CAP_ROUND)
            for i in range(81): u = 7.5 + 29 * i / 80; (c.move_to if i == 0 else c.line_to)(u, 2.7 + ons(u, lato))
            c.curve_to(39.5, 2.7, 41.3, 4.5, 41.3, 7.5); c.stroke(); c.restore()
    inchiostro(nome, 44, 44, tr, (lambda c: (rr(c, 1.4, 1.4, 41.2, 41, 7), c.fill()), a, b), forza=forza, alone=.35, ombra=(0, 5, 5, .6))
def coco_tasto(): tasto_carta('coco-tasto', '#121829', '#1c2540', .40)
def coco_acceso(): tasto_carta('coco-acceso', '#5fbfad', '#a5efdf', .1, False)
def coco_listello():
    P = MZ; W, Hh = P * 3, 12
    def tr(c):
        for d, w, f in ((4.2, 1.2, .5), (7.2, .5, 2.2)):
            c.set_line_width(w)
            for i in range(601): u = W * i / 600; (c.move_to if i == 0 else c.line_to)(u, d + .42 * math.sin(2 * math.pi * u / P + f) + .2 * math.sin(2 * math.pi * u / P * 3 + f))
            c.stroke()
        for j in range(3): x = P * (j + .5); c.set_operator(cairo.OPERATOR_CLEAR); c.arc(x, 5.4, 5.2, 0, 7); c.fill(); c.set_operator(cairo.OPERATOR_OVER); astro(c, x, 5.4, 3.8)
    inchiostro('coco-listello', W, Hh, tr, None, forza=.6, alone=.45); f = os.path.join(OUT, 'coco-listello.webp'); a = cv2.imread(f, -1); w = a.shape[1] // 3; cv2.imwrite(f, a[:, w:2 * w], [cv2.IMWRITE_WEBP_QUALITY, 90])
def coco_tubo():
    def tr(c):
        for s, w, d in ((3, 1.15, 0), (6, .5, 1.6)): c.set_line_width(w); rr(c, 2 + d, 2 + d, 40 - 2 * d, 15.6 - 2 * d, 7.6 - d); c.stroke()
    inchiostro('coco-tubo', 44, 20, tr, None, forza=.6, alone=.4)
def coco_gettone():
    W, Hh = 30, 32
    def dis(pieno):
        def tr(c):
            N = 90; o = mano(5, N + 1, .6); c.set_line_width(1.1)
            for i in range(N + 1): a = i / N * 2 * math.pi; (c.move_to if i == 0 else c.line_to)(15 + math.cos(a) * (10.6 + o[i]), 15.6 + math.sin(a) * (10.6 + o[i]))
            c.stroke()
            if pieno: falce(c, 15.6, 15.6, 7.4, .5); astro(c, 18.6, 14, 2.6)
            else: c.set_line_width(.5); c.arc(15, 15.6, 7.6, 1, 4.4); c.stroke()
        return tr
    ims = []
    for p in (1, 0): inchiostro('_t', W, Hh, dis(p), (lambda c: (c.arc(15, 15.6, 10.6, 0, 7), c.fill()), *(('#173a52', '#2a6f78') if p else ('#070a16', '#10172f'))), forza=.75 if p else .30, alone=.6 if p else .1); ims.append(cv2.imread(os.path.join(OUT, '_t.webp'), -1))
    os.remove(os.path.join(OUT, '_t.webp')); f = os.path.join(OUT, 'coco-gettone.webp'); cv2.imwrite(f, np.hstack(ims), [cv2.IMWRITE_WEBP_QUALITY, 90])
def coco_ritratto():
    def tr(c):
        for d, s, w in ((2.2, 3, 1.2), (4.6, 7, .5)):
            for i, (a, b) in enumerate((((d, d), (60 - d, d)), ((60 - d, d), (60 - d, 74 - d)), ((60 - d, 74 - d), (d, 74 - d)), ((d, 74 - d), (d, d)))): linea_mossa(c, *a, *b, s + i, .6, w)
        astro(c, 54, 7, 5); falce(c, 7.5, 66, 4.4, .6)
    inchiostro('coco-ritratto', 60, 74, tr, None, forza=.62, alone=.4)


# ================================================================ IL DIARIO · carta vera e inchiostro bruno
CARTA = ('#bd9f6c', '#e2cd9e'); BRUNO = '#4a2b12'
def carta_fondo():
    n = 512; g = rumore(n, n, 210, 2, 5, True); f = rumore(n, n, 5, 3, 2, True); mac = smooth(rumore(n, n, 130, 9, 4, True), .66, .9); fib = np.zeros((n, n), F); r = np.random.default_rng(8)
    for _ in range(420):
        x, y, a, L = r.random() * n, r.random() * n, r.uniform(0, 6.3), r.uniform(4, 16)
        for ox in (-n, 0, n):
            for oy in (-n, 0, n): cv2.line(fib, (int((x + ox) * 8), int((y + oy) * 8)), (int((x + ox + math.cos(a) * L) * 8), int((y + oy + math.sin(a) * L) * 8)), float(r.uniform(.2, .9)), 1, cv2.LINE_AA, 3)
    c = mescola(mat(n, n, CARTA[0]), mat(n, n, CARTA[1]), np.clip(g * .75 + .28, 0, 1)); c = mescola(c, mat(n, n, '#a07c49'), mac * .28 + fib * .10); H = g * 3 + f * 1.3 + fib * .8
    gx = cv2.Sobel(H, cv2.CV_32F, 1, 0, ksize=3) / 8; gy = cv2.Sobel(H, cv2.CV_32F, 0, 1, ksize=3) / 8; c = c * (1 + np.clip(-gx * .5 - gy * .6, -.12, .12))[..., None]
    im = np.round(np.clip(c, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8)[..., ::-1]; f = os.path.join(OUT, 'carta-fondo.webp'); cv2.imwrite(f, im, [cv2.IMWRITE_WEBP_QUALITY, 72]); print('carta-fondo', os.path.getsize(f) // 1024, 'KB')
def penna(nome, w, h, tratti, dentro=None, q=90, forte=.92):
    """linee d'inchiostro bruno sulla carta; dentro: (forma, colore, quanto copre)"""
    W, Hh = w * K, h * K; t = forma(W, Hh, K, tratti); t = np.clip(t * (.55 + .8 * rumore(Hh, W, 14, 7, 3)), 0, 1) * forte; A = t; c = mat(Hh, W, BRUNO)
    if dentro: m = forma(W, Hh, K, dentro[0]) * dentro[2]; A = t + m * (1 - t); c = (c * t[..., None] + mat(Hh, W, dentro[1]) * (m * (1 - t))[..., None]) / np.maximum(A, 1e-4)[..., None]
    p = cv2.resize((c ** (1 / 2.2) * A[..., None]).astype(F), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); a = cv2.resize(A.astype(F), None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); im = np.dstack([p[..., ::-1] / np.maximum(a, 1e-4)[..., None], a]); f = os.path.join(OUT, nome + '.webp'); cv2.imwrite(f, np.round(np.clip(im, 0, 1) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, q]); print(nome, os.path.getsize(f) // 1024, 'KB')
def carta_cornice():
    def tr(c):
        for d, w in ((4, 1.1), (6.6, .5)):
            for l in range(4): c.save(); c.translate(LATO / 2, LATO / 2); c.rotate(l * math.pi / 2); c.translate(-LATO / 2, -LATO / 2); c.set_line_width(w); c.move_to(24, d); c.line_to(LATO - 24, d); c.stroke(); c.restore()
        def ang(c):
            for sw in (0, 1):
                c.save()
                if sw: c.transform(cairo.Matrix(0, 1, 1, 0, 0, 0))
                c.set_line_width(1.1); c.move_to(24, 4); c.curve_to(18, 4, 15, 6, 13.6, 9.4); c.curve_to(12.6, 12, 14.6, 14, 16.6, 13); c.curve_to(18.4, 12, 17.6, 9.4, 15.6, 10); c.stroke(); c.set_line_width(.5); c.move_to(24, 6.6); c.curve_to(21, 6.6, 19.4, 7.4, 18.6, 8.6); c.stroke()
                c.move_to(22, 9.4); c.curve_to(25, 8.2, 28.5, 9, 30.5, 11.4); c.curve_to(27, 12.4, 24, 11.8, 22, 9.4); c.fill(); c.restore()
            c.arc(6.4, 6.4, 1.9, 0, 7); c.fill(); c.set_line_width(.6); c.arc(6.4, 6.4, 3.6, 0, 7); c.stroke()
        quattro(c, LATO, LATO, ang)
    penna('carta-cornice', LATO, LATO, tr)
def carta_tasto():
    penna('carta-tasto', 44, 44, lambda c: (c.set_line_width(.9), intaccato(c, 2, 2, 40, 40, 3.6), c.stroke(), c.set_line_width(.4), intaccato(c, 3.8, 3.8, 36.4, 36.4, 3.6), c.stroke()), (lambda c: (intaccato(c, 2, 2, 40, 40, 3.6), c.fill()), '#f3e4bf', .42))
def carta_acceso():
    penna('carta-acceso', 44, 44, lambda c: (c.set_line_width(.9), intaccato(c, 2, 2, 40, 40, 3.6), c.stroke()), (lambda c: (intaccato(c, 2, 2, 40, 40, 3.6), c.fill()), BRUNO, .92))


# ================================================================ DOREA · pietra del lago, argento delle miniere, lanterne
PIETRA = ('#1b1a20', '#474550', '#76737c')
def pietra(h, w, seme=1, per=None):
    g = rumore(h, w, 60, seme, 6) if per is None else per; f = rumore(h, w, 6, seme + 3, 2); return mescola(mescola(mat(h, w, PIETRA[0]), mat(h, w, PIETRA[1]), np.clip(g * 1.1, 0, 1)), mat(h, w, PIETRA[2]), np.clip((g - .6) * 1.4, 0, 1) * .8 + f * .10)


def dorea_cornice():
    n, H = cornice_vuota(); g = periodico(9, 3, 5); f = periodico(1.4, 5, 2); cor = anello(n, 1, 8.4, tondo=2.5); gola = anello(n, 3.4, 4.8, tondo=2); filo = anello(n, 5.4, 6.6, tondo=2)
    H = smusso(cor, 2.2 * K, 2.4 * K, .5) - gola * 1.1 * K + (g - .5) * 5 * cor + (f - .5) * 2 * cor; H = H + smusso(filo, .6 * K, .9 * K)
    blo = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (smussato(c, .6, .6, 19.4, 19.4, 3), c.fill()))); H = H * (1 - blo) + blo * (smusso(blo, 1.6 * K, 2.2 * K, .3) + 1.4 * K + (g - .5) * 4 + (f - .5) * 1.6)
    # nel blocco d'angolo, un rosone a quattro lobi con la punta d'argento: come le finestre della cattedrale
    ro = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: rosetta(c, 10.3, 10.3, 7.6, 4, math.pi / 4))); H -= ro * 1.5 * K; an = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.set_line_width(1.1), [(c.new_sub_path(), c.arc(10.3 + math.cos(a) * 4.25, 10.3 + math.sin(a) * 4.25, 3.4, 0, 7), c.stroke()) for a in [math.pi / 4 + k * math.pi / 2 for k in range(4)]]))) * ro; ce = forma(n, n, K, lambda c: quattro(c, LATO, LATO, lambda c: (c.arc(10.3, 10.3, 1.9, 0, 7), c.fill())))
    H = H + smusso(an, .5 * K, .8 * K); H = H * (1 - ce) + ce * (smusso(ce, 1.8 * K, 1.6 * K) + 1.4 * K); m = np.clip(cor + blo, 0, 1); met = np.clip(filo * (1 - blo) + an + ce, 0, 1); col = mescola(pietra(n, n, 2, g), oro(n, n, 4), met); cav = np.clip((blur(H, 8) - H) / 8, 0, 1); us = np.clip((H - blur(H, 6)) / 8, 0, 1) * (1 - met); col = col * (1 - .6 * cav[..., None]) * (1 + .9 * us[..., None])
    salva('dorea-cornice', illumina(H, col, .95 * met, .35 + .55 * met), m, 2, 90, (2, 8, 10, .85))
def dorea_fondo():
    n = 512; g = rumore(n, n, 180, 2, 6, True); f = rumore(n, n, 5, 3, 2, True); ven = np.exp(-np.abs(rumore(n, n, 230, 11, 5, True) - .5) * 60)
    H = g * 5 + f * 1. - ven * 1.; col = mescola(mat(n, n, '#0e0d13'), mat(n, n, '#1e1c26'), np.clip(g * 1.1 - .05, 0, 1)); col = mescola(col, mat(n, n, '#34313f'), ven * .12); salva('dorea-fondo', illumina(H, col, .02, .3, forza=.8, amb=.95), None, 1, 72)
def dorea_tasto():
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 1.4, 2.1); P = 16 * K; i = (np.arange(ww) - 14 * K) % P; g = .42 + .16 * rumore(P, P, 30, 15, 4, True)[np.ix_(i, i)]; H = H - campo * .7 * K; col = mescola(oro(hh, ww, 3) * .8, mescola(mat(hh, ww, '#191820'), mat(hh, ww, '#2b2934'), g), campo); return H, col, .95 - campo * .9, .8 - campo * .3, None
    placca('dorea-tasto', 44, 44, lambda c: (intaccato(c, 1, 1, 42, 41.4, 3.4), c.fill()), lambda H, m: (oro(*H.shape), .95, .9), .9, 1.1, extra=inc, ombra=(0, 5, 4, .6))
def dorea_acceso():
    def inc(H, m, c, met, luc):
        hh, ww = H.shape; d = dist(m) / K; campo = smooth(d, 1.4, 2.1); P = 16 * K; i = (np.arange(ww) - 14 * K) % P; g = .42 + .16 * rumore(P, P, 30, 15, 4, True)[np.ix_(i, i)]; Y = np.linspace(1, 0, hh)[:, None]; H = H - campo * .5 * K; col = mescola(oro(hh, ww, 3), mescola(mat(hh, ww, '#a97c35'), mat(hh, ww, '#ecca86'), np.clip(g * .5 + Y * .5, 0, 1)), campo); return H, col, .95 - campo * .5, .85, None
    placca('dorea-acceso', 44, 44, lambda c: (intaccato(c, 1, 1, 42, 41.4, 3.4), c.fill()), lambda H, m: (oro(*H.shape), .95, .9), .9, 1.1, extra=inc, ombra=(0, 5, 4, .6))
def dorea_listello():
    def dis(c, P): c.rectangle(0, 1.4, P, 7.4); c.fill()
    def ma(H, m):
        h, w = m.shape; P = MZ; i = np.arange(w) % (P * K); g = rumore(P * K, P * K, 54, 3, 5, True)[np.ix_(np.arange(h), i)]
        # una fila di archetti a sesto acuto
        ar = forma(w, h, K, lambda c: [(c.move_to(x - 2.4, 8), c.line_to(x - 2.4, 5.4), c.curve_to(x - 2.4, 4, x - 1, 3, x, 2.4), c.curve_to(x + 1, 3, x + 2.4, 4, x + 2.4, 5.4), c.line_to(x + 2.4, 8), c.close_path(), c.fill()) for x in [P / 6 * (j + .5) for j in range(18)]]); fi = forma(w, h, K, lambda c: (c.rectangle(0, 8.5, P * 3, 1.1), c.fill())); m[:] = np.clip(m + fi, 0, 1)
        H = smusso(m, 1.1 * K, 1.4 * K) - ar * 1.7 * K + (g - .5) * 3; cav = np.clip((blur(H, 6) - H) / 6, 0, 1); col = mescola(pietra(h, w, 2, g), oro(h, w, 3), fi) * (1 - .7 * cav[..., None]); return H, col, fi * .95, .4 + .5 * fi, (ar * np.clip(1 - np.abs(np.arange(h)[:, None] / K - 6.2) / 4, 0, 1))[..., None] * lin('#ffb75a') * .16
    listello('dorea-listello', ma, dis, 14)


def arco_acuto(c, x, y, w, h):
    """una finestra a sesto acuto: x,y in alto a sinistra del vano, h fino al davanzale"""
    s = w * .92; c.move_to(x, y + h); c.line_to(x, y + s * .86); c.curve_to(x, y + s * .42, x + w * .28, y + s * .12, x + w / 2, y); c.curve_to(x + w * .72, y + s * .12, x + w, y + s * .42, x + w, y + s * .86); c.line_to(x + w, y + h); c.close_path()
def dorea_nicchia():
    """la nicchia di pietra per i ritratti: arco, colonnine, rosoni nei pennacchi, targa per il nome in basso"""
    w, h = 172, 276; W, Hh = w * K, h * K; g = rumore(Hh, W, 70, 4, 6); f = rumore(Hh, W, 7, 5, 2)
    tutto = forma(W, Hh, K, lambda c: (rr(c, 1.5, 1.5, w - 3, h - 4, 5), c.fill())); vano = forma(W, Hh, K, lambda c: (arco_acuto(c, 15, 12, w - 30, 196), c.fill())); targa = forma(W, Hh, K, lambda c: (rr(c, 9, 212, w - 18, 54, 3), c.fill()))
    m = np.clip(tutto - vano, 0, 1); D = dist((vano < .5).astype(F)) / K  # distanza dal bordo dell'arco: le modanature lo seguono
    H = smusso(tutto, 2.4 * K, 2.6 * K, .5) + (g - .5) * 6 + (f - .5) * 2.2
    H += np.interp(D, [0, .8, 2.6, 3.2, 4.4, 5, 7, 7.8, 9.4, 10.2], [-3, .8, 1.2, -1.6, -1.6, 1.5, 1.5, -1.2, -.6, 0]).astype(F) * K * tutto
    fil = np.clip(smooth(D, 3.3, 3.6) - smooth(D, 4.1, 4.4), 0, 1) * (1 - targa)
    ro = forma(W, Hh, K, lambda c: [(rosetta(c, x, 27, 9.4, 4, math.pi / 4), c.arc(x, 27, 3, 0, 7), c.fill()) for x in (20.6, w - 20.6)]) * (D > 8); H -= smooth(blur(ro, 1.5), .3, .8) * 2.2 * K; H = H * (1 - targa) + targa * (-1.6 * K + (g - .5) * 2); bt = forma(W, Hh, K, lambda c: (c.set_line_width(1), rr(c, 11.4, 214.4, w - 22.8, 49.2, 2), c.stroke())); H += smusso(bt, .5 * K, .8 * K)
    met = np.clip(fil + bt, 0, 1); col = mescola(pietra(Hh, W, 4, g), oro(Hh, W, 3), met); scu = mescola(mat(Hh, W, '#0c0b12'), mat(Hh, W, '#191722'), g); col = mescola(col, scu, targa * (1 - bt)); cav = np.clip((blur(H, 9) - H) / 9, 0, 1); us = np.clip((H - blur(H, 7)) / 9, 0, 1) * (1 - met); col = col * (1 - .65 * cav[..., None]) * (1 + .9 * us[..., None])
    im = illumina(H, col, met * .95, .35 + .55 * met); om = blur(np.roll(m, (14, 6), (0, 1)), 14) * vano * .75; A = m + om * (1 - m); im = im * (m / np.maximum(A, 1e-4))[..., None]; salva('dorea-nicchia', im, A, 3, 86, None)


def profilo_dorea(c, x, y, s=1.):
    """il profilo della città, dal vero: la guglia della cattedrale, le quattro Torri della Speranza coi ponteggi, i tetti; x,y il centro sulla riva"""
    c.save(); c.translate(x, y); c.scale(s, s)
    P = [(-62, 0), (-62, -7), (-56, -7), (-56, -10), (-52, -10), (-52, -22), (-53.4, -22), (-53.4, -26), (-51.6, -26), (-51.6, -24.4), (-49.8, -24.4), (-49.8, -26), (-48, -26), (-48, -24.4), (-46.2, -24.4), (-46.2, -26), (-44.6, -26), (-44.6, -22), (-46, -22), (-46, -11), (-41, -11), (-37, -15), (-33, -11), (-30, -11), (-30, -28), (-31.6, -28), (-31.6, -32.4), (-29.6, -32.4), (-29.6, -30.6), (-27.6, -30.6), (-27.6, -32.4), (-25.6, -32.4), (-25.6, -30.6), (-23.6, -30.6), (-23.6, -32.4), (-21.8, -32.4), (-21.8, -28), (-23.4, -28), (-23.4, -14), (-18, -14), (-18, -20), (-14.5, -25), (-11, -20), (-11, -22), (-8, -26), (-5.4, -22), (-4.4, -22), (-4.4, -36), (-2.8, -38), (0, -66), (2.8, -38), (4.4, -36), (4.4, -22), (9, -27), (13.6, -22), (13.6, -16), (18.4, -16), (18.4, -12), (22, -12), (22, -30), (20.4, -30), (20.4, -34.4), (22.4, -34.4), (22.4, -32.6), (24.4, -32.6), (24.4, -34.4), (26.4, -34.4), (26.4, -32.6), (28.4, -32.6), (28.4, -34.4), (30.2, -34.4), (30.2, -30), (28.6, -30), (28.6, -11), (33, -11), (37, -14.6), (41, -11), (45, -11), (45, -21), (43.6, -21), (43.6, -25), (45.4, -25), (45.4, -23.4), (47.2, -23.4), (47.2, -25), (49, -25), (49, -23.4), (50.8, -23.4), (50.8, -25), (52.4, -25), (52.4, -21), (51, -21), (51, -9), (57, -9), (57, -6), (63, -6), (63, 0)]
    c.move_to(*P[0]); [c.line_to(*p) for p in P[1:]]; c.close_path(); c.fill(); c.restore()
def scritta(c, t, font, corpo, cx, y, bold=True, passo=0.):
    c.select_font_face(font, cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD if bold else cairo.FONT_WEIGHT_NORMAL); c.set_font_size(corpo); L = [c.text_extents(q)[4] for q in t]; tot = sum(L) + passo * (len(t) - 1); x = cx - tot / 2
    for q, l in zip(t, L): c.move_to(x, y); c.show_text(q); x += l + passo
    return tot
def dorea_titolo():
    """il titolo: la città sull'acqua, e il nome scolpito nell'oro vecchio. Serve il carattere Cinzel Decorative installato (OFL)"""
    w, h = 340, 188; W, Hh = w * K, h * K; cx = w / 2
    citta = forma(W, Hh, K, lambda c: profilo_dorea(c, cx, 74, 1.02)); fin = forma(W, Hh, K, lambda c: [(c.move_to(cx + x - .9, 74 - y), c.line_to(cx + x - .9, 74 - y - 2.6), c.curve_to(cx + x - .9, 74 - y - 3.8, cx + x, 74 - y - 4.4, cx + x, 74 - y - 4.6), c.curve_to(cx + x, 74 - y - 4.4, cx + x + .9, 74 - y - 3.8, cx + x + .9, 74 - y - 2.6), c.line_to(cx + x + .9, 74 - y), c.close_path(), c.fill()) for x, y in ((-49.4, 12), (-26.8, 18), (-26.8, 9), (25.4, 20), (25.4, 10), (48.2, 12), (-2.2, 22), (2.2, 22), (0, 9), (-14.6, 11), (9.2, 13), (-37, 5), (37, 5))])
    luna = forma(W, Hh, K, lambda c: (c.save(), c.translate(cx + 37, 19), c.rotate(-.5), falce(c, 0, 0, 7, 0), c.restore())); acqua = forma(W, Hh, K, lambda c: [(c.set_line_width(.9 - k * .09), c.set_line_cap(cairo.LINE_CAP_ROUND), c.move_to(cx - a, 78 + k * 3.1), c.curve_to(cx - a * .5, 77 + k * 3.1, cx - a * .3, 79 + k * 3.1, cx + sh, 78 + k * 3.1), c.curve_to(cx + a * .4, 77 + k * 3.1, cx + a * .6, 79 + k * 3.1, cx + a, 78 + k * 3.1), c.stroke()) for k, (a, sh) in enumerate(((88, 0), (62, 5), (40, -4), (20, 2)))])
    nome = forma(W, Hh, K, lambda c: (scritta(c, 'DOREA', 'Cinzel Decorative', 74, cx, 163, True, 3))); sopra = forma(W, Hh, K, lambda c: scritta(c, 'I SEGRETI DI', 'Cinzel', 15.5, cx, 104, True, 4.2)); riga = forma(W, Hh, K, lambda c: [(c.set_line_width(.9), c.move_to(cx + q * 86, 98.6), c.line_to(cx + q * 148, 98.6), c.stroke(), c.move_to(cx + q * 80, 98.6), c.line_to(cx + q * 83, 95.8), c.line_to(cx + q * 86, 98.6), c.line_to(cx + q * 83, 101.4), c.close_path(), c.fill()) for q in (-1, 1)])
    H = smusso(citta, 1.5 * K, 2 * K, .3) - fin * 1. * K + smusso(luna, 2 * K, 2 * K) + smusso(acqua, .5 * K, .6 * K) + smusso(nome, 3.4 * K, 4.4 * K, .25) + smusso(sopra, 1 * K, 1.3 * K, .4) + smusso(riga, .6 * K, .8 * K); g = rumore(Hh, W, 60, 3, 4); H += (g - .5) * 1.6
    m = np.clip(citta + luna + acqua + nome + sopra + riga, 0, 1); y = np.linspace(0, 1, Hh)[:, None] * np.ones((1, W), F); col = mescola(oro(Hh, W, 3, 220, 0.), oro(Hh, W, 5, 26, .3), np.full((Hh, W), .3, F)) * (1.2 - .3 * y)[..., None]; col = mescola(col, mat(Hh, W, '#fff0c8'), luna * .5); em = (blur(fin, 2) * citta)[..., None] * lin('#ffc46a') * 1.6 + (blur(luna, 30) * .10)[..., None] * lin('#ffe9b8')
    col = mescola(col, mat(Hh, W, '#2a1c0c'), fin); im = illumina(H, col, .95 * (1 - fin), .95, em); al = np.clip(blur(luna, 40) * .5 + blur(nome, 26) * .10, 0, .35) * (1 - m); A = np.clip(m + al, 0, 1); salva('dorea-titolo', im * (m / np.maximum(A, 1e-4))[..., None] + (al / np.maximum(A, 1e-4))[..., None] * lin('#e8c27a') * .8, A, 2, 88, (2, 9, 11, .85))
def dorea_testata():
    """il titolo su una riga, per la pagina del master: la città a sinistra, il nome a destra"""
    w, h = 456, 74; W, Hh = w * K, h * K; ci = forma(W, Hh, K, lambda c: profilo_dorea(c, 52, 57, .74)); ac = forma(W, Hh, K, lambda c: [(c.set_line_width(1), c.set_line_cap(cairo.LINE_CAP_ROUND), c.move_to(52 - a, 61 + k * 3), c.line_to(52 + a, 61 + k * 3), c.stroke()) for k, a in enumerate((46, 28, 12))])
    fin = forma(W, Hh, K, lambda c: [(c.rectangle(52 + x * .74 - .7, 57 - y * .74 - 2.4, 1.4, 2.8), c.fill()) for x, y in ((-49.4, 12), (-26.8, 18), (-26.8, 9), (25.4, 20), (25.4, 10), (48.2, 12), (-2.2, 22), (2.2, 22), (-14.6, 11), (9.2, 13))])
    nome = forma(W, Hh, K, lambda c: (scritta(c, 'I segreti di', 'Cinzel Decorative', 20, 179, 45, True, .6), scritta(c, 'Dorea', 'Cinzel Decorative', 45, 351, 50, True, 1.4)))
    m = np.clip(ci + ac + nome, 0, 1); H = smusso(ci, 1.5 * K, 2 * K, .3) - fin * K + smusso(ac, .5 * K, .7 * K) + smusso(nome, 1.9 * K, 2.4 * K, .3); y = np.linspace(0, 1, Hh)[:, None] * np.ones((1, W), F); col = mescola(oro(Hh, W, 3, 220, 0.), oro(Hh, W, 5, 26, .3), np.full((Hh, W), .3, F)) * (1.25 - .3 * y)[..., None]; col = mescola(col, mat(Hh, W, '#2a1c0c'), fin)
    salva('dorea-testata', illumina(H, col, .95 * (1 - fin), .95, (blur(fin, 2) * ci)[..., None] * lin('#ffc46a') * 1.6), m, 2, 88, (2, 7, 9, .85))
def dorea_anello():
    """il cerchio d'ottone attorno ai volti, nell'ordine dei turni"""
    n = 72; W = n * K; o = n / 2; an = forma(W, W, K, lambda c: (c.arc(o, o, 34, 0, 7), c.new_sub_path(), c.arc_negative(o, o, 27.6, 7, 0), c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD), c.fill())); bo = forma(W, W, K, lambda c: [(c.arc(o + math.cos(a) * 31, o + math.sin(a) * 31, 3.6 if k % 2 == 0 else 1.5, 0, 7), c.fill()) for k, a in enumerate([j * math.pi / 4 - math.pi / 2 for j in range(8)])])
    sc = forma(W, W, K, lambda c: (c.set_line_width(1), c.arc(o, o, 30.8, 0, 7), c.stroke())); m = np.clip(an + bo, 0, 1); H = smusso(an, 1.8 * K, 2 * K, .3) - sc * .8 * K; H = H * (1 - bo) + bo * (smusso(bo, 1.8 * K, 2.6 * K) + 1.6 * K); salva('dorea-anello', illumina(H, oro(W, W, 3), .95, .9), m, 2, 88, (1, 4, 6, .8))
def dorea_rombo():
    """la cornice di ferro arrugginito dei nemici: un quadrato, che la pagina gira di un quarto"""
    n = 60; W = n * K; o = n / 2; an = forma(W, W, K, lambda c: (smussato(c, 3, 3, n - 6, n - 6, 5), smussato(c, 8.6, 8.6, n - 17.2, n - 17.2, 3), c.set_fill_rule(cairo.FILL_RULE_EVEN_ODD), c.fill())); pu = forma(W, W, K, lambda c: [(c.arc(x, y, 2.1, 0, 7), c.fill()) for x in (7.4, n - 7.4) for y in (7.4, n - 7.4)]); g = rumore(W, W, 40, 8, 5)
    H = smusso(an, 1.8 * K, 2 * K, .3) + (g - .5) * 4; H = H * (1 - pu) + pu * (smusso(pu, 1.4 * K, 1.8 * K) + 1.6 * K); m = np.clip(an + pu, 0, 1); col = mescola(mat(W, W, '#2a2526'), mat(W, W, '#6e3b2c'), smooth(g, .45, .75) * .8); salva('dorea-rombo', illumina(H, col, .7, .6), m, 2, 88, (1, 4, 6, .8))

# ================================================================ i fondali: le scene dipinte, lontane e al buio
def sfondo(nome, luce=.30, tinta='#101010', forza=.35, cx=.5):
    a = cv2.imread(os.path.join(QUI, '..', 'schede', f'scene-{nome}.jpg')).astype(F) / 255; h, w = a.shape[:2]; tw = int(h * .62); x = int((w - tw) * cx); a = cv2.resize(a[:, x:x + tw], (520, 840), interpolation=cv2.INTER_AREA); a = blur(a, 5) ** 2.2
    g = a @ np.array([.11, .59, .3], F); a = a * .6 + g[..., None] * .4; y, x = np.mgrid[0:840, 0:520].astype(F); v = 1 - .75 * np.clip(np.hypot((x / 520 - .5) * 1.5, (y / 840 - .35) * 1.2), 0, 1) ** 1.6; c = a * v[..., None] * luce; c = c * (1 - forza) + lin(tinta)[::-1] * forza * v[..., None]
    f = os.path.join(OUT, nome + '-sfondo.webp'); cv2.imwrite(f, np.clip(c ** (1 / 2.2) * 255, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 62]); print(f, os.path.getsize(f) // 1024, 'KB')
def nerian_sfondo(): sfondo('nerian', .42, '#0c1116', .35, .35)
def johan_sfondo(): sfondo('johan', .34, '#0b1424', .5, .5)
def shamat_sfondo(): sfondo('shamat', .40, '#160e07', .35, .5)
def coco_sfondo(): sfondo('coco', .45, '#0a0e20', .4, .5)


if __name__ == '__main__':
    want = sys.argv[1:]
    for k, f in list(globals().items()):
        if callable(f) and k.split('_')[0] in ('nerian', 'johan', 'shamat', 'coco', 'dorea', 'carta') and (not want or any(k.startswith(x) for x in want)): f()
