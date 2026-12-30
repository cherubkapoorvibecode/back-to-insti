// Local fittings from photos. All distances are estimates, not CAD surveys.
// u along the wall, v towards the viewer, h above the local foundation.
import {alt,barrier,cos,sin,PI} from './geo.js'
import {box,quad,stick} from './scene.js'
import {board} from './walks.js'

function wall(x,z,a,y){
 const p=(u,v,h)=>[x+u*cos(a)-v*sin(a),y+h,z+u*sin(a)+v*cos(a)]
 const B=(u,v,h,w,d,H,col)=>box(...p(u,v,h),w,H,d,col,a)
 const Q=(l,r,v,h,H,col,material)=>quad(p(l,v,h),p(r,v,h),p(r,v,H),p(l,v,H),col,material)
 const post=(u,v,h,H,r,col)=>stick(p(u,v,h),p(u,v,H),r,r,col,12)
 const sign=(u,v,h,w,H,...text)=>board(...p(u,v,h),a,w,H,...text)
 const stop=(l,r,v,w)=>{const [x,,z]=p(l,v,0),[X,,Z]=p(r,v,0);barrier([x,z],[X,Z],w)}
 return {p,B,Q,post,sign,stop}
}

// Ashish Gupta, Hostel 2 gate and entrance (2005). The blue porch is
// aligned with the end of mapped drive 556314742, not the dormitory pin.
export function wildOnes(){
 const a=Math.atan2(3.8,42.6)
 const axis=(v,u=0)=>[-261.1+v*sin(a)+u*cos(a),-439.6-v*cos(a)+u*sin(a)]
 for(const [v,u,bearing,color] of [[17.3,2.75,-.27,0x662b24],[19.9,2.61,-.39,0x253e69],[22.5,2.55,-.41,0x232728]])
  twoWheeler(axis(v,u),a+bearing,color)
 const chalk=0xf7fcff,blue=0x1b5794,green=0x448576,stone=0xe6dac6
 {
  // Left of the porch the gate photo shows a shallow roof and a blue
  // upper shade. Only represent the portion visible from the driveway.
  const edge=axis(45,-5.59)
  const canopy=wall(...edge,a,alt(...edge))
  canopy.B(0,1.44,5.74,6.3,5.4,.22,0x275072)
  canopy.B(0,1.44,3.62,6.3,5.4,.13,0x304c64)
  for(let j=0;j<17;j++){
   const v=-1.08+j*.255,h=3.6-j*.194
   canopy.B(1.99,v,h,1.35,.265,.193,0x92897c)
   if(j%2===0)canopy.post(1.36,v,h,h+1,.028,0x504743)
  }
  stick(canopy.p(1.36,-1.08,4.65),canopy.p(1.36,3.02,1.56),.041,.041,0x756858,7)
  for(let i=0;i<5;i++)canopy.B(-2.8+i*1.06,2.27,3.73,.066,3.71,2.08,0x214569)
  canopy.B(0,4.14,4.76,6.3,.131,.96,0xe8ebe6)
  for(let side of [-1,1]){
   canopy.post(2.66*side,3.71,-.32,5.77,.084,0x5a6e64)
   canopy.stop(2.66*side,2.66*side,3.71,.093)
  }
  canopy.B(-.3,-.17,-.24,5.88,.26,3.96,0x365654)
  canopy.B(-.32,-.011,.06,1.88,.12,2.51,0x162827)
  const pt=axis(45),{p,B,post,sign,stop}=wall(...pt,a,alt(...pt))
  B(0,.2,-.34,5.7,5,.46,0xa29a90)
  B(0,-1.9,-.34,5.75,.32,3.64,0x718374)
  B(0,-1.69,0,5.68,.15,2.73,0x53614e)
  // Noticeboard, counter, three fire extinguishers, ceiling fan and tubes.
  B(-1.25,-1.54,.92,1.07,.08,.73,0x5a6055)
  for(let j=0;j<3;j++){
   B(-1.58+j*.305,-1.487,1.18-.05*j,.225,.024,.309,0xe9ddbd)
   post(.63+j*.298,-1.4,1.01,1.54,.089,0xb23921)
   post(.63+j*.298,-1.4,1.54,1.623,.047,0x252323)
   B(.63+j*.298,-1.4,1.62,.167,.048,.033,0x232c32)
  }
  post(0,.41,2.16,2.86,.019,0x342d28)
  post(0,.41,2.15,2.25,.096,0x453e34)
  for(let j=0;j<3;j++){
   const t=j*2*PI/3
   box(...p(.41*cos(t),.41+.41*sin(t),2.185),.75,.019,.11,0x393731,t+a)
  }
  for(let side of [-1,1]){
   B(1.31*side,-1.58,0,.137,.16,2.7,0x526258)
   B(2.69*side,-.96,0,.23,1.85,2.95,0x627963)
  }
  B(0,.44,2.82,5.36,5.9,.39,0xd8d5c7)
  for(const side of [-1,1])for(const v of [-1.34,3.05])post(side*2.38,v,-.24,3.58,.21,blue)
  B(0,3.05,2.83,4.67,.6,.63,blue)
  B(0,3.05,3.46,5.42,.58,.44,chalk)
  B(0,3.05,3.87,4.52,.54,.35,chalk)
  for(let j=-14;j<14;j++){
   const l=j*2.24/14,r=(j+1)*2.24/14,top=u=>4.99-.79*(u/2.24)**2
   for(const v of [2.8,3.3])quad(p(l,v,4.16),p(r,v,4.16),p(r,v,top(r)),p(l,v,top(l)),chalk)
   quad(p(l,2.8,top(l)),p(r,2.8,top(r)),p(r,3.3,top(r)),p(l,3.3,top(l)),chalk)
  }
  sign(0,3.36,3.95,1.05,.63,'H-2','#ebf5ff','#192c46')
  for(let v of [-1,1,2.62])B(0,v,2.755,1.61,.16,.058,0xf8f6e6)
  B(0,-.73,.1,1.92,.67,.88,0x504a42);B(0,-.73,.97,2.07,.78,.09,0x252526)
  stop(-2.8,2.8,-1.9,.2);stop(-1,1,-.73,.32)
  for(let s of [-1,1])stop(2.38*s,2.38*s,3.05,.21)
 }
 for(const side of [-1,1]){
  const pt=axis(9,side*3.68),{p,B,post,stop}=wall(...pt,a,alt(...pt))
  B(0,0,-.21,.48,.58,1.93,stone);B(0,0,1.72,.54,.63,.115,0x924539)
  B(1.77*side,0,-.31,3.31,.31,.86,stone)
  for(const h of [.53,1.55])B(1.77*side,0,h,3.34,.043,.04,green)
  for(let i=0;i<23;i++)post((.27+i*.14)*side,0,.48,1.56,.014,green)
  stop(0,side*3.44,0,.22)
  // Open gate leaves sit alongside the driveway.
  const gate=wall(...axis(9,side*3.43),a-PI/2,alt(...pt))
  for(let i=0;i<=19;i++)gate.post(i*.145,0,.152,1.55,.018,green)
  for(let h of [.13,.81,1.53])gate.B(1.38,0,h,2.8,.045,.047,green)
  gate.stop(0,2.78,0,.08)
  for(let i=0;i<10;i++){
   const q=axis(13.5+i*3,side*3.78),slab=wall(...q,a,alt(...q))
   slab.B(0,0,-.26,.212,3.015,1.28,stone)
   slab.B(0,0,1.02,.256,3.015,.071,0xb5a690)
   slab.B(0,1.46,-.21,.34,.27,1.38,0xb69578)
  }
  const [x,,z]=p(0,0,0)
  barrier([x,z],axis(41,side*3.78),.13)
  if(side<0){
   const sign=wall(...axis(9,-5.08),a,alt(...pt))
   sign.B(0,.21,.48,.67,.06,1.73,0xdda43e)
   sign.sign(0,.25,.54,.64,1.59,['H-2','Xerox','Colour &','black print','Scanning','Binding','Typing'],'#efbd50','#772e16')
   for(let h of [.34,.53,.698,.927,1.14])post(-.39,.46,h,h+.013,.215,0x741b1c)
   B(-.39,.67,.787,.201,.02,.082,0xf6e4d2)
   post(-.39,.46,-.21,.35,.245,0x89796d)
   post(-.39,.46,.32,1.26,.206,0xae2b1c)
   post(-.39,.46,1.24,1.31,.235,0x9b231b)
   stick(p(-.39,.46,1.31),p(-.39,.46,1.39),.214,.085,0xb82719,12)
   B(-.39,.67,.979,.23,.023,.052,0x331815)
  }
 }
}

