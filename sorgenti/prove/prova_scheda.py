"""La disposizione della scheda e della pagina del master: quello che serve in combattimento sta nella prima schermata,
i fogli dal basso si aprono da ovunque e si chiudono col tasto Indietro, niente esce dai bordi su nessuna misura."""
import re
from base import *
PGS = ('nerian', 'johan', 'shamat', 'coco')


async def misure(ok):
    """Nessuna sezione esce di lato, il nome sta su una riga, gli attacchi si vedono senza scorrere."""
    async with Tavolo() as t:
        for pg in PGS:
            p = await t.scheda(pg, attesa=900)
            for w, h in ((320, 640), (360, 740), (390, 844), (820, 1180)):
                await p.set_viewport_size({'width': w, 'height': h}); male = []
                for v in ('scheda', 'scontro', 'magia', 'doti', 'storia'):
                    if v == 'magia' and pg == 'nerian': continue
                    await p.evaluate("v=>window.__eco.ACT.tab(v)", v); await p.wait_for_timeout(430)
                    male += await p.evaluate("""v=>{const out=[],s=document.querySelector('#s-'+v);s.querySelectorAll('.card').forEach(c=>{const R=c.getBoundingClientRect();if(R.right>innerWidth+1||R.left<-1)out.push(v+': riquadro fuori '+Math.round(R.right));
                      c.querySelectorAll('button,b,span,small,input').forEach(x=>{const q=x.getBoundingClientRect();if(q.width&&q.right>R.right+1)out.push(v+': '+(x.textContent||x.tagName).trim().slice(0,24)+' +'+Math.round(q.right-R.right))})});return out.slice(0,4)}""", v)
                if await p.evaluate("(()=>{const n=document.querySelector('#h-name');return n.scrollWidth>n.clientWidth+1})()"): male.append('nome tagliato')
                ok(not male, '%s a %d punti: niente fuori posto' % (pg, w), male[:5])
            await p.close(); t.pages.remove(p)
            p = await t.scheda(pg, attesa=900); await p.evaluate("window.__eco.ACT.tab('scontro')"); await p.wait_for_timeout(500)
            y = await p.evaluate("[document.querySelector('.atks .die').getBoundingClientRect().bottom,document.querySelector('nav').getBoundingClientRect().top]")
            ok(y[0] < y[1], '%s: il primo attacco si vede senza scorrere' % pg, y)
            ok(bool(await p.evaluate("/^\\S+ \\d+ · /.test(document.querySelector('#h-sub').textContent)")), pg + ': il livello sta accanto alla classe')
            await p.close(); t.pages.remove(p)
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def fogli(ok):
    """I dadi liberi e gli effetti si aprono da qualunque sezione; Indietro chiude il foglio e non esce dalla scheda."""
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=DADI)
        aperto = "(()=>{const k=document.querySelector('#fg');return !!k&&!k.hidden&&k.classList.contains('on')})()"
        await n.evaluate("window.__eco.ACT.tab('storia')"); await n.wait_for_timeout(500)
        await n.click('#diceb'); await n.wait_for_timeout(500); ok(await n.evaluate(aperto), 'il dado in alto apre i dadi liberi')
        await n.click('#fg [data-a=tray][data-v="6"]'); await n.click('#fg [data-a=tray][data-v="6"]'); ok('2d6' in await n.evaluate("document.querySelector('#trayc .texp').textContent"), 'due tocchi: 2d6')
        await n.evaluate('window.__q=[4,5]'); await n.click('#fg [data-a=traygo]'); await n.wait_for_timeout(900)
        ok(not await n.evaluate(aperto), 'tirando il foglio si chiude'); ok('9' in await n.evaluate("document.querySelector('#toast').textContent"), 'e il risultato si vede')
        await n.click('#diceb'); await n.wait_for_timeout(500); ok(await n.evaluate("document.querySelectorAll('#logc .log>div').length") == 1, 'il tiro sta fra gli ultimi tiri')
        u = n.url.split('#')[0]; await n.go_back(); await n.wait_for_timeout(500); ok(not await n.evaluate(aperto) and n.url.split('#')[0] == u, 'Indietro chiude il foglio e resta sulla scheda')
        await n.evaluate("window.__eco.ACT.tab('scontro')"); await n.wait_for_timeout(500); await n.click('.turn [data-a=foglio]'); await n.wait_for_timeout(500)
        await n.click('#fg [data-a=cond][data-v="Avvelenato"]'); await n.click('#fg [data-a=fx][data-v="bless"]'); await n.click('#fg [data-a=fgx].fgc'); await n.wait_for_timeout(500)
        c = await n.evaluate("[...document.querySelectorAll('.turn .chip.on')].map(x=>x.textContent)"); ok('Avvelenato' in c and any(x.startswith('Benedizione') for x in c), 'quello che è attivo resta in vista nello scontro', c)
        ok('Svantaggio' in await n.evaluate("(document.querySelector('.turn .cfx')||{}).textContent||''"), 'con la regola della condizione')
        await n.click('#findb'); await n.fill('#find input', 'dadi lib'); await n.wait_for_timeout(200); await n.click('#find .fi'); await n.wait_for_timeout(600); ok(await n.evaluate(aperto), 'dalla ricerca si arriva ai dadi')
        await n.go_back(); await n.wait_for_timeout(500); ok(not await n.evaluate(aperto) and await n.evaluate("!!window.__eco"), 'e Indietro torna alla scheda')
        await n.click('#findb'); await n.fill('#find input', 'fiuto'); await n.wait_for_timeout(200); await n.click('#find .fi'); await n.wait_for_timeout(700)
        ok(await n.evaluate("[...document.querySelectorAll('#s-doti details[open] h3,#s-scontro .found')].length") >= 1, 'un privilegio trovato si apre da solo')
        await n.evaluate("window.__eco.ACT.goto('Passo del Cacciatore')"); await n.wait_for_timeout(500); ok(await n.evaluate("[...document.querySelectorAll('#s-doti details[open] h3')].some(h=>h.textContent==='Passo del Cacciatore')"), 'e anche quello toccato in «Nel turno»')
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def gruppo(ok):
    async with Tavolo() as t:
        n = await t.scheda('nerian'); s = await t.scheda('shamat', attesa=1800); await n.bring_to_front(); await n.evaluate("window.__eco.ACT.tab('scontro')"); await n.wait_for_timeout(600)
        g = await n.evaluate("[...document.querySelectorAll('#grp .gm')].map(x=>x.textContent)"); ok(len(g) == 1 and 'Shamat' in g[0] and '24 / 24' in g[0], 'il compagno al tavolo compare fra i medaglioni', g)
        await s.bring_to_front(); await s.evaluate("window.__eco.ACT.hp('dmg',null,12)"); await s.wait_for_timeout(1500); await n.bring_to_front(); await n.wait_for_timeout(700)
        v = await n.evaluate("(()=>{const e=document.querySelector('#grp .gt');return e&&e.style.getPropertyValue('--gp')})()"); ok(v == '50.0', 'l’anello scende con i punti ferita', v)
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def menu_master(ok):
    async with Tavolo() as t:
        m = await t.master(); ok(await m.evaluate("document.querySelector('.top').offsetHeight") < 100, 'titolo, sezioni e strumenti stanno in una fascia sola')
        await m.click('#menu'); ok(await m.is_visible('#invita') and await m.is_visible('#blocca'), 'il menu si apre')
        await m.keyboard.press('Escape'); ok(not await m.is_visible('#invita'), 'e si chiude con Esc')
        await m.click('#menu'); await m.click('#invita'); await m.wait_for_timeout(400); ok(await m.evaluate("!!document.querySelector('.ivp,#inv,[class*=iv]')"), 'l’invito si apre dal menu'); await m.keyboard.press('Escape')
        await m.reload(); await m.wait_for_timeout(1300); await m.click('#menu'); await m.click('#blocca'); await m.wait_for_timeout(300); ok(await m.is_visible('#parola'), 'bloccando i quaderni torna il campo della parola')
        await m.fill('#parola', PAROLA); await m.click('#apri'); await m.wait_for_timeout(700); ok(not await m.is_visible('#parola') and await m.evaluate("document.querySelector('.top').offsetHeight") < 100, 'e con la parola giusta sparisce')
        for w in (1240, 1100, 800, 420):
            await m.set_viewport_size({'width': w, 'height': 800}); await m.wait_for_timeout(200); ok(await m.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), 'a %d punti la pagina non esce di lato' % w, await m.evaluate("document.documentElement.scrollWidth"))
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def leggerezza(ok):
    """Una scheda aperta non scarica immagini che non mostra, e lo sfondo animato si ferma quando non si vede."""
    async with Tavolo() as t:
        n = await t.scheda('nerian', attesa=2500)
        r = await n.evaluate("performance.getEntriesByType('resource').map(x=>x.name.replace(/^.*?\\/\\/[^/]+\\//,'').replace(/\\?.*/,''))")
        ok(not [x for x in r if x.endswith('.jpg') or 'dorea.webp' in x or 'titolo' in x], 'niente copertina se non si vede', [x for x in r if 'dorea' in x or x.endswith('.jpg')])
        F = "new Promise(k=>{const c=document.querySelector('#amb').getContext('2d'),o=c.clearRect;let n=0;c.clearRect=function(){n++;return o.apply(c,arguments)};setTimeout(()=>{c.clearRect=o;k(n)},1500)})"
        a = await n.evaluate(F); ok(15 <= a <= 40, 'lo sfondo si muove a una ventina di fotogrammi al secondo', a)
        await n.evaluate("window.__eco.ACT.diario()"); await n.wait_for_timeout(800); b = await n.evaluate(F); ok(b == 0, 'sotto il diario sta fermo', b)
        await n.evaluate("window.__eco.ACT.dclose()"); await n.wait_for_timeout(600); ok(await n.evaluate(F) > 10, 'e poi riprende')
        # un telefono dimenticato sul tavolo: come se l'ultimo tocco fosse di quasi due minuti fa
        q = await t.scheda('shamat', attesa=2500, init="(()=>{const o=performance.now.bind(performance);window.__sp=-95000;performance.now=()=>o()+window.__sp})()")
        ok(await q.evaluate(F) == 0 and await q.evaluate("document.querySelector('#amb').style.opacity") == '0', 'senza tocchi da più di mezzo minuto lo sfondo si spegne')
        await q.evaluate("window.__sp=0;window.__eco.ACT.hp('dmg',null,3)"); await q.wait_for_timeout(200); ok(await q.evaluate(F) > 10, 'e si riaccende appena succede qualcosa')
        # chi sceglie «Più fluida»: niente sfondo animato, e niente si muove per sempre
        await n.evaluate("window.__eco.ACT.tab?0:0;document.querySelector('#nav [data-v=storia]').click()"); await n.wait_for_timeout(500); T = "document.querySelector('[data-a=grafica]').textContent"; ok('automatica' in await n.evaluate(T), 'nella carta «Il tavolo» si sceglie la grafica', await n.evaluate(T))
        await n.click('[data-a=grafica]'); await n.click('[data-a=grafica]'); ok('fluida' in await n.evaluate(T) and await n.evaluate("document.documentElement.classList.contains('lieve')&&getComputedStyle(document.querySelector('#amb')).display==='none'"), '«Più fluida» toglie gli sfondi animati', await n.evaluate(T))
        await n.evaluate("(()=>{const s=document.createElement('style');s.textContent='@keyframes zz{50%{opacity:.5}}#zz{animation:zz 1s infinite}';document.head.appendChild(s);const d=document.createElement('div');d.id='zz';document.body.appendChild(d)})()")
        A = "document.querySelector('#zz').getAnimations()[0].playState"; prima = await n.evaluate(A); await n.wait_for_timeout(6500); dopo = await n.evaluate(A); await n.mouse.click(200, 5); await n.wait_for_timeout(100); ok((prima, dopo, await n.evaluate(A)) == ('running', 'paused', 'running'), 'dopo un po’ senza tocchi le animazioni senza fine si fermano, e ripartono al primo tocco', prima, dopo, await n.evaluate(A))
        await n.click('[data-a=grafica]'); ok('automatica' in await n.evaluate(T) and not await n.evaluate("document.documentElement.classList.contains('lieve')"), 'e si torna indietro')
        ok(not t.errs, 'nessun errore', t.errs[:4])
    # un telefono che arranca: i quadri arrivano ogni quaranta millesimi
    async with Tavolo(init="window.__grafica=null;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),40);") as t:
        n = await t.scheda('coco', attesa=1500); ok(not await n.evaluate("document.documentElement.classList.contains('lieve')"), 'si parte con la grafica piena')
        for i in range(30): await n.evaluate("i=>{document.querySelector('main').scrollTop=i%2?400:0}", i); await n.wait_for_timeout(230)
        ok(await n.evaluate("document.documentElement.classList.contains('lieve')&&!!localStorage.getItem('eco-leggerau-')"), 'se scorrendo va a scatti, la scheda si alleggerisce da sola e se ne ricorda'); ok(not t.errs, 'nessun errore', t.errs[:4])


