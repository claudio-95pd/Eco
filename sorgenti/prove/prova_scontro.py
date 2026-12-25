"""Il nuovo scontro del master: comandi a parte, bestiario, mostri al volo, attacchi dei nemici, stima e scontri pronti."""
import json, re
from base import *

SITO = os.path.join(ROOT, 'sorgenti', 'sito')
CHI = ('johan', 'shamat', 'coco', 'nerian')
async def negozio(p): return await p.evaluate("(()=>{const o={};for(const k in __MOCK.store)o[k.replace(/^tavoli\\/[^/]+\\//,'')]=__MOCK.store[k];return o})()")
async def apri(m):
    if not await m.is_visible('#cass'): await m.click('#rail [data-p=scontro]')
    await m.wait_for_function("!!document.querySelector('#bst .bls,#bst .lnkb')", timeout=6000)
async def metti(m, cerca, nome=None, quanti=None):
    await m.fill('[data-f=nn]', cerca); await m.wait_for_timeout(120); await m.click('#bst [data-bm]')
    if nome: await m.fill('[data-f=nn]', nome)
    if quanti: await m.fill('[data-f=nq]', str(quanti))
    await m.click('#addn'); await m.wait_for_timeout(150)
def nemici(st): return {k.split('/')[-1]: v for k, v in st.items() if re.match(r'quaderni/\w+/nemici/', k)}


async def bestiario(ok):
    """I dati: ogni mostro ha numeri che l'app sa leggere, e i testi sono in italiano."""
    D_ = json.load(open(os.path.join(SITO, 'bestiario.json'), encoding='utf8')); B = D_['m']; RX = re.compile(r'^(\d+d\d+([+-]\d+)?|\d+)$')
    ok(len(B) >= 330 and len({b['n'] for b in B}) == len(B), 'più di trecento mostri, tutti con un nome diverso', len(B))
    ok(not [b['n'] for b in B if not (b['pf'] > 0 and 5 <= b['ca'] <= 25 and len(b['c']) == 6)], 'punti ferita, CA e caratteristiche ci sono sempre')
    ok(not [(b['n'], a['n']) for b in B for a in b['az'] for x in a.get('d', []) + a.get('dd', []) if not RX.match(x[0])], 'i dadi dei danni si leggono')
    ok(not [(b['n'], a['n']) for b in B for a in b['az'] if a['k'] != 's' and not isinstance(a.get('b'), int)], 'ogni attacco ha il suo bonus')
    ok(not [b['n'] for b in B for i, c in b.get('mm', []) if not (0 <= i < len(b['az']) and c > 0)], 'il multiattacco punta ad azioni che esistono')
    T = [(b['n'], x) for b in B for x in [a.get('t', '') for a in b['az']] + [t[1] for k in ('tr', 're', 'le') for t in b.get(k, []) if len(t) > 1]]
    ok(not [x for x in T if re.search(r'\b(the|target|damage|saving throw|creature must)\b', x[1])], 'niente inglese nei testi')
    ok(not [x for x in T if re.search(r'[a-zà-ù]- [a-zà-ù]|\ufffd|  ', x[1])], 'niente parole spezzate')
    ok(max(len(json.dumps(b, ensure_ascii=False)) for b in B) < 9000, 'un mostro sta comodo in un documento')
    ok(os.path.exists(os.path.join(ROOT, 'bestiario.json')) and 'System Reference Document 5.1' in open(os.path.join(ROOT, 'arte', 'CREDITI.md'), encoding='utf8').read(), 'il bestiario è pubblicato con i suoi crediti')