// Checkerboard sunscreens and weathered recessed beams on the south
// elevation in Manjunaika's IITB Library Building (2012).
export function library(y,roof){
 const a=Math.atan2(-2.2,31.6),{B,Q,sign}=wall(3,-198.3,a,y)
 const H=roof-y,stone=0xf1f8ff,white=0xfffefe
 B(11.62,-.32,-.8,40.13,.5,H+.8,stone)
 B(-4.2,.04,-.2,8.4,.27,H+.2,white)
 for(let j=0;j<2;j++){
  const h=4.83+j*3.73
  B(-3.6,.75,h,8.84,1.55,.73,0xdcdad0)
  B(-3.6,1.51,h,8.8,.04,.082,0x706e60)
 }
 B(-7.63,.6,-.26,.91,2.11,H+.4,white)
 B(-2.08,.49,4.05,1.68,1.62,2.85,0xb1afa3)
 Q(-2.71,-2.27,1.32,4.24,6.74,0x312e2b)
 // Narrow weather streaks below the two exposed lintels.
 for(let j=0;j<2;j++)for(let i=0;i<94;i++){
  const k=Math.sin(i*83.12+j*18),h=.055+.47*k*k
  B(-7.83+i*.09,1.531,5.51+j*3.73-h,.017+.009*k,.009,h,i%3===0?0xadaea6:0xc7c4ba)
 }
 for(let i=0;i<4;i++){
  B(-3.55+i*1.5,.24,1.22,.081,.14,1.69,0x504a41)
  B(-2.8+i*1.5,.24,2.52,1.48,.13,.074,0x56443a)
 }
 B(-2.66,.23,-.1,3.55,.24,1.52,0xb3ae9b)
 B(-.85,.08,0,7.2,.28,3.1,0x172422)
 for(let i=0;i<4;i++)B(-4.36+i*2.38,1.29,-.11,.16,.26,3.11,0xb08e74)
 B(-.8,.78,2.97,7.71,1.44,.332,0x8c715d)
 sign(5.66,.167,3.35,2.66,.62,['केन्द्रीय पुस्तकालय','CENTRAL LIBRARY'],'#154278','#fff')
 // Real depth at the reveals, with a recessed checkerboard backing.
 for(let k=0;k<5;k++){
  const left=k*6.25+.19
  for(let floor=0;floor<3;floor++){
   const bottom=(k===0?3.56:4.17)+floor*4.07,step=.347
   const cols=k===0?11:15,rows=Math.min(10,Math.floor((H-bottom)/step))
   if(rows<1)continue
   const w=cols*step
   Q(left,left+w,.02,bottom,bottom+rows*step,0x333739)
   for(let j=0;j<rows;j++){
    B(left+w/2,.127,bottom+j*step,w,.23,.037,white)
    for(let i=0;i<cols;i++)if((i+j)%2===0)
     B(left+(i+.5)*step,.148,bottom+j*step,step,.22,step,white)
   }
   for(let i=0;i<=cols;i++)B(left+i*step,.13,bottom,.03,.23,step*rows,white)
  }
 }
}

