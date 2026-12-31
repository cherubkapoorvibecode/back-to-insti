// Local development only. Serve public files and an optional, ephemeral group chat.
import { isBuiltin } from 'node:module'
import { circles } from './chat/circles.js'
import { createServer } from 'node:http'
import { lstat, readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../public/', import.meta.url))
const port = Number(process.env.PORT || 4196)
const db = isBuiltin('node:sqlite') ? (await import('./chat/db.mjs')).previewDatabase() : null
if (!db) console.warn('Group chat requires Node with built-in SQLite. Solo play is available.')
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml'
}

if ((await lstat(root.slice(0,-1))).isSymbolicLink()) throw Error('Refusing a linked public directory')
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const fail = code => res.writeHead(code).end()
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return fail(403)
  if (req.url === '/api/circles') {
    if (req.method !== 'POST') return fail(405)
    const origin = 'http://' + req.headers.host
    if (req.headers.origin !== origin) return fail(403)
    if (!db) return res.writeHead(503, {'Content-Type':'application/json'}).end(JSON.stringify({error:'Local group chat needs Node with built-in SQLite. Try Node 24 or newer.'}))
    try {
      const request = new Request(origin + req.url, {
        method: 'POST', headers: {origin, 'content-type':req.headers['content-type'] || ''},
        body:req, duplex:'half'
      })
      const reply = await circles(request, db)
      return res.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text())
    } catch { return fail(500) }
  }
  if (!['GET', 'HEAD'].includes(req.method)) return fail(405)
  try {
    const path = decodeURIComponent(req.url.split('?')[0])
    const parts = (path === '/' ? '/index.html' : path).split('/').slice(1)
    let file = root
    for (const part of parts) {
      if (!/^[a-z0-9_-][a-z0-9._-]*$/i.test(part)) return fail(404)
      file = join(file, part)
      if ((await lstat(file)).isSymbolicLink()) return fail(404)
    }
    if (!(await lstat(file)).isFile()) return fail(404)
    const data = await readFile(file)
    res.writeHead(200, {'Content-Type': mime[extname(file)] || 'text/plain', 'Content-Length':data.length})
    res.end(req.method === 'HEAD' ? undefined : data)
  } catch { fail(404) }
}).listen(port, '127.0.0.1', () => console.log('Open http://127.0.0.1:' + port + '/'))
