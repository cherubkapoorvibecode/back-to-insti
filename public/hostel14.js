// The Hostel 14 night photograph resolves paired round openings in two
// weathered stair bays, sheltered square windows and a recessed upper
// balcony. Fit the profile to ONE courtyard elevation only. B Wing is
// provisional. No canopy-supported trees were found along this wall.
import {T,TAU,sin,cos,canvas,texture,barrier} from './geo.js'
import {quad,box,stick} from './scene.js'
export function hostel14(a,b,A,B,t,L,y,base,H){
 const p=(u,v,h)=>[a+u*cos(t)-v*sin(t),y+h,b+u*sin(t)+v*cos(t)]
 const block=(u,v,h,w,d,l,color)=>box(...p(u,v,h),w,l,d,color,t)
 let seed=207
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const c=canvas(1024,512)
 c.fillStyle='#fff';c.fillRect(0,0,1024,512)
 for(let i=0;i<2300;i++){
  const x=random()*1024,j=random()*512,r=3+random()*37
  let g=c.createRadialGradient(x,j,0,x,j,r)
  g.addColorStop(0,'rgba(45,46,34,'+random()*.116+')');g.addColorStop(1,'rgba(45,46,34,0)')
  c.fillStyle=g;c.fillRect(x-r,j-r,r*2,r*2)
 }
 for(let i=0;i<920;i++){
  c.fillStyle='rgba(35,33,25,'+random()*.114+')'
  c.fillRect(random()*1024,random()*512,1+random()*6,random()*104)
 }
 const plaster=new T.MeshLambertMaterial({map:texture(c),vertexColors:true,side:T.DoubleSide})
 const face=(u,w,d,h,col)=>{
  const bottom=base-y
  quad(p(u,d,bottom),p(u+w,d,bottom),p(u+w,d,h),p(u,d,h),col,plaster)
 }
 const stone=0x898a82,cement=0xb4ada0,ivory=0xf1edde,slate=0x3f4b52
 const floor=H/7,u1=L*.339,u2=L*.45,u3=L*.825,u4=L*.943
 face(0,L,.005,H,ivory)
 for(const [start,end,count] of [[0,u1,9],[u2,u3,10],[u4,L,2]]){
  const w=(end-start)/count
  for(let j=0;j<7;j++){
   const h=j*floor+.82
   for(let i=0;i<count;i++){
    const u=start+w*(i+.5)
    if(start===u2&&i===3&&j>=5){
     if(j===5){
      block(u,.06,h-.61,w,.092,2*floor-.22,0x746e62)
      block(u,.46,h-.65,w+.09,.95,.13,cement)
      for(let k=0;k<4;k++)stick(p(u-w/2,.887,h-.4+.21*k),p(u+w/2,.887,h-.4+.21*k),.022,.022,slate)
      for(let k of [-.48,0,.48])stick(p(u+w*k,.887,h-.57),p(u+w*k,.887,h+.24),.024,.024,slate)
     }
     continue
    }
    let width=w*.544
    block(u,.038,h,width,.06,1.34,0x293139)
    block(u,.08,h+.05,width-.114,.045,1.23,random()<.45?0x46535c:0x5a6664)
    block(u,.121,h+.015,.051,.083,1.31,0x98a7ac)
    block(u,.178,h-.078,width+.16,.38,.09,0x898579)
    for(let k of [-1,1])block(u+k*width/2,.148,h,.075,.32,1.37,cement)
   }
  }
 }
 for(let [left,right,high] of [[u1,u2,true],[u3,u4,false]]){
  const height=high?H+2.27:H-.15,w=right-left,u=(left+right)/2
  const edge=k=>{const [x,,z]=p(k,.798,0);return [x,z]}
  barrier(edge(left),edge(right),.53)
  block(u,.49,base-y,w,1.1,height+y-base,stone)
  face(left,w,1.046,height,0xb1b1a6)
  for(let j=0;j<(high?7:6);j++)for(let k of [-1,1]){
   const h=1.52+j*floor,mid=u+k*1.18
   const rim=(i,r,v)=>p(mid+r*cos(TAU*i/26),v,h+r*sin(TAU*i/26))
   for(let i=0;i<26;i++){
    const center=p(mid,1.053,h)
    quad(center,rim(i,.705,1.053),rim(i+1,.705,1.053),center,0x3f5057)
    quad(rim(i,.7,1.059),rim(i,.7,1.365),rim(i+1,.7,1.365),rim(i+1,.7,1.059),0x595953)
    quad(rim(i,.7,1.365),rim(i,.788,1.365),rim(i+1,.788,1.365),rim(i+1,.7,1.365),stone)
    quad(rim(i,.788,1.047),rim(i,.788,1.365),rim(i+1,.788,1.365),rim(i+1,.788,1.047),cement)
   }
   for(let g of [-.27,0,.27])block(mid,1.11,h+g,1.26,.048,.039,0x909893)
   block(mid,1.11,h-.68,.041,.047,1.36,0x949ca1)
  }
 }
}
