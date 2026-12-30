// A fictional hostel hangout. Never attached to a real resident or room.
import {T,PI,TAU,sin,cos,clamp,canvas,texture} from './geo.js'
import {troupe} from './people.js'
import {dispose} from './sports.js'
export function hangout(ui,place){
 const scene=new T.Scene(),group=new T.Group()
 scene.add(group)
 const crowd=troupe(group),wood=0x884e2c,metal=0x363834,cream=0xf8e7cc
 const ceiling=new T.HemisphereLight(0xfff7df,0xf1c090,1.43)
 const light=new T.PointLight(0xffcb81,4.7,9,1.85),day=new T.DirectionalLight(0xffeccd,1.1)
 light.position.set(-1.21,1.56,-1.04);day.position.set(2,3,2)
 scene.add(light,day,ceiling)
 function mesh(geom,c,x,y,z,options={}){
  const mat=new T.MeshStandardMaterial({color:c,roughness:.85,...options})
  const m=new T.Mesh(geom,mat);m.position.set(x,y,z);group.add(m);return m
 }
 const b=(x,y,z,w,h,d,c,o)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,o)
 const cylinder=(x,y,z,r,h,c)=>mesh(new T.CylinderGeometry(r,r,h,24),c,x,y,z)
 const material=(w,h,draw)=>{const ctx=canvas(w,h);draw(ctx);return texture(ctx)}
 const rug=material(512,512,c=>{
  c.fillStyle='#2d5352';c.fillRect(0,0,512,512)
  for(let j=0;j<512;j+=4){
   c.fillStyle=j%32===0?'#c69e68':j%16===0?'#6a7b6a':'#426564'
   c.fillRect(0,j,512,2)
  }
 })
 b(0,1.45,-2.28,4.62,3.17,.12,cream);b(0,3,0,4.62,.09,5.35,cream)
 for(let s of [-1,1]){
  b(2.22*s,1.45,0,.1,3.1,5.18,s===1?0xd8bb96:0xe2d9bc)
  b(2.15*s,.068,0,.042,.14,5.18,0x6e5845)
 }
 for(let i=-4;i<=4;i++)for(let k=-4;k<=5;k++)b(i*.51,-.027,k*.51,.507,.05,.507,(i+k)%2?0xb19d87:0xb49e85)
 b(0,.007,.12,2.51,.014,2.37,0xffffff,{map:rug})
 // Desk, lamp, half-open laptop, noticeboard, textbooks and a framed game view.
 b(-1.24,.76,-1.78,1.66,.058,.79,wood)
 for(let x of [-1.96,-.54])b(x,.38,-1.78,.078,.76,.71,0x5d412c)
 b(-1.2,.8,-1.67,.49,.024,.34,metal)
 b(-1.2,.97,-1.834,.49,.33,.024,metal).rotation.x=-.21
 b(-1.2,.966,-1.818,.456,.298,.011,0x375b65,{emissive:0x244252}).rotation.x=-.21
 for(let i=0;i<6;i++)b(-1.77,.805+i*.041,-1.69,.299,.037,.215,[0x924335,0xe1bc75,0x556860][i%3]).rotation.y=i*.16
 cylinder(-.622,.816,-1.77,.11,.027,metal)
 cylinder(-.622,1.08,-1.77,.014,.52,metal)
 mesh(new T.CylinderGeometry(.071,.151,.183,24),0xffcd74,-.622,1.31,-1.77,{emissive:0xf89b2a})
 b(-1.34,1.84,-2.123,1.22,.79,.048,wood)
 const wallMap=new T.TextureLoader().load('./references/walk-boat.jpg')
 wallMap.colorSpace=T.SRGBColorSpace
 b(-1.34,1.84,-2.092,1.14,.71,.018,0xffffff,{map:wallMap})
 b(-.11,1.873,-2.15,.88,.59,.053,0x96623c)
 for(let k=0;k<5;k++){
  const x=-.42+k%3*.29,y=1.98-Math.floor(k/3)*.24
  b(x,y,-2.117,.212,.163,.012,[0xf3d484,0xf7ebd2,0x9dd0bc][k%3]).rotation.z=.23*cos(2*k)
  b(x,y+.06,-2.106,.02,.02,.012,0xa72f1e)
 }
 // Frosted window and folded curtains. No invented exterior panorama.
 b(1.24,1.77,-2.11,1.29,1.58,.08,metal)
 b(1.24,1.77,-2.058,1.18,1.49,.012,0x293964,{emissive:0x182c52})
 for(let x of [.702,1.24,1.78])b(x,1.77,-2.042,.036,1.51,.023,metal)
 for(let j=0;j<8;j++)b(1.24,1.09+.19*j,-2.03,1.16,.017,.026,metal)
 for(let j of [-1,1])for(let k=0;k<10;k++)cylinder(1.24+j*(.48+.033*k),1.66,-1.91+.033*cos(k*2.3),.05,2.09,k%2?0x995038:0xb96042)
 b(1.755,.32,-.12,.89,.13,2.12,wood)
 for(const s of [-1,1])for(const t of [-1,1])b(1.755+s*.395,.19,-.12+t*.96,.061,.35,.067,metal)
 b(1.755,.444,-.12,.87,.137,2.1,0xf5ead0)
 b(1.758,.53,.311,.878,.073,1.33,0x2b5e70)
 for(let i=0;i<7;i++)b(1.756,.568,.969-.19*i,.88,.007,.025,0x669496)
 b(1.756,.59,-.878,.633,.144,.38,0xede0b9)
 const fan=new T.Group();group.add(fan);fan.position.set(0,2.66,-.18)
 cylinder(0,2.824,-.18,.023,.352,metal);cylinder(0,2.652,-.18,.115,.125,metal)
 for(let j=0;j<3;j++){
  const m=b(0,0,0,.126,.028,.61,wood),a=TAU*j/3
  m.position.set(.368*sin(a),0,.368*cos(a));m.rotation.y=a;fan.add(m)
 }
 const seats=[[-.87,-.35,2.15],[.793,-.465,-2.32],[.02,-1.155,PI]]
 for(const [x,z] of seats){
  b(x,.424,z,.47,.048,.454,0x744939)
  for(let s of [-.19,.19])for(let a of [-.19,.19])b(x+s,.216,z+a,.039,.421,.039,metal)
 }
 cylinder(0,.654,-.257,.444,.06,wood);cylinder(0,.32,-.257,.05,.633,metal);cylinder(0,.043,-.257,.28,.043,metal)
 let tea=false,chat=-1,time=0,yaw=0,pitch=-.082
 const banter=['“One last chai before we sleep?”','“You said that two hours ago.”','“Sunrise on Civil terrace?”','“Only if you wake me up.”']
 const wildOnes=place.id==='hostel2'
 ui.title(wildOnes?'H2 · The Wild Ones':'Late-night adda')
 ui.stat(wildOnes?'Gup with friends':'With friends')
 ui.primary('Share chai');ui.secondary('Talk');ui.hint('Drag to look around')
 return {
  scene,hostelId:place.id,carromBest:0,
  get visited(){return tea},
  down(){tea=!tea;ui.primary(tea?'Clear cups':'Share chai');ui.hint(tea?'“Who’s taking the last cup?”':'“Canteen again?”')},
  extra(){chat=(chat+1)%banter.length;ui.hint(banter[chat])},
  drag(dx,dy){yaw=clamp(yaw+dx,-.64,.64);pitch=clamp(pitch+dy,-.56,.47)},
  tick(cam,dt){
   time+=dt;fan.rotation.y=time*4.3
   crowd.begin()
   for(const [i,[x,z,a]] of seats.entries()){
    crowd.root(x,.011,z,a)
    crowd.human([13,7,5][i],'sit',time+i,0,2,i===Math.floor(time*.43)%3)
   }
   if(tea)for(let i=0;i<4;i++){
    crowd.root(.29*cos(i*PI/2),-.102,-.257+.29*sin(i*PI/2),i*PI/2)
    crowd.cup(0,0,false)
   }
   crowd.finish();cam.position.set(-.076,1.318,cam.aspect<.93?2.515:2.057)
   cam.rotation.set(pitch,-yaw,0,'YXZ')
  },
  destroy(){dispose(group)}
 }
}
