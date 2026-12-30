// Add relief to existing window bays. The atlas already locates each opening.
// Positive depth points outward, including on the reverse side of a wing.
// Draw only small clusters close enough to see. No additions to the footpaths.
import {T,sin,cos} from './geo.js'
const rows=new Map()
const meshGeometry=new T.BoxGeometry()
const finish=new T.MeshLambertMaterial()
export function reveal(a,b,floor,h,k,sign,id,level){
 if(![0,1,2,6,7].includes(k))return
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,L=Math.hypot(dx,dz)
 if(L<1.7||L>6.7)return
 const ang=Math.atan2(dz,dx),c=cos(ang),s=sin(ang)
 const key=Math.floor(x/54)+','+Math.floor(z/54)
 if(!rows.has(key))rows.set(key,[])
 const parts=rows.get(key)
 function put(u,y,v,w,H,d,col){
  parts.push([x+c*u-s*v*sign,floor+y,z+s*u+c*v*sign,w,H,d,-ang,col])
 }
 const width=L*(1-2*[60,28,8,0,0,0,26,6][k]/256)
 const top=h*(1-[51,42,36,0,0,0,36,14][k]/256)
 const low=top-h*[105,115,138,0,0,0,167,175][k]/256
 const dorm=k===1||k===6
 const ochre=id>=52664000&&id<=52664002
 const color=ochre?0xcc855c:id===52656554?0xe7ecdd:0xede7da
 put(L*.5,top+.061,.155,width+.23,.134,.42,color)
 put(L*.5,low-.053,.076,width+.11,.124,.21,0xb2ab9c)
 if(dorm&&level){
  // Use the existing balcony band, including the open frontage at H5.
  const w=ochre?L-.04:width+.13
  put(L*.5,.18,.245,w,.21,.57,color)
  put(L*.5,.518,.508,w,.57,.104,ochre?0xf0ddba:color)
  put(L*.5,.91,.528,w,.044,.055,0x5b5246)
  for(let j of [0,.5,1])put(L*.5+w*(j-.5),.84,.521,.034,.16,.033,0x514d46)
 }else if(k===7||k===2){
  for(let i=0;i<3;i++)put(L*.5,top-.18-.24*i,.124,width,.074,.28,0xf2eee2)
 }
}
export function installReveals(scene){
 const dummy=new T.Object3D(),color=new T.Color()
 for(const parts of rows.values()){
  const m=new T.InstancedMesh(meshGeometry,finish,parts.length)
  parts.forEach(([x,y,z,w,h,d,a,tone],i)=>{
   dummy.position.set(x,y,z);dummy.rotation.y=a;dummy.scale.set(w,h,d);dummy.updateMatrix()
   m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,color.setHex(tone))
  })
  m.computeBoundingSphere()
  m.castShadow=m.receiveShadow=true
  m.name='Recesses and balcony edges'
  nearBays.push(m);scene.add(m)
 }
 rows.clear()
}
const nearBays=[]
export function showReveals(camera){
 // Keep the underlying textured buildings at every distance.
 for(const mesh of nearBays){
  const sphere=mesh.boundingSphere,reach=(mesh.visible?119:109)+sphere.radius
  mesh.visible=camera.position.distanceToSquared(sphere.center)<reach*reach
 }
}
