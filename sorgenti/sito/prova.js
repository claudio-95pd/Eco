// la prova di uno scontro: si gioca qualche centinaio di volte con le schede vere del gruppo e i mostri scelti, e si conta come va a finire.
// È una stima: ognuno fa la cosa più semplice che sa fare, senza terreno, idee e colpi di fortuna raccontati bene.
// chi: i personaggi [{id,n,hp,hpM,ca,pv}] (pv è il profilo pubblicato dalla scheda) · cont: i mostri [{n,side:0|1,hp,ca,b}] (side 0 = alleati del gruppo)
import {avg, dpr, turno, misura, svB, mod} from './bestie.js';
import {mosse, quante, resist} from './mostro.js';
const R = Math.random,
  d = n => 1 + Math.floor(R() * n),
  RX = /^(\d+)d(\d+)([+-]\d+)?$/,
  memo = {};
const P = e =>
  memo[e] || (memo[e] = (m => (m ? [+m[1], +m[2], +(m[3] || 0)] : [0, 1, parseInt(e, 10) || 0]))(RX.exec(String(e).replace(/\s/g, ''))));
const tira = (e, c, gwf) => {
  const [n, f, k] = P(e);
  let t = k;
  for (let i = c ? n * 2 : n; i--;) {
    let x = d(f);
    if (gwf && x < 3) x = d(f);
    t += x;
  }
  return t > 0 ? t : 0;
};
const colp = (h, ca, ad) => {
  let x = d(20);
  if (ad) x = Math.max(x, d(20));
  return x === 20 ? 2 : x !== 1 && x + h >= ca ? 1 : 0;
};
// chi non ha ancora aperto la scheda con questa versione: un personaggio medio del suo livello
export function medio(L, front) {
  const pb = L >= 5 ? 3 : 2,
    m = L >= 4 ? 4 : 3;
  return {
    sv: {for: 1, des: 2, cos: 3, int: 0, sag: 2, car: 1},
    in: 2,
    f: front ? 1 : 0,
    a: {h: pb + m, d: `1d10+${m + 1}`, n: L >= 5 ? 2 : 1}
  };
}
// le quattro schede ai livelli che l'app conosce, riposate: servono quando il telefono non ha ancora mandato i suoi numeri. [PF, CA, profilo]
// (prove/prova_scontro.py controlla che siano gli stessi delle schede)
export const SCHEDE = {
  johan: {
    3: [
      28,
      18,
      {
        sv: {for: 3, des: -1, cos: 2, int: -1, sag: 2, car: 5},
        in: -1,
        f: 1,
        a: {h: 5, d: '1d6+5', n: 1},
        b: {h: 5, d: '1d4+5'},
        sm: ['2d8', '2d8', '2d8'],
        adv: 1
      }
    ],
    4: [
      36,
      18,
      {
        sv: {for: 4, des: -1, cos: 2, int: -1, sag: 2, car: 5},
        in: -1,
        f: 1,
        a: {h: 6, d: '1d6+6', n: 1},
        b: {h: 6, d: '1d4+6'},
        sm: ['2d8', '2d8', '2d8'],
        adv: 1
      }
    ],
    5: [
      44,
      18,
      {
        sv: {for: 4, des: -1, cos: 2, int: -1, sag: 3, car: 6},
        in: -1,
        f: 1,
        a: {h: 7, d: '1d6+6', n: 2},
        b: {h: 7, d: '1d4+6'},
        sm: ['3d8', '3d8', '2d8', '2d8', '2d8', '2d8'],
        adv: 1
      }
    ]
  },
  shamat: {
    3: [
      24,
      17,
      {
        sv: {for: -1, des: 2, cos: 2, int: 0, sag: 5, car: 2},
        in: 2,
        f: 0,
        a: {ab: 'sag', dc: 13, d: '1d12', d0: '1d8', n: 1},
        b: {h: 5, d: '1d8+3', cast: 1},
        cu: ['1d4+6', 4],
        big: null
      }
    ],
    4: [
      31,
      17,
      {
        sv: {for: -1, des: 2, cos: 2, int: 0, sag: 6, car: 2},
        in: 2,
        f: 0,
        a: {ab: 'sag', dc: 14, d: '1d12', d0: '1d8', n: 1},
        b: {h: 6, d: '1d8+4', cast: 1},
        cu: ['1d4+8', 4],
        big: null
      }
    ],
    5: [
      38,
      17,
      {
        sv: {for: -1, des: 2, cos: 2, int: 0, sag: 7, car: 3},
        in: 2,
        f: 0,
        a: {ab: 'sag', dc: 15, d: '2d12', d0: '2d8', n: 1},
        b: {h: 7, d: '1d8+4', cast: 1},
        cu: ['1d4+8', 4],
        big: {ab: 'sag', dc: 15, d: '3d8', half: 1, t: 2, n: 1, r: 1}
      }
    ]
  },
  coco: {
    3: [
      27,
      13,
      {
        sv: {for: -1, des: 2, cos: 3, int: -1, sag: 2, car: 5},
        in: 2,
        f: 0,
        a: {h: 5, d: '1d10+3', n: 1},
        x: '1d6',
        o: 2,
        big: {ab: 'sag', dc: 13, d: '4d6', half: 1, t: 1, n: 2}
      }
    ],
    4: [
      35,
      13,
      {
        sv: {for: -1, des: 2, cos: 3, int: -1, sag: 2, car: 6},
        in: 2,
        f: 0,
        a: {h: 6, d: '1d10+4', n: 1},
        x: '1d6',
        o: 2,
        big: {ab: 'sag', dc: 14, d: '4d6', half: 1, t: 1, n: 2}
      }
    ],
    5: [
      43,
      13,
      {
        sv: {for: -1, des: 2, cos: 3, int: -1, sag: 3, car: 7},
        in: 2,
        f: 0,
        a: {h: 7, d: '1d10+4', n: 2},
        x: '1d6',
        o: 3,
        big: {ab: 'sag', dc: 15, d: '5d6', half: 1, t: 1, n: 2}
      }
    ]
  },
  nerian: {
    3: [
      31,
      16,
      {
        sv: {for: 5, des: 2, cos: 5, int: 0, sag: -1, car: -1},
        in: 2,
        f: 1,
        a: {h: 5, d: '2d6+3', n: 1, gwf: 1, gwm: 1},
        kb: 1,
        adv: 2,
        ap: 1,
        sc: ['1d10+3', 1]
      }
    ],
    4: [
      40,
      16,
      {
        sv: {for: 6, des: 2, cos: 5, int: 0, sag: -1, car: -1},
        in: 2,
        f: 1,
        a: {h: 6, d: '2d6+4', n: 1, gwf: 1, gwm: 1},
        kb: 1,
        adv: 2,
        ap: 1,
        sc: ['1d10+4', 1]
      }
    ],
    5: [
      49,
      16,
      {
        sv: {for: 7, des: 2, cos: 6, int: 0, sag: -1, car: -1},
        in: 2,
        f: 1,
        a: {h: 7, d: '2d6+4', n: 2, gwf: 1, gwm: 1},
        kb: 1,
        adv: 3,
        ap: 1,
        sc: ['1d10+5', 1]
      }
    ]
  }
};
// gli incantesimi ad area che decidono uno scontro: caratteristica, dadi, bersagli
const MAG = {
  disintegrazione: ['des', '10d6+40', 1],
  'cono di freddo': ['cos', '8d8', 3],
  'palla di fuoco': ['des', '8d6', 3],
  fulmine: ['des', '8d6', 2],
  'colpo infuocato': ['des', '8d6', 3],
  'nube mortale': ['cos', '5d8', 3],
  inaridire: ['cos', '8d8', 1],
  'tempesta di ghiaccio': ['des', '6d6', 3],
  'piaga degli insetti': ['cos', '4d10', 3],
  'tempesta di fuoco': ['des', '7d10', 3],
  'guardiani spirituali': ['sag', '3d8', 2],
  frantumare: ['cos', '3d8', 2],
  'onda tonante': ['cos', '2d8', 2]
};
// un mostro diventa una sequenza di colpi; chi ha solo i punti ferita prende quelli tipici di uno così robusto
function fiera(c) {
  const b = c.b,
    o = {n: c.n, s: c.side, hp: c.hp, ca: c.ca, ini: 0, f: 1, atk: [], big: null, sv: {}};
  const med = misura(b && b.gs != null ? b.gs : gsDaPf(c.hp));
  o.ca = c.ca || med[2];
  o.hp = o.hp || med[1];
  ['for', 'des', 'cos', 'int', 'sag', 'car'].forEach(a => {
    o.sv[a] = b ? svB(b, a) : 1;
  });
  o.ini = b ? mod(b, 'des') : 1;
  if (b) {
    turno(b).forEach(([i, n]) => {
      const a = b.az[i];
      for (let k = 0; k < n; k++)
        o.atk.push({h: a.b || 0, d: (a.d || []).map(x => x[0]), dd: (a.dd || []).map(x => x[0]), dc: a.dc, r: a.k === 2});
    });
    const B = b.az.filter(a => a.k === 's' && a.dc && a.d && a.d.length).sort((x, y) => avg(y.d[0][0]) - avg(x.d[0][0]))[0];
    if (B)
      o.big = {
        dc: B.dc,
        d: B.d.map(x => x[0]),
        re: /ricarica (\d)/.test(B.u || '') ? +RegExp.$1 : 0,
        n: /(\d)\/giorno/.test(B.u || '') ? +RegExp.$1 : B.u ? 1 : 99,
        t: /ogni creatura|tutt|cono|linea|raggio/i.test(B.t || '') ? 2 : 1
      };
  }
  // un capo agisce anche nei turni degli altri, la sua tana una volta a round, e qualche tiro salvezza lo supera perché vuole
  if (b && b.le) {
    o.lq = o.lg = quante(b);
    o.leg = mosse(b, 'le')
      .map(m => {
        const a = m.az >= 0 && b.az[m.az];
        return a && a.k !== 's'
          ? {c: m.c, h: a.b || 0, d: (a.d || []).map(x => x[0]), dd: (a.dd || []).map(x => x[0]), dc: a.dc}
          : m.dc && m.d.length
            ? {c: m.c, s: m.dc, d: m.d.map(x => x[0]), t: /ogni|tutt/i.test(m.t) ? 2 : 1}
            : null;
      })
      .filter(Boolean);
  }
  if (b && b.ta)
    o.tan = mosse(b, 'ta')
      .filter(m => m.dc && m.d.length)
      .map(m => ({s: m.dc, d: m.d.map(x => x[0]), t: /ogni|tutt|chi /i.test(m.t) ? 2 : 1}));
  o.rl = b ? resist(b) : 0;
  const tr = b && (b.tr || []).find(x => /^Incantesimi/.test(x[0])),
    cd = tr && /CD (\d+)/.exec(tr[1]);
  if (cd && !o.big) {
    const k = Object.keys(MAG).find(x => tr[1].includes(x));
    if (k) o.big = {dc: [MAG[k][0], +cd[1], 1], d: [MAG[k][1]], re: 0, n: 2, t: MAG[k][2]};
  }
  // chi vale per gli incantesimi (o non ha numeri) colpisce come un mostro del suo grado; chi non ha proprio attacchi resta lì a prenderle
  if ((!o.atk.length && (!b || tr)) || (tr && dpr(b) < 0.6 * med[4])) {
    const n = Math.max(1, Math.round(med[5]));
    o.atk = [];
    for (let k = 0; k < n; k++) o.atk.push({h: med[3], d: [String(Math.max(1, Math.round(med[4] / n)))], dd: [], r: 1});
  }
  return o;
}
export function gsDaPf(pf) {
  let g = 0.25;
  [
    [7, 0.125],
    [13, 0.25],
    [20, 0.5],
    [28, 1],
    [45, 2],
    [60, 3],
    [85, 4],
    [102, 5],
    [115, 6],
    [126, 7],
    [140, 8],
    [154, 9]
  ].forEach(x => {
    if (pf >= x[0]) g = x[1];
  });
  return g;
}
function eroe(p) {
  const v = p.pv,
    o = {
      id: p.id,
      n: p.n,
      s: 0,
      pc: 1,
      hp: p.hp,
      hpM: p.hpM,
      ca: p.ca,
      sv: v.sv || {},
      ini: v.in || 0,
      f: v.f ? 1 : 0,
      v,
      adv: v.adv || 0,
      ap: v.ap || 0,
      sc: v.sc ? v.sc[1] : 0,
      cu: v.cu ? v.cu[1] : 0,
      sm: (v.sm || []).slice(),
      bg: v.big ? v.big.n : 0,
      cast: 0,
      aur: 0,
      prey: null,
      df: 0,
      ds: 0
    };
  return o;
}
const vivi = l => l.filter(x => x.hp > 0);
const salva = (c, ab, dc) => {
  if (d(20) + (c.sv[ab] || 0) >= dc) return true;
  if (c.rl > 0) {
    c.rl--;
    return true;
  }
  return false;
};
// un colpo o un’area fuori dal proprio turno
function fuori(c, m, N) {
  const L = vivi(N);
  if (!L.length) return;
  if (m.s) {
    const g = m.d.reduce((t, e) => t + tira(e), 0);
    for (let i = 0; i < m.t && L.length; i++) {
      const t = L.splice(Math.floor(R() * L.length), 1)[0];
      t.hp -= salva(t, m.s[0], m.s[1]) ? (m.s[2] ? g >> 1 : 0) : g;
    }
    return;
  }
  const t = scegli(c, L),
    h = colp(m.h, t.ca);
  if (!h) return;
  let g = m.d.reduce((s, e) => s + tira(e, h === 2), 0);
  if (m.dd.length && m.dc) {
    const x = m.dd.reduce((s, e) => s + tira(e), 0);
    g += salva(t, m.dc[0], m.dc[1]) ? (m.dc[2] ? x >> 1 : 0) : x;
  }
  t.hp -= g;
}
function scegli(c, L, r) {
  if (!L.length) return null;
  if (c.last && c.last.hp > 0 && R() < (c.pc ? 0.7 : 0.45)) return c.last;
  // i personaggi finiscono chi è già ferito; i mostri vanno più spesso su chi sta davanti
  let t;
  if (c.pc) t = R() < 0.6 ? L.slice().sort((a, b) => a.hp - b.hp)[0] : L[Math.floor(R() * L.length)];
  else {
    const w = L.map(x => (x.f ? (r ? 1.3 : 2.4) : 1));
    let k = R() * w.reduce((a, b) => a + b, 0),
      i = 0;
    while (k > w[i] && i < w.length - 1) k -= w[i++];
    t = L[i];
  }
  c.last = t;
  return t;
}
function giro(c, A, N, r) {
  // A: i suoi, N: gli altri, r: il round
  // nel primo round non sempre si arriva addosso a qualcuno
  c.lont = r === 1 && R() < 0.3;
  if (c.pc) return giroPG(c, A, N);
  let L = vivi(N);
  if (!L.length) return;
  if (c.big && c.big.n > 0 && (!c.sp || (c.big.re && d(6) >= c.big.re))) {
    c.sp = 1;
    if (!c.big.re) {
      c.big = {...c.big, n: c.big.n - 1};
      c.sp = 0;
    }
    const g = c.big.d.reduce((t, e) => t + tira(e), 0);
    for (let i = 0; i < c.big.t && L.length; i++) {
      const t = L.splice(Math.floor(R() * L.length), 1)[0];
      t.hp -= salva(t, c.big.dc[0], c.big.dc[1]) ? (c.big.dc[2] ? g >> 1 : 0) : g;
    }
    return;
  }
  c.atk.forEach(a => {
    if (c.lont && !a.r) return;
    L = vivi(N);
    const t = scegli(c, L, a.r);
    if (!t) return;
    const h = colp(a.h, t.ca);
    if (!h) return;
    let g = a.d.reduce((s, e) => s + tira(e, h === 2), 0);
    if (a.dd.length && a.dc) {
      const x = a.dd.reduce((s, e) => s + tira(e), 0);
      g += salva(t, a.dc[0], a.dc[1]) ? (a.dc[2] ? x >> 1 : 0) : x;
    }
    t.hp -= g;
  });
}
function giroPG(c, A, N) {
  const v = c.v;
  let L = vivi(N);
  if (!L.length) return;
  let bonus = 1,
    azioni = 1;
  if (c.sc && c.hp < c.hpM * 0.45) {
    c.hp = Math.min(c.hpM, c.hp + tira(v.sc[0]));
    c.sc--;
    bonus = 0;
  }
  // chi cura rialza subito chi è a terra
  if (bonus && c.cu) {
    const g = A.find(x => x.pc && x.hp <= 0 && !x.morto);
    if (g) {
      g.hp = tira(v.cu[0]);
      g.df = g.ds = 0;
      c.cu--;
      bonus = 0;
    }
  }
  if (c.ap && !c.lont && N.reduce((t, x) => t + Math.max(0, x.hp), 0) > 25) {
    azioni++;
    c.ap--;
  }
  const att = (a, x) => {
    if (c.lont && c.f) return;
    L = vivi(N);
    const t = scegli(c, L);
    if (!t) return;
    if (a.dc) {
      if (!salva(t, a.ab, a.dc)) t.hp -= tira(t.hpM && t.hp >= t.hpM && a.d0 ? a.d0 : a.d);
      return;
    }
    const ad = c.prey && c.prey === t && R() < 0.75;
    let hb = a.h,
      xtra = 0;
    if (a.gwm) {
      const [n, f, k] = P(a.d),
        m = (n * (f + 1)) / 2 + k,
        p = h => {
          const q = Math.min(0.95, Math.max(0.05, (21 + h - t.ca) / 20));
          return ad ? 1 - (1 - q) * (1 - q) : q;
        };
      if (p(a.h - 5) * (m + 10) > p(a.h) * m) {
        hb -= 5;
        xtra = 10;
      }
    }
    const h = colp(hb, t.ca, ad);
    if (!h) return;
    let g = tira(a.d, h === 2, a.gwf) + xtra;
    if (v.x) g += tira(v.x, h === 2);
    if (v.o && !c.once) {
      g += v.o;
      c.once = 1;
    }
    if (x && c.sm.length && (h === 2 || t.hp > g)) {
      g += tira(c.sm.shift(), h === 2);
    }
    t.hp -= g;
    if (v.kb && bonus && (h === 2 || t.hp <= 0)) {
      bonus = 0;
      att(a);
    }
  };
  c.once = 0;
  if (bonus && c.adv && !(c.prey && c.prey.hp > 0) && L.some(x => x.hp > 12)) {
    c.prey = L.slice().sort((a, b) => b.hp - a.hp)[0];
    c.last = c.prey;
    c.adv--;
    bonus = 0;
  }
  if (c.aur && v.big)
    vivi(N)
      .slice(0, v.big.t)
      .forEach(t => {
        const g = tira(v.big.d);
        t.hp -= salva(t, v.big.ab, v.big.dc) ? g >> 1 : g;
      });
  while (azioni-- > 0) {
    if (c.bg && v.big && (L.length > 1 || (L[0] && L[0].hp > 14))) {
      c.bg--;
      if (v.big.r) {
        c.aur = 1;
        continue;
      }
      for (let i = 0; i < v.big.t; i++) {
        L = vivi(N);
        const t = scegli(c, L);
        if (!t) break;
        const g = tira(v.big.d);
        t.hp -= salva(t, v.big.ab, v.big.dc) ? (v.big.half ? g >> 1 : 0) : g;
      }
      continue;
    }
    for (let i = 0; i < v.a.n; i++) att(v.a, 1);
  }
  if (bonus && v.b && vivi(N).length && (c.cast || !v.b.cast || N.reduce((t, x) => t + Math.max(0, x.hp), 0) > 20)) {
    c.cast = 1;
    att(v.b, 1);
  }
}
function una(chi, cont) {
  const S = [chi.map(eroe).concat(cont.filter(c => c.s === 0).map(c => ({...c}))), cont.filter(c => c.s === 1).map(c => ({...c}))],
    O = S[0].concat(S[1]);
  O.forEach(c => {
    c.k = d(20) + c.ini + R();
    if (!c.hpM) c.hpM = c.hp;
  });
  O.sort((a, b) => b.k - a.k);
  const giu = new Set();
  let r = 1;
  S[0].forEach(c => {
    if (c.pc && c.hp <= 0) giu.add(c.id);
  });
  for (; r <= 25; r++) {
    S[1].forEach(x => {
      if (x.hp > 0 && x.tan && x.tan.length) fuori(x, x.tan[Math.floor(R() * x.tan.length)], S[0]);
    });
    for (const c of O) {
      if (c.pc && c.hp <= 0 && !c.morto) {
        giu.add(c.id);
        const x = d(20);
        if (x === 20) {
          c.hp = 1;
          c.df = c.ds = 0;
        } else if (x < 10) c.df += x === 1 ? 2 : 1;
        else c.ds++;
        if (c.df >= 3) c.morto = 1;
        continue;
      }
      if (c.hp <= 0 || c.morto) continue;
      if (c.ds >= 3) continue;
      if (c.lq) c.lg = c.lq;
      giro(c, S[c.s], S[1 - c.s], r);
      if (!c.s)
        S[1].forEach(x => {
          if (x.hp > 0 && x.leg && x.lg > 0) {
            const l = x.leg.filter(m => m.c <= x.lg);
            if (l.length) {
              const m = l[Math.floor(R() * l.length)];
              x.lg -= m.c;
              fuori(x, m, S[0]);
            }
          }
        });
      S[0].forEach(x => {
        if (x.pc && x.hp <= 0) giu.add(x.id);
      });
    }
    if (!vivi(S[1]).length || !S[0].some(c => c.pc && c.hp > 0)) break;
  }
  const win = !vivi(S[1]).length,
    pcs = S[0].filter(c => c.pc);
  return {
    win,
    r: Math.min(r, 25),
    giu,
    morti: pcs.filter(c => c.morto).map(c => c.id),
    pf:
      pcs.reduce((t, c) => t + Math.max(0, c.hp), 0) /
      Math.max(
        1,
        pcs.reduce((t, c) => t + c.hpM, 0)
      )
  };
}
export function prova(chi, cont, volte) {
  const n = volte || 400,
    F = cont.map(fiera);
  let win = 0,
    rr = 0,
    pf = 0,
    any = 0,
    mor = 0;
  const giu = {},
    T0 = performance.now();
  let k = 0;
  for (; k < n; k++) {
    const x = una(chi, F);
    if (x.win) win++;
    rr += x.r;
    pf += x.pf;
    if (x.giu.size) any++;
    if (x.morti.length) mor++;
    x.giu.forEach(i => {
      giu[i] = (giu[i] || 0) + 1;
    });
    if (k > 120 && performance.now() - T0 > 1500) {
      k++;
      break;
    }
  }
  const q = v => Math.round((100 * v) / k);
  return {
    n: k,
    win: q(win),
    round: Math.round((rr / k) * 10) / 10,
    pf: q(pf),
    giu: q(any),
    morti: q(mor),
    chi: Object.keys(giu)
      .map(i => [i, q(giu[i])])
      .sort((a, b) => b[1] - a[1])
  };
}
// quanto pesa uno scontro, in un numero solo: i punti ferita spesi, chi finisce a terra, le volte che si perde. Più è alto, peggio va
export const indice = x => 0.5 * (100 - x.pf) + 0.3 * x.giu + 1.2 * (100 - x.win);
// le parole del master, dalla più leggera alla più pesante: [chiave, nome, che cosa vuol dire, dove si mira quando si bilancia, fin dove arriva]
export const GRADI = [
  ['f0', 'Facilissimo', 'Nessuno rischia niente.', 3, 6],
  ['f1', 'Facile', 'Qualche graffio, e quasi nessuno finisce a terra.', 11, 16],
  ['f2', 'Medio', 'Costa risorse, e qualcuno può finire a terra.', 28, 42],
  ['f3', 'Duro', 'Di solito qualcuno finisce a terra, ma quasi sempre si vince.', 57, 76],
  ['f4', 'Mortale', 'Può morire qualcuno, e si può perdere.', 100, 140],
  ['f5', 'Quasi una condanna', 'Così com’è, il gruppo di solito perde.', 170, 1e9]
];
export const giudizio = x => {
  const i = indice(x);
  return GRADI.find(g => i < g[4]) || GRADI[5];
};
