"""Gli strumenti del master: incantesimi e oggetti con effetto, generatore, difficoltà a scelta, scontri preparati, inventario in ordine."""
import json, re
from base import *
from prova_scontro import negozio, apri, metti, nemici, CHI, SITO

MOD = "(async n=>{const v=document.querySelector('link[rel=modulepreload]').href.split('v=')[1];return await import(new URL(n+'.js?v='+v,location.href))})"
pubblico = lambda st: json.dumps({k: v for k, v in st.items() if not k.startswith('quaderni/')}, ensure_ascii=False)
async def comando(m, p, sel):
    await m.click('#rail [data-p=%s]' % p); await m.wait_for_selector(sel, timeout=6000); await m.wait_for_timeout(150)


async def incantesimi(ok):
    """L'elenco: dati completi, ricerca, filtri, scheda leggibile."""
    L = json.load(open(os.path.join(SITO, 'incantesimi.json'), encoding='utf8')); U = [s for s in L if not s.get('br')]; RX = re.compile(r'^\d+d\d+([+-]\d+)?(\+MOD)?$|^\d+$|^MOD$|^\d+\+MOD$')
    ok(len(U) == 319 and len({s['n'] for s in L}) == len(L), 'ci sono tutti i 319 ufficiali, ognuno una volta', len(U), len(L))
    ok(not [s['n'] for s in U if not all(s.get(k) for k in ('s', 't', 'g', 'c', 'd', 'x', 'k', 'e')) or not 0 <= s['l'] <= 9 or len(s['x']) < 60], 'a ognuno non manca niente')
    ok(not [(s['n'], x) for s in L for d in s.get('dm', []) for x in d[1] if not RX.match(x)], 'i dadi si leggono', [(s['n'], x) for s in L for d in s.get('dm', []) for x in d[1] if not RX.match(x)][:5])
    ok(not [s['n'] for s in L if re.search(r'\b(the|target|damage|spell slot)\b', s['x'] + s.get('u', '')) or re.search(r'[a-zà-ù]- [a-zà-ù]|\ufffd|\{', s['x'])], 'testi in italiano, senza parole spezzate')
    async with Tavolo() as t:
        m = await t.master(); await m.bring_to_front(); await comando(m, 'mag', '#mag .mgr')
        ok(await m.evaluate("document.querySelectorAll('.mgr').length") == len(L), 'si sfogliano tutti'); ok(await m.evaluate("document.activeElement.classList.contains('mgq')"), 'si può scrivere subito')
        async def q(x): await m.fill('#mag .mgq', x); await m.wait_for_timeout(80); return await m.evaluate("[...document.querySelectorAll('.mgr b')].map(b=>b.textContent)")
        r = await q('palla di fuoco'); tx = await m.inner_text('.mgc'); ok(r[0] == 'Palla di fuoco' and '8d6' in tx and '6 metri' in tx and 'Destrezza' in tx, 'col nome giusto si apre da solo', r, tx[:80])
        ok((await q('fireball'))[:1] == ['Palla di fuoco'], 'si trova anche col nome inglese'); ok('Blocca persone' in await q('blocca'), 'basta un pezzo'); ok('Presagio' in await q('augurio'), 'e col nome che usa la scheda')
        ok('Sussurri dissonanti' in await q('sussurri') and 'riassunto' in await m.inner_text('.mgc'), 'quelli del gruppo ci sono, detti per quello che sono'); ok(await q('zzzz') == [] and 'Nessun incantesimo' in await m.inner_text('#mag'), 'se non c’è lo dice')
        await q(''); await m.click('[data-ml="3"]'); await m.select_option('#mag select', 'C'); n = await m.evaluate("[...document.querySelectorAll('.mgr')].length"); ok(n == len([s for s in L if s['l'] == 3 and 'C' in s['k']]), 'livello e classe filtrano insieme', n)
        await m.click('.mgr >> nth=2'); ok(await m.is_visible('.mgc'), 'un tocco apre'); await m.click('.mgr >> nth=2'); ok(not await m.evaluate("!!document.querySelector('.mgc')"), 'un altro chiude')
        await m.keyboard.press('Escape'); ok(not await m.is_visible('#mag'), 'Esc chiude il pannello')
    ok(not t.errs, 'nessun errore', t.errs)


