C.stress = {
  kind: 'tunnel',
  glyphs: 'stutter',
  words: ['solo', 'respira', 'uscita', 'branco', 'vicino', 'troppo vicino'],
  whispers: [
    'Non restare solo con nessuno.',
    'Trova l’uscita. Tienila d’occhio.',
    'Ti stanno lasciando indietro.',
    'Siediti con le spalle al muro.',
    'Chi ti sta più vicino? Perché?',
    'Il branco ha già scelto chi lasciare indietro.'
  ]
};
C.fear = {n: 'Attacco di panico', note: 'quando resta solo con qualcuno o la situazione precipita', on: 'Crisi', off: 'Respira'};
C.theme = {
  v: ['«Portala via, proteggi il nostro futuro.»', 'Un vagito.', 'Una mano tesa.', 'Una zanna di lupo.', 'Poi il buio.'],
  i: 0,
  surge: 0,
  eyes: 0,
  ex: 0.5,
  ey: 0.4,
  fc: -1,
  motto(S) {
    const t = S.fear ? 'Inspira. Espira.' : this.v[this.i];
    return (
      '<span class="' +
      (S.fear ? 'br' : 'dr') +
      '">' +
      Array.from(t)
        .map((ch, k) => `<i style="animation-delay:${k * 32}ms">${ch}</i>`)
        .join('') +
      '</span>'
    );
  },
  rng(seed) {
    let a = seed;
    return () => {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  },
  init(A) {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const mk = (id, z) => {
      const c = document.createElement('canvas');
      c.id = id;
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = `position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${z}`;
      document.body.insertBefore(c, document.body.firstChild);
      return c;
    };
    // le tele dei graffi compaiono solo quando c'è qualcosa da mostrare: vuote e a tutto schermo costerebbero a ogni fotogramma
    this.fcv = mk('frost', 58);
    this.cc = mk('claw', 61);
    this.fcv.style.display = this.cc.style.display = 'none';
    this.size();
    addEventListener('resize', () => this.size());
  },
  fit(c) {
    const d = this.dpr;
    c.width = Math.round(this.w * d);
    c.height = Math.round(this.h * d);
    const g = c.getContext('2d');
    g.setTransform(d, 0, 0, d, 0, 0);
    return g;
  },
  size() {
    const w = innerWidth,
      h = innerHeight;
    this.w = w;
    this.h = h;
    this.fx = this.fit(this.fcv);
    this.fit(this.cc);
    this.fseg = null;
    this.drawn = -1;
  },
  /* i graffi: tagli dritti a grappoli, come lame sul ferro, che dai bordi avanzano con le ferite; sotto, la fuliggine */
  grow() {
    const w = this.w,
      h = this.h,
      Q = this.rng(41),
      segs = [],
      m = Math.min(w, h),
      far = m * 0.3;
    const dep = (x, y) => Math.max(0, Math.min(x, w - x, y * 2.2, (h - y) * 1.6));
    const n = Math.round((w + h) / 9);
    for (let i = 0; i < n; i++) {
      const side = (Q() * 4) | 0,
        u = Q(),
        dd = Math.pow(Q(), 1.6) * far;
      let x, y;
      if (side === 0) {
        x = u * w;
        y = dd / 2.2;
      } else if (side === 1) {
        x = w - dd;
        y = u * h;
      } else if (side === 2) {
        x = u * w;
        y = h - dd / 1.6;
      } else {
        x = dd;
        y = u * h;
      }
      const an = Q() * Math.PI,
        k = 2 + ((Q() * 4) | 0),
        L = 12 + Q() * 40,
        gap = 2.2 + Q() * 2.2,
        px = -Math.sin(an),
        py = Math.cos(an),
        ux = Math.cos(an),
        uy = Math.sin(an);
      for (let j = 0; j < k; j++) {
        const l = L * (0.55 + Q() * 0.45),
          o = (j - (k - 1) / 2) * gap,
          sh = (Q() - 0.5) * 6,
          cx = x + px * o + ux * sh,
          cy = y + py * o + uy * sh;
        const x1 = cx - (ux * l) / 2,
          y1 = cy - (uy * l) / 2,
          x2 = cx + (ux * l) / 2,
          y2 = cy + (uy * l) / 2;
        segs.push([x1, y1, x2, y2, j === 0 || Q() < 0.4 ? 1 : 0, Math.max(dep(x1, y1), dep(x2, y2))]);
      }
    }
    segs.sort((a, b) => a[5] - b[5]);
    this.fseg = segs;
    const rw = Math.ceil(w / 6),
      rh = Math.ceil(h / 6),
      R = document.createElement('canvas');
    R.width = rw;
    R.height = rh;
    const rg = R.getContext('2d'),
      im = rg.createImageData(rw, rh);
    for (let i = 0; i < rw * rh; i++) {
      const v = Q();
      im.data[i * 4] = 6;
      im.data[i * 4 + 1] = 8;
      im.data[i * 4 + 2] = 10;
      im.data[i * 4 + 3] = 70 + v * v * 185;
    }
    rg.putImageData(im, 0, 0);
    this.rime = R;
    this.lay = document.createElement('canvas');
    this.lay.width = w;
    this.lay.height = h;
  },
  paint(reach) {
    const w = this.w,
      h = this.h,
      g = this.fx;
    g.clearRect(0, 0, w, h);
    this.drawn = reach;
    this.fcv.style.display = reach < 2 ? 'none' : 'block';
    if (reach < 2) return;
    if (!this.fseg) this.grow();
    const L = this.lay,
      l = L.getContext('2d');
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, w, h);
    l.imageSmoothingEnabled = true;
    l.drawImage(this.rime, 0, 0, w, h);
    l.globalCompositeOperation = 'destination-in';
    const M = document.createElement('canvas');
    M.width = w;
    M.height = h;
    const mg = M.getContext('2d');
    mg.globalCompositeOperation = 'lighter';
    const ed = (x0, y0, x1, y1) => {
      const gr = mg.createLinearGradient(x0, y0, x1, y1);
      gr.addColorStop(0, 'rgba(0,0,0,.9)');
      gr.addColorStop(0.6, 'rgba(0,0,0,.3)');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      mg.fillStyle = gr;
      mg.fillRect(0, 0, w, h);
    };
    ed(0, 0, reach * 1.1, 0);
    ed(w, 0, w - reach * 1.1, 0);
    ed(0, 0, 0, reach / 1.6);
    ed(0, h, 0, h - reach / 1.5);
    l.drawImage(M, 0, 0);
    l.globalCompositeOperation = 'source-over';
    g.globalAlpha = 0.75;
    g.drawImage(L, 0, 0, w, h);
    g.globalAlpha = 1;
    const S = this.fseg,
      gr = new Path2D(),
      lt = new Path2D();
    for (let i = 0; i < S.length; i++) {
      const c = S[i];
      if (c[5] > reach) break;
      gr.moveTo(c[0], c[1]);
      gr.lineTo(c[2], c[3]);
      if (c[4]) {
        lt.moveTo(c[0] - 0.6, c[1] - 0.6);
        lt.lineTo(c[2] - 0.6, c[3] - 0.6);
      }
    }
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(0,0,0,.6)';
    g.lineWidth = 1.3;
    g.stroke(gr);
    g.strokeStyle = 'rgba(168,180,188,.32)';
    g.lineWidth = 0.55;
    g.stroke(lt);
  },
  on(e, d, A) {
    if (e === 'motto') this.i = (this.i + 1) % this.v.length;
    if (e === 'res' && d.id === 'prey') {
      this.eyes = 1;
      this.ex = 0.12 + Math.random() * 0.72;
      this.ey = 0.2 + Math.random() * 0.4;
      A.flash('radial-gradient(circle at 50% 40%,rgba(212,80,63,.35),transparent 70%)');
      A.buzz([60, 30, 120]);
    }
    if (e === 'res' && d.id === 'as') {
      this.surge = 1;
      A.flash('linear-gradient(0deg,rgba(150,40,30,.5),transparent 75%)');
      A.buzz([30, 30, 30]);
    }
    if (e === 'res' && d.id === 'sw') {
      this.surge = Math.max(this.surge, 0.6);
      A.flash('radial-gradient(ellipse at 50% 100%,rgba(120,132,140,.45),transparent 65%)');
    }
    if (e === 'roll' && d.k === 'atk' && d.hit !== false && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.claw = {t0: 0, crit: !!d.crit, s: 0.85 + Math.random() * 0.3, dx: (Math.random() - 0.5) * 0.12};
      A.buzz(d.crit ? [20, 20, 90] : 25);
    }
    if (e === 'roll' && d.crit) {
      this.surge = 1;
      A.flash('radial-gradient(circle at 50% 50%,rgba(212,80,63,.45),transparent 70%)');
    }
    if (e === 'fx' && d.id === 'pack' && d.on) this.eyes = Math.max(this.eyes, 0.7);
    if (e === 'fear' && d.on) A.buzz([80, 120, 80, 600, 80, 120, 80]);
  },
  draw(ctx, w, h, t, A, dt) {
    if (!this.fl) {
      this.fl = Array.from({length: 46}, () => ({x: Math.random() * 1.25, y: Math.random(), z: 0.3 + Math.random() * 0.7}));
      this.eye = A.sprite(26, 26, c => {
        const g = c.createRadialGradient(13, 13, 0, 13, 13, 13);
        g.addColorStop(0, 'rgba(255,150,120,1)');
        g.addColorStop(0.28, 'rgba(212,80,63,.7)');
        g.addColorStop(1, 'rgba(212,80,63,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 26, 26);
      });
    }
    const S = A.S(),
      D = A.D(),
      fear = S.fear,
      k = dt / 16;
    this.surge *= Math.pow(0.965, k);
    this.eyes *= Math.pow(0.986, k);
    ctx.clearRect(0, 0, w, h);
    const sp = (fear ? 1.9 : 1) + this.surge * 1.5,
      vx = -0.34;
    ctx.lineCap = 'round';
    this.fl.forEach(f => {
      const d = f.z * 0.0062 * sp * k;
      f.y += d;
      f.x += (vx * d * h) / w;
      if (f.y > 1.05 || f.x < -0.05) {
        f.y = -0.05;
        f.x = Math.random() * 1.25;
      }
      const L = 10 + f.z * 18;
      ctx.strokeStyle = `rgba(158,172,182,${(0.07 + f.z * 0.16).toFixed(3)})`;
      ctx.lineWidth = 0.6 + f.z * 0.6;
      ctx.beginPath();
      ctx.moveTo(f.x * w, f.y * h);
      ctx.lineTo(f.x * w + vx * L, f.y * h + L);
      ctx.stroke();
    });
    if (this.eyes > 0.02) {
      const fl = 0.75 + 0.25 * Math.sin(t / 90);
      ctx.globalAlpha = Math.min(1, this.eyes * 1.4) * fl;
      const x = this.ex * w,
        y = this.ey * h;
      ctx.drawImage(this.eye, x - 13, y - 13);
      ctx.drawImage(this.eye, x + 7, y - 13);
    }
    ctx.globalAlpha = 1;
    if (this.claw || this.cdirty) {
      const g = this.cc.getContext('2d');
      g.clearRect(0, 0, w, h);
      this.cdirty = false;
      const c = this.claw;
      if (c) {
        if (!c.t0) c.t0 = t;
        const el = t - c.t0,
          p = Math.min(1, el / 230),
          al = el < 480 ? 1 : Math.max(0, 1 - (el - 480) / 420);
        if (al <= 0) {
          this.claw = null;
          this.cdirty = false;
          this.cc.style.display = 'none';
        } else {
          if (this.cc.style.display) this.cc.style.display = '';
          const L = Math.min(w, h) * 0.62 * c.s,
            cx = w * (0.5 + c.dx),
            cy = h * 0.4,
            W = (c.crit ? 9 : 6) * c.s;
          g.fillStyle = c.crit ? `rgba(196,58,44,${al})` : `rgba(176,186,194,${al * 0.9})`;
          g.shadowColor = 'rgba(0,0,0,.85)';
          g.shadowBlur = 6;
          [-1, 0, 1].forEach((o, j) => {
            const pj = Math.max(0, Math.min(1, p * 1.3 - j * 0.15));
            if (!pj) return;
            const q = [
              [-0.32 + o * 0.17, -0.5],
              [-0.1 + o * 0.17, -0.16],
              [0.08 + o * 0.17, 0.18],
              [0.2 + o * 0.17, 0.5]
            ];
            const pt = u => {
              const iu = 1 - u;
              return [
                iu * iu * iu * q[0][0] + 3 * iu * iu * u * q[1][0] + 3 * iu * u * u * q[2][0] + u * u * u * q[3][0],
                iu * iu * iu * q[0][1] + 3 * iu * iu * u * q[1][1] + 3 * iu * u * u * q[2][1] + u * u * u * q[3][1]
              ];
            };
            const N = 26,
              Lf = [],
              Rt = [];
            for (let k = 0; k <= N; k++) {
              const u = (k / N) * pj,
                a0 = pt(u),
                a1 = pt(Math.min(1, u + 0.01));
              let tx = a1[0] - a0[0],
                ty = a1[1] - a0[1];
              const m = Math.hypot(tx, ty) || 1;
              tx /= m;
              ty /= m;
              const hw = W * Math.pow(Math.sin(Math.PI * u), 0.75) * (o ? 0.85 : 1);
              const X = cx + a0[0] * L,
                Y = cy + a0[1] * L;
              Lf.push([X - ty * hw, Y + tx * hw]);
              Rt.push([X + ty * hw, Y - tx * hw]);
            }
            g.beginPath();
            Lf.forEach((v, k) => (k ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1])));
            for (let k = Rt.length - 1; k >= 0; k--) g.lineTo(Rt[k][0], Rt[k][1]);
            g.closePath();
            g.fill();
          });
          g.shadowBlur = 0;
          this.cdirty = true;
        }
      }
    }
    const hpf = D.hpMax ? Math.max(0, Math.min(1, S.hp / D.hpMax)) : 1;
    let target = (1 - hpf) * 0.62 + (fear ? 0.4 : 0) + (S.hp <= 0 ? 0.3 : 0);
    target = Math.min(1, target);
    if (this.fc < 0) this.fc = target;
    else this.fc += (target - this.fc) * Math.min(1, 0.05 * k);
    const reach = this.fc * Math.min(w, h) * 0.3;
    if (Math.abs(reach - this.drawn) > 2.5) this.paint(reach);
  }
};
