"""Altitudini (Terrain Tiles, dati pubblici) per ogni città. python tools/dem.py cartella"""
import sys,os,json,math,subprocess,urllib.request,io,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
here=os.path.dirname(os.path.abspath(__file__));out=sys.argv[1];C=json.loads(subprocess.check_output(['node','-e',f"console.log(JSON.stringify(require('{here}/cities.js')))"]))
def tile(z,x,y):
    for _ in range(4):
        try:
            a=np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png',timeout=30).read())).convert('RGB')).astype(float);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
        except Exception as e:err=e
    raise err
def city(k):
    f=f'{out}/{k}.dem.npz'
    if os.path.exists(f):return k
    la,lo,km=C[k][:3];z=12;n=2**z;m=1.42*1.25;dx=km*m/(111.32*math.cos(math.radians(la)));dy=km*.717*m*1.12/110.6
    X=lambda l:(l+180)/360*n;Y=lambda l:(1-math.asinh(math.tan(math.radians(l)))/math.pi)/2*n
    x0,x1,y0,y1=int(X(lo-dx)),int(X(lo+dx)),int(Y(la+dy)),int(Y(la-dy))
    np.savez_compressed(f,a=np.vstack([np.hstack([tile(z,x,y) for x in range(x0,x1+1)]) for y in range(y0,y1+1)]).astype('f4'),o=[x0,y0,z]);return k
with ThreadPoolExecutor(8) as ex:
    r=list(ex.map(city,sys.argv[2:] or C));print(len(r),'città')