async def oggetti(ok):
    """L'elenco degli oggetti: dati completi, rarità, ricerca, scheda con tabelle e incantesimi che si aprono, consegna da scoprire o già noti."""
    L = json.load(open(os.path.join(SITO, 'oggetti.json'), encoding='utf8')); U = [o for o in L if o['r'][0] in range(5) and not o.get('o')]; N = sum(len(o['va']) if 'va' in o else len(o['r']) for o in L)
    ok(len(U) == 239 and len({o['n'] for o in L}) == len(L), 'ci sono tutti i 239 magici ufficiali, ognuno una volta', len(U), len(L))
    ok(not [o['n'] for o in U if not all(o.get(k) for k in ('e', 'b', 'v', 'x', 'c')) or len(o['x']) < 60], 'a ognuno non manca niente', [o['n'] for o in U if not all(o.get(k) for k in ('e', 'b', 'v', 'x', 'c')) or len(o['x']) < 60])
    T = [(o['n'], x) for o in L for x in [o.get('x', '')] + [c for t in o.get('tb', []) for r in t['r'] for c in r]]
    ok(not [n for n, x in T if re.search(r"\b(the|damage|wearer|attunement)\b|[a-zà-ù]- [a-zà-ù]|\ufffd|§|Rivendita vietata|(?<=\w)'", x)], 'testi in italiano, senza parole spezzate', [n for n, x in T if re.search(r"\b(the|damage)\b|[a-zà-ù]- [a-zà-ù]|§|Rivendita|(?<=\w)'", x)][:5])
    ok(not [(o['n'], t['h']) for o in L for t in o.get('tb', []) if any(len(r) != len(t['h']) for r in t['r'])], 'le tabelle hanno tutte le colonne')
    ok(all(o.get('pz') for o in L if o['r'] == [-1]) and {'eli': 24, 'rel': 15} == {k: sum(o.get('o') == k for o in L) for k in ('eli', 'rel')}, 'dotazioni col prezzo, misture e reliquie del manuale')
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'ogg', '#ogg .mgr'); nomi = "[...document.querySelectorAll('#ogg .mgr b')].map(b=>b.textContent)"
        ok(len(await m.evaluate(nomi)) == N, 'si sfogliano tutti', N); h = await m.evaluate("[...document.querySelectorAll('#ogg .mgh')].map(x=>x.textContent)"); ok(h == ['Comuni', 'Non comuni', 'Rari', 'Molto rari', 'Leggendari', 'Di Eco', 'Senza magia'], 'dai comuni ai leggendari', h)
        async def q(x): await m.fill('#ogg .mgq', x); await m.wait_for_timeout(80); return await m.evaluate(nomi)
        r = await q('lingua di fiamme'); tx = await m.inner_text('#ogg .ogc'); ok(r == ['Lingua di fiamme'] and '2d6' in tx and 'Raro' in tx and 'sintonia' in tx, 'col nome giusto si apre da solo', r, tx[:90])
        ok((await q('bag of holding'))[:1] == ['Borsa conservante'], 'si trova anche col nome inglese'); ok((await q('guarigione superiore'))[:1] == ['Pozione di guarigione superiore'] and '8d4 + 8' in await m.inner_text('#ogg .mgr >> nth=0'), 'ogni pozione ha la sua riga', await m.inner_text('#ogg .mgr >> nth=0'))
        ok('Pantofole del ragno' in await q('soffitti'), 'e con una parola del testo'); ok(await q('zzzz') == [] and 'Nessun oggetto' in await m.inner_text('#ogg'), 'se non c’è lo dice')
        await q('')
        for v in range(-1, 6):
            await m.click('#ogg [data-or="%d"]' % v); k = len(await m.evaluate(nomi)); a = sum(sum(w[0] == v for w in o['va']) if 'va' in o else v in o['r'] for o in L); ok(k == a > 20, 'rarità %d: %d' % (v, a), k)
        await m.click('#ogg [data-or=""]'); await m.select_option('#ogg .mgf select', 'anelli'); ok(all(x.startswith('Anello') for x in await m.evaluate(nomi)), 'il tipo filtra'); await m.select_option('#ogg .mgf select', '')
        await q('agilità'); tx = await m.inner_text('#ogg .ogc'); ok('Destrezza' in tx and 'Carisma' not in tx and 'CA 24' in tx, 'di una pietra di Ioun si legge solo la sua', tx[:200])
        await q('bacchetta delle meraviglie'); ok(await m.evaluate("document.querySelectorAll('#ogg .ogt tbody tr').length") == 22, 'la tabella è intera'); await m.click('#ogg [data-oi="palla di fuoco"] >> nth=0'); await m.wait_for_timeout(100); ok('8d6' in await m.inner_text('#ogg .ogm') and 'Palla di fuoco' in await m.inner_text('#ogg .ogm'), 'un incantesimo nominato si legge lì')
        inv = lambda st: [v for k, v in st.items() if k.startswith('inventario/') and v.get('by') == 'm']
        await q('spada vorpal'); ok(not await m.evaluate("!!document.querySelector('.ogm')"), 'cambiando oggetto si chiude'); await m.select_option('#ogg [data-od]', 'nerian'); await m.wait_for_timeout(400); st = await negozio(m); y = inv(st); sg = [v for k, v in st.items() if re.match(r'quaderni/\w+/oggetti/', k)]
        ok(len(y) == 1 and y[0]['o'] == 'nerian' and y[0]['ms'] and 'vorpal' not in pubblico(st).lower() and any('Spada vorpal (leggendario, richiede sintonia)' in s['seg'] for s in sg), 'arriva da scoprire: il nome vero resta al master', y, sg); ok('✓ a Nerian' in await m.inner_text('#ogg .oga'), 'e lo segna')
        await m.click('#ogg [data-os]'); await q('stivali elfici'); await m.select_option('#ogg [data-od]', 'comune'); await m.wait_for_timeout(400); y = [v for v in inv(await negozio(m)) if v['o'] == 'comune']; ok(len(y) == 1 and y[0]['n'] == 'Stivali elfici' and not y[0]['ms'] and 'Furtività' in y[0]['d'] and '**' not in y[0]['d'], 'o già noto, col suo testo', y)
        await q('corda di seta'); ok(await m.evaluate("!document.querySelector('#ogg [data-os]')") and '10 oro' in await m.inner_text('#ogg .mgr >> nth=0'), 'una corda non ha niente da scoprire, ma ha un prezzo')
        await m.click('#rail [data-p=gen]'); await m.wait_for_selector('[data-gt=bott]'); await m.click('[data-gt=bott]'); await m.click('[data-gg=tesoro]'); male = []
        for _ in range(25):
            await m.click('#gen [data-go]'); V = await m.evaluate("[...document.querySelectorAll('#gen [data-gog]')].map(b=>b.dataset.gog)")
            for v in V[:2]:
                await m.evaluate("v=>window.__oggetti.mostra(v)", v); await m.wait_for_timeout(30)
                if not await m.evaluate("!!document.querySelector('#ogg .ogc')"): male.append(v)
            await m.click('#rail [data-p=gen]')
        ok(not male, 'dal bottino si apre la scheda di ogni oggetto', male); await m.keyboard.press('Escape'); await m.evaluate('document.activeElement.blur()'); await m.keyboard.press('o'); await m.wait_for_timeout(200); ok(await m.is_visible('#ogg'), 'il tasto O lo apre'); await m.keyboard.press('Escape'); await m.keyboard.press('Escape'); ok(not await m.is_visible('#ogg'), 'Esc lo chiude, anche dalla ricerca')
    ok(not t.errs, 'nessun errore', t.errs)


async def magia(ok):
    """Un mostro che lancia: i suoi numeri, il tiro ai telefoni, i danni e gli slot che calano."""
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=DADI); m = await t.master(init=DADI); await m.bring_to_front(); await apri(m); await metti(m, 'mago'); await m.click('#via'); await m.wait_for_timeout(500)
        i = await m.evaluate("document.querySelector('[data-nop]').dataset.nop")
        if not await m.is_visible('.nsc'): await m.click('[data-nop]')
        await m.wait_for_selector('.nmr button', timeout=5000); tx = await m.inner_text('.nmg'); ok('CD 14' in tx and '+6' in tx and '3° livello · 3 di 3' in tx, 'i suoi incantesimi, divisi per livello', tx[:200])
        ok(not await m.evaluate("!!document.querySelector('.nmr em')"), 'ogni nome si apre')
        await m.click('[data-nmg$="palla di fuoco"]'); await m.wait_for_timeout(150); ok('6 metri' in await m.inner_text('.nmg .mgc'), 'l’effetto si legge lì')
        p0 = await pf(n); await m.evaluate('window.__q=Array(9).fill(2)'); await m.click('[data-nml="4"]'); await m.wait_for_timeout(100); await m.click('[data-nmc]'); await m.wait_for_timeout(600); st = await negozio(m); r = [v for k, v in st.items() if k.startswith('richieste/') and v.get('t') == 'save']
        ok(len(r) == 1 and r[0]['ab'] == 'des' and r[0]['dc'] == 14 and r[0]['dmg'] == 18 and r[0].get('half') == 1, 'chiede il tiro con la sua CD, e con lo slot di 4° i dadi sono nove', r)
        ok('4° livello · 2 di 3' in await m.inner_text('.nmg') and '3° livello · 3 di 3' in await m.inner_text('.nmg'), 'lo slot speso è quello scelto', await m.inner_text('.nmg'))
        await n.bring_to_front(); await n.evaluate('window.__q=[20]'); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(5600); ok(await pf(n) == p0 - 9, 'chi riesce prende la metà', p0, await pf(n)); await m.bring_to_front()
        await m.click('[data-nmg$="dardo di fuoco"]'); await m.wait_for_timeout(100); ok('2d10' in await m.inner_text('[data-nmc]') and '+6' in await m.inner_text('[data-nmc]'), 'il trucchetto ha i dadi del suo livello', await m.inner_text('[data-nmc]'))
        await m.evaluate('window.__q=[15,4,5]'); await m.click('[data-nmc]'); await m.wait_for_timeout(200); ok('colpito' in await m.inner_text('.nre') and await m.evaluate("[...document.querySelectorAll('[data-f^=\"ndm:\"]')].pop().value") == '9', 'attacca come con un’arma', await m.inner_text('.nre'))
        await m.click('[data-nmg$="dardo incantato"]'); await m.wait_for_timeout(100); await m.evaluate('window.__q=[1,1,1]'); await m.click('[data-nmc]'); await m.wait_for_timeout(200); ok('senza tiro' in await m.inner_text('.nre') and await m.evaluate("[...document.querySelectorAll('[data-f^=\"ndm:\"]')].pop().value") == '6', 'il dardo incantato va a segno da solo', await m.inner_text('.nre'))
        ok('dardo di fuoco' not in pubblico(await negozio(m)).lower() and 'controincantesimo' not in pubblico(await negozio(m)), 'l’elenco dei suoi incantesimi non finisce sul tavolo')
    ok(not t.errs, 'nessun errore', t.errs)


