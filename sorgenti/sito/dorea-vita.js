// Dorea che vive: davanti a ogni segnalino le cose giuste per quel posto (l'insegna, i tavoli della locanda, l'incudine del fabbro…),
// e in giro la gente, i carri, le barche, i gabbiani. Tutto si aggiunge sopra la città di dorea.js senza rifarla.
// Sono decorazioni inventate dall'app: non dicono niente che il segnalino non dica già.
import {Malla, FARE, F_ALTO, F_COSA, F_FIN} from './forme3d.js';
import {W, H, alt, davanti, casaA, pezzi} from './dorea.js';
const {PI, sin, cos, abs, min, max, floor, ceil, round, hypot, atan2} = Math,
  TAU = PI * 2,
  {DATI, dentro, lati, verso, allarga, centro, caso, poligono, panno, tutti, riva, sulPonte} = pezzi;
const F_TINTA = 32,
  LE = [0.62, 0.56, 0.52],
  LC = [1, 0.92, 0.82],
  FE = [0.5, 0.5, 0.54],
  OR = [1.3, 0.95, 0.42],
  BI = [1.35, 1.3, 1.18];

/* ---------------------------------------------------------------- disegni in rilievo per le insegne */
// una sagoma piatta: P in ordine antiorario, a stella attorno al centro
function sagoma(m, P, z, cx, cy) {
  const n = P.length;
  let x = 0,
    y = 0;
  if (cx == null) {
    P.forEach(p => {
      x += p[0] / n;
      y += p[1] / n;
    });
  } else {
    x = cx;
    y = cy;
  }
  for (let i = 0; i < n; i++) {
    const a = P[i],
      b = P[(i + 1) % n];
    m.tri([x, y, z], [a[0], a[1], z], [b[0], b[1], z], [0.5, 0.5], [a[0], a[1]], [b[0], b[1]]);
    m.tri([x, y, -z], [b[0], b[1], -z], [a[0], a[1], -z], [0.5, 0.5], [b[0], b[1]], [a[0], a[1]]);
  }
}
const tondo = (m, x, y, rx, ry, z, n = 12) =>
    sagoma(
      m,
      [...Array(n).keys()].map(i => [x + cos((i / n) * TAU) * rx, y + sin((i / n) * TAU) * (ry || rx)]),
      z,
      x,
      y
    ),
  ret = (m, x, y, w, h, z) =>
    sagoma(
      m,
      [
        [x - w / 2, y - h / 2],
        [x + w / 2, y - h / 2],
        [x + w / 2, y + h / 2],
        [x - w / 2, y + h / 2]
      ],
      z
    );
const riga = (m, L, r, z) => {
    for (let i = 1; i < L.length; i++)
      for (const s of z ? [z, -z] : [0]) m.asta([L[i - 1][0], L[i - 1][1], s], [L[i][0], L[i][1], s], r, r, 4);
  },
  arco = (x, y, r, a, b, n = 8) =>
    [...Array(n + 1).keys()].map(i => {
      const t = a + ((b - a) * i) / n;
      return [x + cos(t) * r, y + sin(t) * r];
    });
const Z = 0.05,
  co = (m, c, e) => m.m('stoffa', c, e || 0.22);
const SIMB = {
  locanda: m => {
    co(m, [1.35, 0.8, 0.25]);
    ret(m, -0.05, -0.05, 0.36, 0.42, Z);
    riga(m, arco(0.16, -0.05, 0.12, -1.3, 1.3, 6), 0.03, Z);
    co(m, BI);
    for (const x of [-0.19, -0.05, 0.09]) tondo(m, x, 0.19, 0.09, 0.08, Z + 0.012, 8);
  },
  negozio: m => {
    co(m, [1.2, 0.85, 0.45]);
    sagoma(
      m,
      [
        [-0.26, -0.25],
        [0.26, -0.25],
        [0.3, 0],
        [0.12, 0.14],
        [0.17, 0.3],
        [-0.17, 0.3],
        [-0.12, 0.14],
        [-0.3, 0]
      ],
      Z
    );
    co(m, [0.5, 0.25, 0.12]);
    riga(
      m,
      [
        [-0.13, 0.14],
        [0.13, 0.14]
      ],
      0.03,
      Z
    );
  },
  bottega: m => {
    co(m, [1, 0.72, 0.42]);
    riga(
      m,
      [
        [-0.22, -0.27],
        [0.12, 0.12]
      ],
      0.045,
      Z
    );
    co(m, [0.85, 0.88, 0.95]);
    sagoma(
      m,
      [
        [0.02, 0.22],
        [0.24, 0.0],
        [0.34, 0.1],
        [0.12, 0.32]
      ],
      Z
    );
  },
  fabbro: m => {
    co(m, [0.9, 0.93, 1.02]);
    sagoma(
      m,
      [
        [-0.34, 0.2],
        [-0.16, 0.05],
        [-0.08, -0.1],
        [0.1, -0.1],
        [0.18, 0.05],
        [0.32, 0.08],
        [0.32, 0.22]
      ],
      Z,
      0,
      0.1
    );
    ret(m, 0.02, -0.18, 0.36, 0.14, Z);
  },
  legno: m => {
    co(m, [1.2, 0.72, 0.35]);
    sagoma(
      m,
      [
        [0.1, -0.05],
        [0.33, -0.05],
        [0.33, 0.2],
        [0.1, 0.2]
      ],
      Z
    );
    co(m, [0.92, 0.95, 1]);
    const P = [[0.12, 0.17]];
    for (let i = 0; i <= 7; i++) P.push([0.1 - i * 0.07, 0.02 - (i % 2 ? 0.07 : 0) - i * 0.012]);
    P.push([-0.4, 0.08]);
    sagoma(m, P, Z, -0.08, 0.07);
  },
  cantiere: m => {
    co(m, [1.15, 0.68, 0.34]);
    sagoma(
      m,
      [
        [-0.34, -0.1],
        [-0.22, -0.28],
        [0.22, -0.28],
        [0.34, -0.1]
      ],
      Z
    );
    co(m, BI);
    sagoma(
      m,
      [
        [-0.02, -0.05],
        [-0.02, 0.34],
        [-0.28, -0.05]
      ],
      Z
    );
    sagoma(
      m,
      [
        [0.04, -0.05],
        [0.26, -0.05],
        [0.04, 0.26]
      ],
      Z
    );
  },
  molo: m => {
    co(m, [0.85, 0.9, 1]);
    riga(
      m,
      [
        [0, -0.28],
        [0, 0.2]
      ],
      0.035,
      Z
    );
    riga(m, arco(0, 0.27, 0.075, 0, TAU, 8), 0.026, Z);
    riga(
      m,
      [
        [-0.14, 0.1],
        [0.14, 0.1]
      ],
      0.03,
      Z
    );
    riga(m, arco(0, -0.02, 0.27, -PI * 0.95, -PI * 0.05, 8), 0.036, Z);
  },
  pesce: m => {
    co(m, [0.6, 0.86, 1.15]);
    sagoma(
      m,
      [
        [-0.12, -0.0],
        [0.04, -0.15],
        [0.24, -0.1],
        [0.34, 0],
        [0.24, 0.1],
        [0.04, 0.15]
      ],
      Z
    );
    sagoma(
      m,
      [
        [-0.1, 0],
        [-0.34, -0.15],
        [-0.27, 0],
        [-0.34, 0.15]
      ].reverse(),
      Z,
      -0.24,
      0
    );
    co(m, [0.05, 0.05, 0.08]);
    tondo(m, 0.22, 0.03, 0.025, 0.025, Z + 0.01, 6);
  },
  stalla: m => {
    co(m, [1, 1.02, 1.08]);
    riga(m, arco(0, 0.02, 0.22, -PI * 0.3, PI * 1.3, 10), 0.055, Z);
  },
  forno: m => {
    co(m, [1.3, 0.78, 0.32]);
    tondo(m, 0, 0, 0.34, 0.17, Z, 14);
    co(m, [1.4, 1.15, 0.7]);
    for (const x of [-0.17, 0, 0.17])
      riga(
        m,
        [
          [x - 0.05, -0.08],
          [x + 0.05, 0.09]
        ],
        0.022,
        Z + 0.01
      );
  },
  macello: m => {
    co(m, [0.92, 0.95, 1.02]);
    sagoma(
      m,
      [
        [-0.3, -0.08],
        [0.12, -0.08],
        [0.12, 0.22],
        [-0.3, 0.22]
      ],
      Z
    );
    co(m, [0.7, 0.36, 0.2]);
    riga(
      m,
      [
        [0.1, 0.16],
        [0.34, 0.16]
      ],
      0.045,
      Z
    );
  },
  erbe: m => {
    co(m, [0.45, 1.2, 0.5]);
    tondo(m, 0, -0.1, 0.21, 0.19, Z, 12);
    co(m, [0.8, 0.95, 0.9]);
    ret(m, 0, 0.13, 0.1, 0.14, Z);
    co(m, [0.9, 0.55, 0.28]);
    ret(m, 0, 0.24, 0.13, 0.07, Z + 0.01);
  },
  magia: m => {
    co(m, [0.8, 0.55, 1.6], 0.5);
    sagoma(
      m,
      [...Array(10).keys()].map(i => {
        const r = i % 2 ? 0.13 : 0.33,
          a = PI / 2 + (i / 10) * TAU;
        return [cos(a) * r, sin(a) * r];
      }),
      Z,
      0,
      0
    );
  },
  sarto: m => {
    co(m, [0.95, 0.98, 1.05]);
    riga(
      m,
      [
        [-0.12, -0.05],
        [0.16, 0.3]
      ],
      0.03,
      Z
    );
    riga(
      m,
      [
        [0.12, -0.05],
        [-0.16, 0.3]
      ],
      0.03,
      Z
    );
    riga(m, arco(-0.15, -0.15, 0.09, 0, TAU, 8), 0.03, Z);
    riga(m, arco(0.15, -0.15, 0.09, 0, TAU, 8), 0.03, Z);
  },
  libri: m => {
    co(m, [1.35, 1.28, 1.05]);
    sagoma(
      m,
      [
        [-0.33, -0.14],
        [0, -0.2],
        [0, 0.16],
        [-0.33, 0.22]
      ],
      Z
    );
    sagoma(
      m,
      [
        [0, -0.2],
        [0.33, -0.14],
        [0.33, 0.22],
        [0, 0.16]
      ],
      Z
    );
    co(m, [0.6, 0.2, 0.16]);
    riga(
      m,
      [
        [0, -0.2],
        [0, 0.17]
      ],
      0.026,
      Z
    );
  },
  soldi: m => {
    co(m, OR);
    tondo(m, -0.09, -0.06, 0.19, 0.19, Z, 14);
    co(m, [1.5, 1.15, 0.55]);
    tondo(m, 0.12, 0.08, 0.19, 0.19, Z + 0.02, 14);
    co(m, [0.8, 0.5, 0.16]);
    tondo(m, 0.12, 0.08, 0.1, 0.1, Z + 0.03, 10);
  },
  teatro: m => {
    co(m, BI);
    sagoma(
      m,
      [
        [-0.24, 0.24],
        [-0.2, -0.1],
        [0, -0.28],
        [0.2, -0.1],
        [0.24, 0.24]
      ],
      Z,
      0,
      0.04
    );
    co(m, [0.08, 0.06, 0.1]);
    tondo(m, -0.1, 0.08, 0.05, 0.03, Z + 0.012, 7);
    tondo(m, 0.1, 0.08, 0.05, 0.03, Z + 0.012, 7);
    riga(m, arco(0, -0.03, 0.1, -PI * 0.9, -PI * 0.1, 5), 0.018, Z + 0.01);
  },
  tempio: m => {
    co(m, OR, 0.4);
    tondo(m, 0, 0, 0.17, 0.17, Z, 14);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      riga(
        m,
        [
          [cos(a) * 0.22, sin(a) * 0.22],
          [cos(a) * 0.34, sin(a) * 0.34]
        ],
        0.028,
        Z
      );
    }
  },
  cimitero: m => {
    co(m, [0.85, 0.88, 0.92]);
    sagoma(m, [[-0.19, -0.25], [0.19, -0.25], ...arco(0, 0.08, 0.19, 0, PI, 7)], Z, 0, 0);
  },
  guardia: m => {
    co(m, [0.3, 0.42, 0.85]);
    sagoma(
      m,
      [
        [0, -0.34],
        [0.24, -0.12],
        [0.27, 0.25],
        [0, 0.32],
        [-0.27, 0.25],
        [-0.24, -0.12]
      ],
      Z
    );
    co(m, OR);
    ret(m, 0, -0.06, 0.2, 0.2, Z + 0.012);
    for (const x of [-0.085, 0, 0.085]) ret(m, x, 0.075, 0.05, 0.07, Z + 0.012);
    co(m, [0.12, 0.14, 0.24]);
    ret(m, 0, -0.11, 0.07, 0.1, Z + 0.02);
  },
  campi: m => {
    co(m, [1.35, 1.05, 0.4]);
    riga(
      m,
      [
        [0, -0.3],
        [0, 0.25]
      ],
      0.022,
      Z
    );
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) tondo(m, s * 0.08, -0.02 + i * 0.1, 0.07, 0.045, Z, 7);
    tondo(m, 0, 0.33, 0.04, 0.07, Z, 7);
  },
  servizi: m => {
    co(m, OR);
    riga(m, arco(0, 0.17, 0.1, 0, TAU, 8), 0.036, Z);
    riga(
      m,
      [
        [0, 0.08],
        [0, -0.28]
      ],
      0.036,
      Z
    );
    riga(
      m,
      [
        [0, -0.25],
        [0.12, -0.25]
      ],
      0.034,
      Z
    );
    riga(
      m,
      [
        [0, -0.14],
        [0.1, -0.14]
      ],
      0.034,
      Z
    );
  }
};
SIMB.porta = SIMB.guardia;

