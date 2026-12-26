// la Biblioteca: il manuale di Homebrewery, che leggono tutti, e il quaderno del master (il testo di Notion, da un file Word),
// che resta dietro la parola finché il master non sceglie di mostrarne una parte ai giocatori.
// tavoli/{t}/biblioteca/manuale {v,n,c,src,at} + manuale-0…n {s,v}; tavoli/{t}/biblioteca/svelate {s}
// tavoli/{t}/quaderni/{k}/biblioteca/quaderno {v,n,c,file,at} + quaderno-0…n {s,v}
// Una sezione: {id,h:[capitolo,paragrafo],t:titolo,x:testo in markdown semplice}. I testi restano anche sul dispositivo (IndexedDB).
import {esc} from './attrezzi.js';
const crumb = s => (s.h || []).filter(x => x && x !== s.t);
const HB_ID = '2EU_dGhFYYHe';

/* ---------------- dal testo alle sezioni ---------------- */
const ENT = {
  '&nbsp;': ' ',
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&rsquo;': '’',
  '&lsquo;': '‘',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&egrave;': 'è',
  '&eacute;': 'é',
  '&agrave;': 'à',
  '&ograve;': 'ò',
  '&ugrave;': 'ù',
  '&igrave;': 'ì',
  '&Egrave;': 'È',
  '&hellip;': '…',
  '&mdash;': '—',
  '&ndash;': '–',
  '&laquo;': '«',
  '&raquo;': '»'
};
const dec = s =>
  s.replace(
    /&[a-z#0-9]+;/gi,
    m =>
      ENT[m] ||
      (/^&#\d+;$/.test(m)
        ? String.fromCharCode(+m.slice(2, -1))
        : /^&#x[0-9a-f]+;$/i.test(m)
          ? String.fromCharCode(parseInt(m.slice(3, -1), 16))
          : m)
  );
const cleanT = t =>
  String(t)
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
function fnv(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36);
}
const isToc = (t, raw) => {
  if (/^(contents|indice|sommario|table of contents|tavola dei contenuti)$/i.test(t)) return true;
  const L = raw.filter(l => l.trim());
  return L.length > 3 && L.filter(l => /\]\(#/.test(l)).length / L.length > 0.5;
};
function tidy(L) {
  return L.join('\n')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s*(\*\*\*+|---+|___+)\s*$/gm, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
// Markdown (anche quello di Homebrewery, con i suoi {{blocchi}}, \page e immagini): una sezione per ogni titolo #, ## e ###
function fromMarkdown(src, o) {
  o = o || {};
  let s = String(src || '').replace(/\r\n?/g, '\n');
  s = s
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/!\[[^\]]*\]\([^)]*\)(\{[^}\n]*\})?/g, '');
  s = s
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|tr|h\d|blockquote)>/gi, '\n')
    .replace(/<[^>\n]+>/g, '');
  s = dec(s);
  const out = [];
  let crumb = [],
    cur = null;
  const flush = () => {
    if (cur) {
      const raw = cur.x;
      cur.x = tidy(raw);
      if (cur.x && !isToc(cur.t, raw)) out.push({h: cur.h, t: cur.t, x: cur.x});
    }
    cur = null;
  };
  for (let line of s.split('\n')) {
    const tl = line.trim();
    if (/^\\(page|column|pagebreak|columnbreak)\b/i.test(tl)) continue;
    if (/^\{\{[^}]*$/.test(tl) || /^\}\}\s*$/.test(tl) || /^:+\s*$/.test(tl)) continue;
    line = line
      .replace(/\{\{(pageNumber|footnote|skipCounting|resetCounting|toc|wide|frontCover|insideCover|backCover)[^}]*\}\}/gi, '')
      .replace(/\{\{[^\s}]+\s+([^}]*)\}\}/g, '$1')
      .replace(/\{\{[^}]*\}\}/g, '')
      .replace(/\{[#.:a-z-][^{}\n]*\}\s*$/i, '');
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line.trim());
    if (m) {
      const lv = m[1].length,
        t = cleanT(m[2]);
      if (!t) continue;
      if (lv <= 3) {
        flush();
        crumb = crumb.slice(0, lv - 1);
        cur = {h: crumb.filter(Boolean), t, x: []};
        crumb[lv - 1] = t;
        continue;
      }
      if (cur) {
        cur.x.push('');
        cur.x.push(`**${t}**`);
      }
      continue;
    }
    if (cur) cur.x.push(line);
    else if (tl) cur = {h: [], t: o.title || 'Introduzione', x: [line]};
  }
  flush();
  return finalize(out);
}
function finalize(secs) {
  const seen = {},
    out = [];
  for (const s of secs) {
    const id = `s${fnv(`${s.h.join('›')}|${s.t}`)}`;
    const key = `${id}|${fnv(s.x)}`;
    if (seen[key]) continue;
    seen[key] = 1;
    let k = id,
      n = 1;
    while (out.some(o => o.id === k)) k = `${id}-` + ++n;
    out.push({id: k, h: s.h, t: s.t, x: s.x});
  }
  return out;
}
// un file Word (come l'esportazione di Notion): stili «Titolo 1/2/3» come capitoli, grassetti, corsivi ed elenchi
async function unzip(buf, want) {
  const u8 = new Uint8Array(buf),
    dv = new DataView(buf);
  let e = u8.length - 22;
  while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('zip');
  const n = dv.getUint16(e + 10, true);
  let p = dv.getUint32(e + 16, true);
  const out = {},
    td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const meth = dv.getUint16(p + 10, true),
      csz = dv.getUint32(p + 20, true),
      nl = dv.getUint16(p + 28, true),
      xl = dv.getUint16(p + 30, true),
      cl = dv.getUint16(p + 32, true),
      off = dv.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nl));
    p += 46 + nl + xl + cl;
    if (want.indexOf(name) < 0) continue;
    const st = off + 30 + dv.getUint16(off + 26, true) + dv.getUint16(off + 28, true),
      data = u8.subarray(st, st + csz);
    let raw = data;
    if (meth === 8)
      raw = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    out[name] = td.decode(raw);
  }
  return out;
}
async function fromDocx(buf) {
  const f = await unzip(buf, ['word/document.xml', 'word/styles.xml']);
  if (!f['word/document.xml']) throw new Error('docx');
  const P = new DOMParser(),
    W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    lvl = {};
  if (f['word/styles.xml']) {
    const sd = P.parseFromString(f['word/styles.xml'], 'application/xml');
    for (const st of sd.getElementsByTagNameNS(W, 'style')) {
      const id = st.getAttributeNS(W, 'styleId'),
        nm = st.getElementsByTagNameNS(W, 'name')[0],
        n = ((nm && nm.getAttributeNS(W, 'val')) || '').trim(),
        ol = st.getElementsByTagNameNS(W, 'outlineLvl')[0];
      const m = /^(?:heading|titolo)\s*(\d)$/i.exec(n);
      if (m) lvl[id] = +m[1];
      else if (/^(title|titolo)$/i.test(n)) lvl[id] = 1;
      else if (ol) lvl[id] = +ol.getAttributeNS(W, 'val') + 1;
    }
  }
  const d = P.parseFromString(f['word/document.xml'], 'application/xml'),
    body = d.getElementsByTagNameNS(W, 'body')[0],
    L = [];
  const on = (rp, tag) => {
    const x = rp && rp.getElementsByTagNameNS(W, tag)[0];
    if (!x) return false;
    const v = x.getAttributeNS(W, 'val');
    return v !== '0' && v !== 'false';
  };
  const para = p => {
    let s = '';
    for (const r of p.getElementsByTagNameNS(W, 'r')) {
      let t = '';
      for (const c of r.childNodes) {
        if (c.localName === 't') t += c.textContent;
        else if (c.localName === 'tab') t += ' ';
        else if (c.localName === 'br' || c.localName === 'cr') t += '\n';
      }
      if (!t) continue;
      const rp = r.getElementsByTagNameNS(W, 'rPr')[0];
      if (t.trim() && on(rp, 'b')) t = t.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1**$2**$3');
      else if (t.trim() && on(rp, 'i')) t = t.replace(/^(\s*)([\s\S]*?)(\s*)$/, '$1*$2*$3');
      s += t;
    }
    return s.replace(/\*\*\*\*/g, '');
  };
  for (const el of body.children) {
    if (el.localName === 'p') {
      const pp = el.getElementsByTagNameNS(W, 'pPr')[0],
        ps = pp && pp.getElementsByTagNameNS(W, 'pStyle')[0],
        lv = lvl[ps ? ps.getAttributeNS(W, 'val') : ''] || 0,
        t = para(el).trim();
      if (!t) {
        L.push('');
        continue;
      }
      if (lv) {
        L.push('');
        L.push(`${'#'.repeat(Math.min(lv, 6))} ${t.replace(/\*+/g, '')}`);
        L.push('');
        continue;
      }
      if (pp && pp.getElementsByTagNameNS(W, 'numPr')[0]) L.push(`- ${t.replace(/\n/g, ' ')}`);
      else {
        L.push(t);
        L.push('');
      }
    } else if (el.localName === 'tbl') {
      L.push('');
      for (const tr of el.getElementsByTagNameNS(W, 'tr'))
        L.push(
          '| ' +
            [...tr.getElementsByTagNameNS(W, 'tc')]
              .map(tc => [...tc.getElementsByTagNameNS(W, 'p')].map(para).join(' ').replace(/\|/g, '/').trim())
              .join(' | ') +
            ' |'
        );
      L.push('');
    }
  }
  return fromMarkdown(L.join('\n'));
}

