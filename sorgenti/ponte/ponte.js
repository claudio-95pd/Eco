// Il ponte di Dorea: un piccolo Cloudflare Worker gratuito.
// Fa due cose per l'app del tavolo: disegna immagini con Workers AI (FLUX schnell) e scarica il testo del manuale da Homebrewery.
// Risponde solo alle pagine dell'app (ORIGINE) e solo a chi conosce il codice del tavolo (TAVOLO). Non salva niente e non scrive registri.
// Prima di incollarlo su Cloudflare: al posto di TAVOLO va il codice del tavolo (quello dopo ?t= nel link dell'app).
const TAVOLO = 'INSERISCI-IL-CODICE-DEL-TAVOLO';
const ORIGINE = 'https://claudio-95pd.github.io';
const MODELLO = '@cf/black-forest-labs/flux-1-schnell';

const cors = o => ({
  'Access-Control-Allow-Origin': o === ORIGINE ? ORIGINE : 'null',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Tavolo',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin'
});
const risposta = (o, body, status, tipo) =>
  new Response(body, {
    status: status || 200,
    headers: Object.assign({'Content-Type': tipo || 'application/json; charset=utf-8', 'Cache-Control': 'no-store'}, cors(o))
  });
const errore = (o, msg, status) => risposta(o, JSON.stringify({errore: msg}), status || 400);

export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin') || '',
      url = new URL(req.url);
    if (req.method === 'OPTIONS') return new Response(null, {status: 204, headers: cors(o)});
    if (url.pathname === '/' || url.pathname === '') return risposta(o, 'Il ponte di Dorea è acceso.', 200, 'text/plain; charset=utf-8');
    if (o !== ORIGINE || req.headers.get('X-Tavolo') !== TAVOLO) return errore(o, 'Questo ponte risponde solo al tavolo di Dorea.', 403);

    // un'immagine da una descrizione: torna come JPEG in base64
    if (url.pathname === '/immagine' && req.method === 'POST') {
      if (!env.AI) return errore(o, 'Manca il collegamento a Workers AI (binding «AI»).', 500);
      let d;
      try {
        d = await req.json();
      } catch (e) {
        return errore(o, 'Richiesta non valida.');
      }
      const prompt = String(d.prompt || '')
        .slice(0, 2000)
        .trim();
      if (!prompt) return errore(o, 'Manca la descrizione.');
      try {
        // FLUX schnell accetta solo prompt e steps: ogni chiamata dà già un'immagine diversa
        const r = await env.AI.run(MODELLO, {prompt, steps: Math.max(1, Math.min(8, d.steps | 0 || 6))});
        if (!r || !r.image) return errore(o, 'Il modello non ha restituito l’immagine.', 502);
        return risposta(o, JSON.stringify({img: 'data:image/jpeg;base64,' + r.image}));
      } catch (e) {
        const m = String((e && e.message) || e);
        const fine = /3036|neuron|daily free/i.test(m),
          pieno = /3040|capacity/i.test(m);
        return risposta(
          o,
          JSON.stringify({
            errore: fine
              ? 'Per oggi le immagini gratuite sono finite: riprova domani.'
              : pieno
                ? 'Il modello è affollato: riprova tra un minuto.'
                : 'Il modello ha rifiutato la richiesta.',
            dettaglio: m.slice(0, 240)
          }),
          fine || pieno ? 429 : 502
        );
      }
    }

    // il testo del manuale da Homebrewery (solo l'id di una brew, niente altri indirizzi)
    if (url.pathname === '/manuale' && req.method === 'GET') {
      const id = url.searchParams.get('id') || '';
      if (!/^[A-Za-z0-9_-]{6,40}$/.test(id)) return errore(o, 'Id del manuale non valido.');
      const r = await fetch('https://homebrewery.naturalcrit.com/source/' + id, {headers: {'User-Agent': 'ponte-di-dorea'}});
      if (!r.ok) return errore(o, 'Homebrewery ha risposto ' + r.status + '.', 502);
      return risposta(o, await r.text(), 200, 'text/plain; charset=utf-8');
    }
    return errore(o, 'Strada sconosciuta.', 404);
  }
};