/* ---------------------------------------------------------------- dove si mette la roba */
// dove c'è già un muro: una pianta a punti, fatta una volta sola
let PIENO = null;
const QP = 8;
function pieno() {
  if (PIENO) return PIENO;
  const w = W * QP,
    h = H * QP,
    B = new Uint8Array(w * h),
    riempi = P => {
      const x0 = max(0, floor(min(...P.map(p => p[0])) * QP)),
        x1 = min(w - 1, ceil(max(...P.map(p => p[0])) * QP)),
        y0 = max(0, floor(min(...P.map(p => p[1])) * QP)),
        y1 = min(h - 1, ceil(max(...P.map(p => p[1])) * QP));
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) if (!B[j * w + i] && dentro(P, (i + 0.5) / QP, (j + 0.5) / QP)) B[j * w + i] = 1;
    };
  tutti.forEach(t => riempi(t.P));
  DATI.giardini.forEach(P => riempi(allarga(verso(P), 0.12)));
  DATI.nave.forEach(riempi);
  riempi(poligono(...DATI.abside, 3.95, 14));
  DATI.case.forEach(c => {
    if (c.k !== 'c') riempi(poligono(c.x[0], c.x[1], c.r + 0.05, 10));
  });
  DATI.bastioni.forEach(b => {
    riempi(b.p);
    b.t.forEach(t => riempi(poligono(...t, 1.45, 10)));
  });
  DATI.pozzi.forEach(p => riempi(poligono(...p, 0.5, 8)));
  riempi(poligono(...DATI.fonte, 0.75, 8));
  riempi(poligono(...DATI.statua, 1.5, 10));
  riempi(poligono(...DATI.cascina.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]), 2, 8));
  return (PIENO = {B, w, h});
}
const punto = (x, z) => {
    const {B, w, h} = pieno(),
      i = floor(x * QP),
      j = floor(z * QP);
    return i < 0 || j < 0 || i >= w || j >= h ? 1 : B[j * w + i];
  },
  occupato = (x, z, g) => {
    if (punto(x, z)) return true;
    if (g) for (let i = 0; i < 8; i++) if (punto(x + cos((i / 8) * TAU) * g, z + sin((i / 8) * TAU) * g)) return true;
    return false;
  };
// il muro giusto: quello più lungo e più in vista verso la strada, con spazio davanti
function muro(x, y) {
  const K = casaA(x, y, 1.1);
  if (!K || typeof K.c === 'string' || K.c.k !== 'c') return {K};
  let best = null,
    bs = -1e9;
  for (const P0 of K.P) {
    const P = verso(P0);
    for (const E of lati(P)) {
      if (E.l < 0.8) continue;
      const mz = [(E.a[0] + E.b[0]) / 2, (E.a[1] + E.b[1]) / 2],
        q = k => [mz[0] + E.n[0] * k, mz[1] + E.n[1] * k];
      if (occupato(...q(0.16)) || occupato(...q(0.55))) continue;
      let lar = 0;
      for (const k of [1, 1.5, 2, 2.7, 3.4])
        if (!occupato(...q(k))) lar++;
        else break;
      const s = min(E.l, 3) * 0.35 + E.n[1] * 0.8 + lar * 0.42 - hypot(mz[0] - x, mz[1] - y) * 0.16 - (riva(...q(0.8)) < 0.2 ? 2 : 0);
      if (s > bs) {
        bs = s;
        best = {K, o: mz, r: atan2(E.n[0], E.n[1]), L: E.l, E};
      }
    }
  }
  return best || {K};
}
function telaio(p) {
  const q = muro(p.x, p.y);
  if (q.o) return q;
  const x = p.x,
    y = p.y,
    K = q.K;
  if (K && K.c === 'cattedrale') {
    const S = DATI.statua,
      a = atan2(S[0] - 48.35, S[1] - 30.6);
    return {K, o: [48.35 + sin(a) * 0.75, 30.6 + cos(a) * 0.75], r: a, L: 2.6, libero: 1};
  }
  if (K && K.c === 'bastione') {
    let b = null,
      bd = 1e9;
    DATI.vie.slice(0, 2).forEach((v, i) => {
      const e = v.p[v.p.length - 1],
        u = v.p[v.p.length - 2],
        d = hypot(e[0] - x, e[1] - y);
      if (d < bd) {
        bd = d;
        b = [e, u];
      }
    });
    const [e, u] = b,
      a = atan2(u[0] - e[0], u[1] - e[1]);
    return {K, o: [e[0] + sin(a) * 2.1, e[1] + cos(a) * 2.1], r: a, L: 2.6, libero: 1, varco: 1};
  }
  if (K || occupato(x, y)) {
    // una torre, la cattedrale, i bastioni: si sta sulla strada davanti
    const f = davanti(x, y),
      a = atan2(f[0] - x, f[1] - y);
    return {K, o: [f[0] - sin(a) * 0.35, f[1] - cos(a) * 0.35], r: a, L: 2.2, libero: 1};
  }
  return {o: [x, y - 0.2], r: 0, L: 2.4, libero: 1, aperto: 1};
}

/* ---------------------------------------------------------------- le cose di ogni posto */
// [cosa, lungo il muro, verso la strada, scala, giro]; u e v sono in unità, la porta è a zero
const ROBA = {
  locanda: [
    ['tavolata', 0.95, 0.62, 0.4, 0],
    ['botte', -1.05, 0.34, 0.62, 0.5],
    ['barile', -0.72, 0.62, 0.55, 0],
    ['tavolo', 2.05, 0.66, 0.62, 0],
    ['sgabello', 2.05, 1.06, 0.62, 0],
    ['sgabello', 1.7, 0.5, 0.62, 0],
    ['barile', -1.42, 0.7, 0.5, 0]
  ],
  negozio: [
    ['casse', -1.05, 0.42, 0.5, 0.2],
    ['sacchi', 1.1, 0.4, 0.6, 0.4],
    ['cesta', 0.55, 0.82, 0.75, 0],
    ['cesta', 0.92, 0.9, 0.7, 1],
    ['barile', -1.42, 0.8, 0.5, 0]
  ],
  bottega: [
    ['bancone', 0.85, 0.5, 0.62, 0],
    ['casse', -1, 0.42, 0.5, 0.3],
    ['sgabello', 0.85, 0.98, 0.6, 0],
    ['barile', -1.42, 0.62, 0.5, 0]
  ],
  fabbro: [
    ['braciere', 0.75, 0.55, 0.95, 0],
    ['barile', 1.35, 0.45, 0.55, 0],
    ['cassa', -1.05, 0.4, 0.5, 0.3]
  ],
  legno: [
    ['tronco', -1.1, 0.55, 0.42, 0.1],
    ['tronco', -1.05, 0.85, 0.42, -0.05],
    ['ceppo', 0.5, 0.95, 0.7, 0],
    ['casse', 1.6, 0.45, 0.45, 0.4]
  ],
  cantiere: [
    ['casse', -1.3, 0.45, 0.48, 0.2],
    ['barile', -0.85, 0.5, 0.52, 0],
    ['tronco', -1, 1.05, 0.4, 0.1]
  ],
  molo: [
    ['casse', -0.85, 0.45, 0.52, 0.3],
    ['rete', 0.8, 0.5, 0.75, 0.4],
    ['barile', -0.4, 0.75, 0.52, 0],
    ['cesta', 0.45, 0.85, 0.72, 0],
    ['barile', 1.2, 0.4, 0.5, 0]
  ],
  pesce: [
    ['cesta', -0.75, 0.6, 0.8, 0],
    ['cesta', -1.08, 0.85, 0.7, 2],
    ['rete', 1.15, 0.55, 0.7, 0.4],
    ['barile', 1.55, 0.75, 0.5, 0]
  ],
  stalla: [['carro', 1.15, 0.85, 0.6, 0.25]],
  forno: [
    ['sacchi', 1.15, 0.45, 0.65, 0.3],
    ['cesta', 0.7, 0.85, 0.8, 0],
    ['cesta', 1, 1, 0.7, 1]
  ],
  macello: [
    ['barile', -1.05, 0.45, 0.52, 0],
    ['tavolo', 0.6, 0.65, 0.62, 0]
  ],
  erbe: [
    ['fiori', -0.65, 0.38, 0.85, 0],
    ['fiori', -1.05, 0.5, 0.8, 1],
    ['cespuglio', -1.4, 0.45, 0.6, 0],
    ['funghi', 1.55, 0.8, 0.9, 0]
  ],
  magia: [
    ['cristallo', -0.95, 0.55, 0.85, 0],
    ['cristallo', 1.15, 0.6, 1.05, 2]
  ],
  sarto: [
    ['casse', -1.15, 0.42, 0.45, 0.3],
    ['cesta', -0.72, 0.6, 0.75, 1]
  ],
  libri: [
    ['tavolo', 0.8, 0.6, 0.62, 0],
    ['casse', -1.1, 0.4, 0.46, 0.2],
    ['sgabello', 0.8, 1, 0.6, 0]
  ],
  soldi: [
    ['forziere', 0.8, 0.45, 0.62, -0.2],
    ['lanterna', -0.8, 0.4, 0.62, 0]
  ],
  teatro: [
    ['panca', -0.6, 1.35, 0.55, 0],
    ['panca', 0.75, 1.35, 0.55, 0],
    ['botte', 1.7, 0.45, 0.5, 0.6]
  ],
  cimitero: [
    ['lapide', -1.1, 0.35, 0.85, 0.1],
    ['lapide', -0.55, 0.3, 0.8, -0.1],
    ['lapide', 0.05, 0.36, 0.85, 0.05],
    ['lapide', 0.62, 0.3, 0.8, 0],
    ['lapide', -0.82, 0.95, 0.8, 0],
    ['lapide', -0.25, 1, 0.85, 0.1],
    ['lapide', 0.35, 0.96, 0.75, -0.1],
    ['lapide', 0.95, 0.92, 0.82, 0.1]
  ],
  cripta: [
    ['sarcofago', 0.9, 0.7, 0.5, 0.4],
    ['lapide', -0.9, 0.4, 0.8, 0.1],
    ['macerie', -1.15, 0.85, 0.8, 0]
  ],
  tempio: [
    ['fiori', -0.62, 0.5, 0.8, 0],
    ['fiori', 0.62, 0.5, 0.8, 2],
    ['panca', 1.5, 0.8, 0.5, -0.3]
  ],
  porta: [
    ['cassa', -1.5, 0.55, 0.5, 0.3],
    ['barile', 1.5, 0.55, 0.52, 0]
  ],
  guardia: [
    ['cassa', -1.45, 0.5, 0.5, 0.3],
    ['barile', 1.5, 0.5, 0.52, 0]
  ],
  piazza: [],
  ponte: [],
  campi: [['carro', 1.3, 0.7, 0.6, 0.4]],
  bosco: [
    ['ceppo', 0.7, 0.5, 0.85, 0],
    ['funghi', -0.6, 0.55, 1, 0],
    ['tronco', 1.4, 1.05, 0.42, 0.5]
  ],
  acqua: [],
  covo: [
    ['ossa', 0.55, 0.9, 0.95, 0],
    ['macerie', -0.95, 0.7, 0.9, 0]
  ],
  casa: [
    ['fiori', -0.55, 0.32, 0.8, 0],
    ['fiori', 0.55, 0.32, 0.8, 1],
    ['panca', 1.15, 0.45, 0.5, 0],
    ['cespuglio', -1.1, 0.35, 0.6, 0]
  ],
  quartiere: [['fiori', -0.5, 0.35, 0.7, 0]],
  servizi: [
    ['panca', 0.95, 0.45, 0.52, 0],
    ['fiori', -0.75, 0.35, 0.75, 0]
  ],
  cartello: [['fiori', 0.45, 0.4, 0.65, 0]],
  missione: [],
  persona: [],
  fazione: [],
  pericolo: [
    ['ossa', 0.5, 0.6, 1.05, 0],
    ['ossa', -0.45, 0.75, 0.8, 1]
  ],
  oggetto: [['forziere', 0, 0.55, 0.8, 0]]
};
const LUCE = {
  fabbro: [1, 0.5, 0.2, 3.2],
  magia: [0.62, 0.4, 1, 3],
  erbe: [0.55, 1, 0.5, 2.2],
  cripta: [0.4, 0.85, 0.7, 2.2],
  cimitero: [0.5, 0.65, 1, 2],
  covo: [1, 0.5, 0.25, 2.4],
  pericolo: [1, 0.28, 0.18, 2.6],
  missione: [1, 0.82, 0.42, 2.8],
  oggetto: [1, 0.85, 0.5, 2],
  tempio: [1, 0.88, 0.66, 3],
  locanda: [1, 0.7, 0.36, 3.6]
};
// quanto sono grandi le cose accanto alle persone
const MISURA = {
  casse: 0.68,
  cassa: 0.7,
  barile: 0.8,
  cesta: 0.68,
  sacchi: 0.75,
  tavolata: 0.86,
  tavolo: 0.7,
  sgabello: 0.7,
  botte: 0.82,
  bancone: 0.7,
  lanterna: 0.72,
  panca: 0.72,
  forziere: 0.8,
  carro: 0.84,
  lapide: 0.72,
  sarcofago: 0.9,
  ceppo: 0.8,
  braciere: 0.78
};
const SENZA = new Set([
  'piazza',
  'ponte',
  'acqua',
  'bosco',
  'casa',
  'quartiere',
  'cartello',
  'missione',
  'persona',
  'fazione',
  'pericolo',
  'oggetto',
  'covo',
  'cimitero',
  'cripta',
  'campi'
]);