// West side faces the mapped service lane (778467304). Openings and bay
// intervals are estimates from two 2024 photographs, not plans.
export function lycans(y,roof){
 const {B,Q}=wall(-610.7,-557.9,Math.atan2(101.7,-17.1),y)
 const ivory=0xefe7d8,dark=0x34322f,blue=0x344961,H=roof-y
 B(51.58,-.27,-.89,103.18,.45,H+.89,ivory)
 const pitch=H/10
 for(let end=0;end<2;end++){
  const mid=end?89:13
  B(mid,.27,0,13,.6,H,0x45464a)
  for(let j=0;j<10;j++)B(mid,.6,j*pitch,13,.16,.25,ivory)
  for(let j=-49;j<=49;j++)B(mid+j*.132,.71,0,.055,.242,H,0xdcdeda)
 }
 for(let k=0;k<19;k++){
  const u=22.5+3.22*k
  if(k>=8&&k<=10)continue
  Q(u-1.55,u+1.55,.05,.51,pitch*1.43,0x233338)
  for(let j=2;j<10;j++){
   const h=j*pitch+.61
   if((k===2||k===13)&&j%4===2||(k===5||k===16)&&j%4===0){
    const c=k===2||k===13?0xdd4b21:0xe5a124
    B(u,.066,h,1.9,.18,pitch+1.53,c)
    Q(u-.75,u+.75,.161,h+.97,h+pitch+1.44,0x5d3322)
    B(u,.18,h+pitch,1.85,.14,.81,c)
   }else if(((k===2||k===13)&&j%4===3)||((k===5||k===16)&&j%4===1))continue
   else{
    Q(u-1.02,u+1.02,.05,h,h+1.34,dark)
    B(u,.14,h-.07,2.1,.25,.105,ivory)
    for(let n=0;n<6;n++)B(u,.107,h+.15+n*.2,2.03,.045,.025,0x84807a)
    B(u,.127,h,.063,.08,1.35,0x1a1e20)
   }
  }
 }
 for(let j=0;j<17;j++)for(let k=0;k<6;k++){
  const u=46.66+k*1.6,h=H*j/17
  B(u,.4,h,1.57,.79,H/17-.039,(j+k)%3?blue:0x4e6072)
 }
 B(37,3,4.74,14,6.18,.51,0xe2ded3)
}