async def persone(ok):
    """Cento persone: frasi intere, concordate, con numeri che stanno in piedi. Una finisce nel Codex, una in campo."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gp]'); male, nomi = [], []
        for k in range(100):
            await m.click('[data-gp]'); x = await m.evaluate("({n:document.querySelector('.gnp h3').textContent,c:document.querySelector('.gnp p').textContent,r:[...document.querySelectorAll('.gnr>div')].map(d=>d.firstChild.textContent),v:document.querySelector('.gnv').textContent})"); nomi.append(x['n'])
            s = ' '.join([x['n'], x['c']] + x['r'] + [x['v']]); eta = int(re.search(r'(\d+) anni', x['c'])[1])
            if re.search(r'[{}|@]|undefined|NaN|\.\.|  ', s) or len(x['r']) != 7 or not 18 <= eta <= 900 or not re.search(r'CA \d+PF \d+', x['v']) or not all(r[0].isupper() and r[-1] in '.!?»' for r in x['r']): male.append(s)
        ok(not male, 'cento persone, nessuna frase rotta', male[:3]); ok(len(set(nomi)) >= 95, 'quasi mai lo stesso nome', len(set(nomi)))
        await m.select_option('[data-gf=pop]', 'dracania'); await m.select_option('[data-gf=ses]', 'f'); await m.select_option('[data-gf=dov]', 'molo'); await m.click('[data-gp]'); P = await m.evaluate("(async()=>{const G=await " + MOD + "('generi');return {f:G.POPOLI.dracania.f,me:G.MESTIERI.filter(x=>x[2]==='molo').map(x=>x[0].split('|')[1])}})()")
        nm = await m.inner_text('.gnp h3'); c = await m.inner_text('.gnp h3+p'); ok(nm.split(' ')[0].lower() in [x.lower() for x in P['f']] and any(c.lower().startswith(x.lower()) for x in P['me']), 'le scelte valgono: donna, di Dracania, ai moli', nm, c)
        r0 = await m.evaluate("[...document.querySelectorAll('.gnr>div')].map(d=>d.firstChild.textContent)"); await m.click('[data-ga=vuo]'); r1 = await m.evaluate("[...document.querySelectorAll('.gnr>div')].map(d=>d.firstChild.textContent)"); ok(r0[5] != r1[5] and r0[:5] == r1[:5] and r0[6] == r1[6], 'si cambia una riga sola')
        a = await m.inner_text('[data-gn] >> nth=0'); await m.click('[data-gn] >> nth=0'); nm = await m.inner_text('.gnp h3'); ok(nm.lower() == a.lower(), 'un altro nome con un tocco', a, nm)
        await m.click('[data-gsv]'); await m.wait_for_timeout(700); st = await negozio(m); d = [v for k, v in st.items() if re.match(r'quaderni/\w+/codex/', k)]
        ok(len(d) == 1 and d[0]['c'] == 'personaggi' and d[0]['t'].lower() == nm.lower() and d[0]['f']['asp'] and r1[6] not in json.dumps(d, ensure_ascii=False), 'nel Codex va una bozza, col segreto a parte', d)
        ok(nm.split(' ')[1].lower() not in pubblico(st).lower(), 'i giocatori non la vedono')
        await m.click('[data-gfi=np]'); await m.wait_for_timeout(300); st = await negozio(m); o = st['scontro/stato']['order']; ok(len(o) == 1 and o[0]['n'].lower() == nm.split(' ')[0].lower() and list(nemici(st).values())[0]['hpM'] > 0, 'e può finire in campo con i suoi punti ferita', o)
        await m.click('[data-gcx]'); await m.wait_for_timeout(500); ok('codex' in await m.evaluate('location.hash') and nm.lower() in (await m.evaluate("[...document.querySelectorAll('#p-codex input')].map(x=>x.value).join('|')")).lower(), 'da lì si apre la sua voce')
    ok(not t.errs, 'nessun errore', t.errs)


async def razze(ok):
    """Tutte le razze del manuale: si scelgono, stanno dove il manuale le mette, e le frasi reggono."""
    async with Tavolo() as t:
        m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gp]'); V = await m.evaluate("[...document.querySelectorAll('[data-gf=raz] option')].map(o=>[o.value,o.textContent])"); male = []
        ok(len(V) == 33 and {'elfo', 'elfo-ghiacci', 'quarterone', 'draconide', 'tabaxi', 'yuan-ti', 'nano-'} <= {v[0] for v in V}, 'ci sono tutte', len(V))
        LEGGI = "({c:document.querySelector('.gnp p').textContent,r:[...document.querySelectorAll('.gnr>div')].map(d=>d.textContent),v:document.querySelector('.gnv').textContent})"
        for v, n in V[1:]:
            await m.select_option('[data-gf=raz]', v)
            for _ in range(6):
                await m.click('[data-gp]'); x = await m.evaluate(LEGGI); s = ' '.join([x['c']] + x['r'] + [x['v']]); eta = int(re.search(r'(\d+) anni', x['c'])[1])
                if re.search(r'[{}|@]|undefined|NaN|\.\.|  ', s) or not 18 <= eta <= 900 or len(x['r']) != 7: male.append((n, s))
                if v in ('kenku', 'arakocra', 'draconide', 'tortle', 'tabaxi', 'owlin') and re.search('barba|capelli|trecc|lentiggini', x['r'][1] + x['r'][2]): male.append((n, x['r'][1:3]))
                if v in ('tabaxi', 'kenku', 'orco', 'elfo-ghiacci') and ('Veltania' in x['r'][0].split('.')[0]): male.append((n, x['r'][0]))
                if v == 'tortle' and int(re.search(r'CA (\d+)', x['v'])[1]) < 17: male.append((n, x['v']))
        ok(not male, 'sei persone per ogni razza, nessuna fuori posto', len(male), male[:4])
        await m.select_option('[data-gf=raz]', 'elfo'); await m.select_option('[data-gf=pop]', 'veltania'); await m.click('[data-gp]'); x = await m.evaluate(LEGGI); ok(re.match('Elf[oa] cresciut[oa] a Veltania', x['r'][0]) and 'banditi' in x['r'][0], 'una scelta strana si può fare, e si legge che cosa ne dice il manuale', x['r'][0])
        ok(not await m.evaluate("!!document.querySelector('[data-ga=raz]')"), 'con una razza sola non c’è niente da cambiare'); await m.select_option('[data-gf=raz]', ''); await m.click('[data-gp]')
        a = await m.evaluate(LEGGI); n0 = await m.inner_text('.gnp h3'); await m.click('[data-ga=raz]'); b = await m.evaluate(LEGGI); ok(a['r'][0] != b['r'][0] and a['r'][4:] == b['r'][4:] and n0 == await m.inner_text('.gnp h3'), 'la razza si cambia da sola, il resto della persona resta', a['r'][0], b['r'][0])
        await m.select_option('[data-gf=raz]', 'draconide'); await m.click('[data-gp]'); await m.click('[data-gfi=np]'); await m.wait_for_timeout(300); b = [json.loads(v['b']) for v in nemici(await negozio(m)).values()]; ok(len(b) == 1 and any(x[0] == 'Draconide' and 'soffia' in x[1].lower() for x in b[0].get('tr', [])), 'in campo porta con sé quello che sa fare la sua razza', b)
        await m.evaluate("[...Array(300)].forEach(()=>0)"); await m.select_option('[data-gf=raz]', ''); await m.select_option('[data-gf=pop]', ''); um = 0
        for _ in range(120): await m.click('[data-gp]'); um += (await m.inner_text('.gnr>div >> nth=0')).startswith('Uman')
        ok(55 <= um <= 105, 'senza scegliere, quasi tutti sono umani come nel manuale', um)
    ok(not t.errs, 'nessun errore', t.errs)


async def svuota(ok):
    """Svuotare il campo, o un gruppo intero, con un tocco. E ripensarci."""
    async with Tavolo() as t:
        await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await apri(m); await metti(m, 'band', None, 4); await metti(m, 'lupo', None, 3); await m.click('[data-side=al]'); await metti(m, 'guardia'); await m.click('[data-side=np]'); await m.wait_for_timeout(200)
        st = await negozio(m); o0 = [x['id'] for x in st['scontro/stato']['order']]; n0 = nemici(st); ok(len(o0) == 8, 'otto in campo', len(o0))
        await m.click('.cgr:has-text("Bandit") [data-gx]'); await m.wait_for_timeout(200); st = await negozio(m); ok(len(st['scontro/stato']['order']) == 4 and 'tolti tutti e 4' in await m.inner_text('.bil'), 'un gruppo intero se ne va con un tocco', await m.inner_text('.bil'))
        await m.click('[data-tolx]'); await m.wait_for_timeout(200); st = await negozio(m); ok(sorted(x['id'] for x in st['scontro/stato']['order']) == sorted(o0), 'e torna')
        await m.click('[data-svu]'); await m.wait_for_timeout(250); st = await negozio(m); ok(not st['scontro/stato']['order'] and not nemici(st) and not await m.evaluate("!!document.querySelector('.cgr')") and '8 tolti' in await m.inner_text('.bil'), '«Svuota» toglie tutti, alleati compresi, senza lasciare niente dietro', await m.inner_text('.bil'))
        await m.click('[data-tolx]'); await m.wait_for_timeout(300); st = await negozio(m); ok(sorted(x['id'] for x in st['scontro/stato']['order']) == sorted(o0) and nemici(st) == n0, '«Rimetti» riporta gli stessi, con i loro punti ferita')
        await m.click('[data-svu]'); await m.wait_for_timeout(150); await metti(m, 'lupo'); await m.wait_for_timeout(150); ok(not await m.evaluate("!!document.querySelector('[data-tolx]')") and len((await negozio(m))['scontro/stato']['order']) == 1, 'aggiunto qualcun altro, si riparte da lì')
    ok(not t.errs, 'nessun errore', t.errs)


async def roba(ok):
    """Cianfrusaglie e bottino: niente ripetizioni, e quello che si dà arriva davvero nell'inventario."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gp]'); await m.click('[data-gt=cian]'); V = []
        for _ in range(16): await m.click('#gen [data-gc="6"]'); V += await m.evaluate("[...document.querySelectorAll('.gni b')].map(b=>b.textContent)")
        ok(len(V) == 96 and len(set(V)) == 96, 'novantasei di fila, tutte diverse', len(set(V)))
        x = await m.inner_text('.gni b >> nth=0'); await m.select_option('[data-gd=c0]', 'nerian'); await m.wait_for_timeout(500); I = [v for k, v in (await negozio(m)).items() if k.startswith('inventario/') and v.get('by') == 'm']
        ok(len(I) == 1 and I[0]['o'] == 'nerian' and I[0]['d'] == x and 3 <= len(I[0]['n']) <= 48 and '✓ a Nerian' in await m.inner_text('.gni >> nth=0'), 'consegnata a Nerian', I)
        await m.click('[data-gt=bott]'); male = []
        for g in ('tasche', 'forziere', 'tesoro'):
            await m.click('[data-gg=%s]' % g)
            for L in range(12):
                await m.click('#gen [data-go]'); R = await m.evaluate("[...document.querySelectorAll('.gni')].map(r=>r.innerText)"); tx = ' '.join(R); tit = [r.split('\n')[0] for r in R]
                if re.search(r'undefined|NaN|null', tx) or 'rame' not in R[0] or len(R) < 2 or len(set(tit)) != len(tit) or (g == 'tesoro' and 'Loro vedono' not in tx): male.append((g, tit))
        ok(not male, 'trentasei bottini senza buchi né doppioni', male[:3])
        await m.click('.gni.mg select'); nome = (await m.inner_text('.gni.mg b >> nth=0')); await m.select_option('.gni.mg select >> nth=0', 'comune'); await m.wait_for_timeout(500); st = await negozio(m); y = [v for k, v in st.items() if k.startswith('inventario/') and v.get('ms')]; sg = [v for k, v in st.items() if re.match(r'quaderni/\w+/oggetti/', k)]
        vero = nome.split('non comune')[0].split('raro')[0].strip(); ok(len(y) == 1 and y[0]['o'] == 'comune' and y[0]['d'] and any(vero.lower() in s['seg'].lower() for s in sg), 'un oggetto magico arriva da scoprire, i poteri restano al master', nome, y, sg)
        ok(vero.lower() not in json.dumps(y, ensure_ascii=False).lower() or vero.split(' ')[0] == vero, 'e il nome vero non si vede', vero, y)
        c0 = (st.get('cassa/comune') or {}).get('p', [0, 0, 0, 0]); q = [int(v) for v in re.findall(r'(\d+) (?:rame|argento|oro)', await m.inner_text('.gni b >> nth=0'))]; await m.click('[data-gmo]'); await m.wait_for_timeout(400); c1 = (await negozio(m))['cassa/comune']['p']; ok(sum(c1) - sum(c0) == sum(q), 'le monete vanno nella cassa comune', c0, c1, q)
        l0 = await m.inner_text('.gnc .lv'); await m.click('[data-gl="1"]'); ok('3°' in l0 and '4°' in await m.inner_text('.gnc .lv'), 'il livello è quello del gruppo, e si può cambiare', l0)
    ok(not t.errs, 'nessun errore', t.errs)


