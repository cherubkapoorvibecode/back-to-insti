import {carromBoard} from './carrom-prop.js'
import {training} from './hostel-sport.js'
import {backdrop} from './vista.js'
import {supportedGroves} from './woodland.js'
import {PI,cos,sin,T,db,visibleCrowns as crowns} from './geo.js'
import {canopy} from './h2-grounds.js'
import {wing,stairs} from './h2-wings.js'
import {rise} from './h2-layout.js'
const plaster=0xe9debf,wood=0x895235,rail=0x414748,stone=0xa4937d,ivory=0xfff1d4

// Only existing crown samples, in a strip beyond the modelled section.
// No procedural plants or interpolation into a reconstructed court.
export function surroundings(h,L){
 const pts=h.ways.flatMap(id=>db.b.find(b=>b[0]===id)[2])
 const centre=i=>(Math.min(...pts.map(p=>p[i]))+Math.max(...pts.map(p=>p[i])))/2
 const east=centre(0),north=centre(1),edge=Math.max(...L.rows.map(r=>Math.abs(r.end)))+2
 // Align the longest mapped wall to the local gallery axis for the
 // parallel blocks. The core and grounds use the same rigid transform.
 const footprint=db.b.find(b=>b[0]===h.ways[0])[2]
 let long=0,angle=0
 if(![1,3,11,12,13,14,15,16,21].includes(h.id))
  for(let i=1;i<footprint.length;i++){
   const [x,z]=footprint[i],[u,v]=footprint[i-1],length=Math.hypot(x-u,z-v)
   if(length>long){long=length;angle=Math.atan2(z-v,x-u)}
  }
 else if(h.id===1||h.id===3)angle=.11
 const local=(u,v)=>[(u-east)*cos(angle)+(v-north)*sin(angle),(v-north)*cos(angle)-(u-east)*sin(angle)+L.back*.5]
 const samples=[],inCourt=[]
 for(const [u,v,height,r] of [...crowns,...supportedGroves]){
  const [x,z]=local(u,v)
  if(h.id===13&&x< -20&&x> -36-r&&z<L.back+r&&z>L.back-13-r)continue
  if(height<3||Math.abs(x)>70||z<L.back-39||z>44)continue
  const tree={x,z,h:height,r}
  if(Math.abs(x)>edge+r||z>17+r||z<L.back-14-r)samples.push(tree)
  else if(z<13&&z>L.back+4&&Math.abs(x)>5.2&&L.rows.every(a=>x*a.side<0||z<a.edge-1||z>a.front+1||Math.abs(x)>Math.abs(a.end)+1)){
   if(h.id===1&&x>13&&x<29&&Math.abs(z-L.court)<4.2||h.id===3&&x>7&&x<35&&Math.abs(z-L.court)<7.1)continue
   if(h.forest&&x>L.rows[1].end-3.5||h.id===14&&x>L.rows[1].end-2)continue
   if(Math.hypot(x-L.yard[0],z-L.yard[1])<2||Math.hypot(x-10,z-L.court)<2.65||Math.abs(x+8)<2.2)continue
   if(h.shared&&z<L.back+8)continue
   if([17,18,19,4].includes(h.id)&&Math.abs(x)>L.rows[1].end-2.3)continue
   samples.push(tree);inCourt.push(tree)
  }
 }
 return {inCourt,samples,local,edge:h.id===13?Math.max(edge,36):edge}
}
function border(k,h,L,around){
 const {local,edge,samples}=around
 canopy(k,samples)
 const clear=(x,z)=>Array.isArray(x)?
  [([u])=>u>edge,([u])=>u< -edge,([,v])=>v>17,([,v])=>v<L.back-14].some(t=>x.every(t)):
  Math.abs(x)>70||z<L.back-39||z>44
 backdrop(k,local,clear,h.ways,L.back*.5)
}

