"""Lo Scriba: la memoria della campagna, le fonti scelte in due passi, la conversazione che continua, le richieste gratuite che finiscono. Gemini è finto."""
import json, re
from base import *
from prova_creare import BOZZA, chiave, pannello

LUNGO = 'Una riga qualunque che riempie la pagina senza dire niente di utile a nessuno. ' * 45


async def gemini(t, m, f):
    """f(modello, testo dell'ultimo messaggio, corpo) → oggetto, oppure (stato, testo d'errore)"""
    t.dette = []
    async def r(x):
        mod = re.search(r'/models/([^:]+):', x.request.url).group(1); b = json.loads(x.request.post_data); tx = b['contents'][-1]['parts'][-1]['text']; t.dette.append((mod, tx, b)); o = f(mod, tx, b)
        if isinstance(o, tuple): await x.fulfill(status=o[0], content_type='application/json', body=json.dumps({'error': {'message': o[1]}})); return
        await x.fulfill(content_type='application/json', body=json.dumps({'modelVersion': mod.replace('gemini-flash-latest', 'gemini-3.8-flash'), 'candidates': [{'content': {'parts': [{'text': json.dumps(o, ensure_ascii=False)}]}, 'finishReason': 'STOP'}]}))
    await t.c.route('https://generativelanguage.googleapis.com/**', r); await scrivi(m, 'quaderni/%s/meta/reg' % await chiave(m), {'gemini': 'chiave-finta'}); await m.wait_for_timeout(300)

GRANDE = {('codex/v%d' % i): {'t': 'Voce %d' % i, 'c': 'luoghi', 'x': LUNGO, 'rv': 1, 'f': {}} for i in range(40)}
GRANDE.update({'codex/faro': {'t': 'Il guardiano del faro', 'c': 'personaggi', 'al': ['Osvaldo'], 'x': 'Vecchio marinaio cieco. Ha una sorella, [[Ada del Molo]].', 'rv': 1, 'f': {'vuole': 'Rivedere la luce accesa'}, 'nt': [{'k': 'a', 's': 's1', 'x': 'Ha venduto la chiave.'}]},
               'codex/ada': {'t': 'Ada del Molo', 'c': 'personaggi', 'x': 'Vende reti e sa tutto di tutti.', 'rv': 1, 'f': {}}, 'sessioni/s1': {'n': 1, 'titolo': 'La strada', 'riassunto': 'Si arriva a Dorea sotto la pioggia. ' * 8, 'at': 1}})


async def chiedi(m, q):
    await m.evaluate("location.hash='biblioteca'"); await m.wait_for_timeout(300); await m.click('[data-bscr]'); await m.fill('.bscr .scri', q); await m.click('.bscr .scrgo'); await m.wait_for_selector('.bscr .scro, .bscr .scrn.bad', timeout=9000)


async def due_passi(ok):
    """Con tanto materiale, prima si sceglie che cosa leggere dall'indice, poi si scrive. Se la scelta non arriva, si cerca a parole."""
    async with Tavolo(store=dict(GRANDE)) as t:
        m = await t.master(); giu = [False]
        def f(mod, tx, b):
            if 'INDICE' in tx:
                if giu[0]: return (503, 'overloaded')
                return {'leggi': [int(re.search(r'\n(\d+) C [^\n]*guardiano del faro', tx).group(1)), 9999, 'x'], 'cerca': ['reti']}
            return {'testo': 'Il vecchio cieco del faro.', 'fonti': ['cx:faro', 'CODEX · cx:ada', 'inventata'], 'inventato': 'una stringa sola'}
        await gemini(t, m, f); await chiedi(m, 'chi tiene acceso il lume sul lago?')
        ok([x[0] for x in t.dette] == ['gemini-flash-lite-latest', 'gemini-3.8-flash'], 'prima il modello svelto, poi il migliore', [x[0] for x in t.dette]); i, s = t.dette[0][1], t.dette[1][1]
        ok('guardiano del faro' in i and 'riempie la pagina' not in i, 'al primo solo l’indice, non i testi'); ok('Vecchio marinaio cieco' in s and 'Rivedere la luce accesa' in s and 'Sessione 1: Ha venduto la chiave' in s, 'al secondo la voce intera: riquadri e diario', s[:400]); ok('Vende reti' in s and 'Si arriva a Dorea' in s and s.count('riempie la pagina') < 45 * 16, 'le voci collegate e l’ultima cronaca, senza tutto il resto')
        x = await m.inner_text('.bscr .scro'); ok('Gemini 3.8 Flash' in x and 'ha letto' in x and 'Ada del Molo' in x and 'una stringa sola' in x, 'si vede chi ha risposto e che cosa ha letto', x)
        await m.click('.bscr [data-sa=again]'); await m.wait_for_timeout(700); ok(len(t.dette) == 3, 'riprovando non sceglie di nuovo', len(t.dette))
        giu[0] = True; await chiedi(m, 'parlami di Osvaldo'); ok('Vecchio marinaio cieco' in t.dette[-1][1] and await m.locator('.bscr .scro').count() == 1, 'senza la scelta si cerca a parole, anche fra gli altri nomi'); ok(sum(1 for z in t.dette if 'INDICE' in z[1]) <= 3, 'e non si insiste')
        ok(not t.errs, 'nessun errore', t.errs[:3])


