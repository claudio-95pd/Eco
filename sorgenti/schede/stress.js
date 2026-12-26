/* ================= stress: la scheda si incrina ================= */
const SXC = Object.assign({kind: '', glyphs: 'ɐǝɹʇɯʞɥ', words: [], whispers: []}, C.stress || {});
const SXP = [
  ['johan', 'Johan'],
  ['shamat', 'Shamat'],
  ['coco', 'Costantin'],
  ['nerian', 'Nerian']
]
  .filter(p => p[0] !== C.id)
  .map(p => p[1]);
const SXG = [
  'Controlla che la porta sia chiusa. Di nuovo.',
  'Conta le monete. Ne manca una.',
  'Non mangiare niente che non hai visto cucinare.',
  'Guardati alle spalle. Adesso.',
  'Dormi con l’arma in mano.',
  'Non dire a nessuno dove andrete domani.',
  'Chiedi chi ha parlato per ultimo.',
  'Qualcuno ha frugato nel tuo zaino.'
];
const SXN = [
  '{n} sa più di quello che dice.',
  'Chiedi a {n} dov’era stanotte.',
  '{n} ti guarda quando non te ne accorgi.',
  'Non lasciare la tua roba vicino a {n}.',
  '{n} ha già scelto da che parte stare.'
];
const sxRnd = (a, b) => a + Math.random() * (b - a),
  sxPick = a => (a.length ? a[(Math.random() * a.length) | 0] : undefined);
let sxT = 0,
  sxWT = 0,
  sxLast = '',
  sxPrev = null,
  sxTX = innerWidth / 2,
  sxTY = innerHeight / 2;
const sxL = document.createElement('div');
sxL.id = 'sxl';
sxL.setAttribute('aria-hidden', 'true');
sxL.innerHTML = '<div class="sxv"></div><div class="sxn"></div>';
document.body.appendChild(sxL);
addEventListener(
  'pointerdown',
  e => {
    sxTX = e.clientX;
    sxTY = e.clientY;
  },
  {passive: true, capture: true}
);
function sxTier() {
  const s = S.stress || 0;
  return s <= 0 ? 0 : s <= 2 ? 1 : s <= 5 ? 2 : s <= 9 ? 3 : 4;
}
function sxQ() {
  return Math.min(1.5, (S.stress || 0) / 10);
}
function sxVis(sel) {
  const vh = innerHeight;
  return Array.prototype.filter.call(document.querySelectorAll(sel), e => {
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.bottom > 70 && r.top < vh - 70;
  });
}
function sxCards(max) {
  return sxVis(`#s-${S.tab} .card`).filter(c => c.getBoundingClientRect().height < (max || 1e5));
}
function sxAdd(cls, css, ms) {
  const d = document.createElement('div');
  d.className = cls;
  if (css) d.style.cssText = css;
  sxL.appendChild(d);
  setTimeout(() => d.remove(), ms);
  return d;
}
function sxCls(el, cls, ms) {
  el.classList.remove(cls);
  void el.offsetWidth;
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), ms);
}

/* lettere e numeri che sbagliano per un attimo */
function sxTexts(dig) {
  const out = [],
    vh = innerHeight;
  sxVis(`#hd h1,#hd .vitals,#motto,#status,#s-${S.tab} .card`).forEach(r => {
    const w = document.createTreeWalker(r, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const v = n.nodeValue;
      if (!v || !(dig ? /\d/ : /[A-Za-zÀ-ÿ]{3}/).test(v)) continue;
      const p = n.parentElement;
      if (!p || p.closest('textarea,input,select')) continue;
      const b = p.getBoundingClientRect();
      if (b.width > 0 && b.bottom > 70 && b.top < vh - 70) out.push(n);
    }
  });
  return out;
}
function sxGlyph(c) {
  if (/\d/.test(c)) {
    let d;
    do {
      d = String((Math.random() * 10) | 0);
    } while (d === c);
    return d;
  }
  if (SXC.glyphs === 'stutter') return c + c.toLowerCase();
  return sxPick(Array.from(SXC.glyphs));
}
function sxSwap(dig, count, ms) {
  const n = sxPick(sxTexts(dig));
  if (!n) return;
  const v = n.nodeValue,
    a = Array.from(v),
    idx = [];
  a.forEach((c, i) => {
    if (dig ? /\d/.test(c) : /[A-Za-zÀ-ÿ]/.test(c)) idx.push(i);
  });
  if (!idx.length) return;
  for (let k = 0; k < count; k++) {
    const i = sxPick(idx);
    a[i] = sxGlyph(a[i]);
  }
  const m = a.join('');
  n.nodeValue = m;
  setTimeout(() => {
    if (n.nodeValue === m) n.nodeValue = v;
  }, ms);
}
function sxThumb(cls, ms) {
  const t = $('#thumb');
  if (t) sxCls(t, cls, ms);
}

