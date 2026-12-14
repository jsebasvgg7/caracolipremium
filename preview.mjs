import { createServer } from 'node:http'
import { Readable } from 'node:stream'
import './build.mjs'
import { access } from 'node:fs/promises'

await access('dist/server/index.js')
const { default: worker } = await import('./dist/server/index.js')
let port = Number(process.env.PORT) || 3000
const portFlag = process.argv.indexOf('--port')
if (portFlag !== -1) port = Number(process.argv[portFlag + 1]) || port

createServer(async (incoming, outgoing) => {
  try {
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