/* ---------------- cercare ---------------- */
const STOP = new Set(
  'il lo la i gli le un uno una di da in con su per tra fra a e o ed ad al allo alla ai agli alle del dello della dei degli delle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle sul sullo sulla sui sugli sulle che non si come ma anche piu se e sono era erano essere ha hanno questo questa quello quella questi queste quelli quelle cui chi loro suo sua suoi sue lui lei ci ne mi ti vi del cosa dove quando'.split(
    ' '
  )
);
export const fold = s =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’‘`]/g, "'");
const toks = s =>
  fold(s)
    .split(/[^a-z0-9]+/)
    .filter(w => w.length > 1 && !STOP.has(w));
const stem = w => (w.length > 4 ? w.replace(/[aeio]$/, '') : w);
export function buildIndex(secs) {
  const docs = secs.map(s => {
    const tf = {},
      add = (w, k) => {
        w = stem(w);
        tf[w] = (tf[w] || 0) + k;
      };
    toks(s.t).forEach(w => add(w, 3));
    if (s.k) toks(s.k).forEach(w => add(w, 2));
    toks((s.h || []).join(' ')).forEach(w => add(w, 1.2));
    const b = toks(s.x);
    b.forEach(w => add(w, 1));
    return {s, tf, len: b.length + 6};
  });
  const df = {};
  docs.forEach(d => {
    for (const w in d.tf) df[w] = (df[w] || 0) + 1;
  });
  return {docs, df, N: docs.length, avg: docs.reduce((a, d) => a + d.len, 0) / (docs.length || 1)};
}
export function search(ix, q, lim, keep) {
  const qt = [...new Set(toks(q).map(stem))];
  if (!qt.length || !ix) return [];
  const fq = fold(q).trim(),
    res = [];
  for (const d of ix.docs) {
    if (keep && !keep(d.s)) continue;
    let sc = 0,
      all = true;
    for (const w of qt) {
      const f = d.tf[w];
      if (!f) {
        all = false;
        continue;
      }
      const df = ix.df[w];
      sc += (Math.log(1 + (ix.N - df + 0.5) / (df + 0.5)) * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * d.len) / ix.avg));
    }
    if (!sc) continue;
    const ft = fold(d.s.t);
    if (ft === fq) sc *= 3;
    else if (fq.length > 2 && ft.includes(fq)) sc *= 1.8;
    if (fq.length > 3 && fq.indexOf(' ') > 0 && fold(d.s.x).includes(fq)) sc *= 1.6;
    if (all && qt.length > 1) sc *= 1.5;
    if (d.s.dup) sc *= 0.6;
    res.push({s: d.s, sc});
  }
  return res.sort((a, b) => b.sc - a.sc).slice(0, lim || 40);
}
const plainMd = x =>
  String(x || '')
    .replace(/\*\*|__|(^|\s)\*|\*(\s|$)/g, '$1$2')
    .replace(/^\s*[-•]\s+/gm, '')
    .replace(/\|/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
function marks(t, q) {
  const qt = toks(q)
    .map(stem)
    .filter(w => w.length > 1);
  if (!qt.length) return esc(t);
  const ft = fold(t),
    R = [];
  for (const w of qt) {
    const re = new RegExp('(^|[^a-z0-9])(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '[a-z0-9]*)', 'g');
    let m;
    while ((m = re.exec(ft))) {
      R.push([m.index + m[1].length, m.index + m[0].length]);
      if (R.length > 60) break;
    }
  }
  R.sort((a, b) => a[0] - b[0]);
  let h = '',
    p = 0;
  for (const [a, b] of R) {
    if (a < p) continue;
    h += `${esc(t.slice(p, a))}<mark>${esc(t.slice(a, b))}</mark>`;
    p = b;
  }
  return h + esc(t.slice(p));
}
export function snippet(s, q, n) {
  n = n || 210;
  const x = plainMd(s.x),
    fx = fold(x),
    qt = toks(q).map(stem);
  let at = -1;
  for (const w of qt) {
    const i = fx.search(new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    if (i >= 0 && (at < 0 || i < at)) at = i;
  }
  const st = Math.max(0, (at < 0 ? 0 : at) - 50),
    cut = x.slice(st, st + n);
  return (st ? '…' : '') + marks(cut, q) + (x.length > st + n ? '…' : '');
}
// le sezioni del quaderno che ripetono il manuale: se quasi tutti i paragrafi lunghi sono già lì, la sezione è «anche nel manuale»
const pkey = p => fold(p).replace(/[^a-z0-9]+/g, '');
function markDup(book, man) {
  const M = new Set();
  (man || []).forEach(s =>
    s.x.split(/\n+/).forEach(p => {
      const k = pkey(p);
      if (k.length > 60) M.add(k);
    })
  );
  (book || []).forEach(s => {
    const P = s.x
      .split(/\n+/)
      .map(pkey)
      .filter(k => k.length > 60);
    s.dup = P.length > 0 && P.filter(k => M.has(k)).length / P.length >= 0.8;
  });
}
// testo semplice in HTML: paragrafi, elenchi, tabelle, grassetti e corsivi
export function md(x) {
  const L = String(x || '').split('\n');
  let h = '',
    i = 0;
  const inl = s =>
    esc(s)
      .replace(/\*\*([^*]+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<i>$2</i>')
      .replace(/(^|\W)_([^_\n]+?)_(?!\w)/g, '$1<i>$2</i>');
  const isL = l => /^\s*[-*•]\s+/.test(l),
    isO = l => /^\s*\d+[.)]\s+/.test(l),
    isT = l => /^\s*\|/.test(l),
    isQ = l => /^\s*>/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) {
      i++;
      continue;
    }
    if (isL(l)) {
      const it = [];
      while (i < L.length && isL(L[i])) it.push(L[i++].replace(/^\s*[-*•]\s+/, ''));
      h += '<ul>' + it.map(t => `<li>${inl(t)}</li>`).join('') + '</ul>';
      continue;
    }
    if (isO(l)) {
      const it = [];
      while (i < L.length && isO(L[i])) it.push(L[i++].replace(/^\s*\d+[.)]\s+/, ''));
      h += '<ol>' + it.map(t => `<li>${inl(t)}</li>`).join('') + '</ol>';
      continue;
    }
    if (isT(l)) {
      const rows = [];
      while (i < L.length && isT(L[i])) {
        const r = L[i++].trim();
        if (!/^\|?\s*:?-{2,}/.test(r))
          rows.push(
            r
              .replace(/^\||\|$/g, '')
              .split('|')
              .map(c => c.trim())
          );
      }
      h +=
        '<div class="btab"><table>' +
        rows.map((r, j) => '<tr>' + r.map(c => (j ? `<td>${inl(c)}</td>` : `<th>${inl(c)}</th>`)).join('') + '</tr>').join('') +
        '</table></div>';
      continue;
    }
    if (isQ(l)) {
      const it = [];
      while (i < L.length && isQ(L[i])) it.push(L[i++].replace(/^\s*>\s?/, ''));
      h += `<blockquote>${inl(it.join(' '))}</blockquote>`;
      continue;
    }
    const p = [];
    while (i < L.length && L[i].trim() && !isL(L[i]) && !isO(L[i]) && !isT(L[i]) && !isQ(L[i])) p.push(L[i++].trim());
    h += `<p>${inl(p.join(' '))}</p>`;
  }
  return h;
}

/* ---------------- salvare e caricare ---------------- */
let dbp = null;
const idb = () =>
  dbp ||
  (dbp = new Promise((ok, ko) => {
    try {
      const r = indexedDB.open('eco-bib', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('b');
      r.onsuccess = () => ok(r.result);
      r.onerror = () => ko(r.error);
    } catch (e) {
      ko(e);
    }
  }));
async function cGet(k) {
  try {
    const d = await idb();
    return await new Promise(ok => {
      const q = d.transaction('b').objectStore('b').get(k);
      q.onsuccess = () => ok(q.result || null);
      q.onerror = () => ok(null);
    });
  } catch (e) {
    return null;
  }
}
async function cPut(k, v) {
  try {
    const d = await idb();
    d.transaction('b', 'readwrite').objectStore('b').put(v, k);
  } catch (e) {}
}
// i documenti del database stanno sotto il mega: il libro si divide in parti da circa 600 000 caratteri
async function saveBook(F, ref, secs, meta) {
  const parts = [];
  let cur = [],
    sz = 0;
  for (const s of secs) {
    const j = JSON.stringify(s).length;
    if (sz + j > 600000 && cur.length) {
      parts.push(cur);
      cur = [];
      sz = 0;
    }
    cur.push(s);
    sz += j;
  }
  if (cur.length) parts.push(cur);
  const v = Date.now();
  let old = 0;
  try {
    const o = await F.getDoc(ref(null));
    if (o.exists()) old = o.data().n || 0;
  } catch (e) {}
  for (let i = 0; i < parts.length; i++) await F.setDoc(ref(i), {s: JSON.stringify(parts[i]), v});
  await F.setDoc(ref(null), Object.assign({v, n: parts.length, c: secs.length, at: v}, meta || {}));
  for (let i = parts.length; i < old; i++) F.deleteDoc(ref(i)).catch(() => {});
}
function watchBook(F, ref, ck, cb) {
  let tries = 0;
  return F.onSnapshot(
    ref(null),
    async d => {
      if (!d.exists()) {
        cb([], null);
        return;
      }
      const m = d.data(),
        c = await cGet(ck);
      if (c && c.v === m.v) {
        cb(c.secs, m);
        return;
      }
      const load = async () => {
        const secs = [];
        for (let i = 0; i < m.n; i++) {
          const x = await F.getDoc(ref(i));
          if (!x.exists() || x.data().v !== m.v) {
            if (tries++ < 5) setTimeout(load, 1500);
            return;
          }
          secs.push(...JSON.parse(x.data().s));
        }
        tries = 0;
        cPut(ck, {v: m.v, secs});
        cb(secs, m);
      };
      load();
    },
    () => {}
  );
}
async function fetchHB(id, ponte, table) {
  const L = (ponte ? [[`${ponte.replace(/\/$/, '')}/manuale?id=${encodeURIComponent(id)}`, {headers: {'X-Tavolo': table}}]] : []).concat([
    [`https://homebrewery.naturalcrit.com/source/${id}`],
    [`https://homebrewery.naturalcrit.com/download/${id}`]
  ]);
  for (const [u, op] of L) {
    try {
      const r = await fetch(u, op);
      if (!r.ok) continue;
      let t = await r.text();
      if (/<html|<body|<pre/i.test(t.slice(0, 3000))) {
        const d = new DOMParser().parseFromString(t, 'text/html'),
          pre = d.querySelector('pre,textarea,code');
        t = pre ? pre.textContent : d.body.textContent;
      }
      if (t && t.length > 500) return t;
    } catch (e) {}
  }
  return null;
}
const hbId = s => {
  s = String(s || '').trim();
  const m = /\/(?:share|edit|source|download|print)\/([A-Za-z0-9_-]+)/.exec(s);
  return m ? m[1] : /^[A-Za-z0-9_-]{8,}$/.test(s) ? s : '';
};
const CXC = [
  [
    /\b(ordine|associazion|gruppo|mafia|concordia|custodes|ali del falco|redentori|frammenti|corpo|testata|voce dell|circo|pirateria|banditismo|ricercatori|studiosi|silente|suscitatori)/,
    'fazioni'
  ],
  [/\b(storia|guerra|battagli|catastrofe|apocalissi|nascita|origini)/, 'storia'],
  [/\b(religione|culto|divinit|fortitudo|terze forze)/, 'fede'],
  [/\b(magia|magi|stregon|tekno|arkanite|alchemic|accademia|artefatt|druidi|warlock|posseduti|costrutti)/, 'magia'],
  [/\b(veltania|dracania|solandria|aurithia|luminaris|luminaria|dorea|regni|regno|citta|territorio|terre)/, 'luoghi'],
  [/\b(musici|scrittori|artisti|avventurieri)/, 'personaggi']
];
const guessCat = s => {
  const t = fold(`${s.t} ` + (s.h || []).join(' '));
  for (const [re, c] of CXC) if (re.test(t)) return c;
  return 'altro';
};

