"""Il bestiario: dal testo italiano ufficiale dell'SRD 5.1 (CC BY 4.0) a sorgenti/sito/bestiario.json.
Serve una cartella con tre copie: matbonfanti/SRD_CC_v5.1_IT (il testo), 5e-bits/5e-database (i numeri), ziomik/odm-italiano (i nomi).
I numeri vengono dai dati strutturati; un testo italiano si usa solo se ha gli stessi dadi e le stesse CD.
    python3 estrai.py CARTELLA"""
import re,json,collections,sys,os
QUI=os.path.dirname(os.path.abspath(__file__))
raw=open(sys.argv[1]+'/SRD_CC_v5.1_IT/SRD_CC_v5.1_IT.txt',encoding='utf8').read().replace('’',"'").replace('\u00ad','').replace('−','-').replace('–','-')
i=raw.index('Mostri (A)\n');i=raw.rindex('Systems Reference Document 5.1 299',0,i);raw=raw[i:]
raw=re.sub(r'Rivendita vietata\.[^\n]*\n','',raw)
pages=[p for p in re.split(r'Systems Reference Document 5\.1 \d+\n|\x0c',raw) if p.strip()]
HEAD=re.compile(r"^(Azioni|Reazioni|Azioni leggendarie|Mostri \(.\)|FOR|DES|COS|INT|SAG|CAR|Classe Armatura .*|Punti Ferita .*|Velocità .*|Tiri Salvezza .*|Abilità .*|Sensi .*|Linguaggi .*|Sfida .*|Immunità .*|Resistenze .*|Vulnerabilità .*|[\d(+\-) ]+)$")
START=re.compile(r"^([A-ZÈÀ][^.:]{1,75}?(?:\([^)]*\))?)\.\s+(\S.*)$")
END=re.compile(r"[.!?:»)]$")
# blocchi → tronconi: ogni troncone è una lista di righe continue
T=[]  # (pagina, righe)
for pn,p in enumerate(pages):
    for b in re.split(r'\n\s*\n',p):
        r=[x.strip() for x in b.split('\n') if x.strip()]
        cur=[]
        for x in r:
            if HEAD.match(x):
                if cur:T.append([pn,cur]);cur=[]
                T.append([pn,[x]]);continue
            cur.append(x)
        if cur:T.append([pn,cur])
def join(a):
    s=''
    for x in a:s=s[:-1]+x if s.endswith('-') and x[:1].islower() else (s+' '+x if s else x)
    return s
# spezza in voci
V=[]  # {n,t,pg,open}
orf=[]
for k,(pn,r) in enumerate(T):
    if HEAD.match(r[0]) and len(r)==1:continue
    seg=[];
    for j,x in enumerate(r):
        prev=r[j-1] if j else ''
        m=START.match(x)
        if m and (j==0 or END.search(prev) or len(prev)<30) and len(m[1].split())<=9:seg.append([m[1],[m[2]]])
        elif x[-1:]=='.' and re.match(r"^[A-ZÈÀ][^.]{1,60}\.$",x) and (j==0 or END.search(prev)):seg.append([x[:-1],[]])
        else:
            if seg:seg[-1][1].append(x)
            else:seg.append([None,[x]])
    for n,l in seg:
        t=join(l);(V if n else orf).append(dict(n=n,t=t,pg=pn,k=k))
# ricuce: una voce aperta (senza punto finale) con l'orfano più vicino che comincia minuscolo
op=[v for v in V if not END.search(v['t'])];used=set()
def cost(v,o):
    d=(o['pg']-v['pg'])
    return 99 if d<0 or d>1 else d*30+abs(o['k']-v['k'])*(1 if o['k']>v['k'] else 1.2)
low=[o for o in orf if re.match(r"^[a-zàèéìòù(\d']",o['t'])]
pairs=sorted(((cost(v,o),id(v),id(o),v,o) for v in op for o in low),key=lambda x:x[0]);dv=set()
for c,a,b,v,o in pairs:
    if c>=99 or a in dv or b in used:continue
    dv.add(a);used.add(b);v['t']+=' '+o['t'];v['cuc']=1
M=json.load(open(sys.argv[1]+'/5e-database/src/2014/en/5e-SRD-Monsters.json'));N=json.load(open(sys.argv[1]+'/odm-italiano/srd-names-verified.json'))['names'];X=json.load(open(QUI+'/nomi_it.json'))
IT={m['name']:(X.get(m['name']) or N[m['name']]['it']) for m in M}
def sig(t):
    t=t.replace(' ','');return tuple(sorted(re.findall(r'\d+d\d+(?:[+-]\d+)?',t))),tuple(sorted(re.findall(r'(?:DC|CD)(\d+)',t)))
