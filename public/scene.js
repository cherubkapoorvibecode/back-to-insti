import {homeIDs} from './neighbourhoods.js'
import {reflectionInputs,registerWater} from './reflection.js'
import {crownLight} from './crown-light.js'
import {connectTrunk} from './road-crowns.js'
import {T,db,alt,rand,rng,clamp,mix,pick,PI,TAU,sin,cos,canvas,texture,lc,shade,span,left,top,box2,corners,surface,crowns,visibleCrowns,supportsStem,woodland,roadCanopy,block,paving,trailDistance} from './geo.js'
import {reveal,installReveals} from './reveals.js'
import {surfaces} from './materials.js'
import {weather,shower} from './monsoon.js'
import {skySH} from './irradiance.js'
import {hostel14} from './hostel14.js'
export const scene=new T.Scene(), sun=new T.DirectionalLight(0xfff0d6,2.40),light=new T.HemisphereLight(0xdbe9ff,0xffe3c6,1.43)
const ambientSky=new T.LightProbe()
skySH.forEach((rgb,i)=>ambientSky.sh.coefficients[i].fromArray(rgb))
scene.add(ambientSky)
scene.fog=new T.FogExp2(0xd3e1ec,.00285);scene.background=new T.Color(0x91c3ed);scene.add(sun,sun.target,light)
sun.castShadow=true;sun.shadow.mapSize.setScalar(Math.min(innerWidth,innerHeight)<600?1024:2048);Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,near:4,far:285});sun.shadow.normalBias=.064;sun.shadow.bias=-.00021;sun.shadow.radius=2
export function lights(x,z,y){x=Math.round(x/3)*3;z=Math.round(z/3)*3;sun.target.position.set(x,y,z);const k=clamp((z-475)/165,0,1)*clamp((325-Math.abs(x-145))/165,0,1);sun.position.set(x+80-63*k,y+93-36*k,z+29-112*k)}
const lam=(o={})=>new T.MeshLambertMaterial({side:T.DoubleSide,...o})
export const solid=lam({vertexColors:true})
const groups=new Map(),cell=118
const rgb=new T.Color()
function batch(mat,x,z){
 let a=Math.floor((x+50)/cell),b=Math.floor((z+50)/cell),k=mat.id+'_'+a+'_'+b
 let g=groups.get(k);if(!g){g={mat,p:[],uv:[],color:[],i:[]};groups.set(k,g)}
 return g
}
// Capture all vertices, including leaf planes, branches, and the trunk. Scaling
// an entire crown uniformly keeps every projected triangle inside its verified
// disc, so geometry and cast shadows use the same bounded model.
let planting=null,trunkAxis=null
export const standAudit={ridge:0,verge:0,outside:0}
export const canopyAudit={count:0,vertices:0,maxExcess:0}
export function quad(a,b,c,d,col,mat=solid,u=0,v=0,U=1,V=1){
 let g=batch(mat,a[0],a[2]),s=g.p.length/3
 if(planting&&!planting.has(g))planting.set(g,g.p.length)
 g.p.push(...a,...b,...c,...d);g.i.push(s,s+1,s+2,s,s+2,s+3);g.uv.push(u,v,U,v,U,V,u,V)
 rgb.set(col);for(let j=0;j<4;j++)g.color.push(rgb.r,rgb.g,rgb.b)
}
const contacts=[]
export function box(x,y,z,w,h,d,col,t=0){
 const C=cos(t),S=sin(t),f=(u,v)=>[x+u*C-v*S,y,z+v*C+u*S],a=f(-w/2,d/2),b=f(w/2,d/2),c=f(w/2,-d/2),e=f(-w/2,-d/2),up=p=>[p[0],y+h,p[2]],A=up(a),B=up(b),D=up(c),E=up(e)
 if(h>.6&&w>.12&&d>.12&&Math.abs(y-alt(x,z))<.6)contacts.push([a,b,c,e])
 quad(a,b,B,A,col);quad(b,c,D,B,col);quad(c,e,E,D,col);quad(e,a,A,E,col);quad(A,B,D,E,col);if(h<.85)quad(e,c,b,a,col)
}
export function stick(a,b,ra,rb,col,n=5,mat=solid){
 let dir=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),u=new T.Vector3(0,1,0)
 if(Math.abs(dir.y)>.95)u.set(1,0,0)
 u.cross(dir).normalize();let v=new T.Vector3().crossVectors(dir,u)
 function pt(p,r,i){let angle=i*TAU/n,m=cos(angle)*r,k=sin(angle)*r;return [p[0]+m*u.x+k*v.x,p[1]+m*u.y+k*v.y,p[2]+m*u.z+k*v.z]}
 for(let i=0;i<n;i++)quad(pt(a,ra,i),pt(a,ra,i+1),pt(b,rb,i+1),pt(b,rb,i),col,mat)
}
export function cap(ring,y,col,holes=[]){
 const f=a=>a.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)),p=f(ring),h=holes.map(f),vs=p.concat(...h)
 let g=batch(solid,ring[0][0],ring[0][1])
 for(let face of T.ShapeUtils.triangulateShape(p,h)){for(let i of face.reverse()){g.i.push(g.p.length/3);g.p.push(vs[i].x,y,vs[i].y);g.uv.push(0,0);rgb.set(col);g.color.push(rgb.r,rgb.g,rgb.b)}}
}
export function flush(){
 for(let g of groups.values()){
 if(!g.p.length)continue
 let geometry=new T.BufferGeometry()
 for(let [n,a,l] of [['position',g.p,3],['color',g.color,3],['uv',g.uv,2]])geometry.setAttribute(n,new T.Float32BufferAttribute(a,l))
 geometry.setIndex(g.i);g.p=g.i=g.uv=g.color=null;geometry.computeVertexNormals();geometry.computeBoundingSphere()
 let mesh=new T.Mesh(geometry,g.mat);mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh)
 }groups.clear()
}
function dirt(c,count,s){
 for(let i=0;i<count;i++){c.fillStyle=rand()<.5?'#27170816':'#fffce915';c.fillRect(rand()*s,rand()*s,rand()*2,rand()*2)}
}
function facades(){
 let c=canvas(2048),r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
 for(let y=0;y<8;y++)for(let j=0;j<8;j++){
 c.save();c.translate(j*256,y*256)
 let pale=pick(['#f5eddb','#f2ede4','#e8e6d9','#eae7dd']),dark=pick(['#314045','#4a5150','#2d3738','#46585b','#57625e'])
 r(0,0,256,256,pale)
 let grad=c.createLinearGradient(0,0,0,250);grad.addColorStop(0,'#2e292577');grad.addColorStop(.19,'#68564a22');grad.addColorStop(1,'#70664e0a');r(0,0,256,256,grad)
 for(let i=0;i<220;i++)r(rng(0,256),0,rng(1,5),rng(10,240),'#50372106')
 if(y===4||y===5){
 r(0,0,256,256,y===4?'#a18a73':'#d0ba9d')
 for(let i=0;i<16;i++)for(let k=0;k<16;k++){r(i*16,k*16,12,12,pick(['#302720','#45362e','#5f483a']));r(i*16+1,k*16+10,11,2,'#f3dcbc');r(i*16,k*16,2,12,'#49362f')}
 }else{
 let x=[60,28,8,0,0,0,26,6][y],v=[51,42,36,0,0,0,36,14][y],w=256-2*x,h=[105,115,138,247,0,0,167,175][y]
 r(x-7,v-8,w+14,h+19,'#4d392744');r(x-4,v-5,w+8,h+8,'#8f8676');r(x,v,w,h,dark)
 let ct=y===0?2:4
 for(let i=0;i<ct;i++){
 let a=x+i*w/ct,f=c.createLinearGradient(a,v,a+3,v+h)
 f.addColorStop(0,pick(['#253039','#425158','#34494f']));f.addColorStop(.48,dark);f.addColorStop(1,pick(['#1d2728','#2a3734','#172227']))
 r(a,v,w/ct-3,h,f);if(rand()<.28)r(a+2,v+3,w/ct-7,rng(.35,.92)*h,pick(['#b1b2a488','#7f907e75','#d7caac99']))
 r(a-1,v,2,h,'#ccc4b4')
 }
 r(x,v+h*.27,w,3,'#b1afa5');r(x,v+h*.28+1,w,2,'#111b1e')
 if(y===2||y===7){for(let a=0;a<7;a++){r(x,v+a*15,w,4,'#d0c8b5');r(x,v+a*15+4,w,3,'#0f181d99')}}
 if(y===1||y===6){r(0,168,256,58,'#797369');r(0,177,256,49,'#c1b6a2');for(let a=0;a<256;a+=12)r(a,136,2,41,'#e3daca');r(0,134,256,4,'#504e48')}
 r(0,242,256,9,'#d0c8b6');r(0,250,256,6,'#888274')
 }
 c.restore()
 }
 dirt(c,340000,2048);let a=texture(c);a.anisotropy=8;return lam({map:a,vertexColors:true})
}
const fa=facades()
function unit(a,b,h,l,row,col=0xffffff,variant){
 let k=variant??((rand()*8)|0)
 quad([a[0],h,a[1]],[b[0],h,b[1]],[b[0],h+l,b[1]],[a[0],h+l,a[1]],col,fa,k/8+.0007,1-(row+1)/8+.001,(k+1)/8-.0007,1-row/8-.001)
}
const offwhite=0xe5dbc9,con=0xbdb5a6
const heightByFootprint={52511749:26.5,52664000:10.5,52664001:10.5,52664002:10.5,657830879:7.6,52511393:11,1413776727:28,1521331139:38.2,1522807789:28,1520836508:4.2,975941335:33.5,52656554:10.5}
export const roofs=new Map()
export function buildings(){
 for(let [id,n,p,l,k,holes,inc] of db.b){
 let [x,z,w,d]=box2(p),far=!inc
 if(far&&(z<580&&x<480||x>1470||z>1420)&&x>-1330)continue
 const isMB=id===52511388,host=k===1,lib=id===723512524,VM=id===52663747,hall=id===52511756
 const home=homeIDs.has(id),tower=id===52511408||id===355057957,originalLevels=l
 // IITB alumni account, cross-referenced to mapped Ananta and Aravali.
 // Preserve downstream seeds by sampling the old number of bays only.
 if(tower)l=18
 let fl=(host||k===0)?3.06:k===2?3.15:3.8
 if(hall||[52511381,52511755,52511382,622519503].includes(id))continue
 if(isMB)fl=3.82
 // DSSE opening announcement (9 March 2026) gives six storeys. IITB's
 // classroom list places LC001 through LC301 in the western LHC (G+3).
 // Keep the source data intact. Heights are still estimates.
 const sourceLevels=originalLevels
 if(id===1522807789)l=6
 if(id===315477932)l=4
 const observed=heightByFootprint[id]
 if(observed)fl=observed/l
 let vals=p.map(q=>alt(...q)),floor=isMB?alt(45,-90)+.06:Math.max(...vals)-.34,mn=Math.min(...vals)-.56,roof=floor+l*fl,base=pick([0xf5ecdb,0xfff3d9,0xdaddd5,0xdbd4c8,0xf6e5d2])
 if(id===52656553){floor=alt(-374,-468)-.03;roof=floor+fl*l}
 if(home)base=0xf4f0df
 if(tower)base=id===52511408?0xfff9dc:0xf6edd9
 if(k===4)base=0xfff9ea
 let tone=host?pick([0xb78766,0x838483,0xafa18d,0xb76443]):VM?0xab6948:pick([0xc9b599,0xbcb3a1,0xad795e,0xd2c6a9])
 let panels=host?(l>6?0:1):lib?7:VM?3:k===3?pick([1,2,7]):k===4?2:0
 // A second, unnamed ring repeats the named ENELEK lab 315435070,
 // vertex for vertex. Only the named shell should cast shadows and render.
 // Consume the same atlas draws to preserve all downstream variation.
 if(id===52656836){
  corners(p,(a,b,A,B,L)=>{
   if(L>=2.4)for(let i=0;i<Math.max(1,Math.round(L/3.6))*sourceLevels;i++)rand()
  })
  continue
 }
 // White western hostel wings with blue reveals in the drone view.
 if([52511749,546401985,546401986,546415113,546415115,546415118].includes(id)){base=0xfafcff;tone=0xb5c3ce;panels=0}
 // Project Evergreen exterior in the construction reports. Estimated
 // ground plus nine, with the existing wing geometry retained.
 if([1524136337,1524136338,1524136339].includes(id)){base=0xf1eee4;tone=0xbbb8ad;panels=0}
 if(id===975941335){base=0xfff4e5;tone=0xf6f3e9;panels=0}
 if(id===959719177){base=0xf6f6f2;panels=6;tone=0xe0dfda}
 if(id>=52664000&&id<=52664002){tone=0xb7774d;base=0xfff6e2;panels=1}
 if(id===622555494||id===1474136691){tone=0x8d9f90;base=0xdde8d5}
 if(id===52656554){base=0xdbe6d5;tone=0x88a099}
 if([52663997,52664003,52664004].includes(id)){base=0xeee7df;tone=0xa47979}
 if(id===52656553){base=0xe0ce96;tone=0x877358}
 roofs.set(id,{roof,p,holes,floor})
 if(id===52511749){
  // Close only the three wing roofs, leaving the bridge at its own height.
  for(const wing of [[0,1,2,3,4,5,6,0],[7,8,9,10,17,18,19,20,7],[11,12,13,14,15,16,11]])cap(wing.map(i=>p[i]),roof,0xb1a99a)
 }else cap(p,roof,far?0xb1b4ae:0xb1a99a,holes)
 for(let ring of [p,...holes]){
 const signed=ring.slice(1).reduce((v,[X,Z],i)=>v+ring[i][0]*Z-X*ring[i][1],0)
 const outward=(signed>0?-1:1)*(ring===p?1:-1)
 corners(ring,(a,b,A,B,L,t)=>{
 let point=e=>[a+cos(t)*e,b+sin(t)*e],u=(a+A)/2,v=(b+B)/2
 // The east face is modelled separately, including the recessed door.
 if(isMB && a>33 && A>33 && L>20)return
 let back=isMB&&L>70
 let N=Math.max(1,Math.round(L/(back?4.5:far?5:3.6)))
 if(id===52511749&&[0,1,6,10,14,16,17,18,19,20].some(i=>p[i][0]===a&&p[i][1]===b)){
  if(L>=2.4)for(let i=1;i<N;i++)for(let j=0;j<l;j++)rand()
  return
 }
 if(id===546415115&&A>-905&&a<-971){
  hostel14(A,B,a,b,t+PI,L,floor,mn,l*fl)
  // Keep other façades and all downstream variation deterministic.
  for(let i=1;i<N;i++)for(let j=0;j<l;j++)rand()
  return
 }
 if(far&&L<1.9)return
 if(mn<floor)quad([a,mn,b],[A,mn,B],[A,floor,B],[a,floor,b],0x847e70)
 // Keep other buildings' atlas choices and canopy seeds stable.
 if((id===315588849&&a<=120&&A<=120)||(id===52511383&&a<59&&A<59)||(lib&&b>-201&&B>-201)||(id===975941335&&a<-610&&L>100)){
  for(let i=0;i<N;i++)for(let j=0;j<l;j++)if(!(host&&l>6&&i===0))rand()
  return
 }
 let short=L<2.4
 if(!far){box(u,roof-.12,v,L+.16,.53,.36,con,t)
 if(!short&&l>1){
 for(let j=1;j<l;j++)box(u,floor+j*fl-.28,v,L+.1,.24,.65,offwhite,t)
 if(tower){
  const core=Math.floor(N/2),width=L/N
  for(const i of [core-1,core+1]){
   const [X,Z]=point(width*i)
   box(X,floor,Z,.38,roof-floor,.88,0xb08a62,t)
  }
  box(u,roof-.48,v,L+.71,.22,1.4,0xfff2d5,t)
  box(u,floor+fl*3-.29,v,L+.25,.21,1.09,0xfdf0dc,t)
 }else if(home&&id!==959719177&&L>5){
  // Use the mapped walls as the only sill runs. Avoid extra freestanding props.
  for(let i=0;i<=N;i+=Math.max(2,Math.round(N/2))){
   const [X,Z]=point(i*L/N)
   box(X,floor,Z,.21,roof-floor,.51,id===52663999?0xaf8a67:0xddd2bc,t)
  }
 }
 if(host||VM||k===3||lib||id===959719177)for(let i=0;i<N;i+=VM?1:2){let [X,Z]=point(i*L/N);box(X,floor,Z,i===0?.68:.32,l*fl,.8,tone,t)}
 }}
 for(let i=0;i<N;i++){
 let q=point(i*L/N),s=point((i+1)*L/N)
 for(let j=0;j<l;j++){
 if(short||host&&l>6&&i===0){quad([q[0],floor+j*fl,q[1]],[s[0],floor+j*fl,s[1]],[s[0],floor+(j+1)*fl,s[1]],[q[0],floor+(j+1)*fl,q[1]],short||host?tone:0xe5d9c0);continue}
 let row=VM&&i%4===0?5:panels
 const highBay=tower&&Math.abs(i+.5-N/2)<=1.02
 if(home&&id!==959719177&&L>5)row=tower?(highBay&&j>0?1:0):(i%3===1&&j?1:0)
 const variant=j<originalLevels?undefined:(id+i*29+j*13)%8
 const tint=tower?(j<3?0xb0a48f:highBay?0xdcb389:base):home&&j===0?0xe1d8c7:base
 unit(q,s,floor+j*fl,fl,row,j===0&&host?0xd2cabe:tint,variant)
 if(!far&&!isMB)reveal(q,s,floor+j*fl,fl,row,outward,id,j)
 }
 if(!short)for(let skipped=l;skipped<sourceLevels;skipped++)rand()
 }
 })
 }
 }
 installReveals(scene)
}

