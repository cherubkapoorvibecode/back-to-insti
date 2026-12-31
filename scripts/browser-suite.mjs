import { spawnSync } from 'node:child_process'
import { readdirSync } from 'node:fs'
import assert from 'node:assert/strict'

const base = 'http://127.0.0.1:' + Number(process.env.PORT || 4196) + '/'
const res = await fetch(base,{redirect:'error'})
assert.ok(res.ok && (await res.text()).includes('Download note'), 'Start the source edition with npm start on the chosen port')
const tests = readdirSync('scripts').filter(n=>/^test-.*\.cjs$/.test(n)).sort()
for (const test of tests) {
  console.log('Running',test)
  const result = spawnSync(process.execPath,['scripts/'+test],{
    stdio:'inherit',env:{...process.env,BASE:base}
  })
  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status || 1)
}
console.log('Passed all',tests.length,'Chrome suites')
