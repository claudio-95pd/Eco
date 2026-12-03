import asyncio, json, sys
from playwright.async_api import async_playwright

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
fails = []

def check(cond, msg):
    if not cond:
        fails.append(msg)
        print('  FAIL', msg)

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for k in ['johan', 'shamat', 'coco', 'nerian']:
            print('==', k)
            ctx = await b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, reduced_motion='reduce')
            pg = await ctx.new_page()
            errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)))
            pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
            await pg.goto(f'file://{OUT}/{k}.html')
            await pg.wait_for_timeout(500)
            S = lambda: pg.evaluate('window.__eco.S()')
            D = lambda: pg.evaluate('JSON.parse(JSON.stringify(window.__eco.D(),(k,v)=>typeof v==="function"?undefined:v))')
            async def toast():
                return await pg.evaluate("document.querySelector('#toast').classList.contains('on')?document.querySelector('#toast').innerText:''")
            async def tb(text):
                await pg.locator('#toast .tb button', has_text=text).first.click()
                await pg.wait_for_timeout(250)
            async def tabb(t):
                await pg.click(f'nav button[data-v={t}]')
                await pg.wait_for_timeout(150)

            # 1 iniziativa dall'intestazione
            await pg.click('#v-ini'); await pg.wait_for_timeout(450)
            t = await toast(); check('Iniziativa' in t, f'{k}: iniziativa non tirata: {t!r}')
            # toast sopra tutto
            top = await pg.evaluate("(()=>{const r=document.querySelector('#toast').getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+12);return !!(e&&e.closest('#toast'))})()")
            check(top, f'{k}: toast coperto')
            # 2 prova di caratteristica
            await pg.click('#s-scheda .ab >> nth=0'); await pg.wait_for_timeout(350)
            check('Prova di Forza' in await toast(), f'{k}: prova di forza')
            # 3 condizione avvelenato → svantaggio
            await tabb('scontro')
            await pg.click('[data-a=cond][data-v=Avvelenato]'); await pg.wait_for_timeout(200)
            await tabb('scheda')
            await pg.click('#s-scheda .ab >> nth=1'); await pg.wait_for_timeout(350)
            t = await toast(); check('svantaggio: avvelenato' in t, f'{k}: svantaggio da avvelenato mancante: {t!r}')
            await tb('Normale'); t = await toast(); check('svantaggio' not in t.split('\n')[1] if '\n' in t else True, f'{k}: override normale')
            await tabb('scontro')
            await pg.click('[data-a=cond][data-v=Avvelenato]'); await pg.wait_for_timeout(200)
            check(not (await S())['cond'].get('Avvelenato'), f'{k}: avvelenato non rimosso')
            # 4 attacco con danni
            await pg.click('#s-scontro [data-a=atk] >> nth=0'); await pg.wait_for_timeout(450)
            t = await toast(); check('danni' in t, f'{k}: attacco senza danni: {t!r}')
            if k == 'johan':
                await tb('Punizione 1°')
                s = await S(); check(s['slots'].get('1') == 1, f'johan: slot non speso dalla punizione {s["slots"]}')
                check('Totale danni' in await toast(), 'johan: totale danni mancante')
                await tb('Annulla'); s = await S(); check(not s['slots'].get('1'), 'johan: annulla punizione')
                # Nome del Traditore → vantaggio
                await pg.locator('[data-a=resact]', has_text='Nome del Traditore').click(); await pg.wait_for_timeout(250)
                s = await S(); check('traitor' in s['fx'], 'johan: traditore non attivo')
                await pg.click('#s-scontro [data-a=atk] >> nth=0'); await pg.wait_for_timeout(400)
                t = await toast(); check('vantaggio: nome del traditore' in t, f'johan: vantaggio traditore: {t!r}')
                await tb('Normale')
                # imposizione su di sé
                await pg.fill('#hp-n', '10'); await pg.click('[data-a=hp][data-v=dmg]'); await pg.wait_for_timeout(200)
                await pg.fill('#loh-n', '6'); await pg.click('[data-a=loh][data-v=self]'); await pg.wait_for_timeout(200)
                s = await S(); check(s['hp'] == 24 and s['res'].get('loh') == 6, f'johan: imposizione {s["hp"]} {s["res"]}')
                # Grido di Fedeltà dopo riposo breve
            if k == 'coco':
                t = await toast(); check('psichici' in t, f'coco: marchio mancante: {t!r}')
            if k == 'nerian':
                check(not await pg.is_visible('nav button[data-v=magia]'), 'nerian: scheda magia visibile')
                await pg.click('#v-dc'); await pg.wait_for_timeout(350)
                check('Percezione' in await toast(), 'nerian: percezione dall intestazione')
                await pg.locator('[data-a=resact]', has_text='Designa la preda').click(); await pg.wait_for_timeout(250)
                s = await S(); check('prey' in s['fx'] and s['res'].get('prey') == 1, f'nerian: preda {s["fx"]} {s["res"]}')
                await pg.click('#s-scontro [data-a=atk] >> nth=0'); await pg.wait_for_timeout(400)
                t = await toast(); check('vantaggio:' not in t, f'nerian: vantaggio senza alleato: {t!r}')
                await pg.click('[data-a=fx][data-v=pack]'); await pg.wait_for_timeout(200)
                await pg.click('[data-a=fx][data-v=gwm]'); await pg.wait_for_timeout(200)
                await pg.click('#s-scontro [data-a=atk] >> nth=0'); await pg.wait_for_timeout(400)
                t = await toast(); check('vantaggio: alleato accanto alla preda' in t and 'colpo potente' in t and '+10' in t, f'nerian: preda+colpo potente: {t!r}')
                hp0 = (await S())['hp']
                await pg.locator('[data-a=resact]', has_text='Recupera').click(); await pg.wait_for_timeout(250)
                s = await S(); check(s['res'].get('sw') == 1, 'nerian: recuperare energie')
                await pg.locator('[data-a=resact]', has_text='Nuova preda').click(); await pg.wait_for_timeout(250)
                s = await S(); check(s['res'].get('prey') == 1, f'nerian: nuova preda ha speso {s["res"]}')
            else:
                # 5 lancio con slot
                await tabb('magia')
                name = {'johan': 'Benedizione', 'shamat': 'Benedizione', 'coco': 'Sortilegio'}[k]
                await pg.evaluate(f"[...document.querySelectorAll('#s-magia details')].find(d=>d.querySelector('.nm').textContent==='{name}').open=true")
                await pg.click(f'#s-magia [data-a=cast][data-v="{name}"]'); await pg.wait_for_timeout(300)
                t = await toast()
                if 'Senza slot' in t or '1° ·' in t:
                    await pg.click('#toast .tb button >> nth=0'); await pg.wait_for_timeout(300)
                s = await S(); check(s['conc'] == name, f'{k}: concentrazione non impostata: {s["conc"]!r}')
                fxid = {'johan': 'bless', 'shamat': 'bless', 'coco': 'hex'}[k]
                check(fxid in s['fx'] and s['fx'][fxid]['own'] == 1, f'{k}: effetto {fxid} non attivo {s["fx"]}')
                await tabb('scontro')
                await pg.click('#s-scontro [data-a=atk] >> nth=0'); await pg.wait_for_timeout(400)
                t = await toast()
                if k == 'coco':
                    check('necrotici' in t, f'coco: sortilegio non nei danni: {t!r}')
                else:
                    check('Benedizione +' in t, f'{k}: benedizione non nel tiro: {t!r}')
            # 6 danno con concentrazione
            await pg.fill('#hp-n', '9'); await pg.click('[data-a=hp][data-v=dmg]'); await pg.wait_for_timeout(300)
            if k != 'nerian':
                t = await toast(); check('Concentrazione' in t, f'{k}: prova di concentrazione non proposta: {t!r}')
                await pg.locator('#toast .tb button', has_text='Tira').click(); await pg.wait_for_timeout(350)
                t = await toast(); check('mantenuta' in t or 'si interrompe' in t, f'{k}: esito concentrazione: {t!r}')
            # 7 round
            await pg.click('[data-a=round][data-v=start]'); await pg.wait_for_timeout(250)
            s = await S(); check(s['round'] == 1, f'{k}: round non iniziato')
            await pg.click('[data-a=round][data-v=next]'); await pg.wait_for_timeout(200)
            s = await S(); check(s['round'] == 2, f'{k}: nuovo turno')
            await pg.click('[data-a=round][data-v=end]'); await pg.wait_for_timeout(200)
            s = await S(); check(s['round'] == 0, f'{k}: fine scontro')
            # 8 a terra, tiro contro morte, cura
            await pg.fill('#hp-n', '200'); await pg.click('[data-a=hp][data-v=dmg]'); await pg.wait_for_timeout(250)
            t = await toast(); check('morte istantanea' in t, f'{k}: danno massiccio non segnalato')
            s = await S(); check(s['hp'] == 0 and s['cond'].get('Privo di sensi'), f'{k}: non a terra {s["hp"]}')
            urgent = await pg.evaluate("!!document.querySelector('#s-scontro .card.urgent')")
            check(urgent, f'{k}: carta tiri contro morte non in cima')
            await pg.locator('#toast .tb button', has_text='Annulla').click(); await pg.wait_for_timeout(200)
            s = await S(); check(s['hp'] > 0, f'{k}: annulla danno')
            s = await S(); await pg.fill('#hp-n', str(s['hp'] + s['thp'] + 2)); await pg.click('[data-a=hp][data-v=dmg]'); await pg.wait_for_timeout(200)
            await pg.click('[data-a=death]'); await pg.wait_for_timeout(350)
            s = await S(); check(sum(s['ds']) > 0 or s['hp'] == 1, f'{k}: tiro contro morte {s["ds"]}')
            await pg.fill('#hp-n', '5'); await pg.click('[data-a=hp][data-v=heal]'); await pg.wait_for_timeout(200)
            s = await S(); check(s['hp'] >= 5 and not s['cond'].get('Privo di sensi') and s['ds'] == [0, 0], f'{k}: cura da terra {s["hp"]} {s["ds"]}')
            # 9 riposo breve + dado vita
            await pg.click('[data-a=rest][data-v=short]'); await pg.wait_for_timeout(150)
            await pg.click('[data-a=rest][data-v=short]'); await pg.wait_for_timeout(250)
            t = await toast(); check('Riposo breve' in t, f'{k}: riposo breve')
            hp0 = (await S())['hp']
            await pg.locator('#toast .tb button', has_text='Dado Vita').click(); await pg.wait_for_timeout(250)
            s = await S(); check(s['hd'] == 1 and s['hp'] >= hp0, f'{k}: dado vita {s["hd"]} {s["hp"]}')
            if k == 'shamat':
                t = await toast(); check('Pane della Settima Sfornata' in t, f'shamat: bonus del pane mancante: {t!r}')
            # 10 riposo lungo
            await pg.click('[data-a=rest][data-v=long]'); await pg.wait_for_timeout(150)
            await pg.click('[data-a=rest][data-v=long]'); await pg.wait_for_timeout(250)
            s = await S(); d = await D()
            check(s['hp'] == d['hpMax'] and s['hd'] == 0 and not s['conc'] and not s['fx'] and not any(s['res'].values()), f'{k}: riposo lungo {s["hp"]} {s["hd"]} {s["res"]}')
            # 11 personaggio specifico
            if k == 'shamat':
                await tabb('magia')
                await pg.evaluate("[...document.querySelectorAll('#s-magia details')].find(d=>d.querySelector('.nm').textContent==='Cura Ferite').open=true")
                await pg.click('#s-magia [data-a=cast][data-v="Cura Ferite"]'); await pg.wait_for_timeout(250)
                t = await toast(); check('1° ·' in t and '2° ·' in t, f'shamat: scelta slot mancante: {t!r}')
                await pg.locator('#toast .tb button', has_text='2° ·').click(); await pg.wait_for_timeout(250)
                await pg.locator('#toast .tb button', has_text='Cura').click(); await pg.wait_for_timeout(400)
                t = await toast(); check('2d8+6' in t, f'shamat: cura al 2° livello: {t!r}')
                await tabb('scontro')
                await pg.click('[data-a=cast][data-v="Arma Spirituale"]'); await pg.wait_for_timeout(250)
                t = await toast()
                if '1° ·' in t or '2° ·' in t:
                    await pg.click('#toast .tb button >> nth=0'); await pg.wait_for_timeout(250)
                s = await S(); check('sw' in s['fx'], 'shamat: arma spirituale non attiva')
                live = await pg.evaluate("!!document.querySelector('#s-scontro .atk.live [data-a=atk]')")
                check(live, 'shamat: arma spirituale senza tiro per colpire')
                await pg.locator('[data-a=resact]', has_text='Cura').click(); await pg.wait_for_timeout(250)
                s = await S(); check(s['res'].get('kit') == 1, f'shamat: kit {s["res"]}')
            if k == 'coco':
                await pg.click('[data-a=fear]'); await pg.wait_for_timeout(200)
                check(await pg.evaluate("document.body.classList.contains('fear')"), 'coco: paura non attiva')
                await tabb('magia')
                await pg.evaluate("[...document.querySelectorAll('#s-magia details')].find(d=>d.querySelector('.nm').textContent==='Luce').open=true")
                await pg.wait_for_timeout(250)
                check(not (await S())['fear'], 'coco: la luce non scaccia il buio')
                await pg.evaluate("[...document.querySelectorAll('#s-magia details')].find(d=>d.querySelector('.nm').textContent==='Sussurri Dissonanti').open=true")
                await pg.click('#s-magia [data-a=cast][data-v="Sussurri Dissonanti"]'); await pg.wait_for_timeout(250)
                t = await toast(); check('Psichici 4d6' in t, f'coco: sussurri al livello del patto: {t!r}')
                await pg.locator('[data-a=sproll]').first.click() if False else None
            if k == 'johan':
                await tabb('scontro')
                await pg.locator('[data-a=resact]', has_text='Grido di Fedeltà').click(); await pg.wait_for_timeout(250)
                s = await S(); check(s['thp'] == 3, f'johan: grido {s["thp"]}')
                await pg.click('[data-a=smiterow][data-v="1"]'); await pg.wait_for_timeout(250)
                s = await S(); check(s['slots'].get('1') == 1, 'johan: punizione dalla riga')
            # 12 vai a dal turno
            await tabb('scontro')
            await pg.click('#s-scontro .lk >> nth=0'); await pg.wait_for_timeout(500)
            s = await S(); check(s['tab'] in ('magia', 'doti'), f'{k}: vai a {s["tab"]}')
            # 13 livelli 4 e 5, tutte le sezioni
            for L in ['4', '5', '3']:
                await tabb('doti')
                await pg.click(f'[data-a=level][data-v="{L}"]'); await pg.wait_for_timeout(200)
                for t in (['scheda', 'scontro', 'doti', 'storia'] if k == 'nerian' else ['scheda', 'scontro', 'magia', 'doti', 'storia']):
                    await tabb(t)
                    ov = await pg.evaluate("[...document.querySelectorAll('main *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>innerWidth+1}).map(e=>e.className||e.tagName).slice(0,3)")
                    check(not ov, f'{k} L{L} {t}: sborda {ov}')
            # 14 cambio scheda col dito
            await tabb('scheda')
            await pg.evaluate("""(()=>{const m=document.querySelector('#main');const mk=(x,y)=>new Touch({identifier:1,target:m,clientX:x,clientY:y});
              m.dispatchEvent(new TouchEvent('touchstart',{touches:[mk(300,400)],changedTouches:[mk(300,400)],bubbles:true}));
              m.dispatchEvent(new TouchEvent('touchend',{touches:[],changedTouches:[mk(150,410)],bubbles:true}));})()""")
            await pg.wait_for_timeout(250)
            check((await S())['tab'] == 'scontro', f'{k}: scorrimento laterale')
            # 15 persistenza
            await pg.wait_for_timeout(300)
            await pg.reload(); await pg.wait_for_timeout(400)
            s2 = await S(); check(s2['tab'] == 'scontro', f'{k}: stato non salvato')
            check(not errs, f'{k}: errori {errs[:3]}')
            await ctx.close()
        await b.close()
    print('FAILS', len(fails))
    for f in fails: print(' -', f)

asyncio.run(main())
