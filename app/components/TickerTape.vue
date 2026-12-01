<script setup lang="ts">
import gsap from 'gsap'
import { PhCaretUp, PhCaretDown } from '@phosphor-icons/vue'
import type { Quote } from '~/composables/useFeed'

const root = ref<HTMLElement | null>(null)
const quotes = useFeed(ref(false))
const fmt = (q: Quote) => q.px.toLocaleString('en-US', { minimumFractionDigits: q.dp, maximumFractionDigits: q.dp })

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  gsap.fromTo(
    q('[data-track]'),
    { xPercent: 0 },
    {
      xPercent: -28,
      ease: 'none',
      scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
    }
  )
})
</script>

<template>
  <section id="ticker" ref="root" class="ticker-bar relative border-y border-line bg-ink-2/92" aria-label="Indicative market prices">
    <div class="flex items-stretch">
      <div class="z-10 flex shrink-0 items-center border-r border-line bg-ink-2/95">
        <p class="px-3 font-mono text-[0.62rem] tracking-[0.16em] text-gold-2 uppercase md:px-4 md:text-[0.68rem]">
          Indicative
        </p>
      </div>
      <div class="fade relative flex-1 overflow-hidden">
        <div data-track class="flex w-max will-change-transform">
          <ul v-for="k in 2" :key="k" class="flex shrink-0" :aria-hidden="k === 2">
            <li
              v-for="q in quotes"
              :key="q.sym"
              class="flex h-12 items-center gap-2.5 border-r border-line px-4 sm:h-14 sm:gap-3 sm:px-6"
            >
              <span class="font-mono text-xs font-medium tracking-wider text-fg/80 sm:text-[0.8rem]">{{ q.sym }}</span>
              <span class="num text-sm font-medium text-fg sm:text-[0.95rem]">{{ fmt(q) }}</span>
              <span
                class="num inline-flex items-center gap-0.5 rounded-full border px-2 py-0.5 text-[0.7rem] font-medium"
                :class="q.chg >= 0 ? 'border-up/25 bg-up/10 text-up' : 'border-down/25 bg-down/10 text-down'"
              >
                <component :is="q.chg >= 0 ? PhCaretUp : PhCaretDown" :size="10" weight="fill" aria-hidden="true" />
                <span class="sr-only">{{ q.chg >= 0 ? 'Up' : 'Down' }}</span>{{ Math.abs(q.chg).toFixed(2) }}%
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <p class="sr-only">Prices are indicative for display only and are not live quotes.</p>
  </section>
</template>

<style scoped>
.ticker-bar { box-shadow: 0 1px 0 rgb(232 238 233 / 0.05) inset, 0 16px 36px -22px rgb(6 8 10 / 0.85); }
.fade { mask-image: linear-gradient(90deg, transparent, #0a0b0d 5%, #0a0b0d 95%, transparent); }
@media (prefers-reduced-motion: reduce) { .fade { overflow-x: auto; } }
</style>
