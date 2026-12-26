// la memoria della campagna: poche righe che lo Scriba rilegge prima di ogni risposta. La tiene il master, nel suo quaderno (meta/memoria);
// quando esce una cronaca lo Scriba propone che cosa aggiungere, cambiare o togliere, e il master decide riga per riga.
import {esc} from './attrezzi.js';
export const SEZ = [
  ['pg', 'I personaggi', 'Chi sono i protagonisti, che cosa vogliono, a chi tengono.', 'P'],
  ['trame', 'Trame aperte', 'Che cosa è in sospeso e chi c’è dietro.', 'T'],
  ['sanno', 'Chi sa che cosa', 'Che cosa il gruppo ha scoperto, e che cosa ancora non sa.', 'S'],
  ['fatti', 'Fatti da non contraddire', 'Morti, promesse, date, decisioni prese.', 'F'],
  ['tono', 'Come deve scrivere', 'Il tono, le parole da usare o da evitare, quello che ti piace.', 'C']
];
const righe = t =>
    String(t || '')
      .split('\n')
      .map(x => x.replace(/^\s*[-•]\s+/, '').trim())
      .filter(Boolean),
  MAX = 5000;
const nudo = x =>
  String(x || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
export const vuota = m => !m || !SEZ.some(s => righe(m.s && m.s[s[0]]).length);
// come la legge lo Scriba
export function testo(m, pg) {
  const P = (pg || []).map(p => p.name + (p.role ? ` (${p.role})` : '')).join('; ');
  return (
    (P ? `I personaggi giocanti: ${P}.\n` : '') +
    SEZ.map(([k, n]) => {
      const r = righe(m && m.s && m.s[k]);
      return r.length ? `\n${n}:\n` + r.map(x => `- ${x}`).join('\n') : '';
    }).join('')
  );
}
// la stessa, con le righe numerate: così una proposta può dire quale riga cambia
const numerata = m =>
  SEZ.map(
    ([k, n, , l]) =>
      `${n} («${k}»):\n` +
      (righe(m && m.s && m.s[k])
        .map((x, i) => l + (i + 1) + ' ' + x)
        .join('\n') || '(vuota)')
  ).join('\n\n');
// le proposte dello Scriba, ripulite: solo sezioni che esistono, righe che ci sono, niente doppioni
export function proposte(r, m) {
  const out = [],
    gia = new Set(SEZ.flatMap(([k]) => righe(m && m.s && m.s[k]).map(nudo)));
  (Array.isArray(r && r.proposte) ? r.proposte : []).forEach(p => {
    if (!p) return;
    const S = SEZ.find(s => s[0] === p.dove) || SEZ.find(s => s[3] === String(p.riga || '')[0]),
      op = ['aggiungi', 'cambia', 'togli'].includes(p.op) ? p.op : 'aggiungi',
      tx = String(p.testo || '')
        .replace(/\s+/g, ' ')
        .replace(/^[-•]\s*/, '')
        .trim()
        .slice(0, 320);
    if (!S) return;
    const n = parseInt(String(p.riga || '').replace(/\D/g, ''), 10),
      era = op === 'aggiungi' ? '' : righe(m && m.s && m.s[S[0]])[n - 1] || '';
    if (op !== 'aggiungi' && !era) return;
    if (op !== 'togli' && (!tx || gia.has(nudo(tx)))) return;
    if (op !== 'togli') gia.add(nudo(tx));
    out.push({
      op,
      dove: S[0],
      era,
      testo: op === 'togli' ? '' : tx,
      perche: String(p.perche || '')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 160)
    });
  });
  return out.slice(0, 40);
}
export function applica(m, L) {
  const s = Object.assign({}, m && m.s);
  L.forEach(p => {
    const r = righe(s[p.dove]),
      i = p.era ? r.findIndex(x => x === p.era) : -1;
    if (p.op === 'togli') {
      if (i >= 0) r.splice(i, 1);
    } else if (p.op === 'cambia' && i >= 0) r[i] = p.testo;
    else if (!r.some(x => nudo(x) === nudo(p.testo))) r.push(p.testo);
    s[p.dove] = r.join('\n').slice(0, MAX);
  });
  return s;
}