async def comandi(ok):
    """I comandi stanno in una colonna a parte: le carte dei personaggi non si spostano sotto e non vengono coperte."""
    async with Tavolo() as t:
        await t.scheda('nerian'); m = await t.master(); await m.bring_to_front()
        LIB = "(()=>{const c=document.querySelector('#cass').getBoundingClientRect(),g=[...document.querySelectorAll('#grid .pg')].map(x=>x.getBoundingClientRect());return [Math.min(...g.map(r=>r.left))-c.right,Math.round(g[0].top),innerWidth-Math.max(...g.map(r=>r.right))]})()"
        y0 = await m.evaluate("Math.round(document.querySelector('#grid .pg').getBoundingClientRect().top)")
        for p in ('tiro', 'scontro', 'msg', 'campo', 'scena', 'cles', 'inv', 'mag', 'ogg', 'reg', 'gen', 'falo', 'fine', 'lv', 'lnk'):
            await m.click('#rail [data-p=%s]' % p); await m.wait_for_timeout(260); r = await m.evaluate(LIB)
            ok(r[0] >= 0 and r[1] == y0 and r[2] >= 0, p + ': le quattro carte restano libere e alla stessa altezza', r, y0)
            sc = await m.evaluate("(()=>{const c=document.querySelector('#cass');return [c.scrollWidth-c.clientWidth,[...c.children].filter(x=>x.offsetHeight>0&&x.id!=='cassx').map(x=>x.id)]})()")
            ok(sc[0] <= 1 and sc[1][-1] == {'campo': 'cam', 'scena': 'scn', 'inv': 'inv', 'mag': 'mag', 'ogg': 'ogg', 'reg': 'reg', 'gen': 'gen'}.get(p, 'regia'), p + ': nel cassetto c’è solo lui, senza uscire di lato', sc)
        await m.click('#rail [data-p=lnk]'); ok(not await m.is_visible('#cass'), 'lo stesso tasto chiude')
        await m.evaluate("location.hash='sessioni'"); await m.wait_for_timeout(300); await m.keyboard.press('t'); await m.wait_for_timeout(200); ok(await m.is_visible('#cass [data-f=tt]'), 'i comandi si aprono da qualunque sezione, anche da tastiera')
        await m.keyboard.press('Escape'); ok(not await m.is_visible('#cass'), 'Esc chiude')
        await m.evaluate("location.hash='tavolo'"); await m.click('#rail [data-p=scontro]'); await m.fill('[data-f=nn]', 'Lupo'); await m.fill('[data-f=np]', '11'); await m.click('#addn'); await m.click('#via'); await m.wait_for_timeout(400)
        await m.click('#rail [data-p=tiro]'); await m.wait_for_timeout(200); ok(await m.is_visible('.strip [data-c=next]') and await m.is_visible('#chiedi'), 'durante lo scontro un altro comando tiene in cima il turno')
        await m.keyboard.press('Escape'); await m.wait_for_timeout(150); ok(await m.is_visible('.trk'), 'Esc torna allo scontro'); await m.keyboard.press('Escape'); ok(not await m.is_visible('#cass') and 'Round 1' in await m.inner_text('#rail [data-p=scontro]'), 'poi chiude, e il round si legge sul tasto')
        for w, h in ((1280, 680), (1100, 760), (820, 1100), (412, 820)):
            await m.set_viewport_size({'width': w, 'height': h}); await m.wait_for_timeout(250)
            if not await m.is_visible('#cass'): await m.click('#rail [data-p=scontro]')
            await m.wait_for_timeout(200); q = await m.evaluate("(()=>{const c=document.querySelector('#cass'),r=document.querySelector('#rail');return [document.documentElement.scrollWidth-innerWidth,c.scrollWidth-c.clientWidth,innerWidth>760?r.scrollHeight-r.clientHeight:0]})()")
            ok(max(q) <= 1, 'a %d×%d niente esce di lato e i comandi si vedono tutti' % (w, h), q)
    ok(not t.errs, 'nessun errore', t.errs)


