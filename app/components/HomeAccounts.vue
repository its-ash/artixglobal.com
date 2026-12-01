<script setup lang="ts">
import gsap from 'gsap'
import { PhCheck, PhArrowRight } from '@phosphor-icons/vue'
import { fmtUsd } from '~/utils/site'

const root = ref<HTMLElement | null>(null)
const spec = (f: string) => {
  const [k, ...v] = f.split(': ')
  return v.length ? { k: k!, v: v.join(': ') } : { k: '', v: f }
}

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  q('[data-amt]').forEach((n) => {
    const to = Number(n.dataset.amt)
    const o = { v: 0 }
    gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', scrollTrigger: { trigger: n, start: 'top 90%', once: true }, onUpdate: () => { n.textContent = fmtUsd(Math.round(o.v)) } })
  })
  gsap.from(q('[data-head] > *'), { y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.95, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
  const cards = q('[data-acc]')
  cards.forEach((c, i) => {
    gsap.from(c.querySelectorAll('[data-seg-bar]'), {
      scaleX: 0, transformOrigin: 'left', stagger: 0.08, duration: 0.55, ease: 'expo.out',
      scrollTrigger: { trigger: c, start: 'top 84%', once: true }
    })
    const next = cards[i + 1]
    if (!next) return
    gsap.to(c.firstElementChild, {
      scale: 0.91, yPercent: -4, opacity: 0.36, ease: 'none',
      scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true }
    })
  })
})
</script>

<template>
  <section ref="root" data-scene="3" class="relative py-16 sm:py-24 md:py-36" aria-labelledby="ac-h">
    <SideLabel n="04" text="Account types" />
    <div data-head class="wrap flex flex-col items-center text-center">
      <p class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        Account types
      </p>
      <h2 id="ac-h" class="display mt-4 max-w-[14ch] text-[length:var(--text-h2)]">An account for <em class="text-red-2">every trader</em></h2>
      <p class="mt-4 max-w-xl text-sm text-mute sm:mt-5 sm:text-base">Pick the account that fits how you trade. Every account runs on nTrader with access to FX, metals, indices, commodities, equities and crypto.</p>
      <div class="mt-8 h-12 w-px bg-gradient-to-b from-gold via-red/60 to-transparent sm:mt-10 sm:h-16" />
    </div>

    <ol class="wrap mt-6 max-w-5xl">
      <li v-for="(a, i) in ACCOUNTS" :key="a.name" data-acc class="acc-item sticky pb-4 sm:pb-6" :style="{ '--i': i }">
        <article v-spot class="card spot grid origin-top overflow-hidden shadow-[0_-24px_60px_-20px_rgb(6_8_10/.9)] md:grid-cols-[1.05fr_1fr]">
          <span class="shimmer-rule pointer-events-none absolute inset-x-0 top-0 z-10" aria-hidden="true" />

          <div class="relative flex flex-col items-start p-5 text-left sm:p-7 md:p-10">
            <span class="ghost num display pointer-events-none absolute -right-1 -top-4 select-none text-[7.5rem] leading-none sm:-right-2 sm:-top-6 sm:text-[10rem] md:right-6 md:text-[13rem]" aria-hidden="true">0{{ i + 1 }}</span>

            <div class="relative flex flex-wrap items-center gap-2.5 sm:gap-3">
              <span class="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-mono text-[0.65rem] tracking-wider text-gold-2 uppercase">{{ a.tag }}</span>
              <span class="flex gap-1.5" role="img" :aria-label="`Tier ${i + 1} of ${ACCOUNTS.length}`">
                <span v-for="k in ACCOUNTS.length" :key="k" class="h-1.5 w-5 overflow-hidden rounded-full bg-line-strong">
                  <span v-if="k <= i + 1" data-seg-bar class="block size-full rounded-full bg-gold" />
                </span>
              </span>
            </div>

            <h3 class="display relative mt-4 text-4xl sm:mt-6 sm:text-5xl md:text-6xl">{{ a.name }}</h3>
            <p class="relative mt-2 max-w-sm text-sm text-mute sm:mt-4 sm:text-base">{{ a.desc }}</p>

            <div class="relative mt-5 flex w-full flex-col gap-4 border-t border-line pt-4 sm:mt-auto sm:border-t-0 sm:pt-8 md:pt-10">
              <div class="flex items-end justify-between gap-4 sm:block">
                <div>
                  <p class="font-mono text-[0.65rem] tracking-[0.16em] text-dim uppercase sm:text-[0.68rem]">Minimum deposit</p>
                  <p class="num display mt-1 text-[clamp(2.5rem,1.7rem+4vw,5rem)] leading-none text-gold-2 sm:mt-2" :data-amt="a.deposit">{{ fmtUsd(a.deposit) }}</p>
                </div>
                <a :href="SIGNUP" class="btn btn-gold shrink-0 !px-4 text-sm sm:mt-6 sm:!px-6 sm:text-base md:mt-8">Open <span class="hidden sm:inline">{{ a.name }}</span> <PhArrowRight :size="16" aria-hidden="true" /></a>
              </div>
            </div>
          </div>

          <dl class="relative grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line bg-ink/55 p-5 sm:px-7 md:block md:border-l md:border-t-0 md:px-6 md:py-5">
            <div v-for="f in a.features.map(spec)" :key="f.k + f.v" class="flex flex-col gap-0.5 rounded-xl px-2 py-1.5 text-left transition-colors duration-200 hover:bg-ink-3/50 md:min-h-12 md:flex-row md:items-center md:gap-4 md:rounded-lg md:border-b md:border-line md:px-3 md:py-3 md:text-[0.92rem] md:last:border-b-0">
              <dt class="flex shrink-0 items-center gap-1.5 font-mono text-[0.62rem] tracking-[0.12em] text-dim uppercase md:w-24 md:text-[0.68rem]">
                <PhCheck v-if="!f.k" :size="14" weight="bold" class="text-gold" aria-hidden="true" />
                <span v-else>{{ f.k }}</span>
                <span v-if="!f.k" class="sr-only">Included</span>
              </dt>
              <dd class="text-xs leading-snug text-fg/92 sm:text-sm md:text-[0.92rem]">{{ f.v }}</dd>
            </div>
          </dl>
        </article>
      </li>
    </ol>

    <div class="wrap mt-7 flex justify-center sm:mt-9">
      <NuxtLink to="/accounts/" class="btn btn-ghost">Compare all accounts <PhArrowRight :size="16" aria-hidden="true" /></NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.acc-item { top: calc(4.4rem + env(safe-area-inset-top, 0px) + var(--i) * 0.65rem); }
@media (min-width: 768px) { .acc-item { top: calc(5.5rem + var(--i) * 1.1rem); } }
.ghost { color: transparent; -webkit-text-stroke: 1px color-mix(in oklab, var(--color-fg) 9%, transparent); }
</style>