async def conversa(ok):
    """La risposta si corregge a parole, si torna indietro, e le richieste finite si dicono."""
    async with Tavolo(store={k: v for k, v in GRANDE.items() if not re.search(r'codex/v\d', k)}) as t:
        m = await t.master(); n = [0]; fin = set()
        def f(mod, tx, b):
            if mod in fin: return (429, 'Quota exceeded: GenerateRequestsPerDayPerProjectPerModel-FreeTier')
            n[0] += 1; return {'testo': 'Risposta numero %d.' % n[0], 'fonti': [], 'inventato': []}
        await gemini(t, m, f); await chiedi(m, 'chi è Ada?'); ok(len(t.dette) == 1 and 'Vende reti' in t.dette[0][1], 'con poco materiale legge tutto, in una richiesta sola', len(t.dette))
        await m.fill('.bscr .scs', 'più cupo'); await m.press('.bscr .scs', 'Enter'); await m.wait_for_function("/numero 2/.test(document.querySelector('.bscr .scro').textContent)"); c = t.dette[1][2]['contents']; ok([z['role'] for z in c] == ['user', 'model', 'user'] and 'numero 1' in c[1]['parts'][0]['text'] and 'più cupo' in c[2]['parts'][0]['text'], 'il seguito porta con sé la conversazione')
        ok('2 di 2' in await m.inner_text('.bscr .scv'), 'due versioni'); await m.click('.bscr [data-sa=prima]'); ok('numero 1' in await m.inner_text('.bscr .tx'), 'si torna alla prima'); await m.fill('.bscr .scs', 'altro finale'); await m.click('.bscr [data-sa=segui]'); await m.wait_for_function("/numero 3/.test(document.querySelector('.bscr .scro').textContent)"); ok('numero 2' not in json.dumps(t.dette[2][2]['contents']) and '2 di 2' in await m.inner_text('.bscr .scv'), 'e da lì si riparte')
        fin.update(['gemini-3.8-flash', 'gemini-flash-latest']); await chiedi(m, 'e il faro?'); x = await m.inner_text('.bscr .scm'); ok('Gemini 3.6 Flash' in x and 'nove di domattina' in x, 'finite le richieste del migliore, risponde un altro e si sa', x)
        k = len(t.dette); await chiedi(m, 'e la chiave?'); ok([z[0] for z in t.dette[k:]] == ['gemini-3.6-flash'], 'i modelli finiti non si richiamano fino a domattina', [z[0] for z in t.dette[k:]])
        fin.update(['gemini-3.6-flash', 'gemini-flash-lite-latest']); await chiedi(m, 'e poi?'); ok('nove di domattina' in await m.inner_text('.bscr .scrn') or 'finito' in await m.inner_text('.bscr .scrn'), 'finiti tutti, lo dice', await m.inner_text('.bscr .scrn')); ok(not t.errs, 'nessun errore', t.errs[:3])