def nouns(it):
    b=re.sub(r'\(.*?\)','',it).lower().strip();w=re.split(r"[ '/-]",b);return [b,w[0]]
base=lambda n:re.sub(r'\s*\(.*\)','',n).strip()
for v in V:v['s']=sig(v['t']);v['l']=v['t'].lower();v['b']=base(v['n']).lower()
E=[]
for m in M:
    for kind,k in (('tr','special_abilities'),('az','actions'),('re','reactions'),('le','legendary_actions')):
        for a in m.get(k) or []:E.append(dict(m=m['name'],k=kind,n=a['name'],d=a['desc'],s=sig(a['desc']),a=a))
# impara come si chiama ogni voce: vince il nome italiano che compare più spesso con il mostro giusto e gli stessi numeri
vote=collections.defaultdict(collections.Counter)
for e in E:
    ns=nouns(IT[e['m']]);atk=bool(re.match('Melee|Ranged',e['d']));w=set()
    for v in V:
        if v['s']!=e['s']:continue
        if ('Attacco con arma' in v['t'] or 'Attacco con incantesimo' in v['t'])!=atk:continue
        if atk:
            hb=re.search(r'\+(\d+) to hit',e['d']);hv=re.search(r'\+(\d+) al tiro',v['t'])
            if not hb or not hv or hb[1]!=hv[1]:continue
            w.add((v['b'],1))
        elif re.search(r'\b'+re.escape(ns[1]),v['l']):w.add((v['b'],2 if ns[0] in v['l'] else 1))
    for b,x in w:vote[base(e['n'])][b]+=x/max(1,len(w))**.5