// Two photographs show the narrow entrance elevation across the lawn.
// Its screened upper bays align with the short access path, way 1523350010.
export function civil(y,roof){
 const {B,Q,sign}=wall(119.15,-70.75,Math.atan2(23.7,1.5),y)
 const cream=0xf8e6b5,pink=0xdecabe,H=roof-y
 B(0,-.24,-.75,23.78,.32,H+.75,cream)
 for(const u of [-11.6,-1.44,1.44,11.6])B(u,.026,-.38,.48,.34,H+.48,pink)
 for(const h of [0,H/3,H*2/3,H-.45])B(0,.014,h,23.75,.22,.53,pink)
 Q(-1.24,1.24,.18,-.37,2.87,0x191b19)
 for(let i=0;i<10;i++)B(-.94+i*.213,.25,-.25,.028,.026,3.06,0x706a62)
 for(const j of [1,2]){
  const h=j*H/3+.63
  Q(-1.19,1.19,.09,h,h+2.45,0x554537)
  for(let row=0;row<13;row++){
   B(0,.211,h+row*.188,2.46,.206,.052,cream)
   for(let k=0;k<8;k++)B(-1.17+k*.307+.14*(row%2),.21,h+row*.188,.046,.17,.193,cream)
  }
  B(0,.33,h-.19,2.66,.77,.17,0xbd8257)
 }
 B(0,.52,2.79,3,1.07,.15,0xbb9263)
 sign(5.5,.19,H/3+.026,7.84,.44,'सिविल इंजीनियरी विभाग   Civil Engineering Department','#e7d3c0','#392a26')
}

