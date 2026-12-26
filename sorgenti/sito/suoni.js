// i suoni del tavolo: gli effetti sui momenti (dadi, turni, scene) e il banco del master, sul modello di Pocket Bard:
// sottofondi da sovrapporre, effetti con più varianti, passi che si avvicinano, distanza e ambiente acustico, ripetizioni a caso.
// I suoni registrati stanno in suoni/ (crediti in suoni/CREDITI.md); gli altri li sintetizza l'app al momento.
// tavoli/{t}/stato/atmo {mix:{id:vol},rnd:{id:{v,d,a,b}},room,vol,sv,fx,auto,out,at}: cosa suona di continuo
// tavoli/{t}/stato/sfx {q:[{i,s,v,d,m,at}]}: gli effetti lanciati dal master, gli ultimi dodici
import {LIB} from './suonilib.js';
export const BY = {};
LIB.forEach(e => {
  BY[e.id] = e;
});
let AC = null,
  OUT = null,
  FXB = null,
  LB = null,
  SB = null,
  REV = null,
  RW = null,
  NB = null;
function buses() {
  OUT = AC.createDynamicsCompressor();
  OUT.threshold.value = -14;
  OUT.ratio.value = 4;
  OUT.connect(AC.destination);
  FXB = AC.createGain();
  FXB.gain.value = 0.8;
  FXB.connect(OUT);
  LB = AC.createGain();
  LB.gain.value = 0.6;
  LB.connect(OUT);
  SB = AC.createGain();
  SB.gain.value = 0.9;
  SB.connect(OUT);
  REV = AC.createConvolver();
  RW = AC.createGain();
  RW.gain.value = 0;
  REV.connect(RW);
  RW.connect(OUT);
  roomNow = '';
  room('aperto');
}
export function ac() {
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    // prima di un tocco il browser non lascia suonare: si aspetta, senza errori
    const ua = navigator.userActivation;
    if (ua && !ua.hasBeenActive) return null;
    AC = new C();
    buses();
  }
  if (AC.state === 'suspended') AC.resume().catch(() => {});
  return AC;
}
export const running = () => !!AC && AC.state === 'running';
// il primo tocco sblocca l'audio, se il browser l'aveva tenuto fermo
export function unlockOnTouch(cb) {
  const f = () => {
    ac();
    setTimeout(() => {
      if (cb) cb(running());
    }, 120);
  };
  addEventListener('pointerdown', f, {once: true, capture: true});
  addEventListener('keydown', f, {once: true, capture: true});
}
// fx: gli effetti sui momenti; loops: i sottofondi; shots: gli effetti del banco
export function volumes(fx, loops, shots) {
  if (!AC) return;
  const t = AC.currentTime,
    c = v => Math.max(0, Math.min(1, v));
  if (fx != null) FXB.gain.setTargetAtTime(c(fx), t, 0.08);
  if (loops != null) LB.gain.setTargetAtTime(c(loops), t, 0.3);
  if (shots != null) SB.gain.setTargetAtTime(c(shots) * 1.1, t, 0.08);
}

const R = (a, b) => a + Math.random() * (b - a),
  pick = a => a[Math.floor(Math.random() * a.length)];
function noise() {
  if (NB) return NB;
  const n = AC.sampleRate * 2,
    b = AC.createBuffer(1, n, AC.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return (NB = b);
}
function nsrc(loop) {
  const s = AC.createBufferSource();
  s.buffer = noise();
  s.loop = !!loop;
  return s;
}
const flt = (type, f, q) => {
  const x = AC.createBiquadFilter();
  x.type = type;
  x.frequency.value = f;
  if (q != null) x.Q.value = q;
  return x;
};
const gn = v => {
  const g = AC.createGain();
  g.gain.value = v == null ? 1 : v;
  return g;
};
const chain = (...n) => {
  for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]);
  return n[n.length - 1];
};
// un colpo di rumore filtrato: dadi, scoppiettii, gocce, sassi
function burst(out, t, {f = 2000, q = 1, type = 'bandpass', dur = 0.05, g = 0.3, a = 0.002} = {}) {
  const s = nsrc(),
    fl = flt(type, f, q),
    e = gn(0);
  chain(s, fl, e, out);
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + a);
  e.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  s.start(t, R(0, 1.5));
  s.stop(t + a + dur + 0.05);
}
// un rumore che cambia nel tempo: vento, raffiche, pietre che strisciano
function sweep(
  out,
  t,
  {
    type = 'bandpass',
    q = 1,
    f = [[0, 500]],
    g = [
      [0, 0],
      [0.3, 0.3],
      [1, 0]
    ],
    dur = 1
  }
) {
  const s = nsrc(),
    fl = flt(type, f[0][1], q),
    e = gn(0);
  chain(s, fl, e, out);
  f.forEach(([k, v]) => fl.frequency.linearRampToValueAtTime(v, t + k * dur));
  e.gain.setValueAtTime(0, t);
  g.forEach(([k, v]) => e.gain.linearRampToValueAtTime(v, t + k * dur));
  s.start(t, R(0, 1));
  s.stop(t + dur + 0.05);
}
// una nota: campane, corni, corde pizzicate
function tone(out, t, {f = 440, type = 'sine', dur = 1, g = 0.2, a = 0.005, f2 = null, lp = null, lp2 = null, det = 0} = {}) {
  const o = AC.createOscillator(),
    e = gn(0);
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  o.detune.value = det;
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.8);
  let last = o;
  if (lp) {
    const l = flt('lowpass', lp, 0.7);
    if (lp2) l.frequency.exponentialRampToValueAtTime(lp2, t + dur);
    o.connect(l);
    last = l;
  }
  chain(last, e, out);
  e.gain.setValueAtTime(0, t);
  e.gain.linearRampToValueAtTime(g, t + a);
  e.gain.exponentialRampToValueAtTime(0.0001, t + a + dur);
  o.start(t);
  o.stop(t + a + dur + 0.05);
}
const bell = (out, t, f, g, d) => {
  tone(out, t, {f, g, dur: d || 1.6});
  tone(out, t, {f: f * 2.76, g: g * 0.25, dur: (d || 1.6) * 0.5});
  tone(out, t, {f: f * 5.4, g: g * 0.08, dur: (d || 1.6) * 0.25});
};
const pluck = (out, t, f, g) => {
  tone(out, t, {f, type: 'sawtooth', g: g * 0.55, dur: 1.3, lp: f * 7, lp2: f * 1.4, a: 0.003});
  tone(out, t, {f: f * 2, type: 'triangle', g: g * 0.25, dur: 0.6, a: 0.003});
};
const drum = (out, t, g, f) => {
  tone(out, t, {f: f || 140, f2: (f || 140) * 0.32, g, dur: 0.55, a: 0.002});
  burst(out, t, {f: 900, type: 'lowpass', dur: 0.08, g: g * 0.5});
};
// metallo: parziali che non sono armoniche, ognuna col suo decadimento
const metal = (out, t, f, g, d) => {
  [
    [1, 1],
    [2.76, 0.5],
    [4.1, 0.35],
    [5.4, 0.22],
    [7.3, 0.12]
  ].forEach(([k, a]) => tone(out, t, {f: f * k * R(0.99, 1.01), g: g * a, dur: (d || 1) / Math.sqrt(k), a: 0.001}));
  burst(out, t, {f: 5000, type: 'highpass', dur: 0.03, g: g * 0.8});
};
const N = n => 440 * Math.pow(2, (n - 69) / 12);

