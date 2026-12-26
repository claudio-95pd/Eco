"""Il campo di battaglia: regole della griglia, luoghi generati, e una serata intera su master, tablet e telefono."""
import json
from base import *

GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
A = "document.querySelector('.arena').__arena"
CELLA = "([x,y])=>{const D=" + A + ".D(),c=document.querySelector('.arena canvas').getBoundingClientRect(),p=D.proietta(x+.5,D.quota(x+.5,y+.5),y+.5);return [c.left+p[0],c.top+p[1]]}"
async def tocca(p, x, y):
    await p.evaluate("([x,y])=>" + A + ".D().guarda({x:x+.5,y:y+.5,subito:true})", [x, y]); await p.wait_for_timeout(250)
    q = await p.evaluate(CELLA, [x, y]); await p.mouse.move(*q); await p.mouse.down(); await p.wait_for_timeout(50); await p.mouse.up(); await p.wait_for_timeout(250)
async def trascina(p, da, a):
    q, c = await p.evaluate(CELLA, da), await p.evaluate(CELLA, a); await p.mouse.move(q[0], q[1] - 6); await p.mouse.down()
    for k in range(1, 9): await p.mouse.move(q[0] + (c[0] - q[0]) * k / 8, q[1] - 6 + (c[1] - q[1] + 6) * k / 8)
    await p.wait_for_timeout(150); await p.mouse.up(); await p.wait_for_timeout(600)
async def dove(p, i): return await p.evaluate("i=>{const l=" + A + ".lista().find(p=>p.id===i);return l?[l.x,l.y]:null}", i)
async def pronto(p): await p.wait_for_function("(()=>{const a=document.querySelector('.arena');return !!(a&&a.__arena&&a.__arena.lista().length)})()", timeout=30000)
async def metti(m, cerca, quanti=1):
    if not await m.is_visible('#cass [data-f=nn]'): await m.click('#rail [data-p=scontro]')
    await m.wait_for_function("!!document.querySelector('#bst .bls,#bst .lnkb')", timeout=6000)
    await m.fill('[data-f=nn]', cerca); await m.wait_for_timeout(120); await m.click('#bst [data-bm]'); await m.fill('[data-f=nq]', str(quanti)); await m.click('#addn'); await m.wait_for_timeout(150)
async def campo(m, b, mostra=True):
    """apre un campo deciso dalla prova, senza passare dal caso"""
    await m.click('#rail [data-p=campo]'); await m.wait_for_timeout(200); await m.evaluate("b=>window.__campo.daTesto(b)", b); await pronto(m)
    if mostra: await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(250)
async def turno(m, chi, giri=14):
    for _ in range(giri):
        s = await leggi(m, 'scontro/stato')
        if s['order'][s['turn']]['id'].startswith(chi): return s['order'][s['turn']]['id']
        await m.evaluate("document.querySelector('[data-c=next]').click()"); await m.wait_for_timeout(180)
# due stanze di pietra, una porta chiusa in mezzo e una porta segreta in basso: il gruppo a sinistra, i nemici a destra
DUE = """(()=>{const C=K.Campo.vuoto(20,12,'l');for(let x=0;x<20;x++){C.metti(x,0,0,'1');C.metti(x,11,2,'1')}for(let y=0;y<12;y++){C.metti(0,y,3,'1');C.metti(19,y,1,'1');C.metti(10,y,3,'1')}
 C.metti(10,5,3,'D');C.metti(10,9,3,'S');C.nome='Due stanze';C.ora='giorno';C.neb=1;C.ig=[[3,5],[3,7],[5,5],[5,7]];C.in=[[14,5],[16,5],[14,8],[16,8]];C.a=[['barile',7.5,2.5,0]];C.cambiato();return C.testo()})()"""


async def regole(ok):
    """Distanze, coperture, aree e vista come le vuole la quinta edizione; ogni luogo generato si può giocare."""
    async with Tavolo() as t:
        p = await t.pagina('vuota', 'versione.json', 400, 300, attesa=100)
        r = await p.evaluate("""async()=>{const K=await import('/campo.js'),L=await import('/luoghi.js');const C=K.Campo.da(""" + DUE + """),o={};
          o.dist=[K.distanza({x:0,y:0},{x:3,y:3}),K.distanza({x:0,y:0},{x:1,y:4}),K.distanza({x:0,y:0,s:2},{x:3,y:0})];o.metri=[K.metri(1),K.metri(6),K.metri(3)];
          o.vede=[C.vede(8,5,14,5),C.vede(3,5,8,5)];C.metti(10,5,3,'A');C.cambiato();o.aperta=C.vede(8,5,14,5);
          const r=C.raggio(3,5,6,null,1);o.passi=[r.C[5*20+9],r.C[5*20+3],C.via(r,6,8).length];C.metti(10,5,3,'D');C.cambiato();const r2=C.raggio(8,5,6,null,1);o.chiusa=r2.C[5*20+11]<1/0;
          o.cop=[C.copertura({x:3,y:2},{x:9,y:2}),C.copertura({x:3,y:5},{x:9,y:5}),C.copertura({x:8,y:5},{x:14,y:5})];
          const V=K.Campo.vuoto(30,30,'l');V.cambiato();o.sfera=K.area(V,{t:'sfera',x:15,y:15,r:4}).length;o.cono=K.area(V,{t:'cono',x:15.5,y:15.5,r:3,d:0}).length;o.linea=K.area(V,{t:'linea',x:5.5,y:5.5,r:10,d:0,w:1}).length;o.cubo=K.area(V,{t:'cubo',x:15,y:15,r:4}).length;
          o.muro=K.area(C,{t:'sfera',x:8.5,y:5.5,r:4}).some(([x])=>x>=10);
          o.testi=['Un cono di 4,5 metri di fiamme','sfera del raggio di 6 metri','linea lunga 30 metri e larga 1,5 metri','cubo con spigolo di 4,5 metri','Una sfera di 6 metri di raggio','un tocco che guarisce','emana luce intensa in un raggio di 6 metri','una creatura nel suo campo visivo in un raggio di 9 metri','non più grande di un cubo di 1,5 metri'].map(K.areaDa);
          const v=new Uint8Array(37).map((x,i)=>i%3?1:0);o.bit=[...K.daBit(K.inBit(v),37)].join()===[...v].join();const g=K.Campo.da(C.testo());o.giro=g.testo()===C.testo();
          o.luoghi=[];o.n=0;for(const [k] of L.LUOGHI)for(const m of ['p','m','g'])for(let s=1;s<=12;s++){o.n++;const c=L.costruisci(k,{seme:s*7919,misura:m}),ko=[];const g=c.raggio(c.ig[0][0],c.ig[0][1],null,null,1);if(c.ig.some(a=>!(g.C[a[1]*c.w+a[0]]<1/0)))ko.push('gruppo diviso da una porta');['N','O'].forEach(z=>{c[z]=c[z].map(b=>/[DKS]/.test(b)?'A':b)});c.cambiato();const q=c.raggio(c.ig[0][0],c.ig[0][1],null,null,1);if(c.ig.length<4||new Set(c.ig.map(String)).size!==c.ig.length)ko.push('partenza');if(c.in.length<8)ko.push('nemici '+c.in.length);if(c.in.filter(a=>!(q.C[a[1]*c.w+a[0]]<1/0)).length>1)ko.push('nemici irraggiungibili');if(c.testo().length>12000)ko.push('troppo grande '+c.testo().length);if(ko.length)o.luoghi.push(k+' '+m+' '+s+': '+ko)}return o}""")
        ok(r['dist'] == [3, 4, 2], 'una diagonale vale quanto un passo dritto, e i grandi contano dal bordo', r['dist']); ok(r['metri'] == ['1,5 m', '9 m', '4,5 m'], 'le distanze si leggono in metri', r['metri'])
        ok(r['vede'] == [False, True] and r['aperta'], 'una porta chiusa ferma lo sguardo, aperta no', r['vede'], r['aperta']); ok(r['passi'][0] == 6 and r['passi'][1] == 0 and r['passi'][2] == 4 and not r['chiusa'], 'i passi si contano bene e una porta chiusa non si attraversa', r['passi'], r['chiusa'])
        ok(r['cop'][0] in (1, 2) and r['cop'][1] == 0 and r['cop'][2] == 3, 'un barile copre, un muro nasconde', r['cop'])
        ok(44 <= r['sfera'] <= 60 and 5 <= r['cono'] <= 10 and r['linea'] == 10 and r['cubo'] == 16 and not r['muro'], 'le aree coprono le caselle giuste e non passano i muri', r['sfera'], r['cono'], r['linea'], r['cubo'])
        T = r['testi']; ok(T[0] == {'t': 'cono', 'r': 3} and T[1] == {'t': 'sfera', 'r': 4} and T[2] == {'t': 'linea', 'r': 20, 'w': 1} and T[3] == {'t': 'cubo', 'r': 3} and T[4] == {'t': 'sfera', 'r': 4} and not any(T[5:]), 'dal testo di un incantesimo si capisce che area disegna', T)
        ok(r['bit'] and r['giro'], 'quello che si salva torna uguale'); ok(not r['luoghi'], 'tutti i %d luoghi generati si possono giocare' % r['n'], r['luoghi'][:8])