async def scelta(ok):
    """Cercare un mostro, cambiargli nome e forza, inventarne uno, ritrovarlo dopo."""
    async with Tavolo() as t:
        await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await apri(m)  # la scheda aperta tiene vivo il database finto quando il master ricarica
        await m.fill('[data-f=nn]', 'brigante'); await m.wait_for_timeout(120); ok('Bandito' in await m.inner_text('#bst'), 'si trova anche con un’altra parola')
        await m.evaluate("window.__cxAll=()=>[{id:'q',c:'mostri',t:'Verme del lago'}]"); await m.fill('[data-f=nn]', 'verme'); await m.wait_for_timeout(120); await m.click('[data-bcx]'); await m.wait_for_timeout(120)
        ok(await m.input_value('[data-f=nn]') == 'Verme del lago' and await m.is_visible('[data-bv=capo]'), 'un mostro del Codex prende il suo nome, poi si sceglie quanto conta')
        await metti(m, 'band', 'Contrabbandiere', 3); st = await negozio(m); N = nemici(st); o = st['scontro/stato']['order']
        ok([x['n'] for x in sorted(o, key=lambda x: x['n'])] == ['Contrabbandiere 1', 'Contrabbandiere 2', 'Contrabbandiere 3'] and not st['scontro/stato']['on'], 'tre banditi con il nome scelto dal master', o)
        ok(all(v['hp'] == 11 and v['ca'] == 12 and json.loads(v['b'])['az'][0]['b'] == 3 for v in N.values()) and len(N) == 3, 'con i numeri del bestiario', N)
        ok('"b"' not in json.dumps(st['scontro/stato']) and '11' not in json.dumps([x.get('hp') for x in o]), 'i numeri restano nel quaderno: sul tavolo solo i nomi')
        await m.fill('[data-f=nn]', 'Lombrico'); await m.wait_for_timeout(120); await m.click('[data-bv=duro]'); await m.wait_for_timeout(120); a = int(await m.input_value('[data-f=np]')); await m.click('[data-bs="1"]'); await m.wait_for_timeout(120); b = int(await m.input_value('[data-f=np]'))
        ok(20 <= a < b, 'un mostro inventato ha numeri suoi, e «più forte» li alza', a, b)
        await m.click('[data-brit]'); await m.fill('[data-f="pan:0"]', 'Morso di terra'); await m.fill('[data-f="pad:0"]', '2d8+1'); await m.fill('[data-f=np]', '50'); await m.click('#addn'); await m.wait_for_timeout(150); st = await negozio(m)
        l = next(v for v in nemici(st).values() if v['hp'] == 50); az = json.loads(l['b'])['az'][0]; ok(az['n'] == 'Morso di terra' and az['d'][0][0] == '2d8+1', 'gli attacchi si ritoccano prima di metterlo in campo', az)
        await m.reload(); await m.wait_for_timeout(1300); await apri(m); await m.fill('[data-f=nn]', 'lomb'); await m.wait_for_timeout(150); await m.click('#bst [data-bq^="mio|"]'); await m.wait_for_timeout(200); st = await negozio(m)
        ok([x['n'] for x in st['scontro/stato']['order'] if x['n'].startswith('Lombrico')] == ['Lombrico', 'Lombrico 2'] or len([x for x in st['scontro/stato']['order'] if x['n'].startswith('Lombrico')]) == 2, 'il mostro inventato si ritrova fra i tuoi, dopo aver riaperto', [x['n'] for x in st['scontro/stato']['order']])
        ok(sum(1 for v in nemici(st).values() if v['hp'] == 50 and 'Morso di terra' in v['b']) == 2, 'con i suoi attacchi')
        N0 = len(nemici(await negozio(m)))
        await m.fill('[data-f=nn]', 'Cosa'); await m.fill('[data-f=np]', '9'); await m.click('#addn'); await m.wait_for_timeout(150); ok(any(x['n'] == 'Cosa' for x in (await negozio(m))['scontro/stato']['order']), 'e si può ancora scrivere tutto a mano')
        # uno in più e uno in meno dal riepilogo
        n = len((await negozio(m))['scontro/stato']['order']); await m.click('.cgr [data-gp]'); await m.wait_for_timeout(120); a = len((await negozio(m))['scontro/stato']['order']); await m.click('.cgr [data-gm]'); await m.click('.cgr [data-gm]'); await m.wait_for_timeout(120)
        ok(a == n + 1 and len((await negozio(m))['scontro/stato']['order']) == n - 1, 'uno in più, uno in meno', n, a); ok(len(nemici(await negozio(m))) == N0, 'chi esce dal campo sparisce anche dal quaderno', len(nemici(await negozio(m))), N0)
    ok(not t.errs, 'nessun errore', t.errs)


