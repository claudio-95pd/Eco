// il banco dei suoni del master, sul modello di Pocket Bard: un cassetto laterale sempre a portata, da qualunque scheda.
// Sottofondi da sovrapporre col loro volume, effetti con più varianti, passi in quattro andature, distanza e ambiente acustico,
// effetti che tornano da soli ogni tanto, scene salvate, preferiti sui tasti 1–0 e suoni caricati dal master.
// tavoli/{t}/stato/atmo: cosa suona di continuo (vedi suoni.js) · stato/sfx: gli effetti lanciati · stato/banco {fav,scene,user}
// tavoli/{t}/suonifile/{id}-{i} {s,v}: i suoni caricati dal master, a pezzi
import {LS, esc, rid} from './attrezzi.js';
import {CAT, LIB} from './suonilib.js';
import * as SND from './suoni.js';
import {gi} from './icone.js';
const ROOMS = [
  ['aperto', 'All’aperto'],
  ['stanza', 'Stanza'],
  ['cripta', 'Cripta'],
  ['caverna', 'Caverna'],
  ['cattedrale', 'Cattedrale']
];
const DISTS = [
  ['vicino', 'Vicino'],
  ['porta', 'Dietro una porta'],
  ['lontano', 'Lontano']
];
const PASSI = [
  ['cammina', 'Camminata'],
  ['corsa', 'Di corsa'],
  ['avvicina', 'Si avvicinano'],
  ['allontana', 'Si allontanano']
];
const KEYS = '1234567890';
const FREQ = [
  ['spesso', 4, 12],
  ['ogni tanto', 8, 30],
  ['di rado', 25, 70]
];
const STY = /* css */ `
#sbbtn {
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 15px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px/1px round;
  background: none;
  color: #e3c77a;
  cursor: pointer;
}
#sbbtn svg {
  width: 20px;
  height: 20px;
}
#sbbtn:hover {
  filter: brightness(1.35);
}
#sbbtn.on {
  border-image-source: url(arte/dorea-acceso.webp);
  color: #231806;
}
#banco {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(480px, 100vw);
  z-index: 60;
  display: flex;
  flex-direction: column;
  background:
    linear-gradient(rgba(13, 12, 17, 0.55), rgba(13, 12, 17, 0.55)),
    url(arte/dorea-fondo.webp) 0 0/256px;
  border-left: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.1);
  box-shadow: -20px 0 60px rgba(0, 0, 0, 0.55);
  color: #e9e4d8;
  font-size: 14px;
}
#banco[hidden] {
  display: none;
}
#banco header {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 14px 17px;
}
#banco header::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: -5px;
  height: 14px;
  background: url(arte/dorea-listello.webp) 50% 0/42px 14px repeat-x;
}
#banco header h2 {
  margin: 0;
  font:
    700 20px 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
  flex: 1;
}
#banco header button {
  font: inherit;
  font-size: 20px;
  line-height: 1;
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 0;
  background: none;
  color: #aab0b8;
  cursor: pointer;
}
#banco .bd {
  flex: 1;
  overflow: auto;
  padding: 10px 14px 30px;
}
#banco h3 {
  margin: 14px 0 6px;
  font:
    700 13px system-ui,
    sans-serif;
  color: var(--m-mu, #9aa1ab);
  letter-spacing: 0.02em;
}
#banco .sg {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
}
#banco .sg button,
#banco .cats button {
  font: inherit;
  font-size: 13px;
  padding: 7px 11px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/11px round;
  background: none;
  color: #ddd3c0;
  cursor: pointer;
}
#banco .scb {
  display: inline-flex;
  align-items: center;
}
#banco .scb .x {
  padding: 0 6px;
  font-size: 15px;
}
#banco .sg button.on,
#banco .cats button.on {
  border-image-source: url(arte/dorea-acceso.webp);
  color: #231806;
  font-weight: 700;
}
#banco .row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
#banco input[type='range'] {
  accent-color: #e3c77a;
  flex: 1;
  min-width: 90px;
}
#banco input[type='search'],
#banco input[type='text'],
#banco select {
  font: inherit;
  font-size: 14px;
  padding: 7px 10px;
  border-radius: 8px;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  background: var(--m-bg, #0b0e12);
  color: #e9e4d8;
}
#banco input[type='search'] {
  width: 100%;
  margin-top: 10px;
}
#banco .play {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-top: 4px;
}
#banco .play div {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 120px 28px;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 8px;
  background: var(--m-s1, #151a20);
}
#banco .play b {
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
#banco .play select {
  font-size: 12px;
  padding: 2px 4px;
  margin-left: 4px;
}
#banco .play small {
  color: var(--m-mu, #9aa1ab);
  font-weight: 400;
}
#banco .play button,
#banco .x {
  font: inherit;
  border: 0;
  background: none;
  color: var(--m-mu, #9aa1ab);
  font-size: 17px;
  cursor: pointer;
  line-height: 1;
}
#banco .stop {
  font: inherit;
  font-size: 13px;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid rgba(239, 91, 76, 0.5);
  background: rgba(239, 91, 76, 0.1);
  color: #f19a90;
  cursor: pointer;
}
#banco .cats {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 10px;
}
#banco .pads {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 6px;
  margin-top: 8px;
}
#banco .pad {
  position: relative;
  display: flex;
  min-height: 62px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-tasto.webp) 42 fill/13px round;
  background: none;
}
#banco .pad .pm {
  flex: 1;
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  line-height: 1.2;
  text-align: left;
  padding: 9px 9px 18px;
  border: 0;
  background: none;
  color: #e9e4d8;
  cursor: pointer;
}
#banco .pad.lp .pm::after {
  content: '∞';
  position: absolute;
  left: 9px;
  bottom: 4px;
  font-size: 12px;
  color: var(--m-mu, #7f8892);
  font-weight: 400;
}
#banco .pad.on::before,
#banco .pad.rp::before {
  content: '';
  position: absolute;
  inset: 3px;
  border-radius: 3px;
  pointer-events: none;
  background: radial-gradient(90% 90% at 50% 100%, rgba(255, 183, 90, 0.42), rgba(227, 199, 122, 0.12));
  box-shadow: 0 0 0 1px #e3c77a;
}
#banco .pad.rp::before {
  background: none;
  box-shadow: 0 0 0 1px #8fb8e0;
}
#banco .pad .pm {
  position: relative;
}
#banco .pad.hit {
  animation: sbhit 0.35s ease;
}
@keyframes sbhit {
  from {
    background: rgba(227, 199, 122, 0.45);
  }
}
#banco .pad .tb {
  position: absolute;
  right: 3px;
  bottom: 2px;
  display: flex;
  gap: 1px;
}
#banco .pad .tb button {
  font: inherit;
  font-size: 13px;
  line-height: 1;
  padding: 2px 4px;
  border: 0;
  background: none;
  color: #5f6770;
  cursor: pointer;
  border-radius: 4px;
}
#banco .pad .tb button.on {
  color: #e3c77a;
}
#banco .pad .tb button.rp.on {
  color: #8fb8e0;
}
#banco .pad kbd {
  position: absolute;
  right: 5px;
  top: 4px;
  font: 600 11px system-ui;
  color: var(--m-mu, #7f8892);
}
#banco .note {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: #8d949c;
  line-height: 1.4;
}
#banco .up {
  display: grid;
  gap: 6px;
  margin-top: 8px;
  padding: 10px;
  border-radius: 9px;
  background: var(--m-s1, #151a20);
}
#banco .up label.f {
  position: relative;
  overflow: hidden;
  display: inline-block;
  padding: 7px 12px;
  border-radius: 8px;
  border: 1px dashed rgba(227, 199, 122, 0.5);
  color: #e3c77a;
  cursor: pointer;
}
#banco .up label.f input {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
}
#banco .gold {
  font: inherit;
  font-weight: 700;
  padding: 9px 15px;
  border: 1px solid transparent;
  border-image: url(arte/dorea-acceso.webp) 42 fill/12px round;
  background: none;
  color: #231806;
  cursor: pointer;
}
#banco .ok {
  color: #9ad1a1;
}
#banco .bad {
  color: #f19a90;
}
#banco .tog {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 6px;
}
#banco .tog label {
  display: flex;
  gap: 8px;
  align-items: center;
  cursor: pointer;
}
@media (min-width: 1100px) {
  body.sbopen {
    padding-right: min(480px, 100vw);
  }
  body.sbopen .top {
    padding-right: 14px;
  }
}
@media (prefers-reduced-motion: reduce) {
  #banco .pad.hit {
    animation: none;
  }
}
`;

