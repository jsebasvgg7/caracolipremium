import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises'

const files = [
  ['/index.html', 'src/index.html', 'text/html; charset=utf-8'],
  ['/estilos.css', 'src/estilos.css', 'text/css; charset=utf-8'],
  ['/formulario.js', 'src/formulario.js', 'application/javascript; charset=utf-8'],
  ['/logo.webp', 'src/assets/logo.webp', 'image/webp'],
  ['/marca.webp', 'src/assets/marca.webp', 'image/webp'],
  ['/paisaje.webp', 'src/assets/paisaje.webp', 'image/webp'],
  ...[1, 2, 3, 4].map((i) => [`/galeria-${i}.webp`, `src/assets/galeria-${i}.webp`, 'image/webp']),
]
const assets = Object.fromEntries(await Promise.all(files.map(async ([url, file, mimeType]) =>
  [url, [mimeType, (await readFile(file)).toString('base64')]]
)))
const handler = await readFile('src/worker.js', 'utf8')

await mkdir('dist/server', { recursive: true })
await mkdir('dist/.openai', { recursive: true })
await copyFile('.openai/hosting.json', 'dist/.openai/hosting.json')
await writeFile('dist/server/index.js', `const assets = ${JSON.stringify(assets)};\n${handler}`)
