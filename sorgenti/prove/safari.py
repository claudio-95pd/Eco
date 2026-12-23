#!/usr/bin/env python3
"""L'app nel motore di Safari (WebKitGTK): le quattro schede e il diario, con centinaia di tocchi a caso. Serve per l'iPad, che Chrome non può imitare.
   apt install webkit2gtk-driver xvfb && pip install selenium;  poi  python3 sorgenti/prove/safari.py [quanti tocchi]"""
import functools, glob, http.server, json, os, subprocess, sys, threading, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from base import CODE, FS, PAROLA, ROOT
from prova_scimmia import TEL

N = int(sys.argv[1]) if len(sys.argv) > 1 else 200
SEME = {'codex/v1': {'t': 'Dorea', 'c': 'luoghi', 'x': 'La cittadina sul lago.\n\n## Le strade\n- Via Luminaria', 'rv': 1, 'f': {}}, 'sessioni/s1': {'n': 1, 'titolo': 'La strada', 'riassunto': 'Si arriva a [[Dorea]].', 'at': 1},
        'inventario/a': {'o': 'comune', 'n': 'Corda', 'q': 1, 'd': '', 'vis': 'g', 'by': 'm', 'at': 1, 'c': 1}}
# il server riscrive l'indirizzo di Firebase e infila in ogni pagina il database finto e chi annota gli errori
TESTA = """<head><script>sessionStorage.setItem('eco-splash','1');localStorage.setItem('eco-splash',new Date().toISOString().slice(0,10));window.confirm=()=>false;window.prompt=()=>null;window.alert=()=>{};window.__ERR=[];
addEventListener('error',e=>__ERR.push((e.message||e.type)+' '+(e.filename||'')+':'+(e.lineno||'')));addEventListener('unhandledrejection',e=>__ERR.push('promessa: '+(e.reason&&e.reason.message||e.reason)));
const c=console.error;console.error=(...a)=>{__ERR.push(a.map(String).join(' '));c(...a)};window.__MOCK={offline:false,store:%s,ls:[],pend:[],writes:0};</script>""" % json.dumps({'tavoli/%s/%s' % (CODE, k): v for k, v in SEME.items()})
DIARIO = """let s=arguments[0];const r=()=>{s=(s*9301+49297)%233280;return s/233280};const L=[...document.querySelectorAll('#dia button,#dia [data-e],#dia a')].filter(e=>{if(e.disabled)return false;const b=e.getBoundingClientRect();if(!b.width||!b.height||b.bottom<0||b.top>innerHeight)return false;
 const h=document.elementFromPoint(b.left+b.width/2,b.top+b.height/2);return h&&(e.contains(h)||h.contains(e))});if(!L.length)return 'none';L[Math.floor(r()*L.length)].click()"""


class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def manda(self, testo, tipo):
        b = testo.encode(); self.send_response(200); self.send_header('content-type', tipo); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p = self.path.split('?')[0]; f = os.path.join(ROOT, p.lstrip('/') or 'index.html')
        if p.endswith('firebase-app.js'): return self.manda('export function initializeApp(c){return {}}', 'text/javascript')
        if p.endswith('firebase-firestore.js'): return self.manda(FS, 'text/javascript')
        if p.startswith('/caratteri/'): return self.manda('', 'text/css')
        if os.path.isfile(f) and f.endswith(('.html', '.js')):
            t = open(f, encoding='utf8').read().replace('https://www.gstatic.com/firebasejs/', '/fb/').replace('https://fonts.googleapis.com/', '/caratteri/')
            return self.manda(t.replace('<head>', TESTA, 1), 'text/html; charset=utf-8') if f.endswith('.html') else self.manda(t, 'text/javascript')
        return super().do_GET()


def main():
    from selenium import webdriver
    from selenium.webdriver.webkitgtk.options import Options
    from selenium.webdriver.webkitgtk.service import Service
    x = subprocess.Popen(['Xvfb', ':78', '-screen', '0', '1400x1300x24'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); os.environ['DISPLAY'] = ':78'; time.sleep(.6)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=ROOT)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    o = Options(); o.binary_location = glob.glob('/usr/lib/*/webkit2gtk-4.1/MiniBrowser')[0]; o.add_argument('--automation')
    d = webdriver.WebKitGTK(options=o, service=Service('/usr/bin/WebKitWebDriver')); ko = 0
    try:
        for i, pg in enumerate(('coco', 'johan', 'shamat', 'nerian')):
            d.set_window_rect(0, 0, *((820, 1180) if i % 2 == 0 else (1180, 820))); d.get('http://127.0.0.1:%d/%s.html?t=%s' % (srv.server_address[1], pg, CODE)); time.sleep(2.2); fatti = []
            for n in range(N):
                if n % 40 == 0: d.execute_script("const m=document.querySelector('#main');if(m)m.scrollTop=Math.random()*3000")
                fatti.append(d.execute_script('return ' + TEL + '(%d)' % (1000 + n * 7 + len(pg)))); time.sleep(.02)
            d.refresh(); time.sleep(2)
            for n in range(N // 2):
                if n % 20 == 0: d.execute_script("window.__eco.ACT.diario(%s)" % ["''", "'codex'", "'e:v1'", "'inventario'", "'manuale'"][n // 20 % 5]); time.sleep(.3)
                d.execute_script(DIARIO, 700 + n * 11); time.sleep(.02)
            e = d.execute_script('return window.__ERR'); largo = d.execute_script('return document.documentElement.scrollWidth-innerWidth'); male = e or largo > 1 or fatti.count('none') > N / 2; ko += bool(male)
            print(('✗ ' if male else '✓ ') + pg, len(fatti), 'tocchi', e[:4] or '', 'esce di %d px' % largo if largo > 1 else '')
    finally: d.quit(); x.terminate()
    return 1 if ko else 0


if __name__ == '__main__': sys.exit(main())
