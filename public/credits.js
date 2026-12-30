const $=s=>document.querySelector(s)
export function credits(stop){
 const dialog=$('#credits'),input=$('#audioFile'),player=$('#player'),title=$('#songTitle')
 const initial=title.textContent,button=$('#music')
 let current=null
 player.volume=.42
 function state(){
  const playing=!player.paused
  button.classList.toggle('listening',playing)
  const label=!current?'Choose local music':playing?'Pause music':'Play music'
  button.setAttribute('aria-label',label);button.title=label
  button.querySelector('use').setAttribute('href',playing?'#speaker':'#muted')
 }
 async function play(){
  try{await player.play()}catch{if(current&&player.error)title.textContent='Could not play that file. Choose another.'}
  state()
 }
 button.onclick=()=>{
  if(!current)open()
  else if(player.paused)play()
  else player.pause()
 }
 player.onplay=player.onpause=state
 function open(){
  stop()
  for(const id of ['#guide','#things'])if($(id).open)$(id).close()
  dialog.showModal();dialog.scrollTop=0
 }
 $('#showCredits').onclick=$('#guideCredits').onclick=open
 dialog.querySelector('.close').onclick=()=>dialog.close()
 $('#loadTrack').onclick=()=>input.click()
 function select(file){
  player.pause();player.removeAttribute('src');player.load()
  if(current)URL.revokeObjectURL(current)
  current=file?URL.createObjectURL(file):null
  title.textContent=file?file.name:initial
  $('#clearTrack').hidden=!file;input.value=''
  if(current){player.src=current;play()}
  state()
 }
 $('#clearTrack').onclick=()=>select(null)
 input.onchange=()=>{const file=input.files?.[0];if(file)select(file)}
 state()
 return dialog
}
