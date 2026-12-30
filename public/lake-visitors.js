// Game wildlife only. Local metres, with the water height used by earth().
// A pair of separated loops in the lake beyond the existing Boat House seat.
import {lakeRider} from './rider.js?v=4'
import {lakeCourse} from './lake-course.js'
import {T,cos,sin,TAU,clamp,db,alt,mix} from './geo.js'

const level=.60
const up=new T.Vector3(0,1,0)
function swimmer(size,phase){
 const body=new T.Group()
 body.scale.setScalar(size)
 // Broad snout, raised orbits, narrower neck, low back and tapered tail.
 // Each cross-section stores distance along the spine, half-width, top, keel.
 const ribs=[
  [1.46,.012,.055,-.005],[1.437,.084,.084,-.022],[1.37,.116,.083,-.040],
  [1.28,.119,.068,-.052],[1.15,.125,.072,-.07],[1.04,.142,.092,-.073],
  [.92,.164,.117,-.085],[.82,.176,.12,-.092],[.7,.169,.084,-.13],
  [.58,.181,.093,-.165],[.41,.238,.125,-.188],[.18,.256,.132,-.21],
  [-.07,.267,.128,-.235],[-.33,.239,.11,-.216],[-.52,.207,.094,-.175],
  [-.69,.173,.084,-.167],[-.88,.14,.072,-.149],[-1.08,.105,.061,-.126],
  [-1.28,.074,.048,-.11],[-1.52,.052,.029,-.081],[-1.8,.025,.009,-.052],
  [-2.07,.002,-.017,-.024]
 ]
 const verts=[],colors=[],color=new T.Color()
 let seed=538
 function tri(a,b,c,col,brightness=1){
  color.setHex(col).multiplyScalar(brightness)
  for(const point of [a,b,c]){verts.push(...point);colors.push(color.r,color.g,color.b)}
 }
 function section([x,w,h,l],j){
  const a=TAU*j/16,s=sin(a),v=cos(a)
  return [x,(h+l)*.5+(h-l)*.5*Math.sign(v)*Math.abs(v)**.6,w*s]
 }
 for(let i=1;i<ribs.length;i++){
  for(let j=0;j<16;j++){
   const a=section(ribs[i-1],j),b=section(ribs[i-1],j+1),c=section(ribs[i],j+1),d=section(ribs[i],j)
   const dark=j>2&&j<13, tone=dark?0x655f45:i%3===0?0x48472e:0x45452b
   seed=16807*seed%2147483647
   const f=.81+(seed%47)/100
   tri(a,d,b,tone,f);tri(b,d,c,tone,f*.91)
  }
 }
 // Paired rows of keeled scales merge into a single crest near the tip.
 for(let i=0;i<=22;i++){
  const x=.62-.108*i
  const j=ribs.findIndex(r=>r[0]<x),a=ribs[j-1],b=ribs[j],t=(x-a[0])/(b[0]-a[0])
  const w=a[1]+t*(b[1]-a[1]),top=a[2]+t*(b[2]-a[2])
  const rows=i<12?[-.61,-.195,.195,.61]:i<17?[-.38,.38]:[0]
  for(const z of rows){
   const y=top-Math.abs(z)**2*.079-.008
   const height=(i<10?.039:i<18?.048:.042)*(1-.28*Math.cos(i*2.4))
   const spread=Math.min(.047,w*(rows.length===1?.7:.215))
   const p=[x+.059,y,z*w],q=[x-.053,y,z*w],l=[x,y,z*w-spread],r=[x,y,z*w+spread],k=[x-.032,y+height,z*w]
   tri(p,k,l,0x686848);tri(p,r,k,0x525039);tri(l,k,q,0x383726);tri(k,r,q,0x464731)
  }
 }
 const geo=new T.BufferGeometry()
 const position=new T.Float32BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage)
 geo.setAttribute('position',position);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const skin=new T.MeshPhongMaterial({vertexColors:true,emissive:0x090903,shininess:26,specular:0x666453,flatShading:true,side:T.DoubleSide})
 const trunk=new T.Mesh(geo,skin)
 trunk.frustumCulled=false;body.add(trunk)
 const ball=new T.SphereGeometry(1,12,8)
 const mats=new Map()
 function part(x,y,z,l,h,w,col,glow=0){
  if(!mats.has(col))mats.set(col,new T.MeshPhongMaterial({color:col,emissive:glow,shininess:24,specular:0x54442c}))
  const mesh=new T.Mesh(ball,mats.get(col))
  mesh.position.set(x,y,z);mesh.scale.set(l,h,w);body.add(mesh)
 }
 for(const side of [-1,1]){
  part(.926,.109,.109*side,.111,.066,.065,0x515036)
  part(.961,.133,.149*side,.045,.033,.026,0x292a1b)
  part(.974,.138,.166*side,.025,.018,.011,0xb08132,0x462907)
  part(.978,.138,.176*side,.005,.016,.003,0x080b08)
  part(1.375,.075,.058*side,.046,.023,.031,0x535439)
  part(1.387,.094,.06*side,.021,.006,.013,0x131a13)
  part(1.22,.021,.119*side,.209,.008,.01,0x161913)
  part(1.22,.01,.114*side,.201,.007,.011,0x9e8352)
 }
 // A low, broken bow wave and a darker contact patch, both just above water.
 const trail=new T.Group()
 trail.scale.setScalar(size)
 const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x151c12,opacity:.28,transparent:true,depthWrite:false}))
 shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.65,.32,1);shadow.position.set(-.08,.003,0);trail.add(shadow)
 const foamGeo=new T.BufferGeometry(),uv=[],points=[],index=[]
 for(const sign of [-1,1])for(let row=0;row<3;row++){
  const start=points.length/3
  for(let k=0;k<=46;k++){
   const f=k/46,x=1.49-f*4.18+row*.075
   const z=sign*(.032+Math.sqrt(f)*.35+f*f*.55+row*(.06+f*.12)+sin(f*28)*.016)
   for(let j=0;j<2;j++){
    points.push(x,.009+row*.001,z+j*sign*(.032+f*.038));uv.push(f,row+sign*.14)
   }
   const i=start+2*k
   if(k)index.push(i-2,i-1,i,i,i-1,i+1)
  }
 }
 foamGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));foamGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));foamGeo.setIndex(index)
 const foam=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:{value:0}},
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 st;uniform float time;void main(){float f=st.x;float glint=smoothstep(-.72,.48,sin(f*86.-time*3.+st.y*27.)+.45*sin(f*159.+st.y));gl_FragColor=vec4(.99,.84,.62,(.16+.60*glint)*(1.-f)*(1.-f)/(1.+.72*abs(st.y)));}'
 })
 trail.add(new T.Mesh(foamGeo,foam))
 const origin=position.array.slice()
 function set(x,z,dx,dz,t,turn=0){
  body.position.set(x,level+.011*sin(t*1.54+phase),z)
  body.quaternion.setFromAxisAngle(up,Math.atan2(-dz,dx))
  trail.position.set(x,level,z);trail.quaternion.copy(body.quaternion)
  foam.uniforms.time.value=t+phase
  const tt=t*2.62+phase
  for(let i=0;i<origin.length;i+=3){
   const bend=clamp((.34-origin[i])/2.39,0,1)
   position.array[i+2]=origin[i+2]+bend*bend*(.34*sin(tt-5.3*bend)-.32*turn)
  }
  position.needsUpdate=true
 }
 return {body,trail,set}
}

