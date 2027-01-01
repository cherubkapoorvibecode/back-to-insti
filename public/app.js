import {shortWalks} from './short-walks.js'
import {rehearsal} from './stage-run.js'
import {crowdAudit} from './street.js?v=7'
import {discover} from './discover.js'
import {social} from './social.js'
import {roomOf} from './teaching.js'
import {byHall,hallsAt} from './facilities.js'
import {reflect} from './reflection.js'
import {sportsHeight,theatre,oat,local as atTheatre} from './sports-layout.js'
import {walkHeight} from './pavements.js'
import {setWeather} from './monsoon.js'
import {postcards} from './postcards.js'
import {showReveals} from './reveals.js'
import {feedback,placeKey} from './feedback.js?v=2'
import {outings} from './outings.js?v=13'
import {leagues} from './league-ui.js'
import {poolTime} from './grounds.js'
import {credits} from './credits.js?v=7'
import {takeaway} from './takeaway.js?v=2'
import {activities} from './activities.js?v=10'
import {dayPlan} from './day.js?v=10'
import {street,safety,ridePoint,drop,closestStation} from './street.js?v=7'
import {markBuildings,inBuilding} from './landmark-pins.js'
import {safeApproaches} from './directory.js'
import {seat,lunch} from './table.js'
import {lakeVisitors} from './lake-visitors.js?v=2'
import {companion} from './leopard.js'
import {visits} from './visit.js?v=2'
import {rideFrom,drawLine} from './shuttle.js'
import {T,PI,TAU,clamp,mix,cos,sin,dist,canvas,texture,db,alt,allowed,surface,near,route,map,left,top} from './geo.js'
import {addWoodland} from './woodland.js'
import {scene,buildings,landscape,flush,lights,earth} from './scene.js'
import {landmarks,places} from './places.js?v=4'
import {car,pose} from './rider.js?v=4'
import {coffeeURL} from './config.js'
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const gl=$('#world'), renderer=new T.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'}), cam=new T.PerspectiveCamera(60,1,.055,945)
const qa=location.hostname==='127.0.0.1' && location.search.includes('test=1')
let pixel=1,dirty=true,px=-5000,pz=0
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
// Off-axis first-person view. Match the nearly vertical facade piers in the
// 4:3 photograph with a level lens and a displaced horizon, not a stretched mesh.
let framing=0,gateView=0,hallLens=0,porchLens=0,sacLens=0
function projectCamera(){
 const normal=cam.aspect<.9?68:(first?clamp(77/cam.aspect,47,62):49)
 const factor=clamp(cam.aspect/(4/3),.68,1.23)
 const matched=2*Math.atan(360/(910*factor))*180/PI
 cam.fov=mix(mix(normal,matched,framing),40.25,hallLens*clamp((cam.aspect-.87)/.56,0,1))
 cam.fov=mix(cam.fov,46,porchLens*clamp((cam.aspect-.87)/.43,0,1))
 cam.fov=mix(cam.fov,cam.aspect<.9?80:Math.max(59,normal),sacLens)
 cam.updateProjectionMatrix()
 // Horizon at approximately row 505 in the 720 px reference.
 cam.projectionMatrix.elements[9]+=2*.1717*framing
 // Leave room for the name wall on a portrait screen. Keep forward on the lane.
 cam.projectionMatrix.elements[8]+=gateView*clamp((1.53-cam.aspect)*.53,0,.57)
 cam.projectionMatrix.elements[8]-=sacLens*clamp(.09/cam.aspect,.04,.21)
 cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
}
function resize(){
 pixel=Math.min(devicePixelRatio,1.65,Math.sqrt(2180000/(innerWidth*innerHeight)))
 renderer.setPixelRatio(pixel);renderer.setSize(innerWidth,innerHeight,false)
 cam.aspect=innerWidth/innerHeight;projectCamera()
 if(panel.open)drawMap()
}
const panel=$('#panel'),guide=$('#guide'),mini=$('#miniC').getContext('2d'),big=$('#big').getContext('2d'),search=$('#search')
window.addEventListener('resize',resize)
const raf=()=>new Promise(r=>requestAnimationFrame(r))
$('#splash').dataset.phase='1'
$('#loading').textContent='Building the campus…'
await raf()
buildings()
const trees=landscape()
landmarks(scene);flush();addWoodland(scene);safeApproaches(places);markBuildings(places,db)
$('#splash').dataset.phase='2'
$('#loading').textContent='Preparing the paths…'
await raf()
const streetLife=street(scene,places)
let atmosphere=earth(),wildlife=companion(scene)
const lakeLife=lakeVisitors(scene)
scene.add(car);car.traverse(o=>o.castShadow=false)
let c=canvas(128),sh=c.createRadialGradient(64,64,8,64,64,64);sh.addColorStop(0,'#160f0bc4');sh.addColorStop(1,'#17190500');c.fillStyle=sh;c.fillRect(0,0,128,128)
const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false}))
shadow.rotation.x=-PI/2;car.add(shadow);shadow.position.y=.044
let x,z,yaw,tilt=-.106,zoom=6.1,speed=0,steer=0,mode=0,vertical=0,jump=0,joyX=0,joyY=0,closest=null,selected=places[0],target=null,trail=[],trailAt=0,prev=0,lastRepath=0,toastTimer,infoTimer,first=false,viewY=0
let ride=null,look=0,opening=false,trip=null
let pos=()=>[x,z],modes=$$('.modes button'),keys=new Set()
function toast(s,ms=3100){
 let el=$('#notice');el.textContent=s;el.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.opacity=0,ms)
}
function showFact(sec=8){clearTimeout(infoTimer);$('#fact').hidden=false;infoTimer=setTimeout(()=>$('#fact').hidden=true,sec*1000)}
function toggleFact(){if($('#fact').hidden)showFact(19);else $('#fact').hidden=true}
function stop(){speed=steer=joyX=joyY=0;keys.clear();$('#stick').hidden=true;drag=stick=null}
let takeawayCounter="",chatLine=0,glance=0,seatedView=null,meal=lunch(scene),orderInHand=takeaway(renderer)
const visit=visits(places,stop,sit=>{
 if(sit){
  setWeather('day')
  if(mode)setMode(0)
  seatedView={yaw,tilt,first,zoom};first=true;yaw=-1.99;tilt=.003;resize()
 }else if(seatedView){
  ;({yaw,tilt,first,zoom}=seatedView);seatedView=null;resize()
 }
 dirty=true
},toast,items=>{
 if(items){
  orderInHand.clear()
  if(mode)setMode(0)
  stop();seatedView={yaw,tilt,first,zoom}
  first=true;yaw=seat.yaw;tilt=seat.tilt
  clearTimeout(infoTimer);$('#fact').hidden=true;resize()
 }else if(seatedView){
  ;({yaw,tilt,first,zoom}=seatedView);seatedView=null;resize()
 }
 glance=chatLine=0;$('#tableChat').hidden=!items;meal(items);if(items){day.mark('gulmohar');friends.progress('gulmohar')};dirty=true
},(items,counter)=>{
 setMode(0);first=true;resize();stop();orderInHand.make(items);takeawayCounter=counter.id
 if(counter.id==='92'&&items.some(item=>/\bmaggi\b/i.test(item))){day.mark('92');friends.progress('92')}
 clearTimeout(infoTimer);$('#fact').hidden=true
})
$('#tableChat').onclick=()=>{
 const lines=['“Another chai?”','“Just one. We have a class.”','“What class? It’s Saturday.”','“Then make that two.”']
 toast(lines[chatLine++%lines.length],3300)
 glance=3.4
}
const garden=places.find(q=>q.id==='gulmohar')
function finishRide(){
 if(!trip)return
 trip=null;look=0
 $('#excursion').hidden=true
}
let sunsetHere=false
const outingsUI=outings(scene,places,landing=>{
 if(landing?.id==='hostel2'){
  setMode(0);first=true;porchReady=false;gateView=framing=hallLens=porchLens=sacLens=0;opening=false
  ;[x,z]=landing.p;yaw=landing.yaw;tilt=landing.tilt;viewY=walkHeight(x,z);jump=vertical=0;closest=null
 }
 stop();resize();dirty=true;updateHUD()
},lakeLife)
const about=credits(stop)
const report=feedback(places,()=>{
 const q=outingsUI.current?.place||(panel.open?selected:visit.dialog.open?places.find(q=>q.name===$('#foodName').textContent):closest)
 const [u,v]=panel.open?selected.p:outingsUI.current?.position||[x,z]
 return {q:q||closest||places[3],x:u,z:v,activity:panel.open?'Map':outingsUI.type|| (visit.dialog.open?'Menu':visit.table?'Table':visit.lake?'Sunset':['Walk','Cycle','Auto','Tum-Tum'][mode])}
},stop)
const photos=postcards(gl,places,()=>{
 const type=outingsUI.type,game=outingsUI.current
 const where=type?$('#gameTitle').textContent:visit.table?'Gulmohar Garden Café':visit.lake?'Boat House':closest?.name||'IIT Bombay'
 return {x,z,type,game,mode,where,talk:chatLine,table:visit.table,lake:visit.lake,sitting:visit.sitting,
  counter:takeawayCounter,dish:$('#snack').hidden?'':$('#snackName').textContent}
},()=>{stop();outingsUI.release()})
function launch(q,id,fixture){
 visit.leave();clearRoute();stop();setMode(0);first=true;reset(q,false)
 outingsUI.start(id,q,fixture);dirty=true
}
function enter(q,action,filter){
 if(action==='lesson'){launch(q,'classroom');return}
 if(action?.startsWith('hall:')){launch(q,action);return}
 if(action==='view'){
  visit.leave();clearRoute();setMode(0);first=true;resize();reset(q,false);return
 }
 if(action==='hostel'||action==='crocodile'||action==='bridge'){launch(q,action);return}
 if(action==='room'||['civil-eng','idc','courts','pool','hill','classroom'].includes(q.id)){
  launch(q,action==='room'?'room':q.id);return
 }
 visit.leave();clearRoute();setMode(0)
 if(!first){first=true;resize()}
 reset(q,false)
 if(q.items?.length||q.id==='boat'){
  visit.order()
  if(action==='special'&&!$('#special').hidden)$('#special').click()
  if(q.menu&&filter){
   const field=$('#dishFilter')
   field.value=filter;field.dispatchEvent(new Event('input'))
  }
 }else showFact()
}
function startRide(full=false){
 if(theatre(x,z))reset(places[3],false)
 const station=closestStation(x,z)
 visit.leave();clearRoute();stop();setMode(2)
 zoom=6.48;first=false;tilt=-.144;resize()
 trip={s:full||station.distance>18||station.s>drop-20?-110:Math.max(-110,station.s)}
 // Start in a free gap even when this ride was selected mid-simulation.
 let p=ridePoint(trip.s)
 for(let k=0;k<24&&safety.clear(p.x,p.z,p.dir,2)<.41;k++){
  trip.s+=.6;p=ridePoint(trip.s)
 }
 trip.factor=3
 $('#pace').textContent='3×'
 x=p.x;z=p.z;viewY=p.y;yaw=p.dir;dirty=true;framing=gateView=0;opening=false;projectCamera()
 $('#excursion').hidden=false
 $('#fact').hidden=true
 toast('Drag to look around · Steer to take over',3200)
 updateHUD()
}
$('#pace').onclick=()=>{
 if(!trip)return
 trip.factor=trip.factor===3?1:3
 $('#pace').textContent=trip.factor+'×'
}
$('#endRide').onclick=()=>{finishRide();stop();setMode(0)}
const league=leagues(places,stop,launch,outingsUI)
const activity=activities(places,stop,enter,startRide,q=>{
 visit.leave();clearRoute();setMode(0);findRoute(q)
})
const day=dayPlan(places,enter,startRide,stop,q=>{atlas();choose(q);drawMap()},q=>{stop();clearRoute();if(q)findRoute(q);updateHUD()})
const routeFromHere=q=>{clearRoute();findRoute(q);updateHUD()}
const friends=social(scene,places,stop,enter,routeFromHere,q=>enter(q,'view'),toast,outingsUI)
const explore=discover(places,stop,pos,enter,routeFromHere,outingsUI,friends)
$('#wingAction').addEventListener('click',()=>{if(outingsUI.type==='classroom')explore.teaching()})
const stage=rehearsal(scene,places,()=>crowdAudit.actors,stop,q=>enter(q,'view'),(a,b)=>{yaw=a;tilt=b})
const leaveRoom=()=>{if(outingsUI.current)outingsUI.end()}
const showWalk=shortWalks(places,stop,(q,action,filter)=>{
 leaveRoom();enter(q,action,filter)
},q=>{
 if(outingsUI.current)outingsUI.end()
 setMode(0);routeFromHere(q)
},()=>{leaveRoom();stage.brief()})
function setMode(m){
 if((m===1||m===2)&&theatre(x,z)){
  toast('Walk down the steps to ride outside Old SAC',3000)
  return
 }
 orderInHand.clear()
 finishRide()
 if(seatedView)visit.leave()
 if(m===3&&ride)return
 clearTimeout(toastTimer);$('#notice').style.opacity=0
 const was=mode
 mode=m;speed=jump=vertical=0
 if(was!==mode){gateView=0;opening=false;first=mode===0;zoom=6.1;resize();tilt=mode===0?.025:mode===3?-.18:-.075}
 $('.trip').hidden=m!==3
 if(m===3){
  clearRoute();stop();look=0;ride=rideFrom(pos())
  ;[x,z]=ride.current.p;yaw=ride.heading;viewY=alt(x,z);dirty=true
  $('#pauseBus').textContent='Pause'
  toast('Boarded at '+ride.current.name+' · Walk to get off',3700)
 }else{ride=null;look=0}
 modes.forEach((el,i)=>el.setAttribute('aria-pressed',i===mode))
 shadow.scale.set(...[[1.27,1],[1.15,2.56],[2.61,3.87],[3.53,7.9]][m])
 if(target)findRoute(target,false)
 updateHUD()
}
function pauseRide(){
 if(!ride)return
 ride.paused=!ride.paused
 $('#pauseBus').textContent=ride.paused?'Resume':'Pause'
}
$('#pauseBus').onclick=pauseRide
$('#reverseBus').onclick=()=>{if(ride){ride.reverse();look=0;$('#pauseBus').textContent='Pause';updateHUD()}}
const dotMat=new T.MeshBasicMaterial({color:0xffbb27}),dots=new T.InstancedMesh(new T.CylinderGeometry(.195,.205,.045,10),dotMat,800)
dots.frustumCulled=false;scene.add(dots);dots.count=0
function clearRoute(){target=null;trail=[];trailAt=0;dots.count=0;$('#cancel').hidden=true}
function reset(q,note=true){
 sunsetHere=q.id==='boat'
 orderInHand.clear()
 finishRide();visit.leave()
 if((q.food||q.id==='oat'||q.id==='sac')&&mode)setMode(0)
 if((q.food||q.id==='oat'||q.id==='sac')&&!first){first=true;resize()}
 clearTimeout(toastTimer);$('#notice').style.opacity=0
 if(ride)setMode(0)
 gateView=q===places[3]&&first?1:0;opening=q===places[0]&&first;framing=opening?1:0;hallLens=q.id==='hall'&&first?1:0;sacLens=q.id==='sac'&&first?1:0;porchLens=q.id==='hostel2'&&first?1:0;projectCamera();stop();clearRoute();[x,z]=q.p;yaw=q.yaw;tilt=q.id==='ananta'?.51:q.id==='aravali'?.555:q.housing?.08:q.id==='oat'?-.036:q.id==='sac'?-.035:q.id==='badminton'?.117:q.id==='indoor'?.121:q.id==='new-sac'?.086:q===places[0]?(first?.0129:.048):q===places[6]?.162:q.id==='hostel13'?.165:q.id==='hostel6'?.046:q.id==='hostel2'?.0169:q.id==='hostel18'?.355:q.id==='civil-eng'?.118:q.name==='SJMSOM'?.194:q.name==='Central Library'?.36:q===places[3]&&first?.011:q.id==='padma'?.37:q.id==='hostel14'?.217:['hostel7','hostel8','hostel21'].includes(q.id)?.29:q.id==='pool'?-.148:q.id==='van'?.115:q.id==='jal'?.038:['atm','sbi'].includes(q.id)?.077:q.id==='hill'?.062:q.id==='lookout'?-.177:q.id==='restaurant'?.112:q.id==='chai'?.011:q.id==='avenue'?.037:q.id==='92'?.144:q.id==='himadri'?.055:-.07;viewY=walkHeight(x,z);jump=vertical=0;dirty=true;closest=null
 updateHUD()
 if(q.id==='boat'){yaw=-1.99;tilt=.003;first=true;resize()}
 if(note)showFact(6)
}
function findRoute(q,face=true){
 finishRide();visit.leave()
 opening=false
 if(ride)setMode(0)
 clearRoute()
 if(dist(q.p,pos())<(q.food?4.1:10)){showFact();return}
 let p=route(pos(),q.p,mode)
 if(!p.length){toast('No connected route here. Use Go here on the map.',4800);return}
 target=q;trail=p;lastRepath=performance.now()
 let k=0
 for(let i=1;i<p.length&&k<800;i+=2){let [a,b]=p[i];dots.setMatrixAt(k++,new T.Matrix4().makeTranslation(a,walkHeight(a,b)+.104,b))}
 dots.count=k;dots.instanceMatrix.needsUpdate=true
 $('#cancel').hidden=false
 if(face){let [a,b]=p[Math.min(3,p.length-1)];yaw=Math.atan2(a-x,z-b);tilt=-.155;toast('Follow the gold dots to '+q.name);updateHUD()}
}
function turn(t){
 if(ride||trip)look+=t
 else if(!mode||safety.permits(x,z,yaw,x,z,yaw+t,mode))yaw+=t
}
function move(dt){
 let has=(a,b)=>+(keys.has(a)||keys.has(b)),fast=has('ShiftLeft','ShiftRight')
 let w=clamp(has('KeyW','ArrowUp')-has('KeyS','ArrowDown')+joyY,-1,1)
 let t=clamp(has('KeyD','ArrowRight')-has('KeyA','ArrowLeft')+joyX,-1,1)
 if(stage.active){fast=true;if(stage.holding)w=1}
 if(trip&&(w||t)){finishRide()}
 if(trip){
  // A guided ride follows the inbound lane past the gate, then stops
  // beside the garden. Look independently, or take over at any time.
  const remaining=drop-trip.s
  speed=mix(speed,Math.min(6.42,Math.sqrt(4.6*remaining)),1-Math.exp(-dt*1.65))
  let d=Math.min(remaining,speed*dt)
  const ahead=ridePoint(trip.s+d)
  const nextYaw=yaw+Math.atan2(sin(ahead.dir-yaw),cos(ahead.dir-yaw))*(1-Math.exp(-dt*7.1))
  if(!safety.permits(x,z,yaw,ahead.x,ahead.z,nextYaw,2,.13)){d=0;speed=0}
  trip.s+=d
  const p=ridePoint(trip.s)
  x=p.x;z=p.z
  if(d>0)yaw=nextYaw
  if(remaining<.09){
   finishRide();setMode(0);reset(garden,false)
   toast('Gulmohar · Select Order to sit down for chai',4200)
   return 0
  }
  return d
 }
 steer=mix(steer,t,1-Math.exp(-16*dt));turn(steer*dt*[2.19,1.95,1.76,1.6][mode])
 if(ride){
  const a=ride.step(dt)
  ;[x,z]=a.p;speed=a.speed;yaw=a.heading
  return a.d
 }
 if(w&&visit.sitting)visit.leave()
 let v=w*(w<0?[1.63,2.8,4][mode]:fast?[5.1,9,13][mode]:[2.25,6.9,10.4][mode])
 // Apply effort on grades, especially on the ridge trail.
 if(v&&mode<2){
  const slope=(alt(x+sin(yaw)*2,z-cos(yaw)*2)-alt(x-sin(yaw)*2,z+cos(yaw)*2))*.25*Math.sign(v)
  v*=clamp(1-(mode?1.6:1.05)*slope,.43,1.15)
 }
 if(mode===1||mode===2)v=safety.brake(x,z,yaw,mode,speed,v)
 speed=mix(speed,v,1-Math.exp(-dt*(mode===0?13:w===0?5:3.9)))
 if(Math.abs(speed)<.01)speed=0
 let n=Math.max(1,Math.ceil(Math.abs(speed*dt)/.23)),u=sin(yaw)*speed*dt/n,b=-cos(yaw)*speed*dt/n,a=x,h=z
 let r=mode===2?.71:.34
 for(let i=0;i<n;i++){
 if(mode===1||mode===2){
  const nx=x+u,nz=z+b
  const canStep=(a,h)=>!theatre(a,h)&&allowed(a,h,r)&&safety.permits(x,z,yaw,a,h,yaw,mode)
  if(canStep(nx,nz)){x=nx;z=nz}
  else if(u&&canStep(nx,z))x=nx
  else if(b&&canStep(x,nz))z=nz
  else {speed=0;break}
  continue
 }
 if(allowed(x+u,z+b,r)){x+=u;z+=b}
 else if(allowed(x+u,z,r))x+=u
 else if(allowed(x,z+b,r))z+=b
 }
 let d=dist([a,h],pos())
 if(d<.00001&&dt>.005)speed=0
 vertical-=dt*12;jump=Math.max(0,jump+vertical*dt);if(!jump)vertical=0
 return d*Math.sign(speed)
}
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const h2Entry=places.find(q=>q.id==='hostel2')
let porchReady=true
let stride=0,walking=0
function render(t,dt){
 poolTime.value=t*.001
 const game=outingsUI.current
 if(game){
  stage.hide();friends.hide()
  if(outingsUI.type!=='crocodile')lakeLife.hide()
  pose(0,0,0,0,true)
  cam.fov=(outingsUI.type==='hostel'||outingsUI.type==='hall')?(cam.aspect<.94?88:70):cam.aspect<.94?(outingsUI.type==='room'?84:73):outingsUI.type==='room'?63:56
  cam.updateProjectionMatrix()
  game.tick(cam,dt)
  if(game.departed){outingsUI.end();return}
  const kind=outingsUI.type
  if(kind==='hostel'&&game.place?.id==='hostel2')friends.progress('hostel')
  if(game.visited===true)friends.progress(kind==='room'?game.hostelId:kind)
  if(kind==='pool')day.swim(game.distance)
  else if(game.visited===true){
   day.mark(kind==='room'?game.hostelId:kind)
  }
  const hideNext=day.complete||(kind!=='civil-eng'&&game.visited!==true)
  if($('#sessionDay').hidden!==hideNext)$('#sessionDay').hidden=hideNext
  if(game.scene){if(dirty||game.fresh){renderer.shadowMap.needsUpdate=true;game.fresh=false;dirty=false}renderer.render(game.scene,cam);return}
  const [u,v]=game.position
  if(dirty||Math.hypot(u-px,v-pz)>7){lights(u,v,alt(u,v));renderer.shadowMap.needsUpdate=true;px=u;pz=v;dirty=false}
  wildlife(u,v,game.heading||0,t*.001,dt,outingsUI.type==='hill')
  atmosphere(t*.001,cam,dt,game.dusk||0)
  streetLife(cam,dt,u,v,0,game.heading||0,true,kind==='courts')
  showReveals(cam);reflect(renderer,scene,cam,t,outingsUI.type==='crocodile');renderer.render(scene,cam)
  return
 }
 // Fast-forward the whole street. Keep the driving speed and braking
 // distances in world units and substep the traffic, including slower devices.
 const parts=trip?Math.ceil(dt*trip.factor/.04)||1:1
 let step=trip?dt*trip.factor/parts:dt,d=0
 for(let i=0;i<parts;i++){
  d+=move(step)
  if(i+1<parts)streetLife(cam,step,x,z,mode,yaw,false)
 }
 // Only crossing the H2 porch on foot triggers the wing automatically.
 // Exit onto the same driveway. Require leaving the threshold before re-entry.
 const porchDistance=dist(pos(),h2Entry.porch)
 if(porchDistance>5)porchReady=true
 if(!mode&&porchReady&&porchDistance<2.5&&d>0&&cos(yaw)>.55&&!target&&!visit.sitting){
  porchReady=false;stop();outingsUI.start('hostel',h2Entry);dirty=true;return
 }
 let y=mode===0?walkHeight(x,z):sportsHeight(x,z,alt(x,z))
 if(opening&&(Math.abs(d)>0||Math.abs(steer)>.035))opening=false
 if(gateView>0&&(Math.abs(d)>.00001||Math.abs(steer)>.035||target||drag||!first||gateView<1)){
  gateView*=Math.exp(-dt*2.3)
  if(gateView<.002)gateView=0
  projectCamera()
 }
 if(hallLens&&(d||drag||steer||target||!first||hallLens<1)){
  hallLens*=Math.exp(-dt*3.8)
  if(hallLens<.002)hallLens=0
  projectCamera()
 }
 if(sacLens&&(d||drag||steer||target||!first||sacLens<1)){
  sacLens*=Math.exp(-dt*2.8)
  if(sacLens<.002)sacLens=0
  projectCamera()
 }
 if(porchLens&&(d||drag||steer||target||!first||porchLens<1)){
  porchLens*=Math.exp(-dt*3.8)
  if(porchLens<.002)porchLens=0
  projectCamera()
 }
 if(!opening&&framing>0){
  framing*=Math.exp(-dt*3.8)
  if(framing<.002)framing=0
  projectCamera()
 }
 if(dirty||Math.hypot(x-px,z-pz)>5.8){lights(x,z,y);renderer.shadowMap.needsUpdate=true;px=x;pz=z;dirty=false}
 car.position.set(x,y+.026+jump,z);car.rotation.order='YXZ';car.rotation.y=-yaw;shadow.position.y=.045-jump
 if(mode>=1){
  const L=ride?2:mode===2?.9:.54
  const rise=alt(x+sin(yaw)*L,z-cos(yaw)*L)-alt(x-sin(yaw)*L,z+cos(yaw)*L)
  car.rotation.x=Math.atan2(rise,L*2)
 }else car.rotation.x=0
 let D=first?0:ride?Math.max(9.9,zoom+5.7):zoom+(mode===2?1.04:0)
 const cameraLook=stage.peeking?PI:look
 const dx=sin(yaw+cameraLook),dz=-cos(yaw+cameraLook)
 for(let j=.36;j<D;j+=.24)if(!surface(x-j*dx,z-j*dz)&&alt(x-j*dx,z-j*dz)>y-1.8){D=Math.max(0,j-.41);break}
 let fp=D<(ride?5.4:1.15)
 if(fp)D=0
 viewY=mix(viewY,y,1-Math.exp(-dt*23))
 let distTo=D*cos(tilt),cx=x-dx*distTo,cz=z-dz*distTo
 let cy=viewY+(visit.lake?1.08:fp?(ride?2.22:mode===2?1.46:1.68):ride?2.33:mode===2?1.52:1.47)+jump*.8-D*sin(tilt)+(fp?0:.49)
 // The drive edges converge near row 505. Blend back to eye level as the walk starts.
 cy=Math.max(walkHeight(cx,cz)+.48,cy+.45*framing)
 // Gentle distance-driven head motion, with no drift at rest or on a ride.
 stride=(stride+Math.abs(d)*4.14)%TAU
 const onFoot=fp&&mode===0&&!visit.sitting&&!reduceMotion.matches&&!jump
 walking=mix(walking,onFoot?clamp(Math.abs(d)/Math.max(.001,dt*2),0,1):0,1-Math.exp(-dt*13))
 if(onFoot){
  const side=.018*sin(stride)*walking
  cy+=.022*sin(2*stride)*walking;cx-=dz*side;cz+=dx*side
 }
 if(visit.table){
  cam.position.set(seat.x,seat.y,seat.z)
  if(glance>0){
   glance-=dt
   const a=1-Math.exp(-dt*4)
   yaw=mix(yaw,glance>.85?.01:seat.yaw,a)
   tilt=mix(tilt,glance>.85?-.058:seat.tilt,a)
  }
 }
 else cam.position.set(cx,cy,cz)
 cam.rotation.order='YXZ';cam.rotation.set(tilt+(fp?(ride?.16:.011):0),-yaw-cameraLook,0,'YXZ')
 const onFootVisible=mode===0&&!fp
 const grade=onFootVisible ? alt(x+.5*sin(yaw),z-.5*cos(yaw))-alt(x-.5*sin(yaw),z+.5*cos(yaw)) : 0
 const across=onFootVisible ? alt(x+.5*cos(yaw),z+.5*sin(yaw))-alt(x-.5*cos(yaw),z-.5*sin(yaw)) : 0
 shadow.rotation.set(-PI/2+Math.atan(grade),0,Math.atan(across),'ZXY')
 pose(mode,d,speed,steer,fp,clamp(grade,-.42,.42))
 wildlife(x,z,yaw,t*.001,dt,mode===0)
 const range=cam.far
 if(sunsetHere&&dist(pos(),[-494,221])>10)sunsetHere=false
 atmosphere(t*.001,cam,dt,visit.lake||sunsetHere)
 lakeLife.update(x,z,dt,reduceMotion.matches)
 if(cam.far!==range)projectCamera()
 streetLife(cam,step,x,z,mode,yaw)
 cam.updateMatrixWorld()
 stage.update([x,z],yaw,cam,dt,!mode&&!visit.sitting&&!trip)
 if(visit.lake)friends.progress('boat')
 if(stage.active||visit.sitting||trip)friends.hide();else friends.tick(x,z,yaw,mode,t*.001,dt)
 showReveals(cam);reflect(renderer,scene,cam,t,outingsUI.type==='crocodile');renderer.render(scene,cam)
 orderInHand.draw(dt,fp&&!mode&&!visit.sitting,stride,walking)
 activity.update(cam,x,z,
  !ride&&!trip&&!visit.sitting&&$('#action').hidden)
 if(t-prev>86||prev===0){prev=t;updateHUD()}
}
function meters(d){return d>=1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m'}
function arrow(ctx,X,Z,s,a){
 ctx.save();ctx.translate(X,Z);ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,-s);ctx.lineTo(.72*s,.82*s);ctx.lineTo(0,.56*s);ctx.lineTo(-.72*s,.82*s);ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=s*.3;ctx.strokeStyle='#fff';ctx.stroke();ctx.fillStyle='#1d5347';ctx.fill();ctx.restore()
}
function drawTrail(ctx,proj){
 if(trip){
  ctx.beginPath();ctx.moveTo(...proj(pos()))
  for(let s=trip.s;s<drop;s+=4){let p=ridePoint(s);ctx.lineTo(...proj([p.x,p.z]))}
  ctx.lineTo(...proj(garden.p));ctx.strokeStyle='#e78216';ctx.lineWidth=ctx===mini?7:4;ctx.stroke();return
 }
 if(ride){drawLine(ctx,proj);return}
 if(!target)return
 ctx.beginPath();ctx.moveTo(...proj(pos()))
 for(let i=trailAt;i<trail.length;i++)ctx.lineTo(...proj(trail[i]))
 ctx.lineJoin=ctx.lineCap='round';ctx.strokeStyle='#f69d26';ctx.lineWidth=ctx===mini?8:4;ctx.stroke()
}
function minimap(){
 mini.fillStyle='#bbd2ac';mini.fillRect(0,0,304,304)
 mini.drawImage(map,x-left-116,z-top-116,232,232,0,0,304,304)
 let proj=([a,b])=>[152+(a-x)*152/116,152+(b-z)*152/116]
 drawTrail(mini,proj)
 for(const q of activity.foods){
  const [u,v]=proj(q.p)
  mini.beginPath();mini.arc(u,v,6.5,0,TAU);mini.fillStyle='#b85323';mini.fill();mini.strokeStyle='#fff9e4';mini.lineWidth=2.5;mini.stroke()
 }
 arrow(mini,152,152,24,yaw)
 mini.textAlign='center';mini.font='bold 25px Arial';mini.fillStyle='#263c32';mini.fillText('N',152,32)
}
let suggested=null
// The gate faces a turn, not the stage. Offer a heading when the player
// reaches each turn. Never carry them across a wall or force the camera.
// Local directions always yield to an explicit route. Keep the separate
// west gate and south stair approaches legible without moving the player.
let turnInStands
function standDirections(){
 if(mode||stage.active||target||trip||visit.sitting||x< -212||x> -150||z< -365||z> -303)return
 const [u,v]=atTheatre(x,z)
 let goal,label,name
 if(u>=-45&&u<=-23.8&&v>16&&v<28){
  goal=oat(-22,21.88);name='Old SAC · right arch';label='Face the open gate'
 }else if(u> -23.8&&u< -20&&v>5.5&&v<26){
  goal=oat(-22,4);name='OAT side steps';label='Face the OAT steps'
 }else if(u> -23.8&&u< -2&&v>.3&&v<=5.5){
  goal=oat(0,4);name='Centre aisle';label='Face the centre aisle'
 }else if(Math.abs(u)<=2&&v>-17&&v<19){
  goal=oat(0,30);name='OAT stage';label='Look at the stage'
 }
 if(!goal)return
 const heading=Math.atan2(goal[0]-x,z-goal[1])
 const face=()=>{stop();first=true;resize();yaw=heading;tilt=-.105;updateHUD()}
 if((cos(heading-yaw)<.996||!first)&&u>-24&&v>0&&v<26){
  const button=$('#localPlay')
  button.hidden=false;button.textContent=label;button.onclick=face
 }
 return {face,name,goal,label}
}
function updateHUD(){
 day.update(visit.lake?'boat':visit.table?'gulmohar':'',trip,dist(pos(),places[3].p)<65||closest?.id==='avenue',target,pos())
 visit.update(x,z,trip?3:mode)
 outingsUI.suggest(x,z,!!ride||mode>0&&Math.abs(speed)>.55||visit.table||!!trip||!!target,launch,visit.lake)
 turnInStands=standDirections()
 // Find the nearest label and fallback suggestion in one pass.
 const herePoint=pos()
 let q,D=Infinity,other,gap=Infinity,secondPlace,secondGap=Infinity
 for(let i=0;i<places.length;i++){
  const place=places[i],d=dist(herePoint,place.p)
  if(d<D){q=place;D=d}
  if(i<20&&d>55){
   if(d<gap){secondPlace=other;secondGap=gap;other=place;gap=d}
   else if(d<secondGap){secondPlace=place;secondGap=d}
  }
 }
 if(q!==closest||(!ride&&q.note!==$('#fact').textContent)){closest=q;$('#fact').hidden=true;$('#fact').textContent=q.note}
 $('#here span').textContent=(D>85?'Near ':'')+q.name
 if(target&&dist(pos(),target.p)<(target.food?4.1:9.5)){
  const here=target;clearRoute()
  if(here.id==='sac'){
   setMode(0);first=true;resize();yaw=here.yaw;tilt=.014;toast('Old SAC · Enter on the right')
  }else if(here.id==='oat'&&mode){
   setMode(0);yaw=here.yaw;toast('Open Air Theatre · Walk up the steps')
  }else toast('Arrived at '+here.name)
  showFact()
 }
 if(target){
 let k=trailAt,best=1e5
 for(let i=Math.max(0,trailAt-8);i<trail.length;i++){let d=dist(pos(),trail[i]);if(d<best){k=i;best=d}}
 trailAt=k
 if(best>17&&performance.now()-lastRepath>1300)findRoute(target,false)
 }
 suggested=target||day.destination||(q.id==='hill'?places.find(p=>p.id==='lookout'):q===places[0]?places[6]:(q===places[3]||q.id==='avenue')?places[10]:other===q?secondPlace:other)||places[0]
 let a=target?trail[Math.min(trailAt+5,trail.length-1)]:(turnInStands?.goal||suggested.p)
 let angle=Math.atan2(a[0]-x,z-a[1])-yaw-PI/2
 $('#next svg').style.transform='rotate('+angle+'rad)'
 let distance=dist(pos(),suggested.p)
 if(target){
  distance=dist(pos(),trail[trailAt])
  for(let i=trailAt+1;i<trail.length;i++)distance+=dist(trail[i-1],trail[i])
 }
 $('#next span').textContent=(target?'':day.destination?'Route · ':'Nearby · ')+suggested.name+'  ·  '+meters(distance)
 $('#next').title=target?'Face the route':'Get directions'
 if(turnInStands){
  $('#next span').textContent=turnInStands.name+' · '+meters(dist(pos(),turnInStands.goal))
  $('#next').title=turnInStands.label
 }
 if(ride){
  $('#here span').textContent='Tum-Tum · '+ride.current.name
  $('#fact').textContent='Historical campus ride along Main Gate Road. Choose Walk to get off anywhere.'
  $('#next span').textContent='Next · '+ride.next.name+' · '+meters(ride.remaining)
  $('#next svg').style.transform='rotate(-90deg)'
  $('#next').title='Face forward'
 }
 if(trip){
  $('#excursion span').textContent='Gulmohar · '+meters(drop-trip.s)
  $('#next span').textContent='Riding to Gulmohar Garden Café'
  $('#next svg').style.transform='rotate(-90deg)'
  $('#next').title='Face forward'
 }
 $('#speed').textContent=mode===0&&!speed?'':Math.round(Math.abs(speed)*3.6)+' km/h'
 minimap()
}

