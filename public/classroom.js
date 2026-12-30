// Original room geometry. Visual references and limitations are in Music & credits.
// The LHC approach is shared with the map. No particular door or room is asserted.
import {T,PI,cos,sin,clamp,canvas,texture} from './geo.js'
import {troupe} from './people.js'
import {dispose} from './sports.js?v=7'

function lesson(){
 const c=canvas(1280,400),surface=texture(c),chalk='#f0eee0',gold='#fdd684'
 surface.generateMipmaps=false;surface.minFilter=T.LinearFilter
 const board=canvas(1280,400)
 const gradient=board.createLinearGradient(0,0,0,400)
 gradient.addColorStop(0,'#142420');gradient.addColorStop(.25,'#30453e');gradient.addColorStop(1,'#1a312b')
 board.fillStyle=gradient;board.fillRect(0,0,1280,400)
 for(let k=0;k<320;k++){
  board.fillStyle='rgba(255,255,245,.009)';board.beginPath()
  board.ellipse((k*641)%1280,(k*47)%400,143,5,sin(k)*.13,0,PI*2);board.fill()
 }
 const angles=[30,45,60],colors=[gold,'#9ee4fa','#f5aaa1']
 function paint(index,progress){
  c.drawImage(board.canvas,0,0)
  const text=(s,x,y,size,color=chalk)=>{
   c.fillStyle=color;c.font='italic '+size+'px Georgia,serif';c.fillText(s,x,y)
  }
  text('Projectile motion',55,87,56)
  text('R = v² sin(2θ) / g',55,188,46,gold)
  text('v = 10 m/s',55,270,42)
  text('g = 9.81 m/s²',55,329,36)
  c.strokeStyle=chalk;c.lineWidth=3;c.beginPath();c.moveTo(520,36);c.lineTo(520,326);c.lineTo(1215,326);c.stroke()
  for(let i=0;i<3;i++){
   const a=angles[i]*PI/180,R=100*sin(2*a)/9.81,h=50*sin(a)**2/9.81
   text(angles[i]+'°',575+205*i,379,37,colors[i])
   c.beginPath();let x,y
   for(let j=0;j<=100;j++){
    const f=j*.01*(i===index?progress:1)
    x=520+f*R*63;y=326-4*h*f*(1-f)*63
    c.lineTo(x,y+.6*sin(j*5))
   }
   c.strokeStyle=colors[i];c.lineWidth=5;c.globalAlpha=i===index||index<0?1:.35;c.stroke();c.globalAlpha=1
   if(i===index){c.fillStyle=colors[i];c.beginPath();c.arc(x,y,10,0,2*PI);c.fill()}
  }
  surface.needsUpdate=true
 }
 paint(-1,0)
 return {surface,angles,paint}
}

