"""Quando esce una versione nuova: arriva tutta insieme, da sola quando si può, e senza rete l'app si apre lo stesso.
Il server fa come GitHub Pages: dice al browser di tenere ogni file in memoria per dieci minuti."""
import http.server, json, os, re, shutil, tempfile, threading
from base import ROOT, CHROME, CODE
from playwright.async_api import async_playwright

VB = 'bbbbbbbbbb'
CAMBIATI = ('schermo.js', 'tavolo.js')


class Sito:
    def __init__(self):
        self.tmp = tempfile.mkdtemp(); self.a, self.b = os.path.join(self.tmp, 'a'), os.path.join(self.tmp, 'b'); self.giu = False
        ig = shutil.ignore_patterns('sorgenti', '.git', 'suoni', 'scene'); shutil.copytree(ROOT, self.a, ignore=ig); shutil.copytree(ROOT, self.b, ignore=ig)
        self.va = json.load(open(os.path.join(ROOT, 'versione.json')))['v']
        for f in os.listdir(self.b):  # la versione B: stesso codice, altra impronta e un segno in ogni file
            if f.endswith(('.js', '.html', '.json')):
                p = os.path.join(self.b, f); s = open(p, encoding='utf8').read().replace(self.va, VB)
                if f in CAMBIATI: s += "\nwindow.__segno=(window.__segno||'')+'B';"
                open(p, 'w', encoding='utf8').write(s); t = os.path.getmtime(p) + 60; os.utime(p, (t, t))
        # i due file cambiati hanno anche un'altra impronta nell'elenco dei moduli
        for f in ('sw.js', 'moduli.json'):
            p = os.path.join(self.b, f); s = open(p, encoding='utf8').read()
            for x in CAMBIATI: s, n = re.subn(r'("%s"\s*:\s*")\w{8}"' % re.escape(x), r'\g<1>00000000"', s); assert n == 1, (f, x, n)
            open(p, 'w', encoding='utf8').write(s)
        self.root = self.a; self.chiesti = []; me = self

        class H(http.server.SimpleHTTPRequestHandler):
            def translate_path(s, p): return os.path.join(me.root, p.split('?')[0].lstrip('/') or 'index.html')
            def end_headers(s): s.send_header('Cache-Control', 'max-age=600'); super().end_headers()
            def do_GET(s):
                if me.giu: s.connection.close(); return
                if '.js?v=' in s.path: me.chiesti.append(s.path.split('/')[-1])
                super().do_GET()
            def log_message(s, *a): pass
        self.srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), H); threading.Thread(target=self.srv.serve_forever, daemon=True).start()
        self.U = 'http://127.0.0.1:%d/' % self.srv.server_address[1]

    def chiudi(self): self.srv.shutdown(); shutil.rmtree(self.tmp, ignore_errors=True)


STATO = """()=>{const v=[...new Set(performance.getEntriesByType('resource').map(e=>e.name).filter(n=>/\\.js\\?v=/.test(n)).map(n=>n.split('v=')[1]))];
  return {codice:v,pagina:(document.documentElement.innerHTML.match(/\\.js\\?v=([0-9a-f]+)/)||[])[1],barra:!!document.getElementById('updbar')}}"""

APV = "import('./sync.js?v='+(document.documentElement.innerHTML.match(/\\.js\\?v=([0-9a-f]+)/)||[])[1]).then(m=>m.APPV)"


async def _prova(ok, fn):
    s = Sito()
    async with async_playwright() as pw:
        b = await pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox']); c = await b.new_context()
        await c.add_init_script("sessionStorage.setItem('eco-splash','1');if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js')")
        try: await fn(s, c)
        finally: await b.close(); s.chiudi()