// Distinguish the low garden wings, the western group and the new towers.
// Interior elevations face the local court. Detailed bay spacing is inferred.
function character(k,h,L){
 const {b,rod,post,label}=k
 const z=L.court,x=L.rows[1].end,colour=h.trim,top=h.floors*rise
 const pier=(u,v,y,height=.99)=>{
  b(u,y,v,.43,height,.44,plaster)
  b(u,y,v,.449,.32,.47,colour)
 }
 if([4,17,18,19].includes(h.id)){
  // Return wing closes the long slot visible in the mapped site envelope.
  const n=h.gap-5,x0=x+1
  for(let f=0;f<h.floors;f++){
   let y=f*rise
   b(x0,y,z,1.62,rise,n,ivory)
   b(x0-.89,y,z,.66,.22,n,stone)
   const count=Math.floor(n/3.1)
   for(let i=0;i<count;i++){
    const v=z+n*((i+.5)/count-.5)
    const tint=h.id===18?[0xe67227,0xe4aa27,0x486071][(i+f)%3]:colour
    b(x0-.9,y+.61,v,.19,1.64,1.7,0x415052)
    b(x0-1.01,y+.61,v,.077,1.644,.071,plaster)
    b(x0-1.16,y+2.25,v,.84,.154,2.08,tint)
    if(h.id!==19)b(x0-1.13,y+.53,v-.87,.69,1.82,.16,tint)
   }
  }
  if(h.id===18)for(let i=0;i<17;i++)b(x0-1.63,0,z-2+i*.22,.22,top,.069,0xb7b6ac)
 }
 if(h.forest){
  // Ground-level timber screens, colonnade and a shared social podium.
  for(const v of [z-3.4,z+3.4])for(let i=0;i<5;i++)pier(x+1-i*.72,v,0,3.3)
  for(let i=0;i<6;i++){
   const v=z-7+i*2.8
   pier(x+.71,v,0,6.34)
   b(x+.71,3.24,v,.99,2.53,2.58,wood)
   b(x+.14,3.39,v,.15,2.1,2.22,0x577076)
   for(let j=-2;j<=2;j++)b(x,3.38,v+j*.431,.24,2.31,.054,wood)
  }
  b(x+.84,6.32,z,5.62,.37,16.64,plaster)
  b(x+.84,3.15,z,5.62,.24,16.64,plaster)
 }
 if([15,16,21].includes(h.id)){
  const v=L.nodes[1]
  for(let f=0;f<h.floors;f++){
   const y=f*rise
   b(-7.1,y,v-1.5,5.59,3.42,.26,plaster)
   for(const s of [-1,1]){
    b(-7.1+s*1.43,y+.57,v-1.34,1.72,1.62,.16,0x48524d)
    b(-7.1+s*1.43,y+2.26,v-1.1,2.14,.14,.74,colour)
   }
  }
 }
 if(h.shared){
  // The cone by the shared mess, seen from the court through the walkway.
  for(const y of [3.52,4.42])for(const s of [-1,1]){
   b(12+s*1.43,y,L.back-2.9,.12,.053,5.2,0x33587e)
  }
  if(h.id===14){
   // A pair of actual openings on the stair enclosure. Keep the bedroom
   // grilles intact. Horizontal chords form the circular reveals.
   for(let f=0;f<h.floors;f++)for(const cx of [-2.47,-.51]){
    const y=f*rise+.002,v=2.39,r=.776
    for(let i=0;i<36;i++){
     const dy=(i+.5)*1.55/36-.775
     const span=Math.sqrt(Math.max(0,r*r-dy*dy))
     for(const s of [-1,1])b(cx+s*(.98+span)/2,y+1.724+dy-.022,v,.98-span,.046,.295,0xd5d3bd)
    }
    b(cx,y,v,1.96,.95,.3,0xd5d3bd);b(cx,y+2.497,v,1.96,.924,.3,0xd5d3bd)
    for(let i=0;i<4;i++)b(cx,y+1.042+i*.138,v,1.536,.035,.064,rail)
    const rim=a=>[cx+cos(a)*r,y+1.724+sin(a)*r,v+.146]
    for(let j=0;j<36;j++)rod(rim(j*PI/18),rim((j+1)*PI/18),.036,0xb2aa97)
   }
   for(let f=0;f<h.floors;f++){
    const y=f*rise,u=x+.55
    for(const s of [-1,1]){
     b(u,y,z+s*4.9,2.2,rise,3.66,0xdbd9c8)
     b(u-1.16,y+.53,z+s*4.9,.115,1.74,1.96,0x4a5550)
     b(u-1.18,y+2.33,z+s*4.9,.63,.14,2.61,0xaaa28e)
     b(u-1.18,y,z+s*4.9,.33,.27,3.65,colour)
     b(u-1.19,y+.55,z+s*4.9,.23,1.66,.122,plaster)
    }
    b(u,y,z,2.24,3.42,6.36,0xd4d7c8)
    for(const j of [-1,1]){
     const p=(r,h)=>[u-1.225,y+1.59+r*sin(h),z+j*1.23+r*cos(h)]
     rod([u-1.15,y+1.59,z+j*1.23],[u-1.23,y+1.59,z+j*1.23],.787,0x3c494b)
     for(let i=0;i<32;i++)rod(p(.82,PI*i/16),p(.82,PI*(i+1)/16),.096,plaster)
     for(let i=-2;i<=2;i++)rod([u-1.26,y+1.12+i*.1,z+j*1.23-.64],[u-1.26,y+1.12+i*.1,z+j*1.23+.64],.022,rail)
    }
   }
  }
 }
 if(h.id===3||h.id===1){
  // One marked yard in this sample, on the mapped games side.
  const a=h.id===1?6.7:13,c=h.id===1?3.05:6.25,u=21
  for(const s of [-1,1]){
   b(u,.005,z+c*s,2*a,.012,.062,ivory)
   b(u+a*s,.005,z,.061,.012,2*c,ivory)
  }
  if(h.id===3){
   for(const s of [-1,1]){
    for(const d of [-1,1])post(u+s*a,0,z+2.14*d,.051,2.05,ivory)
    b(u+s*a,2.02,z,.092,.07,4.38,ivory)
   }
   b(u,.006,z,.08,.012,c*2,ivory)
  }else{
   for(const s of [-1,1]){
    b(u+1.98*s,.006,z,.041,.012,6.1,ivory)
    b(u+5.94*s,.006,z,.041,.012,6.1,ivory)
    b(u+4.34*s,.006,z,4.72,.012,.041,ivory)
    b(u,.006,z+2.59*s,13.4,.012,.041,ivory)
    post(u,0,z+s*3.24,.048,1.56,rail)
   }
   for(let i=0;i<11;i++)b(u,.792+i*.07,z,.023,.026,6.48,i===10?ivory:rail)
  }
 }
 if(h.id===6){
  // Stylised wordmark only, at the photographed entrance.
  b(-2.38,0,9.16,3.25,1.6,.25,plaster)
  label(-2.38,1.04,9.31,2.97,.76,0,'Vikings','#eee4cb','#702028')
  label(-2.38,.325,9.31,2.97,.48,0,'Hostel 6','#44362e','#fff7de')
 }
 if(h.id===6||h.id===9){
  // Three named parallel wings and separate dining outline in the extract.
  for(const [i,v] of L.nodes.entries()){
   b(4.73,1.02,v+7.26,1.39,1.06,.18,plaster)
   label(4.73,1.55,v+7.37,1.17,.63,0,'Wing '+String.fromCharCode(65+i))
  }
 }
}
function refectory(k,h,L){
 const {tile,b,tube,label,shade,post,fan}=k
 const z=L.back,y=rise*L.basement
 for(const [x,w,title,base] of [[-8,12,h.club,0],[12,16,h.dining,y]]){
  tile(x,base-.2,z-5.72,w,.2,11.57,0xb7ada0)
  b(x,base+3.24,z-5.72,w+.58,.18,12.3,plaster)
  b(x,base,z-11.43,w,3.25,.18,plaster)
  for(const s of [-1,1]){
   const u=x+s*w*.5
   if(!h.training||u!==-14)b(u,base,z-5.7,.2,3.3,11.6,plaster)
   b(x+s*(w/4+.52),base,z,w/2-1,.89,.2,h.trim)
   b(x+s*(w/4+.52),base+2.33,z,w/2-1,.94,.2,plaster)
   for(let j=1;j<w/2;j++){
    const v=x+s*j
    b(v,base,z,.086,2.48,.13,h.forest?wood:rail)
    if(j>1){
     b(v-s*.5,base+1.88,z,1,.064,.125,h.forest?wood:rail)
     if(h.forest)b(v-s*.5,base+.87,z,1,.088,.18,wood)
    }
   }
   if(h.shared&&x>0)b(x+s*(w/4+.52),base,z,w/2-1,3.24,.18,stone)
   for(const d of [2.2,5.9,9.3])tube(x+s*2.55,base+3.11,z-d,1.72)
  }
  label(x,base+2.71,z+.14,title.length>12?4.4:2.72,.49,0,title)
  if(!h.shared||x<0)for(const dx of [-3.47,3.47])fan(x+dx,base+3.22,z-4.4)
 }
 // Four banks of tables. Cross aisles and seats use section-plan centres.
 for(const dx of [-1,1])for(const i of [0,1])for(const dz of [-3.65,-7.26]){
  const x=12+dx*(2.35+i*1.98),v=z+dz
  shade(x,y,v,2.86,3.71)
  b(x,y+.735,v,.88,.069,2.21,h.id===19?wood:0xa4aca5)
  for(const s of [-1,1]){
   b(x+s*.739,y+.432,v,.35,.06,2.18,h.forest?wood:0x526760)
   for(const e of [-1,1]){
    for(const a of [.73,.35])b(x+s*a,y,v+e*.884,.057,a>.5?.44:.741,.062,rail)
    post(x+s*.21,y+.81,v+e*.525,.181,.018,0xdcd8c6)
    post(x+s*.21,y+.83,v+e*.526,.107,.03,0xf5e4b8)
   }
  }
  post(x,y+.817,v,.089,.21,0xadb5ad);post(x,y+1.025,v,.094,.04,0xc6c6b6)
 }
 b(12,y,z-10.57,13.42,.929,1.46,h.trim)
 b(12,y+.93,z-10.57,13.57,.09,1.53,rail)
 for(let i=-5;i<=5;i++){
  post(12+i,y+1.02,z-10.43,.351,.213,0xb3bcb8)
  post(12+i,y+1.232,z-10.43,.322,.03,[ivory,0xc88734,0x914321][(i+6)%3])
 }
 label(12,y+2.13,z-11.31,2.17,.47,0,'Lunch')
 if(h.shared){
  b(12,y+1.15,z+2.12,17.57,2.27,.19,stone)
  b(20,y,z+1.37,.17,3.42,2.88,stone)
  tile(12,y-.15,z+1.51,16,.15,3.45,stone)
  // Conical entrance and projecting blue canopy in the H14 mess photo.
  for(let i=0;i<39;i++)post(12,i*.192,z-5,4.23-i*.093,.2,i>31?0x4a9189:plaster)
  b(12,3.07,z+1.9,4.22,.19,6.05,0x355e7b)
  for(const s of [-1,1])post(12+s*1.96,0,z+4.5,.067,3.1,0x264461)
 }else if(h.id===19){
  for(const d of [-11.4,.025])b(12,rise,z+d,16,1.07,.16,plaster)
  for(const dx of [-8,8])b(12+dx,rise,z-5.68,.18,1.07,11.53,plaster)
 }
}