/* parole che non hai scritto */
function sxGhost() {
  const t = sxTier(),
    w = sxPick(SXC.words.concat(t >= 3 ? SXP : []));
  if (!w) return;
  const ms = sxRnd(1800, 3000);
  const d = sxAdd(
    'sxg',
    `left:${Math.round(sxRnd(0.06, 0.6) * innerWidth)}px;top:${Math.round(sxRnd(0.22, 0.76) * innerHeight)}px;font-size:${Math.round(sxRnd(16, 22 + 8 * t))}px;--o:${(0.14 + 0.08 * t).toFixed(2)};animation-duration:${Math.round(ms)}ms`,
    ms
  );
  d.textContent = w;
}

/* il testo trema, si strappa, scivola */
function sxDbl() {
  const c = sxPick(sxCards());
  if (c) sxCls(c, 'sxdbl', sxRnd(300, 650));
}
function sxTear() {
  const c = sxPick(sxCards(560));
  if (!c) return;
  const r = c.getBoundingClientRect(),
    q = sxQ(),
    made = [],
    n = 2 + ((Math.random() * 3) | 0);
  for (let i = 0; i < n; i++) {
    const k = c.cloneNode(true);
    k.removeAttribute('id');
    k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    k.classList.add('sxk');
    const t0 = sxRnd(0, 88),
      h = sxRnd(3, 8 + 10 * q);
    k.style.cssText =
      `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;clip-path:inset(${t0.toFixed(1)}% 0 ${Math.max(0, 100 - t0 - h).toFixed(1)}% 0);transform:translateX(` +
      ((Math.random() < 0.5 ? -1 : 1) * sxRnd(6, 12 + 18 * q)).toFixed(1) +
      'px)';
    sxL.appendChild(k);
    made.push(k);
  }
  setTimeout(() => made.forEach(k => k.remove()), sxRnd(140, 360 + 200 * q));
}
function sxShift() {
  const c = sxPick(sxCards(700));
  if (!c) return;
  const q = sxQ();
  c.style.transition = 'transform .07s steps(2)';
  c.style.transform =
    'translate(' +
    ((Math.random() < 0.5 ? -1 : 1) * sxRnd(5, 8 + 10 * q)).toFixed(1) +
    `px,${sxRnd(-3, 3).toFixed(1)}px) rotate(${sxRnd(-0.7, 0.7).toFixed(2)}deg)`;
  setTimeout(
    () => {
      c.style.transition = 'transform .6s ease';
      c.style.transform = '';
      setTimeout(() => {
        c.style.transition = '';
      }, 650);
    },
    sxRnd(500, 1300)
  );
}

