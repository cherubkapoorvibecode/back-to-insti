"""Reproduce the local canopy layer with python scripts/build-woodland.py cover.npy reference-directory
The reference directory contains comparison-trees.json (trees.json at the commit
in canopy-receipt.json) and the two v7 surface exports. See capture-ground.cjs.
This script does not request any network resources.
"""
import json,os,base64,math
import numpy as np
from PIL import Image
from pathlib import Path
import sys,hashlib
here=Path(sys.argv[2])
H=np.load(sys.argv[1])
data_bytes=(here/'comparison-trees.json').read_bytes()
assert hashlib.sha256(data_bytes).hexdigest()=='fcc55b24321b376f3632922746d591d31f9e7e43ea1ce9e6c9d81881625691ab'
T=json.loads(data_bytes)
data=np.frombuffer(base64.b64decode(T['d']),np.dtype([('x','<i2'),('z','<i2'),('h','u1'),('v','u1')]))
B=np.array([[1.000274,.011961],[-.011954,1.000066]])
offset=np.array([208.863,135.352])
coord=(np.stack([data['x'],data['z']],axis=1)*.1-offset)@np.linalg.inv(B)
M=np.asarray(Image.open('public/materials/powai.jpg')).astype('int16')
trees=json.load(open('public/canopy.json'))
x,z=np.meshgrid(np.arange(-1450,680,dtype='int16'),np.arange(-1100,950,dtype='int16'))
def sat(x,z):
 u=((x*B[0,0]+z*B[1,0]+offset[0])/10+400).astype(int)
 v=((x*B[0,1]+z*B[1,1]+offset[1])/10+400).astype(int)
 return M[v,u].transpose(2,0,1)
r,g,b=sat(x,z)
ok=(g>=r-1)&(g>=b+7)&(2*g-r-b>=14)
from collections import Counter
out=Path('public/materials')
ground=np.fromfile(here/'surface.bin','uint8').reshape(H.shape+(2,))
soil=(ground[:,:,0]==96)&(ground[:,:,1]==0)
# Do not grow plants in court/parking polygons or inside wet footprints.
# Ambient crowns can overhang a drive, provided there's verified cover above it.
base=((ground[:,:,0]>0)&(ground[:,:,1]!=32))&ok&(H>0)
idle=soil.copy()
def protect(a,t,R):
 i,j=round(t)+1100,round(a)+1450;s=math.ceil(R)+1
 e=np.s_[max(i-s,0):i+s+1,max(j-s,0):j+s+1]
 idle[e][(x[e]-a)**2+(z[e]-t)**2<=R**2]=False
for a,t,h,R,kind,Hs in trees:protect(a,t,max(3.25,min(h*.29,.68*R)))
for a,t,name in json.load(open(here/'doors.json')):protect(a,t,7.5)
# Preserve previously matched views (entrance sign, terraces and dedicated sports geometry).
for a,t,R in [(160,745,19),(-288,-280,87),(-232,-438,33),(86,-88,26),(-17,-26,21),(271,-945,39)]:protect(a,t,R)
def room(i,j,limit):
 e=np.s_[i-13:i+14,j-13:j+14]
 v,u=np.where(~base[e])
 du=np.maximum(0,np.abs(u-13)-.5)
 dv=np.maximum(0,np.abs(v-13)-.5)
 return math.floor((min(math.sqrt(np.min(du*du+dv*dv,initial=169)),limit)-.035)*100)/100
def landing(i,j):
 return soil[i-1:i+1,j-1:j+1].all()
rows=[]
# x,z in decimetres. Ignore any class or species guess, use the local unfiltered height.
for k,(a,t) in enumerate(coord.round().astype(int)):
 i=t+1100;j=a+1450
 if not (14<=i<H.shape[0]-14 and 14<=j<H.shape[1]-14 and idle[i,j] and base[i,j] and landing(i,j)):continue
 h=int(H[i,j])
 if h<3:continue
 if h<7 and not soil[i-3:i+3,j-3:j+3].all():continue
 rad=room(i,j,min(10,h*.64))
 if rad<min(2.22, .355*h):continue
 # A green mixed Sentinel pixel determines palette, never an extra planting.
 hue=min(24,max(0,int((g[i,j]-r[i,j])*1.2)))
 rows.append([int(a),int(t),h,rad,hue,k])
 protect(a,t,max(3.15,min(5.2,rad*.76)))
# Expand within pre-existing verified disks only. Keep the lighter open character of the lawn palms.
ext=[]
for a,t,h,R,kind,Hs in trees:
 if kind!='cover' or h<7:ext.append(0);continue
 r0=min(float(R)-.04,h*.715)
 ext.append(round(r0,2) if r0>=h*.32 else 0)
# Each low patch is a specific 1 m cell, no expansion, low foliage above soil only.
# Select existing low measurements at the margins of height changes. The four cells
# meeting the centre must all be soil; preserve routes and the hill's separate scrub.
under=[]
onEdge=(H>=1)&(H<=5)&ok&idle&soil
# Tight clusters with a local source of shelter, never random ground scatter.
treeBand=H>=7
shaded=np.zeros_like(treeBand)
for dia in [1,2,3]:
 for u,v in [(0,dia),(0,-dia),(dia,0),(-dia,0)]:shaded|=np.roll(treeBand,(u,v),axis=(0,1))