/* ---------------- la Biblioteca del master ---------------- */
export function master({F, db, table, getKey, onKey, root, SES}) {
  if (!root) return;
  const MR = i => F.doc(db, 'tavoli', table, 'biblioteca', i == null ? 'manuale' : `manuale-${i}`);
  const QR = i => F.doc(db, 'tavoli', table, 'quaderni', getKey(), 'biblioteca', i == null ? 'quaderno' : `quaderno-${i}`);
  const SV = F.doc(db, 'tavoli', table, 'biblioteca', 'svelate');
  let PONTE = '',
    MAN = [],
    MM = null,
    QUA = [],
    QM = null,
    SVL = [],
    ix = null,
    dirty = true,
    src = 'all',
    onlyNew = false,
    q = '',
    cur = '',
    vis = false,
    unQ = null,
    busy = '',
    msg = {man: '', qua: '', pon: ''},
    openSrc = false;
  const SRCN = {man: 'Manuale', qua: 'Quaderno del master', cx: 'Codex', cr: 'Cronache'};
  const SMODE = [
      ['domanda', 'Domanda sul mondo'],
      ['nomi', 'Nomi'],
      ['libero', 'Testo libero']
    ],
    SCR = {};
  let mode = 'domanda';
  const SCFG = {
    domanda: {kind: 'domanda', label: 'Chiedi', field: 'Per esempio: chi comanda i Custodes a Dorea?', input: v => (v ? {q: v} : null)},
    nomi: {
      kind: 'nomi',
      label: 'Proponi nomi',
      field: 'Per chi? Per esempio: una locandiera di Veltania',
      input: v => (v ? {per: v} : null)
    },
    libero: {
      kind: 'libero',
      label: 'Scrivi',
      field: 'Cosa ti serve? Per esempio: il menù di una locanda di Dorea',
      input: v => (v ? {q: v} : null)
    }
  };
  const css = document.createElement('style');
  css.textContent = /* css */ `
#bib {
  display: block;
  padding: 6px max(2.4vw, 14px) 30px;
  max-width: 1400px;
  margin: 0 auto;
}
#bib .bh {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  margin-bottom: 12px;
}
#bib #bq {
  flex: 1;
  min-width: 260px;
  font: inherit;
  font-size: 17px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 10px;
  padding: 11px 14px;
}
#bib #bq:focus {
  outline: none;
  border-color: #e3c77a;
}
#bib .bf {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
#bib .bf button {
  font: inherit;
  font-size: 14px;
  color: var(--muted);
  background: none;
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  border-radius: 18px;
  padding: 6px 12px;
  cursor: pointer;
}
#bib .bf button.on {
  color: #e3c77a;
  border-color: #e3c77a;
}
#bib .bf button small {
  opacity: 0.7;
  margin-left: 4px;
}
#bib .bf label {
  font-size: 14px;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 6px;
  margin-left: 6px;
}
#bib .bgrid {
  display: grid;
  grid-template-columns: minmax(280px, 400px) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}
#bib .bl {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: calc(100vh - 210px);
  overflow: auto;
  padding-right: 4px;
  position: sticky;
  top: 98px;
}
#bib .br {
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  border-radius: 12px;
  padding: 22px 28px 26px;
  min-height: 300px;
}
@media (max-width: 860px) {
  #bib .bgrid {
    grid-template-columns: minmax(0, 1fr);
  }
  #bib .bl {
    max-height: none;
    position: static;
  }
  #bib.rd .bl {
    display: none;
  }
  #bib:not(.rd) .br {
    display: none;
  }
}
#bib .bi {
  display: block;
  width: 100%;
  text-align: left;
  font: inherit;
  color: var(--ink);
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.07);
  border-radius: 10px;
  padding: 10px 12px;
  cursor: pointer;
}
#bib .bi:hover,
#bib .bi.on {
  border-color: rgba(227, 199, 122, 0.6);
}
#bib .bi b {
  display: block;
  font-size: 15.5px;
}
#bib .bi small {
  display: block;
  font-size: 12.5px;
  color: var(--muted);
  margin-top: 2px;
}
#bib .bi span {
  display: block;
  font-size: 13.5px;
  color: #cfc6b2;
  margin-top: 5px;
  line-height: 1.45;
}
#bib mark {
  background: rgba(227, 199, 122, 0.28);
  color: inherit;
  border-radius: 3px;
  padding: 0 1px;
}
#bib .tg {
  display: inline-block;
  font-size: 11.5px;
  padding: 1px 7px;
  border-radius: 9px;
  margin-right: 6px;
  vertical-align: 1px;
  background: rgba(var(--m-lr, 255, 255, 255), 0.07);
  color: var(--muted);
}
#bib .tg.qua {
  background: rgba(201, 162, 240, 0.16);
  color: #d9bff5;
}
#bib .tg.man {
  background: rgba(227, 199, 122, 0.16);
  color: #e9d39a;
}
#bib .tg.cx {
  background: rgba(140, 200, 240, 0.15);
  color: #b9dcf3;
}
#bib .tg.cr {
  background: rgba(143, 209, 143, 0.14);
  color: #b9e3b9;
}
#bib .tg.dup {
  background: none;
  border: 1px dashed rgba(var(--m-lr, 255, 255, 255), 0.2);
}
#bib .tg.svl {
  background: rgba(143, 209, 143, 0.18);
  color: #bfe8c4;
}
#bib details.ch {
  border-bottom: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.06);
}
#bib details.ch summary {
  cursor: pointer;
  padding: 9px 4px;
  font:
    700 16px 'Alegreya SC',
    Georgia,
    serif;
  list-style: none;
}
#bib details.ch summary::-webkit-details-marker {
  display: none;
}
#bib details.ch summary::before {
  content: '›';
  display: inline-block;
  width: 16px;
  color: var(--muted);
  transition: transform 0.2s;
}
#bib details.ch[open] summary::before {
  transform: rotate(90deg);
}
#bib details.ch summary small {
  font:
    400 12.5px 'Alegreya Sans',
    sans-serif;
  color: var(--muted);
  margin-left: 6px;
}
#bib details.ch .bi {
  margin: 0 0 5px 16px;
  width: calc(100% - 16px);
  padding: 7px 10px;
}
#bib .bk {
  font-size: 13.5px;
  color: var(--muted);
  margin: 0 0 6px;
}
#bib .br h2 {
  margin: 0 0 4px;
  font:
    700 30px/1.1 'Alegreya SC',
    Georgia,
    serif;
  color: #e3c77a;
}
#bib .bt2 {
  margin-top: 16px;
  font-size: 17px;
  line-height: 1.65;
  max-width: 72ch;
}
#bib .bt2 p {
  margin: 0 0 13px;
}
#bib .bt2 ul,
#bib .bt2 ol {
  margin: 0 0 13px;
  padding-left: 22px;
}
#bib .bt2 li {
  margin-bottom: 4px;
}
#bib .bt2 blockquote {
  margin: 0 0 13px;
  padding: 8px 14px;
  border-left: 3px solid #e3c77a;
  color: #d8cfb8;
  font-style: italic;
}
#bib .btab {
  overflow: auto;
  margin: 0 0 14px;
}
#bib table {
  border-collapse: collapse;
  font-size: 15px;
}
#bib th,
#bib td {
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.12);
  padding: 6px 9px;
  text-align: left;
  vertical-align: top;
}
#bib th {
  background: rgba(var(--m-lr, 255, 255, 255), 0.05);
}
#bib .ba {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 14px;
}
#bib .bn {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin-top: 22px;
  border-top: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  padding-top: 14px;
}
#bib .bn button {
  max-width: 48%;
  text-align: left;
}
#bib .bn button:last-child {
  text-align: right;
  margin-left: auto;
}
#bib .b0 {
  color: var(--muted);
  padding: 26px 6px;
  line-height: 1.55;
}
#bib .bsrc {
  background: var(--m-s1, #12161b);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.08);
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 14px;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 18px;
}
@media (max-width: 860px) {
  #bib .bsrc {
    grid-template-columns: minmax(0, 1fr);
  }
}
#bib .bsrc h3 {
  margin: 0 0 6px;
  font:
    700 18px 'Alegreya SC',
    Georgia,
    serif;
}
#bib .bsrc p {
  margin: 4px 0;
  font-size: 14px;
  color: var(--muted);
  line-height: 1.45;
}
#bib .bsrc p.ok {
  color: var(--good);
}
#bib .bsrc p.bad {
  color: var(--danger);
}
#bib .bsrc .row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  margin-top: 8px;
}
#bib .bsrc input[type='text'] {
  flex: 1;
  min-width: 200px;
  font: inherit;
  font-size: 14.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 8px 10px;
}
#bib .bsrc textarea {
  width: 100%;
  min-height: 70px;
  font: inherit;
  font-size: 13.5px;
  color: var(--ink);
  background: var(--m-in, #0e1217);
  border: 1px solid rgba(var(--m-lr, 255, 255, 255), 0.14);
  border-radius: 8px;
  padding: 8px 10px;
  margin-top: 8px;
}
#bib .bscr h2 {
  margin: 0 0 4px;
}
#bib .bscr .bf {
  margin: 12px 0 4px;
}
#bib .bsrc label.bt {
  cursor: pointer;
}
#bib a.bt {
  text-decoration: none;
}
#bib .bsrc a {
  color: #e3c77a;
}
`;
  document.head.appendChild(css);
  root.innerHTML =
    '<section id="bib"><div class="bh"><input id="bq" type="search" autocomplete="off" placeholder="Cerca nel manuale, nel quaderno, nel Codex e nelle cronache" aria-label="Cerca nella Biblioteca"><button type="button" class="bt" data-bscr>Chiedi allo Scriba</button><button type="button" class="bt" data-bmem>La memoria<i class="memd" hidden></i></button><button type="button" class="bt ghost" data-bsrcs>Le fonti</button></div><div class="bf"></div><div class="bsw"></div><div class="bgrid"><div class="bl"></div><article class="br" aria-live="polite"></article></div></section>';
  const B = root.querySelector('#bib'),
    $b = s => B.querySelector(s);

  // tutte le sezioni da cercare, ognuna con la sua fonte
  const cxAll = () => (window.__cxAll ? window.__cxAll() : []).filter(e => e.t);
  function corpus() {
    const out = [];
    MAN.forEach(s => out.push(Object.assign(s, {src: 'man'})));
    QUA.forEach(s => out.push(Object.assign(s, {src: 'qua'})));
    cxAll().forEach(e =>
      out.push({
        id: `cx:${e.id}`,
        src: 'cx',
        h: [e.g || ''].filter(Boolean),
        t: e.t,
        x: e.x || '',
        k: (e.al || []).join(' '),
        cx: e.id,
        st: e.st
      })
    );
    Object.values(SES || {})
      .filter(s => String(s.riassunto || '').trim())
      .forEach(s => out.push({id: `cr:${s.id}`, src: 'cr', h: [], t: s.titolo || 'Sessione', x: s.riassunto, ses: s.id}));
    return out;
  }
  let ALL = [];
  const byId = id => ALL.find(s => s.id === id);
  function reindex() {
    markDup(QUA, MAN);
    ALL = corpus();
    ix = buildIndex(ALL);
    dirty = false;
  }
  const keep = s => (src === 'all' || s.src === src) && !(onlyNew && s.dup);
  const svOn = id => SVL.some(s => s.id === id);

  function drawFilters() {
    const n = k =>
      k === 'man'
        ? MAN.length
        : k === 'qua'
          ? QUA.length
          : k === 'cx'
            ? cxAll().length
            : Object.values(SES || {}).filter(s => String(s.riassunto || '').trim()).length;
    $b('.bf').innerHTML =
      [
        ['all', 'Tutto'],
        ['man', 'Manuale'],
        ['qua', 'Quaderno'],
        ['cx', 'Codex'],
        ['cr', 'Cronache']
      ]
        .map(
          ([k, l]) =>
            `<button type="button" data-bs="${k}" class="` +
            (src === k ? 'on' : '') +
            `">${l}` +
            (k !== 'all' ? `<small>${n(k)}</small>` : '') +
            '</button>'
        )
        .join('') +
      (QUA.length
        ? '<label><input type="checkbox" data-bnew' + (onlyNew ? ' checked' : '') + '> solo quello che il manuale non dice</label>'
        : '');
  }
  const item = (s, body) =>
    '<button type="button" class="bi' +
    (s.id === cur ? ' on' : '') +
    `" data-bo="${esc(s.id)}"><b><span class="tg ${s.src}" style="display:inline-block;margin-top:0">${SRCN[s.src]}</span>${esc(s.t)}</b>` +
    (crumb(s).length ? `<small>${esc(crumb(s).join(' › '))}</small>` : '') +
    (body ? `<span>${body}</span>` : '') +
    '</button>';
  function drawList() {
    const L = $b('.bl');
    if (dirty) reindex();
    if (q.trim()) {
      const R = search(ix, q, 60, keep);
      L.innerHTML = R.length ? R.map(r => item(r.s, snippet(r.s, q))).join('') : '<p class="b0">Niente che corrisponda.</p>';
      return;
    }
    const books = (src === 'all' ? ['man', 'qua'] : [src]).map(k => [k, ALL.filter(s => s.src === k && keep(s))]).filter(b => b[1].length);
    if (!books.length) {
      L.innerHTML =
        '<p class="b0">' +
        (MAN.length || QUA.length ? 'Qui non c’è niente.' : 'La Biblioteca è vuota: apri «Le fonti» e carica il manuale e il quaderno.') +
        '</p>';
      return;
    }
    L.innerHTML = books
      .map(([k, S]) => {
        if (k === 'cx' || k === 'cr') return S.map(s => item(s, '')).join('');
        const g = [];
        S.forEach(s => {
          const c = s.h[0] || s.t;
          let x = g.find(y => y.c === c);
          if (!x) g.push((x = {c, s: []}));
          x.s.push(s);
        });
        return (
          (src === 'all' ? `<p class="bk">${SRCN[k]}</p>` : '') +
          g
            .map(
              x =>
                '<details class="ch"' +
                (x.s.some(s => s.id === cur) ? ' open' : '') +
                `><summary>${esc(x.c)}<small>${x.s.length}</small></summary>` +
                x.s
                  .map(
                    s =>
                      '<button type="button" class="bi' +
                      (s.id === cur ? ' on' : '') +
                      `" data-bo="${esc(s.id)}"><b>${esc(s.t)}` +
                      (s.dup ? ' <span class="tg dup">anche nel manuale</span>' : '') +
                      (svOn(s.id) ? ' <span class="tg svl">ai giocatori</span>' : '') +
                      '</b></button>'
                  )
                  .join('') +
                '</details>'
            )
            .join('')
        );
      })
      .join('');
  }
  const MEL = document.createElement('div');
  function drawRead() {
    const R = $b('.br'),
      s = cur && byId(cur);
    B.classList.toggle('rd', !!s || cur === 'memoria');
    if (cur === 'memoria') {
      if (MEL.parentNode !== R) {
        R.innerHTML = '';
        R.appendChild(MEL);
      }
      if (window.__scriba && window.__scriba.memoria) window.__scriba.memoria.monta(MEL);
      else MEL.innerHTML = '<p class="b0">Un momento…</p>';
      return;
    }
    if (!s) {
      R.innerHTML =
        '<div class="bscr"><h2>Chiedi allo Scriba</h2><p class="bk">Risponde e scrive partendo dal manuale, dal quaderno, dal Codex e dalle cronache, e dice sempre cosa ha inventato. Più la sua <a href="#biblioteca/memoria">memoria della campagna</a> è curata, meglio risponde.</p><div class="bf">' +
        SMODE.map(([k, l]) => `<button type="button" data-bm="${k}" class="` + (mode === k ? 'on' : '') + `">${l}</button>`).join('') +
        '</div><div data-scr></div></div>';
      const ph = R.querySelector('[data-scr]');
      if (window.__scriba && ph) {
        let el = SCR[mode];
        if (!el) {
          el = SCR[mode] = document.createElement('div');
          window.__scriba.box(el, SCFG[mode]);
        }
        ph.replaceWith(el);
      } else if (ph) ph.outerHTML = '<p class="b0">Lo Scriba arriva appena la pagina è pronta.</p>';
      return;
    }
    const same = ALL.filter(x => x.src === s.src),
      i = same.indexOf(s),
      pv = same[i - 1],
      nx = same[i + 1];
    let a = '';
    if (s.src === 'qua')
      a +=
        '<button type="button" class="bt' +
        (svOn(s.id) ? '' : ' gold') +
        `" data-bsv="${esc(s.id)}">` +
        (svOn(s.id) ? 'Togli ai giocatori' : 'Mostra ai giocatori') +
        '</button>';
    if (s.src === 'man' || s.src === 'qua') a += `<button type="button" class="bt" data-bcx="${esc(s.id)}">Porta nel Codex</button>`;
    if (s.src === 'cx') a += `<a class="bt" href="#codex/${esc(s.cx)}">Apri nel Codex</a>`;
    if (s.src === 'cr') a += `<button type="button" class="bt" data-bses="${esc(s.ses)}">Apri la sessione</button>`;
    R.innerHTML =
      `<button type="button" class="bt ghost bbk" data-bback style="margin-bottom:12px">‹ Indietro</button><p class="bk"><span class="tg ${s.src}">${SRCN[s.src]}</span>${esc(crumb(s).join(' › '))}` +
      (s.dup ? ' <span class="tg dup">anche nel manuale</span>' : '') +
      `</p><h2>${esc(s.t)}</h2>` +
      (a ? `<div class="ba">${a}</div>` : '') +
      `<div class="bt2">${md(s.x)}</div>` +
      ((pv || nx) && (s.src === 'man' || s.src === 'qua')
        ? '<div class="bn">' +
          (pv ? `<button type="button" class="bt ghost" data-bo="${esc(pv.id)}">‹ ${esc(pv.t)}</button>` : '<span></span>') +
          (nx ? `<button type="button" class="bt ghost" data-bo="${esc(nx.id)}">${esc(nx.t)} ›</button>` : '') +
          '</div>'
        : '');
    if (innerWidth > 860) {
      const b = R.querySelector('.bbk');
      if (b) b.hidden = true;
    }
  }
  function drawSrc() {
    const W = $b('.bsw');
    if (!openSrc) {
      W.innerHTML = '';
      return;
    }
    const k = getKey(),
      d = t => (t ? new Date(t).toLocaleDateString('it-IT', {day: 'numeric', month: 'long'}) : '');
    W.innerHTML =
      '<div class="bsrc"><div><h3>Il manuale</h3><p>Da Homebrewery. Lo leggono anche i giocatori, nel loro Diario.</p>' +
      (MM ? `<p class="ok">${MM.c} sezioni, aggiornato il ${d(MM.at)}.</p>` : '<p>Non ancora caricato.</p>') +
      `<div class="row"><input type="text" id="bhb" value="https://homebrewery.naturalcrit.com/share/${esc((MM && MM.src) || HB_ID)}" aria-label="Link del manuale"><button type="button" class="bt gold" data-bfetch>Aggiorna</button></div>` +
      (msg.man ? '<p class="' + (/^Fatto/.test(msg.man) ? 'ok' : 'bad') + `">${msg.man}</p>` : '') +
      '<div class="row"><label class="bt">Carica il testo da un file<input type="file" id="bmf" accept=".txt,.md,text/plain,text/markdown" hidden></label></div>' +
      '<textarea id="bmp" placeholder="Oppure incolla qui il testo del manuale"></textarea><div class="row"><button type="button" class="bt" data-bpaste>Usa il testo incollato</button></div></div>' +
      '<div><h3>Il quaderno del master</h3><p>Il testo di Notion, da un file Word. Resta dietro la parola del master: ai giocatori arriva solo quello che mostri tu, sezione per sezione.</p>' +
      (!k
        ? '<p class="bad">Serve la parola del master.</p>'
        : (QM
            ? `<p class="ok">${QM.c} sezioni da «${esc(QM.file || '')}», caricato il ${d(QM.at)}.` +
              (QUA.some(s => s.dup) ? ' ' + QUA.filter(s => s.dup).length + ' ripetono il manuale.' : '') +
              '</p>'
            : '<p>Non ancora caricato.</p>') +
          '<div class="row"><label class="bt gold">Carica il file Word<input type="file" id="bqf" accept=".docx,.md,.txt" hidden></label></div>') +
      (msg.qua ? '<p class="' + (/^Fatto/.test(msg.qua) ? 'ok' : 'bad') + `">${msg.qua}</p>` : '') +
      (busy ? `<p>${esc(busy)}</p>` : '') +
      '</div>' +
      '<div><h3>Il ponte</h3><p>Il piccolo servizio gratuito su Cloudflare che disegna le immagini dello Scriba e scarica il manuale da Homebrewery.</p>' +
      (PONTE ? '<p class="ok">Collegato.</p>' : '<p>Non ancora collegato.</p>') +
      `<div class="row"><input type="text" id="bpn" value="${esc(PONTE)}" placeholder="https://ponte-di-dorea.….workers.dev" aria-label="Indirizzo del ponte"><button type="button" class="bt gold" data-bpn>Salva e prova</button></div>` +
      (msg.pon ? '<p class="' + (/^Collegato/.test(msg.pon) ? 'ok' : 'bad') + `">${msg.pon}</p>` : '') +
      '</div></div>';
  }
  function draw() {
    if (!vis) return;
    drawFilters();
    drawSrc();
    drawList();
    drawRead();
  }
  function open(id) {
    cur = id;
    try {
      history.replaceState(null, '', `#biblioteca/${encodeURIComponent(id)}`);
    } catch (e) {}
    drawList();
    drawRead();
    if (innerWidth <= 860) scrollTo(0, 0);
    else $b('.br').scrollIntoView({block: 'nearest'});
  }

  async function useManual(text, from) {
    const S = fromMarkdown(text, {title: 'Il Continente centrale'});
    if (S.length < 3) {
      msg.man = 'Il testo non sembra il manuale: niente titoli da dividere.';
      drawSrc();
      return;
    }
    busy = 'Salvo il manuale…';
    drawSrc();
    try {
      await saveBook(F, MR, S, {src: hbId(($b('#bhb') || {}).value) || HB_ID, from});
      msg.man = `Fatto: ${S.length} sezioni.`;
    } catch (e) {
      msg.man = 'Non sono riuscito a salvarlo: riprova.';
    }
    busy = '';
    drawSrc();
  }
  B.addEventListener('input', e => {
    if (e.target.id === 'bq') {
      q = e.target.value;
      drawList();
    }
  });
  B.addEventListener('keydown', e => {
    if (e.target.id === 'bq' && e.key === 'Enter') {
      const f = $b('.bl [data-bo]');
      if (f) open(f.dataset.bo);
    }
  });
  B.addEventListener('change', async e => {
    const t = e.target;
    if (t.matches('[data-bnew]')) {
      onlyNew = t.checked;
      drawList();
      return;
    }
    if (t.id === 'bmf' && t.files[0]) {
      const x = await t.files[0].text();
      t.value = '';
      useManual(x, 'file');
      return;
    }
    if (t.id === 'bqf' && t.files[0]) {
      const f = t.files[0];
      t.value = '';
      if (!getKey()) return;
      busy = `Leggo «${f.name}»…`;
      msg.qua = '';
      drawSrc();
      try {
        const S = /\.docx$/i.test(f.name) ? await fromDocx(await f.arrayBuffer()) : fromMarkdown(await f.text());
        if (S.length < 2) throw new Error('vuoto');
        busy = 'Salvo il quaderno…';
        drawSrc();
        await saveBook(F, QR, S, {file: f.name});
        markDup(S, MAN);
        msg.qua =
          `Fatto: ${S.length} sezioni` + (S.some(s => s.dup) ? ', di cui ' + S.filter(s => s.dup).length + ' ripetono il manuale.' : '.');
      } catch (x) {
        msg.qua = 'Questo file non si legge: serve un .docx (o un testo con i titoli).';
      }
      busy = '';
      drawSrc();
    }
  });
  B.addEventListener('click', async e => {
    const a = e.target.closest('.scro .src a');
    if (a) {
      e.preventDefault();
      open(decodeURIComponent(a.getAttribute('href').split('/')[1] || ''));
      return;
    }
    const t = e.target.closest('button,[data-bo]');
    if (!t) return;
    if (t.dataset.bo) {
      open(t.dataset.bo);
      return;
    }
    if (t.dataset.bm) {
      mode = t.dataset.bm;
      drawRead();
      const f = SCR[mode] && SCR[mode].querySelector('.scri');
      if (f) f.focus();
      return;
    }
    if (t.dataset.bscr !== undefined) {
      cur = '';
      try {
        history.replaceState(null, '', '#biblioteca');
      } catch (x) {}
      drawList();
      drawRead();
      const f = SCR[mode] && SCR[mode].querySelector('.scri');
      if (f) f.focus();
      return;
    }
    if (t.dataset.bmem !== undefined) {
      cur = 'memoria';
      try {
        history.replaceState(null, '', '#biblioteca/memoria');
      } catch (x) {}
      drawList();
      drawRead();
      return;
    }
    if (t.dataset.bs) {
      src = t.dataset.bs;
      drawFilters();
      drawList();
      return;
    }
    if (t.dataset.bsrcs !== undefined) {
      openSrc = !openSrc;
      drawSrc();
      return;
    }
    if (t.dataset.bback !== undefined) {
      cur = '';
      try {
        history.replaceState(null, '', '#biblioteca');
      } catch (x) {}
      drawList();
      drawRead();
      return;
    }
    if (t.dataset.bses) {
      if (window.__ecoOpenSes) window.__ecoOpenSes(t.dataset.bses);
      return;
    }
    if (t.dataset.bfetch !== undefined) {
      const id = hbId($b('#bhb').value);
      if (!id) {
        msg.man = 'Il link non sembra di Homebrewery.';
        drawSrc();
        return;
      }
      busy = 'Scarico il manuale…';
      msg.man = '';
      drawSrc();
      const x = await fetchHB(id, PONTE, table);
      busy = '';
      if (x) {
        useManual(x, 'sito');
        return;
      }
      msg.man = `Homebrewery non lascia scaricare il testo da qui. Apri <a href="https://homebrewery.naturalcrit.com/source/${esc(id)}" target="_blank" rel="noopener">il testo del manuale</a>, selezionalo tutto e copialo nel riquadro qui sotto (oppure salvalo come file .txt e caricalo).`;
      drawSrc();
      return;
    }
    if (t.dataset.bpn !== undefined) {
      let u = $b('#bpn').value.trim().replace(/\/+$/, '');
      if (u && !/^https?:\/\//.test(u)) u = `https://${u}`;
      if (!u) {
        msg.pon = 'Incolla l’indirizzo del ponte.';
        drawSrc();
        return;
      }
      msg.pon = '';
      busy = 'Provo il ponte…';
      drawSrc();
      try {
        const a = await fetch(`${u}/`);
        const tx = (await a.text()).trim();
        if (/const\s+TAVOLO|export\s+default/.test(tx)) {
          msg.pon =
            'A questo indirizzo il ponte mostra il suo codice invece di eseguirlo: va ricreato su Cloudflare partendo da «Hello World», non caricando il file.';
          busy = '';
          drawSrc();
          return;
        }
        if (!/^Il ponte di Dorea è acceso/.test(tx)) throw new Error('x');
        const b = await fetch(`${u}/manuale?id=${encodeURIComponent(HB_ID)}`, {headers: {'X-Tavolo': table}});
        if (b.status === 403)
          msg.pon = 'Il ponte risponde, ma non riconosce questo tavolo: controlla il codice del tavolo nel codice del ponte.';
        else {
          await F.setDoc(F.doc(db, 'tavoli', table, 'stato', 'ponte'), {url: u, at: Date.now()});
          busy = 'Provo a fargli disegnare una lanterna…';
          drawSrc();
          // una prova vera, con un solo passaggio: costa pochissimo e controlla anche il collegamento a Workers AI
          let c = null,
            j = {};
          try {
            c = await fetch(`${u}/immagine`, {
              method: 'POST',
              headers: {'Content-Type': 'application/json', 'X-Tavolo': table},
              body: JSON.stringify({prompt: 'a small brass lantern on a wooden table, painterly fantasy illustration', steps: 1})
            });
            j = await c.json().catch(() => ({}));
          } catch (x) {}
          if (c && c.ok && j.img)
            msg.pon = `Collegato: scarica il manuale e disegna le immagini. Ecco la prova:<br><img src="${j.img}" alt="" style="width:120px;border-radius:8px;margin-top:6px">`;
          else if (/Workers AI|binding/i.test(j.errore || ''))
            msg.pon =
              'Il manuale passa già dal ponte, ma il ponte non è collegato a Workers AI: nel Worker su Cloudflare apri Bindings, aggiungi «Workers AI» con nome AI e fai Deploy, poi riprova qui.';
          else if (c && c.status === 429) msg.pon = 'Collegato. Per oggi però le immagini gratuite sono finite: domani ripartono.';
          else
            msg.pon =
              'Il manuale passa già dal ponte; le immagini per ora non rispondono' +
              (j.errore ? `: ${esc(j.errore)}` : '.') +
              (j.dettaglio ? ` <small>(${esc(j.dettaglio)})</small>` : '') +
              ' Riprova tra qualche minuto.';
        }
      } catch (x) {
        msg.pon = 'A questo indirizzo il ponte non risponde: controlla di averlo copiato tutto.';
      }
      busy = '';
      drawSrc();
      return;
    }
    if (t.dataset.bpaste !== undefined) {
      const x = $b('#bmp').value;
      if (x.trim().length > 200) useManual(x, 'incollato');
      return;
    }
    if (t.dataset.bsv) {
      const s = byId(t.dataset.bsv);
      if (!s) return;
      const on = svOn(s.id),
        L = on ? SVL.filter(x => x.id !== s.id) : SVL.concat([{id: s.id, h: s.h, t: s.t, x: s.x, at: Date.now()}]);
      SVL = L;
      F.setDoc(SV, {s: JSON.stringify(L), at: Date.now()}).catch(() => {});
      drawList();
      drawRead();
      return;
    }
    if (t.dataset.bcx) {
      const s = byId(t.dataset.bcx);
      if (!s || !window.__cxDraft) return;
      const id = window.__cxDraft({t: s.t, c: guessCat(s), g: s.h[0] && s.h[0] !== s.t ? s.h[0] : '', x: s.x});
      if (id) location.hash = `codex/${id}`;
      return;
    }
  });
  addEventListener('eco-pane', e => {
    const d = e.detail || {};
    vis = d.p === 'biblioteca';
    if (!vis) return;
    if (d.arg) {
      const id = decodeURIComponent(d.arg);
      if (byId(id) || id === 'memoria' || !ALL.length) cur = id;
    }
    dirty = true;
    draw();
    if (!d.arg) {
      const i = $b('#bq');
      if (i && innerWidth > 860) setTimeout(() => i.focus(), 30);
    }
  });
  // Ctrl+K (o ⌘K) in Biblioteca porta al suo campo; dalle altre pagine apre la ricerca dappertutto (cerca.js)
  document.addEventListener('keydown', e => {
    if (vis && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const i = $b('#bq');
      if (i && document.activeElement !== i) {
        e.preventDefault();
        i.focus();
        i.select();
      }
    }
  });
  watchBook(F, MR, `man:${table}`, (S, m) => {
    MAN = S;
    MM = m;
    dirty = true;
    draw();
  });
  F.onSnapshot(
    F.doc(db, 'tavoli', table, 'stato', 'ponte'),
    d => {
      PONTE = (d.exists() && d.data().url) || '';
      if (vis) drawSrc();
    },
    () => {}
  );
  F.onSnapshot(
    SV,
    d => {
      try {
        SVL = d.exists() ? JSON.parse(d.data().s || '[]') : [];
      } catch (e) {
        SVL = [];
      }
      draw();
    },
    () => {}
  );
  function keyed() {
    if (unQ) {
      unQ();
      unQ = null;
    }
    QUA = [];
    QM = null;
    const k = getKey();
    if (k)
      unQ = watchBook(F, QR, `qua:${table}:${k}`, (S, m) => {
        QUA = S;
        QM = m;
        dirty = true;
        draw();
      });
    dirty = true;
    draw();
  }
  if (onKey) onKey(keyed);
  keyed();
  addEventListener('eco-memoria', () => {
    const i = $b('[data-bmem] i');
    if (i) i.hidden = !(window.__scriba && window.__scriba.memoria && window.__scriba.memoria.daRivedere());
    if (vis && cur === 'memoria') drawRead();
  });
  window.__bibDirty = () => {
    dirty = true;
    if (vis) {
      drawFilters();
      drawList();
    }
  };
  window.__bibTutto = () => {
    if (dirty) reindex();
    return ALL;
  };
  window.__bibCtx = (qq, n) => {
    if (dirty) reindex();
    return search(ix, qq, n || 8).map(r => r.s);
  };
}

/* ---------------- il manuale nel Diario dei giocatori ---------------- */
export async function giocatore({E, LS, code, ready}) {
  const x = await ready;
  if (!x) return;
  const {F, db} = x;
  const MR = i => F.doc(db, 'tavoli', code, 'biblioteca', i == null ? 'manuale' : `manuale-${i}`),
    SV = F.doc(db, 'tavoli', code, 'biblioteca', 'svelate');
  let MAN = [],
    SVL = [],
    ok = false,
    ix = null,
    q = '';
  const css = document.createElement('style');
  css.textContent = /* css */ `
#dia .bq {
  width: 100%;
  font-size: 17px;
  padding: 11px 13px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  color: var(--ink);
  -webkit-appearance: none;
  appearance: none;
}
#dia .bres {
  margin-top: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
#dia .bri {
  display: block;
  width: 100%;
  text-align: left;
  padding: 11px 13px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
}
#dia .bri b {
  display: block;
  font-size: 16.5px;
  color: var(--ink);
}
#dia .bri small {
  display: block;
  font-size: 13px;
  color: var(--muted);
  margin-top: 2px;
}
#dia .bri span {
  display: block;
  font-size: 14.5px;
  line-height: 1.45;
  margin-top: 5px;
  color: var(--ink);
  opacity: 0.85;
}
#dia .bri mark {
  background: color-mix(in srgb, var(--accent) 30%, transparent);
  color: inherit;
  border-radius: 3px;
}
#dia .bch {
  border-bottom: 1px solid var(--line);
}
#dia .bch summary {
  list-style: none;
  cursor: pointer;
  padding: 13px 2px;
  font-size: 18px;
  font-weight: 700;
  display: flex;
  justify-content: space-between;
  gap: 10px;
}
#dia .bch summary::-webkit-details-marker {
  display: none;
}
#dia .bch summary small {
  font-weight: 400;
  color: var(--muted);
  font-size: 14px;
}
#dia .bch .bri {
  margin-bottom: 7px;
  padding: 9px 12px;
}
#dia .bgh {
  margin: 18px 0 8px;
  font-size: 14px;
  color: var(--muted);
  letter-spacing: 0.04em;
}
#dia .btx ul,
#dia .btx ol {
  margin: 0 0 14px;
  padding-left: 22px;
  font-size: 17px;
  line-height: 1.6;
}
#dia .btx li {
  margin-bottom: 5px;
}
#dia .btx blockquote {
  margin: 0 0 14px;
  padding: 6px 14px;
  border-left: 3px solid var(--accent);
  font-style: italic;
  font-size: 17px;
  line-height: 1.6;
}
#dia .btab {
  overflow: auto;
  margin: 0 0 14px;
}
#dia .btab table {
  border-collapse: collapse;
  font-size: 15px;
}
#dia .btab th,
#dia .btab td {
  border: 1px solid var(--line);
  padding: 6px 8px;
  text-align: left;
  vertical-align: top;
}
#dia .bnv {
  display: flex;
  gap: 8px;
  margin-top: 24px;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}
#dia .bnv button {
  flex: 1;
  padding: 11px 12px;
  border-radius: var(--r);
  border: 1px solid var(--line);
  background: var(--s2);
  font-size: 15px;
  text-align: left;
}
#dia .bnv button.nx {
  text-align: right;
}
`;
  document.head.appendChild(css);
  const all = () => SVL.map(s => Object.assign({}, s, {src: 'svl'})).concat(MAN);
  const byId = id => all().find(s => s.id === id);
  const changed = () => {
    ix = null;
    if (window.__diaBib) window.__diaBib();
  };
  watchBook(F, MR, `man:${code}`, S => {
    MAN = S;
    ok = true;
    changed();
  });
  F.onSnapshot(
    SV,
    d => {
      try {
        SVL = d.exists() ? JSON.parse(d.data().s || '[]') : [];
      } catch (e) {
        SVL = [];
      }
      changed();
    },
    () => {}
  );
  const res = () => {
    if (!q.trim()) return toc();
    if (!ix) ix = buildIndex(all());
    const R = search(ix, q, 40);
    return R.length
      ? R.map(
          r =>
            `<button class="bri" data-a="dv" data-v="b:${esc(r.s.id)}"><b>${esc(r.s.t)}</b>` +
            (crumb(r.s).length ? `<small>${esc(crumb(r.s).join(' › '))}</small>` : '') +
            `<span>${snippet(r.s, q, 170)}</span></button>`
        ).join('')
      : '<p class="d0">Niente che corrisponda.</p>';
  };
  function toc() {
    if (!MAN.length && !SVL.length)
      return (
        '<p class="d0">' +
        (ok ? 'Il master non ha ancora caricato il manuale.' : 'Il manuale arriva appena il tavolo è collegato.') +
        '</p>'
      );
    let h = '';
    if (SVL.length)
      h +=
        '<p class="bgh">Dal quaderno del master</p>' +
        SVL.map(
          s =>
            `<button class="bri" data-a="dv" data-v="b:${esc(s.id)}"><b>${esc(s.t)}</b>` +
            (crumb(s).length ? `<small>${esc(crumb(s).join(' › '))}</small>` : '') +
            '</button>'
        ).join('');
    const g = [];
    MAN.forEach(s => {
      const c = s.h[0] || s.t;
      let y = g.find(z => z.c === c);
      if (!y) g.push((y = {c, s: []}));
      y.s.push(s);
    });
    if (g.length)
      h +=
        '<p class="bgh">Il manuale</p>' +
        g
          .map(
            y =>
              `<details class="bch"><summary>${esc(y.c)}<small>${y.s.length}</small></summary>` +
              y.s.map(s => `<button class="bri" data-a="dv" data-v="b:${esc(s.id)}"><b>${esc(s.t)}</b></button>`).join('') +
              '</details>'
          )
          .join('');
    return h;
  }
  window.__bib = {
    home: () =>
      `<input class="bq" id="bq" type="search" autocomplete="off" placeholder="Cerca nel manuale" aria-label="Cerca nel manuale" value="${esc(q)}"><div class="bres" id="bres">${res()}</div>`,
    results: v => {
      q = v;
      return res();
    },
    trova: (v, n) => {
      if (!ix) ix = buildIndex(all());
      return search(ix, v, n).map(r => ({dia: `b:${r.s.id}`, ti: r.s.t, su: crumb(r.s).join(' › '), h: snippet(r.s, v, 120)}));
    },
    read: id => {
      const s = byId(id);
      if (!s) return '<p class="d0">Questa pagina non c’è più.</p>';
      const L = s.src === 'svl' ? SVL : MAN,
        i = L.findIndex(z => z.id === id),
        pv = L[i - 1],
        nx = L[i + 1];
      return (
        '<article class="dread"><p class="dk"><span>' +
        (s.src === 'svl' ? 'Dal quaderno del master' : 'Il manuale') +
        '</span>' +
        (crumb(s).length ? `<span>${esc(crumb(s).join(' › '))}</span>` : '') +
        `</p><h1>${esc(s.t)}</h1><div class="dtx btx">${md(s.x)}</div>` +
        (pv || nx
          ? '<div class="bnv">' +
            (pv ? `<button data-a="dgo" data-v="b:${esc(pv.id)}">‹ ${esc(pv.t)}</button>` : '') +
            (nx ? `<button class="nx" data-a="dgo" data-v="b:${esc(nx.id)}">${esc(nx.t)} ›</button>` : '') +
            '</div>'
          : '') +
        '</article>'
      );
    },
    // le sezioni del manuale che parlano di una voce del Codex, per nome
    find: names => {
      const N = (names || [])
        .map(fold)
        .map(s => s.trim())
        .filter(s => s.length > 3);
      if (!N.length) return [];
      return all()
        .filter(s => {
          const t = fold(s.t);
          return N.some(n => t === n || (n.length > 5 && t.indexOf(n) >= 0));
        })
        .slice(0, 4);
    }
  };
  changed();
}
