import gsap from 'gsap'

const ssr = { getSSRProps: () => ({}) }
const ok = () => matchMedia('(pointer: fine)').matches
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const controllers = new WeakMap<HTMLElement, AbortController[]>()

const attach = (el: HTMLElement) => {
  const ac = new AbortController()
  const list = controllers.get(el) ?? []
  list.push(ac)
  controllers.set(el, list)
  return ac.signal
}

const detach = (el: HTMLElement) => {
  controllers.get(el)?.forEach(ac => ac.abort())
  controllers.delete(el)
}

export default defineNuxtPlugin((nuxt) => {
  nuxt.vueApp.directive<HTMLElement, number | undefined>('magnetic', {
    ...ssr,
    mounted(el, { value = 0.12 }) {
      if (!ok() || still()) return
      const signal = attach(el)
      const x = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' })
      const y = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' })
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        x((e.clientX - r.left - r.width / 2) * value)
        y((e.clientY - r.top - r.height / 2) * value)
      }, { passive: true, signal })
      el.addEventListener('pointerleave', () => { x(0); y(0) }, { passive: true, signal })
    },
    beforeUnmount(el) { detach(el) }
  })

  nuxt.vueApp.directive<HTMLElement>('spot', {
    ...ssr,
    mounted(el) {
      if (!ok()) return
      const signal = attach(el)
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        el.style.setProperty('--mx', `${e.clientX - r.left}px`)
        el.style.setProperty('--my', `${e.clientY - r.top}px`)
      }, { passive: true, signal })
    },
    beforeUnmount(el) { detach(el) }
  })

  nuxt.vueApp.directive<HTMLElement, number | undefined>('tilt', {
    ...ssr,
    mounted(el, { value = 5 }) {
      if (!ok() || still()) return
      const signal = attach(el)
      gsap.set(el, { transformPerspective: 960 })
      const rx = gsap.quickTo(el, 'rotationX', { duration: 0.45, ease: 'power3.out' })
      const ry = gsap.quickTo(el, 'rotationY', { duration: 0.45, ease: 'power3.out' })
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect()
        ry(((e.clientX - r.left) / r.width - 0.5) * value * 2)
        rx(-((e.clientY - r.top) / r.height - 0.5) * value * 2)
      }, { passive: true, signal })
      el.addEventListener('pointerleave', () => { rx(0); ry(0) }, { passive: true, signal })
    },
    beforeUnmount(el) { detach(el) }
  })
})
