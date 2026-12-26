// le trappole del generatore: si scelgono le condizioni, esce quella che ci sta meglio, coi numeri del livello del gruppo. I testi stanno in tranelli.js.
// Quando scatta: tiro salvezza ai telefoni con i danni, tiro per colpire, condizione sulla scheda di chi ha fallito.
import {TRAPPOLE, AMBIENTI, LUOGHI, PUNTI, GRAVI, CHI, MODI, DOVE, MANO, INPIU, genere, motivi, imprevisti, riempi} from './tranelli.js';
import {ABN} from './condizioni.js';
export {TRAPPOLE};
// tabelle ufficiali: CD, bonus per colpire e danni secondo la gravità (leggera, invalidante, letale) e il livello (1–4, 5–10, 11–16, 17–20)
const TS = [
    [10, 10, 11, 11],
    [12, 13, 14, 15],
    [16, 17, 18, 19]
  ],
  AT = [
    [3, 4, 5, 5],
    [6, 7, 8, 8],
    [9, 10, 11, 12]
  ],
  DN = [
    ['1d10', '2d10', '4d10', '10d10'],
    ['1d10', '2d10', '4d10', '10d10'],
    ['4d10', '10d10', '18d10', '24d10']
  ],
  ANCORA = ['2d10', '4d10', '10d10', '18d10'],
  CAD = [
    [1, 2, 4, 6],
    [2, 4, 6, 10],
    [6, 15, 20, 20]
  ];
export const fascia = L => (L < 5 ? 0 : L < 11 ? 1 : L < 17 ? 2 : 3);
export function numeri(t, g, L) {
  const f = fascia(L),
    e = t.e[g],
    i = g - 1,
    o = {
      cd: TS[i][f],
      at: AT[i][f],
      cs: [10, 13, 15][i] + f,
      cf: [10, 12, 14][i] + f,
      cv: [10, 13, 15, 17][t.oc] + f,
      alt: CAD[i][f] * 3,
      dd: '',
      tipo: ''
    };
  const d = e.d;
  if (d === 'caduta') {
    o.dd = `${CAD[i][f]}d6`;
    o.tipo = 'contundenti';
  } else if (/^\d/.test(d)) {
    const p = d.split(' ');
    o.dd = p[0];
    o.tipo = p.slice(1).join(' ');
  } else if (d[0] === '~') {
    o.dd = ANCORA[f];
    o.tipo = d.slice(1);
  } else if (d) {
    o.dd = DN[i][f];
    o.tipo = d;
  }
  const m = /^(\d+)d(\d+)$/.exec(o.dd);
  o.media = m ? Math.floor((m[1] * (+m[2] + 1)) / 2) : +o.dd || 0;
  return o;
}
const DIM = {am: 'am', lu: 'lu', pu: 'pu', chi: 'chi'},
  va = (t, k, v) => !v || (k === 'g' ? !!t.e[v] : k === 'm' ? t.m === v : t[DIM[k]].includes(v));
const PESI = {g: 6, chi: 5, pu: 5, lu: 4, am: 4, m: 2};
// quelle che vanno bene per tutte le condizioni; se non ce n'è nessuna, le più vicine
export function adatte(F, l = TRAPPOLE) {
  const K = Object.keys(PESI),
    b = l.filter(t => K.every(k => va(t, k, F[k])));
  if (b.length) return {l: b, ok: true};
  const v = t => K.reduce((s, k) => s + (va(t, k, F[k]) ? PESI[k] : 0), 0),
    m = Math.max(...l.map(v));
  return {l: l.filter(t => v(t) === m), ok: false};
}
// fra quelle adatte pesa di più chi è fatta apposta: un ambiente suo, pochi punti possibili
export const peso = (t, F) =>
  (F.am && t.spec ? 3 : 1) *
  (F.lu ? Math.sqrt(4 / t.lu.length) : 1) *
  (F.pu ? Math.sqrt(6 / t.pu.length) : 1) *
  (F.chi && t.chi.length === 1 ? 1.4 : 1);
