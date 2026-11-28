<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { PhArrowRight } from '@phosphor-icons/vue'

const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  const split = SplitText.create(q('[data-h]'), { type: 'lines,words', mask: 'lines', linesClass: 'pb-[0.06em]' })
  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 65%', once: true } })
    .from(split.words, { yPercent: 115, duration: 1.2, stagger: 0.05, ease: 'expo.out' })
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, stagger: 0.08, duration: 1 }, 0.4)
  gsap.fromTo(q('[data-frame]'), { scale: 0.92 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 30%', scrub: true } })
  return () => split.revert()
})
</script>

<template>
  <section ref="root" data-scene="4" class="wrap pb-16 sm:pb-24 md:pb-32" aria-labelledby="cta-h">
    <div data-frame class="group relative isolate overflow-hidden rounded-[1.5rem] border border-line sm:rounded-[2rem]">
      <ClientOnly><GoldField /></ClientOnly>
      <div class="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgb(10_11_13/.58),rgb(10_11_13/.24)_70%)]" />
      <div class="relative flex min-h-[25rem] flex-col items-center justify-center px-5 py-14 text-center sm:min-h-[32rem] sm:px-6 sm:py-20 md:min-h-[38rem]">
        <p data-r class="eyebrow">Start with $50</p>
        <h2 id="cta-h" data-h class="display mt-4 max-w-[13ch] text-[length:var(--text-h2)] sm:mt-5">Get instant access to <em class="text-red-2">global markets</em></h2>
        <p data-r class="mt-4 max-w-xl text-sm text-fg/80 sm:mt-6 sm:text-base">Deposit from $50. Low spreads, leverage up to 1:200* and institutional-grade tools.</p>
        <div data-r class="mt-7 flex w-full max-w-xs flex-col gap-2.5 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-3">
          <a v-magnetic :href="SIGNUP" class="btn btn-gold btn-lg w-full sm:w-auto">Open Account <PhArrowRight :size="18" aria-hidden="true" /></a>
          <a :href="SIGNUP" class="btn btn-ghost btn-lg w-full bg-ink/40 sm:w-auto">Try Demo Account</a>
        </div>
        <p data-r class="mt-6 text-xs text-fg/60 sm:mt-8">*Leverage depends on account type and instrument.</p>
      </div>
      <BearMascot decorative class="pointer-events-none absolute right-6 bottom-0 hidden w-48 translate-y-6 transition-transform duration-700 ease-out group-hover:translate-y-2 md:block lg:right-12 lg:w-56 motion-reduce:transition-none" />
    </div>
  </section>
</template>
