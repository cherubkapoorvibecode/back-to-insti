import {sportsHeight} from './sports-layout.js'
// Left and right follow the OSM way direction (+z south). Surface estimates
// only. Never change the route graph, barriers or carriageway width here.
import {db,alt,dist,clamp,mix,surface,visibleCrowns as crowns,woodland} from './geo.js'
import {quad} from './scene.js'
export const walkAudit={length:0,trimmed:0,tiles:0,sections:0,ways:[],openings:0}
const grid=new Map(),bin=(x,z)=>Math.floor(x/4)*2048+Math.floor(z/4)
function nearby(map,x,z){
 const key=bin(x,z)
 if(!map.has(key))map.set(key,[])
 return map.get(key)
}
// Keep a small spatial index of the exact drawn pavement sections. Pedestrians,
// route dots and the player's feet all query it. Surface heights are relative
// to the original terrain, so a slope doesn't leave the entire strip floating.
export function riseAt(x,z){
 const rows=grid.get(bin(x,z))
 if(!rows)return 0
 let h=0
 for(const [a,b,c,d,L,w,lo,hi] of rows){
  const u=(x-a)*c+(z-b)*d,v=(z-b)*c-(x-a)*d
  if(u<-.035||u>L+.035||v<-.01||v>w+.01)continue
  h=Math.max(h,mix(lo,hi,clamp(u/L,0,1)))
 }
 return h
}
export const walkHeight=(x,z)=>sportsHeight(x,z,alt(x,z)+riseAt(x,z))
const offset=(a,b)=>{
 const s=dist(a,b)
 return [(a[1]-b[1])/s,(b[0]-a[0])/s]
}
function mitre(P,i){
 const a=P[i],u=i?offset(P[i-1],a):offset(a,P[1])
 const v=i+1<P.length?offset(a,P[i+1]):u
 const f=Math.max(1.46,1+u[0]*v[0]+u[1]*v[1])
 return [(u[0]+v[0])/f,(u[1]+v[1])/f]
}
const way=id=>db.r.find(q=>q[4]===id)
export function pavements(){
 const objects=new Map(),streets=new Map()
 // Reserve space for the existing flared stems and the low shrub cells.
 for(const rows of [crowns,woodland.groups,woodland.photos,woodland.edge,woodland.beds,woodland.low,db.understory]){
  for(const [x,z,h,r,k] of rows){
   if(x< -745||z< -370||z>770||x>465)continue
   const radius=rows===crowns?(k==='spreading'?.026*h:k==='avenue-palm'?.26:h*.023):rows===woodland.groups?Math.min(.75,(.035+h*.017)*2.04):.49
   nearby(objects,x,z).push([x,z,radius+.045])
  }
 }
 // Cross sections of every *other* mapped road or footpath become gaps.
 for(const [,w,P,,id] of db.r){
  for(let i=0;i+1<P.length;i++){
   const A=P[i],B=P[i+1],L=dist(A,B)
   if(!L)continue
   const c=(B[0]-A[0])/L,d=(B[1]-A[1])/L,r=w*.5+.23
   const rec=[id,...A,c,d,L,r]
   for(let X=Math.floor((Math.min(A[0],B[0])-r)/4);X<=Math.floor((Math.max(A[0],B[0])+r)/4);X++)
    for(let Z=Math.floor((Math.min(A[1],B[1])-r)/4);Z<=Math.floor((Math.max(A[1],B[1])+r)/4);Z++)
     nearby(streets,X*4,Z*4).push(rec)
  }
 }
 function open(x,z,id){
  for(const [other,a,b,c,d,L,r] of streets.get(bin(x,z))||[]){
   if(other===id)continue
   const k=clamp((x-a)*c+(z-b)*d,0,L)
   if((x-a-c*k)**2+(z-b-d*k)**2<r*r)return false
  }
  return true
 }
 function strip(id,side,start,end,painted){
  const [,width,P]=way(id),margin=width*.5
  const cells=[]
  for(let i=Math.floor(start);i<end;i++){
   const A=P[i],B=P[i+1],L=dist(A,B)
   if(L<.02)continue
   const l=Math.max(0,start-i),r=Math.min(1,end-i)
   const u=mitre(P,i),v=mitre(P,i+1)
   const pos=(t,m)=>[mix(A[0],B[0],t)+mix(u[0],v[0],t)*(margin+m)*side,mix(A[1],B[1],t)+mix(u[1],v[1],t)*(margin+m)*side]
   const n=Math.ceil((r-l)*L/(painted?.555:.82))
   for(let j=0;j<n;j++){
    const f=mix(l,r,j/n),g=mix(l,r,(j+1)/n)
    const a=pos(f,0),b=pos(g,0),d=dist(a,b)
    if(d<.04)continue
    const c=(b[0]-a[0])/d,s=(b[1]-a[1])/d
    const point=(t,m)=>pos(mix(f,g,t),m)
    const [x,z]=point(.5,.78)
    let w=1.54
    for(let X=-1;X<=1;X++)for(let Z=-1;Z<=1;Z++){
     for(const [U,V,R] of objects.get(bin(x+4*X,z+4*Z))||[]){
      const t=(U-a[0])*c+(V-a[1])*s,off=side*((V-a[1])*c-(U-a[0])*s)
      // Clip to the inside tangent, leaving the tree in its original position.
      if(t>=-R-.23&&t<=d+R+.23&&off>-R)w=Math.min(w,off-R)
     }
    }
    if(w<1.54)walkAudit.trimmed++
    for(const m of [.12,.8,1.47]){
     if(!open(...point(.5,m),id))w=0
     const [X,Z]=point(.5,m)
     if(!surface(X,Z)||surface(X,Z,1)===32)w=Math.min(w,m-.31)
    }
    cells.push({point,w,a,b,d,c,s})
   }
  }
  // Let the kerb descend into junctions. Do not bridge over a crossing.
  for(let j=0;j<cells.length;j++){
   const {point,w,a,b,d,c,s}=cells[j]
   if(w<.34){walkAudit.openings++;continue}
   const near=k=>cells[j+k]?.w>=.34
   const H0=near(-1)?near(-2)?.116:.073:.016,H1=near(1)?near(2)?.116:.073:.016
   const p=(t,m,h=0)=>{
    const [x,z]=point(t,m)
    return [x,alt(x,z)+mix(H0,H1,t)+h,z]
   }
   const fill=(l,r,h,col,t=0,e=1)=>quad(p(t,l,h),p(t,r,h),p(e,r,h),p(e,l,h),col)
   const wall=(t,e,r,col)=>quad(p(t,r,-.23),p(e,r,-.23),p(e,r,.002),p(t,r,.002),col)
   const col=painted?(j%2?0x31322e:0xd2ad52):[0x928d80,0x807f77,0x8b887f][j%3]
   wall(0,1,0,col)
   fill(0,.163,.006,col)
   fill(.163,w,-.006,painted?0x776858:0x746c61)
   if(painted){
    for(let k=0;k<3;k++){
     const m=.176+.454*k
     if(w>m+.015)fill(m,Math.min(w,m+.443),0,[0xb57353,0xa46550,0xc0956a,0xaa7458][(j*7+k*3)%4],0,.982)
    }
    quad(p(0,-.21,.018-H0),p(0,-.115,.018-H0),p(1,-.115,.018-H1),p(1,-.21,.018-H1),0xe9e6d6)
   }else fill(.179,w,0,[0x9d927e,0xa49a87,0x9e9787,0xa19a8e][j%4],0,.985)
   wall(1,0,w,0x776953)
   for(const k of [-1,1]){
    const other=near(k)?cells[j+k].w:0,t=k<0?0:1
    if(other<w-.01)quad(p(t,other,-.23),p(t,w,-.23),p(t,w,0),p(t,other,0),0x80725c)
   }
   const corner=side>0?a:b
   const rec=[...corner,c*side,s*side,d,w,side>0?H0:H1,side>0?H1:H0]
   const keys=new Set()
   for(const t of [0,.5,1])for(const m of [0,w*.5,w])keys.add(bin(...point(t,m)))
   for(const key of keys){
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(rec)
   }
   walkAudit.tiles++;walkAudit.length+=d
  }
  walkAudit.sections++
  if(!walkAudit.ways.includes(id))walkAudit.ways.push(id)
 }
 function full(id,side,start=0,painted=false){strip(id,side,start,way(id)[2].length-1,painted)}
 // OSM ways 1076229509 and 622415793 each mark both sidewalks.
 // Footage establishes the paving on both sides of the academic approach.
 for(const side of [-1,1]){
  full(1076229509,side,0,true)
  full(622415793,side,0,true)
  strip(366913701,side,0,11,true)
 }
 // Beyond Gulmohar the only tagged sidewalk is the left one. Keep
 // finishes neutral where no matching colour observation is available.
 full(366913701,-1,11)
 for(const id of [556314750,52663745,52511313,1521717940,1521717941,1523301642]){
  full(id,-1);full(id,1)
 }
 for(const id of [622415769,1523228163])full(id,-1)
 full(1523228455,1)
}
