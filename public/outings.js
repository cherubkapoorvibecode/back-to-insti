import {T,PI,TAU,cos,sin,alt,route,clamp,mix,dist,db} from './geo.js'
import {roofs} from './scene.js'
import {hoops,swim} from './sports.js?v=8'
import {classroom} from './classroom.js?v=2'
import {setWeather,weather} from './monsoon.js'
import {carrom} from './carrom.js'
import {hallVisit} from './hall-visit.js'
import {h2} from './h2.js'
import {roomOf} from './teaching.js'
import {chaiRoom} from './h2-room.js'
import {residenceVisit} from './residence-visit.js'

const $=s=>document.querySelector(s)
const write=(id,s)=>{const el=$(id);if(el.textContent!==s)el.textContent=s}
const ui={
 title:s=>write('#gameTitle',s),hint:s=>write('#gameHint',s),
 lock:flag=>{$('#gamePlay').disabled=flag},
 stat:s=>write('#gameStat',s),primary:s=>write('#gamePlay',s),secondary:s=>write('#gameExtra',s),
 meter:(f,aim,width)=>{
  const el=$('#gauge');el.hidden=false
  $('#targetZone').hidden=!aim
  if(aim){$('#targetZone').style.left=(aim-width)*100+'%';$('#targetZone').style.width=width*200+'%'}
  $('#progress').style.width=f*100+'%'
  if(aim)el.style.setProperty('--release',f*100+'%')
 }
}
function terrace(type){
 const bridge=type==='bridge'
 const id=bridge?52511749:type==='civil-eng'?315588849:52511405
 const {roof}=roofs.get(id)
 // Estimate an eye height at one of the upper link windows, looking out.
 const points=bridge?[[-1043.7,-254.68,-2.63],[-1068.6,-281.45,-2.5],[-1035.8,-262.54,.29]]:type==='civil-eng'?[[122,-60.6,-1.48],[176,-63.4,-.76],[195.5,-85.47,1.72]]:
  [[224.9,-136.1,-1.86],[259.6,-137.3,2.96],[222.8,-179.1,-.94]]
 let yaw=points[0][2],pitch=-.226,k=0,dusk=weather.preset==='gold'?.92:.36
 ui.title(bridge?'H13 · Sky bridge':type==='civil-eng'?'Civil terrace':'IDC terrace')
 ui.stat('View 1 of 3');ui.primary('Next view');ui.secondary(dusk>.5?'Daylight':'Evening');ui.hint('Drag to look around')
 return {
  get visited(){return type==='idc'},get view(){return k},
  down(){k=(k+1)%points.length;yaw=points[k][2];pitch=-.226;ui.stat('View '+(k+1)+' of 3');ui.hint('Drag to look around')},
  extra(){setWeather('day');dusk=dusk>.5?0:1;ui.secondary(dusk?'Daylight':'Evening')},
  drag(dx,dy){yaw+=dx;pitch=clamp(pitch+dy,-1.17,.86)},
  tick(cam){const [x,z]=points[k];cam.position.set(x,bridge?roof-8.8:roof+1.712,z);cam.rotation.set(pitch,-yaw,0,'YXZ')},
  get dusk(){return dusk},
  get position(){return points[k].slice(0,2)}
 }
}
function walkHill(places){
 const start=places.find(q=>q.id==='hill'),summit=places.find(q=>q.id==='lookout')
 const path=route(start.p,summit.p,0)
 let len=0,meters=[0],elapsed=0,playing=true,angle=start.yaw,pitch=.05,turn=0,done=false,light=.18
 path.slice(1).forEach((p,i)=>{len+=dist(p,path[i]);meters.push(len)})
 function point(s){
  s=clamp(s,0,len)
  let i=1;while(i<meters.length-1&&s>meters[i])i++
  const f=(s-meters[i-1])/(meters[i]-meters[i-1]||1)
  return path[i-1].map((x,j)=>mix(x,path[i][j],f))
 }
 ui.title('Sameer Hill · Ridge walk');ui.primary('Pause');ui.secondary('Lookout');ui.hint('Follow the trail · Drag to look')
 return {
  get visited(){return true},get summit(){return done},
  down(){if(done){elapsed=turn=0;done=false;playing=true;light=.18;ui.secondary('Lookout')}else playing=!playing;ui.primary(playing?'Pause':'Continue')},
  extra(){if(done){setWeather('day');light=light>.5?0:.84;ui.secondary(light?'Daylight':'Evening')}else elapsed=len},
  drag(dx,dy){turn+=dx;pitch=clamp(pitch+dy,-.69,.55)},
  tick(cam,dt){
   if(playing)elapsed=Math.min(len,elapsed+dt*3.34)
   if(elapsed===len&&!done){done=true;playing=false;turn=0;pitch=-.132;ui.hint('Powai below · Drag for the panorama');ui.primary('Walk again');ui.secondary('Evening')}
   const [x,z]=point(elapsed),[X,Z]=point(elapsed+5.4)
   const target=done?summit.yaw:Math.atan2(X-x,z-Z)
   angle+=Math.atan2(sin(target-angle),cos(target-angle))*(1-Math.exp(-dt*(done?1.48:4)))
   cam.position.set(x,alt(x,z)+1.59,z)
   cam.rotation.set(pitch,-angle-turn,0,'YXZ')
   ui.meter(elapsed/len);ui.stat(done?'Lookout':Math.round(len-elapsed)+' m to go')
  },
  get position(){return point(elapsed)},get heading(){return angle},
  get dusk(){return light}
 }
}
export function outings(scene,places,leave,lakeLife){
 const match=carrom()
 let game=null,kind='',pointer=null,local=null,duel=null
 const play=$('#gamePlay'),extra=$('#gameExtra'),box=$('#session'),nearby=$('#localPlay')
 const start=(id,place,fixture,landing)=>{
  finish();kind=id;box.hidden=false;$('#ui').classList.add('playing')
  $('#look').focus({preventScroll:true})
  duel=fixture
  box.classList.toggle('duel',!!duel)
  $('#matchBoard').hidden=!duel
  $('#sportLeague').hidden=!!duel||!['courts','pool'].includes(id)
  extra.hidden=!!duel&&id==='courts'
  $('#gauge').hidden=true;ui.hint('');ui.stat('');ui.title('')
  if(id==='crocodile'){
   box.classList.add('lakeRide')
   $('#gameExit').firstChild.textContent='To shore '
   game=lakeLife.ride(ui,place)
   return
  }
  const wing=$('#wingAction')
  if(id.startsWith('hall:')){
   kind='hall'
   game=hallVisit(ui,place,id.slice(5),next=>start('hall:'+next,place))
   return
  }
  if(id==='hostel'){
   wing.hidden=false
   const walk=place.id==='hostel2'?h2:residenceVisit
   game=walk(ui,place,landing,point=>start('room',place,null,point))
   game.fresh=true
   return
  }
  game=id==='classroom'?classroom(ui,place):id==='courts'?hoops(scene,ui,duel):id==='pool'?swim(scene,ui,duel):id==='room'?chaiRoom(ui,place):id==='hill'?walkHill(places):terrace(id)
  if(kind==='classroom'){
   wing.hidden=false;wing.textContent='Rooms'
  }
  if(kind==='room'){
   match.offer(game)
   wing.hidden=false;wing.textContent=landing?'Back to corridor':'Explore hostel'
   wing.onclick=()=>{wing.blur();start('hostel',place,null,landing)}
  }
 }
 function finish(){
  duel=null;ui.lock(false)
  $('#gauge').classList.remove('caught')
  box.classList.remove('duel')
  $('#matchBoard').hidden=$('#sportLeague').hidden=true;extra.hidden=false
  if(kind==='crocodile'){box.classList.remove('lakeRide');$('#gameExit').firstChild.textContent='Leave '}
  if(kind==='room')match.offer(null)
  game?.destroy?.();$('#wingAction').hidden=true;$('#wingAction').onclick=null;game=null;pointer=null;kind='';box.hidden=true;$('#ui').classList.remove('playing')
 }
 const end=()=>{const landing=game?.exitLanding;finish();leave(landing);(nearby.hidden?$('#explore'):nearby).focus({preventScroll:true})}
 const exit=()=>duel?duel.pause():end()
 $('#gameExit').onclick=exit
 play.onpointerdown=e=>{e.preventDefault();play.setPointerCapture(e.pointerId);game?.down()}
 play.onpointercancel=()=>game?.release?.()
 play.onlostpointercapture=()=>game?.up?.()
 play.onclick=e=>{if(e.detail===0){game?.down();game?.up?.()}}
 extra.onclick=()=>{extra.blur();game?.extra()}
 const layer=$('#look')
 layer.onpointerdown=e=>{layer.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]}
 layer.onpointermove=e=>{if(pointer){game?.drag?.((e.clientX-pointer[0])*.005,(pointer[1]-e.clientY)*.004);pointer=[e.clientX,e.clientY]}}
 layer.onlostpointercapture=()=>pointer=null
 function keyboard(e){
  if(match.active)return true
  if(!game)return false
  const down=e.type==='keydown',k=e.code
  if(game.key?.(k,down)){e.preventDefault();return true}
  if((e.target.matches('#session button:focus-visible')&&e.target!==play||e.target===extra||e.target.matches('#sportLeague:focus-visible,#gameExit:focus-visible,[data-h2]:focus-visible'))&&(k==='Space'||k==='Enter'))return true
  if(e.repeat&&['Space','KeyW','KeyE'].includes(k))return true
  if(k==='Escape'&&down){e.preventDefault();exit()}
  else if(k==='Space'||k==='KeyW'){
   e.preventDefault()
   if(down)game.down();else game.up?.()
  }else if(down&&k==='KeyE')game.extra()
  else if(down&&k.startsWith('Arrow')){game.drag?.((k==='ArrowRight'?1:k==='ArrowLeft'?-1:0)*.09,(k==='ArrowUp'?1:k==='ArrowDown'?-1:0)*.06);e.preventDefault()}
  return true
 }
 function suggest(x,z,disabled,launch,watching){
  nearby.dataset.hostel=''
  if(!disabled&&dist([x,z],[-494,221])<10){
   nearby.hidden=false;nearby.textContent='Ride a crocodile'
   nearby.onclick=()=>launch(places.find(p=>p.id==='boat'),'crocodile')
   return
  }
  disabled=disabled||watching
  let best=Infinity,q=null
  for(const p of places){
   if(!['courts','pool','hill','civil-eng','idc','classroom','lhc3'].includes(p.id)&&!p.hostel&&!p.tour)continue
   const d=Math.min(dist([x,z],p.p),p.door?dist([x,z],p.door):Infinity,p.porch?dist([x,z],p.porch):Infinity)
   if(d<best&&d<(p.hostel?15:p.id==='courts'?44:26)){q=p;best=d}
  }
  local=q;nearby.hidden=disabled||!q
  if(q){
   nearby.dataset.hostel=q.hostel?q.id:''
   const hall=q.tour&&q.id!=='pool'
   nearby.textContent=hall?(q.id==='badminton'?'Enter hall':q.id==='squash'?'Enter squash':'Tour facilities'):q.hostel?'Enter '+(typeof q.hostel==='number'?'H'+q.hostel:q.name):({lhc3:'Enter LA001',classroom:'Enter classroom',courts:'Shoot hoops',pool:'Enter pool',hill:'Walk to the lookout','civil-eng':'Civil terrace',idc:'IDC terrace'})[q.id]
   nearby.onclick=()=>q.id==='lhc3'?launch({...q,room:roomOf('LA001')},'classroom'):launch(local,hall?'hall:'+q.tour:local.hostel?'hostel':local.id)
  }
 }
 return {get paused(){return match.active},start,finish,end,keyboard,suggest,release:()=>game?.release?.(),get current(){return game},get type(){return kind}}
}