def ULTIMA(chi): return re.search(chi + r":\s*\[\s*\[\s*'([^']+)'", open(os.path.join(ROOT, 'sorgenti/sito/novita.js'), encoding='utf8').read()).group(1)


async def novita(ok):
    """Le novità compaiono una volta sola, a chi usava già l'app, e mai durante uno scontro."""
    GIA = "try{if(!sessionStorage.nv){sessionStorage.nv=1;localStorage.setItem('eco-dia-%s','cron')}}catch(e){}" % CODE
    async with Tavolo() as t:
        n = await t.scheda('nerian'); await n.wait_for_timeout(3200); ok(not await n.query_selector('[data-a=novita]'), 'chi apre l’app per la prima volta non le vede')
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=GIA); await n.bring_to_front(); await n.wait_for_selector('[data-a=novita]', timeout=6000); ok('Novità' in await n.inner_text('#tv'), 'chi c’era già vede una riga')
        await scrivi(n, 'scontro/stato', {'on': True, 'round': 1, 'turn': 1, 'at': 1, 'order': [{'id': 'pg:nerian', 'n': 'Nerian', 'ini': 5, 'st': 'ok'}, {'id': 'np:a', 'n': 'Lupo', 'ini': 3, 'st': 'ok'}, {'id': 'np:b', 'n': 'Orso', 'ini': 2, 'st': 'ok'}]}); await n.wait_for_timeout(500); ok(not await n.query_selector('[data-a=novita]'), 'durante uno scontro aspetta')
        await scrivi(n, 'scontro/stato', {'on': False, 'at': 2}); await n.wait_for_timeout(500); await n.click('#tv [data-a=novita][data-v="1"]'); await n.wait_for_timeout(600); ok(ULTIMA('pg') in await n.inner_text('#fg') and not await n.query_selector('#tv [data-a=novita]'), 'si legge in un foglio'); await n.click('#fg .fgc'); await n.wait_for_timeout(400)
        await n.reload(); await n.wait_for_timeout(4200); ok(not await n.query_selector('[data-a=novita]'), 'e non torna più')
        m = await t.master(init="try{if(!sessionStorage.nm){sessionStorage.nm=1;localStorage.removeItem('eco-novita-master')}}catch(e){}"); await m.bring_to_front(); await m.wait_for_selector('#nvm', timeout=6000); await m.click('#nvm [data-nv="1"]'); ok(ULTIMA('master') in await m.inner_text('#nvm .nvl'), 'il master ha le sue, a partire dall’ultima'); await m.click('#nvm [data-nv="0"]'); ok(not await m.query_selector('#nvm'), 'e le chiude'); await m.reload(); await m.wait_for_timeout(3500); ok(not await m.query_selector('#nvm'), 'una volta sola')
    ok(not t.errs, 'nessun errore', t.errs)


