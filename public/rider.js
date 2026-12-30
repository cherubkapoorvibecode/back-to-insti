import {hood} from './canopy-auto.js'
import {T,PI,sin,cos,TAU,canvas,texture,mix,clamp} from './geo.js'
const mats=new Map(),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,15,11),cyl=new T.CylinderGeometry(1,1,1,12)
function mesh(parent,g,x,y,z,color,a,b,c){
 if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.73,metalness:color===metal?.55:.02}))
 let m=new T.Mesh(g,mats.get(color));m.position.set(x,y,z);m.scale.set(a,b,c);m.castShadow=m.receiveShadow=true;parent.add(m);return m
}
const add=(o,x=0,y=0,z=0)=>{let g=new T.Group();o.add(g);g.position.set(x,y,z);return g}
const metal=0xb7b5a7,black=0x17191b,dark=0x313438,yellow=0xffb11d,red=0xb03926,skin=0x925735,shirt=0xe5e0cd,denim=0x273951
const B=(o,x,y,z,w,h,d,c)=>mesh(o,cube,x,y,z,c,w,h,d),S=(o,x,y,z,w,h,d,c)=>mesh(o,ball,x,y,z,c,w,h,d)
function tube(o,a,b,r,c){
 let p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p),m=mesh(o,cyl,...p.lerp(q,.5).toArray(),c,r,v.length(),r)
 m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
