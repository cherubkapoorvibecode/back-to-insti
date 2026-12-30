// A table inside the mapped garden roof. Only the chair array is used for
// camera registration. Dish presentation is a game illustration.
import {T,alt,db,canvas,texture,PI,sin,cos} from './geo.js'
const [a,b,c,d]=db.outlines[1521381754]
const centre=a.map((v,i)=>v+(b[i]-v)*.7+(d[i]-v)*.625)
centre[1]-=1.47
const [x,z]=centre,y=alt(x,z)
export const seat={x:x-.449,z:z+.774,y:y+1.31,yaw:.194,tilt:-.586}
export function lunch(scene){
 let group=null
 function clear(){
  if(group){
   scene.remove(group)
   group.traverse(m=>{if(m.isMesh){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
   group=null
  }
 }
 return items=>{
  clear()
  if(!items)return
  group=new T.Group();group.name='Garden table service'
  scene.add(group);group.position.set(x,y+.847,z)
  function dish(geom,u,v,h,col,opts={}){
   const m=new T.Mesh(geom,new T.MeshStandardMaterial({color:col,roughness:.72,...opts}))
   m.position.set(u,h,v);m.receiveShadow=true;group.add(m);return m
  }
  function round(u,v,r,R,h,H,col,opts){
   return dish(new T.CylinderGeometry(R,r,H,40),u,v,h+H*.5,col,opts)
  }
  function shadow(u,v,r){
   const q=canvas(64),g=q.createRadialGradient(32,32,8,32,32,32)
   g.addColorStop(0,'#191511cd');g.addColorStop(1,'#1b131200')
   q.fillStyle=g;q.fillRect(0,0,64,64)
   dish(new T.PlaneGeometry(r*3.23,r*2.56),u,v,.001,0xffffff,{map:texture(q),transparent:true,depthWrite:false}).rotation.x=-PI/2
  }
  // A thin open roll with two uneven edges and a browned, porous surface.
  // It illustrates the selected dish. It is not a vendor photograph.
  function dosa(u,v){
   const tex=canvas(768,512),A=tex.createLinearGradient(0,0,0,512)
   A.addColorStop(0,'#f9d58b');A.addColorStop(.28,'#da882e');A.addColorStop(.66,'#bc5c1d');A.addColorStop(1,'#f4c96e')
   tex.fillStyle=A;tex.fillRect(0,0,768,512)
   let seed=33187
   const next=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   for(let i=0;i<13500;i++){
    const x=next()*768,y=next()*512,w=next()**4*6+.55,h=w*.71
    tex.fillStyle=['#ffe3a14d','#672a0a4a','#ffa8324a','#9635114a','#ffe58e69'][i%5]
    tex.beginPath();tex.ellipse(x,y,w,h,next()*PI,0,2*PI);tex.fill()
   }
   for(let i=0;i<35700;i++){
    tex.fillStyle=i%3?'#fff6b636':'#4417004d'
    tex.fillRect(next()*768,next()*512,1.1+next()*1.46,next()*2.2)
   }
   const g=new T.PlaneGeometry(1,1,52,64),pos=g.attributes.position,uv=g.attributes.uv
   for(let i=0;i<pos.count;i++){
    const x=uv.getX(i),b=uv.getY(i),a=2.26+2.75*PI*b
    const R=(.042-.018*b**3)*(.971+.022*sin(x*15+a)+.019*cos(x*42-a*2))
    pos.setXYZ(i,(x-.5)*.288+.0019*sin(a*9+8*x)+.002*sin(a*5),cos(a)*R,sin(a)*R)
   }
   g.computeVertexNormals()
   const roll=dish(g,u,v,.064,0xffe9c7,{map:texture(tex),side:T.DoubleSide})
   roll.rotation.y=.22
   const C=canvas(128),pen=C.createRadialGradient(64,64,1,64,64,62)
   pen.addColorStop(0,'#31180cdb');pen.addColorStop(.51,'#3523148a');pen.addColorStop(1,'#30180000')
   C.fillStyle=pen;C.fillRect(0,0,128,128)
   const tint=dish(new T.PlaneGeometry(.327,.138),u,v,.024,0xffffff,{map:texture(C),transparent:true,depthWrite:false})
   tint.rotation.set(-PI/2,.22,0,'YXZ')
  }
  let drinks=0,plates=0,wrapped=[]
  for(const name of items){
   const item=name.toLowerCase()
   if(!/(tea$|coffee|juice|dosa|uttapam|sandwich)/.test(item)||(/tea$|coffee|juice/.test(item)?drinks>=3:plates>=3)){
    wrapped.push(name);continue
   }
   if(/tea|coffee|juice/i.test(item)){
    const u=[-.17,.2,.7][drinks++],v=.225,hot=item.endsWith('tea')||item==='coffee'
    const R=hot?.044:.041,H=hot?.086:.144
    shadow(u,v,.083)
    if(hot){
     round(u,v,.068,.079,0,.012,0xeae5d9)
     dish(new T.TorusGeometry(.025,.005,8,30),u+.043,v,.059,0xf7f2e9)
    }
    round(u,v,.031,R,.012,H,hot?0xfff9e8:0xc4c7bb,{metalness:hot?.1:.6,roughness:.29})
    if(hot){
     const rim=dish(new T.TorusGeometry(R-.001,.0022,10,44),u,v,H+.012,0xfff6e2)
     rim.rotation.x=PI/2
    }
    round(u,v,R-.003,R-.003,H+.012,.0016,/juice/i.test(item)?0xcd4650:hot?0xb56531:0xb68964,{roughness:.28})
    if(hot){
     for(let i=0;i<26;i++){
      const a=1.1+i*.068,r=.036+.0019*sin(i*13)
      dish(new T.SphereGeometry(.00125+.00082*sin(5*i),8,5),u+r*cos(a),v+r*sin(a),H+.0135,0xcf945c)
     }
    }
    if(item.includes('ice cream'))dish(new T.SphereGeometry(.027,20,16),u,v,H+.014,0xf5e9d1)
   }else{
    const u=[-.47,.474,-.47][plates],v=plates===2?-.222:.21
    plates++;shadow(u,v,.18)
    round(u,v,.13,.168,.004,.015,0xeae5d4)
    round(u,v,.145,.151,.019,.003,0xced3be)
    round(u,v,.143,.143,.021,.002,0xfff8e5)
    // Rolled dosa, flat uttapam or grilled sandwich.
    if(item.includes('dosa')){
     dosa(u,v)
    }else if(item.includes('uttapam')){
     round(u,v,.119,.117,.023,.014,0xf2dfad)
     for(let k=0;k<49;k++){
      const r=.103*Math.sqrt(k/49)
      dish(new T.BoxGeometry(.008,.003,.006),u+r*cos(2.4*k),v+r*sin(2.4*k),.038,[0xc45231,0x759043,0xe3bbbe][k%3]).rotation.y=k
     }
    }else{
     for(let j=0;j<3;j++)dish(new T.BoxGeometry(.17,.019,.161),u,v,.036+.019*j,j===1?0x996237:0xe7bf7e).rotation.y=.12
     for(let j=-3;j<=3;j++)dish(new T.BoxGeometry(.005,.001,.135),u+j*.019,v,.084,0xa77646).rotation.y=.12
    }
   }
  }
  if(wrapped.length){
   // Represent the rest of the order with a labelled parcel. No guessed dishes.
   const u=plates?.445:-.446,v=plates?-.228:.213
   shadow(u,v,.17)
   dish(new T.BoxGeometry(.256,.087,.179),u,v,.049,0xd69f62)
   dish(new T.BoxGeometry(.262,.013,.182),u,v,.093,0xdeb172)
   const label=canvas(512,258)
   label.fillStyle='#fffbe7';label.fillRect(0,0,512,258);label.fillStyle='#214634';label.textAlign='center'
   label.font='bold 45px Arial';label.fillText(wrapped[0],256,wrapped.length>1?115:144,468)
   if(wrapped.length>1){label.font='36px Arial';label.fillText('+ '+(wrapped.length-1)+' more',256,176)}
   dish(new T.PlaneGeometry(.214,.108),u,v,.1005,0xffffff,{map:texture(label)}).rotation.x=-PI/2
  }
 }
}
