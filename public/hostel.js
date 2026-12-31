import {wing,storey,landing,turn} from './hostel-wing.js'
import {clamp,sin,cos,PI} from './geo.js'

const floors=['Ground floor','First floor','Second floor']
const roomAt=(x,z)=>z<1.42&&(Math.abs(x-5)<2||Math.abs(x+3)<2)
const stair=(x,z)=>z<landing&&x>=-.68&&x<=2.68
const lounge=(x,z)=>Math.abs(x-9)<1.1&&z<2.67
// Pick the surface connected to the previous step, including on the return
// flight. Substeps prevent jumping the rail or changing floors through a slab.
function floorAt(x,z,h){
 const f=Math.round(h/storey),base=f*storey
 if(z>=landing){
  if(z>3.48)return !f&&Math.abs(x)<1.09&&z<6.58?0:null
  if(x< -8.57||x>14.57)return null
  if(z<1.55&&!(f<2&&Math.abs(x)<.65||f>0&&Math.abs(x-2)<.65||
    Math.abs(x-5)<.39||Math.abs(x+3)<.39))return null
  if(z>2.58&&x>11.36&&x<13.54)return null
  return base
 }
 if(stair(x,z)){
  if(z< -3.28)return null
  const r=clamp((landing-z)/(landing-turn),0,1)
  let v
  if(z<turn-.22)v=Math.floor(h/storey)+.5
  else if(Math.abs(x)<.65)v=Math.floor(h/storey+.1)+r/2
  else if(Math.abs(x-2)<.65)v=Math.ceil(h/storey-.1)-r/2
  else return null
  if(v<0||v>2)return null
  return v*storey
 }
 for(const center of [-3,5]){
  const u=x-center
  if(z>-.46&&Math.abs(u)<.39)return base
  if(z<=-.46&&z> -1.83&&u> -1.5&&u<.5)return base
  if(z<=-1.83&&z> -2.35&&u>-.84&&u<-.28)return base
 }
 return null
}
export function hostel(ui,place,resume,visit){
 const model=wing(place),keys=new Set(),touch=matchMedia('(pointer:coarse)').matches
 let {x,z,h,yaw}=resume||{x:0,z:6.31,h:0,yaw:0},pitch=-.06,time=0,walking=false
 let descending=false,path=[],turnTo=0,goal='',lookTime=0
 const label=typeof place.hostel==='number'?'Hostel '+place.hostel:place.name
 ui.title(place.id==='hostel2'?'H2 · The Wild Ones':label)
 ui.primary('Hold to walk')
 const short=document.querySelector('#wingAction')
 const onStair=()=>stair(x,z),floor=()=>Math.round(h/storey)
 function update(){
  const f=floor(),inside=roomAt(x,z),steps=onStair(),at=lounge(x,z)
  ui.stat(steps?'Stairs · '+Math.round(h/storey*18)+' / 36':floors[f]+(inside?(x>0?' · Study room':' · Hostel room'):z>4?' · Entrance':' · Verandah'))
  const going=path.length>0
  if(h===0)descending=false
  if(h===storey*2)descending=true
  ui.secondary(going?'Stop walk':inside?'Step outside':at?'Join friends':descending?'Go downstairs':'Go upstairs')
  const target=inside?'Find friends':at?'Explore a room':x<7&&!steps&&z<3.55?'Explore a room':'Find friends'
  if(short.textContent!==target)short.textContent=target
  short.hidden=going
  ui.hint(going?goal+' · Steer to take over':inside?'Drag to look around · Step back through the door':at?'Chai and carrom through the orange door':steps?'Turn at the landing · Drag to look':touch?'Hold to walk · Drag to turn':'WASD to walk · Drag or use arrows to turn')
 }
 function stop(){path=[];lookTime=0}
 function route(dest){
  stop();keys.clear();walking=false
  const to=(u,v)=>path.push([u,v])
  const stairs=onStair(),up=dest!=='down'
  if(stairs){
   if(z<turn-.22){to(x,-2.6)}
   else if((x<1)===up){to(x<1?0:2,-2.6)}
   if(z<turn-.22||(x<1)===up)to(up?2:0,-2.6)
   to(up?2:0,2.42)
  }else if(roomAt(x,z)){
   const u=x>0?5:-3
   if(z< -1.24)to(x,-1.24)
   to(u,Math.min(z,.8));to(u,2.42)
  }else if(z>3.45)to(0,2.42)
  else to(x,2.42)
  if(dest==='up'||dest==='down'){
   const a=up?0:2,b=2-a
   if(!stairs){to(a,2.42);to(a,-2.6);to(b,-2.6);to(b,2.42)}
   turnTo=PI*.5;goal=up?'Walking upstairs':'Walking downstairs'
  }else if(dest==='friends'){
   to(9,2.42);to(9,1.91);turnTo=0;goal='Finding the chai room'
  }else if(dest==='study'){
   to(5,2.42);to(5,.46);turnTo=.35;goal='Walking into the study room'
  }else{turnTo=PI*.5;goal='Returning to the verandah'}
  update()
 }
 function move(dx,dz){
  let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.043))
  for(let i=0;i<n;i++){
   for(const axis of [0,1]){
    const X=axis?x:x+dx/n,Z=axis?z+dz/n:z
    const H=floorAt(X,Z,h)
    if(H!==null&&Math.abs(H-h)<.12){x=X;z=Z;h=H}
   }
  }
 }
 const steer=(a,dt)=>{yaw+=Math.atan2(sin(a-yaw),cos(a-yaw))*(1-Math.exp(-9*dt))}
 const held=(...codes)=>+codes.some(k=>keys.has(k))
 short.onclick=()=>{short.blur();route(short.textContent==='Explore a room'?'study':'friends')}
 update()
 return {
  scene:model.scene,place,visited:false,
  down(){stop();walking=true},up(){walking=false},
  release(){walking=false;keys.clear();stop();update()},
  key(k,down){
   if(!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(k))return false
   if(down){stop();keys.add(k)}else keys.delete(k)
   return true
  },
  extra(){
   if(path.length)stop()
   else if(roomAt(x,z))route('outside')
   else if(lounge(x,z))return visit({x,z,h,yaw:PI*.5})
   else route(descending?'down':'up')
   update()
  },
  drag(dx,dy){stop();yaw+=dx;pitch=clamp(pitch+dy,-1.21,1.1)},
  tick(cam,dt){
   time+=dt
   if(path.length){
    const [u,v]=path[0],d=Math.hypot(u-x,v-z)
    if(d<.012){path.shift();if(!path.length)lookTime=.7}
    else{
     const a=Math.atan2(u-x,z-v),prev=d
     steer(a,dt)
     const d1=Math.min(d,dt*(onStair()?2.39:3.1)*clamp(cos(a-yaw)+.22,.2,1))
     move((u-x)*d1/d,(v-z)*d1/d)
     if(dt>0&&Math.hypot(u-x,v-z)>=prev-1e-7)stop()
     const slope=onStair()&&z>turn?cos(a)*(x<1?1:-1):0
     pitch+=(-.12+.27*slope-pitch)*(1-Math.exp(-5*dt))
    }
   }else if(lookTime>0){
    lookTime-=dt;steer(turnTo,dt)
    pitch+=((roomAt(x,z)?-.35:-.1)-pitch)*(1-Math.exp(-6*dt))
   }else{
    yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.23
    const f=+(walking||held('KeyW','ArrowUp'))-held('KeyS','ArrowDown'),s=held('KeyD')-held('KeyA')
    const step=dt*2.74/Math.max(1,Math.hypot(f,s))
    move((sin(yaw)*f+cos(yaw)*s)*step,(sin(yaw)*s-cos(yaw)*f)*step)
   }
   update();model.animate(time)
   cam.position.set(x,h+1.57,z);cam.rotation.set(pitch,-yaw,0,'YXZ')
  },
  destroy(){short.onclick=null;model.destroy()}
 }
}
