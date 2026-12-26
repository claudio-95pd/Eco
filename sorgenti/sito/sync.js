// tavolo condiviso: le schede scrivono il proprio stato, il master le legge tutte
import {LS, alfa} from './attrezzi.js';
import cfg from './config.js';
import * as Gra from './grafica.js';
import './quiete.js';
import {sorveglia, ascoltaErrori, guasto} from './guardia.js';
const V = '10.12.2';
const q = new URLSearchParams(location.search);
let code = q.get('t');
if (code && code.length >= 20) LS.s('eco-tavolo', code);
else code = LS.g('eco-tavolo');
let dev = LS.g('eco-dev');
if (!dev) {
  dev = Math.random().toString(36).slice(2, 12);
  LS.s('eco-dev', dev);
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
// lo schermo resta acceso finché l'app è aperta
let wl = null;
const wake = async () => {
  try {
    if ('wakeLock' in navigator && document.visibilityState === 'visible' && !wl) {
      wl = await navigator.wakeLock.request('screen');
      wl.addEventListener('release', () => {
        wl = null;
      });
    }
  } catch (e) {}
};
wake();
document.addEventListener('visibilitychange', wake);
addEventListener('pointerdown', wake, {passive: true});

export const table = code;
// ---- i comandi per una scheda (PF, stress, effetti) stanno in fila in cmd/{pg}.q: se il telefono è spento o senza rete li trova tutti
// quando torna, non solo l'ultimo. I campi fuori dalla fila servono ai telefoni con una versione vecchia dell'app
const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export function sendCmd(F, db, id, c) {
  const k = newId(),
    o = Object.assign({at: Date.now(), k}, c);
  for (const x in o) if (o[x] === undefined) delete o[x];
  return [
    o,
    F.setDoc(
      F.doc(db, 'tavoli', code, 'cmd', id),
      {
        q: {[k]: o},
        op: o.op,
        t: o.t || '',
        n: o.n || 0,
        why: o.why || '',
        hd: o.hd || 0,
        stress: o.op === 'stress' ? o.stress : null,
        at: o.at,
        k
      },
      {merge: true}
    )
  ];
}
const CMDTTL = 12 * 3600e3;
export const waiting = (c, op) =>
  Object.values((c && c.q) || {})
    .filter(x => x && x.op === op && Date.now() - (x.at || 0) < CMDTTL)
    .sort((a, b) => a.at - b.at);
// una ricarica chiesta dal master vale una volta sola, anche se l'orologio di questo dispositivo non va d'accordo col suo
export function reloadOnce(at) {
  if (!at) return false;
  const K = 'eco-rl';
  if (LS.g(K) === String(at)) return false;
  const fresh = Math.abs(Date.now() - at) < 10 * 60e3;
  LS.s(K, String(at));
  if (!fresh || LS.g(K) !== String(at)) return false;
  location.reload();
  return true;
}
// ---- la versione: le pagine sanno quale stanno usando e propongono l'aggiornamento quando ne esce una nuova
export const APPV = '__APPV__';
const BOOT = Date.now();
let LATEST = APPV;
export const latestV = () => LATEST;
const STANDALONE = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
export function devInfo() {
  const u = navigator.userAgent,
    b = navigator.brave
      ? 'Brave'
      : /SamsungBrowser/.test(u)
        ? 'Samsung Internet'
        : /Firefox|FxiOS/.test(u)
          ? 'Firefox'
          : /EdgA?\//.test(u)
            ? 'Edge'
            : /OPR\/|Opera/.test(u)
              ? 'Opera'
              : /CriOS|Chrome\//.test(u)
                ? 'Chrome'
                : /Safari\//.test(u)
                  ? 'Safari'
                  : 'Browser';
  const os =
    /iPad/.test(u) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      ? 'iPad'
      : /iPhone/.test(u)
        ? 'iPhone'
        : /Android/.test(u)
          ? 'Android'
          : /Windows/.test(u)
            ? 'Windows'
            : /Mac OS/.test(u)
              ? 'Mac'
              : /Linux/.test(u)
                ? 'Linux'
                : '';
  return {b, os, app: STANDALONE(), v: APPV, at: Date.now()};
}
export const devTxt = c => (c ? [c.b, c.os].filter(Boolean).join(' · ') + (c.app ? ' · app installata' : '') : '');
// prima di ricaricare si aspetta che le ultime modifiche siano arrivate, al massimo quattro secondi
export async function update() {
  const go = () => location.reload();
  for (let i = 0; i < 20 && window.__ecoPend && window.__ecoPend(); i++) await new Promise(r => setTimeout(r, 200));
  try {
    navigator.serviceWorker && navigator.serviceWorker.getRegistration
      ? navigator.serviceWorker
          .getRegistration()
          .then(r => r && r.update())
          .catch(() => {})
          .finally(go)
      : go();
  } catch (e) {
    go();
  }
}
let updEl = null;
function updBar() {
  if (updEl) return;
  const st = document.createElement('style');
  st.textContent = /* css */ `
#updbar {
  position: fixed;
  left: 50%;
  bottom: max(14px, env(safe-area-inset-bottom));
  transform: translateX(-50%);
  z-index: 96;
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: calc(100% - 20px);
  padding: 10px 10px 10px 20px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/16px round;
  color: #efe5d1;
  font:
    600 14px/1.25 system-ui,
    sans-serif;
  filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.6));
}
#updbar button {
  flex: none;
  font:
    700 14px system-ui,
    sans-serif;
  color: #231806;
  background: none;
  border: 1px solid transparent;
  border-image: url(arte/dorea-acceso.webp) 42 fill/12px round;
  padding: 10px 16px;
  cursor: pointer;
}
`;
  document.head.appendChild(st);
  updEl = document.createElement('div');
  updEl.id = 'updbar';
  updEl.setAttribute('role', 'status');
  updEl.innerHTML = '<span>C’è una versione nuova dell’app</span><button type="button">Aggiorna</button>';
  updEl.querySelector('button').addEventListener('click', update);
  document.body.appendChild(updEl);
}
// quando si può, l'app si aggiorna da sola: appena aperta, o quando si riprende in mano dopo averla lasciata. Mai mentre si scrive, si sale di livello
// o si gioca sul tablet (lì decide la pagina, con __ecoAgg), e una volta sola per versione; negli altri casi compare «Aggiorna»
let hidAt = 0,
  back = 0;
function canAuto() {
  if (window.__ecoPend && window.__ecoPend()) return false;
  const a = document.activeElement;
  if (a && a.matches && a.matches('textarea,select,input:not([type=button])') && a.value) return false;
  if (document.querySelector('#lvup,#dv,#dia:not([hidden]) textarea')) return false;
  if (Date.now() - BOOT < 15000) return true;
  return typeof window.__ecoAgg === 'function' ? !!window.__ecoAgg() : !!back && Date.now() - back < 15000;
}
function newVer() {
  const K = 'eco-auto';
  let was = '';
  try {
    was = sessionStorage.getItem(K);
  } catch (e) {}
  if (was !== LATEST && canAuto()) {
    try {
      sessionStorage.setItem(K, LATEST);
    } catch (e) {
      updBar();
      return;
    }
    update();
    return;
  }
  updBar();
}
async function checkVer() {
  if (!/^[0-9a-f]{10}$/.test(APPV)) return;
  try {
    const r = await fetch(`versione.json?x=${Date.now()}`, {cache: 'no-store'});
    if (!r.ok) return;
    const j = await r.json();
    if (j && j.v) {
      LATEST = j.v;
      if (j.v !== APPV) newVer();
    }
  } catch (e) {}
}
setTimeout(checkVer, 1500);
setInterval(checkVer, 180000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    hidAt = Date.now();
    return;
  }
  back = hidAt && Date.now() - hidAt > 60000 ? Date.now() : 0;
  checkVer();
});
// ---- il collegamento al tavolo: si sa sempre se c'è, e se manca si riprova da soli
export const NET = {
  st: code ? 'wait' : 'none',
  since: Date.now(),
  F: null,
  db: null,
  ls: new Set(),
  set(st) {
    if (st === this.st) return;
    this.st = st;
    this.since = Date.now();
    this.ls.forEach(f => {
      try {
        f(st);
      } catch (e) {}
    });
  },
  on(f) {
    this.ls.add(f);
    f(this.st);
  },
  // una scrittura che il server non conferma entro 15 secondi vuol dire che il tavolo non ci sente
  track(p) {
    if (!p) return p;
    let done = false;
    const t = setTimeout(() => {
      if (!done) this.set('off');
    }, 15000);
    return p.then(
      r => {
        done = true;
        clearTimeout(t);
        this.set('ok');
        return r;
      },
      e => {
        done = true;
        clearTimeout(t);
        this.set('off');
        throw e;
      }
    );
  },
  async retry() {
    if (!this.F || !this.db) {
      location.reload();
      return;
    }
    this.set('wait');
    try {
      await this.F.disableNetwork(this.db);
      await this.F.enableNetwork(this.db);
    } catch (e) {}
    setTimeout(() => {
      if (this.st !== 'ok') this.set('off');
    }, 12000);
  }
};
const BRAVE = !!navigator.brave;
const IOSDEV = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// entrare al tavolo dal link del master o dal suo codice, anche incollati a mano
export function join() {
  const v = prompt('Incolla il link del tavolo che ti ha mandato il master (o il codice):');
  if (!v) return;
  let c = String(v).trim();
  const m = c.match(/[?&]t=([A-Za-z0-9_-]{20,})/);
  if (m) c = m[1];
  if (!/^[A-Za-z0-9_-]{20,}$/.test(c)) {
    alert('Non riconosco questo link: copialo intero dal messaggio del master.');
    return;
  }
  LS.s('eco-tavolo', c);
  const u = new URL(location.href);
  u.searchParams.set('t', c);
  location.replace(u.toString());
}
// installare l'app: su Android il browser lo chiede da sé, su iPhone e iPad si fa da Condividi
let instEv = null;
addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  instEv = e;
  dispatchEvent(new Event('eco-inst'));
});
const INST = {
  standalone: () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
  can: () => !!instEv,
  async go() {
    if (!instEv) return false;
    const e = instEv;
    instEv = null;
    e.prompt();
    try {
      const r = await e.userChoice;
      return r && r.outcome === 'accepted';
    } catch (x) {
      return false;
    }
  }
};
export const ready = (async () => {
  if (!cfg || !cfg.apiKey || !code || code.length < 20) return null;
  const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
  const F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
  const app = A.initializeApp(cfg);
  let db;
  // tutto in memoria: la copia nel database del browser si inceppa su Safari, su Brave e quando l'app installata e il browser sono aperti insieme.
  // Il collegamento prova da solo la strada lenta (long polling) se la rete o il browser bloccano quella veloce
  try {
    db = F.initializeFirestore(app, {localCache: F.memoryLocalCache(), experimentalAutoDetectLongPolling: true});
  } catch (e) {
    db = F.getFirestore(app);
  }
  NET.F = F;
  NET.db = db;
  // sulla pagina del master le modifiche in sospeso si conservano sul dispositivo e «in linea» dice la verità; altrove si annotano solo gli errori
  const M = !!window.ECO_MASTER;
  return {F: sorveglia(F, {db, table: code, net: M ? NET : null, tieni: M}), db, code, dev};
})().catch(e => {
  console.warn('tavolo', e);
  return null;
});

