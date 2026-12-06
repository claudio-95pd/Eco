import json
exec(open('lib.py').read())
CAT=[('ambienti','Ambienti'),('natura','Natura'),('passi','Passi'),('porte','Porte e oggetti'),('animali','Animali'),('mostri','Mostri'),('scontro','Scontro'),('magia','Magia'),('citta','Città e taverna')]
out=[]
for e in L:
  o={'id':e['id'],'n':e['n'],'c':e['c']}
  if e['files']:o['f']=[x[1] for x in e['files']]
  if e['sy']:o['sy']=e['sy']
  if e['loop']:o['loop']=1
  if e['combo']:o['co']=[[a,b] for a,b in e['combo']]
  out.append(o)
js='// la libreria dei suoni del banco: generata da sorgenti/suoni/lib.py, i file stanno in suoni/ (crediti in suoni/CREDITI.md)\n'
js+='export const CAT='+json.dumps(CAT,ensure_ascii=False)+';\n'
js+='export const LIB='+json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+';\n'
open('/home/claude/repo-eco/sorgenti/sito/suonilib.js','w').write(js)
# crediti
md=['# Crediti dei suoni','','I suoni registrati del banco vengono da progetti liberi. Quelli senza crediti qui sotto sono sintetizzati dall’app.','',
'Fonti: [VoxeLibre](https://github.com/VoxeLibre/VoxeLibre) (licenze per file nei suoi README) e [Freedoom](https://github.com/freedoom/freedoom) (licenza BSD, testo in fondo).','',
'| Suono | File | Autori e licenza |','| --- | --- | --- |']
for e in L:
  if e['files'] and e['lic']:md.append(f"| {e['n']} | {', '.join(x[1]+'.ogg' for x in e['files'])} | {e['lic']} |")
  elif e['files']:md.append(f"| {e['n']} | {', '.join(x[1]+'.ogg' for x in e['files'])} | VoxeLibre |")
md+=['','I suoni sono stati convertiti in OGG mono, normalizzati e, dove serviva, ripuliti dal silenzio iniziale.','','## Licenza di Freedoom','','```',open('/tmp/snd/fdraw/COPYING.adoc').read().strip(),'```','']
open('/tmp/snd/CREDITI.md','w').write('\n'.join(md))
print(len(out))
