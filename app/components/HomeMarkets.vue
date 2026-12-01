<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PhCoins, PhCurrencyDollar, PhDrop, PhBuildings, PhChartLineUp, PhCurrencyBtc, PhArrowUpRight, PhCaretLeft, PhCaretRight } from '@phosphor-icons/vue'

const ICONS = { metals: PhCoins, forex: PhCurrencyDollar, commodities: PhDrop, stocks: PhBuildings, indices: PhChartLineUp, crypto: PhCurrencyBtc } as const

const sparkData = MARKETS.map((m) => {
  const path = sparkPath(m.seed, 280, 64)
  const match = path.match(/(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)$/)
  return { path, endX: Number(match?.[1] ?? 280), endY: Number(match?.[2] ?? 32) }
})

const root = ref<HTMLElement | null>(null)
const track = ref<HTMLElement | null>(null)
const { $lenis } = useNuxtApp()
const seen = ref<Set<number>>(new Set())
const active = ref(0)
let io: IntersectionObserver | null = null
let jumpTo = (_idx: number) => {}

onMounted(() => {
  if (!track.value) return
  io = new IntersectionObserver((es) => {
    es.forEach((e) => {
      const i = Number((e.target as HTMLElement).dataset.i)
      if (e.isIntersecting) seen.value = new Set(seen.value).add(i)
    })
  }, { threshold: 0.28 })
  track.value.querySelectorAll('[data-i]').forEach(c => io!.observe(c))
})
onBeforeUnmount(() => io?.disconnect())

useMotion(root, ({ reduce }, el) => {
  const t = track.value!
  if (reduce) {
    const syncBar = (idx: number) => el.style.setProperty('--p', (MARKETS.length > 1 ? idx / (MARKETS.length - 1) : 1).toFixed(3))
    syncBar(active.value)
    jumpTo = (idx: number) => {
      const clamped = Math.max(0, Math.min(MARKETS.length - 1, idx))
      active.value = clamped
      syncBar(clamped)
      t.querySelector<HTMLElement>(`[data-i="${clamped}"]`)?.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' })
    }
    return () => { jumpTo = () => {} }
  }
  const dist = () => t.scrollWidth - t.clientWidth
  const factor = () => (innerWidth < 768 ? 0.85 : 1.1)
  const tw = gsap.to(t, {
    x: () => -dist(), ease: 'none',
    scrollTrigger: {
      trigger: el, start: 'top top', end: () => `+=${dist() * factor()}`, pin: true, scrub: 0.75, invalidateOnRefresh: true, anticipatePin: 1,
      onUpdate: (s) => {
        el.style.setProperty('--p', s.progress.toFixed(3))
        active.value = Math.min(MARKETS.length - 1, Math.round(s.progress * (MARKETS.length - 1)))
      }
    }
  })
  t.querySelectorAll<HTMLElement>('[data-i]').forEach((c) => {
    gsap.timeline({ scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } })
      .fromTo(c, { scale: 0.89, opacity: 0.48, rotateY: 8, transformPerspective: 1100 }, { scale: 1, opacity: 1, rotateY: 0, ease: 'power1.out' })
      .to(c, { scale: 0.89, opacity: 0.48, rotateY: -8, ease: 'power1.in' })
      .fromTo(c.querySelector('[data-icon]'), { rotate: -70 }, { rotate: 70, ease: 'none', duration: 2 }, 0)
  })
  gsap.from(el.querySelectorAll('[data-head] > *'), { y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.95, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })

  const st = tw.scrollTrigger!
  const inside = () => scrollY >= st.start - 2 && scrollY <= st.end + 2
  const scrollToY = (y: number, glide = false) => {
    const clamped = Math.max(0, Math.min(ScrollTrigger.maxScroll(window), y))
    if ($lenis) $lenis.scrollTo(clamped, glide ? { duration: 0.7 } : { immediate: true })
    else scrollTo({ top: clamped, behavior: glide ? 'smooth' : 'auto' })
  }
  const move = (dy: number, glide = false) => scrollToY(scrollY + dy, glide)

  jumpTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(MARKETS.length - 1, idx))
    const p = MARKETS.length > 1 ? clamped / (MARKETS.length - 1) : 0
    scrollToY(st.start + (st.end - st.start) * p, true)
  }

  const wheel = (e: WheelEvent) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || !inside()) return
    e.preventDefault()
    move(e.deltaX * 1.2)
  }

  let sx = 0
  let sy = 0
  let lx = 0
  let lt = 0
  let vx = 0
  let axis = ''
  const start = (e: TouchEvent) => {
    if (e.touches.length !== 1) { axis = ''; return }
    const p = e.touches[0]!
    sx = lx = p.clientX
    sy = p.clientY
    lt = performance.now()
    vx = 0
    axis = ''
  }
  const drag = (e: TouchEvent) => {
    if (e.touches.length !== 1) return
    const p = e.touches[0]!
    if (!axis) {
      const dx = Math.abs(p.clientX - sx)
      const dy = Math.abs(p.clientY - sy)
      if (dx < 6 && dy < 6) return
      axis = dx > dy ? 'x' : 'y'
    }
    if (axis !== 'x') return
    if (e.cancelable) e.preventDefault()
    const now = performance.now()
    const d = lx - p.clientX
    vx = d / Math.max(1, now - lt)
    lx = p.clientX
    lt = now
    move(d * 1.5)
  }
  const end = () => {
    if (axis === 'x' && Math.abs(vx) > 0.2) move(vx * 360, true)
    axis = ''
  }
  el.addEventListener('wheel', wheel, { passive: false })
  t.addEventListener('touchstart', start, { passive: true })
  t.addEventListener('touchmove', drag, { passive: false })
  t.addEventListener('touchend', end, { passive: true })
  t.addEventListener('touchcancel', end, { passive: true })
  return () => {
    jumpTo = () => {}
    el.removeEventListener('wheel', wheel)
    t.removeEventListener('touchstart', start)
    t.removeEventListener('touchmove', drag)
    t.removeEventListener('touchend', end)
    t.removeEventListener('touchcancel', end)
  }
})
</script>

