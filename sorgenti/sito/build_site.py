# costruisce il sito del tavolo a partire dalle schede in v2/out
import re,json,base64,io,os,shutil
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));SRC=HERE;OUT=os.path.join(HERE,'..','schede','out');DST=os.path.join(HERE,'..','..')
os.makedirs(DST,exist_ok=True)
ORDER=['johan','shamat','coco','nerian'];PG=[];fonts=[]
for k in ORDER:
    h=open(f'{OUT}/{k}.html').read()
    tok=lambda n:re.search(r'--'+n+r':([^;]+);',h).group(1)
    fam=re.search(r'css2\?family=([^&"]+)',h).group(1);fonts.append('family='+fam)
    data=open(os.path.join(HERE,'..','schede',f'{k}.data.js')).read()
    name=re.search(r"name:'([^']+)'",data).group(1);line=re.search(r"line:'([^']+)'",data).group(1)
    th=re.search(r'--thumb:url\((data:[^)]+)\);',h)
    PG.append(dict(id=k,name=name,short=re.search(r'<meta name="apple-mobile-web-app-title" content="([^"]+)"',h).group(1),line=line,
        font="'"+fam.split(':')[0].replace('+',' ')+"'",accent=tok('accent'),surface=tok('surface'),s2=tok('s2'),line_c=tok('line'),muted=tok('muted'),thumb=th.group(1) if th else 'none'))
    s=h.replace('</head>','<link rel="manifest" href="manifest.webmanifest">\n</head>',1).replace('</body>','<script type="module" src="sync.js"></script>\n</body>',1)
    open(f'{DST}/{k}.html','w').write(s)
for p in PG:p['line_t']=p.pop('line');p['line']=p.pop('line_c')
pj=json.dumps([dict(id=p['id'],name=p['name'],short=p['short'],line=p['line_t'],font=p['font'],accent=p['accent'],surface=p['surface'],s2=p['s2'],muted=p['muted'],thumb=p['thumb']) for p in PG],ensure_ascii=False).replace('<','\\u003c')
# nelle pagine la chiave "line" serve per il colore dei bordi: la passo a parte
pj=json.loads(pj)
for q,p in zip(pj,PG):q['line']=p['line'];q['role']=p['line_t']
for page in ['index.html','master.html']:
    t=open(f'{SRC}/{page}').read()
    t=t.replace('__FONTS__','&'.join(fonts)).replace('__PG__',json.dumps(pj,ensure_ascii=False).replace('<','\\u003c'))
    open(f'{DST}/{page}','w').write(t)
for f in ['sync.js','sw.js','config.js']:shutil.copy(f'{SRC}/{f}',f'{DST}/{f}')
open(f'{DST}/.nojekyll','w').write('')
json.dump({'name':'I segreti di Dorea','short_name':'Dorea','start_url':'./','scope':'./','display':'standalone','background_color':'#0b0d10','theme_color':'#0b0d10',
  'icons':[{'src':'icon-192.png','sizes':'192x192','type':'image/png'},{'src':'icon-512.png','sizes':'512x512','type':'image/png'}]},open(f'{DST}/manifest.webmanifest','w'),ensure_ascii=False)
# icona: i quattro volti del gruppo
S=512;ic=Image.new('RGB',(S,S),(11,13,16));g=10;c=(S-3*g)//2
for i,p in enumerate(PG):
    if p['thumb']=='none':continue
    im=Image.open(io.BytesIO(base64.b64decode(p['thumb'].split(',',1)[1]))).convert('RGB');w,hh=im.size;im=im.crop((0,0,w,w)).resize((c,c),Image.LANCZOS)
    ic.paste(im,(g+(i%2)*(c+g),g+(i//2)*(c+g)))
ic.save(f'{DST}/icon-512.png');ic.resize((192,192),Image.LANCZOS).save(f'{DST}/icon-192.png')
print('ok')