// West entrance, SJMSOM. The picture establishes the ribbon openings,
// paired yellow piers and curving end. The reveal depths are estimates.
export function management(y,roof){
 const {p,B,Q,sign}=wall(57.92,36.99,Math.atan2(35.1,1.7),y)
 const H=roof-y,white=0xf4f2ec,gold=0xffc140,al=0x899090
 B(0,-1.44,-.61,35.16,.6,H+.68,white)
 B(0,.055,-.37,35.2,.55,H+.46,white)
 Q(-11.7,7.6,.41,-.17,5.31,0x302a24)
 for(let j=0;j<3;j++){
  const h=5.05+3.4*j
  B(-2,.61,h-1,21,.74,2.22,white)
  for(let k=0;k<14;k++){
   const u=-12.56+k*1.5
   Q(u,u+1.5,.46,h+1.22,h+2.42,j===2?0x688596:0x303438)
   B(u,.6,h+1.18,.06,.16,1.34,al)
  }
  B(-2,.97,h+2.35,21.12,1.48,.071,0xdcd4c1)
  for(let k=0;k<3;k++)Q(10.53+k*1.33,11.56+k*1.33,.43,h+1.11,h+2.34,0x322c25)
 }
 for(let j=0;j<24;j++){
  const a=j*PI/24,b=(j+1)*PI/24
  const r=(t,h)=>p(-11.1+2.15*cos(t),.28+1.92*sin(t),h)
  quad(r(a,-.6),r(b,-.6),r(b,4.13),r(a,4.13),gold)
 }
 for(const u of [-.51,.38])B(u,.95,-.59,.51,1.36,4.78,gold)
 B(-2,.6,13.1,21,.75,H-13.03,white)
 for(let side of [-1,1]){
  const u=side*4.3
  B(u,.69,2.97,7.6,.13,.086,0x948673)
  for(let k=-2;k<=2;k++)B(u+k*1.47,.72,.03,.072,.14,2.96,0x69645c)
  B(u,.52,.03,7.48,.11,1.02,0x514f45)
 }
 sign(.47,1.03,4.22,11.2,1.19,['शैलेश जे. मेहता प्रबंधन विद्यालय','Shailesh J. Mehta School of Management'],'#f6f3ec','#572519')
}

// Three parked two-wheelers along the right edge of the historic H2 photo.
// The silhouettes are original models. Paint and angles are approximations.
function twoWheeler([x,z],angle,colour){
 const {p,B,stop}=wall(x,z,angle,alt(x,z))
 const chrome=0xa5a9a7,dark=0x252323
 function rod(a,b,r,c=chrome){stick(p(...a),p(...b),r,r,c,7)}
 for(let s of [-1,1]){
  const v=s*.62
  const rim=i=>[0,v+.27*cos(i*PI/10),.33+.27*sin(i*PI/10)]
  for(let j=0;j<20;j++){
   rod(rim(j),rim(j+1),.057,dark)
   rod([.049,...rim(j).slice(1)],[.049,...rim(j+1).slice(1)],.014,chrome)
   rod([0,v,.33],rim(j),.008)
  }
  rod([-.086,v,.33],[.086,v,.33],.087,dark)
  rod([.075*s, .62,.33],[.075*s,-.06,.35],.029)
  rod([.068*s,-.62,.33],[.068*s,-.375,1.02],.025)
  rod([.068*s,.62,.33],[.068*s,.34,.71],.039)
  rod([.26*s,-.34,1.04],[.34*s,-.48,1.26],.009)
  B(.34*s,-.48,1.235,.12,.045,.076,dark)
  B(.175*s,.75,.692,.082,.09,.056,0xff9e35)
 }
 B(0,0,.29,.312,.42,.28,0x565551)
 for(let i=0;i<6;i++)B(0,-.089,.45+i*.033,.339,.31,.016,chrome)
 B(0,-.19,.616,.318,.45,.225,colour)
 B(0,-.19,.823,.254,.36,.059,colour)
 B(0,.38,.55,.242,.79,.14,colour)
 B(0,.36,.682,.295,.8,.083,dark)
 B(0,.764,.63,.196,.08,.092,0xd82316)
 B(0,.786,.475,.232,.025,.092,0xe7e5d8)
 B(0,-.57,.824,.217,.17,.131,0xefe8d4)
 rod([-.32,-.356,1.016],[.32,-.356,1.016],.022,dark)
 rod([-.193,.86,.34],[-.193,.01,.248],.069)
 rod([-.033,.15,.35],[-.28,.2,-.075],.019,dark)
 stop(-.11,.11,0,.32)
}

