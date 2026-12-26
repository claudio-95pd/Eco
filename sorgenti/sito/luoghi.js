// i luoghi dove si combatte: ogni volta diversi, sempre giocabili. Ogni ricetta costruisce un Campo (campo.js) da un numero di partenza: stesso numero, stesso posto.
// Alla fine si controlla che il gruppo possa arrivare dappertutto: se una cassa chiude un passaggio, la cassa se ne va.
import {Campo, COSE, FONDI, BORDI, caso} from './campo.js';
const {PI, floor, round, abs, min, max, hypot, sin, cos, atan2} = Math,
  S = 0,
  E = PI / 2,
  W = -PI / 2,
  NO = PI;
export const LUOGHI = [
  ['taverna', 'Taverna'],
  ['piazza', 'Piazza'],
  ['vicoli', 'Vicoli'],
  ['moli', 'Moli'],
  ['canneto', 'Canneto'],
  ['strada', 'Strada di campagna'],
  ['foresta', 'Foresta'],
  ['cripta', 'Rovine e cripta'],
  ['fogne', 'Sotto la città'],
  ['monti', 'Passo di montagna'],
  ['magazzino', 'Magazzino'],
  ['palazzo', 'Palazzo'],
  ['aeronave', 'Ponte di aeronave']
];
export const MISURE = [
  ['p', 'Piccolo'],
  ['m', 'Medio'],
  ['g', 'Grande']
];
// dal luogo di «Preparamene uno» (generi.js) a quelli che gli somigliano
export const DA_SCONTRO = {
  citta: ['piazza', 'vicoli', 'taverna'],
  molo: ['moli', 'magazzino'],
  lago: ['canneto'],
  strada: ['strada'],
  foresta: ['foresta'],
  rovine: ['cripta'],
  fogne: ['fogne'],
  monti: ['monti']
};

class Cantiere {
  constructor(w, h, f, seme) {
    this.c = Campo.vuoto(w, h, f);
    this.w = w;
    this.h = h;
    this.r = caso(seme);
    this.occ = new Uint8Array(w * h);
    this.fermi = new Uint8Array(w * h);
    this.nu = Array.from({length: 512}, () => this.r());
  }
  i(a, b) {
    return a + floor(this.r() * (b - a + 1));
  }
  uno(l) {
    return l[floor(this.r() * l.length)];
  }
  si(p) {
    return this.r() < p;
  }
  // un rumore morbido 0..1, per rive e radure
  rum(x, y, s = 5) {
    x /= s;
    y /= s;
    const X = floor(x),
      Y = floor(y),
      u = x - X,
      v = y - Y,
      g = (a, b) => this.nu[(((a * 73 + b * 151) % 512) + 512) % 512],
      q = t => t * t * (3 - 2 * t);
    const a = g(X, Y) + (g(X + 1, Y) - g(X, Y)) * q(u),
      b = g(X, Y + 1) + (g(X + 1, Y + 1) - g(X, Y + 1)) * q(u);
    return a + (b - a) * q(v);
  }
  get(x, y) {
    return this.c.dentro(x, y) ? this.c.P[y * this.w + x] : ' ';
  }
  set(x, y, f) {
    if (this.c.dentro(x, y)) this.c.P[y * this.w + x] = f;
  }
  q(x, y, v) {
    if (this.c.dentro(x, y)) this.c.Q[y * this.w + x] = max(0, min(9, v));
  }
  gq(x, y) {
    return this.c.dentro(x, y) ? this.c.Q[y * this.w + x] : 4;
  }
  ret(x0, y0, x1, y1, f, q) {
    for (let y = y0; y < y1; y++)
      for (let x = x0; x < x1; x++) {
        if (f) this.set(x, y, f);
        if (q != null) this.q(x, y, q);
      }
  }
  tutti(f) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) f(x, y);
  }
  bordo(x, y, d, k) {
    if (this.c.dentro(x, y)) this.c.metti(x, y, d, k);
  }
  stanza(x0, y0, x1, y1, k) {
    for (let x = x0; x < x1; x++) {
      this.bordo(x, y0, 0, k);
      this.bordo(x, y1 - 1, 2, k);
    }
    for (let y = y0; y < y1; y++) {
      this.bordo(x0, y, 3, k);
      this.bordo(x1 - 1, y, 1, k);
    }
  }
  porta(x, y, d, k = 'D') {
    this.bordo(x, y, d, k);
    const D = [
      [0, -1],
      [1, 0],
      [0, 1],
      [-1, 0]
    ][d];
    this.tieni(x, y);
    this.tieni(x + D[0], y + D[1]);
  }
  tieni(x, y) {
    if (this.c.dentro(x, y)) this.fermi[y * this.w + x] = 1;
  }
  // mettere una cosa se c'è posto: vicino alle porte e sopra le altre no
  posa(k, x, y, r = 0, o = {}) {
    const c = [k, x, y, r];
    const K = COSE[k],
      t = this.c.orma(c);
    if (!t.length || (K.z && t.length < max(1, K.z[0]) * max(1, K.z[1]))) return false;
    if (!o.f)
      for (const i of t) {
        const X = i % this.w,
          Y = floor(i / this.w),
          f = FONDI[this.c.P[i]];
        if (
          f.x ||
          this.occ[i] ||
          ((K.b || K.d) && this.fermi[i]) ||
          (o.q !== undefined && this.c.Q[i] !== o.q) ||
          (o.su && !o.su.includes(this.c.P[i]))
        )
          return false;
        if (t.length > 1) {
          const j = t[0];
          if (this.c.Q[j] !== this.c.Q[i]) return false;
          for (const [dx, dy, d] of [
            [1, 0, 1],
            [0, 1, 2]
          ])
            if (t.includes((Y + dy) * this.w + X + dx) && this.c.bordo(X, Y, d) !== '.') return false;
        }
      }
    if (K.b || K.d || o.occ) for (const i of t) this.occ[i] = 1;
    this.c.a.push(c);
    return true;
  }
  in(k, x, y, r, o) {
    return this.posa(k, x + 0.5, y + 0.5, r === undefined ? this.r() * PI * 2 : r, o);
  }
  // sparge n cose nelle caselle che vanno bene
  spargi(k, n, ok, o = {}) {
    let t = n * 30,
      m = 0;
    const l = Array.isArray(k) ? k : [k];
    while (m < n && t-- > 0) {
      const x = this.i(0, this.w - 1),
        y = this.i(0, this.h - 1);
      if (ok && !ok(x, y)) continue;
      const j = o.j === undefined ? 0.18 : o.j;
      if (
        this.posa(
          this.uno(l),
          x + 0.5 + (this.r() - 0.5) * 2 * j,
          y + 0.5 + (this.r() - 0.5) * 2 * j,
          o.r === undefined ? this.r() * PI * 2 : this.uno(o.r),
          o
        )
      )
        m++;
    }
    return m;
  }
  // una torcia sul muro di una casella
  torcia(x, y, d, k = 'torcia') {
    if (this.get(x, y) !== ' ' && !FONDI[this.get(x, y)].x)
      this.c.a.push([k, x + [0.5, 0.93, 0.5, 0.07][d], y + [0.07, 0.5, 0.93, 0.5][d], [S, W, NO, E][d]]);
  }
  tav(x, y, n, k = 'sgabello') {
    if (!this.in('tavolo', x, y, this.r() * 6)) return false;
    this.c.a.push(['candela', x + 0.5 + (this.r() - 0.5) * 0.2, y + 0.5 + (this.r() - 0.5) * 0.2, 0]);
    let a = this.r() * 6;
    for (let i = 0; i < n; i++) {
      a += (PI * 2) / n;
      const X = x + 0.5 + cos(a) * 0.78,
        Y = y + 0.5 + sin(a) * 0.78,
        i2 = floor(Y) * this.w + floor(X);
      if (this.c.dentro(floor(X), floor(Y)) && !FONDI[this.c.P[i2]].x && !this.occ[i2]) this.c.a.push([k, X, Y, atan2(-cos(a), -sin(a))]);
    }
    return true;
  }
  specchia() {
    const c = this.c,
      w = c.w,
      ri = (a, n) => {
        const o = [];
        for (let y = 0; y < a.length / n; y++) o.push(...a.slice(y * n, (y + 1) * n).reverse());
        return o;
      };
    c.P = ri(c.P, w);
    c.Q = ri(c.Q, w);
    c.N = ri(c.N, w);
    c.O = ri(c.O, w + 1);
    c.a = c.a.map(a => [a[0], w - a[1], a[2], -a[3]]);
    if (this.eg) this.eg = [w - 1 - this.eg[0], this.eg[1]];
    if (this.en) this.en = [w - 1 - this.en[0], this.en[1]];
  }
  // dove si arriva a piedi: le porte si aprono, le cose in mezzo contano oppure no
  giro(x, y, cose) {
    const c = this.c,
      V = new Uint8Array(this.w * this.h),
      q = [[x, y]];
    V[y * this.w + x] = 1;
    while (q.length) {
      const [a, b] = q.pop();
      for (const [dx, dy, d] of [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3]
      ]) {
        const X = a + dx,
          Y = b + dy,
          i = Y * this.w + X;
        if (!c.dentro(X, Y) || V[i] || c.f(X, Y).x || (cose && c.B[i])) continue;
        const k = BORDI[c.bordo(a, b, d)];
        if (k.x && !k.porta) continue;
        if (abs(c.Q[i] - c.Q[b * this.w + a]) > 2 && !c.Sc[i] && !c.Sc[b * this.w + a]) continue;
        V[i] = 1;
        q.push([X, Y]);
      }
    }
    return V;
  }
  finisci(o) {
    if (this.r() < 0.5 && o.specchio !== 0) this.specchia();
    const c = this.c;
    c.cambiato();
    const eg = this.eg || [floor(this.w / 2), this.h - 2],
      en = this.en || [floor(this.w / 2), 1];
    // si parte dalla zona più grande: un cortiletto chiuso non è un campo
    let s = null;
    {
      const vis = new Uint8Array(this.w * this.h);
      let Z = null,
        zn = 0;
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const i = y * this.w + x;
          if (vis[i] || c.f(x, y).x) continue;
          const v = this.giro(x, y, false);
          let k = 0;
          for (let j = 0; j < v.length; j++)
            if (v[j]) {
              vis[j] = 1;
              k++;
            }
          if (k > zn) {
            zn = k;
            Z = v;
          }
        }
      if (!Z) return c;
      s = c.vicina(eg[0], eg[1], (x, y) => !Z[y * this.w + x]);
      if (!s) {
        c.a = [];
        c.cambiato();
        s = c.vicina(eg[0], eg[1], (x, y) => !Z[y * this.w + x]) || [1, 1];
      }
    }
    const T = this.giro(s[0], s[1], false);
    for (let g = 0; g < 80; g++) {
      const V = this.giro(s[0], s[1], true);
      let via = -1;
      for (let i = 0; i < c.a.length && via < 0; i++) {
        const K = COSE[c.a[i][0]];
        if (!K.b) continue;
        const t = c.orma(c.a[i]);
        let a = 0,
          b = 0;
        for (const j of t) {
          const X = j % this.w,
            Y = floor(j / this.w);
          for (const [dx, dy] of [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0]
          ]) {
            const x = X + dx,
              y = Y + dy,
              k = y * this.w + x;
            if (!c.dentro(x, y) || t.includes(k) || c.B[k] || !T[k]) continue;
            if (V[k]) a = 1;
            else b = 1;
          }
        }
        if (a && b) via = i;
      }
      if (via < 0) break;
      c.a.splice(via, 1);
      c.cambiato();
    }
    const V = this.giro(s[0], s[1], true),
      pr = (p, n, lon) => {
        const l = [];
        for (let y = 0; y < this.h; y++)
          for (let x = 0; x < this.w; x++) {
            const i = y * this.w + x;
            if (V[i] && c.libera(x, y) && !c.Di[i] && !c.f(x, y).d)
              l.push([x, y, hypot(x - p[0], y - p[1]) - (lon ? min(9, hypot(x - lon[0], y - lon[1])) * 1.2 : 0) + this.r() * 0.3]);
          }
        return l
          .sort((a, b) => a[2] - b[2])
          .slice(0, n)
          .map(a => [a[0], a[1]]);
      };
    // il gruppo parte a scacchiera, così le miniature non si coprono, e tutto dalla stessa parte delle porte
    c.ig = (L => {
      if (L[0]) {
        const g = c.raggio(L[0][0], L[0][1], null, null, 1),
          v = L.filter(q => g.C[q[1] * this.w + q[0]] < 1 / 0);
        if (v.length >= 4) L = v;
      }
      const a = L.filter(q => ((q[0] + q[1]) % 2 === (L[0] || [0, 0])[0] % 2) ^ ((L[0] || [0, 0])[1] % 2));
      return a.concat(L.filter(q => !a.includes(q))).slice(0, 8);
    })(pr(eg, 24));
    Object.assign(c, o.c || {});
    c.cambiato();
    // i nemici partono dove il gruppo li vede, se il posto non è un sotterraneo: uno scontro comincia guardandosi in faccia
    const tutti = pr(en, 220, c.ig[0]);
    if (o.celati) c.in = tutti.slice(0, 14);
    else {
      const v = c.visti(c.ig.slice(0, 4).map(g => ({x: g[0], y: g[1], s: 1.5}))),
        g0 = c.ig[0] || s,
        L = tutti.filter(q => v[q[1] * this.w + q[0]] && max(abs(q[0] - g0[0]), abs(q[1] - g0[1])) >= 4),
        a = L.filter(q => !((q[0] + q[1]) % 2)).concat(L.filter(q => (q[0] + q[1]) % 2));
      c.in = a.concat(tutti.filter(q => !L.includes(q))).slice(0, 14);
    }
    return c;
  }
}
const dim = (m, p, q, g) => (m === 'p' ? p : m === 'g' ? g : q);

