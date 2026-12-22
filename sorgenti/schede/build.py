import json,base64,io,sys
from PIL import Image
import os
img=json.load(open('../img.json')) if os.path.exists('../img.json') else {}
os.makedirs('out',exist_ok=True)
P={
'johan':dict(title='Johan Carrol',short='Johan',font='Cinzel:wght@400;600',bg='#0f1622',surface='#172131',s2='#1f2c40',line='#2a3950',ink='#e9edf3',muted='#93a0b4',accent='#e3c77a',danger='#e0766b',good='#8fcf9a',card=.88,src='/mnt/user-data/uploads/404ad532-image.png',box=(300,110,680,585)),
'shamat':dict(title='Shamat Darsen Tetralana',short='Shamat',font='IM+Fell+English:ital@0;1',bg='#17120e',surface='#221a14',s2='#2e231a',line='#3d2f23',ink='#efe6d8',muted='#a89782',accent='#e0a458',danger='#d9705a',good='#a5c98a',card=.88,src='/mnt/user-data/uploads/55999329-image.png',box=(290,70,670,545)),
'nerian':dict(title='Nerian Crogn',short='Nerian',font='Grenze:wght@400;600',bg='#0a0e12',surface='#141a20',s2='#1b232b',line='#2a343e',ink='#e9f0f4',muted='#8f9ca8',accent='#e55c48',danger='#ff8d72',good='#9fd4ab',card=.84,src='/mnt/user-data/uploads/e010953b-image.png',box=(340,70,660,470)),
'coco':dict(title='Costantin Louvren',short='Coco',font='Caveat:wght@500;700',bg='#0b0e1a',surface='#131829',s2='#1b2238',line='#28304c',ink='#e4e8f5',muted='#8c95b3',accent='#8fe0cf',danger='#e9839a',good='#9fd6a0',card=.8,src='/mnt/user-data/uploads/9fc8a606-image.png',box=(300,125,680,600)),
}
def rgba(h,a):
    h=h.lstrip('#');return 'rgba(%d,%d,%d,%s)'%(int(h[0:2],16),int(h[2:4],16),int(h[4:6],16),a)
