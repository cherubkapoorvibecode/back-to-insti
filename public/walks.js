// Human-scale details from the time-coded campus walks. No new road links.
// All offsets, spans, profile heights and materials are visual estimates.
import {T,db,alt,cos,sin,PI,TAU,corners,canvas,texture,barrier,shade,mix,dist,surface} from './geo.js'
import {box,quad,stick} from './scene.js'
const cream=0xe3dfd0,iron=0x393b37,steel=0xb9bdb8
function painted(c,alpha=false){
 let map=texture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true,alphaTest:alpha?.36:0})
}
const mortar=(()=>{
 const c=canvas(512,256);c.fillStyle='#c4bfb1';c.fillRect(0,0,512,256)
 const noise=(i,j)=>Math.sin(i*325+j*457+8)*.5
 const points=[]
 for(let row=-1;row<=4;row++)for(let col=-1;col<=8;col++){
  const x=col*64+32+noise((col+8)%8,(row+4)%4)*50,y=row*64+32+noise((row+4)%4,(col+8)%8)*48
  points.push([x,y])
 }
 for(const [x,y] of points){
  let p=[[-70,-70],[70,-70],[70,70],[-70,70]]
  for(const [a,b] of points){
   const u=a-x,v=b-y,l=Math.hypot(u,v)
   if(!l||l>168)continue
   const f=([X,Y])=>X*u+Y*v-l*(l/2-2.5),r=[]
   p.forEach((s,i)=>{let t=p[(i+1)%p.length],m=f(s),n=f(t)
    if(m<0)r.push(s)
    if((m<0)!=(n<0))r.push([mix(s[0],t[0],m/(m-n)),mix(s[1],t[1],m/(m-n))])
   });p=r
  }
  c.beginPath();for(let [u,v] of p)c.lineTo(x+u,y+v)
  c.fillStyle=['#554e48','#464340','#524f49','#3e3c37','#625b53'][Math.abs(Math.trunc(76*x+5*y))%5];c.fill()
 }
 return painted(c)
})()
const mesh=(()=>{
 const c=canvas(256);c.lineWidth=3.4;c.strokeStyle='#7a9580'
 for(let i=-256;i<512;i+=32)for(let s of [-1,1]){
  c.beginPath();c.moveTo(i,0);c.lineTo(i+s*256,256);c.stroke()
 }
 return painted(c,true)
})()
const floor=(()=>{
 const c=canvas(512);c.fillStyle='#694236';c.fillRect(0,0,512,512)
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
  const x=i*64+j%2*32,y=j*32
  c.fillStyle=['#ab6045','#a95941','#ae6143','#a0614a','#b4694d','#b66449','#9c523c'][Math.abs(Math.round(689*sin(j*316+i*204.1)))%7]
  c.fillRect(x,y,62.7,30.9);c.fillStyle='#ffdfb227';c.fillRect(x,y,62,1.4)
 }
 for(let i=0;i<10000;i++){c.fillStyle=i%2?'#2c150e18':'#f8e1b31a';c.fillRect((i*199.27)%512,256+256*sin(i*13.8),2,2)}
 return painted(c)
})()
export function board(x,y,z,a,w,h,text,bg='#f4f1e4',ink='#212527'){
 const lines=Array.isArray(text)?text:[text],c=canvas(768,Math.round(768*h/w))
 c.fillStyle=bg;c.fillRect(0,0,768,c.canvas.height)
 c.fillStyle=ink;c.textBaseline='middle';c.textAlign='center'
 lines.forEach((t,i)=>{c.font='bold '+Math.min(155,c.canvas.height/lines.length*.73)+'px Arial, sans-serif';c.fillText(t,384,(i+.54)*c.canvas.height/lines.length,712)})
 const p=(u,H)=>[x+u*cos(a),y+H,z+u*sin(a)]
 quad(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),0xffffff,painted(c))
}
// Parameterised along mapped edges, including all grade changes.
export function edge(a,b){
 const d=dist(a,b),t=Math.atan2(b[1]-a[1],b[0]-a[0]),c=cos(t),s=sin(t)
 function point(u,v,h=0){let x=a[0]+c*u-s*v,z=a[1]+s*u+c*v;return [x,alt(x,z)+h,z]}
 function bar(l,r,v,h,radius,col){stick(point(l,v,h),point(r,v,h),radius,radius,col,6)}
 function ribbon(l,r,v,w,h,col,mat,scale=1){
  quad(point(l,v,h),point(l,w,h),point(r,w,h),point(r,v,h),col,mat,0,l/scale,(w-v)/scale,r/scale)
 }
 return {d,t,point,bar,ribbon}
}
export function fence(a,b,type='wire',H=1.9){
 let {d,t,point:p,bar}=edge(a,b),n=Math.ceil(d/2.6),stone=type==='stone',bars=type==='bars',sports=type==='sports'
 const base=stone?H:bars?.48:sports?.19:.54,paint=bars?iron:0x5c846c
 for(let i=0;i<n;i++){
  let l=i*d/n,r=(i+1)*d/n,[x,y,z]=p((l+r)/2,0)
  if(surface(x,z)>=175)continue
  let q=(u,h)=>p(u,0,h)
  barrier([q(l,0)[0],q(l,0)[2]],[q(r,0)[0],q(r,0)[2]],.105)
  for(let k of [-.108,.108])quad(p(l,k,-.13),p(r,k,-.13),p(r,k,base),p(l,k,base),stone?0xe5e2dc:0xc4bba5,stone?mortar:undefined,0,0,(r-l)/1.55,1)
  quad(p(l,-.12,base),p(l,.12,base),p(r,.12,base),p(r,-.12,base),0x9c978a)
  if(stone)continue
  for(let j of i===n-1?[l,r]:[l])box(...p(j,0,base-.12),bars?.21:.078,H-base+.18,bars?.22:.078,bars?cream:paint,t)
  if(bars){
   for(let j=l+.14;j<r-.05;j+=.123)stick(q(j,base),q(j,H),.014,.014,iron,4)
  }else quad(q(l,base),q(r,base),q(r,H),q(l,H),0xe5f7e5,mesh,0,0,(r-l)/.95,(H-base)/.95)
  for(let h of [H,base+.065,...(sports?[H*.53]:[])])bar(l,r,0,h,.031,paint)
 }
}
function avenue(){
 const road=db.r.find(r=>r[4]===366913701)[2]
 // Two cantilever luminaires and the circular 25 sign in MU4ps6jPdvw,
 // 00:30–00:38. Registration along the palm-lined bend is approximate.
 for(const [i,k] of [[1,9],[2,41]]){
  const {point:p,t}=edge(road[i],road[i+1])
  const a=p(k,-5.98,-.05),b=p(k,-5.98,7.05)
  stick(a,b,.106,.054,0x888b87,9)
  stick(a,p(k,-5.98,.48),.16,.142,0x848078,9)
  const h=(v,y)=>[a[0]-v*sin(t),a[1]+y,a[2]+v*cos(t)]
  stick(b,h(2.88,7.89),.053,.036,steel,8)
  stick(h(0,6.47),h(1.38,7.47),.034,.026,steel,6)
  box(...h(2.98,7.76),.33,.12,.82,0x606465,t)
  box(...h(2.98,7.74),.28,.04,.73,0xf1ebd0,t)
 }
 const bend=edge(road[2],road[3]),[X,Y,Z]=bend.point(54,-5.85)
 const sign=canvas(256)
 sign.beginPath();sign.arc(128,128,125,0,TAU);sign.fillStyle='#fffef8';sign.fill()
 sign.lineWidth=19;sign.strokeStyle='#b43621';sign.beginPath();sign.arc(128,128,115,0,TAU);sign.stroke()
 sign.fillStyle='#171816';sign.font='bold 119px Arial';sign.textAlign='center';sign.fillText('25',128,171)
 for(let k=0;k<9;k++)stick([X,Y+k*.265,Z],[X,Y+(k+1)*.265,Z],.043,.043,k%2?0xe0dccf:0x262522,7)
 const q=(u,h)=>[X-sin(bend.t)*u-cos(bend.t)*.063,Y+2.47+h,Z+cos(bend.t)*u-sin(bend.t)*.063]
 quad(q(-.381,0),q(.381,0),q(.381,.762),q(-.381,.762),0xffffff,painted(sign,true))
 stick([X,Y+2.36,Z],[X,Y+2.61,Z],.042,.042,iron,7)
 // Main Gate split and the two parallel white lines, visible through the
 // palm avenue. Leave the centre of every mapped cross street free.
 for(let i=0;i<11;i++){
  const a=road[i],b=road[i+1],{d,point:p,ribbon}=edge(a,b)
  const n=Math.ceil(d/1.4)
  for(let j=0;j<n;j++){
   const l=d*j/n,r=d*(j+1)/n
   if(([5,6,8].includes(i)&&d-r<4.4)||([6,7,9].includes(i)&&l<4.4))continue
   for(let s of [-1,1]){
    const line=u=>s*(.125+(i===0?2.6*Math.max(0,1-u/10):0))
    quad(p(l,line(l)-.05,.038),p(l,line(l)+.05,.038),p(r,line(r)+.05,.038),p(r,line(r)-.05,.038),0xe2ded0)
   }
  }
 }
 const link=(i,s,start,end,offset=8)=>{
  let {point:p,d}=edge(road[i],road[i+1]),at=u=>{let [x,,z]=p(u,offset*s);return [x,z]}
  fence(at(start),at(d-end),'wire',s===1?2.32:1.7)
 }
 link(0,-1,6,0);link(1,-1,0,5.3);link(2,-1,6,2)
 // Short green mesh in the filmed approach east of the avenue.
 link(2,1,6,6);link(3,1,5,2)
}
export function corridor(){
 const all=db.r.filter(r=>r[0]==='Infinity Corridor')
 const junctions=db.r.filter(r=>r[0]!=='Infinity Corridor').flatMap(r=>r[2].map(q=>[...q,r[1]]))
 for(let [name,w,path,fp,id] of all){
  const vertical=id===315625133
  // End the roof at the OSM roof edge. Keep the existing walk beyond.
  const p=path.filter(q=>!vertical||q[1]<204)
  if(vertical)p.push([237.76,204.1])
  const half=vertical?3.4:2.42,rail=vertical?2.52:2.19
  let carried=0
  corners(p,(x,z,X,Z,L,t)=>{
   const {point:P,ribbon,bar}=edge([x,z],[X,Z])
   let n=Math.ceil(L/2.6)
   for(let j=0;j<n;j++){
    const l=L*j/n,r=L*(j+1)/n,[u,y,v]=P((l+r)/2,0)
    // Check both sides for cross traffic before adding a railing.
    const crosses=junctions.some(([a,b,w])=>Math.hypot(a-u,b-v)<3.3+w*.52)||dist([u,v],path[0])<3.6||dist([u,v],p.at(-1))<3.6
    ribbon(l,r,-rail-.07,rail+.07,.056,0xffffff,floor,2.18)
    ribbon(l,r,-.5,-.21,.064,0xd9ab4f)
    for(let k=0;k<5;k++)ribbon(l,r,-.479+k*.053,-.457+k*.053,.072,0xf0cc72)
    for(let side of [-1,1]){
     const a=side*half
     quad(P(l,a,3.54),P(r,a,3.54),P(r,a,4.09),P(l,a,4.09),0xd5cebf)
     if(crosses)continue
     const b=side*rail,[ax,,az]=P(l,b),[bx,,bz]=P(r,b)
     barrier([ax,az],[bx,bz],.07)
     for(let h of [.36,.695,1.015])bar(l,r,b,h,h===1.015?.031:.018,steel)
     for(let k of [l,(l+r)/2])stick(P(k,b,.035),P(k,b,1.03),.024,.024,steel,6)
    }
    for(let h of [3.83,4.09])ribbon(l-.012,r+.012,-half,half,h,h<4?0xeee8d9:0xb6b3a9)
   }
   for(;carried<L;carried+=5.25){
    let [a,y,b]=P(carried,0)
    for(let s of [-1,1]){
     const [u,h,v]=P(carried,s*rail)
     if(junctions.some(([A,B,w])=>Math.hypot(A-u,B-v)<w*.51+.55))continue
     barrier([u,v],[u+.03,v],.25)
     box(u,h-.24,v,.36,4.22,.36,0xd6d4c8,t)
     box(u,h-.09,v,.39,.27,.39,0x89887e,t)
    }
    box(a,y+3.47,b,.28,.41,half*2,cream,t)
    box(a,y+3.41,b,.15,.062,1.49,0xfff9e7,t)
   }
   carried-=L
  })
 }
}
function housing(){
 // H3 entrance on 1471024321. Keep the driveway open, as filmed.
 const a=.093,c=cos(a),s=sin(a)
 function p(u,v,h=0){const x=-375.05+c*u-s*v,z=-451.02+s*u+c*v;return [x,alt(x,z)+h,z]}
 const pos=(u,v)=>{const [x,,z]=p(u,v);return [x,z]}
 fence(pos(-14,0),pos(-3.6,0),'wire',1.25)
 fence(pos(3.65,0),pos(13,0),'wire',1.25)
 for(let side of [-1,1]){
  const k=3.5*side
  box(...p(k,0,-.16),.44,1.73,.45,0x6c6456,a)
  for(let j=0;j<18;j++)box(...p(k,-.14*j,.1),.034,1.76+.1*cos(j*.36),.039,j%5?0xb6b4a5:0x775443,a)
  for(let h of [.21,1.72])box(...p(k,-1.21,h),.09,.115,2.43,0x815745,a)
  barrier(pos(k,0),pos(k,-2.46),.082)
 }
 for(let u of [-4.62,-5.43])box(...p(u,.26,0),.043,2.46,.045,iron,a)
 board(...p(-5.04,.31,1.33),a,1.15,1.79,['HOSTEL','3','VITRUVIANS'],'#494338','#fffcec')
 // Himadri, facing way 52663744. Bay spacing and extent uncertain.
 const angle=1.218
 fence([51.3,686],[57.45,702.5],'bars',1.59)
 fence([59.1,707.2],[61.2,712.7],'bars',1.59)
 let hx=58.54,hz=704.9,y=alt(hx,hz)
 box(hx-1.41,y+2.47,hz+.48,5.2,.22,3.2,0x8f3e33,angle)
 for(let k of [-1,1])box(hx+k*.78,y,hz+2.1*k,.13,2.54,.13,0x703532,angle)
 board(hx+.24,y+2.68,hz-.08,angle+PI,2.02,1.08,['हिमाद्री','Himadri'])
}
function sport(){
 const p=db.g.find(g=>g[2]===556314740)[1]
 // The indoor court has a barrel roof and stepped seating along the field.
 // Keep the curved spans on the large rectangular parts of the footprint.
 const arc=(x0,x1,z0,z1)=>{
  const y=alt((x0+x1)/2,(z0+z1)/2)+4.78,at=(s,t)=>[x0+(x1-x0)*s,y+6.35*sin(t*PI),z0+(z1-z0)*t+(x1-x0)*s*.029]
  for(const t of [0,1]){
   const A=at(0,t),B=at(1,t)
   quad(A,B,[B[0],y-2.1,B[2]],[A[0],y-2.1,A[2]],0xbab9aa)
   stick(A,B,.12,.12,0x78868b,6)
  }
  for(let i=0;i<28;i++){
   const a=i/28,b=(i+1)/28
   quad(at(0,a),at(0,b),at(1,b),at(1,a),i%2?0x90999e:0x8c9499)
   for(let u of [0,1]){
    const C=at(u,a),D=at(u,b)
    quad(C,D,[D[0],y-2.1,D[2]],[C[0],y-2.1,C[2]],0xcbbfa5)
   }
   for(let k=0;k<=12;k++)stick(at(k/12,a),at(k/12,b),.066,.064,0x81868a,4)
  }
 }
 arc(-382,-296,-425.8,-369.1)
 arc(-452.7,-383,-427.8,-407.5)
 for(let i=0;i<4;i++)box(-339.2,alt(-339,-365)-.16,-364.9-i*.52,81,.39+i*.224,.56,0xccc8b9,.028)
 // Green mesh along the two long sides of the court group beside the
 // indoor complex. The two ends stay open where gates cannot be located.
 for(let [a,b] of [[p[6],p[7]],[p[13],p[14]]])fence(a,b,'sports',3.28)
 // Mapped cone part over the shared mess of hostels 12, 13 and 14.
 const ring=db.outlines[1227105825],h=alt(-1040,-339)
 for(let j=1;j<ring.length;j++){
  let [x,z]=ring[j-1],[u,v]=ring[j],top=[-1040.2,h+10,-338.7]
  quad([x,h+3.3,z],[u,h+3.3,v],top,top,j%2?0x777c83:0x848b93)
 }
}
function boundary(){
 // Boundary way 618138259. The photographed summit section has raked
 // poles and wire, the rest is deliberately plain and open at crossings.
 const p=db.northFence
 corners(p,(x,z,X,Z,L,t)=>{
  let n=Math.ceil(L/2.55),{point:P,bar}=edge([x,z],[X,Z])
  for(let i=0;i<n;i++){
   let u=i*L/n,v=(i+1)*L/n,[a,,b]=P(u,0),[c,,d]=P(v,0)
   if([u,v,(u+v)*.5].some(k=>{let [x,,z]=P(k,0);return surface(x,z)>174}))continue
   const summit=a>=342&&b<=-927,col=summit?0x604432:0x697367,h=summit?1.98:1.62
   barrier([a,b],[c,d],.125)
   quad(P(u,0,.04),P(v,0,.04),P(v,0,h),P(u,0,h),summit?0x9c9b83:0xe0e3cd,mesh,0,0,2.5,h)
   stick(P(u,0,-.16),P(u,0,h+.04),.046,.046,col)
   bar(u,v,0,h,.026,col)
   if(summit){
    stick(P(u,0,h),P(u,.27,h+.43),.032,.028,col)
    for(let j of [1,2,3])bar(u,v,.09*j,h+.143*j,.012,col)
   }
  }
 })
}
export function streets(){boundary();avenue();corridor();housing();sport()}
