import {previewDatabase} from './chat/db.mjs'
import {circles} from './chat/circles.js'
import assert from 'node:assert/strict'
const db=previewDatabase(),base='http://localhost',t=Date.now()
let now=t
async function api(data,expected=200,origin=base){
 const r=await circles(new Request(base+'/api/circles',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify(data)}),db,now)
 const body=await r.json()
 assert.equal(r.status,expected,JSON.stringify(body.error))
 return body
}
await api({op:'create',name:'Test'},403,'http://example.org')
await api({op:'create',name:'<Test>'},400)
const a=await api({op:'create',name:'A'},201)
const b=await api({op:'join',name:'B',code:a.code},201)
const c=await api({op:'create',name:'C'},201)
await api({op:'join',name:'a',code:a.code},409)
await api({op:'read',token:a.code},410)
await api({op:'end',token:b.token},403)
const read=({token})=>api({op:'read',token})
const m={op:'send',nonce:crypto.randomUUID(),token:b.token,message:'Check <b>text</b>',spot:'hostel2'}
await api({...m,spot:'javascript:void(0)'},400)
await api({...m,message:'a'.repeat(250)},400)
await api({...m,message:'a'.repeat(3000)},413)
await api(m)
await api(m)
await api({...m,nonce:crypto.randomUUID()},429)
let r=await read(a)
assert.equal(r.members.length,2);assert.equal(r.lines.length,1);assert.equal(r.lines[0].nickname,'B')
assert(!JSON.stringify(r).includes(b.token))
assert.equal((await read(c)).lines.length,0)
await api({op:'remove',token:c.token,id:r.lines[0].id})
assert.equal((await read(a)).lines.length,1)
await api({op:'remove',token:a.token,id:r.lines[0].id})
assert.equal((await read(a)).lines.length,0)
for(let i=0;i<6;i++)await api({op:'join',name:'Seat'+i,code:a.code},201)
await api({op:'join',name:'Extra',code:a.code},409)
for(let i=0;i<63;i++){now+=1200;await api({...m,nonce:crypto.randomUUID()})}
assert.equal((await read(a)).lines.length,60)
await api({op:'leave',token:b.token})
await api({op:'read',token:b.token},410)
await api({op:'end',token:a.token})
assert.equal(db.prepare('SELECT COUNT(*) n FROM circle_lines').bind().first().n,0)
await api({op:'read',token:a.token},410)
now=t+7200001
await api({op:'read',token:c.token},410)
await api({op:'join',name:'D',code:c.code},404)
assert.equal(db.prepare('SELECT COUNT(*) n FROM circle_members').bind().first().n,0)
console.log('Group chat · membership, isolation, limits, removal, retry, expiry and cascade passed')