T=open('template.html').read();BASE=open('base.css').read();ENG=open('opzioni.js').read()+'\n'+open('momenti.js').read()+'\n'+open('engine.js').read().replace('/*@stress*/',open('stress.js').read())
for k,p in P.items():
    import os,re
    src_old=next((f for f in (f'base/{k}.html',f'../../{k}.html') if os.path.exists(f)),None)
    old=open(src_old).read() if src_old else ''
    if (not p['src'] or not os.path.exists(p['src'])) and old:
        # le immagini originali non sono più fra i caricamenti: si riprendono dalla scheda già costruita
        icon=re.search(r'rel="icon" href="([^"]+)"',old).group(1)
        if not icon.startswith('data:'):icon=None
        th=re.search(r'--thumb:(url\(data:[^)]+\)|none);',old).group(1)
        if icon is None:icon=th[4:-1] if th!='none' else 'data:,'
        po=re.search(r'--portrait:(url\([^)]+\)|none);',old).group(1)
        img[k]={'p':po[4:-1] if po!='none' else 'none','t':th[4:-1] if th!='none' else 'none'}
        noP='' if po!='none' else '\nC.noPortrait=1;'
        ic=None
    elif p['src'] and os.path.exists(p['src']):
        im=Image.open(p['src']).convert('RGB');ic=im.crop(p['box']).resize((380,475)).crop((0,47,380,427)).resize((180,180),Image.LANCZOS)
        if k not in img:
            big=im.resize((720,1080),Image.LANCZOS);bb=io.BytesIO();big.save(bb,'JPEG',quality=72,optimize=True,progressive=True)
            th=im.crop(p['box']).resize((208,260),Image.LANCZOS);tb=io.BytesIO();th.save(tb,'JPEG',quality=78,optimize=True)
            img[k]={'p':'data:image/jpeg;base64,'+base64.b64encode(bb.getvalue()).decode(),'t':'data:image/jpeg;base64,'+base64.b64encode(tb.getvalue()).decode()}
        noP=''
    else:
        ic=Image.new('RGB',(180,180),(21,27,33));noP='\nC.noPortrait=1;'
        img[k]={'p':'none','t':'none'}
    if ic is not None:
        b=io.BytesIO();ic.save(b,'JPEG',quality=82,optimize=True);icon='data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
    tok=(f"--bg:{p['bg']};--surface:{p['surface']};--s2:{p['s2']};--line:{p['line']};--ink:{p['ink']};--muted:{p['muted']};--accent:{p['accent']};--danger:{p['danger']};--good:{p['good']};"
         f"--card:{rgba(p['surface'],p['card'])};--hdr:{rgba(p['surface'],.93)};--navbg:{rgba(p['surface'],.96)};--accentL:{rgba(p['accent'],.5)};--dangerL:{rgba(p['danger'],.5)};--goodL:{rgba(p['good'],.5)};")
    import os,hashlib
    # le immagini grandi (ritratto e scena) stanno in file a parte: la pagina pesa meno e, dopo un aggiornamento, non si riscaricano
    os.makedirs('out/img',exist_ok=True)
    def ext(name,data):
        im=Image.open(io.BytesIO(data)).convert('RGB');bb=io.BytesIO();im.save(bb,'WEBP',quality=70,method=6);data=bb.getvalue();name=name.replace('.jpg','.webp')
        open(f'out/img/{name}','wb').write(data);return f'img/{name}?h='+hashlib.sha1(data).hexdigest()[:8]
    if os.path.exists(f'img/{k}-ritratto.jpg'):
        img[k]['p']=ext(f'{k}-ritratto.jpg',open(f'img/{k}-ritratto.jpg','rb').read());noP=''
    elif img[k]['p'].startswith('data:'):
        img[k]['p']=ext(f'{k}-ritratto.jpg',base64.b64decode(img[k]['p'].split(',',1)[1]))
    sc=f'scene-{k}.jpg';scene='none';extra=''
    if os.path.exists(sc):
        si=Image.open(sc).convert('RGB');si.thumbnail((1200,800),Image.LANCZOS);bb=io.BytesIO();si.save(bb,'JPEG',quality=95)
        scene='url('+ext(f'{k}-scena.jpg',bb.getvalue())+')';extra='\nC.scene=1;'
    h=(T.replace('__SCENE__',scene).replace('__TOKENS__',tok).replace('__BASE__',BASE).replace('__CSS__',open(k+'.css').read())
        .replace('__DATA__',open(k+'.data.js').read()).replace('__THEME__',open(k+'.theme2.js').read()+extra+noP).replace('__ENGINE__',ENG)
        .replace('__TITLE__',p['title']).replace('__SHORT__',p['short']).replace('__BG__',p['bg']).replace('__FONT__',p['font'])
        .replace('url(__THUMB__)',img[k]['t'] if img[k]['t']=='none' else 'url('+img[k]['t']+')').replace('url(__PORTRAIT__)',img[k]['p'] if img[k]['p']=='none' else 'url('+img[k]['p']+')').replace('__ICON__',icon))
    G=json.load(open('../arte/icone.json'));gi=lambda n:f'<svg viewBox="0 0 512 512" style="fill:currentColor;stroke:none" aria-hidden="true">{G[n]}</svg>'
    h=re.sub(r'__I_(\w+?)__',lambda m:gi('scheda_'+k if m[1]=='scheda' else m[1]),h)
    left=[x for x in ['__TOKENS__','__BASE__','__CSS__','__DATA__','__THEME__','__ENGINE__','__TITLE__','__SHORT__','__BG__','__FONT__','__THUMB__','__PORTRAIT__','__ICON__','__SCENE__'] if x in h]
    assert not left,left
    open(f'out/{k}.html','w').write(h);print(k,len(h)//1024,'KB')
