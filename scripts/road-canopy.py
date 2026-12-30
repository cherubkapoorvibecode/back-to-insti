"""Derive lateral growth from road sections in the existing IITB scene.
Run from the project root with cover.npy and surface.bin as the two arguments.
Use --check to replay and independently validate the saved envelopes.
No networks, sampling across voids or generation of tree positions.
"""
from pathlib import Path
from collections import Counter,defaultdict
from hashlib import sha256
from math import ceil,floor,hypot
import json, sys
import numpy as np
from PIL import Image

root=Path('public')
def read(name): return json.loads((root/name).read_bytes())
db,trees,groups=read('campus.json'),read('canopy.json'),read('materials/woodland.json')['groups']
receipt=read('materials/canopy-receipt.json')['references']
for filename,ref,key in [(sys.argv[1],0,'gridSHA256'),(sys.argv[2],3,'groundSHA256'),(root/'materials/powai.jpg',2,'sha256')]:
    assert sha256(Path(filename).read_bytes()).hexdigest()==receipt[ref][key]
H=np.load(sys.argv[1],allow_pickle=False)
land=np.fromfile(sys.argv[2],'uint8').reshape(H.shape+(2,))
row,col=np.indices(H.shape,dtype=np.int16)
x,z=col-1450,row-1100
u=((1.000274*x-.011954*z+208.863)*.1+400).astype(int)
v=((.011961*x+1.000066*z+135.352)*.1+400).astype(int)
r,g,b=np.asarray(Image.open(root/'materials/powai.jpg'),dtype=np.int16)[v,u].transpose(2,0,1)
# Colour alone never counts as confirmation. Also exclude buildings,
# water, courts and parking. A crown can hang above an open road.
green=(g>=r-1)&(g>=b+7)&(2*g-r-b>=14)
ok=green&(H>=8)&(land[:,:,0]>0)&(land[:,:,1]!=32)
# Conservative vertical bounds. Include all vertices of the underlying
# 10 m terrain squares touched by each 1 m cell, including at grid edges.
terrain=np.asarray(db['h'],np.int16).reshape(-1,db['nx'])
low=np.full(H.shape,32767,'i2');high=-low
for i in [-1,1]:
    for j in [-1,1]:
        a=(x+2480+i)//10;b=(z+2020+j)//10
        for dx,dz in ((0,0),(1,0),(1,1),(0,1)):
            t=terrain[b+dz,a+dx]
            np.minimum(low,t,out=low);np.maximum(high,t,out=high)
ceiling=low+H.astype('i2')*10
# Two convex regions per bough: a narrow capsule from a real scene
# anchor and a disc at the tip. The half-diagonal padding accounts for
# every touched raw cell, including corners, irrespective of orientation.
def bounds(origin,tip,radius):
    a,t=origin;X,Z=tip
    pad=ceil(radius+1.8)
    E=np.s_[floor(min(Z,t))+1100-pad:ceil(max(Z,t))+1101+pad,
            floor(min(X,a))+1450-pad:ceil(max(X,a))+1451+pad]
    q=x[E]-a;s=z[E]-t
    m,n=X-a,Z-t
    f=np.clip((q*m+s*n)/(m*m+n*n),0,1)
    shaft=(q-m*f)**2+(s-n*f)**2 <= (1.07+.71)**2
    fan=(q-m)**2+(s-n)**2 <= (radius+.71)**2
    touch=shaft|fan
    if not ok[E][touch].all():return None
    bottom=int(high[E][touch].max())+49
    top=int(ceiling[E][touch].min())-1
    if top<bottom+27:return None
    return bottom,top

parents={}
bins=defaultdict(list)
stems=defaultdict(list)
for k,row0 in enumerate(trees+groups):
    X,Z,h,R,kind,_=row0
    stems[floor(X/16),floor(Z/16)].append((X,Z,k,h,kind))
    if k<len(trees) and kind!='cover':continue
    if h<10 or R<2.4 or not ok[round(Z)+1100,round(X)+1450]:continue
    parents[k]=row0
    bins[floor(X/16),floor(Z/16)].append(k)
roads=sorted((r for r in db['r'] if not r[3] and r[1]>=5.5),key=lambda r:(r[4]!=366913701,not r[0],-r[1],r[4]))
def sections():
    for name,width,points,_,sid in roads:
        mark=0
        for (a,t),(b,s) in zip(points,points[1:]):
            length=hypot(b-a,s-t)
            if length<.01:continue
            c=(b-a)/length;d=(s-t)/length
            while mark<length:
                # Sample the centre and both lanes at each station.
                for lane in (0,-.34,.34):
                    X=round(a+c*mark-d*width*lane);Z=round(t+d*mark+c*width*lane)
                    if not (-1420<X<645 and -1065<Z<915):continue
                    i,j=Z+1100,X+1450
                    if ok[i,j] and land[i,j,0]>=230:yield sid,X,Z,c,d
                mark+=2.4
            mark-=length
