"""I dadi 3D sullo schermo del tavolo: il numero mostrato è sempre quello tirato, chi usa i dadi veri non ne vede, senza WebGL tutto resta come prima."""
from base import *
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
V = json.load(open(os.path.join(ROOT, 'versione.json')))['v']
MOD = "window.__D3='./dadi3d.js?v=%s';" % V  # lo stesso indirizzo che usa la pagina, altrimenti sarebbe una seconda copia
ANCHE = 'window.__dadiAnche=true;' + MOD


async def numeri(ok):
    """Duemila lanci simulati: la faccia in alto porta il numero uscito, ogni dado ha tutte le facce diverse e le opposte fanno N+1."""
    async with Tavolo(args=GL, init=MOD) as t:
        p = await t.pagina('tablet', 'schermo.html', 1280, 800)
        r = await p.evaluate("""async()=>{const D=await import(window.__D3);D.init({anche:true,manual:true,ms:12});const bad=[],T=[];let nul=0,n=0;
          const rot=(q,v)=>{const u=[q[0],q[1],q[2]],c=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],t=c(u,v).map(x=>x*2),w=c(u,t);return v.map((x,i)=>x+q[3]*t[i]+w[i])};
          for(let i=0;i<400;i++){const L=[];const k=1+i%5;for(let j=0;j<k;j++){const s=[4,6,8,10,12,20][(i+j)%6];L.push(s+':'+(1+Math.floor(Math.random()*s)))}
            D._t.groups().length=0;const g=D.roll({d:L.join(','),who:'nerian',from:{x:300,y:800}});if(!g){nul++;continue}T.push(g.ms);
            D._t.groups()[0].dice.forEach(d=>{n++;const F=d.fr[d.fr.length-1],q=F.slice(3);let bi=0,bz=-9;d.sh.F.forEach((f,m)=>{const z=rot(q,f.n)[2]*(d.sh.s===4?-1:1);if(z>bz){bz=z;bi=m}});
              if(bi!==d.f||bz<.9995)bad.push('d'+d.sh.s+' non in piano '+bz.toFixed(4));if(Math.abs(F[2]-d.sh.hin)>.01)bad.push('altezza '+F[2]);
              if(!d.lab||d.lab.top!==d.v)bad.push('d'+d.sh.s+' mostra '+(d.lab&&d.lab.top)+' invece di '+d.v);
              if(d.sh.s!==4){const s=d.lab.num,u=new Set(s);if(u.size!==d.sh.s)bad.push('numeri doppi');s.forEach((x,m)=>{if(x+s[d.sh.anti[m]]!==d.sh.s+1)bad.push('opposte '+x)})}})}
          return {n,nul,bad:bad.slice(0,6),t:T.sort((a,b)=>a-b)[Math.floor(T.length*.95)]}}""")
        r2 = await p.evaluate("""async()=>{const D=await import(window.__D3);let out=0,n=0;const ar={l:10,t:210,r:900,b:600};for(let i=0;i<120;i++){D._t.groups().length=0;D.roll({d:['20:4','6:1,6:2,6:3,6:4','8:1,8:2'][i%3],who:'coco',from:{x:100+i*9,y:800},area:ar,zone:{x:455,y:405}});
            D._t.groups()[0].dice.forEach(d=>{const F=d.fr[d.fr.length-1];n++;const p=D._t.px(F);if(p[0]<ar.l-5||p[0]>ar.r+5||p[1]<ar.t-45||p[1]>ar.b+5)out++})}return [out,n]}""")
        ok(r2[0] == 0, 'nessun dado si ferma sui riquadri', r2)
        ok(not r['bad'], 'numeri giusti e dadi in piano', r); ok(r['nul'] == 0, 'nessun lancio annullato', r); ok(r['t'] < 2400, 'il 95% si ferma entro 2,4 secondi', r)


