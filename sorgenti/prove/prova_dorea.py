"""Dorea in 3D: la città regge, i segnalini cadono sulle case giuste, il gruppo cammina uguale su tutti gli schermi, le bozze restano del master."""
import base64, io, json, time
from base import *
from prova_campo import GL
from prova_creare import chiave

C3 = "(()=>{const c=document.querySelector('.c3');return !!c&&!document.querySelector('.c3v:not(.via)')})()"
async def pronta(p): await p.wait_for_function(C3, timeout=60000); await p.wait_for_timeout(500)
# qui il 3D lo disegna il processore: si aspetta che la camera sia ferma, non un tempo fisso
async def ferma(p, n='', giri=60):
    prima = None
    for _ in range(giri):
        ora = await p.evaluate("n=>[...document.querySelectorAll('.c3p')].filter(e=>e.textContent.includes(n)).map(e=>e.style.transform).join()", n)
        if ora == prima: return
        prima = ora; await p.wait_for_timeout(450)
async def rif(p): return await p.evaluate("async()=>{const Q=await import('/dorea.js');return Q.RIF}")
def foglio(R, W=1300, H=960, gira=.05, scala=.84, dx=.09, dy=.06, colori=True):
    """un foglio finto con le stesse macchie di colore del disegno, ma fotografato storto e più da lontano"""
    from PIL import Image, ImageDraw; import math
    im = Image.new('RGB', (W, H), (206, 190, 176)); d = ImageDraw.Draw(im); T = {1: (205, 92, 128), 2: (236, 168, 112), 3: (226, 208, 74), 4: (150, 196, 142), 5: (92, 164, 208), 6: (138, 112, 188)}
    P = lambda x, y: (dx + scala * (x * math.cos(gira) - y * math.sin(gira)), dy + scala * (x * math.sin(gira) + y * math.cos(gira)))
    if colori:
        for i, (x, y, c) in enumerate(R): a, b = P(x, y); r = (15 if i else 30) * scala; d.ellipse((a * W - r, b * W - r, a * W + r, b * W + r), fill=T[c])
    f = io.BytesIO(); im.save(f, 'JPEG', quality=80); return 'data:image/jpeg;base64,' + base64.b64encode(f.getvalue()).decode(), lambda x, y: [P(x, y)[0], P(x, y)[1] * W / H], W, H
async def semina(m, u, dove, W, H, v=5):
    ora = int(time.time() * 1000); await scrivi(m, 'mappa/img-0', {'s': u, 'v': v})
    for i, (n, c, x, y, st) in {'l1': ('Piazza', 'luoghi', .5017, .3623, 'pub'), 'l2': ('Locanda di prova', 'attivita', .6351, .5059, 'pub'), 'l3': ('Molo', 'luoghi', .2855, .4392, 'pub'), 'l4': ('Covo segreto', 'luoghi', .39, .285, 'bozza')}.items():
        if st == 'pub': await scrivi(m, 'codex/' + i, {'t': n, 'c': c, 'st': 'pub', 'mp': dove(x, y), 'x': '', 'rv': ora - 9 * 86400000, 'at': ora})
        else: await scrivi(m, 'quaderni/%s/codex/%s' % (await chiave(m), i), {'t': n, 'c': c, 'st': 'bozza', 'mp': dove(x, y), 'x': '', 'at': ora})
    g = dove(.5017, .39); await scrivi(m, 'mappa/meta', {'n': 1, 'v': v, 'w': W, 'h': H, 'vis': True, 'nome': 'Dorea', 'grp': {'x': g[0], 'y': g[1], 'at': ora}})


