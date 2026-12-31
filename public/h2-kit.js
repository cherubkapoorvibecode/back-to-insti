// Small-scale finishes for H2. Static parts share buffers per material and
// wing. Keep the geometry near the player detailed without drawing every bay.
import {T,PI,sin,cos,canvas,texture} from './geo.js'
import {dispose} from './sports.js'
import {troupe} from './people.js'

function finish(kind){
 const mat=new T.MeshLambertMaterial()
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nsite=(instanceMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader='varying vec3 site;\n'+s.fragmentShader.replace('#include <map_fragment>',[
   'vec3 dp=abs(cross(dFdx(site),dFdy(site)));',
   'vec2 uv=dp.y>max(dp.x,dp.z)?site.xz:vec2(dp.x>dp.z?site.z:site.x,site.y);',
   'float grain=fract(52.982*fract(dot(floor(uv*113.),vec2(.06711056,.00583715))));',
   'grain=mix(grain,.5,smoothstep(.007,.079,length(fwidth(uv))));float stain=sin(uv.x*6.+sin(uv.y*3.))*cos(uv.y*6.-sin(uv.x*4.));',
   'diffuseColor.rgb*=.955+.08*grain+.024*stain;',
   kind==='tile'?[
    'vec2 q=uv/.595, fw=max(fwidth(q),vec2(.00001));',
    'vec2 seam=smoothstep(vec2(.0),fw+.003,abs(fract(q+.5)-.5));',
    'diffuseColor.rgb*=1.-.36*(1.-min(seam.x,seam.y))*(1.-smoothstep(.01,.12,max(fw.x,fw.y)));',
    'diffuseColor.rgb*=.97+.06*fract(sin(dot(floor(q),vec2(12.94,78.23)))*134.8);'
   ].join('\n'):kind==='field'?[
    'float ripples=sin(uv.x*27.+stain+sin(uv.y*23.))*cos(uv.y*21.4+3.*stain);',
    'float cover=sin(uv.x*1.4+sin(uv.y*2.1)+stain)*sin(uv.y*.8-uv.x*.5)+grain*.86+.22*ripples;',
    'diffuseColor.rgb=mix(vec3(.254,.14,.071),diffuseColor.rgb,smoothstep(-.64,.38,cover));',
    'diffuseColor.rgb*=.705+.41*grain+.095*ripples+.078*stain;'
   ].join('\n'):'',
   'float level=mod(site.y+.002,3.42);',
   'if(dp.y<max(dp.x,dp.z))diffuseColor.rgb*=.75+.25*smoothstep(.0,.44,min(level,3.42-level));'
  ].join('\n'))
 }
 return mat
}

