// il bestiario del master: leggere la scheda di un mostro, ritoccarla, inventarne una (a mano, con lo Scriba, da un testo o da una foto) e tenerla.
// Quelli del master stanno nel suo quaderno (quaderni/{k}/meta/bestie, li conserva nemici.js) e si trovano anche nello scontro, nella ricerca e nel Codex.
import {alfa, esc} from './attrezzi.js';
import * as B from './bestie.js';
import * as MG from './incanti.js';
import * as MS from './mostro.js';
import {gsDaPf} from './prova.js';
import {CSS as FORMA, campo as F, scelta as Sl, spunta, leggiFile, ricevi} from './forma.js';
import {vesti, illustra, okI, nuovoId, blobDi} from './volti.js';
import {ABN} from './condizioni.js';
const AB = ['for', 'des', 'cos', 'int', 'sag', 'car'];
const FASCE = [
  ['', 'Tutti'],
  ['mio', 'Tuoi'],
  ['0', 'GS fino a 1', 0, 1],
  ['2', '2–4', 2, 4],
  ['5', '5–10', 5, 10],
  ['11', '11 e oltre', 11, 99]
];
const CSS =
  MS.CSS +
  FORMA +
  /* css */ `
#bes {
  padding: 14px 0 10px;
}
#bes[hidden] {
  display: none;
}
#bes .mgf {
  grid-template-columns: minmax(0, 1fr) auto auto;
}
@container cassa (max-width:520px) {
  #bes .mgf {
    grid-template-columns: minmax(0, 1fr) auto;
  }
  #bes .mgf .mgq {
    grid-column: 1/-1;
  }
}
#bes .mgr em b {
  font: inherit;
  color: var(--gold-hi);
}
`;
export function master({getKey}) {
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const S = document.createElement('section');
  S.id = 'bes';
  S.hidden = true;
  let q = '',
    ti = '',
    fa = '',
    open = '',
    inc = '',
    H = '',
    err = false,
    E = null,
    OR = '',
    CX = '',
    NU = null,
    LT = null,
    RES = null,
    imN = false,
    PRIMA = null,
    CAMB = '',
    suT = '',
    msg = '',
    INV = null,
    qm = '',
    come = 'L',
    messi = {},
    del = '',
    DA = null,
    BZ = null; // DA: la strada da cui viene la bozza aperta. BZ: la bozza che aspetta mentre si prova un'altra strada

  const best = () => window.__regia && window.__regia.bestie,
    mie = () => {
      const b = best();
      return b ? b.tutti() : {};
    },
    corpo = x => {
      let b = null;
      try {
        b = x.b && JSON.parse(x.b);
      } catch (e) {}
      return b ? Object.assign(b, {n: x.n, ca: x.ca || b.ca, pf: x.hp || b.pf}) : {n: x.n, ca: x.ca, pf: x.hp, nudo: 1};
    };
  const trova = id => {
    const [s, k] = [id.slice(0, 3), id.slice(4)];
    if (s === 'mio') {
      const x = mie()[k];
      return x ? corpo(x) : null;
    }
    return (B.ready() && B.ready().m.find(b => b._ === k)) || null;
  };
  const HD =
    '<div class="cph"><h2>Bestiario</h2><div class="mgf"><input class="mgq" type="search" autocomplete="off" placeholder="Nome o tipo di mostro" aria-label="Cerca un mostro"><select aria-label="Tipo"><option value="">Ogni tipo</option>' +
    B.TIPI.map(t => `<option value="${t[0]}">${t[1]}</option>`).join('') +
    '</select><button type="button" class="bt gold" data-bn="ia">Nuovo mostro</button></div></div><div class="mgl" role="group" aria-label="Grado di sfida">' +
    FASCE.map(f => '<button type="button" class="ck' + (f[0] ? '' : ' on') + `" data-bf="${f[0]}">${f[1]}</button>`).join('') +
    '</div>';
  S.innerHTML = `<div class="bel">${HD}<div class="mgs"></div></div><div class="bee" hidden></div>`;
  const LE = S.querySelector('.bel'),
    L = S.querySelector('.mgs'),
    ED = S.querySelector('.bee'),
    cassa = () => S.closest('#cass') || document.scrollingElement;
  // ---------------------------------------------------------------- la lista
  const cerca = () => {
    const F = FASCE.find(f => f[0] === fa) || FASCE[0],
      k = B.norm(q),
      in_ = b => F[2] == null || (b.gs != null && b.gs >= F[2] && b.gs <= F[3]),
      M = Object.entries(mie())
        .map(([id, x]) => ({id: `mio|${id}`, b: corpo(x), at: x.at || 0, fx: x.fx}))
        .filter(
          x =>
            (!k || ` ${B.norm(`${x.b.n} ${x.b.i || ''}`)}`.includes(` ${k}`)) &&
            in_(x.b) &&
            (!ti || (x.b.i && B.norm(x.b.i).startsWith(ti)))
        )
        .sort((a, b) => (b.fx || 0) - (a.fx || 0) || b.at - a.at);
    let R = [];
    if (fa !== 'mio' && B.ready()) {
      R = k
        ? B.cerca(q, 80)
        : ti
          ? B.diTipo(ti)
          : B.ready()
              .m.slice()
              .sort((a, b) => a.gs - b.gs || alfa(a._, b._));
      R = R.filter(b => in_(b) && (!ti || B.diTipo(ti).includes(b))).map(b => ({id: `srd|${b._}`, b}));
    }
    return [M, R];
  };
  // l'illustrazione di un mostro tuo, o quella della voce del Codex a cui è legato
  const volto = id => {
    if (id[0] !== 'm') return null;
    const x = mie()[id.slice(4)],
      A = best();
    if (!x || !A || !A.voce) return null;
    if (x.im) return {im: x.im};
    const e = A.voce(x.n, x.cx);
    return e && okI(e.img) ? {img: e.img} : null;
  };
  function sotto(id, b) {
    const mio = id.startsWith('mio'),
      k = id.slice(4),
      x = mio ? mie()[k] : null,
      cx = x && x.cx && window.__cxAll && window.__cxAll().find(e => e.id === x.cx);
    return (
      `<div class="oga"><button type="button" class="bt gold" data-bc="${esc(id)}">` +
      (messi[id] ? 'Mettine un altro' : 'Metti in campo') +
      '</button>' +
      (messi[id] ? `<span class="ok">✓ ${messi[id]} in campo</span>` : '') +
      `<button type="button" class="bt" data-bq="${esc(id)}">Quanti e quanto forte</button><button type="button" class="bt" data-be="${esc(id)}">` +
      (mio ? 'Modifica' : 'Fanne uno tuo') +
      '</button>' +
      (volto(id) && window.__scena
        ? `<button type="button" class="bt ghost" data-bvt="${esc(id)}">` +
          (suT === id ? 'Togli dal tavolo' : 'Mostra al tavolo') +
          '</button>'
        : '') +
      (mio && getKey()
        ? `<button type="button" class="bt ghost" data-bx="${esc(id)}">` + (cx ? 'Apri nel Codex' : 'Salva nel Codex') + '</button>'
        : '') +
      (mio
        ? `<button type="button" class="bt ghost" data-bd="${esc(id)}">` + (del === id ? 'Conferma: elimina' : 'Elimina') + '</button>'
        : '') +
      '</div>'
    );
  }
  function lista() {
    if (!B.ready()) {
      L.innerHTML = err
        ? '<p class="mg0">Il bestiario non si è caricato: controlla la rete e riapri.</p>'
        : '<p class="mg0">Un momento…</p>';
      H = '';
      return;
    }
    const [M, R] = cerca();
    let h = '',
      g = null;
    const riga = x => {
      const on = open === x.id,
        b = x.b;
      return (
        `<button type="button" class="mgr" data-bo="${esc(x.id)}" aria-expanded="${on}"><b>${esc(b.n)}</b><em>` +
        (x.id[0] === 'm' ? 'tuo' : esc((b.i || '').split(/[,(]/)[0].replace(/ (Minuscol|Piccol|Medi|Grand|Enorm|Mastodontic).*/, ''))) +
        '</em><small>' +
        esc(
          b.nudo
            ? [b.ca && `CA ${b.ca}`, b.pf && `${b.pf} PF`].filter(Boolean).join(' · ') + ' · senza attacchi'
            : B.riga(b) + (b.le ? ' · leggendario' : '')
        ) +
        '</small></button>' +
        (on
          ? b.nudo
            ? `<div class="mgc msc"><p class="bzw">Di questo si sanno solo punti ferita e CA.</p>${sotto(x.id, b)}</div>`
            : MS.carta(b, Object.assign({mg: inc, sotto: sotto(x.id, b)}, volto(x.id)))
          : '')
      );
    };
    if (M.length) h += `<h3 class="mgh">I tuoi</h3>${M.map(riga).join('')}`;
    if (fa === 'mio' && !M.length)
      h =
        '<p class="mg0">' +
        (q || ti ? 'Nessuno dei tuoi mostri corrisponde.' : 'Qui finiscono i mostri che crei e quelli che ritocchi.') +
        '</p>';
    R.forEach(x => {
      const k = q ? '' : `GS ${B.gsTxt(x.b.gs)}`;
      if (k !== g) {
        g = k;
        if (k) h += `<h3 class="mgh">${k}</h3>`;
        else if (M.length) h += '<h3 class="mgh">Dal bestiario</h3>';
      }
      h += riga(x);
    });
    if (!M.length && !R.length && fa !== 'mio')
      h =
        '<p class="mg0">Nessun mostro ' +
        (q ? 'con questo nome' : 'qui') +
        (ti || fa ? '. Prova a togliere i filtri.' : '. Puoi crearlo con «Nuovo mostro».') +
        '</p>';
    if (R.length)
      h +=
        '<p class="blc">Mostri dal System Reference Document 5.1 di Wizards of the Coast, CC BY 4.0. <a href="arte/CREDITI.md" target="_blank" rel="noopener">Crediti</a></p>';
    if (h !== H) L.innerHTML = H = h;
    vesti();
  }
  // ---------------------------------------------------------------- crearne uno
  const LIV = () => (window.__regia ? window.__regia.L() : 3),
    scr = () => window.__scriba && window.__scriba.ready(),
    nomiMg = max => (MG.ready() || []).filter(s => s.l <= (max == null ? 9 : max) && !s.br).map(s => s.n.toLowerCase()),
    maxMg = gs => (gs >= 17 ? 9 : gs >= 11 ? 6 : gs >= 5 ? 4 : gs >= 3 ? 3 : gs >= 1 ? 2 : 1);
  const optGs = v => MS.gradi.map(g => `<option value="${g}"` + (g === v ? ' selected' : '') + `>${B.gsTxt(g)}</option>`).join('');
  const comeH = () =>
    '<div class="mgl" style="margin:0 0 11px" role="group" aria-label="Che cosa c’è nell’immagine">' +
    [
      ['testo', 'È una scheda: trascrivila'],
      ['disegno', 'È il mostro: inventa la scheda']
    ]
      .map(([k, n]) => '<button type="button" class="ck' + (NU.come === k ? ' on' : '') + `" data-bco="${k}">${n}</button>`)
      .join('') +
    '</div>';
  // le tre strade restano sempre in vista, anche a scheda aperta: si passa dall'una all'altra senza perdere niente
  const NOMI = {ia: 'Con lo Scriba', testo: 'Da un’immagine o un testo'},
    vie = (m, v) =>
      '<div class="mgl" style="margin:0" role="group" aria-label="Come crearlo">' +
      [
        ['ia', NOMI.ia],
        ['testo', NOMI.testo],
        ['zero', v && v !== 'zero' ? 'La bozza' : 'A mano']
      ]
        .map(
          ([k, n]) =>
            '<button type="button" class="ck' + (m === k ? ' on' : '') + `" aria-pressed="${m === k}" data-bm2="${k}">${n}</button>`
        )
        .join('') +
      '</div>';
  function nuovoH() {
    const m = NU.modo,
      W = '<span class="bzw' + (lavora ? ' wait' : '') + '" data-w>' + (lavora ? 'Lo Scriba ci sta ancora lavorando…' : '') + '</span>';
    let h = `<div class="bz"><h3>Nuovo mostro</h3>${vie(m, BZ && BZ.via)}`;
    const no = scr()
      ? ''
      : '<p class="bzw">Per lo Scriba serve la parola del master e la chiave Gemini (Sessioni → Registrazione). A mano si può sempre.</p>';
    if (m === 'ia')
      h +=
        `<fieldset><legend>Chi è</legend><div class="bzr"><label style="--c:8">Nome, se ce l’ha già<input data-u="nome" value="${esc(NU.nome)}" maxlength="60"></label><label style="--c:4">Grado di sfida<select data-u="gs">${optGs(NU.gs)}</select></label><label>Com’è e che cosa sa fare<textarea data-u="t" rows="4" placeholder="Il guardiano annegato di una torre sul lago: lento, coperto di catene, trascina sott’acqua chi afferra">${esc(NU.t)}</textarea></label><label class="bzk" style="--c:6"><input type="checkbox" data-u="boss"` +
        (NU.boss ? ' checked' : '') +
        '>È un capo: azioni leggendarie e di tana</label><label class="bzk" style="--c:6"><input type="checkbox" data-u="mg"' +
        (NU.mg ? ' checked' : '') +
        `>Lancia incantesimi</label></div></fieldset>${no}<div class="bzf"><button type="button" class="bt gold" data-bg="ia"` +
        (scr() ? '' : ' disabled') +
        `>Scrivi la scheda</button><button type="button" class="bt ghost" data-bz="x">Annulla</button>${W}</div>`;
    else if (m === 'testo' && NU.come === 'disegno')
      h +=
        `<fieldset><legend>L’immagine</legend>${comeH()}<div class="bzd">` +
        (NU.file || [])
          .slice(0, 1)
          .map(
            f =>
              '<div class="bzv">' +
              (/jpeg|png|webp/.test(f.m) ? `<img alt="" src="data:${f.m};base64,${f.d}">` : `<span>${esc(f.n)}</span>`) +
              '<button type="button" data-bfx aria-label="Togli l’immagine">✕</button></div>'
          )
          .join('') +
        '<label class="bt">' +
        (NU.file && NU.file.length ? 'Cambiala' : 'Scegli l’immagine') +
        '<input type="file" accept="image/*" hidden data-file></label>' +
        (NU.file && NU.file.length
          ? ''
          : '<p>Un disegno, una foto, una miniatura. Puoi anche trascinarla qui o incollarla con Ctrl+V.</p>') +
        `</div><div class="bzr" style="margin-top:9px"><label style="--c:8">Nome, se ce l’ha già<input data-u="nome" value="${esc(NU.nome)}" maxlength="60"></label><label style="--c:4">Grado di sfida<select data-u="gs">${optGs(NU.gs)}</select></label><label>Vuoi che sappia fare qualcosa di preciso? (facoltativo)<textarea data-u="t" rows="2" placeholder="Trascina sott’acqua chi afferra">${esc(NU.t)}</textarea></label>` +
        [
          ['boss', 'È un capo: azioni leggendarie e di tana'],
          ['mg', 'Lancia incantesimi'],
          ['tieni', 'Tieni l’immagine come suo volto']
        ]
          .map(
            ([k, l], i) =>
              '<label class="bzk" style="--c:' +
              (i < 2 ? 6 : 12) +
              `"><input type="checkbox" data-u="${k}"` +
              (NU[k] ? ' checked' : '') +
              `>${l}</label>`
          )
          .join('') +
        `</div></fieldset>${no}<div class="bzf"><button type="button" class="bt gold" data-bg="ia"` +
        (scr() ? '' : ' disabled') +
        `>Scrivi la scheda</button><button type="button" class="bt ghost" data-bz="x">Annulla</button>${W}</div>`;
    else if (m === 'testo')
      h +=
        `<fieldset><legend>Da dove</legend>${comeH()}<div class="bzr"><label>Incolla la scheda, anche in inglese<textarea data-u="testo" rows="7" placeholder="Il testo di una o più schede">${esc(NU.testo)}</textarea></label></div><p class="bzw" style="margin:10px 0 7px">Oppure una foto della pagina, uno screenshot (anche incollato con Ctrl+V) o un PDF di poche pagine.</p><label class="bt" style="display:inline-block;cursor:pointer;color:var(--ink);font-size:15px">Scegli i file<input type="file" accept="image/*,application/pdf" multiple hidden data-file></label> <span class="bzw" data-fn>` +
        esc((NU.file || []).map(f => f.n).join(', ')) +
        `</span></fieldset>${no}` +
        (LT
          ? '<fieldset><legend>Trovati</legend>' +
            LT.map(
              (b, i) =>
                `<div class="bzl"><div><b>${esc(b.n)}</b><small>${esc(B.riga(b))}</small></div>` +
                (b.ok
                  ? '<span class="ok" style="color:#a5d28f">✓ salvato</span>'
                  : `<button type="button" class="bt" data-bl="${i}">Rivedi</button><button type="button" class="bt gold" data-bls="${i}">Salva</button>`) +
                '</div>'
            ).join('') +
            '</fieldset>'
          : '') +
        '<div class="bzf"><button type="button" class="bt gold" data-bg="testo"' +
        (scr() ? '' : ' disabled') +
        '>Leggi</button><button type="button" class="bt ghost" data-bz="x">' +
        (LT ? 'Fatto' : 'Annulla') +
        `</button>${W}</div>`;
    else
      h +=
        `<fieldset><legend>Da quanto conta</legend><div class="bzr"><label style="--c:8">Nome<input data-u="nome" value="${esc(NU.nome)}" maxlength="60"></label><label style="--c:4">Grado di sfida<select data-u="gs">${optGs(NU.gs)}</select></label><label class="bzk"><input type="checkbox" data-u="boss"` +
        (NU.boss ? ' checked' : '') +
        '>È un capo: azioni leggendarie e di tana</label></div></fieldset><p class="bzw">Parti dai numeri tipici di quel grado e cambi quello che vuoi. Per partire da un mostro che c’è già, aprilo nel bestiario e scegli «Fanne uno tuo».</p><div class="bzf"><button type="button" class="bt gold" data-bg="zero">Avanti</button><button type="button" class="bt ghost" data-bz="x">Annulla</button></div>';
    return `${h}</div>`;
  }
  // ---------------------------------------------------------------- la scheda da compilare
  const CAR = [['', 'Nessuno']].concat(AB.map(a => [a, ABN[a]])),
    USI = [
      ['', 'Sempre'],
      ['ricarica 5-6', 'Ricarica 5–6'],
      ['ricarica 6', 'Ricarica 6'],
      ['ricarica 4-6', 'Ricarica 4–6'],
      ['1/giorno', '1 al giorno'],
      ['2/giorno', '2 al giorno'],
      ['3/giorno', '3 al giorno']
    ],
    via = (q, i, t) => `<div class="bzx"><button type="button" class="lnkb" data-bv2="${q}|${i}">Togli ${t}</button></div>`,
    piu = (q, t) => `<button type="button" class="lnkb" data-bp="${q}">${t}</button>`;
  function azH(a, i) {
    const k = `azioni.${i}.`,
      att = a.tipo !== 'ts' && a.tipo !== 'testo',
      usi = USI.some(u => u[0] === a.usi) ? USI : USI.concat([[a.usi, a.usi]]);
    let h =
      `<div class="bzc"><div class="bzr">${F(`${k}nome`, 'Nome', a.nome, 6)}` +
      Sl(`${k}tipo`, 'Come funziona', a.tipo, 4, [
        ['mischia', 'Attacco in mischia'],
        ['distanza', 'Attacco a distanza'],
        ['entrambe', 'Tutti e due'],
        ['ts', 'Tiro salvezza'],
        ['testo', 'Solo testo']
      ]) +
      (att ? F(`${k}volte`, 'Per turno', a.volte || 0, 2, {num: 1}) : Sl(`${k}usi`, 'Quando', a.usi, 2, usi).replace('--c:2', '--c:2')) +
      '</div>';
    if (att)
      h +=
        '<div class="bzr">' +
        F(`${k}colpire`, 'Colpire', a.colpire, 2, {num: 1}) +
        F(`${k}danni`, 'Danni', a.danni, 5, {ph: '2d6+3 taglienti + 1d6 fuoco'}) +
        F(`${k}portata`, 'Portata', a.portata, 5, {ph: 'portata 1,5 m'}) +
        '</div>';
    if (a.tipo === 'ts')
      h +=
        '<div class="bzr">' +
        Sl(`${k}ts`, 'Tiro salvezza', a.ts, 4, CAR.slice(1)) +
        F(`${k}cd`, 'CD', a.cd, 2, {num: 1}) +
        F(`${k}danni`, 'Danni', a.danni, 6, {ph: '6d6 fuoco'}) +
        spunta(`${k}meta`, a.meta, 'Metà danni se riesce', 12) +
        '</div>';
    h += '<div class="bzr">' + F(`${k}testo`, 'Effetto, in breve', a.testo, 12, {area: 1}) + '</div>';
    if (att)
      h +=
        '<div class="bzr">' +
        Sl(`${k}ts`, 'Chi è colpito fa un TS', a.ts, 4, CAR) +
        (a.ts
          ? F(`${k}cd`, 'CD', a.cd, 2, {num: 1}) +
            F(`${k}extra`, 'Danni se fallisce', a.extra, 6, {ph: '3d6 veleno'}) +
            spunta(`${k}meta`, a.meta, 'Metà di questi se riesce', 6)
          : '') +
        (a.usi || a.ts ? '' : '') +
        `${Sl(`${k}usi`, 'Quando', a.usi, 4, usi)}</div>`;
    return h + via('azioni', i, 'questa azione') + '</div>';
  }
  const duo = (q, l, t) =>
    l
      .map(
        (x, i) =>
          `<div class="bzc"><div class="bzr">${F(`${q}.${i}.nome`, 'Nome', x.nome, 12)}` +
          F(`${q}.${i}.testo`, 'Che cosa fa', x.testo, 12, {area: 1}) +
          `</div>${via(q, i, t)}</div>`
      )
      .join('');
  function mossaH(q, x, i) {
    const k = `${q}.${i}.`,
      leg = q === 'leggendarie',
      nz = [['', 'Un’altra cosa']].concat(E.azioni.filter(a => a.nome).map(a => [a.nome, `Usa: ${a.nome}`]));
    return (
      '<div class="bzc"><div class="bzr">' +
      F(`${k}nome`, 'Nome', x.nome, leg ? 6 : 12) +
      (leg
        ? Sl(`${k}azione`, 'Che cosa fa', x.azione, 4, nz).replace('data-k', 'data-re data-k') +
          F(`${k}costo`, 'Costa', x.costo || 1, 2, {num: 1})
        : '') +
      '</div>' +
      (leg && x.azione
        ? ''
        : `<div class="bzr">${Sl(`${k}ts`, 'Tiro salvezza', x.ts, 4, CAR)}` +
          (x.ts ? F(`${k}cd`, 'CD', x.cd, 2, {num: 1}) : '') +
          F(`${k}danni`, 'Danni', x.danni, x.ts ? 6 : 8, {ph: '2d6 freddo'}) +
          (x.ts ? spunta(`${k}meta`, x.meta, 'Metà danni se riesce', 12) : '') +
          F(`${k}testo`, 'Effetto, in breve', x.testo, 12, {area: 1}) +
          '</div>') +
      via(q, i, leg ? 'questa azione leggendaria' : 'questa azione di tana') +
      '</div>'
    );
  }
  function magieH() {
    const I = E.incantesimi;
    let h = '<fieldset><legend>Incantesimi</legend>';
    if (I && I.g.length)
      h +=
        '<div class="bzr" style="margin-bottom:8px">' +
        F('incantesimi.cd', 'CD', I.cd, 3, {num: 1}) +
        F('incantesimi.at', 'Per colpire', I.at, 3, {num: 1}) +
        '</div>' +
        I.g
          .map(
            (g, j) =>
              '<div class="bzg"><span>' +
              (g.k[0] === 'L' ? `${g.k.slice(1)}° livello` : (MS.COME.find(c => c[0] === g.k) || ['', g.k])[1]) +
              '</span>' +
              (g.k[0] === 'L'
                ? `<input type="number" min="1" max="9" data-k="incantesimi.g.${j}.s" value="${g.s}" aria-label="Slot di ${g.k.slice(1)}° livello"><i style="font-style:normal;font-size:14px;color:var(--muted)">slot</i>`
                : '') +
              g.l
                .map(
                  n =>
                    `<span class="ck">${esc(n)}<button type="button" data-bmx="${j}|${esc(n)}" aria-label="Togli ${esc(n)}">✕</button></span>`
                )
                .join('') +
              '</div>'
          )
          .join('');
    h +=
      `<div class="bzr" style="margin-top:9px"><label style="--c:8">Aggiungi un incantesimo<input data-qm autocomplete="off" placeholder="Scrivi il nome" value="${esc(qm)}"></label><label style="--c:4">Come<select data-cm>` +
      [
        ['L', 'Con gli slot'],
        ['v', 'A volontà'],
        ['3', '3 al giorno'],
        ['2', '2 al giorno'],
        ['1', '1 al giorno']
      ]
        .map(c => `<option value="${c[0]}"` + (c[0] === come ? ' selected' : '') + `>${c[1]}</option>`)
        .join('') +
      `</select></label></div><div class="bzs" data-qr>${sugg()}</div><p style="margin:10px 0 0"><button type="button" class="lnkb" data-bms` +
      (scr() ? '' : ' disabled') +
      '>Falli scegliere allo Scriba</button> <span class="bzw" data-wm></span></p>';
    return `${h}</fieldset>`;
  }
  const sugg = () =>
    !qm
      ? ''
      : MG.cerca(qm)
          .slice(0, 8)
          .map(
            s =>
              `<button type="button" class="ck" data-bma="${esc(s.n)}">${esc(s.n)}<small>` +
              (s.l ? `${s.l}°` : 'trucchetto') +
              '</small></button>'
          )
          .join('') || '<span class="bzw">Nessun incantesimo con questo nome.</span>';
  function pesoH() {
    const b = MS.daBozza(E),
      p = MS.peso(b),
      pb = b.gs > 13 ? '' : ` · CD ${p.cd}`;
    return (
      '<div class="bzp' +
      (/^In linea/.test(p.t) ? '' : ' no') +
      `" data-pz><b>${p.t}</b><br>Danni a turno ${p.d} (di solito ${p.dt}) · PF ${b.pf} (${p.pf}) · CA ${b.ca} (${p.ca}) · colpire di solito +${p.b}${pb}</div>`
    );
  }
  function formH() {
    const e = E;
    let h =
      '<div class="bz"><h3>' + esc(OR ? e.nome || 'Senza nome' : e.nome || 'Nuovo mostro') + '</h3>' + (DA ? vie('zero', DA.via) : '');
    if (INV && INV.length)
      h += '<div class="bzi"><b>Inventato dallo Scriba</b><ul>' + INV.map(x => `<li>${esc(x)}</li>`).join('') + '</ul></div>';
    // chiedere un cambiamento a parole: si manda la scheda com'è adesso, e si può sempre tornare indietro
    if (scr())
      h +=
        `<fieldset><legend>Fallo cambiare allo Scriba</legend><div class="scseg" style="margin:0"><input data-rit autocomplete="off" aria-label="Che cosa cambia" placeholder="Più lento ma più resistente, con un’aura di freddo"><button type="button" class="bt" data-brt>Cambia</button></div><p class="bzw" data-wr style="margin:7px 0 0">${esc(CAMB)}</p>` +
        (PRIMA ? '<button type="button" class="lnkb" data-brx>Rimetti com’era</button>' : '') +
        '</fieldset>';
    h +=
      `<fieldset><legend>Chi è</legend><div class="bzr">${F('nome', 'Nome', e.nome, 8)}<label style="--c:4">Grado di sfida<select data-k="gs">${optGs(e.gs)}</select></label>` +
      F('tipo', 'Tipo, taglia e allineamento', e.tipo, 12, {ph: 'Non morto Grande, neutrale malvagio'}) +
      F('pf', 'Punti ferita', e.pf, 3, {num: 1}) +
      F('ca', 'CA', e.ca, 3, {num: 1}) +
      F('velocita', 'Velocità', e.velocita, 6) +
      F('tattica', 'Come combatte, per te', e.tattica, 12, {area: 1, ph: 'Tiene lontano chi cura, scappa sott’acqua sotto metà vita'}) +
      '</div></fieldset>' +
      '<fieldset><legend>Volto</legend><div class="bzd">' +
      (e.img
        ? `<div class="bzv"><img alt="" data-zoom="1" src="${e.img}"><button type="button" data-bix aria-label="Togli il volto">✕</button></div>`
        : '') +
      '<label class="bt">' +
      (e.img ? 'Cambialo' : 'Aggiungi un’immagine') +
      '<input type="file" accept="image/*" hidden data-file></label>' +
      (e.img ? '' : '<p>Facoltativo. Puoi anche trascinarla qui o incollarla con Ctrl+V.</p>') +
      '</div>' +
      (e.img
        ? '<div class="bzr" style="margin-top:8px">' +
          spunta('vedi', e.vedi, 'Quando è in campo, il suo volto si vede sul tablet', 12) +
          '</div>'
        : '') +
      '</fieldset>' +
      '<fieldset><legend>Caratteristiche</legend><div class="bzr">' +
      AB.map((a, i) => F(`car.${i}`, `${ABN[a].slice(0, 3)}.`, e.car[i], 2, {num: 1})).join('') +
      AB.map(a => F(`ts.${a}`, `TS ${ABN[a].slice(0, 3)}.`, e.ts[a] == null ? '' : e.ts[a], 2, {num: 1, ph: '—'})).join('') +
      `</div></fieldset><fieldset><legend>Azioni</legend>${e.azioni.map(azH).join('')}${piu('azioni', 'Aggiungi un’azione')}` +
      (e.azioni.length
        ? '<div class="bzr" style="margin-top:9px">' + F('multi', 'Multiattacco, a parole (facoltativo)', e.multi, 12) + '</div>'
        : '') +
      `</fieldset>${magieH()}<fieldset><legend>Tratti</legend>${duo('tratti', e.tratti, 'questo tratto')}${piu('tratti', 'Aggiungi un tratto')}</fieldset><fieldset><legend>Reazioni</legend>${duo('reazioni', e.reazioni, 'questa reazione')}${piu('reazioni', 'Aggiungi una reazione')}</fieldset><fieldset><legend>Da capo</legend><div class="bzr" style="margin-bottom:9px">` +
      F('nleg', 'Azioni leggendarie a round', e.nleg, 6, {num: 1}) +
      F('resleg', 'Resistenze leggendarie al giorno', e.resleg, 6, {num: 1}) +
      '</div>' +
      e.leggendarie.map((x, i) => mossaH('leggendarie', x, i)).join('') +
      piu('leggendarie', 'Aggiungi un’azione leggendaria') +
      '<div style="height:10px"></div>' +
      e.tana.map((x, i) => mossaH('tana', x, i)).join('') +
      `${piu('tana', 'Aggiungi un’azione di tana')}</fieldset><fieldset><legend>Difese e sensi</legend><div class="bzr">` +
      F('resistenze', 'Resiste a', e.resistenze, 6, {area: 1}) +
      F('immunita', 'Immune a', e.immunita, 6, {area: 1}) +
      F('vulnerabilita', 'Vulnerabile a', e.vulnerabilita, 6, {area: 1}) +
      F('condizioni', 'Condizioni che non lo toccano', e.condizioni, 6, {area: 1}) +
      F('sensi', 'Sensi', e.sensi, 6, {area: 1}) +
      F('abilita', 'Abilità', e.abilita, 6, {area: 1, ph: 'Percezione +5, Furtività +4'}) +
      `</div></fieldset>${pesoH()}<div class="bzf"><button type="button" class="bt gold" data-bs2="1">Salva nel bestiario</button><button type="button" class="bt" data-bs2="2">Salva e metti in campo</button><button type="button" class="bt ghost" data-bz="x">` +
      (del === 'bozza' ? 'Conferma: butta via' : 'Annulla') +
      '</button><span class="bzw' +
      (msg ? ' bad' : '') +
      `" data-w>${esc(msg)}</span></div></div>`;
    return h;
  }
  function draw() {
    if (S.hidden) return;
    const m = !!(E || NU);
    LE.hidden = m;
    ED.hidden = !m;
    if (m) ED.innerHTML = E ? formH() : nuovoH();
    else {
      DA = BZ = null;
      lista();
    }
  }
  // si ridisegna solo quando cambia la struttura, tenendo il punto in cui si era
  function ridisegna() {
    const C = cassa(),
      y = C.scrollTop,
      a = document.activeElement,
      k = a && a.dataset && (a.dataset.k || a.dataset.u);
    draw();
    C.scrollTop = y;
    if (k) {
      const e = ED.querySelector(`[data-k="${k}"],[data-u="${k}"]`);
      if (e) e.focus({preventScroll: true});
    }
  }
  const suBas = s => {
    const C = cassa();
    C.scrollTop = 0;
    if (s) {
      const e = ED.querySelector(s);
      if (e && matchMedia('(hover:hover)').matches) e.focus({preventScroll: true});
    }
  };
  const dico = (t, k, s) => {
    const w = ED.querySelector(s || '[data-w]');
    if (w) {
      w.textContent = t;
      w.className = 'bzw' + (k ? ` ${k}` : '');
    }
  };
  function apriBozza(o, or, inv, im, via) {
    const b = via && via !== 'zero' ? BZ : null,
      da = via ? {nu: NU, lt: LT, via, piena: via !== 'zero'} : null;
    BZ = null;
    LT = null;
    RES = null;
    PRIMA = b ? b.E : null;
    CAMB = b ? 'Quello che avevi prima c’è ancora.' : '';
    E = o;
    OR = or || '';
    const x = mie()[OR] || {};
    E.img = im || '';
    E.vedi = !x.nv;
    imN = !!im;
    if (!im && x.im)
      best()
        .volti.leggi(x.im)
        .then(u => {
          if (E === o && u && !imN) {
            E.img = u;
            ridisegna();
          }
        });
    if (da) {
      da.z = da.o = JSON.stringify(E);
      da.im = E.img;
    }
    DA = da;
    NU = null;
    INV = inv || null;
    msg = '';
    qm = '';
    del = '';
    come = 'L';
    draw();
    suBas();
  }
  const nota = (t, k) => {
      if (k !== 'wait') CAMB = t;
      dico(t, k, '[data-wr]');
    },
    // lo Scriba ha finito: se intanto si sta scrivendo a mano non si toglie il foglio di sotto, lo si avvisa
    arriva = (G, o, inv, im, via) => {
      if (NU === G) apriBozza(o, '', inv, im, via);
      else if (DA && DA.nu === G) {
        G.esito = {o, inv, im, via};
        nota(`Lo Scriba ha finito: lo trovi in «${NOMI[via]}».`);
      }
    },
    fine = () => {
      lavora = false;
      ED.querySelectorAll('.bzw.wait').forEach(w => {
        w.textContent = '';
        w.className = 'bzw';
      });
    },
    guaio = (G, e) => {
      const t = e.message || 'Non è riuscito: riprova.';
      if (NU === G) dico(t, 'bad');
      else if (DA && DA.nu === G) nota(t, 'bad');
    },
    voltoDi = async G => {
      const f = G.come === 'disegno' && G.tieni && (G.file || [])[0];
      return f && f.f ? await illustra(f.f) : '';
    };
  function strada(m) {
    del = '';
    NU.modo = m;
    const x = NU.esito;
    if (x && x.via === m) {
      NU.esito = null;
      apriBozza(x.o, '', x.inv, x.im, m);
      return;
    }
    draw();
  }
  // dalla scheda a un'altra strada: la bozza aspetta, e quello che si è scritto a mano serve allo Scriba come partenza
  function torna(m) {
    if (lavora === 'rit') {
      nota('Lo Scriba sta ancora cambiando questa scheda: un momento.', 'wait');
      return;
    }
    const j = JSON.stringify(E),
      mutata = j !== DA.z,
      G = DA.nu;
    if (DA.via === 'zero' && mutata) {
      const Z = JSON.parse(DA.o),
        nu = k =>
          (E[k] || [])
            .filter(x => x.nome && !(Z[k] || []).some(y => y.nome === x.nome && y.testo === x.testo))
            .map(x => x.nome + (x.testo ? `: ${x.testo}` : '')),
        t = [E.tipo === Z.tipo ? '' : E.tipo, E.tattica === Z.tattica ? '' : E.tattica]
          .concat(nu('tratti'), nu('azioni'), nu('reazioni'))
          .map(x => String(x || '').trim())
          .filter(Boolean)
          .join('\n');
      if (t) G.t = t;
      G.nome = E.nome;
      G.gs = +E.gs;
      G.boss = !!(E.leggendarie.length || E.tana.length);
      G.mg = !!E.incantesimi;
      if (E.img !== DA.im && (G.come === 'disegno' || !(G.file || []).length)) {
        const x = /^data:([^;]+);base64,(.+)$/.exec(E.img);
        G.come = 'disegno';
        G.file = x ? [{n: 'il volto', m: x[1], d: x[2], f: blobDi(E.img)}] : [];
      }
    }
    BZ = mutata || DA.piena ? {E, INV, PRIMA, CAMB, via: DA.via, z: j, o: DA.o, im: E.img} : null;
    NU = G;
    LT = DA.lt;
    E = DA = PRIMA = INV = null;
    CAMB = msg = '';
    strada(m);
    suBas('[data-u]');
  }
  function riprendi() {
    const b = BZ;
    DA = {nu: NU, lt: LT, via: b.via, piena: true, z: b.z, o: b.o, im: b.im};
    E = b.E;
    INV = b.INV;
    PRIMA = b.PRIMA;
    CAMB = b.CAMB;
    OR = '';
    imN = !!E.img;
    BZ = NU = LT = RES = null;
    msg = qm = del = '';
    draw();
    suBas();
  }
  const metti = (k, v) => {
    const p = k.split('.');
    let t = E;
    p.slice(0, -1).forEach(x => {
      t = t[x];
    });
    t[p[p.length - 1]] = v;
  };
  const VUOTE = {
    azioni: () => ({
      nome: '',
      tipo: 'mischia',
      colpire: MS.cdTipica(+E.gs).at,
      portata: 'portata 1,5 m',
      danni: '',
      ts: '',
      cd: MS.cdTipica(+E.gs).cd,
      meta: false,
      extra: '',
      usi: '',
      testo: '',
      volte: 0
    }),
    tratti: () => ({nome: '', testo: ''}),
    reazioni: () => ({nome: '', testo: ''}),
    leggendarie: () => ({nome: '', costo: 1, azione: '', ts: '', cd: MS.cdTipica(+E.gs).cd, danni: '', meta: false, testo: ''}),
    tana: () => ({nome: '', ts: '', cd: MS.cdTipica(+E.gs).cd, danni: '', meta: true, testo: ''})
  };
  function salva(campo) {
    const n = E.nome.trim();
    if (!n) {
      msg = 'Dagli un nome.';
      ridisegna();
      return;
    }
    const b = MS.daBozza(E),
      A = best();
    if (!A) return;
    const k = A.chiave(n);
    if (k !== OR && (mie()[k] || {}).fx && msg !== 'gia') {
      msg = 'gia';
      dico('Ce n’è già uno tuo con questo nome: salva di nuovo per sostituirlo.', 'bad');
      return;
    }
    const x0 = mie()[OR] || {},
      im = imN ? (E.img ? nuovoId() : '') : x0.im || '';
    if (!A.salva(b, {via: OR && OR !== k ? OR : '', cx: CX || x0.cx || '', im, nv: E.vedi === false})) {
      msg = '';
      dico('Il bestiario è pieno: elimina qualche mostro tuo e riprova.', 'bad');
      return;
    }
    if (imN) {
      if (im) A.volti.tieni(im, E.img);
      if (x0.im) A.volti.tieni(x0.im, '');
    }
    if (RES && !campo) {
      Object.assign(RES.b, b, {ok: 1});
      aiTrovati();
      return;
    }
    RES = null;
    E = null;
    NU = null;
    msg = '';
    INV = null;
    CX = '';
    open = `mio|${k}`;
    q = '';
    S.querySelector('.mgq').value = '';
    fascia('mio');
    if (campo) campoUno(open);
    draw();
    cassa().scrollTop = 0;
  }
  // rivisto uno dei «Trovati» si torna all'elenco, dove aspettano gli altri
  const aiTrovati = () => {
    const r = RES;
    RES = null;
    E = null;
    INV = null;
    msg = '';
    del = '';
    DA = null;
    NU = r.nu;
    LT = r.lt;
    BZ = r.bz;
    draw();
    const e = ED.querySelector('.bzl');
    if (e) e.scrollIntoView({block: 'center'});
  };
  const fascia = v => {
    fa = v;
    S.querySelectorAll('[data-bf]').forEach(b => b.classList.toggle('on', b.dataset.bf === v));
  };
  function campoUno(id) {
    const b = trova(id);
    if (!b || !window.__regia) return;
    const x = id[0] === 'm' ? mie()[id.slice(4)] : null,
      c = b.nudo ? null : B.copia(b);
    messi[id] = (messi[id] || 0) + 1;
    window.__regia.campo(b.n, 'np', b.pf || 0, b.ca || 0, x && x.mod != null && b.nudo ? x.mod : c ? B.mod(c, 'des') : 0, c);
  }
  // ---- lo Scriba
  let lavora = false;
  const num = gs => {
    const m = MS.tipici(gs),
      t = MS.cdTipica(gs);
    return `PF ${Math.round(m[1])}, CA ${Math.round(m[2])}, +${Math.round(m[3])} per colpire, ${Math.round(m[4])} danni in tutto a turno, CD ${t.cd}`;
  };
  async function scrivi() {
    if (lavora) return;
    const t = NU.t.trim(),
      dis = NU.modo === 'testo' && NU.come === 'disegno',
      f = dis && (NU.file || [])[0];
    if (dis && !f) {
      dico('Scegli prima un’immagine.', 'bad');
      return;
    }
    if (!dis && !t && !NU.nome.trim()) {
      dico('Dimmi almeno com’è.', 'bad');
      return;
    }
    lavora = true;
    dico(dis ? 'Lo Scriba la sta guardando…' : 'Lo Scriba sta scrivendo la scheda…', 'wait');
    const G = NU;
    try {
      await MG.load().catch(() => {});
      const r = await window.__scriba.ask(
        'mostro',
        {
          img: f ? [{m: f.m, d: f.d}] : undefined,
          t: t || (dis ? '' : G.nome),
          nome: G.nome.trim(),
          gs: B.gsTxt(G.gs),
          num: num(G.gs),
          boss: G.boss,
          mg: G.mg,
          lista: nomiMg(maxMg(G.gs))
        },
        {
          passo: t => {
            if (NU === G) dico(t, 'wait');
          }
        }
      );
      const o = r.mostro || r;
      if (r.errore) throw new Error(`Non ci vedo una creatura: ${String(r.errore).slice(0, 160)}`);
      if (!o || (!o.nome && !o.azioni)) throw new Error('Lo Scriba ha risposto male: riprova.');
      o.gs = G.gs;
      if (G.nome.trim()) o.nome = G.nome.trim();
      if (r.tattica) o.tattica = r.tattica;
      if (!G.boss) {
        o.leggendarie = [];
        o.tana = [];
        o.resleg = 0;
      }
      const im = await voltoDi(G);
      arriva(G, MS.inBozza(MS.daBozza(o)), r.inventato, im, dis ? 'testo' : 'ia');
    } catch (e) {
      guaio(G, e);
    }
    fine();
  }
  async function leggi() {
    if (lavora) return;
    const f = NU.file || [];
    if (!NU.testo.trim() && !f.length) {
      dico('Incolla un testo o scegli un file.', 'bad');
      return;
    }
    lavora = true;
    dico('Lo Scriba sta leggendo…', 'wait');
    const G = NU;
    try {
      await MG.load().catch(() => {});
      const r = await window.__scriba.ask('leggimostri', {
        testo: G.testo.trim().slice(0, 30000),
        img: f.map(x => ({m: x.m, d: x.d})),
        lista: nomiMg()
      });
      const l = (r.mostri || []).filter(x => x && x.nome).map(x => MS.daBozza(x));
      if (!l.length) throw new Error('Non ci trovo nessuna scheda di mostro.');
      lavora = false;
      if (l.length === 1) {
        if (NU === G) LT = null;
        arriva(G, MS.inBozza(l[0]), null, '', 'testo');
      } else if (NU === G) {
        LT = l;
        draw();
      } else if (DA && DA.nu === G) {
        DA.lt = l;
        nota(`Lo Scriba ha finito: li trovi in «${NOMI.testo}».`);
      }
    } catch (e) {
      guaio(G, e);
    }
    fine();
  }
  async function ritocca() {
    const i = ED.querySelector('[data-rit]'),
      r = i && i.value.trim();
    if (!r) {
      if (i) i.focus();
      return;
    }
    if (!E) return;
    if (lavora) {
      if (lavora !== 'rit') nota('Lo Scriba sta ancora finendo l’altra richiesta: un momento.', 'wait');
      return;
    }
    lavora = 'rit';
    const G = E,
      d = (t, k) => dico(t, k, '[data-wr]');
    d('Lo Scriba ci sta pensando…', 'wait');
    try {
      await MG.load().catch(() => {});
      const ora = MS.perScriba(E),
        x = await window.__scriba.ask(
          'ritoccamostro',
          {ora: JSON.stringify(ora), r, nome: E.nome, gs: B.gsTxt(+E.gs), num: num(+E.gs), lista: nomiMg(maxMg(+E.gs))},
          {passo: t => d(t, 'wait')}
        ),
        o = x.mostro || x;
      if (!o || (!o.nome && !o.azioni)) throw new Error('Lo Scriba ha risposto male: riprova.');
      if (o.incantesimi === undefined) o.incantesimi = ora.incantesimi;
      o.gs = o.gs == null ? ora.gs : o.gs;
      o.nome = o.nome || E.nome;
      if (x.tattica) o.tattica = x.tattica;
      if (E === G) {
        PRIMA = G;
        E = Object.assign(MS.inBozza(MS.daBozza(o)), {img: G.img, vedi: G.vedi});
        INV = x.inventato.length ? x.inventato : null;
        CAMB = [String(x.cambiato || 'Fatto.'), x.avviso].filter(Boolean).join(' ');
        ridisegna();
      }
    } catch (e) {
      if (E === G) d(e.message || 'Non è riuscito: riprova.', 'bad');
    }
    lavora = false;
  }
  async function scegliMagie() {
    if (lavora || !E) return;
    lavora = true;
    dico('Lo Scriba sceglie…', 'wait', '[data-wm]');
    const G = E;
    try {
      await MG.load();
      const mx = maxMg(+E.gs),
        r = await window.__scriba.ask('magiemostro', {
          chi: [E.nome, E.tipo, E.tattica, E.tratti.map(t => t.nome).join(', ')].filter(Boolean).join('. '),
          gs: B.gsTxt(+E.gs),
          max: mx,
          lista: nomiMg(mx)
        });
      const I = MS.magieDi(r.incantesimi, MS.cdTipica(+E.gs));
      if (!I) throw new Error('Nessun incantesimo adatto: riprova.');
      if (E === G) {
        if (E.incantesimi) {
          I.cd = E.incantesimi.cd;
          I.at = E.incantesimi.at;
        }
        E.incantesimi = I;
        ridisegna();
        dico(r.perche || '', '', '[data-wm]');
      }
    } catch (e) {
      if (E === G) dico(e.message || 'Non è riuscito: riprova.', 'bad', '[data-wm]');
    }
    lavora = false;
  }
  async function file(l, piu) {
    if (E) {
      const G = E,
        u = await illustra([...l][0]);
      if (E !== G) return;
      if (u) {
        E.img = u;
        imN = true;
        ridisegna();
      } else dico('Quell’immagine non si apre: prova con un JPG o un PNG.', 'bad');
      return;
    }
    const G = NU,
      dis = NU.modo === 'testo' && NU.come === 'disegno',
      r = await leggiFile(l, dis ? {max: 1, solo: 1} : {});
    if (!NU || NU !== G) return;
    if (dis) {
      if (r.ok.length) NU.file = r.ok;
      ridisegna();
      if (r.ko) dico(r.ko, 'bad');
      return;
    }
    if (r.ok.length) {
      NU.file = ((piu && NU.file) || []).concat(r.ok).slice(-6);
      if (NU.modo !== 'testo') {
        NU.modo = 'testo';
        draw();
      }
      const e = ED.querySelector('[data-fn]');
      if (e) e.textContent = NU.file.map(x => x.n).join(', ');
    }
    if (r.ko) dico(r.ko, 'bad');
  }
  async function daZero() {
    const G = NU,
      im = await voltoDi(G);
    if (NU !== G) return;
    const gs = NU.gs,
      m = MS.tipici(gs),
      b = B.tipico(NU.nome.trim() || '', gs, NU.boss ? 'capo' : '');
    b.i = '';
    b.ca = Math.round(m[2]);
    b.pf = Math.round(m[1] * (NU.boss ? 1.35 : 1));
    const o = MS.inBozza(b);
    o.nome = NU.nome.trim();
    if (NU.boss) {
      const t = MS.cdTipica(gs);
      o.resleg = gs >= 5 ? 3 : 1;
      o.leggendarie = [
        {nome: 'Un colpo in più', costo: 1, azione: o.azioni[0].nome, ts: '', cd: '', danni: '', meta: false, testo: ''},
        {
          nome: 'Si sposta',
          costo: 1,
          azione: '',
          ts: '',
          cd: '',
          danni: '',
          meta: false,
          testo: 'Si muove di metà della sua velocità senza provocare attacchi di opportunità.'
        }
      ];
      o.tana = [
        {
          nome: 'La tana si ribella',
          ts: 'des',
          cd: t.cd,
          danni: `${Math.max(1, Math.round(m[4] / 12))}d6 contundenti`,
          meta: true,
          testo: 'Chi è nel punto scelto.'
        }
      ];
    }
    apriBozza(o, '', null, im, 'zero');
  }
  // ---------------------------------------------------------------- comandi
  S.addEventListener('input', e => {
    const t = e.target,
      d = t.dataset;
    if (t.classList.contains('mgq')) {
      q = t.value.trim();
      inc = '';
      const [M, R] = cerca(),
        l = M.concat(R);
      const X = q && l.find(x => B.norm(x.b.n) === B.norm(q));
      open = l.length === 1 ? l[0].id : X ? X.id : '';
      lista();
      return;
    }
    if (d.u && NU) {
      NU[d.u] = t.type === 'checkbox' ? t.checked : d.u === 'gs' ? +t.value : t.value;
      return;
    }
    if (d.qm !== undefined) {
      qm = t.value.trim();
      const r = ED.querySelector('[data-qr]');
      if (r) r.innerHTML = sugg();
      return;
    }
    if (d.k && E && d.re === undefined) {
      metti(d.k, t.type === 'checkbox' ? t.checked : d.k === 'gs' ? +t.value : t.value);
      if (msg) {
        msg = '';
      }
      const z = ED.querySelector('[data-pz]');
      if (z) z.outerHTML = pesoH();
      if (d.k === 'nome') ED.querySelector('h3').textContent = t.value || 'Nuovo mostro';
    }
  });
  S.addEventListener('change', e => {
    const t = e.target,
      d = t.dataset;
    if (t.closest('.mgf') && t.tagName === 'SELECT') {
      ti = t.value;
      lista();
      return;
    }
    if (d.file !== undefined) {
      file(t.files);
      return;
    }
    if (d.cm !== undefined) {
      come = t.value;
      return;
    }
    if (d.k && d.re !== undefined && E) {
      metti(d.k, t.value);
      ridisegna();
    }
  });
  S.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key !== 'Enter') return;
    if (t.dataset.rit !== undefined) {
      e.preventDefault();
      ritocca();
      return;
    }
    if (t.classList.contains('mgq')) {
      const b = L.querySelector('.mgr');
      if (b && b.dataset.bo !== open) b.click();
    } else if (t.dataset.qm !== undefined) {
      e.preventDefault();
      const b = ED.querySelector('[data-bma]');
      if (b) b.click();
    }
  });
  S.addEventListener('click', e => {
    const t = e.target.closest('button');
    if (!t) return;
    const d = t.dataset;
    if (del && d.bd !== del && d.bz === undefined) del = '';
    if (d.bf !== undefined) {
      fascia(d.bf);
      lista();
      return;
    }
    if (d.oi) {
      inc = inc === d.oi ? '' : d.oi;
      lista();
      const c = L.querySelector('.ogm');
      if (c) c.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      return;
    }
    if (d.bo) {
      const y = t.getBoundingClientRect().top,
        k = d.bo,
        C = cassa();
      open = open === k ? '' : k;
      inc = '';
      lista();
      const n = [...L.querySelectorAll('[data-bo]')].find(b => b.dataset.bo === k);
      if (n) {
        C.scrollTop += n.getBoundingClientRect().top - y;
        n.focus({preventScroll: true});
      }
      return;
    }
    if (d.bn) {
      nuovo({});
      return;
    }
    if (d.bc) {
      campoUno(d.bc);
      lista();
      return;
    }
    if (d.bq) {
      const b = trova(d.bq);
      if (b && window.__regia) window.__regia.mostro(b.n);
      return;
    }
    if (d.be) {
      const b = trova(d.be),
        mio = d.be[0] === 'm';
      if (!b) return;
      CX = '';
      const o = b.nudo
        ? MS.inBozza(Object.assign(B.tipico(b.n, gsDaPf(b.pf || 20)), {pf: b.pf || 20, ca: b.ca || 12, i: ''}))
        : MS.inBozza(b);
      apriBozza(o, mio ? d.be.slice(4) : '');
      return;
    }
    if (d.bd) {
      if (del !== d.bd) {
        del = d.bd;
        lista();
        return;
      }
      del = '';
      open = '';
      {
        const x = mie()[d.bd.slice(4)];
        if (x && x.im) best().volti.tieni(x.im, '');
      }
      best().togli(d.bd.slice(4));
      lista();
      return;
    }
    if (d.bvt) {
      const b = trova(d.bvt),
        v = volto(d.bvt);
      if (suT === d.bvt) {
        suT = '';
        window.__scena.hide('png');
      } else if (b && v) {
        suT = d.bvt;
        Promise.resolve(v.img || best().volti.leggi(v.im)).then(u => {
          if (u) window.__scena.show({k: 'png', t: b.n, s: '', img: u, z: true});
        });
      }
      lista();
      return;
    }
    if (d.bx) {
      codex(d.bx);
      return;
    }
    if (d.bm2) {
      if (NU) {
        if (d.bm2 === 'zero' && BZ) riprendi();
        else strada(d.bm2);
      } else if (DA && d.bm2 !== 'zero') torna(d.bm2);
      return;
    }
    if (d.bco) {
      NU.come = d.bco;
      draw();
      return;
    }
    if (d.bfx !== undefined) {
      NU.file = [];
      ridisegna();
      return;
    }
    if (d.bix !== undefined) {
      E.img = '';
      imN = true;
      ridisegna();
      return;
    }
    if (d.bg === 'ia') {
      scrivi();
      return;
    }
    if (d.bg === 'testo') {
      leggi();
      return;
    }
    if (d.bg === 'zero') {
      daZero();
      return;
    }
    if (d.bl) {
      const r = {nu: NU, lt: LT, b: LT[+d.bl], bz: BZ};
      LT = null;
      apriBozza(MS.inBozza(r.b), '');
      RES = r;
      return;
    }
    if (d.bls) {
      const b = LT[+d.bls];
      if (best().salva(b, {})) b.ok = 1;
      draw();
      return;
    }
    if (d.bz) {
      if ((E || BZ) && del !== 'bozza') {
        del = 'bozza';
        t.textContent = 'Conferma: butta via';
        return;
      }
      if (E && RES) {
        aiTrovati();
        return;
      }
      del = '';
      E = NU = LT = null;
      msg = '';
      INV = null;
      CX = '';
      draw();
      cassa().scrollTop = 0;
      return;
    }
    if (!E) return;
    if (d.brt !== undefined) {
      ritocca();
      return;
    }
    if (d.brx !== undefined) {
      E = PRIMA;
      if (DA) imN = !!E.img;
      PRIMA = null;
      CAMB = 'Rimesso com’era.';
      INV = null;
      ridisegna();
      return;
    }
    if (d.bs2) {
      salva(d.bs2 === '2');
      return;
    }
    if (d.bp) {
      E[d.bp].push(VUOTE[d.bp]());
      ridisegna();
      const l = ED.querySelectorAll(`[data-k^="${d.bp}."][data-k$=".nome"]`);
      if (l.length) l[l.length - 1].focus();
      return;
    }
    if (d.bv2) {
      const [k, i] = d.bv2.split('|');
      E[k].splice(+i, 1);
      ridisegna();
      return;
    }
    if (d.bma) {
      const s = MG.trova(d.bma);
      if (!s) return;
      const c = MS.cdTipica(+E.gs);
      E.incantesimi = MS.conMagia(E.incantesimi || {cd: c.cd, at: c.at, g: []}, s, come);
      qm = '';
      ridisegna();
      const i = ED.querySelector('[data-qm]');
      if (i) i.focus({preventScroll: true});
      return;
    }
    if (d.bmx) {
      const i = d.bmx.indexOf('|'),
        g = E.incantesimi.g[+d.bmx.slice(0, i)];
      g.l = g.l.filter(x => x !== d.bmx.slice(i + 1));
      E.incantesimi.g = E.incantesimi.g.filter(x => x.l.length);
      if (!E.incantesimi.g.length) E.incantesimi = null;
      ridisegna();
      return;
    }
    if (d.bms !== undefined) scegliMagie();
  });
  function nuovo(o) {
    const gs = Math.max(1, LIV());
    NU = Object.assign(
      {modo: scr() ? 'ia' : 'zero', nome: '', t: '', gs, boss: false, mg: false, testo: '', file: [], come: 'testo', tieni: true},
      o
    );
    E = null;
    LT = null;
    RES = null;
    INV = null;
    DA = BZ = null;
    msg = '';
    del = '';
    if (!o.cx) CX = '';
    draw();
    suBas('[data-u]');
  }
  // ---- da e verso il Codex: la voce racconta, la scheda fa i conti
  function codex(id) {
    const k = id.slice(4),
      x = mie()[k],
      b = trova(id);
    if (!x || !b) return;
    const e = x.cx && window.__cxAll && window.__cxAll().find(y => y.id === x.cx);
    if (e) {
      window.__cxOpen(e.id);
      return;
    }
    if (!window.__cxDraft) return;
    const cx = window.__cxDraft({c: 'mostri', t: b.n, f: {comp: b.tat || ''}});
    if (cx) {
      best().salva(b.nudo ? null : b, {cx, k});
      lista();
      if (window.__cxOpen) window.__cxOpen(cx);
    }
  }
  function daCodex(e) {
    const A = best();
    if (!A) return;
    const M = mie(),
      k = Object.keys(M).find(x => M[x].cx === e.id) || (M[A.chiave(e.t)] ? A.chiave(e.t) : '');
    if (window.__regia) window.__regia.apri('bes');
    if (k) {
      E = NU = null;
      q = '';
      S.querySelector('.mgq').value = '';
      fascia('mio');
      open = `mio|${k}`;
      draw();
      const n = [...L.querySelectorAll('[data-bo]')].find(b => b.dataset.bo === open);
      if (n) n.scrollIntoView({block: 'start'});
      return;
    }
    CX = e.id;
    const f = e.f || {},
      tx = [e.x]
        .concat(Object.values(f), window.__cxSec ? window.__cxSec(e.id) : '')
        .filter(Boolean)
        .join('\n')
        .replace(/\[\[|\]\]|[#*>|]/g, '')
        .replace(/\n{2,}/g, '\n')
        .trim()
        .slice(0, 1600);
    nuovo({nome: e.t, t: tx, cx: e.id});
  }
  const apri = () => {
    if (!B.ready()) {
      err = false;
      B.load()
        .then(draw)
        .catch(() => {
          err = true;
          draw();
        });
    }
    MG.load()
      .then(() => {
        if (!E) draw();
      })
      .catch(() => {});
    draw();
  };
  ricevi(
    S,
    () => !S.hidden && !!(E || NU),
    l => file(l, true)
  );
  addEventListener('eco-bestie', () => {
    if (!S.hidden && !E && !NU) lista();
  });
  addEventListener('eco-regia', e => {
    const R = document.getElementById('regia');
    if (R && S.parentNode !== R.parentNode) R.after(S);
    const on = !!(e.detail && e.detail.panel === 'bes'),
      era = S.hidden;
    S.hidden = !on;
    if (on && era) {
      messi = {};
      apri();
      if (!E && !NU && matchMedia('(hover:hover)').matches) S.querySelector('.mgq').focus({preventScroll: true});
    }
  });
  window.__bestiario = {
    daCodex,
    nuovo: o => {
      if (window.__regia) window.__regia.apri('bes');
      nuovo(o || {});
    },
    haCodex: e => {
      const A = best(),
        M = mie();
      return !!A && (Object.values(M).some(x => x.cx === e.id) || !!M[A.chiave(e.t || '')]);
    },
    mostra: n => {
      if (window.__regia) window.__regia.apri('bes');
      E = NU = null;
      const A = best();
      q = n;
      ti = '';
      S.querySelector('.mgq').value = n;
      S.querySelector('.mgf select').value = '';
      fascia('');
      B.load()
        .then(() => {
          const k = A && A.chiave(n);
          open = k && mie()[k] ? `mio|${k}` : B.esatto(n) ? `srd|${B.esatto(n)._}` : '';
          draw();
        })
        .catch(() => {
          err = true;
          draw();
        });
    },
    modifica: b => {
      if (window.__regia) window.__regia.apri('bes');
      apriBozza(MS.inBozza(b), '');
    }
  };
}
