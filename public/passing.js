// A player receives with arms out, gathers, pivots, and steps into a chest pass.
// Local -Z is forward. The player rig and the ball share these contact points.
const ease=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))
const aim=(a,b)=>Math.atan2(b[0]-a[0],a[1]-b[1])
const turn=(a,b,f)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*f
export function hands(reach){
 return {height:1.098+.235*reach,forward:.318+.282*reach}
}
export function passingPlay(points,clock){
 const n=points.length,leg=i=>Math.min(.79,Math.max(.53,Math.hypot(...points[i].map((v,j)=>v-points[(i+1)%n][j]))/13))
 const hold=.84,steps=points.map((_,i)=>leg(i)+hold)
 let t=clock%steps.reduce((a,b)=>a+b),i=0
 while(i<n-1&&t>=steps[i])t-=steps[i++]
 const from=(i+n-1)%n,to=(i+1)%n,a=points[i],b=points[to]
 const time=leg(i),flight=Math.max(0,(t-hold)/time)
 const actors=points.map((v,j)=>{
  let reach=0,heading,ready=0
  if(j===i){
   heading=turn(aim(v,points[from]),aim(v,b),ease((t-.15)/.5))
   reach=1-ease(t/.24)+ease((t-.633)/.207)*(1-ease((t-hold-.09)/.29))
   ready=ease(t/.25)*(1-ease((t-.63)/.22))
  }else{
   heading=turn(aim(v,a),aim(v,b),ease(flight))
   if(j===to){heading=aim(v,a);reach=ease((flight-.52)/.48)}
  }
  return {heading,game:'basketball',reach,ready}
 })
 const hand=(v,dir,reach)=>{
  const {height,forward}=hands(reach)
  return [v[0]+Math.sin(dir)*forward,height,v[1]-Math.cos(dir)*forward]
 }
 const start=hand(a,actors[i].heading,actors[i].reach),end=hand(b,aim(b,a),1)
 const ball=start.map((v,j)=>v+(end[j]-v)*flight)
 ball[1]+=4.905*time*time*flight*(1-flight)
 return {actors,ball,flight,passer:i}
}
