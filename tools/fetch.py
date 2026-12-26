"""Scarica da Overture Maps (dati OpenStreetMap, ODbL) acqua, verde, strade e quartieri di ogni città.
Uso: python tools/fetch.py cartella [id…]   Serve: pyarrow, shapely, node"""
import re,sys,os,json,subprocess,math,pyarrow.dataset as ds,pyarrow.fs as fs,pyarrow.compute as pc
from shapely import wkb
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1]
C=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require('{here}/cities.js')))"]))
s=fs.S3FileSystem(anonymous=True,region='us-west-2');rel='overturemaps-us-west-2/release/2026-12-16.0'
D=lambda t:ds.dataset(f'{rel}/{t}/',filesystem=s,format='parquet')
S={'water':(D('theme=base/type=water'),['subtype','class','names','geometry']),'use':(D('theme=base/type=land_use'),['subtype','class','geometry']),'cover':(D('theme=base/type=land'),['subtype','class','geometry']),'road':(D('theme=transportation/type=segment'),['class','subtype','names','geometry','road_flags']),'div':(D('theme=divisions/type=division'),['subtype','class','names','population','geometry'])}
KEEP={'use':lambda r:r['class'] in('park','forest','cemetery','nature_reserve','national_park','golf_course','garden','zoo','botanical_garden'),'cover':lambda r:r['subtype'] in('forest',) or r['class'] in('wood','forest'),'road':lambda r:r['subtype']=='road' and r['class'] in('motorway','trunk','primary','secondary','tertiary'),'div':lambda r:r['subtype'] in('neighborhood','macrohood','microhood','locality','borough'),'water':lambda r:r['class'] not in('swimming_pool','fountain','drain','ditch','stream','reflecting_pool','wastewater','spring','physical')}
EXT=1.62
def city(k):
    f=f'{out}/{k}.json'
    if os.path.exists(f):return k,'già fatto'
    la,lo,km=C[k][:3];dx=km*EXT/(111.32*math.cos(math.radians(la)));dy=km*.717*EXT*1.12/110.6;b=(lo-dx,la-dy,lo+dx,la+dy);flt=(pc.field('bbox','xmin')<b[2])&(pc.field('bbox','xmax')>b[0])&(pc.field('bbox','ymin')<b[3])&(pc.field('bbox','ymax')>b[1]);R={}
    from shapely.geometry import box,mapping
    B=box(b[0]-.01,b[1]-.01,b[2]+.01,b[3]+.01)
    for t,(d,cols) in S.items():
        l=[]
        for r in d.to_table(columns=cols,filter=flt).to_pylist():
            if not KEEP[t](r) and not(k=='venezia' and t=='road' and r['class'] in('pedestrian','footway','living_street') and re.match(r'(Strada|Riva|Fondamenta|Via|Viale|Rio Ter|Lista|Salizada|Mercer|Calle Larg|Calle Lung|Ruga|Campo S)',(r['names'] or {}).get('primary') or '')):continue
            g=wkb.loads(r['geometry'])
            if not g.is_valid:g=g.buffer(0)
            g=g.intersection(B).simplify(.00004)
            if g.is_empty:continue
            n=r.get('names');m=mapping(g)
            tun=any('is_tunnel' in (x.get('values') or []) for x in (r.get('road_flags') or []))
            l.append({'c':r['class'],'s':r['subtype'],'n':(n or {}).get('primary'),'it':dict((n or {}).get('common') or []).get('it'),'en':dict((n or {}).get('common') or []).get('en'),'fr':dict((n or {}).get('common') or []).get('fr'),'p':r.get('population'),'tun':tun,'g':m['type'],'x':m.get('coordinates') or [q['coordinates'] for q in m.get('geometries',[])]})
        R[t]=l
    json.dump(R,open(f,'w'));return k,{t:len(v) for t,v in R.items()}
ids=sys.argv[2:] or list(C)
with ThreadPoolExecutor(6) as ex:
    for f in [ex.submit(city,k) for k in ids]:
        try:print(*f.result(),flush=True)
        except Exception as e:print('ERRORE',repr(e)[:200],flush=True)
