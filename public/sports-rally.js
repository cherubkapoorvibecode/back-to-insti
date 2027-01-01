// One-on-one practice game. Coordinates run from the near baseline (0) to the far one (1).
const events={
 badminton:{speed:1.13,arc:76,field:'#277459',apron:'#123d35',name:'Badminton'},
 volleyball:{speed:1.36,arc:101,field:'#c76631',apron:'#145d62',name:'Volleyball'},
 tt:{speed:.93,arc:26,field:'#1757a0',apron:'#903140',name:'Table tennis'}
}
const lerp=(a,b,u)=>a+(b-a)*u
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))

export function rally(sport,random=Math.random){
 const event=events[sport]
 const state={you:0,them:0,best:0}
 function ready(){
  Object.assign(state,{phase:'serve',u:0,me:0,cpu:0,x:sport==='volleyball'?0:.16,y:0,z:0,count:0,message:'Serve into either corner'})
 }
 function score(won){
  if(won)state.you++;else state.them++
  const end=Math.max(state.you,state.them)>=5
  state.phase=end?'end':'point'
  state.message=end?(won?'You win!':'Friend wins'):(won?'Your point':'Friend’s point')
 }
 function launch(side,quality=0){
  const going=state.phase!=='out'
  Object.assign(state,{phase:going?'out':'in',from:state.x,target:side*(.66+.24*quality),u:0,
   duration:event.speed*(going?1-.29*quality:1.08)*Math.max(.77,1-state.count*.018)})
  state.count++
  state.best=Math.max(state.best,state.count)
 }
 function hit(side){
  if(state.phase==='end'){state.you=state.them=state.best=0;ready();return}
  if(state.phase==='point')ready()
  if(state.phase==='serve')launch(side)
  else if(state.phase==='in'&&state.u>=.69){
   state.y=0
   launch(side,1-Math.min(1,Math.abs(state.u-.89)*4))
  }
 }
 function tick(dt){
  const s=state,out=s.phase==='out'
  if(!out&&s.phase!=='in')return
  s.u=Math.min(1.09,s.u+dt/s.duration)
  const p=Math.min(1,s.u),t=sport==='badminton'?p*(1.43-.43*p):p
  s.x=lerp(s.from,s.target,t)
  s.z=out?t:1-t
  s.y=event.arc*Math.sin(Math.PI*p)
  if(sport==='tt')s.y=p<.72?26*Math.sin(Math.PI*p/.72)-10*p:21*Math.sin((p-.72)*6)-7.2
  if(out){
   // Keep the same reach per exchange on slower high sets and faster drives.
   const stride=Math.min(dt,Math.max(0,dt+s.duration*(1-s.u)))*1.26/event.speed
   s.cpu+=clamp(s.target-s.cpu,-stride,stride)
   if(p>=1){
    if(Math.abs(s.cpu-s.target)>.32)score(true)
    else launch(random()>.5?1:-1,random())
   }
  }else{
   s.cpu*=Math.exp(-dt*.64/event.speed)
   s.me=lerp(s.me,s.target,1-Math.exp(-dt*5))
   if(s.u>=1.09)score(false)
  }
 }
 ready()
 return {state,hit,tick}
}
function draw(c,sport,s){
 const e=events[sport],white='#fff7df'
 const point=(x,z)=>[240+x*(196-65*z),328-232*z]
 function dot(x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill()
 }
 function line(a,b,color,w=2){
  c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 const court=(x,z,u,v)=>line(point(x,z),point(u,v),'#fff4dbcd')
 c.fillStyle=e.apron;c.fillRect(0,0,480,380)
 c.beginPath()
 for(const p of [[-1,0],[1,0],[1,1],[-1,1]])c.lineTo(...point(...p))
 c.closePath();c.fillStyle=e.field;c.fill();c.lineWidth=3;c.strokeStyle=white;c.stroke()
 for(const side of [-1,1]){
  const edge=.5+side*.15
  if(sport!=='tt')court(-1,edge,1,edge)
  if(sport==='badminton'){court(0,edge,0,side>0?1:0);court(.86*side,0,.86*side,1)}
 }
 if(sport==='tt')court(0,0,0,1)
 const net=sport==='volleyball'?51:sport==='tt'?13:34
 const live=s.phase==='in'&&s.u>=.69
 function person(x,z,tint,swing){
  const [u,v]=point(x,z),f=z?.83:1
  c.save();c.translate(u,v);c.scale(f,f);c.lineCap='round'
  dot(0,0,15,'#08282d3a')
  for(const d of [-1,1]){
   line([0,-10],[d*11,5],'#162639',8)
   line([d*11,5],[d*15,5],white,5)
   line([d*7,-25],[d*19,-25+(sport==='volleyball'||swing?-14:4)],'#db975e',6)
  }
  line([0,-12],[0,-26],tint,19)
  dot(0,-40,10,'#df9862');dot(0,-46,9,'#312329')
  if(sport!=='volleyball'){
   const y=swing?-39:-21
   line([19,y],[29,y-12],white,3)
   dot(32,y-16,8,white);dot(32,y-16,6,sport==='tt'?'#db4520':'#88b7a9')
  }
  c.restore()
 }
 person(s.cpu,1,'#f6b739',s.phase==='in'&&s.u<.2)
 for(let y=0;y<net;y+=5)line([68,212-y],[412,212-y],'#10232485',1)
 for(let x=68;x<=412;x+=8)line([x,212],[x,212-net],'#10232485',1)
 for(const x of [68,412])line([x,212],[x,209-net],white,4)
 line([68,212-net],[412,212-net],white,3)
 person(s.me,0,'#4ad2e6',s.phase==='out'&&s.u<.2)
 const [x,y]=point(s.x,s.z),r=sport==='volleyball'?11:6
 dot(x,y,8,'#02161666')
 const h=y-s.y-(sport==='volleyball'?69:sport==='tt'?26:37)
 if(live){dot(x,h,21,'#d9ff7f77');dot(x,h,14,'#bbff54')}
 if(sport==='badminton'){
  c.beginPath();c.moveTo(x,h);c.lineTo(x-8,h-15);c.lineTo(x+8,h-15);c.fillStyle=white;c.fill()
 }
 dot(x,h,r+1,'#402e23');dot(x,h,r,sport==='tt'?white:'#ffe455')
 if(sport==='volleyball')line([x-r+2,h-4],[x+r-2,h+4],'#205883',5)
 c.fillStyle=live?'#d9ff7f':white;c.textAlign='center';c.font='bold 17px system-ui'
 c.fillText(live?'RETURN NOW':s.phase==='in'?'Wait for green':s.phase==='out'?'Watch the return':s.message,240,369)
}
export function playRally({sport,site}){
 const game=rally(sport),s=game.state
 const box=document.createElement('dialog')
 box.className='innerGuide rally';box.setAttribute('aria-label',events[sport].name+' match')
 box.innerHTML='<button class="close" aria-label="Close">×</button><h2></h2><p></p><canvas width="960" height="760" aria-label="Tap either half to aim"></canvas><div class="innerGrid"><button></button><button></button></div><small>First to five. Aim left or right with the buttons or arrow keys. Return on green and alternate corners to beat your friend.</small>'
 document.body.append(box)
 box.querySelector('h2').textContent=events[sport].name+' · '+site
 box.querySelector('.close').onclick=()=>box.close()
 const board=box.querySelector('canvas'),c=board.getContext('2d'),score=box.querySelector('p')
 c.scale(2,2)
 board.style.cssText='display:block;width:min(100%,59dvh);height:auto;margin:10px auto 0;border-radius:15px;touch-action:manipulation;cursor:pointer'
 score.role='status'
 const buttons=[...box.querySelectorAll('.innerGrid button')]
 buttons.forEach((b,i)=>{b.onclick=()=>game.hit(i?1:-1);b.style.touchAction='manipulation'})
 board.onclick=ev=>game.hit(ev.clientX<board.getBoundingClientRect().left+board.clientWidth/2?-1:1)
 box.onkeydown=ev=>{
  ev.stopPropagation()
  if(['ArrowLeft','ArrowRight','a','d'].includes(ev.key)){
   ev.preventDefault();if(!ev.repeat)game.hit(ev.key==='a'||ev.key==='ArrowLeft'?-1:1)
  }
 }
 let last=performance.now(),id,prev=''
 function frame(time){
  if(!box.open)return
  game.tick(Math.min(.06,(time-last)/1000));last=time
  const mode=s.phase==='in'&&s.u>=.69?'hit':s.phase
  if(prev!==mode){
   prev=mode
   score.textContent='You '+s.you+'   ·   Friend '+s.them+'   ·   Best rally '+s.best
   buttons.forEach((b,i)=>{
    b.hidden=mode==='end'&&i===1
    b.style.background=mode==='hit'?'#d9f199':'#1e554a'
    b.style.color=mode==='hit'?'#15392d':'#fff8e9'
    b.style.opacity=['out','in'].includes(mode)?.65:1
    b.textContent=mode==='end'?'Play again':(i?'':'← ')+(['serve','point'].includes(mode)?'Serve ':'Return ')+(i?'right →':'left')
   })
  }
  draw(c,sport,s);id=requestAnimationFrame(frame)
 }
 box.onclose=()=>{cancelAnimationFrame(id);box.remove()}
 box.showModal();frame(last)
}
