// i dadi che rotolano, sullo schermo del tavolo (schermo.js) e sulla scheda di chi tira (dadipg.js). Il risultato è già deciso: qui si vede soltanto.
// Il lancio è una piccola simulazione vera (gravità, urti, attrito, dadi che si toccano) calcolata tutta prima di mostrarla:
// quando si sa su quale faccia il dado si ferma, i numeri si dispongono sulle facce in modo che in alto ci sia quello uscito.
// Ogni personaggio ha i suoi dadi: acciaio, smalto, legno, vetro. Niente librerie: WebGL e basta. Se manca, chi chiama riceve null.
const TAU = Math.PI * 2,
  {abs, min, max, sqrt, sin, cos, random, floor} = Math;
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  len = a => sqrt(dot(a, a)),
  nor = a => mul(a, 1 / (len(a) || 1));
const R = (a, b) => a + random() * (b - a),
  clamp = (x, a, b) => max(a, min(b, x)),
  ease = x => 1 - (1 - x) ** 3,
  smooth = x => x * x * (3 - 2 * x);
// quaternioni [x,y,z,w]
const qmul = (a, b) => [
  a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
  a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
  a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
];
const qnor = q => {
    const l = 1 / Math.hypot(...q);
    return q.map(x => x * l);
  },
  qax = (a, t) => {
    const s = sin(t / 2);
    return [a[0] * s, a[1] * s, a[2] * s, cos(t / 2)];
  };
const qrot = (q, v) => {
  const u = [q[0], q[1], q[2]],
    t = mul(cross(u, v), 2);
  return add(add(v, t, q[3]), cross(u, t));
};
const qto = (a, b) => {
  const d = dot(a, b);
  if (d < -0.9999) return qax(nor(cross(a, abs(a[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])), Math.PI);
  return qnor([...cross(a, b), 1 + d]);
};
const slerp = (a, b, t) => {
  let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  if (d < 0) {
    b = b.map(x => -x);
    d = -d;
  }
  if (d > 0.9995) return qnor(a.map((x, i) => x + (b[i] - x) * t));
  const o = Math.acos(d),
    s = sin(o),
    p = sin((1 - t) * o) / s,
    r = sin(t * o) / s;
  return a.map((x, i) => x * p + b[i] * r);
};

/* ---------------------------------------------------------------- le forme */
const PHI = (1 + sqrt(5)) / 2,
  ring = () => {
    const h = 1.06,
      a = (h * (1 - cos(Math.PI / 5))) / (1 + cos(Math.PI / 5)),
      o = [
        [0, 0, h],
        [0, 0, -h]
      ];
    for (let i = 0; i < 10; i++) o.push([cos((i * Math.PI) / 5), sin((i * Math.PI) / 5), i % 2 ? a : -a]);
    return o;
  };
const cyc = v => [v, [v[1], v[2], v[0]], [v[2], v[0], v[1]]],
  pm = (...s) =>
    s.reduce(
      (l, x) =>
        l.flatMap(v => [
          [...v, x],
          [...v, -x]
        ]),
      [[]]
    );
const SOLID = {
  4: {
    v: [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1]
    ],
    r: 1.08,
    b: 0.075,
    d: 0.5
  },
  6: {v: pm(1, 1, 1), r: 1.02, b: 0.1, d: 1.02},
  8: {
    v: [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1]
    ],
    r: 1.02,
    b: 0.065,
    d: 0.98
  },
  10: {v: ring(), r: 1, b: 0.055, d: 0.86},
  12: {v: pm(1, 1, 1).concat(...pm(1 / PHI, PHI).map(p => cyc([0, p[0], p[1]]))), r: 1, b: 0.05, d: 0.98},
  20: {v: [].concat(...pm(1, PHI).map(p => cyc([0, p[0], p[1]]))), r: 1.06, b: 0.045, d: 1.02}
};
const SH = {};
function shape(s) {
  if (SH[s]) return SH[s];
  const S = SOLID[s],
    k0 = S.r / max(...S.v.map(len)),
    V = S.v.map(p => mul(p, k0)),
    n = V.length,
    F = [];
  // le facce: ogni piano che ha tutti gli altri vertici dalla stessa parte
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      for (let k = j + 1; k < n; k++) {
        let N = cross(add(V[j], V[i], -1), add(V[k], V[i], -1));
        if (len(N) < 1e-6) continue;
        N = nor(N);
        let d = dot(N, V[i]);
        if (d < 0) {
          N = mul(N, -1);
          d = -d;
        }
        if (F.some(f => dot(f.n, N) > 0.9999) || V.some(p => dot(p, N) > d + 1e-4)) continue;
        const ix = V.map((p, q) => q).filter(q => abs(dot(V[q], N) - d) < 1e-4);
        let c = [0, 0, 0];
        ix.forEach(q => {
          c = add(c, V[q], 1 / ix.length);
        });
        const u = nor(add(V[ix[0]], c, -1)),
          w = cross(N, u);
        ix.sort(
          (a, b) =>
            Math.atan2(dot(add(V[a], c, -1), w), dot(add(V[a], c, -1), u)) - Math.atan2(dot(add(V[b], c, -1), w), dot(add(V[b], c, -1), u))
        );
        F.push({n: N, d, ix, c});
      }
  // gli spigoli smussati: ogni faccia si ritira un poco, e una striscia curva unisce le facce vicine
  F.forEach(f => {
    const m = f.ix.length;
    f.q = f.ix.map((a, i) => {
      const p = V[a],
        e = nor(add(V[f.ix[(i + 1) % m]], p, -1)),
        g = nor(add(V[f.ix[(i + m - 1) % m]], p, -1));
      return add(p, add(e, g), S.b / len(cross(e, g)));
    });
    f.ri = min(
      ...f.ix.map((a, i) => {
        const p = V[a],
          e = nor(add(V[f.ix[(i + 1) % m]], p, -1)),
          w = add(f.c, p, -1);
        return len(add(w, e, -dot(w, e)));
      })
    );
  });
  const out = [],
    T = (a, na, b, nb, c, nc) => {
      const g = cross(add(b, a, -1), add(c, a, -1));
      if (dot(g, add(add(na, nb), nc)) < 0) [b, nb, c, nc] = [c, nc, b, nb];
      out.push(...a, ...na, ...b, ...nb, ...c, ...nc);
    };
  F.forEach(f => {
    for (let i = 0; i < f.q.length; i++) T(f.c, f.n, f.q[i], f.n, f.q[(i + 1) % f.q.length], f.n);
  });
  for (let a = 0; a < F.length; a++)
    for (let b = a + 1; b < F.length; b++) {
      const sh = F[a].ix.filter(x => F[b].ix.includes(x));
      if (sh.length !== 2) continue;
      const [p, q] = sh,
        A = F[a],
        B = F[b],
        g = (f, x) => f.q[f.ix.indexOf(x)];
      T(g(A, p), A.n, g(A, q), A.n, g(B, q), B.n);
      T(g(A, p), A.n, g(B, q), B.n, g(B, p), B.n);
    }
  V.forEach((p, v) => {
    const L = F.filter(f => f.ix.includes(v)),
      z = nor(p),
      u = nor(cross(z, abs(z[0]) < 0.9 ? [1, 0, 0] : [0, 1, 0])),
      w = cross(z, u),
      q = L.map(f => ({p: f.q[f.ix.indexOf(v)], n: f.n})).sort(
        (a, b) => Math.atan2(dot(a.p, w), dot(a.p, u)) - Math.atan2(dot(b.p, w), dot(b.p, u))
      );
    let c = [0, 0, 0],
      m = [0, 0, 0];
    q.forEach(x => {
      c = add(c, x.p, 1 / q.length);
      m = add(m, x.n);
    });
    m = nor(m);
    q.forEach((x, i) => {
      const y = q[(i + 1) % q.length];
      T(c, m, x.p, x.n, y.p, y.n);
    });
  });
  // quanto si accorcia la normale a metà spigolo: serve a riconoscere gli spigoli nello shader
  let ek = 1;
  F.forEach(f =>
    F.forEach(g => {
      if (f !== g && f.ix.filter(x => g.ix.includes(x)).length === 2) ek = min(ek, len(mul(add(f.n, g.n), 0.5)));
    })
  );
  const pts = [];
  F.forEach(f => f.q.forEach(p => pts.push(...p)));
  // numeri: le facce opposte fanno sempre N+1, sparsi come su un dado vero
  const num = Array(F.length).fill(0),
    anti = F.map(f => F.findIndex(g => dot(f.n, g.n) < -0.999));
  if (s !== 4) {
    let k = 1,
      ord = F.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % F.length) - ((b * 7 + 3) % F.length) || a - b);
    ord.forEach(i => {
      if (num[i]) return;
      const hi = k % 2;
      num[i] = hi ? s + 1 - k : k;
      num[anti[i]] = hi ? k : s + 1 - k;
      k++;
    });
  }
  return (SH[s] = {
    s,
    V,
    F,
    mesh: new Float32Array(out),
    pts: new Float32Array(pts),
    rad: max(...F.flatMap(f => f.q).map(len)),
    num,
    anti,
    ek: 1 / max(0.03, 1 - ek),
    d: S.d,
    hin: F[0].d
  });
}

