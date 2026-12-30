// East front and NE porch. Local u runs along the wall, v points outwards.
// Dimensions between footprint corners are estimates from the linked photographs.
import {T,db,alt,PI,sin,cos,canvas,texture,shade,hallPoint,corners,barrier} from './geo.js'
import {box,quad,stick,cap} from './scene.js'

const cream=0xe4d7bc, chalk=0xf0ebd9, shadeStone=0xb39e83, steel=0x403e39, glass=0x213135
function frame(x,z,t,y){
 const c=cos(t),s=sin(t)
 const point=(u,v,h)=>[x+u*c+v*s,y+h,z+u*s-v*c]
 const block=(u,v,h,w,d,H,col)=>box(...point(u,v,h),w,H,d,col,t)
 const face=(u,v,h,w,H,col)=>quad(point(u+w/2,v,h),point(u-w/2,v,h),point(u-w/2,v,h+H),point(u+w/2,v,h+H),col)
 return {point,block,face}
}
function kerb(a,b){
 const t=Math.atan2(b[1]-a[1],b[0]-a[0]),d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.84)
 for(let i=0;i<n;i++){
  const x=a[0]+(i+.5)/n*(b[0]-a[0]),z=a[1]+(i+.5)/n*(b[1]-a[1])
  box(x,alt(x,z)-.09,z,d/n,.245,.21,i%2?0x39342f:0xf0e4cc,t)
 }
}
export function mainBuilding(){
 const y=alt(45,-90)+.06,t=Math.atan2(93.96,7.5)
 const {point:P,block:B,face:F}=frame(38.99,-89.54,t,y)
 // The long wall follows OSM 52511388. The photo does not show its ends.
 // u increases towards the south lawn. The visible rhythm is approximately
 // 55–56 px between piers for a 196 px high elevation in the 960 px reference.
 const south=68.12,north=-52.72,span=south-north,mid=(north+south)/2
 const pitch=4.59,datum=4.1,levels=[0,3.97,7.99,11.96,14.99]
 const pier=0xddd9d5,beam=0xf4f3ec
 B(mid,-.83,-.52,span,.38,15.82,0x1a1714)
 B(mid,.04,14.91,span,1.45,1.04,0xb8a48f)
 B(mid,.79,15.85,span,.14,.108,cream)
 B(mid,.35,14.87,span,1.04,.112,0x8d8275)
 // Six vertical repeats and about thirteen slots across each photographed
 // panel. Half-course offsets produce the interlocking screen. Its front face
 // stands clear of recessed, shaded glazing. Exact depths are estimates.
 function screen(lo,hi,y0,y1){
  const w=hi-lo,h=y1-y0,m=(lo+hi)*.5,cols=Math.max(1,Math.round(w/.302))
  const dx=w/cols,dh=h/6
  F(m,-.54,y0,w,h,0x21141b)
  for(let i=0;i<=cols;i++){
   B(lo+i*dx,.335,y0,.103,.31,h,0xe5d3c0)
   if(i===cols)break
   for(let j=0;j<6;j++){
    let bottom=y0+(j+(i%2?.23:.73))*dh
    B(lo+(i+.5)*dx,.338,bottom-.051,dx-.09,.31,.102,0xdac4ac)
   }
  }
  for(let a of [y0,y1-.085])B(m,.335,a,w,.36,.085,beam)
 }
 function glassBay(lo,hi,base,top,entry,upper){
  const w=hi-lo,m=(lo+hi)/2,h=top-base
  const sill=entry?0:upper?.91:1.03
  // Horizontal strips of clear and shaded glass, with a deeper doorway.
  let recess=entry?-.52:-.25
  F(m,recess,base,w,h,entry?0x0d0909:0x110f11)
  if(!entry){
   B(m,-.09,base,w,.48,sill,upper?0xb4b3b1:0xb8aca1)
   B(m,.1,base+sill-.095,w,.47,.095,0xe3dfd2)
   B(m,.124,base+.25,w,.08,.062,0xa59f92)
   F(m,recess+.012,base+sill,w,upper?.61:.97,upper?0x212a32:0x161a1d)
  }
  const panes=Math.max(1,Math.round(w/1.06))
  for(let k=0;k<=panes;k++)B(lo+k*w/panes,recess+.05,base+sill,.055,.101,h-sill,entry?0xb8afa0:0x9b9b91)
  for(let strip of entry?[.44,1.14,2.46,3.56]:upper?[1.48,2.5]:[1.12,2.04,2.79]){
   if(strip<h)B(m,recess+.078,base+strip,w,.083,.073,entry?0xbcad97:0xaaa99f)
  }
  if(entry)return
  if(upper){
   // Slim upper vents visible across the top row.
   for(const y0 of [1.15,1.48,2.65])B(m,recess+.09,base+y0,w,.13,.052,0xbdb7ae)
   return
  }
  // Four projecting blades, held by slim vertical fins. These replace the
  // former printed-looking horizontal bands on the opening side of the wall.
  for(let k=0;k<4;k++){
   const y=base+2.12+k*.378
   B(m,.269,y,w,.94,.093,k===3?beam:0xf7e8d8)
   B(m,.735,y-.05,w,.05,.048,0x998d7b)
  }
  for(let k of [.225,.5,.775])B(lo+w*k,.59,base+2.02,.066,.275,1.65,pier)
 }
 for(let i=-13;i<15;i++){
  let lo=Math.max(north,datum+i*pitch),hi=Math.min(south,datum+(i+1)*pitch)
  if(hi<=lo)continue
  let w=hi-lo,m=(lo+hi)/2
  B(lo,.12,-.19,.39,1.08,15.18,pier)
  for(let j=0;j<4;j++){
   let low=levels[j],high=levels[j+1]
   let lintel=j===3?.08:.245
   B(m,.095,high-lintel,w,.97,lintel,beam)
   if(j<3)B(m,.52,high-lintel-.066,w,.13,.067,0x90816e)
   const a=lo+.19,b=hi-.19
   if(b-a<.2)continue
   if((j===1||j===2)&&i>=-4&&i<=-1){
    screen(a,b,low+.045,high-lintel-.06)
   }else if(j===0&&i===-2){
    const edge=lo+pitch*.55
    screen(a,edge,.075,high-lintel)
    B(edge,.16,0,.115,.72,high-lintel,pier)
    glassBay(edge,b,0,high-lintel,true,false)
   }else if(j===0&&(i===-3||i===-4)){
    screen(a,b,.075,high-lintel)
   }else glassBay(a,b,low,high-lintel,j===0&&i===-1,j===3)
  }
 }
 B(south,.08,-.12,.31,.9,15.08,pier)
 B(.98,.6,-.088,6.63,2.38,.167,0xa39582)
 // The projecting stair bay is visible on the left in the 2010 lawn panorama.
 const stair=40.31
 B(stair,.837,-.47,8.43,1.01,16.86,0xe0d2c0)
 for(let k=0;k<4;k++){
  B(stair,1.36,k*3.99+.13,8.44,.19,.245,0xc5b49f)
  F(stair+.82,1.38,k*3.99+2.23,3.22,.59,0x36474b)
  for(let j=0;j<=4;j++)B(stair-.79+j*.805,1.41,k*3.99+2.23,.05,.07,.59,0x92998e)
 }
 for(let side of [-1,1])B(stair+side*4.11,1.32,-.28,.24,.38,16.72,0xe5dace)
 // The central vaults are visible from the lawn and overhead, behind the fascia.
 for(let i=-5;i<1;i++)for(let k=0;k<8;k++){
  const u=datum+i*pitch+k*pitch/8,v=u+pitch/8,h=15.30+.76*sin(k*PI/8),h2=15.30+.76*sin((k+1)*PI/8)
  quad(P(u,-11,h),P(v,-11,h2),P(v,.24,h2),P(u,.24,h),0xe5dfcd)
 }
 const lane=x=>-88.97-(x-45.94)*.07234
 for(let side of [-1,1])kerb([45.9,lane(45.9)+side*2.62],[106.6,lane(106.6)+side*2.62])
 const x=82.6,z=lane(x)+3.91
 stick([x,y-.2,z],[x,y+3.68,z],.078,.067,steel)
 stick([x,y+3.56,z],[x,y+3.78,z],.095,.186,0xbfc3b9,7)
 box(x,y+3.77,z,.35,.19,.35,0xece4c9)
 box(x,y+3.98,z,.43,.082,.43,steel)
}

