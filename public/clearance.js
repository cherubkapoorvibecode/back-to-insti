// A vehicle is a swept row of discs. Use the same envelopes for steering,
// automated travel and yielding. Positive space means the silhouettes clear.
import {sin,cos,clamp} from './geo.js'
const sizes={auto:[.71,.62],bike:[.36,.565],walk:[.32,0],person:[.31,0],bus:[1.13,2.3]}
export function shape(kind,x,z,dir=0){
 const [r,h]=sizes[kind]||sizes.person
 return {x,z,r,h,s:sin(dir)*h,c:-cos(dir)*h}
}
export function gap(a,b){
 const x=a.x-b.x,z=a.z-b.z,r=a.r+b.r
 if(Math.abs(x)>a.h+b.h+r+4||Math.abs(z)>a.h+b.h+r+4)return 5
 let best=1e8
 // Endpoint to segment distances plus the centre for near-perpendicular passes.
 for(const k of a.h?[-1,0,1]:[0]){
  const dx=x+k*a.s,dz=z+k*a.c,f=b.h?clamp((dx*b.s+dz*b.c)/(b.h*b.h),-1,1):0
  best=Math.min(best,(dx-f*b.s)**2+(dz-f*b.c)**2)
 }
 if(b.h)for(const k of [-1,0,1]){
  const dx=x+k*b.s,dz=z+k*b.c,f=a.h?clamp((dx*a.s+dz*a.c)/(a.h*a.h),-1,1):0
  best=Math.min(best,(dx-f*a.s)**2+(dz-f*a.c)**2)
 }
 return Math.sqrt(best)-r
}
export function obstacleSystem(){
 let actors=[]
 const nearest=(body,range=5)=>{
  let d=range
  for(const other of actors)d=Math.min(d,gap(body,other))
  return d
 }
 return {
  begin(){actors=[]},
  add(body){actors.push(body)},
  clear(x,z,angle,mode){return nearest(shape(mode===2?'auto':'bike',x,z,angle))},
  // A following vehicle can be closer than the desired margin. Only
  // constrain moves which would reduce the gap to that particular body.
  permits(x,z,yaw,nx,nz,dir,mode,margin=.18){
   const kind=mode===2?'auto':'bike',a=shape(kind,x,z,yaw),b=shape(kind,nx,nz,dir)
   for(const o of actors){
    const d=gap(b,o)
    if(d<margin&&d+1e-6<gap(a,o))return false
   }
   return true
  },
  brake(x,z,yaw,mode,speed,goal){
   const sign=Math.sign(goal||speed),kind=mode===2?'auto':'bike'
   const ahead=Math.min(11,Math.abs(speed)*.73+1.18)
   for(let i=.16;i<ahead;i+=.28){
    const body=shape(kind,x+sign*i*sin(yaw),z-sign*i*cos(yaw),yaw)
    if(nearest(body)<.27)return sign*Math.min(Math.abs(goal),Math.max(0,(i-.51)*1.7))
   }
   return goal
  }
 }
}