if (!window.__eco) ascoltaErrori();
// una scheda: invia il proprio stato, ascolta il master, mostra il gruppo; cronache, Codex e messaggi stanno nel diario
const E = window.__eco;
if (E && E.id) {
  const META = window.ECO_PG || [],
    metaOf = id => META.find(p => p.id === id) || {id, short: id, thumb: 'none'};
  const esc = E.esc;
  const grp = {};
  window.__ecoGrp = () => grp;
  E.ACT.posto = () => {
    location.href = 'index.html' + (code ? `?t=${encodeURIComponent(code)}` : '') + '#scegli';
  };
  const st = document.createElement('style');
  st.textContent = /* css */ `
#grp .gmr {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 8px;
  margin: 2px 0;
}
#grp .gm {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  min-width: 0;
}
/* il volto dentro un anello che si consuma con i punti ferita */
#grp .gt {
  position: relative;
  width: 62px;
  height: 62px;
  border-radius: 50%;
  background: conic-gradient(from 0deg, var(--gc) calc(var(--gp) * 1%), rgba(0, 0, 0, 0.62) 0);
  box-shadow:
    0 0 0 1px rgba(0, 0, 0, 0.7),
    0 0 0 2px var(--line),
    0 4px 10px rgba(0, 0, 0, 0.5);
  transition: --gp 0.4s;
}
#grp .gt::before {
  content: '';
  position: absolute;
  inset: 4px;
  border-radius: 50%;
  background: var(--s2) var(--gt) center 12% / cover;
  box-shadow:
    0 0 0 1.5px rgba(0, 0, 0, 0.85),
    inset 0 0 8px rgba(0, 0, 0, 0.55);
}
#grp .gn {
  font-weight: 700;
  font-size: 15px;
  line-height: 1.15;
  margin-top: 7px;
}
#grp .gh {
  font-size: 14.5px;
  line-height: 1.25;
  color: var(--ink);
  font-variant-numeric: tabular-nums;
}
#grp .gh small {
  font-size: 12.5px;
  color: var(--muted);
}
#grp .gh em {
  font-style: normal;
  color: var(--accent);
  font-size: 12.5px;
  margin-left: 3px;
}
#grp .gc {
  font-size: 12px;
  line-height: 1.25;
  color: var(--danger);
}
#grp .down .gt::before {
  filter: grayscale(1) brightness(0.55);
}
#grp .down .gn {
  color: var(--danger);
}
#grp .away {
  opacity: 0.6;
}
`;
  document.head.appendChild(st);
  function grpHTML() {
    const rows = META.filter(p => p.id !== E.id)
      .map(p => {
        const g = grp[p.id],
          s = g && g.sum;
        if (!s) return '';
        const hp = Math.max(0, s.hp | 0),
          pct = Math.max(0, Math.min(100, (100 * hp) / s.hpM)),
          col = pct > 50 ? 'var(--good)' : pct > 25 ? 'var(--accent)' : 'var(--danger)',
          down = s.hp <= 0;
        const t = [];
        if (down) t.push(s.ds && s.ds[1] >= 3 ? 'Morto' : s.stable ? 'Stabile' : 'A terra');
        (s.cond || []).forEach(c => t.push(c));
        if (s.exh) t.push(`Indebolimento ${s.exh}`);
        if (s.fear) t.push(s.fearN);
        const away = !(g.seen && Date.now() - g.seen < 20 * 60e3);
        return (
          '<div class="gm' +
          (down ? ' down' : '') +
          (away ? ' away' : '') +
          `"><i class="gt" style="--gp:${pct.toFixed(1)};--gc:${col};--gt:url(${p.thumb})"></i><span class="gn">${esc(p.short)}</span><span class="gh">${hp}<small> / ${s.hpM}</small>` +
          (s.thp ? `<em>+${s.thp}</em>` : '') +
          ` <small>· CA ${s.ac}</small></span>` +
          (t.length ? `<span class="gc">${esc(t.join(' · '))}</span>` : '') +
          '</div>'
        );
      })
      .join('');
    return rows ? E.card('Il gruppo', `<div class="gmr">${rows}</div>`, {id: 'grp'}) : '';
  }
  const sOn = () => LS.g('eco-suoni') === '1';
  const netTxt = () =>
    ({
      ok: '<span style="color:var(--good)">●</span> Collegato al tavolo',
      wait: '<span style="color:var(--muted)">●</span> Mi collego al tavolo…',
      off: '<span style="color:var(--danger)">●</span> Non collegato al tavolo',
      none: '<span style="color:var(--danger)">●</span> Nessun tavolo: apri il link del master'
    })[NET.st] || '';
  const instHTML = () =>
    INST.standalone()
      ? ''
      : INST.can()
        ? '<button class="btn" data-a="installa" style="grid-column:1/-1">Installa l’app</button>'
        : IOSDEV
          ? '<button class="btn" data-a="installa" style="grid-column:1/-1">Come installare l’app</button>'
          : '';
  const netHTML = () =>
    `<p class="note" style="margin:0 0 10px;display:flex;align-items:center;gap:8px;flex-wrap:wrap">${netTxt()}` +
    (NET.st === 'off'
      ? ' <button class="btn" data-a="ricollega" style="margin-left:auto">Ricollega</button>'
      : NET.st === 'none'
        ? ' <button class="btn" data-a="entra" style="margin-left:auto">Entra al tavolo</button>'
        : '') +
    '</p>';
  const postoHTML = () =>
    E.card(
      'Il tavolo',
      `${netHTML()}<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><button class="btn" data-a="diario" data-v="">Diario</button><button class="btn" data-a="posto">Cambia posto</button><button class="btn" data-a="suoni">` +
        (sOn() ? 'Suoni accesi' : 'Suoni spenti') +
        '</button><button class="btn" data-a="animazioni">' +
        {all: 'Animazioni: tutte', crit: 'Animazioni: 20 e 1', off: 'Animazioni spente'}[fxM()] +
        `</button><button class="btn" data-a="grafica" style="grid-column:1/-1">Grafica: ${Gra.nome()}</button>` +
        (fxM() === 'all' ? `<button class="btn" data-a="dadi3d" style="grid-column:1/-1">Dadi che rotolano: ${d3Txt()}</button>` : '') +
        `${instHTML()}</div>`,
      {id: 'posto'}
    );
  // i suoni del telefono: spenti finché non li accendi tu, e valgono solo su questo dispositivo
  // le animazioni dei momenti: tutte, solo i 20 e gli 1 naturali, nessuna; anche questo vale solo su questo dispositivo
  const fxM = () => {
    const v = LS.g('eco-fx');
    return v === 'crit' || v === 'off' ? v : 'all';
  };
  // quanto è ricca la grafica, sulla scheda e nel 3D: automatica, più bella, più fluida
  E.ACT.grafica = () => {
    Gra.seguente();
    place('posto', postoHTML(), sec('storia'), 'end');
  };
  E.ACT.animazioni = () => {
    const n = {all: 'crit', crit: 'off', off: 'all'}[fxM()];
    LS.s('eco-fx', n);
    if (n === 'all') d3Su();
    place('posto', postoHTML(), sec('storia'), 'end');
  };
  // i dadi 3D sulla scheda: accesi, spenti a mano ('0') o spenti da soli perché il dispositivo non ce la fa ('l'); '2' li accende comunque
  const D3K = 'eco-dadi3d',
    d3P = () => LS.g(D3K),
    d3Deb = () => Gra.lieve() || matchMedia('(prefers-reduced-motion:reduce)').matches,
    d3Si = () => d3P() === '2' || (!d3P() && !d3Deb());
  const d3Txt = () => (d3Si() ? (window.__ecoD3no ? 'no, manca la grafica 3D' : 'sì') : d3P() === 'l' ? 'no, qui vanno a scatti' : 'no');
  const d3Su = () =>
    d3Si() && fxM() === 'all'
      ? import('./dadipg.js')
          .then(m => m.start({E, LS, K: D3K, cambia: () => place('posto', postoHTML(), sec('storia'), 'end')}))
          .catch(e => console.warn('dadi', e))
      : Promise.resolve();
  E.ACT.dadi3d = () => {
    const on = !d3Si();
    LS.s(D3K, on ? '2' : '0');
    if (!on) window.__ecoDadi = null;
    d3Su().then(() => {
      place('posto', postoHTML(), sec('storia'), 'end');
      if (on && window.__ecoDadi) window.__ecoDadi('20:20', E.id);
    });
  };
  // si preparano quando la scheda è già ferma e usabile: non rallentano l'apertura
  setTimeout(() => (window.requestIdleCallback || (f => setTimeout(f, 300)))(d3Su, {timeout: 4000}), window.__dadiAnche ? 300 : 2600);
  E.ACT.suoni = () => {
    const on = !sOn();
    LS.s('eco-suoni', on ? '1' : '0');
    place('posto', postoHTML(), sec('storia'), 'end');
    if (on)
      import('./suoni.js')
        .then(m => {
          m.ac();
          setTimeout(() => m.sfx('dado'), 60);
        })
        .catch(() => {});
  };
  function place(id, html, sec, where) {
    const el = document.getElementById(id);
    if (el) {
      if (html) el.outerHTML = html;
      else el.remove();
      return;
    }
    if (!html || !sec) return;
    if (where[0] === '.') {
      const f = sec.querySelector(where) || sec.querySelector('.card');
      if (f) {
        f.insertAdjacentHTML('afterend', html);
        return;
      }
    }
    // «Azzera la scheda» resta l'ultima cosa della pagina
    const u = where === 'end' && sec.querySelector(':scope>[data-a=reset]');
    if (u) {
      u.insertAdjacentHTML('beforebegin', html);
      return;
    }
    sec.insertAdjacentHTML(where === 'top' ? 'afterbegin' : 'beforeend', html);
  }
  E.ACT.ricollega = () => NET.retry();
  E.ACT.entra = () => join();
  E.ACT.installa = () => {
    if (INST.can()) {
      INST.go().then(ok => {
        if (ok) E.say({rows: [{big: '', l: 'App installata', s: 'la trovi tra le app del telefono'}], ms: 4000});
        place('posto', postoHTML(), sec('storia'), 'end');
      });
      return;
    }
    E.say({
      rows: [
        {
          big: '',
          l: 'Installare l’app',
          s: 'Tocca Condividi in Safari (il quadrato con la freccia), poi «Aggiungi alla schermata Home». Se l’app appena installata non si collega, toccane «Entra al tavolo» e incolla una volta il link del master.'
        }
      ],
      ms: 15000
    });
  };
  addEventListener('eco-inst', () => place('posto', postoHTML(), sec('storia'), 'end'));
  const pst = document.createElement('style');
  pst.textContent = /* css */ `
#netpill {
  position: fixed;
  left: 50%;
  top: max(10px, env(safe-area-inset-top));
  transform: translateX(-50%);
  z-index: 95;
  display: flex;
  align-items: center;
  gap: 10px;
  max-width: calc(100% - 20px);
  padding: 8px 8px 8px 14px;
  border-radius: 14px;
  background: rgba(40, 12, 12, 0.94);
  border: 1px solid rgba(255, 140, 120, 0.5);
  color: #fff;
  font:
    600 14px/1.25 system-ui,
    sans-serif;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
}
#netpill small {
  display: block;
  font-weight: 400;
  font-size: 12px;
  opacity: 0.85;
}
#netpill button {
  flex: none;
  font:
    700 13.5px system-ui,
    sans-serif;
  color: #2a0d0a;
  background: #ffb4a6;
  border: 0;
  border-radius: 10px;
  padding: 8px 12px;
  cursor: pointer;
}
#netpill.ok {
  background: rgba(14, 40, 20, 0.94);
  border-color: rgba(140, 220, 150, 0.5);
}
#netpill[hidden] {
  display: none;
}
`;
  document.head.appendChild(pst);
  const pill = document.createElement('div');
  pill.id = 'netpill';
  pill.setAttribute('role', 'status');
  pill.hidden = true;
  document.body.appendChild(pill);
  let pillT = 0,
    wasOff = false,
    autoT = 0;
  pill.addEventListener('click', e => {
    if (e.target.closest('[data-np=retry]')) NET.retry();
    if (e.target.closest('[data-np=join]')) join();
  });
  const watchNet = () =>
    NET.on(st => {
      clearTimeout(pillT);
      place('posto', postoHTML(), sec('storia'), 'end');
      if (st === 'none') {
        pill.className = '';
        pill.innerHTML =
          '<div>Non sei collegato a nessun tavolo<small>Apri il link del master, inquadra il QR sullo schermo del tavolo o incolla il link qui</small></div><button data-np="join">Entra</button>';
        pill.hidden = false;
        return;
      }
      if (st === 'off') {
        wasOff = true; // si riprova da soli: subito una volta, poi ogni 45 secondi finché il telefono è in mano
        clearInterval(autoT);
        autoT = setInterval(() => {
          if (NET.st === 'off' && !document.hidden) NET.retry();
        }, 45000);
        pillT = setTimeout(() => {
          if (NET.st !== 'off') return;
          pill.className = '';
          pill.innerHTML =
            '<div>Non collegato al tavolo<small>' +
            (BRAVE
              ? 'Su Brave: tocca il leone e spegni gli Scudi per questo sito, poi «Ricollega».'
              : navigator.onLine
                ? 'La scheda funziona lo stesso: il master ti rivede appena torni in linea.'
                : 'Il telefono è senza rete.') +
            '</small></div><button data-np="retry">Ricollega</button>';
          pill.hidden = false;
        }, 2500);
        return;
      }
      clearInterval(autoT);
      if (st === 'ok' && wasOff) {
        wasOff = false;
        pill.className = 'ok';
        pill.innerHTML = '<div>Di nuovo collegato al tavolo</div>';
        pill.hidden = false;
        pillT = setTimeout(() => {
          pill.hidden = true;
        }, 2500);
        return;
      }
      if (st === 'ok') pill.hidden = true;
    });
  window.__ecoExtra = (t, sec) => {
    if (t === 'scontro') place('grp', grpHTML(), sec, '.atks');
    if (t === 'storia') place('posto', postoHTML(), sec, 'end');
  };
  // il diario (cronache, Codex, messaggi) è pronto subito, i contenuti arrivano quando il tavolo è collegato
  if (code)
    import('./diario.js')
      .then(m => m.start({E, LS, code, ready}))
      .catch(e => guasto(`Non si è caricato: diario (${String((e && e.message) || e).slice(0, 100)})`, 'diario'));
  if (code)
    import('./inventario.js')
      .then(m => m.giocatore({E, LS, code, ready}))
      .catch(e => guasto(`Non si è caricato: inventario (${String((e && e.message) || e).slice(0, 100)})`, 'inventario'));
  if (code)
    import('./scena.js')
      .then(m => m.giocatore({E, LS, code, ready}))
      .catch(e => guasto(`Non si è caricato: scena (${String((e && e.message) || e).slice(0, 100)})`, 'scena'));
  if (code)
    import('./biblioteca.js')
      .then(m => m.giocatore({E, LS, code, ready}))
      .catch(e => guasto(`Non si è caricato: biblioteca (${String((e && e.message) || e).slice(0, 100)})`, 'biblioteca'));
  if (code)
    import('./mappa.js')
      .then(m => m.giocatore({E, LS, code, ready}))
      .catch(e => guasto(`Non si è caricato: mappa (${String((e && e.message) || e).slice(0, 100)})`, 'mappa'));
  E.refresh();
  try {
    if (sessionStorage.getItem('eco-scelto') === E.id) {
      sessionStorage.removeItem('eco-scelto');
      setTimeout(
        () =>
          E.say({
            rows: [{big: '', l: esc(metaOf(E.id).name || E.id), s: 'il tuo posto al tavolo'}],
            btns: [{t: 'Cambia posto', a: 'posto'}],
            ms: 7000
          }),
        500
      );
    }
  } catch (e) {}
  const sec = t => (E.S().tab === t ? document.getElementById(`s-${t}`) : null);
  watchNet();
  ready.then(x => {
    if (!x) {
      if (code) NET.set('off');
      return;
    }
    const {F, db} = x;
    const ref = F.doc(db, 'tavoli', code, 'pg', E.id),
      cref = F.doc(db, 'tavoli', code, 'cmd', E.id);
    const MK = `eco-sync-${E.id}`,
      CK = `eco-cmd-${E.id}`,
      TK = `eco-mod-${E.id}`;
    let meta = {};
    try {
      meta = JSON.parse(LS.g(MK) || '{}') || {};
    } catch (e) {}
    const J = () => JSON.stringify(E.state());
    const keep = () => LS.s(MK, JSON.stringify(meta));
    // i comandi già eseguiti (gli ultimi quaranta), condivisi tra i dispositivi dello stesso giocatore
    const doneK = () => (LS.g(CK) || '').split(' ').filter(Boolean),
      addK = ks => LS.s(CK, [...new Set(doneK().concat(ks))].slice(-40).join(' '));
    let first = true,
      tm = 0,
      lastJ = J();
    // meta.j è l'ultimo stato mandato, meta.ok dice se il server l'ha confermato: se l'app si chiude prima, alla riapertura si rimanda
    function push() {
      clearTimeout(tm);
      if (first) return;
      const j = J();
      if (j === meta.j && meta.ok !== 0) return;
      const at = Date.now();
      meta = {j, at, ok: 0};
      keep();
      NET.track(F.setDoc(ref, {state: j, sum: E.sum(), dev, at, seen: at, ck: LS.g(CK) || ''}, {merge: true}))
        .then(() => {
          if (meta.j === j) {
            meta.ok = 1;
            keep();
          }
        })
        .catch(e => console.warn('tavolo', e));
    }
    window.__ecoPush = () => {
      const j = J();
      if (j !== lastJ) {
        lastJ = j;
        LS.s(TK, String(Date.now()));
      }
      clearTimeout(tm);
      tm = setTimeout(push, 700);
    };
    // telefono che si blocca o app che va in secondo piano: si manda subito, senza aspettare
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) push();
    });
    addEventListener('pagehide', () => push());
    const seen = () => {
      if (!first && !document.hidden) NET.track(F.setDoc(ref, {seen: Date.now()}, {merge: true})).catch(() => {});
    };
    setInterval(seen, 60000);
    document.addEventListener('visibilitychange', seen);
    // al ritorno sull'app (telefono sbloccato, app riaperta) si ricontrolla subito il collegamento
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && NET.st === 'off') NET.retry();
    });
    addEventListener('online', () => {
      if (NET.st !== 'ok') NET.retry();
    });
    setTimeout(() => {
      if (first) NET.set('off');
    }, 15000);
    F.onSnapshot(
      ref,
      {includeMetadataChanges: true},
      s => {
        if (!s.metadata.fromCache && !s.metadata.hasPendingWrites) NET.set('ok');
        if (s.metadata.hasPendingWrites || (s.metadata.fromCache && first)) return;
        const d = s.exists() ? s.data() : null;
        if (d && d.ck) addK(String(d.ck).split(' '));
        // lo stato scritto da un altro dispositivo dello stesso giocatore vince, se qui non c'è niente di nuovo da inviare
        // (cambi fatti qui e mai arrivati al tavolo: vince chi ha toccato la scheda per ultimo)
        const now = J(),
          unsent = !!meta.j && (now !== meta.j || meta.ok === 0);
        if (d && d.state && d.state === now) {
          if (meta.j !== now || meta.ok === 0) {
            meta = {j: now, at: d.at || 0, ok: 1};
            keep();
          }
        } else if (d && d.state && d.dev !== dev && d.state !== meta.j && (!unsent || (first && (d.at || 0) > (+LS.g(TK) || 0)))) {
          try {
            E.apply(JSON.parse(d.state));
          } catch (e) {}
          lastJ = J();
          meta = {j: lastJ, at: d.at || 0, ok: 1};
          keep();
        }
        // gli errori della scheda arrivano al master (Collegamenti), al massimo uno ogni mezzo minuto
        if (!window.__ecoErr) {
          let lastE = 0,
            nE = 0;
          window.__ecoErr = en => {
            nE++;
            const now = Date.now();
            if (now - lastE < 30000) return;
            lastE = now;
            F.setDoc(ref, {err: {m: en.m, w: en.w || '', n: nE, at: en.at, v: APPV}}, {merge: true}).catch(() => {});
          };
        }
        if (first) {
          first = false;
          if (J() === meta.j && meta.ok !== 0) {
            seen();
            // la scheda è la stessa ma il riassunto è di una versione vecchia dell'app: si rimanda solo quello
            const u = E.sum();
            if (d && d.sum && u.pv && d.sum.pv !== u.pv) NET.track(F.setDoc(ref, {sum: u}, {merge: true})).catch(() => {});
          } else push();
          NET.track(F.setDoc(ref, {cli: devInfo()}, {merge: true})).catch(() => {});
          F.onSnapshot(
            cref,
            c => {
              if (!c.exists()) return;
              const o = c.data();
              if (o.reload && reloadOnce(o.reload)) return;
              // tutti i comandi in attesa, dal più vecchio; quello fuori dalla fila arriva da una pagina del master non ancora aggiornata
              const did = new Set(doneK()),
                L = Object.keys(o.q || {}).map(k => Object.assign({}, o.q[k], {k}));
              if (o.k && !(o.q && o.q[o.k]) && !did.has(o.k))
                L.push({
                  k: o.k,
                  op: o.op || (typeof o.stress === 'number' ? 'stress' : ''),
                  t: o.t,
                  n: o.n,
                  why: o.why,
                  hd: o.hd,
                  stress: o.stress,
                  at: o.at,
                  old: 1
                });
              if (!L.length) return;
              const todo = L.filter(x => !did.has(x.k) && Date.now() - (x.at || 0) < CMDTTL).sort((a, b) => (a.at || 0) - (b.at || 0));
              addK(L.map(x => x.k));
              const said = [];
              todo.forEach(x => {
                const b = E.S().hp;
                if (x.op === 'hp' && E.hpCmd) {
                  E.hpCmd(x.t, +x.n, x.why || '', {hd: x.hd});
                  said.push({
                    big: (x.t === 'dmg' ? '−' : '+') + x.n,
                    sm: 1,
                    cls: x.t === 'dmg' ? 'lo' : 'ok',
                    l: x.t === 'dmg' ? 'Danno' : x.t === 'thp' ? 'Temporanei' : 'Cura',
                    s: `PF ${b} → ${E.S().hp}` + (x.why && x.why !== 'master' ? ` · ${esc(x.why)}` : '')
                  });
                } else if (x.op === 'stress' && typeof x.stress === 'number') E.setStress(x.stress);
                else if (x.op === 'fx' && E.fxCmd) E.fxCmd(x);
              });
              if (said.length > 1) E.say({rows: said.slice(-5), ms: 9000});
              push();
              const del = {};
              L.filter(x => !x.old).forEach(x => {
                del[x.k] = F.deleteField();
              });
              if (Object.keys(del).length) F.setDoc(cref, {q: del}, {merge: true}).catch(() => {});
            },
            () => {}
          );
          // la prova del tavolo: si conferma da soli di averla ricevuta, e il giocatore risponde «Ci sono»
          let appId = null;
          E.ACT.cisono = () => {
            if (appId) NET.track(F.setDoc(ref, {app: {id: appId, r: Date.now(), t: Date.now()}}, {merge: true})).catch(() => {});
            E.say({rows: [{big: '', l: 'Ci sei', s: 'il master lo sa'}], ms: 2500});
          };
          F.onSnapshot(
            F.doc(db, 'tavoli', code, 'stato', 'appello'),
            a => {
              const o = a.exists() ? a.data() : null;
              if (!o || !o.id || Date.now() - (o.at || 0) > 3 * 60e3 || o.id === appId) return;
              appId = o.id;
              NET.track(F.setDoc(ref, {app: {id: o.id, r: Date.now()}}, {merge: true})).catch(() => {});
              try {
                navigator.vibrate && navigator.vibrate([120, 80, 120]);
              } catch (x) {}
              E.say({
                rows: [{big: '', l: 'Il master chiede: ci sei?', s: 'tocca per rispondere'}],
                btns: [{t: 'Ci sono', a: 'cisono', cls: 'acc'}],
                ms: 60000
              });
            },
            () => {}
          );
        }
      },
      e => console.warn('tavolo', e)
    );
    import('./tavolo.js').then(m => m.start({F, db, code, dev, E, LS})).catch(e => console.warn('tavolo', e));
    F.onSnapshot(
      F.collection(db, 'tavoli', code, 'pg'),
      q => {
        q.docs.forEach(d => {
          if (d.id !== E.id) grp[d.id] = d.data();
        });
        place('grp', grpHTML(), sec('scontro'), '.atks');
        if (window.__cp) window.__cp.gruppo();
      },
      () => {}
    );
    // quando il master registra la sessione, tutti lo vedono
    let rg = null;
    const pill = () => {
      let p = document.getElementById('recpill');
      const on = !!(rg && rg.on && Date.now() - (rg.at || 0) < 10 * 60e3);
      if (!p) {
        if (!on) return;
        p = document.createElement('div');
        p.id = 'recpill';
        p.setAttribute('role', 'status');
        p.innerHTML = '<i></i>Si registra';
        p.title = 'Il master sta registrando la sessione';
        document.body.appendChild(p);
        const c = document.createElement('style');
        c.textContent = /* css */ `
#recpill {
  position: fixed;
  left: 10px;
  bottom: 64px;
  z-index: 80;
  display: flex;
  align-items: center;
  gap: 7px;
  font:
    600 12.5px/1 system-ui,
    sans-serif;
  color: #fff;
  background: rgba(110, 16, 16, 0.9);
  border: 1px solid rgba(255, 140, 120, 0.45);
  border-radius: 20px;
  padding: 5px 11px 5px 9px;
  pointer-events: none;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
}
#recpill i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ff6b5c;
  animation: recp 1.4s ease-in-out infinite;
}
@keyframes recp {
  50% {
    opacity: 0.3;
  }
}
@media (prefers-reduced-motion: reduce) {
  #recpill i {
    animation: none;
  }
}
#recpill[hidden] {
  display: none;
}
`;
        document.head.appendChild(c);
      }
      p.hidden = !on;
      posa();
    };
    // sopra la barra in basso, quella della scheda o quella del diario
    const posa = () => {
      const p = document.getElementById('recpill');
      if (!p || p.hidden) return;
      const d = document.getElementById('dia'),
        n = d && !d.hidden ? d.querySelector('.dn') : document.querySelector('nav');
      p.style.bottom = (n ? n.getBoundingClientRect().height : 0) + 10 + 'px';
    };
    addEventListener('click', () => setTimeout(posa, 80));
    addEventListener('resize', posa);
    // le regole della casa condivise dal master: le trovano la lente (engine.js) e il diario, alla voce Manuale
    F.onSnapshot(
      F.doc(db, 'tavoli', code, 'stato', 'regole'),
      d => {
        window.__casa = ((d.exists() && d.data().r) || [])
          .map(r => ({id: r.id, n: r.n, c: 'casa', a: r.a || '', b: r.b || '', x: r.x || []}))
          .sort((a, b) => alfa(a.n, b.n));
        if (window.__diaBib) window.__diaBib();
      },
      () => {}
    );
    F.onSnapshot(
      F.doc(db, 'tavoli', code, 'stato', 'reg'),
      d => {
        rg = d.exists() ? d.data() : null;
        pill();
      },
      () => {}
    );
    setInterval(pill, 60000);
  });
}
