C.stress = {
  kind: 'dark',
  glyphs: '░▒▓█',
  words: ['buio', 'olio', 'spegni', 'ombra', 'soffia', 'nero'],
  whispers: [
    'Accendi un’altra luce. Una non basta.',
    'Controlla quanto olio resta nella lanterna.',
    'Qualcuno ha soffiato sulla candela.',
    'Non entrare dove la luce non arriva.',
    'Tieni il fuoco tra te e loro.',
    'Conta le ombre. Ce n’è una in più.'
  ]
};
C.fear = {n: 'Il buio', note: 'Luce, la lanterna, una candela', on: 'Buio', off: 'Luce'};
C.theme = {
  w: ['non tornare a Dorea', 'mai più a Dorea', 'non tornare', 'Coco', 'mai più', 'Dorea'],
  eyes: ['#8fe0cf', '#b9a6f2', '#f1c98b'],
  surge: 0,
  ws: [],
  next: 2500,
  lx: 0.5,
  ly: 0.4,
  motto() {
    return '<span class="wh">non tornare mai più a Dorea</span>';
  },
  glyph() {
    const n = 4 + Math.floor(Math.random() * 3),
      p = [];
    for (let i = 0; i < n; i++) p.push([Math.round(Math.random() * 3) * 15, Math.round(Math.random() * 3) * 15]);
    return p;
  },
  init(A) {
    this.A = A;
    const mv = e => {
      this.lx = e.clientX / innerWidth;
      this.ly = e.clientY / innerHeight;
      this.moved = 1;
    };
    addEventListener('pointermove', mv, {passive: true});
    addEventListener('pointerdown', mv, {passive: true});
    this.dark = A.$('#dark');
    this.hd = A.$('header');
    this.g = Array.from({length: 8}, () => {
      const k = this.glyph(),
        dot = Math.random() < 0.6;
      return {
        x: 0.05 + Math.random() * 0.8,
        y: 0.12 + Math.random() * 0.78,
        p: Math.random() * 6.28,
        sp: A.sprite(90, 90, c => {
          c.translate(22, 26);
          c.lineWidth = 1.8;
          c.lineCap = c.lineJoin = 'round';
          c.shadowColor = '#8fe0cf';
          c.shadowBlur = 10;
          c.strokeStyle = c.fillStyle = '#8fe0cf';
          c.beginPath();
          k.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
          c.stroke();
          if (dot) {
            c.beginPath();
            c.arc(22, -10, 2.2, 0, 6.28);
            c.fill();
          }
        })
      };
    });
    this.lamp = A.sprite(128, 128, c => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, 'rgba(244,206,128,.5)');
      g.addColorStop(1, 'rgba(244,206,128,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      setInterval(() => {
        if (!document.hidden) this.blink();
      }, 21000);
  },
  blink() {
    const r = this.hd.style,
      c = this.eyes[1 + Math.floor(Math.random() * 2)];
    r.setProperty('--accent', c);
    setTimeout(() => r.removeProperty('--accent'), 3200);
  },
  say(n, loud) {
    if (this.ws.length > 14) return;
    for (let i = 0; i < n; i++) {
      const txt = this.w[Math.floor(Math.random() * this.w.length)],
        z = 20 + Math.random() * 12;
      const sp = this.A.sprite(Math.ceil(txt.length * z * 0.62) + 8, Math.ceil(z * 1.5), c => {
        c.font = `700 ${z}px Caveat, cursive`;
        c.fillStyle = 'rgb(200,214,245)';
        c.textBaseline = 'middle';
        c.fillText(txt, 4, z * 0.75);
      });
      this.ws.push({
        sp,
        x: 0.04 + Math.random() * 0.55,
        y: 0.14 + Math.random() * 0.74,
        l: 0,
        m: 3200 + Math.random() * 2600,
        d: (Math.random() - 0.5) * 0.00003,
        a: loud ? 0.5 : 0.2
      });
    }
  },
  on(e, d, A) {
    if (e === 'res' && d.id === 'sus') {
      this.surge = 1;
      this.say(7, 1);
      this.blink();
      A.buzz([20, 50, 20, 50, 20]);
    }
    if (e === 'cast' && !d.free) {
      this.surge = 1;
      A.flash('radial-gradient(circle at 50% 50%,rgba(143,224,207,.45),transparent 70%)');
    }
    if (e === 'cast' && d.name === 'Sussurri Dissonanti') {
      this.say(5, 1);
    }
    if (e === 'cast' && d.name === 'Luce' && A.S().fear) A.setFear(false);
    if (e === 'roll' && d.k === 'atk') this.surge = Math.max(this.surge, 0.8);
    if (e === 'roll' && d.crit) {
      this.blink();
      this.surge = 1;
    }
    if (e === 'open' && d.name === 'Luce' && A.S().fear) A.setFear(false);
    if (e === 'view') this.blink();
    if (e === 'fear') {
      if (d.on) {
        this.say(8, 1);
        A.buzz(200);
      } else A.flash(`radial-gradient(circle at ${this.lx * 100}% ${this.ly * 100}%,rgba(255,236,180,.9),transparent 75%)`);
    }
    if (e === 'motto') this.say(4, 1);
  },
  draw(ctx, w, h, t, A, dt) {
    const fear = A.S().fear;
    this.surge *= Math.pow(0.97, dt / 16);
    ctx.clearRect(0, 0, w, h);
    if (fear && this.moved) {
      this.moved = 0;
      this.dark.style.setProperty('--lx', `${this.lx * w}px`);
      this.dark.style.setProperty('--ly', `${this.ly * h}px`);
    }
    ctx.globalAlpha = 0.28 * (0.85 + 0.1 * Math.sin(t / 160) + 0.05 * Math.sin(t / 53));
    ctx.drawImage(this.lamp, this.lx * w - 240, this.ly * h - 240, 480, 480);
    (this.g || []).forEach(g => {
      ctx.globalAlpha = Math.min(0.85, (0.05 + 0.08 * (0.5 + 0.5 * Math.sin(t / 2300 + g.p))) * (1 + this.surge * 7));
      ctx.drawImage(g.sp, g.x * w - 22, g.y * h - 26);
    });
    if (t > this.next) {
      this.say(fear ? 3 : 1, fear);
      this.next = t + (fear ? 1100 : 5200) + Math.random() * 3000;
    }
    this.ws = this.ws.filter(s => s.l < s.m);
    this.ws.forEach(s => {
      s.l += dt;
      s.x += s.d * dt;
      ctx.globalAlpha = Math.sin((Math.PI * s.l) / s.m) * s.a;
      ctx.drawImage(s.sp, s.x * w, s.y * h);
    });
    ctx.globalAlpha = 1;
  }
};
