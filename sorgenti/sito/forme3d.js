// le forme del diorama: dal Campo (campo.js) alla malla di triangoli. Terreno, muri tagliati a mezza altezza come in una casa di bambola, tetti, e tutte le cose.
// Una casella è un'unità; y è l'altezza. Ogni vertice porta posizione, normale (e quanto si muove al vento), coordinate del materiale, tinta (e quanto brilla), materiale, tipo e casella d'origine.
import {FONDI, BORDI, COSE, caso} from './campo.js';
const {PI, cos, sin, abs, min, max, floor, hypot, sqrt} = Math,
  TAU = PI * 2;
export const PASSO = 32,
  F_SUOLO = 1,
  F_ALTO = 2,
  F_COSA = 4,
  F_FIN = 8,
  F_MURO = 16;
const MAT = {
  legno: 12,
  muro: 9,
  mattoni: 10,
  intonaco: 11,
  tegole: 13,
  metallo: 14,
  stoffa: 15,
  foglie: 16,
  corteccia: 17,
  roccia: 8,
  lastre: 1,
  pontile: 3,
  assi: 2,
  terra: 4,
  erba: 5,
  cripta: 18,
  marmo: 19,
  ghiaia: 7,
  fango: 6,
  finestra: 20,
  arcata: 21,
  imposta: 22,
  porta: 23,
  vetrata: 24,
  rosone: 25,
  fogliame: 26,
  ramo: 27,
  fiori: 28,
  ciuffo: 29,
  rame: 30,
  paglia: 31
};
export class Malla {
  constructor(n = 1 << 14) {
    this.n = 0;
    this.cap = n;
    this.b = new ArrayBuffer(n * PASSO);
    this.viste();
    this.mat = 0;
    this.c = [1, 1, 1];
    this.em = 0;
    this.fl = 0;
    this.cx = 0;
    this.cy = 0;
    this.sw = 0;
    this.pa = 0;
    this.o = [0, 0, 0];
    this.co = 1;
    this.si = 0;
    this.k = 1;
  }
  viste() {
    this.f = new Float32Array(this.b);
    this.i8 = new Int8Array(this.b);
    this.u8 = new Uint8Array(this.b);
  }
  v(x, y, z, nx, ny, nz, u, v, s) {
    if (this.n >= this.cap) {
      this.cap *= 2;
      const b = new ArrayBuffer(this.cap * PASSO);
      new Uint8Array(b).set(this.u8);
      this.b = b;
      this.viste();
    }
    const K = this.k,
      X = x * K,
      Z = z * K,
      q = this.n * 8,
      p = this.n * PASSO;
    this.f[q] = this.o[0] + X * this.co + Z * this.si;
    this.f[q + 1] = this.o[1] + y * K;
    this.f[q + 2] = this.o[2] - X * this.si + Z * this.co;
    this.i8[p + 12] = (nx * this.co + nz * this.si) * 127;
    this.i8[p + 13] = ny * 127;
    this.i8[p + 14] = (-nx * this.si + nz * this.co) * 127;
    this.i8[p + 15] = this.pa ? this.pa * 127 : min(127, max(0, (this.sw ? this.sw * max(0, y) : 0) * 127));
    this.f[q + 4] = u;
    this.f[q + 5] = v;
    const c = this.c,
      t = (s == null ? 1 : s) * 127.5;
    this.u8[p + 24] = min(255, c[0] * t);
    this.u8[p + 25] = min(255, c[1] * t);
    this.u8[p + 26] = min(255, c[2] * t);
    this.u8[p + 27] = this.em * 255;
    this.u8[p + 28] = this.mat;
    this.u8[p + 29] = this.fl;
    this.u8[p + 30] = this.cx;
    this.u8[p + 31] = this.cy;
    this.n++;
  }
  // dove si costruisce: posizione, rotazione, scala
  a(x, y, z, r = 0, k = 1) {
    this.o = [x, y, z];
    this.co = cos(r);
    this.si = sin(r);
    this.k = k;
    return this;
  }
  m(mat, c, em) {
    this.mat = typeof mat === 'string' ? MAT[mat] : mat;
    this.c = c || [1, 1, 1];
    this.em = em || 0;
    return this;
  }
  tri(a, b, c, ua, ub, uc, s) {
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]),
      ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]),
      nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const l = hypot(nx, ny, nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    s = s || [1, 1, 1];
    this.v(...a, nx, ny, nz, ...ua, s[0]);
    this.v(...b, nx, ny, nz, ...ub, s[1]);
    this.v(...c, nx, ny, nz, ...uc, s[2]);
  }
  q(a, b, c, d, u, s) {
    const [x0, y0, x1, y1] = u || [0, 0, 1, 1];
    s = s || [1, 1, 1, 1];
    this.tri(a, b, c, [x0, y0], [x1, y0], [x1, y1], [s[0], s[1], s[2]]);
    this.tri(a, c, d, [x0, y0], [x1, y1], [x0, y1], [s[0], s[2], s[3]]);
  }
  // una scatola: x e z al centro, y in basso. o: s (materiale per unità), g (venatura in verticale), b (ombra in basso), r (rotazione), senza sotto
  box(x, y, z, w, h, d, o = {}) {
    const s = o.s || 0.8,
      b = o.b == null ? 0.62 : o.b,
      t = o.t || 1,
      r = o.r || 0,
      cr = cos(r),
      sr = sin(r),
      P = (a, q, c) => [x + a * cr + c * sr, y + q, z - a * sr + c * cr],
      W = w / 2,
      D = d / 2,
      u0 = o.u != null ? o.u : (x * 3.7 + z * 5.3) % 1,
      f = (a, bb, c, dd, l, k) => {
        const L = l * s,
          K = k * s;
        o.g ? this._qv(a, bb, c, dd, u0, L, K, [b, b, t, t]) : this.q(a, bb, c, dd, [u0, 0, u0 + L, K], [b, b, t, t]);
      };
    f(P(-W, 0, D), P(W, 0, D), P(W, h, D), P(-W, h, D), w, h);
    f(P(W, 0, -D), P(-W, 0, -D), P(-W, h, -D), P(W, h, -D), w, h);
    f(P(W, 0, D), P(W, 0, -D), P(W, h, -D), P(W, h, D), d, h);
    f(P(-W, 0, -D), P(-W, 0, D), P(-W, h, D), P(-W, h, -D), d, h);
    const T = o.cima || t;
    if (d > w) this._qv(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), u0, w * s, d * s, [T, T, T, T]);
    else this.q(P(-W, h, D), P(W, h, D), P(W, h, -D), P(-W, h, -D), [u0, 0, u0 + w * s, d * s], [T, T, T, T]);
    if (o.sotto) this.q(P(-W, 0, -D), P(W, 0, -D), P(W, 0, D), P(-W, 0, D), [0, 0, w * s, d * s], [b, b, b, b]);
  }
  _qv(a, b, c, d, u, L, K, s) {
    this.tri(a, b, c, [u, 0], [u, L], [u + K, L], [s[0], s[1], s[2]]);
    this.tri(a, c, d, [u, 0], [u + K, L], [u + K, 0], [s[0], s[2], s[3]]);
  }
  // un tronco fra due punti, per travi, rami, funi
  asta(a, b, r0, r1, n = 5, s = 0.8) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      l = hypot(...d) || 1,
      w = d.map(x => x / l),
      t = abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0],
      u = nor(cro(t, w)),
      v = cro(w, u);
    for (let i = 0; i < n; i++) {
      const A = (i / n) * TAU,
        B = ((i + 1) / n) * TAU,
        p = (c, e, r) => [
          c[0] + (u[0] * cos(e) + v[0] * sin(e)) * r,
          c[1] + (u[1] * cos(e) + v[1] * sin(e)) * r,
          c[2] + (u[2] * cos(e) + v[2] * sin(e)) * r
        ];
      this.q(p(a, A, r0), p(a, B, r0), p(b, B, r1), p(b, A, r1), [0, (i / n) * 0.25, l * s, ((i + 1) / n) * 0.25], [0.8, 0.8, 1, 1]);
    }
  }
  // al tornio: un profilo di [raggio, altezza] che gira
  tornio(P, n = 12, o = {}) {
    const x = o.x || 0,
      z = o.z || 0,
      s = o.s || 0.8,
      g = o.g;
    let v = 0;
    for (let j = 0; j < P.length - 1; j++) {
      const [r0, y0] = P[j],
        [r1, y1] = P[j + 1],
        l = hypot(r1 - r0, y1 - y0);
      if (l < 1e-6) continue;
      const ny = (r0 - r1) / l,
        nr = (y1 - y0) / l,
        s0 = o.om ? o.om(y0) : 1,
        s1 = o.om ? o.om(y1) : 1,
        U = max(r0, r1) * TAU * s;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + (o.f || 0),
          b = ((i + 1) / n) * TAU + (o.f || 0),
          ca = cos(a),
          sa = sin(a),
          cb = cos(b),
          sb = sin(b),
          u0 = (i / n) * U,
          u1 = ((i + 1) / n) * U,
          v1 = v + l * s,
          q = (r, y, c, e, u, w, k) =>
            g ? this.v(x + c * r, y, z + e * r, c * nr, ny, e * nr, w, u, k) : this.v(x + c * r, y, z + e * r, c * nr, ny, e * nr, u, w, k);
        if (r0 > 0 || 1) {
          q(r0, y0, cb, sb, u1, v, s0);
          q(r0, y0, ca, sa, u0, v, s0);
          q(r1, y1, ca, sa, u0, v1, s1);
        }
        if (r1 > 0) {
          q(r0, y0, cb, sb, u1, v, s0);
          q(r1, y1, ca, sa, u0, v1, s1);
          q(r1, y1, cb, sb, u1, v1, s1);
        }
      }
      v += l * s;
    }
  }
  disco(x, y, z, r, n = 12, s = 0.8, k = 1) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU,
        b = ((i + 1) / n) * TAU;
      this.v(x, y, z, 0, 1, 0, 0, 0, k);
      this.v(x + cos(b) * r, y, z + sin(b) * r, 0, 1, 0, cos(b) * r * s, sin(b) * r * s, k);
      this.v(x + cos(a) * r, y, z + sin(a) * r, 0, 1, 0, cos(a) * r * s, sin(a) * r * s, k);
    }
  }
  // una massa irregolare: rocce (a facce) e chiome (morbide)
  blob(x, y, z, rx, ry, rz, R, o = {}) {
    const I = ICO,
      am = o.a == null ? 0.22 : o.a,
      s = o.s || 0.6,
      ph = [R() * 9, R() * 9, R() * 9],
      P = I.v.map(([a, b, c]) => {
        const n = 1 + am * (sin(a * 3.1 + ph[0]) * 0.5 + sin(b * 4.3 + ph[1]) * 0.45 + sin(c * 3.7 + ph[2] + a * 2) * 0.55);
        let Y = b * n;
        if (o.piatto && Y < -0.45) Y = -0.45;
        return [x + a * n * rx, y + Y * ry, z + c * n * rz];
      }),
      b0 = o.b == null ? 0.55 : o.b;
    I.t.forEach(([a, b, c]) => {
      const p = [P[a], P[b], P[c]],
        e1 = p[1].map((v, i) => v - p[0][i]),
        e2 = p[2].map((v, i) => v - p[0][i]),
        n = nor(cro(e1, e2)),
        m = [abs(n[0]), abs(n[1]), abs(n[2])],
        ax = m[1] >= m[0] && m[1] >= m[2] ? 1 : m[0] > m[2] ? 0 : 2;
      p.forEach((q, i) => {
        const w = o.liscio ? nor([(q[0] - x) / rx, (q[1] - y) / ry, (q[2] - z) / rz]) : n,
          uv = ax === 1 ? [q[0], q[2]] : ax === 0 ? [q[2], q[1]] : [q[0], q[1]];
        this.v(...q, ...w, uv[0] * s, uv[1] * s, b0 + (1 - b0) * min(1, max(0, ((q[1] - y) / ry + 1) / 1.7)));
      });
    });
  }
  // fili d'erba, canne, foglie lunghe
  lame(n, r, h, w, R, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = R() * TAU,
        d = sqrt(R()) * r,
        x = cos(a) * d + (o.x || 0),
        z = sin(a) * d + (o.z || 0),
        H = h * (0.6 + R() * 0.6),
        t = R() * TAU,
        l = (o.l || 0.25) * H,
        dx = (cos(t) * w) / 2,
        dz = (sin(t) * w) / 2,
        lx = cos(t + 1.57) * l * (R() - 0.3),
        lz = sin(t + 1.57) * l * (R() - 0.3),
        y = o.y || 0,
        s = 0.75 + R() * 0.45,
        u = R();
      const A = [x - dx, y, z - dz],
        B = [x + dx, y, z + dz],
        C = [x + dx * 0.75 + lx * 0.4, y + H * 0.6, z + dz * 0.75 + lz * 0.4],
        D = [x - dx * 0.75 + lx * 0.4, y + H * 0.6, z - dz * 0.75 + lz * 0.4],
        E = [x + lx, y + H, z + lz];
      const nn = [(-dz / w) * 0.6, 0.75, (dx / w) * 0.6];
      [
        [A, 0.45],
        [B, 0.45],
        [C, s],
        [A, 0.45],
        [C, s],
        [D, s],
        [D, s],
        [C, s],
        [E, s * 1.15]
      ].forEach(([p, k]) => this.v(...p, ...nn, u + p[0] * 0.2, p[1] * 0.4, k));
    }
  }
  dati() {
    return new Uint8Array(this.b, 0, this.n * PASSO);
  }
}
const cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  nor = a => {
    const l = hypot(...a) || 1;
    return a.map(x => x / l);
  };