/* ---------------------------------------------------------------- gli effetti sui momenti */
const FX = {
  dado(o, t) {
    let k = t;
    const n = 4 + Math.floor(R(0, 3));
    for (let i = 0; i < n; i++) {
      burst(o, k, {f: R(1800, 3600), q: 4, dur: 0.04, g: 1.2 * (1 - i / (n + 1))});
      burst(o, k, {f: R(260, 420), q: 2, dur: 0.05, g: 0.7 * (1 - i / (n + 1))});
      k += R(0.05, 0.12) * (1 - i * 0.08);
    }
  },
  critico(o, t) {
    [0, 4, 7, 12].forEach((s, i) => bell(o, t + i * 0.07, N(74 + s), 0.16, 2));
    burst(o, t, {f: 7000, type: 'highpass', dur: 1.2, g: 0.05, a: 0.2});
  },
  fallimento(o, t) {
    tone(o, t, {f: 110, f2: 48, type: 'triangle', g: 0.45, dur: 0.7});
    burst(o, t, {f: 260, type: 'lowpass', dur: 0.25, g: 0.4});
  },
  turno(o, t) {
    tone(o, t, {f: N(62), type: 'sawtooth', g: 0.16, dur: 0.28, lp: 1100});
    tone(o, t + 0.2, {f: N(69), type: 'sawtooth', g: 0.18, dur: 0.6, lp: 1300, lp2: 700});
    drum(o, t, 0.35, 120);
  },
  avviso(o, t) {
    tone(o, t, {f: N(81), g: 0.16, dur: 0.35});
    tone(o, t + 0.12, {f: N(88), g: 0.14, dur: 0.5});
  },
  messaggio(o, t) {
    bell(o, t, N(84), 0.12, 1.1);
    bell(o, t + 0.11, N(91), 0.09, 1.2);
  },
  pagina(o, t) {
    sweep(o, t, {
      q: 1.2,
      f: [
        [0, 700],
        [0.75, 3400]
      ],
      g: [
        [0, 0],
        [0.2, 0.4],
        [1, 0]
      ],
      dur: 0.3
    });
  },
  scena(o, t) {
    sweep(o, t, {
      type: 'lowpass',
      q: 0.8,
      f: [
        [0, 180],
        [0.4, 1400],
        [1, 160]
      ],
      g: [
        [0, 0],
        [0.35, 0.35],
        [1, 0]
      ],
      dur: 1.7
    });
    bell(o, t + 0.55, N(62), 0.1, 2.4);
  },
  scoperta(o, t) {
    [0, 3, 7, 10, 14].forEach((s, i) => bell(o, t + i * 0.11, N(69 + s), 0.12, 1.8));
  },
  fanfara(o, t) {
    [
      [62, 0],
      [66, 0],
      [69, 0],
      [74, 0.42]
    ].forEach(([n, d]) =>
      tone(o, t + d, {f: N(n), type: 'sawtooth', g: 0.09, dur: d ? 1.4 : 0.36, lp: 700, lp2: d ? 2600 : 1400, a: 0.02})
    );
    drum(o, t, 0.4, 110);
    drum(o, t + 0.42, 0.5, 90);
  },
  fuoco(o, t) {
    for (let i = 0; i < 26; i++) burst(o, t + R(0, 2.2), {f: R(1500, 4500), q: 1.5, dur: R(0.004, 0.02), g: R(0.08, 0.35)});
    burst(o, t, {f: 500, type: 'lowpass', dur: 2.3, g: 0.12, a: 0.4});
  },
  pagare(o, t) {
    [0, 0.07, 0.15].forEach(d => tone(o, t + d, {f: R(2400, 3400), g: 0.08, dur: 0.25}));
  },
  incantesimo(o, t) {
    sweep(o, t, {
      type: 'bandpass',
      q: 3,
      f: [
        [0, 600],
        [1, 4200]
      ],
      g: [
        [0, 0],
        [0.4, 0.12],
        [1, 0]
      ],
      dur: 0.9
    });
    [0, 4, 7, 11, 14].forEach((x, i) => bell(o, t + 0.08 + i * 0.06, N(76 + x), 0.07, 1.2));
  },
  notte(o, t) {
    [0, 7, 12].forEach((x, i) => bell(o, t + i * 0.35, N(57 + x), 0.09, 2.6));
    sweep(o, t, {
      type: 'lowpass',
      q: 0.7,
      f: [
        [0, 300],
        [1, 900]
      ],
      g: [
        [0, 0],
        [0.5, 0.08],
        [1, 0]
      ],
      dur: 2.6
    });
  },
  crollo(o, t) {
    drum(o, t, 0.55, 70);
    drum(o, t + 0.32, 0.4, 62);
    tone(o, t, {f: 98, f2: 55, type: 'triangle', g: 0.25, dur: 1.2});
  },
  colpo(o, t) {
    metal(o, t, R(380, 460), 0.3, 0.6);
    burst(o, t, {f: 1600, q: 0.8, dur: 0.12, g: 0.5});
  },
  // la clessidra girata sul tavolo, poi la sabbia che comincia a scendere; e il rintocco quando è vuota
  clessidra(o, t) {
    drum(o, t, 0.3, 170);
    burst(o, t, {f: 1100, q: 1.4, dur: 0.09, g: 0.4});
    drum(o, t + 0.11, 0.14, 210);
    sweep(o, t + 0.25, {
      type: 'highpass',
      q: 0.6,
      f: [
        [0, 3200],
        [1, 5600]
      ],
      g: [
        [0, 0],
        [0.25, 0.05],
        [1, 0]
      ],
      dur: 1.8
    });
  },
  scaduto(o, t) {
    bell(o, t, N(57), 0.2, 3.4);
    bell(o, t + 1.2, N(52), 0.18, 3.8);
  }
};
// un dado che tocca il tavolo: v la forza dell'urto, k di che è fatto (0 metallo, 1 smalto, 2 legno, 3 vetro)
export function knock(v, k) {
  if (!ac() || !running()) return;
  try {
    const t = AC.currentTime + 0.004,
      f = [1900, 2300, 1150, 2900, 2000][k] || 2000,
      g = 0.1 + 0.34 * v;
    burst(FXB, t, {f: f * R(0.88, 1.14), q: 2.4, dur: 0.028 + 0.02 * v, g: g});
    tone(FXB, t, {f: ([640, 560, 330, 820, 540][k] || 540) * R(0.93, 1.08), type: 'triangle', g: g * 0.34, dur: 0.05, a: 0.001});
    if (k === 0) tone(FXB, t, {f: R(3100, 3700), g: g * 0.09, dur: 0.14, a: 0.001});
    if (k === 3) tone(FXB, t, {f: R(4200, 5100), g: g * 0.07, dur: 0.1, a: 0.001});
  } catch (e) {}
}
export function sfx(k) {
  if (!FX[k] || !ac() || !running()) return;
  try {
    FX[k](FXB, AC.currentTime + 0.02);
  } catch (e) {}
}

