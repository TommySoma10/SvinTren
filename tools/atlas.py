"""Dai dati grezzi alle mappe di gioco: city/atlas.js e un file per città in city/suolo (strade minori, campi, ferrovie da dipingere sul terreno). python tools/atlas.py cartella [id…]
Griglia di 8 m di gioco: tipo di suolo e quota. Strade vere semplificate, quartieri, acque, monumenti alle coordinate reali."""
import sys,os,json,math,subprocess,base64,re,numpy as np
from PIL import Image,ImageDraw
from scipy import ndimage as nd
from shapely.geometry import LineString,MultiLineString,Point,box
from shapely.ops import linemerge,unary_union
from concurrent.futures import ProcessPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));D=sys.argv[1];C=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require('{here}/cities.js')))"]));P=json.load(open(D+'/places.json'))
WX,WY,GS=900,645,8;EX,EY=WX*1.4,WY*1.4*1.12;BIG=1.25;TW,TH=math.ceil(EX*2/GS)+1,math.ceil(EY*2/GS)+1;SS=4
# Coordinate che Nominatim non ha trovato con quel nome
FIX={'zurigo/Opera':(47.3650,8.5465),'napoli/Museo di Capodimonte':(40.8671,14.2505),'barcellona/Camp Nou':(41.3809,2.1228),'tokyo/Meiji':(35.6764,139.6993),'pechino/Tempio del Cielo':(39.8822,116.4066),'tunisi/Porta di Francia':(36.7991,10.1752),'tunisi/Orologio':(36.8003,10.1868),'taipei/Grand Hotel':(25.0794,121.5262),'bangkok/Stadio Nazionale':(13.7466,100.5247),'genova/Boccadasse':(44.3895,8.9731),'torino/Lingotto':(45.0312,7.6648),'messina/Duomo di Messina':(38.1927,15.5545),'messina/Torre Faro':(38.2653,15.6512),'messina/Cristo Re':(38.1948,15.5488),'milano/San Siro':(45.4781,9.1240),'bologna/Fiera':(44.5110,11.3625),'palermo/Stadio Barbera':(38.1528,13.3422),'trieste/Faro della Vittoria':(45.6757,13.7571),'trieste/Stadio Rocco':(45.6228,13.7920),'madrid/Bernabéu':(40.4531,-3.6883),'lisbona/Cristo Rei':(38.6785,-9.1713),'berlino/Oberbaumbrücke':(52.5019,13.4457),'berlino/Charlottenburg':(52.5209,13.2957),'vienna/Belvedere':(48.1915,16.3809),'vienna/Donauturm':(48.2403,16.4101),'praga/Orologio Astronomico':(50.0870,14.4207),'bruxelles/Cinquantenario':(50.8405,4.3934),'bruxelles/Basilica di Koekelberg':(50.8667,4.3172),'stoccolma/Avicii Arena':(59.2935,18.0835),'oslo/Ullevaal':(59.9488,10.7341),'atene/Licabetto':(37.9819,23.7431),'atene/Parlamento':(37.9753,23.7369),'edimburgo/Murrayfield':(55.9422,-3.2409),'tokyo/Municipio':(35.6896,139.6917),
'osaka/Umeda Sky':(34.7053,135.4903),'osaka/Osaka':(34.7025,135.4959),"hongkong/Torre dell'Orologio":(22.2937,114.1695),'singapore/Moschea del Sultano':(1.3022,103.8590),'singapore/Stadio Nazionale':(1.3044,103.8743),'bangkok/Grande Palazzo':(13.7500,100.4914),'bangkok/Wat Arun':(13.7437,100.4889),'mumbai/Marine Drive':(18.9430,72.8230),'delhi/India Gate':(28.6129,77.2295),'dubai/Dubai Frame':(25.2355,55.3003),'dubai/Forte Al Fahidi':(25.2633,55.2972),'giacarta/Monumento Nazionale':(-6.1754,106.8272),'giacarta/Kota Tua':(-6.1352,106.8133),'manila/Parco Rizal':(14.5826,120.9787),'manila/Stadio Rizal':(14.5631,120.9920),'manila/Tutuban':(14.6118,120.9730),'kualalumpur/Torre KL':(3.1528,101.7038),'kualalumpur/Thean Hou':(3.1219,101.6877),'cairo/Stadio Al Ahly':(30.0453,31.2217),'lagos/Ponte di Lekki':(6.4497,3.4543),'lagos/Freedom Park':(6.4493,3.3966),'nairobi/Uhuru Park':(-1.2899,36.8172),'marrakech/Jemaa el-Fna':(31.6258,-7.9891),'marrakech/Koutoubia':(31.6241,-7.9937),'marrakech/Giardino Majorelle':(31.6417,-8.0030),'marrakech/Menara':(31.6133,-8.0217),'newyork/Empire State':(40.7484,-73.9857),'newyork/Statua della Libertà':(40.6892,-74.0445),'newyork/Ponte di Brooklyn':(40.7061,-73.9969),'newyork/Grand Central':(40.7527,-73.9772),'newyork/Chrysler':(40.7516,-73.9755),'newyork/Metropolitan Museum':(40.7794,-73.9632),'sanfrancisco/Golden Gate':(37.8075,-122.4745),'sanfrancisco/Transamerica':(37.7952,-122.4028),'sanfrancisco/Oracle Park':(37.7786,-122.3893),'sanfrancisco/Municipio':(37.7793,-122.4193),'losangeles/Osservatorio Griffith':(34.1184,-118.3004),'losangeles/Hollywood':(34.1341,-118.3215),'losangeles/Walt Disney Hall':(34.0553,-118.2498),'losangeles/Dodger Stadium':(34.0739,-118.2400),'losangeles/Union Station':(34.0562,-118.2365),'losangeles/Municipio':(34.0537,-118.2427),'losangeles/LACMA':(34.0639,-118.3592),'chicago/Willis Tower':(41.8789,-87.6359),'chicago/Millennium Park':(41.8826,-87.6226),'chicago/Navy Pier':(41.8917,-87.6043),'chicago/Wrigley Field':(41.9484,-87.6553),'chicago/Hancock Center':(41.8988,-87.6229),'chicago/Water Tower':(41.8972,-87.6244),'chicago/Soldier Field':(41.8623,-87.6167),'toronto/CN Tower':(43.6426,-79.3871),'toronto/Casa Loma':(43.6780,-79.4094),'toronto/Rogers Centre':(43.6414,-79.3894),'toronto/Parlamento':(43.6623,-79.3917),'montreal/Notre-Dame':(45.5045,-73.5561),'montreal/Mont Royal':(45.5048,-73.5874),'montreal/Stadio Olimpico':(45.5579,-73.5515),'montreal/Oratorio':(45.4920,-73.6183),'montreal/Gare Centrale':(45.4998,-73.5662),"messico/Angelo dell'Indipendenza":(19.4270,-99.1677),'messico/Chapultepec':(19.4204,-99.1819),'messico/Monumento alla Rivoluzione':(19.4362,-99.1546),'messico/Buenavista':(19.4468,-99.1526),'avana/Piazza della Rivoluzione':(23.1228,-82.3865),'avana/Cattedrale':(23.1413,-82.3519),'avana/Stazione':(23.1285,-82.3550),'avana/Università':(23.1367,-82.3820),'rio/Pan di Zucchero':(-22.9492,-43.1545),'rio/Teatro Municipale':(-22.9090,-43.1765),'rio/Central do Brasil':(-22.9039,-43.1910),'rio/Museo del Domani':(-22.8944,-43.1795),'sanpaolo/Cattedrale Sé':(-23.5513,-46.6343),'sanpaolo/Edifício Itália':(-23.5453,-46.6436),'sanpaolo/Estação da Luz':(-23.5346,-46.6353),'buenosaires/Teatro Colón':(-34.6011,-58.3831),'buenosaires/La Bombonera':(-34.6356,-58.3648),'buenosaires/Congresso':(-34.6098,-58.3926),'buenosaires/Planetario':(-34.5697,-58.4117),'vancouver/Canada Place':(49.2888,-123.1111),'vancouver/Stanley Park':(49.3017,-123.1417),'vancouver/Ponte Lions Gate':(49.3153,-123.1383),'vancouver/BC Place':(49.2768,-123.1120),'vancouver/Granville Island':(49.2712,-123.1340),'sydney/Luna Park':(-33.8477,151.2097),'sydney/Central':(-33.8832,151.2070),'sydney/St Mary':(-33.8711,151.2133),'sydney/SCG':(-33.8917,151.2247),'auckland/Sky Tower':(-36.8485,174.7622),'auckland/Museo di Auckland':(-36.8604,174.7777),'auckland/Mount Eden':(-36.8770,174.7640),'auckland/Britomart':(-36.8442,174.7680),'auckland/Ferry Building':(-36.8427,174.7669),'auckland/Ponte del porto':(-36.8296,174.7465)}
latin=lambda s:s and not re.search(r'[^\u0000-\u024F\u1E00-\u1EFF\u2010-\u2019]',s)
GRE=dict(zip('αβγδεζηθικλμνξοπρστυφχψωςάέήίόύώϊϋΐΰ',['a','v','g','d','e','z','i','th','i','k','l','m','n','x','o','p','r','s','t','y','f','ch','ps','o','s','a','e','i','i','o','y','o','i','y','i','y']))
def greek(s):
    if not s or not re.search('[α-ω]',s):return s
    s=s.replace('ου','ou').replace('Ου','Ou').replace('μπ','b').replace('Μπ','B');return ' '.join(w[:1].upper()+w[1:] for w in ''.join(GRE.get(c,GRE.get(c.lower(),c).capitalize() if c.lower() in GRE else c) for c in s).split())
