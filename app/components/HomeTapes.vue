<script setup lang="ts">
import gsap from 'gsap'

const A = ['Forex', 'Precious Metals', 'Commodities', 'Stocks', 'Indices', 'Crypto']
const B = ['Raw spreads from 0.0 pips', 'Leverage up to 1:200', 'Start with $50', 'nTrader for Windows and Mobile']
const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 0.55 } })
  tl.fromTo(q('[data-a]'), { xPercent: 0 }, { xPercent: -35, ease: 'none' }, 0)
    .fromTo(q('[data-b]'), { xPercent: -35 }, { xPercent: 0, ease: 'none' }, 0)
    .fromTo(q('[data-ta]'), { rotate: -1.5 }, { rotate: -6.5, ease: 'none' }, 0)
    .fromTo(q('[data-tb]'), { rotate: 1.5 }, { rotate: 6.5, ease: 'none' }, 0)
})
</script>

<template>
  <section ref="root" data-scene="2" class="relative grid h-[44vw] max-h-[34rem] min-h-[14rem] place-items-center overflow-hidden sm:h-[52vw] sm:min-h-[18rem]" aria-label="Markets and conditions">
    <div data-tb class="tape tape-back absolute w-[132%] border-y border-line-strong bg-ink-2/95 py-2.5 sm:py-3.5 md:py-5">
      <div data-b class="flex w-max gap-6 whitespace-nowrap sm:gap-10">
        <span v-for="k in 3" :key="k" class="flex gap-6 sm:gap-10" :aria-hidden="k > 1">
          <span v-for="t in B" :key="t" class="outline-text display flex items-center gap-6 text-[clamp(1.65rem,5vw,4.5rem)] sm:gap-10">
            {{ t }}<span class="sep-back text-[0.42em] text-red">◆</span>
          </span>
        </span>
      </div>
    </div>
    <div data-ta class="tape tape-front absolute w-[132%] overflow-hidden py-2.5 text-on-gold sm:py-3.5 md:py-5">
      <div data-a class="relative flex w-max gap-6 whitespace-nowrap sm:gap-10">
        <span v-for="k in 3" :key="k" class="flex gap-6 sm:gap-10" :aria-hidden="k > 1">
          <span v-for="t in A" :key="t" class="display flex items-center gap-6 text-[clamp(1.65rem,5vw,4.5rem)] sm:gap-10">
            {{ t }}<span class="text-[0.38em] opacity-45">◆</span>
          </span>
        </span>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tape { will-change: transform; }
.tape-back {
  box-shadow: 0 24px 48px -18px rgb(6 8 10 / 0.85);
}
.tape-front {
  background: linear-gradient(95deg, color-mix(in oklab, var(--color-gold) 92%, var(--color-gold-deep)), var(--color-gold) 45%, color-mix(in oklab, var(--color-gold-2) 40%, var(--color-gold)) 75%, var(--color-gold));
  box-shadow:
    0 1px 0 rgb(232 238 233 / 0.45) inset,
    0 -1px 0 color-mix(in oklab, var(--color-gold-deep) 55%, transparent) inset,
    0 24px 60px -16px rgb(6 8 10 / 0.92),
    0 0 42px -18px color-mix(in oklab, var(--color-gold) 45%, transparent);
}
.tape-front::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(110deg, transparent 35%, rgb(232 238 233 / 0.28) 50%, transparent 65%);
  will-change: transform;
  transform: translate3d(-100%, 0, 0);
  animation: ribbon-glint 7s var(--ease-out-expo) infinite;
}
.outline-text { color: transparent; -webkit-text-stroke: 1px color-mix(in oklab, var(--color-fg) 84%, transparent); }
.sep-back { -webkit-text-stroke: 0; }

@keyframes ribbon-glint {
  0% { transform: translate3d(-100%, 0, 0); }
  45%, 100% { transform: translate3d(100%, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  [data-ta] { rotate: -5deg; }
  [data-tb] { rotate: 5deg; }
  .tape-front::after { animation: none; }
}
@media (prefers-reduced-transparency: reduce) { [data-tb] { background: var(--color-ink); backdrop-filter: none; } }
</style>
