"""Le basi delle prove: un server locale, un Firestore finto e severo, un browser con più dispositivi allo stesso tavolo."""
import asyncio, functools, http.server, os, threading, json
from playwright.async_api import async_playwright

QUI = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(QUI, '..', '..'))
CODE = 'abcdefghijklmnopqrstuvwxyz1234'  # un codice di tavolo finto: quello vero non sta mai nel repo
PAROLA = 'lanterna'
FS = open(os.path.join(QUI, 'mockfs.js'), encoding='utf8').read()
CHROME = next((p for p in ('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser') if os.path.exists(p)), None)


class _H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class Tavolo:
    """async with Tavolo() as t:  m = await t.master();  n = await t.scheda('nerian');  s = await t.schermo()"""

    def __init__(self, store=None, args=(), permessi=(), init=''):
        self.store, self.args, self.perm, self.init, self.errs, self.pages = store or {}, list(args), list(permessi), init, [], []

    async def __aenter__(self):
        self.srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(_H, directory=ROOT))
        threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.U = 'http://127.0.0.1:%d/' % self.srv.server_address[1]
        self.pw = await async_playwright().start()
        self.b = await self.pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] + self.args)
        self.c = await self.b.new_context(viewport={'width': 1440, 'height': 900}, permissions=self.perm)
        await self._rete(self.c)
        return self

    async def _rete(self, c):
        await c.route('https://www.gstatic.com/firebasejs/**/firebase-app.js', lambda r: r.fulfill(content_type='text/javascript', body='export function initializeApp(c){return {}}'))
        await c.route('https://www.gstatic.com/firebasejs/**/firebase-firestore.js', lambda r: r.fulfill(content_type='text/javascript', body=FS))
        await c.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(content_type='text/css', body=''))
        await c.route('https://fonts.gstatic.com/**', lambda r: r.abort())
        seme = {('tavoli/%s/%s' % (CODE, k)): v for k, v in self.store.items()}
        await c.add_init_script("sessionStorage.setItem('eco-splash','1');localStorage.setItem('eco-splash',new Date().toISOString().slice(0,10));"
                                "if(!localStorage.getItem('eco-parola'))localStorage.setItem('eco-parola','" + PAROLA + "');"
                                "window.__grafica=2;"  # la grafica 3D qui sta ferma sul gradino leggero: senza scheda grafica si metterebbe a cambiare da sola a metà prova. Chi la vuole viva mette init='window.__grafica=null;'
                                "window.__MOCK={offline:false,store:" + json.dumps(seme) + ",ls:[],pend:[],writes:0};" + self.init)

    async def __aexit__(self, *a):
        for p in self.pages:
            try:
                for x in await p.evaluate('(window.__MOCK&&window.__MOCK.bad)||[]'):
                    self.errs.append(p.nome + ' · Firestore: ' + x)
            except Exception:
                pass
        await self.b.close(); await self.pw.stop(); self.srv.shutdown()

    async def pagina(self, nome, url, w, h, init='', attesa=1300):
        p = await self.c.new_page(); p.nome = nome
        p.on('pageerror', lambda e: self.errs.append(nome + ' · ' + str(e)))
        p.on('console', lambda m: self.errs.append(nome + ' · ' + m.text) if m.type == 'error' and m.text.startswith('ECO:') else None)
        await p.set_viewport_size({'width': w, 'height': h})
        # i dadi 3D sulle schede fanno aspettare il risultato: qui sono spenti, tranne nelle prove che li chiedono (__dadiAnche) o con DADI3D=1
        if not os.environ.get('DADI3D'): await p.add_init_script("if(!window.__dadiAnche&&localStorage.getItem('eco-dadi3d')==null)localStorage.setItem('eco-dadi3d','0')")
        # l'avviso delle novità sposta le carte del master: qui è già letto, tranne nella prova che lo chiede
        if nome == 'master': await p.add_init_script("try{if(!localStorage.getItem('eco-novita-master'))localStorage.setItem('eco-novita-master','9')}catch(e){}")
        if init: await p.add_init_script(init)
        await p.goto(self.U + url + ('&' if '?' in url else '?') + 't=' + CODE); await p.wait_for_timeout(attesa)
        self.pages.append(p); return p

    async def master(self, hash_='', **k): return await self.pagina('master', 'master.html', 1440, 900, **k) if not hash_ else await self._m(hash_, **k)
    async def _m(self, h, **k):
        p = await self.pagina('master', 'master.html', 1440, 900, **k); await p.evaluate("location.hash='%s'" % h); await p.wait_for_timeout(300); return p
    async def scheda(self, pg, w=390, h=844, **k): return await self.pagina(pg, pg + '.html', w, h, **k)
    async def schermo(self, w=1280, h=800, **k):
        p = await self.pagina('tablet', 'schermo.html', w, h, **k)
        await p.evaluate("(()=>{const b=document.querySelector('#go');if(b)b.click()})()"); await p.wait_for_timeout(400)
        await p.evaluate("(()=>{const r=document.getElementById('recap');if(r)r.hidden=true})()"); return p


D = 'tavoli/' + CODE + '/'
async def leggi(p, path): return await p.evaluate('k=>window.__MOCK.store[k]', D + path)
async def scrivi(p, path, val, merge=False):
    """scrive nel database finto come farebbe un altro dispositivo"""
    await p.evaluate('([k,v,m])=>{const M=window.__MOCK;M.store[k]=m?Object.assign({},M.store[k]||{},v):v;M.bc.postMessage({op:{path:k,op:{data:M.store[k]}}});M.fire()}', [D + path, val, merge])
async def pf(p): return await p.evaluate('window.__eco.S().hp')
# dadi decisi dalla prova: i prossimi d20 (e gli altri dadi) escono in quest'ordine
DADI = "(()=>{const o=crypto.getRandomValues.bind(crypto);window.__q=[];crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1&&window.__q.length){a[0]=window.__q.shift()-1;return a}return o(a)}})();"


class Esito:
    def __init__(self, nome): self.nome, self.ko, self.n = nome, [], 0
    def __call__(self, cond, testo, *info):
        self.n += 1
        if not cond: self.ko.append(testo + (' → ' + ' '.join(map(str, info)) if info else '')); print('   ✗', self.ko[-1])
        return cond
