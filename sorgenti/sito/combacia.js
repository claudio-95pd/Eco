// il disegno caricato dal master può essere una foto diversa dalla mia: più larga, storta, tagliata. Qui lo si fa combaciare da solo,
// usando le macchie di colore (torri rosa, bastioni viola, case gialle e blu, giardini) come punti fermi.
const {abs, min, max, round, floor, hypot, atan2} = Math;
// le macchie di colore di un foglio: [x,y,colore,area] da 0 a 1 (x e y in larghezze di foglio)
export function macchie(im) {
  const W = im.width,
    H = im.height,
    k = min(1, 820 / W),
    w = max(1, round(W * k)),
    h = max(1, round(H * k)),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', {willReadFrequently: true});
  g.imageSmoothingQuality = 'high';
  g.drawImage(im, 0, 0, w, h);
  const D = g.getImageData(0, 0, w, h).data;
  // la luce della foto cambia da un angolo all'altro: si confronta ogni punto con la carta che ha intorno
  const G = 40,
    gw = Math.ceil(w / G),
    gh = Math.ceil(h / G),
    B = new Float32Array(gw * gh * 3);
  for (let j = 0; j < gh; j++)
    for (let i = 0; i < gw; i++) {
      const L = [[], [], []];
      for (let y = j * G; y < min(h, j * G + G); y += 3)
        for (let x = i * G; x < min(w, i * G + G); x += 3) {
          const q = (y * w + x) * 4;
          for (let z = 0; z < 3; z++) L[z].push(D[q + z]);
        }
      for (let z = 0; z < 3; z++) {
        L[z].sort((a, b) => a - b);
        B[(j * gw + i) * 3 + z] = max(40, L[z][floor(L[z].length * 0.72)]);
      }
    }
  const carta = (x, y, z) => {
    const u = max(0, min(gw - 1.001, x / G - 0.5)),
      v = max(0, min(gh - 1.001, y / G - 0.5)),
      i = floor(u),
      j = floor(v),
      a = u - i,
      b = v - j,
      q = (m, n) => B[(min(gh - 1, n) * gw + min(gw - 1, m)) * 3 + z];
    return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
  };
  const T = new Uint8Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const q = (y * w + x) * 4,
        r = min(1.1, D[q] / carta(x, y, 0)),
        v = min(1.1, D[q + 1] / carta(x, y, 1)),
        b = min(1.1, D[q + 2] / carta(x, y, 2)),
        a = max(r, v, b),
        m = min(r, v, b),
        s = a > 0 ? (a - m) / a : 0;
      if (s < 0.13 || a < 0.42) continue;
      let t = a === r ? ((v - b) / (a - m) + 6) % 6 : a === v ? (b - r) / (a - m) + 2 : (r - v) / (a - m) + 4;
      t *= 60;
      T[y * w + x] = t < 14 || t >= 318 ? 1 : t < 36 ? 2 : t < 72 ? 3 : t < 165 ? 4 : t < 236 ? 5 : 6;
    }
  const o = [],
    S = new Uint8Array(w * h),
    mn = w * w * 0.00004;
  for (let i = 0; i < w * h; i++) {
    if (!T[i] || S[i]) continue;
    const q = [i],
      t = T[i];
    S[i] = 1;
    let n = 0,
      sx = 0,
      sy = 0,
      x0 = w,
      x1 = 0,
      y0 = h,
      y1 = 0;
    while (q.length) {
      const j = q.pop(),
        x = j % w,
        y = (j - x) / w;
      n++;
      sx += x;
      sy += y;
      x0 = min(x0, x);
      x1 = max(x1, x);
      y0 = min(y0, y);
      y1 = max(y1, y);
      for (let b = -1; b < 2; b++)
        for (let a = -1; a < 2; a++) {
          const X = x + a,
            Y = y + b;
          if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
          const e = Y * w + X;
          if (!S[e] && T[e] === t) {
            S[e] = 1;
            q.push(e);
          }
        }
    }
    if (n < mn || n / ((x1 - x0 + 1) * (y1 - y0 + 1)) < 0.28 || x0 < 3 || y0 < 3 || x1 > w - 4 || y1 > h - 4) continue;
    o.push([sx / n / w, sy / n / w, t, n / w / w]);
  }
  return o.sort((a, b) => b[3] - a[3]).slice(0, 60);
}
// risolve x'=a·x+b·y+c ai minimi quadrati
function minimi(P, Q) {
  const M = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0]
    ],
    R = [0, 0, 0];
  P.forEach((p, i) => {
    const v = [p[0], p[1], 1];
    for (let a = 0; a < 3; a++) {
      for (let b = 0; b < 3; b++) M[a][b] += v[a] * v[b];
      R[a] += v[a] * Q[i];
    }
  });
  for (let i = 0; i < 3; i++) {
    let p = i;
    for (let j = i + 1; j < 3; j++) if (abs(M[j][i]) > abs(M[p][i])) p = j;
    [M[i], M[p]] = [M[p], M[i]];
    [R[i], R[p]] = [R[p], R[i]];
    if (abs(M[i][i]) < 1e-12) return null;
    for (let j = 0; j < 3; j++) {
      if (j === i) continue;
      const f = M[j][i] / M[i][i];
      for (let k = i; k < 3; k++) M[j][k] -= f * M[i][k];
      R[j] -= f * R[i];
    }
  }
  return R.map((v, i) => v / M[i][i]);
}
const affine = (P, Q) => {
  const a = minimi(
      P,
      Q.map(q => q[0])
    ),
    b = minimi(
      P,
      Q.map(q => q[1])
    );
  return a && b ? a.concat(b) : null;
};
export const porta = (T, p) => [T[0] * p[0] + T[1] * p[1] + T[2], T[3] * p[0] + T[4] * p[1] + T[5]];
export function rovescia(T) {
  const [a, b, c, d, e, f] = T,
    D = a * e - b * d;
  return [e / D, -b / D, (b * f - c * e) / D, -d / D, a / D, (c * d - a * f) / D];
}
// due o più punti messi a posto a mano: con uno si sposta tutto, con due si gira e si scala, da tre in su si adatta
export function daPunti(P, Q) {
  if (!P.length) return null;
  if (P.length === 1) return [1, 0, Q[0][0] - P[0][0], 0, 1, Q[0][1] - P[0][1]];
  if (P.length === 2) return simile(P[0], P[1], Q[0], Q[1]);
  return affine(P, Q) || simile(P[0], P[1], Q[0], Q[1]);
}
function simile(a, b, c, d) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    u = d[0] - c[0],
    v = d[1] - c[1],
    l = x * x + y * y;
  if (l < 1e-9) return null;
  const p = (u * x + v * y) / l,
    q = (v * x - u * y) / l;
  return [p, -q, c[0] - p * a[0] + q * a[1], q, p, c[1] - q * a[0] - p * a[1]];
}
// A: le macchie del foglio caricato, R: quelle del mio. Le stesse macchie, nello stesso ordine, devono cadere una sull'altra
export function combacia(A, R) {
  let best = null;
  const dist = (p, q) => hypot(p[0] - q[0], p[1] - q[1]),
    conta = T => {
      const U = new Set(),
        P = [],
        Q = [];
      let e = 0;
      for (const a of A) {
        const z = porta(T, a);
        let b = -1,
          bd = 0.017;
        R.forEach((r, i) => {
          if (r[2] !== a[2] || U.has(i)) return;
          const d = dist(z, r);
          if (d < bd) {
            bd = d;
            b = i;
          }
        });
        if (b >= 0) {
          U.add(b);
          P.push(a);
          Q.push(R[b]);
          e += bd;
        }
      }
      return {n: P.length, e: e / max(1, P.length), P, Q};
    };
  const a = A.slice(0, 26);
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < a.length; j++) {
      if (i === j || dist(a[i], a[j]) < 0.14) continue;
      for (const r of R) {
        if (r[2] !== a[i][2]) continue;
        for (const s of R) {
          if (s === r || s[2] !== a[j][2]) continue;
          const k = dist(r, s) / dist(a[i], a[j]);
          if (k < 0.45 || k > 2.4) continue;
          const T = simile(a[i], a[j], r, s);
          if (!T || abs(atan2(T[3], T[0])) > 0.6) continue;
          const c = conta(T);
          if (!best || c.n > best.n || (c.n === best.n && c.e < best.e)) best = Object.assign(c, {T});
        }
      }
      if (best && best.n > R.length * 0.85) break;
    }
  if (!best || best.n < 6) return null;
  for (let g = 0; g < 4; g++) {
    const T = affine(best.P, best.Q);
    if (!T) break;
    const c = conta(T);
    if (c.n < best.n) break;
    best = Object.assign(c, {T});
  }
  // l'ultima stretta: solo le macchie che cadono davvero sopra le mie
  {
    const K = best.P.map((p, i) => [dist(porta(best.T, p), best.Q[i]), i])
        .sort((x, y) => x[0] - y[0])
        .slice(0, max(6, round(best.P.length * 0.75)))
        .map(x => x[1]),
      T = affine(
        K.map(i => best.P[i]),
        K.map(i => best.Q[i])
      );
    if (T) {
      const c = conta(T);
      if (c.n >= best.n - 2 && c.e <= best.e * 1.15) best = Object.assign(c, {T});
    }
  }
  return {T: best.T, n: best.n, e: best.e, su: min(A.length, R.length)};
}