async def riapertura(ok):
    async def f(s, c):
        for pag in ('schermo.html', 'nerian.html', 'master.html'):
            s.root = s.a; p = await c.new_page(); u = s.U + pag + '?t=' + CODE; await p.goto(u); await p.wait_for_timeout(2500); await p.reload(); await p.wait_for_timeout(1500)
            v = await p.evaluate(STATO); ok(v['codice'] == [s.va] and v['pagina'] == s.va, pag + ': versione A', v)
            s.root = s.b; await p.goto('about:blank'); await p.goto(u); await p.wait_for_timeout(2500); v = await p.evaluate(STATO)
            ok(v['codice'] == [VB] and v['pagina'] == VB and not v['barra'], pag + ': riaperta subito dopo la pubblicazione è tutta nuova', v)
            # la prima pagina porta sul dispositivo la versione B: viaggiano solo i file cambiati, gli altri si ritimbrano qui
            if pag == 'schermo.html':
                nuovi = {x.split('?')[0] for x in s.chiesti if VB in x}; ok(nuovi == set(CAMBIATI), 'si riscarica solo quello che è cambiato', nuovi)
                ok(await p.evaluate("window.__segno==='B'"), 'e quello cambiato è davvero il nuovo')
            await p.close()
    await _prova(ok, f)


async def aperta(ok):
    """Una scheda lasciata aperta: ripresa in mano dopo un po' si aggiorna da sola; se si sta scrivendo compare solo «Aggiorna»."""
    NAS = "v=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))}"
    async def f(s, c):
        s.root = s.a; p = await c.new_page(); await p.clock.install(); await p.goto(s.U + 'nerian.html?t=' + CODE); await p.wait_for_timeout(1500); await p.clock.run_for(20000); s.root = s.b
        await p.evaluate(NAS, True); await p.clock.run_for(20000); await p.evaluate(NAS, False); await p.wait_for_timeout(1500); v = await p.evaluate(STATO)
        ok(v['barra'] and v['pagina'] == s.va, 'messa via per poco: propone «Aggiorna»', v)
        await p.evaluate(NAS, True); await p.clock.run_for(90000); await p.evaluate(NAS, False); await p.wait_for_timeout(3000); v = await p.evaluate(STATO)
        ok(v['pagina'] == VB and await p.evaluate(APV) == VB, 'ripresa dopo un minuto e mezzo: si aggiorna da sola', v); await p.close()
        # il tablet durante la serata non si ricarica da solo
        s.root = s.a; t = await c.new_page(); await t.clock.install(); s2 = s.U + 'schermo.html?t=' + CODE; await t.goto(s2); await t.wait_for_timeout(1500); await t.evaluate("document.querySelector('#start').hidden=true"); await t.clock.run_for(20000); s.root = s.b
        await t.clock.run_for(185000); await t.wait_for_timeout(1500); v = await t.evaluate(STATO); ok(v['barra'] and v['pagina'] == s.va, 'tablet in partita: solo il tasto', v)
        await t.click('#updbar button'); await t.wait_for_timeout(3000); v = await t.evaluate(STATO); ok(v['pagina'] == VB and await t.evaluate(APV) == VB and await t.evaluate("window.__segno==='B'"), '«Aggiorna» porta tutto alla versione nuova', v)
    await _prova(ok, f)


async def senza_rete(ok):
    async def f(s, c):
        s.root = s.a; p = await c.new_page(); u = s.U + 'nerian.html?t=' + CODE; await p.goto(u); await p.wait_for_timeout(3000); await p.reload(); await p.wait_for_timeout(1500)
        s.giu = True; await p.goto('about:blank'); await p.goto(u); await p.wait_for_timeout(5000); v = await p.evaluate(STATO)
        ok(v['pagina'] == s.va and await p.evaluate("!!window.__eco&&window.__eco.S().hp>0"), 'senza rete la scheda si apre lo stesso', v)
        k = await p.evaluate("caches.open('dorea-2').then(c=>c.keys()).then(k=>k.map(r=>r.url).filter(x=>/versione/.test(x)).length)"); ok(k == 0, 'il controllo della versione non riempie la memoria', k)
    await _prova(ok, f)


PROVE = [riapertura, aperta, senza_rete]
