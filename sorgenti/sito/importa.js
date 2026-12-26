// le mappe già fatte: un'immagine di un dungeon, o un file dei programmi di mappe (.dd2vtt, .uvtt, .df2vtt), diventano un campo su cui si gioca.
// Qui si riconoscono la griglia stampata, la roccia piena e i muri; tutto sul computer del master, senza mandare niente a nessuno.
import {Campo} from './campo.js';
const {abs, min, max, round, floor, ceil, sqrt, hypot, PI} = Math;
const MAXC = 100; // caselle per lato
const tela = (w, h) => {
  const c = document.createElement('canvas');
  c.width = max(1, round(w));
  c.height = max(1, round(h));
  return c;
};
const luma = c => {
  const d = c.getContext('2d', {willReadFrequently: true}).getImageData(0, 0, c.width, c.height).data,
    n = c.width * c.height,
    o = new Float32Array(n);
  for (let i = 0; i < n; i++) o[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
  return o;
};

/* ---- la griglia stampata: le righe sottili che tornano sempre alla stessa distanza */
export function griglia(im) {
  const W0 = im.width,
    H0 = im.height,
    k = min(1, 1500 / max(W0, H0)),
    c = tela(W0 * k, H0 * k),
    w = c.width,
    h = c.height;
  c.getContext('2d').drawImage(im, 0, 0, w, h);
  const L = luma(c);
  // quanto somiglia a una riga ogni colonna (e ogni fila): i segni forti valgono poco più di quelli deboli, così un muro non copre la griglia
  const prof = (n, m, at) => {
    const P = new Float32Array(n);
    for (let a = 2; a < n - 2; a++) {
      let s = 0;
      for (let b = 0; b < m; b++) {
        const v = at(a, b),
          q = min(abs(2 * v - at(a - 1, b) - at(a + 1, b)), abs(2 * v - at(a - 2, b) - at(a + 2, b)) * 0.8 + 4);
        s += min(q, 14);
      }
      P[a] = s / m;
    }
    const o = new Float32Array(n),
      R = 9;
    for (let a = 0; a < n; a++) {
      let s = 0,
        t = 0;
      for (let i = max(0, a - R); i <= min(n - 1, a + R); i++) {
        s += P[i];
        t++;
      }
      o[a] = P[a] - s / t;
    }
    let v = 0;
    for (let a = 0; a < n; a++) v += o[a] * o[a];
    v = sqrt(v / n) || 1;
    for (let a = 0; a < n; a++) o[a] = max(-1.5, min(5, o[a] / v));
    return o;
  };
  const X = prof(w, h, (a, b) => L[b * w + a]),
    Y = prof(h, w, (a, b) => L[a * w + b]);
  const pettine = (P, p) => {
    const n = P.length;
    let best = -1e9,
      bo = 0;
    for (let o = 0; o < p; o += 0.5) {
      let s = 0,
        t = 0;
      for (let x = o; x < n - 1; x += p) {
        const i = floor(x),
          f = x - i;
        s += max(P[i] * (1 - f) + P[i + 1] * f, P[max(0, i - 1)] * 0.55, P[min(n - 1, i + 2)] * 0.55);
        t++;
      }
      const z = s / sqrt(max(3, t));
      if (z > best) {
        best = z;
        bo = o;
      }
    }
    return [best, bo];
  };
  // prima un giro largo, poi si affina intorno ai migliori
  const p0 = max(9, max(w, h) / MAXC),
    p1 = min(w, h) / 4,
    G = [];
  for (let p = p0; p < p1; p *= 1 + max(0.0012, (0.32 / (max(w, h) / p) / p) * 1.3)) {
    const a = pettine(X, p),
      b = pettine(Y, p);
    G.push([min(a[0], b[0]) * 1.3 + max(a[0], b[0]) * 0.7, p, a[1], b[1]]);
  }
  if (!G.length) return null;
  G.sort((a, b) => b[0] - a[0]);
  let B = G[0];
  for (let j = 0, st = B[1] * 0.002; j < 24; j++) {
    for (const q of [B[1] - st, B[1] + st]) {
      const a = pettine(X, q),
        b = pettine(Y, q),
        z = min(a[0], b[0]) * 1.3 + max(a[0], b[0]) * 0.7;
      if (z > B[0]) B = [z, q, a[1], b[1]];
    }
    st *= 0.75;
  }
  const med = G[floor(G.length / 2)][0],
    forza = (B[0] - med) / (abs(med) + 4),
    certa = B[0] > 13 && forza > 1.1;
  return {p: B[1] / k, ox: (B[2] / k) % (B[1] / k), oy: (B[3] / k) % (B[1] / k), z: B[0], forza, certa};
}

// dalla griglia (o dal numero di caselle) al ritaglio: quali caselle ci stanno. Un pezzo di casella ai margini resta, se è almeno un terzo
export function ritaglio(im, g) {
  const f = (o, n) => {
    o = ((o % g.p) + g.p) % g.p;
    const a = o / g.p > 0.34 ? o - g.p : o,
      q = (n - a) / g.p,
      m = floor(q) + (q % 1 > 0.34 ? 1 : 0);
    return [a, max(1, m)];
  };
  const [x, w] = f(g.ox, im.width),
    [y, h] = f(g.oy, im.height);
  return {x, y, w: min(MAXC, w), h: min(MAXC, h), p: g.p};
}
export const daLarghezza = (im, n) => ({p: im.width / max(4, n), ox: 0, oy: 0});
// l'immagine riportata sulle caselle giuste: px punti per casella; fuori dal disegno resta scuro
export function allinea(im, r, px) {
  const c = tela(r.w * px, r.h * px),
    g = c.getContext('2d');
  g.fillStyle = '#0c0b0e';
  g.fillRect(0, 0, c.width, c.height);
  g.imageSmoothingQuality = 'high';
  const k = px / r.p;
  g.drawImage(im, -r.x * k, -r.y * k, im.width * k, im.height * k);
  return c;
}

/* ---- i muri: roccia piena dove il disegno è scuro e compatto, linee scure sui lati delle caselle */
const otsu = V => {
  const S = [...V].sort((a, b) => a - b),
    n = S.length;
  let tot = 0;
  for (const v of S) tot += v;
  let s = 0,
    best = 0,
    T = S[0] || 0,
    eta = 0,
    m0 = 0,
    m1 = 0;
  const mu = tot / n;
  let va = 0;
  for (const v of S) va += (v - mu) ** 2;
  for (let i = 0; i < n - 1; i++) {
    s += S[i];
    if (S[i + 1] - S[i] < 1e-6) continue;
    const a = (i + 1) / n,
      u = s / (i + 1),
      w = (tot - s) / (n - i - 1),
      q = a * (1 - a) * (u - w) ** 2;
    if (q > best) {
      best = q;
      T = (S[i] + S[i + 1]) / 2;
      m0 = u;
      m1 = w;
    }
  }
  eta = va ? (best * n) / va : 0;
  return {T, eta, m0, m1};
};
export function misura(im, r) {
  const px = 16,
    c = allinea(im, r, px),
    {w, h} = r,
    W = c.width,
    L = luma(c),
    M = new Float32Array(w * h),
    S = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let s = 0,
        q = 0,
        n = 0;
      for (let b = 4; b < 12; b++)
        for (let a = 4; a < 12; a++) {
          const v = L[(y * px + b) * W + x * px + a];
          s += v;
          q += v * v;
          n++;
        } // un mobile scuro in mezzo alla casella non è roccia: la roccia è scura anche tutto intorno
      let e = 0,
        en = 0;
      for (let b = 1; b < 15; b++)
        for (let a = 1; a < 15; a++) {
          if (a > 2 && a < 13 && b > 2 && b < 13) continue;
          const v = L[(y * px + b) * W + x * px + a];
          e += v;
          en++;
        }
      M[y * w + x] = max(s / n, (e / en) * (e / en > (s / n) * 1.5 ? 1 : 0));
      S[y * w + x] = sqrt(max(0, q / n - (s / n) ** 2));
    }
  // su ogni lato: la linea più scura entro un quarto di casella, e quanto è continua
  const H = c.height,
    lato = (x, y, d) => {
      let best = null;
      const A = d ? [x - 1, y] : [x, y - 1],
        B = [x, y],
        m = q => (q[0] >= 0 && q[1] >= 0 && q[0] < w && q[1] < h ? M[q[1] * w + q[0]] : null),
        ma = m(A),
        mb = m(B),
        lum = ma == null ? mb : mb == null ? ma : max(ma, mb);
      for (let o = -4; o <= 4; o++) {
        let n = 0;
        const V = [];
        for (let t = 1; t < px - 1; t++) {
          const X = d ? x * px + o : x * px + t,
            Y = d ? y * px + t : y * px + o;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const v = L[Y * W + X];
          V.push(v);
          n++;
        }
        if (n < 10) continue;
        V.sort((a, b) => a - b);
        const v = V[floor(n * 0.86)];
        if (best == null || v < best) best = v;
      }
      return best == null ? 0 : max(0, lum - best);
    };
  const N = new Float32Array(w * (h + 1)),
    O = new Float32Array((w + 1) * h);
  for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) N[y * w + x] = lato(x, y, 0);
  for (let y = 0; y < h; y++) for (let x = 0; x <= w; x++) O[y * (w + 1) + x] = lato(x, y, 1);
  const V = [...N, ...O].sort((a, b) => a - b),
    base = V[floor(V.length * 0.45)],
    ot = otsu(V.filter(v => v > base)),
    scu = otsu(M);
  return {w, h, M, S, N, O, base, salto: max(26, min(90, ot.T - base)), scu};
}
// quanto: 0 pochi muri … 1 tanti. Restituisce pieno (caselle di roccia) e i lati con un muro
export function pareti(Q, quanto) {
  const {w, h} = Q,
    n = w * h,
    k = quanto == null ? 0.5 : quanto,
    pieno = new Uint8Array(n),
    N = new Uint8Array(w * (h + 1)),
    O = new Uint8Array((w + 1) * h),
    so = Q.base + Q.salto * (1.75 - 1.5 * k);
  for (let y = 1; y < h; y++) for (let x = 0; x < w; x++) N[y * w + x] = Q.N[y * w + x] > so ? 1 : 0;
  for (let y = 0; y < h; y++) for (let x = 1; x < w; x++) O[y * (w + 1) + x] = Q.O[y * (w + 1) + x] > so ? 1 : 0;
  // la roccia: due gruppi di caselle ben distinti, uno scuro
  const {T, eta, m0, m1} = Q.scu,
    to = T + (m1 - m0) * 0.36 * (k - 0.5);
  let ds = 0;
  for (let i = 0; i < n; i++) if (Q.M[i] < to) ds++;
  const roccia = eta > 0.62 && m0 < 92 && m1 - m0 > 38 && ds > n * 0.06 && ds < n * 0.94;
  if (roccia) for (let i = 0; i < n; i++) if (Q.M[i] < to) pieno[i] = 1;
  // una casella scura sola è un mobile o un pozzo, non roccia
  const vic = (x, y) => {
    let s = 0;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1]
    ]) {
      const X = x + a,
        Y = y + b;
      if (X < 0 || Y < 0 || X >= w || Y >= h || pieno[Y * w + X]) s++;
    }
    return s;
  };
  if (roccia) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (pieno[y * w + x] && !vic(x, y)) pieno[y * w + x] = 0;
  // un disegno chiaro coi muri neri: quello che sta fuori dai muri si raggiunge dal bordo, e non è una stanza
  let fuori = 0,
    stanze = 0;
  {
    const V = new Uint8Array(n),
      q = [];
    const met = (x, y) => {
      const i = y * w + x;
      if (!V[i] && !pieno[i]) {
        V[i] = 1;
        q.push(i);
      }
    };
    for (let x = 0; x < w; x++) {
      met(x, 0);
      met(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      met(0, y);
      met(w - 1, y);
    }
    while (q.length) {
      const i = q.pop(),
        x = i % w,
        y = floor(i / w);
      fuori++;
      if (y > 0 && !N[y * w + x]) met(x, y - 1);
      if (y < h - 1 && !N[(y + 1) * w + x]) met(x, y + 1);
      if (x > 0 && !O[y * (w + 1) + x]) met(x - 1, y);
      if (x < w - 1 && !O[y * (w + 1) + x + 1]) met(x + 1, y);
    }
    let lib = 0;
    for (let i = 0; i < n; i++) if (!pieno[i]) lib++;
    stanze = (lib - fuori) / n;
    const med = (() => {
      const L = [];
      for (let i = 0; i < n; i++) if (V[i]) L.push(Q.M[i]);
      L.sort((a, b) => a - b);
      return L.length ? L[floor(L.length / 2)] : 0;
    })();
    // solo se intorno c'è carta bianca: un cortile o un prato intorno a una casa si calpestano
    if (!roccia && stanze >= 0.12 && med > 200) {
      // le tasche chiuse fra una stanza e l'altra: hanno il tratteggio, i pavimenti no
      const sp = i => {
          const x = i % w,
            y = floor(i / w);
          return N[y * w + x] || N[(y + 1) * w + x] || O[y * (w + 1) + x] || O[y * (w + 1) + x + 1];
        },
        se = i => Q.S[i] + (255 - Q.M[i]) * 0.5,
        v = l => {
          const L = l.filter(sp);
          const K = L.length ? L : l;
          return K.reduce((a, i) => a + se(i), 0) / K.length;
        },
        fz = [];
      for (let i = 0; i < n; i++) if (V[i]) fz.push(i);
      const vo = v(fz),
        Z = [],
        W = V.slice();
      for (let i = 0; i < n; i++) {
        if (W[i] || pieno[i]) continue;
        const l = [],
          c = [i];
        W[i] = 1;
        while (c.length) {
          const j = c.pop(),
            x = j % w,
            y = floor(j / w);
          l.push(j);
          for (const [a, b, k] of [
            [x, y - 1, N[y * w + x]],
            [x, y + 1, N[(y + 1) * w + x]],
            [x - 1, y, O[y * (w + 1) + x]],
            [x + 1, y, O[y * (w + 1) + x + 1]]
          ]) {
            const q = b * w + a;
            if (k || a < 0 || b < 0 || a >= w || b >= h || W[q] || pieno[q]) continue;
            W[q] = 1;
            c.push(q);
          }
        }
        Z.push([v(l), l]);
      }
      const vi = min(...Z.filter(z => z[1].length > 3).map(z => z[0]), 1e9);
      fz.forEach(i => (pieno[i] = 1));
      if (vo - vi > 5 && vi < 1e8)
        Z.forEach(([k, l]) => {
          if (k > (vo + vi) / 2) l.forEach(i => (pieno[i] = 1));
        });
    }
  }
  // i muri corti e soli (un tavolo, un'ombra) si tolgono; fra due rocce non servono
  const capo = (X, Y, no) => {
      let s = 0;
      if (X > 0 && N[Y * w + X - 1] && no !== `n${Y * w + X - 1}`) s++;
      if (X < w && N[Y * w + X] && no !== `n${Y * w + X}`) s++;
      if (Y > 0 && O[(Y - 1) * (w + 1) + X] && no !== `o${(Y - 1) * (w + 1) + X}`) s++;
      if (Y < h && O[Y * (w + 1) + X] && no !== `o${Y * (w + 1) + X}`) s++;
      return s;
    },
    pi = (x, y) => x < 0 || y < 0 || x >= w || y >= h || pieno[y * w + x];
  for (let y = 0; y <= h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (!N[i]) continue;
      const a = pi(x, y - 1),
        b = pi(x, y);
      if (a && b) N[i] = 0;
      else if (!a && !b && !capo(x, y, `n${i}`) && !capo(x + 1, y, `n${i}`)) N[i] = 0;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x <= w; x++) {
      const i = y * (w + 1) + x;
      if (!O[i]) continue;
      const a = pi(x - 1, y),
        b = pi(x, y);
      if (a && b) O[i] = 0;
      else if (!a && !b && !capo(x, y, `o${i}`) && !capo(x, y + 1, `o${i}`)) O[i] = 0;
    }
  let muri = 0;
  for (const v of N) muri += v;
  for (const v of O) muri += v;
  let pi_ = 0;
  for (const v of pieno) pi_ += v;
  return {w, h, pieno, N, O, muri, rocce: pi_, chiuso: pi_ > 0 || (muri >= 20 && stanze > 0.1)};
}