/* ---------------------------------------------------------------- gli effetti sintetizzati del banco */
const SY = {
  fulmine(o, t) {
    burst(o, t, {f: 1800, type: 'highpass', dur: 0.35, g: 1, a: 0.001});
    for (let i = 0; i < 6; i++) burst(o, t + R(0, 0.12), {f: R(2000, 6000), q: 2, dur: R(0.02, 0.06), g: R(0.3, 0.7)});
    tone(o, t, {f: 70, f2: 34, g: 0.7, dur: 1.4, a: 0.005});
  },
  raffica(o, t) {
    const d = R(2.2, 3.2);
    sweep(o, t, {
      q: 1.1,
      f: [
        [0, 280],
        [0.45, R(900, 1400)],
        [1, 350]
      ],
      g: [
        [0, 0],
        [0.4, 0.55],
        [0.7, 0.35],
        [1, 0]
      ],
      dur: d
    });
    sweep(o, t + 0.2, {
      q: 4,
      f: [
        [0, 900],
        [0.5, 2400],
        [1, 1100]
      ],
      g: [
        [0, 0],
        [0.5, 0.06],
        [1, 0]
      ],
      dur: d
    });
  },
  frana(o, t) {
    sweep(o, t, {
      type: 'lowpass',
      q: 0.7,
      f: [
        [0, 500],
        [0.3, 200],
        [1, 90]
      ],
      g: [
        [0, 0],
        [0.1, 0.6],
        [0.6, 0.4],
        [1, 0]
      ],
      dur: 2.6
    });
    for (let i = 0; i < 40; i++) {
      const k = t + Math.pow(Math.random(), 1.6) * 2.2;
      burst(o, k, {f: R(300, 1800), q: 2, dur: R(0.02, 0.08), g: R(0.15, 0.6)});
    }
  },
  battito(o, t) {
    for (let i = 0; i < 5; i++) {
      const k = t + i * 1.05;
      tone(o, k, {f: 58, f2: 40, g: 0.8, dur: 0.16, a: 0.004});
      tone(o, k + 0.2, {f: 52, f2: 38, g: 0.55, dur: 0.18, a: 0.004});
    }
  },
  // il cigolio: un ronzio basso che inciampa (attrito a scatti) dentro tre risonanze di legno
  cigolio(o, t) {
    const d = R(1, 1.5),
      s = AC.createOscillator(),
      g = gn(0);
    for (const [f, q] of [
      [720, 7],
      [1450, 9],
      [2600, 10]
    ]) {
      const x = flt('bandpass', f * R(0.9, 1.1), q);
      g.connect(x);
      x.connect(o);
    }
    s.type = 'sawtooth';
    s.connect(g);
    let f = R(28, 40);
    s.frequency.setValueAtTime(f, t);
    for (let k = 0; k < d; k += 0.05) {
      f = Math.max(18, Math.min(90, f + R(-9, 11)));
      s.frequency.setValueAtTime(f, t + k);
    }
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.9, t + 0.08);
    g.gain.setValueAtTime(0.9, t + d * 0.7);
    g.gain.linearRampToValueAtTime(0, t + d);
    s.start(t);
    s.stop(t + d + 0.05);
  },
  bussare(o, t) {
    [0, 0.24, 0.46].forEach((k, i) => {
      burst(o, t + k, {f: 700, type: 'lowpass', dur: 0.07, g: 0.9 - i * 0.1});
      tone(o, t + k, {f: 130, f2: 85, g: 0.6, dur: 0.09, a: 0.002});
    });
  },
  serratura(o, t) {
    sweep(o, t, {
      q: 6,
      f: [
        [0, 2600],
        [1, 3600]
      ],
      g: [
        [0, 0],
        [0.3, 0.12],
        [1, 0]
      ],
      dur: 0.35
    });
    burst(o, t + 0.38, {f: 4200, q: 12, dur: 0.03, g: 0.6});
    burst(o, t + 0.42, {f: 1500, q: 5, dur: 0.05, g: 0.7});
    burst(o, t + 0.62, {f: 900, q: 3, dur: 0.06, g: 0.6});
  },
  grata(o, t) {
    for (let k = 0; k < 2.4; k += 1 / R(14, 18)) burst(o, t + k, {f: R(2500, 3800), q: 8, dur: 0.012, g: R(0.15, 0.35)});
    sweep(o, t, {
      type: 'lowpass',
      q: 0.8,
      f: [
        [0, 220],
        [1, 260]
      ],
      g: [
        [0, 0],
        [0.1, 0.25],
        [0.9, 0.25],
        [1, 0]
      ],
      dur: 2.4
    });
    metal(o, t + 2.45, 240, 0.4, 0.8);
  },
  passaggio(o, t) {
    const d = 3.2;
    sweep(o, t, {
      type: 'lowpass',
      q: 1.2,
      f: [
        [0, 180],
        [0.5, 420],
        [1, 200]
      ],
      g: [
        [0, 0],
        [0.08, 0.7],
        [0.85, 0.6],
        [1, 0]
      ],
      dur: d
    });
    for (let k = 0; k < d; k += R(0.04, 0.12)) burst(o, t + k, {f: R(400, 1400), q: 3, dur: R(0.02, 0.05), g: R(0.05, 0.2)});
    tone(o, t, {f: 42, g: 0.35, dur: d, a: 0.3});
    burst(o, t + d, {f: 300, type: 'lowpass', dur: 0.35, g: 0.9});
    tone(o, t + d, {f: 60, f2: 35, g: 0.7, dur: 0.6});
  },
  catene(o, t) {
    for (let n = 0; n < 3; n++) {
      const k0 = t + n * R(0.35, 0.55);
      for (let i = 0; i < 10; i++) burst(o, k0 + R(0, 0.22), {f: R(2800, 7000), q: R(6, 12), dur: R(0.01, 0.04), g: R(0.1, 0.35)});
    }
  },
  pagine(o, t) {
    for (let i = 0; i < 3; i++) FX.pagina(o, t + i * R(0.28, 0.4));
  },
  // l'ululato: una voce che sale, tiene col vibrato e ricade, dentro la risonanza della gola
  ululato(o, t) {
    const d = R(2.4, 3.2),
      b = R(310, 360),
      hi = b * R(1.8, 2.05),
      v = AC.createOscillator(),
      vg = gn(R(6, 10)),
      g = gn(0),
      f1 = flt('bandpass', 900, 2.5),
      f2 = flt('bandpass', 1800, 4);
    const osc = [AC.createOscillator(), AC.createOscillator()];
    osc[0].type = 'sine';
    osc[1].type = 'triangle';
    osc.forEach((x, i) => {
      x.frequency.setValueAtTime(b * (i + 1), t);
      x.frequency.exponentialRampToValueAtTime(hi * (i + 1), t + d * 0.25);
      x.frequency.linearRampToValueAtTime(hi * 0.95 * (i + 1), t + d * 0.7);
      x.frequency.exponentialRampToValueAtTime(b * 1.1 * (i + 1), t + d);
      v.connect(vg);
      vg.connect(x.frequency);
      const xg = gn(i ? 0.3 : 1);
      x.connect(xg);
      xg.connect(g);
      x.start(t);
      x.stop(t + d + 0.1);
    });
    v.frequency.value = R(4.5, 6);
    v.start(t);
    v.stop(t + d + 0.1);
    g.connect(f1);
    g.connect(f2);
    f1.connect(o);
    const f2g = gn(0.4);
    f2.connect(f2g);
    f2g.connect(o);
    const dry = gn(0.25);
    g.connect(dry);
    dry.connect(o);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.5, t + d * 0.2);
    g.gain.setValueAtTime(0.5, t + d * 0.7);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    sweep(o, t, {
      q: 2,
      f: [
        [0, 1200],
        [1, 1500]
      ],
      g: [
        [0, 0],
        [0.25, 0.03],
        [1, 0]
      ],
      dur: d
    });
  },
  corvo(o, t) {
    const n = 2 + Math.floor(R(0, 2));
    for (let i = 0; i < n; i++) {
      const k = t + i * R(0.32, 0.42),
        f = R(480, 620);
      const s = AC.createOscillator(),
        g = gn(0),
        b = flt('bandpass', R(1100, 1400), 2.5);
      s.type = 'sawtooth';
      s.frequency.setValueAtTime(f, k);
      s.frequency.exponentialRampToValueAtTime(f * 0.7, k + 0.22);
      chain(s, b, g, o);
      g.gain.setValueAtTime(0, k);
      g.gain.linearRampToValueAtTime(0.7, k + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, k + 0.25);
      s.start(k);
      s.stop(k + 0.3);
      burst(o, k, {f: 1600, q: 1.5, dur: 0.2, g: 0.12});
    }
  },
  gufo(o, t) {
    [
      [0, 0.35],
      [0.55, 0.18],
      [0.8, 0.18],
      [1.1, 0.6]
    ].forEach(([k, d]) => {
      tone(o, t + k, {f: R(370, 390), f2: R(340, 355), g: 0.35, dur: d, a: 0.06});
      tone(o, t + k, {f: 740, g: 0.04, dur: d * 0.8, a: 0.06});
    });
  },
  rane(o, t) {
    for (let r = 0; r < 2 + Math.floor(R(0, 3)); r++) {
      const k0 = t + r * R(0.4, 0.9),
        f = R(160, 260);
      for (let i = 0; i < 6; i++) tone(o, k0 + i * 0.032, {f, type: 'square', g: 0.08, dur: 0.02, a: 0.003, lp: 900});
    }
  },
  serpente(o, t) {
    sweep(o, t, {
      type: 'highpass',
      q: 0.7,
      f: [
        [0, 3500],
        [1, 4500]
      ],
      g: [
        [0, 0],
        [0.3, 0.35],
        [0.8, 0.3],
        [1, 0]
      ],
      dur: 1.7
    });
    sweep(o, t, {
      q: 3,
      f: [
        [0, 6000],
        [1, 7000]
      ],
      g: [
        [0, 0],
        [0.3, 0.15],
        [1, 0]
      ],
      dur: 1.7
    });
  },
  topi(o, t) {
    for (let i = 0; i < 6; i++) {
      const k = t + R(0, 1.4),
        f = R(3500, 5200);
      tone(o, k, {f, f2: f * R(0.75, 1.2), g: 0.08, dur: R(0.05, 0.12), a: 0.005});
      burst(o, k + 0.05, {f: R(3000, 6000), q: 3, dur: 0.015, g: 0.05});
    }
  },
  zoccoli(o, t) {
    for (let c = 0; c < 9; c++) {
      const k = t + c * 0.34;
      [0, 0.07, 0.15].forEach((d, i) => {
        burst(o, k + d, {f: R(350, 500), type: 'lowpass', dur: 0.06, g: 0.7 - i * 0.12});
        tone(o, k + d, {f: 95, f2: 70, g: 0.3, dur: 0.07});
      });
    }
  },
  maglia(o, t) {
    for (let s = 0; s < 6; s++) {
      const k = t + s * 0.52 + 0.03;
      for (let i = 0; i < 8; i++) burst(o, k + R(0, 0.12), {f: R(4500, 8000), q: R(8, 14), dur: R(0.01, 0.03), g: R(0.06, 0.16)});
    }
  },
  spade(o, t) {
    const n = 2 + Math.floor(R(0, 2));
    for (let i = 0; i < n; i++) {
      const k = t + i * R(0.28, 0.5);
      metal(o, k, R(900, 1300), 0.32, R(0.8, 1.3));
      burst(o, k, {f: 3000, q: 1, dur: 0.05, g: 0.5});
    }
  },
  sguaina(o, t) {
    sweep(o, t, {
      q: 9,
      f: [
        [0, 2200],
        [1, 6500]
      ],
      g: [
        [0, 0],
        [0.15, 0.35],
        [0.9, 0.25],
        [1, 0]
      ],
      dur: 0.65
    });
    metal(o, t + 0.62, 1800, 0.15, 1.4);
  },
  frecce(o, t) {
    for (let i = 0; i < 14; i++) {
      const k = t + R(0, 1.2);
      sweep(o, k, {
        q: 2,
        f: [
          [0, 1600],
          [1, 500]
        ],
        g: [
          [0, 0],
          [0.3, 0.18],
          [1, 0]
        ],
        dur: R(0.18, 0.3)
      });
    }
    for (let i = 0; i < 9; i++) burst(o, t + R(1.3, 2.1), {f: R(500, 900), q: 1.5, dur: 0.05, g: R(0.2, 0.45)});
  },
  corno(o, t) {
    const d = 2.4;
    [
      [110, 0.5],
      [110 * 1.005, 0.4],
      [165, 0.18]
    ].forEach(([f, g]) => {
      const s = AC.createOscillator(),
        l = flt('lowpass', 300, 1.4),
        e = gn(0);
      s.type = 'sawtooth';
      s.frequency.setValueAtTime(f * 0.94, t);
      s.frequency.exponentialRampToValueAtTime(f, t + 0.25);
      l.frequency.setValueAtTime(300, t);
      l.frequency.linearRampToValueAtTime(1400, t + 0.5);
      l.frequency.linearRampToValueAtTime(900, t + d);
      chain(s, l, e, o);
      e.gain.setValueAtTime(0, t);
      e.gain.linearRampToValueAtTime(g * 0.4, t + 0.3);
      e.gain.setValueAtTime(g * 0.4, t + d - 0.5);
      e.gain.linearRampToValueAtTime(0, t + d);
      s.start(t);
      s.stop(t + d + 0.05);
    });
  },
  incantesimo(o, t) {
    const S = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    for (let i = 0; i < 14; i++) tone(o, t + i * 0.05, {f: N(81 + pick(S)), g: 0.06, dur: R(0.4, 0.9)});
    sweep(o, t, {
      type: 'highpass',
      q: 0.7,
      f: [
        [0, 4000],
        [1, 9000]
      ],
      g: [
        [0, 0],
        [0.5, 0.08],
        [1, 0]
      ],
      dur: 1.2
    });
  },
  cura(o, t) {
    [60, 64, 67, 72, 76].forEach((n, i) => bell(o, t + i * 0.09, N(n + 12), 0.07, 2.4));
    sweep(o, t, {
      type: 'highpass',
      q: 0.5,
      f: [
        [0, 2000],
        [1, 6000]
      ],
      g: [
        [0, 0],
        [0.6, 0.05],
        [1, 0]
      ],
      dur: 2
    });
  },
  arcano(o, t) {
    tone(o, t, {f: 55, f2: 130, g: 0.5, dur: 1.6, a: 0.2});
    sweep(o, t, {
      q: 6,
      f: [
        [0, 300],
        [0.6, 2400],
        [1, 600]
      ],
      g: [
        [0, 0],
        [0.5, 0.25],
        [1, 0]
      ],
      dur: 1.8
    });
    tone(o, t + 0.3, {f: N(69), f2: N(81), g: 0.06, dur: 1.4, a: 0.3, type: 'triangle'});
  },
  // le campane della cattedrale: tre bronzi grandi che si rincorrono
  campane(o, t) {
    const B = [
        [N(48), 0.32],
        [N(52), 0.26],
        [N(55), 0.22]
      ],
      P = [0, 1, 2, 1, 0, 2, 1, 0, 1, 2];
    P.forEach((b, i) => {
      const [f, g] = B[b],
        k = t + i * 0.62;
      [
        [0.5, 1, 5],
        [1, 0.8, 4],
        [1.19, 0.45, 3],
        [1.5, 0.35, 2.5],
        [2, 0.4, 2],
        [2.5, 0.15, 1.4],
        [3, 0.12, 1]
      ].forEach(([r, a, d]) => tone(o, k, {f: f * r, g: g * a * 0.5, dur: d, a: 0.002}));
      burst(o, k, {f: 2500, q: 1, dur: 0.04, g: 0.15});
    });
  },
  monete(o, t) {
    for (let i = 0; i < 7; i++) {
      const k = t + Math.pow(i / 7, 1.4) * 0.6 + R(0, 0.04);
      tone(o, k, {f: R(2600, 3600), g: 0.09, dur: R(0.2, 0.4)});
      tone(o, k, {f: R(5200, 6800), g: 0.04, dur: 0.15});
    }
  },
  boccali(o, t) {
    [0, 0.05].forEach(d => {
      tone(o, t + d, {f: R(700, 900), g: 0.25, dur: 0.18});
      tone(o, t + d, {f: R(1900, 2300), g: 0.1, dur: 0.12});
      burst(o, t + d, {f: 1500, q: 2, dur: 0.03, g: 0.4});
    });
    burst(o, t + 0.12, {f: 900, type: 'lowpass', dur: 0.4, g: 0.06});
  },
  incudine(o, t) {
    [0, 0.62, 1.2].forEach((k, i) => {
      metal(o, t + k, R(820, 900), 0.3 - i * 0.04, 1.3);
      burst(o, t + k, {f: 1200, q: 1, dur: 0.04, g: 0.6});
    });
  },
  ascia(o, t) {
    [0, 0.72, 1.4].forEach(k => {
      burst(o, t + k, {f: 1100, type: 'lowpass', dur: 0.09, g: 0.9});
      tone(o, t + k, {f: 190, f2: 120, g: 0.45, dur: 0.1, a: 0.002});
      burst(o, t + k + 0.01, {f: 2500, q: 2, dur: 0.04, g: 0.3});
    });
  },
  liuto(o, t) {
    const S = [62, 65, 67, 69, 72, 74],
      seq = [0, 2, 3, 1, 4, 3, 2, 5];
    seq.forEach((s, i) => pluck(o, t + i * 0.24, N(S[s]), 0.22));
  }
};