const ICO = (() => {
  const p = (1 + sqrt(5)) / 2,
    v = [
      [-1, p, 0],
      [1, p, 0],
      [-1, -p, 0],
      [1, -p, 0],
      [0, -1, p],
      [0, 1, p],
      [0, -1, -p],
      [0, 1, -p],
      [p, 0, -1],
      [p, 0, 1],
      [-p, 0, -1],
      [-p, 0, 1]
    ].map(nor);
  let t = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1]
  ];
  const M = {},
    mid = (a, b) => {
      const k = a < b ? `${a}_${b}` : `${b}_${a}`;
      if (M[k] == null) {
        M[k] = v.length;
        v.push(nor(v[a].map((x, i) => (x + v[b][i]) / 2)));
      }
      return M[k];
    };
  t = t.flatMap(([a, b, c]) => {
    const x = mid(a, b),
      y = mid(b, c),
      z = mid(c, a);
    return [
      [a, x, z],
      [b, y, x],
      [c, z, y],
      [x, y, z]
    ];
  });
  return {v, t};
})();

/* ---------------------------------------------------------------- le cose */
// tinte: legno scuro, medio, chiaro, grigio; ferro; ottone; corda
const L0 = [0.62, 0.56, 0.52],
  L1 = [0.85, 0.78, 0.7],
  L2 = [1.05, 0.98, 0.9],
  FE = [0.5, 0.5, 0.54],
  OT = [1.25, 0.92, 0.45],
  CO = [1.05, 0.9, 0.62],
  OS = [1.35, 1.25, 1.05];
