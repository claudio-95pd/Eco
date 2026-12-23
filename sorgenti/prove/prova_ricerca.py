"""Le regole in breve e le ricerche: quella del master dappertutto (Ctrl K) e quella nella scheda dei giocatori."""
import re
from base import *
from prova_scontro import negozio, apri, metti, SITO
from prova_generatore import comando

CX = {'codex/v1': {'c': 'luoghi', 't': 'Molo delle Lanterne', 'al': ['il molo'], 'x': 'Qui si vende il pesce affumicato.', 'at': 1}, 'inventario/a1': {'o': 'johan', 'n': 'Bussola del lago', 'q': 1, 'd': 'Indica sempre il lago.', 'vis': 'g', 'by': 'm', 'at': 1, 'c': 1},
      'sessioni/s1': {'n': 1, 'titolo': 'La notte del faro', 'riassunto': 'Il guardiano aveva un tamburo.', 'dt': '2026-12-01', 'at': 1}}


async def regole(ok):
    """Lo schermo del master: ogni regola ha la sua riga, le tabelle tornano, si cerca anche con parole del tavolo."""
    async with Tavolo() as t:
        m = await t.master(); await m.bring_to_front(); await comando(m, 'reg', '#reg .mgr'); await m.wait_for_timeout(300)
        D = await m.evaluate("(async()=>{const v=document.querySelector('link[rel=modulepreload]').href.split('v=')[1],R=await import(new URL('regole.js?v='+v,location.href));return R.REGOLE.map(r=>({n:r.n,c:r.c,b:r.b,x:r.x||[],tb:r.tb||[],a:r.a}))})()")
        ok(len(D) >= 45 and len({r['n'] for r in D}) == len(D), 'una cinquantina di regole, ognuna una volta', len(D)); ok(not [r['n'] for r in D if not 10 < len(r['b']) < 175 or r['b'][-1] not in '.)' or not r['a']], 'ognuna sta in una riga', [(r['n'], len(r['b'])) for r in D if not 10 < len(r['b']) < 175 or r['b'][-1] not in '.)' or not r['a']])
        ok(not [r['n'] for r in D for tb in r['tb'] if not tb['r'] or any(len(c) != len(tb['h']) for c in tb['r'])], 'tabelle intere', [r['n'] for r in D for tb in r['tb'] if not tb['r'] or any(len(c) != len(tb['h']) for c in tb['r'])]); T = ' '.join(r['b'] + ' '.join(r['x']) for r in D); ok("'" not in T and not re.search(r'  |undefined', T), 'apostrofi e spazi a posto')
        k = await m.evaluate("[...document.querySelectorAll('#reg .mgr b')].map(b=>b.textContent)"); ok(len(k) == len(D) + 14 and 'Paralizzato' in k, 'ci sono anche le quattordici condizioni', len(k))
        for q, w in (('copertura', 'Copertura'), ('annegare', 'Soffocare'), ('scassinare', 'Porte e serrature'), ('taverna', 'Mangiare e dormire'), ('critici', 'Colpo critico'), ('sfinimento', 'Indebolimento'), ('sorpresi', 'Iniziativa e sorpresa')):
            await m.fill('#reg .mgq', q); await m.wait_for_timeout(60); r = await m.evaluate("(b=>b?b.textContent:'')(document.querySelector('#reg .mgr b'))"); ok(r == w, '«%s» trova %s' % (q, w), r)
        await m.fill('#reg .mgq', 'copertura'); await m.wait_for_timeout(60); ok('+5' in await m.inner_text('#reg .rgc'), 'col nome giusto è già aperta'); ok(await m.evaluate("(c=>c.scrollWidth-c.clientWidth)(document.querySelector('#cass'))") <= 1, 'niente esce di lato')
    ok(not t.errs, 'nessun errore', t.errs)


