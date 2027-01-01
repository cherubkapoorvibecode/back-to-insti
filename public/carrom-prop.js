// Same house board in the two practice rooms. The caller supplies a table.
export function carromBoard({b,post,rod},x,y,z){
 const edge=0x522616,red=0xae3d26,black=0x342727,ivory=0xfaf1d2
 const disc=(u,v,r,h,color)=>post(x+u,y+.019,z+v,r,h,color)
 b(x,y,z,.89,.018,.89,0xf3d398)
 for(const i of [-1,1]){
  b(x+i*.427,y,z,.036,.049,.89,edge)
  b(x,y,z+i*.427,.825,.049,.036,edge)
  for(const a of [.277,.313]){
   b(x,y+.018,z+a*i,.544,.002,.004,edge)
   b(x+a*i,y+.018,z,.004,.002,.544,edge)
  }
  for(const j of [-1,1]){
   disc(i*.375,j*.375,.032,.003,black)
   disc(i*.27,j*.295,.017,.003,red)
   disc(i*.295,j*.27,.017,.003,red)
   rod([x+i*.154,y+.02,z+j*.154],[x+i*.345,y+.02,z+j*.345],.002,edge)
  }
 }
 for(let i=0;i<24;i++){
  const xy=n=>[x+.145*Math.cos(n*Math.PI/12),y+.021,z+.145*Math.sin(n*Math.PI/12)]
  rod(xy(i),xy(i+1),.003,edge)
 }
 for(const ring of [1,2])for(let i=0;i<ring*6;i++){
  const a=i*Math.PI/(3*ring)
  disc(.05*ring*Math.cos(a),.05*ring*Math.sin(a),.023,.013,i%2?black:ivory)
 }
 disc(0,0,.023,.013,red);disc(.074,.294,.031,.016,0x308771)
}