function noiseTex(){
 let c=canvas(512),im=c.createImageData(512,512)
 for(let i=0;i<im.data.length;i+=4){let v=rand()*175+60
 im.data.set([v,rand()*255,rand()*255,255],i)}
 c.putImageData(im,0,0);let t=texture(c,false);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const grit=noiseTex()

// The generic walls have no additional openings. Use the recesses and
// window regions of the existing atlas to vary their response to the sky.
fa.onBeforeCompile=s=>{
 surfaces(s)
 s.uniforms.noiseField={value:grit}
 s.vertexShader='varying vec3 wallPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n wallPos=position;')
 s.fragmentShader='uniform sampler2D noiseField; varying vec3 wallPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 q=vec2(wallPos.x*.842+wallPos.z*.614,wallPos.y);
   vec2 uv=fract(vMapUv*8.);
   float across=texture2D(noiseField,q*vec2(.010,.0008)).g;
   float stain=texture2D(noiseField,q*vec2(.003,.002)).b;
   float gran=texture2D(noiseField,q*.074).r;
   float glass=(1.-smoothstep(.082,.24,diffuseColor.g))*smoothstep(-.018,.01,diffuseColor.g-diffuseColor.r);
   float ledge=smoothstep(.005,.18,1.-uv.y);
   float seam=smoothstep(.0,.054,min(uv.x,1.-uv.x));
   float depth=mix(.97,1.14,1.-smoothstep(.028,.19,abs(.55-uv.y)));
   float shadowInside=smoothstep(.0,.16,uv.y)*smoothstep(0.,.24,1.-uv.y);
   diffuseColor.rgb*=mix(vec3(.76,.77,.81),vec3(depth),shadowInside);
   float runoff=(1.-ledge)*(.75+.31*(across-.5));
   diffuseColor.rgb*=.99-.47*runoff+.17*(stain-.5)+.19*(gran-.5)+.10*(across-.5)-.1*(1.-seam);
   vec3 stucco=grainRatio(7.,q*.29);
   diffuseColor.rgb*=mix(vec3(1.),stucco,(1.-glass)*.64);
   vec3 eye=normalize(wallPos-cameraPosition);
   vec3 reflected=mix(vec3(.024,.036,.021),vec3(.265,.384,.469),smoothstep(-.13,.58,eye.y+.05*stain));
   float streak=texture2D(noiseField,vec2(q.x*.004,q.y*.0016)).r;
   float broken=sin(q.x*1.43+sin(q.y*1.55))*.018+(streak-.5)*.091;
   reflected+=vec3(.64,.75,.58)*broken;
   diffuseColor.rgb=mix(diffuseColor.rgb,max(reflected,vec3(.01)),glass*(.4+.18*stain));
 `)
}
const bark=lam({vertexColors:true})
bark.onBeforeCompile=s=>{
 surfaces(s)
 s.uniforms.grain={value:grit}
 s.vertexShader='varying vec3 branchP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n branchP=position;')
 s.fragmentShader='uniform sampler2D grain; varying vec3 branchP;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  vec2 q=vec2(branchP.x+.64*branchP.z,branchP.y);
  float a=texture2D(grain,q*vec2(.008,.003)).g;
  float b=texture2D(grain,q*vec2(.037,.006)+a*.003).b;
  float c=texture2D(grain,q*vec2(.09,.021)).g;
  diffuseColor.rgb*=.55+.56*a+.4*(b-.4)+.42*c;
  diffuseColor.rgb*=mix(vec3(1.),grainRatio(9.,q*vec2(.68,-.35)),.69);
  diffuseColor.rgb+=.046*smoothstep(.55,.77,.7*a+.3*c);`)
}