async def dappertutto(ok):
    """Ctrl K: una ricerca sola. La risposta si legge lì, Invio porta al posto giusto, i segreti restano sullo schermo del master."""
    async with Tavolo(store=CX) as t:
        m = await t.master(); await m.bring_to_front(); await m.wait_for_timeout(500); await m.keyboard.press('Control+k'); await m.wait_for_selector('#crc input', state='visible'); await m.wait_for_timeout(900); ok(await m.evaluate("document.activeElement===document.querySelector('#crc input')"), 'si può scrivere subito')
        async def q(x): await m.fill('#crc input', x); await m.wait_for_timeout(130); return await m.evaluate("[...document.querySelectorAll('.crr')].map(b=>[b.querySelector('b').textContent,b.querySelector('i').textContent.split(' · ')[0]])")
        for x, w in (('copertura', ['Copertura', 'Regola']), ('palla di fuoco', ['Palla di fuoco', 'Incantesimo']), ('lingua di fiamme', ['Lingua di fiamme', 'Oggetto']), ('orsogufo', ['Orsogufo', 'Mostro']), ('molo delle lanterne', ['Molo delle Lanterne', 'Codex']), ('il molo', ['Molo delle Lanterne', 'Codex']), ('bussola del lago', ['Bussola del lago', 'Inventario']), ('notte del faro', ['La notte del faro', 'Sessione']), ('falò', ['Falò', 'Comando']), ('fireball', ['Palla di fuoco', 'Incantesimo']), ('mappa', ['Mappa', 'Pagina'])):
            r = await q(x); ok(r[:1] == [w], '«%s» → %s' % (x, w[0]), r[:3])
        ok(any(r == ['La notte del faro', 'Cronache'] or r[0] == 'La notte del faro' for r in await q('tamburo')), 'una parola di una cronaca', await q('tamburo')); ok(await q('zzzzq') == [], 'se non c’è non inventa')
        await q('orsogufo'); tx = await m.inner_text('.cra'); ok('1d10+5' in tx and 'CA' in tx and '59' in tx, 'il mostro si legge lì', tx[:120]); await m.keyboard.press('Enter'); await m.wait_for_timeout(500); ok(not await m.is_visible('#crc') and await m.input_value('[data-f=nn]') == 'Orsogufo' and await m.input_value('[data-f=np]') == '59', 'Invio lo sceglie per lo scontro')
        await m.keyboard.press('Control+k'); await m.wait_for_timeout(200); r = await m.evaluate("[...document.querySelectorAll('.crr b')].map(b=>b.textContent)"); ok(r[:1] == ['Orsogufo'], 'ricorda gli ultimi aperti', r); await q('fuoco'); s0 = await m.inner_text('.crr[aria-selected=true] b'); await m.keyboard.press('ArrowDown'); s1 = await m.inner_text('.crr[aria-selected=true] b'); ok(s0 != s1, 'le frecce scorrono', s0, s1)
        await q('molo delle lanterne'); await m.keyboard.press('Enter'); await m.wait_for_timeout(500); ok('codex' in await m.evaluate('location.hash') and await m.is_visible('#p-codex'), 'una voce porta nel Codex'); await m.keyboard.press('Escape'); await m.evaluate('document.activeElement.blur()'); await m.keyboard.press('/'); await m.wait_for_timeout(200); ok(await m.is_visible('#crc'), 'anche il tasto / la apre')
        await q('riposo lungo'); await m.keyboard.press('Enter'); await m.wait_for_timeout(400); ok(await m.is_visible('#reg') and 'Dadi Vita' in await m.inner_text('#reg .rgc'), 'una regola apre il suo pannello'); await m.click('#crcb'); await m.wait_for_timeout(150); await m.keyboard.press('Escape'); ok(not await m.is_visible('#crc') and await m.is_visible('#reg'), 'Esc chiude solo la ricerca')
        await m.set_viewport_size({'width': 390, 'height': 800}); await m.click('#crcb'); await q('cadere'); await m.click('.crr >> nth=0'); await m.wait_for_timeout(100); ok('1d6' in await m.inner_text('.cra') and not await m.is_visible('.crl'), 'sul telefono la risposta prende tutto lo schermo'); await m.keyboard.press('Escape'); ok(await m.is_visible('.crl'), 'e indietro ci sono i risultati'); ok(await m.evaluate('document.documentElement.scrollWidth') <= 390, 'niente di lato')
    ok(not t.errs, 'nessun errore', t.errs)


async def scheda(ok):
    """La lente della scheda: condizioni e regole si aprono davvero."""
    async with Tavolo() as t:
        for k in ('nerian', 'coco'):
            n = await t.scheda(k); await n.bring_to_front(); await n.click('[data-a=find] >> visible=true'); await n.wait_for_selector('.fq', timeout=5000); await n.fill('#find input', 'accecato'); await n.wait_for_timeout(150); await n.click('.fi.fc'); await n.wait_for_timeout(500); ok('Fallisci le prove' in await n.inner_text('body') and not await n.is_visible('#find'), k + ': una condizione si legge'); await n.wait_for_timeout(300)
            await n.click('[data-a=find] >> visible=true'); await n.fill('#find input', 'soffoc'); await n.wait_for_timeout(150); r = await n.inner_text('.fi >> nth=0'); ok('Soffocare' in r and 'Regola' in r, k + ': trova la regola', r); await n.click('.fi >> nth=0'); await n.wait_for_timeout(600); ok('modificatore di Costituzione' in await n.inner_text('#fg') and await n.is_visible('#fg'), k + ': e la apre'); await n.keyboard.press('Escape'); await n.wait_for_timeout(500); ok(not await n.is_visible('#fg'), k + ': Esc la chiude')
            await n.click('[data-a=find] >> visible=true'); await n.click('.fq button >> nth=1'); await n.wait_for_timeout(500); ok('Tre quarti' in await n.inner_text('#fg'), k + ': dai suggerimenti'); await n.click('#fg .fgc'); await n.wait_for_timeout(400)
    ok(not t.errs, 'nessun errore', t.errs)


