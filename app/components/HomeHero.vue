<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { PhArrowRight } from '@phosphor-icons/vue'

const root = ref<HTMLElement | null>(null)
const intro = useState('intro', () => false)

const FACTS = [
  { v: '0.0', u: 'pips', l: 'Raw spreads from' },
  { v: '1:200', u: '', l: 'Leverage up to' },
  { v: '$50', u: '', l: 'Start trading with' }
]

let enter: gsap.core.Timeline | null = null

useMotion(root, ({ reduce }, el) => {
  const q = gsap.utils.selector(el)
  if (reduce) return
  const split = SplitText.create(q('[data-h]'), { type: 'lines,chars', mask: 'lines', linesClass: 'pb-[0.06em]' })
  const brand = SplitText.create(q('[data-brand]'), { type: 'chars' })
  enter = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .from(q('[data-g]'), { yPercent: 30, autoAlpha: 0, duration: 2.4, ease: 'power3.out' }, 0)
    .from(q('[data-k]'), { y: 16, autoAlpha: 0, duration: 0.8 }, 0.1)
    .fromTo(brand.chars, { z: -1600, autoAlpha: 0, transformPerspective: 900 }, { z: 0, autoAlpha: 1, transformPerspective: 900, duration: 1.6, ease: 'expo.out', stagger: { each: 0.07, from: 'start' } }, 0.05)
    .from(split.chars, { yPercent: 120, duration: 1.2, stagger: { each: 0.025, from: 'center' } }, 0.15)
    .from(q('[data-line]'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, 0.3)
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.6)
    .from(q('[data-v]'), { autoAlpha: 0, yPercent: 40, duration: 1.2, stagger: 0.1 }, 0.8)
  if (intro.value) enter.play()

  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    .to(q('[data-copy]'), { yPercent: -30, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('[data-g]'), { yPercent: -38, scale: 1.45, ease: 'none' }, 0)
    .to(q('[data-v]'), { yPercent: -60, autoAlpha: 0, ease: 'none' }, 0)
  return () => { split.revert(); brand.revert() }
})

watch(intro, v => v && enter?.play())
</script>

<template>
  <section ref="root" data-scene="0" class="hero relative isolate flex min-h-[100svh] min-h-[100dvh] flex-col items-center overflow-hidden pt-[calc(4rem+env(safe-area-inset-top,0px))] text-center md:pt-[calc(4.5rem+env(safe-area-inset-top,0px))]" aria-labelledby="hero-h">
    <div class="pointer-events-none absolute inset-0 -z-10">
      <div class="glow absolute left-1/2 top-[30%] size-[90vmax] -translate-x-1/2 rounded-full" />
      <div class="grid-bg absolute inset-0" />
    </div>

    <div data-g class="absolute inset-x-0 top-[52%] -z-[5] mx-auto h-[66svh] md:top-[28%] md:h-[100svh]">
      <HeroSaturn />
    </div>

    <p data-v class="vtext pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 lg:block xl:left-8" aria-hidden="true">Forex · Metals · Commodities · Stocks · Indices · Crypto</p>
    <p data-v class="vtext right pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 lg:block xl:right-8" aria-hidden="true">Scroll to explore</p>

    <div data-copy class="wrap pointer-events-none relative flex flex-1 flex-col items-center pt-[5svh] sm:pt-[8svh] md:pt-[12svh] [&_a]:pointer-events-auto">
      <p data-k class="eyebrow flex items-center gap-2.5 text-[0.7rem] sm:text-xs">
        <span class="size-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
        Forex and CFD broker on nTrader
      </p>
      <p data-brand class="brand mt-4 text-[clamp(1.75rem,1rem+3.4vw,4.25rem)] sm:mt-6">Artix Global</p>
      <h1 id="hero-h" data-h class="display mt-4 max-w-[14ch] text-[length:var(--text-hero)] sm:mt-5">
        Built for the <em class="text-red-2">best execution</em>
      </h1>
      <div data-line class="mt-5 h-px w-36 bg-gradient-to-r from-transparent via-red to-transparent sm:mt-7 sm:w-40" />
      <div data-r class="mt-6 flex w-full max-w-xs flex-col gap-2.5 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-3">
        <a v-magnetic :href="SIGNUP" class="btn btn-gold btn-lg w-full sm:w-auto">Start Trading <PhArrowRight :size="18" aria-hidden="true" /></a>
        <a :href="SIGNUP" class="btn btn-ghost btn-lg w-full backdrop-blur-sm sm:w-auto">Try Demo Account</a>
      </div>
    </div>

    <dl data-r class="relative mb-6 mt-8 grid w-[min(100%-2rem,36rem)] grid-cols-3 divide-x divide-line rounded-2xl border border-line bg-ink/75 py-3 backdrop-blur-md sm:mb-8 sm:mt-10 sm:rounded-full md:mb-12">
      <div v-for="f in FACTS" :key="f.l" class="px-2 sm:px-3">
        <dt class="text-[0.65rem] leading-tight text-dim sm:text-xs">{{ f.l }}</dt>
        <dd class="num mt-1 text-base font-medium text-fg sm:text-lg md:text-xl">{{ f.v }} <span v-if="f.u" class="text-[0.7rem] font-normal text-mute sm:text-xs">{{ f.u }}</span></dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
.glow { background: radial-gradient(closest-side, rgb(232 238 233 / 0.05), rgb(232 238 233 / 0.015) 55%, transparent); }
.grid-bg {
  background-image: linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(ellipse 60% 55% at 50% 35%, #000 15%, transparent 75%);
  opacity: 0.45;
}
.brand {
  font-family: var(--font-brand);
  font-weight: 900;
  letter-spacing: 0.14em;
  margin-right: -0.14em;
  text-transform: uppercase;
  line-height: 1;
  color: var(--color-fg);
  text-shadow: 0 2px 24px var(--color-ink);
  opacity: 0.6;
}
.vtext { writing-mode: vertical-rl; rotate: 180deg; font-family: var(--font-mono); font-size: 0.68rem; letter-spacing: 0.34em; text-transform: uppercase; color: var(--color-dim); white-space: nowrap; }
.vtext.right { rotate: none; }
@media (prefers-reduced-transparency: reduce) { dl { background: var(--color-ink-2); backdrop-filter: none; } }
</style>
