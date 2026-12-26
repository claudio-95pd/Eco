// Dorea in 3D: la città ricalcata casa per casa dal disegno del master. Ogni casa, torre, giardino e molo sta dove l'ha disegnato lui;
// altezze, tetti e colori sono fatti qui. Le misure sono in unità da 10 punti del disegno (1184×861), a partire da O.
// dorea(ora,meteo) dà un «campo» che il diorama sa disegnare: stesso motore, stesse luci, stesso tempo dei campi di battaglia.
import {Malla, FARE, F_SUOLO, F_ALTO, F_COSA, F_FIN, F_MURO, rumore} from './forme3d.js';
import {DATI} from './dorea-dati.js';
const {PI, sin, cos, abs, min, max, floor, ceil, round, hypot, sqrt, atan2} = Math,
  TAU = PI * 2;
const FOGLIO = [1184, 861]; // il disegno da cui nasce, in punti
export const W = DATI.w,
  H = DATI.h,
  O = DATI.o,
  U = DATI.u;
// da un punto della mappa (0–1 sul foglio) alla città, e ritorno
export const daFoglio = (a, b) => [(a * FOGLIO[0] - O[0]) / U, (b * FOGLIO[1] - O[1]) / U],
  aFoglio = (x, y) => [(x * U + O[0]) / FOGLIO[0], (y * U + O[1]) / FOGLIO[1]];
export const NOMI = [
  {n: 'Piazza dell’Ordine del Padre', x: DATI.statua[0], y: DATI.statua[1] + 4.6, k: 'p'},
  {n: 'Via dell’Eroe Vericano', x: 46.4, y: 17.5, k: 'v'},
  {n: 'Via Luminaria', x: 69.5, y: 30.4, k: 'v'},
  {n: 'Via Oltrelago', x: 51.6, y: 45.5, k: 'v'},
  {n: 'Lago Chiana', x: 16, y: 54, k: 'l'},
  {n: 'Foresta Delatar', x: 77, y: 63, k: 'f'},
  {n: 'Fattorie Vericane', x: 14, y: 9.5, k: 'f'}
];
export const RIF = DATI.rif; // le macchie di colore del foglio, per far combaciare un'altra foto dello stesso disegno
// dal foglio in larghezze (come le macchie) alla città, e ritorno
export const daLarg = p => [(p[0] * FOGLIO[0] - O[0]) / U, (p[1] * FOGLIO[0] - O[1]) / U],
  aLarg = p => [(p[0] * U + O[0]) / FOGLIO[0], (p[1] * U + O[1]) / FOGLIO[0]];
const caso = s => {
  let i = (s * 7919 + 13) % 2147483647;
  if (i <= 0) i += 2147483646;
  return () => {
    i = (i * 16807) % 2147483647;
    return (i - 1) / 2147483646;
  };
};
const dentro = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [a, b] = P[i],
      [d, e] = P[j];
    if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c;
  }
  return c;
};
const segm = (x, y, a, b) => {
  const dx = b[0] - a[0],
    dy = b[1] - a[1],
    t = max(0, min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return hypot(x - a[0] - dx * t, y - a[1] - dy * t);
};
const LAGO = DATI.riva.concat([
  [DATI.riva[DATI.riva.length - 1][0], 200],
  [-200, 200],
  [-200, DATI.riva[0][1]]
]);
const smo = t => {
  t = max(0, min(1, t));
  return t * t * (3 - 2 * t);
};
// quanto si è lontani dalla riva: positivo a terra, negativo nel lago
const riva = (x, y) => {
  let d = 1e9;
  for (let i = 1; i < DATI.riva.length; i++) d = min(d, segm(x, y, DATI.riva[i - 1], DATI.riva[i]));
  return dentro(LAGO, x, y) ? -d : d;
};
const LIVELLO = -0.1;
let RV = null,
  AL = null;
const NR = 2; // la riva e le altezze, ogni mezza unità
function campi() {
  if (AL) return;
  const w = W * NR + 1,
    h = H * NR + 1;
  RV = new Float32Array(w * h);
  AL = new Float32Array(w * h);
  const S = DATI.statua;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = i / NR,
        y = j / NR,
        d = riva(x, y);
      RV[j * w + i] = d;
      // la città sale dal lago verso la cattedrale e i colli Vericani; la piazza è in piano
      let a = d < 0 ? -0.12 - 0.62 * smo(-d / 7) : -0.12 + 0.5 * smo(d / 3.2) + 0.75 * smo((d - 3) / 20) + 0.9 * smo((d - 16) / 34);
      const c = 1.7 * Math.exp(-(((x - 14) / 16) ** 2 + ((y - 6) / 12) ** 2));
      a += d > 0 ? c : 0;
      a += (rumore(x * 0.16, y * 0.16) - 0.5) * 0.55 * smo(d / 8);
      const q = hypot(x - S[0], (y - S[1]) * 1.15);
      a = a + (1.02 - a) * smo((11.5 - q) / 4);
      AL[j * w + i] = a;
    }
}
const camp = (A, x, y) => {
  const w = W * NR + 1,
    h = H * NR + 1,
    X = max(0, min(w - 1.001, x * NR)),
    Y = max(0, min(h - 1.001, y * NR)),
    i = floor(X),
    j = floor(Y),
    u = X - i,
    v = Y - j,
    k = j * w + i;
  return (A[k] * (1 - u) + A[k + 1] * u) * (1 - v) + (A[k + w] * (1 - u) + A[k + w + 1] * u) * v;
};
export const alt = (x, y) => {
  campi();
  return camp(AL, x, y);
};
const via = [...DATI.vie.map(v => v.p)];
const sulPonte = (x, y) => DATI.moli.some(m => dentro(m, x, y));

/* ---------------------------------------------------------------- pezzi */
const taglia = (P, f) => {
  const o = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length],
      p = f(a),
      q = f(b);
    if (p >= 0) o.push(a);
    if (p >= 0 !== q >= 0) {
      const t = p / (p - q);
      o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return o;
};
const verso = P => {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i],
      b = P[(i + 1) % P.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s < 0 ? P : P.slice().reverse();
};
// i lati di una pianta, con la direzione e la normale che guarda fuori
const lati = P =>
  P.map((a, i) => {
    const b = P[(i + 1) % P.length],
      l = hypot(b[0] - a[0], b[1] - a[1]) || 1,
      d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
    return {a, b, l, d, n: [-d[1], d[0]]};
  });