/* ---------------------------------------------------------------- il lancio */
const G = 96,
  DT = 1 / 240,
  SUB = 4; // fotogrammi a 60 al secondo
const rmat = q => {
  const [x, y, z, w] = q;
  return [
    1 - 2 * (y * y + z * z),
    2 * (x * y - z * w),
    2 * (x * z + y * w),
    2 * (x * y + z * w),
    1 - 2 * (x * x + z * z),
    2 * (y * z - x * w),
    2 * (x * z - y * w),
    2 * (y * z + x * w),
    1 - 2 * (x * x + y * y)
  ];
};
function sim(B, box) {
  const hits = [],
    maxS = 3.1 / DT;
  let live = 0;
  B.forEach(b => {
    if (b.fix) return;
    live++;
    b.fr = [];
    b.still = 0;
    b.rest = false;
    b.in = [false, false];
  });
  for (let st = 0; st < maxS && live; st++) {
    for (const b of B) {
      if (b.rest) {
        continue;
      }
      const S = b.sh,
        s = b.s,
        I = 0.42 * (S.rad * s) ** 2;
      b.v[2] -= G * DT;
      let pen = 0,
        down = 0;
      if (b.x[2] < S.rad * s + 0.02) {
        const M = rmat(b.q),
          P = S.pts,
          C = [];
        for (let i = 0; i < P.length; i += 3) {
          const z = (M[6] * P[i] + M[7] * P[i + 1] + M[8] * P[i + 2]) * s;
          if (b.x[2] + z < 0.006) {
            C.push([(M[0] * P[i] + M[1] * P[i + 1] + M[2] * P[i + 2]) * s, (M[3] * P[i] + M[4] * P[i + 1] + M[5] * P[i + 2]) * s, z, 0, 0]);
            pen = min(pen, b.x[2] + z);
          }
        }
        down = C.length;
        const v = b.v,
          w = b.w;
        for (const c of C) {
          const vn = v[2] + w[0] * c[1] - w[1] * c[0];
          c[3] = vn < -1.6 ? -vn * b.e : 0;
        }
        for (let it = 0; it < 4; it++)
          for (const c of C) {
            const [x, y, z] = c,
              vn = v[2] + w[0] * y - w[1] * x,
              kn = 1 + (x * x + y * y) / I;
            let j = (c[3] - vn) / kn;
            const o = c[4];
            c[4] = max(0, o + j);
            j = c[4] - o;
            if (j) {
              v[2] += j;
              w[0] += (j * y) / I;
              w[1] -= (j * x) / I;
              if (j > 1.4 && !it) hits.push([st, j, b.i]);
            }
            const tx = v[0] + w[1] * z - w[2] * y,
              ty = v[1] + w[2] * x - w[0] * z,
              tl = sqrt(tx * tx + ty * ty);
            if (tl > 1e-4) {
              const jt = min(tl / (1 + (z * z + x * x + y * y) / I), 0.34 * c[4]),
                fx = (-tx / tl) * jt,
                fy = (-ty / tl) * jt;
              v[0] += fx;
              v[1] += fy;
              w[0] -= (z * fy) / I;
              w[1] += (z * fx) / I;
              w[2] += (x * fy - y * fx) / I;
            }
          }
        if (pen < 0) b.x[2] -= pen * 0.35;
        const k = 1 - (down > 2 ? 9 : S.s > 8 ? 4.6 : 2.2) * DT;
        w[0] *= k;
        w[1] *= k;
        w[2] *= 1 - 4.5 * DT;
        const l = 1 - (S.s > 8 ? 1.9 : 1) * DT;
        v[0] *= l;
        v[1] *= l;
      }
      // i bordi: si entra da fuori, poi non si esce più
      const r = S.rad * s * 0.9;
      for (let a = 0; a < 2; a++) {
        const lo = box[a][0] + r,
          hi = box[a][1] - r;
        if (!b.in[a]) {
          if (b.x[a] >= lo && b.x[a] <= hi) b.in[a] = true;
          continue;
        }
        if (b.x[a] < lo || b.x[a] > hi) {
          if (b.x[a] > hi ? b.v[a] > 0 : b.v[a] < 0) {
            if (abs(b.v[a]) > 3) hits.push([st, abs(b.v[a]) * 0.35, b.i]);
            b.v[a] *= -0.5;
            b.w[1 - a] *= 0.7;
          }
          b.x[a] = clamp(b.x[a], lo, hi);
        }
      }
      for (let a = 0; a < 3; a++) b.x[a] += b.v[a] * DT;
      const w = b.w,
        dq = qmul([(w[0] * DT) / 2, (w[1] * DT) / 2, (w[2] * DT) / 2, 0], b.q);
      b.q = qnor([b.q[0] + dq[0], b.q[1] + dq[1], b.q[2] + dq[2], b.q[3] + dq[3]]);
      // fermo in piano: finito. Fermo in bilico su uno spigolo: una spintina, come fa un tavolo vero
      if (b.x[2] < S.hin * s + 0.12 && dot(b.v, b.v) < 0.12 && dot(w, w) < 0.2) {
        if (++b.still > 10) {
          if (top(b).off < 0.01) {
            b.rest = true;
            live--;
          } else {
            b.still = 0;
            b.w = add(w, [R(-1, 1), R(-1, 1), 0], 2.4);
          }
        }
      } else b.still = 0;
    }
    // i dadi che si toccano, come sfere un poco più piccole
    for (let i = 0; i < B.length; i++)
      for (let j = i + 1; j < B.length; j++) {
        const a = B[i],
          b = B[j];
        if (a.rest && b.rest) continue;
        const d = add(b.x, a.x, -1),
          l = len(d),
          m = (a.sh.rad * a.s + b.sh.rad * b.s) * 0.93;
        if (l >= m || l < 1e-4) continue;
        const n = mul(d, 1 / l),
          rv = dot(add(b.v, a.v, -1), n),
          fa = a.fix ? 0 : 1,
          fb = b.fix ? 0 : 1,
          tt = fa + fb || 1;
        if (!a.fix) a.x = add(a.x, n, (-(m - l) * 0.5 * fa) / tt);
        if (!b.fix) b.x = add(b.x, n, ((m - l) * 0.5 * fb) / tt);
        if (rv < 0) {
          const J = (-1.4 * rv) / tt;
          if (!a.fix) {
            a.v = add(a.v, n, -J);
            if (a.rest && J > 0.5) {
              a.rest = false;
              a.still = 0;
              live++;
            }
          }
          if (!b.fix) {
            b.v = add(b.v, n, J);
            if (b.rest && J > 0.5) {
              b.rest = false;
              b.still = 0;
              live++;
            }
          }
          if (J > 1.5) hits.push([st, J, a.i]);
        }
      }
    if (st % SUB === 0)
      B.forEach(b => {
        if (!b.fix) b.fr.push([...b.x, ...b.q]);
      });
  }
  return {live, hits};
}
// la faccia in alto (o, nel d4, quella in basso) e di quanto manca perché sia in piano
function top(b) {
  const F = b.sh.F;
  let f = 0,
    best = -9;
  const s4 = b.sh.s === 4 ? -1 : 1;
  F.forEach((x, i) => {
    const z = qrot(b.q, x.n)[2] * s4;
    if (z > best) {
      best = z;
      f = i;
    }
  });
  return {f, off: 1 - best, dq: qto(qrot(b.q, F[f].n), [0, 0, s4])};
}