async def attacchi(ok):
    """Il nemico attacca un personaggio: tiro contro la CA, critico, dado vero, danni che arrivano sulla scheda, tiri salvezza."""
    async with Tavolo() as t:
        n = await t.scheda('nerian'); m = await t.master(init=DADI); await m.bring_to_front(); await apri(m); await metti(m, 'lupo'); await m.click('#via'); await m.wait_for_timeout(500)
        i = await m.evaluate("document.querySelector('[data-nop]').dataset.nop"); ok(await m.is_visible('.nsc'), 'quando tocca a lui la sua scheda si apre da sola')
        p0 = await pf(n); ca = await n.evaluate("window.__eco.sum().ac")
        await m.evaluate('window.__q=[15,3,3]'); await m.click('[data-nat="%s|0"]' % i); await m.wait_for_timeout(150); tx = await m.inner_text('.nr')
        ok('colpito' in tx and str(15 + 4) in tx and 'CA %d' % ca in tx and await m.input_value('[data-f^="ndm:"]') == '8', 'tiro, CA e danni tornano', tx)
        await m.click('[data-nap]'); await n.wait_for_timeout(900); ok(await pf(n) == p0 - 8, 'i danni arrivano sulla scheda', p0, await pf(n))
        await m.evaluate('window.__q=[20,1,2,3,4]'); await m.click('[data-nat="%s|0"]' % i); await m.wait_for_timeout(150); ok('critico' in await m.inner_text('.nre') and await m.input_value('[data-f^="ndm:"]') == '12', 'il critico raddoppia i dadi e non il bonus', await m.inner_text('.nre'))
        await m.click('[data-nap2]'); await n.wait_for_timeout(900); ok(await pf(n) == p0 - 14, '«Metà» toglie metà', await pf(n))
        await m.fill('[data-f=nd20]', '2'); await m.click('[data-nat="%s|0"]' % i); await m.wait_for_timeout(150); ok('mancato' in await m.inner_text('.nre') and 'd20 2' in await m.inner_text('.nre'), 'con il dado vero vale il numero scritto', await m.inner_text('.nre'))
        await m.evaluate('window.__q=[18,1,1]'); await m.click('[data-nat="%s|0"]' % i); await m.wait_for_timeout(150); await m.click('[data-ntt]'); await m.wait_for_timeout(400); st = await negozio(m); r = [v for k, v in st.items() if k.startswith('richieste/') and v.get('t') == 'save']
        ok(len(r) == 1 and r[0]['ab'] == 'for' and r[0]['dc'] == 11 and r[0]['a'] == ['nerian'], 'il tiro salvezza dietro al morso si chiede con un tasto', r)
        # prono: in mischia vantaggio, e l'app lo sa
        await n.evaluate("window.__eco.ACT.cond('Prono')"); await m.wait_for_timeout(1500); await m.evaluate('window.__q=[3,17,1,1]'); await m.click('[data-nat="%s|0"]' % i); await m.wait_for_timeout(150)
        ok('prono' in await m.inner_text('.nr:last-child') and 'vantaggio' in await m.inner_text('.nr:last-child') and 'colpito' in await m.inner_text('.nr:last-child'), 'contro chi è prono ha vantaggio', await m.inner_text('.nr:last-child'))
        await n.evaluate("window.__eco.ACT.cond('Prono')")
        ok(await m.evaluate("!JSON.stringify(Object.entries(__MOCK.store).filter(x=>!x[0].includes('/quaderni/'))).includes('perforanti')"), 'gli attacchi del mostro non finiscono sul tavolo')
        # il tiro salvezza del nemico contro un incantesimo
        await m.evaluate('window.__q=[10]'); await m.click('[data-nts="%s|des"]' % i); await m.wait_for_timeout(150); ok('TS Destrezza: 12' in await m.inner_text('.pq'), 'e il nemico tira i suoi tiri salvezza', await m.inner_text('.pq'))
    ok(not t.errs, 'nessun errore', t.errs)


