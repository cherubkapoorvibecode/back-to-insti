import {T,alt,db,block,barrier,canvas,texture,PI,cos,sin,TAU} from './geo.js'
import {box,quad,stick} from './scene.js'
import {hallAngle,hallPoint,angle,oat,lap,sprint,tread,rows,rise} from './sports-layout.js'

// All objects share the game's spatial batches. No extra lights or global
// scene randomness. Warm and cool surfaces suggest depth in the shaded arcade.
const stone=0xb5a48e,steel=0x465456,rim=0xf1e5c9,wood=0xa85e3c
function stage(){
 const Y=alt(...oat(0,16))
 const P=(u,v,h=0)=>{let [x,z]=oat(u,v);return [x,Y+h,z]}
 const B=(u,v,y,w,d,h,c)=>box(...P(u,v,y),w,h,d,c,angle)
 const rod=(a,b,r=.038,c=steel)=>stick(P(...a),P(...b),r,r,c,7)
 // The OAT point is mapped. The internal footprint, step count, riser
 // height and stage angle are an interpretation within the west wing.
 for(let i=-10;i<10;i++)for(let j=0;j<11;j++){
  B(i*2+1,10.5+j*1.92+.96,-.18,1.996,1.915,.217+((j*3+i*7)%3)*.002,[0xa89b87,0xb1a692,0xac9f8a][(i+j+12)%3])
 }
 // Concrete tiers. Divide the long benches with intermediate stair treads.
 for(let k=0;k<rows;k++){
  let h=(rows-k)*rise,v=.1+k*tread,U=9+(9-k)*tread
  for(let s of [-1,1]){
   const col=k%3===0?0xc1ab98:k%3===1?0xb99f8a:0xb8a590
   for(let i=0;i<3;i++)B(s*(1.2+3.12+i*6.22),v+tread/2,-.16,6.208,tread,h+.16,col)
   B(s*10.52,v+tread-.012,h-.136,18.65,.042,.122,0x805547)
   B(s*10.52,v+tread-.01,h-.02,18.67,.05,.035,rim)
   // Short half-steps down the centre leave an unobstructed sightline.
   B(s*.61,v+.258,-.05,1.22,.518,h+.05,stone)
   B(s*.61,v+.773,-.05,1.22,.514,h-.125,0xb3a18c)
   for(let i=0;i<5;i++)B(s*(U+tread/2),12.26+i*3.71,-.2,tread,3.695,h+.2,col)
   B(s*U,19.69,h-.17,.043,18.56,.136,0x915e49)
   B(s*U,19.69,h-.03,.052,18.56,.039,rim)
  }
 }
 for(let s of [-1,1]){
  // Access steps and narrow concrete ramps, inspired by the student
  // accessibility survey. Run and landing dimensions are schematic.
  for(let j=0;j<20;j++)B(2.59*s,-5.4+(j+.5)*.275,-.2,3.45,.275,.2+(j+1)*rise/2,stone)
  for(let [u,w] of [[s*.454,.908],[4.655*s,.69]]){
   quad(P(u-w/2,-5.4,.048),P(u+w/2,-5.4,.048),P(u+w/2,.1,3.53),P(u-w/2,.1,3.53),0xa09a8c)
  }
  B(s*12.4,-.055,-.14,14.8,.39,4.3,stone)
  for(let k=0;k<10;k++)B(s*(5.72+1.48*k),-.27,1.77,1.461,.06,1.76,k%3?0x907868:0x7e685b)
  B(s*12.4,-.055,4.16,14.8,.49,.11,rim)
  barrier(oat(s*5,-.15),oat(s*19.93,-.15),.15)
  for(let v=10.5;v<=29;v+=1.83)rod([s*19.16,v,3.4],[s*19.16,v,4.37])
  for(let h of [3.89,4.39])rod([s*19.16,10.5,h],[s*19.16,29,h])
 }
 // A fictional student PAF setup within the open court. Separate from
 // the permanent building. Hand-painted scenery, no concert recordings.
 B(0,33.7,-.12,18,7.4,1.12,0x654034)
 for(let k=0;k<24;k++)B(0,30.15+.308*k,1,17.96,.303,.035,[0xa86742,0xad704a,0xa56440][k%3])
 B(0,30,.86,18,.08,.12,0xce9049)
 for(let i=-8;i<=8;i++)B(i,29.965,.03,.037,.071,.83,0x362927)
 const c=canvas(1536,600)
 const sky=c.createLinearGradient(0,0,0,600)
 sky.addColorStop(0,'#25395b');sky.addColorStop(.55,'#c76c54');sky.addColorStop(.94,'#ffb766')
 c.fillStyle=sky;c.fillRect(0,0,1536,600)
 c.fillStyle='#ffdc85';c.beginPath();c.arc(768,424,109,0,TAU);c.fill()
 for(let j=0;j<3;j++){
  c.fillStyle=['#9f5152','#573853','#202b40'][j];c.beginPath();c.moveTo(0,600)
  for(let i=0;i<=154;i++)c.lineTo(i*10,315+j*53+113*sin(i/51)+30*sin(i/11+2*j)+15*sin(i/4+j))
  c.lineTo(1536,600);c.fill()
 }
 c.fillStyle='#ffdd9f';c.textAlign='center';c.font='italic 108px Georgia,serif';c.fillText('P A F',768,201)
 c.font='500 44px system-ui';c.fillText('Performing Arts Festival',768,273)
 const shade=new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide})
 quad(P(-7,36.84,6.4),P(7,36.84,6.4),P(7,36.84,1),P(-7,36.84,1),0xffffff,shade,0,1,1,0)
 barrier(oat(-9,36.1),oat(9,36.1),.23)
 for(const s of [-1,1]){
  barrier(oat(s*7.82,31.7),oat(s*8.65,30.89),.37)
  barrier(oat(s*8.94,30.3),oat(s*8.94,37.3),.15)
  barrier(oat(s*9.27,28.92),oat(s*19.7,28.92),.19)
  barrier(oat(s*1.53,30),oat(s*4.48,30),.08)
 }
 barrier(oat(-1.53,30),oat(1.53,30),.08)
 B(0,37,1,16,.18,5.53,0x241f2a)
 for(let s of [-1,1]){
  for(let i=0;i<13;i++)B(s*(6.32+i*.19),36.43+.16*cos(i*2.1),1,.23,.14,5.88,[0x752339,0x491929,0x97293d][i%3])
  for(let u of [8.12,8.53])rod([u*s,30.88,1],[u*s,30.88,7.51],.063,steel)
  for(let k=0;k<13;k++)rod([s*(k%2?8.53:8.12),30.88,1+k*.5],[s*(k%2?8.12:8.53),30.88,1.5+k*.5],.042)
  for(let i=0;i<2;i++){
   B(s*7.94,31.64,1+i*.85,.81,.61,.84,0x20222a)
   stick(P(s*7.94,31.3,1.4+i*.85),P(s*7.94,31.34,1.4+i*.85),.273,.273,0x121821,16)
  }
 }
 for(let h of [7.1,7.51])rod([-8.55,30.88,h],[8.55,30.88,h],.062)
 for(let i=0;i<32;i++)rod([-8.48+.53*i,30.88,i%2?7.1:7.51],[-7.95+.53*i,30.88,i%2?7.51:7.1],.032)
 for(let k=-4;k<=4;k++){
  rod([k*1.73,30.9,7.09],[k*1.73,30.9,6.78],.173,0x22232a)
  rod([k*1.73,30.9,6.78],[k*1.73,30.9,6.72],.142,k%2?0xffc66a:0xf9eee2)
 }
 // Steps either side of the apron behind the orchestra floor.
 for(let s of [-1,1])for(let k=0;k<6;k++)B(s*6.31,28.33+k*.296,.04,3.34,.297,(k+1)*.162,wood)
}
function line([x,z],[X,Z],width,col,y=.061){
 const l=Math.hypot(X-x,Z-z)||1,a=(z-Z)*width/(2*l),b=(X-x)*width/(2*l)
 const q=(x,z)=>[x,alt(x,z)+y,z]
 quad(q(x+a,z+b),q(X+a,Z+b),q(X-a,Z-b),q(x-a,z-b),col)
}
function track(){
 for(let lane=-3;lane<=3;lane++){
  let pt=lap(0,lane*1.18),len=400+TAU*1.18*lane
  for(let j=1;j<=160;j++){
   const next=lap(len*j/160,lane*1.18)
   line(pt,next,.092,j%9?0xe4dcae:0xc9c697);pt=next
  }
 }
 for(let i=0;i<100;i++){
  line(sprint(i),sprint(i+1),5.03,i%7?0xae5844:0xac5745,.043)
  for(let j=-2;j<=2;j++)line(sprint(i,j*1.22),sprint(i+1,j*1.22),.067,0xf9dfbe)
 }
 for(let i of [0,10,90,100])line(sprint(i,-2.5),sprint(i,2.5),.103,rim)
 for(let s of [18,21])line(lap(s,-3.54),lap(s,3.54),.15,rim,.067)
 // The three bench points come from OSM. Dimensions and slats are estimates.
 for(const [x,z,t] of [[-377.02,-237.69,.33],[-316,-222,.36],[-229,-191,1.87]]){
  const h=alt(x,z),P=(u,v,y)=>[x+u*cos(t)-v*sin(t),h+y,z+u*sin(t)+v*cos(t)]
  for(let u of [-1.65,0,1.65]){
   box(...P(u,0,-.08),.12,.57,.53,steel,t)
   box(...P(u,.22,.37),.105,.59,.08,steel,t)
  }
  for(let j=-1;j<=1;j++)box(...P(0,j*.155,.414),4.14,.062,.135,0x6e8b77,t)
  for(let h of [.693,.873])box(...P(0,.23,h),4.14,.15,.065,0x507563,t)
  barrier([x-2*cos(t),z-2*sin(t)],[x+2*cos(t),z+2*sin(t)],.21)
 }
}
function newSac(){
 // North elevation seen behind the athletics team. Bay spacing, blinds
 // and the artwork are interpreted, not a copied mural.
 const [[x,z],[X,Z]]=db.b.find(b=>b[0]===52514503)[2],t=Math.atan2(Z-z,X-x)
 const Y=alt(x,z),L=Math.hypot(X-x,Z-z)
 const P=(u,d,h)=>[x+u*cos(t)+d*sin(t),Y+h,z+u*sin(t)-d*cos(t)]
 const B=(u,d,h,w,l,r,col)=>box(...P(u,d,h),w,r,l,col,t)
 const glass=[0x44616b,0x516971,0x364f57,0x688080]
 for(let n=0;n<21;n++){
  let w=L/21,u=w*(n+.5)
  for(let i=0;i<3;i++){
   B(u,.48,.08+i*3.02,w-.057,.44,3,glass[(n+i*7)%4])
   B(u,.76,1.73+i*3.02,w,.14,.083,steel)
   B(u,.78,.08+i*3.02,w,.18,.17,0xc2bca9)
   B(u,.8,.08+i*3.02,.066,.135,3,0xa6b3b3)
  }
  B(u-w/2,.77,.03,.17,.39,9.34,0xd3c9b0)
  if(n<12){
   B(u,.91,.03,w,.18,2.08,[0x186776,0xb34336,0xebae45,0x3a5795,0x2c8879][n%5])
   const a=u-w/2,b=u+w/2
   quad(P(a,1.01,.06),P(b,1.01,.06),P(b,1.01,1.84),P(a,1.01,.06),[0x223759,0xeda454,0x4b8f95][n%3])
  }
 }
 B(L/2,.3,9.19,L,1.74,.41,rim)
 B(L*.66,1.28,3.12,L*.28,3,.28,0xc9d8d1)
}
export function sportsDistrict(){badmintonHall();stage();track();newSac();pavilion();trainingGear()}

