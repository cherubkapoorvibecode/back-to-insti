import {hands} from './passing.js'
import {hood} from './canopy-auto.js'
// Original low-poly figures, measured in metres, local forward -Z.
// Batch body parts by shape. Actor transforms do not touch scene randomness.
import {T,PI,TAU,cos,sin,clamp,mix,canvas,texture} from './geo.js'
const up=new T.Vector3(0,1,0),p=new T.Vector3(),q=new T.Vector3(),v=new T.Vector3()
const M=new T.Matrix4(),world=new T.Matrix4(),pose=new T.Quaternion(),rot=new T.Euler(),tint=new T.Color()
function form(rings,n=12){
 const vs=[],idx=[]
 for(let [y,w,d,z=0] of rings)for(let i=0;i<n;i++)vs.push(w*cos(TAU*i/n),y,z+d*sin(TAU*i/n))
 for(let k=0;k<rings.length-1;k++)for(let i=0;i<n;i++){
  const a=k*n+i,b=k*n+(i+1)%n
  idx.push(a,a+n,b,b,a+n,b+n)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals()
 return g
}
const dark=0x232627,ink=0x1f1a19,white=0xeee9db
const tops=[0x2a5669,0x96452c,0xddd6be,0x2b394d,0x3a756a,0xd4a145,0x942f45,0x657fa5,0x294039,0xe8ebde,0x4a4768,0xd17759,0x267c86,0x334260,0x333536]
const jeans=[0x384755,0x33313a,0x2c3549,0x887456,0x222627,0x495f70]
const bags=[0x253037,0x5f3436,0x2f403d,0x253750,0x41444b,0x955431]
const skin=[0xb8754c,0x955c3b,0xc4865a,0xa06341,0xbb8059,0x874d32,0xd2966c]
const hair=[0x201913,0x30231b,0x181617,0x28211e]
export function troupe(scene){
 const pools=[],basic=new T.MeshLambertMaterial({side:T.DoubleSide})
 function pool(geometry,max=1800,mat=basic){
  const m=new T.InstancedMesh(geometry,mat,max)
  m.count=0;m.receiveShadow=true;m.frustumCulled=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(m);pools.push(m)
  return m
 }
 const ball=pool(new T.SphereGeometry(1,9,7),2700),cube=pool(new T.BoxGeometry(1,1,1)),rod=pool(new T.CylinderGeometry(.89,1,1,8),2600)
 const barrel=pool(new T.CylinderGeometry(1,1,1,14),650)
 const shirt=pool(form([[-.06,0,0],[-.052,.18,.116],[.034,.176,.115],[.20,.149,.103],[.32,.182,.117],[.418,.212,.112],[.466,.173,.085],[.514,.074,.073],[.514,0,0]]),180)
 const face=pool(form([[-.128,0,0,-.054],[-.111,.059,.073,-.036],[-.045,.092,.102,-.012],[.03,.093,.113],[.086,.079,.098],[.119,0,0]]),180)
 const pack=pool(form([[-.223,0,0],[-.21,.139,.079],[-.16,.162,.114],[.135,.152,.102],[.196,.107,.074],[.219,0,0]]),180)
 const wheel=pool(new T.TorusGeometry(.322,.024,6,24).rotateY(PI/2),160)
 const rim=pool(new T.TorusGeometry(.293,.012,5,24).rotateY(PI/2),160)
 const rubber=pool(new T.TorusGeometry(.175,.071,7,22).rotateY(PI/2),130)
 const c=canvas(96),g=c.createRadialGradient(48,48,2,48,48,48)
 g.addColorStop(0,'#1c140fec');g.addColorStop(.46,'#17130884');g.addColorStop(1,'#2b160d00')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 const shadow=pool(new T.PlaneGeometry(1,1).rotateX(-PI/2),550,new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,opacity:.81}))
 const glass=pool(new T.BoxGeometry(),60,new T.MeshPhongMaterial({color:0x9cbdc8,specular:0xdddddd,shininess:40,transparent:true,opacity:.46,depthWrite:false}))
 const colors=new Map()
 function put(m,color,w,h,d){
  if(m.count>=m.instanceMatrix.count)throw Error('Actor limit')
  M.compose(p,pose,v.set(w,h,d)).premultiply(world)
  if(!colors.has(color))colors.set(color,tint.set(color).clone())
  m.setMatrixAt(m.count,M);m.setColorAt(m.count++,colors.get(color))
 }
 function root(x,y,z,heading,size=1,pitch=0,lean=0){
  world.compose(p.set(x,y,z),pose.setFromEuler(rot.set(pitch,-heading,lean,'YXZ')),v.set(size,size,size))
 }
 function part(m,x,y,z,w,h,d,col,rx=0,ry=0,rz=0){
  p.set(x,y,z);pose.setFromEuler(rot.set(rx,ry,rz,'YXZ'));put(m,col,w,h,d)
 }
 const E=(...args)=>part(ball,...args),B=(...args)=>part(cube,...args),D=(...args)=>part(barrel,...args)
 function line(a,b,r,col){
  p.fromArray(a);q.fromArray(b);q.sub(p)
  const len=q.length()
  p.addScaledVector(q,.5);pose.setFromUnitVectors(up,q.normalize());put(rod,col,r,len,r)
 }
 const shade=(x,z,w,d,h=.043)=>part(shadow,x,h,z,w,1,d,white)
 function head(id,x,y,z,color,turn,tilt,near){
  const fin=hair[(id*3)%4],long=id%5===1||id%5===3
  const old=world.clone()
  world.multiply(M.makeRotationFromEuler(rot.set(tilt,turn,0,'YXZ')).setPosition(x,y,z))
  part(face,0,0,0,1,1,1,color)
  E(0,.076,.011,.109,.087,.128,fin)
  E(0,.023,.061,.107,.111,.079,fin)
  if(long){
   E(0,-.018,.099,.115,.153,.069,fin)
   if(id%3===2)E(0,.071,.158,.076,.065,.078,fin)
   else E(.013,-.131,.158,.066,.174,.061,fin,-.22)
  }else if(id%3)E(.015,.099,-.052,.102,.055,.08,fin,0,0,.19)
  if(near){
   for(const i of [-1,1]){
    E(i*.094,-.017,.002,.015,.029,.024,color)
    E(i*.038,-.003,-.103,.012,.006,.006,ink)
    E(i*.04,.016,-.103,.021,.005,.005,fin)
    if(id%4===2)B(i*.043,-.002,-.108,.071,.039,.011,0x302d2c)
   }
   E(0,-.032,-.111,.016,.025,.016,color)
   E(0,-.069,-.102,.022,.0035,.008,0x723e30)
   if(!long&&id%4===0)E(0,-.096,-.036,.069,.036,.077,fin)
  }
  world.copy(old)
 }
 function cycle(id,t,roll,near){
  const paint=[0x216463,0xa5412c,0x264162,0x343739,0x6d4632][id%5],steel=0xbac2c0
  shade(0,0,.64,2.18)
  for(const s of [-1,1]){
   let z=s*.549
   part(wheel,0,.346,z,1,1,1,0x1f1e20)
   part(rim,0,.346,z,1,1,1,steel)
   if(near){
    for(let i=0;i<10;i++){
     let a=roll+i*PI/10,l=.294*cos(a),h=.294*sin(a)
     line([.016,.346+h,z+l],[-.016,.346-h,z-l],.0038,0x909897)
    }
    D(0,.346,z,.031,.129,.031,steel,0,0,PI/2)
   }
   line([.045*s,.346,.549],[0,.81,.131],.017,paint)
   line([.045*s,.346,.549],[0,.327,0],.014,paint)
   line([.045*s,.346,-.549],[0,.825,-.434],.02,paint)
   const a=t+(s===1?PI:0)
   line([s*.091,.336,0],[s*.091,.336-.163*sin(a),.163*cos(a)],.016,steel)
   B(s*.125,.336-.163*sin(a),.163*cos(a),.111,.02,.081,dark)
  }
  line([0,.327,0],[0,.913,.17],.022,paint)
  line([0,.327,0],[0,.758,-.46],.03,paint)
  line([0,.81,.138],[0,id%2?.855:.61,-.432],.022,paint)
  line([0,.702,-.469],[0,1.002,-.379],.021,steel)
  line([-.287,1.002,-.379],[.287,1.002,-.379],.019,dark)
  E(0,.902,.166,.114,.038,.166,ink)
  if(near){
   D(.069,.336,0,.093,.016,.093,0x626966,0,0,PI/2)
   for(let i of [-1,1])line([.07,.34+i*.092,0],[.07,.34+i*.045,.549],.004,ink)
  }
 }
 function human(id,kind,t,travel,range,talk=0,drill=null){
  const seated=kind==='sit',cycling=kind==='bike',running=kind==='run',athlete=running||kind==='sport',walking=kind==='walk'||running
  const play=drill?.game,touch=drill?.reach||0,beatStep=t*3.36+(id%5)*.11
  const dance=kind==='perform'
  const near=range<23,close=range<12
  const color=skin[(id*5)%7],top=athlete?(play==='cricket'||play==='bat'?0xf5efdc:[0x22658a,0xdd5830,0x173560,0xedb742][id%4]):tops[(id*11)%tops.length],legs=athlete?0x202e48:jeans[(id*5+1)%6],bag=bags[(id*7+2)%6]
  let beat=t*(1.25+(id%3)*.1)+id*29
  const phase=cycling?id-travel*TAU/4.65:travel*TAU/(running?2.29:1.468)
  const slim=id%5===1||id%5===3
  const hoops=play==='basketball'
  const height=hoops?.89-.074*drill.ready+.031*touch:cycling?.984:seated?.512:running?.888-.068*cos(phase*2):.924+(walking?-.024*cos(phase*2):.004*sin(beat))
  const lean=play==='hockey'?.37:play==='bat'?.26:running?.17:cycling?.42:seated?.12+.063*cos(beat):.034
  const sway=dance?.061*sin(beatStep):walking?-.024*sin(phase):.012*sin(beat)
  const baseZ=cycling?.15:0
  const hip=[sway,height,baseZ],chest=[sway,height+.39*cos(lean),baseZ-.39*sin(lean)]
  if(cycling)cycle(id,phase,travel/.346,near)
  else if(!seated)shade(0,0,.95,.67)
  if(!seated)shade(-.27,-.105,1.42,.85,.04)
  const backpack=!dance&&!athlete&&!seated&&kind!=='talk'&&id%6!==2
  E(...hip,.172,.111,.113,legs)
  part(shirt,...hip,slim?.926:1.02,1,1,top,-lean,walking?-.1*cos(phase):0)
  if(slim&&id%3===0&&!cycling&&!seated)part(shirt,sway,height-.195,baseZ,1.22,.69,1.18,top)
  const neck=[sway,height+.56*cos(lean),baseZ-.56*sin(lean)]
  line(chest,neck,.069,color)
  head(id,sway,height+.649*cos(lean),neck[2]-.03,color,(talk?.34:.107)*sin(beat*.72),-lean*.24+.043*sin(beat*1.72),near)
  if(backpack){
   const pos=[sway,chest[1]-.129,chest[2]+.182]
   part(pack,...pos,1,1,1,bag,-lean)
   if(range<44){
    part(pack,pos[0],pos[1]-.072,pos[2]+.092,.88,.48,.57,bag,-lean)
    B(pos[0],pos[1]+.031,pos[2]+.112,.072,.025,.009,0xd5c6ab,-lean)
   }
  }
  for(const s of [-1,1]){
   const a=phase+(s===1?PI:0),sw=sin(a)
   let footZ=s*.065,lift=0,tip=0
   if(walking){
    // During stance the foot travels backwards at the ground speed.
    const cycle=(a/TAU)%1,f=clamp((cycle-.53)/.47,0,1)
    footZ=cycle<.53?(cycle-.265)*1.468:.389-.778*(f*f*(3-2*f))
    lift=.135*sin(PI*f);tip=-.46*sin(PI*f)*sin(PI*f)
   }
   if(running){
    const f=(a/TAU)%1,step=clamp((f-.345)/.655,0,1)
    footZ=f<.345?(f-.1725)*2.29:.395-.79*step*step*(3-2*step)
    lift=.372*sin(PI*step)**2;tip=-.84*sin(PI*step)
   }
   if(cycling){lift=.329-.163*sw;footZ=.163*cos(a)+.032}
   if(dance){lift=.068*Math.max(0,s*sin(beatStep));footZ=.17*s*cos(beatStep)}
   if(play==='football'&&s===1){lift=.08*touch;footZ-=.39*touch}
   if(hoops)footZ=s*(.099+.024*touch)
   if(seated)footZ=-.454+.03*s
   let x=s*(cycling?.125:hoops?.157:.098)+.55*sway,y=.104+lift
   let dz=baseZ-footZ,dy=height-y
   const segment=seated?.442:cycling?.448:walking?.431:.414
   const k=Math.sqrt(Math.max(.00001,segment**2-(dy*dy+dz*dz)*.25))/Math.max(.01,Math.hypot(dy,dz))
   let knee=[x*1.078,height-dy*.5+k*dz,baseZ-dz*.5-k*dy],ankle=[x,y,footZ]
   line(knee,[x,height,baseZ],.092,legs);line(ankle,knee,.074,athlete?color:legs)
   E(...knee,.077,.091,.081,athlete?color:legs)
   E(x,y-.042,footZ-.051,.065,.051,.137,id%3===0?0xe6ded0:0x322e2c,tip)
   if(near)B(x,y-.077,footZ-.049,.117,.027,.222,0xcfc9b8,tip)
   if(!cycling&&!seated&&near)shade(x,footZ,.31,.456,.049)
   const sx=sway+s*(slim?.176:.191),shoulder=[sx,chest[1]+.011,chest[2]]
   const swing=walking?.307*cos(a):.034*sin(beat),gesture=talk&&s>0?.5+.5*sin(beat*1.8):0
   let elbow=[sx+.043*s,chest[1]-.28,chest[2]+swing*.45+.021]
   let hand=[sx+.028*s,chest[1]-.54+.111*swing*swing,chest[2]-.099+swing]
   if(running){
    elbow=[sx+s*.07,chest[1]-.237,.037+.246*cos(a)]
    hand=[sx+s*.06,chest[1]-.113-.19*cos(a),-.172+.23*cos(a)]
   }
   if(cycling){elbow=[sx+.083*s,1.123,-.084];hand=[s*.24,1.01,-.379]}
   if(seated){elbow=[sx+.062*s,.765,-.074];hand=[s*.136,.857+gesture*.136,-.307+gesture*.084]}
   else if(talk){elbow[2]-=.038;hand=[sx+s*.042,chest[1]-.422+.283*gesture,chest[2]-.249-.061*gesture]}
   if(kind==='tea'&&s===1){
    const sip=Math.pow(.5+.5*cos(beat*.586),14)
    hand=[.126-.08*sip,1.093+.391*sip,-.29+.108*sip]
    elbow=[.284,.982+.199*sip,-.11-.106*sip]
    const [X,Y,Z]=hand
    D(X-.047,Y+.019,Z,.041,.083,.041,0xe3d1af)
    D(X-.047,Y+.061,Z,.034,.002,.034,0x925531)
   }
   if(dance){
    const swing=1.12+.98*sin(beatStep+s*.63)
    elbow=[sx+s*.292*sin(swing),shoulder[1]-.3*cos(swing),-.059]
    hand=[elbow[0]+s*.244*sin(swing+.6),elbow[1]-.25*cos(swing+.6),-.183]
   }
   if(hoops){
    const {height:y,forward}=hands(touch)
    hand=[s*(.127+.028*touch),y-.015,-forward+.024]
    elbow=[s*(.284-.096*touch),1.012+.293*touch,-.093-.207*touch]
   }
   if(play==='volleyball'){
    const lift=.65*touch
    elbow=[s*.26,1.055+lift*.65,-.146-.106*touch]
    hand=[s*.116,1.14+lift,-.318-.145*touch]
   }
   if(play==='hockey'||play==='bat'){
    const bat=play==='bat',a=bat?.18:.26
    hand=[a,.92+s*.083,-.356-.155*touch]
    elbow=[s*.24,1.021,-.27]
    if(s===1){
     const tip=[a+.055,.098,-.58-.21*touch]
     line([a,1.062,hand[2]+.019],tip,.021,0x573a31)
     if(bat){
      line([a+.036,.62,-.476-.178*touch],tip,.058,0xe9ba80)
      line([a+.023,.96,hand[2]],hand,.028,0x324673)
     }else line(tip,[.106,.092,tip[2]-.035],.034,0x365676)
    }
   }
   if(play==='tennis'&&s===1){
    elbow=[.373,1.064,-.118]
    hand=[.54-.2*touch,.944,-.21-.28*touch]
    const handle=[hand[0]+.134,.93,hand[2]-.235]
    line(hand,handle,.021,0x222123)
    const point=a=>[handle[0]+.091+.097*cos(a),.94+.148*sin(a),handle[2]-.167-.17*cos(a)]
    for(let j=0;j<12;j++)line(point(j*PI/6),point((j+1)*PI/6),.013,0x275468)
    if(near)for(let j=1;j<6;j++)line(point(j*PI/6),point(-j*PI/6),.004,0xe7e1c9)
   }
   const cuff=shoulder.map((n,i)=>mix(n,elbow[i],.64))
   E(...shoulder,.073,.072,.082,top)
   line(cuff,shoulder,.078,top);line(elbow,cuff,.055,color);line(hand,elbow,.05,color)
   E(...hand,.042,.064,.042,color,cycling||seated?1.31:.24)
   if(backpack&&range<37){
    line([sx*.76,chest[1]+.068,chest[2]-.03],[sx*.8,chest[1]-.239,chest[2]-.091],.022,bag)
    line([sx*.76,chest[1]+.068,chest[2]-.03],[sx*.68,chest[1]+.04,chest[2]+.123],.026,bag)
   }
  }
 }
 const roof=pool(hood(),52)
 function auto(id,range,travel){
  const yellow=[0xf9b328,0xf0a72c,0xeaa524,0xeeb12b][id%4],black=0x202124,trim=0xb7b5a7
  const near=range<38
  shade(0,0,2.76,4.15);shade(0,.29,1.86,2.67,.052)
  for(const [x,z] of [[-.549,.747],[.549,.747],[0,-.99]]){
   part(rubber,x,.249,z,1,1,1,0x141419)
   D(x,.249,z,.127,.128,.127,0x616568,0,0,PI/2)
   if(near){
    D(x,.249,z,.078,.143,.078,trim,0,0,PI/2)
    for(let j=0;j<4;j++){
     let a=j*PI*.5+travel/.249
     D(x,.249+.047*sin(a),z+.047*cos(a),.014,.155,.014,ink,0,0,PI/2)
    }
    shade(x,z,.47,.68,.053)
   }
  }
  B(0,.328,.098,1.235,.137,2.05,black)
  B(0,.646,.778,1.287,.607,.695,black)
  B(0,.95,.778,1.306,.089,.714,yellow)
  B(0,1.273,1.077,1.29,.608,.078,yellow)
  B(0,1.294,1.118,.94,.381,.039,black)
  B(0,1.301,1.141,.846,.288,.009,0x314049)
  B(0,.6,-.808,1.107,.548,.34,black)
  E(0,.7,-.971,.592,.282,.227,black)
  B(0,.924,-.95,1.124,.119,.244,yellow)
  B(0,1.039,-.94,1.116,.141,.084,black,.195)
  part(glass,0,1.295,-.909,1.06,.613,.014,0xc4e0e7,.227)
  B(0,1.573,-.865,1.124,.097,.102,yellow)
  B(0,1.593,.173,1.298,.091,1.829,yellow)
  part(roof,0,1.632,.137,1,1,1,id%3===0?0xd48337:yellow)
  B(0,1.541,.136,1.353,.037,1.976,black)
  B(0,.67,.35,1.15,.148,.41,0x594737)
  B(0,1.087,-.321,.429,.492,.241,id%2?0xd6bd91:0xc4af93)
  head(id,0,1.44,-.392,0x905535,.04,0,near)
  if(id%2)head(id+3,.344,1.327,.478,0xac7045,.31,.024,near)
  for(let s of [-1,1]){
   B(s*.634,.41,.208,.065,.091,1.706,yellow)
   B(s*.617,1.274,.916,.059,.563,.329,yellow)
   B(s*.556,.651,-.827,.072,.574,.404,black)
   line([s*.552,.964,-.991],[s*.57,1.65,-.828],.052,yellow)
   line([s*.633,.93,.605],[s*.657,1.591,.65],.032,black)
   line([s*.201,1.223,-.301],[s*.223,1.02,-.59],.058,0xd2b995)
   B(s*.506,.679,1.15,.132,.289,.05,0xb43429)
   B(s*.506,.77,1.188,.097,.067,.018,0xef9529)
   D(s*.366,.777,-1.163,.117,.044,.117,0x17191c,PI/2)
   D(s*.366,.777,-1.19,.08,.015,.08,0xece2c8,PI/2)
   if(near){
    line([s*.58,1.16,-.948],[s*.756,1.235,-.937],.017,dark)
    E(s*.76,1.256,-.943,.071,.093,.032,black)
    B(s*.5,.926,-1.09,.084,.061,.078,0xd55e24)
    B(s*.568,.461,.697,.063,.048,.73,black)
   }
  }
  B(0,.347,1.164,1.33,.081,.077,trim)
  E(0,.484,-1.07,.147,.115,.273,black)
  B(0,.51,1.16,.375,.107,.027,yellow)
  B(0,.971,-1.095,.344,.084,.039,yellow)
  if(near){
   B(0,.973,1.145,1.196,.019,.031,trim)
   for(let i of [-1,1]){
    line([i*.588,1.016,1.12],[i*.588,1.521,1.12],.009,0xbd7723)
    line([i*.475,.365,1.062],[i*.475,.365,1.191],.04,black)
   }
   for(let i=0;i<5;i++)B(0,.69+.037*i,1.132,.531,.014,.03,0x080909)
   line([-.25,1.059,-.972],[.297,1.297,-.933],.014,black)
   B(0,.854,-1.187,.149,.036,.01,trim)
  }
 }
 function cup(x,z,food){
  D(x,.797,z,.065,.011,.065,white)
  D(x,.838,z,.039,.072,.039,white)
  D(x,.875,z,.033,.003,.033,0xa2633b)
  if(food){
   D(x+.179,.801,z,.116,.018,.116,white)
   E(x+.179,.843,z,.077,.038,.07,0xcb8c40)
  }
 }
 function begin(){for(const b of pools)b.count=0}
 function finish(){
  for(const b of pools){
   b.visible=!!b.count
   if(!b.count)continue
   for(const a of [b.instanceMatrix,b.instanceColor]){
    a.clearUpdateRanges();a.addUpdateRange(0,b.count*a.itemSize);a.needsUpdate=true
   }
  }
 }
 return {begin,finish,root,human,auto,cup,B,E,line,D,shade}
}