async def soffio(ok):
    """Un'azione ad area: chiede il tiro a più personaggi, i danni si applicano da soli, poi va ricaricata."""
    async with Tavolo() as t:
        n = await t.scheda('nerian', init=DADI); c = await t.scheda('coco', init=DADI); m = await t.master(init=DADI); await m.bring_to_front(); await apri(m)
        await m.click('[data-side=al]'); await metti(m, 'guardia'); await m.click('[data-side=np]'); await metti(m, 'drago bianco cuc'); await m.click('#via'); await m.wait_for_timeout(500)
        i = await m.evaluate("[...document.querySelectorAll('[data-nop]')].map(b=>b.dataset.nop).find(x=>x.startsWith('np:'))")
        if not await m.evaluate("i=>document.querySelector('[data-nop=\"'+i+'\"]').getAttribute('aria-expanded')==='true'", i): await m.click('[data-nop="%s"]' % i)
        await m.click('[data-npi]')
        for x in await m.evaluate("[...document.querySelectorAll('[data-ntg]')].filter(b=>!b.classList.contains('on')).map(b=>b.dataset.ntg)"): await m.click('[data-ntg="%s"]' % x)
        k = await m.evaluate("[...document.querySelectorAll('.na')].find(b=>/Soffio/.test(b.textContent)).dataset.nat"); pn, pc = await pf(n), await pf(c)
        await m.evaluate('window.__q=[2,2,2,2,2,5]'); await m.click('[data-nat="%s"]' % k); await m.wait_for_timeout(500); st = await negozio(m); r = [v for q, v in st.items() if q.startswith('richieste/') and v.get('t') == 'save']
        ok(len(r) == 1 and sorted(r[0]['a']) == ['coco', 'nerian'] and r[0]['dmg'] == 10 and r[0].get('half') == 1, 'una richiesta sola per tutti e due, con i danni', r)
        al = next(v for v in nemici(st).values() if json.loads(v['b'])['n'] == 'Guardia'); ok(al['hp'] < al['hpM'], 'per l’alleato il tiro lo fa l’app, e i danni scendono', al['hp'])
        for p, d in ((n, 1), (c, 20)):
            await p.bring_to_front(); await p.evaluate('d=>{window.__q=[d]}', d); await p.click('#tv [data-a=tira]'); await p.wait_for_timeout(5600)
        await m.bring_to_front(); ok(await pf(n) == pn - 10 and await pf(c) == pc - 5, 'chi fallisce prende tutto, chi riesce la metà', pn - await pf(n), pc - await pf(c))
        ok('da ricaricare' in await m.inner_text('[data-nat="%s"]' % k), 'il soffio va ricaricato')
        # un giro intero: all'inizio del suo turno tira il d6
        cur = lambda: m.evaluate("(()=>{const s=Object.entries(__MOCK.store).find(x=>x[0].endsWith('scontro/stato'))[1];return s.order[s.turn].id})()")
        for g in range(8):
            await m.evaluate('window.__q=[6]'); await m.click('[data-c=next]'); await m.wait_for_timeout(250)
            if await cur() == i: break
        await m.wait_for_timeout(300); ok('ricarica' in (await m.inner_text('[data-nat="%s"]' % k)) and 'da ricaricare' not in (await m.inner_text('[data-nat="%s"]' % k)) and 'di nuovo pronto' in await m.inner_text('.pq'), 'e al suo turno, con un 6, è di nuovo pronto', await m.inner_text('.pq'))
    ok(not t.errs, 'nessun errore', t.errs)


