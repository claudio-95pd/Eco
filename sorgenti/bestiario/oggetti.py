"""Gli oggetti: dal testo italiano ufficiale dell'SRD 5.1 (CC BY 4.0), dal manuale di Eco e da quello che è scritto in oggetti_mano.py a ../sito/oggetti.json.
Rarità, sintonia e numeri dei testi vengono confrontati con i dati inglesi (5e-database): quello che non torna viene stampato.
    python3 oggetti.py CARTELLA   (la stessa di estrai.py)"""
import re,json,sys,os,subprocess
sys.dont_write_bytecode=True
import oggetti_mano as M
QUI=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1]
low=lambda s:re.sub(r'\s+',' ',s.replace('’',"'").lower()).strip()
ap=lambda s:re.sub(r"(?<=\w)'|'(?=\w)",'’',s)
T=open(SRC+'/SRD_CC_v5.1_IT/SRD_CC_v5.1_IT.txt',encoding='utf8').read().split('\n')
JUNK=re.compile(r'^(Rivendita vietata\.|Systems Reference Document 5\.1)')
i0=next(i for i,l in enumerate(T) if l.strip('\x0c ')=='Oggetti magici A–Z');i1=next(i for i in range(35000,len(T)) if T[i].strip('\x0c ')=='Oggetti magici senzienti')
righe=[]
for l in T[i0+4:i1]:
    if '\x0c' in l:righe.append('§')
    l=l.replace('\x0c','').strip()
    if not JUNK.match(l):righe.append(l)
L=righe+['']
TIPO=re.compile(r'^(Oggetto meraviglioso|Arma|Armatura|Anello|Bacchetta|Bastone|Pozione|Pergamena|Verga)(,| \()')
VOCI=[r.split('|') for r in M.VOCI.strip().split('\n')];NOMI={low(v[0]):v for v in VOCI}
ALIAS={"armastura demoniaca":"Armatura demoniaca","pietra della buona fortuna (pietrafortuna)":"Pietra della buona fortuna"}
def nome(s):
    s=low(s);return ALIAS.get(s) or (NOMI[s][0] if s in NOMI else None)
# dove comincia ogni titolo (anche su due righe)
TIT={}
for i,l in enumerate(L):
    if not l or l=='§':continue
    if i and TIPO.match(L[i-1]):continue
    n=nome(l)
    if n:TIT.setdefault(n,i);continue
    if i+1<len(L) and L[i+1]:
        n=nome(l+' '+L[i+1])
        if n:TIT.setdefault(n,i)
fermi=sorted(TIT.values())
def tipo(i):
    """la riga del tipo può continuare nella successiva"""
    s=L[i];j=i+1
    while True:
        k=j
        while k<len(L)-1 and not L[k]:k+=1
        if s.count('(')>s.count(')') or re.search(r'(,| o| molto)$',s) or not re.search(r'(comun|rar|leggendar|artefatt)',s) or L[k][:1]=='(' or re.match(r'^(o (molto rar|leggendar)|leggendari[ao] \()',L[k]):s+=' '+L[k];j=k+1
        else:return s,j
SOTTO=re.compile(r"^[A-ZÈ][\w’'\-, ]{2,46}(?: \([^)]{3,40}\))?\. (?=[A-ZÈ])")
def prosa(R):
    P=[];cur='';prima=''
    for l in R:
        if l=='§' or not l:
            if cur and re.search(r'[.!?:;")]$',cur) and l!='§':P.append(cur);cur=''
            continue
        testa=SOTTO.match(l) and not re.match(r'^(Il|La|Lo|I|Gli|Le|Un|Una|Se|Quando|Finché|Mentre|Ogni|In|Una volta|Questo|Questa|Inoltre|Dopo|Con)\b',l)
        if cur and re.search(r'[.!?:"]$',cur) and (len(prima)<40 and l[:1].isupper() or testa and len(prima)<54):P.append(cur);cur=''
        cur=cur[:-1]+l if re.search(r'[a-zà-ù]-$',cur) and l[:1].islower() else (cur+' '+l if cur else l);prima=l
    if cur:P.append(cur)
    # paragrafi spezzati dal cambio di pagina
    Q=[]
    for p in P:
        if Q and (p[:1].islower() or not re.search(r'[.!?:;")]$',Q[-1])):Q[-1]+=' '+p
        else:Q.append(p)
    return Q