const legato = (m, w, h, d) => {
  // una cassa di assi con la cornice
  m.m('legno', L1).box(0, 0.02, 0, w - 0.05, h - 0.04, d - 0.05, {s: 1.5});
  m.m('legno', L0);
  const t = 0.055;
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * (w / 2 - t / 2), 0, z * (d / 2 - t / 2), t, h, t, {g: 1, s: 1});
  for (const y of [0, h - t])
    for (const z of [-1, 1]) {
      m.box(0, y, z * (d / 2 - t / 2), w, t, t, {s: 1});
      m.box(z * (w / 2 - t / 2), y, 0, t, t, d, {s: 1});
    }
};
const botte = (m, r, h) => {
  m.m('legno', L1).tornio(
    [
      [r * 0.8, 0],
      [r * 0.95, h * 0.2],
      [r, h * 0.5],
      [r * 0.95, h * 0.8],
      [r * 0.8, h]
    ],
    12,
    {s: 1.6, g: 1, om: y => 0.65 + 0.35 * min(1, (y / h) * 1.6)}
  );
  m.m('legno', L0).disco(0, h - 0.03, 0, r * 0.78, 12, 1.4, 0.8);
  m.m('metallo', FE);
  for (const y of [0.14, 0.36, 0.64, 0.86])
    m.tornio(
      [
        [r * (y > 0.3 && y < 0.7 ? 1.0 : 0.93), h * y - 0.018],
        [r * (y > 0.3 && y < 0.7 ? 1.02 : 0.95), h * y],
        [r * (y > 0.3 && y < 0.7 ? 1.0 : 0.93), h * y + 0.022]
      ],
      12,
      {s: 1}
    );
};
const sacco = (m, x, z, k, R) => {
  m.m('stoffa', [1.02, 0.86, 0.62]).blob(x, 0.16 * k, z, 0.19 * k, 0.2 * k, 0.17 * k, R, {liscio: 1, s: 2, piatto: 1, a: 0.12});
  m.m('stoffa', CO).tornio(
    [
      [0.05 * k, 0.3 * k],
      [0.035 * k, 0.35 * k],
      [0.07 * k, 0.41 * k]
    ],
    6,
    {x, z, s: 2}
  );
};
const sedile = (m, sch) => {
  m.m('legno', L1);
  const h = 0.3;
  m.box(0, h, 0, 0.27, 0.035, 0.27, {s: 1.4});
  for (const x of [-0.1, 0.1]) for (const z of [-0.1, 0.1]) m.box(x, 0, z, 0.035, h, 0.035, {g: 1, s: 1});
  if (sch) {
    m.box(-0.11, h, -0.12, 0.035, 0.36, 0.035, {g: 1});
    m.box(0.11, h, -0.12, 0.035, 0.36, 0.035, {g: 1});
    m.box(0, h + 0.2, -0.12, 0.24, 0.12, 0.025, {s: 1.4});
  }
};
const tronchetto = (m, h, r, R, c) => {
  m.m('corteccia', c || [1, 1, 1]);
  const P = [[0, 0, 0]];
  for (let i = 1; i <= 4; i++) P.push([P[i - 1][0] + (R() - 0.5) * 0.14, (h * i) / 4, P[i - 1][2] + (R() - 0.5) * 0.14]);
  for (let i = 0; i < 4; i++) m.asta(P[i], P[i + 1], r * (1 - i * 0.17), r * (1 - (i + 1) * 0.17), 7, 0.9);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * TAU + R();
    m.asta([cos(a) * r * 0.5, 0.12, sin(a) * r * 0.5], [cos(a) * r * 2.1, -0.03, sin(a) * r * 2.1], r * 0.42, r * 0.1, 4);
  }
  return P[4];
};
const ruota = (m, x, y, z, r) => {
  m.m('legno', L0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU,
      b = ((i + 1) / 10) * TAU;
    m.asta([x + cos(a) * r, y + sin(a) * r, z], [x + cos(b) * r, y + sin(b) * r, z], 0.032, 0.032, 4);
    if (i % 2) m.asta([x, y, z], [x + cos(a) * r, y + sin(a) * r, z], 0.02, 0.016, 3);
  }
  m.m('metallo', FE).asta([x, y, z - 0.05], [x, y, z + 0.05], 0.05, 0.05, 6);
};
const pietre = (m, n, r, R, c, h = 0.16) => {
  m.m('roccia', c || [1, 1, 1]);
  for (let i = 0; i < n; i++) {
    const a = R() * TAU,
      d = sqrt(R()) * r,
      k = 0.5 + R() * 0.8;
    m.blob(cos(a) * d, h * 0.35 * k, sin(a) * d, h * k, h * 0.8 * k, h * k * 0.9, R, {s: 1.1});
  }
};
const libri = (m, w, y, z, R) => {
  let x = -w / 2;
  while (x < w / 2 - 0.03) {
    const t = 0.022 + R() * 0.03,
      h = 0.13 + R() * 0.07;
    if (R() < 0.88) {
      const c = [
        [0.75, 0.3, 0.24],
        [0.35, 0.42, 0.3],
        [0.3, 0.34, 0.5],
        [0.75, 0.6, 0.36],
        [0.5, 0.32, 0.2]
      ][floor(R() * 5)];
      m.m('stoffa', c).box(x + t / 2, y, z, t - 0.004, h, 0.12, {b: 0.7, s: 2});
    }
    x += t;
  }
};
// ogni cosa: m è la malla già messa al suo posto, R il caso. Le fiamme si segnano con m.fiamma
export const FARE = {
  barile: (m, R) => {
    botte(m, 0.27 + R() * 0.03, 0.62);
  },
  botte: (m, R) => {
    m.m('legno', L0);
    m.box(0, 0, -0.2, 0.8, 0.12, 0.12, {});
    m.box(0, 0, 0.2, 0.8, 0.12, 0.12, {});
    const r = 0.36;
    const n = 14,
      P = [
        [r * 0.86, -0.4],
        [r, -0.15],
        [r, 0.15],
        [r * 0.86, 0.4]
      ];
    m.m('legno', L1);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          p = (e, [q, z]) => [cos(e) * q, 0.48 + sin(e) * q, z];
        m.q(
          p(a, P[j]),
          p(b, P[j]),
          p(b, P[j + 1]),
          p(a, P[j + 1]),
          [j * 0.3, (i / n) * 2, j * 0.3 + 0.3, ((i + 1) / n) * 2],
          [0.85, 0.85, 0.85, 0.85]
        );
      }
    for (const s of [-1, 1]) {
      m.m('legno', L0);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU,
          b = ((i + 1) / n) * TAU,
          A = [cos(a) * r * 0.86, 0.48 + sin(a) * r * 0.86, s * 0.38],
          B = [cos(b) * r * 0.86, 0.48 + sin(b) * r * 0.86, s * 0.38],
          C = [0, 0.48, s * 0.38];
        s > 0
          ? m.tri(C, A, B, [0.5, 0.5], [0.5 + cos(a) * 0.5, 0.5 + sin(a) * 0.5], [0.5 + cos(b) * 0.5, 0.5 + sin(b) * 0.5])
          : m.tri(C, B, A, [0.5, 0.5], [0.5, 0.6], [0.6, 0.5]);
      }
    }
    m.m('metallo', OT).asta([0, 0.3, 0.38], [0, 0.3, 0.5], 0.03, 0.025, 5);
  },
  cassa: (m, R) => legato(m, 0.62, 0.5 + R() * 0.1, 0.62),
  casse: (m, R) => {
    legato(m, 0.84, 0.62, 0.84);
    const o = m.o,
      c = m.co,
      s = m.si,
      k = m.k;
    m.a(o[0] + (R() - 0.5) * 0.12 * k, o[1] + 0.62 * k, o[2] + (R() - 0.5) * 0.12 * k, R() * 0.8 - 0.4 + Math.atan2(s, c), k);
    legato(m, 0.6, 0.5, 0.6);
    m.o = o;
    m.co = c;
    m.si = s;
    m.k = k;
  },
  sacchi: (m, R) => {
    sacco(m, -0.18, 0.08, 1.05, R);
    sacco(m, 0.2, 0.1, 0.95, R);
    sacco(m, 0.03, -0.2, 1.1, R);
  },
  cesta: (m, R) => {
    m.m('legno', CO).tornio(
      [
        [0.2, 0],
        [0.27, 0.12],
        [0.26, 0.22],
        [0.29, 0.25]
      ],
      10,
      {s: 3}
    );
    m.m(
      'stoffa',
      [
        [1, 0.35, 0.2],
        [0.8, 0.7, 0.3],
        [0.5, 0.7, 0.3]
      ][floor(R() * 3)]
    );
    for (let i = 0; i < 7; i++)
      m.blob((R() - 0.5) * 0.3, 0.23 + R() * 0.05, (R() - 0.5) * 0.3, 0.065, 0.065, 0.065, R, {liscio: 1, a: 0.05, s: 2});
  },
  rete: (m, R) => {
    m.m('stoffa', [0.72, 0.66, 0.5]).blob(0, 0.08, 0, 0.4, 0.17, 0.34, R, {s: 5, piatto: 1, a: 0.35});
    m.m('legno', L2);
    for (let i = 0; i < 6; i++) {
      const a = i + R();
      m.blob(cos(a) * 0.3, 0.14, sin(a) * 0.27, 0.05, 0.05, 0.05, R, {a: 0.03, liscio: 1});
    }
  },
  forziere: m => {
    m.m('legno', L1).box(0, 0, 0, 0.66, 0.28, 0.42, {s: 1.6});
    m.m('legno', L0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI,
        b = ((i + 1) / 6) * PI;
      m.q(
        [0.33, 0.28 + sin(a) * 0.17, cos(a) * 0.21],
        [0.33, 0.28 + sin(b) * 0.17, cos(b) * 0.21],
        [-0.33, 0.28 + sin(b) * 0.17, cos(b) * 0.21],
        [-0.33, 0.28 + sin(a) * 0.17, cos(a) * 0.21],
        [0, i * 0.1, 0.1, i * 0.1 + 0.1]
      );
    }
    m.m('metallo', OT);
    for (const x of [-0.24, 0.24]) m.box(x, 0, 0, 0.05, 0.47, 0.45, {b: 0.8});
    m.box(0, 0.2, 0.21, 0.1, 0.13, 0.04, {b: 1});
  },
  tavolo: (m, R) => {
    m.m('legno', L1).tornio(
      [
        [0.42, 0.46],
        [0.44, 0.48],
        [0.44, 0.51],
        [0.42, 0.52]
      ],
      16,
      {s: 1.4}
    );
    m.disco(0, 0.52, 0, 0.42, 16, 1.25);
    m.m('legno', L0).tornio(
      [
        [0.2, 0],
        [0.17, 0.05],
        [0.07, 0.1],
        [0.06, 0.4],
        [0.16, 0.46]
      ],
      8,
      {s: 1.4, g: 1}
    );
    m.m('metallo', OT).tornio(
      [
        [0.05, 0.52],
        [0.045, 0.6],
        [0.055, 0.62]
      ],
      7,
      {x: 0.18 + R() * 0.05, z: 0.12}
    );
    if (R() < 0.7)
      m.tornio(
        [
          [0.05, 0.52],
          [0.045, 0.6],
          [0.055, 0.62]
        ],
        7,
        {x: -0.2, z: -0.06}
      );
    m.m('stoffa', OS).tornio(
      [
        [0, 0.522],
        [0.09, 0.53],
        [0.1, 0.545]
      ],
      10,
      {x: -0.05, z: 0.23}
    );
  },
  tavolata: (m, R) => {
    m.m('legno', L1).box(0, 0.46, 0, 2.7, 0.06, 0.72, {s: 1.1});
    m.m('legno', L0);
    for (const x of [-1.15, 1.15]) {
      m.box(x, 0, 0, 0.1, 0.46, 0.5, {g: 1});
      m.box(x, 0, 0, 0.12, 0.06, 0.66, {});
    }
    m.box(0, 0.2, 0, 2.3, 0.06, 0.07, {});
    for (const z of [-0.56, 0.56]) {
      m.m('legno', L1).box(0, 0.27, z, 2.5, 0.045, 0.2, {s: 1.2});
      m.m('legno', L0);
      for (const x of [-1, 1]) m.box(x, 0, z, 0.05, 0.27, 0.16, {g: 1});
    }
    m.m('metallo', OT);
    for (let i = 0; i < 5; i++)
      m.tornio(
        [
          [0.05, 0.52],
          [0.045, 0.6],
          [0.055, 0.62]
        ],
        7,
        {x: -1.1 + i * 0.5 + R() * 0.2, z: (R() - 0.5) * 0.45}
      );
    m.m('stoffa', OS);
    for (let i = 0; i < 4; i++)
      m.tornio(
        [
          [0, 0.522],
          [0.1, 0.53],
          [0.11, 0.545]
        ],
        10,
        {x: -0.9 + i * 0.6, z: i % 2 ? 0.2 : -0.2}
      );
  },
  sgabello: m => {
    m.m('legno', L1).tornio(
      [
        [0.15, 0.3],
        [0.16, 0.32],
        [0.15, 0.34],
        [0, 0.345]
      ],
      10,
      {s: 1.6}
    );
    m.m('legno', L0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      m.asta([cos(a) * 0.17, 0, sin(a) * 0.17], [cos(a) * 0.08, 0.31, sin(a) * 0.08], 0.022, 0.022, 4);
    }
  },
  sedia: m => sedile(m, 1),
  bancone: m => {
    m.m('legno', L1).box(0, 0, 0, 1, 0.62, 0.6, {s: 1.1, g: 1});
    m.m('legno', L2).box(0, 0.62, 0.02, 1.02, 0.06, 0.74, {s: 1});
    m.m('legno', L0).box(0, 0, 0.31, 1, 0.08, 0.05, {});
    m.box(0, 0.5, 0.31, 1, 0.05, 0.04, {});
    m.m('metallo', OT);
    m.tornio(
      [
        [0.05, 0.68],
        [0.045, 0.76],
        [0.055, 0.78]
      ],
      7,
      {x: 0.2, z: 0.1}
    );
  },
  scaffale: (m, R) => {
    m.m('legno', L0);
    const w = 1.9;
    for (const x of [-w / 2, w / 2]) m.box(x, 0, 0, 0.06, 1.25, 0.34, {g: 1});
    m.box(0, 0, -0.15, w, 1.25, 0.03, {s: 1, b: 0.4, t: 0.5});
    for (const y of [0.06, 0.36, 0.66, 0.96, 1.22]) {
      m.m('legno', L1).box(0, y, 0, w, 0.035, 0.34, {s: 1.2});
      if (y < 1.2) libri(m, w - 0.12, y + 0.035, 0.03, R);
    }
  },
  letto: m => {
    m.m('legno', L0).box(0, 0.1, 0, 0.82, 0.14, 1.75, {s: 1.2});
    for (const z of [-0.88, 0.88]) m.box(0, 0, z, 0.86, z < 0 ? 0.66 : 0.4, 0.06, {s: 1.3});
    m.m('stoffa', OS).box(0, 0.24, 0, 0.76, 0.1, 1.68, {s: 1.5});
    m.m('stoffa', [0.85, 0.28, 0.22]).box(0, 0.3, 0.24, 0.8, 0.07, 1.2, {s: 1.5});
    m.m('stoffa', [1.3, 1.25, 1.15]).blob(0, 0.38, -0.66, 0.27, 0.08, 0.15, () => 0.5, {liscio: 1, a: 0.05});
  },
  tappeto: m => {
    const f = (w, d, c, y) => {
      m.m('stoffa', c);
      m.q([-w, y, d], [w, y, d], [w, y, -d], [-w, y, -d], [0, 0, w * 2, d * 2]);
    };
    f(1.42, 0.92, [0.42, 0.12, 0.1], 0.012);
    f(1.34, 0.84, [1.1, 0.78, 0.4], 0.015);
    f(1.28, 0.78, [0.62, 0.16, 0.13], 0.018);
    f(0.8, 0.42, [1.05, 0.74, 0.38], 0.021);
    f(0.74, 0.36, [0.28, 0.12, 0.16], 0.024);
  },
  camino: m => {
    m.m('muro', [0.95, 0.9, 0.86]);
    m.box(-0.72, 0, -0.1, 0.4, 1.12, 0.7, {s: 0.55});
    m.box(0.72, 0, -0.1, 0.4, 1.12, 0.7, {s: 0.55});
    m.box(0, 0.74, -0.1, 1.05, 0.38, 0.7, {s: 0.55, b: 0.8});
    m.m('muro', [0.25, 0.2, 0.18]).box(0, 0, -0.38, 1.05, 0.74, 0.12, {s: 0.55});
    m.m('lastre', [0.7, 0.66, 0.6]).box(0, 0, 0.1, 1.9, 0.05, 1, {s: 0.4});
    m.m('legno', L0).box(0, 1.05, 0.06, 1.95, 0.09, 0.9, {s: 0.9});
    m.m('corteccia', [0.5, 0.4, 0.35]);
    m.asta([-0.28, 0.1, -0.05], [0.28, 0.12, -0.12], 0.055, 0.05, 6);
    m.asta([-0.2, 0.12, 0.05], [0.22, 0.2, -0.16], 0.05, 0.045, 6);
    m.m('corteccia', [1.6, 0.5, 0.12], 0.9).blob(0, 0.08, -0.08, 0.26, 0.06, 0.14, () => 0.4, {});
    m.fiamma(0, 0.12, -0.08, 0.5, 0);
    m.fiamma(-0.16, 0.1, -0.06, 0.34, 0);
    m.fiamma(0.17, 0.1, -0.08, 0.36, 0);
  },
  armadio: m => {
    m.m('legno', L0).box(0, 0, 0, 0.9, 1.28, 0.52, {g: 1, s: 1});
    m.m('legno', L1).box(0, 1.28, 0, 0.98, 0.07, 0.6, {});
    for (const x of [-0.21, 0.21]) m.box(x, 0.1, 0.27, 0.36, 1.05, 0.03, {g: 1, s: 1.3});
    m.m('metallo', OT);
    for (const x of [-0.05, 0.05]) m.box(x, 0.62, 0.29, 0.03, 0.09, 0.03, {b: 1});
  },
  candela: m => {
    m.m('metallo', OT).tornio(
      [
        [0.07, 0],
        [0.075, 0.015],
        [0.02, 0.03],
        [0.018, 0.06]
      ],
      8
    );
    m.m('stoffa', [1.4, 1.3, 1.05]).tornio(
      [
        [0.025, 0.05],
        [0.024, 0.17],
        [0, 0.175]
      ],
      7
    );
    m.fiamma(0, 0.17, 0, 0.13, 1);
  },
  lampione: (m, R) => {
    m.m('metallo', [0.36, 0.37, 0.4]);
    m.tornio(
      [
        [0.15, 0],
        [0.15, 0.08],
        [0.09, 0.12],
        [0.055, 0.2],
        [0.045, 0.9],
        [0.06, 0.94],
        [0.04, 0.98],
        [0.035, 1.55]
      ],
      8,
      {s: 0.8}
    );
    m.asta([0, 1.5, 0], [0.0, 1.62, 0], 0.03, 0.03, 5);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + PI / 4;
      m.asta([cos(a) * 0.08, 1.62, sin(a) * 0.08], [cos(a) * 0.12, 1.86, sin(a) * 0.12], 0.012, 0.012, 3);
    }
    m.m('stoffa', [1.8, 1.35, 0.7], 1).tornio(
      [
        [0.07, 1.63],
        [0.105, 1.85]
      ],
      4,
      {f: PI / 4}
    );
    m.m('metallo', [0.36, 0.37, 0.4]).tornio(
      [
        [0.16, 1.86],
        [0.06, 1.97],
        [0.02, 2.04],
        [0, 2.05]
      ],
      4,
      {f: PI / 4}
    );
    m.fiamma(0, 1.7, 0, 0.02, 2);
  },
  torcia: m => {
    m.m('metallo', FE).box(0, 0.66, -0.03, 0.07, 0.16, 0.05, {b: 1});
    m.m('legno', L0).asta([0, 0.68, 0], [0, 0.92, 0.12], 0.022, 0.032, 5);
    m.m('metallo', FE).tornio(
      [
        [0.03, 0.88],
        [0.055, 0.92],
        [0.05, 0.96]
      ],
      6,
      {z: 0.12}
    );
    m.fiamma(0, 0.94, 0.13, 0.3, 0);
  },
  braciere: m => {
    m.m('metallo', [0.42, 0.4, 0.42]).tornio(
      [
        [0.05, 0.3],
        [0.18, 0.36],
        [0.27, 0.5],
        [0.28, 0.53],
        [0.24, 0.52],
        [0.1, 0.44],
        [0, 0.43]
      ],
      10
    );
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * TAU;
      m.asta([cos(a) * 0.26, 0, sin(a) * 0.26], [cos(a) * 0.13, 0.42, sin(a) * 0.13], 0.02, 0.02, 4);
    }
    m.m('corteccia', [1.7, 0.5, 0.12], 1).disco(0, 0.49, 0, 0.22, 9, 2);
    m.fiamma(0, 0.48, 0, 0.46, 0);
    m.fiamma(0.08, 0.47, 0.06, 0.3, 0);
    m.fiamma(-0.09, 0.47, -0.04, 0.3, 0);
  },
  falo: (m, R) => {
    pietre(m, 0, 0, R);
    m.m('roccia', [0.9, 0.88, 0.85]);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      m.blob(cos(a) * 0.36, 0.05, sin(a) * 0.36, 0.1, 0.09, 0.09, R, {s: 1.2});
    }
    m.m('corteccia', [0.55, 0.45, 0.4]);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + 0.3;
      m.asta([cos(a) * 0.27, 0.03, sin(a) * 0.27], [cos(a + 3) * 0.05, 0.26, sin(a + 3) * 0.05], 0.045, 0.035, 5);
    }
    m.m('corteccia', [1.7, 0.5, 0.12], 1).disco(0, 0.03, 0, 0.2, 8, 2);
    m.fiamma(0, 0.08, 0, 0.62, 0);
    m.fiamma(0.1, 0.07, 0.05, 0.4, 0);
    m.fiamma(-0.1, 0.07, -0.06, 0.42, 0);
  },
  cristallo: (m, R) => {
    m.m('marmo', [0.5, 0.85, 1.5], 0.75);
    m.mat = 15;
    for (let i = 0; i < 6; i++) {
      const a = R() * TAU,
        d = i ? 0.12 + R() * 0.16 : 0,
        h = (i ? 0.25 : 0.62) + R() * 0.28,
        t = i ? 0.18 : 0.03,
        x = cos(a) * d,
        z = sin(a) * d,
        r = 0.05 + h * 0.07;
      m.asta([x, -0.02, z], [x + cos(a) * t, h * 0.75, z + sin(a) * t], r, r * 0.85, 5, 0.6);
      m.asta([x + cos(a) * t, h * 0.75, z + sin(a) * t], [x + cos(a) * t * 1.3, h, z + sin(a) * t * 1.3], r * 0.85, 0.002, 5, 0.6);
    }
  },
  funghi: (m, R) => {
    for (let i = 0; i < 7; i++) {
      const a = R() * TAU,
        d = R() * 0.3,
        h = 0.08 + R() * 0.16,
        x = cos(a) * d,
        z = sin(a) * d,
        r = 0.05 + R() * 0.06;
      m.m('stoffa', [1.1, 1.1, 1]).tornio(
        [
          [0.018, 0],
          [0.014, h]
        ],
        5,
        {x, z}
      );
      m.m('stoffa', [0.5, 1.5, 0.75], 0.7).tornio(
        [
          [r, h - 0.01],
          [r * 0.85, h + r * 0.45],
          [r * 0.4, h + r * 0.75],
          [0, h + r * 0.85]
        ],
        8,
        {x, z}
      );
    }
  },
  lanterna: m => {
    m.m('legno', L0).tornio(
      [
        [0.12, 0],
        [0.1, 0.05],
        [0.035, 0.08],
        [0.03, 1.05]
      ],
      6,
      {g: 1}
    );
    m.asta([0, 1.02, 0], [0.2, 1.08, 0], 0.02, 0.018, 4);
    m.m('metallo', FE).tornio(
      [
        [0.07, 0.96],
        [0.03, 1.03],
        [0, 1.05]
      ],
      6,
      {x: 0.2}
    );
    m.m('stoffa', [1.8, 1.3, 0.65], 1).tornio(
      [
        [0.05, 0.8],
        [0.06, 0.95]
      ],
      6,
      {x: 0.2}
    );
    m.m('metallo', FE).tornio(
      [
        [0, 0.78],
        [0.07, 0.78],
        [0.07, 0.81]
      ],
      6,
      {x: 0.2}
    );
    m.fiamma(0.2, 0.84, 0, 0.02, 2);
  },
  albero: (m, R) => {
    const h = 1.05 + R() * 0.35,
      k = 0.9 + R() * 0.35;
    m.fl |= F_ALTO;
    const p = tronchetto(m, h, 0.13 * k, R);
    m.m('corteccia');
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + R();
      m.asta([p[0] * 0.7, h * 0.72, p[2] * 0.7], [p[0] + cos(a) * 0.42 * k, h + 0.22 + R() * 0.2, p[2] + sin(a) * 0.42 * k], 0.05, 0.02, 5);
    }
    m.sw = 0.05;
    const c = [0.72 + R() * 0.35, 0.85 + R() * 0.25, 0.62 + R() * 0.2];
    for (let i = 0; i < 6; i++) {
      const a = (i / 5) * TAU + R() * 0.6,
        d = i < 5 ? 0.4 * k : 0,
        y = h + (i < 5 ? 0.28 + R() * 0.22 : 0.62);
      m.m(
        'foglie',
        c.map(x => x * (0.85 + R() * 0.3))
      ).blob(p[0] + cos(a) * d, y, p[2] + sin(a) * d, 0.46 * k, 0.37 * k, 0.46 * k, R, {liscio: 1, s: 0.55, a: 0.3, b: 0.36});
    }
    m.sw = 0;
  },
  abete: (m, R) => {
    const h = 2 + R() * 0.7,
      k = 0.85 + R() * 0.3;
    m.fl |= F_ALTO;
    m.m('corteccia').asta([0, -0.03, 0], [0, h * 0.5, 0], 0.11 * k, 0.05 * k, 6);
    m.sw = 0.045;
    const c = [0.42 + R() * 0.15, 0.62 + R() * 0.15, 0.5 + R() * 0.12];
    for (let j = 0; j < 5; j++) {
      const y = 0.32 + j * h * 0.165,
        r = (0.62 - j * 0.115) * k,
        n = 11;
      m.m(
        'foglie',
        c.map(x => x * (0.8 + j * 0.09))
      );
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + j,
          b = ((i + 1) / n) * TAU + j,
          e = (a + b) / 2,
          q = r * (0.88 + R() * 0.25),
          d = 0.1 + R() * 0.08;
        const T = [0, y + h * 0.27, 0],
          A = [cos(a) * r * 0.72, y + 0.05, sin(a) * r * 0.72],
          B = [cos(b) * r * 0.72, y + 0.05, sin(b) * r * 0.72],
          P = [cos(e) * q, y - d, sin(e) * q];
        m.tri(T, B, P, [0.5, 0], [i * 0.2 + 0.2, 0.4], [i * 0.2 + 0.1, 0.5], [1.1, 0.8, 0.55]);
        m.tri(T, P, A, [0.5, 0], [i * 0.2 + 0.1, 0.5], [i * 0.2, 0.4], [1.1, 0.55, 0.8]);
      }
    }
    m.sw = 0;
  },
  cespuglio: (m, R) => {
    m.sw = 0.05;
    const c = [0.75 + R() * 0.4, 0.9 + R() * 0.25, 0.6 + R() * 0.2];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * TAU + R(),
        d = i ? 0.2 : 0;
      m.m(
        'foglie',
        c.map(x => x * (0.8 + R() * 0.4))
      ).blob(cos(a) * d, 0.2 + R() * 0.07, sin(a) * d, 0.26, 0.25, 0.26, R, {liscio: 1, s: 0.7, a: 0.32, b: 0.35});
    }
    if (R() < 0.35) {
      m.m('stoffa', [1.5, 0.4, 0.35]);
      for (let i = 0; i < 9; i++) {
        const a = R() * TAU;
        m.blob(cos(a) * 0.3, 0.2 + R() * 0.24, sin(a) * 0.3, 0.028, 0.028, 0.028, R, {a: 0, liscio: 1});
      }
    }
    m.sw = 0;
  },
  canne: (m, R) => {
    m.sw = 0.13;
    m.m('erba', [1.05, 1.02, 0.62]).lame(26, 0.44, 0.98, 0.05, R, {l: 0.3});
    m.m('erba', [0.8, 0.95, 0.5]).lame(16, 0.46, 0.62, 0.055, R, {l: 0.45});
    m.m('corteccia', [1.05, 0.72, 0.45]);
    for (let i = 0; i < 4; i++) {
      const x = (R() - 0.5) * 0.6,
        z = (R() - 0.5) * 0.6,
        h = 0.85 + R() * 0.3;
      m.asta([x, 0, z], [x + 0.03, h, z], 0.008, 0.008, 3);
      m.asta([x + 0.03, h, z], [x + 0.035, h + 0.16, z], 0.026, 0.022, 5);
    }
    m.sw = 0;
  },
  sasso: (m, R) => {
    m.m('roccia', [1, 0.98, 0.94]).blob(0, 0.16, 0, 0.36 + R() * 0.08, 0.3 + R() * 0.1, 0.33 + R() * 0.08, R, {s: 0.7, a: 0.3});
    m.blob(0.3, 0.06, 0.2, 0.13, 0.12, 0.12, R, {s: 0.9});
  },
  rupe: (m, R) => {
    m.fl |= F_ALTO;
    m.m('roccia', [0.96, 0.95, 0.93]).blob(0, 0.5, 0, 0.44, 0.85, 0.42, R, {s: 0.6, a: 0.3});
    m.blob(0.26, 0.24, 0.18, 0.27, 0.45, 0.24, R, {s: 0.7, a: 0.3});
    m.blob(-0.28, 0.16, -0.1, 0.2, 0.3, 0.22, R, {s: 0.7});
  },
  tronco: (m, R) => {
    m.m('corteccia').asta([-1.3, 0.17, 0], [1.3, 0.19, 0.06], 0.19, 0.15, 9, 0.7);
    m.m('legno', L2);
    for (const [x, r, s] of [
      [-1.3, 0.19, -1],
      [1.3, 0.15, 1]
    ])
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          b = ((i + 1) / 9) * TAU,
          z = x > 0 ? 0.06 : 0,
          A = [x + s * 0.002, 0.18 + cos(a) * r, z + sin(a) * r],
          B = [x + s * 0.002, 0.18 + cos(b) * r, z + sin(b) * r],
          C = [x + s * 0.002, 0.18, z];
        s > 0 ? m.tri(C, A, B, [0, 0], [0.1, 0.1], [0.1, 0.2]) : m.tri(C, B, A, [0, 0], [0.1, 0.1], [0.1, 0.2]);
      }
    m.m('corteccia');
    m.asta([0.3, 0.25, 0], [0.55, 0.6, 0.25], 0.05, 0.02, 5);
    m.m('foglie', [0.8, 1, 0.55]);
    for (let i = 0; i < 5; i++) m.blob(-1 + R() * 2, 0.33, (R() - 0.5) * 0.14, 0.14, 0.05, 0.1, R, {liscio: 1});
  },
  ceppo: (m, R) => {
    m.m('corteccia').tornio(
      [
        [0.32, -0.02],
        [0.24, 0.08],
        [0.21, 0.28],
        [0.2, 0.3]
      ],
      9,
      {s: 0.9, g: 1}
    );
    m.m('legno', L2).disco(0, 0.3, 0, 0.2, 9, 1.2);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU + R();
      m.m('corteccia').asta([cos(a) * 0.16, 0.1, sin(a) * 0.16], [cos(a) * 0.42, -0.02, sin(a) * 0.42], 0.07, 0.02, 4);
    }
  },
  macerie: (m, R) => {
    pietre(m, 9, 0.42, R, [0.95, 0.93, 0.9], 0.15);
    m.m('muro', [1, 0.96, 0.9]);
    for (let i = 0; i < 3; i++) m.box((R() - 0.5) * 0.6, 0.02, (R() - 0.5) * 0.6, 0.24, 0.13, 0.16, {r: R() * 3, s: 1});
  },
  fiori: (m, R) => {
    m.sw = 0.12;
    m.m('erba', [0.9, 1, 0.6]).lame(14, 0.3, 0.17, 0.03, R);
    const c = [
      [1.5, 1.4, 0.5],
      [1.5, 0.5, 0.55],
      [0.9, 0.75, 1.6],
      [1.5, 1.5, 1.45]
    ][floor(R() * 4)];
    for (let i = 0; i < 7; i++) {
      const a = R() * TAU,
        d = R() * 0.3,
        h = 0.12 + R() * 0.1;
      m.m('stoffa', c).tornio(
        [
          [0.035, h],
          [0.02, h + 0.02],
          [0, h + 0.012]
        ],
        5,
        {x: cos(a) * d, z: sin(a) * d}
      );
    }
    m.sw = 0;
  },
  colonna: m => {
    m.fl |= F_ALTO;
    const c = [0.96, 0.94, 0.9];
    m.m('intonaco', c).box(0, 0, 0, 0.72, 0.12, 0.72, {s: 0.5});
    m.box(0, 0.12, 0, 0.62, 0.05, 0.62, {s: 0.5});
    m.tornio(
      [
        [0.29, 0.17],
        [0.31, 0.21],
        [0.29, 0.25],
        [0.245, 0.29]
      ],
      16,
      {s: 0.5}
    );
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        b = ((i + 0.5) / 12) * TAU,
        e = ((i + 1) / 12) * TAU,
        p = (t, r, y) => [cos(t) * r, y, sin(t) * r];
      m.q(p(b, 0.205, 0.29), p(a, 0.24, 0.29), p(a, 0.215, 1.3), p(b, 0.18, 1.3), [0, 0, 0.1, 0.5], [0.62, 0.95, 1, 0.7]);
      m.q(p(e, 0.24, 0.29), p(b, 0.205, 0.29), p(b, 0.18, 1.3), p(e, 0.215, 1.3), [0, 0, 0.1, 0.5], [0.95, 0.62, 0.7, 1]);
    }
    m.tornio(
      [
        [0.215, 1.3],
        [0.235, 1.33],
        [0.22, 1.36],
        [0.3, 1.44]
      ],
      16,
      {s: 0.5}
    );
    m.box(0, 1.44, 0, 0.68, 0.11, 0.68, {s: 0.5, b: 0.9});
  },
  spezzata: (m, R) => {
    m.m('intonaco', [0.9, 0.88, 0.84]).box(0, 0, 0, 0.7, 0.13, 0.7, {s: 0.5});
    m.tornio(
      [
        [0.3, 0.13],
        [0.26, 0.22],
        [0.24, 0.5]
      ],
      12,
      {s: 0.5}
    );
    m.blob(0, 0.5, 0, 0.235, 0.13, 0.235, R, {s: 0.5, a: 0.4});
    m.blob(0.4, 0.08, 0.25, 0.14, 0.12, 0.13, R, {s: 0.8});
    m.asta([-0.5, 0.13, 0.36], [0.1, 0.13, 0.5], 0.17, 0.17, 9, 0.5);
  },
  // un guardiano di pietra: mantello, elmo, scudo al braccio e spada piantata davanti
  statua: m => {
    m.fl |= F_ALTO;
    const c = [0.84, 0.85, 0.87],
      d = [0.74, 0.75, 0.78];
    m.m('intonaco', [0.88, 0.86, 0.82]).box(0, 0, 0, 0.74, 0.1, 0.74, {s: 0.5});
    m.box(0, 0.1, 0, 0.6, 0.3, 0.6, {s: 0.5});
    m.box(0, 0.4, 0, 0.68, 0.06, 0.68, {s: 0.5, b: 0.9});
    m.m('intonaco', c);
    m.tornio(
      [
        [0.2, 0.46],
        [0.19, 0.6],
        [0.15, 0.8],
        [0.125, 0.92]
      ],
      12,
      {s: 0.8, om: y => 0.7 + 0.3 * min(1, (y - 0.46) * 3)}
    );
    m.tornio(
      [
        [0.125, 0.92],
        [0.165, 1.04],
        [0.185, 1.14],
        [0.12, 1.21],
        [0.055, 1.23],
        [0.055, 1.27]
      ],
      12,
      {s: 0.8}
    );
    for (const q of [1, -1]) {
      m.blob(q * 0.185, 1.135, 0, 0.075, 0.07, 0.085, () => 0.5, {liscio: 1, a: 0});
      m.asta([q * 0.2, 1.11, 0.02], [q * 0.17, 0.93, 0.13], 0.048, 0.04, 7);
      m.asta([q * 0.17, 0.93, 0.13], [q * 0.03, 0.9, 0.25], 0.04, 0.032, 7);
    }
    m.tornio(
      [
        [0.075, 1.25],
        [0.088, 1.31],
        [0.082, 1.39],
        [0.05, 1.45],
        [0, 1.475]
      ],
      12,
      {s: 0.8}
    );
    m.m('intonaco', d);
    m.box(0, 1.3, 0.078, 0.11, 0.022, 0.02);
    m.box(0, 1.26, 0.08, 0.022, 0.1, 0.022);
    m.box(0, 1.41, -0.005, 0.018, 0.09, 0.17);
    m.asta([0, 0.47, 0.27], [0, 0.93, 0.27], 0.02, 0.024, 4);
    m.box(0, 0.9, 0.27, 0.2, 0.028, 0.035);
    m.asta([0, 0.93, 0.27], [0, 1.02, 0.27], 0.014, 0.014, 5);
    m.blob(0, 1.035, 0.27, 0.025, 0.025, 0.025, () => 0.5, {liscio: 1, a: 0});
    const S = (x, y) => [0.25 + 0.02 * x, y, x];
    m.m('intonaco', d);
    const K = [
      [0, 0.62],
      [0.11, 0.74],
      [0.13, 0.98],
      [0.12, 1.04],
      [0, 1.07],
      [-0.12, 1.04],
      [-0.13, 0.98],
      [-0.11, 0.74]
    ];
    for (let i = 0; i < 8; i++) {
      const a = K[i],
        b = K[(i + 1) % 8];
      m.tri([0.285, 0.88, 0], S(b[0], b[1]), S(a[0], a[1]), [0, 0], [0.2, 0], [0.1, 0.2], [1, 0.85, 0.85]);
      m.tri([0.215, 0.88, 0], S(a[0], a[1]), S(b[0], b[1]), [0, 0], [0.2, 0], [0.1, 0.2], [0.6, 0.6, 0.6]);
    }
    m.m('intonaco', [0.7, 0.71, 0.75]);
    m.q([-0.2, 0.47, -0.2], [0.2, 0.47, -0.2], [0.14, 1.17, -0.1], [-0.14, 1.17, -0.1], [0, 0, 0.4, 0.7], [0.7, 0.7, 1, 1]);
    m.q([0.2, 0.47, -0.2], [-0.2, 0.47, -0.2], [-0.14, 1.17, -0.1], [0.14, 1.17, -0.1], [0, 0, 0.4, 0.7], [0.6, 0.6, 0.9, 0.9]);
  },
  altare: m => {
    m.m('cripta', [1.15, 1.1, 1.05]).box(0, 0, 0, 1.55, 0.12, 0.86, {s: 0.4});
    m.box(0, 0.12, 0, 1.3, 0.42, 0.62, {s: 0.5});
    m.box(0, 0.54, 0, 1.6, 0.1, 0.86, {s: 0.4, b: 0.9});
    m.m('stoffa', [0.6, 0.14, 0.13]).box(0, 0.6, 0, 0.5, 0.045, 0.9, {s: 1.4});
    m.box(0, 0.3, 0.435, 0.5, 0.32, 0.015, {s: 1.4, b: 0.8});
    m.m('metallo', OT).tornio(
      [
        [0.07, 0.64],
        [0.02, 0.67],
        [0.02, 0.74],
        [0.07, 0.8],
        [0.08, 0.87]
      ],
      9,
      {x: -0.45}
    );
  },
  sarcofago: (m, R) => {
    m.m('cripta', [1.1, 1.07, 1.04]).box(0, 0, 0, 0.92, 0.1, 1.9, {s: 0.4});
    m.box(0, 0.1, 0, 0.8, 0.36, 1.75, {s: 0.4});
    m.box(R() < 0.4 ? 0.16 : 0, 0.46, 0, 0.9, 0.1, 1.86, {s: 0.4, r: R() < 0.4 ? 0.14 : 0});
    m.m('intonaco', [0.75, 0.75, 0.78]);
    m.blob(0, 0.6, -0.62, 0.1, 0.07, 0.12, R, {liscio: 1, a: 0.03});
    m.blob(0, 0.58, 0.05, 0.19, 0.07, 0.6, R, {liscio: 1, a: 0.05});
  },
  pozzo: m => {
    m.m('muro', [1.05, 1, 0.95]).tornio(
      [
        [0.44, 0],
        [0.44, 0.4],
        [0.47, 0.42],
        [0.47, 0.48],
        [0.34, 0.48],
        [0.33, 0.1]
      ],
      14,
      {s: 0.6}
    );
    m.m('fango', [0.2, 0.28, 0.32]).disco(0, 0.16, 0, 0.33, 14, 1);
    m.m('legno', L0);
    for (const x of [-0.4, 0.4]) m.box(x, 0.4, 0, 0.07, 0.85, 0.07, {g: 1});
    m.asta([-0.45, 1.05, 0], [0.45, 1.05, 0], 0.04, 0.04, 6);
    m.m('tegole', [1, 0.95, 0.9]);
    m.q([-0.55, 1.2, 0.38], [0.55, 1.2, 0.38], [0.55, 1.48, 0], [-0.55, 1.48, 0], [0, 0, 0.8, 0.4]);
    m.q([0.55, 1.2, -0.38], [-0.55, 1.2, -0.38], [-0.55, 1.48, 0], [0.55, 1.48, 0], [0, 0, 0.8, 0.4]);
    m.m('stoffa', CO).asta([0.05, 1.05, 0], [0.05, 0.55, 0], 0.012, 0.012, 3);
    m.m('legno', L1).tornio(
      [
        [0.07, 0.4],
        [0.09, 0.54]
      ],
      8,
      {x: 0.05, g: 1}
    );
  },
  fontana: m => {
    const c = [1.12, 1.08, 1.02];
    m.m('muro', c).tornio(
      [
        [1.42, 0],
        [1.42, 0.1],
        [1.3, 0.12],
        [1.27, 0.34],
        [1.36, 0.38],
        [1.36, 0.45],
        [1.17, 0.45],
        [1.15, 0.12]
      ],
      24,
      {s: 0.5}
    );
    m.m('muro', c).tornio(
      [
        [0.3, 0.1],
        [0.24, 0.2],
        [0.2, 0.62],
        [0.3, 0.7],
        [0.66, 0.8],
        [0.7, 0.88],
        [0.62, 0.88],
        [0.2, 0.8],
        [0.13, 0.86],
        [0.1, 1.2],
        [0.26, 1.28],
        [0.28, 1.33],
        [0.08, 1.32],
        [0.05, 1.5],
        [0, 1.53]
      ],
      16,
      {s: 0.5}
    );
    m.acqua(0, 0.34, 0, 1.18);
    m.acqua(0, 0.85, 0, 0.62);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2;
      m.getto(cos(a) * 0.62, 0.86, sin(a) * 0.62, cos(a) * 0.95, 0.34, sin(a) * 0.95);
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      m.getto(cos(a) * 0.25, 1.3, sin(a) * 0.25, cos(a) * 0.45, 0.86, sin(a) * 0.45);
    }
  },
  ossa: (m, R) => {
    m.m('intonaco', OS);
    for (let i = 0; i < 5; i++) {
      const a = R() * TAU,
        x = (R() - 0.5) * 0.5,
        z = (R() - 0.5) * 0.5;
      m.asta([x - cos(a) * 0.13, 0.025, z - sin(a) * 0.13], [x + cos(a) * 0.13, 0.03, z + sin(a) * 0.13], 0.018, 0.018, 4);
      m.blob(x + cos(a) * 0.13, 0.03, z + sin(a) * 0.13, 0.03, 0.025, 0.03, R, {a: 0});
    }
    m.blob(0.08, 0.09, 0.05, 0.085, 0.09, 0.1, R, {liscio: 1, a: 0.05, s: 1});
    m.m('fango', [0.1, 0.08, 0.07]);
    m.blob(0.05, 0.09, 0.135, 0.02, 0.022, 0.012, R, {a: 0});
    m.blob(0.115, 0.09, 0.135, 0.02, 0.022, 0.012, R, {a: 0});
  },
  lapide: (m, R) => {
    const r = (R() - 0.5) * 0.24,
      c = cos(r),
      s = sin(r),
      P = (x, y, z) => [x * c + z * s, y, z * c - x * s],
      K = [
        [-0.23, 0],
        [-0.23, 0.42],
        [-0.19, 0.54],
        [-0.1, 0.62],
        [0, 0.65],
        [0.1, 0.62],
        [0.19, 0.54],
        [0.23, 0.42],
        [0.23, 0]
      ];
    m.m('intonaco', [0.62, 0.63, 0.62]);
    m.box(0, -0.03, 0, 0.56, 0.1, 0.24, {s: 0.7, r});
    for (let i = 0; i < 8; i++) {
      const [x0, y0] = K[i],
        [x1, y1] = K[i + 1];
      m.tri(P(0, 0, 0.06), P(x1, y1, 0.06), P(x0, y0, 0.06), [0, 0], [x1, y1], [x0, y0], [0.6, 0.9, 0.9]);
      m.tri(P(0, 0, -0.06), P(x0, y0, -0.06), P(x1, y1, -0.06), [0, 0], [x0, y0], [x1, y1], [0.6, 0.9, 0.9]);
      m.q(P(x0, y0, 0.06), P(x1, y1, 0.06), P(x1, y1, -0.06), P(x0, y0, -0.06), [0, 0, 0.2, 0.2], [0.8, 0.8, 0.8, 0.8]);
    }
    m.m('intonaco', [0.34, 0.34, 0.34]);
    m.box(0, 0.36, 0.062 * c, 0.03, 0.16, 0.012, {r});
    m.box(0, 0.44, 0.062 * c, 0.12, 0.03, 0.012, {r});
    m.m('erba', [0.8, 0.95, 0.6]).lame(5, 0.2, 0.12, 0.02, R);
  },
  carro: m => {
    m.m('legno', L1).box(-0.1, 0.36, 0, 1.5, 0.07, 0.8, {s: 1});
    for (const z of [-0.4, 0.4]) m.box(-0.1, 0.43, z, 1.5, 0.24, 0.04, {s: 1.2});
    for (const x of [-0.84, 0.64]) m.box(x, 0.43, 0, 0.04, 0.24, 0.8, {s: 1.2});
    m.m('legno', L0);
    for (const z of [-0.24, 0.24]) m.asta([0.6, 0.38, z], [1.15, 0.1, z * 0.7], 0.03, 0.025, 5);
    m.asta([-0.35, 0.3, -0.5], [-0.35, 0.3, 0.5], 0.035, 0.035, 5);
    ruota(m, -0.35, 0.3, 0.48, 0.3);
    ruota(m, -0.35, 0.3, -0.48, 0.3);
    sacco(m, -0.1, 0.02, 0.01, () => 0.5);
    const o = m.o;
    m.o = [o[0], o[1] + 0.43, o[2]];
    sacco(m, -0.45, 0.12, 1, () => 0.4);
    sacco(m, -0.1, -0.12, 1, () => 0.7);
    m.m('legno', L1).box(0.32, 0, 0.05, 0.42, 0.34, 0.42, {s: 1.6, r: 0.3});
    m.o = o;
  },
  bancarella: (m, R) => {
    const c = [
      [0.8, 0.2, 0.16],
      [0.25, 0.4, 0.32],
      [0.24, 0.32, 0.55],
      [0.85, 0.6, 0.25]
    ][floor(R() * 4)];
    m.m('legno', L1).box(0, 0.4, 0.05, 1.75, 0.06, 0.72, {s: 1});
    m.m('legno', L0);
    m.box(0, 0, 0.3, 1.7, 0.4, 0.04, {g: 1, s: 1.2});
    for (const x of [-0.86, 0.86]) for (const z of [-0.36, 0.4]) m.box(x, 0, z, 0.05, z < 0 ? 1.42 : 1.2, 0.05, {g: 1});
    const n = 8;
    for (let i = 0; i < n; i++) {
      const x0 = -0.95 + (i * 1.9) / n,
        x1 = x0 + 1.9 / n;
      m.m('stoffa', i % 2 ? [1.25, 1.18, 1] : c);
      m.q([x0, 1.16, 0.56], [x1, 1.16, 0.56], [x1, 1.46, -0.44], [x0, 1.46, -0.44], [0, 0, 0.2, 0.8]);
      m.q([x1, 1.155, 0.56], [x0, 1.155, 0.56], [x0, 1.455, -0.44], [x1, 1.455, -0.44], [0, 0, 0.2, 0.8], [0.5, 0.5, 0.5, 0.5]);
      m.tri([x0, 1.16, 0.56], [(x0 + x1) / 2, 1.04, 0.57], [x1, 1.16, 0.56], [0, 0], [0.1, 0.1], [0.2, 0]);
    }
    for (let j = 0; j < 4; j++) {
      const k = [
        [1.3, 0.5, 0.2],
        [0.6, 0.9, 0.3],
        [1.3, 1.1, 0.4],
        [0.9, 0.25, 0.25]
      ][(j + floor(R() * 4)) % 4];
      m.m('stoffa', k);
      for (let i = 0; i < 7; i++)
        m.blob(-0.65 + j * 0.43 + (R() - 0.5) * 0.24, 0.5 + R() * 0.03, 0.05 + (R() - 0.5) * 0.42, 0.055, 0.055, 0.055, R, {
          a: 0.04,
          liscio: 1
        });
    }
  },
  barca: (m, R) => {
    m.m('legno', [0.95, 0.9, 0.86]);
    const n = 8,
      P = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n,
        z = (t - 0.5) * 2.75,
        b = 0.42 * Math.pow(sin(PI * min(1, max(0.02, 0.06 + t * 0.88))), 0.6),
        k = 0.1 * Math.pow(abs(t - 0.5) * 2, 2.5);
      P.push([z, b, k]);
    }
    for (let i = 0; i < n; i++) {
      const [z0, b0, k0] = P[i],
        [z1, b1, k1] = P[i + 1];
      for (const s of [-1, 1]) {
        const A = [s * b0 * 0.45, -0.1 + k0, z0],
          B = [s * b1 * 0.45, -0.1 + k1, z1],
          C = [s * b1, 0.26 + k1 * 1.3, z1],
          D = [s * b0, 0.26 + k0 * 1.3, z0];
        s > 0
          ? (m.q(B, A, D, C, [z1 * 0.7, 0, z0 * 0.7, 0.3], [0.6, 0.6, 1, 1]),
            m.q(A, B, C, D, [z0 * 0.7, 0.3, z1 * 0.7, 0.6], [0.45, 0.45, 0.8, 0.8]))
          : (m.q(A, B, C, D, [z0 * 0.7, 0, z1 * 0.7, 0.3], [0.6, 0.6, 1, 1]),
            m.q(B, A, D, C, [z1 * 0.7, 0.3, z0 * 0.7, 0.6], [0.45, 0.45, 0.8, 0.8]));
      }
      m.q(
        [-b0 * 0.45, -0.09 + k0, z0],
        [-b1 * 0.45, -0.09 + k1, z1],
        [b1 * 0.45, -0.09 + k1, z1],
        [b0 * 0.45, -0.09 + k0, z0],
        [z0 * 0.7, 0, z1 * 0.7, 0.4],
        [0.6, 0.6, 0.6, 0.6]
      );
    }
    m.m('legno', L2);
    for (const z of [-0.65, 0.1, 0.75]) m.box(0, 0.12, z, 0.74, 0.035, 0.18, {s: 1.2, sotto: 1});
    m.m('legno', L1);
    m.asta([-0.5, 0.3, -0.5], [0.35, 0.2, 0.75], 0.018, 0.018, 4);
    m.box(0.36, 0.19, 0.86, 0.12, 0.02, 0.3, {r: 0.6});
  },
  gru: m => {
    m.fl |= F_ALTO;
    m.m('legno', L0).box(0, 0, 0, 0.85, 0.12, 0.85, {});
    m.m('legno', L1);
    m.box(0, 0.12, 0, 0.15, 1.75, 0.15, {g: 1});
    m.asta([0, 1.7, 0], [0, 2.05, 1.35], 0.065, 0.05, 6);
    m.asta([0, 1.1, 0], [0, 1.92, 0.75], 0.045, 0.045, 5);
    m.m('legno', L0);
    m.asta([-0.25, 0.62, 0], [0.25, 0.62, 0], 0.14, 0.14, 8);
    m.m('stoffa', CO);
    m.asta([0, 2.03, 1.3], [0, 1.0, 1.3], 0.014, 0.014, 3);
    m.asta([0, 2, 1.28], [0, 0.7, 0.12], 0.012, 0.012, 3);
    const o = m.o;
    m.o = [o[0] + 1.3 * m.si, o[1] + 0.62, o[2] + 1.3 * m.co];
    legato(m, 0.42, 0.36, 0.42);
    m.o = o;
  },
  palo: m => {
    m.m('legno', [0.7, 0.68, 0.66]).tornio(
      [
        [0.085, -1],
        [0.085, 0.3],
        [0.075, 0.34],
        [0, 0.35]
      ],
      8,
      {g: 1, s: 1}
    );
    m.m('stoffa', CO).tornio(
      [
        [0.09, 0.12],
        [0.115, 0.15],
        [0.115, 0.2],
        [0.09, 0.23]
      ],
      8,
      {s: 3}
    );
  },
  albero_nave: m => {
    m.fl |= F_ALTO;
    m.m('legno', L1).tornio(
      [
        [0.2, 0],
        [0.17, 0.1],
        [0.13, 0.2],
        [0.1, 2.9]
      ],
      9,
      {g: 1, s: 0.7}
    );
    m.m('metallo', FE).tornio(
      [
        [0.19, 0.12],
        [0.2, 0.17],
        [0.19, 0.22]
      ],
      9
    );
    m.m('legno', L0);
    m.asta([0, 2.35, -1.5], [0, 2.35, 1.5], 0.05, 0.05, 6);
    m.m('stoffa', [1.2, 1.12, 0.95]);
    m.asta([0, 2.24, -1.35], [0, 2.24, 1.35], 0.1, 0.1, 7, 1);
    m.m('stoffa', CO);
    for (const s of [-1, 1]) {
      m.asta([0, 2.8, 0], [0.35, 0.1, s * 1.9], 0.012, 0.012, 3);
      m.asta([0, 2.8, 0], [-0.35, 0.1, s * 1.9], 0.012, 0.012, 3);
    }
  },
  timone: m => {
    m.m('legno', L0).box(0, 0, 0, 0.2, 0.52, 0.3, {g: 1});
    m.m('legno', L1);
    const y = 0.68,
      x = 0.13;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU,
        b = ((i + 1) / 10) * TAU;
      m.asta([x, y + cos(a) * 0.24, sin(a) * 0.24], [x, y + cos(b) * 0.24, sin(b) * 0.24], 0.025, 0.025, 4);
      if (i % 2) m.asta([x, y, 0], [x, y + cos(a) * 0.35, sin(a) * 0.35], 0.015, 0.018, 4);
    }
    m.m('metallo', OT).asta([x - 0.05, y, 0], [x + 0.05, y, 0], 0.05, 0.05, 7);
  },
  scala: (m, R, K) => {
    const h = (K && K.h) || 0.5,
      n = 3;
    m.m(K && K.mat != null ? K.mat : 'legno', K && K.mat != null ? [1.05, 1.02, 0.98] : L1);
    for (let i = 0; i < n; i++) m.box(0, 0, 0.5 - (i + 0.5) / n, 0.86, (h * (i + 1)) / n - 0.005, 1 / n + 0.01, {s: 0.9});
  },
  // la tenda: teli a strisce che si imbarcano sotto il loro peso, il lembo aperto, i pali e i tiranti coi picchetti
  tenda: (m, R) => {
    m.fl |= F_ALTO;
    const a = 0.88,
      l = 0.92,
      h = 1.26,
      P = [
        [a, 0],
        [a * 0.62, h * 0.33],
        [a * 0.3, h * 0.66],
        [0, h]
      ],
      n = 5,
      T = [
        [0.86, 0.74, 0.54],
        [1.04, 0.94, 0.74]
      ],
      k = floor(R() * 3),
      B = [
        [0.62, 0.3, 0.22],
        [0.34, 0.42, 0.5],
        [0.42, 0.46, 0.28]
      ][k];
    for (const s of [1, -1])
      for (let i = 0; i < n; i++) {
        const z0 = -l + (i / n) * 2 * l,
          z1 = -l + ((i + 1) / n) * 2 * l;
        m.m('stoffa', i % 2 ? T[1] : i === 0 || i === n - 1 ? B : T[0]);
        for (let j = 0; j < 3; j++) {
          const [x0, y0] = P[j],
            [x1, y1] = P[j + 1],
            A = [s * x0, y0, z0],
            C = [s * x0, y0, z1],
            D = [s * x1, y1, z1],
            E = [s * x1, y1, z0],
            o = [0.62 + j * 0.13, 0.62 + j * 0.13, 0.75 + j * 0.13, 0.75 + j * 0.13];
          if (s > 0) m.q(C, A, E, D, [z1, j * 0.5, z0, j * 0.5 + 0.5], o);
          else m.q(A, C, D, E, [z0, j * 0.5, z1, j * 0.5 + 0.5], o);
        }
      }
    for (const s of [1, -1]) {
      const z = s * l;
      m.m('stoffa', [0.13, 0.11, 0.1]);
      m.tri([-0.36 * s, 0, z * 0.985], [0.36 * s, 0, z * 0.985], [0, h * 0.86, z * 0.985], [0, 0], [1, 0], [0.5, 1]);
      m.m('stoffa', T[0]);
      for (const q of [1, -1]) {
        const X = [q * a, 0, z],
          Y = [q * a * 0.62, h * 0.33, z],
          Z = [q * a * 0.3, h * 0.66, z],
          W = [0, h, z],
          I = s > 0 ? [q * 0.36, 0, z] : [q * 0.05, 0, z],
          f = (u, v, w) =>
            q * s > 0
              ? m.tri(u, v, w, [u[0], u[1]], [v[0], v[1]], [w[0], w[1]], [0.6, 0.7, 0.9])
              : m.tri(v, u, w, [v[0], v[1]], [u[0], u[1]], [w[0], w[1]], [0.7, 0.6, 0.9]);
        f(I, X, Y);
        f(I, Y, Z);
        f(I, Z, W);
      }
      m.m('legno', L0).asta([0, 0, z * 1.02], [0, h + 0.13, z * 1.02], 0.028, 0.022, 6);
      m.m('legno', [0.95, 0.88, 0.72]);
      for (const q of [1, -1]) {
        const p = [q * (a + 0.02), 0, z * 1.06];
        m.asta([0, h + 0.05, z * 1.02], p, 0.007, 0.007, 3);
        m.asta([p[0], -0.02, p[2]], [p[0] + q * 0.02, 0.07, p[2]], 0.018, 0.014, 4);
      }
    }
    m.m('legno', L0).asta([0, h + 0.015, -l * 1.05], [0, h + 0.015, l * 1.05], 0.024, 0.024, 6);
  },
  panca: m => {
    m.m('legno', L1).box(0, 0.28, 0, 1.6, 0.05, 0.32, {s: 1.1});
    m.m('muro', [1, 0.96, 0.9]);
    for (const x of [-0.6, 0.6]) m.box(x, 0, 0, 0.14, 0.28, 0.28, {s: 0.8});
  }
};
// da che altezza parte la cosa appoggiata su un tavolo, e quali stanno attaccate a terra
const SOPRA = {candela: 1};