function patch(o,s,x,y,z,w,h,bg,fg){
 let t=canvas(512,148);t.fillStyle=bg;t.fillRect(0,0,512,148);t.fillStyle=fg;t.font='bold 96px Arial';t.textAlign='center';t.fillText(s,256,109,483)
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture(t)}));m.position.set(x,y,z);o.add(m)
}
export const car=new T.Group(),bike=add(car),person=add(car),tuk=add(car)
const wheels=[]
function wheel(o,x,y,z,r,thick){
 let w=add(o,x,y,z);wheels.push([w,r]);const t=mesh(w,new T.TorusGeometry(r-thick,thick,8,32),0,0,0,black,1,1,1);t.rotation.y=PI/2
 if(thick<.05){
 let rim=mesh(w,new T.TorusGeometry(r-thick*1.78,.012,6,36),0,0,0,metal,1,1,1);rim.rotation.y=PI/2
 for(let i=0;i<12;i++){let a=i*PI/12;tube(w,[0,cos(a)*.29,sin(a)*.29],[0,-cos(a)*.29,-sin(a)*.29],.0025,metal)}
 tube(w,[-.087,0,0],[.087,0,0],.032,dark)
 }else{tube(w,[-.097,0,0],[.097,0,0],.144,dark);tube(w,[-.103,0,0],[.103,0,0],.094,metal)}
}
for(let s of [1,-1]){
 wheel(bike,0,.352,s*.556,.351,.027)
 for(let [a,b] of [[[s*.045,.35,.556],[0,.81,.15]],[[s*.045,.35,.556],[0,.34,.015]],[[s*.045,.35,-.556],[0,.9,-.414]]])tube(bike,a,b,.017,0x245249)
}
for(let [a,b] of [[[0,.34,.015],[0,.94,.19]],[[0,.34,.015],[0,.806,-.43]],[[0,.82,.15],[0,.88,-.416]],[[0,.75,-.46],[0,1.01,-.382]]])tube(bike,a,b,.023,0x287369)
tube(bike,[-.33,1.01,-.382],[.33,1.01,-.382],.018,black);S(bike,0,.91,.166,.129,.046,.202,black)
const pedals=[],platforms=[]
for(let s of [-1,1]){let m=add(bike,0,.35,.012);platforms.push(B(m,.134*s,0,.176,.116,.026,.08,black));tube(m,[s*.08,0,0],[s*.08,0,.175],.016,metal);pedals.push(m)}
// Black and yellow Mumbai auto, cutaway sides and fabric canopy.
wheel(tuk,0,.25,-.932,.25,.074)
B(tuk,0,.33,0,1.22,.16,2.14,black)
B(tuk,0,.675,.66,1.29,.67,.99,0x1d2223)
B(tuk,0,1.02,.73,1.31,.14,.895,yellow)
S(tuk,0,.64,-.89,.61,.31,.47,black)
B(tuk,0,.934,-.93,1.13,.12,.44,yellow)
B(tuk,0,1.265,-.875,1.105,.685,.058,0x4a666c).rotation.x=.24
B(tuk,0,1.306,1.057,1.25,.54,.1,yellow)
B(tuk,0,1.33,1.117,.917,.318,.055,black)
B(tuk,0,1.33,1.15,.838,.246,.016,0x384f53)
mesh(tuk,hood(),0,1.647,.16,0xecaa2e,1,1,1)
for(let i of [-1,1]){
 tube(tuk,[i*.61,1.09,1.119],[i*.598,1.54,1.119],.014,0xb27622)
 tube(tuk,[i*.546,1.089,1.119],[i*.546,1.515,1.119],.007,0xffca48)
 tube(tuk,[i*.648,1.51,.94],[i*.648,1.51,-.72],.024,metal)
}
tube(tuk,[-.639,.41,1.186],[.639,.41,1.186],.016,dark)
B(tuk,0,1.102,1.127,1.213,.022,.034,0xc08c2f)
B(tuk,0,.932,1.162,1.185,.022,.012,metal)
B(tuk,0,.523,1.176,.498,.147,.021,black)
B(tuk,0,1.558,.16,1.342,.143,1.982,yellow)
B(tuk,0,1.535,.16,1.37,.048,2.01,black)
B(tuk,0,.705,.19,1.14,.153,.414,0x643c29)
B(tuk,0,.83,.384,1.124,.35,.088,0x673826)
S(tuk,0,1.087,-.451,.22,.325,.155,0xe3d4ba);S(tuk,0,1.361,-.454,.118,.15,.108,0x28201d)
for(let i of [-1,1]){
 wheel(tuk,i*.567,.249,.731,.25,.079)
 B(tuk,i*.652,1.301,.92,.05,.526,.349,yellow)
 B(tuk,i*.595,.646,-.851,.07,.589,.506,black)
 tube(tuk,[i*.57,.9,-1.004],[i*.57,1.638,-.787],.032,yellow)
 tube(tuk,[i*.643,.911,.66],[i*.643,1.638,.644],.033,black)
 B(tuk,i*.526,.748,1.171,.122,.274,.055,red)
 B(tuk,i*.526,.811,1.204,.103,.082,.018,0xff8621)
 B(tuk,i*.636,.486,.647,.08,.059,1.021,yellow)
 tube(tuk,[i*.577,1.15,-.97],[i*.766,1.26,-.962],.014,black)
 S(tuk,i*.77,1.26,-.97,.074,.096,.034,metal)
}
for(let i=0;i<5;i++)B(tuk,0,.771+i*.037,1.167,.582,.014,.034,0x080a09)
B(tuk,0,.366,1.189,1.403,.069,.086,metal)
B(tuk,0,.509,1.176,.473,.119,.025,yellow)
patch(tuk,'मुंबई',0,1.026,1.186,.334,.105,'#f9b125','#17140c')
const legs=[]
function upperBody(parent){
 const body=add(parent),arms=[]
S(body,0,-.008,.014,.183,.119,.134,denim)
S(body,0,.264,0,.201,.293,.133,shirt);B(body,0,.137,0,.329,.204,.22,shirt)
tube(body,[0,.436,0],[0,.611,0],.075,skin);S(body,0,.664,-.012,.121,.149,.125,skin)
S(body,0,.731,.013,.132,.111,.141,0x241e1b);S(body,0,.696,.064,.118,.109,.092,0x241c18)
for(let i of [-1,1]){S(body,i*.116,.644,0,.022,.041,.027,skin);S(body,i*.133,.34,.006,.033,.192,.145,0x6e4129)}
S(body,0,.257,.141,.192,.255,.106,0x88412b);B(body,0,.202,.17,.328,.28,.141,0x96472d);B(body,0,.142,.248,.269,.12,.055,0xaf5a38);B(body,0,.285,.251,.084,.043,.01,0xdec9a0)
S(body,0,.632,-.134,.017,.026,.02,skin)
for(const i of [-1,1]){
 S(body,i*.052,.667,-.125,.011,.009,.006,black)
 B(body,i*.052,.688,-.118,.04,.008,.007,0x241c18)
}
for(let j of [-1,1]){
 let arm=add(body),fore=add(arm,0,-.295,0)
 S(arm,0,-.103,0,.082,.157,.083,shirt);S(arm,0,-.241,0,.058,.113,.06,skin);S(fore,0,-.154,0,.051,.187,.054,skin)
 S(fore,0,-.295,0,.049,.071,.051,skin)
 arms.push([arm,fore])
 }
 return {body,arms}
}
const {body,arms}=upperBody(person)
for(let j of [-1,1]){
 let a=add(person),b=add(person),f=add(person)
 S(a,0,-.22,0,.095,.288,.107,denim);S(b,0,-.211,0,.072,.266,.075,denim)
 S(b,0,0,0,.077,.078,.078,denim)
 tube(b,[0,-.27,0],[0,-.426,0],.057,denim)
 S(f,0,.074,-.048,.074,.065,.143,0xe4dfd2);B(f,0,.035,-.045,.13,.037,.242,0xccc6ad)
 legs.push([a,b,f])
}

