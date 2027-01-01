import {sin,cos,PI,T} from './geo.js'
import {kit} from './h2-kit.js'
import {hallScene} from './hall-scene.js'
import {guideMatches} from './sports-play.js'
import {interior} from './interior.js'
import {byHall,hallsAt} from './facilities.js'

export function hallVisit(ui,place,id,switchHall){
 const f=byHall(id),k=kit(),{crowd,local,scene}=k
 const {world,start,actors,spots,balls}=hallScene(k,f)
 k.bake()
 const moving=balls.map(ball=>{
  const m=new T.Mesh(new T.SphereGeometry(ball.r,14,9),new T.MeshLambertMaterial({color:ball.c}))
  scene.add(m)
  return m
 })
 const sun=scene.children.find(m=>m.isDirectionalLight)
 if(sun&&f.id!=='athletics'&&f.id!=='football6')sun.intensity=.73
 const first=spots.length>4&&id==='badminton'?3:0
 let next=first
 function select(api,i){
  const q=spots[i];next=(i+1)%spots.length;api.go(q.p,q.name)
 }
 const hint=matchMedia('(pointer:coarse)').matches?'Drag to turn · Hold to walk':'Walk with WASD · Turn with the arrow keys'
 const other=hallsAt(place.id).filter(q=>q.id!==id)
 const gameName={badminton:'badminton',volleyball:'volleyball',games:'carrom',tt:'table tennis','old-gym':'outdoor volleyball','new-gym':'carrom or table tennis'}[id]
 const rally=id==='badminton'||id==='volleyball',volley=id==='volleyball'
 return interior(k,ui,place,{
  title:f.name,action:'Next view',start,world,
  describe({x,z,seated}){
   let here=null,best=.7
   for(const spot of spots){
    const d=Math.hypot(x-spot.p[0],z-spot.p[1])
    if(d<best){here=spot;best=d}
   }
   return {stat:here?.name||(Math.hypot(x,z-start[1])<.5?f.caption:Math.round(Math.hypot(x,z-start[1]))+' m from entrance'),action:'Next view',secondary:seated?'Stand up':'Take a seat',hint:seated?'Drag to look around':gameName&&here?'Hall guide · Play '+gameName:hint}
  },
  extra(api){
   const p=api.point()
   if(p.seated)api.stop()
   else api.respond('Watch from here',true,p.yaw,p.pitch*.68)
  },
  main(api){select(api,next)},
  menu(api,box,btn,el){
   el('p',f.note,box)
   guideMatches('hall:'+id,box,btn,el)
   const grid=el('div',null,box);grid.className='innerGrid'
   for(const [i,q] of spots.entries())btn(grid,'point'+i,q.name,()=>select(api,i))
   btn(grid,'entry','Entrance',()=>api.go(start,'Entrance'))
   if(other.length){
    el('h3','Other tours from here',box)
    const more=el('div',null,box);more.className='innerGrid'
    for(const s of other)btn(more,'hall-'+s.id,s.name,()=>switchHall(s.id))
   }
   el('small','Room layout and equipment placement estimated. Leave to return to the campus approach.',box)
  },
  animate({x,z,clock:t}){
   local.intensity=1.72;local.position.set(x,3.38,z)
   crowd.begin()
   for(const [i,[u,v,a,mode]] of actors.entries()){
    const d=Math.hypot(x-u,z-v)
    if(d<.68||d>47)continue
    if(rally){
     const side=i%2?1:-1,flight=sin(t*(volley?1.48:2.24)+Math.floor(i/2))
     crowd.root(u-(volley?0:side*.565),.028,v,a)
     crowd.human(14+i,'sport',t+i,t,d,false,{game:volley?'volleyball':'tennis',reach:Math.max(0,side*flight)**9})
    }else{
     crowd.root(u+.11*sin(t+i),.028,v,a)
     crowd.human(14+i,mode||'talk',t+i,t*1.13,d,!mode&&sin(t*2.15+i)>0)
    }
   }
   crowd.finish()
   for(const [i,m] of moving.entries()){
    const q=balls[i],a=sin(t*(id==='tt'?3.15:id==='badminton'?2.24:1.48)+i)
    const height=rally?(volley?1.82:1.01):q.y
    m.position.set(q.x,height+q.peak*(1-a*a),q.z+(q.d-(rally?volley?.48:.89:0))*a)
   }
  },
  destroy(){for(const m of moving){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
 })
}