async def negozi(ok):
    """Un negozio: merce coi prezzi, niente di rotto; si vende, paga la cassa col resto, il cliente se lo trova nello zaino; la merce ai giocatori e nel Codex."""
    async with Tavolo(store={'cassa/comune': {'p': [0, 5, 60, 0], 'at': 1}}) as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gt=nego]'); await m.click('[data-gt=nego]'); await m.wait_for_selector('[data-nn]'); male = []
        K = await m.evaluate("[...document.querySelectorAll('[data-nf=t] option')].map(o=>o.value).filter(Boolean)"); ok(len(K) == 10, 'dieci tipi di negozio', K)
        for l in ('villaggio', 'citta', 'capitale'):
            await m.select_option('[data-nf=l]', l)
            for k in K:
                await m.select_option('[data-nf=t]', k); await m.click('[data-nn]'); r = await m.evaluate("({t:document.querySelector('.gnx').innerText,n:[...document.querySelectorAll('.gni.nz b')].map(b=>b.firstChild.textContent),p:[...document.querySelectorAll('.nzp')].map(b=>b.textContent),w:(c=>c.scrollWidth-c.clientWidth)(document.querySelector('#cass'))})")
                if re.search(r'undefined|NaN|null|niente$', r['t']) or len(r['n']) < 5 or len(set(r['n'])) != len(r['n']) or not all(re.fullmatch(r'[\d.]+ (oro|argento|rame)( e \d argento| e \d rame)?', p) for p in r['p']) or r['w'] > 1: male.append((k, l, r['n'], r['p'], r['w']))
        ok(not male, 'trenta negozi, tutti in ordine', male[:2])
        await m.select_option('[data-nf=t]', 'erbe'); await m.select_option('[data-nf=l]', 'citta'); await m.click('[data-nn]'); px = await m.evaluate("[...document.querySelectorAll('.gni.nz')].map(r=>[r.querySelector('b').firstChild.textContent,r.querySelector('.nzp').textContent])"); i = [x[0] for x in px].index('Pozione di guarigione'); pr = px[i][1]; ok(45 <= int(pr.split(' ')[0]) <= 75 and 'oro' in pr, 'la pozione di guarigione sta sui 50 oro', pr)
        costo = int(pr.split(' ')[0]) * 100; await m.select_option('.gni.nz >> nth=%d >> select' % i, 'nerian'); await m.wait_for_timeout(500); st = await negozio(m); c = st['cassa/comune']['p']; I = [v for k, v in st.items() if k.startswith('inventario/') and v.get('by') == 'm']
        if costo <= 6050: ok(c[0] + 10 * c[1] + 100 * c[2] == 6050 - costo and len(I) == 1 and I[0]['o'] == 'nerian' and I[0]['n'] == 'Pozione di guarigione', 'paga la cassa, e la pozione è di Nerian', c, I)
        else: ok(c == [0, 5, 60, 0] and not I and 'non bastano' in await m.inner_text('.gnx'), 'se la cassa non basta lo dice, e non dà niente', c, I)
        await m.select_option('[data-nf=t]', 'fabbro'); await m.select_option('[data-nf=l]', 'capitale'); await m.click('[data-nn]'); caro = await m.evaluate("(()=>{let b=0,v=0;document.querySelectorAll('.nzp').forEach((x,i)=>{const n=+x.textContent.split(' ')[0].replace('.','');if(/oro/.test(x.textContent)&&n>v){v=n;b=i}});return [b,v]})()"); p0 = (await negozio(m))['cassa/comune']['p']; await m.select_option('.gni.nz >> nth=%d >> select' % caro[0], 'comune'); await m.wait_for_timeout(400)
        ok((await negozio(m))['cassa/comune']['p'] == p0 and 'non bastano' in await m.inner_text('.gnx'), 'senza soldi non si compra', caro); await m.click('[data-np]'); await m.select_option('.gni.nz >> nth=%d >> select' % caro[0], 'comune'); await m.wait_for_timeout(400); st = await negozio(m); ok(st['cassa/comune']['p'] == p0 and any(v.get('o') == 'comune' and v.get('by') == 'm' for k, v in st.items() if k.startswith('inventario/')), 'se paga qualcuno di tasca sua, la cassa non si tocca')
        a = await m.inner_text('.nzp >> nth=2'); await m.click('[data-ns]'); b = await m.inner_text('.nzp >> nth=2'); ok(a != b, 'lo sconto abbassa i prezzi', a, b)
        await m.click('[data-nm]'); await m.wait_for_timeout(500); g = [v for k, v in (await negozio(m)).items() if k.startswith('messaggi/')]; ok(len(g) == 1 and 'Merce | Prezzo' in g[0]['testo'] and 'Pugnale | ' in g[0]['testo'] and 'Nasconde' not in g[0]['testo'], 'la merce arriva a tutti', g)
        await m.click('[data-nc]'); await m.wait_for_timeout(500); d = [v for k, v in (await negozio(m)).items() if re.match(r'quaderni/\w+/codex/', k)]; ok(len(d) == 1 and d[0]['c'] == 'attivita' and d[0]['tp'] == 'Bottega' and 'Pugnale | ' in d[0]['f']['offre'], 'nel Codex è una bozza, col listino', d); await m.click('.gnx [data-gcx]'); await m.wait_for_timeout(500); ok(await m.is_visible('#p-codex') and d[0]['t'] in await m.evaluate("[...document.querySelectorAll('#cxe input')].map(i=>i.value).join('|')"), '«Apri nel Codex» ci porta davvero')
    ok(not t.errs, 'nessun errore', t.errs)


