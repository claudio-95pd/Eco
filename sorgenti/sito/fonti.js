// che cosa far leggere allo Scriba. Prima gli arrivavano i dieci brani con le stesse parole della richiesta: se il fatto giusto era detto con altre, non lo vedeva.
// Adesso un modello svelto guarda l'indice di tutto (titoli di manuale, quaderno, Codex, cronache) e sceglie che cosa serve, come un bibliotecario;
// poi si aggiungono le ricerche a parole e le voci collegate. Se il bibliotecario non risponde, si fa come prima.
import {buildIndex, search, fold} from './biblioteca.js';
import {TPL, CN, liveNotes} from './codex.js';
const pulito = x =>
  String(x || '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
// una voce del Codex intera: descrizione, riquadri, diario; i segreti solo se il master ha detto che si può
function voce(e, segreti, ses) {
  const T = TPL[e.c],
    f = e.f || {},
    P = [pulito(e.x)];
  if (T) {
    if (T.sel && e[T.sel[0]]) P.push(`${T.sel[1]}: ${e[T.sel[0]]}`);
    T.f.forEach(x => {
      const v = pulito(f[x[0]]);
      if (v) P.push(`${x[1]}: ${v}`);
    });
  }
  const N = liveNotes(e).map(n => '- ' + (ses[n.s] && ses[n.s].n ? `Sessione ${ses[n.s].n}: ` : '') + pulito(n.x));
  if (N.length) P.push('Dal suo diario:\n' + N.join('\n'));
  const s = segreti && window.__cxSec ? pulito(window.__cxSec(e.id)) : '';
  if (s) P.push(`SEGRETO, lo sa solo il master: ${s}`);
  return P.filter(Boolean).join('\n');
}
const preparata = p => {
  const L = [pulito(p.testo)];
  (p.mod || []).forEach(m => {
    const v = Object.entries(m.f || {})
      .filter(([k, x]) => k !== 'nome' && typeof x === 'string' && x.trim())
      .map(([, x]) => pulito(x));
    if (m.f && (m.f.nome || v.length)) L.push((m.f.nome || 'Appunto') + (v.length ? `: ${v.join(' · ')}` : ''));
  });
  return L.filter(Boolean).join('\n');
};
export function crea({SES, PREP, leggi}) {
  let C = null,
    firma = '';
  function corpo() {
    const seg = leggi(),
      A = (window.__bibTutto ? window.__bibTutto() : []).filter(s => !s.dup),
      X = Object.fromEntries((window.__cxAll ? window.__cxAll() : []).map(e => [e.id, e])),
      ses = SES || {};
    const L = A.map(s =>
      s.src === 'cx' && X[s.cx]
        ? {
            id: s.id,
            src: 'cx',
            st: s.st,
            cx: s.cx,
            h: [CN[X[s.cx].c] || '', X[s.cx].g || ''].filter(Boolean),
            t: s.t,
            k: s.k,
            al: X[s.cx].al,
            x: voce(X[s.cx], seg, ses)
          }
        : {id: s.id, src: s.src, h: s.h || [], t: s.t, x: s.x || '', ses: s.ses}
    );
    if (seg)
      Object.entries(PREP || {}).forEach(([sid, p]) => {
        const x = preparata(p || {});
        if (x) L.push({id: `pr:${sid}`, src: 'pr', h: ['Preparazione'], t: (ses[sid] && ses[sid].titolo) || 'Una sessione', x});
      });
    const f = `${seg}|${L.length}|` + L.reduce((a, s) => a + s.x.length, 0) + '|' + L.reduce((a, s) => (a * 31 + s.t.length) % 99991, 7);
    if (C && f === firma) return C;
    firma = f;
    return (C = {L, ix: buildIndex(L), tot: L.reduce((a, s) => a + s.x.length, 0), per: Object.fromEntries(L.map(s => [s.id, s]))});
  }
  const ultime = () =>
    Object.values(SES || {})
      .filter(s => String(s.riassunto || '').trim())
      .sort((a, b) => (b.n || 0) - (a.n || 0) || (b.at || 0) - (a.at || 0))
      .slice(0, 2)
      .map(s => ({id: `cr:${s.id}`, src: 'cr', h: [], t: s.titolo || 'Sessione', x: s.riassunto}));
  // le voci del Codex nominate fra [[parentesi]] in quelle già scelte: chi legge di uno trova anche chi gli sta intorno
  const collegate = (L, K) => {
    const per = {};
    K.L.forEach(s => {
      if (s.src === 'cx')
        [s.t].concat(s.al || []).forEach(n => {
          if (n && n.trim()) per[fold(n).trim()] = s;
        });
    });
    const out = [];
    L.forEach(s => {
      if (s.src === 'cx')
        for (const m of s.x.matchAll(/\[\[([^\]|]+)/g)) {
          const y = per[fold(m[1]).trim()];
          if (y && !L.includes(y) && !out.includes(y)) out.push(y);
        }
    });
    return out;
  };
  const SCELTE = new Map(),
    SIGLA = {man: 'M', qua: 'Q', cx: 'C', cr: 'S', pr: 'P'};
  // bib: chi fa scegliere al modello svelto; q: di che cosa si parla; per: a che cosa serve; no: quello che ha già letto
  async function raccogli(q, o) {
    const K = corpo(),
      no = new Set(o.no || []),
      max = o.max || 64000,
      L = [],
      metti = s => {
        if (s && !no.has(s.id) && !L.some(y => y.id === s.id) && String(s.x || '').trim()) L.push(s);
      };
    if (K.tot <= max * 0.9) {
      K.L.forEach(metti);
      ultime().forEach(metti);
      return {L, come: 'tutto'};
    }
    let S = null;
    const ch = `${o.per}|${q}|${firma}`;
    if (SCELTE.has(ch)) S = SCELTE.get(ch);
    else if (o.bib)
      try {
        const r = await o.bib(
          `Qui sotto c’è l’indice di tutto quello che è scritto sulla campagna: M manuale, Q quaderno del master, C Codex, S cronache delle sessioni, P preparazione.\nServe per ${o.per}. La richiesta: «${String(q).slice(0, 1500)}».\nScegli che cosa far leggere a chi scrive: le voci sulle persone, i luoghi, le fazioni e i fatti coinvolti, anche quando la richiesta non li nomina ma c’entrano. Da 4 a 16 numeri, dal più utile. Se nel testo può esserci altro da cercare, aggiungi fino a 5 nomi o parole.\nJSON: {"leggi":[3,41],"cerca":["parola"]}\n\nINDICE\n` +
            K.L.map((s, i) => `${i} ${SIGLA[s.src]} ` + (s.h || []).concat([s.t]).filter(Boolean).join(' › ').slice(0, 120))
              .join('\n')
              .slice(0, 140000)
        );
        if (r && (Array.isArray(r.leggi) || Array.isArray(r.cerca))) {
          S = {
            leggi: (Array.isArray(r.leggi) ? r.leggi : [])
              .map(n => K.L[+n])
              .filter(Boolean)
              .slice(0, 18)
              .map(s => s.id),
            cerca: (Array.isArray(r.cerca) ? r.cerca : [])
              .map(String)
              .filter(x => x.trim())
              .slice(0, 5)
          };
          SCELTE.set(ch, S);
          if (SCELTE.size > 30) SCELTE.delete(SCELTE.keys().next().value);
        }
      } catch (e) {
        if (e && e.chiave) throw e;
      }
    const tr = (x, n) => search(K.ix, x, n).map(r => r.s);
    if (S) {
      S.leggi.forEach(id => metti(K.per[id]));
      tr(q, 5).forEach(metti);
      S.cerca.forEach(x => tr(x, 3).forEach(metti));
      collegate(L.slice(0, 12), K).slice(0, 5).forEach(metti);
    } else {
      tr(q, o.n * 2).forEach(metti);
      collegate(L.slice(0, 5), K).slice(0, 4).forEach(metti);
    }
    ultime().forEach(metti);
    // tanto quanto ci sta: prima quello scelto apposta. Le due ultime cronache ci sono sempre
    const cr = new Set(ultime().map(s => s.id));
    let spazio = max - L.filter(s => cr.has(s.id)).reduce((a, s) => a + Math.min(5000, s.x.length), 0);
    const R = L.filter(s => {
      if (cr.has(s.id)) return true;
      const n = Math.min(5000, s.x.length) + 90;
      if (n > spazio) return false;
      spazio -= n;
      return true;
    });
    return {L: R, come: S ? 'scelte' : 'parole'};
  }
  return {raccogli, corpo};
}
