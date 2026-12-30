import {pavements} from './pavements.js'
// Main Gate. Bases and axes follow the existing lane data. The offset of
// the wall, building sections and metalwork are visual estimates from the
// independently published photos linked in sources.html. No image assets.
import {T,db,alt,cos,sin,PI,TAU,corners,canvas,texture,barrier,shade,mix} from './geo.js'
import {box,quad,stick,gateFoliage} from './scene.js'
const chalk=0xece9dd,granite=0xb2aa98,metal=0x423e35,dark=0x232922,blue=0x143978
const way=id=>db.r.find(r=>r[4]===id)[2]
const angle=([x,z],[X,Z])=>Math.atan2(Z-z,X-x)
const at=(a,b,t)=>a.map((x,i)=>mix(x,b[i],t))
function frame([x,z],a){
 const c=cos(a),s=sin(a),y=alt(x,z)
 const map=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
 const pt=(u,v,h)=>{const [X,Z]=map(u,v);return [X,y+h,Z]}
 const slab=(u,v,h,w,d,H,col)=>box(...pt(u,v,h),w,H,d,col,a)
 const solid=(u,v,w,d)=>{const wide=w>d,b=wide?(w-d)/2:0,e=wide?0:(d-w)/2
  barrier(map(u-b,v-e),map(u+b,v+e),Math.min(w,d)*.54)}
 function label(u,v,h,w,H,paint){
  const ctx=canvas(Math.min(2048,Math.ceil(2048*w/H)),Math.min(2048,Math.ceil(2048*H/w)))
  ctx.scale(ctx.canvas.width/1000,ctx.canvas.height/(1000*H/w))
  paint(ctx,1000*H/w)
  const mat=new T.MeshLambertMaterial({map:texture(ctx),side:T.DoubleSide})
  mat.map.anisotropy=8
  quad(pt(u-w/2,v,h),pt(u+w/2,v,h),pt(u+w/2,v,h+H),pt(u-w/2,v,h+H),0xffffff,mat)
 }
 return {map,pt,slab,solid,label}
}
function lettering(c,txt,y,size,col,width=946){
 c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
 c.font='bold '+size+'px Arial, "Kohinoor Devanagari", sans-serif'
 const scale=width/c.measureText(txt).width
 c.save();c.translate(500,y);c.scale(scale,1);c.fillText(txt,0,0);c.restore()
}
// Simplified white gear and lotus on the blue plaque. Fine lettering omitted.
function plaque(c,h){
 c.fillStyle='#193f88';c.fillRect(0,0,1000,h)
 c.strokeStyle=c.fillStyle='#e3e5db';c.lineWidth=15;c.lineJoin='round'
 c.save();c.translate(500,h*.456);c.beginPath()
 for(let i=0;i<16;i++)for(const [f,r] of [[0,348],[.21,348],[.29,406],[.71,406],[.79,348]]){
  const t=(i+f)*TAU/16;c.lineTo(r*cos(t),r*sin(t))
 }
 c.closePath();c.stroke()
 c.beginPath();c.arc(0,0,306,0,TAU);c.stroke()
 for(let i=-2;i<=2;i++){
  c.save();c.translate(0,26);c.rotate(i*.62);c.beginPath()
  c.moveTo(0,0);c.quadraticCurveTo(-63,-66,0,-163);c.quadraticCurveTo(63,-66,0,0);c.fill();c.restore()
 }
 c.fillRect(-154,41,308,13)
 for(let i of [0,1]){c.beginPath();c.arc(0,842,559+i*80,-2.02,-1.12);c.stroke()}
 c.restore()
}
function nameplate(base,a){
 const {pt,slab:B,label:L,solid}=frame(base,a)
 // Pale stone surround with an inset, three-language face.
 // User photograph. 472 px overall, 382 px inset, top band 33 px.
 B(0,0,-.31,8.18,1.04,3.11,granite);solid(0,0,8.18,1.04)
 B(0,0,2.79,8.22,1.06,.036,0xb2a998)
 for(let side of [-1,1]){
  B(side*3.7,.53,-.09,.78,.17,2.88,0xc4bdac)
  for(let h of [.39,1.19,1.98])B(side*3.7,.618,h,.778,.009,.011,0x92897c)
 }
 B(0,.526,2.23,6.62,.17,.56,0xccc4b4)
 B(0,.555,.04,6.62,.11,.39,0x8b7c6c)
 for(let j=-3;j<=3;j++)B(1.09*j,.612,2.24,.009,.008,.55,0x9e988b)
 L(0,.524,.39,6.62,1.84,(c,h)=>{
  const bg=c.createLinearGradient(0,0,0,h)
  bg.addColorStop(0,'#a9a18c');bg.addColorStop(.045,'#e5dece');bg.addColorStop(.4,'#fcfaf2');bg.addColorStop(1,'#e3dac6')
  c.fillStyle=bg;c.fillRect(0,0,1000,h)
  for(const [s,y,sz,w] of [['भारतीय तंत्रज्ञान संस्था मुंबई',74,45,468],['भारतीय प्रौद्योगिकी संस्थान मुंबई',136,45,537],['INDIAN INSTITUTE OF TECHNOLOGY BOMBAY',194,40,863]]){
   c.shadowColor='#473e3377';c.shadowBlur=4;c.shadowOffsetY=4
   lettering(c,s,y+2,sz,'#242628',w)
   c.shadowColor='transparent';lettering(c,s,y,sz,'#303847',w)
  }
 })
 B(0,.66,1.99,1.04,.21,.88,blue);L(0,.77,1.99,1.04,.88,plaque)
 // Freestanding letters are specific to the reference, not a present-day claim.
 const c=canvas(2048,148);c.scale(2.048,2.048)
 lettering(c,'IIT BOMBAY DIAMOND JUBILEE',37,68,'white',992)
 const text=new T.MeshLambertMaterial({map:texture(c),side:T.DoubleSide,alphaTest:.45})
 text.shadowSide=T.DoubleSide
 for(let [v,col] of [[.354,0x53514c],[.364,0x9b988e],[.374,0xfdfbfd]]){
  quad(pt(-3.17,v,2.79),pt(3.17,v,2.79),pt(3.17,v,3.25),pt(-3.17,v,3.25),col,text)
 }
 B(0,1.04,.025,7.84,1.03,.18,0x9f7259);B(0,1.08,.19,7.68,.82,.04,0x665747)
 for(let i=-27;i<=27;i++){
  const x=i*.138
  B(x,1.48,.2,.021,.026,.341,0xaca896)
  stick(pt(x,1.48,.54),pt(x,1.48,.578),.023,.002,0xb2ac95,5)
 }
 B(0,1.48,.444,7.5,.028,.019,0x9d9989)
 solid(0,1.08,7.78,.92)
 shade(...base,6,.48)
}
// Short, photo-visible portion of the roadside boundary and raised paving.
function threshold(pos,a){
 const {slab:B,solid,map}=frame(pos,a)
 B(0,1.39,-.36,8.17,3.68,.421,0xa77e68)
 for(let i=-8;i<=8;i++){
  B(i*.473,3.22,-.31,.468,.167,.366,i%2?0x3c3836:0xe3b24a)
 }
 for(let i=-4;i<=4;i++)B(i*.88,2.35,.065,.009,1.54,.006,0x825d47)
 for(let j=0;j<4;j++)B(0,1.67+j*.41,.065,7.97,.009,.006,0x825d47)
 // Only the short return visible beyond the entry marker is evidenced.
 B(-15.44,-.5,-.42,4.86,.48,2.38,0xb9b09a)
 for(let j of [-1,0,1])B(-15.44+j*1.23,-.256,-.15,.011,.012,2.08,0x918877)
 B(-15.44,-.246,.31,4.84,.015,.013,0x877c70)
 B(-15.44,-.5,1.94,4.93,.54,.075,0xa69e8c)
 solid(-15.44,-.5,4.86,.48)
}
function marker(pos,a,entry){
 const {slab:B,solid,label:L}=frame(pos,a)
 B(0,0,-.18,1.29,1.22,2.2,0xada899);solid(0,0,1.29,1.22)
 B(0,0,2,1.35,1.28,.07,granite)
 B(0,0,2.01,.152,.15,.45,dark)
 B(0,0,2.28,.89,.78,2.83,chalk)
 L(0,.396,4.12,.89,.99,plaque)
 L(0,.396,2.28,.89,1.84,(c,h)=>{
  c.fillStyle='#f6f4e8';c.fillRect(0,0,1000,h)
  for(const [str,y,w] of [['भारतीय',115,490],['प्रौद्योगिकी',305,635],['संस्थान मुंबई',495,824],['INDIAN INSTITUTE',716,900],['OF TECHNOLOGY',866,830],['BOMBAY',1016,480],['2',1411,366],['मुख्य द्वार',1776,581],['MAIN GATE',1946,780]])
   lettering(c,str,y,str==='2'?610:142,'#1e2e48',w)
 })
 B(0,.642,1.11,.86,.089,.88,blue)
 L(0,.694,1.11,.86,.88,(c,h)=>{
  c.fillStyle='#153981';c.fillRect(0,0,1000,h)
  lettering(c,entry?'अन्दर':'बाहर',282,302,'white',809)
  lettering(c,entry?'IN':'OUT',715,347,'white',entry?460:781)
 })
}
function leaf(pos,yaw){
 const {slab:B,solid}=frame(pos,yaw)
 for(let i=-3;i<=3;i++)B(0,i*.48,.09,.068,.055,1.68,metal)
 for(let i=0;i<9;i++)B(0,0,.11+i*.204,.08,2.98,.066,metal)
 for(let i of [-1,1])B(0,i*1.52,.02,.11,.12,1.86,dark)
 solid(0,0,.12,3.11)
}
function building(pos,a,width,depth,top){
 const {slab:B,solid}=frame(pos,a)
 solid(0,0,width,depth)
 B(0,0,-.42,width,depth,1.45,0xb4ae91)
 B(0,0,.92,width+.09,depth+.09,.115,0x837c65)
 B(0,0,1,width-.16,depth-.16,top-1.1,0x273333)
 for(let side of [-1,1]){
  for(let j of [-1,1])B(side*(width-.24)/2,j*(depth-.24)/2,-.3,.29,.29,top+.3,0xcac5ac)
  B(0,side*depth*.49,1.09,.065,.085,top-1.09,0x4b5146)
  for(let k=-1;k<=1;k++)B(side*width*.49,k*depth/4,1,.074,.071,top-1,0x4b5146)
  B(side*width*.49,0,2.24,.095,depth,.068,0x54584b)
 }
 B(0,0,top-.45,width+.42,depth+.52,.51,0xbbb699)
 B(0,0,top-.51,width+.39,depth+.51,.068,0x514f41)
 shade(...pos,width*1.4,.47)
}
function checkpoint(origin,a){
 const {map,pt,slab:B,solid,label}=frame(origin,a)
 const width=24.7,mid=7.0,top=5.75,side=0xd2cbb4
 // The central glazed span is behind the freestanding street sign.
 const glass=new T.MeshLambertMaterial({transparent:true,opacity:.38,depthWrite:false,side:T.DoubleSide})
 B(mid,6.8,top-.46,width,.42,.62,0xdad6c8)
 B(mid,6.83,top+.16,width+.054,.485,.068,0x928f80)
 B(10.1,6.8,top+.224,4.64,.15,.56,0x19739d)
 label(10.1,6.881,top+.224,4.64,.56,(c,h)=>{
  c.fillStyle='#19658c';c.fillRect(0,0,1000,h)
  lettering(c,'INDIAN INSTITUTE OF TECHNOLOGY BOMBAY',37,37,'#eeeae2',904)
  lettering(c,'DIAMOND JUBILEE',87,38,'#eeeae2',399)
 })
 B(mid,-6.8,top-.39,width,.35,.55,0xccc9bc)
 for(let j=0;j<=18;j++){
  let u=mid-width/2+width*j/18
  B(u,0,top-.184,.084,13.38,.23,0xafa994)
  if(j<18){
   const v=u+width/18
   quad(pt(u,6.58,top),pt(v,6.58,top),pt(v,-6.58,top),pt(u,-6.58,top),0xb6cacc,glass)
   B(v,7.014,top-.45,.012,.014,.6,0x9e998a)
  }
 }
 for(let v of [-6.27,-3.1,0,3.1,6.27])B(mid,v,top-.29,width,.145,.209,0xb1ae9f)
 // Sides of the entry and exit openings, with piers around the median.
 for(let u of [-4.51,4.48,9.78,18.62]){
  for(let v of [-6.01,5.9]){
   B(u,v,-.44,.52,1.15,top+.19,side)
   B(u,v,-.29,.58,1.2,.65,0x86816c)
   solid(u,v,.53,1.15)
  }
  B(u,0,top-.58,.55,13.25,.38,side)
 }
 building(map(-6.95,.68),a,4.35,9.98,4.76)
 B(-6.78,.65,4.68,5.64,12.16,.78,0xd1c9b3)
 B(-6.78,.61,4.64,5.6,12.12,.085,0xaca48c)
 building(map(-4.61,-4.65),a,1.53,2.48,3.25)
 building(map(4.66,-4.65),a,1.53,2.48,3.27)
 // Low steel rail sections at the checkpoint, kept clear of the junction.
 for(let i=0;i<=8;i++)B(4.16,6.2-i,0,.044,.043,.99,0x87877b)
 for(let h of [.44,.94])B(4.16,2.2,h,.05,8,.046,0xadad9e)
 solid(4.16,2.2,.08,8.07)
}
// Only a fence outline is tagged here. The neutral height and wire
// representation are schematic. Never fence untagged campus outlines.
function gardenFence(){
 const garden=db.g.find(q=>q[2]===1366187569)
 if(!garden)return
 corners(garden[1],(x,z,X,Z,d,a)=>{
  barrier([x,z],[X,Z],.11)
  let p=(k,h)=>[mix(x,X,k),alt(mix(x,X,k),mix(z,Z,k))+h,mix(z,Z,k)]
  for(let h of [.3,.65,1.02])stick(p(0,h),p(1,h),.019,.019,0x606158)
  for(let i=0,n=Math.ceil(d/2.6);i<n;i++)stick(p(i/n,-.06),p(i/n,1.08),.044,.044,0x686655)
 })
}
export function arrival(){
 const entry=way(1076229509),exit=way(622415793)
 const a=angle(entry[1],entry[2])+PI/2
 const origin=at(entry[1],entry[2],.55)
 const {map}=frame(origin,a)
 const front=angle(entry[0],exit[4])
 nameplate(at(entry[0],exit[4],.506),front)
 gateFoliage(at(entry[0],exit[4],.506),front)
 threshold(at(entry[0],exit[4],.506),front)
 marker(map(-4.45,42.71),front,true)
 marker(map(20.3,34.42),front,false)
 for(let [u,v] of [[-3.79,40.77],[3.85,38.08],[12.19,35.21],[19.63,32.57]])leaf(map(u,v),u<8?a:a-.06)
 checkpoint(map(0,13.4),a)
 pavements()
 gardenFence()
}