const centro = P => {
  let x = 0,
    y = 0;
  P.forEach(p => {
    x += p[0];
    y += p[1];
  });
  return [x / P.length, y / P.length];
};
const allarga = (P, o) => {
  const L = lati(P);
  return P.map((p, i) => {
    const A = L[(i - 1 + P.length) % P.length],
      B = L[i],
      k = 1 + A.n[0] * B.n[0] + A.n[1] * B.n[1],
      z = k < 0.35 ? 0.35 : k;
    return [p[0] + ((A.n[0] + B.n[0]) / z) * o, p[1] + ((A.n[1] + B.n[1]) / z) * o];
  });
};
function parete(m, E, y0, y1, s, o) {
  o = o || {};
  const f = o.f || 0,
    a = [E.a[0] + E.n[0] * f, E.a[1] + E.n[1] * f],
    b = [E.b[0] + E.n[0] * f, E.b[1] + E.n[1] * f],
    u = ((E.a[0] + E.a[1]) * s) % 1;
  m.q(
    [a[0], y0, a[1]],
    [b[0], y0, b[1]],
    [b[0], y1, b[1]],
    [a[0], y1, a[1]],
    [u, 0, u + E.l * s, (y1 - y0) * s],
    o.om || [0.55, 0.55, 1, 1]
  );
}
// un riquadro sul muro: da t0 a t1 lungo il lato (in unità), da y0 a y1
function riq(m, E, t0, t1, y0, y1, f, s) {
  const p = (t, y) => [E.a[0] + E.d[0] * t + E.n[0] * f, y, E.a[1] + E.d[1] * t + E.n[1] * f];
  m.q(p(t0, y0), p(t1, y0), p(t1, y1), p(t0, y1), [t0 * s, y0 * s, t1 * s, y1 * s]);
}
let POCA = false; // sui telefoni: meno minuzie, stessa città
// un riquadro che porta una tessera intera (finestra, porta, imposta…): uv = [sinistra, alto, destra, basso] della tessera
function tess(m, E, t0, t1, y0, y1, f, uv) {
  const p = (t, y) => [E.a[0] + E.d[0] * t + E.n[0] * f, y, E.a[1] + E.d[1] * t + E.n[1] * f],
    [a, b, c, d] = uv || [0.015, 0.015, 0.985, 0.985];
  m.q(p(t0, y0), p(t1, y0), p(t1, y1), p(t0, y1), [a, d, c, b]);
}
// un'asse che sporge dal muro: il davanti e il sopra (davanzali, gradini, cornici)
function sporge(m, E, t0, t1, y0, y1, f0, f1, s, capi) {
  const p = (t, y, f) => [E.a[0] + E.d[0] * t + E.n[0] * f, y, E.a[1] + E.d[1] * t + E.n[1] * f],
    u = (t0 * 3.7 + y0 * 2.1) % 1,
    l = t1 - t0;
  m.q(p(t0, y0, f1), p(t1, y0, f1), p(t1, y1, f1), p(t0, y1, f1), [u, 0, u + l * s, (y1 - y0) * s], [0.72, 0.72, 1, 1]);
  m.q(p(t0, y1, f1), p(t1, y1, f1), p(t1, y1, f0), p(t0, y1, f0), [u, 0.3, u + l * s, 0.3 + (f1 - f0) * s]);
  if (capi) {
    m.q(p(t0, y0, f0), p(t0, y0, f1), p(t0, y1, f1), p(t0, y1, f0), [0, 0, 0.1, 0.1], [0.7, 0.7, 0.9, 0.9]);
    m.q(p(t1, y0, f1), p(t1, y0, f0), p(t1, y1, f0), p(t1, y1, f1), [0, 0, 0.1, 0.1], [0.7, 0.7, 0.9, 0.9]);
  }
}
// una trave obliqua a filo del muro
function trave(m, E, t0, y0, t1, y1, w, f) {
  const l = hypot(t1 - t0, y1 - y0) || 1,
    nx = ((-(y1 - y0) / l) * w) / 2,
    ny = (((t1 - t0) / l) * w) / 2,
    p = (t, y) => [E.a[0] + E.d[0] * t + E.n[0] * f, y, E.a[1] + E.d[1] * t + E.n[1] * f];
  m.q(p(t0 - nx, y0 - ny), p(t1 - nx, y1 - ny), p(t1 + nx, y1 + ny), p(t0 + nx, y0 + ny), [0, 0, l * 1.2, 0.06]);
}
// il tetto: una falda per lato, tagliata dove incontra le altre; colmi e displuvi hanno i loro coppi, i timpani le assi di bordo
function tetto(m, P, ye, pe, o) {
  const L = lati(P),
    n = P.length;
  let R = L.map((_, i) => i);
  if (o.timpani) {
    R = o.falde;
  }
  const di = (i, p) => -((p[0] - L[i].a[0]) * L[i].n[0] + (p[1] - L[i].a[1]) * L[i].n[1]),
    ov = o.ov == null ? 0.13 : o.ov,
    Q0 = allarga(P, ov);
  let cima = ye;
  const mat = o.mat || 'tegole',
    col = o.col || [1, 1, 1],
    s = o.s || 1.1,
    visti = new Set(),
    colmi = [],
    bordi = [];
  m.m(mat, col);
  for (const i of R) {
    let F = Q0;
    for (const j of R) if (j !== i && F.length) F = taglia(F, p => di(j, p) - di(i, p));
    if (F.length < 3) continue;
    const N = [L[i].n[0] * pe, 1, L[i].n[1] * pe],
      l = hypot(...N),
      nn = N.map(v => v / l),
      V = F.map(p => {
        const d = di(i, p),
          y = ye + d * pe;
        if (y > cima) cima = y;
        const u = (p[0] - L[i].a[0]) * L[i].d[0] + (p[1] - L[i].a[1]) * L[i].d[1];
        return [p[0], y, p[1], u * s, d * s * 1.25, 0.8 + 0.32 * min(1, max(0, d))];
      });
    for (let k = 1; k < V.length - 1; k++) for (const q of [V[0], V[k], V[k + 1]]) m.v(q[0], q[1], q[2], ...nn, q[3], q[4], q[5]);
    for (let k = 0; k < V.length; k++) {
      const a = V[k],
        b = V[(k + 1) % V.length],
        q = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2],
        lu = hypot(b[0] - a[0], b[2] - a[2]);
      if (lu < 0.12) continue;
      const da = di(i, q);
      if (R.some(j => j !== i && abs(di(j, q) - da) < 0.006)) {
        const h = `${round(q[0] * 40)},${round(q[1] * 40)}`;
        if (!visti.has(h)) {
          visti.add(h);
          colmi.push([a, b]);
        }
      } else if (abs(a[1] - b[1]) > 0.02) bordi.push([a, b]);
    }
  }
  if (o.timpani) {
    m.m(o.muro, o.mcol);
    for (let k = 0; k < n; k++) {
      if (R.includes(k)) continue;
      const E = L[k],
        a = min(...R.map(i => di(i, E.a))),
        b = min(...R.map(i => di(i, E.b)));
      let t = 0.5,
        best = -1;
      for (let j = 0; j <= 12; j++) {
        const p = [E.a[0] + ((E.b[0] - E.a[0]) * j) / 12, E.a[1] + ((E.b[1] - E.a[1]) * j) / 12],
          d = min(...R.map(i => di(i, p)));
        if (d > best) {
          best = d;
          t = j / 12;
        }
      }
      const p = [E.a[0] + (E.b[0] - E.a[0]) * t, E.a[1] + (E.b[1] - E.a[1]) * t];
      m.tri(
        [E.a[0], ye + a * pe, E.a[1]],
        [E.b[0], ye + b * pe, E.b[1]],
        [p[0], ye + best * pe, p[1]],
        [0, 0],
        [E.l * 0.9, 0],
        [E.l * 0.45, best * 0.9]
      );
      if (o.tim) o.tim(E, t * E.l, ye, best * pe);
    }
  }
  // il bordo del tetto, un filo di spessore
  if (o.bordo !== false) {
    m.m('legno', [0.42, 0.34, 0.29]);
    const LQ = lati(Q0);
    LQ.forEach((E, i) => {
      if (o.timpani && !R.includes(i)) return;
      const y = p => ye + min(...R.map(j => di(j, p))) * pe;
      const a = y(E.a),
        b = y(E.b);
      m.q(
        [E.a[0], a - 0.055, E.a[1]],
        [E.b[0], b - 0.055, E.b[1]],
        [E.b[0], b + 0.004, E.b[1]],
        [E.a[0], a + 0.004, E.a[1]],
        [0, 0, E.l, 0.05]
      );
    });
  }
  const r = o.colmo == null ? 0.042 : o.colmo;
  if (r && !POCA) {
    m.m(
      mat === 'assi' ? 'legno' : mat,
      col.map(v => v * (mat === 'paglia' ? 1.08 : 0.86))
    );
    for (const [a, b] of colmi) m.asta([a[0], a[1] + r * 0.25, a[2]], [b[0], b[1] + r * 0.25, b[2]], r, r, 5, 2.2);
    m.m('legno', [0.5, 0.41, 0.34]);
    for (const [a, b] of bordi) m.asta([a[0], a[1] - 0.012, a[2]], [b[0], b[1] - 0.012, b[2]], 0.026, 0.026, 4, 1.4);
  }
  return cima;
}
// un comignolo: la canna di mattoni, la lastra, i vasi di coccio
function comignolo(m, x, z, y0, y1, r) {
  m.m('mattoni', [0.86, 0.8, 0.76]).box(x, y0, z, 0.15, y1 - y0, 0.19, {s: 1.6, cima: 0.35, r});
  m.m('lastre', [0.95, 0.92, 0.88]).box(x, y1, z, 0.21, 0.035, 0.25, {s: 1.5, r});
  m.m('mattoni', [1.05, 0.72, 0.58]);
  const c = cos(r),
    s = sin(r);
  for (const k of [-0.05, 0.05])
    m.tornio(
      [
        [0.034, y1 + 0.035],
        [0.03, y1 + 0.12],
        [0.038, y1 + 0.135],
        [0.02, y1 + 0.135]
      ],
      6,
      {x: x + s * k, z: z + c * k, s: 2}
    );
}
// un abbaino sulla falda di E: la facciatina con la finestra e il suo tettuccio
function abbaino(m, E, t, ye, pe, st, lu) {
  const a = 0.16,
    w = 0.15,
    h = 0.2,
    p = (u, y, d) => [E.a[0] + E.d[0] * u - E.n[0] * d, y, E.a[1] + E.d[1] * u - E.n[1] * d],
    y0 = ye + a * pe - 0.02,
    y1 = y0 + h + 0.02,
    dl = (y1 - ye) / pe,
    cy = y1 + w * 0.8,
    dc = (cy - ye) / pe;
  m.m(st.muro, st.mcol);
  const l = p(t - w, y0, a),
    r = p(t + w, y0, a),
    L1 = p(t - w, y1, a),
    R1 = p(t + w, y1, a);
  m.q(l, r, R1, L1, [0, 0, 0.3, 0.2]);
  m.tri(L1, R1, p(t, cy, a), [0, 0], [0.3, 0], [0.15, 0.1]);
  m.tri(p(t - w, y1, dl), l, L1, [0, 0.2], [0.2, 0], [0.2, 0.2]);
  m.tri(r, p(t + w, y1, dl), R1, [0, 0], [0.2, 0.2], [0, 0.2]);
  m.fl |= F_FIN;
  m.m('finestra', [1, 0.7, 0.34], lu ? 0.95 : 0.06);
  tess(m, {a: p(t, 0, a).filter((_, i) => i !== 1), d: E.d, n: E.n}, -0.075, 0.075, y0 + 0.025, y1 - 0.005, 0.008);
  m.fl &= ~F_FIN;
  const o = 0.045,
    g = a - 0.06;
  m.m(st.tmat || 'tegole', st.tcol);
  const A = p(t - w - o, y1 - o * 0.8, g),
    B = p(t, cy, g),
    C = p(t, cy, dc),
    D = p(t - w - o, y1 - o * 0.8, (y1 - o * 0.8 - ye) / pe),
    A2 = p(t + w + o, y1 - o * 0.8, g),
    D2 = p(t + w + o, y1 - o * 0.8, (y1 - o * 0.8 - ye) / pe);
  m.q(A, B, C, D, [0, 0, 0.3, 0.4]);
  m.q(B, A2, D2, C, [0, 0, 0.3, 0.4]);
  m.m('legno', [0.5, 0.41, 0.34]);
  m.asta(A, B, 0.018, 0.018, 4);
  m.asta(B, A2, 0.018, 0.018, 4);
}
// una casa: più corpi che si incrociano, ognuno col suo tetto. st: {muro,mcol,tcol,pe,piani,fh,telaio,sbalzo,imp,arc…}
function corpo(m, P, altri, y0, h, st, R, out) {
  P = verso(P);
  const L = lati(P),
    ye = h,
    c = centro(P);
  m.fl = F_MURO | F_ALTO;
  m.cx = max(0, min(W - 1, floor(c[0])));
  m.cy = max(0, min(H - 1, floor(c[1])));
  const sb = st.sbalzo && st.piani > 1 ? 0.07 : 0,
    su = max(...P.map(p => alt(...p))) + st.fh + 0.02,
    P1 = sb ? verso(allarga(P, sb)) : P,
    L1 = sb ? lati(P1) : L;
  L.forEach(E => {
    m.m(sb ? st.muroT : st.muro, sb ? st.mcolT : st.mcol);
    parete(m, E, y0, sb ? su : ye, 1.25);
  });
  if (sb) {
    L1.forEach((E, i) => {
      m.m(st.muro, st.mcol);
      parete(m, E, su, ye, 1.25);
      const Q = L[i];
      m.m('legno', [0.32, 0.26, 0.22]);
      m.q([E.a[0], su, E.a[1]], [E.b[0], su, E.b[1]], [Q.b[0], su, Q.b[1]], [Q.a[0], su, Q.a[1]], [0, 0, E.l, 0.1]);
    });
  }
  const lung = L.map((E, i) => i).sort((a, b) => L[b].l - L[a].l),
    qua = P.length === 4 && abs(L[0].d[0] * L[1].d[0] + L[0].d[1] * L[1].d[1]) < 0.3;
  let falde = null;
  if (qua && st.timp) {
    falde = [lung[0], (lung[0] + 2) % 4];
  }
  const larg = qua ? min(L[0].l, L[1].l) : 0,
    pe = st.pe * (larg > 2.6 || (!qua && P.length > 4) ? 0.72 : 1),
    libero = (E, t, k) => {
      const x = E.a[0] + E.d[0] * t + E.n[0] * k,
        z = E.a[1] + E.d[1] * t + E.n[1] * k;
      return !altri.some(A => dentro(A, x, z));
    },
    lume = () => {
      m.fl = F_MURO | F_ALTO | F_FIN;
      return R() < (st.acc || 0.5) ? 0.95 : 0.06;
    },
    fin = (E, t, y, w, hh, f, k) => {
      const e = lume();
      m.m(k || 'finestra', [1, 0.7, 0.34], e);
      tess(m, E, t - w, t + w, y, y + hh, f, k === 'arcata' ? [0.1, 0.01, 0.9, 0.995] : null);
      m.fl = F_MURO | F_ALTO;
    };
  const cima = tetto(m, P1, ye, pe, {
    col: st.tcol,
    mat: st.tmat,
    timpani: !!falde,
    falde,
    muro: st.muro,
    mcol: st.mcol,
    s: st.ts,
    colmo: st.tmat === 'paglia' ? 0.075 : 0.042,
    ov: st.tmat === 'paglia' ? 0.19 : 0.13,
    tim: (E, t, y, a) => {
      if (!libero(E, t, 0.12)) return;
      if (a > 0.34) fin(E, t, y + a * 0.12, 0.07, 0.19, 0.014);
      if (st.telaio) {
        m.m('legno', [0.46, 0.38, 0.32]);
        riq(m, E, 0.02, E.l - 0.02, y - 0.02, y + 0.03, 0.012, 1.2);
        if (a > 0.6) trave(m, E, t, y + 0.02, t, y + a - 0.06, 0.045, 0.011);
      }
    }
  });
  // muri: zoccolo di pietra, travi, finestre, la porta
  L.forEach((E, li) => {
    if (E.l < 0.55) return;
    const cop = !libero(E, E.l / 2, 0.12);
    if (cop && E.l < 1.6) return;
    const terra = max(alt(...E.a), alt(...E.b)),
      U = L1[li],
      nl = max(1, floor(E.l / 0.58)),
      nu = max(1, floor(U.l / 0.58));
    if (!st.povera) {
      m.m('muro', [0.84, 0.8, 0.76]);
      sporge(m, E, -0.03, E.l + 0.03, y0, terra + 0.075, 0, 0.032, 1);
    }
    if (st.telaio) {
      m.m('legno', [0.46, 0.38, 0.32]);
      for (let k = 1; k < st.piani; k++) riq(m, U, 0, U.l, terra + k * st.fh - 0.03, terra + k * st.fh + 0.03, 0.012, 1.2);
      const b = sb ? su : terra;
      riq(m, U, 0, 0.06, b, ye, 0.012, 1.2);
      riq(m, U, U.l - 0.06, U.l, b, ye, 0.012, 1.2);
      riq(m, U, 0, U.l, ye - 0.05, ye, 0.012, 1.2);
      if (!POCA && U.l > 1)
        for (let k = sb ? 1 : 1; k < st.piani; k++) {
          const a = terra + k * st.fh + 0.03,
            z = min(ye - 0.05, a + st.fh - 0.06),
            q = (k + li) % 2 ? 1 : 0;
          for (const [t, s] of [
            [0.05, 1],
            [U.l - 0.05, -1]
          ])
            trave(m, U, t + (q ? 0 : 0.13 * s), a, t + (q ? 0.13 * s : 0), z, 0.042, 0.011);
        }
    }
    for (let k = 0; k < st.piani; k++) {
      const y = terra + k * st.fh + 0.13,
        X = k && sb ? U : E,
        n = k && sb ? nu : nl,
        pa = X.l / n;
      if (y + 0.2 > ye - 0.02) break;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * pa,
          r = R();
        if (!libero(X, t, 0.14)) continue;
        // due corpi della stessa casa sulla stessa facciata: niente finestre una addosso all'altra
        const fx = X.a[0] + X.d[0] * t,
          fz = X.a[1] + X.d[1] * t;
        if (st.ff) {
          if (st.ff.some(q => abs(q[1] - y) < 0.2 && hypot(q[0] - fx, q[2] - fz) < 0.36)) continue;
          st.ff.push([fx, y, fz]);
        }
        if (k === 0 && li === lung[0] && i === floor(n / 2)) {
          m.m('porta', [1, 1, 1]);
          tess(m, X, t - 0.125, t + 0.125, terra - 0.03, terra + 0.34, 0.02, [0.1, 0.01, 0.9, 1]);
          m.m('lastre', [1, 0.97, 0.92]);
          sporge(m, X, t - 0.15, t + 0.15, terra - 0.08, terra + 0.018, 0, 0.11, 1.4, 1);
          if (r < 0.42 && !POCA) {
            m.m(st.tmat === 'paglia' ? 'paglia' : 'tegole', st.tcol);
            const p = (u, Y, f) => [X.a[0] + X.d[0] * u + X.n[0] * f, Y, X.a[1] + X.d[1] * u + X.n[1] * f];
            m.q(
              p(t - 0.19, terra + 0.385, 0.2),
              p(t + 0.19, terra + 0.385, 0.2),
              p(t + 0.19, terra + 0.47, 0.01),
              p(t - 0.19, terra + 0.47, 0.01),
              [0, 0, 0.42, 0.24]
            );
            m.m('legno', [0.5, 0.41, 0.34]);
            for (const u of [-0.16, 0.16]) m.asta(p(t + u, terra + 0.3, 0.02), p(t + u, terra + 0.39, 0.17), 0.014, 0.014, 3);
          }
          continue;
        }
        if (r < 0.16) continue;
        if (k === 0 && st.arc) {
          fin(X, t, y - 0.03, 0.1, 0.25, 0.012, 'arcata');
          continue;
        }
        const w = 0.07,
          hh = 0.195;
        fin(X, t, y, w, hh, 0.016);
        if (POCA) continue;
        m.m('legno', [0.56, 0.46, 0.38]);
        sporge(m, X, t - w - 0.02, t + w + 0.02, y - 0.028, y, 0, 0.05, 1.2);
        if (st.imp && k && pa > 0.4) {
          m.m('imposta', st.imp);
          const p = (u, Y, f) => [X.a[0] + X.d[0] * u + X.n[0] * f, Y, X.a[1] + X.d[1] * u + X.n[1] * f],
            an = 0.02 + R() * 0.045;
          for (const s of [-1, 1]) {
            const a = t + s * w,
              b = t + s * (w + 0.078),
              A = [a, 0.02],
              B = [b, 0.02 + an],
              [I, J] = s < 0 ? [B, A] : [A, B];
            m.q(p(I[0], y, I[1]), p(J[0], y, J[1]), p(J[0], y + hh, J[1]), p(I[0], y + hh, I[1]), [s < 0 ? 1 : 0, 1, s < 0 ? 0 : 1, 0]);
          }
        }
        if (k && r > 0.9) {
          m.m('legno', [0.62, 0.45, 0.34]);
          sporge(m, X, t - w - 0.03, t + w + 0.03, y - 0.07, y - 0.012, 0, 0.085, 1.4, 1);
          const g = FIORITURE[floor(R() * 5)];
          m.m('fiori', g);
          const p = (u, Y, f) => [X.a[0] + X.d[0] * u + X.n[0] * f, Y, X.a[1] + X.d[1] * u + X.n[1] * f];
          m.q(
            p(t - w - 0.05, y - 0.05, 0.09),
            p(t + w + 0.05, y - 0.05, 0.09),
            p(t + w + 0.05, y + 0.075, 0.05),
            p(t - w - 0.05, y + 0.075, 0.05),
            [0.02, 0.95, 0.98, 0.1]
          );
        }
      }
    }
    // l'edera che sale da un angolo
    if (!POCA && st.edera && li === lung[1] && !cop) {
      const g = [0.3 + R() * 0.12, 0.34 + R() * 0.09, 0.3];
      m.m('fogliame', g);
      m.sw = 0;
      const p = (u, Y, f) => [E.a[0] + E.d[0] * u + E.n[0] * f, Y, E.a[1] + E.d[1] * u + E.n[1] * f];
      for (let i = 0; i < 13; i++) {
        const Y = terra + 0.04 + (i / 13) * (ye - terra) * 0.82,
          t = 0.1 + R() * (0.5 - i * 0.022),
          z = 0.13 + R() * 0.06;
        const f = 0.025 + R() * 0.03;
        if (!libero(E, t, 0.1)) continue;
        m.q(
          p(t - z, Y - z, f),
          p(t + z, Y - z, f + 0.02),
          p(t + z, Y + z, f + 0.02),
          p(t - z, Y + z, f),
          R() < 0.5 ? [0, 1, 1, 0] : [1, 1, 0, 0],
          [0.7, 0.7, 1, 1]
        );
      }
    }
  });
  if (!POCA && !st.povera && st.abb && larg !== 0) {
    const E = lati(P1)[(falde || lung)[0]],
      k = E.l > 3 ? 2 : 1;
    if (E.l > 1.5 && larg > 1.25)
      for (let i = 0; i < k; i++) {
        const t = E.l * (k > 1 ? 0.3 + i * 0.4 : 0.5);
        if (libero(E, t, 0.12)) abbaino(m, E, t, ye, pe, st, R() < 0.5);
      }
  }
  if (st.camino && R() < st.camino) {
    const E = L[lung[0]],
      t = E.l * (0.25 + R() * 0.5),
      i = min(0.5, larg ? larg * 0.3 : 0.35),
      x = E.a[0] + E.d[0] * t - E.n[0] * i,
      z = E.a[1] + E.d[1] * t - E.n[1] * i;
    m.a(0, 0, 0);
    comignolo(m, x, z, ye, cima + 0.12, atan2(-E.d[1], E.d[0]));
    if (out.camini.length < 34 && R() < 0.6) out.camini.push([x, cima + 0.3, z]);
  }
  return cima;
}
const poligono = (x, z, r, n, f) =>
  [...Array(n).keys()].map(i => {
    const a = (i / n) * TAU + (f || 0);
    return [x + cos(a) * r, z + sin(a) * r];
  });
