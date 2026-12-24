"""Quello che il master crea: mostri e capi, oggetti, regole della casa, mercanti di strada. E l'anteprima del tablet."""
import json
from base import *

BOZZA = {'nome': 'Il Guardiano annegato', 'tipo': 'Non morto Grande, neutrale malvagio', 'gs': '5', 'ca': '15', 'pf': 110, 'velocita': '9 m', 'car': [18, 8, 16, 8, 12, 14], 'ts': {'cos': 6}, 'resistenze': 'freddo', 'condizioni': ['avvelenato'],
         'azioni': [{'nome': 'Catena', 'tipo': 'mischia', 'colpire': '+7', 'portata': 'portata 3 m', 'danni': '13 (2d8 + 4) danni contundenti', 'volte': 2},
                    {'nome': 'Onda gelida', 'tipo': 'ts', 'ts': 'Costituzione', 'cd': 14, 'danni': '5d6 freddo', 'meta': True, 'usi': 'Ricarica 5–6', 'testo': 'Cono di 9 metri.'}, {'nome': 'Richiamo', 'tipo': 'testo', 'usi': '3 al giorno', 'testo': 'Chiama la nebbia.'}],
         'incantesimi': {'cd': 14, 'colpire': 6, 'trucchetti': ['raggio di gelo', 'incantesimo inesistente'], 'livelli': [{'livello': 2, 'slot': 2, 'lista': ['Blocca persone']}]}, 'tratti': [{'nome': 'Anfibio', 'testo': 'Respira aria e acqua.'}], 'resleg': 1,
         'leggendarie': [{'nome': 'Colpo di catena', 'costo': 1, 'azione': 'Catena'}, {'nome': 'Risucchio', 'costo': 2, 'ts': 'for', 'cd': 15, 'danni': '2d6 freddo', 'meta': True, 'testo': 'Tutti entro 3 metri.'}, {'nome': 'Scivola', 'costo': 1, 'testo': 'Si muove di metà velocità.'}],
         'tana': [{'nome': 'L’acqua sale', 'ts': 'des', 'cd': 14, 'danni': '2d6 freddo', 'meta': True, 'testo': 'Chi è sul molo.'}, {'nome': 'Nebbia', 'testo': 'Non si vede niente.'}]}


async def chiave(m): return await m.evaluate("(async()=>{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('%s:%s'));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,40)})()" % (CODE, PAROLA))


async def scriba(t, m, risposte):
    """uno Scriba finto: risponde in ordine; quello che gli si chiede resta in t.chieste"""
    t.chieste = []
    async def r(x):
        t.chieste.append(x.request.post_data or ''); o = risposte.pop(0) if risposte else {}
        await x.fulfill(content_type='application/json', body=json.dumps({'candidates': [{'content': {'parts': [{'text': json.dumps(o, ensure_ascii=False)}]}}]}))
    await t.c.route('https://generativelanguage.googleapis.com/**', r)
    await scrivi(m, 'quaderni/%s/meta/reg' % await chiave(m), {'gemini': 'chiave-finta'}); await m.wait_for_timeout(300)


async def pannello(m, p): await m.evaluate("p=>{if(document.activeElement)document.activeElement.blur();window.__regia.apri(p)}", p); await m.wait_for_timeout(700)


