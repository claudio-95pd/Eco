"""Tocchi a caso, tanti, su telefoni e pagina del master: niente errori e conti sempre sensati."""
from base import *

TEL = """(seed=>{const SK=['ricarica','posto','installa','reset','entra','ricollega','view'];let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280};
 const els=[...document.querySelectorAll('[data-a]')].filter(e=>{if(SK.includes(e.dataset.a)||e.disabled)return false;const b=e.getBoundingClientRect();if(!b.width||!b.height||b.bottom<0||b.top>innerHeight)return false;
  const x=Math.min(innerWidth-2,Math.max(2,b.left+b.width/2)),y=Math.min(innerHeight-2,Math.max(2,b.top+b.height/2)),h=document.elementFromPoint(x,y);return h&&(e.contains(h)||h.contains(e))});
 if(!els.length)return 'none';const e=els[Math.floor(r()*els.length)];document.querySelectorAll('input[type=number]').forEach(i=>{if(r()<.1)i.value=String(1+Math.floor(r()*12))});e.click();return e.dataset.a+':'+(e.dataset.v||'')})"""
MAS = """(seed=>{let s=seed;const r=()=>{s=(s*9301+49297)%233280;return s/233280};const bad=/Elimina|Ripristina|Ricarica|Cambia posto|Backup|Blocca|Esci|Cancella|Svuota|Invita|Registra|Scarica|Carica|✕/i;
 const ov=document.getElementById('dpvw');if(ov){ov.click();return 'chiude l’anteprima'}
 const root=document.querySelector('.pane:not([hidden])')||document.body;
 const els=[...root.querySelectorAll('button,.ck,[data-p]')].filter(e=>{if(e.disabled||bad.test(e.textContent||'')||bad.test(e.getAttribute('aria-label')||''))return false;const l=e.closest('label');if(l&&l.querySelector('input[type=file]'))return false;const b=e.getBoundingClientRect();return b.width&&b.height});
 if(!els.length)return 'none';root.querySelectorAll('input[type=number]').forEach(i=>{if(r()<.15)i.value=String(1+Math.floor(r()*15))});root.querySelectorAll('input:not([type]),input[type=text]').forEach(i=>{if(r()<.05&&!i.value)i.value='Lupo'});
 const e=els[Math.floor(r()*els.length)];const lab=(e.dataset.p||e.id||e.textContent||'').trim().slice(0,20);e.click();return lab})"""
QUIETO = "localStorage.setItem('eco-fx','off');window.confirm=()=>false;window.prompt=()=>null;window.alert=()=>{};"


async def telefoni(ok, n=260):
    async with Tavolo(init=QUIETO) as t:
        for pg in ('johan', 'coco', 'shamat', 'nerian'):
            p = await t.scheda(pg); seq = []; vuoti = 0
            for i in range(n):
                seq.append(await p.evaluate(TEL + '(%d)' % (1000 + i * 7 + len(pg)))); vuoti = vuoti + 1 if seq[-1] == 'none' else 0
                if vuoti > 25: ok(False, pg + ': la scheda resta bloccata', seq[-32:-24]); break
                if i % 40 == 0: await p.evaluate("document.querySelector('#main').scrollTop=Math.random()*3000")
                await p.wait_for_timeout(25)
                bad = await p.evaluate("(()=>{const s=window.__eco.S(),d=window.__eco.D();return s.hp>d.hpMax||s.hp<0||s.thp<0||Object.values(s.slots).some(x=>x<0)||Object.values(s.res).some(x=>x<0)?JSON.stringify([s.hp,d.hpMax,s.thp,s.slots,s.res]):''})()")
                if bad: ok(False, pg + ': conti sbagliati', bad, seq[-8:]); break
                if t.errs: ok(False, pg + ': errore', seq[-6:], t.errs[:2]); t.errs.clear(); break
            ok(True, pg); await p.close(); t.pages.remove(p)


async def master(ok, n=int(os.environ.get('GIRI', 420)), seme=int(os.environ.get('SEME', 500))):
    async with Tavolo(init=QUIETO) as t:
        for pg in ('johan', 'nerian'): await t.scheda(pg)
        m = await t.master(); await m.bring_to_front(); seq = []; vuoti = 0
        for i in range(n):
            if i % 60 == 0:
                try: await m.click('.mtabs [data-p="%s"]' % ['tavolo', 'tavolo', 'sessioni', 'codex', 'tavolo', 'mappa'][(i // 60) % 6], timeout=4000)
                except Exception:
                    top = await m.evaluate("(()=>{const a=document.querySelector('.mtabs a'),b=a&&a.getBoundingClientRect(),e=b&&document.elementFromPoint(b.left+5,b.top+5);return m.url||location.href+' sopra: '+(e?e.outerHTML.slice(0,160):'niente')})()".replace('m.url||', ''))
                    await m.screenshot(path='/tmp/bloccata.png'); ok(False, 'le sezioni del master non si toccano più', top, seq[-14:]); break
                await m.wait_for_timeout(200)
            seq.append(await m.evaluate(MAS + '(%d)' % (seme + i * 13))); vuoti = vuoti + 1 if seq[-1] == 'none' else 0
            if vuoti > 25: ok(False, 'la pagina del master resta bloccata', seq[-32:-24], m.url); await m.screenshot(path='/tmp/bloccata.png'); break
            await m.wait_for_timeout(30)
            if t.errs: ok(False, 'errore', seq[-6:], t.errs[:3]); t.errs.clear(); break
        ok(True, 'master')
    ok(not t.errs, 'nessun errore', t.errs[:3])


PROVE = [telefoni, master]