/* ---------------------------------------------------------------- il terreno e i muri */
export const LIV = 0.25;
const NOISE = (() => {
  const R = caso(77),
    T = Float32Array.from({length: 1024}, () => R());
  return (x, y) => {
    const X = floor(x),
      Y = floor(y),
      u = x - X,
      v = y - Y,
      g = (a, b) => T[(((a * 157 + b * 311) % 1024) + 1024) % 1024],
      q = t => t * t * (3 - 2 * t);
    const a = g(X, Y) + (g(X + 1, Y) - g(X, Y)) * q(u),
      b = g(X, Y + 1) + (g(X + 1, Y + 1) - g(X, Y + 1)) * q(u);
    return a + (b - a) * q(v);
  };
})();
export const rumore = NOISE;
// l'altezza del terreno in ogni punto, morbida dove il fondo è naturale
export function terreno(C) {
  const w = C.w,
    h = C.h,
    nat = (x, y) => C.dentro(x, y) && !!C.f(x, y).nat,
    A = new Float32Array(w * h * 4),
    K = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const q = C.Q[y * w + x],
        n = nat(x, y) || C.P[y * w + x] === '#';
      for (let c = 0; c < 4; c++) {
        const cx = x + (c & 1),
          cy = y + (c >> 1);
        let s = q,
          k = 1,
          tutte = 1;
        if (n)
          for (const [a, b] of [
            [cx - 1, cy - 1],
            [cx, cy - 1],
            [cx - 1, cy],
            [cx, cy]
          ]) {
            if (a === x && b === y) continue;
            if (!nat(a, b) && !(C.P[y * w + x] === '#' && C.dentro(a, b) && C.P[b * w + a] === '#')) {
              if (C.dentro(a, b)) tutte = 0;
              continue;
            }
            const Q = C.Q[b * w + a];
            if (abs(Q - q) <= 1) {
              s += Q;
              k++;
            } else tutte = 0;
          }
        A[(y * w + x) * 4 + c] = (s / k - 4) * LIV;
        K[(y * w + x) * 4 + c] = n && tutte ? 1 : 0;
      }
    }
  const alt = (x, z) => {
    const X = min(w - 1, max(0, floor(x))),
      Y = min(h - 1, max(0, floor(z))),
      u = min(1, max(0, x - X)),
      v = min(1, max(0, z - Y)),
      i = (Y * w + X) * 4,
      m = (a, b, c, d) => (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v,
      y = m(A[i], A[i + 1], A[i + 2], A[i + 3]),
      k = m(K[i], K[i + 1], K[i + 2], K[i + 3]);
    return y + (k ? (NOISE(x * 1.7, z * 1.7) - 0.5) * (C.P[Y * w + X] === '#' ? 0.5 : C.P[Y * w + X] === 'r' ? 0.22 : 0.13) * k : 0);
  };
  return {A, K, alt};
}
// i pontili sopra l'acqua o nel vuoto: sotto c'è altro
function sospesi(C) {
  const w = C.w,
    h = C.h,
    S = new Uint8Array(w * h),
    q = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (C.P[y * w + x] === 'p')
        for (const [a, b] of [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0]
        ]) {
          const f = C.dentro(x + a, y + b) && C.f(x + a, y + b);
          if (f && (f.acqua || f.vuoto) && !S[y * w + x]) {
            S[y * w + x] = f.acqua ? 1 : 2;
            q.push([x, y]);
          }
        }
  while (q.length) {
    const [x, y] = q.shift();
    for (const [a, b] of [
      [0, 1],
      [1, 0],
      [0, -1],
      [-1, 0]
    ]) {
      const X = x + a,
        Y = y + b;
      if (C.dentro(X, Y) && C.P[Y * w + X] === 'p' && !S[Y * w + X]) {
        S[Y * w + X] = S[y * w + x];
        q.push([X, Y]);
      }
    }
  }
  return S;
}
let HM = 1.08;
const SP = 0.17; // altezza e spessore dei muri: sopra un disegno del master i muri sono bassi, per non coprirlo
export function costruisciMalla(C) {
  HM = C.mb ? 0.46 : 1.08;
  const m = new Malla(1 << 16),
    w = C.w,
    h = C.h,
    T = terreno(C),
    So = sospesi(C),
    R = caso((C.seme || 1) + 5),
    out = {fiamme: [], acque: [], getti: [], porte: [], camini: []},
    BA = -1.15,
    nave = C.tipo === 'aeronave';
  m.fiamma = (x, y, z, k, t) => {
    const K = m.k,
      X = x * K,
      Z = z * K;
    out.fiamme.push([m.o[0] + X * m.co + Z * m.si, m.o[1] + y * K, m.o[2] - X * m.si + Z * m.co, k, t, m.cx, m.cy]);
  };
  m.acqua = (x, y, z, r) => out.acque.push([m.o[0] + x, m.o[1] + y, m.o[2] + z, r]);
  m.getto = (a, b, c, d, e, f) => out.getti.push([m.o[0] + a, m.o[1] + b, m.o[2] + c, m.o[0] + d, m.o[1] + e, m.o[2] + f]);
  const f = (x, y) => (C.dentro(x, y) ? C.P[y * w + x] : ''),
    al = T.alt,
    ang = (x, y, c) => al(x + (c & 1 ? 0.9999 : 0.0001), y + (c >> 1 ? 0.9999 : 0.0001));
  // ---- i piani
  m.a(0, 0, 0);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = f(x, y),
        F = FONDI[c];
      m.cx = x;
      m.cy = y;
      if (F.vuoto || F.nulla || c === 'C') continue;
      const i = y * w + x,
        n = F.nat || c === '#' ? (c === '#' ? 2 : 3) : 1,
        ms = c === '#' || c === 'H';
      m.fl = ms ? F_MURO | F_ALTO : F_SUOLO;
      m.m(ms ? (c === '#' ? 8 : 9) : F.m, ms ? (c === '#' ? [0.5, 0.49, 0.5] : [0.34, 0.31, 0.3]) : [1, 1, 1]);
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const P = (p, q) => {
              const X = x + p / n,
                Z = y + q / n,
                Y = al(min(x + 0.9999, max(x + 0.0001, X)), min(y + 0.9999, max(y + 0.0001, Z)));
              return [X, Y, Z];
            },
            N = (p, q) => {
              if (n === 1) return [0, 1, 0];
              const X = x + p / n,
                Z = y + q / n,
                e = 0.12,
                d1 = al(X + e, Z) - al(X - e, Z),
                d2 = al(X, Z + e) - al(X, Z - e);
              return abs(d1) > 0.3 || abs(d2) > 0.3 ? [0, 1, 0] : nor([-d1 / (2 * e), 1, -d2 / (2 * e)]);
            };
          const Q = [P(a, b + 1), P(a + 1, b + 1), P(a + 1, b), P(a, b)],
            M = [N(a, b + 1), N(a + 1, b + 1), N(a + 1, b), N(a, b)];
          for (const k of [0, 1, 2, 0, 2, 3]) m.v(...Q[k], ...M[k], Q[k][0] * 0.25, Q[k][2] * 0.25, 1);
        }
      // i fianchi: dove il vicino è più basso, e intorno a tutto il diorama
      const pont = So[i],
        V = [
          [0, -1, 1, 0],
          [1, 0, 3, 1],
          [0, 1, 2, 3],
          [-1, 0, 0, 2]
        ];
      V.forEach(([dx, dy, ca, cb], d) => {
        const X = x + dx,
          Y = y + dy,
          g = f(X, Y),
          G = FONDI[g] || FONDI[' '],
          A = [x + (ca & 1), ang(x, y, ca), y + (ca >> 1)],
          B = [x + (cb & 1), ang(x, y, cb), y + (cb >> 1)],
          bordoM = !C.dentro(X, Y) || G.vuoto;
        let ya, yb;
        if (g === 'C' && !G.vuoto && C.dentro(X, Y)) return;
        if (bordoM) {
          ya = yb = BA;
        } else {
          ya = ang(X, Y, [3, 2, 1, 3][0] * 0 + OPP[d][0]);
          yb = ang(X, Y, OPP[d][1]);
        }
        if (A[1] - ya < 0.012 && B[1] - yb < 0.012) return;
        const mt =
            c === '#'
              ? 8
              : c === 'H'
                ? C.muro === '2'
                  ? 10
                  : 9
                : c === 'p'
                  ? 12
                  : F.nat
                    ? bordoM
                      ? 4
                      : c === 'g' || c === 'b' || c === 'w'
                        ? 7
                        : c === 'r'
                          ? 8
                          : 4
                    : c === 'a'
                      ? 12
                      : 9,
          cl = c === '#' ? [0.92, 0.9, 0.88] : F.nat ? [0.8, 0.76, 0.72] : [0.92, 0.88, 0.84];
        m.m(mt, cl);
        const fl = m.fl;
        m.fl = ms ? F_MURO : 0;
        const U = d % 2 ? [A[2], B[2]] : [A[0], B[0]],
          us = mt === 9 || mt === 10 ? 0.5 : mt === 12 ? 0.6 : 0.25;
        if (pont && !nave) {
          const g0 = 0.14;
          m.q([A[0], A[1] - g0, A[2]], [B[0], B[1] - g0, B[2]], B, A, [U[0] * us, 0, U[1] * us, g0 * us], [0.7, 0.7, 1, 1]);
        } else if (nave && bordoM) {
          // lo scafo si stringe verso il basso
          const y2 = -1.7,
            I = (p, t) => [p[0] + (w / 2 - p[0]) * 0.02 * t - dx * 0.12 * t * t, 0, p[2] + (h / 2 - p[2]) * 0.11 * t];
          let pr = [A, B];
          for (let j = 1; j <= 4; j++) {
            const t = (j / 4) * 2.4,
              yy = A[1] + ((y2 - A[1]) * j) / 4,
              a2 = I(A, t),
              b2 = I(B, t);
            a2[1] = yy;
            b2[1] = yy;
            m.q(
              a2,
              b2,
              pr[1],
              pr[0],
              [U[0] * 0.5, j * 0.22, U[1] * 0.5, j * 0.22 - 0.22],
              [1 - j * 0.17, 1 - j * 0.17, 1.15 - j * 0.17, 1.15 - j * 0.17]
            );
            pr = [a2, b2];
          }
        } else {
          const s0 = bordoM ? 0.28 : 0.6,
            H = max(A[1] - ya, B[1] - yb);
          if (bordoM && H > 0.5) {
            // strati di terra e roccia, come una fetta
            const y1 = A[1] - 0.18,
              y1b = B[1] - 0.18;
            m.q([A[0], y1, A[2]], [B[0], y1b, B[2]], B, A, [U[0] * us, 0, U[1] * us, 0.18 * us], [0.8, 0.8, 1, 1]);
            if ('rg#'.includes(c)) m.m(8, [0.86, 0.82, 0.78]);
            else m.m(4, [0.7, 0.62, 0.56]);
            m.q(
              [A[0], -0.62, A[2]],
              [B[0], -0.62, B[2]],
              [B[0], y1b, B[2]],
              [A[0], y1, A[2]],
              [U[0] * 0.25, 0, U[1] * 0.25, 0.2],
              [0.62, 0.62, 0.95, 0.95]
            );
            m.m(8, [0.72, 0.68, 0.66]);
            m.q(
              [A[0], ya, A[2]],
              [B[0], yb, B[2]],
              [B[0], -0.62, B[2]],
              [A[0], -0.62, A[2]],
              [U[0] * 0.3, 0, U[1] * 0.3, 0.16],
              [0.35, 0.35, 0.8, 0.8]
            );
          } else m.q([A[0], ya, A[2]], [B[0], yb, B[2]], B, A, [U[0] * us, 0, U[1] * us, H * us], [s0, s0, 1, 1]);
        }
        m.fl = fl;
      });
      if (pont === 1 && !nave && (x + y) % 2 === 0) {
        m.m(12, [0.55, 0.52, 0.5]);
        const fl = m.fl;
        m.fl = 0;
        for (const [a, b] of [
          [0.08, 0.08],
          [0.92, 0.92]
        ])
          m.box(x + a, -0.95, y + b, 0.1, al(x + 0.5, y + 0.5) + 0.93, 0.1, {g: 1, s: 0.8});
        m.fl = fl;
      }
    }
  // ---- l'acqua: a ogni specchio il suo livello; si allarga sotto le rive
  const LV = new Float32Array(w * h).fill(-9),
    vis = new Uint8Array(w * h),
    bagn = (x, y) => C.dentro(x, y) && (C.f(x, y).acqua || So[y * w + x] === 1);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (vis[y * w + x] || !bagn(x, y)) continue;
      const q = [[x, y]],
        l = [];
      vis[y * w + x] = 1;
      let mx = 0;
      while (q.length) {
        const [a, b] = q.pop();
        l.push(b * w + a);
        if (C.f(a, b).acqua) mx = max(mx, C.Q[b * w + a]);
        for (const [c, d] of [
          [0, 1],
          [1, 0],
          [0, -1],
          [-1, 0]
        ])
          if (bagn(a + c, b + d) && !vis[(b + d) * w + a + c]) {
            vis[(b + d) * w + a + c] = 1;
            q.push([a + c, b + d]);
          }
      }
      const v = (mx - 4) * LIV + 0.1;
      l.forEach(i => {
        LV[i] = v;
      });
    }
  const W = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let v = LV[y * w + x];
      if (v < -8) {
        if (!C.f(x, y).nat) continue;
        for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (C.dentro(x + a, y + b)) v = max(v, LV[(y + b) * w + x + a]);
        if (v < -8 || v < al(x + 0.5, y + 0.5) - 0.4) continue;
      }
      const n = 3,
        fo = (X, Z) => {
          const a = min(w - 1, floor(X)),
            b = min(h - 1, floor(Z));
          return So[b * w + a] ? 0.8 : v - al(X, Z);
        };
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const P = (p, q) => {
            const X = x + p / n,
              Z = y + q / n;
            return [X, v, Z, fo(min(x + 0.999, max(x + 0.001, X)), min(y + 0.999, max(y + 0.001, Z)))];
          };
          const Q = [P(a, b + 1), P(a + 1, b + 1), P(a + 1, b), P(a, b)];
          for (const k of [0, 1, 2, 0, 2, 3]) W.push(...Q[k]);
        }
      // il bordo d'acqua sul taglio del diorama
      [
        [0, -1, 1, 0, 0, 0],
        [1, 0, 1, 1, 1, 0],
        [0, 1, 0, 1, 1, 1],
        [-1, 0, 0, 0, 0, 1]
      ].forEach(([dx, dy, a, b, c, d]) => {
        if (C.dentro(x + dx, y + dy) || !bagn(x, y)) return;
        const A = [x + a, v, y + b, 2],
          B = [x + c, v, y + d, 2],
          yb = al(x + 0.5, y + 0.5);
        [[A[0], yb, A[2], 3], [B[0], yb, B[2], 3], B, [A[0], yb, A[2], 3], B, A].forEach(p => W.push(...p));
      });
    }
  out.acqua = new Float32Array(W);
  out.livello = (x, y) => (C.dentro(x, y) && LV[y * w + x] > -8 ? LV[y * w + x] : null);
  // ---- le case: rettangoli di tetto
  const cas = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (f(x, y) !== 'C' || cas[y * w + x]) continue;
      let W2 = 1;
      while (W2 < 6 && f(x + W2, y) === 'C' && !cas[y * w + x + W2]) W2++;
      let H2 = 1;
      fu: while (H2 < 6 && y + H2 < h) {
        for (let a = 0; a < W2; a++) if (f(x + a, y + H2) !== 'C' || cas[(y + H2) * w + x + a]) break fu;
        H2++;
      }
      for (let b = 0; b < H2; b++) for (let a = 0; a < W2; a++) cas[(y + b) * w + x + a] = 1;
      casa(m, C, x, y, W2, H2, R, out, f, al);
    }
  // ---- i muri sui bordi
  const lungo = (x, y, d) => (d ? C.O[y * (w + 1) + x] : C.N[y * w + x]),
    Qm = (x, y, d) => {
      const a = d ? [x - 1, y] : [x, y - 1],
        b = [x, y],
        q = [a, b].filter(([X, Y]) => C.dentro(X, Y) && !C.f(X, Y).vuoto && !C.f(X, Y).nulla).map(([X, Y]) => al(X + 0.5, Y + 0.5));
      return q.length ? [min(...q), max(...q)] : [0, 0];
    };
  for (let d = 0; d < 2; d++)
    for (let y = 0; y < (d ? h : h + 1); y++)
      for (let x = 0; x < (d ? w + 1 : w); x++) {
        const k = lungo(x, y, d);
        if (k === '.') continue;
        const [lo, hi] = Qm(x, y, d);
        m.cx = min(w - 1, x);
        m.cy = min(h - 1, y);
        tratto(m, C, x, y, d, k, lo, hi, lungo, out, R);
      }
  // i pilastri agli angoli, dove i muri si incontrano
  for (let y = 0; y <= h; y++)
    for (let x = 0; x <= w; x++) {
      const A = [
          x > 0 ? lungo(x - 1, y, 0) : '.',
          x < w ? lungo(x, y, 0) : '.',
          y > 0 ? lungo(x, y - 1, 1) : '.',
          y < h ? lungo(x, y, 1) : '.'
        ],
        mu = A.filter(k => k !== '.' && !BORDI[k].bas);
      if (!mu.length) continue;
      const dr = mu.length === 2 && ((A[0] !== '.' && A[1] !== '.') || (A[2] !== '.' && A[3] !== '.')) && !mu.some(k => BORDI[k].porta);
      const s = mu.find(k => '1234'.includes(k)) || C.muro,
        q = [];
      for (const [a, b] of [
        [x - 1, y - 1],
        [x, y - 1],
        [x - 1, y],
        [x, y]
      ])
        if (C.dentro(a, b) && !C.f(a, b).vuoto && !C.f(a, b).nulla) q.push(al(a + 0.5, b + 0.5));
      if (!q.length) continue;
      const lo = min(...q),
        hi = max(...q);
      m.cx = min(w - 1, x);
      m.cy = min(h - 1, y);
      m.fl = F_MURO | F_ALTO;
      m.a(0, 0, 0);
      if (dr && s !== '3') continue;
      if (s === '3') {
        m.m('legno', [0.55, 0.48, 0.42]).box(x, lo, y, 0.2, hi - lo + HM + 0.02, 0.2, {g: 1, s: 0.8, cima: 0.5});
      } else {
        m.m(STILE[s], [1, 0.97, 0.93]).box(x, lo, y, SP + 0.1, hi - lo + HM + 0.03, SP + 0.1, {s: 0.5, cima: 0.28});
      }
    }
  // ---- le cose
  C.a.forEach((a, j) => {
    const K = COSE[a[0]],
      g = FARE[a[0]];
    if (!g) return;
    const X = a[1],
      Z = a[2],
      x = min(w - 1, floor(X)),
      y = min(h - 1, floor(Z));
    m.cx = x;
    m.cy = y;
    m.fl = F_COSA;
    let Y = al(X, Z);
    const lv = out.livello(x, y);
    if (a[0] === 'barca') Y = (lv == null ? Y : lv) + 0.06;
    else if (K.g === 'luci' && SOPRA[a[0]]) {
      const t = C.a.find(
        b => /^(tavolo|tavolata|bancone|altare)$/.test(b[0]) && hypot(b[1] - X, b[2] - Z) < (b[0] === 'tavolata' ? 1.5 : 0.62)
      );
      if (t) Y = al(t[1], t[2]) + {tavolo: 0.52, tavolata: 0.52, bancone: 0.68, altare: 0.64}[t[0]];
    } else if (a[0] === 'palo') Y = lv != null ? max(lv, Y) : Y;
    const RR = caso((C.seme || 1) * 31 + j * 977 + 7);
    m.a(X, Y, Z, a[3] || 0, 1);
    let KK = null;
    if (a[0] === 'scala') {
      // sale verso la casella più alta che le sta vicino
      let b = null;
      [
        [0, -1, PI],
        [1, 0, PI / 2],
        [0, 1, 0],
        [-1, 0, -PI / 2]
      ].forEach(([dx, dy, r]) => {
        if (C.dentro(x + dx, y + dy)) {
          const q = C.quota(x + dx, y + dy);
          if (!C.f(x + dx, y + dy).x && (!b || q > b.q)) b = {q, r};
        }
      });
      const bas = min(
        ...[
          [0, -1],
          [1, 0],
          [0, 1],
          [-1, 0]
        ]
          .filter(([a2, b2]) => C.dentro(x + a2, y + b2) && !C.f(x + a2, y + b2).x)
          .map(([a2, b2]) => C.quota(x + a2, y + b2))
      );
      KK = {h: max(0.12, (b ? b.q : Y) - bas), mat: C.muro === '1' ? 1 : null};
      m.a(x + 0.5, bas, y + 0.5, b ? b.r + PI : 0, 1);
    }
    g(m, RR, KK);
    m.sw = 0;
    m.em = 0;
  });
  // ciuffi d'erba e sassolini, sparsi dove la terra è nuda
  m.fl = F_COSA;
  const G = caso((C.seme || 1) + 99);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const c = f(x, y);
      m.cx = x;
      m.cy = y;
      if (c === 'e' && G() < 0.62) {
        m.a(x + G(), 0, y + G());
        m.o[1] = al(m.o[0], m.o[2]) - 0.01;
        m.sw = 0.16;
        m.m('erba', [0.95 + G() * 0.3, 1.02, 0.72]).lame(9, 0.2, 0.17, 0.026, G);
        m.sw = 0;
      } else if ('tgrf'.includes(c) && G() < 0.3) {
        m.a(x + G(), 0, y + G());
        m.o[1] = al(m.o[0], m.o[2]);
        m.m('roccia', [1, 0.96, 0.9]).blob(0, 0.015, 0, 0.05 + G() * 0.05, 0.04, 0.05 + G() * 0.04, G, {s: 1});
      } else if (c === 'c' && G() < 0.05) {
        m.a(x + G(), al(x + 0.5, y + 0.5), y + G());
        m.sw = 0.16;
        m.m('erba', [0.8, 0.95, 0.6]).lame(6, 0.1, 0.11, 0.02, G);
        m.sw = 0;
      }
    }
  out.malla = m;
  out.alt = (x, z) => {
    return al(x, z);
  };
  out.So = So;
  return out;
}
const OPP = [
  [3, 2],
  [2, 0],
  [0, 1],
  [1, 3]
];
const STILE = {1: 9, 2: 10, 3: 11, 4: 12};
function tratto(m, C, x, y, d, k, lo, hi, lungo, out, R) {
  const B = BORDI[k],
    s = '1234'.includes(k) ? k : C.muro,
    st = STILE[s] || 9,
    H = hi - lo + HM,
    u = (d ? y : x) * 0.5,
    cl = s === '3' ? [1, 0.98, 0.94] : [1, 0.97, 0.93],
    BX = (a, yy, w, hh, t, o) => (d ? m.box(x, lo + yy, y + 0.5 + a, t, hh, w, o) : m.box(x + 0.5 + a, lo + yy, y, w, hh, t, o));
  m.a(0, 0, 0);
  m.fl = F_MURO | F_ALTO;
  if (k === '5') {
    m.fl = F_MURO;
    m.m(9, [1.02, 0.98, 0.92]);
    BX(0, -0.05, 1.02, hi - lo + 0.44, 0.24, {s: 0.5, u});
    m.m(1, [1.1, 1.05, 0.98]);
    BX(0, hi - lo + 0.38, 1.06, 0.08, 0.32, {s: 0.5, u, b: 0.9});
    return;
  }
  if (k === '6') {
    m.fl = F_MURO;
    const g = hi - lo;
    m.m('legno', [0.88, 0.82, 0.76]);
    for (const a of [-0.5, 0]) {
      BX(a, -0.02, 0.075, g + 0.55, 0.075, {g: 1, s: 0.8});
    }
    for (const yy of [0.2, 0.4]) BX(0, g + yy, 1, 0.055, 0.04, {s: 0.8});
    m.m('legno', [1.02, 0.95, 0.88]);
    BX(0, g + 0.52, 1.04, 0.05, 0.1, {s: 0.8, b: 0.9});
    return;
  }
  if (B.porta && k !== 'S') {
    m.m('legno', [0.55, 0.47, 0.4]);
    BX(-0.46, 0, 0.1, H, SP + 0.07, {g: 1, s: 0.8, cima: 0.5});
    BX(0.46, 0, 0.1, H, SP + 0.07, {g: 1, s: 0.8, cima: 0.5});
    BX(0, H - 0.13, 1, 0.13, SP + 0.05, {s: 0.8, cima: 0.4, b: 0.9, sotto: 1});
    out.porte.push({x, y, d, k, h: hi - lo + HM - 0.15, lo, s});
    return;
  }
  if (k === 'F' && HM > 1) {
    m.m(st, cl);
    BX(0, 0, 1, hi - lo + 0.42, SP, {s: 0.5, u});
    m.m(st, cl);
    BX(0, H - 0.12, 1, 0.12, SP, {s: 0.5, u, cima: 0.28, b: 0.9, sotto: 1});
    m.m('legno', [0.6, 0.52, 0.45]);
    BX(-0.47, hi - lo + 0.42, 0.08, HM - 0.54, SP + 0.03, {g: 1});
    BX(0.47, hi - lo + 0.42, 0.08, HM - 0.54, SP + 0.03, {g: 1});
    BX(0, hi - lo + 0.4, 1.02, 0.05, SP + 0.1, {});
    BX(0, hi - lo + 0.45, 0.03, HM - 0.57, 0.04, {g: 1});
    BX(0, hi - lo + 0.68, 0.9, 0.03, 0.04, {});
    m.fl = F_MURO | F_ALTO | F_FIN;
    m.m('stoffa', [1.0, 0.85, 0.6], 0.8);
    BX(0, hi - lo + 0.45, 0.88, HM - 0.57, 0.02, {s: 0.5, b: 1});
    return;
  }
  m.m(st, cl);
  BX(0, 0, 1, H, SP, {s: 0.5, u, cima: 0.28});
  if (s === '3') {
    m.m('legno', [0.55, 0.48, 0.42]);
    BX(0, hi - lo + HM - 0.1, 1.0, 0.1, SP + 0.06, {s: 0.8, cima: 0.42, b: 0.9});
    BX(0, hi - lo, 1.0, 0.09, SP + 0.05, {s: 0.8});
    if ((d ? y : x) % 2) BX(-0.5, hi - lo, 0.09, HM, SP + 0.05, {g: 1, s: 0.8, cima: 0.42});
  }
}
function casa(m, C, x, y, W, H, R, out, f, al) {
  const q = C.Q[y * C.w + x],
    eg = (q - 4) * LIV + R() * 0.16,
    lung = W >= H,
    cx = x + W / 2,
    cz = y + H / 2,
    ov = 0.13,
    tet = min(W, H) * 0.3 + 0.12,
    st = [
      [11, [1, 0.95, 0.86]],
      [11, [0.95, 0.82, 0.7]],
      [9, [1, 0.97, 0.92]],
      [10, [1, 1, 1]],
      [11, [0.86, 0.86, 0.84]]
    ][floor(R() * 5)],
    ct = [0.85 + R() * 0.25, 0.85 + R() * 0.2, 0.85 + R() * 0.2];
  m.a(0, 0, 0);
  m.cx = min(C.w - 1, floor(cx));
  m.cy = min(C.h - 1, floor(cz));
  m.fl = F_MURO | F_ALTO;
  const BA = -1.15,
    o = 0.03,
    X0 = x + o,
    X1 = x + W - o,
    Z0 = y + o,
    Z1 = y + H - o;
  // le pareti, che scendono fino in fondo dove il diorama è tagliato
  const lato = (a, b, n, dentro) => {
    const y0 = dentro ? -0.02 : BA,
      L = hypot(b[0] - a[0], b[1] - a[1]);
    m.m(st[0], st[1]);
    m.q([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], eg, b[1]], [a[0], eg, a[1]], [0, 0, L * 0.5, (eg - y0) * 0.5], [0.5, 0.5, 1, 1]);
    if (!dentro) return;
    const nx = n[0] * 0.02,
      nz = n[1] * 0.02,
      P = (t, yy, k = 1) => [a[0] + (b[0] - a[0]) * t + nx * k, yy, a[1] + (b[1] - a[1]) * t + nz * k],
      tr = (t0, t1, y1, y2, k) => m.q(P(t0, y1, k), P(t1, y1, k), P(t1, y2, k), P(t0, y2, k), [0, 0, (t1 - t0) * L * 0.8, (y2 - y1) * 0.8]);
    if (st[0] === 11) {
      m.m('legno', [0.52, 0.45, 0.4]);
      tr(0, 0.07 / L, 0, eg);
      tr(1 - 0.07 / L, 1, 0, eg);
      tr(0, 1, eg * 0.5 - 0.03, eg * 0.5 + 0.03);
    }
    for (let i = 0; i < floor(L); i++) {
      if (R() < 0.32) continue;
      const t = (i + 0.5) / L,
        ww = 0.13 / L;
      m.m('legno', [0.4, 0.34, 0.3]);
      tr(t - ww - 0.03 / L, t + ww + 0.03 / L, eg * 0.56, eg * 0.9, 1.3);
      m.fl = F_MURO | F_ALTO | F_FIN;
      m.m('stoffa', [1.1, 0.85, 0.5], R() < 0.6 ? 0.95 : 0.18);
      tr(t - ww, t + ww, eg * 0.6, eg * 0.87, 1.7);
      m.fl = F_MURO | F_ALTO;
    }
    if (L > 1.5 && R() < 0.7) {
      const t = (floor(R() * floor(L)) + 0.5) / L;
      m.m('legno', [0.45, 0.36, 0.3]);
      tr(t - 0.17 / L, t + 0.17 / L, 0, eg * 0.5, 2);
    }
  };

  lato([X0, Z1], [X1, Z1], [0, 1], y + H < C.h);
  lato([X1, Z0], [X0, Z0], [0, -1], y > 0);
  lato([X1, Z1], [X1, Z0], [1, 0], x + W < C.w);
  lato([X0, Z0], [X0, Z1], [-1, 0], x > 0);
  // il tetto a due falde, con i timpani
  const e = eg - 0.05,
    t = eg + tet;
  m.m('tegole', ct);
  if (lung) {
    const a = X0 - ov * 0.6,
      b = X1 + ov * 0.6;
    m.q([a, e, Z1 + ov], [b, e, Z1 + ov], [b, t, cz], [a, t, cz], [0, 0, (b - a) * 0.4, 0.4 * (H / 2 + 0.2)], [0.85, 0.85, 1.1, 1.1]);
    m.q([b, e, Z0 - ov], [a, e, Z0 - ov], [a, t, cz], [b, t, cz], [0, 0, (b - a) * 0.4, 0.4 * (H / 2 + 0.2)], [0.85, 0.85, 1.1, 1.1]);
    m.m(st[0], st[1]);
    m.tri([X1, eg, Z1], [X1, eg, Z0], [X1, t - 0.05, cz], [0, 0], [H * 0.5, 0], [H * 0.25, 0.3]);
    m.tri([X0, eg, Z0], [X0, eg, Z1], [X0, t - 0.05, cz], [0, 0], [H * 0.5, 0], [H * 0.25, 0.3]);
    m.m('legno', [0.5, 0.42, 0.36]);
    m.asta([a, t + 0.01, cz], [b, t + 0.01, cz], 0.045, 0.045, 5);
  } else {
    const a = Z0 - ov * 0.6,
      b = Z1 + ov * 0.6;
    m.q([X1 + ov, e, b], [X1 + ov, e, a], [cx, t, a], [cx, t, b], [0, 0, (b - a) * 0.4, 0.4 * (W / 2 + 0.2)], [0.85, 0.85, 1.1, 1.1]);
    m.q([X0 - ov, e, a], [X0 - ov, e, b], [cx, t, b], [cx, t, a], [0, 0, (b - a) * 0.4, 0.4 * (W / 2 + 0.2)], [0.85, 0.85, 1.1, 1.1]);
    m.m(st[0], st[1]);
    m.tri([X0, eg, Z1], [X1, eg, Z1], [cx, t - 0.05, Z1], [0, 0], [W * 0.5, 0], [W * 0.25, 0.3]);
    m.tri([X1, eg, Z0], [X0, eg, Z0], [cx, t - 0.05, Z0], [0, 0], [W * 0.5, 0], [W * 0.25, 0.3]);
    m.m('legno', [0.5, 0.42, 0.36]);
    m.asta([cx, t + 0.01, a], [cx, t + 0.01, b], 0.045, 0.045, 5);
  }
  if (W * H > 3 && R() < 0.75) {
    const a = lung ? x + 0.5 + R() * (W - 1) : cx + (R() < 0.5 ? -1 : 1) * W * 0.2,
      b = lung ? cz + (R() < 0.5 ? -1 : 1) * H * 0.2 : y + 0.5 + R() * (H - 1);
    m.m('mattoni', [0.95, 0.9, 0.86]).box(a, eg, b, 0.24, tet + 0.16, 0.24, {s: 0.7, cima: 0.3});
    out.camini.push([a, eg + tet + 0.18, b]);
  }
}
// l'anta di una porta: gira sul cardine
export function anta(s, h) {
  const m = new Malla(400);
  m.fl = F_MURO | F_ALTO;
  m.a(0, 0, 0);
  m.m('legno', [0.86, 0.72, 0.6]).box(0.42, 0, 0, 0.84, h, 0.07, {g: 1, s: 1.1});
  m.m('metallo', FE);
  for (const y of [h * 0.2, h * 0.75]) m.box(0.36, y, 0, 0.68, 0.05, 0.09, {b: 1});
  m.m('metallo', OT).box(0.74, h * 0.48, 0, 0.05, 0.05, 0.15, {b: 1});
  return m;
}
// la base di una miniatura
export function base() {
  const m = new Malla(2000);
  m.m('metallo', [1, 1, 1]).tornio(
    [
      [0.44, 0],
      [0.45, 0.03],
      [0.43, 0.06],
      [0.4, 0.075]
    ],
    24,
    {s: 0.6}
  );
  m.m('roccia', [0.55, 0.52, 0.5]).disco(0, 0.075, 0, 0.4, 24, 0.6);
  return m;
}
