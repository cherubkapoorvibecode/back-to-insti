// Local metres, x east and z south. Use the same ring and ground sampling as
// the renderer. A margin keeps the nose, turning tail and camera off the bank.
const {sin,cos,atan2,exp}=Math
const angle=t=>atan2(sin(t),cos(t))
export function lakeCourse(ring,alt){
 let x=-513,z=231,heading=-2.51,goal=heading,speed=1.9,distance=0,turn=0,avoiding=false
 const edges=ring.map(([a,b],i)=>{
  const [c,d]=ring[(i+1)%ring.length],u=c-a,v=d-b
  return {a,b,u,v,len:u*u+v*v}
 }).filter(e=>e.len)
 function shore(x,z){
  let best=Infinity,nx,nz
  for(const {a,b,u,v,len} of edges){
   const t=Math.min(1,Math.max(0,((x-a)*u+(z-b)*v)/len))
   const dx=x-a-t*u,dz=z-b-t*v,d=dx*dx+dz*dz
   if(d<best){best=d;nx=dx;nz=dz}
  }
  return {clearance:Math.sqrt(best),away:atan2(nx,-nz)}
 }
 function advance(dt,steer,fast){
  const {clearance,away}=shore(x,z)
  goal+=steer*1.62*dt
  if(clearance<18&&Math.abs(angle(goal-away))>1.45){
   // Start a gentle turn before reaching the bank. The short step below
   // remains inside the polygon even if steering is held against a bank.
   avoiding=true
   goal+=angle(away-goal)*Math.min(1,dt*(2.4+(18-clearance)*.7))
  }else if(clearance>19)avoiding=false
  const rate=Math.max(-2.1,Math.min(2.1,angle(goal-heading)*6))
  turn+=(rate-turn)*(1-exp(-dt*10))
  heading+=turn*dt
  speed+=((fast?6.4:2.55)-speed)*(1-exp(-dt*2.8))
  const d=speed*dt,u=sin(heading),v=-cos(heading)
  if((clearance<8+d&&cos(heading-away)<0)||alt(x+u*3,z+v*3)>.49){
   goal+=angle(away-goal);avoiding=true
   return
  }
  x+=u*d;z+=v*d;distance+=d
 }
 return {
  get position(){return [x,z]},get heading(){return heading},get turn(){return turn},
  get speed(){return speed},get distance(){return distance},get avoiding(){return avoiding},
  steer(dx){goal=heading+Math.max(-2.9,Math.min(2.9,angle(goal-heading)+dx))},
  step(dt,steer,fast){const n=Math.ceil(dt/.04);for(let i=0;i<n;i++)advance(dt/n,steer,fast)}
 }
}