const RICETTE = {
  taverna(z, m) {
    const [w, h] = dim(m, [17, 13], [23, 16], [28, 20]),
      C = new Cantiere(w, h, 'c', z),
      x0 = 1,
      y0 = 1,
      x1 = w - 1,
      y1 = h - 3,
      cx = x1 - C.i(5, 6),
      cy = y0 + C.i(4, 5);
    C.c.muro = '3';
    C.ret(x0, y0, x1, y1, 'a');
    C.stanza(x0, y0, x1, y1, '3');
    // la cucina in fondo, col suo retro
    C.ret(cx, y0, x1, cy, 'l');
    for (let y = y0; y < cy; y++) C.bordo(cx, y, 3, '3');
    for (let x = cx; x < x1; x++) C.bordo(x, cy - 1, 2, '3');
    C.porta(cx, cy - 1, 3);
    C.porta(x1 - 1, y0 + 1, 1);
    C.posa('camino', cx + 3, y0 + 0.5, S);
    C.in('tavolo', cx + 2, cy - 2, 0);
    C.posa('scaffale', x1 - 1.0, cy - 0.3, NO, {f: 1});
    C.in('botte', x1 - 1, cy - 2, W);
    C.in('sacchi', cx + 1, y0);
    // il bancone e le botti
    const by = cy + 2,
      bl = C.i(4, min(6, x1 - cx + 1)),
      bx = x1 - bl;
    for (let x = bx; x < x1 - 1; x++) C.in('bancone', x, by, S, {occ: 1});
    C.c.a.push(['candela', bx + 1.5, by + 0.5, 0], ['lanterna', bx + 0.02 + 0.5, by + 0.5, 0]);
    for (let x = bx + 1; x < x1; x++) C.in(C.si(0.7) ? 'botte' : 'barile', x, cy, S);
    C.tieni(x1 - 1, by);
    C.tieni(x1 - 1, by + 1);
    for (let x = bx; x < x1 - 1; x += 1) if (C.si(0.8)) C.c.a.push(['sgabello', x + 0.5, by + 1.35, 0]);
    // il soppalco, con gli scalini
    const sx = x0 + C.i(4, 5),
      sy = y0 + C.i(4, 5);
    C.ret(x0, y0, sx, sy, 'a', 6);
    for (let x = x0; x < sx; x++) C.bordo(x, sy - 1, 2, '6');
    for (let y = y0; y < sy; y++) C.bordo(sx - 1, y, 1, '6');
    const sc = C.i(y0 + 1, sy - 1);
    C.bordo(sx - 1, sc, 1, '.');
    C.in('scala', sx, sc, W, {f: 1});
    C.tieni(sx, sc);
    C.tieni(sx + 1, sc);
    C.tieni(sx - 1, sc);
    C.q(sx, sc, 5);
    C.tav(x0 + 1, y0 + 1, 3, 'sedia');
    if (sy - y0 > 4) C.tav(x0 + 2, sy - 2, 3, 'sedia');
    C.torcia(x0, y0 + 2, 3);
    // la sala
    const mx = floor((sx + cx) / 2);
    C.posa('camino', mx + 0.5 + (w % 2 ? 0 : 0.5), y0 + 0.5, S);
    C.posa('tappeto', mx + 1, y0 + 3, S, {occ: 0});
    const px = C.i(floor(w * 0.35), floor(w * 0.5));
    C.porta(px, y1 - 1, 2);
    C.tieni(px, y1 - 2);
    C.tieni(px, y1 - 3);
    C.in('lampione', px - 1, y1, 0);
    C.in('lampione', px + 2, y1, 0);
    C.posa('tavolata', min(cx - 2, mx + 3) + 0.5, floor((sy + y1) / 2) + 0.5, C.si(0.5) ? S : E);
    C.spargi('x', 0);
    let n = dim(m, 4, 7, 12),
      t = 200;
    while (n > 0 && t-- > 0) {
      const x = C.i(x0 + 1, x1 - 2),
        y = C.i(y0 + 2, y1 - 2);
      let ok = C.get(x, y) === 'a' && C.gq(x, y) === 4;
      for (let b = -1; b < 2; b++)
        for (let a = -1; a < 2; a++)
          if (C.occ[(y + b) * w + x + a] || C.gq(x + a, y + b) !== 4 || C.fermi[(y + b) * w + x + a] || C.get(x + a, y + b) !== 'a')
            ok = false;
      if (ok && C.tav(x, y, C.i(2, 4))) n--;
    }
    [
      [floor(w * 0.2), y1 - 1, 2],
      [floor(w * 0.72), y1 - 1, 2],
      [x0, y1 - 3, 3],
      [x1 - 1, y1 - 3, 1]
    ].forEach(([x, y, d]) => {
      if (C.c.bordo(x, y, d) === '3') C.bordo(x, y, d, 'F');
    });
    C.torcia(floor(w * 0.6), y1 - 1, 2);
    C.torcia(x1 - 1, by + 3, 1);
    C.spargi(['barile', 'cassa', 'cesta'], 4, (x, y) => y >= y1);
    C.spargi(['barile', 'sacchi'], 3, (x, y) => C.get(x, y) === 'a' && (x === x0 || x === x1 - 1) && y > sy);
    C.eg = [px, y1 - 2];
    C.en = m === 'p' ? [cx + 1, y0 + 2] : [cx - 2, cy];
    return C.finisci({c: {ora: 'notte', neb: 1, nome: 'Taverna'}});
  },

  piazza(z, m) {
    const [w, h] = dim(m, [20, 15], [28, 20], [36, 26]),
      C = new Cantiere(w, h, 'c', z),
      b = 3;
    C.c.muro = '3';
    // le case intorno, con le strade che si aprono
    const vie = [C.i(6, w - 9), C.i(6, w - 9), C.i(5, h - 8), C.i(5, h - 8)];
    for (let x = 0; x < w;) {
      const l = C.i(3, 6),
        p = C.i(2, b),
        p2 = C.i(2, b);
      for (let a = x; a < min(w, x + l); a++) {
        if (a < vie[0] || a > vie[0] + 2) C.ret(a, 0, a + 1, p, 'C', C.i(0, 0) + 7);
        if (a < vie[1] || a > vie[1] + 2) C.ret(a, h - p2, a + 1, h, 'C', 7);
      }
      x += l;
    }
    for (let y = 0; y < h;) {
      const l = C.i(3, 6),
        p = C.i(2, b),
        p2 = C.i(2, b);
      for (let a = y; a < min(h, y + l); a++) {
        if (a < vie[2] || a > vie[2] + 2) C.ret(0, a, p, a + 1, 'C', 7);
        if (a < vie[3] || a > vie[3] + 2) C.ret(w - p2, a, w, a + 1, 'C', 7);
      }
      y += l;
    }
    const cx = floor(w / 2),
      cy = floor(h / 2),
      R = min(w, h) * 0.27;
    C.tutti((x, y) => {
      if (C.get(x, y) === 'c' && hypot(x + 0.5 - cx - 0.5, y + 0.5 - cy - 0.5) < R + C.rum(x, y, 3)) C.set(x, y, 'l');
    });
    const cen = C.uno(['fontana', 'fontana', 'statua', 'pozzo']);
    if (cen === 'statua') {
      C.ret(cx - 1, cy - 1, cx + 2, cy + 2, 'l', 5);
      C.q(cx, cy, 6);
      C.in('statua', cx, cy, S);
    } else C.posa(cen, cx + 0.5, cy + 0.5, 0);
    for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) C.tieni(x, y);
    for (let i = 0; i < dim(m, 3, 4, 6); i++) {
      const a = (i / dim(m, 3, 4, 6)) * PI * 2 + 0.6;
      C.in('lampione', round(cx + cos(a) * (R + 1.4)), round(cy + sin(a) * (R + 1)), 0);
    }
    const lib = (x, y) => C.get(x, y) !== 'C';
    C.spargi('bancarella', dim(m, 2, 4, 6), (x, y) => lib(x, y) && hypot(x - cx, y - cy) > R + 1, {r: [S, E, W, NO], j: 0});
    C.c.a
      .filter(a => a[0] === 'bancarella')
      .forEach(a => {
        for (let i = 0; i < 2; i++)
          C.posa(C.uno(['cassa', 'cesta', 'sacchi', 'barile']), a[1] + (C.r() - 0.5) * 4, a[2] + (C.r() - 0.5) * 4, C.r() * 6);
      });
    C.spargi('panca', 4, (x, y) => C.get(x, y) === 'l' && hypot(x - cx, y - cy) > 2.4, {r: [S, E]});
    C.spargi('carro', dim(m, 1, 1, 2), (x, y) => C.get(x, y) === 'c', {r: [S, E], j: 0});
    C.spargi('albero', dim(m, 1, 3, 4), (x, y) => C.get(x, y) === 'c' && x > 3 && y > 3 && x < w - 4 && y < h - 4, {j: 0});
    C.spargi(
      ['barile', 'cassa', 'casse', 'sacchi'],
      dim(m, 4, 8, 12),
      (x, y) =>
        C.get(x, y) === 'c' && (C.get(x + 1, y) === 'C' || C.get(x - 1, y) === 'C' || C.get(x, y - 1) === 'C' || C.get(x, y + 1) === 'C')
    );
    C.eg = [vie[1] + 1, h - 2];
    C.en = [vie[0] + 1, 3];
    return C.finisci({c: {ora: 'tramonto', neb: 0, nome: 'Piazza'}});
  },

  vicoli(z, m) {
    const [w, h] = dim(m, [18, 14], [26, 18], [32, 24]),
      C = new Cantiere(w, h, 'C', z);
    C.c.muro = '2';
    C.ret(0, 0, w, h, null, 7);
    // le strade: si taglia la massa delle case con linee che girano
    const st = (x, y, dx, dy, l, g) => {
      for (let i = 0; i < l; i++) {
        for (let k = 0; k < g; k++) {
          const X = x + (dy ? k : 0),
            Y = y + (dx ? k : 0);
          if (C.c.dentro(X, Y)) {
            C.set(X, Y, 'c');
            C.q(X, Y, 4);
          }
        }
        if (C.si(0.22)) {
          if (dx) y += C.uno([-1, 1]);
          else x += C.uno([-1, 1]);
          y = max(1, min(h - g - 1, y));
          x = max(1, min(w - g - 1, x));
          continue;
        }
        x += dx;
        y += dy;
        if (!C.c.dentro(x, y)) break;
      }
    };
    const y1 = C.i(3, floor(h * 0.4)),
      y2 = C.i(floor(h * 0.62), h - 4),
      x1 = C.i(3, floor(w * 0.36)),
      x2 = C.i(floor(w * 0.6), w - 5);
    st(0, y1, 1, 0, w * 2, 2);
    st(0, y2, 1, 0, w * 2, C.i(1, 2));
    st(x1, 0, 0, 1, h * 2, 2);
    st(x2, 0, 0, 1, h * 2, C.i(1, 2));
    if (m !== 'p') st(floor(w / 2), y1, 0, 1, y2 - y1 + 2, 1);
    // un cortile, con la sua porta
    const cx = floor((x1 + x2) / 2) - 1,
      cy = floor((y1 + y2) / 2) - 1;
    C.ret(cx - 1, cy - 1, cx + 4, cy + 3, 'l', 4);
    C.in('pozzo', cx + 1, cy + 1, 0);
    const muro = (x, y) =>
      C.get(x, y) !== 'C' &&
      [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3]
      ].filter(([a, b]) => C.get(x + a, y + b) === 'C');
    let n = dim(m, 4, 6, 9);
    C.tutti((x, y) => {
      const l = muro(x, y);
      if (n > 0 && l && l.length && (x * 7 + y * 13 + z) % 23 === 0) {
        C.torcia(x, y, l[0][2], 'torcia');
        n--;
      }
    });
    C.spargi('lampione', dim(m, 1, 2, 3), (x, y) => C.get(x, y) === 'c' && C.c.dentro(x + 1, y), {j: 0.1});
    C.spargi(['cassa', 'barile', 'casse', 'sacchi', 'cesta'], dim(m, 8, 14, 22), (x, y) => (muro(x, y) || []).length >= 1);
    C.spargi('macerie', 2, (x, y) => C.get(x, y) === 'c');
    C.spargi('carro', 1, (x, y) => C.get(x, y) === 'c', {r: [S, E], j: 0});
    C.eg = [0, y2];
    C.en = [w - 1, y1];
    return C.finisci({c: {ora: 'notte', meteo: C.uno(['', 'pioggia']), neb: 1, nome: 'Vicoli'}});
  },

  moli(z, m) {
    const [w, h] = dim(m, [20, 16], [28, 20], [36, 26]),
      C = new Cantiere(w, h, 'w', z),
      r = floor(h * 0.42);
    C.c.muro = '2';
    C.ret(0, 0, w, h, 'w', 2);
    C.ret(0, 0, w, r, 'c', 4);
    for (let x = 0; x < w; x++) C.set(x, r - 1, 'l');
    // i magazzini sul fronte
    const mp = C.i(5, 8),
      mq = w - C.i(6, 9);
    C.ret(0, 0, mp, 2, 'C', 8);
    C.ret(mq, 0, w, 2, 'C', 8);
    if (m !== 'p') {
      C.ret(mp + 2, 0, mq - 2, 1, 'C', 8);
    }
    // i pontili
    const np = dim(m, 2, 2, 3),
      P = [];
    for (let i = 0; i < np; i++) {
      const x = round(((i + 0.5) * w) / np) + C.i(-2, 2) - 1,
        l = C.i(h - r - 5, h - r - 2),
        g = C.i(2, 3);
      C.ret(x, r, x + g, r + l, 'p', 5);
      P.push([x, g, r + l]);
      if (C.si(0.75)) {
        const d = C.si(0.5) ? 1 : -1,
          ll = C.i(3, 5),
          yy = r + l - C.i(2, 3);
        for (let a = 0; a < ll; a++) C.ret(d > 0 ? x + g + a : x - 1 - a, yy, (d > 0 ? x + g + a : x - 1 - a) + 1, yy + 2, 'p', 5);
      }
      for (let y = r + 1; y < r + l; y += 3) {
        C.c.a.push(['palo', x + 0.08, y + 0.5, 0], ['palo', x + g - 0.08, y + 0.5, 0]);
      }
      C.in('lampione', x + (C.si(0.5) ? 0 : g - 1), r + l - 1, 0);
      C.tieni(x, r);
      C.tieni(x + 1, r);
      C.tieni(x, r - 1);
      C.tieni(x + 1, r - 1);
    }
    // barche: ci si può salire, è acqua resa calpestabile
    const barca = (x, y, g) => {
      const o = g
        ? [
            [0, 0],
            [1, 0],
            [2, 0]
          ]
        : [
            [0, 0],
            [0, 1],
            [0, 2]
          ];
      if (!o.every(([a, b]) => C.get(x + a, y + b) === 'w' && !C.occ[(y + b) * w + x + a])) return false;
      o.forEach(([a, b]) => {
        C.set(x + a, y + b, 'b');
        C.q(x + a, y + b, 3);
        C.occ[(y + b) * w + x + a] = 1;
      });
      C.c.a.push(['barca', x + (g ? 1.5 : 0.5), y + (g ? 0.5 : 1.5), g ? E : S]);
      return true;
    };
    P.forEach(([x, g, y1]) => {
      for (const X of [x - 1, x + g]) if (C.si(0.8)) barca(X, C.i(r + 1, max(r + 1, y1 - 4)), 0);
    });
    for (let i = 0; i < 20; i++) if (barca(C.i(1, w - 4), C.i(r + 3, h - 2), 1)) break;
    C.spargi('gru', 1, (x, y) => y === r - 1 && !C.fermi[y * w + x], {r: [S], j: 0});
    C.spargi(['casse', 'cassa', 'barile', 'barile', 'rete', 'sacchi'], dim(m, 9, 16, 24), (x, y) => y < r - 1 && y > 0);
    C.spargi(['cassa', 'barile', 'rete', 'cesta'], np * 2, (x, y) => C.get(x, y) === 'p');
    C.spargi('lampione', dim(m, 2, 3, 4), (x, y) => y === r - 2);
    C.spargi('carro', 1, (x, y) => y < r - 1 && y > 1, {r: [S, E], j: 0});
    C.torcia(2, 2, 0);
    C.torcia(w - 3, 2, 0);
    C.eg = [floor((mp + mq) / 2), 1];
    C.en = [P[0][0] + 1, P[0][2] - 1];
    return C.finisci({c: {ora: 'notte', meteo: 'nebbia', neb: 0, nome: 'Moli'}});
  },

  canneto(z, m) {
    const [w, h] = dim(m, [20, 15], [28, 20], [34, 25]),
      C = new Cantiere(w, h, 'e', z);
    C.c.muro = '4';
    C.tutti((x, y) => {
      const n = C.rum(x, y, 5) * 0.65 + C.rum(x + 40, y + 9, 2.6) * 0.35 + (y / h - 0.5) * 0.35;
      C.set(x, y, n > 0.62 ? 'w' : n > 0.5 ? 'b' : n > 0.42 ? 'f' : n > 0.36 ? 't' : 'e');
      C.q(x, y, n > 0.62 ? 2 : n > 0.5 ? 3 : 4);
    });
    // la passerella attraversa tutto, con una piazzola e la capanna
    let y = C.i(floor(h * 0.35), floor(h * 0.6));
    for (let x = 0; x < w; x++) {
      C.set(x, y, 'p');
      C.q(x, y, 5);
      if (x % 7 === 3 && C.si(0.7)) {
        const d = C.uno([-1, 1]);
        y = max(2, min(h - 4, y + d));
        C.set(x, y, 'p');
        C.q(x, y, 5);
      }
      if (x % 4 === 0) C.c.a.push(['palo', x + 0.5, y + 0.06, 0]);
    }
    const px = C.i(floor(w * 0.4), floor(w * 0.55));
    let py = 0;
    for (let j = 0; j < h; j++) if (C.get(px, j) === 'p') py = j;
    const s = py > h / 2 ? -1 : 1,
      hy = s > 0 ? py + 1 : py - 5,
      hx = px - 2;
    C.ret(hx, hy, hx + 6, hy + 5, 'p', 5);
    C.stanza(hx + 1, hy + (s > 0 ? 1 : 0), hx + 5, hy + (s > 0 ? 5 : 4), '4');
    const dy = s > 0 ? hy + 1 : hy + 3;
    C.porta(hx + 2, dy, s > 0 ? 0 : 2);
    C.bordo(hx + 4, hy + 2, 1, 'F');
    C.in('letto', hx + 4, hy + 2, S);
    C.in('cassa', hx + 1, hy + (s > 0 ? 4 : 0), 0);
    C.posa('tavolo', hx + 3.5, hy + (s > 0 ? 4 : 0) + 0.5, 0);
    C.c.a.push(['candela', hx + 3.5, hy + (s > 0 ? 4 : 0) + 0.5, 0]);
    C.in('lanterna', hx + (C.si(0.5) ? 1 : 4), s > 0 ? hy : hy + 4, 0, {occ: 1});
    const ac = (x, y) => 'bf'.includes(C.get(x, y));
    C.spargi('canne', dim(m, 30, 58, 90), ac, {j: 0.3});
    C.spargi('cespuglio', dim(m, 4, 7, 10), (x, y) => C.get(x, y) === 'e');
    C.spargi('albero', dim(m, 3, 6, 9), (x, y) => 'et'.includes(C.get(x, y)), {j: 0.1});
    C.spargi('sasso', 4, (x, y) => 'btf'.includes(C.get(x, y)));
    C.spargi('tronco', 2, (x, y) => ac(x, y), {r: [S, E], j: 0});
    C.spargi('ceppo', 3, (x, y) => C.get(x, y) === 'e');
    C.spargi('barca', 1, (x, y) => C.get(x, y) === 'b', {r: [S, E], j: 0});
    C.spargi('fiori', 8, (x, y) => C.get(x, y) === 'e', {j: 0.4});
    C.eg = [1, y];
    C.en = [px + 3, py];
    return C.finisci({c: {ora: 'tramonto', meteo: 'nebbia', neb: 0, nome: 'Canneto'}});
  },

  strada(z, m) {
    const [w, h] = dim(m, [22, 14], [30, 19], [38, 24]),
      C = new Cantiere(w, h, 'e', z);
    C.c.muro = '5';
    const a = C.r() * 6,
      am = h * 0.13,
      md = h * (0.42 + C.r() * 0.16),
      via = x => md + sin((x / w) * 5 + a) * am + sin((x / w) * 11 + a * 2) * am * 0.35;
    const ru = C.si(0.6),
      rx = ru ? C.i(floor(w * 0.3), floor(w * 0.68)) : -9,
      riv = y => rx + sin((y / h) * 4 + a) * 1.6;
    C.tutti((x, y) => {
      const n = C.rum(x, y, 4);
      if (ru) {
        const d = abs(x + 0.5 - riv(y));
        if (d < 1.2) {
          C.set(x, y, C.rum(x, y, 2) > 0.75 ? 'b' : 'w');
          C.q(x, y, 2);
        } else if (d < 2.1) {
          C.set(x, y, d < 1.7 ? 'b' : 'g');
          C.q(x, y, 3);
        }
      }
      const d = abs(y + 0.5 - via(x + 0.5));
      if (d < 1.5) {
        if (ru && abs(x + 0.5 - riv(y)) < 2.3) {
          C.set(x, y, 'p');
          C.q(x, y, 5);
        } else {
          C.set(x, y, d < 0.5 && n > 0.5 ? 'g' : 't');
          C.q(x, y, 4);
        }
      } else if (d < 2.3 && n > 0.45 && C.get(x, y) === 'e') C.set(x, y, 't');
      else if (C.get(x, y) === 'e' && C.rum(x + 90, y, 6) > 0.68) C.q(x, y, 5);
    });
    if (ru)
      C.tutti((x, y) => {
        if (C.get(x, y) === 'p') {
          if (C.get(x, y - 1) !== 'p') C.bordo(x, y, 0, '6');
          if (C.get(x, y + 1) !== 'p') C.bordo(x, y, 2, '6');
          C.tieni(x, y);
        }
      });
    // muretti e staccionate lungo il campo
    const s = C.si(0.5) ? 1 : -1;
    for (let x = 2; x < w - 2; x++) {
      const y = round(via(x + 0.5) + s * 3);
      if (C.si(0.8) && C.get(x, y) === 'e' && C.get(x, y - 1) === 'e') C.bordo(x, y, 0, C.uno(['5', '5', '6']) === '5' ? '5' : '6');
    }
    const cx = C.i(floor(w * 0.3), floor(w * 0.7));
    C.in('carro', cx, round(via(cx)), 0) || C.posa('carro', cx + 3, round(via(cx + 3)) + 0.5, S);
    C.spargi(['cassa', 'barile', 'sacchi'], 4, (x, y) => hypot(x - cx, y - via(x)) < 3.2);
    const er = (x, y) => C.get(x, y) === 'e' && abs(y - via(x)) > 2.4;
    C.spargi(['albero', 'albero', 'abete'], dim(m, 8, 15, 24), er, {j: 0.12});
    C.spargi('cespuglio', dim(m, 6, 11, 17), er);
    C.spargi('sasso', dim(m, 3, 6, 8), er);
    C.spargi('ceppo', 2, er);
    C.spargi('fiori', 14, er, {j: 0.4});
    C.spargi('tronco', 1, er, {r: [S, E], j: 0});
    C.spargi('lapide', C.si(0.4) ? 1 : 0, er);
    C.eg = [1, floor(via(1))];
    C.en = [w - 2, floor(via(w - 2))];
    return C.finisci({c: {ora: C.uno(['giorno', 'tramonto']), neb: 0, nome: 'Strada di campagna'}});
  },

  foresta(z, m) {
    const [w, h] = dim(m, [20, 16], [28, 21], [36, 27]),
      C = new Cantiere(w, h, 'e', z),
      cx = floor(w * (0.4 + C.r() * 0.2)),
      cy = floor(h * (0.4 + C.r() * 0.2)),
      R = min(w, h) * 0.24,
      a = C.r() * 6,
      via = x => cy + sin((x / w) * 6 + a) * h * 0.12;
    const ru = C.si(0.5),
      riv = x => h * 0.8 + sin((x / w) * 5 + a) * 1.8;
    C.tutti((x, y) => {
      const n = C.rum(x, y, 4),
        d = hypot(x - cx, (y - cy) * 1.1);
      C.set(x, y, d < R * 0.6 && n > 0.4 ? 't' : n > 0.7 ? 'f' : 'e');
      if (C.rum(x + 60, y + 20, 6) > 0.62 && d > R) C.q(x, y, C.rum(x + 60, y + 20, 6) > 0.76 ? 6 : 5);
      if (abs(y + 0.5 - via(x)) < 0.9) {
        C.set(x, y, 't');
        C.q(x, y, 4);
      }
      if (ru) {
        const e = abs(y + 0.5 - riv(x));
        if (e < 1) {
          C.set(x, y, 'b');
          C.q(x, y, 3);
        } else if (e < 1.6) {
          C.set(x, y, 'g');
          C.q(x, y, 4);
        }
      }
    });
    // al centro della radura: un cerchio di pietre, un bivacco o un altare
    const t = C.uno(['pietre', 'bivacco', 'altare']);
    if (t === 'pietre') {
      for (let i = 0; i < 8; i++)
        C.in(C.uno(['rupe', 'sasso', 'spezzata']), round(cx + cos((i * PI) / 4) * R * 0.72), round(cy + sin((i * PI) / 4) * R * 0.72));
      C.in('cristallo', cx, cy, 0);
    } else if (t === 'bivacco') {
      C.in('falo', cx, cy, 0);
      C.posa('tenda', cx + 3, cy - 1, C.uno([S, E]));
      C.posa('tenda', cx - 2, cy + 3, S);
      C.posa('tronco', cx - 1.5, cy - 1.5, S);
      C.in('cassa', cx + 2, cy + 1);
      C.in('sacchi', cx + 1, cy + 2);
    } else {
      C.ret(cx - 2, cy - 2, cx + 3, cy + 3, 'k', 5);
      C.posa('altare', cx + 1, cy + 0.5, S);
      [
        [-2, -2],
        [2, -2],
        [-2, 2],
        [2, 2]
      ].forEach(([x, y]) => C.in(C.uno(['colonna', 'spezzata']), cx + x, cy + y, 0));
      C.c.a.push(['candela', cx + 0.6, cy + 0.4, 0], ['candela', cx + 1.5, cy + 0.6, 0]);
    }
    const er = (x, y) => hypot(x - cx, (y - cy) * 1.1) > R * 0.95 && abs(y + 0.5 - via(x)) > 1.3 && !'bg'.includes(C.get(x, y));
    C.spargi(['albero', 'albero', 'abete'], dim(m, 34, 68, 110), er, {j: 0.22});
    C.spargi('cespuglio', dim(m, 10, 18, 28), er, {j: 0.3});
    C.spargi('tronco', dim(m, 1, 3, 4), (x, y) => 'et'.includes(C.get(x, y)), {r: [S, E], j: 0});
    C.spargi('sasso', dim(m, 4, 7, 11), (x, y) => x !== cx || y !== cy);
    C.spargi('funghi', dim(m, 3, 6, 9), er, {j: 0.35});
    C.spargi('ceppo', 4, er);
    C.spargi('fiori', 12, (x, y) => C.get(x, y) === 'e', {j: 0.4});
    C.eg = [1, floor(via(1))];
    C.en = [cx + 1, cy - 1];
    return C.finisci({c: {ora: C.uno(['giorno', 'tramonto', 'notte']), neb: 0, nome: 'Foresta'}});
  },

  cripta(z, m) {
    const [w, h] = dim(m, [21, 16], [29, 21], [36, 27]),
      C = new Cantiere(w, h, '#', z);
    C.c.muro = '1';
    C.ret(0, 0, w, h, null, 8);
    const ST = [],
      nn = dim(m, 5, 7, 10);
    let t = 500;
    const pr = (x, y, a, b) => {
      for (const s of ST) if (x < s.x + s.w + 1 && x + a + 1 > s.x && y < s.y + s.h + 1 && y + b + 1 > s.y) return false;
      return x > 0 && y > 0 && x + a < w && y + b < h;
    };
    const sala = {x: C.i(2, 4) + floor(w * 0.24), y: C.i(2, floor(h * 0.25)), w: C.i(8, 10), h: C.i(6, 7)};
    ST.push(sala);
    while (ST.length < nn && t-- > 0) {
      const a = C.i(3, 6),
        b = C.i(3, 5),
        x = C.i(1, w - a - 1),
        y = C.i(1, h - b - 1);
      if (pr(x, y, a, b)) ST.push({x, y, w: a, h: b});
    }
    ST.forEach((s, i) => {
      C.ret(s.x, s.y, s.x + s.w, s.y + s.h, 'k', 4);
      if (i && C.si(0.25)) C.q(s.x, s.y, 4);
    });
    // i corridoi: ogni stanza si lega alla più vicina già legata, poi un anello
    const cen = s => [floor(s.x + s.w / 2), floor(s.y + s.h / 2)],
      scava = (A, B) => {
        let [x, y] = cen(A);
        const [X, Y] = cen(B),
          oz = C.si(0.5),
          vai = ax => {
            while (ax ? x !== X : y !== Y) {
              if (ax) x += Math.sign(X - x);
              else y += Math.sign(Y - y);
              if (C.get(x, y) === '#') {
                C.set(x, y, 'k');
                C.q(x, y, 4);
              }
            }
          };
        vai(oz);
        vai(!oz);
      };
    const L = [0];
    while (L.length < ST.length) {
      let b = null,
        d = 1e9;
      for (const i of L)
        for (let j = 0; j < ST.length; j++)
          if (!L.includes(j)) {
            const p = cen(ST[i]),
              q = cen(ST[j]),
              e = hypot(p[0] - q[0], p[1] - q[1]);
            if (e < d) {
              d = e;
              b = [i, j];
            }
          }
      scava(ST[b[0]], ST[b[1]]);
      L.push(b[1]);
    }
    if (ST.length > 4) scava(ST[1], ST[ST.length - 1]);
    // porte dove un corridoio entra in una stanza
    const dentroS = (x, y) => ST.findIndex(s => x >= s.x && y >= s.y && x < s.x + s.w && y < s.y + s.h);
    let np = 0;
    C.tutti((x, y) => {
      if (C.get(x, y) === '#' || dentroS(x, y) >= 0) return;
      [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3]
      ].forEach(([a, b, d]) => {
        const X = x + a,
          Y = y + b;
        if (dentroS(X, Y) < 0) return;
        const st = a ? C.get(x, y - 1) === '#' && C.get(x, y + 1) === '#' : C.get(x - 1, y) === '#' && C.get(x + 1, y) === '#';
        if (st && C.si(0.6)) {
          C.porta(x, y, d, np === 3 ? 'S' : C.si(0.12) ? 'K' : 'D');
          np++;
        }
      });
    });
    // la sala grande: pedana, altare, colonne, bracieri
    {
      const s = sala,
        mx = s.x + s.w / 2;
      C.ret(s.x + 2, s.y, s.x + s.w - 2, s.y + 2, 'k', 5);
      C.posa('altare', floor(mx) + (s.w % 2 ? 0 : 0), s.y + 0.5, S);
      C.in('braciere', s.x + 1, s.y + 1, 0);
      C.in('braciere', s.x + s.w - 2, s.y + 1, 0);
      for (let y = s.y + 3; y < s.y + s.h - 1; y += 2)
        for (const x of [s.x + 1, s.x + s.w - 2]) C.in(C.si(0.75) ? 'colonna' : 'spezzata', x, y, 0);
      C.c.a.push(['candela', mx - 0.4, s.y + 0.5, 0], ['candela', mx + 0.5, s.y + 0.45, 0]);
    }
    ST.slice(1).forEach((s, i) => {
      const k = C.uno(['tombe', 'ossario', 'crollo', 'cristalli', 'vuota']);
      if (k === 'tombe') {
        for (let x = s.x + 1; x < s.x + s.w - 1; x += 2) C.posa('sarcofago', x + 0.5, s.y + 1, S);
        C.torcia(s.x + 1, s.y + s.h - 1, 2);
      } else if (k === 'ossario') {
        for (let q = 0; q < 4; q++) C.spargi('ossa', 1, (x, y) => dentroS(x, y) === i + 1);
        C.in('forziere', s.x, s.y, S);
        C.torcia(s.x + s.w - 1, s.y + 1, 1);
      } else if (k === 'crollo') C.spargi('macerie', 5, (x, y) => dentroS(x, y) === i + 1);
      else if (k === 'cristalli') C.spargi('cristallo', 3, (x, y) => dentroS(x, y) === i + 1);
      else C.torcia(s.x, s.y + 1, 3);
    });
    C.spargi(['ossa', 'macerie'], dim(m, 4, 7, 10), (x, y) => C.get(x, y) === 'k');
    const far =
      ST.slice(1).sort(
        (a, b) => hypot(cen(b)[0] - cen(sala)[0], cen(b)[1] - cen(sala)[1]) - hypot(cen(a)[0] - cen(sala)[0], cen(a)[1] - cen(sala)[1])
      )[0] || sala;
    C.eg = cen(far);
    C.en = [floor(sala.x + sala.w / 2), sala.y + 3];
    C.torcia(far.x + 1, far.y, 0);
    return C.finisci({celati: 1, c: {ora: 'buio', neb: 1, nome: 'Rovine e cripta'}});
  },

  fogne(z, m) {
    const [w, h] = dim(m, [20, 14], [28, 18], [34, 24]),
      C = new Cantiere(w, h, 'H', z);
    C.c.muro = '2';
    C.ret(0, 0, w, h, null, 8);
    const can = (x, y, dx, dy, l) => {
      for (let i = 0; i < l; i++, x += dx, y += dy)
        for (let k = -2; k <= 2; k++) {
          const X = x + (dy ? k : 0),
            Y = y + (dx ? k : 0);
          if (!C.c.dentro(X, Y)) continue;
          const c = C.get(X, Y);
          if ((abs(k) <= 1 && k !== 0) || k === 0) {
            if (abs(k) <= 1) {
              if (c !== 'w' && !(c === 'l' && 0)) {
                C.set(X, Y, k === 0 ? 'w' : c === 'w' ? 'w' : 'b');
                C.q(X, Y, k === 0 ? 1 : 2);
              }
            }
          } else if (c === 'H') {
            C.set(X, Y, 'l');
            C.q(X, Y, 4);
          }
        }
    };
    const y0 = C.i(floor(h * 0.35), floor(h * 0.5)),
      x0 = C.i(floor(w * 0.3), floor(w * 0.45));
    can(0, y0, 1, 0, w);
    can(x0, 0, 0, 1, h);
    if (m !== 'p') can(C.i(floor(w * 0.68), floor(w * 0.8)), y0, 0, 1, h);
    // ponti di assi, stanze di servizio, griglie
    for (let x = 3; x < w - 2; x += C.i(5, 7))
      if (abs(x - x0) > 3)
        for (let k = -1; k <= 1; k++) {
          C.set(x, y0 + k, 'p');
          C.q(x, y0 + k, 4);
        }
    for (let y = 2; y < h - 1; y += C.i(5, 6))
      if (abs(y - y0) > 3)
        for (let k = -1; k <= 1; k++) {
          C.set(x0 + k, y, 'p');
          C.q(x0 + k, y, 4);
        }
    let ns = dim(m, 2, 4, 6),
      t = 300;
    while (ns > 0 && t-- > 0) {
      const a = C.i(3, 5),
        b = C.i(3, 4),
        x = C.i(1, w - a - 1),
        y = C.i(1, h - b - 1);
      let ok = true;
      for (let j = y - 1; j <= y + b; j++) for (let i = x - 1; i <= x + a; i++) if (C.get(i, j) !== 'H') ok = false;
      if (!ok) continue;
      let f = false;
      for (let k = 0; k < 30 && !f; k++) {
        const d = C.i(0, 3),
          px = d === 1 ? x + a - 1 : d === 3 ? x : C.i(x, x + a - 1),
          py = d === 2 ? y + b - 1 : d === 0 ? y : C.i(y, y + b - 1),
          D = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0]
          ][d];
        let q = 1;
        while (q < 4 && C.get(px + D[0] * q, py + D[1] * q) === 'H') q++;
        if (q < 4 && C.get(px + D[0] * q, py + D[1] * q) === 'l') {
          C.ret(x, y, x + a, y + b, 'l', 4);
          for (let e = 1; e < q; e++) {
            C.set(px + D[0] * e, py + D[1] * e, 'l');
            C.q(px + D[0] * e, py + D[1] * e, 4);
          }
          C.porta(px, py, d, C.si(0.25) ? 'K' : 'D');
          f = true;
          ns--;
          C.in(C.uno(['forziere', 'casse', 'barile']), x + (d === 3 ? a - 1 : 0), y + (d === 0 ? b - 1 : 0), 0);
          C.spargi(['cassa', 'barile', 'sacchi', 'ossa'], 2, (i, j) => i >= x && i < x + a && j >= y && j < y + b);
          C.torcia(x + (d === 3 ? a - 1 : 1), y + (d === 0 ? b - 1 : 0), d === 0 ? 2 : 0);
        }
      }
    }
    let n = dim(m, 4, 6, 9);
    C.tutti((x, y) => {
      if (n > 0 && C.get(x, y) === 'l' && (x * 5 + y * 11 + z) % 19 === 0)
        for (const [a, b, d] of [
          [0, -1, 0],
          [0, 1, 2],
          [-1, 0, 3],
          [1, 0, 1]
        ])
          if (C.get(x + a, y + b) === 'H') {
            C.torcia(x, y, d);
            n--;
            break;
          }
    });
    C.spargi('funghi', dim(m, 3, 6, 8), (x, y) => C.get(x, y) === 'l', {j: 0.4});
    C.spargi(['macerie', 'ossa', 'barile', 'cassa'], dim(m, 5, 8, 12), (x, y) => C.get(x, y) === 'l');
    C.spargi('rete', 1, (x, y) => C.get(x, y) === 'b');
    C.eg = [1, y0 + 2];
    C.en = [w - 2, y0 - 2];
    return C.finisci({celati: 1, c: {ora: 'buio', neb: 1, nome: 'Sotto la città'}});
  },

  monti(z, m) {
    const [w, h] = dim(m, [22, 15], [30, 20], [38, 26]),
      C = new Cantiere(w, h, 'r', z),
      a = C.r() * 6,
      md = h * 0.5,
      via = x => md + sin((x / w) * 5 + a) * h * 0.15,
      ab = C.i(floor(w * 0.42), floor(w * 0.58)),
      lar = C.i(3, 4);
    C.tutti((x, y) => {
      const d = y + 0.5 - via(x + 0.5),
        l = h * 0.24 + C.rum(x, y, 4) * 3.2,
        n = C.rum(x, y, 3);
      if (d < -l) {
        C.set(x, y, '#');
        C.q(x, y, 9);
      } else if (d > l + 0.6) {
        C.set(x, y, 'v');
        C.q(x, y, 4);
      } else {
        C.set(x, y, abs(d) < 1.4 ? 'g' : n > 0.62 ? 'e' : 'r');
        const q = d < -l * 0.62 ? 6 : d < -l * 0.38 ? 5 : d > l * 0.8 ? 3 : 4;
        C.q(x, y, q);
      }
      const e = abs(x + 0.5 - ab - sin((y / h) * 4 + a) * 1.4);
      if (e < lar / 2 && C.get(x, y) !== '#') {
        C.set(x, y, 'v');
      }
    });
    // il ponte sul crepaccio
    const y0 = round(via(ab));
    C.tutti((x, y) => {
      if (C.get(x, y) === 'v' && (y === y0 || y === y0 + 1) && abs(x - ab) < lar + 2) {
        C.set(x, y, 'p');
        C.q(x, y, 4);
      }
    });
    C.tutti((x, y) => {
      if (C.get(x, y) === 'p') {
        if (C.get(x, y - 1) !== 'p') C.bordo(x, y, 0, '6');
        if (C.get(x, y + 1) !== 'p') C.bordo(x, y, 2, '6');
        C.tieni(x, y);
        C.tieni(x - 1, y);
        C.tieni(x + 1, y);
      }
    });
    const ok = (x, y) => 'rge'.includes(C.get(x, y)) && abs(y - via(x)) > 1;
    C.spargi('rupe', dim(m, 4, 7, 11), ok, {j: 0.15});
    C.spargi('sasso', dim(m, 6, 11, 16), (x, y) => 'rge'.includes(C.get(x, y)));
    C.spargi('abete', dim(m, 6, 11, 17), ok, {j: 0.15});
    C.spargi('cespuglio', dim(m, 3, 6, 9), ok);
    C.spargi('macerie', dim(m, 2, 4, 6), ok);
    C.in('falo', ab + C.uno([-1, 1]) * C.i(6, 8), round(via(ab + 7)) - 2, 0);
    C.spargi('tenda', C.si(0.5) ? 1 : 0, ok, {r: [S, E], j: 0});
    C.spargi('spezzata', 2, ok);
    C.eg = [1, floor(via(1))];
    C.en = [w - 3, floor(via(w - 3))];
    return C.finisci({c: {ora: C.uno(['giorno', 'tramonto']), meteo: C.uno(['', '', 'neve']), neb: 0, nome: 'Passo di montagna'}});
  },

  magazzino(z, m) {
    const [w, h] = dim(m, [18, 13], [26, 17], [32, 22]),
      C = new Cantiere(w, h, 'c', z),
      x0 = 1,
      y0 = 1,
      x1 = w - 1,
      y1 = h - 2;
    C.c.muro = '2';
    C.ret(x0, y0, x1, y1, 'l');
    C.stanza(x0, y0, x1, y1, '2');
    const px = C.i(floor(w * 0.4), floor(w * 0.55));
    C.porta(px, y1 - 1, 2);
    C.porta(px + 1, y1 - 1, 2);
    // l'ufficio rialzato
    const ux = x1 - C.i(5, 6),
      uy = y0 + 4;
    C.ret(ux, y0, x1, uy, 'a', 6);
    for (let y = y0; y < uy; y++) C.bordo(ux, y, 3, '4');
    for (let x = ux; x < x1; x++) C.bordo(x, uy - 1, 2, '4');
    C.bordo(ux + 2, uy - 1, 2, 'F');
    C.porta(ux, y0 + 2, 3);
    C.in('scala', ux - 1, y0 + 2, E, {f: 1});
    C.q(ux - 1, y0 + 2, 5);
    C.tieni(ux - 1, y0 + 2);
    C.tieni(ux - 2, y0 + 2);
    C.in('tavolo', ux + 3, y0 + 1, 0);
    C.c.a.push(['candela', ux + 3.5, y0 + 1.5, 0], ['sedia', ux + 3.5, y0 + 0.6, 0]);
    C.in('armadio', x1 - 1, y0, S);
    C.in('forziere', x1 - 1, uy - 1, W);
    // le file di casse, con i corridoi in mezzo
    for (let y = y0 + 1; y < y1 - 1; y += 3)
      for (let x = x0 + 1; x < x1 - 1; x++) {
        if (x >= ux - 3 && y < uy + 1) continue;
        if (abs(x - px - 0.5) < 1.6 || (x - x0) % 6 === 5 || C.si(0.12)) continue;
        C.in(C.uno(['casse', 'casse', 'cassa', 'barile', 'sacchi']), x, y, C.uno([S, E]) + (C.r() - 0.5) * 0.2);
        if (C.si(0.45)) C.in(C.uno(['cassa', 'barile', 'casse']), x, y + 1, C.uno([S, E]));
      }
    C.in('gru', px + (C.si(0.5) ? 3 : -2), floor((y0 + y1) / 2), 0);
    for (let x = x0 + 2; x < x1; x += 6) C.torcia(x, y0, 0);
    C.torcia(x0, y1 - 3, 3);
    C.torcia(x1 - 1, y1 - 3, 1);
    C.in('lanterna', px, floor((y0 + y1) / 2) + 1, 0);
    C.bordo(x0, floor(h / 2), 3, 'F');
    C.bordo(x1 - 1, floor(h / 2) + 1, 1, 'F');
    C.in('lampione', px - 1, y1, 0);
    C.spargi('carro', 1, (x, y) => C.get(x, y) === 'l' && y > y1 - 5, {r: [S], j: 0});
    C.eg = [px, y1];
    C.en = [ux - 2, uy];
    return C.finisci({c: {ora: 'notte', neb: 1, nome: 'Magazzino'}});
  },

  palazzo(z, m) {
    const [w, h] = dim(m, [19, 15], [27, 19], [34, 24]),
      C = new Cantiere(w, h, 'e', z),
      x0 = 1,
      y0 = 1,
      x1 = w - 1,
      y1 = h - 1,
      lx = floor(w * 0.3),
      rx = w - floor(w * 0.3),
      my = floor(h * 0.52);
    C.c.muro = '3';
    C.ret(x0, y0, x1, y1, 'a');
    C.stanza(x0, y0, x1, y1, '3');
    C.ret(lx, y0, rx, y1, 'm');
    for (let y = y0; y < y1; y++) {
      C.bordo(lx, y, 3, '3');
      C.bordo(rx - 1, y, 1, '3');
    }
    for (let x = x0; x < lx; x++) C.bordo(x, my - 1, 2, '3');
    for (let x = rx; x < x1; x++) C.bordo(x, my - 1, 2, '3');
    const mx = (lx + rx) / 2,
      fx = floor(mx);
    C.porta(fx, y1 - 1, 2);
    if ((rx - lx) % 2 === 0) C.porta(fx - 1, y1 - 1, 2);
    C.porta(lx, C.i(y0 + 2, my - 2), 3);
    C.porta(lx, C.i(my + 1, y1 - 2), 3);
    C.porta(rx - 1, C.i(y0 + 2, my - 2), 1);
    C.porta(rx - 1, C.i(my + 1, y1 - 2), 1, C.si(0.4) ? 'K' : 'D');
    // il salone
    C.ret(lx, y0, rx, y0 + 3, 'm', 5);
    C.posa('camino', mx, y0 + 0.5, S);
    for (let y = y0 + 4; y < y1 - 1; y += 3) {
      C.in('colonna', lx + 1, y, 0);
      C.in('colonna', rx - 2, y, 0);
    }
    for (let y = y0 + 4; y < y1 - 3; y += 2) C.c.a.push(['tappeto', mx, y + 1, E]);
    C.posa('tavolata', mx, y0 + 2 + 0.5, S);
    [-1, 0, 1].forEach(i => C.c.a.push(['candela', mx + i, y0 + 2.5, 0]));
    C.in('statua', lx + 1, y0, S);
    C.in('statua', rx - 2, y0, S);
    C.in('braciere', lx, y1 - 1, 0);
    C.in('braciere', rx - 1, y1 - 1, 0);
    // biblioteca, camera, studio, sala da pranzo
    for (let x = x0 + 1; x < lx - 1; x += 2) C.posa('scaffale', x + 1, y0 + 0.3, S, {f: 1});
    for (let x = x0; x < lx - 1; x += 1) C.occ[y0 * w + x] = 1;
    C.posa('scaffale', x0 + 2, y0 + 3.5, S);
    C.tav(lx - 2, my - 2, 2, 'sedia');
    C.torcia(x0, my - 2, 3);
    C.posa('letto', x1 - 1.5 + 0.0, y0 + 1, S);
    C.in('armadio', rx, y0, S);
    C.posa('tappeto', rx + (x1 - rx) / 2, y0 + 3.5, S);
    C.in('forziere', x1 - 1, my - 1, W);
    C.torcia(rx, my - 2, 3);
    C.posa('tavolata', x0 + 2.5, floor((my + y1) / 2) + 0.5, S);
    [0, 1, 2].forEach(i => {
      C.c.a.push(['sedia', x0 + 1.5 + i, floor((my + y1) / 2) - 0.25, 0], ['sedia', x0 + 1.5 + i, floor((my + y1) / 2) + 1.25, PI]);
    });
    C.c.a.push(['candela', x0 + 2.5, floor((my + y1) / 2) + 0.5, 0]);
    C.in('botte', x0, y1 - 1, E);
    C.tav(rx + 2, y1 - 3, 3, 'sedia');
    C.in('scaffale', x1 - 1, my, S);
    C.torcia(x1 - 1, y1 - 2, 1);
    C.torcia(x0, y1 - 2, 3);
    [
      [x0, 3, 3],
      [x0, h - 5, 3],
      [x1 - 1, 3, 1],
      [x1 - 1, h - 5, 1]
    ].forEach(([x, y, d]) => {
      if (C.c.bordo(x, y, d) === '3') C.bordo(x, y, d, 'F');
    });
    C.eg = [fx, y1 - 2];
    C.en = [fx, y0 + 3];
    return C.finisci({c: {ora: 'notte', neb: 1, nome: 'Palazzo'}});
  },

  aeronave(z, m) {
    const [w, h] = dim(m, [24, 11], [32, 13], [38, 15]),
      C = new Cantiere(w, h, 'v', z),
      my = (h - 1) / 2,
      hw = x => {
        const t = (x + 0.5) / w;
        return (h / 2 - 1.2) * (t < 0.1 ? 0.62 + t * 3.8 : t > 0.68 ? Math.pow(max(0, 1 - ((t - 0.68) / 0.32) ** 2), 0.62) : 1);
      };
    C.c.muro = '4';
    C.tutti((x, y) => {
      if (abs(y - my) <= hw(x) && x > 0 && x < w - 1) C.set(x, y, 'p');
    });
    const pp = floor(w * 0.2),
      pr = floor(w * 0.78);
    C.tutti((x, y) => {
      if (C.get(x, y) !== 'p') return;
      if (x < pp) C.q(x, y, 6);
      if (x >= pr) C.q(x, y, 5);
      [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3]
      ].forEach(([a, b, d]) => {
        if (C.get(x + a, y + b) === 'v' || !C.c.dentro(x + a, y + b)) C.bordo(x, y, d, '6');
      });
    });
    for (let y = 0; y < h; y++) if (C.get(pp, y) === 'p') C.bordo(pp - 1, y, 1, '4');
    [floor(my) - 2, floor(my) + 2 + (h % 2 ? 0 : 1)].forEach(y => {
      if (C.get(pp, y) !== 'p') return;
      C.bordo(pp - 1, y, 1, '.');
      C.in('scala', pp, y, W, {f: 1});
      C.q(pp, y, 5);
      C.tieni(pp, y);
      C.tieni(pp + 1, y);
      C.tieni(pp - 1, y);
    });
    C.in('timone', 2, floor(my), E);
    [0.38, 0.62].forEach(t => C.in('albero_nave', floor(w * t), floor(my), 0));
    C.ret(floor(w * 0.48), floor(my) - 0, floor(w * 0.48) + 2, floor(my) + 2, 'a', 4);
    C.spargi(
      ['barile', 'cassa', 'casse', 'sacchi'],
      dim(m, 6, 10, 14),
      (x, y) => C.get(x, y) === 'p' && x >= pp + 2 && x < pr && abs(y - my) > 1.4
    );
    C.spargi('rete', 2, (x, y) => C.get(x, y) === 'p' && x > pp + 1);
    [
      [1, floor(my) - 1],
      [pp + 1, floor(my)],
      [floor(w * 0.55), floor(my) - 2],
      [w - 4, floor(my)]
    ].forEach(([x, y]) => C.in('lanterna', x, y, 0));
    C.in('barca', floor(w * 0.7), floor(my) + 1, E);
    C.eg = [pp + 3, floor(my)];
    C.en = [pr, floor(my)];
    return C.finisci({specchio: 0, c: {ora: C.uno(['giorno', 'tramonto', 'notte']), neb: 0, nome: 'Ponte di aeronave'}});
  }
};
export function costruisci(tipo, o) {
  o = o || {};
  const s = (o.seme || floor(Math.random() * 1e9)) >>> 0,
    f = RICETTE[tipo] || RICETTE.piazza,
    c = f(s, o.misura || 'm');
  c.tipo = RICETTE[tipo] ? tipo : 'piazza';
  c.seme = s;
  if (o.ora) c.ora = o.ora;
  if (o.meteo != null) c.meteo = o.meteo;
  return c;
}
// un disegno piccolo in pianta, per scegliere e per quando manca il 3D
const TIN = {
  c: '#6f675a',
  l: '#8a8272',
  a: '#7d5633',
  p: '#8b8172',
  t: '#6b5136',
  e: '#4b5a2a',
  f: '#45372a',
  g: '#9b8d72',
  r: '#6f6a62',
  k: '#5e5c60',
  m: '#a79c8a',
  b: '#4c6a6e',
  w: '#24444f',
  v: '#14161f',
  ' ': '#0b0a0f',
  '#': '#2a2826',
  H: '#33291f',
  C: '#7a4431'
};
export function pianta(c, cv, px) {
  px = px || 6;
  cv.width = c.w * px;
  cv.height = c.h * px;
  const g = cv.getContext('2d');
  for (let y = 0; y < c.h; y++)
    for (let x = 0; x < c.w; x++) {
      g.fillStyle = TIN[c.P[y * c.w + x]] || '#000';
      g.fillRect(x * px, y * px, px, px);
    }
  c.a.forEach(a => {
    const K = COSE[a[0]];
    if (!K) return;
    if (K.l) {
      const G = g.createRadialGradient(a[1] * px, a[2] * px, 0, a[1] * px, a[2] * px, K.l[3] * px * 0.8);
      G.addColorStop(0, 'rgba(255,200,120,.55)');
      G.addColorStop(1, 'rgba(255,170,80,0)');
      g.fillStyle = G;
      g.fillRect(0, 0, cv.width, cv.height);
    }
  });
  c.a.forEach(a => {
    const K = COSE[a[0]];
    if (!K) return;
    const z = K.z || [0.66, 0.66];
    g.save();
    g.translate(a[1] * px, a[2] * px);
    g.rotate(-a[3]);
    g.fillStyle = /albero|abete|cespuglio|canne/.test(a[0])
      ? '#2f3d18'
      : K.l
        ? '#ffd58a'
        : K.g === 'pietra' || /sasso|rupe|macerie/.test(a[0])
          ? '#b3ab9b'
          : a[0] === 'tappeto'
            ? 'rgba(140,40,36,.7)'
            : '#3d2817';
    if (z[0] === z[1]) {
      g.beginPath();
      g.arc(0, 0, z[0] * px * (K.l ? 0.25 : /albero|abete/.test(a[0]) ? 0.8 : 0.5), 0, 7);
      g.fill();
    } else g.fillRect((-z[0] * px) / 2, (-z[1] * px) / 2, z[0] * px, z[1] * px);
    g.restore();
  });
  const li = (x, y, X, Y, k) => {
    if (k === '.') return;
    const b = BORDI[k];
    g.strokeStyle = b.porta ? (k === 'S' ? '#1a1512' : '#d79b4e') : k === 'F' ? '#9fc4d8' : b.bas ? '#9c8a68' : '#1a1512';
    g.lineWidth = b.bas ? max(1, px * 0.16) : max(1.5, px * 0.3);
    g.beginPath();
    g.moveTo(x * px, y * px);
    g.lineTo(X * px, Y * px);
    g.stroke();
  };
  for (let y = 0; y <= c.h; y++) for (let x = 0; x < c.w; x++) li(x, y, x + 1, y, c.N[y * c.w + x]);
  for (let y = 0; y < c.h; y++) for (let x = 0; x <= c.w; x++) li(x, y, x, y + 1, c.O[y * (c.w + 1) + x]);
  return cv;
}
// ---- un luogo descritto a parole: lo Scriba manda stanze, porte e cose, qui si costruisce davvero (e quello che non torna si scarta)
const NF = {
    ciottoli: 'c',
    lastre: 'l',
    assi: 'a',
    legno: 'a',
    pontile: 'p',
    terra: 't',
    erba: 'e',
    fango: 'f',
    ghiaia: 'g',
    sabbia: 'g',
    roccia: 'r',
    cripta: 'k',
    'lastre antiche': 'k',
    marmo: 'm',
    'acqua bassa': 'b',
    acqua: 'w',
    'acqua fonda': 'w',
    vuoto: 'v',
    pieno: '#',
    muratura: 'H',
    casa: 'C'
  },
  NM = {pietra: '1', mattoni: '2', intonaco: '3', legno: '4', muretto: '5', staccionata: '6'},
  NL = {nord: 0, est: 1, sud: 2, ovest: 3},
  num = (v, a, b, d) => {
    v = round(+v);
    return Number.isFinite(v) ? min(b, max(a, v)) : d;
  };