def name(o):
    if o.get('n'):o['n']=greek(o['n'])
    for k in('it','n','en','fr'):
        if latin(o.get(k)):return re.split(r' / | - |;| \(',o[k])[0].strip()
# Il disegno del suolo: copertura (campi, spiagge, abitato, industria, prati) e strade minori diradate, più le ferrovie
def detail(k,R,pj,lines,fill,fr,gr,CL):
    dn=lambda l:fill(l).reshape(TH,SS,TW,SS).mean((1,3))>.5
    U=R['use'];cl=lambda *c:[o for o in U+R['cover'] if o['c'] in c]
    q=2;RW,RH=int(EX*2/q)+1,int(EY*2/q)+1;tr=lambda v:((v[0]+EX)/q,(v[1]+EY)/q)
    den=Image.new('L',(TW,TH));dd=ImageDraw.Draw(den);L=[];B=box(-EX,-EY,EX,EY)
    for o in R['road']:
        if o.get('tun'):continue
        rail=o['s']=='rail';c=5 if rail else CL.get(o['c'],0) if o['c'] in CL else -1
        for l in lines(o):
            if len(l)<2:continue
            g=LineString([pj(v) for v in l]).intersection(B)
            for g in ([g] if g.geom_type=='LineString' else getattr(g,'geoms',[])):
                if g.geom_type!='LineString' or g.length<3:continue
                L.append((c,(o.get('n') or ''),g))
                if not rail:dd.line([((x+EX)/GS,(y+EY)/GS) for x,y in g.coords],fill=255)
    urb=nd.uniform_filter((np.asarray(den)>0).astype('f4'),7)>.22
    cov=np.zeros((TH,TW),'u1');cov[dn(cl('grassland','meadow','grass','scrub','heath','allotments'))]=1;cov[dn(cl('farmland','farmyard','orchard','vineyard'))]=2;cov[urb|dn(cl('residential','commercial','retail','education','university','school','hospital'))]=4;cov[dn(cl('industrial','port','railway','military','airfield'))]=5;cov[dn(cl('beach','sand'))]=3;cov[dn(cl('wetland'))]=6;cov[gr]=7;cov[fr]=0
    cov=nd.generic_filter(cov,lambda v:np.bincount(v.astype(int)).argmax(),3,mode='nearest').astype('u1');cov[fr]=0
    # ricuce per nome, poi tiene una strada solo se passa dove non ce n'è già un'altra vicina
    G={}
    for c,n,g in L:G.setdefault((c,n) if n else (c,id(g)),[]).append(g)
    S=[]
    for (c,n),gs in G.items():
        m=unary_union(gs);m=m if m.geom_type=='LineString' else linemerge(m)
        S+=[(c,g) for g in ([m] if m.geom_type=='LineString' else getattr(m,'geoms',[])) if g.geom_type=='LineString' and g.length>(10 if c>0 else 13)]
    S.sort(key=lambda v:(-v[0],-v[1].length));near=np.zeros((RH,RW),bool);out=[];tot=0
    for c,g in S:
        n=max(2,int(g.length/3));P=[g.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)];ij=[(min(RH-1,max(0,int(b))),min(RW-1,max(0,int(a)))) for a,b in map(tr,P)]
        if sum(near[i] for i in ij)>.72*len(ij):continue
        R_=(3 if c==5 else 4 if c>0 else 3)
        for i,j in ij:near[max(0,i-R_):i+R_+1,max(0,j-R_):j+R_+1]=True
        pt=[(round(x+EX),round(y+EY)) for x,y in g.simplify(1.1).coords];pt=[v for i,v in enumerate(pt) if not i or v!=pt[i-1]]
        if len(pt)<2:continue
        b=bytearray([c+1]);b+=pt[0][0].to_bytes(2,'little')+pt[0][1].to_bytes(2,'little');x,y=pt[0];d=[]
        for X,Y in pt[1:]:
            s=max(1,math.ceil(max(abs(X-x),abs(Y-y))/127));x0,y0=x,y
            for i in range(1,s+1):
                a,e=round(x0+(X-x0)*i/s),round(y0+(Y-y0)*i/s);d+=[(a-x)&255,(e-y)&255];x,y=a,e
        if len(d)//2>65535:continue
        b+=(len(d)//2).to_bytes(2,'little')+bytes(d);out.append(bytes(b));tot+=len(b)
        if tot>76000:break
    f=cov.ravel();rl=bytearray();i=0
    while i<len(f):
        j=i
        while j<len(f) and f[j]==f[i] and j-i<31:j+=1
        rl.append(int(f[i])<<5|(j-i));i=j
    os.makedirs(here+'/../city/suolo',exist_ok=True)
    open(f'{here}/../city/suolo/{k}.js','w').write(f"// Suolo di {k}, generato da tools/atlas.py. Dati © OpenStreetMap contributors (ODbL), via Overture Maps\nSuolo.dato({json.dumps(k)},{json.dumps(base64.b64encode(bytes(rl)).decode())},{json.dumps(base64.b64encode(b''.join(out)).decode())});\n")
def city(k):
    la,lo,km,poi=C[k];km=round(km*BIG,3);sc=WX/(km*1000);kx=111320*math.cos(math.radians(la))*sc;ky=110600*sc;pj=lambda q:((q[0]-lo)*kx,-(q[1]-la)*ky);R=json.load(open(f'{D}/{k}.json'));px=lambda q:((q[0]+EX)/GS*SS,(q[1]+EY)/GS*SS)
    def polys(o):
        if o['g']=='Polygon':yield o['x']
        elif o['g']=='MultiPolygon':yield from o['x']
        elif o['g']=='GeometryCollection':
            for c in o['x']:
                if c and c[0] and isinstance(c[0][0],(list,tuple)) and isinstance(c[0][0][0],(list,tuple)):yield c
    def lines(o):
        if o['g']=='LineString':yield o['x']
        elif o['g']=='MultiLineString':yield from o['x']
    def fill(l):
        a=np.zeros((TH*SS,TW*SS),bool)
        for o in l:
            for p in polys(o):
                im=Image.new('1',(TW*SS,TH*SS));d=ImageDraw.Draw(im)
                if not p:continue
                for i,ring in enumerate(p):
                    pts=[px(pj(q)) for q in ring]
                    if len(pts)>2:d.polygon(pts,fill=0 if i else 1)
                a|=np.asarray(im)
        return a
    w=R['water'];wet=fill([o for o in w if o['c'] not in('dock',) or True]);im=Image.new('1',(TW*SS,TH*SS));d=ImageDraw.Draw(im)
    wd=max(13,min(22,60*sc))
    BUR={'milano':['Olona','Seveso','Lambro Meridionale'],'bruxelles':None,'atene':None,'londra':['River Fleet'],'palermo':['Papireto','Kemonia'],'nairobi':[]}.get(k,[])  # fiumi interrati
    if BUR is None:w=R['water']=[o for o in w if o['c']!='river']
    else:w=R['water']=[o for o in w if o['n'] not in BUR]
    LR={}
    for o in w:
        if o['c']=='river' and o['n']:LR[o['n']]=LR.get(o['n'],0)+sum(LineString([pj(q) for q in l]).length for l in lines(o) if len(l)>1)
    for o in w:
        if o['c']=='river' and o['n'] and LR[o['n']]>500:
            for l in lines(o):
                if len(l)>1:d.line([px(pj(q)) for q in l],fill=1,width=int(wd/GS*SS),joint='curve')
    riv=np.asarray(im);wide=nd.binary_opening(wet,np.ones((3,3)),iterations=2 if k not in('venezia','amsterdam') else 1);wet=wide|riv
    fr=wet.reshape(TH,SS,TW,SS).mean((1,3))>.5
    def clean(m,n):
        l,c=nd.label(m);s=nd.sum(m,l,range(1,c+1));return m&~np.isin(l,[i+1 for i,v in enumerate(s) if v<n])
    fr=clean(fr,9);fr=~clean(~fr,8)
    GREEN=('park','forest','cemetery','nature_reserve','national_park','golf_course','garden','zoo','botanical_garden','wood');gr=fill([o for o in R['use']+R['cover'] if o['c'] in GREEN or o['s']=='forest']).reshape(TH,SS,TW,SS).mean((1,3))>.5;gr=clean(gr,10)&~fr
    # quota
    z=np.load(f'{D}/{k}.dem.npz');a=z['a'];x0,y0,zz=z['o'];n=2**int(zz);gx=(-EX+np.arange(TW)*GS)/kx+lo;gy=la-(-EY+np.arange(TH)*GS)/ky;U=((gx+180)/360*n-x0)*256;V=((1-np.arcsinh(np.tan(np.radians(gy)))/math.pi)/2*n-y0)*256
    e=nd.map_coordinates(nd.gaussian_filter(a,max(1,GS/sc/38*.35)),np.meshgrid(V,U,indexing='ij'),order=1,mode='nearest');sea=any(o['s']=='ocean' for o in w)
    base=0 if sea else np.percentile(e[fr],20) if fr.sum()>40 else np.percentile(e,4)
    x=np.maximum(0,(e-base-1))*sc*1.25;x=nd.gaussian_filter(x,1.1);h=x*x/(x+9)*1.05;h=np.where(h>70,70+(h-70)*.45,h)
    far=nd.distance_transform_edt(~fr);h=h*np.minimum(1,.25+far/5);H=np.clip(np.round(h[::3,::3]*2),0,255).astype('u1')
    t=np.where(fr,2,np.where(gr,1,0));hh=nd.zoom(H/2.,(TH/H.shape[0],TW/H.shape[1]),order=1)
    t=np.where((t!=2)&(hh>34)&(nd.gaussian_filter(e-base,1)>430),3,np.where((t==0)&(hh>14),4,t))
    # compressione a corse
    f=t.ravel();out=bytearray();i=0
    while i<len(f):
        j=i
        while j<len(f) and f[j]==f[i] and j-i<31:j+=1
        out.append(int(f[i])<<5|(j-i));i=j
    # strade vere: si uniscono per nome, le doppie carreggiate diventano una
    B=box(-WX+6,-WY+6,WX-6,WY-6);G={};CL={'motorway':4,'trunk':3,'primary':2,'secondary':1,'tertiary':0}
    MAIN=('motorway','trunk','primary','secondary','tertiary')
    for o in R['road']:
        if o.get('tun') or o['s']=='rail' or o['c'] not in MAIN and k!='venezia':continue
        nm=name(o) or ('Autostrada' if o['c']=='motorway' else None)
        if not nm:continue
        for l in lines(o):
            if len(l)>1:G.setdefault(nm,[]).append((CL.get(o['c'],0),LineString([pj(q) for q in l]).intersection(B)))
    cand=[];seen=[]
    for nm,l in G.items():
        gs=[g for _,g in l if not g.is_empty];
        if not gs:continue
        c=max(set(q for q,_ in l),key=lambda v:sum(g.length for q,g in l if q==v));u=unary_union(gs);m=linemerge(u) if u.geom_type!='LineString' else u;ls=[m] if m.geom_type=='LineString' else [g for g in getattr(m,'geoms',[]) if g.geom_type=='LineString']
        # ricuce i tratti che si toccano quasi
        ls=[g.simplify(1.2) for g in ls if g.length>5];ls.sort(key=lambda g:-g.length);ch=True
        while ch and len(ls)<160:
            ch=False
            for i in range(len(ls)):
                for j in range(i+1,len(ls)):
                    A,Q=list(ls[i].coords),list(ls[j].coords);best=min(((math.dist(A[-1],Q[0]),0),(math.dist(A[-1],Q[-1]),1),(math.dist(A[0],Q[-1]),2),(math.dist(A[0],Q[0]),3)))
                    if best[0]<9:
                        N={0:A+Q,1:A+Q[::-1],2:Q+A,3:Q[::-1]+A}[best[1]];g=LineString(N);
                        # niente forcine: due carreggiate opposte non si ricuciono
                        q=Point(N[0]).distance(Point(N[-1]))
                        if q>.55*g.length or best[0]<.01 and q>.3*g.length:ls[i]=g;ls.pop(j);ch=True;break
                if ch:break
        keep=None
        for g in sorted(ls,key=lambda g:-g.length):
            g=g if keep is None else g.difference(keep.buffer(15))
            for q in ([g] if g.geom_type=='LineString' else getattr(g,'geoms',[])):
                if q.geom_type=='LineString' and q.length>46:cand.append((c,nm,q));keep=q if keep is None else keep.union(q)
    def score(o):
        c,nm,g=o;return g.length*(.62+c*.5)/(1+g.distance(Point(0,0))/260)
    # una strada accanto all'acqua si sposta sulla riva; se la attraversa resta ponte
    dw=nd.distance_transform_edt(~fr)*GS-nd.distance_transform_edt(fr)*GS;gyy,gxx=np.gradient(nd.gaussian_filter(dw,1));at=lambda a,x,y:a[min(TH-1,max(0,round((y+EY)/GS))),min(TW-1,max(0,round((x+EX)/GS)))]
    def samp(g,st=5):
        n=max(2,int(g.length/st));return [g.interpolate(i/n,normalized=True).coords[0] for i in range(n+1)]
    def runs(m):
        o=[];i=0
        while i<len(m):
            k=i
            while k<len(m) and m[k]==m[i]:k+=1
            o.append((m[i],i,k));i=k
        return o
    def shore(g,c):
        off=11+c*2.5;q=samp(g);m=[at(dw,*v)<off for v in q]
        for v,a,b in runs(m):
            if not v or (b-a)*5<48:continue
            for i in range(a,b):
                x,y=q[i]
                for _ in range(14):
                    d=at(dw,x,y)
                    if d>=off:break
                    ux,uy=at(gxx,x,y),at(gyy,x,y);n=math.hypot(ux,uy) or 1;x+=ux/n*3;y+=uy/n*3
                q[i]=(x,y)
        for _ in range(6):q=[q[0]]+[((q[i-1][0]+2*q[i][0]+q[i+1][0])/4,(q[i-1][1]+2*q[i][1]+q[i+1][1])/4) for i in range(1,len(q)-1)]+[q[-1]]
        return LineString(q)
    cand.sort(key=score,reverse=True);use=[];roads=[]
    for c,nm,g in cand:
        if len(roads)>=88:break
        g=shore(g,c);q=samp(g);U=unary_union(use) if use else None;R_=36;m=[U is not None and U.distance(Point(v))<R_ for v in q]
        for v,a,b in runs(m):
            if v and (b-a)*5<94 and a>0 and b<len(m):m[a:b]=[False]*(b-a)   # è un incrocio, non un doppione
        for v,a,b in runs(m):
            if v or (b-a)*5<50:continue
            l=q[a:b]
            for end in(0,-1):   # le estremità arrivano fino alla strada vicina
                if U is None:break
                pp=Point(l[end]);d=U.distance(pp)
                if 0<d<58:
                    z=U.interpolate(U.project(pp)) if U.geom_type=='LineString' else min((u.interpolate(u.project(pp)) for u in U.geoms),key=lambda w:w.distance(pp))
                    if end:l=l[:max(1,len(l)-2)]+[(z.x,z.y)]
                    else:l=[(z.x,z.y)]+l[2:]
            if len(l)<3:continue
            L=LineString(l).simplify(2.4);pt=[[round(x),round(y)] for x,y in L.coords]
            if L.length>1e9 or math.dist(pt[0],pt[-1])<.3*L.length or L.length<48:continue
            roads.append([nm[:34],max(1,c)]+[v for w_ in pt for v in w_]);use.append(L)
    names=[];[names.append(nm) for c,nm,g in cand if nm not in names and len(nm)<30 and nm!='Autostrada'];names=names[:90]
    # quartieri
    ar=[];div=[]
    for o in R['div']:
        nm=name(o)
        if nm and o['g']=='Point' and len(nm)<26 and not re.match(r'(Piazza|Piazzale|Largo|Roma|Paris|Plaza|Place|Prefettura|Zona|Zone|Municipio|RW|RT|Barangay|Circoscrizione|[IVX]+ Circoscrizione|Quartiere \d|Campiello|Corte|Campo dell?|Distretto di|Kreis \d|Municipalità)\b',nm):
            x,y=pj(o['x']);
            if abs(x)<WX-30 and abs(y)<WY-25:div.append(({'macrohood':0,'borough':1,'neighborhood':1,'locality':3,'microhood':4}[o['s']],-(o['p'] or 0),math.hypot(x,y),nm,round(x),round(y)))
    for q in sorted(div):
        if len(ar)<30 and all(math.hypot(q[4]-a[1],(q[5]-a[2])*1.5)>120 and q[3]!=a[0] for a in ar):ar.append([q[3],q[4],q[5]])
    # nomi delle acque: il punto più al largo della figura, dentro la mappa
    wl=[];cd=nd.distance_transform_edt(fr);can={o['n']:name(o) for o in w if o.get('it') and o['n']};cw={}
    WN={'La Seine':'Senna','La Senna':'Senna','Nile':'Nilo','Río Nilo':'Nilo','River Thames':'Tamigi','Fiume Arno':'Arno','Fiume Oreto':'Oreto','Fiume Tago':'Tago','Gargalo do Tejo':'Tago','Wisła':'Vistola','Golfo di Venezia':'Golfo di Trieste','Mar Balear':'Mar Mediterraneo','Sông Hồng':'Fiume Rosso','Hồ Tây':"Lago dell'Ovest",'Hồ Hoàn Kiếm':'Lago Hoàn Kiếm','Chao Phraya River':'Chao Phraya','Fleuve Saint-Laurent':'San Lorenzo','Hudson River':'Hudson','East Channel':'East River','Fiume North Branch Chicago':'Fiume Chicago','Fiume South Branch Chicago':'Fiume Chicago','Lago South Tunis':'Lago di Tunisi','Peblinge Sø':'Laghi di Copenaghen','Fiume Oyoko':'Fiume Ōyoko','Lake Michigan':'Lago Michigan','Lake Ontario':'Lago Ontario','Atlantic Ocean':'Oceano Atlantico','Pacific Ocean':'Oceano Pacifico','Arabian Sea':'Mar Arabico','San Francisco Bay':'Baia di San Francisco'}
    for o in w:
        nm=name(o)
        if not nm or o['c'] not in('river','lake','bay','strait','sea','ocean','canal','reservoir','lagoon','fjord','channel','sound',None) and o['s']!='ocean':continue
        nm=can.get(o['n']) or nm;nm=WN.get(nm,nm);nm=re.sub(r'^(.*) River$',r'Fiume \1',nm) if nm!='East River' else nm;nm=re.sub(r'(cheon)? Stream$',r'\1',nm);nm=re.sub(r'^(.*) [Rr]iver$',r'Fiume \1',nm) if nm!='East River' else nm;nm=re.sub(r'^(.*) Lake$',r'Lago \1',nm);nm=nm[0].upper()+nm[1:]
        if len(nm)>28 or re.search(r'Dock|Dársena|Dàrsena|Darsena|Schleuse|Wharf|Entrance|Bacino|Bassin|Marina|Distributary|Canal Basin|Playpen|Shelter',nm):continue
        for X,Y in [pj(q) for l in lines(o) for q in l]+[pj(q) for p in polys(o) for q in p[0]]+([pj(o['x'])] if o['g']=='Point' else []):
            if abs(X)>WX-70 or abs(Y)>WY-45:continue
            r_,c_=round((Y+EY)/GS),round((X+EX)/GS);v=min(cd[r_,c_],9)+{'sea':8,'strait':8,'ocean':8,'river':4,'bay':2}.get(o['c'],0)
            if cd[r_,c_]>0 and (nm not in cw or v>cw[nm][0]):cw[nm]=(v,X,Y)
    for nm,(v,X,Y) in sorted(cw.items(),key=lambda q:-q[1][0]):
        if len(wl)<7 and all(math.hypot(X-a[1],Y-a[2])>150 for a in wl):wl.append([nm,round(X),round(Y)])
    po=[];miss=[]
    for l in poi.split(';'):
        nm,_,fm=l.split('|');q=P.get(k+'/'+nm) or FIX.get(k+'/'+nm)
        if not q:miss.append(nm);continue
        if k+'/'+nm in FIX:q=FIX[k+'/'+nm]
        x,y=pj((q[1],q[0]));
        if abs(x)>WX-12 or abs(y)>WY-12:miss.append(nm+' fuori');continue
        po.append([nm,round(x),round(y),fm])
    detail(k,R,pj,lines,fill,fr,gr,CL)
    return k,{'m':km,'t':base64.b64encode(bytes(out)).decode(),'h':base64.b64encode(H.tobytes()).decode(),'r':roads,'s':names,'a':ar,'w':wl,'p':po},miss,fr.mean(),sea
if __name__=='__main__':
    ids=[k for k in (sys.argv[2:] or C) if os.path.exists(f'{D}/{k}.json')];o={}
    with ProcessPoolExecutor() as ex:
        for k,v,m,w,s in ex.map(city,ids):o[k]=v;print(k,'acqua %.2f'%w,'mare' if s else '',len(v['r']),'strade',len(v['a']),'quartieri',[a[0] for a in v['w']],'mancano',m,len(json.dumps(v)))
    L=['// Generato da tools/atlas.py. Dati © OpenStreetMap contributors (ODbL), via Overture Maps; altitudini Terrain Tiles.','// m mezza larghezza in km, t suolo, h quote, r strade vere [nome, classe, x,y…], s nomi di strade, a quartieri, w acque, p luoghi','const ATLAS={']
    L+=[k+':'+json.dumps(v,ensure_ascii=False,separators=(',',':'))+',' for k,v in o.items()]
    open(here+'/../city/atlas.js','w').write('\n'.join(L)+'\n};\n')
