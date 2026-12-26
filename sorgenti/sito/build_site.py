# costruisce il sito del tavolo a partire dalle schede in v2/out
import re,json,base64,io,os,shutil,hashlib
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));SRC=HERE;OUT=os.path.join(HERE,'..','schede','out');DST=os.path.join(HERE,'..','..')
os.makedirs(DST,exist_ok=True)
FF=re.search(r"const V='([\d.]+)'",open(f'{SRC}/sync.js').read()).group(1)
def webp(im,dst,q):
    os.makedirs(os.path.dirname(dst),exist_ok=True);im.convert('RGB').save(dst,'WEBP',quality=q,method=6)
# il codice che una pagina usa appena aperta, preso dagli import: si chiede tutto insieme, senza scoprirlo un file alla volta
def catena(roots):
    out=[];coda=list(roots)
    while coda:
        f=coda.pop(0)
        if f in out:continue
        out.append(f);coda+=re.findall(r"""^\s*(?:import|export)\b[^;'"]*?['"]\./([\w-]+\.js)['"]""",open(f'{SRC}/{f}').read(),re.M)
    return out
def subito(roots,fb=True):
    u=[f'{f}' for f in catena(roots)]
    return ''.join(f'<link rel="modulepreload" href="{f}">\n' for f in u)+(''.join(f'<link rel="modulepreload" href="https://www.gstatic.com/firebasejs/{FF}/firebase-{x}.js" crossorigin>\n' for x in('app','firestore')) if fb else '')
ORDER=['johan','shamat','coco','nerian'];PG=[];fonts=[];SHEETS={}
for k in ORDER:
    h=open(f'{OUT}/{k}.html').read()
    tok=lambda n:re.search(r'--'+n+r':([^;]+);',h).group(1)
    fam=re.search(r'css2\?family=([^&"]+)',h).group(1);fonts.append('family='+fam)
    data=open(os.path.join(HERE,'..','schede',f'{k}.data.js')).read()
    name=re.search(r"name:'([^']+)'",data).group(1);line=re.search(r"line:'([^']+)'",data).group(1)
    th=re.search(r'--thumb:url\((data:[^)]+)\);',h)
    PG.append(dict(id=k,name=name,short=re.search(r'<meta name="apple-mobile-web-app-title" content="([^"]+)"',h).group(1),line=line,
        font="'"+fam.split(':')[0].replace('+',' ')+"'",accent=tok('accent'),surface=tok('surface'),s2=tok('s2'),line_c=tok('line'),muted=tok('muted'),thumb=th.group(1) if th else 'none'))
    SHEETS[k]=h
for p in PG:p['line_t']=p.pop('line');p['line']=p.pop('line_c')
pj=json.dumps([dict(id=p['id'],name=p['name'],short=p['short'],line=p['line_t'],font=p['font'],accent=p['accent'],surface=p['surface'],s2=p['s2'],muted=p['muted'],thumb=p['thumb']) for p in PG],ensure_ascii=False).replace('<','\\u003c')
# nelle pagine la chiave "line" serve per il colore dei bordi: la passo a parte
pj=json.loads(pj)
for q,p in zip(pj,PG):q['line']=p['line'];q['role']=p['line_t']
# i volti piccoli (il gruppo sulla scheda, le carte del master) sono file: le pagine pesano meno e i volti sono più nitidi
VOLTI={}
for p in PG:
    if p['thumb']=='none':VOLTI[p['id']]='none';continue
    im=Image.open(io.BytesIO(base64.b64decode(p['thumb'].split(',',1)[1])));im.thumbnail((180,225),Image.LANCZOS);webp(im,f"{DST}/volti/{p['id']}.webp",80)
    VOLTI[p['id']]=f"volti/{p['id']}.webp?h="+hashlib.sha1(open(f"{DST}/volti/{p['id']}.webp",'rb').read()).hexdigest()[:8]