// L: [{id,x,y,t:insegna,c:'#colore',fine}] nelle unità della città. Dà {malla,fiamme,camini,lumi,conta}
export function posti(L, O) {
  O = O || {};
  const m = new Malla(1 << 15),
    out = {malla: m, fiamme: [], camini: [], lumi: [], conta: {}, dove: {}},
    presi = [];
  let R = caso(5);
  m.fiamma = (x, y, z, k, t) => {
    const K = m.k,
      X = x * K,
      Q = z * K;
    out.fiamme.push([m.o[0] + X * m.co + Q * m.si, m.o[1] + y * K, m.o[2] - X * m.si + Q * m.co, k * K, t, m.cx, m.cy]);
  };
  m.acqua = () => {};
  m.getto = () => {};
  const terra = (x, z) => (sulPonte(x, z) ? 0.02 : alt(max(0, min(W, x)), max(0, min(H, z))));
  L.forEach((p, pi) => {
    R = caso(17 + round(p.x * 13 + p.y * 7));
    const T = ROBA[p.t] ? p.t : 'cartello',
      F = telaio(p),
      n = [sin(F.r), cos(F.r)],
      d = [cos(F.r), -sin(F.r)],
      n0 = m.n,
      mol = sulPonte(p.x, p.y),
      qui = (u, v) => [F.o[0] + d[0] * u + n[0] * v, F.o[1] + d[1] * u + n[1] * v],
      mezzo = F.L / 2,
      col = tinta(p.c);
    // c'è posto? niente case, niente acqua, niente roba di un altro segnalino
    const lib = (x, z, g) =>
      x > 0.6 &&
      z > 0.6 &&
      x < W - 0.6 &&
      z < H - 0.6 &&
      (mol ? sulPonte(x, z) : riva(x, z) > 0.35) &&
      !occupato(x, z, g * 0.45) &&
      !presi.some(q => q[3] !== pi && hypot(q[0] - x, q[1] - z) < q[2] + g * 0.6);
    const va = (u, v, r, s, g = 0.3) => {
      for (const [a, b] of [
        [u, v],
        [-u, v],
        [u * 0.7, v + 0.35],
        [-u * 0.7, v + 0.5]
      ]) {
        const [x, z] = qui(a, b);
        if (!lib(x, z, g)) continue;
        if (presi.some(q => q[3] === pi && hypot(q[0] - x, q[1] - z) < (q[2] + g) * 0.62)) continue;
        presi.push([x, z, g, pi]);
        m.cx = floor(x);
        m.cy = floor(z);
        m.fl = F_COSA;
        m.a(x, terra(x, z), z, F.r + (r || 0), s || 1);
        return [x, z];
      }
      return null;
    };
    const metti = (k, u, v, s, r) => {
      const g =
          {tavolata: 0.55, tronco: 0.55, carro: 0.5, casse: 0.24, barca: 0.8, bancarella: 0.62, panca: 0.36, sarcofago: 0.42}[k] || 0.16,
        q = va(u, v, r, s * (MISURA[k] || 1), g);
      if (q) {
        FARE[k](m, R, null);
        m.sw = 0;
        m.em = 0;
      }
      m.a(0, 0, 0);
      return q;
    };
    const luce = (u, v, c, r) => {
      const [x, z] = qui(u, v);
      out.lumi.push({x, y: z, c, r, i: 0});
    };
    const palo = (u, v, h, k) => {
      const q = va(u, v, 0, 1, 0.14);
      if (!q) return null;
      m.m('legno', LE).asta([0, -0.1, 0], [0, h, 0], 0.045, 0.036, 6);
      m.m('metallo', OR).asta([0, h, 0], [0, h + 0.09, 0], 0.055, 0.01, 6);
      return q;
    };
    // uno stendardo al vento
    const bandiera = (u, v, h, c, w = 0.34, l = 0.62, c2) => {
      if (!palo(u, v, h)) return;
      m.fl = F_COSA | F_ALTO;
      m.m('legno', LE).asta([-w / 2 - 0.03, h - 0.12, 0.05], [w / 2 + 0.03, h - 0.12, 0.05], 0.02, 0.02, 4);
      m.m('stoffa', c);
      telo(m, w, h - 0.13, l, 0.06, c2);
    };
    // l'insegna: attaccata al muro se c'è, altrimenti a un palo
    const cartellone = () => {
      const S = SIMB[T];
      if (!S) return;
      const y = 1.02;
      let u = -mezzo + 0.34,
        q = null;
      if (F.E && !F.aperto) {
        for (const a of [mezzo > 1.2 ? -0.62 : -mezzo + 0.3, mezzo - 0.3]) {
          const [x, z] = qui(a, 0.5);
          if (!occupato(x, z)) {
            q = [...qui(a, 0.42)];
            u = a;
            break;
          }
        }
      }
      if (q) {
        m.cx = floor(q[0]);
        m.cy = floor(q[1]);
        m.fl = F_COSA | F_ALTO;
        const yb = terra(...qui(u, 0.1));
        m.a(q[0], yb, q[1], F.r);
        m.m('metallo', FE).asta([0, y + 0.42, -0.44], [0, y + 0.42, 0.36], 0.022, 0.022, 5);
        m.asta([0, y + 0.2, -0.42], [0, y + 0.42, 0.05], 0.014, 0.014, 4);
      } else {
        if (!palo(F.varco ? -1.9 : F.libero ? -0.75 : -mezzo - 0.1, F.varco ? 1.2 : 0.42, 1.62)) return;
        m.fl = F_COSA | F_ALTO;
        m.m('metallo', FE).asta([0, 1.46, 0], [0, 1.46, 0.7], 0.022, 0.022, 5);
        m.o = [m.o[0] + n[0] * 0.4, m.o[1], m.o[2] + n[1] * 0.4];
      }
      // la tavola guarda la strada di tre quarti: si legge da davanti e di lato
      const o = m.o,
        g = (((((F.r + PI / 2) % PI) + PI) % PI) - PI / 2) * 0.55;
      m.a(o[0], o[1] + y, o[2], g, 1);
      m.m('legno', [0.36, 0.3, 0.27]);
      m.k = 0.84;
      tondo(m, 0, 0, 0.43, 0.43, 0.035, 18);
      m.m(
        'metallo',
        col.map(v => v * 1.25 + 0.06),
        0.18
      );
      riga(m, arco(0, 0, 0.42, 0, TAU, 18), 0.034);
      m.m('metallo', FE);
      for (const s of [-1, 1]) m.asta([s * 0.2, 0.37, 0], [s * 0.2, 0.52, 0], 0.012, 0.012, 4);
      S(m);
      m.a(0, 0, 0);
    };
    // una tenda a righe sul muro
    const tendone = (c, c2) => {
      if (!F.E) return;
      const w = min(F.L * 0.86, 2.1),
        k = 7,
        y = terra(...qui(0, 0.1));
      const q = qui(0, 0);
      m.cx = floor(q[0]);
      m.cy = floor(q[1]);
      m.fl = F_COSA | F_ALTO;
      m.a(q[0], y, q[1], F.r);
      for (let i = 0; i < k; i++) {
        const x0 = -w / 2 + (i * w) / k,
          x1 = x0 + w / k;
        m.m('stoffa', i % 2 ? c2 || BI : c);
        m.q([x0, 0.58, 0.62], [x1, 0.58, 0.62], [x1, 0.84, 0.03], [x0, 0.84, 0.03], [0, 0, 0.2, 0.6]);
        m.q([x1, 0.575, 0.62], [x0, 0.575, 0.62], [x0, 0.835, 0.03], [x1, 0.835, 0.03], [0, 0, 0.2, 0.6], [0.45, 0.45, 0.45, 0.45]);
        m.tri([x0, 0.58, 0.62], [(x0 + x1) / 2, 0.48, 0.63], [x1, 0.58, 0.62], [0, 0], [0.1, 0.1], [0.2, 0]);
        m.tri([x1, 0.58, 0.62], [(x0 + x1) / 2, 0.48, 0.63], [x0, 0.58, 0.62], [0, 0], [0.1, 0.1], [0.2, 0], [0.6, 0.6, 0.6]);
      }
      m.m('legno', LE);
      for (const x of [-w / 2 + 0.04, w / 2 - 0.04]) m.asta([x, 0, 0.6], [x, 0.6, 0.6], 0.022, 0.022, 4);
      m.a(0, 0, 0);
    };
    // le lanterne ai lati della porta
    const lanterne = c => {
      if (!F.E) return;
      for (const u of [-0.26, 0.26]) {
        const q = qui(u, 0.09);
        m.fl = F_COSA | F_FIN;
        m.cx = floor(q[0]);
        m.cy = floor(q[1]);
        m.a(q[0], terra(...qui(0, 0.1)) + 0.36, q[1], F.r);
        m.m('stoffa', c || [1.8, 1.25, 0.6], 1).tornio(
          [
            [0.03, 0],
            [0.05, 0.02],
            [0.045, 0.1],
            [0.02, 0.13]
          ],
          6
        );
        m.fl = F_COSA;
        m.m('metallo', FE).tornio(
          [
            [0.055, 0.12],
            [0.02, 0.17],
            [0, 0.18]
          ],
          6
        );
        m.a(0, 0, 0);
      }
    };
    // fili di bandierine o di lanternine fra due punti
    const filo = (a, b, h, k) => {
      const n_ = k === 'luci' ? 7 : max(6, round(hypot(a[0] - b[0], a[1] - b[1]) / 0.42)),
        A = [a[0], terra(...a) + h, a[1]],
        B = [b[0], terra(...b) + h, b[1]],
        P = t => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sin(t * PI) * 0.24, A[2] + (B[2] - A[2]) * t],
        an = atan2(B[0] - A[0], B[2] - A[2]) - PI / 2;
      m.a(0, 0, 0);
      m.fl = F_COSA | F_ALTO;
      m.cx = floor(a[0]);
      m.cy = floor(a[1]);
      m.m('stoffa', [0.5, 0.42, 0.3]);
      for (let i = 0; i < 8; i++) m.asta(P(i / 8), P((i + 1) / 8), 0.009, 0.009, 3);
      if (k !== 'corda')
        for (let i = 1; i < n_; i++) {
          const q = P(i / n_);
          m.a(q[0], q[1], q[2], an);
          if (k === 'luci') {
            m.m(
              'stoffa',
              [
                [1.8, 1.2, 0.5],
                [1.8, 0.7, 0.4],
                [1.6, 1.5, 0.8]
              ][i % 3],
              1
            ).tornio(
              [
                [0.02, -0.02],
                [0.05, -0.06],
                [0.045, -0.13],
                [0.015, -0.16]
              ],
              6
            );
          } else {
            m.m(
              'stoffa',
              [
                [1.1, 0.24, 0.2],
                [1.3, 1, 0.35],
                [0.3, 0.5, 1],
                [0.35, 0.85, 0.45]
              ][i % 4]
            );
            m.tri([-0.12, 0, 0], [0, -0.28, 0], [0.12, 0, 0], [0, 0], [0.1, 0.2], [0.2, 0]);
            m.tri([0.12, 0, 0], [0, -0.28, 0], [-0.12, 0, 0], [0, 0], [0.1, 0.2], [0.2, 0]);
          }
        }
      m.a(0, 0, 0);
    };
    const oggetto = (u, v, r, s, g, f) => {
      const q = va(u, v, r, s, g);
      if (q) f(q);
      m.sw = 0;
      m.em = 0;
      m.a(0, 0, 0);
      return q;
    };

    if (!SENZA.has(T)) cartellone();
    if (T === 'locanda') {
      lanterne();
      const a = qui(-1.5, 1.55),
        b = qui(1.7, 1.55);
      if (lib(...a, 0.1) && lib(...b, 0.1)) {
        const A = palo(-1.5, 1.55, 1.05),
          B = A && palo(1.7, 1.55, 1.05);
        m.a(0, 0, 0);
        if (A && B) filo(A, B, 1.02, 'luci');
      }
      fumo(1);
    } else if (T === 'negozio') tendone([0.95, 0.26, 0.2]);
    else if (T === 'forno') {
      tendone([1.2, 0.72, 0.3]);
      fumo(1);
    } else if (T === 'pesce') tendone([0.3, 0.52, 0.8]);
    else if (T === 'macello') tendone([0.72, 0.16, 0.16]);
    else if (T === 'erbe') tendone([0.34, 0.66, 0.36]);
    else if (T === 'sarto') tendone([0.62, 0.34, 0.75]);
    else if (T === 'bottega') tendone([0.75, 0.55, 0.35]);
    else if (T === 'soldi' || T === 'libri' || T === 'servizi' || T === 'casa') lanterne();
    function fumo(k) {
      if (!F.K || !F.K.c || !F.K.c.p) return;
      const c = centro(verso(F.K.c.p[0]));
      out.camini.push([c[0], F.K.y1 + 0.35, c[1]]);
    }
    if (T === 'fabbro') {
      oggetto(0.12, 0.8, 0.2, 1, 0.24, () => {
        m.m('legno', LE).tornio(
          [
            [0.15, 0],
            [0.13, 0.2]
          ],
          8,
          {g: 1}
        );
        m.m('metallo', [0.42, 0.43, 0.48]).box(0, 0.2, 0, 0.2, 0.07, 0.13);
        m.box(0, 0.27, 0, 0.34, 0.09, 0.16);
        m.asta([0.17, 0.32, 0], [0.32, 0.33, 0], 0.045, 0.008, 6);
        m.m('stoffa', [1.9, 0.62, 0.16], 1).box(-0.03, 0.362, 0, 0.14, 0.02, 0.035);
      });
      luce(0.7, 0.8, LUCE.fabbro.slice(0, 3), LUCE.fabbro[3]);
      fumo(1);
    }
    if (T === 'legno') {
      oggetto(1, 0.75, 0.15, 1, 0.42, () => {
        m.m('legno', LE);
        for (const x of [-0.32, 0.32]) for (const s of [-1, 1]) m.asta([x, 0, s * 0.15], [x, 0.34, s * -0.05], 0.022, 0.022, 4);
        m.m('corteccia').asta([-0.52, 0.35, 0], [0.52, 0.35, 0], 0.08, 0.075, 8);
        m.m('metallo', FE).box(0.12, 0.3, 0, 0.02, 0.22, 0.36);
      });
      oggetto(-0.45, 0.42, 0, 1, 0.3, () => {
        for (let i = 0; i < 7; i++) {
          m.m(
            'legno',
            LC.map(v => v * (1.05 + R() * 0.2))
          ).box((R() - 0.5) * 0.04, i * 0.05, ((i % 3) - 1) * 0.02, 0.86, 0.045, 0.24, {s: 1, r: (R() - 0.5) * 0.1});
        }
      });
    }
    if (T === 'cantiere') {
      oggetto(1.15, 1.15, PI / 2 + 0.15, 0.82, 0.95, () => {
        m.m('legno', LE);
        for (const z of [-0.7, 0.1, 0.8]) {
          m.box(0, 0, z, 0.72, 0.06, 0.08);
          for (const s of [-1, 1]) m.asta([s * 0.34, 0, z], [s * 0.2, 0.42, z], 0.03, 0.03, 4);
        }
        const o = m.o;
        m.o = [o[0], o[1] + 0.42 * 0.82, o[2]];
        FARE.barca(m, R, null);
        m.m('legno', LC);
        for (let i = 0; i < 5; i++) {
          const z = -0.85 + i * 0.42;
          for (const s of [-1, 1]) m.asta([s * 0.3, 0.14, z], [s * 0.44, 0.56, z], 0.024, 0.02, 4);
        }
        m.o = o;
      });
      oggetto(-0.4, 0.7, 0.1, 1, 0.3, () => {
        for (let i = 0; i < 5; i++) m.m('legno', LC).box(0, i * 0.05, 0, 0.95, 0.045, 0.2, {s: 1, r: (R() - 0.5) * 0.12});
      });
    }
    if (T === 'molo') {
      oggetto(1.75, 0.55, 0.5, 0.72, 0.4, () => {
        m.k *= 0.82;
        FARE.gru(m, R, null);
      });
      luce(0, 0.7, [1, 0.74, 0.42], 2.6);
    }
    if (T === 'pesce') {
      oggetto(0.2, 0.62, 0, 1, 0.4, () => {
        m.m('legno', LE);
        for (const x of [-0.5, 0.5]) m.asta([x, 0, 0], [x, 0.72, 0], 0.026, 0.022, 4);
        m.asta([-0.55, 0.68, 0], [0.55, 0.68, 0], 0.02, 0.02, 4);
        for (let i = 0; i < 5; i++) {
          const x = -0.4 + i * 0.2;
          m.m(
            'stoffa',
            [
              [0.75, 0.95, 1.1],
              [1.05, 0.85, 0.7],
              [0.65, 0.85, 0.95]
            ][i % 3]
          );
          const o = m.o;
          m.o = [o[0] + x * m.co, o[1] + 0.5, o[2] - x * m.si];
          sagoma(
            m,
            [
              [-0.045, -0.1],
              [0.045, -0.1],
              [0.06, 0.02],
              [0, 0.14],
              [-0.06, 0.02]
            ],
            0.02
          );
          sagoma(
            m,
            [
              [0, -0.09],
              [-0.06, -0.2],
              [0.06, -0.2]
            ],
            0.02
          );
          m.o = o;
        }
      });
    }
    if (T === 'stalla') {
      for (const [u, v, s] of [
        [-0.75, 0.45, 1],
        [-1.15, 0.5, 0.95],
        [-0.95, 0.85, 0.9]
      ])
        oggetto(u, v, R(), s, 0.2, () => {
          m.m('paglia', [0.8, 0.74, 0.62]).box(0, 0, 0, 0.36, 0.22, 0.24, {s: 3});
          m.m('stoffa', [0.7, 0.5, 0.25]);
          for (const x of [-0.09, 0.09]) m.box(x, -0.002, 0, 0.02, 0.226, 0.248);
        });
      oggetto(0.2, 0.75, PI / 2 + 0.3, 1, 0.35, () => cavallo(m, [0.62, 0.4, 0.24]));
    }
    if (T === 'forno')
      oggetto(-0.85, 0.55, 0, 1, 0.4, () => {
        m.m('mattoni', [1, 0.9, 0.82]).box(0, 0, 0, 0.62, 0.26, 0.5, {s: 1});
        m.m('intonaco', [1.1, 0.95, 0.8]).tornio(
          [
            [0.31, 0.26],
            [0.29, 0.42],
            [0.18, 0.54],
            [0.05, 0.58],
            [0, 0.58]
          ],
          10
        );
        m.m('mattoni', [0.3, 0.2, 0.16]).box(0, 0.27, 0.2, 0.22, 0.16, 0.14);
        m.m('corteccia', [1.9, 0.6, 0.15], 1).box(0, 0.285, 0.262, 0.16, 0.1, 0.02);
        m.fiamma(0, 0.26, 0.3, 0.2, 1);
      });
    if (T === 'macello')
      oggetto(-0.35, 0.6, 0, 1, 0.35, () => {
        m.m('legno', LE);
        for (const x of [-0.4, 0.4]) m.asta([x, 0, 0], [x, 0.7, 0], 0.026, 0.022, 4);
        m.asta([-0.45, 0.67, 0], [0.45, 0.67, 0], 0.02, 0.02, 4);
        for (let i = 0; i < 4; i++) {
          m.m('stoffa', [1.15, 0.42, 0.32]).blob(-0.3 + i * 0.2, 0.45, 0, 0.065, 0.12, 0.06, R, {liscio: 1, a: 0.1});
          m.m('stoffa', BI).asta([-0.3 + i * 0.2, 0.55, 0], [-0.3 + i * 0.2, 0.66, 0], 0.014, 0.014, 4);
        }
      });
    if (T === 'erbe') {
      oggetto(0.75, 0.62, 0, 1, 0.3, () => {
        m.m('metallo', [0.3, 0.31, 0.34]).tornio(
          [
            [0.1, 0.08],
            [0.22, 0.14],
            [0.26, 0.28],
            [0.2, 0.4],
            [0.23, 0.43],
            [0.19, 0.43]
          ],
          10
        );
        m.m('stoffa', [0.5, 1.7, 0.6], 1).disco(0, 0.4, 0, 0.19, 10, 1);
        m.m('corteccia', [1.6, 0.5, 0.14], 0.9);
        m.blob(0, 0.03, 0, 0.16, 0.04, 0.16, R, {});
        out.camini.push([m.o[0], m.o[1] + 0.45, m.o[2]]);
      });
      oggetto(1.3, 0.4, 0, 1, 0.3, () => {
        m.m('legno', LE);
        for (const x of [-0.32, 0.32]) m.asta([x, 0, 0], [x, 0.72, 0], 0.022, 0.02, 4);
        m.asta([-0.36, 0.7, 0], [0.36, 0.7, 0], 0.018, 0.018, 4);
        for (let i = 0; i < 5; i++)
          m.m(
            'foglie',
            [
              [0.7, 1.2, 0.5],
              [1, 0.8, 1.3],
              [1.3, 1.1, 0.5]
            ][i % 3]
          ).blob(-0.28 + i * 0.14, 0.55, 0, 0.055, 0.13, 0.05, R, {liscio: 1, a: 0.3});
      });
      luce(0.7, 0.75, LUCE.erbe.slice(0, 3), LUCE.erbe[3]);
    }
    if (T === 'magia') {
      lanterne([0.9, 0.6, 1.9]);
      const y = terra(...qui(0, 0.2)),
        q = qui(0, 0.3);
      m.fl = F_COSA;
      m.a(q[0], F.K ? F.K.y1 + 1.15 : y + 1.6, q[1]);
      m.m('stoffa', [0.75, 0.5, 1.8], 1);
      for (let k = 0; k < 2; k++) {
        const r = 0.34 + k * 0.12;
        for (let i = 0; i < 14; i++) {
          const a = (i / 14) * TAU,
            b = ((i + 0.72) / 14) * TAU;
          m.asta([cos(a) * r, sin(a * 2 + k) * 0.05, sin(a) * r], [cos(b) * r, sin(b * 2 + k) * 0.05, sin(b) * r], 0.016, 0.016, 3);
        }
      }
      m.a(0, 0, 0);
      luce(0, 0.7, LUCE.magia.slice(0, 3), LUCE.magia[3]);
    }
    if (T === 'sarto') {
      const a = palo(0.35, 0.95, 0.86);
      m.a(0, 0, 0);
      const b = a && palo(1.75, 0.95, 0.86);
      m.a(0, 0, 0);
      if (a && b) {
        filo(a, b, 0.84, 'corda');
        for (let i = 0; i < 4; i++) {
          const t = (i + 0.6) / 4.2,
            x = a[0] + (b[0] - a[0]) * t,
            z = a[1] + (b[1] - a[1]) * t;
          m.fl = F_COSA;
          m.a(x, terra(x, z), z, F.r);
          m.m(
            'stoffa',
            [
              [1.1, 0.25, 0.3],
              [0.3, 0.5, 1.1],
              [1.3, 1, 0.35],
              [0.55, 0.9, 0.6]
            ][i]
          );
          telo(m, 0.27, 0.78 - sin(t * PI) * 0.16, 0.5, 0.05);
          m.a(0, 0, 0);
        }
      }
    }
    if (T === 'libri') oggetto(-0.45, 0.4, 0, 0.52, 0.3, () => FARE.scaffale(m, R, null));
    if (T === 'teatro') {
      oggetto(0, 0.6, 0, 1, 0.75, () => {
        m.m('legno', LC).box(0, 0, 0, 1.7, 0.16, 0.7, {s: 1});
        m.m('legno', LE);
        for (const x of [-0.82, 0.82]) m.asta([x, 0.1, -0.28], [x, 1.15, -0.28], 0.03, 0.026, 5);
        m.m('stoffa', [0.85, 0.14, 0.16]);
        for (const s of [-1, 1])
          for (let i = 0; i < 3; i++) {
            const x = s * (0.78 - i * 0.12);
            m.q(
              [x - 0.07, 0.16, -0.26 + (i % 2) * 0.03],
              [x + 0.07, 0.16, -0.26 + ((i + 1) % 2) * 0.03],
              [x + 0.07, 1.08, -0.26],
              [x - 0.07, 1.08, -0.26],
              [0, 0, 0.2, 1]
            );
          }
        m.box(0, 1, -0.27, 1.7, 0.14, 0.03);
        m.m('metallo', OR).box(0, 0.98, -0.25, 1.72, 0.025, 0.02);
      });
      filo(qui(-1.1, 1.5), qui(1.1, 1.5), 1.2, 'luci');
    }
    if (T === 'cimitero' || T === 'cripta') {
      oggetto(T === 'cripta' ? 0 : -1.5, T === 'cripta' ? 0.55 : 0.65, 0, 1, 0.35, () => {
        if (T === 'cripta') {
          m.m('cripta', [1.15, 1.12, 1.1]).box(-0.34, 0, 0, 0.18, 0.62, 0.5);
          m.box(0.34, 0, 0, 0.18, 0.62, 0.5);
          m.box(0, 0.62, 0, 0.92, 0.14, 0.54);
          m.m('stoffa', [0.25, 0.9, 0.7], 0.35).box(0, 0.02, -0.12, 0.5, 0.58, 0.02);
          m.m('cripta', [0.6, 0.6, 0.6]).box(0, 0, 0.12, 0.5, 0.06, 0.4);
        } else {
          m.m('corteccia', [0.75, 0.72, 0.72]);
          m.asta([0, 0, 0], [0.04, 0.6, 0], 0.06, 0.035, 5);
          for (const [x, y, z] of [
            [0.3, 0.95, 0.1],
            [-0.28, 0.9, -0.1],
            [0.1, 1.05, -0.2],
            [-0.1, 0.85, 0.25]
          ])
            m.asta([0.03, 0.5, 0], [x, y, z], 0.03, 0.008, 4);
        }
      });
      oggetto(1.25, 0.55, 0, 0.95, 0.12, () => ((m.k *= 0.74), FARE.lanterna(m, R, null)));
      luce(0.4, 0.7, LUCE[T].slice(0, 3), LUCE[T][3]);
    }
    if (T === 'tempio') {
      const c = [1.35, 1.28, 1.1];
      bandiera(-1.15, 0.62, 1.75, c, 0.4, 0.95, OR);
      m.a(0, 0, 0);
      bandiera(1.15, 0.62, 1.75, c, 0.4, 0.95, OR);
      m.a(0, 0, 0);
      for (const u of [-0.75, 0.75])
        oggetto(u, 1, 0, 0.72, 0.18, () => {
          m.k *= 0.78;
          FARE.braciere(m, R, null);
        });
      luce(0, 0.9, LUCE.tempio.slice(0, 3), LUCE.tempio[3]);
    }
    if (T === 'porta' || T === 'guardia') {
      {
        const a = F.varco ? 1.25 : 1.05;
        bandiera(-a, 0.5, 1.8, [0.82, 0.16, 0.15], 0.38, 0.9, OR);
        m.a(0, 0, 0);
        bandiera(a, 0.5, 1.8, [0.82, 0.16, 0.15], 0.38, 0.9, OR);
      }
      m.a(0, 0, 0);
      oggetto(F.varco ? 1.85 : 0.45, 0.45, 0, 1, 0.3, () => {
        m.m('legno', LE).box(0, 0.0, 0, 0.6, 0.06, 0.22);
        m.asta([-0.3, 0, 0], [-0.3, 0.42, 0], 0.024, 0.024, 4);
        m.asta([0.3, 0, 0], [0.3, 0.42, 0], 0.024, 0.024, 4);
        m.asta([-0.32, 0.4, 0], [0.32, 0.4, 0], 0.022, 0.022, 4);
        for (let i = 0; i < 5; i++) {
          const x = -0.22 + i * 0.11;
          m.m('legno', LC).asta([x, 0.05, 0.08], [x, 0.92, -0.05], 0.011, 0.011, 3);
          m.m('metallo', [0.8, 0.82, 0.88]).asta([x, 0.9, -0.05], [x, 1.04, -0.068], 0.022, 0.002, 4);
        }
      });
      oggetto(F.varco ? -1.8 : -0.5, 0.75, 0, 0.85, 0.2, () => {
        m.k *= 0.78;
        FARE.braciere(m, R, null);
      });
      luce(-0.4, 0.8, [1, 0.62, 0.3], 2.6);
    }
    if (T === 'piazza') {
      const P = [];
      const r0 = hypot(p.x - DATI.statua[0], p.y - DATI.statua[1]) < 7 ? [DATI.statua[0], DATI.statua[1], 5.9, 4.6] : [p.x, p.y, 1.9, 1.7];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU + 0.52,
          x = r0[0] + cos(a) * r0[2],
          z = r0[1] + sin(a) * r0[3];
        if (occupato(x, z) || riva(x, z) < 0.5) {
          P.push(null);
          continue;
        }
        m.a(x, terra(x, z), z);
        m.fl = F_COSA | F_ALTO;
        m.cx = floor(x);
        m.cy = floor(z);
        m.m('legno', LE).asta([0, -0.1, 0], [0, 1.5, 0], 0.045, 0.034, 6);
        m.m('metallo', OR).tornio(
          [
            [0.06, 1.48],
            [0.02, 1.56],
            [0, 1.62]
          ],
          6
        );
        m.a(0, 0, 0);
        P.push([x, z]);
      }
      for (let i = 0; i < 6; i++) if (P[i] && P[(i + 1) % 6]) filo(P[i], P[(i + 1) % 6], 1.46, 'bandierine');
      luce(0, 0, [1, 0.78, 0.46], 3);
    }
    if (T === 'ponte') for (const u of [-0.7, 0.7]) oggetto(u, 0.4, 0, 1, 0.12, () => ((m.k *= 0.74), FARE.lanterna(m, R, null)));
    if (T === 'campi') {
      for (const [u, v, s] of [
        [-0.8, 0.4, 1],
        [-1.3, 0.6, 0.85],
        [-0.95, 0.95, 0.7]
      ])
        oggetto(u, v, 0, s, 0.26, () => {
          m.m('paglia', [0.8, 0.74, 0.62]).tornio(
            [
              [0.24, 0],
              [0.27, 0.12],
              [0.2, 0.34],
              [0.06, 0.5],
              [0, 0.52]
            ],
            11,
            {s: 2}
          );
        });
      oggetto(0.2, 0.6, 0, 1, 0.15, () => {
        m.m('legno', LE).asta([0, 0, 0], [0, 0.7, 0], 0.02, 0.02, 4);
        m.asta([-0.24, 0.5, 0], [0.24, 0.5, 0], 0.018, 0.018, 4);
        m.m('stoffa', [0.7, 0.42, 0.3]).box(0, 0.3, 0, 0.2, 0.26, 0.1);
        m.m('stoffa', [1.3, 1.05, 0.55]).blob(0, 0.68, 0, 0.08, 0.085, 0.08, R, {liscio: 1, a: 0.05});
        m.tornio(
          [
            [0.17, 0.73],
            [0.07, 0.75],
            [0.05, 0.86],
            [0, 0.87]
          ],
          8
        );
      });
    }
    if (T === 'bosco' || T === 'cartello' || T === 'quartiere' || T === 'casa' || T === 'acqua') {
      if (T === 'acqua' && riva(p.x, p.y) < 0.2) {
        m.fl = F_COSA;
        m.a(p.x, -0.07, p.y, 0.7, 0.8);
        FARE.barca(m, R, null);
        m.m('legno', LE).asta([0, 0.1, 1.1], [0, 1, 1.1], 0.03, 0.025, 5);
        m.m('stoffa', [1.8, 1.3, 0.6], 1).tornio(
          [
            [0.05, 0.98],
            [0.07, 1.04],
            [0.06, 1.16],
            [0.02, 1.2]
          ],
          6,
          {z: 1.1}
        );
        m.a(0, 0, 0);
        out.lumi.push({x: p.x, y: p.y, c: [1, 0.75, 0.42], r: 2.6, i: 0});
      } else {
        oggetto(F.E ? -min(0.75, mezzo) : 0, F.E ? 0.5 : 0.2, 0, 1, 0.14, () => {
          m.fl = F_COSA | F_ALTO;
          m.m('legno', LE).asta([0, -0.1, 0], [0, 1.02, 0], 0.045, 0.036, 6);
          m.m('legno', LC);
          for (const [y, r, s] of [
            [0.78, 0.25, 1],
            [0.56, -0.35, -1]
          ]) {
            const cr = cos(r) * s,
              sr = sin(r) * s,
              A = (x, h) => [x * cr, y + h, x * sr * -1 + 0.05];
            for (const f of [1, -1]) {
              const Q = [A(-0.08, 0), A(0.36, 0), A(0.46, 0.08), A(0.36, 0.16), A(-0.08, 0.16)];
              const c = A(0.18, 0.08);
              for (let i = 0; i < 5; i++) {
                const a = Q[i],
                  b = Q[(i + 1) % 5];
                f > 0 ? m.tri(c, a, b, [0.5, 0.5], [0, 0], [0.2, 0]) : m.tri(c, b, a, [0.5, 0.5], [0.2, 0], [0, 0]);
              }
            }
          }
        });
        oggetto(F.E ? min(0.75, mezzo) : 0.6, F.E ? 0.45 : 0.3, 0, 0.95, 0.12, () => ((m.k *= 0.74), FARE.lanterna(m, R, null)));
        luce(0, 0.5, [1, 0.74, 0.42], 2.2);
      }
    }
    if (T === 'covo') {
      oggetto(-0.1, 0.25, 0, 1, 0.5, () => {
        m.fl |= F_ALTO;
        m.m('roccia', [0.92, 0.9, 0.88]);
        m.blob(-0.36, 0.3, -0.05, 0.26, 0.5, 0.3, R, {s: 0.7, a: 0.3});
        m.blob(0.36, 0.28, -0.05, 0.27, 0.46, 0.3, R, {s: 0.7, a: 0.3});
        m.blob(0, 0.66, -0.08, 0.5, 0.24, 0.34, R, {s: 0.7, a: 0.3});
        m.m('stoffa', [0.03, 0.025, 0.03]).box(0, 0, -0.06, 0.5, 0.56, 0.05);
      });
      oggetto(0.7, 0.45, 0, 0.8, 0.18, () => {
        m.k *= 0.78;
        FARE.braciere(m, R, null);
      });
      luce(0.5, 0.6, LUCE.covo.slice(0, 3), LUCE.covo[3]);
    }
    if (T === 'missione') {
      const c = p.fine ? [0.5, 0.5, 0.5] : [1.05, 0.2, 0.16];
      if (palo(0, 0.55, 2.7)) {
        const o = m.o.slice();
        m.fl = F_COSA | F_ALTO;
        m.m('stoffa', c);
        telo(m, 0.78, 2.6, 0.85, 0.05, p.fine ? [0.7, 0.7, 0.7] : OR, 1);
        if (!p.fine) {
          m.a(o[0], o[1] + 0.03, o[2]);
          m.m('stoffa', [1.7, 1.2, 0.45], 1);
          for (let i = 0; i < 20; i++) {
            const a = (i / 20) * TAU,
              b = ((i + 1) / 20) * TAU;
            m.asta([cos(a) * 0.62, 0, sin(a) * 0.62], [cos(b) * 0.62, 0, sin(b) * 0.62], 0.02, 0.02, 4);
          }
        }
      }
      m.a(0, 0, 0);
      if (!p.fine) luce(0, 0.55, LUCE.missione.slice(0, 3), LUCE.missione[3]);
    }
    if (T === 'fazione') {
      for (const u of [-0.45, 0.45]) {
        bandiera(
          u,
          0.45,
          1.7,
          col.map(v => v * 1.1),
          0.38,
          0.95,
          OR
        );
        m.a(0, 0, 0);
      }
    }
    if (T === 'persona') {
      oggetto(0, 0.55, 0, 1.7, 0.2, () => {
        m.m('lastre', [1.05, 1, 0.95]).tornio(
          [
            [0.17, 0],
            [0.17, 0.03],
            [0.14, 0.04],
            [0, 0.04]
          ],
          12
        );
        const o = m.o;
        m.o = [o[0], o[1] + 0.06, o[2]];
        corpoUmano(
          m,
          col.map(v => v * 1.1),
          0.3,
          {ferma: 1, t: 'cappa'}
        );
        m.o = o;
      });
      oggetto(0.5, 0.5, 0, 0.9, 0.12, () => ((m.k *= 0.74), FARE.lanterna(m, R, null)));
      luce(0.2, 0.6, [1, 0.76, 0.46], 2);
    }
    if (T === 'pericolo') {
      for (const u of [-0.75, 0.8])
        oggetto(u, 0.5, 0, 1, 0.14, () => {
          m.m('legno', LE).asta([0, -0.05, 0], [0, 0.72, 0], 0.035, 0.028, 5);
          m.m('stoffa', BI).blob(0, 0.8, 0, 0.09, 0.1, 0.1, R, {liscio: 1, a: 0.05});
          m.m('stoffa', [0.06, 0.04, 0.04]);
          m.blob(-0.035, 0.8, 0.085, 0.022, 0.025, 0.02, R, {a: 0});
          m.blob(0.035, 0.8, 0.085, 0.022, 0.025, 0.02, R, {a: 0});
          m.fiamma(0, 0.92, 0, 0.26, 0);
        });
      luce(0, 0.6, LUCE.pericolo.slice(0, 3), LUCE.pericolo[3]);
    }
    if (T === 'oggetto') luce(0, 0.6, LUCE.oggetto.slice(0, 3), LUCE.oggetto[3]);
    ROBA[T].forEach(([k, u, v, s, r]) => metti(k, u, v, s, r));
    if (T === 'locanda') luce(0.3, 0.9, LUCE.locanda.slice(0, 3), LUCE.locanda[3]);
    else if (F.E && !LUCE[T] && T !== 'molo' && T !== 'casa' && T !== 'cartello' && T !== 'quartiere') luce(0, 0.6, [1, 0.76, 0.44], 2.4);
    out.dove[p.id] = {o: qui(0, 0.7), K: F.K, r: F.r};
    out.conta[T] = (out.conta[T] || 0) + m.n - n0;
  });
  // le bandiere che ci sono sempre: in cima alle torri e ai bastioni
  m.a(0, 0, 0);
  for (const c of DATI.case)
    if (c.k === 't') {
      m.fl = F_COSA | F_ALTO;
      m.cx = floor(c.x[0]);
      m.cy = floor(c.x[1]);
      m.a(c.x[0], alt(...c.x) + 3.7, c.x[1]);
      pennone(m, c.r * 0.92, 0, 1.15, [0.95, 0.75, 0.3]);
      m.a(0, 0, 0);
    }
  DATI.bastioni.forEach(b =>
    b.t.forEach((t, i) => {
      m.fl = F_COSA | F_ALTO;
      m.cx = floor(t[0]);
      m.cy = floor(t[1]);
      m.a(t[0], alt(...t) + 2.45 + (i ? 0 : 0.3), t[1]);
      pennone(m, 0, 0, 1.3, [0.85, 0.18, 0.16]);
      m.a(0, 0, 0);
    })
  );
  return out;
}
const tinta = c => {
  const q = /^#?([0-9a-f]{6})/i.exec(c || '');
  return q ? [0, 2, 4].map(i => (parseInt(q[1].slice(i, i + 2), 16) / 255) ** 1.5 * 1.15) : [1, 0.8, 0.45];
};
// un telo che pende da y, largo w e lungo l: ondeggia in basso; a punta se c2 dà il bordo
function telo(m, w, y, l, z, c2, lato) {
  const n = 4,
    x0 = lato ? 0.04 : -w / 2;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 2; j++) {
      const ya = y - (l * i) / n,
        yb = y - (l * (i + 1)) / n,
        xa = x0 + (w * j) / 2,
        xb = x0 + (w * (j + 1)) / 2,
        za = z + sin(i * 1.4) * 0.012,
        zb = z + sin((i + 1) * 1.4) * 0.012;
      m.pa = 0;
      const q = (P, d) => {
        P.forEach(([a, b, c, k]) => {
          m.pa = lato ? (0.1 * (a - x0)) / w : 0.07 * k;
          m.v(a, b, c, 0, 0, d, a * 2, b * 2, 1 - 0.12 * (j % 2));
        });
        m.pa = 0;
      };
      const A = [xa, ya, za, i / n],
        B = [xb, ya, za, i / n],
        C = [xb, yb, zb, (i + 1) / n],
        D = [xa, yb, zb, (i + 1) / n];
      q([D, C, B, D, B, A], 1);
      q([B, C, D, A, B, D], -1);
    }
  if (c2) {
    const e = m.em;
    m.m('metallo', c2);
    for (const s of [z + 0.022, z - 0.022]) {
      m.a_ = 0;
      const yb = y - l;
      m.pa = 0.07;
      m.tri([x0, yb + 0.07, s], [x0 + w, yb + 0.07, s], [x0 + w / 2, yb - 0.14, s], [0, 0], [0.3, 0], [0.15, 0.2]);
      m.tri([x0 + w, yb + 0.07, s], [x0, yb + 0.07, s], [x0 + w / 2, yb - 0.14, s], [0.3, 0], [0, 0], [0.15, 0.2]);
      m.pa = 0;
    }
    m.em = e;
  }
}
function pennone(m, x, z, h, c) {
  m.m('legno', LE).asta([x, 0, z], [x, h, z], 0.035, 0.025, 5);
  m.m('metallo', OR).tornio(
    [
      [0.05, h - 0.02],
      [0.02, h + 0.06],
      [0, h + 0.09]
    ],
    6,
    {x, z}
  );
  m.m('stoffa', c);
  const n = 5,
    l = 0.72,
    q = i => {
      const t = i / n;
      return [[x + 0.02 + l * t, h - 0.04 - 0.12 * t, z], [x + 0.02 + l * t, h - 0.4 + 0.12 * t, z], t];
    };
  for (let i = 0; i < n; i++) {
    const [a, b, t] = q(i),
      [d, e, u] = q(i + 1);
    const v = (p, k, s) => {
      m.pa = 0.16 * k;
      m.v(p[0], p[1], p[2], 0, 0, s, p[0], p[1], 1);
    };
    for (const [L, s] of [
      [
        [
          [b, t],
          [e, u],
          [d, u],
          [b, t],
          [d, u],
          [a, t]
        ],
        1
      ],
      [
        [
          [d, u],
          [e, u],
          [b, t],
          [a, t],
          [d, u],
          [b, t]
        ],
        -1
      ]
    ])
      L.forEach(([p, k]) => v(p, k, s));
  }
  m.pa = 0;
}