const merli = (m, P, y, h) => {
  lati(verso(P)).forEach(E => {
    const n = max(1, round(E.l / 0.34));
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * E.l;
      m.box(E.a[0] + E.d[0] * t - E.n[0] * 0.06, y, E.a[1] + E.d[1] * t - E.n[1] * 0.06, 0.17, h, 0.12, {
        s: 1,
        r: atan2(-E.d[1], E.d[0]),
        cima: 0.8
      });
    }
  });
};
// una chioma leggera: venti facce, ombreggiate come se fosse tonda
const IC = (() => {
  const p = 1.618,
    l = hypot(1, p),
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
    ].map(a => a.map(q => q / l));
  return {
    v,
    t: [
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
    ]
  };
})();
function chioma(m, x, y, z, r, h, R, b) {
  const g = R() * 6,
    c = cos(g),
    s = sin(g),
    P = IC.v.map(([a, q, e]) => {
      const k = 1 + (R() - 0.5) * 0.34;
      return [(a * c - e * s) * k, q * k, (a * s + e * c) * k];
    });
  for (const t of IC.t)
    for (const i of t) {
      const [a, q, e] = P[i],
        l = hypot(a, q, e) || 1;
      m.v(
        x + a * r,
        y + q * h,
        z + e * r,
        a / l,
        q / l,
        e / l,
        (a * 1.5 + e * 0.9) * r * 1.6,
        (q * 1.5 + e * 0.5 - a * 0.4) * r * 1.6,
        b + (1 - b) * max(0, min(1, (q + 1) / 1.8))
      );
    }
}
// una fronda: cartoncini di foglie attorno a una palla, ognuno con la luce della palla e non la sua; dentro, una massa scura che chiude i buchi
function fronda(m, cx, cy, cz, rx, ry, n, R, col, s, mat) {
  const e = R() * 6;
  for (let i = 0; i < n; i++) {
    const q = 1 - ((i + 0.4) / n) * 1.62,
      a = i * 2.39996 + e,
      h = sqrt(max(0, 1 - q * q)),
      d = [cos(a) * h, q, sin(a) * h],
      r = 0.66 + R() * 0.24,
      p = [cx + d[0] * rx * r, cy + d[1] * ry * r, cz + d[2] * rx * r];
    let N = [d[0] + (R() - 0.5) * 1.25, d[1] * 0.8 + 0.3 + (R() - 0.5) * 0.9, d[2] + (R() - 0.5) * 1.25];
    let l = hypot(...N) || 1;
    N = N.map(v => v / l);
    let U = [N[2], 0, -N[0]];
    l = hypot(...U) || 1;
    U = U.map(v => v / l);
    const V = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]];
    const g = (R() - 0.5) * 2.4,
      cg = cos(g),
      sg = sin(g),
      A = U.map((v, k) => v * cg + V[k] * sg),
      B = V.map((v, k) => v * cg - U[k] * sg),
      z = s * (0.82 + R() * 0.42),
      k = 0.55 + (0.5 * (q + 1)) / 2 + (R() - 0.5) * 0.26;
    m.m(
      mat || 'fogliame',
      col.map(v => v * k)
    );
    const at = (u, v) => [p[0] + (A[0] * u + B[0] * v) * z, p[1] + (A[1] * u + B[1] * v) * z, p[2] + (A[2] * u + B[2] * v) * z],
      lu = (u, v) => {
        const x = [d[0] + (A[0] * u + B[0] * v) * 0.5, d[1] + (A[1] * u + B[1] * v) * 0.5 + 0.28, d[2] + (A[2] * u + B[2] * v) * 0.5],
          y = hypot(...x) || 1;
        return x.map(w => w / y);
      };
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, -1],
      [1, 1],
      [-1, 1]
    ])
      m.v(...at(u, v), ...lu(u, v), 0.5 + u * 0.485, 0.5 - v * 0.485, 1);
  }
}
function albero(m, x, z, k, R, c, semplice) {
  const y = alt(x, z);
  m.cx = max(0, min(W - 1, floor(x)));
  m.cy = max(0, min(H - 1, floor(z)));
  m.fl = F_COSA | F_ALTO;
  m.a(x, y, z, R() * 6, k);
  m.sw = 0;
  m.m('corteccia', [0.86, 0.76, 0.68]);
  const g = c || [0.42 + R() * 0.2, 0.4 + R() * 0.12, 0.36 + R() * 0.1],
    f = POCA ? 0.76 : 1,
    scu = g.map(v => v * 0.62);
  if (semplice) {
    m.asta([0, -0.05, 0], [0.02, 0.55, 0], 0.07, 0.045, 5);
    m.sw = 0.016;
    m.m('foglie', scu);
    chioma(m, 0, 0.9, 0, 0.36, 0.36, R, 0.3);
    fronda(m, 0, 0.9, 0, 0.5, 0.48, round(24 * f), R, g, 0.19);
    m.sw = 0;
    m.a(0, 0, 0);
    return;
  }
  m.asta([0, -0.05, 0], [0.03, 0.32, 0.01], 0.085, 0.06, 6);
  m.asta([0.03, 0.32, 0.01], [-0.02, 0.62, -0.02], 0.06, 0.04, 5);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * TAU + 0.4;
    m.asta([0.01, 0.4, 0], [cos(a) * 0.24, 0.68 + (i % 2) * 0.08, sin(a) * 0.24], 0.032, 0.014, 4);
    m.asta([0, 0.05, 0], [cos(a + 0.6) * 0.15, -0.03, sin(a + 0.6) * 0.15], 0.035, 0.012, 4);
  }
  m.sw = 0.016;
  m.m('foglie', scu);
  chioma(m, 0, 0.86, 0, 0.34, 0.3, R, 0.3);
  chioma(m, 0.02, 1.12, 0.02, 0.24, 0.22, R, 0.35);
  fronda(m, 0, 0.84, 0, 0.46, 0.4, round(28 * f), R, g, 0.15);
  fronda(
    m,
    0.02,
    1.15,
    0.02,
    0.33,
    0.3,
    round(20 * f),
    R,
    g.map(v => v * 1.08),
    0.14
  );
  const b = R() * 6;
  for (let i = 0; i < 2; i++) {
    const a = b + i * 2.6,
      q = [cos(a) * 0.27, 0.74 + i * 0.05, sin(a) * 0.27];
    fronda(
      m,
      q[0],
      q[1],
      q[2],
      0.29,
      0.24,
      round(14 * f),
      R,
      g.map(v => v * (0.93 + R() * 0.12)),
      0.135
    );
  }
  m.sw = 0;
  m.a(0, 0, 0);
}
// un abete: rami a ventaglio, più corti verso la punta
function abete(m, x, z, k, R) {
  m.cx = max(0, min(W - 1, floor(x)));
  m.cy = max(0, min(H - 1, floor(z)));
  m.fl = F_COSA | F_ALTO;
  m.a(x, alt(x, z), z, R() * 6, k);
  m.sw = 0;
  m.m('corteccia', [0.74, 0.64, 0.56]).asta([0, -0.05, 0], [0, 1.2, 0], 0.065, 0.02, 5);
  m.sw = 0.013;
  const g = [0.4 + R() * 0.14, 0.42 + R() * 0.12, 0.4 + R() * 0.12],
    T = POCA ? 4 : 6;
  m.m(
    'foglie',
    g.map(v => v * 0.7)
  );
  m.tornio(
    [
      [0.26, 0.3],
      [0.17, 0.75],
      [0.01, 1.45]
    ],
    7,
    {s: 1.2}
  );
  for (let j = 0; j < T; j++) {
    const t = j / T,
      yy = 0.42 + t * 1.04,
      r = 0.56 * (1 - t) ** 0.8 + 0.1,
      n = POCA ? 6 : 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + j * 0.9 + R() * 0.3,
        ca = cos(a),
        sa = sin(a),
        q = r * (0.9 + R() * 0.22),
        w = q * 0.6,
        dy = q * 0.5,
        k0 = 0.66 + 0.4 * t + (R() - 0.5) * 0.14;
      m.m(
        'ramo',
        g.map(v => v * k0)
      );
      const P = (u, v) => [ca * (0.02 + q * v) - sa * u * w, yy + 0.1 - dy * v * v - dy * 0.15 * v, sa * (0.02 + q * v) + ca * u * w],
        N = [ca * 0.6, 0.75, sa * 0.6];
      for (const [u, v] of [
        [-1, 1],
        [1, 1],
        [1, 0],
        [-1, 1],
        [1, 0],
        [-1, 0]
      ])
        m.v(...P(u, v), ...N, 0.5 + u * 0.485, 0.015 + v * 0.97, 1);
    }
  }
  for (const a of [0, PI / 2]) {
    m.m(
      'ramo',
      g.map(v => v * 1.1)
    );
    for (const [u, v] of [
      [-1, 1],
      [1, 1],
      [1, 0],
      [-1, 1],
      [1, 0],
      [-1, 0]
    ])
      m.v(cos(a) * u * 0.15, 1.72 - v * 0.42, sin(a) * u * 0.15, sin(a) * 0.5, 0.8, cos(a) * 0.5, 0.5 + u * 0.485, 0.015 + v * 0.97, 1.05);
  }
  m.sw = 0;
  m.a(0, 0, 0);
}
// due cartoncini incrociati: ciuffi d'erba e fiori
function ciuffo(m, x, z, k, R, mat, col) {
  m.cx = max(0, min(W - 1, floor(x)));
  m.cy = max(0, min(H - 1, floor(z)));
  m.fl = F_COSA;
  m.a(x, alt(x, z) - 0.015, z, R() * 3, k);
  m.sw = 0.09;
  m.m(mat, col);
  for (const a of [0, 1.7]) {
    const c = cos(a),
      s = sin(a);
    for (const [u, v] of [
      [-1, 0],
      [1, 0],
      [1, 1],
      [-1, 0],
      [1, 1],
      [-1, 1]
    ])
      m.v(c * u * 0.13, v * 0.2, s * u * 0.13, 0, 1, 0, 0.5 + u * 0.48, 0.99 - v * 0.97, 0.62 + v * 0.45);
  }
  m.sw = 0;
  m.a(0, 0, 0);
}
// un panno che gira attorno a un corpo, con le pieghe: P è un profilo di [raggio, altezza], am quanto sono profonde in basso
function panno(m, P, n, am, k, o) {
  o = o || {};
  const s = o.s || 1.4,
    z = o.z || 1,
    r = (i, j) => {
      const a = (i / n) * TAU,
        [q, y] = P[j],
        b = (1 - j / (P.length - 1)) ** 0.7;
      return [a, q * (1 + am * b * cos(a * k + (o.f || 0) + sin(j * 0.8) * 0.35)), y];
    },
    p = (i, j) => {
      const [a, q, y] = r(i, j);
      return [cos(a) * q + (o.x || 0), y, sin(a) * q * z + (o.zz || 0)];
    },
    nor_ = (i, j) => {
      const a = p((i + 1) % n, j),
        b = p((i - 1 + n) % n, j),
        c = p(i, min(P.length - 1, j + 1)),
        d = p(i, max(0, j - 1)),
        u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        v = [c[0] - d[0], c[1] - d[1], c[2] - d[2]],
        q = [v[1] * u[2] - v[2] * u[1], v[2] * u[0] - v[0] * u[2], v[0] * u[1] - v[1] * u[0]],
        l = hypot(...q) || 1;
      return q.map(x => x / l);
    },
    V = [];
  for (let j = 0; j < P.length; j++) {
    V.push([]);
    for (let i = 0; i < n; i++) {
      const e = p(i, j),
        q = r(i, j)[1] / P[j][0];
      V[j].push([
        ...e,
        ...nor_(i, j),
        (i / n) * k * 0.35,
        e[1] * s,
        (0.52 + 0.48 * min(1, (q - 1 + am) / (2 * am + 1e-6))) * (o.b ? o.b(e[1]) : 1)
      ]);
    }
  }
  for (let j = 0; j < P.length - 1; j++)
    for (let i = 0; i < n; i++) {
      const b = (i + 1) % n,
        A = V[j][i],
        B = V[j][b],
        C = V[j + 1][b],
        D = V[j + 1][i];
      for (const q of [A, D, C, A, C, B]) m.v(...q);
    }
}
// una statua: il basamento modanato e una figura in piedi. t: 'vescovo' con la mitra e il pastorale, 'a' e 'b' le due figure della cattedrale
function monumento(m, x, y, z, g, k, t, R) {
  m.cx = floor(x);
  m.cy = floor(z);
  m.fl = F_COSA | F_ALTO;
  m.a(x, y, z, g, k);
  const B = t === 'bronzo' ? [0.75, 0.9, 0.72] : [1.16, 1.15, 1.12],
    pt = () => (t === 'bronzo' ? m.m('metallo', B) : m.m('intonaco', B));
  if (t === 'vescovo') {
    const S = [0.98, 1, 1.04];
    m.m('intonaco', S).box(0, 0, 0, 0.92, 0.1, 0.92, {s: 0.8});
    m.box(0, 0.1, 0, 0.78, 0.06, 0.78, {s: 0.8});
    m.m('intonaco', [0.9, 0.92, 0.96]).box(0, 0.16, 0, 0.62, 0.36, 0.62, {s: 1.2});
    m.m('intonaco', S);
    m.box(0, 0.52, 0, 0.74, 0.05, 0.74, {s: 0.8, b: 0.8});
    m.box(0, 0.57, 0, 0.64, 0.05, 0.64, {s: 0.8});
    m.m('metallo', [0.8, 0.58, 0.3]);
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2;
      m.box(sin(a) * 0.312, 0.26, cos(a) * 0.312, 0.34, 0.17, 0.012, {r: a, b: 0.95});
    }
  }
  const b = t === 'vescovo' ? 0.62 : 0;
  m.o = [m.o[0], m.o[1] + b * k, m.o[2]];
  pt();
  panno(
    m,
    [
      [0.215, 0],
      [0.2, 0.1],
      [0.175, 0.3],
      [0.15, 0.5],
      [0.135, 0.66],
      [0.15, 0.78],
      [0.158, 0.86],
      [0.12, 0.94],
      [0.055, 0.985]
    ],
    22,
    0.16,
    9,
    {z: 0.82, b: v => 0.78 + 0.22 * min(1, v * 2)}
  );
  // il mantello, aperto davanti
  panno(
    m,
    [
      [0.23, 0.12],
      [0.215, 0.3],
      [0.195, 0.55],
      [0.19, 0.76],
      [0.182, 0.86],
      [0.13, 0.95],
      [0.07, 1]
    ],
    20,
    0.1,
    7,
    {z: 0.8, zz: -0.045, f: 1.3}
  );
  m.asta([0, 0.95, 0], [0, 1.05, 0.005], 0.05, 0.045, 8);
  const T = (yy, r) => {
    const P = [];
    for (let i = 0; i <= 7; i++) {
      const a = -PI / 2 + (i / 7) * PI;
      P.push([cos(a) * r * (i < 3 ? 0.86 : 1) + 0.001, yy + sin(a) * r * 1.22]);
    }
    m.tornio(P, 12, {z: 0.012, s: 1.4});
  };
  T(1.125, 0.078);
  m.blob(0, 1.115, 0.092, 0.013, 0.024, 0.018, () => 0.5, {a: 0, liscio: 1});
  if (t === 'vescovo') {
    m.blob(0, 1.045, 0.055, 0.045, 0.06, 0.035, () => 0.5, {a: 0.05, liscio: 1});
    /* la mitra */ for (const s of [1, -1]) {
      const q = [
          [-0.078, 1.17],
          [0.078, 1.17],
          [0.092, 1.27],
          [0, 1.41],
          [-0.092, 1.27]
        ],
        w = v => [v[0], v[1], 0.012 + s * (0.074 - (v[1] - 1.17) * 0.2)],
        c = w([0, 1.26]);
      c[2] += s * 0.012;
      for (let i = 0; i < 5; i++) {
        const a = w(q[i]),
          e = w(q[(i + 1) % 5]);
        s > 0 ? m.tri(c, a, e, [0.5, 0.5], [0, 0], [0.2, 0]) : m.tri(c, e, a, [0.5, 0.5], [0.2, 0], [0, 0]);
        m.tri(a, c, [e[0] * 0.9, e[1], 0.012], [0, 0], [0.1, 0.1], [0.2, 0]);
      }
    }
    m.tornio(
      [
        [0.083, 1.165],
        [0.088, 1.18],
        [0.083, 1.195]
      ],
      12,
      {z: 0.012}
    );
    m.asta([0.15, 0.84, 0.02], [0.255, 0.66, 0.12], 0.045, 0.036, 7);
    m.asta([0.255, 0.66, 0.12], [0.235, 0.8, 0.235], 0.036, 0.026, 7);
    m.blob(0.235, 0.82, 0.245, 0.03, 0.036, 0.03, () => 0.5, {a: 0.05, liscio: 1});
    m.asta([0.235, 0.02, 0.26], [0.235, 1.33, 0.24], 0.016, 0.014, 6);
    let p = [0.235, 1.33, 0.24];
    for (let i = 1; i <= 12; i++) {
      const a = PI - i * 0.62,
        r = 0.088 * (1 - i * 0.052),
        q = [0.235 + 0.06 + cos(a) * r, 1.36 + sin(a) * r, 0.24];
      m.asta(p, q, 0.014, 0.012, 5);
      p = q;
    }
    m.asta([-0.15, 0.84, 0.02], [-0.23, 0.7, 0.13], 0.045, 0.036, 7);
    m.asta([-0.23, 0.7, 0.13], [-0.15, 0.93, 0.24], 0.036, 0.024, 7);
    m.blob(-0.147, 0.965, 0.245, 0.024, 0.034, 0.018, () => 0.5, {a: 0.04, liscio: 1});
    m.asta([-0.155, 0.97, 0.25], [-0.158, 1.04, 0.252], 0.009, 0.007, 4);
    m.asta([-0.14, 0.97, 0.25], [-0.139, 1.045, 0.252], 0.009, 0.007, 4);
    m.box(0, 0.3, 0.17, 0.075, 0.5, 0.012, {b: 0.9});
  } else {
    const s = t === 'b' ? -1 : 1;
    m.blob(0, 1.15, -0.028, 0.09, 0.11, 0.078, () => 0.5, {a: 0.06, liscio: 1});
    m.tornio(
      [
        [0.1, 0.98],
        [0.098, 1.08],
        [0.075, 1.18],
        [0.03, 1.235],
        [0, 1.24]
      ],
      12,
      {z: -0.022}
    );
    for (const e of [-1, 1]) {
      m.asta([e * 0.14, 0.85, 0.02], [e * 0.2, 0.68, 0.12], 0.042, 0.034, 7);
      m.asta([e * 0.2, 0.68, 0.12], [e * (e === s ? 0.05 : 0.14), e === s ? 0.82 : 0.74, 0.2], 0.034, 0.024, 7);
    }
    m.blob(s * 0.045, 0.84, 0.205, 0.032, 0.03, 0.03, () => 0.5, {a: 0.05, liscio: 1});
    m.m('metallo', [1.35, 1.02, 0.48]).tornio(
      [
        [0, 0.86],
        [0.045, 0.88],
        [0.062, 0.925],
        [0.045, 0.97],
        [0, 0.99]
      ],
      10,
      {x: s * 0.045, z: 0.21}
    );
    pt();
    m.blob(-s * 0.14, 0.76, 0.21, 0.028, 0.028, 0.028, () => 0.5, {a: 0.05, liscio: 1});
  }
  m.a(0, 0, 0);
}
function cosa(m, k, x, z, r, s, R, y) {
  m.cx = max(0, min(W - 1, floor(x)));
  m.cy = max(0, min(H - 1, floor(z)));
  m.fl = F_COSA;
  m.a(x, y == null ? alt(x, z) : y, z, r || 0, s || 1);
  FARE[k](m, R, null);
  m.sw = 0;
  m.em = 0;
  m.a(0, 0, 0);
}

// i colori con cui il master ha segnato i luoghi diventano il colore dei tetti
const TET = {g: [0.98, 1.18, 0.42], b: [0.36, 0.98, 1.75], a: [1.18, 0.86, 0.42], v: [0.66, 0.72, 1.45]},
  ROSSI = [
    [0.82, 0.72, 0.68],
    [0.76, 0.66, 0.62],
    [0.88, 0.82, 0.76],
    [0.68, 0.62, 0.62],
    [0.8, 0.78, 0.78],
    [0.62, 0.64, 0.7],
    [0.72, 0.74, 0.8]
  ],
  MURI = [
    ['intonaco', [1.02, 0.96, 0.86]],
    ['intonaco', [0.96, 0.84, 0.7]],
    ['intonaco', [0.9, 0.88, 0.84]],
    ['muro', [1, 0.96, 0.9]],
    ['mattoni', [1, 0.98, 0.95]],
    ['intonaco', [1.02, 0.9, 0.74]],
    ['muro', [0.92, 0.88, 0.84]]
  ];
const IMPOSTE = [
    [0.42, 0.62, 0.5],
    [0.42, 0.55, 0.78],
    [0.86, 0.4, 0.33],
    [0.8, 0.66, 0.42],
    [0.38, 0.5, 0.5],
    [0.62, 0.34, 0.4],
    [0.95, 0.93, 0.86]
  ],
  FIORITURE = [
    [0.62, 0.07, 0.09],
    [0.5, 0.46, 0.48],
    [0.66, 0.42, 0.07],
    [0.3, 0.16, 0.6],
    [0.62, 0.24, 0.4]
  ];