async def dal_telefono(ok):
    async with Tavolo(args=GL, init=ANCHE) as t:
        tb = await t.schermo(); n = await t.scheda('nerian', init=DADI); await tb.bring_to_front(); await tb.wait_for_timeout(1500)
        L = "[...document.querySelectorAll('#rolls .rl')].map(e=>e.innerText.replace(/\\s+/g,' '))"
        G = "import(window.__D3).then(D=>D._t.groups().map(g=>g.dice.map(d=>d.sh.s+':'+d.v+(d.x?'x':'')+(d.k?'k':'')).join()))"
        await n.evaluate('window.__q=[7]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Atletica'}})"); await tb.wait_for_timeout(350)
        ok(await tb.evaluate(G) == ['20:7'], 'il dado parte', await tb.evaluate(G)); ok(await tb.evaluate(L) == [], 'il risultato aspetta che il dado si fermi')
        await tb.wait_for_function("document.querySelectorAll('#rolls .rl').length===1", timeout=9000); ok('12' in (await tb.evaluate(L))[0], 'poi compare', await tb.evaluate(L))
        await n.evaluate('window.__q=[15]'); await n.click('#toast [data-a=mode][data-v=adv]'); await tb.wait_for_timeout(350); g = await tb.evaluate(G)
        ok(g == ['20:7x,20:15'], 'vantaggio ricordato dopo: il primo dado resta, si tira il secondo', g)
        await tb.wait_for_function("(()=>{const l=document.querySelectorAll('#rolls .rl');return l.length===1&&/20/.test(l[0].innerText)})()", timeout=9000)
        await tb.wait_for_timeout(5500); ok(await tb.evaluate(G) == [], 'i dadi se ne vanno'); ok(await tb.evaluate("document.querySelector('#dadi3d').style.display") == 'none', 'e il disegno si ferma')
        # dado vero: niente dado finto, il risultato subito
        await n.evaluate("window.__eco.real({id:'r',t:'save',ab:'des'},4)") ; await tb.wait_for_timeout(500); ok(await tb.evaluate(G) == [] and len(await tb.evaluate(L)) == 2, 'con i dadi veri non rotola niente', await tb.evaluate(L))
        # venti naturale: il dado prende il centro della scena
        await n.evaluate('window.__q=[20]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Forza'}})"); await tb.wait_for_function("!!document.querySelector('.fx-crit .cdw.d3')", timeout=9000)
        ok(True, 'venti naturale col dado 3D'); await tb.wait_for_timeout(5200); ok(await tb.evaluate(G) == [] and not await tb.evaluate("!!document.querySelector('.fx-crit')"), 'e poi si ritira', await tb.evaluate(G))
        # spento dal menu del tablet
        await tb.click('#gear'); await tb.click('#menu [data-m=dadi]'); await tb.click('#menu [data-m=close]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Prova'}})"); await tb.wait_for_timeout(500)
        ok(await tb.evaluate(G) == [] and any('Prova' in x for x in await tb.evaluate(L)), 'si possono spegnere', await tb.evaluate(L))
    ok(not t.errs, 'nessun errore', t.errs)


async def colpo(ok):
    """In combattimento: prima il d20, poi, quando il giocatore sceglie il nemico, rotolano i dadi del danno."""
    S = {'scontro/stato': {'on': True, 'order': [{'id': 'pg:nerian', 'n': 'Nerian', 'ini': 15, 'st': 'ok'}, {'id': 'np:1', 'n': 'Ratto', 'ini': 10, 'st': 'ok'}], 'round': 1, 'turn': 0, 'at': 1}}
    async with Tavolo(args=GL, init=ANCHE, store=S) as t:
        tb = await t.schermo(); n = await t.scheda('nerian', init=DADI); await tb.bring_to_front(); await tb.wait_for_timeout(1500)
        G = "import(window.__D3).then(D=>D._t.groups().map(g=>g.dice.map(d=>d.sh.s+':'+d.v).join()))"
        await n.evaluate('window.__q=[14,5,6]'); await n.evaluate("window.__eco.ACT.atk('0')"); await tb.wait_for_timeout(500); ok(await tb.evaluate(G) == ['20:14'], 'si vede solo il d20', await tb.evaluate(G))
        await n.wait_for_timeout(900); await n.click('#tv [data-a=colpo]'); await tb.wait_for_timeout(400); g = await tb.evaluate(G); c = [v for k, v in (await tb.evaluate('Object.entries(__MOCK.store)')) if '/colpi/' in k]
        ok(len(c) == 1 and c[0]['d'] and g[-1] == c[0]['d'], 'poi i dadi del danno', g, c)
    ok(not t.errs, 'nessun errore', t.errs)


async def senza_webgl(ok):
    async with Tavolo(init="HTMLCanvasElement.prototype.getContext=(o=>function(k,...a){return /webgl/.test(k)?null:o.call(this,k,...a)})(HTMLCanvasElement.prototype.getContext);") as t:
        tb = await t.schermo(); n = await t.scheda('nerian', init=DADI); await tb.bring_to_front(); await tb.wait_for_timeout(1500)
        await n.evaluate('window.__q=[20]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Atletica'}})"); await tb.wait_for_timeout(600)
        ok(await tb.evaluate("document.querySelectorAll('#rolls .rl').length") == 1 and await tb.evaluate("!!document.querySelector('.fx-crit .cdw:not(.d3) .cd20')"), 'tiro e critico come prima')
    ok(not t.errs, 'nessun errore', t.errs)