async def serata(ok):
    """Il master prepara e mostra, i giocatori si muovono nel loro turno, il tablet fa vedere tutto."""
    async with Tavolo(args=GL) as t:
        n = await t.scheda('nerian'); await t.scheda('johan'); m = await t.master(); s = await t.schermo(1100, 700); await m.bring_to_front()
        ok(not await s.evaluate("document.body.classList.contains('campo')") and not await n.query_selector('#nav .ncm') and await m.is_hidden('#campo'), 'senza un campo tutto resta com’era')
        await metti(m, 'Goblin', 3); ok(await m.is_visible('[data-cmp]'), 'dallo scontro si va a preparare il campo'); b = await n.evaluate("async()=>{const K=await import('/campo.js');return " + DUE + "}")
        await campo(m, b, False); ok(await leggi(m, 'stato/campo') is None and await m.inner_text('#campo .cst span') == 'lo vedi solo tu', 'finché non lo mostri lo vedi solo tu', await leggi(m, 'stato/campo'))
        L = await m.evaluate(A + ".lista().map(p=>[p.id,p.x,p.y,p.nas])"); ok(len(L) == 7 and len({(a[1], a[2]) for a in L}) == 7 and all(a[1] >= 10 for a in L if a[0][:2] == 'np'), 'gruppo e nemici hanno già il loro posto', L)
        await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(500); c = await leggi(m, 'stato/campo'); mo = await leggi(m, 'stato/mosse')
        ok(c and c['on'] == 1 and '"S"' not in json.dumps(c) and 'S' not in json.loads(c['b'])['o'], 'la porta segreta non arriva ai giocatori'); ok(mo['n'] == '[]' and 'Goblin' not in json.dumps(mo) + json.dumps(c), 'nemmeno i nemici che non si vedono', mo)
        await m.click('#rail [data-p=scontro]'); await m.click('#via'); await m.wait_for_timeout(500); mo = await leggi(m, 'stato/mosse'); ok('Goblin' not in json.dumps(mo), 'iniziato lo scontro, dietro la porta chiusa restano invisibili', mo)
        await s.bring_to_front(); await pronto(s); await s.wait_for_timeout(500); ok(await s.evaluate("document.body.classList.contains('campo')") and await s.evaluate(A + ".lista().length") == 4, 'sul tablet c’è il campo con il gruppo')
        Q = await s.evaluate("(()=>{const r=q=>document.querySelector(q).getBoundingClientRect(),a=r('#tl'),b=r('#party');return [a.bottom,b.top,b.bottom-innerHeight,document.documentElement.scrollWidth-innerWidth]})()"); ok(Q[1] - Q[0] > 380 and Q[2] <= 0 and Q[3] <= 0, 'e fra i turni e le carte resta spazio per vederlo', Q)
        # un turno che non è il tuo: si guarda e basta
        await m.bring_to_front(); await turno(m, 'np:'); await n.bring_to_front(); await n.wait_for_timeout(300); ok(await n.is_visible('#nav .ncm'), 'sul telefono compare «Campo»'); await n.click('#nav .ncm'); await pronto(n); await n.wait_for_timeout(500)
        ok(not await n.evaluate(A + ".raggiungibili().length") and 'Non è il tuo turno' in await n.inner_text('#cmp .abar'), 'fuori dal tuo turno non ti muovi', await n.inner_text('#cmp .abar'))
        await m.bring_to_front(); await turno(m, 'pg:nerian'); await n.bring_to_front(); await n.wait_for_timeout(2600); R = await n.evaluate(A + ".raggiungibili()"); ok(R and max(r[2] for r in R) == 6, 'nel tuo turno hai i metri della tua scheda: 9 metri, sei caselle', len(R), R and max(r[2] for r in R)); ok('Restano 9 m' in await n.inner_text('#cmp .abar'), 'e lo leggi', await n.inner_text('#cmp .abar'))
        ok(not await n.is_visible('#tv .tvi.turn'), 'con il campo aperto l’avviso del turno non lo copre')
        await tocca(n, 9, 5); ok(await n.is_visible('.abar [data-b=vai]'), 'tocchi una casella e vedi la strada', await n.inner_text('.abar'))
        await n.click('.abar [data-b=vai]'); await n.wait_for_timeout(500); mo = await leggi(n, 'stato/mosse'); ok(mo['p']['nerian']['x'] == 9 and mo['p']['nerian']['u'] >= 4, 'la mossa vale per tutti', mo['p']); u = mo['p']['nerian']['u']; await n.wait_for_timeout(1500); Q = await n.evaluate("(()=>{const D="+A+".D(),p=D.proietta(9.5,0,5.5),b=document.querySelector('#cmp .abar').getBoundingClientRect();return [p[0]/innerWidth,b.left,innerWidth-b.right,b.width]})()"); ok(.05 < Q[0] < .95 and Q[1] == 0 and abs(Q[2]) < 1, 'la vista segue la miniatura e la barra sta tutta nello schermo', Q)
        await m.bring_to_front(); await m.wait_for_timeout(300); await s.bring_to_front(); await s.wait_for_timeout(400); ok(await dove(m, 'pg:nerian') == [9, 5] and await dove(s, 'pg:nerian') == [9, 5], 'anche per il master e il tablet', await dove(m, 'pg:nerian'), await dove(s, 'pg:nerian')); await n.bring_to_front(); await n.wait_for_timeout(200)
        await n.click('.abar [data-b=scatto]'); await n.wait_for_timeout(300); R = await n.evaluate(A + ".raggiungibili()"); ok(max(r[2] for r in R) == 12 - u, 'lo Scatto raddoppia', max(r[2] for r in R), u); await n.click('.abar [data-b=scatto]'); await n.wait_for_timeout(200)
        await n.click('.abar [data-b=torna]'); await n.wait_for_timeout(400); mo = await leggi(n, 'stato/mosse'); ok(mo['p']['nerian']['x'] != 9 and mo['p']['nerian']['u'] == 0, '«Torna indietro» rimette la miniatura e i metri', mo['p'])
        # la porta: accanto si apre, e chi c'è dietro si vede
        await n.evaluate("window.__cp.dati.muovi('nerian',9,5,0)"); await n.wait_for_timeout(500); ok(await n.is_visible('.abar [data-b=apri]'), 'la porta accanto si può aprire', await n.inner_text('.abar')); await n.click('.abar [data-b=apri]'); await m.bring_to_front(); await m.wait_for_timeout(700)
        c = await leggi(m, 'stato/campo'); mo = await leggi(m, 'stato/mosse'); ok('A' in json.loads(c['b'])['o'] and not mo['po'], 'il master la ritrova aperta nella mappa', mo['po']); ok('Goblin' in mo['n'], 'e adesso i goblin si vedono', mo['n'])
        await n.bring_to_front(); await n.wait_for_timeout(500); N = await n.evaluate(A + ".lista().filter(p=>p.lato==='np').map(p=>[p.id,p.x,p.y])"); ok(N and len(N) < 4, 'anche sul telefono', N); v = await leggi(m, 'stato/visto'); ok(v and len(v['v']) > 5, 'quello che avete visto resta scoperto')
        # lasciare un nemico: l'avviso dell'attacco di opportunità
        g = N[0][0]; await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 8, 5]); await n.wait_for_timeout(700); ok(await dove(n, g) == [8, 5], 'il master muove un nemico e lo vedono tutti', await dove(n, g))
        R = await n.evaluate(A + ".raggiungibili()"); x = next((r for r in sorted(R, key=lambda q: q[2]) if abs(r[0] - 8) > 1 or abs(r[1] - 5) > 1), None); await n.evaluate(A + ".centra()"); await n.wait_for_timeout(1200); await tocca(n, x[0], x[1]); ok('può colpirti' in await n.inner_text('.abar'), 'se lasci la portata di un nemico te lo dice', x, await n.inner_text('.abar'))
        await n.keyboard.press('Escape'); await n.wait_for_timeout(200); await n.click('#cmp [data-v=x]'); await n.wait_for_timeout(400); ok(not await n.is_visible('#cmp') and await n.is_visible('#nav'), 'e si torna alla scheda')
        # via il campo: tutto come prima, lo scontro va avanti
        await m.bring_to_front(); await m.click('#rail [data-p=campo]'); await m.click('#cam [data-c=togli]'); await m.wait_for_timeout(1700); ok(not await s.evaluate("document.body.classList.contains('campo')") and not await n.query_selector('#nav .ncm') and (await leggi(m, 'scontro/stato'))['on'], 'tolto il campo, lo scontro continua come sempre')
    ok(not t.errs, 'nessun errore', t.errs)