/* ---------------------------------------------------------------- i file */
// un suono decodificato pesa venti volte il suo file: in memoria restano solo gli ultimi usati, fino a sedici mega. Gli altri si riaprono dal disco in un attimo
const BUF = new Map(),
  TETTO = 16 * 1048576;
let userLoad = null;
export function setUserLoader(fn) {
  userLoad = fn;
}
const files = e => (e.u ? [`u:${e.id.slice(2)}`] : e.f || []),
  indirizzo = n => `suoni/${n}.ogg`,
  pesoDi = b => (b ? b.length * b.numberOfChannels * 4 : 0);
function sfoltisci(tieni) {
  let p = 0;
  for (const v of BUF.values()) p += pesoDi(v.b);
  for (const [n, v] of BUF) {
    if (p <= TETTO) return;
    if (!v.b || n === tieni) continue;
    p -= pesoDi(v.b);
    BUF.delete(n);
  }
}
function getBuf(name) {
  const c = BUF.get(name);
  if (c) {
    BUF.delete(name);
    BUF.set(name, c);
    return c.p;
  }
  const v = {b: null, p: null};
  BUF.set(name, v);
  v.p = (
    name.startsWith('u:')
      ? userLoad
        ? userLoad(name.slice(2))
        : Promise.reject(new Error('nessun caricatore'))
      : fetch(indirizzo(name)).then(r => {
          if (!r.ok) throw new Error(r.status);
          return r.arrayBuffer();
        })
  )
    .then(a => new Promise((res, rej) => AC.decodeAudioData(a, res, rej)))
    .then(b => {
      v.b = b;
      sfoltisci(name);
      return b;
    });
  v.p.catch(() => {
    BUF.delete(name);
  });
  return v.p;
}
const compone = e => (e.co ? e.co.map(x => x[0]).filter(x => !x.startsWith('sy:')) : []);
// pronto da suonare subito
export function ensure(id) {
  const e = BY[id];
  if (!e || !ac()) return Promise.resolve();
  return Promise.all(files(e).map(getBuf).concat(compone(e).map(ensure))).catch(() => {});
}
const pronto = n => {
  const v = BUF.get(n);
  return v && v.b;
};
// solo scaricato: resta sul dispositivo (sw.js), non in memoria. Quello che c'è già non si richiede
async function scaricaFile(nome) {
  const u = indirizzo(nome),
    gia = window.caches && (await caches.match(u));
  if (!gia) await (await fetch(u)).arrayBuffer();
}
export function scarica(id) {
  const e = BY[id];
  if (!e || e.u) return Promise.resolve();
  return Promise.all([...files(e).map(scaricaFile), ...compone(e).map(scarica)]).catch(() => {});
}
function playBuf(b, out, t, rate, g) {
  const s = AC.createBufferSource();
  s.buffer = b;
  s.playbackRate.value = rate || 1;
  const e = gn(g == null ? 1 : g);
  s.connect(e);
  e.connect(out);
  s.start(t);
  return s;
}
// i suoni dell'utente: entrano nella libreria come «u:<id>»
export function setUser(list) {
  Object.keys(BY)
    .filter(k => k.startsWith('u:'))
    .forEach(k => delete BY[k]);
  (list || []).forEach(u => {
    BY[`u:${u.id}`] = {id: `u:${u.id}`, n: u.n, c: u.c || 'tuoi', loop: u.loop ? 1 : 0, u: 1};
  });
}