/* ---------------------------------------------------------------- WebGL */
const NOISE = `float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n3(p);p=p*2.03+1.7;a*=.5;}return s;}`;
const LIGHT = `uniform vec3 uEye;uniform float uFade,uDim,uDark;const vec3 L=vec3(-.41,.5,.763);const vec3 L2=vec3(.74,-.45,.5);
vec3 env(vec3 d){float u=d.z*.5+.5;vec3 c=mix(vec3(.035,.03,.04),vec3(.30,.27,.25),smoothstep(.25,1.,u));float k=max(dot(d,L),0.);c+=vec3(1.,.87,.68)*(smoothstep(.90,.975,k)*2.4+pow(k,7.)*.55);float r=max(dot(d,L2),0.);c+=vec3(.45,.62,1.)*(smoothstep(.88,.97,r)*.8+pow(r,5.)*.12);return c;}
vec3 shade(vec3 base,float metal,float gloss,vec3 N,vec3 W,vec3 em){vec3 V=normalize(uEye-W),Rf=reflect(-V,N);float nv=max(dot(N,V),0.),ao=mix(.4,1.,smoothstep(-.2,1.5,W.z+N.z*.7));
vec3 d=vec3(1.,.9,.74)*max(dot(N,L),0.)*1.55+vec3(.42,.55,.85)*max(dot(N,L2),0.)*.3+mix(vec3(.16,.13,.12),vec3(.42,.42,.46),N.z*.5+.5);
float F=mix(.045,.75,metal)+(1.-metal)*.9*pow(1.-nv,5.);vec3 c=base*(1.-metal*.8)*d*ao+env(Rf)*mix(vec3(1.),base*1.5,metal)*F*gloss*ao+em;
float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g)*.55,uDim*.8);c=mix(c,vec3(g*.55,g*.3,g*.28),uDark*.8);
c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);return pow(c,vec3(.4545));}`;
const VS = `attribute vec3 aP,aN;uniform mat4 uVP;uniform vec4 uQ;uniform vec4 uX;varying vec3 vW,vN,vP;vec3 rot(vec3 v){vec3 t=2.*cross(uQ.xyz,v);return v+uQ.w*t+cross(uQ.xyz,t);}
void main(){vP=aP;vN=rot(aN);vW=uX.xyz+uX.w*rot(aP);gl_Position=uVP*vec4(vW,1.);}`;
const FSB = `precision highp float;varying vec3 vW,vN,vP;uniform vec3 uA,uB,uC;uniform float uKind,uEk;${NOISE}${LIGHT}
void main(){vec3 N=normalize(vN),p=vP;float e=clamp((1.-length(vN))*uEk,0.,1.),metal=0.,gloss=1.;vec3 base=uA,em=vec3(0.);
if(uKind<.5){float s=n3(vec3(p.x*4.+p.y,p.y*34.,p.z*34.)),g=fbm(p*2.7);base=mix(uA,uB,s*.55+.2)*mix(.5,1.08,smoothstep(.28,.62,g));base=mix(base,uC,smoothstep(.2,.9,e));metal=mix(.72,.95,e);gloss=mix(.75,1.15,g);N=normalize(N+(s-.5)*.09*vec3(1,1,0));}
else if(uKind<1.5){float t=fbm(p*1.7+fbm(p*1.3)*1.6),v=(1.-smoothstep(0.,.013,abs(fbm(p*1.9+5.)-.47)))*.6,k=smoothstep(.88,.95,n3(p*31.))*.55;base=mix(uA,uB,smoothstep(.32,.72,t));float m=max(max(v,k),smoothstep(.12,.5,e));base=mix(base,uC,m);metal=m*.9;gloss=1.25;}
else if(uKind<2.5){vec2 q=p.xy*vec2(1.,1.3)+vec2(.55,.2)+.22*vec2(n3(p*1.4),n3(p*1.4+9.));float g=fract(length(q)*6.2+fbm(p*vec3(1.6,1.6,4.))*.55),rg=smoothstep(0.,.5,g)*smoothstep(1.,.72,g),f=n3(p*vec3(46.,46.,5.));base=mix(uA,uB,rg*.8+f*.2)*mix(.82,1.08,f);base=mix(base,uC,smoothstep(.15,.95,e)*.55);gloss=.62;}
else if(uKind<3.5){vec3 V=normalize(uEye-vW);float nv=max(dot(N,V),0.),c=fbm(p*2.3+fbm(p*1.6)*1.8);vec3 r=refract(-V,N,.68);base=mix(uA,uB,smoothstep(.35,.7,c))*.55;em=env(r)*uB*.5*(1.-nv*.35)+uB*pow(1.-nv,2.2)*.55+uC*smoothstep(.86,.94,n3(p*21.))*.7*nv+uC*smoothstep(.5,.75,c)*.10;em+=uC*smoothstep(.2,.9,e)*.22;gloss=1.5;}
else{float t=fbm(p*1.9+fbm(p*1.5)*1.5);base=mix(uA,uB,smoothstep(.35,.68,t));base=mix(base,uC,smoothstep(.2,.9,e)*.4);gloss=1.2;}
vec3 c=shade(base,metal,gloss,N,vW,em);gl_FragColor=vec4(c,1.)*uFade;}`;
// i numeri: incisi, con la luce che gira nel solco
const VSD = `attribute vec3 aP,aN,aT;attribute vec2 aU;attribute float aG;uniform mat4 uVP;uniform vec4 uQ;uniform vec4 uX;varying vec3 vW,vN,vT;varying vec2 vU;varying float vG;vec3 rot(vec3 v){vec3 t=2.*cross(uQ.xyz,v);return v+uQ.w*t+cross(uQ.xyz,t);}
void main(){vN=rot(aN);vT=rot(aT);vU=aU;vG=aG;vW=uX.xyz+uX.w*rot(aP);gl_Position=uVP*vec4(vW,1.);}`;
const FSD = `precision highp float;varying vec3 vW,vN,vT;varying vec2 vU;varying float vG;uniform sampler2D uT;uniform vec3 uD;uniform float uGlow,uDm;${LIGHT}
void main(){vec4 t=texture2D(uT,vU);float o=1./256.;float gx=texture2D(uT,vU+vec2(o*2.,0.)).g-texture2D(uT,vU-vec2(o*2.,0.)).g,gy=texture2D(uT,vU+vec2(0.,o*4.)).g-texture2D(uT,vU-vec2(0.,o*4.)).g;
vec3 N=normalize(vN),T=normalize(vT),B=cross(N,T);vec3 M=normalize(N+(T*gx-B*gy)*1.1);float a=t.r;vec3 em=uD*(uGlow*vG*1.5);vec3 c=shade(uD,uDm,1.,M,vW,em);
float rim=clamp(t.g*2.2-t.r,0.,1.)*.62;gl_FragColor=vec4(c*a,min(1.,a+rim*(1.-a)))*uFade;if(gl_FragColor.a<.004)discard;}`;
const VSS = `attribute vec3 aP;uniform mat4 uVP;uniform vec4 uQ;uniform vec4 uX;uniform vec3 uL;vec3 rot(vec3 v){vec3 t=2.*cross(uQ.xyz,v);return v+uQ.w*t+cross(uQ.xyz,t);}
void main(){vec3 w=uX.xyz+uX.w*rot(aP);w.xy-=uL.xy/uL.z*w.z;gl_Position=uVP*vec4(w.xy,0.,1.);}`;
const FSS = `precision mediump float;uniform float uFade;void main(){gl_FragColor=vec4(0.,0.,0.,uFade);}`;