/* Johan: graffi */
function sxClaws() {
  const t = sxTier(),
    q = sxQ(),
    W = innerWidth,
    H = innerHeight,
    ms = Math.round(sxRnd(1300, 2000) + 800 * t);
  const L = Math.min(W, H) * sxRnd(0.2, 0.24 + 0.18 * Math.min(1, q)),
    a = sxRnd(0.35, 1.05),
    ux = Math.cos(a),
    uy = Math.sin(a),
    px = -uy,
    py = ux,
    x = sxRnd(0.1, 0.5) * W,
    y = sxRnd(0.2, 0.6) * H,
    sp = sxRnd(9, 13),
    n = t >= 3 ? 4 : 3;
  let p = '';
  for (let i = 0; i < n; i++) {
    const sx = x + px * sp * i + sxRnd(-2, 2),
      sy = y + py * sp * i + sxRnd(-3, 3),
      l = L * sxRnd(0.78, 1.05),
      ex = sx + ux * l,
      ey = sy + uy * l,
      cx = (sx + ex) / 2 + px * sxRnd(-7, 7),
      cy = (sy + ey) / 2 + py * sxRnd(-7, 7),
      d = `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      dl = `animation-delay:${i * 40}ms`;
    p += `<path d="${d}" pathLength="1" stroke="rgba(14,3,3,.88)" stroke-width="${sxRnd(3.6, 5).toFixed(1)}" style="${dl}"/><path d="${d}" pathLength="1" stroke="rgba(150,22,22,.8)" stroke-width="1.3" style="${dl}"/>`;
  }
  const g = sxAdd('sxcl', `animation-duration:${ms}ms`, ms);
  g.innerHTML = `<svg width="${W}" height="${H}" fill="none" stroke-linecap="round">${p}</svg>`;
  if (t >= 3) API.buzz([22, 14, 30, 14, 40, 30, 90]);
}

/* Shamat: occhi tra le righe */
function sxEye(x, y, w, ms) {
  const dx = sxTX - x,
    dy = sxTY - y,
    dl = Math.hypot(dx, dy) || 1,
    ix = ((dx / dl) * 11).toFixed(1),
    iy = ((dy / dl) * 5).toFixed(1),
    h = w * 0.52,
    id = `sxe${(Math.random() * 1e6) | 0}`;
  const d = sxAdd(
    'sxeye',
    `left:${(x - w / 2).toFixed(0)}px;top:${(y - h / 2).toFixed(0)}px;width:${w.toFixed(0)}px;height:${h.toFixed(0)}px;animation-duration:${Math.round(ms)}ms`,
    ms
  );
  d.innerHTML = `<svg viewBox="-50 -26 100 52" width="100%" height="100%"><defs><clipPath id="${id}"><path d="M-47 0Q0-44 47 0Q0 44-47 0Z"/></clipPath><radialGradient id="${id}i"><stop offset="0" stop-color="#e2b13c"/><stop offset=".7" stop-color="#8a5a12"/><stop offset="1" stop-color="#2a1604"/></radialGradient></defs><path d="M-47 0Q0-44 47 0Q0 44-47 0Z" fill="#d9d0b2"/><g clip-path="url(#${id})"><path d="M-44 4Q-30 1-22 6M38-6Q28-3 24 2M-40-8Q-30-6-26-10" stroke="rgba(150,30,30,.6)" stroke-width="1" fill="none"/><circle cx="${ix}" cy="${iy}" r="17" fill="url(#${id}i)"/><ellipse cx="${ix}" cy="${iy}" rx="3.2" ry="13" fill="#050403"/><path d="M-47 0Q0-44 47 0" stroke="rgba(0,0,0,.55)" stroke-width="7" fill="none"/></g><path d="M-47 0Q0-44 47 0Q0 44-47 0Z" fill="none" stroke="rgba(10,6,4,.85)" stroke-width="2.2"/></svg>`;
}
function sxEyes() {
  const t = sxTier(),
    n = t >= 4 ? (2 + Math.random() * 3) | 0 : t >= 3 ? 2 : 1;
  for (let i = 0; i < n; i++)
    setTimeout(
      () => {
        const c = sxPick(sxCards());
        if (!c) return;
        const r = c.getBoundingClientRect(),
          w = sxRnd(26, 34) + 9 * t,
          x = sxRnd(r.left + w / 2 + 6, r.right - w / 2 - 6),
          y = sxRnd(Math.max(r.top, 80) + w * 0.3, Math.min(r.bottom, innerHeight - 80) - w * 0.3);
        sxEye(x, y, w, sxRnd(1400, 2200) + 500 * t);
      },
      i * sxRnd(250, 700)
    );
}

/* Costantin: la luce che muore */
function sxDark() {
  const t = sxTier();
  if (t < 3 || Math.random() < 0.35) {
    const c = sxPick(sxCards());
    if (c) sxCls(c, 'sxoff', sxRnd(600, 1100) + 350 * t);
    return;
  }
  const ms = Math.round(sxRnd(1400, 2400) + 700 * t),
    d = sxAdd('sxdk', '', ms),
    x = sxTX,
    y = sxTY,
    R = Math.hypot(innerWidth, innerHeight),
    o = (0.62 + 0.08 * t).toFixed(2),
    t0 = performance.now();
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / ms),
      e = Math.sin(Math.PI * k),
      f = Math.random() < 0.18 ? sxRnd(0.35, 0.7) : sxRnd(0.9, 1.05),
      r = Math.max(18, R * (1 - e * 0.86) * f);
    d.style.background = `radial-gradient(circle at ${x}px ${y}px,rgba(0,0,0,0) ${(r * 0.35).toFixed(0)}px,rgba(3,2,1,${o}) ${r.toFixed(0)}px)`;
  };
  step();
  if (still) return;
  const it = setInterval(() => {
    if (!d.isConnected) {
      clearInterval(it);
      return;
    }
    step();
  }, 70);
}

/* Nerian: la vista si stringe */
function sxTunnel() {
  const t = sxTier(),
    ms = Math.round(sxRnd(2200, 3000) + 900 * (t - 1)),
    d = sxAdd('sxtn', '', ms),
    m = $('#main'),
    t0 = performance.now();
  m.style.setProperty('--bpm', `${(60 / (84 + 14 * t)).toFixed(2)}s`);
  if (!still) m.classList.add('sxhb');
  setTimeout(() => m.classList.remove('sxhb'), ms);
  const step = () => {
    const k = Math.min(1, (performance.now() - t0) / ms),
      e = Math.sin(Math.PI * k),
      r = 125 - e * (50 + 13 * t);
    d.style.background = `radial-gradient(ellipse 62% 54% at 50% 46%,rgba(0,0,0,0) ${(r - 32).toFixed(0)}%,rgba(0,0,0,${(0.6 + 0.09 * t).toFixed(2)}) ${r.toFixed(0)}%)`;
  };
  if (still) {
    const r = 125 - (50 + 13 * t);
    d.style.background = `radial-gradient(ellipse 62% 54% at 50% 46%,rgba(0,0,0,0) ${r - 32}%,rgba(0,0,0,.8) ${r}%)`;
  } else {
    step();
    const it = setInterval(() => {
      if (!d.isConnected) {
        clearInterval(it);
        return;
      }
      step();
    }, 50);
  }
  if (t >= 2) API.buzz([45, 110, 45, 520, 45, 110, 45, 460, 45, 110, 45]);
}
const SXK = {claws: sxClaws, eyes: sxEyes, dark: sxDark, tunnel: sxTunnel};

/* quando è andato: la voce */
function sxWhisper() {
  if (sxL.querySelector('.sxw')) return;
  const pool = SXC.whispers.concat(SXC.whispers, SXG, SXP.length ? SXN.map(s => s.replace('{n}', sxPick(SXP))) : []);
  let w,
    g = 0;
  do {
    w = sxPick(pool);
  } while (w === sxLast && g++ < 6);
  if (!w) return;
  sxLast = w;
  const ms = 6400,
    d = sxAdd('sxw', `top:${Math.round(sxRnd(0.24, 0.58) * innerHeight)}px`, ms);
  let i = 0;
  d.innerHTML = w
    .split(' ')
    .map(
      wd =>
        '<span class="ww">' +
        Array.from(wd)
          .map(
            c =>
              '<span style="animation-delay:' +
              Math.round(i++ * 36 + sxRnd(0, 260)) +
              `ms,${Math.round(sxRnd(4300, 5500))}ms">${esc(c)}</span>`
          )
          .join('') +
        '</span>'
    )
    .join(' ');
  API.buzz([12, 60, 12]);
}

