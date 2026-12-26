// la pagina del master: le carte dei personaggi, le sezioni, la parola segreta. I comandi stanno in regia.js, il resto in un modulo per sezione
import {ready, table, sendCmd, waiting, NET} from './sync.js';
import {spia, manca} from './guardia.js';
spia({
  NET,
  Rg: () => {
    location.hash = 'tavolo';
    if (window.__regia) window.__regia.apri('lnk');
  }
});
import {showInvite} from './invito.js';
// il menu degli strumenti che servono di rado
const MEN = document.getElementById('menu'),
  MNP = document.getElementById('menp'),
  menSet = on => {
    MNP.hidden = !on;
    MEN.setAttribute('aria-expanded', on);
  };
MEN.addEventListener('click', () => {
  menSet(MNP.hidden);
  if (!MNP.hidden) {
    const b = MNP.querySelector('button:not([hidden]),a');
    if (b) b.focus({preventScroll: true});
  }
});
document.addEventListener('click', e => {
  if (!MNP.hidden && !e.target.closest('#menu')) menSet(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !MNP.hidden) {
    menSet(false);
    MEN.focus();
  }
});
document.getElementById('invita').addEventListener('click', () => showInvite(table));
document.getElementById('copia').addEventListener('click', () => {
  if (!F) return;
  import('./archivio.js').then(m => m.showArchive({F, db, table, getKey: () => qkey})).catch(e => manca('copia', e));
});
const PG = window.PG,
  $ = s => document.querySelector(s);
const esc = s =>
  String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
const docs = {},
  cmds = {},
  MH = {},
  HPV = {};
let F = null,
  db = null;