for q in pj:q['thumb']=VOLTI[q['id']]
mini=json.dumps([dict(id=p['id'],short=p['short'],name=p['name'],accent=p['accent'],thumb=VOLTI[p['id']]) for p in PG],ensure_ascii=False).replace('<','\\u003c')
SPL=open(os.path.join(SRC,'splash.html')).read()
_G=json.load(open(os.path.join(HERE,'..','arte','icone.json')))
gi=lambda n,cls='':f'<svg class="gi{cls}" viewBox="0 0 512 512" style="fill:currentColor;stroke:none" aria-hidden="true">{_G[n]}</svg>'
webp(Image.open(os.path.join(SRC,'dorea.jpg')),f'{DST}/dorea.webp',74)
for k,h in SHEETS.items():
    h=re.sub(r'<link rel="icon" href="data:[^"]+">','<link rel="icon" href="icon-192.png">',h,1)
    h=re.sub(r'<link rel="apple-touch-icon" href="data:[^"]+">','<link rel="apple-touch-icon" href="apple-touch-icon.png">',h,1)
    # i pezzi che si vedono per primi si chiedono subito, così la scheda nasce già vestita
    h=h.replace('</head>',''.join(f'<link rel="preload" as="image" href="arte/{k}-{x}.webp">\n' for x in ('cornice','fondo','tasto','listello'))+subito(['sync.js','guardia.js','diario.js','inventario.js','scena.js','tavolo.js'])+'</head>',1)
    h=re.sub(r'(fonts\.googleapis\.com/css2\?[^"]*?)&display=swap',r'\1&family=Alegreya+SC:wght@700&display=swap',h,1)
    h=h.replace('</head>','<link rel="manifest" href="manifest.webmanifest">\n<script>window.ECO_PG='+mini+';</script>\n</head>',1).replace('</body>','<script type="module" src="sync.js"></script>\n</body>',1)
    h=re.sub(r'<body([^>]*)>',lambda m:m.group(0)+'\n'+SPL,h,1)
    open(f'{DST}/{k}.html','w').write(h)
# la materia di ogni personaggio (cornice, tasti, gettoni…), presa dal suo tema: la usano le carte del master e del tavolo
def veste(k):
    c=open(os.path.join(HERE,'..','schede',f'{k}.css')).read();d=dict(re.findall(r'(--a-[\w]+):([^;}]+)',c))
    return f'[data-pg="{k}"]{{'+';'.join(f'{n}:{d[n]}' for n in ('--a-cornice','--a-fondo','--a-tasto','--a-acceso','--a-tubo','--a-gettone','--a-ritratto','--a-velo','--a-inchiostro','--a-clip') if n in d)+'}'
VESTE='\n'.join(veste(k) for k in ORDER)
for page in ['index.html','master.html','schermo.html']:
    t=open(f'{SRC}/{page}').read()
    t=t.replace('/*__VESTE__*/',VESTE)
    t=t.replace('</head>',{'index.html':'<link rel="preload" as="image" href="arte/dorea-titolo.webp">\n<link rel="preload" as="image" href="dorea.webp">\n',
        'master.html':subito(['sync.js','guardia.js','invito.js','regia.js','controllo.js','nemici.js','bestiario.js','inventario.js','incanti.js','oggetti.js','regole.js','cerca.js','generatore.js','scena.js','registro.js','codex.js','moduli.js','banco.js','mappa.js']),
        'schermo.html':subito(['schermo.js'])}[page]+'</head>',1)
    if page!='schermo.html':t=re.sub(r'<body([^>]*)>',lambda m:m.group(0)+'\n'+SPL,t,1)
    t=t.replace('__FONTS__','&'.join(fonts)).replace('__PG__',json.dumps(pj if page=='master.html' else [{k:v for k,v in q.items() if k!='thumb'} for q in pj],ensure_ascii=False).replace('<','\\u003c'))
    t=re.sub(r'__I_(\w+?)__',lambda m:gi(m[1]),t)
    open(f'{DST}/{page}','w').write(t)