/* ---- i file dei programmi di mappe: le misure sono in caselle, a partire da map_origin */
export const eVtt = f => /\.(dd2vtt|df2vtt|ink2vtt|uvtt|vtt|json)$/i.test(f.name || '');
export async function leggiVtt(f) {
  let o;
  try {
    o = JSON.parse(await f.text());
  } catch (e) {
    throw new Error('Questo file non si legge: esportalo di nuovo come «Universal VTT».');
  }
  const R = o && o.resolution,
    s = R && R.map_size;
  if (!s || !(s.x > 0 && s.y > 0) || typeof o.image !== 'string' || o.image.length < 50)
    throw new Error('In questo file non trovo una mappa: serve l’esportazione «Universal VTT», con l’immagine dentro.');
  const b = o.image.replace(/^data:[^,]*,/, ''),
    t = atob(b.slice(0, 24)),
    mt = t.startsWith('\x89PNG') ? 'image/png' : t.slice(0, 4) === 'RIFF' ? 'image/webp' : 'image/jpeg',
    im = await createImageBitmap(await (await fetch(`data:${mt};base64,${b}`)).blob());
  const ox = +(R.map_origin && R.map_origin.x) || 0,
    oy = +(R.map_origin && R.map_origin.y) || 0,
    P = p => [+p.x - ox, +p.y - oy],
    ok = p => p && isFinite(p.x) && isFinite(p.y),
    linee = L =>
      (Array.isArray(L) ? L : [])
        .filter(Array.isArray)
        .map(l => l.filter(ok).map(P))
        .filter(l => l.length > 1);
  return {
    im,
    w: round(s.x),
    h: round(s.y),
    muri: linee(o.line_of_sight),
    cose: linee(o.objects_line_of_sight),
    porte: (o.portals || [])
      .filter(p => p && Array.isArray(p.bounds) && p.bounds.length > 1 && p.bounds.every(ok))
      .map(p => ({a: P(p.bounds[0]), b: P(p.bounds[1]), chiusa: p.closed !== false})),
    luci: (o.lights || [])
      .filter(l => l && ok(l.position))
      .map(l => ({
        x: +l.position.x - ox,
        y: +l.position.y - oy,
        r: max(1, min(12, (+l.range || 4) * 0.6)),
        c: /^[0-9a-f]{6,8}$/i.test(l.color || '') ? l.color.slice(-6) : ''
      })),
    buio: !!(o.environment && /^(ff)?[0-3][0-9a-f][0-3][0-9a-f][0-4][0-9a-f]$/i.test(o.environment.ambient_light || ''))
  };
}
const cro = (a, b, c, d) => {
  const r = b[0] - a[0],
    s = b[1] - a[1],
    p = d[0] - c[0],
    q = d[1] - c[1],
    D = r * q - s * p;
  if (abs(D) < 1e-9) return false;
  const t = ((c[0] - a[0]) * q - (c[1] - a[1]) * p) / D,
    u = ((c[0] - a[0]) * s - (c[1] - a[1]) * r) / D;
  return t >= 0 && t <= 1 && u >= -0.001 && u <= 1.001;
};
// un lato è muro se una linea del file passa fra i centri delle due caselle
export function paretiVtt(V) {
  const {w, h} = V,
    N = new Uint8Array(w * (h + 1)),
    O = new Uint8Array((w + 1) * h),
    seg = L => L.flatMap(l => l.slice(1).map((p, i) => [l[i], p])),
    segna = (a, b, v) => {
      const x0 = max(0, floor(min(a[0], b[0]) - 1)),
        x1 = min(w, ceil(max(a[0], b[0]) + 1)),
        y0 = max(0, floor(min(a[1], b[1]) - 1)),
        y1 = min(h, ceil(max(a[1], b[1]) + 1));
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          if (x < w && cro([x + 0.5, y - 0.5], [x + 0.5, y + 0.5], a, b)) N[y * w + x] = v;
          if (y < h && cro([x - 0.5, y + 0.5], [x + 0.5, y + 0.5], a, b)) O[y * (w + 1) + x] = v;
        }
    };
  seg(V.muri).forEach(([a, b]) => segna(a, b, 1));
  let porte = 0;
  V.porte.forEach(p => {
    // la porta sta sul lato più vicino al suo centro, nel verso in cui è lunga
    const m = [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2],
      oriz = abs(p.b[0] - p.a[0]) >= abs(p.b[1] - p.a[1]),
      l = max(1, round(hypot(p.b[0] - p.a[0], p.b[1] - p.a[1])));
    for (let i = 0; i < l; i++) {
      const t = (i + 0.5) / l - 0.5;
      if (oriz) {
        const x = floor(m[0] + t * l),
          y = round(m[1]);
        if (x >= 0 && x < w && y >= 0 && y <= h) N[y * w + x] = p.chiusa ? 2 : 3;
      } else {
        const x = round(m[0]),
          y = floor(m[1] + t * l);
        if (y >= 0 && y < h && x >= 0 && x <= w) O[y * (w + 1) + x] = p.chiusa ? 2 : 3;
      }
    }
    porte++;
  });
  const pieno = new Uint8Array(w * h);
  let muri = 0;
  for (const v of N) muri += v ? 1 : 0;
  for (const v of O) muri += v ? 1 : 0;
  return {w, h, pieno, N, O, muri, rocce: 0, porte, chiuso: muri > 8};
}

