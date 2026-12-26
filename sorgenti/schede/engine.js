(function () {
  'use strict';
  const T = C.theme || {};
  const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ================= regole ================= */
  const AB = [
    ['for', 'Forza'],
    ['des', 'Destrezza'],
    ['cos', 'Costituzione'],
    ['int', 'Intelligenza'],
    ['sag', 'Saggezza'],
    ['car', 'Carisma']
  ];
  const ABN = {};
  AB.forEach(a => {
    ABN[a[0]] = a[1];
  });
  const SK = [
    ['Acrobazia', 'des'],
    ['Addestrare Animali', 'sag'],
    ['Arcano', 'int'],
    ['Atletica', 'for'],
    ['Furtività', 'des'],
    ['Indagare', 'int'],
    ['Inganno', 'car'],
    ['Intimidire', 'car'],
    ['Intrattenere', 'car'],
    ['Intuizione', 'sag'],
    ['Medicina', 'sag'],
    ['Natura', 'int'],
    ['Percezione', 'sag'],
    ['Persuasione', 'car'],
    ['Rapidità di Mano', 'des'],
    ['Religione', 'int'],
    ['Sopravvivenza', 'sag'],
    ['Storia', 'int']
  ];
  const CONDS = [
    ['Accecato', 'Svantaggio ai tiri per colpire; chi ti attacca ha vantaggio. Fallisci le prove che richiedono la vista.'],
    ['Affascinato', 'Non puoi attaccare chi ti ha affascinato né colpirlo con effetti dannosi.'],
    ['Afferrato', 'Velocità 0.'],
    ['Assordato', 'Fallisci le prove che richiedono l’udito.'],
    ['Avvelenato', 'Svantaggio ai tiri per colpire e alle prove di caratteristica.'],
    ['Incapacitato', 'Niente azioni né reazioni. La concentrazione si interrompe.'],
    ['Invisibile', 'Vantaggio ai tiri per colpire; chi ti attacca ha svantaggio.'],
    ['Paralizzato', 'Incapacitato e immobile. Fallisci i TS su Forza e Destrezza; i colpi entro 1,5 m sono critici.'],
    ['Pietrificato', 'Incapacitato. Fallisci i TS su Forza e Destrezza. Resistenza a tutti i danni.'],
    ['Prono', 'Svantaggio ai tiri per colpire. Chi ti attacca entro 1,5 m ha vantaggio.'],
    ['Spaventato', 'Svantaggio alle prove e ai tiri per colpire finché vedi la fonte; non puoi avvicinarti.'],
    ['Stordito', 'Incapacitato. Fallisci i TS su Forza e Destrezza; chi ti attacca ha vantaggio.'],
    ['Trattenuto', 'Velocità 0. Svantaggio ai tiri per colpire e ai TS su Destrezza; chi ti attacca ha vantaggio.'],
    ['Privo di sensi', 'Incapacitato e prono. Fallisci i TS su Forza e Destrezza; i colpi entro 1,5 m sono critici.']
  ];
  const INCAP = ['Incapacitato', 'Paralizzato', 'Pietrificato', 'Stordito', 'Privo di sensi'];
  const NOSTRDEX = ['Paralizzato', 'Pietrificato', 'Stordito', 'Privo di sensi'];
  const STOP = ['Afferrato', 'Trattenuto', 'Paralizzato', 'Pietrificato', 'Stordito', 'Privo di sensi'];
  const EXH = [
    '',
    'Svantaggio alle prove di caratteristica.',
    'Velocità dimezzata.',
    'Svantaggio ai tiri per colpire e ai tiri salvezza.',
    'Punti ferita massimi dimezzati.',
    'Velocità 0.',
    'Morte.'
  ];
  const FXL = {
    bless: {n: 'Benedizione', r: 10, atk: '1d4', save: '1d4'},
    sof: {n: 'Scudo della Fede', r: 100, ac: 2},
    aid: {n: 'Aiuto', r: 4800, hp: lv => 5 * Math.max(1, (lv || 2) - 1)},
    guide: {n: 'Guida', r: 10, check: '1d4'},
    hero: {n: 'Eroismo', r: 10, thp: 3},
    invis: {n: 'Invisibilità', r: 600, adv: 'atk'},
    sanct: {n: 'Santuario', r: 10}
  };
  const FX = Object.assign({}, FXL, C.fx || {});
  const COINS = [
    ['Rame', 'M.R.'],
    ['Argento', 'M.A.'],
    ['Oro', 'M.O.'],
    ['Imperio', 'M.I.']
  ];
  const TABS = C.cast ? ['scheda', 'scontro', 'magia', 'doti', 'storia'] : ['scheda', 'scontro', 'doti', 'storia'];

  /* ================= utilità ================= */
  const $ = s => document.querySelector(s);
  const $$ = s => Array.prototype.slice.call(document.querySelectorAll(s));
  const sg = n => (n >= 0 ? '+' : '−') + Math.abs(n);
  const mod = s => Math.floor((s - 10) / 2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
  const fn = (v, ...a) => (typeof v === 'function' ? v(...a) : v);
  const ex = e => String(e).replace(/-/g, '−');
  const fmtM = v => `${String(v).replace('.', ',')} m`;
  function rnd(n) {
    try {
      const a = new Uint32Array(1);
      crypto.getRandomValues(a);
      return 1 + (a[0] % n);
    } catch (e) {
      return 1 + Math.floor(Math.random() * n);
    }
  }
  function ago(t) {
    const s = (Date.now() - t) / 1000;
    if (s < 50) return 'ora';
    if (s < 3600) return `${Math.round(s / 60)} min`;
    if (s < 86400) return `${Math.round(s / 3600)} h`;
    return `${Math.round(s / 86400)} g`;
  }

  /* ================= stato ================= */
  const KEY = `eco-scheda-${C.id}`;
  const DEF = () => ({
    v: 2,
    L: 3,
    hp: null,
    thp: 0,
    res: {},
    slots: {},
    hd: 0,
    ds: [0, 0],
    stable: false,
    ko: false,
    conc: '',
    concR: null,
    fx: {},
    cond: {},
    exh: 0,
    stress: 0,
    round: 0,
    mark: -1,
    tn: {},
    tk: '',
    tab: 'scheda',
    fear: false,
    insp: false,
    notes: '',
    purse: [0, 0, 0, 0],
    log: [],
    restAt: 0,
    restBonus: false
  });
  let S = DEF();
  try {
    const j = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (j && typeof j === 'object') S = Object.assign(S, j);
  } catch (e) {}
  function fix() {
    const d = DEF();
    ['res', 'slots', 'fx', 'cond'].forEach(k => {
      if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {};
    });
    if (!Array.isArray(S.ds) || S.ds.length !== 2) S.ds = [0, 0];
    if (!Array.isArray(S.purse) || S.purse.length !== 4) S.purse = [0, 0, 0, 0];
    if (!Array.isArray(S.log)) S.log = [];
    if ([3, 4, 5].indexOf(S.L) < 0) S.L = 3;
    if (TABS.indexOf(S.tab) < 0) S.tab = 'scheda';
    ['thp', 'hd', 'exh', 'stress', 'round'].forEach(k => {
      if (typeof S[k] !== 'number' || isNaN(S[k])) S[k] = d[k];
    });
    S.stress = Math.max(0, Math.floor(S.stress));
    if (typeof S.conc !== 'string') S.conc = '';
    for (const id in S.fx) {
      if (!FX[id] || !S.fx[id] || typeof S.fx[id] !== 'object') delete S.fx[id];
    }
    S.v = 2;
  }
  fix();
  const persist = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
    } catch (e) {}
    try {
      if (window.__ecoPush) window.__ecoPush();
    } catch (e) {}
  };
  let svT;
  const save = () => {
    clearTimeout(svT);
    svT = setTimeout(persist, 150);
  };
  addEventListener('pagehide', persist);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) persist();
  });
  const U = [];
  const commit = () => {
    U.push(JSON.stringify(S));
    if (U.length > 40) U.shift();
  };

  /* ================= derivati ================= */
  let D = {};
  const on = id => !!S.fx[id];
  function act() {
    const o = [];
    for (const id in S.fx) {
      if (FX[id]) o.push(Object.assign({id: id}, FX[id], S.fx[id]));
    }
    return o;
  }
  const cond = c => !!S.cond[c] && !(c === 'Spaventato' && on('hero'));
  /* ================= le scelte dei livelli ================= */
  const B = C.build || {pts: {}, def: {}};
  const FEAT = {};
  (typeof FEATS !== 'undefined' ? FEATS : []).forEach(f => {
    FEAT[f.id] = f;
  });
  const INV = {};
  (typeof INVS !== 'undefined' ? INVS : []).forEach(f => {
    INV[f.id] = f;
  });
  let CHX = null; // le scelte in prova durante il passaggio di livello
  const chAt = L => (CHX && CHX.L === L ? CHX.c : (S.ch && S.ch[L]) || (B.def && B.def[L]) || null);
  function choices(L) {
    const out = [];
    for (let l = 4; l <= L; l++) {
      const c = chAt(l);
      if (c) out.push([l, c]);
    }
    return out;
  }
  const featAb = (f, c) => (f && f.ab ? (f.ab.length === 1 ? f.ab[0] : c && c.ab) : null);
  function derive() {
    const L = S.L,
      pb = L >= 5 ? 3 : 2,
      a = Object.assign({}, C.abil(3)),
      m = {},
      CH = choices(L),
      feats = (C.feats3 || []).slice(),
      inv = new Set(C.inv3 || []);
    CH.forEach(([l, c]) => {
      if (c.asi) for (const k in c.asi) if (a[k] != null) a[k] = Math.min(20, a[k] + c.asi[k]);
      if (c.feat) {
        feats.push(c.feat);
        const k = featAb(FEAT[c.feat], c);
        if (k && a[k] != null) a[k] = Math.min(20, a[k] + 1);
      }
      (c.inv || []).forEach(x => inv.add(x));
      if (c.invSwap && c.invSwap.out && c.invSwap.in) {
        inv.delete(c.invSwap.out);
        inv.add(c.invSwap.in);
      }
    });
    AB.forEach(x => {
      m[x[0]] = mod(a[x[0]]);
    });
    const FF = feats.map(id => FEAT[id]).filter(Boolean),
      fxs = k => FF.reduce((t, f) => t + (f.fx && typeof f.fx[k] === 'number' ? f.fx[k] : 0), 0);
    D = {L: L, pb: pb, a: a, m: m, fx: S.fx, feats: feats, inv: inv, CH: CH};
    D.hasF = id => feats.indexOf(id) >= 0;
    D.hasI = id => inv.has(id);
    D.saves = C.saves.slice();
    D.skills = C.skills.slice();
    D.exp = (C.exp || []).slice();
    CH.forEach(([l, c]) => {
      const f = c.feat && FEAT[c.feat],
        pk = c.pick || {};
      if (f && f.fx && f.fx.saveAb && c.ab && D.saves.indexOf(c.ab) < 0) D.saves.push(c.ab);
      (pk.sk || []).forEach(x => {
        if (D.skills.indexOf(x) < 0) D.skills.push(x);
      });
      (pk.exp || []).forEach(x => {
        if (D.exp.indexOf(x) < 0) D.exp.push(x);
      });
    });
    [...inv].forEach(id => {
      const f = INV[id];
      ((f && f.fx && f.fx.sk) || []).forEach(x => {
        if (D.skills.indexOf(x) < 0) D.skills.push(x);
      });
    });
    {
      const cf = FF.concat([...inv].map(id => INV[id])).find(f => f && f.fx && f.fx.conc);
      D.concAdv = cf ? cf.n : '';
    }
    D.ini = m.des + fxs('ini');
    D.spB = C.speed + fxs('spd');
    D.ppB = fxs('pp');
    D.dc = C.cast ? 8 + pb + m[C.cast] : 0;
    D.sa = C.cast ? pb + m[C.cast] : 0;
    D.pp = 10 + m.sag + (D.skills.indexOf('Percezione') >= 0 ? pb * (D.exp.indexOf('Percezione') >= 0 ? 2 : 1) : 0) + D.ppB;
    D.base = C.hd + (L - 1) * (C.hd / 2 + 1) + L * m.cos + fxs('hpL') * L;
    let hb = 0;
    act().forEach(f => {
      if (f.hp) hb += f.hp(f.lv);
    });
    D.hpMax = D.base + hb;
    if (S.exh >= 4) D.hpMax = Math.floor(D.hpMax / 2);
    D.slots = C.slots(L).map(s => Object.assign({n: `${s.lv}° livello`, rest: 'long'}, s));
    D.spl = spellsAt(L, CH, FF);
    D.hasS = n => D.spl.some(x => x.n === n);
    D.res = C.resources(L, m, pb, D);
    FF.forEach(f =>
      ((f.fx && f.fx.res) || []).forEach(r => {
        if (!D.res.some(x => x.id === r.id)) D.res.push(Object.assign({}, r, {max: typeof r.max === 'function' ? r.max(D) : r.max}));
      })
    );
    [...inv].forEach(id => {
      const f = INV[id];
      ((f && f.fx && f.fx.res) || []).forEach(r => {
        if (!D.res.some(x => x.id === r.id)) D.res.push(Object.assign({}, r));
      });
    });
    D.atk = C.attacks(D);
    const fxac = act().filter(f => f.ac);
    D.acParts = C.ac(D)
      .concat(CH.some(([l, c]) => c.feat === 'iniziatoCombattimento' && c.pick && c.pick.opt === 'Difesa') ? [['Stile Difesa', 1]] : [])
      .concat(fxac.map(f => [f.n, f.ac]));
    D.ac = D.acParts.reduce((s, p) => s + p[1], 0);
    D.acUp = fxac.length > 0;
    const stop = STOP.filter(c => S.cond[c]).map(c => c.toLowerCase());
    if (S.exh >= 5) stop.push('indebolimento');
    D.speed = stop.length ? 0 : S.exh >= 2 ? D.spB / 2 : D.spB;
    D.spWhy = stop.length ? stop.join(', ') : S.exh >= 2 ? 'indebolimento' : '';
    if (S.hp == null || typeof S.hp !== 'number' || isNaN(S.hp)) S.hp = D.hpMax;
    if (S.hp > D.hpMax) S.hp = D.hpMax;
    if (S.hp < 0) S.hp = 0;
  }
  const usedSlot = sl => Math.min(S.slots[sl.id] || 0, sl.max);
  const usedRes = r => Math.min(S.res[r.id] || 0, r.max);
  const SPL = () => D.spl || [];
  const FXN = {
    Benedizione: 'bless',
    'Scudo della Fede': 'sof',
    Aiuto: 'aid',
    Guida: 'guide',
    Eroismo: 'hero',
    Invisibilità: 'invis',
    Santuario: 'sanct',
    Sortilegio: 'hex'
  };
  const durR = d =>
    /^1 round/.test(d)
      ? 1
      : /^1 minuto/.test(d)
        ? 10
        : /^10 minuti/.test(d)
          ? 100
          : /^1 ora/.test(d)
            ? 600
            : /^8 ore/.test(d)
              ? 4800
              : null;
  // un incantesimo dell'archivio comune, nella forma delle schede
  const LIBSP = {};
  (typeof SPX !== 'undefined' ? SPX : []).forEach(x => {
    const [n, lv, ls, fl, time, range, dur, comp, ro, d, ro2, src] = x;
    const o = {n, lv, lists: ls, time, range, dur, comp, role: ro.split(' '), src: src || 'PHB', lib: 1};
    if (/C/.test(fl)) {
      o.conc = 1;
      o.r = durR(dur);
    }
    if (/R/.test(fl)) o.rit = 1;
    if (/H/.test(fl)) o.harm = 1;
    if (/G/.test(fl)) o.heal = 1;
    if (FXN[n] && FX[FXN[n]]) o.fx = FXN[n];
    const md = D => D.m[C.cast] || 0;
    o.d = D =>
      String(d)
        .replace(/\{CD\}/g, D.dc)
        .replace(/\{M\}/g, md(D));
    if (ro2) {
      const q = ro2.split(':');
      if (q[0] === 'cant') o.rolls = D => [{t: q[2], k: 'dmg', e: (D.L >= 5 ? 2 : 1) + q[1].slice(1)}];
      else if (q[0] === 'dmg')
        o.rolls = (D, l) => {
          const up = q[3] && l > lv ? q[3].replace(/^(\d+)/, k => String(+k * (l - lv))) : '';
          return [{t: q[2], k: 'dmg', e: q[1].replace('M', md(D)) + (up ? `+${up}` : '')}];
        };
      else if (q[0] === 'heal')
        o.rolls = (D, l) => {
          const up = q[2] && l > lv ? q[2].replace(/^(\d+)/, k => String(+k * (l - lv))) : '';
          return [{t: 'cura', k: 'heal', e: q[1].replace('M', md(D) + (C.healPlus ? C.healPlus(D) : 0)) + (up ? `+${up}` : '')}];
        };
    }
    LIBSP[n] = o;
  });
  const lookSp = n => C.spells.find(x => x.n === n) || LIBSP[n];
  const maxSlot = L => {
    const l = C.slots(L).map(x => x.lv);
    return l.length ? Math.max(...l) : 0;
  };
  function prepDefault(L) {
    return C.spells.filter(x => x.prep && (x.from || 1) <= L && (x.to || 20) >= L).map(x => x.n);
  }
  function prepNow(L) {
    const mx = maxSlot(L),
      cur = S.prep && S.prep.length ? S.prep : prepDefault(L);
    return cur.filter(n => {
      const x = lookSp(n);
      return x && x.lv <= mx;
    });
  }
  function spellsAt(L, CH, FF) {
    const inLv = x => (x.from || 1) <= L && (x.to || 20) >= L,
      known = [],
      gone = new Set();
    CH.forEach(([l, c]) => {
      (c.cant || []).forEach(n => known.push(n));
      (c.sp || []).forEach(n => known.push(n));
      if (c.swap && c.swap.out && c.swap.in) {
        gone.add(c.swap.out);
        known.push(c.swap.in);
      }
    });
    FF.forEach(f => ((f.fx && f.fx.spells) || []).forEach(n => known.push(n)));
    const base = C.spells.filter(x => !x.opt && !x.prep && inLv(x)),
      prep = B.prep ? prepNow(L) : [];
    const out = base.concat(known.concat(prep).map(lookSp).filter(Boolean)).filter(x => !gone.has(x.n));
    return out.filter((x, i) => out.findIndex(y => y.n === x.n) === i);
  }
  const spell = n => SPL().find(x => x.n === n);
  const featOk = x => (x.from || 1) <= D.L && (x.to || 20) >= D.L && (!x.feat || D.hasF(x.feat)) && (!x.inv || D.hasI(x.inv));
  const feat = n => C.features.find(x => x.n === n && featOk(x));
  // i privilegi: quelli della scheda più quelli che vengono dalle scelte dei livelli
  function featList() {
    const SRCN = typeof SRC !== 'undefined' ? SRC : {};
    const f = C.features.filter(featOk).map(x => {
      if (!x.feat) return x;
      const e = D.CH.find(([l, c]) => c.feat === x.feat);
      if (!e) return x;
      const k = featAb(FEAT[x.feat], e[1]);
      return Object.assign({}, x, {src: `${e[0]}° livello` + (k ? ` · ${ABN[k]} +1` : '')});
    });
    D.CH.forEach(([l, c]) => {
      if (c.asi) {
        const t = Object.keys(c.asi)
          .filter(k => c.asi[k])
          .map(k => `${ABN[k]} +${c.asi[k]}`)
          .join(', ');
        f.push({cat: 'Talenti', n: 'Aumento dei punteggi', src: `${l}° livello`, d: `${t}.`});
      }
      if (c.feat && !C.features.some(x => x.feat === c.feat)) {
        const F = FEAT[c.feat];
        if (F) {
          const k = featAb(F, c),
            pk = c.pick || {},
            ex = [];
          if (k) ex.push(`${ABN[k]} +1`);
          if (pk.opt) ex.push(pk.opt);
          if (pk.sk && pk.sk.length) ex.push(`competenza: ${pk.sk.join(', ')}`);
          if (pk.exp && pk.exp.length) ex.push(`maestria: ${pk.exp.join(', ')}`);
          if (pk.txt) ex.push(pk.txt);
          f.push({
            cat: 'Talenti',
            n: F.n,
            src: `${l}° livello · ${SRCN[F.src] || F.src}`,
            d: F.d + (ex.length ? `\n<b>La tua scelta:</b> ${esc(ex.join(' · '))}` : '')
          });
        }
      }
    });
    [...D.inv].forEach(id => {
      if (C.features.some(x => x.inv === id)) return;
      const I = INV[id];
      if (I) f.push({cat: 'Patto e suppliche', n: I.n, src: 'Supplica', d: I.d});
    });
    return f;
  }
  const baseLv = sp => (sp.lv ? (C.pact && !sp.g ? D.slots[0].lv : sp.lv) : 0);
  const conB = () => D.m.cos + (D.saves.indexOf('cos') >= 0 ? D.pb : 0);

  /* le figure delle caratteristiche, in filigrana dietro i numeri */
  const ABI = {for: `__I_FOR__`, des: `__I_DES__`, cos: `__I_COS__`, int: `__I_INT__`, sag: `__I_SAG__`, car: `__I_CAR__`};
  /* ================= dadi ================= */
  function rollE(expr, o) {
    o = o || {};
    let tot = 0;
    const out = [],
      ds = [];
    const terms =
      String(expr)
        .replace(/−/g, '-')
        .replace(/\s/g, '')
        .match(/[+-]?[^+-]+/g) || [];
    terms.forEach(p => {
      const neg = p[0] === '-',
        q = p.replace(/^[+-]/, ''),
        mm = q.match(/^(\d*)d(\d+)$/i);
      if (mm) {
        let n = +mm[1] || 1;
        const f = +mm[2];
        if (o.crit) n *= 2;
        const rs = [],
          tx = [];
        for (let i = 0; i < n; i++) {
          let r = rnd(f);
          if (o.gwf && r <= 2) {
            const r2 = rnd(f);
            tx.push(`${r}↻${r2}`);
            r = r2;
          } else tx.push(String(r));
          rs.push(r);
          ds.push([f, r]);
        }
        const s = rs.reduce((x, y) => x + y, 0);
        tot += neg ? -s : s;
        out.push((out.length || neg ? (neg ? '−' : '+') : '') + (rs.length > 1 || out.length ? `(${tx.join('+')})` : tx[0]));
      } else {
        const v = +q || 0;
        if (v) {
          tot += neg ? -v : v;
          out.push((neg ? '−' : '+') + v);
        }
      }
    });
    return {tot: tot, txt: out.join(' '), ds: ds};
  }
  // i dadi usciti, in breve, per lo schermo del tavolo: «20:15,20:7x,4:3»; x: scartato dal vantaggio, k: era già uscito (tiro corretto)
  const ddTxt = l => l.map(x => `${x[0]}:${x[1]}${x[2] || ''}`).join(',');
  const d20ds = (r, kp) => {
    const a = r.r[0],
      b = r.r[1],
      k = n => (kp && kp[n] != null ? 'k' : '');
    return r.dd.length < 2
      ? [[20, a, k(0)]]
      : [
          [20, a, (r.k === a ? '' : 'x') + k(0)],
          [20, b, (r.k === a ? 'x' : '') + k(1)]
        ];
  };
  // kp: i due d20 già usciti. Chi si ricorda del vantaggio dopo aver tirato tiene il primo dado e aggiunge il secondo, non ritira tutto
  function d20(md, kp) {
    const a = (kp && kp[0]) || rnd(20);
    if (!md) return {k: a, txt: String(a), dd: [a], r: [a, kp && kp[1]]};
    const b = (kp && kp[1]) || rnd(20),
      k = md === 'adv' ? Math.max(a, b) : Math.min(a, b);
    return {k: k, txt: `[${a} · ${b}]`, dd: [a, b, k], r: [a, b]};
  }
  function ctx(k, ab, sk) {
    const adv = [],
      dis = [],
      dice = [];
    let fail = '';
    const fr = cond('Spaventato');
    if (k === 'atk') {
      if (cond('Accecato')) dis.push('accecato');
      if (cond('Avvelenato')) dis.push('avvelenato');
      if (fr) dis.push('spaventato');
      if (cond('Prono')) dis.push('prono');
      if (cond('Trattenuto')) dis.push('trattenuto');
      if (S.exh >= 3) dis.push('indebolimento');
      if (cond('Invisibile')) adv.push('invisibile');
      act().forEach(f => {
        if (f.adv === 'atk' && (!f.advIf || on(f.advIf))) adv.push(f.n.toLowerCase());
        if (f.atk) dice.push([f.atk, f.n, f.id]);
      });
    } else if (k === 'check' || k === 'init') {
      if (cond('Avvelenato')) dis.push('avvelenato');
      if (fr) dis.push('spaventato');
      if (S.exh >= 1) dis.push('indebolimento');
      if (sk && C.skillDis && C.skillDis[sk]) dis.push(C.skillDis[sk]);
      act().forEach(f => {
        if (f.check) dice.push([f.check, f.n, f.id]);
      });
    } else {
      if (S.exh >= 3) dis.push('indebolimento');
      if ((ab === 'for' || ab === 'des') && NOSTRDEX.some(c => S.cond[c])) fail = 'fallito in automatico';
      if (ab === 'des' && cond('Trattenuto')) dis.push('trattenuto');
      if (k === 'conc' && D.concAdv) adv.push(D.concAdv);
      act().forEach(f => {
        if (f.save) dice.push([f.save, f.n, f.id]);
      });
    }
    return {adv: adv, dis: dis, dice: dice, fail: fail};
  }
  function pickMode(force, c) {
    if (force === 'none') return '';
    if (force) return force;
    if (c.adv.length && !c.dis.length) return 'adv';
    if (c.dis.length && !c.adv.length) return 'dis';
    return '';
  }
  function whyTxt(force, md, c) {
    if (force === 'none') return '';
    if (force) return md === 'adv' ? 'vantaggio' : 'svantaggio';
    if (md === 'adv') return `vantaggio: ${c.adv.join(', ')}`;
    if (md === 'dis') return `svantaggio: ${c.dis.join(', ')}`;
    if (c.adv.length && c.dis.length) return 'vantaggio e svantaggio si annullano';
    return '';
  }
  const modeBtns = md => [
    {t: 'Normale', a: 'mode', v: 'none', on: !md},
    {t: 'Vantaggio', a: 'mode', v: 'adv', on: md === 'adv'},
    {t: 'Svantaggio', a: 'mode', v: 'dis', on: md === 'dis'}
  ];
  function logRoll(l, v, d, re) {
    if (re && S.log[0] && S.log[0].l === String(l)) S.log.shift();
    S.log.unshift({
      t: Date.now(),
      l: String(l),
      v: String(v),
      d: String(d || '')
        .replace(/<br>/g, ' · ')
        .replace(/<[^>]+>/g, '')
    });
    if (S.log.length > 25) S.log.length = 25;
    save();
    const lc = $('#logc');
    if (lc) lc.innerHTML = logHtml();
  }

  /* ================= i dadi che rotolano =================
   Se il dispositivo li ha (dadipg.js), risultato, effetti e scheda aspettano che si fermino. I conti sono già fatti e salvati: si ritarda solo quello che si vede */
  let rot = null;
  const CODA = [];
  function fermi() {
    rot = null;
    CODA.splice(0).forEach(f => {
      try {
        f();
      } catch (x) {
        oops(x, 'dadi');
      }
    });
  }
  function rolla(dd) {
    if (rot) fermi();
    let p = null;
    try {
      p = dd && window.__ecoDadi ? window.__ecoDadi(dd, C.id) : null;
    } catch (x) {}
    if (!p) return;
    rot = p;
    hideToast();
    p.then(() => {
      if (rot === p) fermi();
    });
  }

  /* ================= toast ================= */
  let tT = 0,
    last = null;
  function say(o) {
    if (rot) {
      CODA.push(() => say(Object.assign({}, o, {fermo: 1})));
      return;
    }
    const el = $('#toast');
    const rows = (o.rows || [])
      .map(r => {
        const big = r.anim ? `<b data-n="${esc(r.big)}">${r.big}</b>` : `<b>${r.big}</b>`;
        const rt =
          r.rt != null
            ? '<span class="rt"><b' + (r.anim ? ` data-n="${esc(r.rt)}"` : '') + `>${r.rt}</b><small>${r.rs || ''}</small></span>`
            : '';
        return (
          '<div class="tr' +
          (r.cls ? ` ${r.cls}` : '') +
          (r.sm ? ' sm' : '') +
          (r.anim ? ' nw' : '') +
          `">${big}<span class="l">${r.l}` +
          (r.s ? `<small>${r.s}</small>` : '') +
          `</span>${rt}</div>`
        );
      })
      .join('');
    const foot = o.foot ? `<div class="tf">${o.foot}</div>` : '';
    const btns = (o.btns || []).length
      ? '<div class="tb">' +
        o.btns
          .map(
            b =>
              '<button class="' +
              (b.on ? 'on ' : '') +
              `${b.cls || ''}" data-a="${b.a}" data-v="` +
              esc(b.v == null ? '' : b.v) +
              `">${b.t}</button>`
          )
          .join('') +
        '</div>'
      : '';
    el.innerHTML = rows + foot + btns;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('on', 'pop');
    el.scrollTop = 0;
    if (o.fermo) el.querySelectorAll('[data-n]').forEach(e => e.removeAttribute('data-n'));
    else animNums(el);
    try {
      sxSay(el);
    } catch (e) {}
    clearTimeout(tT);
    tT = setTimeout(hideToast, o.ms || (o.btns && o.btns.length ? 8000 : 3800));
  }
  function hideToast() {
    clearTimeout(tT);
    $('#toast').classList.remove('on');
  }
  function animNums(root) {
    const els = Array.prototype.slice.call(root.querySelectorAll('[data-n]'));
    if (!els.length) return;
    if (still) {
      els.forEach(e => {
        e.textContent = e.dataset.n;
      });
      return;
    }
    const t0 = performance.now();
    const step = t => {
      const done = t - t0 > 520;
      els.forEach(e => {
        const f = e.dataset.n,
          n = parseInt(String(f).replace('−', '-'), 10);
        e.textContent = done || isNaN(n) || /[^\d−-]/.test(f) ? f : String(1 + Math.floor(Math.random() * Math.max(20, Math.abs(n))));
      });
      if (!done) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ================= tiri ================= */
  function test(spec) {
    const c = ctx(spec.k, spec.ab, spec.sk);
    last = {kind: 'test', spec: spec};
    const rq = spec.rq,
      rqT = (v, f) =>
        !rq || !rq.dmg || !rq.dc
          ? ''
          : v >= rq.dc && !f
            ? rq.half
              ? `<br><b>riuscito: metà danni, −${Math.floor(rq.dmg / 2)} PF</b>`
              : '<br><b>riuscito: nessun danno</b>'
            : `<br><b>fallito: −${rq.dmg} PF</b>`;
    if (c.fail) {
      say({rows: [{big: '✕', cls: 'lo', l: spec.l, s: c.fail + rqT(0, 1)}]});
      logRoll(spec.l, '✕', c.fail);
      emit('roll', {k: spec.k, label: spec.l, total: 0, nat: null, crit: false, fail: 1, dice: null});
      return;
    }
    const kp = spec.kp,
      md = pickMode(spec.force, c),
      r = spec.nat ? {k: spec.nat, txt: `${spec.nat} col dado vero`} : d20(md, kp && kp.r);
    let tot = r.k + spec.b;
    const bits = [`d20${sg(spec.b)} → ${r.txt} ${sg(spec.b)}`];
    let guide = false;
    const xd = kp
      ? kp.x
      : c.dice.map(x => {
          const y = rollE(x[0]);
          return {n: x[1], id: x[2], v: y.tot, ds: y.ds};
        });
    xd.forEach(x => {
      tot += x.v;
      bits.push(`${x.n} +${x.v}`);
      if (x.id === 'guide') guide = true;
    });
    last.kp = {r: r.r, x: xd};
    const w = whyTxt(spec.force, md, c);
    const row = {
      big: tot,
      cls: r.k === 20 ? 'hi' : r.k === 1 ? 'lo' : '',
      l: spec.l,
      s: bits.join(' · ') + (w ? `<br>${w}` : '') + (guide ? '<br>Guida usata' : '') + rqT(tot),
      anim: 1
    };
    const out = {rows: [row], btns: spec.nat ? [] : modeBtns(md)},
      dd = spec.nat ? '' : ddTxt(d20ds(r, kp && kp.r).concat(...xd.map(x => x.ds.map(y => [y[0], y[1], kp ? 'k' : '']))));
    rolla(dd);
    if (guide) delete S.fx.guide;
    if (spec.k === 'death') deathResolve(r.k, tot, out);
    else if (spec.k === 'conc') concResolve(tot, spec.dc, out);
    else if (guide) soft();
    say(out);
    logRoll(spec.l, tot, bits.join(' · '), !!kp);
    emit('roll', {
      k: spec.k,
      label: spec.l,
      total: tot,
      nat: r.k,
      crit: false,
      re: kp ? 1 : 0,
      real: spec.nat ? 1 : 0,
      dd: dd,
      dice: r.dd ? [r.dd] : spec.nat === 20 || spec.nat === 1 ? [[spec.nat]] : null
    });
  }
  function deathResolve(nat, tot, out) {
    commit();
    let m;
    if (nat === 20) {
      healSelf(1);
      m = 'torni a 1 punto ferita';
    } else if (nat === 1) {
      S.ds[1] = Math.min(3, S.ds[1] + 2);
      m = 'due fallimenti';
    } else if (tot >= 10) {
      S.ds[0] = Math.min(3, S.ds[0] + 1);
      m = 'successo';
    } else {
      S.ds[1] = Math.min(3, S.ds[1] + 1);
      m = 'fallimento';
    }
    if (S.ds[1] >= 3) m = 'tre fallimenti: la morte';
    else if (S.ds[0] >= 3) {
      S.stable = true;
      S.ds = [0, 0];
      m = 'stabile';
    }
    out.rows[0].s += `<br><b>${m}</b>`;
    out.btns = [{t: 'Annulla', a: 'undo'}];
    soft();
  }
  function concResolve(tot, dc, out) {
    out.btns = [];
    if (tot >= dc) {
      out.rows[0].s += `<br><b>CD ${dc}: mantenuta</b>`;
      return;
    }
    commit();
    const n = endConc();
    out.rows[0].cls = 'lo';
    out.rows[0].s += `<br><b>CD ${dc}: ${n} si interrompe</b>`;
    out.btns = [{t: 'Annulla', a: 'undo'}];
    soft();
  }
  function rawRoll(e, l, o) {
    o = o || {};
    const x = rollE(e, {crit: o.crit, gwf: o.gwf});
    last = {kind: 'raw', e: e, l: l, gwf: o.gwf};
    rolla(ddTxt(x.ds));
    say({
      rows: [
        {
          big: x.tot,
          cls: o.cls || '',
          l: l + (o.crit ? ' · critico' : ''),
          s: ex(e) + (o.crit ? ' (dadi ×2)' : '') + ' → ' + x.txt,
          anim: 1
        }
      ],
      btns: o.crit || o.nocrit ? [] : [{t: 'Critico', a: 'rawcrit'}]
    });
    logRoll(l, x.tot, `${ex(e)} → ${x.txt}`);
    emit('roll', {k: 'raw', label: l, total: x.tot, dd: ddTxt(x.ds)});
  }
  function dmgSave(n, t, e, save, half) {
    breakOn('harm');
    const x = rollE(e);
    last = {kind: 'raw', e: e, l: n};
    rolla(ddTxt(x.ds));
    say({
      rows: [
        {
          big: x.tot,
          l: `${n} · ${t}`,
          s:
            `${ex(e)} → ${x.txt}<br>TS ${save} CD ${D.dc}` +
            (half ? ` · se lo supera: ${Math.floor(x.tot / 2)}` : ' · nessun danno se lo supera'),
          anim: 1
        }
      ]
    });
    logRoll(n, x.tot, t);
    emit('roll', {k: 'dmg', label: n, total: x.tot, dd: ddTxt(x.ds)});
  }

  /* attacchi con danni nello stesso tiro */
  function attack(a, force, nn) {
    const kp = force && last && last.kind === 'atk' && last.a0 === a ? last.beams : null;
    if (kp) S.mark = last.markWas;
    const a0 = a;
    const markWas = S.mark;
    const c = ctx('atk'),
      md = pickMode(force, c),
      w = whyTxt(force, md, c);
    if (a.heavy && on('gwm')) a = Object.assign({}, a, {hit: a.hit - 5, dmg: `${a.dmg}+10`, pw: 1});
    const n = nn || a.beams || 1,
      hexOn = !!(a.hex && on('hex')),
      markOk = !!(a.mark && (!S.round || S.mark !== S.round));
    const beams = [];
    let given = false;
    for (let i = 0; i < n; i++) {
      const kb = kp && kp[i],
        r = d20(md, kb && kb.r);
      let tot = r.k + a.hit;
      const bits = [`d20${sg(a.hit)} → ${r.txt} ${sg(a.hit)}`];
      const xd = kb
        ? kb.x
        : c.dice.map(x => {
            const y = rollE(x[0]);
            return {n: x[1], v: y.tot, ds: y.ds};
          });
      xd.forEach(x => {
        tot += x.v;
        bits.push(`${x.n} +${x.v}`);
      });
      const b = {
        tot: tot,
        nat: r.k,
        crit: r.k === 20,
        dd: r.dd,
        r: r.r,
        x: xd,
        ds: d20ds(r, kb && kb.r).concat(...xd.map(x => x.ds.map(y => [y[0], y[1], kb ? 'k' : ''])))
      };
      if (C.calc && S.tacSet) {
        b.hit = r.k === 20 || (r.k !== 1 && tot >= S.tac);
        bits.push((b.hit ? 'colpisce' : 'manca') + ` la CA ${S.tac}`);
      }
      b.bits = bits.join(' · ');
      // stessi danni di prima, se il critico non è cambiato
      if (kb && !!kb.crit === b.crit && kb.pw === !!a.pw) {
        b.dt = kb.dt;
        b.dtxt = kb.dtxt;
        b.parts = kb.parts;
        b.mark = kb.mark;
        b.dds = kb.dds;
      } else beamDmg(a, b, hexOn, markOk && !given);
      b.pw = !!a.pw;
      if (b.mark) given = true;
      beams.push(b);
    }
    if (given && S.round) S.mark = S.round;
    rolla(
      ddTxt(
        [].concat(
          ...beams.map((b, i) =>
            b.ds.concat(b.hit === false ? [] : (b.dds || []).map(y => (kp && kp[i] && kp[i].dds === b.dds ? [y[0], y[1], 'k'] : y)))
          )
        )
      )
    );
    const br = breakOn('atk');
    const gw = [];
    if (a.pw) gw.push('colpo potente −5/+10');
    if (a.heavy && beams.some(b => b.crit)) gw.push('attacco bonus: Maestro delle Armi Possenti');
    last = {
      kind: 'atk',
      a: a,
      a0: a0,
      n: nn,
      force: force,
      md: md,
      w: [w]
        .concat(gw)
        .concat(br.map(x => `${x} termina`))
        .filter(Boolean)
        .join(' · '),
      beams: beams,
      extra: [],
      markWas: markWas,
      hexOn: hexOn
    };
    sayAtk(true);
    logRoll(a.n, beams.map(b => b.tot).join(' · '), beams.map(b => `danni ${b.dt}`).join(' · '), !!kp);
    emit('roll', {
      k: 'atk',
      label: a.n,
      total: beams[0].tot,
      nat: beams[0].nat,
      crit: beams.some(b => b.crit),
      hit: beams.some(b => b.hit !== false),
      re: kp ? 1 : 0,
      dd: ddTxt([].concat(...beams.map(b => b.ds))),
      parts: atkParts(),
      pd: atkDs(),
      beams: a.beams ? 1 : 0,
      dmg: beams.reduce((t, b) => t + (b.hit === false ? 0 : +b.dt || 0), 0),
      dice: beams.map(b => b.dd)
    });
  }
  // i danni di ogni colpo (null se ha mancato), e quando cambiano: punizioni, critico segnato a mano
  const atkParts = () => last.beams.map(b => (b.hit === false ? null : Math.max(0, +b.dt || 0)));
  const atkDs = () => last.beams.map(b => (b.hit === false ? '' : ddTxt(b.dds || [])));
  const atkUp = () =>
    emit('atkup', {
      label: last.a.n,
      parts: atkParts(),
      pd: atkDs(),
      xd: ddTxt([].concat(...last.extra.map(x => x.ds || []))),
      extra: last.extra.reduce((s, x) => s + (+x.big || 0), 0)
    });
  function beamDmg(a, b, hexOn, mark) {
    const x = rollE(a.dmg, {crit: b.crit, gwf: a.gwf});
    b.dt = x.tot;
    b.dtxt = ex(a.dmg) + (b.crit ? ' critico' : '') + ' → ' + x.txt;
    b.parts = [`${a.type} ${x.tot}`];
    b.dds = x.ds;
    if (hexOn) {
      const h = rollE('1d6', {crit: b.crit});
      b.dt += h.tot;
      b.parts.push(`necrotici ${h.tot}`);
      b.dds = b.dds.concat(h.ds);
    }
    if (mark) {
      b.dt += D.pb;
      b.parts.push(`psichici ${D.pb}`);
      b.mark = true;
    }
    b.dt = Math.max(0, b.dt);
  }
  function sayAtk(fresh) {
    const L = last;
    const rows = L.beams.map((b, i) => ({
      big: b.tot,
      cls: b.nat === 20 ? 'hi' : b.nat === 1 ? 'lo' : '',
      l: L.a.n + (L.beams.length > 1 ? (L.a.beams ? ' · raggio ' : ' · colpo ') + (i + 1) : ''),
      s: `${b.bits}<br>danni ${b.dtxt}` + (i === 0 && L.w ? `<br>${L.w}` : ''),
      rt: b.hit === false ? '—' : b.dt,
      rs: b.hit === false ? 'mancato' : b.parts.join(' · '),
      anim: fresh ? 1 : 0
    }));
    L.extra.forEach(x => rows.push(x));
    let foot = '';
    const hitSum = L.beams.reduce((s, b) => s + (b.hit === false ? 0 : b.dt), 0);
    if (L.extra.length) foot = '<span>Totale danni</span><span>' + (hitSum + L.extra.reduce((s, x) => s + (+x.big || 0), 0)) + '</span>';
    else if (L.beams.length > 1 && L.beams.some(b => b.hit != null)) foot = `<span>A segno</span><span>${hitSum}</span>`;
    let btns = [];
    if (!L.extra.length) {
      btns = modeBtns(L.md);
      if (!L.beams.some(b => b.crit)) btns.push({t: 'Critico', a: 'crit'});
    }
    if (L.a.smite && !L.smited) {
      D.slots.forEach(sl => {
        if (usedSlot(sl) < sl.max) btns.push({t: `Punizione ${sl.lv}° · ${smiteE(sl.lv)}`, a: 'smite', v: sl.lv, cls: 'acc'});
      });
    }
    if (L.a.smite && on('wrath') && !S.fx.wrath.done && !L.wrathed) btns.push({t: 'Punizione Collerica · 1d6', a: 'wrath', cls: 'acc'});
    if (L.a.heavy) btns.push({t: 'Attacco bonus', a: 'atkb', cls: 'acc'});
    if (L.extra.length) btns.push({t: 'Annulla', a: 'undo'});
    say({rows: rows, foot: foot, btns: btns, ms: 10000});
    L.extra.forEach(x => {
      x.anim = 0;
    });
  }
  const smiteE = lv => `${Math.min(5, +lv + 1)}d8` + (on('undead') ? '+1d8' : '');

  /* ================= effetti, concentrazione ================= */
  function endConc() {
    const n = S.conc;
    if (!n) return '';
    S.conc = '';
    S.concR = null;
    for (const id in S.fx) {
      if (S.fx[id].own && S.fx[id].conc) delete S.fx[id];
    }
    return n;
  }
  function breakOn(k) {
    const ended = [];
    if (S.fx.invis) {
      if (S.fx.invis.own && S.fx.invis.conc && S.conc === 'Invisibilità') {
        S.conc = '';
        S.concR = null;
      }
      delete S.fx.invis;
      ended.push('Invisibilità');
    }
    if (S.fx.sanct && (k === 'atk' || k === 'harm')) {
      delete S.fx.sanct;
      ended.push('Santuario');
    }
    if (ended.length) soft();
    return ended;
  }
  function incapEnd(notes) {
    const n = endConc();
    if (n) notes.push(`concentrazione persa: ${n}`);
    for (const id in S.fx) {
      if (FX[id] && FX[id].incap) {
        delete S.fx[id];
        notes.push(`${FX[id].n} termina`);
      }
    }
  }
  function healSelf(n) {
    const was = S.hp;
    S.hp = Math.min(D.hpMax, S.hp + n);
    if (was <= 0 && S.hp > 0) {
      S.ds = [0, 0];
      S.stable = false;
      if (S.ko) {
        delete S.cond['Privo di sensi'];
        S.ko = false;
      }
    }
  }
  function damage(n) {
    const notes = [];
    const wasZero = S.hp <= 0;
    const agath = on('aoa') && S.thp > 0;
    let rest = n;
    if (S.thp) {
      const a = Math.min(S.thp, rest);
      S.thp -= a;
      rest -= a;
      if (a) notes.push(`${a} assorbiti dai temporanei`);
    }
    if (agath) {
      notes.push(`Armatura di Agathys: ${5 * (S.fx.aoa.lv || 1)} danni da freddo a chi ti ha colpito in mischia`);
      if (S.thp <= 0) {
        delete S.fx.aoa;
        notes.push('l’armatura si dissolve');
      }
    }
    if (wasZero) {
      if (n > 0) {
        S.stable = false;
        S.ds[1] = Math.min(3, S.ds[1] + 1);
        notes.push('a terra: un fallimento');
        if (n >= D.hpMax) {
          S.ds[1] = 3;
          notes.push('danno massiccio: morte istantanea');
        }
      }
      return notes;
    }
    S.hp -= rest;
    if (S.hp <= 0) {
      const over = -S.hp;
      S.hp = 0;
      S.cond['Privo di sensi'] = true;
      S.ko = true;
      incapEnd(notes);
      notes.push(over >= D.hpMax ? 'danno massiccio: morte istantanea' : 'a terra, privo di sensi');
      if (over >= D.hpMax) S.ds[1] = 3;
    }
    return notes;
  }

  /* ================= lancio ================= */
  function castOpts(sp) {
    const o = [];
    const fr = D.res.find(r => r.free === sp.n);
    if (fr && usedRes(fr) < fr.max) o.push({k: 'free', id: fr.id, lv: sp.lv, t: 'Senza slot'});
    D.slots.forEach(sl => {
      const left = sl.max - usedSlot(sl);
      if (sl.lv >= sp.lv && left > 0)
        o.push({k: 'slot', id: sl.id, lv: sl.lv, t: `${sl.lv}° · ${left}` + (left === 1 ? ' rimasto' : ' rimasti')});
    });
    return o;
  }
  function castStart(name) {
    const sp = spell(name);
    if (!sp) return;
    if (sp.g) return castDo(sp, {k: 'rit', lv: sp.lv});
    const o = castOpts(sp);
    if (!o.length) {
      say({rows: [{big: '—', l: sp.n, s: 'nessuno slot disponibile'}]});
      return;
    }
    if (o.length === 1) return castDo(sp, o[0]);
    last = {kind: 'pick', sp: sp.n, opts: o};
    say({
      rows: [{big: '✦', cls: 'acc', l: sp.n, s: `${sp.time} · ${sp.range}` + (sp.conc ? ' · concentrazione' : '')}],
      btns: o.map((x, i) => ({t: x.t, a: 'castopt', v: i, cls: 'acc'})),
      ms: 12000
    });
  }
  function castDo(sp, o) {
    commit();
    if (sp.conc && S.buf && S.buf.conc) {
      const b = S.buf;
      S.buf = null;
      emit('bufend', b);
    }
    const notes = [o.k === 'free' ? 'senza slot' : o.k === 'rit' ? 'come rituale, 10 minuti in più' : `slot di ${o.lv}° livello`];
    breakOn(sp.harm ? 'harm' : 'cast').forEach(x => notes.push(`${x} termina`));
    if (o.k !== 'rit') usa(tempo(sp.time), sp);
    if (o.k === 'free') S.res[o.id] = (S.res[o.id] || 0) + 1;
    else if (o.k === 'slot') S.slots[o.id] = (S.slots[o.id] || 0) + 1;
    if (sp.conc) {
      if (S.conc && S.conc !== sp.n) notes.push(`${S.conc} termina`);
      endConc();
      S.conc = sp.n;
      S.concR = sp.r || null;
      notes.push('concentrazione');
    }
    if (sp.fx) {
      S.fx[sp.fx] = {r: sp.r || FX[sp.fx].r || null, lv: o.lv, own: 1, conc: sp.conc ? 1 : 0};
    }
    derive();
    if (sp.onCast) sp.onCast(D, o.lv, S, notes);
    soft();
    const rolls = sp.rolls ? sp.rolls(D, o.lv) : [];
    last = {kind: 'cast', sp: sp.n, lv: o.lv};
    say({
      rows: [{big: '✦', cls: 'acc', l: sp.n, s: notes.join(' · ')}],
      btns: rolls.map((r, i) => ({t: rollLabel(r), a: 'sproll', v: i, cls: 'acc'})).concat([{t: 'Annulla', a: 'undo'}]),
      ms: 10000
    });
    logRoll(sp.n, '✦', notes[0]);
    emit('cast', {
      name: sp.n,
      lv: o.lv,
      heal: !!sp.heal,
      free: o.k !== 'slot',
      fx: sp.fx || '',
      r: sp.fx && S.fx[sp.fx] ? S.fx[sp.fx].r : null,
      conc: sp.conc ? 1 : 0,
      base: sp.lv,
      x: String(typeof sp.d === 'function' ? sp.d(D) : sp.d || '')
        .replace(/<[^>]+>/g, '')
        .slice(0, 900)
    });
  }
  /* un incantesimo di aiuto può andare su un compagno: la sua scheda accende l'effetto da sola, e lo spegne quando la concentrazione finisce.
   S.buf ricorda su chi è attivo; il controllo sta in soft(), così vale comunque si perda la concentrazione */
  function fxCmd(x) {
    const d = FX[x.id];
    if (!d) return;
    const who = x.why ? ` · ${esc(x.why)}` : '';
    if (x.on) {
      const f = S.fx[x.id];
      if (f && f.own && f.conc) return;
      commit();
      if (d.hp && !f) {
        S.fx[x.id] = {r: x.r == null ? d.r || null : x.r, lv: x.lv || 2, own: 0, conc: 0};
        derive();
        if (S.hp > 0) S.hp = Math.min(D.hpMax, S.hp + d.hp(x.lv || 2));
      } else S.fx[x.id] = {r: x.r == null ? d.r || null : x.r, lv: x.lv || 1, own: 0, conc: 0};
      if (x.thp) S.fx[x.id].thp = x.thp;
      soft();
      say({rows: [{big: '✦', cls: 'ok', l: d.n + who, s: fxTxt(x.id)}], btns: [{t: 'Annulla', a: 'undo'}], ms: 5000});
      emit('fx', {id: x.id, on: true});
    } else {
      const f = S.fx[x.id];
      if (!f || f.own) return;
      commit();
      delete S.fx[x.id];
      soft();
      say({rows: [{big: '○', l: `${d.n} termina`, s: x.why ? esc(x.why) : ''}], ms: 3500});
      emit('fx', {id: x.id, on: false});
    }
  }
  // chi lancia può non essere tra i bersagli: l'effetto si toglie da sé senza interrompere la concentrazione
  function selfFx(id, on, o) {
    const d = FX[id];
    if (!d || !!S.fx[id] === !!on) return;
    if (on) {
      S.fx[id] = {r: o.r, lv: o.lv, own: 1, conc: o.conc ? 1 : 0};
      derive();
      if (d.hp && S.hp > 0) S.hp = Math.min(D.hpMax, S.hp + d.hp(o.lv));
    } else {
      const v = d.hp ? d.hp(S.fx[id].lv || 2) : 0;
      delete S.fx[id];
      if (v && S.hp > v) S.hp -= v;
    }
    soft();
  }
  function setBuf(b) {
    S.buf = b;
    save();
  }
  function bufCheck() {
    const b = S.buf;
    if (b && b.conc && S.conc !== b.name) {
      S.buf = null;
      emit('bufend', b);
    }
  }
  const rollLabel = r =>
    r.k === 'atk'
      ? `Colpire ${sg(r.atk.hit)} · ${ex(r.atk.dmg)}`
      : r.k === 'atkref'
        ? 'Colpire'
        : `${r.t.charAt(0).toUpperCase() + r.t.slice(1)} ${ex(r.e)}`;
  function spellRoll(sp, r) {
    if (!r) return;
    if (r.k === 'atk') return attack(r.atk);
    if (r.k === 'atkref') {
      const a = D.atk.find(x => x.n === r.ref);
      return a && attack(a);
    }
    if (r.k === 'heal') {
      breakOn('cast');
      const x = rollE(r.e);
      last = {kind: 'heal', v: x.tot, l: sp.n};
      rolla(ddTxt(x.ds));
      say({
        rows: [{big: x.tot, cls: 'ok', l: `${sp.n} · cura`, s: `${ex(r.e)} → ${x.txt}`, anim: 1}],
        btns: [{t: 'Su di me', a: 'selfheal', cls: 'acc'}]
      });
      logRoll(sp.n, x.tot, 'cura');
      emit('roll', {k: 'heal', label: sp.n, total: x.tot, dd: ddTxt(x.ds)});
      return;
    }
    if (r.save) return dmgSave(sp.n, r.t, r.e, r.save, r.half);
    breakOn('harm');
    rawRoll(r.e, `${sp.n} · ${r.t}`);
  }

  /* ================= che cosa resta nel turno =================
   S.tn: a azione, b azione bonus, r reazione già usate; as e bs: un incantesimo vero con l'azione, uno qualsiasi con l'azione bonus.
   Si segna da sola con attacchi, incantesimi e risorse; chi usa i dadi veri tocca il gettone. TV è l'ordine del tavolo, da tavolo.js */
  let TV = null;
  const mio = () => !S.table || !TV || !TV.o[TV.t] || !!TV.o[TV.t].me;
  function usa(t, sp) {
    if (!S.round || !t) return;
    const n = (S.tn = S.tn || {});
    if (t === '+') {
      delete n.a;
      delete n.as;
      return;
    }
    // un attacco fuori dal proprio turno è una reazione
    if (t === 'a' && !sp && !mio()) t = 'r';
    n[t] = 1;
    if (sp && t === 'a' && sp.lv > 0) n.as = 1;
    if (sp && t === 'b') n.bs = 1;
  }
  const tempo = t =>
    /azione in pi/i.test(t) ? '+' : /azione bonus/i.test(t) ? 'b' : /reazione/i.test(t) ? 'r' : /azione/i.test(t) ? 'a' : '';
  const nuovoTurno = k => {
    if (S.tk === k) return;
    S.tk = k;
    S.tn = {};
  };
  const TNN = {a: 'Azione', b: 'Azione bonus', r: 'Reazione'};
  // una riga per la fascia «Tocca a te»: quello che non si è ancora usato
  function resta() {
    const n = S.tn || {};
    if (!S.round || !(n.a || n.b)) return '';
    return n.a && n.b ? 'azione e bonus usate' : n.a ? 'resta l’azione bonus' : 'resta l’azione' + (n.bs ? ', per un trucchetto' : '');
  }
  // quando tocca a te la carta del round sale in cima: i punti ferita sono già nell'intestazione, e gli attacchi si vedono senza scorrere
  function mira() {
    const m = $('#main'),
      c = $('#s-scontro .turn');
    if (!m || !c || S.tab !== 'scontro' || !S.round || S.hp <= 0 || sliding) return;
    const tv = $('#tv'),
      y = m.scrollTop + c.getBoundingClientRect().top - m.getBoundingClientRect().top - (tv && tv.innerHTML ? tv.offsetHeight + 14 : 10);
    if (m.scrollTop < y - 4) m.scrollTo({top: y, behavior: still ? 'auto' : 'smooth'});
  }
  function turnoH() {
    const n = S.tn || {};
    let h = '';
    if (S.table && TV && TV.o.length > 1) {
      const o = TV.o,
        k = o.findIndex(e => e.me),
        vivi = e => e.st !== 'ko' || e.me;
      let d = 0;
      if (k >= 0) for (let i = TV.t; i !== k && d < 99; i = (i + 1) % o.length) if (vivi(o[i])) d++;
      h +=
        '<div class="ord" aria-label="Ordine del turno">' +
        o
          .map(
            (e, i) =>
              '<span class="' +
              (i === TV.t ? 'on ' : '') +
              (e.me ? 'me ' : '') +
              (e.st === 'ko' ? 'ko' : '') +
              '"' +
              (i === TV.t ? ' aria-current="true"' : '') +
              '>' +
              (e.pg ? `<i style="background-image:url(ritratti/${esc(e.pg)}.webp)"></i>` : e.v ? `<i class="vo ${esc(e.v)}"></i>` : '') +
              esc(e.n) +
              ({fer: '<small>ferito</small>', mal: '<small>malconcio</small>', str: '<small>allo stremo</small>'}[e.pg ? '' : e.st] || '') +
              '</span>'
          )
          .join('') +
        '</div>';
      if (d || k < 0)
        h +=
          '<p class="note ordn">' +
          ('Agisce ' + esc((o[TV.t] || {}).n || '') + '.' + (k < 0 ? '' : d === 1 ? ' Dopo tocca a te.' : ` Tocca a te fra ${d}.`)) +
          '</p>';
    }
    // tre gettoni, uno per cosa: pieno se c'è ancora. L'elenco di quello che ci si può fare resta in fondo, in «Nel turno»
    h +=
      '<div class="tnk">' +
      ['a', 'b', 'r']
        .map(
          t =>
            '<button class="tnb' +
            (n[t] ? ' usa' : '') +
            `" data-a="turno" data-v="${t}" aria-pressed="${!n[t]}" aria-label="${TNN[t]}` +
            (n[t] ? ', usata' : ', ancora da usare') +
            '"><span class="pp' +
            (n[t] ? '' : ' f') +
            '"></span>' +
            (t === 'b' ? 'Bonus' : TNN[t]) +
            '</button>'
        )
        .join('') +
      '</div>';
    const av =
      n.bs && !n.a
        ? 'Hai lanciato con l’azione bonus: ora con l’azione solo un trucchetto.'
        : n.as && !n.b
          ? 'Hai lanciato con l’azione: con l’azione bonus niente incantesimi.'
          : '';
    if (av) h += `<p class="note tnv">${av} <button class="lk" data-a="rego" data-v="Due incantesimi in un turno">Perché</button></p>`;
    return h;
  }

  /* ================= azioni ================= */
  const ACT = {};
  ACT.turno = v => {
    if (!TNN[v]) return;
    const n = (S.tn = S.tn || {});
    if (n[v]) {
      delete n[v];
      if (v === 'a') delete n.as;
      if (v === 'b') delete n.bs;
    } else n[v] = 1;
    soft();
  };
  let tabNext = null;
  ACT.tab = v => {
    if (sliding) {
      tabNext = v;
      return;
    }
    const i = TABS.indexOf(v),
      j = TABS.indexOf(S.tab);
    if (i < 0 || i === j) return;
    if (still) {
      tab(v, '');
      return;
    }
    slideTo(v, i > j ? 1 : -1);
  };
  ACT.motto = () => {
    emit('motto', {});
    head();
  };
  ACT.init = () => test({k: 'init', ab: 'des', b: D.ini, l: 'Iniziativa'});
  ACT.test = (v, el) => test({k: el.dataset.k, ab: el.dataset.ab, sk: el.dataset.sk, b: +el.dataset.b, l: el.dataset.l});
  ACT.spatk = () => test({k: 'atk', b: D.sa, l: 'Attacco con incantesimo'});
  ACT.vital = v => {
    if (v === 'hp') return hpk('dmg');
    if (v === 'ac')
      return say({rows: [{big: D.ac, l: 'Classe Armatura', s: D.acParts.map((p, i) => `${p[0]} ` + (i ? '+' : '') + p[1]).join(' · ')}]});
    if (v === 'spd')
      return say({rows: [{big: fmtM(D.speed), l: 'Velocità', s: D.spWhy ? `base ${fmtM(D.spB)} · ${D.spWhy}` : 'camminare'}]});
    if (v === 'pp') return test({k: 'check', ab: 'sag', sk: 'Percezione', b: D.pp - 10, l: 'Percezione'});
    if (v === 'dc')
      return say({
        rows: [{big: D.dc, l: 'CD degli incantesimi', s: `attacco con incantesimo ${sg(D.sa)} · ${ABN[C.cast]}`}],
        btns: [{t: `Attacco ${sg(D.sa)}`, a: 'spatk', cls: 'acc'}]
      });
  };
  ACT.mode = v => {
    if (!last) return;
    if (last.kind === 'test') test(Object.assign({}, last.spec, {force: v, kp: last.kp}));
    else if (last.kind === 'atk' && !last.extra.length) attack(last.a0, v, last.n);
  };
  ACT.crit = () => {
    const L = last;
    if (!L || L.kind !== 'atk') return;
    L.beams.forEach(b => {
      b.crit = true;
      const mk = b.mark;
      b.mark = false;
      beamDmg(L.a, b, L.hexOn, mk);
    });
    L.w = [L.w, 'danni da critico'].filter(Boolean).join(' · ');
    rolla(atkDs().filter(Boolean).join(','));
    sayAtk(true);
    atkUp();
  };
  ACT.rawcrit = () => {
    if (last && last.kind === 'raw') rawRoll(last.e, last.l, {crit: true, gwf: last.gwf});
  };
  // l'attacco non passa da soft(): se il turno cambia, si ridisegna dopo
  const segna = (t, sp) => {
      const k = JSON.stringify(S.tn || {});
      usa(t, sp);
      if (JSON.stringify(S.tn || {}) !== k) soft();
    },
    perA = a => (/azione bonus/.test(String(a.note || '')) ? 'b' : 'a');
  ACT.atk = v => {
    const a = D.atk[+v];
    if (a) {
      attack(a);
      segna(perA(a));
    }
  };
  ACT.atk2 = v => {
    const a = D.atk[+v];
    if (a) {
      attack(a, undefined, a.multi);
      segna(perA(a));
    }
  };
  ACT.atkb = () => {
    if (last && last.kind === 'atk') {
      attack(last.a0);
      segna('b');
    }
  };
  ACT.tac = v => {
    S.tac = Math.max(5, Math.min(30, (S.tac || 14) + +v));
    S.tacSet = true;
    soft();
  };
  ACT.gwmset = v => {
    const want = v === '1';
    if (want !== on('gwm')) ACT.fx('gwm');
  };
  ACT.roll = (v, el) => rawRoll(el.dataset.e, el.dataset.l, {gwf: el.dataset.g === '1'});
  ACT.sdmg = (v, el) => {
    const a = D.atk[+v];
    if (!a) return;
    const x = a.dmgs[+el.dataset.j];
    dmgSave(a.n, x[0], x[1], a.saveAb || 'Saggezza', a.half);
    segna(perA(a));
  };
  ACT.smite = v => {
    const L = last;
    if (!L || L.kind !== 'atk' || L.smited) return;
    const sl = D.slots.find(s => s.lv === +v);
    if (!sl || usedSlot(sl) >= sl.max) return;
    commit();
    S.slots[sl.id] = usedSlot(sl) + 1;
    L.smited = true;
    const e = smiteE(v),
      crit = L.beams.some(b => b.crit),
      x = rollE(e, {crit: crit});
    L.extra.push({
      big: x.tot,
      ds: x.ds,
      cls: 'acc',
      sm: 1,
      anim: 1,
      l: `Punizione Divina · ${v}°`,
      s: `radiosi ${ex(e)}` + (crit ? ' critico' : '') + ` → ${x.txt}`
    });
    rolla(ddTxt(x.ds));
    soft();
    sayAtk(false);
    logRoll(`Punizione Divina ${v}°`, x.tot, 'radiosi');
    emit('smite', {lv: +v});
    atkUp();
  };
  ACT.wrath = () => {
    const L = last;
    if (!L || L.kind !== 'atk' || L.wrathed || !on('wrath')) return;
    commit();
    S.fx.wrath.done = 1;
    L.wrathed = true;
    const crit = L.beams.some(b => b.crit),
      x = rollE('1d6', {crit: crit});
    L.extra.push({
      big: x.tot,
      ds: x.ds,
      cls: 'acc',
      sm: 1,
      anim: 1,
      l: 'Punizione Collerica',
      s: 'psichici 1d6' + (crit ? ' critico' : '') + ` → ${x.txt}<br>TS Saggezza CD ${D.dc} o spaventato`
    });
    rolla(ddTxt(x.ds));
    soft();
    sayAtk(false);
    emit('smite', {lv: 0});
    atkUp();
  };
  ACT.smiterow = v => {
    const sl = D.slots.find(s => s.lv === +v);
    if (!sl) return;
    if (usedSlot(sl) >= sl.max) {
      say({rows: [{big: '—', l: 'Punizione Divina', s: `nessuno slot di ${v}° livello`}]});
      return;
    }
    commit();
    S.slots[sl.id] = usedSlot(sl) + 1;
    const e = smiteE(v),
      x = rollE(e);
    rolla(ddTxt(x.ds));
    soft();
    last = {kind: 'raw', e: e, l: `Punizione Divina · ${v}°`};
    say({
      rows: [{big: x.tot, cls: 'acc', l: `Punizione Divina · ${v}°`, s: `radiosi ${ex(e)} → ${x.txt}`, anim: 1}],
      btns: [
        {t: 'Critico', a: 'rawcrit'},
        {t: 'Annulla', a: 'undo'}
      ]
    });
    logRoll(`Punizione Divina ${v}°`, x.tot, 'radiosi');
    emit('smite', {lv: +v});
    emit('roll', {k: 'raw', label: `Punizione Divina ${v}°`, total: x.tot, dd: ddTxt(x.ds)});
  };
  ACT.cast = v => castStart(v);
  ACT.castopt = v => {
    if (last && last.kind === 'pick') {
      const sp = spell(last.sp),
        o = last.opts[+v];
      if (sp && o) castDo(sp, o);
    }
  };
  ACT.sproll = v => {
    if (last && last.kind === 'cast') {
      const sp = spell(last.sp);
      if (sp && sp.rolls) spellRoll(sp, sp.rolls(D, last.lv)[+v]);
    }
  };
  ACT.sproll2 = (v, el) => {
    const sp = spell(el.dataset.sp);
    if (sp && sp.rolls) {
      spellRoll(sp, sp.rolls(D, baseLv(sp))[+el.dataset.i]);
      if (!sp.lv) segna(tempo(sp.time), sp);
    }
  };
  ACT.selfheal = () => {
    if (!last || last.kind !== 'heal' || last.applied) return;
    commit();
    last.applied = 1;
    healSelf(last.v);
    soft();
    say({rows: [{big: `+${last.v}`, cls: 'ok', l: `${last.l} su di te`, s: `PF ${S.hp} / ${D.hpMax}`}], btns: [{t: 'Annulla', a: 'undo'}]});
    emit('hp', {kind: 'heal', n: last.v, hp: S.hp, max: D.hpMax});
  };
  ACT.undo = () => {
    if (!U.length) return;
    const keep = {tab: S.tab, log: S.log, notes: S.notes, purse: S.purse},
      b = S.buf;
    S = Object.assign(JSON.parse(U.pop()), keep);
    if (b && !S.buf) emit('bufend', b);
    soft();
    say({rows: [{big: '↺', l: 'Annullato', s: `PF ${S.hp} / ${D.hpMax}`}], ms: 1800});
    last = null;
  };
  ACT.conc = v => {
    if (!v) {
      if (!S.conc) return;
      commit();
      const n = endConc();
      soft();
      say({rows: [{big: '◇', l: 'Concentrazione interrotta', s: n}], btns: [{t: 'Annulla', a: 'undo'}]});
      emit('conc', {name: ''});
      return;
    }
    commit();
    const prev = endConc();
    S.conc = v;
    const sp = spell(v);
    S.concR = (sp && sp.r) || null;
    soft();
    say({
      rows: [{big: '◆', cls: 'acc', l: 'Concentrazione', s: v + (prev && prev !== v ? ` · ${prev} termina` : '')}],
      btns: [{t: 'Annulla', a: 'undo'}]
    });
    emit('conc', {name: v});
  };
  ACT.fx = v => {
    const d = FX[v];
    if (!d) return;
    commit();
    if (S.fx[v]) {
      const f = S.fx[v];
      if (f.own && f.conc && S.conc) {
        S.conc = '';
        S.concR = null;
      }
      delete S.fx[v];
    } else {
      S.fx[v] = {r: d.toggle ? null : d.r || null, lv: 2, own: 0, conc: 0};
      if (d.hp) {
        derive();
        S.hp += d.hp(2);
      }
    }
    soft();
    const onNow = !!S.fx[v];
    say({
      rows: [{big: onNow ? '●' : '○', cls: onNow ? 'acc' : '', l: d.n, s: onNow ? fxTxt(v) : 'termina'}],
      btns: [{t: 'Annulla', a: 'undo'}],
      ms: 2600
    });
    emit('fx', {id: v, on: onNow});
  };
  function fxTxt(id) {
    const d = FX[id];
    if (d.d) return d.d;
    const o = [];
    if (d.atk) o.push(`+${d.atk} ai tiri per colpire`);
    if (d.save) o.push(`+${d.save} ai tiri salvezza`);
    if (d.ac) o.push(`+${d.ac} alla CA`);
    if (d.hp) o.push(`+${d.hp(2)} PF massimi e attuali`);
    if (d.check) o.push(`+${d.check} alla prossima prova`);
    if (d.adv === 'atk') o.push('vantaggio ai tiri per colpire');
    if (d.thp) o.push('PF temporanei a inizio turno, immune a spaventato');
    return o.join(' · ') || 'attivo';
  }
  ACT.cond = v => {
    commit();
    const notes = [];
    if (S.cond[v]) {
      delete S.cond[v];
      if (v === 'Privo di sensi') S.ko = false;
    } else {
      S.cond[v] = true;
      if (INCAP.indexOf(v) >= 0) incapEnd(notes);
      if (v === 'Spaventato' && on('hero')) notes.push('Eroismo ti rende immune');
    }
    soft();
    const c = CONDS.find(x => x[0] === v);
    say({
      rows: [
        {
          big: S.cond[v] ? '●' : '○',
          cls: S.cond[v] ? 'lo' : '',
          l: v,
          s: S.cond[v] ? [c ? c[1] : ''].concat(notes).join('<br>') : 'termina'
        }
      ],
      btns: [{t: 'Annulla', a: 'undo'}],
      ms: 3200
    });
    emit('cond', {c: v, on: !!S.cond[v]});
  };
  ACT.stress = v => {
    commit();
    S.stress = Math.max(0, S.stress + +v);
    soft();
    say({rows: [{big: S.stress, cls: S.stress ? 'lo' : '', l: 'Punti Stress'}], btns: [{t: 'Annulla', a: 'undo'}], ms: 2400});
  };
  ACT.exh = v => {
    commit();
    S.exh = Math.max(0, Math.min(6, S.exh + +v));
    soft();
    say({
      rows: [{big: S.exh, cls: S.exh ? 'lo' : '', l: 'Indebolimento', s: S.exh ? EXH.slice(1, S.exh + 1).join(' ') : 'nessun effetto'}],
      btns: [{t: 'Annulla', a: 'undo'}],
      ms: 3200
    });
  };
  let lohN = 5;
  ACT.hp = (v, el, amt, src) => {
    const inp = $('#hp-n');
    const by = src ? (src === 'master' ? ' · dal master' : ` · ${esc(String(src))}`) : '';
    const n = Math.max(0, amt != null ? amt : parseInt(inp && inp.value, 10) || 0);
    if (!n) return;
    commit();
    const before = S.hp;
    if (v === 'dmg') {
      const notes = damage(n);
      derive();
      const rows = [
        {big: `−${n}`, cls: 'lo', l: `Danno${by}`, s: `PF ${S.hp} / ${D.hpMax}` + (notes.length ? `<br>${notes.join(' · ')}` : '')}
      ];
      const btns = [];
      let ms = 5000;
      if (S.conc && S.hp > 0) {
        const dc = Math.max(10, Math.floor(n / 2));
        rows.push({big: dc, sm: 1, l: `Concentrazione · ${S.conc}`, s: `TS Costituzione CD ${dc}`});
        btns.push({t: `Tira ${sg(conB())}`, a: 'concsave', v: dc, cls: 'acc'});
        ms = 14000;
      }
      if (before <= 0) btns.push({t: 'Era un critico', a: 'dsextra'});
      btns.push({t: 'Annulla', a: 'undo'});
      soft();
      say({rows: rows, btns: btns, ms: ms});
      emit('hp', {kind: 'dmg', n: n, hp: S.hp, max: D.hpMax});
      if (S.hp <= 0 && before > 0) {
        $('#main').scrollTop = 0;
        emit('down', {});
      }
    } else if (v === 'heal') {
      healSelf(n);
      soft();
      say({rows: [{big: `+${n}`, cls: 'ok', l: `Cura${by}`, s: `PF ${S.hp} / ${D.hpMax}`}], btns: [{t: 'Annulla', a: 'undo'}]});
      emit('hp', {kind: 'heal', n: n, hp: S.hp, max: D.hpMax});
    } else {
      S.thp = Math.max(S.thp, n);
      soft();
      say({
        rows: [{big: `+${S.thp}`, cls: 'acc', l: 'Punti ferita temporanei', s: 'non si sommano: tieni il valore più alto'}],
        btns: [{t: 'Annulla', a: 'undo'}]
      });
    }
  };
  /* il tasto Indietro di Android chiude il pannello aperto invece di uscire dalla scheda */
  const OV = [];
  function ovPush(close) {
    OV.push(close);
    try {
      history.pushState({eco: OV.length}, '');
    } catch (x) {}
  }
  function ovDone() {
    OV.pop();
    try {
      if (history.state && history.state.eco) history.back();
    } catch (x) {}
  }
  addEventListener('popstate', () => {
    const f = OV.pop();
    if (f) f(true);
  });
  /* il tastierino dei punti ferita: numeri grandi, niente tastiera del telefono, e l'anteprima di dove si arriva */
  const HK = {m: 'dmg', v: ''};
  const HKL = {dmg: 'Danno', heal: 'Cura', thp: 'Temporanei'};
  function hpkEl() {
    let k = $('#hpk');
    if (k) return k;
    k = document.createElement('div');
    k.id = 'hpk';
    k.hidden = true;
    k.innerHTML =
      '<div class="kb" data-a="hpkx"></div><div class="ks" role="dialog" aria-modal="true" aria-label="Punti ferita"><div class="kh"><i></i></div>' +
      '<div class="ktop"><div class="kcur"><small>Punti ferita</small><b></b></div><div class="karr"><small></small><b></b></div></div><div class="kbar"><u></u><s></s><em></em></div>' +
      '<div class="kseg" role="tablist">' +
      ['dmg', 'heal', 'thp'].map(m => `<button role="tab" data-a="hpkm" data-v="${m}" class="${m}">${HKL[m]}</button>`).join('') +
      '</div>' +
      '<div class="kval" aria-live="polite"><b>0</b></div>' +
      '<div class="kpad">' +
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'c', '0', 'x']
        .map(
          d =>
            `<button data-a="hpkd" data-v="${d}"` +
            (d === 'x' ? ' aria-label="Cancella una cifra"' : d === 'c' ? ' aria-label="Azzera"' : '') +
            '>' +
            (d === 'x'
              ? '<svg viewBox="0 0 24 24"><path d="M9 6h11v12H9l-6-6z"/><path d="M12.5 9.5l5 5M17.5 9.5l-5 5"/></svg>'
              : d === 'c'
                ? 'C'
                : d) +
            '</button>'
        )
        .join('') +
      '</div>' +
      '<button class="kgo" data-a="hpkgo"></button></div>';
    document.body.appendChild(k);
    trascina(k.querySelector('.ks'), '.kh,.ktop,.kbar', () => hpkClose());
    return k;
  }
  function hpkDraw() {
    const k = hpkEl(),
      n = parseInt(HK.v || '0', 10) || 0,
      M = Math.max(1, D.hpMax);
    let hp = S.hp,
      thp = S.thp || 0,
      note = '';
    if (HK.m === 'dmg') {
      if (S.hp <= 0) {
        note = n ? 'a terra: un fallimento' : '';
      } else {
        const a = Math.min(thp, n);
        thp -= a;
        hp = Math.max(0, hp - (n - a));
        if (n && hp === 0) note = 'a terra';
      }
    } else if (HK.m === 'heal') {
      hp = Math.min(D.hpMax, hp + n);
    } else {
      if (n && n <= thp) note = `ne hai già ${thp}: non si sommano`;
      thp = Math.max(thp, n);
    }
    k.querySelector('.kcur b').innerHTML = S.hp + (S.thp ? `<i>+${S.thp}</i>` : '') + '<span>/ ' + D.hpMax + '</span>';
    const ar = k.querySelector('.karr');
    ar.querySelector('small').textContent = note || (n ? 'diventano' : '');
    ar.querySelector('b').innerHTML = n ? hp + (thp ? `<i>+${thp}</i>` : '') : '';
    ar.className = 'karr ' + (n ? (hp < S.hp || (HK.m === 'dmg' && S.hp <= 0) ? 'lo' : hp > S.hp || thp > (S.thp || 0) ? 'ok' : '') : '');
    const p = Math.max(0, Math.min(100, (100 * hp) / M)),
      p0 = Math.max(0, Math.min(100, (100 * S.hp) / M)),
      tp = Math.min(100 - p, (100 * thp) / M);
    const b = k.querySelector('.kbar');
    b.querySelector('u').style.width = `${p}%`;
    b.querySelector('s').style.left = `${Math.min(p, p0)}%`;
    b.querySelector('s').style.width = `${Math.abs(p0 - p)}%`;
    b.querySelector('s').className = p < p0 ? 'lo' : 'ok';
    b.querySelector('em').style.left = `${p}%`;
    b.querySelector('em').style.width = `${tp}%`;
    k.querySelector('.kval b').textContent = n;
    k.querySelector('.kval').className = `kval ${HK.m}` + (n ? '' : ' z');
    k.querySelectorAll('.kseg button').forEach(x => {
      const o = x.dataset.v === HK.m;
      x.classList.toggle('on', o);
      x.setAttribute('aria-selected', o);
    });
    const g = k.querySelector('.kgo');
    g.disabled = !n;
    g.className = `kgo ${HK.m}`;
    g.textContent = !n
      ? 'Scrivi un numero'
      : HK.m === 'dmg'
        ? `Subisci ${n}` + (n === 1 ? ' danno' : ' danni')
        : HK.m === 'heal'
          ? `Recupera ${n} PF`
          : `Prendi ${n} temporanei`;
  }
  function hpk(m) {
    derive();
    HK.m = m || 'dmg';
    HK.v = '';
    const k = hpkEl();
    hpkDraw();
    hideToast();
    if (k.hidden) ovPush(p => hpkClose(p));
    k.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => k.classList.add('on')));
    document.body.classList.add('kopen');
  }
  function hpkClose(pop) {
    const k = $('#hpk');
    if (!k || k.hidden) return;
    if (pop !== true) ovDone();
    k.classList.remove('on');
    document.body.classList.remove('kopen');
    setTimeout(
      () => {
        if (!k.classList.contains('on')) k.hidden = true;
      },
      still ? 0 : 260
    );
  }
  ACT.hpk = v => hpk(v);
  ACT.hpkx = () => hpkClose();
  ACT.hpkm = v => {
    HK.m = v;
    hpkDraw();
  };
  ACT.hpkd = v => {
    if (v === 'x') HK.v = HK.v.slice(0, -1);
    else if (v === 'c') HK.v = '';
    else if (HK.v.length < 3) HK.v = (HK.v + v).replace(/^0+/, '');
    hpkDraw();
  };
  ACT.hpkgo = () => {
    const n = parseInt(HK.v || '0', 10) || 0;
    if (!n) return;
    hpkClose();
    ACT.hp(HK.m, null, n);
  };
  document.addEventListener('keydown', e => {
    const k = $('#hpk');
    if (!k || k.hidden) return;
    if (/^[0-9]$/.test(e.key)) {
      ACT.hpkd(e.key);
      e.preventDefault();
    } else if (e.key === 'Backspace') {
      ACT.hpkd('x');
      e.preventDefault();
    } else if (e.key === 'Enter') {
      ACT.hpkgo();
      e.preventDefault();
    } else if (e.key === 'Escape') {
      hpkClose();
      e.preventDefault();
    }
  });
  ACT.dsextra = () => {
    commit();
    S.ds[1] = Math.min(3, S.ds[1] + 1);
    soft();
    say({
      rows: [
        {big: S.ds[1], cls: 'lo', l: 'Fallimenti', s: S.ds[1] >= 3 ? 'tre fallimenti: la morte' : 'un colpo critico vale due fallimenti'}
      ],
      btns: [{t: 'Annulla', a: 'undo'}]
    });
  };
  ACT.death = () => test({k: 'death', b: 0, l: 'Tiro salvezza contro morte'});
  ACT.concsave = v => {
    if (S.conc) test({k: 'conc', ab: 'cos', b: conB(), l: `Concentrazione · ${S.conc}`, dc: +v});
  };
  ACT.pip = (v, el) => {
    const g = el.dataset.g,
      id = el.dataset.id,
      i = +el.dataset.i,
      max = +el.dataset.max,
      f = el.classList.contains('f');
    if (g === 'ds0' || g === 'ds1') {
      S.ds[g === 'ds0' ? 0 : 1] = f ? i : i + 1;
    } else if (g === 'insp') {
      S.insp = !S.insp;
    } else {
      const used = f ? max - i : max - i - 1;
      if (g === 'res') S.res[id] = used;
      else if (g === 'slot') S.slots[id] = used;
      else if (g === 'hd') S.hd = used;
    }
    soft();
    emit('pip', {g: g, id: id, i: i, spent: f});
  };
  ACT.pool = (v, el) => {
    const r = D.res.find(x => x.id === el.dataset.id);
    if (!r) return;
    S.res[r.id] = Math.max(0, Math.min(r.max, usedRes(r) + +v));
    soft();
  };
  ACT.resact = (v, el) => {
    const r = D.res.find(x => x.id === el.dataset.id),
      a = r && r.acts && r.acts[+el.dataset.i];
    if (!r || !a) return;
    if (!a.nospend && usedRes(r) >= r.max) {
      say({rows: [{big: '—', l: r.n, s: 'nessun uso rimasto'}]});
      return;
    }
    commit();
    if (!a.nospend) S.res[r.id] = usedRes(r) + 1;
    const notes = [];
    usa(tempo(String(r.note || '').split('·')[0]));
    if (a.fx) {
      S.fx[a.fx] = {r: FX[a.fx].r || null, lv: 1, own: 1, conc: 0};
      notes.push(`${FX[a.fx].n} attivo per 1 minuto`);
    }
    if (a.thp) {
      if (a.thp > S.thp) S.thp = a.thp;
      notes.push(`${a.thp} punti ferita temporanei`);
    }
    if (a.clear)
      a.clear.forEach(c => {
        if (S.cond[c]) {
          delete S.cond[c];
          notes.push(`${c} termina`);
        }
      });
    if (a.calm && S.fear) {
      S.fear = false;
      notes.push('la paura si scioglie');
    }
    let rows = [{big: '✦', cls: 'acc', l: a.n, s: [a.say].concat(notes).filter(Boolean).join('<br>')}];
    let rv = null;
    if (a.roll) {
      const x = rollE(a.roll);
      rolla(ddTxt(x.ds));
      rv = x.tot;
      rows = [{big: x.tot, cls: 'ok', l: a.n, s: `${ex(a.roll)} → ${x.txt}` + (a.say ? `<br>${a.say}` : ''), anim: 1}];
      logRoll(a.n, x.tot, ex(a.roll));
    }
    if (a.heal) {
      const x = rollE(a.heal);
      rolla(ddTxt(x.ds));
      healSelf(x.tot);
      rows = [{big: `+${x.tot}`, cls: 'ok', l: r.n, s: `${ex(a.heal)} → ${x.txt}<br>PF ${S.hp} / ${D.hpMax}`, anim: 1}];
      logRoll(r.n, `+${x.tot}`, ex(a.heal));
    }
    soft();
    say({rows: rows, btns: [{t: 'Annulla', a: 'undo'}], ms: 7000});
    emit('res', {id: r.id, act: a.n, roll: rv});
  };
  ACT.loh = v => {
    const r = D.res.find(x => x.id === 'loh');
    if (!r) return;
    const left = r.max - usedRes(r);
    const inp = $('#loh-n');
    const n = v === 'cure' ? 5 : Math.max(1, parseInt(inp && inp.value, 10) || 0);
    if (v !== 'cure') lohN = n;
    if (n > left) {
      say({rows: [{big: left, l: 'Imposizione delle Mani', s: `restano solo ${left} punti`}]});
      return;
    }
    commit();
    S.res.loh = usedRes(r) + n;
    usa('a');
    if (v === 'self') healSelf(n);
    soft();
    say({
      rows: [
        {
          big: v === 'cure' ? '5' : `+${n}`,
          cls: 'ok',
          l: v === 'self' ? 'Imposizione delle Mani su di te' : v === 'ally' ? 'Imposizione delle Mani' : 'Malattia o veleno curati',
          s: `restano ${left - n} punti` + (v === 'self' ? ` · PF ${S.hp} / ${D.hpMax}` : '')
        }
      ],
      btns: [{t: 'Annulla', a: 'undo'}]
    });
    emit('res', {id: 'loh', act: v, n: n});
  };
  // quello che si aggiunge al primo Dado Vita del riposo breve: i privilegi propri e quelli di chi ha cucinato per il gruppo
  const restB = () => (C.restBonus ? C.restBonus(D) : []).concat(Array.isArray(S.restX) ? S.restX : []);
  ACT.hd = () => {
    if (S.hd >= D.L) {
      say({rows: [{big: '—', l: 'Dadi Vita', s: 'nessun dado rimasto'}]});
      return;
    }
    commit();
    const r = rnd(C.hd),
      ds = [[C.hd, r]];
    let v = Math.max(0, r + D.m.cos);
    const bits = [`d${C.hd}${sg(D.m.cos)} → ${r} ${sg(D.m.cos)}`];
    if (S.restBonus && Date.now() - S.restAt < 30 * 60000) {
      restB().forEach(x => {
        const y = rollE(String(x[1]));
        v += y.tot;
        ds.push(...y.ds);
        bits.push(`${x[0]} +${y.tot}`);
      });
      S.restBonus = false;
    }
    rolla(ddTxt(ds));
    S.hd++;
    healSelf(v);
    soft();
    const left = D.L - S.hd;
    say({
      rows: [{big: `+${v}`, cls: 'ok', l: 'Dado Vita', s: `${bits.join(' · ')}<br>PF ${S.hp} / ${D.hpMax}`, anim: 0}],
      btns: (left ? [{t: `Un altro · ${left}`, a: 'hd', cls: 'acc'}] : []).concat([{t: 'Annulla', a: 'undo'}]),
      ms: 9000
    });
    logRoll('Dado Vita', `+${v}`, bits.join(' · '));
    emit('hp', {kind: 'heal', n: v, hp: S.hp, max: D.hpMax});
  };
  let armed = null,
    armT = 0;
  function arm(k) {
    if (armed !== k) {
      armed = k;
      clearTimeout(armT);
      armT = setTimeout(() => {
        armed = null;
        soft();
      }, 3500);
      soft();
      return false;
    }
    armed = null;
    clearTimeout(armT);
    return true;
  }
  ACT.rest = v => {
    if (arm(v)) restNow(v);
  };
  // il riposo vero e proprio: dalla scheda con doppio tocco, oppure dal falò acceso dal master (tavolo.js)
  function restNow(v, xb) {
    commit();
    const notes = [];
    if (v === 'short') {
      D.res.forEach(r => {
        if (r.rest === 'short' && usedRes(r)) {
          S.res[r.id] = 0;
          notes.push(r.n);
        } else if (r.rest === 'short1' && usedRes(r)) {
          S.res[r.id] = usedRes(r) - 1;
          notes.push(`${r.n} (un uso)`);
        }
      });
      D.slots.forEach(s => {
        if (s.rest === 'short' && usedSlot(s)) {
          S.slots[s.id] = 0;
          notes.push(s.n);
        }
      });
      const ended = [];
      for (const id in S.fx) {
        const f = S.fx[id],
          d = FX[id];
        if (d.toggle || (f.r != null && f.r <= 600)) {
          ended.push(d.n);
          if (f.own && f.conc) {
            S.conc = '';
            S.concR = null;
          }
          delete S.fx[id];
        }
      }
      if (S.conc && (S.concR == null || S.concR <= 600)) {
        ended.push(S.conc);
        S.conc = '';
        S.concR = null;
      }
      S.round = 0;
      S.mark = -1;
      S.table = 0;
      S.restAt = Date.now();
      S.restX = xb && xb.length ? xb : null;
      S.restBonus = !!C.restBonus || !!S.restX;
      soft();
      const left = D.L - Math.min(S.hd, D.L);
      const s = [
        notes.length ? `recuperi: ${notes.join(', ')}` : '',
        ended.length ? `terminano: ${ended.join(', ')}` : '',
        S.restBonus && left
          ? 'il primo Dado Vita: ' +
            restB()
              .map(x => `${x[0]} +${x[1]}`)
              .join(', ')
          : ''
      ]
        .filter(Boolean)
        .join('<br>');
      say({
        rows: [{big: '☾', cls: 'acc', l: 'Riposo breve', s: s || 'un’ora di sosta'}],
        btns: (left ? [{t: `Spendi un Dado Vita · ${left}`, a: 'hd', cls: 'acc'}] : []).concat([{t: 'Annulla', a: 'undo'}]),
        ms: 14000
      });
      emit('rest', {long: false});
    } else {
      D.res.forEach(r => {
        if (r.rest !== 'none') S.res[r.id] = 0;
      });
      S.slots = {};
      S.hd = Math.max(0, Math.min(S.hd, D.L) - Math.max(1, Math.floor(D.L / 2)));
      S.fx = {};
      S.conc = '';
      S.concR = null;
      S.cond = {};
      S.ko = false;
      S.stable = false;
      S.ds = [0, 0];
      S.round = 0;
      S.mark = -1;
      S.table = 0;
      S.thp = 0;
      S.fear = false;
      S.restBonus = false;
      if (S.exh > 0) S.exh--;
      derive();
      S.hp = D.hpMax;
      soft();
      say({
        rows: [
          {
            big: '☀',
            cls: 'acc',
            l: 'Riposo lungo',
            s:
              `punti ferita, slot e risorse al massimo · Dadi Vita recuperati: ${Math.max(1, Math.floor(D.L / 2))}` +
              (S.exh ? ` · indebolimento ${S.exh}` : '')
          }
        ],
        btns: [{t: 'Annulla', a: 'undo'}],
        ms: 5000
      });
      emit('rest', {long: true});
    }
  }
  // k round passati: gli effetti a tempo scalano, la concentrazione pure, Eroismo ridà i PF temporanei
  function roundTick(k, notes) {
    for (const id in S.fx) {
      const f = S.fx[id];
      if (f.r != null) {
        f.r -= k;
        if (f.r <= 0) {
          notes.push(`${FX[id].n} termina`);
          if (f.own && f.conc && S.conc) {
            S.conc = '';
            S.concR = null;
          }
          delete S.fx[id];
        }
      }
    }
    if (S.conc && S.concR != null) {
      S.concR -= k;
      if (S.concR <= 0) {
        notes.push(`${S.conc} termina`);
        endConc();
      }
    }
    if (on('hero')) {
      const val = S.fx.hero.own ? Math.max(1, D.m[C.cast]) : S.fx.hero.thp || FX.hero.thp;
      if (val > S.thp) {
        S.thp = val;
        notes.push(`Eroismo: ${val} PF temporanei`);
      }
    }
  }
  // fine dello scontro: si chiudono gli effetti che durano un minuto o meno
  function fightEnd(notes) {
    S.round = 0;
    S.mark = -1;
    S.table = 0;
    for (const id in S.fx) {
      const f = S.fx[id],
        d = FX[id];
      if (d.toggle || (f.r != null && f.r <= 10)) {
        notes.push(d.n);
        if (f.own && f.conc && S.conc) {
          S.conc = '';
          S.concR = null;
        }
        delete S.fx[id];
      }
    }
    if (S.conc && S.concR != null && S.concR <= 10) {
      notes.push(S.conc);
      S.conc = '';
      S.concR = null;
    }
  }
  ACT.round = v => {
    if (v === 'start') {
      commit();
      S.round = 1;
      S.mark = -1;
      S.tn = {};
      S.tk = '';
      soft();
      test({k: 'init', ab: 'des', b: D.ini, l: 'Iniziativa · round 1'});
      emit('round', {n: 1});
      return;
    }
    commit();
    const notes = [];
    if (v === 'next') {
      S.round++;
      S.tn = {};
      roundTick(1, notes);
      soft();
      say({
        rows: [{big: S.round, cls: 'acc', l: `Round ${S.round}`, s: notes.join(' · ') || 'tocca a te'}],
        btns: [{t: 'Annulla', a: 'undo'}],
        ms: 3200
      });
      emit('round', {n: S.round});
    } else {
      fightEnd(notes);
      soft();
      say({
        rows: [{big: '—', l: 'Fine dello scontro', s: notes.length ? `terminano: ${notes.join(', ')}` : 'nessun effetto da chiudere'}],
        btns: [{t: 'Annulla', a: 'undo'}],
        ms: 3200
      });
    }
  };
  // lo scontro del tavolo (tavolo.js): la scheda segue i round del master senza tirare di nuovo l'iniziativa.
  // 'start' quando lo scontro comincia, 'turn' all'inizio di ogni turno del personaggio, 'end' quando il master lo chiude
  function tableCombat(v, n) {
    n = Math.max(1, n | 0);
    if (v === 'turn' && S.round) nuovoTurno(String(n));
    if (v === 'turn' && S.round && S.table && n <= S.round && S.hp <= 0 && !S.stable && S.ds[1] < 3)
      return say({
        rows: [{big: '☠', cls: 'lo', l: 'A terra', s: 'tocca a te: tiro salvezza contro la morte'}],
        btns: [{t: 'Tira contro la morte', a: 'death', cls: 'acc'}],
        ms: 20000
      });
    if (v === 'start') {
      if (S.round && S.table) return;
      S.round = n;
      S.mark = -1;
      S.table = 1;
      S.tn = {};
      S.tk = '';
      soft();
      return;
    }
    if (v === 'turn') {
      if (!S.round || !S.table) {
        S.round = n;
        S.mark = -1;
        S.table = 1;
        S.tn = {};
        S.tk = String(n);
        soft();
        return;
      }
      if (n <= S.round) {
        soft();
        return;
      }
      commit();
      const notes = [];
      roundTick(n - S.round, notes);
      S.round = n;
      soft();
      emit('round', {n: n});
      if (S.hp <= 0 && !S.stable && S.ds[1] < 3)
        return say({
          rows: [
            {
              big: n,
              cls: 'lo',
              l: `A terra · round ${n}`,
              s: (notes.length ? `${notes.join(' · ')}<br>` : '') + 'tocca a te: tiro salvezza contro la morte'
            }
          ],
          btns: [{t: 'Tira contro la morte', a: 'death', cls: 'acc'}],
          ms: 20000
        });
      if (notes.length)
        say({rows: [{big: n, cls: 'acc', l: `Round ${n}`, s: notes.join(' · ')}], btns: [{t: 'Annulla', a: 'undo'}], ms: 4200});
      return;
    }
    if (v === 'end') {
      if (!S.round) return;
      commit();
      const notes = [];
      fightEnd(notes);
      soft();
      if (notes.length)
        say({
          rows: [{big: '—', l: 'Fine dello scontro', s: `terminano: ${notes.join(', ')}`}],
          btns: [{t: 'Annulla', a: 'undo'}],
          ms: 3600
        });
    }
  }
  // salire di livello passa dalla schermata che mostra cosa cambia; scendere (una correzione) è immediato
  ACT.level = v => {
    const L = +v;
    if (L === S.L || LVS.indexOf(L) < 0) return;
    if (L > S.L) {
      levelUp(L);
      return;
    }
    setLevel(L);
  };
  function setLevel(L, up) {
    commit();
    const old = D.hpMax;
    S.L = L;
    derive();
    if (D.hpMax > old) S.hp = Math.min(D.hpMax, S.hp + (D.hpMax - old));
    soft();
    const p = C.path.find(x => x.lv === L);
    say({
      rows: [
        {
          big: L,
          cls: 'acc',
          l: `Livello ${L}`,
          s: up
            ? `punti ferita massimi ${D.hpMax} · la scheda è aggiornata`
            : p
              ? p.d.replace(/\n/g, '<br>')
              : `punti ferita massimi ${D.hpMax}`
        }
      ],
      btns: [{t: 'Annulla', a: 'undo'}],
      ms: 6000
    });
    emit('level', {L: L});
  }

  /* ================= il passaggio di livello: scelte guidate ================= */
  const LVS = [3, 4, 5];
  const ROLEN = {};
  (typeof ROLES !== 'undefined' ? ROLES : []).forEach(r => {
    ROLEN[r[0]] = r[1];
  });
  const clone = o => (o ? JSON.parse(JSON.stringify(o)) : {});
  // la scheda com'è a un certo livello, con le scelte in prova, senza toccare quella vera
  function snapAt(L, c, cl, prep) {
    const kL = S.L,
      kH = S.hp,
      kC = CHX,
      kP = S.prep;
    S.L = L;
    CHX = c ? {L: cl || L, c: c} : null;
    if (prep) S.prep = prep;
    derive();
    const o = {
      L: L,
      pb: D.pb,
      a: Object.assign({}, D.a),
      m: Object.assign({}, D.m),
      hp: D.base,
      dc: D.dc,
      sa: D.sa,
      ini: D.ini,
      spd: D.spB,
      pp: D.pp,
      slots: D.slots.map(x => ({id: x.id, lv: x.lv, n: x.n, max: x.max})),
      res: D.res.map(r => ({id: r.id, n: r.n, max: r.max})),
      atk: D.atk
        .filter(a => a && a.n && a.kind !== 'smite' && a.hit != null)
        .map(a => ({n: a.n, hit: a.hit, dmg: a.dmg, note: a.note || ''})),
      feat: featList().map(x => ({n: x.n, cat: x.cat, src: x.src, d: fn(x.d, D)})),
      spl: D.spl.map(x => ({n: x.n, lv: x.lv})),
      saves: D.saves.slice(),
      skills: D.skills.slice(),
      exp: D.exp.slice(),
      known: D.spl.map(x => x.n),
      inv: [...D.inv],
      prepN: B.prep ? B.prep.n(D) : 0,
      maxSl: maxSlot(L)
    };
    S.L = kL;
    S.hp = kH;
    CHX = kC;
    S.prep = kP;
    derive();
    return o;
  }
  function lvDiff(P, Q) {
    const sec = [],
      row = (l, a, b, x) =>
        `<div class="lvr"><span>${l}</span>` +
        (a != null && a !== '' ? `<s>${a}</s><i aria-hidden="true">→</i>` : '<s></s><i></i>') +
        `<b>${b}</b>` +
        (x ? `<em>${x}</em>` : '<em></em>') +
        '</div>';
    let h = '';
    if (Q.L !== P.L) h += row('Dadi Vita', `${P.L}d${C.hd}`, `${Q.L}d${C.hd}`, `+${Q.L - P.L}`);
    if (Q.hp !== P.hp) h += row('Punti ferita massimi', P.hp, Q.hp, (Q.hp > P.hp ? '+' : '') + (Q.hp - P.hp));
    if (Q.pb !== P.pb) h += row('Bonus di competenza', sg(P.pb), sg(Q.pb), '');
    if (Q.ini !== P.ini) h += row('Iniziativa', sg(P.ini), sg(Q.ini), '');
    if (Q.spd !== P.spd) h += row('Velocità', fmtM(P.spd), fmtM(Q.spd), '');
    if (Q.pp !== P.pp) h += row('Percezione passiva', P.pp, Q.pp, '');
    if (h) sec.push(['Vita e movimento', h]);
    h = '';
    AB.forEach(x => {
      const k = x[0];
      if (P.a[k] !== Q.a[k]) h += row(x[1], `${P.a[k]} (${sg(P.m[k])})`, `${Q.a[k]} (${sg(Q.m[k])})`, '');
    });
    Q.saves
      .filter(x => P.saves.indexOf(x) < 0)
      .forEach(x => {
        h += row(`Tiri salvezza su ${ABN[x]}`, '', 'competente', 'nuovo');
      });
    Q.skills
      .filter(x => P.skills.indexOf(x) < 0)
      .forEach(x => {
        h += row(x, '', 'competente', 'nuovo');
      });
    Q.exp
      .filter(x => P.exp.indexOf(x) < 0)
      .forEach(x => {
        h += row(x, '', 'maestria', 'nuova');
      });
    if (h) sec.push(['Caratteristiche e competenze', h]);
    h = '';
    if (C.cast && Q.dc !== P.dc) h += row('CD degli incantesimi', P.dc, Q.dc, '');
    if (C.cast && Q.sa !== P.sa) h += row('Attacco con incantesimi', sg(P.sa), sg(Q.sa), '');
    const sn = n => (/^\d/.test(n) ? `Slot di ${n}` : n);
    Q.slots.forEach(b => {
      const a = P.slots.find(x => x.id === b.id);
      if (!a) h += row(sn(b.n), '', b.max, 'nuovi');
      else if (a.lv !== b.lv) h += row(b.n.replace(/\s*·?\s*\d+°.*$/, '') || 'Slot', `${a.max} di ${a.lv}°`, `${b.max} di ${b.lv}°`, '');
      else if (a.max !== b.max) h += row(sn(b.n), a.max, b.max, `+${b.max - a.max}`);
    });
    if (B.prep && Q.prepN !== P.prepN) h += row('Incantesimi preparati', P.prepN, Q.prepN, `+${Q.prepN - P.prepN}`);
    if (h) sec.push(['Magia', h]);
    h = '';
    Q.res.forEach(b => {
      const a = P.res.find(x => x.id === b.id);
      if (!a) h += row(esc(b.n), '', b.max, 'nuova');
      else if (a.max !== b.max) h += row(esc(b.n), a.max, b.max, (b.max > a.max ? '+' : '') + (b.max - a.max));
    });
    if (h) sec.push(['Risorse', h]);
    h = '';
    Q.atk.forEach(b => {
      const a = P.atk.find(x => x.n === b.n);
      if (!a) {
        h += row(esc(b.n), '', sg(b.hit) + (b.dmg ? ` · ${esc(b.dmg)}` : ''), 'nuovo');
        return;
      }
      if (a.hit !== b.hit || a.dmg !== b.dmg) h += row(esc(b.n), `${sg(a.hit)} · ${esc(a.dmg)}`, `${sg(b.hit)} · ${esc(b.dmg)}`, '');
      const na = a.note.split(' · '),
        nb = b.note.split(' · ').filter(x => na.indexOf(x) < 0);
      if (nb.length) h += `<p class="lvn2">${esc(b.n)}: ${esc(nb.join(' · '))}</p>`;
    });
    if (h) sec.push(['Attacchi', h]);
    const nf = Q.feat.filter(b => !P.feat.some(a => a.n === b.n));
    if (nf.length)
      sec.push([
        'Capacità nuove',
        nf
          .map(
            f =>
              `<div class="lvf"><h4>${f.n}</h4><div class="src">${f.src}</div>` +
              String(f.d)
                .split('\n')
                .map(x => `<p>${x}</p>`)
                .join('') +
              '</div>'
          )
          .join('')
      ]);
    const ns = Q.spl.filter(b => !P.spl.some(a => a.n === b.n)),
      gs = P.spl.filter(a => !Q.spl.some(b => b.n === a.n));
    if (ns.length || gs.length)
      sec.push([
        'Incantesimi',
        (ns.length
          ? '<div class="lvt">' +
            ns.map(x => `<span class="on">${esc(x.n)}<small>` + (x.lv ? `${x.lv}°` : 'trucchetto') + '</small></span>').join('') +
            '</div>'
          : '') + (gs.length ? '<p class="lvn2">Lasciano il posto: ' + gs.map(x => esc(x.n)).join(', ') + '</p>' : '')
      ]);
    return sec;
  }

  // ---- le opzioni di ogni scelta
  const LISTS = {w: 'warlock', c: 'chierico', p: 'paladino'};
  const PROF = {arm: C.arm || [], mart: !!C.mart};
  function featReq(f, A) {
    const q = f.req || {};
    if (q.c && !C.cast) return 'serve saper lanciare incantesimi';
    if (q.a && PROF.arm.indexOf(q.a) < 0) return 'serve la competenza nelle armature ' + {l: 'leggere', m: 'medie', p: 'pesanti'}[q.a];
    if (q.m && !PROF.mart) return 'serve la competenza nelle armi da guerra';
    if (q.r && q.r.indexOf(C.race || '') < 0) return `solo per: ${q.r.join(', ')}`;
    if (q.f && (C.feats3 || []).concat(D.feats).indexOf(q.f) < 0) return 'serve prima il talento ' + ((FEAT[q.f] || {}).n || q.f);
    if (q.s) {
      const ks = Object.keys(q.s),
        ok = ks.filter(k => A[k] >= q.s[k]);
      if (q.any ? !ok.length : ok.length < ks.length) return ks.map(k => `${ABN[k]} ${q.s[k]}`).join(q.any ? ' o ' : ' e ');
    }
    return '';
  }
  function tipOf(key) {
    const t = B.tips || {},
      out = [];
    (W ? W.role : []).forEach(r => {
      if (t[r] && t[r][key]) out.push(t[r][key]);
    });
    return out[0] || '';
  }
  const isDef = (k, v) => {
    const d = B.def && B.def[W.L];
    if (!d) return false;
    if (k === 'feat') return d.feat === v;
    if (k === 'asi') return !!d.asi;
    return (d[k] || []).indexOf(v) >= 0;
  };
  function score(roles, key, k) {
    let s = 0;
    (roles || []).forEach(r => {
      if (W.role.indexOf(r) >= 0) s += 2;
    });
    if (tipOf(key)) s += 5;
    if (k && isDef(k, key)) s += 3;
    return s;
  }
  function optCard(o) {
    // {id,n,sub,desc,roles,on,dis,why,act,badge}
    return (
      '<button class="lwo' +
      (o.on ? ' on' : '') +
      (o.dis ? ' dis' : '') +
      `" data-a="lw" data-v="${esc(o.act)}"` +
      (o.dis ? ' disabled' : '') +
      `><span class="lwh"><b>${esc(o.n)}</b>${o.badge || ''}</span>` +
      (o.sub ? `<small>${esc(o.sub)}</small>` : '') +
      (o.why ? `<em class="tip">${esc(o.why)}</em>` : '') +
      (o.desc ? `<span class="lwd">${o.desc}</span>` : '') +
      ((o.roles || []).length
        ? '<span class="lwr">' +
          o.roles.map(r => `<i class="r-${r}` + (W.role.indexOf(r) >= 0 ? ' me' : '') + `">${esc(ROLEN[r] || r)}</i>`).join('') +
          '</span>'
        : '') +
      '</button>'
    );
  }
  const badges = (key, k, src) =>
    (isDef(k, key) ? '<u class="pv">previsto</u>' : '') +
    (tipOf(key) ? '<u class="cs">consigliato</u>' : '') +
    (src && typeof OFF !== 'undefined' && OFF.has(src) ? '<u class="ma">da approvare col master</u>' : '');
  function filterBar() {
    const f = W.f || 'rec';
    return (
      `<div class="lwf"><input type="search" data-lwq placeholder="Cerca" value="${esc(W.q || '')}" aria-label="Cerca"><span class="lwc">` +
      [
        ['rec', 'Consigliati'],
        ['all', 'Tutti']
      ]
        .concat((typeof ROLES !== 'undefined' ? ROLES : []).map(r => [r[0], r[1]]))
        .map(x => '<button class="' + (f === x[0] ? 'on' : '') + `" data-a="lw" data-v="f:${x[0]}">${esc(x[1])}</button>`)
        .join('') +
      '</span></div>'
    );
  }
  function pass(o, roles, key, k) {
    const q = (W.q || '').trim().toLowerCase();
    if (q && `${o.n} ${o.d || ''}`.toLowerCase().indexOf(q) < 0) return false;
    const f = W.f || 'rec';
    if (f === 'all') return true;
    if (f === 'rec') return score(roles, key, k) >= 2 || o.on;
    return (roles || []).indexOf(f) >= 0 || o.on;
  }

  // ---- i passi
  let W = null;
  const sameSet = (a, b) => a.length === b.length && a.every(x => b.indexOf(x) >= 0);
  function wSteps(L) {
    const pts = (B.pts && B.pts[L]) || [];
    if (!pts.length && !B.prep) return ['fine'];
    const st = ['ruolo'];
    pts.forEach((p, i) => st.push(`p${i}`));
    if (B.prep) st.push('prep');
    st.push('fine');
    return st;
  }
  function wOpen(L, mode) {
    const o = document.getElementById('lvup');
    if (o) o.remove();
    const c = clone((S.ch && S.ch[L]) || (B.def && B.def[L]) || {});
    W = {
      L: L,
      mode: mode || 'up',
      i: 0,
      c: c,
      role: (S.role && S.role.length ? S.role : B.role || []).slice(),
      prep: null,
      f: 'rec',
      q: '',
      tab: c.feat ? 'feat' : 'asi'
    };
    // Indietro di Android: un passo indietro nella procedura, e dal primo passo la chiude come «Più tardi»
    W.ov = p => {
      if (!W) return;
      if (W.i > 0) {
        W.i--;
        W.q = '';
        wDraw(true);
        ovPush(W.ov);
      } else {
        W.popped = 1;
        ACT.lw('later');
      }
    };
    ovPush(W.ov);
    if (mode === 'prep') {
      W.steps = ['prep'];
      W.prep = prepNow(S.L);
    } else W.steps = wSteps(L);
    const w = document.createElement('div');
    w.id = 'lvup';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-label', mode === 'prep' ? 'Incantesimi preparati' : `Livello ${L}`);
    document.body.appendChild(w);
    wDraw(true);
    if (mode !== 'prep') {
      API.buzz([30, 40, 30, 40, 120]);
      emit('lvopen', {L: L, mode: mode});
    }
    requestAnimationFrame(() => w.classList.add('on'));
  }
  function wPt() {
    const s = W.steps[W.i];
    return s && s[0] === 'p' && s !== 'prep' ? (B.pts[W.L] || [])[+s.slice(1)] : null;
  }
  // la scheda dopo le scelte in prova: al nuovo livello, o al livello attuale se si rivedono scelte già fatte
  const wQ = prep =>
    W.mode === 'prep' ? snapAt(S.L, null, null, prep) : W.mode === 'edit' ? snapAt(S.L, W.c, W.L, prep) : snapAt(W.L, W.c, W.L, prep);
  function wDraw(first) {
    const w = document.getElementById('lvup');
    if (!w) return;
    const s = W.steps[W.i];
    let h = '<div class="lvw">';
    if (W.mode !== 'prep')
      h +=
        '<div class="lvh' +
        (W.i ? ' sm' : '') +
        '">' +
        (W.i ? '' : '<div class="lvp" aria-hidden="true"></div>') +
        `<small>${esc(C.name)}</small><b class="lvb` +
        (first ? ' an' : '') +
        `" aria-hidden="true">${W.L}</b><h2>Livello ${W.L}</h2></div>`;
    W.an = !!first;
    if (W.steps.length > 1)
      h +=
        '<div class="lwst" aria-hidden="true">' +
        W.steps.map((x, i) => '<i class="' + (i < W.i ? 'd' : i === W.i ? 'c' : '') + '"></i>').join('') +
        '</div>';
    h += wBody(s);
    const ok = wValid(s);
    h +=
      '<div class="lvk">' +
      (W.i > 0
        ? '<button class="btn ghost" data-a="lw" data-v="back">Indietro</button>'
        : '<button class="btn ghost" data-a="lw" data-v="later">' + (W.mode === 'up' ? 'Più tardi' : 'Chiudi') + '</button>') +
      (s === 'fine'
        ? '<button class="btn acc" data-a="lw" data-v="ok">' +
          (W.mode === 'up' ? `Sali al livello ${W.L}` : 'Conferma le scelte') +
          '</button>'
        : s === 'prep' && W.mode === 'prep'
          ? '<button class="btn acc" data-a="lw" data-v="okprep"' + (ok ? '' : ' disabled') + '>Prepara</button>'
          : '<button class="btn acc" data-a="lw" data-v="next"' +
            (ok ? '' : ' disabled') +
            '>' +
            (ok ? 'Avanti' : wMissing(s)) +
            '</button>') +
      '</div></div>';
    const y = first ? 0 : w.scrollTop;
    w.innerHTML = h;
    w.scrollTop = y;
    const q = w.querySelector('[data-lwq]');
    if (q && W.focusQ) {
      q.focus();
      const n = q.value.length;
      try {
        q.setSelectionRange(n, n);
      } catch (e) {}
    }
  }
  function wBody(s) {
    if (s === 'ruolo') {
      const p = C.path.find(x => x.lv === W.L),
        pts = (B.pts && B.pts[W.L]) || [];
      let h =
        '<div class="lvs"><h3>Che ruolo vuoi avere nel gruppo?</h3><p class="lwi">Scegline uno o due: le opzioni adatte saranno in cima, con il motivo.</p><div class="lwrl">' +
        (typeof ROLES !== 'undefined' ? ROLES : [])
          .map(
            r =>
              '<button class="' +
              (W.role.indexOf(r[0]) >= 0 ? 'on' : '') +
              `" data-a="lw" data-v="role:${r[0]}"><b>${esc(r[1])}</b><small>${esc(r[2])}</small></button>`
          )
          .join('') +
        '</div></div>';
      h +=
        '<div class="lvs"><h3>A questo livello</h3>' +
        (pts.length
          ? '<p class="lwi">Sceglierai: ' +
            pts
              .map(x => ({asi: 'punteggi o un talento', cant: 'un trucchetto', spell: 'un incantesimo nuovo', inv: 'una supplica'})[x.k])
              .join(', ') +
            (B.prep ? ', e gli incantesimi preparati' : '') +
            '.</p>'
          : '<p class="lwi">Nessuna scelta da fare: ' +
            (B.prep ? 'puoi rivedere gli incantesimi preparati, poi vedi' : 'vedi') +
            ' cosa cambia.</p>') +
        (p
          ? `<details class="lwp"><summary>Il percorso previsto per ${esc(C.name.split(' ')[0])}</summary><p>` +
            p.d.split('\n').map(esc).join('<br>') +
            '</p></details>'
          : '') +
        '</div>';
      return h;
    }
    if (s === 'fine') {
      const P = snapAt(S.L),
        Q = wQ(B.prep ? W.prep : null),
        sec = lvDiff(P, Q);
      return (
        '<div class="lvs"><h3>Cosa cambia</h3><p class="lwi">Controlla, poi conferma. Le scelte si possono rivedere dai Privilegi.</p></div>' +
        sec.map((x, i) => '<div class="lvs' + (W.an ? ' an' : '') + `" style="--i:${i}"><h3>${x[0]}</h3>${x[1]}</div>`).join('')
      );
    }
    if (s === 'prep') return wPrep();
    const pt = wPt();
    if (!pt) return '';
    if (pt.k === 'asi') return wAsi();
    if (pt.k === 'cant' || pt.k === 'spell') return wSpell(pt);
    if (pt.k === 'inv') return wInv(pt);
    return '';
  }
  function wBefore() {
    return snapAt(Math.max(3, W.L - 1));
  }
  function wAsi() {
    const A = wBefore(),
      c = W.c;
    let h =
      '<div class="lvs"><h3>Punteggi o talento</h3><div class="lwtab"><button class="' +
      (W.tab === 'asi' ? 'on' : '') +
      '" data-a="lw" data-v="tab:asi">Aumenta i punteggi</button><button class="' +
      (W.tab === 'feat' ? 'on' : '') +
      '" data-a="lw" data-v="tab:feat">Scegli un talento</button></div>';
    if (W.tab === 'asi') {
      const a = c.asi || {},
        used = Object.values(a).reduce((t, x) => t + x, 0);
      h +=
        `<p class="lwi">Due punti: +2 a una caratteristica o +1 a due. Massimo 20. Ti restano <b>${2 - used}</b>.</p><div class="lwab">` +
        AB.map(x => {
          const k = x[0],
            v = A.a[k],
            n = v + (a[k] || 0),
            t = tipOf(k);
          return (
            '<div class="lwar' +
            (a[k] ? ' on' : '') +
            `"><span class="nm">${x[1]}` +
            (t ? `<em class="tip">${esc(t)}</em>` : '') +
            `</span><span class="vv">${v}` +
            (a[k] ? ` → <b>${n}</b>` : '') +
            ` <small>(${sg(mod(n))})</small></span><button class="btn sm" data-a="lw" data-v="asi:${k}:-1"` +
            (a[k] ? '' : ' disabled') +
            ` aria-label="Togli un punto a ${x[1]}">−</button><button class="btn sm" data-a="lw" data-v="asi:${k}:1"` +
            (used < 2 && n < 20 && (a[k] || 0) < 2 ? '' : ' disabled') +
            ` aria-label="Aggiungi un punto a ${x[1]}">+</button></div>`
          );
        }).join('') +
        '</div></div>';
      return h;
    }
    h += `</div>${filterBar()}`;
    const taken = (C.feats3 || []).concat(
      D.CH.filter(([l]) => l !== W.L)
        .map(([l, x]) => x.feat)
        .filter(Boolean)
    );
    const list = (typeof FEATS !== 'undefined' ? FEATS : [])
      .map(f => ({f, why: featReq(f, A.a), sc: score(f.r, f.id, 'feat')}))
      .filter(x => !(x.why && /^solo per/.test(x.why)) && taken.indexOf(x.f.id) < 0)
      .filter(x => pass({n: x.f.n, d: x.f.d, on: c.feat === x.f.id}, x.f.r, x.f.id, 'feat'))
      .sort((a, b) => (b.f.id === c.feat) - (a.f.id === c.feat) || !!a.why - !!b.why || b.sc - a.sc || a.f.n.localeCompare(b.f.n));
    h +=
      '<div class="lwl">' +
      (list.length
        ? list
            .map(x => {
              const f = x.f,
                on = c.feat === f.id;
              const sub = (SRC[f.src] || f.src) + (f.ab ? ' · ' + f.ab.map(k => ABN[k]).join(' o ') + ' +1' : '');
              let o = optCard({
                n: f.n,
                sub: sub,
                desc: esc(f.d) + (x.why ? `<span class="req">Requisito: ${esc(x.why)}</span>` : ''),
                roles: f.r,
                on: on,
                dis: !!x.why,
                why: tipOf(f.id),
                act: `feat:${f.id}`,
                badge: badges(f.id, 'feat', f.src)
              });
              if (on) o += wFeatPick(f, A);
              return o;
            })
            .join('')
        : '<p class="lwi">Nessun talento con questi filtri.</p>') +
      '</div>';
    return h;
  }
  function wFeatPick(f, A) {
    const c = W.c,
      pk = c.pick || {};
    let h = '<div class="lwsub">';
    if (f.ab && f.ab.length > 1)
      h +=
        '<p>Quale caratteristica aumenta di 1?</p><div class="lwch">' +
        f.ab
          .map(
            k =>
              '<button class="' +
              (c.ab === k ? 'on' : '') +
              `" data-a="lw" data-v="fab:${k}"` +
              (A.a[k] >= 20 ? ' disabled' : '') +
              `>${ABN[k]} ${A.a[k]}</button>`
          )
          .join('') +
        '</div>';
    const p = f.pick || {};
    if (p.opt)
      h +=
        '<p>Scegli:</p><div class="lwch">' +
        p.opt
          .map(x => '<button class="' + (pk.opt === x ? 'on' : '') + `" data-a="lw" data-v="fopt:${esc(x)}">${esc(x)}</button>`)
          .join('') +
        '</div>';
    if (p.sk) {
      const have = A.skills;
      h +=
        '<p>Competenza in ' +
        (p.sk > 1 ? `${p.sk} abilità` : 'un’abilità') +
        ' (' +
        (pk.sk || []).length +
        ` di ${p.sk}):</p><div class="lwch">` +
        SK.filter(x => have.indexOf(x[0]) < 0)
          .map(
            x =>
              '<button class="' +
              ((pk.sk || []).indexOf(x[0]) >= 0 ? 'on' : '') +
              `" data-a="lw" data-v="fsk:${esc(x[0])}">${esc(x[0])}</button>`
          )
          .join('') +
        '</div>';
    }
    if (p.exp) {
      const have = A.skills.concat(pk.sk || []).filter(x => A.exp.indexOf(x) < 0);
      h +=
        '<p>Maestria (bonus di competenza doppio) in un’abilità che conosci:</p><div class="lwch">' +
        have
          .map(
            x =>
              '<button class="' + ((pk.exp || []).indexOf(x) >= 0 ? 'on' : '') + `" data-a="lw" data-v="fexp:${esc(x)}">${esc(x)}</button>`
          )
          .join('') +
        '</div>';
    }
    if (p.txt)
      h += `<p>${esc(p.txt)}:</p><input class="lwtx" data-lwt value="${esc(pk.txt || '')}" placeholder="Scrivilo qui: la scheda lo ricorda nei Privilegi">`;
    return `${h}</div>`;
  }
  function spellOpts(pt, lvOk) {
    const ls = pt.list || '',
      extra = pt.extra || [];
    return Object.values(LIBSP)
      .filter(x => (x.lists.split('').some(l => ls.indexOf(l) >= 0) || extra.indexOf(x.n) >= 0) && lvOk(x.lv))
      .concat(C.spells.filter(x => extra.indexOf(x.n) >= 0 && lvOk(x.lv) && !LIBSP[x.n]).map(x => Object.assign({role: [], src: ''}, x)));
  }
  function wSpell(pt) {
    const A = wBefore(),
      c = W.c,
      key = pt.k === 'cant' ? 'cant' : 'sp',
      sel = c[key] || [],
      n = pt.n || 1,
      mx = pt.k === 'cant' ? 0 : maxSlot(W.L);
    const lvOk = pt.k === 'cant' ? l => l === 0 : l => l >= 1 && l <= mx,
      known = A.known;
    let h =
      '<div class="lvs"><h3>' +
      (pt.k === 'cant' ? 'Un trucchetto nuovo' : 'Un incantesimo nuovo') +
      '</h3><p class="lwi">' +
      (pt.k === 'cant'
        ? `Dalla lista del ${LISTS[pt.list]}. Si lancia a volontà.`
        : `Dalla lista del ${LISTS[pt.list]}` + (pt.extra ? ' e del tuo patrono' : '') + `, fino al ${mx}° livello.`) +
      ` Scelti: <b>${sel.length} di ${n}</b>.</p></div>${filterBar()}`;
    const opts = spellOpts(pt, lvOk)
      .filter(x => known.indexOf(x.n) < 0 || sel.indexOf(x.n) >= 0)
      .filter(x => !(c.swap && c.swap.in === x.n));
    const list = opts
      .filter(x => pass({n: x.n, d: typeof x.d === 'function' ? '' : x.d, on: sel.indexOf(x.n) >= 0}, x.role, x.n, key))
      .sort(
        (a, b) =>
          (sel.indexOf(b.n) >= 0) - (sel.indexOf(a.n) >= 0) ||
          score(b.role, b.n, key) - score(a.role, a.n, key) ||
          a.lv - b.lv ||
          a.n.localeCompare(b.n)
      );
    h +=
      '<div class="lwl">' +
      list
        .map(x =>
          optCard({
            n: x.n,
            sub:
              (x.lv ? `${x.lv}° livello` : 'trucchetto') +
              ` · ${x.time} · ${x.range}` +
              (x.conc ? ' · concentrazione' : '') +
              (x.rit ? ' · rituale' : ''),
            desc: esc(fn(x.d, D)),
            roles: x.role,
            on: sel.indexOf(x.n) >= 0,
            why: tipOf(x.n),
            act: `${key}:${x.n}`,
            badge: badges(x.n, key, x.src)
          })
        )
        .join('') +
      '</div>';
    if (pt.swap) {
      const sw = c.swap || {},
        can = known.map(lookSp).filter(x => x && x.lv >= 1 && !x.g && !x.rit && (!x.tag || x.tag === 'Altrove'));
      h +=
        '<div class="lvs"><h3>Sostituire un incantesimo che conosci</h3><p class="lwi">Facoltativo: a ogni livello puoi cambiarne uno con un altro della lista.</p><div class="lwch">' +
        can
          .map(x => '<button class="' + (sw.out === x.n ? 'on' : '') + `" data-a="lw" data-v="swo:${esc(x.n)}">${esc(x.n)}</button>`)
          .join('') +
        '</div>';
      if (sw.out) {
        const ins = spellOpts(pt, l => l >= 1 && l <= mx)
          .filter(x => known.indexOf(x.n) < 0 && sel.indexOf(x.n) < 0)
          .sort((a, b) => score(b.role, b.n, 'sp') - score(a.role, a.n, 'sp') || a.lv - b.lv);
        h +=
          `<p class="lwi">Al posto di ${esc(sw.out)}:</p><div class="lwch">` +
          ins
            .map(
              x =>
                '<button class="' +
                (sw.in === x.n ? 'on' : '') +
                `" data-a="lw" data-v="swi:${esc(x.n)}">${esc(x.n)} <small>${x.lv}°</small></button>`
            )
            .join('') +
          '</div>';
      }
      h += '</div>';
    }
    return h;
  }
  function invReq(f, A) {
    if (f.lv && W.L < f.lv) return `dal ${f.lv}° livello`;
    if (f.p && f.p !== C.pactBoon) return `serve il Patto del ${f.p}`;
    if (f.req === 'Deflagrazione Occulta' && A.known.indexOf('Deflagrazione Occulta') < 0) return 'serve Deflagrazione Occulta';
    if (f.req && /Sortilegio/.test(f.req) && A.known.indexOf('Sortilegio') < 0) return 'serve Sortilegio';
    return '';
  }
  function wInv(pt) {
    const A = wBefore(),
      c = W.c,
      sel = c.inv || [],
      n = pt.n || 1,
      have = A.inv;
    let h = `<div class="lvs"><h3>Una supplica nuova</h3><p class="lwi">Scelte: <b>${sel.length} di ${n}</b>.</p></div>${filterBar()}`;
    const list = (typeof INVS !== 'undefined' ? INVS : [])
      .filter(f => have.indexOf(f.id) < 0 || sel.indexOf(f.id) >= 0)
      .map(f => ({f, why: invReq(f, A)}))
      .filter(x => !/^serve il Patto/.test(x.why))
      .filter(x => pass({n: x.f.n, d: x.f.d, on: sel.indexOf(x.f.id) >= 0}, x.f.r, x.f.id, 'inv'))
      .sort(
        (a, b) =>
          (sel.indexOf(b.f.id) >= 0) - (sel.indexOf(a.f.id) >= 0) ||
          !!a.why - !!b.why ||
          score(b.f.r, b.f.id, 'inv') - score(a.f.r, a.f.id, 'inv') ||
          a.f.n.localeCompare(b.f.n)
      );
    h +=
      '<div class="lwl">' +
      list
        .map(x =>
          optCard({
            n: x.f.n,
            sub: (SRC[x.f.src] || x.f.src) + (x.f.lv ? ` · dal ${x.f.lv}° livello` : ''),
            desc: esc(x.f.d) + (x.why ? `<span class="req">Requisito: ${esc(x.why)}</span>` : ''),
            roles: x.f.r,
            on: sel.indexOf(x.f.id) >= 0,
            dis: !!x.why,
            why: tipOf(x.f.id),
            act: `inv:${x.f.id}`,
            badge: badges(x.f.id, 'inv', x.f.src)
          })
        )
        .join('') +
      '</div>';
    if (pt.swap) {
      const sw = c.invSwap || {};
      h +=
        '<div class="lvs"><h3>Sostituire una supplica</h3><p class="lwi">Facoltativo: puoi cambiarne una che conosci.</p><div class="lwch">' +
        have
          .map(
            id =>
              '<button class="' +
              (sw.out === id ? 'on' : '') +
              `" data-a="lw" data-v="iso:${id}">` +
              esc((INV[id] || {}).n || id) +
              '</button>'
          )
          .join('') +
        '</div>';
      if (sw.out)
        h +=
          '<div class="lwch">' +
          (typeof INVS !== 'undefined' ? INVS : [])
            .filter(f => have.indexOf(f.id) < 0 && sel.indexOf(f.id) < 0 && !invReq(f, A))
            .map(f => '<button class="' + (sw.in === f.id ? 'on' : '') + `" data-a="lw" data-v="isi:${f.id}">${esc(f.n)}</button>`)
            .join('') +
          '</div>';
      h += '</div>';
    }
    return h;
  }
  function wPrep() {
    const L = W.mode === 'up' ? W.L : S.L,
      Q = wQ(),
      N = Q.prepN,
      mx = Q.maxSl;
    if (!W.prep) W.prep = (S.prep && S.prep.length ? prepNow(S.L) : prepDefault(L)).slice();
    const always = C.spells.filter(x => x.lv >= 1 && x.tag && !x.prep && (x.from || 1) <= L && (x.to || 20) >= L).map(x => x.n);
    const sel = W.prep.filter(n => {
      const x = lookSp(n);
      return x && x.lv <= mx;
    });
    W.prep = sel;
    const h =
      `<div class="lvs"><h3>Incantesimi preparati</h3><p class="lwi">Ne prepari <b>${N}</b> dalla lista del ${LISTS[B.prep.list]}, fino al ${mx}° livello. Di regola li cambi dopo un riposo lungo. Scelti: <b>${sel.length} di ${N}</b>.</p>` +
      (always.length ? `<p class="lwi">Sempre preparati, in più: ${always.map(esc).join(', ')}.</p>` : '') +
      `</div>${filterBar()}`;
    const opts = Object.values(LIBSP)
      .filter(x => x.lists.indexOf(B.prep.list) >= 0 && x.lv >= 1 && x.lv <= mx && always.indexOf(x.n) < 0)
      .concat(C.spells.filter(x => x.prep && !LIBSP[x.n] && x.lv <= mx).map(x => Object.assign({role: [], src: ''}, x)));
    const list = opts
      .filter(x => pass({n: x.n, d: typeof x.d === 'function' ? '' : x.d, on: sel.indexOf(x.n) >= 0}, x.role, x.n, 'prep'))
      .sort(
        (a, b) =>
          (sel.indexOf(b.n) >= 0) - (sel.indexOf(a.n) >= 0) ||
          a.lv - b.lv ||
          score(b.role, b.n, 'prep') - score(a.role, a.n, 'prep') ||
          a.n.localeCompare(b.n)
      );
    return (
      `${h}<div class="lwl">` +
      list
        .map(x => {
          const sp = lookSp(x.n) || x;
          return optCard({
            n: x.n,
            sub: `${x.lv}° livello · ${sp.time} · ${sp.range}` + (sp.conc ? ' · concentrazione' : ''),
            desc: esc(fn(sp.d, D)),
            roles: x.role || [],
            on: sel.indexOf(x.n) >= 0,
            dis: sel.indexOf(x.n) < 0 && sel.length >= N,
            why: tipOf(x.n),
            act: `prep:${x.n}`,
            badge:
              (prepDefault(L).indexOf(x.n) >= 0 ? '<u class="pv">previsto</u>' : '') + (tipOf(x.n) ? '<u class="cs">consigliato</u>' : '')
          });
        })
        .join('') +
      '</div>'
    );
  }
  function wValid(s) {
    if (s === 'ruolo') return W.role.length > 0;
    if (s === 'fine') return true;
    if (s === 'prep') {
      const Q = wQ();
      return (W.prep || []).length <= Q.prepN && (W.prep || []).length > 0;
    }
    const pt = wPt();
    if (!pt) return true;
    const c = W.c;
    if (pt.k === 'asi') {
      if (W.tab === 'asi') return Object.values(c.asi || {}).reduce((t, x) => t + x, 0) === 2;
      const f = FEAT[c.feat];
      if (!f) return false;
      const p = f.pick || {},
        pk = c.pick || {};
      if (f.ab && f.ab.length > 1 && !c.ab) return false;
      if (p.opt && !pk.opt) return false;
      if (p.sk && (pk.sk || []).length !== p.sk) return false;
      if (p.exp && (pk.exp || []).length !== 1) return false;
      return true;
    }
    if (pt.k === 'cant') return (c.cant || []).length === (pt.n || 1);
    if (pt.k === 'spell') return (c.sp || []).length === (pt.n || 1) && (!c.swap || !c.swap.out || !!c.swap.in);
    if (pt.k === 'inv') return (c.inv || []).length === (pt.n || 1) && (!c.invSwap || !c.invSwap.out || !!c.invSwap.in);
    return true;
  }
  function wMissing(s) {
    if (s === 'ruolo') return 'Scegli un ruolo';
    if (s === 'prep') return 'Troppi incantesimi';
    const pt = wPt();
    if (!pt) return 'Avanti';
    if (pt.k === 'asi') return W.tab === 'asi' ? 'Distribuisci i 2 punti' : 'Completa il talento';
    return 'Scegli prima';
  }
  ACT.lw = v => {
    if (!W) return;
    const [k, ...r] = String(v).split(':'),
      a = r.join(':'),
      c = W.c;
    W.focusQ = false;
    const tog = (arr, x, n) => {
      const i = arr.indexOf(x);
      if (i >= 0) arr.splice(i, 1);
      else {
        if (n === 1) arr.length = 0;
        if (arr.length < n) arr.push(x);
      }
      return arr;
    };
    if (k === 'later') {
      lvClose();
      if (W.mode === 'up') emit('lvlater', {});
      W = null;
      return;
    }
    if (k === 'back') {
      W.i = Math.max(0, W.i - 1);
      W.q = '';
      wDraw(true);
      return;
    }
    if (k === 'next') {
      if (!wValid(W.steps[W.i])) return;
      W.i = Math.min(W.steps.length - 1, W.i + 1);
      W.q = '';
      W.f = 'rec';
      wDraw(true);
      return;
    }
    if (k === 'ok') {
      const L = W.L;
      commit();
      S.ch = Object.assign({}, S.ch || {});
      S.ch[L] = clone(W.c);
      if (W.tab === 'asi') {
        delete S.ch[L].feat;
        delete S.ch[L].ab;
        delete S.ch[L].pick;
      } else delete S.ch[L].asi;
      S.role = W.role.slice();
      if (B.prep && W.prep)
        S.prep = sameSet(W.prep, prepDefault(W.mode === 'up' ? L : S.L)) && !(S.prep && S.prep.length) ? null : W.prep.slice();
      lvClose();
      const up = W.mode === 'up' && L > S.L;
      W = null;
      if (up) {
        setLevel(L, true);
        try {
          document.body.classList.add('lvflash');
          setTimeout(() => document.body.classList.remove('lvflash'), 1300);
        } catch (e) {}
      } else {
        soft();
        say({rows: [{big: '✓', cls: 'acc', l: 'Scelte aggiornate', s: 'la scheda è ricalcolata'}], btns: [{t: 'Annulla', a: 'undo'}]});
      }
      return;
    }
    if (k === 'okprep') {
      commit();
      const n = W.prep.length;
      S.prep = sameSet(W.prep, prepDefault(S.L)) ? null : W.prep.slice();
      lvClose();
      W = null;
      soft();
      say({rows: [{big: '✓', cls: 'acc', l: 'Incantesimi preparati', s: `${n} pronti`}], btns: [{t: 'Annulla', a: 'undo'}]});
      return;
    }
    if (k === 'role') {
      tog(W.role, a, 2);
      if (W.role.length > 2) W.role.shift();
    } else if (k === 'f') W.f = a;
    else if (k === 'tab') {
      W.tab = a;
    } else if (k === 'asi') {
      const [ab, d] = a.split(':');
      c.asi = c.asi || {};
      c.asi[ab] = Math.max(0, (c.asi[ab] || 0) + +d);
      if (!c.asi[ab]) delete c.asi[ab];
    } else if (k === 'feat') {
      if (c.feat === a) {
        delete c.feat;
        delete c.ab;
        delete c.pick;
      } else {
        c.feat = a;
        delete c.ab;
        c.pick = {};
        const f = FEAT[a];
        if (f && f.ab && f.ab.length > 1) {
          const t = f.ab.find(x => tipOf(x));
          if (t) c.ab = t;
        }
      }
    } else if (k === 'fab') c.ab = a;
    else if (k === 'fopt') {
      c.pick = c.pick || {};
      c.pick.opt = a;
    } else if (k === 'fsk') {
      c.pick = c.pick || {};
      c.pick.sk = tog(c.pick.sk || [], a, ((FEAT[c.feat] || {}).pick || {}).sk || 1);
    } else if (k === 'fexp') {
      c.pick = c.pick || {};
      c.pick.exp = tog(c.pick.exp || [], a, 1);
    } else if (k === 'cant' || k === 'sp') {
      const pt = wPt();
      c[k] = tog(c[k] || [], a, (pt && pt.n) || 1);
    } else if (k === 'swo') {
      c.swap = c.swap && c.swap.out === a ? null : {out: a, in: null};
    } else if (k === 'swi') {
      if (c.swap) c.swap.in = c.swap.in === a ? null : a;
    } else if (k === 'inv') {
      const pt = wPt();
      c.inv = tog(c.inv || [], a, (pt && pt.n) || 1);
    } else if (k === 'iso') {
      c.invSwap = c.invSwap && c.invSwap.out === a ? null : {out: a, in: null};
    } else if (k === 'isi') {
      if (c.invSwap) c.invSwap.in = c.invSwap.in === a ? null : a;
    } else if (k === 'prep') {
      const Q = wQ();
      W.prep = W.prep || [];
      const i = W.prep.indexOf(a);
      if (i >= 0) W.prep.splice(i, 1);
      else if (W.prep.length < Q.prepN) W.prep.push(a);
    }
    wDraw();
  };
  document.addEventListener('input', e => {
    if (!W) return;
    const t = e.target;
    if (t.hasAttribute && t.hasAttribute('data-lwq')) {
      W.q = t.value;
      W.focusQ = true;
      wDraw();
    } else if (t.hasAttribute && t.hasAttribute('data-lwt')) {
      W.c.pick = W.c.pick || {};
      W.c.pick.txt = t.value;
    }
  });
  function levelUp(L) {
    if (LVS.indexOf(L) < 0 || L <= S.L) return;
    wOpen(L, 'up');
  }
  const lvClose = () => {
    if (W && W.ov && !W.popped && OV[OV.length - 1] === W.ov) ovDone();
    const o = document.getElementById('lvup');
    if (!o) return;
    o.classList.remove('on');
    o.classList.add('out');
    setTimeout(() => o.remove(), still ? 0 : 380);
  };
  ACT.lvredo = v => {
    const L = +v;
    if (L < 4 || L > S.L) return;
    wOpen(L, 'edit');
  };
  ACT.prepOpen = () => {
    if (B.prep) wOpen(S.L, 'prep');
  };

  ACT.reset = () => {
    if (!arm('reset')) return;
    commit();
    const k = {L: S.L, tab: S.tab, notes: S.notes, purse: S.purse};
    S = Object.assign(DEF(), k);
    soft();
    say({rows: [{big: '↺', l: 'Scheda azzerata', s: 'note e borsa restano'}], btns: [{t: 'Annulla', a: 'undo'}]});
  };
  ACT.fear = () => {
    S.fear = !S.fear;
    soft();
    emit('fear', {on: S.fear});
  };
  ACT.view = (v, el, pop) => {
    const w = $('#view'),
      o = v === '1' || v === '2',
      was = w.classList.contains('on');
    if (o && !was) ovPush(p => ACT.view('0', null, p));
    if (!o && was && pop !== true) ovDone();
    w.classList.toggle('on', o);
    w.classList.toggle('sc', v === '2');
    if (o) {
      w.querySelector('.cap').textContent = C.name;
      emit('view', {});
    }
  };
  ACT.goto = v => {
    const sp = spell(v),
      t = sp ? 'magia' : 'doti';
    ACT.tab(t);
    requestAnimationFrame(() => {
      let x = null;
      if (sp)
        $$('#s-magia details').forEach(d => {
          const n = d.querySelector('.nm');
          if (n && n.textContent === v) {
            d.open = true;
            x = d;
          }
        });
      else
        $$('#s-doti .feat').forEach(f => {
          const h = f.querySelector('h3');
          if (h && h.textContent === v) {
            f.open = true;
            x = f;
          }
        });
      if (x) {
        x.scrollIntoView({block: 'center', behavior: still ? 'auto' : 'smooth'});
        x.classList.remove('hl');
        void x.offsetWidth;
        x.classList.add('hl');
      }
    });
  };

  /* ================= rendering ================= */
  const card = (t, body, o) => {
    o = o || {};
    return (
      '<div class="card' +
      (o.cls ? ` ${o.cls}` : '') +
      '"' +
      (o.id ? ` id="${o.id}"` : '') +
      `><div class="ch"><h2>${t}</h2>${o.x || ''}</div>${body}</div>`
    );
  };
  function pips(g, id, max, filled, o) {
    o = o || {};
    let h = '';
    for (let i = 0; i < max; i++)
      h +=
        '<button class="pp' +
        (o.sq ? ' sq' : '') +
        (i < filled ? ' f' : '') +
        `" data-a="pip" data-g="${g}" data-id="${id || ''}" data-i="${i}" data-max="${max}" aria-label="${o.lab || ''} ${i + 1}"></button>`;
    return `<div class="pips">${h}</div>`;
  }
  function head() {
    if ($('#h-name').textContent !== C.name) $('#h-name').textContent = C.name;
    // il livello sta accanto alla classe, come sulla scheda di carta: «Guerriero 3 · Via del Lupo · Umano»
    $('#h-sub').textContent = C.line.replace(/^[^·]*[^·\s]/, m => `${m} ${D.L}`);
    const mh = T.motto ? T.motto(S, D) : '';
    if (mh !== head.m) {
      $('#motto').innerHTML = mh;
      head.m = mh;
    }
    hpHud();
    $('#v-ac b').textContent = D.ac;
    $('#v-ac').classList.toggle('up', D.acUp);
    $('#v-ini b').textContent = sg(D.ini);
    $('#v-spd b').textContent = fmtM(D.speed);
    $('#v-spd').classList.toggle('low', D.speed < D.spB);
    if (C.cast) {
      $('#v-dc b').textContent = D.dc;
    } else {
      $('#v-dc b').textContent = D.pp;
      $('#v-dc span').textContent = 'Perc.';
      $('#v-dc').dataset.v = 'pp';
    }
    document.body.setAttribute('data-hp', S.hp <= 0 ? 'down' : S.hp <= D.hpMax / 4 ? 'low' : '');
    document.body.classList.toggle('fear', !!S.fear);
    const stH = status(),
      stE = $('#status');
    if (stH !== head.st) {
      head.st = stH;
      stE.innerHTML = stH;
      stE.closest('header').classList.toggle('con', !!stH);
      const l = stE.firstChild;
      if (l) requestAnimationFrame(() => l.classList.toggle('ov', l.scrollWidth > l.clientWidth + 2));
    }
    const nb = $('nav [data-v="scontro"]');
    if (nb) nb.classList.toggle('dot', !!S.round || S.hp <= 0);
  }
  /* il nome sta sempre su una riga: se non ci entra, si stringe quanto basta */
  function fitName() {
    const h = $('#h-name');
    h.style.fontSize = '';
    const w = h.clientWidth,
      s = h.scrollWidth;
    if (w && s > w) h.style.fontSize = Math.max(0.66, (w / s) * 0.985) * parseFloat(getComputedStyle(h).fontSize) + 'px';
  }
  addEventListener('resize', fitName);
  try {
    document.fonts.ready.then(fitName);
  } catch (e) {}
  /* la barra dei PF nell'intestazione: il riempimento scende subito, una scia chiara lo segue e mostra quanto si è appena perso */
  let hpPrev = null,
    hpT = 0;
  function hpHud() {
    const el = $('#v-hp');
    if (!el) return;
    el.querySelector('b').innerHTML = S.hp + (S.thp ? `<i>+${S.thp}</i>` : '') + '<small>/' + D.hpMax + '</small>';
    let bar = el.querySelector('.hpb');
    if (!bar) {
      bar = document.createElement('i');
      bar.className = 'hpb';
      bar.setAttribute('aria-hidden', 'true');
      bar.innerHTML = '<s></s><u></u><em></em>';
      el.appendChild(bar);
    }
    const M = Math.max(1, D.hpMax),
      p = Math.max(0, Math.min(100, (100 * S.hp) / M)),
      tp = S.thp ? Math.min(100 - p, (100 * S.thp) / M) : 0;
    const u = bar.querySelector('u'),
      tr = bar.querySelector('s'),
      em = bar.querySelector('em');
    u.style.width = `${p}%`;
    em.style.left = `${p}%`;
    em.style.width = `${tp}%`;
    el.classList.toggle('mid', S.hp > 0 && p <= 50 && p > 25);
    el.classList.toggle('lowhp', S.hp > 0 && p <= 25);
    el.classList.toggle('zero', S.hp <= 0);
    el.setAttribute('aria-label', `Punti ferita ${S.hp} su ${D.hpMax}` + (S.thp ? `, più ${S.thp} temporanei` : ''));
    const tot = S.hp + (S.thp || 0);
    if (hpPrev != null && tot !== hpPrev && !still) {
      el.classList.remove('hit', 'heal');
      void el.offsetWidth;
      el.classList.add(tot < hpPrev ? 'hit' : 'heal');
      clearTimeout(hpT);
      if (tot < hpPrev) {
        hpT = setTimeout(() => {
          tr.style.width = `${p}%`;
        }, 420);
      } else tr.style.width = `${p}%`;
    } else tr.style.width = `${p}%`;
    hpPrev = tot;
    try {
      if (window.__ecoFX) window.__ecoFX.on('state', {}, API);
    } catch (x) {}
  }
  function status() {
    const o = [];
    if (S.hp <= 0) o.push('<span class="st bad">' + (S.ds[1] >= 3 ? 'Morte' : S.stable ? 'Stabile' : 'A terra') + '</span>');
    if (S.round) o.push(`<span class="st">Round ${S.round}</span>`);
    if (S.conc)
      o.push(`<span class="st c">◆ ${S.conc}` + (S.round && S.concR != null && S.concR <= 100 ? ` · ${S.concR}` : '') + '</span>');
    act().forEach(f => {
      if (!(f.own && f.conc)) o.push(`<span class="st ok">${f.n}` + (S.round && f.r != null && f.r <= 100 ? ` · ${f.r}` : '') + '</span>');
    });
    for (const c in S.cond) if (S.cond[c] && !(c === 'Privo di sensi' && S.hp <= 0)) o.push(`<span class="st bad">${c}</span>`);
    if (S.exh) o.push(`<span class="st bad">Indebolimento ${S.exh}</span>`);
    if (S.stress) o.push(`<span class="st bad">Stress ${S.stress}</span>`);
    if (S.fear && C.fear) o.push('<span class="st bad">Paura</span>');
    if (S.insp) o.push('<span class="st c">Ispirazione</span>');
    return o.length
      ? `<div class="stl" role="button" tabindex="0" data-a="tab" data-v="scontro" aria-label="Stato">${o.join('')}</div>`
      : '';
  }
  function rScheda() {
    let h = '';
    // ogni caratteristica ha sotto il suo tiro salvezza: due tocchi vicini per la stessa cosa
    h += card(
      'Caratteristiche',
      '<div class="abil">' +
        AB.map(x => {
          const p = D.saves.indexOf(x[0]) >= 0,
            b = D.m[x[0]] + (p ? D.pb : 0);
          return (
            `<div class="abw"><button class="ab" data-a="test" data-k="check" data-ab="${x[0]}" data-b="${D.m[x[0]]}" data-l="Prova di ${x[1]}"><span>${x[0]}</span><u aria-hidden="true">${ABI[x[0]]}</u><b>${sg(D.m[x[0]])}</b><i>${D.a[x[0]]}</i></button><button class="sv` +
            (p ? ' p' : '') +
            `" data-a="test" data-k="save" data-ab="${x[0]}" data-b="${b}" data-l="Tiro salvezza su ${x[1]}" aria-label="Tiro salvezza su ${x[1]} ${sg(b)}"><i class="pip` +
            (p ? ' p' : '') +
            `"></i><span>TS</span><b>${sg(b)}</b></button></div>`
          );
        }).join('') +
        '</div>' +
        (C.saveNote ? `<p class="note">${C.saveNote}</p>` : '')
    );
    h += card(
      'Abilità',
      '<div class="two sk">' +
        SK.map(x => {
          const n = x[0],
            k = x[1],
            p = D.skills.indexOf(n) >= 0,
            e = p && D.exp.indexOf(n) >= 0,
            b = D.m[k] + (p ? D.pb * (e ? 2 : 1) : 0),
            dz = C.skillDis && C.skillDis[n];
          return (
            `<button class="row" data-a="test" data-k="check" data-ab="${k}" data-sk="${n}" data-b="${b}" data-l="${n}"><i class="pip` +
            (p ? ' p' : '') +
            (e ? ' e' : '') +
            `"></i><span class="nm">${n}<small>${k.toUpperCase()}` +
            (dz ? ' · svantaggio' : '') +
            (C.skillNote && C.skillNote[n] ? ` · ${C.skillNote[n]}` : '') +
            `</small></span><span class="v">${sg(b)}</span></button>`
          );
        }).join('') +
        '</div>'
    );
    const c = ctx('check');
    let pp = D.pp;
    const ppd = c.dis.length && !c.adv.length;
    if (ppd) pp -= 5;
    h += card(
      'Sensi e competenze',
      `<div class="kv"><div><b>Percezione passiva</b>${pp}` +
        (ppd ? ' (svantaggio)' : '') +
        (C.senses ? ` · ${C.senses}` : '') +
        `</div><div><b>Linguaggi</b>${C.langs}</div><div><b>Armature e armi</b>${C.profs}</div><div><b>Strumenti</b>${fn(C.tools, D.L, D)}</div></div>`
    );
    h += card(
      'Equipaggiamento',
      `<div class="prose"><p>${fn(C.gear, D.L, D)}</p></div><div class="purse">` +
        COINS.map(
          (x, i) =>
            `<label class="coin"><span>${x[0]}</span><input type="number" inputmode="numeric" min="0" data-coin="${i}" value="${S.purse[i] || 0}" aria-label="Monete di ${x[0]}"><small>${x[1]}</small></label>`
        ).join('') +
        '</div>'
    );
    $('#s-scheda').innerHTML = h;
  }
  function dAvg(e, gwf) {
    let dice = 0,
      mod = 0;
    (
      String(e)
        .replace(/−/g, '-')
        .replace(/\s/g, '')
        .match(/[+-]?[^+-]+/g) || []
    ).forEach(p => {
      const neg = p[0] === '-',
        q = p.replace(/^[+-]/, ''),
        mm = q.match(/^(\d*)d(\d+)$/i);
      if (mm) {
        const n = +mm[1] || 1,
          f = +mm[2];
        const per = gwf ? ((2 / f) * (f + 1)) / 2 + (((f - 2) / f) * (f + 3)) / 2 : (f + 1) / 2;
        dice += (neg ? -1 : 1) * n * per;
      } else mod += (neg ? -1 : 1) * (+q || 0);
    });
    return {dice: dice, mod: mod};
  }
  function ev(a, ac, pw) {
    const h = a.hit - (pw ? 5 : 0),
      da = dAvg(a.dmg, a.gwf),
      avg = da.dice + da.mod + (pw ? 10 : 0),
      cr = avg + da.dice;
    const c = ctx('atk'),
      md = pickMode('', c),
      B = c.dice.some(x => x[0] === '1d4') ? [1, 2, 3, 4] : [0];
    let e = 0,
      ph = 0;
    for (let r = 1; r <= 20; r++) {
      const pr = md === 'adv' ? (r * r - (r - 1) * (r - 1)) / 400 : md === 'dis' ? ((21 - r) * (21 - r) - (20 - r) * (20 - r)) / 400 : 0.05;
      if (r === 20) {
        e += pr * cr;
        ph += pr;
      } else if (r > 1) {
        let q = 0;
        B.forEach(b => {
          if (r + h + b >= ac) q += 1 / B.length;
        });
        e += pr * q * avg;
        ph += pr * q;
      }
    }
    return {e: e, p: ph, md: md, c: c};
  }
  const f1 = x => x.toFixed(1).replace('.', ',');
  function calcHtml() {
    const a = D.atk.find(x => x.heavy);
    if (!a) return '';
    const ac = S.tac || 14,
      k = a.multi || 1;
    const n = ev(a, ac, false),
      p = ev(a, ac, true),
      best = p.e > n.e;
    const why = n.md === 'adv' ? 'con vantaggio' : n.md === 'dis' ? 'con svantaggio' : 'senza vantaggio';
    const t = (x, lab, v, sel, b) =>
      '<button class="ev' +
      (b ? ' best' : '') +
      (sel ? ' sel' : '') +
      `" data-a="gwmset" data-v="${v}"><small>${lab}</small><b>${f1(x.e * k)}</b><i>${Math.round(x.p * 100)}% a segno</i></button>`;
    return (
      `<div class="berS"><div class="trk"><div class="nm">Contro Classe Armatura<small>${why}` +
      (n.c.dice.length ? ' · ' + n.c.dice.map(x => x[1]).join(', ') : '') +
      ' · danni attesi ' +
      (k > 1 ? 'per azione' : 'per attacco') +
      `</small></div><div class="pool"><button class="btn" data-a="tac" data-v="-1" aria-label="Meno">−</button><b>${ac}</b><button class="btn" data-a="tac" data-v="1" aria-label="Più">+</button></div></div><div class="evs">${t(n, 'colpo normale', '0', !on('gwm'), !best)}${t(p, 'colpo potente', '1', on('gwm'), best)}</div></div>`
    );
  }
  function atkRow(a, i) {
    const ic = `<span class="ai" aria-hidden="true">${a.ic || ''}</span>`,
      note = a.save ? String(a.note || '').replace(/TS [^·]+/, m => `${m.trim()} CD ${D.dc} `) : a.note || '',
      hd = `${ic}<div class="nm"><b>${a.n}</b><small>` + String(note).replace(/ · /g, '\u00a0· ') + '</small></div>';
    if (a.kind === 'smite')
      return (
        `<div class="atk">${ic}<div class="nm"><b>${a.n}</b><small>${a.note}` +
        (on('undead') ? ' · +1d8 a non morti e immondi' : '') +
        '</small></div>' +
        D.slots
          .map(
            sl =>
              `<button class="die" data-a="smiterow" data-v="${sl.lv}"` +
              (usedSlot(sl) >= sl.max ? ' disabled' : '') +
              `><small>${sl.lv}° livello</small>${smiteE(sl.lv)}</button>`
          )
          .join('') +
        '</div>'
      );
    if (a.flat != null) return `<div class="atk">${hd}<div class="die st"><small>danni</small>+${a.flat}</div></div>`;
    if (a.cast && !(a.live && on(a.live)))
      return (
        `<div class="atk">${hd}<button class="die cast" data-a="cast" data-v="${esc(a.cast)}"><small>` +
        ((spell(a.cast) || {}).lv || 1) +
        '° livello</small>Lancia</button></div>'
      );
    if (a.save)
      return (
        '<div class="atk' +
        (a.live && on(a.live) ? ' live' : '') +
        `">${hd}` +
        a.dmgs
          .map((x, j) => `<button class="die" data-a="sdmg" data-v="${i}" data-j="${j}"><small>${x[0]}</small>${ex(x[1])}</button>`)
          .join('') +
        '</div>'
      );
    if (a.only)
      return `<div class="atk">${hd}<button class="die" data-a="roll" data-e="${a.dmg}" data-l="${esc(a.n)}"><small>danni</small>${ex(a.dmg)}</button></div>`;
    const pw = a.heavy && on('gwm'),
      eh = pw ? a.hit - 5 : a.hit,
      ed = pw ? `${a.dmg}+10` : a.dmg;
    return (
      '<div class="atk' +
      ((a.live && on(a.live)) || pw ? ' live' : '') +
      `">${hd}<button class="die" data-a="atk" data-v="${i}"><small>colpire</small>${sg(eh)}</button>` +
      (a.multi > 1 ? `<button class="die" data-a="atk2" data-v="${i}"><small>${a.multi} colpi</small>×${a.multi}</button>` : '') +
      `<button class="die" data-a="roll" data-e="${ed}" data-l="${esc(a.n)} · danni"` +
      (a.gwf ? ' data-g="1"' : '') +
      `><small>danni</small>${ex(ed)}</button></div>`
    );
  }
  function resRow(r) {
    const left = r.max - usedRes(r);
    const acts = r.acts
      ? '<div class="acts">' +
        r.acts
          .map(
            (x, j) =>
              `<button class="mini" data-a="resact" data-id="${r.id}" data-i="${j}"` +
              (left <= 0 && !x.nospend ? ' disabled' : '') +
              `>${x.n}</button>`
          )
          .join('') +
        '</div>'
      : '';
    if (r.loh)
      return (
        `<div class="trk col"><div class="nm">${r.n}<small>${r.note}</small></div><div class="pool"><b>${left}<span> / ${r.max}</span></b></div><div class="lohctl"><input id="loh-n" type="number" inputmode="numeric" min="1" value="${lohN}" aria-label="Punti da usare"><button class="btn" data-a="loh" data-v="self"` +
        (left ? '' : ' disabled') +
        '>Su di me</button><button class="btn" data-a="loh" data-v="ally"' +
        (left ? '' : ' disabled') +
        '>Su altri</button><button class="btn" data-a="loh" data-v="cure"' +
        (left < 5 ? ' disabled' : '') +
        '>Malattia · 5</button></div></div>'
      );
    // una sola cosa da fare: il tasto sta sulla riga, accanto ai gettoni
    if (!r.pool && r.acts && r.acts.length === 1 && r.max < 4)
      return (
        `<div class="trk"><div class="nm">${r.n}<small>${r.note}</small></div>${acts.replace('"acts"', '"acts uno"')}` +
        pips('res', r.id, r.max, left, {lab: r.n}) +
        '</div>'
      );
    if (r.pool)
      return `<div class="trk"><div class="nm">${r.n}<small>${r.note}</small>${acts}</div><div class="pool"><button class="btn" data-a="pool" data-id="${r.id}" data-v="1" aria-label="Usa">−</button><b>${left}<span> / ${r.max}</span></b><button class="btn" data-a="pool" data-id="${r.id}" data-v="-1" aria-label="Recupera">+</button></div></div>`;
    return (
      `<div class="trk"><div class="nm">${r.n}<small>${r.note}</small>${acts}</div>` + pips('res', r.id, r.max, left, {lab: r.n}) + '</div>'
    );
  }
  function deathCard(top) {
    return card(
      'Tiri salvezza contro morte',
      '<div class="trk"><div class="nm">Tiro<small>10 o più è un successo · 20 ti rialza · 1 vale due fallimenti</small></div><button class="die" data-a="death"' +
        (S.ds[1] >= 3 || S.stable ? ' disabled' : '') +
        '><small>tira</small>d20</button></div><div class="trk"><div class="nm">Successi</div>' +
        pips('ds0', '', 3, S.ds[0], {sq: 1, lab: 'Successo'}) +
        '</div><div class="trk"><div class="nm">Fallimenti</div>' +
        pips('ds1', '', 3, S.ds[1], {sq: 1, lab: 'Fallimento'}) +
        '</div>',
      {cls: top ? 'urgent' : '', x: S.stable ? '<span class="cnt ok">Stabile</span>' : S.ds[1] >= 3 ? '<span class="cnt">Morte</span>' : ''}
    );
  }
  /* i dadi liberi: per quando il master dice «tira un d6» o «due d4 e aggiungi uno» */
  const TRAY = {d: {}, m: 0},
    TF = [4, 6, 8, 10, 12, 20, 100];
  function trayExpr() {
    const p = TF.filter(f => TRAY.d[f]).map(f => `${TRAY.d[f]}d${f}`);
    return p.length ? p.join('+') + (TRAY.m ? (TRAY.m > 0 ? '+' : '-') + Math.abs(TRAY.m) : '') : '';
  }
  function trayCard() {
    const ex = trayExpr();
    return (
      '<div id="trayc"><div class="tray">' +
      TF.map(
        f =>
          '<button class="tdie' +
          (TRAY.d[f] ? ' on' : '') +
          `" data-a="tray" data-v="${f}" aria-label="Aggiungi un d${f}"><b>d${f}</b>` +
          (TRAY.d[f] ? `<i>${TRAY.d[f]}</i>` : '') +
          '</button>'
      ).join('') +
      '</div>' +
      '<div class="tline"><span class="texp' +
      (ex ? '' : ' z') +
      '">' +
      (ex ? esc(ex.replace(/\+/g, ' + ').replace(/-/g, ' − ')) : 'Tocca i dadi da tirare') +
      '</span>' +
      '<span class="tmod"><button class="btn sm" data-a="traym" data-v="-1" aria-label="Meno uno">−</button><b>' +
      (TRAY.m > 0 ? '+' : TRAY.m < 0 ? '−' : '±') +
      `${Math.abs(TRAY.m)}</b><button class="btn sm" data-a="traym" data-v="1" aria-label="Più uno">+</button></span></div><div class="duo"><button class="btn" data-a="trayx"` +
      (ex ? '' : ' disabled') +
      '>Azzera</button><button class="btn acc" data-a="traygo"' +
      (ex ? '' : ' disabled') +
      '>Tira</button></div></div>'
    );
  }
  function trayDraw() {
    const c = $('#trayc');
    if (c) c.outerHTML = trayCard();
  }
  ACT.tray = v => {
    const f = +v;
    TRAY.d[f] = Math.min(20, (TRAY.d[f] || 0) + 1);
    trayDraw();
  };
  ACT.traym = v => {
    TRAY.m = Math.max(-20, Math.min(20, TRAY.m + +v));
    trayDraw();
  };
  ACT.trayx = () => {
    TRAY.d = {};
    TRAY.m = 0;
    trayDraw();
  };
  ACT.traygo = () => {
    const ex = trayExpr();
    if (!ex) return;
    fgClose();
    rawRoll(ex, `Dadi liberi · ${ex.replace(/\+/g, ' + ').replace(/-/g, ' − ')}`, {nocrit: 1});
  };
  const logHtml = () =>
    S.log.length
      ? '<div class="log">' +
        S.log
          .slice(0, 10)
          .map(e => `<div><b>${esc(e.v)}</b><span>${esc(e.l)}<small>${esc(e.d)}</small></span><i>${ago(e.t)}</i></div>`)
          .join('') +
        '</div>'
      : '<p class="note">Ancora nessun tiro.</p>';
  const lk = x => (spell(x) || feat(x) ? `<button class="lk" data-a="goto" data-v="${esc(x)}">${x}</button>` : x);
  /* effetti e condizioni: in vista restano quelli attivi e quelli che cambiano i propri attacchi, tutti gli altri stanno nel foglio */
  const fxChip = id => {
    const f = S.fx[id],
      r = f && S.round && f.r != null && f.r <= 100 ? `<i>${f.r}</i>` : '';
    return (
      '<button class="chip' +
      (f ? ' on' : '') +
      (f && f.own && f.conc ? ' own' : '') +
      `" data-a="fx" data-v="${id}">${FX[id].n}${r}</button>`
    );
  };
  const condChip = c => '<button class="chip bad' + (S.cond[c] ? ' on' : '') + `" data-a="cond" data-v="${c}">${c}</button>`;
  const exhRow = () =>
    `<div class="trk"><div class="nm">Indebolimento</div><div class="pool"><button class="btn" data-a="exh" data-v="-1" aria-label="Meno">−</button><b>${S.exh}<span> / 6</span></b><button class="btn" data-a="exh" data-v="1" aria-label="Più">+</button></div></div>`;
  const stressRow = () =>
    '<div class="trk"><div class="nm">Punti Stress</div><div class="pool"><button class="btn" data-a="stress" data-v="-1" aria-label="Meno stress"' +
    (S.stress ? '' : ' disabled') +
    `>−</button><b>${S.stress}</b><button class="btn" data-a="stress" data-v="1" aria-label="Più stress">+</button></div></div>`;
  const fearRow = () =>
    C.fear
      ? `<div class="trk"><div class="nm">${C.fear.n}<small>${C.fear.note}</small></div><button class="btn` +
        (S.fear ? ' arm' : '') +
        '" data-a="fear">' +
        (S.fear ? C.fear.off : C.fear.on) +
        '</button></div>'
      : '';
  const condTxt = () =>
    CONDS.filter(c => S.cond[c[0]])
      .map(c => `<p><b>${c[0]}.</b> ${c[1]}` + (c[0] === 'Spaventato' && on('hero') ? ' Eroismo ti rende immune.' : '') + '</p>')
      .join('') + (S.exh ? `<p><b>Indebolimento ${S.exh}.</b> ${EXH.slice(1, S.exh + 1).join(' ')}</p>` : '');
  /* i fogli che salgono dal basso, da qualunque sezione: dadi liberi con gli ultimi tiri, effetti e condizioni */
  const FOGLI = {
    regola: {
      get t() {
        return RGL ? RGL.n : 'Regola';
      },
      h: () =>
        RGL
          ? `<div class="rgo"><p class="rgb">${esc(RGL.b)}</p>${RGM.testo(RGL)}<p class="rgf">` +
            (RGL.c === 'casa'
              ? 'Regola della casa: l’ha scritta il master per questo tavolo.'
              : 'Regole 2014, riassunte dal System Reference Document 5.1 di Wizards of the Coast (CC BY 4.0).') +
            '</p></div>'
          : ''
    },
    novita: {t: 'Novità', h: () => (window.__novH ? window.__novH() : '')},
    dadi: {t: 'Dadi', h: () => `${trayCard()}<h3>Ultimi tiri</h3><div id="logc">${logHtml()}</div>`},
    stato: {
      t: 'Effetti e condizioni',
      h: () => {
        const l = condTxt();
        return (
          '<h3>Effetti su di te</h3><div class="chips">' +
          C.fxShow(D.L, D)
            .filter(id => FX[id])
            .map(fxChip)
            .join('') +
          '</div><h3>Condizioni</h3><div class="chips">' +
          CONDS.map(c => condChip(c[0])).join('') +
          '</div>' +
          (l ? `<div class="cfx">${l}</div>` : '') +
          `<div class="fgr">${exhRow()}${stressRow()}${fearRow()}</div>`
        );
      }
    }
  };
  let FG = null;
  // un pannello che sale dal basso si chiude anche trascinandolo in giù
  function trascina(ks, presa, chiudi) {
    let y0 = null,
      dy = 0;
    ks.addEventListener(
      'touchstart',
      e => {
        if (!e.target.closest(presa)) return;
        y0 = e.touches[0].clientY;
        dy = 0;
        ks.style.transition = 'none';
      },
      {passive: true}
    );
    ks.addEventListener(
      'touchmove',
      e => {
        if (y0 == null) return;
        dy = Math.max(0, e.touches[0].clientY - y0);
        ks.style.transform = `translateY(${dy}px)`;
      },
      {passive: true}
    );
    const end = () => {
      if (y0 == null) return;
      y0 = null;
      ks.style.transition = '';
      ks.style.transform = '';
      if (dy > 90) chiudi();
    };
    ks.addEventListener('touchend', end, {passive: true});
    ks.addEventListener('touchcancel', end, {passive: true});
  }
  function fgEl() {
    let k = $('#fg');
    if (k) return k;
    k = document.createElement('div');
    k.id = 'fg';
    k.hidden = true;
    k.setAttribute('role', 'dialog');
    k.setAttribute('aria-modal', 'true');
    k.innerHTML =
      '<div class="kb" data-a="fgx"></div><div class="ks"><div class="kh"><i></i></div><div class="fgh"><h2></h2><button class="fgc" data-a="fgx" aria-label="Chiudi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="fgb"></div></div>';
    document.body.appendChild(k);
    trascina(k.querySelector('.ks'), '.kh,.fgh', () => fgClose());
    return k;
  }
  function fgDraw() {
    const k = $('#fg');
    if (!FG || !k) return;
    const f = FOGLI[FG];
    k.querySelector('h2').textContent = f.t;
    k.querySelector('.fgb').innerHTML = f.h();
  }
  ACT.foglio = (v, el, posto) => {
    if (!FOGLI[v]) return;
    derive();
    const k = fgEl();
    FG = v;
    fgDraw();
    k.querySelector('.fgb').scrollTop = 0;
    hideToast();
    k.setAttribute('aria-label', FOGLI[v].t);
    if (k.hidden) (posto ? f => OV.push(f) : ovPush)(p => fgClose(p));
    k.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => k.classList.add('on')));
  };
  function fgClose(pop) {
    const k = $('#fg');
    if (!k || k.hidden || !FG) return;
    FG = null;
    if (pop !== true) ovDone();
    k.classList.remove('on');
    setTimeout(
      () => {
        if (!FG) k.hidden = true;
      },
      still ? 0 : 260
    );
  }
  ACT.fgx = () => fgClose();
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && FG) fgClose();
  });
  function rScontro() {
    const down = S.hp <= 0;
    let h = '';
    if (down) h += deathCard(1);
    // i punti ferita in una fascia sola: il tubo con il numero dentro e i tre comandi
    const q = Math.max(0, Math.min(1, S.hp / D.hpMax)),
      tp = S.thp ? Math.min(1 - q, S.thp / D.hpMax) : 0;
    h +=
      `<div class="card pf"><div class="bar big" style="--p:${q.toFixed(4)};--t:${tp.toFixed(4)}"><i></i>` +
      (tp ? '<u></u>' : '') +
      `<b><span class="sro">Punti ferita </span>${S.hp}<small> / ${D.hpMax}</small>` +
      (S.thp ? `<em>+${S.thp} temporanei</em>` : '') +
      '</b></div><div class="hpctl k3"><button class="btn dmg" data-a="hpk" data-v="dmg">Danno</button><button class="btn heal" data-a="hpk" data-v="heal">Cura</button><button class="btn acc" data-a="hpk" data-v="thp">Temporanei</button></div></div>';
    const all = C.fxShow(D.L, D).filter(id => FX[id]),
      mine = C.fxMine || [],
      ids = all.filter(id => S.fx[id] || mine.indexOf(id) >= 0);
    act().forEach(f => {
      if (ids.indexOf(f.id) < 0) ids.push(f.id);
    });
    const cn = CONDS.map(c => c[0]).filter(c => S.cond[c]),
      lines = condTxt();
    const concL = S.conc
      ? `<div class="conc"><span>Concentrazione<b>${S.conc}` +
        (S.round && S.concR != null && S.concR <= 100 ? ` · ${S.concR} round` : '') +
        '</b></span><button class="btn sm" data-a="conc" data-v="">Interrompi</button></div>'
      : '';
    const ctl =
      S.round && S.table
        ? turnoH()
        : S.round
          ? `${turnoH()}<div class="duo" style="margin-top:12px"><button class="btn acc" data-a="round" data-v="next">Nuovo turno</button><button class="btn" data-a="round" data-v="end">Fine scontro</button></div>`
          : `<button class="btn wide" data-a="round" data-v="start">Inizia lo scontro · iniziativa ${sg(D.ini)}</button>`;
    h += card(
      S.round ? `Round ${S.round}` : 'Scontro',
      ctl +
        concL +
        '<div class="chips">' +
        cn.map(condChip).join('') +
        ids.map(fxChip).join('') +
        '</div>' +
        (lines ? `<div class="cfx">${lines}</div>` : '') +
        (S.exh || S.stress || S.fear
          ? '<div class="fgr">' + (S.exh ? exhRow() : '') + (S.stress ? stressRow() : '') + (S.fear ? fearRow() : '') + '</div>'
          : ''),
      {cls: 'turn', x: '<button class="mini" data-a="foglio" data-v="stato">Effetti e condizioni</button>'}
    );
    h += card('Attacchi', D.atk.map(atkRow).join('') + (C.calc ? calcHtml() : ''), {cls: 'atks'});
    const rip = (v, t) =>
      '<button class="btn' +
      (armed === v ? ' arm' : '') +
      `" data-a="rest" data-v="${v}">` +
      (armed === v ? `Conferma ${t.toLowerCase()}` : t) +
      '</button>';
    h += card(
      'Risorse',
      D.res.map(resRow).join('') +
        (() => {
          const left = D.L - Math.min(S.hd, D.L);
          return (
            `<div class="trk"><div class="nm">Dadi Vita<small>d${C.hd} ${sg(D.m.cos)}</small></div><button class="die" data-a="hd"` +
            (left ? '' : ' disabled') +
            `><small>spendi</small>d${C.hd}</button>` +
            pips('hd', '', D.L, left, {sq: 1, lab: 'Dado Vita'}) +
            '</div>'
          );
        })() +
        '<div class="trk"><div class="nm">Ispirazione</div>' +
        pips('insp', '', 1, S.insp ? 1 : 0, {sq: 1, lab: 'Ispirazione'}) +
        '</div><div class="duo rest">' +
        rip('short', 'Riposo breve') +
        rip('long', 'Riposo lungo') +
        '</div>'
    );
    if (C.turn)
      h += card(
        'Nel turno',
        '<div class="turnl">' +
          C.turn(D.L, D)
            .map(x => [x[0], x[1].filter(n => !(lookSp(n) && !spell(n)))])
            .filter(x => x[1].length)
            .map(
              x =>
                '<div' +
                (S.round && (S.tn || {})[{Azione: 'a', 'Azione bonus': 'b', Reazione: 'r'}[x[0]]] ? ' class="usa"' : '') +
                `><b>${x[0]}</b>` +
                x[1].map(lk).join('\u00a0· ') +
                (x[0] === 'Azione'
                  ? '\u00a0· <button class="lk" data-a="rego" data-v="Azioni in combattimento">Altre azioni</button>'
                  : '') +
                '</div>'
            )
            .join('') +
          '</div>'
      );
    const sc = $('#s-scontro'),
      ox = sc.querySelector('.ord'),
      x0 = ox ? ox.scrollLeft : 0;
    sc.innerHTML = h;
    // l'ordine tiene in vista chi agisce adesso
    const or = sc.querySelector('.ord'),
      oa = or && or.querySelector('.on');
    if (oa) {
      or.scrollLeft = x0;
      const k = `${TV.r}:${TV.t}`;
      if (rScontro.k !== k || !ox) {
        rScontro.k = k;
        or.scrollLeft = Math.max(0, oa.offsetLeft - or.offsetLeft - (or.clientWidth > 560 ? or.clientWidth / 3 : 26));
      }
    }
  }
  // che cosa fa, in poche parole: si legge sotto il nome, senza aprire. Dove manca, si ricava dai tiri o dal tiro salvezza
  const BREVE = {
    Guida: '+1d4 a una prova',
    Taumaturgia: 'piccoli prodigi',
    Prestidigitazione: 'piccoli trucchi',
    Luce: 'luce per 6 metri',
    'Mano Magica': 'una mano che apre e porta',
    'Illusione Minore': 'un suono o un’immagine ferma',
    'Deflagrazione Occulta': D => {
      const a = D.atk.find(x => x.n === 'Deflagrazione Occulta');
      return a ? `${ex(a.dmg)} da forza` : '';
    },
    Santuario: 'chi lo attacca deve prima superare un TS',
    Benedizione: '+1d4 a colpire e ai TS, in tre',
    Comando: 'un ordine di una parola, TS Saggezza',
    'Dardo Tracciante': '4d6 radiosi, poi vantaggio',
    Allarme: 'avvisa se entra qualcuno',
    'Scudo della Fede': '+2 alla CA',
    Eroismo: D => `niente paura, ${D.m.car} PF temporanei a turno`,
    'Punizione Collerica': '+1d6 psichici al prossimo colpo, e spaventa',
    'Sussurri Dissonanti': D => `${D.slots[0].lv + 2}d6 psichici e fuga, TS Saggezza`,
    Sortilegio: '+1d6 necrotici a ogni tuo colpo',
    'Armatura di Agathys': D => `${5 * D.slots[0].lv} PF temporanei, gelo a chi colpisce`,
    'Trova Famiglio': 'uno spirito animale',
    'Individuazione del Magico': 'vedi la magia entro 9 metri',
    Aiuto: '+5 PF massimi, in tre',
    'Calmare Emozioni': 'spegne paura e rabbia, TS Carisma',
    'Arma Spirituale': D => `1d8${sg(D.m[C.cast])} da forza, ogni turno`,
    'Ristorare Inferiore': 'toglie una malattia o una condizione',
    'Blocca Persone': 'paralizza, TS Saggezza',
    'Passo Velato': 'ti sposti di 9 metri',
    Invisibilità: 'finché non si attacca',
    Suggestione: 'un consiglio da seguire, TS Saggezza',
    'Individuazione dei Pensieri': 'leggi i pensieri vicini',
    'Zona di Verità': 'dentro non si mente, TS Carisma',
    'Trova Cavalcatura': 'una cavalcatura leale',
    'Creare Cibo e Acqua': 'cibo e acqua per quindici',
    'Guardiani Spirituali': '3d8 a chi si avvicina, TS Saggezza',
    Rinascita: 'riporta in vita entro 1 minuto',
    'Trama Ipnotica': 'affascina in un cubo di 9 metri, TS Saggezza'
  };
  function breve(sp) {
    const x = BREVE[sp.n];
    if (x) return fn(x, D);
    const r = (sp.rolls ? sp.rolls(D, baseLv(sp)) : [])[0];
    if (r && r.k === 'heal') return `cura ${ex(r.e)}`;
    const m = /tiro salvezza su (\w+)/i.exec(String(fn(sp.d, D))),
      ts = m ? `TS ${m[1]}` : '';
    return [r && r.k === 'dmg' && sp.lv ? `${ex(r.e)} ${r.t}` : '', ts].filter(Boolean).join(', ');
  }
  // «1 azione» è la regola e non si scrive; quello che non lo è si vede
  const inBreve = sp => {
    const t = /bonus/.test(sp.time)
        ? '<i>bonus</i>'
        : /reazione/.test(sp.time)
          ? '<i>reazione</i>'
          : /^1 azione/.test(sp.time)
            ? ''
            : `<i>${esc(sp.time)}</i>`,
      g = String(sp.range)
        .replace(/^Incantatore \((.+)\)$/, 'intorno a te, $1')
        .replace(/^Incantatore$/, 'su di te')
        .replace(/^Contatto$/, 'contatto')
        .replace(/ /g, '\u00a0')
        .replace(',\u00a0', ', ');
    return [esc(breve(sp)), t, esc(g), sp.conc ? '<u>concentrazione</u>' : ''].filter(Boolean).join('\u00a0· ');
  };
  function spellHtml(sp) {
    const lv = sp.lv ? `${sp.lv}° livello` : 'Trucchetto',
      att = S.conc === sp.n;
    const die = (r, i) =>
      '<button class="die' +
      (sp.lv ? ' in' : '') +
      `" data-a="sproll2" data-sp="${esc(sp.n)}" data-i="${i}"><small>` +
      (r.k === 'atk' || r.k === 'atkref' ? 'colpire' : r.t) +
      '</small>' +
      (r.k === 'atk' ? sg(r.atk.hit) : r.k === 'atkref' ? sg((D.atk.find(a => a.n === r.ref) || {}).hit || 0) : ex(r.e)) +
      '</button>';
    const dd = (sp.rolls ? sp.rolls(D, baseLv(sp)) : []).map(die),
      b = [];
    // sulla riga: lanciare, o tirare se è un trucchetto. I dadi degli altri restano dentro, per chi ha già segnato lo slot
    if (sp.lv)
      b.push(
        '<button class="btn acc sm spl' +
          (sp.g || castOpts(sp).length ? '' : ' off') +
          `" data-a="cast" data-v="${esc(sp.n)}" aria-label="` +
          (sp.g ? 'Rituale' : 'Lancia') +
          ` ${esc(sp.n)}">` +
          (sp.g ? 'Rituale' : 'Lancia') +
          '</button>'
      );
    else if (sp.conc)
      b.push(
        '<button class="btn sm spl" data-a="conc" data-v="' +
          (att ? '' : esc(sp.n)) +
          '" aria-label="' +
          (att ? 'Termina ' : 'Lancia ') +
          `${esc(sp.n)}">` +
          (att ? 'Termina' : 'Lancia') +
          '</button>'
      );
    else if (dd.length) b.push(dd.slice(0, 2).join(''));
    return (
      '<div class="spr' +
      (!b.length ? ' n0' : !sp.lv && !sp.conc && dd.length > 1 ? ' n2' : '') +
      '"><details' +
      (att ? ' class="active"' : '') +
      `><summary><span class="spn"><span class="nm">${sp.n}</span><small>${inBreve(sp)}</small></span></summary><div class="body"><div class="meta">` +
      [lv, sp.tag, sp.rit ? 'rituale' : '', sp.time, sp.range, sp.dur].filter(Boolean).join(' · ') +
      `</div><div class="meta comp">${sp.comp}</div><p>${fn(sp.d, D)}</p>` +
      (sp.lv && dd.length ? `<div class="rollrow">${dd.join('')}</div>` : '') +
      '</div></details>' +
      (b.length ? `<div class="spb">${b.join('')}</div>` : '') +
      '</div>'
    );
  }
  const patto = sl => /slot/i.test(sl.n);
  function rMagia() {
    let h = '';
    const pr = B.prep ? prepNow(D.L) : null,
      N = B.prep ? B.prep.n(D) : 0;
    h += card(
      C.castTitle,
      `<div class="castline"><div class="vital"><b>${D.dc}</b><span>CD</span></div><button class="vital" data-a="spatk"><b>${sg(D.sa)}</b><span>Attacco</span></button><div class="vital"><b>${C.cast.toUpperCase()}</b><span>Caratt.</span></div></div><div class="slots">` +
        D.slots
          .filter(sl => patto(sl))
          .map(
            sl =>
              '<div class="trk"><div class="nm">' +
              (/slot/i.test(sl.n) ? sl.n : `Slot di ${sl.n}`) +
              '<small>' +
              (sl.rest === 'short' ? 'tornano con un riposo breve' : 'tornano con un riposo lungo') +
              '</small></div>' +
              pips('slot', sl.id, sl.max, sl.max - usedSlot(sl), {lab: sl.n}) +
              '</div>'
          )
          .join('') +
        (S.conc
          ? `<div class="trk"><div class="nm">Concentrazione<small><b class="cc">${S.conc}</b></small></div><button class="btn sm" data-a="conc" data-v="">Interrompi</button></div>`
          : '') +
        (pr
          ? `<div class="trk"><div class="nm">Preparati<small>${pr.length} di ${N}` +
            (pr.length < N ? ` · puoi aggiungerne ${N - pr.length}` : '') +
            '</small></div><button class="btn sm" data-a="prepOpen">Cambia</button></div>'
          : '') +
        '</div>'
    );
    const G = {},
      NM = {0: 'Trucchetti', 1: '1° livello', 2: '2° livello', 3: '3° livello'};
    SPL().forEach(x => {
      const g = x.g || String(x.lv);
      (G[g] = G[g] || []).push(x);
    });
    Object.keys(G)
      .sort((a, b) => (isNaN(a) ? 9 : +a) - (isNaN(b) ? 9 : +b))
      .forEach(g => {
        const sl = D.slots.find(x => !patto(x) && String(x.lv) === g);
        h += card(NM[g] || g + (isNaN(g) ? '' : '° livello'), G[g].map(spellHtml).join(''), {
          cls: sl ? 'mag' : '',
          x: sl ? pips('slot', sl.id, sl.max, sl.max - usedSlot(sl), {lab: `Slot di ${sl.n}`}) : ''
        });
      });
    // slot di un livello senza incantesimi: servono comunque per lanciare più forte
    const soli = D.slots.filter(sl => !patto(sl) && !G[sl.lv]);
    if (soli.length)
      h += card(
        'Altri slot',
        soli
          .map(
            sl =>
              `<div class="trk"><div class="nm">${sl.n}</div>` +
              pips('slot', sl.id, sl.max, sl.max - usedSlot(sl), {lab: `Slot di ${sl.n}`}) +
              '</div>'
          )
          .join('')
      );
    h += `<p class="note fondo">${C.castNote(D)}</p>`;
    $('#s-magia').innerHTML = h;
  }
  function rDoti() {
    let h = '';
    const nxt = LVS.filter(l => l > D.L);
    h += card(
      `Livello ${D.L}`,
      `<div class="kv pair"><div><b>Competenza</b>${sg(D.pb)}</div><div><b>Dadi Vita</b>${D.L}d${C.hd}</div><div><b>PF massimi</b>${D.base}</div></div><p class="note">` +
        (nxt.length
          ? 'Il prossimo livello lo concede il master: quando arriva, la scheda ti guida nelle scelte.'
          : 'Sei al livello più alto previsto per questa campagna.') +
        '</p>'
    );
    const CH = D.CH.filter(([l]) => ((B.pts && B.pts[l]) || []).length || B.prep);
    if (CH.length)
      h += card(
        'Le tue scelte',
        CH.map(([l, c]) => {
          const t = [];
          if (c.asi)
            t.push(
              Object.keys(c.asi)
                .map(k => `${ABN[k]} +${c.asi[k]}`)
                .join(', ')
            );
          if (c.feat && FEAT[c.feat])
            t.push(FEAT[c.feat].n + (featAb(FEAT[c.feat], c) && FEAT[c.feat].ab.length > 1 ? ` (${ABN[featAb(FEAT[c.feat], c)]})` : ''));
          (c.cant || []).concat(c.sp || []).forEach(n => t.push(n));
          (c.inv || []).forEach(id => t.push((INV[id] || {}).n || id));
          if (c.swap && c.swap.in) t.push(`${c.swap.in} al posto di ${c.swap.out}`);
          if (c.invSwap && c.invSwap.in)
            t.push(((INV[c.invSwap.in] || {}).n || '') + ' al posto di ' + ((INV[c.invSwap.out] || {}).n || ''));
          return (
            `<div class="trk"><div class="nm">${l}° livello<small>${esc(t.join(' · ') || 'nessuna scelta')}` +
            (S.ch && S.ch[l] ? '' : ' · il percorso previsto') +
            `</small></div><button class="btn sm" data-a="lvredo" data-v="${l}">Rivedi</button></div>`
          );
        }).join('') +
          (S.role && S.role.length
            ? '<p class="note">Il tuo ruolo nel gruppo: ' + S.role.map(r => ROLEN[r] || r).join(' e ') + '.</p>'
            : ''),
        {id: 'chc'}
      );
    const f = featList();
    f.map(x => x.cat)
      .filter((c, i, a) => a.indexOf(c) === i)
      .forEach(c => {
        h += card(
          c,
          f
            .filter(x => x.cat === c)
            .map(
              x =>
                `<details class="feat"><summary><div class="nm"><h3>${x.n}</h3><small>${x.src}</small></div></summary><div class="body">` +
                fn(x.d, D)
                  .split('\n')
                  .map(p => `<p>${p}</p>`)
                  .join('') +
                '</div></details>'
            )
            .join('')
        );
      });
    const nx = C.path.filter(p => p.lv > D.L);
    if (nx.length)
      h += card(
        'Il percorso previsto',
        nx
          .map(
            p =>
              `<details class="feat"><summary><div class="nm"><h3>${p.lv}° livello</h3></div></summary><div class="body">` +
              p.d
                .split('\n')
                .map(x => `<p>${x}</p>`)
                .join('') +
              '</div></details>'
          )
          .join('') + '<p class="note">È una proposta: quando sali di livello puoi scegliere altro.</p>'
      );
    $('#s-doti').innerHTML = h;
  }
  function rStoria() {
    let h = '<button class="hero scene" data-a="view" data-v="2" aria-label="Immagine della storia"></button>';
    // in sessione qui si viene per scrivere: gli appunti stanno prima della storia
    h += card(
      'Appunti',
      `<textarea id="notes" aria-label="Appunti" rows="4" placeholder="Li leggi solo tu">${esc(S.notes || '')}</textarea>`
    );
    h += card(
      'Identità',
      `${C.identTop || ''}<div class="kv g2">` +
        C.ident.map(x => '<div' + (String(x[1]).length > 26 ? ' class="l"' : '') + `><b>${x[0]}</b>${x[1]}</div>`).join('') +
        '</div>'
    );
    C.story.forEach(b => {
      h += card(b.t, '<div class="prose">' + b.p.map(x => `<p>${x}</p>`).join('') + '</div>');
    });
    h +=
      '<button class="btn wide ghost' +
      (armed === 'reset' ? ' arm' : '') +
      '" data-a="reset">' +
      (armed === 'reset' ? 'Conferma: azzera la scheda' : 'Azzera la scheda') +
      '</button>';
    $('#s-storia').innerHTML = h;
  }
  const R = {scheda: rScheda, scontro: rScontro, magia: rMagia, doti: rDoti, storia: rStoria};
  Object.keys(R).forEach(k => {
    const f = R[k];
    R[k] = function () {
      f();
      try {
        if (window.__ecoExtra) window.__ecoExtra(k, $(`#s-${k}`));
      } catch (e) {}
    };
  });
  function show(dir) {
    $$('main section').forEach(x => {
      const o = x.id === `s-${S.tab}`;
      x.classList.remove('fr', 'fl', 'noanim');
      x.classList.toggle('on', o);
      if (o && dir) x.classList.add(dir);
    });
    navOn(S.tab);
  }
  /* la barra in basso: un segno che scorre sotto la voce attiva e segue il dito durante il passaggio tra le schede */
  function navOn(t, frac) {
    const bs = $$('nav button').filter(b => b.style.display !== 'none');
    bs.forEach(b => b.classList.toggle('on', b.dataset.v === t));
    const i = bs.findIndex(b => b.dataset.v === t),
      mk = $('#navi');
    if (!mk || i < 0) return;
    const b = bs[i],
      w = b.offsetWidth;
    if (!w) return;
    mk.style.width = `${w}px`;
    mk.style.transform = `translateX(${b.offsetLeft + (frac || 0) * w}px)`;
  }
  function navDrag(frac) {
    const mk = $('#navi');
    if (!mk) return;
    mk.style.transition = 'none';
    navOn(S.tab, Math.max(-1, Math.min(1, frac)));
  }
  function navRel() {
    const mk = $('#navi');
    if (mk) mk.style.transition = '';
  }
  addEventListener('resize', () => navOn(S.tab));
  /* cerca nella scheda: incantesimi, privilegi, attacchi, oggetti, risorse e le regole delle condizioni */
  const TABN = {scheda: 'Scheda', scontro: 'Scontro', magia: 'Magia', doti: 'Privilegi', storia: 'Storia'};
  const fold = s =>
    String(s || '')
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase();
  let FIX = null,
    RGM = null,
    RGL = null;
  // le regole in breve, le stesse dello schermo del master: arrivano la prima volta che si apre la ricerca
  const regole = () => (RGM ? Promise.resolve(RGM) : import('./regole.js').then(m => (RGM = m)).catch(() => null));
  const REGSU = [
    'Azioni in combattimento',
    'Copertura',
    'A 0 punti ferita',
    'Lottare e afferrare',
    'Riposo breve e riposo lungo',
    'Quale abilità'
  ];
  // il testo di un blocco con gli spazi tra un pezzo e l'altro
  const txtOf = el => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const a = [];
    let n;
    while ((n = w.nextNode())) {
      const s = n.textContent.trim();
      if (s) a.push(s);
    }
    return a
      .join(' ')
      .replace(/\s+/g, ' ')
      .replace(/ ([·,.;:])/g, '$1');
  };
  const titleOf = el => {
    for (const s of ['h3', 'summary .nm', '.nm>b', '.nm', 'b']) {
      const h = el.querySelector(s);
      if (h) {
        const c = h.cloneNode(true);
        c.querySelectorAll('small,u,i,.tag,button').forEach(x => x.remove());
        const t = c.textContent.replace(/\s+/g, ' ').trim();
        if (t) return t;
      }
    }
    return '';
  };
  function findIndex() {
    const out = [],
      cur = S.tab;
    Object.keys(R).forEach(t => {
      const b = $(`nav [data-v="${t}"]`);
      if (!b || b.style.display === 'none') return;
      R[t]();
      const sec = $(`#s-${t}`);
      if (!sec) return;
      const seen = new Set();
      sec.querySelectorAll('.feat,details,.trk,.atk,.row').forEach((el, i) => {
        const ti = titleOf(el);
        if (!ti || ti.length > 70) return;
        const cd = el.closest('.card'),
          ch = cd && cd.querySelector('h2');
        seen.add(cd);
        out.push({t: t, q: '.feat,details,.trk,.atk,.row', i: i, ti: ti, ctx: ch ? ch.textContent.trim() : '', tx: txtOf(el)});
      });
      sec.querySelectorAll('.card').forEach((cd, i) => {
        const ch = cd.querySelector('h2');
        if (!ch) return;
        out.push({t: t, q: '.card', i: i, ti: ch.textContent.trim(), ctx: '', tx: txtOf(cd), card: 1});
      });
    });
    out.push(
      {go: 'dadi', ti: 'Dadi liberi', ctx: 'Dadi', tx: 'Tira d4, d6, d8, d10, d12, d20 e d100 e rivedi gli ultimi tiri'},
      {
        go: 'stato',
        ti: 'Effetti e condizioni',
        ctx: 'Scontro',
        tx:
          'Effetti su di te, condizioni, indebolimento, punti stress, paura: ' +
          C.fxShow(D.L, D)
            .filter(id => FX[id])
            .map(id => FX[id].n)
            .join(', ')
      }
    );
    AB.forEach((x, i) =>
      out.push({
        t: 'scheda',
        q: '.sv',
        i: i,
        ti: `Tiro salvezza su ${x[1]}`,
        ctx: 'Caratteristiche',
        tx: `${x[1]} ` + sg(D.m[x[0]] + (D.saves.indexOf(x[0]) >= 0 ? D.pb : 0))
      })
    );
    CONDS.forEach(c => out.push({cond: 1, ti: c[0], ctx: 'Condizione', tx: c[1]}));
    // quello che il master ha svelato, raccontato e mandato: sta nel diario (diario.js)
    try {
      if (window.__diaCerca) window.__diaCerca().forEach(x => out.push(x));
    } catch (x) {}
    (window.__casa || []).forEach(r => out.push({reg: r, ti: r.n, ctx: 'Regola della casa', tx: r.b, al: `${r.a} ${r.x.join(' ')}`}));
    if (RGM) RGM.REGOLE.forEach(r => out.push({reg: r, ti: r.n, ctx: 'Regola', tx: r.b, al: r.a}));
    R[cur]();
    return out;
  }
  function findDraw() {
    const box = $('#find');
    if (!box) return;
    const q = fold(box.querySelector('input').value.trim()),
      L = box.querySelector('.fr');
    if (q.length < 2) {
      L.innerHTML =
        '<p class="fh">Un incantesimo, un oggetto, una regola, un nome sentito al tavolo: scrivi due lettere.</p>' +
        ((window.__casa || []).length
          ? '<p class="fh" style="margin-bottom:0">Regole della casa</p><div class="fq">' +
            window.__casa
              .slice(0, 8)
              .map(r => `<button class="btn sm" data-a="rego" data-v="casa:${esc(r.id)}">${esc(r.n)}</button>`)
              .join('') +
            '</div>' +
            (RGM ? '<p class="fh" style="margin-bottom:0">Regole del gioco</p>' : '')
          : '') +
        (RGM
          ? '<div class="fq">' +
            REGSU.map(n => `<button class="btn sm" data-a="rego" data-v="${esc(n)}">${esc(n)}</button>`).join('') +
            '</div>'
          : '');
      return;
    }
    // prima i titoli che iniziano così, poi le parole dei titoli, poi il resto; i blocchi generici contano meno
    const wd = (f, q) => f.startsWith(q) || f.indexOf(` ${q}`) >= 0 || f.indexOf(`'${q}`) >= 0 || f.indexOf(`’${q}`) >= 0;
    const sc = [];
    FIX.forEach(x => {
      const ft = fold(x.ti),
        fx = fold(x.tx);
      let s = 0;
      if (ft.startsWith(q)) s = 4;
      else if (wd(ft, q)) s = 3;
      else if (ft.indexOf(q) >= 0) s = 1.6;
      else if (wd(fx, q)) s = 1.2;
      else if (fx.indexOf(q) >= 0) s = 0.5;
      if (x.card) s *= 0.6;
      if (x.reg || x.dia) {
        if (s < 1.5 && x.al && wd(fold(x.al), q)) s = 1.5;
        s *= x.reg && x.reg.c === 'casa' ? 0.97 : 0.95;
      }
      if (s) sc.push([s, x]);
    });
    sc.sort((a, b) => b[0] - a[0]);
    // un risultato per elemento: se un privilegio corrisponde, la scheda che lo contiene non si ripete
    const keep = [],
      titles = new Set();
    sc.forEach(([s, x]) => {
      const k = `${x.t || x.dia || (x.reg && x.reg.id) || 'c'}|${x.ti}`;
      if (titles.has(k)) return;
      if (x.card && s < 2 && keep.some(([, y]) => y.ctx === x.ti && y.t === x.t)) return;
      titles.add(k);
      keep.push([s, x]);
    });
    // dal manuale solo le pagine migliori, sotto a tutto il resto
    let man = [];
    try {
      if (q.length > 2 && window.__bib && window.__bib.trova) man = window.__bib.trova(box.querySelector('input').value.trim(), 6);
    } catch (x) {}
    if (!keep.length && !man.length) {
      L.innerHTML = `<p class="fh">Niente con «${esc(box.querySelector('input').value.trim())}».</p>`;
      return;
    }
    const hl = (s, raw) => {
      const f = fold(s),
        i = f.indexOf(q);
      if (i < 0) return esc(s);
      return `${esc(s.slice(0, i))}<mark>${esc(s.slice(i, i + q.length))}</mark>${esc(s.slice(i + q.length))}`;
    };
    const snip = x => {
      const f = fold(x.tx),
        i = f.indexOf(q);
      let s = x.tx;
      if (x.cond || x.reg) return esc(s);
      if (i < 0 || fold(x.ti).indexOf(q) >= 0) {
        s = x.tx.indexOf(x.ti) === 0 ? x.tx.slice(x.ti.length).replace(/^[\s·,.:]+/, '') : x.tx;
        return esc(s.length > 110 ? `${s.slice(0, 110)}…` : s);
      }
      const a = Math.max(0, i - 45);
      const part = (a ? '…' : '') + x.tx.slice(a, i + q.length + 65) + (i + q.length + 65 < x.tx.length ? '…' : '');
      return hl(part);
    };
    L.innerHTML =
      keep
        .slice(0, 40)
        .map(
          ([s, x], n) =>
            '<button class="fi' +
            (x.cond ? ' fc' : '') +
            `" data-a="findgo" data-v="${FIX.indexOf(x)}"><b>${hl(x.ti)}</b><small>` +
            (x.cond
              ? 'Condizione'
              : x.go || x.reg || x.dia
                ? esc(x.ctx)
                : esc(TABN[x.t] + (x.ctx && x.ctx !== x.ti ? ` · ${x.ctx}` : ''))) +
            `</small><span>${snip(x)}</span></button>`
        )
        .join('') +
      (man.length
        ? '<h3 class="fm">Nel manuale</h3>' +
          man
            .map(
              x =>
                `<button class="fi" data-a="finddia" data-v="${esc(x.dia)}"><b>${hl(x.ti)}</b>` +
                (x.su ? `<small>${esc(x.su)}</small>` : '') +
                `<span>${x.h}</span></button>`
            )
            .join('')
        : '');
  }
  // la ricerca si chiude, e solo quando il suo passo nella cronologia è tornato indietro si apre il diario: così il tasto Indietro torna alla scheda
  ACT.finddia = v => {
    let ok = 0;
    const go = () => {
      if (ok) return;
      ok = 1;
      if (ACT.dv) ACT.dv(v);
    };
    addEventListener('popstate', () => setTimeout(go, 0), {once: true});
    setTimeout(go, 350);
    findClose();
  };
  ACT.find = () => {
    hideToast();
    if (!RGM)
      regole().then(() => {
        const b = $('#find');
        if (RGM && b && !b.hidden) {
          FIX = findIndex();
          findDraw();
        }
      });
    FIX = findIndex();
    let box = $('#find');
    if (!box) {
      box = document.createElement('div');
      box.id = 'find';
      box.setAttribute('role', 'dialog');
      box.setAttribute('aria-label', 'Cerca nella scheda');
      box.innerHTML =
        '<div class="fb"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg><input type="search" enterkeyhint="search" autocomplete="off" placeholder="Cerca nella scheda, nel diario, nelle regole" aria-label="Cerca"><button class="btn sm" data-a="findx">Chiudi</button></div><div class="fr"></div>';
      document.body.appendChild(box);
      box.querySelector('input').addEventListener('input', findDraw);
      box.addEventListener('keydown', e => {
        if (e.key === 'Escape') ACT.findx();
        if (e.key === 'Enter') {
          const f = box.querySelector('.fi');
          if (f) f.click();
        }
      });
    }
    if (box.hidden !== false || !box.classList.contains('on')) ovPush(p => findClose(p));
    box.hidden = false;
    const inp = box.querySelector('input');
    inp.value = '';
    findDraw();
    requestAnimationFrame(() => {
      box.classList.add('on');
      inp.focus();
    });
  };
  function findClose(pop) {
    const box = $('#find');
    if (!box || box.hidden) return;
    if (pop !== true) ovDone();
    box.classList.remove('on');
    box.hidden = true;
    FIX = null;
  }
  ACT.findx = () => findClose();
  // dalla ricerca prende il suo posto; dalla scheda (carta del round, «Nel turno») si apre da sola, caricando le regole la prima volta
  ACT.rego = (n, el, r0) => {
    if (!RGM) {
      regole().then(m => {
        if (m) ACT.rego(n, el, r0);
        else say({rows: [{big: '—', l: n, s: 'serve la rete, la prima volta'}]});
      });
      return;
    }
    const r = r0 || (/^casa:/.test(n) ? (window.__casa || []).find(y => `casa:${y.id}` === n) : RGM.REGOLE.find(y => y.n === n));
    if (!r) return;
    RGL = r;
    const f = $('#find');
    if (f && !f.hidden) {
      findClose(true);
      OV.pop();
      ACT.foglio('regola', null, true);
    } else ACT.foglio('regola');
  };
  ACT.findgo = v => {
    const x = FIX && FIX[+v];
    if (!x) return;
    if (x.dia) {
      ACT.finddia(x.dia);
      return;
    }
    if (x.reg) {
      ACT.rego(x.ti, null, x.reg);
      return;
    }
    if (x.go) {
      findClose(true);
      OV.pop();
      ACT.foglio(x.go, null, true);
      return;
    }
    /* il foglio prende il posto della ricerca, anche per il tasto Indietro */ if (x.cond) {
      findClose();
      say({rows: [{big: '◆', cls: 'acc', l: x.ti, s: x.tx}], ms: 9000});
      return;
    }
    findClose();
    if (S.tab !== x.t) tab(x.t);
    requestAnimationFrame(() => {
      const sec = $(`#s-${x.t}`),
        el = sec && sec.querySelectorAll(x.q)[x.i];
      if (!el) return;
      if (el.tagName === 'DETAILS') el.open = true;
      const det = el.closest('details');
      if (det) det.open = true;
      el.scrollIntoView({block: 'center', behavior: still ? 'auto' : 'smooth'});
      el.classList.remove('found');
      void el.offsetWidth;
      el.classList.add('found');
      setTimeout(() => el.classList.remove('found'), 2200);
    });
  };
  function tab(t, dir) {
    if (!R[t]) return;
    S.tab = t;
    R[t]();
    show(dir);
    $('#main').scrollTop = 0;
    slimOff();
    save();
    emit('tab', {t: t});
  }
  const typing = sec => {
    const a = document.activeElement;
    return a && sec && sec.contains(a) && (a.id === 'notes' || (a.dataset && a.dataset.coin != null)) ? a : null;
  };
  document.addEventListener('focusout', e => {
    if (soft.late && e.target && e.target.matches && e.target.matches('#notes,[data-coin]')) {
      soft.late = 0;
      setTimeout(() => {
        if (!typing($(`#s-${S.tab}`))) soft();
      }, 0);
    }
  });
  function soft() {
    derive();
    if (rot) {
      save();
      if (!soft.att) {
        soft.att = 1;
        CODA.unshift(() => {
          soft.att = 0;
          soft();
        });
      }
      return;
    }
    head();
    fgDraw();
    const sec = $(`#s-${S.tab}`);
    if (typing(sec)) soft.late = 1;
    else if (sec) {
      const m = $('#main'),
        y = m.scrollTop;
      const open = Array.prototype.map.call(sec.querySelectorAll('details[open] .nm'), x => x.textContent);
      R[S.tab]();
      if (open.length)
        sec.querySelectorAll('details').forEach(d => {
          const n = d.querySelector('.nm');
          if (n && open.indexOf(n.textContent) >= 0) d.open = true;
        });
      m.scrollTop = y;
    }
    bufCheck();
    save();
    const tr = $('#tv .turn small');
    if (tr) {
      const r = resta(),
        t = `Round ${S.round}` + (r ? ` · ${r}` : '');
      if (tr.textContent !== t) {
        tr.textContent = t;
        if (window.__tvPad) window.__tvPad();
      }
    }
    try {
      sxSync();
    } catch (e) {}
  }

  /* ================= eventi ================= */
  // mentre i dadi rotolano gli effetti che svelano il risultato aspettano; il tavolo invece riceve subito il tiro, così i dadi partono insieme anche sul tablet
  const SVELA = /^(roll|atkup|smite|hp|down|res)$/;
  let sveglia = () => {}; // quello che succede alla scheda, anche da lontano, riaccende lo sfondo animato
  function emit(e, d) {
    d = d || {};
    sveglia();
    const fx = () => {
      try {
        if (T.on) T.on(e, d, API);
      } catch (x) {}
      try {
        if (window.__ecoFX) window.__ecoFX.on(e, d, API);
      } catch (x) {}
    };
    if (rot && SVELA.test(e)) {
      d.wait = rot;
      d.d3 = 1;
      CODA.push(fx);
    } else fx();
    try {
      if (window.__ecoOn) window.__ecoOn(e, d);
    } catch (x) {}
  }
  const API = {
    $: $,
    S: () => S,
    D: () => D,
    head: () => head(),
    say: say,
    flash(bg) {
      const f = $('#fxl');
      f.style.background = bg;
      f.classList.remove('go');
      void f.offsetWidth;
      f.classList.add('go');
    },
    buzz(p) {
      try {
        if (navigator.vibrate) navigator.vibrate(p);
      } catch (e) {}
    },
    setFear(v) {
      S.fear = !!v;
      soft();
      emit('fear', {on: S.fear});
    },
    sprite(w, h, f) {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      return c;
    }
  };
  /* se un gesto va storto la scheda non si blocca: lo dice, conserva l'errore per il master e offre di ricaricare */
  function oops(x, where) {
    const m = String((x && x.message) || x || 'errore').slice(0, 200);
    if (/ResizeObserver|Script error/i.test(m)) return;
    try {
      console.error('ECO:', m, where || '');
    } catch (z) {}
    const en = {m: m, w: String(where || ''), at: Date.now()};
    try {
      const L = JSON.parse(localStorage.getItem('eco-errori') || '[]');
      L.unshift(en);
      localStorage.setItem('eco-errori', JSON.stringify(L.slice(0, 12)));
    } catch (z) {}
    try {
      if (window.__ecoErr) window.__ecoErr(en);
    } catch (z) {}
    if (where)
      say({
        rows: [{big: '!', cls: 'lo', l: 'Qualcosa non ha funzionato', s: 'la scheda è salva: riprova, o ricarica la pagina'}],
        btns: [{t: 'Ricarica', a: 'ricarica'}],
        ms: 9000
      });
  }
  ACT.ricarica = () => location.reload();
  addEventListener('error', ev => oops(ev.error || ev.message, ''));
  addEventListener('unhandledrejection', ev => {
    const r = ev.reason;
    if (r && /firebase|firestore|network|fetch|Failed to fetch|offline/i.test(String(r.message || r))) return;
    oops(r, '');
  });
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-a]');
    if (t) {
      if (t.disabled) return;
      const f = ACT[t.dataset.a];
      if (f) {
        e.preventDefault();
        if (t.closest('#toast')) {
          clearTimeout(tT);
          tT = setTimeout(hideToast, 9000);
        }
        try {
          f(t.dataset.v, t);
        } catch (x) {
          oops(x, t.dataset.a);
        }
      }
      return;
    }
    // i pallini sono piccoli: un tocco vicino vale come tocco sul pallino più vicino
    const zone = e.target.closest('.trk,.mag>.ch');
    if (zone) {
      let best = null,
        bd = 1e9;
      zone.querySelectorAll('.pp').forEach(p => {
        const r = p.getBoundingClientRect(),
          d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if (d < bd) {
          bd = d;
          best = p;
        }
      });
      if (best && bd < 30 && !best.disabled) {
        ACT.pip(best.dataset.v, best);
        return;
      }
    }
    if (e.target.closest('#toast')) {
      hideToast();
      return;
    }
    const v = e.target.closest('.veil');
    if (v) v.classList.toggle('show');
  });
  document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'notes') {
      S.notes = t.value;
      save();
    } else if (t.dataset && t.dataset.coin != null) {
      S.purse[+t.dataset.coin] = Math.max(0, parseInt(t.value, 10) || 0);
      save();
    } else if (t.id === 'loh-n') {
      lohN = parseInt(t.value, 10) || 0;
    }
  });
  document.addEventListener('focusin', e => {
    const t = e.target;
    if (t && t.matches && t.matches('input[type=number]'))
      setTimeout(() => {
        try {
          t.select();
        } catch (x) {}
      }, 0);
  });
  document.addEventListener(
    'toggle',
    e => {
      const d = e.target;
      if (d && d.tagName === 'DETAILS' && d.open) {
        const n = d.querySelector('.nm');
        if (n) emit('open', {name: n.textContent});
      }
    },
    true
  );
  let slim = false;
  const hdr = $('#hd');
  function slimOff() {
    if (slim) {
      slim = false;
      hdr.classList.remove('slim');
    }
  }
  $('#main').addEventListener(
    'scroll',
    () => {
      const y = $('#main').scrollTop;
      if (!slim && y > 90) {
        slim = true;
        hdr.classList.add('slim');
      } else if (slim && y < 6) slimOff();
    },
    {passive: true}
  );
  /* passaggio tra le schede: la scheda segue il dito e si posa con una curva morbida; il tocco sulla barra fa lo stesso scorrimento */
  const EASE = 'transform .3s cubic-bezier(.22,.8,.24,1)';
  let sliding = false;
  function peek(t, off) {
    const m = $('#main'),
      s = $(`#s-${t}`);
    R[t]();
    s.classList.add('peek');
    s.style.top = m.scrollTop + parseFloat(getComputedStyle(m).paddingTop || 0) + 'px';
    s.style.transform = `translateX(${off}px)`;
    return s;
  }
  function unpeek(s) {
    s.classList.remove('peek');
    s.style.top = '';
    s.style.transform = '';
    s.style.transition = '';
  }
  function land(t, s, cur) {
    unpeek(s);
    cur.style.transform = '';
    cur.style.transition = '';
    S.tab = t;
    show('noanim');
    $('#main').scrollTop = 0;
    slimOff();
    save();
    emit('tab', {t: t});
    sliding = false;
    if (tabNext) {
      const n = tabNext;
      tabNext = null;
      if (n !== S.tab) ACT.tab(n);
    }
  }
  function slideTo(t, dir) {
    if (sliding) return;
    sliding = true;
    const m = $('#main'),
      W = m.clientWidth,
      cur = $(`#s-${S.tab}`),
      s = peek(t, dir * W);
    navRel();
    navOn(t);
    requestAnimationFrame(() => {
      cur.style.transition = `${EASE},opacity .26s ease`;
      s.style.transition = EASE;
      cur.style.transform = `translateX(${-dir * W * 0.35}px)`;
      cur.style.opacity = '0';
      s.style.transform = 'translateX(0)';
      setTimeout(() => {
        land(t, s, cur);
        cur.style.opacity = '';
      }, 310);
    });
  }
  (function () {
    const m = $('#main');
    let t0 = 0,
      x0 = 0,
      y0 = 0,
      mode = 0,
      dir = 0,
      nb = null,
      cur = null,
      W = 0,
      dx = 0,
      lx = 0,
      lt = 0,
      vx = 0;
    m.style.touchAction = 'pan-y pinch-zoom';
    m.addEventListener(
      'touchstart',
      e => {
        mode = 0;
        if (sliding || e.touches.length !== 1) {
          mode = -1;
          return;
        }
        const t = e.touches[0];
        x0 = lx = t.clientX;
        y0 = t.clientY;
        lt = t0 = e.timeStamp;
        vx = 0;
        if (x0 < 24 || x0 > innerWidth - 24 || e.target.closest('input,textarea,.pips,.seg,.chips')) mode = -1;
      },
      {passive: true}
    );
    m.addEventListener(
      'touchmove',
      e => {
        if (mode < 0 || still) return;
        const t = e.touches[0],
          ddx = t.clientX - x0,
          ddy = t.clientY - y0;
        if (mode === 0) {
          if (Math.abs(ddy) > 9 && Math.abs(ddy) > Math.abs(ddx)) {
            mode = -1;
            return;
          }
          if (Math.abs(ddx) < 10 || Math.abs(ddx) < Math.abs(ddy) * 1.2) return;
          mode = 1;
          W = m.clientWidth;
          cur = $(`#s-${S.tab}`);
          cur.style.transition = '';
          dir = 0;
          nb = null;
        }
        const d = ddx < 0 ? 1 : -1;
        if (d !== dir) {
          if (nb) {
            unpeek(nb.s);
            nb = null;
          }
          dir = d;
          const i = TABS.indexOf(S.tab) + dir;
          if (i >= 0 && i < TABS.length) nb = {t: TABS[i], s: peek(TABS[i], dir * W)};
        }
        dx = nb ? ddx : ddx * 0.25;
        cur.style.transform = `translateX(${dx}px)`;
        if (nb) navDrag(-dx / W);
        if (nb) nb.s.style.transform = `translateX(${dx + dir * W}px)`;
        const dt = e.timeStamp - lt;
        if (dt > 0) {
          vx = 0.7 * vx + 0.3 * ((t.clientX - lx) / dt);
        }
        lx = t.clientX;
        lt = e.timeStamp;
      },
      {passive: true}
    );
    const end = e => {
      if (mode === 0 && e && e.changedTouches && e.changedTouches[0]) {
        const t = e.changedTouches[0],
          ddx = t.clientX - x0,
          ddy = t.clientY - y0;
        if (e.timeStamp - t0 < 650 && Math.abs(ddx) > 70 && Math.abs(ddx) > 2.2 * Math.abs(ddy)) {
          const d = ddx < 0 ? 1 : -1,
            i = TABS.indexOf(S.tab) + d;
          if (i >= 0 && i < TABS.length) {
            if (still) tab(TABS[i], '');
            else slideTo(TABS[i], d);
          }
        }
      }
      if (mode !== 1) {
        mode = 0;
        return;
      }
      mode = 0;
      const go = nb && (Math.abs(dx) > W * 0.25 || (Math.abs(vx) > 0.45 && Math.sign(vx) === -dir));
      cur.style.transition = EASE;
      if (nb) nb.s.style.transition = EASE;
      if (go) {
        sliding = true;
        const n = nb;
        cur.style.transform = `translateX(${-dir * W}px)`;
        n.s.style.transform = 'translateX(0)';
        navRel();
        navOn(n.t);
        setTimeout(() => land(n.t, n.s, cur), 310);
      } else {
        navRel();
        navOn(S.tab);
        cur.style.transform = 'translateX(0)';
        const n = nb;
        if (n) n.s.style.transform = `translateX(${dir * W}px)`;
        setTimeout(() => {
          cur.style.transition = '';
          if (n) unpeek(n.s);
        }, 310);
      }
      nb = null;
    };
    m.addEventListener('touchend', end, {passive: true});
    m.addEventListener('touchcancel', end, {passive: true});
  })();

  /*@stress*/
  /* ================= avvio ================= */
  if (!C.cast) {
    const mb = $('nav [data-v="magia"]');
    if (mb) mb.style.display = 'none';
  }
  const hs = (location.hash || '').slice(1);
  if (TABS.indexOf(hs) >= 0) S.tab = hs;
  derive();
  head();
  fitName();
  R[S.tab]();
  show();
  requestAnimationFrame(() => {
    navOn(S.tab);
    requestAnimationFrame(() => $('#nav').classList.add('ready'));
  });
  try {
    if (T.init) T.init(API);
  } catch (x) {}
  if (T.draw) {
    // lo sfondo animato: una sfumatura che si muove appena, quindi venti quadri al secondo e un punto per punto bastano.
    // Lavora solo quando si vede e nessuno sta facendo altro: fermo sotto il diario, un foglio o i dadi, fermo mentre si scorre.
    // Dopo mezzo minuto senza tocchi si dissolve e si spegne: il telefono posato sul tavolo per quattro ore non consuma. Al primo tocco riprende
    const PASSO = 50,
      RIPOSO = 30000,
      cv = $('#amb'),
      tela = cv.getContext('2d'),
      R = document.documentElement;
    let w = 0,
      h = 0,
      prima = 0,
      tocco = performance.now(),
      scorso = 0,
      corre = 0,
      attesa = 0;
    const misura = () => {
      w = cv.width = innerWidth;
      h = cv.height = innerHeight;
    };
    const coperto = () => {
      const d = document.getElementById('dia');
      return rot || OV.length > 0 || (!!d && !d.hidden);
    };
    const quadro = t => {
      attesa = 0;
      const fermo = t - tocco;
      cv.style.opacity = fermo > RIPOSO ? '0' : '';
      if (document.hidden || still || R.classList.contains('lieve') || fermo > RIPOSO + 2000) return;
      const sotto = coperto();
      if (!sotto && t - scorso > 150) {
        const dt = Math.min(100, t - prima);
        prima = t;
        try {
          T.draw(tela, w, h, t, API, dt);
        } catch (x) {}
      }
      prossimo(sotto ? 200 : t < corre ? 16 : PASSO);
    };
    const prossimo = ms => {
      attesa = setTimeout(() => requestAnimationFrame(quadro), ms - 10);
    };
    // un tiro o un incantesimo hanno il loro effetto: per un secondo i quadri arrivano tutti
    sveglia = ev => {
      tocco = performance.now();
      if (!ev) corre = tocco + 1200;
      if (!attesa) prossimo(10);
    };
    misura();
    cv.style.transition = 'opacity 1.6s';
    addEventListener('resize', misura);
    $('main').addEventListener(
      'scroll',
      () => {
        scorso = performance.now();
      },
      {passive: true}
    );
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) sveglia({});
    });
    ['pointerdown', 'touchstart', 'keydown', 'wheel'].forEach(ev => addEventListener(ev, sveglia, {passive: true, capture: true}));
    sveglia({});
  }
  /* ================= tavolo condiviso ================= */
  function syncState() {
    const o = Object.assign({}, S);
    delete o.tab;
    return o;
  }
  function syncApply(st) {
    if (!st || typeof st !== 'object') return;
    const t = S.tab;
    S = Object.assign(DEF(), st);
    S.tab = t;
    fix();
    U.length = 0;
    derive();
    head();
    R[S.tab]();
    show();
    persist();
    try {
      sxSync();
    } catch (e) {}
  }
  // quello che serve al master per stimare uno scontro: tiri salvezza, iniziativa e cosa fa il personaggio in un turno
  function syncProva() {
    if (!C.prova) return '';
    try {
      const sv = {};
      AB.forEach(x => {
        sv[x[0]] = D.m[x[0]] + (D.saves.indexOf(x[0]) >= 0 ? D.pb : 0);
      });
      const k = {
        r: id => {
          const r = D.res.find(x => x.id === id);
          return r ? r.max - usedRes(r) : 0;
        },
        s: id => {
          const x = D.slots.find(y => y.id === id);
          return x ? x.max - usedSlot(x) : 0;
        },
        on: f => !!D.fx[f]
      };
      return JSON.stringify(Object.assign({sv, in: D.ini}, C.prova(D, k)));
    } catch (e) {
      return '';
    }
  }
  function syncSum() {
    derive();
    const ini = S.log.find(e => /^Iniziativa/.test(e.l));
    return {
      n: C.name,
      L: D.L,
      hp: S.hp,
      hpM: D.hpMax,
      thp: S.thp || 0,
      ac: D.ac,
      pp: D.pp,
      dc: D.dc || 0,
      spd: D.speed,
      dv: +(/scurovisione (\d+)/i.exec(C.senses || '') || [])[1] || 0,
      cond: Object.keys(S.cond).filter(c => S.cond[c]),
      exh: S.exh || 0,
      conc: S.conc || '',
      st: S.stress || 0,
      fear: !!(S.fear && C.fear),
      fearN: C.fear ? C.fear.n : '',
      insp: !!S.insp,
      ds: S.ds,
      stable: !!S.stable,
      round: S.round || 0,
      fx: act()
        .filter(f => !(f.own && f.conc))
        .map(f => f.n),
      sl: D.slots.map(sl => ({n: sl.n, l: sl.max - usedSlot(sl), m: sl.max})),
      res: D.res.map(r => ({n: r.n, l: r.max - usedRes(r), m: r.max})),
      hd: D.L - Math.min(S.hd, D.L),
      last: S.log[0] || null,
      rb: C.restBonus ? C.restBonus(D).map(x => ({n: x[0], e: String(x[1])})) : [],
      ini: ini ? {v: ini.v, t: ini.t} : null,
      pv: syncProva()
    };
  }
  function specOf(o) {
    let s = null;
    if (o.t === 'save' && ABN[o.ab]) {
      const p = D.saves.indexOf(o.ab) >= 0;
      s = {k: 'save', ab: o.ab, b: D.m[o.ab] + (p ? D.pb : 0), l: `Tiro salvezza su ${ABN[o.ab]}`};
    } else if (o.t === 'skill') {
      const r = SK.find(x => x[0] === o.sk);
      if (r) {
        const p = D.skills.indexOf(o.sk) >= 0,
          e = p && D.exp.indexOf(o.sk) >= 0;
        s = {k: 'check', ab: r[1], sk: o.sk, b: D.m[r[1]] + (p ? D.pb * (e ? 2 : 1) : 0), l: o.sk};
      }
    } else if (o.t === 'check' && ABN[o.ab]) s = {k: 'check', ab: o.ab, b: D.m[o.ab], l: `Prova di ${ABN[o.ab]}`};
    else if (o.t === 'init') s = {k: 'init', ab: 'des', b: D.ini, l: 'Iniziativa'};
    return s;
  }
  function askRoll(o) {
    derive();
    const s = specOf(o);
    if (s) {
      s.rq = o;
      test(s);
    }
    return !!s;
  }
  // i dadi veri: il giocatore tira sul tavolo e tocca il numero uscito sul d20; il resto lo somma la scheda
  function rollInfo(o) {
    derive();
    const s = specOf(o);
    if (!s) return null;
    const c = ctx(s.k, s.ab, s.sk);
    if (c.fail) return {l: s.l, fail: c.fail};
    const md = pickMode(s.force, c);
    return {l: s.l, b: s.b, md: md, why: whyTxt(s.force, md, c), dice: c.dice.map(x => x[1])};
  }
  function askReal(o, nat) {
    nat = Math.round(+nat);
    if (!(nat >= 1 && nat <= 20)) return false;
    derive();
    const s = specOf(o);
    if (!s) return false;
    s.nat = nat;
    s.rq = o;
    test(s);
    return true;
  }
  function syncStress(n) {
    n = Math.max(0, Math.floor(+n || 0));
    if (n === (S.stress || 0)) return;
    commit();
    S.stress = n;
    soft();
    say({rows: [{big: n, cls: n ? 'lo' : '', l: 'Punti Stress'}], ms: 3200});
  }
  window.__eco = {
    hpCmd: (t, n, why, o) => {
      o = o || {};
      if (t === 'stab') {
        if (S.hp > 0) return;
        t = 'heal';
        n = 1;
      }
      if (o.hd) n = (n | 0) + D.L;
      if (!(n > 0) || ['dmg', 'heal', 'thp'].indexOf(t) < 0) return;
      try {
        navigator.vibrate && navigator.vibrate(t === 'dmg' ? [60, 40, 60] : 30);
      } catch (x) {}
      ACT.hp(t, null, Math.min(999, n | 0), why || 'master');
    },
    id: C.id,
    cast: C.cast || '',
    S: () => S,
    D: () => D,
    ACT: ACT,
    rest: (v, xb) => restNow(v === 'long' ? 'long' : 'short', xb),
    fxCmd: fxCmd,
    selfFx: selfFx,
    buf: setBuf,
    combat: tableCombat,
    resta: resta,
    mira: mira,
    turni: o => {
      const k = JSON.stringify(o);
      if (k === turnoH.k) return;
      turnoH.k = k;
      TV = o;
      if (S.round && S.tab === 'scontro') soft();
    },
    typing: () => !!typing($(`#s-${S.tab}`)),
    tab: v => ACT.tab(v),
    sx: {fire: k => sxFire(k), tier: () => sxTier()},
    state: syncState,
    apply: syncApply,
    sum: syncSum,
    setStress: syncStress,
    say: say,
    card: card,
    esc: esc,
    refresh: soft,
    ask: askRoll,
    info: rollInfo,
    real: askReal,
    lvup: L => levelUp(+L),
    lvdown: L => {
      L = +L;
      if (LVS.indexOf(L) >= 0 && L < S.L) setLevel(L);
    },
    AB: AB,
    SK: SK,
    sg: sg
  };
})();
