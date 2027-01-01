// Pass the original local one-metre canopy grid as the first argument.
// Check the entire crown, including cells touched only at the edges.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const data=name=>JSON.parse(readFileSync(new URL('../public/materials/'+name+'.json',import.meta.url),'utf8'))
assert(process.argv[2],'Supply the original cover.npy path')
const file=readFileSync(process.argv[2])
const receipt=data('canopy-receipt').references[0]
assert.equal(createHash('sha256').update(file).digest('hex'),receipt.gridSHA256)
const H=file.subarray(10+file.readUInt16LE(8))
assert.equal(H.length,2050*2130)
const height=(x,z)=>H[(z+1100)*2130+x+1450]
for(const id of ['sac-left','sac-right','oat']){
 const points=data('woodland').photos.filter(q=>q[4]===id)
 assert.equal(points.length,1)
 const [[x,z,h,r,,measured]]=points
 assert.equal(height(x,z),measured)
 assert(h<=measured)
 let tested=0
 const edge=Math.ceil(r)+1
 for(let i=-edge;i<=edge;i++)for(let j=-edge;j<=edge;j++){
  if(Math.hypot(Math.max(0,Math.abs(i)-.5),Math.max(0,Math.abs(j)-.5))>r)continue
  assert(height(x+i,z+j)>0,'Unsupported '+id+' at '+[x+i,z+j])
  tested++
 }
 assert(tested>0)
 console.log(id,tested,'occupied cells, centre',measured,'m')
}
