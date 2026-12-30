// First-person food illustrations. These are game props, not claims about
// a vendor's crockery, packaging, recipe or portion size.
import {T,PI,TAU,sin,cos,clamp,canvas,texture} from './geo.js'
const $=s=>document.querySelector(s)
export function takeaway(renderer){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.014,2)
 const sun=new T.DirectionalLight(0xffefdf,2.17)
 sun.position.set(-1,2,1)
 scene.add(sun,new T.HemisphereLight(0xfff7eb,0xffddb8,1.82))
 let group=null,queue=[],time=0,age=0,motion=0,drink=false,hot=false,foam=null,wisps=[]
 function clear(){
  $('#snack').hidden=true
  if(!group)return
  group.traverse(m=>{if(m.geometry){m.geometry.dispose();m.material.map?.dispose();m.material.dispose()}})
  scene.remove(group);group=null;wisps=[];foam=null;queue=[]
 }
 function make(items){
  clear()
  if(!items.length)return
  queue=items.slice()
  const title=queue[0],name=title.toLowerCase()
  const noodle=/maggi|maggie|noodle/.test(name),ice=/ice cream|icecream|scoop|kulfi/.test(name)&&!/coffee|shake/.test(name)
  const frankie=name==='paneer tagda frankie'
  const bread=/sandwich|toast/.test(name)
  hot=/\b(chai|tea|coffee|cappuccino|latte|espresso|mocha|americano)\b/.test(name)&&!/cold|ice|frapp/.test(name)
  drink=!noodle&&!ice&&!bread&&(hot||/cold coffee|juice|lassi|lemonade|shake|soda|iced|cooler|nimbu|smoothie|chaas|milk|water/.test(name))
  age=time=motion=0
  group=new T.Group();scene.add(group)
  const mesh=(g,c,x,y,z,options={})=>{
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,roughness:.64,...options}))
   m.position.set(x,y,z);group.add(m);return m
  }
  const ball=(x,y,z,w,h,d,c)=>{const m=mesh(new T.SphereGeometry(1,32,18),c,x,y,z);m.scale.set(w,h,d);return m}
  const box=(x,y,z,w,h,d,c,options)=>mesh(new T.BoxGeometry(w,h,d),c,x,y,z,options)
  const round=(y,r,R,h,c)=>mesh(new T.CylinderGeometry(R,r,h,48),c,0,y,0)
  const ring=(y,r,b,c)=>{let m=mesh(new T.TorusGeometry(r,b,8,52),c,0,y,0);m.rotation.x=PI/2;return m}
  const line=(points,r,c)=>{
   if(c===skin)for(const point of [points[0],points.at(-1)])ball(...point,r,r,r,skin)
   return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),Math.max(12,points.length*2),r,10,false),c,0,0,0)
  }
  const paper=0xffefd0,skin=0x995631
  if(drink){
   const tall=!hot,h=tall?.113:.083,clr=hot?0xb45a2f:0xe7d1a9
   round(-h*.5,.027,.039,h,clr)
   ring(0,.038,.0024,hot?0xd88956:paper)
   ring(.008-h,.0275,.002,clr)
   for(let i=0;i<4;i++)ring(-.009-i*.004,.037-i*.00056,.0007,hot?0x7b3921:0x5f806c)
   const liquid=/coffee|espresso|americano/.test(name)?0x6f391d:hot?0xbb652d:/lemon|lime|nimbu/.test(name)?0xf3dd96:/lassi|milk|chaas/.test(name)?0xfff5de:0xe7a35f
   foam=round(.0003,.0358,.0358,.0006,liquid);foam.material.roughness=.22
   for(let i=0;i<48;i++){
    const t=1+i*.071,r=.033+.001*sin(i*13)
    ball(r*cos(t),.00076,r*sin(t),.0008,.00032,.00095,i%3?0xeab579:paper)
   }
   if(tall)line([[-.011,.002,-.009],[-.022,.062,-.006],[-.027,.07,0]],.0026,0x44785d)
  }else if(noodle||ice){
   round(-.032,.039,.066,.064,paper);ring(0,.066,.0024,0xfef9f2)
   round(-.024,.054,.059,.012,0xdb883e)
   if(ice){
    const flavor=/choc|brownie/.test(name)?0x7b462c:/mango/.test(name)?0xf8b734:/strawberry/.test(name)?0xf59d95:0xffefcd
    ball(-.021,-.007,-.01,.035,.034,.034,flavor)
    ball(.021,.001,.009,.034,.033,.035,flavor)
   }else{
    round(-.001,.063,.064,.004,0xd2952c)
    for(let i=0;i<27;i++){
     const points=[]
     for(let j=0;j<=32;j++){
      const a=j*.26+i*1.19,r=.012+.045*(.5+.5*sin(i*16))+.003*cos(9*a+i)
      points.push([cos(a)*r,.004+.003*sin(a*6+i)+.00014*i,sin(a)*r])
     }
     line(points,.00138,i%2?0xffc456:0xfabb42)
    }
   }
   box(.031,.021,-.028,.011,.094,.0025,0xc5c7b9).rotation.z=-.29
  }else if(frankie){
   // A wrapped roll, illustrated for this simulated order.
   const wrap=canvas(384,240)
   wrap.fillStyle='#edb45d';wrap.fillRect(0,0,384,240)
   for(let i=1;i<530;i++){
    wrap.fillStyle=i%4?'#b354225c':'#78391499'
    wrap.beginPath();wrap.ellipse((i*137)%384,(i*i*13+i*9)%240,1+i%7,1+i%4,i*.7,0,TAU);wrap.fill()
   }
   round(-.008,.033,.036,.124,0xffffff).material.map=texture(wrap)
   ring(.054,.035,.0016,0xf5c478)
   round(.053,.034,.034,.002,0x964424)
   for(let j=0;j<8;j++){
    const a=j*2.4
    const piece=box(.021*cos(a),.055+.006*sin(a),.022*sin(a),.013,.012,.014,j%3?0xffd99a:0xc65e22)
    piece.rotation.set(sin(a)*.35,a,.3)
   }
   box(0,.058,0,.02,.016,.017,0xffdfa9).rotation.y=.76
   round(-.042,.034,.038,.096,0xfaf1d8)
   ring(.006,.0377,.001,paper)
   for(let j=0;j<3;j++)ring(-.007-.004*j,.037-.00018*j,.0009,0x258070)
  }else if(bread){
   box(0,-.035,0,.154,.008,.144,paper)
   for(let i=0;i<3;i++)box(0,-.022+i*.017,0,.125,.016,.113,i%2?0x785628:0xe4b06a)
   for(let i=-2;i<3;i++)box(i*.021,.0203,0,.003,.001,.102,0x955c39)
  }else{
   // Keep unknown servings wrapped instead of inventing a dish.
   box(0,-.031,0,.139,.066,.095,0xd0a365)
   box(0,.002,0,.143,.012,.098,0xe9c795)
   const c=canvas(512,276)
   c.fillStyle='#fffae9';c.fillRect(0,0,512,276);c.fillStyle='#245439'
   c.font='600 39px sans-serif';c.textAlign='center';c.fillText(title,256,151,483)
   mesh(new T.PlaneGeometry(.114,.061),0xffffff,0,.0085,0,{map:texture(c)}).rotation.x=-PI/2
  }
  if(hot||noodle){
   for(let i=0;i<3;i++){
    const c=canvas(64,128),g=c.createRadialGradient(32,64,2,32,64,32)
    g.addColorStop(0,'#fffbec96');g.addColorStop(1,'#fff8ee00');c.fillStyle=g;c.fillRect(0,0,64,128)
    wisps.push(mesh(new T.PlaneGeometry(.04,.168),0xffffff,0,.062,0,{map:texture(c),transparent:true,depthWrite:false}))
   }
  }
  // Palm beneath the serving with fingers around the far rim.
  const u=drink?.04:.018,h=drink?-.073:-.086
  line([[.12,-.243,.067],[u+.02,h-.032,.018],[u,h,-.01]],.036,skin)
  ball(u,h,-.008,.044,.029,.042,skin)
  for(let j=0;j<4;j++){
   const y=h+.04-.013*j
   if(drink)line([[.048,y,-.019],[.018,y,-.038],[-.019,y,-.032],[-.035+j*.0012,y,-.007]],.0094,skin)
   else line([[.024,-.087,-.04+j*.023],[-.035,-.077,-.041+j*.023],[-.062,-.055,-.04+j*.023]],.009,skin)
  }
  if(drink){
   line([[.053,-.057,.021],[.034,-.039,.033],[.008,-.031,.039]],.0123,skin)
   ball(.008,-.031,.039,.011,.0119,.012,skin)
   ball(.008,-.0308,.0501,.0075,.0067,.0019,0xd59371)
  }else line([[.042,-.084,.015],[.071,-.055,.016],[.068,-.026,.022]],.012,skin)
  $('#snackName').textContent=title
  $('#consume').textContent=drink?'Sip':ice||bread||noodle||frankie?'Eat':'Finish'
  $('#consume').disabled=false
 }
 $('#putAway').onclick=clear
 $('#consume').onclick=()=>{motion=.001;$('#consume').disabled=true}
 function draw(dt,visible,step,walking){
  if(!group)return
  $('#snack').hidden=!visible
  if(!visible)return
  time+=dt;age=clamp(age+dt*2.3,0,1)
  if(motion)motion+=dt*.89
  if(motion>=1){make(queue.slice(1));return}
  const factor=sin(motion*PI),a=innerWidth/innerHeight
  camera.aspect=a;camera.updateProjectionMatrix()
  const scale=clamp(a*.86,.51,.8)
  group.scale.setScalar(scale)
  group.position.set((Math.min(.165,a*.055)+.004*walking*sin(step))*(1-factor),-.053-.16*(1-age)**2+.002*sin(time*2)+.004*walking*cos(step*2)+factor*.077,-.411+.27*factor)
  group.rotation.set(.315-.77*factor,-.18,.018*sin(time*2.3))
  for(let [i,m] of wisps.entries()){
   const f=(time*.57+i/3)%1
   m.position.set(.013*sin(4*f+i*2),.012+.107*f,0);m.material.opacity=.42*sin(PI*f)
  }
  renderer.autoClear=false;renderer.clearDepth();renderer.render(scene,camera);renderer.autoClear=true
 }
 return {make,clear,draw}
}
