// A playable composite of a hostel wing. Dimensions and contents are illustrative.
// Nothing here encodes a room number, resident, or actual internal floor plan.
import {T,canvas,texture,PI} from './geo.js'
import {troupe} from './people.js'
import {dispose} from './sports.js'

export const storey=3.42,landing=1.2,turn=-1.68,bays=[-7,-3,5,9,13]
export function wing(place){
 const scene=new T.Scene(),group=new T.Group(),bodies=new T.Group(),crowd=troupe(bodies)
 const newWing=[4,7,8,12,13,14,15,16,17,18,19,21].includes(place.hostel)
 const blue=newWing?0x49616a:0x285a7d,trim=newWing?0xbd6946:0x2d686c
 const wall=0xefe4cd,ivory=0xfff2d9,base=0x988a74,steel=0x364949,wood=0x945637,dark=0x472f27
 const mat=new T.MeshLambertMaterial(),cube=new T.BoxGeometry(),blocks=[],pose=new T.Object3D(),fans=[]
 scene.background=new T.Color(0xc4e1ef)
 scene.add(group,bodies,new T.HemisphereLight(0xfff9e9,0xffddbc,1.68))
 const sun=new T.DirectionalLight(0xffe4af,2.18)
 sun.position.set(11,16,12);sun.castShadow=true
 sun.shadow.mapSize.setScalar(innerWidth<600?1024:2048)
 Object.assign(sun.shadow.camera,{left:-16,right:16,bottom:-12,top:14,near:.5,far:50})
 sun.shadow.bias=-.00013;sun.shadow.normalBias=.018;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 scene.add(sun)
 // One static instance batch. Coordinates are measured from the bottom of each box.
 function b(x,y,z,w,h,d,c,rx=0,ry=0){
  pose.position.set(x,y+h/2,z);pose.rotation.set(rx,ry,0);pose.scale.set(w,h,d);pose.updateMatrix()
  blocks.push([pose.matrix.clone(),new T.Color(c)])
 }
 // Reuse a postcard from this game as a framed print.
 const print=new T.MeshBasicMaterial({map:new T.TextureLoader().load('./references/walk-gymkhana.jpg')})
 print.map.colorSpace=T.SRGBColorSpace
 const labels=new Map()
 function sign(x,y,z,w,h,text,bg='#19484c',fg='#ffeECc',ry=0){
  const key=[text,bg,fg].join()
  if(!labels.has(key)){
   const c=canvas(512,128)
   c.fillStyle=bg;c.fillRect(0,0,512,128);c.fillStyle=fg
   c.textAlign='center';c.textBaseline='middle';c.font='bold 61px system-ui'
   c.fillText(text,256,61,476)
   labels.set(key,new T.MeshBasicMaterial({map:texture(c)}))
  }
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),labels.get(key))
  panel.position.set(x,y,z);panel.rotation.y=ry;group.add(panel)
 }
 // Open court and the facing gallery, kept outside the playable boundary.
 b(2,-.19,9,43,.14,32,0x92925b)
 b(2,-.1,9,4,.09,13,0xc7ac8c)
 b(2,-.12,14,42,.11,2,0xb8a58c)
 b(2,0,18,42,10.2,3,0xe5d5b4)
 // A distant return wing closes the view at the end of the courtyard.
 for(let side of [-1,1]){
  const x=3+side*18
  b(x,-.15,7,2.7,10.45,26,wall)
  for(let i=0;i<3;i++){
   b(x-side*1.43,i*storey+.06,7,.33,.18,26,trim)
   for(let j=0;j<7;j++){
    const z=-4+j*3.35
    b(x-side*1.4,i*storey+.85,z,.14,1.54,1.94,steel)
    for(let k=0;k<5;k++)b(x-side*1.48,i*storey+.93+k*.31,z,.04,.039,1.94,base)
   }
  }
 }
 for(let i=0;i<3;i++){
  let y=i*storey
  b(2,y,15.48,42,.18,2.42,ivory)
  b(2,y+.23,14.48,42,.73,.16,newWing?0xca8761:wall)
  b(2,y+1,14.48,42,.08,.21,blue)
  for(let x=-18;x<23;x+=4){
   b(x,y,14.55,.34,storey,.32,ivory)
   b(x+.85,y,16.46,1,2.39,.13,blue)
   b(x+2.55,y+1,16.45,1.61,1.34,.15,0x415451)
   for(let j=0;j<4;j++)b(x+2.55,y+1+.4*j,16.36,1.62,.037,.05,0xbabab0)
  }
 }
 b(2,10.22,15.43,42,.24,2.56,ivory)
 // Front entry, shaded gallery, Kota-like floor joints, parapets and a stairwell.
 b(0,-.2,5.61,3.4,.2,3.22,0xb6a488)
 for(const s of [-1,1])b(s*1.45,0,6.7,.29,3.2,.29,blue)
 b(0,3.01,5.59,3.5,.18,3.28,blue)
 const badge=place.id==='hostel2'?'H2 · The Wild Ones':typeof place.hostel==='number'?'Hostel '+place.hostel:place.name
 sign(0,2.69,3.12,2.37,.39,badge)
 b(0,2.44,3.05,2.56,.81,.11,blue)
 for(let f=0;f<3;f++){
  const y=f*storey
  b(3,y-.19,2.6,24.3,.19,2.8,0xa69e89)
  b(3,y-.02,3.97,24.3,.08,.16,ivory)
  for(let n=0;n<25;n++)b(-9+n,y,2.6,.012,.004,2.79,0x796f60)
  for(let j=1;j<3;j++)b(3,y,1.2+.93*j,24,.004,.012,0x796f60)
  for(const s of [-1,1]){
   b(3+s*12,y,2.58,.23,storey,3.02,wall)
   b(1+s*2,y,-1.2,.16,storey,4.8,wall)
   b(1+s*1.906,y,-1.2,.027,1.06,4.8,0xbab99d)
  }
  for(const x of [-9,-5,-1,3,7,11,15]){
   if(f||x!==-1)b(x,y,3.8,.26,storey,.32,ivory)
   if(x===15)continue
   if(f||x!==-1){
    b(x+2,y,3.84,4,.76,.17,wall)
    b(x+2,y+.74,3.84,4,.07,.24,0xb39b7d)
    b(x+2,y+1,3.84,4,.062,.071,steel)
    for(let i=1;i<4;i++)b(x+i,y+.8,3.84,.048,.2,.048,steel)
   }
   b(x+2,y+3,2.61,.21,.22,2.74,ivory)
   b(x+2,y+3.06,2.12,1.21,.066,.15,0xfdf8df)
  }
  b(3,y+3.02,3.84,24,.22,.27,wall)
  b(3,y+3.225,3.87,24,.085,.29,trim)
  for(const x of bays){
   const friends=x===9,open=x===5||x===-3
   const d=friends?0xa55528:open?trim:blue
   // Solid jambs and high vents frame an actual gap in each open bay.
   b(x,y+2.32,1.1,4,1,.18,wall)
   for(const s of [-1,1]){
    b(x+s*1.339,y,1.1,1.32,2.32,.18,wall)
    b(x+s*1.339,y,1.204,1.32,.97,.036,0xc2bba0)
    b(x+s*1.339,y,1.23,1.32,.114,.035,0x676357)
    b(x+s*.676,y,1.095,.088,2.37,.27,dark)
   }
   b(x,y+2.32,1.1,1.42,.082,.28,dark)
   b(x,y+2.45,1.2,1.27,.34,.07,steel)
   for(let i=0;i<8;i++)b(x-.57+i*.16,y+2.46,1.246,.027,.32,.03,0x9c9182)
   b(x-1.34,y+1.22,1.206,.98,.86,.07,steel)
   for(let i=0;i<5;i++)b(x-1.34,y+1.27+i*.17,1.25,1,.055,.12,0xb4b7a8)
   if(!open){
    b(x,y,1.098,1.27,2.32,.099,d)
    for(let n=0;n<2;n++)b(x,y+.17+n*1.05,1.15,1.04,.88,.03,friends?0xbd6d38:0x436c7c)
    b(x+.46,y+1.02,1.21,.12,.042,.108,0xe5c88a)
    if(friends)sign(x,y+1.67,1.18,.83,.25,'Chai?','#623321')
    continue
   }
   sign(x+1.012,y+1.54,1.211,.51,.18,x===5?'Study':'Room', '#26505b')
   b(x-.618,y,.38,.086,2.32,1.29,d)
   b(x-.531,y+1,.01,.12,.046,.067,0xeeb975)
   b(x,y-.18,-1.37,4,.18,4.9,0xb39b81)
   for(const s of [-1,1]){
    b(x+s*1.95,y,-1.38,.1,3.4,4.87,wall)
    b(x+s*1.88,y,-1.36,.045,.13,4.9,base)
   }
   b(x,y,-3.75,4,1.06,.16,wall)
   b(x,y+2.58,-3.75,4,.84,.16,wall)
   for(const s of [-1,1])b(x+s*1.55,y+1.06,-3.75,.9,1.52,.16,wall)
   // Leave the window open to the sky. A narrow ledge catches the sun.
   b(x,y+2.61,-4.01,2.68,.083,.67,ivory)
   b(x,y+1,-3.6,2.34,.08,.36,dark)
   for(let i=-1;i<=1;i++)b(x+1.08*i,y+1,-3.63,.056,1.6,.09,dark)
   for(let i=0;i<7;i++)b(x,y+1.15+i*.212,-3.65,2.18,.022,.03,steel)
   for(let i=0;i<6;i++)b(x-1.12+i*.078,y+.92,-3.47,.078,1.82,.08,i%2?d:0x537c85)
   // Cot, woven blanket, pillow, steel cupboard and study desk.
   const cloth=x===5?[0xb45137,0x235e74,0x54704a][f]:0x745274
   for(let s of [-1,1]){
    b(x+1.29,y,-.3+s*1.01,1.08,.43,.084,steel)
    b(x+s*.78,y,-3.07,.078,.78,.72,dark)
   }
   b(x+1.29,y+.39,-.3,1.12,.076,2.16,dark)
   b(x+1.29,y+.46,-.3,1.08,.15,2.08,ivory)
   b(x+1.29,y+.61,-1,.77,.108,.43,0xeed8b1)
   b(x+1.29,y+.61,.21,1.09,.055,1.03,cloth)
   for(let i=0;i<4;i++)b(x+1.29,y+.666,.43+i*.063,1.08,.004,.019,ivory)
   b(x-1.47,y,-2.72,.72,2.04,1.18,0x516567)
   b(x-1.47,y,-2.116,.023,2.04,.02,steel)
   b(x-1.56,y+.97,-2.086,.03,.18,.04,0xc1baab)
   b(x,y+.76,-3.07,1.72,.066,.79,wood)
   b(x+.19,y+.84,-3.18,.56,.34,.04,steel,-.12)
   b(x+.19,y+.864,-3.149,.503,.283,.018,0x678da6,-.12)
   b(x+.19,y+.829,-2.97,.56,.022,.36,steel)
   for(let i=0;i<4;i++)b(x-.54,y+.83+.046*i,-3.08,.31,.044,.25,[cloth,ivory,blue,wood][i],0,.16*i)
   for(const s of [-1,1])for(const t of [-1,1])
    b(x+.22+s*.19,y,-2.33+t*.19,.036,.47,.036,dark)
   b(x+.22,y+.43,-2.33,.46,.044,.46,wood)
   for(const s of [-1,1])b(x+.22+s*.19,y+.44,-2.13,.041,.48,.041,dark)
   b(x+.22,y+.7,-2.13,.44,.19,.042,wood)
   b(x+.656,y+.83,-2.95,.098,.112,.098,ivory)
   b(x+.656,y+.943,-2.95,.083,.004,.083,0x7f4018)
   b(x+.718,y+.85,-2.95,.035,.068,.025,ivory)
   const poster=new T.Mesh(new T.PlaneGeometry(1.21,.74),print)
   poster.position.set(x+1.832,y+1.67,-1.84);poster.rotation.y=-PI/2
   group.add(poster);b(x+1.867,y+1.25,-1.84,.052,.84,1.31,dark)
   for(let i=0;i<16;i++)b(x-.124,y+.006,-.88+.068*i,.94,.012,.068,i%6===0?ivory:i%2?0x76614e:cloth)
   b(x,y+.014,-3.54,3.68,.032,.08,base)
   for(let i=0;i<6;i++)b(x-1.55+i*.62,y+.0001,-1.3,.015,.003,4.63,0x857665)
   for(let i=0;i<7;i++)b(x,y+.0001,-3.25+i*.62,3.78,.003,.015,0x857665)
   for(let s of [-1,1])b(x+s*1.63,y+.11,-3.59,.44,2.51,.021,0xe5d1b2)
   b(x-1.85,y+1.17,-1.26,.059,.91,1.37,wood)
   for(let i=0;i<4;i++)b(x-1.81,y+1.29+.33*(i%2),-1.76+.32*i,.032,.36,.23,i===1?0xf7d66a:ivory)
   b(x,y+2.74,-1.28,.045,.56,.045,dark)
   const fan=new T.Group()
   for(let i=0;i<3;i++){
    const blade=new T.Mesh(cube,new T.MeshLambertMaterial({color:steel})),a=i*PI*2/3
    blade.scale.set(.68,.034,.143);blade.position.set(.33*Math.cos(a),0,-.33*Math.sin(a));blade.rotation.y=a;fan.add(blade)
   }
   fan.position.set(x,y+2.74,-1.28);fans.push(fan);group.add(fan)
  }
  // Switchback stairs share their run and rise with the collision surface.
  if(f===0)b(1,-.18,-1.23,4,.18,4.86,0x777269)
  b(1,y,-3.67,4,1.21,.16,wall)
  b(1,y+2.88,-3.67,4,.54,.16,wall)
  for(let i=0;i<=18;i++)b(-.94+i*.215,y+1.2,-3.66,.074,1.68,.17,ivory,0,-.35)
  sign(1,y+2.71,1.4,1.76,.37,['Upstairs ↑','First floor','Second floor'][f])
  b(1,y+2.49,1.28,2,.41,.17,trim)
  b(1,y+2.87,1.28,4,.39,.17,wall)
  if(f===2){
   b(0,y,1.17,1.96,1.02,.15,wall)
   b(0,y+1,1.17,2,.09,.19,blue)
   break
  }
  b(1,y+storey/2-.16,-2.65,4,.16,1.95,0xa39986)
  for(let k=0;k<2;k++){
   const dir=k?1:-1,center=2*k,y0=y+k*storey/2
   for(let i=0;i<9;i++){
    const z=(k?turn:landing)+dir*(i+.5)*.32,h=y0+(i+1)*.19
    b(center,h-.26,z,1.93,.26,.32,0x928b7b)
    b(center,h-.044,z,1.95,.044,.328,0xcac4af)
    b(center,h-.036,z-dir*.143,1.95,.038,.044,steel)
    if(i%2===0)b(center-dir*.87,h,z,.044,.83,.044,steel)
   }
   for(let i=0;i<2;i++)b(center-dir*.87,y0+1.704-.39*i,-.24,.075,.065,3.41,i?steel:wood,-dir*Math.atan(.19/.32))
  }
 }
 b(3,10.08,.06,24.4,.18,8.3,ivory)
 b(1,0,1.15,0.09,6.9,.17,steel)
 b(2,.01,1.1,1.9,1.36,.17,0x767565)
 b(2,1.37,1.1,1.92,.07,.22,dark)
 b(2,1.45,1.08,1.83,1.18,.08,wall)
 b(2,1.59,1.14,1.37,.91,.07,wood)
 for(let i=0;i<4;i++)b(1.51+.32*i,1.71+(i%2)*.23,1.19,.23,.42,.03,i===1?0xf3cf7d:ivory)
 const inst=new T.InstancedMesh(cube,mat,blocks.length)
 blocks.forEach(([m,c],i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,c)})
 inst.receiveShadow=true;inst.castShadow=true;group.add(inst)
 return {scene,animate(t){
  for(const fan of fans)fan.rotation.y=t*3.7
  crowd.begin()
  for(let f=0;f<3;f++){
   for(let j=0;j<2;j++){
    crowd.root(11.86+1.15*j,f*storey+.01,2.84+.46*j,(j?-.5:.5)*PI)
    crowd.human(21+f*5+j,'talk',t+j,0,6,Math.floor(t*.45)%2===j)
   }
   crowd.root(2+12*Math.sin(.18*t+f*3),.18+f*storey,15.3,Math.cos(.18*t+f*3)>0?PI/2:-PI/2)
   crowd.human(33+f,'walk',t,t*1.79,15)
  }
  crowd.finish()
 },destroy(){sun.shadow.dispose();dispose(group);dispose(bodies)}}
}