async def kaos(ok):
    """Gli effetti del Kaos: dadi già tirati, tiro salvezza ai telefoni, testo a tutti."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gp]'); await m.click('[data-gt=kaos]'); V = []
        for k in ('lieve', 'forte', 'violento'):
            await m.click('[data-gk=%s]' % k)
            for _ in range(33): await m.click('[data-gz]'); V.append(await m.inner_text('.gnk p'))
        ok(len({re.sub(r'\(\d+\)', '', v) for v in V}) == 99 and not [v for v in V if re.search(r'undefined|NaN|[\x00-\x08]', v)], 'novantanove effetti, tutti diversi', len(set(V)))
        ok(any(re.search(r'\dd\d+ \(\d+\)', v) for v in V), 'i dadi hanno già il loro risultato')
        for _ in range(40):
            if await m.evaluate("!!document.querySelector('[data-gts]')&&/danni/.test(document.querySelector('.gnd').textContent)"): break
            await m.click('[data-gz]')
        for x in ('johan', 'shamat', 'coco'): await m.click('[data-gw=%s]' % x)
        d = int(re.search(r'(\d+) danni', await m.inner_text('.gnd'))[1]); await m.click('[data-gts]'); await m.wait_for_timeout(400); r = [v for k, v in (await negozio(m)).items() if k.startswith('richieste/') and v.get('t') == 'save']
        ok(len(r) == 1 and r[0]['a'] == ['nerian'] and r[0]['dmg'] == d and r[0]['dc'] in (13, 14), 'il tiro si chiede solo a chi serve, con i danni', r); ok('Nerian' in await m.inner_text('#gen .rq'), 'e il risultato si aspetta lì')
        tx = await m.inner_text('.gnk p'); await m.click('[data-gmx]'); await m.wait_for_timeout(500); g = [v for k, v in (await negozio(m)).items() if k.startswith('messaggi/')]; ok(len(g) == 1 and g[0]['to'] == 'tutti' and g[0]['testo'] == tx and '\x01' not in g[0]['testo'], '«Scrivilo a tutti» manda lo stesso testo', g, tx)
    ok(not t.errs, 'nessun errore', t.errs)


async def difficolta(ok):
    """Bilanciare con un tocco: cambiano numero e forza, si torna indietro, e l'impossibile viene detto."""
    async with Tavolo() as t:
        m = await t.master(); await m.bring_to_front(); await apri(m); await metti(m, 'band', None, 4); T0 = await m.inner_text('.cgr'); N = ['Facilissimo', 'Facile', 'Medio', 'Duro', 'Mortale']; q = []
        async def porta(k):
            await m.click('[data-bil=%s]' % k); await m.wait_for_function("document.querySelector('.prs')&&document.querySelector('.bil')&&!document.querySelector('[data-bil][disabled]')", timeout=15000); await m.wait_for_timeout(120); return (await m.evaluate("document.querySelector('.prs h4').firstChild.textContent")).strip()
        for i, k in enumerate(('f0', 'f1', 'f2', 'f3', 'f4')):
            g = await porta(k); st = await negozio(m); v = nemici(st); q.append(sum(x['hpM'] for x in v.values())); ok(g == N[i] and len(v) == len(st['scontro/stato']['order']) <= 10, 'quattro banditi portati a «%s»' % N[i], g, len(v), await m.inner_text('.bil'))
        ok(q == sorted(q) and q[-1] > q[0] * 2, 'e ogni volta sono di più o più forti', q)
        await m.click('[data-bilx]'); await m.wait_for_timeout(300); ok(await m.inner_text('.cgr') == T0 and not await m.evaluate("!!document.querySelector('.bil')"), '«Rimetti com’era» rimette com’era', T0, await m.inner_text('.cgr'))
        for _ in range(4): await m.click('.cgr [data-gm]'); await m.wait_for_timeout(50)
        await m.click('[data-side=al]'); await metti(m, 'guardia'); await m.click('[data-side=np]'); await metti(m, 'drago rosso giov'); g = await porta('f1'); tx = await m.inner_text('.bil'); o = (await negozio(m))['scontro/stato']['order']
        ok(g not in ('Facile', 'Facilissimo') and 'non viene' in tx, 'un drago non diventa facile, e lo dice', g, tx); ok([x['n'] for x in o if x['id'].startswith('al:')] == ['Guardia'] and len(o) == 2, 'gli alleati restano dove sono', o)
        await m.click('#via'); await m.wait_for_timeout(400); ok(not await m.evaluate("!!document.querySelector('[data-bil]')"), 'a scontro iniziato non si tocca più')
    ok(not t.errs, 'nessun errore', t.errs)