export function daDisegno(o) {
  o = o || {};
  const s = (caso(String(o.nome || '').length * 977 + floor(Math.random() * 1e8))() * 1e9) >>> 0,
    mis = ['p', 'm', 'g'].includes(o.misura) ? o.misura : 'm',
    cose = (Array.isArray(o.cose) ? o.cose : []).filter(c => c && COSE[c.cosa]).slice(0, 90),
    gi = c => ({nord: NO, sud: S, est: E, ovest: W})[c.giro] ?? null;
  let C;
  if (RICETTE[o.base]) {
    const c = costruisci(o.base, {seme: s, misura: mis});
    C = new Cantiere(c.w, c.h, 't', s);
    C.c = c;
    C.occ = c.B.slice();
    const n0 = c.a.length;
    cose.forEach(q => {
      const x = q.x == null ? null : num(q.x, 0, c.w - 1, null),
        y = q.y == null ? null : num(q.y, 0, c.h - 1, null),
        n = num(q.quante, 1, 20, 1);
      if (x != null && y != null && n === 1) {
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
          [1, 1],
          [-1, -1]
        ])
          if (C.in(q.cosa, x + a, y + b, gi(q) ?? 0)) break;
      } else C.spargi(q.cosa, n, null, {j: 0.1, r: COSE[q.cosa].z ? [S, E] : undefined});
    });
    C.eg = c.ig[0];
    C.en = c.in[0];
    C.r = () => 0.9;
    C.finisci({specchio: 0, c: {}});
    if (c.a.length < n0 * 0.5) return costruisci(o.base, {misura: mis});
  } else {
    const w = num(o.larga, 12, 40, 26),
      h = num(o.alta, 10, 30, 18);
    C = new Cantiere(w, h, NF[o.fondo] || 'l', s);
    C.c.muro = NM[o.muro] || '1';
    (Array.isArray(o.stanze) ? o.stanze : []).slice(0, 24).forEach(r => {
      const x = num(r.x, 0, w - 2, 0),
        y = num(r.y, 0, h - 2, 0),
        a = min(w - x, num(r.larga, 1, w, 4)),
        b = min(h - y, num(r.alta, 1, h, 4)),
        f = NF[r.fondo];
      C.ret(x, y, x + a, y + b, f || null, r.quota == null ? (f === 'w' || f === 'b' ? 3 : 4) : 4 + num(r.quota, -3, 5, 0));
      if (NM[r.muro]) C.stanza(x, y, x + a, y + b, NM[r.muro]);
    });
    (Array.isArray(o.porte) ? o.porte : []).slice(0, 40).forEach(p => {
      const x = num(p.x, 0, w - 1, 0),
        y = num(p.y, 0, h - 1, 0),
        d = NL[p.lato];
      if (d != null && C.c.bordo(x, y, d) !== '.')
        C.porta(x, y, d, {chiusa: 'D', aperta: 'A', chiave: 'K', segreta: 'S', finestra: 'F'}[p.tipo] || 'D');
    });
    cose.forEach(q => {
      const n = num(q.quante, 1, 20, 1);
      if (q.x != null && q.y != null && n === 1) {
        const x = num(q.x, 0, w - 1, 0),
          y = num(q.y, 0, h - 1, 0);
        if (q.cosa === 'torcia') {
          const d = [0, 1, 2, 3].find(d => BORDI[C.c.bordo(x, y, d)].s);
          if (d != null) C.torcia(x, y, d);
          return;
        }
        for (const [a, b] of [
          [0, 0],
          [1, 0],
          [0, 1],
          [-1, 0],
          [0, -1],
          [1, 1],
          [-1, -1]
        ])
          if (C.in(q.cosa, x + a, y + b, gi(q) ?? 0)) break;
      } else C.spargi(q.cosa, n, null, {j: 0.1, r: COSE[q.cosa].z ? [S, E] : undefined});
    });
    const P = (p, d) => (p && p.x != null ? [num(p.x, 0, w - 1, d[0]), num(p.y, 0, h - 1, d[1])] : d);
    C.eg = P(o.gruppo, [floor(w / 2), h - 2]);
    C.en = P(o.nemici, [floor(w / 2), 1]);
    C.r = () => 0.9;
    C.finisci({specchio: 0, c: {neb: 0}});
  }
  const c = C.c;
  c.seme = s;
  if (['giorno', 'tramonto', 'notte', 'buio'].includes(o.ora)) c.ora = o.ora;
  if (['pioggia', 'nebbia', 'neve'].includes(o.meteo)) c.meteo = o.meteo;
  else if (o.meteo === 'sereno') c.meteo = '';
  c.nome = String(o.nome || '').slice(0, 60) || c.nome || 'Un luogo';
  if (!RICETTE[o.base]) {
    c.tipo = '';
    c.te = {tutto: 'c', stanze: 'a', niente: 'f'}[o.tetto] || '';
  }
  c.neb = c.ora === 'buio' ? 1 : c.neb;
  c.cambiato();
  return c;
}
// che cosa può usare lo Scriba, a parole
export const LEGENDA = {luoghi: Object.keys(RICETTE), fondi: Object.keys(NF), muri: Object.keys(NM), cose: Object.keys(COSE)};
