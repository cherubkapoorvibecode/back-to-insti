"""Check every projected canopy footprint, including edges where a disc
merely grazes another cell. Run from the project root with the archived
cover.npy and licensed map sample trees.json as the two arguments."""
import json, math, base64, numpy as np, sys, hashlib
from pathlib import Path
from PIL import Image
root=Path('public/materials')
h=np.load(sys.argv[1],allow_pickle=False)
assert h.shape==(2050,2130)
source=Path(sys.argv[2]).read_bytes()
assert hashlib.sha256(source).hexdigest()=='fcc55b24321b376f3632922746d591d31f9e7e43ea1ce9e6c9d81881625691ab'
d=json.loads(source)
samples=np.frombuffer(base64.b64decode(d['d']),np.dtype([('x','<i2'),('z','<i2'),('other','u2')]))
assert len(samples)==d['n']==33174
rotation=np.array([[1.000274,.011961],[-.011954,1.000066]])
offset=np.array([208.863,135.352])
mapped=np.stack((samples['x'],samples['z']),axis=1)*.1
local=np.rint((mapped-offset)@np.linalg.inv(rotation)).astype('int32')
sat=np.asarray(Image.open(root/'powai.jpg'),dtype=np.int16)
z,x=np.indices(h.shape,dtype='int16')
z-=1100;x-=1450
u,v=(((x*rotation[0,k]+z*rotation[1,k]+offset[k])/10+400).astype(int) for k in (0,1))
r,g,b=sat[v,u].transpose(2,0,1)
green=(g>=r-1)&(g>=b+7)&(2*g-r-b>=14)
plants=json.load(open(root/'woodland.json'))
previous=json.load(open('public/canopy.json'))
old=np.zeros_like(h,dtype=bool)
now=old.copy()
def verify(X,Z,R,S,mask,check_satellite=False):
 i,j=math.floor(Z+1100.5),math.floor(X+1450.5)
 assert h[i,j]==S and S>0
 n=math.ceil(R)+1
 assert n<=i<h.shape[0]-n and n<=j<h.shape[1]-n
 ix=np.s_[i-n:i+n+1,j-n:j+n+1]
 # Minimum distance between centre and axis-aligned cell.
 inside=np.maximum(0,np.abs(x[ix]-X)-.5)**2+np.maximum(0,np.abs(z[ix]-Z)-.5)**2<=R**2
 assert (h[ix][inside]>0).all(),(X,Z,R)
 if check_satellite:assert green[ix][inside].all(),(X,Z,R)
 if mask is not None:
  footprint=(x[ix]-X)**2+(z[ix]-Z)**2<=R**2
  mask[ix]|=footprint
for X,Z,top,R,k,S in previous:
 verify(X,Z,R,S,None)
 verify(X,Z,min(R,top*.46),S,old)
assert len(plants['skirt'])==len(previous)
now|=old
for (X,Z,top,R,k,S),r in zip(previous,plants['skirt']):
 if not r:continue
 assert k=='cover' and r<=R
 verify(X,Z,r,S,now)
used=set()
for X,Z,top,R,tint,id in plants['groups']:
 assert (local[id]==(X,Z)).all() and id not in used
 used.add(id)
 verify(X,Z,R,top,now,True)
for X,Z,top,R,k,S in plants['photos']:
 assert top<=S
 verify(X,Z,R,S,now)
for which in ['edge','low','beds']:
 for X,Z,S,*rest in plants[which]:
  assert S>0 and h[Z+1100,X+1450]==S
  assert which=='beds' or green[Z+1100,X+1450]
  assert which!='beds' or rest[-1]<=S
assert not (now&(h==0)).any()
print('Verified',len(used),'map groups and',len(previous),'existing canopy bounds.')
print('Raw height support missing',int(np.sum(now&(h==0))))
def show(name,region):
 print(name, 'area',region.sum(),'m², v7, local, satellite & height >=6 m (%)',
       *[round(float(k[region].mean()*100),2) for k in [old,now,green&(h>=6)]])
show('Sample grid',h>=0)
show('Gate–Gulmohar area',(x>-100)&(x<240)&(z>210)&(z<755))
show('Academic area',(x>-300)&(x<330)&(z>-200)&(z<176))
show('Western hostel area',(x>-840)&(x<0)&(z>-800)&(z<-266))
