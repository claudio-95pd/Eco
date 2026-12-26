// il controllo prima di giocare: prova davvero quello che serve in serata e dice che cosa non va, e che cosa farci.
// Sta nel pannello dei Collegamenti. «Copia il resoconto» mette insieme versioni, dispositivi ed errori: niente testi, niente chiavi, niente codice del tavolo.
import {esc} from './attrezzi.js';
import {errori, rifiutate, inViaggio, resti} from './guardia.js';
import {latestV, APPV, devInfo, devTxt} from './sync.js';
import {scheda, COME_ACCENDERLA} from './grafica.js';
const sec = ms => `${(ms / 1000).toFixed(1).replace('.', ',')} s`,
  tardi = (p, ms, m) => Promise.race([p, new Promise((ok, ko) => setTimeout(() => ko(new Error(m || 'non risponde')), ms))]);
const quanto = t => {
    const g = Math.floor((Date.now() - t) / 864e5);
    return g < 1 ? 'oggi' : g === 1 ? 'ieri' : `${g} giorni fa`;
  },
  ora = t => new Date(t).toLocaleString('it-IT', {day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'});
export const CSS = /* css */ `
.ctr {
  margin: 12px 0 4px;
  border: 1px solid rgba(var(--m-lr), 0.13);
  border-radius: 9px;
  background: rgba(17, 14, 22, 0.42);
  padding: 4px 14px 12px;
}
.ctr .cr {
  display: grid;
  grid-template-columns: 22px minmax(120px, 0.55fr) 1fr;
  gap: 4px 12px;
  align-items: baseline;
  padding: 9px 0;
  border-top: 1px solid rgba(var(--m-lr), 0.08);
}
.ctr .cr:first-of-type {
  border-top: 0;
}
.ctr .cr i {
  font-style: normal;
  font-weight: 700;
  text-align: center;
  color: var(--muted);
}
.ctr .cr[data-s='ok'] i {
  color: #86d394;
}
.ctr .cr[data-s='mid'] i {
  color: #e8c76a;
}
.ctr .cr[data-s='ko'] i {
  color: #ef7d6c;
}
.ctr .cr[data-s='wait'] i {
  animation: guaP 1s ease-in-out infinite;
}
.ctr .cr span {
  color: var(--muted);
  font-size: 15px;
  line-height: 1.4;
}
.ctr .cr[data-s='mid'] span,
.ctr .cr[data-s='ko'] span {
  color: var(--ink);
}
.ctr h4 {
  margin: 10px 0 2px;
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
  color: var(--gold);
}
.ctr .cf {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-top: 10px;
}
.ctr .cf span {
  color: var(--muted);
  font-size: 14.5px;
}
@container cassa (max-width:480px) {
  .ctr .cr {
    grid-template-columns: 22px 1fr;
  }
  .ctr .cr span {
    grid-column: 2;
  }
}
`;
const SEGNO = {ok: '✓', mid: '!', ko: '✕', no: '–', wait: '…'};
export function crea({F, D, PG, table, getKey, pg, SCR, appello, draw}) {
  let R = null,
    copiato = '';
  const riga = (k, n) => {
      const x = {k, n, s: 'wait', t: 'provo…'};
      R.push(x);
      return x;
    },
    pone = (x, s, t) => {
      x.s = s;
      x.t = t;
      draw();
    };
  async function prova() {
    copiato = '';
    R = [];
    const app = riga('app', 'Questa pagina'),
      rete = riga('rete', 'Il tavolo'),
      salva = riga('salva', 'Salvataggi'),
      tab = riga('tab', 'Tablet'),
      tel = riga('tel', 'Telefoni'),
      gr = riga('gr', 'Grafica 3D'),
      ia = riga('ia', 'Lo Scriba'),
      tr = riga('tr', 'Trascrizione'),
      co = riga('co', 'Copia di sicurezza'),
      er = riga('er', 'Errori');
    draw();
    const v = latestV();
    pone(app, v === APPV ? 'ok' : 'mid', v === APPV ? 'versione aggiornata' : 'c’è una versione nuova: ricarica la pagina');
    {
      const g = scheda();
      pone(
        gr,
        !g.ok ? 'mid' : g.finta && window.__grafica == null ? 'mid' : 'ok',
        !g.ok
          ? 'questo browser non fa il 3D: i campi si vedono in pianta'
          : g.finta
            ? `il browser disegna senza la scheda grafica e va piano: ${COME_ACCENDERLA}`
            : g.nome || 'attiva'
      );
    }
    const t0 = Date.now(),
      a = appello();
    tardi(a.p, 9000).then(
      () => {
        const ms = Date.now() - t0;
        pone(
          rete,
          ms > 3000 ? 'mid' : 'ok',
          ms > 3000 ? `risponde, ma è lento (${sec(ms)}): controlla il Wi‑Fi` : `risponde in ${sec(ms)}`
        );
      },
      e =>
        pone(
          rete,
          'ko',
          /permission/i.test(e.code || e.message)
            ? 'rifiuta le scritture: il codice del tavolo non è quello giusto'
            : 'non risponde: controlla la rete'
        )
    );
    const ko = rifiutate().length,
      in_ = inViaggio(1500, true).length,
      re = resti().length;
    pone(
      salva,
      ko || re ? 'ko' : in_ ? 'mid' : 'ok',
      ko
        ? `${ko} non salvat` + (ko === 1 ? 'a' : 'e') + ': tocca la spia in alto'
        : re
          ? `${re} rimast` + (re === 1 ? 'a' : 'e') + ' indietro: tocca la spia in alto'
          : in_
            ? `${in_} in partenza`
            : 'tutto salvato'
    );
    // chi è collegato risponde all'appello in un paio di secondi
    const ha = d => !!(d && d.app && d.app.id === a.id),
      vecchia = d => d && d.cli && d.cli.v && d.cli.v !== latestV(),
      guarda = ult => {
        const s = SCR(),
          si = ha(s);
        if (si)
          pone(
            tab,
            vecchia(s) || s.audio === false ? 'mid' : 'ok',
            'risponde' +
              (vecchia(s) ? ', ma ha una versione vecchia: ricaricalo' : s.audio === false ? ', ma è muto: toccalo una volta' : '')
          );
        else if (ult) pone(tab, 'mid', 'non risponde: aprilo e lascialo sulla schermata d’inizio');
        const ri = PG.filter(p => ha(pg()[p.id])),
          ve = ri.filter(p => vecchia(pg()[p.id])),
          no = PG.filter(p => !ri.includes(p)),
          L = l => l.map(p => p.short).join(', ');
        if (ri.length === PG.length || ult)
          pone(
            tel,
            ri.length === PG.length && !ve.length ? 'ok' : ri.length ? 'mid' : 'no',
            (ri.length === PG.length
              ? 'rispondono tutti'
              : ri.length
                ? `rispondono ${L(ri)}; non ancora ${L(no)}`
                : 'nessuno è collegato') + (ve.length ? `. Versione vecchia: ${L(ve)}` : '')
          );
        return si && ri.length === PG.length;
      };
    (async () => {
      for (let i = 0; i < 14; i++) {
        await new Promise(r => setTimeout(r, 500));
        if (guarda(i === 13)) break;
      }
    })();
    const k = getKey();
    let keys = {};
    if (k)
      try {
        const d = await tardi(F.getDoc(D('quaderni', k, 'meta', 'reg')), 8000);
        keys = (d.exists() && d.data()) || {};
      } catch (e) {}
    if (!k) pone(ia, 'no', 'serve la parola del master');
    else if (!window.__scriba || !keys.gemini) pone(ia, 'no', 'manca la chiave Gemini (Sessioni → Registrazione)');
    else {
      const t = Date.now();
      window.__scriba.prova().then(
        m => pone(ia, 'ok', `risponde in ${sec(Date.now() - t)} (${m})`),
        e => pone(ia, /richieste gratuite|sovraccarico/.test(e.message) ? 'mid' : 'ko', e.message)
      );
    }
    if (!k) pone(tr, 'no', 'serve la parola del master');
    else if (keys.groq) {
      tardi(fetch('https://api.groq.com/openai/v1/models', {headers: {Authorization: `Bearer ${keys.groq}`}}), 12000)
        .then(async r => {
          if (r.status === 401) return pone(tr, 'ko', 'la chiave Groq non è valida');
          const j = await r.json().catch(() => ({})),
            c = (j.data || []).some(m => m.id === 'whisper-large-v3');
          pone(
            tr,
            r.ok && c ? 'ok' : 'mid',
            r.ok && c
              ? 'Groq risponde'
              : r.ok
                ? 'Groq non offre più il modello che usiamo: trascriverà Gemini'
                : `Groq ha risposto ${r.status}: riprova fra poco`
          );
        })
        .catch(() => pone(tr, 'mid', 'Groq non risponde: se resta così, trascrive Gemini'));
    } else pone(tr, keys.gemini ? 'ok' : 'no', keys.gemini ? 'la fa Gemini' : 'manca una chiave (Sessioni → Registrazione)');
    import('./archivio.js')
      .then(m => m.listLocal(m.impronta(table)))
      .then(l => {
        const u = l[0];
        pone(
          co,
          !u ? 'mid' : Date.now() - u.at > 7 * 864e5 ? 'mid' : 'ok',
          !u
            ? 'nessuna su questo dispositivo: falla dal menu in alto a destra'
            : `l’ultima è di ${quanto(u.at)}` + (u.q ? '' : ', senza il quaderno')
        );
      })
      .catch(() => pone(co, 'no', 'non si può leggere'));
    const E = recenti();
    pone(
      er,
      E.length ? 'mid' : 'ok',
      E.length
        ? (E.length === 1 ? 'uno' : E.length) + ' nelle ultime 24 ore: copia il resoconto e mandalo a chi cura l’app'
        : 'nessuno nelle ultime 24 ore'
    );
    try {
      const q = await navigator.storage.estimate();
      if (q && q.quota && q.usage / q.quota > 0.9)
        pone(riga('mem', 'Spazio'), 'mid', 'il browser ha quasi finito lo spazio per l’app su questo dispositivo');
    } catch (e) {}
  }
  const recenti = () => {
    const g = Date.now() - 864e5,
      L = errori()
        .filter(x => x.at > g)
        .map(x => ({chi: 'master', ...x}));
    PG.forEach(p => {
      const e = pg()[p.id] && pg()[p.id].err;
      if (e && e.at > g) L.push({chi: p.short, ...e});
    });
    const s = SCR() && SCR().err;
    if (s && s.at > g) L.push({chi: 'tablet', ...s});
    return L;
  };
  function testo() {
    const d = devInfo(),
      q = x => (x && x.seen ? ora(x.seen) : 'mai'),
      cl = x => (x && x.cli ? `${devTxt(x.cli)}, versione ${x.cli.v || '?'}` : '—');
    return (
      [
        `I segreti di Dorea, resoconto del ${ora(Date.now())}`,
        `Pagina del master: ${devTxt(d)}, versione ${APPV}` +
          (latestV() !== APPV ? ` (l’ultima è ${latestV()})` : '') +
          `, finestra ${innerWidth}×${innerHeight}`,
        navigator.userAgent,
        '',
        'CONTROLLO'
      ]
        .concat(
          (R || []).map(x => `${SEGNO[x.s]} ${x.n}: ${x.t}`),
          ['', 'DISPOSITIVI'],
          PG.map(p => `${p.short}: ${cl(pg()[p.id])}, visto ${q(pg()[p.id])}`),
          [`Tablet: ${cl(SCR())}, visto ${q(SCR())}`, '', 'ERRORI'],
          recenti()
            .slice(0, 40)
            .map(e => `${ora(e.at)} · ${e.chi}` + (e.n > 1 ? ` ×${e.n}` : '') + ` · ${e.m}` + (e.w ? ` [${e.w}]` : ''))
        )
        .join('\n') + (recenti().length ? '' : '\nnessuno')
    );
  }
  async function copia() {
    const t = testo();
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch (e) {
      const a = document.createElement('textarea');
      a.value = t;
      a.style.cssText = 'position:fixed;opacity:0';
      document.body.appendChild(a);
      a.select();
      try {
        ok = document.execCommand('copy');
      } catch (x) {}
      a.remove();
    }
    copiato = ok ? 'Copiato: incollalo in un messaggio.' : 'Non riesco a copiarlo da qui.';
    draw();
    return t;
  }
  const html = () => {
    if (!R) return '';
    const at = R.some(x => x.s === 'wait'),
      n = R.filter(x => x.s === 'ko' || x.s === 'mid').length;
    return (
      '<div class="ctr" aria-live="polite"><h4>' +
      (at ? 'Sto provando…' : n ? (n === 1 ? 'Una cosa da guardare' : `${n} cose da guardare`) : 'Tutto a posto') +
      '</h4>' +
      R.map(x => `<div class="cr" data-s="${x.s}"><i>${SEGNO[x.s]}</i><b>${esc(x.n)}</b><span>${esc(x.t)}</span></div>`).join('') +
      (at
        ? ''
        : '<div class="cf"><button type="button" class="bt" data-ctc>Copia il resoconto</button><span>' +
          esc(copiato || 'Versioni, dispositivi ed errori. Niente testi, niente chiavi.') +
          '</span></div>') +
      '</div>'
    );
  };
  return {prova, copia, html, testo, attivo: () => !!R};
}
