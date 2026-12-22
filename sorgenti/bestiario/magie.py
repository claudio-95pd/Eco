"""Incantesimi e oggetti magici: dal testo italiano ufficiale dell'SRD 5.1 (CC BY 4.0) a ../sito/incantesimi.json e ../sito/oggetti.json.
I testi sono quelli italiani; livello, dadi, tiro salvezza e classi degli incantesimi vengono dai dati strutturati (5e-database) e si usano solo se tornano col testo.
    python3 magie.py CARTELLA   (la stessa di estrai.py)"""
import re,json,sys,os,collections,gzip
QUI=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1]
T=open(SRC+'/SRD_CC_v5.1_IT/SRD_CC_v5.1_IT.txt',encoding='utf8').read().replace('\x0c','\n').split('\n')
JUNK=re.compile(r'^(Rivendita vietata\.|Systems Reference Document 5\.1)')
SC='Abiurazione|Ammaliamento|Divinazione|Evocazione|Illusione|Invocazione|Necromanzia|Trasmutazione'
TIPO=re.compile(r'^(?:('+SC+r') di (\d)° livello( \(rituale\))?|Trucchetto di ('+SC+r'))\s*$',re.I)
def pulito(a,b):
    """le righe senza intestazioni di pagina, e senza i vuoti che la pagina aveva lasciato in mezzo a una frase"""
    o=[l.rstrip() for l in T[a:b] if not JUNK.match(l)]
    return o
def prosa(L):
    """da righe spezzate a paragrafi: si va a capo solo dove il testo lo fa"""
    P=[];cur=''
    for i,l in enumerate(L):
        l=l.strip()
        if not l:
            if cur and re.search(r'[.!?:;")]$',cur):P.append(cur);cur=''
            continue
        nuovo=cur and re.search(r'[.!?:"]$',cur) and (len(cur.split('\n')[-1])<0 or len(L[i-1].strip())<44 and l[:1].isupper() or re.match(r'^(Ai livelli superiori|[A-ZÈÀ][\w’\' ]{2,40})\. ',l) and l[:1].isupper() and len(L[i-1].strip())<52)
        if nuovo:P.append(cur);cur=''
        cur=cur[:-1]+l if re.search(r'[a-zà-ù]-$',cur) else (cur+' '+l if cur else l)
    if cur:P.append(cur)
    return P
def cap(s):return s[:1].upper()+s[1:]
low=lambda s:re.sub(r'\s+',' ',s.replace('’',"'").lower()).strip()
# ---------------------------------------------------------------- incantesimi
i0=next(i for i,l in enumerate(T) if l.strip()=='Descrizioni degli incantesimi' and i>16800);i1=next(i for i in range(27380,len(T)) if T[i].strip()=='Trappole')
L=pulito(i0+1,i1);tp=[i for i,l in enumerate(L) if TIPO.match(l.strip())]
def testa(i):
    j=i-1
    while not L[j].strip():j-=1
    k=j
    while k>0 and L[k-1].strip() and not re.search(r'[.!?:]$',L[k-1].strip()) and len(L[k-1])<40 and L[k-1][:1].isupper():k-=1
    return k,' '.join(x.strip() for x in L[k:j+1])
H=[testa(i)+(i,) for i in tp];V=[]
CAMPI=['Tempo di lancio','Gittata','Componenti','Durata']
for n,(k,nome,i) in enumerate(H):
    fine=H[n+1][0] if n+1<len(H) else len(L);m=TIPO.match(L[i].strip());body=L[i+1:fine];f={};cur=None;j=0
    while j<len(body):
        l=body[j].strip();mm=re.match(r'^('+'|'.join(CAMPI)+r'):\s*(.*)$',l)
        if mm:cur=mm[1];f[cur]=mm[2]
        elif not l:
            if 'Durata' in f:break
        elif cur=='Durata' and (len(f)==4) and l[:1].isupper():break
        elif cur:f[cur]+=' '+l
        else:break
        j+=1
    par=prosa(body[j:]);up=[p for p in par if p.startswith('Ai livelli superiori.')];tx=[p for p in par if p not in up]
    V.append(dict(n=nome,l=int(m[2] or 0),s=cap((m[1] or m[4]).lower()),r=1 if m[3] else 0,t=f.get('Tempo di lancio',''),g=f.get('Gittata',''),c=f.get('Componenti',''),d=f.get('Durata',''),x='\n'.join(tx),u=up[0].split('.',1)[1].strip() if up else ''))