OV={"Shapechanger":"mutaforma","Legendary Resistance":"resistenza leggendaria","Detect":"individuazione","Tail Attack":"attacco di coda","Swarm":"sciame","Move":"movimento","Web Walker":"arrampicatele","Web Sense":"percezione della ragnatela","Siege Monster":"mostro da assedio","Innate Spellcasting":"incantesimi innati","Spellcasting":"incantesimi","Immutable Form":"forma immutabile","Attack":"attacco","Ice Walk":"camminare sul ghiaccio","Keen Hearing":"udito acuto","Brave":"impavido","Divine Awareness":"consapevolezza divina","Wakeful":"sempre all'erta","Earth Glide":"scivolare nella terra","Elemental Demise":"dipartita elementale","Etherealness":"forma eterea","Damage Transfer":"trasferire danni","Antimagic Susceptibility":"suscettibilità all'anti-magia","Lightning Absorption":"assorbimento del fulmine","Reflective Carapace":"carapace riflettente","Chomp":"masticare","Assassinate":"assassinare","Evasion":"elusione","Shimmering Shield":"scudo scintillante","Underwater Camouflage":"mimetismo acquatico","Freedom of Movement":"libertà di movimento","Tentacle Attack or Fling":"attacco tentacolo o scagliare","Reactive":"reattivo","Channel Negative Energy":"incanalare energia negativa","Whirlwind of Sand":"turbine di sabbia","Flying Sword":"spada volante","Light Sensitivity":"sensibilità alla luce","Phantasms":"fantasmi","Probing Telepathy":"sonda telepatica","Tail Swipe":"spazzata di coda","Tusk":"zanne","Tusks":"zanne","Shielded Mind":"mente schermata","Fey Ancestry":"retaggio fatato","Multiple Heads":"teste multiple","Reactive Heads":"teste reattive","Maul":"maglio","Ephemeral":"effimero","Variable Illumination":"illuminazione variabile","Ambusher":"imboscata","Read Thoughts":"lettura del pensiero","Speak with Beasts and Plants":"parlare con bestie e vegetali","Tree Stride":"passo arboreo","Duergar Resilience":"resilienza del duergar","Enlarge":"ingrandire","Leadership":"autorità","Turn Resistance":"resistenza allo scacciare","Cantrip":"trucchetto","Paralyzing Touch":"tocco paralizzante","Reel":"riavvolgere","Limited Amphibiousness":"anfibio limitato","Shark Telepathy":"telepatia con gli squali","Animate Trees":"animare alberi","Treasure Sense":"percezione dei tesori","Split":"scindersi","Bound":"vincolato","Spell Storing":"accumula incantesimi","Shield":"protettore","Air Form":"forma d'aria","Water Form":"forma d'acqua","Freeze":"congelamento","Water Susceptibility":"suscettibilità all'acqua","Sense Magic":"percezione della magia","Darkness Aura":"aura di oscurità","Two Heads":"bicefalo","Two-Headed":"bicefalo","Blind Senses":"percezione cieca","Running Leap":"balzo in corsa","Heavy Club":"randello pesante","Greatclub":"randello pesante","Spiked Shield":"scudo chiodato","Grappler":"lottatore","Blinding Dust":"polvere accecante","Blasphemous Word":"parola blasfema","Confer Fire Resistance":"conferire resistenza al fuoco","Ethereal Stride":"passo etereo","Shadow Stealth":"furtività d'ombra","Sunlight Weakness":"debolezza al sole","Create Specter":"creare spettro","Acid Absorption":"assorbimento dell'acido","Fire Absorption":"assorbimento del fuoco","Haste":"velocità","Aversion of Fire":"avversione al fuoco","Ethereal Sight":"vista eterea","Tail Spike Regrowth":"ricrescita degli aculei caudali","Labyrinthine Recall":"ricordo labirintico","Beast of Burden":"bestia da soma","Keen Senses":"sensi acuti","Limited Magic Immunity":"immunità limitata alla magia","Iron Scent":"fiutare il ferro","Rust Metal":"arrugginire","Cunning Action":"azione scaltra","Heal Self":"guarire se stesso","Invisible Passage":"passaggio invisibile","Night Hag Items":"oggetti della megera notturna","Steadfast":"risoluto","Animate Chains":"catene animate","Sling":"fionda","Harpoon":"arpione","Ethereal Jaunt":"escursione eterea","Touch":"tocco","Snow Camouflage":"mimetismo sulla neve","Aberrant Ground":"terreno aberrante","Gibbering":"gorgogliare","Light Crossbow":"balestra leggera","Battleaxe":"ascia da battaglia","Tail Spike":"aculeo caudale","Rapier":"stocco","Gnome Cunning":"astuzia gnomesca","Stone Camouflage":"mimetizzazione rocciosa","Corrode Metal":"corrodere il metallo","Intoxicating Touch":"tocco intossicante","Rake":"graffiare","Pike":"picca","Blinding Breath":"soffio accecante","Faultless Tracker":"segugio infallibile","Tunneler":"scavatore","Smother":"soffocare","Horrific Appearance":"aspetto orripilante","Death Glare":"sguardo mortale","Beaks":"becchi","Horn":"corno","Quarterstaff":"bastone ferrato","Heavy Crossbow":"balestra pesante","Hand Crossbow":"balestra a mano","Shock":"folgorazione","Hurl Flame":"scagliare fiamma","Unarmed Strike":"colpo senz'armi","Rejuvenation":"rinvigorimento","Regeneration":"rigenerazione","Claws":"artigli","Vampire Weaknesses":"debolezze del vampiro","Misty Escape":"fuga nella nebbia","Echolocation":"senso radar","Frost Breath":"soffio di gelo","Keen Sight and Smell":"vista e olfatto acuti","Flyby":"sfuggente","Blood Drain":"risucchio di sangue","Teleport":"teletrasporto","Sting":"pungiglione","Nightmare Haunting":"incubo persecutorio","Wing Attack":"attacco d'ala","Swallow":"inghiottire","Rotting Touch":"tocco di putrefazione","Talons":"artigli","Hooves":"zoccoli"}
names=collections.Counter(v['b'] for v in V)
al=sorted(set(base(e['n']) for e in E))
MAP={}
for n in al:
    b=OV.get(n) or (vote[n].most_common(1)[0][0] if n in vote else None);MAP[n]=b