export function classroom(ui,place){
 const scene=new T.Scene(),group=new T.Group(),crowd=troupe(group)
 const sun=new T.DirectionalLight(0xffefd1,1.33)
 sun.position.set(-4,7,-2)
 scene.add(group,sun,new T.HemisphereLight(0xfff9f1,0x9b8c86,1.77))
 scene.background=new T.Color(0xdcd6bd)
 for(const x of [-5,0,5]){
  const pool=new T.PointLight(0xfff0ce,9,10,2)
  pool.position.set(x,5.65,-3.45);scene.add(pool)
 }
 // The desks, lights, walls and seats share instanced geometry.
 const cube=new T.BoxGeometry(),pad=new T.SphereGeometry(1,18,12)
 const m=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),v=new T.Vector3(),s=new T.Vector3()
 const batches=new Map(),flat=new T.MeshLambertMaterial(),lit=new T.MeshBasicMaterial()
 const wood=canvas(512,128);wood.fillStyle='#f8e1b6';wood.fillRect(0,0,512,128)
 for(let j=0;j<1350;j++){
  wood.fillStyle=j%2?'#7955360a':'#fff7ea21'
  wood.fillRect(j*151%580-68,j*73%128,36+57*sin(j*2),.63)
 }
 const grain=new T.MeshLambertMaterial({map:texture(wood)})
 function box(x,y,z,w,h,d,col,turn=0,mat=flat,tilt=0,geometry=cube){
  if(!batches.has(mat))batches.set(mat,{geometry,items:[]})
  q.setFromEuler(e.set(tilt,turn,0,'YXZ'))
  batches.get(mat).items.push([m.compose(v.set(x,y,z),q,s.set(w,h,d)).clone(),new T.Color(col)])
 }
 const cushion=new T.MeshPhongMaterial({shininess:12,specular:0x22232c})
 const blue=0x1a2855,edge=0x352d29,metal=0x414040
 box(0,-.09,0,18,.16,16,0x606776)
 for(let i=-9;i<=9;i++){
  box(i*.94,2.96,-7.49,.935,6.04,.18,i%2?0xb18b5f:0xb69062)
  box(i*.94,.052,-5.86,.936,.104,3.03,0x835335)
 }
 for(const side of [-1,1]){
  box(side*8.84,3.21,.16,.2,6.44,16,blue)
  box(side*8.684,.37,0,.17,.8,15.34,0xb4ab9c)
  for(let r=0;r<10;r++)box(side*8.65,1.26+r*.406,-1.57,.075,.055,6.64,0xc3995f)
  for(let i=0;i<4;i++)box(side*8.69,3.12,-4.58+2*i,.1,4.48,.077,0x111631)
  for(const z of [-5.6,4.3]){
   let h=z>0?1.42:.06
   box(side*8.665,h+1.12,z,.1,2.34,1.47,edge)
   box(side*8.59,h+1.08,z,.085,2.19,1.32,0xb6925c)
   box(side*8.5,h+.93,z+.45,.085,.37,.042,metal)
  }
  box(side*6.16,3.13,-7.36,2.08,.26,.115,0x795c3e)
  box(side*6.16,3.12,-7.28,1.94,.16,.065,0xc6ad80)
 }
 box(0,3.12,7.93,18,6.5,.21,blue)
 for(let j=0;j<9;j++)box(0,2.33+j*.33,7.76,17.45,.053,.075,0xb18d5f)
 for(const x of [-6.2,6.2])box(x,3.12,7.47,.48,6.37,.5,0xd4ba86)
 box(0,6.24,0,18,.18,16,0xc4bfb3)
 for(let r=0;r<6;r++){
  const z=-6.3+r*2.51
  box(0,6.01,z,17.55,.25,2.25,0xf2efe6)
  box(0,6.09,z+1.14,17.55,.15,.055,0xfff5cc,0,lit)
  for(let i=-2;i<=2;i++){
   const x=i*3.52
   for(let k of [-.69,.69])box(x+k,5.62,z,.012,.55,.012,metal)
   box(x,5.32,z,1.91,.087,.234,0x596071)
   box(x,5.27,z,1.8,.026,.19,0xfffbee,0,lit)
  }
 }
 const {surface,paint,angles}=lesson()
 box(0,2.26,-7.24,6.85,2.24,.17,0x543c2b)
 box(0,2.26,-7.105,6.64,2.075,.105,0xffffff,0,new T.MeshBasicMaterial({map:surface}))
 box(0,1.135,-7.074,6.95,.042,.27,0xbdb8af)
 for(let j=0;j<3;j++)box(.78+j*.14,1.17,-7.02,.094,.018,.017,0xe9ddbe)
 box(-3.86,2.24,-7.21,.84,2.05,.11,0xe7e1cd)
 for(let j=0;j<9;j++)box(-3.86,1.53+j*.17,-7.14,.77,.008,.02,0xa4a4a4)
 box(3.48,.7,-5.81,1.38,1.13,.72,0xffffff,0,grain)
 box(3.48,1.274,-5.81,1.52,.082,.84,edge)
 box(3.48,1.37,-6,.52,.096,.31,metal)
 box(3.48,1.54,-5.89,.51,.287,.03,metal,0,flat,.22)
 box(3.48,1.54,-5.864,.46,.24,.018,0x5a8291,0,lit,.22)
 // Each stepped bank is an arc, with open aisles between banks.
 const desks=[],students=[],rowZ=(i,x)=>-2.03+1.105*i-.026*x*x
 const rise=.206
 for(let row=0;row<9;row++){
  const floor=row*rise
  for(let i=-20;i<=20;i++){
   const x=i*.42,z=rowZ(row,x)
   box(x,floor-.111,z,.421,.213,1.14,0x626c7d)
   box(x,floor-.033,z-.56,.421,.02,.021,0xadb4b7)
  }
  for(let j=-10;j<=10;j++){
   if(Math.abs(j)===5)continue
   const x=j*.789,z=rowZ(row,x),a=Math.atan(.052*x)
   const seat=(dx,dy,dz,w,h,d,c,mat=flat,ry=0,tilt=0,geo=cube)=>box(x+dx*cos(a)+dz*sin(a),floor+dy,z+dz*cos(a)-dx*sin(a),w,h,d,c,a+ry,mat,tilt,geo)
   const span=.79/cos(a)
   seat(0,.774,-.306,span+.009,.055,.446,0xfffcf2,grain)
   seat(0,.809,-.519,span,.02,.026,0xd3ab71)
   seat(0,.718,-.31,span,.055,.38,edge)
   seat(0,.49,-.493,span,.454,.041,0xe1bd86,grain)
   seat(.33,.36,-.38,.053,.72,.053,metal)
   seat(-.2,.805,-.45,.12,.008,.067,0x797875)
   seat(-.2,.81,-.45,.092,.004,.042,0xe9e6dc)
   seat(0,.206,.166,.076,.411,.076,metal)
   seat(0,.032,.166,.377,.04,.267,metal)
   seat(0,.43,.16,.279,.061,.23,0x223e82,cushion,0,0,pad)
   seat(0,.696,.374,.273,.321,.068,0x27488f,cushion,0,.107,pad)
   seat(0,.677,.42,.265,.304,.055,0x193066,cushion,0,.107,pad)
   const id=(row*21+j+10)*17+5
   const taken=(id%7===1||id%9===2||id%11===0)&&!(row>=6&&j>=3)&&!(Math.abs(j)<2&&row>2)
   if(taken)students.push([id+row*5,x+.143*sin(a),floor,z+.143*cos(a),-a])
   if(taken||j===0&&row===4||j===6&&row===7){
    seat(.07,.812,-.27,.33,.01,.235,0x264c51,flat,.115)
    seat(.06,.821,-.27,.32,.009,.228,0xfff9e8,flat,.115)
    for(let n=0;n<7;n++)seat(.055,.827,-.339+n*.023,.242,.0016,.0031,0x9db1c4,flat,.115)
    seat(.23,.835,-.256,.011,.011,.151,0x294878,flat,-.32)
   }
   if((row===7&&j===6)||(row===4&&j===0)||(row===0&&j===0))desks.push([x,1.23+floor,z+.162])
  }
 }
 for(const [mat,{geometry,items}] of batches){
  const mesh=new T.InstancedMesh(geometry,mat,items.length)
  items.forEach(([transform,color],i)=>{mesh.setMatrixAt(i,transform);mesh.setColorAt(i,color)})
  group.add(mesh)
 }
 const views=[['Back bench',desks[2],[0,1.85,-5]],['Middle row',desks[1],[0,1.85,-7]],['Front row',desks[0],[0,2.1,-7]],['At the lectern',[2.84,1.83,-5.41],[-1,1.55,2.27]]]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=0,turn=0,tilt=0,t=0,angle=-1,progress=1
 function seat(){
  turn=tilt=0
  ui.stat(views[active][0]);ui.secondary('Change seat')
  ui.hint(active===3?'Drag to look around the hall':'Drag to look around · Try a launch angle')
 }
 function launch(){
  if(active===3){active=1;seat()}
  angle=(angle+1)%3;progress=0
  ui.hint('Launching at '+angles[angle]+'°');ui.primary('Try '+angles[(angle+1)%3]+'°')
 }
 ui.title('LHC · Classroom');ui.primary('Try 30°');seat()
 return {
  // The visit starts in the back bench seat, never on the map or outside LHC.
  scene,place,visited:true,down:launch,
  get lectern(){return active===3},get back(){return active===0},
  get arc(){return angle===1&&progress===1},
  extra(){active=(active+1)%views.length;seat()},
  drag(dx,dy){turn+=dx;tilt=clamp(tilt+dy,-1.21,1.14)},
  tick(cam,dt){
   if(!reduced.matches)t+=dt
   if(progress<1){
    progress=reduced.matches?1:Math.min(1,progress+dt*1.05)
    paint(angle,progress)
    if(progress===1)ui.hint(angles[angle]+'°  ·  '+(100*sin(angles[angle]*PI/90)/9.81).toFixed(1)+' m'+(angle===1?'  ·  Longest range':''))
   }
   crowd.begin()
   for(const [id,x,y,z,a] of students){
    crowd.root(x,y,z,a)
    crowd.human(id,'sit',t*.42+id,0,8,Math.floor(t*.5)%19===id%19)
   }
   crowd.root(-2.86,.114,-5.53,PI+.33)
   crowd.human(12,'talk',t,0,5,true)
   crowd.finish()
   const [,position,look]=views[active]
   const narrow=cam.aspect<.94
   cam.position.set(...(narrow&&active===2?[0,1.436,-.763]:position));cam.lookAt(...look)
   cam.rotation.order='YXZ';cam.rotation.y-=turn;cam.rotation.x+=tilt
   const boardAngle=2*Math.atan(3.64/(cam.aspect*(cam.position.z+7.05)))*180/PI
   cam.fov=active===3?(narrow?78:64):clamp(boardAngle,narrow?78:active===2?51:64,110)
   cam.updateProjectionMatrix()
  },
  destroy(){dispose(group)}
 }
}