export function kit(night=false){
 const scene=new T.Scene(),parts=new T.Group(),actors=new T.Group(),crowd=troupe(actors)
 const pose=new T.Object3D(),cube=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,12)
 const fanMaterial=new T.MeshLambertMaterial({color:0x524434})
 const fans=[],batches=[],blocks=new Map(),materials=new Map()
 let batch=0
 const section=()=>batch++
 const sky=night?0x263044:0xbad8e9
 scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,24,72)
 scene.add(parts,actors,new T.HemisphereLight(night?0xffc78a:0xfff9ef,night?0xe99768:0xe5cfb1,night?1.26:1.63))
 const sun=new T.DirectionalLight(0xffecd0,night?0:2.24)
 if(!night){
  scene.add(sun,sun.target);sun.castShadow=true
  sun.shadow.mapSize.setScalar(innerWidth<600?1024:2048)
  Object.assign(sun.shadow.camera,{left:-27,right:27,bottom:-23,top:23,near:.5,far:127})
  sun.shadow.bias=-.00018;sun.shadow.normalBias=.024
 }
 function light(x,y,z,color,power,range){
  const m=new T.PointLight(color,power,range,1.62)
  m.position.set(x,y,z);scene.add(m);return m
 }
 const local=light(0,2.9,0,night?0xffcd8d:0xfff6da,0,6)
 function put(geo,kind,x,y,z,w,h,d,c,rx=0,ry=0,rz=0,quaternion){
  if(!materials.has(kind))materials.set(kind,typeof kind==='string'?finish(kind):kind)
  const key=batch+'-'+geo.id+'-'+materials.get(kind).id
  if(!blocks.has(key))blocks.set(key,{geo,mat:materials.get(kind),data:[]})
  pose.position.set(x,y,z);pose.rotation.set(rx,ry,rz,'YXZ')
  if(quaternion)pose.quaternion.copy(quaternion)
  pose.scale.set(w,h,d);pose.updateMatrix()
  blocks.get(key).data.push([pose.matrix.clone(),new T.Color(c)])
 }
 // Box and post heights start at the bottom. Rods join two points.
 const b=(x,y,z,w,h,d,c,ry=0,rx=0,rz=0)=>put(cube,'lime',x,y+h/2,z,w,h,d,c,rx,ry,rz)
 const tile=(x,y,z,w,h,d,c)=>put(cube,'tile',x,y+h/2,z,w,h,d,c)
 const field=(x,y,z,w,d,c)=>put(cube,'field',x,y-.04,z,w,.08,d,c)
 const post=(x,y,z,r,h,c)=>put(cyl,'lime',x,y+h/2,z,r*2,h,r*2,c)
 const rounded=new T.BoxGeometry(1,1,1,6,6,6)
 const xyz=rounded.attributes.position
 for(let i=0;i<xyz.count;i++){
  const p=new T.Vector3().fromBufferAttribute(xyz,i)
  const core=p.clone().clampScalar(-.32,.32)
  core.add(p.sub(core).normalize().multiplyScalar(.18))
  xyz.setXYZ(i,core.x,core.y,core.z)
 }
 rounded.computeVertexNormals()
 const softBox=(x,y,z,w,h,d,c,ry=0)=>put(rounded,'lime',x,y+h/2,z,w,h,d,c,0,ry)
 function rod(a,b,r,c){
  const v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),d=v.length()
  const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
  put(cyl,'lime',(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,2*r,d,2*r,c,0,0,0,q)
 }
 const plane=new T.PlaneGeometry(),maps=new Map()
 function art(key,x,y,z,w,h,ry,draw,flat=false,ratio=2){
  if(!maps.has(key)){
   const g=canvas(512,512/ratio);draw(g)
   maps.set(key,new T.MeshLambertMaterial({map:texture(g),side:T.DoubleSide}))
  }
  put(plane,maps.get(key),x,y,z,w,h,1,0xffffff,flat?-PI/2:0,ry)
 }
 function label(x,y,z,w,h,ry,text,bg='#193c38',fg='#ffdfa0'){
  art(text+bg,x,y,z,w,h,ry,g=>{
   const H=g.canvas.height
   g.fillStyle=bg;g.fillRect(0,0,512,H)
   g.strokeStyle=fg;g.lineWidth=3;g.strokeRect(7,7,498,H-14)
   g.font='bold '+H*.59+'px sans-serif';g.textAlign='center';g.textBaseline='middle'
   g.fillStyle=fg;g.fillText(text,256,H*.53,457)
  },false,w/h)
 }
 const g=canvas(128),grad=g.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#30190f91');grad.addColorStop(.65,'#30190f33');grad.addColorStop(1,'#30190f00')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
 const soft=new T.MeshBasicMaterial({map:texture(g),transparent:true,depthWrite:false})
 const shade=(x,y,z,w,d)=>put(plane,soft,x,y+.009,z,w,d,1,0xffffff,-PI/2)
 const glow=new T.MeshBasicMaterial({color:0xfff9e9})
 function tube(x,y,z,w=1.2){
  b(x,y,z,w+.06,.09,.083,0x9e9b87)
  put(cube,glow,x,y+.03,z,w,.05,.105,0xffffff)
 }
 function fan(x,y,z){
  post(x,y-.59,z,.017,.59,0x564936);post(x,y-.66,z,.13,.126,0x453a2f)
  const f=new T.Group();parts.add(f);f.position.set(x,y-.6,z);fans.push(f)
  const blade=fanMaterial
  for(let j=0;j<3;j++){
   const a=2*PI*j/3,m=new T.Mesh(cube,blade)
   m.scale.set(.127,.018,.6);m.position.set(.38*sin(a),0,.38*cos(a));m.rotation.y=a;f.add(m)
  }
 }
 function bake(){
  for(const {geo,mat,data} of blocks.values()){
   const m=new T.InstancedMesh(geo,mat,data.length)
   data.forEach(([matrix,tint],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,tint)})
   m.receiveShadow=!mat.isMeshBasicMaterial;m.castShadow=m.receiveShadow
   m.computeBoundingBox();batches.push(m)
   parts.add(m)
  }
  blocks.clear()
 }
 let lastX=Infinity,lastZ=Infinity,lastY=Infinity
 function animate(t,x,z,y=0){
  for(const f of fans){
   f.visible=Math.hypot(x-f.position.x,z-f.position.z,y+2-f.position.y)<19&&Math.abs(y+2-f.position.y)<4
   f.rotation.y=t*3.96
  }
  if(!night&&(Math.hypot(x-lastX,z-lastZ)>10||Math.abs(y-lastY)>6)){
   lastX=x;lastZ=z;lastY=y
   // Distant room fittings are occluded by the intervening wings.
   const viewer=new T.Vector3(x,y+3,z)
   for(const m of batches)m.visible=m.boundingBox.distanceToPoint(viewer)<scene.fog.far+4
   sun.target.position.set(x,y+2,z);sun.position.set(x+27,y+54,z+32)
   return true
  }
  return false
 }
 return {b,softBox,post,tile,tube,field,art,label,fan,rod,shade,light,put,bake,animate,scene,local,section,crowd,
  destroy(){sun.shadow.dispose();dispose(parts);dispose(actors)}}
}
