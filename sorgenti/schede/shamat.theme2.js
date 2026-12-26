C.stress = {
  kind: 'eyes',
  glyphs: 'жψѯϟӂѪϠ',
  words: ['guarda', 'occhi', 'dentro', 'fame', 'ti vede', 'sotto la pelle'],
  whispers: [
    'Contagli le dita. Sono troppe.',
    'Non fissare il buio: ricambia.',
    'Chiedi a ognuno il suo vero nome.',
    'Prega a bassa voce. Ti stanno ascoltando.',
    'Guarda il riflesso nell’acqua prima di bere.',
    'Quella non è la sua faccia.'
  ]
};
C.fear = {n: 'Le mostruosità', note: 'Calmare Emozioni può sopprimere lo spavento', on: 'Ne vede una', off: 'Prega'};
C.theme = {
  v: [
    'Il Padre non alza la mano, se non per segnare la via.',
    'Chi semina, attende. Chi attende, crede. Chi crede, raccoglie.',
    'Tre cose tengono il mondo: la mensa, il giuramento e la veglia.',
    'Canta, anche se la farina manca. Il canto nutre chi ascolta.',
    'La terra non è nostra, ma ci presta il passo. Ogni orma pesa, ogni seme giustifica.',
    'La parola non detta salva il cuore. Chi tace prega, chi ascolta si inchina.',
    'La sera non è fine ma soglia. Chi torna con mani vuote, porti almeno la sua storia.',
    'Nulla si getta nell’acqua senza ritorno. Il pesce è il pane della notte.',
    'La Madre chiude la porta quando il vento sale. Il suo grembo è casa, la sua voce è tregua.'
  ],
  i: 0,
  flare: 0,
  odd: 0,
  motto() {
    return `«${this.v[this.i]}»`;
  },
  init() {
    this.i = Math.floor(Math.random() * this.v.length);
  },
  on(e, d, A) {
    if (e === 'motto') this.i = (this.i + 1) % this.v.length;
    if (e === 'roll' && d.k === 'heal') {
      this.flare = 1;
      A.flash('radial-gradient(circle at 50% 35%,rgba(255,214,150,.7),transparent 70%)');
    }
    if (e === 'cast' && d.heal) this.flare = Math.max(this.flare, 0.8);
    if (e === 'hp' && d.kind === 'heal') this.flare = Math.max(this.flare, 0.6);
    if (e === 'open' && d.name === 'Taumaturgia') {
      this.odd = 1;
      this.flare = 1;
      A.buzz([30, 60, 30, 60, 120]);
    }
    if (e === 'rest') {
      this.i = d.long ? 6 : 2;
      A.head();
      this.flare = 1;
    }
    if (e === 'res' && d.act === 'Perdono del Padre') {
      this.i = 0;
      A.head();
      this.flare = 1;
      A.flash('radial-gradient(circle at 50% 40%,rgba(255,228,170,.8),transparent 75%)');
    }
    if (e === 'res' && d.act === 'Scacciare Non Morti') {
      this.flare = 1;
      A.flash('radial-gradient(circle at 50% 40%,rgba(255,240,210,.85),transparent 70%)');
      A.buzz(80);
    }
    if (e === 'fear' && d.on) A.buzz([40, 40, 40, 40, 40, 40, 40]);
  },
  draw(ctx, w, h, t, A, dt) {
    if (!this.s) {
      this.s = Array.from({length: 14}, () => ({x: Math.random(), y: Math.random(), p: Math.random() * 6.28, r: 1 + Math.random() * 1.6}));
      const mk = col =>
        A.sprite(128, 128, c => {
          const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
          g.addColorStop(0, `rgba(${col},.55)`);
          g.addColorStop(0.45, `rgba(${col},.18)`);
          g.addColorStop(1, `rgba(${col},0)`);
          c.fillStyle = g;
          c.fillRect(0, 0, 128, 128);
        });
      this.gl = [mk('232,150,66'), mk('70,205,170')];
    }
    const fear = A.S().fear,
      q = dt / 16;
    this.flare *= Math.pow(0.97, q);
    this.odd *= Math.pow(0.992, q);
    ctx.clearRect(0, 0, w, h);
    let f = 0.78 + 0.11 * Math.sin(t / 130) + 0.07 * Math.sin(t / 47 + 1) + 0.05 * Math.sin(t / 311);
    if (fear) f = f * 0.38 + (Math.random() < 0.08 ? 0.3 : 0);
    const k = Math.min(1.6, f + this.flare * 0.9),
      R = Math.max(w, h) * 0.9;
    ctx.globalAlpha = Math.min(1, 0.42 * k);
    ctx.drawImage(this.gl[this.odd > 0.25 ? 1 : 0], w * 0.5 - R, h * 0.2 - R, R * 2, R * 2);
    ctx.globalAlpha = Math.min(1, 0.16 * k);
    ctx.fillStyle = 'rgb(245,225,190)';
    this.s.forEach(s => {
      s.y += 0.00012 * s.r * q;
      if (s.y > 1.02) s.y = -0.02;
      ctx.fillRect(s.x * w + Math.sin(t / 2600 + s.p) * 14, s.y * h, s.r, s.r);
    });
    ctx.globalAlpha = 1;
  }
};
