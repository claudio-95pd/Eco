// il campo di battaglia: la griglia, i muri, chi si muove e chi vede. Solo regole, niente grafica: la usano la pagina del master, il tablet, i telefoni e le prove.
// Una casella è 1,5 metri. Un campo è una mappa di lettere (il fondo), una di altezze, i bordi delle caselle (muri, porte, finestre) e una lista di cose.
// Si salva come testo: {v,w,h,p:fondi,q:altezze,n:bordi a nord,o:bordi a ovest,a:[cose],ora,meteo,neb,muro,tipo,nome,te:dove c'è un tetto,seme,ig:dove entra il gruppo,in:dove stanno i nemici}
export const M = 1.5;
// i fondi. m: materiale del diorama · d: terreno difficile · x: non ci si cammina · s: massa piena, blocca anche la vista · nat: i bordi si mescolano
export const FONDI = {
  c: {n: 'Ciottoli', m: 0},
  l: {n: 'Lastre', m: 1},
  a: {n: 'Assi', m: 2},
  p: {n: 'Pontile', m: 3},
  t: {n: 'Terra', m: 4, nat: 1},
  e: {n: 'Erba', m: 5, nat: 1},
  f: {n: 'Fango', m: 6, nat: 1, d: 1},
  g: {n: 'Ghiaia', m: 7, nat: 1},
  r: {n: 'Roccia', m: 8, nat: 1},
  k: {n: 'Lastre antiche', m: 18},
  m: {n: 'Marmo', m: 19},
  b: {n: 'Acqua bassa', m: 7, nat: 1, d: 1, acqua: 1},
  w: {n: 'Acqua fonda', m: 6, nat: 1, d: 1, x: 1, acqua: 2},
  v: {n: 'Vuoto', x: 1, vuoto: 1},
  ' ': {n: 'Niente', x: 1, s: 1, nulla: 1},
  '#': {n: 'Roccia piena', m: 8, x: 1, s: 1},
  H: {n: 'Muratura', m: 9, x: 1, s: 1},
  C: {n: 'Casa', m: 11, x: 1, s: 1},
  X: {n: 'Fuori mappa', m: 8, x: 1, s: 1}
};
// i bordi. x: non si passa · s: non si vede · c: copertura
export const BORDI = {
  '.': {},
  1: {n: 'Muro di pietra', m: 9, x: 1, s: 1},
  2: {n: 'Muro di mattoni', m: 10, x: 1, s: 1},
  3: {n: 'Muro intonacato', m: 11, x: 1, s: 1},
  4: {n: 'Parete di legno', m: 12, x: 1, s: 1},
  5: {n: 'Muretto', m: 9, x: 1, c: 1, bas: 1},
  6: {n: 'Staccionata', m: 12, x: 1, c: 1, bas: 1},
  D: {n: 'Porta chiusa', x: 1, s: 1, porta: 1},
  A: {n: 'Porta aperta', porta: 1},
  K: {n: 'Porta a chiave', x: 1, s: 1, porta: 1},
  S: {n: 'Porta segreta', x: 1, s: 1, porta: 1},
  F: {n: 'Finestra', x: 1, c: 2}
};
// le cose. b: blocca il passo · d: rallenta · c: copertura (1 mezza, 2 tre quarti) · s: blocca la vista · z: [larghezza,profondità] in caselle · l: luce [r,g,b,raggio pieno in caselle] · g: gruppo nell'elenco
const FU = [1, 0.56, 0.22],
  CA = [1, 0.66, 0.32],
  LA = [1, 0.78, 0.46],
  BL = [0.42, 0.66, 1],
  VE = [0.42, 1, 0.55];
