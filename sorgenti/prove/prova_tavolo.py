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
        await m.click('[data-c=next]'); await m.wait_for_timeout(300)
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


async def turno(ok):
    """Che cosa resta nel turno: si segna da sé con attacchi, incantesimi e risorse, si corregge a mano, torna piena al turno dopo."""
    O = [{'id': 'np:a', 'n': 'Lupo', 'ini': 20, 'st': 'ko'}, {'id': 'pg:nerian', 'n': 'Nerian', 'ini': 15, 'st': 'ok'}, {'id': 'np:b', 'n': 'Orso', 'ini': 12, 'st': 'fer'}, {'id': 'pg:shamat', 'n': 'Shamat', 'ini': 5, 'st': 'ok'}]
    T0 = lambda r, k, **x: dict({'on': True, 'round': r, 'turn': k, 'at': 1, 'order': O}, **x)
    uso = lambda p: p.evaluate("['a','b','r'].map(v=>document.querySelector('.tnb[data-v='+v+']').getAttribute('aria-pressed')==='false'?1:0).join('')")
    fascia = lambda p: p.evaluate("(document.querySelector('#tv .turn small')||{}).textContent||''")
    async with Tavolo(store={'scontro/stato': T0(1, 1)}) as t:
        n = await t.scheda('nerian', init=DADI); await n.evaluate("window.__eco.ACT.tab('scontro')"); await n.wait_for_timeout(500)
        ok(await uso(n) == '000' and await n.evaluate("document.querySelector('.ord .on').textContent") == 'Nerian' and await n.evaluate("document.querySelectorAll('.ord .ko').length") == 1, 'primo turno: tutto da usare, e l’ordine mostra chi agisce')
        await n.evaluate("window.__eco.ACT.atk('0')"); await n.wait_for_timeout(900); ok(await uso(n) == '100' and 'resta l’azione bonus' in await fascia(n), 'un attacco usa l’azione, e la fascia dice che cosa resta', await uso(n), await fascia(n))
        await n.evaluate("window.__eco.ACT.atkb()"); await n.wait_for_timeout(900); ok(await uso(n) == '110' and 'azione e bonus usate' in await fascia(n), 'l’attacco bonus usa l’azione bonus', await fascia(n))
        await n.click('[data-a=resact][data-id=as]'); await n.wait_for_timeout(500); ok(await uso(n) == '010', 'Azione Impetuosa ridà l’azione'); await n.evaluate("window.__eco.ACT.undo()"); await n.wait_for_timeout(300); ok(await uso(n) == '110', '«Annulla» rimette com’era')
        await n.click('.tnb[data-v=r]'); ok(await uso(n) == '111', 'la reazione si segna a mano'); await n.click('.tnb[data-v=a]'); ok(await uso(n) == '011', 'e un segno di troppo si toglie')
        await n.reload(); await n.wait_for_timeout(1500); await n.evaluate("window.__eco.ACT.tab('scontro')"); await n.wait_for_timeout(500); ok(await uso(n) == '011', 'ricaricando nello stesso turno non si ricomincia', await uso(n))
        await scrivi(n, 'scontro/stato', T0(1, 2)); await n.wait_for_timeout(500); x = await n.inner_text('#s-scontro .turn'); ok('Agisce Orso. Tocca a te fra 2.' in x, 'fra quanto tocca a te, senza contare chi è a terra', x)
        await n.click('.tnb[data-v=r]'); await n.evaluate("window.__eco.ACT.atk('0')"); await n.wait_for_timeout(900); ok(await uso(n) == '011', 'un attacco fuori dal proprio turno è una reazione', await uso(n))
        await scrivi(n, 'scontro/stato', T0(2, 1)); await n.wait_for_timeout(700); ok(await uso(n) == '000', 'al turno dopo torna tutto', await uso(n))
        await scrivi(n, 'scontro/stato', {'on': False, 'at': 2}); await n.wait_for_timeout(600); ok(not await n.query_selector('.tnb') and not await n.query_selector('.ord') and await n.query_selector('.turnl'), 'finito lo scontro, spariscono')
        await n.click('[data-a=round][data-v=start]'); await n.wait_for_timeout(900); ok(await uso(n) == '000' and not await n.query_selector('.ord'), 'anche in uno scontro tenuto da soli'); await n.evaluate("window.__eco.ACT.atk('0')"); await n.wait_for_timeout(900); a = await uso(n); await n.click('[data-a=round][data-v=next]'); await n.wait_for_timeout(500); ok(a == '100' and await uso(n) == '000', '«Nuovo turno» ricomincia', a)
    ok(not t.errs, 'nessun errore', t.errs)
    async with Tavolo(store={'scontro/stato': T0(1, 3)}) as t:
        s = await t.scheda('shamat', init=DADI); await s.evaluate("window.__eco.ACT.tab('scontro')"); await s.wait_for_timeout(500)
        await s.evaluate("window.__eco.ACT.cast('Arma Spirituale')"); await s.wait_for_timeout(500); x = await s.inner_text('#s-scontro .turn'); ok(await uso(s) == '010' and 'con l’azione solo un trucchetto' in x, 'un incantesimo con l’azione bonus lascia solo un trucchetto', x)
        await s.click('.tnv [data-a=rego]'); await s.wait_for_timeout(700); ok('Due incantesimi in un turno' in await s.inner_text('#fg'), '«Perché» apre la regola'); await s.evaluate("window.__eco.ACT.fgx()"); await s.wait_for_timeout(400)
        await s.evaluate("window.__eco.ACT.undo()"); await s.wait_for_timeout(300); ok(await uso(s) == '000' and not await s.query_selector('.tnv'), 'annullato il lancio, torna tutto')
        i = await s.evaluate("window.__eco.D().atk.findIndex(a=>a.dmgs)"); await s.evaluate("i=>window.__eco.ACT.sdmg(String(i),{dataset:{j:'0'}})", i); await s.wait_for_timeout(800); ok(await uso(s) == '100', 'un trucchetto con tiro salvezza usa l’azione', await uso(s))
        await s.evaluate("window.__eco.ACT.turno('a')"); await s.evaluate("window.__eco.ACT.cast('Cura Ferite')"); await s.wait_for_timeout(300)
        if await s.query_selector('#toast [data-a=castopt]'): await s.click('#toast [data-a=castopt]')
        await s.wait_for_timeout(400); x = await s.inner_text('#s-scontro .turn'); ok(await uso(s) == '100' and 'niente incantesimi' in x, 'un incantesimo con l’azione esclude quelli con l’azione bonus', x)
        ok(await s.evaluate("getComputedStyle(document.querySelector('#motto')).maxHeight") == '0px', 'nello scontro il motto lascia il posto')
    ok(not t.errs, 'nessun errore', t.errs)