/* ---- il campo: come:'disegno' lascia l'immagine per terra con i muri bassi, 'pietra' ricostruisce le stanze in 3D */
export function campoDa(R, o) {
  o = o || {};
  const {w, h} = R,
    pietra = o.come === 'pietra',
    c = Campo.vuoto(w, h, 'l'),
    KP = {1: '1', 2: 'D', 3: 'A'};
  c.muro = o.muro || '1';
  for (let i = 0; i < w * h; i++) if (R.pieno[i]) c.P[i] = pietra ? '#' : 'X';
  for (let i = 0; i < R.N.length; i++) if (R.N[i]) c.N[i] = KP[R.N[i]];
  for (let i = 0; i < R.O.length; i++) if (R.O[i]) c.O[i] = KP[R.O[i]];
  const pi = (x, y) => !c.dentro(x, y) || c.f(x, y).s;
  if (!pietra) {
    // il contorno delle stanze si alza anche dove il disegno ha solo la roccia
    c.mb = 1;
    for (let y = 0; y <= h; y++)
      for (let x = 0; x < w; x++) if (c.N[y * w + x] === '.' && pi(x, y - 1) !== pi(x, y) && y > 0 && y < h) c.N[y * w + x] = '1';
    for (let y = 0; y < h; y++)
      for (let x = 0; x <= w; x++)
        if (c.O[y * (w + 1) + x] === '.' && pi(x - 1, y) !== pi(x, y) && x > 0 && x < w) c.O[y * (w + 1) + x] = '1';
  } else {
    // la roccia lontana dalle stanze non serve: resta il vuoto intorno al plastico; sulla roccia niente muri doppi
    const Q = c.P.slice();
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (Q[y * w + x] !== '#') continue;
        c.Q[y * w + x] = 8;
        let v = false;
        for (let b = -1; b < 2 && !v; b++)
          for (let a = -1; a < 2; a++)
            if (c.dentro(x + a, y + b) && Q[(y + b) * w + x + a] !== '#') {
              v = true;
              break;
            }
        if (!v) c.P[y * w + x] = ' ';
      }
    // i buchi chiusi fra le stanze restano roccia: il vuoto è solo quello che sta fuori
    {
      const V = new Uint8Array(w * h),
        q = [],
        m = (x, y) => {
          const i = y * w + x;
          if (c.dentro(x, y) && c.P[i] === ' ' && !V[i]) {
            V[i] = 1;
            q.push([x, y]);
          }
        };
      for (let x = 0; x < w; x++) {
        m(x, 0);
        m(x, h - 1);
      }
      for (let y = 0; y < h; y++) {
        m(0, y);
        m(w - 1, y);
      }
      while (q.length) {
        const [x, y] = q.pop();
        m(x + 1, y);
        m(x - 1, y);
        m(x, y + 1);
        m(x, y - 1);
      }
      for (let i = 0; i < w * h; i++) if (c.P[i] === ' ' && !V[i]) c.P[i] = '#';
    }
    for (let y = 0; y <= h; y++) for (let x = 0; x < w; x++) if (c.N[y * w + x] === '1' && (pi(x, y - 1) || pi(x, y))) c.N[y * w + x] = '.';
    for (let y = 0; y < h; y++)
      for (let x = 0; x <= w; x++) if (c.O[y * (w + 1) + x] === '1' && (pi(x - 1, y) || pi(x, y))) c.O[y * (w + 1) + x] = '.';
    c.tipo = 'cripta';
  }
  (o.luci || []).forEach(l => {
    if (l.x > 0 && l.y > 0 && l.x < w && l.y < h) c.a.push(l.c ? ['luce', l.x, l.y, l.r, l.c] : ['luce', l.x, l.y, l.r]);
  });
  c.cambiato();
  if (pietra && !(o.luci || []).length) {
    // qualche torcia, una ogni tanto, sulle pareti
    const D = [
        [0, -1, 0.5, 0.07, 0],
        [1, 0, 0.93, 0.5, -PI / 2],
        [0, 1, 0.5, 0.93, PI],
        [-1, 0, 0.07, 0.5, PI / 2]
      ],
      T = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (pi(x, y)) continue;
        for (let d = 0; d < 4; d++) {
          const [a, b, u, v, r] = D[d];
          if (
            (pi(x + a, y + b) || c.bordo(x, y, d) === '1') &&
            !T.some(t => hypot(t[0] - x, t[1] - y) < 6.5 && c.libero(t[0] + 0.5, t[1] + 0.5, x + 0.5, y + 0.5))
          ) {
            T.push([x, y]);
            c.a.push(['torcia', x + u, y + v, r]);
            break;
          }
        }
      }
    c.a = c.a.slice(0, 90);
    c.cambiato();
  }
  c.ora = o.ora || (pietra || o.buio ? 'buio' : 'giorno');
  c.neb = R.muri > 8 || R.rocce > 0 ? 1 : 0;
  c.nome = o.nome || 'La mappa';
  ingressi(c);
  return c;
}
// da dove si parte: la stanza più grande, il punto più in basso; i nemici lontani, ma raggiungibili
export function ingressi(c, da) {
  const w = c.w,
    h = c.h,
    vis = new Uint8Array(w * h);
  let Z = null,
    zn = 0;
  const giro = (x, y) => {
    const V = new Uint8Array(w * h),
      q = [[x, y]];
    V[y * w + x] = 1;
    const l = [];
    while (q.length) {
      const [a, b] = q.pop();
      l.push([a, b]);
      for (const [dx, dy, d] of [
        [0, -1, 0],
        [1, 0, 1],
        [0, 1, 2],
        [-1, 0, 3]
      ]) {
        const X = a + dx,
          Y = b + dy;
        if (!c.dentro(X, Y) || V[Y * w + X] || c.f(X, Y).x) continue;
        const k = c.bordo(a, b, d);
        if ('123456FS'.includes(k)) continue;
        V[Y * w + X] = 1;
        q.push([X, Y]);
      }
    }
    return [V, l];
  };
  if (da && !c.f(da[0], da[1]).x) Z = giro(da[0], da[1])[1];
  else
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (vis[y * w + x] || c.f(x, y).x) continue;
        const [V, l] = giro(x, y);
        for (let i = 0; i < V.length; i++) if (V[i]) vis[i] = 1;
        if (l.length > zn) {
          zn = l.length;
          Z = l;
        }
      }
  if (!Z || !Z.length) return c;
  const s = da || Z.slice().sort((a, b) => b[1] - a[1] || abs(a[0] - w / 2) - abs(b[0] - w / 2))[0],
    P = c.raggio(s[0], s[1], null, null, 1),
    V = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const q = P.C[y * w + x];
      if (q < 1 / 0 && c.libera(x, y)) V.push([x, y, q]);
    }
  V.sort((a, b) => a[2] - b[2] || ((a[0] + a[1]) % 2) - ((b[0] + b[1]) % 2));
  const a = V.filter(q => q[2] < 9 && (q[0] + q[1]) % 2 === (s[0] + s[1]) % 2),
    L = a.concat(V.filter(q => !a.includes(q)));
  c.ig = (L.length ? L : Z).slice(0, 8).map(q => [q[0], q[1]]);
  // chi si raggiunge solo aprendo una porta va bene lo stesso
  const lon = Z.filter(q => c.libera(q[0], q[1]))
    .map(q => [q[0], q[1], hypot(q[0] - s[0], q[1] - s[1])])
    .filter(q => q[2] >= 5)
    .sort((p, q) => abs(p[2] - 12) - abs(q[2] - 12));
  c.in = (lon.length ? lon : Z)
    .filter(q => (q[0] + q[1]) % 2 === 0)
    .concat(lon)
    .slice(0, 14)
    .map(q => [q[0], q[1]]);
  return c;
}

