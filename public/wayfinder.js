// Diagram of reachable space in the model. It uses the walk patches, never
// the separate north-up OpenStreetMap silhouette on the source card.
export function wayfinder(world,session,open){
 const button=document.createElement('button')
 button.className='insideMap';button.setAttribute('aria-label','Open guide and choose a destination')
 button.setAttribute('aria-haspopup','dialog');button.onclick=()=>open.click()
 const icon=document.createElement('canvas'),ink=icon.getContext('2d')
 const base=document.createElement('canvas'),g=base.getContext('2d')
 icon.width=base.width=240;icon.height=base.height=203
 icon.setAttribute('aria-hidden','true')
 const label=document.createElement('span')
 button.append(icon,label);session.append(button)
 const get=(k,f)=>f(...world.surfaces.map(p=>p[k]))
 const l=get('l',Math.min),r=get('r',Math.max),n=get('n',Math.min),s=get('s',Math.max)
 const m=Math.min(212/(r-l),177/(s-n)),U=x=>120+(x-(l+r)/2)*m,V=z=>101+(z-(s+n)/2)*m
 let level=null,last=''
 function draw(x,z,yaw,patch,path){
  const floor=patch.floor
  if(level!==floor){
   level=floor;last='';g.clearRect(0,0,240,203)
   for(const p of world.surfaces){
    if(floor!==p.floor)continue
    g.fillStyle=p.bay?'#ffce64':p.name==='Courtyard'?'#76ac83':p.name==='Stairs'?'#ff9167':'#efe9d6'
    g.fillRect(U(p.l),V(p.n),Math.max(3,U(p.r)-U(p.l)+.6),Math.max(2,V(p.s)-V(p.n)+.6))
   }
   label.textContent='You are here'
  }
  const token=[Math.round(x*4),Math.round(z*4),Math.round(yaw*30),path.length].join()
  if(last===token)return
  last=token
  ink.clearRect(0,0,240,203);ink.drawImage(base,0,0)
  if(path.length){
   ink.beginPath();ink.moveTo(U(x),V(z))
   for(const [a,b] of path)ink.lineTo(U(a),V(b))
   ink.strokeStyle='#b45423';ink.lineWidth=4;ink.stroke()
  }
  ink.save();ink.translate(U(x),V(z));ink.rotate(yaw)
  ink.beginPath();ink.moveTo(0,-14);ink.lineTo(10,10);ink.lineTo(0,6);ink.lineTo(-10,10);ink.closePath()
  ink.strokeStyle='#123832';ink.lineWidth=5;ink.stroke();ink.fillStyle='#ffd276';ink.fill();ink.restore()
 }
 return {draw,destroy(){button.remove()}}
}