async def colpi(ok):
    """Distanze e coperture negli attacchi del master, colpi scelti sul campo, aree con chi c'è dentro."""
    async with Tavolo(args=GL) as t:
        n = await t.scheda('nerian'); q = await t.scheda('coco'); m = await t.master(); await m.bring_to_front(); await metti(m, 'Goblin', 3); b = await n.evaluate("async()=>{const K=await import('/campo.js'),C=K.Campo.da(" + DUE + ");C.metti(10,5,3,'A');C.neb=0;C.cambiato();return C.testo()}")
        await campo(m, b); await m.evaluate(A + ".scegli('pg:shamat')"); await m.click('#campo .abar [data-b=esce]'); await m.wait_for_timeout(300); ok((await leggi(m, 'stato/campo'))['fuori'] == ['shamat'] and await dove(m, 'pg:shamat') is None and await m.is_visible('#cam [data-rientra=shamat]'), 'chi manca si toglie dal campo'); await m.click('#cam [data-rientra=shamat]'); await m.wait_for_timeout(300); ok(await dove(m, 'pg:shamat') is not None, 'e si rimette')
        await m.click('#rail [data-p=scontro]'); await m.click('#via'); await m.wait_for_timeout(400); g = await turno(m, 'np:'); await m.wait_for_timeout(300)
        await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 4, 5]); await m.wait_for_timeout(400); await m.evaluate("window.__regia.ridisegna()"); await m.wait_for_timeout(300); tx = await m.inner_text('.nsc .crow'); ok('1,5 m' in tx and 'm\n' in tx + '\n', 'accanto a ogni bersaglio c’è la distanza', tx)
        await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 17, 2]); await m.wait_for_timeout(300); await m.evaluate("window.__regia.ridisegna()"); await m.wait_for_timeout(200); ok('non ci arriva' in await m.inner_text('.nsc .nat'), 'e se un attacco non ci arriva lo dice', await m.inner_text('.nsc .nat'))
        await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 4, 5]); await m.wait_for_timeout(300); await m.evaluate("window.__regia.ridisegna()"); await m.wait_for_timeout(200); await m.evaluate("[...document.querySelectorAll('.nsc .na')].find(b=>/Arco/.test(b.textContent)).click()"); await m.wait_for_timeout(300); ok('addosso' in await m.inner_text('.nsc .nre') and 'svantaggio' in await m.inner_text('.nsc .nre'), 'tirare con un nemico addosso dà svantaggio', await m.inner_text('.nsc .nre'))
        await m.evaluate("(()=>{const b=document.querySelector('[data-nsi]');if(b)b.click()})()"); await m.wait_for_timeout(200); await m.click('[data-nap]'); await m.wait_for_timeout(500); ge = await leggi(m, 'stato/gesti'); ok(ge and ge['q'][-1]['a'].startswith('pg:') and ge['q'][-1]['n'].startswith('−'), 'il colpo del nemico si vede sul campo', ge)
        # il soffio di un nemico: si posa l'area, e chi c'è dentro diventa il bersaglio
        await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 2, 5]); await m.wait_for_timeout(250); await m.evaluate("(()=>{window.__preso=null;window.__campo.area('" + g + "',{t:'cono',r:4,d:0,nome:'Soffio',tinta:'fuoco'},l=>{window.__preso=l})})()"); await m.wait_for_timeout(300); ok('Soffio' in await m.inner_text('#campo .abar'), 'il master posa l’area di un attacco', await m.inner_text('#campo .abar')); await m.click('#campo .abar [data-b=scatena]'); await m.wait_for_timeout(300); P = await m.evaluate("window.__preso"); ok(P and any(x.startswith('pg:') for x in P) and (await leggi(m, 'stato/aree'))['_m']['fatto'], 'e chi c’è dentro diventa il bersaglio', P); await m.evaluate("([i,x,y])=>window.__campo.sposta(i,x,y)", [g, 4, 5]); await m.wait_for_timeout(250)
        # Nerian colpisce scegliendo sul campo
        await turno(m, 'pg:nerian'); await n.bring_to_front(); await n.wait_for_timeout(2600); await n.evaluate("window.__ecoOn('roll',{k:'atk',label:'Spadone',nat:15,total:20,dmg:3,parts:[3]})"); await n.wait_for_timeout(700); tx = await n.inner_text('#tv .tvi.hit'); ok('m' in tx and 'Sceglilo sul campo' in tx, 'i bersagli hanno la distanza e si possono scegliere sul campo', tx)
        await n.click('#tv [data-a=colpomira]'); await pronto(n); await n.wait_for_timeout(700); ok('3 danni' in await n.inner_text('#cmp .abar') and not await n.is_visible('#tv .tvi.hit'), 'si prende la mira', await n.inner_text('#cmp .abar')); await n.evaluate(A + ".centra()"); await n.wait_for_timeout(1500); x, y = await dove(n, g); await tocca(n, x, y); await n.wait_for_timeout(300); C = await n.evaluate("Object.entries(__MOCK.store).filter(([k])=>/\\/colpi\\//.test(k)).map(([,v])=>v)"); ok(len(C) == 1 and C[0]['to'] == g and C[0]['n'] == 3, 'toccando il nemico il colpo va a lui', C)
        # un'area: la vedono tutti, si scatena, e il danno va a chi era dentro
        await n.evaluate("window.__ecoOn('cast',{name:'Frantumare',lv:2,base:2,x:'Una sfera del raggio di 3 metri: chi è dentro tira un tiro salvezza.'})"); await n.click('#cmp [data-v=x]'); await n.wait_for_timeout(900); ok(await n.is_visible('#tv [data-a=posa]'), 'un incantesimo ad area si può posare', await n.inner_text('#tv')); await n.click('#tv [data-a=posa][data-v="1"]'); await n.wait_for_timeout(700); ok('3 m' in await n.inner_text('#cmp .abar') and 'Frantumare' in await n.inner_text('#cmp .abar'), 'con la sua misura', await n.inner_text('#cmp .abar'))
        await n.evaluate(A + ".inquadra('" + g + "',5)"); await n.wait_for_timeout(1500); await tocca(n, x, y); await n.wait_for_timeout(500); z = (await leggi(n, 'stato/aree'))['nerian']; ok(abs(z['x'] - x - .5) < .6 and z['r'] == 2 and 'Goblin' in await n.inner_text('#cmp .abar'), 'si sposta dove tocchi e dice chi c’è dentro', z, await n.inner_text('#cmp .abar'))
        await m.bring_to_front(); await m.wait_for_timeout(300); await n.bring_to_front(); await n.click('.abar [data-b=scatena]'); await n.wait_for_timeout(500); z = (await leggi(n, 'stato/aree'))['nerian']; ok(z.get('fatto') and g in z['pr'], 'scatenata, resta chi c’era dentro', z); await m.bring_to_front(); await m.wait_for_timeout(400); ok('Frantumare' in await m.inner_text('#regia'), 'e il master lo legge')
    ok(not t.errs, 'nessun errore', t.errs)


