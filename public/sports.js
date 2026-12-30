// Short games rendered in place on the same outdoor court and pool as the walk.
import {T,PI,TAU,clamp,sin,cos,mix,alt,canvas,texture} from './geo.js'
import {attempts,catchZone,race} from './league.js'
import {court} from './grounds.js'
const V=T.Vector3
const ballGeometry=new T.SphereGeometry(1,32,20)
function part(group,col,w,h,d,x=0,y=0,z=0){
 const m=new T.Mesh(ballGeometry,new T.MeshStandardMaterial({color:col,roughness:.72}))
 group.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true
 return m
}
function limb(group,col,r){
 const p=part(group,col,r,1,r),axis=new V(0,1,0)
 return (a,b)=>{
  p.position.copy(a).lerp(b,.5)
  p.scale.y=a.distanceTo(b)*.57
  p.quaternion.setFromUnitVectors(axis,b.clone().sub(a).normalize())
 }
}
function focus(cam,p,q){cam.position.copy(p);cam.lookAt(q)}
export function hoops(world,ui,match){
 const root=new T.Group(),ball=new T.Group()
 world.add(root);root.add(ball)
 const {at}=court(723515097),P=(u,v,h)=>new V(...at(u,v,h))
 const target=P(0,-12.38,3.05),up=new V(0,1,0),floor=target.y-3.05+.057
 const forward=P(0,-12.38,0).sub(P(0,0,0));forward.y=0;forward.normalize()
 const across=new V().crossVectors(forward,up)
 const tex=canvas(512,256)
 tex.fillStyle='#de6b22';tex.fillRect(0,0,512,256)
 for(let j=1;j<256;j+=4)for(let i=j%8;i<512;i+=5){
  tex.fillStyle='#a04416';tex.beginPath();tex.arc(i,j,1.25,0,TAU);tex.fill()
 }
 const leather=part(ball,0xffffff,.12,.12,.12)
 leather.material.map=texture(tex)
 for(let i=0;i<4;i++){
  const curve=[]
  for(let j=0;j<90;j++){
   const a=j*TAU/90
   const p=new V(cos(a),sin(a),i<2?0:(i===2?-1:1)*(.49+.28*cos(2*a)))
   if(i===1)p.applyAxisAngle(up,PI/2)
   curve.push(p.normalize().multiplyScalar(.1193))
  }
  ball.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curve,true),90,.0026,5,true),new T.MeshBasicMaterial({color:0x37221e})))
 }
 const c=canvas(64),grad=c.createRadialGradient(32,32,1,32,32,31)
 grad.addColorStop(0,'#191611cd');grad.addColorStop(1,'#1d170f00');c.fillStyle=grad;c.fillRect(0,0,64,64)
 const shade=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false}))
 shade.rotation.x=-PI/2;root.add(shade)
 let age=0,power=0,charging=false,flying=false,tries=0,made=0,spot=0,scored=false,rim=false,side=0
 const velocity=new V(),eye=new V(),from=new V()
 const names=['Free throw','Left wing','Right wing','Long shot']
 const centre=.62,half=()=>spot===0?.04:.075
 const shots=[[],[]]
 let rival=false,ended=false
 function updateScore(){
  if(!match){ui.stat(made+' / '+tries);return}
  const n=Math.min(attempts,shots[+rival].length+1)
  ui.title('Basketball · '+(match.day+1)+' of 3')
  ui.stat((rival?match.away+' shoots':'Your throw')+' · '+n+' / '+attempts)
  match.board(shots,rival)
 }
 let result='',onTarget=false
 function ready(replay=false){
  if(!replay||rival)result=''
  charging=flying=false;age=power=0;scored=rim=false
  const [a,b]=[[0,-8.2],[3.06,-8.42],[-3.06,-8.42],[0,-5.4]][spot]
  eye.copy(P(a,b,1.72))
  const d=target.clone().sub(eye);d.y=0;d.normalize()
  from.copy(eye).addScaledVector(d,.745);from.addScaledVector(across,.061);from.y-=.042
  ball.position.copy(from);velocity.set(0,0,0)
  ui.title('Basketball · '+names[spot]);ui.hint(result||'Hold and release in the green zone')
  ui.primary('Hold to shoot');ui.secondary('Move');if(!replay)ui.meter(0,centre,half())
  if(match){
   leather.material.color.set(rival?0x75c9ff:0xffffff)
   ui.hint(rival?match.away+' at the line':replay?result:'Hold, then release in green')
   ui.lock(rival);ui.primary(rival?match.away+' shoots':'Hold to shoot')
   ui.meter(0,centre,half())
  }
  updateScore()
 }
 function release(){
  if(!charging)return
  charging=false;flying=true;if(!rival)tries++;age=0
  const strength=power-centre,delta=Math.abs(strength)
  onTarget=delta<=half()+1e-9
  const aim=target.clone().sub(from);const length=Math.hypot(aim.x,aim.z)
  const duration=.97+.049*length
  // Free throws use the ball's actual raised release point. A marginal
  // miss catches the outside lip. Excess power also pulls the shot wide
  // so a maxed-out throw cannot rebound straight back down the centre.
  if(spot===0){
   aim.copy(target).sub(ball.position)
   if(onTarget)aim.addScaledVector(forward,strength*1.2)
   else{
    const excess=delta-half()
    aim.addScaledVector(forward,strength<0?-.252-excess*2.9:.116+excess*2.9)
    if(strength>0)aim.addScaledVector(across,.245+excess*2.7)
   }
  }
  velocity.copy(aim).multiplyScalar(1/duration)
  velocity.y+=4.905*duration+(spot?strength*1.28:0)
  ui.primary('In flight…')
  if(match)ui.lock(true)
  ui.hint(rival?match.away+' shoots':'Released at '+Math.round(power*1000)/10+'%')
  updateScore()
 }
 function integrate(dt){
  const p=ball.position,was=p.y
  p.addScaledVector(velocity,dt);p.y-=4.905*dt*dt;velocity.y-=9.81*dt
  const diff=p.clone().sub(target),acrossR=diff.dot(across),depth=diff.dot(forward)
  // Backboard plane and circular rim, all simulated in metres.
  if(depth>.19&&depth<.42&&Math.abs(acrossR)<1.02&&diff.y>-.26&&diff.y<1.02&&velocity.dot(forward)>0){
   p.addScaledVector(forward,.19-depth);velocity.addScaledVector(forward,-1.63*velocity.dot(forward))
  }
  const radial=Math.hypot(diff.x,diff.z)
  if((spot!==0||onTarget)&&was>=target.y&&p.y<target.y&&radial<.115&&!scored){
   scored=true
   if(!rival)made++
   result=rival?match.away+' scores':rim?'Made · in off the rim!':'Swish!'
   ui.hint(result)
   if(!match)updateScore()
  }
  const nearest=target.clone().addScaledVector(new V(diff.x,0,diff.z).normalize(),.235)
  const normal=p.clone().sub(nearest),sep=normal.length();normal.normalize()
  if(sep<.132&&velocity.dot(normal)<0&&!scored){
   p.addScaledVector(normal,.132-sep)
   velocity.addScaledVector(normal,-1.64*velocity.dot(normal));rim=true
  }
  if(scored&&p.y>target.y-.48)velocity.addScaledVector(forward,-velocity.dot(forward)*dt*19)
  if(p.y<floor+.12&&velocity.y<0){
   velocity.y*=-.66;p.y=floor+.12
   if(!scored)miss()
  }
 }
 function miss(){
  if(result)return
  if(rival){result=match.away+' missed';ui.hint(result);return}
  const close=Math.abs(power-centre)<=half()+.025
  result=power<centre?(close?'Miss · just short':'Miss · too little power'):(close?'Miss · just long':'Miss · too much power')
  ui.hint(result)
 }
 function settle(){
  if(!scored)miss()
  if(!match){ready(true);return}
  shots[+rival].push(scored)
  match.board(shots,rival)
  if(shots[1].length===attempts){
   ended=true
   match.complete(made,shots[1].filter(Boolean).length)
   return
  }
  rival=!rival
  ready(true)
 }
 ready()
 return {
  get visited(){return tries>0},get baskets(){return made},
  down(){if(ended||rival||flying||charging)return;charging=true;age=power=0;result='';ui.meter(0,centre,half());ui.primary('Release');ui.hint('Release in green')},
  up(){if(!rival)release()},
  release(){if(match&&charging&&!rival){charging=false;ready()}},
  extra(){if(!match&&!flying){spot=(spot+1)%4;ready()}},
  tick(cam,dt){
   if(ended)return
   age+=dt
   if(!flying&&rival){
    // Give the opponent the same ballistics, timing window and rim as the player.
    const planned=match.powers[shots[1].length]
    power=Math.min(planned,age*1.06)
    charging=true;ui.meter(power,centre,half())
    ball.position.y=from.y+.12*power
    if(power===planned)release()
   }else if(!flying){
    if(charging){power=1-Math.abs(age*1.06%2-1);ui.meter(power,centre,half())}
    ball.position.copy(from);ball.position.y+=charging?.12*power:.012*sin(age*3)
   }else{
    const steps=Math.ceil(dt/.004)
    for(let j=0;j<steps;j++)integrate(dt/steps)
    ball.rotation.x+=dt*7.6
    if(age>(match?2.04:2.38))settle()
   }
   const p=ball.position
   shade.position.set(p.x,alt(p.x,p.z)+.071,p.z)
   shade.scale.setScalar(.38+.13*(p.y-floor));shade.material.opacity=clamp(1-(p.y-floor)*.155,.1,.9)
   const view=target.clone();view.y-=.94
   if(flying)view.y+=Math.max(0,p.y-floor-1.62)*.45
   side=mix(side,view.y,side?1-Math.exp(-dt*11):1)
   view.y=side;focus(cam,eye,view)
  },
  get position(){return [eye.x,eye.z]},
  destroy(){dispose(root)}
 }
}

