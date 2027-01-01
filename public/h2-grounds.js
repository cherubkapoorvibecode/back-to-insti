import {T,PI,sin,cos,visibleCrowns as crowns,woodland,surface} from './geo.js'
import {projectTrees} from './h2-layout.js'
import {porch,driveLength} from './h2-approach.js'

// Use the campus renderer's four-pixel ground check, before it blocks trunks.
export const trees=projectTrees([...crowns,...woodland.groups.filter(([x,z])=>
 [0,-1].every(u=>[0,-1].every(v=>surface(x+u,z+v)===96)))])
export function canopy(k,samples=trees){
 if(!samples.length)return
 const atlas=new T.TextureLoader().load('./materials/leaf-atlas.webp')
 atlas.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshLambertMaterial({map:atlas,side:T.DoubleSide,alphaTest:.46})
 const cards=Array.from({length:4},(_,i)=>{
  const g=new T.PlaneGeometry(),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,.003+i*.25+.244*uv.getX(j),.506+.488*uv.getY(j))
  return g
 })
 const {post,rod,shade,put}=k
 for(const [i,{x,z,h,r}] of samples.entries()){
  const radius=Math.min(r,h*.47),trunk=Math.min(.33,h*.016)
  post(x,-.079,z,trunk,h*.64,0x604834)
  shade(x,0,z,radius*1.65,radius*1.65)
  shade(x,0,z,trunk*8,trunk*8)
  for(let j=0;j<9;j++){
   const a=i+j*2.4,l=radius*(j===8?0:.47),u=x+l*cos(a),v=z+l*sin(a)
   const y=h*(j===8?.86:.58+.174*(j%4)/3)
   rod([x,h*(.247+.05*(j%4)),z],[u,y,v],trunk*.39,0x634c37)
   for(let m=0;m<4;m++){
    const angle=a+PI*m/4
    // The rotated sprite fits within the remaining measured radius.
    const height=Math.min(h*.435,radius*1.21,(h-y)*2)
    put(cards[(i+j)%4],mat,u,y,v,radius*.896,height,1,
     [0xacbd8c,0xd2d590,0xb7c79a,0xdee5b3][(i+j)%4],(m-1.5)*.325,angle)
   }
  }
 }
}
export function grounds(k){
 const {b,post,field,tile,tube,rod,label,section}=k
 field(0,-.025,-54,291,238,0x7f8d4d)
 field(-21,-.018,-36,35.9,16.5,0x979354)
 // Low block to the west of the front drive. The canteen is separate.
 b(-24.5,-.07,19.5,11,3.97,19,0xdbc1a0)
 b(-24.5,3.9,19.5,11.47,.187,19.5,0xc5b9a2)
 tile(0,-.16,-8.768,3.31,.16,22.236,0xb1aa98)
 tile(6.1,-.16,-4.6,8.84,.16,2.81,0xb1aa98)
 b(6.1,3.02,-4.6,9.11,.104,3.14,0x607783)
 for(let i=0;i<2;i++)for(let s of [-1,1])post(4.535+i*3.54,0,-4.6+s*1.321,.061,3.03,0xe8dec8)
 for(const s of [-1,1]){
  b(s*.931,3.144,-8.31,1.947,.096,17.78,0x4a667b,0,0,-s*.149)
  b(s*.931,3.094,-8.31,1.937,.04,17.78,0xe1dcca,0,0,-s*.149)
  b(s*1.859,2.922,-8.31,.105,.156,17.78,0x284959)
  for(const z of [-.4,-3.23,-6.04,-9.27,-12.77,-16.36]){
   const x=1.539*s
   post(x,.001,z,.072,3.046,0xe7dcc3)
   post(x,0,z,.082,.173,0x96816e)
   rod([x,2.62,z],[x*.64,3.031,z],.033,0x817c6e)
   b(0,2.916,z,3.33,.099,.081,0xb8ad9a)
  }
  for(const [u,v] of [[-.32,-3.17],[-6.02,-9.82],[-12.37,-16.31],...(s<0?[[-3.17,-6.02]]:[])]){
   const x=s*1.566
   b(x,0,(u+v)/2,.217,.144,u-v,0xa05739)
   rod([x,.859,u],[x,.859,v],.024,0x9e957e)
   for(let z=v;z<u;z+=.206)for(let j=0;j<2;j++)
    rod([x,.147,z],[x,.848,Math.min(u,z+(j?.354:-.354))],.008,0xa39e8d)
  }
 }
 for(const z of [-3.226,-9.26,-16.36])tube(0,2.84,z)
 b(-.17,3.292,-8.31,.454,.086,17.77,0x355a74)
 // No invented event banners or player names.
 label(.004,2.516,-16.33,2.66,.481,0,'The Wild Ones','#383839','#fbd459')
 label(1.489,2.197,-3.117,.993,.313,0,'Mess  →')
 label(-1.52,1.996,-9.143,1.338,.333,0,'Courtyard  →')
 porch(b)
 // The distant drive is visible through the colonnade. At the entrance
 // the camera switches to the campus itself, including the live street.
 const length=driveLength-2.35
 b(0,-.116,driveLength-length/2,6.2,.102,length,0xa39480)
 b(0,-.109,driveLength-length/2,4.6,.102,length,0x656363)
 b(0,-.109,driveLength,108,.108,8.2,0x77787a)
 for(const side of [-1,1]){
  b(3.78*side,-.08,18,.212,1.1,30,0xe6dac6)
  b(3.78*side,1.02,18,.256,.071,30,0xb5a690)
  b(3.68*side,-.065,driveLength-9,.48,1.785,.58,0xe6dac6)
 }
 section();canopy(k)
}