near=np.zeros_like(treeBand)
for d in range(2,14,2):
 for u,v in [(0,d),(0,-d),(d,0),(-d,0)]:near|=np.roll(ground[:,:,0]>174,(u,v),axis=(0,1))
onEdge &= shaded & near
for i,j in zip(*np.where(onEdge)):
 if not landing(i,j):continue
 under.append([int(j-1450),int(i-1100),int(H[i,j])])
# Ground-photo outlines. Keep each leaf patch inside its actual cell.
beds=[]
def bed(x0,z0,name,profile=0,ceiling=.53):
 i,j=int(z0)+1100,int(x0)+1450
 if H[i,j] and soil[i,j] and landing(i,j):
  beds.append([int(x0),int(z0),int(H[i,j]),name,profile,ceiling])
for X in range(49,108):
 center=-88.97-(X-45.94)*.07234
 for Z in range(round(center-5.7),round(center-2.98)+1):
  if Z<=center-3.06:bed(X,Z,'main',0,.46)
 for Z in [round(center+3.34)]:
  if Z>=center+3.14:bed(X,Z,'main',1,.31)
for v in range(9,29):
 bed(round(-261.1+v*.08885+5.01),round(-439.6-v*.996+.31),'hostel2',2,.65)
for X in range(-31,-12):
 for Z in range(-40,-14):
  U=(X+39.38)*.55675+(Z+11.03)*.83069
  V=(X+39.38)*.83069-(Z+11.03)*.55675
  if ((-14<U<-6 and 22<V<25) or (5.7<U<8.9 and 21<V<27)):bed(X,Z,'hall',2,.68)
for X in range(-1,12):
 for Z in [-192,-193]:
  if 5<X<9:bed(X,Z,'library',2,.81)
special=[[-29.5,-35.5,10.4,4.32,'hall'],[-255.8,-451.4,9.6,3.04,'hostel2'],[98,-.5,7.1,1.42,'92']]
# Two visible arch-side trees and the left bank of the OAT flight.
# Trunk positions are estimated. Every disc is independently checked.
special.extend([(-183,-357,11.7,4.6,'sac-left'),(-190,-347,9.5,4.12,'sac-right'),(-175,-312,8.6,3.30,'oat')])
extras=[]
for A,T,display,R0,where in special:
 i,j=int(math.floor(T+.5))+1100,int(math.floor(A+.5))+1450
 w=np.s_[i-14:i+15,j-14:j+15]
 dz,dx=np.where(H[w]==0)
 D=np.hypot(np.maximum(0,abs(dx+j-14-1450-A)-.5),np.maximum(0,abs(dz+i-14-1100-T)-.5)).min(initial=14.)
 radius=math.floor((min(D,R0)-.04)*100)/100
 print('close',where,'radius',radius, 'height',H[i,j],'surface',ground[i,j])
 if radius>=1.1 and H[i,j]>=display and soil[i,j]:extras.append([A,T,display,radius,where,int(H[i,j])])
print('beds',Counter(q[3] for q in beds))
for i,(a,t,h,R,kind,Hs) in enumerate(trees):
 if (-22<a<18 and -203<t<-169) or (-277<a<-241 and -484<t<-425) or (78<a<120 and -17<t<12):ext[i]=0
# Where photos show undergrowth, add a low layer only inside the known
# green footprint. No below-canopy species or exact heights are inferred.
db=json.load(open('public/campus.json'))
mask=np.zeros(H.shape,dtype=np.uint8)
for rec in db['ridgeCells']+db['understory']+under+beds:mask[rec[1]+1100,rec[0]+1450]=1
low=[]
def pathDistance(points,x,z):
 best=900
 for (a,b),(c,d) in zip(points,points[1:]):
  dx=c-a;dz=d-b
  t=max(0,min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
  best=min(best,(x-a-dx*t)**2+(z-b-dz*t)**2)
 return math.sqrt(best)
tracks={row[4]:row[2] for row in db['r']}
ridge=tracks[723548723]
road=tracks[366913701][:12]
def record(X,Z,profile,k):
 i,j=Z+1100,X+1450
 if mask[i,j] or not base[i,j] or not landing(i,j):return
 low.append([X,Z,int(H[i,j]),profile,int(k)])
 mask[i,j]=1
for X in range(199,342):
 for Z in range(-1007,-856):
  D=pathDistance(ridge,X,Z)
  if D<2.8 or D>21:continue
  record(X,Z,0,min(450,round(14+(D-2.55)*42)))
# Only ground texture and tufts under mapped crowns along the shaded section,
# conservative radii. Keep sidewalk, transitions, junctions and building entries open.
for A,T,h,R,*_ in rows+trees:
 if not(231<T<694 and -5<A<180 and h>=7): continue
 if R<3.1 or not (10<pathDistance(road,A,T)<22):continue
 for X in range(round(A-2),round(A+3)):
  for Z in range(round(T-2),round(T+3)):
   rr=math.hypot(A-X,T-Z)
   if rr>R-.73 or rr>2.46 or rr<.4 or pathDistance(road,X,Z)<9:continue
   record(X,Z,1,round(61-(rr/2.46)**1.7*36))
print('sheltered',Counter(item[3] for item in low))
out.joinpath('woodland.json').write_text(json.dumps(dict(groups=rows,skirt=ext,edge=under,beds=beds,photos=extras,low=low),separators=(',',':')))