export const CSS = /* css */ `
.gn4 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.gn4 .bt.gold {
  grid-column: span 2;
  justify-self: stretch;
}
.trs {
  font: inherit;
  font-size: 15px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 8px;
  padding: 9px 10px;
  max-width: 100%;
}
.trv {
  margin: 0;
  font-size: 17px;
  line-height: 1.45;
  color: var(--ink);
}
.gnr div > b.trn {
  display: block;
  color: var(--gold-hi);
  font-size: 15.5px;
  margin-bottom: 2px;
}
.gnr div > small.trp {
  color: var(--gold);
}
.trg {
  margin: 2px 0 11px;
}
.trg .ck {
  padding: 5px 12px;
  font-size: 14px;
}
.trg i {
  flex: 1;
}
.trz {
  margin-top: 12px;
  border-radius: 8px;
  border: 1px solid rgba(226, 120, 107, 0.4);
  background: linear-gradient(160deg, rgba(226, 120, 107, 0.1), transparent 46%), rgba(17, 14, 22, 0.6);
  padding: 12px 16px 14px;
}
.trz h4 {
  margin: 0 0 8px;
  font:
    700 17px 'Alegreya SC',
    Georgia,
    serif;
  color: #f0b3a8;
}
.trz .gna {
  margin-top: 0;
}
.trz .gna + .gna {
  margin-top: 10px;
}
.trz input[type='number'] {
  font: inherit;
  font-size: 16px;
  width: 74px;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.16);
  border-radius: 8px;
  padding: 8px 9px;
}
.trz label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 15px;
  color: var(--muted);
}
.trz .rq {
  margin-top: 10px;
}
.trh {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
}
.trh span {
  font-size: 14.5px;
  padding: 5px 11px;
  border-radius: 20px;
  border: 1px solid rgba(var(--m-lr), 0.16);
  color: var(--muted);
}
.trh span.si {
  border-color: #e2786b;
  color: var(--ink);
}
@container cassa (max-width:560px) {
  .gn4 {
    grid-template-columns: 1fr 1fr;
  }
  .gn4 .bt.gold {
    grid-column: auto;
  }
}
`;
export function apri({PG, esc, R, tira, again, X, short, draw, dico}) {
  const F = {am: '', lu: '', pu: '', g: '', chi: '', m: ''};
  let Lv = 0,
    T = null,
    prima = [],
    visti = [],
    buio = false,
    che = '',
    era = '';
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const uno = l => l[R(l.length)],
    trova = k => TRAPPOLE.find(t => t.k === k),
    liv = () => Lv || (X() && X().L()) || 3,
    nomeDi = (l, k) => (l.find(x => x[0] === k) || ['', ''])[1];
  const tiraD = d => {
    const m = /^(\d+)d(\d+)$/.exec(d);
    return m ? tira(+m[1], +m[2]) : +d || 0;
  };
  const pesca = (l, w) => {
    const t = l.reduce((s, x) => s + w(x), 0);
    let k = (R(1e6) / 1e6) * t;
    for (const x of l) {
      k -= w(x);
      if (k < 0) return x;
    }
    return l[l.length - 1];
  };
  const piu = t => {
      const l = imprevisti(t, T);
      return l.length ? uno(l) : -1;
    },
    mani = () => MANO[genere(trova(T.k), T.chi)],
    perc = () => motivi(trova(T.k), T.chi),
    storia = t => {
      T.ma = R(mani().length);
      T.pe = R(perc().length);
      T.pi = piu(t);
    };
  const pulito = () => ({to: new Set(), rq: '', hit: null, dm: '', cdl: []});
  function nuova() {
    const {l, ok} = adatte(F),
      g = l.filter(t => !visti.includes(t.k)),
      c = g.length ? g : l.filter(t => !T || t.k !== T.k),
      U = c.length ? c : l,
      q = JSON.stringify(F),
      scelta = F.am || F.lu || F.pu || F.chi,
      // la prima volta con queste condizioni esce una delle cinque più azzeccate; poi si pesca fra tutte
      t = pesca(
        ok && q !== era && scelta
          ? U.map(x => [x, peso(x, F)])
              .sort((a, b) => b[1] - a[1])
              .slice(0, 5)
              .map(x => x[0])
          : U,
        x => peso(x, F)
      );
    era = q;
    visti = [t.k].concat(visti.filter(k => k !== t.k)).slice(0, Math.max(3, Math.min(30, l.length - 2)));
    const s = (k, l2) => (F[k] && t[k].includes(F[k]) ? F[k] : uno([...l2])),
      gr = Object.keys(t.e);
    metti({
      k: t.k,
      g: F.g && t.e[F.g] ? F.g : pesca(gr, x => ({1: 2, 2: 3, 3: 2})[x]),
      L: Lv,
      am: s('am', t.am),
      lu: s('lu', t.lu),
      pu: s('pu', t.pu),
      chi: s('chi', t.chi),
      v: R(2)
    });
    storia(t);
    if (!ok) {
      const no = Object.keys(PESI).filter(k => !va(t, k, F[k])),
        N = {g: 'l’effetto', chi: 'chi l’ha messa', pu: 'il punto', lu: 'il luogo', am: 'l’ambiente', m: 'com’è fatta'};
      T.no = 'Con tutte queste condizioni non ce n’è una: questa è la più vicina. Cambia ' + no.map(k => N[k]).join(' e ') + '.';
    }
  }
  function metti(x) {
    if (T) prima = [T].concat(prima.filter(y => y !== T)).slice(0, 6);
    T = Object.assign(x, {r: pulito()});
    dadi();
  }
  const dadi = () => {
      const n = num();
      T.q = n.dd ? tiraD(n.dd) : 0;
    },
    num = () => numeri(trova(T.k), T.g, T.L || liv()),
    testo = s => {
      const n = num();
      return riempi(s, T, {alt: n.alt, cd: n.cd, cf: n.cf, cs: n.cs});
    };
  const danni = n => `${n.dd} ${n.tipo}`,
    contesto = () => `${DOVE[T.lu][T.pu]}, ` + AMBIENTI.find(x => x[0] === T.am)[2],
    autore = () =>
      trova(T.k).m === 'n' && T.chi === 'm'
        ? 'roba di mostri'
        : {m: 'messa da mostri', u: 'messa da qualcuno', n: 'non l’ha messa nessuno'}[T.chi];
  function regola() {
    const t = trova(T.k),
      e = t.e[T.g],
      n = num(),
      d = n.dd ? danni(n) + (n.media && n.dd.includes('d') ? ` (in media ${n.media})` : '') : '';
    if (e.ts === '-') return d ? `Nessun tiro. ${d}.` : 'Nessun tiro e nessun danno.';
    if (e.ts === 'att') return `+${n.at} a colpire. ${d}.`;
    return `Tiro salvezza su ${ABN[e.ts]}, CD ${n.cd}.` + (d ? ` ${d}` + (e.half ? ', metà se riesce' : '') + '.' : '');
  }
  // chi la nota senza cercarla: la Percezione passiva arriva dalle schede
  function nota(n) {
    const g = X()
      .gruppo()
      .filter(p => p.s && p.s.pp)
      .map(p => ({n: p.short, v: p.s.pp - (buio ? 5 : 0)}))
      .sort((a, b) => b.v - a.v);
    if (!g.length) return '';
    const s = g.filter(p => p.v >= n.cv);
    return s.length
      ? 'Senza cercare la ' + (s.length > 1 ? 'notano' : 'nota') + ': ' + s.map(p => `${p.n} (${p.v})`).join(', ') + '.'
      : `Senza cercare non la nota nessuno. Il più attento è ${g[0].n}, con ${g[0].v}.`;
  }
  function aTerra(n) {
    if (!n.media) return '';
    const g = X()
      .gruppo()
      .filter(p => p.s && p.s.hp > 0 && p.s.hp + (p.s.thp || 0) <= n.media);
    return g.length ? 'Con il danno medio ' + (g.length > 1 ? 'vanno' : 'va') + ' a terra: ' + g.map(p => p.short).join(', ') + '.' : '';
  }
  const sel = (k, l, tutti, a) =>
    `<select data-rf="${k}" aria-label="${a}"><option value="">${tutti}</option>` +
    l
      .map(x => `<option value="${x[0]}"` + (String(k === 'L' ? Lv || '' : F[k]) === String(x[0]) ? ' selected' : '') + `>${x[1]}</option>`)
      .join('') +
    '</select>';
  const riga = (l, h, b) => `<div class="gnr"><span>${l}</span><div>${h}</div>${b || '<i></i>'}</div>`,
    ancora = (v, l) => again(v, l).replace('data-ga', 'data-ra');
  const elenco = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0] || '');
  function h() {
    let s =
      '<div class="gnc gnq gn4">' +
      sel('am', AMBIENTI, 'Ogni ambiente', 'Ambiente') +
      sel('lu', LUOGHI, 'Ogni luogo', 'Luogo') +
      sel('pu', PUNTI, 'In ogni punto', 'In che punto') +
      sel('g', GRAVI, 'Ogni effetto', 'Che effetto') +
      sel('chi', CHI, 'Chiunque l’abbia messa', 'Chi l’ha messa') +
      sel('m', MODI, 'Fatta in ogni modo', 'Com’è fatta') +
      sel(
        'L',
        Array.from({length: 20}, (x, i) => [i + 1, `${i + 1}° livello`]),
        `Livello del gruppo: ${(X() && X().L()) || 3}°`,
        'Livello'
      ) +
      '<button type="button" class="bt gold" data-rn>' +
      (T ? 'Un’altra' : 'Trovane una') +
      '</button></div>';
    if (!T)
      return `${s}<p class="mg0">Scegli quello che sai già del posto e lascia libero il resto: esce la trappola che ci sta meglio, con CD e danni per il livello del gruppo. Quando scatta, il tiro salvezza e i danni partono da qui.</p>`;
    const t = trova(T.k),
      e = t.e[T.g],
      n = num(),
      nt = dico(),
      mg = /^Solo con /.test(t.C),
      no = mg ? '' : nota(n),
      at = aTerra(n),
      P = perc()[T.pe] || '',
      x = INPIU[T.pi];
    s +=
      (T.no ? `<p class="gnm" style="margin:0 0 10px">${T.no}</p>` : '') +
      `<div class="gnp"><h3>${esc(t.n)}</h3><p>${esc(contesto())}. ${nomeDi(MODI, t.m)}, ${autore()}.</p><div class="gna trg" role="group" aria-label="Quanto è grave">` +
      GRAVI.filter(g => t.e[g[0]])
        .map(
          g =>
            '<button type="button" class="ck' +
            (T.g === g[0] ? ' on' : '') +
            `" data-rg="${g[0]}" aria-pressed="${T.g === g[0]}">${g[1]}</button>`
        )
        .join('') +
      '<i></i><button type="button" class="ck' +
      (buio ? ' on' : '') +
      `" data-rb aria-pressed="${buio}" title="Con poca luce la Percezione passiva cala di 5">Poca luce</button></div>` +
      riga('Si vede', `<p class="trv">${esc(testo(t.V))}</p>`) +
      riga(
        'Chi cerca',
        (mg ? '' : `<b class="trn">Percezione, CD ${n.cv}</b>`) + esc(testo(t.C)) + (no ? `<small class="trp">${esc(no)}</small>` : '')
      ) +
      riga('Scatta', esc(testo(t.I))) +
      riga(
        'Effetto',
        `<b class="trn">${esc(regola())}</b>${esc(testo(e.t))}` +
          (e.c ? '<small>' + (e.ts === 'att' ? 'Chi è colpito' : 'Chi fallisce') + `: ${e.c.toLowerCase()}.</small>` : '') +
          (at ? `<small class="trp">${esc(at)}</small>` : '')
      ) +
      riga('Per fermarla', esc(testo(t.F))) +
      riga(
        T.chi === 'n' ? 'Com’è nata' : 'Chi l’ha messa',
        esc(mani()[T.ma]) + (P ? `<small>${esc(P)}</small>` : ''),
        ancora('chi', 'chi l’ha messa')
      ) +
      (x ? riga('In più', esc(x[0]), ancora('piu', 'l’imprevisto')) : '') +
      '<div class="gna">' +
      (T.ses
        ? `<span class="ok gnm" style="color:#86d394">✓ Nella preparazione di ${esc(T.ses)}</span>`
        : '<select class="trs" data-rs aria-label="Tieni questa trappola per una sessione"><option value="">Tieni per la sessione…</option>' +
          sessioni()
            .map(z => `<option value="${esc(z.id)}">${esc(z.titolo || `Sessione ${z.n}`)}</option>`)
            .join('') +
          '</select>') +
      (nt ? `<span class="gnm">${esc(nt)}</span>` : '') +
      `</div></div>${scatta(t, e, n)}<p class="blc">` +
      (t.u ? 'Dal System Reference Document 5.1 di Wizards of the Coast (CC BY 4.0), riassunta.' : 'Scritta per quest’app.') +
      ` CD e danni seguono le tabelle ufficiali delle trappole, per il ${T.L || liv()}° livello.</p>`;
    if (prima.length)
      s +=
        '<h4 class="gnh">Uscite prima</h4>' +
        prima
          .map(
            (p, i) =>
              `<button type="button" class="gno" data-rr="${i}">${esc(trova(p.k).n)}, ${nomeDi(GRAVI, p.g).toLowerCase()}. ${esc(DOVE[p.lu][p.pu])}.</button>`
          )
          .join('');
    return s;
  }
  // ---- quando scatta: chi c'è sotto, il tiro, i danni, la condizione
  function falliti() {
    const r = T.r,
      e = trova(T.k).e[T.g];
    if (e.ts === 'att' && !e.poi) return (r.hit || []).filter(x => x.h).map(x => x.id);
    if (!r.rq) return [];
    const a = X().risposte(r.rq);
    return r.a.filter(id => a[id] && (a[id].f || a[id].v < r.cd));
  }
  function scatta(t, e, n) {
    if (e.ts === '-' && !n.dd) return '';
    const r = T.r,
      b = (k, l, g) => '<button type="button" class="bt' + (g ? ' gold' : '') + `" data-${k}>${l}</button>`,
      ch = (e.c && falliti().filter(id => !r.cdl.includes(id))) || [],
      salva = (e.ts !== 'att' && e.ts !== '-') || e.poi;
    return (
      '<div class="trz"><h4>Quando scatta</h4><div class="gna"><span class="gnm" style="flex:none;min-width:0">Chi c’è sotto</span>' +
      PG.map(
        p =>
          '<button type="button" class="ck' +
          (r.to.has(p.id) ? ' on' : '') +
          `" data-rw="${esc(p.id)}" aria-pressed="${r.to.has(p.id)}">${esc(p.short)}</button>`
      ).join('') +
      '<button type="button" class="ck' +
      (r.to.size === PG.length ? ' on' : '') +
      '" data-rw="*">Tutti</button></div>' +
      '<div class="gna">' +
      (n.dd
        ? `<label>Danni <input type="number" min="0" max="999" data-f="trd" value="${T.q}" aria-label="Danni"></label>` +
          ancora('dadi', `i danni: tira di nuovo ${n.dd}`).replace('title="Cambia"', `title="Tira di nuovo ${n.dd}"`)
        : '') +
      (e.ts === 'att' ? b('rt', `Tira per colpire (+${n.at})`, !r.hit) : '') +
      (n.dd && (e.ts === '-' || (e.ts === 'att' && !(e.poi && e.half))) ? b('rd', 'Manda i danni', e.ts === '-' || r.hit) : '') +
      (salva ? b('rq', r.rq ? 'Chiedi di nuovo' : 'Chiedi il tiro salvezza', !r.rq && (e.ts !== 'att' || r.hit)) : '') +
      (r.dm || che ? `<span class="gnm">${esc(che || r.dm)}</span>` : '') +
      '</div>' +
      (r.hit
        ? '<div class="trh">' +
          r.hit
            .map(
              x =>
                '<span class="' +
                (x.h ? 'si' : '') +
                `">${esc(short(x.id))} ${x.tot}` +
                (x.ca ? ` contro CA ${x.ca}` : '') +
                ': ' +
                (x.h ? 'colpito' : 'mancato') +
                '</span>'
            )
            .join('') +
          '</div>'
        : '') +
      (r.rq ? X().esito(r.rq) : '') +
      (ch.length || r.cdl.length
        ? '<div class="gna">' +
          (ch.length ? b('rc', `Segna «${e.c}» a ${esc(elenco(ch.map(short)))}`, 1) : '') +
          (r.cdl.length
            ? `<span class="ok" style="color:#86d394;font-size:14.5px">✓ ${esc(e.c)} sulla scheda di ${esc(elenco(r.cdl.map(short)))}</span>${b('rx', 'Togli')}`
            : '') +
          '</div>'
        : '') +
      '</div>'
    );
  }
  let te = 0;
  const avviso = t => {
    che = t;
    clearTimeout(te);
    te = setTimeout(() => {
      che = '';
      draw();
    }, 4000);
    draw();
  };
  const letto = () => {
      const i = document.querySelector('#gen [data-f="trd"]'),
        v = i ? parseInt(i.value, 10) : NaN;
      if (!isNaN(v)) T.q = Math.max(0, Math.min(999, v));
      return T.q;
    },
    perche = () => (T.chi === 'n' ? 'un pericolo' : 'una trappola');
  // ---- tenerla per una sessione: finisce fra i moduli della preparazione, e da lì si riapre qui
  const sessioni = () =>
    (window.__ecoSes ? window.__ecoSes() : [])
      .slice()
      .sort((a, b) => (b.n || 0) - (a.n || 0))
      .slice(0, 6);
  const ref = () => JSON.stringify([T.k, T.g, T.L, T.am, T.lu, T.pu, T.chi, T.v, T.ma, T.pe, T.pi]);
  function da(s) {
    let a = null;
    try {
      a = JSON.parse(s);
    } catch (e) {}
    const t = Array.isArray(a) && trova(a[0]);
    if (!t || !t.e[a[1]] || !DOVE[a[4]] || !DOVE[a[4]][a[5]] || !t.chi.includes(a[6]) || !AMBIENTI.some(x => x[0] === a[3])) return false;
    metti({
      k: a[0],
      g: a[1],
      L: +a[2] || 0,
      am: a[3],
      lu: a[4],
      pu: a[5],
      chi: a[6],
      v: a[7] ? 1 : 0,
      ma: MANO[genere(t, a[6])][a[8]] ? a[8] : 0,
      pe: motivi(t, a[6])[a[9]] ? a[9] : 0,
      pi: INPIU[a[10]] ? a[10] : -1
    });
    return true;
  }
  // dalla ricerca dappertutto: una trappola per nome, in un posto dove può stare
  function mostra(k) {
    const t = trova(k);
    if (!t) return;
    const g = Object.keys(t.e);
    metti({
      k,
      g: g[Math.min(1, g.length - 1)],
      L: Lv,
      am: uno([...t.am]),
      lu: uno([...t.lu]),
      pu: uno([...t.pu]),
      chi: uno([...t.chi]),
      v: R(2)
    });
    storia(t);
  }
  function tieni(sid) {
    const t = trova(T.k),
      n = num(),
      z = sessioni().find(x => x.id === sid),
      P = perc()[T.pe] || '',
      x = INPIU[T.pi],
      ok =
        window.__mods &&
        window.__mods.aggiungi &&
        window.__mods.aggiungi(sid, {
          t: 'trappola',
          ref: ref(),
          f: {
            nome: t.n,
            vista: testo(t.V),
            cerca: (/^Solo con /.test(t.C) ? '' : `Percezione, CD ${n.cv}. `) + testo(t.C),
            scatta: `${testo(t.I)}\n${nomeDi(GRAVI, T.g)}. ${regola()}\n${testo(t.e[T.g].t)}`,
            ferma: testo(t.F),
            note: `${contesto()}.\n${mani()[T.ma]}` + (P ? ` ${P}` : '') + (x ? `\n${x[0]}` : '')
          }
        });
    if (ok) {
      T.ses = (z && (z.titolo || `Sessione ${z.n}`)) || 'questa sessione';
      draw();
    } else dico('Serve la parola del master: aprila in Sessioni.');
  }
  function click(d) {
    if (d.rn !== undefined) {
      nuova();
      draw();
      return true;
    }
    if (!T) return false;
    const t = trova(T.k),
      e = t.e[T.g],
      r = T.r;
    if (d.rg) {
      if (T.g !== d.rg) {
        T.g = d.rg;
        T.r = pulito();
        T.ses = '';
        dadi();
      }
      draw();
      return true;
    }
    if (d.rb !== undefined) {
      buio = !buio;
      draw();
      return true;
    }
    if (d.ra) {
      if (d.ra === 'dadi') dadi();
      else {
        T.ses = '';
        if (d.ra === 'piu') {
          const l = imprevisti(t, T).filter(i => i !== T.pi);
          if (l.length) T.pi = uno(l);
        } else {
          const M = mani().length,
            Q = perc().length;
          T.ma = (T.ma + 1 + R(M - 1)) % M;
          T.pe = (T.pe + 1 + R(Math.max(1, Q - 1))) % Q;
        }
      }
      draw();
      return true;
    }
    if (d.rr) {
      const x = prima.splice(+d.rr, 1)[0];
      prima = [T].concat(prima).slice(0, 6);
      T = x;
      draw();
      return true;
    }
    if (d.rw) {
      letto();
      if (d.rw === '*') {
        if (r.to.size === PG.length) r.to.clear();
        else PG.forEach(p => r.to.add(p.id));
      } else r.to.has(d.rw) ? r.to.delete(d.rw) : r.to.add(d.rw);
      draw();
      return true;
    }
    if (d.rt !== undefined || d.rd !== undefined || d.rq !== undefined) {
      if (!r.to.size) {
        avviso('Tocca prima chi c’è sotto.');
        return true;
      }
      letto();
    }
    if (d.rt !== undefined) {
      const G = X().gruppo(),
        n = num();
      r.hit = [...r.to].map(id => {
        const s = (G.find(p => p.id === id) || {}).s,
          v = 1 + R(20),
          tot = v + n.at,
          ca = (s && s.ac) || 0;
        return {id, tot, ca, h: v === 20 || (v !== 1 && (!ca || tot >= ca))};
      });
      r.dm = '';
      r.rq = '';
      r.to = new Set(r.hit.filter(x => x.h).map(x => x.id));
      if (!r.to.size) r.dm = 'Nessun colpo a segno.';
      draw();
      return true;
    }
    if (d.rd !== undefined) {
      if (!(T.q > 0)) {
        avviso('Scrivi quanti danni.');
        return true;
      }
      const a = [...r.to];
      a.forEach(id => X().danno(id, T.q, perche()));
      r.dm = `✓ ${T.q} danni a ${elenco(a.map(short))}.`;
      draw();
      return true;
    }
    if (d.rq !== undefined) {
      const n = num(),
        ab = e.poi || e.ts,
        dm = n.dd && (e.ts !== 'att' || e.half) ? T.q : 0;
      if (dm && r.rq && r.q === T.q) dadi();
      const q = dm ? T.q : 0;
      r.a = [...r.to];
      r.cd = n.cd;
      r.q = q;
      r.rq = X().chiedi(
        Object.assign({t: 'save', ab, dc: n.cd, a: r.a.slice(), why: perche()}, q ? Object.assign({dmg: q}, e.half ? {half: 1} : {}) : {})
      );
      draw();
      return true;
    }
    if (d.rc !== undefined) {
      const l = falliti().filter(id => !r.cdl.includes(id));
      if (l.length) {
        X().segna(l, e.c, true, perche());
        r.cdl = r.cdl.concat(l);
      }
      draw();
      return true;
    }
    if (d.rx !== undefined) {
      X().segna(r.cdl, e.c, false);
      r.cdl = [];
      r.tolta = 1;
      draw();
      return true;
    }
    return false;
  }
  function change(t) {
    const d = t.dataset;
    if (d.rf) {
      if (d.rf === 'L') Lv = +t.value || 0;
      else F[d.rf] = t.value;
      return true;
    }
    if (d.rs !== undefined && t.matches('[data-rs]')) {
      if (t.value) tieni(t.value);
      return true;
    }
    if (d.f === 'trd') {
      letto();
      return true;
    }
    return false;
  }
  return {
    h,
    click,
    change,
    da: s => {
      const ok = da(s);
      draw();
      return ok;
    },
    mostra: k => {
      mostra(k);
      draw();
    },
    _: () => T,
    F
  };
}