// Subtle material variation on the untextured masonry and concrete.
solid.onBeforeCompile=shader=>{
 surfaces(shader)
 shader.uniforms.speckle={value:grit}
 shader.vertexShader='varying vec3 solidPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n solidPoint=position;')
 shader.fragmentShader='uniform sampler2D speckle; varying vec3 solidPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec2 stone=vec2(solidPoint.x*.72+solidPoint.z*.71,solidPoint.y+.033*solidPoint.x);
 vec3 tone=texture2D(speckle,stone*.0025).rgb;
 float wash=texture2D(speckle,stone*vec2(.008,.00048)).r;
 float fine=texture2D(speckle,stone*.079).g;
 float runoff=texture2D(speckle,stone*vec2(.021,.00065)).b;
 vec3 masonry=vec3(.991,.996,1.012);
 float stains=.198*(tone.b-.5)+.173*(wash-.5)+.135*(runoff-.5)+.199*(fine-.5);
 diffuseColor.rgb*=masonry*(.944+stains);
 // Broad weathering under the older concrete spans and across pale limewash.
 float lime=smoothstep(.29,.69,diffuseColor.g);
 diffuseColor.rgb*=mix(vec3(1.),grainRatio(7.,stone*.33),.5*lime);
 float stripe=texture2D(speckle,stone*vec2(.046,.0012)+tone.gb*.002).r;
 diffuseColor.rgb*=1.-lime*(.23*smoothstep(.60,.92,(stripe+wash)*.5));`)
}
// Three channels estimate sky occlusion, root shade and roadside light. These
// contribute to light and soil only. They are never used for planting.
function headroom(){
 const c=canvas(span)
 c.fillStyle='black';c.fillRect(0,0,span,span)
 c.translate(-left,-top)
 c.globalCompositeOperation='lighter'
 function stamp(col){
  const m=canvas(96)
  const gradient=m.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,col);gradient.addColorStop(.62,col+'9e');gradient.addColorStop(1,col+'00')
  m.fillStyle=gradient;m.fillRect(0,0,96,96)
  return m.canvas
 }
 const red=stamp('#950000'),bark=stamp('#00f400'),road=stamp('#0000f1')
 const draw=(img,x,z,r)=>c.drawImage(img,x-r,z-r,2*r,2*r)
 function cover(x,z,h,r){
  draw(red,x,z,r*1.06)
  // Inverse of lights(): project the crown through the directional sun.
  const k=clamp((z-475)/165,0,1)*clamp((325-Math.abs(x-145))/165,0,1)
  draw(red,x-h*.7*(80-63*k)/(93-36*k),z-h*.7*(29-112*k)/(93-36*k),r*1.34)
  draw(bark,x,z,Math.min(.42+h*.126,r))
 }
 for(const [x,z,h,r] of visibleCrowns)cover(x,z,h,Math.min(h*.59,r))
 for(const [x,z,h,r] of woodland.groups)cover(x,z,h,r)
 for(const [x,z,h,r] of woodland.photos)cover(x,z,h,r)
 for(const [,x,z,r] of roadCanopy){
  draw(red,x,z,r)
  // The blue channel controls light falloff only. Feather the penumbra
  // onto the kerbs without relighting building approaches across campus.
  draw(road,x,z,r*2.83)
 }
 // Store contact falloff in the unused alpha channel. This also works
 // on paved paths where the old ground texture was painted over.
 c.globalCompositeOperation='destination-out';c.lineJoin='round'
 const rings=db.b.filter(b=>b[6]&&b[0]!==52511749).flatMap(b=>[b[2],...b[5]])
 c.beginPath()
 for(const ring of rings){
  c.moveTo(...ring[0]);for(const [x,z] of ring)c.lineTo(x,z)
 }
 for(const ring of contacts){
  c.moveTo(ring[0][0],ring[0][2])
  for(const [x,,z] of ring)c.lineTo(x,z)
  c.closePath()
 }
 for(const [width,alpha] of [[4,.12],[1.8,.22],[.82,.44]]){
  c.strokeStyle='rgba(0,0,0,'+alpha+')';c.lineWidth=width;c.stroke()
 }
 contacts.length=0
 const t=texture(c,false)
 t.anisotropy=1
 return t
}
export function earth(){
 const skyMask=headroom()
 const breeze={value:0},lastLight={value:0}
 const geom=new T.PlaneGeometry(4160,3800,416,380);geom.rotateX(-PI/2);let p=geom.attributes.position
 for(let i=0;i<p.count;i++){
 let x=p.getX(i)-400,z=p.getZ(i)-120
 p.setXYZ(i,x,alt(x,z),z);geom.attributes.uv.setXY(i,(x-left)/span,1-(z-top)/span)
 }
 geom.computeVertexNormals()
 let m=lam({map:texture(lc)}),roads=texture(paving);roads.anisotropy=8
 m.onBeforeCompile=s=>{surfaces(s,true);s.uniforms.wet=weather.wet;s.uniforms.grain={value:grit};s.uniforms.roadLayer={value:roads};s.uniforms.leafTime=breeze;s.uniforms.lastLight=lastLight;s.uniforms.overstory={value:skyMask}
 s.fragmentShader='uniform float wet,leafTime,lastLight;uniform sampler2D grain,roadLayer,overstory;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 P=vMapUv*2304.;
 vec4 paved=texture2D(roadLayer,vMapUv);
 float mask=mix(smoothstep(.4,.6,paved.a),paved.a,smoothstep(.2,1.,fwidth(P.x)+fwidth(P.y)));
 // Recessed joints and staggered, pinched blocks on mapped paver paths.
 // The palette follows e-Yantra's campus runs 1_016, 1_017 and 1_018.
 // Fade mortar at distance so it doesn't shimmer under motion.
 float paver=smoothstep(.036,.107,paved.b-max(paved.r,paved.g));
 float slab=smoothstep(.04,.11,paved.g-max(paved.r,paved.b));
 float shadeUnit=texture2D(grain,(floor(P*vec2(4.3,7.4))+.5)/512.).b;
 float pavingTone=.99+.12*(shadeUnit-.5);
 vec3 aggregate=mix(paved.rgb,vec3(.282,.281,.285)*pavingTone,paver);
 vec2 seam=abs(fract(P*.33+.5)-.5);
 float joint=(1.-smoothstep(.001,.004+fwidth(P.y)*.24,min(seam.x,seam.y)))*(1.-smoothstep(.02,.17,fwidth(P.y)));
 aggregate=mix(aggregate,vec3(.308,.307,.31)*(1.-.27*joint),slab);
 diffuseColor.rgb=mix(diffuseColor.rgb,aggregate,mask);
 vec3 g=texture2D(grain,P*.118).rgb;
 // The foot trail is bare earth on the upper ridge, with an irregular
 // grass margin. Use this surface treatment only on the mapped path.
 float ridge=1.-smoothstep(78.,127.,length(P-vec2(1779.,2080.)));
 float soil=texture2D(grain,P*.0031).r;
 float stone=texture2D(grain,P*.036).b;
 vec3 trail=mix(vec3(.064,.033,.021),vec3(.28,.174,.108),smoothstep(.17,.92,soil));
 float mulch=texture2D(grain,P*.013+soil*.0016).g;
 vec3 slope=mix(vec3(.054,.064,.017),vec3(.19,.255,.067),smoothstep(.15,.92,soil*.66+mulch*.34));
 slope=mix(slope,trail,.62*smoothstep(.53,.94,soil*.47+mulch*.36+stone*.17));
 float crest=1.-smoothstep(4.,14.,length((P-vec2(1821.,2156.))*vec2(1.05,.56)));
 float bare=smoothstep(.15,.65,paved.a+.27*(stone-.52)+crest*(.44+soil*.37));
 diffuseColor.rgb=mix(diffuseColor.rgb,mix(slope,trail,bare),ridge);
 vec3 small=texture2D(grain,P*.011).rgb;
 float roughPatch=texture2D(grain,P*.00055).y;
 float midG=texture2D(grain,P*.0023).g;
 float broad=texture2D(grain,P*.00014).r;
 float grass=smoothstep(.015,.11,diffuseColor.g-diffuseColor.b);
 diffuseColor.rgb*=.75+.43*g.x+.14*(small.z-.5)+.17*(roughPatch-.5)+grass*((g.z-.45)*.53+.34*(midG-.5)+.42*(broad-.5));
 diffuseColor.r+=grass*(midG-.5)*.03;
 // Dry asphalt and aggregate. No markings or invented geometry.
 vec2 local=P-vec2(1630.,1860.);
 float entrance=1.-smoothstep(40.,115.,length(local));
 vec3 gritDetail=texture2D(grain,P*.041).rgb;
 float wear=texture2D(grain,P*.00031).g;
 float streak=texture2D(grain,vec2(dot(local,vec2(.93,-.367)),dot(local,vec2(.367,.93)))*vec2(.0026,.00014)).r;
 float detail=.54*(gritDetail.g-.5)+.37*(wear-.5)+.20*(streak-.5);
 diffuseColor.rgb*=1.+(.68+.32*entrance)*mask*detail+entrance*(1.-mask)*(.38*(wear-.5)-.17);
 diffuseColor.rgb*=1.+grass*.55*(wear-.5);
 // Scale-dependent surface roughness for the existing ground and paths.
 float dirtVein=texture2D(grain,.006*P+small.xy*.0013).b;
 float sand=smoothstep(.59,.94,.49*gritDetail.b+.31*stone+.2*dirtVein);
 float eroded=smoothstep(.36,.73,dirtVein*.43+midG*.28+stone*.16+.13*g.y);
 float margin=smoothstep(.26,.82,1.-abs(paved.a-.5)*1.6);
 diffuseColor.rgb*=1.+(sand-.18)*(.45+.42*ridge)+.14*(dirtVein-.5)+margin*.37*(eroded-.68);
 diffuseColor.rgb+=grass*vec3(.029,-.014,-.004)*eroded;
 vec2 campus=vec2(P.x-1480.,1184.-P.y);
 float lawn=1.-smoothstep(39.,62.,length(campus-vec2(77.,-87.)));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.77,.73,.35),grass*lawn);
 float forecourt=1.-smoothstep(22.,36.,length(campus-vec2(-11.,-26.)));
 float driveway=1.-smoothstep(17.,31.,length(campus-vec2(-260.,-448.)));
 float stoneDrive=max(forecourt,driveway)*mask;
 // Mottled off-white aggregate on the observed H2 forecourt.
 float limeDrive=smoothstep(.17,.8,roughPatch);
 diffuseColor.rgb+=mask*driveway*limeDrive*vec3(.095,.083,.046);
 diffuseColor.rgb+=stoneDrive*vec3(.104,.102,.127)*(.5+.65*roughPatch);
 diffuseColor.rgb+=vec3(.054,.037,.024)*driveway*mask;
 // Sunlit mineral grains, cool low-contrast aggregate, darker shoulder wear.
 float granular=texture2D(grain,P*.084+.006*midG).g;
 float wearEdge=1.-smoothstep(.57,.99,paved.a);
 diffuseColor.rgb*=1.+mask*(.26*(granular-.5)+.25*(midG-.48)-.28*wearEdge);
 diffuseColor.rgb*=1.+stoneDrive*(.20*(midG-.5)+.18*(broad-.5));
 diffuseColor.rgb+=ridge*vec3(.101,.082,.065)*sand;
 // Register the Sentinel image in its own UTM grid. The affine approximation
 // follows the 1,438 coincident vertices in the two OSM snapshots.
 vec2 ref=mat2(1.000274,.011961,-.011954,1.000066)*campus+vec2(208.863,135.352);
 vec3 site=texture2D(powai,.5+ref/8000.).rgb;
 float sunlit=dot(site,vec3(.25,.65,.10));
 float groundCover=grass*(1.-mask)*(1.-ridge);
 diffuseColor.rgb*=1.+groundCover*clamp((sunlit-.090)*3.,-.225,.235);
 float microFade=1.-smoothstep(.027,.17,length(fwidth(P)));
 float layer=mask>.46?(paver>.52?4.:slab>.51?5.:ridge>.48?3.:6.):(groundCover>.5?1.:3.);
 vec2 tileUV=campus*(layer==4.?.45:layer==6.?.179:layer==1.?.28:.32);
 vec3 surfaceTint=grainRatio(layer,tileUV);
 float strength=mix(.35,.73,max(groundCover,mask));
 diffuseColor.rgb*=mix(vec3(1.),surfaceTint,microFade*strength);
 diffuseColor.rgb*=1.+groundCover*.23*(grainRatio(0.,campus*.049).r-1.);
 // Shade is already in the shadow map. Model the finer breaks in the
 // leaves with two world-space scales and very slow movement in daylight.
 vec4 cover=texture2D(overstory,vMapUv);
 vec3 ceilingCover=cover.rgb;
 float leafyStreet=ceilingCover.b;
 float sunlight=(1.-wet)*(1.-.82*lastLight);
 float canopy=ceilingCover.x;
 // Use the existing registered image only to tint mapped green ground.
 // No new surface classes or extrapolation across paths and clearings.
 float vigour=smoothstep(.006,.075,site.g-.55*site.r-.45*site.b);
 float lush=clamp(.23+.51*vigour+.34*canopy+.17*(midG-.5)+.19*wet,0.,1.);
 vec3 turf=mix(vec3(1.055,.957,.93),vec3(.65,1.056,.84),lush);
 diffuseColor.rgb*=mix(vec3(1.),turf,groundCover);
 float blade=texture2D(grain,vec2(P.x*.43+P.y*.07,P.y*.11)).r;
 diffuseColor.rgb*=1.+groundCover*microFade*.36*(blade-.5);
 float atRoots=smoothstep(.09,.83,ceilingCover.y);
 vec2 branchSpace=campus*vec2(.81,1.84)+vec2(campus.y*.41,0.);
 float wind=.19*sin(leafTime*.68+campus.y*.59);
 vec2 patches=texture2D(grain,(branchSpace*.69+wind*.23)/512.).gb;
 vec2 broken=texture2D(grain,(branchSpace*2.15+wind+patches*.75)/512.).gb;
 vec2 freckles=texture2D(grain,(branchSpace*5.+wind*.43)/512.).gb;
 float speckles=.52*patches.x+.25*broken.g+.16*freckles.r+.07*patches.g;
 float sparkle=mix(smoothstep(.589,.736,speckles),smoothstep(.553,.701,speckles),leafyStreet)*sunlight;
 diffuseColor.rgb*=1.+canopy*(.18*(broken.r-.51)-.10*sunlight);
 // Dry matter under the trees, fading towards the walkway.
 float litter=canopy*groundCover*clamp(.18+.70*atRoots+.77*(midG-.43)+.45*(roughPatch-.5),0.,.86);
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.18,.67,.56)+vec3(.042,.023,.009),litter);
 diffuseColor.rgb*=1.-.27*atRoots*groundCover;
 diffuseColor.rgb+=litter*vec3(.18,.131,.061)*smoothstep(.84,.96,granular)*microFade;
 if(wet>.001){
  float sheen=pow(1.-abs(normalize(vViewPosition).y),3.);
  float patchiness=smoothstep(.32,.68,.5*wear+.27*midG+.23*gritDetail.g);
  diffuseColor.rgb*=1.-wet*(.12+.26*mask);
  diffuseColor.rgb+=vec3(.12,.17,.19)*mask*wet*sheen*(.19+.82*patchiness);
 }


 `).replace('#include <opaque_fragment>',`
 // Flecks of warm light within the canopy. Limit to already shaded areas.
 float radiance=dot(outgoingLight,vec3(.27,.64,.09));
 float spotted=1.-smoothstep(.13,.38,radiance);
 float scattered=canopy*sparkle*spotted;
 // Lower diffuse sky below the dense crowns while retaining sun patches.
 outgoingLight*=1.-leafyStreet*canopy*sunlight*(.11+.21*spotted);
 outgoingLight+=leafyStreet*vec3(.027,.037,.006)*groundCover*sunlight*(1.-spotted)*canopy;
 outgoingLight+=scattered*mix(vec3(1.19,1.07,.81)*.86,vec3(1.26,1.14,.72)*1.28,leafyStreet)*diffuseColor.rgb;
 outgoingLight*=.36+.64*cover.a;
 #include <opaque_fragment>`)}
 let ground=new T.Mesh(geom,m);ground.receiveShadow=true;scene.add(ground)
 let clock={value:0},dusk=lastLight;const reduce=matchMedia('(prefers-reduced-motion: reduce)')
 for(let [i,ring] of [...db.water,db.pond].entries()){
 let shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)))
 let geo=new T.ShapeGeometry(shape);geo.rotateX(-PI/2)
 let mat=new T.ShaderMaterial({uniforms:{...reflectionInputs(i),tm:clock,dusk,grain:{value:grit}},vertexShader:`varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,fragmentShader:`
 uniform sampler2D waterView,grain; uniform mat4 waterMatrix; uniform float waterWeight,dusk,tm; varying vec3 p;
 void main(){
 vec3 v=normalize(cameraPosition-p);float r=length(cameraPosition-p);
 float a=texture2D(grain,p.xz*vec2(.0015,.008)+tm*.001).g;
 float b=texture2D(grain,p.xz*vec2(.003,.021)-tm*.002).b;
 float c=texture2D(grain,p.xz*.0003+vec2(a*.002,b*.001)).g;
 float f=clamp(1.-abs(v.y)*2.+(a+b-1.)*.15,0.,1.);
 float rip=sin(33.*p.z+9.*a+tm*2.+1.7*cos(4.7*p.x+6.*b)+sin(1.84*p.x)+c*5.);
 rip*=1.-.92*smoothstep(15.,86.,r);
 vec3 col=mix(vec3(.018,.087,.065),vec3(.26,.421,.438),f*.86)+(a+b-1.)*.108+c*.038+rip*.012;
 col+=.33*pow(max(0.,rip),8.)*smoothstep(.55,.84,b);
 col+=smoothstep(1.6,1.99,a+b)*.28;
 float catchlight=pow(max(0.,dot(normalize(-v.xz),normalize(vec2(-.915,.405)))),116.)*max(0.,rip+.78*a+.19*b-.37);
 col=mix(col,vec3(.42,.49,.51),smoothstep(85.,900.,r));
 col=mix(col,col*vec3(1.07,.55,.47)+vec3(.08,.02,.05)+vec3(1.,.6,.16)*catchlight,dusk);
 if(waterWeight>0.){
  vec4 loc=waterMatrix*vec4(p,1.);
  vec2 uv=loc.xy/max(.001,loc.w)*.5+.5;
  vec2 edge=min(uv,1.-uv);
  float blend=smoothstep(.001,.023,min(edge.x,edge.y));
  uv+=vec2((a-b)*.009,(b-.5)*.032+.004*rip);
  vec3 reflection=texture2D(waterView,uv).rgb;
  float amount=waterWeight*blend*(.3+.29*f)*(1.-smoothstep(46.,196.,r));
  col=mix(col,reflection*vec3(.86,.95,.96)+vec3(.007,.021,.021),amount);
  col+=amount*(vec3(1.,.61,.17)*catchlight*dusk+vec3(.021)*rip);
 }
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`,side:T.DoubleSide})
 let lake=new T.Mesh(geo,mat);lake.position.y=[.6,17,10.035][i];scene.add(lake);registerWater(lake)
 }
 let sky=new T.Mesh(new T.SphereGeometry(925,40,26),new T.ShaderMaterial({depthWrite:false,side:T.BackSide,
 uniforms:{dusk,wet:weather.wet,grain:{value:grit}},vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float wet,dusk;uniform sampler2D grain;varying vec3 v;void main(){
 vec3 d=normalize(v);float up=max(d.y,0.);vec3 base=mix(vec3(.81,.855,.92),vec3(.154,.306,.62),pow(smoothstep(.0,.92,up),.34));vec2 uv=d.xz/(up+.135)*.005;
 float f=texture2D(grain,uv).g*.58+texture2D(grain,uv*2.3).b*.29+texture2D(grain,uv*5.).g*.13;
 float filaments=texture2D(grain,uv*12.).g*.68+texture2D(grain,uv*28.).b*.32;
 base=mix(base,vec3(.96,.94,.95),smoothstep(.45,.91,f+.17*(filaments-.5))*smoothstep(.02,.14,up)*.79);
 float sun=max(0.,dot(d,normalize(vec3(80.,93.,29.))));base+=vec3(1.,.87,.66)*(.38*pow(sun,9.)+.8*pow(sun,540.));
 float warm=max(0.,dot(d,normalize(vec3(-.915,.092-.064*dusk,.405))));
 vec3 glow=mix(vec3(1.,.44,.18),vec3(.135,.123,.245),smoothstep(0.,.49,up));
 glow+=vec3(1.,.49,.17)*(.54*pow(warm,24.)+.72*pow(warm,600.));
 glow+=vec3(1.,.89,.57)*smoothstep(.99976,.99986,warm);
 glow+=.22*(f-.42);
 vec3 overcast=mix(vec3(.64,.73,.78),vec3(.14,.225,.27),smoothstep(0.,.7,up))+.42*(f-.48);
 gl_FragColor=vec4(mix(mix(base,glow,dusk),overcast,wet),1.);
 #include <colorspace_fragment>
 }`}))
 sky.renderOrder=-1;scene.add(sky)
 const rainfall=shower(scene),cloud=new T.Color(0xb1c4ca)
 const day=new T.Color(0xd3e1ec),evening=new T.Color(0xe8a47c)
 return (t,cam,dt,sit)=>{
  clock.value=t;breeze.value=reduce.matches?0:t;sky.position.copy(cam.position)
  const wanted=weather.preset==='rain'?1:0
  weather.wet.value+=clamp(wanted-weather.wet.value,-1.3*dt,1.3*dt)
  const w=weather.wet.value
  rainfall(dt)
  const target=wanted?0:weather.preset==='gold'?.92:typeof sit==='number'?sit:sit?1:0
  dusk.value+=clamp(target-dusk.value,-1.4*dt,dt*1.26)
  ambientSky.intensity=.49*(1-dusk.value)
  light.intensity=.48+.27*dusk.value;sun.intensity=(2.35-1.81*dusk.value)*(1.-.84*w)
  light.intensity+=w*.59
  const high=clamp((cam.position.y-42)*.017,0,1)
  scene.fog.density=.00285-.00158*high+w*.0043
  let range=945+1260*high
  if(Math.abs(cam.far-range)>.5){cam.far=range;cam.updateProjectionMatrix()}
  sky.scale.setScalar(cam.far/951)
  scene.fog.color.copy(day).lerp(evening,dusk.value).lerp(cloud,w)
 }
}
function leaves(type){
 let palm=type==='p', c=canvas(512)
 c.lineCap='round'
 if(palm){
 for(let j=0;j<21;j++){
 let angle=j*2.401,dx=cos(angle)*rng(155,245),dy=sin(angle)*rng(120,224)
 let at=t=>[256+t*dx,280+t*dy-340*t*(1-t)]
 for(let i=0;i<70;i++){
 let t=i/70,p=at(t),q=at(t+.12),s=(1-t)*36
 c.lineWidth=1.9+rng(0,1.8);c.strokeStyle=pick(['#a5ad54','#849749','#7c9044','#526c36','#c0bb67']);c.beginPath();c.moveTo(...p);c.lineTo(q[0]+rng(-s,s),q[1]+rng(-.15,1.4)*s);c.stroke()
 }
 }
 }else{
 let colors=type==='b'?['#132619','#264326','#446531','#738f47','#a6bd60']:['#162d1b','#385522','#59742d','#839731','#bac557']
 // A broken outline and openings between leaf clusters let the sunlight through.
 for(let k=0;k<149;k++){
 let a=k*2.4,r=Math.sqrt(rand())*202,x=256+r*cos(a),y=256+r*sin(a),s=rng(21,57)
 for(let j=0;j<112;j++){
 let A=rand()*TAU,R=s*Math.sqrt(rand()),u=x+cos(A)*R,v=y+sin(A)*R,l=rng(1.3,7.4)
 c.fillStyle=colors[clamp(Math.floor((y-v)/s*2.5+rand()*2.8+(225-v)*.004),0,4)]
 c.beginPath();c.ellipse(u,v,l,l*.48,rng(-1.5,1.5),0,TAU);c.fill()}
 }}
 let m=lam({map:texture(c),vertexColors:true,alphaTest:.5});m.shadowSide=T.DoubleSide
 // Leaf translucency, irregular highlights and shade on the lower clusters.
 // Positions are unchanged, including the edges of each canopy disc.
 m.onBeforeCompile=s=>{
  s.uniforms.fleck={value:grit}
  s.vertexShader='varying vec3 leafWorld;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n leafWorld=position;')
  s.fragmentShader='uniform sampler2D fleck; varying vec3 leafWorld;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   diffuseColor.a*=smoothstep(.014,.10,abs(dot(normalize(vViewPosition),normalize(vNormal))));
   vec2 cluster=leafWorld.xz+leafWorld.y*vec2(.62,.91);
   float air=texture2D(fleck,cluster*.0024).b;
   float leaf=texture2D(fleck,cluster*.027).g;
   float speck=smoothstep(.53,.74,.48*air+.52*leaf);
   float sunlit=smoothstep(.04,.92,vMapUv.y);
   diffuseColor.rgb*=mix(vec3(.71,.75,.83),vec3(1.39,1.38,1.21),sunlit);
   diffuseColor.rgb*=mix(vec3(.78,.81,.86),vec3(1.73,1.43,1.09),speck);
   diffuseColor.rgb+=vec3(.008,.012,.013)*(.75+leaf);
   float family=.5+.5*sin(dot(leafWorld.xz,vec2(.17,.293))+.72*air);
   diffuseColor.rgb*=mix(vec3(.71,1.035,1.105),vec3(1.13,1.07,.78),family);
   diffuseColor.rgb+=vec3(.034,.043,.009)*speck*sunlit;
  `)
 }
 return m
}
const green=leaves('g'),brown=leaves('b'),palmM=leaves('p')
function crown(x,y,z,w,h,t,mat,col,slant=0){
 let a=w*cos(t)/2,b=w*sin(t)/2,dx=slant*sin(t),dz=-slant*cos(t)
 quad([x-a-dx,y-h/2,z-b-dz],[x+a-dx,y-h/2,z+b-dz],[x+a+dx,y+h/2,z+b+dz],[x-a+dx,y+h/2,z-b+dz],col,mat)
}
// Randomness only varies the form and material of an observed crown.
function tree(x,z,h,kind='broad'){
 const palm=kind==='palm',narrow=kind==='median',y=alt(x,z)-.16
 const u=palm?0:rng(-.04,.04)*h,v=palm?0:rng(-.034,.034)*h,ht=h*(palm?.91:narrow?.52:.55),r=palm?.194:narrow?.13:h*(x===105&&z===-3?.0107:.017),l=rand()*PI
 let wood=pick([0x514333,0x594635,0x645647,0x443b30])
 const bend=[x+u*.37+r*.55*sin(l*6),y+ht*.48,z+v*.34+r*.67*cos(l*3)]
 if(narrow||palm)stick([x,y,z],[x+u,y+ht,z+v],r*1.43,r*.68,wood,7,bark)
 else {
  trunkAxis=[[x,y,z],bend,[x+u,y+ht,z+v]]
  stick([x,y,z],bend,r*1.28,r*.955,wood,7,bark)
  stick(bend,[x+u,y+ht,z+v],r*.95,r*.56,wood,7,bark)
 }
 block(x,z,r)
 if(narrow||palm){
  stick([x,y,z],[x+u*1.3/ht,y+1.3,z+v*1.3/ht],r*1.51,r*1.45,0xe5dfcb,8)
  stick([x,y,z],[x+u*.49/ht,y+.49,z+v*.49/ht],r*1.56,r*1.55,0xaa4b30,8)
 }
 if(palm){
  lawnPalm(x,z,h,l)
 }else{
  const width=narrow?3.26:h*rng(.72,1.05),mat=rand()<.49?green:brown
  for(let j=0;j<4;j++){
   const a=l+j*2.4,dx=cos(a)*width*.236,dz=sin(a)*width*.236
   const high=narrow?.62:h>14?rng(.49,.74):rng(.57,.75)
   const limb=[x+u+dx,y+h*high,z+v+dz],joint=[bend[0]+dx*.33,y+h*(high*.43+.146),bend[2]+dz*.35]
   stick(bend,joint,r*.67,r*.42,wood,5,bark)
   stick(joint,limb,r*.45,r*.089,wood,5,bark)
   if(!narrow&&h>10&&((z>=170&&x>-100&&x<180)||(z<0&&x>150&&x<285))){
    const width2=width*(.39+.07*sin(a*6))
    for(let k of [-1,1]){
     let t=a+k*1.27,D=[joint[0]+width*.187*cos(t),joint[1]+h*(.079+.074*cos(4*t)),joint[2]+width*.187*sin(t)]
     stick(joint,D,r*.32,r*.047,wood,5,bark)
     crown(...D,width2,h*.229,t+1,mat,0xd8e9be,.11*h*sin(t))
    }
   }
   crown(x+u+dx,y+h*high,z+v+dz,width*.63,h*(narrow?.6:.43),a+1,mat,0xdbe5c9,h*.057)
  }
  for(let j=0;j<3;j++)crown(x+u,y+h*.754,z+v,width*.84,h*(narrow?.71:.59),l+PI*j/3,mat,0xf6f8e9,j%2?h*.068:-h*.058)
 }
}
// Coarse stands on the hill use exactly one source cell per clump.
 // A basal skirt of leaves is grounded on the terrain even across a steep grade.
const scrub=(()=>{
 const c=canvas(256)
 c.lineCap='round'
 for(let i=0;i<43;i++){
  let x=126+sin(i*28.13)*96,h=130+108*cos(i*124.31),k=cos(i*4.13)*35
  c.strokeStyle='#5b5533';c.lineWidth=2;c.beginPath();c.moveTo(x,260);c.lineTo(x+k,h);c.stroke()
  for(let j=0;j<23;j++){
   let u=j/23,a=x+u*k,b=260+(h-260)*u,L=8+6*sin(i*163+j*2.57)
   c.fillStyle=['#284223','#728d40','#4d682c','#8b9b4b','#314e27'][(i*37+j*11)%5]
   c.beginPath();c.ellipse(a+(j%2?1:-1)*L*.54,b,L,L*.362,(j%2?-1:1)*.71,0,TAU);c.fill()
  }
 }
 return lam({map:texture(c),alphaTest:.39,vertexColors:true})
})()
// Each rendered object must have a raw-height record.
export function landscape(){
 for(const [index,[x,z,h,r,kind,source]] of crowns.entries()){
  if(!supportsStem(crowns[index])){
   // The omitted cover tree consumed six shape choices and four limb
   // elevations. The spreading crown used no random numbers.
   if(kind==='cover')for(let j=0;j<10;j++)rand()
   continue
  }
  if(!(source>=5 && r>=1.1 && h>0))throw Error('Unsupported canopy point')
  planting=new Map()
  if(kind==='gate-crown')gateCrown(x,z,h)
  else if(kind==='gate-palm'||kind==='avenue-palm')gatePalm(x,z,h)
  else if(kind==='column')columnTree(x,z,h)
  else if(kind==='spreading')spread(x,z,h)
  else if(kind==='fork')forked(x,z,h,-1)
  else tree(x,z,h,kind)
  let extent=0
  for(const [g,start] of planting){
   for(let i=start;i<g.p.length;i+=3)extent=Math.max(extent,Math.hypot(g.p[i]-x,g.p[i+2]-z))
  }
  const scale=Math.min(1,(r-.002)/extent),mid=alt(x,z)+.68*h
  for(const [g,start] of planting){
   for(let i=start;i<g.p.length;i+=3){
    g.p[i]=x+(g.p[i]-x)*scale
    g.p[i+2]=z+(g.p[i+2]-z)*scale
    if(g.mat===green||g.mat===brown){
     const lum=crownLight((g.p[i]-x)/r,(g.p[i+1]-mid)/(.39*h),(g.p[i+2]-z)/r)
     g.color[i]*=lum;g.color[i+1]*=lum;g.color[i+2]*=.24+.76*lum
    }
    canopyAudit.vertices++
    canopyAudit.maxExcess=Math.max(canopyAudit.maxExcess,Math.hypot(Math.fround(g.p[i])-x,Math.fround(g.p[i+2])-z)-r)
   }
  }
  if(trunkAxis)connectTrunk(index,trunkAxis,scale)
  trunkAxis=null;planting=null
  ++canopyAudit.count
  shade(x,z,Math.min(r,h*.49),.42)
  shade(x,z,Math.min(r,h*.093),.44)
 }
 // Low plants visible at the verges in the ALLEN tour. Every blade
 // remains inside its individual raw cell, independently of tree proxies.
 for(let [kind,cells] of [['verge',db.understory],['ridge',db.ridgeCells]]){
  for(let [x,z,H] of cells){
   if(!H)throw Error('Unverified planting')
   if(surface(x,z)>174||!surface(x,z))continue
   let y=alt(x,z),t=x+z*4.11,low=kind==='verge'
   const clearance=low?Infinity:trailDistance(x,z)
   if(clearance<2.52)continue
   // Only shorten existing scrub at the trail edge. Keep raw gaps.
   const top=Math.min(H,.27+.46*(clearance-2.52))
   for(let j=0;j<(low?6:4);j++){
    const a=t+j*2.4,w=.41+.061*sin(5*a)
    const h=low?.26+.17*(1+cos(17*t)):top*(.825+.168*sin(j+t*21))
    const bot=low?0:Math.max(0,h-1.05-.84*sin(t+j)**2)
    function p(sign,at){
     const q=[x+w*sign*cos(a),y+at,z+w*sign*sin(a)]
     if(at===0)q[1]=Math.min(q[1],alt(q[0],q[2]))-.18
     if(Math.max(Math.abs(q[0]-x),Math.abs(q[2]-z))>=.5||at>H){standAudit.outside++;throw Error('Vegetation outside cell')}
     return q
    }
    if(low)quad(p(-1,0),p(1,0),p(1,h),p(-1,h),0xd4eb94,scrub)
    else if(j<2){
     // Keep leaf scale consistent on tall cells. Short overlapping layers
     // share a footprint and stay within the same measured height.
     const n=Math.ceil(h/1.12)
     for(let k=0;k<n;k++){
      const base=h*k/n,tip=Math.min(h,h*(k+1)/n+.32)
      quad(p(-1,base),p(1,base),p(1,tip),p(-1,tip),k===0?0x9eac75:0xd7e6a8,scrub)
     }
    }
    else {
     quad(p(-1,bot),p(1,bot),p(1,h),p(-1,h),0xddeec0,j%2?green:brown)
     quad(p(-1,0),p(1,0),p(1,Math.min(h,1.12)),p(-1,Math.min(h,1.12)),0x9cab6c,scrub)
    }
   }
   standAudit[kind]++
   shade(x,z,.65,low?.34:.54)
  }
 }
 return canopyAudit.count
}

// A low branching crown for the observed avenue and garden trees. All
// endpoints and all foliage are constrained by the same raw-disc audit.
function columnTree(x,z,h){
 const y=alt(x,z)-.14,q=[x,y+h*.82,z],phase=x*.37+z
 block(x,z,.185)
 stick([x,y,z],q,.147,.064,0x58473a,9,bark)
 for(let j=0;j<23;j++){
  const t=j*2.4+phase,H=j/23,k=H*.57+.31
  const u=.156*(1-.46*H),a=[x+u*h*cos(t),y+h*k,z+u*h*sin(t)]
  stick([x,y+h*(k-.127),z],a,.061,.022,0x584c3f,5,bark)
  for(let r=0;r<3;r++)crown(...a,h*.262,.31*h,t+r*PI/3,j%3?green:brown,0xd9e5b6,.11*h)
 }
}
function spread(x,z,h){
 const y=alt(x,z)-.14,phase=x*1.82+z*3.14,r=h*.021
 const mid=[x+.33*cos(phase),y+h*.234,z+.33*sin(phase)]
 block(x,z,r)
 stick([x,y,z],mid,r*1.18,r*.83,0x55473d,9,bark)
 if(z>500&&z<668){
  stick([x,y,z],[x+.08*cos(phase),y+1.27,z+.08*sin(phase)],r*1.225,r*1.17,0xe6dbc3,9)
  stick([x,y,z],[x+.03*cos(phase),y+.65,z+.03*sin(phase)],r*1.25,r*1.236,0x974934,9)
 }
 for(let j=0;j<6;j++){
  const a=phase+j*2.4
  const point=(a,d,u)=>[x+h*cos(a)*d,y+h*u,z+h*sin(a)*d]
  const u=.37+.115*(1+cos(3*a)),l=point(a,.115,u)
  stick(mid,l,r*.64,r*.41,0x534639,6,bark)
  for(let k of [-1,0,1]){
   let b=a+k*.66,H=u+.113+.04*sin(a+k),m=point(b,.28,H)
   stick(l,m,r*.42,r*.21,0x5c5044,6)
   for(let i of [-1,0,1]){
    const t=b+i*.31,n=point(t,.402+.06*sin(b*19+i),H+.094+.06*cos(t*17))
    stick(m,n,r*.202,r*.05,0x52463a,4)
    for(let f=0;f<3;f++)crown(...n,h*.31,h*.231,t+f*PI/3,(i+j)%2?brown:green,0xe3f2cf,h*.053*sin(f+t))
   }
  }
  for(let k=0;k<4;k++)crown(...point(a,.178,.77),h*.56,h*.42,k*.85+a,green,0xe6edd1,.93*cos(a))
 }
}

// The original fork next to the hall drive.
function forked(x,z,h,side){
 const y=alt(x,z)-.38,wood=0x554333
 block(x,z,.59)
 const a=[x+side*.39,y+h*.23,z+.19]
 stick([x,y,z],a,.54,.345,wood,8)
 for(let i=0;i<6;i++){
  let t=2.4*i+side,r=h*rng(.133,.31)
  let b=[a[0]+cos(t)*r*.47,a[1]+h*rng(.12,.275),a[2]+sin(t)*r*.47]
  stick(a,b,.26,.155,wood,6)
  for(let j=-1;j<2;j++){
   let angle=t+j*.8,c=[b[0]+cos(angle)*r,b[1]+h*rng(.098,.28),b[2]+sin(angle)*r]
   stick(b,c,.146,.055,wood)
   for(let k=-1;k<=1;k++){
    let u=angle+k*.9,d=[c[0]+cos(u)*2,c[1]+rng(.5,2.7),c[2]+sin(u)*2]
    stick(c,d,.061,.019,wood,4)
    crown(...d,rng(4.2,7.7),rng(3.2,6),u,k===0?green:brown,0xe6edda,rng(-1.5,1.5))
   }
  }
 }
}

// Only the low bed visible at the wall in the supplied reference. Each
// piece of foliage is bounded by one observed square. No patching between
// cells, additional trunks or changes to the campus crown list.
const patch=await (await fetch('./gate-support.json')).json()
export const wallAudit={cells:[],pieces:0}
export function gateFoliage([x,z],a){
 const c=cos(a),s=sin(a)
 const uv=(X,Z)=>[(X-x)*c+(Z-z)*s,(Z-z)*c-(X-x)*s]
 const base=alt(x,z)
 function piece(X,Z,H,left,right,y0,y1,depth,mat,tone){
  const pts=[[left[0],y0,left[1]],[right[0],y0,right[1]],[right[0]+depth[0],y1,right[1]+depth[1]],[left[0]+depth[0],y1,left[1]+depth[1]]]
  for(const [u,y,v] of pts)if(Math.abs(u-X)>=.5||Math.abs(v-Z)>=.5||y>alt(X,Z)+H+.0001)throw Error('Gate canopy outside raw sample')
  quad(...pts,tone,mat)
  wallAudit.pieces++
 }
 for(const [j,row] of patch.h.entries())for(const [i,H] of row.entries()){
  const X=i+patch.x,Z=j+patch.z,[u,v]=uv(X,Z)
  if(!H)continue

  // Clipped bed in front of the lettering. Use the visible length only.
  if(Math.abs(u)<4.6&&Math.abs(v-1.04)<1.35){
   let used=false
   for(let k=0;k<10;k++){
    let w=X-.47+k*.104
    let l=Z-.48,r=Z+.48
    for(const [factor,lo,hi] of [[s,-3.81-u-c*(w-X),3.81-u-c*(w-X)],[c,.68-v+s*(w-X),1.405-v+s*(w-X)]]){
     l=Math.max(l,Z+Math.min(lo/factor,hi/factor))
     r=Math.min(r,Z+Math.max(lo/factor,hi/factor))
    }
    if(l>=r)continue
    piece(X,Z,H,[w,l],[w,r],base+.183,base+.67+.047*cos(2.9*u),[0,0],green,0xdbefa1)
    used=true
   }
   if(used)wallAudit.cells.push([X,Z,H,'bed'])
  }
 }
}

// Palm silhouettes in the photograph. Branches and fronds are illustrative,
// with the same footprint constraint and vertex audit as the other crowns.
// The two lawn palms have compact radial fans and a hanging skirt in
// Main_building_in_IIT_Bombay.jpg. Keep the same canopy bounds.
function lawnPalm(x,z,h,az){
 const y=alt(x,z)-.16,hub=y+h*.91
 for(let j=0;j<69;j++){
  const a=az+j*2.39996,u=j/68,dry=j>=54
  const inclination=1.45-2.93*u+.13*sin(3*j+.36*z)
  const point=(len,t,d,f=0)=>[x+len*cos(t)*cos(a)-d*sin(a),hub+len*sin(t)+f,z+len*cos(t)*sin(a)+d*cos(a)]
  const socket=point(.81,inclination,0)
  stick([x,hub-.22,z],socket,.062,.032,dry?0x675238:0x677348,4)
  const col=dry?[0x815f42,0x513c2a,0x946c3e]:u<.36?[0x698138,0x90a34c,0x536a30]:[0x415824,0x667332,0x334d25]
  for(let i=-10;i<=10;i++){
   const t=i/10,len=2.37-.43*t*t+.09*sin(j*2+i*.97)
   const p=(v,s)=>{
    const L=.81+(len-.81)*v,spread=.87*(t+s)*v
    return point(L,inclination-.08*Math.abs(t),spread,-v*v*(dry?.63:.23+.52*u)+.033*(i%2)*v)
   }
   quad(socket,socket,p(.65,.064),p(.65,-.064),col[(j+i+12)%3])
   const tint=col[(i+j+11)%3]
   quad(p(.65,-.051),p(.65,.051),p(1,.008),p(1,-.008),tint)
  }
 }
}
function gatePalm(x,z,h){
 const y=alt(x,z)-.12,phase=(x+z)%TAU
 const p=(e,r,t)=>[x+r*cos(t),y+e,z+r*sin(t)]
 block(x,z,.23)
 for(let j=0;j<24;j++){
  let f=j/24,g=(j+1)/24,r=t=>.23-.072*t+.094*Math.exp(-28*t)
  const col=z<700&&j===0?0x954330:z<700&&j===1?0xe9dfca:[0x8e8376,0x84796d,0x8b8071][j%3]
  stick(p(f*h*.9,0,0),p(g*h*.9,0,0),r(f),r(g),col,9,bark)
 }
 stick(p(.79*h,0,0),p(.89*h,0,0),.184,.223,0x536039,9)
 for(let i=0;i<23;i++){
  let t=phase+i*2.4,b=.89*h,u=i/22,l=1.12+(2.65+.45*sin(i*12.36+phase))*sin(PI*u*.82)
  let f=k=>p(b+(1.56-u*.31)*k*(2-k)-u*u*k*k*5.47,l*k,t)
  for(let j=0;j<7;j++){
   const a=f(j/7),e=f((j+1)/7),w=.054*(7-j)/7
   stick(a,e,w,w*.74,0x656d39,4)
   for(let m=0;m<5;m++){
    const k=(j+m/5)/7,r=f(k),s=f(k+.0105),reach=.055+(.57+.14*sin(i+12.2*j+5.7*m))*sin(PI*k)**.58
    for(let side of [-1,1]){
     function end(q,step){return [q[0]+cos(t)*.39*reach-sin(t)*reach*side,q[1]-reach*(.53+.31*sin(i*12.1+j*.4+m*.8)+step),q[2]+sin(t)*.39*reach+cos(t)*reach*side]}
     const A=end(r,0),B=end(s,.025)
     const feather=(a,b,k)=>a.map((v,n)=>mix(v,b[n],k)+(n===1?.108*reach:0))
     const c=feather(r,A,.54),d=feather(s,B,.54)
     const hue=[0x657f36,0x7c933a,0x577039,0x3c632e][(i+j+m)%4]
     quad(r,s,d,c,hue)
     quad(c,d,A.map((v,i)=>mix(v,B[i],.63)),A.map((v,i)=>mix(v,B[i],.39)),hue)
    }
   }
  }
 }
}
function gateCrown(x,z,h){
 const y=alt(x,z)-.14,stem=[x,y+h*.29,z]
 block(x,z,.45)
 stick([x,y,z],stem,.39,.27,0x544733,9)
 for(let j=0;j<11;j++){
  let t=j*2.4,r=2.06+.89*cos(3*j),a=[x+r*cos(t),y+h*(.45+.16*sin(t)*sin(t)),z+r*sin(t)]
  stick(stem,a,.2,.087,0x534539,7)
  for(let k of [-1,0,1]){
   let u=t+k*.55,d=1.1+.71*sin(j*14+k)
   let b=[a[0]+d*cos(u),a[1]+.6+1.17*cos(3*u),a[2]+d*sin(u)]
   stick(a,b,.112,.025,0x5d513b,5)
   for(let i=0;i<3;i++)crown(...b,4.42,4.35,u+i*PI/3,(i+j)%2?green:brown,0xeaf4cd,.7*cos(u+i))
  }
  crown(x+1.4*cos(t),y+h*.762,z+1.4*sin(t),7.86,h*.47,t,green,0xd0e8b9,1.06*sin(t))
 }
}
