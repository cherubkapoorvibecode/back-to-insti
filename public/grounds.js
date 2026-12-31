// Fit court markings to the actual quadrilaterals. Local u is across
// the pitch, v along it. Layout within each footprint is a visual estimate.
import {T,db,PI,TAU,cos,sin,alt,dist,canvas,texture,block,barrier} from './geo.js'
import {stick,box,quad} from './scene.js'
const chalk=0xf2e9d6
const net=(()=>{
 const c=canvas(64);c.fillStyle='white';c.fillRect(0,0,64,5);c.fillRect(0,0,5,64)
 const t=texture(c);t.wrapS=t.wrapT=T.RepeatWrapping
 return new T.MeshBasicMaterial({map:t,vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.82})
})()
export function court(id,angle=0){
 const ring=db.g.find(v=>v[2]===id)[1]
 const p=id===1047600392?[ring[0],ring[1],ring[2],ring[5]]:ring.slice(0,4)
 if(dist(p[0],p[1])>dist(p[1],p[2]))p.push(p.shift())
 const [a,b,c,d]=p,x=(a[0]+b[0]+c[0]+d[0])/4,z=(a[1]+b[1]+c[1]+d[1])/4
 const W=(dist(a,b)+dist(d,c))/2,L=(dist(a,d)+dist(b,c))/2,t=Math.atan2(b[1]-a[1],b[0]-a[0])+angle
 const C=cos(t),S=sin(t),y=alt(x,z)
 const at=(u,v,h=.058)=>{const X=x+u*C-v*S,Z=z+v*C+u*S;return [X,alt(X,Z)+h,Z]}
 const slab=(u,v,h,w,D,H,color)=>box(...at(u,v,h),w,H,D,color,t)
 function stripe(a,b,c,d,w=.1,col=chalk,h=.057){
  const D=Math.hypot(a-c,b-d),n=Math.ceil(D/2)
  const P=(i,j)=>at(a+(c-a)*i/n-j*w*(d-b)/(D*2),b+(d-b)*i/n+j*w*(c-a)/(D*2),h)
  for(let k=0;k<n;k++)quad(P(k,-1),P(k,1),P(k+1,1),P(k+1,-1),col)
 }
 function lineBox(u,v,w,l,t=.098,col=chalk){
  for(let s of [-1,1]){
   stripe(u-w/2,v+s*l/2,u+w/2,v+s*l/2,t,col)
   stripe(u+s*w/2,v-l/2,u+s*w/2,v+l/2,t,col)
  }
 }
 function arc(u,v,r,a=0,b=TAU,w=.096){
  const n=Math.ceil((b-a)*9)
  let q=i=>[u+r*cos(a+(b-a)*i/n),v+r*sin(a+(b-a)*i/n)]
  for(let i=0;i<n;i++)stripe(...q(i),...q(i+1),w)
 }
 return {at,slab,W,L,stripe,lineBox,arc,t,y,x,z,p}
}
function basketball(id){
 const {at:P,stripe,lineBox,slab,arc,t}=court(id)
 for(let k=-7;k<7;k++)stripe(0,k*2.38,0,(k+1)*2.38,18.55,0x436c72,.025)
 for(let k=-7;k<7;k++)stripe(0,k*2,0,(k+1)*2,15.02,0xab6954,.038)
 lineBox(0,0,15,28);stripe(-7.5,0,7.5,0);arc(0,0,1.8)
 for(let s of [-1,1]){
  stripe(0,s*8.2,0,s*14,4.9,0x3f686c,.049)
  lineBox(0,s*11.1,4.88,5.8);arc(0,s*8.2,1.8)
  arc(0,s*12.45,6.71,s===1?PI:0,s===1?TAU:PI)
  for(let u of [-6.71,6.71])stripe(u,s*14,u,s*12.45)
  const base=P(0,s*15.4,0)
  block(base[0],base[2],.22)
  slab(0,s*15.4,0,.265,.31,3.45,0x395358)
  stick(P(0,s*15.4,3.36),P(0,s*12.8,3.45),.079,.08,0x556767)
  stick(P(0,s*15.4,2.4),P(0,s*12.8,3.45),.052,.05,0x47575b)
  slab(0,s*12.8,2.9,1.82,.086,1.06,0xe0e2d3)
  slab(0,s*12.73,3.03,.643,.038,.505,0x984226)
  slab(0,s*12.69,3.07,.56,.029,.412,0xe4e4d9)
  const ring=(i,r,h)=>P(r*cos(i*PI/9),12.38*s+r*sin(i*PI/9),h)
  slab(0,s*12.62,3.012,.18,.198,.052,0xc74724)
  for(let u of [-.858,.858])slab(u,s*12.738,2.95,.043,.015,.953,0x424a48)
  for(let h of [2.95,3.87])slab(0,s*12.738,h,1.74,.015,.039,0x424a48)
  for(let i=0;i<18;i++){
   stick(ring(i,.235,3.05),ring(i+1,.235,3.05),.012,.012,0xe2612e,5)
   for(let k=1;k<4;k++)stick(ring(i,.23-.021*k,3.04-k*.092),ring(i+1,.23-.021*k,3.04-k*.092),.004,.004,0xe6e5d7,4)
   stick(ring(i,.23,3.04),ring(i+2,.152,2.67),.006,.005,0xeeeade,3)
   stick(ring(i,.23,3.04),ring(i-2,.152,2.67),.006,.005,0xeeeade,3)
  }
 }
}
function lawnTennis(id){
 const {at:P,W,L,lineBox,stripe}=court(id)
 const n=3 // Three per bank per IIT Bombay Lawn Tennis.
 // Across the long dimension, using the mapped court bank as the limit.
 for(let k=0;k<n;k++){
  const v=(k-(n-1)/2)*L/n
  lineBox(0,v,23.77,10.97,.072)
  for(let j of [-1,1]){
   stripe(-11.88,v+j*4.115,11.88,v+j*4.115,.078)
   stripe(j*6.4,v-4.115,j*6.4,v+4.115,.078)
   stick(P(0,v+j*6.397,0),P(0,v+j*6.397,1.08),.049,.048,0x35504a)
  }
  stripe(-6.4,v,6.4,v,.078)
  const pt=k=>{const [x,,z]=P(0,v+k);return [x,z]}
  barrier(pt(-6.4),pt(6.4),.14)
  for(let j of [-1,1]){
   const A=P(0,v,.913),B=P(0,v+j*6.4,1.07)
   quad(P(0,v),P(0,v+j*6.4),B,A,0x30382c,net,0,0,122,19)
   stick(A,B,.032,.03,0xf7f2dc,5)
  }
 }
}
function pitch(id,hockey){
 const {W,L,at:P,lineBox,arc,stripe}=court(id)
 const small=id===1046452703
 const len=small?33:hockey?91.4:Math.min(L-1.4,105),w=small?15:hockey?55:Math.min(W-1,68),v=len/2
 lineBox(0,0,w,len,.13);stripe(-w/2,0,w/2,0,.14)
 if(!hockey)arc(0,0,small?3:9.15,0,TAU,.132)
 for(let s of [-1,1]){
  if(small)lineBox(0,(v-2.2)*s,9,4.4,.109)
  else if(!hockey){lineBox(0,(v-8.25)*s,40.32,16.5,.131);lineBox(0,(v-2.75)*s,18.32,5.5,.12)}
  else {arc(0,v*s,14.63,s===1?PI:0,s===1?TAU:PI,.118);stripe(-27.5,(v-22.9)*s,27.5,(v-22.9)*s,.13)}
  const h=small?2:hockey?2.14:2.44,d=small?1.5:hockey?1.83:3.66
  for(const k of [-1,1]){
   const base=P(k*d,s*v,0),top=P(k*d,s*v,h),end=P(k*d,s*(v+1.3),.05)
   stick(base,top,.07,.067,chalk,8);stick(top,end,.034,.034,chalk,5)
   quad(base,end,top,top,0xfff7ea,net,0,0,15,28)
  }
  stick(P(-d,s*v,h),P(d,s*v,h),.064,.065,chalk,8)
  quad(P(-d,s*(v+1.3)),P(d,s*(v+1.3)),P(d,s*v,h),P(-d,s*v,h),0xf1f1e8,net,0,0,d*21,28)
 }
}
function courtNet(id,badminton=false){
 const {at:P,lineBox,stripe}=court(id)
 const w=badminton?3.05:4.5,len=badminton?6.7:9,H=badminton?1.55:2.39
 lineBox(0,0,w*2,len*2,.09)
 for(let j of [-1,1]){
  const v=j*(badminton?1.98:3)
  stripe(-w,v,w,v,.084)
  if(badminton){
   stripe(j*2.59,-len,j*2.59,len,.07)
   stripe(-w,j*5.94,w,j*5.94,.07)
   stripe(0,v,0,j*len,.07)
  }
  const u=j*(w+.43)
  stick(P(u,0,.04),P(u,0,H+.1),.052,.05,0x3b5252,7)
  quad(P(u,0,H-.91),P(0,0,H-.96),P(0,0,H-.05),P(u,0,H),0x303938,net,0,0,w*15,12)
  stick(P(u,0,H),P(0,0,H-.05),.034,.034,chalk)
 }
 const pt=k=>{const [x,,z]=P(k,0);return [x,z]}
 barrier(pt(-w-.43),pt(w+.43),.14)
}
// Club photographs show dark submerged T markings, end blocks and a light
// stone deck. The stripe count, wall ends and fittings are visual estimates.
export const poolTime={value:0}
function pools(id){
 const {at:P,slab:p}=court(id),large=id===556314745,w=large?25:10,l=large?50:15
 const water=new T.ShaderMaterial({
  uniforms:{tm:poolTime,size:{value:new T.Vector2(w,l)}},side:T.DoubleSide,
  vertexShader:`varying vec2 coord;varying vec3 wp;
   void main(){coord=uv;wp=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 coord;varying vec3 wp;uniform vec2 size;uniform float tm;
   void main(){
    vec2 p=(coord-.5)*size;
    float a=sin(p.x*8.+1.8*tm+2.*sin(p.y*4.2-tm)+cos(p.x*3.6+p.y));
    float b=cos(p.y*11.-2.*tm+sin(p.x*4.9+tm)+.88*a);
    float c=cos(p.x*22.+p.y*14.+1.5*a+tm*2.1);
    vec2 floorPos=p+.042*vec2(a+c*.32,b+a);
    vec3 eye=normalize(cameraPosition-wp);
    float slope=1.-abs(eye.y);
    float lane=abs(mod(floorPos.x,2.5)-1.25);
    float endLine=abs(floorPos.y)-23.;
    float blur=.024+.002*distance(wp,cameraPosition);
    float stripe=min(max(lane-.126,endLine),max(lane-.49,abs(endLine)-.13));
    float m=(1.-smoothstep(-blur,blur,stripe))*step(24.,size.x);
    vec3 water=mix(vec3(.031,.41,.60),vec3(.012,.081,.158),m*.86);
    water+=.042*(a+b)+.084*pow(1.-abs(.48*(a+b)),7.);
    water=mix(water,vec3(.29,.59,.75),.48*pow(slope,3.));
    float spec=max(0.,dot(reflect(-eye,normalize(vec3(.16*a+.07*c,1.,.18*b))),normalize(vec3(.27,1.,-.22))));
    water+=.23*pow(spec,38.)+.08*smoothstep(1.38,1.9,b+c);
    gl_FragColor=vec4(water,1.);
    #include <colorspace_fragment>
   }`
 })
 quad(P(-w/2,-l/2,.084),P(w/2,-l/2,.084),P(w/2,l/2,.084),P(-w/2,l/2,.084),0xffffff,water)
 for(const s of [-1,1]){
  p(0,s*(l/2+.15),-.13,w+.6,.30,.293,0xe4ddc9)
  p(s*(w/2+.15),0,-.13,.30,l,.293,0xe4ddc9)
 }
 // Avoid rendering a floor across the water.
 const deck=(u,v,w,d)=>{
  const nx=Math.ceil(w/1.34),nz=Math.ceil(d/1.34)
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
   const x=u+((i+.5)/nx-.5)*w,z=v+((j+.5)/nz-.5)*d,a=w/nx*.498,b=d/nz*.498
   quad(P(x-a,z-b,.052),P(x+a,z-b,.052),P(x+a,z+b,.052),P(x-a,z+b,.052),[0xc7bdae,0xd5cbbe,0xcec3b5][(i*7+j*13+i*j)%3])
  }
 }
 if(!large){
  deck(0,8.75,17,2.5);deck(0,-8.75,17,2.5)
  deck(6.75,0,3.5,15);deck(-6.75,0,3.5,15)
  return
 }
 for(const s of [-1,1]){
  deck(s*14.82,0,4.64,50);deck(0,s*27.3,34.3,4.6)
  for(let k=0;k<10;k++){
   const u=(k-4.5)*2.5
   p(u,s*25.38,.095,.29,.36,.445,0x6e736d)
   p(u,s*25.38,.54,.65,.693,.087,0xf5f2e8)
   p(u,s*25.38,.627,.59,.65,.021,0x417a92)
  }
  // Curved ladder rails in the corners of the pool.
  for(const x of [-1,1])for(const k of [-.27,.27]){
   const rail=h=>P(x*(12.5+.47*cos(h)),s*22+k,.148+.73*sin(h))
   for(let i=0;i<11;i++)stick(rail(i*PI/11),rail((i+1)*PI/11),.027,.027,0xb6c3c0,7)
  }
  for(const u of [-13.2,13.2])stick(P(u,s*20,.06),P(u,s*20,2.1),.03,.032,0x898d85,8)
  const rope=u=>P(u,s*20,1.83+.25*(u/13.2)**2)
  for(let k=0;k<52;k++){
   const u=-13.2+k*26.4/52
   stick(rope(u),rope(u+26.4/52),.008,.008,0xd4d1c6,4)
   const a=rope(u+.08),b=rope(u+.41),v=P(u+.24,s*20,1.55+.25*(u/13.2)**2)
   quad(a,b,v,v,k%2?0xd6e4eb:0x3e6589)
  }
 }
 // The eastern wall behind the smaller pool is visible in the club photos.
 for(let i=0;i<16;i++){
  const z=-26+3.25*i
  p(30.79,z,.0,.16,3.26,2.32,0xcac1ae)
  p(30.79,z-1.61,0,.26,.21,2.41,0x766e61)
 }
 const flat=v=>{const [x,,z]=P(30.79,v);return [x,z]}
 barrier(flat(-27.6),flat(24.3),.14)
}
// The mapped cricket ground is a ring, not a surveyed wicket. Place
// the illustrative strip at its centre, parallel to the adjacent pitches.
function cricket(){
 const ring=db.g.find(g=>g[2]===723515098)[1].slice(0,-1)
 const mid=i=>{const a=ring.map(p=>p[i]);return (Math.min(...a)+Math.max(...a))/2}
 const x=mid(0),z=mid(1),angle=.326
 const point=(u,v,h=.061)=>{
  const X=x+u*cos(angle)-v*sin(angle),Z=z+v*cos(angle)+u*sin(angle)
  return [X,alt(X,Z)+h,Z]
 }
 function rect(a,b,c,d,h,col){
  const p=(u,v)=>point(u,v,h)
  quad(p(a,b),p(a,d),p(c,d),p(c,b),col)
 }
 for(let k=-12;k<12;k++)rect(-1.525,k,1.525,k+1,.039,k%2?0xb59b72:0xb8a077)
 for(let s of [-1,1]){
  for(let k of [-1,1])rect(k*1.32-.033,s*8.84,k*1.32+.033,s*11.5,.07,chalk)
  for(let [v,w] of [[10.06,1.32],[8.84,1.89]])rect(-w,s*v-.04,w,s*v+.04,.072,chalk)
  for(let i=-1;i<=1;i++)stick(point(i*.097,s*10.06,.026),point(i*.097,s*10.06,.75),.02,.019,0xead4a3,6)
  stick(point(-.108,s*10.06,.756),point(.108,s*10.06,.756),.014,.014,0xe8d5a2,6)
 }
}
// Small hostel pitches are not regulation grounds. Preserve the outline
// and fit one practice basket and two short cricket strips inside the yards.
function hostelGames(){
 const pos=(x,z,t)=>(u,v,y=.063)=>{
  const a=x+u*cos(t)-v*sin(t),b=z+u*sin(t)+v*cos(t)
  return [a,alt(a,b)+y,b]
 }
 for(const [x,z] of [[-279,-520],[-338,-552]]){
  const P=pos(x,z,.109)
  for(let i=-11;i<11;i++)quad(P(i,-1.42),P(i,1.42),P(i+1,1.42),P(i+1,-1.42),0xb3956b)
  for(const s of [-1,1]){
   for(const v of [-.1,0,.1])stick(P(s*10,v),P(s*10,v,.79),.021,.021,chalk)
   stick(P(s*10,-.11,.793),P(s*10,.11,.793),.016,.016,chalk)
   for(const j of [8.81,10])stick(P(s*j,-1.39,.084),P(s*j,1.39,.084),.039,.039,chalk)
  }
 }
 const P=pos(-376.8,-552.35,.109)
 for(const u of [-7,7])stick(P(u,-8),P(u,8),.044,.044,chalk)
 for(const v of [-8,8])stick(P(-7,v),P(7,v),.044,.044,chalk)
 for(const u of [-2.42,2.42])stick(P(u,-8),P(u,-2.2),.055,.055,chalk)
 stick(P(-2.42,-2.2),P(2.42,-2.2),.05,.05,chalk)
 stick(P(0,-8.41),P(0,-8.41,3.46),.104,.086,0x354343)
 stick(P(0,-8.41,3.34),P(0,-6.86,3.32),.067,.057,0x354343)
 box(...P(0,-6.86,2.89),1.82,1.05,.093,chalk,.109)
 box(...P(0,-6.8,3.05),.67,.51,.052,0xb44827,.109)
 box(...P(0,-6.75,3.09),.57,.43,.051,chalk,.109)
 for(let j=0;j<20;j++){
  const hoop=(a,r=.23,y=3.05)=>P(r*cos(a*PI/10),-6.48+r*sin(a*PI/10),y)
  stick(hoop(j),hoop(j+1),.016,.016,0xc04421)
  stick(hoop(j),hoop(j+3,.13,2.71),.007,.007,chalk)
 }
}
export function grounds(){
 hostelGames()
 cricket()
 for(let id of [723515096,723515095,1047600392])courtNet(id)
 courtNet(1047600394,true)
 pitch(1046452703,false)
 for(const id of [723515094,723515097])basketball(id)
 for(const id of [52511855,52514275])lawnTennis(id)
 pitch(622224643,false);pitch(659864925,true)
 for(const id of [556314745,556314746])pools(id)
}
