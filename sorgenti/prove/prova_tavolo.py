"""Il tavolo: comandi del master, tiri chiesti, scontri, colpi, dispositivi che si scollegano o hanno l'orologio sbagliato."""
from base import *


async def danni_in_fila(ok):
    """Il telefono è spento o senza rete mentre il master toglie PF più volte: al ritorno valgono tutti."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master()
        p0 = await pf(n)
        await n.evaluate('__MOCK.offline=true')
        for v, a in (('5', 'mhd'), ('3', 'mhd'), ('2', 'mhc')):
            await m.fill('[data-mh=nerian]', v); await m.click('[data-%s=nerian]' % a); await m.wait_for_timeout(120)
        await m.click('.pg[data-pg=nerian] .st button[data-v="1"]'); await m.wait_for_timeout(150)
        await n.evaluate('__MOCK.back()'); await n.wait_for_timeout(1800)
        ok(await pf(n) == p0 - 6, 'danni e cure del master in fila valgono tutti', await pf(n), 'invece di', p0 - 6)
        ok(await n.evaluate('window.__eco.S().stress') == 1, 'anche lo stress arriva insieme ai danni')
        await m.wait_for_timeout(700)
        ok(await m.evaluate("!document.querySelector('.pg[data-pg=nerian] .mhp.wait')"), 'il master vede che i danni sono arrivati')
        # la pagina ricaricata non li applica di nuovo
        await n.reload(); await n.wait_for_timeout(1800)
        ok(await pf(n) == p0 - 6, 'ricaricando la scheda i danni non si ripetono', await pf(n))
    ok(not t.errs, 'nessun errore', t.errs)


async def cure_da_due(ok):
    """Due compagni curano la stessa persona nello stesso momento."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); j = await t.scheda('johan'); s = await t.scheda('shamat')
        await n.evaluate("window.__eco.hpCmd('dmg',12)"); await n.wait_for_timeout(1000); p0 = await pf(n)
        await n.evaluate('__MOCK.offline=true')
        for p, v in ((j, 4), (s, 3)):
            await p.evaluate("window.__ecoOn('res',{id:'loh',act:'ally',n:%d})" % v); await p.wait_for_timeout(850)
            await p.click('#tv [data-a=cura][data-v=nerian]'); await p.wait_for_timeout(150)
        await n.evaluate('__MOCK.back()'); await n.wait_for_timeout(1500)
        ok(await pf(n) == p0 + 7, 'le cure di due compagni si sommano', await pf(n), 'invece di', p0 + 7)
    ok(not t.errs, 'nessun errore', t.errs)


