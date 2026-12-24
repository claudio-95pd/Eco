"""Nessuna modifica si perde in silenzio: rete che cade, pagina che si chiude, scritture rifiutate, letture interrotte. E il controllo prima di giocare."""
import json
from base import *
from prova_creare import chiave, scriba, pannello

VOCE = {'codex/v1': {'t': 'Dorea', 'c': 'luoghi', 'x': 'La cittadina sul lago.', 'rv': 1, 'f': {}}, 'sessioni/s1': {'n': 1, 'titolo': 'La strada', 'at': 1}}
CADE = "()=>{const M=window.__MOCK;M.offline=true;M.ls.slice().forEach(l=>{if(l.meta&&l.ref.path.endsWith('/pg'))l.cb({docs:[],size:0,metadata:{fromCache:true,hasPendingWrites:false},docChanges:()=>[]})})}"
spia = lambda m: m.inner_text('#net')


async def rete(ok):
    """Cade la rete mentre il master scrive nel Codex, e poi chiude la pagina: alla riapertura ritrova tutto."""
    async with Tavolo(store=dict(VOCE)) as t:
        n = await t.scheda('nerian'); m = await t.master(); m.on('dialog', lambda d: asyncio.ensure_future(d.accept()))
        ok(await spia(m) == 'in linea', 'in linea'); await m.evaluate(CADE); await m.wait_for_timeout(100); ok('non risponde' in await spia(m), 'se la rete cade lo dice', await spia(m))
        await m.evaluate("location.hash='codex/v1'"); await m.wait_for_timeout(500); await m.locator('#p-codex textarea').first.fill('Scritta senza rete.'); await m.wait_for_timeout(3000); ok('1 da salvare' in await spia(m), 'e conta quello che aspetta', await spia(m))
        await m.click('#net'); await m.wait_for_timeout(150); ok('Codex «Dorea»' in await m.inner_text('#gua'), 'si vede che cosa aspetta')
        ok(await m.evaluate("(()=>{const e=new Event('beforeunload',{cancelable:true});dispatchEvent(e);return e.defaultPrevented})()"), 'chiudendo, il browser avvisa')
        await m.reload(); await m.wait_for_selector('#gua:not([hidden])', timeout=9000); x = await m.inner_text('#gua'); ok('Rimaste indietro' in x and 'Codex «Dorea»' in x, 'alla riapertura lo ripropone', x)
        ok((await leggi(m, 'codex/v1'))['x'] == 'La cittadina sul lago.', 'e fino ad allora non tocca niente'); await m.click('[data-g=rimanda]'); await m.wait_for_timeout(500); ok((await leggi(n, 'codex/v1'))['x'] == 'Scritta senza rete.', 'rimandata: arriva a tutti'); ok(await spia(m) == 'in linea' and await m.is_hidden('#gua'), 'e la spia torna verde', await spia(m))
        await m.reload(); await m.wait_for_timeout(3200); ok(await spia(m) == 'in linea' and await m.is_hidden('#gua'), 'non la ripropone due volte')
        ok(not t.errs, 'nessun errore', t.errs[:3])


async def cambiata(ok):
    """Rimasta indietro, ma nel frattempo qualcun altro ha cambiato lo stesso documento: non si sovrascrive da sola. E quella già arrivata non si ripropone."""
    async with Tavolo(store=dict(VOCE)) as t:
        n = await t.scheda('nerian'); await scrivi(n, 'codex/v9', {'t': 'Molo', 'c': 'luoghi', 'x': 'Com’era.', 'rv': 1, 'f': {}}); m = await t.master(); m.on('dialog', lambda d: asyncio.ensure_future(d.accept())); await m.evaluate(CADE)
        await m.evaluate("location.hash='codex/v9'"); await m.wait_for_timeout(400); await m.locator('#p-codex textarea').first.fill('Versione vecchia.'); await m.wait_for_timeout(2600)
        await scrivi(n, 'codex/v9', {'t': 'Molo', 'c': 'luoghi', 'x': 'Versione nuova.', 'rv': await n.evaluate('Date.now()') + 60000, 'f': {}}); await m.reload(); await m.wait_for_selector('#gua:not([hidden])', timeout=9000)
        ok('cambiata di nuovo' in await m.inner_text('#gua') and not await m.is_checked('[data-gi="0"]'), 'cambiata dopo: lo dice e non la sceglie'); await m.click('[data-g=rimanda]'); await m.wait_for_timeout(400); ok((await leggi(m, 'codex/v9'))['x'] == 'Versione nuova.', 'resta quella nuova')
        await m.evaluate(CADE); await m.evaluate("location.hash='codex/v9'"); await m.wait_for_timeout(400); await m.locator('#p-codex textarea').first.fill('Uguale.'); await m.wait_for_timeout(2600); o = await leggi(m, 'codex/v9'); await scrivi(n, 'codex/v9', o); await m.reload(); await m.wait_for_timeout(3600)
        ok(await m.is_hidden('#gua') and await spia(m) == 'in linea', 'se era arrivata lo stesso non disturba', await spia(m)); ok(not t.errs, 'nessun errore', t.errs[:3])


