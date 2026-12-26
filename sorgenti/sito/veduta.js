// un'immagine al posto del 3D: la città fotografata (vedute/dorea-*.webp) o il disegno del master, come un quadro che si sposta, si ingrandisce e si tocca.
// Parla la stessa lingua di diorama.js, così citta.js non si accorge della differenza. Disegna solo quando qualcosa si muove: la regge qualunque tablet.
// O: {foto:{w,h,vp,eye,k}|null (null: un foglio visto dall'alto), iw,ih: le misure del foglio, W,H: quanto è grande il mondo, alt(x,z), img(ora,meteo)→indirizzo, sopra, quadro(ultimo), dpr}
const {abs, min, max, sin, hypot, round, exp, tan, sqrt, PI} = Math,
  cl = (x, a, b) => max(a, min(b, x)),
  mix = (a, b, t) => a + (b - a) * t,
  FOV = 2 * tan(0.28),
  SFUMA = 700,
  FONDO = '#0b0a0e';
export function veduta(tela, O) {
  const F = O.foto,
    W = O.W,
    H = O.H,
    pw = F ? F.w : O.iw,
    ph = F ? F.h : O.ih,
    alt = O.alt || (() => 0),
    P0 = F ? F.k.p : 1.5,
    Y0 = F ? 0.25 : 0,
    fermo = matchMedia('(prefers-reduced-motion:reduce)').matches,
    g = tela.getContext('2d', {alpha: false});
  // dal mondo ai punti dell'immagine (e quanti punti fa un passo), e ritorno
  const k1 = pw / W,
    proj = F
      ? (x, y, z) => {
          const m = F.vp,
            w = m[3] * x + m[7] * y + m[11] * z + m[15];
          return [
            (((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5) * pw,
            (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5) * ph,
            ph / (w * FOV)
          ];
        }
      : (x, y, z) => [x * k1, z * k1, k1];
  const inv =
    F &&
    (() => {
      const m = F.vp,
        [a, b, c, d, e, f, p, q, r] = [m[0], m[4], m[8], m[1], m[5], m[9], m[3], m[7], m[11]],
        D = a * (e * r - f * q) - b * (d * r - f * p) + c * (d * q - e * p);
      return [
        e * r - f * q,
        c * q - b * r,
        b * f - c * e,
        f * p - d * r,
        a * r - c * p,
        c * d - a * f,
        d * q - e * p,
        b * p - a * q,
        a * e - b * d
      ].map(v => v / D);
    })();
  // il raggio che passa per un punto dell'immagine, e dove tocca un piano a una certa altezza
  const raggio = (ix, iy) => {
    if (!F) return {o: [ix / k1, 60, iy / k1], d: [0, -1, 0]};
    const u = (ix / pw) * 2 - 1,
      v = 1 - (iy / ph) * 2,
      m = inv,
      d = [m[0] * u + m[1] * v + m[2], m[3] * u + m[4] * v + m[5], m[6] * u + m[7] * v + m[8]],
      l = hypot(...d) || 1;
    return {o: F.eye.slice(), d: d.map(c => c / l)};
  };
  const suolo = (ix, iy, y) => {
    const r = raggio(ix, iy),
      t = (y - r.o[1]) / r.d[1];
    return [r.o[0] + r.d[0] * t, r.o[2] + r.d[2] * t];
  };
  // la parte dell'immagine che conta: il plastico, senza il tavolo intorno
  const BB = (() => {
      if (!F) return [0, 0, pw, ph];
      const L = [
          [0, 0, 0],
          [W, 0, 0],
          [0, 0, H],
          [W, 0, H]
        ].map(p => proj(...p)),
        q = pw * 0.008;
      return [
        max(0, min(...L.map(p => p[0])) - q),
        max(0, min(...L.map(p => p[1])) - q * 2),
        min(pw, max(...L.map(p => p[0])) + q),
        min(ph, max(...L.map(p => p[1])) + q)
      ];
    })(),
    bw = BB[2] - BB[0],
    bh = BB[3] - BB[1];
  const c0 = suolo((BB[0] + BB[2]) / 2, (BB[1] + BB[3]) / 2, Y0),
    p0 = proj(c0[0], Y0, c0[1])[2];
  const K = {x: c0[0], z: c0[1], d: 60, y: 0, p: P0, tx: c0[0], tz: c0[1], td: 60, ty: 0, tp: P0};
  let C = null,
    vw = 1,
    vh = 1,
    raf = 0,
    ult = 0,
    via = 0,
    morto = false,
    mg = [0, 0, 0, 0],
    mt = mg,
    s = 1,
    cx = 0,
    cy = 0,
    primo = true,
    dp = 1;
  const zum = d => vh / (FOV * d * p0),
    dDi = z => vh / (FOV * z * p0),
    utile = () => [vw * (1 - mt[1] - mt[3]), vh * (1 - mt[0] - mt[2])],
    zMin = () => {
      const [w, h] = utile();
      return min(w / bw, h / bh);
    },
    zMax = () => max(zMin() * 4, F ? 1.7 : 1.6);
  // non si esce dal foglio: se è più largo dello schermo i suoi bordi restano fuori, se è più stretto sta in mezzo
  const dentro = (ix, iy, z) => {
    const [w, h] = utile(),
      f = (v, a, b, l) => ((b - a) * z <= l + 1 ? (a + b) / 2 : cl(v, a + l / 2 / z, b - l / 2 / z));
    return [f(ix, BB[0], BB[2], w), f(iy, BB[1], BB[3], h)];
  };
  function limiti() {
    K.ty = K.y = 0;
    K.tp = K.p = P0;
    K.td = cl(K.td, dDi(zMax()), dDi(zMin()));
    const p = proj(K.tx, Y0, K.tz),
      q = dentro(p[0], p[1], zum(K.td));
    if (abs(q[0] - p[0]) + abs(q[1] - p[1]) > 0.02) [K.tx, K.tz] = suolo(q[0], q[1], Y0);
  }
  const sveglia = () => {
    if (!raf && !morto && !document.hidden) raf = requestAnimationFrame(quadro);
  };
  // ---- le quattro miniature: camminano per le strade, o in linea retta su un disegno
  const PD = new Map();
  function pedine(l) {
    const v = new Set();
    l.forEach(p => {
      v.add(p.id);
      const x = p.x + p.s / 2,
        y = p.y + p.s / 2;
      const e = PD.get(p.id);
      if (!e) {
        const n = document.createElement('div'),
          i = new Image();
        n.className = 'c3t';
        n.style.setProperty('--k', p.col || '#e3c77a');
        n.innerHTML = '<i></i>';
        const f = n.firstChild;
        f.textContent = p.sigla || '';
        i.onload = () => {
          f.textContent = '';
          f.style.backgroundImage = `url("${p.img}")`;
        };
        i.src = p.img;
        O.sopra.appendChild(n);
        PD.set(p.id, {n, x, y, q: []});
      } else if (hypot(e.fx === undefined ? e.x - x : e.fx - x, e.fy === undefined ? e.y - y : e.fy - y) > 0.05) {
        let V = null;
        if (C && C.via && hypot(e.x - x, e.y - y) < 60) V = C.via({x: e.x, y: e.y}, x, y);
        e.fx = x;
        e.fy = y;
        e.q = (V && V.length > 1 ? V.slice(1) : []).map(a => a.slice()).concat([[x, y]]);
        if (fermo) {
          e.x = x;
          e.y = y;
          e.q = [];
        }
      }
    });
    for (const [k, e] of PD)
      if (!v.has(k)) {
        e.n.remove();
        PD.delete(k);
      }
    sveglia();
  }
  let zo = null;
  function camera(dt) {
    const f = 1 - exp(-dt * 7),
      e = abs(K.x - K.tx) + abs(K.z - K.tz) + abs(K.d - K.td) * 0.4 + (mg === mt ? 0 : mg.reduce((a, v, i) => a + abs(v - mt[i]) * 60, 0));
    if (primo || e < 0.03 || (via && performance.now() - via > 1700)) {
      K.x = K.tx;
      K.z = K.tz;
      K.d = K.td;
      mg = mt;
      via = 0;
      return false;
    }
    if (!via) via = performance.now();
    K.x += (K.tx - K.x) * f;
    K.z += (K.tz - K.z) * f;
    K.d += (K.td - K.d) * f;
    if (mg !== mt) mg = mg.map((v, i) => v + (mt[i] - v) * f);
    return true;
  }
  const ox = () => vw * (0.5 + (mg[3] - mg[1]) / 2),
    oy = () => vh * (0.5 + (mg[0] - mg[2]) / 2),
    X = ix => (ix - cx) * s + ox(),
    Y = iy => (iy - cy) * s + oy(),
    iX = x => (x - ox()) / s + cx,
    iY = y => (y - oy()) / s + cy;
  const proietta = (x, y, z) => {
    const p = proj(x, y, z);
    return [X(p[0]), Y(p[1]), p[2] * s];
  };
  // ---- l'immagine di quest'ora: quella nuova entra in dissolvenza quando è pronta
  let su_ = true,
    su = '',
    im = null,
    prec = null,
    tI = 0,
    velo = null,
    ret = null;
  const apri = u =>
    new Promise((ok, no) => {
      const i = new Image();
      i.decoding = 'async';
      i.onload = () => {
        if (window.createImageBitmap) createImageBitmap(i).then(ok, () => ok(i));
        else ok(i);
      };
      i.onerror = () => no(new Error('veduta'));
      i.src = u;
    });
  function mostra(u) {
    if (!u || u === su) return Promise.resolve();
    su = u;
    return apri(u).then(
      b => {
        if (su !== u || morto) {
          if (b.close) b.close();
          return;
        }
        if (prec && prec.close) prec.close();
        prec = im;
        im = b;
        tI = prec && !fermo ? performance.now() : 0;
        if (!tI && prec) {
          if (prec.close) prec.close();
          prec = null;
        }
        if (!F) {
          ret = document.createElement('canvas');
          ret.width = 48;
          ret.height = 30;
          const a = document.createElement('canvas');
          a.width = 9;
          a.height = 6;
          a.getContext('2d').drawImage(b, 0, 0, 9, 6);
          const r = ret.getContext('2d');
          r.imageSmoothingQuality = 'high';
          r.drawImage(a, 0, 0, 48, 30);
          r.fillStyle = 'rgba(11,10,14,.74)';
          r.fillRect(0, 0, 48, 30);
        }
        sveglia();
      },
      e => {
        if (su === u) su = '';
        throw e;
      }
    );
  }
  // i quartieri mai visti: la stessa ombra del 3D, stesa sul terreno della foto
  function ombra() {
    if (!(C && C.velo)) {
      velo = null;
      sveglia();
      return;
    }
    const k = 3,
      a = document.createElement('canvas');
    a.width = W * k;
    a.height = H * k;
    const c = a.getContext('2d', {willReadFrequently: true});
    C.velo(c, k);
    const S = c.getImageData(0, 0, a.width, a.height).data,
      q = 8,
      w = round(pw / q),
      h = round(ph / q),
      v = document.createElement('canvas');
    v.width = w;
    v.height = h;
    const z = v.getContext('2d'),
      I = z.createImageData(w, h),
      D = I.data;
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const [x, y] = suolo((i + 0.5) * q, (j + 0.5) * q, 0.8);
        if (x < 0 || y < 0 || x >= W || y >= H) continue;
        const o = (j * w + i) * 4,
          n = (((y * k) | 0) * a.width + ((x * k) | 0)) * 4;
        D[o] = 16;
        D[o + 1] = 13;
        D[o + 2] = 24;
        D[o + 3] = (255 - S[n]) * 0.86;
      }
    z.putImageData(I, 0, 0);
    velo = v;
    sveglia();
  }
  function disegna(now) {
    const L = [X(0), Y(0), pw * s, ph * s];
    g.setTransform(dp, 0, 0, dp, 0, 0);
    g.globalAlpha = 1;
    if (ret) g.drawImage(ret, 0, 0, vw, vh);
    else {
      g.fillStyle = FONDO;
      g.fillRect(0, 0, vw, vh);
    }
    let f = false;
    if (im) {
      const a = tI ? cl((now - tI) / SFUMA, 0, 1) : 1;
      if (a < 1 && prec) {
        g.drawImage(prec, ...L);
        g.globalAlpha = a * a * (3 - 2 * a);
        f = true;
      } else if (prec) {
        if (prec.close) prec.close();
        prec = null;
        tI = 0;
      }
      g.drawImage(im, ...L);
      g.globalAlpha = 1;
    }
    if (velo) g.drawImage(velo, ...L);
    if (!F && im) {
      g.strokeStyle = 'rgba(227,199,122,.4)';
      g.lineWidth = 1.5;
      g.strokeRect(L[0] - 0.75, L[1] - 0.75, L[2] + 1.5, L[3] + 1.5);
    }
    if (zo) {
      const p = proietta(zo.x, alt(zo.x, zo.y) + 0.1, zo.y),
        r = max(20, (zo.r || 1.5) * p[2]);
      g.lineWidth = max(3, r * 0.1);
      g.strokeStyle = 'rgba(20,14,4,.55)';
      for (const q of [2, 0]) {
        g.beginPath();
        g.ellipse(p[0], p[1] + q, r, r * sin(P0), 0, 0, PI * 2);
        g.stroke();
        g.strokeStyle = 'rgba(255,221,130,.95)';
      }
    }
    return f;
  }
  function quadro(now) {
    raf = 0;
    if (morto) return;
    const dt = ult && now - ult < 400 ? (now - ult) / 1000 : 0.016;
    ult = now;
    let att = camera(dt);
    s = zum(K.d);
    const c = proj(K.x, Y0, K.z);
    cx = c[0];
    cy = c[1];
    if (disegna(now)) att = true;
    for (const e of PD.values()) {
      let r = dt * 7;
      while (e.q.length && r > 0) {
        const [a, b] = e.q[0],
          d = hypot(a - e.x, b - e.y);
        if (d <= r) {
          e.x = a;
          e.y = b;
          e.q.shift();
          r -= d;
        } else {
          e.x += ((a - e.x) / d) * r;
          e.y += ((b - e.y) / d) * r;
          r = 0;
        }
      }
      if (e.q.length) att = true;
      const q = proietta(e.x, alt(e.x, e.y), e.y),
        z = cl(q[2] / 26, 0.45, 1.3),
        v = !F || q[2] >= 24;
      e.n.style.transform = `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-88%) scale(${z.toFixed(2)})`;
      e.n.style.opacity = v ? 1 : 0;
      e.v = v;
    }
    primo = false;
    if (O.quadro) O.quadro(!att);
    if (att) sveglia();
    else ult = 0;
  }
  function misura() {
    const w = tela.clientWidth,
      h = tela.clientHeight;
    if (!w || !h) return;
    const p = O.dpr || min(window.devicePixelRatio || 1, 2, max(1, sqrt(4.2e6 / (w * h)))),
      c = w !== vw || h !== vh || p !== dp;
    if (!c) return;
    const era = vw > 1 ? zum(K.td) / zMin() : 0;
    vw = w;
    vh = h;
    dp = p;
    tela.width = round(w * p);
    tela.height = round(h * p);
    g.imageSmoothingQuality = 'high';
    if (era) K.td = dDi(zMin() * era);
    limiti();
    primo = true;
    if (raf) cancelAnimationFrame(raf);
    quadro(performance.now());
  }
  const ro = window.ResizeObserver ? new ResizeObserver(misura) : null;
  if (ro) ro.observe(tela);
  const vis = () => {
    if (!document.hidden) sveglia();
  };
  document.addEventListener('visibilitychange', vis);
  misura();
  const locale = (px, py) => {
    const r = tela.getBoundingClientRect();
    return [px - r.left, py - r.top];
  };
  return {
    quieta: 1,
    mostra,
    campo(c) {
      C = c;
      return mostra(O.img(c.ora, c.meteo)).catch(() => {});
    },
    vita() {},
    aggiunte() {},
    pedine,
    zone(l) {
      zo = (l && l[0]) || null;
      sveglia();
    },
    camera: () => K,
    limiti,
    sveglia,
    misura,
    proietta,
    // quanto allontanarsi per vedere tutto, o i punti che interessano; pieno: il foglio riempie lo schermo invece di starci tutto
    adatta(q, p, pt, bo, pieno) {
      const [w, h] = utile();
      if (!pt) return {x: c0[0], z: c0[1], d: dDi(pieno ? min(zMin() * 2.4, max(w / bw, h / bh)) : zMin())};
      const L = pt.map(a => proj(...a)),
        x0 = min(...L.map(a => a[0])),
        x1 = max(...L.map(a => a[0])),
        y0 = min(...L.map(a => a[1])),
        y1 = max(...L.map(a => a[1])),
        c = suolo((x0 + x1) / 2, (y0 + y1) / 2, Y0);
      return {x: c[0], z: c[1], d: dDi(max(zMin(), min(w / (x1 - x0), h / (y1 - y0))))};
    },
    guarda(o) {
      if (o.x != null) {
        K.tx = o.x;
        K.tz = o.y;
      }
      if (o.d) K.td = max(o.d, dDi(max(zMin() * (F ? 2.6 : 2), F ? 1 : 0)));
      via = 0;
      limiti();
      if (o.subito) {
        K.x = K.tx;
        K.z = K.tz;
        K.d = K.td;
        mg = mt;
        primo = true;
      }
      sveglia();
    },
    margini(m, dolce) {
      mt = m.map(v => v || 0);
      if (!dolce) mg = mt;
      via = 0;
      limiti();
      sveglia();
    },
    // le dita: il punto toccato resta sotto il dito, sia spostando sia ingrandendo
    trascina(dx, dy) {
      const p = proj(K.x, Y0, K.z),
        z = zum(K.d),
        q = dentro(p[0] - dx / z, p[1] - dy / z, z);
      [K.tx, K.tz] = suolo(q[0], q[1], Y0);
      K.td = K.d;
      K.x = K.tx;
      K.z = K.tz;
      sveglia();
    },
    zooma(f, px, py, dolce) {
      const [lx, ly] = locale(px, py),
        v = dolce ? zum(K.td) : zum(K.d),
        p = proj(dolce ? K.tx : K.x, Y0, dolce ? K.tz : K.z),
        n = cl(v * f, zMin(), zMax()),
        ux = lx - ox(),
        uy = ly - oy(),
        q = dentro(p[0] + ux / v - ux / n, p[1] + uy / v - uy / n, n);
      [K.tx, K.tz] = suolo(q[0], q[1], Y0);
      K.td = dDi(n);
      via = 0;
      if (!dolce || fermo) {
        K.x = K.tx;
        K.z = K.tz;
        K.d = K.td;
      }
      sveglia();
    },
    mira(px, py) {
      const [x, y] = locale(px, py);
      return raggio(iX(x), iY(y));
    },
    tocca(px, py) {
      const [lx, ly] = locale(px, py),
        R = raggio(iX(lx), iY(ly));
      let y = 0,
        x = 0,
        z = 0;
      for (let i = 0; i < 7; i++) {
        const t = (y - R.o[1]) / R.d[1];
        x = R.o[0] + R.d[0] * t;
        z = R.o[2] + R.d[2] * t;
        if (x < 0 || z < 0 || x > W || z > H) break;
        const n = alt(x, z);
        if (abs(n - y) < 0.02) break;
        y = mix(y, n, 0.75);
      }
      let p = null,
        bd = 26;
      for (const [k, e] of PD) {
        if (!e.v) continue;
        const q = proietta(e.x, alt(e.x, e.y), e.y),
          d = hypot(q[0] - lx, q[1] - 16 - ly);
        if (d < bd) {
          bd = d;
          p = k;
        }
      }
      return {x, y: z, c: null, p};
    },
    pos: i => {
      const e = PD.get(i);
      return e ? [e.x, e.y] : null;
    },
    sguardo: ombra,
    anima(si) {
      if (si && !su_) sveglia();
      su_ = !!si;
    },
    grafica: () => ({quieta: 1, grado: 0, costo: 0, zoom: s}),
    libera() {
      morto = true;
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect();
      document.removeEventListener('visibilitychange', vis);
      PD.forEach(e => e.n.remove());
      PD.clear();
      [im, prec].forEach(b => {
        if (b && b.close) b.close();
      });
      im = prec = null;
    }
  };
}