function costruisci(C) {
  campi();
  POCA = !!C.poca;
  const m = new Malla(1 << 18),
    R = caso(77),
    out = {fiamme: [], acque: [], getti: [], porte: [], camini: [], lumi: []},
    BA = -1.15;
  m.fiamma = (x, y, z, k, t) => {
    const K = m.k,
      X = x * K,
      Z = z * K;
    out.fiamme.push([m.o[0] + X * m.co + Z * m.si, m.o[1] + y * K, m.o[2] - X * m.si + Z * m.co, k * K, t, m.cx, m.cy]);
  };
  m.acqua = () => {};
  m.getto = () => {};
  // ---- il terreno
  m.a(0, 0, 0);
  m.fl = F_SUOLO;
  m.m(5, [1, 1, 1]);
  const nor = (x, z) => {
    const e = 0.3,
      a = alt(x + e, z) - alt(x - e, z),
      b = alt(x, z + e) - alt(x, z - e),
      l = hypot(a / (2 * e), 1, b / (2 * e));
    return [-a / (2 * e) / l, 1 / l, -b / (2 * e) / l];
  };
  for (let z = 0; z < H; z++)
    for (let x = 0; x < W; x++) {
      const v = camp(RV, x + 0.5, z + 0.5),
        n = abs(v) < 2 ? 2 : 1;
      m.cx = x;
      m.cy = z;
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const Q = [
            [x + a / n, z + (b + 1) / n],
            [x + (a + 1) / n, z + (b + 1) / n],
            [x + (a + 1) / n, z + b / n],
            [x + a / n, z + b / n]
          ].map(([X, Z]) => [X, alt(X, Z), Z, nor(X, Z)]);
          for (const k of [0, 1, 2, 0, 2, 3]) {
            const q = Q[k];
            m.v(q[0], q[1], q[2], ...q[3], q[0] * 0.25, q[2] * 0.25, 1);
          }
        }
    }
  // i fianchi del plastico: erba, terra, roccia
  m.fl = 0;
  const fianco = (a, b) => {
    const ya = alt(...a),
      yb = alt(...b),
      u = (a[0] + a[1]) * 0.3,
      w = u + 0.3;
    m.m(4, [0.74, 0.66, 0.6]);
    m.q([a[0], -0.62, a[1]], [b[0], -0.62, b[1]], [b[0], yb, b[1]], [a[0], ya, a[1]], [u, 0, w, 0.4], [0.7, 0.7, 1, 1]);
    m.m(8, [0.72, 0.68, 0.66]);
    m.q([a[0], BA, a[1]], [b[0], BA, b[1]], [b[0], -0.62, b[1]], [a[0], -0.62, a[1]], [u, 0, w, 0.3], [0.35, 0.35, 0.85, 0.85]);
  };
  for (let x = 0; x < W; x++) {
    m.cx = x;
    m.cy = 0;
    fianco([x + 1, 0], [x, 0]);
    m.cy = H - 1;
    fianco([x, H], [x + 1, H]);
  }
  for (let z = 0; z < H; z++) {
    m.cy = z;
    m.cx = 0;
    fianco([0, z], [0, z + 1]);
    m.cx = W - 1;
    fianco([W, z + 1], [W, z]);
  }
  // ---- l'acqua del lago
  const A = [],
    fo = (x, z) => max(-0.3, LIVELLO - alt(x, z) + (alt(x, z) < LIVELLO ? 0.12 + 0.5 * smo(-camp(RV, x, z) / 6) : 0));
  for (let z = 0; z < H; z++)
    for (let x = 0; x < W; x++) {
      if (camp(RV, x + 0.5, z + 0.5) > 1.6) continue;
      const n = camp(RV, x + 0.5, z + 0.5) > -2.2 ? 2 : 1;
      for (let b = 0; b < n; b++)
        for (let a = 0; a < n; a++) {
          const Q = [
            [x + a / n, z + (b + 1) / n],
            [x + (a + 1) / n, z + (b + 1) / n],
            [x + (a + 1) / n, z + b / n],
            [x + a / n, z + b / n]
          ].map(([X, Z]) => [X, LIVELLO, Z, fo(X, Z)]);
          for (const k of [0, 1, 2, 0, 2, 3]) A.push(...Q[k]);
        }
    }
  const taglio = (a, b) => {
    const p = alt(...a),
      q = alt(...b);
    if (p > LIVELLO && q > LIVELLO) return;
    [
      [a[0], p, a[1], 2.4],
      [b[0], q, b[1], 2.4],
      [b[0], LIVELLO, b[1], 1.9],
      [a[0], p, a[1], 2.4],
      [b[0], LIVELLO, b[1], 1.9],
      [a[0], LIVELLO, a[1], 1.9]
    ].forEach(v => A.push(...v));
  };
  for (let x = 0; x < W; x++) taglio([x, H], [x + 1, H]);
  for (let z = 0; z < H; z++) taglio([0, z], [0, z + 1]);
  out.acqua = new Float32Array(A);
  out.conta = {terra: m.n};
  const conta = k => {
    let s = 0;
    for (const q in out.conta) s += out.conta[q];
    out.conta[k] = m.n - s;
  }; // ---- le case
  const S = DATI.statua,
    tutti = DATI.case.filter(c => c.k === 'c').flatMap(c => c.p);
  out.alte = [];
  DATI.case.forEach((c, i) => {
    const r = caso(i * 31 + 5);
    if (c.k === 't') {
      torre(m, c.x[0], c.x[1], c.r, r, out);
      return;
    }
    if (c.k === 'r') {
      tonda(m, c.x[0], c.x[1], c.r, 1.7, r, out, [0.92, 0.66, 0.52]);
      return;
    }
    const g = centro(c.p[0]),
      d = hypot(g[0] - S[0], g[1] - S[1]),
      ne = g[0] > S[0] && g[1] < S[1],
      pov = c.c === 'm';
    let pi = pov ? 1 : c.a < 2.6 ? 2 : c.a < 5.5 ? 2 + (r() < 0.45 ? 1 : 0) : 3;
    if (!pov && d < 20 && r() < 0.4) pi++;
    if (ne && !c.c && r() < 0.5) pi = min(4, pi + 1);
    if (c.m) pi = 2;
    pi = min(4, pi);
    const fh = pov ? 0.42 : 0.4,
      mu = pov
        ? ['legno', [0.8, 0.72, 0.64]]
        : c.c
          ? [
              ['intonaco', [1.05, 1, 0.9]],
              ['muro', [1.05, 1, 0.95]]
            ][floor(r() * 2)]
          : MURI[floor(r() * MURI.length)],
      ro =
        c.c && !pov
          ? TET[c.c]
          : pov
            ? [
                [0.78, 0.68, 0.55],
                [0.7, 0.6, 0.5]
              ][floor(r() * 2)]
            : ROSSI[floor(r() * ROSSI.length)],
      k = 0.92 + r() * 0.16;
    const pagl = pov && r() < 0.6,
      gra = mu[0] === 'intonaco' && r() < 0.72,
      st = {
        muro: mu[0],
        mcol: mu[1].map(v => v * k),
        tcol: pagl ? [0.68, 0.64, 0.58] : ro.map(v => v * (0.93 + r() * 0.14)),
        tmat: pagl ? 'paglia' : pov ? 'assi' : 'tegole',
        ts: pagl ? 1.9 : pov ? 1.1 : 1.3,
        pe: pagl ? 0.86 : pov ? 0.62 : 0.8,
        piani: pi,
        fh,
        telaio: gra,
        timp: r() < 0.72 || pov,
        camino: pov ? 0.25 : 0.6,
        acc: c.c ? 0.8 : 0.5,
        povera: pov,
        sbalzo: gra && r() < 0.68,
        muroT: 'muro',
        mcolT: [1.02, 0.98, 0.92].map(v => v * k),
        imp: !pov && r() < 0.66 ? IMPOSTE[floor(r() * IMPOSTE.length)] : null,
        arc: gra || mu[0] === 'muro',
        edera: !pov && r() < 0.2,
        abb: !pov && pi > 1 && r() < 0.5,
        ff: []
      };
    let lo = 9,
      hi = -9;
    c.p.forEach(P =>
      P.forEach(p => {
        const a = alt(...p);
        lo = min(lo, a);
        hi = max(hi, a);
      })
    );
    const h = hi + pi * fh + 0.06;
    c.p.forEach((P, j) => {
      const altri = c.p.filter((_, q) => q !== j);
      corpo(m, P, altri, lo - 0.12, h - (j ? 0.05 + 0.03 * j : 0), Object.assign({}, st, {camino: j ? 0 : st.camino}), r, out);
    });
    c.y = h;
  });
  conta('case');
  cattedrale(m, out);
  DATI.bastioni.forEach((b, i) => bastione(m, b, i, out));
  conta('grandi'); // ---- la piazza: il vescovo Settimio Silente, le bancarelle, i lampioni
  {
    const y = alt(...S);
    m.fl = F_COSA;
    m.a(S[0], y, S[1]);
    m.m('lastre', [1.08, 1.05, 1]);
    m.tornio(
      [
        [2.05, -0.05],
        [2.05, 0.07],
        [1.65, 0.07],
        [1.65, 0.15],
        [1.25, 0.15],
        [1.25, 0.23],
        [0, 0.23]
      ],
      20,
      {s: 0.9}
    );
    monumento(m, S[0], y + 0.23, S[1], PI / 2, 1.62, 'vescovo', R);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.35,
        x = S[0] + cos(a) * 5.2,
        z = S[1] + sin(a) * 3.9;
      if (i % 3 === 2) cosa(m, 'lampione', x, z, 0, 0.5, R);
      else if (!(cos(a) < -0.35)) cosa(m, 'bancarella', x, z, -a + PI / 2 + PI, 0.52, R);
    }
    cosa(m, 'carro', S[0] + 3.6, S[1] + 2.7, 0.6, 0.46, R);
  }
  DATI.pozzi.forEach((p, i) => cosa(m, i % 3 === 1 ? 'fontana' : 'pozzo', p[0], p[1], i, i % 3 === 1 ? 0.42 : 0.62, R));
  cosa(m, 'fontana', ...DATI.fonte, 0, 0.55, R);
  conta('piazza'); // ---- i lampioni lungo le vie
  const lum = (x, z) => {
    cosa(m, 'lampione', x, z, 0, 0.5, R);
    out.lumi.push({x, y: z, c: [1, 0.74, 0.42], r: 2.6, i: out.lumi.length});
  };
  via.forEach(P => {
    let g = 1.2,
      s = 1;
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1],
        b = P[i],
        l = hypot(b[0] - a[0], b[1] - a[1]),
        d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
      while (g < l) {
        const x = a[0] + d[0] * g - d[1] * 0.72 * s,
          z = a[1] + d[1] * g + d[0] * 0.72 * s;
        if (!tutti.some(T => dentro(T, x, z))) lum(x, z);
        s = -s;
        g += 2.6;
      }
      g -= l;
    }
  });
  for (let i = 0; i < 9; i++)
    if (i % 3 === 2) {
      const a = (i / 9) * TAU + 0.35;
      out.lumi.push({x: S[0] + cos(a) * 5.2, y: S[1] + sin(a) * 3.9, c: [1, 0.74, 0.42], r: 3.4, i: 0});
    }
  DATI.pozzi.forEach(p => out.lumi.push({x: p[0] + 0.6, y: p[1], c: [1, 0.72, 0.4], r: 2.1, i: 0}));
  conta('lampioni'); // ---- i giardini dei nobili
  DATI.giardini.forEach((G, gi) => {
    const P = verso(G),
      L = lati(P),
      c = centro(P),
      r = caso(gi + 91);
    m.a(0, 0, 0);
    L.forEach(E => {
      const y = min(alt(...E.a), alt(...E.b));
      m.cx = floor(c[0]);
      m.cy = floor(c[1]);
      m.fl = F_MURO;
      m.m('muro', [1, 0.96, 0.9]);
      const F = {a: E.b, b: E.a, l: E.l, d: [-E.d[0], -E.d[1]], n: [-E.n[0], -E.n[1]]};
      parete(m, E, y - 0.1, y + 0.26, 1, {f: 0.05});
      parete(m, F, y - 0.1, y + 0.26, 1, {f: 0.05});
      m.m('lastre', [1.05, 1, 0.95]);
      const u = (p, n) => [p[0] + n[0] * 0.08, p[1] + n[1] * 0.08],
        a = u(E.a, E.n),
        b = u(E.b, E.n),
        e = u(E.b, F.n),
        f = u(E.a, F.n);
      m.q([a[0], y + 0.26, a[1]], [b[0], y + 0.26, b[1]], [e[0], y + 0.26, e[1]], [f[0], y + 0.26, f[1]], [0, 0, E.l, 0.16]);
    });
    const Q = allarga(P, -0.55),
      n = gi === 0 ? 7 : gi === 1 ? 13 : 12;
    for (let k = 0, t = 0; k < n && t < 300; t++) {
      const x = c[0] + (r() - 0.5) * 9,
        z = c[1] + (r() - 0.5) * 7;
      if (!dentro(Q, x, z) || tutti.some(T => dentro(allarga(verso(T), 0.35), x, z))) continue;
      albero(m, x, z, 0.62 + r() * 0.42, r, r() < 0.2 ? [1.05, 0.5, 0.5] : null);
      k++;
    }
    for (let k = 0, t = 0; k < 7 && t < 90; t++) {
      const x = c[0] + (r() - 0.5) * 8,
        z = c[1] + (r() - 0.5) * 6;
      if (!dentro(Q, x, z) || tutti.some(T => dentro(allarga(verso(T), 0.3), x, z))) continue;
      cosa(m, 'cespuglio', x, z, r() * 6, 0.42, r);
      k++;
    }
    for (let k = 0, t = 0; k < (POCA ? 10 : 26) && t < 260; t++) {
      const x = c[0] + (r() - 0.5) * 9,
        z = c[1] + (r() - 0.5) * 7;
      if (!dentro(allarga(P, -0.2), x, z) || tutti.some(T => dentro(allarga(verso(T), 0.12), x, z))) continue;
      ciuffo(m, x, z, 0.8 + r() * 0.5, r, 'fiori', FIORITURE[floor(r() * FIORITURE.length)]);
      k++;
    }
  });
  conta('giardini'); // ---- i moli, le barche, il lago
  DATI.moli.forEach((M, i) => {
    const P = verso(M),
      L = lati(P),
      y = 0.02,
      r = caso(i + 300);
    m.a(0, 0, 0);
    m.fl = F_COSA;
    const c = centro(P);
    m.cx = floor(c[0]);
    m.cy = floor(c[1]);
    m.m('pontile', [1, 0.95, 0.9]);
    for (let k = 1; k < P.length - 1; k++) for (const p of [P[0], P[k + 1], P[k]]) m.v(p[0], y, p[1], 0, 1, 0, p[0] * 0.6, p[1] * 0.6, 1);
    m.m('legno', [0.7, 0.62, 0.55]);
    L.forEach(E => {
      parete(m, E, y - 0.1, y, 1);
      for (let t = 0.1; t < E.l; t += 0.85) {
        const x = E.a[0] + E.d[0] * t,
          z = E.a[1] + E.d[1] * t;
        m.box(x, -1, z, 0.1, 1.2, 0.1, {g: 1, s: 1});
      }
    });
    const l = L.slice().sort((a, b) => b.l - a.l)[0],
      n = l.n;
    cosa(
      m,
      'barca',
      l.a[0] + l.d[0] * l.l * 0.62 + n[0] * 0.75,
      l.a[1] + l.d[1] * l.l * 0.62 + n[1] * 0.75,
      atan2(l.d[0], l.d[1]),
      0.62,
      r,
      LIVELLO + 0.03
    );
    const q = L.slice().sort((a, b) => b.l - a.l)[1];
    cosa(
      m,
      'barca',
      q.a[0] + q.d[0] * q.l * 0.4 + q.n[0] * 0.7,
      q.a[1] + q.d[1] * q.l * 0.4 + q.n[1] * 0.7,
      atan2(q.d[0], q.d[1]) + 0.1,
      0.55,
      r,
      LIVELLO + 0.03
    );
    cosa(m, 'barile', c[0] + 0.3, c[1], 0, 0.6, r, y);
    cosa(m, 'casse', c[0] - 0.3, c[1] + 0.5, 0.4, 0.5, r, y);
    cosa(m, 'lanterna', c[0], c[1] - 1, 1, 0.7, r, y);
    out.lumi.push({x: c[0], y: c[1] - 1, c: [1, 0.74, 0.42], r: 2.4, i: 0});
  });
  const rb = caso(8);
  for (const [x, z, a] of [
    [19, 42.5, 0.6],
    [9, 50, 2.2],
    [26, 55, 1.1],
    [30, 63, 0.2],
    [5, 38, 1.7]
  ])
    cosa(m, 'barca', x, z, a, 0.7, rb, LIVELLO + 0.03);
  for (let i = 0, t = 0; i < 54 && t < 900; t++) {
    const x = rb() * W * 0.62,
      z = 20 + rb() * 52,
      d = camp(RV, x, z);
    if (d > 0.5 || d < -1.3 || z > H - 1 || DATI.moli.some(M => dentro(allarga(verso(M), 1), x, z))) continue;
    cosa(m, 'canne', x, z, rb() * 6, 0.55 + rb() * 0.35, rb, LIVELLO - 0.12);
    i++;
  }
  conta('moli'); // ---- la Foresta Delatar, gli alberi sparsi sui colli
  const rf = caso(21);
  DATI.bosco.forEach(([x, z, r]) => {
    const n = round(r * r * (POCA ? 2.9 : 4.1));
    for (let i = 0; i < n; i++) {
      const a = rf() * TAU,
        d = sqrt(rf()) * r * 1.12,
        X = x + cos(a) * d,
        Z = z + sin(a) * d;
      if (X < 0.5 || Z < 0.5 || X > W - 0.5 || Z > H - 0.5) continue;
      if (rf() < 0.24) abete(m, X, Z, (POCA ? 1.25 : 1.1) + rf() * 0.7, rf);
      else albero(m, X, Z, (POCA ? 1.2 : 1.02) + rf() * 0.62, rf, [0.3 + rf() * 0.18, 0.31 + rf() * 0.12, 0.29 + rf() * 0.12], true);
    }
  });
  for (let i = 0, t = 0; i < 150 && t < 4000; t++) {
    const x = 1 + rf() * (W - 2),
      z = 1 + rf() * (H - 2);
    if (
      camp(RV, x, z) < 1.4 ||
      DATI.selciato.some(P => dentro(allarga(verso(P), 1.2), x, z)) ||
      tutti.some(T => dentro(allarga(verso(T), 0.8), x, z)) ||
      dentro(allarga(verso(DATI.campi), 1), x, z) ||
      SENTIERI.some(P => P.some((p, k) => k && segm(x, z, P[k - 1], p) < 1.1)) ||
      DATI.bastioni.some(b => dentro(allarga(verso(b.p), 1.5), x, z))
    )
      continue;
    albero(m, x, z, 0.7 + rf() * 0.6, rf, rf() < 0.12 ? [0.95, 0.56, 0.34] : null);
    i++;
  }
  // ciuffi d'erba e fiori nei prati e ai piedi dei muri
  if (!POCA) {
    for (let i = 0, t = 0; i < 620 && t < 6000; t++) {
      const x = 1 + rf() * (W - 2),
        z = 1 + rf() * (H - 2);
      if (
        camp(RV, x, z) < 1 ||
        DATI.selciato.some(P => dentro(P, x, z)) ||
        dentro(verso(DATI.campi), x, z) ||
        SENTIERI.some(P => P.some((p, k) => k && segm(x, z, P[k - 1], p) < 0.7))
      )
        continue;
      const n = 1 + floor(rf() * 3);
      for (let k = 0; k < n; k++)
        ciuffo(
          m,
          x + (rf() - 0.5) * 0.7,
          z + (rf() - 0.5) * 0.7,
          0.62 + rf() * 0.5,
          rf,
          ...(rf() < 0.13
            ? ['fiori', FIORITURE[floor(rf() * FIORITURE.length)].map(v => v * 0.8)]
            : ['ciuffo', [0.27 + rf() * 0.13, 0.33 + rf() * 0.09, 0.26]])
        );
      i++;
    }
    tutti.forEach((T, i) => {
      const L = lati(verso(T));
      L.forEach(E => {
        if (E.l < 0.8 || rf() < 0.62) return;
        const t = rf() < 0.5 ? 0.06 : E.l - 0.06,
          x = E.a[0] + E.d[0] * t + E.n[0] * 0.07,
          z = E.a[1] + E.d[1] * t + E.n[1] * 0.07;
        if (tutti.some(A => A !== T && dentro(A, x, z))) return;
        ciuffo(m, x, z, 0.62 + rf() * 0.45, rf, 'ciuffo', [0.29, 0.36, 0.28]);
      });
    });
  }
  conta('bosco'); // ---- le Fattorie Vericane
  {
    const P = verso(DATI.campi),
      L = lati(P);
    m.a(0, 0, 0);
    m.fl = F_COSA;
    const E = L.slice().sort((a, b) => b.l - a.l)[0],
      n = 11,
      rr = caso(4);
    const pr = max(...P.map(p => -((p[0] - E.a[0]) * E.n[0] + (p[1] - E.a[1]) * E.n[1])));
    for (let i = 0; i < n; i++)
      for (let j = 0; j < E.l / 0.42; j++) {
        const t = 0.4 + j * 0.42,
          d = 0.6 + (i / n) * (pr - 0.9),
          x = E.a[0] + E.d[0] * t - E.n[0] * d,
          z = E.a[1] + E.d[1] * t - E.n[1] * d;
        if (!dentro(P, x, z) || i % 4 === 3 || x < 0.3 || z < 0.3) continue;
        m.cx = floor(x);
        m.cy = floor(z);
        m.a(x, alt(x, z) - 0.01, z);
        m.sw = 0.1;
        m.m('erba', i < 4 ? [1.35, 1.15, 0.45] : i < 8 ? [0.7, 1, 0.45] : [1.1, 1.05, 0.6]).lame(5, 0.16, 0.24, 0.04, rr);
        m.sw = 0;
      }
    m.a(0, 0, 0);
    const st = {
        muro: 'legno',
        mcol: [0.95, 0.86, 0.76],
        tcol: [0.7, 0.65, 0.58],
        tmat: 'paglia',
        ts: 1.9,
        pe: 0.9,
        povera: true,
        piani: 2,
        fh: 0.42,
        timp: true,
        camino: 1,
        acc: 1
      },
      Q = DATI.cascina,
      y = max(...Q.map(p => alt(...p)));
    corpo(m, Q, [], y - 0.5, y + 0.9, st, caso(6), out);
    cosa(m, 'carro', Q[0][0] - 0.8, Q[0][1] + 1.5, 0.8, 0.6, rr);
    cosa(m, 'pozzo', Q[2][0] + 0.6, Q[2][1] - 1.4, 0, 0.7, rr);
  }
  // la falegnameria, vicino alla foresta: tronchi e cataste
  for (const [x, z, a] of [
    [50.5, 63.7, 0.5],
    [51.4, 64.5, 0.6],
    [57.6, 60.2, 1.2],
    [58.3, 61.2, 1.3]
  ])
    cosa(m, 'tronco', x, z, a, 0.7, R);
  conta('campi');
  out.malla = m;
  out.alt = (x, z) => {
    for (const M of DATI.moli) if (dentro(M, x, z)) return 0.02;
    if (hypot(x - S[0], z - S[1]) < 2) return alt(...S) + 0.2;
    return alt(max(0, min(W, x)), max(0, min(H, z)));
  };
  out.livello = () => null;
  out.So = null;
  return out;
}
const cerchio = (m, P, y0, y1, f, mat, col, s) => {
  const G = verso(allarga(P, f));
  lati(G).forEach(E => {
    m.m(mat, col);
    parete(m, E, y0, y1, s || 1, {om: [0.72, 0.72, 1, 1]});
  });
  m.m(mat, col);
  const c = centro(G);
  for (const y of [y1])
    for (let i = 0; i < G.length; i++) {
      const a = G[i],
        b = G[(i + 1) % G.length],
        A = P[i],
        B = P[(i + 1) % P.length];
      const q = v => [v[0], y, v[1]];
      if (A && B)
        m.q(
          q(a),
          q(b),
          q([c[0] + (b[0] - c[0]) * 0.8, c[1] + (b[1] - c[1]) * 0.8]),
          q([c[0] + (a[0] - c[0]) * 0.8, c[1] + (a[1] - c[1]) * 0.8]),
          [0, 0, 0.5, 0.1]
        );
    }
};
const mensole = (m, P, y, n, sp) =>
  lati(P).forEach(E => {
    const k = n || max(2, round(E.l / 0.26));
    for (let i = 0; i < k; i++) {
      const t = ((i + 0.5) * E.l) / k;
      m.box(E.a[0] + E.d[0] * t + E.n[0] * sp * 0.5, y, E.a[1] + E.d[1] * t + E.n[1] * sp * 0.5, 0.075, 0.13, sp, {
        s: 1.4,
        r: atan2(-E.d[1], E.d[0]),
        b: 0.7
      });
    }
  });