async def stima(ok):
    """«Come andrebbe a finire?»: usa le schede vere, e più nemici o più forti vuol dire più rischio."""
    async with Tavolo() as t:
        S = {}
        for k in CHI:
            p = await t.scheda(k); S[k] = p; pv = json.loads(await p.evaluate("window.__eco.sum().pv")); ok(pv['a'] and (pv['a'].get('h') or pv['a'].get('dc')) and len(pv['sv']) == 6, k + ': la scheda manda i suoi attacchi', pv)
        m = await t.master(); await m.bring_to_front(); await apri(m)
        async def prova_():
            await m.click('[data-prv]'); await m.wait_for_selector('.prs', timeout=8000); await m.wait_for_timeout(150); tx = await m.inner_text('.prs')
            return tx, int(await m.evaluate("parseInt(document.querySelector('.prb i').style.width)"))
        await metti(m, 'band', None, 3); t1, w1 = await prova_(); ok('facilissimo' in t1.lower().split('\n')[0] and w1 >= 98 and 'personaggio medio' not in t1, 'tre banditi sono uno scontro facilissimo', t1)
        await metti(m, 'drago rosso giov'); t2, w2 = await prova_(); ok(w2 < 30 and ('condanna' in t2.lower().split('\n')[0] or 'mortale' in t2.lower().split('\n')[0]), 'un drago rosso giovane al terzo livello no', t2)
        R = await m.evaluate("""async()=>{const [B,P]=await Promise.all([...document.querySelectorAll('link[rel=modulepreload]')].length?[import(new URL('bestie.js?v='+(document.querySelector('link[rel=modulepreload]').href.split('v=')[1]),location.href)),import(new URL('prova.js?v='+(document.querySelector('link[rel=modulepreload]').href.split('v=')[1]),location.href))]:[]);await B.load();
          const G=Object.entries(__MOCK.store).filter(x=>/\\/pg\\/\\w+$/.test(x[0])).map(([k,v])=>({id:k.split('/').pop(),n:k,hp:v.sum.hpM,hpM:v.sum.hpM,ca:v.sum.ac,pv:JSON.parse(v.sum.pv)})),e=(n,q)=>Array.from({length:q},()=>{const b=B.esatto(n);return {n,side:1,hp:b.pf,ca:b.ca,b}}),o={g:G.length};
          for(const [k,l] of [['due',e('Orco',2)],['sei',e('Orco',6)],['dieci',e('Orco',10)],['mago',e('Mago',1)],['mezzi',null]]){const g=k==='mezzi'?G.map(x=>({...x,hp:Math.ceil(x.hp/2)})):G,T=performance.now(),r=P.prova(g,l||e('Orco',6),400);o[k]=[r.win,r.pf,r.giu,Math.round(performance.now()-T),r.n]}return o}""")
        ok(R['g'] == 4 and R['due'][1] > R['sei'][1] > R['dieci'][1] and R['due'][2] <= R['sei'][2] <= R['dieci'][2], 'due, sei, dieci orchi: ogni volta peggio', R)
        ok(R['mezzi'][1] < R['sei'][1] and R['mago'][2] >= 15, 'a metà vita va peggio, e un mago non è una passeggiata', R)
        ok(max(v[3] for k, v in R.items() if k != 'g') < 1600, 'e si calcola in un attimo', R)
        await S['nerian'].evaluate("window.__eco.hpCmd('dmg',20)"); await m.wait_for_timeout(1500); await m.click('[data-prm="1"]'); await m.wait_for_timeout(900); ok(await m.evaluate("document.querySelector('[data-prm=\"1\"]').classList.contains('on')"), '«Come stanno adesso» usa i punti ferita di ora')
    # una scheda che non cambia da prima dell'aggiornamento: riaprendola manda comunque i suoi attacchi
    async with Tavolo() as t:
        m = await t.master(); n = await t.scheda('nerian'); await n.evaluate("window.__eco.hpCmd('dmg',3)"); await n.wait_for_timeout(1200); d = await leggi(m, 'pg/nerian'); d['sum'].pop('pv'); a = d['at']; await scrivi(m, 'pg/nerian', d); await n.wait_for_timeout(300)
        await n.reload(); await n.wait_for_timeout(2200); d = await leggi(m, 'pg/nerian'); ok(d['sum'].get('pv') and d['at'] == a, 'una scheda ferma da tempo manda i suoi attacchi appena si riapre', d['sum'].get('pv'), a, d['at'])
    # con i telefoni chiusi valgono i numeri delle schede a quel livello, non quelli di un personaggio qualunque
    async with Tavolo() as t:
        m = await t.master(); await apri(m); await metti(m, 'goblin', None, 4); await m.click('[data-prv]'); await m.wait_for_selector('.prs', timeout=8000); ok('personaggio medio' not in await m.inner_text('.prs') and 'facilissimo' in (await m.inner_text('.prs')).lower().split('\n')[0], 'anche senza telefoni la stima usa le loro schede', await m.inner_text('.prs'))
    ok(not t.errs, 'nessun errore', t.errs)