<template>
  <section ref="root" data-scene="2" data-spin="1" class="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-14 text-center motion-safe:h-[100svh] motion-safe:h-[100dvh] motion-safe:py-4" aria-labelledby="mk-h">
    <SideLabel n="02" text="Markets" />
    <SideLabel text="Scroll or swipe" side="end" />
    <div data-head class="wrap flex flex-col items-center">
      <p class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        Global markets access
      </p>
      <h2 id="mk-h" class="display mt-3 max-w-[16ch] text-[clamp(2rem,1.35rem+3vw,4.5rem)] sm:mt-4">Join a platform of <em class="text-red-2">elite traders</em></h2>
      <p class="mt-2.5 hidden max-w-xl text-sm text-mute sm:mt-3.5 sm:block sm:text-base">Trading is the art and science of buying and selling financial instruments such as stocks, currencies, commodities and crypto.</p>
    </div>

    <div class="mt-4 text-left sm:mt-5 lg:mt-6">
      <ul
        ref="track"
        class="track flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-[calc(50vw-min(41vw,12rem))] pb-2 sm:gap-4 lg:gap-6 lg:px-[calc(50vw-13.5rem)] motion-safe:snap-none motion-safe:overflow-visible motion-safe:touch-pan-y"
        aria-label="Markets"
      >
        <li v-for="(m, i) in MARKETS" :key="m.key" :data-i="i" class="w-[82vw] max-w-[24rem] shrink-0 snap-center lg:w-[27rem] lg:max-w-none">
          <NuxtLink
            v-spot
            v-tilt="4"
            :to="m.href"
            class="mkt-card card spot group flex h-[min(23.5rem,49dvh)] flex-col p-5 active:scale-[0.99] sm:h-[min(25rem,50svh)] sm:p-6 lg:h-[min(26.5rem,48svh)] lg:p-7"
            :class="{ on: seen.has(i), 'is-active': active === i }"
          >
            <div class="halo pointer-events-none absolute -right-20 -top-20 size-72 rounded-full" />
            <div class="relative flex items-start justify-between">
              <span class="num rounded-full border border-line bg-ink-3/70 px-2.5 py-1 font-mono text-[0.68rem] text-dim">0{{ i + 1 }} / 0{{ MARKETS.length }}</span>
              <span data-icon class="grid size-11 place-items-center rounded-full border border-line-strong bg-ink-3/80 text-gold transition-colors duration-300 group-hover:border-gold/60 group-hover:bg-gold group-hover:text-on-gold sm:size-12">
                <component :is="ICONS[m.key as keyof typeof ICONS]" :size="20" weight="duotone" aria-hidden="true" />
              </span>
            </div>
            <h3 class="display relative mt-4 text-[2.25rem] sm:mt-6 sm:text-[2.6rem] lg:text-5xl">{{ m.name }}</h3>
            <p class="relative mt-2 text-sm leading-relaxed text-mute sm:mt-2.5 sm:text-[0.94rem]">{{ m.desc }}</p>
            <svg viewBox="0 0 280 64" class="spark relative mt-auto h-12 w-full overflow-visible sm:h-16" preserveAspectRatio="none" aria-hidden="true">
              <defs>
                <linearGradient :id="`sg-${m.key}`" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stop-color="var(--color-gold)" stop-opacity=".3" />
                  <stop offset="1" stop-color="var(--color-gold)" stop-opacity="0" />
                </linearGradient>
              </defs>
              <path class="area" :d="`${sparkData[i]!.path} L280 64 L0 64 Z`" :fill="`url(#sg-${m.key})`" />
              <path class="glow-line" :d="sparkData[i]!.path" pathLength="1" fill="none" stroke="var(--color-gold)" stroke-width="5" stroke-opacity="0.24" vector-effect="non-scaling-stroke" />
              <path class="line" :d="sparkData[i]!.path" pathLength="1" fill="none" stroke="var(--color-gold-2)" stroke-width="1.75" vector-effect="non-scaling-stroke" />
              <circle class="end-ring" :cx="sparkData[i]!.endX" :cy="sparkData[i]!.endY" r="6" fill="color-mix(in oklab, var(--color-gold) 24%, transparent)" />
              <circle class="end-dot" :cx="sparkData[i]!.endX" :cy="sparkData[i]!.endY" r="2.75" fill="var(--color-gold-2)" />
            </svg>
            <div class="relative mt-4 flex items-end justify-between gap-2 border-t border-line pt-4 sm:mt-5 sm:pt-5">
              <div>
                <p class="num display text-3xl text-gold-2 sm:text-4xl">{{ m.stat }}</p>
                <p class="mt-0.5 text-xs text-dim sm:mt-1">{{ m.statLabel }}</p>
              </div>
              <div class="flex items-center gap-1.5">
                <span v-for="s in m.symbols.slice(0, 2)" :key="s" class="hidden rounded-full border border-line bg-ink-3/70 px-2.5 py-1 font-mono text-[0.68rem] text-mute sm:inline-block">{{ s }}</span>
                <span class="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-gold transition-colors duration-200 group-hover:border-gold group-hover:bg-gold group-hover:text-on-gold lg:size-10" aria-hidden="true">
                  <PhArrowUpRight :size="16" weight="bold" class="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </div>
            </div>
          </NuxtLink>
        </li>
        <li class="w-px shrink-0" aria-hidden="true" />
      </ul>
    </div>

    <div class="wrap mt-3 flex flex-col items-center gap-2.5 sm:mt-5">
      <div class="flex items-center justify-center gap-2.5 sm:gap-3">
        <button
          type="button"
          class="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong bg-ink-2/85 text-fg transition-colors hover:border-gold hover:text-gold-2 disabled:opacity-35 sm:size-11"
          :disabled="active <= 0"
          aria-label="Previous market"
          @click="jumpTo(active - 1)"
        >
          <PhCaretLeft :size="18" weight="bold" aria-hidden="true" />
        </button>

        <div class="hidden items-center gap-1 rounded-full border border-line bg-ink-2/85 p-1 backdrop-blur-md md:inline-flex" role="group" aria-label="Jump to market">
          <button
            v-for="(m, i) in MARKETS"
            :key="m.key"
            type="button"
            class="min-h-8 rounded-full px-3 font-mono text-[0.68rem] tracking-wider uppercase transition-colors duration-200"
            :class="active === i ? 'bg-gold text-on-gold font-medium' : 'text-mute hover:bg-ink-3 hover:text-fg'"
            :aria-pressed="active === i"
            @click="jumpTo(i)"
          >
            {{ m.name }}
          </button>
        </div>

        <div class="flex w-[min(14rem,48vw)] items-center gap-3 font-mono text-xs text-dim md:hidden">
          <span class="num text-gold-2">0{{ active + 1 }}</span>
          <div class="h-1 flex-1 overflow-hidden rounded-full bg-line"><div class="bar h-full origin-left rounded-full bg-gradient-to-r from-gold to-red" /></div>
          <span class="num">0{{ MARKETS.length }}</span>
        </div>

        <button
          type="button"
          class="grid size-10 shrink-0 place-items-center rounded-full border border-line-strong bg-ink-2/85 text-fg transition-colors hover:border-gold hover:text-gold-2 disabled:opacity-35 sm:size-11"
          :disabled="active >= MARKETS.length - 1"
          aria-label="Next market"
          @click="jumpTo(active + 1)"
        >
          <PhCaretRight :size="18" weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div class="hidden w-48 items-center gap-3 font-mono text-[0.7rem] text-dim md:flex">
        <span class="num text-gold-2">0{{ active + 1 }}</span>
        <div class="h-1 flex-1 overflow-hidden rounded-full bg-line"><div class="bar h-full origin-left rounded-full bg-gradient-to-r from-gold to-red" /></div>
        <span class="num">0{{ MARKETS.length }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.track { scrollbar-width: none; overscroll-behavior-x: contain; }
.track::-webkit-scrollbar { display: none; }
.mkt-card.is-active {
  border-color: color-mix(in oklab, var(--color-gold) 44%, var(--color-line-strong));
  box-shadow:
    0 1px 0 rgb(232 238 233 / 0.12) inset,
    0 28px 60px -24px rgb(6 8 10 / 0.94),
    0 0 44px -22px color-mix(in oklab, var(--color-gold) 45%, transparent);
}
.halo {
  background: radial-gradient(closest-side, color-mix(in oklab, var(--color-gold) 18%, transparent), transparent);
  opacity: 0.65;
  transition: opacity 380ms ease;
}
.mkt-card.is-active .halo, .mkt-card:hover .halo { opacity: 1; }
.spark .line, .spark .glow-line { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset 1.45s var(--ease-out-quart); }
.spark .area { opacity: 0; transition: opacity 0.9s 0.45s; }
.spark .end-dot, .spark .end-ring { opacity: 0; transform-box: fill-box; transform-origin: center; transform: scale(0.4); transition: opacity 0.35s 1.3s, transform 0.5s 1.3s var(--ease-out-expo); }
.on .spark .line, .on .spark .glow-line { stroke-dashoffset: 0; }
.on .spark .area { opacity: 1; }
.on .spark .end-dot, .on .spark .end-ring { opacity: 1; transform: scale(1); }
.bar { transform: scaleX(var(--p, 0)); }
@media (prefers-reduced-motion: reduce) {
  .spark .line, .spark .glow-line { stroke-dashoffset: 0; transition: none; }
  .spark .area, .spark .end-dot, .spark .end-ring { opacity: 1; transform: none; transition: none; }
}
</style>