/* ---------------------------------------------------------------- la gente, i carri, le barche, i gabbiani */
// quanto si muove ogni punto quando cammina: niente all'anca, tutto al piede (si scrive dopo, vertice per vertice)
const muovi = (m, n0, f) => {
  const q = new Float32Array(m.b);
  for (let i = n0; i < m.n; i++) m.i8[i * 32 + 15] = max(-127, min(127, f(q[i * 8], q[i * 8 + 1], q[i * 8 + 2]) * 127));
};
const PELLI = [
    [1.2, 0.84, 0.62],
    [1.35, 1, 0.8],
    [0.82, 0.54, 0.38]
  ],
  CAPELLI = [
    [0.22, 0.15, 0.11],
    [0.62, 0.3, 0.15],
    [0.1, 0.08, 0.08]
  ];
// una persona alta h. t: 'uomo', 'donna', 'cappa', 'guardia'; c: il colore del vestito, oppure lo dà l'istanza
function corpoUmano(m, c, h, o) {
  o = o || {};
  const t = o.t || 'uomo',
    k0 = m.k,
    tin = c ? 0 : F_TINTA,
    C = c || [1, 1, 1],
    q = t === 'donna' ? 1 : t === 'cappa' ? 2 : 0,
    PE = PELLI[q],
    CA = o.capelli || CAPELLI[q],
    n00 = m.n,
    y0 = m.o[1];
  m.k = k0 * h;
  const Y = y => (y - y0) / (k0 * h),
    pan = (P, n, am, k, o) => panno(m, P, n, am, k, Object.assign({s: 3}, o)),
    parte = (f, g) => {
      const n = m.n;
      f();
      if (!o.ferma) muovi(m, n, g);
    },
    ov = (x, y, z, rx, ry, rz, n) => {
      const P = [];
      for (let i = 0; i <= 5; i++) {
        const a = -PI / 2 + (i / 5) * PI;
        P.push([cos(a) * rx + 0.001, y + sin(a) * ry]);
      }
      m.tornio(P, n || 8, {x, z, s: 3});
    };
  m.fl = 0;
  m.pa = 0;
  // le gambe con gli stivali
  const lungo = t === 'donna' || t === 'cappa';
  for (const s of [-1, 1])
    parte(
      () => {
        if (!lungo) {
          m.m('stoffa', o.calze || [0.42, 0.34, 0.27]);
          m.asta([s * 0.06, 0.5, 0], [s * 0.062, 0.26, 0.012], 0.062, 0.046, 6, 3);
          m.asta([s * 0.062, 0.26, 0.012], [s * 0.062, 0.09, 0], 0.046, 0.036, 6, 3);
        }
        m.m('stoffa', [0.24, 0.17, 0.13]);
        m.asta([s * 0.062, 0.19, 0], [s * 0.062, 0.02, 0], 0.048, 0.042, 6, 3);
        m.box(s * 0.062, 0, 0.028, 0.074, 0.055, 0.135, {s: 3, b: 0.7});
      },
      (x, y) => s * 0.42 * max(0, min(1, (0.5 - Y(y)) / 0.5))
    );
  // il vestito
  m.fl = tin;
  m.m('stoffa', C);
  if (t === 'donna') {
    pan(
      [
        [0.215, 0.045],
        [0.2, 0.14],
        [0.165, 0.32],
        [0.118, 0.5],
        [0.092, 0.575]
      ],
      12,
      0.13,
      6
    );
    m.m(
      'stoffa',
      C.map(v => v * 0.92)
    );
    pan(
      [
        [0.095, 0.565],
        [0.108, 0.66],
        [0.122, 0.755],
        [0.1, 0.82],
        [0.05, 0.855]
      ],
      10,
      0.02,
      3,
      {z: 0.8}
    );
    m.fl = 0;
    m.m('stoffa', [1.32, 1.26, 1.12]);
    const g = (u, v) => [u * (0.085 + 0.035 * (1 - v)), 0.16 + v * 0.4, 0.108 + 0.095 * (1 - v)];
    m.q(g(-1, 0), g(1, 0), g(1, 1), g(-1, 1), [0, 0, 0.5, 1]);
    m.m('stoffa', [0.5, 0.32, 0.22]);
    m.tornio(
      [
        [0.1, 0.545],
        [0.106, 0.565],
        [0.1, 0.588]
      ],
      10,
      {s: 3}
    );
  } else if (t === 'cappa') {
    pan(
      [
        [0.2, 0.05],
        [0.185, 0.2],
        [0.165, 0.42],
        [0.15, 0.6],
        [0.152, 0.74],
        [0.115, 0.82],
        [0.055, 0.865]
      ],
      12,
      0.12,
      5,
      {z: 0.86}
    );
    m.fl = 0;
    m.m('stoffa', [0.5, 0.42, 0.34]);
    m.asta([0, 0.8, 0.1], [0, 0.1, 0.17], 0.02, 0.03, 4);
  } else {
    pan(
      [
        [0.142, 0.36],
        [0.136, 0.45],
        [0.112, 0.545],
        [0.122, 0.66],
        [0.14, 0.765],
        [0.108, 0.825],
        [0.055, 0.858]
      ],
      12,
      0.07,
      6,
      {z: 0.74}
    );
    m.fl = 0;
    m.m('stoffa', [0.3, 0.2, 0.13]);
    panno(
      m,
      [
        [0.119, 0.53],
        [0.125, 0.548],
        [0.119, 0.568]
      ],
      10,
      0,
      1,
      {z: 0.76, s: 3}
    );
    m.m('metallo', OR).box(0, 0.532, 0.092, 0.036, 0.034, 0.014, {b: 1});
    if (t === 'guardia') {
      m.m('metallo', [0.82, 0.85, 0.92]);
      panno(
        m,
        [
          [0.128, 0.6],
          [0.146, 0.7],
          [0.15, 0.775],
          [0.112, 0.834],
          [0.062, 0.862]
        ],
        12,
        0,
        1,
        {z: 0.76, s: 3}
      );
      for (const s of [-1, 1]) ov(s * 0.148, 0.785, 0, 0.052, 0.045, 0.05, 7);
    }
  }
  // le braccia: maniche, mani
  for (const s of [-1, 1])
    parte(
      () => {
        const su = t === 'guardia' && s > 0,
          a = [s * 0.135, 0.79, 0],
          b = su ? [0.19, 0.66, 0.02] : [s * 0.178, 0.645, -0.005],
          d = su ? [0.17, 0.62, 0.13] : [s * 0.172, 0.51, 0.045];
        m.fl = tin;
        m.m(
          'stoffa',
          C.map(v => v * 0.86)
        );
        m.asta(a, b, 0.047, 0.04, 6, 3);
        m.m(
          'stoffa',
          C.map(v => v * 0.8)
        );
        m.asta(b, d, 0.041, 0.03, 6, 3);
        m.fl = 0;
        m.m('stoffa', PE);
        ov(d[0], d[1] - 0.012, d[2] + 0.008, 0.028, 0.034, 0.028, 6);
      },
      (x, y) => (t === 'guardia' && s > 0 ? 0 : -s * 0.26 * max(0, min(1, (0.79 - Y(y)) / 0.3)))
    );
  // il collo e la testa: occhi, capelli, copricapo
  m.fl = 0;
  m.m(
    'stoffa',
    PE.map(v => v * 0.9)
  );
  m.asta([0, 0.84, 0], [0, 0.9, 0.004], 0.036, 0.034, 6, 3);
  m.m('stoffa', PE);
  ov(0, 0.945, 0.006, 0.074, 0.086, 0.074, 9);
  m.asta([0, 0.938, 0.076], [0, 0.93, 0.092], 0.014, 0.01, 4, 3);
  m.m('stoffa', [0.08, 0.06, 0.07]);
  for (const s of [-1, 1]) m.box(s * 0.028, 0.946, 0.073, 0.015, 0.02, 0.008, {b: 1});
  m.m('stoffa', CA);
  if (t === 'cappa') {
    m.fl = tin;
    m.m(
      'stoffa',
      C.map(v => v * 0.94)
    );
    m.tornio(
      [
        [0.105, 0.845],
        [0.118, 0.9],
        [0.112, 0.97],
        [0.078, 1.04],
        [0.02, 1.075],
        [0, 1.076]
      ],
      9,
      {z: -0.032, s: 3}
    );
    m.fl = 0;
  } else if (t === 'donna') {
    ov(0, 0.965, -0.016, 0.084, 0.082, 0.078, 9);
    ov(0, 0.94, -0.088, 0.044, 0.042, 0.04, 7);
    m.fl = tin;
    m.m('stoffa', [1.25, 1.2, 1.1]);
    m.tornio(
      [
        [0.088, 0.99],
        [0.08, 1.03],
        [0.045, 1.058],
        [0, 1.064]
      ],
      9,
      {z: -0.016, s: 3}
    );
    m.fl = 0;
  } else if (t === 'guardia') {
    m.m('metallo', [0.86, 0.89, 0.96]);
    m.tornio(
      [
        [0.088, 0.955],
        [0.09, 0.985],
        [0.074, 1.035],
        [0.03, 1.07],
        [0.008, 1.1],
        [0, 1.102]
      ],
      10,
      {s: 3}
    );
    m.tornio(
      [
        [0.088, 0.95],
        [0.12, 0.962],
        [0.088, 0.975]
      ],
      12,
      {s: 3}
    );
    m.box(0, 0.905, 0.088, 0.012, 0.075, 0.01, {b: 1});
  } else {
    ov(0, 0.967, -0.012, 0.083, 0.08, 0.078, 9);
    m.m('stoffa', o.cappello || [0.86, 0.68, 0.38]);
    m.tornio(
      [
        [0.145, 0.99],
        [0.14, 1],
        [0.08, 1.004],
        [0.076, 1.05],
        [0.05, 1.07],
        [0, 1.072]
      ],
      11,
      {z: -0.006, s: 3}
    );
    m.m('stoffa', [0.4, 0.2, 0.15]);
    m.tornio(
      [
        [0.083, 1.003],
        [0.082, 1.022]
      ],
      11,
      {z: -0.006, s: 3}
    );
  }
  // proporzioni da miniatura: un po' più larghe e con la testa grande, si leggono anche da lontano
  const V = new Float32Array(m.b),
    ox = m.o[0],
    oz = m.o[2];
  for (let i = n00; i < m.n; i++) {
    const j = i * 8,
      y = Y(V[j + 1]),
      k = y > 0.865 ? 1.5 : 1.24;
    V[j] = ox + (V[j] - ox) * k;
    V[j + 2] = oz + (V[j + 2] - oz) * k;
    if (y > 0.865) V[j + 1] = y0 + (0.865 + (y - 0.865) * 1.42) * k0 * h;
  }
  m.fl = 0;
  m.k = k0;
  return n00;
}
// un cavallo da tiro, che guarda verso z
function cavallo(m, c) {
  const n0 = m.n,
    y0 = m.o[1],
    k0 = m.k;
  m.pa = 0;
  const p = x => m.m('stoffa', x),
    lo = (P, n) => {
      for (let j = 0; j < P.length - 1; j++) {
        const [z0, y0_, r0] = P[j],
          [z1, y1, r1] = P[j + 1];
        m.asta([0, y0_, z0], [0, y1, z1], r0, r1, n || 9, 2);
      }
    };
  p(c);
  lo(
    [
      [-0.245, 0.33, 0.012],
      [-0.225, 0.33, 0.06],
      [-0.15, 0.335, 0.088],
      [0, 0.32, 0.086],
      [0.12, 0.33, 0.09],
      [0.19, 0.34, 0.07],
      [0.215, 0.345, 0.012]
    ],
    10
  );
  lo([
    [0.13, 0.36, 0.076],
    [0.2, 0.45, 0.056],
    [0.255, 0.545, 0.046]
  ]);
  lo(
    [
      [0.24, 0.565, 0.03],
      [0.275, 0.56, 0.045],
      [0.33, 0.525, 0.037],
      [0.4, 0.475, 0.028],
      [0.42, 0.465, 0.008]
    ],
    8
  );
  for (const s of [-1, 1]) m.asta([s * 0.022, 0.59, 0.255], [s * 0.026, 0.635, 0.25], 0.013, 0.003, 4);
  p(c.map(v => v * 0.3));
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    m.blob(0, 0.4 + t * 0.19, 0.125 + t * 0.115, 0.017, 0.036, 0.03, () => 0.5, {liscio: 1, a: 0.2});
  }
  m.asta([0, 0.36, -0.235], [0, 0.3, -0.285], 0.022, 0.03, 6, 3);
  m.asta([0, 0.3, -0.285], [0, 0.13, -0.29], 0.03, 0.012, 6, 3);
  m.box(-0.02, 0.54, 0.36, 0.006, 0.012, 0.012, {});
  const n1 = m.n;
  for (const x of [-0.05, 0.05])
    for (const z of [-0.17, 0.14]) {
      const n = m.n;
      p(c.map(v => v * 0.94));
      m.asta([x, 0.3, z], [x, 0.16, z + (z < 0 ? -0.018 : 0.004)], 0.036, 0.024, 6, 3);
      m.asta([x, 0.16, z + (z < 0 ? -0.018 : 0.004)], [x, 0.05, z], 0.022, 0.018, 6, 3);
      p(c.map(v => v * 0.35));
      m.asta([x, 0.055, z], [x, 0, z + 0.006], 0.02, 0.028, 6, 3);
      const s = (x > 0 ? 1 : -1) * (z > 0 ? 1 : -1);
      muovi(m, n, (X, y) => s * 0.42 * max(0, min(1, (0.3 - (y - y0) / k0) / 0.3)));
    }
  // i finimenti
  p([0.35, 0.2, 0.13]);
  lo(
    [
      [0.145, 0.34, 0.093],
      [0.175, 0.35, 0.09]
    ],
    10
  );
  return [n0, n1];
}
const ombra = (m, r) => {
  m.fl = 0;
  m.m('fango', [0.25, 0.22, 0.2]).disco(0, 0.004, 0, r, 9, 1, 0.6);
};
const mallaPersona = t => {
  const m = new Malla(1 << 12);
  corpoUmano(m, null, 0.325, {t});
  if (t === 'cappa') {
    m.m('legno', LE).asta([0.075, 0.0, 0.06], [0.07, 0.34, 0.045], 0.007, 0.006, 4);
  }
  ombra(m, 0.075);
  return m;
};
const mallaGuardia = () => {
  const m = new Malla(1 << 12);
  corpoUmano(m, null, 0.345, {t: 'guardia'});
  m.m('legno', LE).asta([0.06, 0.0, 0.048], [0.06, 0.5, 0.048], 0.008, 0.008, 5);
  m.m('metallo', [1, 1.02, 1.1]).asta([0.06, 0.5, 0.048], [0.06, 0.53, 0.048], 0.02, 0.024, 4);
  m.asta([0.06, 0.53, 0.048], [0.06, 0.61, 0.048], 0.024, 0.002, 4);
  ombra(m, 0.08);
  return m;
};
const mallaCarro = () => {
  const m = new Malla(1 << 12);
  m.a(0, 0, -0.55, PI / 2, 0.52);
  m.o = [0, 0, -0.52];
  m.co = 0;
  m.si = -1;
  FARE.carro(m, () => 0.5, null);
  m.a(0, 0, 0.3, 0, 1);
  cavallo(m, [0.62, 0.4, 0.25]);
  m.a(0, 0, 0);
  m.a(0, 0.3, -0.18);
  corpoUmano(m, [0.5, 0.42, 0.32], 0.31, {ferma: 1});
  m.a(0, 0, 0);
  return m;
};
const mallaVela = () => {
  const m = new Malla(1 << 12);
  m.a(0, 0.04, 0, 0, 0.8);
  FARE.barca(m, () => 0.4, null);
  m.m('legno', LE).asta([0, -0.05, 0.12], [0, 1.75, 0.12], 0.035, 0.022, 5);
  m.asta([0, 0.42, 0.12], [0, 0.5, -1.05], 0.022, 0.018, 4);
  m.fl = F_TINTA;
  m.m('stoffa', [1.2, 1.15, 1.02]);
  const P = [];
  for (let i = 0; i <= 4; i++)
    for (let j = 0; j <= 4 - i; j++) {
      const u = j / 4,
        v = i / 4;
      P[i * 5 + j] = [0.2 * sin((u + v * 0.4) * PI * 0.85), 0.52 + 1.15 * v, 0.1 - 1.1 * u * 1];
    }
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4 - i; j++) {
      const a = P[i * 5 + j],
        b = P[i * 5 + j + 1],
        c = P[(i + 1) * 5 + j];
      const T = (p, q, r) => {
        m.tri(p, q, r, [p[2], p[1]], [q[2], q[1]], [r[2], r[1]]);
        m.tri(r, q, p, [r[2], r[1]], [q[2], q[1]], [p[2], p[1]]);
      };
      T(a, b, c);
      if (j < 3 - i) T(b, P[(i + 1) * 5 + j + 1], c);
    }
  m.fl = 0;
  m.a(0, 0.16, -0.5, 0, 1);
  corpoUmano(m, [0.35, 0.42, 0.6], 0.31, {ferma: 1});
  m.a(0, 0, 0);
  return m;
};
const mallaGabbiano = () => {
  const m = new Malla(1 << 9);
  m.m('stoffa', [1.4, 1.4, 1.42]);
  m.asta([0, 0, -0.11], [0, 0.005, 0.1], 0.012, 0.026, 5);
  m.asta([0, 0.005, 0.1], [0, 0.0, 0.15], 0.024, 0.004, 5);
  const ala = s => {
    const v = (x, y, z, k, c) => {
      m.pa = k * 0.9;
      m.m('stoffa', c || [1.4, 1.4, 1.42]);
      m.v(x * s, y, z, 0, 1, 0, x, z, 1);
    };
    const Q = [
      [0.01, 0, 0.05, 0],
      [0.01, 0, -0.05, 0],
      [0.15, 0.02, -0.035, 0.35],
      [0.15, 0.02, 0.06, 0.35],
      [0.31, 0.01, -0.06, 0.9],
      [0.3, 0.01, 0.0, 0.85]
    ];
    for (const T of [
      [0, 1, 2],
      [0, 2, 3],
      [3, 2, 4],
      [3, 4, 5]
    ]) {
      for (const o of [T, [T[2], T[1], T[0]]]) o.forEach(i => v(...Q[i], i === 4 ? [0.35, 0.35, 0.4] : null));
    }
    m.pa = 0;
  };
  ala(1);
  ala(-1);
  return m;
};
const PANNI = [
  [0.72, 0.22, 0.18],
  [0.25, 0.38, 0.62],
  [0.3, 0.5, 0.3],
  [0.8, 0.6, 0.28],
  [0.5, 0.32, 0.5],
  [0.55, 0.42, 0.3],
  [0.85, 0.8, 0.7],
  [0.24, 0.24, 0.3],
  [0.66, 0.42, 0.25],
  [0.4, 0.55, 0.6]
];
// quanta gente c'è in giro: di notte e con la pioggia poca
const FOLLA = {giorno: 1, tramonto: 0.75, notte: 0.2, buio: 0.12};
export function vita(C, O) {
  O = O || {};
  const R = caso(303),
    q = O.poca ? 0.55 : 1,
    fermo = !!O.ferma,
    G = DATI.giri
      .map(L => {
        const S = [0];
        for (let i = 1; i < L.length; i++) S.push(S[i - 1] + hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); // quanto ci si può scostare dal mezzo della strada senza finire contro un muro
        const m = L.map((p, i) => {
          const a = L[max(0, i - 1)],
            b = L[min(L.length - 1, i + 1)],
            l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
            nx = -(b[1] - a[1]) / l,
            nz = (b[0] - a[0]) / l;
          for (const k of [0.34, 0.26, 0.18, 0.1])
            if (
              [1, -1].every(
                s =>
                  !occupato(p[0] + nx * k * s, p[1] + nz * k * s, 0.1) &&
                  (sulPonte(p[0] + nx * k * s, p[1] + nz * k * s) || riva(p[0] + nx * k * s, p[1] + nz * k * s) > 0.15)
              )
            )
              return k;
          return 0;
        });
        return {L, S, m, l: S[S.length - 1], y: L.map(p => (sulPonte(...p) ? 0.02 : alt(...p)))};
      })
      .filter(g => g.l > 4);
  const NP = round(58 * q),
    NG = round(12 * q),
    PE = [],
    GU = [],
    CA = [],
    VE = [],
    GA = [];
  // chi cammina: ognuno ha la sua strada, il suo passo, un vestito
  for (let i = 0; i < NP; i++) {
    const g = G[floor(R() * G.length)];
    PE.push({
      g,
      v: 0.2 + R() * 0.13,
      f: R() * 400,
      lat: 0.1 + R() * 0.2,
      c: PANNI[floor(R() * PANNI.length)].map(v => v * (0.85 + R() * 0.4)),
      s: 0.9 + R() * 0.25
    });
  }
  // chi sta fermo a parlare o a comprare, in piazza e ai pozzi
  const S = DATI.statua;
  for (let i = 0; i < 14 * q; i++) {
    const a = i * 2.399,
      r = 3 + R() * 3.4,
      x = S[0] + cos(a) * r * 1.12,
      z = S[1] + sin(a) * r * 0.86;
    if (riva(x, z) < 0.5 || casaA(x, z, 0.2)) continue;
    for (let j = 0; j < (R() < 0.7 ? 2 : 1); j++) {
      const b = R() * TAU;
      PE.push({
        x: x + (j ? 0.17 : 0),
        z: z + (j ? 0.05 : 0),
        a: j ? -PI / 2 : PI / 2 + b * 0.1,
        f: R() * 9,
        c: PANNI[floor(R() * PANNI.length)],
        s: 0.92 + R() * 0.2,
        y: alt(x, z)
      });
    }
  }
  DATI.pozzi.forEach(p => {
    if (R() < 0.8)
      PE.push({
        x: p[0] + 0.62,
        z: p[1] + 0.15,
        a: -PI / 2,
        f: R() * 9,
        c: PANNI[floor(R() * PANNI.length)],
        s: 1,
        y: alt(p[0] + 0.62, p[1] + 0.15)
      });
  });
  // le guardie: ai bastioni ferme, le altre di ronda
  DATI.bastioni.forEach((b, i) => {
    const v = DATI.vie[i].p,
      e = v[v.length - 1],
      u = v[v.length - 2],
      l = hypot(e[0] - u[0], e[1] - u[1]),
      d = [(e[0] - u[0]) / l, (e[1] - u[1]) / l];
    for (const s of [-1, 1]) {
      const x = e[0] - d[0] * 1.7 - d[1] * 0.62 * s,
        z = e[1] - d[1] * 1.7 + d[0] * 0.62 * s;
      GU.push({x, z, y: alt(x, z), a: atan2(-d[0], -d[1]), f: R() * 9});
    }
  });
  for (let i = 0; i < NG; i++) GU.push({g: G[(i * 3) % G.length], v: 0.19, f: R() * 300, lat: 0.12, ronda: 1});
  const lunghe = G.filter(g => g.l > 19);
  for (let i = 0; i < (O.poca ? 2 : 4); i++) CA.push({g: lunghe[i % lunghe.length], v: 0.24, f: i * 61, lat: 0.16, largo: 1});
  for (let i = 0; i < (O.poca ? 3 : 5); i++)
    VE.push({
      cx: [14, 20, 9, 24, 9][i],
      cz: [50, 58, 42, 64, 62][i],
      rx: [7, 9, 5, 8, 5][i],
      rz: [5, 5, 6, 4, 4][i],
      v: 0.018 + i * 0.003,
      f: i * 1.7,
      c: [
        [1.1, 1, 0.85],
        [1.1, 0.55, 0.42],
        [1, 0.92, 0.7],
        [0.75, 0.85, 1],
        [1.1, 0.8, 0.5]
      ][i]
    });
  // le vele stanno al largo: se il giro tocca la riva si stringe
  VE.forEach(p => {
    for (let k = 0; k < 8; k++) {
      let ok = true;
      for (let a = 0; a < 16 && ok; a++) {
        const x = p.cx + cos((a / 16) * TAU) * p.rx,
          z = p.cz + sin((a / 16) * TAU) * p.rz;
        ok = x > 1.5 && z < H - 1.5 && riva(x, z) < -1.8;
      }
      if (ok) break;
      p.rx *= 0.84;
      p.rz *= 0.84;
      p.cx -= 0.35;
      p.cz += 0.1;
    }
  });
  for (let i = 0; i < round(12 * q); i++)
    GA.push({
      cx: 22 + R() * 16,
      cz: 38 + R() * 16,
      r: 2.5 + R() * 6,
      h: 3 + R() * 3.4,
      v: 0.22 + R() * 0.16,
      f: R() * 9,
      s: 0.9 + R() * 0.4,
      g: R() < 0.5 ? 1 : -1
    });
  const st = n => ({d: new Float32Array(n * 12), n: 0}),
    B = [st(PE.length), st(PE.length), st(PE.length), st(GU.length), st(CA.length), st(VE.length), st(GA.length)],
    lumi = [];
  const P = [0, 0, 0, 0, 0]; // x y z giro cammina
  // dove si trova uno che va e viene per la sua strada, con una sosta a ogni capo
  function passo(p, t) {
    const g = p.g,
      so = (2.4 / p.v) * 0.2,
      T = g.l / p.v,
      per = 2 * (T + so);
    let u = (t + p.f) % per,
      dir = 1,
      s,
      muove = 1;
    if (u < T) s = u * p.v;
    else if (u < T + so) {
      s = g.l;
      muove = 0;
      dir = 1 - 2 * min(1, ((u - T) / so) * 1.6);
    } else if (u < 2 * T + so) {
      s = g.l - (u - T - so) * p.v;
      dir = -1;
    } else {
      s = 0;
      muove = 0;
      dir = -1 + 2 * min(1, ((u - 2 * T - so) / so) * 1.6);
    }
    let i = 1;
    const S = g.S;
    let a = 0,
      b = S.length - 1;
    while (b - a > 1) {
      const c = (a + b) >> 1;
      if (S[c] <= s) a = c;
      else b = c;
    }
    i = b;
    const k = (s - S[i - 1]) / (S[i] - S[i - 1] || 1),
      A = g.L[i - 1],
      Z = g.L[i],
      dx = Z[0] - A[0],
      dz = Z[1] - A[1];
    // la direzione si ammorbidisce guardando il tratto dopo
    const N = g.L[min(g.L.length - 1, i + 1)],
      M = g.L[max(0, i - 2)],
      w = k,
      ex = (1 - w) * (Z[0] - M[0]) + w * (N[0] - A[0]),
      ez = (1 - w) * (Z[1] - M[1]) + w * (N[1] - A[1]),
      m = hypot(ex, ez) || 1;
    const la = min(p.lat, g.m[i - 1] + (g.m[i] - g.m[i - 1]) * k) * dir;
    P[0] = A[0] + dx * k - (ez / m) * la;
    P[2] = A[1] + dz * k + (ex / m) * la;
    P[1] = g.y[i - 1] + (g.y[i] - g.y[i - 1]) * k;
    P[3] = dir >= 0 ? atan2(ex, ez) + ((1 - dir) * PI) / 2 : atan2(-ex, -ez) - ((1 + dir) * PI) / 2;
    P[4] = muove;
  }
  const scrivi = (o, x, y, z, a, c, s, f, am, mo, ro) => {
      const d = o.d,
        i = o.n * 12;
      d[i] = x;
      d[i + 1] = y;
      d[i + 2] = z;
      d[i + 3] = a;
      d[i + 4] = c[0];
      d[i + 5] = c[1];
      d[i + 6] = c[2];
      d[i + 7] = s;
      d[i + 8] = f;
      d[i + 9] = am;
      d[i + 10] = mo || 0;
      d[i + 11] = ro || 0;
      o.n++;
    },
    DIV = [0.62, 0.2, 0.18],
    UNO = [1, 1, 1];
  PE.forEach((p, i) => {
    p.t = [0, 1, 0, 1, 2, 1, 0][i % 7];
    if (p.t < 2 && i % 9 === 4) p.s *= 0.68;
  });
  return {
    tipi: [mallaPersona('uomo'), mallaPersona('donna'), mallaPersona('cappa'), mallaGuardia(), mallaCarro(), mallaVela(), mallaGabbiano()],
    lumi,
    gente: () => [B[0].n + B[1].n + B[2].n].concat(B.slice(3).map(b => b.n)),
    passo(t, dist) {
      if (fermo) t = 40;
      const notte = C.ora === 'notte' || C.ora === 'buio',
        brutto = C.meteo === 'pioggia' || C.meteo === 'neve',
        k = (FOLLA[C.ora] || 1) * (brutto ? 0.4 : C.meteo === 'nebbia' ? 0.7 : 1);
      B.forEach(b => {
        b.n = 0;
      });
      lumi.length = 0;
      const lontano = O.poca && dist > 88;
      if (!lontano) {
        const n = ceil(PE.length * k);
        for (let i = 0; i < n; i++) {
          const p = PE[(i * 7) % PE.length === undefined ? i : (i * 7) % PE.length];
          if (!p) continue;
          if (p.g) {
            passo(p, t);
            const f = (t + p.f) * p.v * 26;
            scrivi(B[p.t], P[0], P[1] + (P[4] ? abs(sin(f)) * 0.012 : 0), P[2], P[3], p.c, p.s, f, P[4] ? 0.11 : 0);
          } else scrivi(B[p.t], p.x, p.y, p.z, p.a + sin(t * 0.5 + p.f) * 0.25, p.c, p.s, t * 2 + p.f, 0.012);
        }
        GU.forEach((p, i) => {
          if (p.ronda && !notte && i % 2) return;
          if (p.g) {
            passo(p, t);
            const f = (t + p.f) * p.v * 26;
            scrivi(B[3], P[0], P[1], P[2], P[3], DIV, 1.06, f, P[4] ? 0.11 : 0);
            if (notte && lumi.length < 14) lumi.push([P[0] + 0.12, P[1] + 0.42, P[2], 0.75, 1, 0.62, 0.28, 0.55]);
          } else scrivi(B[3], p.x, p.y, p.z, p.a + sin(t * 0.3 + p.f) * 0.12, DIV, 1.08, 0, 0);
        });
      }
      if ((!notte && !brutto) || C.ora === 'tramonto')
        CA.forEach(p => {
          passo(p, t);
          const f = (t + p.f) * p.v * 20;
          scrivi(B[4], P[0], P[1], P[2], P[3], UNO, 1, f, P[4] ? 0.13 : 0);
        });
      if (!brutto)
        VE.forEach((p, i) => {
          const a = t * p.v + p.f,
            x = p.cx + cos(a) * p.rx,
            z = p.cz + sin(a) * p.rz,
            dx = -sin(a) * p.rx,
            dz = cos(a) * p.rz;
          scrivi(B[5], x, -0.1 + sin(t * 0.9 + i) * 0.015, z, atan2(dx, dz), p.c, 1, 0, 0, 0, sin(t * 0.7 + i * 2) * 0.045);
          if (notte && lumi.length < 16) lumi.push([x, 0.55, z, 0.8, 1, 0.72, 0.36, 0.5]);
        });
      if (!notte && !brutto)
        GA.forEach(p => {
          const a = t * p.v * p.g + p.f,
            r = p.r * (1 + 0.25 * sin(t * 0.13 + p.f)),
            x = p.cx + cos(a) * r,
            z = p.cz + sin(a) * r * 0.8,
            pl = sin(t * 0.35 + p.f * 2) > 0.25;
          scrivi(
            B[6],
            x,
            p.h + sin(t * 0.4 + p.f) * 0.6,
            z,
            atan2(-sin(a) * p.g, cos(a) * p.g * 0.8),
            UNO,
            p.s,
            t * 9 + p.f * 5,
            pl ? 0.02 : 0.24,
            1,
            -p.g * 0.35
          );
        });
      return B;
    }
  };
}