async def memoria(ok):
    """La memoria: la prima la prepara lo Scriba, il master la rivede, poi entra in ogni risposta. A ogni cronaca nuova arrivano le proposte."""
    S = {k: v for k, v in GRANDE.items() if not re.search(r'codex/v\d', k)}; S['codex/v0'] = {'t': 'Voce zero', 'c': 'altro', 'x': 'Poca roba.', 'rv': 1, 'f': {}}
    async with Tavolo(store=S) as t:
        m = await t.master(); k = await chiave(m); await scrivi(m, 'quaderni/%s/segreti/ada' % k, {'x': 'Ada è la spia.'}); Q = 'quaderni/%s/meta/memoria' % k
        P = [[{'op': 'aggiungi', 'dove': 'trame', 'testo': '- La chiave del faro è stata venduta.', 'perche': 'sessione 1'}, {'op': 'aggiungi', 'dove': 'sanno', 'testo': 'Il gruppo non sa chi l’ha comprata.'}, {'op': 'aggiungi', 'dove': 'boh', 'testo': 'x'}, {'op': 'aggiungi', 'dove': 'trame', 'testo': 'La chiave del FARO è stata venduta'}, None],
             [{'op': 'cambia', 'dove': 'trame', 'riga': 'T1', 'testo': 'La chiave del faro è tornata a Osvaldo.', 'perche': 'sessione 2'}, {'op': 'togli', 'dove': 'sanno', 'riga': 'S1'}, {'op': 'cambia', 'dove': 'sanno', 'riga': 'S9', 'testo': 'riga che non c’è'}]]
        await gemini(t, m, lambda mod, tx, b: {'proposte': P.pop(0)} if '"proposte"' in tx else {'testo': 'Fatto.', 'fonti': [], 'inventato': []})
        await m.evaluate("location.hash='biblioteca/memoria'"); await m.wait_for_timeout(500); ok('ancora vuota' in await m.inner_text('.mem'), 'all’inizio è vuota'); await m.click('[data-ma=fai]'); await m.wait_for_selector('[data-ma=si]'); ok(await m.locator('.mem .mr li').count() == 2, 'le proposte strane e i doppioni si buttano', await m.inner_text('.mem .mr')); ok(t.dette[0][2]['generationConfig']['thinkingConfig']['thinkingLevel'] == 'high' and 'Si arriva a Dorea' in t.dette[0][1], 'per la memoria ci ragiona di più')
        ok(not ((await leggi(m, Q)).get('s') or {}).get('trame'), 'finché il master non accetta non cambia niente'); await m.click('[data-ma=si]'); await m.wait_for_timeout(300); d = await leggi(m, Q); ok(d['s'] == {'trame': 'La chiave del faro è stata venduta.', 'sanno': 'Il gruppo non sa chi l’ha comprata.'} and d['ses'] == ['s1'] and d['prop'] == [], 'accettate: scritte', d)
        await m.fill('[data-mk=tono]', 'Asciutto, niente enfasi.'); await m.wait_for_timeout(1000); ok((await leggi(m, Q))['s']['tono'] == 'Asciutto, niente enfasi.', 'quello che scrive il master si salva da solo')
        await chiedi(m, 'chi è Ada?'); y = t.dette[-1][2]; sy = y['systemInstruction']['parts'][0]['text']; ok('La chiave del faro è stata venduta' in sy and 'Asciutto' in sy and 'Nerian' in sy, 'la memoria e i personaggi entrano in ogni richiesta'); ok('spia' not in json.dumps(y, ensure_ascii=False), 'i segreti del Codex no, se il master non lo dice')
        await m.click('[data-bmem]'); await m.wait_for_timeout(200); await m.check('[data-mleg]'); await m.wait_for_timeout(200); await chiedi(m, 'che cosa nasconde Ada?'); ok('SEGRETO, lo sa solo il master: Ada è la spia.' in t.dette[-1][1], 'se lo dice, sì')
        # una cronaca nuova: le proposte arrivano da sole, una volta
        await scrivi(m, 'sessioni/s2', {'n': 2, 'titolo': 'Il faro', 'riassunto': 'Osvaldo riaccende il lume e ringrazia tutti. ' * 6, 'at': 1}); await m.evaluate("location.hash='sessioni'"); await m.wait_for_timeout(300); k0 = len(t.dette); await m.evaluate("window.__scriba.memoria.guarda()"); await m.wait_for_selector('#memb:not([hidden])', timeout=5000); ok('2 cose' in await m.inner_text('#memb') and len(t.dette) == k0 + 1 and 'T1 La chiave' in t.dette[-1][1] and 'Si arriva a Dorea' not in t.dette[-1][1], 'dopo una cronaca lo Scriba propone, leggendo solo quella nuova')
        await m.evaluate("window.__scriba.memoria.guarda()"); await m.wait_for_timeout(300); ok(len(t.dette) == k0 + 1, 'e non insiste'); await m.click('#memb button'); await m.wait_for_selector('.mem .mr del'); await m.uncheck('[data-mi="1"]'); await m.click('[data-ma=si]'); await m.wait_for_timeout(300); s = (await leggi(m, Q))['s']; ok(s['trame'] == 'La chiave del faro è tornata a Osvaldo.' and s['sanno'].startswith('Il gruppo') and s['tono'].startswith('Asciutto'), 'cambia solo quello che è stato accettato', s)
        n = await t.scheda('nerian'); await n.wait_for_timeout(500); ok(not t.errs, 'nessun errore', t.errs[:3])


