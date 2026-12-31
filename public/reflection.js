// A small off-screen view across the real water plane. Only Powai uses it,
// only near the Boat House or while riding. No environment asset or readback.
import {T} from './geo.js'
const image={value:null},vp={value:new T.Matrix4()},weight={value:0}
const water=[],mirror=new T.PerspectiveCamera(),dir=new T.Vector3()
const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
const level=.6
let target,last=-Infinity
export function reflectionInputs(i){
 return {waterView:image,waterMatrix:vp,waterWeight:i?{value:0}:weight}
}
export function registerWater(m){water.push(m)}
export function reflect(renderer,scene,cam,t,riding){
 const eye=cam.position,near=Math.hypot(eye.x+494,eye.z-221)
 weight.value=riding?1:Math.min(1,Math.max(0,(92-near)/32))
 if(weight.value===0||eye.y<=level){weight.value=0;last=-Infinity;return}
 const mobile=Math.min(innerWidth,innerHeight)<600
 const side=mobile?288:480
 const w=Math.round(side*Math.min(cam.aspect,1)),h=Math.round(side*Math.min(1,1/cam.aspect))
 if(!target){
  target=new T.WebGLRenderTarget(w,h)
  image.value=target.texture
 }
 if(t-last<(mobile?93:62)&&w===target.width&&h===target.height)return
 last=t;target.setSize(w,h)
 cam.getWorldDirection(dir)
 mirror.position.copy(eye);mirror.position.y=2*level-eye.y
 dir.y=-dir.y;mirror.up.set(0,-1,0)
 mirror.lookAt(dir.add(mirror.position))
 mirror.updateMatrixWorld()
 const proj=mirror.projectionMatrix.copy(cam.projectionMatrix)
 vp.value.multiplyMatrices(proj,mirror.matrixWorldInverse)
 // Move the near clip plane onto the lake to cut away terrain below it.
 plane.normal.set(0,1,0);plane.constant=-level
 plane.applyMatrix4(mirror.matrixWorldInverse)
 clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
 corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(cam.projectionMatrixInverse)
 clip.multiplyScalar(2/clip.dot(corner))
 const e=proj.elements
 e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
 mirror.projectionMatrixInverse.copy(proj).invert()
 const prev=renderer.getRenderTarget(),shadows=renderer.shadowMap.needsUpdate
 try{
  for(const m of water)m.visible=false
  renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(target)
  renderer.render(scene,mirror)
 }finally{
  renderer.setRenderTarget(prev)
  renderer.shadowMap.needsUpdate=shadows
  for(const m of water)m.visible=true
 }
}
