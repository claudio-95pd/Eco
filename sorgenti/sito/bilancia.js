// portare uno scontro alla difficoltà scelta, o prepararne uno da zero.
// Si prova davvero: si cambiano quanti sono i nemici e quanto sono forti, si gioca lo scontro qualche decina di volte e si tiene la combinazione più vicina.
import * as B from './bestie.js';
import {prova, indice, GRADI, gsDaPf} from './prova.js';
const respira = () => new Promise(r => setTimeout(r, 0));
// un gruppo di nemici: {n,q,hp,ca,b}. Chi non ha attacchi scritti prende quelli tipici dei suoi punti ferita, così si può rendere più forte o più debole
export function base(g) {
  const b = g.b ? B.copia(g.b) : B.tipico(g.n, gsDaPf(g.hp || 20));
  if (g.hp) b.pf = g.hp;
  if (g.ca) b.ca = g.ca;
  return b;
}
export const conta = (G, s, q) =>
  G.flatMap((g, i) => {
    const b = B.scala(g._ || (g._ = base(g)), s);
    return Array.from({length: q[i]}, () => ({n: g.n, side: 1, hp: b.pf, ca: b.ca, b}));
  });
const lontano = (i, m) => Math.abs(Math.log((i + 4) / (m + 4)));
// G: i gruppi di partenza · altri: gli alleati già in campo · k: la difficoltà cercata (f0…f4)
export async function bilancia({chi, altri, G, k, max}) {
  const g = GRADI.find(x => x[0] === k),
    m = g[3],
    pos = GRADI.indexOf(g),
    giu = pos ? GRADI[pos - 1][4] : -1,
    dentro = i => i >= giu && i < g[4],
    q0 = G.map(x => x.q),
    tot0 = q0.reduce((a, b) => a + b, 0);
  // si moltiplica la truppa; chi è da solo resta da solo, a meno che sia uno qualunque del bestiario
  const comune = x => {
      const e = B.ready() && B.esatto(x.n);
      return !!e;
    },
    uni = G.map(x => x.q > 1 || (comune(x) && base(x).gs <= 1)),
    MAX = Math.max(max || 10, tot0);
  const memo = {},
    vale = async (s, q) => {
      const c = `${s}|${q}`;
      if (memo[c] != null) return memo[c];
      await respira();
      return (memo[c] = indice(prova(chi, altri.concat(conta(G, s, q)), 140)));
    };
  let best = null;
  const tutte = [];
  const tieni = (s, q, i) => {
    const c =
        lontano(i, m) * 10 +
        (dentro(i) ? 0 : 4) +
        Math.abs(s) * 0.5 +
        q.reduce((t, x, j) => t + Math.abs(x - q0[j]) / Math.max(2, q0[j]), 0) * 0.5,
      x = {c, s, q, i, ok: dentro(i)};
    if (!tutte.some(y => y.s === s && String(y.q) === String(q))) tutte.push(x);
    if (!best || c < best.c) best = x;
  };
  const giro = async (s, mul) => {
    const fissi = q0.reduce((t, x, i) => t + (mul[i] ? 0 : x), 0),
      T0 = tot0 - fissi;
    if (!T0) {
      tieni(s, q0, await vale(s, q0));
      return;
    }
    const come = T => q0.map((x, i) => (mul[i] ? Math.max(1, Math.round((x * T) / T0)) : x));
    let a = mul.filter(Boolean).length,
      b = Math.max(a, MAX - fissi);
    // più sono, più è dura: si cerca il numero giusto dimezzando l'intervallo
    while (a <= b) {
      const T = (a + b) >> 1,
        q = come(T),
        i = await vale(s, q);
      tieni(s, q, i);
      if (i < m) a = T + 1;
      else b = T - 1;
    }
  };
  // prima com'è, poi contando solo i nemici, poi anche la forza
  tieni(0, q0, await vale(0, q0));
  for (const s of [0, 1, -1, 2, -2, 3, 4]) {
    if (best.ok && lontano(best.i, m) < 0.3 && s !== 0) break;
    if (s > 0 && best.s <= 0 && best.i > g[4] * 1.3) continue;
    if (s < 0 && best.i < giu * 0.7) continue;
    await giro(s, uni);
  }
  // ancora lontano: allora anche chi è da solo può avere compagnia, se è un mostro qualunque
  if (!best.ok && best.i < giu && G.some((x, i) => !uni[i] && comune(x))) {
    const mul = G.map((x, i) => uni[i] || comune(x));
    for (const s of [0, 2, 4]) {
      await giro(s, mul);
      if (best.ok) break;
    }
  }
  // le prime della lista si riprovano con più scontri: la fortuna di un giro corto non deve decidere
  let sicura = null;
  for (const x of tutte.sort((a, b) => a.c - b.c).slice(0, 5)) {
    await respira();
    x.i = indice(prova(chi, altri.concat(conta(G, x.s, x.q)), 420));
    x.ok = dentro(x.i);
    if (x.ok) return x;
    if (!sicura || lontano(x.i, m) < lontano(sicura.i, m)) sicura = x;
  }
  return sicura || best;
}
// ---- uno scontro da zero: chi si può incontrare lì, a quell'ora, con la difficoltà voluta
export const truppa = s => {
  const N = B.ready()
      .m.map(b => b.n)
      .sort((a, b) => b.length - a.length),
    o = [];
  while (s) {
    const n = N.find(x => s === x || s.startsWith(`${x} `));
    if (!n) break;
    o.push(n);
    s = s.slice(n.length).trim();
  }
  return o;
};
export async function prepara({chi, altri, L, k, dove, ora, BANDE, gia}) {
  const pos = GRADI.findIndex(x => x[0] === k),
    gs = n => B.esatto(n).gs;
  let l = BANDE.filter(b => b[1].split(' ').includes(dove) && (!ora || !b[2] || b[2] === ora))
    .map(b => ({b, t: truppa(b[4])}))
    .filter(x => x.t.length && Math.min(...x.t.map(gs)) <= L + (pos > 2 ? 1 : 0));
  const nuovi = l.filter(x => !gia.includes(x.b[0]));
  if (nuovi.length >= 2) l = nuovi;
  l = l
    .map(x => [Math.random(), x])
    .sort((a, b) => a[0] - b[0])
    .map(x => x[1]);
  let best = null;
  for (const {b, t} of l.slice(0, 6)) {
    const tr = t.filter(n => gs(n) <= L + 1),
      T = tr.length ? tr : t.slice(0, 1),
      capo = b[3] && gs(b[3]) <= L + Math.max(0, pos - 1) && (pos > 1 || Math.random() < 0.4) ? b[3] : '',
      G = [],
      al = n => b[5][n] || n;
    // la truppa più debole è più numerosa
    if (capo) G.push({n: al(capo), q: 1, o: capo});
    T.forEach(n => G.push({n: al(n), q: gs(n) >= 2 ? 1 : T.length > 1 ? 2 : 3, o: n}));
    G.forEach(g => {
      const x = B.copia(B.esatto(g.o));
      x.n = g.n;
      g.b = x;
      g.hp = x.pf;
      g.ca = x.ca;
    });
    const G2 = G.map(g => ({...g, n: g.n})),
      r = await bilancia({chi, altri, G: G2.map((g, i) => Object.assign(g, {q: g.q})), k, max: 8}); // sette piovre giganti tornano nei conti ma non a un tavolo: di bestie grosse meglio poche
    const tanti = G2.reduce((x, g, i) => x + (gs(g.o) >= 1 ? Math.max(0, r.q[i] - 3) : 0), 0),
      c = lontano(r.i, GRADI[pos][3]) * 10 + (r.ok ? 0 : 8) + Math.abs(r.s) + tanti;
    if (!best || c < best.c) best = {c, r, G: G2, nome: b[0], ok: r.ok};
    if (r.ok && Math.abs(r.s) <= 1 && tanti < 2) break;
  }
  return best;
}
