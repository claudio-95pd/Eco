// il diorama: il campo di battaglia come un plastico su un tavolo, con luci vere, nebbia, acqua e miniature. WebGL 2 e basta, nessuna libreria.
// Le luci e quello che si vede si disegnano in pianta su due piccole tele (i muri le fermano davvero) e la scheda grafica le stende sulle forme: così regge anche un tablet.
// const D=await diorama(tela,{sopra:div,qualita:'alta'|'bassa',grafica:'auto'|'bella'|'fluida',grado:da quale gradino partire}); D.campo(C); D.pedine([...]); D.guarda({...}). Se il 3D manca restituisce null.
import {COSE} from './campo.js';
import {costruisciMalla, anta, base, PASSO, rumore, F_SUOLO} from './forme3d.js';
const {PI, sin, cos, tan, abs, min, max, floor, ceil, hypot, sqrt, round, random} = Math;
const mix = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => max(a, min(b, x)),
  smo = x => x * x * (3 - 2 * x);
const mul = (a, b) => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++)
      o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
};
const guardaA = (e, t, u) => {
  const z = nor([e[0] - t[0], e[1] - t[1], e[2] - t[2]]),
    x = nor(cro(u, z)),
    y = cro(z, x);
  return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cro = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  nor = a => {
    const l = hypot(...a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
const persp = (f, as, n, fa) => {
    const t = 1 / tan(f / 2);
    return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]);
  },
  orto = (l, r, b, t, n, f) =>
    new Float32Array([
      2 / (r - l),
      0,
      0,
      0,
      0,
      2 / (t - b),
      0,
      0,
      0,
      0,
      -2 / (f - n),
      0,
      -(r + l) / (r - l),
      -(t + b) / (t - b),
      -(f + n) / (f - n),
      1
    ]);
// ---- il cielo a ogni ora: sole (o luna), da dove viene, cielo, terra, nebbia di fondo
const CIELO = {
  giorno: {s: [2.5, 2.22, 1.8], d: [-0.5, 0.82, 0.42], c: [0.6, 0.7, 0.9], t: [0.4, 0.34, 0.27], n: 0},
  tramonto: {s: [2.55, 1.5, 0.82], d: [-0.82, 0.42, 0.36], c: [0.46, 0.42, 0.62], t: [0.38, 0.25, 0.2], n: 0.35},
  notte: {s: [0.34, 0.46, 0.86], d: [0.5, 0.75, -0.42], c: [0.13, 0.17, 0.33], t: [0.07, 0.07, 0.12], n: 1},
  buio: {s: [0, 0, 0], d: [0.2, 0.9, 0.3], c: [0.088, 0.088, 0.13], t: [0.06, 0.052, 0.07], n: 1}
};
const SOTTO = /^(cripta|fogne)$/; // sotto terra il sole non arriva: l'ora dice solo quanta luce c'è
const LUCE_SOTTO = {giorno: 0.62, tramonto: 0.46, notte: 0.24};
const TINTE = {
  fuoco: [1, 0.42, 0.1],
  freddo: [0.5, 0.82, 1],
  fulmine: [0.62, 0.72, 1],
  tuono: [0.72, 0.62, 1],
  acido: [0.62, 1, 0.2],
  veleno: [0.42, 0.9, 0.3],
  necrotico: [0.55, 0.24, 0.8],
  radioso: [1, 0.88, 0.48],
  forza: [0.82, 0.5, 1],
  psichico: [1, 0.42, 0.82],
  fisico: [1, 0.95, 0.86],
  cura: [0.5, 1, 0.62],
  kaos: [0.9, 0.25, 0.6]
};

const COM = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;precision highp sampler2DShadow;
uniform vec2 uMap;uniform float uT,uNeb,uFlick;uniform sampler2D uLm,uFog;uniform vec3 uSun,uSunD,uSky,uGnd,uEye;uniform vec4 uFl[2];uniform vec3 uFc[2];uniform float uNev,uPio,uLeg;uniform sampler2D uTet;uniform vec2 uChi;
vec3 lum(vec2 p){vec3 l=textureLod(uLm,p/uMap,0.).rgb;return l*l*4.2+l*.35;}
float fuori(vec2 p){return textureLod(uTet,p/uMap,0.).r;}// 1 a cielo aperto, 0 sotto un tetto: lì niente pioggia, neve, sole pieno
float onde(vec2 p){return sin(uT*7.3+p.x*1.7+p.y*.9)*.5+sin(uT*11.9+p.y*2.3-p.x)*.3+sin(uT*17.7+p.x*.6)*.2;}
vec3 ton(vec3 c){c*=1.06;c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);c=pow(c,vec3(.4545));float g=dot(c,vec3(.3,.59,.11));return mix(vec3(g),c,1.08);}
float vin(){return 1.;}
`;
const LUCI = `uniform sampler2DShadow uSh;uniform mat4 uShM;uniform float uShS;
float ombra(vec3 P,vec3 N){if(uSun.x+uSun.y+uSun.z<.01)return 0.;vec4 q=uShM*vec4(P+N*.045,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 1.;s.z-=.0012;if(uLeg>.5)return texture(uSh,s);float o=1./uShS,r=0.;r+=texture(uSh,s+vec3(-.6*o,-.9*o,0.));r+=texture(uSh,s+vec3(.9*o,-.5*o,0.));r+=texture(uSh,s+vec3(-.8*o,.6*o,0.));r+=texture(uSh,s+vec3(.6*o,.9*o,0.));return r*.25;}
float gNu=1.,gFu=1.;// l'ombra delle nuvole che passano; quanto si è all'aperto
vec3 accendi(vec3 al,vec3 N,vec3 P,float gl,float ao,vec2 lp){vec3 V=normalize(uEye-P);float nl=max(dot(N,uSunD),0.),sh=nl>0.?ombra(P,N)*gNu:0.;vec3 su=uSun*mix(uChi.x,1.,gFu);vec3 c=al*(mix(uGnd,uSky,N.y*.5+.5)*mix(uChi.y,1.,gFu)*ao+su*nl*sh*mix(.75,1.,ao));
float e=.42;vec3 L=lum(lp);float a=dot(lum(lp+vec2(e,0.)),vec3(1.)),d=dot(lum(lp+vec2(0.,e)),vec3(1.)),b,f;if(uLeg>.5){float q=2.*dot(L,vec3(1.));b=q-a;f=q-d;}else{b=dot(lum(lp-vec2(e,0.)),vec3(1.));f=dot(lum(lp-vec2(0.,e)),vec3(1.));}vec3 D=normalize(vec3((a-b)*1.6,.34+.3*(L.r+L.g+L.b)*.3,(d-f)*1.6));
float n2=max(dot(N,D)*.78+.22,0.),h=exp(-max(P.y-.9,0.)*.9);L*=(1.+uFlick*.1*onde(P.xz))*h;c+=al*L*n2*mix(.6,1.,ao);vec3 H=normalize(D+V),H2=normalize(uSunD+V);float s1=pow(max(dot(N,H),0.),26.),s2=pow(max(dot(N,H2),0.),40.);c+=gl*(L*s1*.55+su*sh*s2*.35);
for(int i=0;i<2;i++){if(uFl[i].w<=0.)continue;vec3 w=uFl[i].xyz-P;float q=dot(w,w);c+=al*uFc[i]*uFl[i].w*max(dot(N,normalize(w))*.7+.3,0.)/(1.+q*1.5);}return c;}
`;
const NEBBIA = `uniform sampler2DArray uCol;uniform vec2 uBru;uniform vec3 uBrC;
// la nebbia bassa: riempie il terreno, le cose ne escono, le luci la accendono. uBru: quanta all'aperto, quanta al coperto
vec3 foschia(vec3 c,vec3 P,float fu,vec3 lu){float q=mix(uBru.y,uBru.x,fu);if(q<.01)return c;float n=textureLod(uCol,vec3(P.xz*.021+vec2(uT*.0035,uT*.0014),11.),1.).a*.62+textureLod(uCol,vec3(P.xz*.058-vec2(uT*.006,-uT*.0025),11.),1.).a*.38;float k=q*mix(.18,.68,smoothstep(.34,.66,n))*exp(-max(P.y,0.)*1.15)*smoothstep(-.55,-.06,P.y);return mix(c,uBrC+lu*.16,k);}
vec3 bruma(vec2 p){float n=textureLod(uCol,vec3(p*.045+vec2(uT*.0035,uT*.002),11.),0.).a*.55+textureLod(uCol,vec3(p*.11-vec2(uT*.006,-uT*.003),6.),1.).a*.45;return mix(vec3(.012,.011,.02),vec3(.075,.068,.105),smoothstep(.32,.72,n));}
vec3 velo(vec3 c,vec2 f,vec3 P){float k=smoothstep(.12,.72,f.y);if(f.x<.75){float g=dot(c,vec3(.3,.59,.11));c=mix(mix(vec3(g),c,.35)*vec3(.34,.36,.46)+vec3(.004,.004,.009),c,smoothstep(.08,.75,f.x));}if(k<1.){vec2 p=P.xz+(uEye.xz-P.xz)*(-P.y/max(uEye.y-P.y,.1));c=mix(bruma(p),c,k);}return c;}
`;
const VS =
  COM +
  `layout(location=0) in vec3 aP;layout(location=1) in vec4 aN;layout(location=2) in vec2 aU;layout(location=3) in vec4 aC;layout(location=4) in uvec4 aM;
layout(location=5) in vec4 aI;layout(location=6) in vec4 aJ;layout(location=7) in vec4 aK;// la gente e le barche: dove sono, tinta e scala, passo
uniform mat4 uVP,uM;uniform float uIn;uniform vec3 uCen;out vec3 vP,vN;out vec2 vU;out vec4 vC;flat out uvec2 vM;
void main(){vec3 q=aP,m=aN.xyz;float s=aN.w;vec4 co_=aC;if(aJ.w>0.){float f=s*sin(aK.x)*aK.y;if(aK.z>.5)q.y+=f;else q.z+=f;float a=cos(aK.w),b=sin(aK.w);q.xy=vec2(q.x*a-q.y*b,q.x*b+q.y*a);a=cos(aI.w);b=sin(aI.w);q=vec3(q.x*a+q.z*b,q.y,q.z*a-q.x*b)*aJ.w+aI.xyz;m=vec3(m.x*a+m.z*b,m.y,m.z*a-m.x*b);if((aM.y&32u)!=0u)co_.rgb*=aJ.rgb;s=0.;}
vec3 p=(uM*vec4(q,1.)).xyz;vN=mat3(uM)*m;if(s>0.){float f=uT*1.25+p.x*.7+p.z*.9;p.x+=(sin(f)+.4*sin(f*2.7+p.z))*s*.5;p.z+=cos(f*.83)*s*.4;}
if(uIn<1.){float d=length(vec2(aM.zw)+.5-uCen.xy)/uCen.z;bool co=(aM.y&4u)!=0u,mu=(aM.y&16u)!=0u;float k=clamp(uIn*2.6-d*1.15-(co?.42:mu?.2:0.),0.,1.),b=k-1.,o=1.+2.4*b*b*b+1.4*b*b;p.y+=co?(1.-(1.-pow(1.-k,3.)))*4.5:-(1.-o)*(mu?1.6:3.2);if(k<=0.)p=vec3(0.,-90.,0.);}
vP=p;vU=aU;vC=co_;vM=aM.xy;gl_Position=uVP*vec4(p,1.);}`;
// lo stesso programma in due tagli: il terreno e le cose. Ognuno porta solo il suo, così costano meno e il terreno nascosto dalle cose non si calcola neanche
const FSD = su =>
  COM +
  `#define SU ${su}
` +
  LUCI +
  NEBBIA +
  `uniform sampler2DArray uNor;uniform sampler2D uId,uDec,uReg,uIm;uniform float uImg;uniform float uGri,uNot,uTagl,uSca,uOmN,uMs;uniform int uPn,uAn;uniform vec4 uPed[10],uA0[3],uA1[3];uniform vec3 uAc[3];uniform vec3 uRc;in vec3 vP,vN;in vec2 vU;in vec4 vC;flat in uvec2 vM;out vec4 O;
float bay(vec2 p){ivec2 q=ivec2(p)&3;int v=q.x^q.y;return float(((v&1)<<3|(q.y&1)<<2|(v&2)|(q.y&2)>>1))/16.+.03;}
void main(){uint fl=vM.y;const bool suo=SU==1;vec3 N=normalize(vN);
#if SU==0
if((fl&2u)!=0u){for(int i=0;i<uPn;i++){vec3 T=uPed[i].xyz,r=T-uEye;float l=length(r);r/=l;float t=dot(vP-uEye,r);if(t<l-.45){float d=length(vP-uEye-r*t);float k=smoothstep(uPed[i].w,uPed[i].w*.45,d);if(k*.92>bay(gl_FragCoord.xy))discard;}}}
#endif
vec2 lp=vP.xz+(suo?vec2(0.):vN.xz*.34),f=vec2(1.);if(uNeb>0.){f=textureLod(uFog,lp/uMap,0.).rg;if(!suo&&N.y>.5&&f.x<.99){f=max(f,textureLod(uFog,(lp+vec2(.34,0.))/uMap,0.).rg);f=max(f,textureLod(uFog,(lp-vec2(.34,0.))/uMap,0.).rg);f=max(f,textureLod(uFog,(lp+vec2(0.,.34))/uMap,0.).rg);f=max(f,textureLod(uFog,(lp-vec2(0.,.34))/uMap,0.).rg);}}gFu=fuori(lp);
float ly=float(vM.x);vec2 uv=vU;
#if SU==1
{vec4 i0=textureLod(uId,vP.xz/uMap,0.);if(i0.g>.5&&uLeg<.5){float j=textureLod(uCol,vec3(vP.xz*.31,7.),1.).a-.5,j2=textureLod(uCol,vec3(vP.zx*.27,8.),1.).a-.5;vec4 i1=textureLod(uId,(vP.xz+vec2(j,j2)*.42)/uMap,0.);if(i1.g>.5)i0=i1;}ly=floor(i0.r*255.+.5);uv=vP.xz*.25*uSca;}
#endif
vec4 t=texture(uCol,vec3(uv,ly));vec3 al=t.rgb*t.rgb*vC.rgb*2.;vec2 nm=texture(uNor,vec3(uv,ly)).rg*2.-1.;float ao=1.,cop=1.,vt=0.;int LY=int(ly+.5);
#if SU==0
// foglie, fiori, ciuffi: la sagoma sta nell'altezza; da lontano si allarga un po', così le chiome non spariscono
if(LY>25&&LY<30){vec2 e1=dFdx(vU)*256.,e2=dFdy(vU)*256.;float lod=max(0.,.5*log2(max(dot(e1,e1),dot(e2,e2))+1e-6)),a=min(1.,t.a*(1.+lod*.3));cop=clamp((a-.42)/max(fwidth(a),.02)+.5,0.,1.);if(uMs>.5?cop<=0.:a<.42)discard;nm=vec2(0.);if(LY==28)al=t.rgb*t.rgb*2.*mix(vec3(.4),vC.rgb,smoothstep(.4,.62,t.b));}
// i vetri: bassi nel rilievo; il telaio tiene il suo colore
else if(LY==20||LY==21||LY==24||LY==25){vt=smoothstep(.4,.24,t.a);al=t.rgb*t.rgb*mix(LY==20?1.35:.92,1.1,vt);}
else if((fl&8u)!=0u&&uSca>1.)al*=mix(.1,1.,uNot);
#endif
#if SU==1
if(uImg>.5&&vP.y>-.9){vec3 m=texture(uIm,vP.xz/uMap).rgb;al=m*m*.46/(1.+.8*max(0.,uSun.y-1.3));nm=vec2(0.);}
{if(vP.y<-.08)al*=mix(.4,1.,smoothstep(-.34,-.08,vP.y));vec3 d=texture(uDec,vP.xz/uMap).rgb*2.;al*=d;ao=min(1.,.35+.65*dot(d,vec3(.333)));N=normalize(N+vec3(nm.x,0.,nm.y)*.95);}
#else
{vec3 q1=dFdx(vP),q2=dFdy(vP);vec2 s1=dFdx(uv),s2=dFdy(uv);vec3 T=q1*s2.y-q2*s1.y,B=q2*s1.x-q1*s2.x;float m=max(dot(T,T),dot(B,B));if(m>1e-12){float k=inversesqrt(m);N=normalize(N+(T*nm.x+B*nm.y)*k*.7);}ao=.55+.45*smoothstep(-.1,.7,vP.y);}
#endif
float gl=ly==14.?.8:ly==1.||ly==19.?.28:ly==18.?.22:ly==6.?.35:ly==2.||ly==12.?.12:ly==30.?.3:.05;gl=mix(gl,1.,vt);
if(uPio*gFu>.02&&N.y>.4){float pi=uPio*gFu,w=pi*smoothstep(.62,.3,t.a);al*=mix(1.,.62,pi*.8);gl=mix(gl,.9,pi*.55+w*.4);vec2 c=floor(vP.xz*3.5),r=fract(sin(vec2(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3))))*43758.5);float a=fract(uT*.9+r.x*7.);vec2 e=fract(vP.xz*3.5)-.25-r*.5;float q=suo?length(e):9.,z=sin((q-a*.3)*60.)*smoothstep(.05,.0,abs(q-a*.3))*(1.-a);N.xz+=e/max(q,.01)*z*.5*gFu;}
if(uNev*gFu>.02){float q=textureLod(uCol,vec3(vP.xz*.052,11.),1.).a;vec2 e=textureLod(uNor,vec3(vP.xz*.105,11.),1.).rg*2.-1.;float s=smoothstep(.2,.78,N.y+(t.a-.5)*.55+(q-.5)*.85)*uNev*smoothstep(.2,.8,gFu+(t.a-.5)*.4);al=mix(al,vec3(.62,.69,.80)*(.66+.36*t.a+.22*q)*mix(.6,.84,uNot),s*.9);N=normalize(N+vec3(e.x,0.,e.y)*s*.45);gl=mix(gl,.16,s);}
if(uOmN>0.)gNu=1.-uOmN*smoothstep(.38,.55,texture(uCol,vec3(vP.xz*.0085+vec2(uT*.0021,uT*.0008),11.)).a);vec3 c=f.y>.12?accendi(al,N,vP,gl,ao,lp):vec3(0.);float em=vC.a;if(em>0.){if((fl&8u)!=0u)em*=.12+.88*uNot;if(LY==20||LY==21)c+=vt*vC.rgb*(.3+1.5*dot(t.rgb,vec3(.33)))*em*mix(.7,1.9,uNot);else if(LY==24||LY==25)c+=vt*(t.rgb*t.rgb*2.2+vC.rgb*.08)*em*mix(.6,1.5,uNot);else c+=vC.rgb*t.rgb*em*mix(1.3,2.2,uNot);}
if(vP.y<-1.)c*=smoothstep(-2.4,-.9,vP.y);
c=foschia(c,vP,gFu,lum(lp));if(uNeb>0.)c=velo(c,f,vP);
#if SU==1
if(vP.y>-.9){vec2 g=fract(vP.xz)-.5,ag=abs(g);float e=max(ag.x,ag.y),w=fwidth(vP.x)+fwidth(vP.z);float gr=smoothstep(.5-w*1.1,.5,e)*uGri*f.y;c=mix(c,c*.35+vec3(.03),gr*.5);
vec4 R=textureLod(uReg,vP.xz/uMap,0.);float bx=smoothstep(.47,.43,e),bd=bx*smoothstep(.36,.44,e);bx*=smoothstep(.3,.7,f.y);bd*=smoothstep(.3,.7,f.y);if(R.r>0.){vec3 k=R.r>.7?vec3(.5,.72,1.):uRc;c=mix(c,c*.86+k*.13,bx*.6)+k*bd*.34;}if(R.b>0.){vec3 k=vec3(1.,.24,.14);c+=k*(bx*.12+bd*.6)*(.75+.25*sin(uT*4.));}if(R.g>0.){float q=smoothstep(.17,.13,length(g));c=mix(c,uRc*1.6,q*.9);}if(R.a>0.)c+=vec3(1.,.95,.8)*bd*.9;
for(int i=0;i<uAn;i++){vec2 p=vP.xz-uA0[i].xy;float r=uA0[i].z,ty=uA0[i].w,d=0.;float cs=cos(uA1[i].x),sn=sin(uA1[i].x);vec2 l=vec2(p.x*cs+p.y*sn,-p.x*sn+p.y*cs);if(ty<.5)d=length(p)-r;else if(ty<1.5){vec2 q=abs(p)-r*.5;d=max(q.x,q.y);}else if(ty<2.5){float h=length(l);d=max(h-r,max(-l.x+.02,abs(l.y)-l.x*.5));}else{vec2 q=vec2(abs(l.x-r*.5)-r*.5,abs(l.y)-uA1[i].y*.5);d=max(q.x,q.y);}
float A=uA1[i].w;vec3 k=uAc[i];float in_=smoothstep(.03,-.03,d),ed=smoothstep(.09,.0,abs(d)),n=texture(uCol,vec3(vP.xz*.17+uT*.02,11.)).a,an=atan(p.y,p.x);float ru=ty<.5?smoothstep(.06,.0,abs(d+.22))*step(.35,fract(an*3.18+uT*.12)):smoothstep(.05,.0,abs(d+.18))*.6;float lu=dot(c,vec3(.33));c=mix(c,k*(.16+.55*n)*(.5+lu*1.4),in_*.62*A);c=mix(c,k*1.15,min(1.,ed+ru*.7)*A)+k*(ed*.55+in_*pow(n,3.)*.5)*A*(.8+.2*sin(uT*3.));}}
#endif
O=vec4(ton(c*uTagl),cop);}`;
const VSA =
  COM +
  `layout(location=0) in vec4 aP;uniform mat4 uVP;uniform float uIn;uniform vec3 uCen;out vec4 vP;void main(){vec3 p=aP.xyz;if(uIn<1.){float d=length(floor(p.xz)+.5-uCen.xy)/uCen.z;float k=clamp(uIn*2.6-d*1.15-.3,0.,1.);p.y-=(1.-k)*2.5;if(k<=0.)p.y=-90.;}vP=vec4(p,aP.w);gl_Position=uVP*vec4(p,1.);}`;
const FSA =
  COM +
  LUCI +
  NEBBIA +
  `uniform sampler2DArray uNor;uniform vec3 uAcq,uAcf;uniform float uCor;in vec4 vP;out vec4 O;void main(){vec3 P=vP.xyz;vec2 q=P.xz;vec2 a=texture(uNor,vec3(q*.11+vec2(uT*.012,uT*.007)*uCor,11.)).rg*2.-1.,b=texture(uNor,vec3(q.yx*.19-vec2(uT*.010,-uT*.015)*uCor,11.)).rg*2.-1.,e=texture(uNor,vec3(q*.43+vec2(-uT*.03,uT*.021)*uCor,4.)).rg*2.-1.;float lon=1./(1.+max(0.,length(uEye-P)-9.)*.075);vec2 n2=((a+b)*.8+e*.22)*lon+vec2(sin(uT*1.1+q.x*2.+q.y),cos(uT*.9+q.y*2.3))*.03;vec3 N=normalize(vec3(n2.x,2.1,n2.y));
vec3 V=normalize(uEye-P);float d=vP.w,F=.03+.97*pow(1.-max(dot(N,V),0.),5.),pr=smoothstep(.0,.5,d);vec3 al=mix(uAcq,uAcf,pr);gFu=fuori(q);float sh=ombra(P,vec3(0.,1.,0.))*mix(uChi.x,1.,gFu);vec3 c=al*(uSky*.9+uSun*sh*.55)+al*lum(q)*.8;vec3 rf=reflect(-V,N);c=mix(c,uSky*1.25+uSun*.06,F*.85);
vec2 sp=q-V.xz/max(V.y,.25)*.55+N.xz*2.2;vec3 L=lum(sp)*(1.+uFlick*.12*onde(sp));c+=L*(.10+F*.95)*(.6+.8*smoothstep(.02,.16,abs(N.x+N.z)));c+=uSun*sh*pow(max(dot(rf,uSunD),0.),120.)*.9;
float fo=texture(uCol,vec3(q*.33+a*.05+uT*.01,7.)).a,s=smoothstep(.04,.0,d-fo*.03+sin(uT*.9+q.x*1.3+q.y*.8)*.008);c=mix(c,(uSky+uSun*.5*sh+lum(q))*vec3(.62,.66,.64)*.7,s*.5);if(uPio*gFu>.02){vec2 k=floor(q*3.),r=fract(sin(vec2(dot(k,vec2(127.1,311.7)),dot(k,vec2(269.5,183.3))))*43758.5);float t=fract(uT*.8+r.x*7.),z=length(fract(q*3.)-.25-r*.5);c+=gFu*smoothstep(.04,.0,abs(z-t*.4))*(1.-t)*.12*(uSky+lum(q)+.1);}
float al2=clamp(mix(.42,.95,pr)+F*.4+s*.25,0.,1.);if(d>1.9)al2=.78;c=foschia(c,P,gFu,lum(q));al2=mix(al2,1.,min(1.,mix(uBru.y,uBru.x,gFu)*.7));vec2 f=vec2(1.);if(uNeb>0.){f=texture(uFog,q/uMap).rg;c=velo(c,f,P);al2=mix(1.,al2,smoothstep(.12,.72,f.y));}O=vec4(ton(c)*al2,al2);}`;
const VSO = `#version 300 es
precision highp float;precision highp int;layout(location=0) in vec3 aP;layout(location=2) in vec2 aU;layout(location=4) in uvec4 aM;uniform mat4 uVP;out vec2 vU;flat out uint vL;void main(){vU=aU;vL=aM.x;gl_Position=uVP*vec4(aP,1.);}`,
  FSO = `#version 300 es
