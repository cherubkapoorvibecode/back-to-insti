// Based on the double vaults in public photos of the Students Activity
// Centre. The illustrated connection to the sports-side stairs is inferred.
import {T,canvas,texture} from './geo.js'
import {parkedCycles} from './oat-entry.js'
import {sac,angle,tread,rise} from './sports-layout.js'
const top=0
function printBoard(c){
 return new T.MeshBasicMaterial({map:texture(c),side:T.DoubleSide})
}
// The gate is independent of the stepped exterior approach. All
// components (including the collision segments) use the same frame.
export function sacEntrance({quad,barrier,box,stick,alt}){
 const oat=sac, Y=alt(...sac(1.38,0))
 const P=(u,v,h=0)=>{const [x,z]=sac(u,v);return [x,Y+h,z]}
 const B=(u,v,y,w,d,h,c)=>box(...P(u,v,y),w,h,d,c,angle+Math.PI/2)
 const rod=(a,b,r,c)=>stick(P(...a),P(...b),r,r,c,7)
 apron({P,B,rod,quad,barrier,alt,Y})
 const paint=0xf2efdf,trim=0x293241,post=1.38
 const lip=-1.37
 for(const side of [-1,1]){
  const mid=post+side*1.54
  // A thin, barrel-vaulted pair of canopies, each with a deep reveal.
  for(let i=0;i<22;i++){
   const pt=(k,v,r)=>[mid+Math.cos(k*Math.PI/22)*r,v,top+3.68+Math.sin(k*Math.PI/22)*r]
   const pa=(...a)=>P(...pt(...a))
   quad(pa(i,lip,1.45),pa(i+1,lip,1.45),pa(i+1,.1,1.45),pa(i,.1,1.45),0xe4d6b5)
   quad(pa(i,lip,1.54),pa(i+1,lip,1.54),pa(i+1,.1,1.54),pa(i,.1,1.54),trim)
   // Solid half-round end panels sit back from the raised rim.
   quad(pa(i,-.43,1.48),pa(i+1,-.43,1.48),P(mid,-.43,top+3.67),P(mid,-.43,top+3.67),0xd7c7ad)
   for(const v of [lip,.1])quad(pa(i,v,1.45),pa(i,v,1.54),pa(i+1,v,1.54),pa(i+1,v,1.45),trim)
  }
  B(mid,-.62,3.84,1.1,.082,.071,0xfffbd7)
  rod([mid-.39,-.62,3.84],[mid-.39,-.62,4.84],.014,trim)
  rod([mid+.39,-.62,3.84],[mid+.39,-.62,4.84],.014,trim)
  // One photographed configuration. Left grille shut, right leaves folded in.
  if(side<0){
   for(let k=-9;k<=9;k++)B(mid+k*.147,-.46,.02,.023,.04,2.21,trim)
   for(const h of [.14,1.9,2.2])B(mid,-.46,h,2.86,.07,.06,trim)
   barrier(oat(mid-1.4,-.46),oat(mid+1.4,-.46),.13)
  }else for(const sign of [-1,1]){
   const hinge=mid+sign*1.35
   for(let i=0;i<10;i++)B(hinge,-.47+i*.15,.025,.024,.03,2.2,trim)
   for(const y of [.13,1.95,2.21])B(hinge,.21,y,.06,1.43,.05,trim)
   barrier(oat(hinge,-.48),oat(hinge,.87),.094)
  }
  for(const y of [2.21,2.6])B(mid,-.48,y,3.05,.085,.055,trim)
  for(const sign of [-1,1])for(let n=0;n<3;n++){
   const a=mid+sign*n*.5
   rod([a,-.48,2.6],[a+sign*.48,-.48,2.21],.024,trim)
  }
  const edge=post+side*3.08
  const end=side<0?-14.18:24.8
  B((edge+end)/2,-.41,-.04,Math.abs(end-edge),.71,top+3.38,paint)
  B((edge+end)/2,-.41,top+3.34,Math.abs(end-edge),.85,.11,0xdbceb8)
  B(edge,-.48,top,.47,.94,3.76,paint)
  barrier(oat(edge,-.45),oat(end,-.45),.37)
  for(let i=0;i<(side<0?3:5);i++){
   const u=edge+side*(2.45+i*3.37)
   B(u,-.795,top+.32,1.32,.08,1.66,0x25312c)
   for(let d=-5;d<=5;d++)B(u+d*.114,-.844,top+.32,.021,.048,1.66,0x596058)
   B(u,-.89,top+2,1.53,.5,.065,0xcdc3ae)
   B(u,-.84,top+.265,1.42,.29,.081,0xaca48b)
  }

 }
 B(post,-.54,top,.255,1.32,3.83,paint)
 barrier(oat(post,-1.04),oat(post,-.08),.15)
 const c=canvas(1536,288)
 c.fillStyle='#142644';c.fillRect(0,0,1536,288)
 c.strokeStyle='#c2bfb1';c.lineWidth=4;c.strokeRect(5,5,1526,278)
 c.textAlign='center';c.fillStyle='#fcf9e6'
 for(const [line,y,h] of [['छात्र क्रियाकलाप केन्द्र',69,60],['STUDENTS ACTIVITY CENTRE',131,63],['शारीरिक शिक्षा अनुभाग',201,52],['PHYSICAL EDUCATION SECTION',260,54]]){
  c.font='600 '+h+'px system-ui, sans-serif';c.fillText(line,768,y,1430)
 }
 B(post,-1.21,top+2.56,6.14,.32,1.15,trim)
 const a=post-3.07,b=post+3.07
 quad(P(a,-1.382,top+3.71),P(b,-1.382,top+3.71),P(b,-1.382,top+2.56),P(a,-1.382,top+2.56),0xffffff,printBoard(c),0,1,1,0)
}
// Original, abstract mural. The scale and saturated colours take cues from
// photos of the OAT. No photographed artwork or text is placed on the walls.
export function stageDetails({P,B,rod,quad}){
 const c=canvas(1536,256),col=['#e2a54d','#178585','#e77755','#f6d688','#435577','#a2be81','#493d56']
 c.fillStyle='#234b55';c.fillRect(0,0,1536,256)
 for(let i=0;i<44;i++){
  const x=i*38,y=129+88*Math.sin(i*.53)
  c.save();c.translate(x,y);c.rotate(i*.49)
  c.fillStyle=col[i%7];c.beginPath();c.ellipse(0,0,106,33,0,0,Math.PI*2);c.fill()
  c.strokeStyle='#23374e';c.lineWidth=5;c.stroke()
  c.fillStyle=col[(i+3)%7];c.beginPath();c.arc(17,1,15,0,Math.PI*2);c.fill();c.restore()
 }
 const art=printBoard(c)
 for(const side of [-1,1]){
  // Mural fascia and a recessed row of shaded panels at stage level.
  const x=side*14.46
  B(x,33.77,-.06,10.8,.31,4.91,0xd7c3a9)
  B(x,31.52,2.61,10.9,4.47,1.76,0xdbc9b4)
  B(x,31.53,4.37,10.93,4.61,.14,0xf2eadb)
  quad(P(x-5.451,29.264,4.37),P(x+5.451,29.264,4.37),P(x+5.451,29.264,2.61),P(x-5.451,29.264,2.61),0xffffff,art,0,1,1,0)
  for(let i=-1;i<=1;i++){
   B(x+i*3.6,33.59,.67,1.77,.12,1.29,0x4b4941)
   B(x+i*3.6,33.53,.64,2,.26,.086,0xe6c9a0)
  }
  for(const offset of [-5.15,-1.72,1.72,5.15])B(x+offset,29.61,0,.19,.24,2.67,0x4b4844)
 }
 // Open steelwork continues from the front gantry to the rear of the stage.
 for(let i=-4;i<=4;i++){
  const x=i*2.08
  rod([x,30.88,7.48],[x,37.3,7.48],.052)
  rod([x,30.88,7.1],[x,37.3,7.1],.046)
  for(let j=0;j<8;j++)rod([x,30.88+j*.8,j%2?7.1:7.48],[x,31.68+j*.8,j%2?7.48:7.1],.033)
 }
 for(const v of [33.04,35.18,37.3])rod([-8.33,v,7.48],[8.33,v,7.48],.058)
 for(const s of [-1,1])rod([8.32*s,37.3,1],[8.32*s,37.3,7.48],.082)
}