async def animazioni_ridotte(ok):
    """Col risparmio energetico il tablet dice perché i dadi non ci sono, e si possono accendere lo stesso; «Prova i dadi» li mostra senza un tiro."""
    async with Tavolo(args=GL, init=ANCHE) as t:
        tb = await t.pagina('tablet', 'schermo.html', 1280, 800); await tb.emulate_media(reduced_motion='reduce'); await tb.reload(); await tb.wait_for_timeout(2600)
        await tb.evaluate("(()=>{document.querySelector('#go').click();document.getElementById('recap').hidden=true})()"); await tb.wait_for_timeout(300); await tb.evaluate("document.getElementById('recap').hidden=true"); await tb.click('#gear')
        x = await tb.inner_text('#menu .mb'); ok('Dadi che rotolano: no' in x and 'animazioni ridotte' in x, 'il menu dice perché', x[-260:])
        await tb.click('#menu [data-m=dadi]'); await tb.wait_for_timeout(1200); x = await tb.inner_text('#menu .mb'); ok('Dadi che rotolano: sì' in x and 'Prova i dadi' in x, 'si accendono lo stesso', x[-260:])
        await tb.click('#menu [data-m=provadadi]'); await tb.wait_for_timeout(1100); n = await tb.evaluate("import(window.__D3).then(D=>D._t.groups().length)"); ok(n == 4, 'il lancio di prova: i dadi di tutti e quattro', n)
        ok(await tb.evaluate("document.querySelectorAll('#rolls .rl').length") == 0, 'e non è un tiro di nessuno'); await tb.wait_for_timeout(1700); await tb.screenshot(path='/tmp/prova.png')
    ok(not t.errs, 'nessun errore', t.errs)


T_ON = "document.querySelector('#toast').classList.contains('on')"
T_TX = "document.querySelector('#toast').innerText.replace(/\\s+/g,' ')"
GRP = "import(window.__D3).then(D=>D._t.groups().map(g=>g.dice.map(d=>d.sh.s+':'+d.lab.top+(d.x?'x':'')).join()))"
PRONTI = "!!window.__ecoDadi"


async def sulla_scheda(ok):
    """I dadi sulla scheda di chi tira: il risultato aspetta che si fermino, ma i conti sono già salvati e il tavolo riceve subito il tiro."""
    async with Tavolo(args=GL, init=ANCHE) as t:
        n = await t.scheda('nerian', init=DADI); await n.bring_to_front(); await n.wait_for_function(PRONTI, timeout=15000)
        await n.evaluate('window.__q=[7]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Atletica'}})"); await n.wait_for_timeout(300)
        g = await n.evaluate(GRP); ok(g == ['20:7'], 'rotola il dado giusto', g); ok(not await n.evaluate(T_ON), 'il risultato non si vede ancora')
        x = await n.evaluate("Object.entries(__MOCK.store).filter(([k])=>/pg.nerian$/.test(k)).map(([k,v])=>v.tiro&&v.tiro.v)[0]"); ok(x == 12, 'il tavolo ha già il tiro', x)
        ok(await n.evaluate("window.__eco.S().log[0].v") == '12', 'e la scheda l’ha già segnato')
        await n.wait_for_function(T_ON, timeout=9000); ok('12' in await n.evaluate(T_TX) and await n.evaluate("!document.querySelector('#toast [data-n]')"), 'poi compare, senza numeri che girano', await n.evaluate(T_TX))
        # vantaggio ricordato dopo: il primo dado resta
        await n.evaluate('window.__q=[15]'); await n.click('#toast [data-a=mode][data-v=adv]'); await n.wait_for_timeout(300); g = await n.evaluate(GRP); ok(g == ['20:7x,20:15'], 'col vantaggio il primo dado resta', g)
        await n.wait_for_function(T_ON, timeout=9000); ok('20' in await n.evaluate(T_TX), 'vale il più alto', await n.evaluate(T_TX))
        await n.wait_for_timeout(3200); ok(await n.evaluate("(()=>{const c=document.querySelector('#dadi3d');return c.style.display+c.width+document.querySelector('#dvelo').className})()") == 'none1', 'finito: niente disegno, niente memoria, niente velo')
        # un tocco li salta
        await n.evaluate('window.__q=[9]'); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_timeout(150); ok(not await n.evaluate(T_ON), 'rotola'); await n.mouse.click(190, 60); await n.wait_for_timeout(60); ok(await n.evaluate(T_ON), 'un tocco salta il lancio'); await n.wait_for_timeout(900)
        # attacco: d20 e danni insieme, gli stessi numeri del riquadro
        await n.evaluate('window.__q=[14,5,6]'); await n.evaluate("window.__eco.ACT.atk('0')"); await n.wait_for_timeout(300); g = await n.evaluate(GRP); ok(g[-1] == '20:14,6:5,6:6', 'colpire e danni in un lancio solo', g); await n.wait_for_function(T_ON, timeout=9000); await n.wait_for_timeout(400)
        # due tiri uno dietro l'altro: il primo non resta appeso
        await n.evaluate('window.__q=[3,4]'); await n.evaluate("window.__eco.ACT.init();window.__eco.ACT.init()"); await n.wait_for_function(T_ON, timeout=9000); await n.wait_for_timeout(200); ok('d20+2 → 4' in await n.evaluate(T_TX), 'vale l’ultimo', await n.evaluate(T_TX))
        # venti naturale: il dado viene in primo piano
        await n.wait_for_timeout(2600); await n.evaluate('window.__q=[20]'); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_function("!!document.querySelector('.mo-dice.d3.crit')", timeout=9000); ok(await n.evaluate("import(window.__D3).then(D=>!!D._t.groups()[0].dice[0].hero)"), 'venti naturale'); await n.wait_for_timeout(3000); ok(not await n.evaluate("!!document.querySelector('.mo-dice')"), 'e poi si ritira')
        # dado vero: niente dadi finti
        await n.evaluate("window.__eco.real({id:'r',t:'save',ab:'des'},4)"); ok(await n.evaluate(T_ON), 'col dado vero il risultato è subito lì'); ok(await n.evaluate(GRP) == [], 'e non rotola niente')
        # la pagina va in secondo piano mentre rotolano: il risultato arriva lo stesso
        await n.evaluate("document.querySelector('#toast').classList.remove('on')"); await n.evaluate("window.requestAnimationFrame=()=>0"); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_function(T_ON, timeout=6000); ok(True, 'anche se il disegno si ferma')
    ok(not t.errs, 'nessun errore', t.errs)