// Sky bridge at H13. The two connectors are present in the mapped footprint.
// Use the three north stair ends to estimate the perspective of the 2023 photo.
export function titans(floor,H){
 const pale=0xe6efdb,cream=0xfaf2db,under=0x62625f,rail=0x777770,sheet=0x4a7b88
 const bottom=H*.505,top=H*.745
 const towers=[[-1026.6,-252.25,-2.822],[-1053.3,-269.6,-2.558],[-1069.2,-301.9,-2.586]]
 for(const [i,[x,z,a]] of towers.entries()){
  const {p,B,Q,sign}=wall(x,z,a,floor)
  B(0,-.35,-1.69,12.4,1.04,H+1.94,pale)
  B(0,.29,-.15,5.54,.34,H-.72,cream)
  B(0,.498,.04,1.99,.17,2.71,0x302c24)
  for(let j=-6;j<6;j++){
   const x=j*1.05,X=x+1.05,arch=u=>H+.77-.068*u*u*.42
   quad(p(x,-3.9,arch(x)),p(x,1.84,arch(x)),p(X,1.84,arch(X)),p(X,-3.9,arch(X)),sheet)
   quad(p(x,1.84,arch(x)),p(x,1.84,arch(x)-.184),p(X,1.84,arch(X)-.184),p(X,1.84,arch(X)),under)
  }
  for(let j=1;j<8;j++){
   const h=(j+.21)*H/8.1
   if(i===1&&h>bottom-.2&&h<top+.5)continue
   stick(p(0,.456,h),p(0,.56,h),.605,.592,0xb9b6a0,18)
   for(let k=0;k<20;k++){
    const disk=(a,r,v)=>p(cos(a*PI/10)*r,v,h+r*sin(a*PI/10))
    quad(disk(k,.59,.56),disk(k+1,.59,.56),disk(k+1,.48,.57),disk(k,.48,.57),0xcdc9b6)
    quad(disk(k,.48,.584),disk(k+1,.48,.584),disk(0,0,.584),disk(0,0,.584),0x252f39)
   }
   stick(p(0,.55,h),p(0,.584,h),.476,.476,0x2c3b46,18)
   B(0,.61,h,.92,.05,.058,0xb1abab)
  }
  if(i===0){
   sign(0,.669,H*.765,2.52,1.62,'13','#394045','#f8fbf0')
   sign(0,.61,H*.35,.95,1.37,'C','#f8efda','#172f3a')
   for(let j=0;j<12;j++){
    const t=PI*j/12,u=t+PI/12,pt=(a,h)=>p(2.53*cos(a),.51+1.2*sin(a),h+top-.57)
    quad(pt(t,0),pt(u,0),pt(u,.23),pt(t,.23),cream)
    quad(pt(t,.23),pt(u,.23),p(0,.52,top-.34),p(0,.52,top-.34),cream)
    stick(pt(t,.23),pt(t,1.05),.041,.041,rail)
    stick(pt(t,1.05),pt(u,1.05),.056,.056,rail)
   }
  }
  if(i===1){
   Q(-5.09,5.09,.63,bottom-.3,top+.36,0x304047)
   bridgeWall(x,z,a,10.4,1.07)
  }
 }
 for(let n=0;n<2;n++){
  const [x,z]=towers[n],[X,Z]=towers[n+1],a=Math.atan2(Z-z,X-x),L=Math.hypot(X-x,Z-z)
  const u=(x+X)/2,v=(z+Z)/2
  const {B}=wall(u,v,a,floor)
  B(0,-2.7,bottom-.34,L,4.96,.4,under)
  B(0,-2.7,top,L+.2,5.55,.24,sheet)
  B(0,-2.72,bottom,L,.26,top-bottom,0x435254)
  for(let i=0;i<2;i++)bridgeWall(u,v,a+PI*i,L-8.8,i?5.21:-.17)
 }
 function bridgeWall(x,z,a,L,v){
  const {p,Q,B}=wall(x,z,a,floor)
  const N=Math.max(2,Math.round(L/5)),width=L/N
  for(let j=0;j<N;j++){
   const l=-L/2+j*width,r=l+width
   Q(l,r,v-.155,bottom,top,0x706861)
   for(let i=0;i<16;i++)B(l+width*i/16,v,bottom,.037,.105,top-bottom,cream)
   for(let i=0;i<14;i++)B((l+r)/2,v,bottom+i*(top-bottom)/14,width,.118,.042,cream)
   for(const s of [-1,1])stick(p(s<0?l:r,v+.126,bottom),p(s<0?r:l,v+.126,top),.092,.092,cream,6)
   B(l,v+.09,bottom,.107,.21,top-bottom,pale)
   const m=r-width*.095
   B(m,v+.126,bottom,width*.213,.13,top-bottom,under)
   for(let k of [0,.5]){
    const lo=bottom+(top-bottom)*k
    Q(m-.5,m+.5,v+.23,lo+.43,lo+2.16,0x2a3d40)
    B(m,v+.256,lo+.45,1.1,.24,.09,cream)
   }
  }
  B(0,v,bottom-.25,L,.38,.27,under)
  B(0,v,top,L+.28,.63,.18,sheet)
 }
}