// Dark cycle apron, warm pavers and the pale inlaid stripe in the exterior
// view. Project the surface onto the actual sloping terrain, not a new road.
function apron({P,B,rod,quad,barrier,alt,Y}){
 const ground=(x,z,dh=.036)=>P(x,z,alt(...sac(x,z))-Y+dh)
 const slab=(x,z,w,d,c,h)=>quad(ground(x,z,h),ground(x+w,z,h),ground(x+w,z+d,h),ground(x,z+d,h),c)
 for(let j=0;j<15;j++)for(let i=0;i<22;i++){
  const x=-4.1+i*.5,z=-6.5+j*.5
  slab(x,z,.5,.5,i===10?0xd5b58a:[0xa47265,0xa67465,0xab7a6c,0xa97d71][(j*3+i*11+i*j)%4])
 }
 for(let i=0;i<16;i++){
  const v=-15.7+i*.83
  B(6.6,v,alt(...sac(6.6,v))-Y,.24,.83,.195,i%2?0xe1a743:0x343938)
  if(i>=8)B(-4,v,-.014,.25,.84,.184,0xbba899)
 }
 parkedCycles(rod,barrier,sac,[-3.65,-2.37,-1.41,5.76],-8.42,.085)
 parkedCycles(rod,barrier,sac,[5.45],-10.85,.1)
}
// Approximate side access, joined step by step to the front seating.
// The mural and stage props are original artwork, not photo textures.
export function sideAisle({P,B,rod,quad,barrier,oat}){
 const ink=0x752e2a
 B(-22,24.7,-.1,4,28.6,.182,0xc28f74)
 for(let i=0;i<14;i++){
  const h=(i+1)*rise*.5,v=10.4-(i+.5)*tread*.5
  B(-22,v,-.1,4,tread*.5,h+.1,0xb8a493)
  B(-22,v+tread*.25,h-.046,4,.039,.04,0xffedc9)
 }
 B(-22,-.82,0,4.34,.26,3.12,0xd6c6ae)
 B(-22,-.35,-.15,4,.91,2.46,0xb8a493)
 barrier(oat(-24,-.82),oat(-19.83,-.82),.16)
 barrier(oat(-20,10.55),oat(-20,38.91),.15)
 B(-20,24.75,-.12,.16,28.5,2.46,0xddc8ab)
 // A painted fascia with a repeating student performance motif.
 const c=canvas(1536,256)
 c.fillStyle='#174b50';c.fillRect(0,0,1536,256)
 for(let i=0;i<10;i++){
  c.save();c.translate(74+i*154,119+Math.sin(i)*25);c.rotate(Math.sin(i*3.75)*.5)
  c.fillStyle=['#efa24b','#5abbb2','#fb7d57','#ffd377'][i%4]
  c.beginPath();c.ellipse(0,-43,25,26,0,0,Math.PI*2);c.fill()
  c.beginPath();c.moveTo(-83,-60);c.quadraticCurveTo(0,26,83,-53);c.lineTo(18,21);c.lineTo(42,126);c.lineTo(-41,126);c.lineTo(-19,19);c.fill()
  c.restore()
 }
 const fascia=printBoard(c)
 for(let i=0;i<2;i++){
  const z=10.54+i*9.32
  quad(P(-20.1,z+9.32,2.23),P(-20.1,z,2.23),P(-20.1,z,.68),P(-20.1,z+9.32,.68),0xffffff,fascia,0,1,1,0)
 }
 for(let i=0;i<12;i++)rod([-23.46,10.4+i*.73,0],[-23.46,10.4+i*.73,.92],.03,ink)
 for(const h of [.46,.92])rod([-23.46,10.4,h],[-23.46,18.43,h],.035,ink)
}
