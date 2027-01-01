import {clamp,sin,cos,PI,allowed} from './geo.js'
import {walkHeight} from './pavements.js'
import {driveYaw,threshold,roadEdge,fromPorch} from './h2-approach.js'
import {plan,rise,rows} from './h2-layout.js'
import {kit} from './h2-kit.js'
import {grounds,trees} from './h2-grounds.js'
import {dorms} from './h2-wings.js'
import {mess} from './h2-mess.js'

const floors=['Ground floor','First floor','Second floor']
const east=rows[1],friends=east.bays[2].x
const table=[13.981,-.6645]
export function h2(ui,place,resume,visit){
 const k=kit(),{scene,crowd,local}=k,world=plan(trees)
 grounds(k);dorms(k);mess(k);k.bake()
 const keys=new Set(),short=document.querySelector('#wingAction')
 const pocket=matchMedia('(pointer:coarse)').matches
 let {x,z,h,yaw,descending}=resume||{x:0,z:.77,h:0,yaw:0,descending:false}
 let patch=world.at(x,z,h),pitch=-.072,time=0,walking=false,path=[],goal='',look=0
 let leaving=false,outdoors=false
 let sitting=false,chat=-1,seat=0,turn=0,aim=0
 const stairs=()=>patch.name==='Stairs'
 const friendsDoor=()=>Math.abs(x-friends)<.82&&Math.abs(z-east.aisle)<.69
 const atSeat=()=>Math.hypot(x-table[0],z-table[1])<.44
 const room=()=>patch.bay
 const lunch=['“You got the last roti?”','“We’ve got ten minutes till class.”','“Enough time for chai at Gulloo.”']
 const buttons=[]
 for(const [id,text] of [['mess','Mess'],['court','Courtyard'],['friends','Friends'],['road','To road']]){
  const el=document.createElement('button')
  el.id=id==='road'?'h2Road':'h2'+text;el.dataset.h2=id;el.textContent=text
  el.onclick=()=>{el.blur();route(id)}
  document.querySelector('#sessionPath').append(el);buttons.push(el)
 }
 ui.title('H2 · The Wild Ones')
 function update(){
  const going=!!path.length||leaving,f=patch.floor
  if(!stairs()&&f!==1)descending=f===2
  const place=patch.name
  ui.stat(place==='Driveway'?'Hostel Road · '+Math.ceil(roadEdge-z)+' m':stairs()?'Stairs · '+Math.round(h/rise*18)+' / 36':floors[f]+' · '+place)
  ui.primary(sitting?'Stand up':'Hold to walk')
  ui.secondary(going?'Stop walk':sitting?'Talk':room()?'Step outside':friendsDoor()?'Join friends':
   place==='Mess'?(atSeat()?'Sit down':'Find a seat'):descending?'Go downstairs':'Go upstairs')
  const text=room()?'Find friends':'Explore a room'
  if(short.textContent!==text)short.textContent=text
  if(short.hidden!==(going||sitting))short.hidden=going||sitting
  for(const el of buttons){
   const id=el.dataset.h2
   const hide=going||sitting||id==='friends'&&(!!room()||friendsDoor())||id==='court'&&place==='Courtyard'||id==='mess'&&place==='Mess'
   if(el.hidden!==hide)el.hidden=hide
  }
  ui.hint(going?goal+' · Steer to take over':sitting?lunch[chat]||'Drag to look around':room()?'Drag to look around · Walk through the door to leave':
   friendsDoor()?'Chai and carrom through the orange door':stairs()?'Turn at the landing':atSeat()?'Stay for lunch':
   pocket?'Hold to walk · Drag to turn':'WASD to walk · Drag or use arrows to turn')
 }
 function stop(){path=[];look=0;leaving=false}
 function route(id){
  stop();keys.clear();walking=false;sitting=false
  const f=patch.floor
  const near=rows.filter(r=>r.side===1).sort((a,b)=>Math.abs(a.aisle-z)-Math.abs(b.aisle-z))[0]
  const row=patch.row||near
  const closest=row.bays.filter(b=>b.open).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x))[0]
  const dest={
   // At the T junction, turn down Hostel Road rather than facing the hall.
   road:[0,roadEdge,0,4.45-driveYaw,-.06,'Walking to Hostel Road'],
   study:[closest.x,row.wall+.881,f,PI,-.248,'Walking to a room'],
   outside:[room()?.x,row.aisle,f,row.side*PI/2,-.11,'Back to the verandah'],
   up:[5.48,near.aisle,Math.min(2,f+1),PI/2,-.085,'Walking upstairs'],
   down:[5.48,near.aisle,Math.max(0,f-Number(!stairs())),PI/2,-.085,'Walking downstairs'],
   friends:[friends,east.aisle,f,PI,-.133,'Finding friends'],
   mess:[13.1,-4.6,0,2.36,-.121,'Walking to the mess'],
   chair:[...table,0,PI/2,-.353,'Finding a seat'],
   court:[10.37,-11.22,0,1.003,.024,'Walking to the courtyard']
  }[id]
  const [u,v,floor,angle,tilt,description]=dest
  path=world.route(patch,x,z,u,v,floor);turn=angle;aim=tilt;goal=description
  leaving=id==='road'&&path.length>0
  if(matchMedia('(prefers-reduced-motion: reduce)').matches&&path.length){
   for(const [a,b] of path)if(!move(a,b,false))break
   patch=world.at(x,z,h)||patch
   path=[];yaw=turn;pitch=aim
  }
  update()
 }
 function move(u,v,slide){
  const dx=u-x,dz=v-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.034))
  function set(a,b){
   const p=world.step(patch,a,b)
   if(!p||b>=threshold&&!allowed(...fromPorch(a,b),.34))return false
   x=a;z=b;h=p.height(a,b,p);patch=p
   return true
  }
  for(let j=0;j<n;j++){
   const a=j===n-1?u:x+dx/n,b=j===n-1?v:z+dz/n
   if(set(a,b))continue
   if(!slide)return false
   set(a,z);set(x,b)
  }
  return true
 }
 const held=(...codes)=>Number(codes.some(key=>keys.has(key)))
 function steer(a,p,dt){
  yaw+=Math.atan2(sin(a-yaw),cos(a-yaw))*(1-Math.exp(-8.5*dt))
  pitch+=(p-pitch)*(1-Math.exp(-6*dt))
 }
 short.onclick=()=>{short.blur();route(room()?'friends':'study')}
 update()
 return {place,visited:false,
  get scene(){return outdoors?null:scene},
  get position(){return fromPorch(x,z)},
  get heading(){return yaw+driveYaw},
  get departed(){return z>=threshold&&(!leaving||(!path.length&&look<=0))},
  get exitLanding(){
   // Leave/Esc from the rooms takes the user just outside the same gate.
   // Walking across the threshold preserves the exact position and view.
   return {id:'hostel2',p:this.departed?this.position:fromPorch(0,threshold),
    yaw:this.departed?this.heading:PI+driveYaw,tilt:this.departed?pitch:-.06}
  },
  down(){stop();if(sitting){sitting=false;update();return}walking=true},
  up(){walking=false},
  release(){walking=false;keys.clear();stop();update()},
  key(key,down){
   if(!['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','ShiftLeft','ShiftRight'].includes(key))return false
   if(down){stop();keys.add(key);sitting=false}else keys.delete(key)
   return true
  },
  extra(){
   if(path.length||leaving)stop()
   else if(sitting)chat=(chat+1)%lunch.length
   else if(room())route('outside')
   else if(friendsDoor())return visit({x,z,h,yaw:PI/2,descending})
   else if(patch.name==='Mess'){
    if(atSeat()){sitting=true;chat=-1;turn=PI/2;aim=-.381;look=.84}
    else route('chair')
   }else route(descending?'down':'up')
   update()
  },
  drag(dx,dy){stop();yaw+=dx;pitch=clamp(pitch+dy,-1.26,1.13)},
  tick(cam,dt){
   time+=dt
   if(path.length){
    const [u,v]=path[0],d=Math.hypot(u-x,v-z)
    if(d<1e-6){path.shift();if(!path.length){patch=world.at(x,z,h)||patch;look=.85}}
    else{
     const a=Math.atan2(u-x,z-v),ramp=stairs()?(patch.height(x,v,patch)-h)/d:0
     steer(a,-.1+.47*ramp,dt)
     const delta=dt*(stairs()?2.54:room()?2:3.87)*clamp(cos(a-yaw)+.33,.19,1)
     const done=delta>=d
     if(!move(done?u:x+(u-x)*delta/d,done?v:z+(v-z)*delta/d,false))stop()
    }
   }else if(look>0){
    // Keep the guided turn interruptible. Free walking retains the player's heading.
    if(leaving){
     const t=clamp(1-(look-dt)/.85,0,1)
     yaw=PI+(turn-PI)*t*t*(3-2*t)
     pitch+= (aim-pitch)*(1-Math.exp(-dt*6))
    }else steer(turn,aim,dt)
    look-=dt
   }
   else if(!sitting){
    yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.26
    const f=+(walking||held('KeyW','ArrowUp'))-held('KeyS','ArrowDown'),s=held('KeyD')-held('KeyA')
    const step=dt*(held('ShiftLeft','ShiftRight')?5.1:room()?1.75:2.94)/Math.max(1,Math.hypot(f,s))
    if(f||s)move(x+(sin(yaw)*f+cos(yaw)*s)*step,z+(sin(yaw)*s-cos(yaw)*f)*step,true)
   }
   update()
   // Facing out through the entrance uses the actual campus scene. The
   // drive, gates, trees, moving traffic and grade are the same as outside.
   const street=z>=2.55||z> -1.7&&Math.abs(x)<1.5&&cos(yaw)<-.05
   if(street!==outdoors){outdoors=street;this.fresh=true}
   if(outdoors){
    const [u,v]=this.position
    cam.position.set(u,walkHeight(u,v)+1.578,v)
    cam.rotation.set(pitch,-this.heading,0,'YXZ')
    return
   }
   if(k.animate(time,x,z,h))this.fresh=true
   local.intensity=room()?4.6:patch.name==='Mess'?2.74:.41
   local.position.set(room()?room().x:x,h+2.65,room()?patch.row.front-2.1:z)
   crowd.begin()
   const person=(id,u,y,v,a,kind,talk=false)=>{
    const d=Math.hypot(x-u,z-v)
    if(d>33||d<.46&&Math.abs(h-y)<2)return
    crowd.root(u,y,v,a)
    crowd.human(id,kind,time+id,time*1.17,d,talk)
   }
   for(const [j,[u,v,a]] of [[16.237,-.6645,PI/2],[16.237,.2645,PI/2],[14.403,.2645,-PI/2],[20.197,2.1225,PI/2],[24.637,-2.5225,PI/2],[22.803,-2.5225,-PI/2],[31.203,9.0645,-PI/2]].entries())
    person(18+j,u,.013,v,-a,'sit',Math.floor(time*.43)%3===j%3)
   if(z> -22&&x>1)for(let j=0;j<3;j++)for(let i=0;i<4;i++){
    const u=[23.72,32.12,19.28][j],v=[8.6,-.2,17.4][j]
    const side=i%2?1:-1
    person(52+j*4+i,u+side*.917,.013,v+(Math.floor(i/2)-.5)*.929,-side*PI/2,'sit',i===Math.floor(time*.52)%4)
   }
   for(let i=0;i<3;i++){
    const angle=i*2*PI/3
    person(15+i,17.2+.921*sin(angle),0,-14.56+.921*cos(angle),-angle,'talk',Math.floor(time*.63)%3===i)
    person(27+i,15.732+i*9.3,i*rise,-28.94,PI/2,'talk')
    person(47+i,16.92+i*9.3,i*rise,-28.94,-PI/2,'talk',true)
    const cycle=(time*1.17+i*21)%64
    person(33+i,-5.6-Math.abs(cycle-32),i*rise,-21.876,cycle<32?PI/2:-PI/2,'walk')
   }
   crowd.finish()
   seat+=(+sitting-seat)*(1-Math.exp(-6*dt))
   cam.position.set(x+seat*.383,h+1.578-seat*.372,z);cam.rotation.set(pitch,-yaw,0,'YXZ')
  },
  destroy(){short.onclick=null;for(const el of buttons)el.remove();k.destroy()}
 }
}