// H6, looking north along OSM 436993176. The text and yellow gate are
// based on the 2013 entrance photo. Avoid reproducing the hostel logo.
export function vikings(){
 const a=Math.atan2(13.4,42.2)
 const base=[-831+sin(a)*10,-359.4-cos(a)*10]
 const {p,B,post,sign,stop}=wall(...base,a,alt(...base))
 const red=0x653135,wood=0xa57f4d,iron=0x754333
 B(-5.82,1.2,.88,2.81,.117,1.77,wood)
 sign(-5.82,1.28,1.29,2.69,1.31,'Vikings','#f5ece2','#2a272b')
 sign(-5.82,1.28,.939,2.69,.407,'Hostel 6','#272127','#fff2df')
 for(let u of [-6.86,-4.79])post(u,1.21,-.48,1.03,.057,0xadaba3)
 stop(-6.86,-4.79,1.21,.097)
 for(const s of [-1,1]){
  const x=s*3.19
  for(let j=0;j<7;j++)B(x,0,j*.206-.19,.57,.55,.20,[0x82746a,0x8c8173,0xb79e84][j%3])
  B(x,0,1.24,.73,.74,.123,0xc9bca0)
  post(x,0,1.36,1.75,.067,red)
  stick(p(x,0,1.67),p(x,0,1.94),.047,.36,0xf7eac9,8)
  stick(p(x,0,1.94),p(x,0,2.094),.36,.04,0xe8dcc5,8)
  stop(x,x,0,.34)
  for(let j=0;j<13;j++)post(s*2.99,-.36-j*.18,.11,1.52,.049,0xc59237)
  for(let h of [.16,.98,1.51])B(s*2.99,-1.42,h,.084,2.31,.069,iron)
  stop(s*2.99,s*2.99,-1.38,1.12)
  for(let h of [.01,1.28])B(s*5.37,0,h,4.1,.076,.074,red)
  for(let k=0;k<40;k++){
   const l=3.43+k*.1
   for(let slope of [-1,1]){
    const r=l+slope*.52
    if(r>3.41&&r<7.38)stick(p(s*l,0,.05),p(s*r,0,1.29),.008,.008,iron,4)
   }
  }
  stop(x,s*7.38,0,.05)
 }
}