// The same student as on the bike. Keep the hips fixed on the back while
// the shoulders lean into turns. Lower legs disappear under the water.
export function lakeRider(){
 const seat=new T.Group(),{body,arms}=upperBody(seat)
 seat.rotation.y=-PI/2
 body.position.set(0,.273,.055)
 for(const side of [-1,1]){
  const [arm,fore]=arms[side<0?0:1]
  arm.position.set(.21*side,.401,0);arm.rotation.x=.42;fore.rotation.x=.84
  const hip=[.11*side,.264,.055],knee=[.339*side,.135,-.315]
  tube(seat,hip,knee,.098,denim);S(seat,...knee,.095,.10,.105,denim)
  tube(seat,knee,[.35*side,-.235,-.155],.074,denim)
 }
 seat.traverse(o=>{o.castShadow=false})
 return {seat,body}
}
// Local forward is -Z. Wheel and crank rotation share the same sign.
let stride=0,crank=0
const stance=.53
export function pose(mode,d,pace,steer,first,grade=0){
 const on=mode===1;bike.visible=on&&!first;tuk.visible=mode===2&&!first;person.visible=mode<2&&!first;bus.visible=mode===3&&!first
 for(const [w,r] of wheels)w.rotation.x-=d/r
 if(mode>1)return
 const incline=Math.abs(grade)
 const strideLength=clamp(1.505-incline*1.04,1.05,1.505)
 if(on)crank=(crank-d*TAU/4.65)%TAU
 else stride=(stride+d/strideLength+1)%1
 const speed=clamp(Math.abs(pace)/1.1,0,1)
 const swing=TAU*(stride-stance*.5)
 // The weight shifts across the standing leg. Hip height peaks at mid-stance.
 const sway=on?0:-.028*cos(swing)*speed
 const stepHeight=.939-.05*sin(swing)**2-incline*.16
 body.position.set(sway,on?1.012:mix(.959,stepHeight,speed),on?.15:0)
 body.rotation.set(on?-.39:-(.068+.46*Math.max(0,grade))*speed,on?0:-.108*cos(TAU*stride)*speed,on?-.115*steer:-sway*.67)
 for(let i=0;i<2;i++){
  const side=i?1:-1,[a,b,f]=legs[i],[m,n]=arms[i]
  let ankle,z,tilt=0
  m.position.set(side*(on?.224:.212),.401,.004)
  m.rotation.z=on?0:side*.064
  if(on){
   const t=crank+i*PI
   pedals[i].rotation.x=t
   platforms[i].rotation.x=-t
   ankle=.35-.176*sin(t)+.098
   z=.012+.176*cos(t)+.048
   // Bend the elbows back, with both hands resting on the grips.
   const dz=.382+.004*cos(.39)-.401*sin(.39),dy=1.012+.401*cos(.39)+.004*sin(.39)-1.01
   const bend=Math.acos(clamp(Math.hypot(dy,dz)/.59,0,1))
   m.rotation.x=Math.atan2(dz,dy)-bend+.39
   n.rotation.x=2*bend
  }else{
   const p=(stride+.5*i)%1,t=clamp((p-stance)/(1-stance),0,1)
   // During stance, the shoe offsets exactly the distance travelled.
   // Ease the returning foot through the air with matching endpoint velocities.
   z=strideLength*(p-stance*.5-t*t*(3-2*t))*speed
   const lift=sin(PI*t)**2
   ankle=.112+.103*lift*speed-grade*z
   tilt=Math.atan(grade)-.42*lift*(1-t)*1.75*speed
   const arm=cos(TAU*(p-.02))*speed
   m.rotation.x=-.418*arm-.04-.33*Math.max(0,grade)*speed
   n.rotation.x=.31-.175*arm+.58*Math.max(0,grade)*speed
  }
  const dy=body.position.y-ankle,dz=body.position.z-z
  const q=Math.atan2(dz,dy),k=Math.acos(clamp(Math.hypot(dy,dz)/.9,0,1))
  const x=side*(on?.13:.102)
  a.position.set(x+sway,body.position.y,body.position.z);a.rotation.x=q+k
  b.position.set(x+sway*.5,a.position.y-.45*cos(q+k),a.position.z-.45*sin(q+k));b.rotation.x=q-k
  f.position.set(x,ankle-.1*cos(tilt),z-.1*sin(tilt));f.rotation.x=tilt
 }
}