const luce_ = (m, E, t0, t1, y0, y1, mat, f, uv, e) => {
    const g = m.fl;
    m.fl |= F_FIN;
    m.m(mat, [1.1, 0.8, 0.45], e == null ? 0.95 : e);
    tess(m, E, t0, t1, y0, y1, f, uv);
    m.fl = g;
  },
  ARC = [0.1, 0.01, 0.9, 0.995],
  PORTA = [0.1, 0.01, 0.9, 1];
// una Torre della Speranza: otto lati, una lanterna sempre accesa in cima
function torre(m, x, z, r, R, out) {
  const y = alt(x, z),
    P = poligono(x, z, r * 0.9, 8, PI / 8),
    h = y + 3.7,
    T = verso(P);
  m.a(0, 0, 0);
  m.cx = floor(x);
  m.cy = floor(z);
  m.fl = F_MURO | F_ALTO;
  const ME = [1.12, 1.08, 1.02];
  // il piede a scarpa, i corsi di pietra, le feritoie
  const G0 = verso(allarga(T, 0.26)),
    L0 = lati(G0),
    LT = lati(T);
  LT.forEach((E, i) => {
    const Q = L0[i];
    m.m('muro', [0.95, 0.92, 0.88]);
    m.q(
      [Q.a[0], y - 0.4, Q.a[1]],
      [Q.b[0], y - 0.4, Q.b[1]],
      [E.b[0], y + 0.62, E.b[1]],
      [E.a[0], y + 0.62, E.a[1]],
      [0, 0, E.l * 0.8, 0.8],
      [0.6, 0.6, 1, 1]
    );
    m.m('muro', ME);
    parete(m, E, y + 0.3, h, 1.25);
  });
  for (const k of [0.62, 1.72, 2.72]) cerchio(m, T, y + k, y + k + 0.07, 0.04, 'intonaco', [0.76, 0.78, 0.82], 1.4);
  LT.forEach((E, i) => {
    const c = E.l / 2;
    if (i === 1) {
      m.m('porta', [1, 1, 1]);
      tess(m, L0[i], L0[i].l / 2 - 0.17, L0[i].l / 2 + 0.17, y - 0.02, y + 0.5, 0.03, PORTA);
      m.m('lastre', [1, 0.97, 0.92]);
      sporge(m, L0[i], L0[i].l / 2 - 0.24, L0[i].l / 2 + 0.24, y - 0.1, y + 0.02, 0, 0.16, 1.4, 1);
    }
    for (const [a, b] of [
      [0.92, 1.38],
      [1.95, 2.42],
      [2.92, 3.36]
    ]) {
      if ((i + (a > 1.5 ? 1 : 0) + (a > 2.5 ? 1 : 0)) % 2) continue;
      luce_(m, E, c - 0.13, c + 0.13, y + a, y + b, 'arcata', 0.016, ARC);
    }
  });
  // il ballatoio su mensole, coi merli
  m.m('muro', [1.02, 0.98, 0.92]);
  mensole(m, T, h - 0.24, 3, 0.2);
  const G = verso(allarga(T, 0.22));
  lati(G).forEach(E => {
    m.m('intonaco', [0.78, 0.8, 0.84]);
    parete(m, E, h - 0.12, h + 0.1, 0.8, {om: [0.7, 0.7, 1, 1]});

    m.m('lastre', [0.5, 0.48, 0.46]);
  });
  m.m('intonaco', [0.76, 0.78, 0.82]);
  for (let k = 1; k < G.length - 1; k++) for (const p of [G[0], G[k + 1], G[k]]) m.v(p[0], h + 0.1, p[1], 0, 1, 0, p[0], p[1], 1);
  m.m('muro', [1.1, 1.06, 1]);
  merli(m, G, h + 0.1, 0.2);
  // la lanterna: colonnine, archetti, la fiamma, il tetto a punta rosso
  const q = verso(poligono(x, z, r * 0.54, 8, PI / 8)),
    hq = h + 0.92;
  m.m('muro', [1.12, 1.08, 1.02]);
  lati(q).forEach(E => {
    m.box(E.a[0], h + 0.1, E.a[1], 0.095, 0.8, 0.095, {g: 1, s: 1.2, r: atan2(-E.d[1], E.d[0])});
    m.m('intonaco', [0.78, 0.8, 0.84]);
    const n = 6,
      p = (t, Y) => [E.a[0] + E.d[0] * t, Y, E.a[1] + E.d[1] * t];
    for (let i = 0; i < n; i++) {
      const u = t => E.l * (0.5 - 0.5 * cos((t / n) * PI)),
        v = t => hq - 0.2 + 0.17 * sin((t / n) * PI);
      m.q(p(u(i), v(i)), p(u(i + 1), v(i + 1)), p(u(i + 1), hq), p(u(i), hq), [0, 0, 0.2, 0.2]);
    }
    m.m('muro', [1.12, 1.08, 1.02]);
    sporge(m, E, 0.04, E.l - 0.04, h + 0.1, h + 0.26, -0.02, 0.03, 1.4);
  });
  m.fl |= F_FIN;
  m.a(x, h + 0.1, z);
  m.m('stoffa', [1.9, 1.2, 0.5], 1).tornio(
    [
      [0.1, 0.16],
      [0.16, 0.24],
      [0.13, 0.46],
      [0.03, 0.6]
    ],
    8
  );
  m.fl = F_MURO | F_ALTO;
  m.fiamma(0, 0.24, 0, 0.6, 0);
  m.m('metallo', [0.42, 0.4, 0.42]).tornio(
    [
      [0.06, 0],
      [0.05, 0.1],
      [0.19, 0.15],
      [0.18, 0.2],
      [0.09, 0.18]
    ],
    10
  );
  m.a(0, 0, 0);
  out.lumi.push({x, y: z, c: [1, 0.7, 0.36], r: 4.2, i: 0});
  tetto(m, q, hq, 1.75, {col: [1.15, 0.5, 0.45], ov: 0.24, s: 1.5, colmo: 0.036});
  const c = hq + r * 0.54 * cos(PI / 8) * 1.75;
  m.m('metallo', [1.3, 0.96, 0.46]);
  m.a(x, c - 0.1, z);
  m.tornio(
    [
      [0.05, 0],
      [0.03, 0.12],
      [0.03, 0.26],
      [0.085, 0.33],
      [0.095, 0.4],
      [0.05, 0.47],
      [0.012, 0.52],
      [0.01, 0.68],
      [0, 0.7]
    ],
    10
  );
  m.a(0, 0, 0);
  if (!POCA) {
    const E = LT[4];
    m.m('fogliame', [0.3, 0.36, 0.3]);
    for (let i = 0; i < 14; i++) {
      const Y = y + 0.5 + i * 0.13,
        t = E.l * (0.2 + R() * 0.6),
        k = 0.15 + R() * 0.08,
        f = 0.03 + R() * 0.04,
        p = (u, v) => [E.a[0] + E.d[0] * u + E.n[0] * f, v, E.a[1] + E.d[1] * u + E.n[1] * f];
      m.q(
        p(t - k, Y - k),
        p(t + k, Y - k),
        p(t + k, Y + k),
        p(t - k, Y + k),
        R() < 0.5 ? [0, 1, 1, 0] : [1, 1, 0, 0],
        [0.7, 0.7, 1.05, 1.05]
      );
    }
  }
}
function tonda(m, x, z, r, h, R, out, col, o) {
  o = o || {};
  const y = alt(x, z),
    P = verso(poligono(x, z, r, 16, 0));
  m.a(0, 0, 0);
  m.cx = floor(x);
  m.cy = floor(z);
  m.fl = F_MURO | F_ALTO;
  const G0 = lati(verso(allarga(P, 0.16))),
    mu = o.mcol || [1.05, 1, 0.94];
  lati(P).forEach((E, i) => {
    const Q = G0[i];
    m.m(
      'muro',
      mu.map(v => v * 0.9)
    );
    m.q(
      [Q.a[0], y - 0.3, Q.a[1]],
      [Q.b[0], y - 0.3, Q.b[1]],
      [E.b[0], y + 0.45, E.b[1]],
      [E.a[0], y + 0.45, E.a[1]],
      [i * E.l * 0.8, 0, (i + 1) * E.l * 0.8, 0.6],
      [0.6, 0.6, 1, 1]
    );
    m.m('muro', mu);
    parete(m, E, y + 0.2, y + h, 1.25);
    if (i % 4 === 1 && h > 1) luce_(m, E, E.l / 2 - 0.1, E.l / 2 + 0.1, y + h * 0.5, y + h * 0.5 + 0.36, 'arcata', 0.016, ARC, 0.9);
    if (i === 3) {
      m.m('porta', [1, 1, 1]);
      tess(m, Q, Q.l / 2 - 0.15, Q.l / 2 + 0.15, y - 0.02, y + 0.42, 0.04, PORTA);
    }
  });
  cerchio(m, P, y + 0.45, y + 0.51, 0.03, 'intonaco', [0.76, 0.78, 0.82], 1.4);
  if (o.merli) {
    m.m(
      'muro',
      mu.map(v => v * 0.92)
    );
    mensole(m, P, y + h - 0.2, 2, 0.16);
    const G = verso(allarga(P, 0.17));
    lati(G).forEach(E => {
      m.m('lastre', [1.02, 0.98, 0.93]);
      parete(m, E, y + h - 0.08, y + h + 0.06, 1, {om: [0.7, 0.7, 1, 1]});
    });
    m.m('lastre', [0.95, 0.92, 0.88]);
    for (let k = 1; k < G.length - 1; k++) for (const p of [G[0], G[k + 1], G[k]]) m.v(p[0], y + h + 0.06, p[1], 0, 1, 0, p[0], p[1], 0.95);
    m.m('muro', mu);
    merli(m, G, y + h + 0.06, 0.26);
  } else {
    cerchio(m, P, y + h - 0.09, y + h - 0.01, 0.05, 'intonaco', [0.76, 0.78, 0.82], 1.4);
    tetto(m, P, y + h, 1.05, {col, ov: 0.2, s: 1.4, colmo: 0.03});
    const c = y + h + r * cos(PI / 16) * 1.05;
    m.m('metallo', [1.25, 0.92, 0.45]);
    m.a(x, c - 0.08, z);
    m.tornio(
      [
        [0.04, 0],
        [0.03, 0.16],
        [0.075, 0.22],
        [0.08, 0.28],
        [0.02, 0.36],
        [0, 0.5]
      ],
      8
    );
    m.a(0, 0, 0);
  }
}
// i bastioni, mai finiti: due torrioni, un tratto di muro con la porta ad arco sulla via, i ponteggi dove si lavora ancora
function bastione(m, b, i, out) {
  const P = verso(b.p),
    L = lati(P),
    l = L.map((_, k) => k).sort((p, q) => L[q].l - L[p].l),
    E = L[l[0]],
    F = L[(l[0] + 2) % 4],
    r = caso(i + 50),
    y = max(...P.map(p => alt(...p))),
    lo = min(...P.map(p => alt(...p))) - 0.4,
    h = y + 1.75;
  m.a(0, 0, 0);
  const c = centro(P);
  m.cx = floor(c[0]);
  m.cy = floor(c[1]);
  m.fl = F_MURO | F_ALTO;
  const col = [1, 0.95, 0.9],
    g = 1,
    ya = y + 0.62,
    ra = g / 2; // la porta in mezzo
  const via_ = DATI.vie[i].p,
    fine = via_[via_.length - 1],
    tg = max(1.6, min(E.l - 1.6, (fine[0] - E.a[0]) * E.d[0] + (fine[1] - E.a[1]) * E.d[1])),
    pu = (K, k, Y, f) => [K.a[0] + K.d[0] * k + K.n[0] * (f || 0), Y, K.a[1] + K.d[1] * k + K.n[1] * (f || 0)];
  for (const [K, t] of [
    [E, tg],
    [F, E.l - tg]
  ]) {
    m.m('muro', col);
    const pz = (a, b_, y0, y1) => {
      const p = k => [K.a[0] + K.d[0] * k, K.a[1] + K.d[1] * k];
      parete(m, {a: p(a), b: p(b_), l: b_ - a, d: K.d, n: K.n}, y0, y1, 1.1);
    };
    pz(0, t - ra, lo, h);
    pz(t + ra, K.l, lo, h);
    pz(t - ra, t + ra, ya + ra + 0.02, h);
    // l'arco: i fianchi pieni e i conci
    const n = 10;
    for (let k = 0; k < n; k++) {
      const a0 = PI - (k * PI) / n,
        a1 = PI - ((k + 1) * PI) / n,
        p0 = [t + cos(a0) * ra, ya + sin(a0) * ra],
        p1 = [t + cos(a1) * ra, ya + sin(a1) * ra];
      m.m('muro', col);
      m.q(pu(K, p0[0], p0[1]), pu(K, p1[0], p1[1]), pu(K, p1[0], ya + ra + 0.02), pu(K, p0[0], ya + ra + 0.02), [
        p0[0] * 0.7,
        p0[1] * 0.7,
        p1[0] * 0.7,
        (ya + ra) * 0.7
      ]);
    }
    for (let k = 0; k < 9; k++) {
      const R0 = ra - 0.012,
        R1 = ra + (k === 4 ? 0.24 : 0.17),
        q = (R_, s) => {
          const a = PI - ((k + 0.5) * PI) / 9 + ((s * PI) / 18) * 0.965;
          return pu(K, t + cos(a) * R_, ya + sin(a) * R_, 0.05);
        };
      m.m('intonaco', k % 2 ? [0.82, 0.84, 0.88] : [0.68, 0.7, 0.74]);
      m.q(q(R0, 1), q(R0, -1), q(R1, -1), q(R1, 1), [k * 0.3, 0, k * 0.3 + 0.15, 0.2]);
    }
    for (const s of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const Y = y - 0.06 + k * 0.23;
        m.m('intonaco', k % 2 ? [0.82, 0.84, 0.88] : [0.68, 0.7, 0.74]);
        const a = t + s * ra,
          z = t + s * (ra + (k % 2 ? 0.13 : 0.19));
        m.q(pu(K, min(a, z), Y, 0.05), pu(K, max(a, z), Y, 0.05), pu(K, max(a, z), Y + 0.215, 0.05), pu(K, min(a, z), Y + 0.215, 0.05), [
          k * 0.37,
          0.1,
          k * 0.37 + 0.2,
          0.3
        ]);
      }
    // i contrafforti e la cornice
    m.m('lastre', [1.04, 1, 0.94]);
    sporge(m, K, 0, K.l, h - 0.16, h - 0.06, 0, 0.07, 1);
    m.m('muro', [0.94, 0.9, 0.85]);
    for (let k = 0; k < K.l; k += 1.9) {
      if (abs(k + 0.4 - t) < 1.05 || k + 0.4 > K.l - 0.7 || k < 0.7) continue;
      const a = k + 0.2,
        z = k + 0.6;
      m.q(pu(K, a, lo, 0.34), pu(K, z, lo, 0.34), pu(K, z, h - 0.5, 0.02), pu(K, a, h - 0.5, 0.02), [0, 0, 0.35, 1.6], [0.65, 0.65, 1, 1]);
      for (const w of [a, z])
        m.tri(pu(K, w, lo, 0), pu(K, w, lo, 0.34), pu(K, w, h - 0.5, 0.02), [0, 0], [0.3, 0], [0, 1.6], [0.6, 0.6, 1]);
    }
    // i battenti di legno, spalancati
    m.m('legno', [0.72, 0.56, 0.44]);
    for (const s of [-1, 1]) {
      const a = pu(K, t + s * ra * 0.98, 0, -0.12),
        z = pu(K, t + s * ra * 0.72, 0, -0.62);
      m.q([a[0], y - 0.05, a[2]], [z[0], y - 0.05, z[2]], [z[0], ya + ra * 0.55, z[2]], [a[0], ya + ra * 0.55, a[2]], [0, 0, 0.9, 1.4]);
    }
    m.m('metallo', FE_);
    for (let k = -3; k <= 3; k++)
      m.asta(
        pu(K, t + k * 0.13, ya + ra * sqrt(max(0, 1 - ((k * 0.13) / ra) ** 2)), -0.05),
        pu(K, t + k * 0.13, ya + ra - 0.19 - (k % 2 ? 0.05 : 0), -0.05),
        0.013,
        0.01,
        4
      );
  }
  [L[(l[0] + 1) % 4], L[(l[0] + 3) % 4]].forEach(K => {
    m.m('muro', col);
    parete(m, K, lo, h, 1.1);
  });
  // l'interno del passaggio, a botte
  const p = (K, k) => [K.a[0] + K.d[0] * k, K.a[1] + K.d[1] * k];
  {
    const n = 10;
    for (let k = 0; k < n + 2; k++) {
      const f = j =>
          j === 0 ? [tg - ra, lo] : j === n + 2 ? [tg + ra, lo] : [tg - cos(((j - 1) / n) * PI) * ra, ya + sin(((j - 1) / n) * PI) * ra],
        [t0, y0] = f(k),
        [t1, y1] = f(k + 1);
      m.m('muro', [0.6, 0.57, 0.54]);
      const A = p(E, t0),
        B = p(E, t1),
        A2 = p(F, E.l - t0),
        B2 = p(F, E.l - t1);
      m.q([A[0], y0, A[1]], [B[0], y1, B[1]], [B2[0], y1, B2[1]], [A2[0], y0, A2[1]], [k * 0.2, 0, k * 0.2 + 0.2, 1.4]);
    }
  }
  m.m('lastre', [0.95, 0.92, 0.88]);
  for (let k = 1; k < P.length - 1; k++) for (const q of [P[0], P[k + 1], P[k]]) m.v(q[0], h, q[1], 0, 1, 0, q[0] * 0.8, q[1] * 0.8, 0.95);
  // merli a tratti: il muro si interrompe dove i lavori si sono fermati
  [E, F].forEach((K, kk) => {
    const n = floor(K.l / 0.36);
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) * K.l) / n;
      if (r() < 0.1 || (kk === 0 && t > K.l * 0.62 && t < K.l * 0.9)) continue;
      m.m('muro', col);
      const X = K.a[0] + K.d[0] * t - K.n[0] * 0.08,
        Z = K.a[1] + K.d[1] * t - K.n[1] * 0.08,
        a = atan2(-K.d[1], K.d[0]);
      m.box(X, h, Z, 0.2, 0.24, 0.16, {s: 1, r: a, cima: 0.85});
      m.m('intonaco', [0.76, 0.78, 0.82]);
      m.box(X, h + 0.24, Z, 0.23, 0.035, 0.19, {s: 1.2, r: a});
    }
  });
  // il ponteggio sul tratto incompiuto, con le assi, la scala e l'argano
  if (!POCA) {
    const K = E,
      a = K.l * 0.6,
      z = K.l * 0.9,
      n = 4;
    m.m('legno', [0.8, 0.66, 0.52]);
    for (let k = 0; k <= n; k++) {
      const t = a + ((z - a) * k) / n;
      for (const f of [0.16, 0.52]) {
        const q = pu(K, t, 0, f);
        m.asta([q[0], alt(q[0], q[2]) - 0.05, q[2]], [q[0], h + 0.42, q[2]], 0.024, 0.02, 5);
      }
      for (const Y of [y + 0.62, y + 1.25]) m.asta(pu(K, t, Y - 0.02, 0.02), pu(K, t, Y - 0.02, 0.56), 0.016, 0.016, 4);
    }
    for (const Y of [y + 0.62, y + 1.25, h + 0.36])
      for (const f of [0.16, 0.52])
        m.asta(pu(K, a - 0.12, Y - (Y > h ? 0 : 0.03), f), pu(K, z + 0.12, Y - (Y > h ? 0 : 0.03), f), 0.016, 0.016, 4);
    m.m('legno', [1.02, 0.92, 0.8]);
    for (const Y of [y + 0.62, y + 1.25])
      for (let k = 0; k < 3; k++) {
        const f = 0.2 + k * 0.12;
        m.q(
          pu(K, a - 0.1, Y + 0.012, f + 0.055),
          pu(K, z + 0.1, Y + 0.012, f + 0.055),
          pu(K, z + 0.1, Y + 0.012, f - 0.05),
          pu(K, a - 0.1, Y + 0.012, f - 0.05),
          [k * 0.4, 0, k * 0.4 + (z - a), 0.1]
        );
      }
    for (let k = 0; k < n; k++) {
      const t = a + ((z - a) * k) / n,
        u = a + ((z - a) * (k + 1)) / n;
      m.m('legno', [0.7, 0.58, 0.46]);
      m.asta(pu(K, k % 2 ? u : t, y - 0.05, 0.53), pu(K, k % 2 ? t : u, y + 1.25, 0.53), 0.013, 0.013, 4);
    }
    const s0 = pu(K, a + 0.18, y - 0.05, 0.86),
      s1 = pu(K, a + 0.18, y + 1.36, 0.54),
      s2 = pu(K, a + 0.36, y - 0.05, 0.86),
      s3 = pu(K, a + 0.36, y + 1.36, 0.54);
    m.m('legno', [0.92, 0.8, 0.66]);
    m.asta(s0, s1, 0.014, 0.014, 4);
    m.asta(s2, s3, 0.014, 0.014, 4);
    for (let k = 1; k < 11; k++) {
      const q = (u, v) => u.map((w, j) => w + ((v[j] - w) * k) / 11);
      m.asta(q(s0, s1), q(s2, s3), 0.009, 0.009, 3);
    }
    cosa(m, 'gru', ...p(K, z - 0.35).map((v, j) => v - K.n[j] * 0.5), atan2(K.n[0], K.n[1]), 0.52, r, h);
    cosa(m, 'casse', ...p(K, a + 0.5).map((v, j) => v - K.n[j] * 0.45), 0.4, 0.32, r, h);
  }
  m.a(0, 0, 0);
  m.fl = F_MURO | F_ALTO;
  b.t.forEach((t, k) =>
    tonda(m, t[0], t[1], 1.35, k === i ? 2.5 : 3.1, r, out, [0.7, 0.55, 0.72], {merli: k === i, mcol: [1.02, 0.97, 0.92]})
  );
  const n = E.n,
    T = p(E, tg - g / 2 - 0.4),
    Q = p(E, tg + g / 2 + 0.4);
  for (const q of [T, Q]) {
    cosa(m, 'braciere', q[0] + n[0] * 0.5, q[1] + n[1] * 0.5, 0, 0.5, r);
    out.lumi.push({x: q[0] + n[0] * 0.5, y: q[1] + n[1] * 0.5, c: [1, 0.62, 0.3], r: 2.8, i: 0});
  }
  // pietre tagliate e mai posate
  for (let j = 0; j < 3; j++) {
    let u0 = 1.2 + r() * (F.l - 2.4);
    if (abs(u0 - (F.l - tg)) < 1.4) u0 += u0 < F.l - tg ? -1.5 : 1.5;
    const q = p(F, max(0.8, min(F.l - 0.8, u0))),
      X = q[0] + F.n[0] * (0.9 + r()),
      V = q[1] + F.n[1] * (0.9 + r()),
      a = r() * 3;
    m.a(0, 0, 0);
    m.fl = F_COSA;
    for (let k = 0; k < (j ? 3 : 6); k++) {
      m.m(
        'muro',
        [1.05, 1, 0.94].map(v => v * (0.9 + r() * 0.2))
      );
      const ri = k < 3 ? 0 : k < 5 ? 1 : 2,
        u = (k < 3 ? k - 1 : k < 5 ? k - 3.5 : 0) * 0.27;
      m.box(X + cos(a) * u, alt(X, V) - 0.02 + ri * 0.145, V - sin(a) * u, 0.25, 0.14, 0.19, {r: a + (r() - 0.5) * 0.12, s: 1.4});
    }
  }
}
const FE_ = [0.5, 0.5, 0.54];
// un'edicola di pinnacolo: il pilastrino, la guglia, il fiore in cima
const pinnacolo = (m, x, y, z, k, r) => {
  m.m('muro', [1.12, 1.08, 1.02]);
  m.box(x, y, z, 0.2 * k, 0.26 * k, 0.2 * k, {s: 1.2, r, b: 0.85});
  m.m('intonaco', [0.8, 0.82, 0.86]);
  m.box(x, y + 0.26 * k, z, 0.27 * k, 0.045 * k, 0.27 * k, {s: 1.2, r});
  m.tornio(
    [
      [0.15 * k, y + 0.305 * k],
      [0.012, y + 0.86 * k]
    ],
    4,
    {x, z, f: PI / 4 - (r || 0), s: 1.4}
  );
  m.m('metallo', [1.35, 1, 0.48]);
  m.tornio(
    [
      [0.012, y + 0.84 * k],
      [0.04 * k, y + 0.9 * k],
      [0.04 * k, y + 0.94 * k],
      [0, y + 1.02 * k]
    ],
    7,
    {x, z}
  );
};
// la cattedrale: la navata verso la piazza, la grande sala tonda con la cupola, il campanile, Kilarat e Lakitra all'ingresso
function cattedrale(m, out) {
  const [x, z] = DATI.abside,
    y = 1.0,
    r = 3.75,
    R = caso(900);
  m.a(0, 0, 0);
  m.cx = floor(x);
  m.cy = floor(z);
  const M = [1.14, 1.1, 1.04],
    P = verso(poligono(x, z, r, 12, PI / 12)),
    h = y + 2.5,
    S = DATI.statua,
    CR = [0.8, 0.82, 0.86];
  m.fl = F_MURO | F_ALTO;
  const dn = (a, b) => DATI.nave.some(A => dentro(A, a, b));
  // la sala tonda: zoccolo, vetrate, contrafforti con le guglie, cornici
  cerchio(m, P, y - 0.4, y + 0.26, 0.2, 'muro', [1, 0.97, 0.92], 1.1);
  cerchio(m, P, y + 0.26, y + 0.33, 0.24, 'intonaco', CR, 1);
  lati(P).forEach(E => {
    m.m('muro', M);
    parete(m, E, y - 0.3, h, 1.05);
    const mz = [(E.a[0] + E.b[0]) / 2 + E.n[0] * 0.3, (E.a[1] + E.b[1]) / 2 + E.n[1] * 0.3];
    if (!dn(...mz)) {
      luce_(m, E, E.l / 2 - 0.46, E.l / 2 + 0.46, y + 0.5, y + 2.12, 'vetrata', 0.03, [0.1, 0.02, 0.9, 0.98]);
      m.m('intonaco', CR);
      sporge(m, E, E.l / 2 - 0.52, E.l / 2 + 0.52, y + 0.44, y + 0.5, 0, 0.09, 1.2, 1);
    }
    const [X, Z] = [E.a[0], E.a[1]],
      l = hypot(X - x, Z - z),
      u = [(X - x) / l, (Z - z) / l],
      g = atan2(u[0], u[1]);
    if (dn(X + u[0] * 0.35, Z + u[1] * 0.35)) return;
    m.m('muro', [1.05, 1.01, 0.95]);
    m.box(X + u[0] * 0.2, y - 0.3, Z + u[1] * 0.2, 0.32, 1.55, 0.62, {r: g, s: 1.3, cima: 0.85});
    m.m('intonaco', CR);
    m.box(X + u[0] * 0.2, y + 1.25, Z + u[1] * 0.2, 0.37, 0.05, 0.67, {r: g, s: 1});
    m.m('muro', [1.05, 1.01, 0.95]);
    m.box(X + u[0] * 0.13, y + 1.3, Z + u[1] * 0.13, 0.27, 1.02, 0.42, {r: g, s: 1.3, cima: 0.85});
    m.m('intonaco', CR);
    m.box(X + u[0] * 0.13, y + 2.32, Z + u[1] * 0.13, 0.32, 0.05, 0.47, {r: g, s: 1});
    pinnacolo(m, X + u[0] * 0.12, y + 2.37, Z + u[1] * 0.12, 1, g);
  });
  cerchio(m, P, h - 0.16, h - 0.08, 0.06, 'intonaco', CR, 1);
  cerchio(
    m,
    P,
    h - 0.08,
    h + 0.01,
    0.13,
    'intonaco',
    CR.map(v => v * 1.04),
    1
  );
  m.m('muro', [1, 0.96, 0.9]);
  mensole(m, P, h - 0.3, 7, 0.1);
  tetto(m, P, h, 0.42, {col: [0.78, 0.66, 0.62], ov: 0.2, s: 1.1, colmo: 0.05});
  // il tamburo: finestre ad arco fra le lesene
  const nT = 16,
    TA = verso(poligono(x, z, 2.15, nT, PI / nT)),
    h1 = h + 0.42 * 1.4,
    ht = h1 + 1.05;
  lati(TA).forEach((E, i) => {
    m.m('muro', M);
    parete(m, E, h, ht, 1.05);
    luce_(m, E, E.l / 2 - 0.2, E.l / 2 + 0.2, h1 + 0.17, h1 + 0.83, 'arcata', 0.02, ARC);
    m.m('intonaco', CR);
    m.a(E.a[0], 0, E.a[1]);
    m.tornio(
      [
        [0.085, h1 - 0.1],
        [0.085, h1],
        [0.06, h1 + 0.04],
        [0.055, h1 + 0.78],
        [0.085, h1 + 0.84],
        [0.085, h1 + 0.92]
      ],
      7,
      {s: 1.2}
    );
    m.a(0, 0, 0);
  });
  cerchio(m, TA, h1 + 0.05, h1 + 0.12, 0.05, 'intonaco', CR, 1);
  cerchio(m, TA, ht - 0.14, ht - 0.05, 0.09, 'intonaco', CR, 1);
  cerchio(
    m,
    TA,
    ht - 0.05,
    ht + 0.05,
    0.18,
    'intonaco',
    CR.map(v => v * 1.05),
    1
  );
  // la cupola di rame a spicchi, coi costoloni; la lanterna di marmo e la punta d'oro
  m.a(x, ht, z);
  const nD = 32,
    nr = 12,
    RC = 2.1,
    HC = 2.2,
    pro = t => [RC * cos((t * PI) / 2) ** 0.96 + 0.001, 0.05 + HC * sin((t * PI) / 2)];
  for (let j = 0; j < nr; j++)
    for (let i = 0; i < nD; i++) {
      const [r0, y0] = pro((j / nr) * 0.9),
        [r1, y1] = pro(((j + 1) / nr) * 0.9),
        a = (i / nD) * TAU,
        b = ((i + 1) / nD) * TAU,
        n0 = ((j / nr) * 0.9 * PI) / 2,
        n1 = (((j + 1) / nr) * 0.9 * PI) / 2,
        V = (q, Y, g, n, u, v) => [cos(g) * q, Y, sin(g) * q, cos(g) * cos(n), sin(n), sin(g) * cos(n), u, v, 0.86 + (0.2 * Y) / HC],
        u = i * 0.25,
        v = j * 0.22;
      m.m('rame', [0.64, 0.62, 0.58]);
      const A = V(r0, y0, a, n0, u, v),
        B = V(r0, y0, b, n0, u + 0.25, v),
        C = V(r1, y1, b, n1, u + 0.25, v + 0.22),
        D = V(r1, y1, a, n1, u, v + 0.22);
      for (const q of [A, D, C, A, C, B]) m.v(...q);
    }
  m.m('rame', [0.86, 0.86, 0.78]);
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU;
    let p = null;
    for (let j = 0; j <= 10; j++) {
      const [q, Y] = pro((j / 10) * 0.9),
        e = [cos(a) * (q + 0.02), Y + 0.01, sin(a) * (q + 0.02)];
      if (p) m.asta(p, e, 0.062 - 0.002 * j, 0.06 - 0.002 * j, 5, 0.9);
      p = e;
    }
  }
  // gli occhi della cupola
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU,
      [q, Y] = pro(0.3),
      c = cos(a),
      s = sin(a),
      E = {a: [x + c * (q + 0.06) + s * 0.2, z + s * (q + 0.06) - c * 0.2], d: [-s, c], n: [c, s]};
    m.a(0, 0, 0);
    m.m('intonaco', CR);
    m.box(x + c * (q - 0.06), ht + Y - 0.16, z + s * (q - 0.06), 0.4, 0.4, 0.24, {r: -a + PI / 2, s: 1.2});
    luce_(m, E, 0.04, 0.36, ht + Y - 0.12, ht + Y + 0.2, 'rosone', 0.012, [0.02, 0.02, 0.98, 0.98]);
  }
  m.a(x, ht, z);
  const [rq, yq] = pro(0.9);
  m.m('muro', M);
  m.tornio(
    [
      [rq + 0.16, yq - 0.06],
      [rq + 0.2, yq + 0.02],
      [rq + 0.2, yq + 0.08],
      [rq + 0.1, yq + 0.1]
    ],
    16,
    {s: 1}
  );
  m.tornio(
    [
      [rq - 0.05, yq + 0.08],
      [rq - 0.05, yq + 0.62]
    ],
    12,
    {s: 1}
  );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU,
      X = cos(a) * (rq + 0.09),
      Z = sin(a) * (rq + 0.09);
    m.m('intonaco', CR).tornio(
      [
        [0.05, yq + 0.1],
        [0.034, yq + 0.14],
        [0.032, yq + 0.56],
        [0.05, yq + 0.6]
      ],
      6,
      {x: X, z: Z, s: 1.4}
    );
  }
  m.m('intonaco', CR);
  m.tornio(
    [
      [rq + 0.05, yq + 0.6],
      [rq + 0.2, yq + 0.64],
      [rq + 0.2, yq + 0.7],
      [rq + 0.08, yq + 0.72]
    ],
    16,
    {s: 1}
  );
  m.m('metallo', [1.35, 1, 0.48]);
  const c0 = yq + 0.72;
  m.tornio(
    [
      [rq + 0.1, c0],
      [rq + 0.08, c0 + 0.14],
      [rq - 0.06, c0 + 0.32],
      [0.12, c0 + 0.46],
      [0.05, c0 + 0.6],
      [0.045, c0 + 0.86],
      [0.12, c0 + 0.94],
      [0.15, c0 + 1.05],
      [0.12, c0 + 1.16],
      [0.03, c0 + 1.24],
      [0.018, c0 + 1.6],
      [0, c0 + 1.64]
    ],
    14
  );
  m.a(0, 0, 0);
  out.lumi.push({x, y: z, c: [0.9, 0.8, 1], r: 5.2, i: 0});
  // la navata, con la facciata verso la statua: rosone, portale, guglie agli angoli
  const st = {muro: 'muro', mcol: M, tcol: [0.7, 0.62, 0.66], pe: 0.95, ts: 1.1};
  let FA = null,
    fd = 1e9;
  DATI.nave.forEach((N, j) => {
    const Q = verso(N),
      L = lati(Q),
      hh = y + 2.35 - j * 0.12;
    m.fl = F_MURO | F_ALTO;
    cerchio(m, Q, y - 0.4, y + 0.22, 0.1, 'muro', [1, 0.97, 0.92], 1.1);
    const o = L.map((_, k) => k).sort((a, b) => L[b].l - L[a].l);
    L.forEach((E, k) => {
      m.m('muro', M);
      parete(m, E, y - 0.3, hh, 1.05);
      const mz = [(E.a[0] + E.b[0]) / 2 + E.n[0] * 0.15, (E.a[1] + E.b[1]) / 2 + E.n[1] * 0.15];
      const den = hypot(mz[0] - x, mz[1] - z) < r || DATI.nave.some((A, q) => q !== j && dentro(A, ...mz));
      const d = hypot(mz[0] - S[0], mz[1] - S[1]);
      if (!den && d < fd && E.l > 1) {
        fd = d;
        FA = {E, hh, j, Q};
      }
      if (den) return;
      E.libero = 1;
    });
    E_: for (const E of L) {
      if (!E.libero || E.l < 0.9) continue;
      E.j = j;
      E.hh = hh;
    }
    L.forEach(E => FINE_.push([E, hh, j]));
    tetto(m, Q, hh, st.pe, {
      col: st.tcol,
      ov: 0.14,
      s: 1.2,
      timpani: Q.length === 4,
      falde: [o[0], (o[0] + 2) % 4],
      muro: 'muro',
      mcol: M,
      colmo: 0.05
    });
    L.forEach(E => {
      if (!E.libero) return;
      m.m('intonaco', CR);
      sporge(m, E, 0, E.l, hh - 0.13, hh - 0.04, 0, 0.07, 1);
    });
  });
  FINE_.forEach(([E, hh]) => {
    if (!E.libero || (FA && E === FA.E)) return;
    const n = max(1, floor(E.l / 1.05));
    for (let k = 0; k < n; k++) {
      const t = ((k + 0.5) * E.l) / n;
      luce_(m, E, t - 0.27, t + 0.27, y + 0.5, y + 1.6, 'vetrata', 0.026, [0.1, 0.02, 0.9, 0.98]);
      m.m('intonaco', CR);
      sporge(m, E, t - 0.31, t + 0.31, y + 0.44, y + 0.5, 0, 0.08, 1.2, 1);
    }
    for (let k = 0; k <= n; k++) {
      const t = min(E.l - 0.12, max(0.12, (k * E.l) / n)),
        X = E.a[0] + E.d[0] * t + E.n[0] * 0.1,
        Z = E.a[1] + E.d[1] * t + E.n[1] * 0.1,
        g = atan2(E.n[0], E.n[1]);
      m.m('muro', [1.05, 1.01, 0.95]);
      m.box(X, y - 0.3, Z, 0.22, 2.1, 0.3, {r: g, s: 1.3, cima: 0.85});
      pinnacolo(m, X, y + 1.8, Z, 0.72, g);
    }
  });
  FINE_.length = 0;
  if (FA) {
    const {E, hh} = FA,
      c = E.l / 2,
      q = (t, f) => [E.a[0] + E.d[0] * t + E.n[0] * f, E.a[1] + E.d[1] * t + E.n[1] * f],
      w = min(0.5, E.l * 0.24),
      g = atan2(E.n[0], E.n[1]);
    const rr = min(0.52, E.l * 0.24);
    m.a(0, 0, 0);
    luce_(m, E, c - rr, c + rr, y + 1.42, y + 1.42 + rr * 2, 'rosone', 0.05, [0.015, 0.015, 0.985, 0.985]);
    m.m('porta', [1.05, 1.02, 1]);
    tess(m, E, c - w, c + w, y - 0.02, y + 1.24, 0.05, PORTA);
    m.m('intonaco', CR);
    for (let k = 0; k < 3; k++)
      sporge(m, E, c - w - 0.34 + k * 0.09, c + w + 0.34 - k * 0.09, y - 0.3, y - 0.12 + k * 0.055, 0, 0.46 - k * 0.13, 1.2, 1);
    for (const s of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const [X, Z] = q(c + s * (w + 0.07 + k * 0.13), 0.12 + k * 0.05);
        m.a(X, y, Z);
        m.m('intonaco', CR).tornio(
          [
            [0.075, -0.02],
            [0.075, 0.05],
            [0.045, 0.09],
            [0.042, 0.82],
            [0.07, 0.88],
            [0.075, 0.95]
          ],
          8,
          {s: 1.2}
        );
        m.a(0, 0, 0);
      }
    // la cuspide sopra il portale
    const A = q(c - w - 0.3, 0.1),
      B = q(c + w + 0.3, 0.1),
      C = q(c, 0.1),
      A0 = q(c - w - 0.3, 0),
      B0 = q(c + w + 0.3, 0),
      C0 = q(c, 0);
    m.m('intonaco', CR);
    const y2 = y + 1.02,
      y3 = y + 1.62;
    m.q([A[0], y2, A[1]], [C[0], y3, C[1]], [C0[0], y3 + 0.04, C0[1]], [A0[0], y2 + 0.04, A0[1]], [0, 0, 0.7, 0.1]);
    m.q([C[0], y3, C[1]], [B[0], y2, B[1]], [B0[0], y2 + 0.04, B0[1]], [C0[0], y3 + 0.04, C0[1]], [0, 0, 0.7, 0.1]);
    m.asta([A[0], y2, A[1]], [C[0], y3, C[1]], 0.035, 0.035, 5);
    m.asta([C[0], y3, C[1]], [B[0], y2, B[1]], 0.035, 0.035, 5);
    for (const t of [0.1, E.l - 0.1]) {
      const [X, Z] = q(t, 0.06);
      m.m('muro', [1.05, 1.01, 0.95]);
      m.box(X, y - 0.3, Z, 0.3, hh - y + 0.5, 0.3, {r: g, s: 1.3, cima: 0.85});
      pinnacolo(m, X, hh + 0.2, Z, 1.15, g);
    }
  }
  // il campanile: la cella aperta con la campana, le guglie agli angoli
  const c = [x - 3.1, z - 2.6],
    T = verso([
      [c[0] - 0.62, c[1] - 0.62],
      [c[0] + 0.62, c[1] - 0.62],
      [c[0] + 0.62, c[1] + 0.62],
      [c[0] - 0.62, c[1] + 0.62]
    ]),
    hc = y + 5.1;
  cerchio(m, T, y - 0.4, y + 0.3, 0.12, 'muro', [1, 0.97, 0.92], 1.1);
  lati(T).forEach(E => {
    m.m('muro', M);
    parete(m, E, y - 0.3, hc, 1.05);
    luce_(m, E, 0.26, 0.98, y + 3.72, y + 4.86, 'arcata', 0.024, ARC, 0.35);
    for (const k of [1.1, 2.5]) luce_(m, E, 0.47, 0.77, y + k, y + k + 0.52, 'arcata', 0.02, ARC);
    m.m('muro', [1.06, 1.02, 0.96]);
    for (const t of [0.07, E.l - 0.07]) riq(m, E, t - 0.09, t + 0.09, y - 0.3, hc, 0.05, 0.8);
  });
  for (const q of [2.1, 3.5]) cerchio(m, T, y + q, y + q + 0.1, 0.07, 'intonaco', CR, 1);
  m.m('muro', [1, 0.96, 0.9]);
  mensole(m, T, hc - 0.18, 6, 0.12);
  m.m('intonaco', CR).box(c[0], hc, c[1], 1.56, 0.13, 1.56, {s: 0.8});
  tetto(m, T, hc + 0.13, 2.6, {col: [0.7, 0.6, 0.64], ov: 0.04, s: 1.4, colmo: 0.045});
  for (const a of [-1, 1]) for (const b of [-1, 1]) pinnacolo(m, c[0] + a * 0.66, hc + 0.13, c[1] + b * 0.66, 0.85, 0);
  m.a(c[0], hc + 1.58, c[1]);
  m.m('metallo', [1.35, 1, 0.48]).tornio(
    [
      [0.06, 0],
      [0.04, 0.14],
      [0.035, 0.36],
      [0.1, 0.44],
      [0.11, 0.54],
      [0.03, 0.64],
      [0.014, 0.95],
      [0, 0.98]
    ],
    9
  );
  m.a(0, 0, 0);
  // Kilarat e Lakitra, davanti all'ingresso
  const k = [48.35, 30.6],
    a = atan2(S[0] - k[0], S[1] - k[1]),
    yk = alt(...k);
  m.fl = F_COSA | F_ALTO;
  m.a(k[0], yk, k[1], a);
  m.m('muro', [1.12, 1.09, 1.03]).box(0, -0.1, 0, 1.8, 0.2, 1, {s: 0.9});
  m.box(0, 0.1, 0, 1.62, 0.08, 0.84, {s: 0.9});
  m.m('lastre', [1.14, 1.1, 1.04]).box(0, 0.18, 0, 1.45, 0.26, 0.7, {s: 1.2});
  m.m('muro', [1.12, 1.09, 1.03]).box(0, 0.44, 0, 1.56, 0.055, 0.8, {s: 0.9});
  m.a(0, 0, 0);
  const ca = cos(a),
    sa = sin(a);
  for (const s of [-1, 1]) monumento(m, k[0] + ca * 0.37 * s, yk + 0.495, k[1] - sa * 0.37 * s, a - s * 0.12, 1.12, s < 0 ? 'a' : 'b', R);
  out.lumi.push({x: k[0] + sa * 0.9, y: k[1] + ca * 0.9, c: [1, 0.8, 0.5], r: 3, i: 0});
}
const FINE_ = [];
// le strade di terra che escono dalla città: i colli Vericani, la capitale, la foresta
const SENTIERI = [
  [
    [43.5, 7.5],
    [36, 4],
    [28, 5.5],
    [22, 8]
  ],
  [
    [83.6, 29],
    [90, 28.2],
    [97, 28.6]
  ],
  [
    [51, 51],
    [53.5, 56],
    [56, 60]
  ],
  [
    [43.5, 7.5],
    [41, 3],
    [42, 0]
  ],
  [
    [56, 60],
    [63, 58],
    [72, 55],
    [80, 58]
  ]
];