export const COSE = {
  barile: {n: 'Barile', b: 1, c: 1, g: 'merci'},
  cassa: {n: 'Cassa', b: 1, c: 1, g: 'merci'},
  casse: {n: 'Pila di casse', b: 1, c: 2, s: 1, g: 'merci'},
  sacchi: {n: 'Sacchi', d: 1, c: 1, g: 'merci'},
  cesta: {n: 'Cesta', d: 1, g: 'merci'},
  rete: {n: 'Reti', d: 1, g: 'merci'},
  forziere: {n: 'Forziere', b: 1, c: 1, g: 'merci'},
  tavolo: {n: 'Tavolo tondo', d: 1, c: 1, b: 1, g: 'casa'},
  tavolata: {n: 'Tavolata', b: 1, c: 1, z: [3, 1], g: 'casa'},
  sgabello: {n: 'Sgabello', g: 'casa'},
  sedia: {n: 'Sedia', g: 'casa'},
  bancone: {n: 'Bancone', b: 1, c: 1, g: 'casa'},
  scaffale: {n: 'Scaffale', b: 1, c: 2, s: 1, z: [2, 0.5], g: 'casa'},
  letto: {n: 'Letto', d: 1, c: 1, b: 1, z: [1, 2], g: 'casa'},
  tappeto: {n: 'Tappeto', z: [3, 2], g: 'casa'},
  camino: {n: 'Camino acceso', b: 1, z: [2, 1], l: [...FU, 5], g: 'casa'},
  armadio: {n: 'Armadio', b: 1, c: 2, s: 1, g: 'casa'},
  botte: {n: 'Botte grande', b: 1, c: 2, z: [1, 1], g: 'casa'},
  candela: {n: 'Candela', l: [...CA, 2.2], g: 'luci'},
  lampione: {n: 'Lampione', b: 0, l: [...LA, 5.5], g: 'luci'},
  torcia: {n: 'Torcia a muro', l: [...FU, 4], g: 'luci'},
  braciere: {n: 'Braciere', b: 1, l: [...FU, 5], g: 'luci'},
  falo: {n: 'Fuoco da campo', b: 1, l: [...FU, 5.5], g: 'luci'},
  cristallo: {n: 'Cristallo', d: 1, l: [...BL, 3.4], g: 'luci'},
  funghi: {n: 'Funghi luminosi', l: [...VE, 2], g: 'luci'},
  lanterna: {n: 'Lanterna', l: [...LA, 4], g: 'luci'},
  luce: {n: 'Solo la luce', l: [...LA, 4], g: 'luci'},
  albero: {n: 'Albero', b: 1, c: 2, s: 1, g: 'fuori'},
  abete: {n: 'Abete', b: 1, c: 2, s: 1, g: 'fuori'},
  cespuglio: {n: 'Cespuglio', d: 1, c: 1, g: 'fuori'},
  canne: {n: 'Canne', d: 1, c: 1, g: 'fuori'},
  sasso: {n: 'Masso', b: 1, c: 1, g: 'fuori'},
  rupe: {n: 'Roccia alta', b: 1, c: 2, s: 1, g: 'fuori'},
  tronco: {n: 'Tronco a terra', d: 1, c: 1, z: [3, 1], g: 'fuori'},
  ceppo: {n: 'Ceppo', d: 1, g: 'fuori'},
  macerie: {n: 'Macerie', d: 1, c: 1, g: 'fuori'},
  fiori: {n: 'Fiori', g: 'fuori'},
  colonna: {n: 'Colonna', b: 1, c: 2, s: 1, g: 'pietra'},
  spezzata: {n: 'Colonna spezzata', b: 1, c: 1, g: 'pietra'},
  statua: {n: 'Statua', b: 1, c: 2, g: 'pietra'},
  altare: {n: 'Altare', b: 1, c: 1, z: [2, 1], g: 'pietra'},
  sarcofago: {n: 'Sarcofago', b: 1, c: 1, z: [1, 2], g: 'pietra'},
  pozzo: {n: 'Pozzo', b: 1, c: 1, g: 'pietra'},
  fontana: {n: 'Fontana', b: 1, c: 1, z: [3, 3], g: 'pietra'},
  ossa: {n: 'Ossa', g: 'pietra'},
  lapide: {n: 'Lapide', b: 1, c: 1, g: 'pietra'},
  carro: {n: 'Carro', b: 1, c: 2, z: [2, 1], g: 'grandi'},
  bancarella: {n: 'Bancarella', b: 1, c: 1, z: [2, 1], g: 'grandi'},
  barca: {n: 'Barca', d: 1, c: 1, z: [1, 3], g: 'grandi'},
  gru: {n: 'Gru del molo', b: 1, c: 2, g: 'grandi'},
  palo: {n: 'Palo d’ormeggio', c: 0, g: 'grandi'},
  albero_nave: {n: 'Albero della nave', b: 1, c: 2, s: 1, g: 'grandi'},
  timone: {n: 'Timone', b: 1, c: 1, g: 'grandi'},
  scala: {n: 'Scalini', scala: 1, g: 'grandi'},
  tenda: {n: 'Tenda', b: 1, c: 2, s: 1, z: [2, 2], g: 'grandi'},
  panca: {n: 'Panca', d: 1, z: [2, 0.5], g: 'grandi'}
};
export const GRUPPI = [
  ['luci', 'Luci'],
  ['casa', 'In casa'],
  ['merci', 'Merci'],
  ['fuori', 'All’aperto'],
  ['pietra', 'Pietra'],
  ['grandi', 'Grandi']
];
export const ORE = {giorno: {n: 'Giorno', l: 2}, tramonto: {n: 'Tramonto', l: 2}, notte: {n: 'Notte', l: 1}, buio: {n: 'Buio', l: 0}};
export const METEO = {'': {n: 'Sereno'}, pioggia: {n: 'Pioggia'}, nebbia: {n: 'Nebbia'}, neve: {n: 'Neve'}};
// sotto terra è tutto al coperto; i luoghi già pronti si leggono dalle loro stanze; per gli altri aiuta il nome («La taverna del porto» sì, «Il cortile della taverna» no)
const SOTTO = /^(cripta|fogne)$/,
  RICETTA = /^(taverna|piazza|vicoli|moli|canneto|strada|foresta|monti|magazzino|palazzo|aeronave)$/,
  DENTRO = 'amk',
  FUORI = 'etfgrbwvp';
const AL_CHIUSO =
    /\b(tavern|locand|osteri|birreri|cantin|distiller|magazzin|deposit|granai|stall[ae]\b|palazz|vill[ae]\b|manier|cas[ae]\b|casett|capann|bottega|negozi|emporio|laborator|fucin|forgia|officin|bibliotec|archivi|tempi[oe]\b|chies|cappell|cattedral|santuari|mausole|cript|tomb|sepolcr|catacomb|sotterran|dungeon|segret[ae]\b|prigion|cell[ae]\b|carcer|grott|cavern|minier|galleri|tunnel|fogn|cisterna|torre\b|interno|dentro|sala\b|salone|stanz|cucin|camer|teatro|arena coperta|castell|fortezz|inn\b|tavern|house|hall\b|cave|crypt|sewer|cellar|temple|church|library|warehouse|mine\b|prison|interior|indoor)/i,
  ALL_APERTO =
    /\b(cortil|esterno|estern[ai]|fuori|davanti|piazz|strad|viale|vicol|giardin|bosc|forest|selva|radura|prat[oi]\b|camp[oi]\b|collin|mont[ei]\b|montagn|passo\b|valic|ponte\b|port[oi]\b|mol[oi]\b|banchin|spiaggi|riva\b|lago|laghi|fium|palud|cannet|tett[oi]\b|accampament|cimiter|rovin|outside|outdoor|courtyard|street|road|forest|bridge|camp\b|yard)/i;
// che cosa dice il nome: 1 al coperto, 0 all'aperto, null niente. Conta la prima parola che si riconosce
export const alCoperto = n => {
  const a = String(n || '').search(AL_CHIUSO),
    b = String(n || '').search(ALL_APERTO);
  return a < 0 && b < 0 ? null : b < 0 || (a >= 0 && a < b) ? 1 : 0;
};
const {abs, min, max, floor, ceil, round, hypot, atan2, cos, sin} = Math;
export const metri = c => {
  const m = c * M;
  return String(Number.isInteger(m) ? m : m.toFixed(1)).replace('.', ',') + ' m';
};