for f in ['qrcode.js','invito.js','documenti.js','clessidra.js','dadi3d.js','dadipg.js','icone.js','archivio.js','novita.js','importa.js','dorea.js','dorea-dati.js','dorea-vita.js','insegne.js','icone-mappa.js','combacia.js','citta.js','veduta.js','veduta-dorea.js','guardia.js','controllo.js','volti.js','fonti.js','memoria.js','sync.js','sw.js','config.js','tavolo.js','cripta.js','regia.js','codex.js','diario.js','inventario.js','penna.js','moduli.js','registro.js','scena.js','schermo.js','condizioni.js','biblioteca.js','scriba.js','serata.js','mappa.js','suoni.js','suonilib.js','banco.js','nemici.js','bestie.js','mostro.js','bestiario.js','forma.js','vista.js','prova.js','bilancia.js','incanti.js','oggetti.js','regole.js','cerca.js','campo.js','luoghi.js','forme3d.js','diorama.js','posti.js','arena.js','grafica.js','quiete.js','attrezzi.js','campomas.js','campotav.js','campopg.js','negozi.js','tranelli.js','trappole.js','generatore.js','generi.js','bestiario.json','incantesimi.json','oggetti.json','codex-bozze.json']:shutil.copy(f'{SRC}/{f}',f'{DST}/{f}')
# la versione dell'app: un'impronta dei sorgenti. Le pagine la confrontano con versione.json e, se è cambiata, propongono «Aggiorna»
_h=hashlib.sha1()
for _f in sorted(os.listdir(SRC)):
  _p=os.path.join(SRC,_f)
  if os.path.isfile(_p) and _f.endswith(('.js','.html','.css')):_h.update(_f.encode());_h.update(open(_p,'rb').read())
for _f in sorted(os.listdir(OUT)) if os.path.isdir(OUT) else []:
  _p=os.path.join(OUT,_f)
  if os.path.isfile(_p) and _f.endswith('.html'):_h.update(_f.encode());_h.update(open(_p,'rb').read())
for _f in sorted(os.listdir(os.path.join(SRC,'arte'))):_h.update(open(os.path.join(SRC,'arte',_f),'rb').read())
# le vedute di Dorea pesano: si scaricano una alla volta, quando servono, e poi restano sul dispositivo
_ved={f:hashlib.sha1(open(os.path.join(SRC,'vedute',f),'rb').read()).hexdigest()[:8] for f in sorted(os.listdir(os.path.join(SRC,'vedute'))) if f.endswith('.webp')}
_h.update(json.dumps(_ved).encode())
APPV=_h.hexdigest()[:10]
# ogni pezzo della veste porta la sua impronta nell'indirizzo: quando cambia, si riscarica
_art={f:hashlib.sha1(open(os.path.join(SRC,'arte',f),'rb').read()).hexdigest()[:8] for f in os.listdir(os.path.join(SRC,'arte')) if f.endswith('.webp')}
_dati={n:n+'?h='+hashlib.sha1(open(os.path.join(SRC,n),'rb').read()).hexdigest()[:8] for n in('bestiario.json','incantesimi.json','oggetti.json')}
_arte=lambda t:re.sub(r'(arte|vedute)/([\w-]+\.webp)(?!\?)',lambda m:f'{m[1]}/{m[2]}?h={(_art if m[1]=="arte" else _ved)[m[2]]}' if m[2] in (_art if m[1]=='arte' else _ved) else m[0],t).replace("'bestiario.json'",f"'{_dati['bestiario.json']}'").replace("'incantesimi.json'",f"'{_dati['incantesimi.json']}'").replace("'oggetti.json'",f"'{_dati['oggetti.json']}'")
# ogni file di codice è chiamato con la sua versione (sync.js?v=…): così una pagina non mescola mai file vecchi e nuovi
_js=sorted(f for f in os.listdir(SRC) if f.endswith('.js') and f!='sw.js');_names='|'.join(re.escape(f) for f in _js)
def _ver(t):
    t=re.sub(r'''(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(['"])\./('''+_names+r''')\2''',lambda m:f'{m[1]}{m[2]}./{m[3]}?v={APPV}{m[2]}',t)
    return re.sub(r'(<script type="module" src="|<link rel="modulepreload" href=")('+_names+r')"',lambda m:f'{m[1]}{m[2]}?v={APPV}"',t)
for _f in _js+[p+'.html' for p in ORDER]+['index.html','master.html','schermo.html']:
    _s=open(f'{DST}/{_f}').read();_t=_arte(_ver(_s)).replace("'__APPV__'",f"'{APPV}'")
    if _t!=_s:open(f'{DST}/{_f}','w').write(_t)