function commons(k,h,L){
 const {b,tube,label,shade,post,rod}=k,x=-8,z=L.back-4.99
 const name=h.club
 const seat=(u,v)=>{
  shade(u,0,v,1.84,1.53)
  b(u,.36,v,1.47,.141,.67,h.trim)
  b(u,.47,v-.321,1.47,.61,.122,h.trim)
  for(const i of [-.584,.584])for(const j of [-.22,.22])b(u+i,0,v+j,.06,.37,.06,rail)
 }
 for(const s of [-1,1]){
  seat(x+s*2.63,z-.6)
  seat(x+s*4.38,z-.6)
 }
 if(/Reading|Study|Library/.test(name)){
  for(const s of [-1,1]){
   const a=x+s*3.6
   b(a,0,z-5.87,3.6,2.45,.33,wood)
   for(let i=0;i<5;i++){
    b(a,i*.458,z-5.63,3.6,.07,.36,0x693f2a)
    for(let j=-17;j<=17;j++)b(a+j*.097,i*.458+.07,z-5.56,.087,.26+(j+19)%4*.031,.22,[plaster,0x815745,h.trim,0x323844][(i+j+20)%4])
   }
   b(a,0,z-1.65,2.64,.75,.74,wood)
   for(let i=-1;i<=1;i++)b(a+i*.66,.755,z-1.61,.4,.051,.35,ivory)
  }
 }else if(name==='Music room'){
  b(x+.36,0,z-5.35,2.89,.91,.6,rail)
  for(let i=0;i<34;i++){
   b(x-1+i*.082,.916,z-5.13,.078,.04,.32,ivory)
   if(![2,6].includes(i%7))b(x-.96+i*.082,.958,z-5.2,.04,.031,.188,rail)
  }
  for(const a of [-2,2.58]){
   b(x+a,0,z-5.28,.74,1.4,.84,0x302e2b)
   for(const r of [.4,1])rod([x+a,r,z-4.87],[x+a,r,z-4.82],.22,rail)
  }
  for(const a of [3.72,4.3,4.95]){
   post(x+a,0,z-4.92,.043,.88,rail)
   post(x+a,.56,z-4.92,.284,.32,h.trim);post(x+a,.88,z-4.92,.279,.031,ivory)
  }
 }else if(name==='Dance room'){
  b(x,.27,z-6.27,9.42,2.49,.103,0x8baeb8)
  for(let i=-3;i<4;i++)b(x+i*1.34,.25,z-6.19,.049,2.55,.1,ivory)
  b(x,.964,z-5.94,9.42,.048,.093,wood)
 }else if(name==='Games room'){
  // Opposite the table tennis table, leave a clear path down the middle.
  const cx=x-3.14,cz=z-1.62
  b(cx,.71,cz,.91,.074,.91,wood)
  carromBoard(k,cx,.786,cz)
  shade(cx,0,cz,1.82,1.82)
  for(const s of [-1,1])for(const v of [-1,1])b(cx+s*.33,.01,cz+v*.33,.065,.71,.065,rail)
  const tx=x+3.14,tz=z-1.997
  shade(tx,0,tz,3.68,2.56)
  for(const s of [-1,1]){
   b(tx+s*1.36,.776,tz,.022,.004,1.525,ivory)
   b(tx,.776,tz+s*.752,2.74,.004,.021,ivory)
   post(tx+s*1.02,.78,tz+s*.22,.081,.019,s>0?0xc44930:0x211e20)
   b(tx+s*1.139,.781,tz+s*.22,.126,.023,.037,wood)
  }
  b(tx,.776,tz,2.74,.004,.012,ivory)
  for(let i=0;i<7;i++)b(tx,.785+.022*i,tz,.011,.01,1.62,rail)
  b(tx,.928,tz,.028,.017,1.62,ivory)
  b(x+3.14,.72,z-1.997,2.74,.055,1.525,0x366d8c)
  for(const s of [-1,1])post(tx,.776,tz+s*.801,.016,.177,rail)
  for(const s of [-1,1])for(const v of [-1,1])b(x+3.14+s,.01,z-1.997+v*.61,.073,.73,.074,rail)
 }else if(name==='Night canteen'){
  b(x,0,z-5.48,9.23,1.06,1.14,wood)
  for(let i=-6;i<7;i++)post(x+i*.27,1.071,z-5.46,.083,.154,ivory)
 }else{
  b(x,1.13,z-6.27,2.96,1.643,.119,0x282e30)
  b(x,1.19,z-6.196,2.82,1.53,.035,0x4a6969)
  label(x,1.96,z-6.168,2,.51,0,h.code+' · Insti','#36514d','#ffea9a')
 }
 tube(x,2.91,z-5.95,2.3)
}