async def ritocca(ok):
    """Un mostro e un oggetto cambiati a parole, con i ritocchi del master compresi, e rimessi com'erano."""
    async with Tavolo() as t:
        m = await t.master(); R = [{'mostro': dict(BOZZA, nome='Guardiano'), 'inventato': []}, {'mostro': {**{k: v for k, v in BOZZA.items() if k != 'incantesimi'}, 'nome': 'Guardiano', 'pf': 160, 'velocita': '6 m'}, 'cambiato': 'Più lento e più resistente.', 'inventato': []}, {'oggetto': {'nome': 'Fischietto', 'testo': 'Una nube, tre volte al giorno.', 'rarita': 'raro', 'sintonia': 'sì', 'prezzo_oro': 700}, 'cambiato': 'Più usi.', 'inventato': []}]
        await gemini(t, m, lambda mod, tx, b: R.pop(0)); await pannello(m, 'bes'); await m.click('[data-bn]'); await m.fill('[data-u=t]', 'un guardiano'); await m.click('[data-bg=ia]'); await m.wait_for_selector('[data-rit]', timeout=6000); await m.fill('[data-k=ca]', '17'); I = await m.locator('#bes .bzg').count()
        await m.fill('[data-rit]', 'più lento ma più resistente'); await m.press('[data-rit]', 'Enter'); await m.wait_for_function("document.querySelector('[data-k=pf]').value==='160'"); tx = t.dette[-1][1]; ok('"ca":17' in tx.replace('"ca":"17"', '"ca":17') and 'blocca persone' in tx and 'più lento' in tx, 'parte la scheda com’è adesso, ritocchi compresi', tx[:200])
        ok('Più lento e più resistente' in await m.inner_text('[data-wr]') and await m.input_value('[data-k=velocita]') == '6 m' and await m.locator('#bes .bzg').count() == I and I > 0, 'cambia quello che serve, gli incantesimi restano'); await m.click('[data-brx]'); ok(await m.input_value('[data-k=pf]') == '110' and await m.input_value('[data-k=ca]') == '17', 'e si rimette com’era')
        await pannello(m, 'ogg'); await m.click('[data-on]'); await m.click('[data-og=mano]'); await m.wait_for_selector('#ogg [data-rit]'); await m.fill('#ogg [data-k=nome]', 'Fischietto'); await m.fill('#ogg [data-k=testo]', 'Una nube, una volta al giorno.'); await m.fill('#ogg [data-k=aspetto]', 'Un fischietto d’osso'); await m.fill('#ogg [data-rit]', 'più usi'); await m.click('#ogg [data-ort]'); await m.wait_for_function("/tre volte/.test(document.querySelector('#ogg [data-k=testo]').value)")
        ok(await m.input_value('#ogg [data-k=rar]') == '2' and await m.is_checked('#ogg [data-k=sint]') and await m.input_value('#ogg [data-k=pz]') == '700' and await m.input_value('#ogg [data-k=aspetto]') == 'Un fischietto d’osso', 'l’oggetto cambia, quello che non ha toccato resta'); await m.click('#ogg [data-orx]'); ok('una volta' in await m.input_value('#ogg [data-k=testo]'), 'e torna com’era')
        ok(not t.errs, 'nessun errore', t.errs[:3])


PROVE = [due_passi, conversa, memoria, ritocca]
