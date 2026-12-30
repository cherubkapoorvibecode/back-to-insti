// This edition only exports a local note. Encode pixels only, with
// normalized orientation and no original filename, GPS or camera metadata.
const $=s=>document.querySelector(s)
export const placeKey=q=>q.id||q.name
async function preparePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('Choose a JPG, PNG or WebP picture.')
 if(!file.size||file.size>12*1024*1024)throw Error('Choose a picture under 12 MB.')
 const image=new Image(),url=URL.createObjectURL(file)
 try{
  image.src=url
  try{await image.decode()}catch{throw Error('Couldn’t read this picture. Choose another one.')}
  const w=image.naturalWidth,h=image.naturalHeight,canvas=document.createElement('canvas')
  if(!w||!h||w*h>50000000)throw Error('Choose a smaller picture.')
  for(const [edge,quality] of [[1440,.84],[1200,.77],[960,.71],[720,.64]]){
   const scale=Math.min(1,edge/Math.max(w,h))
   canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale))
   const ctx=canvas.getContext('2d',{alpha:false})
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(image,0,0,canvas.width,canvas.height)
   const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality))
   if(jpg?.type==='image/jpeg'&&jpg.size<=450*1024)return jpg
  }
  throw Error('This picture is too large. Please choose another one.')
 }finally{URL.revokeObjectURL(url)}
}
export function feedback(places,context,stop){
 const dialog=$('#feedback'),form=$('#correction'),where=$('#reportPlace'),note=$('#correctionNote')
 const message=$('#reportStatus'),send=$('#sendReport'),thanks=$('#thanks')
 const photo=$('#reportPhoto'),add=$('#addPhoto'),clear=$('#removePhoto'),preview=$('#photoPreview'),info=$('#photoInfo')
 let snap,pending=false,blob=null,revision=0,preparing=false
 const label='Download note'
 function controls(){
  send.disabled=pending||preparing
  send.textContent=pending?'Preparing…':label
  for(const el of form.elements)if(el!==send)el.disabled=pending
  dialog.querySelector('.close').disabled=pending
 }
 function discard(){
  revision++;preparing=false;blob=null;photo.value=''
  if(preview.src)URL.revokeObjectURL(preview.src)
  preview.removeAttribute('src');preview.hidden=true;clear.hidden=true
  add.querySelector('span').textContent='Add a picture'
  info.textContent='Optional · JPG, PNG or WebP up to 12 MB'
  controls()
 }
 add.onclick=()=>photo.click()
 clear.onclick=()=>{discard();message.textContent='';add.focus()}
 photo.onchange=async()=>{
  const file=photo.files?.[0]
  if(!file)return
  discard()
  const token=revision
  preparing=true;controls();info.textContent='Preparing picture…';clear.hidden=false
  message.textContent=''
  try{
   const encoded=await preparePhoto(file)
   if(revision!==token)return
   blob=encoded;preview.src=URL.createObjectURL(blob);preview.hidden=false
   add.querySelector('span').textContent='Replace picture'
   info.textContent='Ready · '+Math.ceil(blob.size/1024)+' KB · Location metadata removed'
  }catch(error){
   if(revision!==token)return
   discard();message.textContent=error.message
  }finally{
   if(revision===token){preparing=false;controls()}
  }
 }
 for(const q of [...places].sort((a,b)=>a.name.localeCompare(b.name,'en')))where.add(new Option(q.name,placeKey(q)))
 where.add(new Option('Somewhere else on campus','other'))
 function open(){
  if(pending)return
  stop();snap=context()
  where.value=placeKey(snap.q)
  if(!where.value)where.value='other'
  message.textContent='';thanks.hidden=true;form.hidden=false
  controls()
  $('#reportPrivacy').textContent='This saves a JSON file on your device, including the picture if added. Nothing is sent. Review it for private details before sharing.'
  dialog.showModal();dialog.scrollTop=0
 }
 for(const b of document.querySelectorAll('[data-report]'))b.onclick=open
 function close(){if(!pending)dialog.close()}
 dialog.querySelector('.close').onclick=$('#backToGame').onclick=close
 dialog.oncancel=e=>{if(pending)e.preventDefault()}
 dialog.addEventListener('close',()=>{discard();form.reset()})
 form.onsubmit=async e=>{
  e.preventDefault()
  if(pending||preparing)return
  const text=note.value.trim()
  if(text.length<4){message.textContent='Add a few words about what you noticed.';note.focus();return}
  const same=where.value===placeKey(snap.q)
  const chosen=places.find(q=>placeKey(q)===where.value)
  const payload={place:chosen?.name||'Somewhere else on campus',key:where.value,
   activity:same?snap.activity:'',category:form.elements.problem.value,note:text,
   x:same?Math.round(snap.x):null,z:same?Math.round(snap.z):null}
  pending=true;message.textContent='';controls()
  try{
   if(blob)payload.picture=await new Promise((resolve,reject)=>{
    const reader=new FileReader()
    reader.onload=()=>resolve(reader.result)
    reader.onerror=()=>reject(reader.error)
    reader.readAsDataURL(blob)
   })
   const file=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'})
   const a=document.createElement('a')
   a.href=URL.createObjectURL(file)
   a.download='campus-note.json'
   document.body.append(a);a.click();a.remove()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   form.hidden=true;thanks.hidden=false
   $('#reportSummary').textContent='Download requested. Nothing was sent to the creator.'
   form.reset();discard();$('#backToGame').focus()
  }catch{
   if(!message.textContent)message.textContent='Could not prepare the file. Your note is still here. Try again.'
  }finally{pending=false;controls()}
 }
 return dialog
}
