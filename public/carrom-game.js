// Short hostel house rules. Fixed 180 Hz substeps keep a fast striker from
// tunnelling through the pack even on a busy frame or a low-end phone.
export const holes=[[25,25],[575,25],[25,575],[575,575]]
export const rail=11
const gap=26.15,limit=5
const clamp=(x,a,b)=>Math.min(Math.max(x,a),b)
export function boardGame(){
 const men=[]
 function coin(x,y,kind){
  return {x,y,kind,r:kind==='striker'?16.4:12.7,m:kind==='striker'?1.72:1,vx:0,vy:0}
 }
 men.push(coin(300,300,'queen'))
 for(let ring of [1,2]){
  const radius=gap*ring
  for(let i=0;i<ring*6;i++){
   const a=Math.floor(i/ring)*Math.PI/3+.19,b=a+Math.PI/3
   const x=radius*(Math.cos(a)+Math.cos(b))/2,y=radius*(Math.sin(a)+Math.sin(b))/2
   men.push(coin(300+(i%ring?x:radius*Math.cos(a)),300+(i%ring?y:radius*Math.sin(a)),i%2?'black':'ivory'))
  }
 }
 const score=[0,0],cue=coin(300,505,'striker')
 let turn=0,busy=false,rest=0,potted=0,foul=false,winner=-1,shots=0,last=''
 function position(x){
  if(busy||winner>=0)return
  cue.y=turn?95:505
  const start=clamp(x,97,503)
  for(let j=0;j<=812;j++){
   const u=start+(j%2?-1:1)*Math.ceil(j/2)
   if(u>=97&&u<=503&&men.every(m=>Math.hypot(m.x-u,m.y-cue.y)>m.r+cue.r+.5)){
    cue.x=u;return
   }
  }
 }
 function fire(angle,power){
  if(busy||winner>=0||!Number.isFinite(angle)||!Number.isFinite(power))return
  const a=clamp(angle,-1.49,1.49),v=clamp(power,0,1)*1430+440
  cue.vx=Math.sin(a)*v;cue.vy=(turn?1:-1)*Math.cos(a)*v
  busy=true;rest=0;potted=0;foul=false;shots++
 }
 function opponent(){
  if(!turn||busy||winner>=0)return
  // Aim for the contact point on the far side of a disc from its pocket.
  let best=-Infinity,choice=[300,0,.73]
  for(const m of men)for(const [x,y] of holes){
   const dx=x-m.x,dy=y-m.y,d=Math.hypot(dx,dy)
   const u=m.x-dx*(m.r+cue.r)/d,v=m.y-dy*(m.r+cue.r)/d
   if(v<118||u<24||u>576)continue
   for(let base=110;base<=490;base+=38){
    const a=Math.atan2(u-base,v-95)
    const dot=(dx*Math.sin(a)+dy*Math.cos(a))/d
    const value=dot-d/1250-Math.abs(a)*.12
    if(value>best){best=value;choice=[base,a,clamp(.34+(d+v)/2280,.45,.8)]}
   }
  }
  position(choice[0]);fire(choice[1]+Math.sin(shots*8.4)*.026,choice[2])
 }
 function finish(){
  busy=false
  const net=foul?-1:potted
  const name=turn?'Friend':'You'
  last=foul?name+' · Striker in, −1':potted?name+' +'+potted:name+' missed'
  score[turn]=Math.max(0,score[turn]+net)
  if(score[turn]>=limit||!men.length)winner=score[1]>score[0]?1:score[0]>score[1]?0:2
  else if(net<=0)turn=1-turn
  foul=false;cue.vx=cue.vy=0;position(300)
 }
 function step(dt){
  const moving=foul?[...men]:[...men,cue]
  for(const m of moving){
   m.x+=m.vx*dt;m.y+=m.vy*dt
   if(holes.some(([x,y])=>Math.hypot(m.x-x,m.y-y)<19.4)){
    m.gone=true
    if(m===cue)foul=true
    else{potted+=m.kind==='queen'?2:1;men.splice(men.indexOf(m),1)}
    continue
   }
   for(const axis of ['x','y']){
    const l=rail+m.r,k='v'+axis
    if(m[axis]<l){m[axis]=l;m[k]=Math.abs(m[k])*.79}
    if(m[axis]>600-l){m[axis]=600-l;m[k]=-Math.abs(m[k])*.79}
   }
   const v=Math.hypot(m.vx,m.vy)
   if(v>0){const f=Math.max(0,1-dt*(284/v+.48));m.vx*=f;m.vy*=f}
  }
  for(let i=0;i<moving.length;i++)for(let j=0;j<i;j++){
   const a=moving[i],b=moving[j]
   if(a.gone||b.gone)continue
   const dx=b.x-a.x,dy=b.y-a.y,total=a.r+b.r
   if(dx*dx+dy*dy>=total*total)continue
   const d=Math.hypot(dx,dy)||.0001,nx=dx/d,ny=dy/d
   const v=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny
   const push=(total-d+.001)/(a.m+b.m)
   a.x-=nx*push*b.m;a.y-=ny*push*b.m;b.x+=nx*push*a.m;b.y+=ny*push*a.m
   if(v<=0)continue
   const impulse=v*1.91/(1/a.m+1/b.m)
   a.vx-=impulse*nx/a.m;a.vy-=impulse*ny/a.m
   b.vx+=impulse*nx/b.m;b.vy+=impulse*ny/b.m
  }
  if(moving.every(m=>m.gone||Math.hypot(m.vx,m.vy)<.6)){
   finish();cue.gone=false
  }
 }
 function tick(dt){
  if(!busy)return
  rest+=Math.min(dt,.08)
  while(rest>=1/180&&busy){step(1/180);rest-=1/180}
 }
 return {men,cue,score,position,fire,opponent,tick,
  get busy(){return busy},get turn(){return turn},get winner(){return winner},get last(){return last},get shots(){return shots}}
}
