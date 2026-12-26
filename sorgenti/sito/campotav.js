// il campo di battaglia sullo schermo del tavolo: prende il posto dell'illustrazione, le carte del gruppo si fanno piccole.
// Si tocca una miniatura per sapere come sta; quella di chi è di turno si può muovere anche da qui.
import {posti, tintaDa} from './posti.js';
export const CSS = /* css */ `
#campo {
  position: fixed;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transition:
    opacity 1.1s,
    visibility 0s 1.1s;
}
body.campo #campo {
  opacity: 1;
  visibility: visible;
  transition: opacity 1.1s;
}
#campo .arena {
  position: absolute;
  inset: 0;
}
#campo .acmd {
  right: auto;
  left: 16px;
  top: 46%;
}
#campo .abar {
  bottom: var(--pie, 104px);
}
body.campo #bg .l {
  animation-play-state: paused;
}
body.campo #shade {
  z-index: 0;
  background: linear-gradient(180deg, rgba(7, 8, 11, 0.62) 0, rgba(7, 8, 11, 0) 15%, rgba(7, 8, 11, 0) 82%, rgba(7, 8, 11, 0.7) 100%);
}
body.campo #party {
  gap: 12px;
  padding: 0 14px 12px;
}
body.campo .pc {
  grid-template-columns: 52px minmax(0, 1fr);
  gap: 11px;
  min-height: 0;
  padding: 7px 13px 8px 8px;
}
body.campo .pc .pn {
  font-size: 18px;
}
body.campo .pc .hp {
  position: absolute;
  right: 15px;
  top: 9px;
  margin: 0;
}
body.campo .pc .hv {
  font-size: 23px;
}
body.campo .pc .hm {
  font-size: 14px;
}
body.campo .pc .tp {
  font-size: 14px;
}
body.campo .pc .pn {
  padding-right: 78px;
}
body.campo .pc .bar {
  height: 16px;
  margin-top: 5px;
}
body.campo .pc .cd {
  flex-wrap: nowrap;
  overflow: hidden;
  margin-top: 4px;
}
body.campo .pc .cd span {
  white-space: nowrap;
  font-size: 12.5px;
  padding: 3px 7px;
}
body.campo .pc.now {
  box-shadow:
    0 0 0 4px var(--a),
    0 0 40px 4px color-mix(in srgb, var(--a) 50%, transparent);
  transform: translateY(-3px);
}
body.campo .pc .hpf {
  font-size: 34px;
}
body.campo #rolls {
  bottom: calc(var(--pie, 104px) + 6px);
  width: 300px;
}
body.campo #npc {
  bottom: calc(var(--pie, 104px) + 6px);
}
body.campo #npc .pf {
  width: 122px;
  height: 164px;
}
body.campo #npc .nb {
  padding: 9px 16px 9px 22px;
}
body.campo #npc .nb b {
  font-size: 23px;
}
body.campo #tl {
  top: 60px;
  padding: 9px 18px 9px;
  gap: 12px;
}
body.campo #tl .av {
  width: 44px;
  height: 44px;
}
body.campo #tl li {
  width: 58px;
}
body.campo #tl li.cur {
  width: 72px;
}
body.campo #tl li.cur .av {
  width: 58px;
  height: 58px;
}
body.campo #tl .en .av,
body.campo #tl .en .av:has(.vi) {
  width: 34px;
  height: 34px;
  margin: 6px;
}
body.campo #tl li.en.cur .av,
body.campo #tl li.en.cur .av:has(.vi) {
  width: 46px;
  height: 46px;
  margin: 8px;
}
body.campo #tl .nm {
  font-size: 12.5px;
}
body.campo #tl li.cur .nm {
  font-size: 13.5px;
}
body.campo #tl .av b {
  font-size: 15px;
}
body.campo #tl li.fall::after {
  top: 22px;
  width: 62px;
  margin-left: -31px;
}
body.campo #tlp {
  top: 190px;
}
body.campo #nar {
  bottom: calc(var(--pie, 104px) + 12px);
}
@media (orientation: portrait) {
  body.campo #party {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (prefers-reduced-motion: reduce) {
  #campo,
  body.campo #campo {
    transition: none;
  }
}
`;
const PASSI = {a: 'p-legno', p: 'p-legno', t: 'p-terra', f: 'p-terra', e: 'p-erba', g: 'p-ghiaia', b: 'p-acqua', n: 'p-neve'};
export function schermo({F, D, PG, VISTA, scontro, schede, volto, SND, fx, pausa}) {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const T = document.createElement('div');
  T.id = 'campo';
  T.innerHTML = '<div class="abox"></div>';
  document.getElementById('shade').before(T);
  if (VISTA) T.style.pointerEvents = 'none';
  let A = null,
    va = false,
    passo = 0,
    dati = null;
  // quanto spazio lasciano i turni in alto e le carte in basso
  const margini = () => {
    const t = document.getElementById('tl'),
      p = document.getElementById('party'),
      tr = t && !t.hidden && t.getBoundingClientRect(),
      pr = p && p.getBoundingClientRect(),
      pie = pr && pr.height ? Math.round(innerHeight - pr.top) + 10 : 20;
    document.documentElement.style.setProperty('--pie', `${pie}px`);
    return [tr && tr.height ? Math.round(tr.bottom) + 6 : 64, 14, pie, 14];
  };
  const misura = () => {
    if (A) A.misura();
  };
  function suono(k, x) {
    if (VISTA || !fx()) return;
    if (k === 'passo') {
      const n = performance.now();
      if (n - passo < 230) return;
      passo = n;
      SND.passo(PASSI[x] || 'p-pietra', 0.55);
    } else if (k === 'porta') SND.play('porta-apre', {v: 0.8});
    else if (k === 'colpo') SND.sfx('colpo');
  }
  async function accendi(k) {
    document.body.classList.add('campo');
    if (A) {
      A.aggiorna(k);
      return;
    }
    if (va) return;
    va = true;
    await new Promise(r => requestAnimationFrame(r));
    try {
      const m = await import('./arena.js');
      A = await m.arena({
        box: T.querySelector('.abox'),
        ruolo: 'tavolo',
        PG,
        dati,
        F,
        D,
        scontro,
        schede,
        volto,
        suono,
        margini,
        qualita: VISTA ? 'bassa' : 'alta',
        fps: VISTA ? 8 : 0,
        monta: !VISTA,
        incl: 0.95
      });
    } catch (e) {
      console.warn('campo', e);
    }
    va = false;
    if (A && !dati.campo()) spegni();
  }
  function spegni() {
    document.body.classList.remove('campo');
    if (A) {
      const a = A;
      A = null;
      setTimeout(() => a.libera(), 1200);
    }
  }
  dati = posti({
    F,
    D,
    PG,
    scontro,
    schede,
    cambia: k => {
      if (k === 'via') {
        spegni();
        return;
      }
      if (dati && dati.campo()) accendi(k);
    }
  });
  // sotto la mappa, un indovinello o il falò il campo si ferma: non serve e consuma
  setInterval(() => {
    if (!A) return;
    const p = document.hidden || pausa();
    if (A.fermo !== p) {
      A.fermo = p;
      A.anima(!p);
    }
  }, 700);
  addEventListener('resize', misura);
  return {
    on: () => !!A,
    turno() {
      if (A) {
        A.aggiorna('turno');
        setTimeout(misura, 80);
      }
    },
    gruppo() {
      if (A) A.aggiorna('mosse');
    },
    colpo(o) {
      if (A) A.colpo({da: `pg:${o.by}`, a: o.to, t: tintaDa(o.l), n: `−${o.n}`});
    },
    misura
  };
}
