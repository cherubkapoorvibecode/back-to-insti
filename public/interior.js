import {PI,sin,cos,clamp} from './geo.js'
import {wayfinder} from './wayfinder.js'
import {rise} from './h2-layout.js'
const $=q=>document.querySelector(q)
const element=(tag,text,parent)=>{
 const el=document.createElement(tag)
 if(text)el.textContent=text
 if(parent)parent.append(el)
 return el
}
export function routePanel(label,body){
 const menu=element('dialog',null,document.body)
 menu.className='innerGuide'
 menu.setAttribute('aria-labelledby','innerName')
 const close=element('button','×',menu);close.className='close'
 close.setAttribute('aria-label','Close');close.onclick=()=>menu.close()
 element('h2',label,menu).id='innerName'
 const btn=(parent,id,text,fn)=>{
  const el=element('button',text,parent)
  el.dataset.to=id;el.onclick=()=>{menu.close();fn()}
  return el
 }
 body(menu,btn,element)
 menu.onclose=()=>menu.remove()
 menu.showModal()
 return menu
}
// Walk and guide use the same patches. Short steps keep free steering from
// cutting through a wall at the minimum frame rate.
export function interior(k,ui,place,opts){
 const {world,start,profile}=opts
 const keys=new Set(),session=$('#session'),short=$('#wingAction'),pad=$('#sessionPath')
 const [sx,sz,sf,sa,sp]=start
 let x=sx,z=sz,h=sf*rise,yaw=sa,pitch=sp,patch=world.at(x,z,h),clock=0
 let disposed=false,walking=false,path=[],heading=0,tilt=0,align=0,goal='',seated=false,lower=0,reply='',menu
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const instant=()=>reduced||session.dataset.quick==='yes'
 let placeName='',lastStat='',arrival=''
 const point=()=>({x,z,h,yaw,pitch,patch,floor:patch.floor,placeName,seated,reply,clock})
 const diagram=wayfinder(world,session,short)
 const buttons=[]
 session.classList.add('indoors')
 short.hidden=false
 const status=element('div',null,session)
 status.className='walkStatus';status.role='status'
 short.setAttribute('aria-haspopup','dialog')
 short.textContent=profile?'Floor guide':'Hall guide'
 function button(id,text,fn){
  const el=element('button',text,pad)
  el.dataset.direct=id;el.onclick=()=>{el.blur();fn()};buttons.push(el)
  return el
 }
 const action=button('main',opts.action,()=>opts.main(api))
 const quick=button('skip','Arrive now',()=>arrive())
 function stop(){
  keys.clear();path=[];align=0;walking=seated=false;reply=arrival=''
 }
 function move(u,v,slide=false){
  const n=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.032)),dx=(u-x)/n,dz=(v-z)/n
  const set=(a,b)=>{
   const p=world.step(patch,a,b)
   if(!p)return false
   patch=p;x=a;z=b;h=p.height(x,z,p)
   return true
  }
  for(let j=1;j<=n;j++){
   const a=j===n?u:x+dx,b=j===n?v:z+dz
   if(set(a,b))continue
   if(!slide)return false
   set(a,z);set(x,b)
  }
  return true
 }
 function arrive(){
  for(const [u,v] of path)if(!move(u,v)){
   stop();reply='Please turn back to the aisle';update();return
  }
  path=[];patch=world.at(x,z,h)||patch;yaw=heading;pitch=tilt;align=0;arrival=goal;update()
 }
 function go([u,v,f,a=0,p=-.09],name,skip=false){
  stop()
  path=world.route(patch,x,z,u,v,f)
  heading=a;tilt=p;goal=name
  if(!path.length)reply='No clear path from here'
  else if(skip||instant())return arrive()
  update()
 }
 const api={point,go,button,stop,respond(text,sit=false,a=yaw,p=pitch){
  reply=text;seated=sit;heading=a;tilt=p
  if(reduced){yaw=a;pitch=p}else align=.7
  update()
 }}
 short.onclick=()=>{
  stop();update()
  menu=routePanel(opts.title,(box,btn,el)=>{
   opts.menu(api,box,btn,el)
   const label=el('label',null,box),check=el('input',null,label)
   check.type='checkbox';check.id='skipMotion'
   check.checked=reduced||session.dataset.quick==='yes';check.disabled=reduced
   check.onchange=()=>{session.dataset.quick=check.checked?'yes':'no'}
   label.append(' Skip guided camera motion')
   const link=el('a','Sources and estimates ↗',box);link.href='./field-guide.html#'+(profile?profile.slug:'sports')
   link.rel='noopener';link.target='_blank'
  })
 }
 function update(){
  if(disposed)return
  const going=!!path.length
  placeName=patch.name
  diagram.draw(x,z,yaw,patch,path)
  const info=opts.describe(point()),stat=info.stat||placeName
  if(lastStat!==stat){ui.stat(stat);lastStat=stat}
  ui.primary(seated?'Stand up':'Hold to walk')
  ui.secondary(going?'Stop walk':info.secondary)
  ui.hint(going?'To '+goal+' · Steer to take over':reply||info.hint)
  if(action.hidden!==going)action.hidden=going
  if(quick.hidden===going)quick.hidden=!going
  if(!going&&info.action&&action.textContent!==info.action)action.textContent=info.action
  if(session.dataset.location!==placeName)session.dataset.location=placeName
  if(session.dataset.arrival!==arrival){
   session.dataset.arrival=arrival
   status.textContent=arrival?'Arrived · '+stat:''
  }
 }
 function turn(a,p,dt){
  yaw+=Math.atan2(sin(a-yaw),cos(a-yaw))*(1-Math.exp(-9*dt))
  pitch+=(p-pitch)*(1-Math.exp(-7*dt))
 }
 const held=(...codes)=>Number(codes.some(c=>keys.has(c)))
 ui.title(opts.title);update()
 const game={scene:k.scene,place,visited:false,fresh:true,
  down(){const rise=seated;stop();walking=!rise;update()},
  up(){walking=false},
  release(){stop();update()},
  key(code,down){
   if(!/^(Key[WASD]|Arrow(Left|Right|Up|Down)|Shift(Left|Right)|Page(Up|Down))$/.test(code))return false
   if(down){path=[];align=0;reply=arrival='';seated=false;keys.add(code)}else keys.delete(code)
   return true
  },
  extra(){if(path.length)stop();else opts.extra(api);update()},
  drag(dx,dy){path=[];align=0;yaw+=dx;pitch=clamp(pitch+dy,-1.26,1.12)},
  tick(cam,dt){
   clock+=dt
   if(path.length){
    const [u,v]=path[0],d=Math.hypot(u-x,v-z)
    if(d<.000001){
     path.shift()
     if(!path.length){patch=world.at(x,z,h)||patch;align=.75;arrival=goal}
    }else{
     const a=Math.atan2(u-x,z-v),ramp=patch.name==='Stairs'?(patch.height(x,v,patch)-h)/d:0
     turn(a,-.078+.43*ramp,dt)
     const s=dt*(ramp?2.64:patch.bay?2.08:4.06)*clamp(cos(a-yaw)+.35,.18,1)
     if(!move(s>=d?u:x+(u-x)*s/d,s>=d?v:z+(v-z)*s/d))stop()
    }
   }else if(align>0){align-=dt;turn(heading,tilt,dt)}
   else{
    yaw+=(held('ArrowRight')-held('ArrowLeft'))*dt*2.08
    pitch=clamp(pitch+(held('PageUp')-held('PageDown'))*dt,-1.26,1.12)
    const f=+(walking||held('KeyW','ArrowUp'))-held('KeyS','ArrowDown'),s=held('KeyD')-held('KeyA')
    const step=dt*(held('ShiftLeft','ShiftRight')?5.1:patch.bay?1.69:3.04)/Math.max(1,Math.hypot(f,s))
    if(f||s)move(x+(sin(yaw)*f+cos(yaw)*s)*step,z+(sin(yaw)*s-cos(yaw)*f)*step,true)
   }
   update()
   if(k.animate(clock,x,z,h))game.fresh=true
   if(opts.animate?.(point(),dt))game.fresh=true
   lower=reduced?+seated:lower+(+seated-lower)*(1-Math.exp(-7*dt))
   cam.position.set(x,h+1.58-lower*.437,z)
   cam.rotation.set(pitch,-yaw,0,'YXZ')
  },
  destroy(){
   disposed=true;diagram.destroy();status.remove();menu?.remove();short.onclick=null;short.removeAttribute('aria-haspopup')
   for(const b of buttons)b.remove()
   session.classList.remove('indoors');delete session.dataset.arrival;delete session.dataset.location
   opts.destroy?.();k.destroy()
  }
 }
 return game
}
