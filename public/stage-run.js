// A fictional PAF rehearsal played on the same campus, in simulation seconds.
// No identity, location or scores leave this browser.
import {T,allowed,dist,clamp} from './geo.js'
import {troupe} from './people.js'
import {oat,local,angle} from './sports-layout.js'
import {walkHeight} from './pavements.js'
const $=id=>document.getElementById(id)
const cast=[
 ['Asha','My cue is a whistle. Two blasts and the whole cast freezes. Even the people chasing you.','Will you whistle for me?','Deal. Whistle when someone gets close. I’ll give you one extra whistle.','oat','Show me the theatre'],
 ['Manu','Everyone turns up for the final. Come before the lights come on and we’ll give you the court.','Can I borrow a racquet?','Take the blue one. Open Quick matches in Sports facilities and pick H3 badminton.','hostel3','Take me to H3'],
 ['Tara','I can spot my wing from the top row. They clap a beat early, every time.','Can you throw off the other team?','I’ll get them to clap twice. You get a second freeze in the next chase.','oat','Where’s your wing sitting?'],
 ['Dev','You can tell who’s late for a lab by how fast they cycle past Café 92.','Where do you go after class?','Café 92. Wait for the Maggi, then come sit with us.','92','Meet at Café 92'],
 ['Mili','I missed a whole Tum-Tum waiting for a carrom rebound. Worth it.','Which room?','Try the board games room at New SAC. Bank the striker off the far cushion.','new-sac','Show me New SAC']
]
const names=['sidelines','encore']
const crowdKey='insti.paf.visits.1'
function read(key){try{return Number(localStorage.getItem(key))||0}catch{return 0}}
function write(key,n){try{localStorage.setItem(key,n)}catch{}}
const clearLine=(a,b,r=.24)=>{
 const count=Math.ceil(dist(a,b)/.23)
 for(let i=1;i<=count;i++){
  const t=i/count
  if(!allowed(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,r))return false
 }
 return true
}
export function rehearsal(scene,places,actors,stop,arrive,look){
 const ui=$('ui'),say=$('talkNearby'),panel=$('backstage'),hint=$('stageInfo'),options=$('stageChoices')
 const target=$('stageTarget'),run=$('runHold'),band=$('runBoard'),call=$('whistle')
 const point=id=>places.find(q=>q.id===id)
 const host=oat(1.53,-10.18),pickup=oat(0,16.3),crew=point('oat').p
 const group=new T.Group();scene.add(group);group.name='PAF crew'
 let peeking=false
 let humans,active=false,hard=false,holding=false,time=0,tick=0,chosen,extra=false,freeze=0,charges=1
 let goal,phase=0,wards=[],seen=-1,winCount=read(crowdKey),started=false,side=0
 const optionsFor=(title,text,buttons,tag='PAF · Old SAC')=>{
  stop();holding=false
  $('stageTitle').textContent=title;hint.textContent=text;$('stageAt').textContent=tag
  options.replaceChildren()
  for(const [txt,act] of buttons){
   const b=document.createElement('button');b.textContent=txt
   b.onclick=()=>{panel.close();act()};options.append(b)
  }
  if(!panel.open)panel.showModal()
 }
 function talk(){
  if(!chosen||active)return
  const pick=chosen.i,[name,line,question,answer,id,action]=cast[pick]
  const goto=()=>arrive(point(id))
  const plays=()=>brief()
  const perk=pick===0||pick===2
  const reply=()=>{
   if(perk)extra=true
   optionsFor(name,'“'+answer+'”',[[perk?'Start rehearsal':action,perk?plays:goto],['Maybe later',()=>{}]],'On campus')
  }
  const heard=read('insti.hello.'+pick)
  write('insti.hello.'+pick,1)
  optionsFor(name,'“'+(heard&&winCount&&perk?'You made the stage! Want to try the encore?':line)+'”',[[question,reply],[action,goto],['Steal the show',plays]],heard?'Back on campus':'On campus · Meet a student')
 }
 function brief(){
  $('things').close()
  const score=read('insti.paf.sidelines')
  optionsFor('Steal the show','The golden mic is in the middle of the OAT. Grab it, then take either side staircase onto the stage. The rival cast will try to tag you. Use your whistle to freeze them.'+(extra?' A friend gave you a second whistle.':'')+(score?' Your best run took '+score.toFixed(1)+'s.':''),
   [['Run the scene',()=>begin(false)],['Encore · two chasers',()=>begin(true)],['Just visit the steps',()=>arrive(point('oat'))]],'Old SAC · Rehearsal')
 }
 function begin(tough){
  arrive(point('oat'));look(angle,-.06)
  hard=tough;phase=0;time=0;started=false;active=true;goal=pickup;chosen=null;side=0;freeze=0
  charges=extra?2:1;extra=false;holding=false
  ui.classList.add('rehearsing');band.hidden=false;say.hidden=true
  target.hidden=false;target.textContent='Golden mic';call.disabled=false
  wards=[]
  $('stageClock').textContent=tough?'18.0':'24.0'
  $('stageCue').textContent='Walk forward to start'
  $('stageWhistles').textContent=charges
  $('stagePressure').textContent='Ready'
  $('stageHeat').value=0
  $('stageHelp').textContent='Move with WASD or hold Run. Tap the arrow to face your next cue.'
  run.blur()
 }
 function end(reason){
  if(!active)return
  active=holding=peeking=false;band.hidden=target.hidden=true;ui.classList.remove('rehearsing')
  wards=[];group.visible=false;stop()
  if(!reason)return
  const won=reason==='stage',key='insti.paf.'+names[+hard],old=read(key)
  if(won){
   winCount++;write(crowdKey,winCount)
   if(!old||time<old)write(key,time)
  }
  const desc=won?'You made it in '+time.toFixed(1)+'s via the '+(side<0?'left':'right')+' stairs. '+(!old?'First finish.':time<old?'New best time!':'Your best is '+old.toFixed(1)+'s.')+' The curtain is yours.':
    reason==='tag'?'The rival cast caught you. Save your whistle for the turn at the edge of the stage.':
    reason==='out'?'You left the rehearsal area. Stay between the entrance and the stage.':'The curtain came down. After the mic, aim for the gold lights at either side of the stage.'
  optionsFor(won?'You stole the show':reason==='tag'?'Tagged!':'Cut!',desc,
   [['Run it again',()=>begin(hard)],[hard?'One chaser':'Try the encore',()=>begin(!hard)],['Keep exploring',()=>{}]],'PAF · '+(hard?'Encore':'Rehearsal'))
 }
 function whistle(){
  if(!active||!started||!charges||freeze>0)return
  freeze=2.55;charges--;call.blur();$('stageWhistles').textContent=charges
 }
 function addChaser(pos){
  wards.push({p:pos,trail:[],dir:angle,travel:0})
 }
 function cue(){
  if(!active)return
  look(Math.atan2(goal[0]-last[0],last[1]-goal[1]),phase===0&&local(...last)[1]<0?0:-.14)
  $('stageTurn').blur()
 }
 say.onclick=talk;call.onclick=whistle;$('stageTurn').onclick=cue
 $('stopRun').onclick=()=>end();$('tryScene').onclick=brief
 $('closeStage').onclick=()=>panel.close()
 run.onpointerdown=e=>{e.preventDefault();run.setPointerCapture(e.pointerId);holding=true}
 run.onpointercancel=run.onlostpointercapture=()=>holding=false
 run.onkeydown=e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();holding=true}}
 run.onkeyup=()=>holding=false
 run.onblur=()=>holding=false
 const rear=$('lookBack')
 rear.onpointerdown=e=>{e.preventDefault();rear.setPointerCapture(e.pointerId);peeking=true}
 rear.onkeydown=e=>{if(['Enter','Space'].includes(e.code)){e.preventDefault();peeking=true}}
 rear.onpointercancel=rear.onlostpointercapture=rear.onkeyup=rear.onblur=()=>peeking=false
 window.addEventListener('keyup',e=>{if(e.code==='KeyB')peeking=false})
 window.addEventListener('blur',()=>holding=peeking=false)
 let last=crew
 function placeLabel(el,p,height,cam){
  const v=new T.Vector3(p[0],walkHeight(...p)+height,p[1]).project(cam)
  if(v.z>1||v.z<0||Math.abs(v.x)>.97||Math.abs(v.y)>.94){el.hidden=true;return}
  el.hidden=false
  const w=el.offsetWidth/2+9
  el.style.left=clamp((.5+v.x/2)*innerWidth,w,innerWidth-w)+'px'
  let h=clamp((.5-v.y/2)*innerHeight,innerHeight<480?92:118,innerHeight-125)
  if(el===say){
   const x=parseFloat(el.style.left)
   for(const id of ['invite','localPlay','action','notice']){
    const item=$(id)
    if(item.hidden||id==='notice'&&item.style.opacity!=='1')continue
    const r=item.getBoundingClientRect()
    if(x-w<r.right&&x+w>r.left&&h-el.offsetHeight<r.bottom+8&&h>r.top-8)h=r.bottom+el.offsetHeight+8
   }
   if(h>innerHeight-118){el.hidden=true;return}
  }
  el.style.top=h+'px'
 }
 function mic(at,t){
  humans.root(at[0],walkHeight(...at)+.92+.06*Math.sin(t*3),at[1],t*1.8,1)
  humans.D(0,0,0,.053,.47,.053,0x433023)
  humans.D(0,.18,0,.063,.11,.063,0xf4a41a)
  humans.E(0,.322,0,.148,.15,.148,0xffc746)
  humans.D(0,.322,0,.151,.028,.151,0xb87321)
 }
 function chase(player,cam,yaw,dt){
  const [u,v]=local(...player)
  if(!started&&dist(crew,player)>.75){started=true;addChaser(crew.slice())}
  if(started)time+=dt
  if(v< -17||v>38||Math.abs(u)>19.9){end('out');return}
  const left=(hard?18:24)-time
  if(left<=0){end('late');return}
  if(phase===0){
   mic(pickup,tick)
   if(dist(player,pickup)<1.85){
    phase=1;side=u<-.25?-1:1;goal=oat(side*6.23,29.1)
    if(hard)addChaser(oat(-side*6,22))
    $('stageHelp').textContent='Take either set of steps. Tap the arrow to line up.'
   }
  }
  if(phase===1){
   if(Math.abs(u)>.9)side=Math.sign(u)
   goal=oat(side*6.23,29.1)
   if(v>28.18&&Math.abs(u)>4.64&&Math.abs(u)<7.98){phase=2;goal=oat(side*6.23,31.5)}
  }
  if(phase===2&&v<28.18)phase=1
  if(phase===2&&v>=30.15&&Math.abs(u)<8.6){end('stage');return}
  if(phase)for(let s of [-1,1]){
   const p=oat(s*6.2,28)
   humans.root(p[0],walkHeight(...p)+.06,p[1],angle)
   for(let j=0;j<3;j++){
    humans.B(-.18,.02,-j*.42,.54,.031,.09,0xffc236,0,-.45)
    humans.B(.18,.022,-j*.42,.54,.031,.09,0xffc236,0,.45)
   }
  }
  freeze=Math.max(0,freeze-dt)
  let distance=Infinity
  for(const [i,ch] of wards.entries()){
   const a=ch.p,Q=ch.trail
   if(!Q.length||dist(Q.at(-1),player)>.23)Q.push(player)
   // Follow actual footsteps on the stairs. Cut a corner only if the
   // mask is clear and both runners are on the flat orchestra floor.
   const [X,Z]=local(...a)
   if(Z>10.5&&v>10.5&&Z<28.1&&v<28.1&&Math.max(Math.abs(u),Math.abs(X))<8.8&&clearLine(a,player))Q.splice(0,Q.length,player)
   let budget=freeze>0||time<1.75?0:dt*(i?2.16:hard?5.02:4.28)
   while(Q.length&&budget>0){
    const [x,z]=Q[0],d=dist(a,Q[0]),step=Math.min(budget,d)
    if(d>.0001){
     ch.dir=Math.atan2(x-a[0],a[1]-z)
     const next=[a[0]+(x-a[0])*step/d,a[1]+(z-a[1])*step/d]
     if(!allowed(...next,.15))break
     a[0]=next[0];a[1]=next[1];ch.travel+=step;budget-=step
    }
    if(d<=step+.0001)Q.shift()
   }
   const gap=dist(player,a)
   distance=Math.min(distance,gap)
   if(time>1.75&&!freeze&&gap<1.03&&clearLine(a,player)){end('tag');return}
   humans.root(a[0],walkHeight(...a),a[1],ch.dir)
   humans.human(301+i*4,freeze?'talk':'run',tick,ch.travel,gap,freeze?1:0)
   humans.B(0,1.32,-.005,.42,.09,.25,freeze?0x9bdbdb:0xfe672b)
  }
  // The lit arrow always represents the next reachable turn.
  const bearing=Math.atan2(goal[0]-player[0],player[1]-goal[1])-yaw
  $('stageCompass').style.transform='rotate('+bearing+'rad)'
  $('stageCue').textContent=started?(phase?'Reach the stage':'Grab the mic')+' · '+Math.ceil(dist(goal,player))+' m':'Walk forward to start'
  $('stageClock').textContent=left.toFixed(1)
  $('stagePressure').textContent=freeze?'Frozen '+freeze.toFixed(1)+'s':!started?'Ready':time<1.75?'Go!':Math.ceil(distance)+' m away'
  $('stageHeat').value=freeze?0:clamp(1-distance/11,0,1)
  target.textContent=phase?'Side steps':'Golden mic'
  call.disabled=!started||freeze>0||!charges
  placeLabel(target,goal,1.68,cam)
  if(peeking||v<3&&!phase)target.hidden=true
 }
 function update(player,yaw,cam,dt,walking){
  tick+=dt;last=player;chosen=null
  const atOat=dist(player,host)<42
  group.visible=active||atOat
  if(group.visible){
   humans??=troupe(group);humans.begin()
   if(active)chase(player,cam,yaw,dt)
   else{
    humans.root(host[0],walkHeight(...host),host[1],Math.atan2(player[0]-host[0],host[1]-player[1]))
    humans.human(151,'talk',tick,0,dist(player,host),1)
   }
   humans.finish()
  }
  say.hidden=true
  if(!walking||active)return
  let best=6.25
  for(const [kind,id,x,z] of [...actors(),['crew',0,...host]]){
   if(!['walk','talk','sit','tea','crew'].includes(kind))continue
   const p=[x,z],d=dist(player,p)
   if(d>best||d<.58)continue
   const dot=((x-player[0])*Math.sin(yaw)-(z-player[1])*Math.cos(yaw))/d
   if(dot<(id===seen?.58:.64)||!clearLine(player,p,.05))continue
   chosen={i:kind==='crew'?0:id%cast.length,p,id};best=d
  }
  if(chosen){
   seen=chosen.id
   say.querySelector('span').textContent='Talk to '+cast[chosen.i][0]
   placeLabel(say,chosen.p,2.03,cam)
   if(say.hidden)chosen=null
  }
 }
 return {update,brief,hide(){group.visible=false;say.hidden=true;chosen=null},get active(){return active},get peeking(){return active&&peeking},get holding(){return holding},
  key(k){
   if(active){
    if(k==='Escape')end()
    if(k==='KeyQ')whistle()
    if(k==='KeyB')peeking=true
    if(k==='KeyE')cue()
    return !['KeyW','KeyS','KeyA','KeyD','KeyV','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(k)
   }
   if(k==='KeyQ'&&chosen){talk();return true}
   return false
  }}
}