def tratti(s):
    R=[]
    for x in s.split():
        a,b=map(int,x.split('-'));R+=L[a:b+1]
    return R
O={}
fermi=sorted({i for i,l in enumerate(L) if l and nome(l) and not (i and TIPO.match(L[i-1]))}|set(TIT.values()))
for v in VOCI:
    n=v[0]
    if n in M.MANO:t,r=M.MANO[n];ty,_=tipo(t);R=tratti(r)
    else:
        c=[i for i,l in enumerate(L) if l and nome(l)==n and TIPO.match(next((x for x in L[i+1:i+4] if x),''))]
        t=(c[0] if c else TIT[n])+1
        while not TIPO.match(L[t]):t+=1
        ty,j=tipo(t);fine=next(x for x in range(j,len(L)) if x in fermi or TIPO.match(L[x]) or x==len(L)-1);R=L[j:fine]
    P=[]
    for p in prosa(R):P+=[x.strip() for x in re.split(r'(?<=[.:;)]) (?=(?:Cane|Capre|Corvo|Elefante|Grifone|Gufo|Leoni|Mosca|Stallone) d[^.]{3,24}\((?:molto |non )?(?:rar|comun)[ae]\)\.)| (?=• |Colpo del fulmine\. |Anello del comando degli elementali dell.acqua\. |Sfera di cristallo della (?:lettura|telepatia|visione)|Prigione\. Il )',p) if x.strip()]
    O[n]=(ty,[p.replace('Ammazzagigantiiverne','viverne').replace('un bonus di ai tiri','un bonus ai tiri') for p in P])
def sciolto(da):
    t=' '.join(x for x in tratti(da) if x and x!='§');return re.sub(r'(?<=[a-zà-ù])- (?=[a-zà-ù])','',t)
def tabelle(n):
    Z=[]
    for x in M.TAB.get(n,[]):
        t,h,R=x[:3];R=[list(r) for r in R]
        if len(x)>3:
            f=sciolto(x[3]);pos=[]
            for r in R:
                i=f.find(r[1][1:]);assert i>=0,(n,r);pos.append(i)
            o=sorted(pos)+[len(f)]
            for r,i in zip(R,pos):r[1]=f[i:o[o.index(i)+1]].strip()
        Z.append(dict(t=t,h=h,r=R) if t else dict(h=h,r=R))
    return Z
if __name__=='__main__' and len(sys.argv)>2:
    for n,(t,P) in O.items():
        print('==',n,'|',t);[print('   ',p) for p in P]
        for z in tabelle(n):print('    [tab]',z.get('t',''),z['h']);[print('       ',' | '.join(r)) for r in z['r']]
    sys.exit()
# ---------------------------------------------------------------- il file
gen=json.loads(subprocess.run(['node','--input-type=module','-e','const G=await import(process.argv[1]);console.log(JSON.stringify({m:G.MAGICI,e:G.ELISIR}))',QUI+'/../sito/generi.js'],capture_output=True,text=True,check=True).stdout)
GEN={low(x[0]):x for x in gen['m']};CAT={'Arma':'armi','Armatura':'armature','Anello':'anelli','Bacchetta':'bacchette','Bastone':'bacchette','Verga':'bacchette','Pozione':'pozioni','Pergamena':'pergamene','Oggetto meraviglioso':'meraviglie'}
ING={x['name'].lower():x for x in json.load(open(SRC+'/5e-database/src/2014/en/5e-SRD-Magic-Items.json'))};EQ={x['index']:x for x in json.load(open(SRC+'/5e-database/src/2014/en/5e-SRD-Equipment.json'))}
def rarita(n,t):
    if n in M.VAR:return sorted({v[0] for v in M.VAR[n]})
    r=[]
    for m in re.finditer(r'molto rar[ao]|non comune|comune|rar[ao]|leggendari[ao]',re.sub(r'\(richiede.*','',t)):
        k={'comune':0,'non comune':1}.get(m[0]);k=k if k is not None else 3 if m[0].startswith('molto') else 2 if m[0].startswith('rar') else 4
        if k not in r:r.append(k)
    return r