// Centre trusses use the rounded roof section on IITB's Gymkhana page.
// Frontage, louvre pitch and shades are visual estimates.
function pavilion(){
 const [[X,Z],[x,z]]=db.b.find(b=>b[0]===52514086)[2].slice(2,4)
 const l=Math.hypot(X-x,Z-z),t=Math.atan2(Z-z,X-x),y=alt(x,z)
 const P=(u,v,h)=>[x+u*cos(t)-v*sin(t),y+h,z+u*sin(t)+v*cos(t)]
 const B=(u,v,h,w,d,H,col)=>box(...P(u,v,h),w,H,d,col,t)
 const rod=(a,b,r=.053,c=steel)=>stick(P(...a),P(...b),r,r,c,6)
 const n=17,b=l/n
 B(l/2,.43,1,l,1.12,5.62,0x485961)
 for(let k=0;k<n;k++){
  const u=(k+.5)*b
  B(u,1.15,.74,b-.12,.49,1,0xbdb8ab)
  if(k!==2&&k!==11){
   B(u,1.1,1.67,b-.17,.19,2.18,0x2e414b)
   for(let i=0;i<15;i++)B(u,1.25,1.8+i*.14,b-.23,.14,.057,i%4?0x7b8d90:0x647777)
  }else{
   B(u,1.46,.95,b,.075,2.82,0x213744)
   for(let i=-2;i<=2;i++)B(u+i*.951,1.53,.95,.063,.085,2.85,rim)
  }
  B(u,1.12,4.34,b-.22,.28,1.88,[0x405862,0x52646a,0x38515b][k%3])
  for(let i=-2;i<=2;i++)B(u+i*.95,1.29,4.34,.056,.11,1.86,0xa5adab)
  B(u,1.29,5.24,b,.107,.082,0xdee0d8)
  for(let d of [1.61,2.77])rod([u-b/2,d,3.96],[u+b/2,d,3.96],.075,0x687472)
  for(let i=0;i<5;i++){
   const a=u-b/2+i*b/5
   rod([a,2.72,3.75+(i%2)*.35],[a+b/5,2.72,4.1-(i%2)*.35],.043,0x405360)
  }
  B(u-b/2,1.44,.41,.38,.86,6.26,0xd6d2c4)
  B(u-b/2,1.49,.39,.44,.93,1.1,0x58758a)
  rod([u-b/2,1.51,2.57],[u-b/2,2.73,4.11],.068)
 }
 B(l/2,1.18,6.46,l+.68,1.57,.32,0x354a51)
 B(l/2,1.14,6.74,l+.93,1.82,.174,0xe5ded0)
 B(l/2,1.61,4.14,l+.1,2.82,.12,0x829597)
 B(l/2,2.97,3.94,l+.08,.14,.33,rim)
 B(l/2,1.21,1.05,l,1.89,.13,0xbeb9a8)
 for(let i=0;i<4;i++)B(l/2,2.62+i*.59,-.12,l+.12,.594,1.11-i*.216,0xb8b19e)
 for(let u of [4,10,15,45,56,61,80]){
  for(let v of [2.6,4.31])rod([u,v,0],[u,v,1.86-(v-2.6)*.38],.04)
  rod([u,2.6,1.88],[u,4.31,1.23],.042)
 }
 barrier([x,z+1.93],[X,Z+1.93],.06)
 // A shaded equipment bay and the opening of the hall, as seen from football.
 for(let i=0;i<18;i++){
  const Z0=-424.9+i*3.1
  const v=(i+.5)/18
  const h=6.76+8.94*sin(v*PI)
  box(-383.41,y+1,Z0,.71,h-1.36,3.095,0x566b70,.03)
  box(-383.85,y+.36,Z0+1.47,.84,h-.26,.143,0xe4ded0,.03)
  for(let H of [3.45,5.75])box(-383.94,y+H,Z0,.92,.19,3.17,0xd0d1c4,.03)
 }
 for(let i=0;i<28;i++){
  const p=(j,w)=>[-384.07,y+6.76+9.09*sin(j*PI/28)-w,-425.8+56.7*j/28]
  stick(p(i,.24),p(i+1,.24),.14,.14,0xf0e9da,6)
  stick(p(i,1.65),p(i+1,1.65),.105,.105,0x304958,6)
  stick(p(i,i%2?1.65:.24),p(i+1,i%2?.24:1.65),.079,.079,0xe3e3d9,6)
 }
 // Respect the field edge and use the two mapped stair locations.
 for(let [X,Z] of [[-349,-362],[-271,-362]]){
  const y=alt(X,Z)
  // Give the field-side handrails their missing treads.
  if(X===-271){
   for(let i=0;i<3;i++)box(X,y-.13,Z-.21-i*.42,3.46,.25+.12*i,.426,0xb4a690)
   box(X,y-.21,Z-2.86,3.46,.57,3.22,0xbaac94)
  }
  for(let s of [-1,1]){
   for(let i=0;i<3;i++)box(X+s*1.71,y-.04,Z-.42*i,.061,.81+i*.17,.072,steel)
   stick([X+s*1.71,y+.78,Z],[X+s*1.71,y+1.12,Z-.85],.045,.045,steel)
  }
 }
}
// The field photos show floodlights, training markers and a temporary
// blue shade. This is a fictional training session, not a fixture survey.
function trainingGear(){
 for(const [x,z,t] of [[-366,-343,.34],[-399,-236,.34],[-454,-257,.34],[-422,-365,.34]]){
  const y=alt(x,z),p=(u,h,v=0)=>[x+u*cos(t)-v*sin(t),y+h,z+u*sin(t)+v*cos(t)]
  stick(p(0,0),p(0,15.64),.156,.076,0x818886,8)
  block(x,z,.34)
  for(let i=-2;i<=2;i++){
   const h=15.2-(i%2)*.052
   box(...p(i*.48,h),.446,.57,.31,0x3b4746,t)
   for(let s of [-1,1])box(...p(i*.48,h+.067,s*.16),.377,.388,.022,0xf9efc3,t)
  }
  stick(p(-1.2,15.1),p(1.2,15.1),.067,.067,steel,8)
 }
 for(let j=0;j<6;j++){
  const [x,z]=lap(210+j*4.1,4.83),y=alt(x,z)
  box(x,y+.04,z,.33,.048,.33,0xe7632d,.36)
  stick([x,y+.07,z],[x,y+.392,z],.143,.034,0xf77320,10)
  stick([x,y+.164,z],[x,y+.242,z],.117,.093,0xffefca,10)
 }
 for(let j=0;j<3;j++){
  let [x,z]=sprint(35+j*5,-3.64),y=alt(x,z)
  box(x,y+.72,z,1.19,.091,.063,rim,.331)
  for(let s of [-1,1]){
   const u=x+.514*s*cos(.331),v=z+.514*s*sin(.331)
   box(u,y,v,.064,.75,.068,0x255786,.331)
   box(u,y+.045,v,.062,.052,.6,0x335280,.331)
   box(x+s*.245,y+.717,z+s*.085,.18,.098,.083,0x205091,.331)
  }
 }
 const [x,z]=[-335.2,-228.69],t=.36,h=alt(x,z)
 const P=(u,v,H)=>[x+u*cos(t)-v*sin(t),h+H,z+v*cos(t)+u*sin(t)]
 const top=P(0,0,3.73)
 for(let s of [-1,1]){
  for(let k of [-1,1]){
   stick(P(s*2.05,k*1.86,0),P(s*2.05,k*1.86,2.53),.043,.043,rim)
   const [X,,Z]=P(s*2.05,k*1.86,0)
   block(X,Z,.12)
  }
  for(let side of [false,true]){
   const q=(u,H)=>side?P(2.08*s,1.91*u,H):P(2.08*u,1.91*s,H)
   quad(q(-1,2.48),q(1,2.48),top,top,side?0x225694:0x294d8d)
   quad(q(-1,2.21),q(1,2.21),q(1,2.49),q(-1,2.49),0x1b407c)
  }
 }
}