export function buildHome(k,h,L,around){
 const {b,post,tile,tube,field,label,shade}=k
 const {back,rows,nodes,basement}=L
 field(0,basement*rise-.1,back*.5,397,433,0x818553)
 if(basement){
  field(0,-.083,100.6+back,397,199.9,0x788452)
  field(0,-.09,back-109,397,193,0x788452)
  for(const side of [-1,1])field(side*110.5,-.085,back-5.96,179,13.17,0x788452)
 }
 border(k,h,L,around)
 for(const r of rows)wing(k,r)
 k.section()
 for(const [i,z] of nodes.entries())stairs(k,i,z,h.floors,i===nodes.length-1?basement:0)
 // The stair towers and galleries open onto an uninterrupted, roofed walk.
 for(let f=basement;f<h.floors;f++){
  const y=f*rise,end=f<0?nodes.at(-1)+1:2,start=f<1||h.id===19&&f===1?back:nodes.at(-1)
  tile(2.17,y-.177,(start+end)/2,2.699,.177,end-start,0xb8ac98)
  b(2.17,y+3.24,(start+end)/2,2.733,.18,end-start,plaster)
  if(f===h.floors-1)b(-1.32,y+3.24,2.16,4.4,.18,.5,plaster)
  for(const [i,v] of nodes.entries()){
   if(v<start||v>end)continue
   const n=nodes[i+1]!=null&&f>=0?nodes[i+1]+2.22:start,d=v-n
   if(d<=0)continue
   for(const u of [1,3.41]){
    const gap=n===back?3.28:0
    if(f!==0)b(u,y,(v+n+gap)/2,.134,1.04,d-gap,h.trim)
    for(let j=0;j<d;j+=4)if(!(n===back&&d-j<3)&&!(i===0&&Math.abs(v-j-(L.court+2.16))<1.14))b(u,y,v-j,.187,3.25,.217,plaster)
   }
   for(let j=2;j<d;j+=6)tube(2.15,y+3.07,v-j)
  }
  if(f>0){
   b(2.18,y,2.09,2.68,1.02,.18,h.trim)
   if(f>1||h.id!==19)b(2.18,y,start,2.68,1.02,.14,h.trim)
  }
 }
 for(const [a,u,v] of [[0,-8,2.87],[basement,1.35,15],...(h.id===19?[[1,1.35,15]]:[])]){
  tile((u+v)/2,a*rise-.16,back+1.62,v-u+2,.16,3.45,stone)
  if(a!==0)b((u+v)/2,a*rise,back+3.21,v-u+2,1,.145,h.trim)
 }
 tile(2.16,-.153,9.22,3.56,.153,14.13,0xb1a391)
 b(2.16,3.14,5.65,3.82,.236,7.44,plaster)
 for(let x of [.61,3.65])for(const z of [4.5,8.97]){
  b(x,0,z,.24,3.21,.27,plaster);b(x,0,z,.28,.61,.29,h.trim)
 }
 label(2.16,2.819,9.133,2.67,.45,0,h.code+'   ·   Welcome')
 label(-1,1.68,-4.485,2.93,.477,0,'Rooms    ←     →    '+h.dining)
 for(const [i,z] of nodes.entries()){
  if(i===0)continue
  label(-1.2,2.72,z+2.2,2,.388,0,h.code+'   ·   '+String.fromCharCode(65+i))
 }
 // Benches sit outside the walking rectangles.
 for(let i=0;i<nodes.length;i++){
  const z=nodes[i]-2.15
  b(-8,.405,z,2.7,.116,.61,wood);shade(-8,0,z,3.66,1.58)
  for(const u of [-9,-7])b(u,0,z,.131,.42,.46,rail)
 }
 if(h.id===18)for(let i=0;i<25;i++)b(-3.37+i*.143,0,2.34,.049,rise*9,.24,0xb6bcb8)
 if(h.forest)for(let i=0;i<17;i++)b(-3.27+i*.231,2.38,2.34,.09,rise*9,.14,wood)
 if(h.id===13){
  const u=17.5,y=rise*5,z=L.court
  const span=h.gap-6
  for(const v of [-.48,7.36-h.gap]){
   b(u,0,v,3.89,6.74*rise,2.14,0xadc9c3)
   for(let i=0;i<7;i++){
    b(u-1.97,i*rise+1.03,v,.141,1.07,.93,0x435153)
    b(u-2.15,i*rise+2.16,v,.56,.084,1.24,plaster)
   }
   b(u,6.7*rise,v,5.09,.38,3.34,h.trim)
  }
  b(u,y,z,2.87,.39,span,h.trim)
  b(u,y+3.13,z,2.97,.29,span,h.trim)
  for(const a of [-1,1]){
   b(u+a*1.36,y+.28,z,.14,2.89,span,0x77919a)
   for(let j=0;j<39;j++)b(u+a*1.46,y+.27,z-span/2+(j+.5)*span/39,.11,2.89,.051,rail)
   for(let j=0;j<4;j++)b(u+a*1.48,y+.54+j*.77,z,.09,.049,span,rail)
  }
 }
 k.section()
 character(k,h,L)
 refectory(k,h,L)
 commons(k,h,L)
 training(k,h,back)
 k.bake()
}