async def citta(ok):
    """La città si costruisce intera, le strade portano ovunque e il foglio storto combacia da solo."""
    async with Tavolo() as t:
        p = await t.pagina('vuota', 'versione.json', 600, 400, attesa=100)
        r = await p.evaluate("""async()=>{const Q=await import('/dorea.js');const C=Q.dorea('notte','pioggia'),M=C.costruisci(),f=new Float32Array(M.malla.dati().buffer,0,M.malla.n*8);let no=0,a=1e9,b=-1e9;for(let i=0;i<M.malla.n;i++)for(let k=0;k<3;k++){const v=f[i*8+k];if(!Number.isFinite(v))no++;if(k===1){a=Math.min(a,v);b=Math.max(b,v)}}
          const I=C.fondi(10),mat=new Set();for(let i=0;i<I.length;i+=2)mat.add(I[i]);const pt=[Q.daLarg([.5017,.3623]),Q.daLarg([.6351,.5059]),Q.daLarg([.2855,.4392])],v=Q.cammino(Q.davanti(...pt[0]),Q.davanti(...pt[1]));let salti=0;for(let i=1;i<v.length;i++)salti=Math.max(salti,Math.hypot(v[i][0]-v[i-1][0],v[i][1]-v[i-1][1]));
          const gi=[.2,.9].map(u=>Q.aFoglio(...Q.daFoglio(u,.4)));const np=Q.dorea('giorno','',true).costruisci().malla.n;return {n:M.malla.n,np,no,a,b,luci:M.lumi.length,mat:[...mat].sort(),z:pt.map(q=>Q.zona(...q)).concat(Q.zona(72,60),Q.zona(3,60),Q.zona(85,10)),passi:v.length,salti,arriva:Math.hypot(v[v.length-1][0]-pt[1][0],v[v.length-1][1]-pt[1][1]),gi}}""")
        ok(r['no'] == 0 and 500000 < r['n'] < 900000 and r['np'] < 600000 and r['np'] < r['n'] * .75 and -1.5 < r['a'] and 6 < r['b'] < 14, 'le case ci sono tutte, niente è rotto, sui telefoni pesa meno', r['n'], r['np'], r['no'], r['a'], r['b']); ok(r['z'] == ['piazza', 'vicoli', 'moli', 'foresta', 'canneto', 'strada'], 'ogni punto sa che posto è', r['z'])
        ok(5 < r['passi'] <= 43 and r['salti'] < 3 and r['arriva'] < 4, 'dalla piazza alla locanda si passa per le strade', r['passi'], r['salti'], r['arriva']); ok(abs(r['gi'][0][0] - .2) < 1e-6 and abs(r['gi'][1][1] - .4) < 1e-6, 'dal foglio alla città e ritorno non si perde niente')
        R = await rif(p); prova = """async([u,R,Q])=>{const im=new Image();await new Promise(r=>{im.onload=r;im.src=u});const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);const K=await import('/combacia.js');const r=K.combacia(K.macchie(c),R);return r&&{n:r.n,q:Q.map(p=>K.porta(r.T,p))}}"""
        Q = [[.25, .2], [.5, .36], [.68, .5], [.29, .44]]
        for nome, k in (('storto e più piccolo', dict()), ('girato dall’altra parte', dict(gira=-.09, scala=1.05, dx=-.03, dy=.09)), ('più largo', dict(W=1900, H=1000, scala=.55, dx=.2))):
            u, dove, W, H = foglio(R, **k); z = await p.evaluate(prova, [u, R, [[dove(*q)[0], dove(*q)[1] * H / W] for q in Q]]); e = max(((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) ** .5 * 1184 for a, b in zip(z['q'], Q)) if z else 999; ok(z and z['n'] >= 12 and e < 7, 'un foglio ' + nome + ' combacia da solo', z and z['n'], round(e, 1))
        u, dove, W, H = foglio(R, colori=False); ok(await p.evaluate(prova, [u, R, Q]) is None, 'un altro disegno non lo confonde')
        z = await p.evaluate("async()=>{const K=await import('/combacia.js');const T=[1.1,-.06,.03,.06,1.1,-.02],P=[[.2,.3],[.7,.5],[.4,.6]],Q=P.map(p=>K.porta(T,p)),e=n=>{const X=K.daPunti(P.slice(0,n),Q.slice(0,n));return Math.max(...P.map((p,i)=>{const a=K.porta(X,p);return Math.hypot(a[0]-Q[i][0],a[1]-Q[i][1])}))};const r=K.porta(K.rovescia(T),K.porta(T,[.3,.4]));return [e(1),e(2),e(3),Math.hypot(r[0]-.3,r[1]-.4)]}"); ok(z[1] < 1e-6 and z[2] < 1e-6 and z[0] < .08 and z[3] < 1e-9, 'due segnalini messi a mano bastano a sistemare gli altri', z)
    ok(not t.errs, 'nessun errore', t.errs)


async def insieme(ok):
    """Il master la vede, la mostra al gruppo, sposta i quattro; telefoni e tablet lo seguono; da lì si prepara uno scontro."""
    async with Tavolo(args=GL, init='window.__c3dpr=.4;') as t:
        m = await t.master(); R = await rif(m); u, dove, W, H = foglio(R); await semina(m, u, dove, W, H); await m.evaluate("location.hash='mappa'"); await pronta(m); await m.wait_for_timeout(900)
        d = await leggi(m, 'mappa/d3'); ok(d and d['tv'] == 5 and d['tn'] >= 12, 'il foglio del master si riconosce alla prima apertura', d); ok(await m.evaluate("document.querySelectorAll('.c3p').length") == 4 and await m.evaluate("document.querySelectorAll('.c3p.dr').length") == 1, 'segnalini e bozze al loro posto per il master')
        CASA = "async([n,x,y])=>{const Q=await import('/dorea.js');const e=[...document.querySelectorAll('.c3p')].find(b=>b.textContent.includes(n));return !!e}"; ok(await m.evaluate(CASA, ['Covo', 0, 0]), 'la bozza la vede lui')
        n = await t.scheda('nerian', attesa=600); s = await t.schermo(1200, 760); await n.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='dv';b.dataset.v='codex';document.body.appendChild(b);b.click();b.remove()})()"); await n.wait_for_timeout(400); await n.click('#dia button:has-text("Mappa")'); await n.wait_for_timeout(400)
        ok(await n.query_selector('.c3host') is None and await n.query_selector('.dmap .mpi') is not None, 'finché il master non vuole, il gruppo vede il disegno')
        await m.bring_to_front(); await m.click('[data-m3on]'); await m.click('[data-m3o=notte]'); await m.click('[data-mtab]'); await m.wait_for_timeout(300)
        await n.bring_to_front(); await pronta(n); ok(await n.evaluate("document.querySelectorAll('.c3p').length") == 3 and 'Covo' not in await n.inner_text('#dia'), 'sul telefono la città, senza le bozze')
        await s.bring_to_front(); await pronta(s); ok(await s.evaluate("document.querySelectorAll('#mapa .c3p').length") == 3 and 'Covo' not in await s.inner_text('body'), 'e sul tablet')
        # il gruppo si sposta
        await m.bring_to_front(); await m.click('[data-mgrp]'); await m.wait_for_timeout(250); q = await m.evaluate("(()=>{const b=[...document.querySelectorAll('.c3p')].find(e=>/Locanda/.test(e.textContent)).getBoundingClientRect(),c=document.querySelector('.c3 canvas').getBoundingClientRect();return [b.left+b.width/2,b.bottom+12,c.left,c.top]})()"); await m.mouse.click(q[0], q[1]); await m.wait_for_timeout(500)
        g = (await leggi(m, 'mappa/meta'))['grp']; L = dove(.6351, .5059); ok(abs(g['x'] - L[0]) < .04 and abs(g['y'] - L[1]) < .05, 'il master manda il gruppo alla locanda', g, L)
        await n.bring_to_front(); await n.wait_for_timeout(6500); await n.screenshot(); ok(await n.evaluate("[...document.querySelectorAll('.c3g')].length") == 1, 'il segno del gruppo c’è')
        # toccando un luogo si prepara lo scontro
        await m.bring_to_front(); await m.evaluate("[...document.querySelectorAll('.c3p')].find(e=>/Locanda/.test(e.textContent)).click()"); await m.wait_for_timeout(300); ok(await m.is_visible('.mpop [data-mcampo=taverna]'), 'una locanda propone la taverna'); await m.click('.mpop [data-mcampo]'); await m.wait_for_timeout(500)
        ok('Per «Locanda di prova»' in await m.inner_text('#cam') and await m.evaluate("document.querySelector('#cam [data-t=taverna]').getAttribute('aria-pressed')") == 'true', 'il pannello del campo è già pronto'); await m.click('#cam [data-c=usa]'); await m.wait_for_timeout(1500); b = json.loads(await m.evaluate("window.__campo.testo()")); ok(b['nome'] == 'Locanda di prova' and b['ora'] == 'notte', 'e prende il nome e l’ora della città', b['nome'], b['ora'])
        await m.evaluate("document.querySelector('#campo [data-f=x]').click()"); await m.click('#cassx'); await m.wait_for_timeout(300)
        # sistemare un segnalino a mano
        await m.click('[data-m3a]'); await m.wait_for_timeout(500); await ferma(m); r = await m.evaluate("(()=>{const b=[...document.querySelectorAll('.c3p')].find(e=>/Molo/.test(e.textContent)).querySelector('i').getBoundingClientRect();return [b.left+b.width/2,b.top+b.height/2]})()"); T0 = (await leggi(m, 'mappa/d3'))['T']
        await m.mouse.move(*r); await m.mouse.down(); await m.mouse.move(r[0] + 20, r[1] - 12, steps=4); await m.mouse.move(r[0] + 46, r[1] - 20, steps=4); await m.mouse.up(); await m.wait_for_timeout(600); d = await leggi(m, 'mappa/d3'); ok(d['T'] != T0 and d['tn'] == -1 and d['tv'] == 5, 'un segnalino trascinato sistema la città', d, T0, r); await m.click('[data-m3auto]'); await m.wait_for_timeout(1500); d = await leggi(m, 'mappa/d3'); ok(d['tn'] >= 12, '«Riprova da solo» rimette tutto', d.get('tn'))
        await m.click('[data-m3a]'); await m.click('[data-m3="0"]'); await m.wait_for_timeout(300); ok(await m.is_visible('#mapm .mpi') and await m.query_selector('#mapm .c3host') is None, 'il disegno resta sempre a un tocco')
        await n.bring_to_front(); await n.click('#dia [data-m3="0"]'); await n.wait_for_timeout(300); ok(await n.is_visible('#dia .mpi'), 'anche per i giocatori')
    ok(not t.errs, 'nessun errore', t.errs)


