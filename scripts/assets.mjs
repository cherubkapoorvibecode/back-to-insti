// Update only after checking redistribution terms. Regeneration does not verify permission.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
const groups = {
  'campus.json':'Campus database', 'canopy.json':'Canopy estimates',
  'gate-support.json':'Canopy estimates', 'directory-data.json':'Directory',
  'sample-menu.json':'Sample dishes', 'sun.svg':'Original artwork', 'powai-dawn.svg':'Original artwork',
  'materials/powai.jpg':'Sentinel colour', 'materials/normal.webp':'Ground textures',
  'materials/surfaces.webp':'Ground textures', 'materials/leaf-atlas.webp':'Original artwork',
  'materials/placement-sources.json':'Landmark estimates',
  'materials/road-canopy.json':'Canopy estimates','materials/woodland.json':'Canopy estimates',
  'materials/canopy-receipt.json':'Canopy estimates',
  'vendor/three.core.min.js':'Three.js', 'vendor/three.module.min.js':'Three.js',
  'vendor/LICENSE':'Three.js'
}
for (const file of readdirSync('public/references',{recursive:true})) {
  if (file.endsWith('.jpg')) groups['references/'+file.replaceAll('\\','/')]='Game renders'
}
const result={}
for (const [file,group] of Object.entries(groups).sort(([a],[b])=>a<b?-1:1)) {
  const path='public/'+file
  assert(!/(?:main|hall)-photo\.jpg$/.test(file))
  const sha256=createHash('sha256').update(readFileSync(path)).digest('hex')
  result[path]={group,sha256}
}
writeFileSync('docs/assets.json',JSON.stringify(result,null,2)+'\n')
console.log('Recorded',Object.keys(result).length,'asset hashes. Review the diff before committing.')