let project,mapScale=1,mapZoom=1,centre=[-400,-65],pan=null,skipTap=false
function scaleMap(f,x=big.canvas.clientWidth/2,y=big.canvas.clientHeight/2){
 const factor=clamp(mapZoom*f,1,7)/mapZoom
 mapZoom*=factor
 centre=mapZoom<=1?[-400,-65]:centre.map((v,i)=>v+((i?y:x)-(i?big.canvas.clientHeight:big.canvas.clientWidth)/2)*(1-1/factor)/mapScale)
 drawMap()
}
$('#plus').onclick=()=>scaleMap(1.6,...project(selected.pin||selected.p))
$('#minus').onclick=()=>scaleMap(.625)
$('#fit').onclick=()=>scaleMap(.01)
big.canvas.onwheel=e=>{e.preventDefault();scaleMap(Math.exp(-clamp(e.deltaY,-200,200)*.003),e.offsetX,e.offsetY)}
big.canvas.onpointerdown=e=>{
 big.canvas.setPointerCapture(e.pointerId);pan=[e.clientX,e.clientY,...centre];skipTap=false
}
big.canvas.onpointermove=e=>{
 if(!pan||mapZoom===1)return
 let dx=e.clientX-pan[0],dy=e.clientY-pan[1]
 if(Math.hypot(dx,dy)>4)skipTap=true
 if(skipTap){centre=[clamp(pan[2]-dx/mapScale,-1347,501),clamp(pan[3]-dy/mapScale,-1040,902)];drawMap()}
}
big.canvas.onlostpointercapture=()=>pan=null
// Category filters also apply to markers. A free-text lookup keeps
// other landmarks clickable, so a visitor can change course on the map.
let filteredPins=null
function drawMap(){
 let W=big.canvas.clientWidth,H=big.canvas.clientHeight
 if(!W||!H)return
 big.canvas.width=2*W;big.canvas.height=2*H;big.scale(2,2)
 let sc=mapScale=mapZoom*Math.min(W/2060,H/2120),px=W*.5-centre[0]*sc,pz=H*.5-centre[1]*sc
 project=([u,v])=>[px+u*sc,pz+v*sc]
 big.fillStyle='#c6d4bb';big.fillRect(0,0,W,H)
 big.drawImage(map,...project([left,top]),map.width*sc,map.height*sc)
 big.fillStyle='#31636b';big.font='italic 15px Georgia';big.textAlign='center';big.fillText('Powai Lake',...project([-925,305]))
 big.fillStyle='#20382c';big.font='bold 13px Arial';big.fillText('↑ N',30,32)
 big.font='11px Arial';big.textAlign='left';let unit=sc>1.3?50:sc>.6?100:200;big.fillText(unit+' m',17,H-19);big.fillRect(17,H-15,sc*unit,2)
 if(selected.shape){
  big.beginPath()
  for(const ring of selected.parts.flat()){
   big.moveTo(...project(ring[0]))
   for(let i=1;i<ring.length;i++)big.lineTo(...project(ring[i]))
   big.closePath()
  }
  big.fillStyle='#eda03785';big.fill('evenodd')
  big.lineWidth=1.7;big.strokeStyle='#965415';big.stroke()
 }
 drawTrail(big,project)
 for(let q of filteredPins||places){
 let [a,b]=project(q.pin||q.p)
 big.beginPath();big.arc(a,b,q===selected?6:3.3,0,TAU);big.fillStyle=q.food?'#aa592b':'#32574a';big.fill();big.strokeStyle='#fff';big.lineWidth=1.2;big.stroke()
 }
 let [a,b]=project(selected.pin||selected.p)
 if(selected.pin&&dist(selected.pin,selected.p)*sc>9){
  const [x,y]=project(selected.p)
  big.save();big.setLineDash([3,3]);big.strokeStyle='#163e32';big.lineWidth=1.5
  big.beginPath();big.moveTo(a,b);big.lineTo(x,y);big.stroke()
  big.setLineDash([]);big.fillStyle='#fffef4';big.beginPath();big.arc(x,y,4,0,TAU);big.fill();big.stroke();big.restore()
 }
 big.fillStyle='#fdad34';big.beginPath();big.arc(a,b,7,0,TAU);big.fill();big.stroke()
 arrow(big,...project(pos()),10,yaw)
 let labels=[]
 for(let q of new Set([selected,...(filteredPins||places.slice(0,mapZoom>1.25?places.length:18))])){
 let [u,v]=project(q.pin||q.p)
 if(u<0||u>W||v<0||v>H||u>W-47&&v<65)continue
 big.font='600 12px Arial'
 let labelName=q.hostel&&typeof q.hostel==='number'?'H'+q.hostel:q.name
 let w=big.measureText(labelName).width+15,Y=v-32,X=clamp(u-w/2,4,W-w-4)
 if(Y<2)Y=v+11
 if(labels.some(([a,b,l])=>Math.abs(b-Y)<28&&a+w+4>X&&a<X+l+4))continue
 labels.push([X,Y,w,q])
 big.fillStyle=q===selected?'#193f32':'#fffef0e8'
 big.beginPath();big.roundRect(X,Y,w,21,6);big.fill()
 big.fillStyle=q===selected?'white':'#293f32';big.fillText(labelName,X+7,Y+15)
 }
 bigLabels=labels
}
let bigLabels=[]
// A shared pin may lead to several rooms. Resolve a specific search
// before falling back to its first tour or the pool's original swim action.
function mapVisit(q){
 const classroom=roomOf(search.value)
 if(classroom?.place===q.name)return ['lesson','Enter '+classroom.code,q.name]
 if(q.id==='classroom'||q.id==='lhc3')return ['teaching','Rooms',q.name]

 if(q.hostel)return ['hostel','Enter',q.name]
 if(q.id==='courts')return ['courts','Play',q.name]
 if(!q.tour)return []
 const term=search.value.trim().toLowerCase()
 const halls=hallsAt(q.id)
 const match=term.length>1&&halls.find(f=>(f.name+' '+f.caption+' '+f.sources).toLowerCase().includes(term))
 if(q.id==='pool'&&!/gym|weight|station/.test(term))return ['pool','Swim',q.name]
 const f=match||halls[0]
 return ['hall:'+f.id,'Tour',f.name]
}
function choose(q){
 const [mode,verb,title]=mapVisit(q)
 $('#inside').hidden=!mode
 $('#inside').textContent=verb||''
 $('#inside').setAttribute('aria-label',mode?verb+' · '+title:'')
 selected=q;if(mapZoom>1)centre=(q.pin||q.p).slice();$('#selected').textContent=q.name;$('#explain').textContent=q.note+(q.shape?' Gold marks the building. Directions lead to the approach.':'')+(q.pinType==='area'?' The pin marks the area.':'')
 $$('#results button').forEach(b=>b.classList.toggle('on',b.place===q))
 drawMap()
}
function list(){
 for(const b of $$('.filters button'))b.setAttribute('aria-pressed',b.dataset.query===search.value)
 let clean=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['’]/g,'')
 let s=clean(search.value.trim()),rs=$('#results');rs.replaceChildren()
 const results=places.filter(q=>s==='hostel'&&q.hostel||clean(q.name+' '+q.alias).includes(s))
 filteredPins=['food','chai','sports','hostel'].includes(s)?results:null
 if(s){
  const rank=q=>s==='hostel'&&q.hostel?10:s==='oat'&&q.id===s?6:clean(q.name)===s?5:q.food&&/canteen/.test(s)?4:q.hostel&&['hostel '+q.hostel,'h'+q.hostel,'h '+q.hostel].includes(s)?2:clean(q.name).startsWith(s+' ')?1:0
  results.sort((a,b)=>rank(b)-rank(a))
 }
 for(let q of results){
 let b=document.createElement('button'),small=document.createElement('small')
 b.textContent=q.name;if(q.food)b.classList.add('food');small.textContent=meters(dist(pos(),q.p));b.append(small);b.place=q;b.onclick=()=>choose(q);rs.append(b)
 }
 $('#guideMe').disabled=$('#jump').disabled=!rs.children.length
 if(!rs.children.length){rs.textContent='No places found';$('#inside').hidden=true;$('#selected').textContent='';$('#explain').textContent=''}
 if(s&&rs.children.length)choose(rs.firstChild.place)
 else if(panel.open)choose(selected||closest)
 rs.scrollTop=0
}
for(const b of $$('.filters button'))b.onclick=()=>{search.value=b.dataset.query;list();if(!search.value)choose(closest)}
function atlas(){stop();mapZoom=1;centre=[-400,-65];$('#guideMe').textContent=ride?'Walk from bus':'Directions';search.value='';list();panel.showModal();choose(target||closest);requestAnimationFrame(drawMap);$('#panel .close').focus()}
function how(){stop();guide.showModal()}
$('#atlas').onclick=$('#mini').onclick=atlas;$('#how').onclick=how
$('#here').onclick=toggleFact;$('#cancel').onclick=()=>{clearRoute();updateHUD()}
$('#next').onclick=()=>{if(ride||trip){look=0;tilt=-.18}else if(turnInStands&&!target)turnInStands.face();else findRoute(suggested)}
for(let d of [panel,guide]){
 d.querySelector('.close').onclick=()=>d.close()
 d.onclick=e=>{if(e.target===d&&(!d.contains(document.elementFromPoint(e.clientX,e.clientY))||!d.getClientRects()[0]||e.offsetX<0||e.offsetY<0||e.offsetX>d.offsetWidth||e.offsetY>d.offsetHeight))d.close()}
}
if(/^https:\/\//.test(coffeeURL)){for(const a of document.querySelectorAll('[data-coffee]')){a.href=coffeeURL;a.target='_blank';a.rel='noopener';a.removeAttribute('aria-disabled');a.removeAttribute('title');a.hidden=false}}
search.oninput=list
big.canvas.onclick=e=>{
 if(skipTap){skipTap=false;return}
 let [a,b]=[e.offsetX,e.offsetY],pins=filteredPins||places,q=pins.reduce((r,q)=>dist([a,b],project(q.pin||q.p))<dist([a,b],project(r.pin||r.p))?q:r)
 let label=bigLabels.find(([X,Y,w])=>a>X&&a<X+w&&b>Y&&b<Y+21)
 const building=pins.find(place=>inBuilding(place,[(a-big.canvas.clientWidth*.5)/mapScale+centre[0],(b-big.canvas.clientHeight*.5)/mapScale+centre[1]]))
 if(label)q=label[3]
 else if(building&&dist([a,b],project(q.pin||q.p))>6)q=building
 else{
  const stacked=pins.filter(t=>dist(t.pin||t.p,q.pin||q.p)<.01)
  if(stacked.includes(selected))q=stacked[(stacked.indexOf(selected)+1)%stacked.length]
 }
 if(!filteredPins){search.value='';list()}
 choose(q);$('#results .on')?.scrollIntoView({block:'nearest'})
}
$('#inside').onclick=()=>{
 const mode=selected&&mapVisit(selected)[0]
 if(!mode)return
 panel.close()
 if(mode==='lesson'){explore.launchRoom(search.value);return}
 if(mode==='teaching'){explore.teaching();return}
 launch(selected,mode)
}
$('#jump').onclick=()=>{panel.close();reset(selected)}
$('#guideMe').onclick=()=>{panel.close();findRoute(selected)}
modes.forEach((b,i)=>b.onclick=()=>setMode(i))
let drag=null,stick=null
gl.onpointerdown=e=>{
 gl.setPointerCapture(e.pointerId)
 if(e.pointerType==='touch'&&e.clientX<innerWidth*.46){
 stick=[e.pointerId,e.clientX,e.clientY]
 let s=$('#stick');s.hidden=false;s.style.left=e.clientX-52+'px';s.style.top=e.clientY-52+'px';$('#stick i').style.transform=''
 }else drag=[e.pointerId,e.clientX,e.clientY]
}
gl.onpointermove=e=>{
 if(stick?.[0]===e.pointerId){
 joyX=clamp((e.clientX-stick[1])/51,-1,1);joyY=clamp((stick[2]-e.clientY)/51,-1,1)
 if(Math.abs(joyX)<.13)joyX=0
 $('#stick i').style.transform='translate('+joyX*38+'px,'+(-joyY*38)+'px)'
 }else if(drag?.[0]===e.pointerId){
 opening=false
 turn((e.clientX-drag[1])*.005);tilt=clamp(tilt-(e.clientY-drag[2])*.0036,-.66,.65)
 drag[1]=e.clientX;drag[2]=e.clientY
 }
}
gl.onlostpointercapture=e=>{if(stick?.[0]===e.pointerId){stick=null;joyX=joyY=0;$('#stick').hidden=true}else if(drag?.[0]===e.pointerId)drag=null}
gl.onwheel=e=>{e.preventDefault();if(visit.sitting)return;if(opening)tilt=.048;opening=false;zoom=clamp((first?1.4:zoom)+clamp(e.deltaY,-160,160)*.013,1.4,9);first=zoom<1.58;resize()}
window.onblur=()=>{stop();outingsUI.release()}
window.onkeydown=e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 let k=e.code
 if(photos.open||league.open||document.querySelector('.innerGuide[open],.campusDialog[open],#visitList[open]'))return
 if(!document.querySelector('dialog[open]')&&!outingsUI.current&&(stage.active||k==='KeyQ')){
  if(!e.repeat&&stage.key(k)){e.preventDefault();return}
  if(e.repeat&&stage.active&&!['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k)){e.preventDefault();return}
 }
 if(k==='KeyC'&&!document.querySelector('dialog[open]')){
  if(!e.repeat)photos.snap()
  return
 }
 if((k==='Space'||k==='Enter')&&e.target.matches('#sessionChat:focus-visible,.takePicture:focus-visible,#roomGame:focus-visible,#wingAction:focus-visible'))return
 if(day.open||report.open||about.open||visit.dialog.open||activity.dialog.open||outingsUI.keyboard(e))return
 if(panel.open||guide.open){if(k==='KeyM'&&panel.open&&e.target!==search)panel.close();return}
 if(k==='Space'&&e.target.matches('button:focus-visible'))return
 if(k==='Space'||k.startsWith('Arrow'))e.preventDefault()
 keys.add(k);if(e.repeat)return
 if(k==='KeyR'){e.preventDefault();visit.order();return}
 if(visit.sitting&&['KeyV','Escape','Space'].includes(k)){visit.leave();return}
 if(k==='KeyG'){e.preventDefault();friends.open();return}
 if(k==='KeyM'){e.preventDefault();atlas()}
 if(k==='KeyE'&&!$('#localPlay').hidden&&!visit.sitting)$('#localPlay').click()
 else if(k==='KeyE')toggleFact()
 if(k==='KeyH'||k==='Slash')how()
 if(k==='KeyV'){if(opening)tilt=.048;opening=false;first=!first;resize();if(!first&&zoom<2)zoom=6.1}
 if(k==='KeyF')setMode(mode===1?0:1)
 if(k==='KeyT')setMode(mode===2?0:2)
 if(k==='KeyB')setMode(mode===3?0:3)
 if(k==='Space'&&ride)pauseRide()
 if(k==='Space'&&!jump&&!mode)vertical=4
 if(/^Digit[1234]$/.test(k))setMode(+k[5]-1)
 if(k==='Escape'){clearRoute();finishRide()}
}
window.onkeyup=e=>{keys.delete(e.code);if(!league.open&&!document.querySelector('.campusDialog[open]'))outingsUI.keyboard(e)}
first=true;resize()
const initial=new URLSearchParams(location.search)
const findPlace=key=>places.find(q=>placeKey(q)===key||q.name===key)
const here=findPlace(initial.get('place'))||places[3]
reset(here,false);setMode(0)
if(['day','rain','gold'].includes(initial.get('sky')))setWeather(initial.get('sky'))
const onward=findPlace(initial.get('to'))
if(onward&&onward!==here)findRoute(onward,true)
$('#splash').dataset.phase='3'
$('#loading').textContent='Opening the 3D view…'
let last=performance.now(),frame=0
function loop(t){
 let dt=clamp((t-last)/1000,0,.09);last=t
 if(!league.open&&!document.querySelector('.innerGuide[open],.campusDialog[open],#visitList[open]')&&!outingsUI.paused&&!photos.open&&!day.open&&!panel.open&&!guide.open&&!visit.dialog.open&&!activity.dialog.open&&!about.open&&!report.open){
 render(t,dt);frame++
 photos.frame(t)
 if(frame===2){
 $('#splash').hidden=true;$('#ui').hidden=false
 if(initial.get('play')==='chase')stage.brief()
 else if(showWalk(initial.get('walk'))){/* a shared, optional walk */}
 else if(initial.get('social')==='chat'||initial.get('social')==='friends')friends.open(initial.get('social')==='chat')
 else if(roomOf(initial.get('room')))explore.launchRoom(initial.get('room'))
 else if(initial.get('show')==='classes')explore.teaching()
 else if(initial.get('show')==='housing')explore.housing()
 else if(initial.get('league')==='basketball'||initial.get('league')==='swimming'){
  league.show(initial.get('league')==='swimming'?'pool':'courts')
 }else if(here.items?.length&&initial.has('menu')&&!target){
  visit.order()
  const field=$('#dishFilter')
  if(here.menu&&initial.get('menu')){
   field.value=initial.get('menu').slice(0,90)
   field.dispatchEvent(new Event('input'))
  }
 }else if(byHall(initial.get('hall'))?.parent===here.id&&here.tour)launch(here,'hall:'+initial.get('hall'))
 else if(here.tour&&initial.get('play')==='explore')launch(here,'hall:'+here.tour)
 else if(initial.has('play')&&['civil-eng','idc','courts','pool','hill','classroom'].includes(here.id))launch(here,here.id)
 else if(here.id==='hostel13'&&initial.get('play')==='bridge')launch(here,'bridge')
 else if(here.hostel&&initial.get('play')==='explore')launch(here,'hostel')
 else if(initial.has('play')&&here.hostel)launch(here,'room')
 else if(initial.get('play')==='crocodile'&&here.id==='boat')launch(here,'crocodile')
 else if(initial.has('play')&&here.id==='boat')visit.order()
 else if(initial.get('tour')==='gulmohar')startRide(true)
 else if(!target&&!sunsetHere)toast(matchMedia('(pointer:coarse)').matches?'Drag left to move · Drag right to look':'WASD to move   ·   Drag to look   ·   V for camera',6100)
 }
 }
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
if(qa){
 let out=document.createElement('pre');document.body.append(out);out.style='position:fixed;top:90px;left:20px;background:#fff;color:#111;padding:8px;max-width:95vw;white-space:pre-wrap'
 const log=s=>out.textContent+=s+'\n'
 async function benchmark(){
 while(frame<12)await raf()
 log([innerWidth,innerHeight,pixel,trees,places.length,'invalid',places.filter(q=>!allowed(...q.p,.74)).map(q=>q.name)].join(' / '))
 log('first frames @ '+Math.round(performance.now())+' ms')
 for(let [i,m] of [[0,0],[2,1],[3,2],[1,0],[5,1],[13,2],[6,0],[0,3]]){
 let q=places[i];reset(q,false);setMode(m)
 for(let f=0;f<8;f++)await raf()
 keys.add('KeyW')
 let begin=await raf(),lt=begin,d=[],origin=pos()
 while(lt-begin<1350||d.length<6){let t=await raf();d.push(t-lt);lt=t}
 let a=d.sort((a,b)=>a-b),p=a[Math.floor(.95*d.length)]
 log(q.name+' m'+m+' '+Math.round(1000*d.length/(lt-begin))+' fps / '+Math.round(p)+' ms p95 / '+dist(pos(),origin).toFixed(1)+'m; '+renderer.info.render.calls+' calls '+Math.round(renderer.info.render.triangles/1000)+'k tri')
 stop()
 }
 let start=places[0].p
 for(let i of [1,2,3,4,5,13,16,17,18,20]){
 let q=places[i],p=route(start,q.p,1)
 log(q.name+' path '+p.length+' at '+q.p.map(v=>v.toFixed(1)).join(','))
 await raf()
 }
 log('complete');setMode(0);reset(places[0])
 }
 benchmark()
}