/* ---------------------------------------------------------------- distanza e ambiente */
// vicino; dietro una porta (attutito); lontano (filtrato, più riverbero)
const DIST = {vicino: [20000, 1, 1], porta: [650, 0.8, 0.5], lontano: [1900, 0.42, 2.4]};
const ROOMS = {aperto: [0.35, 0.05], stanza: [0.8, 0.2], cripta: [1.7, 0.3], caverna: [3, 0.42], cattedrale: [4.6, 0.5]};
let roomNow = '';
export function room(k) {
  if (!AC) return;
  k = ROOMS[k] ? k : 'aperto';
  if (k === roomNow) return;
  roomNow = k;
  const [len, wet] = ROOMS[k],
    n = Math.round(AC.sampleRate * len),
    b = AC.createBuffer(2, n, AC.sampleRate),
    sm = k === 'cattedrale' || k === 'caverna' ? 0.3 : 0.6;
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    let lp = 0;
    for (let i = 0; i < n; i++) {
      const x = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
      lp += (x - lp) * sm;
      d[i] = lp;
    }
  }
  REV.buffer = b;
  RW.gain.setTargetAtTime(wet, AC.currentTime, 0.2);
}
function dest(o) {
  const d = DIST[o && o.d] || DIST.vicino,
    g = gn((o && o.v != null ? +o.v : 1) * d[1]),
    l = flt('lowpass', d[0], 0.7),
    s = gn(0.4 * d[2]);
  g.connect(l);
  l.connect(SB);
  l.connect(s);
  s.connect(REV);
  return g;
}

