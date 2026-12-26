"""Le vedute di Dorea: la città in 3D fotografata a ogni ora e con ogni tempo, per i dispositivi che non reggono il 3D dal vivo.
Escono sito/vedute/dorea-{ora}{-tempo}.webp e sito/veduta-dorea.js (da dove è scattata la foto, così i segnalini cadono sulle case giuste).
Da rifare quando cambia la città: python3 vedute.py  (con un'ora e un tempo ne rifà una sola; --prova la fa piccola)"""
import asyncio, base64, io, json, os, sys
import numpy as np
QUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(QUI, '..', 'prove'))
from base import Tavolo
from PIL import Image
GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']
ORE, TEMPI = ('giorno', 'tramonto', 'notte'), ('', 'nebbia', 'pioggia', 'neve')
W, H = 3000, 1875
FONDO = (11, 10, 14)  # il colore dietro la veduta (.c3 in citta.js): ai bordi la luce sul tavolo si spegne in quello
SCATTO = """async([W,H,ora,meteo])=>{if(!window.__d){document.body.innerHTML='<canvas id=c style="position:fixed;left:0;top:0;width:'+W+'px;height:'+H+'px"></canvas>';
  // niente sfocatura ai bordi: la foto si ingrandisce, e deve essere nitida dappertutto
  let t=await (await fetch('/diorama.js')).text();t=t.replace(/from '\\.\\//g,"from '"+location.origin+"/");const a='cl((1.32-K.p)/.3)*mix(.7,.92,vi)';if(!t.includes(a))throw new Error('sfocatura');t=t.replace(a,'0.');
  // la neve e la pioggia che cadono, ferme in una foto, sembrano macchie
  for(const q of ["me==='pioggia'&&!chiuso","me==='neve'&&!chiuso"]){if(!t.includes(q))throw new Error('gocce');t=t.replace(q,'false')}
  const M=await import(URL.createObjectURL(new Blob([t],{type:'text/javascript'}))),Q=await import('/dorea.js'),V=await import('/dorea-vita.js');window.__q=Q;window.__d=await M.diorama(document.getElementById('c'),{foto:1,griglia:0,qualita:'alta',bello:true,dpr:1,incl:.94});window.__c=Q.dorea('giorno','');window.__d.campo(window.__c,{nuovo:true,monta:false,segni:[]});window.__d.vita(V.vita(window.__c,{ferma:true}))}
  const d=window.__d,c=window.__c;c.ora=ora;c.meteo=meteo;c.ver++;d.campo(c,{nuovo:false});const A=d.adatta(0,.94,[[2,0,1],[c.w-2,0,1],[2,0,c.h-1],[c.w-2,0,c.h-1]],1.15);d.guarda({x:A.x,y:A.z,d:A.d,giro:0,incl:.94,subito:true});await new Promise(r=>setTimeout(r,900));d.foto();const u=d.foto();
  return [document.getElementById('c').toDataURL('image/png'),d.matrice(),{x:A.x,z:A.z,d:A.d,p:.94},[c.w,c.h]]}"""
def spegni(im):
    w, h = im.size; q, a = 8, np.asarray(im, np.uint8); y, x = np.mgrid[0:h // q + 1, 0:w // q + 1].astype(np.float32); d = np.minimum(np.minimum(x * q, w - 1 - x * q) / (w * .06), np.minimum(y * q, h - 1 - y * q) / (h * .07)); d = np.clip(d, 0, 1); m = (d * d * (3 - 2 * d) * 255).astype(np.uint8)
    return Image.composite(im, Image.new('RGB', im.size, FONDO), Image.fromarray(m).resize((m.shape[1] * q, m.shape[0] * q), Image.BILINEAR).crop((0, 0, w, h)))
async def main():
    prova = '--prova' in sys.argv; a = [x for x in sys.argv[1:] if not x.startswith('--')]; w, h = (W // 2, H // 2) if prova else (W, H)
    L = [(a[0], a[1] if len(a) > 1 else '')] if a else [(o, m) for o in ORE for m in TEMPI]
    fuori = '/tmp' if prova else os.path.join(QUI, '..', 'sito', 'vedute'); os.makedirs(fuori, exist_ok=True)
    async with Tavolo(args=GL) as t:
        p = await t.pagina('vedute', 'versione.json', w, h, attesa=100); p.set_default_timeout(600000)
        for ora, meteo in L:
            u, m, k, dim = await p.evaluate(SCATTO, [w, h, ora, meteo]); im = Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); im = spegni(im); f = os.path.join(fuori, 'dorea-%s%s.webp' % (ora, '-' + meteo if meteo else '')); im.save(f, 'WEBP', quality=80, method=6); print(os.path.basename(f), im.size, os.path.getsize(f) // 1024, 'KB', flush=True)
        if not prova: open(os.path.join(QUI, '..', 'sito', 'veduta-dorea.js'), 'w', encoding='utf8').write('// da dove sono scattate le vedute di Dorea (vedute/dorea-*.webp): lo scrive arte/vedute.py\nexport const FOTO=' + json.dumps({'w': W, 'h': H, 'vp': [round(x, 6) for x in m['vp']], 'eye': [round(x, 4) for x in m['eye']], 'k': {q: round(v, 4) for q, v in k.items()}}, separators=(',', ':')) + ';\nexport const IMG={' + ','.join("'%s%s':'vedute/dorea-%s%s.webp'" % (o, '-' + m if m else '', o, '-' + m if m else '') for o in ORE for m in TEMPI) + '};\n')
        print(t.errs)
asyncio.run(main())
