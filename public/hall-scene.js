import {district} from './vista.js'
// Sport-specific observations and confidence notes live in facilities.js.
// All fittings here are original, in metres. The photos are references only.
import {PI,cos,sin,T} from './geo.js'
import {plan} from './h2-layout.js'
const paper=0xf8f8e8,steel=0x35454b,ash=0x9da299,red=0xb63732,blue=0x24518b,wood=0xbb8561,green=0x307457
const centred=(n,d)=>Array.from({length:n},(_,i)=>(i-(n-1)*.5)*d)
export function hallScene(k,f){
 const {w,d,id}=f,W=w/2,D=d/2,{b,post,shade,rod,tile,label,tube,softBox}=k
 const vault=['basketball','volleyball'].includes(id),field=id==='athletics'||id==='football6'
 const height=field?0:vault?7:['badminton','nets','indian','indoor-turf'].includes(id)?9:id==='squash'||id==='climb'?6:4.8
 const netting=(x,z,width,high,bottom=0,along=false)=>{
  const p=(u,h)=>along?[x,h,z+u]:[x+u,h,z]
  const count=Math.ceil(width/.18)
  for(let i=0;i<=count;i++){
   const u=width*(i/count-.5)
   rod(p(u,bottom),p(u,high),.008,steel)
  }
  for(let h=bottom;h<high;h+=.177)rod(p(-width/2,h),p(width/2,h),.009,steel)
  rod(p(-width/2,high),p(width/2,high),.028,paper)
 }
 const walls=[],spots=[],actors=[],balls=[],sphere=new T.SphereGeometry(.5,14,9)
 const stop=(x,z,width,depth)=>walls.push([x-width/2-.26,z-depth/2-.26,x+width/2+.26,z+depth/2+.26])
 const point=(name,x,z,angle=0,pitch=-.12)=>spots.push({name,p:[x,z,0,angle,pitch]})
 const ball=(x,y,z,r,tint)=>k.put(sphere,'lime',x,y,z,2*r,2*r,2*r,tint)
 const line=(x,z,width,depth,tint=paper,y=.027)=>b(x,y,z,width,.006,depth,tint)
 const stripe=(x1,z1,x2,z2,tint=paper,width=.06,y=.039)=>b((x1+x2)/2,y,(z1+z2)/2,Math.hypot(x1-x2,z1-z2),.009,width,tint,-Math.atan2(z2-z1,x2-x1))
 const arc=(x,z,r,from=0,to=2*PI,color=paper,y=.048)=>{
  for(let i=0;i<46;i++){
   const a=from+(to-from)*i/46,c=a+(to-from)/46
   stripe(x+cos(a)*r,z+sin(a)*r,x+cos(c)*r,z+sin(c)*r,color,.062,y)
  }
 }
 function box(x,z,a,c,color,thin=.054){
  for(const s of [-1,1]){line(x+s*a/2,z,thin,c,color);line(x,z+s*c/2,a,thin,color)}
 }
 const seats=(x,z,n)=>{
  for(const u of centred(n,1.4)){
   b(x+u,.419,z,1.38,.083,.48,wood)
   for(const t of [-.48,.48])b(x+u+t,0,z,.075,.42,.33,steel)
  }
  stop(x,z,n*1.4,.51)
 }
 const floor={tt:0xb73f48,basketball:0x448060,volleyball:0x16867f,badminton:0x237b5b,nets:0x397564,squash:0xe8be8b,'indoor-turf':0x697e44,indian:0x13877d,climb:0xa7a39d}
 if(field){
  k.field(0,0,0,426,426,0x758d4e)
  district(k,W,D)
  for(let j=0;j<12;j++)b(0,-.035,-D+(j+.5)*d/12,w,.041,d/12,j%2?0x628446:0x718d4e)
 }else{
  if(floor[id])b(0,-.14,0,w,.14,d,floor[id])
  else tile(0,-.14,0,w,.14,d,0xb6ad98)
  // A/C hall curtains and coloured wall pads are distinct from the SAC glazing.
  const dark=id==='badminton',pad=dark?0x125947:id==='tt'?0x254789:vault?0x5c7974:0xeae2cc
  for(const s of [-1,1]){
   b(W*s,0,0,.22,height,d,pad);b(0,0,D*s,w,height,.22,pad)
   b((W-.14)*s,0,0,.08,.164,d,steel);b(0,0,(D-.14)*s,w,.164,.08,steel)
   if(!['badminton','tt','squash','climb'].includes(id)){
    const n=Math.floor(d/3.04)
    for(const z of centred(n,3)){
     b(s*(W-.13),1.23,z,.06,height-1.86,2.61,0xa8bfca)
     for(const j of [-1,1])b(s*(W-.19),1.2,z+1.31*j,.104,height-1.74,.112,steel)
     b(s*(W-.167),1.23,z,.09,height-1.9,.058,steel)
     for(let v=1.25;v<height-.36;v+=.86)b(s*(W-.19),v,z,.082,.063,2.64,steel)
    }
   }
   if(dark)for(let i=0;i<w*3;i++)b(-W+i/3,0,(D-.14)*s,.189,height,.18,0x276c56)
  }
  if(vault){
   // Translucent end screens, ribbed arches and a line of louvers above
   // the opaque base wall, as visible in the Gymkhana photographs.
   for(const s of [-1,1]){
    for(let i=-18;i<=18;i++){
     const h=height+7.12*Math.sqrt(1-(i/19)**2)
     b(i,2.41,s*(D-.19),.956,h-2.71,.06,0xabbcc0)
     b(i+.46,2.37,s*(D-.265),.073,h-2.79,.09,steel)
    }
    for(let i=0;i<13;i++)b(0,2.39+i*.31,s*(D-.33),w-.33,.064,.054,steel)
    for(let i=-3;i<=3;i++)b(i*5.88,0,s*(D-.34),.285,height,.35,steel)
   }
   const level=a=>height+Math.sin(a)*7.26
   for(let j=0;j<36;j++){
    const a=j*PI/36,c=a+PI/36,x=W*cos(a),X=W*cos(c),y=level(a),Y=level(c)
    b((x+X)/2,(y+Y)/2,0,Math.hypot(X-x,Y-y)+.08,.13,d,0xc0bdb1,0,0,Math.atan2(Y-y,X-x))
    b(x,y-.18,0,.1,.215,d,steel)
    for(const s of [-1,1])b((x+X)/2,height-.14,s*(D-.05),x-X+.06,(y+Y)/2-height+.18,.16,0x8e9c99)
    for(const z of centred(7,(d-.55)/6)){
     const u=[x,y-.21,z],v=[X,Y-.21,z],m=[X,Y-.82,z]
     rod(u,v,.085,steel);rod(u,m,.045,steel);rod([x,y-.82,z],m,.084,steel)
    }
   }
  }else b(0,height,0,w,.24,d,dark?0x202731:0xd6d3c3)
  for(const z of centred(Math.ceil(d/4),3.75)){
   if(!vault)b(0,height-.32,z,w,.33,.17,dark?steel:ash)
   for(const x of centred(Math.floor(w/4),4)){
    const y=height+(vault?7.26*Math.sqrt(1-(x/W)**2)-1.34:-.42)
    tube(x,y,z,dark?1.39:2.12)
   }
  }
  label(0,height-.96,-D+.57,Math.min(w*.48,5.2),.74,0,f.name)
 }
 const practice=(x,z,d,y,peak,c,r)=>{
  actors.push([x,z-d,PI],[x,z+d,0])
  balls.push({x,z,d,y,peak,c,r})
 }
 if(['badminton','volleyball'].includes(id)){
  const v=id==='volleyball',xs=v?centred(3,12):centred(7,8.52),l=v?9:6.7,a=v?4.5:3.05,high=v?2.43:1.55
  for(const [i,x] of xs.entries()){
   line(x,0,a*2,l*2,v?0xd56d48:0x368769,.012)
   box(x,0,2*a,2*l);line(x,0,2*a,.059)
   for(const s of [-1,1]){
    line(x,s*(v?3:1.98),a*2,.046)
    if(!v){
     line(x+s*2.59,0,.045,l*2);line(x,s*5.94,2*a,.044)
     line(x,s*4.34,.04,4.72)
    }
    post(x+s*(a+.23),0,0,.063,high+.24,blue)
    post(x+s*(a+.23),0,0,.13,1.01,blue)
   }
   netting(x,0,2*a+.46,high,v?1.44:.8)
   stop(x,0,2*a+.7,.17)
   if(i%2===0||!v&&i===3)practice(x+.62,0,l*.71,1.5,v?2.84:2.36,paper,v?.115:.066)
   point('Court '+(i+1),x-.82,l+.63,.09,.014)
  }
  if(!v){
   for(let j=0;j<5;j++)b(0,0,-D+.68+j*.549,w-1,(5-j)*.41,.557,j%2?0xb26837:0x934d32)
   stop(0,-D+1.7,w-1,3.4)
  }
 }else if(id==='basketball'){
  for(const [j,x] of [-9,9].entries()){
   box(x,0,15,28);line(x,0,15,.058);arc(x,0,1.8)
   for(const s of [-1,1]){
    line(x,11.1*s,4.88,5.8,0xa52e34,.013);box(x,s*11.1,4.88,5.8)
    arc(x,s*8.2,1.8);arc(x,s*12.42,6.74,s>0?PI:0,s>0?2*PI:PI)
    for(const u of [-6.74,6.74])line(x+u,s*13.21,.055,1.58)
    b(x,0,s*15.21,.373,3.24,.39,steel);stop(x,s*15.21,.5,.58)
    rod([x,2.37,s*15.21],[x,3.42,s*12.83],.072,steel)
    b(x,2.86,s*12.85,1.83,1.084,.084,paper)
    b(x,3.04,s*12.79,.68,.479,.048,red);b(x,3.08,s*12.74,.57,.379,.049,paper)
    const p=(i,y,r)=>[x+r*cos(i*PI/10),y,s*12.48+r*sin(i*PI/10)]
    for(let i=0;i<20;i++){
     rod(p(i,3.05,.23),p(i+1,3.05,.23),.02,0xf56a22)
     for(const j of [-3,3])rod(p(i,3.05,.226),p(i+j,2.69,.131),.005,paper)
    }
   }
   practice(x+2,0,6.17,1.36,1.2,0xc65b23,.123)
   point('Key '+(j+1),x,-7.1,0,.207)
  }
  for(const s of [-1,1]){
   const x=s*16
   for(let l=0;l<3;l++)for(const u of [-.54,-.18,.18,.54])ball(x+u,.252+l*.3,-16,.143,0xd96626)
   for(const z of [-16.19,-15.81])for(const y of [.1,.52,.87])b(x,y,z,1.69,.031,.031,steel)
   stop(x,-16,1.72,.43)
  }
 }else if(id==='squash'){
  for(let i=0;i<d*5;i++)line(0,-D+i*.2,w,.009,0xb88d68,.01)
  const glass=new T.MeshLambertMaterial({color:0x91bbba,transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide})
  const panel=new T.PlaneGeometry()
  for(const [i,x] of centred(3,7.23).entries()){
   b(x,0,-6.58,6.52,5.57,.13,paper)
   stop(x,-6.58,6.55,.16)
   for(const y of [.48,1.78,4.57])b(x,y,-6.498,6.42,.054,.026,red)
   line(x,-1.06,6.41,.052,red);line(x,1.05,.055,4.23,red)
   for(const s of [-1,1]){
    const a=x+3.24*s
    b(a,0,-1.66,.127,5.51,9.82,paper)
    stop(a,-1.66,.127,9.82)
    rod([a-s*.069,4.59,-6.52],[a-s*.069,2.13,3.17],.036,red)
    box(x+s*2.4,-.263,1.6,1.6,red)
    k.put(panel,glass,x+s*1.96,1.082,3.25,2.54,2.16,1,paper)
    b(x+s*1.96,2.124,3.25,2.54,.049,.045,red)
    stop(x+s*1.96,3.25,2.54,.04)
   }
   point('Court '+(i+1),x,2.39,0,.038)
  }
  seats(6.12,7.34,4)
 }else if(id==='tt'){
  let i=0
  for(const z of [4.64,-4.64])for(const x of centred(4,6.5)){
   b(x,.708,z,1.525,.052,2.74,0x286e9a)
   b(x,.764,z,.021,.01,2.74,paper)
   b(x,.76,z,1.76,.153,.016,steel);b(x,.909,z,1.8,.012,.019,paper)
   for(const s of [-1,1]){
    b(x+s*.749,.763,z,.02,.01,2.74,paper);b(x,.764,z+s*1.36,1.53,.01,.018,paper)
    for(const j of [-1,1])b(x+s*.625,0,z+j*1.03,.059,.716,.059,steel)
   }
   stop(x,z,1.55,2.76)
   if(i%3===0)practice(x+.21,z,2.16,.94,.267,paper,.029)
   point('Table '+(++i),x-.47,z+3.31,.125,-.197)
  }
 }else if(id==='nets'){
  for(const x of centred(5,4.43)){
   netting(x,0,29,5,0,true);stop(x,0,.066,29)
   for(const z of [-14.5,0,14.5])post(x,0,z,.044,5.16,steel)
  }
  for(const [i,x] of centred(4,4.43).entries()){
   line(x,0,3.04,23.21,0xbd9d72,.017)
   for(const s of [-1,1]){
    line(x,s*8.84,3.05,.077);line(x,s*10.06,2.64,.071)
    for(const u of [-.103,0,.103])post(x+u,.03,10.06*s,.021,.724,paper)
    b(x,.761,10.06*s,.264,.034,.053,paper)
    stop(x,10.06*s,.26,.088)
   }
   point('Pitch '+(i+1),x+.53,8.1,-.025,-.08)
  }
 }else if(id==='football6'||id==='indoor-turf'){
  const a=W-3,l=D-4
  box(0,0,a*2,l*2);line(0,0,a*2,.068);arc(0,0,3.36)
  for(const s of [-1,1]){
   for(const x of [-2,2])post(x,0,s*l,.061,2.21,paper)
   b(0,2.16,s*l,4,.105,.09,paper)
   netting(0,s*(l+1.1),4,2.18);stop(0,s*(l+.57),4,1.32)
   box(0,s*(l-2.7),11,5.4)
   if(id==='football6'){
    netting(0,s*(D-.1),w,4.69);netting(s*(W-.1),0,d,4.69,0,true)
    for(let j=0;j<=8;j++)post(s*W,0,-D+d*j/8,.072,4.75,steel)
   }else for(let j=0;j<5;j++)ball(s*7,.356,j*1.49,.35,0x888f97)
  }
  practice(3,0,6,.134,.53,paper,.121)
  point('Centre circle',0,2.6);point('Goal line',3.43,-l+2,-.89)
 }else if(id==='indian'){
  line(-6.8,0,14,27,0x197773,.012);box(-6.8,0,14,27)
  for(const x of [-7,-6.6])line(x,0,.03,23.5)
  for(const z of centred(8,2.56))box(-6.8,z,14,.35)
  for(const s of [-1,1]){post(-6.8,0,s*11.75,.054,1.24,paper);stop(-6.8,s*11.75,.1,.1)}
  line(8,0,10,13,0x4a6fb0,.012);box(8,0,10,13)
  for(const v of [0,3.75,-3.75,4.75,-4.75])line(8,v,10,.04)
  for(const s of [-1,1])line(8+s*4,0,.05,13)
  rod([7,.078,-15],[7,.078,-8],.043,wood)
  point('Kho-kho',-5,10.6,-.128);point('Kabaddi',8,7.84);point('Tug of war',7,-7,0,-.29)
 }else buildTraining(k,f,{stop,point,ball,box,line,arc,seats,actors})
 // Clear lanes are cut into non-overlapping horizontal slabs. World.route
 // checks common edges and can take the player around tables, nets and racks.
 const world=plan([],add=>{
  const zs=[...new Set([-D+.57,D-.57,...walls.flatMap(r=>[r[1],r[3]]).filter(z=>Math.abs(z)<D-.57)])].sort((a,b)=>a-b)
  for(let j=1;j<zs.length;j++){
   const z=zs[j-1],v=zs[j]
   let x=-W+.56
   for(const [a,,c] of walls.filter(p=>p[1]<v&&p[3]>z).sort((a,b)=>a[0]-b[0])){
    if(x<a)add(x,z,a,v,0,'Floor')
    x=Math.max(c,x)
   }
   if(x<W-.56)add(x,z,W-.56,v,0,'Floor')
  }
 })
 const start=[0,D-1.09,0,0,-.06]
 return {spots,world,actors,balls,start}
}
function buildTraining(k,f,{stop,point,ball,box,line,arc,seats,actors}){
 const {b,post,shade,rod,softBox,label}=k,{id,w,d}=f,W=w*.5,D=d*.5
 const pad=0x355056
 if(id==='athletics'){
  b(-15,0,-8,3.8,.055,9,0xd7ae7c);box(-15,-8,3.92,9.16)
  line(-15,7,1.5,21,red);line(-15,-1,1.47,.2)
  for(let i=0;i<10;i++)line(-12.82,-4.46-i*.75,.42,.091,paper)
  softBox(8,.008,-10,6,.77,4,blue);stop(8,-10,6,4)
  for(let x of [5.8,10.2])post(x,0,-7.65,.055,2.18,ash)
  rod([5.75,1.57,-7.65],[10.25,1.57,-7.65],.025,red)
  arc(-5,9,1.067);arc(-5,9,1.11,PI,2*PI)
  for(const s of [-1,1])rod([-5,.06,9],[-5+s*6,.06,-9],.031,paper)
  for(let i=0;i<4;i++)ball(-3+i*.26,.1,9,.09,steel)
  for(let i=0;i<5;i++)rod([13+i*.12,.11,9],[13.3+i*.1,.11,6.61],.026,i%2?red:blue)
  for(const s of [-1,1])line(10+s*2,12,.1,15)
  arc(10,10,6,-1.91,-1.23)
  actors.push([-18.21,-4.16,1.63],[-18.96,-5.12,1.96],[13.17,-6,-.92],[14.1,10,-1.9])
  point('Long jump',-15,4,0,-.146);point('High jump',7.6,-2);point('Shot put',-4.85,11,0,-.42);point('Javelin',10,13,.21)
 }else if(id==='climb'){
  for(let i=-4;i<=4;i++){
   const x=i*1.84
   b(x,0,-5.8,1.827,5.45,.28,i%2?0xc29c71:0xb48660)
   for(let j=0;j<10;j++){
    const u=x+.6*sin(i*2+j*5),height=.47+j*.493
    softBox(u,height,-5.6,.26+.11*cos(j),.15,.229,[red,green,blue,0xf6bc42,0x654876][(j+9+i)%5],i)
    ball(u,height+.074,-5.477,.024,steel)
   }
   softBox(x,0,-4.57,1.83,.32,2.63,pad)
  }
  stop(0,-4.9,17.91,3.46)
  point('Wall',0,-.16,0,.18);point('Crash mats',-5,-1.77,1.03,-.25)
 }else if(id==='yoga'){
  for(const x of centred(6,2.72))for(const z of centred(4,3.36)){
   b(x,0,z,.74,.033,1.86,(x*z>0)?0x405a8b:0x477a7a)
   for(const u of [-.177,.177])b(x+u,.035,z-.74,.226,.098,.138,wood)
   rod([x-.27,.128,z+.83],[x+.27,.128,z+.83],.102,0x8782b1)
  }
  for(let i=0;i<8;i++)post(-8+i*.28,0,-8,.117,.78,i%2?blue:green)
  point('Mat rows',-1.4,3.13,.33,-.33);point('Front row',3,-6.95,-2.75,-.18)
 }else if(id==='games'){
  for(const [x,len] of [[-4,3.66],[4,2.54]]){
   b(x,.55,-3,len+.24,.25,len*.5+.24,wood)
   b(x,.804,-3,len,.036,len*.5,0x1f7656)
   for(const i of [-1,1])for(const j of [-1,1]){
    b(x+i*(len/2-.24),0,-3+j*(len*.25-.23),.17,.59,.17,wood)
    post(x+i*len/2,.816,-3+j*len*.25,.085,.044,steel)
   }
   for(let i=0;i<5;i++)for(let j=0;j<=i;j++)ball(x+.36+i*.061,.874,-3+(j-i*.5)*.067,.033,i%2?red:0xeac952)
   ball(x-.63,.874,-3.054,.033,paper)
   rod([x-1,.87,-3.36],[x+.35,.87,-3.55],.018,wood)
   point(x<0?'Snooker':'Pool',x,-.31,0,-.306)
   stop(x,-3,len+.25,len*.5+.23)
  }
  for(const x of [-5,0,5]){
   const a=x===0?1.36:1
   b(x,.684,2,a,.079,1,wood)
   for(const i of [-1,1])for(const j of [-1,1])b(x+i*.41,0,2+j*.41,.05,.69,.05,steel)
   if(x<0)for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const u=x-.333+i*.095,v=1.667+j*.095
    b(u,.768,v,.095,.02,.095,(i+j)%2?wood:paper)
    if(j<2||j>=6){
     post(u,.794,v,.027,.072,j>5?steel:paper);ball(u,.876,v,.03,j>5?steel:paper)
    }
   }
   if(!x)for(let i=-3;i<=3;i++){
    b(i*.174,.845,2,.023,.023,1.32,ash)
    for(const z of [-.255,0,.255])b(i*.174,.77,z+2,.042,.177,.089,i%2?blue:red)
   }
   if(x>0){
    b(x,.768,2,.89,.018,.89,0xf6d293)
    for(let i=0;i<12;i++)post(x+.097*cos(i*PI/6),.788,2+.097*sin(i*PI/6),.021,.015,i%2?steel:paper)
    for(const s of [-1,1])for(const j of [-1,1])post(x+s*.389,.79,2+j*.389,.034,.01,steel)
   }
   stop(x,2,a,1)
   point(x<0?'Chess':x?'Carrom':'Foosball',x,3.36,0,-.477)
  }
  seats(-7,6.86,3);actors.push([-7,6.86,0,'sit'])
 }else{
  // Pool gym lists a multi-station, dumbbells and free rods. Keep
  // competition platforms in the lifting hall. SAC arrangements inferred.
  const weights=id==='weights',pool=id==='pool-gym',old=id==='old-gym'
  for(const x of centred(weights?4:pool?0:old?1:2,4.15)){
   const z=-D+3.66
   b(x,.002,z,3.51,.069,2.95,pad)
   if(weights)b(x,.074,z,1.32,.036,2.91,wood)
   else{
    softBox(x,.53,z+.2,.45,.112,1.54,pad)
    for(const v of [-.42,.81])b(x,0,z+v,.097,.53,.12,steel)
   }
   for(const s of [-1,1]){
    b(x+s*.65,.08,z-.58,.094,1.86,.108,steel)
    b(x+s*.65,.07,z-.58,.187,.15,1.19,steel)
    for(let i=0;i<5;i++)b(x+s*.65,.6+i*.266,z-.49,.089,.056,.188,ash)
   }
   for(const y of weights?[.341,1.441]:[1.441]){
    const v=y>1?z-.44:z+.53
    rod([x-1.17,y,v],[x+1.17,y,v],.025,ash)
    for(const s of [-1,1])for(let i=0;i<3;i++){
     const u=x+s*(.81+i*.07)
     rod([u,y,v],[u+s*.074,y,v],.236-i*.011,[red,blue,0xe5b843][i])
    }
   }
   stop(x,z,2.66,2)
  }
  for(const s of [-1,1]){
   const x=(W-2.06)*s
   b(x,0,1.22,.92,.165,2.14,steel)
   b(x,0,.37,.28,2.23,.28,steel)
   for(let i=0;i<12;i++)b(x,.227+.071*i,.56,.455,.061,.276,ash)
   b(x,2.12,1.08,.15,.112,1.62,steel)
   rod([x-.717,1.973,1.69],[x+.717,1.973,1.69],.042,pad)
   post(x,0,1.81,.058,.5,steel)
   softBox(x,.471,1.81,.44,.16,.58,0x28282c)
   stop(x,1.18,1.55,2.57)
  }
  if(pool){
   const z=-D+3.13
   for(const s of [-1,1]){
    b(s*.81,0,z,.26,2.23,.22,pad)
    b(s*.81,0,z+.46,.22,.16,1.81,steel)
    b(s*.81,.273,z+.21,.44,1.16,.16,ash)
    softBox(s*.81,.49,z+1.12,.54,.13,.62,pad)
    post(s*.81,0,z+1.12,.075,.49,steel)
    b(s*.81,2.15,z+.66,.107,.09,1.31,ash)
    rod([s*.81,2.2,z+1.25],[s*.81,1.69,z+1.25],.022,steel)
    rod([s*.81-.48,1.69,z+1.25],[s*.81+.48,1.69,z+1.25],.041,pad)
   }
   b(0,2.16,z,1.75,.16,.28,ash)
   stop(0,z+.52,3,2.06)
   for(let j=0;j<4;j++)rod([-W+.86,.45+j*.221,-4.03],[-W+3.12,.45+j*.221,-4.03],.028,ash)
   for(const u of [-W+1.2,-W+2.78])b(u,0,-4.13,.105,1.26,.19,pad)
   stop(-W+2,-4.08,2.35,.32)
  }
  if(!weights){
   seats(-3.85,D-2.13,2)
   actors.push([-3.86,D-2.13,0,'sit'])
  }
  actors.push([-W+2.08,2.76,0])
  for(let i=0;i<6;i++){
   const x=2.64+.439*i,z=D-1.43
   const y=.84
   b(x,.674,z,.443,.065,.54,steel)
   b(x,.017,z,.063,.67,.19,ash)
   rod([x,y,z-.23],[x,y,z+.23],.022,paper)
   for(let j of [-1,1])rod([x,y,z+.12*j],[x,y,z+.23*j],.098,steel)
  }
  stop(3.71,D-1.43,2.79,.56)
  if(old)point('Machines',W-4.65,3.84,.82,-.105)
  if(id==='new-gym')point('Free weights',2.81,D-4.31,2.81,-.32)
  point(weights?'Platforms':pool?'Multi-station':'Bench press',pool?-.92:old?-.42:-1.87,-D+7.21,.06,-.17)
  if(!old)point('Machines',W-4,3.25,.84,-.144)
  if(id!=='new-gym')point('Free weights',3.52,D-3.29,PI,-.366)
 }
}
