const areas = new Set(['1.250 m²', '2.000 m²', 'Quiero conocer las opciones disponibles.'])
const goals = new Set(['Inversión.', 'Construir mi casa campestre.', 'Tener una segunda vivienda.', 'Otro.'])

function json(status, data, headers = {}) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

function field(data, name) {
  return typeof data?.[name] === 'string' ? data[name].trim() : ''
}

async function createLead(request, env, origin) {
  if (request.method !== 'POST') return json(405, { saved: false }, { Allow: 'POST' })

  const requestOrigin = request.headers.get('Origin')
  const mediaType = request.headers.get('Content-Type')?.split(';', 1)[0]
  if ((requestOrigin && requestOrigin !== origin) || mediaType !== 'application/json') {
    return json(403, { saved: false })
  }

  let data
  try {
    if (Number(request.headers.get('Content-Length')) > 4096) return json(413, { saved: false })
    const body = await request.text()
    if (body.length > 4096) return json(413, { saved: false })
    data = JSON.parse(body)
  } catch {
    return json(400, { saved: false })
  }

  const nombre = field(data, 'nombre')
  const whatsapp = field(data, 'whatsapp')
  const correo = field(data, 'correo')
  const area = field(data, 'area')
  const objetivo = field(data, 'objetivo')
  const referido_por = field(data, 'referido_por')
  const digits = whatsapp.replace(/\D/g, '')

  if (!nombre || nombre.length > 100 || !/^\+?[\d ()-]{7,25}$/.test(whatsapp) ||
      digits.length < 7 || digits.length > 15 ||
      (correo && (correo.length > 150 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo))) ||
      !areas.has(area) || !goals.has(objetivo) || referido_por.length > 100 || field(data, 'sitio_web')) {
    return json(400, { saved: false })
  }

  if (!env.SHEETDB_URL) return json(503, { saved: false, code: 'LEADS_UNCONFIGURED' })

  try {
    const endpoint = new URL(env.SHEETDB_URL)
    if (endpoint.origin !== 'https://sheetdb.io' || !/^\/api\/v1\/[a-z0-9]+\/?$/i.test(endpoint.pathname)) {
      return json(503, { saved: false, code: 'LEADS_UNCONFIGURED' })
    }
    endpoint.searchParams.set('mode', 'RAW')
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' }
    if (env.SHEETDB_AUTHORIZATION) headers.Authorization = env.SHEETDB_AUTHORIZATION

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        data: [{
          fecha: new Date().toISOString(),
          nombre,
          whatsapp: whatsapp.startsWith('+') ? `+${digits}` : digits,
          correo,
          area,
          objetivo,
          referido_por,
        }],
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok || (await response.json()).created !== 1) {
      return json(502, { saved: false })
    }
    return json(201, { saved: true })
  } catch {
    return json(502, { saved: false })
  }
}

export default {
  async fetch(request, env = {}) {
    const url = new URL(request.url)
    if (url.pathname === '/api/leads') return createLead(request, env, url.origin)

    const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname]
    if (!Object.hasOwn(assets, url.pathname === '/' ? '/index.html' : url.pathname)) {
      return new Response('Página no encontrada', { status: 404 })
    }
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } })
    }
    const [type, base64] = asset
    return new Response(request.method === 'HEAD' ? null : Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)), {
      headers: {
        'Content-Type': type,
        'Cache-Control': type.startsWith('text/html') ? 'no-cache' : 'public, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  },
}
