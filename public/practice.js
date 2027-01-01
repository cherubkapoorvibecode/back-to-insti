import {passingPlay} from './passing.js'
// Fictional activity, never a roster or a live event. Use the same instanced
// crowd, distance checks and player clearance as the avenue.
import {court} from './grounds.js'
import {alt,sin,cos} from './geo.js'
import {oat,angle,lap,sprint,tread,rise,rows} from './sports-layout.js'
import {shape} from './clearance.js'
export const practiceAudit={count:0}
const face=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])
const throwIn=(t,a,b)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])]
export function training(){
 let clock=0
 const pool=court(556314745)
 const pair=(id,points)=>{
  const {at}=court(id)
  return points.map(([u,v])=>{const [x,,z]=at(u,v);return [x,z]})
 }
 const group=[
  [[-405,-277],[-422,-286],[-414,-300],[-400,-294],[-404,-313],[-426,-303]],
  [[-192,-217],[-174,-213],[-184,-198],[-203,-205]],
  pair(723515097,[[-4,4],[4,2],[0,-5]]),
  pair(723515094,[[-3,3],[3,7],[4,-5],[-4,-3]]),
  pair(723515096,[[1,6],[-2,-6],[-2,4],[2,-5]]),
  pair(723515095,[[-1,-5],[2,6]]),
  pair(1047600394,[[-1,4],[1,-4]])
 ]
 // Play down one marked court on each bank. Use the same subdivision
 // as lawnTennis, with the net on u = 0 and players on opposite sides.
 for(const id of [52511855,52514275]){
  const {L}=court(id),n=Math.floor(L/16.4),v=n%2?0:-L/(2*n)
  group.push(pair(id,[[-10,v-1.36],[10,v+1.36]]))
 }
 group.push(pair(1047600392,[[-1,5],[1,-5]]))
 const games=['football','hockey','basketball','basketball','volleyball','volleyball','badminton','tennis','tennis','volleyball']
 const passing=new Map()
 const lanes=[0,2.36,-1.18,1.18,0,-2.36,1.18,-1.18,2.36,0,-1.18,1.18,0,2.36,0,-2.36]
 const starts=[37,38,86,120,177,216,238,239,248,354,6,7,64,145,301,302]
 return (pop,safety,player,t,dt,draw,range)=>{
  if(draw)practiceAudit.count=0
  if(player.x>10||player.z>18||player.x< -652||player.z< -621)return
  clock+=dt
  function actor(id,point,dir,kind='sport',travel=0,h=0,size=1,drill=null){
   let [x,z]=point
   // Commit to one passing side before reaching the player. Never flip
   // lanes at closest approach, or remove a runner on contact.
   if(kind==='run'){
    const dx=x-player.x,dz=z-player.z,r=Math.hypot(dx,dz)
    if(r<6){
     if(!passing.has(id))passing.set(id,Math.sign(dx*cos(dir)+dz*sin(dir))||1)
     const lateral=dx*cos(dir)+dz*sin(dir)
     const need=Math.max(0,.55+player.r+player.h-Math.abs(lateral))
     const f=Math.min(1,(6-r)/3.75)
     const dodge=passing.get(id)*need*f*f*(3-2*f)
     x+=cos(dir)*dodge;z+=sin(dir)*dodge
    }else passing.delete(id)
   }
   const body=shape('person',x,z)
   if(Math.abs(player.x-x)<18&&Math.abs(player.z-z)<18){
    safety.add(body)
   }
   if(!draw)return
   const d=range(x,z,kind==='run'||id>=201&&id<=217?181:132)
   if(!Number.isFinite(d)||d<.5)return
   pop.root(x,alt(x,z)+h,z,dir,size)
   pop.human(800+id,kind,clock,travel/size,d,kind==='sit'||kind==='talk',drill)
   practiceAudit.count++
  }
  for(let i=0;i<lanes.length;i++){
   const s=starts[i]+clock*(3.1+(i%3)*.105)
   const p=lap(s,lanes[i])
   actor(i,p,face(p,lap(s+.2,lanes[i])),'run',s,.014,.96+.025*(i%4))
  }
  for(let j=0;j<3;j++){
   const d=(clock*(4.12+.07*j)+28+j*4)%200,dir=d>100?-1:1,s=dir===1?d:200-d,l=(j-1)*1.22
   const p=sprint(s,l)
   actor(21+j,p,face(p,sprint(s+dir*.14,l)),'run',clock*(4.12+.07*j),.046)
  }
  // A practice pass across each pitch. Players move with their passes.
  group.forEach((corners,g)=>{
   if(g===2&&player.shooting)return
   const game=games[g],tennis=game==='tennis',badminton=game==='badminton',basket=game==='basketball'
   if(basket){
    const {actors,ball,flight}=passingPlay(corners,clock+g*1.45)
    actors.forEach((pose,j)=>actor(310+10*g+j,corners[j],pose.heading,'sport',0,.07,1,pose))
    const [x,y,z]=ball
    if(draw&&Number.isFinite(range(x,z,136))){
     pop.root(x,alt(x,z)+.07+y,z,0,1,-flight*7)
     pop.E(0,0,0,.118,.118,.118,0xcc551c)
     if(range(x,z,24)<24)for(let j=0;j<3;j++)pop.E(0,0,0,j===0?.004:.119,j===1?.004:.119,j===2?.004:.119,0x48291e)
    }
    return
   }
   const q=clock/(g===0?2.82:tennis?1.36:badminton?1.27:2.12)+g*.423,u=q%1,i=Math.floor(q)%corners.length
   const players=corners.map(([x,z],k)=>[x+.085*sin(clock*1.9+k),z+.081*cos(clock*1.85+k)])
   const end=(i+1)%players.length,a=players[i],b=players[end]
   const contact=(tennis||badminton)?.87:g<=1?.43:.49,offset=contact/Math.hypot(a[0]-b[0],a[1]-b[1])
   const p=throwIn(offset+u*(1-2*offset),a,b)
   players.forEach((v,j)=>{
    const phase=j===i?u:j===end?1-u:1
    const reach=Math.max(0,1-4.5*phase)**2
    actor(310+10*g+j,v,face(v,p),'sport',0,0,1,{game:badminton?'tennis':game,reach})
   })
   if(draw&&Number.isFinite(range(...p,136))){
    const [x,z]=p,r=tennis?.044:g===1||badminton?.05:.115
    const h=tennis?(u<.76?.97*(1-u/.76)+1.43*sin(u*Math.PI/.76):.94*(u-.76)/.24)
     :badminton?1.18+2.48*sin(u*Math.PI):g>=4?1.68+1.86*sin(u*Math.PI):g===1?.018:.13*Math.abs(sin(u*Math.PI*2))
    pop.root(x,alt(x,z)+r+.055+h,z,q*9)
    pop.E(0,0,0,r,r,r,tennis?0xe8fc48:0xfff4d7)
    if(badminton)pop.E(0,.066,0,.055,.071,.055,0xfffff4)
    if(g===0)for(let s of [-1,1])pop.E(s*.108,0,0,.018,.049,.049,0x313239)
   }
  })
  // Swimmers stay in four separate lanes. The player's lane is +1.25.
  if(draw&&Number.isFinite(range(pool.x,pool.z,115))){
   for(const [i,lane] of [-8.75,-3.75,6.25,11.25].entries()){
    const d=(clock*(1.35+.12*i)+i*16+13)%94,back=d>47
    const [x,y,z]=pool.at(lane,(back?94-d:d)-23.5,.086)
    if(!Number.isFinite(range(x,z,93)))continue
    pop.root(x,y,z,pool.t+(back?0:Math.PI))
    const stroke=clock*(4.22+i*.13)+i,skin=i%2?0x985534:0xc08359
    pop.E(0,-.008,-.125,.195,.098,.414,0x183454)
    pop.E(0,.025,-.589,.104,.1,.135,skin)
    pop.E(0,.074,-.574,.11,.094,.138,[0xfcb32f,0x427cbe,0xf8ece1,0xd66136][i])
    for(const s of [-1,1]){
     const a=stroke+s*Math.PI/2,h=sin(a),k=cos(a)
     const elbow=[s*(.231+.14*Math.max(h,0)),.021+.253*h,-.37+.24*k]
     const wrist=[s*(.214+.1*Math.max(h,0)),-.016+.15*h,-.403+.543*k]
     pop.line([s*.16,.009,-.37],elbow,.059,skin)
     pop.line(elbow,wrist,.046,skin)
     pop.E(...wrist,.048,.033,.089,skin)
     pop.E(s*.094,-.07+.092*sin(3*a),.926,.062,.059,.17,skin)
     for(let j=0;j<5;j++){
      const f=(3*clock+.2*j)%1
      pop.E(s*(.088+.193*f),.013+.039*sin(f*3.14),.9+.65*f,.046,.023,.066,0xd5f7fc)
     }
    }
    practiceAudit.count++
   }
  }
  // Wicket and two sides of the outfield.
  for(let [i,x,z] of [[0,-289.2,-274.85],[1,-282.7,-294.13],[2,-290.8,-271.9],[3,-316,-288],[4,-268,-279],[5,-322,-307],[6,-274,-309],[7,-310,-261]]){
   const ball=(clock/4.61)%1
   actor(70+i,[x,z],face([x,z],[-286,-284]),'sport',0,.017,1,
    {game:i===0?'bat':'cricket',reach:Math.max(0,1-18*Math.abs(ball-.433))})
  }
  if(draw&&Number.isFinite(range(-286,-284,80))){
   const flight=(clock/4.61)%1
   if(flight<.87){
    const f=flight/.87,d=f<.5?2*f:2*(1-f)
    const [x,z]=throwIn(d,[-282.7,-294.13],[-288.63,-275.64])
    pop.root(x,alt(x,z)+.102+Math.abs(1.55-2.26*d),z,0)
    pop.E(0,0,0,.049,.049,.049,0xad2920)
   }
  }
  for(let k=0;k<4;k++)actor(81+k,[-321.5+1.33*k,-363.67+.038*k],Math.PI+.14*sin(k+clock),'sit',0,.165)
  for(let k=0;k<3;k++)actor(86+k,[-317+k,-222.34+.36*k],.36,'sit',0,0)
  for(let k=0;k<3;k++)actor(90+k,[-378.07+k,-238.04+k*.34],.33,'sit',0,0)
  for(const s of [-1,1])for(let k=0;k<12;k++){
   const row=(k*5)%(rows-1),u=s*(9+row*tread+.14),v=11.93+(k%4)*3.75+.14*k
   actor(155+(s+1)*8+k,oat(u,v),angle-s*1.27,'sit',0,(1+row)*rise-.38)
  }
  // Rehearsal on the stage. Seats are placed on the leading lip of a riser.
  for(let i=0;i<5;i++){
   const u=(i-2)*2.06+.072*sin(3.36*t+i*.11)
   actor(100+i,oat(u,31.33+.61*Math.abs(i-2)),angle+Math.PI+.22*sin(t*1.68+i*.11),'perform',0,1.05)
  }
  for(const [k,d] of [7,7.82,8.67,18,19.1,34,35,37.6,38.5,50,51.15,63,63.83,64.71,73,73.9].entries()){
   const v=k%4<2?3.87:3.28
   actor(201+k,[-383.2+d,-369.1+.0289*d+v],Math.PI+.32*sin(k*3.4+.19*clock),'sit',0,v>3.6?.18:.396)
  }
  let j=0
  for(let [row,u,n] of [[1,-10,3],[2,4,2],[3,10,3],[5,-5,4],[6,6,2],[4,-9,3],[4,3,2]]){
   for(let i=0;i<n;i++)actor(110+j++,oat(u+i*.78,.1+(row+1)*tread-.14),angle+.12*sin(i+t),'sit',0,(rows-row)*rise-.39)
  }
 }
}
