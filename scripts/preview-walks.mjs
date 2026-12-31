// Local development only. This server has no credentials, writes or directory listings.
import { createServer } from 'node:http'
import { lstat, readFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../public/', import.meta.url))
const port = Number(process.env.PORT || 4277)
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.m4a':'audio/mp4','.jpg':'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml'
}

if ((await lstat(root.slice(0,-1))).isSymbolicLink()) throw Error('Refusing a linked public directory')
createServer(async (req, res) => {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const fail = code => res.writeHead(code).end()
  if (!['GET', 'HEAD'].includes(req.method)) return fail(405)
  if (!['127.0.0.1:' + port, 'localhost:' + port].includes(req.headers.host)) return fail(403)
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