async def ritocchi(ok):
    """Disegnare muri e cose, tenere un campo da parte, stendere un'immagine, farlo costruire allo Scriba; anche senza la parola del master e senza 3D."""
    from PIL import Image; import io
    f = io.BytesIO(); Image.new('RGB', (900, 600), (90, 120, 70)).save(f, 'JPEG')
    async with Tavolo(args=GL) as t:
        m = await t.master(); await m.click('#rail [data-p=campo]'); await m.wait_for_timeout(400); ok(await m.evaluate("(()=>{const c=document.querySelector('[data-pia]');return c.width>100&&c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]===255})()"), 'il luogo si vede prima di sceglierlo')
        for k in ('foresta', 'moli', 'cripta'): await m.click('#cam [data-t=%s]' % k); await m.wait_for_timeout(80)
        await m.click('#cam [data-m=p]'); await m.click('#cam [data-c=usa]'); await pronto(m); ok(await m.is_visible('#campo') and 'cripta' in (await m.inner_text('#cam h3')).lower(), 'il campo prende posto sulla pagina del master')
        b = await m.evaluate("async()=>{const K=await import('/campo.js');return " + DUE + "}"); await m.evaluate("b=>window.__campo.daTesto(b)", b); await pronto(m); await m.evaluate(A + ".D().guarda({incl:1.5,subito:true})"); await m.wait_for_timeout(1500); n0 = await m.evaluate("window.__campo.testo()")
        await m.click('#cam [data-c=ritocca]'); await m.click('#cam [data-at=muro]'); a, c = await m.evaluate(CELLA, [3, 1.6]), await m.evaluate(CELLA, [6, 1.6]); await m.mouse.move(*a); await m.mouse.down()
        for i in range(1, 9): await m.mouse.move(a[0] + (c[0] - a[0]) * i / 8, a[1] + (c[1] - a[1]) * i / 8)
        await m.mouse.up(); await m.wait_for_timeout(300); d = json.loads(await m.evaluate("window.__campo.testo()")); w = d['w']; ok(d['n'][2 * w + 3:2 * w + 7].count('1') >= 3, 'un muro si disegna trascinando', d['n'][2 * w:3 * w])
        await m.click('#cam [data-at=cosa]'); await m.click('#cam [data-gr=luci]'); await m.click('#cam [data-co=braciere]'); await tocca(m, 5, 8); d = json.loads(await m.evaluate("window.__campo.testo()")); ok(any(x[0] == 'braciere' and int(x[1]) == 5 and int(x[2]) == 8 for x in d['a']), 'e una cosa si posa con un tocco', d['a'])
        await m.click('#cam [data-at=gomma]'); await tocca(m, 5, 8); ok(not any(x[0] == 'braciere' for x in json.loads(await m.evaluate("window.__campo.testo()"))['a']), 'la gomma la toglie'); 
        for _ in range(3): await m.click('#cam [data-c=annulla]'); await m.wait_for_timeout(80)
        ok(await m.evaluate("window.__campo.testo()") == n0, '«Annulla» riporta tutto com’era'); await m.click('#cam [data-c=fatto]')
        await m.click('#cam [data-c=serba]'); await m.click('#cam [data-c=cambia]'); await m.wait_for_timeout(300); ok(await m.is_visible('#cam [data-apri]') and 'Due stanze' in await m.inner_text('#cam .cpr'), 'un campo si tiene da parte')
        await m.set_input_files('#cam [data-cfi]', {'name': 'mappa.jpg', 'mimeType': 'image/jpeg', 'buffer': f.getvalue()}); await m.wait_for_selector('#cam [data-imp]', timeout=9000); await m.fill('#cam [data-f=larga]', '30'); await m.press('#cam [data-f=larga]', 'Tab'); await m.wait_for_timeout(250); await m.click('#cam [data-c=terra]'); await m.wait_for_timeout(900); await pronto(m)
        d = json.loads(await m.evaluate("window.__campo.testo()")); ok(d['w'] == 30 and d['h'] == 20, 'un’immagine diventa il terreno, con le sue proporzioni', d['w'], d['h']); await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(500); im = await leggi(m, 'stato/campoimg'); ok(im and im['img'].startswith('data:image') and im['id'] == (await leggi(m, 'stato/campo'))['img'], 'e arriva anche agli altri schermi')
        await m.evaluate("window.__scriba={ready:()=>true,ask:async(k,i)=>{window.__ask=[k,i.t,i.leg.cose.length];return {campo:{nome:'La cantina',base:'',larga:24,alta:14,ora:'buio',fondo:'pieno',muro:'mattoni',stanze:[{x:1,y:1,larga:10,alta:11,fondo:'lastre',muro:'mattoni'},{x:11,y:5,larga:3,alta:2,fondo:'terra'},{x:14,y:1,larga:9,alta:11,fondo:'assi',muro:'mattoni'}],porte:[{x:10,y:5,lato:'est',tipo:'aperta'},{x:14,y:6,lato:'ovest',tipo:'chiusa'}],cose:[{cosa:'barile',x:2,y:2},{cosa:'inventata',x:3,y:3},{cosa:'casse',quante:3}],gruppo:{x:3,y:9},nemici:{x:20,y:3}},fonti:[],inventato:[]}}}")
        await m.click('#cam [data-c=cambia]'); await m.wait_for_timeout(200); await m.fill('#cam [data-f=testo]', 'La cantina di una distilleria'); await m.evaluate("window.__scriba&&0"); await m.click('#cam [data-t=cripta]'); await m.click('#cam [data-c=scriba]'); await m.wait_for_timeout(500); ok((await m.evaluate('window.__ask'))[0] == 'campo' and 'La cantina' in await m.inner_text('#cam [data-n]'), 'lo Scriba costruisce il posto descritto', await m.inner_text('#cam [data-n]')); ok((await leggi(m, 'stato/campo'))['on'] == 1, 'finché non decidi, resta quello di prima'); await m.click('#cam [data-c=usa]'); await m.wait_for_timeout(700); await pronto(m); ok((await leggi(m, 'stato/campo'))['on'] == 0, 'quello nuovo non si mostra da solo'); await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(400); d = json.loads(await m.evaluate("window.__campo.testo()")); ok(d['nome'] == 'La cantina' and any(x[0] == 'barile' for x in d['a']) and len(d['ig']) >= 4 and len(d['in']) >= 6, 'e ci si può combattere', d['a'])
        ok(await leggi(m, 'stato/campoimg') is not None and (await leggi(m, 'stato/campo'))['img'] == '', 'il campo nuovo non usa l’immagine di prima')
    ok(not t.errs, 'nessun errore', t.errs)
    async with Tavolo(init='window.__no3d=1;localStorage.setItem("eco-parola","");') as t:
        n = await t.scheda('nerian'); m = await t.master(); await m.click('#rail [data-p=campo]'); await m.wait_for_timeout(300); await m.click('#cam [data-t=strada]'); await m.click('#cam [data-c=usa]'); await pronto(m); await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(300); await n.bring_to_front(); await n.click('#nav .ncm'); await pronto(n); await n.wait_for_timeout(300)
        ok(await n.evaluate("(()=>{const c=document.querySelector('.arena canvas'),d=c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data;return d[0]+d[1]+d[2]>30})()"), 'senza 3D il campo si vede in pianta'); ok(await n.evaluate(A + ".raggiungibili().length") > 20, 'fuori dallo scontro ci si muove liberamente')
    ok(not t.errs, 'nessun errore nemmeno lì', t.errs)

