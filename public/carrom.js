import {boardGame,holes} from './carrom-game.js'
const $=s=>document.querySelector(s)
const tau=Math.PI*2
function circle(c,x,y,r,fill,stroke,width=1){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c,x,y,u,v,col,w=1){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function wood(){
 const board=document.createElement('canvas')
 board.width=board.height=1200
 const c=board.getContext('2d')
 c.scale(2,2)
 const dark='#39271e',red='#ad3222'
 c.fillStyle=dark;c.fillRect(0,0,600,600)
 const light=c.createRadialGradient(214,168,32,300,295,385)
 light.addColorStop(0,'#fff0c7');light.addColorStop(.72,'#f4d196');light.addColorStop(1,'#c99558')
 c.fillStyle=light;c.fillRect(11,11,578,578)
 for(let k=0;k<380;k++){
  c.beginPath()
  for(let i=0;i<=30;i++){
   const x=k*1.6+Math.sin(i*.4+k*.13)*2.5+Math.cos(i*.17+k*.072)*5
   c.lineTo(x,i*20)
  }
  c.strokeStyle=k%3?'#7c431511':'#ffffff21'
  c.lineWidth=.7+1.45*Math.cos(k*42)**2;c.stroke()
 }
 for(const r of [18,27,69,76,82])circle(c,300,300,r,null,dark,r===76?3:1)
 circle(c,300,300,16,red)
 c.save();c.translate(300,300)
 for(let i=0;i<16;i++){
  c.rotate(tau/16)
  c.beginPath();c.moveTo(0,65);c.lineTo(6,29);c.lineTo(-6,29);c.closePath()
  c.fillStyle=i%2?red:dark;c.fill()
 }
 c.restore()
 for(let side=0;side<4;side++){
  line(c,97,82,503,82,dark,1.5);line(c,97,108,503,108,dark,3.5)
  for(let x of [97,503]){
   circle(c,x,95,14,null,dark,2);circle(c,x,95,10,red)
  }
  line(c,51,51,162,162,dark,1.75)
  line(c,51,51,58,69,dark,1.5);line(c,51,51,69,58,dark,1.5)
  c.beginPath();c.arc(145,145,24,-Math.PI*.52,Math.PI*1.02);c.stroke()
  c.translate(600,0);c.rotate(tau/4)
 }
 for(const [x,y] of holes){
  circle(c,x,y,20,'#180f0d','#794627',3)
  circle(c,x,y+2,14,'#271917')
 }
 return board
}
const tones={ivory:['#fffbee','#d5aa62','#94612a'],queen:['#fe7363','#c12718','#741717'],black:['#5e4743','#211815','#090707'],striker:['#94ded1','#1a7666','#0b443c']}
function paint(c,g,a,plate){
 c.drawImage(plate,0,0,600,600)
 const cue=g.cue
 if(!g.turn&&!g.busy&&g.winner===-1){
  c.setLineDash([7,5])
  line(c,cue.x,cue.y,cue.x+Math.sin(a)*310,cue.y-Math.cos(a)*310,'#125d50ad',2)
  c.setLineDash([])
 }
 for(let p of [...g.men,cue]){
  if(p.gone)continue
  const {x,y,r}=p,t=tones[p.kind]
  const gradient=c.createRadialGradient(x-3,y-5,1,x,y,r)
  gradient.addColorStop(0,t[0]);gradient.addColorStop(.83,t[1]);gradient.addColorStop(1,t[2])
  circle(c,x+2,y+3,r+1,'#4f251552')
  circle(c,x,y,r,gradient,t[2],1.45);circle(c,x,y,r*.64,null,t[2],1.2)
  circle(c,x,y,r*.51,null,t[0],.9)
  if(p===cue)circle(c,x,y,4,'#fff8d9')
 }
}
let shared
export function carrom(){
 if(shared)return shared
 const box=$('#carrom'),board=$('#board'),ctx=board.getContext('2d'),power=$('#power')
 const message=$('#boardTurn'),shoot=$('#strike'),move=$('#slide')
 const open=$('#roomGame')
 let game,plate,a=0,last=0,wait=0,dirty=true,runner,host
 ctx.scale(2,2)
 function show(){
  const ended=game.winner!==-1
  shoot.disabled=power.disabled=move.disabled=!ended&&(game.busy||!!game.turn)
  power.disabled=move.disabled=ended||shoot.disabled
  $('#myScore').textContent=game.score[0];$('#theirScore').textContent=game.score[1]
  message.textContent=ended?['You win!','Friend wins','A tie!'][game.winner]:game.busy?'In play…':(game.last?game.last+' · ':'')+(game.turn?'Friend’s shot':'Your shot')
  shoot.textContent=ended?'Play again':'Strike'
  dirty=true
 }
 function reset(){
  game=boardGame();wait=0;a=0;power.value=72;move.value=300;show()
 }
 function tick(t){
  if(!box.open)return
  const dt=Math.min(.08,(t-last)*.001)
  last=t
  if(game.busy){
   game.tick(dt);dirty=true
   if(!game.busy){
    host.carromBest=Math.max(host.carromBest,game.score[0])
    if(!game.turn){a=0;move.value=game.cue.x}
    wait=.95;show()
   }
  }else if(game.turn&&game.winner===-1&&(wait-=dt)<=0){game.opponent();show()}
  if(dirty){paint(ctx,game,a,plate);dirty=false}
  runner=requestAnimationFrame(tick)
 }
 function start(room){
  if(host!==room){host=room;reset()}
  plate??=wood();dirty=true
  $('#carromHome').textContent=room.site||(room.hostelId==='hostel2'?'H2 · The Wild Ones':'Hostel room')
  last=performance.now();box.showModal();box.scrollTop=0;runner=requestAnimationFrame(tick)
 }
 box.querySelector('.close').onclick=()=>box.close()
 box.onclose=()=>cancelAnimationFrame(runner)
 shoot.onclick=()=>{
  if(game.winner!==-1){reset();return}
  if(!game.turn){game.fire(a,+power.value/100);show()}
 }
 move.oninput=()=>{game.position(+move.value);dirty=true}
 function aim(e){
  if(shoot.disabled||game.winner!==-1)return
  const rect=board.getBoundingClientRect()
  const x=(e.clientX-rect.left)*600/rect.width,y=(e.clientY-rect.top)*600/rect.height
  a=Math.atan2(x-game.cue.x,Math.max(25,game.cue.y-y));dirty=true
 }
 board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);aim(e)}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))aim(e)}
 board.onkeydown=e=>{
  if(e.key==='Enter'||e.key===' '){e.preventDefault();shoot.click()}
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   a=Math.min(1.45,Math.max(-1.45,a+(e.key==='ArrowLeft'?-.014:.014)));dirty=true
  }
 }
 return shared={start,offer(room){
  if(!room)host=game=null
  open.hidden=!room;open.onclick=room?()=>start(room):null
 },get active(){return box.open}}
}