async def pronti(ok):
    """Uno scontro preparato prima si mette in campo con un tocco, anche dopo aver chiuso tutto."""
    async with Tavolo() as t:
        await t.scheda('nerian'); m = await t.master(); await m.bring_to_front(); await apri(m); await metti(m, 'goblin', 'Pescatore di frodo', 4); await metti(m, 'ogre'); await m.click('[data-scq]'); await m.fill('[data-f=scn]', 'Il molo di notte'); await m.click('[data-scs]'); await m.wait_for_timeout(200)
        for _ in range(5): await m.click('.cgr [data-gm]'); await m.wait_for_timeout(60)
        ok(not (await negozio(m))['scontro/stato']['order'], 'il campo si svuota'); await m.reload(); await m.wait_for_timeout(1300); await apri(m)
        ok('Il molo di notte' in await m.inner_text('.prt') and '4 Pescatore di frodo, Ogre' in await m.inner_text('.prt'), 'lo scontro pronto è in cima', await m.inner_text('.prt'))
        await m.click('[data-scl]'); await m.wait_for_timeout(250); st = await negozio(m); o = st['scontro/stato']['order']; vive = [nemici(st)[x['id'][3:]] for x in o]
        ok(len(o) == 5 and sum(1 for v in vive if v['hpM'] == 7) == 4 and sum(1 for v in vive if v['hpM'] == 59) == 1 and all(v['b'] for v in vive), 'tornano tutti, con i loro numeri', [x['n'] for x in o])
        ok('scontri' in json.dumps([k for k in st if k.startswith('quaderni')]) and not [k for k in st if 'scontri' in k and not k.startswith('quaderni')], 'e resta nel quaderno del master')
        await m.click('.prt [data-scx]'); await m.click('.prt [data-scx]'); await m.wait_for_timeout(200); ok(not await m.evaluate("!!document.querySelector('.prt')"), 'si elimina con due tocchi')
    # senza la parola del master resta tutto su questo computer
    async with Tavolo(init="localStorage.setItem('eco-parola','');") as t:
        m = await t.master(); await m.evaluate("localStorage.removeItem('eco-parola')"); await m.reload(); await m.wait_for_timeout(1300); await apri(m); await metti(m, 'lupo', 'Randagio', 2); st = await negozio(m)
        ok(not nemici(st) and len(st['scontro/stato']['order']) == 2 and await m.evaluate("Object.values(JSON.parse(localStorage.getItem('eco-nem-'+new URLSearchParams(location.search).get('t'))||'{}')).length") == 2, 'senza parola i numeri restano su questo computer')
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [bestiario, comandi, scelta, attacchi, soffio, stima, pronti]
