"""Le regole nelle schede: conti per livello, vantaggi, incantesimi di aiuto sui compagni, riposi. Regole 2014."""
from base import *

ATTESI = {  # PF, CA, competenza, CD, slot, dal Manuale del Giocatore 2014 e dai privilegi della campagna
    'nerian': {3: (31, 16, 2, 0, []), 4: (40, 16, 2, 0, []), 5: (49, 16, 3, 0, [])},
    'johan': {3: (28, 18, 2, 13, [3]), 4: (36, 18, 2, 13, [3]), 5: (44, 18, 3, 14, [4, 2])},
    'shamat': {3: (24, 17, 2, 13, [4, 2]), 4: (31, 17, 2, 14, [4, 3]), 5: (38, 17, 3, 15, [4, 3, 2])},
    'coco': {3: (27, 13, 2, 13, [2]), 4: (35, 13, 2, 14, [2]), 5: (43, 13, 3, 15, [2])},
}
SET = "L=>{const e=window.__eco;e.S().L=L;e.S().hp=null;e.refresh();const d=e.D();return [d.base,d.ac,d.pb,d.dc,d.slots.map(x=>x.max)]}"


async def livelli(ok):
    async with Tavolo() as t:
        for pg, liv in ATTESI.items():
            p = await t.scheda(pg, attesa=900)
            for L, a in liv.items():
                v = await p.evaluate(SET, L); ok(v == [a[0], a[1], a[2], a[3], a[4]], '%s al %d°' % (pg, L), v, 'invece di', a)
            vuoti = await p.evaluate("window.__eco.D().spl.filter(s=>{try{const d=typeof s.d==='function'?s.d(window.__eco.D()):s.d;return !d||/undefined|NaN/.test(d)}catch(e){return true}}).map(s=>s.n)")
            ok(not vuoti, pg + ': descrizioni complete', vuoti)
    ok(not t.errs, 'nessun errore', t.errs)


async def dadi(ok):
    """Il vantaggio ricordato dopo tiene il primo d20; Incalzare la concentrazione con il talento giusto."""
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=DADI)
        await n.evaluate('window.__q=[7]'); await n.evaluate("window.__eco.ACT.test('',{dataset:{k:'check',ab:'for',sk:'Atletica',b:'5',l:'Atletica'}})"); await n.wait_for_timeout(200)
        await n.evaluate('window.__q=[15]'); await n.click('#toast [data-a=mode][data-v=adv]'); await n.wait_for_timeout(700)
        s = await n.evaluate("document.querySelector('#toast').innerText"); ok('7 · 15' in s and s.strip().startswith('20'), 'vantaggio: resta il 7 e si aggiunge il 15', s[:60])
        await n.click('#toast [data-a=mode][data-v=dis]'); await n.wait_for_timeout(700); s = await n.evaluate("document.querySelector('#toast').innerText")
        ok('7 · 15' in s and s.strip().startswith('12'), 'svantaggio: gli stessi due dadi, vale il più basso', s[:60])
        ok(await n.evaluate("window.__eco.S().log.filter(x=>x.l==='Atletica').length") == 1, 'nel registro resta un tiro solo')
        # attacco: cambiando modo i danni restano quelli
        await n.evaluate('window.__q=[9,4,5]'); await n.evaluate("window.__eco.ACT.atk('0')"); await n.wait_for_timeout(700); d1 = await n.evaluate("document.querySelector('#toast .rt b').textContent")
        await n.evaluate('window.__q=[12]'); await n.click('#toast [data-a=mode][data-v=adv]'); await n.wait_for_timeout(700); d2 = await n.evaluate("document.querySelector('#toast .rt b').textContent")
        ok(d1 == d2 == '12', 'attacco corretto col vantaggio: stessi danni', d1, d2)
        # concentrazione con Mago da Guerra
        c = await t.scheda('coco', init=DADI)
        await c.evaluate("(()=>{const e=window.__eco,S=e.S();S.L=4;S.ch={4:{feat:'magoGuerra',cant:['Mano Magica'],sp:['Suggestione']}};S.conc='Sortilegio';e.refresh()})()")
        await c.evaluate("window.__q=[3,14]"); await c.evaluate("window.__eco.ACT.concsave('10')"); await c.wait_for_timeout(700); s = await c.evaluate("document.querySelector('#toast').innerText")
        ok('3 · 14' in s and 'mantenuta' in s, 'Mago da Guerra: vantaggio per restare concentrati', s[:120])
        await c.evaluate("(()=>{const e=window.__eco,S=e.S();S.L=5;S.ch[5]={inv:['ammaliante'],sp:['Volare'],invSwap:{out:'agonizzante',in:'vistaDiavolo'}};e.refresh()})()")
        ok(await c.evaluate("window.__eco.D().skills.includes('Persuasione')"), 'Influenza Ammaliante dà la competenza in Persuasione')
        ok(await c.evaluate("window.__eco.D().atk[0].dmg") == '1d10', 'senza Deflagrazione Agonizzante niente Carisma ai danni', await c.evaluate("window.__eco.D().atk[0].dmg"))
        s = await t.scheda('shamat'); e = await s.evaluate("(()=>{const e=window.__eco,S=e.S();S.L=4;S.prep=['Preghiera di Guarigione'];e.refresh();const x=e.D().spl.find(y=>y.n==='Preghiera di Guarigione');return x.rolls(e.D(),2)[0].e})()")
        ok(e == '2d8+8', 'Il Padre Segna la Via vale anche per le cure scelte dall’archivio', e)
    ok(not t.errs, 'nessun errore', t.errs)