export function convocation(scene){
 const [, ,ring]=db.b.find(b=>b[0]===52511756)
 const [x,z]=hallPoint(0,0),t=Math.atan2(.83069,.55675),y=alt(-56,-5)+.04
 const {point:P,block:B,face:F}=frame(x,z,t,y)
 // Keep the irregular auditorium outline. The roof rises in shallow curved tiers.
 corners(ring,(a,b,A,C,L,angle)=>{
  box((a+A)/2,y-2.5,(b+C)/2,L+.12,12.7,.32,0xcbb5a7,angle)
  box((a+A)/2,y+9.92,(b+C)/2,L+.12,.39,.66,0xbda58e,angle)
 })
 cap(ring,y+10.12,0xc4ac8c)
 for(let i=0;i<6;i++){
  let w=26.5-i*2.28,d=-(i*9.36+5)
  for(let j=-12;j<12;j++){
   const at=(k,l,h)=>P(k*(w-2.3*l)/12,d-9.4*l+2.68*(k/12)**2,h)
   const h=10.4+i*.44
   quad(at(j,0,h),at(j+1,0,h),at(j+1,1,h+.41),at(j,1,h+.41),0xe9dfcb)
   quad(at(j,0,10),at(j+1,0,10),at(j+1,0,h),at(j,0,h),0xc8b49e)
   for(let k of [-12,12])if(j===0)quad(at(k,0,10),at(k,0,h),at(k,1,h+.41),at(k,1,10),cream)
  }
 }
 // Clerestory vents visible above the gables.
 for(let i=-3;i<=3;i++){
  const h=i%2?7.1:6.42
  B(i*2.1,.29,h,.53,.32,.44,0x9b8b76)
  B(i*2.1,.46,h+.06,.34,.09,.31,0x494035)
  B(i*2.1,.37,h-.1,.76,.53,.12,cream)
 }
 B(0,.33,8.19,29.8,.52,.21,0xbca99c)
 // Visible folded plates, alternating screened bays and recessed doors.
 const width=3.3
 for(let i=-4;i<=4;i++){
  let m=i*width,a=m-width/2,b=m+width/2
  for(let [s,e,l,h] of [[a,m,4.06,5.37],[m,b,5.37,4.06]]){
   quad(P(s,-.4,l),P(e,-.4,h),P(e,5.05,h),P(s,5.05,l),chalk)
   quad(P(s,5.05,l),P(e,5.05,h),P(e,5.05,3.88),P(s,5.05,3.88),0xe5b18c)
   stick(P(s,5.08,l),P(e,5.08,h),.088,.088,chalk,6)
  }
  B(a,4.84,-.49,.21,.39,4.63,cream)
  B(m,4.8,3.66,width,.42,.23,0xc19d8c)
  const door=Math.abs(i)===2
  F(m,1.06,0,width,3.76,door?0x201f1b:0x786758)
  if(i===0){
   for(let r=0;r<10;r++)for(let c=0;c<7;c++)
    F(m-1.34+c*.424+(r%2)*.19,1.096,.25+r*.237,.309,.14,0x262123)
  }
  if(door){
   for(let k=-2;k<=2;k++)B(m+k*.73,1.19,.04,.11,.12,2.79,steel)
   B(m,1.21,.11,width,.15,.11,0x433933)
  }
  F(m,4.59,2.68,width,1.02,0x403329)
  for(let j=0;j<5;j++){
   B(m,4.77,2.64+.224*j,width,.29,.09,0xd9c3a7)
   for(let k=0;k<8;k++)B(a+.11+(j%2)*.19+k*.399,4.74,2.68+.224*j,.1,.25,.21,0xe2caac)
  }
 }
 B(14.85,4.84,-.4,.24,.38,4.6,cream)
 B(0,3,-.71,29.8,5.86,.83,0xac9c84)
 for(let s of [-1,1]){
  barrier(hallPoint(s*5.28,16),hallPoint(s*5.28,28))

  for(let v=16;v<28;v++){

   const side=(j,k,h)=>{let [X,Z]=hallPoint(s*5.28+j,v+k);return [X,alt(X,Z)+h,Z]}
   for(let j of [-.18,.18])quad(side(j,0,-.2),side(j,1,-.2),side(j,1,.71),side(j,0,.71),0xbcc5ac)
   quad(side(-.18,0,.71),side(.18,0,.71),side(.18,1,.71),side(-.18,1,.71),0xdfdfc7)
   if(v===27)quad(side(-.18,1,-.2),side(.18,1,-.2),side(.18,1,.71),side(-.18,1,.71),0xc4c5ae)
  }
  let [u,w]=hallPoint(s*6.26,6.47),Y=alt(u,w)
  stick([u,Y-.2,w],[u,Y+4.42,w],.062,.054,steel)
  stick([u,Y+4.31,w],[u,Y+4.72,w],.17,.32,chalk,9)
 }
 // Low stone name slab, photographed on the right when facing the hall.
 barrier(hallPoint(-14,26),hallPoint(-5.4,26))
 const [A,C]=hallPoint(-9.7,26),Y=alt(A,C)
 box(A,Y-.44,C,8.57,2.22,.48,0x4a4135,t)
 const c=canvas(1280,200)
 c.fillStyle='#938888';c.fillRect(0,0,1280,200)
 c.fillStyle='#201e22';c.textAlign='center';c.font='600 61px Arial'
 c.fillText('C O N V O C A T I O N   H A L L',640,88)
 c.font='bold 57px sans-serif';c.fillText('दीक्षांत सभागृह',640,166)
 const sign=new T.Mesh(new T.PlaneGeometry(8.24,1.49),new T.MeshLambertMaterial({map:texture(c)}))
 sign.position.set(A+.22,Y+.88,C-.148);sign.rotation.y=PI-t;sign.receiveShadow=true;scene.add(sign)
}