async def ovunque(ok):
    """Il campo del master lo segue in ogni sezione, e dall'anteprima del tablet si arriva dove i nemici si trascinano."""
    async with Tavolo(args=GL) as t:
        await t.scheda('nerian', attesa=400); m = await t.master(); await m.bring_to_front(); await metti(m, 'Bandito', 2)
        await m.evaluate("location.hash='sessioni'"); await m.wait_for_timeout(400); await campo(m, await m.evaluate("async()=>{const K=await import('/campo.js');return " + DUE + "}"))
        ok(await m.is_visible('#campo.fin'), 'da «Sessioni» il campo si apre in una finestra'); await m.click('#rail [data-p=scontro]'); await m.click('#via'); await m.wait_for_timeout(500)
        ok('2 nemici che il gruppo non vede' in await m.inner_text('#campo .cst'), 'dice quanti nemici il gruppo non vede ancora', await m.inner_text('#campo .cst'))
        r = await m.evaluate("(()=>{const a=document.getElementById('campo').getBoundingClientRect(),b=document.getElementById('cass').getBoundingClientRect();return [a.left,b.right]})()"); ok(r[0] >= r[1] - 1, 'la finestra non finisce sotto il pannello', r)
        i = await m.evaluate(A + ".lista().find(p=>p.id.startsWith('np:')).id"); da = await dove(m, i); await m.evaluate(A + ".D().guarda({x:12,y:6,d:20,incl:1.4,subito:true})"); await m.wait_for_timeout(300)
        await trascina(m, da, [da[0] - 1, 3]); ok(await dove(m, i) == [da[0] - 1, 3], 'un nemico che il gruppo non vede si trascina', da, await dove(m, i))
        ok('np:' not in json.dumps((await leggi(m, 'stato/mosse')) or {}), 'e resta nascosto al gruppo'); await trascina(m, [da[0] - 1, 3], [8, 5]); ok(await dove(m, i) == [8, 5], 'il master lo porta anche oltre una porta chiusa', await dove(m, i))
        ok('np:' in json.dumps(await leggi(m, 'stato/mosse')), 'arrivato in vista, il gruppo lo vede'); await trascina(m, [8, 5], [8, 7]); ok(await dove(m, i) == [8, 7], 'e da visibile si trascina ancora', await dove(m, i))
        await m.click('#campo [data-f=x]'); await m.wait_for_timeout(150); ok(await m.is_hidden('#campo') and (await leggi(m, 'stato/campo'))['on'], 'la finestra si chiude e il campo resta sul tablet')
        ok(await m.is_visible('[data-cmv]'), 'in «Scontro» c’è il pulsante per riaprirlo'); await m.click('#cassx'); await m.keyboard.press('v'); await m.wait_for_timeout(1500); await m.click('#vst .vsb'); await m.wait_for_timeout(500)
        ok(await m.is_visible('#campo.fin') and await m.query_selector('#vst') is None, 'un clic sull’anteprima porta al campo vero')
        await m.evaluate("location.hash='tavolo'"); await m.wait_for_timeout(400); ok(await m.is_visible('#p-tavolo #campo:not(.fin)'), 'in «Tavolo» torna al suo posto, in cima')
        v = await m.evaluate("""async()=>{const L=await import('/luoghi.js'),K=await import('/campo.js');const o=[];for(const [k] of L.LUOGHI){if(k==='cripta'||k==='fogne')continue;for(let s=1;s<9;s++){const c=L.costruisci(k,{misura:'m',seme:s*77});const v=c.visti(c.ig.slice(0,4).map(g=>({x:g[0],y:g[1],s:1.5})));const n=c.in.slice(0,4).filter(q=>v[q[1]*c.w+q[0]]).length;if(n<4)o.push([k,s,n])}}return o}""") 
        ok(v is not None and len(v) <= 4, 'nei luoghi all’aperto e nelle case i primi nemici partono in vista', v)
    ok(not t.errs, 'nessun errore', t.errs)

def dungeon():
    """una mappa finta come quelle che si trovano in giro: roccia scura, tre stanze, corridoi, griglia sottile, bordo spostato"""
    from PIL import Image, ImageDraw; import io, random
    r = random.Random(3); c, ox, oy, W, H = 60, 19, 34, 24, 16; P = [[0] * W for _ in range(H)]
    for x, y, w, h in ((2, 2, 7, 6), (13, 2, 8, 5), (6, 10, 10, 5), (9, 4, 4, 1), (7, 8, 1, 2), (15, 7, 1, 3)):
        for b in range(y, y + h):
            for a in range(x, x + w): P[b][a] = 1
    im = Image.new('RGB', (W * c + 40, H * c + 60), (30, 28, 34)); d = ImageDraw.Draw(im)
    for y in range(H):
        for x in range(W):
            if P[y][x]: v = r.randrange(-9, 9); d.rectangle((ox + x * c, oy + y * c, ox + x * c + c - 1, oy + y * c + c - 1), fill=(150 + v, 140 + v, 126 + v), outline=(112, 104, 92))
    for _ in range(1500): x, y = r.randrange(im.width), r.randrange(im.height); q = im.getpixel((x, y)); d.ellipse((x, y, x + 5, y + 5), fill=tuple(max(0, k + r.randrange(-14, 14)) for k in q))
    f = io.BytesIO(); im.save(f, 'JPEG', quality=85); return f.getvalue(), P