export function lakeVisitors(scene){
 let pair,rider,elapsed=0
 const root=new T.Group()
 root.name='Boat House · crocodiles'
 scene.add(root);root.visible=false
 function hide(){root.visible=false}
 function prepare(){
  if(!pair){
   pair=[swimmer(1.06,0),swimmer(.89,2.4)]
   for(const a of pair)root.add(a.body,a.trail)
  }
 }
 function update(x,z,dt,reduced){
  if((x+494)**2+(z-221)**2>62**2){hide();return}
  prepare()
  if(!root.visible)elapsed=0
  root.visible=true
  // Start within sight of the seat. Keep the animals in the same place
  // when sitting down or standing up, even if the camera has turned.
  if(!reduced)elapsed+=Math.min(dt,.09)
  for(let i=0;i<2;i++){
   const a=(i?.66:-.17)+elapsed*(i?-.073:.059),r=i?4.05:6.82,b=i?1.57:4.18
   const side=r*sin(a),depth=11.48-b*cos(a)
   const vx=r*cos(a)*(i?-1:1),vz=b*sin(a)*(i?-1:1)
   const px=-494-.407*side-.9134*depth,pz=221-.9134*side+.407*depth
   pair[i].set(px,pz,-.407*vx-.9134*vz,-.9134*vx+.407*vz,elapsed)
  }
 }
 function ride(ui,place){
  prepare()
  const [mount,other]=pair
  const water=lakeCourse(db.water[0],alt),held=new Set()
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  const hint=matchMedia('(pointer:coarse)').matches?'Drag left or right to steer':'Drag or use A / D to steer · Hold Space to speed up'
  if(!rider){
   rider=lakeRider()
   mount.body.add(rider.seat)
  }
  rider.seat.visible=root.visible=true
  other.trail.visible=other.body.visible=false
  let side=false,surge=false,time=0,orbit=.52,track=water.heading
  ui.title('Crocodile ride');ui.primary('Hold to speed up');ui.secondary('Side view');ui.hint(hint)
  const release=()=>{held.clear();surge=false}
  return {
   place,dusk:1,release,get side(){return side},
   get position(){return water.position},get heading(){return water.heading},
   key(k,down){
    if(!['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','KeyW','Space'].includes(k))return false
    if(down)held.add(k);else held.delete(k)
    return true
   },
   down(){surge=true},up(){surge=false},
   extra(){side=!side;ui.secondary(side?'Chase view':'Side view')},
   drag(dx){water.steer(dx*2.35)},
   tick(cam,dt){
    const input=+(held.has('KeyD')||held.has('ArrowRight'))- +(held.has('KeyA')||held.has('ArrowLeft'))
    water.step(dt,input,surge||held.has('KeyW')||held.has('ArrowUp')||held.has('Space'))
    const [x,z]=water.position,heading=water.heading,rush=clamp((water.speed-2.55)/3.85,0,1)
    if(!reduced)time+=dt*(1.26+rush*1.28)
    mount.set(x,z,sin(heading),-cos(heading),time,water.turn)
    mount.trail.scale.x=1.06+.58*rush
    mount.trail.position.x-=sin(heading)*.83*rush
    mount.trail.position.z+=cos(heading)*.83*rush
    rider.body.rotation.set(-.32-rush*.14+.021*sin(time*2.62),-.06*water.turn,-.116*water.turn+.018*sin(time*1.5))
    const target=side?1.77:.52
    orbit=mix(orbit,target,reduced?1:1-Math.exp(-dt*4))
    track=mix(track,heading,reduced?1:1-Math.exp(-dt*6))
    const angle=track+orbit,wide=cam.aspect>1.2,profile=clamp((orbit-.52)/1.25,0,1)
    const radius=(wide?4.42:Math.max(4.55,2.88/cam.aspect))+.24*rush
    const elevation=(wide?2.13:2.53)-.68*profile
    cam.position.set(x-sin(angle)*radius,level+elevation,z+cos(angle)*radius)
    cam.lookAt(x,level+.54,z)
    ui.stat(Math.floor(water.distance)+' m · Powai Lake')
    ui.hint(water.avoiding?'Turning away from shore':hint)
   },
   destroy(){
    release();rider.seat.visible=false
    other.trail.visible=other.body.visible=true
    mount.trail.scale.x=1.06
    hide()
   }
  }
 }
 return {hide,update,ride}
}