precision mediump float;precision highp int;precision highp sampler2DArray;uniform sampler2DArray uCol;in highp vec2 vU;flat in uint vL;out vec4 O;void main(){if(vL>25u&&vL<30u&&texture(uCol,vec3(vU,float(vL))).a<.4)discard;O=vec4(1.);}`;
// il quadro finito: il bagliore delle luci e la sfocatura in alto e in basso, come a fotografare un plastico da vicino
const VSQ = `#version 300 es
precision highp float;out vec2 vU;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vU=c;gl_Position=vec4(c*2.-1.,0.,1.);}`,
  FSG = `#version 300 es
precision highp float;uniform sampler2D uT0;uniform vec2 uPx;uniform float uSo;in vec2 vU;out vec4 O;void main(){vec3 c=vec3(0.);if(uSo<0.){for(int i=0;i<4;i++)c+=texture(uT0,vU+uPx*(vec2(float(i&1),float(i>>1))-.5)*2.).rgb*.25;}else if(uSo>0.){for(int i=0;i<4;i++){vec3 k=texture(uT0,vU+uPx*(vec2(float(i&1),float(i>>1))-.5)*2.).rgb;float l=max(k.r,max(k.g,k.b));c+=k*smoothstep(uSo,1.,l)*.25;}}else{float w[5];w[0]=.2042;w[1]=.1802;w[2]=.1239;w[3]=.0663;w[4]=.0276;c=texture(uT0,vU).rgb*w[0];for(int i=1;i<5;i++){c+=(texture(uT0,vU+uPx*float(i)*1.35).rgb+texture(uT0,vU-uPx*float(i)*1.35).rgb)*w[i];}}O=vec4(c,1.);}`,
  FSQ = `#version 300 es
precision highp float;uniform sampler2D uT0,uT1,uT2;uniform vec4 uFu;uniform float uBa;in vec2 vU;out vec4 O;void main(){vec3 c=texture(uT0,vU).rgb,s=texture(uT1,vU).rgb,b=texture(uT2,vU).rgb;float k=smoothstep(uFu.y,uFu.z,abs(vU.y-uFu.x))*uFu.w;c=mix(c,s,k);c=1.-(1.-c)*(1.-min(b*uBa,vec3(.92)));vec2 q=vU-.5;float v=dot(q,q);c*=1.-v*.42;float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02);c=mix(c,c*c*(3.-2.*c),.2);c*=mix(vec3(.985,.995,1.03),vec3(1.025,1.,.965),smoothstep(.1,.75,l));O=vec4(c,1.);}`;
// il tavolo sotto il diorama, o le nuvole sotto l'aeronave
const VST =
  COM +
  `uniform mat4 uVP;uniform vec4 uTv;out vec3 vP;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vP=vec3(uTv.x+c.x*uTv.w,uTv.z,uTv.y+c.y*uTv.w);gl_Position=uVP*vec4(vP,1.);}`;
const FST =
  COM +
  NEBBIA +
  `uniform vec4 uTv;uniform float uNuv;in vec3 vP;out vec4 O;float nb(vec2 p){return texture(uCol,vec3(p,11.)).a;}void main(){vec2 q=vP.xz;vec3 c;vec2 m=abs(q-uMap*.5)-uMap*.5;float d=length(max(m,0.))+min(max(m.x,m.y),0.);if(uNuv>0.){vec2 p=q*.018+vec2(uT*.006,uT*.0015);float n=nb(p)*.5+nb(p*2.3+.3)*.3+nb(p*5.1-uT*.004)*.2;float k=smoothstep(.36,.68,n),l=smoothstep(.3,.7,nb(p*1.6+vec2(.03,.05)));vec3 cie=uSky*.42+uSun*.03,nu=uSky*.85+uSun*.34*(.4+.6*l);c=mix(cie,nu,k);}
else{vec2 u=q*.11;vec4 t=texture(uCol,vec3(u,12.));float g=dot(t.rgb,vec3(.333));vec3 al=mix(vec3(g*g),t.rgb*t.rgb,.62)*vec3(.27,.225,.205);float s=smoothstep(-.2,2.6,d);c=al*(vec3(.55,.5,.5)*(.25+.75*s));c+=al*(uSun*.18+vec3(.5,.34,.2)*exp(-d*.16)*.9);c*=smoothstep(30.,4.,d)*.9+.05;if(d<0.){float n=nb(q*.05+uT*.003)*.6+nb(q*.13-uT*.004)*.4;c=mix(vec3(.004,.005,.011),(uSky+uSun*.12)*.22,smoothstep(.3,.75,n))*smoothstep(-.0,-.25,d);}}O=vec4(ton(c),1.);}`;
const VSN = COM + `layout(location=0) in vec3 aP;uniform mat4 uVP;out vec3 vP;void main(){vP=aP;gl_Position=uVP*vec4(aP,1.);}`,
  FSN =
    COM +
    NEBBIA +
    `in vec3 vP;out vec4 O;void main(){vec3 c=vP.y<-1.?vec3(0.):bruma(vP.xz+(uEye.xz-vP.xz)*(-vP.y/max(uEye.y-vP.y,.1)));O=vec4(ton(c),1.);}`;
// le miniature: un cartoncino col ritratto, in piedi quando si guarda di lato e sdraiato quando si guarda dall'alto
const VSP =
  COM +
  `uniform mat4 uVP;uniform vec4 uPo;uniform vec3 uRi,uUp;uniform vec4 uCa;out vec2 vU;out vec3 vP;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));vU=vec2(c.x,1.-c.y);vec3 p=uPo.xyz+uRi*(c.x-.5)*uCa.x+uUp*(c.y*uCa.y-uCa.z);p+=cross(uRi,uUp)*uCa.w;vP=p;gl_Position=uVP*vec4(p,1.);}`;
const FSP =
  COM +
  `uniform sampler2D uTx;uniform vec4 uPt;uniform vec4 uPo;uniform vec3 uTin;in vec2 vU;in vec3 vP;out vec4 O;void main(){vec4 t=texture(uTx,vU);if(t.a<.35)discard;vec3 al=t.rgb*t.rgb;if(uPt.z>.5)al=vec3(.03,.026,.024);vec3 L=lum(uPo.xz);float fu=fuori(uPo.xz);vec3 am=uSky*.75*mix(uChi.y,1.,fu)+uSun*.42*mix(uChi.x,1.,fu)+L*(1.+uFlick*.06*onde(uPo.xz));float m=dot(am,vec3(.333));am+=max(0.,mix(1.7,.7,smoothstep(.02,.42,dot(al,vec3(.3,.59,.11))))-m);vec3 c=al*min(am,vec3(1.9));for(int i=0;i<2;i++)if(uFl[i].w>0.){vec3 w=uFl[i].xyz-vP;c+=al*uFc[i]*uFl[i].w*.8/(1.+dot(w,w)*1.5);}float g=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(g*.62,g*.5,g*.5),uPt.y);c+=uTin*uPt.w;float a=uPt.x*smoothstep(.35,.6,t.a);O=vec4(ton(c)*a,a);}`;
const VSR =
  COM +
  `uniform mat4 uVP;uniform vec4 uPo;out vec2 vU;void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vU=c;gl_Position=uVP*vec4(uPo.x+c.x*uPo.w,uPo.y,uPo.z+c.y*uPo.w,1.);}`;
const FSR =
  COM +
  `uniform vec3 uCo;uniform vec4 uRg;in vec2 vU;out vec4 O;void main(){float r=length(vU),a=atan(vU.x,-vU.y)/6.28318+.5;vec3 c;float k;if(uRg.x<.5){k=smoothstep(1.,.2,r)*uRg.y;O=vec4(0.,0.,0.,k);return;}
float w=fwidth(r)*1.2,an=smoothstep(.80-w,.80,r)*smoothstep(.93+w,.93,r),vita=step(a,uRg.y);vec3 hp=uRg.y>.5?mix(vec3(.95,.8,.3),vec3(.4,.85,.42),uRg.y*2.-1.):mix(vec3(.9,.22,.16),vec3(.95,.8,.3),uRg.y*2.);c=mix(vec3(.03),hp,vita)*an;k=an;float e=smoothstep(.70-w,.70,r)*smoothstep(.76+w,.76,r);c+=uCo*e;k=max(k,e);if(uRg.z>0.){float q=smoothstep(1.,.55,r)*smoothstep(.45,.75,r),d=step(.5,fract(a*12.+uT*.25))*smoothstep(.95,.955,r)*smoothstep(1.,.99,r);c+=uCo*(q*.35*(.8+.2*sin(uT*4.))+d*1.2)*uRg.z;}O=vec4(c*uRg.w,k*uRg.w);}`;
// scintille, fiamme, fumo, pioggia: tutti quadratini con la loro ricetta
const VSS =
  COM +
  `layout(location=0) in vec4 aA;layout(location=1) in vec4 aB;layout(location=2) in vec4 aC;layout(location=3) in vec4 aD;uniform mat4 uVP;uniform vec3 uCr,uCu;uniform float uIn,uPix;uniform vec3 uFoc;out vec2 vU,vW;out vec4 vC;flat out float vK,vR;out float vF;
