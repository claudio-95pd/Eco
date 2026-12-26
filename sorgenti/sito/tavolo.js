// sulla scheda di un giocatore: tiri chiesti dal master, turni di combattimento, messaggi dal master (si leggono nel diario)
import {deviceKey, open, can} from './cripta.js';
import {sendCmd} from './sync.js';
import {classi} from './volti.js';
export function start({F, db, code, dev, E, LS}) {
  const esc = E.esc,
    me = E.id;
  const vib = p => {
    try {
      navigator.vibrate && navigator.vibrate(p);
    } catch (e) {}
  };
  // i suoni, se il giocatore li ha accesi (sync.js): sintetizzati al momento, niente da scaricare
  let SM = null;
  const snd = k => {
    if (LS.g('eco-suoni') !== '1') return;
    (SM || (SM = import('./suoni.js')))
      .then(m => {
        m.ac();
        m.sfx(k);
      })
      .catch(() => {});
  };
  window.__sfx = snd;
  if (LS.g('eco-suoni') === '1') (SM = import('./suoni.js')).then(m => m.unlockOnTouch()).catch(() => {});
  const ref = F.doc(db, 'tavoli', code, 'pg', me);
  // la chiave di questo dispositivo, perché il master possa scrivergli in riservato
  if (can)
    deviceKey()
      .then(kp => {
        const K = `eco-pk-${code}-${me}`;
        if (LS.g(K)) return;
        F.setDoc(ref, {pk: {[dev]: {k: kp.pub, at: Date.now()}}}, {merge: true})
          .then(() => LS.s(K, '1'))
          .catch(() => {});
      })
      .catch(() => {});

  const st = document.createElement('style');
  st.textContent = /* css */ `
#tv {
  position: fixed;
  left: 0;
  right: 0;
  z-index: 72;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 12px;
  pointer-events: none;
}
#tv .tvi {
  pointer-events: auto;
  max-width: 620px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px 14px 18px;
  border-radius: 4px;
  background:
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px;
  border: 1px solid transparent;
  border-image: var(--a-cornice) 114/34px/5px round;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.65);
  animation: tvin 0.35s cubic-bezier(0.2, 0.8, 0.2, 1);
}
#tv .tvi.turn {
  background:
    linear-gradient(90deg, color-mix(in srgb, var(--accent) 34%, transparent), transparent),
    var(--a-fondo) 0 0/256px;
  box-shadow:
    0 0 26px color-mix(in srgb, var(--accent) 45%, transparent),
    0 12px 30px rgba(0, 0, 0, 0.65);
}
#tv .tvi.soft {
  border-image: var(--a-tasto) 42 fill/14px round;
  background: none;
  padding: 11px 15px;
}
#tv .tvi.soft .tx b {
  font-size: 14.5px;
}
#tv .tx {
  flex: 1;
  min-width: 0;
}
#tv .tx b {
  display: block;
  font-size: 16px;
  line-height: 1.2;
}
#tv .tx small {
  display: block;
  color: var(--muted);
  font-size: 13px;
  margin-top: 2px;
}
#tv .turn .tx b {
  font-family: var(--display);
  font-size: 21px;
  color: var(--accent);
  letter-spacing: 0.02em;
}
#tv .tvi.hit {
  flex-wrap: wrap;
  box-shadow:
    0 0 28px color-mix(in srgb, var(--danger) 55%, transparent),
    0 12px 30px rgba(0, 0, 0, 0.65);
}
#tv .tvi.hit .tx b {
  color: var(--danger);
}
#tv .tvi.cure {
  box-shadow:
    0 0 28px color-mix(in srgb, var(--good) 45%, transparent),
    0 12px 30px rgba(0, 0, 0, 0.65);
}
#tv .tvi.cure .tx b {
  color: var(--good);
}
#tv .hitc {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  width: 100%;
}
#tv .hitc button {
  padding: 10px 13px;
  font-size: 14.5px;
  border-image-source: var(--a-tasto);
  color: var(--ink);
}
#tv .hitc button.sent {
  opacity: 0.45;
  text-decoration: line-through;
}
#tv .hitc button:has(.vo) {
  display: grid;
  grid-template-columns: auto 1fr;
  column-gap: 10px;
  align-items: center;
  text-align: left;
}
#tv .hitc button:has(.vo) small {
  grid-column: 2;
}
#tv .hitc .vo {
  grid-row: 1 / span 2;
  width: 38px;
  height: 38px;
  margin: -3px 0 -3px -5px;
  border-radius: 7px;
  background: center/cover;
  box-shadow: 0 0 0 1px var(--line);
}
#tv .hitc button small {
  display: block;
  font-size: 12.5px;
  font-weight: 400;
  color: var(--muted);
  margin-top: 1px;
}
#tv .hitc.pts {
  align-items: center;
}
#tv .hitc.pts span {
  font-size: 13px;
  color: var(--muted);
}
#tv .hitc.pts button {
  padding: 8px 13px;
  color: var(--muted);
}
#tv .hitc.pts button.on {
  color: var(--danger);
  font-weight: 700;
  box-shadow: inset 0 0 0 2px var(--danger);
}
#tv .hitc.bf button {
  color: var(--ink);
  padding: 9px 13px;
}
#tv .hitc.bf button.on {
  color: var(--good);
  box-shadow: inset 0 0 0 2px var(--good);
}
#tv .hitc button.half {
  color: var(--muted);
}
#tv .hitc button.half.on {
  color: var(--accent);
  box-shadow: inset 0 0 0 2px var(--accent);
}
#tv button {
  flex: none;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  padding: 11px 16px;
  border: 1px solid transparent;
  border-image: var(--a-acceso) 42 fill/13px round;
  background: none;
  color: var(--a-inchiostro);
  cursor: pointer;
}
#tv button.gh {
  border-image: none;
  border-radius: 4px;
  background: none;
  color: var(--muted);
  border-color: var(--line);
  font-weight: 400;
  padding: 10px 12px;
}
@keyframes tvin {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
#dv {
  position: fixed;
  inset: 0;
  z-index: 96;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: rgba(4, 5, 7, 0.72);
  animation: ciin 0.2s ease both;
}
#dv .dvp {
  width: 100%;
  max-width: 520px;
  position: relative;
  background:
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px;
  padding: 24px 16px calc(16px + env(safe-area-inset-bottom));
  box-shadow: 0 -18px 50px rgba(0, 0, 0, 0.6);
  animation: dvup 0.3s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
#dv .dvp::before {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: -6px;
  height: 12px;
  background: var(--a-listello) 50% 0/42px 12px repeat-x;
}
#dv h3 {
  margin: 0;
  font: 700 21px/1.2 var(--display);
  color: var(--accent);
}
#dv .dvs {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 14.5px;
  line-height: 1.4;
}
#dv .dvs b {
  color: var(--text, inherit);
}
#dv .dvm {
  margin: 10px 0 0;
  padding: 8px 11px;
  border-radius: 9px;
  border: 1px solid color-mix(in srgb, var(--accent) 45%, transparent);
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  font-size: 14px;
}
#dv .dvg {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 7px;
  margin: 14px 0 12px;
}
#dv .dvg button {
  text-align: center;
  font: 700 21px/1 var(--display);
  font-variant-numeric: tabular-nums;
  padding: 15px 0;
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/13px round;
  background: none;
  color: inherit;
  cursor: pointer;
}
#dv .dvg button:active {
  transform: scale(0.95);
}
#dv .dvg .n20 {
  color: #f3d98c;
  box-shadow: inset 0 0 0 2px rgba(227, 199, 122, 0.7);
}
#dv .dvg .n1 {
  color: #e98a7e;
  box-shadow: inset 0 0 0 2px rgba(226, 89, 74, 0.6);
}
#dv .dvx {
  display: block;
  width: 100%;
  font: inherit;
  font-size: 15px;
  padding: 11px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: none;
  color: var(--muted);
  cursor: pointer;
}
@keyframes dvup {
  from {
    transform: translateY(30px);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  #dv,
  #dv .dvp {
    animation: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  #tv .tvi {
    animation: none;
  }
}
#mview {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(0, 0, 0, 0.92);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
}
#mview img {
  max-width: 100%;
  max-height: 100%;
  border-radius: 6px;
}
#cutin {
  position: fixed;
  inset: 0;
  z-index: 97;
  overflow: hidden;
  cursor: pointer;
  background: rgba(5, 6, 8, 0.55);
  animation: ciin 0.25s ease both;
}
#cutin .cb {
  position: absolute;
  left: -10%;
  right: -10%;
  top: 30%;
  height: 40%;
  transform: skewY(-8deg);
  background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 85%, #000), color-mix(in srgb, var(--accent) 40%, #000));
  box-shadow:
    0 0 0 2px var(--accent),
    0 20px 60px rgba(0, 0, 0, 0.6);
  animation: cisweep 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
#cutin .cp {
  position: absolute;
  right: -4%;
  bottom: 22%;
  height: 62%;
  aspect-ratio: 2/3;
  background: center top/cover;
  -webkit-mask-image: radial-gradient(ellipse 62% 58% at 52% 40%, #000 52%, transparent 100%);
  mask-image: radial-gradient(ellipse 62% 58% at 52% 40%, #000 52%, transparent 100%);
  animation: ciface 0.6s 0.08s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
#cutin .ct {
  position: absolute;
  left: 7%;
  top: 38%;
  z-index: 1;
  color: var(--bg);
  animation: citx 0.5s 0.12s cubic-bezier(0.2, 0.8, 0.2, 1) both;
}
#cutin .ct b {
  display: block;
  font:
    700 clamp(40px, 12vw, 64px)/1 'Alegreya SC',
    Georgia,
    serif;
  letter-spacing: 0.01em;
}
#cutin .ct small {
  display: block;
  font-size: 17px;
  font-weight: 700;
  margin-top: 6px;
  opacity: 0.85;
}
#cutin.out {
  animation: ciout 0.35s ease both;
}
@keyframes ciin {
  from {
    opacity: 0;
  }
}
@keyframes ciout {
  to {
    opacity: 0;
  }
}
@keyframes cisweep {
  from {
    transform: skewY(-8deg) translateX(-100%);
  }
  to {
    transform: skewY(-8deg);
  }
}
@keyframes ciface {
  from {
    opacity: 0;
    transform: translateX(30%);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
@keyframes citx {
  from {
    opacity: 0;
    transform: translateX(-40px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}
#crit {
  position: fixed;
  inset: 0;
  z-index: 97;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  animation: crf 1.6s ease both;
}
#crit b {
  font:
    700 120px/1 'Alegreya SC',
    Georgia,
    serif;
  font-variant-numeric: tabular-nums;
}
#crit small {
  font-size: 20px;
  font-weight: 700;
  margin-top: 6px;
}
#crit.hi::before {
  content: '';
  position: absolute;
  width: min(110vw, 620px);
  aspect-ratio: 1;
  background: repeating-conic-gradient(from 0deg, rgba(227, 199, 122, 0) 0 9deg, rgba(227, 199, 122, 0.28) 9deg 12deg);
  -webkit-mask-image: radial-gradient(circle, #000 20%, transparent 68%);
  mask-image: radial-gradient(circle, #000 20%, transparent 68%);
  animation: crrot 1.6s linear both;
}
#crit.hi b {
  color: #f3d98c;
  text-shadow:
    0 0 24px rgba(243, 217, 140, 0.85),
    0 0 60px rgba(227, 199, 122, 0.55);
}
#crit.hi small {
  color: #f3d98c;
}
#crit.lo b {
  color: #e2594a;
  text-shadow: 0 0 18px rgba(0, 0, 0, 0.9);
  animation: crshake 0.45s 0.1s both;
}
#crit.lo small {
  color: #e98a7e;
}
@keyframes crf {
  0% {
    opacity: 0;
    transform: scale(0.7);
  }
  15% {
    opacity: 1;
    transform: scale(1.04);
  }
  25% {
    transform: none;
  }
  80% {
    opacity: 1;
  }
  100% {
    opacity: 0;
  }
}
@keyframes crrot {
  to {
    transform: rotate(40deg);
  }
}
@keyframes crshake {
  20% {
    transform: translateX(-8px) rotate(-3deg);
  }
  40% {
    transform: translateX(7px) rotate(2deg);
  }
  60% {
    transform: translateX(-4px);
  }
  80% {
    transform: translateX(2px);
  }
}
@media (prefers-reduced-motion: reduce) {
  #cutin,
  #cutin *,
  #crit,
  #crit *,
  #crit::before {
    animation: none !important;
  }
}
`;
  document.head.appendChild(st);
  let CP = null; // il campo di battaglia, quando il master ne mostra uno (campopg.js)
  const tv = document.createElement('div');
  tv.id = 'tv';
  document.body.appendChild(tv);
  const hd = document.querySelector('header');
  // sotto l'intestazione della scheda; a diario aperto, in basso sopra le sue sezioni
  const pos = () => {
    const d = document.getElementById('dia');
    const cm = CP && CP.testa();
    if (cm) {
      tv.style.bottom = '';
      tv.style.flexDirection = '';
      tv.style.top = `${cm.getBoundingClientRect().bottom + 8}px`;
    } else if (d && !d.hidden) {
      const n = d.querySelector('.dn');
      tv.style.top = 'auto';
      tv.style.bottom = (n ? n.getBoundingClientRect().height : 0) + 10 + 'px';
      tv.style.flexDirection = 'column-reverse';
    } else {
      tv.style.bottom = '';
      tv.style.flexDirection = '';
      tv.style.top = (hd ? hd.getBoundingClientRect().bottom : 0) + 8 + 'px';
    }
    document.documentElement.style.setProperty('--tvh', `${tv.offsetHeight || 0}px`);
  };
  window.__tvPos = pos;
  if (hd && window.ResizeObserver) new ResizeObserver(pos).observe(hd);
  addEventListener('resize', pos);
  pos();

  // --- il registro della serata: tiri, ferite, cure, incantesimi. Serve al riepilogo di fine serata
  const EK = `eco-ev-${code}-${me}`,
    eref = F.doc(db, 'tavoli', code, 'eventi', me);
  let EV = [],
    evT = 0;
  try {
    EV = JSON.parse(LS.g(EK) || '[]') || [];
  } catch (e) {}
  const evKey = x => `${x.t}|${x.e}`,
    trim = () => {
      const lim = Date.now() - 48 * 3600e3;
      EV = EV.filter(x => x && x.t > lim)
        .sort((a, b) => a.t - b.t)
        .slice(-500);
    };
  function logEv(o) {
    o.t = Date.now();
    EV.push(o);
    trim();
    LS.s(EK, JSON.stringify(EV));
    clearTimeout(evT);
    evT = setTimeout(() => F.setDoc(eref, {ev: EV, at: Date.now()}).catch(() => {}), 2500);
  }
  // un altro dispositivo dello stesso giocatore: i due registri si sommano
  F.onSnapshot(
    eref,
    d => {
      if (d.metadata.hasPendingWrites || !d.exists()) return;
      const R = d.data().ev || [],
        k = new Set(EV.map(evKey));
      let add = false;
      R.forEach(x => {
        if (x && !k.has(evKey(x))) {
          EV.push(x);
          add = true;
        }
      });
      if (add) {
        trim();
        LS.s(EK, JSON.stringify(EV));
      }
    },
    () => {}
  );
  function note(ev, d) {
    if (ev === 'roll') {
      const d20 = d.k !== 'raw' && d.k !== 'dmg' && d.k !== 'heal' && typeof d.nat === 'number';
      // un tiro corretto con vantaggio o svantaggio prende il posto di quello di prima
      if (d.re && d20) {
        for (let i = EV.length - 1; i >= 0 && i > EV.length - 8; i--)
          if (EV[i].e === 'd' && EV[i].l === String(d.label || '').slice(0, 60)) {
            EV.splice(i, 1);
            break;
          }
      }
      if (d20) logEv({e: 'd', k: String(d.k || ''), v: +d.total || 0, n: d.nat, l: String(d.label || '').slice(0, 60), dm: +d.dmg || 0});
      else if (d.k === 'dmg' || d.k === 'heal') logEv({e: 'x', k: d.k, v: +d.total || 0});
    } else if (ev === 'hp' && d.n) logEv({e: 'h', n: d.kind === 'dmg' ? -Math.abs(d.n) : Math.abs(d.n)});
    else if (ev === 'down') logEv({e: 'k'});
    else if (ev === 'cast') logEv({e: 'c', l: String(d.name || '').slice(0, 60), lv: d.lv | 0});
    else if (ev === 'rest') logEv({e: 'r', lg: d.long ? 1 : 0});
  }

  // --- tiri chiesti dal master
  let reqs = [],
    done = new Set(),
    pend = null,
    stato = null,
    nov = '',
    msgs = [],
    seenM = new Set(),
    hideM = new Set(),
    lvG = null,
    docs = [],
    seenD = new Set(),
    hideD = new Set();
  try {
    JSON.parse(LS.g(`eco-doc-${code}-${me}`) || '[]').forEach(x => seenD.add(x));
  } catch (e) {}
  try {
    JSON.parse(LS.g(`eco-ans-${code}`) || '[]').forEach(x => done.add(x));
  } catch (e) {}
  try {
    JSON.parse(LS.g(`eco-msg-${code}-${me}`) || '[]').forEach(x => seenM.add(x));
  } catch (e) {}
  const keepDone = () => LS.s(`eco-ans-${code}`, JSON.stringify([...done].slice(-80)));
  const keepSeen = () => LS.s(`eco-msg-${code}-${me}`, JSON.stringify([...seenM].slice(-200)));
  const AB = {};
  E.AB.forEach(a => {
    AB[a[0]] = a[1];
  });
  const what = r =>
    (r.t === 'save'
      ? `Tiro salvezza su ${AB[r.ab] || ''}`
      : r.t === 'skill'
        ? r.sk
        : r.t === 'check'
          ? `Prova di ${AB[r.ab] || ''}`
          : 'Iniziativa') + (r.why ? ` · ${r.why}` : '');
  // ogni tiro arriva allo schermo del tavolo; i 20 e gli 1 naturali hanno il loro momento
  const crit = n => {
    const o = document.getElementById('crit');
    if (o) o.remove();
    const c = document.createElement('div');
    c.id = 'crit';
    c.className = n === 20 ? 'hi' : 'lo';
    c.setAttribute('aria-hidden', 'true');
    c.innerHTML = `<b>${n}</b><small>` + (n === 20 ? '20 naturale' : '1 naturale') + '</small>';
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 1700);
    vib(n === 20 ? [30, 30, 30, 30, 140] : [180]);
  };
  window.__ecoOn = (ev, d) => {
    // coi dadi che rotolano (d.wait) quello che svela il risultato aspetta che si fermino
    const poi = f => (d.wait ? d.wait.then(f) : f());
    try {
      note(ev, d);
    } catch (e) {}
    if (ev === 'cast') snd('incantesimo');
    else if (ev === 'down') snd('crollo');
    else if (ev === 'rest' && !(Date.now() - (window.__ecoFalo || 0) < 8000)) snd(d.long ? 'notte' : 'fuoco');
    if (ev === 'level' || ev === 'lvlater') {
      draw();
      if (ev === 'level') F.setDoc(ref, {lv: {L: d.L, at: Date.now()}}, {merge: true}).catch(() => {});
    }
    // durante lo scontro un danno può andare dritto a un nemico: il giocatore sceglie chi, il master lo segna
    // (più raggi o più colpi: un danno per ciascuno, da dare a bersagli diversi; le punizioni si sommano da sole)
    if (
      ev === 'roll' &&
      stato &&
      stato.on &&
      ((d.k === 'atk' && d.dmg > 0) || d.k === 'dmg' || (d.k === 'raw' && !/^Dadi liberi/.test(String(d.label || '')))) &&
      foes().length
    )
      poi(() => {
        const ps = d.k === 'atk' && d.parts ? d.parts : [d.k === 'atk' ? d.dmg : d.total];
        hit = {
          p: ps.map((n, i) => ({n: n || 0, i, on: n != null, d: d.pd ? d.pd[i] || '' : ''})).filter(x => x.on),
          x: 0,
          l: String(d.label || ''),
          k: d.k,
          bm: d.beams,
          at: Date.now(),
          sent: [],
          half: false
        };
        setTimeout(draw, d.wait ? 350 : 800);
        clearTimeout(hitT);
        hitT = setTimeout(draw, 45000);
      });
    if (ev === 'atkup')
      poi(() => {
        if (!hit || hit.k !== 'atk' || hit.l !== d.label) return;
        hit.p.forEach(x => {
          if (d.parts[x.i] != null) x.n = d.parts[x.i];
          if (d.pd) x.d = d.pd[x.i] || '';
        });
        if (!hit.xs) {
          hit.x = d.extra || 0;
          hit.xd = d.xd || '';
        }
        hit.at = Date.now();
        clearTimeout(hitT);
        hitT = setTimeout(draw, 45000);
        setTimeout(draw, 60);
      });
    if (ev === 'roll' && d.k === 'heal' && d.total > 0 && mates().length)
      poi(() => cureOn({n: d.total, l: String(d.label || 'Cura'), multi: /di Massa/i.test(String(d.label || ''))}));
    if (ev === 'cast' && CP) {
      posa = CP.lanciato(d);
      clearTimeout(posaT);
      if (posa) {
        setTimeout(draw, 700);
        posaT = setTimeout(() => {
          posa = null;
          draw();
        }, 60000);
      }
    }
    if (ev === 'cast') {
      if (d.fx && BUFN[d.fx] && mates().length) buffOn(d);
      else if (d.conc) buff = null;
    }
    if (ev === 'conc' && d.name === 'Guida' && mates().length) {
      buffOn({fx: 'guide', name: 'Guida', lv: 0, base: 0, r: 10, conc: 1});
      buff.to = [];
    }
    if (ev === 'bufend') {
      d.to.forEach(v => bufSend(d, v, false));
      if (buff && buff.id === d.id) buff = null;
      setTimeout(draw, 60);
    }
    if (ev === 'res' && d.id === 'loh' && d.act === 'ally' && d.n > 0) cureOn({n: d.n, l: 'Imposizione delle Mani'});
    if (ev === 'res' && d.id === 'kit' && d.act === 'Cura' && d.roll > 0) poi(() => cureOn({n: d.roll, l: 'Kit del guaritore', hd: 1}));
    if (ev === 'res' && d.id === 'kit' && d.act === 'Stabilizza') cureOn({t: 'stab', l: 'Kit del guaritore'});
    if (ev === 'roll') {
      const d20 = d.k !== 'raw' && d.k !== 'dmg' && typeof d.nat === 'number';
      F.setDoc(
        ref,
        {
          tiro: {
            l: String(d.label || ''),
            v: d.fail ? '✕' : d.total,
            n: d20 ? d.nat : null,
            k: String(d.k || ''),
            at: Date.now(),
            re: d.re ? 1 : 0,
            d: String(d.dd || '').slice(0, 200)
          }
        },
        {merge: true}
      ).catch(() => {});
      if (d20 && (d.nat === 20 || d.nat === 1))
        poi(() => {
          if (!window.__ecoFX) setTimeout(() => crit(d.nat), 350);
          setTimeout(() => snd(d.nat === 20 ? 'critico' : 'fallimento'), d.real || d.wait ? 320 : 560);
        });
      if (!d.wait) snd('dado');
    }
    if (ev !== 'roll' || !pend || Date.now() - pend.t > 90000) return;
    // vale il primo tiro, o lo stesso tiro corretto con vantaggio e svantaggio; un altro tiro uguale più tardi non conta
    if (pend.l && (d.label !== pend.l || !d.re)) return;
    pend.l = d.label;
    F.setDoc(
      F.doc(db, 'tavoli', code, 'risposte', pend.id),
      {[me]: Object.assign({v: d.total, n: d.nat == null ? null : d.nat, at: Date.now()}, d.real ? {d: 1} : {}, d.fail ? {f: 1} : {})},
      {merge: true}
    ).catch(() => {});
    // tiro salvezza con danni: il telefono applica da sé il danno giusto, dopo aver lasciato vedere il tiro
    {
      const rq = reqs.find(x => x.id === pend.id);
      if (rq && rq.dmg && rq.dc && E.hpCmd) {
        const ok = !d.fail && d.total >= rq.dc,
          n = ok ? (rq.half ? Math.floor(rq.dmg / 2) : 0) : rq.dmg;
        // se il tiro viene corretto prima che il danno arrivi si riparte da capo; se è già arrivato si aggiusta la differenza
        const P = pend;
        clearTimeout(P.tm);
        P.tm = setTimeout(
          () => {
            const was = P.dn;
            P.dn = n;
            P.tm = 0;
            if (was == null) {
              if (n > 0) E.hpCmd('dmg', n, ok ? 'TS riuscito: metà danni' : 'TS fallito');
              else E.say({rows: [{big: '✓', cls: 'ok', l: 'Nessun danno', s: 'tiro salvezza riuscito'}], ms: 3500});
            } else if (n > was) E.hpCmd('dmg', n - was, 'TS fallito');
            else if (n < was) E.hpCmd('heal', was - n, 'TS riuscito');
          },
          d.fail ? 1600 : d.wait ? 5600 : 4200
        );
      }
    }
    done.add(pend.id);
    keepDone();
    draw();
  };
  // chi tira con l'app e chi preferisce i dadi veri: la scheda ricorda l'ultima scelta
  const DK = `eco-dadi-${code}-${me}`,
    realPref = () => LS.g(DK) === '1';
  E.ACT.tira = v => {
    const r = reqs.find(x => x.id === v);
    if (!r) return;
    LS.s(DK, '0');
    pend = {id: r.id, t: Date.now(), l: null};
    E.ask(r);
  };
  const shutDv = () => {
    const o = document.getElementById('dv');
    if (o) o.remove();
  };
  E.ACT.dadi = v => {
    const r = reqs.find(x => x.id === v);
    if (!r || !E.info) return;
    const i = E.info(r);
    if (!i) return;
    shutDv();
    if (i.fail) {
      pend = {id: r.id, t: Date.now(), l: null};
      E.ask(r);
      return;
    }
    const two = i.md === 'adv' ? 'tira due d20 e tocca il più alto' : i.md === 'dis' ? 'tira due d20 e tocca il più basso' : '';
    const c = document.createElement('div');
    c.id = 'dv';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', 'Il risultato dei dadi veri');
    c.innerHTML =
      `<div class="dvp"><h3>${esc(what(r))}</h3><p class="dvs">Tira il d20 sul tavolo e tocca il numero uscito: la scheda aggiunge <b>` +
      esc(E.sg ? E.sg(i.b) : String(i.b)) +
      '</b>' +
      (i.dice && i.dice.length ? ` e tira per te ${esc(i.dice.join(', '))}` : '') +
      '.</p>' +
      (two
        ? '<p class="dvm"><b>' +
          (i.md === 'adv' ? 'Vantaggio' : 'Svantaggio') +
          `</b>: ${two}` +
          (i.why ? ' <span style="opacity:.75">(' + esc(i.why.replace(/^(vantaggio|svantaggio): /, '')) + ')</span>' : '') +
          '</p>'
        : '') +
      '<div class="dvg">' +
      Array.from(
        {length: 20},
        (_, k) =>
          `<button type="button" data-a="dadon" data-v="${esc(r.id)}|${k + 1}"` +
          (k === 19 ? ' class="n20"' : k === 0 ? ' class="n1"' : '') +
          `>${k + 1}</button>`
      ).join('') +
      '</div>' +
      '<button type="button" class="dvx" data-a="dadix">Annulla</button></div>';
    c.addEventListener('click', e => {
      if (e.target === c) shutDv();
    });
    document.body.appendChild(c);
    vib(20);
  };
  E.ACT.dadix = () => shutDv();
  E.ACT.dadon = v => {
    const [id, n] = String(v).split('|'),
      r = reqs.find(x => x.id === id);
    shutDv();
    if (!r) return;
    LS.s(DK, '1');
    pend = {id: r.id, t: Date.now(), l: null};
    E.real(r, +n);
  };
  E.ACT.finturno = () => {
    if (!stato) return;
    F.setDoc(F.doc(db, 'tavoli', code, 'scontro', 'fine'), {pg: me, r: stato.round, t: stato.turn, at: Date.now()}).catch(() => {});
    stato = Object.assign({}, stato, {_sent: 1});
    draw();
  };
  E.ACT.leggi = v => {
    if (E.ACT.diario) E.ACT.diario(v ? `m:${v}` : 'msg');
  };
  E.ACT.chiudimsg = v => {
    hideM.add(v);
    draw();
  };
  // un incantesimo ad area si può posare sul campo: si vede chi c'è dentro prima di scatenarlo
  let posa = null,
    posaT = 0;
  E.ACT.posa = v => {
    const p = posa;
    posa = null;
    if (v && p && CP) CP.posa(p.a);
    draw();
  };
  E.ACT.colpomira = () => {
    if (hit && CP) {
      const n = hitN(hit);
      CP.mira(`${n} danni · ${hit.l}`, x => {
        const e = ((stato && stato.order) || []).find(y => y.id === x);
        if (e && e.st !== 'ko') E.ACT.colpo(x);
      });
    }
  };
  E.ACT.colpotutti = () => {
    const l = (CP && CP.dentro()) || [];
    if (hit && hit.k === 'dmg')
      foes()
        .filter(e => l.includes(e.id) && hit.sent.indexOf(e.id) < 0)
        .forEach(e => E.ACT.colpo(e.id));
  };
  let lastTurn = '',
    hit = null,
    hitT = 0,
    cure = null,
    cureT = 0;
  // le cure per un compagno: si tocca chi la riceve e arriva sul suo telefono
  const mates = () => (window.ECO_PG || []).filter(p => p.id !== me);
  const cureOn = c => {
    cure = Object.assign({sent: [], at: Date.now()}, c);
    setTimeout(draw, 700);
    clearTimeout(cureT);
    cureT = setTimeout(draw, 60000);
  };
  E.ACT.cura = v => {
    if (!cure) return;
    const c = cure,
      nm = pgName(v),
      my = pgName(me);
    sendCmd(F, db, v, {op: 'hp', t: c.t || 'heal', n: c.n || 1, why: `${c.l} da ${my}`, hd: c.hd ? 1 : undefined})[1].catch(() => {});
    c.sent.push(v);
    if (!c.multi) cure = null;
    draw();
    vib(25);
    E.say({
      rows: [
        {
          big: c.t === 'stab' ? '✚' : `+${c.n}` + (c.hd ? '+' : ''),
          cls: 'ok',
          l: nm,
          s:
            c.t === 'stab'
              ? 'torna a 1 punto ferita, se è a terra'
              : c.hd
                ? 'più i suoi Dadi Vita: lo calcola la sua scheda'
                : 'arriva sul suo telefono'
        }
      ],
      ms: 2800
    });
  };
  E.ACT.curax = () => {
    cure = null;
    draw();
  };
  // gli incantesimi di aiuto su un compagno: si tocca chi li riceve, la sua scheda accende l'effetto e lo spegne quando la concentrazione finisce
  const BUFN = {
    bless: (l, b) => 3 + l - b,
    aid: () => 3,
    sof: () => 1,
    hero: (l, b) => 1 + l - b,
    invis: (l, b) => 1 + l - b,
    guide: () => 1,
    sanct: () => 1
  };
  let buff = null,
    buffT = 0;
  const buffOn = d => {
    buff = {
      id: d.fx,
      name: d.name,
      lv: d.lv,
      r: d.r,
      conc: d.conc,
      n: Math.max(1, BUFN[d.fx](d.lv || 1, d.base || 1)),
      to: [me],
      at: Date.now()
    };
    setTimeout(draw, 700);
    clearTimeout(buffT);
    buffT = setTimeout(draw, 60000);
  };
  const bufSend = (b, v, on) =>
    sendCmd(F, db, v, {
      op: 'fx',
      id: b.id,
      on: on ? 1 : 0,
      lv: b.lv,
      r: b.r,
      why: on ? `da ${pgName(me)}` : `${pgName(me)} non lo mantiene più`,
      thp: on && b.id === 'hero' ? Math.max(1, E.D().m[E.cast] || 0) : undefined
    })[1].catch(() => {});
  E.ACT.buff = v => {
    const b = buff;
    if (!b) return;
    const set = (x, on) => {
      if (x === me) E.selfFx(b.id, on, b);
      else bufSend(b, x, on);
    };
    if (b.to.indexOf(v) >= 0) {
      b.to = b.to.filter(x => x !== v);
      set(v, false);
    } else {
      if (b.to.length >= b.n) {
        if (b.n > 1 && b.to.indexOf(me) < 0) {
          vib(80);
          return;
        }
        const out = b.to.indexOf(me) >= 0 ? me : b.to[0];
        b.to = b.to.filter(x => x !== out);
        set(out, false);
      }
      b.to.push(v);
      set(v, true);
    }
    const al = b.to.filter(x => x !== me);
    E.buf(al.length ? {id: b.id, name: b.name, conc: b.conc, to: al} : null);
    b.at = Date.now();
    vib(25);
    draw();
  };
  E.ACT.buffx = () => {
    buff = null;
    draw();
  };
  const volto = classi({
      F,
      D: (...p) => F.doc(db, 'tavoli', code, ...p),
      cambia: () => {
        if (stato && stato.on) draw();
      }
    }),
    faccina = n => {
      const v = volto(n);
      return v ? `<i class="vo ${v}"></i>` : '';
    };
  const foes = () => (stato && stato.on ? (stato.order || []).filter(e => e.id.startsWith('np:') && e.st !== 'ko') : []);
  const hitN = h => {
    const n = h.p.reduce((t, x) => t + (x.on ? x.n : 0), 0) + (h.xs ? 0 : h.x);
    return h.half ? Math.floor(n / 2) : n;
  };
  E.ACT.colpop = v => {
    if (!hit) return;
    const x = hit.p[+v];
    if (!x) return;
    x.on = !x.on;
    if (!hit.p.some(y => y.on)) x.on = true;
    draw();
  };
  E.ACT.colpo = v => {
    const e = ((stato && stato.order) || []).find(x => x.id === v);
    if (!hit || !e) return;
    const n = hitN(hit);
    if (n <= 0) return;
    F.setDoc(F.doc(db, 'tavoli', code, 'colpi', Math.random().toString(36).slice(2, 12)), {
      by: me,
      to: v,
      n: n,
      l: hit.l,
      at: Date.now(),
      d:
        hit.k === 'atk'
          ? hit.p
              .filter(x => x.on)
              .map(x => x.d)
              .concat(hit.xs ? '' : hit.xd || '')
              .filter(Boolean)
              .join(',')
              .slice(0, 200)
          : ''
    }).catch(() => {});
    // restano da assegnare i colpi non scelti; le aggiunte (la punizione) sono andate col primo
    hit.sent.push(v);
    if (hit.k !== 'dmg') {
      const r = hit.p.filter(x => !x.on);
      if (r.length) {
        r.forEach(x => {
          x.on = true;
        });
        hit.p = r;
        hit.xs = 1;
        hit.at = Date.now();
      } else hit = null;
    }
    draw();
    vib(25);
    snd('colpo');
    E.say({rows: [{big: `−${n}`, cls: 'acc', l: e.n, s: 'il master lo segna'}], ms: 2600});
  };
  E.ACT.colpometa = () => {
    if (hit) {
      hit.half = !hit.half;
      draw();
    }
  };
  E.ACT.colpox = () => {
    hit = null;
    draw();
  };
  const mm = c => `${(c * 1.5).toLocaleString('it-IT')} m`;
  function draw() {
    let h = '';
    // l'iniziativa chiesta non serve più se il master l'ha già nell'ordine, se lo scontro è andato avanti o è finito
    const stale = r => {
      if (r.t !== 'init' || !stato) return false;
      const e = (stato.order || []).find(x => x.id === `pg:${me}`);
      return stato.on ? (stato.round || 1) > 1 || !!(e && e.ini != null) : (stato.at || 0) > (r.at || 0);
    };
    reqs
      .filter(r => !done.has(r.id) && !stale(r))
      .slice(0, 2)
      .forEach(r => {
        h +=
          `<div class="tvi"><div class="tx"><b>${esc(what(r))}</b><small>lo chiede il master</small></div>` +
          (realPref()
            ? `<button data-a="dadi" data-v="${esc(r.id)}">Dadi veri</button><button class="gh" data-a="tira" data-v="${esc(r.id)}">App</button>`
            : `<button data-a="tira" data-v="${esc(r.id)}">Tira</button><button class="gh" data-a="dadi" data-v="${esc(r.id)}">Dadi veri</button>`) +
          '</div>';
      });
    if (stato && stato.on && stato.order && stato.order.length) {
      const o = stato.order,
        c = o[stato.turn],
        n = o[(stato.turn + 1) % o.length];
      if (c && c.id === `pg:${me}` && !stato._sent && !(CP && CP.aperto()))
        h +=
          `<div class="tvi turn"><div class="tx"><b>Tocca a te</b><small>Round ${stato.round || 1}` +
          (E.resta && E.resta() ? ` · ${esc(E.resta())}` : '') +
          (CP && CP.on() && CP.resta() ? ` · ${esc(mm(CP.resta().resta))}` : '') +
          '</small></div>' +
          (CP && CP.on() && !CP.aperto() ? '<button data-a="campo" data-v="">Muoviti</button>' : '') +
          '<button class="gh" data-a="finturno">Fine del turno</button></div>';
      else if (n && n.id === `pg:${me}` && o.length > 1 && !(CP && CP.aperto()))
        h += '<div class="tvi soft"><div class="tx"><b>Dopo tocca a te</b><small>ora agisce ' + esc(c ? c.n : '') + '</small></div></div>';
    }
    if (cure && Date.now() - cure.at < 60000) {
      h +=
        '<div class="tvi hit cure"><div class="tx"><b>' +
        (cure.t === 'stab' ? 'Stabilizza' : `Cura ${cure.n}` + (cure.hd ? ' + Dadi Vita' : '')) +
        ` · ${esc(cure.l)}</b><small>` +
        (cure.multi ? 'tocca chi la riceve, anche più di uno' : 'su un compagno? tocca chi la riceve') +
        '</small></div><button class="gh" data-a="curax" aria-label="Chiudi">✕</button><div class="hitc">' +
        mates()
          .map(
            p =>
              `<button data-a="cura" data-v="${esc(p.id)}"` +
              (cure.sent.indexOf(p.id) >= 0 ? ' class="sent"' : '') +
              `>${esc(p.short || p.name || p.id)}</button>`
          )
          .join('') +
        '</div></div>';
    }
    if (buff && Date.now() - buff.at < 60000) {
      const mx = buff.n;
      h +=
        `<div class="tvi hit cure"><div class="tx"><b>${esc(buff.name)} · su chi?</b><small>` +
        (mx > 1 ? `fino a ${mx} creature: tocca chi lo riceve` : 'tocca chi lo riceve') +
        '</small></div><button class="gh" data-a="buffx">Fatto</button><div class="hitc pts bf">' +
        [{id: me, short: 'Me'}]
          .concat(mates())
          .map(p => {
            const on = buff.to.indexOf(p.id) >= 0;
            return (
              '<button class="' +
              (on ? 'on' : '') +
              `" data-a="buff" data-v="${esc(p.id)}" aria-pressed="${on}">${esc(p.short || p.name || p.id)}</button>`
            );
          })
          .join('') +
        '</div></div>';
    }
    if (posa && CP && CP.on())
      h += `<div class="tvi"><div class="tx"><b>${esc(posa.n)}</b><small>mostra a tutti dove arriva e chi c’è dentro</small></div><button data-a="posa" data-v="1">Sul campo</button><button class="gh" data-a="posa" data-v="" aria-label="Chiudi">✕</button></div>`;
    {
      const fs = foes(),
        ar = CP && CP.dentro(),
        dn = ar && hit && hit.k === 'dmg' ? fs.filter(e => ar.includes(e.id) && hit.sent.indexOf(e.id) < 0) : [];
      if (CP && CP.on()) fs.sort((a, b) => (CP.dist(a.id) ?? 99) - (CP.dist(b.id) ?? 99));
      if (!(CP && CP.mirando()) && hit && Date.now() - hit.at < 45000 && fs.length) {
        const n = hitN(hit);
        h +=
          `<div class="tvi hit"><div class="tx"><b>${n} danni · ${esc(hit.l)}</b><small>` +
          (hit.k === 'dmg' ? 'tocca chi li prende, anche più di uno' : 'hai colpito? tocca il bersaglio') +
          '</small></div><button class="gh" data-a="colpox" aria-label="Chiudi">✕</button>' +
          (hit.p.length > 1
            ? '<div class="hitc pts"><span>a segno:</span>' +
              hit.p
                .map(
                  (x, i) =>
                    '<button class="' +
                    (x.on ? 'on' : '') +
                    `" data-a="colpop" data-v="${i}" aria-pressed="${x.on}">${x.n}<small>` +
                    (hit.bm ? 'raggio ' : 'colpo ') +
                    `${x.i + 1}</small></button>`
                )
                .join('') +
              '</div>'
            : '') +
          '<div class="hitc">' +
          fs
            .slice(0, 10)
            .map(
              e =>
                `<button data-a="colpo" data-v="${esc(e.id)}"` +
                (hit.sent.indexOf(e.id) >= 0 ? ' class="sent"' : '') +
                `>${faccina(e.n)}${esc(e.n)}` +
                (q => (q ? `<small>${q}</small>` : ''))(
                  [{fer: 'ferito', mal: 'malconcio', str: 'allo stremo'}[e.st], CP && CP.on() ? CP.metri(e.id) : '']
                    .filter(Boolean)
                    .join(' · ')
                ) +
                '</button>'
            )
            .join('') +
          (dn.length > 1 ? `<button data-a="colpotutti">Tutti nell’area (${dn.length})</button>` : '') +
          (CP && CP.on() && !CP.aperto() ? '<button data-a="colpomira">Sceglilo sul campo</button>' : '') +
          (hit.k === 'dmg' ? '<button class="half' + (hit.half ? ' on' : '') + '" data-a="colpometa">Metà</button>' : '') +
          '</div></div>';
      }
    }
    const fresh = msgs.filter(m => !seenM.has(m.id) && !hideM.has(m.id) && Date.now() - m.at < 15 * 60e3);
    if (fresh.length && !(window.__diaSec && window.__diaSec() === 'msg'))
      h += `<div class="tvi soft"><div class="tx"><b>Il master ti ha scritto</b><small>${esc(fresh[0].titolo || '')}</small></div><button data-a="leggi" data-v="${esc(fresh[0].id)}">Leggi</button><button class="gh" data-a="chiudimsg" data-v="${esc(fresh[0].id)}" aria-label="Chiudi">✕</button></div>`;
    const fd = docs.filter(d => !seenD.has(d.id) && !hideD.has(d.id) && (d.mine || (d.sh && d.sh.by !== me)));
    if (fd.length && !(window.__diaSec && window.__diaSec() === 'msg')) {
      const d = fd[0],
        by = d.sh && d.sh.by && d.sh.by !== 'm' && d.sh.by !== me ? d.sh.by : null;
      h +=
        '<div class="tvi soft"><div class="tx"><b>' +
        (by
          ? `${esc(pgName(by))} mostra un documento`
          : d.mine && d.to !== 'tutti'
            ? 'Il master ti consegna un documento'
            : 'Un documento per il gruppo') +
        '</b><small>' +
        esc(d.locked ? 'si apre appena il master torna in linea' : d.tit || '') +
        `</small></div><button data-a="leggidoc" data-v="${esc(d.id)}">Leggi</button><button class="gh" data-a="chiudidoc" data-v="${esc(d.id)}" aria-label="Chiudi">✕</button></div>`;
    }
    if (lvG && E.S().L < lvG.L && !document.getElementById('lvup'))
      h += `<div class="tvi"><div class="tx"><b>Livello ${lvG.L}</b><small>il master te lo concede: fai le tue scelte e conferma</small></div><button data-a="lvapri" data-v="${lvG.L}">Sali</button></div>`;
    if (!navigator.onLine)
      h +=
        '<div class="tvi soft"><div class="tx"><b>Senza rete</b><small>la scheda funziona: il tavolo si aggiorna appena torna la connessione</small></div></div>';
    if (window.__tvExtra) h += window.__tvExtra();
    // le novità aspettano che non ci sia altro da leggere, e che non si stia combattendo
    if (!h && nov && !E.S().round && !(stato && stato.on) && (document.getElementById('dia') || {hidden: true}).hidden)
      h += `<div class="tvi soft"><div class="tx"><b>Novità nella scheda</b><small>${esc(nov)}</small></div><button data-a="novita" data-v="1">Leggi</button><button class="gh" data-a="novita" data-v="" aria-label="Chiudi">✕</button></div>`;
    if (tv.__h !== h) {
      tv.__h = h;
      tv.innerHTML = h;
    }
    pos();
    window.__tvPad();
  }

  // --- il passaggio di livello concesso dal master: la scheda mostra cosa cambia, il giocatore conferma
  const LK = `eco-lv-${code}-${me}`;
  E.ACT.lvapri = v => {
    if (E.lvup) E.lvup(+v);
  };
  F.onSnapshot(
    F.doc(db, 'tavoli', code, 'stato', 'livello'),
    s => {
      const o = s.exists() ? s.data() : null,
        g = o && o.pg && o.pg[me];
      lvG = g && g.L && !g.down ? g : null;
      // una correzione del master: la scheda torna al livello indicato, una volta sola
      if (g && g.down && E.lvdown && E.S().L > g.L && LS.g(`${LK}-d`) !== String(g.at)) {
        LS.s(`${LK}-d`, String(g.at));
        E.lvdown(g.L);
      }
      if (lvG && E.S().L < lvG.L && LS.g(LK) !== String(lvG.at)) {
        LS.s(LK, String(lvG.at));
        vib([40, 40, 40, 40, 160]);
        snd('fanfara');
        setTimeout(() => {
          if (E.lvup && E.S().L < lvG.L) E.lvup(lvG.L);
        }, 700);
      }
      draw();
    },
    () => {}
  );
  setTimeout(
    () =>
      import('./novita.js')
        .then(m => {
          const l = m.daLeggere('pg', !!LS.g(`eco-dia-${code}`));
          if (!l.length) return;
          nov = m.breve(l, 'pg');
          window.__novH = () => m.testo(l, 'pg');
          E.ACT.novita = v => {
            m.letto('pg');
            nov = '';
            draw();
            if (v) E.ACT.foglio('novita');
          };
          draw();
        })
        .catch(() => {}),
    2500
  );
  window.__tvPad = () => {
    const mn = document.getElementById('main');
    if (mn) mn.style.paddingTop = tv.innerHTML ? `${tv.offsetHeight + 18}px` : '';
  };
  window.__tvDraw = () => draw();
  addEventListener('online', draw);
  addEventListener('offline', draw);
  // il proprio turno entra in scena come in un JRPG: fascia del colore del personaggio, ritratto e «Tocca a te»
  function cutin(r) {
    const o = document.getElementById('cutin');
    if (o) o.remove();
    const c = document.createElement('div');
    c.id = 'cutin';
    c.setAttribute('role', 'alert');
    c.innerHTML = `<div class="cb"></div><div class="cp" style="background-image:url(ritratti/${encodeURIComponent(me)}.webp)"></div><div class="ct"><b>Tocca a te</b><small>Round ${r || 1}</small></div>`;
    const close = () => {
      if (!c.isConnected) return;
      c.classList.add('out');
      setTimeout(() => c.remove(), 340);
    };
    c.addEventListener('click', close);
    document.body.appendChild(c);
    setTimeout(close, 1900);
  }
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'risposte'),
    q => {
      let ch = false;
      q.docs.forEach(d => {
        const a = d.data();
        if (a && a[me] && !done.has(d.id)) {
          done.add(d.id);
          ch = true;
        }
      });
      if (ch) {
        keepDone();
        draw();
      }
    },
    () => {}
  );
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'richieste'),
    q => {
      const before = new Set(reqs.map(r => r.id));
      reqs = q.docs
        .map(d => Object.assign({id: d.id}, d.data()))
        .filter(r => (r.a || []).indexOf(me) >= 0 && Date.now() - (r.at || 0) < 30 * 60e3)
        .sort((a, b) => b.at - a.at);
      if (reqs.some(r => !before.has(r.id) && !done.has(r.id))) {
        vib([70, 50, 70]);
        snd('avviso');
      }
      draw();
    },
    () => {}
  );
  // la scheda segue lo scontro del tavolo: entra in scontro, scala gli effetti a ogni tuo turno, ne esce quando il master lo chiude.
  // All'inizio dello scontro e del tuo turno si apre la scheda Scontro, se eri sulla Scheda o sulla Storia
  let fightOn = null;
  const toFight = () => {
    if (E.typing && E.typing()) return;
    const t = E.S().tab;
    if ((t === 'scheda' || t === 'storia') && E.tab) E.tab('scontro');
  };
  F.onSnapshot(
    F.doc(db, 'tavoli', code, 'scontro', 'stato'),
    s => {
      stato = s.exists() ? s.data() : null;
      const on = !!(stato && stato.on),
        inIt = on && (stato.order || []).some(x => x.id === `pg:${me}`);
      const k = on ? `${stato.round}:${stato.turn}` : '';
      const mine = on && stato.order && stato.order[stato.turn] && stato.order[stato.turn].id === `pg:${me}`;
      // l'ordine per la carta del round: chi agisce, e fra quanto tocca a questo personaggio
      if (E.turni)
        E.turni(
          on && (stato.order || []).length
            ? {
                r: stato.round || 1,
                t: stato.turn || 0,
                o: stato.order.map(e => ({
                  n: e.n,
                  st: e.st || 'ok',
                  pg: e.id.startsWith('pg:') ? e.id.slice(3) : '',
                  me: e.id === `pg:${me}`,
                  v: e.id.startsWith('pg:') ? '' : volto(e.n)
                }))
              }
            : null
        );
      if (E.combat) {
        if (inIt && fightOn !== true) {
          E.combat('start', stato.round);
          if (fightOn === false || Date.now() - (stato.at || 0) < 60000) toFight();
        } else if (!on && (fightOn === true || (fightOn === null && E.S().table))) E.combat('end');
      }
      if (mine && k !== lastTurn) {
        if (E.combat) E.combat('turn', stato.round);
        vib([90, 60, 90, 60, 160]);
        if (Date.now() - (stato.at || 0) < 30000) {
          cutin(stato.round);
          snd('turno');
          toFight();
          if (E.mira) setTimeout(E.mira, 700);
        }
      }
      fightOn = inIt ? true : on ? fightOn : false;
      lastTurn = mine ? k : '';
      draw();
      if (CP) CP.turno();
    },
    () => {}
  );
  // il campo di battaglia: il suo codice si scarica solo quando ce n'è uno
  let cpV = 0;
  F.onSnapshot(
    F.doc(db, 'tavoli', code, 'stato', 'campo'),
    s => {
      if (cpV || !s.exists() || !s.data().on) return;
      cpV = 1;
      import('./campopg.js')
        .then(m => {
          CP = m.start({F, db, code, E, LS, snd, vib, stato: () => stato, ridisegna: () => draw(), sposta: () => pos()});
          window.__cp = CP;
          draw();
        })
        .catch(e => {
          cpV = 0;
          console.warn('campo', e);
        });
    },
    () => {}
  );

  // --- condizioni messe o tolte dal master: si accendono e si spengono sulla scheda, con i loro effetti
  const fxDone = new Set();
  try {
    JSON.parse(LS.g(`eco-eff-${code}`) || '[]').forEach(x => fxDone.add(x));
  } catch (e) {}
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'effetti'),
    q => {
      let any = false;
      q.docs
        .map(d => Object.assign({id: d.id}, d.data()))
        .filter(x => x.pg === me && !fxDone.has(x.id) && Date.now() - (x.at || 0) < 6 * 3600e3)
        .sort((a, b) => a.at - b.at)
        .forEach(x => {
          fxDone.add(x.id);
          any = true;
          const S = E.S ? E.S() : null;
          if (!S) return;
          if (x.c === 'Concentrazione') {
            if (!x.on && S.conc) E.ACT.conc('');
          } else if (!!x.on !== !!(S.cond || {})[x.c]) E.ACT.cond(x.c);
        });
      if (any) {
        LS.s(`eco-eff-${code}`, JSON.stringify([...fxDone].slice(-120)));
        vib([60, 40, 60]);
      }
    },
    () => {}
  );

  // --- il falò: il master lo accende, la scheda riposa da sola. Un solo riposo per falò, anche con due dispositivi
  const FK = `eco-falo-${code}-${me}`;
  let S_ = null;
  const lazy = () =>
    S_ ||
    (S_ = import('./serata.js').then(m => {
      if (!document.getElementById('fscss')) {
        const c = document.createElement('style');
        c.id = 'fscss';
        c.textContent = m.PHONE_CSS + m.FIRE_CSS + FALO_CSS;
        document.head.appendChild(c);
      }
      return m;
    }));
  const FALO_CSS = /* css */ `
#falo {
  position: fixed;
  inset: 0;
  z-index: 97;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: radial-gradient(ellipse at 50% 62%, rgba(70, 30, 8, 0.88), rgba(5, 4, 3, 0.96) 70%);
  color: #f6e7c6;
  text-align: center;
  cursor: pointer;
  animation: fsin 0.5s ease both;
}
#falo b {
  margin-top: 22px;
  font:
    700 clamp(34px, 10vw, 46px)/1 'Alegreya SC',
    Georgia,
    serif;
  color: #ffd58a;
  text-shadow: 0 0 22px rgba(255, 150, 50, 0.55);
}
#falo small {
  font-size: 16px;
  color: #d9c29a;
}
#falo.out {
  animation: fsout 0.5s ease both;
}
@keyframes fsout {
  to {
    opacity: 0;
  }
}
`;
  function fire(long) {
    window.__ecoFalo = Date.now();
    lazy()
      .then(m => {
        const o = document.getElementById('falo');
        if (o) o.remove();
        const t = m.restTxt(long),
          c = document.createElement('div');
        c.id = 'falo';
        c.setAttribute('role', 'status');
        c.innerHTML = `${m.fireHTML(150)}<b>${esc(t[0])}</b><small>${esc(t[1])}</small>`;
        const close = () => {
          if (!c.isConnected) return;
          c.classList.add('out');
          setTimeout(() => c.remove(), 480);
        };
        c.addEventListener('click', close);
        document.body.appendChild(c);
        snd('fuoco');
        setTimeout(close, 3800);
      })
      .catch(() => {});
  }
  F.onSnapshot(
    F.doc(db, 'tavoli', code, 'stato', 'falo'),
    async s => {
      const o = s.exists() ? s.data() : null;
      if (!o || !o.id || LS.g(FK) === o.id) return;
      LS.s(FK, o.id);
      if (Date.now() - (o.at || 0) > 20 * 60e3 || (o.a || []).indexOf(me) < 0) return;
      try {
        const d = await F.getDoc(ref);
        if (d.exists() && d.data().falo === o.id) {
          fire(o.long);
          return;
        }
      } catch (e) {}
      F.setDoc(ref, {falo: o.id}, {merge: true}).catch(() => {});
      // nel riposo breve valgono anche il pane e la cucina dei compagni che riposano insieme
      let xb = null;
      if (!o.long) {
        const G = window.__ecoGrp ? window.__ecoGrp() : {};
        xb = [];
        (o.a || []).forEach(id => {
          const s = id !== me && G[id] && G[id].sum;
          ((s && s.rb) || []).forEach(b => xb.push([`${b.n} di ${pgName(id)}`, b.e]));
        });
      }
      const v = o.long ? 'long' : 'short';
      if (E.rest) E.rest(v, xb);
      else {
        E.ACT.rest(v);
        E.ACT.rest(v);
      }
      vib([40, 60, 40, 60, 120]);
      fire(o.long);
    },
    () => {}
  );

  // --- la fine della serata: il riepilogo arriva dal master, si chiude con «Alla prossima»
  const SK = `eco-fsr-${code}-${me}`;
  let SR = null;
  const shut = () => {
    const o = document.getElementById('fsr');
    if (o) o.remove();
  };
  document.addEventListener('click', e => {
    if (e.target.closest && e.target.closest('[data-fsr]')) {
      if (SR) LS.s(SK, String(SR.at));
      shut();
    }
  });
  F.onSnapshot(
    F.doc(db, 'tavoli', code, 'stato', 'serata'),
    s => {
      SR = s.exists() ? s.data() : null;
      if (!SR || !SR.on || !SR.r || !SR.r.pg || !SR.r.pg[me] || Date.now() - (SR.at || 0) > 8 * 3600e3) {
        shut();
        return;
      }
      if (LS.g(SK) === String(SR.at)) return;
      lazy()
        .then(m => {
          shut();
          const c = document.createElement('div');
          c.id = 'fsr';
          c.setAttribute('role', 'dialog');
          c.setAttribute('aria-label', 'Fine della serata');
          const meta = (window.ECO_PG || []).find(p => p.id === me) || {};
          c.innerHTML = m.phoneHTML(SR.r, me, meta.name || meta.short || me);
          document.body.appendChild(c);
          m.countUp(c);
          vib([30, 40, 30, 40, 90]);
          snd('fanfara');
        })
        .catch(() => {});
    },
    () => {}
  );

  // --- i documenti: quelli consegnati a questo personaggio (cifrati per i suoi dispositivi) e quelli mostrati al gruppo
  const pgName = id => {
    const p = (window.ECO_PG || []).find(x => x.id === id);
    return p ? p.short || p.name : id;
  };
  const DD = id => F.doc(db, 'tavoli', code, 'documenti', id);
  E.ACT.leggidoc = v => {
    if (E.ACT.diario) E.ACT.diario(`d:${v}`);
  };
  E.ACT.chiudidoc = v => {
    hideD.add(v);
    draw();
  };
  function readDoc(id) {
    if (seenD.has(id)) return;
    seenD.add(id);
    LS.s(`eco-doc-${code}-${me}`, JSON.stringify([...seenD].slice(-200)));
    const d = docs.find(x => x.id === id);
    if (d && d.mine && !d.locked) F.setDoc(DD(id), {op: {[me]: Date.now()}}, {merge: true}).catch(() => {});
    draw();
    if (window.__diaMsgs) window.__diaMsgs();
  }
  async function showDoc(id) {
    const d = docs.find(x => x.id === id);
    if (!d || d.locked) throw new Error('chiuso');
    const at = Date.now();
    if (!d.pub)
      await F.setDoc(
        DD(id),
        {
          pub: {tit: d.tit || '', tx: d.tx || '', img: d.img || null, k: d.k || 'lettera', fi: d.fi || '', se: !!d.se},
          sh: {by: me, at},
          enc: F.deleteField()
        },
        {merge: true}
      );
    F.setDoc(F.doc(db, 'tavoli', code, 'stato', 'documento'), {id, by: me, on: true, at}).catch(() => {});
  }
  window.__ecoDocs = {
    all: () => docs,
    isNew: id => !seenD.has(id),
    read: readDoc,
    show: showDoc,
    screen: id => F.setDoc(F.doc(db, 'tavoli', code, 'stato', 'documento'), {id, by: me, on: true, at: Date.now()}).catch(() => {})
  };
  let docT = 0;
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'documenti'),
    async q => {
      const out = [],
        t0 = ++docT;
      for (const d of q.docs) {
        const m = d.data(),
          to = m.to,
          mine = to === 'tutti' || (Array.isArray(to) && to.indexOf(me) >= 0),
          base = {id: d.id, at: m.at || 0, to, sh: m.sh || null, mine};
        if (m.pub) out.push(Object.assign(base, m.pub, {pub: 1}));
        else if (mine) {
          let o = null;
          if (m.enc && can) {
            try {
              o = await open(m.enc, dev);
            } catch (e) {}
          }
          out.push(o ? Object.assign(base, o) : Object.assign(base, {locked: 1}));
        }
      }
      if (t0 !== docT) return;
      const nw = out.some(x => !seenD.has(x.id) && !docs.find(y => y.id === x.id) && (x.mine || (x.sh && x.sh.by !== me)));
      const was = docs.length;
      docs = out.sort((a, b) => (b.at || 0) - (a.at || 0));
      if (nw && (was || Date.now() - Math.max(...out.map(x => x.at || 0)) < 120000)) {
        vib([40, 40, 40]);
        snd('messaggio');
      }
      if (window.__diaMsgs) window.__diaMsgs();
      draw();
    },
    () => {}
  );

  // --- messaggi dal master: a tutti, oppure riservati a questo personaggio
  const mview = src => {
    const v = document.createElement('div');
    v.id = 'mview';
    v.innerHTML = '<img alt="">';
    v.querySelector('img').src = src;
    v.addEventListener('click', () => v.remove());
    document.body.appendChild(v);
  };
  function markRead(id) {
    if (seenM.has(id)) return;
    seenM.add(id);
    keepSeen();
    F.setDoc(F.doc(db, 'tavoli', code, 'letti', id), {[me]: Date.now()}, {merge: true}).catch(() => {});
    draw();
    if (window.__diaMsgs) window.__diaMsgs();
  }
  window.__ecoMsgs = {all: () => msgs, isNew: id => !seenM.has(id), read: markRead, view: mview};
  F.onSnapshot(
    F.collection(db, 'tavoli', code, 'messaggi'),
    async q => {
      const out = [];
      for (const d of q.docs) {
        const m = d.data();
        if (m.to === 'tutti') out.push({id: d.id, titolo: m.titolo, testo: m.testo, img: m.img, at: m.at || 0});
        else if (m.to === me && m.enc && can) {
          try {
            const o = await open(m.enc, dev);
            if (o) out.push({id: d.id, titolo: o.titolo, testo: o.testo, img: o.img, at: m.at || 0, priv: 1});
          } catch (e) {}
        }
      }
      const nw = out.some(m => !seenM.has(m.id) && !msgs.find(x => x.id === m.id));
      msgs = out.sort((a, b) => b.at - a.at);
      if (nw) {
        vib([40, 40, 40]);
        snd('messaggio');
      }
      if (window.__diaMsgs) window.__diaMsgs();
      draw();
    },
    () => {}
  );
  setInterval(draw, 60000);
}
