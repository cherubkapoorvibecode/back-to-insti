// Fictional companion restricted to the upper foot trail. This is an
// original articulated model, independent of real-world animal sightings.
import {T,alt,allowed,canvas,texture,clamp,PI,TAU,sin,cos,dist,trailDistance} from './geo.js'
function coat(){
 const c=canvas(1024,512),g=c.createLinearGradient(0,0,0,512)
 g.addColorStop(0,'#9d632b');g.addColorStop(.5,'#d09449');g.addColorStop(.68,'#eeb567');g.addColorStop(.85,'#f6e6c3');g.addColorStop(1,'#ece3cc')
 c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(let j=0;j<11;j++)for(let i=0;i<20;i++){
  let n=i+j*83,x=i*51.2+24+sin(n*41)*11,y=j*44+32+cos(n*19)*11,r=11+4*cos(22*n)
  c.fillStyle='#8147226a';c.beginPath();c.ellipse(x,y,r,r*.86,n,0,TAU);c.fill()
  c.fillStyle='#261913'
  for(let k=0;k<5;k++){
   let a=n*7+k*1.26
   c.beginPath();c.ellipse(x+cos(a)*r,y+sin(a)*r,4+2*sin(a),6+2*cos(7*a),a,0,TAU);c.fill()
  }
  c.beginPath();c.arc(x+21,y+18,3.9,0,TAU);c.fill()
 }
 for(let i=0;i<99000;i++){c.fillStyle=i%2?'#ffe8c32b':'#3d1c111d';c.fillRect(512+512*cos(i*37),256+256*sin(i*74.781),1.2,2)}
 return texture(c)
}
export function companion(scene){
 const root=new T.Group(),body=new T.Group(),head=new T.Group(),legs=[],tail=[]
 root.scale.set(1,1.047,1);root.name='Sameer trail companion';scene.add(root);root.add(body);body.add(head)
 const hide=new T.MeshStandardMaterial({map:coat(),roughness:.94}),orb=new T.SphereGeometry(1,18,12),cache=new Map()
 const ink=0x291e19,milk=0xf2dfbd,amber=0xd49a51
 function blob(o,x,y,z,w,h,d,mat=hide){
  if(typeof mat==='number'){
   if(!cache.has(mat))cache.set(mat,new T.MeshStandardMaterial({color:mat,roughness:.85}))
   mat=cache.get(mat)
  }
  let m=new T.Mesh(orb,mat)
  m.scale.set(w,h,d);m.position.set(x,y,z);m.receiveShadow=true;o.add(m)
  return m
 }
 function link(o,a,b,r,mat=hide){
  const v=new T.Vector3().subVectors(b,a),c=a.clone().lerp(b,.5)
  const u=blob(o,...c.toArray(),r,v.length()*.65,r,mat)
  u.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return u
 }
 // Facing local +X, with a deep rib cage, waist, pelvis and heavy neck.
 blob(body,-.065,.515,0,.498,.177,.146)
 blob(body,.222,.512,0,.271,.211,.161)
 blob(body,-.374,.525,0,.186,.193,.155)
 blob(body,.412,.602,0,.231,.157,.144).rotation.z=.47
 head.position.set(.568,.684,0)
 blob(head,0,0,0,.157,.146,.14)
 blob(head,.089,-.043,0,.119,.093,.113,amber)
 blob(head,.148,-.092,0,.078,.044,.074,milk)
 for(const side of [-1,1]){
  blob(head,-.077,.111,.088*side,.043,.068,.049,ink).rotation.x=.42*side
  blob(head,-.05,.124,.093*side,.027,.041,.035,0xb5815c)
  blob(head,.119,.024,.077*side,.028,.022,.024,ink)
  blob(head,.14,.027,.079*side,.012,.012,.017,0xc2b25c)
  blob(head,.147,.028,.081*side,.007,.012,.009,ink)
  blob(head,.176,-.059,.039*side,.062,.048,.053,milk)
  for(let j=0;j<3;j++)blob(head,.191-.021*j,-.054+.008*j,.087*side,.006,.005,.006,ink)
  for(let j=0;j<4;j++)blob(head,.038*j-.024,.093-.023*j,.109*side,.011,.009,.01,ink)
 }
 blob(head,.219,-.031,0,.026,.022,.046,0x412624)
 for(let side of [-1,1])for(let front of [true,false]){
  const limb=new T.Group();body.add(limb)
  const V=T.Vector3,hip=front?.291:-.349
  const up=blob(limb,0,0,0,.088,.19,.069)
  const ankle=blob(limb,0,0,0,.049,.132,.042)
  const paw=blob(limb,0,0,0,.076,.039,.048,amber)
  const foot=blob(limb,0,0,0,.036,.069,.032,amber)
  function pose(mesh,a,b){mesh.position.copy(a).lerp(b,.5);mesh.scale.y=dist([a.x,a.y],[b.x,b.y])*.59;mesh.quaternion.setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize())}
  legs.push((f,w,bob)=>{
   const phase=f+(front?1.12:0)+(side===1?PI:0)
   const swing=sin(phase)*w,lift=Math.max(0,cos(phase))*.118*w
   const x=hip+swing*.181+(front?.02:-.014),y=.037+lift-bob,z=side*.102
   const a=new V(hip,.536,z),k=new V(hip+(front?-.058:.09)+swing*.102,.28+.49*lift,z),b=new V(x-(front?.032:.079),.143+lift,z),c=new V(x,y,z)
   pose(up,a,k);pose(ankle,k,b);pose(foot,b,c);paw.position.copy(c);paw.position.x+=.024
  })
 }
 let parent=body
 for(let i=0;i<15;i++){
  const joint=new T.Group();parent.add(joint);joint.position.set(i?-.062:-.487,i?0:.57,0)
  const r=.037-i*.00079
  blob(joint,-.031,0,0,.044,r,r,i>7?(i%2?ink:milk):i%3?amber:ink)
  tail.push(joint);parent=joint
 }
 const c=canvas(96),g=c.createRadialGradient(48,48,5,48,48,47)
 g.addColorStop(0,'#25160ec6');g.addColorStop(1,'#130f0800');c.fillStyle=g;c.fillRect(0,0,96,96)
 let shade=new T.Mesh(new T.PlaneGeometry(1.92,.64),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:texture(c)}))
 root.add(shade);shade.rotation.x=-PI/2;shade.position.y=.028
 root.visible=false
 let angle=0,phase=0,weight=0
 return (x,z,yaw,t,dt,walking)=>{
  if(!walking||trailDistance(x,z)>=19){root.visible=false;return}
  const d=sin(yaw),e=-cos(yaw),p=root.position
  const options=[1.14,-1.14,.63,-.63,0].map(u=>[x+4.32*d-e*u,z+4.32*e+d*u]).filter(q=>allowed(...q,.36))
  if(!options.length){root.visible=false;return}
  let [u,v]=options[0],just=!root.visible||Math.hypot(p.x-x,p.z-z)>10
  if(just){p.set(u,0,v);angle=yaw-PI/2-1.04;root.visible=true}
  let dx=u-p.x,dz=v-p.z,L=Math.hypot(dx,dz)
  const step=Math.min(Math.max(0,L-.11),dt*Math.min(4.1,2.8*L))
  let moved=0
  if(step>.0002){
   const X=p.x+dx*step/L,Z=p.z+dz*step/L
   if(allowed(X,Z,.29)){p.x=X;p.z=Z;moved=step}
   let da=Math.atan2(dz,dx)-angle
   angle+=Math.atan2(sin(da),cos(da))*Math.min(1,dt*6)
  }
  const h=alt(p.x,p.z),slope=alt(p.x+.5*cos(angle),p.z+.5*sin(angle))-alt(p.x-.5*cos(angle),p.z-.5*sin(angle))
  const cross=alt(p.x-.35*sin(angle),p.z+.35*cos(angle))-alt(p.x+.35*sin(angle),p.z-.35*cos(angle))
  p.y=h+.005;root.rotation.set(-Math.atan2(cross,.7),-angle,Math.atan(slope),'YXZ')
  weight+=(Math.min(1,moved/(dt+.00001)) - weight)*Math.min(1,dt*11)
  phase+=moved*9.4
  let bob=sin(phase*2)*.014*weight+.004*sin(t*2.2)
  body.position.y=bob;head.rotation.y=.13*sin(t*1.52)+.77*(1-weight);head.rotation.z=-.065+.048*cos(2*phase)*weight
  for(let f of legs)f(phase,weight,bob)
  tail.forEach((j,i)=>{j.rotation.y=.077*sin(2.1*t-i*.34);j.rotation.z=i===0?.97:i<5?.035:i<11?-.173:-.118})
 }
}
