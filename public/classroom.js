import {classes} from './teaching.js'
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
 const room=place.room||classes.find(r=>r.place===place.name)||classes[0]
 const {type,code,modelRows:rows,seats}=room,flatRoom=type==='LT'||type==='IC'
 const hall=type==='LA'||type==='LH',rise=flatRoom?0:hall?.197:.147
 const split=seats<=10?1:2,spacing=flatRoom?.75:.772
 const half=(seats*spacing+split*.98)/2+1.06,front=-7.49
 const start=flatRoom?-3.29:hall?-1.82:-2.32
 const back=start+(rows-1)*1.125+1.53,depth=back-front,mid=(front+back)/2
 const high=flatRoom?4.33:hall?7.2:5.91
 const seed=Number(code.slice(2))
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
 const blue=flatRoom?0xf1eddf:type==='LH'?0xbb916a:0x1a2855,edge=0x352d29,metal=0x414040
 box(0,-.085,mid,half*2,.15,depth,flatRoom?0xb4a999:0x606776)
 const columns=Math.ceil(half*2/.93),slat=half*2/columns
 for(let i=0;i<columns;i++){
  const x=-half+(i+.5)*slat
  box(x,high/2,front,slat-.005,high,.18,flatRoom?0xe9e3d0:i%2?0xb18b5f:0xb69062)
  box(x,.052,-6.08,slat-.002,.104,2.68,flatRoom?0xab9985:0x835335)
 }
 for(const side of [-1,1]){
  box(side*half,high/2,mid,.2,high,depth,blue)
  box(side*(half-.12),.37,mid,.17,.8,depth,0xb4ab9c)
  if(!flatRoom){
   for(let r=0;r<10;r++)box(side*(half-.17),1.26+r*.41,mid,.075,.047,depth-7,0x926f48)
   for(let i=0;i<6;i++)box(side*(half-.13),high*.51,front+3.45+i*(depth-6.9)/5,.1,high*.8,.085,0x13193a)
  }
  const windows=flatRoom&&side===(seed%2?1:-1)
  if(windows)for(let i=0;i<4;i++){
   const w=(depth-1.5)/4,z=front+.75+(i+.5)*w
   box(side*(half-.13),2.12,z,.12,2.38,w-.11,0x362b22)
   for(let j of [-1,1])for(let k of [-1,1])box(side*(half-.21),2.12+k*.54,z+j*w*.222,.035,1.02,.41*w,k>0?0xf7fbeb:0xd4debd,0,lit)
   box(side*(half-.25),.91,z,.35,.09,w,0x574335)
  }
  if(!windows)for(const z of [-5.55,back-1.45]){
   const h=z>0?rise*(rows-1):.06,u=half-.17
   box(side*u,h+1.12,z,.1,2.34,1.47,edge)
   box(side*(u-.07),h+1.08,z,.085,2.19,1.32,0xb6925c)
   box(side*(u-.149),h+.93,z+.45,.085,.37,.042,metal)
  }
  if(hall){
   box(side*5.72,3.16,-7.335,3.73,2.61,.082,0x443b38)
   box(side*5.72,3.16,-7.27,3.53,2.41,.07,0xe7e2d7)
  }
 }
 box(0,high/2,back,half*2,high,.21,blue)
 if(!flatRoom)for(let j=0;j<9;j++)box(0,2.78+j*.33,back-.138,half*2-.3,.053,.075,0xb18d5f)
 box(0,high,mid,half*2,.18,depth,0xc4bfb3)
 const banks=Math.round(depth/2.45),lamps=Math.round(half/1.68)
 for(let r=0;r<banks;r++){
  const z=front+(r+.5)*depth/banks
  box(0,high-.23,z,half*2-.2,.25,depth/banks-.09,0xf2efe6)
  for(let i=0;i<lamps;i++){
   const x=(i+.5)*half*2/lamps-half
   for(let k of [-.69,.69])box(x+k,high-.51,z,.012,.55,.012,metal)
   box(x,high-.79,z,1.91,.087,.234,0x596071)
   box(x,high-.84,z,1.8,.026,.19,0xfffbee,0,lit)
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
 const curve=flatRoom?0:1.22/(half*half)
 const desks=[],students=[],rowZ=(i,x)=>start+1.125*i-curve*x*x
 const middle=Math.floor(rows/2),last=rows-1
 for(let row=0;row<rows;row++){
  const floor=row*rise
  if(!flatRoom)for(let i=-26;i<=26;i++){
   const dx=(half-.1)*2/53,x=i*dx,z=rowZ(row,x)
   box(x,floor-.111,z,dx+.001,.213,1.14,0x626c7d)
   box(x,floor-.033,z-.56,dx,.02,.021,0xadb4b7)
   if(row===last)box(x,floor/2-.005,z+.955,dx+.001,floor,1,0x616778)
  }
  for(let col=0;col<seats;col++){
   const j=col-(seats-1)/2
   const aisle=split===1?Math.sign(j)*.49:Math.abs(j)>Math.floor(seats/4)?Math.sign(j)*.98:0
   const x=j*spacing+aisle,z=rowZ(row,x),a=Math.atan(curve*2*x)
   const seat=(dx,dy,dz,w,h,d,c,mat=flat,ry=0,tilt=0,geo=cube)=>box(x+dx*cos(a)+dz*sin(a),floor+dy,z+dz*cos(a)-dx*sin(a),w,h,d,c,a+ry,mat,tilt,geo)
   const span=spacing/cos(a)-(flatRoom?.036:0)
   seat(0,.774,-.306,span+.009,.055,.446,0xfffcf2,grain)
   seat(0,.809,-.519,span,.02,.026,0xd3ab71)
   seat(0,.718,-.31,span,.055,.38,edge)
   if(flatRoom)seat(-.32,.36,-.38,.042,.72,.042,metal)
   else seat(0,.49,-.493,span,.454,.041,0xe1bd86,grain)
   seat(.33,.36,-.38,.053,.72,.053,metal)
   seat(-.2,.805,-.45,.12,.008,.067,0x797875)
   seat(-.2,.81,-.45,.092,.004,.042,0xe9e6dc)
   seat(0,.206,.166,.076,.411,.076,metal)
   seat(0,.032,.166,.377,.04,.267,metal)
   seat(0,.43,.16,.279,.061,.23,flatRoom?0x292f2b:0x223e82,cushion,0,0,pad)
   seat(0,.696,.374,.273,.321,.068,flatRoom?0x333835:0x27488f,cushion,0,.107,pad)
   seat(0,.677,.42,.265,.304,.055,flatRoom?0x232925:0x193066,cushion,0,.107,pad)
   const id=(row*seats+col)*17+seed*13+5
   const seatIndex=row===last&&col===Math.floor(seats*.68)?2:row===middle&&col===Math.floor(seats/2)?1:row===0&&col===Math.floor(seats/2)?0:-1
   const taken=seatIndex<0&&(id%7===1||id%9===2||id%11===0)&&!(row>=last-1&&j>0)&&!(Math.abs(j)<1.5&&row>1)
   if(taken)students.push([id+row*5,x+.143*sin(a),floor,z+.143*cos(a),-a])
   if(taken||seatIndex>=0){
    seat(.07,.812,-.27,.33,.01,.235,0x264c51,flat,.115)
    seat(.06,.821,-.27,.32,.009,.228,0xfff9e8,flat,.115)
    for(let n=0;n<7;n++)seat(.055,.827,-.339+n*.023,.242,.0016,.0031,0x9db1c4,flat,.115)
    seat(.23,.835,-.256,.011,.011,.151,0x294878,flat,-.32)
   }
   if(seatIndex>=0)desks[seatIndex]=[x,1.29+floor,z+.162]
  }
 }
 for(const [mat,{geometry,items}] of batches){
  const mesh=new T.InstancedMesh(geometry,mat,items.length)
  items.forEach(([transform,color],i)=>{mesh.setMatrixAt(i,transform);mesh.setColorAt(i,color)})
  group.add(mesh)
 }
 const views=[['Back bench',desks[2],[0,1.97,-5.9]],['Middle row',desks[1],[0,1.85,-7]],['Front row',desks[0],[0,2.1,-7]],['At the lectern',[2.84,1.83,-5.41],[0,1.19+middle*rise,start+middle*1.125]]]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let active=0,turn=0,tilt=0,t=0,angle=-1,progress=1
 function seat(){
  turn=tilt=0
  ui.stat(code+' · '+views[active][0]);ui.secondary('Change seat')
  ui.hint(active===3?'Drag to look around the hall':'Drag to look around · Try a launch angle')
 }
 function launch(){
  if(active===3){active=1;seat()}
  angle=(angle+1)%3;progress=0
  ui.hint('Launching at '+angles[angle]+'°');ui.primary('Try '+angles[(angle+1)%3]+'°')
 }
 ui.title(!place.room?'LHC · Classroom':type==='IC'?'SOM / IRCC':'LHC · '+room.description.split(' · ')[0]);ui.primary('Try 30°');seat()
 return {
  // The visit starts in the back bench seat, never on the map or outside LHC.
  scene,place,room:code,visited:true,down:launch,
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
   cam.position.set(...position);cam.lookAt(...look)
   cam.rotation.order='YXZ';cam.rotation.y-=turn;cam.rotation.x+=tilt
   const boardAngle=2*Math.atan(3.64/(cam.aspect*(cam.position.z+7.05)))*180/PI
   cam.fov=active===3?(narrow?78:64):clamp(boardAngle,narrow?78:active===2?51:64,110)
   cam.updateProjectionMatrix()
  },
  destroy(){dispose(group)}
 }
}