# le pagine con le colonne mescolate: intestazioni a mano, testo ripreso dal documento
MANO=json.load(open(QUI+'/magie_a_mano.json'));MANO.pop('_');piatto=re.sub(r'\s+',' ',re.sub(r'(?<=[a-zà-ù])-\n(?=[a-zà-ù])','',re.sub(r'\n\s*\n','\n','\n'.join(L)))).replace('’',"'")
FINE=re.compile(r"""(?<=[.!?"]) (?:%s|Trucchetto) d|(?<=[.!?"]) [A-ZÈ][\w' ]{3,42} (?:%s|Trucchetto) di"""%(SC,SC))
def brano(da,a=None,lim=9000):
    i=piatto.find(da);z=piatto.find(a,i) if a else 0;assert i>=0 and z>=0,('non trovo',da if i<0 else a);j=z+len(a) if a else None;t=piatto[i:j] if j else piatto[i:i+lim];assert len(t)<=lim,(da,len(t));return t
for nm,m in MANO.items():
    v=next((v for v in V if v['n'].replace('’',"'")==(m.get('vecchio') or nm)),None)
    if 'l' in m or not v:V=[y for y in V if y is not v];v=dict(n=nm,r=0,x='',u='');V.append(v)
    v['n']=nm
    for k in 'lstgcdru':
        if k in m:v[k]=m[k]
    if 'x' in m:v['x']=m['x']
    elif 'da' in m or 'a' in m:
        da=m.get('da') or v['x'].split('\n')[0][:60];a=m.get('a');t=brano(da.replace('’',"'"),a)
        if not a:t=t[:re.search(FINE,t).start()].strip()
        if m.get('piu'):t+=m['piu']
        z=t.split('Ai livelli superiori. ',1);v['x']=z[0].strip();v['u']=z[1].strip() if len(z)>1 else ''
V=[v for v in V if v.get('t') and v.get('g') and v.get('d') and len(v['x'])>30];V.sort(key=lambda v:low(v['n']))
print(len(V),'incantesimi letti');bad=[v['n'] for v in V if not(v['t'] and v['g'] and v['c'] and v['d'] and len(v['x'])>40)];print('incompleti',bad)
S=json.load(open(SRC+'/5e-database/src/2014/en/5e-SRD-Spells.json'));NM=json.load(open(SRC+'/odm-italiano/srd-names-verified.json'))['names']
IT={low(v['n']):v for v in V}
exec(re.search(r'^SP=\{.*?\}$',open(QUI+'/estrai.py').read(),re.M)[0]);scd={'abjuration':'Abiurazione','conjuration':'Evocazione','divination':'Divinazione','enchantment':'Ammaliamento','evocation':'Invocazione','illusion':'Illusione','necromancy':'Necromanzia','transmutation':'Trasmutazione'}
A3={'str':'for','dex':'des','con':'cos','int':'int','wis':'sag','cha':'car'};DT={'acid':'acido','bludgeoning':'contundenti','cold':'freddo','fire':'fuoco','force':'forza','lightning':'fulmine','necrotic':'necrotici','piercing':'perforanti','poison':'veleno','psychic':'psichici','radiant':'radiosi','slashing':'taglienti','thunder':'tuono'}
CL={'bard':'Bardo','cleric':'Chierico','druid':'Druido','paladin':'Paladino','ranger':'Ranger','sorcerer':'Stregone','warlock':'Warlock','wizard':'Mago'}
MAN=json.load(open(QUI+'/nomi_magie.json')) if os.path.exists(QUI+'/nomi_magie.json') else {}
miss=[];used={}
for s in S:
    x=(NM.get(s['name']) or NM.get(s['name'].replace("'","’")) or {});nm=MAN.get(s['name']) or (x.get('it') if x.get('kind')=='incantesimo' else None) or SP.get(s['name'])
    v=IT.get(low(nm or ''))
    if not v or v['l']!=s['level']:miss.append((s['name'],nm,s['level'],scd[s['school']['index']],s['ritual'],s['casting_time'],v and (v['l'],v['s'])));continue
    used[low(v['n'])]=s
print('da abbinare',len(miss));lib=[v for v in V if low(v['n']) not in used]
for m in miss:print('  ',m,'|',[v['n'] for v in lib if v['l']==m[2] and v['s']==m[3]][:14])
def dadi(t):return collections.Counter(re.sub(r'\s','',x) for x in re.findall(r'\d+d\d+(?:\s*\+\s*\d+)?',t))
if __name__=='__main__' and '-v' in sys.argv:
    print('--- numeri o lunghezza che non tornano')
    for v in V:
        s=used.get(low(v['n']))
        if not s:continue
        en=' '.join(s['desc']+s.get('higher_level',[]));it=v['x']+' '+v['u'];a,b=dadi(en),dadi(it);r=len(it)/len(en)
        if set(a)!=set(b) or not .8<r<1.62 or bool(v['u'])!=bool(s.get('higher_level')):print(v['n'],'|',s['name'],'| solo EN',sorted(set(a)-set(b)),'solo IT',sorted(set(b)-set(a)),'| %.2f'%r,'| sup',bool(v['u']),bool(s.get('higher_level')))