async def preparato(ok):
    """Uno scontro da zero, da luogo, ora e difficoltà."""
    async with Tavolo() as t:
        await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await apri(m); await m.click('[data-ppa]'); await m.wait_for_selector('[data-ppd=molo]', timeout=6000); await m.click('[data-ppd=molo]'); await m.click('[data-ppo=n]'); await m.click('[data-ppk=f2]'); await m.click('.ppr [data-ppg]')
        att = "document.querySelector('.sit')&&document.querySelector('.prs')&&![...document.querySelectorAll('[data-prv]')].some(b=>/Un momento/.test(b.textContent))"
        await m.wait_for_function(att, timeout=15000); s1 = await m.inner_text('.sit b'); ok('moli' in s1.lower() and 'notte' in s1.lower(), 'dice chi, dove e quando', s1); g = [(await m.evaluate("document.querySelector('.prs h4').firstChild.textContent")).strip()]; V = [s1]
        for _ in range(5): await m.click('.sit [data-ppg]'); await m.wait_for_timeout(200); await m.wait_for_function(att, timeout=15000); await m.wait_for_timeout(200); V.append(await m.inner_text('.sit b')); g.append((await m.evaluate("document.querySelector('.prs h4').firstChild.textContent")).strip())
        ok(len(set(V)) >= 5, '«Un altro» cambia davvero', V); ok(sum(x == 'Medio' for x in g) >= 5, 'la difficoltà è quella chiesta', g)
        p0 = await m.inner_text('.sit p'); await m.click('[data-ppt]'); await m.wait_for_timeout(200); ok(await m.inner_text('.sit p') != p0, 'si cambia solo la situazione'); await m.reload(); await m.wait_for_timeout(1300); await apri(m); ok(await m.inner_text('.sit b') == V[-1], 'dopo un ricaricamento è ancora lì')
        ok((await m.inner_text('.sit p'))[:40] not in pubblico(await negozio(m)), 'e i giocatori non la leggono'); await m.click('[data-svu]'); await m.wait_for_timeout(200); ok(not (await negozio(m))['scontro/stato']['order'] and not await m.evaluate("!!document.querySelector('.sit')"), '«Svuota» toglie anche la situazione'); await m.click('[data-tolx]'); await m.wait_for_timeout(300); ok(await m.inner_text('.sit b') == V[-1], 'e «Rimetti» la riporta')
    ok(not t.errs, 'nessun errore', t.errs)


async def profili(ok):
    """I numeri di riserva della stima sono gli stessi che mandano le schede, a ogni livello."""
    async with Tavolo() as t:
        m = await t.master(); S = await m.evaluate("(async()=>(await " + MOD + "('prova')).SCHEDE)()")
        for k in CHI:
            p = await t.scheda(k)
            for L in (3, 4, 5):
                await p.evaluate("L=>{const S=window.__eco.S();S.L=L;window.__eco.refresh();S.hp=window.__eco.D().hpMax}", L); s = await p.evaluate("(()=>{const s=window.__eco.sum();return [s.hpM,s.ac,JSON.parse(s.pv||'{}')]})()"); ok(S[k][str(L)] == s, '%s al %d° livello' % (k, L), S[k][str(L)], s)
    ok(not t.errs, 'nessun errore', t.errs)