const CSS = /* css */ `
.mem h2 {
  margin: 0 0 4px;
}
.mem .mp {
  color: var(--muted);
  margin: 0 0 14px;
  max-width: 70ch;
  line-height: 1.5;
}
.mem .ms {
  margin: 0 0 16px;
}
.mem .ms label {
  display: block;
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.mem .ms small {
  display: block;
  color: var(--muted);
  font-size: 14.5px;
  margin: 1px 0 6px;
}
.mem textarea {
  width: 100%;
  min-height: 74px;
  font: inherit;
  font-size: 16px;
  line-height: 1.55;
  color: var(--ink);
  background: var(--m-in);
  border: 1px solid rgba(var(--m-lr), 0.14);
  border-radius: 9px;
  padding: 11px 13px;
  resize: vertical;
  field-sizing: content;
}
.mem textarea:focus {
  outline: none;
  border-color: var(--gold);
}
.mem .mr {
  border: 1px solid rgba(201, 162, 240, 0.45);
  background: rgba(201, 162, 240, 0.07);
  border-radius: 11px;
  padding: 14px 16px 16px;
  margin: 0 0 20px;
}
.mem .mr h3 {
  margin: 0 0 8px;
  font:
    700 20px 'Alegreya SC',
    Georgia,
    serif;
}
.mem .mr ul {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
}
.mem .mr li {
  border-top: 1px solid rgba(var(--m-lr), 0.1);
  padding: 9px 0;
}
.mem .mr label {
  display: grid;
  grid-template-columns: 22px 1fr;
  gap: 11px;
  cursor: pointer;
  line-height: 1.45;
}
.mem input[type='checkbox'] {
  width: 20px;
  height: 20px;
  margin: 2px 0 0;
  accent-color: #e3c77a;
}
.mem .mr em {
  font-style: normal;
  font-weight: 700;
  color: #d9bff5;
  font-size: 14.5px;
  display: block;
}
.mem .mr del {
  display: block;
  color: var(--muted);
}
.mem .mr small {
  display: block;
  color: var(--muted);
  font-size: 14px;
}
.mem .mb {
  display: flex;
  flex-wrap: wrap;
  gap: 9px;
  align-items: center;
}
.mem .mb span {
  color: var(--muted);
  font-size: 14.5px;
}
.mem .mb span.bad {
  color: var(--danger);
}
.mem .ml {
  display: flex;
  gap: 11px;
  align-items: flex-start;
  margin: 18px 0 0;
  padding: 13px 15px;
  border: 1px solid rgba(var(--m-lr), 0.12);
  border-radius: 9px;
  line-height: 1.45;
  cursor: pointer;
  max-width: 76ch;
}
.mem .ml small {
  display: block;
  color: var(--muted);
  font-size: 14px;
}
.memd {
  display: inline-block;
  width: 9px;
  height: 9px;
  margin-left: 7px;
  border-radius: 50%;
  background: #c9a2f0;
  box-shadow: 0 0 8px rgba(201, 162, 240, 0.8);
  vertical-align: 1px;
}
.memd[hidden] {
  display: none;
}
.bscr .bk a {
  color: var(--gold);
}
#memb {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin: 0 0 14px;
  padding: 11px 12px 11px 16px;
  border: 1px solid rgba(201, 162, 240, 0.45);
  background: rgba(201, 162, 240, 0.08);
  border-radius: 10px;
  line-height: 1.4;
}
#memb span {
  flex: 1;
  min-width: 220px;
}
#memb[hidden] {
  display: none;
}
`;
export function crea({F, D, PG, SES, getKey, chiedi, pronto}) {
  let M = null,
    letta = false,
    un = null,
    EL = null,
    busy = '',
    msg = '',
    tm = 0,
    H = '',
    scritto = 0;
  const css = document.createElement('style');
  css.textContent = CSS;
  document.head.appendChild(css);
  const rif = () => {
      const k = getKey();
      return k ? D('quaderni', k, 'meta', 'memoria') : null;
    },
    raccontate = () =>
      Object.values(SES || {})
        .filter(s => String(s.riassunto || '').trim().length > 120)
        .sort((a, b) => (a.n || 0) - (b.n || 0)),
    nuove = () => raccontate().filter(s => !((M && M.ses) || []).includes(s.id)),
    dice = () => dispatchEvent(new Event('eco-memoria'));
  const salva = o => {
    M = Object.assign({}, M, o, {at: Date.now()});
    const r = rif();
    if (!r) return Promise.resolve();
    return F.setDoc(r, Object.assign({}, o, {at: M.at}), {merge: true}).catch(() => {});
  };
  function keyed() {
    if (un) un();
    un = null;
    M = null;
    letta = false;
    const r = rif();
    if (r)
      un = F.onSnapshot(
        r,
        {includeMetadataChanges: true},
        d => {
          if (d.metadata.hasPendingWrites || scritto) return;
          if (!d.metadata.fromCache) letta = true;
          M = d.exists() ? d.data() : null;
          disegna();
          dice();
        },
        () => {}
      );
    disegna();
    dice();
  }
  // che cosa è cambiato da quando la memoria è stata scritta: la prima volta si parte da tutto
  async function proponi(auto) {
    if (busy || !pronto()) return;
    const N = nuove(),
      prima = vuota(M),
      L = prima ? raccontate() : N;
    if (!L.length && !prima) {
      msg = 'Non ci sono cronache nuove da quando l’hai aggiornata.';
      disegna();
      return;
    }
    busy = 'Lo Scriba rilegge ' + (prima ? 'la campagna' : L.length === 1 ? 'la cronaca' : 'le cronache') + '…';
    msg = '';
    disegna();
    if (auto) await salva({tent: Object.assign({}, M && M.tent, Object.fromEntries(L.map(s => [s.id, Date.now()])))});
    try {
      const r = await chiedi('memoria', {ora: numerata(M), prima, cronache: L}),
        P = proposte(r, M);
      await salva({prop: P, propAt: Date.now(), chi: r.chi || '', ses: [...new Set([...((M && M.ses) || []), ...L.map(s => s.id)])]});
      msg = P.length ? '' : 'Niente di nuovo da ricordare: la memoria è già a posto.';
    } catch (e) {
      msg = auto ? '' : e.message || 'Non è riuscito: riprova.';
    }
    busy = '';
    disegna();
    dice();
  }
  // una cronaca pubblicata da qualche minuto e non ancora letta: lo Scriba ci pensa da solo, una volta. Mai per la prima memoria: quella la chiede il master
  function guarda() {
    if (!letta || busy || document.hidden || !pronto() || vuota(M) || (M.prop || []).length) return;
    const T = M.tent || {};
    if (nuove().some(s => Date.now() - (s.at || 0) > 4 * 60e3 && Date.now() - (T[s.id] || 0) > 12 * 3600e3)) proponi(true);
  }
  setInterval(guarda, 60000);
  setTimeout(guarda, 25000);
  const OP = {aggiungi: 'da aggiungere', cambia: 'da cambiare', togli: 'da togliere'};
  function html() {
    if (!getKey()) return '<h2>La memoria della campagna</h2><p class="mp">Serve la parola del master.</p>';
    const P = (M && M.prop) || [],
      v = vuota(M),
      n = nuove().length;
    let h =
      '<h2>La memoria della campagna</h2><p class="mp">Lo Scriba la rilegge prima di ogni risposta: è il posto dove dirgli quello che conta. La leggi solo tu. Un fatto per riga.</p>';
    if (P.length)
      h +=
        '<div class="mr"><h3>' +
        (v ? 'Una prima memoria, da rivedere' : P.length === 1 ? 'Una cosa da rivedere' : `${P.length} cose da rivedere`) +
        '</h3><ul>' +
        P.map(
          (p, i) =>
            `<li><label><input type="checkbox" data-mi="${i}"` +
            (p.no ? '' : ' checked') +
            '><span><em>' +
            esc((SEZ.find(s => s[0] === p.dove) || ['', ''])[1]) +
            (p.op === 'aggiungi' ? '' : `, ${OP[p.op]}`) +
            '</em>' +
            (p.era ? `<del>${esc(p.era)}</del>` : '') +
            esc(p.testo) +
            (p.perche ? `<small>${esc(p.perche)}</small>` : '') +
            '</span></label></li>'
        ).join('') +
        '</ul><div class="mb"><button type="button" class="bt gold" data-ma="si">Accetta quelle scelte</button><button type="button" class="bt ghost" data-ma="no">Scarta tutto</button></div></div>';
    else if (v)
      h +=
        '<div class="mr"><h3>È ancora vuota</h3><p style="margin:0 0 12px">Lo Scriba può prepararne una dal Codex e dalle cronache: tu la rivedi riga per riga prima di tenerla.</p><div class="mb"><button type="button" class="bt gold" data-ma="fai"' +
        (pronto() && !busy ? '' : ' disabled') +
        '>Preparane una</button><span>' +
        esc(busy || (pronto() ? 'Oppure scrivila tu qui sotto.' : 'Serve la chiave Gemini: Sessioni → Registrazione.')) +
        '</span></div></div>';
    h += SEZ.map(
      ([k, t, d]) =>
        `<div class="ms"><label for="mem-${k}">${t}</label><small>${d}</small><textarea id="mem-${k}" data-mk="${k}" maxlength="${MAX}" rows="3">${esc((M && M.s && M.s[k]) || '')}</textarea></div>`
    ).join('');
    h +=
      '<div class="mb">' +
      (v
        ? ''
        : '<button type="button" class="bt" data-ma="fai"' +
          (pronto() && !busy && n ? '' : ' disabled') +
          '>Aggiornala con le ultime cronache</button>') +
      '<span class="' +
      (msg && !/^Niente|^Non ci sono/.test(msg) ? 'bad' : '') +
      '">' +
      esc(
        v
          ? msg
          : busy ||
              msg ||
              (n ? (n === 1 ? 'Una cronaca non ancora letta.' : `${n} cronache non ancora lette.`) : 'Aggiornata all’ultima cronaca.')
      ) +
      '</span></div>';
    return (
      `${h}<label class="ml"><input type="checkbox" data-mleg` +
      (M && M.leggi ? ' checked' : '') +
      '><span>Può leggere anche i segreti del Codex e la preparazione delle sessioni<small>Capisce meglio che cosa hai in mente. Tieni conto che quello che legge passa dai server di Google e, con la chiave gratuita, Google può usarlo per migliorare i suoi prodotti. Vale già per manuale, quaderno, Codex e trascrizioni.</small></span></label>'
    );
  }
  function disegna() {
    if (!EL) return;
    const a = document.activeElement;
    if (a && EL.contains(a) && a.tagName === 'TEXTAREA') {
      return;
    }
    const h = html();
    if (h !== H) {
      H = h;
      EL.innerHTML = h;
    }
  }
  function monta(el) {
    EL = el;
    el.className = 'mem';
    H = '';
    disegna();
    if (el.__su) return;
    el.__su = 1;
    el.addEventListener('input', e => {
      const k = e.target.dataset.mk;
      if (!k) return;
      const s = Object.assign({}, M && M.s, {[k]: e.target.value});
      M = Object.assign({}, M, {s});
      clearTimeout(tm);
      scritto = 1;
      tm = setTimeout(() => {
        scritto = 0;
        salva({s: M.s, ses: M.ses || raccontate().map(x => x.id)});
      }, 700);
    });
    el.addEventListener('focusout', () => setTimeout(disegna, 50));
    el.addEventListener('change', e => {
      const t = e.target;
      if (t.dataset.mi != null && M && M.prop) {
        M.prop[+t.dataset.mi].no = !t.checked;
        return;
      }
      if (t.dataset.mleg != null) salva({leggi: t.checked});
    });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-ma]');
      if (!b) return;
      const a = b.dataset.ma;
      if (a === 'fai') proponi();
      else if (M) {
        if (a === 'si')
          salva({
            s: applica(
              M,
              (M.prop || []).filter(p => !p.no)
            ),
            prop: []
          });
        else salva({prop: []});
        H = '';
        disegna();
        dice();
      }
    });
  }
  addEventListener('pagehide', () => {
    if (scritto) {
      clearTimeout(tm);
      scritto = 0;
      salva({s: M.s});
    }
  });
  // in Sessioni: una riga discreta quando c'è qualcosa da rivedere
  function strisce() {
    const p = document.querySelector('#p-sessioni .sh');
    if (!p) return;
    let b = document.getElementById('memb');
    const n = ((M && M.prop) || []).length;
    if (!b) {
      if (!n) return;
      b = document.createElement('div');
      b.id = 'memb';
      p.after(b);
      b.addEventListener('click', e => {
        if (e.target.closest('button')) location.hash = 'biblioteca/memoria';
      });
    }
    b.hidden = !n;
    const h =
      '<span>Dopo l’ultima cronaca lo Scriba ha ' +
      (n === 1 ? 'una cosa da ricordare' : `${n} cose da ricordare`) +
      '. Decidi tu quali.</span><button type="button" class="bt">Rivedi</button>';
    if (b.__h !== h) {
      b.__h = h;
      b.innerHTML = h;
    }
  }
  addEventListener('eco-memoria', strisce);
  addEventListener('eco-pane', strisce);
  return {
    keyed,
    monta,
    testo: () => testo(M, PG),
    leggi: () => !!(M && M.leggi),
    daRivedere: () => ((M && M.prop) || []).length,
    vuota: () => vuota(M),
    proponi,
    guarda
  };
}
