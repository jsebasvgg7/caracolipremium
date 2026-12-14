const form = document.querySelector('#lead-form')
const status = document.querySelector('#form-status')
const submit = form.querySelector('button[type="submit"]')
const whatsappLink = document.querySelector('#form-whatsapp')

form.addEventListener('input', (event) => {
  if (event.target.name === 'whatsapp') event.target.setCustomValidity('')
})

form.addEventListener('submit', async (event) => {
  event.preventDefault()
  if (submit.disabled) return

  const data = Object.fromEntries(new FormData(form))
  const phone = data.whatsapp.replace(/\D/g, '')
  if (phone.length < 7 || phone.length > 15) {
    form.elements.whatsapp.setCustomValidity('Escribe un número de WhatsApp válido.')
    form.elements.whatsapp.reportValidity()
    return
  }

  const message = [
    'Hola, quiero recibir información de Caracolí Premium.',
    `Mi nombre es ${data.nombre.trim()}.`,
    `Área de interés: ${data.area}`,
    `Objetivo: ${data.objetivo}`,
  ].join('\n')
  whatsappLink.href = `https://wa.me/573233764511?text=${encodeURIComponent(message)}`
  whatsappLink.hidden = true
  status.dataset.state = 'pending'
  status.textContent = 'Enviando tu solicitud…'
  submit.disabled = true

  try {
    const response = await fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal: AbortSignal.timeout(15000),
    })
    const result = await response.json()
    if (!response.ok || result.saved !== true) throw new Error('Lead not confirmed')
    status.dataset.state = 'success'
    status.textContent = '¡Recibimos tu solicitud! También puedes continuar por WhatsApp.'
    form.reset()
  } catch {
    status.dataset.state = 'error'
    status.textContent = 'No pudimos confirmar el registro. Puedes intentar de nuevo o escribirnos por WhatsApp.'
  } finally {
    whatsappLink.hidden = false
    submit.disabled = false
  }
})

function iniciarAnimaciones() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const portada = document.querySelector('.hero')
  const imagen = portada?.querySelector('.hero-image')

  if (portada && imagen) {
    let animacionPendiente = false

    function moverImagen() {
      animacionPendiente = false

      const { top, height } = portada.getBoundingClientRect()
      const recorrido = Math.max(0, -top)
      const desplazamiento = Math.min(recorrido * 0.32, height * 0.15)

      imagen.style.setProperty('--parallax-y', `${desplazamiento}px`)
    }

    function programarMovimiento() {
      if (animacionPendiente) return

      animacionPendiente = true
      window.requestAnimationFrame(moverImagen)
    }

    window.addEventListener('scroll', programarMovimiento, { passive: true })
    window.addEventListener('resize', programarMovimiento)
    moverImagen()
  }

  if (!('IntersectionObserver' in window)) return

  const elementos = document.querySelectorAll([
    '.quick-grid > div',
    '#proyecto .section-heading',
    '.features article',
    '.service-note',
    '.finance .section-heading',
    '.terms',
    '.contact-aside',
    '.lead-form',
  ].join(', '))

  const observador = new IntersectionObserver((entradas) => {
    const visibles = entradas.filter((entrada) => entrada.isIntersecting)

    visibles.forEach(({ target }, index) => {
      target.style.setProperty('--reveal-delay', `${Math.min(index * 90, 180)}ms`)
      target.classList.add('scroll-reveal')
      observador.unobserve(target)
    })
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -6% 0px',
  })

  elementos.forEach((elemento) => observador.observe(elemento))
}

iniciarAnimaciones()