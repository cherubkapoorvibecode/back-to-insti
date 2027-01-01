// Insight IIT Bombay, figure 6. Geometry in the photograph supports two
// flights, a paved landing, off-centre ramps and cycles at the top.
// The bearing, setbacks, exact dimensions and stage-side opening are inferred.
export const start=-11, landing=-8.96, upper=-5.68, deck=-3.3, top=2.31
export const runs=[[start,landing,0,6],[upper,deck,6,7]]
export const ramps=[[-4.65,-3.15],[-.86,.7]]
const step=top/13
export function entryHeight(u,v){
 if(Math.abs(u)>4.9||v<start)return 0
 const onRamp=ramps.some(([a,b])=>u>=a&&u<=b)
 for(const [lo,hi,b,n] of runs){
  if(v<lo)return b*step
  if(v<hi){
   const t=n*(v-lo)/(hi-lo)
   return step*(b+(onRamp?t:Math.min(n,1+Math.floor(t))))
  }
 }
 return top
}
export function approach({P,B,rod,quad,barrier,oat}){
 const clay=[0x9c7162,0x976858,0xa67665,0x896652],cap=0xc3b29e
 function tiles(v0,v1,y){
  const n=Math.ceil((v1-v0)/.51)
  B(0,(v1+v0)/2,-.16,9.65,v1-v0,.145+y,0x7b6458)
  for(let j=0;j<n;j++)for(let i=0;i<16;i++){
   B((i-7.5)*.6,v0+(v1-v0)*(j+.5)/n,y-.024,.596,(v1-v0)/n-.005,.031,i===9?0xc6ac80:[0xa2887b,0xa18677,0x9e8272,0xa28a76][(i*3+j*13+i*j)%4])
  }
 }
 tiles(-14.7,start,.015);tiles(landing,upper,6*step);tiles(deck,.1,top)
 for(const [lo,hi,b,n] of runs){
  const d=(hi-lo)/n
  for(let k=0;k<n;k++){
   const h=step*(b+k+1),v=lo+d*k
   for(const [x,w] of [[-2.005,2.29],[2.75,4.1]]){
    B(x,v+d/2,-.14,w,d,h+.14,clay[(k+b)%4])
    B(x,v+d/2,h-.013,w,d-.003,.018,0xaf9486)
    B(x,v+.016,h-.018,w,.035,.023,cap)
    B(x+w/2-.46,v+d/2,h+.005,.145,d-.006,.004,0xbfa67b)
   }
  }
  for(const [a,c] of ramps){
   const y0=b*step+.016,y1=(b+n)*step+.016
   quad(P(a,lo,y0),P(c,lo,y0),P(c,hi,y1),P(a,hi,y1),a<-1?0x857e78:0xaca69e)
   for(const u of [a,c]){
    quad(P(u,lo,-.07),P(u,hi,-.07),P(u,hi,y1),P(u,lo,y0),0x82796c)
    rod([u,lo,y0],[u,hi,y1],.014,0xc3baaa)
   }
  }
 }
 for(const s of [-1,1]){
  const x=s*4.79
  for(const [lo,hi,base,end] of [[-14.7,start,0,0],[start,landing,0,6],[landing,upper,6,6],[upper,deck,6,13],[deck,0,13,13]]){
   const y=base*step+.27,Y=end*step+.27,a=x-.135,b=x+.135
   for(const u of [a,b])quad(P(u,lo,-.16),P(u,hi,-.16),P(u,hi,Y),P(u,lo,y),0x967d67)
   quad(P(a,lo,y),P(b,lo,y),P(b,hi,Y),P(a,hi,Y),0xd9c9af)
   barrier(oat(x,lo),oat(x,hi),.13)
   // Grass bank on one side of the approach, stone retaining edge on the other.
   if(lo>=start){
    quad(P(x,lo,y-.23),P(x,hi,Y-.23),P(s*11,hi,.025),P(s*11,lo,.025),s<0?0x72814a:0x79695c)
   }
  }
  B(x,-14.68,0,.27,.06,.27,cap)
  B(s*12.35,-.82,-.12,15,.38,top+.89,0xafa28b)
  B(s*12.35,-.82,top+.77,15,.47,.096,0xdacbb1)
  B(s*12.35,-.35,-.15,15,.91,top+.15,0xb8a493)
  barrier(oat(s*4.67,-.82),oat(s*19.93,-.82),.2)
 }
 // Parked cycles at the landing, outside the two-metre central aisle.
 parkedCycles(rod,barrier,oat,[-4.02,-3.13,-2.27,3.99],-2.28,top)
}
export function parkedCycles(rod,barrier,oat,positions,base,height){
 for(const [i,u] of positions.entries()){
  const v=base+.08*Math.sin(i*7.8),col=[0x415c70,0xa44c34,0x29413f,0x865934,0x443c35][i]
  const at=(z,h,side=0)=>[u+z*.28+side,v+z,height+h]
  for(const a of [-.55,.55]){
   const p=k=>at(a+.32*Math.cos(k*Math.PI/8),.34+.32*Math.sin(k*Math.PI/8))
   for(let k=0;k<16;k++){
    rod(p(k),p(k+1),.022,0x252728)
    if(!(k%2))rod(p(k),at(a,.34),.005,0x858681)
   }
  }
  for(const [a,b] of [[[-.55,.34],[-.17,.87]],[[-.17,.87],[-.05,.32]],[[-.55,.34],[-.05,.32]],[[-.05,.32],[.37,.86]],[[-.16,.8],[.38,.83]],[[.55,.34],[.32,1.09]]])
   rod(at(...a),at(...b),.024,col)
  rod(at(.32,1.09,-.29),at(.32,1.09,.29),.029,0x34302e)
  rod(at(-.29,.9),at(-.09,.9),.061,0x302c2d)
  barrier(oat(u-.13,v-.83),oat(u+.13,v+.83),.25)
 }
}