_s=open(f'{DST}/sw.js').read().replace('__APPV__',APPV).replace('__MODS__',json.dumps(_js)).replace('__ARTE__',json.dumps([f'arte/{k}?h={v}' for k,v in sorted(_art.items(),key=lambda x:(x[0].startswith('campo-'),x[0]))]+[v for v in VOLTI.values() if v!='none'])).replace('__VEDUTE__',json.dumps([f'vedute/{k}?h={v}' for k,v in _ved.items()])).replace('__FOTO__',json.dumps(sorted(set(re.findall(r'img/[\w-]+\.webp\?h=\w+',''.join(SHEETS.values())))|set(_dati.values()))));open(f'{DST}/sw.js','w').write(_s)
json.dump({'v':APPV},open(f'{DST}/versione.json','w'))
for d in ['scene','suoni','arte','vedute']:shutil.copytree(f'{SRC}/{d}',f'{DST}/{d}',dirs_exist_ok=True)
# ritratti e scene in WebP; le scene .jpg restano nel sito perché una scena già aperta può ancora chiamarle
for d,q in(('ritratti',76),('scene',74)):
    for f in sorted(os.listdir(f'{SRC}/{d}')):
        if f.endswith('.jpg'):webp(Image.open(f'{SRC}/{d}/{f}'),f'{DST}/{d}/{f[:-4]}.webp',q)
shutil.copytree(f'{OUT}/img',f'{DST}/img',dirs_exist_ok=True)
open(f'{DST}/.nojekyll','w').write('')
json.dump({'name':'I segreti di Dorea','short_name':'Dorea','start_url':'./','scope':'./','display':'standalone','background_color':'#0b0d10','theme_color':'#0b0d10',
  'icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png','purpose':'any'},{'src':'icon-512.png','sizes':'512x512','type':'image/png','purpose':'any'},{'src':'icon-maskable-192.png','sizes':'192x192','type':'image/png','purpose':'maskable'},{'src':'icon-maskable-512.png','sizes':'512x512','type':'image/png','purpose':'maskable'}]},open(f'{DST}/manifest.webmanifest','w'),ensure_ascii=False)
# icona: l'immagine scelta dal master; per Android una versione con lo stemma dentro la zona sicura
from PIL import ImageFilter,ImageStat
src=Image.open(os.path.join(SRC,'icona.png')).convert('RGB')
full=src.resize((1024,1024),Image.LANCZOS)
w=src.size[0];bw=max(8,w//30)
strips=[src.crop((0,0,w,bw)),src.crop((0,w-bw,w,w)),src.crop((0,0,bw,w)),src.crop((w-bw,0,w,w))]
c=tuple(int(sum(ImageStat.Stat(x).median[i] for x in strips)/4) for i in range(3))
mk=Image.new('RGB',(1024,1024),c)
noise=Image.effect_noise((1024,1024),22).convert('L').filter(ImageFilter.GaussianBlur(1.2))
mk=Image.composite(Image.new('RGB',(1024,1024),tuple(min(255,x+14) for x in c)),mk,noise.point(lambda v:int(max(0,v-118)*1.6)))
f=int(1024*.9);fg=src.resize((f,f),Image.LANCZOS);m=Image.new('L',(f,f),0)
ImageDraw.Draw(m).rectangle((int(f*.04),int(f*.04),int(f*.96),int(f*.96)),fill=255);m=m.filter(ImageFilter.GaussianBlur(f*.03))
mk.paste(fg,((1024-f)//2,(1024-f)//2),m)
for n,im,sz in [('icon-512.png',full,512),('icon-192.png',full,192),('apple-touch-icon.png',full,180),('icon-maskable-512.png',mk,512),('icon-maskable-192.png',mk,192)]:
    # 256 colori bastano a un'icona e pesa un terzo
    im.resize((sz,sz),Image.LANCZOS).quantize(256,method=Image.Quantize.MEDIANCUT,dither=Image.Dither.FLOYDSTEINBERG).save(os.path.join(DST,n),optimize=True)
print('ok')