miss=[(n,MAP[n]) for n in al if not MAP[n] or MAP[n] not in names]
OV.update({"Haste":"velocità","Animate Chains":"animare catene","Reactive":"reattiva","Draining Kiss":"bacio prosciugante","Shock":"folgore","Roar":"ruggito","Fetid Cloud":"nube fetida","Fire Aura":"aura di fuoco","Deadly Leap":"balzo letale","Whelm":"travolgere","Whirlwind":"turbine","Inscrutable":"imperscrutabile","Claw Attack":"attacco con gli artigli","Cast a Spell":"lanciare un incantesimo","Rotting Touch":"tocco putrescente","Rejuvenation":"ringiovanimento","Misty Escape":"fuga nella nebbia"})
MAP.update(OV)
SP={"Animal Messenger":"messaggero animale","Animate Dead":"animare morti","Banishment":"esilio","Barkskin":"pelle coriacea","Bestow Curse":"scagliare maledizione","Blight":"inaridire","Blur":"sfocatura","Calm Emotions":"calmare emozioni","Charm Person":"charme su persone","Cloudkill":"nube mortale","Cone of Cold":"cono di freddo","Conjure Elemental":"evoca elementale","Control Weather":"controllare tempo atmosferico","Cure Wounds":"cura ferite","Detect Evil and Good":"individuazione del bene e del male","Detect Thoughts":"individuazione dei pensieri","Disguise Self":"camuffare se stesso","Disintegrate":"disintegrazione","Dispel Evil and Good":"dissolvi il bene e il male","Dispel Magic":"dissolvi magie","Druidcraft":"artificio druidico","Enlarge/Reduce":"ingrandire/ridurre","Entangle":"intralciare","Faerie Fire":"luminescenza","Feather Fall":"caduta morbida","Flame Strike":"colpo infuocato","Geas":"costrizione","Goodberry":"bacche benefiche","Greater Restoration":"ristorare superiore","Guiding Bolt":"dardo tracciante","Harm":"ferire","Heat Metal":"riscaldare il metallo","Hold Monster":"blocca mostri","Hold Person":"blocca persone","Inflict Wounds":"infliggi ferite","Insect Plague":"piaga degli insetti","Legend Lore":"conoscenza delle leggende","Lesser Restoration":"ristorare inferiore","Locate Object":"localizza oggetto","Longstrider":"passo veloce","Mage Armor":"armatura magica","Mind Blank":"vuoto mentale","Misty Step":"passo velato","Nondetection":"anti-individuazione","Pass Without Trace":"passare senza tracce","Power Word Kill":"parola del potere uccidere","Power Word Stun":"parola del potere stordire","Protection from Poison":"protezione dal veleno","Raise Dead":"rianimare morti","Ray of Enfeeblement":"raggio di indebolimento","Remove Curse":"rimuovi maledizione","Shocking Grasp":"stretta folgorante","Spare the Dying":"salvare i morenti","Tongues":"linguaggi","True Seeing":"visione del vero","Vicious Mockery":"beffa crudele","Water Breathing":"respirare sott'acqua","Wind Walk":"camminare nel vento"}
low_=raw0=open(sys.argv[1]+'/SRD_CC_v5.1_IT/SRD_CC_v5.1_IT.txt',encoding='utf8').read().replace('’',"'").lower();flat=re.sub(r'\s+',' ',re.sub(r'-\n','',low_))
def spn(n):
    x=SP.get(n) or (N.get(n) or N.get(n.replace("'","’")) or {}).get('it');return (x or n).lower() if x else n
T_=json.load(open(QUI+'/testi_a_mano.json'))
DT={'acid':'acido','bludgeoning':'contundenti','cold':'freddo','fire':'fuoco','force':'forza','lightning':'fulmine','necrotic':'necrotici','piercing':'perforanti','poison':'veleno','psychic':'psichici','radiant':'radiosi','slashing':'taglienti','thunder':'tuono'}
AB6=['strength','dexterity','constitution','intelligence','wisdom','charisma'];A3={'str':'for','dex':'des','con':'cos','int':'int','wis':'sag','cha':'car'}
CO={'blinded':'accecato','charmed':'affascinato','deafened':'assordato','exhaustion':'indebolimento','frightened':'spaventato','grappled':'afferrato','incapacitated':'incapacitato','invisible':'invisibile','paralyzed':'paralizzato','petrified':'pietrificato','poisoned':'avvelenato','prone':'prono','restrained':'trattenuto','stunned':'stordito','unconscious':'privo di sensi'}
SKI={'acrobatics':'Acrobazia','animal-handling':'Addestrare Animali','arcana':'Arcano','athletics':'Atletica','deception':'Inganno','history':'Storia','insight':'Intuizione','intimidation':'Intimidire','investigation':'Indagare','medicine':'Medicina','nature':'Natura','perception':'Percezione','performance':'Intrattenere','persuasion':'Persuasione','religion':'Religione','sleight-of-hand':'Rapidità di Mano','stealth':'Furtività','survival':'Sopravvivenza'}
TY={'aberration':('Aberrazione',1),'beast':('Bestia',1),'celestial':('Celestiale',0),'construct':('Costrutto',0),'dragon':('Drago',0),'elemental':('Elementale',0),'fey':('Folletto',0),'fiend':('Immondo',0),'giant':('Gigante',0),'humanoid':('Umanoide',0),'monstrosity':('Mostruosità',1),'ooze':('Melma',1),'plant':('Vegetale',0),'undead':('Non morto',0)}
SZ={'Tiny':('Minuscolo','Minuscola'),'Small':('Piccolo','Piccola'),'Medium':('Medio','Media'),'Large':('Grande','Grande'),'Huge':('Enorme','Enorme'),'Gargantuan':('Mastodontico','Mastodontica')}
def mt(ft):
    x=float(ft)*.3;return ('%g'%round(x,1)).replace('.',',')
