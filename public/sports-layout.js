import {start,top,entryHeight} from './oat-entry.js'
// Shared drawing, camera and runner coordinates. Distances are in metres.
// OSM 5880343475 is inside way 52511856, a broad outline for the whole SAC.
// Keep the two outdoor courts east of it. The courtyard edges are estimates.
const a=Math.atan2(26.7,65.9)
export const C=Math.cos(a),S=Math.sin(a),angle=a
export function oat(u,v){return [-177.7+(u+13)*C+v*S,-323.4+(u+13)*S-v*C]}
export const local=(x,z)=>[(x+177.7)*C+(z+323.4)*S-13,(x+177.7)*S-(z+323.4)*C]
// The access road (way 470039611) ends at u≈−40,v≈22. No map locates
// the door. Align the right-hand opening to that approach as an estimate.
export const sac=(across,depth)=>oat(-24+depth,24.8-across)
export const sacYaw=angle+Math.PI/2
export function courtCut(ring){
 // Leave the south side open to the grounds. No new roads.
 // Recess the west wing for a walking aisle from the mapped access road.
 ring.splice(-4,4,oat(-24,39),oat(20,39),oat(20,0))
 ring[0]=ring.at(-1)
}
export function theatre(x,z){
 if(x< -194||x> -128||z< -368||z> -291)return false
 const [u,v]=local(x,z)
 return u> -24&&u<20&&v<39&&(v>=0||v>start&&Math.abs(u)<5)
}
export const rows=7,rise=top/rows,tread=10.3/rows
// South edge of the hall, aligned to the mapped wall from walks.js.
export function sportsHeight(x,z,ground){
 if(x>-272.73&&x< -269.27&&z<=-362&&z>=-366.45)
  return ground+.12*Math.min(3,1+Math.floor((-362-z)/.42))
 if(x>=-384&&x<=-296&&z>=-369.1&&z<=-361.7){
  const dx=x+383.2,dz=z+369.1,t=Math.atan2(2.5,86.5)
  const u=dx*Math.cos(t)+dz*Math.sin(t),v=dz*Math.cos(t)-dx*Math.sin(t)
  if(u>=0&&u<=86.54&&v>=1.74&&v<=4.685)
   return ground+.99-.216*Math.max(0,Math.floor((v-2.325)/.59))
 }
 return oatHeight(x,z,ground)
}
export function oatHeight(x,z,ground){
 if(x< -194||x> -128||z< -368||z> -291)return ground
 const [u,v]=local(x,z)
 if(u< -24||u>=20||v<start||v>39)return ground
 if(v>=-.82&&v<.1&&Math.abs(u)>4.65)return ground+top
 if(u< -20){
  if(v<0||v>=10.4)return ground
  return ground+rise*Math.min(rows,Math.ceil((10.4-v)/tread*2)/2)
 }
 const U=Math.abs(u)
 if(v<.1)return ground+entryHeight(u,v)
 if(v<10.4){
  const step=(v-.1)/tread
  return ground+rise*(rows-(U<1.22?Math.floor(step*2)/2:Math.floor(step)))
 }
 if(U>=9&&v<29)return ground+rise*Math.min(rows,1+Math.floor((U-9)/tread))
 if(U>4.64&&U<7.98&&v>=28.18&&v<30)return ground+.04+Math.min(6,1+Math.floor((v-28.18)/.296))*.162
 if(U<9&&v>=30&&v<37.4)return ground+1.02
 if(v<30)return ground+.04
 return ground
}
export const trackAngle=.36
export function field(u,v){
 const t=trackAngle
 return [-289+u*Math.cos(t)-v*Math.sin(t),-287+v*Math.cos(t)+u*Math.sin(t)]
}
// Exact centreline distance. Lane count, orientation and placement are illustrative.
const radius=38.2,straight=(400-Math.PI*2*radius)/2
export function lap(s,lane=0){
 const r=radius+lane,turn=Math.PI*r,length=2*(straight+turn),h=straight/2
 s=((s%length)+length)%length
 if(s<straight)return field(s-h,-r)
 s-=straight
 if(s<turn)return field(h+r*Math.sin(s/r),-r*Math.cos(s/r))
 s-=turn
 if(s<straight)return field(h-s,r)
 s-=straight
 return field(-h-r*Math.sin(s/r),r*Math.cos(s/r))
}
export function sprint(s,lane=0){
 const t=.331
 return [-356.5-s*Math.sin(t)+lane*Math.cos(t),-335.1+s*Math.cos(t)+lane*Math.sin(t)]
}
export function paintSport(lc,mc){
 for(const ctx of [lc,mc]){
  const line=(pts,width,col)=>{
   ctx.beginPath()
   for(const pt of pts)ctx.lineTo(...pt)
   ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke()
  }
  ctx.save();ctx.lineCap='butt'
  const oval=Array.from({length:401},(_,i)=>lap(i))
  line(oval,7.4,ctx===mc?'#bdaf8b':'#a29e65')
  line([sprint(0),sprint(100)],5.1,'#aa5945')
  ctx.beginPath()
  for(const [u,v] of [[-24,0],[20,0],[20,39],[-24,39]])ctx.lineTo(...oat(u,v))
  ctx.fillStyle=ctx===mc?'#e2c1a1':'#b79775';ctx.fill()
  line([oat(0,-14.7),oat(0,0)],9.5,'#b79775')
  line([sac(2.92,-15.8),sac(2.92,1.8)],6.2,ctx===mc?'#e2d6c4':'#736f63')
  line([sac(2.92,1.8),oat(-22,1.5)],3.5,'#c09b82')
  if(ctx===mc)for(let r=0;r<4;r++){
   line([oat(-14-r,25),oat(-14-r,6-r),oat(14+r,6-r),oat(14+r,25)],.8,'#966a4b')
  }
  ctx.restore()
 }
}

// Way 556314740 covers the pool-side badminton hall in IITB's sports diagram.
// Fit the straight sides only. Leave the curved end aprons walkable.
export const hallAngle=.089
export const hallPoint=(u,v)=>[-262.1+u*Math.cos(hallAngle)-v*Math.sin(hallAngle),-396.1+u*Math.sin(hallAngle)+v*Math.cos(hallAngle)]
export const hallFloor=[[-19,-24.4],[19,-24.4],[19,24.4],[-19,24.4],[-19,-24.4]].map(p=>hallPoint(...p))