async def ordine(ok):
    """L'inventario del master: le cose in comune in una fascia in alto, i quattro zaini allineati sotto."""
    I = {'inventario/%s%d' % (o, i): {'o': o, 'n': 'Oggetto %d' % i, 'q': 1, 'd': '', 'vis': 'g', 'by': o if o != 'comune' else 'm', 'at': 1, 'c': 1} for o, n in (('comune', 6), ('johan', 14), ('shamat', 9), ('coco', 11), ('nerian', 3)) for i in range(n)}
    async with Tavolo(store=I) as t:
        m = await t.master(); await m.bring_to_front(); await comando(m, 'inv', '.ivc')
        for w, h in ((1920, 960), (1366, 768)):
            await m.set_viewport_size({'width': w, 'height': h}); await m.wait_for_timeout(250); r = await m.evaluate("[...document.querySelectorAll('.ivc')].map(x=>{const b=x.getBoundingClientRect();return [Math.round(b.left),Math.round(b.top),Math.round(b.right),Math.round(b.bottom)]})")
            ok(len(r) == 5 and r[0][2] - r[0][0] > 1.9 * (r[1][2] - r[1][0]) and r[0][3] <= r[1][1], 'a %d: «In comune» è una fascia sopra gli altri' % w, r)
            ok(r[1][1] == r[2][1] and r[3][1] == r[4][1] and r[1][0] == r[3][0] and r[2][2] == r[4][2] == r[0][2] and r[1][3] == r[2][3], 'e gli altri quattro sono allineati a due a due', r)
        ok(await m.evaluate("(()=>{const c=document.querySelector('#cass');return c.scrollWidth-c.clientWidth})()") <= 1, 'niente esce di lato')
    ok(not t.errs, 'nessun errore', t.errs)



