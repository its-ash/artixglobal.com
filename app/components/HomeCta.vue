<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { PhArrowRight } from '@phosphor-icons/vue'

const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  const split = SplitText.create(q('[data-h]'), { type: 'lines,words', mask: 'lines', linesClass: 'pb-[0.06em]' })
  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 68%', once: true } })
    .from(split.words, { yPercent: 118, rotateX: -22, transformPerspective: 800, duration: 1.15, stagger: 0.045, ease: 'expo.out' })
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, stagger: 0.08, duration: 0.95 }, 0.34)
  gsap.fromTo(q('[data-frame]'), { scale: 0.93 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true } })
  gsap.fromTo(q('[data-mascot]'), { yPercent: 16 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'center center', scrub: true } })
  return () => split.revert()
})
</script>

<template>
  <section ref="root" data-scene="4" class="wrap pb-16 sm:pb-24 md:pb-32" aria-labelledby="cta-h">
    <div data-frame class="beam-shell group rounded-[1.6rem] shadow-[0_32px_72px_-26px_rgb(6_8_10/.94)] sm:rounded-[2rem]">
      <div class="relative z-10 isolate overflow-hidden rounded-[calc(1.6rem-1px)] bg-ink sm:rounded-[calc(2rem-1px)]">
        <span class="shimmer-rule pointer-events-none absolute inset-x-0 top-0 z-20" aria-hidden="true" />
        <span class="shimmer-rule rev pointer-events-none absolute inset-x-0 bottom-0 z-20" aria-hidden="true" />
        <ClientOnly><GoldField /></ClientOnly>
        <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(10_11_13/.64),rgb(10_11_13/.28)_72%)]" />
        <div class="relative flex min-h-[25rem] flex-col items-center justify-center px-5 py-14 text-center sm:min-h-[32rem] sm:px-6 sm:py-20 md:min-h-[38rem]">
          <p data-r class="eyebrow-pill">
            <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
            Start with $50
          </p>
          <h2 id="cta-h" data-h class="display mt-5 max-w-[13ch] text-[length:var(--text-h2)] sm:mt-6">Get instant access to <em class="text-red-2">global markets</em></h2>
          <p data-r class="mt-4 max-w-xl text-sm text-fg/84 sm:mt-6 sm:text-base">Deposit from $50. Low spreads, leverage up to 1:200* and institutional-grade tools.</p>
          <div data-r class="mt-7 flex w-full max-w-xs flex-col gap-2.5 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-3">
            <a v-magnetic :href="SIGNUP" class="btn btn-gold btn-lg w-full sm:w-auto">Open Account <PhArrowRight :size="18" aria-hidden="true" /></a>
            <a :href="SIGNUP" class="btn btn-ghost btn-lg w-full !bg-ink/75 sm:w-auto">Try Demo Account</a>
          </div>
          <p data-r class="mt-6 text-xs text-fg/65 sm:mt-8">*Leverage depends on account type and instrument.</p>
        </div>
        <div data-mascot class="pointer-events-none absolute bottom-0 right-6 hidden md:block lg:right-12">
          <BearMascot decorative class="cta-bear w-48 lg:w-56" />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cta-bear {
  translate: 0 1.4rem;
  transition: translate 650ms var(--ease-out-expo);
}
@media (hover: hover) { .group:hover .cta-bear { translate: 0 0.35rem; } }
@media (prefers-reduced-motion: reduce) { .cta-bear { transition: none; translate: 0 0.5rem; } }
</style>