NIENTE=re.compile(r"^(L['’]|Quest|Esistono|Dopodiché|(Pesa|Può|Il|La|Lo|I|Gli|Le|Un|Una|Se|Quando|Finché|Mentre|Ogni|In|Inoltre|Dopo|Con|Non|Ha|Come)\b)")
def testata(p):
    m=re.match(r"^([A-ZÈ][\w’'\-, ]{2,46}(?: \([^)]{3,40}\))?\.) (?=[A-ZÈ])",p)
    return '**'+m[1]+'** '+p[m.end():] if m and not NIENTE.match(p) else p
D=[]
for n,(t,P) in O.items():
    v=NOMI[low(n)];tp0=re.match(r'^(Oggetto meraviglioso|\w+)',t)[0];m=re.search(r'\(richiede sintonia(?: (con [^)]*))?\)',t)
    g=next((GEN[low(x)] for x in [n]+M.ALTRI.get(n,[]) if low(x) in GEN),None)
    b,a=(v[3],v[4]) if len(v)==5 else (g[3],g[5])
    x='\n'.join(testata(p) for p in P);x=x.replace('• Sacco La tunica','• Sacco\nLa tunica')
    if not re.search(r'[.:;)]$',x):x+='.'
    o=dict(n=n,e=v[1],r=rarita(n,t),c=CAT[tp0],s=(m[1] or 1) if m else 0,b=b,v=a,x=x);q=re.match(r'^\w[\w ]*? \(([^)]*)\)',t)
    if q and tp0 in('Arma','Armatura'):o['z']=q[1]
    if n in M.ALTRI:o['a']=M.ALTRI[n]
    z=tabelle(n)
    if z:o['tb']=z
    if n in M.VAR:
        o['va']=[list(w) for w in M.VAR[n]]
        for w in o['va']:
            if len(w)>3:assert any(low(l).startswith('**'+low(w[3])) for l in x.split('\n')),(n,w[3])
            assert (n!='Statuina del potere meraviglioso' and n!='Pietra di Ioun') or re.search(re.escape(low(w[3]))+r' \('+['comune','non comune','rara','molto rara','leggendaria'][w[0]],low(x)),w
    D.append(o)
# le dotazioni: armi e armature dalle tabelle del documento, il resto con le parole del documento e i prezzi dei dati
def md(f):
    R=[[c.strip() for c in l.strip().strip('|').split('|')] for l in open(SRC+'/SRD_CC_v5.1_IT/Tabelle/'+f,encoding='utf8') if l.startswith('|')];return R[2:]
gr=''
for r in md('Armi.md'):
    if r[0].startswith('**'):gr=(r[0]+' '+r[1]).replace('*','').strip();continue
    k='mischia' in gr;sem='semplic' in gr;D.append(dict(n=r[0],e=r[1],r=[-1],c='armi',s=0,b=(r[3] if r[3]!='—' else 'Nessun danno')+('. '+r[5] if r[5]!='—' else ''),pz=r[2],kg=r[4],z='arma '+('semplice' if sem else 'da guerra')+(' da mischia' if k else ' a distanza')))
gr=''
for r in md('Armature.md'):
    if r[0].startswith('**'):gr=r[0].strip('*').lower();continue
    n=r[0];n=n if re.match(r'(Armatura|Corazza|Cotta|Giaco|Mezza|Scudo)',n) else 'Armatura '+('di '+n.lower() if n!='Imbottita' else 'imbottita')
    ca=r[3].replace('modificatore di Des','Destrezza');b=('CA '+ca if n!='Scudo' else '+2 alla CA')+('. Serve '+r[4].replace('For','Forza') if r[4]!='—' else '')+('. Svantaggio alle prove di Furtività' if r[5]!='—' else '')+'.'
    D.append(dict(n=n,e=r[1],r=[-1],c='armature',s=0,b=b,pz=r[2],kg=r[6],z='scudo' if n=='Scudo' else {'armature leggere':'armatura leggera','armature medie':'armatura media','armature pesanti':'armatura pesante'}[gr]))