// The Dean's Gymkhana illustration shows a ribbed vault, recessed blue
// end screens, a low pool gallery and a curved entrance canopy. Dimensions,
// bay count and the treatment of the field end are estimates.
function badmintonHall(){
 const y=alt(...hallPoint(0,0))
 const P=(u,v,H)=>{const [x,z]=hallPoint(u,v);return [x,y+H,z]}
 const B=(u,v,h,w,d,H,c)=>box(...P(u,v,h),w,H,d,c,hallAngle)
 const rod=(a,b,r,c)=>stick(a,b,r,r,c,7)
 const roof=u=>5.82+10.95*(1-(u/20)**2)
 const blue=0x234960,white=0xe1ded2
 B(0,0,-.61,37.96,48.74,6.48,0xcac0aa)
 for(const s of [-1,1]){
  B(s*18.96,0,-.42,.32,48.8,1.16,0x868275)
  B(s*19.07,0,3.37,1.58,49.37,.26,white)
  B(s*19.1,0,3.69,.35,48.8,2.26,0x294350)
  for(let j=0;j<12;j++){
   const v=(j-5.5)*4.04
   B(s*19,v,.71,.28,3.87,2.6,j%3?0x31454b:0x354c55)
   B(s*19.16,v-2,-.25,.34,.29,3.81,white)
   for(let k=-1;k<2;k++)B(s*19.15,v+k,1,.073,.065,2.38,steel)
   for(let k=0;k<6;k++)B(s*19.27,v,3.86+k*.328,.145,4,.076,0x84939a)
  }
  B(0,s*24.45,5.61,38.45,.56,.39,white)
  B(0,s*24.4,.12,15,.15,4.12,0x223a45)
  for(let i=-6;i<=6;i++)B(i*1.21,s*24.52,.09,.085,.097,4.16,0x88969b)
  for(const a of [-1,1]){
   B(a*10.8,s*24.43,-.54,5.82,.69,5.63,0xc6ad71)
   B(a*15.98,s*24.46,1.31,4.09,.19,2.71,steel)
   for(let j=0;j<12;j++)B(a*15.98,s*24.59,1.38+j*.227,4.13,.114,.106,0x77827f)
  }
  for(let j=0;j<32;j++){
   const a=PI*j/32,b=PI*(j+1)/32
   const point=(t,h)=>P(12.3*cos(t),s*(24.55+6.83*sin(t)),h)
   quad(P(0,s*24.45,4.63),point(a,4.63),point(b,4.63),P(0,s*24.45,4.63),white)
   quad(point(a,4.31),point(b,4.31),point(b,4.63),point(a,4.63),white)
  }
 }
 for(let i=0;i<52;i++){
  const a=-20+i*40/52,b=a+40/52
  const arch=(u,v,h=0)=>P(u,v,roof(u)+h)
  quad(arch(a,-25),arch(b,-25),arch(b,25),arch(a,25),[0x707f8b,0x78858e,0x76838e][i%3])
  for(let j=-5;j<=5;j++)rod(arch(a,5*j),arch(b,5*j),Math.abs(j)===5?.24:.097,white)
  for(let v of [-24.23,24.23]){
   quad(P(a,v,5.75),P(b,v,5.75),arch(b,v),arch(a,v),i%3?blue:0x2c5168)
   if(i%2===0)rod(P(a,v,5.76),arch(a,v),.045,steel)
  }
 }
}
