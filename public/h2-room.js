import {PI,sin,cos,clamp} from './geo.js'
import {kit} from './h2-kit.js'
import {rows,rise} from './h2-layout.js'

const cream=0xefe1bf,iron=0x493d35,wood=0x78503a
// Fabric patterns drawn here, based on the colour and scale of the H2
// gala video. Nothing from a resident's wall, screen or papers is copied.
function textile(c,curtain,warm){
 c.fillStyle=curtain?'#faf4e9':warm?'#b83158':'#278da7';c.fillRect(0,0,512,1024)
 for(let i=0;i<6;i++){
  const x=i*92
  if(curtain){
   c.fillStyle='#504947'
   for(let y=0;y<1100;y+=26)for(const s of [-1,1]){
    c.beginPath();c.ellipse(x+37+sin(y*.063)*6+s*9,y,6,18,s*.68,0,2*PI);c.fill()
   }
  }else{
   c.fillStyle=warm?'#f1ae84':'#99cacf';c.fillRect(x,0,23,1024)
   for(let y=0;y<1100;y+=76){
    c.fillStyle='#f3e1bf';c.beginPath();c.arc(x+57,y,26,0,2*PI);c.fill()
    c.fillStyle=warm?'#974749':'#38465a'
    for(let j=0;j<8;j++){
     const a=PI*j/4;c.beginPath();c.ellipse(x+57+13*cos(a),y+13*sin(a),4,9,PI/2+a,0,2*PI);c.fill()
    }
   }
  }
 }
 if(curtain)for(let x=0;x<512;x+=2){c.fillStyle='rgba(33,22,24,'+(.12+.12*sin(.088*x))+')';c.fillRect(x,0,2,1024)}
}
export function furnish(k,row,x,y,social=false,detail=true){
 const {b,post,tube,art,shade,fan,rod}=k
 const {width,wall,front}=row,u=width/2-.09
 const window=front-.126,bed=front-2.19
 for(const s of [-1,1]){
  b(x+s*(u+.025),y,(front+wall)/2,.106,3.23,front-wall,cream)
  b(x+s*(u-.031),y,(front+wall)/2,.055,.135,front-wall,0x69594a)
  if(row.single&&s===1){
   b(x+u-.28,y,bed,.43,1.93,.86,row.profile.trim)
   for(let i=0;i<5;i++)b(x+u-.525,y+.405*i,bed,.09,.052,.85,wood)
   for(let i=0;i<11;i++)b(x+u-.351,y+.064+Math.floor(i/6)*.405,bed-.31+i%6*.101,.354,.263+i%3*.051,.084,[iron,cream,wood][i%3])
   continue
  }
  const a=x+s*(u-.49),warm=(row.profile?(row.profile.ways[0]+Math.round(y/rise))%2===0:y>0)===(s>0),pink=warm?0xd46582:0x65b7d2
  b(a,y+.33,bed,.906,.078,2.01,iron)
  b(a,y+.408,bed,.896,.14,1.98,pink)
  art('cot'+warm,a,y+.55,bed,.899,1.98,PI,g=>textile(g,false,warm),true,.5)
  shade(a,y,bed,1.62,2.85)
  k.softBox(a,y+.548,bed+.7,.654,.158,.411,warm?0xf0d9c1:0xe5dfcf,-s*.13)
  b(a+.19*s,y+.661,bed+.67,.031,.017,.343,warm?0xb05555:0x4c8298,-s*.13)
  for(const j of [-1,1])for(const h of [-1,1])post(a+.41*h,y,bed+j*.975,.022,j>0?.82:.46,iron)
  rod([a-.41,y+.82,bed+.975],[a+.41,y+.82,bed+.975],.021,iron)
  if(!social){
   k.softBox(a,y+.55,bed-.721,.851,.11,.41,warm?0x893547:0x304c67,s*.07)
   k.softBox(a,y+.66,bed-.73,.84,.025,.36,warm?0xe6ae7b:0x649496,s*.07)
  }
  const curtain=x+s*(social?.51:.715)
  art('curtain',curtain,y+1.65,window-.17,social?.99:.48,1.77,PI,c=>textile(c,true),false,.5)
  if(!detail)continue
  // Surface-mounted conduit and switch board by the bed.
  const q=x+s*(u-.015)
  b(q,y+1.43,bed+.26,.085,.154,.28,0xfff5d8)
  b(q,y+1.58,bed+.26,.038,1.13,.037,0xeedcb5)
  for(let j=-1;j<2;j++)b(q-s*.045,y+1.46,bed+.26+j*.067,.026,.069,.047,j===1?0x543e39:0xe7dbbb)
  b(q,y+2.685,bed,.035,.04,front-wall-.98,0xe5d3ae)
  const towel=s>0?0xb8796a:0x524466
  rod([q-s*.05,y+2.02,bed-.45],[q-s*.16,y+2.02,bed-.45],.026,iron)
  for(let i=-3;i<=3;i++){
   const offset=sin(i*1.67)*.02
   b(q-s*(.084+offset),y+1.18+offset,bed-.45+i*.049,.035,.844,.058,towel,0,.045*i)
   b(q-s*(.111+offset),y+1.249+offset,bed-.45+i*.049,.019,.027,.067,0xe4ca9b,0,.045*i)
  }
 }
 rod([x-1,y+2.54,window-.17],[x+1,y+2.54,window-.17],.021,iron)
 tube(x,y+2.78,window-.01)
 if(detail)fan(x,y+3.22,bed-.383)
 // Metal writing table under the window, exercise books and a laptop.
 const dz=front-.596
 b(x,y+.738,dz,2.1,.064,.72,wood)
 shade(x,y,dz,2.75,1.27)
 for(const s of [-.98,.98])for(const j of [-.29,.29])b(x+s,y,dz+j,.042,.738,.042,iron)
 b(x+.139,y+.803,dz-.037,.522,.033,.33,0x454950)
 b(x+.139,y+.824,dz+.1,.526,.354,.025,0x252627,0,.12)
 b(x+.139,y+.85,dz+.083,.487,.291,.008,0x445667,0,.12)
 for(let i=0;i<5;i++){
  b(x+.773,y+.803+i*.052,dz,.361,.049,.27,[0x473c35,0xf0deb9,0xcc8660,0x346065,0xf4e2c2][i],sin(i)*.14)
  b(x-.34,y+.803+i*.007,dz,.274,.006,.352,0xfaf3df,.3*sin(i))
 }
 post(x-.787,y+.805,dz,.14,.06,0xe8c544);post(x-.787,y+.865,dz,.142,.38,0x1967ab)
 post(x-.787,y+1.25,dz,.106,.049,0x255791);post(x-.787,y+1.3,dz,.049,.053,0xfaf6dd)
 b(x-.787,y+.906,dz-.164,.045,.069,.076,0xf6efde)
 if(!social&&front-wall>4.3){
  b(x+.09,y+.418,dz-.68,.43,.063,.407,0x763635,.16)
  b(x+.055,y+.44,dz-.844,.434,.42,.042,0x8b4139,.16,-.13)
  for(const i of [-.173,.173])for(const j of [-.155,.155])b(x+.09+i,y,dz-.68+j,.038,.418,.038,iron)
 }
 // Shallow built-in shelving beside the door.
 const cx=x-u+.27,cz=wall+.73
 b(cx-.14,y+.55,cz,.18,1.93,1.2,iron)
 for(let j=0;j<=4;j++){
  b(cx,y+.524+j*.49,cz,.49,.046,1.24,cream)
  if(j===4)break
  for(let i=0;i<3;i++)b(cx,y+.577+j*.49+i*.079,cz+.242,.39,.078,.41,[0x524533,0x546885,0xc39a83,0xf8f0db][(i+j)%4])
 }
 b(cx+.227,y+.562,cz-.29,.034,1.91,.619,0xcbb697)
 b(cx+.253,y+1.477,cz-.038,.039,.215,.034,iron)
 b(x+u-.293,y,wall+.798,.515,1.856,1.09,0x706f68)
 b(x+u-.556,y+.08,wall+.79,.031,1.661,.969,0x848681)
 b(x+u-.579,y+.92,wall+.784,.051,.2,.063,iron)
}