def spd(s):
    W={'walk':'','burrow':'scavare ','climb':'scalare ','fly':'volare ','swim':'nuotare '};o=[]
    for k in('walk','burrow','climb','fly','swim'):
        if k in s:o.append(W[k]+mt(re.search(r'\d+',s[k])[0])+' m')
    return ', '.join(o)+(' (fluttuare)' if s.get('hover') else '')
def dmgL(l):
    o=[]
    for x in l or []:
        x=TR(x)
        for a,b in DT.items():x=re.sub(r'\b'+a+r'\b',b,x)
        x=re.sub(r'contundenti, perforanti,? and taglienti from nonmagical attacks \(from stoneskin\)','contundenti, perforanti e taglienti da attacchi non magici (pelle di pietra)',x)
        o.append(x)
    return '; '.join(o)
def TR(x):
    x=x.lower()
    for a,b in [('bludgeoning, piercing and slashing from nonmagical attacks (from stoneskin)','contundenti, perforanti e taglienti da attacchi non magici (pelle di pietra)'),("bludgeoning, piercing, and slashing from nonmagical weapons that aren't adamantine",'contundenti, perforanti e taglienti da attacchi non magici che non siano di adamantio'),("bludgeoning, piercing, and slashing from nonmagical weapons that aren't silvered",'contundenti, perforanti e taglienti da attacchi non magici che non siano argentati'),("bludgeoning, piercing, and slashing damage from nonmagic weapons that aren't silvered",'contundenti, perforanti e taglienti da attacchi non magici che non siano argentati'),("bludgeoning, piercing, and slashing damage from nonmagical weapons that aren't silvered",'contundenti, perforanti e taglienti da attacchi non magici che non siano argentati'),("piercing and slashing from nonmagical weapons that aren't adamantine",'perforanti e taglienti da attacchi non magici che non siano di adamantio'),('bludgeoning, piercing, and slashing from nonmagical weapons (from stoneskin)','contundenti, perforanti e taglienti da attacchi non magici (pelle di pietra)'),('bludgeoning, piercing, and slashing from nonmagical weapons','contundenti, perforanti e taglienti da attacchi non magici'),('piercing from magic weapons wielded by good creatures','perforanti da armi magiche impugnate da creature buone'),('damage from spells','danni degli incantesimi')]:x=x.replace(a,b)
    return x
def sens(s):
    W={'blindsight':'vista cieca','darkvision':'scurovisione','tremorsense':'percezione tellurica','truesight':'vista pura'};o=[]
    for k,t in W.items():
        if k in s:o.append(t+' '+mt(re.search(r'\d+',s[k])[0])+' m')
    o.append('Percezione passiva %d'%s['passive_perception']);return ', '.join(o)
def alli(a):
    if a in('unaligned',):return 'senza allineamento'
    if 'any' in a:return {'any alignment':'qualsiasi allineamento','any non-good alignment':'qualsiasi allineamento non buono','any non-lawful alignment':'qualsiasi allineamento non legale','any chaotic alignment':'qualsiasi allineamento caotico','any evil alignment':'qualsiasi allineamento malvagio'}.get(a,'qualsiasi allineamento')
    return ' '.join({'lawful':'legale','chaotic':'caotico','neutral':'neutrale','good':'buono','evil':'malvagio'}.get(w,w) for w in a.split() if w in('lawful','chaotic','neutral','good','evil'))
def usage(e):
    u=e['a'].get('usage') or {};t=u.get('type')
    if t=='recharge on roll':return 'ricarica %d-6'%u['min_value'] if u['min_value']<6 else 'ricarica 6'
    if t=='per day':return '%d/giorno'%u['times']
    if t and 'recharge after rest' in t:return 'ricarica con un riposo'
    m=re.search(r'\((?:Costs (\d) Actions|(Recharge)[^)]*?(\d)[^)]*|(\d)/Day)\)',e['n'])
    if m:return 'costa %s azioni'%m[1] if m[1] else 'ricarica %s-6'%m[3] if m[2] and m[3]!='6' else 'ricarica 6' if m[2] else '%s/giorno'%m[4]
    return ''
