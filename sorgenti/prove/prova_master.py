"""La pagina del master e quello che arriva a telefoni e tablet: Codex, documenti, sessioni, clessidra, indovinelli, inventario, copie."""
from base import *
import base64, struct, zlib


def png(w=64, h=64, c=(200, 160, 90)):
    riga = b'\0' + bytes(c) * w; d = zlib.compress(riga * h)
    p = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b))
    return b'\x89PNG\r\n\x1a\n' + p(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + p(b'IDAT', d) + p(b'IEND', b'')


async def negozio(p): return {k[len(D):]: v for k, v in await p.evaluate('Object.entries(__MOCK.store)')}
pubblico = lambda st: {k: v for k, v in st.items() if not k.startswith('quaderni/')}


async def codex(ok):
    """Riquadri nascosti e segreti: niente finisce nei dati pubblici finché non viene svelato."""
    async with Tavolo() as t:
        m = await t.master('codex'); n = await t.scheda('nerian'); await m.bring_to_front()
        await m.click('#cxnew'); await m.wait_for_timeout(400); await m.fill('#cxe .tt', 'Il ratto gigante'); await m.select_option('#cxe .ca', 'mostri'); await m.wait_for_timeout(600)
        await m.fill('#cxe .tx', 'Grande come un cane.'); await m.fill('#cxe .cxtpl [data-k=comp]', 'Attacca in branco.'); await m.fill('#cxe .cxtpl [data-k=deb]', 'MARCA-FUOCO'); await m.wait_for_timeout(1000)
        await m.fill('#cxe .sx', 'MARCA-SEGRETA'); await m.wait_for_timeout(900)
        await m.click('#cxe [data-fh=deb]'); await m.wait_for_timeout(500); await m.click('#cxe .cxsv'); await m.wait_for_timeout(800)
        st = pubblico(await negozio(m)); pub = [v for k, v in st.items() if k.startswith('codex/')]
        ok(len(pub) == 1 and pub[0]['f'] == {'comp': 'Attacca in branco.'}, 'la voce svelata ha solo i riquadri visibili', pub)
        ok('MARCA' not in json.dumps(st), 'riquadro nascosto e segreti non escono dal quaderno')
        await m.click('#cxe [data-fh=deb]'); await m.wait_for_timeout(700); st = pubblico(await negozio(m))
        ok('MARCA-FUOCO' in json.dumps(st) and 'MARCA-SEGRETA' not in json.dumps(st), '«Svela» pubblica quel riquadro e basta')
        await n.evaluate("window.__eco.ACT.diario('codex')"); await n.wait_for_timeout(700); x = await n.evaluate("document.querySelector('#dia').innerText")
        ok('Il ratto gigante' in x and 'nuove informazioni' in x.lower() or 'Il ratto gigante' in x, 'il giocatore trova la voce nel suo Codex')
    ok(not t.errs, 'nessun errore', t.errs)


async def documenti(ok):
    """Una lettera riservata: cifrata per i dispositivi del destinatario, gli altri non la leggono finché non viene mostrata."""
    async with Tavolo() as t:
        m = await t.master(); j = await t.scheda('johan'); s = await t.scheda('shamat'); tb = await t.schermo(); await m.bring_to_front()
        await m.click('.rbar [data-p=msg]'); await m.click('[data-pm=doc]')
        for p in ('shamat', 'coco', 'nerian'):
            if await m.evaluate("p=>{const b=document.querySelector('[data-dto='+p+']');return b&&b.classList.contains('on')}", p): await m.click('[data-dto=%s]' % p)
        if not await m.evaluate("document.querySelector('[data-dto=johan]').classList.contains('on')"): await m.click('[data-dto=johan]')
        await m.fill('[data-f=dt]', 'Al cavaliere'); await m.fill('[data-f=dx]', 'MARCA-LETTERA: ti aspetto alla torre.'); await m.click('#dgo'); await m.wait_for_timeout(1200)
        ok('MARCA-LETTERA' not in json.dumps(pubblico(await negozio(m))), 'il testo riservato viaggia cifrato')
        ok('Al cavaliere' in await j.evaluate("document.querySelector('#tv').innerText"), 'il destinatario riceve l’avviso')
        ok('Al cavaliere' not in await s.evaluate("document.querySelector('#tv').innerText"), 'gli altri no')
    ok(not t.errs, 'nessun errore', t.errs)


async def sessioni(ok):
    S = {'sessioni/s1': {'n': 1, 'titolo': 'Prologo', 'riassunto': 'x', 'dm': '', 'dt': '2026-12-16', 'at': 1}, 'sessioni/s2': {'n': 2, 'titolo': 'Sessione 2', 'riassunto': '', 'dm': '', 'dt': '2026-11-22', 'at': 1}}
    async with Tavolo(store=S) as t:
        m = await t.master('sessioni'); ord_ = "[...document.querySelectorAll('#slist .ss')].map(a=>a.dataset.id).join()"
        ok(await m.evaluate(ord_) == 's2,s1', 'ordine di partenza'); await m.click('#sord'); await m.wait_for_timeout(300); ok(await m.evaluate(ord_) == 's1,s2', '«Metti in ordine di data»')
        # si scrive mentre un salvataggio è in viaggio, e si chiude subito dopo
        a = '#slist [data-id=s1] '
        if await m.evaluate("document.querySelector('#slist [data-id=s1]').classList.contains('closed')"): await m.click(a + '.tg2')
        await m.evaluate('__MOCK.lag=900'); await m.fill(a + '.rs', 'Prima frase.'); await m.wait_for_timeout(900); await m.focus(a + '.rs'); await m.keyboard.press('End'); await m.keyboard.type(' Seconda frase.'); await m.evaluate("document.activeElement.blur()")
        await m.wait_for_timeout(2600); ok((await leggi(m, 'sessioni/s1'))['riassunto'] == 'Prima frase. Seconda frase.', 'quello che si scrive durante un salvataggio non si perde', await leggi(m, 'sessioni/s1'))
        await m.fill(a + '.rs', 'Ultima versione.'); await m.evaluate("dispatchEvent(new Event('pagehide'))"); await m.wait_for_timeout(60)
        ok((await leggi(m, 'sessioni/s1'))['riassunto'] == 'Ultima versione.', 'chiudendo la finestra si salva subito')
        ok((await leggi(m, 'sessioni/s1'))['n'] == 2, 'salvare il testo non tocca l’ordine')
    ok(not t.errs, 'nessun errore', t.errs)


async def clessidra(ok):
    AV = "(()=>{const n=Date.now.bind(Date);Date.now=()=>n()+47000})();"
    async with Tavolo() as t:
        m = await t.master(); tb = await t.schermo(init=AV); await m.bring_to_front()
        await m.click('.rbar [data-p=cles]'); await m.fill('[data-f=clm]', '0'); await m.fill('[data-f=cls]', '6'); await m.click('#clgo'); await m.wait_for_timeout(1500)
        y = "(s=>+document.querySelector(s+' .ts').getAttribute('d').match(/L0 ([\\d.]+)/)[1])"
        a, b = await m.evaluate(y + "('.clmini')"), await tb.evaluate(y + "('#cles')"); ok(abs(a - b) < 1.5, 'sabbia in pari anche con l’orologio del tablet sballato', a, b)
        ok('Clessidra · 0:0' in await m.evaluate("document.querySelector('.rbar [data-p=cles]').textContent"), 'il tempo sta sul tasto del master')
        ok(not await tb.evaluate("/\\d/.test(document.querySelector('#cles').textContent)"), 'sul tablet niente numeri')
        await m.wait_for_timeout(5600); ok(await tb.evaluate("document.querySelector('#cles .cg').classList.contains('done')"), 'alla fine la clessidra è vuota e suona')
    ok(not t.errs, 'nessun errore', t.errs)


async def indovinello(ok):
    async with Tavolo() as t:
        m = await t.master(); tb = await t.schermo(); n = await t.scheda('nerian'); await m.bring_to_front()
        await m.click('.rbar [data-p=scena]'); await m.click('#scn [data-tab=enigmi]'); await m.wait_for_timeout(200); await m.click('#scn [data-en]'); await m.wait_for_timeout(200)
        await m.fill('#scn .fi [name=tit]', 'La porta'); await m.fill('#scn .fi [name=x]', 'Mi guardi e non mi vedi'); await m.fill('#scn .fi [name=ans]', 'Il Sogno')
        await m.set_input_files('#scn .fi input[name=eimgf]', {'name': 'a.png', 'mimeType': 'image/png', 'buffer': png(400, 300)}); await m.wait_for_timeout(2300)
        await m.click('#scn [data-eshow]'); await m.wait_for_timeout(1200); e = await leggi(m, 'stato/enigma')
        ok('sogno' not in json.dumps(e).lower(), 'la risposta non è tra i dati dei telefoni', e)
        ok(await tb.evaluate("!!document.querySelector('#en .eimg img')"), 'l’immagine arriva sul tablet')
        await n.evaluate("window.__eco.ACT.enl()"); await n.wait_for_timeout(500); ok(await n.evaluate("!!document.querySelector('#enig .im')"), 'e sul telefono')
        await n.fill('#enig input', 'un sogno'); await n.keyboard.press('Enter'); await n.wait_for_timeout(1300)
        ok((await leggi(m, 'stato/enigma'))['st'] == 'risolto', 'risposta giusta, anche con un articolo diverso', (await leggi(m, 'stato/enigma'))['st'])
    ok(not t.errs, 'nessun errore', t.errs)


async def inventario(ok):
    I = {'inventario/a': {'o': 'comune', 'n': 'Anello', 'q': 1, 'd': '', 'vis': 'g', 'by': 'm', 'at': 1, 'c': 1}, 'inventario/b': {'o': 'comune', 'n': 'Bastone', 'q': 1, 'd': '', 'vis': 'g', 'by': 'm', 'at': 1, 'c': 1}}
    async with Tavolo(store=I) as t:
        m = await t.master(); await m.click('.rbar [data-p=inv]'); await m.wait_for_timeout(300)
        await m.click('.ivr[data-id=a]'); await m.fill('#ive [data-e=d]', 'Freddo al tatto.'); await m.fill('#ive [data-e=seg]', 'MARCA-ANELLO'); await m.click('.ivr[data-id=b]'); await m.wait_for_timeout(900)
        ok((await leggi(m, 'inventario/a'))['d'] == 'Freddo al tatto.', 'passando subito a un altro oggetto la modifica resta', await leggi(m, 'inventario/a'))
        ok((await leggi(m, 'inventario/b'))['n'] == 'Bastone', 'e non finisce sull’oggetto sbagliato')
        ok('MARCA-ANELLO' not in json.dumps(pubblico(await negozio(m))), 'le proprietà nascoste restano nel quaderno')
    ok(not t.errs, 'nessun errore', t.errs)


async def registrazione(ok):
    KQ = "localStorage.setItem('eco-scr-%s','%s');" % (CODE, 'k' * 40)
    async with Tavolo(args=['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'], permessi=['microphone'], init=KQ) as t:
        tb = await t.pagina('tablet', 'schermo.html', 1280, 800); on = "!!(window.__reg&&window.__reg.state().on)"
        await tb.click('#go'); await tb.wait_for_timeout(1800); ok(not await tb.evaluate(on), '«Si gioca» non registra')
        await tb.evaluate("document.getElementById('recap').hidden=true"); await tb.click('#regb'); await tb.wait_for_timeout(2300); ok(await tb.evaluate(on), '«Registra» registra')
        await tb.reload(); await tb.wait_for_timeout(2300); ok(not await tb.evaluate(on) and 'Riprendi' in await tb.evaluate("document.getElementById('regb').textContent"), 'dopo un’interruzione propone di riprendere')
    ok(not t.errs, 'nessun errore', t.errs)


async def master_scrive(ok):
    """Gli aggiornamenti dei telefoni non disturbano il master che scrive un messaggio."""
    async with Tavolo() as t:
        m = await t.master(); n = await t.scheda('nerian'); await m.bring_to_front(); await m.click('.rbar [data-p=msg]')
        await m.click('[data-f=mx]'); await m.keyboard.type('Arriva una nave'); [await m.keyboard.press('ArrowLeft') for _ in range(4)]
        await n.evaluate("window.__eco.hpCmd('dmg',3)"); await m.wait_for_timeout(1200); await m.keyboard.type('grande '); v = await m.evaluate("document.querySelector('[data-f=mx]').value")
        ok(v == 'Arriva una grande nave', 'il cursore resta dov’era', v)
    ok(not t.errs, 'nessun errore', t.errs)


async def livello(ok):
    async with Tavolo() as t:
        m = await t.master(); n = await t.scheda('nerian'); await m.bring_to_front(); await m.click('.rbar [data-p=lv]'); await m.click('#lvgo'); await m.click('#lvgo'); await n.bring_to_front(); await n.wait_for_timeout(1700)
        ok(await n.evaluate("!!document.querySelector('#lvup')"), 'il telefono propone il livello')
        for _ in range(8):
            if not await n.evaluate("!!document.querySelector('#lvup [data-v=next]')"): break
            await n.click('#lvup [data-v=next]'); await n.wait_for_timeout(350)
        await n.click('#lvup [data-v=ok]')
        await n.wait_for_timeout(900); ok(await n.evaluate("window.__eco.S().L") == 4 and await n.evaluate("window.__eco.D().a.for") == 18, 'livello 4 con le scelte previste')
        await m.wait_for_timeout(600); ok((await leggi(m, 'pg/nerian'))['sum']['L'] == 4, 'il master lo vede')
    ok(not t.errs, 'nessun errore', t.errs)


async def corse(ok):
    """Collegamento lento: quello che si scrive mentre un salvataggio è in viaggio resta, e non si può scrivere sopra a ciò che non è ancora arrivato."""
    import hashlib
    K = hashlib.sha256((CODE + ':' + PAROLA).encode()).hexdigest()[:40]
    S = {'codex/v1': {'t': 'Il molo', 'c': 'luoghi', 'al': [], 'x': 'Vecchio testo', 'rv': 1}, 'sessioni/s1': {'n': 1, 'titolo': 'Prima', 'riassunto': '', 'dm': '', 'dt': '', 'at': 1},
         'quaderni/%s/segreti/v1' % K: {'x': 'SEGRETO-VERO', 'hf': {}, 'at': 1}, 'quaderni/%s/prep/s1' % K: {'testo': 'PREP-VERA', 'mod': [{'k': 'a', 't': 'indizio', 'f': {'nome': 'Chiave'}}], 'at': 1},
         'inventario/a': {'o': 'comune', 'n': 'Anello', 'q': 1, 'd': '', 'vis': 'g', 'by': 'm', 'at': 1, 'c': 1}, 'quaderni/%s/oggetti/a' % K: {'seg': 'MALEDETTO', 'at': 1}}
    async with Tavolo(store=S) as t:
        # il quaderno arriva dopo tre secondi, il resto subito
        m = await t.master('codex/v1', init="window.__LENTO=p=>/quaderni/.test(p)?3500:30;")
        ok(await m.evaluate("document.querySelector('#cxe').inert"), 'la voce aspetta i segreti prima di farsi scrivere')
        await m.wait_for_timeout(3600); ok(not await m.evaluate("document.querySelector('#cxe').inert"), 'poi si scrive')
        ok(await m.evaluate("document.querySelector('#cxe .sx').value") == 'SEGRETO-VERO', 'il segreto è al suo posto')
        await m.evaluate('__MOCK.lag=1200'); await m.fill('#cxe .tx', 'Uno'); await m.wait_for_timeout(900); await m.fill('#cxe .tx', 'Uno due'); await m.focus('#cxe .gr'); await m.wait_for_timeout(3400)
        ok((await leggi(m, 'codex/v1'))['x'] == 'Uno due', 'Codex: il testo scritto durante un salvataggio resta', (await leggi(m, 'codex/v1'))['x'])
        await m.click('#cxe .cxsv'); await m.wait_for_timeout(1800); st = await negozio(m)
        ok('codex/v1' not in st and any(k.endswith('/codex/v1') for k in st), 'nascosta: la voce sta solo nel quaderno'); await m.click('#cxe .cxsv'); await m.wait_for_timeout(1800); st = await negozio(m)
        ok(st.get('codex/v1', {}).get('x') == 'Uno due' and not any(k.startswith('quaderni') and k.endswith('/codex/v1') for k in st), 'svelata: sta solo sul tavolo')
        ok(st['quaderni/%s/segreti/v1' % K]['x'] == 'SEGRETO-VERO', 'il segreto non si è perso')
        await m.evaluate("location.hash='sessioni'"); await m.wait_for_timeout(400); ok(await m.evaluate("document.querySelector('.pr').value") == 'PREP-VERA', 'la preparazione c’è')
        await m.fill('.md [data-f=nome]', 'Chiave d’osso'); await m.wait_for_timeout(700); await m.fill('.md [data-f=nome]', 'Chiave d’osso nera'); await m.evaluate("document.activeElement.blur()"); await m.wait_for_timeout(3300)
        ok((await negozio(m))['quaderni/%s/prep/s1' % K]['mod'][0]['f']['nome'] == 'Chiave d’osso nera', 'moduli: la modifica scritta durante un salvataggio resta')
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [codex, documenti, sessioni, clessidra, indovinello, inventario, registrazione, master_scrive, livello, corse]
