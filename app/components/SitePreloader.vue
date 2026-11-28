<script setup lang="ts">
import gsap from 'gsap'

const KEY = 'ag-intro'
const intro = useState('intro', () => false)
const root = ref<HTMLElement | null>(null)
const gone = ref(false)
let tl: gsap.core.Timeline | null = null

const finish = () => {
  if (gone.value) return
  gone.value = true
  intro.value = true
  try { sessionStorage.setItem(KEY, '1') } catch {}
  document.documentElement.classList.remove('is-loading')
}

const skip = () => {
  tl?.kill()
  if (!root.value) { finish(); return }
  gsap.to(root.value, { autoAlpha: 0, duration: 0.2, ease: 'power2.out', onStart: () => { intro.value = true }, onComplete: finish })
}

onMounted(() => {
  const el = root.value!
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let seen = false
  try { seen = sessionStorage.getItem(KEY) === '1' } catch {}
  document.documentElement.classList.add('is-loading')
  if (reduce || seen) {
    gsap.to(el, { autoAlpha: 0, duration: seen ? 0.25 : 0.15, ease: 'power2.out', onStart: () => { intro.value = true }, onComplete: finish })
    return
  }
  const q = gsap.utils.selector(el)
  tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
  tl.from(q('[data-up]'), { x: -48, y: 48, autoAlpha: 0, duration: 0.65 }, 0.05)
    .from(q('[data-down]'), { x: 48, y: -48, autoAlpha: 0, duration: 0.65 }, 0.05)
    .from(q('[data-bar]'), { scaleX: 0, transformOrigin: 'left', duration: 0.75, ease: 'power3.inOut' }, 0)
    .from(q('[data-word]'), { yPercent: 110, duration: 0.55 }, 0.25)
    .to(q('[data-inner]'), { yPercent: -10, autoAlpha: 0, duration: 0.32, ease: 'power3.in' }, 0.78)
    .to(el, { yPercent: -100, duration: 0.55, ease: 'expo.inOut', onStart: () => { intro.value = true } }, 0.9)
    .add(finish)
})
onBeforeUnmount(() => {
  tl?.kill()
  document.documentElement.classList.remove('is-loading')
})
</script>

<template>
  <div v-if="!gone" ref="root" class="preloader fixed inset-0 z-[90] grid place-items-center bg-ink" aria-hidden="true" @click="skip">
    <div data-inner class="flex flex-col items-center gap-5">
      <BrandLogo mark class="h-16 w-auto text-fg md:h-24" />
      <div class="split-line font-mono text-xs tracking-[0.3em] text-mute uppercase">
        <span data-word class="inline-block">Artix Global</span>
      </div>
      <div class="h-px w-36 bg-line sm:w-40">
        <div data-bar class="h-full w-full bg-gold" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.preloader { animation: failsafe 0.3s 2.2s forwards; }
@keyframes failsafe { to { opacity: 0; visibility: hidden; pointer-events: none; } }
</style>