async def diario(ok):
    """La lente della scheda trova anche quello che sta nel diario, e il tasto Indietro torna alla scheda."""
    now = 1766400000000
    ST = {'codex/v1': {'t': 'Molo delle Lanterne', 'c': 'luoghi', 'al': ['Pontile vecchio'], 'g': '', 'x': 'Di notte ci si ferma solo chi non ha paura della [[Nebbia]].', 'rv': now, 'f': {}},
        'sessioni/s1': {'n': 1, 'titolo': 'La notte del faro', 'riassunto': 'Un tamburo suona sotto il lago.', 'at': now}, 'sessioni/s2': {'n': 2, 'titolo': 'Bozza segreta', 'riassunto': '', 'at': now},
        'inventario/a': {'o': 'comune', 'n': 'Bussola del lago', 'q': 1, 'd': 'Indica sempre la riva.', 'vis': 'g', 'by': 'm', 'at': now, 'c': now}, 'inventario/b': {'o': 'johan', 'n': 'Lettera nascosta', 'q': 1, 'd': '', 'vis': 'p', 'by': 'johan', 'at': now, 'c': now},
        'messaggi/m1': {'to': 'tutti', 'titolo': 'La Pentola di Rame', 'testo': 'Merce | Prezzo\nZuppa di trota | 6 rame', 'at': now}}
    ST['biblioteca/manuale'] = {'v': 1, 'n': 1}; ST['biblioteca/manuale-0'] = {'v': 1, 's': json.dumps([{'id': 'a1', 't': 'Il Consiglio dei Maghi', 'h': ['Luminaris'], 'x': 'Sette seggi, uno sempre vuoto.'}, {'id': 'a2', 't': 'Arkanite', 'h': ['Magia'], 'x': 'Un minerale azzurro.'}])}
    async with Tavolo(store=ST) as t:
        n = await t.scheda('nerian'); await n.bring_to_front(); await n.wait_for_timeout(900)
        async def q(x):
            if not await n.is_visible('#find'): await n.click('[data-a=find] >> visible=true'); await n.wait_for_timeout(250)
            await n.fill('#find input', x); await n.wait_for_timeout(180); return await n.evaluate("[...document.querySelectorAll('.fi')].map(b=>[b.querySelector('b').textContent,(b.querySelector('small')||{}).textContent||''])")
        for x, w in (('molo', ['Molo delle Lanterne', 'Codex · Luoghi']), ('pontile', ['Molo delle Lanterne', 'Codex · Luoghi']), ('tamburo', ['La notte del faro', 'Cronache · sessione 1']), ('trota', ['La Pentola di Rame', 'Messaggi']), ('bussola', ['Bussola del lago', 'Inventario · in comune'])):
            r = await q(x); ok(r[:1] == [w], '«%s» → %s' % (x, w[0]), r[:3])
        ok(not await q('bozza segreta') and not await q('lettera nascosta'), 'quello che il giocatore non può vedere non si trova')
        await q('pontile'); await n.click('.fi >> nth=0'); await n.wait_for_timeout(900); ok(await n.is_visible('#dia') and 'Molo delle Lanterne' in await n.inner_text('#dia h1') and not await n.is_visible('#find'), 'si apre la voce nel diario')
        for _ in range(4):
            if not await n.is_visible('#dia'): break
            await n.go_back(); await n.wait_for_timeout(300)
        ok(not await n.is_visible('#dia') and await n.is_visible('#main') and 'nerian' in n.url, 'Indietro torna alla scheda', n.url)
        r = await q('arkanite'); ok(r[-1:] == [['Arkanite', 'Magia']] and 'Nel manuale' in await n.inner_text('#find'), 'le pagine del manuale stanno in fondo', r); await n.click('.fi >> nth=-1'); await n.wait_for_timeout(900); ok('minerale azzurro' in await n.inner_text('#dia'), 'e si leggono'); await n.evaluate('window.__eco.ACT.dclose()'); await n.wait_for_timeout(500)
        await q('zzqx'); ok('Niente con' in await n.inner_text('#find'), 'se non c’è lo dice')
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [regole, dappertutto, scheda, diario]
