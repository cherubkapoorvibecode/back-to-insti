import {hallFloor,courtCut,paintSport,sac} from './sports-layout.js'
import {roadColour} from './road-materials.js'
import * as T from './vendor/three.module.min.js'
export {T}
export const PI=Math.PI, TAU=2*PI, sin=Math.sin,cos=Math.cos,clamp=(v,l,h)=>Math.max(l,Math.min(h,v)),dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),mix=(a,b,t)=>a+(b-a)*t
let seed=99479
export function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
export const pick=a=>a[Math.floor(rand()*a.length)],rng=(l,h)=>mix(l,h,rand())
export function canvas(w,h=w){let a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')}
export function texture(c,srgb=true){let t=new T.CanvasTexture(c.canvas);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
export const db=await (await fetch('./campus.json')).json(),{nx,nz,h}=db
// Old SAC is tagged as a single building enclosing two *outdoor*
// courts. Show their mapped boundaries and project their short ends onto
// the eastern edge of the complex. The open apron is an estimate.
{
 const ring=db.b.find(b=>b[0]===52511856)[2]
 const [a,b]=ring.slice(1,3),v=db.g.find(g=>g[2]===723515096)[1],m=db.g.find(g=>g[2]===723515095)[1]
 const edge=([x,z])=>{
  const X=b[0]-a[0],Z=b[1]-a[1],k=((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z)
  return [a[0]+k*X,a[1]+k*Z]
 }
 ring.splice(2,0,edge(m[1]),m[2],v[0],v[1],edge(v[2]))
 courtCut(ring)
}
export function alt(x,z){
 const u=clamp((x+2480)*.1,0,nx-1.001),v=clamp((z+2020)*.1,0,nz-1.001),i=u|0,j=v|0,n=j*nx+i
 // Match PlaneGeometry's diagonal so feet, kerbs and trails meet the mesh.
 const a=u-i,b=v-j
 return .1*(a+b<=1?h[n]*(1-a-b)+h[n+1]*a+h[n+nx]*b:
  h[n+nx+1]*(a+b-1)+h[n+nx]*(1-a)+h[n+1]*(1-b))
}
export function box2(p){let x=1e6,z=x,X=-x,Z=-x;for(let [a,b] of p){x=Math.min(a,x);X=Math.max(a,X);z=Math.min(b,z);Z=Math.max(b,Z)}return [(x+X)/2,(z+Z)/2,X-x,Z-z]}
export function corners(p,fn){for(let i=1;i<p.length;i++){let a=p[i-1],b=p[i],d=dist(a,b);if(d>.05)fn(...a,...b,d,Math.atan2(b[1]-a[1],b[0]-a[0]))}}
export function path(c,p){c.beginPath();for(let [x,z] of p)c.lineTo(x,z)}
export const left=-1480,top=-1120,span=2304
// Binary masks stay in local coordinates, in metres, east +x, south +z.
// Reduce GPU memory on narrow screens. Only the colour textures vary.
 // Walkability, map, paths and canopy masks retain their full resolution.
const paintSize=Math.min(innerWidth,innerHeight)<600?2560:4096
export const mk=canvas(span),lc=canvas(paintSize),mc=canvas(2304),paving=canvas(paintSize)
for(let c of [mk,lc,mc,paving]){c.scale(c.canvas.width/span,c.canvas.width/span);c.translate(-left,-top);c.lineCap='round';c.lineJoin='round'}
const fill=(c,col)=>{c.fillStyle=col;c.fill()},bg=(c,col)=>{c.fillStyle=col;c.fillRect(left,top,span,span)}
export function stroke(c,p,col,w,dashes=[]){c.setLineDash(dashes);c.lineWidth=w;c.strokeStyle=col;path(c,p);c.stroke();c.setLineDash([])}
bg(lc,'#758653');bg(mc,'#c6d4bb');bg(mk,'#000')
for(let p of db.c){path(mc,p);fill(mc,'#e4e8d5');path(mk,p);fill(mk,'#600000');stroke(mk,p,'#600000',6)}
for(let p of [...db.water,db.pond]){for(let c of [mk,lc,mc]){path(c,p);fill(c,c===mc?'#80b8c2':c===lc?'#5a8878':'#000')}}
// Canopy height maxima are estimates of stands, not a tree inventory.
export const [crowns,woodland,roadCanopy]=await Promise.all(['./canopy.json','./materials/woodland.json','./materials/road-canopy.json'].map(async url=>(await fetch(url)).json()))
// The height raster records canopy, not surveyed trunk positions. These
// two inferred stems land in Jalvihar pond and on the Café 92 footpath.
// Keep raw indices stable for woodland.skirt and roadCanopy parent links.
export const supportsStem=([x,z])=>!(x===-67&&z===342||x===90&&z===-2)
export const visibleCrowns=crowns.filter(supportsStem)
for(const [x,z,h,r] of woodland.groups){
 mc.beginPath();mc.arc(x,z,r*.94,0,TAU);fill(mc,'#357a443d')
 lc.beginPath();lc.arc(x,z,r*.92,0,TAU);fill(lc,'#26462036')
}
for(let [x,z,h,r] of visibleCrowns){
 mc.beginPath();mc.arc(x,z,Math.min(r,h*.43),0,TAU);fill(mc,'#5c925039')
 lc.beginPath();lc.arc(x,z,Math.min(r,h*.51),0,TAU);fill(lc,'#33492947')
}
for(let [n,p,id] of db.g){
 if(id===723516622||id===622819501||n==='park'||n==='forest'||n==='wood')continue
 let hard=/tennis|badminton|basketball|parking|volley/.test(n)
 path(lc,p);fill(lc,[723515095,723515096].includes(id)?'#a7825e':n==='tennis'?'#60837b':hard?'#9a8c78':n.startsWith('swimming')?'#489daf':'#93a35e')
 path(mc,p);fill(mc,hard?'#c1bda7':'#9eb982')
 path(mk,p);fill(mk,'#602000')
 if(hard&&n!=='parking')stroke(lc,p,'#eee2c6',.25)
}
const hockey=db.g.find(g=>g[2]===659864925)
if(hockey)stroke(lc,hockey[1],'#e2e4c6',.33)
paintSport(lc,mc)
function area(p,col,mapColor,maskColor){
 for(let [c,v] of [[lc,col],[mc,mapColor],[mk,maskColor]])if(v){path(c,p);fill(c,v)}
}
// South lawn bounded by PC Saxena and the pedestrian spine. North is OSM garden 556314754.
area([[42,-86],[106,-91],[109,-55],[43,-51]],'#759244','#a5c783','#602000')
area([[41,-134],[99,-140],[102,-104],[44,-99]],'#698839','#a5c783','#602000')
// The front step and side apron in the 2025 Café 92 photo. Leave the
// cycle path and routing layer in the original positions.
area([[92.3,-3.8],[102.3,-3.8],[102.3,-12],[104,-12],[104,-3.7],[102.9,-2],[102.7,.9],[92,.9]],'#b8ab95','#ebe2c9',null)
// Visual bounds of the entrance paving seen from the front. No new road links.
export const hallPoint=(u,v)=>[-39.38+.55675*u+.83069*v,-11.03+.83069*u-.55675*v]
area([[38,-98.6],[46,-99.3],[46.3,-86.3],[38.9,-85.7]],'#968879','#fbf4e5','#bfc000')
area([[-16,0],[16,0],[16,16],[5,16],[5,50],[-5,50],[-5,16],[-16,16]].map(([u,v])=>hallPoint(u,v)),'#827d76','#fbf4e5','#bfc000')
for(let [id,n,p,l,t,holes,inc] of db.b){
 if(!inc)continue
 for(let c of [mk,mc,lc]){path(c,p);for(let ring of holes){c.moveTo(...ring[0]);for(let q of ring)c.lineTo(...q)}
 c.fillStyle=c===mk?'#000':c===mc?t===4?'#867268':'#aba89d':'#485332';c.fill('evenodd')}
 for(let v of [2,5,9])stroke(lc,p,'#27342326',v)
}
const roads=[...db.r].sort((a,b)=>a[1]-b[1])
for(let i of [0,1])for(let [n,w,p,f,id] of roads){
 if(i===0){stroke(lc,p,f?'#9c907c':'#a29680',w+(f?.43:1.12));stroke(mc,p,f?'#fcfaec':'#ccc9b7',w+2)}
 if(i===1){
 // OSM service drive width includes the unpaved shoulders. A narrower
 // running surface at H2 follows the archived gate photo and the second map.
 if(id===556314742)stroke(paving,p,'#a39480',w)
 stroke(paving,p,roadColour(id,f),id===556314742?4.6:w)
 stroke(lc,p,f?'#c6b8a4':id===52511318||id===52511340?'#86776a':'#666460',w-.58);stroke(mc,p,f?'#fffdf2':'#fffef9',w);stroke(mk,p,f?'#bfc000':'#ffff00',w)}

}
// Approximate loss of skylight at the foot of mapped walls. This only
// changes the ground albedo. The travel mask remains independent.
for(const [id,,p,l,,holes,inc] of db.b)if(inc&&id!==52511749){
 for(const ring of [p,...holes]){
  for(const [w,c] of [[.9,'#1d211a52'],[2.3,'#1c241b33'],[5,'#1b281925'],[Math.min(l*2.4,16),'#27312a1b']])stroke(lc,ring,c,w)
 }
}
// Gate forecourt visible in the supplied photo. Matte surface only. Keep
// travel and route masks on the original JVLR and gate ways.
const apron=[[154,751.1],[167.3,740.2],[174.3,755.7],[159.7,768.8],[150.9,772.8],[144.3,759.6]]
path(paving,apron);fill(paving,'#686360')
path(lc,apron);fill(lc,'#686360')
for(let b of db.b)if(b[6]){path(mk,b[2]);for(let h of b[5]){mk.moveTo(...h[0]);for(let q of h)mk.lineTo(...q)}mk.fillStyle='#000';mk.fill('evenodd')}
for(let p of [...db.water,db.pond]){path(mk,p);fill(mk,'#000')}
// Water surfaces cannot be walked or driven across.
for(const [kind,ring] of db.g)if(kind==='swimming_pool'){path(mk,ring);fill(mk,'#000');path(mc,ring);fill(mc,'#78bcc5')}
// Do not paint ground foliage through the reconstructed cycle apron.
const cycleStand=[sac(-1.6,-16.5),sac(6.55,-16.5),sac(6.55,-6.3),sac(-4.08,-6.3),sac(-4.08,-8.7),sac(-1.6,-10)]
path(paving,cycleStand);fill(paving,'#635e58')
area(cycleStand,'#635e58',null,'#712000')
area([sac(-4.1,-6.52),sac(6.56,-6.52),sac(6.56,.95),sac(-4.1,.95)],null,null,'#712000')
area(hallFloor,'#45453a','#978f84','#000')
stroke(mc,hallFloor,'#827a6d',.75)
const mask=mk.getImageData(0,0,span,span).data
export function surface(x,z,k=0){let i=Math.floor(x-left),j=Math.floor(z-top);return i<0||i>=span||j<0||j>=span?0:mask[(i+j*span)*4+k]}
// Prevent vegetation and vehicles occupying buildings or water.
export const map=mc.canvas
// Solid objects visible in the foreground use the same mask as routing.
export function barrier(a,b,r=.44){
 let n=Math.ceil(dist(a,b)*3)
 for(let k=0;k<=n;k++){
  let x=mix(a[0],b[0],k/n),z=mix(a[1],b[1],k/n)
  for(let u=Math.floor(x-r);u<=x+r;u++)for(let v=Math.floor(z-r);v<=z+r;v++){
   if(Math.hypot(x-u-.5,z-v-.5)<r+.37)mask[4*((v-top)*span+u-left)]=0
  }
 }
}
export function block(x,z,r){
 for(let u=Math.floor(x-r);u<=x+r;u++)for(let v=Math.floor(z-r);v<=z+r;v++)
 if(Math.hypot(x-u-.5,z-v-.5)<r+.35&&surface(u,v)<175&&surface(u,v)>0)mask[4*((v-top)*span+u-left)]=0
}
const upperPath=db.r.find(r=>r[4]===723548723)[2]
export function trailDistance(x,z){
 let nearest=Infinity
 for(let i=1;i<upperPath.length;i++){
  const [a,b]=upperPath[i-1],dx=upperPath[i][0]-a,dz=upperPath[i][1]-b
  const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
  nearest=Math.min(nearest,Math.hypot(x-a-dx*t,z-b-dz*t))
 }
 return nearest
}
export function allowed(x,z,r=.39){return surface(x,z)&&surface(x-r,z)&&surface(x+r,z)&&surface(x,z-r)&&surface(x,z+r)}
export function near(x,z,r=80,level=175){
 for(let a=0;a<r;a++)for(let i=0;i<=a*7;i++){let t=i*TAU/(a*7||1),u=x+a*cos(t),v=z+a*sin(t);if(surface(u,v)>=level&&allowed(u,v,1.18))return [u,v]}
 return [x,z]
}
export function shade(x,z,r,deep=.3){
 let v=lc.createRadialGradient(x,z,.05,x,z,r);v.addColorStop(0,'rgba(29,32,20,'+deep+')');v.addColorStop(1,'rgba(40,42,25,0)');lc.fillStyle=v;lc.fillRect(x-r,z-r,2*r,2*r)
}
// A* prefers mapped roads. Only short approaches should need unpaved ground.
export function route(from,to,mode){
 const step=2,N=span/step,cnt=N*N,key=([x,z])=>Math.floor((z-top)/2)*N+Math.floor((x-left)/2),pos=i=>[left+(i%N)*step+1,top+Math.floor(i/N)*step+1]
 // A safe point at the end of a path can round into a building on the 2 m grid.
 // Connect it to the closest clear cell with a traversable final segment.
 const clearance=mode===2?.71:.34
 const safe=(x,z)=>allowed(x,z,clearance)
 function join(q){
  let origin=key(q),best=Infinity,node=-1
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   let k=origin+i+j*N,p=pos(k),d=dist(q,p)
   if(d>=best||!safe(...p))continue
   let n=Math.ceil(d*20),clear=true
   for(let a=1;a<n;a++)if(!safe(mix(q[0],p[0],a/n),mix(q[1],p[1],a/n))){clear=false;break}
   if(clear){best=d;node=k}
  }
  return node
 }
 const start=join(from),end=join(to)
 if(start<0||end<0)return []
 const open=[],score=new Float32Array(cnt).fill(1e9),parent=new Int32Array(cnt).fill(-1),seen=new Uint8Array(cnt)
 function push(k,f){let i=open.length;while(i>0){let p=(i-1)>>1;if(open[p][1]<=f)break;open[i]=open[p];i=p}open[i]=[k,f]}
 function pop(){let a=open[0],b=open.pop();if(open.length){let i=0;while(i*2+1<open.length){let j=i*2+1;if(j+1<open.length&&open[j+1][1]<open[j][1])j++;if(open[j][1]>=b[1])break;open[i]=open[j];i=j}open[i]=b}return a[0]}
 score[start]=0;push(start,0)
 while(open.length){
 let k=pop();if(seen[k])continue;seen[k]=1
 if(k===end){let a=[to];while(k!==start){a.push(pos(k));k=parent[k]}a.push(pos(start),from);return a.reverse()}
 let [x,z]=pos(k)
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
 let j=k+dx+dz*N;if(seen[j])continue
 let u=x+dx*2,v=z+dz*2,t=surface(u,v)
 if(!t||!safe(u,v)||!safe(x+dx,z+dz))continue
 // A diagonal brushes both adjacent mask cells at each corner.
 if(dx*dz&&(!safe(x+.2*dx,z+.2*dz)||!safe(x+.8*dx,z+.8*dz)||!safe(x+1.2*dx,z+1.2*dz)||!safe(x+1.8*dx,z+1.8*dz)))continue
 let cost=(t>220?1:t>175?(mode===2?4:1.04):8)*(dx*dz?1.414:1),s=score[k]+cost
 if(s<score[j]){score[j]=s;parent[j]=k;push(j,s+Math.hypot(u-to[0],v-to[1])/2)}
 }}
 return []
}