def sents(t):return [x for x in re.split(r'(?<=[.!?])\s*(?=[A-ZÈÀ«"])',t) if x.strip()]
REP=collections.defaultdict(list)
def testo(e):
    n=base(e['n']);k=e['m']+'|'+e['n']
    if k in T_:return T_[k]
    if '*|'+e['n'] in T_:return T_['*|'+e['n']]
    ns=nouns(IT[e['m']]);c=[v for v in V if v['b']==MAP[n] and v['s']==e['s']]
    c1=[v for v in c if ns[0] in v['l']] or [v for v in c if re.search(r'\b'+re.escape(ns[1]),v['l'])]
    atk=re.match('(Melee|Ranged)',e['d'])
    if atk:
        hb=re.search(r'\+(\d+) to hit',e['d']);c=[v for v in c if hb and ('+'+hb[1]+' al') in v['t']];c1=c
    c=c1 or c
    if not c:
        if not (atk and re.search(r'\) \w+ damage\.$',e['d'])):REP['senza'].append(k)
        return None
    en=e['d'];ens=len(sents(en));best=None
    for v in c:
        t=re.sub(r'([a-zà-ù)])\.([A-ZÈÀ])',r'\1. \2',v['t'].replace('Colpito:','Colpito:')).strip();s=sents(t)
        # le colonne a volte lasciano in coda un pezzo di altro: si tengono tante frasi quante ne ha l'originale
        r=len(t)/max(1,len(en));p=(0 if .55<r<1.75 else 1,abs(len(s)-ens),abs(r-1.1))
        if best is None or p<best[0]:best=(p,t,s)
    p,t,s=best
    if p[0] and len(s)>ens:
        t2=' '.join(s[:ens]);
        if .5<len(t2)/len(en)<1.8:t=t2;p=(0,)
    if p[0] or not re.search(r'[.!?)]$',t):REP['dubbi'].append((k,round(len(t)/len(en),2),t[:90]))
    if p[0]:return None
    return t
def cap(x):return x[:1].upper()+x[1:]
def nome(e):
    n=base(e['n']);x=MAP[n] or n
    suf=re.search(r'\((.*(?:Form|Only).*)\)',e['n']);return cap(x)
