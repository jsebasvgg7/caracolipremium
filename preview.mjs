import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { Readable } from 'node:stream'
import './build.mjs'
import { access, stat } from 'node:fs/promises'

await access('dist/server/index.js')
const { default: worker } = await import('./dist/server/index.js')
let port = Number(process.env.PORT) || 3000
const portFlag = process.argv.indexOf('--port')
if (portFlag !== -1) port = Number(process.argv[portFlag + 1]) || port

createServer(async (incoming, outgoing) => {
  try {
    if (new URL(incoming.url, 'http://localhost').pathname === '/portada.mp4') {
      if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
        outgoing.writeHead(405, { Allow: 'GET, HEAD' }).end()
        return
      }
      const path = 'src/assets/portada.mp4'
      const { size } = await stat(path)
      const headers = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=3600' }
      const range = incoming.headers.range
      if (range && incoming.method === 'GET') {
        const match = /^bytes=(\d*)-(\d*)$/.exec(range)
        if (!match || (!match[1] && !match[2])) {
          outgoing.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
          return
        }
        const start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0)
        const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1
        if (start >= size || start > end) {
          outgoing.writeHead(416, { 'Content-Range': `bytes */${size}` }).end()
          return
        }
        outgoing.writeHead(206, { ...headers, 'Content-Range': `bytes ${start}-${end}/${size}`, 'Content-Length': end - start + 1 })
        createReadStream(path, { start, end }).pipe(outgoing)
        return
      }
      outgoing.writeHead(200, { ...headers, 'Content-Length': size })
      if (incoming.method === 'HEAD') outgoing.end()
      else createReadStream(path).pipe(outgoing)
      return
    }
    const hasBody = incoming.method !== 'GET' && incoming.method !== 'HEAD'
    const protocol = process.env.RENDER === 'true' && incoming.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http'
    const request = new Request(`${protocol}://${incoming.headers.host}${incoming.url}`, {
      method: incoming.method,
      headers: incoming.headers,
      ...(hasBody ? { body: incoming, duplex: 'half' } : {}),
    })
    const response = await worker.fetch(request, process.env)
    outgoing.writeHead(response.status, Object.fromEntries(response.headers))
    if (response.body) Readable.fromWeb(response.body).pipe(outgoing)
    else outgoing.end()
  } catch {
    outgoing.writeHead(500).end()
  }
}).listen(port, '0.0.0.0')