async def aiuti(ok):
    """Benedizione su tre compagni, Scudo della Fede su uno solo: gli effetti si accendono e si spengono sulle loro schede."""
    fx = lambda p, k: p.evaluate("k=>!!window.__eco.S().fx[k]", k)
    async with Tavolo() as t:
        s = await t.scheda('shamat'); n = await t.scheda('nerian'); j = await t.scheda('johan'); c = await t.scheda('coco')
        await s.evaluate("window.__eco.ACT.cast('Benedizione')"); await s.wait_for_timeout(300)
        if await s.evaluate("!!document.querySelector('#toast [data-a=castopt]')"): await s.click('#toast [data-a=castopt]')
        await s.wait_for_timeout(900)
        await s.click('#tv [data-a=buff][data-v=nerian]'); await s.click('#tv [data-a=buff][data-v=johan]'); await s.wait_for_timeout(700)
        ok([await fx(p, 'bless') for p in (s, n, j, c)] == [True, True, True, False], 'Benedizione su Shamat, Nerian e Johan')
        await s.click('#tv [data-a=buff][data-v=coco]'); await s.wait_for_timeout(700)
        ok([await fx(p, 'bless') for p in (s, n, j, c)] == [False, True, True, True], 'il quarto prende il posto di chi lancia, che resta concentrato')
        ok(await s.evaluate("window.__eco.S().conc") == 'Benedizione', 'la concentrazione resta')
        await n.wait_for_timeout(600); await s.evaluate("window.__eco.ACT.conc('')"); await s.wait_for_timeout(900)
        ok([await fx(p, 'bless') for p in (n, j, c)] == [False, False, False], 'persa la concentrazione, la Benedizione finisce per tutti')
        ca = await n.evaluate("window.__eco.D().ac"); await j.evaluate("window.__eco.ACT.cast('Scudo della Fede')"); await j.wait_for_timeout(900)
        await j.click('#tv [data-a=buff][data-v=nerian]'); await j.wait_for_timeout(700)
        ok(await n.evaluate("window.__eco.D().ac") == ca + 2 and await j.evaluate("window.__eco.D().ac") == 18, 'Scudo della Fede su Nerian: +2 a lui e non a Johan', await j.evaluate("window.__eco.D().ac"))
        await j.evaluate("window.__eco.ACT.undo()"); await j.wait_for_timeout(700)
        ok(await n.evaluate("window.__eco.D().ac") == ca, 'se chi lancia annulla, l’effetto si spegne anche sul compagno')
        # Aiuto: PF massimi e attuali
        h = await n.evaluate("[window.__eco.S().hp,window.__eco.D().hpMax]"); await s.evaluate("window.__eco.ACT.cast('Aiuto')"); await s.wait_for_timeout(900)
        await s.click('#tv [data-a=buff][data-v=nerian]'); await s.wait_for_timeout(700); h2 = await n.evaluate("[window.__eco.S().hp,window.__eco.D().hpMax]")
        ok(h2 == [h[0] + 5, h[1] + 5], 'Aiuto alza i PF attuali e massimi del compagno', h, h2)
    ok(not t.errs, 'nessun errore', t.errs)


async def pane(ok):
    """Al falò, nel riposo breve, il pane di Shamat vale per chi riposa con lui."""
    async with Tavolo() as t:
        s = await t.scheda('shamat'); n = await t.scheda('nerian', init=DADI); m = await t.master()
        await n.evaluate("window.__eco.hpCmd('dmg',20)"); await n.wait_for_timeout(1200); p0 = await pf(n)
        await m.click('.rbar [data-p=falo]'); await m.click('#fzgo'); await m.click('#fzgo'); await n.wait_for_timeout(1500)
        await n.evaluate('window.__q=[5]'); await n.evaluate("window.__eco.ACT.hd()"); await n.wait_for_timeout(300)
        ok(await pf(n) == p0 + 5 + 3 + 3, 'primo Dado Vita: 5 + 3 di Costituzione + 3 del pane', await pf(n) - p0)
        await n.evaluate('window.__q=[5]'); await n.evaluate("window.__eco.ACT.hd()"); await n.wait_for_timeout(300)
        ok(await pf(n) == min(31, p0 + 11 + 8), 'dal secondo dado il pane non conta più', await pf(n) - p0)
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [livelli, dadi, aiuti, pane]