async def scheda_aspetta(ok):
    """Morte, cure e tiri salvezza con danni: quello che cambia si vede solo quando i dadi sono fermi, e cambia una volta sola."""
    HP = "document.querySelector('#hd [data-v=hp], #hd .hpb').closest('button').innerText.replace(/\\s+/g,'')"
    async with Tavolo(args=GL, init=ANCHE) as t:
        n = await t.scheda('nerian', init=DADI); m = await t.master(); await n.bring_to_front(); await n.wait_for_function(PRONTI, timeout=15000)
        await n.evaluate("window.__eco.hpCmd('dmg',12,'prova')"); await n.wait_for_timeout(500); p0 = await pf(n); v0 = await n.evaluate(HP)
        await n.evaluate('window.__q=[8]'); await n.evaluate("window.__eco.ACT.hd()"); await n.wait_for_timeout(250); a = await n.evaluate(HP); ok(await pf(n) > p0 and a == v0, 'dado vita: già salvato, non ancora mostrato', await pf(n), a, v0)
        await n.wait_for_function(T_ON, timeout=9000); await n.wait_for_timeout(120); ok(str(await pf(n)) in await n.evaluate(HP), 'poi i PF salgono', await n.evaluate(HP), await pf(n)); await n.wait_for_timeout(1800)
        p0 = await pf(n); await scrivi(m, 'richieste/q1', {'t': 'save', 'ab': 'des', 'dc': 15, 'dmg': 10, 'half': 1, 'a': ['nerian'], 'at': await m.evaluate('Date.now()')}); await n.wait_for_timeout(500)
        await n.evaluate('window.__q=[2]'); await n.click('#tv [data-a=tira]'); await n.wait_for_function(T_ON, timeout=9000); ok('−10 PF' in await n.evaluate(T_TX), 'il danno è annunciato'); ok(await pf(n) == p0, 'ma non ancora tolto')
        await n.evaluate('window.__q=[19]'); await n.click('#toast [data-a=mode][data-v=adv]'); await n.wait_for_timeout(7200); ok(await pf(n) == p0 - 5, 'corretto col vantaggio: solo metà danni, una volta', await pf(n), p0 - 5)
        await n.evaluate("window.__eco.hpCmd('dmg',99,'prova')"); await n.wait_for_timeout(1500); await n.evaluate('window.__q=[20]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'death',ab:'cos',b:'0',l:'Tiro contro la morte'}})"); await n.wait_for_timeout(250)
        ok(await n.evaluate("document.body.classList.contains('ko')"), 'a terra finché il dado rotola'); await n.wait_for_function(T_ON, timeout=9000); await n.wait_for_timeout(200); ok(not await n.evaluate("document.body.classList.contains('ko')") and await pf(n) == 1, 'col venti si rialza', await pf(n))
    ok(not t.errs, 'nessun errore', t.errs)


async def si_spengono(ok):
    """L'interruttore nella carta «Il tavolo»; senza grafica 3D o con le animazioni ridotte la scheda fa come prima."""
    B = "document.querySelector('#posto [data-a=dadi3d]')"
    async with Tavolo(args=GL, init=ANCHE) as t:
        n = await t.scheda('johan', init=DADI); await n.bring_to_front(); await n.wait_for_function(PRONTI, timeout=15000); await n.evaluate("window.__eco.ACT.tab('storia')"); await n.wait_for_timeout(700)
        ok('sì' in await n.evaluate(B + '.innerText'), 'accesi', await n.evaluate(B + '.innerText')); await n.evaluate(B + '.click()'); await n.wait_for_timeout(300); ok('no' in await n.evaluate(B + '.innerText'), 'spenti', await n.evaluate(B + '.innerText'))
        await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_timeout(60); ok(await n.evaluate(T_ON) and await n.evaluate("!!document.querySelector('.mo-dice:not(.d3)')"), 'torna il dado di prima, subito')
        await n.reload(); await n.wait_for_timeout(3500); ok(not await n.evaluate(PRONTI) and await n.evaluate("!performance.getEntriesByType('resource').some(x=>/dadi3d/.test(x.name))"), 'restano spenti, e il loro codice non si carica nemmeno')
        await n.evaluate("window.__eco.ACT.tab('storia')"); await n.wait_for_timeout(700); await n.evaluate(B + '.click()'); await n.wait_for_function(PRONTI, timeout=9000); await n.wait_for_timeout(400); ok(len(await n.evaluate(GRP)) == 1, 'riaccesi, un dado di prova'); ok('sì' in await n.evaluate(B + '.innerText'), 'accesi')
        await n.evaluate("window.__eco.ACT.animazioni()"); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_timeout(2600); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_timeout(60); ok(await n.evaluate(T_ON), 'con le animazioni ridotte il risultato è subito lì')
    ok(not t.errs, 'nessun errore', t.errs)
    async with Tavolo(init="HTMLCanvasElement.prototype.getContext=(o=>function(k,...a){return /webgl/.test(k)?null:o.call(this,k,...a)})(HTMLCanvasElement.prototype.getContext);window.__dadiAnche=true;") as t:
        n = await t.scheda('coco'); await n.bring_to_front(); await n.wait_for_timeout(3500); await n.evaluate("window.__eco.ACT.init()"); await n.wait_for_timeout(60); ok(await n.evaluate(T_ON), 'senza WebGL tutto come prima')
        await n.evaluate("window.__eco.ACT.tab('storia')"); await n.wait_for_timeout(700); ok('manca' in await n.evaluate(B + '.innerText'), 'e la carta dice perché', await n.evaluate(B + '.innerText'))
    ok(not t.errs, 'nessun errore', t.errs)


async def tocchi_a_caso(ok, n=130):
    """Tocchi a caso con i dadi accesi: la scheda non resta mai in attesa di un dado."""
    import prova_scimmia as Z
    async with Tavolo(args=GL, init=ANCHE + Z.QUIETO.replace("localStorage.setItem('eco-fx','off');", '')) as t:
        for pg in ('johan', 'coco'):
            p = await t.scheda(pg); await p.bring_to_front(); await p.wait_for_function(PRONTI, timeout=15000); seq = []
            for i in range(n):
                await p.evaluate("window.__eco.ACT.tab(%r)" % ['scontro', 'magia', 'scheda'][i // 20 % 3]) if i % 20 == 0 else None
                seq.append(await p.evaluate(Z.TEL + '(%d)' % (70 + i * 11))); await p.wait_for_timeout(45)
                if t.errs: ok(False, pg + ': errore', seq[-6:], t.errs[:2]); t.errs.clear(); break
            await p.wait_for_timeout(4200); await p.evaluate("(document.querySelector('.ov.on [data-a],#lvup [data-a]')||{click(){}}).click()"); await p.evaluate("window.__eco.ACT.init()"); await p.wait_for_function(T_ON, timeout=9000); ok('Iniziativa' in await p.evaluate(T_TX), pg + ': alla fine si tira ancora', await p.evaluate(T_TX), seq[-5:]); await p.close(); t.pages.remove(p)
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [numeri, dal_telefono, colpo, senza_webgl, animazioni_ridotte, sulla_scheda, scheda_aspetta, si_spengono, tocchi_a_caso]