async def mappe(ok):
    """Importare una mappa: la griglia e i muri si riconoscono da soli, i file dei programmi di mappe portano porte e luci, un'immagine grande viaggia a pezzi."""
    import base64
    img, P = dungeon()
    async with Tavolo(args=GL) as t:
        n = await t.scheda('nerian', attesa=400); m = await t.master(); await m.bring_to_front(); await metti(m, 'Bandito', 2); await m.click('#rail [data-p=campo]'); await m.wait_for_timeout(300)
        carica = lambda nome, dati, tipo='image/jpeg': m.set_input_files('#cam [data-cfi]', {'name': nome, 'mimeType': tipo, 'buffer': dati})
        await carica('Tomba_del_re_24x16.jpg', img); await m.wait_for_selector('#cam [data-imp]', timeout=20000); await m.wait_for_timeout(300); x = await m.inner_text('#cam .imp'); ok('riconosciuto la griglia' in x, 'la griglia stampata si riconosce da sola', x[:120])
        ok(await m.input_value('#cam [data-f=nomeimp]') == 'Tomba del re', 'il nome viene dal file, ripulito', await m.input_value('#cam [data-f=nomeimp]')); await m.click('#cam [data-c=terra]'); await pronto(m); d = json.loads(await m.evaluate("window.__campo.testo()")); w, h = d['w'], d['h']
        best = max(sum((d['p'][(y + dy) * w + x + dx] == 'X') != bool(P[y][x]) for y in range(16) for x in range(24) if 0 <= y + dy < h and 0 <= x + dx < w) / 384 for dy in (0, 1) for dx in (0, 1)); ok(best > .985 and d['neb'] == 1 and d['mb'] == 1, 'stanze e roccia tornano, casella per casella', round(best, 3), w, h)
        l = await m.evaluate(A + ".lista().map(p=>[p.id.slice(0,2),p.x,p.y])"); ok(len(l) == 6 and all(d['p'][y * w + x] == 'l' for _, x, y in l), 'gruppo e nemici partono dentro le stanze', l)
        await m.click('#cam [data-c=ritocca]'); await m.click('#cam [data-at=ingresso]'); g = max(((x, y) for y in range(h) for x in range(w) if d['p'][y * w + x] == 'l'), key=lambda q: q[0] - q[1]); await tocca(m, *g); await m.wait_for_timeout(500); e = json.loads(await m.evaluate("window.__campo.testo()")); ok(max(abs(e['ig'][0][0] - g[0]), abs(e['ig'][0][1] - g[1])) <= 1, 'l’ingresso del gruppo si sposta con un tocco', e['ig'][:2], g); await m.click('#cam [data-c=fatto]')
        await m.click('#cam [data-c=cambia]'); await carica('Tomba.jpg', img); await m.wait_for_selector('#cam [data-imp]', timeout=20000); await m.click('#cam [data-come=pietra]'); await m.click('#cam [data-c=terra]'); await pronto(m); d = json.loads(await m.evaluate("window.__campo.testo()"))
        ok('#' in d['p'] and 'X' not in d['p'] and sum(a[0] == 'torcia' for a in d['a']) >= 4 and d['ora'] == 'buio', 'oppure diventa un dungeon di pietra, con le torce')
        await m.click('#cam [data-c=cambia]'); await carica('Tomba.jpg', img); await m.wait_for_selector('#cam [data-imp]', timeout=20000); await m.fill('#cam [data-f=larga]', '30'); await m.press('#cam [data-f=larga]', 'Tab'); await m.wait_for_timeout(300); await m.click('#cam [data-i=muri]'); await m.wait_for_timeout(200); await m.click('#cam [data-c=terra]'); await pronto(m); d = json.loads(await m.evaluate("window.__campo.testo()"))
        ok(d['w'] == 30 and set(d['p']) == {'l'} and d['neb'] == 0, 'senza muri e con la larghezza decisa a mano è un terreno aperto', d['w'])
        V = {'format': .3, 'resolution': {'map_origin': {'x': 2, 'y': 1}, 'map_size': {'x': 14, 'y': 10}, 'pixels_per_grid': 50}, 'line_of_sight': [[{'x': 9, 'y': 1}, {'x': 9, 'y': 11}], [{'x': 2, 'y': 6}, {'x': 9, 'y': 6}]], 'portals': [{'position': {'x': 9, 'y': 3.5}, 'bounds': [{'x': 9, 'y': 3}, {'x': 9, 'y': 4}], 'closed': True}], 'lights': [{'position': {'x': 5, 'y': 3}, 'range': 6, 'color': 'ff3366ff'}], 'image': base64.b64encode(img).decode()}
        await m.click('#cam [data-c=cambia]'); await carica('covo.dd2vtt', json.dumps(V).encode(), 'application/octet-stream'); await m.wait_for_selector('#cam [data-imp]', timeout=20000); ok('i muri, una porta e una luce' in await m.inner_text('#cam .imp'), 'un file .dd2vtt porta muri, porte e luci', (await m.inner_text('#cam .imp'))[:200]); await m.click('#cam [data-c=terra]'); await pronto(m); d = json.loads(await m.evaluate("window.__campo.testo()"))
        ok(d['w'] == 14 and d['h'] == 10 and d['o'][2 * 15 + 7] == 'D' and d['o'][5 * 15 + 7] == '1' and d['n'][5 * 14:5 * 14 + 7] == '1111111' and d['a'] == [['luce', 3, 2, 3.6, '3366ff']], 'ogni cosa al suo posto', d['o'][2 * 15 + 7], d['a'])
        await m.click('#cam [data-c=cambia]'); await carica('rotto.dd2vtt', b'{"a":1}', 'application/octet-stream'); await m.wait_for_timeout(500); ok('non trovo una mappa' in await m.inner_text('#cam'), 'un file sbagliato lo dice chiaro'); await m.click('#cam [data-c=indietro]')
        # un'immagine grande: si divide, viaggia e si ricompone uguale
        u = await m.evaluate("async()=>{const I=await import('/importa.js'),A=await import('/arena.js');const u='data:image/webp;base64,'+'abcdefghij'.repeat(210000),L=I.pezzi(u),D=i=>({exists:()=>!!L[i],data:()=>({id:'k',n:L.length,img:L[i]})});return [L.length,(await A.aPezzi(async i=>D(i),'k'))===u,await A.aPezzi(async i=>D(i),'altro'),Math.max(...L.map(x=>x.length))]}"); ok(u[0] == 3 and u[1] and u[2] == '' and u[3] < 1000000, 'un’immagine grande viaggia in tre pezzi e torna intera', u)
        await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(700); await n.bring_to_front(); await n.click('#nav .ncm'); await pronto(n); await n.wait_for_timeout(800); ok((await leggi(m, 'stato/campo'))['img'] == (await leggi(m, 'stato/campoimg'))['id'], 'i telefoni ricevono la mappa')
    ok(not t.errs, 'nessun errore', t.errs)


