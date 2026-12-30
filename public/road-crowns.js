// Measured in world metres, y above the terrain datum. The section generator
// leaves a convex, supported strip joining each fan to its existing parent.
import {alt,crowns,woodland,roadCanopy,clamp,mix} from './geo.js'
const bases=crowns.concat(woodland.groups)
const forks=new Map()
const compact=Math.min(innerWidth,innerHeight)<600
export const branchAudit={parents:0,attached:0,boughs:0,vertices:0,outside:0,low:0,high:0}
for(const [k,x,z,r,lo,hi] of roadCanopy){
 const [X,Z,h]=bases[k]
 if(!forks.has(k))forks.set(k,{X,Z,id:k,lower:-Infinity,upper:Infinity})
 const f=forks.get(k)
 f.lower=Math.max(f.lower,lo*.1+.3)
 f.upper=Math.min(f.upper,hi*.1-.9-.235*Math.hypot(X-x,Z-z))
 f.y=clamp(alt(X,Z)+h*.249,f.lower,f.upper)
 if(f.lower>f.upper)throw Error('No common branch point')
}
branchAudit.parents=forks.size
export const rootAt=k=>forks.get(k)
// The primary trees have a two-piece stem, scaled horizontally after
// construction. Attach to the actual axis at the final scale.
export function connectTrunk(k,axis,scale){
 const f=forks.get(k)
 if(!f)return
 const [a,b]=f.y<axis[1][1]?axis:axis.slice(1)
 const t=(f.y-a[1])/(b[1]-a[1])
 if(t<0||t>1)throw Error('Branch leaves trunk')
 f.at=[f.X+(mix(a[0],b[0],t)-f.X)*scale,f.y,f.Z+(mix(a[2],b[2],t)-f.Z)*scale]
 branchAudit.attached++
}
export function connectFork(k,p){
 const f=forks.get(crowns.length+k)
 if(!f)return
 f.at=p;branchAudit.attached++
}
// Curved, tapering limbs form a crown over the lane. For every triangle
// all three vertices stay in ONE convex volume, including at the junction.
// Both volumes include the final joint. No interpolation across missing cells.
export function branchShape(row,draw,tuft,enterFan){
 const [k,x,z,r,L,H]=row,root=forks.get(k),{X,Z,at}=root
 if(!at)throw Error('Missing parent '+k)
 const lo=L/10,hi=H/10,dx=x-X,dz=z-Z,d=Math.hypot(dx,dz)
 const c=dx/d,s=dz/d,angle=Math.atan2(dz,dx)
 let seed=(k*91771+X*2041+z*413)>>>0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const top=mix(at[1],hi,.76+.08*random()),wave=(random()-.5)*1.33
 const center=[x,top,z]
 // Rings in planes normal to the limb, including nearly horizontal limbs.
 function segment(A,B,a,b,n){
  const u=B[0]-A[0],v=B[2]-A[2],h=B[1]-A[1],m=Math.hypot(u,v)||.001
  const g=Math.hypot(m,h),C=u/m,S=v/m
  function ring(P,R,i){
   const t=i*2*Math.PI/n
   const e=R*Math.cos(t),f=R*Math.sin(t)
   return [P[0]+S*e-C*h/g*f,P[1]+m/g*f,P[2]-C*e-S*h/g*f]
  }
  // Use a tapered strip for sub-5 cm twigs on narrow screens.
  // All branches and their foliage retain the same placement.
  if(compact&&n===3){
   draw(ring(A,a,.3),ring(A,a,1.8),ring(B,b,1.8),ring(B,b,.3),6,1.36,1.24,1.07,.87)
   return
  }
  if(compact)n=3
  for(let i=0;i<n;i++)draw(ring(A,a,i),ring(A,a,i+1),ring(B,b,i+1),ring(B,b,i),6,1.36,1.24,1.07,.87)
 }
 const width=Math.min(.19,.049+.0105*d)
 const joint=(a,b,offset)=>[mix(at[0],x,a)-s*offset,mix(at[1],top,b),mix(at[2],z,a)+c*offset]
 const joints=[at,joint(.093,.29,wave*.31),joint(.271,.49,wave*.86),joint(.46,.731,wave),joint(.71,.84,wave*-.32),joint(.87,.96,wave*-.11),center]
 const widths=[1,.84,.76,.57,.41,.28,.19]
 // Align adjacent rings around the same joint. A small overlap keeps
 // the seam shut when looking up into a strongly curved fork.
 for(let i=0;i<joints.length-1;i++){
  const A=joints[i],B=joints[i+1]
  const past=B.map((v,j)=>mix(A[j],v,1.022))
  segment(A,past,width*widths[i],width*widths[i+1],5)
 }
 // Short spurs stay within the narrow stem envelope, with fine leaves
 // replacing the ruler-straight silhouettes of isolated outer branches.
 const style=k%3,tint=.87+random()*.27
 const colour=[1.21*tint,1.28*tint,1.11*tint]
 for(let j=2;j<=5;j++){
  const A=joints[j],off=(j%2?1:-1)*(.55+.28*random())
  const B=joint(.16*j+.03,.16*j+.10,off)
  B[1]=Math.min(hi-.29,A[1]+.45+random()*1.46)
  segment(A,B,width*(.47-.06*j),.019,3)
  const e=[B[0]+c*.38,B[1]+.29,B[2]+s*.38]
  tuft(...e,1.73,1.34,angle-.28,.17,4+j%2,colour)
  tuft(...B,1.87,1.08,angle+.29,.24,style,colour)
 }
 enterFan()
 // The last fork belongs to the fan, whose radius can be larger than the shaft.
 const depth=Math.min(hi-lo,1.32*r)
 const count=r>2.5?8:6
 for(let i=0;i<count;i++){
  const t=angle+i*2.39996,a=Math.cos(t),b=Math.sin(t)
  const spread=r*(.39+.29*random())
  const y=top-(.09+.31*random())*depth
  const end=[x+a*spread,y,z+b*spread]
  segment(center,end,width*.2494,.014,3)
  tuft(...end,r*(.79+random()*.39),depth*(.46+random()*.32),t+1.54,r*.18,style,colour)
  const tip=[x+a*spread*1.25,y-.18*depth,z+b*spread*1.25]
  tuft(...tip,r*.64,depth*(.30+.19*random()),t+.51,r*.14,4+i%2,colour)
 }
 // A sloping upper surface, visible when looking up or down from a terrace.
 for(let j=0;j<3;j++)tuft(x,top,z,r*1.84,depth*.42,angle+j*1.047,(j%2?-.64:.62)*r,(j+k)%4,colour)
 branchAudit.boughs++
}