async def ts_con_danni(ok):
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=DADI); m = await t.master(); p0 = await pf(n)
        async def chiedi(d, cd='15'):
            await scrivi(m, 'richieste/' + d, {'t': 'save', 'ab': 'des', 'dc': int(cd), 'dmg': 10, 'half': 1, 'a': ['nerian'], 'at': await m.evaluate('Date.now()')}); await n.wait_for_timeout(500)
        # fallito, poi il giocatore si ricorda del vantaggio e riesce: vale solo il secondo risultato
        await chiedi('q1'); await n.evaluate('window.__q=[2]'); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(2300)
        ok('−10 PF' in await n.evaluate("document.querySelector('#toast').innerText"), 'la scheda dice subito quanti danni arrivano')
        await n.evaluate('window.__q=[19]'); await n.click('#toast [data-a=mode][data-v=adv]'); await n.wait_for_timeout(4700)
        ok(await pf(n) == p0 - 5, 'ritirato con vantaggio e riuscito: solo metà danni in tutto', await pf(n), 'invece di', p0 - 5)
        # lo stesso tiro rifatto più tardi per altri motivi non conta come risposta e non toglie PF
        await n.evaluate('window.__q=[2]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'save',ab:'des',b:'0',l:'Tiro salvezza su Destrezza'}})"); await n.wait_for_timeout(4800)
        ok(await pf(n) == p0 - 5, 'un altro tiro uguale non toglie altri PF', await pf(n))
        # fallito e basta
        await chiedi('q3'); await n.evaluate('window.__q=[2]'); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(5000)
        ok(await pf(n) == p0 - 15, 'tiro fallito: danni interi', await pf(n), 'invece di', p0 - 15)
        a = (await leggi(m, 'risposte/q1') or {}).get('nerian', {})
        ok(a.get('v', 0) >= 15, 'al master arriva il risultato corretto', a)
        # paralizzato: il tiro salvezza su Destrezza fallisce da solo, il master lo sa e i danni arrivano
        p1 = await pf(n); await n.evaluate("window.__eco.ACT.cond('Paralizzato')"); await chiedi('q2'); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(2400)
        a = (await leggi(m, 'risposte/q2') or {}).get('nerian')
        ok(bool(a), 'tiro fallito in automatico: il master riceve comunque la risposta', a)
        ok(await pf(n) == p1 - 10, 'tiro fallito in automatico: i danni si applicano', await pf(n), 'invece di', p1 - 10)
        await m.click('.rbar [data-p=tiro]'); await m.wait_for_timeout(200)
        ok('fallito' in (await m.evaluate("document.querySelector('#regia .res').innerText")), 'il master legge «fallito»')
    ok(not t.errs, 'nessun errore', t.errs)


async def scontro_ordine(ok):
    async with Tavolo() as t:
        m = await t.master(); n = await t.scheda('nerian', init=DADI)
        async def inizia(nome, ini):
            if not await m.evaluate("!!document.querySelector('[data-f=nn]')"): await m.click('.rbar [data-p=scontro]')
            await m.fill('[data-f=nn]', nome); await m.fill('[data-f=np]', '20'); await m.fill('[data-f=ni]', '-30'); await m.click('#addn'); await m.wait_for_timeout(150)
            await m.click('#via'); await m.wait_for_timeout(700)
            await n.evaluate('window.__q=[%d]' % ini); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(900)
        st = lambda: leggi(m, 'scontro/stato')
        await inizia('Lupo', 15); s = await st()
        ok(s['order'][s['turn']]['id'] == 'pg:nerian', 'primo scontro: comincia chi ha l’iniziativa più alta', s['order'])
        await m.keyboard.press('Escape'); await m.click('[data-c=next]'); await m.wait_for_timeout(300)
        # il master corregge l'iniziativa a mano: resta anche quando arrivano altre risposte
        await m.fill('[data-ini="pg:nerian"]', '3'); await m.press('[data-ini="pg:nerian"]', 'Tab'); await m.wait_for_timeout(250)
        await scrivi(m, 'risposte/zz', {'coco': {'v': 9, 'at': 1}}); await m.wait_for_timeout(400); s = await st()
        ok(next(x for x in s['order'] if x['id'] == 'pg:nerian')['ini'] == 3, 'l’iniziativa corretta a mano resta', s['order'])
        # uno che entra a scontro iniziato tira e prende il suo posto nell'ordine
        j = await t.scheda('johan', init=DADI)
        if not any(x['id'] == 'pg:johan' for x in s['order']): await m.click('[data-addpg=johan]')
        else:
            await m.click('[data-rm="pg:johan"]'); await m.wait_for_timeout(300); await m.click('[data-addpg=johan]')
        await j.wait_for_timeout(700); await j.evaluate('window.__q=[17]'); await j.click('#tv [data-a=tira]'); await j.wait_for_timeout(900); s = await st()
        ok(next(x for x in s['order'] if x['id'] == 'pg:johan')['ini'] is not None, 'chi entra dopo prende la sua iniziativa', s['order'])
        await m.click('[data-c=end]'); await m.click('[data-c=end]'); await m.wait_for_timeout(500)
        # secondo scontro della serata
        await inizia('Orso', 18); s = await st()
        top = max((x for x in s['order'] if x['ini'] is not None), key=lambda x: x['ini'])
        ok(s['order'][s['turn']]['id'] == top['id'], 'secondo scontro: comincia di nuovo chi ha l’iniziativa più alta', s['turn'], s['order'])
    ok(not t.errs, 'nessun errore', t.errs)


async def colpi(ok):
    """Punizione Divina, critico e raggi separati finiscono sul bersaglio giusto; i colpi aspettano il master."""
    T0 = {'on': True, 'round': 1, 'turn': 0, 'at': 1, 'order': [{'id': 'np:a', 'n': 'Lupo', 'ini': 5, 'st': 'ok'}, {'id': 'np:b', 'n': 'Orso', 'ini': 3, 'st': 'ok'}, {'id': 'pg:johan', 'n': 'Johan', 'ini': 9}]}
    async with Tavolo(store={'scontro/stato': T0}) as t:
        j = await t.scheda('johan', init=DADI); m0 = None
        i = await j.evaluate("window.__eco.D().atk.findIndex(a=>a.smite)")
        await j.evaluate('window.__q=[15]'); await j.evaluate("window.__eco.ACT.atk('%d')" % i); await j.wait_for_timeout(900)
        base = await j.evaluate("+document.querySelector('#tv .hit .tx b').textContent.match(/\\d+/)[0]")
        await j.click('#toast [data-a=smite]'); await j.wait_for_timeout(500)
        tot = await j.evaluate("+document.querySelector('#toast .tf span:last-child').textContent")
        card = await j.evaluate("+document.querySelector('#tv .hit .tx b').textContent.match(/\\d+/)[0]")
        ok(tot > base and card == tot, 'la Punizione Divina entra nel danno mandato al nemico', 'carta', card, 'totale', tot)
        await j.click('#tv [data-a=colpo][data-v="np:a"]'); await j.wait_for_timeout(300)
        c = [v for k, v in (await j.evaluate('Object.entries(__MOCK.store)')) if '/colpi/' in k]
        ok(len(c) == 1 and c[0]['n'] == tot, 'il colpo mandato è quello totale', c)
        # il master apre la pagina adesso: il colpo in attesa viene segnato sui PF
        k = await j.evaluate("(async()=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('%s:%s'));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)})()" % (CODE, PAROLA))
        await scrivi(j, 'quaderni/' + k + '/nemici/a', {'hp': 60, 'hpM': 60}); await scrivi(j, 'quaderni/' + k + '/nemici/b', {'hp': 60, 'hpM': 60})
        m = await t.master(); await m.wait_for_timeout(700)
        ok((await leggi(m, 'quaderni/' + k + '/nemici/a'))['hp'] == 60 - tot, 'il colpo arrivato a pagina chiusa non si perde', await leggi(m, 'quaderni/' + k + '/nemici/a'))
    ok(not t.errs, 'nessun errore', t.errs)


async def raggi(ok):
    T0 = {'on': True, 'round': 1, 'turn': 0, 'at': 1, 'order': [{'id': 'np:a', 'n': 'Lupo', 'ini': 5, 'st': 'ok'}, {'id': 'np:b', 'n': 'Orso', 'ini': 3, 'st': 'ok'}]}
    async with Tavolo(store={'scontro/stato': T0}) as t:
        s = await t.scheda('coco', init=DADI)
        await s.evaluate("(()=>{const S=window.__eco.S();S.L=5;window.__eco.refresh()})()"); i = await s.evaluate("window.__eco.D().atk.findIndex(a=>a.beams>1)")
        if not ok(i >= 0, 'al 5° livello la Deflagrazione ha due raggi'): return
        await s.evaluate("window.__eco.ACT.atk('%d')" % i); await s.wait_for_timeout(1000)
        ns = await s.evaluate("[...document.querySelectorAll('#tv .hit [data-a=colpop]')].map(b=>+b.textContent.match(/\\d+/)[0])")
        ok(len(ns) == 2, 'due raggi, due danni da assegnare', ns)
        if len(ns) == 2:
            await s.click('#tv [data-a=colpop][data-v="1"]'); await s.click('#tv [data-a=colpo][data-v="np:a"]'); await s.wait_for_timeout(200)
            await s.click('#tv [data-a=colpo][data-v="np:b"]'); await s.wait_for_timeout(200)
            c = {v['to']: v['n'] for k, v in (await s.evaluate('Object.entries(__MOCK.store)')) if '/colpi/' in k}
            ok(c == {'np:a': ns[0], 'np:b': ns[1]}, 'ogni raggio va al suo bersaglio', c, ns)
    ok(not t.errs, 'nessun errore', t.errs)


async def scollegato(ok):
    """Cambi fatti senza rete e app chiusa: alla riapertura vanno al tavolo, e non vince lo stato vecchio di un altro dispositivo."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); p0 = await pf(n)
        await n.evaluate("window.__eco.hpCmd('dmg',4)"); await n.wait_for_timeout(1100)
        # lo stesso giocatore aveva usato anche l'iPad: l'ultimo a scrivere sul tavolo è lui
        doc = await leggi(m, 'pg/nerian'); doc['dev'] = 'ipad'; await scrivi(m, 'pg/nerian', doc); await n.wait_for_timeout(300)
        await n.evaluate('__MOCK.offline=true'); await n.evaluate("window.__eco.hpCmd('dmg',7)"); await n.wait_for_timeout(1300)
        await n.evaluate('__MOCK.pend=[]')  # l'app si chiude prima che torni la rete: la scrittura in attesa si perde
        await n.reload(); await n.wait_for_timeout(2200)
        ok(await pf(n) == p0 - 11, 'i danni presi senza rete restano', await pf(n), 'invece di', p0 - 11)
        d = await leggi(m, 'pg/nerian'); ok(d['sum']['hp'] == p0 - 11, 'e il master li vede', d['sum']['hp'])
    ok(not t.errs, 'nessun errore', t.errs)


async def orologi(ok):
    """Un telefono con l'orologio indietro: niente ricariche a ripetizione, e i suoi tiri si vedono sul tablet."""
    IND = "(()=>{const n=Date.now.bind(Date);Date.now=()=>n()-200000;const k='__ric';sessionStorage.setItem(k,1+(+sessionStorage.getItem(k)||0))})();"
    async with Tavolo() as t:
        m = await t.master(); s = await t.schermo(); n = await t.scheda('nerian', init=IND)
        await m.click('.rbar [data-p=lnk]'); await m.click('[data-rl=nerian]'); await n.wait_for_timeout(5500)
        r = await n.evaluate("+sessionStorage.getItem('__ric')"); ok(r == 2, '«Ricarica» ricarica una volta sola', r - 1, 'volte')
        await n.evaluate("window.__eco.ACT.init()"); await s.wait_for_timeout(3600)
        ok(await s.evaluate("document.querySelectorAll('#rolls .rl').length") >= 1, 'il tiro di un telefono con l’orologio indietro compare sullo schermo')
    ok(not t.errs, 'nessun errore', t.errs)


async def livello_ritirato(ok):
    async with Tavolo() as t:
        m = await t.master(); await m.click('.rbar [data-p=lv]'); await m.click('#lvgo'); await m.click('#lvgo'); await m.wait_for_timeout(300)
        await m.click('[data-lvx=coco]'); await m.wait_for_timeout(400); g = (await leggi(m, 'stato/livello'))['pg']
        ok('coco' not in g and len(g) == 3, '«Ritira» toglie il livello solo a chi si vuole', list(g))
    ok(not t.errs, 'nessun errore', t.errs)


async def appunti(ok):
    """Mentre si scrive negli appunti la scheda non ruba il cursore e non cambia pagina."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master()
        await n.evaluate("window.__eco.tab('storia')"); await n.wait_for_timeout(600); await n.click('#notes'); await n.keyboard.type('Il custode mente')
        await m.fill('[data-mh=nerian]', '2'); await m.click('[data-mhd=nerian]'); await n.wait_for_timeout(700)
        await n.keyboard.type(' sempre')
        ok(await n.evaluate("document.querySelector('#notes').value") == 'Il custode mente sempre', 'si continua a scrivere anche se arriva un danno', await n.evaluate("document.querySelector('#notes').value"))
        await m.click('.rbar [data-p=scontro]'); await m.fill('[data-f=nn]', 'Lupo'); await m.click('#addn'); await m.click('#via'); await n.wait_for_timeout(700)
        ok(await n.evaluate("window.__eco.S().tab") == 'storia', 'lo scontro non cambia pagina a chi sta scrivendo')
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [danni_in_fila, cure_da_due, ts_con_danni, scontro_ordine, colpi, raggi, scollegato, orologi, livello_ritirato, appunti]
