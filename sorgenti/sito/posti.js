// chi sta dove: le posizioni sul campo di battaglia, condivise fra pagina del master, tablet e telefoni. Leggero: niente grafica.
// stato/campo {on,id,b:mappa in testo,neb,lib,img} · stato/mosse {id,p:{pg:{x,y,k:turno,u:usate,sc:scatto,lu:luce,da:[partenza]}},n:testo dei nemici in vista,po:{'x,y,d':'A'|'D'}}
// I nemici nascosti stanno solo nel quaderno del master: qui arrivano quando si vedono.
import {Campo, BORDI, distanza, metri, M as LATO} from './campo.js';
const {floor, max} = Math;
export function posti({F, D, PG, scontro, schede, cambia, privato}) {
  let o = null,
    C = null,
    b = '',
    M = {},
    eraPo = '',
    nem = [],
    eraN = '';
  const X = {};
  const leggiN = t => {
    if (t === eraN) return;
    eraN = t;
    try {
      nem = (JSON.parse(t || '[]') || []).filter(e => e && e[0]);
    } catch (e) {
      nem = [];
    }
  };
  // le porte aperte dai giocatori valgono subito, poi il master le mette nella mappa
  function porte() {
    if (!C) return;
    const po = (M.id === o.id && M.po) || {},
      k = JSON.stringify(po);
    if (k === eraPo) return false;
    eraPo = k;
    let ch = false;
    Object.entries(po).forEach(([q, v]) => {
      const [x, y, d] = q.split(',').map(Number);
      if (!(C.dentro(x, y) || (d === 0 && y === C.h) || (d === 3 && x === C.w))) return;
      const c = C.bordo(x, y, d);
      if (BORDI[c] && BORDI[c].porta && c !== v && (v === 'A' || v === 'D')) {
        C.metti(x, y, d, v);
        ch = true;
      }
    });
    if (ch) C.cambiato();
    return ch;
  }
  // la pagina del master usa il suo campo, anche prima di mostrarlo: glielo passa lei con imposta()
  const prendi = x => {
    const era = o;
    o = x && x.on && x.b ? x : null;
    if (!o) {
      C = null;
      b = '';
      cambia('via');
      return;
    }
    const nuovo = !era || era.id !== o.id;
    if (o.b !== b) {
      b = o.b;
      C = Campo.da(b);
      eraPo = '';
      porte();
    }
    cambia(nuovo ? 'nuovo' : 'campo');
  };
  X.imposta = prendi;
  if (!privato)
    F.onSnapshot(
      D('stato', 'campo'),
      d => prendi(d.exists() ? d.data() : null),
      () => {}
    );
  F.onSnapshot(
    D('stato', 'mosse'),
    d => {
      M = (d.exists() && d.data()) || {};
      leggiN(M.n);
      const p = o && porte();
      cambia(p ? 'porte' : 'mosse');
    },
    () => {}
  );
  const st = () => (scontro && scontro()) || null,
    turno = () => {
      const s = st();
      return s && s.on ? `${s.round || 1}:${s.turn || 0}:` + ((s.order || [])[s.turn] || {}).id : '';
    },
    diTurno = () => {
      const s = st();
      return (s && s.on && (s.order || [])[s.turn]) || null;
    };
  const sum = id => {
      const p = schede && schede()[id];
      return (p && p.sum) || null;
    },
    ri = id => (M.id === (o && o.id) && M.p && M.p[id]) || null;
  Object.assign(X, {
    campo: () => C,
    doc: () => o,
    on: () => !!C,
    mosse: () => M,
    // dov'è qualcuno: {x,y,s}. Un personaggio che non si è ancora mosso sta dove entra il gruppo
    dove(id) {
      if (!C) return null;
      if (id.startsWith('pg:')) {
        const q = id.slice(3),
          m = ri(q);
        if (m && C.dentro(m.x, m.y)) return {x: m.x, y: m.y, s: 1};
        const i = max(
            0,
            PG.findIndex(p => p.id === q)
          ),
          g = C.ig[i % max(1, C.ig.length)] || [1, 1];
        return {x: g[0], y: g[1], s: 1};
      }
      const e = (X.miei && X.miei().find(n => n[0] === id)) || X.nemici().find(n => n[0] === id);
      return e ? {x: e[1], y: e[2], s: e[3] || 1} : null;
    },
    nemici: () => (M.id === (o && o.id) ? nem : []),
    dist(a, c) {
      const p = typeof a === 'string' ? X.dove(a) : a,
        q = typeof c === 'string' ? X.dove(c) : c;
      return p && q ? distanza(p, q) : null;
    },
    metriFra(a, c) {
      const d = X.dist(a, c);
      return d == null ? '' : metri(max(1, d));
    },
    // quello che può ancora fare in questo turno, in caselle
    passi(id) {
      const p = id.startsWith('pg:') ? id.slice(3) : null,
        s = p && sum(p),
        m = p && ri(p),
        k = turno(),
        mio = m && m.k === k && k,
        v = s && s.spd != null ? s.spd : 9;
      let tot = floor(v / LATO + 0.01);
      if (s && (s.cond || []).includes('Prono')) tot = floor(tot / 2);
      const sc = !!(mio && m.sc),
        u = mio ? m.u || 0 : 0;
      return {tot: tot * (sc ? 2 : 1), base: tot, usati: u, resta: max(0, tot * (sc ? 2 : 1) - u), scatto: sc, vel: v};
    },
    // in combattimento ognuno si muove nel suo turno; fuori dallo scontro, o se il master lo permette, quando vuole
    puo(id) {
      if (!C || !id.startsWith('pg:')) return false;
      const s = st();
      if (!s || !s.on || o.lib) return true;
      const t = diTurno();
      return !!t && t.id === id;
    },
    libero() {
      const s = st();
      return !s || !s.on || !!(o && o.lib);
    },
    turno,
    diTurno,
    luce(q) {
      const m = ri(q);
      if (m && m.lu != null) return !!m.lu;
      const s = sum(q);
      return !!C && C.ora === 'buio' && !(s && s.dv > 0);
    },
    // chi occupa una casella: 1 un nemico in piedi (non si passa), 2 un amico
    occupa(id, tutti) {
      const G = new Map(),
        lato = id.slice(0, 2),
        am = l => (l === 'np' ? 'np' : 'pg'),
        s = st(),
        ord = (s && s.order) || [];
      const metti = (q, p, ko) => {
        if (q === id || !p || ko) return;
        const v = am(q.slice(0, 2)) === am(lato) ? 2 : 1;
        for (let b = 0; b < p.s; b++) for (let a = 0; a < p.s; a++) G.set((p.y + b) * C.w + p.x + a, v);
      };
      PG.forEach(p => {
        if (!o.fuori || !o.fuori.includes(p.id)) metti(`pg:${p.id}`, X.dove(`pg:${p.id}`), false);
      });
      (tutti || X.nemici()).forEach(e => {
        const q = ord.find(z => z.id === e[0]);
        metti(e[0], {x: e[1], y: e[2], s: e[3] || 1}, q && q.st === 'ko');
      });
      return (x, y) => G.get(y * C.w + x) || 0;
    },
    strade(id, mx, tutti) {
      const p = X.dove(id);
      return p ? C.raggio(p.x, p.y, mx, X.occupa(id, tutti), p.s) : null;
    },
    // i nemici che si lasciano alle spalle lungo la strada: possono approfittarne
    fughe(id, via, tutti) {
      if (!via || via.length < 2 || !st() || !st().on) return [];
      const p = X.dove(id),
        lato = id.startsWith('np:'),
        ord = st().order || [],
        out = [];
      const L = lato
        ? PG.map(q => [`pg:${q.id}`, X.dove(`pg:${q.id}`)]).filter(q => {
            const s = sum(q[0].slice(3));
            return q[1] && (!s || s.hp > 0);
          })
        : (tutti || X.nemici()).filter(e => e[0].startsWith('np:')).map(e => [e[0], {x: e[1], y: e[2], s: e[3] || 1}]);
      L.forEach(([q, e]) => {
        const z = ord.find(y => y.id === q);
        if (!z || z.st === 'ko') return;
        for (let i = 1; i < via.length; i++)
          if (
            distanza({x: via[i - 1][0], y: via[i - 1][1], s: p.s}, e) <= 1 &&
            distanza({x: via[i][0], y: via[i][1], s: p.s}, e) > 1 &&
            C.vede(e.x, e.y, via[i - 1][0], via[i - 1][1])
          ) {
            out.push({id: q, n: z.n});
            break;
          }
      });
      return out;
    },
    // ---- scrivere
    muovi(pg, x, y, c, extra) {
      const m = ri(pg),
        k = turno(),
        p = X.dove(`pg:${pg}`),
        mio = m && m.k === k && k;
      const v = Object.assign(
        {x, y, at: Date.now(), k, u: (mio ? m.u || 0 : 0) + (c || 0), sc: mio && m.sc ? 1 : 0, da: [p.x, p.y], du: mio ? m.u || 0 : 0},
        extra || {}
      );
      return X.scrivi({p: {[pg]: v}});
    },
    // rimette la miniatura dov'era prima dell'ultima mossa
    indietro(pg) {
      const m = ri(pg);
      if (!m || !m.da) return;
      return X.scrivi({p: {[pg]: {x: m.da[0], y: m.da[1], u: m.du || 0, da: F.deleteField(), at: Date.now()}}});
    },
    puoTornare(pg) {
      const m = ri(pg);
      return !!(m && m.da && m.k === turno() && (m.da[0] !== m.x || m.da[1] !== m.y));
    },
    scatta(pg) {
      const m = ri(pg),
        k = turno(),
        p = X.dove(`pg:${pg}`),
        mio = m && m.k === k && k;
      return X.scrivi({p: {[pg]: {x: p.x, y: p.y, k, u: mio ? m.u || 0 : 0, sc: mio && m.sc ? 0 : 1, at: Date.now()}}});
    },
    accendi(pg) {
      const p = X.dove(`pg:${pg}`);
      return X.scrivi({p: {[pg]: {x: p.x, y: p.y, lu: X.luce(pg) ? 0 : 1, at: Date.now()}}});
    },
    apri(x, y, d, v) {
      return X.scrivi({po: {[`${x},${y},${d}`]: v}});
    },
    scrivi(q) {
      if (!o) return Promise.resolve();
      // si vede subito, senza aspettare il giro
      const n = M.id === o.id ? JSON.parse(JSON.stringify(M)) : {id: o.id, p: {}, n: '[]'};
      if (q.p)
        for (const k in q.p) {
          n.p = n.p || {};
          n.p[k] = Object.assign({}, n.p[k]);
          for (const z in q.p[k]) {
            const v = q.p[k][z];
            if (v && typeof v === 'object' && !Array.isArray(v)) delete n.p[k][z];
            else n.p[k][z] = v;
          }
        }
      if (q.po) n.po = Object.assign({}, n.po, q.po);
      if (q.n != null) {
        n.n = q.n;
        leggiN(q.n);
      }
      M = n;
      const pp = porte();
      cambia(pp ? 'porte' : 'mosse');
      return F.setDoc(D('stato', 'mosse'), Object.assign({id: o.id}, q), {merge: true}).catch(() => {});
    }
  });
  return X;
}
// di che tipo è un colpo, dal nome dell'attacco o dal tipo di danno: serve solo ai colori
export const tintaDa = t => {
  t = String(t || '').toLowerCase();
  return /fuoco|fiamm|arden|brucian|rovente|incendi|infernal/.test(t)
    ? 'fuoco'
    : /fredd|gel[oi]|ghiacc|brina/.test(t)
      ? 'freddo'
      : /fulmin|elettr|folgor/.test(t)
        ? 'fulmine'
        : /tuon|frastuono/.test(t)
          ? 'tuono'
          : /acid/.test(t)
            ? 'acido'
            : /velen/.test(t)
              ? 'veleno'
              : /necro|tocco gelido|inflig|risucchi/.test(t)
                ? 'necrotico'
                : /radios|sacr|divin|fiamma sacra|dardo tracciante|guardiani|punizione/.test(t)
                  ? 'radioso'
                  : /occult|forza|dardo incantato|arma spirituale|armi spirituali/.test(t)
                    ? 'forza'
                    : /psich|sussurr|dissonan|beffa/.test(t)
                      ? 'psichico'
                      : /kaos/.test(t)
                        ? 'kaos'
                        : 'fisico';
};
