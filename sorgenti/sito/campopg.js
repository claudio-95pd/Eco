// il campo di battaglia sul telefono di un giocatore: vederlo, muovere la propria miniatura, prendere la mira, posare l'area di un incantesimo.
// Si carica solo quando il master mostra un campo.
import {posti, tintaDa} from './posti.js';
import {areaDa} from './campo.js';
import {gi} from './icone.js';
import {galleria} from './volti.js';
const CSS = /* css */ `
#cmp {
  position: fixed;
  inset: 0;
  z-index: 70;
  display: flex;
  flex-direction: column;
  background: #0b0a0f;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 0.25s,
    visibility 0s 0.25s;
}
#cmp.on {
  opacity: 1;
  visibility: visible;
  transition: opacity 0.25s;
}
#cmp .cmh {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: calc(9px + env(safe-area-inset-top)) 12px 9px 16px;
  background:
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px;
  box-shadow: 0 3px 16px rgba(0, 0, 0, 0.6);
}
#cmp .cmh > div {
  flex: 1;
  min-width: 0;
}
#cmp .cmh b {
  display: block;
  font: 700 19px/1.15 var(--display);
  color: var(--accent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#cmp .cmh small {
  display: block;
  margin-top: 2px;
  font-size: 14px;
  color: var(--muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
#cmp .cmh button {
  flex: none;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  padding: 11px 15px;
  border: 1px solid transparent;
  border-image: var(--a-tasto) 42 fill/13px round;
  background: none;
  color: var(--ink);
  cursor: pointer;
}
#cmp .abox {
  flex: 1;
  min-height: 0;
}
#cmp .abar {
  left: 0;
  right: 0;
  bottom: 0;
  transform: none;
  width: auto;
  max-width: none;
  border-image: none;
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  background:
    linear-gradient(var(--a-velo), var(--a-velo)),
    var(--a-fondo) 0 0/256px;
  padding: 11px 12px calc(11px + env(safe-area-inset-bottom));
  filter: none;
  box-shadow: 0 -6px 20px rgba(0, 0, 0, 0.5);
}
#cmp .abar {
  gap: 7px;
}
#cmp .abar .tx {
  flex: 1 1 100%;
}
#cmp .abar button {
  flex: 1 1 auto;
  justify-content: center;
  padding: 10px 9px;
  font-size: 15px;
  border-color: var(--line);
  color: var(--ink);
  background: rgba(255, 255, 255, 0.05);
}
#cmp .abar button.go {
  border: 1px solid transparent;
  border-image: var(--a-acceso) 42 fill/13px round;
  background: none;
  color: var(--a-inchiostro);
}
#cmp .abar button[aria-pressed='true'] {
  border-color: var(--accent);
  background: color-mix(in srgb, var(--accent) 24%, transparent);
}
#cmp .acmd {
  top: auto;
  bottom: calc(var(--abh, 70px) + 12px);
  transform: none;
  right: 10px;
}
#cmp .acmd button {
  width: 44px;
  height: 44px;
  border-image: var(--a-tasto) 42 fill/13px round;
  color: var(--ink);
}
#cmp .acmd button[aria-pressed='true'] {
  border-image-source: var(--a-acceso);
  color: var(--a-inchiostro);
}
#nav button.ncm {
  position: relative;
}
#nav button.ncm svg {
  color: var(--accent);
}
#nav button.ncm.mio::after {
  content: '';
  position: absolute;
  top: 7px;
  left: calc(50% + 11px);
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 9px var(--accent);
}
@media (prefers-reduced-motion: reduce) {
  #cmp {
    transition: none;
  }
}
`;
const PASSI = {a: 'p-legno', p: 'p-legno', t: 'p-terra', f: 'p-terra', e: 'p-erba', g: 'p-ghiaia', b: 'p-acqua', n: 'p-neve'};
export function start({F, db, code, E, LS, snd, vib, stato, ridisegna, sposta}) {
  const D = (...p) => F.doc(db, 'tavoli', code, ...p),
    PG = window.ECO_PG || [],
    me = E.id,
    id = `pg:${me}`,
    schede = () => {
      const n = performance.now();
      if (n - mioT > 120) {
        mioT = n;
        mioS = E.sum();
      }
      return Object.assign({}, window.__ecoGrp ? window.__ecoGrp() : {}, {[me]: {sum: mioS}});
    };
  let mioT = -1e3,
    mioS = null;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const volto = galleria({
    F,
    D,
    cambia: () => {
      if (A) A.aggiorna('mosse');
    }
  });
  const O = document.createElement('div');
  O.id = 'cmp';
  O.setAttribute('role', 'dialog');
  O.setAttribute('aria-label', 'Il campo di battaglia');
  O.innerHTML =
    '<div class="cmh"><div><b></b><small></small></div><button type="button" data-a="campo" data-v="x">Alla scheda</button></div><div class="abox"></div>';
  document.body.appendChild(O);
  let A = null,
    va = false,
    aperto = false,
    libT = 0,
    mira = null,
    area = null,
    dentro = null,
    dati = null,
    passo = 0;
  // il tasto in fondo alla scheda c'è solo quando c'è un campo
  const nav = document.getElementById('nav');
  let nb = null;
  function tasto() {
    const c = dati && dati.campo();
    if (c && !nb && nav) {
      nb = document.createElement('button');
      nb.className = 'ncm';
      nb.dataset.a = 'campo';
      nb.dataset.v = '';
      nb.innerHTML = `${gi('campo')}<span>Campo</span>`;
      nav.insertBefore(nb, document.getElementById('navi'));
      dispatchEvent(new Event('resize'));
    } else if (!c && nb) {
      nb.remove();
      nb = null;
      dispatchEvent(new Event('resize'));
    }
    if (nb) nb.classList.toggle('mio', mio() && dati.passi(id).usati === 0);
  }
  const mio = () => {
    const t = dati.diTurno();
    return !!t && t.id === id && !dati.libero();
  };
  function testa() {
    if (!aperto) return;
    const c = dati.campo(),
      s = stato(),
      b = O.querySelector('.cmh b'),
      q = O.querySelector('.cmh small');
    if (!c) return;
    b.textContent = c.nome || 'Il campo';
    const o = (s && s.on && s.order) || [],
      t = o[s && s.turn];
    q.textContent = t
      ? `Round ${s.round || 1} · ` + (t.id === id ? 'tocca a te' : `agisce ${t.n}`)
      : 'fuori dallo scontro: muoviti quando vuoi';
  }
  const margini = () => {
    const b = O.querySelector('.abar'),
      v = document.getElementById('tv'),
      t = v && v.innerHTML ? v.offsetHeight + 10 : 0;
    return [Math.min(t, 190) + 8, 4, b && !b.hidden ? b.offsetHeight + 6 : 12, 4];
  };
  function suono(k, x) {
    if (k === 'passo') {
      const n = performance.now();
      if (n - passo < 230 || LS.g('eco-suoni') !== '1') return;
      passo = n;
      import('./suoni.js').then(m => m.passo(PASSI[x] || 'p-pietra', 0.5)).catch(() => {});
    } else if (k === 'mossa') vib(18);
  }
  async function apri() {
    clearTimeout(libT);
    aperto = true;
    O.hidden = false;
    void O.offsetWidth;
    O.classList.add('on');
    document.documentElement.style.overflow = 'hidden';
    testa();
    ridisegna();
    if (A) {
      A.fermo = false;
      A.anima(true);
      A.misura();
      A.aggiorna('mosse');
      A.segui(true);
      if (mira) A.mira(true);
      if (area) daArea();
      return;
    }
    if (va) return;
    va = true;
    try {
      const m = await import('./arena.js');
      if (!dati.campo()) {
        va = false;
        return;
      }
      A = await m.arena({
        box: O.querySelector('.abox'),
        ruolo: 'pg',
        me,
        PG,
        dati,
        F,
        D,
        scontro: stato,
        schede,
        volto,
        qualita: 'bassa',
        monta: false,
        incl: 1.02,
        margini,
        suono,
        comando: k => {
          if (k === 'fine') {
            E.ACT.finturno();
            if (A) {
              A.scegli(null);
              A.avviso('Turno finito.');
            }
            ridisegna();
          }
        },
        ritratto: p => `ritratti/${encodeURIComponent(p)}.webp`,
        mira: {
          testo: () => (mira ? mira.t : ''),
          dai: x => {
            const f = mira;
            mira = null;
            if (f) f.dai(x);
            ridisegna();
          },
          via: () => {
            mira = null;
            ridisegna();
          }
        },
        // l'area posata la vedono tutti mentre la si sposta; «Scatena» la fa esplodere e tiene il conto di chi c'è dentro
        area: z => {
          F.setDoc(
            D('stato', 'aree'),
            {[me]: z ? Object.assign({}, netta(z), {at: Date.now()}) : {via: 1, at: Date.now()}},
            {merge: true}
          ).catch(() => {});
        },
        scatena: (z, p) => {
          dentro = {at: Date.now(), l: p.map(q => q.id), n: z.nome || ''};
          area = null;
          setTimeout(
            () =>
              F.setDoc(
                D('stato', 'aree'),
                {[me]: Object.assign(netta(z), {at: Date.now(), fatto: Date.now(), pr: p.map(q => q.id)})},
                {merge: true}
              ).catch(() => {}),
            40
          );
          if (A) A.scoppio(z);
          snd('incantesimo');
          vib([40, 30, 90]);
          ridisegna();
          E.say({
            rows: [
              {
                big: String(p.length),
                cls: 'acc',
                l: p.length === 1 ? 'dentro l’area' : 'dentro l’area',
                s: p.map(q => q.nome).join(', ') || 'nessuno'
              }
            ],
            ms: 4500
          });
        }
      });
    } catch (e) {
      console.warn('campo', e);
      chiudi();
    }
    va = false;
    if (!aperto) {
      fra();
      return;
    }
    if (A) {
      if (mira) A.mira(true);
      if (area) daArea();
    }
  }
  const netta = z => {
    const o = {t: z.t, x: z.x, y: z.y, r: z.r, d: z.d || 0, tinta: z.tinta || 'forza', nome: z.nome || ''};
    if (z.w) o.w = z.w;
    return o;
  };
  const daArea = () => {
    const a = area;
    area = null;
    A.area(a);
  };
  // chiuso, la grafica resta pronta per un minuto e poi lascia libera la memoria del telefono
  function fra() {
    clearTimeout(libT);
    libT = setTimeout(() => {
      if (!aperto && A) {
        A.libera();
        A = null;
      }
    }, 60000);
  }
  function chiudi() {
    if (!aperto) return;
    aperto = false;
    O.classList.remove('on');
    document.documentElement.style.overflow = '';
    mira = null;
    if (A) {
      if (A.modo() === 'area') F.setDoc(D('stato', 'aree'), {[me]: {via: 1, at: Date.now()}}, {merge: true}).catch(() => {});
      A.mira(false);
      A.fermo = true;
      A.anima(false);
    }
    fra();
    sposta();
    ridisegna();
  }
  dati = posti({
    F,
    D,
    PG,
    scontro: stato,
    schede,
    cambia: k => {
      if (!dati) return;
      if (k === 'via') {
        chiudi();
        if (A) {
          A.libera();
          A = null;
        }
        tasto();
        ridisegna();
        return;
      }
      tasto();
      testa();
      if (A) A.aggiorna(k);
      else if (aperto) apri();
      ridisegna();
    }
  });
  E.ACT.campo = v => {
    if (v === 'x') chiudi();
    else if (dati.campo()) apri();
  };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && aperto) chiudi();
  });
  addEventListener('resize', () => {
    if (aperto && A) A.misura();
  });
  document.addEventListener('visibilitychange', () => {
    if (A && aperto) {
      A.fermo = document.hidden;
      A.anima(!document.hidden);
    }
  });
  setTimeout(() => {
    tasto();
    ridisegna();
  }, 0);
  return {
    dati,
    on: () => !!dati.campo(),
    aperto: () => aperto,
    mirando: () => aperto && !!mira,
    testa: () => (aperto ? O.querySelector('.cmh') : null),
    dist: x => (dati.campo() ? dati.dist(id, x) : null),
    metri: x => (dati.campo() && dati.dove(x) ? dati.metriFra(id, x) : ''),
    resta: () => {
      if (!dati.campo() || !mio()) return null;
      return dati.passi(id);
    },
    turno() {
      tasto();
      testa();
      if (A) A.aggiorna('turno');
    },
    gruppo() {
      if (A) A.aggiorna('mosse');
    },
    mira(t, dai) {
      mira = {t, dai};
      apri();
      ridisegna();
    },
    // un incantesimo che copre un'area, appena lanciato
    lanciato(d) {
      const a = dati.campo() && areaDa(d.x);
      dentro = null;
      return a ? {n: d.name, a: Object.assign(a, {nome: d.name, tinta: tintaDa(`${d.name} ${d.x}`)})} : null;
    },
    posa(a) {
      area = a;
      apri();
    },
    dentro: () => (dentro && Date.now() - dentro.at < 90000 ? dentro.l : null)
  };
}
