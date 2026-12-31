import {PI} from './geo.js'
import {dining} from './h2-layout.js'

const steel=0xa6a7a3,black=0x292c2d,ivory=0xf2dfbd
// Approximate seating, independently drawn inside the front east block.
// A tray is a prop, not a representation of the current menu.
export function mess(k){
 const {b,tile,tube,post,rod,section,shade,label}=k
 section()
 tile(32.25,-.18,10.5,43.5,.18,35.8,0xb9ae99)
 b(32.25,4.09,10.5,43.8,.24,36.3,ivory)
 b(32.25,4.33,-7.22,43.63,.31,.221,0xc6ac8a)
 b(32.25,0,28.21,43.5,4.17,.251,ivory)
 b(53.87,0,10.46,.24,4.16,35.96,ivory)
 for(const x of [10.61,42.55]){
  const entry=x<20
  if(entry){
   b(x,0,-6.706,.21,4.12,1.44,ivory)
   b(x,2.87,-4.64,.21,1.24,2.76,ivory)
   label(x-.121,3.34,-4.59,2.19,.517,-PI/2,'H2 mess')
  }
  b(x,0,12.475,.207,4.12,31.57,ivory)
  tile(x,0,12.475,.251,1.28,31.57,0xaea392)
  for(let i=0;i<7;i++){
   const z=-.87+i*4.477
   b(x,1.301,z,.291,1.92,3.16,0x495256)
   for(let j=-5;j<=5;j++)b(x,1.279,z+j*.286,.334,1.99,.032,black)
   b(x,1.246,z,.462,.079,3.507,steel)
   if(entry)b(x-.216,3.186,z,.732,.107,3.76,0xcdba9c)
  }
 }
 // Keep the courtyard-facing windows open between the iron grilles.
 for(let j=0;j<10;j++){
  const x=12.675+j*4.35
  b(x,.001,-7.286,4.35,1.128,.221,ivory)
  tile(x,.001,-7.143,4.35,1.126,.093,0xb4a591)
  b(x,3.129,-7.286,4.35,.986,.221,ivory)
  for(const s of [-1,1])b(x+s*1.938,1.118,-7.286,.474,2.04,.221,ivory)
  for(let i=-7;i<=7;i++)b(x+i*.23,1.08,-7.28,.032,2.072,.044,black)
  for(let i=0;i<5;i++)b(x,1.263+i*.39,-7.28,3.47,.042,.042,black)
  b(x,3.127,-7.504,3.84,.113,.864,0xb99f80)
  b(x,1.089,-7.268,3.517,.067,.561,0x786c5e)
 }
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const x=17.3+8.4*i,z=-.2+8.8*j
  b(x,0,z,.489,4.18,.489,ivory)
  tile(x,0,z,.53,1.368,.53,0xb1a492)
  b(x,1.368,z,.551,.076,.551,0x645e56)
  shade(x,0,z,2.38,2.38)
  for(const s of [-1,1]){
   post(x,3.312,z+2.168*s,.014,.82,black)
   tube(x,3.243,z+2.168*s,1.59)
  }
 }
 for(const z of [-.2,8.6,17.4]){
  b(26.66,3.758,z,31.91,.34,.484,ivory)
  for(const x of dining.aisles){
   for(const dx of [-.491,.491])post(x+dx,3.436,z,.011,.421,black)
   tube(x,3.348,z,1.42)
  }
 }
 for(const x of [14.7,21.8,28.9,36]){
  b(x,.001,25.12,6.99,.916,.894,0x939489)
  b(x,.919,25.12,7.04,.063,1.024,steel)
  for(let j=0;j<6;j++){
   post(x-2.61+j, .984,25.073,.23,.251,steel)
   post(x-2.61+j,1.232,25.073,.233,.042,0xc7c8ba)
  }
 }
 function tray(x,z,s){
  post(x,.807,z,.192,.018,0x979d9a);post(x,.824,z,.179,.009,0xc7c9bc)
  shade(x,.805,z,.594,.673)
  // Stacked flatbread, two katoris, a steel tumbler and a spoon.
  for(let layer=0;layer<3;layer++){
   const offset=.009*(layer-1)
   post(x+offset,.834+layer*.006,z-offset,.109,.0055,layer%2?0xb67c41:0xe2af65)
  }
  if(x<16&&z<1){
   for(let j=1;j<22;j++){
    const a=j*2.4,r=.088*Math.sqrt(j/21)
    post(x+.008+r*Math.sin(a),.852,z-.009+r*Math.cos(a),.004+.003*(j%3),.001,0xb3793d)
   }
  }
  rod([x+.125*s,.835,z-.092],[x+.125*s,.835,z+.102],.006,0x858584)
  k.softBox(x+.125*s,.832,z+.108,.036,.008,.058,0xa09d96)
  for(const j of [-1,1]){
   post(x-.059*s,.807,z+j*.248,.081,.074,steel)
   post(x-.059*s,.881,z+j*.248,.073,.002,j>0?0x944c1f:0xe7ad3f)
  }
  post(x-.31*s,.807,z+.229,.046,.146,steel)
  post(x-.31*s,.951,z+.229,.039,.003,0x555350)
 }
 for(let j=0;j<3;j++){
  section()
  const z=-.2+8.8*j
  for(let i=0;i<6;i++){
   const x=15.32+8.4*Math.floor(i/2)+3.96*(i%2)
   b(x,.743,z,1.224,.061,5.867,0xeae9db)
   b(x,.683,z,1.106,.06,5.795,black)
   shade(x,0,z,3.51,7.195)
   for(const s of [-1,1]){
    for(const dz of [-2.71,0,2.71])b(x+s*.517,0,z+dz,.057,.74,.057,black)
    for(let t=0;t<6;t++){
     const a=x+s*.917,v=z+(t-2.5)*.929
     b(a,.426,v,.399,.047,.43,black)
     b(a+s*.194,.689,v,.042,.162,.435,black)
     for(const dz of [-.185,.185]){
      rod([a-s*.159,.002,v+dz],[a+s*.201,.79,v+dz],.019,black)
      rod([a+s*.16,.002,v+dz],[a-s*.158,.449,v+dz],.019,black)
     }
     if((j+i+t+(s>0?0:2))%5===0||(!i&&!j&&t===2))tray(x+s*.286,v,s)
    }
   }
  }
 }
}