async def tempo(ok):
    """Pioggia, neve e nebbia restano dove si vede il cielo: nei luoghi già pronti, in quelli dello Scriba, nelle mappe importate, e su ogni schermo."""
    async with Tavolo(args=GL) as t:
        p = await t.pagina('vuota', 'versione.json', 400, 300, attesa=100)
        r = await p.evaluate("""async()=>{const K=await import('/campo.js'),L=await import('/luoghi.js'),o={male:[],n:0};
          for(const [k] of L.LUOGHI)for(const m of ['p','m','g'])for(let s=1;s<13;s++){const c=L.costruisci(k,{seme:s*7919,misura:m}),T=c.tetto(),q=c.riparo_(),att=/cripta|fogne/.test(k)?'dentro':/taverna|magazzino|palazzo|canneto/.test(k)?'misto':'fuori';o.n++;if(q!==att)o.male.push(k+m+s+' '+q);
            const D={taverna:'al',magazzino:'la',palazzo:'am'}[k];if(D)for(let i=0;i<T.length;i++)if(!!T[i]!==D.includes(c.P[i])){o.male.push(k+m+s+' casella '+i);break}}
          const S=x=>L.daDisegno(x).riparo_(),st=(f,m)=>[{x:3,y:3,larga:10,alta:8,fondo:f,muro:m}];o.scriba=[S({nome:'La cantina',fondo:'pieno',stanze:st('terra','pietra')}),S({nome:'Il casolare',fondo:'erba',stanze:st('assi','legno')}),S({nome:'Il cortile dei Vetrai',fondo:'casa',stanze:st('lastre')}),S({nome:'La fossa',fondo:'terra',stanze:st('terra','pietra')}),S({nome:'La fossa',fondo:'terra',tetto:'tutto',stanze:[]})];
          const im=(n,te)=>{const c=K.Campo.vuoto(20,14,'l');c.mb=1;c.nome=n;c.te=te||'';c.cambiato();return c.riparo_()};o.nomi=[im('La taverna del porto'),im('Il cortile della locanda'),im('Tavern 1st floor'),im('Bosco'),im('Mappa'),im('Bosco','c'),im('La taverna','f')];
          const c=L.costruisci('taverna',{seme:3}),v=c.ver;c.te='f';c.cambiato();const d=c.constructor.da(c.testo());o.salva=[d.te,d.riparo_(),d.ver>v&&c.ver>v&&d.ver!==c.ver];return o}""")
        ok(not r['male'], 'nei %d luoghi generati il tetto sta sulle stanze e solo lì' % r['n'], r['male'][:6]); ok(r['scriba'] == ['dentro', 'misto', 'fuori', 'fuori', 'dentro'], 'nei luoghi dello Scriba si capisce dai muri, dal pavimento e da quello che dice lui', r['scriba'])
        ok(r['nomi'] == ['dentro', 'fuori', 'dentro', 'fuori', 'fuori', 'dentro', 'fuori'], 'in una mappa senza muri decide il nome, e la scelta del master vince', r['nomi']); ok(r['salva'] == ['f', 'fuori', True], 'la scelta si salva, e ogni versione ha il suo numero', r['salva'])
        # quello che si vede davvero: il pavimento della sala non si imbianca, la strada davanti sì
        q = await p.evaluate("""async()=>{document.body.innerHTML='<canvas id=c style="position:fixed;inset:0;width:400px;height:300px"></canvas>';const D=(await import('/diorama.js')).diorama,L=await import('/luoghi.js'),e=document.getElementById('c'),d=await D(e,{foto:1,qualita:'bassa',dpr:1,griglia:0}),c=L.costruisci('taverna',{seme:77,misura:'p'}),T=c.tetto(),k=document.createElement('canvas');k.width=400;k.height=300;const g=k.getContext('2d',{willReadFrequently:true}),o={};c.ora='notte';
          const pt=[];for(let y=0;y<c.h;y++)for(let x=0;x<c.w;x++)if(!c.a.some(a=>Math.hypot(a[1]-x-.5,a[2]-y-.5)<1.6)&&'ac'.includes(c.P[y*c.w+x])&&(T[y*c.w+x]||y>=c.h-2))pt.push([x,y,T[y*c.w+x]]);
          for(const w of ['','neve','pioggia','nebbia']){c.meteo=w;c.cambiato();d.campo(c,{nuovo:true,monta:false,segni:[]});d.foto();d.foto();g.drawImage(e,0,0);const I=g.getImageData(0,0,400,300).data,s=[[0,0],[0,0]];for(const [x,y,t] of pt){const q=d.proietta(x+.5,d.quota(x+.5,y+.5),y+.5),i=(Math.round(q[1])*400+Math.round(q[0]))*4;s[t][0]+=I[i]+I[i+1]+I[i+2];s[t][1]+=3}o[w||'sereno']=s.map(a=>Math.round(a[0]/a[1]))}o.n=pt.length;return o}""")
        S, N, P, B = q['sereno'], q['neve'], q['pioggia'], q['nebbia']; ok(q['n'] > 20 and N[0] - S[0] > 45, 'la neve imbianca la strada davanti alla taverna', q); ok(all(abs(w[1] - S[1]) < 12 for w in (N, P, B)), 'dentro la sala non arrivano né neve, né pioggia, né nebbia', q)
        z = await p.evaluate("""async()=>{const D=(await import('/diorama.js')).diorama,L=await import('/luoghi.js'),t=document.createElement('canvas');document.body.appendChild(t);const d=await D(t,{foto:1,qualita:'bassa',dpr:1}),c=L.costruisci('taverna',{seme:93,misura:'m',ora:'notte'}),o=[];d.campo(c,{nuovo:true,monta:false,segni:[]});for(const neb of [false,true]){d.sguardo({neb,occhi:c.ig.slice(0,4).map(g=>({x:g[0],y:g[1],s:1.5})),luci:[],subito:true});o.push(d.grafica().scintille)}d.libera();return o}""")
        ok(0 < z[1] < z[0], 'le fiamme delle stanze che il gruppo non ha visto restano nascoste', z)
        # al tavolo: il master prende una taverna da una Dorea innevata, poi cambia tempo e tetto: tutti gli schermi seguono
        s = await t.schermo(1000, 640); m = await t.master(); await m.click('#rail [data-p=campo]'); await m.wait_for_timeout(300); await m.evaluate("window.__campo.proponi('taverna','Il Gatto Nero','notte','neve')"); await m.wait_for_timeout(400)
        x = await m.inner_text('#cam'); ok('Dentro è asciutto: la neve resta fuori dalle stanze' in x, 'mentre lo prepara, il master sa che dentro non nevica', x[:260]); await m.click('#cam [data-c=usa]'); await pronto(m); await m.click('#cam [data-i=neb]'); await m.wait_for_timeout(300); await m.click('#cam [data-c=mostra]'); await m.wait_for_timeout(500); ok(await m.get_attribute('#cam [data-te=a]', 'aria-pressed') == 'true', 'il tetto sta sulle stanze')
        await s.bring_to_front(); await pronto(s); await s.wait_for_timeout(4200); chiaro = "(()=>{const D=" + A + ".D(),c=document.querySelector('.arena canvas'),k=document.createElement('canvas');k.width=c.width;k.height=c.height;const K=D.camera();D.guarda({x:3,y:15,d:9,subito:true});D.foto();const g=k.getContext('2d');g.drawImage(c,0,0);const q=D.proietta(2.5,D.quota(2.5,15.5),15.5),f=c.width/c.clientWidth,I=g.getImageData(q[0]*f-6,q[1]*f-6,12,12).data;let s=0;for(let i=0;i<I.length;i+=4)s+=I[i]+I[i+1]+I[i+2];return Math.round(s/I.length*4/3)})()"
        a = await s.evaluate(chiaro); await m.bring_to_front(); await m.click('#cam [data-w=""]'); await m.wait_for_timeout(500); await s.bring_to_front(); await s.wait_for_timeout(900); b = await s.evaluate(chiaro); ok(json.loads((await leggi(m, 'stato/campo'))['b'])['meteo'] == '' and a - b > 25, 'se il master toglie la neve, il tablet la toglie subito', a, b)
        await m.bring_to_front(); ok(not await m.query_selector('#cam [data-te]'), 'col sereno il tetto non si chiede'); await m.click('#cam [data-w=pioggia]'); await m.wait_for_timeout(200); c0 = await m.evaluate("(()=>{const K=" + A + ".D().camera();K.td=K.d=12;return K.d})()"); await m.click('#cam [data-te=f]'); await m.wait_for_timeout(500)
        ok(json.loads((await leggi(m, 'stato/campo'))['b']).get('te') == 'f' and not (await m.query_selector_all('#cam .nt:has-text("asciutto")')), 'il master può scoperchiare tutto', c0); ok(await m.evaluate(A + ".D().camera().td") == 12, 'cambiare tempo non sposta la vista')
    ok(not t.errs, 'nessun errore', t.errs)