// The same furnished bay after hours, with players seated on the two
// cots. Keep the existing carrom and journey events tied to sharing tea.
export function chaiRoom(ui,place){
 const k=kit(true),{scene,b,crowd,post,shade,local}=k,row=rows[1],x=row.bays[2].x,y=rise
 const {wall,front,width}=row,z=front-2.58
 k.tile(x,y-.14,(front+wall)/2,width,.14,front-wall,0xa79a8b)
 b(x,y+3.22,(front+wall)/2,width,.19,front-wall,cream)
 b(x,y,front,width,3.22,.2,cream);b(x,y,wall,width,3.22,.19,cream)
 b(x,y,wall+.13,1.04,2.31,.11,wood)
 const home=place.id==='hostel2'?null:place.hostel
 const seed=Number(home)||0
 furnish(k,home?{...row,profile:{ways:[seed]}}:row,x,y,true)
 if(home){
  const ink=[0x35625b,0x6b4d38,0x345475,0x99614b][seed%4]
  b(x,y+.22,front-.14,width-.14,.57,.04,ink)
  for(const s of [-1,1]){
   b(x+1.56*s,y+1.5,z+.25,.059,.62,.83,ink)
   for(let i=0;i<4;i++)b(x+1.52*s,y+1.56+i*.103,z+.25,.032,.024,.473,cream)
  }
 }
 local.position.set(x,y+2.36,z-.71);local.intensity=6
 k.light(x,y+2.31,front-.61,0xffe7bc,3.93,5)
 const seats=[[.837,.245,-1.265],[-.837,.25,1.265],[0,1.037,0]]
 b(x,y+.38,z+1.03,.46,.06,.42,wood)
 for(const i of [-.18,.18])for(const j of [-.18,.18])b(x+i,y,z+1.03+j,.04,.39,.04,iron)
 post(x,y+.63,z,.405,.049,wood);post(x,y,z,.038,.63,iron);post(x,y,z,.26,.056,iron)
 shade(x,y,z,1.3,1.3);k.bake()
 const banter=['“One last chai before we sleep?”','“You said that two hours ago.”','“Sunrise on Civil terrace?”','“Only if you wake me up.”']
 let tea=false,chat=-1,time=0,yaw=PI,pitch=-.131
 ui.title(place.id==='hostel2'?'H2 · The Wild Ones':place.name);ui.stat('Gup with friends')
 ui.primary('Share chai');ui.secondary('Talk');ui.hint('Drag to look around')
 return {scene,hostelId:place.id,carromBest:0,get visited(){return tea},
  down(){tea=!tea;ui.primary(tea?'Clear cups':'Share chai');ui.hint(tea?'“Who’s taking the last cup?”':'“Canteen again?”')},
  extra(){chat=(chat+1)%banter.length;ui.hint(banter[chat])},
  drag(dx,dy){yaw+=dx;pitch=clamp(pitch+dy,-1.04,.87)},
  tick(cam,dt){
   time+=dt;k.animate(time,x,z);crowd.begin()
   for(const [i,[u,v,a]] of seats.entries()){
    crowd.root(x+u,y+(i<2?.074:0),z+v,a)
    crowd.human([13,7,5][i],'sit',time+i,0,2,i===Math.floor(time*.43)%3)
   }
   if(tea)for(let i=0;i<4;i++){
    crowd.root(x+.252*cos(i*PI/2),y-.108,z+.252*sin(i*PI/2),i*PI/2);crowd.cup(0,0,false)
   }
   crowd.finish()
   cam.position.set(x,y+1.357,z-(cam.aspect<.93?2.41:1.83))
   cam.rotation.set(pitch,-yaw,0,'YXZ')
  },destroy:k.destroy}
}