/* il tiro che esce sbagliato e poi torna giusto */
function sxSay(el) {
  const t = sxTier();
  if (t < 3) return;
  if (Math.random() < (t >= 4 ? 0.5 : 0.32)) {
    const b = el.querySelector('.tr b[data-n]');
    if (b) {
      const f = b.dataset.n,
        n = parseInt(String(f).replace('−', '-'), 10);
      if (!isNaN(n))
        setTimeout(
          () => {
            if (b.isConnected && b.textContent === f) {
              b.textContent = String(Math.max(1, n + (Math.random() < 0.5 ? -1 : 1) * (2 + ((Math.random() * 6) | 0))));
              b.classList.add('sxbad');
              setTimeout(() => {
                b.textContent = f;
                b.classList.remove('sxbad');
              }, 260);
            }
          },
          Math.round(sxRnd(450, 900))
        );
    }
  }
  if (t >= 4 && Math.random() < 0.3) setTimeout(sxWhisper, 1500);
}

function sxFire(kind) {
  const t = Math.max(1, sxTier());
  if (!kind) {
    const W = {
      1: {swap: 5, num: 3, blink: 2},
      2: {swap: 3, num: 2, blink: 1, ghost: 2, dbl: 2, sp: 2.2},
      3: {swap: 2, num: 1, warp: 1, ghost: 1.5, dbl: 1.5, tear: 2, shift: 1.2, sp: 2.6},
      4: {swap: 2, num: 1, warp: 1.2, ghost: 1.5, dbl: 1.5, tear: 2.4, shift: 1.4, sp: 3}
    }[t];
    if (still) {
      delete W.dbl;
      delete W.tear;
      delete W.shift;
      delete W.warp;
    }
    if (!SXK[SXC.kind]) delete W.sp;
    let tot = 0;
    for (const k in W) tot += W[k];
    let r = Math.random() * tot;
    for (const k in W) {
      r -= W[k];
      if (r <= 0) {
        kind = k;
        break;
      }
    }
  }
  const n = t >= 4 ? 3 : t >= 3 ? 2 : 1;
  if (kind === 'swap') {
    for (let i = 0; i < n; i++)
      setTimeout(
        () => sxSwap(false, t >= 3 ? 2 : 1, t >= 3 ? sxRnd(180, 420) : t === 2 ? sxRnd(110, 220) : sxRnd(60, 120)),
        Math.round(i * sxRnd(60, 260))
      );
  } else if (kind === 'num') sxSwap(true, 1, t >= 3 ? sxRnd(140, 280) : sxRnd(60, 110));
  else if (kind === 'blink') sxThumb('sxbl', t >= 2 ? 180 : 120);
  else if (kind === 'warp') sxThumb('sxwp', 720);
  else if (kind === 'ghost') sxGhost();
  else if (kind === 'dbl') sxDbl();
  else if (kind === 'tear') {
    sxTear();
    if (t >= 4 && Math.random() < 0.5) setTimeout(sxTear, 180);
  } else if (kind === 'shift') sxShift();
  else if (kind === 'sp') {
    if (SXK[SXC.kind]) SXK[SXC.kind]();
  } else if (kind === 'whisper') sxWhisper();
}
function sxNext() {
  clearTimeout(sxT);
  const t = sxTier();
  if (!t) return;
  const R = {1: [30, 80], 2: [12, 32], 3: [5, 13], 4: [2.5, 6.5]}[t];
  let d = sxRnd(R[0], R[1]) * 1000;
  if ((S.stress || 0) === 1) d *= 1.5;
  if (t === 4) d /= Math.max(1, sxQ());
  sxT = setTimeout(() => {
    if (!document.hidden && !$('#view').classList.contains('on'))
      try {
        sxFire();
      } catch (e) {}
    sxNext();
  }, d);
}
function sxWNext() {
  clearTimeout(sxWT);
  if (sxTier() < 4) return;
  sxWT = setTimeout(
    () => {
      if (!document.hidden)
        try {
          sxWhisper();
        } catch (e) {}
      sxWNext();
    },
    (sxRnd(15, 32) * 1000) / Math.max(1, sxQ())
  );
}
function sxSync() {
  const s = S.stress || 0;
  if (s === sxPrev) return;
  const up = sxPrev !== null && s > sxPrev;
  sxPrev = s;
  const t = sxTier();
  document.body.dataset.sx = t;
  document.body.style.setProperty('--sq', sxQ().toFixed(2));
  sxNext();
  sxWNext();
  if (up && t)
    setTimeout(() => {
      try {
        sxFire(t >= 4 ? 'whisper' : t >= 2 && SXK[SXC.kind] ? 'sp' : 'swap');
      } catch (e) {}
    }, 1100);
}
sxSync();