/* ---------------------------------------------------------------- un effetto */
// ogni volta una variante diversa e un'intonazione appena diversa, perché nessun suono si ripeta uguale
const PM = {cammina: [6, 0.52], corsa: [9, 0.29], avvicina: [10, 0.55], allontana: [10, 0.55]};
export const PLAYED = []; // gli ultimi effetti suonati (servono alle prove)
export function play(id, o) {
  o = o || {};
  const e = BY[id];
  if (!e || !ac() || !running()) return;
  PLAYED.push(id + (o.d && o.d !== 'vicino' ? `@${o.d}` : '') + (o.m && e.c === 'passi' ? `/${o.m}` : ''));
  if (PLAYED.length > 40) PLAYED.shift();
  const t = AC.currentTime + 0.03;
  if (e.co) {
    e.co.forEach(([x, dt]) =>
      setTimeout(() => {
        if (!running()) return;
        if (x.startsWith('sy:')) {
          const f = SY[x.slice(3)];
          if (f) f(dest(o), AC.currentTime + 0.02);
        } else play(x, o);
      }, dt * 1000)
    );
    return;
  }
  if (e.c === 'passi') return steps(e, o);
  const fl = files(e);
  if (fl.length) {
    const n = pick(fl);
    getBuf(n)
      .then(b => {
        playBuf(b, dest(o), Math.max(t, AC.currentTime + 0.01), e.u ? 1 : R(0.95, 1.05), 1);
      })
      .catch(() => {});
    return;
  }
  if (e.sy && SY[e.sy])
    try {
      SY[e.sy](dest(Object.assign({}, o, {v: (o.v == null ? 1 : +o.v) * (SYG[e.sy] || 1)})), t);
    } catch (x) {}
}
// un passo solo: le miniature che si muovono sul campo di battaglia
export function passo(id, v) {
  const e = BY[id];
  if (!e || !ac() || !running()) return;
  const l = files(e);
  if (l.length)
    getBuf(pick(l))
      .then(b => playBuf(b, dest({v: v == null ? 1 : v}), AC.currentTime + 0.01, R(0.92, 1.08), 1))
      .catch(() => {});
}
// i sintetizzati più discreti, portati al livello degli altri
const SYG = {catene: 3, serratura: 3, rane: 3, topi: 3, monete: 2, frecce: 2, boccali: 1.5, corvo: 1.5};
function steps(e, o) {
  const m = PM[o.m] ? o.m : 'cammina',
    [n, dt] = PM[m],
    fl = files(e),
    fade = m === 'avvicina' || m === 'allontana';
  Promise.all(fl.map(getBuf))
    .then(bs => {
      const out = dest(o),
        lp = flt('lowpass', 16000, 0.7);
      lp.connect(out);
      let t = AC.currentTime + 0.05;
      for (let i = 0; i < n; i++) {
        const k = m === 'avvicina' ? i / (n - 1) : m === 'allontana' ? 1 - i / (n - 1) : 1,
          g = fade ? 0.1 + 0.9 * k * k : R(0.8, 1);
        if (fade) lp.frequency.setValueAtTime(700 + 15000 * k * k, t);
        playBuf(pick(bs), lp, t, R(0.9, 1.1), g);
        t += dt * R(0.9, 1.1);
      }
    })
    .catch(() => {});
}