// quanto è alto quello che c'è in un punto: serve ad appoggiare i segnalini sopra i tetti
export function cima(x, y) {
  const a = alt(max(0, min(W, x)), max(0, min(H, y)));
  if (hypot(x - DATI.abside[0], y - DATI.abside[1]) < 3.9 || DATI.nave.some(P => dentro(P, x, y)))
    return hypot(x - DATI.abside[0], y - DATI.abside[1]) < 2.2 ? 7.6 : 4.6;
  for (const c of DATI.case) {
    if (c.k === 'c') {
      if (c.p.some(P => dentro(P, x, y))) return (c.y || a + 1.2) + 0.95;
    } else if (hypot(x - c.x[0], y - c.x[1]) < c.r + 0.2) return a + (c.k === 't' ? 6.1 : 3.4);
  }
  for (const b of DATI.bastioni) {
    if (dentro(b.p, x, y)) return a + 2.4;
    if (b.t.some(t => hypot(x - t[0], y - t[1]) < 1.4)) return a + 3.6;
  }
  return a + 0.35;
}
// che posto è: serve a proporre il campo di battaglia giusto
export function zona(x, y) {
  campi();
  const d = camp(RV, max(0, min(W, x)), max(0, min(H, y)));
  if (sulPonte(x, y) || DATI.moli.some(m => dentro(allarga(verso(m), 1.6), x, y))) return 'moli';
  if (d < 0.2) return 'canneto';
  if (dentro(DATI.piazza, x, y)) return 'piazza';
  if (DATI.bosco.some(b => hypot(x - b[0], y - b[1]) < b[2] * 1.1)) return 'foresta';
  if (d < 2.2 && !DATI.selciato.some(P => dentro(P, x, y))) return 'canneto';
  if (DATI.pozzi.concat([DATI.fonte]).some(p => hypot(x - p[0], y - p[1]) < 1.6)) return 'piazza';
  if (DATI.selciato.some(P => dentro(P, x, y))) return 'vicoli';
  return 'strada';
}
// la strada libera più vicina a un punto (i segnalini stanno sulle case, il gruppo davanti)
export function davanti(x, y, no) {
  const {q, w, h, B} = ostacoli();
  let best = null,
    bd = 1e9;
  for (let r = 0; r < 16 && (!best || r < bd * q + 2); r++)
    for (let j = -r; j <= r; j++)
      for (let i = -r; i <= r; i++) {
        if (max(abs(i), abs(j)) !== r) continue;
        const X = floor(x * q) + i,
          Y = floor(y * q) + j;
        if (X < 1 || Y < 1 || X >= w - 1 || Y >= h - 1 || B[Y * w + X] || (B[Y * w + X + 1] && B[Y * w + X - 1])) continue;
        const a = (X + 0.5) / q,
          b = (Y + 0.5) / q,
          d = hypot(a - x, b - y) + (b < y - 0.4 ? 1.4 : 0);
        if (d < bd && !(no && no(a, b))) {
          bd = d;
          best = [a, b];
        }
      }
  return best || [x, y];
}