OUT=[]
for m in M:
    if m['name'] in('Vampire, Bat Form','Vampire, Mist Form'):continue
    ty=m['type'];sw=ty.startswith('swarm');t0='beast' if sw else ty;tn,fem=TY[t0];
    o=dict(n=IT[m['name']][:1]+IT[m['name']][1:].lower(),i=('Sciame '+SZ[m['size']][0]+' di bestie' if sw else tn+' '+SZ[m['size']][fem])+', '+alli(m['alignment']),gs=m['challenge_rating'],ca=m['armor_class'][0]['value'],pf=m['hit_points'],dv=m['hit_points_roll'],v=spd(m['speed']),c=[m[a] for a in AB6],pe=m['xp'])
    ts={A3[p['proficiency']['index'][-3:]]:p['value'] for p in m['proficiencies'] if p['proficiency']['index'].startswith('saving')};ab=[SKI[p['proficiency']['index'][6:]]+' %+d'%p['value'] for p in m['proficiencies'] if p['proficiency']['index'].startswith('skill')]
    if ts:o['ts']=ts
    if ab:o['ab']=', '.join(ab)
    for k,s in(('res','damage_resistances'),('imm','damage_immunities'),('vul','damage_vulnerabilities')):
        if m[s]:o[k]=dmgL(m[s])
    if m['condition_immunities']:o['cim']=', '.join(CO[c['index']] for c in m['condition_immunities'])
    o['se']=sens(m['senses'])
    az=[];ix={}
    for e in E:
        if e['m']!=m['name'] or e['k']!='az':continue
        a=e['a'];d=e['d'];nm=nome(e)
        if a['name'].startswith('Multiattack'):
            t=testo(e)
            if t:o['mu']=t
            seq=[]
            def add(x,k):
                if x.get('action_name') and str(x.get('count')).isdigit():k.append([x['action_name'],int(x['count'])])
            k=[]
            for x in a.get('actions') or []:add(x,k)
            for x in ((a.get('action_options') or {}).get('from') or {}).get('options') or []:
                k2=[]
                for y in x.get('items') or [x]:add(y,k2)
                if k2 and not k:k=k2
            o['_mm']=k;continue
        if a['name']=='Breath Weapons':
            for sub in re.split(r'\n',d)[1:]:
                sm=re.match(r'([A-Z][a-z]+ Breath)\. (.*)',sub)
                if not sm:continue
                e2=dict(e,n=sm[1],d=sm[2],s=sig(sm[2]));dc=re.search(r'DC (\d+) (\w+)',sm[2]);dm=re.search(r'\d+ \((\d+d\d+)\) (\w+) damage',sm[2])
                y=dict(n=cap(MAP.get(sm[1]) or {'Acid Breath':'soffio di acido','Slowing Breath':'soffio rallentante','Fire Breath':'soffio di fuoco','Sleep Breath':'soffio di sonno','Lightning Breath':'soffio di fulmini','Repulsion Breath':'soffio repulsivo','Weakening Breath':'soffio indebolente','Cold Breath':'soffio di freddo','Paralyzing Breath':'soffio paralizzante'}[sm[1]]),k='s',u='ricarica 5-6')
                MAP.setdefault(sm[1],y['n'].lower())
                if dc:y['dc']=[A3[dc[2][:3].lower()],int(dc[1]),1 if 'half' in sm[2] else 0]
                if dm:y['d']=[[dm[1],DT[dm[2]]]]
                t=testo(e2);
                if t:y['t']=t
                az.append(y)
            continue
        y=dict(n=nm);u=usage(e)
        if u:y['u']=u
        dl=[]
        for x in a.get('damage') or []:
            if x.get('damage_dice'):dl.append([x['damage_dice'].replace(' ',''),DT[x['damage_type']['index']]])
            elif x.get('from'):# una mano o due: si tiene la prima
                f=x['from']['options'][0]
                if f.get('damage_dice'):dl.append([f['damage_dice'].replace(' ',''),DT[f['damage_type']['index']]])
        am=re.match(r'(Melee or Ranged|Melee|Ranged) (Weapon|Spell) Attack',d)
        if am:
            y['k']={'Melee':1,'Ranged':2}.get(am[1],3);b=re.search(r'\+(\d+) to hit',d);y['b']=int(b[1]) if b else a.get('attack_bonus',0)
            rc=re.search(r'reach (\d+)',d);rg=re.search(r'range (\d+)(?:/(\d+))?',d);y['p']=' o '.join(x for x in[('portata '+mt(rc[1])+' m') if rc else '',('gittata '+mt(rg[1])+('/'+mt(rg[2]) if rg[2] else '')+' m') if rg else ''] if x)
            if not dl:
                for x in re.findall(r'\((\d+d\d+(?: ?[+-] ?\d+)?)\) (\w+) damage',d)[:2]:
                    if x[1] in DT:dl.append([x[0].replace(' ',''),DT[x[1]]])
                f=re.search(r'Hit: (\d+) (\w+) damage',d)
                if not dl and f and f[2] in DT:dl.append([f[1],DT[f[2]]])
            # i danni che dipendono da un tiro salvezza non si sommano al colpo
            sv=re.search(r'DC (\d+) (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) saving throw',d)
            if sv:
                y['dc']=[A3[sv[2][:3].lower()],int(sv[1]),1 if 'half as much' in d else 0];tail=d[sv.start():];keep=[]
                for x in dl:
                    core=x[0].split('+')[0].split('-')[0]
                    if ('('+core) in tail.replace(' ','') and ('('+core) not in d[:sv.start()].replace(' ',''):y.setdefault('dd',[]).append(x)
                    else:keep.append(x)
                dl=keep
            t=testo(e)
            if t:
                h=re.split(r'Colpito:\s*',t,maxsplit=1);t=h[1] if len(h)>1 else ''
                t=re.sub(r"^[\d]+ ?(?:\([^)]*\))? danni [a-zà-ù' ]+?(?=(?: o |, o | più |[.,]))",'',t,count=1);q=re.match(r"^ (?:più|e) \d+ ?\([^)]*\) danni [a-zà-ù' ]+?(?=[.,])",t);t=t[q.end():] if q else t
                t=t.strip(' .,');
                if len(t)>14:y['t']=cap(t)+('' if re.search(r'[.!?)]$',t) else '.')
        else:
            y['k']='s'
            if a.get('dc'):y['dc']=[A3[a['dc']['dc_type']['index']],a['dc']['dc_value'],1 if a['dc'].get('success_type')=='half' or re.search('half (as much|the|damage)|only half',d) else 0]
            t=testo(e)
            if t:y['t']=t
            if not dl and a.get('dc'):
                x=re.search(r'\((\d+d\d+(?: ?[+-] ?\d+)?)\) (\w+) damage',d)
                if x and x[2] in DT:dl=[[x[1].replace(' ',''),DT[x[2]]]]
            if not a.get('dc'):dl=[]
        if dl:y['d']=dl
        ix[a['name']]=len(az);az.append(y)
    o['az']=az
    mm=[[next(i for k,i in ix.items() if k==x or base(k)==base(x)),c] for x,c in o.pop('_mm',[]) if any(k==x or base(k)==base(x) for k in ix)]
    # due multiattacchi che la base dati conta male rispetto al testo ufficiale
    mm={'Veterano':[[0,2],[1,1]],'Testuggine dragona':[[0,1],[1,2]]}.get(o['n'],mm)
    if mm:o['mm']=mm
    for kk,k in(('tr','tr'),('re','re'),('le','le')):
        l=[]
        for e in E:
            if e['m']!=m['name'] or e['k']!=kk:continue
            sc=e['a'].get('spellcasting')
            if sc:
                by=collections.OrderedDict()
                for s in sc['spells']:
                    u=s.get('usage') or {};g='A volontà' if u.get('type')=='at will' else '%s/giorno'%u['times'] if u.get('type')=='per day' else ('Trucchetti' if s['level']==0 else '%d° livello (%s slot)'%(s['level'],(sc.get('slots') or {}).get(str(s['level']),'?')) if sc.get('slots') else 'A volontà');by.setdefault(g,[]).append(spn(s['name']))
                l.append(['Incantesimi innati' if 'Innate' in e['n'] else 'Incantesimi',('CD %s'%sc['dc'] if sc.get('dc') else '')+(', %+d per colpire'%sc['modifier'] if sc.get('modifier') else '')+'. '+'. '.join(g+': '+', '.join(x) for g,x in by.items())+'.']);continue
            t=testo(e);u=usage(e);l.append([nome(e)+(' ('+u+')' if u else '')]+([t] if t else []))
        if l:o[k]=l
    OUT.append(o)
