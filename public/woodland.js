// A canopy group is a patch estimate, not an individually surveyed tree.
// All positions are world metres. See materials/canopy-receipt.json.
import {crownLight} from './crown-light.js'
import {surfaces} from './materials.js'
import {branchShape,branchAudit,rootAt,connectFork} from './road-crowns.js'
import {T,alt,surface,crowns,supportsStem,block,shade,woodland,roadCanopy,PI,TAU,cos,sin} from './geo.js'

const atlas=await new T.TextureLoader().loadAsync('./materials/leaf-atlas.webp')
atlas.colorSpace=T.SRGBColorSpace
atlas.anisotropy=2
const breeze={value:0}
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const leaves=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,vertexColors:true,alphaTest:.405})
leaves.shadowSide=T.DoubleSide
// Filtered light through the canopy. Use world space so it stays put when walking.
leaves.onBeforeCompile=s=>{
 surfaces(s)
 s.uniforms.foliageTime=breeze
 s.vertexShader='varying vec3 leafPoint;\n'+s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n leafPoint=position;')
 s.fragmentShader='uniform float foliageTime;varying vec3 leafPoint;\n'+s.fragmentShader.replace('#include <map_fragment>',`
  // A small ripple within each leaf spray. Keep the branch and footprint fixed.
  vec2 bladeUv=vMapUv;
  float gust=sin(leafPoint.x*.42+leafPoint.z*.31+foliageTime*1.38);
  float flex=sin(.71*leafPoint.y+gust+.57*leafPoint.x+foliageTime*1.81);
  float bark=step(.5,vMapUv.x)*step(vMapUv.x,.75)*step(vMapUv.y,.5);
  bladeUv.x+=.0016*(1.-bark)*flex*smoothstep(.03,.76,fract(bladeUv.y*2.));
  diffuseColor*=texture2D(map,bladeUv);
  // Fade almost edge-on leaf cards before they resolve as long thin spikes.
  float faceOn=abs(dot(normalize(vViewPosition),normalize(vNormal)));
  diffuseColor.a*=mix(smoothstep(.018,.125,faceOn),1.,bark);
 `).replace('#include <color_fragment>',`#include <color_fragment>
  vec2 p=leafPoint.xz+leafPoint.y*vec2(-.74,.41);
  float sparkle=sin(p.x*2.+sin(p.y*2.45))*sin(.85*p.y-1.2*p.x);
  float patches=sin(leafPoint.x*.74+leafPoint.y+cos(leafPoint.z*.84));
  float top=fract(vMapUv.y*2.);
  float fresh=.5+.5*patches;
  diffuseColor.rgb*=mix(mix(vec3(.61,.69,.73),vec3(1.31,1.27,1.15),smoothstep(.08,.86,top)),vec3(1.),bark);
  diffuseColor.rgb*=1.+.21*sparkle+.19*patches;
  float green=smoothstep(.015,.052,diffuseColor.g-diffuseColor.r);
  diffuseColor.rgb+=green*vec3(.014,.023,.014)*(.46+.7*fresh);
  // Warm sunlit tips interspersed with cooler deep shade.
  float rim=smoothstep(.3,.92,sparkle+.20*fresh);
  diffuseColor.rgb+=green*vec3(.074,.086,.017)*rim*top;
  // Separate neighbouring crowns with cool undersides and yellow-green tips.
  float grove=.5+.5*sin(dot(leafPoint.xz,vec2(.23,.31))+sin(leafPoint.x*.12));
  vec3 greenTint=mix(vec3(.72,1.055,1.12),vec3(1.14,1.08,.79),grove);
  float freshTip=smoothstep(.66,.97,top)*smoothstep(.14,.76,fresh);
  diffuseColor.rgb*=mix(greenTint,vec3(1.),bark);
  diffuseColor.rgb+=vec3(.043,.059,.009)*freshTip*(1.-bark);
  // World-space bark grain follows the trunk through its flared base.
  if(bark>.5){
   vec2 lateral=leafPoint.xz+vec2(.32,-.3)*leafPoint.zx;
   vec2 uv=vec2(dot(lateral,vec2(.63,.74)),leafPoint.y);
   diffuseColor.rgb*=mix(vec3(1.),grainRatio(9.,uv*vec2(.95,-.31)),.77);
   diffuseColor.rgb*=.87+.16*sin(uv.x*62.+sin(uv.y*5.));
  }
 `)
}
// Accepted once against the outdoor travel mask, before blocking trunks.
export const supportedGroves=[]
export const foliageAudit={groups:0,edges:0,extended:0,skipped:0,photo:0,beds:0,hill:0,road:0,vertices:0,excess:0,above:0}
const tile=184
function batch(scene,list){
 const p=[],uv=[],colors=[],indices=[]
 let X,Y,Z,R,H,profile=null
 // Keep the stem in its height-checked capsule and the fan in its own disc.
 function placed(x,y,z){
  const {a,b,dx,dz,len,lo,hi}=profile
  const shaft=profile.shaft
  const t=shaft?Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/len)):1
  const m=a+dx*t,n=b+dz*t,limit=shaft?1.07:R
  const scale=Math.min(1,(limit-.002)/Math.max(.001,Math.hypot(x-m,z-n)))
  const q=Math.fround(m+(x-m)*scale),s=Math.fround(n+(z-n)*scale)
  const u=Math.fround(Math.max(lo+.002,Math.min(hi-.002,y)))
  if(Math.hypot(q-m,s-n)>limit)branchAudit.outside++
  if(u<lo)branchAudit.low++
  if(u>hi)branchAudit.high++
  branchAudit.vertices++
  p.push(q,u,s)
 }
 const normalize=(x,y,z)=>{
  if(profile)return placed(x,y,z)
  // The support mask is a union of positive 1 m cells. Only use the
  // inscribed disc (convex) so even triangle interiors stay within it.
  const dx=x-X,dz=z-Z,sq=dx*dx+dz*dz
  if(sq>R*R){
   const scale=R/Math.sqrt(sq)
   x=X+dx*scale;z=Z+dz*scale
  }
  const a=Math.fround(x),b=Math.fround(Math.min(y,Y+H)),c=Math.fround(z)
  foliageAudit.excess=Math.max(foliageAudit.excess,(a-X)**2+(c-Z)**2-(R+.002)**2)
  foliageAudit.above=Math.max(foliageAudit.above,b-Y-H-.001)
  p.push(a,b,c)
 }
 function face(a,b,c,d,k,r,g,blue,base=.76){
  const s=p.length/3
  normalize(...a);normalize(...b);normalize(...c);normalize(...d)
  indices.push(s,s+1,s+2,s,s+2,s+3)
  const x=(k&3)*.25,y=k<4?.5:0
  uv.push(x+.003,y+.006,x+.247,y+.006,x+.247,y+.494,x+.003,y+.494)
  const tint=(v,t=base)=>Math.max(0,Math.min(255,Math.round(v*t*142)))
  for(let i=0;i<4;i++){
   const n=3*(s+i)
   const light=profile||k>=6||H<3?1:crownLight((p[n]-X)/R,(p[n+1]-Y-.68*H)/(.4*H),(p[n+2]-Z)/R)
   const level=i<2?base:1
   colors.push(tint(r*light,level),tint(g*light,level),tint(blue*(.24+.76*light),level))
  }
 }
 function tuft(x,y,z,w,h,t,lean,k,c){
  const a=.5*w*cos(t),b=.5*w*sin(t),u=lean*sin(t),v=-lean*cos(t)
  face([x-a-u,y-h*.5,z-b-v],[x+a-u,y-h*.5,z+b-v],[x+a+u,y+h*.5,z+b+v],[x-a+u,y+h*.5,z-b+v],k,...c)
 }
 function limb(a,b,t,ra,rb){
  const dx=ra*cos(t),dz=ra*sin(t),ux=rb*cos(t),uz=rb*sin(t)
  face([a[0]-dx,a[1],a[2]-dz],[a[0]+dx,a[1],a[2]+dz],[b[0]+ux,b[1],b[2]+uz],[b[0]-ux,b[1],b[2]-uz],6,1.4,1.44,1.35,.71)
 }
 for(const [x,z,h,r,tone,kind,id,groupIndex] of list){
  X=x;Z=z;Y=alt(x,z);H=h;R=r-.003
  if(kind===7){
   const [k,,,,L,H]=id,{X:a,Z:b}=rootAt(k)
   const dx=x-a,dz=z-b
   profile={a,b,dx,dz,len:dx*dx+dz*dz,lo:L/10,hi:H/10,shaft:true}
   branchShape(id,face,tuft,()=>{profile.shaft=false})
   profile=null;continue
  }
  let seed=(((x*1048573)^(z*8191))>>>0)+183
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const a=rand()*TAU
  if(kind===6){
   const ht=Math.min(h,tone*.01)*(.63+.36*rand())
   const layers=Math.min(4,Math.ceil(ht/1.18))
   for(let i=0;i<layers;i++){
    const level=ht*(i+.39)/layers
    for(let j=0;j<3;j++){
     const t=a+j*1.047+i*.857
     const shade=[.85+.36*rand(),1.04+.36*rand(),.81+.28*rand()]
     tuft(x,Y+level,z,.952,ht*(1.17+.14*rand())/layers,t,.047,i===0?7:4+j%2,shade)
    }
   }
   continue
  }
  if(kind===5){
   const hi=Math.min(h,tone*(.77+.21*rand()))
   for(let j=0;j<6;j++){
    const t=a+j*2.4,d=.24*rand()
    const c=id===1?[1.71,.47,.37]:id===2?[.91,1.21,.96]:[.82,.97,.62]
    tuft(x+d*cos(t),Y+hi*.42,z+d*sin(t),.86,hi,t,0,7,c)
   }
   continue
  }
  if(kind===2){
   // Each fringe tuft sits entirely inside its own positive sample.
   let hi=Math.min(h,.59+rand()*1.14)
   for(let j=0;j<2;j++)tuft(x,Y+hi*.43,z,.962,hi,a+j*1.53,0,7,[1.02,1.11,1.02])
   continue
  }
  const hue=tone/24,f=.84+.28*rand(),shadeTint=[f*(1.16-.41*hue),f*(.99+.09*hue),f*(.82+.48*hue)]
  const style=rand()<.33?0:rand()<.5?1:2
  const W=R*(.86+.14*rand()),thin=h>W*3.3
  const flare=thin?.81:1
  const s=Y+h*(thin?.49:.38)+h*.18*rand(),lift=Y+h*.756
  const parent=kind===0&&rootAt(crowns.length+groupIndex)
  const lean=parent?Math.min(.142*W,.78):.142*W
  const leanX=lean*cos(a),leanZ=lean*sin(a)
  const fork=[x+leanX,Y+h*(.193+.124*rand()),z+leanZ]
  if(parent){fork[1]=parent.y;connectFork(groupIndex,fork)}
  if(kind!==1&&kind!==4){
   const radius=Math.min(.37,.035+h*(.011+rand()*.006))
   // A short flared collar and a tapered bole. All roots meet the terrain.
   const radiusAt=(t,k)=>radius*(k?1.06:1.65+.37*sin(3*t+a))
   const foot=(t,k)=>{
    const d=radiusAt(t,k),X=x+d*cos(t),Z=z+d*sin(t)
    return [X,k?Y+radius*1.64:alt(X,Z)-.13,Z]
   }
   const top=t=>[fork[0]+radius*.82*cos(t),fork[1],fork[2]+radius*.82*sin(t)]
   for(let j=0;j<5;j++){
    const t=a+j*TAU/5,e=t+TAU/5
    face(foot(t,0),foot(e,0),foot(e,1),foot(t,1),6,1.06,1.15,1.08,.52)
    face(foot(t,1),foot(e,1),top(e),top(t),6,1.26,1.32,1.29,.84)
   }
   for(let j=0;j<3;j++){
    const angle=a+j*PI/3
    tuft(x,lift,z,W*1.92,h*.51,angle,.13*W,style,shadeTint)
   }
  }
  if(kind===3||kind===4){
   // Drooping right-hand crowns and the open lower boughs behind the hall sign.
   const hall=id===3,compact=id===2
   const low=hall?.29:compact?.29:.32
   const count=hall?19:compact?10:12
   const root=kind===4?[x,Y+h*.245,z]:fork
   for(let j=0;j<count;j++){
    const t=a+2.39996*j,v=(j+.5)/count
    const d=(.56+.24*rand())*W
    const tip=[x+cos(t)*d,Y+h*(low+.46*v+.046*rand()),z+sin(t)*d]
    const joint=[x+cos(t+.3)*.51*d,root[1]+(tip[1]-root[1])*.48,z+sin(t+.3)*.51*d]
    const rad=.010*h*(hall?.73:compact?.31:.48)
    for(let i=0;i<2;i++){
     limb(root,joint,t+i*PI/2,rad,rad*.64)
     limb(joint,tip,t+i*PI/2,rad*.68,.029)
    }
    const sage=compact?[1.68,1.78,1.45]:hall?[1.21,1.23,1.15]:[1.45,1.51,1.63]
    for(let k=-1;k<=1;k++){
     const b=t+k*.77,dy=(.035+.052*rand())*h
     const end=[tip[0]+W*.18*cos(b),tip[1]+dy,tip[2]+W*.18*sin(b)]
     limb(tip,end,b,.037,.008)
     tuft(...end,W*(hall?1.01:compact?.70:.89),h*(compact?.29:.313),b+1.3,W*.12,hall?1:compact?0:4,sage)
    }
   }
   continue
  }
  const n=kind===1?6:h<6?3:5
  for(let j=0;j<n;j++){
   const t=a+j*2.39996,dx=W*cos(t),dz=W*sin(t)
   const y=s+.19*h*rand(),offset=.34+.32*rand()
   const tip=[x+dx*offset,y,z+dz*offset]
   if(kind===0&&j<3){
    const width=Math.min(.147,h*.009)
    const joint=[fork[0]+dx*.19,fork[1]+(y-fork[1])*.62,fork[2]+dz*.19]
    for(let k=0;k<2;k++){
     const angle=t+.5*PI*k
     limb(fork,joint,angle,width,width*.72)
     limb(joint,tip,angle,width*.72,.017)
    }
   }
   const L=(.28+.18*rand())*h
   tuft(...tip,W*(.92+.22*rand()),L,t+1.4,W*.14,rand()<.59?style:3,shadeTint)
   if(j%2===0||kind===1){
    const u=rand(),v=y-h*(.055+.116*u)*flare
    tuft(x+dx*.68,v,z+dz*.68,W*.7,L*(.54+.23*u),t+.52,.12*W,4+(j+id)%2,shadeTint)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
 // 16-bit UVs are still finer than 1/30th of an atlas texel.
 const coords=new Uint16Array(uv.length)
 for(let i=0;i<uv.length;i++)coords[i]=Math.round(uv[i]*65535)
 geo.setAttribute('uv',new T.BufferAttribute(coords,2,true))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 const normals=geo.getAttribute('normal').array,packed=new Int8Array(normals.length)
 for(let i=0;i<packed.length;i++)packed[i]=Math.round(normals[i]*127)
 geo.setAttribute('normal',new T.BufferAttribute(packed,3,true))
 geo.computeBoundingSphere()
 foliageAudit.vertices+=p.length/3
 const m=new T.Mesh(geo,leaves)
 m.onBeforeRender=()=>{breeze.value=reduce.matches?0:performance.now()*.001}
 m.name='Satellite canopy';m.castShadow=true;m.receiveShadow=true
 scene.add(m)
}
export function addWoodland(scene){
 const tiles=new Map()
 // A 1 m raster can differ at antialiased edges across browsers. A tree
 // culled by the actual walk mask must take all of its branches with it.
 const culled=new Set()
 branchAudit.culledBoughs=0
 const push=(row,x=row[0],z=row[1])=>{
  const k=Math.floor(x/tile)*100+Math.floor(z/tile)
  if(!tiles.has(k))tiles.set(k,[])
  tiles.get(k).push(row)
 }
 for(const [index,[x,z,h,r,tint,id]] of woodland.groups.entries()){
  if(![0,-1].every(u=>[0,-1].every(v=>surface(x+u,z+v)===96))){
   if(rootAt(crowns.length+index))culled.add(crowns.length+index)
   foliageAudit.skipped++;continue
  }
  supportedGroves.push([x,z,h,r])
  push([x,z,h,r,tint,0,id,index])
  // At an integer-metre crossing all four pixel centres are sqrt(.5)
  // metres away. Include their shared corner, never block paving.
  block(x,z,Math.max(.36,Math.min(.41,.035+h*.018)))
  shade(x,z,r,.42)
  shade(x,z,Math.min(1.5,r*.5),.42)
  foliageAudit.groups++
 }
 for(const [i,r] of woodland.skirt.entries()){
  if(!r||!supportsStem(crowns[i]))continue
  const [x,z,h,m,kind]=crowns[i]
  if(kind!=='cover'||r>m)throw Error('Canopy extent mismatch')
  push([x,z,h,r,11,1,i]);foliageAudit.extended++
 }
 for(const [x,z,h] of woodland.edge){
  if(surface(x,z)!==96)continue
  push([x,z,h,.49,0,2,0]);foliageAudit.edges++
 }
 for(const [x,z,h,r,name] of woodland.photos){
  if(!surface(x,z)||surface(x,z)>174)throw Error('Check photographed canopy position '+name)
  push([x,z,h,r,8,3,name==='hall'?3:name==='92'?2:1])
  block(x,z,.36);shade(x,z,r,.51);foliageAudit.photo++
 }
 for(const [x,z,h,r,kind] of crowns){
  const cafe=x===105&&z===-3
  const hedge=x===103&&z===-98
  const h2=x===-255&&z===-457

  if(x===-38&&z===-41)push([x,z,h,10.7,12,4,3])
  if(cafe||hedge||h2)push([x,z,cafe?8.2:h,cafe?1.18:r,10,4,cafe?2:1])
 }
 for(const [x,z,h,name,profile,ceiling] of woodland.beds){
  if(surface(x,z)!==96)continue
  push([x,z,h,.49,ceiling,5,profile]);shade(x,z,.63,.41);foliageAudit.beds++
 }
 for(const [x,z,h,kind,ceiling] of woodland.low){
  if(surface(x,z)!==96)continue
  push([x,z,h,.49,ceiling,6,kind])
  if(kind===0)foliageAudit.hill++
  else foliageAudit.road++
 }
 for(const row of roadCanopy){
  if(culled.has(row[0])){branchAudit.culledBoughs++;continue}
  const {X,Z}=rootAt(row[0])
  push([row[1],row[2],1,row[3],0,7,row],X,Z)
 }
 for(let list of tiles.values())batch(scene,list)
 if(branchAudit.attached+culled.size!==branchAudit.parents||branchAudit.boughs+branchAudit.culledBoughs!==roadCanopy.length||
    branchAudit.outside||branchAudit.low||branchAudit.high)throw Error('Road crown audit failed')
 if(foliageAudit.excess||foliageAudit.above)throw Error('Canopy outside supported bounds')
}
