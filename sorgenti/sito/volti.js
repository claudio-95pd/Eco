// i volti: le illustrazioni di mostri e oggetti creati dal master, e il ritratto dei nemici sullo schermo del tavolo.
// Le illustrazioni grandi stanno una per una nel quaderno (meta/oi-… per gli oggetti, meta/bi-… per i mostri), così gli elenchi restano leggeri.
// Quando un nemico con un volto entra in campo se ne pubblica un ritratto piccolo in stato/volto-{nome}; stato/volti dice quali ci sono. Mai prima.
import {riduci} from './attrezzi.js';
export const chiave = n =>
  String(n || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+\d+$/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60) || 'x';
export const okI = u => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(u || ''));
export const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
// un cassetto di illustrazioni: nel quaderno se c'è la parola del master, altrimenti su questo dispositivo
const CAS = {};
export function cassetto(pre, {F, db, table, getKey}) {
  const IMG = {},
    rif = id => {
      const k = getKey();
      return k && F ? F.doc(db, 'tavoli', table, 'quaderni', k, 'meta', pre + id) : null;
    };
  const leggi = id =>
    !id
      ? Promise.resolve('')
      : IMG[id] ||
        (IMG[id] = (async () => {
          let u = '';
          try {
            const r = rif(id);
            if (r) {
              const d = await F.getDoc(r);
              u = (d.exists() && d.data().img) || '';
            }
            if (!u) u = localStorage.getItem(`eco-${pre}${id}`) || '';
          } catch (e) {}
          if (!okI(u)) {
            delete IMG[id];
            return '';
          }
          return u;
        })());
  function tieni(id, u) {
    if (!id) return;
    const r = rif(id),
      K = `eco-${pre}${id}`;
    if (u) IMG[id] = Promise.resolve(u);
    else delete IMG[id];
    try {
      if (r) {
        if (u) F.setDoc(r, {img: u, at: Date.now()}).catch(() => {});
        else F.deleteDoc(r).catch(() => {});
      } else if (u) localStorage.setItem(K, u);
      if (!u || r) localStorage.removeItem(K);
    } catch (e) {}
  }
  return (CAS[pre] = {leggi, tieni});
}
// le carte mettono <img data-oim="id" data-cas="oi-">: l'immagine arriva quando è pronta
export function vesti() {
  document.querySelectorAll('img[data-oim]:not([src])').forEach(im => {
    const c = CAS[im.dataset.cas || 'oi-'];
    if (c)
      c.leggi(im.dataset.oim).then(u => {
        if (u) im.src = u;
      });
  });
}
// i disegni ritagliati prendono un fondo di pergamena: a inchiostro nero sul nero non si vedrebbero
export const illustra = async f => {
  try {
    return (await riduci(f, {lato: 900, q: 0.74, peso: 200000, fondo: '#e6d8ba'})).url;
  } catch (e) {
    return '';
  }
};
export const blobDi = u => {
  const m = /^data:([^;]+);base64,(.+)$/.exec(u);
  return m ? new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], {type: m[1]}) : null;
};

// il ritratto: un quadrato in alto se l'immagine è alta (lì di solito c'è il viso), al centro se è larga
async function ritratto(u) {
  const b = await createImageBitmap(blobDi(u)),
    l = Math.min(b.width, b.height),
    x = (b.width - l) / 2,
    y = b.height > b.width ? Math.min((b.height - l) * 0.5, b.height * 0.03) : 0,
    c = document.createElement('canvas');
  c.width = c.height = Math.min(420, l);
  c.getContext('2d').drawImage(b, x, y, l, l, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.8);
}

// ---- la pagina del master: chi entra in campo e ha un volto lo mostra
export function banditore({F, D, volto}) {
  let M = null,
    coda = Promise.resolve(),
    era = '';
  F.onSnapshot(
    D('stato', 'volti'),
    d => {
      M = (d.exists() && d.data().m) || {};
    },
    () => {}
  );
  // volto(nome) → {s: firma, img: ()=>Promise} oppure null
  return ordine => {
    if (!M) return;
    const L = [...new Set((ordine || []).filter(e => !e.id.startsWith('pg:')).map(e => e.n.replace(/\s+\d+$/, '')))].map(n => ({
        k: chiave(n),
        v: volto(n)
      })),
      q = L.map(x => x.k + x.v?.s + (M[x.k] || '')).join('|');
    if (q === era) return;
    era = q;
    L.forEach(({k, v}) => {
      const s = v ? v.s : '';
      if ((M[k] || '') === s) return;
      M[k] = s;
      coda = coda.then(async () => {
        try {
          if (v) {
            const g = await v.img();
            if (!okI(g)) throw new Error('vuoto');
            await F.setDoc(D('stato', `volto-${k}`), {img: await ritratto(g), at: Date.now()});
          }
          await F.setDoc(D('stato', 'volti'), {m: {[k]: s}}, {merge: true});
        } catch (e) {
          M[k] = '';
          era = '';
        }
      });
    });
  };
}
// ---- lo schermo del tavolo: il ritratto di un nemico, se c'è. La prima volta arriva dopo un attimo e si ridisegna
export function galleria({F, D, cambia}) {
  let M = {};
  const V = {},
    S = {};
  F.onSnapshot(
    D('stato', 'volti'),
    d => {
      M = (d.exists() && d.data().m) || {};
      cambia();
    },
    () => {}
  );
  return n => {
    const k = chiave(n),
      s = M[k];
    if (!s) return '';
    if (S[k] !== s) {
      S[k] = s;
      F.getDoc(D('stato', `volto-${k}`))
        .then(d => {
          const u = d.exists() && d.data().img;
          if (okI(u)) {
            V[k] = u;
            cambia();
          }
        })
        .catch(() => {
          setTimeout(() => {
            delete S[k];
            cambia();
          }, 8000);
        });
    }
    return V[k] || '';
  };
}
// ---- i telefoni: lo stesso ritratto come classe CSS, così la scheda si ridisegna senza portarsi dietro l'immagine
export function classi({F, D, cambia}) {
  const di = galleria({F, D, cambia}),
    st = document.createElement('style'),
    V = {};
  document.head.appendChild(st);
  return n => {
    const u = di(n);
    if (!u) return '';
    const k = `vo-${chiave(n)}`;
    if (V[k] !== u) {
      V[k] = u;
      st.textContent = Object.entries(V)
        .map(([c, x]) => `.${c}{background-image:url(${x})!important}`)
        .join('');
    }
    return k;
  };
}