def clears_stems(k,a,t,X,Z):
    # Keep the limb clear of other stems. Include bend allowance and
    # trunk taper, especially beside the avenue palms.
    dx,dz=X-a,Z-t
    for bx in range(X//16-1,X//16+2):
        for bz in range(Z//16-1,Z//16+2):
            for u,v,n,h,kind in stems[bx,bz]:
                if n==k:continue
                j=max(0,min(1,((u-a)*dx+(v-t)*dz)/(dx*dx+dz*dz)))
                clearance=1.53 if isinstance(kind,str) and 'palm' in kind else 1.23+min(.55,.02*h)
                if (u-a-j*dx)**2+(v-t-j*dz)**2 < clearance**2:return False
    return True

def derive():
    used=defaultdict(list)
    lift=defaultdict(int);limit=defaultdict(lambda:100000)
    occupied=np.zeros(H.shape,bool)
    for sid,X,Z,c,d in sections():
        i,j=Z+1100,X+1450
        if occupied[i,j]:continue
        options=[]
        for bx in range(X//16-1,X//16+2):
            for bz in range(Z//16-1,Z//16+2):
                for k in bins[bx,bz]:
                    a,t,h,R,*_=parents[k]
                    D=hypot(a-X,t-Z)
                    if D<3.2 or D>min(14,h*.69) or len(used[k])>=3:continue
                    lateral=abs((a-X)*c+(t-Z)*d)
                    if lateral>D*.81:continue
                    if any(hypot(A-X,B-Z)<5.3 for A,B in used[k]):continue
                    options.append((D+.44*lateral+len(used[k])*1.72-.21*h-.12*R,k))
        for _,k in sorted(options):
            a,t,h,R,*_=parents[k]
            if not clears_stems(k,a,t,X,Z):continue
            for radius in (3.6,2.8,2.1,1.5):
                if radius>h*.205:continue
                heights=bounds((a,t),(X,Z),radius)
                if heights is None:continue
                bot,top=heights
                top=min(top,int(low[round(t)+1100,round(a)+1450]+h*10))
                if top-bot<27:continue
                # All shoots on this parent must be able to share the same
                # point on its existing lower trunk, above the traffic envelope.
                foot=int(low[round(t)+1100,round(a)+1450])
                root=max(lift[k],bot+3)
                end=min(limit[k],top-9-ceil(hypot(a-X,t-Z)*2.35),foot+floor(h*4.4))
                if root>end:continue
                lift[k]=root;limit[k]=end
                used[k].append((X,Z))
                E=np.s_[i-6:i+7,j-6:j+7]
                occupied[E] |= (x[E]-X)**2+(z[E]-Z)**2 < (radius*1.29)**2
                yield [k,X,Z,radius,bot,top,sid]
                break
            else:continue
            break

out=root/'materials/road-canopy.json'
rows=list(derive())
if '--check' in sys.argv:
    assert rows==json.loads(out.read_bytes())
    # Independent sub-metre sweep. Inscribe both the shaft and tip
    # inside the checked cells without relying on the spacing of sections.
    wayids={r[4] for r in roads}
    audited=np.zeros(H.shape,bool)
    for k,X,Z,radius,bot,top,sid in rows:
        a,t,h,*_=parents[k]
        assert top-bot>=27 and sid in wayids and clears_stems(k,a,t,X,Z)
        E=np.s_[Z+1100-20:Z+1100+21,X+1450-20:X+1450+21]
        q=x[E];s=z[E]
        tip=np.maximum(0,abs(q-X)-.5)**2+np.maximum(0,abs(s-Z)-.5)**2 <= radius**2
        f=np.linspace(0,1,ceil(hypot(X-a,Z-t)*4)+1)
        dx=np.maximum(0,abs(q[:,:,None]-a-(X-a)*f)-.5)
        dz=np.maximum(0,abs(s[:,:,None]-t-(Z-t)*f)-.5)
        cells=tip|np.any(dx**2+dz**2<=(1.07**2+.125**2),axis=2)
        assert np.all(ok[E][cells]) and high[E][cells].max()+49<=bot and ceiling[E][cells].min()>top
        audited[E]|=cells
    print('Distinct checked 1 m cells',audited.sum())
else:
    out.write_text(json.dumps(rows,separators=(',',':')))
print('Road sections',sum(1 for _ in sections()),'boughs',len(rows),'parents',len(set(r[0] for r in rows)),'ways',len(set(r[-1] for r in rows)))
print(Counter(r[-1] for r in rows).most_common(10))
