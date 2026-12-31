import {PI} from './geo.js'
import {rows,core,rise,steps,run,stairZ} from './h2-layout.js'
import {furnish} from './h2-room.js'

const lime=0xf1e2c7,stone=0xb2a189,pipe=0x594d42,metal=0x463f39,top=0xe8d9c2
export function wing(k,row){
 const {section,b,tile,tube,post,shade,label}=k
 const {index,end,side,bays,width,wall,edge,front,aisle}=row
 const span=Math.abs(end)-core,mid=side*(core+span/2),depth=front-edge
 const h=row.profile,levels=row.levels||3,modern=h?.floors>4
 const ochre=modern?0xeee5cc:h?.id===5?0xe8b498:index%2?0xddb9a2:0xecd0b5
 for(let f=0;f<levels;f++){
  section()
  const y=f*rise
  tile(mid,y-.18,edge+depth/2,span,.18,depth,0xb2a592)
  b(mid,y+3.045,edge+.135,span,.21,.27,top)
  b(mid,y,edge+.12,span,1.007,.192,stone)
  b(mid,y+.998,edge+.116,span,.069,.248,top)
  b(mid,y,edge+.22,span,.134,.067,0x655d52)
  b(mid,y+2.74,wall-.203,span,.052,.051,pipe)
  b(mid,y+2.845,wall-.199,span,.038,.046,0x908773)
  // The barred windows looking south have a projecting concrete shade.
  b(mid,y,front-.094,span,.884,.188,ochre)
  b(mid,y+2.105,front-.094,span,1.15,.188,ochre)
  if(!f)b(mid,y,front,.05+span,.302,.079,0x887664)
  for(const endX of [side*(core+.074),end-side*.074])
   b(endX,y,(wall+front)/2,.148,3.25,front-wall,top)
  for(const [j,bay] of bays.entries()){
   const {x,open,friends}=bay
   const colour=modern?(j%4===0?h.trim:0x585d58):[0x725846,0x8c7360,0x605648,0x746251][(j+f+index)%4]
   const cx=x-side*(width/2-.12)
   b(cx,y,edge+.157,.235,3.26,.32,top)
   if(j%4===0){
    post(cx+.073,y,edge-.127,.059,3.42,0x73685c)
    for(let h of [.42,2.69])post(cx+.073,y+h,edge-.127,.075,.076,0x49473e)
   }
   b(cx,y+2.988,aisle,.172,.257,2.07,top)
   // Corridor-side door surround and narrow dark ventilator.
   for(const s of [-1,1]){
    b(x+s*(width+1.009)/4,y,wall,(width-1.009)/2,3.24,.207,lime)
    b(x+s*.514,y,wall-.094,.066,2.324,.122,pipe)
    b(x+s*(width+1.254)/4,y+.884,front-.094,(width-1.254)/2,1.221,.188,ochre)
    b(x+s*.617,y+.86,front-.112,.047,1.253,.125,metal)
    b(x+s*(width+1.009)/4,y,wall-.118,(width-1.009)/2,.138,.062,0x776652)
   }
   b(x,y+2.291,wall,1.045,.939,.209,lime)
   b(x,y+2.271,wall-.093,1.083,.069,.108,pipe)
   b(x+.87,y+1.143,wall-.115,.323,.954,.061,metal)
   b(x+.87,y+1.19,wall-.149,.241,.859,.015,0x252b2d)
   b(x,y+2.1,front+.178,1.781,.104,.589,stone)
   b(x,y+.857,front,1.373,.066,.297,0x978373)
   if(!open)b(x,y+.883,front-.157,1.222,1.227,.037,(j+f)%6===0?0x8e7561:0x343332)
   for(let t=-2;t<=2;t++)b(x+t*.218,y+.883,front-.012,.023,1.22,.042,metal)
   for(let t=1;t<6;t++)b(x,y+.883+t*.202,front-.018,1.24,.021,.034,metal)
   if(open){
    furnish(k,row,x,y,false,index===0&&j===1)
    if(h)label(x,y+2.506,wall-.14,.85,.192,PI,'Open','#245345','#fff5d8')
    b(x+.537,y,wall+.602,.055,2.28,.984,colour)
    b(x+.481,y+.964,wall+1,.071,.084,.067,metal)
   }else{
    b(x,y,wall,.989,2.276,.127,friends?0xba6731:colour)
    b(x,y+.051,wall-.079,.847,2.13,.045,friends?0xb96031:colour)
    b(x-.364,y+.95,wall-.123,.157,.048,.079,0xc4b69b)
    if(friends)label(x,y+1.62,wall-.114,.62,.186,PI,'Chai?','#382f2c','#ffd462')
   }
   if(h){
    const tint=h.id===18?[0xdd6728,0xf0b229,0x617375][(f+j)%3]:h.trim
    b(x,y+2.199,front+.07,width,.124,.32,tint)
    if(modern&&j%2===0)b(cx,y,front,.32,3.42,.39,tint)
    if(!j||h.forest||h.id===18)b(cx,y,edge+.333,.24,3.18,.09,tint)
    b(x,y+.94,edge,width,.074,.28,h.trim)
   }
   if((j+f)%3===0){
    tube(x,y+2.53,wall-.161)
    b(x-.815,y+1.246,wall-.119,.116,.183,.051,0xede4d3)
    b(x-.815,y+1.394,wall-.121,.025,1.358,.026,0x978978)
   }
   if(!index&&j%3===1){
    for(let i=0;i<2;i++){
     const u=x-.784+i*.139
     b(u,y+.014,wall-.29,.102,.05,.26,0x372e29,.12)
     b(u,y+.064,wall-.25,.105,.033,.064,0x40697d,.12)
    }
    shade(x-.709,y,wall-.299,.597,.521)
   }
   if(!index&&(j+f)%4===3){
    b(x,y+1.061,edge+.112,.47,.026,.352,0x995750)
    b(x,y+.318,edge-.067,.47,.766,.027,0x995750)
    b(x,y+.406,edge-.082,.47,.044,.021,0xeadbba)
   }
  }
  b(end-side*.111,y,aisle,.196,1.07,2,stone)
 }
 b(mid,levels*rise-.18,(front+edge)/2,span+.26,.2,depth+.22,top)
 b(mid,levels*rise,front-.116,span,.39,.2,ochre)
}