OUT.sort(key=lambda o:o['n'].lower())
print(len(OUT),'mostri');print('senza testo',REP['senza']);print('dubbi',len(REP['dubbi']))
for d in REP['dubbi']:print('  ',d)
print('incantesimi non trovati nel testo',[ (k,v) for k,v in SP.items() if v not in flat])
print('inglese rimasto',sorted(set(w for o in OUT for w in re.findall(r"\b(?:the|from|with|nonmagical|damage|and)\b[^.;]{0,30}",json.dumps(o,ensure_ascii=False))))[:20])
# la misura di un mostro per grado di sfida (mediane), per improvvisarne uno credibile: [grado, PF, CA, bonus, danni a round, attacchi, CD]
def media(d):
    m=re.match(r'(\d+)d(\d+)([+-]\d+)?$',d);return int(m[1])*(int(m[2])+1)/2+int(m[3] or 0) if m else float(d)
def colpo(a):return sum(media(x[0]) for x in a.get('d') or [])+.5*sum(media(x[0]) for x in a.get('dd') or [])
def dpr(o):
    az=[a for a in o['az'] if a['k']!='s'];mm=[(o['az'][i],c) for i,c in o.get('mm') or [] if o['az'][i]['k']!='s']
    return max([sum(colpo(a)*c for a,c in mm)]+[colpo(a) for a in az]+[0]),max([sum(c for a,c in mm)]+[1])
def med(l):l=sorted(l);n=len(l);return (l[n//2]+l[(n-1)//2])/2 if n else 0
MED=[];gg=sorted(set(o['gs'] for o in OUT if o['gs']<=13))
for g in gg:
    l=[o for o in OUT if o['gs']==g and not o['i'].startswith('Sciame')];w=[(o,)+dpr(o) for o in l];w=[x for x in w if x[1]>0]
    b=[max(a['b'] for a in o['az'] if a['k']!='s') for o in l if any(a['k']!='s' for a in o['az'])];cd=[a['dc'][1] for o in l for a in o['az'] if a.get('dc')]
    MED.append([g,med([o['pf'] for o in l]),med([o['ca'] for o in l]),med(b),med([x[1] for x in w]),med([x[2] for x in w]),med(cd) or 0])
for i in range(1,len(MED)):MED[i]=[MED[i][0]]+[max(MED[i-1][j],round(MED[i][j])) for j in range(1,7)]
print(MED)
out='{"med":'+json.dumps(MED,separators=(',',':'))+',"m":'+json.dumps(OUT,ensure_ascii=False,separators=(',',':'))+'}\n';open(QUI+'/../sito/bestiario.json','w',encoding='utf8').write(out)
import gzip;print(len(out)//1024,'KB',len(gzip.compress(out.encode()))//1024,'KB compressi')