async def trappole(ok):
    """Le trappole: ogni combinazione ha la sua, i numeri sono quelli delle tabelle, il tiro e i danni arrivano ai telefoni, si tengono per la sessione."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await comando(m, 'gen', '[data-gt=trap]'); await m.click('[data-gt=trap]'); await m.wait_for_selector('[data-rn]')
        r = await m.evaluate("(async()=>{const im=" + MOD + """,m=await im('trappole'),g=await im('tranelli'),co=new Set((await im('condizioni')).CONDS.map(x=>x[0])),no=[],pochi=[];let c=0;
          for(const [am] of g.AMBIENTI)for(const [lu] of g.LUOGHI)for(const [pu] of g.PUNTI)for(const [k] of g.GRAVI)for(const [chi] of g.CHI){c++;const a=m.adatte({am,lu,pu,g:k,chi,m:''}),q=[am,lu,pu,k,chi].join();if(!a.ok)no.push(q);if(a.l.length<4)pochi.push(q)}
          const F=g.TRAPPOLE.find(x=>x.k==='statua-del-soffio-di-fuoco'),N=[1,4,5,10,11,16,17,20].map(L=>[1,2,3].map(k=>{const x=m.numeri(F,k,L);return x.cd+' '+x.dd}).join(' '));
          return {c,no,pochi,N,n:g.TRAPPOLE.length,cond:g.TRAPPOLE.flatMap(x=>Object.values(x.e).map(e=>e.c)).filter(x=>x&&!co.has(x))}})()""")
        ok(r['c'] == 1728 and not r['no'] and not r['pochi'], 'ambiente, luogo, punto, effetto e chi: ogni combinazione ne ha almeno quattro', r['c'], r['no'][:5], r['pochi'][:5]); ok(r['n'] >= 75 and not r['cond'], 'le condizioni sono quelle vere', r['n'], r['cond'])
        ok(r['N'][0] == '10 1d10 12 1d10 16 4d10' and r['N'][2] == '10 2d10 13 2d10 17 10d10' and r['N'][0] == r['N'][1] and r['N'][7] == '11 10d10 15 10d10 19 24d10', 'CD e danni seguono le tabelle ufficiali', r['N'])
        V = set(); male = []
        for f, v in (('am', 'p'), ('lu', 'g'), ('pu', 'p'), ('g', '3'), ('chi', 'm')): await m.select_option('[data-rf=%s]' % f, v)
        for _ in range(12):
            await m.click('[data-rn]'); x = await m.inner_text('.gnp'); V.add(await m.inner_text('.gnp h3'))
            if not re.search('Su un ponte di roccia, in grotta, in una palude', x) or not re.search('messa da mostri|roba di mostri', x) or not await m.evaluate("document.querySelector('[data-rg=\"3\"]').classList.contains('on')"): male.append(x[:200])
        ok(not male and len(V) >= 4, 'chiesta una trappola precisa, esce quella, e non sempre la stessa', male[:2], V)
        for f in ('am', 'lu', 'pu', 'g', 'chi'): await m.select_option('[data-rf=%s]' % f, '')
        male = []; V = set()
        for _ in range(90):
            await m.click('[data-rn]'); x = await m.inner_text('#gen .gnx'); V.add(await m.inner_text('.gnp h3'))
            if re.search(r'undefined|NaN|[{}]|\bnull\b|\bc’è (macerie|ossa)', x): male.append(x[:300])
        ok(not male and len(V) > 45, 'novanta pescate, senza buchi nel testo e quasi mai uguali', male[:1], len(V)); ok(len(await m.query_selector_all('[data-rr]')) == 6, 'le ultime sei restano sotto')
        await m.select_option('[data-rf=m]', 'g'); await m.select_option('[data-rf=chi]', 'n'); await m.select_option('[data-rf=g]', '3'); await m.click('[data-rn]'); ok(await m.inner_text('.gnp h3') in ('Sacca di Kaos', 'Lumini nella nebbia'), 'magica e senza autore: esce una delle due')
        await m.select_option('[data-rf=lu]', 'a'); await m.select_option('[data-rf=chi]', 'u'); await m.select_option('[data-rf=pu]', 'c'); await m.select_option('[data-rf=m]', 'n'); await m.select_option('[data-rf=am]', 'd'); await m.click('[data-rn]'); ok('non ce n’è una: questa è la più vicina. Cambia' in await m.inner_text('#gen .gnx'), 'se una condizione non si può accontentare, lo dice', (await m.inner_text('#gen .gnx'))[-900:])
        # chi la nota: la passiva arriva dalla scheda
        await m.evaluate("window.__trappole.mostra('fossa-coperta')"); await m.wait_for_timeout(200); x = await m.inner_text('.gnp'); pp = await n.evaluate('__ecoSheet.D().pp') if await n.evaluate("!!(window.__ecoSheet&&__ecoSheet.D)") else None
        ok('Percezione, CD 10' in x and re.search(r'Senza cercare la nota: Nerian \(\d+\)', x), 'dice chi la nota senza cercarla', x[:500], pp); await m.click('[data-rb]'); y = await m.inner_text('.gnp'); a, b = [int(re.search(r'Nerian(?: \(|, con )(\d+)', z)[1]) for z in (x, y)]; ok(b == a - 5, 'con poca luce la passiva cala di cinque', a, b)
        # tiro salvezza, danni, condizione
        async def pf(): return await n.evaluate("+document.querySelector('#v-hp b').textContent.replace(/\\D.*/,'')") if await n.query_selector('#v-hp b') else None
        await m.click('[data-rg="2"]'); await m.click('[data-rq]'); ok('Tocca prima' in await m.inner_text('.trz'), 'senza bersaglio non parte niente'); await m.click('[data-rw=nerian]'); await m.fill('[data-f=trd]', '4'); await m.click('[data-rq]'); await m.wait_for_timeout(500)
        q = [(k, v) for k, v in (await negozio(m)).items() if k.startswith('richieste/')]; ok(len(q) == 1 and q[0][1]['ab'] == 'des' and q[0][1]['dmg'] == 4 and q[0][1]['a'] == ['nerian'] and q[0][1]['why'] == 'una trappola' and 'half' not in q[0][1], 'il tiro parte con i danni scritti dal master, senza svelare che trappola è', q)
        ok('Nerian' in await m.inner_text('#gen .rq') and not await m.query_selector('[data-rc]'), 'il risultato si aspetta lì'); await m.fill('#gen .rq input', '3'); await m.click('#gen .rq [data-man]'); await m.wait_for_timeout(600)
        st = await negozio(m); ok(any(k.startswith('risposte/') and v.get('nerian', {}).get('v') == 3 for k, v in st.items()) and '−4 PF' in await m.inner_text('#gen .rq'), 'il risultato detto a voce si segna anche da qui', await m.inner_text('#gen .rq'))
        ok(any(k == 'cmd/nerian' and any(c.get('n') == 4 and c.get('t') == 'dmg' for c in (v.get('q') or {}).values()) for k, v in st.items()) or 'cmd/nerian' in st, 'i danni partono verso la scheda', st.get('cmd/nerian')); ok('Segna «Prono» a Nerian' in await m.inner_text('.trz'), 'e la condizione si può segnare a chi ha fallito', await m.inner_text('.trz')); await m.click('[data-rc]'); await m.wait_for_timeout(700)
        ok(await n.evaluate("document.body.innerText.includes('Prono')"), 'sulla scheda di Nerian compare «Prono»'); await m.click('[data-rx]'); await m.wait_for_timeout(600); e = sorted([v for k, v in (await negozio(m)).items() if k.startswith('effetti/')], key=lambda v: v['at']); ok(len(e) == 2 and e[0]['on'] and not e[1]['on'], '«Togli» la toglie', e)
        # il telefono risponde e il pannello si aggiorna da solo
        await m.click('[data-rq]'); await m.wait_for_timeout(300); await n.bring_to_front(); await n.wait_for_timeout(500); await n.evaluate('window.__q=[20]'); await n.click('#tv [data-a=tira]'); await n.wait_for_timeout(5600); await m.bring_to_front(); await m.wait_for_timeout(300); x = await m.inner_text('#gen .rq'); ok(re.search(r'Nerian\s*\d+', x) and re.search(r'nessun danno|−\d+ PF', x), 'la risposta del telefono compare senza toccare niente', x)
        # allarmi: niente da tirare, niente blocco rosso
        await m.evaluate("window.__trappole.mostra('allarme-silenzioso')"); await m.wait_for_timeout(150); x = await m.inner_text('.gnp'); ok(not await m.query_selector('.trz') and 'Percezione, CD' not in x and 'Nessun tiro' in x, 'un allarme non chiede tiri', x[:300])
        # tiro per colpire
        await m.evaluate("window.__trappole.mostra('balestra-sotto-il-telo')"); await m.wait_for_timeout(150); await m.click('[data-rg="1"]'); await m.click('[data-rw="*"]'); await m.click('[data-rt]'); x = await m.inner_text('.trh'); ok(x.count('colpito') + x.count('mancato') == 4 and re.search(r'Nerian \d+ contro CA \d+', x), 'il tiro per colpire si confronta con la CA della scheda', x)
        # tenuta per la sessione e riaperta
        sid = await m.evaluate("window.__ecoNewSes()"); await m.wait_for_timeout(300); await m.evaluate("window.__trappole.mostra('tagliola')"); await m.wait_for_timeout(150); a = await m.inner_text('.trv'); h = await m.inner_text('.gnp p')
        await m.select_option('[data-rs]', sid); await m.wait_for_timeout(500); g = [v for k, v in (await negozio(m)).items() if k.endswith('/prep/' + sid)]; mm = (g[0].get('mod') if g else None) or []
        ok(len(mm) == 1 and mm[0]['t'] == 'trappola' and mm[0]['f']['nome'] == 'Tagliola' and mm[0]['f']['vista'] == a and 'Percezione, CD' in mm[0]['f']['cerca'], 'finisce nella preparazione, scritta per intero', mm); ok('denti si chiudono' not in pubblico(await negozio(m)), 'e fuori dal quaderno del master non si legge')
        await m.evaluate("window.__trappole.mostra('totem-dei-ringhi')"); await m.wait_for_timeout(100); await m.evaluate("window.__trappole.apri(%s)" % json.dumps(mm[0]['ref'])); await m.wait_for_timeout(150); ok(await m.inner_text('.gnp h3') == 'Tagliola' and await m.inner_text('.gnp p') == h, 'e si riapre com’era', await m.inner_text('.gnp p'), h)
        await m.keyboard.press('Escape'); await m.evaluate("window.__ecoOpenSes(%s)" % json.dumps(sid)); await m.wait_for_timeout(500); await m.click('.ss[data-id="%s"] .mtr' % sid); await m.wait_for_timeout(300); ok(await m.is_visible('#gen .gnp') and await m.inner_text('.gnp h3') == 'Tagliola', 'dalla sessione, «Falla scattare» la porta qui')
        # dalla ricerca
        await m.keyboard.press('Escape'); await m.evaluate('window.__cerca.apri()'); await m.wait_for_timeout(500); await m.fill('#crc input', 'gradino falso'); await m.wait_for_timeout(200); ok('Trappola' in await m.inner_text('.crr >> nth=0'), 'si trova anche con la ricerca'); await m.keyboard.press('Enter'); await m.wait_for_timeout(300); ok(await m.inner_text('.gnp h3') == 'Gradino falso', 'e si apre nel Generatore')
    ok(not t.errs, 'nessun errore', t.errs)
    # in uno scontro la condizione sta anche nella riga di chi l'ha presa
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await apri(m); await metti(m, 'lupo'); await m.click('#via'); await m.wait_for_timeout(500); await m.evaluate("window.__regia.segna(['nerian'],'Trattenuto',true,'una trappola')"); await m.wait_for_timeout(400)
        o = (await negozio(m))['scontro/stato']['order']; e = [x for x in o if x['id'] == 'pg:nerian']; ok(e and [c['c'] for c in e[0].get('cd', [])] == ['Trattenuto'], 'la condizione entra nello scontro', o); await m.evaluate("window.__regia.segna(['nerian'],'Trattenuto',false)"); await m.wait_for_timeout(400); e = [x for x in (await negozio(m))['scontro/stato']['order'] if x['id'] == 'pg:nerian']; ok(e and not e[0].get('cd'), 'e ne esce')
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [incantesimi, oggetti, magia, persone, razze, svuota, roba, negozi, trappole, kaos, difficolta, preparato, profili, ordine]