async def leggibile(ok):
    """Niente scritte minuscole, tasti da centrare con il pollice, e gli incantesimi si capiscono e si lanciano senza aprirli."""
    MINI = "()=>{const o=new Set,w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const e=n.parentElement,t=n.nodeValue.trim();if(!t||!e.checkVisibility({opacityProperty:true,visibilityProperty:true})||e.closest('.sro,svg'))continue;const z=parseFloat(getComputedStyle(e).fontSize);if(z<12)o.add(z+' '+(e.className||e.parentElement.className||e.tagName)+' '+t.slice(0,16))}return [...o].slice(0,12)}"
    BASSI = "()=>[...document.querySelectorAll('#main button,#main input:not([type=hidden]),nav button')].filter(e=>e.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!e.matches('.pp')).map(e=>[Math.round(e.getBoundingClientRect().height),(e.dataset.a||e.tagName)+' '+(e.innerText||'').trim().slice(0,16)]).filter(x=>x[0]>0&&x[0]<38).slice(0,12)"
    COPERTI = "()=>[...document.querySelectorAll('#s-magia .spr')].filter(r=>{const b=r.querySelector('.spb');if(!b)return false;const q=b.getBoundingClientRect();return [...r.querySelectorAll('.nm,.spn small')].some(x=>{const g=document.createRange();g.selectNodeContents(x);return [...g.getClientRects()].some(k=>k.right>q.left&&k.top<q.bottom&&k.bottom>q.top)})}).map(r=>r.innerText.slice(0,24))"
    async with Tavolo() as t:
        for pg in ('nerian', 'johan', 'shamat', 'coco'):
            n = await t.scheda(pg, w=360, h=740); await n.bring_to_front(); m, b = [], []
            for v in await n.evaluate("[...document.querySelectorAll('nav [data-v]')].filter(b=>b.offsetParent).map(b=>b.dataset.v)"):
                await n.click('nav [data-v=%s]' % v); await n.wait_for_timeout(600); m += [v + ' ' + x for x in await n.evaluate(MINI)]; b += [(v, x) for x in await n.evaluate(BASSI)]
                if v == 'magia': ok(not await n.evaluate(COPERTI), pg + ': i tasti non coprono gli incantesimi'); ok(await n.evaluate("[...document.querySelectorAll('#s-magia .spn small')].every(x=>x.innerText.trim().length>3)"), pg + ': ogni incantesimo dice che cosa fa')
            ok(not m, pg + ': nessuna scritta sotto i 12 punti', m); ok(not b, pg + ': nessun tasto più basso di 38', b)
            ok(await n.evaluate("(()=>{const c=[...document.querySelectorAll('#s-storia>*')];return c.findIndex(x=>x.querySelector('#notes'))<=1&&c.at(-1).matches('[data-a=reset]')})()"), pg + ': gli appunti in cima, «Azzera» in fondo')
            for a, v in (('foglio', 'stato'), ('foglio', 'dadi'), ('find', None), ('diario', None)):
                await n.evaluate("([a,v])=>window.__eco.ACT[a](v)", [a, v]); await n.wait_for_timeout(900); x = await n.evaluate(MINI); ok(not x, '%s: leggibile anche «%s»' % (pg, v or a), x); await n.keyboard.press('Escape'); await n.wait_for_timeout(500)
            if pg != 'shamat': await n.close(); t.pages.remove(n); continue
            await n.click('nav [data-v=magia]'); RIGA = "#s-magia .spr:has(.nm:text-is('%s')) .spb button"; PIENI = "[...document.querySelectorAll('#s-magia .mag>.ch')].map(c=>c.querySelectorAll('.pp.f').length)"
            ok(await n.evaluate(PIENI) == [4, 2], 'gli slot stanno nel titolo del loro livello', await n.evaluate(PIENI))
            for i in range(4): await n.click(RIGA % 'Cura Ferite'); await n.click('#toast button >> nth=0'); await n.wait_for_timeout(350)
            ok(await n.evaluate(PIENI) == [0, 2], 'quattro lanci dalla riga, quattro slot in meno', await n.evaluate(PIENI)); ok(not await n.evaluate("document.querySelector('#s-magia details[open]')"), 'e nessuna riga si è aperta')
            for i in range(2): await n.click(RIGA % 'Aiuto'); await n.wait_for_timeout(350)
            ok(await n.evaluate(PIENI) == [0, 0] and await n.evaluate("[...document.querySelectorAll('#s-magia .spl.off')].length") == 10, 'finiti gli slot i tasti si spengono', await n.evaluate("[...document.querySelectorAll('#s-magia .spl.off')].length"))
            await n.click(RIGA % 'Guida'); await n.wait_for_timeout(350); ok('Termina' in await n.inner_text(RIGA % 'Guida') and 'Guida' in await n.inner_text('#s-magia .cc'), 'un trucchetto a concentrazione si lancia e si termina dalla riga')
            await n.click(RIGA % 'Guida'); await n.wait_for_timeout(350); ok('Lancia' in await n.inner_text(RIGA % 'Guida'), 'e si termina'); await n.close(); t.pages.remove(n)
        ok(not t.errs, 'nessun errore', t.errs[:4])


PROVE = [misure, fogli, gruppo, menu_master, leggerezza, novita, leggibile]