async def posti(ok):
    """Ogni segnalino ha l'insegna giusta e le sue cose, in strada e mai dentro le case; la gente cammina senza passare i muri."""
    async with Tavolo() as t:
        p = await t.pagina('vuota', 'versione.json', 600, 400, attesa=100)
        N = [('Locanda al Cigno', 'attivita', 'Locanda', 'locanda'), ('Alla Torre Storta', 'attivita', 'Locanda', 'locanda'), ('Laboratorio d’ascia', 'attivita', 'Bottega', 'cantiere'), ('La falegnameria', 'attivita', 'Bottega', 'legno'), ('Bottega del fabbro', 'attivita', 'Bottega', 'fabbro'), ('Da Nino', 'attivita', 'Bottega', 'bottega'), ('Da Rita', 'attivita', 'Negozio', 'negozio'), ('Emporio della Riva', 'attivita', 'Negozio', 'negozio'), ('Bottega del Ponte', 'attivita', 'Bottega', 'bottega'), ('Al Ponte Vecchio', 'attivita', 'Negozio', 'negozio'), ('Stalle di Porta Est', 'attivita', 'Servizi', 'stalla'), ('Emporio', 'attivita', '', 'negozio'), ('L’Erborista', 'attivita', 'Negozio', 'erbe'), ('Moli di pesca', 'luoghi', '', 'molo'), ('Pescheria del Molo', 'attivita', 'Negozio', 'pesce'), ('Cattedrale di Dorea', 'luoghi', '', 'tempio'), ('Bastioni di Dorea', 'luoghi', '', 'porta'), ('Torri della Speranza', 'luoghi', '', 'guardia'), ('Piazza dell’Ordine del Padre', 'luoghi', '', 'piazza'), ('Foresta Delatar', 'luoghi', '', 'bosco'), ('Lago Chiana', 'luoghi', '', 'acqua'), ('Un posto qualunque', 'luoghi', '', 'cartello'), ('Una locanda in fiamme', 'missioni', '', 'missione'), ('Il Conte', 'personaggi', '', 'persona')]
        r = await p.evaluate("async N=>{const I=await import('/insegne.js');return [N.map(n=>I.insegna({t:n[0],c:n[1],tp:n[2]})),I.insegna({t:'Locanda',c:'attivita',tp:'Locanda',sg:'teatro'}),I.insegna({t:'Locanda',c:'attivita',tp:'Locanda',sg:'boh'}),I.INSEGNE.concat([['missione'],['persona'],['fazione'],['pericolo'],['oggetto'],['cartello'],['servizi']]).filter(v=>!/<path/.test(I.iconaInsegna(v[0],{c:'luoghi'}))).map(v=>v[0])]}", N)
        ok(r[0] == [n[3] for n in N], 'il nome dice che posto è', [(n[0], x) for n, x in zip(N, r[0]) if n[3] != x]); ok(r[1] == 'teatro' and r[2] == 'locanda' and r[3] == [], 'la scelta del master vale di più, e ogni insegna ha la sua icona', r[1:])
        r = await p.evaluate("""async()=>{const Q=await import('/dorea.js'),V=await import('/dorea-vita.js'),I=await import('/insegne.js'),D=Q.pezzi,cen=P=>P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),cs=D.DATI.case.filter(c=>c.k==='c');
          const K=I.INSEGNE.map(v=>v[0]).concat('missione','persona','fazione','pericolo','oggetto','cartello','servizi');const L=[];cs.forEach((c,i)=>{const q=cen(c.p[0]);L.push({id:'c'+i,x:q[0],y:q[1],t:K[i%K.length],c:'#e3c77a'})});[[...D.DATI.statua],[...D.DATI.abside],[16,52],[66,57],[2,2],[95,70],cen(D.DATI.bastioni[0].p),cen(D.DATI.moli[0])].forEach((q,i)=>K.slice(0,6).forEach((k,j)=>L.push({id:'d'+i+j,x:q[0],y:q[1],t:k,c:'x'})));
          const uno=[];for(const k of K){const o=V.posti([{id:'a',x:L[4].x,y:L[4].y,t:k,c:'#e3c77a'}]),z=V.posti([]);uno.push([k,o.malla.n-z.malla.n])}
          const o=V.posti(L),f=new Float32Array(o.malla.dati().buffer,0,o.malla.n*8);let no=0;for(let i=0;i<o.malla.n;i++)for(let k=0;k<3;k++)if(!Number.isFinite(f[i*8+k]))no++;const o2=V.posti(L);const den=Object.values(o.dove).filter(w=>{const c=Q.casaA(w.o[0],w.o[1],0);return c&&typeof c.c!=='string'}).length;
          const v=V.vita({ora:'giorno',meteo:''},{}),g=v.gente;let q=0,mu=0,salto=0,pr=[];for(let i=0;i<1500;i++){const T3=v.passo(i*.05,30);for(let g3=0;g3<3;g3++)for(let j=g3*100,B=T3[g3];j-g3*100<B.n;j++){const J=j-g3*100,x=B.d[J*12],z=B.d[J*12+2];if(pr[j])salto=Math.max(salto,Math.hypot(x-pr[j][0],z-pr[j][1]));pr[j]=[x,z];if(i%50===0){q++;const c=Q.casaA(x,z,0);if(c&&typeof c.c!=='string')mu++;if(D.riva(x,z)<-.05&&!D.sulPonte(x,z))mu++}}}
          const di=g(),nn=V.vita({ora:'notte',meteo:'pioggia'},{});nn.passo(3,30);const lont=V.vita({ora:'giorno',meteo:''},{poca:true});lont.passo(3,100);const f1=V.vita({ora:'giorno',meteo:''},{ferma:true});const a=Array.from(f1.passo(1,30)[0].d.slice(0,120)),b=Array.from(f1.passo(9,30)[0].d.slice(0,120));
          return {uno,no,n:o.malla.n,ug:o2.malla.n===o.malla.n,den,tot:L.length,mu:mu/q,salto,di,notte:nn.gente(),lont:lont.gente(),ferma:JSON.stringify(a)===JSON.stringify(b)}}""")
        ok(all(n > 60 for _, n in r['uno']), 'ogni tipo di posto ha qualcosa da mostrare', [k for k, n in r['uno'] if n <= 60]); ok(r['no'] == 0 and r['ug'], 'le cose dei posti sono intere, e sempre le stesse', r['no'], r['n']); ok(r['den'] <= 4, 'stanno in strada, non dentro le case', r['den'], r['tot'])
        ok(r['mu'] < .03 and r['salto'] < .1, 'la gente cammina per le strade, senza salti', r['mu'], r['salto']); ok(r['di'][0] > 50 and r['notte'][0] < r['di'][0] / 3 and r['notte'][4] == 0 and r['lont'][0] == 0 and r['lont'][3] > 0, 'di notte e con la pioggia quasi nessuno; sul telefono, da lontano, non si disegna chi non si vede', r['di'], r['notte'], r['lont']); ok(r['ferma'], 'chi ha chiesto meno movimento trova tutti fermi')
    ok(not t.errs, 'nessun errore', t.errs)