async def formato(ok):
    """Ogni mostro si apre nel modulo e torna uguale; qualunque risposta strana diventa un mostro usabile."""
    async with Tavolo() as t:
        m = await t.master()
        r = await m.evaluate("""async()=>{const B=await import('./bestie.js'),G=await import('./incanti.js'),M=await import('./mostro.js');await B.load();await G.load();const ko=[],J=JSON.stringify;
          for(const b of B.ready().m){const c=M.daBozza(M.inBozza(b)),mg=x=>{const y=B.magie(x);return y&&[y.cd,y.at,y.g.map(g=>[g.lv,g.max,g.l.length].join()).sort()]};
            if(J([b.ca,b.pf,b.gs,(b.az||[]).map(a=>[a.n,a.b,a.dc,a.d])])!==J([c.ca,c.pf,c.gs,c.az.map(a=>[a.n,a.b,a.dc,a.d])])||J(mg(b))!==J(mg(c))||Math.round(B.dpr(b))!==Math.round(B.dpr(c))||J((b.le||[]).map(x=>x[0]))!==J((c.le||[]).map(x=>x[0])))ko.push(b.n);
            const h=M.carta(b);if(/undefined|NaN|\\bnull\\b/.test(h))ko.push('carta '+b.n)}
          const strani=[{},{nome:null,azioni:'x',car:'forte',ts:[],incantesimi:'tanti',tratti:[null,'a',{nome:'q'}],leggendarie:{},tana:[{}]},{nome:'A'.repeat(200),gs:'99',ca:'alta',pf:-4,azioni:[{nome:'Morso',tipo:'boh',danni:'999d999 fuoco',colpire:'tanto',ts:'destrezza',cd:'x',volte:50}]},{nome:'<b>x</b>',gs:'1/2',azioni:[{nome:'<img src=x onerror=1>',danni:'2d6-1 taglienti e 1d4 acido'}]}];
          const out=strani.map(x=>{const b=M.daBozza(x),h=M.carta(b),p=M.peso(b);return [b.n.length,b.gs,b.ca>0&&b.pf>0,/undefined|NaN|<img|<b>x/.test(h),isNaN(p.q),b.az.map(a=>(a.d||[]).map(d=>d.join(' ')).join('+')+'|'+a.b).join(';'),B.turno(b).length>=0]});return {ko,out}}""")
        ok(not r['ko'], 'i 332 mostri passano dal modulo senza cambiare', r['ko'][:6])
        ok(all(x[2] and not x[3] and not x[4] for x in r['out']), 'risposte storte: esce sempre un mostro con numeri e senza codice dentro', r['out'])
        ok(r['out'][2][0] == 60 and r['out'][2][1] == 30 and '999d999' not in r['out'][2][5], 'numeri assurdi: tagliati', r['out'][2]); ok(r['out'][3][5].startswith('2d6-1 taglienti+1d4 acido'), 'i danni scritti a parole diventano dadi', r['out'][3])
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def mostro(ok):
    """Dallo Scriba al bestiario, allo scontro, al Codex e ritorno."""
    async with Tavolo(store={'codex/v9': {'t': 'La Bestia del Chiana', 'c': 'mostri', 'al': [], 'g': '', 'x': 'Un’ombra lunga sotto la chiglia.', 'f': {}, 'rv': 5}}) as t:
        m = await t.master(); k = await chiave(m); await scriba(t, m, [{'mostro': BOZZA, 'tattica': 'Trascina in acqua chi afferra.', 'fonti': [], 'inventato': ['Il Guardiano']}, {'mostri': [dict(BOZZA, nome='Primo'), dict(BOZZA, nome='Secondo')]}])
        await m.keyboard.press('b'); await m.wait_for_timeout(900); ok(await m.locator('#bes .mgr').count() == 332, 'il bestiario si apre con la B e ha tutti i mostri', await m.locator('#bes .mgr').count())
        await m.fill('#bes .mgq', 'lich'); await m.wait_for_timeout(200); ok('Azioni leggendarie' in await m.inner_text('#bes .msc'), 'la scheda di un lich si legge tutta'); await m.click("#bes [data-oi='palla di fuoco']"); ok('8d6' in await m.inner_text('#bes .ogm'), 'un suo incantesimo si apre lì')
        await m.click('[data-bn]'); await m.fill('[data-u=t]', 'Un guardiano di catene sul lago'); await m.select_option('[data-u=gs]', '5'); await m.check('[data-u=boss]'); await m.click('[data-bg=ia]'); await m.wait_for_selector('[data-bs2="1"]', timeout=4000)
        ch = json.loads(t.chieste[0]); tx = ch['contents'][0]['parts'][0]['text']; ok('PF 102' in tx and 'palla di fuoco' in tx and 'azioni leggendarie' in tx, 'allo Scriba arrivano numeri del grado, elenco degli incantesimi e che è un capo')
        ok(await m.input_value('[data-k="nome"]') == 'Il Guardiano annegato' and await m.input_value('[data-k="azioni.0.danni"]') == '2d8+4 contundenti' and 'Inventato' in await m.inner_text('.bzi'), 'la bozza è nel modulo, con quello che si è inventato')
        ok('inesistente' not in await m.inner_text('#bes .bee'), 'un incantesimo che non esiste non entra')
        await m.fill('[data-k="pf"]', '120'); await m.fill('[data-qm]', 'bagliore'); await m.wait_for_timeout(150); await m.click('[data-bma]'); ok('bagliore lunare' in (await m.inner_text('#bes .bee')).lower(), 'un incantesimo si aggiunge scrivendone il nome')
        await m.click('[data-bs2="1"]'); await m.wait_for_timeout(300); d = (await leggi(m, 'quaderni/%s/meta/bestie' % k))['m']; x = list(d.values())[0]; ok(x['n'] == 'Il Guardiano annegato' and x['hp'] == 120 and x['fx'] == 1, 'salvato nel quaderno del master', x.get('n'))
        b = json.loads(x['b']); ok(b['mm'] == [[0, 2]] and b['az'][1]['u'] == 'ricarica 5-6' and b['az'][2]['u'] == '3/giorno' and b['le'][1][0] == 'Risucchio (costa 2 azioni)' and b['tat'].startswith('Trascina'), 'multiattacco, ricariche, azioni leggendarie e tattica ci sono', b['az'], b['le'])
        await pannello(m, 'scontro'); await m.fill('[data-f=nn]', 'guardiano'); await m.wait_for_timeout(300); await m.click('#bst [data-bm^="mio"]'); await m.click('#addn'); await m.wait_for_timeout(300); ok('Il Guardiano annegato' in await m.inner_text('.cmp0'), 'si trova anche dallo scontro e va in campo')
        d2 = (await leggi(m, 'quaderni/%s/meta/bestie' % k))['m']; ok(list(d2.values())[0]['b'] == x['b'], 'metterlo in campo non tocca la scheda salvata')
        # più schede da un testo solo
        await pannello(m, 'bes'); await m.click('[data-bn]'); await m.click('[data-bm2=testo]'); await m.fill('[data-u=testo]', 'Two stat blocks'); await m.click('[data-bg=testo]'); await m.wait_for_selector('[data-bls]', timeout=4000); ok(await m.locator('[data-bls]').count() == 2, 'un testo con due schede ne fa trovare due'); await m.click('[data-bls="0"]'); await m.click('[data-bz]'); await m.wait_for_timeout(200); ok('Primo' in await m.inner_text('#bes .mgs'), 'e se ne salva una con un tocco', repr((await m.inner_text('#bes'))[:400]))
        # dal Codex
        await m.evaluate("location.hash='codex/v9'"); await m.wait_for_timeout(900); ok(await m.inner_text('.cxmk') == 'Crea la scheda da scontro', 'una creatura del Codex può avere la sua scheda'); await m.click('.cxmk'); await m.wait_for_timeout(500); ok(await m.input_value('[data-u=nome]') == 'La Bestia del Chiana' and 'chiglia' in await m.input_value('[data-u=t]'), 'si parte da quello che la voce racconta')
        await m.click('[data-bm2=zero]'); await m.click('[data-bg=zero]'); await m.wait_for_timeout(200); await m.click('[data-bs2="1"]'); await m.wait_for_timeout(300); d = (await leggi(m, 'quaderni/%s/meta/bestie' % k))['m']; ok(any(y.get('cx') == 'v9' for y in d.values()), 'la scheda ricorda la sua voce'); await m.evaluate("window.__cxOpen('v9')"); await m.wait_for_timeout(600); ok(await m.inner_text('.cxmk') == 'Apri la scheda da scontro', 'e la voce sa di averla')
        await m.keyboard.press('Control+k'); await m.wait_for_timeout(500); await m.keyboard.type('guardiano annegato'); await m.wait_for_timeout(400); ok('Azioni di tana' in await m.inner_text('.cra'), 'dalla ricerca si legge la scheda intera'); await m.keyboard.press('Escape')
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def capo(ok):
    """Uno scontro con un capo: azioni leggendarie, tana, resistenze, incantesimi dati al volo."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); j = await t.scheda('johan'); m = await t.master()
        await m.evaluate("async o=>{const M=await import('./mostro.js'),G=await import('./incanti.js');await G.load();const b=M.daBozza(o);window.__regia.campo(b.n,'np',b.pf,b.ca,-1,b);window.__regia.campo('Tizio','np',9,11,0)}", BOZZA)
        await pannello(m, 'scontro'); await m.click('#via'); await m.wait_for_timeout(700)
        for a, v in (('Nerian', 22), ('Johan', 15), ('annegato', 10), ('Tizio', 3)):
            e = m.locator('.tr', has_text=a).locator('[data-ini]'); await e.fill(str(v)); await e.press('Tab'); await m.wait_for_timeout(200)
        await m.click('[data-c=next]'); await m.wait_for_timeout(300)
        async def nem(): 
            k = await chiave(m); return [v for q, v in (await m.evaluate('window.__MOCK.store')).items() if '/nemici/' in q and 'annegato' in json.dumps(v, ensure_ascii=False)][0]
        ok(await m.locator('.cap').count() == 1 and 'iniziativa 20' in await m.inner_text('.cap') and 'fine del turno di Johan' in await m.inner_text('.cap'), 'nel turno di Johan ci sono la tana e le azioni leggendarie', await m.inner_text('.cap') if await m.locator('.cap').count() else 'niente')
        await m.click('.cap [data-nms*="|ta|0"]'); await m.wait_for_timeout(400); ok((await nem())['sp']['ta'] == 1 and 'iniziativa 20' not in await m.inner_text('.cap'), 'la tana agisce una volta a round'); q = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/richieste/' in z and v.get('t') == 'save']; ok(q and q[-1]['dc'] == 14 and q[-1].get('half') == 1 and q[-1].get('dmg', 0) >= 2, 'il tiro salvezza della tana arriva ai telefoni', q)
        await m.click('.cap [data-nms*="|le|1"]'); await m.wait_for_timeout(300); ok((await nem())['sp']['le'] == 2 and await m.locator('.cap .pzi i.f').count() == 1 and await m.is_disabled('.cap [data-nms*="|le|1"]'), 'un’azione che costa due ne lascia una, e quella non si può rifare')
        await m.click('.cap [data-nms*="|le|0"]'); await m.wait_for_timeout(300); ok('contro CA' in await m.inner_text('#regia') and (await nem())['sp']['le'] == 3, 'il colpo di catena tira per colpire'); ok(await m.locator('.cap .nr').count() >= 1, 'finite le azioni, il risultato resta lì da applicare')
        await m.click('[data-c=next]'); await m.wait_for_timeout(500); ok(not (await nem())['sp'].get('le'), 'al suo turno le azioni leggendarie tornano'); s = await m.inner_text('.nsc'); ok(all(w in s for w in ('Azioni leggendarie', 'Resistenze leggendarie', 'Azioni di tana', 'Incantesimi')), 'nella sua scheda c’è tutto')
        await m.click('[data-nrl]'); await m.wait_for_timeout(250); ok((await nem())['sp']['rl'] == 1 and not await m.locator('[data-nrl]').count(), 'la resistenza leggendaria si spende')
        ri = m.locator('.nsc [data-nat]', has_text='Richiamo'); await ri.click(); await m.wait_for_timeout(200); ok('2 di 3' in await ri.inner_text(), 'tre usi al giorno sono tre', await ri.inner_text())
        await m.click('[data-nma]:not([data-nma=""])'); await m.fill('[data-f=nmq]', 'palla di'); await m.wait_for_timeout(300); await m.click('[data-nmi]'); await m.wait_for_timeout(300); ok('Palla di fuoco' in await m.inner_text('.nmg .mgc') and '1/giorno' in await m.inner_text('.nmg'), 'un incantesimo dato al volo è pronto da lanciare')
        await m.click('[data-nmc]'); await m.wait_for_timeout(300); ok(any(v.get('why') == 'Palla di fuoco' and v['dc'] == 14 for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/richieste/' in z), 'e parte con la sua CD')
        await m.click('[data-nsb]'); await m.wait_for_timeout(250); k = await chiave(m); d = (await leggi(m, 'quaderni/%s/meta/bestie' % k) or {}).get('m', {}); ok(any('palla di fuoco' in (v.get('b') or '') for v in d.values()), 'si può tenere nel bestiario con quello che gli si è dato')
        ok('Guardiano' not in await n.evaluate("JSON.stringify(Object.entries(window.__MOCK.store).filter(([k])=>!/quaderni|scontro|richieste/.test(k)))"), 'ai telefoni non arriva niente della scheda')
        for z in range(3): await m.click('[data-c=next]'); await m.wait_for_timeout(250)
        ok('iniziativa 20' in (await m.inner_text('.cap') if await m.locator('.cap').count() else ''), 'al round dopo la tana torna quando l’iniziativa scende a 20', await m.inner_text('.rnd'))
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def oggetti(ok):
    """Un oggetto nuovo: si crea, si dà da scoprire, si svela, e il difetto resta al master."""
    async with Tavolo() as t:
        m = await t.master(); k = await chiave(m)
        await scriba(t, m, [{'oggetto': {'nome': 'Lanterna dei Passi', 'breve': 'mostra le impronte', 'aspetto': 'Una lanterna di ferro annerito', 'testo': 'Accesa con una parola mostra le impronte dell’ultima ora.', 'prezzo_oro': 180, 'peso': '1 kg', 'segreto': 'Chi le ha lasciate lo sente.'}, 'inventato': ['La lanterna']}])
        await pannello(m, 'ogg'); await m.click('[data-on]'); await m.fill('[data-u=t]', 'Una lanterna che mostra le impronte'); await m.select_option('[data-u=rar]', '2'); await m.click('[data-og=ia]'); await m.wait_for_selector('[data-ok]', timeout=4000); ok('raro' in json.loads(t.chieste[0])['contents'][0]['parts'][0]['text'], 'lo Scriba sa la rarità'); await m.check('[data-k=gz]'); await m.click('[data-ok]'); await m.wait_for_timeout(300)
        l = (await leggi(m, 'quaderni/%s/meta/oggetti' % k))['l']; ok(len(l) == 1 and l[0]['r'] == [2] and l[0]['pz'] == '180 mo' and l[0]['gz'] == 1, 'salvato nel quaderno del master', l); ok('Solo per te' in await m.inner_text('.ogc'), 'la sua carta mostra il difetto al master')
        await m.fill('#ogg .mgq', 'impronte'); await m.wait_for_timeout(200); ok('Lanterna dei Passi' in await m.inner_text('#ogg .mgs'), 'si cerca come gli altri'); await m.select_option('[data-od]', 'nerian'); await m.wait_for_timeout(300)
        it = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/inventario/' in z][-1]; ok(it['n'] == 'Lanterna di ferro annerito' and 'impronte' not in it['d'] and it['ms'], 'chi lo riceve vede solo come si presenta', it)
        await pannello(m, 'inv'); await m.locator('#inv b', has_text='Lanterna di ferro annerito').first.click(); await m.wait_for_timeout(400); sv = m.locator('button', has_text='Svela'); await sv.first.click(); await m.wait_for_timeout(300)
        it = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/inventario/' in z][-1]; sg = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/oggetti/' in z][-1]; ok('impronte' in it['d'] and 'sente' not in it['d'] and 'sente' in sg['seg'], 'svelando i poteri il difetto resta al master', it['d'], sg)
        await m.keyboard.press('Control+k'); await m.wait_for_timeout(400); await m.keyboard.type('lanterna dei passi'); await m.wait_for_timeout(300); ok('Lanterna dei Passi' in await m.inner_text('.crl'), 'sta anche nella ricerca'); await m.keyboard.press('Escape'); await m.keyboard.press('Escape')
        await pannello(m, 'ogg'); await m.click('[data-or=mio]'); await m.wait_for_timeout(150)
        if not await m.locator('[data-ox]').count(): await m.click('#ogg [data-oo]')
        await m.click('[data-oe]'); await m.fill('[data-k=nome]', 'Lanterna dei Passi Perduti'); await m.uncheck('[data-k=gz]'); await m.click('[data-ok]'); await m.wait_for_timeout(200); l = (await leggi(m, 'quaderni/%s/meta/oggetti' % k))['l']; ok(len(l) == 1 and l[0]['n'].endswith('Perduti') and not l[0].get('gz'), 'si modifica senza farne un altro', l); await m.click('[data-ox]'); await m.click('[data-ox]'); await m.wait_for_timeout(200); ok((await leggi(m, 'quaderni/%s/meta/oggetti' % k))['l'] == [], 'e si elimina in due tocchi')
        ok(not t.errs, 'nessun errore', t.errs[:4])


PNG = """(()=>{const c=document.createElement('canvas');c.width=%d;c.height=%d;const x=c.getContext('2d');x.fillStyle='#a33';x.fillRect(20,20,60,60);return c.toDataURL('image/png').split(',')[1]})()"""


async def immagini(ok):
    """Un oggetto da un disegno (con l'illustrazione che arriva fino al giocatore) e più oggetti da una pagina."""
    async with Tavolo() as t:
        m = await t.master(); k = await chiave(m); Q = 'quaderni/%s/meta/' % k; import base64
        png = base64.b64decode(await m.evaluate(PNG % (2400, 1200)))
        U = {'nome': 'Occhio di Vetro', 'tipo': 'meraviglie', 'breve': 'vede al buio', 'aspetto': 'Una sfera di vetro rosso', 'testo': 'Una volta al giorno dà scurovisione 18 metri per un’ora.', 'prezzo_oro': 90, 'peso': '', 'segreto': '', 'immagine': 'data:image/png;base64,AAAA'}
        P = [{'nome': 'Longbow of the Tide', 'tipo': 'armi', 'rarita': 'Molto raro', 'sintonia': 'con un ranger', 'prezzo': '1,200 gp', 'peso': '1 kg', 'breve': 'arco', 'aspetto': 'Un arco umido', 'testo': 'Riga uno.\nRiga due.'},
             {'nome': 'Torcia', 'tipo': 'boh', 'rarita': None, 'sintonia': 'no', 'prezzo': '1 mr', 'testo': 'Brucia per 1 ora.'}, {'nome': ''}, None]
        await scriba(t, m, [{'oggetto': U, 'inventato': ['il potere']}, {'errore': 'un gatto che dorme'}, {'oggetti': P}, {'oggetti': [P[1]]}, {'oggetti': []}])
        await pannello(m, 'ogg'); await m.click('[data-on]'); await m.click('[data-om=img]'); await m.click('[data-og=img]'); ok('immagine' in await m.inner_text('[data-w]') and not t.chieste, 'senza immagine non si chiede niente allo Scriba')
        ok(not await m.locator('[data-ofi][multiple]').count(), 'un oggetto, un’immagine')
        await m.set_input_files('[data-ofi]', {'name': 'occhio.png', 'mimeType': 'image/png', 'buffer': png}); await m.wait_for_selector('.bzv img'); await m.fill('[data-u=t]', 'Serve di notte'); await m.select_option('[data-u=rar]', '2'); await m.click('[data-og=img]'); await m.wait_for_selector('[data-ok]', timeout=5000)
        p = json.loads(t.chieste[0])['contents'][0]['parts']; ok(p[0]['inlineData']['mimeType'] == 'image/jpeg' and 'Serve di notte' in p[1]['text'] and 'raro' in p[1]['text'] and 'scegli' in p[1]['text'], 'allo Scriba arrivano l’immagine e le indicazioni', p[1]['text'][-900:])
        ok(await m.evaluate("(async d=>{const b=await createImageBitmap(await (await fetch('data:image/jpeg;base64,'+d)).blob());return Math.max(b.width,b.height)})('" + p[0]['inlineData']['data'] + "')") == 1800, 'rimpicciolita quanto basta')
        ok(await m.input_value('[data-k=cat]') == 'meraviglie' and await m.locator('.bzv img').count() == 1, 'nel modulo c’è già l’illustrazione'); await m.click('[data-ok]'); await m.wait_for_timeout(500)
        l = (await leggi(m, Q + 'oggetti'))['l']; im = await leggi(m, Q + 'oi-' + l[0]['id']); ok(l[0]['im'] == 1 and 'img' not in l[0] and im['img'].startswith('data:image/jpeg') and len(im['img']) < 200000 and 'AAAA' != im['img'][-4:], 'l’elenco resta leggero: l’illustrazione sta per conto suo', l)
        ok((await m.get_attribute('.ogim', 'src') or '').startswith('data:image/jpeg'), 'la carta la mostra'); await m.select_option('[data-od]', 'nerian'); await m.wait_for_timeout(500)
        it = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/inventario/' in z][-1]; ok(it.get('img') == im['img'] and 'scurovisione' not in it['d'] and it['ms'], 'chi lo riceve vede il disegno, non i poteri', {x: str(y)[:60] for x, y in it.items()})
        await m.keyboard.press('Control+k'); await m.wait_for_timeout(400); await m.keyboard.type('occhio di vetro'); await m.wait_for_timeout(500); ok(await m.evaluate("!!document.querySelector('.crp .ogim[src]')"), 'la mostra anche la ricerca'); await m.keyboard.press('Escape'); await m.keyboard.press('Escape'); await pannello(m, 'ogg')
        # salvare in fretta non la perde; toglierla la toglie davvero
        await m.evaluate("()=>{document.querySelector('[data-oe]').click();document.querySelector('[data-ok]').click()}"); await m.wait_for_timeout(300); ok((await leggi(m, Q + 'oggetti'))['l'][0].get('im') == 1 and await leggi(m, Q + 'oi-' + l[0]['id']), 'chi salva prima che sia arrivata non la perde')
        await m.click('[data-oe]'); await m.wait_for_selector('[data-oix]'); await m.click('[data-oix]'); await m.click('[data-ok]'); await m.wait_for_timeout(300); ok(not (await leggi(m, Q + 'oggetti'))['l'][0].get('im') and not await leggi(m, Q + 'oi-' + l[0]['id']), 'tolta l’illustrazione, sparisce anche il file')
        # incollata nel modulo con gli appunti, poi eliminando l'oggetto se ne va anche lei
        INC = "([b,s])=>{const f=new File([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],'image.png',{type:'image/png'}),d=new DataTransfer();d.items.add(f);const e=document.querySelector(s);%s}"
        b64 = base64.b64encode(png).decode(); await m.click('[data-oe]'); await m.evaluate(INC % "e.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true}))", [b64, '[data-k=nome]']); await m.wait_for_selector('[data-oix]'); await m.click('[data-ok]'); await m.wait_for_timeout(300); ok(await leggi(m, Q + 'oi-' + l[0]['id']), 'Ctrl+V nel modulo: diventa l’illustrazione')
        await m.click('[data-ox]'); await m.click('[data-ox]'); await m.wait_for_timeout(300); ok(not await leggi(m, Q + 'oi-' + l[0]['id']) and (await leggi(m, Q + 'oggetti'))['l'] == [], 'eliminato l’oggetto, non resta niente')
        # trascinata: anche fuori dal riquadro, e porta da sola nel modo giusto
        await m.click('[data-on]'); await m.evaluate(INC % "e.dispatchEvent(new DragEvent('drop',{dataTransfer:d,bubbles:true,cancelable:true}))", [b64, 'header,body']); await m.wait_for_selector('.bzv img'); ok(await m.locator('[data-om=img].on').count() == 1, 'trascinata sulla pagina: il modulo passa all’immagine')
        await m.click('[data-og=img]'); await m.wait_for_timeout(700); ok('gatto' in await m.inner_text('[data-w]'), 'se non è un oggetto lo dice', await m.inner_text('[data-w]'))
        # una pagina con più oggetti
        await m.click('[data-oc=testo]'); await m.fill('[data-u=testo]', 'Longbow of the Tide'); await m.click('[data-og=testo]'); await m.wait_for_selector('[data-ols]'); ok(await m.locator('.bzl').count() == 2, 'da una pagina, tutti gli oggetti che ci sono'); p = json.loads(t.chieste[2])['contents'][0]['parts']; ok(len(p) == 2 and 'nelle immagini allegate e nel testo' in p[1]['text'] and 'Longbow of the Tide' in p[1]['text'], 'legge insieme immagine e testo')
        await m.click('[data-ol="0"]'); await m.wait_for_timeout(200); f = [await m.input_value('[data-k=%s]' % x) for x in ('nome', 'cat', 'rar', 'pz', 'mon', 'sintc')]; ok(f == ['Longbow of the Tide', 'armi', '3', '1200', 'mo', 'con un ranger'] and await m.is_checked('[data-k=sint]'), 'rarità, prezzo e sintonia finiscono al loro posto', f)
        await m.fill('[data-k=nome]', 'Arco della Marea'); await m.click('[data-ok]'); await m.wait_for_timeout(200); ok(await m.locator('.bzl').count() == 2 and 'Arco della Marea' in await m.inner_text('.oee') and await m.locator('[data-ols]').count() == 1, 'salvato uno si torna agli altri')
        await m.click('[data-ols]'); await m.wait_for_timeout(200); l = (await leggi(m, Q + 'oggetti'))['l']; ok([x['n'] for x in l] == ['Arco della Marea', 'Torcia'] and l[1]['r'] == [-1] and l[1]['pz'] == '1 mr' and not l[1].get('s') and l[0]['x'] == 'Riga uno.\nRiga due.', 'e salvati tutti e due', l)
        await m.click('[data-oz]'); await m.wait_for_timeout(200); ok(await m.locator('#ogg .mgr').count() == 2 or await m.locator('#ogg [data-or=mio]').count() == 1, 'si torna all’elenco')
        await m.click('[data-on]'); await m.click('[data-om=img]'); await m.click('[data-oc=testo]'); await m.fill('[data-u=testo]', 'una torcia'); await m.click('[data-og=testo]'); await m.wait_for_selector('[data-ok]'); ok(await m.input_value('[data-k=nome]') == 'Torcia', 'se è uno solo si apre subito il modulo'); await m.click('[data-oz]'); await m.click('[data-oz]')
        await m.click('[data-on]'); await m.click('[data-om=img]'); await m.click('[data-oc=testo]'); await m.fill('[data-u=testo]', 'niente'); await m.click('[data-og=testo]'); await m.wait_for_timeout(600); ok('nessun oggetto' in await m.inner_text('[data-w]'), 'se non ce ne sono lo dice')
        # da una voce del Codex che ha già il suo disegno, e dal bottino del Generatore
        t.chieste.clear(); u = 'data:image/png;base64,' + b64; await m.evaluate("u=>window.__oggetti.daCodex({id:'voce-x',t:'Chiave di sale',x:'Apre una porta.',img:u})", u); await m.wait_for_timeout(300); await m.click('[data-og=mano]'); await m.wait_for_selector('[data-oix]'); ok('Chiave di sale' in await m.input_value('[data-k=testo]'), 'dal Codex arrivano testo e disegno'); await m.fill('[data-k=nome]', 'Chiave di sale'); await m.click('[data-ok]'); await m.wait_for_timeout(300)
        x = [x for x in (await leggi(m, Q + 'oggetti'))['l'] if x['n'] == 'Chiave di sale'][0]; ok(x['cx'] == 'voce-x' and x['im'] == 1 and await leggi(m, Q + 'oi-' + x['id']), 'e restano legati alla voce', x)
        await m.evaluate("id=>window.__dai({o:'comune',n:'Una chiave',d:'',oid:id})", x['id']); await m.wait_for_timeout(300); it = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/inventario/' in z][-1]; ok(it['n'] == 'Una chiave' and it['img'].startswith('data:image/jpeg'), 'chiunque la consegni, il disegno la segue')
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def strade(ok):
    """Scriba, immagine e «A mano»: si passa dall’una all’altra quando si vuole, e quello che c’era resta."""
    async with Tavolo() as t:
        m = await t.master(); k = await chiave(m); import base64, asyncio; png = base64.b64decode(await m.evaluate(PNG % (900, 700))); F = {'name': 'd.png', 'mimeType': 'image/png', 'buffer': png}; piano = asyncio.Event(); piano.set(); t.chieste = []
        O = lambda n: {'oggetto': {'nome': n, 'breve': 'b', 'aspetto': 'a', 'testo': 'Testo di ' + n, 'prezzo_oro': 10}, 'inventato': []}; R = [O('Primo'), O('Secondo'), O('Terzo'), {'mostro': dict(BOZZA, nome=''), 'inventato': []}, {'mostri': [dict(BOZZA, nome='Uno'), dict(BOZZA, nome='Due')]}]
        async def r(x):
            t.chieste.append(json.loads(x.request.post_data)['contents'][-1]['parts']); o = R.pop(0); await piano.wait(); await x.fulfill(content_type='application/json', body=json.dumps({'candidates': [{'content': {'parts': [{'text': json.dumps(o, ensure_ascii=False)}]}}]}))
        await t.c.route('https://generativelanguage.googleapis.com/**', r); await scrivi(m, 'quaderni/%s/meta/reg' % k, {'gemini': 'chiave-finta'}); await m.wait_for_timeout(300); g = lambda q: '#ogg ' + q; b = lambda q: '#bes ' + q; su = lambda q: m.locator(q).get_attribute('aria-pressed')
        # oggetti: a mano, e ci si ripensa
        await pannello(m, 'ogg'); await m.click('[data-on]'); await m.select_option(g('[data-u=rar]'), '2'); await m.click('[data-og=mano]'); await m.wait_for_selector(g('[data-ok]')); ok(await m.locator(g('.mgl .ck[data-om], .mgl .ck[data-og]')).count() == 3 and await su('[data-og=mano]') == 'true', 'a modulo aperto le tre strade ci sono ancora')
        await m.click(g('[data-om=ia]')); await m.wait_for_selector(g('[data-u=t]')); ok(await m.input_value(g('[data-u=rar]')) == '2', 'dal modulo si torna allo Scriba, con le scelte fatte'); await m.select_option(g('[data-u=rar]'), '3'); await m.click('[data-og=mano]'); await m.wait_for_selector(g('[data-ok]')); ok(await m.input_value(g('[data-k=rar]')) == '3', 'un modulo ancora vuoto segue le nuove scelte')
        await m.fill(g('[data-k=nome]'), 'Fischietto'); await m.fill(g('[data-k=testo]'), 'Una nube al giorno.'); await m.set_input_files(g('[data-ofi]'), F); await m.wait_for_selector(g('[data-oix]')); await m.click(g('[data-om=img]')); await m.wait_for_selector(g('.bzv img')); ok(await m.locator(g('[data-oc=disegno].on')).count() == 1 and 'Fischietto' in await m.input_value(g('[data-u=t]')), 'quello che si era scritto, e il disegno, servono allo Scriba come partenza')
        await m.fill(g('[data-u=t]'), 'Solo di notte'); await m.click('[data-og=mano]'); ok([await m.input_value(g('[data-k=%s]' % x)) for x in ('nome', 'testo')] == ['Fischietto', 'Una nube al giorno.'] and await m.locator(g('[data-oix]')).count() == 1, 'tornando a mano è tutto come prima')
        await m.click(g('[data-om=img]')); ok(await m.input_value(g('[data-u=t]')) == 'Solo di notte', 'e la richiesta scritta resta quella'); await m.click(g('[data-oz]')); ok('Conferma' in await m.inner_text(g('[data-oz]')), 'con una bozza che aspetta, Annulla chiede conferma')
        await m.click(g('[data-og=img]')); await m.wait_for_selector(g('[data-ok]')); ok(await m.input_value(g('[data-k=nome]')) == 'Primo' and 'c’è ancora' in await m.inner_text(g('[data-wr]')) and await m.inner_text('[data-og=mano]') == 'La bozza' and await m.locator(g('[data-oix]')).count() == 1, 'lo Scriba scrive, e la versione a mano non è persa'); await m.click(g('[data-orx]')); ok(await m.input_value(g('[data-k=nome]')) == 'Fischietto', 'un tocco e si rimette')
        # la risposta arriva mentre si scrive a mano: non si toglie il foglio di sotto
        await m.click(g('[data-om=ia]')); piano.clear(); await m.click(g('[data-og=ia]')); await m.wait_for_timeout(200); await m.click('[data-og=mano]'); await m.fill(g('[data-k=nome]'), 'Fischietto d’osso'); piano.set(); await m.wait_for_timeout(500); ok(await m.input_value(g('[data-k=nome]')) == 'Fischietto d’osso' and 'ha finito' in await m.inner_text(g('[data-wr]')), 'se arriva mentre si scrive, avvisa e basta')
        await m.click(g('[data-om=ia]')); ok(await m.input_value(g('[data-k=nome]')) == 'Secondo', 'e la si trova dove dice'); await m.click(g('[data-orx]')); ok(await m.input_value(g('[data-k=nome]')) == 'Fischietto d’osso', 'con la bozza sempre a un tocco'); await m.click(g('[data-ok]')); await m.wait_for_timeout(300)
        l = (await leggi(m, 'quaderni/%s/meta/oggetti' % k))['l']; ok([x['n'] for x in l] == ['Fischietto d’osso'] and l[0]['im'] == 1, 'si salva uno solo, col suo disegno', l); await m.click('[data-oe]'); await m.wait_for_selector(g('[data-ok]')); ok(await m.locator('[data-om]').count() == 0, 'modificando un oggetto che c’è già le strade non servono'); await m.click(g('[data-oz]')); await m.click(g('[data-oz]'))
        # dallo Scriba si torna alla richiesta, si aggiusta e si rifà
        await m.click('[data-on]'); await m.fill(g('[data-u=t]'), 'Una chiave'); await m.click(g('[data-og=ia]')); await m.wait_for_selector(g('[data-ok]')); await m.click(g('[data-om=ia]')); ok(await m.input_value(g('[data-u=t]')) == 'Una chiave', 'la richiesta fatta allo Scriba si può riprendere'); await m.click('[data-og=mano]'); ok(await m.input_value(g('[data-k=nome]')) == 'Terzo', 'e la sua bozza anche'); await m.click(g('[data-oz]')); await m.click(g('[data-oz]')); await m.wait_for_timeout(200); ok(await m.locator(g('.mgq')).is_visible(), 'due tocchi e si butta via')
        # mostri: la stessa cosa
        await pannello(m, 'bes'); await m.click('[data-bn]'); await m.click('[data-bm2=zero]'); await m.fill(b('[data-u=nome]'), 'Granchio'); await m.click('[data-bg=zero]'); await m.wait_for_selector('[data-bs2]'); ok(await m.locator('[data-bm2]').count() == 3 and await su('[data-bm2=zero]') == 'true', 'anche la scheda del mostro tiene le tre strade')
        await m.fill('[data-k=tattica]', 'Stringe e non molla'); await m.select_option(b('[data-k=gs]'), '4'); await m.click('[data-bm2=ia]'); ok(await m.input_value(b('[data-u=nome]')) == 'Granchio' and await m.input_value(b('[data-u=gs]')) == '4' and await m.input_value(b('[data-u=t]')) == 'Stringe e non molla', 'nome, grado e tattica passano allo Scriba', await m.input_value(b('[data-u=t]')))
        await m.click('[data-bm2=zero]'); ok(await m.input_value('[data-k=tattica]') == 'Stringe e non molla', 'e la scheda aspetta com’era'); await m.set_input_files(b('[data-file]'), F); await m.wait_for_selector('[data-bix]'); await m.click('[data-bm2=testo]'); ok(await m.locator('[data-bco=disegno].on').count() == 1 and await m.locator(b('.bzv img')).count() == 1, 'il volto messo a mano diventa l’immagine da cui partire')
        await m.click('[data-bg=ia]'); await m.wait_for_function("(document.querySelector('#bes [data-k=pf]')||{}).value==='110'"); ok('inlineData' in t.chieste[-1][0] and await m.inner_text('[data-bm2=zero]') == 'La bozza' and await m.input_value(b('[data-k=nome]')) == 'Granchio' and await m.locator('[data-bix]').count() == 1, 'lo Scriba scrive la scheda da lì'); await m.click('[data-brx]'); ok(await m.input_value('[data-k=tattica]') == 'Stringe e non molla', 'e quella a mano si rimette')
        # dai «Trovati»: la bozza aspetta anche lì
        await m.click('[data-bm2=testo]'); await m.click('[data-bco=testo]'); await m.fill(b('[data-u=testo]'), 'due'); await m.click('[data-bg=testo]'); await m.wait_for_selector('[data-bls]'); await m.click('[data-bl="0"]'); await m.wait_for_selector('[data-bs2]'); ok(await m.locator('[data-bm2]').count() == 0, 'rivedendo uno dei trovati si resta lì'); await m.click('[data-bs2="1"]'); await m.wait_for_timeout(300)
        await m.click('[data-bm2=zero]'); ok(await m.input_value(b('[data-k=nome]')) == 'Granchio', 'salvato uno, la bozza c’è ancora'); await m.click('[data-bm2=testo]'); ok(await m.locator('[data-bls]').count() == 1, 'e i trovati anche'); await m.click('[data-bm2=zero]'); await m.click('[data-bs2="1"]'); await m.wait_for_timeout(400); d = (await leggi(m, 'quaderni/%s/meta/bestie' % k))['m']; ok(sorted(v['n'] for v in d.values()) == ['Granchio', 'Uno'] and [v for v in d.values() if v['n'] == 'Granchio'][0].get('im'), 'salvati tutti e due, il Granchio col suo volto', d)
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def trovati(ok):
    """Due mostri nella stessa pagina: rivisto il primo si torna all’elenco, dove aspetta il secondo."""
    async with Tavolo() as t:
        m = await t.master(); await scriba(t, m, [{'mostri': [BOZZA, dict(BOZZA, nome='La Guardiana muta')]}])
        await pannello(m, 'bes'); await m.locator('#bes button', has_text='Nuovo mostro').first.click(); await m.click('[data-bm2=testo]'); await m.fill('[data-u=testo]', 'due schede'); await m.click('[data-bg=testo]'); await m.wait_for_selector('[data-bls]'); await m.click('[data-bl="0"]'); await m.wait_for_timeout(300)
        await m.fill('[data-k=nome]', 'Il Guardiano sommerso'); await m.locator('#bes button', has_text='Salva').first.click(); await m.wait_for_timeout(400); ok('Il Guardiano sommerso' in await m.inner_text('#bes') and await m.locator('[data-bls]').count() == 1, 'salvato uno si torna agli altri', (await m.inner_text('#bes'))[-400:])
        await m.click('[data-bls]'); await m.wait_for_timeout(300); await m.locator('#bes [data-bz]').first.click(); await m.wait_for_timeout(300); await m.fill('#bes .mgq', 'guardian'); await m.wait_for_timeout(300); x = await m.inner_text('#bes'); ok('Il Guardiano sommerso' in x and 'La Guardiana muta' in x, 'e ci sono tutti e due', x[:400])
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def volti(ok):
    """Un mostro da un disegno: il suo volto nel bestiario, nello scontro sul tablet, e a richiesta al tavolo."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); s = await t.schermo(); m = await t.master(); k = await chiave(m); import base64; png = base64.b64decode(await m.evaluate(PNG % (900, 1300))); F = lambda n: {'name': n, 'mimeType': 'image/png', 'buffer': png}
        await scriba(t, m, [{'errore': 'una sedia'}, {'mostro': dict(BOZZA, nome='Rospo del Molo'), 'tattica': 'Aspetta.', 'inventato': []}])
        await pannello(m, 'bes'); await m.click('[data-bn]'); await m.click('[data-bm2=testo]'); await m.click('[data-bco=disegno]'); await m.click('[data-bg=ia]'); ok('immagine' in await m.inner_text('#bes [data-w]') and not t.chieste, 'senza immagine non parte')
        await m.set_input_files('#bes [data-file]', F('r.png')); await m.wait_for_selector('#bes .bzv'); await m.click('[data-bg=ia]'); await m.wait_for_timeout(700); ok('sedia' in await m.inner_text('#bes [data-w]'), 'se non è una creatura lo dice'); await m.click('[data-bg=ia]'); await m.wait_for_selector('[data-bs2]', timeout=5000)
        p = json.loads(t.chieste[1])['contents'][0]['parts']; ok('inlineData' in p[0] and 'quello dell’immagine' in p[1]['text'] and 'undefined' not in p[1]['text'], 'l’immagine arriva allo Scriba', p[1]['text'][:300]); ok(await m.locator('#bes .bzv img').count() == 1 and await m.is_checked('[data-k=vedi]'), 'ed è già il suo volto'); await m.click('[data-bs2="1"]'); await m.wait_for_timeout(500)
        b = (await leggi(m, 'quaderni/%s/meta/bestie' % k))['m']; x = [v for v in b.values() if v['n'] == 'Rospo del Molo'][0]; ok(x.get('im') and 'base64' not in json.dumps(b) and await leggi(m, 'quaderni/%s/meta/bi-%s' % (k, x['im'])), 'salvato a parte, l’elenco resta leggero'); ok(await m.evaluate("!!document.querySelector('#bes .ogim[src]')"), 'si vede nella sua scheda')
        ok(not await leggi(m, 'stato/volti'), 'finché non è in campo, al tavolo non c’è traccia'); await m.click('[data-bvt]'); await m.wait_for_timeout(400); o = await leggi(m, 'stato/png'); ok(o['on'] and o['t'] == 'Rospo del Molo' and o['img'].startswith('data:image/jpeg'), '«Mostra al tavolo»'); await m.click('[data-bvt]'); await m.wait_for_timeout(300); ok(not (await leggi(m, 'stato/png'))['on'], 'e si toglie')
        await m.click('[data-bc]'); await m.evaluate("window.__regia.campo('Bandito','np',11,12,1,null)"); await pannello(m, 'scontro'); await m.click('#via'); await m.wait_for_timeout(1200); v = await leggi(m, 'stato/volti'); ok(list(v['m']) == ['rospo-del-molo'] and len((await leggi(m, 'stato/volto-rospo-del-molo'))['img']) < 60000, 'in campo se ne pubblica uno piccolo', v)
        ok(await s.locator('#tl .vi').count() == 1 and await s.locator('#tl li.en').count() == 2, 'sul tablet il rospo ha il suo volto, il bandito la lettera')
        await n.evaluate("window.__eco.ACT.tab('scontro')"); await n.wait_for_timeout(700); ok(await n.locator('.ord i.vo').count() == 1 and 'data:image' in await n.evaluate("getComputedStyle(document.querySelector('.ord i.vo')).backgroundImage"), 'e anche sul telefono, nell’ordine dei turni')
        # nascosto: sparisce dal tablet; eliminato: sparisce anche dal quaderno
        await pannello(m, 'bes'); await m.evaluate("()=>{if(!document.querySelector('#bes [data-be]'))document.querySelector('#bes [data-bo^=mio]').click()}"); await m.click('[data-be]'); await m.wait_for_selector('[data-k=vedi]'); await m.uncheck('[data-k=vedi]'); await m.click('[data-bs2="1"]'); await m.wait_for_timeout(300); await pannello(m, 'scontro'); await m.wait_for_timeout(500); ok(await s.locator('#tl .vi').count() == 0 and (await leggi(m, 'quaderni/%s/meta/bi-%s' % (k, x['im']))), 'se non vuoi, sul tablet non si vede')
        await pannello(m, 'bes'); await m.evaluate("()=>{if(!document.querySelector('#bes [data-bd]'))document.querySelector('#bes [data-bo^=mio]').click()}"); await m.click('[data-bd]'); await m.click('[data-bd]'); await m.wait_for_timeout(300); ok(not await leggi(m, 'quaderni/%s/meta/bi-%s' % (k, x['im'])), 'eliminato il mostro, non resta niente')
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def regole(ok):
    """Una regola della casa: prima solo del master, poi di tutti, poi di nuovo sua."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); k = await chiave(m); await scriba(t, m, [{'nome': 'Bere una pozione', 'breve': 'Berla tu è un’azione bonus.', 'testo': '• Darla a un altro resta un’azione.\n• Con un’azione intera recuperi il massimo.', 'inventato': []}])
        await pannello(m, 'reg'); await m.click('[data-rn]'); await m.fill('[data-k=n]', 'Bere una pozione'); await m.click('[data-rs]'); await m.wait_for_timeout(500); ok('azione bonus' in await m.input_value('[data-k=b]') and 'massimo' in await m.input_value('[data-k=x]'), 'lo Scriba la mette in ordine')
        await m.click('[data-ro="0"]'); await m.wait_for_timeout(300); ok(len((await leggi(m, 'quaderni/%s/meta/regole' % k))['l']) == 1 and not ((await leggi(m, 'stato/regole')) or {}).get('r') and 'La vedi solo tu' in await m.inner_text('#reg'), 'salvata per sé non esce dal quaderno')
        async def lente(): 
            await n.bring_to_front(); await n.evaluate("window.__eco.ACT.find()"); await n.wait_for_timeout(500); await n.fill('#find input', 'pozione'); await n.wait_for_timeout(200); r = await n.inner_text('#find .fr'); await n.evaluate("window.__eco.ACT.findx()"); await n.wait_for_timeout(500); return r
        ok('Regola della casa' not in await lente(), 'i giocatori non la vedono'); await m.bring_to_front(); await m.click('[data-rc]'); await m.wait_for_timeout(400); p = (await leggi(m, 'stato/regole'))['r']; ok(len(p) == 1 and (await leggi(m, 'quaderni/%s/meta/regole' % k))['l'] == [], 'condivisa sta solo nel documento di tutti', p)
        ok('Regola della casa' in await lente(), 'con la lente i giocatori la trovano'); await n.evaluate("window.__eco.ACT.rego('casa:%s')" % p[0]['id']); await n.wait_for_timeout(500); f = await n.inner_text('#fg'); ok('Bere una pozione' in f and 'massimo' in f and 'scritta il master' in f and 'System Reference' not in f, 'si legge per intero, e dice di chi è', f[:200]); await n.keyboard.press('Escape'); await n.wait_for_timeout(500)
        await n.evaluate("window.__eco.ACT.diario('bib')"); await n.wait_for_timeout(900); ok('Regole della casa' in await n.inner_text('#dia') and 'azione bonus' in await n.inner_text('#dia'), 'sta anche nel Diario, alla voce Manuale', (await n.inner_text('#dia'))[:200], await n.evaluate("document.querySelector('#dia').hidden+' '+document.querySelector('#dia .dwi').innerHTML.slice(0,200)"))
        await m.bring_to_front(); await m.click('[data-rv]'); await m.wait_for_timeout(300); ok(any('Regola della casa' in (v.get('titolo') or '') for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/messaggi/' in z), 'il master può avvisare con un messaggio')
        await m.click('[data-rc]'); await m.wait_for_timeout(500); await n.bring_to_front(); ok('Regole della casa' not in await n.inner_text('#dia'), 'nascosta sparisce subito dai telefoni'); await m.bring_to_front(); await m.click('[data-rd]'); await m.click('[data-rd]'); await m.wait_for_timeout(250); ok((await leggi(m, 'quaderni/%s/meta/regole' % k))['l'] == [], 'e si elimina in due tocchi'); await m.click('#reg [data-rg=""]'); ok(await m.locator('#reg .mgr').count() > 60, 'le regole ufficiali sono sempre lì')
        ok(not t.errs, 'nessun errore', t.errs[:4])


async def mercanti(ok):
    """Chi vende per strada: ogni mestiere ha merce, viaggio e insegna sua."""
    async with Tavolo() as t:
        m = await t.master(); await pannello(m, 'gen'); await m.click('[data-gt=nego]'); await m.wait_for_selector('[data-nf=l]'); await m.select_option('[data-nf=l]', 'strada'); await m.wait_for_timeout(200)
        tp = await m.evaluate("[...document.querySelector('[data-nf=t]').options].map(o=>o.value)"); ok(len(tp) == 12 and 'carovana' in tp, 'undici mestieri di strada, carovana compresa', tp); ko = []
        for x in tp[1:]:
            await m.select_option('[data-nf=t]', x)
            for _ in range(5):
                await m.click('[data-nn]'); g = await m.locator('.gni.nz').count(); s = await m.inner_text('.gnp')
                if g < 4 or 'Viaggia' not in s or 'undefined' in s or ('chiatta' in s and 'piazza' in s): ko.append((x, g, s[:80]))
        ok(not ko, 'cinque giri per ognuno: merce e viaggio sempre sensati', ko[:3]); await m.click('[data-nm]'); await m.wait_for_timeout(300); ms = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/messaggi/' in z]; ok(ms and ms[-1]['testo'].startswith('Carovana. Vende '), 'la merce si fa vedere a tutti', ms[-1]['testo'][:60] if ms else '')
        await m.click('[data-nc]'); await m.wait_for_timeout(300); cx = [v for z, v in (await m.evaluate('window.__MOCK.store')).items() if '/codex/' in z]; ok(cx and cx[-1]['f'].get('dove'), 'nel Codex resta scritto come viaggia', cx[-1] if cx else ''); await m.select_option('[data-nf=l]', 'citta'); await m.wait_for_timeout(150); ok('carovana' not in await m.evaluate("[...document.querySelector('[data-nf=t]').options].map(o=>o.value).join()"), 'in città le carovane non sono negozi'); ok(not t.errs, 'nessun errore', t.errs[:4])


async def anteprima(ok):
    """La casellina del master mostra il tablet, e non lo disturba."""
    now = 1798000000000
    async with Tavolo(store={'stato/scena': {'t': 'Il molo', 's': 'Dorea, notte', 'at': now}, 'sessioni/s1': {'n': 1, 'titolo': 'La strada', 'riassunto': 'Pioveva.', 'dt': '2026-01-02', 'at': 5}}) as t:
        m = await t.master(); await m.keyboard.press('v'); await m.wait_for_timeout(1800); fr = [f for f in m.frames if 'vista=1' in f.url]; ok(len(fr) == 1 and 'non risponde' in await m.inner_text('#vst'), 'la V la apre, e senza tablet lo dice'); fr = fr[0]; ok(await fr.inner_text('#where b') == 'Il molo' and await fr.evaluate("document.querySelector('#start').hidden"), 'mostra quello che mostrerebbe')
        s = await t.pagina('tablet', 'schermo.html', 1000, 700); await s.wait_for_timeout(1500); await m.bring_to_front(); await m.wait_for_timeout(500); ok('schermata d’inizio' in await m.inner_text('#vst') and not await fr.evaluate("document.querySelector('#start').hidden"), 'se il tablet è sulla schermata d’inizio si vede quella'); z = await m.evaluate("(()=>{const i=document.querySelector('#vst iframe'),b=document.querySelector('.vsb').getBoundingClientRect();return [i.style.width,Math.round(b.width/b.height*100)]})()"); ok(z == ['1000px', 142], 'con le sue proporzioni', z)
        await s.evaluate("document.querySelector('#go').click()"); await s.wait_for_timeout(1600); ok('riassunto' in await m.inner_text('#vst .vsh') and 'Pioveva' in await fr.inner_text('#recap'), 'poi il riassunto'); await s.evaluate("document.querySelector('#recgo').click()"); await s.wait_for_timeout(1600)
        await scrivi(s, 'scontro/stato', {'on': True, 'round': 2, 'turn': 0, 'at': now, 'order': [{'id': 'pg:nerian', 'n': 'Nerian', 'ini': 18}, {'id': 'np:1', 'n': 'Ratto', 'ini': 4, 'st': 'ok'}]}); await m.wait_for_timeout(700); ok(await fr.inner_text('#tl .rd') == 'Round 2' and (await m.inner_text('#vst .vsh span')).strip() == 'in diretta', 'e lo scontro, in diretta')
        ok(await fr.evaluate('window.__MOCK.writes') == 0, 'l’anteprima non scrive mai niente', await fr.evaluate('window.__MOCK.writes')); ok(await fr.evaluate("!document.querySelector('audio')&&!window.__reg"), 'non suona e non registra'); r0 = await m.evaluate("document.querySelector('#vst').offsetWidth"); await m.click('#vst [data-g]'); ok(await m.evaluate("document.querySelector('#vst').offsetWidth") > r0 + 150, 'si ingrandisce')
        b = await m.locator('#vst .vsh b').bounding_box(); await m.mouse.move(b['x'] + 5, b['y'] + 8); await m.mouse.down(); await m.mouse.move(400, 200, steps=4); await m.mouse.up(); x = await m.evaluate("document.querySelector('#vst').getBoundingClientRect().left"); ok(x < 480, 'si sposta trascinandola', x); await m.click('#vst [data-x]'); ok(not [f for f in m.frames if 'vista=1' in f.url], 'chiusa non resta niente acceso'); ok(not t.errs, 'nessun errore', t.errs[:4])


PROVE = [formato, mostro, capo, oggetti, immagini, strade, trovati, volti, regole, mercanti, anteprima]