// i dadi di ciascuno: 0 acciaio, 1 smalto, 2 legno, 3 vetro, 4 resina. A e B il corpo, C gli spigoli o le vene, D i numeri
const hex = h => [1, 3, 5].map(i => (parseInt(String(h).slice(i, i + 2), 16) / 255) ** 2.2);
const STY = {
  nerian: {k: 0, A: '#2b3239', B: '#6d7882', C: '#cfd8df', D: '#ff6a45', m: 0},
  johan: {k: 1, A: '#0d1c3d', B: '#22488c', C: '#f0c66a', D: '#ffe3a0', m: 0.7},
  shamat: {k: 2, A: '#3d1d0c', B: '#8f5423', C: '#d79a50', D: '#ffe3ab', m: 0},
  coco: {k: 3, A: '#0c1d3c', B: '#2fa893', C: '#c9fff2', D: '#f2fffb', m: 0}
};
const styOf = (id, ac) => STY[id] || {k: 4, A: '#1c1a20', B: ac || '#8a6a3a', C: '#f0e2c0', D: '#fff4da', m: 0};

let perche = '';
let gl = null,
  cv = null,
  P = {},
  ATL = null,
  VB = {},
  opt = {},
  GR = [],
  raf = 0,
  lost = false,
  PR = 1.5,
  slow = 0,
  fast = 0,
  prevT = 0,
  W = 0,
  H = 0,
  CAM = null,
  off = false;
