// la clessidra: il master gira il tempo dalla regia, sul tablet la sabbia scende senza numeri.
// tavoli/{t}/stato/clessidra {id,on,dur,d0,end,t0,pause,left,big,at}: end, t0 e at sull'orologio del master;
// in pausa conta left (quanto restava). dur è il tempo totale (cresce con «+1 min»), d0 quello scelto all'inizio.
const remaining = (c, now) => (!c || !c.on ? 0 : c.pause ? Math.max(0, c.left || 0) : Math.max(0, (c.end || 0) - now));
const mmss = ms => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
const durTxt = ms => (ms % 60000 === 0 ? `${ms / 60000} min` : ms < 60000 ? `${Math.round(ms / 1000)} s` : mmss(ms));

/* la forma: due bulbi uguali uniti dal collo; la sabbia scende a volume costante, come in una clessidra vera */
const CX = 60,
  NK = 100,
  H = 82,
  U0 = 0.8,
  NS = 160;
function wd(u) {
  const a = Math.min(1, u / 0.72),
    b = 2.4 + 36.5 * Math.pow(Math.sin((a * Math.PI) / 2), 1.35),
    k = u > 0.86 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.86) / 0.14, 2) * 0.55)) : 1;
  return b * k;
}
const VT = [0];
for (let i = 1; i <= NS; i++) {
  const u = (i - 0.5) / NS;
  VT.push(VT[i - 1] + (Math.PI * wd(u) * wd(u) * H) / NS);
}
const vAt = u => {
  const x = Math.max(0, Math.min(1, u)) * NS,
    i = Math.floor(x);
  return i >= NS ? VT[NS] : VT[i] + (VT[i + 1] - VT[i]) * (x - i);
};
const uOf = v => {
  let lo = 0,
    hi = 1;
  for (let k = 0; k < 24; k++) {
    const m = (lo + hi) / 2;
    if (vAt(m) < v) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
};
const V0 = vAt(U0),
  VTOT = VT[NS],
  f2 = n => n.toFixed(2);
const side = (s, top, from, to) => {
  const p = [];
  for (let i = 0; i <= 40; i++) {
    const u = from + ((to - from) * i) / 40;
    p.push(`${f2(CX + s * wd(u))} ` + f2(top ? NK - u * H : NK + u * H));
  }
  return p;
};
const GLASS =
  'M' +
  side(-1, 1, 1, 0)
    .concat(side(-1, 0, 0, 1), side(1, 0, 1, 0), side(1, 1, 0, 1))
    .join(' L') +
  'Z';
const CLIPT =
  'M' +
  side(-1, 1, 1, 0)
    .concat(side(1, 1, 0, 1))
    .join(' L') +
  'Z';
const CLIPB =
  'M' +
  side(-1, 0, 0, 1)
    .concat(side(1, 0, 1, 0))
    .join(' L') +
  'Z';
const HL = top => {
  const p = [];
  for (let i = 0; i <= 16; i++) {
    const u = 0.28 + (0.46 * i) / 16;
    p.push(`${f2(CX - wd(u) + 5.2)} ` + f2(top ? NK - u * H : NK + u * H));
  }
  return `M${p.join(' L')}`;
};
function topSand(f, flow) {
  if (f <= 0.0008) return 'M0 0Z';
  const u = uOf(f * V0),
    y = NK - u * H,
    d = flow ? Math.min(6, 1.6 + u * H * 0.09) : 0;
  let p = `M0 ${NK + 2} L0 ${f2(y)}`;
  for (let x = 0; x <= 120; x += 4) p += ` L${x} ` + f2(Math.min(NK, y + d * Math.exp(-Math.pow((x - CX) / 11, 2))));
  return `${p} L120 ${NK + 2}Z`;
}
function botSand(f) {
  const v = (1 - f) * V0;
  if (v <= 0.4) return {d: 'M0 0Z', top: NK + H - 1};
  const ub = uOf(VTOT - v),
    yb = NK + ub * H,
    c = Math.min(8, 1 + (1 - f) * 40);
  let p = `M0 ${NK + H + 2} L0 ${f2(yb)}`;
  for (let x = 0; x <= 120; x += 4) {
    const k = Math.max(0, 1 - Math.abs(x - CX) / 30);
    p += ` L${x} ${f2(yb - c * Math.pow(k, 1.3))}`;
  }
  return {d: `${p} L120 ${NK + H + 2}Z`, top: yb - c};
}
// la clessidra disegnata: p distingue gli id se ce n'è più d'una nella pagina
export function glass(p, f, flow) {
  f = f == null ? 1 : f;
  const b = botSand(f);
  return (
    '<svg class="clg' +
    (flow ? '' : ' nf') +
    `" viewBox="0 0 120 200" aria-hidden="true"><defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6d892"/><stop offset=".55" stop-color="#d9a856"/><stop offset="1" stop-color="#a87432"/></linearGradient><linearGradient id="${p}g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".13"/><stop offset=".35" stop-color="#fff" stop-opacity=".03"/><stop offset=".8" stop-color="#fff" stop-opacity=".02"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient><linearGradient id="${p}m" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b4a1d"/><stop offset=".35" stop-color="#f3d98c"/><stop offset=".6" stop-color="#c99d4f"/><stop offset="1" stop-color="#5a3d17"/></linearGradient><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e2a6"/><stop offset=".45" stop-color="#c99d4f"/><stop offset="1" stop-color="#6b4a1d"/></linearGradient><clipPath id="${p}t"><path d="${CLIPT}"/></clipPath><clipPath id="${p}b"><path d="${CLIPB}"/></clipPath></defs><path d="${GLASS}" fill="rgba(8,10,14,.42)"/><path class="ts" clip-path="url(#${p}t)" fill="url(#${p}s)" d="${topSand(f, flow)}"/><path class="bs" clip-path="url(#${p}b)" fill="url(#${p}s)" d="${b.d}"/><line class="st0" x1="60" y1="${NK - 1}" x2="60" y2="${f2(b.top)}"/><line class="st" x1="60" y1="${NK - 1}" x2="60" y2="${f2(b.top)}"/><path d="${GLASS}" fill="url(#${p}g)" stroke="rgba(243,217,140,.5)" stroke-width=".9"/><path d="${HL(1)}" fill="none" stroke="#fff" stroke-opacity=".24" stroke-width="1.6" stroke-linecap="round"/><path d="${HL(0)}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.6" stroke-linecap="round"/><rect x="11" y="14" width="4" height="172" rx="2" fill="url(#${p}m)"/><rect x="105" y="14" width="4" height="172" rx="2" fill="url(#${p}m)"/><rect x="5" y="4" width="110" height="11" rx="3" fill="url(#${p}w)"/><rect x="5" y="185" width="110" height="11" rx="3" fill="url(#${p}w)"/><rect x="5" y="14" width="110" height="1.2" fill="#3a2a10" opacity=".6"/><rect x="5" y="185" width="110" height="1.2" fill="#fff3cf" opacity=".35"/></svg>`
  );
}
export function update(svg, f, flow) {
  const b = botSand(f);
  svg.querySelector('.ts').setAttribute('d', topSand(f, flow));
  svg.querySelector('.bs').setAttribute('d', b.d);
  svg.querySelectorAll('.st,.st0').forEach(l => l.setAttribute('y2', f2(b.top)));
  svg.classList.toggle('nf', !flow);
}
const GLASS_CSS = /* css */ `
.clg .st {
  stroke: #f3d48c;
  stroke-width: 1.35;
  stroke-dasharray: 1.1 2.7;
  stroke-linecap: round;
  animation: clst 0.34s linear infinite;
  transition: opacity 0.5s;
}
.clg .st0 {
  stroke: rgba(243, 212, 140, 0.3);
  stroke-width: 0.7;
  transition: opacity 0.5s;
}
.clg.nf .st,
.clg.nf .st0 {
  opacity: 0;
}
.clg.nf .st,
#cles:not(.on) .clg .st {
  animation-play-state: paused;
}
@keyframes clst {
  to {
    stroke-dashoffset: -7.6;
  }
}
@media (prefers-reduced-motion: reduce) {
  .clg .st {
    animation: none;
  }
}
`;

/* il tablet: in grande al centro, oppure in un angolo; se al centro c'è già altro (turni, indovinello, mappa) va nell'angolo */
const SCREEN_CSS =
  GLASS_CSS +
  /* css */ `
#cles {
  --h: clamp(140px, calc(100vh - 556px), 250px);
  position: fixed;
  z-index: 11;
  left: calc(34px + var(--h) * 0.3);
  top: calc(98px + var(--h) / 2);
  height: var(--h);
  aspect-ratio: 120/200;
  transform: translate(-50%, -50%);
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 1.1s ease,
    visibility 0s linear 1.1s,
    left 1s cubic-bezier(0.2, 0.8, 0.2, 1),
    top 1s cubic-bezier(0.2, 0.8, 0.2, 1),
    height 1s cubic-bezier(0.2, 0.8, 0.2, 1);
}
#cles.on {
  opacity: 1;
  visibility: visible;
  transition:
    opacity 1.1s ease,
    visibility 0s,
    left 1s cubic-bezier(0.2, 0.8, 0.2, 1),
    top 1s cubic-bezier(0.2, 0.8, 0.2, 1),
    height 1s cubic-bezier(0.2, 0.8, 0.2, 1);
}
#cles.big {
  --h: min(48vh, 420px);
  left: 50%;
  top: calc(50% - 64px);
}
@media (orientation: portrait) {
  #cles {
    --h: clamp(160px, 22vh, 280px);
    top: calc(272px + var(--h) / 2);
  }
  #cles.big {
    --h: min(36vh, 460px);
    top: calc(50% - 150px);
  }
}
#cles::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 50%;
  width: 340%;
  height: 160%;
  transform: translate(-50%, -50%);
  background: radial-gradient(closest-side, rgba(5, 5, 8, 0.6), rgba(5, 5, 8, 0.28) 55%, transparent);
  opacity: 0;
  transition: opacity 1s;
  z-index: -1;
}
#cles.big::before {
  opacity: 1;
}
#cles .cg {
  width: 100%;
  height: 100%;
  filter: drop-shadow(0 16px 24px rgba(0, 0, 0, 0.7));
}
#cles svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
  transition: filter 2.5s;
}
#cles .cg.flip {
  animation: clflip 1.5s cubic-bezier(0.5, 0, 0.2, 1);
}
@keyframes clflip {
  0% {
    transform: rotate(-180deg) scale(0.8);
    opacity: 0.15;
  }
  30% {
    opacity: 1;
  }
  100% {
    transform: none;
  }
}
#cles .cg.done svg {
  filter: saturate(0.7) brightness(0.82);
}
#cles .cg.ring svg {
  animation: clring 1.7s ease-in-out 3;
}
@keyframes clring {
  50% {
    filter: drop-shadow(0 0 16px rgba(243, 217, 140, 0.9)) brightness(1.2);
  }
}
@media (prefers-reduced-motion: reduce) {
  #cles .cg.flip,
  #cles .cg.ring svg {
    animation: none;
  }
}
`;
export function screen({F, D, fxs}) {
  const css = document.createElement('style');
  css.textContent = SCREEN_CSS;
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'cles';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="cg">${glass('cl', 1, false)}</div>`;
  document.body.appendChild(el);
  const cg = el.firstChild,
    svg = el.querySelector('svg');
  // off: quanto l'orologio del tablet va avanti rispetto a quello del master, misurato sugli aggiornamenti in diretta
  let C = null,
    off = 0,
    first = true,
    shown = null,
    doneId = null,
    iv = 0;
  const now = () => Date.now() - off;
  const vis = id => {
    const e = document.getElementById(id);
    return !!e && !e.hidden && getComputedStyle(e).display !== 'none';
  };
  function place() {
    const big = !!C.big && !vis('tl') && !vis('en') && !vis('mapa');
    el.classList.toggle('big', big);
  }
  function stop() {
    clearTimeout(iv);
    iv = 0;
  }
  function hide() {
    el.classList.remove('on');
    shown = null;
    stop();
  }
  // la sabbia si ridisegna fitta solo mentre scende, e di più nelle clessidre brevi, dove corre; ferma o finita basta uno sguardo al secondo
  function tick() {
    stop();
    if (!C || !C.on) return hide();
    const r = remaining(C, now()),
      fin = r <= 0 && !C.pause;
    iv = setTimeout(tick, r <= 0 || C.pause ? 1000 : C.dur > 240e3 ? 250 : 100);
    if (fin && now() - (C.end || 0) > 10 * 60e3) return hide();
    update(svg, C.dur ? r / C.dur : 0, !C.pause && r > 0);
    if (fin) {
      cg.classList.add('done');
      if (doneId !== C.id) {
        doneId = C.id;
        cg.classList.add('ring');
        fxs('scaduto');
        setTimeout(() => cg.classList.remove('ring'), 5400);
      }
    } else {
      doneId = null;
      cg.classList.remove('done', 'ring');
    }
    place();
  }
  function apply() {
    if (!C || !C.on || !C.dur) return hide();
    if (remaining(C, now()) <= 0 && !C.pause && now() - (C.end || 0) > 10 * 60e3) return hide();
    if (shown !== C.id) {
      shown = C.id;
      doneId = remaining(C, now()) <= 0 && !C.pause ? C.id : null;
      cg.classList.remove('done', 'ring', 'flip');
      if (now() - (C.t0 || 0) < 8000) {
        void cg.offsetWidth;
        cg.classList.add('flip');
        fxs('clessidra');
      }
      el.classList.add('on');
    }
    tick();
  }
  F.onSnapshot(
    D('stato', 'clessidra'),
    d => {
      const o = d.exists() ? d.data() : null;
      if (o && o.at && !first && (!C || o.at !== C.at) && Math.abs(Date.now() - o.at) < 10 * 60e3) off = Date.now() - o.at;
      first = false;
      C = o;
      apply();
    },
    () => {}
  );
}

/* il master: sceglie il tempo, gira la clessidra, la mette in pausa, aggiunge un minuto, la toglie */
export const MASTER_CSS =
  GLASS_CSS +
  /* css */ `
.clp .clin {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 14px;
  margin-left: 4px;
}
.clp .clin input {
  width: 68px;
}
.clp .clrow {
  display: flex;
  gap: 20px;
  align-items: center;
}
.clp .clmini {
  height: 132px;
  aspect-ratio: 120/200;
  flex: none;
  filter: drop-shadow(0 6px 10px rgba(0, 0, 0, 0.5));
}
.clp .clmini svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}
.clp .clinfo b {
  display: block;
  font:
    700 38px/1 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
  font-variant-numeric: tabular-nums;
}
.clp .clinfo > span {
  display: block;
  margin: 5px 0 12px;
  color: var(--muted);
  font-size: 14px;
}
`;
export function master({F, D, rid, redraw, note}) {
  let C = null,
    dur = 180000,
    big = true,
    ended = null;
  const P = [
    [30e3, '30 s'],
    [60e3, '1 min'],
    [120e3, '2 min'],
    [180e3, '3 min'],
    [300e3, '5 min'],
    [600e3, '10 min'],
    [900e3, '15 min']
  ];
  const live = () => !!(C && C.on && C.dur),
    rem = () => remaining(C, Date.now()),
    fin = () => live() && !C.pause && rem() <= 0;
  F.onSnapshot(
    D('stato', 'clessidra'),
    d => {
      C = d.exists() ? d.data() : null;
      if (live() && typeof C.big === 'boolean') big = C.big;
      redraw();
    },
    () => {}
  );
  function put(o) {
    C = o;
    redraw();
    F.setDoc(D('stato', 'clessidra'), o).catch(() => note('La clessidra non è arrivata al tablet: riprova.', 1));
  }
  function begin(ms) {
    const t = Date.now();
    dur = ms;
    ended = null;
    put({id: rid(), on: true, dur: ms, d0: ms, end: t + ms, t0: t, big, at: t});
  }
  function readDur(R) {
    const m = R.querySelector('[data-f="clm"]'),
      s = R.querySelector('[data-f="cls"]');
    dur = Math.round(((+(m && m.value) || 0) * 60 + (+(s && s.value) || 0)) * 1000);
  }
  const stTxt = () =>
    fin()
      ? 'Il tempo è finito: sul tablet la clessidra è vuota.'
      : C.pause
        ? `In pausa · ${durTxt(C.dur)} in tutto`
        : `Scorre · ${durTxt(C.dur)} in tutto`;
  function label() {
    if (!live()) return 'Clessidra';
    return 'Clessidra · ' + (fin() ? 'finita' : mmss(rem()) + (C.pause ? ' in pausa' : ''));
  }
  function html() {
    const sz =
      '<button type="button" class="ck' +
      (big ? ' on' : '') +
      '" data-clb="1">In grande</button><button type="button" class="ck' +
      (big ? '' : ' on') +
      '" data-clb="0">In un angolo</button>';
    let h = '<div class="pan clp"><h3>La clessidra</h3>';
    if (!live()) {
      h +=
        '<div class="frm">' +
        P.map(([v, l]) => '<button type="button" class="ck' + (v === dur ? ' on' : '') + `" data-cld="${v}">${l}</button>`).join('') +
        `<span class="clin"><input type="number" data-f="clm" min="0" max="240" value="${Math.floor(dur / 60000)}" aria-label="Minuti">min<input type="number" data-f="cls" min="0" max="59" step="5" value="${Math.round((dur % 60000) / 1000)}" aria-label="Secondi">s</span></div><div class="frm" style="margin-top:10px">${sz}<button class="bt gold" id="clgo" type="button">Gira la clessidra</button></div><p class="note">Sul tablet si vede solo la sabbia che scende. Il tempo che resta lo vedi solo tu, qui.</p>`;
    } else {
      const r = rem(),
        f = fin();
      h +=
        '<div class="clrow"><div class="clmini">' +
        glass('clm', C.dur ? r / C.dur : 0, !C.pause && r > 0) +
        `</div><div class="clinfo"><b data-clt>${mmss(r)}</b><span data-clst>${stTxt()}</span><div class="frm">` +
        (f
          ? '<button class="bt gold" id="clre" type="button">Rigira</button>'
          : '<button class="bt' +
            (C.pause ? ' gold' : '') +
            '" id="clpa" type="button">' +
            (C.pause ? 'Riprendi' : 'Pausa') +
            '</button>') +
        '<button class="bt" id="clpl" type="button">+1 min</button>' +
        (f ? '' : '<button class="bt ghost" id="clre" type="button">Ricomincia</button>') +
        `${sz}<button class="bt ghost" id="clx" type="button">Togli dallo schermo</button></div></div></div>`;
    }
    return `${h}</div>`;
  }
  function click(t) {
    const R = t.closest('.clp');
    if (!R) return false;
    if (t.dataset.cld) {
      dur = +t.dataset.cld;
      R.querySelector('[data-f="clm"]').value = Math.floor(dur / 60000);
      R.querySelector('[data-f="cls"]').value = Math.round((dur % 60000) / 1000);
      R.querySelectorAll('[data-cld]').forEach(b => b.classList.toggle('on', b === t));
      return true;
    }
    if (t.dataset.clb !== undefined) {
      big = t.dataset.clb === '1';
      if (live()) put(Object.assign({}, C, {big, at: Date.now()}));
      else redraw();
      return true;
    }
    if (t.id === 'clgo') {
      readDur(R);
      if (dur < 5000) {
        note('Scegli quanto tempo dare alla clessidra.', 1);
        return true;
      }
      begin(dur);
      return true;
    }
    if (!live()) return false;
    const n = Date.now(),
      r = rem();
    if (t.id === 'clpa') {
      put(Object.assign({}, C, C.pause ? {pause: false, end: n + r, left: null, at: n} : {pause: true, left: r, at: n}));
      return true;
    }
    if (t.id === 'clpl') {
      const o = Object.assign({}, C, {dur: C.dur + 60000, at: n});
      if (C.pause) o.left = r + 60000;
      else o.end = n + r + 60000;
      ended = null;
      put(o);
      return true;
    }
    if (t.id === 'clre') {
      begin(C.d0 || C.dur);
      return true;
    }
    if (t.id === 'clx') {
      put({on: false, id: C.id, at: n});
      return true;
    }
    return false;
  }
  // i minuti scritti a mano: si accende la scelta rapida uguale, se c'è
  document.addEventListener('input', e => {
    const f = e.target.dataset && e.target.dataset.f;
    if (f !== 'clm' && f !== 'cls') return;
    const R = e.target.closest('.clp');
    if (!R) return;
    readDur(R);
    R.querySelectorAll('[data-cld]').forEach(b => b.classList.toggle('on', +b.dataset.cld === dur));
  });
  // il tempo sul tasto e nel riquadro, la sabbia della clessidra piccola: ogni quarto di secondo, ma solo mentre scorre
  let batte = 0;
  function tick(R, B) {
    clearTimeout(batte);
    if (live() && !C.pause && !fin()) batte = setTimeout(() => tick(R, B), 250);
    const b = B && B.querySelector('[data-p="cles"] span');
    if (b) {
      const l = label();
      if (b.textContent !== l) b.textContent = l;
    }
    if (!live()) return;
    const r = rem(),
      t = R.querySelector('[data-clt]');
    if (t) t.textContent = mmss(r);
    const sv = R.querySelector('.clmini svg');
    if (sv) update(sv, C.dur ? r / C.dur : 0, !C.pause && r > 0);
    if (fin() && ended !== C.id) {
      ended = C.id;
      redraw();
    }
  }
  return {html, click, tick, label, live};
}