async def comoda(ok):
    """Si tocca una casa e si apre il suo posto; l'elenco e le frecce portano ovunque; l'insegna si può cambiare."""
    async with Tavolo(args=GL, init='window.__c3dpr=.4;') as t:
        m = await t.master(); R = await rif(m); u, dove, W, H = foglio(R); await semina(m, u, dove, W, H); await m.evaluate("location.hash='mappa'"); await pronta(m); ok(await m.is_visible('.c3h') and 'rotella' in await m.inner_text('.c3h'), 'la prima volta spiega come muoversi'); await m.wait_for_timeout(2500)
        POP = "(document.querySelector('.mpop b')||{}).textContent||''"
        async def pin(n):
            await ferma(m); return await m.evaluate("n=>{const b=[...document.querySelectorAll('.c3p')].find(e=>e.textContent.includes(n)),r=b.querySelector('i').getBoundingClientRect();return [r.left+r.width/2,r.bottom,r.width,b.style.transform]}", n)
        # una casa si apre toccandola, sotto il segnalino
        q = await pin('Locanda'); await m.mouse.click(q[0], q[1] + 20); await m.wait_for_timeout(2200); ok(await m.evaluate(POP) == 'Locanda di prova', 'toccando la casa si apre il suo posto', await m.evaluate(POP))
        a = await pin('Locanda'); c = await m.evaluate("(()=>{const a=document.querySelector('.mpop').getBoundingClientRect(),b=document.querySelector('.c3').getBoundingClientRect();return [a.right,b.right,b.top,b.bottom]})()"); ok(a[2] > q[2] and c[0] < a[0] < c[1] and c[2] < a[1] < c[3], 'ci si avvicina, e la scheda non copre il posto', a, c)
        ok('Locanda' in await m.inner_text('.c3l .t'), 'in alto c’è il nome'); await m.click('[data-c3=dopo]'); await m.wait_for_timeout(400); x = await m.evaluate(POP); await m.click('[data-c3=prima]'); await m.wait_for_timeout(400); ok(x and x != 'Locanda di prova' and await m.evaluate(POP) == 'Locanda di prova', 'le frecce passano al posto dopo e a quello prima', x)
        await m.click('[data-c3=elenco]'); await m.wait_for_timeout(200); L = await m.evaluate("[...document.querySelectorAll('.c3e button')].map(b=>b.innerText.trim())"); ok(len(L) == 4 and any('bozza' in z for z in L) and await m.evaluate("document.querySelector('.c3l .t').getAttribute('aria-expanded')") == 'true', 'l’elenco ha tutti i posti, e dice quali sono bozze', L)
        await m.click('.c3e button:has-text("Molo")'); await m.wait_for_timeout(2000); ok(await m.evaluate(POP) == 'Molo' and not await m.is_visible('.c3e'), 'un tocco nell’elenco e ci sei'); await m.click('[data-c3=elenco]'); await m.keyboard.press('Escape'); ok(not await m.is_visible('.c3e'), 'Esc lo chiude')
        # l'insegna
        await m.click('[data-msgn]'); await m.wait_for_timeout(200); ok(await m.evaluate("document.querySelector('.mpins .au').dataset.msg") == 'molo' and await m.evaluate("document.querySelector('.mpins .on').dataset.msg") == '', 'l’insegna del molo l’ha scelta l’app'); await m.click('.mpins [data-msg=pesce]'); await m.wait_for_timeout(500); ok((await leggi(m, 'codex/l3')).get('sg') == 'pesce' and await m.evaluate("document.querySelector('.mpins .on').dataset.msg") == 'pesce', 'il master ne sceglie un’altra e resta'); await m.click('.mpins [data-msg=""]'); await m.wait_for_timeout(400); ok('sg' not in await leggi(m, 'codex/l3'), 'e può tornare a quella automatica'); await m.click('[data-mpx]'); await m.wait_for_timeout(300)
        # tutta la città, un punto qualunque, due clic
        await m.click('[data-c3=centro]'); await m.wait_for_timeout(1800); b = await m.evaluate("(()=>{const r=document.querySelector('.c3').getBoundingClientRect();return [r.left+r.width*.86,r.top+r.height*.5]})()"); await m.mouse.click(*b); await m.wait_for_timeout(700); ok(await m.is_visible('.mpt'), 'un punto senza segnalini si apre come prima', b); await m.click('[data-mpx]'); await m.wait_for_timeout(300); s0 = (await pin('Molo'))[2]; await m.mouse.dblclick(*b); await m.wait_for_timeout(1500); ok(not await m.is_visible('.mpt') and await m.evaluate(POP) == '' , 'due clic avvicinano senza aprire niente')
        await m.click('[data-c3=centro]'); await m.wait_for_timeout(1500); q = await pin('Piazza'); z0 = q[3]; await m.mouse.move(q[0], q[1] - 12); await m.mouse.down(); await m.mouse.move(q[0] + 30, q[1] + 20, steps=4); await m.mouse.move(q[0] + 70, q[1] + 50, steps=4); await m.mouse.up(); await m.wait_for_timeout(400); ok((await pin('Piazza'))[3] != z0 and await m.evaluate(POP) == '', 'si trascina anche partendo da un segnalino, senza aprirlo')
        # sul telefono: niente bozze nell'elenco, e la spiegazione una volta sola
        await m.click('[data-m3on]'); await m.click('[data-mtab]'); await m.wait_for_timeout(200); n = await t.scheda('nerian', attesa=600); await n.evaluate("(()=>{const b=document.createElement('button');b.dataset.a='dv';b.dataset.v='codex';document.body.appendChild(b);b.click();b.remove()})()"); await n.wait_for_timeout(400); await n.click('#dia button:has-text("Mappa")'); await pronta(n); await n.wait_for_timeout(1200)
        await n.click('[data-c3=elenco]'); await n.wait_for_timeout(300); L = await n.evaluate("[...document.querySelectorAll('.c3e button')].map(b=>b.innerText.trim())"); ok(len(L) == 3 and not any('Covo' in z for z in L), 'sul telefono l’elenco non ha le bozze', L); await n.click('.c3e button:has-text("Locanda")'); await n.wait_for_timeout(2500); ok(await n.evaluate(POP) == 'Locanda di prova', 'e apre la scheda del posto')
        r = await n.evaluate("(()=>{const b=[...document.querySelectorAll('.c3p')].find(e=>/Locanda/.test(e.textContent)).querySelector('i').getBoundingClientRect(),p=document.querySelector('.mpop').getBoundingClientRect(),l=document.querySelector('.c3l').getBoundingClientRect();return [b.top,b.bottom,p.top,l.bottom,document.documentElement.scrollWidth-innerWidth]})()"); ok(r[1] < r[2] and r[0] > r[3] - 6 and r[4] <= 0, 'il posto si vede fra la barra e la scheda', r); ok(await n.evaluate("localStorage.getItem('eco-c3-aiuto')") == '1', 'la spiegazione non torna più')
        # sul tablet si tocca un posto e lo si indica a tutti
        s = await t.schermo(1200, 760); await s.bring_to_front(); await pronta(s); await s.wait_for_timeout(1500); q = await s.evaluate("(()=>{const r=[...document.querySelectorAll('.c3p')].find(e=>/Locanda/.test(e.textContent)).querySelector('i').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width]})()"); await s.mouse.click(q[0], q[1]); await s.wait_for_timeout(2500); ok(await s.evaluate("(()=>{const b=[...document.querySelectorAll('.c3p')].find(e=>/Locanda/.test(e.textContent));return b.classList.contains('su')&&b.querySelector('i').getBoundingClientRect().width>"+str(q[2])+"})()"), 'sul tablet un tocco mostra il posto a tutti'); ok(await s.query_selector('.c3l') is None, 'senza barre in mezzo')
    ok(not t.errs, 'nessun errore', t.errs)