// Compact red and green campus bus, based on the historical IDC photographs.
const bus=add(car),paint=0xae3027,trim=0x23634d,glazing=0x263c43
B(bus,0,1.02,0,2.23,1.28,6.23,paint)
B(bus,0,2.15,0,2.19,1.24,6.14,glazing)
B(bus,0,2.85,0,2.26,.24,6.26,0xe7e1cd)
B(bus,0,2.68,0,2.27,.17,6.25,trim)
B(bus,0,1.49,0,2.25,.17,6.27,0xf1d996)
B(bus,0,.62,0,2.25,.46,6.26,trim)
for(const side of [-1,1]){
 for(let i=-3;i<=3;i++)B(bus,side*1.09,2.08,i*1.01,.078,1.09,.082,0xd3cdb8)
 for(let y of [1.78,1.88,2.39])B(bus,side*1.117,y,0,.037,.037,6.05,metal)
 for(let end of [-1,1]){
  const z=end*1.94
  wheel(bus,side*1.05,.417,z,.411,.12)
  tube(bus,[side*1.1,.419,z],[side*1.18,.419,z],.216,metal)
  B(bus,side*.954,1.06,end*3.133,.19,.41,.072,end>0?red:0xfff2c8)
  B(bus,side*.93,1.27,end*3.168,.18,.083,.045,0xffad33)
  B(bus,side*1.04,2.11,end*3.061,.14,1.14,.122,paint)
 }
 B(bus,0,.503,side*3.165,2.26,.168,.14,dark)
 B(bus,0,2.08,side*3.079,.055,1.09,.06,black)
 tube(bus,[side*1.02,2.54,-3],[side*1.36,2.51,-3.06],.025,dark)
 B(bus,side*1.36,2.35,-3.08,.175,.33,.094,dark)
}

patch(bus,'IIT Bombay',0,2.43,3.125,1.66,.289,'#173e32','#fff1c9')
patch(bus,'Tum-Tum',0,1.109,3.151,1.46,.28,'#ac3027','#fff1c9')