function prog(v, f) {
  const mk = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o));
      return o;
    },
    p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, v));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, f));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const o = {p, a: {}, u: {}};
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); i--;) {
    const n = gl.getActiveAttrib(p, i).name;
    o.a[n] = gl.getAttribLocation(p, n);
  }
  for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) {
    const n = gl.getActiveUniform(p, i).name;
    o.u[n] = gl.getUniformLocation(p, n);
  }
  return o;
}
// i numeri da 1 a 20 in una tavola: nel rosso il disegno netto, nel verde lo stesso sfumato (il solco)
function atlas() {
  const C = 128,
    w = C * 8,
    h = C * 4,
    mk = bl => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const x = c.getContext('2d', {willReadFrequently: true});
      x.fillStyle = '#000';
      x.fillRect(0, 0, w, h);
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillStyle = '#fff';
      if (bl) {
        x.shadowColor = '#fff';
        x.shadowBlur = 9;
        x.shadowOffsetX = w * 2;
      }
      for (let n = 1; n <= 20; n++) {
        const X = (n % 8) * C + C / 2,
          Y = floor(n / 8) * C + C / 2,
          two = n > 9;
        x.save();
        x.translate(X - (bl ? w * 2 : 0), Y);
        x.scale(two ? 0.8 : 1, 1);
        x.font = '700 ' + (two ? 86 : 98) + 'px "Alegreya SC",Georgia,serif';
        x.fillText(String(n), 0, two ? 3 : 4);
        if (n === 6 || n === 9) {
          x.fillRect(-20, 42, 40, 6);
        }
        x.restore();
      }
      return x.getImageData(0, 0, w, h);
    };
  const a = mk(0),
    b = mk(1);
  for (let i = 0; i < a.data.length; i += 4) {
    a.data[i + 1] = b.data[i];
    a.data[i + 2] = 0;
  }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, a);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
  return t;
}
function setup() {
  P = {b: prog(VS, FSB), d: prog(VSD, FSD), s: prog(VSS, FSS)};
  ATL = atlas();
  VB = {};
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.CULL_FACE);
}
// da chiamare una volta, con calma (compila gli shader): poi il primo lancio parte subito
export function init(o) {
  opt = o || {};
  if (gl) {
    off = false;
    slow = fast = 0;
    return true;
  }
  if (off) return false;
  if (!opt.forza && matchMedia('(prefers-reduced-motion:reduce)').matches) {
    perche = 'animazioni';
    return false;
  }
  try {
    cv = document.createElement('canvas');
    cv.id = 'dadi3d';
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = `position:fixed;inset:0;width:100vw;height:100vh;z-index:${opt.z || 21};pointer-events:none;display:none`;
    gl = cv.getContext('webgl', {alpha: true, antialias: true, premultipliedAlpha: true, failIfMajorPerformanceCaveat: !opt.anche});
    if (!gl) {
      off = true;
      perche = 'grafica';
      return false;
    }
    document.body.appendChild(cv);
    setup();
    cv.addEventListener('webglcontextlost', e => {
      e.preventDefault();
      lost = true;
      GR.forEach(g => g.done());
      GR = [];
      cv.style.display = 'none';
    });
    cv.addEventListener('webglcontextrestored', () => {
      try {
        setup();
        lost = false;
      } catch (x) {
        off = true;
      }
    });
    PR = min(opt.pr || 1.5, window.devicePixelRatio || 1);
    if (opt.vuota) cv.width = cv.height = 1;
    return true;
  } catch (e) {
    console.warn('dadi', e);
    gl = null;
    off = true;
    if (cv) cv.remove();
    return false;
  }
}
// perché non ci sono: «animazioni» ridotte sul dispositivo, «grafica» 3D mancante o troppo lenta
export const why = () => perche;
export const ready = () => !!gl && !lost && !off;
export const busy = () => GR.length;

/* la vista: quasi dall'alto, come chi sta seduto intorno al tavolo */
function cam(vh) {
  W = innerWidth;
  H = innerHeight;
  const f = 0.244,
    tl = 0.27,
    d = vh / 2 / Math.tan(f),
    eye = [0, -d * sin(tl), d * cos(tl)],
    z = nor(eye),
    x = [1, 0, 0],
    y = cross(z, x),
    k = 1 / Math.tan(f),
    as = W / H,
    n = 1,
    fr = d * 2.2;
  const vw = [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1],
    pr = [k / as, 0, 0, 0, 0, k, 0, 0, 0, 0, (fr + n) / (n - fr), -1, 0, 0, (2 * fr * n) / (n - fr), 0],
    m = [];
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      m[c * 4 + r] = pr[r] * vw[c * 4] + pr[4 + r] * vw[c * 4 + 1] + pr[8 + r] * vw[c * 4 + 2] + pr[12 + r] * vw[c * 4 + 3];
  const ray = (px, py) => nor(add(add(mul(x, (((px / W) * 2 - 1) * as) / k), mul(y, (1 - (py / H) * 2) / k)), z, -1));
  return {
    eye,
    x,
    y,
    z,
    k,
    m: new Float32Array(m),
    vh,
    ray,
    floor: (px, py) => {
      const r = ray(px, py),
        t = -eye[2] / r[2];
      return add(eye, r, t);
    }
  };
}
function size() {
  const w = Math.round(innerWidth * PR),
    h = Math.round(innerHeight * PR);
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
}

/* ---------------------------------------------------------------- un lancio */
export const parse = t =>
  String(t || '')
    .split(',')
    .map(x => {
      const m = x.match(/^(\d+):(\d+)([xk]*)$/);
      return m && SOLID[m[1]] && +m[2] >= 1 && +m[2] <= +m[1] ? {s: +m[1], v: +m[2], x: m[3].includes('x'), k: m[3].includes('k')} : null;
    })
    .filter(Boolean);