export function master({F, db, table}) {
  const D = (...p) => F.doc(db, 'tavoli', table, ...p);
  let AT = {},
    BK = {fav: [], scene: [], user: []},
    SCR = null,
    Q = [],
    FT = null,
    cat = LS.g('eco-sb-cat') || 'ambienti',
    q = '',
    dist = 'vicino',
    pm = 'cammina',
    drag = false,
    upf = null,
    busy = '',
    scn = '';
  const mine = new Set();
  let bkOk = false,
    lastAt = Date.now(),
    here = LS.g('eco-sb-qui') === '1';
  const st = document.createElement('style');
  st.textContent = STY;
  document.head.appendChild(st);
  const top = document.querySelector('.top'),
    btn = document.createElement('button');
  btn.id = 'sbbtn';
  btn.type = 'button';
  btn.innerHTML = `${gi('suoni')}Suoni`;
  top.insertBefore(btn, document.getElementById('lock'));
  const B = document.createElement('aside');
  B.id = 'banco';
  B.hidden = LS.g('eco-sb-open') !== '1';
  B.setAttribute('aria-label', 'Banco dei suoni');
  document.body.appendChild(B);
  const open = v => {
    B.hidden = !v;
    LS.s('eco-sb-open', v ? '1' : '0');
    btn.classList.toggle('on', !!v);
    document.body.classList.toggle('sbopen', !!v);
    if (v) {
      SND.ac();
      draw();
    }
  };
  window.__banco = {
    open: () => open(true),
    toggle: () => open(B.hidden),
    active: () => Object.keys(AT.mix || {}).length + Object.keys(AT.rnd || {}).length
  };
  btn.onclick = () => open(B.hidden);
  btn.classList.toggle('on', !B.hidden);
  document.body.classList.toggle('sbopen', !B.hidden);
  const all = () => LIB.concat((BK.user || []).map(u => ({id: `u:${u.id}`, n: u.n, c: u.c || 'tuoi', loop: u.loop ? 1 : 0, u: 1})));
  const byId = id => all().find(e => e.id === id);
  const pcOut = () => AT.out === 'pc';
  const amOutput = () => pcOut() && here;
  // ------- scrivere lo stato
  function setAt(p) {
    AT = Object.assign({}, AT, p, {at: Date.now()});
    draw();
    applyLocal();
    F.setDoc(D('stato', 'atmo'), AT).catch(() => {});
  }
  function fire(id) {
    const e = byId(id);
    if (!e) return;
    SND.ac();
    const o = {i: rid(), s: id, v: AT.sv == null ? 0.9 : AT.sv, d: dist, m: pm, at: Date.now()};
    if (amOutput()) {
      mine.add(o.i);
      SND.play(id, o);
    }
    Q = Q.filter(x => Date.now() - x.at < 20000)
      .slice(-11)
      .concat(o);
    F.setDoc(D('stato', 'sfx'), {q: Q}).catch(() => {});
    const p = B.querySelector(`.pad[data-id="${CSS.escape(id)}"]`);
    if (p) {
      p.classList.remove('hit');
      void p.offsetWidth;
      p.classList.add('hit');
    }
  }
  function toggleLoop(id) {
    const m = Object.assign({}, AT.mix || {});
    if (m[id]) delete m[id];
    else m[id] = 0.7;
    setAt({mix: m});
  }
  function toggleRep(id) {
    const r = Object.assign({}, AT.rnd || {});
    if (r[id]) delete r[id];
    else r[id] = {v: 0.8, d: dist, a: 8, b: 30};
    setAt({rnd: r});
  }
  function setBk(p) {
    if (!bkOk) return;
    BK = Object.assign({}, BK, p);
    draw();
    F.setDoc(D('stato', 'banco'), BK).catch(() => {});
  }
  // ------- suonare qui, se il computer del master è la cassa
  function applyLocal() {
    if (!amOutput()) {
      SND.setMix({});
      SND.setRnd({});
      return;
    }
    const a = AT,
      m = Object.assign({}, a.mix || {});
    if (a.auto !== false && FT && FT.on) m.tamburi = Math.max(m.tamburi || 0, 0.8);
    SND.setMix(m);
    SND.setRnd(a.rnd || {});
    SND.room(a.room || 'aperto');
    SND.volumes(null, a.vol == null ? 0.6 : a.vol, a.sv == null ? 0.9 : a.sv);
  }
  SND.setUserLoader(async id => {
    const u = (BK.user || []).find(x => x.id === id);
    if (!u) throw new Error('sparito');
    const p = [];
    for (let i = 0; i < u.parts; i++) {
      const d = await F.getDoc(D('suonifile', `${id}-${i}`));
      if (!d.exists()) throw new Error('pezzo mancante');
      p.push(d.data().s);
    }
    return (await fetch(p.join(''))).arrayBuffer();
  });
  // ------- disegnare
  function pad(e, fi) {
    const lp = !!e.loop,
      on = lp && AT.mix && AT.mix[e.id],
      rp = !lp && AT.rnd && AT.rnd[e.id],
      fav = (BK.fav || []).includes(e.id);
    return (
      '<div class="pad' +
      (lp ? ' lp' : '') +
      (on ? ' on' : '') +
      (rp ? ' rp' : '') +
      `" data-id="${esc(e.id)}">` +
      (fi != null && fi < 10 ? `<kbd>${KEYS[fi]}</kbd>` : '') +
      `<button type="button" class="pm" data-p="${esc(e.id)}">${esc(e.n)}</button><span class="tb">` +
      (lp
        ? ''
        : '<button type="button" class="rp' +
          (rp ? ' on' : '') +
          `" data-rep="${esc(e.id)}" title="Ogni tanto, da solo" aria-label="Ripeti ogni tanto">⟳</button>`) +
      '<button type="button" class="' +
      (fav ? 'on' : '') +
      `" data-fav="${esc(e.id)}" title="Preferito" aria-label="Preferito">★</button></span></div>`
    );
  }
  function draw() {
    if (B.hidden || drag) return;
    const a = AT,
      L = all(),
      f = q.trim().toLowerCase();
    const keep = B.querySelector('.bd'),
      sy = keep ? keep.scrollTop : 0,
      qi = document.activeElement && document.activeElement.name === 'sbq';
    let h = '<header><h2>Suoni</h2><button type="button" data-close aria-label="Chiudi">×</button></header><div class="bd">';
    // dove suona e il volume
    const ok = SCR && SCR.audio,
      fresh = SCR && Date.now() - (SCR.at || 0) < 6 * 3600e3;
    h +=
      '<div class="row"><span class="sg">' +
      [
        ['tablet', 'Sul tablet'],
        ['pc', 'Su questo computer']
      ]
        .map(
          ([k, n]) =>
            '<button type="button" class="' + ((k === 'pc' ? amOutput() : !pcOut()) ? 'on' : '') + `" data-out="${k}">${n}</button>`
        )
        .join('') +
      '</span>';
    h +=
      (Object.keys(a.mix || {}).length || Object.keys(a.rnd || {}).length
        ? '<button type="button" class="stop" data-stopall>Ferma tutto</button>'
        : '') + '</div>';
    h +=
      '<p class="note">' +
      (amOutput()
        ? 'Suona questo computer.'
        : pcOut()
          ? 'Suona il computer del master.'
          : !fresh
            ? 'Lo schermo del tavolo non è acceso.'
            : ok
              ? '<span class="ok">Il tablet suona.</span>'
              : '<span class="bad">Il tablet aspetta un tocco sullo schermo per suonare.</span>') +
      '</p>';
    h +=
      '<div class="row" style="margin-top:8px"><span style="width:84px">Sottofondi</span><input type="range" min="0" max="100" step="5" value="' +
      Math.round((a.vol == null ? 0.6 : a.vol) * 100) +
      '" data-v="vol" aria-label="Volume dei sottofondi"></div>';
    h +=
      '<div class="row"><span style="width:84px">Effetti</span><input type="range" min="0" max="100" step="5" value="' +
      Math.round((a.sv == null ? 0.9 : a.sv) * 100) +
      '" data-v="sv" aria-label="Volume degli effetti"></div>';
    // in riproduzione
    const mx = Object.keys(a.mix || {}),
      rp = Object.keys(a.rnd || {});
    if (mx.length || rp.length) {
      h += '<h3>In riproduzione</h3><div class="play">';
      mx.forEach(id => {
        const e = byId(id);
        h +=
          '<div><b>' +
          esc(e ? e.n : id) +
          `</b><input type="range" min="5" max="100" step="5" value="${Math.round(a.mix[id] * 100)}" data-mv="${esc(id)}" aria-label="Volume"><button type="button" data-mx="${esc(id)}" aria-label="Togli">×</button></div>`;
      });
      rp.forEach(id => {
        const e = byId(id),
          r = a.rnd[id],
          fq = FREQ.find(x => x[1] === r.a) || FREQ[1];
        h +=
          '<div><b>' +
          esc(e ? e.n : id) +
          ` <select data-rf="${esc(id)}" aria-label="Quanto spesso">` +
          FREQ.map(x => `<option value="${x[1]}"` + (x === fq ? ' selected' : '') + `>${x[0]}</option>`).join('') +
          '</select>' +
          (r.d && r.d !== 'vicino' ? ' <small>' + (r.d === 'lontano' ? 'lontano' : 'dietro una porta') + '</small>' : '') +
          `</b><input type="range" min="5" max="100" step="5" value="${Math.round((r.v || 0.8) * 100)}" data-rv="${esc(id)}" aria-label="Volume"><button type="button" data-rx="${esc(id)}" aria-label="Togli">×</button></div>`;
      });
      h += '</div>';
    }
    // scene
    h +=
      '<h3>Scene</h3><div class="sg">' +
      (BK.scene || [])
        .map(
          (s, i) =>
            `<span class="scb"><button type="button" data-scn="${i}">${esc(s.n)}</button><button type="button" class="x" data-scx="${i}" aria-label="Elimina la scena ${esc(s.n)}">×</button></span>`
        )
        .join('') +
      '</div>';
    h +=
      `<div class="row" style="margin-top:6px"><input type="text" name="sbscn" placeholder="Nome della scena, per esempio Bosco di notte" value="${esc(scn)}" style="flex:1"><button type="button" class="gold" data-scsave` +
      (mx.length || rp.length ? '' : ' disabled') +
      '>Salva</button></div>';
    if (!(BK.scene || []).length) h += '<p class="note">Una scena rimette insieme in un tocco sottofondi, ripetizioni e ambiente.</p>';
    // ambiente e distanza
    h +=
      '<h3>Ambiente</h3><div class="sg">' +
      ROOMS.map(
        ([k, n]) => '<button type="button" class="' + ((a.room || 'aperto') === k ? 'on' : '') + `" data-room="${k}">${n}</button>`
      ).join('') +
      '</div>';
    h +=
      '<h3>Distanza degli effetti</h3><div class="sg">' +
      DISTS.map(([k, n]) => '<button type="button" class="' + (dist === k ? 'on' : '') + `" data-dist="${k}">${n}</button>`).join('') +
      '</div>';
    // preferiti
    const fav = (BK.fav || []).map(byId).filter(Boolean);
    if (fav.length) h += '<h3>Preferiti</h3><div class="pads">' + fav.map((e, i) => pad(e, i)).join('') + '</div>';
    // la libreria
    h += `<input type="search" name="sbq" placeholder="Cerca un suono" aria-label="Cerca un suono" value="${esc(q)}">`;
    if (!f)
      h +=
        '<div class="cats">' +
        CAT.concat([['tuoi', 'I tuoi suoni']])
          .map(([k, n]) => '<button type="button" class="' + (cat === k ? 'on' : '') + `" data-cat="${k}">${n}</button>`)
          .join('') +
        '</div>';
    const list = f ? L.filter(e => e.n.toLowerCase().includes(f)) : L.filter(e => e.c === cat);
    if (!f && cat === 'passi')
      h +=
        '<div class="sg" style="margin-top:8px">' +
        PASSI.map(([k, n]) => '<button type="button" class="' + (pm === k ? 'on' : '') + `" data-pm="${k}">${n}</button>`).join('') +
        '</div>';
    h += list.length
      ? '<div class="pads">' + list.map(e => pad(e)).join('') + '</div>'
      : '<p class="note">' + (f ? 'Nessun suono con questo nome.' : 'Qui finiscono i suoni che carichi tu.') + '</p>';
    if (!f && cat === 'tuoi') h += upHTML();
    h +=
      '<h3>Momenti</h3><div class="tog"><label><input type="checkbox" data-t="fx"' +
      (a.fx !== false ? ' checked' : '') +
      '> Effetti sui momenti: dadi, turni, scene, scoperte</label><label><input type="checkbox" data-t="auto"' +
      (a.auto !== false ? ' checked' : '') +
      '> Lo scontro aggiunge i tamburi, il falò il fuoco</label></div>';
    h +=
      '<p class="note">Tasti 1–0: i primi dieci preferiti. ⟳ fa tornare un effetto da solo ogni tanto. I crediti dei suoni registrati sono in <a href="suoni/CREDITI.md" target="_blank" rel="noopener" style="color:#e3c77a">suoni/CREDITI.md</a>.</p></div>';
    B.innerHTML = h;
    const bd = B.querySelector('.bd');
    bd.scrollTop = sy;
    if (qi) {
      const i = B.querySelector('[name=sbq]');
      i.focus();
      i.setSelectionRange(i.value.length, i.value.length);
    }
  }
  function upHTML() {
    let h = '<div class="up">';
    if (!upf)
      h +=
        '<label class="f">Carica un suono (MP3, OGG o WAV, fino a 1,5 MB)<input type="file" accept="audio/*" data-upf></label><p class="note">Per esempio da Pixabay o Freesound, scegliendo quelli con licenza libera.</p>';
    else
      h +=
        `<input type="text" name="sbun" value="${esc(upf.n)}" aria-label="Nome del suono"><div class="row"><select name="sbuc" aria-label="Categoria">` +
        CAT.concat([['tuoi', 'I tuoi suoni']])
          .map(([k, n]) => `<option value="${k}"` + (upf.c === k ? ' selected' : '') + `>${n}</option>`)
          .join('') +
        '</select><label><input type="checkbox" name="sbul"' +
        (upf.loop ? ' checked' : '') +
        '> è un sottofondo</label></div><div class="row"><button type="button" class="gold" data-upgo>Aggiungi</button><button type="button" class="stop" data-upx>Annulla</button></div>';
    if (busy) h += `<p class="note">${esc(busy)}</p>`;
    const U = BK.user || [];
    if (U.length)
      h +=
        '<div class="play">' +
        U.map(
          u =>
            `<div><b>${esc(u.n)} <small>` +
            esc((CAT.find(c => c[0] === u.c) || ['', 'I tuoi suoni'])[1]) +
            (u.loop ? ', sottofondo' : '') +
            `</small></b><span></span><button type="button" data-udel="${esc(u.id)}" aria-label="Elimina">×</button></div>`
        ).join('') +
        '</div>';
    return `${h}</div>`;
  }
  // ------- i gesti
  B.addEventListener('pointerdown', e => {
    if (e.target.type === 'range') drag = true;
  });
  addEventListener('pointerup', () => {
    if (drag) {
      drag = false;
      setTimeout(draw, 30);
    }
  });
  B.addEventListener('input', e => {
    const t = e.target;
    if (t.dataset.v) {
      AT = Object.assign({}, AT, {[t.dataset.v]: +t.value / 100});
      applyLocal();
      clearTimeout(t.__t);
      t.__t = setTimeout(() => setAt({}), 250);
      return;
    }
    if (t.dataset.mv) {
      const m = Object.assign({}, AT.mix || {});
      m[t.dataset.mv] = +t.value / 100;
      AT = Object.assign({}, AT, {mix: m});
      applyLocal();
      clearTimeout(t.__t);
      t.__t = setTimeout(() => setAt({}), 250);
      return;
    }
    if (t.dataset.rv) {
      const r = Object.assign({}, AT.rnd || {}),
        id = t.dataset.rv;
      r[id] = Object.assign({}, r[id], {v: +t.value / 100});
      AT = Object.assign({}, AT, {rnd: r});
      applyLocal();
      clearTimeout(t.__t);
      t.__t = setTimeout(() => setAt({}), 250);
      return;
    }
    if (t.name === 'sbq') {
      q = t.value;
      draw();
      return;
    }
    if (t.name === 'sbscn') {
      scn = t.value;
      return;
    }
    if (t.name === 'sbun' && upf) {
      upf.n = t.value;
      return;
    }
  });
  B.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.t) {
      setAt({[t.dataset.t]: t.checked});
      return;
    }
    if (t.dataset.rf) {
      const r = Object.assign({}, AT.rnd || {}),
        id = t.dataset.rf,
        fq = FREQ.find(x => x[1] === +t.value);
      if (r[id] && fq) {
        r[id] = Object.assign({}, r[id], {a: fq[1], b: fq[2]});
        setAt({rnd: r});
      }
      return;
    }
    if (t.name === 'sbuc' && upf) {
      upf.c = t.value;
      return;
    }
    if (t.name === 'sbul' && upf) {
      upf.loop = t.checked;
      return;
    }
    if (t.dataset.upf !== undefined && t.files && t.files[0]) {
      const f = t.files[0];
      if (f.size > 1.5e6) {
        busy = 'Questo file è troppo grande: al massimo 1,5 MB.';
        draw();
        return;
      }
      upf = {
        file: f,
        n: f.name
          .replace(/\.[^.]+$/, '')
          .replace(/[_-]+/g, ' ')
          .slice(0, 40),
        c: 'tuoi',
        loop: false
      };
      busy = '';
      draw();
    }
  });
  B.addEventListener('click', async e => {
    const t = e.target.closest('button');
    if (!t) return;
    if (t.dataset.close !== undefined) {
      open(false);
      return;
    }
    if (t.dataset.p) {
      const x = byId(t.dataset.p);
      if (!x) return;
      if (x.loop) toggleLoop(x.id);
      else fire(x.id);
      return;
    }
    if (t.dataset.rep) {
      toggleRep(t.dataset.rep);
      return;
    }
    if (t.dataset.fav) {
      const f = (BK.fav || []).slice(),
        i = f.indexOf(t.dataset.fav);
      if (i >= 0) f.splice(i, 1);
      else f.push(t.dataset.fav);
      setBk({fav: f});
      return;
    }
    if (t.dataset.cat) {
      cat = t.dataset.cat;
      LS.s('eco-sb-cat', cat);
      draw();
      return;
    }
    if (t.dataset.pm) {
      pm = t.dataset.pm;
      draw();
      return;
    }
    if (t.dataset.dist) {
      dist = t.dataset.dist;
      draw();
      return;
    }
    if (t.dataset.room) {
      setAt({room: t.dataset.room});
      return;
    }
    if (t.dataset.out) {
      here = t.dataset.out === 'pc';
      LS.s('eco-sb-qui', here ? '1' : '0');
      if (here) SND.ac();
      setAt({out: t.dataset.out});
      return;
    }
    if (t.dataset.mx) {
      const m = Object.assign({}, AT.mix || {});
      delete m[t.dataset.mx];
      setAt({mix: m});
      return;
    }
    if (t.dataset.rx) {
      const r = Object.assign({}, AT.rnd || {});
      delete r[t.dataset.rx];
      setAt({rnd: r});
      return;
    }
    if (t.dataset.stopall !== undefined) {
      setAt({mix: {}, rnd: {}, k: ''});
      return;
    }
    if (t.dataset.scsave !== undefined) {
      const n = (scn || '').trim() || 'Scena ' + ((BK.scene || []).length + 1);
      setBk({scene: (BK.scene || []).concat({n, mix: AT.mix || {}, rnd: AT.rnd || {}, room: AT.room || 'aperto'})});
      scn = '';
      return;
    }
    if (t.dataset.scn) {
      const s = (BK.scene || [])[+t.dataset.scn];
      if (s) setAt({mix: s.mix || {}, rnd: s.rnd || {}, room: s.room || 'aperto'});
      return;
    }
    if (t.dataset.scx) {
      if (!t.classList.contains('armed')) {
        t.classList.add('armed');
        t.textContent = 'Elimina';
        setTimeout(() => {
          if (t.isConnected) {
            t.classList.remove('armed');
            t.textContent = '×';
          }
        }, 3000);
        return;
      }
      const L = (BK.scene || []).slice();
      L.splice(+t.dataset.scx, 1);
      setBk({scene: L});
      return;
    }
    if (t.dataset.upx !== undefined) {
      upf = null;
      busy = '';
      draw();
      return;
    }
    if (t.dataset.upgo !== undefined && upf) {
      const u = upf;
      busy = 'Carico il suono…';
      draw();
      try {
        const url = await new Promise((res, rej) => {
          const r = new FileReader();
          r.onload = () => res(r.result);
          r.onerror = rej;
          r.readAsDataURL(u.file);
        });
        // prima di salvarlo, controllo che il browser sappia suonarlo
        const c = SND.ac();
        if (c)
          await new Promise((res, rej) =>
            c.decodeAudioData(Uint8Array.from(atob(url.split(',')[1]), ch => ch.charCodeAt(0)).buffer, res, rej)
          );
        const id = rid(),
          v = Date.now(),
          parts = [];
        for (let i = 0; i < url.length; i += 700000) parts.push(url.slice(i, i + 700000));
        for (let i = 0; i < parts.length; i++) await F.setDoc(D('suonifile', `${id}-${i}`), {s: parts[i], v});
        setBk({
          user: (BK.user || []).concat({id, n: (u.n || 'Suono').trim().slice(0, 40), c: u.c, loop: !!u.loop, parts: parts.length, v})
        });
        upf = null;
        busy = '';
        cat = u.c;
        LS.s('eco-sb-cat', cat);
      } catch (x) {
        busy = 'Questo file non si riesce a suonare: prova con un MP3 o un OGG.';
      }
      draw();
      return;
    }
    if (t.dataset.udel) {
      const id = t.dataset.udel,
        u = (BK.user || []).find(x => x.id === id);
      if (!u) return;
      if (!t.classList.contains('armed')) {
        t.classList.add('armed');
        t.textContent = 'Elimina';
        setTimeout(() => {
          if (t.isConnected) {
            t.classList.remove('armed');
            t.textContent = '×';
          }
        }, 3000);
        return;
      }
      const m = Object.assign({}, AT.mix || {}),
        r = Object.assign({}, AT.rnd || {});
      delete m[`u:${id}`];
      delete r[`u:${id}`];
      setBk({user: (BK.user || []).filter(x => x.id !== id), fav: (BK.fav || []).filter(x => x !== `u:${id}`)});
      setAt({mix: m, rnd: r});
      for (let i = 0; i < u.parts; i++) F.deleteDoc(D('suonifile', `${id}-${i}`)).catch(() => {});
      return;
    }
  });
  // i tasti 1–0 suonano i preferiti, anche col cassetto chiuso; Esc lo chiude
  addEventListener('keydown', e => {
    const tg = e.target;
    if (e.ctrlKey || e.metaKey || e.altKey || (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)))) return;
    if (e.key === 'Escape' && !B.hidden) {
      open(false);
      return;
    }
    const i = KEYS.indexOf(e.key);
    if (i < 0) return;
    const id = (BK.fav || [])[i],
      x = id && byId(id);
    if (!x) return;
    e.preventDefault();
    if (x.loop) toggleLoop(id);
    else fire(id);
  });
  // ------- ascoltare
  F.onSnapshot(
    D('stato', 'atmo'),
    d => {
      const o = d.exists() ? d.data() : {};
      if (drag) return;
      AT = o;
      if (AT.k && !AT.mix) AT.mix = {[AT.k === 'scontro' ? 'tamburi' : AT.k]: 1};
      draw();
      applyLocal();
      btn.innerHTML = `${gi('suoni')}Suoni` + (Object.keys(AT.mix || {}).length ? ` · ${Object.keys(AT.mix).length}` : '');
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'banco'),
    {includeMetadataChanges: true},
    d => {
      if (d.metadata.hasPendingWrites) return;
      if (!d.metadata.fromCache) bkOk = true;
      BK = Object.assign({fav: [], scene: [], user: []}, d.exists() ? d.data() : {});
      SND.setUser(BK.user);
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'schermo'),
    d => {
      SCR = d.exists() ? d.data() : null;
      draw();
    },
    () => {}
  );
  F.onSnapshot(
    D('scontro', 'stato'),
    d => {
      const was = !!(FT && FT.on);
      FT = d.exists() ? d.data() : null;
      if (was !== !!(FT && FT.on)) applyLocal();
    },
    () => {}
  );
  F.onSnapshot(
    D('stato', 'sfx'),
    d => {
      const q2 = (d.exists() && d.data().q) || [];
      Q = q2;
      if (!amOutput()) {
        lastAt = Math.max(lastAt, ...q2.map(x => x.at || 0));
        return;
      }
      q2.filter(x => x.at > lastAt && Date.now() - x.at < 8000 && !mine.has(x.i)).forEach(x => SND.play(x.s, x));
      lastAt = Math.max(lastAt, ...q2.map(x => x.at || 0));
    },
    () => {}
  );
  if (!B.hidden) draw();
}