export function stairs(k,i,offset=stairZ(i),levels=3,baseFloor=0){
 const {b,tile,rod,label,tube}=k,z=offset
 for(let f=baseFloor;f<=levels;f++){
  const y=f*rise
  tile(-1.3,y-.18,z+1.092,4.36,.18,2.184,0xaf9f89)
  if(f===levels)break
  b(-3.368,y,z-2.362,.244,3.25,4.735,lime)
  b(-1.33,y,z-4.628,4.4,1.056,.181,stone)
  b(-1.33,y+2.73,z-4.628,4.4,.52,.181,lime)
  for(let j=0;j<13;j++)b(-3.241+j*.32,y+1,z-4.628,.042,1.91,.046,pipe)
  for(const x of [-3.377,.821]){
   b(x,y,z-4.441,.206,3.292,.226,top)
   b(x,y,z-.135,.206,3.25,.23,top)
  }
  if(f>baseFloor){
   b(-1.31,y,z+2.124,4.38,1.032,.15,stone)
   b(-1.31,y+1.032,z+2.124,4.42,.069,.206,top)
  }
  if(f<levels-1){
   tile(-1.05,y+rise/2-.159,z-run-.817,3.853,.159,1.634,0xab9b89)
   for(const reversed of [false,true]){
    const x=reversed?-1.97:0,sign=reversed?-1:1,base=y+Number(reversed)*rise
    for(let j=0;j<steps;j++){
     const topY=base+sign*(j+Number(!reversed))*rise/(2*steps),v=z-run*(j+.5)/steps
     b(x,topY-.266,v,1.796,.254,run/steps,stone)
     b(x,topY-.032,v,1.807,.032,run/steps+.032,0x746857)
     for(const a of [-.849,.849])rod([x+a,topY,v],[x+a,topY+.955,v],.017,metal)
    }
    for(const a of [-.849,.849])rod([x+a,base+1,z],[x+a,base+1+sign*rise/2,z-run],.042,metal)
   }
  }else{
   b(-1.331,y,z-1.34,4.34,.142,2.47,stone)
   b(-1.331,y,z-.091,4.34,1.043,.177,stone)
  }
  tube(-1.04,y+2.9,z-4.507)
  b(.866,y+1.47,z-.011,.55,.59,.065,pipe)
  label(.866,y+1.782,z+.032,.501,.563,0,f<0?'B':f?String(f):'G')
 }
}
export function dorms(k){
 for(const row of rows)wing(k,row)
 k.section()
 for(let i=0;i<4;i++)stairs(k,i)
 const {b,tile,tube}=k
 for(let f=0;f<=3;f++){
  const y=f*rise
  tile(2.18,y-.18,-67.61,2.7,.18,101.78,0xb3a48f)
  if(f===3)break
  for(const row of rows.filter(r=>r.side>0)){
   const start=stairZ(row.index)-4.75
   if(start>row.edge+.09){
    const mid=(start+row.edge)/2
    b(.921,y,mid,.162,1.05,start-row.edge,stone)
   }
  }
  if(f>0)b(2.17,y,-16.719,2.692,1.055,.155,stone)
  for(const row of rows.filter(r=>r.side===1)){
   const next=rows[row.index*2+2]
   if(!next)continue
   const start=row.edge,end=stairZ(next.index)+2.2
   if(f>0)for(const x of [.937,3.427]){
    b(x,y,(start+end)/2,.187,1.005,start-end,stone)
    b(x,y+1.005,(start+end)/2,.223,.056,start-end,top)
   }
   for(let j=0;j<=4;j++){
    const z=start+(end-start)*j/4
    for(const x of [.945,3.398])b(x,y,z,.23,3.253,.23,top)
    b(2.17,y+3,z,2.7,.251,.197,top)
    if(j%2===1)tube(2.18,y+2.953,z)
   }
  }
 }
}