// o: {d:'20:15,20:7x', who, accent, from:{x,y} in punti dello schermo, zone:{x,y} dove farli fermare} → {land, hero(el,nat), kill()} o null
export function roll(o) {
  if (!ready()) return null;
  const L = parse(o.d);
  if (!L.length || L.length > 16) return null;
  const n = L.length,
    vh = ((n < 3 ? 10.8 : n < 6 ? 13 : n < 10 ? 16 : 19) * max(1, innerHeight / innerWidth)) / (opt.zoom || 1);
  if (!GR.length || !CAM) {
    CAM = cam(vh);
    CAM.w = innerWidth;
    CAM.h = innerHeight;
  }
  const C = CAM,
    fr = o.from || {x: W / 2, y: H},
    zn = o.zone || {x: W / 2, y: H * 0.46},
    ar = o.area || {l: 0, t: H * 0.17, r: W, b: H * 0.8},
    from = C.floor(clamp(fr.x, 40, W - 40), H + 20),
    aim = C.floor(clamp(zn.x, ar.l + 70, ar.r - 70), clamp(zn.y, ar.t + 60, ar.b - 60)),
    box = [
      [C.floor(ar.l, ar.b)[0], C.floor(ar.r, ar.b)[0]],
      [C.floor(0, ar.b)[1], C.floor(0, ar.t)[1]]
    ];
  // chi ritira riprende i suoi dadi: quelli di prima spariscono, tranne quello che il vantaggio fa restare dov'è
  const mine = GR.filter(g => g.who && g.who === o.who),
    res0 = mine.flatMap(g => g.dice).filter(d => !d.hero);
  mine.forEach(g => {
    if (!g.dice.some(d => d.hero)) g.end = min(g.end || 1e12, L.some(d => d.k) ? now() - 1e4 : now());
  });
  L.forEach(d => {
    if (!d.k) return;
    const i = res0.findIndex(x => x.sh.s === d.s && x.v === d.v);
    if (i >= 0) d.at = res0.splice(i, 1)[0].fr.slice(-1)[0];
  });
  const old = GR.filter(g => !mine.includes(g)).flatMap(g =>
    g.dice.map(d => ({
      sh: d.sh,
      s: d.s,
      x: d.fr[d.fr.length - 1].slice(0, 3),
      v: [0, 0, 0],
      w: [0, 0, 0],
      q: d.fr[d.fr.length - 1].slice(3),
      fix: true,
      rest: true
    }))
  );
  const keep = L.filter(d => d.k).length,
    sty = styOf(o.who, o.accent),
    T0 = performance.now();
  let best = null;
  for (let t = 0; t < 70 && (t < (opt.prove || 4) || performance.now() - T0 < (opt.ms || 45)); t++) {
    const dir = nor(add([aim[0] + R(-1.6, 1.6), aim[1] + R(-1, 1), 0], [from[0], from[1], 0], -1)),
      dist = len(add([aim[0], aim[1], 0], [from[0], from[1], 0], -1)),
      sp = dist * R(1.5, 3) + 3,
      sd = [-dir[1], dir[0], 0];
    let kp = 0;
    const B = L.map((d, i) => {
      const sh = shape(d.s),
        s = 1;
      if (d.k) {
        const X = d.at ? d.at.slice(0, 3) : [aim[0] - 1.7 * (keep > 1 ? kp + 1 : 1), aim[1], 0];
        kp++;
        const q0 = d.at ? d.at.slice(3) : qnor([R(-1, 1), R(-1, 1), R(-1, 1), R(-1, 1)]),
          b = {i, sh, s, x: X, v: [0, 0, 0], w: [0, 0, 0], q: q0, fix: true, rest: true, k: true};
        b.q = qmul(top(b).dq, q0);
        b.x[2] = sh.hin;
        return b;
      }
      const side = (i - (n - 1) / 2) * min(2.1, 7 / n) + R(-0.3, 0.3),
        p = add(add(from, sd, side), dir, -(i % 3) * 1.3 - R(0, 0.8));
      p[2] = R(2, 3.4);
      const v = add(mul(dir, sp * R(0.9, 1.1)), sd, R(-1.6, 1.6) - side * 0.25);
      v[2] = R(0, 5);
      const ax = cross([0, 0, 1], dir),
        w = add(mul(ax, sp * R(0.7, 1.25)), [R(-6, 6), R(-6, 6), R(-7, 7)]);
      return {i, sh, s, x: p, v, w, q: qnor([R(-1, 1), R(-1, 1), R(-1, 1), R(-1, 1)]), e: sty.k === 0 ? 0.3 : sty.k === 2 ? 0.36 : 0.42};
    });
    const mv = B.filter(b => !b.fix),
      r = sim(B.concat(old), box);
    // conta solo un lancio finito, con ogni dado in piano; tra quelli buoni, il più vicino al centro e col numero più dritto
    let sc = r.live > 0 ? 1e3 * r.live : 0;
    B.forEach(b => {
      const tp = (b.tp = top(b));
      if (tp.off > 0.012) sc += 600;
      const d4 = b.sh.s === 4;
      b.q1 = qmul(tp.dq, b.q);
      let ang = 9,
        u = 0;
      if (d4) ang = 0;
      else
        ups(b.sh, tp.f).forEach((v, k) => {
          const w = qrot(b.q1, v),
            a = abs(Math.atan2(w[0], w[1]));
          if (a < ang) {
            ang = a;
            u = k;
          }
        });
      b.up = u;
      const d = Math.hypot(b.x[0] - aim[0], b.x[1] - aim[1]);
      if (b.in && !(b.in[0] && b.in[1])) sc += 70;
      if (!L[b.i].at) sc += (L[b.i].x ? 0.4 : 1) * (ang * (n < 4 ? 5 : 2.5) + max(0, d - (n < 4 ? 1.6 : 3.4)) * 1.6);
    });
    const tm = max(0, ...mv.map(b => b.fr.length)) / 60;
    if (opt.stat)
      opt.stat({
        live: r.live,
        tm,
        off: B.map(b => +b.tp.off.toFixed(3)),
        d: B.map(b => +Math.hypot(b.x[0] - aim[0], b.x[1] - aim[1]).toFixed(1)),
        sc
      });
    sc += max(0, tm - 1.75) * 7 + max(0, 1 - tm) * 6;
    if (!best || sc < best.sc) best = {sc, B, hits: r.hits, tm};
    if (best.sc < 2.2) break;
  }
  if (best.sc >= 550) return null;
  const g = {
    sty,
    who: o.who,
    t0: 0,
    dice: [],
    hits: best.hits.sort((a, b) => a[0] - b[0]),
    hi: 0,
    land: best.tm * 1000,
    life: o.life || (n > 2 ? 5200 : 4300),
    col: {A: hex(sty.A), B: hex(sty.B), C: hex(sty.C), D: hex(sty.D), m: sty.m, k: sty.k}
  };
  best.B.forEach(b => {
    const l = L[b.i],
      F = b.fr || [];
    if (b.fix) b.fr = [[...b.x, ...b.q1]];
    else {
      const m = F.length,
        N = min(10, m);
      for (let i = 0; i < N; i++) {
        const k = smooth((i + 1) / N),
          f = F[m - N + i],
          q = qmul(slerp([0, 0, 0, 1], b.tp.dq, k), f.slice(3));
        F[m - N + i] = [f[0], f[1], f[2] + (b.sh.hin * b.s - f[2]) * k, ...q];
      }
    }
    const d = {sh: b.sh, s: b.s, fr: b.fr, v: l.v, x: l.x, k: l.k && !l.at, f: b.tp.f};
    d.buf = decals(b.sh, b.tp.f, l.v, b.up, d);
    g.dice.push(d);
  });
  let res;
  const p = new Promise(r => {
    res = r;
  });
  g.done = () => {
    res();
    g.dice.forEach(d => {
      if (d.buf) {
        gl.deleteBuffer(d.buf);
        d.buf = null;
      }
    });
  };
  g.res = res;
  GR.push(g);
  cv.style.display = '';
  size();
  if (!raf && !opt.manual) {
    prevT = 0;
    raf = requestAnimationFrame(tick);
  }
  return {
    land: p,
    ms: g.land / (opt.vel || 1),
    hero: (el, nat, ms) => hero(g, el, nat, ms),
    kill: () => {
      g.end = min(g.end || 1e12, now());
    }
  };
}
// le direzioni in cui si può leggere il numero di una faccia: verso una punta (o verso un lato, nel d6)
function ups(sh, f) {
  const F = sh.F[f];
  if (F.ups) return F.ups;
  const V = sh.V,
    m = F.ix.length;
  let l;
  if (sh.s === 6) l = F.ix.map((a, i) => nor(add(mul(add(V[a], V[F.ix[(i + 1) % m]]), 0.5), F.c, -1)));
  else if (sh.s === 10) {
    const pole = F.ix.find(a => a < 2);
    l = [nor(add(V[pole], F.c, -1))];
  } else l = F.ix.map(a => nor(add(V[a], F.c, -1)));
  return (F.ups = l.map(u => nor(add(u, F.n, -dot(u, F.n)))));
}
// i numeri sulle facce: quello uscito va sulla faccia in alto, scambiandolo con quello che c'era (e lo stesso per le facce opposte)
function decals(sh, f, v, up, d) {
  const out = [],
    q = (c, n, u, h, num, g) => {
      const t = cross(u, n),
        C = [(num % 8) / 8, floor(num / 8) / 4],
        p = (a, b) => add(add(add(c, t, a * h), u, b * h), n, 0.004),
        V = [
          [-1, 1],
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, -1],
          [1, 1]
        ];
      V.forEach(([a, b]) =>
        out.push(...p(a, b), ...n, ...t, C[0] + ((a + 1) / 16) * 0.98 + 0.00125, C[1] + ((1 - b) / 8) * 0.98 + 0.0025, g)
      );
    };
  if (sh.s === 4) {
    const tv = [0, 1, 2, 3].find(x => !sh.F[f].ix.includes(x)),
      lab = [1, 2, 3, 4],
      k = lab.indexOf(v);
    [lab[tv], lab[k]] = [lab[k], lab[tv]];
    sh.F.forEach(F =>
      F.ix.forEach(a => {
        const u = nor(add(sh.V[a], F.c, -1));
        q(add(F.c, u, F.ri * 0.86), F.n, u, F.ri * 0.66, lab[a], a === tv ? 1 : 0);
      })
    );
    d.tv = tv;
    d.lab = {top: lab[tv], num: lab};
  } else {
    const num = sh.num.slice(),
      g = num.indexOf(v),
      A = sh.anti;
    if (g !== f) {
      [num[f], num[g]] = [num[g], num[f]];
      const a = A[f],
        b = A[g];
      if (a !== g) [num[a], num[b]] = [num[b], num[a]];
    }
    sh.F.forEach((F, i) => {
      const U = ups(sh, i),
        u = U[i === f ? up : (i * 5 + 1) % U.length],
        off = sh.s === 10 ? 0.1 : sh.s === 20 || sh.s === 8 ? -0.04 : 0;
      q(add(F.c, u, off * F.ri), F.n, u, F.ri * sh.d * (i === f && sh.s > 6 ? opt.num || 1 : 1), num[i], i === f ? 1 : 0);
      if (i === f) d.u = u;
    });
    d.lab = {top: num[f], num};
  }
  d.nv = out.length / 12;
  const b = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, b);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(out), gl.STATIC_DRAW);
  return b;
}
// il venti (o l'uno) naturale: il dado si solleva dal tavolo e viene a mostrarsi in mezzo alla scena, dentro l'elemento el
function hero(g, el, nat, ms) {
  const d = g.dice.find(x => x.sh.s === 20 && x.v === nat && !x.x) || g.dice[0];
  if (!d || !d.buf || !GR.includes(g)) return false;
  const r = el.getBoundingClientRect();
  d.hero = {t0: now(), nat, ms: ms || 3000, px: r.left + r.width / 2, py: r.top + r.height / 2, r: min(r.width, r.height) * 0.47};
  g.end = null;
  g.life = 1e9;
  GR.forEach(y => {
    if (y !== g) y.end = min(y.end || 1e12, max(now(), y.t0 + y.land + 400));
  });
  return true;
}