/* ---------------------------------------------------------------- i sottofondi */
// ognuno monta i suoi rumori di fondo e programma gli eventi a caso (gocce, scoppiettii, voci) poco prima che suonino
function loopRnd(st, fn, every) {
  st.next = AC.currentTime + 0.2;
  if (st.until) {
    while (st.next < st.until) {
      fn(st.next);
      st.next += every();
    }
    return;
  }
  const tick = () => {
    if (st.off) return;
    const t = AC.currentTime;
    while (st.next < t + 1.5) {
      fn(Math.max(st.next, t + 0.05));
      st.next += every();
    }
  };
  st.iv.push(setInterval(tick, 400));
  tick();
}
function bed(out, {type = 'lowpass', f = 800, q = 0.7, g = 0.2} = {}) {
  const s = nsrc(true),
    fl = flt(type, f, q),
    e = gn(g);
  chain(s, fl, e, out);
  s.start(0, R(0, 1.9));
  return {s, fl, e};
}
// file a caso dentro un sottofondo (gocce, voci, tuoni); con i buffer già pronti va anche fuori dal tempo reale
function rndFile(out, st, names, every, o) {
  o = o || {};
  let bs = names.map(pronto).filter(Boolean);
  if (bs.length < names.length)
    Promise.all(names.map(getBuf))
      .then(b => {
        bs = b;
      })
      .catch(() => {});
  loopRnd(
    st,
    t => {
      if (!bs.length) return;
      playBuf(pick(bs), out, t, R(o.r0 || 0.94, o.r1 || 1.06), R(o.g0 == null ? 0.6 : o.g0, o.g1 || 1));
    },
    every
  );
}
function loopFile(out, st, name, g) {
  const go = b => {
    if (st.off) return;
    const s = AC.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const e = gn(g == null ? 1 : g);
    s.connect(e);
    e.connect(out);
    s.start(AC.currentTime + 0.02, R(0, b.duration * 0.9));
    st.n.push(s);
  };
  const b0 = pronto(name);
  if (b0) go(b0);
  else
    getBuf(name)
      .then(go)
      .catch(() => {});
}
const ATM = {
  pioggia(out, st, heavy) {
    bed(out, {type: 'highpass', f: 500, g: heavy ? 0.22 : 0.16});
    bed(out, {type: 'lowpass', f: 6000, g: 0.08});
    bed(out, {f: 180, g: heavy ? 0.26 : 0.18});
    loopRnd(
      st,
      t => burst(out, t, {f: R(2000, 6000), q: 3, dur: R(0.01, 0.03), g: R(0.03, 0.12)}),
      () => R(0.02, 0.08)
    );
  },
  vento(out, st, g0) {
    const k = g0 || 1,
      b = bed(out, {type: 'bandpass', f: 500, q: 0.9, g: 0.3 * k});
    const b2 = bed(out, {type: 'bandpass', f: 1400, q: 3, g: 0.05 * k});
    loopRnd(
      st,
      t => {
        b.fl.frequency.setTargetAtTime(R(260, 900), t, R(0.8, 1.8));
        b.e.gain.setTargetAtTime(R(0.12, 0.4) * k, t, R(0.8, 1.6));
        b2.fl.frequency.setTargetAtTime(R(900, 2200), t, 1.2);
        b2.e.gain.setTargetAtTime(R(0, 0.08) * k, t, 1);
      },
      () => R(1.6, 3.4)
    );
  },
  tempesta(out, st) {
    ATM.pioggia(out, st, 1);
    ATM.vento(out, st, 0.8);
    rndFile(out, st, ['tuono-1', 'tuono-2', 'tuono-3'], () => R(12, 30), {g0: 0.5, g1: 1, r0: 0.9, r1: 1.05});
    loopRnd(
      st,
      t => tone(out, t, {f: R(38, 52), g: 0.12, dur: R(3, 5), a: 1}),
      () => R(6, 12)
    );
  },
  fuocovero(out, st) {
    loopFile(out, st, 'fuoco-1', 0.75);
    rndFile(out, st, ['fuoco-2', 'fuoco-3'], () => R(2.5, 6), {g0: 0.35, g1: 0.7});
    loopRnd(
      st,
      t => {
        burst(out, t, {f: R(600, 1200), q: 1, dur: 0.05, g: 0.25});
        for (let i = 1; i < 4; i++) burst(out, t + i * R(0.02, 0.05), {f: R(2500, 5000), q: 2, dur: 0.008, g: 0.12});
      },
      () => R(3, 8)
    );
  },
  ruscello(out, st) {
    bed(out, {f: 900, g: 0.06});
    bed(out, {type: 'bandpass', f: 1800, q: 0.5, g: 0.03});
    rndFile(out, st, ['acqua-1', 'acqua-2', 'acqua-3', 'acqua-4'], () => R(1.2, 3.2), {g0: 0.5, g1: 0.9});
  },
  lago(out, st) {
    const w = bed(out, {f: 350, g: 0.12});
    loopRnd(
      st,
      t => {
        w.e.gain.setTargetAtTime(R(0.04, 0.2), t, R(0.6, 1.4));
      },
      () => R(1.2, 2.6)
    );
    loopRnd(
      st,
      t => {
        const f = R(4200, 5200);
        for (let i = 0; i < 3; i++) tone(out, t + i * 0.055, {f, g: 0.025, dur: 0.035, a: 0.004});
      },
      () => R(0.25, 0.9)
    );
    loopRnd(
      st,
      t => {
        burst(out, t, {f: R(500, 900), q: 4, dur: 0.12, g: 0.06});
      },
      () => R(1, 3.5)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.5) SY.gufo(out, t);
      },
      () => R(14, 26)
    );
  },
  foresta(out, st) {
    const l = bed(out, {type: 'bandpass', f: 2600, q: 0.5, g: 0.04});
    loopRnd(
      st,
      t => l.e.gain.setTargetAtTime(R(0.015, 0.07), t, R(0.8, 1.6)),
      () => R(1.5, 3)
    );
    bed(out, {f: 400, g: 0.03});
    loopRnd(
      st,
      t => {
        const f = R(2600, 4200),
          n = 2 + Math.floor(R(0, 5));
        for (let i = 0; i < n; i++) {
          const k = t + i * R(0.08, 0.16);
          tone(out, k, {f: f * R(0.9, 1.15), f2: f * R(1.05, 1.35), g: 0.03, dur: R(0.05, 0.12), a: 0.006});
        }
      },
      () => R(0.8, 3.2)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.4)
          for (let i = 0; i < R(8, 14); i++) burst(out, t + i * 0.055, {f: 1300, q: 4, dur: 0.02, g: 0.12 * (1 - i / 16)});
      },
      () => R(10, 22)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.35) {
          tone(out, t, {f: N(76), g: 0.05, dur: 0.25, a: 0.02});
          tone(out, t + 0.32, {f: N(72), g: 0.05, dur: 0.35, a: 0.02});
        }
      },
      () => R(12, 25)
    );
  },
  palude(out, st) {
    bed(out, {f: 300, g: 0.08});
    bed(out, {type: 'bandpass', f: 5200, q: 6, g: 0.012});
    loopRnd(
      st,
      t => SY.rane(out, t),
      () => R(0.6, 2.2)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.5) burst(out, t, {f: R(400, 800), q: 3, dur: 0.15, g: 0.08});
      },
      () => R(2, 5)
    );
  },
  mare(out, st) {
    const w = bed(out, {f: 600, q: 0.5, g: 0.05}),
      h = bed(out, {type: 'highpass', f: 2500, g: 0.01});
    loopRnd(
      st,
      t => {
        const d = R(5, 8);
        w.e.gain.setTargetAtTime(0.32, t, d * 0.25);
        w.e.gain.setTargetAtTime(0.06, t + d * 0.45, d * 0.25);
        w.fl.frequency.setTargetAtTime(1400, t, d * 0.2);
        w.fl.frequency.setTargetAtTime(500, t + d * 0.45, d * 0.3);
        h.e.gain.setTargetAtTime(0.09, t + d * 0.3, 0.4);
        h.e.gain.setTargetAtTime(0.01, t + d * 0.5, 1.2);
      },
      () => R(5, 8)
    );
  },
  grotta(out, st) {
    [55, 55 * 1.012].forEach(f => {
      const o = AC.createOscillator(),
        l = flt('lowpass', 160, 1),
        e = gn(0.05);
      o.frequency.value = f;
      chain(o, l, e, out);
      o.start();
      st.n.push(o);
    });
    bed(out, {f: 120, g: 0.08});
    rndFile(out, st, ['goccia-1', 'goccia-2', 'goccia-3'], () => R(0.7, 3.2), {g0: 0.25, g1: 0.8, r0: 0.8, r1: 1.25});
    rndFile(out, st, ['grotta-1', 'grotta-2', 'grotta-3'], () => R(14, 32), {g0: 0.35, g1: 0.7});
  },
  lava(out, st) {
    bed(out, {f: 150, g: 0.24});
    bed(out, {type: 'bandpass', f: 700, q: 0.7, g: 0.03});
    rndFile(out, st, ['lava-1', 'lava-2'], () => R(2, 5), {g0: 0.5, g1: 0.9});
    loopRnd(
      st,
      t => tone(out, t, {f: R(70, 110), f2: R(40, 60), g: 0.18, dur: 0.25, a: 0.01}),
      () => R(0.8, 2.5)
    );
  },
  mistero(out, st) {
    [
      [38, 0],
      [45, 4],
      [50, -5],
      [57, 6]
    ].forEach(([n, d], i) => {
      const o = AC.createOscillator(),
        l = flt('lowpass', 500, 1),
        e = gn(i < 2 ? 0.07 : 0.035);
      o.type = i % 2 ? 'triangle' : 'sawtooth';
      o.frequency.value = N(n);
      o.detune.value = d;
      chain(o, l, e, out);
      o.start();
      const lf = AC.createOscillator(),
        lg = gn(240);
      lf.frequency.value = 0.05 + i * 0.02;
      lf.connect(lg);
      lg.connect(l.frequency);
      lf.start();
      st.n.push(o, lf);
    });
    loopRnd(
      st,
      t => bell(out, t, N([62, 65, 69, 72, 74, 77][Math.floor(R(0, 6))]), 0.05, 3.5),
      () => R(3, 7)
    );
  },
  scontro(out, st) {
    const o = AC.createOscillator(),
      l = flt('lowpass', 260, 1),
      e = gn(0.08);
    o.type = 'sawtooth';
    o.frequency.value = N(26);
    chain(o, l, e, out);
    o.start();
    st.n.push(o);
    const P = [1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0],
      beat = 60 / 104 / 2;
    let i = 0;
    loopRnd(
      st,
      t => {
        const k = P[i % 16];
        if (k) drum(out, t, i % 8 === 0 ? 0.55 : 0.38, i % 8 === 0 ? 95 : 130);
        if (i % 4 === 2) burst(out, t, {f: 3200, q: 0.8, dur: 0.06, g: 0.07});
        if (i % 32 === 28) burst(out, t, {f: R(2500, 4000), q: 8, dur: 0.9, g: 0.1});
        i++;
      },
      () => beat
    );
  },
  taverna(out, st) {
    bed(out, {f: 380, g: 0.07});
    loopRnd(
      st,
      t => burst(out, t, {f: R(1500, 4500), q: 1.4, dur: R(0.003, 0.015), g: R(0.03, 0.14)}),
      () => R(0.08, 0.4)
    );
    const S = [50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69];
    let p = 5;
    loopRnd(
      st,
      t => {
        p = Math.max(0, Math.min(S.length - 1, p + Math.floor(R(-2, 3))));
        pluck(out, t, N(S[p]), 0.12);
        if (Math.random() < 0.3) pluck(out, t, N(S[p] - 12), 0.08);
      },
      () => R(0.28, 0.62)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.6) FX.pagare(out, t);
      },
      () => R(5, 12)
    );
  },
  mercato(out, st) {
    const m = bed(out, {type: 'bandpass', f: 520, q: 0.8, g: 0.06});
    loopRnd(
      st,
      t => m.e.gain.setTargetAtTime(R(0.03, 0.09), t, 0.5),
      () => R(0.6, 1.4)
    );
    rndFile(out, st, ['voce-1', 'voce-2', 'voce-3', 'voce-4'], () => R(1, 3.5), {g0: 0.12, g1: 0.35, r0: 0.82, r1: 1.18});
    loopRnd(
      st,
      t => SY.monete(out, t),
      () => R(5, 11)
    );
    loopRnd(
      st,
      t => {
        if (Math.random() < 0.3) bell(out, t, N(67), 0.04, 2.5);
      },
      () => R(15, 30)
    );
  }
};
// ogni sottofondo al suo volume, perché sovrapponendoli non si debba toccare la manopola
const LEVEL = {
  taverna: 2.6,
  pioggia: 0.6,
  vento: 1.7,
  fuocovero: 0.5,
  ruscello: 1.6,
  lago: 3.6,
  foresta: 4,
  palude: 4,
  mare: 1.5,
  grotta: 0.85,
  lava: 1,
  mistero: 1,
  scontro: 0.85,
  tempesta: 0.48,
  mercato: 3.6
};
const RUN = {};
// mix: {id: volume da 0 a 1}; quello che non c'è più sfuma, quello nuovo entra piano
export function setMix(m) {
  m = m || {};
  if (!AC && !Object.keys(m).length) return;
  if (!ac()) return;
  Object.keys(RUN).forEach(id => {
    if (!(+m[id] > 0)) stopLoop(id);
  });
  Object.keys(m).forEach(id => {
    const v = +m[id] || 0;
    if (v <= 0) return;
    const r = RUN[id];
    if (r) {
      r.g.gain.cancelScheduledValues(AC.currentTime);
      r.g.gain.setTargetAtTime(v * r.lv, AC.currentTime, 0.25);
      return;
    }
    startLoop(id, v);
  });
}
function startLoop(id, v) {
  const e = BY[id];
  if (!e) return;
  const lv = LEVEL[e.sy] || 1,
    g = gn(0),
    t = AC.currentTime;
  g.connect(LB);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v * lv, t + 2.2);
  const st = {k: id, g, lv, iv: [], n: [], off: false};
  RUN[id] = st;
  const orig = AC.createBufferSource.bind(AC);
  AC.createBufferSource = () => {
    const s = orig();
    st.n.push(s);
    return s;
  };
  try {
    if (e.sy && ATM[e.sy]) ATM[e.sy](g, st);
    else if (files(e).length) loopFile(g, st, files(e)[0], 1);
  } catch (x) {
  } finally {
    AC.createBufferSource = orig;
  }
}
function stopLoop(id) {
  const c = RUN[id];
  if (!c) return;
  delete RUN[id];
  c.off = true;
  c.iv.forEach(clearInterval);
  const t = AC.currentTime;
  c.g.gain.cancelScheduledValues(t);
  c.g.gain.setValueAtTime(c.g.gain.value, t);
  c.g.gain.linearRampToValueAtTime(0, t + 2);
  setTimeout(() => {
    c.n.forEach(x => {
      try {
        x.stop();
      } catch (e) {}
    });
    try {
      c.g.disconnect();
    } catch (e) {}
  }, 2500);
}

/* ---------------------------------------------------------------- le ripetizioni a caso */
// un effetto che torna ogni tanto (un lupo lontano, un corvo, le gocce): {id:{v,d,a,b}} con a e b in secondi
const RND = {};
export function setRnd(r) {
  r = r || {};
  Object.keys(RND).forEach(id => {
    if (!r[id]) {
      clearTimeout(RND[id].t);
      delete RND[id];
    }
  });
  Object.keys(r).forEach(id => {
    const o = r[id];
    if (RND[id]) {
      RND[id].o = o;
      return;
    }
    const x = {o};
    RND[id] = x;
    const next = f => {
      x.t = setTimeout(
        () => {
          if (!RND[id]) return;
          play(id, x.o);
          next();
        },
        (f ? R(1, 4) : R(x.o.a || 8, x.o.b || 30)) * 1000
      );
    };
    next(1);
  });
}
export const repeating = () => Object.keys(RND);