// ogni cambiamento ha un numero suo, anche fra un campo appena riletto e quello di prima: così gli schermi capiscono che c'è da ridisegnare
let VERS = 0;
export class Campo {
  constructor(o) {
    Object.assign(
      this,
      {
        v: 1,
        w: 0,
        h: 0,
        p: '',
        q: '',
        n: '',
        o: '',
        a: [],
        ora: 'giorno',
        meteo: '',
        neb: 0,
        mb: 0,
        muro: '1',
        tipo: '',
        nome: '',
        te: '',
        seme: 0,
        ig: [],
        in: []
      },
      o
    );
    this.P = [...this.p];
    this.Q = [...this.q].map(Number);
    this.N = [...this.n];
    this.O = [...this.o];
    this.cambiato();
  }
  static vuoto(w, h, f) {
    return new Campo({w, h, p: (f || 'e').repeat(w * h), q: '4'.repeat(w * h), n: '.'.repeat(w * (h + 1)), o: '.'.repeat((w + 1) * h)});
  }
  // le cose come liste non stanno in Firestore: si salva tutto come testo
  testo() {
    return JSON.stringify({
      v: 1,
      w: this.w,
      h: this.h,
      p: this.P.join(''),
      q: this.Q.join(''),
      n: this.N.join(''),
      o: this.O.join(''),
      a: this.a.map(c =>
        [c[0], round(c[1] * 100) / 100, round(c[2] * 100) / 100, round((c[3] || 0) * 100) / 100].concat(c[4] ? [c[4]] : [])
      ),
      ora: this.ora,
      meteo: this.meteo,
      neb: this.neb ? 1 : 0,
      mb: this.mb ? 1 : 0,
      muro: this.muro,
      tipo: this.tipo,
      nome: this.nome,
      te: this.te || undefined,
      seme: this.seme,
      ig: this.ig,
      in: this.in
    });
  }
  static da(t) {
    let o = t;
    try {
      if (typeof t === 'string') o = JSON.parse(t);
    } catch (e) {
      return null;
    }
    if (!o || !(o.w >= 6 && o.w <= 100 && o.h >= 6 && o.h <= 100)) return null;
    const S = (x, n, d) => {
      x = String(x || '');
      return x.length === n ? x : x.slice(0, n).padEnd(n, d);
    };
    return new Campo(
      Object.assign({}, o, {
        p: S(o.p, o.w * o.h, 't').replace(/./g, c => (FONDI[c] ? c : 't')),
        q: S(o.q, o.w * o.h, '4').replace(/\D/g, '4'),
        n: S(o.n, o.w * (o.h + 1), '.').replace(/./g, c => (BORDI[c] ? c : '.')),
        o: S(o.o, (o.w + 1) * o.h, '.').replace(/./g, c => (BORDI[c] ? c : '.')),
        a: (Array.isArray(o.a) ? o.a : [])
          .filter(c => c && COSE[c[0]] && c[1] >= 0 && c[2] >= 0 && c[1] <= o.w && c[2] <= o.h)
          .slice(0, 400),
        ora: ORE[o.ora] ? o.ora : 'giorno',
        meteo: METEO[o.meteo] ? o.meteo : '',
        te: /^[caf]$/.test(o.te) ? o.te : ''
      })
    );
  }
  // quando qualcosa cambia: chi occupa che cosa, che cosa ferma lo sguardo
  cambiato() {
    this.ver = ++VERS;
    this._s = null;
    this._g = null;
    this._t = null;
    const n = this.w * this.h;
    this.B = new Uint8Array(n);
    this.Di = new Uint8Array(n);
    this.Co = new Uint8Array(n);
    this.Sc = new Uint8Array(n);
    this.V = new Uint8Array(n);
    this.a.forEach(c => {
      const K = COSE[c[0]];
      if (!K) return;
      this.orma(c).forEach(i => {
        if (K.b) this.B[i] = 1;
        if (K.d) this.Di[i] = 1;
        if (K.c) this.Co[i] = max(this.Co[i], K.c);
        if (K.scala) this.Sc[i] = 1;
        if (K.s) this.V[i] = 1;
      });
    });
  }
  // ---- dove c'è un tetto: lì non piove, non nevica e non entra la nebbia. 1 al coperto, 0 a cielo aperto.
  // te: '' lo capisce da solo · 'c' tutto al coperto · 'f' tutto a cielo aperto · 'a' le stanze sì, il resto no
  tetto() {
    if (this._t) return this._t;
    const {w, h} = this,
      n = w * h,
      T = new Uint8Array(n),
      te = this.te || '';
    if (te === 'f') return (this._t = T);
    if (te === 'c' || (!te && SOTTO.test(this.tipo))) return (this._t = T.fill(1));
    // un varco di una o due caselle in un muro è un'apertura della stanza, non un pezzo di cielo
    const mN = new Uint8Array(w * (h + 1)),
      mO = new Uint8Array((w + 1) * h),
      chi = k => {
        const b = BORDI[k];
        return !b.bas && (!!b.x || !!b.porta);
      };
    for (let i = 0; i < mN.length; i++) mN[i] = chi(this.N[i]) ? 1 : 0;
    for (let i = 0; i < mO.length; i++) mO[i] = chi(this.O[i]) ? 1 : 0;
    for (let y = 0; y <= h; y++)
      for (let x = 1; x < w - 1; x++)
        if (!mN[y * w + x] && mN[y * w + x - 1] === 1) {
          if (mN[y * w + x + 1] === 1) mN[y * w + x] = 2;
          else if (x < w - 2 && mN[y * w + x + 2] === 1) mN[y * w + x] = mN[y * w + x + 1] = 2;
        }
    for (let x = 0; x <= w; x++)
      for (let y = 1; y < h - 1; y++) {
        const i = y * (w + 1) + x,
          v = w + 1;
        if (!mO[i] && mO[i - v] === 1) {
          if (mO[i + v] === 1) mO[i] = 2;
          else if (y < h - 2 && mO[i + 2 * v] === 1) mO[i] = mO[i + v] = 2;
        }
      }
    // le zone: quella che tocca il bordo della mappa è fuori, a meno che il pavimento o il nome non dicano il contrario
    const Z = new Int32Array(n).fill(-1),
      zone = [];
    for (let i0 = 0; i0 < n; i0++) {
      if (Z[i0] >= 0 || FONDI[this.P[i0]].s) continue;
      const z = {i: [], b: 0, muro: 0, casa: 0, roccia: 0, dentro: 0, aperto: 0, erba: 0},
        id = zone.push(z) - 1,
        q = [i0];
      Z[i0] = id;
      while (q.length) {
        const i = q.pop(),
          x = i % w,
          y = (i - x) / w,
          p = this.P[i];
        z.i.push(i);
        if (DENTRO.includes(p)) z.dentro++;
        else if (FUORI.includes(p)) {
          z.aperto++;
          if (p === 'e') z.erba++;
        }
        for (const [dx, dy, m] of [
          [0, -1, mN[i]],
          [0, 1, mN[i + w]],
          [-1, 0, mO[y * (w + 1) + x]],
          [1, 0, mO[y * (w + 1) + x + 1]]
        ]) {
          const X = x + dx,
            Y = y + dy;
          if (m) {
            z.muro++;
            continue;
          }
          if (!this.dentro(X, Y)) {
            z.b++;
            continue;
          }
          const j = Y * w + X,
            f = FONDI[this.P[j]];
          if (f.s) {
            if (this.P[j] === 'C') z.casa++;
            else z.roccia++;
            continue;
          }
          if (Z[j] < 0) {
            Z[j] = id;
            q.push(j);
          }
        }
      }
    }
    const dice = alCoperto(this.nome),
      nm = !te && !RICETTA.test(this.tipo) && dice === 1,
      libero = RICETTA.test(this.tipo) || te === 'a';
    zone.forEach(z => {
      const l = z.i.length,
        cop =
          nm ||
          (z.b
            ? !libero && z.aperto < l * 0.1 && (z.muro + z.roccia > z.b * 2 || z.dentro > l * 0.6) && dice !== 0
            : z.casa <= (z.muro + z.roccia) * 0.6 &&
              (z.aperto < l * 0.5 || (z.muro > z.casa && l < 40) || (z.roccia > z.muro && z.erba < l * 0.3)));
      z.c = cop ? 1 : 0;
      if (cop) z.i.forEach(i => (T[i] = 1));
    });
    // roccia e muratura seguono quello che hanno intorno: in un sotterraneo stanno al coperto anche loro
    if (zone.length && zone.every(z => z.c)) {
      for (let i = 0; i < n; i++) T[i] = 1;
    }
    return (this._t = T);
  }
  coperta(x, y) {
    return this.dentro(x, y) && !!this.tetto()[y * this.w + x];
  }
  // 'fuori', 'dentro' o 'misto'
  riparo_() {
    const T = this.tetto();
    let k = 0;
    for (let i = 0; i < T.length; i++) k += T[i];
    return k === T.length ? 'dentro' : k ? 'misto' : 'fuori';
  }
  // le caselle sotto una cosa
  orma(c) {
    const K = COSE[c[0]],
      z = K.z || [1, 1],
      r = c[3] || 0,
      g = abs(cos(r)) > 0.7,
      W = max(1, g ? z[0] : z[1]),
      D = max(1, g ? z[1] : z[0]),
      x0 = round(c[1] - W / 2),
      y0 = round(c[2] - D / 2),
      o = [];
    if (!K.z) return this.dentro(floor(c[1]), floor(c[2])) ? [floor(c[2]) * this.w + floor(c[1])] : [];
    for (let y = y0; y < y0 + D; y++) for (let x = x0; x < x0 + W; x++) if (this.dentro(x, y)) o.push(y * this.w + x);
    return o;
  }
  dentro(x, y) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }
  f(x, y) {
    return this.dentro(x, y) ? FONDI[this.P[y * this.w + x]] : FONDI[' '];
  }
  piena(x, y) {
    return !this.dentro(x, y) || !!this.f(x, y).s;
  }
  // il bordo fra due caselle vicine: dir 0 a nord, 1 a est, 2 a sud, 3 a ovest
  bordo(x, y, d) {
    const c =
      d === 0
        ? this.N[y * this.w + x]
        : d === 2
          ? this.N[(y + 1) * this.w + x]
          : d === 3
            ? this.O[y * (this.w + 1) + x]
            : this.O[y * (this.w + 1) + x + 1];
    return c || '.';
  }
  metti(x, y, d, c) {
    if (d === 0) this.N[y * this.w + x] = c;
    else if (d === 2) this.N[(y + 1) * this.w + x] = c;
    else if (d === 3) this.O[y * (this.w + 1) + x] = c;
    else this.O[y * (this.w + 1) + x + 1] = c;
  }
  quota(x, y) {
    return this.dentro(x, y) ? (this.Q[y * this.w + x] - 4) * 0.25 : 0;
  }
  libera(x, y) {
    return this.dentro(x, y) && !this.f(x, y).x && !this.B[y * this.w + x];
  }
  // ---- un passo da una casella a una vicina: quanto costa (0: non si può)
  passo(x, y, X, Y, no) {
    if (!this.libera(X, Y) || (no && no(X, Y))) return 0;
    const dx = X - x,
      dy = Y - y;
    if (dx && dy) return this.taglio(x, y, dx, dy) ? this.costo(x, y, X, Y) : 0;
    return this.varco(x, y, dx, dy) ? this.costo(x, y, X, Y) : 0;
  }
  varco(x, y, dx, dy) {
    const b = BORDI[this.bordo(x, y, dx === 1 ? 1 : dx === -1 ? 3 : dy === 1 ? 2 : 0)];
    return !b.x;
  }
  // in diagonale non si taglia lo spigolo di un muro
  taglio(x, y, dx, dy) {
    const a = !this.piena(x + dx, y) && !this.piena(x, y + dy);
    return a && this.varco(x, y, dx, 0) && this.varco(x + dx, y, 0, dy) && this.varco(x, y, 0, dy) && this.varco(x, y + dy, dx, 0);
  }
  costo(x, y, X, Y) {
    const i = Y * this.w + X,
      j = y * this.w + x,
      dq = abs(this.Q[i] - this.Q[j]),
      sc = this.Sc[i] || this.Sc[j];
    if (dq > 2 && !sc) return 0;
    return this.f(X, Y).d || this.Di[i] || (dq === 2 && !sc) ? 2 : 1;
  }
  // ---- dove si arriva: costo in caselle per ogni casella, e da dove si viene. occ(x,y): 1 nemico (non si passa), 2 amico (si passa ma non ci si ferma)
  raggio(x, y, mx, occ, s) {
    s = s || 1;
    const n = this.w * this.h,
      C = new Float32Array(n).fill(Infinity),
      V = new Int32Array(n).fill(-1),
      Q = [[]],
      i0 = y * this.w + x;
    C[i0] = 0;
    Q[0].push(i0);
    const L = mx == null ? 999 : mx;
    const sta = (X, Y) => {
      for (let b = 0; b < s; b++)
        for (let a = 0; a < s; a++) if (!this.libera(X + a, Y + b) || (occ && occ(X + a, Y + b) === 1)) return false;
      return true;
    };
    for (let c = 0; c < Q.length && c <= L; c++) {
      const q = Q[c] || [];
      for (const i of q) {
        if (C[i] !== c) continue;
        const a = i % this.w,
          b = (i - a) / this.w;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            if (!dx && !dy) continue;
            const X = a + dx,
              Y = b + dy;
            if (!this.dentro(X, Y)) continue;
            let k = 0;
            if (s === 1) {
              k = this.passo(a, b, X, Y, occ && ((u, v) => occ(u, v) === 1));
              if (k && occ && occ(X, Y) === 2) k = 2;
            } else {
              if (!sta(X, Y)) continue;
              k = 1;
              for (let q2 = 0; q2 < s && k; q2++)
                for (let p = 0; p < s && k; p++) {
                  const z = this.passo(a + p, b + q2, X + p, Y + q2);
                  k = z ? max(k, z) : 0;
                }
            }
            if (!k) continue;
            const nc = c + k,
              j = Y * this.w + X;
            if (nc < C[j] && nc <= L) {
              C[j] = nc;
              V[j] = i;
              (Q[nc] = Q[nc] || []).push(j);
            }
          }
      }
    }
    return {C, V, x, y, mx: L};
  }
  via(r, X, Y) {
    const o = [];
    let i = Y * this.w + X;
    if (!(r.C[i] < Infinity)) return null;
    while (i >= 0) {
      o.push([i % this.w, floor(i / this.w)]);
      i = r.V[i];
    }
    return o.reverse();
  }
  // ---- lo sguardo: i tratti che lo fermano, uniti quando sono in fila
  tratti() {
    if (this._s) return this._s;
    const S = [],
      {w, h} = this,
      muroN = (x, y) => {
        const b = BORDI[this.N[y * w + x]];
        return !!b.s || this.ciecoN(x, y);
      },
      muroO = (x, y) => {
        const b = BORDI[this.O[y * (w + 1) + x]];
        return !!b.s || this.ciecoO(x, y);
      };
    for (let y = 0; y <= h; y++) {
      let a = -1;
      for (let x = 0; x <= w; x++) {
        const m = x < w && muroN(x, y);
        if (m && a < 0) a = x;
        if (!m && a >= 0) {
          S.push([a, y, x, y]);
          a = -1;
        }
      }
    }
    for (let x = 0; x <= w; x++) {
      let a = -1;
      for (let y = 0; y <= h; y++) {
        const m = y < h && muroO(x, y);
        if (m && a < 0) a = y;
        if (!m && a >= 0) {
          S.push([x, a, x, y]);
          a = -1;
        }
      }
    }
    this.a.forEach(c => {
      const K = COSE[c[0]];
      if (!K || !K.s) return;
      const z = K.z || [0.62, 0.62],
        r = c[3] || 0,
        g = abs(cos(r)) > 0.7,
        a = (g ? z[0] : z[1]) / 2 - 0.02,
        b = (g ? z[1] : z[0]) / 2 - 0.02,
        [x, y] = [c[1], c[2]];
      S.push(
        [x - a, y - b, x + a, y - b, 1],
        [x + a, y - b, x + a, y + b, 1],
        [x + a, y + b, x - a, y + b, 1],
        [x - a, y + b, x - a, y - b, 1]
      );
    });
    return (this._s = S);
  }
  ciecoN(x, y) {
    const a = this.piena(x, y - 1),
      b = this.piena(x, y);
    return a !== b;
  }
  ciecoO(x, y) {
    const a = this.piena(x - 1, y),
      b = this.piena(x, y);
    return a !== b;
  }
  // i muri stanno sui lati delle caselle: si segue la linea casella per casella, così anche una mappa grande si guarda in un attimo
  griglia() {
    if (this._g) return this._g;
    const {w, h} = this,
      N = new Uint8Array(w * (h + 1)),
      O = new Uint8Array((w + 1) * h),
      B = new Map();
    for (let y = 0; y <= h; y++)
      for (let x = 0; x < w; x++) {
        const b = BORDI[this.N[y * w + x]];
        if (b.s || this.ciecoN(x, y)) N[y * w + x] = 1;
      }
    for (let y = 0; y < h; y++)
      for (let x = 0; x <= w; x++) {
        const b = BORDI[this.O[y * (w + 1) + x]];
        if (b.s || this.ciecoO(x, y)) O[y * (w + 1) + x] = 1;
      }
    this.tratti().forEach(s => {
      if (!s[4]) return;
      for (let y = floor(min(s[1], s[3]) - 0.001); y <= floor(max(s[1], s[3]) + 0.001); y++)
        for (let x = floor(min(s[0], s[2]) - 0.001); x <= floor(max(s[0], s[2]) + 0.001); x++) {
          const k = y * 1000 + x;
          let l = B.get(k);
          if (!l) B.set(k, (l = []));
          l.push(s);
        }
    });
    return (this._g = {N, O, B});
  }
  libero(ax, ay, bx, by) {
    const {N, O, B} = this.griglia(),
      w = this.w,
      h = this.h,
      dx = bx - ax,
      dy = by - ay,
      E = 1e-7;
    if (abs(dy) > 1e-12) {
      const a = min(ay, by),
        b = max(ay, by);
      for (let y = max(0, ceil(a - E)); y <= min(h, floor(b + E)); y++) {
        const t = (y - ay) / dy;
        if (!(t > E && t < 1 - E)) continue;
        const x = ax + dx * t,
          i = floor(x + 1e-9),
          j = floor(x - 1e-9);
        if ((i >= 0 && i < w && N[y * w + i]) || (j !== i && j >= 0 && j < w && N[y * w + j])) return false;
      }
    }
    if (abs(dx) > 1e-12) {
      const a = min(ax, bx),
        b = max(ax, bx);
      for (let x = max(0, ceil(a - E)); x <= min(w, floor(b + E)); x++) {
        const t = (x - ax) / dx;
        if (!(t > E && t < 1 - E)) continue;
        const y = ay + dy * t,
          i = floor(y + 1e-9),
          j = floor(y - 1e-9);
        if ((i >= 0 && i < h && O[i * (w + 1) + x]) || (j !== i && j >= 0 && j < h && O[j * (w + 1) + x])) return false;
      }
    }
    if (B.size) {
      const n = ceil(max(abs(dx), abs(dy)) * 1.5) + 1,
        V = new Set();
      const g = (x, y) => {
        const k = y * 1000 + x;
        if (V.has(k)) return false;
        V.add(k);
        const l = B.get(k);
        if (l) for (const s of l) if (incrocia(ax, ay, bx, by, s[0], s[1], s[2], s[3])) return true;
        return false;
      };
      for (let i = 0; i <= n; i++) {
        const x = ax + (dx * i) / n,
          y = ay + (dy * i) / n,
          X = floor(x),
          Y = floor(y);
        if (g(X, Y)) return false;
        if (i) {
          const u = floor(ax + (dx * (i - 1)) / n),
            v = floor(ay + (dy * (i - 1)) / n);
          if (u !== X && v !== Y && (g(u, Y) || g(X, v))) return false;
        }
      }
    }
    return true;
  }
  // una casella ne vede un'altra se da centro a centro, o verso uno degli angoli, non c'è niente in mezzo
  vede(x, y, X, Y) {
    const a = x + 0.5,
      b = y + 0.5;
    if (x === X && y === Y) return true;
    for (const [u, v] of [
      [0.5, 0.5],
      [0.12, 0.12],
      [0.88, 0.12],
      [0.12, 0.88],
      [0.88, 0.88]
    ])
      if (this.libero(a, b, X + u, Y + v)) return true;
    return false;
  }
  // il contorno di quello che si vede da un punto, entro un raggio
  occhio(px, py, R) {
    const S = [],
      r = R || 99;
    for (const s of this.tratti())
      if (
        max(s[0], s[2]) > px - r &&
        min(s[0], s[2]) < px + r &&
        max(s[1], s[3]) > py - r &&
        min(s[1], s[3]) < py + r &&
        !(s[4] && hypot((s[0] + s[2]) / 2 - px, (s[1] + s[3]) / 2 - py) < 0.45)
      )
        S.push(s);
    const q = min(r, 99),
      x0 = max(-1, px - q),
      x1 = min(this.w + 1, px + q),
      y0 = max(-1, py - q),
      y1 = min(this.h + 1, py + q);
    S.push([x0, y0, x1, y0], [x1, y0, x1, y1], [x1, y1, x0, y1], [x0, y1, x0, y0]);
    const A = [];
    for (const s of S)
      for (const [x, y] of [
        [s[0], s[1]],
        [s[2], s[3]]
      ]) {
        const t = atan2(y - py, x - px);
        A.push(t - 1e-4, t, t + 1e-4);
      }
    A.sort((a, b) => a - b);
    const out = [],
      K = this.griglia(),
      {w, h} = this,
      B = S.some(s => s[4]) ? K.B : null,
      cp = s => hypot((s[0] + s[2]) / 2 - px, (s[1] + s[3]) / 2 - py) < 0.45;
    let pr = -9;
    for (const t of A) {
      if (t - pr < 1e-9) continue;
      pr = t;
      const dx = cos(t),
        dy = sin(t);
      // fino al bordo del riquadro, a meno di incontrare prima un muro o una cosa
      let b = min(
          dx > 1e-12 ? (x1 - px) / dx : dx < -1e-12 ? (x0 - px) / dx : 1e9,
          dy > 1e-12 ? (y1 - py) / dy : dy < -1e-12 ? (y0 - py) / dy : 1e9
        ),
        X = floor(px),
        Y = floor(py);
      const sx = dx > 0 ? 1 : -1,
        sy = dy > 0 ? 1 : -1,
        ix = abs(dx) > 1e-12 ? 1 / abs(dx) : 1e9,
        iy = abs(dy) > 1e-12 ? 1 / abs(dy) : 1e9;
      let tx = ix > 1e8 ? 1e9 : (dx > 0 ? X + 1 - px : px - X) * ix,
        ty = iy > 1e8 ? 1e9 : (dy > 0 ? Y + 1 - py : py - Y) * iy;
      if (tx < 1e-9) tx += ix;
      if (ty < 1e-9) ty += iy;
      for (let g = 0; g < 400; g++) {
        if (B) {
          const l = B.get(Y * 1000 + X);
          if (l)
            for (const s of l) {
              if (cp(s)) continue;
              const ex = s[2] - s[0],
                ey = s[3] - s[1],
                d = dx * ey - dy * ex;
              if (abs(d) < 1e-12) continue;
              const u = ((s[0] - px) * ey - (s[1] - py) * ex) / d,
                v = ((s[0] - px) * dy - (s[1] - py) * dx) / d;
              if (u > 1e-6 && v >= -1e-9 && v <= 1 + 1e-9 && u < b) b = u;
            }
        }
        const n = min(tx, ty);
        if (n >= b) break;
        const ax = tx <= ty + 1e-9,
          ay = ty <= tx + 1e-9;
        let no = false;
        if (ax) {
          const L = dx > 0 ? X + 1 : X,
            q = py + dy * tx,
            i = floor(q + 1e-9),
            k = floor(q - 1e-9);
          if (L >= 0 && L <= w && ((i >= 0 && i < h && K.O[i * (w + 1) + L]) || (k !== i && k >= 0 && k < h && K.O[k * (w + 1) + L])))
            no = true;
        }
        if (!no && ay) {
          const L = dy > 0 ? Y + 1 : Y,
            q = px + dx * ty,
            i = floor(q + 1e-9),
            k = floor(q - 1e-9);
          if (L >= 0 && L <= h && ((i >= 0 && i < w && K.N[L * w + i]) || (k !== i && k >= 0 && k < w && K.N[L * w + k]))) no = true;
        }
        if (no) {
          b = n;
          break;
        }
        if (ax) {
          X += sx;
          tx += ix;
        }
        if (ay) {
          Y += sy;
          ty += iy;
        }
      }
      if (b < 1e9) out.push(px + dx * b, py + dy * b);
    }
    return out;
  }
  luci() {
    const o = [];
    this.a.forEach((c, i) => {
      const l = COSE[c[0]] && COSE[c[0]].l;
      if (l) {
        const lu = c[0] === 'luce',
          t = lu && /^[0-9a-f]{6}$/i.test(c[4] || '') ? [0, 2, 4].map(k => parseInt(c[4].slice(k, k + 2), 16) / 255) : null;
        o.push({x: c[1], y: c[2], c: t || [l[0], l[1], l[2]], r: lu && c[3] > 0 ? min(12, c[3]) : l[3], i});
      }
    });
    return o;
  }
  // quanta luce c'è in ogni casella: 0 buio, 1 penombra, 2 piena. Le luci fanno penombra fino al doppio del raggio
  chiaro(extra) {
    const L = new Uint8Array(this.w * this.h).fill(ORE[this.ora].l);
    if (ORE[this.ora].l === 2) return L;
    for (const l of this.luci().concat(extra || [])) {
      const x = floor(l.x),
        y = floor(l.y),
        R = ceil(l.r * 2);
      for (let Y = max(0, y - R); Y <= min(this.h - 1, y + R); Y++)
        for (let X = max(0, x - R); X <= min(this.w - 1, x + R); X++) {
          const d = hypot(X + 0.5 - l.x, Y + 0.5 - l.y),
            i = Y * this.w + X,
            q = d <= l.r ? 2 : d <= l.r * 2 ? 1 : 0;
          if (q > L[i] && this.libero(l.x, l.y, X + 0.5, Y + 0.5)) L[i] = q;
        }
    }
    return L;
  }
  // le caselle che un gruppo vede adesso. occhi: [{x,y,s:scurovisione in caselle}]
  visti(occhi, extra) {
    const o = new Uint8Array(this.w * this.h),
      L = this.chiaro(extra);
    for (const e of occhi)
      for (let y = 0; y < this.h; y++)
        for (let x = 0; x < this.w; x++) {
          const i = y * this.w + x;
          if (o[i]) continue;
          if (!L[i] && hypot(x - e.x, y - e.y) > (e.s || 1.5)) continue;
          if (this.vede(e.x, e.y, x, y)) o[i] = 1;
        }
    return o;
  }
  // ---- copertura di un bersaglio: dagli angoli di chi attacca agli angoli del bersaglio, vale l'angolo migliore
  copertura(a, b) {
    const sa = a.s || 1,
      sb = b.s || 1;
    let best = 9;
    const T = [
      [b.x + 0.06, b.y + 0.06],
      [b.x + sb - 0.06, b.y + 0.06],
      [b.x + 0.06, b.y + sb - 0.06],
      [b.x + sb - 0.06, b.y + sb - 0.06]
    ];
    for (const [x, y] of [
      [a.x + 0.06, a.y + 0.06],
      [a.x + sa - 0.06, a.y + 0.06],
      [a.x + 0.06, a.y + sa - 0.06],
      [a.x + sa - 0.06, a.y + sa - 0.06]
    ]) {
      let k = 0;
      for (const t of T) if (this.riparo(x, y, t[0], t[1], a, b)) k++;
      best = min(best, k);
    }
    return best >= 4 ? (this.vede(a.x, a.y, b.x, b.y) ? 2 : 3) : best >= 3 ? 2 : best >= 1 ? 1 : 0;
  }
  riparo(ax, ay, bx, by, a, b) {
    if (!this.libero(ax, ay, bx, by)) return true;
    const n = ceil(hypot(bx - ax, by - ay) * 5),
      sa = a.s || 1,
      sb = b.s || 1;
    for (let i = 1; i < n; i++) {
      const x = ax + ((bx - ax) * i) / n,
        y = ay + ((by - ay) * i) / n,
        X = floor(x),
        Y = floor(y);
      if ((X >= a.x && X < a.x + sa && Y >= a.y && Y < a.y + sa) || (X >= b.x && X < b.x + sb && Y >= b.y && Y < b.y + sb)) continue;
      if (this.dentro(X, Y) && this.Co[Y * this.w + X]) return true;
    }
    // un muretto o una finestra lungo la linea
    for (let y = 0; y <= this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const k = BORDI[this.N[y * this.w + x]].c;
        if (
          k &&
          incrocia(ax, ay, bx, by, x, y, x + 1, y) &&
          !(abs(y - (ay > by ? b.y + sb : b.y)) > 1 && abs(y - (ay > by ? a.y : a.y + sa)) < 0.1)
        )
          return true;
      }
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x <= this.w; x++) {
        const k = BORDI[this.O[y * (this.w + 1) + x]].c;
        if (
          k &&
          incrocia(ax, ay, bx, by, x, y, x, y + 1) &&
          !(abs(x - (ax > bx ? b.x + sb : b.x)) > 1 && abs(x - (ax > bx ? a.x : a.x + sa)) < 0.1)
        )
          return true;
      }
    return false;
  }
  // la casella libera più vicina a un punto
  vicina(x, y, no, s) {
    s = s || 1;
    const ok = (X, Y) => {
      for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) if (!this.libera(X + a, Y + b) || (no && no(X + a, Y + b))) return false;
      return true;
    };
    let best = null,
      bd = 1e9;
    for (let Y = 0; Y < this.h; Y++)
      for (let X = 0; X < this.w; X++) {
        const d = (X - x) ** 2 + (Y - y) ** 2;
        if (d < bd && ok(X, Y)) {
          bd = d;
          best = [X, Y];
        }
      }
    return best;
  }
}
function incrocia(ax, ay, bx, by, cx, cy, dx, dy) {
  const r = bx - ax,
    s = by - ay,
    p = dx - cx,
    q = dy - cy,
    d = r * q - s * p;
  if (abs(d) < 1e-12) return false;
  const t = ((cx - ax) * q - (cy - ay) * p) / d,
    u = ((cx - ax) * s - (cy - ay) * r) / d;
  return t > 1e-7 && t < 1 - 1e-7 && u >= 0 && u <= 1;
}
// la distanza fra due miniature, in caselle (le diagonali valgono uno, come nelle regole base)
export function distanza(a, b) {
  const sa = a.s || 1,
    sb = b.s || 1,
    dx = max(0, b.x - (a.x + sa - 1), a.x - (b.x + sb - 1)),
    dy = max(0, b.y - (a.y + sa - 1), a.y - (b.y + sb - 1));
  return max(dx, dy);
}
// ---- le aree degli incantesimi. t: sfera (o: centro), cono e linea (o: chi lancia, verso d), cubo (o: centro). r in caselle. Una casella è dentro se lo è il suo centro
export function area(C, A) {
  const o = [],
    {t, x, y, r} = A,
    d = A.d || 0,
    ux = cos(d),
    uy = sin(d);
  for (let Y = 0; Y < C.h; Y++)
    for (let X = 0; X < C.w; X++) {
      const a = X + 0.5 - x,
        b = Y + 0.5 - y;
      let q = false;
      if (t === 'sfera') q = hypot(a, b) <= r + 0.01;
      else if (t === 'cubo') q = max(abs(a), abs(b)) <= r / 2 + 0.01;
      else {
        const l = a * ux + b * uy,
          p = abs(-a * uy + b * ux);
        q = t === 'cono' ? l > 0.3 && hypot(a, b) <= r + 0.35 && p <= l / 2 + 0.12 : l > 0.3 && l <= r + 0.35 && p <= (A.w || 1) / 2 + 0.01;
      }
      if (!q || C.piena(X, Y)) continue;
      if (t === 'sfera' || t === 'cubo' ? C.libero(x, y, X + 0.5, Y + 0.5) : C.libero(x, y, X + 0.5, Y + 0.5)) o.push([X, Y]);
    }
  return o;
}
// chi c'è dentro: basta una casella della miniatura
export const presi = (C, A, L) => {
  const S = new Set(area(C, A).map(([x, y]) => y * C.w + x));
  return L.filter(e => {
    for (let b = 0; b < (e.s || 1); b++) for (let a = 0; a < (e.s || 1); a++) if (S.has((e.y + b) * C.w + e.x + a)) return true;
    return false;
  });
};
// dal testo di un incantesimo all'area che disegna: «cono di 4,5 metri», «sfera del raggio di 6 metri», «cubo con spigolo di 4,5 metri», «linea lunga 30 metri»
export function areaDa(testo) {
  const s = String(testo || '')
      .toLowerCase()
      .replace(/\s+/g, ' '),
    N = '(\\d+(?:,\\d+)?) ?m(?:etri)?\\b',
    n = x => +x.replace(',', '.') / M;
  // «luce fioca in un raggio di 6 metri», «non più grande di un cubo di 3 metri», «nel campo visivo in un raggio di 9 metri» non sono aree da posare
  const NO =
    /luce (?:intensa|fioca)[^.]*$|visiv[^.]*$|visibil[^.]*$|vista [^.]*$|vedere[^.]*$|pensieri[^.]*$|non [^.]*più[^.]*$|(?:essere |\()contenut[^.]*$|pari a [^.]*$|impugn[^.]*$|di lato[^.]*$/;
  const c = re => {
    const R = new RegExp(re.replace(/N/g, N), 'g');
    let m;
    while ((m = R.exec(s))) if (!NO.test(s.slice(Math.max(0, m.index - 90), m.index))) return m;
    return null;
  };
  let m,
    o = null;
  if ((m = c('\\bcono\\b[^.]{0,24}?N'))) o = {t: 'cono', r: n(m[1])};
  else if ((m = c('(?:\\blinea\\b|\\bfulmini?\\b|\\braggio\\b)[^.]{0,40}?lung[ao][^.]{0,16}?N'))) {
    const l = c('(?:larg[ao]|ampi[ao])[^.]{0,16}?N');
    o = {t: 'linea', r: n(m[1]), w: l ? max(1, n(l[1])) : 1};
  } else if ((m = c('\\bcubo\\b[^.]{0,40}?N')) || (m = c('\\bquadrato\\b[^.]{0,30}?N'))) o = {t: 'cubo', r: n(m[1])};
  else if (
    (m = c('N di raggio')) ||
    (m = c('(?:\\bsfera\\b|\\bcilindro\\b|\\bcupola\\b)[^.]{0,60}?raggio[^.]{0,14}?N')) ||
    (m = c('raggio(?: di| è di| da| massimo di)? N')) ||
    (m = c('\\bsfera di N'))
  )
    o = {t: 'sfera', r: n(m[1])};
  return o && o.r >= 1 && o.r <= 20 ? o : null;
}
// la taglia di un mostro in caselle, dal suo tipo: «Non morto Grande»
export const taglia = i => (/mastodontic/i.test(i || '') ? 4 : /enorm/i.test(i || '') ? 3 : /\bgrand[ei]\b/i.test(i || '') ? 2 : 1);
// caselle viste, compresse in un testo corto
export const inBit = v => {
  let s = '';
  for (let i = 0; i < v.length; i += 6) {
    let b = 0;
    for (let k = 0; k < 6; k++) b |= (v[i + k] ? 1 : 0) << k;
    s += 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'[b];
  }
  return s;
};
export const daBit = (s, n) => {
  const o = new Uint8Array(n),
    T = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  for (let i = 0; i < (s || '').length; i++) {
    const b = T.indexOf(s[i]);
    for (let k = 0; k < 6; k++) if (i * 6 + k < n) o[i * 6 + k] = (b >> k) & 1;
  }
  return o;
};
export const caso = s => {
  let a = s >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