/* ---------------------------------------------------------------- il disegno */
let clock = null;
const now = () => (clock == null ? performance.now() : clock);
function pose(g, d, t) {
  const F = d.fr,
    i = (t / 1000) * 60,
    a = min(F.length - 1, floor(i)),
    b = min(F.length - 1, a + 1),
    k = clamp(i - a, 0, 1),
    A = F[a],
    B = F[b];
  let x = [0, 1, 2].map(j => A[j] + (B[j] - A[j]) * k),
    q = slerp(A.slice(3), B.slice(3), k),
    s = d.s,
    sh = 1,
    dark = 0;
  if (d.k) {
    const e = clamp(t / 260, 0, 1);
    s *= 0.6 + 0.4 * ease(e);
  }
  if (d.hero) {
    const h = d.hero,
      C = CAM,
      e = now() - h.t0,
      k1 = ease(clamp(e / 620, 0, 1)),
      out = clamp((e - h.ms) / 420, 0, 1),
      dir = C.ray(h.px, h.py),
      dep = (d.sh.rad * d.s * C.k * H) / 2 / h.r,
      P1 = add(C.eye, dir, dep),
      N = mul(dir, -1);
    // la faccia guarda chi legge, col numero dritto
    const n0 = d.sh.F[d.f].n,
      q1 = qto(n0, N),
      u = qrot(q1, d.u),
      up = nor(add(C.y, N, -dot(C.y, N))),
      an = Math.atan2(dot(cross(u, up), N), dot(u, up)),
      qt = qmul(qax(N, an), q1),
      bob = sin(e / 520) * 0.05 * k1;
    x = x.map((v, j) => v + (P1[j] - v) * k1);
    x = add(x, [0, 0, 1], sin(k1 * Math.PI) * 2);
    q = qmul(qax(C.y, (1 - k1) * TAU * (h.nat === 1 ? 0.5 : 1) + bob), slerp(q, qt, k1));
    sh = 1 - k1;
    if (h.nat === 1) {
      dark = smooth(clamp((e - 560) / 500, 0, 1));
      if (e > 560 && e < 1000) x = add(x, C.x, sin(e / 16) * 0.09 * (1 - (e - 560) / 440));
    }
    if (out > 0) {
      s *= 1 - 0.35 * out;
    }
    d.ho = 1 - out;
  }
  return {x, q, s, sh, dark};
}
function vb(sh) {
  if (!VB[sh.s]) {
    const b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, sh.mesh, gl.STATIC_DRAW);
    VB[sh.s] = b;
  }
  return VB[sh.s];
}
function attr(p, l, st) {
  let o = 0;
  for (const [n, c] of l) {
    const a = p.a[n];
    if (a != null && a >= 0) {
      gl.enableVertexAttribArray(a);
      gl.vertexAttribPointer(a, c, gl.FLOAT, false, st * 4, o * 4);
    }
    o += c;
  }
}
const clearAttr = () => {
  for (let i = 0; i < 6; i++) gl.disableVertexAttribArray(i);
};
export function draw(T) {
  if (T != null) clock = T;
  const t = now();
  size();
  gl.viewport(0, 0, cv.width, cv.height);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  for (const g of GR) {
    if (!g.go) {
      g.go = 1;
      g.t0 = t;
    }
    g.t = (t - g.t0) * (opt.vel || 1);
    while (g.hi < g.hits.length && g.hits[g.hi][0] * DT * 1000 <= g.t) {
      const h = g.hits[g.hi++];
      if (opt.knock && t - (g.kn || 0) > 26) {
        g.kn = t;
        opt.knock(clamp(h[1] / 11, 0.08, 1), g.sty.k);
      }
    }
    if (!g.landed && g.t >= g.land) {
      g.landed = true;
      g.end = g.end || t + g.life;
      g.res();
    }
    g.fade = g.end ? 1 - clamp((t - g.end) / 500, 0, 1) : 1;
    g.L = g.dice.map(d => {
      const p = pose(g, d, g.t);
      p.f = d.hero ? d.ho : d.k ? g.fade * clamp(g.t / 200, 0, 1) : g.fade;
      if (!d.hero && g.dice.some(y => y.hero)) {
        const h = g.dice.find(y => y.hero).hero;
        p.f *= 1 - clamp((t - h.t0) / 300, 0, 1);
      }
      return p;
    });
  }
  GR = GR.filter(g => {
    const hv = g.dice.some(d => d.hero),
      dead = hv ? g.dice.every(d => !d.hero || d.ho <= 0) : g.fade <= 0;
    if (dead) g.done();
    return !dead;
  });
  const V = CAM.m,
    all = (p, f) => {
      gl.useProgram(p.p);
      clearAttr();
      gl.uniformMatrix4fv(p.u.uVP, false, V);
      for (const g of GR)
        g.dice.forEach((d, i) => {
          const o = g.L[i];
          if (!d.buf || o.f <= 0) return;
          gl.uniform4fv(p.u.uQ, o.q);
          gl.uniform4f(p.u.uX, o.x[0], o.x[1], o.x[2], o.s);
          f(p, g, d, o);
        });
    };
  // ombre morbide: la stessa forma proiettata da più punti della lampada; più il dado è alto, più l'ombra si apre
  gl.disable(gl.DEPTH_TEST);
  all(P.s, (p, g, d, o) => {
    if (o.sh <= 0) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, vb(d.sh));
    attr(
      p,
      [
        ['aP', 3],
        ['aN', 3]
      ],
      6
    );
    gl.uniform1f(p.u.uFade, 0.062 * o.f * o.sh);
    for (let i = 0; i < 15; i++) {
      const a = i * 2.4,
        r = 0.047 * sqrt(i + 0.5);
      gl.uniform3f(p.u.uL, -0.41 + cos(a) * r, 0.5 + sin(a) * r, 0.95);
      gl.drawArrays(gl.TRIANGLES, 0, d.sh.mesh.length / 6);
    }
  });
  gl.enable(gl.DEPTH_TEST);
  gl.depthMask(true);
  const light = (p, o, d, g) => {
    gl.uniform3fv(p.u.uEye, CAM.eye);
    gl.uniform1f(p.u.uFade, o.f * (d.x && !d.hero ? 1 - 0.38 * smooth(clamp((g.t - g.land) / 350, 0, 1)) : 1));
    gl.uniform1f(p.u.uDim, 0);
    gl.uniform1f(p.u.uDark, o.dark);
  };
  all(P.b, (p, g, d, o) => {
    light(p, o, d, g);
    if (d.x) gl.uniform1f(p.u.uDim, smooth(clamp((g.t - g.land) / 350, 0, 1)));
    gl.uniform3fv(p.u.uA, g.col.A);
    gl.uniform3fv(p.u.uB, g.col.B);
    gl.uniform3fv(p.u.uC, g.col.C);
    gl.uniform1f(p.u.uKind, g.col.k);
    gl.uniform1f(p.u.uEk, d.sh.ek);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb(d.sh));
    attr(
      p,
      [
        ['aP', 3],
        ['aN', 3]
      ],
      6
    );
    gl.drawArrays(gl.TRIANGLES, 0, d.sh.mesh.length / 6);
  });
  gl.depthMask(false);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, ATL);
  all(P.d, (p, g, d, o) => {
    light(p, o, d, g);
    if (d.x) gl.uniform1f(p.u.uDim, smooth(clamp((g.t - g.land) / 350, 0, 1)));
    gl.uniform1i(p.u.uT, 0);
    gl.uniform3fv(p.u.uD, g.col.D);
    gl.uniform1f(p.u.uDm, g.col.m);
    const a = g.t - g.land;
    gl.uniform1f(p.u.uGlow, d.x || a < 0 ? 0 : d.hero ? (d.hero.nat === 1 ? 0.5 : 1.1) : 0.25 + 0.9 * Math.exp(-a / 420));
    gl.bindBuffer(gl.ARRAY_BUFFER, d.buf);
    attr(
      p,
      [
        ['aP', 3],
        ['aN', 3],
        ['aT', 3],
        ['aU', 2],
        ['aG', 1]
      ],
      12
    );
    gl.drawArrays(gl.TRIANGLES, 0, d.nv);
  });
  gl.depthMask(true);
}
function tick(t) {
  raf = 0;
  if (lost || !GR.length) {
    cv.style.display = 'none';
    return;
  }
  try {
    draw();
  } catch (e) {
    console.warn('dadi', e);
    off = true;
    GR.forEach(g => g.done());
    GR = [];
    cv.style.display = 'none';
    return;
  }
  // un tablet lento: prima si abbassa la risoluzione, e se non basta i dadi restano fermi al loro posto
  if (prevT) {
    const dt = t - prevT;
    /* 40: col risparmio energetico molti dispositivi scendono da soli a 30 fotogrammi, e vanno bene così */ if (dt < 400) {
      if (dt > 40) slow++;
      else fast++;
    }
    if (slow + fast >= 45) {
      if (slow > fast) {
        if (PR > 0.75) {
          PR = PR > 1 ? 1 : 0.75;
        } else if (!opt.anche && slow > fast * 4) {
          off = true;
          if (opt.lento) opt.lento();
        }
      }
      slow = fast = 0;
    }
  }
  prevT = t;
  if (GR.length) raf = requestAnimationFrame(tick);
  else {
    gl.clear(gl.COLOR_BUFFER_BIT);
    cv.style.display = 'none';
    if (opt.vuota) cv.width = cv.height = 1;
  }
}
export const _t = {
  get opt() {
    return opt;
  },
  shape,
  sim,
  top,
  groups: () => GR,
  setClock: t => {
    clock = t;
  },
  px: p => {
    const m = CAM.m,
      w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15];
    return [
      (((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w + 1) / 2) * W,
      ((1 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) / 2) * H
    ];
  }
};
