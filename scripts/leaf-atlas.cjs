// Rebuild the illustration atlas with the existing Playwright / Chrome.
// All shapes are botanical approximations. No camera or game screenshots are textures.
const {chromium}=require('playwright'),fs=require('node:fs')
async function bake(){
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await b.newPage()
 const data=await p.evaluate(()=>{
  const cn=document.createElement('canvas');cn.width=2048;cn.height=1024
  const g=cn.getContext('2d')
  let seed=891232
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const {sin,cos,PI,floor,round,sqrt}=Math
  const u=(lo,hi)=>lo+rand()*(hi-lo),tau=2*PI
  function twig(x,y,X,Y,s,col){
   g.strokeStyle=col;g.lineWidth=s;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  function leaf(x,y,L,W,a,tone,style){
   const c=cos(a),s=sin(a),m=style===0?.72:style===1?.93:.81
   const R=(style===2?.76:.64)*tone+u(-8,8),B=tone*(style===0?.45:style===1?.36:.31)+u(-6,7)
   g.fillStyle='rgb('+round(R)+','+round(tone)+','+round(B)+')'
   g.beginPath()
   g.moveTo(x,y)
   g.bezierCurveTo(x+L*.18*c+W*s,y+L*.18*s-W*c,x+L*.64*c+W*s*m,y+L*.64*s-W*c*m,x+L*c,y+L*s)
   g.bezierCurveTo(x+L*.63*c-W*s*m,y+L*.63*s+W*c*m,x+L*.25*c-W*s,y+L*.25*s+W*c,x,y)
   g.fill()
   if(L>11){twig(x,y,x+L*.81*c,y+L*.81*s,.65,'rgba(222,235,150,.29)')}
  }
  function spray(x,y,a,size,style,shade){
   const reach=size*u(.71,1.1),dy=u(3,11),n=style===1?11:8
   const point=t=>[x+reach*t*cos(a),y+reach*t*sin(a)+dy*t*t]
   let prev=[x,y]
   for(let i=0;i<=n;i++){
    const t=i/n,[A,B]=point(t)
    twig(...prev,A,B,1.47-.92*t,'#524935')
    prev=[A,B]
    const L=(style===1?.37:.49)*size*(1.15-t*.49)*u(.65,1.29)
    for(const k of [1,-1])leaf(A,B,L,L*(style===2?.40:style===1?.225:.32),a+k*(.41+.56*(1-t)+u(-.18,.42))+.3*t,shade+u(-22,20)+10*t,style)
   }
  }
  // Each card silhouette is made of a hierarchy of stems, sprays and paired leaflets.
  function clump(x,y,r,style,level,thin){
   const count=thin?10:21
   for(let j=0;j<count;j++){
    const a=u(0,tau),d=sqrt(rand())*r
    const X=x+cos(a)*d,Y=y+sin(a)*d*.77
    const sun=level+11-33*sin(a)-12*rand()+(x-X)*.2
    twig(x,y+4,X,Y,u(.9,1.6),'#413f2a')
    spray(X,Y,a+u(-.68,.68),u(12,21)*(thin?1.35:1),style,sun)
   }
  }
  for(let id=0;id<8;id++){
   g.save();g.translate((id%4)*512,(id>>2)*512)
   g.beginPath();g.rect(4,4,504,504);g.clip()
   const style=id%3
   if(id<4){
    const n=id===1?72:95
    for(let i=0;i<n;i++){
     const a=i*2.39996,d=sqrt(rand())*u(146,193)
     const x=256+cos(a)*d,y=245+sin(a)*d*(id===3?.78:1)+u(-13,13)
     let level=56+45*i/n+u(-19,24)+(250-y)*.131
     clump(x,y,u(21,45),style,level,i>83)
    }
    for(let i=0;i<22;i++){
     const a=i*2.39996,d=u(140,195),x=256+cos(a)*d,y=240+sin(a)*d*(id===3?.8:1)
     clump(x,y,u(18,37),style,111+u(-18,32)-sin(a)*23,true)
    }
   }else if(id<6){
    for(let j=0;j<10;j++){
     const x=250+u(-140,140),y=u(65,320)
     let last=[250,448]
     for(let k=1;k<=6;k++){
      let t=k/6,X=250+(x-250)*t+u(-19,19),Y=448+(y-448)*t
      twig(...last,X,Y,6-5*t,'#49442e');last=[X,Y]
      if(k>1)clump(X,Y,u(22,50),style,u(65,120)+32*t,k%3)
     }
    }
   }else if(id===6){
    for(let y=0;y<512;y++){
     let l=82+16*sin(y*.072)+10*cos(y*.022)
     g.fillStyle='rgb('+l+','+l*.86+','+l*.72+')';g.fillRect(0,y,512,1)
    }
    for(let i=0;i<7900;i++){
     let x=u(0,512),y=u(0,512),d=u(1,58)
     twig(x,y,x+u(-5,5),y+d,u(1,9),rand()<.55?'#261f1b35':'#e2d4ae1f')
    }
   }else{
    for(let i=0;i<186;i++){
     let x=u(96,412),y=u(43,464),dx=u(-55,55)
     twig(x,510,x+dx,y,u(2,5),'#4e492a')
     for(let j=1;j<9;j++){
      let t=j/8,X=x+dx*t,Y=512+(y-512)*t
      leaf(X,Y,u(31,86),u(12,25),-1.5+(j%2?1:-1)*u(.32,2.1),u(43,118)+t*38,1)
     }
    }
   }
   g.restore()
  }
  return cn.toDataURL('image/webp',.93).split(',')[1]
 })
 fs.writeFileSync('public/materials/leaf-atlas.webp',Buffer.from(data,'base64'))
 }finally{await b.close()}
}
bake().catch(e=>{console.error(e);process.exitCode=1})