async def senza(ok):
    """Senza 3D, o con una mappa che non è Dorea, resta il disegno di sempre."""
    async with Tavolo(init='window.__no3d=1;') as t:
        m = await t.master(); R = await rif(m); u, dove, W, H = foglio(R); await semina(m, u, dove, W, H); await m.evaluate("location.hash='mappa'"); await m.wait_for_timeout(700); ok(await m.is_visible('#mapm .mpi') and await m.query_selector('[data-m3]') is None, 'un computer senza 3D vede il disegno')
    ok(not t.errs, 'nessun errore', t.errs)
    async with Tavolo(args=GL) as t:
        m = await t.master(); R = await rif(m); u, dove, W, H = foglio(R, colori=False); await semina(m, u, dove, W, H); await m.evaluate("location.hash='mappa'"); await pronta(m); await m.wait_for_timeout(1200); ok((await leggi(m, 'mappa/d3'))['tn'] == 0 and 'Non riconosco questo disegno' in await m.inner_text('#mapm'), 'un foglio sconosciuto lo dice, e spiega che cosa fare')
        await scrivi(m, 'mappa/meta', {'n': 1, 'v': 5, 'w': W, 'h': H, 'vis': True, 'nome': 'Mesina'}); await m.wait_for_timeout(500); ok(await m.query_selector('[data-m3]') is None and await m.is_visible('#mapm .mpi'), 'un’altra città resta un disegno')
    ok(not t.errs, 'nessun errore', t.errs)

PROVE = [citta, posti, insieme, comoda, senza]
