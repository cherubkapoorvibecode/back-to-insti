// Guest-house volumes follow the cached footprints. Elevation profiles,
// bay counts and orientation of the porches are photo-based estimates.
import {T,db,alt,PI,cos,sin,corners,barrier,shade} from './geo.js'
import {box,quad,stick,cap} from './scene.js'
import {board} from './walks.js'
const white=0xf2efe4,sand=0xcabfa8,metal=0x6b7373,shadow=0x453f39
const glazing=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x65737e,shininess:40})
function frame(a,b,c,d,y){
 const t=Math.atan2(d-b,c-a),L=Math.hypot(c-a,d-b),C=cos(t),S=sin(t)
 const p=(u,v,h)=>[a+C*u-S*v,y+h,b+S*u+C*v]
 const B=(u,v,h,w,D,H,col)=>box(...p(u,v,h),w,H,D,col,t)
 function pane(u,v,h,w,H,col=0x435961){
  quad(p(u-w/2,v,h),p(u+w/2,v,h),p(u+w/2,v,h+H),p(u-w/2,v,h+H),col,glazing)
 }
 function rails(l,r,v,h){
  for(let z of [h,h+.83])stick(p(l,v,z),p(r,v,z),.026,.026,metal)
  for(let x=l;x<r;x+=.14)stick(p(x,v,h),p(x,v,h+.83),.012,.012,metal,4)
 }
 return {p,B,pane,L,rails,t}
}
function glassBay(f,u,v,h,w,H,dark=false){
 const {pane,B}=f
 pane(u,v,h,w,H,dark?0x313c39:0x52636a)
 for(let j of [-1,0,1])B(u+w*.49*j,v+.025,h,.048,.056,H,0x574d43)
 B(u,v+.028,h+H*.74,w,.055,.044,0x6a625b)
 B(u,v,h-.075,w+.13,.234,.093,white)
}
function jalFront(f){
 const {B,L}=f,N=12,w=L/N
 B(L/2,.22,6.34,L+.64,3.52,.34,white)
 B(L/2,1.82,6.11,L+.69,.21,.51,white)
 B(L/2,.51,9.32,L+.83,1.72,.32,white)
 for(let i=0;i<N;i++){
  const u=(i+.5)*w
  B(u,-.58,-.12,w,1.23,6.49,0xcfc8b7)
  B(u,-.21,6.57,w,.63,2.92,white)
  B(u,.21,6.68,w,.55,.86,white)
  B(u,.79,6.69,w,.16,.64,white)
  glassBay(f,u,.23,7.53,w-.32,1.71,true)
  B(u-w/2,.43,6.7,.21,1.38,2.76,white)
  B(u-w/2,.84,-.42,.4,1.95,6.86,white)
  B(u-w/2+.36,1.15,-.38,.48,1.23,6.53,white)
  glassBay(f,u+.31,.105,3.95,3.09,1.64)
  glassBay(f,u+.33,.117,.04,3.52,2.74,true)
  B(u+.32,.38,2.94,w-.93,.91,.17,white)
 }
}
function tower(f,side){
 const {B,L}=f,N=Math.max(2,Math.round(L/4.68)),w=L/N
 for(let i=0;i<N;i++){
  const u=(i+.5)*w,core=side===1&&i<3
  B(u,-.31,-.44,w+.02,.62,44.8,core?0xb8a991:0xd6c9af)
  if(core){
   if(i>0){
    B(u,.052,1.3,1.09,.24,42.4,0x615752)
    f.pane(u,.182,1.28,.739,42.38,0x446586)
    for(let j=1;j<14;j++)B(u,.195,j*3.16,.77,.051,.075,0xbbbdc5)
   }
   B(u+w/2-.42,.3,-.23,.84,.88,45.25,0xcaba9d)
   continue
  }
  B(u-w/2,.25,-.15,.452,.94,44.98,0xe2d2b7)
  for(let j=0;j<14;j++){
   const h=j*3.16
   B(u,.04,h,w-.42,.21,1.03,0xc9bca6)
   glassBay(f,u-.08,.12,h+.99,w*.68,1.84,(i+j)%4===0)
   B(u,.23,h+2.942,w,.72,.207,0xded4c2)
   B(u+w*.313,.33,h+1.004,.092,.55,1.99,0xbbb6a8)
  }
 }
}
function vanFront(f,front){
 const {B,p,L,rails}=f,N=Math.round(L/4.48),w=L/N
 for(let j=0;j<3;j++)for(let i=0;i<N;i++){
  const m=(i+.5)*w,h=3.58*j
  B(m,-.225,h-.17,w+.03,.46,3.82,0xeee5d1)
  const door=front&&j===0&&i===Math.floor(N/2)
  glassBay(f,m,.045,h+(door?.065:.66),w*.61,door?2.79:2.13,true)
  B(i*w,.21,h,.342,.61,3.66,white)
  B(m,.21,h+3.41,w+.12,.79,.21,cream)
 }
 if(!front)return
 const u=w*(Math.floor(N/2)+.5)
 // Photo shows a tiled hip roof, slender braces and a ramp with handrails.
 const corner=(s,t)=>p(u+s*3.95,2.61+t*2.91,3.75)
 for(const s of [-1,1]){
  B(u+s*3.06,4.55,-.08,.39,.42,3.87,white)
  stick(p(u+s*3.06,4.55,2.56),p(u+s*3.77,4.55,3.66),.066,.079,0x624436)
  B(u+s*2.12,1.86,.08,.09,.38,3.39,0x796856)
 }
 for(let i=0;i<23;i++){
  const edge=(s,t,j)=>p(u+s*(3.95-2.74*j/23),2.61+t*2.91*(1-j/23),3.75+j/23*1.74)
  for(const s of [-1,1]){
   const color=i%2?0x93422b:0x9b4f33
   quad(edge(s,-1,i),edge(s,1,i),edge(s,1,i+1),edge(s,-1,i+1),color)
   quad(edge(-1,s,i),edge(1,s,i),edge(1,s,i+1),edge(-1,s,i+1),color)
   stick(edge(-1,s,i),edge(1,s,i),.025,.028,0x743b2b,4)
   stick(edge(s,-1,i),edge(s,1,i),.025,.028,0x743b2b,4)
  }
 }
 B(u,2.28,-.38,6.83,5,.48,0xb7a995)
 for(let i=0;i<3;i++)B(u,5.05+.3*i,-.32,3.4,.37,.37-.093*i,0xbeb2a6)
 const ramp=(v,j)=>p(u-3.13-6*j,v,.102-.34*j)
 quad(ramp(3.13,0),ramp(4.5,0),ramp(4.5,1),ramp(3.13,1),0xc3bdb1)
 for(const v of [3.13,4.5]){
  const high=(j,h)=>p(u-3.13-6*j,v,.102-.34*j+h)
  for(let k=0;k<=5;k++)stick(high(k/5,0),high(k/5,.87),.024,.024,metal)
  for(let k of [.43,.86])stick(high(0,k),high(1,k),.027,.027,metal)
 }
}
const cream=0xe2d8c2
function house(id){
 const ring=db.b.find(x=>x[0]===id)[2]
 const jal=id===52511755,pad=id===622519503
 const H=jal?9.58:pad?44.36:10.75,y=jal?9.72:pad?10.44:10.96
 cap(ring,y+H,0xbcb19c)
 let side=-1
 corners(ring,(a,b,c,d,L,t)=>{
  ++side
  // Orient the local v axis outwards regardless of the ring winding.
  const f=jal?frame(c,d,a,b,y):frame(a,b,c,d,y)
  const {B}=f
  B(L/2,-.135,-2.72,L,.27,2.72,0xa99d8a)
  if(jal&&side===1)jalFront(f)
  else if(pad)tower(f,side)
  else if(!jal)vanFront(f,side===5)
  else{
   const n=Math.ceil(L/4.7),w=L/n
   B(L/2,-.24,-.1,L+.08,.48,H+.1,white)
   for(let j=0;j<3;j++)for(let i=0;i<n;i++){
    glassBay(f,w*(i+.5),.075,3.15*j+.75,w*.67,1.83)
    B(w*i,.32,0,.28,.87,H,white)
    B(w*(i+.5),.22,3.15*j+2.95,w,.73,.22,white)
   }
  }
  B(L/2,.08,H-.11,L+.42,.48,.37,white)
  for(let u=0;u<L;u+=3){const [x,,z]=f.p(u,.41,0);shade(x,z,4,.38)}
 })
}
function stateBank(){
 // Both guide pin and OSM node 13873158391 are within the SAC outline.
 // These labels are illustrative wayfinding on the nearest exterior wall.
 const ring=db.g.find(r=>r[2]===52511856)[1],y=alt(-87,-355)
 const f=frame(...ring[1],...ring[2],y),{p,B,t}=f
 const at=([x,z])=>(x-ring[1][0])*cos(t)+(z-ring[1][1])*sin(t)
 for(const [q,w,line] of [[[-103,-363],7.8,'State Bank of India'],[[-92,-367],2.74,'SBI  ATM']]){
  const u=at(q)
  B(u,.689,2.89,w,.98,.97,0x1c4799)
  board(...p(u,1.191,2.92),t,w-.16,.88,line,'#1c4799','#fffef1')

 }
}
export function visitors(){for(let id of [52511755,52511382,622519503])house(id);stateBank()}