function swimmerRig(root,at,t,lane,cap,cloth){
 const P=(u,v,h)=>new V(...at(u,v,h))
 const body=new T.Group(),swimmer=new T.Group()
 root.add(swimmer);swimmer.add(body);swimmer.rotation.y=-t
 const skin=0xa76039
 part(body,cloth,.205,.122,.37,0,0,-.165)
 part(body,cloth,.172,.119,.217,0,-.014,.126)
 part(body,skin,.087,.089,.131,0,.008,-.517)
 part(body,skin,.107,.104,.133,0,.037,-.604)
 part(body,cap,.113,.092,.134,0,.082,-.586)
 part(body,0x153849,.112,.047,.041,0,.024,-.709)
 const sides=[-1,1].map(s=>{
  const upper=limb(body,skin,.059),lower=limb(body,skin,.046),hand=part(body,skin,.05,.025,.095)
  const thigh=limb(swimmer,cloth,.089),shin=limb(swimmer,skin,.053),foot=part(swimmer,skin,.053,.04,.123)
  return phase=>{
   const a=phase+(s<0?PI:0),rise=Math.max(0,sin(a))
   const shoulder=new V(s*.166,.006,-.374)
   const elbow=new V(s*(.238+.132*rise),.016+.253*sin(a),-.37+.246*cos(a))
   const wrist=new V(s*(.208+.104*rise),-.024+.184*sin(a)-.083*rise,-.408+.547*cos(a))
   upper(shoulder,elbow);lower(elbow,wrist);hand.position.copy(wrist);hand.rotation.x=.61*sin(a)
   const k=sin(3*phase)*s
   const hip=new V(s*.083,-.03,.13),knee=new V(s*.09,-.07+k*.095,.526),ankle=new V(s*.09,-.066+.138*sin(3*phase-.65)*s,.93)
   thigh(hip,knee);shin(knee,ankle);foot.position.copy(ankle);foot.position.z+=.085;foot.rotation.x=-.06-.159*k
  }
 })
 const rings=[]
 for(let i=0;i<13;i++){
  const m=new T.Mesh(new T.RingGeometry(.93,1,38),new T.MeshBasicMaterial({color:0xdbfaff,transparent:true,opacity:.48,side:T.DoubleSide,depthWrite:false}))
  root.add(m);m.rotation.x=-PI/2;rings.push(m)
 }
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial({color:0xe0fbff,opacity:.63,transparent:true}),68)
 swimmer.add(bubbles)
 const obj=new T.Object3D()
 function draw(d,speed,phase){
  const v=24.12-d*.9648
  const pos=P(lane,v,.085)
  swimmer.position.copy(pos);body.rotation.z=.26*cos(phase)
  body.position.y=.009*sin(phase*2);sides.forEach(fn=>fn(phase))
  for(let i=0;i<rings.length;i++){
   const m=rings[i],f=(i/13+phase*.22)%1
   m.position.copy(P(lane+(i%2?1:-1)*(.14+.22*f),v+.29+f*2.2,.094))
   m.scale.setScalar(.097+.504*f)
   m.material.opacity=(1-f)*.43*speed/1.94;m.visible=m.position.z<at(lane,24.95,.1)[2]
  }
  for(let i=0;i<68;i++){
   const f=(phase*.56+i*.618)%1,end=i%4===1
   obj.position.set((i%2?1:-1)*(.075+f*.19+(end?.19:0)),f*(1-f)*(.14+.38*(i%7)/7),end?-.63+f:.69+1.22*f)
   obj.scale.setScalar((1-f)*.018*speed)
   obj.updateMatrix();bubbles.setMatrixAt(i,obj.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
  return v
 }
 return {draw,position:swimmer.position}
}
export function swim(world,ui,match){
 const root=new T.Group();world.add(root)
 const {at,t}=court(556314745),P=(u,v,h)=>new V(...at(u,v,h))
 const lane=1.25,player=swimmerRig(root,at,t,lane,0xe29824,0x144053)
 if(match)return meet(root,at,t,P,player,ui,match)
 let held=false,speed=0,phase=0,d=0,elapsed=0,finished=false,started=false,follow=true
 function reset(){
  held=started=finished=false;d=elapsed=speed=phase=0
  ui.title('New Swimming Pool');ui.primary('Hold to swim');ui.secondary('Side view');ui.hint('Hold the button or Space to swim')
 }
 function kick(){if(finished)reset();held=started=true;ui.hint('');ui.primary('Swimming')}
 reset()
 return {
  get visited(){return finished},
  get distance(){return Math.floor(d)},
  down:kick,up(){held=false;if(!finished)ui.primary('Hold to swim')},
  extra(){follow=!follow;ui.secondary(follow?'Side view':'Follow')},
  tick(cam,dt){
   if(started&&!finished){
    elapsed+=dt;speed=mix(speed,held?1.94:0,1-Math.exp(-dt*(held?2.65:2.12)))
    d=Math.min(50,d+speed*dt)
    if(d>=50){finished=true;held=false;speed=0;ui.hint('One length complete');ui.primary('Swim again')}
   }
   ui.stat(Math.floor(d)+' / 50 m · '+elapsed.toFixed(1)+' s');ui.meter(d/50)
   phase+=dt*(speed*2.9+.33)
   const v=player.draw(d,speed,phase)
   // Rise above the starting block until the swimmer is clear.
   const start=Math.max(0,1-d/4)
   const eye=follow?P(lane+.51+1.24*start,v+3.5-.74*start,1.63+1.13*start):P(lane+3.9,v+.8,1.28)
   focus(cam,eye,P(lane,v-(follow?.62:0),.18))
  },
  get position(){return [player.position.x,player.position.z]},
  destroy(){dispose(root)}
 }
}
// In a meet the gold and blue caps occupy the two centre lanes. The
// opponent swims a fixed split. Wait for both wall touches before scoring.
function meet(root,at,t,P,player,ui,match){
 const other=swimmerRig(root,at,t,-1.25,0x38bbff,0x164c9f),run=race()
 const {centre,width}=catchZone
 let clock=0,follow=true,ended=false,phase=0,opPhase=0,settle=0
 ui.title('Swimming · '+(match.day+1)+' of 3')
 ui.primary('Push off');ui.secondary('Side view')
 ui.hint('Gold cap · Tap once per green sweep')
 ui.meter(0,centre,width)
 return {
  get distance(){return Math.floor(run.distance)},
  get visited(){return run.score!==null},
  down(){
   if(run.score!==null)return
   const cue=run.stroke()
   if(cue)ui.hint(cue)
   ui.primary('Tap to swim')
  },
  extra(){follow=!follow;ui.secondary(follow?'Side view':'Follow')},
  tick(cam,dt){
   if(ended)return
   if(run.started){run.tick(dt);clock+=dt}
   const done=run.score!==null,oppDone=clock>=match.time/100
   const speed=done?0:run.speed,oppSpeed=run.started&&!oppDone?5000/match.time:0
   const rival=oppDone?50:5000*clock/match.time
   phase+=dt*(Math.min(speed,2.7)*2.9+.33);opPhase+=dt*(oppSpeed*2.9+.33)
   const v=player.draw(run.distance,speed,phase),w=other.draw(rival,oppSpeed,opPhase)
   ui.stat((run.score===null?run.elapsed:run.score/100).toFixed(2)+' s · '+Math.floor(run.distance)+' / 50 m')
   ui.meter(run.meter,centre,width)
   match.board([run.distance,rival],run.used)
   if(done){
    ui.hint(oppDone?'Both at the wall':'Waiting for '+match.away+' · '+Math.ceil(50-rival)+' m to go')
    ui.primary('Finished');ui.lock(true)
   }else if(run.started&&!run.used&&run.meter<.26){
    ui.hint(oppDone?match.away+' finished · Keep swimming':'Tap in green')
   }
   const start=Math.max(0,1-run.distance/5),portrait=cam.aspect<.8
   const gap=clamp(w-v,-7,7),trail=Math.max(0,gap)
   if(follow){
    focus(cam,P(.04,v+(portrait?5.3:4.2)+trail,2.26+start+.23*trail),P(0,v-.52+gap*.33,.13))
   }else{
    // Pull back as the lanes separate. Frame the gold cap even if the
    // other swimmer is too far behind to fit a close side view.
    const offset=clamp((w-v)*.5,-5,5),mid=v+offset,span=Math.abs(offset)+1.38
    const reach=Math.max(7.4,1.25+span/(Math.tan(cam.fov*PI/360)*cam.aspect))
    const side=Math.min(11,reach*.89)
    focus(cam,P(side,mid,.13+Math.sqrt(reach*reach-side*side)),P(0,mid,.13))
   }
   if(done&&oppDone&&(settle+=dt)>.75){
    ended=true;match.complete(run.score,match.time)
   }
  },
  get position(){return [player.position.x,player.position.z]},
  destroy(){dispose(root)}
 }
}
export function dispose(group){
 group.removeFromParent()
 group.traverse(m=>{if(!m.isMesh)return;m.geometry.dispose();m.material.map?.dispose();m.material.dispose();if(m.isInstancedMesh)m.dispose()})
}