// una goccia si vede solo se dietro di lei, a terra, c'è terreno scoperto: se no sembrerebbe che piova in casa
bool cielo(vec3 p){vec2 g=p.xz;if(p.y>0.&&uEye.y>p.y+.5)g=uEye.xz+(p.xz-uEye.xz)*(uEye.y/(uEye.y-p.y));return fuori(p.xz)>.6&&fuori(g)>.6;}
vec2 cade(float ph,float W){vec2 q=vec2(fract(ph*13.7),fract(ph*37.3));return uFoc.xz+(fract(q-uFoc.xz/W)-.5)*W;}
void main(){vec2 c=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;vU=c;vK=aB.x;vR=0.;float ph=aB.y;vec3 p=aA.xyz;float s=aA.w;vC=aC;vF=ph;vec3 X=uCr,Y=uCu;
if(vK<.5){Y=normalize(mix(vec3(0.,1.,0.),uCu,.45));s*=.94+.06*sin(uT*9.+ph*40.);p+=Y*s*.78;p.x+=sin(uT*3.1+ph*20.)*s*.04;X*=.62;}
else if(vK<2.5&&vK>1.5){float l=fract(ph+uT*aB.z);p.y+=l*aB.w;p.x+=l*l*.5*sin(ph*30.)+l*.25;p.z+=l*.2*cos(ph*50.);s*=.35+l*1.25;vC.a*=sin(l*3.1416)*smoothstep(0.,.12,l);}
else if(vK<3.5&&vK>2.5){float l=fract(ph+uT*aB.z);p.y+=l*aB.w;p.x+=sin(uT*2.+ph*44.)*.12*l;p.z+=cos(uT*1.7+ph*31.)*.12*l;vC.a*=1.-l;}
else if(vK<4.5&&vK>3.5){float l=fract(ph+uT*aB.z);p=mix(aA.xyz,aD.xyz,l);p.y+=sin(l*3.1416)*.12*(1.-l*.4);vC.a*=.8;}
else if(vK<5.5&&vK>4.5){X=vec3(1.,0.,0.);Y=vec3(0.,0.,-1.);p.x+=sin(uT*.13+ph*9.)*1.6;p.z+=cos(uT*.11+ph*7.)*1.2;vF=ph*50.;vR=aB.z;}
else if(vK<6.5&&vK>5.5){float l=fract(ph+uT*1.55),g=max(1.,uFoc.y/28.);vec2 b=cade(ph,uFoc.y);p=vec3(b.x+(1.-l)*.9*g,(1.-l)*7.*g-.3,b.y);Y=normalize(vec3(.13,1.,0.));s=.42*g;X=uCr*max(.011*g,uFoc.y*uPix)/s;vC.a*=.75+.5*fract(ph*91.);if(b.x<0.||b.y<0.||b.x>uMap.x||b.y>uMap.y||fuori(b)<.6||!cielo(p))s=0.;}
else if(vK<7.5&&vK>6.5){float l=fract(ph+uT*.13),g=max(1.,uFoc.y/28.);vec2 b=cade(ph,uFoc.y)+vec2(sin(uT*.8+ph*60.)*.35,cos(uT*.6+ph*45.)*.3);p=vec3(b.x,(1.-l)*5.5*g-.2,b.y);s=(.022+.02*fract(ph*7.))*g;if(b.x<0.||b.y<0.||b.x>uMap.x||b.y>uMap.y||!cielo(p))s=0.;}
else if(vK<8.5&&vK>7.5){p+=vec3(sin(uT*.5+ph*30.),.3*sin(uT*.8+ph*20.),cos(uT*.4+ph*41.))*.7;vC.a*=smoothstep(.1,.9,sin(uT*1.6+ph*50.));}
else if(vK>10.5&&vK<11.5){X=vec3(1.,0.,0.);Y=vec3(0.,0.,-1.);}
else if(vK>12.5&&vK<13.5){vec3 d=normalize(aD.xyz);X=d*aD.w;vec3 v=normalize(cross(d,cross(uCr,uCu)));Y=v;}
else if(vK>9.5&&vK<10.5){float a=aB.z;vec3 x=uCr*cos(a)+uCu*sin(a),y=-uCr*sin(a)+uCu*cos(a);X=x;Y=y;}
if(uIn<1.&&vK<9.)vC.a*=smoothstep(.85,1.,uIn);p+=(X*c.x+Y*c.y)*s;vW=p.xz;gl_Position=uVP*vec4(p,1.);}`;
const FSS =
  COM +
  NEBBIA +
  `in vec2 vU,vW;in vec4 vC;flat in float vK,vR;in float vF;out vec4 O;float no(vec2 p){return texture(uCol,vec3(p,11.)).a;}void main(){float r=length(vU),a=0.;vec3 c=vC.rgb;float add=1.;
if(vK<.5){vec2 u=vec2(vU.x,vU.y*.5+.5);float n=no(vec2(u.x*.09+vF,u.y*.12-uT*.42+vF*3.)),m=no(vec2(u.x*.2-vF,u.y*.22-uT*.7));u.x+=(n-.5)*1.5*u.y+(m-.5)*.7*u.y;float w=.62*pow(max(1.-u.y,0.),.62)*smoothstep(-.03,.16,u.y);float d=abs(u.x)/max(w,.001);a=smoothstep(1.,.25,d)*smoothstep(1.,.7,u.y);float k=a*(1.15-u.y*.75);c=mix(vC.rgb*vec3(1.,.32,.10),vC.rgb*vec3(1.,.72,.26),smoothstep(.18,.55,k));c=mix(c,vec3(1.,.95,.74),smoothstep(.55,.95,k));c*=1.35;a*=vC.a;}
else if(vK<1.5){a=pow(max(1.-r,0.),2.4)*vC.a;}
else if(vK<2.5){float n=no(vU*.11+vF);a=smoothstep(1.,.15,r+(n-.5)*.9)*vC.a;add=0.;}
else if(vK<4.5){a=smoothstep(1.,.2,r)*vC.a;}
else if(vK<5.5){float n=no(vU*.16+vec2(uT*.006+vF,vF*.7))*.65+no(vU*.33-vec2(uT*.009,vF))*.35;a=smoothstep(1.,.2,r)*smoothstep(.36,.74,n)*vC.a;if(vR>.5)a*=fuori(vW);add=0.;}
else if(vK<6.5){a=smoothstep(1.,.0,abs(vU.x))*smoothstep(1.,.2,abs(vU.y))*vC.a;add=.4;}
else if(vK<8.5){a=smoothstep(1.,.3,r)*vC.a;add=vK<7.5?0.:1.;}
else if(vK<10.5){float an=atan(vU.y,vU.x);float t=vF;float q=smoothstep(.20,.0,abs(r-.74+.16*an*an*.12))*smoothstep(1.9,.9,abs(an-mix(1.9,-1.9,t)));a=q*vC.a*smoothstep(1.,.6,t);}
else if(vK<11.5){a=(smoothstep(.12,.0,abs(r-.86))+smoothstep(.86,.2,r)*.12*step(r,.9))*vC.a;}
else if(vK<12.5){a=pow(max(1.-r,0.),1.4)*vC.a*1.4;}
else{a=smoothstep(1.,.0,abs(vU.y))*smoothstep(-1.,.9,vU.x)*smoothstep(1.,.92,vU.x)*vC.a;c=mix(c,vec3(1.),smoothstep(.5,1.,vU.x)*.6);}
if(a<.003)discard;O=vec4(c*a,a*(1.-add));}`;

let BANCO = null; // le tessere dei materiali, caricate una volta sola
async function tessere() {
  if (BANCO) return BANCO;
  const apri = u =>
    new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(new Error('materiali'));
      i.src = u;
    });
  return (BANCO = Promise.all([
    apri('arte/campo-colore.webp'),
    apri('arte/campo-rilievo.webp'),
    apri('arte/campo-dettagli.webp'),
    apri('arte/campo-sagome.webp')
  ]).catch(e => {
    BANCO = null;
    throw e;
  }));
}

// O: {sopra: dove vanno le scritte, qualita:'alta'|'bassa', grafica:'auto'|'bella'|'fluida', grado: da che gradino partire, gradoNuovo(i), lento(subito): non ce la fa, svelto: lo dica in fretta,
//   perso(): il browser ha staccato la grafica, quadro(): dopo ogni quadro, arrivo(id) e passo(casella): le miniature, bello: luci diffuse e fuoco da plastico, griglia, incl, dpr, fps: quadri fissi,
//   foto: si disegna solo a comando, veduta: una foto da ingrandire (nitida ovunque, senza pioggia e neve che cadono)}
export async function diorama(tela, O) {
  O = O || {};
  const [iC, iH, iD, iS] = await tessere(),
    bel_ = !!O.bello;
  const gl = tela.getContext('webgl2', {
    antialias: O.qualita !== 'bassa' && !bel_,
    alpha: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: !!O.foto
  });
  if (!gl) return null;
  const mob = O.qualita === 'bassa',
    LATO = mob ? 256 : 512;
  let perso = false;
  let andato = false;
  tela.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    perso = true;
    cancelAnimationFrame(raf);
    if (O.perso && !andato) O.perso();
  });
  const sh = (t, s) => {
    const x = gl.createShader(t);
    gl.shaderSource(x, s);
    gl.compileShader(x);
    return x;
  };
  const prog = (v, f) => {
    const p = gl.createProgram(),
      a = sh(gl.VERTEX_SHADER, v),
      b = sh(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, a);
    gl.attachShader(p, b);
    gl.linkProgram(p);
    p.a = a;
    p.b = b;
    return p;
  };
  const PR = {
    m: prog(VS, FSD(0)),
    g_: prog(VS, FSD(1)),
    a: prog(VSA, FSA),
    o: prog(VSO, FSO),
    t: prog(VST, FST),
    p: prog(VSP, FSP),
    r: prog(VSR, FSR),
    s: prog(VSS, FSS),
    n: prog(VSN, FSN)
  };
  if (bel_) {
    PR.g = prog(VSQ, FSG);
    PR.q = prog(VSQ, FSQ);
  }
  // i programmi si preparano in parallelo: si aspetta senza bloccare la pagina, quando il dispositivo lo sa fare
  const par = gl.getExtension('KHR_parallel_shader_compile');
  if (par)
    for (let i = 0; i < 400 && Object.values(PR).some(p => !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)); i++)
      await new Promise(r => setTimeout(r, 16));
  for (const k in PR) {
    const p = PR[k];
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn('diorama', k, gl.getProgramInfoLog(p), gl.getShaderInfoLog(p.a), gl.getShaderInfoLog(p.b));
      return null;
    }
    p.u = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) {
      const a = gl.getActiveUniform(p, i),
        nm = a.name.replace(/\[0\]$/, '');
      p.u[nm] = gl.getUniformLocation(p, a.name);
    }
  }
  /* ---- materiali: colore e altezza, normali calcolate dall'altezza */
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const TC = gl.createTexture(),
    TN = gl.createTexture();
  {
    const c = document.createElement('canvas');
    c.width = c.height = LATO;
    const g = c.getContext('2d', {willReadFrequently: true}),
      liv = round(Math.log2(LATO)) + 1;
    for (const [T, F] of [
      [TC, gl.RGBA8],
      [TN, gl.RG8]
    ]) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, T);
      gl.texStorage3D(gl.TEXTURE_2D_ARRAY, liv, F, LATO, LATO, 32);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, mob ? 2 : 4);
    }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    const sc = iC.naturalWidth / 5,
      sh_ = iH.naturalWidth / 5;
    const sd = iD.naturalWidth / 4,
      ss = iS.naturalWidth / 4;
    for (let i = 0; i < 32; i++) {
      // venti materiali che si ripetono, poi i dettagli: finestre, porte, foglie
      const de = i > 19,
        q0 = de ? i - 20 : i,
        nc = de ? 4 : 5,
        x = q0 % nc,
        y = floor(q0 / nc),
        lh = de ? ss : sh_,
        lc = de ? sd : sc;
      g.drawImage(de ? iS : iH, x * lh, y * lh, lh, lh, 0, 0, LATO, LATO);
      const H = g.getImageData(0, 0, LATO, LATO).data;
      g.drawImage(de ? iD : iC, x * lc, y * lc, lc, lc, 0, 0, LATO, LATO);
      const D = g.getImageData(0, 0, LATO, LATO),
        d = D.data,
        n = new Uint8Array(LATO * LATO * 2),
        L = LATO - 1,
        k = (LATO / 512) * 2.1;
      for (let b = 0; b < LATO; b++)
        for (let a = 0; a < LATO; a++) {
          const q = b * LATO + a,
            h = (u, v) => H[((v & L) * LATO + (u & L)) * 4] / 255;
          d[q * 4 + 3] = H[q * 4];
          n[q * 2] = cl(-(h(a + 1, b) - h(a - 1, b)) * k * 0.5 + 0.5) * 255;
          n[q * 2 + 1] = cl(-(h(a, b + 1) - h(a, b - 1)) * k * 0.5 + 0.5) * 255;
        }
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, TC);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LATO, LATO, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(d.buffer));
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, TN);
      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, LATO, LATO, 1, gl.RG, gl.UNSIGNED_BYTE, n);
      if (i % 5 === 4) await new Promise(r => setTimeout(r, 0));
    }
    for (const T of [TC, TN]) {
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, T);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    }
  }
  const tex = f => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f === gl.NEAREST ? f : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  };
  const Tl = tex(gl.LINEAR),
    Tf = tex(gl.LINEAR),
    Ti = tex(gl.NEAREST),
    Td = tex(gl.LINEAR),
    Tr = tex(gl.NEAREST),
    Tn = tex(gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 18, 22, 255]));
  // il terreno può essere un'immagine del master: una mappa vista dall'alto, stesa sotto la griglia
  const Tz = tex(gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([90, 80, 70, 255]));
  let conIm = 0,
    schi = 0;
  const Tt = tex(gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  function sfondo(im) {
    conIm = im ? 1 : 0;
    if (im) {
      const c = document.createElement('canvas'),
        k = min(
          1,
          min(mob ? (max(im.width, im.height) > 2200 ? 3072 : 2048) : 4096, gl.getParameter(gl.MAX_TEXTURE_SIZE)) / max(im.width, im.height)
        );
      c.width = max(1, round(im.width * k));
      c.height = max(1, round(im.height * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      gl.activeTexture(gl.TEXTURE9);
      gl.bindTexture(gl.TEXTURE_2D, Tz);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, mob ? 2 : 6);
    }
    sveglia();
  }
  const DS = mob ? 1024 : 2048,
    To = tex(gl.LINEAR);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, DS, DS);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  const FO = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, FO);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, To, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  const forma = () => {
    const o = {v: gl.createVertexArray(), b: gl.createBuffer(), n: 0};
    gl.bindVertexArray(o.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, PASSO, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.BYTE, true, PASSO, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, PASSO, 16);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, PASSO, 24);
    gl.enableVertexAttribArray(4);
    gl.vertexAttribIPointer(4, 4, gl.UNSIGNED_BYTE, PASSO, 28);
    return o;
  };
  const riempi = (o, m) => {
    gl.bindVertexArray(o.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    gl.bufferData(gl.ARRAY_BUFFER, m.dati(), gl.STATIC_DRAW);
    o.n = m.n;
    return o;
  };
  // il campo si taglia a riquadri: si disegnano solo quelli inquadrati, dal più vicino, prima le cose e poi il terreno. Quello che sta dietro non costa quasi niente
  const multi = gl.getExtension('WEBGL_multi_draw');
  let PZ = null;
  function spezza(m, w, h, k) {
    const S = max(4, ceil(max(w, h) / k)),
      nx = ceil(w / S),
      ny = ceil(h / S),
      N = nx * ny,
      T = m.n / 3,
      f = new Float32Array(m.b, 0, m.n * 8),
      u8 = new Uint8Array(m.b),
      i8 = new Int8Array(m.b),
      u = new Uint32Array(m.b, 0, m.n * 8),
      q = new Uint16Array(T),
      n = new Uint32Array(N * 2 + 1),
      R = Array.from({length: N}, () => ({x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9}));
    for (let i = 0; i < T; i++) {
      const a = i * 24,
        x = (f[a] + f[a + 8] + f[a + 16]) / 3 - i8[i * 96 + 12] * 2e-4,
        z = (f[a + 2] + f[a + 10] + f[a + 18]) / 3 - i8[i * 96 + 14] * 2e-4,
        /* una faccia sul confine sta col pezzo a cui appartiene */ c =
          min(ny - 1, max(0, floor(z / S))) * nx + min(nx - 1, max(0, floor(x / S))),
        t = u8[i * 96 + 29] & F_SUOLO ? N + c : c,
        o = R[c];
      q[i] = t;
      n[t + 1]++;
      for (let j = 0; j < 24; j += 8) {
        const X = f[a + j],
          Y = f[a + j + 1],
          Z = f[a + j + 2];
        if (X < o.x0) o.x0 = X;
        if (X > o.x1) o.x1 = X;
        if (Y < o.y0) o.y0 = Y;
        if (Y > o.y1) o.y1 = Y;
        if (Z < o.z0) o.z0 = Z;
        if (Z > o.z1) o.z1 = Z;
      }
    }
    for (let i = 0; i < N * 2; i++) n[i + 1] += n[i];
    const w0 = n.slice(),
      d = new Uint32Array(m.n * 8);
    for (let i = 0; i < T; i++) {
      let a = i * 24,
        b = w0[q[i]]++ * 24;
      for (let j = 0; j < 24; j++) d[b++] = u[a++];
    }
    R.forEach((o, c) => {
      o.a = n[c] * 3;
      o.an = (n[c + 1] - n[c]) * 3;
      o.b = n[N + c] * 3;
      o.bn = (n[N + c + 1] - n[N + c]) * 3;
      o.cx = (o.x0 + o.x1) / 2;
      o.cy = (o.y0 + o.y1) / 2;
      o.cz = (o.z0 + o.z1) / 2;
      o.c = c;
    });
    return {
      S,
      nx,
      ny,
      R: R.filter(o => o.an + o.bn),
      dati: () => new Uint8Array(d.buffer),
      n: m.n,
      A: new Int32Array(N),
      B: new Int32Array(N)
    };
  }
  // i riquadri dentro la camera, dal più vicino
  function inVista() {
    const m = VP,
      P = [];
    for (const [r, g] of [
      [0, 1],
      [0, -1],
      [1, 1],
      [1, -1],
      [2, 1],
      [2, -1]
    ])
      P.push([m[3] + g * m[r], m[7] + g * m[4 + r], m[11] + g * m[8 + r], m[15] + g * m[12 + r]]);
    const o = [];
    for (const c of PZ.R) {
      let ok = true;
      for (const p of P)
        if (
          p[0] * (p[0] > 0 ? c.x1 : c.x0) + p[1] * (p[1] > 0 ? c.y1 : c.y0) + p[2] * (p[2] > 0 ? c.z1 : c.z0) + p[3] <
          -0.4 * (abs(p[0]) + abs(p[1]) + abs(p[2]))
        ) {
          ok = false;
          break;
        }
      if (ok) {
        c.d = (c.cx - eye[0]) ** 2 + (c.cy - eye[1]) ** 2 + (c.cz - eye[2]) ** 2;
        o.push(c);
      }
    }
    return o.sort((a, b) => a.d - b.d);
  }
  const tira = (L, a, n) => {
    let k = 0;
    for (const c of L)
      if (c[n]) {
        PZ.A[k] = c[a];
        PZ.B[k++] = c[n];
      }
    if (!k) return;
    if (multi && k > 1) multi.multiDrawArraysWEBGL(gl.TRIANGLES, PZ.A, 0, PZ.B, 0, k);
    else for (let i = 0; i < k; i++) gl.drawArrays(gl.TRIANGLES, PZ.A[i], PZ.B[i]);
  };
  const G_ = forma(),
    Gb = riempi(forma(), base()),
    ANTE = {},
    anteDi = h => {
      const k = h.toFixed(2);
      return ANTE[k] || (ANTE[k] = riempi(forma(), anta('1', h)));
    };
  // quello che si aggiunge a un campo già fatto: le cose dei posti, che cambiano coi segnalini, e la gente che passa
  const Gq = forma();
  let EX = null,
    VI = null;
  const lumi = () => (EX ? C.luci().concat(EX.lumi) : C.luci());
  function aggiunte(m) {
    EX = m || null;
    if (m) riempi(Gq, m.malla);
    else Gq.n = 0;
    if (C) {
      ombre();
      luci(true);
      sprite();
      sveglia();
    }
  }
  // v: {tipi:[malla…], passo(t,d)→[{d:Float32Array,n}…] (12 numeri a testa: x y z giro, r g b scala, passo ampiezza modo rollio), lumi:[x y z s r g b a…]}
  function vita(v) {
    if (VI)
      VI.g.forEach(o => {
        gl.deleteVertexArray(o.v);
        gl.deleteBuffer(o.b);
        gl.deleteBuffer(o.i);
      });
    VI = v
      ? {
          g: v.tipi.map(m => {
            const o = riempi(forma(), m);
            o.i = gl.createBuffer();
            gl.bindVertexArray(o.v);
            gl.bindBuffer(gl.ARRAY_BUFFER, o.i);
            for (let i = 0; i < 3; i++) {
              gl.enableVertexAttribArray(5 + i);
              gl.vertexAttribPointer(5 + i, 4, gl.FLOAT, false, 48, i * 16);
              gl.vertexAttribDivisor(5 + i, 1);
            }
            return o;
          }),
          v
        }
      : null;
    sveglia();
  }
  const Gn = {v: gl.createVertexArray(), b: gl.createBuffer(), n: 0};
  gl.bindVertexArray(Gn.v);
  gl.bindBuffer(gl.ARRAY_BUFFER, Gn.b);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
  const Ga = {v: gl.createVertexArray(), b: gl.createBuffer(), n: 0};
  gl.bindVertexArray(Ga.v);
  gl.bindBuffer(gl.ARRAY_BUFFER, Ga.b);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 16, 0);
  const gocce = () => {
    const o = {v: gl.createVertexArray(), b: gl.createBuffer(), n: 0};
    gl.bindVertexArray(o.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.b);
    for (let i = 0; i < 4; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 64, i * 16);
      gl.vertexAttribDivisor(i, 1);
    }
    return o;
  };
  const Gs = gocce(),
    Gx = gocce(),
    V0 = gl.createVertexArray();

  /* ---------------------------------------------------------------- il campo */
  let C = null,
    M = null,
    raf = 0,
    vivo = false,
    t0 = performance.now(),
    inA = 1,
    inT = 0,
    PW = 1,
    PH = 1,
    porte = [],
    neb = false,
    occhi = [],
    luciX = [],
    rado = 1;
  const LP = 10,
    FP = 8;
  let DP = 24;
  const tl = document.createElement('canvas'),
    gl2 = tl.getContext('2d'),
    tf = document.createElement('canvas'),
    gf = tf.getContext('2d'),
    tv = document.createElement('canvas'),
    gv = tv.getContext('2d'),
    te = document.createElement('canvas'),
    ge = te.getContext('2d'),
    tp = document.createElement('canvas'),
    gp = tp.getContext('2d'),
    td = document.createElement('canvas'),
    gd = td.getContext('2d');
  const su = (T, c) => {
    gl.bindTexture(gl.TEXTURE_2D, T);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
  };
  const formaK = c =>
    c.P
      ? [
          c.w,
          c.h,
          c.P.join(''),
          c.Q.join(''),
          c.N.join('').replace(/[AK]/g, 'D'),
          c.O.join('').replace(/[AK]/g, 'D'),
          JSON.stringify(c.a),
          c.mb ? 1 : 0,
          c.muro,
          c.seme,
          c.tipo
        ].join('|')
      : '';
  let fk = '',
    ck = '';
  function campo(c, o) {
    o = o || {};
    const k = formaK(c);
    if (!o.nuovo && M && k && k === fk) {
      C = c;
      const cc = c.ora + (c.meteo ? 1 : 0);
      for (const p of porte) {
        p.k = p.d ? c.O[p.y * (c.w + 1) + p.x] : c.N[p.y * c.w + p.x];
        p.ap = p.k === 'A' ? 1 : 0;
      }
      tetti();
      if (cc !== ck) {
        ck = cc;
        ombre();
      }
      if (o.neb != null) neb = o.neb;
      luci(true);
      nebbia(true);
      sprite();
      sveglia();
      return;
    }
    fk = k;
    ck = c.ora + (c.meteo ? 1 : 0);
    C = c;
    const w = c.w,
      h = c.h;
    DP = w * h > 2600 ? (mob ? 10 : 14) : 24;
    M = c.costruisci ? c.costruisci() : costruisciMalla(c);
    PZ = spezza(M.malla, w, h, c.citta ? 10 : 6);
    riempi(G_, PZ);
    veli();
    tetti();
    gl.bindVertexArray(Ga.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, Ga.b);
    gl.bufferData(gl.ARRAY_BUFFER, M.acqua, gl.STATIC_DRAW);
    Ga.n = M.acqua.length / 4;
    const era = porte;
    porte = M.porte.map(p => {
      const v = era.find(q => q.x === p.x && q.y === p.y && q.d === p.d),
        ap = p.k === 'A' ? 1 : 0;
      return Object.assign(p, {ap, a: v && !o.nuovo ? v.a : ap});
    });
    // che materiale c'è in ogni punto: dove il fondo è naturale i confini si mescolano
    const K = c.fondi && mob ? 10 : 16,
      I = c.fondi ? c.fondi(K) : new Uint8Array(w * K * h * K * 2),
      f = (x, y) => c.f(x, y);
    if (!c.fondi)
      for (let y = 0; y < h * K; y++)
        for (let x = 0; x < w * K; x++) {
          const X = x / K,
            Y = y / K,
            a = floor(X),
            b = floor(Y),
            F = f(a, b),
            i = (y * w * K + x) * 2;
          let m = F.m || 0,
            n = F.nat ? 1 : 0;
          if (n) {
            const u = X + (rumore(X * 1.5, Y * 1.5) - 0.5) * 1.15,
              v = Y + (rumore(X * 1.5 + 40, Y * 1.5 + 9) - 0.5) * 1.15,
              G = c.dentro(floor(u), floor(v)) ? f(floor(u), floor(v)) : F;
            if (G.nat) m = G.m;
          }
          I[i] = m;
          I[i + 1] = n * 255;
        }
    gl.bindTexture(gl.TEXTURE_2D, Ti);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG8, w * K, h * K, 0, gl.RG, gl.UNSIGNED_BYTE, I);
    macchie(o.segni);
    tl.width = w * LP;
    tl.height = h * LP;
    tf.width = tv.width = te.width = tp.width = w * FP;
    tf.height = tv.height = te.height = tp.height = h * FP;
    ge.fillStyle = '#000';
    ge.fillRect(0, 0, te.width, te.height);
    svel = new Uint8Array(w * h);
    luceK = '';
    reg = new Uint8Array(w * h * 4);
    gl.bindTexture(gl.TEXTURE_2D, Tr);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, reg);
    ombre();
    if (o.nuovo) {
      occhi = [];
      luciX = [];
      noti = null;
      for (const p of PD.values()) {
        p.x = null;
        p.q = [];
      }
      inA = o.monta === false ? 1 : 0;
      inT = performance.now();
      riquadra(o.monta !== false);
    }
    if (o.neb != null) neb = o.neb;
    luci(true);
    nebbia(true);
    sprite();
    sveglia();
  }
  /* ---- il tetto in pianta: chiaro dove si vede il cielo, un filo più largo per coprire i muri */
  function tetti() {
    const q = C.riparo_ ? C.riparo_() : 'fuori';
    sotto = SOTTO.test(C.tipo);
    chiuso = q === 'dentro';
    misto = q === 'misto';
    const t = tetti.c || (tetti.c = document.createElement('canvas')),
      g = t.getContext('2d'),
      K = 8;
    if (!misto) {
      t.width = t.height = 1;
      g.fillStyle = chiuso ? '#000' : '#fff';
      g.fillRect(0, 0, 1, 1);
    } else {
      const T = C.tetto(),
        b = 0.12 * K;
      t.width = C.w * K;
      t.height = C.h * K;
      g.fillStyle = '#000';
      g.fillRect(0, 0, t.width, t.height);
      g.fillStyle = '#fff';
      for (let y = 0; y < C.h; y++)
        for (let x = 0; x < C.w;) {
          if (T[y * C.w + x]) {
            x++;
            continue;
          }
          const a = x;
          while (x < C.w && !T[y * C.w + x]) x++;
          g.fillRect(a * K - b, y * K - b, (x - a) * K + 2 * b, K + 2 * b);
        }
    }
    gl.activeTexture(gl.TEXTURE13);
    su(Tt, t);
  }
  // il velo sopra quello che il gruppo non ha ancora visto: un piano per ogni riquadro, coi fianchi dove il plastico finisce
  function veli() {
    Gn.n = 0;
    if (!C.P) return;
    const {S, nx, R} = PZ,
      L = [],
      w = C.w,
      h = C.h,
      B = -1.15,
      H = new Float32Array(w * h).fill(B),
      q = (a, b, c, d) => L.push(...a, ...b, ...c, ...a, ...c, ...d),
      qh = (x, y) => (C.dentro(x, y) ? H[y * w + x] : B);
    // alto quanto quello che copre, così fra un riquadro disegnato e uno velato non resta una fessura
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const F = C.f(x, y);
        if (F.vuoto || F.nulla) continue;
        let m = M.alt(x + 0.5, y + 0.5);
        for (const [a, b] of [
          [0.02, 0.02],
          [0.98, 0.02],
          [0.02, 0.98],
          [0.98, 0.98]
        ])
          m = max(m, M.alt(x + a, y + b));
        H[y * w + x] = ceil((m + 0.04) * 4) / 4;
      }
    for (const o of R) {
      const X = (o.c % nx) * S,
        Y = floor(o.c / nx) * S,
        x1 = min(w, X + S),
        y1 = min(h, Y + S);
      o.v = L.length / 3;
      for (let y = Y; y < y1; y++)
        for (let x = X; x < x1;) {
          const t = H[y * w + x];
          if (t === B) {
            x++;
            continue;
          }
          const a = x;
          while (x < x1 && H[y * w + x] === t) x++;
          q([a, t, y + 1], [x, t, y + 1], [x, t, y], [a, t, y]);
          const l = a === X ? B : qh(a - 1, y),
            r = x === x1 ? B : qh(x, y);
          if (l < t) q([a, l, y], [a, l, y + 1], [a, t, y + 1], [a, t, y]);
          if (r < t) q([x, r, y + 1], [x, r, y], [x, t, y], [x, t, y + 1]);
          for (let i = a; i < x; i++) {
            const g = y === y1 - 1 ? B : qh(i, y + 1),
              u = y === Y ? B : qh(i, y - 1);
            if (g < t) q([i, g, y + 1], [i + 1, g, y + 1], [i + 1, t, y + 1], [i, t, y + 1]);
            if (u < t) q([i + 1, u, y], [i, u, y], [i, t, y], [i + 1, t, y]);
          }
        }
      o.vn = L.length / 3 - o.v;
    }
    gl.bindVertexArray(Gn.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, Gn.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW);
    Gn.n = L.length / 3;
  }
  // le caselle che si vedono o si ricordano, larghe di manica: dicono quali riquadri si possono lasciare sotto il velo
  let svel = new Uint8Array(1);
  function svela() {
    const w = C.w,
      h = C.h,
      u = (x, y) => {
        x = floor(x);
        y = floor(y);
        for (let b = -1; b < 2; b++)
          for (let a = -1; a < 2; a++) if (x + a >= 0 && y + b >= 0 && x + a < w && y + b < h) svel[(y + b) * w + x + a] = 1;
      };
    if (noti)
      noti.forEach((v, i) => {
        if (v) svel[i] = 1;
      });
    for (const e of occhi) {
      const ox = e.x + 0.5,
        oy = e.y + 0.5,
        P = C.occhio(ox, oy),
        n = P.length;
      u(ox, oy);
      for (let i = 0; i < n; i += 2) {
        const ax = P[i],
          ay = P[i + 1],
          bx = P[(i + 2) % n],
          by = P[(i + 3) % n],
          k = max(1, ceil(hypot(bx - ax, by - ay)));
        for (let j = 0; j < k; j++) {
          const x = ax + ((bx - ax) * j) / k,
            y = ay + ((by - ay) * j) / k,
            m = ceil(hypot(x - ox, y - oy));
          for (let q = 1; q <= m; q++) u(ox + ((x - ox) * q) / m, oy + ((y - oy) * q) / m);
        }
      }
    }
    for (const o of PZ.R) {
      let v = false;
      for (let y = max(0, floor(o.z0 - 0.4)); y <= min(h - 1, floor(o.z1 + 0.4)) && !v; y++)
        for (let x = max(0, floor(o.x0 - 0.4)); x <= min(w - 1, floor(o.x1 + 0.4)); x++)
          if (svel[y * w + x]) {
            v = true;
            break;
          }
      o.vis = v;
    }
  }
  // sotto il velo restano comunque le caselle accese e le aree: si vedono anche dove il gruppo non è mai stato
  const acceso = o => o.reg || aree.some(a => a.x + a.r + 1 > o.x0 && a.x - a.r - 1 < o.x1 && a.y + a.r + 1 > o.z0 && a.y - a.r - 1 < o.z1);
  /* ---- le macchie per terra: l'ombra vicino ai muri e sotto le cose, le tonalità larghe, il sangue e le bruciature */
  let segni = [];
  function macchie(s) {
    if (s) segni = s;
    const w = C.w,
      h = C.h;
    td.width = w * DP;
    td.height = h * DP;
    gd.setTransform(1, 0, 0, 1, 0, 0);
    gd.fillStyle = '#808080';
    gd.fillRect(0, 0, td.width, td.height);
    if (C.macchie) {
      C.macchie(gd, DP);
      su(Td, td);
      return;
    }
    const R = (i => () => {
      i = (i * 16807) % 2147483647;
      return i / 2147483647;
    })((C.seme % 2147483000) + 7);
    for (let i = 0; i < (w * h) / 6; i++) {
      const x = R() * w * DP,
        y = R() * h * DP,
        r = (1.5 + R() * 3.5) * DP,
        g = gd.createRadialGradient(x, y, 0, x, y, r),
        v = R() < 0.5 ? '0,0,0' : '255,236,200';
      g.addColorStop(0, `rgba(${v},${0.05 + R() * 0.08})`);
      g.addColorStop(1, `rgba(${v},0)`);
      gd.fillStyle = g;
      gd.fillRect(x - r, y - r, r * 2, r * 2);
    }
    gd.lineCap = 'round';
    const linea = (x0, y0, x1, y1, k) => {
      for (const [l, a] of [
        [1.5, 0.05],
        [1.05, 0.07],
        [0.7, 0.1],
        [0.42, 0.14]
      ]) {
        gd.strokeStyle = `rgba(0,0,0,${a * k})`;
        gd.lineWidth = l * DP;
        gd.beginPath();
        gd.moveTo(x0 * DP, y0 * DP);
        gd.lineTo(x1 * DP, y1 * DP);
        gd.stroke();
      }
    };
    const alto = (x, y) => (C.dentro(x, y) ? (C.P[y * w + x] === 'C' ? 8 : C.f(x, y).vuoto || C.f(x, y).nulla ? -9 : C.Q[y * w + x]) : -9);
    for (let d = 0; d < 2; d++)
      for (let y = 0; y < (d ? h : h + 1); y++)
        for (let x = 0; x < (d ? w + 1 : w); x++) {
          const k = d ? C.O[y * (w + 1) + x] : C.N[y * w + x],
            a = d ? alto(x - 1, y) : alto(x, y - 1),
            b = alto(x, y),
            X1 = d ? x : x + 1,
            Y1 = d ? y + 1 : y;
          if (k !== '.') linea(x, y, X1, Y1, /[56]/.test(k) ? 0.5 : 1);
          else if (abs(a - b) >= 2 && a > -9 && b > -9) linea(x, y, X1, Y1, min(1, abs(a - b) * 0.25));
        }
    C.a.forEach(a => {
      const K = COSE[a[0]],
        z = K.z || (K.b ? [0.8, 0.8] : [0.5, 0.5]);
      if (a[0] === 'tappeto' || a[0] === 'candela' || a[0] === 'torcia') return;
      const kk = /^(albero|abete)$/.test(a[0]) ? 2.1 : 1;
      gd.save();
      gd.translate(a[1] * DP, a[2] * DP);
      gd.rotate(-a[3]);
      gd.scale((z[0] * 0.5 + 0.32) * DP * kk, (z[1] * 0.5 + 0.32) * DP * kk);
      const g = gd.createRadialGradient(0, 0, 0.35, 0, 0, 1);
      g.addColorStop(0, 'rgba(0,0,0,' + (kk > 1 ? 0.34 : 0.62) + ')');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      gd.fillStyle = g;
      gd.beginPath();
      gd.arc(0, 0, 1, 0, 7);
      gd.fill();
      gd.restore();
    });
    segni.forEach(macchia);
    su(Td, td);
  }
  function macchia(s) {
    const [x, y, k, r] = s,
      R = (i => () => {
        i = (i * 16807) % 2147483647;
        return i / 2147483647;
      })(floor(x * 977 + y * 131) + 11);
    gd.save();
    gd.translate(x * DP, y * DP);
    if (k === 's') {
      for (let i = 0; i < 13; i++) {
        const a = R() * 7,
          d = i ? R() * r * 0.95 : 0,
          q = (i ? 0.08 + R() * 0.2 : 0.55) * r * DP;
        gd.fillStyle = `rgba(${(70 + R() * 30) | 0},10,8,${0.42 + R() * 0.3})`;
        gd.beginPath();
        gd.ellipse(cos(a) * d * DP, sin(a) * d * DP, q, q * (0.6 + R() * 0.4), a, 0, 7);
        gd.fill();
      }
    } else {
      const g = gd.createRadialGradient(0, 0, 0, 0, 0, r * DP);
      g.addColorStop(0, 'rgba(6,4,4,.86)');
      g.addColorStop(0.6, 'rgba(14,9,7,.62)');
      g.addColorStop(1, 'rgba(20,12,8,0)');
      gd.fillStyle = g;
      gd.beginPath();
      for (let i = 0; i <= 26; i++) {
        const a = (i / 26) * PI * 2,
          q = r * DP * (0.82 + R() * 0.2);
        gd.lineTo(cos(a) * q, sin(a) * q);
      }
      gd.fill();
    }
    gd.restore();
  }
  function segna(x, y, k, r) {
    segni.push([x, y, k, r]);
    if (segni.length > 40) segni.shift();
    if (C) {
      macchia([x, y, k, r]);
      su(Td, td);
    }
  }
  /* ---- il sole e le ombre lunghe */
  let SM = null,
    CI = CIELO.giorno,
    chiuso = false,
    misto = false,
    sotto = false;
  const cielo = () => {
    CI = CIELO[C.ora] || CIELO.giorno;
    const l = sotto && LUCE_SOTTO[C.ora];
    if (l) CI = {s: [0, 0, 0], d: [0.2, 0.9, 0.3], c: [0.86 * l, 0.84 * l, 0.9 * l], t: [0.5 * l, 0.46 * l, 0.45 * l], n: CI.n};
  };
  function ombre() {
    cielo();
    const w = C.w,
      h = C.h,
      d = nor(CI.d),
      c = [w / 2, 0, h / 2],
      r = hypot(w, h) / 2 + 2,
      e = [c[0] + d[0] * 60, 60 * d[1], c[2] + d[2] * 60],
      V = guardaA(e, c, [0, 1, 0.01]);
    SM = mul(orto(-r, r, -r * max(0.55, d[1]) - 2, r * max(0.55, d[1]) + 2, 20, 100), V);
    gl.bindFramebuffer(gl.FRAMEBUFFER, FO);
    gl.viewport(0, 0, DS, DS);
    gl.clearDepth(1);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    if (CI.s[0] > 0) {
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1.6, 3);
      gl.useProgram(PR.o);
      gl.uniformMatrix4fv(PR.o.u.uVP, false, SM);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, TC);
      gl.uniform1i(PR.o.u.uCol, 2);
      gl.bindVertexArray(G_.v);
      gl.drawArrays(gl.TRIANGLES, 0, G_.n);
      if (Gq.n) {
        gl.bindVertexArray(Gq.v);
        gl.drawArrays(gl.TRIANGLES, 0, Gq.n);
      }
      gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  /* ---- le luci in pianta: ogni fiamma illumina solo quello che raggiunge */
  const poli = (g, P, k) => {
    g.beginPath();
    for (let i = 0; i < P.length; i += 2) g.lineTo(P[i] * k, P[i + 1] * k);
    g.closePath();
  };
  const LUM = {};
  function lume(g, x, y, r, c, f, k, fisso) {
    const J = mob
      ? [[0, 0]]
      : [
          [0, 0],
          [0.11, 0.05],
          [-0.06, 0.1],
          [-0.05, -0.12]
        ];
    for (const [a, b] of J) {
      const key = fisso && `${x.toFixed(2)},${y.toFixed(2)},${r},${a}`;
      let P = key && LUM[key];
      if (!P) {
        P = C.occhio(x + a, y + b, r * 2);
        if (key) LUM[key] = P;
      }
      const G = g.createRadialGradient(x * k, y * k, 0, x * k, y * k, r * 2 * k),
        q = f / J.length;
      for (const [t, v] of [
        [0, 1],
        [0.08, 0.92],
        [0.2, 0.66],
        [0.35, 0.42],
        [0.5, 0.25],
        [0.7, 0.1],
        [0.86, 0.03],
        [1, 0]
      ])
        G.addColorStop(t, 'rgba(' + c.map(z => round(cl(z) * 255)).join() + `,${(v * q).toFixed(3)})`);
      g.fillStyle = G;
      poli(g, P, k);
      g.fill();
    }
  }
  let luceK = '';
  const LS = document.createElement('canvas'),
    gls = LS.getContext('2d');
  function luci(tutto) {
    if (!C) return;
    const w = C.w,
      h = C.h,
      fz = C.ora === 'giorno' ? 0.34 : C.ora === 'tramonto' ? 0.72 : 1;
    if (tutto || luceK !== C.ver + C.ora) {
      luceK = C.ver + C.ora;
      for (const k in LUM) delete LUM[k];
      LS.width = w * LP;
      LS.height = h * LP;
      gls.fillStyle = '#000';
      gls.fillRect(0, 0, LS.width, LS.height);
      gls.globalCompositeOperation = 'lighter';
      lumi().forEach(l => lume(gls, l.x, l.y, l.r, l.c, 0.62 * fz, LP, true));
      gls.globalCompositeOperation = 'source-over';
    }
    gl2.globalCompositeOperation = 'copy';
    gl2.drawImage(LS, 0, 0);
    gl2.globalCompositeOperation = 'lighter';
    luciX.forEach(l => lume(gl2, l.x, l.y, l.r, l.c, 0.6 * fz, LP));
    if (C.ora === 'buio')
      occhi.forEach(e => {
        if (e.s > 1.6) {
          const P = C.occhio(e.x + 0.5, e.y + 0.5, e.s),
            X = (e.x + 0.5) * LP,
            Y = (e.y + 0.5) * LP,
            G = gl2.createRadialGradient(X, Y, 0, X, Y, e.s * LP);
          G.addColorStop(0, 'rgba(84,92,124,.30)');
          G.addColorStop(0.8, 'rgba(70,78,108,.20)');
          G.addColorStop(1, 'rgba(60,70,100,0)');
          gl2.fillStyle = G;
          poli(gl2, P, LP);
          gl2.fill();
        } else {
          const X = (e.x + 0.5) * LP,
            Y = (e.y + 0.5) * LP,
            G = gl2.createRadialGradient(X, Y, 0, X, Y, 1.7 * LP);
          G.addColorStop(0, 'rgba(90,86,92,.3)');
          G.addColorStop(1, 'rgba(90,86,92,0)');
          gl2.fillStyle = G;
          gl2.fillRect(X - 2 * LP, Y - 2 * LP, 4 * LP, 4 * LP);
        }
      });
    gl2.globalCompositeOperation = 'source-over';
    su(Tl, tl);
  }
  /* ---- quello che si vede, quello che si ricorda, quello che è ancora nebbia */
  let nT = 1,
    noti = null;
  function nebbia(subito) {
    if (!C) return;
    if (!neb) {
      return;
    }
    if (C.velo) {
      C.velo(gf, FP);
      su(Tf, tf);
      nT = 1;
      return;
    }
    if (C.citta) return;
    const w = tf.width,
      h = tf.height;
    gp.globalCompositeOperation = 'copy';
    gp.drawImage(tf, 0, 0);
    gv.globalCompositeOperation = 'source-over';
    gv.fillStyle = '#000';
    gv.fillRect(0, 0, w, h);
    gv.fillStyle = '#fff';
    gv.strokeStyle = '#fff';
    gv.lineJoin = 'round';
    gv.lineWidth = FP * 0.55;
    occhi.forEach(e => {
      poli(gv, C.occhio(e.x + 0.5, e.y + 0.5), FP);
      gv.fill();
      gv.stroke();
    });
    if (C.ora === 'buio') {
      const m = nebbia.m || (nebbia.m = document.createElement('canvas'));
      m.width = w;
      m.height = h;
      const g = m.getContext('2d');
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      const alone = (x, y, r) => {
        const G = g.createRadialGradient(x * FP, y * FP, 0, x * FP, y * FP, r * FP);
        G.addColorStop(0, '#fff');
        G.addColorStop(0.78, '#fff');
        G.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = G;
      };
      C.luci()
        .concat(luciX)
        .forEach(l => {
          const P = C.occhio(l.x, l.y, l.r * 2);
          alone(l.x, l.y, l.r * 1.9);
          poli(g, P, FP);
          g.fill();
          g.strokeStyle = g.fillStyle;
          g.lineWidth = FP * 0.5;
          g.stroke();
        });
      occhi.forEach(e => {
        alone(e.x + 0.5, e.y + 0.5, (e.s || 1.5) + 0.8);
        g.fillRect(0, 0, w, h);
      });
      gv.globalCompositeOperation = 'multiply';
      gv.drawImage(m, 0, 0);
      gv.globalCompositeOperation = 'source-over';
    }
    if (noti) {
      ge.fillStyle = '#fff';
      for (let y = 0; y < C.h; y++)
        for (let x = 0; x < C.w; x++) if (noti[y * C.w + x]) ge.fillRect((x - 0.28) * FP, (y - 0.28) * FP, FP * 1.56, FP * 1.56);
    }
    ge.globalCompositeOperation = 'lighten';
    ge.drawImage(tv, 0, 0);
    ge.globalCompositeOperation = 'source-over';
    svela();
    componi();
    nT = subito ? 1 : 0;
    sfuma(nT);
  }
  // rosso: si vede adesso; verde: si è già visto
  // la pianta nuova si compone una volta; mentre sfuma si sovrappone solo quella di prima, che va via
  const tn = document.createElement('canvas'),
    gn = tn.getContext('2d'),
    ta = document.createElement('canvas'),
    ga = ta.getContext('2d');
  function componi() {
    const w = tf.width,
      h = tf.height;
    if (tn.width !== w || tn.height !== h) {
      tn.width = ta.width = w;
      tn.height = ta.height = h;
    }
    gn.globalCompositeOperation = 'copy';
    gn.fillStyle = '#000';
    gn.fillRect(0, 0, w, h);
    gn.globalCompositeOperation = 'lighter';
    for (const [c, k] of [
      [te, '#0f0'],
      [tv, '#f00']
    ]) {
      ga.globalCompositeOperation = 'copy';
      ga.drawImage(c, 0, 0);
      ga.globalCompositeOperation = 'multiply';
      ga.fillStyle = k;
      ga.fillRect(0, 0, w, h);
      gn.drawImage(ta, 0, 0);
    }
  }
  function sfuma(a) {
    gf.globalCompositeOperation = 'copy';
    gf.globalAlpha = 1;
    gf.drawImage(tn, 0, 0);
    if (a < 1) {
      gf.globalCompositeOperation = 'source-over';
      gf.globalAlpha = 1 - a;
      gf.drawImage(tp, 0, 0);
      gf.globalAlpha = 1;
    }
    su(Tf, tf);
  }
  const visto = (x, y) => {
      if (!neb || !C) return 1;
      if (C.citta) return !C.chiaro || C.chiaro(x, y) ? 1 : 0;
      const X = floor(x),
        Y = floor(y);
      return noti && C.dentro(X, Y) && noti[Y * C.w + X]
        ? 1
        : occhi.some(
              e =>
                abs(e.x - x) < 30 &&
                C.dentro(X, Y) &&
                C.vede(e.x, e.y, X, Y) &&
                (C.ora !== 'buio' || hypot(e.x + 0.5 - x, e.y + 0.5 - y) < (e.s || 1.5) + 1 || chiaroQ(x, y))
            )
          ? 1
          : 0;
    },
    chiaroQ = (x, y) => C.luci().some(l => hypot(l.x - x, l.y - y) < l.r * 1.9);
  /* ---- fiamme, fumo, pioggia, foschia: quello che sta sempre acceso */
  const FIA = [
    [1, 0.95, 0.9],
    [1, 0.98, 0.92],
    [1, 0.9, 0.7]
  ];
  function sprite() {
    if (!C) return;
    const L = [],
      p = (x, y, z, s, k, f, a, b, c, A, d) => L.push(x, y, z, s, k, f, a, b, ...c, A, ...(d || [0, 0, 0, 0]));
    let i = 0;
    for (const [x, y, z, k, t] of EX ? M.fiamme.concat(EX.fiamme) : M.fiamme) {
      i += 0.137;
      if (!visto(x, z)) continue;
      if (t < 2) p(x, y, z, k * 0.5, 0, i % 1, 0, 0, FIA[t], 1);
      p(x, y + k * 0.35, z, t === 0 ? 0.5 + k * 1.7 : t === 1 ? 0.42 : 0.8, 1, i % 1, 0, 0, [1, 0.58, 0.24], t === 1 ? 0.34 : 0.42);
      if (t === 0 && k > 0.4) {
        for (let j = 0; j < 3; j++) p(x, y + k * 0.7, z, 0.17, 2, (i + j / 3) % 1, 0.16, 1.3, [0.16, 0.15, 0.15], 0.22);
        for (let j = 0; j < 4; j++) p(x + ((j % 2) - 0.5) * 0.1, y + 0.1, z, 0.014, 3, (i * 3 + j / 4) % 1, 0.38, 1.1, [1, 0.55, 0.18], 1);
      }
    }
    C.a.forEach(a => {
      const K = COSE[a[0]];
      if ((a[0] === 'cristallo' || a[0] === 'funghi') && visto(a[1], a[2]))
        p(a[1], M.alt(a[1], a[2]) + 0.3, a[2], a[0] === 'funghi' ? 0.65 : 1.05, 1, 0, 0, 0, K.l.slice(0, 3), 0.32);
    });
    (EX ? M.camini.concat(EX.camini) : M.camini).forEach(([x, y, z], j) => {
      for (let q = 0; q < 4; q++)
        p(
          x,
          y,
          z,
          0.3,
          2,
          (j * 0.31 + q / 4) % 1,
          0.075,
          1.6,
          [0.36, 0.35, 0.37].map(v => v * (C.ora === 'notte' ? 0.35 : 1)),
          0.24
        );
    });
    M.getti.forEach((g, j) => {
      for (let q = 0; q < 5; q++)
        p(
          g[0],
          g[1],
          g[2],
          0.045,
          4,
          (j * 0.17 + q / 5) % 1,
          0.9,
          0,
          [0.62, 0.78, 0.88].map(v => v * (C.ora === 'notte' ? 0.45 : 0.9)),
          0.75,
          [g[3], g[4], g[5], 0]
        );
    });
    const w = C.w,
      h = C.h,
      me = C.meteo;
    if (me === 'pioggia' && !chiuso && !O.veduta)
      for (let q = 0; q < (mob ? 240 : 620) * rado; q++)
        p(
          0,
          0,
          0,
          1,
          6,
          (q * 0.61803) % 1,
          0,
          0,
          C.ora === 'giorno' ? [0.78, 0.84, 0.95] : C.ora === 'tramonto' ? [0.8, 0.74, 0.78] : [0.5, 0.58, 0.76],
          0.46
        );
    if (me === 'neve' && !chiuso && !O.veduta)
      for (let q = 0; q < (mob ? 200 : 520) * rado; q++) p(0, 0, 0, 1, 7, (q * 0.61803) % 1, 0, 0, [0.95, 0.97, 1], 0.9);
    if (/^(foresta|canneto)$/.test(C.tipo) && C.ora !== 'giorno' && !me.match(/pioggia|neve/))
      for (let q = 0; q < (mob ? 14 : 34); q++) {
        const x = ((q * 0.7549) % 1) * w,
          z = ((q * 0.5698) % 1) * h;
        p(x, M.alt(x, z) + 0.5, z, 0.03, 8, (q * 0.317) % 1, 0, 0, [0.85, 1, 0.35], 1);
      }
    Gs.n = L.length / 16;
    gl.bindVertexArray(Gs.v);
    gl.bindBuffer(gl.ARRAY_BUFFER, Gs.b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(L), gl.STATIC_DRAW);
  }

  /* ---------------------------------------------------------------- le miniature */
  const PD = new Map(),
    IMG = {};
  // il cartoncino: arco per il gruppo, scudo per i nemici, tondo per gli alleati
  function carta(p) {
    const c = document.createElement('canvas'),
      W = mob ? 192 : 256,
      H = W * 1.5;
    c.width = W;
    c.height = H;
    const g = c.getContext('2d'),
      col = p.col || '#c4473a',
      sa = m => {
        const a = m,
          b = W - m,
          t = m,
          d = H - m;
        g.beginPath();
        if (p.lato === 'pg') {
          g.moveTo(a, d);
          g.lineTo(a, W * 0.46);
          g.quadraticCurveTo(a, t + W * 0.12, W / 2, t);
          g.quadraticCurveTo(b, t + W * 0.12, b, W * 0.46);
          g.lineTo(b, d);
        } else if (p.lato === 'np') {
          g.moveTo(a, t + W * 0.1);
          g.quadraticCurveTo(W * 0.28, t + W * 0.06, W / 2, t);
          g.quadraticCurveTo(W * 0.72, t + W * 0.06, b, t + W * 0.1);
          g.lineTo(b, H * 0.6);
          g.quadraticCurveTo(b, H * 0.84, W / 2, d);
          g.quadraticCurveTo(a, H * 0.84, a, H * 0.6);
        } else {
          g.moveTo(a, d);
          g.lineTo(a, W * 0.5);
          g.arc(W / 2, W * 0.5, W / 2 - m, PI, 0);
          g.lineTo(b, d);
        }
        g.closePath();
      };
    const dis = im => {
      g.clearRect(0, 0, W, H);
      sa(3);
      g.fillStyle = '#17120e';
      g.fill();
      sa(7);
      const G = g.createLinearGradient(0, 0, W, H);
      G.addColorStop(0, '#f3dc9c');
      G.addColorStop(0.35, '#a87b36');
      G.addColorStop(0.6, '#e8c979');
      G.addColorStop(1, '#6f4c1e');
      g.fillStyle = G;
      g.fill();
      sa(15);
      g.fillStyle = '#120e0c';
      g.fill();
      sa(19);
      g.save();
      g.clip();
      const B = g.createLinearGradient(0, 0, 0, H);
      B.addColorStop(0, col);
      B.addColorStop(1, '#0d0a0c');
      g.fillStyle = B;
      g.fillRect(0, 0, W, H);
      if (im) {
        const fu = p.fuoco || [0.5, 0.24, 1],
          k = max(W / im.width, H / im.height) * fu[2],
          w = im.width * k,
          h = im.height * k;
        g.drawImage(im, min(0, max(W - w, W / 2 - fu[0] * w)), min(0, max(H - h, H * 0.4 - fu[1] * h)), w, h);
        const v = g.createLinearGradient(0, H * 0.6, 0, H);
        v.addColorStop(0, 'rgba(0,0,0,0)');
        v.addColorStop(1, 'rgba(0,0,0,.6)');
        g.fillStyle = v;
        g.fillRect(0, 0, W, H);
      } else {
        g.globalAlpha = 0.16;
        g.fillStyle = '#fff';
        for (let i = 0; i < 7; i++) {
          g.beginPath();
          g.moveTo(W / 2, H * 0.4);
          g.arc(W / 2, H * 0.4, H, i * 0.9, i * 0.9 + 0.28);
          g.fill();
        }
        g.globalAlpha = 1;
        g.fillStyle = '#f6e6c4';
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.shadowColor = '#000';
        g.shadowBlur = 14;
        const s = p.sigla || '?';
        g.font = '700 ' + round(W * (s.length > 2 ? 0.4 : s.length > 1 ? 0.5 : 0.66)) + 'px "Alegreya SC",Georgia,serif';
        g.fillText(s, W / 2, H * 0.43);
      }
      g.restore();
      sa(19);
      g.lineWidth = 3;
      g.strokeStyle = 'rgba(0,0,0,.6)';
      g.stroke();
      gl.bindTexture(gl.TEXTURE_2D, p.T);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      sveglia();
    };
    if (!p.T) p.T = tex(gl.LINEAR);
    dis(null);
    if (p.img) {
      const u = p.img;
      (
        IMG[u] ||
        (IMG[u] = new Promise((ok, no) => {
          const i = new Image();
          i.onload = () => ok(i);
          i.onerror = no;
          i.src = u;
        }))
      )
        .then(i => {
          if (PD.get(p.id) === p && p.img === u && !perso) dis(i);
        })
        .catch(() => {
          delete IMG[u];
        });
    }
  }
  const hexa = c => {
    const m = /^#?([0-9a-f]{6})/i.exec(c || '');
    return m ? [0, 2, 4].map(i => (parseInt(m[1].slice(i, i + 2), 16) / 255) ** 2.2) : [0.8, 0.6, 0.3];
  };
  // l: [{id,x,y,s,lato:'pg'|'np'|'al',n,sigla,img,col,vita:0..1,ko,turno,sel,luce:raggio,via:[[x,y]…]}]
  function pedine(l) {
    const vive = new Set();
    let mosse = false;
    l.forEach(q => {
      vive.add(q.id);
      let p = PD.get(q.id);
      const s = q.s || 1;
      if (!p) {
        p = {id: q.id, ax: q.x + s / 2, ay: q.y + s / 2, q: [], nas: performance.now(), ko_: q.ko ? 1 : 0, vis: 1};
        PD.set(q.id, p);
        mosse = true;
      }
      const im = p.img !== q.img || p.col !== q.col || p.sigla !== q.sigla || p.lato !== q.lato,
        mv = p.x !== q.x || p.y !== q.y || p.s !== s;
      if (mv && p.x != null) {
        let v = q.via;
        if (!v && C && max(abs(q.x - p.x), abs(q.y - p.y)) > 1) {
          const r = C.raggio(p.x, p.y, 40, null, 1);
          v = C.via(r, q.x, q.y);
        }
        p.q = (v && v.length > 1 && v.length < 44 ? v.slice(1) : [[q.x, q.y]]).map(([a, b]) => [a + s / 2, b + s / 2]);
        p.da = [p.ax, p.ay];
        p.t = 0;
        mosse = true;
      } else if (p.x == null) {
        p.ax = q.x + s / 2;
        p.ay = q.y + s / 2;
        p.q = [];
      }
      Object.assign(p, q, {s});
      p.c3 = hexa(q.col);
      if (im || !p.T) carta(p);
    });
    for (const [k, p] of PD)
      if (!vive.has(k)) {
        if (!p.via_) {
          p.via_ = performance.now();
          mosse = true;
        }
      } else p.via_ = 0;
    if (mosse) sveglia();
    etichette();
    sveglia();
  }
  /* ---- i nomi, le condizioni, i numeri che volano: testo vero sopra la tela */
  const sop = O.sopra || null,
    ET = new Map();
  function etichette() {
    if (!sop) return;
    const vis = new Set();
    for (const p of PD.values()) {
      if (!p.eti) continue;
      vis.add(p.id);
      let e = ET.get(p.id);
      if (!e) {
        e = document.createElement('div');
        sop.appendChild(e);
        ET.set(p.id, e);
      }
      const h = `<b>${p.eti}</b>${p.ico || ''}`;
      if (e.__h !== h) {
        e.__h = h;
        e.innerHTML = h;
      }
      const c = `eti ${p.lato}` + (p.turno ? ' tur' : '') + (p.ko ? ' ko' : '') + (p.sel ? ' sel' : '');
      if (e.className !== c) e.className = c;
    }
    for (const [k, e] of ET)
      if (!vis.has(k)) {
        e.remove();
        ET.delete(k);
      }
  }
  function numero(x, y, t, k) {
    if (!sop) return;
    const e = document.createElement('div');
    e.className = `vola ${k || ''}`;
    e.textContent = t;
    sop.appendChild(e);
    const p = {x, y, h: (M ? M.alt(x, y) : 0) + 1.25, e, t: performance.now()};
    VOLA.push(p);
    setTimeout(() => {
      e.remove();
      VOLA.splice(VOLA.indexOf(p), 1);
    }, 1700);
    sveglia();
  }
  const VOLA = [];
  /* ---------------------------------------------------------------- gli effetti */
  const FX = [],
    luF = [
      {p: [0, 0, 0], c: [1, 1, 1], i: 0},
      {p: [0, 0, 0], c: [1, 1, 1], i: 0}
    ];
  let sc_ = 0;
  const aggFX = f => {
    f.t0 = performance.now() + (f.rit || 0);
    FX.push(f);
    if (FX.length > 60) FX.splice(0, FX.length - 60);
    sveglia();
  };
  function scintille(x, y, z, n, c, v, g = 5, s = 0.035) {
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = random() * 7,
        b = random();
      L.push([cos(a) * v * (0.3 + b), random() * v * 1.1 + 0.6, sin(a) * v * (0.3 + b), s * (0.5 + random())]);
    }
    aggFX({k: 'sc', x, y, z, L, c, g, d: 900});
  }
  const luceFX = (x, y, z, c, i, d) => aggFX({k: 'lu', x, y, z, c, i, d});
  // un colpo: da chi, a chi, di che tipo. Ritorna quando arriva a segno
  function colpo(o) {
    if (!M) return Promise.resolve();
    const c = TINTE[o.t] || TINTE.fisico,
      [bx, by] = o.a,
      hb = M.alt(bx, by) + 0.62,
      mag = o.t && o.t !== 'fisico',
      da = o.da,
      lon = o.da && (o.lon || hypot(da[0] - bx, da[1] - by) > 2.6);
    let arr = 0;
    if (da && lon) {
      const ha = M.alt(da[0], da[1]) + 0.75,
        d = hypot(bx - da[0], by - da[1]);
      arr = min(620, 140 + d * 42);
      aggFX({k: 'pr', a: [da[0], ha, da[1]], b: [bx, hb, by], c: mag ? c : [1, 0.93, 0.8], mag, d: arr});
    } else if (da) {
      const p = [...PD.values()].find(q => abs(q.ax - da[0]) < 0.6 && abs(q.ay - da[1]) < 0.6);
      if (p) {
        p.af = {x: bx - p.ax, y: by - p.ay, t: performance.now()};
      }
      arr = 150;
    }
    return new Promise(ok =>
      setTimeout(() => {
        if (!M) {
          ok();
          return;
        }
        if (!o.manca) {
          if (!lon)
            aggFX({
              k: 'ta',
              x: bx,
              y: hb,
              z: by,
              c,
              a: random() * 1.2 - 0.6 + (random() < 0.5 ? PI : 0),
              d: o.crit ? 430 : 320,
              s: o.crit ? 1.25 : 0.95
            });
          aggFX({k: 'bo', x: bx, y: hb, z: by, c, d: 300, s: o.crit ? 1.5 : 0.95});
          scintille(bx, hb, by, o.crit ? 34 : 16, mag ? c : [1, 0.75, 0.4], o.crit ? 3.6 : 2.4);
          luceFX(bx, hb + 0.4, by, c, o.crit ? 5 : 2.6, 380);
          if (o.crit) {
            sc_ = max(sc_, 0.16);
            aggFX({k: 'an', x: bx, y: M.alt(bx, by) + 0.06, z: by, c, d: 520, s: 2});
          }
          const p = [...PD.values()].find(q => abs(q.ax - bx) <= q.s / 2 && abs(q.ay - by) <= q.s / 2);
          if (p) {
            p.colp = performance.now();
            p.colT = c;
          }
        }
        if (o.n) numero(bx, by, o.n, o.cl || (o.crit ? 'cr' : ''));
        ok();
      }, arr)
    );
  }
  function scoppio(x, y, r, t) {
    if (!M) return;
    const c = TINTE[t] || TINTE.forza,
      h = M.alt(x, y);
    for (let i = 0; i < 16; i++) {
      const a = random() * 7,
        d = sqrt(random()) * r * 0.8;
      aggFX({
        k: 'bo',
        x: x + cos(a) * d,
        y: h + 0.3 + random() * 0.7,
        z: y + sin(a) * d,
        c,
        d: 420 + random() * 300,
        s: 0.7 + r * 0.3 * random() + 0.4,
        rit: random() * 160
      });
    }
    aggFX({k: 'an', x, y: h + 0.09, z: y, c, d: 700, s: r * 1.15});
    for (let i = 0; i < 10; i++)
      aggFX({
        k: 'fu',
        x: x + (random() - 0.5) * r * 1.4,
        y: h + 0.3,
        z: y + (random() - 0.5) * r * 1.4,
        c: t === 'fuoco' ? [0.09, 0.08, 0.08] : c.map(v => v * 0.25),
        d: 1500,
        s: 0.5 + r * 0.16,
        rit: 120 + random() * 260
      });
    scintille(x, h + 0.4, y, mob ? 30 : 64, c, 2.2 + r * 0.8, 6, 0.05);
    luceFX(x, h + 1.1, y, c, 11, 900);
    sc_ = max(sc_, 0.12 + r * 0.05);
    if (t === 'fuoco' || t === 'fulmine') setTimeout(() => segna(x, y, 'b', r * 0.75), 160);
  }
  function cura(x, y) {
    if (!M) return;
    const h = M.alt(x, y);
    for (let i = 0; i < 16; i++)
      aggFX({
        k: 'su',
        x: x + (random() - 0.5) * 0.7,
        y: h + 0.1,
        z: y + (random() - 0.5) * 0.7,
        c: TINTE.cura,
        d: 1100 + random() * 500,
        s: 0.05 + random() * 0.04,
        rit: random() * 420
      });
    aggFX({k: 'an', x, y: h + 0.06, z: y, c: TINTE.cura, d: 900, s: 0.85});
    luceFX(x, h + 0.8, y, TINTE.cura, 2.2, 900);
  }
  function cade(x, y) {
    segna(x, y, 's', 0.46 + random() * 0.2);
    aggFX({k: 'an', x, y: (M ? M.alt(x, y) : 0) + 0.05, z: y, c: [0.7, 0.1, 0.08], d: 600, s: 0.9});
    for (let i = 0; i < 7; i++)
      aggFX({
        k: 'fu',
        x: x + (random() - 0.5) * 0.6,
        y: (M ? M.alt(x, y) : 0) + 0.1,
        z: y + (random() - 0.5) * 0.6,
        c: [0.13, 0.11, 0.1],
        d: 900,
        s: 0.3
      });
  }
  let nFx = 0;
  const BX = new Float32Array(16 * 900);
  function muoviFX(now) {
    let n = 0;
    const p = (x, y, z, s, k, f, a, b, c, A, d) => {
      if (n >= 900) return;
      BX.set([x, y, z, s, k, f, a, b, c[0], c[1], c[2], A, d ? d[0] : 0, d ? d[1] : 0, d ? d[2] : 0, d ? d[3] : 0], n * 16);
      n++;
    };
    luF[0].i = luF[1].i = 0;
    for (let i = FX.length - 1; i >= 0; i--) {
      const f = FX[i],
        t = (now - f.t0) / f.d;
      if (t < 0) continue;
      if (t >= 1) {
        FX.splice(i, 1);
        continue;
      }
      const e = 1 - t;
      if (f.k === 'sc') {
        const s = (t * f.d) / 1000;
        f.L.forEach(v => {
          const y = f.y + v[1] * s - f.g * s * s * 0.5;
          p(f.x + v[0] * s, max(y, f.y - 0.6), f.z + v[2] * s, v[3], 12, 0, 0, 0, f.c, e);
        });
      } else if (f.k === 'ta')
        p(
          f.x,
          f.y,
          f.z,
          f.s,
          10,
          t,
          f.a,
          0,
          f.c.map(v => v * 1.5),
          1
        );
      else if (f.k === 'bo') p(f.x, f.y, f.z, f.s * (0.4 + 0.9 * smo(t)), 1, 0, 0, 0, f.c, e * e * 1.6);
      else if (f.k === 'an') p(f.x, f.y, f.z, f.s * (0.15 + 0.95 * (1 - (1 - t) ** 3)), 11, 0, 0, 0, f.c, e * 1.5);
      else if (f.k === 'fu') p(f.x, f.y + t * 0.7, f.z, f.s * (0.5 + t), 12, 0, 0, 0, f.c, e * 0.7);
      else if (f.k === 'su') p(f.x + sin(t * 7 + f.x * 9) * 0.06, f.y + t * 1.3, f.z, f.s, 12, 0, 0, 0, f.c, sin(t * PI));
      else if (f.k === 'pr') {
        const a = f.a,
          b = f.b,
          l = hypot(b[0] - a[0], b[2] - a[2]),
          q = u => [mix(a[0], b[0], u), mix(a[1], b[1], u) + sin(u * PI) * (f.mag ? 0.1 : 0.05 * l), mix(a[2], b[2], u)],
          P = q(t),
          Q = q(max(0, t - 0.06)),
          d = [P[0] - Q[0], P[1] - Q[1], P[2] - Q[2]],
          m = hypot(...d) || 1;
        p(...P, f.mag ? 0.13 : 0.035, 13, 0, 0, 0, f.c, 1, [d[0] / m, d[1] / m, d[2] / m, f.mag ? 5 : 16]);
        if (f.mag) {
          p(...P, 0.55, 1, 0, 0, 0, f.c, 0.9);
          p(...P, 0.13, 12, 0, 0, 0, [1, 1, 1], 1);
          if (luF[1].i < 2.2) {
            luF[1].p = P;
            luF[1].c = f.c;
            luF[1].i = 2.2;
          }
        }
      } else if (f.k === 'lu') {
        const v = f.i * e * e,
          q = luF[0].i <= v ? luF[0] : luF[1];
        if (v > q.i) {
          q.p = [f.x, f.y, f.z];
          q.c = f.c;
          q.i = v;
        }
      }
    }
    if (VI && VI.v.lumi) for (const l of VI.v.lumi) p(l[0], l[1], l[2], l[3], 1, 0, 0, 0, [l[4], l[5], l[6]], l[7]);
    nFx = n;
    if (n) {
      gl.bindVertexArray(Gx.v);
      gl.bindBuffer(gl.ARRAY_BUFFER, Gx.b);
      gl.bufferData(gl.ARRAY_BUFFER, BX.subarray(0, n * 16), gl.DYNAMIC_DRAW);
    }
  }

  /* ---------------------------------------------------------------- ragnatela di caselle, aree, righelli */
  let reg = null,
    aree = [],
    gri = O.griglia == null ? 0.8 : O.griglia,
    rcol = [1, 0.78, 0.36];
  // m(x,y) → [passo,via,pericolo,scelta] 0..255
  function caselle(m, col) {
    if (!C) return;
    const acc = new Set();
    reg.fill(0);
    if (m)
      for (let y = 0; y < C.h; y++)
        for (let x = 0; x < C.w; x++) {
          const v = m(x, y);
          if (v) {
            reg.set(v, (y * C.w + x) * 4);
            if (v[0] || v[1] || v[2] || v[3]) acc.add(floor(y / PZ.S) * PZ.nx + floor(x / PZ.S));
          }
        }
    for (const o of PZ.R) o.reg = acc.has(o.c);
    if (col) rcol = hexa(col).map(v => v * 1.2 + 0.1);
    gl.bindTexture(gl.TEXTURE_2D, Tr);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, C.w, C.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, reg);
    sveglia();
  }
  const TIP = {sfera: 0, cubo: 1, cono: 2, linea: 3};
  const zone = l => {
    aree = (l || []).slice(0, 3).map(a => Object.assign({}, a, {c: (TINTE[a.tinta] || a.c || TINTE.forza).map(v => v ** 1.7)}));
    sveglia();
  };

  /* ---------------------------------------------------------------- la camera */
  const K = {x: 10, z: 8, d: 20, y: 0, p: 1, tx: 10, tz: 8, td: 20, ty: 0, tp: 1};
  let VP = null,
    eye = [0, 0, 0],
    cR = [1, 0, 0],
    cU = [0, 1, 0],
    FOV = 0.56,
    mg = [0, 0, 0, 0],
    mt = mg;
  const dMax = () => (C ? adatta(K.ty, K.tp).d : 30);
  // margini coperti da altre cose della pagina (sopra, destra, sotto, sinistra), in frazione della tela
  function margini(m, dolce) {
    mt = m;
    if (!dolce || !C) mg = m;
    sveglia();
  }
  // la distanza giusta perché tutto il diorama stia nella parte libera della tela
  function adatta(g, p, pt, bo) {
    let x = C.w / 2,
      z = C.h / 2,
      d = 20;
    const cp = cos(p),
      sp = sin(p),
      R = [cos(g), 0, -sin(g)],
      U = [-sin(g) * sp, cp, -cos(g) * sp],
      F = [-sin(g) * cp, -sp, -cos(g) * cp],
      tf = tan(FOV / 2),
      lx = 1 - mt[1] - mt[3],
      ly = 1 - mt[0] - mt[2],
      as = PW / PH,
      P = pt || [
        [0, 0, 0],
        [C.w, 0, 0],
        [0, 0, C.h],
        [C.w, 0, C.h],
        [0, 0.9, 0],
        [C.w, 0.9, 0],
        [0, -0.35, C.h],
        [C.w, -0.35, C.h]
      ];
    if (pt) {
      x = 0;
      z = 0;
      pt.forEach(q => {
        x += q[0] / pt.length;
        z += q[2] / pt.length;
      });
    }
    for (let k = 0; k < 14; k++) {
      let a = 9,
        b = -9,
        c = 9,
        e = -9;
      for (const q of P) {
        const v = [q[0] - x, q[1] - 0.25, q[2] - z],
          w = d + dot(v, F),
          u = dot(v, R) / (w * tf * as),
          t = dot(v, U) / (w * tf);
        a = min(a, u);
        b = max(b, u);
        c = min(c, t);
        e = max(e, t);
      }
      const s = max((b - a) / (2 * lx), (e - c) / (2 * ly)) * (bo || 1.045),
        mx = ((a + b) / 2) * d * tf * as,
        my = ((c + e) / 2) * d * tf;
      x += R[0] * mx + (-sin(g) * my) / max(sp, 0.3);
      z += R[2] * mx + (-cos(g) * my) / max(sp, 0.3);
      d *= mix(1, s, 0.8);
    }
    return {x, z, d};
  }
  function riquadra(volo) {
    if (!C) return;
    K.ty = O.gira || 0;
    K.tp = O.incl || 0.98;
    const a = adatta(K.ty, K.tp);
    K.tx = a.x;
    K.tz = a.z;
    K.td = a.d;
    if (volo) {
      K.x = K.tx;
      K.z = K.tz;
      K.y = K.ty - 0.9;
      K.p = 0.42;
      K.d = K.td * 1.5;
    }
    sveglia();
  }
  function guarda(o) {
    if (o.x != null) {
      K.tx = o.x;
      K.tz = o.y;
    }
    if (o.d) K.td = o.d;
    if (o.giro != null) K.ty = o.giro;
    if (o.incl != null) K.tp = cl(o.incl, 0.35, 1.5);
    if (o.subito) {
      K.x = K.tx;
      K.z = K.tz;
      K.d = K.td;
      K.y = K.ty;
      K.p = K.tp;
    }
    limiti();
    sveglia();
  }
  function limiti() {
    if (!C) return;
    K.tx = cl(K.tx, -1, C.w + 1);
    K.tz = cl(K.tz, -1, C.h + 1);
    K.td = cl(K.td, 4.5, dMax() * 1.25);
    K.tp = cl(K.tp, 0.35, 1.52);
  }
  function camera(dt) {
    const f = 1 - Math.exp(-dt * (inA < 1 ? 1.9 : 6)),
      m = (a, b) => (K[a] += (K[b] - K[a]) * f);
    m('x', 'tx');
    m('z', 'tz');
    m('d', 'td');
    m('y', 'ty');
    m('p', 'tp');
    const em = mg === mt ? 0 : max(...mg.map((v, i) => abs(mt[i] - v)));
    if (em > 0.002) mg = mg.map((v, i) => v + (mt[i] - v) * f);
    else mg = mt;
    const e = (em > 0.002 ? 1 : 0) + abs(K.x - K.tx) + abs(K.z - K.tz) + abs(K.d - K.td) * 0.3 + abs(K.y - K.ty) * 4 + abs(K.p - K.tp) * 4;
    let sx = 0,
      sy = 0;
    if (sc_ > 0.002) {
      sx = (random() - 0.5) * sc_;
      sy = (random() - 0.5) * sc_;
      sc_ *= Math.exp(-dt * 7);
    } else sc_ = 0;
    const cp = cos(K.p),
      sp = sin(K.p), // in una città in salita si guarda il terreno, non il livello del lago
      hh = C.citta && M ? mix(0.25, max(0.1, M.alt(cl(K.x, 0, C.w - 0.01), cl(K.z, 0, C.h - 0.01))) + 0.3, cl((62 - K.d) / 34)) : 0.25;
    K.h = K.h == null || dt < 0.002 ? hh : K.h + (hh - K.h) * f;
    const t = [K.x + sx, K.h, K.z + sy];
    eye = [t[0] + sin(K.y) * cp * K.d, t[1] + sp * K.d, t[2] + cos(K.y) * cp * K.d];
    const V = guardaA(eye, t, [0, 1, 0]);
    cR = [V[0], V[4], V[8]];
    cU = [V[1], V[5], V[9]];
    const P = persp(FOV, PW / PH, max(0.4, K.d * 0.12), K.d * 3 + 90);
    P[8] = mg[3] - mg[1];
    P[9] = mg[0] - mg[2];
    P[8] *= -1;
    P[8] = mg[1] - mg[3];
    P[9] = mg[0] - mg[2];
    VP = mul(P, V);
    return e > 0.004 || sc_ > 0;
  }
  // dal punto toccato alla casella: il raggio della camera contro il terreno
  function raggio(px, py) {
    const r = tela.getBoundingClientRect(),
      nx = ((px - r.left) / r.width) * 2 - 1,
      ny = 1 - ((py - r.top) / r.height) * 2,
      h = tan(FOV / 2),
      f = nor(cro(cU, cR)),
      x = ((nx + (mg[1] - mg[3])) * h * PW) / PH,
      y = (ny + (mg[0] - mg[2])) * h;
    return nor([f[0] + cR[0] * x + cU[0] * y, f[1] + cR[1] * x + cU[1] * y, f[2] + cR[2] * x + cU[2] * y]);
  }
  function tocca(px, py) {
    if (!C || !VP) return null;
    const d = raggio(px, py);
    let y = 0,
      X = 0,
      Z = 0;
    for (let i = 0; i < 7; i++) {
      const t = (y - eye[1]) / d[1];
      if (t <= 0) break;
      X = eye[0] + d[0] * t;
      Z = eye[2] + d[2] * t;
      if (X < 0 || Z < 0 || X >= C.w || Z >= C.h) break;
      const n = M.alt(X, Z);
      if (abs(n - y) < 0.01) break;
      y = mix(y, n, 0.7);
    }
    let best = null,
      bd = 1e9;
    const r = tela.getBoundingClientRect(),
      lx = px - r.left,
      ly = py - r.top;
    for (const p of PD.values()) {
      if (p.via_ || p.nas_) continue;
      const a = proietta(p.ax, p.y3 + 0.1, p.ay),
        b = proietta(p.ax, p.y3 + 1.05 * p.s, p.ay);
      if (!a || !b) continue;
      const w = max(17, abs(a[1] - b[1]) * 0.36 + (a[2] || 0) * 0.35 * p.s),
        t = cl(((lx - a[0]) * (b[0] - a[0]) + (ly - a[1]) * (b[1] - a[1])) / ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 + 1), 0, 1),
        q = hypot(lx - mix(a[0], b[0], t), ly - mix(a[1], b[1], t));
      if (q < w && q < bd) {
        bd = q;
        best = p.id;
      }
    }
    const cx = floor(X),
      cy = floor(Z);
    return {x: X, y: Z, c: C.dentro(cx, cy) && X >= 0 && Z >= 0 ? [cx, cy] : null, p: best};
  }
  function proietta(x, y, z) {
    if (!VP) return null;
    const w = VP[3] * x + VP[7] * y + VP[11] * z + VP[15];
    if (w <= 0) return null;
    const r = tela.clientWidth,
      h = tela.clientHeight;
    return [
      (((VP[0] * x + VP[4] * y + VP[8] * z + VP[12]) / w) * 0.5 + 0.5) * r,
      (0.5 - ((VP[1] * x + VP[5] * y + VP[9] * z + VP[13]) / w) * 0.5) * h,
      h / (w * tan(FOV / 2) * 2)
    ];
  }

  /* ---------------------------------------------------------------- si disegna */
  const ID = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
  function comuni(p, t) {
    const u = p.u;
    gl.useProgram(p);
    if (u.uVP) gl.uniformMatrix4fv(u.uVP, false, VP);
    gl.uniform2f(u.uMap, C.w, C.h);
    gl.uniform1f(u.uT, t);
    if (u.uNeb) gl.uniform1f(u.uNeb, neb ? 1 : 0);
    if (u.uFlick) gl.uniform1f(u.uFlick, 1);
    const kd = C.ora === 'giorno' ? 0.55 : C.ora === 'tramonto' ? 0.4 : 0.3,
      k = chiuso ? kd : 1,
      sm = sotto ? 1 : C.meteo === 'pioggia' ? 0.42 : C.meteo === 'nebbia' ? 0.55 : C.meteo === 'neve' ? 0.5 : 1,
      am =
        (sotto ? 1 : chiuso ? 0.72 : C.meteo ? 0.94 : 1) * (C.ora === 'buio' ? schi * 0.9 + 1.7 : C.ora === 'notte' ? schi * 0.4 + 1 : 1);
    if (u.uSun) gl.uniform3f(u.uSun, CI.s[0] * k * sm, CI.s[1] * k * sm, CI.s[2] * k * sm);
    const d = nor(CI.d);
    if (u.uSunD) gl.uniform3f(u.uSunD, ...d);
    if (u.uSky) gl.uniform3f(u.uSky, CI.c[0] * am, CI.c[1] * am, CI.c[2] * am);
    if (u.uGnd) gl.uniform3f(u.uGnd, CI.t[0] * am, CI.t[1] * am, CI.t[2] * am);
    if (u.uEye) gl.uniform3f(u.uEye, ...eye);
    if (u.uPio) gl.uniform1f(u.uPio, C.meteo === 'pioggia' && !chiuso ? 1 : 0);
    if (u.uNev) gl.uniform1f(u.uNev, C.meteo === 'neve' && !chiuso ? 1 : 0);
    if (u.uTet) gl.uniform1i(u.uTet, 13);
    if (u.uChi) gl.uniform2f(u.uChi, misto ? kd : 1, misto ? 0.72 : 1);
    if (u.uLeg) gl.uniform1f(u.uLeg, GR[liv].l ? 1 : 0);
    if (u.uBru) {
      const n = C.meteo === 'nebbia',
        f = n ? 1 : /^(moli|canneto)$/.test(C.tipo) ? 0.34 : 0,
        d = sotto ? 0.3 : 0,
        q =
          C.ora === 'notte'
            ? [0.052, 0.066, 0.115]
            : C.ora === 'buio'
              ? [0.022, 0.022, 0.036]
              : C.ora === 'tramonto'
                ? [0.36, 0.27, 0.26]
                : [0.46, 0.5, 0.56];
      gl.uniform2f(u.uBru, sotto ? 0 : f, d);
      gl.uniform3f(u.uBrC, ...(sotto ? (C.ora === 'buio' ? [0.022, 0.022, 0.036] : [0.1, 0.1, 0.115]) : q));
    }
    if (u.uFl) {
      gl.uniform4fv(
        u.uFl,
        luF.flatMap(l => [...l.p, l.i])
      );
      gl.uniform3fv(
        u.uFc,
        luF.flatMap(l => l.c)
      );
    }
    if (u.uLm) gl.uniform1i(u.uLm, 0);
    if (u.uFog) gl.uniform1i(u.uFog, 1);
    if (u.uCol) gl.uniform1i(u.uCol, 2);
    if (u.uNor) gl.uniform1i(u.uNor, 3);
    if (u.uSh) {
      gl.uniform1i(u.uSh, 4);
      gl.uniformMatrix4fv(u.uShM, false, SM);
      gl.uniform1f(u.uShS, DS);
    }
    if (u.uId) gl.uniform1i(u.uId, 5);
    if (u.uDec) gl.uniform1i(u.uDec, 6);
    if (u.uReg) gl.uniform1i(u.uReg, 7);
    if (u.uTx) gl.uniform1i(u.uTx, 8);
    if (u.uImg) {
      gl.uniform1i(u.uIm, 9);
      gl.uniform1f(u.uImg, conIm);
      gl.activeTexture(gl.TEXTURE9);
      gl.bindTexture(gl.TEXTURE_2D, Tz);
    }
    if (u.uIn) gl.uniform1f(u.uIn, inA);
    if (u.uCen) gl.uniform3f(u.uCen, C.w / 2, C.h / 2, hypot(C.w, C.h) / 2);
    return u;
  }
  const lega = (i, T, k) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(k || gl.TEXTURE_2D, T);
  };
  /* ---- la qualità. Si pesa il quadro vero, dalla partenza a quando la scheda grafica dice «fatto»: quanto tempo passa fra un quadro e l'altro non conta, perché a riposo si rallenta apposta.
     Si scende a gradini, prima i dettagli e per ultima la nitidezza, mai sotto una soglia; quando il dispositivo torna a respirare si risale. d: punti per punto dello schermo · p: punti in tutto · l: luce semplice · s: meno gocce · b: rifinitura */
  const GR = mob
      ? [
          {d: 1.75, p: 2.3e6, b: 1},
          {d: 1.35, p: 1.4e6, l: 1, b: 1},
          {d: 1, p: 9e5, l: 1, s: 1}
        ]
      : [
          {d: 1.75, p: 3.2e6, b: 1},
          {d: 1.35, p: 2.1e6, b: 1},
          {d: 1.1, p: 1.5e6, l: 1, s: 1}
        ],
    NIT = 0.8;
  let tecnico = '';
  try {
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    tecnico = String(gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  } catch (e) {}
  const finta = /swiftshader|llvmpipe|softpipe|basic render|software/i.test(tecnico);
  const FIN = GR.length - 1,
    forzato = window.__grafica;
  let modo = O.grafica || 'auto',
    liv = O.foto
      ? 0
      : forzato != null
        ? min(FIN, forzato)
        : modo === 'bella'
          ? 0
          : modo === 'fluida' || finta
            ? FIN
            : min(FIN, O.grado == null ? 1 : O.grado),
    pesi = [],
    costo = 0,
    conta = 0,
    prova = null,
    salgo = 0,
    sceso = 0,
    muro = -1,
    bel = bel_ && (!!GR[liv].b || !!O.foto);
  rado = GR[liv].s ? 0.5 : 1;
  const punti = i => {
      const a = max(1, tela.clientWidth * tela.clientHeight),
        dp = window.devicePixelRatio || 1,
        q = O.dpr || max(min(dp, NIT), min(dp, GR[i].d, sqrt(GR[i].p / a)));
      return q;
    },
    peso = i => punti(i) ** 2 * (GR[i].l ? 0.72 : 1) * (GR[i].b && bel_ ? 1.25 : 1);
  const nitide = () => {
    if (aniso) {
      const k = mob ? 2 : liv > 1 ? 2 : 4;
      if (nitide.k === k) return;
      nitide.k = k;
      gl.activeTexture(gl.TEXTURE2);
      for (const T of [TC, TN]) {
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, T);
        gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, k);
      }
    }
  };
  nitide();
  function grado(i) {
    i = cl(i, 0, FIN);
    const era = liv;
    liv = i;
    pesi = [];
    bel = bel_ && (!!GR[i].b || !!O.foto);
    if (!bel) butta();
    nitide();
    const f = GR[i].s ? 0.5 : 1;
    if (f !== rado) {
      rado = f;
      sprite();
    }
    misura(true);
    if (O.gradoNuovo && era !== i) O.gradoNuovo(i);
  }
  function pesa(t0, moto) {
    if (prova || O.foto || O.fps || forzato != null || conta++ % (moto ? 3 : 10)) return;
    let s = null;
    try {
      s = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    } catch (e) {}
    if (!s) return;
    prova = s;
    const guarda_ = () => {
      if (perso || prova !== s) return;
      const q = performance.now() - t0;
      if (gl.clientWaitSync(s, 0, 0) === gl.TIMEOUT_EXPIRED && q < 900) {
        setTimeout(guarda_, 2);
        return;
      }
      gl.deleteSync(s);
      prova = null;
      if (!document.hidden) giudica(q, moto);
    };
    setTimeout(guarda_, 0);
  }
  function giudica(ms, moto) {
    pesi.push(ms);
    if (pesi.length > 7) pesi.shift();
    if (O.svelto && O.lento && modo === 'auto' && pesi.length === 3 && min(...pesi) > 110) {
      const f = O.lento;
      O.lento = null;
      f(true);
      return;
    }
    if (pesi.length < 5) return;
    costo = pesi.slice().sort((a, b) => a - b)[pesi.length >> 1];
    if (modo !== 'auto') return;
    const now = performance.now();
    // a riposo le schede grafiche si addormentano e ogni quadro sembra più pesante: per scendere conta soprattutto quando ci si muove
    if (costo > (moto ? 30 : 48)) {
      if (liv < FIN) {
        if (now - salgo < 25000) muro = liv;
        let i = liv + 1;
        while (i < FIN && (costo * peso(i)) / peso(liv) > 24) i++;
        sceso = now;
        grado(i);
      } else if (costo > (moto ? 40 : 70) && O.lento && now - t0 > 6000) {
        const f = O.lento;
        O.lento = null;
        f();
      }
    } else if (liv > 0 && now - sceso > 9000 && (liv - 1 !== muro || now - salgo > 300000) && (costo * peso(liv - 1)) / peso(liv) < 15) {
      salgo = now;
      grado(liv - 1);
    }
  }
  let ult = 0,
    mosso = 0,
    sosta = 0;
  // quanto aspettare fra un quadro e l'altro: sessanta al secondo quando qualcosa si muove, una ventina quando ardono solo le fiamme, sempre meno se nessuno tocca niente.
  // Dopo tre minuti la scena resta un quadro fermo, finché non succede qualcosa: il dispositivo resta fresco e la pagina intorno scorre
  function ritmo(now) {
    if (O.fps) return 1000 / O.fps;
    if (mosso > now) return 0;
    const f = now - mosso,
      b = mob || costo > 14 ? 50 : 40;
    return FX.length || modo === 'bella' || f < 15000 ? b : f < 60000 ? 66 : f < 180000 ? 140 : Infinity;
  }
  // l'attesa lunga la fa un orologio, non lo schermo: fra un quadro e l'altro il dispositivo dorme davvero
  const chiama = () => {
      sosta = 0;
      raf = requestAnimationFrame(quadro);
    },
    prossimo = () => {
      const p = ritmo(performance.now());
      if (p < 25) chiama();
      else if (p < Infinity) sosta = setTimeout(chiama, p - 12);
    };
  // su uno schermo da 120 quadri al secondo se ne salta uno sì e uno no
  function quadro(now) {
    raf = 0;
    if (perso || !C) return;
    if (now - ult < 12 && !O.fps) {
      chiama();
      return;
    }
    const dt = min(0.1, (now - ult) / 1000);
    const corre = mosso > now;
    const via = performance.now();
    ult = now;
    let att = camera(dt);
    if (att) mosso = now + 300;
    if (inA < 1) {
      inA = min(1, (now - inT) / 2600);
      att = true;
      if (inA === 1) sprite();
    }
    const t = (now - t0) / 1000;
    // porte che girano, miniature che camminano
    porte.forEach(p => {
      if (p.a !== p.ap) {
        p.a += cl(p.ap - p.a, -dt * 3.2, dt * 3.2);
        att = true;
      }
    });
    let cam = false;
    for (const p of PD.values()) {
      if (p.q.length) {
        att = true;
        p.t += dt / (p.q.length > 9 ? 0.085 : 0.15);
        while (p.t >= 1 && p.q.length) {
          p.t -= 1;
          p.da = p.q.shift();
          [p.ax, p.ay] = p.da;
          cam = p.da;
        }
        if (p.q.length) {
          const [a, b] = p.q[0],
            e = smo(cl(p.t));
          p.ax = mix(p.da[0], a, e);
          p.ay = mix(p.da[1], b, e);
          p.salto = sin(cl(p.t) * PI) * 0.13;
        } else {
          p.salto = 0;
          p.t = 0;
          if (O.arrivo) O.arrivo(p.id);
        }
      }
      if (p.ko ? p.ko_ < 1 : p.ko_ > 0) {
        p.ko_ = cl(p.ko_ + (p.ko ? dt : -dt) * 2.6);
        att = true;
      }
      if (p.via_ && now - p.via_ > 420) {
        if (p.T) gl.deleteTexture(p.T);
        PD.delete(p.id);
        etichette();
      }
    }
    if (cam && O.passo) O.passo(cam);
    if (nT < 1) {
      nT = min(1, nT + dt * 2.6);
      sfuma(smo(nT));
      att = true;
    }
    muoviFX(now);
    if (FX.length) att = true;
    if (att) mosso = max(mosso, now + 120);
    disegna(t);
    segui();
    pesa(via, corre);
    if (O.quadro) O.quadro(t);
    if (vivo || att || VOLA.length) prossimo();
  }
  // la scena si disegna su una tela nascosta, poi si rifinisce; se il dispositivo arranca si torna al disegno diretto
  let QF = null;
  function quadri() {
    const w = tela.width,
      h = tela.height;
    if (QF && QF.w === w && QF.h === h) return QF;
    if (QF) butta();
    const ms = mob ? 0 : min(4, gl.getParameter(gl.MAX_SAMPLES) || 0),
      T = (a, b) => {
        const t = tex(gl.LINEAR),
          f = gl.createFramebuffer();
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, a, b);
        gl.bindFramebuffer(gl.FRAMEBUFFER, f);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        return {t, f, w: a, h: b};
      },
      rb = (F, k) => {
        const b = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, b);
        if (ms > 1) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, ms, F, w, h);
        else gl.renderbufferStorage(gl.RENDERBUFFER, F, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, k, gl.RENDERBUFFER, b);
        return b;
      };
    gl.activeTexture(gl.TEXTURE10);
    const q = v => max(2, v >> 1),
      a = T(w, h),
      b = T(q(w), q(h)),
      b2 = T(q(w), q(h)),
      c = T(q(q(w)), q(q(h))),
      c2 = T(q(q(w)), q(q(h))),
      d = T(q(q(q(w))), q(q(q(h)))),
      d2 = T(q(q(q(w))), q(q(q(h))));
    let f,
      bs = [];
    if (ms > 1) {
      f = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      bs = [rb(gl.RGBA8, gl.COLOR_ATTACHMENT0), rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)];
    } else {
      f = a.f;
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      bs = [rb(gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT)];
    }
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    QF = {w, h, ms, f, bs, a, b, b2, c, c2, d, d2, ok};
    if (!ok) {
      butta();
      bel = false;
    }
    return QF;
  }
  function butta() {
    if (!QF) return;
    [QF.a, QF.b, QF.b2, QF.c, QF.c2, QF.d, QF.d2].forEach(o => {
      gl.deleteTexture(o.t);
      gl.deleteFramebuffer(o.f);
    });
    QF.bs.forEach(b => gl.deleteRenderbuffer(b));
    if (QF.ms > 1) gl.deleteFramebuffer(QF.f);
    QF = null;
  }
  function rifinisci() {
    const Q = QF,
      P = PR.g,
      passa = (da, a, px, py, so) => {
        gl.bindFramebuffer(gl.FRAMEBUFFER, a.f);
        gl.viewport(0, 0, a.w, a.h);
        lega(10, da.t);
        gl.uniform2f(P.u.uPx, px / da.w, py / da.h);
        gl.uniform1f(P.u.uSo, so);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
    if (Q.ms > 1) {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, Q.f);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, Q.a.f);
      gl.blitFramebuffer(0, 0, Q.w, Q.h, 0, 0, Q.w, Q.h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    }
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    gl.disable(gl.CULL_FACE);
    gl.bindVertexArray(V0);
    gl.useProgram(P);
    gl.uniform1i(P.u.uT0, 10);
    passa(Q.a, Q.b, 1, 1, -1);
    passa(Q.b, Q.c, 1, 1, 0.7);
    passa(Q.b, Q.b2, 1.25, 0, 0);
    passa(Q.b2, Q.b, 0, 1.25, 0);
    passa(Q.c, Q.d, 1, 1, -1);
    passa(Q.c, Q.c2, 1, 0, 0);
    passa(Q.c2, Q.c, 0, 1, 0);
    passa(Q.d, Q.d2, 1.6, 0, 0);
    passa(Q.d2, Q.d, 0, 1.6, 0);
    passa(Q.d, Q.d2, 1.6, 0, 0);
    passa(Q.d2, Q.d, 0, 1.6, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, tela.width, tela.height);
    const q = PR.q;
    gl.useProgram(q);
    lega(10, Q.a.t);
    lega(11, Q.b.t);
    lega(12, Q.d.t);
    gl.uniform1i(q.u.uT0, 10);
    gl.uniform1i(q.u.uT1, 11);
    gl.uniform1i(q.u.uT2, 12);
    const fu = proietta(K.x, K.h || 0.3, K.z),
      y = fu ? cl(1 - fu[1] / max(1, tela.clientHeight), 0.2, 0.8) : 0.5,
      vi = cl((70 - K.d) / 50);
    // la sfocatura da plastico, davanti e dietro. In una veduta no: la foto si ingrandisce, e deve essere nitida dappertutto
    gl.uniform4f(q.u.uFu, y, mix(0.3, 0.22, vi), mix(0.7, 0.6, vi), O.veduta ? 0 : cl((1.32 - K.p) / 0.3) * mix(0.7, 0.92, vi));
    gl.uniform1f(q.u.uBa, mix(0.5, 0.95, CI.n));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
    gl.bindVertexArray(null);
  }
  function disegna(t) {
    const be = bel && quadri().ok;
    gl.bindFramebuffer(gl.FRAMEBUFFER, be ? QF.f : null);
    gl.viewport(0, 0, tela.width, tela.height);
    const ms_ = be ? QF.ms > 1 : !mob && !bel_;
    if (ms_) gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    gl.clearColor(0.02, 0.018, 0.026, 1);
    gl.depthMask(true);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.disable(gl.BLEND);
    gl.enable(gl.CULL_FACE);
    gl.cullFace(gl.BACK);
    lega(0, Tl);
    lega(1, Tf);
    lega(2, TC, gl.TEXTURE_2D_ARRAY);
    lega(3, TN, gl.TEXTURE_2D_ARRAY);
    lega(4, To);
    lega(5, Ti);
    lega(6, Td);
    lega(7, Tr);
    lega(8, Tn);
    lega(13, Tt);
    gl.activeTexture(gl.TEXTURE9);
    let u = null;
    const veste = p => {
      u = comuni(p, t);
      if (u.uMs) gl.uniform1f(u.uMs, ms_ ? 1 : 0);
      gl.uniform1f(u.uOmN, C.citta && !C.meteo && CI.s[0] > 0 ? (C.ora === 'notte' ? 0 : 0.5) : 0);
      gl.uniform1f(u.uGri, gri);
      gl.uniform1f(u.uSca, C.sca || 1);
      gl.uniform1f(u.uNot, CI.n);
      gl.uniform1f(u.uTagl, 1);
      gl.uniform3f(u.uRc, ...rcol);
      const pp = [...PD.values()].filter(p => !p.via_).slice(0, 10);
      gl.uniform1i(u.uPn, pp.length);
      if (pp.length)
        gl.uniform4fv(
          u.uPed,
          pp.flatMap(p => [p.ax, (p.y3 || 0) + 0.5 * p.s, p.ay, 0.72 * p.s + 0.12])
        );
      gl.uniform1i(u.uAn, aree.length);
      if (aree.length) {
        gl.uniform4fv(
          u.uA0,
          aree.flatMap(a => [a.x, a.y, a.r, TIP[a.t] || 0])
        );
        gl.uniform4fv(
          u.uA1,
          aree.flatMap(a => [a.d || 0, a.w || 1, 0, a.a == null ? 1 : a.a])
        );
        gl.uniform3fv(
          u.uAc,
          aree.flatMap(a => a.c)
        );
      }
      gl.uniformMatrix4fv(u.uM, false, ID);
    };
    gl.vertexAttrib4f(5, 0, 0, 0, 0);
    gl.vertexAttrib4f(6, 1, 1, 1, 0);
    gl.vertexAttrib4f(7, 0, 0, 0, 0);
    gl.disable(gl.CULL_FACE);
    veste(PR.m);
    gl.bindVertexArray(G_.v);
    let L_ = PZ.R,
      H_ = [];
    if (inA >= 1) {
      L_ = inVista();
      if (neb && Gn.n) {
        H_ = L_.filter(o => !o.vis && !acceso(o));
        if (H_.length) L_ = L_.filter(o => !H_.includes(o));
      }
    }
    tira(L_, 'a', 'an');
    if (Gq.n) {
      gl.bindVertexArray(Gq.v);
      gl.drawArrays(gl.TRIANGLES, 0, Gq.n);
    }
    if (VI && inA >= 1) {
      const L = VI.v.passo(t, K.d);
      VI.g.forEach((o, i) => {
        const a = L[i];
        if (!a || !a.n) return;
        gl.bindVertexArray(o.v);
        gl.bindBuffer(gl.ARRAY_BUFFER, o.i);
        gl.bufferData(gl.ARRAY_BUFFER, a.d.subarray(0, a.n * 12), gl.DYNAMIC_DRAW);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, o.n, a.n);
      });
    }
    // le ante
    if (inA > 0.6)
      for (const p of porte) {
        const g = anteDi(p.h),
          a = (p.d ? -PI / 2 : 0) - p.a * 1.75,
          c = cos(a),
          s = sin(a),
          x = p.d ? p.x : p.x + 0.08,
          z = p.d ? p.y + 0.08 : p.y;
        gl.uniformMatrix4fv(u.uM, false, new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, x, p.lo, z, 1]));
        gl.bindVertexArray(g.v);
        gl.drawArrays(gl.TRIANGLES, 0, g.n);
      }
    // le basi
    for (const p of PD.values()) {
      const s = p.s * 0.92;
      p.y3 = M.alt(p.ax, p.ay) + (p.salto || 0) + (p.nas ? max(0, 1 - (performance.now() - p.nas) / 420) ** 2 * 1.5 : 0);
      const e = p.via_ ? max(0, 1 - (performance.now() - p.via_) / 400) : 1;
      gl.uniformMatrix4fv(u.uM, false, new Float32Array([s * e, 0, 0, 0, 0, s, 0, 0, 0, 0, s * e, 0, p.ax, p.y3 + 0.01, p.ay, 1]));
      gl.uniform1f(u.uTagl, p.ko ? 0.5 : 1);
      gl.bindVertexArray(Gb.v);
      gl.drawArrays(gl.TRIANGLES, 0, Gb.n);
    }
    veste(PR.g_);
    gl.bindVertexArray(G_.v);
    tira(L_, 'b', 'bn');
    if (H_.length) {
      comuni(PR.n, t);
      gl.bindVertexArray(Gn.v);
      tira(H_, 'v', 'vn');
    }
    // il tavolo, o le nuvole
    gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
    u = comuni(PR.t, t);
    const nu = C.tipo === 'aeronave';
    gl.uniform4f(u.uTv, C.w / 2, C.h / 2, nu ? -7 : -1.16, nu ? 120 : max(60, C.w * 1.7));
    gl.uniform1f(u.uNuv, nu ? 1 : 0);
    gl.bindVertexArray(V0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (Ga.n) {
      u = comuni(PR.a, t);
      const sp = C.tipo === 'fogne',
        ci = C.citta;
      gl.uniform3f(u.uAcq, ...(sp ? [0.2, 0.24, 0.13] : ci ? [0.13, 0.19, 0.14] : [0.17, 0.27, 0.25]));
      gl.uniform3f(u.uAcf, ...(sp ? [0.045, 0.06, 0.03] : ci ? [0.012, 0.045, 0.052] : [0.022, 0.062, 0.082]));
      gl.uniform1f(u.uCor, sp ? 1.4 : 1);
      gl.depthMask(false);
      gl.bindVertexArray(Ga.v);
      gl.drawArrays(gl.TRIANGLES, 0, Ga.n);
    }
    gl.depthMask(false);
    u = comuni(PR.r, t);
    gl.bindVertexArray(V0);
    for (const p of PD.values()) {
      if (p.via_) continue;
      const y = M.alt(p.ax, p.ay);
      gl.uniform4f(u.uPo, p.ax + 0.05, y + 0.022, p.ay + 0.04, 0.66 * p.s);
      gl.uniform4f(u.uRg, 0, 0.62, 0, 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform4f(u.uPo, p.ax, p.y3 + 0.095, p.ay, 0.52 * p.s);
      gl.uniform3f(u.uCo, ...p.c3);
      gl.uniform4f(u.uRg, 1, p.vita == null ? 1 : cl(p.vita), p.turno ? 1 : p.sel ? 0.5 : 0, p.ko ? 0.35 : 1);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    // i cartoncini, dal più lontano
    gl.depthMask(true);
    u = comuni(PR.p, t);
    const now = performance.now(),
      el = K.p,
      giu = smo(cl((el - 1.12) / 0.36));
    const L = [...PD.values()].sort((a, b) => (b.ax - eye[0]) ** 2 + (b.ay - eye[2]) ** 2 - (a.ax - eye[0]) ** 2 - (a.ay - eye[2]) ** 2);
    for (const p of L) {
      const R = [cos(K.y), 0, -sin(K.y)],
        in_ = [-sin(K.y), 0, -cos(K.y)],
        le = mix(0.12, PI / 2 - 0.02, max(giu, smo(p.ko_) * 0.985)),
        U = [in_[0] * sin(le), cos(le), in_[2] * sin(le)],
        s = p.s,
        W = 0.8 * s,
        H = 1.2 * s;
      let x = p.ax,
        z = p.ay,
        y = p.y3 + 0.09;
      const sd = max(giu, p.ko_);
      x -= in_[0] * H * 0.5 * sd;
      z -= in_[2] * H * 0.5 * sd;
      y += sd * 0.05;
      if (p.af) {
        const q = (now - p.af.t) / 340;
        if (q >= 1) p.af = null;
        else {
          const k = sin(q * PI) * 0.34,
            l = hypot(p.af.x, p.af.y) || 1;
          x += (p.af.x / l) * k;
          z += (p.af.y / l) * k;
        }
      }
      let tr = 0;
      if (p.colp) {
        const q = (now - p.colp) / 420;
        if (q >= 1) p.colp = 0;
        else {
          x += sin(q * 38) * 0.07 * (1 - q);
          tr = (1 - q) ** 2 * 0.42;
        }
      }
      const al = p.via_ ? max(0, 1 - (now - p.via_) / 400) : 1;
      gl.uniform4f(u.uPo, x, y, z, 1);
      gl.uniform3f(u.uRi, ...R);
      gl.uniform3f(u.uUp, ...U);
      gl.uniform3f(u.uTin, ...(p.colT || [1, 1, 1]));
      lega(8, p.T);
      gl.uniform4f(u.uCa, W * 1.03, H * 1.02, 0.01, -0.022);
      gl.uniform4f(u.uPt, al, 0, 1, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.uniform4f(u.uCa, W, H, 0, 0.004);
      gl.uniform4f(u.uPt, al, p.ko_ * 0.95, 0, tr);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.depthMask(false);
    u = comuni(PR.s, t);
    gl.uniform3f(u.uCr, ...cR);
    gl.uniform3f(u.uCu, ...cU);
    {
      const f = cl(K.d * 1.25, 16, max(20, max(C.w, C.h) * 1.3));
      gl.uniform3f(u.uFoc, K.x, f, K.z);
      gl.uniform1f(u.uPix, (0.62 * K.d) / f / max(300, tela.height));
    }
    if (Gs.n) {
      gl.bindVertexArray(Gs.v);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Gs.n);
    }
    if (nFx) {
      gl.bindVertexArray(Gx.v);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, nFx);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    if (be) rifinisci();
  }
  function segui() {
    if (!sop) return;
    for (const [k, e] of ET) {
      const p = PD.get(k),
        q = p && proietta(p.ax, p.y3 + (K.p > 1.3 ? 0.1 : 1.32) * p.s, p.ay + (K.p > 1.3 ? 0.62 * p.s * cos(K.y) : 0));
      const t = q
        ? `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-100%) scale(${cl(q[2] / 62, 0.62, 1.15).toFixed(2)})`
        : '';
      if (e.__t === t) continue;
      e.__t = t;
      e.style.opacity = q ? '' : 0;
      if (q) e.style.transform = t;
    }
    for (const v of VOLA) {
      const a = (performance.now() - v.t) / 1700,
        q = proietta(v.x, v.h + a * 0.75, v.y);
      if (q)
        v.e.style.transform =
          `translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px) translate(-50%,-50%) scale(` +
          (cl(q[2] / 52, 0.75, 1.7) * (a < 0.12 ? 0.4 + a * 7 : 1.24 - min(0.24, (a - 0.12) * 0.9))).toFixed(3) +
          ')';
      v.e.style.opacity = a > 0.7 ? (1 - a) / 0.3 : 1;
    }
  }
  const sveglia = () => {
    const n = performance.now();
    mosso = max(mosso, n);
    if (raf || perso || document.hidden) return;
    clearTimeout(sosta);
    if (!sosta) ult = n - 33;
    chiama();
  };
  function misura(f) {
    const r = punti(liv),
      w = max(2, round(tela.clientWidth * r)),
      h = max(2, round(tela.clientHeight * r));
    if (f || tela.width !== w || tela.height !== h) {
      tela.width = w;
      tela.height = h;
      PW = w;
      PH = h;
      sveglia();
    }
  }
  const ro = window.ResizeObserver ? new ResizeObserver(() => misura()) : null;
  if (ro) ro.observe(tela);
  misura(true);
  const vis_ = () => {
    if (!document.hidden) sveglia();
  };
  document.addEventListener('visibilitychange', vis_);
  return {
    aggiunte,
    vita,
    mira: (px, py) => (VP ? {o: eye.slice(), d: raggio(px, py)} : null),
    sfondo,
    schiarisci(v) {
      schi = v ? 1 : 0;
      sveglia();
    },
    campo,
    pedine,
    guarda,
    riquadra,
    adatta,
    margini,
    tocca,
    proietta,
    caselle,
    zone,
    colpo,
    scoppio,
    cura,
    cade,
    numero,
    segna,
    camera: () => K,
    limiti,
    sveglia,
    misura,
    // chi guarda (per la nebbia), le luci portate in mano, le caselle già viste
    sguardo(o) {
      neb = !!o.neb;
      occhi = o.occhi || [];
      luciX = o.luci || [];
      if (o.noti !== undefined) {
        noti = o.noti;
        if (o.azzera && C) {
          ge.fillStyle = '#000';
          ge.fillRect(0, 0, te.width, te.height);
        }
      }
      if (C) {
        luci();
        nebbia(o.subito);
        sprite();
        sveglia();
      }
    },
    // la grafica: com'è adesso e come la si vuole. «costo» sono i millesimi di secondo di un quadro
    grafica(m) {
      if (m && m !== modo) {
        modo = m;
        muro = -1;
        sceso = 0;
        if (forzato == null && !O.foto) grado(m === 'bella' ? 0 : m === 'fluida' ? FIN : min(1, FIN));
      }
      return {
        modo,
        grado: liv,
        gradi: FIN + 1,
        costo: round(costo),
        punti: [tela.width, tela.height],
        nitido: +punti(liv).toFixed(2),
        scheda: tecnico,
        finta,
        leggera: mob,
        scintille: Gs.n
      };
    },
    anima(si) {
      if (vivo === !!si) return;
      vivo = !!si;
      if (si) sveglia();
    },
    griglia(g) {
      gri = g;
      sveglia();
    },
    macchie: () => segni,
    quota: (x, y) => (M ? M.alt(x, y) : 0),
    pos: id => {
      const p = PD.get(id);
      return p ? [p.ax, p.ay] : null;
    },
    // da dove si sta guardando: serve a chi fotografa la città e poi ci appoggia sopra i segnalini (arte/vedute.py)
    matrice: () => (VP ? {vp: Array.from(VP), eye: eye.slice()} : null),
    // una fotografia del campo adesso
    foto() {
      const t = (performance.now() - t0) / 1000;
      camera(0.001);
      disegna(t);
      return tela.toDataURL('image/jpeg', 0.85);
    },
    libera() {
      andato = true;
      cancelAnimationFrame(raf);
      raf = 0;
      perso = true;
      if (ro) ro.disconnect();
      document.removeEventListener('visibilitychange', vis_);
      ET.forEach(e => e.remove());
      ET.clear();
      const e = gl.getExtension('WEBGL_lose_context');
      if (e) e.loseContext();
    }
  };
}
