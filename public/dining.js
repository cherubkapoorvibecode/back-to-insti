// The mapped north roof of Gulmohar is an open space. The map does not
// contain the post grid or a furniture plan. The frame at 4:14 establishes
// the canopy shape, chair form, table surface, mats and white structure.
import {T,db,alt,cos,sin,PI,corners,canvas,texture,barrier,shade,dist} from './geo.js'
import {box,quad,stick,cap} from './scene.js'
import {board,fence} from './walks.js'
// Soft contact beneath seats, posts and glass. UVs stay in the local frame.
const ao=(()=>{
 const c=canvas(96),g=c.createRadialGradient(48,48,3,48,48,46)
 g.addColorStop(0,'#181209a1');g.addColorStop(.5,'#28180d51');g.addColorStop(1,'#29150700')
 c.fillStyle=g;c.fillRect(0,0,96,96)
 return new T.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,side:T.DoubleSide})
})()
function contact(x,y,z,w,d){
 const p=(a,b)=>[x+a*w,y,z+b*d]
 quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1),0xffffff,ao)
}
const white=0xeee8d9,steel=0x888986,cream=0xe3d2ac,glazing=0x35423e
function chair(x,z,a,y,tone){
 contact(x,y+.041,z,.49,.49)
 const c=cos(a),s=sin(a),q=(u,h,v)=>[x+c*u-s*v,y+h,z+c*v+s*u]
 for(let u of [-.182,.182])for(let v of [-.16,.16])stick(q(u*1.15,0,v*1.16),q(u,.43,v),.017,.023,steel)
 box(x,y+.412,z,.451,.045,.41,tone,a)
 // Continuous curved back with rounded shoulders and a return at the rim.
 for(let i=0;i<8;i++){
  const b=j=>j*.062-.248
  const p=(u,h)=>q(u*(.89+.16*h),.43+h*(.422-46*u**4),.196+.098*h-u*u*1.23)
  for(let [lo,hi] of [[0,.26],[.26,.89],[.89,1]])quad(p(b(i),lo),p(b(i+1),lo),p(b(i+1),hi),p(b(i),hi),tone)
  stick(p(b(i),1),p(b(i+1),1),.009,.009,tone,4)
 }
}
export const gardenTables=[],inside92=[]
function setting(x,z,y,k){
 gardenTables.push({x,z,y,k})
 contact(x,y+.033,z,1.67,1.23)
 // Two square tables make a shared top. Keep open aisles down the middle.
 for(let side of [-1,1]){
  const u=x+side*.449
  box(u,y+.724,z,.896,.053,.928,0xe4ddcb)
  for(let a of [-.348,.348])for(let b of [-.33,.33])stick([u+a,y,z+b],[u+a,y+.73,z+b],.024,.025,steel,6)
  for(let j of [-1,1]){
   box(u,y+.777,z+.268*j,.531,.005,.317,0x756453)
   chair(u,z+j*(.654+.045*sin(k+side*j)),(j<0?PI:0)+.087*cos(u+k+j),y,(k+side+j)%3?0xd88962:0xe3d9bd)
  }
 }
 box(x,y+.78,z,.177,.12,.119,0x48413b)
 box(x,y+.901,z,.116,.021,.042,white)
 for(let u of [-.34,.34])stick([x+u,y+.78,z],[x+u,y+.91,z],.036,.044,0xd8d5c6,8)
 barrier([x-.65,z],[x+.65,z],.56)
 shade(x,z,1.94,.63)
}
// Black pedestal fan in the dining sequence. Place it alongside a post,
// clear of the walkway. The exact service layout cannot be read in the film.
function pedestal(x,z){
 const y=alt(x,z)+.067,c=0x292a27
 const p=(u,v,d=0)=>[x+d,y+1.53+v,z-u]
 stick([x,y,z],[x,y+1.46,z],.031,.025,c,8)
 box(x,y,z,.47,.054,.45,c)
 stick(p(0,0,-.17),p(0,0,.113),.102,.072,0x30302e,15)
 const at=(i,r,d)=>p(r*cos(i*PI/15),r*sin(i*PI/15),d)
 for(let i=0;i<30;i++){
  for(let r of [.34,.335,.215]){
   const d=r===.34?-.075:r===.335?.037:.087
   stick(at(i,r,d),at(i+1,r,d),.008,.008,c,4)
  }
  stick(at(i,.34,-.075),at(i,.335,.037),.004,.004,c,4)
  stick(at(i,.335,.037),at(i,.06,.105),.004,.004,c,4)
  if(i%10===0)quad(at(i,.056,0),at(i+2,.296,0),at(i+5,.31,0),at(i+3,.068,0),0x50514e)
 }
 box(x+.115,y+1.495,z,.012,.07,.073,0x979786)
 contact(x,y+.014,z,.57,.57);barrier([x,z],[x+.02,z],.22)
}
function garden(){
 const [a,b,c,d]=db.outlines[1521381754]
 const loc=(u,v)=>[a[0]+(b[0]-a[0])*u+(d[0]-a[0])*v,a[1]+(b[1]-a[1])*u+(d[1]-a[1])*v]
 const p=(u,v,h)=>{let [x,z]=loc(u/5,v/4);return [x,alt(x,z)+h,z]}
 const high=3.12
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const q=(x,z,h)=>p(i+x,j+z,h)
  const top=q(.5,.5,4.68)
  const loop=[[0,0],[1,0],[1,1],[0,1],[0,0]]
  for(let k=0;k<4;k++){
   const A=q(...loop[k],high),B=q(...loop[k+1],high)
   const mid=t=>[A[0]+t*(B[0]-A[0]),A[1]+t*(B[1]-A[1]),A[2]+t*(B[2]-A[2])]
   const pitch=(v,t)=>v.map((r,k)=>r+(top[k]-r)*t-(k===1?.138*sin(t*PI):0))
   for(let t of [0,.25,.5,.75])quad(pitch(A,t),pitch(B,t),pitch(B,t+.25),pitch(A,t+.25),k%2?0xf2dfbf:0xf9eaca)
   stick(A,top,.056,.04,white,6)
   stick(A,B,.064,.064,white,6)
   const C=mid(.5),D=[C[0],C[1]-.21,C[2]]
   stick(D,A,.033,.033,white);stick(D,B,.033,.033,white)
   stick(C,D,.022,.022,white)
   quad(A,B,[B[0],B[1]-.145,B[2]],[A[0],A[1]-.145,A[2]],0xe7dbbf)
  }
  const [x,y,z]=q(.5,.5,0)
  // A continuous floor, with a narrow service aisle by the existing path.
  for(let m=0;m<4;m++)for(let n=0;n<4;n++){
   const tile=(u,v)=>q((m+u)/4,(n+v)/4,.058)
   quad(tile(0,0),tile(0,1),tile(1,1),tile(1,0),(m+n)%2?0xaa9983:0xb4a68f)
  }
  shade(x,z,6,.38)
  if(i===2)continue
  for(let m of [-1,1]){
   const X=x,Z=z+m*1.47
   if(Z>224||[[13,222],[28,211]].some(h=>dist(h,[X,Z])<2.05))continue
   setting(X,Z,alt(X,Z)+.062,j*5+i+m)
  }
 }
 for(let i=0;i<=5;i++)for(let j=0;j<=4;j++){
  let [x,y,z]=p(i,j,0)
  stick([x,y-.1,z],p(i,j,high+.02),.092,.091,white,10)
  stick([x,y,z],[x,y+.21,z],.133,.128,0xa89d87,8)
  barrier([x,z],[x+.02,z],.1)
 }
 pedestal(30.76,213.56)
 // A low timber divider at the side of the seating and a service counter.
 // No lettering, prices, stock or extra walls inferred beyond the frame.
 const oak=0x915a38
 for(let z of [204.1,211.1]){
  const x=12.3,y=alt(x,z)
  box(x,y+.059,z,.089,1.04,4.69,0xc6a881)
  box(x,y+1.075,z,.127,.057,4.79,oak)
  for(let j of [-2.32,0,2.32])box(x,y,z+j,.13,1.16,.103,oak)
  barrier([x,z-2.34],[x,z+2.34],.06)
 }
 const y=alt(16.04,202.48)
 box(16.04,y+.04,202.48,4.05,.876,.76,oak)
 for(let i=0;i<26;i++)box(14.1+i*.153,y+.054,202.876,.018,.866,.027,0x76462e)
 box(16.04,y+.91,202.48,4.19,.105,.94,0x494135)
 for(let i of [-1,1])box(16.04+i*1.97,y+.97,202.21,.079,1.49,.08,0x624633)
 box(16.04,y+2.04,202.21,4.05,.49,.12,0x70432d)
 for(let i of [-1,0,1])box(16.04+i*1.27,y+2.098,202.29,1.16,.36,.064,0xe9b445)
 barrier([14.02,202.48],[18.067,202.48],.38)
 fence([34.9,200],[35.6,212.6],'stone',.68)
 fence([35.8,219.2],[36.1,227.5],'stone',.68)
}
function mainBlock(){
 const ring=db.b.find(r=>r[0]===52511381)[2],base=alt(26,242)
 box(16.83,base-.58,243.8,18.45,11.38,31.2,0xd9c7a7,-.018)
 cap(ring,base+10.84,0xcbbea2)
 corners(ring,(x,z,X,Z,d,t)=>{
  const p=(u,v,h)=>[x+cos(t)*u-sin(t)*v,base+h,z+sin(t)*u+cos(t)*v]
  const b=(u,v,h,w,D,H,col)=>box(...p(u,v,h),w,H,D,col,t)
  const n=Math.round(d/4.2),step=d/n
  for(let i=0;i<n;i++){
   const m=(i+.5)*step
   for(let j=0;j<3;j++){
    const h=3.6*j
    b(m,.32,h+.025,step,.26,3.42,0x37342e)
    b(m,.493,h+(j?.88:.03),step-.35,.12,j?2.15:2.89,j?0x627062:0x28302f)
    for(let k=0;k<5;k++)b(m+step*(k-2)/4,.56,h,.063,.075,3.18,0x494137)
    for(let k of [1.46,2.45,2.94])b(m,.56,h+k,step,.068,.06,0x483f37)
    if(j)b(m,.56,h,step,.19,.84,cream)
    b(m,.56,h+3.02,step,.6,.6,cream)
   }
   b(i*step,.65,-.32,.32,.51,11.5,white)
  }
  b(d/2,.24,10.69,d+.56,1.71,.61,cream)
  b(d/2,1.06,10.59,d+.56,.11,.14,0xab9d83)
 })
 // Canara Bank arch adjacent to the garden, immediately north of the bays.
 const blue=0x1677b2
 // White liner behind the blue frame. Keep the arch open.
 for(let side of [-1,1]){
  box(34.04,base-.33,231.5+side*1.52,.53,3.39,.25,white)
  box(34.02,base-.13,231.5+side*1.376,.22,3.06,.042,steel)
 }
 box(34.04,base+2.74,231.5,.53,.29,3.39,white)
 box(33.88,base+3.29,231.5,1.16,.145,3.84,blue)
 const benchY=alt(33.16,235.47)
 for(let i of [-1,1])box(33.16,benchY,235.47+i*.67,.474,.418,.14,0x89837b)
 box(33.16,benchY+.408,235.47,.57,.109,1.92,0xc8c2b5)
 barrier([33.16,234.55],[33.16,236.39],.26)
 contact(33.16,benchY+.022,235.47,.71,1.4)
 for(let s of [-1,1])box(34.31,base-.43,231.5+s*1.78,.29,3.48,.364,blue)
 box(34.31,base+2.99,231.5,.31,.5,3.92,blue)
 board(34.48,base+3,231.5,-PI/2,3.85,.46,'Canara Bank','#1675ad','#fffce6')
}
function cafe92(){
 // Point 9935560217, no surveyed perimeter. Set the frontage inside the
 // surrounding footpaths. Photos in IITB ACR 2022–23, p.11.
 const [a,b]=db.pins[9935560217],x=a+3.1,z=b-1,y=alt(x,z),w=9.5,d=10.2
 box(x,y-.82,z,w,1.08,d,0x817262)
 // An open view through the glazing. Furniture and lights follow the
 // report photos. Their arrangement and the counter depth are illustrative.
 const glass=new T.MeshPhongMaterial({color:0x8ba5a3,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide,shininess:54,specular:0xdce8dd})
 box(x,y+.23,z,w,.11,d,0xb2a792)
 box(x,y+3.39,z,w,.16,d,0xe6dbcb)
 box(x,y+.31,z-4.93,w,3.2,.19,0x735443)
 for(let k=0;k<3;k++){
  box(x-2.1+k*2.1,y+2.03,z-4.744,1.99,.92,.085,0x332e29)
 }
 box(x,y+.31,z-3.39,6.2,1,.94,0x76563c)
 box(x,y+1.31,z-3.39,6.44,.087,1.03,0xdbc9af)
 const lamp=new T.MeshBasicMaterial({color:0xffe1a5,side:T.DoubleSide})
 for(let i of [-1,1])for(let j of [-1,0,1]){
  let u=x+2.79*i,v=z+.79+j*2.52
  box(u,y+1.03,v,1.38,.069,.81,0xac744a)
  for(let s of [-1,1]){
   box(u+s*.53,y+.32,v,.087,.738,.61,0x644938)
   inside92.push({x:u,z:v+.66*s,angle:s===1?0:PI,y:y+.344,cup:[u+.06,v+.235*s]})
   chair(u,v+.66*s,s===1?0:PI,y+.344,0xb48460)
  }
  stick([u,y+2.46,v],[u,y+3.45,v],.012,.012,0x42392e)
  stick([u,y+2.31,v],[u,y+2.52,v],.203,.07,0x754427,12)
  stick([u,y+2.28,v],[u,y+2.34,v],.105,.132,white,10,lamp)
 }

 for(let j=0;j<4;j++){
  const t=j*PI/2,W=j%2?d:w,D=j%2?w:d
  const q=(u,v,h)=>[x+u*cos(t)-(D/2+v)*sin(t),y+h,z+u*sin(t)+(D/2+v)*cos(t)]
  const B=(u,v,h,L,T,H,c)=>box(...q(u,v,h),L,H,T,c,t)
  for(let i=-4;i<=4;i++){
   let m=i*W/9,door=j===0&&Math.abs(i)<=1
   let pane=(u,h)=>q(u,.082,h)
   quad(pane(m-W/18,.26),pane(m+W/18,.26),pane(m+W/18,3.47),pane(m-W/18,3.47),0xffffff,glass)
   if(door&&i===0)for(let a of [-1,1])B(m+.38*a,.176,1.07,.033,.044,.74,0xb9b3a8)
   if(!door)for(let k=0;k<9;k++){
    const step=W/9/4
    const start=k%2?-1:0
    for(let f=start;f<4;f++){
     const edge=k%2&&(f===-1||f===3),offset=k%2?(f===-1?.75:f===3?.25:.5):0
     B(m+(f-1.5+offset)*step,.092,.26+.092*k,step*(edge?.5:1)-.008,.154,.086,[0x99553e,0xa65e41,0x965238,0xb06945][(i+k*7+f*5+20)%4])
    }
   }
   B(m-W/18,.1,.21,.059,.21,3.28,0x313632)
   B(m,.114,2.86,W/9,.14,.062,0x353732)
  }
  B(0,.6,3.45,W+2.42,1.24,.44,0xebe8de)
  B(0,.6,3.44,W+2.42,1.24,.065,0x9e9b92)
  for(let h of [3.96,4.75])B(0,-.15,h,W,.052,.047,0x727775)
  for(let i=0;i<=44;i++)B(W*(i/44-.5),-.15,3.89,.026,.029,.9,0x646768)
  B(0,-.15,4.61,W,.052,.036,0xa89c88)
  // The upper canopy and hangers appear in the 2025 view. The 2023
  // reference shows an open terrace. The ridge height is estimated.
  for(let u of [-W*.49,0,W*.49])B(u,-.17,3.87,.074,.075,2.43,0xcac8bf)
  B(0,-.17,6.23,W+.1,.088,.1,0xb7bbb7)
  for(let v of [-1.03,-.37,.3])B(0,v,3.86,W+.1,.038,.031,0xe1d7c7)
  for(let i=-4;i<=4;i++)B(W*i/9,1.225,3.46,.016,.013,.413,0x857e6e)
  let A=q(-W/2,0,0),C=q(W/2,0,0)
  barrier([A[0],A[2]],[C[0],C[2]],.15)
 }
 box(x,y+3.46,z,w,.43,d,0xeae5d7)
 board(x+.84,y+3.43,z+d/2+1.24,0,2.86,.49,'Cafe 92','#ece9df','#352d29')
 board(x+w/2+1.24,y+3.43,z+2.74,-PI/2,2.38,.49,'कॅफे ९२','#ece9df','#352d29')
 const eave=(u,v,h)=>[x+u,y+h,z+v]
 for(const s of [-1,1]){
  const edge=5.22*s
  quad(eave(-5.05,edge,6.29),eave(5.05,edge,6.29),eave(5.05,0,7.05),eave(-5.05,0,7.05),0xb5b8b7)
  for(let j=-2;j<=2;j++){
   const u=j*2.4
   stick(eave(u,edge,6.24),eave(u,0,6.98),.044,.044,0x6c726f)
   for(let v of [1.33,3.55]){
    const h=6.95-.145*v
    stick(eave(u,s*v,h),eave(u,s*v,h-.41),.012,.012,steel)
    stick(eave(u,s*v,h-.41),eave(u,s*v,h-.55),.055,.165,0x414649,10)
   }
  }
 }
 for(let s of [-1,1]){
  const u=x+s*1.55
  box(u,y+.28,z+d/2+.12,.3,3.17,.31,0x965439)
  for(let i=0;i<37;i++)box(u,y+.29+i*.084,z+d/2+.278,.299,.007,.007,0x583a32)
 }
 box(x,y+2.69,z+d/2+.178,1.8,.32,.3,0xbba88a)
 box(x,y+2.74,z+d/2+.33,1.63,.215,.017,0x403c32)
 for(let i=0;i<2;i++)box(x,y-.69,z+d/2+.66-i*.33,3.52,.8+i*.139,.79,0xa69f91)
 shade(x,z,9,.6)
}
export function dining(){garden();mainBlock();cafe92()}