par={}
i=next(i for i,l in enumerate(T) if i>10500 and l.strip()=='speciali o richiedono ulteriori spiegazioni.')+1;j=next(k for k in range(i,len(T)) if T[k].strip('\x0c ')=="Equipaggiamento d'avventura");cur=None
for l in T[i:j]:
    l=l.replace('\x0c','').strip()
    if not l or JUNK.match(l) or re.match(r'^\d{1,3}$',l):continue
    m=re.match(r"^([A-Z][\w' ]{2,40})\. (?=[A-ZÈ])",l)
    if m and not re.match(r'^(Se|Un|Una|Il|La|Con|Per|Ogni)\b',l):cur=low(m[1]);par[cur]=l[m.end():]
    elif cur:par[cur]=par[cur][:-1]+l if re.search(r'[a-zà-ù]-$',par[cur]) else par[cur]+' '+l
MO={'gp':'mo','sp':'ma','cp':'mr'}
for r,z in [(r,z) for t,z in((M.DOTAZIONI,''),(M.STRUMENTI,'strumento'),(M.CAVALCATURE,'cavalcature e veicoli')) for r in t.strip().split('\n')]:
    n,k,b,*pz=r.split('|');e=EQ[k];q=re.sub(r'( \(|:).*','',low(n));q={'corda di canapa':'corda','corda di seta':'corda'}.get(q,q);o=dict(n=n,e=e['name'],r=[-1],c='dotazioni',s=0,b=b)
    if z:o['z']=z
    o['pz']=pz[0] if pz else f"{e['cost']['quantity']:,}".replace(',','.')+' '+MO[e['cost']['unit']]
    if e.get('weight'):o['kg']=f"{e['weight']/2:g}".replace('.',',')+' kg'
    if not z and par.get(q):o['x']=par.pop(q) if q!='corda' and not q.startswith(('focus','simbolo')) else par[q]
    D.append(o)
print('voci del documento non usate:',list(par))
# quello che è di Eco, e quello che è stato inventato per la campagna
for n,b,p0,l in gen['e']:D.append(dict(n=n,e='',r=[5],c='pozioni',s=0,b=b,pz='circa '+str(p0)+' oro',o='eli'))
for r in M.RELIQUIE.strip().split('\n'):n,x=r.split('|');D.append(dict(n=n,e='',r=[5],c='reliquie',s=0,b=re.split(r'(?<=[.;]) ',x)[0],x=x,o='rel'))
for r in M.PIATTI.strip().split('\n'):n,z,rg,pz,b,x=r.split('|');D.append(dict(n=n,e='',r=[5],c='piatti',s=0,b=b,x=x,z=z,pz=pz,rg=rg.split(),o='gas'))
for r in M.COMUNI.strip().split('\n'):n,b,v=r.split('|');D.append(dict(n=n,e='',r=[0],c='meraviglie',s=0,b=b,v=v,o='inv'))
# il generatore di bottini deve dire la stessa rarità e la stessa sintonia
PER={low(m):o for o in D for m in [o['n']]+o.get('a',[])+[w[1] for w in o.get('va',[])]}
for x in gen['m']:
    o=PER.get(low(x[0]))
    if not o:print('nel generatore ma non qui:',x[0]);continue
    q=next((w[0] for w in o.get('va',[]) if low(w[1])==low(x[0])),None)
    if (x[1]!=q if q is not None else x[1] not in o['r']) or bool(x[4])!=bool(o['s']):print('generatore:',x[0],x[1],x[4],'qui:',o['r'],o['s'])
def tondo(x):return ap(x) if isinstance(x,str) else [tondo(y) for y in x] if isinstance(x,list) else {k:tondo(y) for k,y in x.items()} if isinstance(x,dict) else x
D=[tondo(o) for o in D];nomi=[low(o['n']) for o in D];dop={n for n in nomi if nomi.count(n)>1};assert not dop,dop
for o in D:
    assert o['b'] or o['r']==[-1],o['n'];assert o['r'] and set(o['r'])<={-1,0,1,2,3,4,5},(o['n'],o['r'])
json.dump(D,open(QUI+'/../sito/oggetti.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
from collections import Counter
print(len(D),'oggetti',Counter(k for o in D for k in o['r']),Counter(o['c'] for o in D),os.path.getsize(QUI+'/../sito/oggetti.json')//1024,'KB')
