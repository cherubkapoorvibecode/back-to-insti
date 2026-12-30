// Dependency-free checks for the source edition. Run from the project root.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, lstatSync, existsSync } from 'node:fs'
import { dirname, posix } from 'node:path'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'
import { journey } from '../public/day.js'

const text = name => readFileSync(name,'utf8')
const json = name => JSON.parse(text(name))
const sha = name => createHash('sha256').update(readFileSync(name)).digest('hex')
function files(dir) {
  return readdirSync(dir).flatMap(n=>{
    const path=dir+'/'+n,stat=lstatSync(path)
    assert(!stat.isSymbolicLink(),'Linked path '+path)
    return stat.isDirectory()?files(path):[path]
  })
}
for (const file of ['normal.webp','surfaces.webp','leaf-atlas.webp']) assert(existsSync('public/materials/'+file),file)
const paths = [...files('public'),...files('scripts')]
const assets = new Set(paths)
const forbidden = /(?:^|\/)(?:\.|node_modules\/|uploads\/|inbox\/|menu-facts\.json|(?:main|hall)-photo\.jpg)|\.(?:m4a|mp3|wav|mov|mp4|db|sqlite|pem|key|zip|bin|log|csv)$/i
for (const path of paths) {
  assert(!forbidden.test(path),'Review sensitive file '+path)
  if (path.startsWith('public/')) assert(/(?:^public\/vendor\/LICENSE$|\.(?:html|css|js|json|jpg|svg|webp)$)/.test(path),path)
  if (path.endsWith('.json')) json(path)
  if (/\.[cm]?js$/.test(path)) {
    const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'})
    assert.equal(result.status,0,result.stderr)
  }
  if (!path.startsWith('public/') || !/\.(?:js|html|css|json|svg)$/.test(path)) continue
  const data=text(path)
  assert(!/\/api\/feedback|\/inbox\b|powai\.m4a|menu-facts\.json|\/Users\/|-----BEGIN [\w ]*PRIVATE KEY-----|appgprj_[a-z\d]+/i.test(data),path)
  if (path.startsWith('public/vendor/')) continue
  assert(!/(?:fetch|loadAsync)\(\s*['"]https?:|<(?:img|script|audio)\b[^>]*src=["']https?:/i.test(data),path)
  const pattern=path.endsWith('.html') ? /\b(?:href|src)="([^"]+)"/g : /(?:from\s*|import\(|fetch\(|loadAsync\()\s*['"](\.[^'"]+)['"]/g
  for (const [,href] of data.matchAll(pattern)) {
    if (/^https?:\/\//.test(href)) continue
    const local=href.split(/[?#]/)[0]
    if (!local || (path.endsWith('.js') && local.endsWith('/'))) continue
    const file=posix.join(dirname(path),local.endsWith('/')?local+'index.html':local)
    assert(assets.has(file),path+' missing '+file)
  }
}
const map=json('public/campus.json')
assert.equal(map.h.length,map.nx*map.nz)
assert(map.h.every(Number.isFinite))
assert(map.b.length && map.r.length)
const sightings=json('public/canopy.json')
const canopy=json('public/materials/road-canopy.json')
assert(canopy.length && sightings.length)
assert.equal(sha('public/materials/powai.jpg'),json('public/materials/canopy-receipt.json').references[2].sha256)
const dir=json('public/directory-data.json')
const {menus}=json('public/sample-menu.json')
for (const [id,rows] of Object.entries(menus)) {
  assert.equal(dir.find(p=>p.id===id)?.entries,rows.length,id)
  assert(rows.every(row=>row.length===4 && row[2].trim() && row[3]===''))
}
assert(dir.find(p=>p.id==='h2').items.includes('Paneer Tagda Frankie'))
assert.equal(new Set(journey.map(q=>q.id)).size,8)
for(const {pic} of journey) assert(assets.has('public/references/walk-'+pic+'.jpg'),pic)
assert.match(text('public/vendor/LICENSE'),/three.js authors/i)
assert.match(text('public/index.html'),/OpenStreetMap contributors/)
assert.match(text('public/index.html'),/Contains modified Copernicus Sentinel data 2026/)
for (const p of ['.openai','worker','drizzle','.env','dist']) assert(!existsSync(p),'Keep '+p+' outside this source tree')
for (const p of ['README.md','CONTRIBUTING.md','SECURITY.md','LICENSE','THIRD_PARTY.md']) assert(existsSync(p),p)
const manifest = json('docs/assets.json')
const reviewed = paths.filter(p=>/^public\/(?:vendor\/|.*\.(?:webp|jpg|svg|json)$)/.test(p))
assert.deepEqual(Object.keys(manifest).sort(),reviewed.sort(),'Check docs/assets.json for new or removed assets')
for (const [path,{sha256,group}] of Object.entries(manifest)) {
  assert(group && text('THIRD_PARTY.md').includes(group),'Missing source group for '+path)
  assert.equal(sha(path),sha256,'Recheck provenance and update asset digest for '+path)
}
console.log('Passed module, data, asset and link checks.',map.b.length,'building records,',canopy.length,'road branches,',reviewed.length,'reviewed files.')