/* ---- l'immagine da tenere: nitida ma leggera, a pezzi se serve */
export function comprimi(c, tetto) {
  let m = min(4096, max(c.width, c.height)),
    q = 0.82,
    u = '';
  for (let i = 0; i < 10; i++) {
    const s = min(1, m / max(c.width, c.height)),
      d = s === 1 ? c : tela(c.width * s, c.height * s);
    if (d !== c) {
      const g = d.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(c, 0, 0, d.width, d.height);
    }
    u = d.toDataURL('image/webp', q);
    if (!u.startsWith('data:image/webp')) u = d.toDataURL('image/jpeg', q);
    if (u.length < (tetto || 2400000)) break;
    m *= 0.86;
    q = max(0.62, q - 0.04);
  }
  return u;
}
const PEZZO = 820000;
export const pezzi = u => {
  const o = [];
  for (let i = 0; i < u.length; i += PEZZO) o.push(u.slice(i, i + PEZZO));
  return o;
};
// l'anteprima con sopra quello che ho capito
export function anteprima(cv, im, r, R, largo) {
  const px = max(4, floor((largo || 900) / r.w)),
    c = allinea(im, r, px),
    W = c.width,
    H = c.height;
  cv.width = W;
  cv.height = H;
  const g = cv.getContext('2d');
  g.drawImage(c, 0, 0);
  if (R)
    for (let y = 0; y < r.h; y++)
      for (let x = 0; x < r.w; x++)
        if (R.pieno[y * r.w + x]) {
          g.fillStyle = 'rgba(150,30,40,.34)';
          g.fillRect(x * px, y * px, px, px);
        }
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(120,190,255,.38)';
  g.beginPath();
  for (let x = 0; x <= r.w; x++) {
    g.moveTo(x * px + 0.5, 0);
    g.lineTo(x * px + 0.5, H);
  }
  for (let y = 0; y <= r.h; y++) {
    g.moveTo(0, y * px + 0.5);
    g.lineTo(W, y * px + 0.5);
  }
  g.stroke();
  if (!R) return;
  const T = max(2, px * 0.16);
  for (const [v, k] of [
    [1, '#ffcf5c'],
    [2, '#ff8a4a'],
    [3, '#8fe08a']
  ]) {
    g.strokeStyle = k;
    g.lineWidth = T;
    g.beginPath();
    for (let y = 0; y <= r.h; y++)
      for (let x = 0; x < r.w; x++)
        if (R.N[y * r.w + x] === v) {
          g.moveTo(x * px, y * px);
          g.lineTo((x + 1) * px, y * px);
        }
    for (let y = 0; y < r.h; y++)
      for (let x = 0; x <= r.w; x++)
        if (R.O[y * (r.w + 1) + x] === v) {
          g.moveTo(x * px, y * px);
          g.lineTo(x * px, (y + 1) * px);
        }
    g.stroke();
  }
}