/* ---------------------------------------------------------------- il campo che il diorama disegna */
export function dorea(ora, meteo, poca) {
  let M = null;
  const C = {
    citta: 1,
    poca: !!poca,
    w: W,
    h: H,
    ora: ora || 'giorno',
    meteo: meteo || '',
    tipo: 'dorea',
    seme: 7,
    a: [],
    ver: 1,
    mb: 0,
    nome: 'Dorea',
    sca: 3.4,
    costruisci: () => M || (M = costruisci(C)),
    dentro: (x, y) => x >= 0 && y >= 0 && x < W && y < H,
    f: () => ({m: 5}),
    piena: () => false,
    quota: (x, y) => alt(x, y),
    vede: () => true,
    luci: () => (M ? M.lumi : []),
    // niente muri che fermano la luce: basta un cerchio
    occhio: (x, y, r) => {
      const o = [],
        R = min(r || 99, 140);
      for (let i = 0; i < 28; i++) o.push(x + cos((i / 28) * TAU) * R, y + sin((i / 28) * TAU) * R);
      return o;
    },
    // di che cosa è fatta la terra in ogni punto: [materiale, bordo che si mescola]
    fondi: K => {
      const w = W * K,
        h = H * K,
        I = new Uint8Array(w * h * 2),
        q = 4,
        cw = W * q,
        ch = H * q,
        strato = dis => {
          const c = document.createElement('canvas');
          c.width = cw;
          c.height = ch;
          const g = c.getContext('2d', {willReadFrequently: true});
          g.scale(q, q);
          g.fillStyle = g.strokeStyle = '#fff';
          g.lineCap = g.lineJoin = 'round';
          dis(g);
          return g.getImageData(0, 0, cw, ch).data;
        },
        pol = (g, P) => {
          g.beginPath();
          P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.closePath();
          g.fill();
        },
        lin = (g, P, l) => {
          g.lineWidth = l;
          g.beginPath();
          P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
          g.stroke();
        };
      const sen = strato(g => SENTIERI.forEach(P => lin(g, P, 1.05))),
        sel = strato(g => {
          DATI.selciato.forEach(P => pol(g, P));
        }),
        las = strato(g => {
          pol(g, DATI.piazza);
          DATI.vie.forEach((v, i) => lin(g, v.p, i === 2 ? 1.05 : 1.3));
        }),
        ver = strato(g => DATI.giardini.forEach(P => pol(g, P))),
        cam = strato(g => pol(g, DATI.campi)),
        lagno = strato(g => {
          const b = DATI.case[DATI.case.length - 1];
          pol(g, [
            [48.5, 60],
            [56, 56],
            [60, 60],
            [54.5, 67]
          ]);
          return b;
        });
      campi();
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const X = x / K,
            Y = y / K,
            j = (min(ch - 1, floor(Y * q)) * cw + min(cw - 1, floor(X * q))) * 4,
            u = X + (rumore(X * 0.9, Y * 0.9) - 0.5) * 0.9,
            v = Y + (rumore(X * 0.9 + 31, Y * 0.9 + 7) - 0.5) * 0.9,
            j2 = (max(0, min(ch - 1, floor(v * q))) * cw + max(0, min(cw - 1, floor(u * q)))) * 4,
            d = camp(RV, X, Y) + (rumore(X * 0.8, Y * 0.8) - 0.5) * 1.1;
          let m = 5,
            n = 1;
          if (d < -0.5) m = 6;
          else if (d < 0.55) m = 7;
          else if (d < 1.5 && rumore(X * 1.3, Y * 1.3) > 0.52) m = 6;
          if (d >= 0.55) {
            if (lagno[j2]) m = 4;
            if (sen[j2]) m = 4;
            if (cam[j2]) m = floor((X * 0.75 + Y) * 1.05) % 2 ? 4 : 6;
            if (sel[j2]) {
              m = 0;
              n = 0;
            }
            if (las[j]) {
              m = 1;
              n = 0;
            }
            if (ver[j]) {
              m = 5;
              n = 0;
            }
          }
          const i = (y * w + x) * 2;
          I[i] = m;
          I[i + 1] = n * 255;
        }
      return I;
    },
    // le ombre ai piedi delle case, i passi consumati nelle strade, i toni larghi dei prati
    macchie: (g, K) => {
      const w = W * K,
        h = H * K,
        R = caso(12),
        pol = P => {
          g.beginPath();
          P.forEach((p, i) => (i ? g.lineTo(p[0] * K, p[1] * K) : g.moveTo(p[0] * K, p[1] * K)));
          g.closePath();
        },
        lin = (P, l) => {
          g.lineWidth = l * K;
          g.beginPath();
          P.forEach((p, i) => (i ? g.lineTo(p[0] * K, p[1] * K) : g.moveTo(p[0] * K, p[1] * K)));
          g.stroke();
        };
      g.fillStyle = '#776b67';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 260; i++) {
        const x = R() * w,
          y = R() * h,
          r = (2 + R() * 6) * K,
          G = g.createRadialGradient(x, y, 0, x, y, r),
          v = R() < 0.55 ? '0,0,0' : R() < 0.5 ? '255,236,180' : '150,190,90';
        G.addColorStop(0, `rgba(${v},${0.05 + R() * 0.09})`);
        G.addColorStop(1, `rgba(${v},0)`);
        g.fillStyle = G;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
      g.lineCap = g.lineJoin = 'round';
      g.strokeStyle = 'rgba(0,0,0,.05)';
      SENTIERI.forEach(P => lin(P, 1.9));
      // il selciato è di pietra calda, non verde come i prati
      g.fillStyle = '#7f7a74';
      DATI.selciato.forEach(P => {
        pol(P);
        g.fill();
      });
      g.fillStyle = '#8b857c';
      pol(DATI.piazza);
      g.fill();
      g.strokeStyle = '#878178';
      DATI.vie.forEach((v, i) => lin(v.p, i === 2 ? 1.05 : 1.3));
      g.fillStyle = '#8c7a5e';
      pol(DATI.campi);
      g.fill();
      g.strokeStyle = 'rgba(0,0,0,.06)';
      for (const l of [1.8, 0.9])
        DATI.selciato.forEach(P => {
          pol(P);
          g.lineWidth = l * K;
          g.stroke();
        });
      const omb = (P, l, a) => {
        g.strokeStyle = `rgba(8,6,10,${a})`;
        g.fillStyle = `rgba(8,6,10,${min(1, a * 4)})`;
        pol(P);
        g.lineWidth = l * K;
        g.stroke();
        g.fill();
      };
      for (const [l, a] of [
        [1.5, 0.07],
        [1, 0.09],
        [0.6, 0.12],
        [0.3, 0.16]
      ]) {
        DATI.case.forEach(c => (c.k === 'c' ? c.p.forEach(P => omb(P, l, a)) : omb(poligono(c.x[0], c.x[1], c.r, 10), l, a)));
        DATI.nave.forEach(P => omb(P, l * 1.3, a));
        omb(poligono(...DATI.abside, 3.8, 16), l * 1.5, a);
        DATI.bastioni.forEach(b => {
          b.t.forEach(t => omb(poligono(...t, 1.3, 12), l * 1.2, a));
        });
      }
      for (const [l, a] of [
        [1.2, 0.08],
        [0.6, 0.1]
      ]) {
        g.strokeStyle = `rgba(8,6,10,${a})`;
        DATI.bastioni.forEach(b => {
          pol(b.p);
          g.lineWidth = l * K;
          g.stroke();
        });
        DATI.giardini.forEach(P => {
          pol(P);
          g.lineWidth = l * 0.7 * K;
          g.stroke();
        });
      }
      DATI.bosco.forEach(([x, y, r]) => {
        const G = g.createRadialGradient(x * K, y * K, 0, x * K, y * K, r * 1.35 * K);
        G.addColorStop(0, 'rgba(6,10,4,.5)');
        G.addColorStop(0.7, 'rgba(6,10,4,.34)');
        G.addColorStop(1, 'rgba(6,10,4,0)');
        g.fillStyle = G;
        g.fillRect((x - r * 1.4) * K, (y - r * 1.4) * K, r * 2.8 * K, r * 2.8 * K);
      });
    },
    // i quartieri mai visitati restano in ombra: L sono i luoghi svelati
    velo: null,
    adombra(L) {
      C.chiaro = !L ? null : (x, y) => hypot(x - DATI.statua[0], y - DATI.statua[1]) < 8 || L.some(p => hypot(p[0] - x, p[1] - y) < 5.5);
      C.velo = !L
        ? null
        : (g, K) => {
            const w = W * K,
              h = H * K;
            g.globalCompositeOperation = 'source-over';
            g.globalAlpha = 1;
            g.fillStyle = 'rgb(62,255,0)';
            g.fillRect(0, 0, w, h);
            const al = (x, y, r) => {
              const G = g.createRadialGradient(x * K, y * K, 0, x * K, y * K, r * K);
              G.addColorStop(0, 'rgba(255,255,0,1)');
              G.addColorStop(0.62, 'rgba(255,255,0,.95)');
              G.addColorStop(1, 'rgba(255,255,0,0)');
              g.fillStyle = G;
              g.fillRect((x - r) * K, (y - r) * K, r * 2 * K, r * 2 * K);
            };
            al(DATI.statua[0], DATI.statua[1], 9);
            L.forEach(p => al(p[0], p[1], 6.5));
          };
    },
    // il gruppo cammina per le strade: la via più breve fra le case
    raggio: (x, y) => ({x, y}),
    via: (r, X, Y) => cammino([r.x, r.y], [X, Y])
  };
  return C;
}
let CH = null;
function ostacoli() {
  if (CH) return CH;
  const q = 2,
    w = W * q,
    h = H * q,
    B = new Uint8Array(w * h),
    T = DATI.case
      .filter(c => c.k === 'c')
      .flatMap(c => c.p)
      .concat(
        DATI.nave,
        DATI.case.filter(c => c.k !== 'c').map(c => poligono(c.x[0], c.x[1], c.r, 8)),
        [poligono(...DATI.abside, 3.7, 12)],
        DATI.giardini
      ),
    bb = T.map(P => [min(...P.map(p => p[0])), min(...P.map(p => p[1])), max(...P.map(p => p[0])), max(...P.map(p => p[1]))]);
  campi();
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const x = (i + 0.5) / q,
        y = (j + 0.5) / q;
      if (
        (camp(RV, x, y) < 0.1 && !sulPonte(x, y)) ||
        T.some((P, k) => x > bb[k][0] && y > bb[k][1] && x < bb[k][2] && y < bb[k][3] && dentro(P, x, y))
      )
        B[j * w + i] = 1;
    }
  return (CH = {q, w, h, B});
}
export function cammino(a, b) {
  const {q, w, h, B} = ostacoli(),
    g = p => [max(0, min(w - 1, floor(p[0] * q))), max(0, min(h - 1, floor(p[1] * q)))],
    [ax, ay] = g(a),
    [bx, by] = g(b),
    D = new Float32Array(w * h).fill(1e9),
    V = new Int32Array(w * h).fill(-1),
    Q = [[]],
    s = ay * w + ax,
    f = by * w + bx;
  D[s] = 0;
  Q[0].push(s);
  for (let c = 0; c < Q.length; c++) {
    const l = Q[c];
    if (!l) continue;
    for (const i of l) {
      if (floor(D[i] * 2) !== c) continue;
      if (i === f) {
        c = 1e9;
        break;
      }
      const x = i % w,
        y = (i - x) / w;
      for (let dy = -1; dy < 2; dy++)
        for (let dx = -1; dx < 2; dx++) {
          if (!dx && !dy) continue;
          const X = x + dx,
            Y = y + dy;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const j = Y * w + X,
            n = D[i] + (dx && dy ? 1.414 : 1) * (B[j] ? 9 : 1);
          if (n < D[j]) {
            D[j] = n;
            V[j] = i;
            const k = floor(n * 2);
            (Q[k] = Q[k] || []).push(j);
          }
        }
    }
  }
  let L = [];
  for (let i = f; i >= 0; i = V[i]) L.push([((i % w) + 0.5) / q, (floor(i / w) + 0.5) / q]);
  L = L.reverse();
  if (L.length < 2) return [a, b];
  const n = min(42, max(2, ceil(L.length / 1.6))),
    o = [];
  for (let i = 0; i < n; i++) o.push(L[round((i * (L.length - 1)) / (n - 1))]);
  o[0] = a;
  o[n - 1] = b;
  return o;
}
// gli attrezzi per chi aggiunge qualcosa alla città (dorea-vita.js)
export const pezzi = {
  DATI,
  dentro,
  lati,
  verso,
  allarga,
  centro,
  caso,
  poligono,
  riq,
  chioma,
  abete,
  panno,
  tutti: DATI.case.filter(c => c.k === 'c').flatMap((c, i) => c.p.map(P => ({P, c}))),
  riva: (x, y) => {
    campi();
    return camp(RV, max(0, min(W, x)), max(0, min(H, y)));
  },
  sulPonte
};
// la casa (o la torre, la chiesa, il bastione) che sta in un punto: piante e altezze, per toccarla con un dito
export function casaA(x, y, marg) {
  const g = marg || 0,
    vic = P => (dentro(P, x, y) ? 0 : !g ? 9 : Math.min(...P.map((a, i) => segm(x, y, a, P[(i + 1) % P.length]))));
  let b = null,
    bd = g + 1e-6;
  for (const c of DATI.case) {
    if (c.k === 'c') {
      for (const P of c.p) {
        const d = vic(P);
        if (d < bd) {
          bd = d;
          b = {P: c.p, y0: alt(...centro(c.p[0])) - 0.1, y1: (c.y || alt(x, y) + 1.2) + 0.5, c};
        }
      }
    } else {
      const d = max(0, hypot(x - c.x[0], y - c.x[1]) - c.r);
      if (d < bd) {
        bd = d;
        const a = alt(...c.x);
        b = {P: [poligono(c.x[0], c.x[1], c.r, 8)], y0: a, y1: a + (c.k === 't' ? 5.6 : 2.9), c};
      }
    }
  }
  if (hypot(x - DATI.abside[0], y - DATI.abside[1]) < 3.9 + g * 0.5 || DATI.nave.some(P => vic(P) < g * 0.5 + 1e-6)) {
    return {P: [poligono(...DATI.abside, 3.7, 12)].concat(DATI.nave), y0: 0.9, y1: 4.4, c: 'cattedrale'};
  }
  for (const [n, t] of DATI.bastioni.entries()) {
    const q = t.t.some(k => hypot(x - k[0], y - k[1]) < 1.4 + g * 0.5) || vic(t.p) < g * 0.5 + 1e-6;
    if (q) {
      const a = alt(...centro(t.p));
      return {P: [t.p].concat(t.t.map(k => poligono(...k, 1.35, 8))), y0: a - 0.3, y1: a + 2.6, c: 'bastione', n};
    }
  }
  return b;
}