async def rifiutata(ok):
    """Il tavolo rifiuta una scrittura, o chiude una lettura."""
    async with Tavolo(store=dict(VOCE)) as t:
        m = await t.master(); 
        r = await m.evaluate(r"""async()=>{const {sorveglia,rifiutate,riprova}=await import(performance.getEntriesByType('resource').map(r=>r.name).find(n=>/guardia\.js/.test(n)));let no=true,ascolti=0,visti=0;
          const F={doc:(d,...p)=>({path:p.join('/')}),setDoc:()=>no?Promise.reject(Object.assign(new Error('Missing or insufficient permissions.'),{code:'permission-denied'})):Promise.resolve(),deleteDoc:()=>Promise.resolve(),onSnapshot:(r,ok,ko)=>{ascolti++;const n=ascolti;setTimeout(()=>n===1?ko(Object.assign(new Error('x'),{code:'unavailable'})):ok({n}),5);return ()=>{}}};
          const W=sorveglia(F,{db:{},table:'tt'});let preso='';await W.setDoc({path:'tavoli/tt/codex/a'},{t:'Molo'}).catch(e=>{preso=e.code});await new Promise(r=>setTimeout(r,20));const a=rifiutate().length;no=false;riprova();await new Promise(r=>setTimeout(r,30));const b=rifiutate().length;
          let err=0;const via=W.onSnapshot({path:'tavoli/tt/codex/b'},()=>{visti++},()=>{err++});await new Promise(r=>setTimeout(r,3300));via();return {preso,a,b,ascolti,visti,err}}""")
        ok(r['preso'] == 'permission-denied' and r['a'] == 1 and r['b'] == 0, 'una scrittura rifiutata si tiene e si può riprovare', r); ok(r['ascolti'] == 2 and r['visti'] == 1 and r['err'] == 1, 'una lettura interrotta si riattacca da sola', r)
        L = await m.evaluate("JSON.parse(localStorage.getItem('eco-errori'))"); ok(any('Codex «Molo»' in x['m'] for x in L) and not any('tt' in x['w'] for x in L), 'e resta annotata, senza il codice del tavolo', L)
        await m.evaluate("setTimeout(()=>{throw new Error('guasto di prova')},0)"); await m.wait_for_timeout(100); ok(any('guasto di prova' in x['m'] for x in await m.evaluate("JSON.parse(localStorage.getItem('eco-errori'))")), 'anche gli errori della pagina'); t.errs = [e for e in t.errs if 'guasto di prova' not in e]
        ok(not t.errs, 'nessun errore', t.errs[:3])


async def controllo(ok):
    """Il controllo prima di giocare: prova ogni cosa e prepara il resoconto, senza segreti dentro."""
    async with Tavolo(store=dict(VOCE)) as t:
        n = await t.scheda('nerian'); s = await t.schermo(); m = await t.master(); await m.evaluate("localStorage.removeItem('eco-errori')"); await scriba(t, m, [{'ok': True}]); k = await chiave(m)
        await pannello(m, 'lnk'); await m.click('#ping'); await m.wait_for_function("!document.querySelector('.ctr .cr[data-s=wait]')", timeout=15000); R = await m.evaluate("Object.fromEntries([...document.querySelectorAll('.ctr .cr')].map(e=>[e.querySelector('b').textContent,[e.dataset.s,e.querySelector('span').textContent]]))")
        ok(R['Il tavolo'][0] == 'ok' and R['Salvataggi'][0] == 'ok' and R['Tablet'][0] == 'ok', 'tavolo, salvataggi, tablet', R); ok(R['Telefoni'][0] == 'mid' and 'Nerian' in R['Telefoni'][1] and 'Coco' in R['Telefoni'][1], 'chi c’è e chi manca', R['Telefoni']); ok(R['Lo Scriba'][0] == 'ok' and 'Gemini' in R['Lo Scriba'][1] and len(t.chieste) == 1, 'lo Scriba è provato davvero', R['Lo Scriba']); ok(R['Trascrizione'][0] == 'ok' and 'Gemini' in R['Trascrizione'][1], 'la trascrizione', R['Trascrizione'])
        await t.c.grant_permissions(['clipboard-read', 'clipboard-write']); await m.bring_to_front(); await m.click('[data-ctc]'); await m.wait_for_timeout(200); x = await m.evaluate('navigator.clipboard.readText()'); ok('CONTROLLO' in x and 'Tablet: ' in x and CODE not in x and k not in x and 'chiave-finta' not in x and PAROLA not in x, 'il resoconto si copia e non contiene codice, parola o chiavi', x)
        await m.keyboard.press('Escape'); await m.click('#net'); await m.click('[data-g=controllo]'); await m.wait_for_timeout(300); ok(await m.is_visible('#ping'), 'ci si arriva anche dalla spia')
        ok(not t.errs, 'nessun errore', t.errs[:3])


PROVE = [rete, cambiata, rifiutata, controllo]