const ago = t => {
  if (!t) return '';
  const s = (Date.now() - t) / 1000;
  return s < 60
    ? 'ora'
    : s < 3600
      ? `${Math.floor(s / 60)} min fa`
      : s < 86400
        ? `${Math.floor(s / 3600)} h fa`
        : `${Math.floor(s / 86400)} g fa`;
};
const pips = (l, m, sq) => {
  let h = '';
  for (let i = 0; i < m; i++) h += '<i class="' + (i < l ? 'f' : '') + (sq ? ' sq' : '') + '"></i>';
  return h;
};
function stressOf(p) {
  const d = docs[p.id],
    w = waiting(cmds[p.id], 'stress').pop();
  return w ? {n: w.stress, wait: true} : {n: d && d.sum ? d.sum.st || 0 : 0, wait: false};
}
function card(p) {
  const d = docs[p.id],
    s = d && d.sum,
    st = stressOf(p);
  const vars = `--a:${p.accent};--sf:${p.surface};--s2:${p.s2};--ln:${p.line};--mu:${p.muted};--f:${p.font}`;
  const on = d && d.seen && Date.now() - d.seen < 150000;
  let h =
    `<div class="hd"><div class="th" style="--th:url(${p.thumb})"></div><div><h2>${esc(p.name)}</h2><p>${esc(p.role)}` +
    (s ? ` · ${s.L}° livello` : '') +
    '</p></div></div>';
  h += '<span class="dot' + (on ? ' on' : '') + '"><i></i>' + (on ? 'al tavolo' : d && d.seen ? ago(d.seen) : '') + '</span>';
  if (!s) {
    h += '<p class="none">Non ancora al tavolo.</p>';
  } else {
    const hp = Math.max(0, s.hp | 0),
      pct = Math.max(0, Math.min(100, (100 * hp) / s.hpM)),
      hc = pct > 50 ? 'var(--good)' : pct > 25 ? '#e3c77a' : 'var(--danger)';
    if (s.hp <= 0)
      h +=
        '<div class="ko">' +
        (s.ds && s.ds[1] >= 3 ? 'Morto' : s.stable ? 'Stabile' : 'A terra') +
        '<small>successi <span class="pp">' +
        pips(s.ds ? s.ds[0] : 0, 3, 1) +
        '</span> fallimenti <span class="pp">' +
        pips(s.ds ? s.ds[1] : 0, 3, 1) +
        '</span></small></div>';
    else
      h +=
        `<div class="hp" style="--hc:${hc}"><b>${hp}<span> / ${s.hpM}</span></b>` +
        (s.thp ? `<em>+${s.thp} temporanei</em>` : '<em></em>') +
        `<div class="bar"><i style="width:${pct}%"></i>` +
        (s.thp ? `<u style="width:${Math.min(100, (100 * s.thp) / s.hpM)}%"></u>` : '') +
        '</div></div>';
    // il master toglie o ridà punti ferita da qui: arrivano sul telefono, che fa i conti (temporanei, concentrazione) e permette di annullare
    const wq = waiting(cmds[p.id], 'hp'),
      hw = wq.length;
    h +=
      '<div class="mhp' +
      (hw ? ' wait' : '') +
      `"><input type="number" min="1" max="999" inputmode="numeric" placeholder="PF" data-mh="${p.id}" value="${esc(MH[p.id] || '')}" aria-label="Punti ferita da togliere o ridare a ${esc(p.short)}"><button type="button" data-mhd="${p.id}">Danno</button><button type="button" data-mhc="${p.id}">Cura</button>` +
      (hw
        ? '<small>' +
          (on ? 'in arrivo…' : 'arriverà quando apre la scheda: ' + wq.map(x => (x.t === 'dmg' ? '−' : '+') + x.n).join(', ')) +
          '</small>'
        : '') +
      '</div>';
    const iniOk = s.ini && Date.now() - s.ini.t < 3 * 3600e3;
    h +=
      `<dl class="vit"><div><dt>CA</dt><dd>${s.ac}</dd></div><div class="` +
      (iniOk ? 'hi' : '') +
      '"><dt>Iniz.</dt><dd>' +
      (iniOk ? esc(s.ini.v) : '—') +
      `</dd></div><div><dt>Perc.</dt><dd>${s.pp}</dd></div><div><dt>CD</dt><dd>${s.dc || '—'}</dd></div><div><dt>Vel.</dt><dd>${s.spd} m</dd></div></dl>`;
    let t = '';
    (s.cond || []).forEach(c => (t += `<span class="tg bad">${esc(c)}</span>`));
    if (s.exh) t += `<span class="tg bad">Indebolimento ${s.exh}</span>`;
    if (s.fear) t += `<span class="tg bad">${esc(s.fearN)}</span>`;
    if (s.conc) t += `<span class="tg c">◆ ${esc(s.conc)}</span>`;
    (s.fx || []).forEach(f => (t += `<span class="tg ok">${esc(f)}</span>`));
    if (s.insp) t += '<span class="tg c">Ispirazione</span>';
    h += `<div class="tags">${t}</div>`;
    let pl = '';
    (s.sl || []).forEach(
      x =>
        (pl +=
          '<div class="pool"><span>' +
          (/^\d/.test(x.n) ? 'Slot di ' : '') +
          `${esc(x.n)}</span><span class="pp">${pips(x.l, x.m)}</span></div>`)
    );
    (s.res || []).forEach(
      x =>
        (pl +=
          `<div class="pool"><span>${esc(x.n)}</span><span class="pp">` +
          (x.m > 6 ? `<b>${x.l} / ${x.m}</b>` : pips(x.l, x.m)) +
          '</span></div>')
    );
    pl += `<div class="pool"><span>Dadi Vita</span><span class="pp">${pips(s.hd, s.L, 1)}</span></div>`;
    h += `<div class="pools">${pl}</div>`;
  }
  h +=
    '<div class="st' +
    (st.wait ? ' wait' : '') +
    `"><span>Punti Stress</span><button data-id="${p.id}" data-v="-1" aria-label="Meno stress a ${esc(p.short)}"` +
    (st.n ? '' : ' disabled') +
    `>−</button><b>${st.n}</b><button data-id="${p.id}" data-v="1" aria-label="Più stress a ${esc(p.short)}">+</button></div>`;
  if (s && s.last) h += `<p class="last"><b>${esc(s.last.v)}</b>${esc(s.last.l)} · ${ago(s.last.t)}</p>`;
  return '<article class="pg' + (s && s.hp <= 0 ? ' down' : '') + (s ? '' : ' idle') + `" data-pg="${p.id}" style="${vars}">${h}</article>`;
}
function render() {
  const ss = PG.map(p => docs[p.id] && docs[p.id].sum).filter(Boolean),
    fight = ss.some(s => s.round > 0);
  const rd = $('#rd');
  const r = Math.max(0, ...ss.map(s => s.round || 0));
  rd.hidden = !r;
  rd.textContent = `Round ${r}`;
  const order = PG.slice();
  if (fight)
    order.sort((a, b) => {
      const x = docs[a.id] && docs[a.id].sum && docs[a.id].sum.ini,
        y = docs[b.id] && docs[b.id].sum && docs[b.id].sum.ini;
      return (y ? parseInt(y.v, 10) : -99) - (x ? parseInt(x.v, 10) : -99);
    });
  const fa = document.activeElement,
    fid = fa && fa.dataset && fa.dataset.mh;
  $('#grid').innerHTML = order.map(card).join('');
  // chi perde o recupera PF: il numero sale dalla carta, come sullo schermo del tavolo
  PG.forEach(p => {
    const s = docs[p.id] && docs[p.id].sum;
    if (!s) {
      HPV[p.id] = null;
      return;
    }
    const tot = Math.max(0, s.hp | 0) + (s.thp | 0),
      pv = HPV[p.id];
    HPV[p.id] = tot;
    if (pv == null || pv === tot || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const a = document.querySelector(`.pg[data-pg="${p.id}"]`);
    if (!a) return;
    // il numero sta fuori dalla carta, così un nuovo disegno della griglia non lo interrompe
    const r = a.getBoundingClientRect(),
      f = document.createElement('b');
    f.className = 'mhpf ' + (tot < pv ? 'dn' : 'up');
    f.textContent = (tot < pv ? '−' : '+') + Math.abs(tot - pv);
    f.style.left = `${r.left + r.width / 2}px`;
    f.style.top = `${r.top + 118}px`;
    document.body.appendChild(f);
    a.classList.add(tot < pv ? 'hit' : 'heal');
    setTimeout(() => f.remove(), 1700);
  });
  if (fid) {
    const i = document.querySelector(`[data-mh="${fid}"]`);
    if (i) {
      i.focus();
      try {
        const v = i.value;
        i.value = '';
        i.value = v;
      } catch (x) {}
    }
  }
}
document.addEventListener('input', e => {
  const i = e.target.closest('[data-mh]');
  if (i) MH[i.dataset.mh] = i.value;
});
function mhSend(id, t) {
  const n = parseInt(MH[id] || '', 10);
  if (!(n > 0) || !F) return;
  MH[id] = '';
  queue(id, {op: 'hp', t: t, n: Math.min(999, n)});
}
// il comando va in fila sul tavolo; qui si segna subito come «in arrivo»
function queue(id, c) {
  const [o, p] = sendCmd(F, db, id, c);
  cmds[id] = Object.assign({}, cmds[id], {q: Object.assign({}, cmds[id] && cmds[id].q, {[o.k]: o})});
  render();
  p.catch(() => {});
}
document.addEventListener('keydown', e => {
  const i = e.target.closest && e.target.closest('[data-mh]');
  if (i && e.key === 'Enter') {
    e.preventDefault();
    mhSend(i.dataset.mh, e.shiftKey ? 'heal' : 'dmg');
  }
});
document.addEventListener('click', e => {
  const d = e.target.closest('[data-mhd],[data-mhc]');
  if (d) {
    mhSend(d.dataset.mhd || d.dataset.mhc, d.dataset.mhd ? 'dmg' : 'heal');
    return;
  }
});
document.addEventListener('click', e => {
  const b = e.target.closest('.st button');
  if (!b || !F) return;
  const id = b.dataset.id,
    cur = stressOf({id}).n,
    n = Math.max(0, cur + +b.dataset.v);
  if (n === cur) return;
  queue(id, {op: 'stress', stress: n});
});

/* sessioni: titolo, preparazione (protetta dalla parola del master) e riassunto per i giocatori */
let drag = null;
const byDate = list =>
  list
    .map((x, i) => ({x, i}))
    .sort((a, b) => (b.x.dt || '9').localeCompare(a.x.dt || '9') || a.i - b.i)
    .map(o => o.x.id);
const SES = {},
  PREP = {};
window.__ecoPrep = PREP;
window.__ecoPrepOk = false;
window.__ecoAgg = () => false;
const open_ = new Set(),
  dirty = {},
  timers = {},
  keyCbs = [];
let word = null,
  qkey = null,
  unPrep = null;
try {
  word = localStorage.getItem('eco-parola');
} catch (e) {}
async function keyOf(w) {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${table}:${w}`));
  return [...new Uint8Array(b)]
    .map(x => x.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 40);
}
function lockUI() {
  const l = $('#lock');
  $('#blocca').hidden = !qkey;
  l.hidden = !!(qkey || word);
  l.innerHTML =
    qkey || word
      ? ''
      : '<input id="parola" type="password" placeholder="Parola del master" autocomplete="current-password" aria-label="Parola del master"><button class="bt" id="apri" type="button">Apri</button>';
}
function ordered() {
  return Object.values(SES).sort((a, b) => (b.n || 0) - (a.n || 0) || (a.id < b.id ? 1 : a.id > b.id ? -1 : 0));
}
function grow(t) {
  if (!t.offsetParent) return;
  t.style.height = 'auto';
  t.style.height = `${Math.max(150, t.scrollHeight + 2)}px`;
}
addEventListener('resize', () =>
  document.querySelectorAll('#slist .ss:not(.closed) .sb > label textarea, #slist .ss:not(.closed) .prv textarea').forEach(grow)
);
addEventListener('eco-pane', e => {
  if (e.detail && e.detail.p === 'sessioni')
    setTimeout(
      () => document.querySelectorAll('#slist .ss:not(.closed) .sb > label textarea, #slist .ss:not(.closed) .prv textarea').forEach(grow),
      0
    );
});
function art(x) {
  const a = document.createElement('article');
  a.className = 'ss';
  a.dataset.id = x.id;
  a.innerHTML =
    '<div class="sr"><button class="grip" type="button" aria-label="Sposta la sessione" title="Trascina per spostarla (o frecce ↑ ↓)"><svg viewBox="0 0 10 16" aria-hidden="true"><circle cx="2.5" cy="2.5" r="1.5"/><circle cx="7.5" cy="2.5" r="1.5"/><circle cx="2.5" cy="8" r="1.5"/><circle cx="7.5" cy="8" r="1.5"/><circle cx="2.5" cy="13.5" r="1.5"/><circle cx="7.5" cy="13.5" r="1.5"/></svg></button><button class="tg2" type="button" aria-label="Apri o chiudi">▾</button><input class="tt" aria-label="Titolo della sessione"><label class="dl">nel mondo<input class="dm" placeholder="es. 12 Floris, 100 DfI" autocomplete="off"></label><label class="dl">al tavolo<input class="dt" type="date"></label><span class="sv"></span><button class="bt del" type="button">Elimina</button></div><div class="sb"><div class="pcol"><label class="fl prv"><span>Preparazione<small>solo per il master</small></span><div class="pw"></div></label></div><label class="fl"><span>Riassunto<small>lo leggono i giocatori</small></span><textarea class="rs" placeholder="Com’è andata, cosa ricordano i personaggi"></textarea></label></div>';
  return a;
}
function fill(a, x) {
  const tt = a.querySelector('.tt'),
    rs = a.querySelector('.rs'),
    pw = a.querySelector('.pw');
  if (document.activeElement !== tt && !dirty[`${x.id}:s`]) tt.value = x.titolo || '';
  ['dm', 'dt'].forEach(k => {
    const el = a.querySelector(`.${k}`);
    if (document.activeElement !== el && !dirty[`${x.id}:s`] && el.value !== (x[k] || '')) el.value = x[k] || '';
  });
  if (document.activeElement !== rs && !dirty[`${x.id}:s`] && rs.value !== (x.riassunto || '')) {
    rs.value = x.riassunto || '';
    grow(rs);
  }
  if (!qkey) {
    pw.innerHTML = '<div class="lockd">Inserisci la parola del master per vedere e scrivere la preparazione.</div>';
  } else {
    let pr = pw.querySelector('textarea');
    if (!pr) {
      pw.innerHTML = '<textarea class="pr" placeholder="Cosa può succedere, chi incontreranno, cosa tenere a mente"></textarea>';
      pr = pw.querySelector('textarea');
    }
    pr.disabled = !window.__ecoPrepOk;
    const v = (PREP[x.id] && PREP[x.id].testo) || '';
    if (document.activeElement !== pr && !dirty[`${x.id}:p`] && pr.value !== v) {
      pr.value = v;
      grow(pr);
    }
  }
  a.classList.toggle('closed', !open_.has(x.id));
  a.querySelector('.tg2').textContent = open_.has(x.id) ? '▾' : '▸';
  if (window.__mods) window.__mods.fill(a, x.id);
  if (window.__reg) window.__reg.fill(a, x.id);
  if (open_.has(x.id))
    a.querySelectorAll('.sb > label textarea, .sb .prv textarea').forEach(t => {
      if (document.activeElement !== t) grow(t);
    });
}
function renderS() {
  if (drag && drag.on) {
    drag.re = 1;
    return;
  }
  const L = $('#slist'),
    list = ordered();
  sordUI(list);
  if (!list.length) {
    if (!L.querySelector('.sempty'))
      L.innerHTML =
        '<p class="sempty">Ancora nessuna sessione. «Nuova sessione» crea la pagina della prossima serata: la prepari prima e, a serata finita, ci trovi la cronaca e il riassunto.</p>';
    return;
  }
  if (!open_.size && list.length) open_.add(list[0].id);
  [...L.children].forEach(a => {
    if (!SES[a.dataset.id]) a.remove();
  });
  list.forEach((x, i) => {
    let a = L.querySelector(`[data-id="${CSS.escape(x.id)}"]`);
    if (!a) a = art(x);
    if (L.children[i] !== a) L.insertBefore(a, L.children[i] || null);
    fill(a, x);
  });
  if (window.__cxSesHint) window.__cxSesHint();
}
function mark(id, t) {
  const a = $(`#slist [data-id="${CSS.escape(id)}"]`);
  if (a) a.querySelector('.sv').textContent = t;
}
function saveS(id, kind, now) {
  clearTimeout(timers[id + kind]);
  mark(id, '…');
  const go = () => {
    delete timers[id + kind];
    const tok = (dirty[`${id}:${kind}`] = Date.now() + Math.random()),
      fine = () => {
        if (dirty[`${id}:${kind}`] === tok) dirty[`${id}:${kind}`] = 0;
        mark(id, 'salvato');
      };
    const a = $(`#slist [data-id="${CSS.escape(id)}"]`);
    if (!a || !F) return;
    const x = SES[id] || {};
    if (kind === 's') {
      const o = {
        n: x.n || 1,
        titolo: a.querySelector('.tt').value.trim() || `Sessione ${x.n || 1}`,
        riassunto: a.querySelector('.rs').value,
        dm: a.querySelector('.dm').value.trim(),
        dt: a.querySelector('.dt').value,
        at: Date.now()
      };
      SES[id] = Object.assign({id}, o);
      F.setDoc(F.doc(db, 'tavoli', table, 'sessioni', id), o)
        .then(fine)
        .catch(() => mark(id, 'non salvato'));
    } else if (qkey) {
      const pr = a.querySelector('.pr');
      const o = {testo: pr.value, at: Date.now()};
      PREP[id] = Object.assign({}, PREP[id], o);
      F.setDoc(F.doc(db, 'tavoli', table, 'quaderni', qkey, 'prep', id), o, {merge: true})
        .then(fine)
        .catch(() => mark(id, 'non salvato'));
    }
  };
  if (now) go();
  else timers[id + kind] = setTimeout(go, 700);
}
// finestra chiusa o messa da parte subito dopo aver scritto: si salva senza aspettare
const flushS = () => {
  for (const k in timers) {
    const m = k.match(/^(.*)([sp])$/);
    if (m) saveS(m[1], m[2], 1);
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden) flushS();
});
addEventListener('pagehide', flushS);
document.addEventListener('input', e => {
  const a = e.target.closest('.ss');
  if (!a || e.target.closest('.mods,.rg')) return;
  const id = a.dataset.id;
  if (e.target.matches('textarea')) grow(e.target);
  if (e.target.matches('.pr')) {
    dirty[`${id}:p`] = 1;
    saveS(id, 'p');
  } else {
    dirty[`${id}:s`] = 1;
    saveS(id, 's');
  }
});
document.addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('.tg2')) {
    const id = t.closest('.ss').dataset.id;
    open_.has(id) ? open_.delete(id) : open_.add(id);
    renderS();
    return;
  }
  if (t.closest('.del')) {
    const b = t.closest('.del'),
      id = b.closest('.ss').dataset.id;
    if (!b.classList.contains('armed')) {
      b.classList.add('armed');
      b.textContent = 'Conferma';
      setTimeout(() => {
        b.classList.remove('armed');
        b.textContent = 'Elimina';
      }, 3500);
      return;
    }
    delete SES[id];
    if (window.__reg) window.__reg.drop(id);
    renderS();
    if (F) {
      F.deleteDoc(F.doc(db, 'tavoli', table, 'sessioni', id)).catch(() => {});
      if (qkey) F.deleteDoc(F.doc(db, 'tavoli', table, 'quaderni', qkey, 'prep', id)).catch(() => {});
    }
    return;
  }
  if (t.id === 'nuova') {
    const id = newSes();
    if (!id) return;
    const a = $(`#slist [data-id="${id}"]`);
    const f = a && (a.querySelector('.pr') || a.querySelector('.rs'));
    if (f) f.focus();
    return;
  }
  if (t.id === 'apri') {
    const v = $('#parola').value.trim();
    if (!v) return;
    word = v;
    try {
      localStorage.setItem('eco-parola', v);
    } catch (x) {}
    await openPrep();
    return;
  }
  if (t.id === 'blocca') {
    word = null;
    try {
      localStorage.removeItem('eco-parola');
    } catch (x) {}
    if (unPrep) unPrep();
    unPrep = null;
    qkey = null;
    window.__ecoPrepOk = false;
    for (const k in PREP) delete PREP[k];
    lockUI();
    renderS();
    keyCbs.forEach(f => f());
  }
});
// una sessione nuova con la data di oggi (anche dal tasto «Registra» in alto)
function newSes() {
  if (!F) return null;
  const n = Math.max(0, ...Object.values(SES).map(x => x.n || 0)) + 1,
    id = `s${Date.now().toString(36)}`;
  const td = new Date(),
    o = {
      n,
      titolo: `Sessione ${n}`,
      riassunto: '',
      dm: '',
      dt: `${td.getFullYear()}-${String(td.getMonth() + 1).padStart(2, '0')}-${String(td.getDate()).padStart(2, '0')}`,
      at: Date.now()
    };
  SES[id] = Object.assign({id}, o);
  open_.clear();
  open_.add(id);
  renderS();
  dirty[`${id}:s`] = 1;
  F.setDoc(F.doc(db, 'tavoli', table, 'sessioni', id), o)
    .then(() => {
      dirty[`${id}:s`] = 0;
    })
    .catch(() => {});
  return id;
}
window.__ecoNewSes = newSes;
window.__ecoSes = () => Object.values(SES);
/* l'ordine delle sessioni: si trascinano dalla maniglia (o con le frecce) e il numero segue il posto, dalla più vecchia (1) alla più recente */
function sordUI(list) {
  const b = $('#sord');
  if (!b) return;
  const ids = list.map(x => x.id);
  b.hidden = list.filter(x => x.dt).length < 2 || byDate(list).join() === ids.join();
}
function renumber(ids, who) {
  const N = ids.length,
    ch = [];
  ids.forEach((id, i) => {
    const x = SES[id];
    if (!x) return;
    const n = N - i;
    if ((x.n || 0) === n) return;
    const o = {n};
    if (!dirty[`${id}:s`] && /^Sessione \d+$/.test(String(x.titolo || '').trim())) o.titolo = `Sessione ${n}`;
    Object.assign(x, o);
    ch.push([id, o]);
  });
  renderS();
  if (!ch.length) return;
  (who || []).forEach(id => {
    const a = $(`#slist [data-id="${CSS.escape(id)}"]`);
    if (a) {
      a.classList.remove('moved');
      void a.offsetWidth;
      a.classList.add('moved');
    }
  });
  ch.forEach(([id, o]) => {
    if (F)
      F.setDoc(F.doc(db, 'tavoli', table, 'sessioni', id), o, {merge: true})
        .then(() => mark(id, 'salvato'))
        .catch(() => mark(id, 'non salvato'));
  });
}
function dragMove() {
  const d = drag;
  if (!d || !d.on) return;
  const L = d.L,
    top = L.getBoundingClientRect().top,
    want = d.y - top - d.off,
    mid = want + d.a.offsetHeight / 2;
  const sib = [...L.children].filter(x => x !== d.a && x.dataset.id);
  let ref = null;
  for (const s of sib)
    if (mid < s.offsetTop + s.offsetHeight / 2) {
      ref = s;
      break;
    }
  if (ref !== d.a.nextElementSibling && !(ref === null && d.a === L.lastElementChild)) {
    const was = new Map(sib.map(s => [s, s.offsetTop]));
    L.insertBefore(d.a, ref);
    sib.forEach(s => {
      const dy = was.get(s) - s.offsetTop;
      if (!dy) return;
      s.style.transition = 'none';
      s.style.transform = `translateY(${dy}px)`;
      void s.offsetWidth;
      s.style.transition = 'transform .18s cubic-bezier(.2,.8,.2,1)';
      s.style.transform = '';
    });
  }
  d.a.style.transform = `translateY(${want - d.a.offsetTop}px)`;
}
function dragTick() {
  const d = drag;
  if (!d || !d.on) return;
  const e = 60,
    v = d.y < e ? -(e - d.y) / 3 : d.y > innerHeight - e ? (d.y - innerHeight + e) / 3 : 0;
  if (v) {
    scrollBy(0, Math.max(-18, Math.min(18, v)));
    dragMove();
  }
  d.raf = requestAnimationFrame(dragTick);
}
function dragEnd(ok) {
  const d = drag;
  if (!d) return;
  drag = null;
  cancelAnimationFrame(d.raf);
  if (!d.on) return;
  const L = d.L,
    a = d.a;
  L.classList.remove('dragging');
  if (d.shut) a.classList.remove('closed');
  a.style.transition = 'transform .18s cubic-bezier(.2,.8,.2,1)';
  a.style.transform = '';
  setTimeout(() => {
    a.classList.remove('lift');
    a.style.transition = '';
  }, 200);
  [...L.children].forEach(s => {
    if (s !== a) {
      s.style.transform = '';
      s.style.transition = '';
    }
  });
  if (ok)
    renumber(
      [...L.children].filter(x => x.dataset.id).map(x => x.dataset.id),
      [d.id]
    );
  else renderS();
  const g = a.querySelector('.grip');
  if (g) g.focus({preventScroll: true});
}
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('#slist .grip');
  if (!g || e.button) return;
  e.preventDefault();
  const a = g.closest('.ss');
  drag = {a, L: $('#slist'), id: a.dataset.id, y0: e.clientY, y: e.clientY, on: false, raf: 0};
  try {
    g.setPointerCapture(e.pointerId);
  } catch (x) {}
});
document.addEventListener('pointermove', e => {
  const d = drag;
  if (!d) return;
  d.y = e.clientY;
  if (!d.on) {
    if (Math.abs(d.y - d.y0) < 5) return;
    d.on = true;
    const L = d.L;
    d.shut = !d.a.classList.contains('closed');
    if (d.shut) d.a.classList.add('closed');
    d.off = d.y0 - L.getBoundingClientRect().top - d.a.offsetTop;
    L.classList.add('dragging');
    d.a.classList.add('lift');
    d.raf = requestAnimationFrame(dragTick);
  }
  e.preventDefault();
  dragMove();
});
document.addEventListener('pointerup', () => dragEnd(true));
document.addEventListener('pointercancel', () => dragEnd(false));
document.addEventListener('keydown', e => {
  const g = e.target.closest && e.target.closest('#slist .grip');
  if (!g) return;
  if (e.key === 'Escape' && drag) {
    dragEnd(false);
    return;
  }
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  const id = g.closest('.ss').dataset.id,
    ids = ordered().map(x => x.id),
    i = ids.indexOf(id),
    j = i + (e.key === 'ArrowUp' ? -1 : 1);
  if (j < 0 || j >= ids.length) return;
  ids.splice(i, 1);
  ids.splice(j, 0, id);
  renumber(ids, [id]);
  const ng = $(`#slist [data-id="${CSS.escape(id)}"] .grip`);
  if (ng) {
    ng.focus({preventScroll: true});
    ng.scrollIntoView({block: 'nearest'});
  }
});
document.addEventListener('click', e => {
  if (e.target.id !== 'sord') return;
  const list = ordered(),
    ids = byDate(list),
    moved = ids.filter((id, i) => list[i].id !== id);
  renumber(ids, moved);
});
window.__ecoOpenSes = id => {
  if (!SES[id]) return;
  open_.add(id);
  if (location.hash.slice(1).split('/')[0] !== 'sessioni') location.hash = 'sessioni';
  renderS();
};
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'parola') $('#apri').click();
});
async function openPrep() {
  if (!F || !word || !crypto.subtle) return;
  qkey = await keyOf(word);
  lockUI();
  keyCbs.forEach(f => f());
  if (unPrep) unPrep();
  unPrep = F.onSnapshot(
    F.collection(db, 'tavoli', table, 'quaderni', qkey, 'prep'),
    {includeMetadataChanges: true},
    q => {
      if (!q.metadata.fromCache) window.__ecoPrepOk = true;
      q.docs.forEach(d => {
        PREP[d.id] = d.data();
      });
      renderS();
    },
    () => {}
  );
  renderS();
}
/* tre pagine: il tavolo, le sessioni, il Codex. L'indirizzo ricorda dove sei (#sessioni, #codex/dorea) */
function route() {
  const h = location.hash.slice(1).split('/'),
    p = ['tavolo', 'sessioni', 'codex', 'mappa', 'biblioteca'].includes(h[0]) ? h[0] : 'tavolo';
  document.querySelectorAll('.pane').forEach(x => {
    x.hidden = x.id !== `p-${p}`;
  });
  document.querySelectorAll('.mtabs a').forEach(a => {
    a.classList.toggle('on', a.dataset.p === p);
    if (a.dataset.p === p) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  document.title =
    (p === 'tavolo'
      ? 'Il tavolo'
      : p === 'sessioni'
        ? 'Le sessioni'
        : p === 'codex'
          ? 'Il Codex'
          : p === 'mappa'
            ? 'La mappa'
            : 'La Biblioteca') + ' · I segreti di Dorea';
  dispatchEvent(new CustomEvent('eco-pane', {detail: {p, arg: h[1] || ''}}));
}
addEventListener('hashchange', route);
route();
lockUI();
render();
setInterval(render, 30000);
ready.then(x => {
  if (!x) return;
  F = x.F;
  db = x.db;
  import('./novita.js').then(m => m.master({getKey: () => qkey})).catch(() => {});
  import('./archivio.js').then(m => m.autoDaily({F, db, table, getKey: () => qkey})).catch(() => {});
  import('./penna.js').then(m => m.start()).catch(e => manca('penna', e));
  import('./moduli.js')
    .then(m => {
      m.start({F, db, table, getKey: () => qkey, PREP});
      renderS();
    })
    .catch(e => manca('moduli', e));
  import('./regia.js')
    .then(m => m.start({F, db, table, PG, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('regia', e));
  import('./inventario.js')
    .then(m => m.master({F, db, table, PG, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('inventario', e));
  import('./incanti.js').then(m => m.master({db, table})).catch(e => manca('incanti', e));
  import('./bestiario.js').then(m => m.master({getKey: () => qkey})).catch(e => manca('bestiario', e));
  import('./campomas.js')
    .then(m => m.master({PG, F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('campo', e));
  import('./oggetti.js')
    .then(m => m.master({PG, F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('oggetti', e));
  import('./regole.js')
    .then(m => m.master({F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('regole', e));
  import('./vista.js').then(m => m.master({F, D: (...p) => F.doc(db, 'tavoli', table, ...p), table})).catch(e => manca('vista', e));
  import('./cerca.js').then(m => m.start({PG})).catch(e => manca('cerca', e));
  import('./generatore.js').then(m => m.master({PG, getKey: () => qkey})).catch(e => manca('generatore', e));
  import('./scena.js')
    .then(m => m.master({F, db, table, PG, getKey: () => qkey, onKey: cb => keyCbs.push(cb)}))
    .catch(e => manca('scena', e));
  import('./registro.js')
    .then(m => {
      m.start({F, db, table, PG, getKey: () => qkey, onKey: cb => keyCbs.push(cb), SES});
      renderS();
    })
    .catch(e => manca('registro', e));
  import('./codex.js')
    .then(m => {
      m.master({F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb), root: $('#p-codex')});
      route();
    })
    .catch(e => manca('codex', e));
  import('./scriba.js')
    .then(m => m.start({F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb), SES, PREP}))
    .catch(e => manca('scriba', e));
  import('./banco.js').then(m => m.master({F, db, table})).catch(e => manca('banco', e));
  import('./mappa.js')
    .then(m => {
      m.master({F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb), root: $('#p-mappa')});
      route();
    })
    .catch(e => manca('mappa', e));
  import('./biblioteca.js')
    .then(m => {
      m.master({F, db, table, getKey: () => qkey, onKey: cb => keyCbs.push(cb), root: $('#p-biblioteca'), SES});
      route();
    })
    .catch(e => manca('biblioteca', e));
  // i cambi di stato del collegamento arrivano solo a chi li chiede: senza, «in linea» restava acceso anche a rete caduta
  let eraJ = '';
  F.onSnapshot(F.collection(db, 'tavoli', table, 'pg'), {includeMetadataChanges: true}, q => {
    NET.set(q.metadata.fromCache ? (NET.st === 'ok' ? 'off' : NET.st) : 'ok');
    q.docs.forEach(d => {
      docs[d.id] = d.data();
    });
    const j = JSON.stringify(docs);
    if (j === eraJ) return;
    eraJ = j;
    render();
  });
  F.onSnapshot(
    F.collection(db, 'tavoli', table, 'cmd'),
    q => {
      q.docs.forEach(d => {
        cmds[d.id] = d.data();
      });
      render();
    },
    () => {}
  );
  F.onSnapshot(
    F.collection(db, 'tavoli', table, 'sessioni'),
    q => {
      const seen = new Set();
      q.docs.forEach(d => {
        seen.add(d.id);
        SES[d.id] = Object.assign({id: d.id}, d.data());
      });
      for (const k in SES) if (!seen.has(k) && !dirty[`${k}:s`]) delete SES[k];
      renderS();
    },
    () => {}
  );
  if (word) openPrep();
});
