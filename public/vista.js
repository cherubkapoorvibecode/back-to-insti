// Lightweight versions of the same mapped surroundings for the separate
// interiors. local() is a rigid transform, never a random tree distributor.
import {T,db,visibleCrowns as crowns,cos,sin,PI} from './geo.js'
import {supportedGroves} from './woodland.js'
import {lap,trackAngle,hallPoint} from './sports-layout.js'

export function backdrop(k,local,clear,ignore=[],z0=0,field=false){
 const range=field?183:144
 k.scene.fog.near=field?47:30;k.scene.fog.far=range
 k.section()
 // Far crowns are two crossing cards bounded by their sampled radii.
 const group=[]
 for(const [u,v,h,r] of [...crowns,...supportedGroves]){
  const [x,z]=local(u,v)
  if(h<3||Math.hypot(x,z-z0)>range+15||!clear(x,z,r))continue
  group.push([x,z,h,r])
 }
 if(group.length){
  const atlas=new T.TextureLoader().load('./materials/leaf-atlas.webp')
  atlas.colorSpace=T.SRGBColorSpace
  const mat=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,alphaTest:.46})
  const cards=Array.from({length:4},(_,i)=>{
   const g=new T.PlaneGeometry(),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setXY(j,.003+i*.25+.244*uv.getX(j),.506+.488*uv.getY(j))
   return g
  })
  for(const [i,[x,z,h,r]] of group.entries()){
   k.b(x,-.1,z,.24,h*.7,.24,0x5f5140)
   const width=Math.min(h,1.97*r)
   for(let j=0;j<2;j++)k.put(cards[i%4],mat,x,h*.735,z,width,h*.53,1,j?0xabc494:0x93af83,0,i+j*PI/2)
  }
 }
 // Keep whole edges outside the rectangular envelope. A simple skyward
 // elevation is preferable to clipping a neighbour through the gallery.
 for(const [id,,poly,n] of db.b){
  if(ignore.includes(id)||!n||poly.length<4)continue
  const path=poly.map(([x,z])=>local(x,z))
  if(!path.some(([x,z])=>Math.hypot(x,z-z0)<range+18))continue
  if(!clear(path))continue
  for(let i=1;i<path.length;i++){
   const [ax,az]=path[i-1],[bx,bz]=path[i]
   const dx=bx-ax,dz=bz-az,w=Math.hypot(dx,dz),a=-Math.atan2(dz,dx)
   if(w<.25)continue
   const near=Math.hypot((ax+bx)/2,(az+bz)/2-z0)<78
   const block=(y,h,depth,c)=>k.b((ax+bx)/2,y,(az+bz)/2,w+.16,h,depth,c,a)
   block(-.4,n*3.16+.4,.36,id===52514503?0x919e9f:0xd5c9ab)
   for(let f=0;f<n;f++){
    block(f*3.16-.18,.19,.56,0xaba594)
    if(!near){block(f*3.16+.85,1.24,.4,0x7e8079);continue}
    for(let u=1.52;u<w-.81;u+=3.24)k.b(ax+dx*u/w,f*3.16+.86,az+dz*u/w,1.24,1.28,.41,0x495c58,a)
   }
  }
 }
 k.section()
}

export function district(k,W,D){
 // These are alternate practice layouts in the same Gymkhana context.
 // The six-a-side pitch does not have a surveyed independent pin.
 const c=cos(trackAngle),s=sin(trackAngle)
 const local=(x,z)=>[(x+289)*c+(z+287)*s,(z+287)*c-(x+289)*s]
 const clear=(x,z,r)=>Array.isArray(x)?
  [([u])=>u>W,([u])=>u< -W,([,v])=>v>D,([,v])=>v< -D].some(t=>x.every(t)):
  Math.abs(x)>W+2+r||Math.abs(z)>D+2+r
 backdrop(k,local,clear,[52514086],0,true)
 // Match the existing oval, pavilion and blue vault on the north side.
 const bar=(p,q,y,h,d,col)=>{
  const [x,z]=local(...p),[u,v]=local(...q)
  k.b((x+u)/2,y,(z+v)/2,Math.hypot(x-u,z-v)+.03,h,d,col,-Math.atan2(v-z,u-x))
 }
 for(let i=-3;i<=3;i++){
  const r=1.18*i,n=400+2*PI*r
  let a=lap(0,r)
  for(let j=1;j<=84;j++){
   const b=lap(n*j/84,r)
   bar(a,b,.01,.013,.095,0xf2e1bf);a=b
  }
 }
 const [a,b]=db.b.find(row=>row[0]===52514086)[2].slice(2,4)
 const at=(u,offset=0)=>[a[0]+u*(b[0]-a[0]),a[1]+u*(b[1]-a[1])+offset]
 bar(a,b,0,7,2,0x45576a)
 for(let i=0;i<17;i++){
  const u=i/17
  bar(at(u,1),at(u+.056,1),.13,6.05,.46,0xa59f90)
  bar(at(u,1.31),at(u+.055,1.31),1.5,2.4,.24,0x586970)
  bar(at(u,1.29),at(u+.055,1.29),4.36,1.39,.21,0x283c47)
 }
 for(const y of [4,6.72])bar(at(0,1),at(1,1),y,.3,2.53,0xe5dbbc)
 for(let i=-19;i<=19;i++){
  const top=5.82+10.95*(1-(i/20)**2)
  bar(hallPoint(i,-24.4),hallPoint(i,24.4),0,top,1.07,Math.abs(i)>17?0xaca993:0x224a64)
  bar(hallPoint(i,-24.64),hallPoint(i,24.68),top,.27,1.15,0x63778a)
 }
 for(const y of [0,5.6])bar(hallPoint(-19,24.5),hallPoint(19,24.5),y,.64,.48,0xe5dbbc)
}
