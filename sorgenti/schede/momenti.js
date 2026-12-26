/* Momenti: le animazioni che accompagnano i gesti importanti della serata.
   Il dado che rotola e si ferma, il cerchio dell'incantesimo, la cerimonia del livello,
   la notte del riposo, la caduta a zero e il ritorno. Non bloccano mai i tocchi: si può continuare a giocare. */
window.__ecoFX = (function () {
  'use strict';
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let A = null;
  const mk = (cls, html) => {
    const e = document.createElement('div');
    e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  };
  const rnd = n => 1 + Math.floor(Math.random() * n);
  // le animazioni si possono ridurre dalla scheda (Storia → Il tavolo): tutte, solo i 20 e gli 1, spente
  const mode = () => {
    try {
      return localStorage.getItem('eco-fx') || 'all';
    } catch (e) {
      return 'all';
    }
  };
  const later = (f, ms) => setTimeout(f, ms);

  /* ---------- il d20 ---------- */
  // visto di faccia l'icosaedro è un esagono: la faccia centrale, le tre accanto e le sei del bordo
  const F = [
    ['c', '50,29 74,70 26,70'],
    ['a', '74,70 26,70 50,99'],
    ['a', '50,29 74,70 92,27'],
    ['a', '26,70 50,29 8,27'],
    ['t', '50,3 50,29 92,27'],
    ['t', '50,3 8,27 50,29'],
    ['s', '92,27 92,75 74,70'],
    ['b', '92,75 50,99 74,70'],
    ['b', '50,99 8,75 26,70'],
    ['s', '8,75 8,27 26,70']
  ];
  const D20 = F.map(f => `<polygon class="${f[0]}" points="${f[1]}"/>`).join('');
  function dieHTML() {
    return `<div class="dw"><i class="dsh"></i><div class="dt"><svg viewBox="0 0 100 102" aria-hidden="true">${D20}<path class="crk" pathLength="1" d="M50 31 L46 44 L53 51 L45 63 L49 70 M53 51 L62 56 L68 66"/><text x="50" y="57">20</text></svg></div></div>`;
  }
  let dT = [];
  function dice(d) {
    if (still || !d.dice || !d.dice.length || mode() === 'off') return;
    if (mode() === 'crit') {
      const ks = d.dice.map(r => (r.length > 1 ? r[2] : r[0]));
      if (!ks.some(v => v === 20 || v === 1)) return;
    }
    dT.forEach(clearTimeout);
    dT = [];
    const old = document.getElementById('dice');
    if (old) old.remove();
    const box = mk('mo-dice');
    box.id = 'dice';
    box.setAttribute('aria-hidden', 'true');
    let rolls = d.dice.slice(0, 3),
      h3 = 0;
    // coi dadi 3D il tiro si è già visto: resta il momento del venti e dell'uno, e lo fa il dado appena caduto
    if (d.d3) {
      const ks = rolls.map(r => (r.length > 1 ? r[2] : r[0])),
        v = ks.includes(20) ? 20 : ks.length === 1 && ks[0] === 1 ? 1 : 0;
      if (!v) {
        if (A) A.buzz(14);
        box.remove();
        return;
      }
      rolls = [[v]];
      h3 = v;
      box.classList.add('real');
    }
    const pair = rolls.length === 1 && rolls[0].length > 1,
      list = [];
    rolls.forEach((r, ri) => {
      (pair ? r.slice(0, 2) : [r[0]]).forEach((v, vi) => {
        const w = mk('dslot', dieHTML());
        w.style.setProperty('--dl', `${ri * 90 + vi * 60}ms`);
        box.appendChild(w);
        list.push({w: w, v: v, keep: !pair});
      });
    });
    // con vantaggio o svantaggio si tiene uno dei due: l'altro si spegne
    if (pair) {
      const k = rolls[0][2];
      let done = false;
      list.forEach(o => {
        o.keep = !done && o.v === k;
        if (o.keep) done = true;
      });
    }
    box.classList.add(list.length > 1 ? `n${list.length}` : 'n1');
    if (d.real) box.classList.add('real');
    document.body.appendChild(box);
    if (h3 && window.__ecoDadi && window.__ecoDadi.hero(list[0].w, h3, 1900)) box.classList.add('d3');
    const T0 = box.classList.contains('d3') ? 520 : d.real || h3 ? 240 : 560;
    const txt = list.map(o => o.w.querySelector('text'));
    // durante il volo la faccia mostra numeri a caso, poi si ferma sul risultato vero
    const t0 = performance.now();
    const flick = () => {
      const t = performance.now() - t0;
      txt.forEach((x, i) => {
        if (!d.real && !h3 && t < 520 + i * 60) {
          x.textContent = rnd(20);
        } else x.textContent = list[i].v;
      });
      if (!d.real && !h3 && t < 720) requestAnimationFrame(() => setTimeout(flick, 48));
    };
    flick();
    requestAnimationFrame(() => box.classList.add('go'));
    const k = d.k;
    dT.push(
      later(
        () => {
          if (pair) list.forEach(o => o.w.classList.add(o.keep ? 'keep' : 'drop'));
          const shown = list.filter(o => o.keep),
            crit = shown.some(o => o.v === 20),
            fum = !crit && shown.length === 1 && shown[0].v === 1;
          shown.forEach(o => {
            if (o.v === 20) burst(o.w);
          });
          if (fum) crack(shown[0].w);
          if (crit || fum) {
            box.classList.add(crit ? 'crit' : 'fum');
            const cap = mk(
              'dcap',
              crit
                ? k === 'atk'
                  ? 'Colpo critico'
                  : k === 'death'
                    ? 'Ti rialzi'
                    : 'Venti naturale'
                : k === 'atk'
                  ? 'Uno naturale'
                  : k === 'death'
                    ? 'Due fallimenti'
                    : 'Uno naturale'
            );
            box.appendChild(cap);
            if (A) A.buzz(crit ? [20, 30, 20, 30, 160] : [90, 60, 40]);
            if (crit && A) A.flash('radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--accent) 45%,transparent),transparent 70%)');
            if (fum && A) A.flash('radial-gradient(circle at 50% 30%,transparent 30%,rgba(120,10,10,.45) 100%)');
          } else if (A) A.buzz(14);
          dT.push(later(() => box.classList.add('out'), crit || fum ? 1900 : 1150));
          dT.push(later(() => box.remove(), crit || fum ? 2300 : 1500));
        },
        T0 + (list.length - 1) * 60
      )
    );
  }
  function burst(w) {
    let h = '<i class="ring"></i><i class="ring r2"></i><svg class="rays" viewBox="-100 -100 200 200">';
    for (let i = 0; i < 14; i++) {
      const a = (i * 360) / 14;
      h += `<polygon points="-3,-26 3,-26 0,-98" transform="rotate(${a})"/>`;
    }
    h += '</svg>';
    for (let i = 0; i < 18; i++)
      h += `<i class="spk" style="--a:${i * 20 + Math.random() * 12}deg;--d:${70 + Math.random() * 60}px;--s:${0.6 + Math.random() * 0.9};--t:${500 + Math.random() * 450}ms"></i>`;
    const f = mk('dfx', h);
    w.appendChild(f);
    w.classList.add('nat20');
  }
  function crack(w) {
    w.classList.add('nat1');
    let h = '';
    for (let i = 0; i < 7; i++)
      h += `<i class="shd" style="--x:${Math.random() * 90 - 45}px;--r:${Math.random() * 300 - 150}deg;--t:${600 + Math.random() * 400}ms"></i>`;
    w.appendChild(mk('dfx', h));
  }

  /* ---------- l'incantesimo ---------- */
  function cast(d) {
    if (still || mode() !== 'all') return;
    const old = document.getElementById('mocast');
    if (old) old.remove();
    const lv = d.lv | 0,
      heal = !!d.heal;
    let star = '';
    const pt = (r, a) => [(100 + r * Math.sin(a)).toFixed(1), (100 - r * Math.cos(a)).toFixed(1)];
    [0, Math.PI / 3].forEach(o => {
      star +=
        '<polygon class="st" pathLength="1" points="' + [0, 1, 2].map(i => pt(58, o + (i * 2 * Math.PI) / 3).join(',')).join(' ') + '"/>';
    });
    let dots = '';
    for (let i = 0; i < 6; i++) {
      const p = pt(58, (i * Math.PI) / 3);
      dots += `<circle cx="${p[0]}" cy="${p[1]}" r="3.2"/>`;
    }
    let runes = '';
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12,
        p = pt(78, a),
        q = pt(i % 3 ? 71 : 66, a);
      runes += `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}"/>`;
    }
    const outer = lv >= 1 ? '<circle class="o1" pathLength="1" cx="100" cy="100" r="90"/>' : '';
    const outer2 = lv >= 3 ? '<circle class="o2" cx="100" cy="100" r="97"/>' : '';
    const svg = `<svg viewBox="0 0 200 200" aria-hidden="true">${outer2}${outer}<g class="rn">${runes}</g><circle class="i1" pathLength="1" cx="100" cy="100" r="80"/><circle class="i2" pathLength="1" cx="100" cy="100" r="58"/>${star}<g class="dp">${dots}</g><circle class="core" cx="100" cy="100" r="14"/></svg>`;
    let mo = '';
    if (heal)
      for (let i = 0; i < 12; i++)
        mo += `<i class="mt" style="--x:${Math.random() * 180 - 90}px;--t:${900 + Math.random() * 700}ms;--dl:${Math.random() * 400}ms"></i>`;
    const e = mk(
      'mo-cast' + (heal ? ' heal' : '') + (lv ? '' : ' cantrip'),
      `<div class="cw">${svg}${mo}</div><p>${String(d.name || '').replace(/[<&]/g, '')}` +
        (lv ? `<small>${lv}° livello</small>` : '') +
        '</p>'
    );
    e.id = 'mocast';
    e.setAttribute('aria-hidden', 'true');
    document.body.appendChild(e);
    requestAnimationFrame(() => e.classList.add('go'));
    later(() => e.remove(), 1900);
  }

  /* ---------- il livello ---------- */
  function level(L) {
    if (still || mode() === 'off') return;
    const old = document.getElementById('molv');
    if (old) old.remove();
    let mo = '';
    for (let i = 0; i < 26; i++)
      mo += `<i style="--x:${Math.random() * 100}%;--t:${1400 + Math.random() * 1200}ms;--dl:${Math.random() * 900}ms;--s:${0.5 + Math.random()}"></i>`;
    const e = mk(
      'mo-lv',
      `<div class="beam"></div><i class="ring"></i><i class="ring r2"></i><div class="motes">${mo}</div><div class="txt"><small>Livello</small><b>${L}</b><em>Il master te lo concede</em></div>`
    );
    e.id = 'molv';
    e.setAttribute('role', 'presentation');
    document.body.appendChild(e);
    const close = () => {
      if (e.classList.contains('out')) return;
      e.classList.add('out');
      later(() => e.remove(), 450);
    };
    e.addEventListener('click', close);
    requestAnimationFrame(() => e.classList.add('go'));
    later(close, 2500);
  }

  /* ---------- il riposo ---------- */
  function rest(long) {
    if (still || mode() !== 'all' || Date.now() - (window.__ecoFalo || 0) < 8000) return;
    const old = document.getElementById('mores');
    if (old) old.remove();
    let h = '';
    if (long) {
      let st = '';
      for (let i = 0; i < 46; i++)
        st += `<i style="left:${Math.random() * 100}%;top:${Math.random() * 62}%;--t:${900 + Math.random() * 1400}ms;--dl:${Math.random() * 800}ms;--s:${0.5 + Math.random() * 1.1}"></i>`;
      h = `<div class="night"></div><div class="stars">${st}</div><div class="moon"></div><div class="dawn"></div><div class="txt"><b>Riposo lungo</b><small>la notte passa</small></div>`;
    } else {
      let em = '';
      for (let i = 0; i < 22; i++)
        em += `<i style="--x:${Math.random() * 240 - 120}px;--t:${1100 + Math.random() * 900}ms;--dl:${Math.random() * 700}ms;--s:${0.5 + Math.random()}"></i>`;
      h = `<div class="glow"></div><div class="embers">${em}</div><div class="txt"><b>Riposo breve</b><small>un’ora attorno al fuoco</small></div>`;
    }
    const e = mk('mo-rest ' + (long ? 'long' : 'short'), h);
    e.id = 'mores';
    document.body.appendChild(e);
    const close = () => {
      if (e.classList.contains('out')) return;
      e.classList.add('out');
      later(() => e.remove(), 500);
    };
    e.addEventListener('click', close);
    requestAnimationFrame(() => e.classList.add('go'));
    later(close, long ? 3100 : 2000);
  }

  /* ---------- l'inizio dello scontro e i round ---------- */
  function round(n) {
    if (still || mode() !== 'all') return;
    const old = document.getElementById('moround');
    if (old) old.remove();
    const e = mk(
      'mo-round' + (n === 1 ? ' first' : ''),
      '<div class="band"><i class="sl"></i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4l2.6.6 7.5 7.5-2 2-7.5-7.5zM20 4l-2.6.6-7.5 7.5 2 2 7.5-7.5z"/><path d="M10.6 16.6l5.9-5.9M13.4 16.6l-5.9-5.9M15.2 15.2l3.3 3.3M8.8 15.2l-3.3 3.3"/></svg><b>' +
        (n === 1 ? 'Inizia lo scontro' : `Round ${n}`) +
        '</b></div>'
    );
    e.id = 'moround';
    e.setAttribute('aria-hidden', 'true');
    document.body.appendChild(e);
    requestAnimationFrame(() => e.classList.add('go'));
    if (n === 1 && A) A.buzz([25, 40, 25]);
    later(() => e.remove(), n === 1 ? 2200 : 1500);
  }

  /* ---------- a terra e il ritorno ---------- */
  let ko = null;
  function vitals() {
    if (!A) return;
    const S = A.S(),
      b = document.body,
      down = S.hp <= 0;
    if (!document.getElementById('kov')) {
      const v = mk('');
      v.id = 'kov';
      v.setAttribute('aria-hidden', 'true');
      b.appendChild(v);
    }
    b.classList.toggle('ko', down);
    b.classList.toggle('stab', down && !!S.stable);
    b.classList.toggle('dead', down && S.ds && S.ds[1] >= 3);
    if (ko === true && !down && !still) {
      b.classList.remove('revive');
      void b.offsetWidth;
      b.classList.add('revive');
      A.flash(
        'radial-gradient(circle at 50% 40%,rgba(255,250,235,.85),color-mix(in srgb,var(--good) 40%,transparent) 45%,transparent 75%)'
      );
      A.buzz([40, 60, 140]);
      later(() => b.classList.remove('revive'), 1500);
    }
    ko = down;
  }

  /* ---------- piccoli segni ---------- */
  function pip(d) {
    if (still) return;
    requestAnimationFrame(() => {
      const e = document.querySelector(`.pp[data-g="${d.g}"][data-id="${d.id || ''}"][data-i="${d.i}"]`);
      if (!e) return;
      e.classList.remove('pop', 'unpop');
      void e.offsetWidth;
      e.classList.add(d.spent ? 'unpop' : 'pop');
    });
  }

  return {
    init(api) {
      A = api;
      vitals();
    },
    on(e, d, api) {
      A = api || A;
      try {
        if (e === 'roll') dice(d);
        else if (e === 'cast') cast(d);
        else if (e === 'lvopen' && d.mode === 'up') level(d.L);
        else if (e === 'rest') rest(!!d.long);
        else if (e === 'pip') pip(d);
        else if (e === 'round' && d.n) round(d.n);
        if (e === 'hp' || e === 'down' || e === 'rest' || e === 'pip' || e === 'state') vitals();
      } catch (x) {}
    }
  };
})();