LENTA = """(()=>{window.__peso=5;const P=WebGL2RenderingContext.prototype,f=P.fenceSync;P.fenceSync=function(...a){const s=f.apply(this,a);if(s)s.__t=performance.now();return s};P.clientWaitSync=function(s){return performance.now()-s.__t<window.__peso?this.TIMEOUT_EXPIRED:this.ALREADY_SIGNALED};const g=P.getParameter;P.getParameter=function(k){return k===37446?'Scheda di prova':g.call(this,k)}})();window.__grafica=null;"""
async def grafica(ok):
    """La nitidezza: a riposo non cala mai, se il dispositivo fatica si scende a gradini e poi si risale, e se la grafica cade si riprende da sola."""
    async with Tavolo(args=GL, init=LENTA) as t:
        p = await t.pagina('vuota', 'versione.json', 160, 120, attesa=100)
        await p.evaluate("""async()=>{document.body.innerHTML='<canvas id=c style="position:fixed;inset:0;width:160px;height:120px"></canvas>';const D=(await import('/diorama.js')).diorama,K=await import('/campo.js');window.__L=0;const f=()=>{const d=window.__d;d.guarda({giro:(window.__g=(window.__g||0)+.02)});window.__r=requestAnimationFrame(f)};window.__muovi=si=>{cancelAnimationFrame(window.__r);if(si)f()};
          window.__d=await D(document.getElementById('c'),{qualita:'alta',grado:0,lento:()=>window.__L++});window.__d.campo(K.Campo.vuoto(8,8,'l'),{nuovo:true,monta:false,segni:[]});window.__d.anima(true)}""")
        st = lambda: p.evaluate("({...window.__d.grafica(),L:window.__L})")
        a = await st(); await p.wait_for_timeout(24000); b = await st(); ok(a['grado'] == 0 and b['grado'] == 0 and a['punti'] == b['punti'] and not b['L'], 'fermo per mezzo minuto resta nitido', a, b)
        await p.evaluate("window.__peso=90;window.__muovi(1)"); await p.wait_for_function("window.__d.grafica().grado===2", timeout=20000); b = await st(); ok(b['nitido'] >= .8 and b['punti'][0] >= 128, 'se fatica scende, ma la nitidezza ha un fondo', b)
        await p.wait_for_function("window.__L>0", timeout=20000); await p.wait_for_timeout(1500); ok((await st())['L'] == 1, 'e se non basta chiede il motore leggero, una volta sola')
        await p.evaluate("window.__peso=3"); await p.wait_for_function("window.__d.grafica().grado<2", timeout=30000); ok(True, 'quando torna a respirare risale')
        ok(await p.evaluate("(()=>{const d=window.__d;d.grafica('bella');const a=d.grafica().grado;d.grafica('fluida');const b=d.grafica().grado;d.libera();return [a,b]})()") == [0, 2], 'e chi vuole decide da sé')
        await p.close(); m = await t.master(); b = await m.evaluate("async()=>{const K=await import('/campo.js');return " + DUE + "}"); await campo(m, b, False); await m.wait_for_timeout(600)
        L = await m.evaluate(A + ".lista().map(p=>[p.id,p.x,p.y])"); await m.click('#campo [data-v=graf]'); x = await m.inner_text('#campo .agr'); ok('Automatica' in x and 'Più bella' in x and 'nitidezza' in x or 'scheda grafica' in x, 'il tasto della grafica dice com’è adesso', x)
        await m.click('#campo [data-gra=fluida]'); await m.wait_for_function(A + ".D().grafica&&" + A + ".D().grafica().leggera", timeout=30000); await m.wait_for_timeout(500); ok(await m.evaluate(A + ".lista().map(p=>[p.id,p.x,p.y])") == L and await m.evaluate("localStorage.getItem('eco-grafica')") == 'fluida' and not await m.is_visible('#campo .agr'), 'passa alla grafica leggera senza perdere niente')
        await tocca(m, *(await dove(m, 'pg:nerian'))); ok(await m.evaluate(A + ".sel()") == 'pg:nerian', 'e il campo risponde come prima')
        # il browser stacca la grafica: si riparte da soli
        await m.evaluate("(()=>{window.__c0=document.querySelector('.arena canvas');window.__c0.getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()})()"); await m.wait_for_function("(()=>{const c=document.querySelector('.arena canvas');return c&&c!==window.__c0&&document.querySelector('.arena .velo').classList.contains('via')})()", timeout=30000); await m.wait_for_timeout(500)
        ok(await m.evaluate(A + ".lista().length") == len(L) and await m.evaluate(A + ".D().grafica().grado>=0"), 'se il browser stacca la grafica, il campo si riprende da solo')
    ok(not t.errs, 'nessun errore', t.errs)


async def riposo(ok):
    """Un campo che nessuno tocca rallenta, e dopo tre minuti resta un quadro fermo: il tablet non lavora per una scena che non cambia."""
    async with Tavolo(args=GL, init="(()=>{const o=performance.now.bind(performance);window.__sp=0;performance.now=()=>o()+window.__sp;const r=requestAnimationFrame;window.requestAnimationFrame=f=>r(()=>f(performance.now()))})();") as t:
        p = await t.pagina('vuota', 'versione.json', 160, 120, attesa=100)
        await p.evaluate("""async()=>{document.body.innerHTML='<canvas id=c style="position:fixed;inset:0;width:160px;height:120px"></canvas>';const D=(await import('/diorama.js')).diorama,K=await import('/campo.js');window.__q=0;
          window.__d=await D(document.getElementById('c'),{qualita:'alta',quadro:()=>window.__q++});window.__d.campo(K.Campo.vuoto(8,8,'l'),{nuovo:true,monta:false,segni:[]});window.__d.anima(true);await new Promise(r=>setTimeout(r,1500))}""")
        conta = lambda ms=2000: p.evaluate("async ms=>{const a=window.__q;await new Promise(r=>setTimeout(r,ms));return window.__q-a}", ms)
        avanti = lambda s: p.evaluate("s=>{window.__sp=s*1000}", s)
        a = await conta(); ok(20 <= a <= 75, 'appena toccato ardono le fiamme', a); await avanti(90); await p.wait_for_timeout(300); b = await conta(); ok(4 <= b <= 18, 'dopo un minuto e mezzo rallenta', b); await avanti(400); await p.wait_for_timeout(400); c = await conta(); ok(c == 0, 'dopo tre minuti è un quadro fermo', c)
        await p.evaluate("window.__d.guarda({giro:.5})"); ok(await conta(1000) > 10, 'e al primo tocco riparte'); await p.evaluate("window.__d.libera()")
    ok(not t.errs, 'nessun errore', t.errs)


PROVE = [regole, serata, colpi, ritocchi, ovunque, mappe, tempo, grafica, riposo]
