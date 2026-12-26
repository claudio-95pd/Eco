// i dadi 3D sulla scheda di chi tira: partono da dove hai toccato e si fermano a metà schermo, poi compare il risultato.
// Un tocco mentre rotolano li salta. Lo stesso tiro parte subito anche per lo schermo del tavolo, che ha i suoi.
import * as D3 from './dadi3d.js';
let LS_ = null,
  pronto = false,
  via = null,
  px = null,
  velo = null,
  vT = 0,
  SM = null,
  cur = null;
export async function start({E, LS, K, cambia}) {
  LS_ = LS;
  const vai = () => {
    window.__ecoDadi = rolla;
    window.__ecoD3no = false;
  };
  if (pronto && D3.ready()) return vai();
  // la stessa serie di numeri dei dadi sul tablet; bastano le dieci cifre, senza rete vale il carattere di riserva
  if (!document.getElementById('d3f')) {
    const l = document.createElement('link');
    l.id = 'd3f';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Alegreya+SC:wght@700&text=0123456789&display=swap';
    await new Promise(r => {
      l.onload = l.onerror = r;
      setTimeout(r, 2500);
      document.head.appendChild(l);
    });
  }
  try {
    await Promise.race([document.fonts.load('700 98px "Alegreya SC"', '20'), new Promise(r => setTimeout(r, 2500))]);
  } catch (e) {}
  const knock = (v, k) => {
    if (LS.g('eco-suoni') !== '1') return;
    (SM || (SM = import('./suoni.js'))).then(m => m.knock(v * 0.8, k)).catch(() => {});
  };
  // uno schermo piccolo ha pochi punti da disegnare e regge il doppio della finezza; uno grande si ferma prima
  const ok = D3.init({
    z: 79,
    ms: 26,
    prove: 2,
    vel: 1.25,
    vuota: true,
    num: 1.24,
    zoom: innerWidth < 600 ? 1.28 : 1.12,
    pr: Math.min(2, Math.sqrt(2.1e6 / (innerWidth * innerHeight))),
    knock,
    forza: LS.g(K) === '2',
    anche: !!window.__dadiAnche,
    lento: () => {
      LS.s(K, 'l');
      window.__ecoDadi = null;
      cambia();
    }
  });
  if (!ok) {
    window.__ecoD3no = D3.why() === 'grafica';
    cambia();
    return;
  }
  pronto = true;
  velo = document.createElement('div');
  velo.id = 'dvelo';
  velo.setAttribute('aria-hidden', 'true');
  document.body.appendChild(velo);
  addEventListener(
    'pointerdown',
    e => {
      px = e.clientX;
      if (via && !(e.target.closest && e.target.closest('#toast.on'))) via();
    },
    true
  );
  vai();
}
function rolla(d, who) {
  if (!D3.ready() || document.hidden || (LS_.g('eco-fx') || 'all') !== 'all') return null;
  if (via) via();
  const W = innerWidth,
    H = innerHeight,
    h = document.querySelector('#hd'),
    hb = h ? h.getBoundingClientRect().bottom : 0,
    t = Math.min(hb, H * 0.24) + 8,
    b = H * 0.68,
    n = d.split(',').length;
  const r = D3.roll({
    d,
    who,
    from: {x: px == null ? W / 2 : px, y: H},
    area: {l: 0, r: W, t, b},
    zone: {x: W / 2, y: t + (b - t) * 0.52},
    life: n > 4 ? 2100 : 1500
  });
  if (!r) return null;
  cur = r;
  clearTimeout(vT);
  velo.classList.add('on');
  return new Promise(res => {
    let done = false;
    const fine = salta => {
      if (done) return;
      done = true;
      via = null;
      clearTimeout(sic);
      if (salta) {
        r.kill();
        velo.classList.remove('on');
      } else {
        clearTimeout(vT);
        vT = setTimeout(() => velo.classList.remove('on'), n > 4 ? 1900 : 1300);
      }
      res();
    };
    // se la pagina va in secondo piano il disegno si ferma: il risultato arriva comunque
    const sic = setTimeout(() => fine(true), r.ms + 900);
    via = () => fine(true);
    r.land.then(() => fine(false));
  });
}
// il venti e l'uno naturale: il dado caduto si alza e viene in primo piano, dentro l'elemento che gli fa da cornice
rolla.hero = (el, nat, ms) => {
  const ok = !!cur && cur.hero(el, nat, ms);
  if (ok) {
    clearTimeout(vT);
    velo.classList.add('on');
    vT = setTimeout(() => velo.classList.remove('on'), ms);
  }
  return ok;
};
