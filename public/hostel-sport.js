// HAC confirms amenity names, not their coordinates. These illustrative
// practice sections adjoin the common space, with no new campus pins.
import {PI} from './geo.js'
export function training(k,h,z){
 if(!h.training)return
 const {b,tile,tube,label,rod,post,softBox,shade}=k
 const squash=h.id===7,high=squash?5.97:3.39
 const x=-17.56,light=0xe5e2cc,iron=0x364445,mark=0xb54029,bar=0x909a97
 tile(x,-.19,z-5.7,7.12,.19,11.49,squash?0xcf9e66:0x626860)
 b(x,high,z-5.71,7.33,.22,11.74,light)
 b(x,0,z,7.12,high,.22,light)
 b(x,0,z-11.43,7.17,high,.18,light)
 if(h.id===13)h13Practice(k,z)
 else b(x-3.56,0,z-5.7,.21,high,11.6,light)
 for(const v of [2,5.7,9.4])tube(x,high-.18,z-v,2.62)
 // Align the opening with the cross aisle in the common room.
 b(-14,0,z-.44,.18,high,.88,light)
 b(-14,0,z-6.93,.18,high,9.05,light)
 b(-14,2.4,z-1.63,.18,high-2.4,1.59,light)
 label(-13.88,2.79,z-1.69,1.48,.36,PI/2,h.training)
 if(squash){
  for(const s of [-1,1]){
   const X=x+s*3.2
   b(X,.01,z-6.26,.054,.014,9.75,mark)
   b(x+2.4*s,.01,z-5.13,1.61,.014,.058,mark)
   b(x+1.61*s,.01,z-5.89,.054,.014,1.55,mark)
   rod([x+3.426*s,4.54,z-11.2],[x+3.426*s,2.13,z-1.39],.03,mark)
  }
  b(x,.01,z-6.68,6.44,.014,.056,mark)
  b(x,.01,z-4.05,.054,.014,5.32,mark)
  b(x,0,z-11.28,6.94,.48,.065,bar)
  for(const y of [.48,1.78,4.54])b(x,y,z-11.21,6.94,.05,.053,mark)
  return
 }
 for(let j=0;j<4;j++){
  b(x-3.416,1.22,z-3.62-j*1.97,.065,1.47,1.86,0x9dadae)
  b(x-3.37,1.98,z-3.62-j*1.97,.091,.064,1.91,iron)
 }
 // Bench, racks and free weights are a representative equipment set.
 const flip=h.id%2?1:-1
 const X=x+flip*1.72,V=z-8.26
 shade(X,0,V,3.04,3.31)
 b(X,.005,V,2.87,.04,3.41,iron)
 for(const s of [-1,1]){
  b(X+s*.68,.04,V-.6,.085,1.76,.088,bar)
  b(X+s*.68,.04,V-.6,.142,.16,1.27,bar)
  b(X,.05,V+.64*s,.13,.41,.16,bar)
  for(let i=0;i<3;i++)rod([X+s*(.82+i*.09),1.33,V-.53],[X+s*(.91+i*.09),1.33,V-.53],.218-i*.026,[mark,iron,0x1c4378][i])
 }
 rod([X-1.21,1.33,V-.53],[X+1.21,1.33,V-.53],.027,bar)
 softBox(X,.45,V,.42,.091,1.66,h.trim)
 const u=x-flip*2.59
 for(const y of [.49,.94]){
  b(u,y,z-6.31,.56,.073,3.29,iron)
  for(let i=0;i<6;i++){
   const v=z-5-i*.52
   rod([u-.21,y+.17,v],[u+.21,y+.17,v],.031,bar)
   for(const s of [-1,1])rod([u+.124*s,y+.17,v],[u+.22*s,y+.17,v],.101+i*.01,0x232a2d)
  }
 }
 for(const v of [z-4.87,z-7.81])b(u,0,v,.09,.93,.086,iron)
 label(x,2.41,z-11.3,3,.46,0,h.code+' · Gym')
}

// H13's 2021–22 report records the pool room and calisthenics setup.
// A single illustrative table and a bar group, not a current room count.
function panel(k,x,z){
 k.b(x,0,z-7,.16,3.4,8.8,0xe8dfc6)
 k.b(x,0,z-.43,.16,3.4,.86,0xe8dfc6)
 k.b(x,2.47,z-1.73,.16,.93,1.74,0xe8dfc6)
}
export function h13Practice(k,z){
 const {b,tile,rod,post,shade,label,tube}=k,x=-24.67,v=z-6
 panel(k,-21.12,z);panel(k,-28.22,z)
 tile(x,-.19,z-5.72,7.1,.19,11.52,0xb8aa91)
 for(const u of [0,-11.43])b(x,0,z+u,7.1,3.4,.21,0xe4e0cc)
 b(x,3.39,z-5.71,7.32,.16,11.74,0xd6d2c9)
 label(-21.01,2.81,z-1.71,1.7,.34,PI/2,'Pool room')
 label(-28.12,2.81,z-1.71,1.71,.34,PI/2,'Open gym')
 tube(x,3.18,v,2.63)
 shade(x,0,v,4.57,3.33)
 b(x,.56,v,2.87,.24,1.63,0x693f2e)
 b(x,.79,v,2.54,.043,1.27,0x236853)
 for(const i of [-1,1])for(const j of [-1,1]){
  b(x+i*1.04,0,v+j*.56,.16,.61,.16,0x674533)
  post(x+i*1.27,.82,v+j*.635,.067,.027,0x262424)
 }
 for(let i=0;i<5;i++)for(let j=0;j<=i;j++)post(x+.32+i*.057,.84,v+.062*(j-i*.5),.032,.053,i%2?0xf2c24a:0xab4435)
 post(x-.63,.84,v-.037,.032,.056,0xf2ead2)
 rod([x-1.18,.842,v-.36],[x+.27,.842,v-.49],.017,0xb4815f)
 tile(-32,-.19,v+.45,7.5,.19,11.23,0x878d7b)
 for(const u of [-34,-31.73,-29.46])post(u,0,v-2,.067,2.49,0x37535a)
 for(const u of [-34,-31.73])rod([u,2.38,v-2],[u+2.27,2.38,v-2],.035,0xdaaa43)
 for(const u of [-34,-33.37]){
  for(const j of [-1.1,1.1])post(u,0,v+1.25+j,.042,1.27,0x37535a)
  rod([u,1.27,v+.15],[u,1.27,v+2.35],.038,0xdaaa43)
 }
}