async def in_vista(ok):
    """Quando tocca a te gli attacchi si vedono senza scorrere, anche su un telefono piccolo."""
    async with Tavolo() as t:
        for pg in ('nerian', 'johan', 'shamat', 'coco'):
            for w, h in ((390, 844), (360, 740)):
                O = [{'id': 'np:a', 'n': 'Ratto gigante 1', 'ini': 20, 'st': 'ok'}, {'id': 'pg:' + pg, 'n': pg.title(), 'ini': 15, 'st': 'ok'}, {'id': 'np:b', 'n': 'Ratto gigante 2', 'ini': 12, 'st': 'fer'}]
                p = await t.scheda(pg, w=w, h=h); await p.bring_to_front(); now = await p.evaluate('Date.now()'); await scrivi(p, 'scontro/stato', {'on': True, 'round': 1, 'turn': 0, 'at': now, 'order': O}); await p.wait_for_timeout(700)
                await scrivi(p, 'scontro/stato', {'on': True, 'round': 1, 'turn': 1, 'at': now + 5, 'order': O}); await p.wait_for_timeout(2900)
                y = await p.evaluate("(()=>{const q=(s,k)=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect()[k]):null};return {att:q('.atks .die','bottom'),nav:q('nav','top'),gett:q('.tnk','top'),tv:q('#tv .turn','bottom')}})()")
                ok(y['att'] < y['nav'] and y['gett'] > y['tv'], '%s a %d×%d: gettoni e primo attacco in vista' % (pg, w, h), y); await p.close(); t.pages.remove(p)
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [danni_in_fila, cure_da_due, ts_con_danni, scontro_ordine, colpi, turno, in_vista, raggi, scollegato, orologi, livello_ritirato, appunti]