# ---------------------------------------------------------------- il file dell'app
# n nome · e nome inglese · a altri nomi · l livello · s scuola · r rituale · t tempo · g gittata · c componenti · d durata · x testo · u ai livelli superiori · k classi
# ts [caratteristica, metà] · at 1 mischia 2 distanza (attacco con incantesimo) · dm [[tipo, dadi per livello di slot, dal suo in su]] (trucchetti: ai livelli 1, 5, 11, 17) · cu cure per livello di slot
NOMI={'Intimorire infernale':'Rimprovero infernale','Comunione':'Comunione'}
def ft(x):return round(x*.3,1)
AL=collections.defaultdict(set)
for en,x in NM.items():
    if x.get('kind')=='incantesimo':AL[en.replace('’',"'")].add(low(x['it']))
for en,it in SP.items():AL[en].add(low(it))
OUT=[]
for v in V:
    s=used.get(low(v['n']))
    if not s:print('senza dati',v['n']);continue
    n=NOMI.get(v['n'],v['n']);o=dict(n=n,e=s['name'],l=v['l'],s=v['s'],t=v['t'].rstrip('.'),g=v['g'],c=v['c'],d=v['d'],x=v['x'],k=''.join(CL[c['index']][0] if c['index'] not in('warlock',) else 'W' for c in s['classes']))
    if v['r']:o['r']=1
    if v['u']:o['u']=v['u']
    al=sorted(x for x in AL[s['name'].replace('’',"'")]|({low(v['n'])} if n!=v['n'] else set()) if x!=low(n))
    if al:o['a']=al
    if s.get('dc'):o['ts']=[A3[s['dc']['dc_type']['index']],1 if s['dc'].get('dc_success')=='half' else 0]
    if s.get('attack_type'):o['at']={'melee':1,'ranged':2}[s['attack_type']]
    dm=[]
    for d in s.get('damage') or []:
        q=d.get('damage_at_slot_level') or d.get('damage_at_character_level')
        if q:dm.append([DT.get((d.get('damage_type') or {}).get('index'),''),[q[k].replace(' ','') for k in sorted(q,key=int)]])
    # «4d6 o 5d6»: con lo slot più alto cresce uno solo dei due tipi, a scelta (colpo infuocato): qui il primo
    for i,(t,q) in enumerate(dm):q[:]=[(x.split('OR')[1] if i==0 else x.split('OR')[0]) if 'OR' in x else x for x in q]
    if dm:o['dm']=dm
    if s.get('heal_at_slot_level'):o['cu']=[s['heal_at_slot_level'][k].replace(' ','') for k in sorted(s['heal_at_slot_level'],key=int)]
    # quello che i dati strutturati dicono deve stare anche nel testo italiano
    tx=v['x']+' '+v['u']
    for t,q in dm:
        if q and re.match(r'\d+d\d+',q[0]) and re.match(r'\d+d\d+',q[0])[0] not in re.sub(r'\s','',tx):print('dadi non nel testo',v['n'],q[0])
    if o.get('ts') and not re.search('tir[oi] salvezza',tx):print('TS non nel testo',v['n'])
    OUT.append(o)
OUT.sort(key=lambda o:low(o['n']));print(len(OUT),'incantesimi',collections.Counter(o['l'] for o in OUT))
B=json.load(open(QUI+'/../sito/bestiario.json'))['m'];tutti=set()
for o in OUT:tutti|={low(o['n']),*o.get('a',[])}
man=collections.Counter()
for b in B:
    for t in b.get('tr',[]):
        if t[0].startswith('Incantesimi'):
            for q in re.sub(r'^(CD \d+)?(, [+-]\d+ per colpire)?\. ','',t[1]).strip('.').split('. '):
                for z in q.split(': ',1)[-1].split(', '):
                    if low(z) not in tutti:man[z]+=1;print('  ',b['n'],'|',repr(z)) if not z else 0
print('incantesimi dei mostri senza scheda',man)
out=json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+'\n';open(QUI+'/../sito/incantesimi.json','w',encoding='utf8').write(out);print(len(out)//1024,'KB',len(gzip.compress(out.encode()))//1024,'KB compressi')
