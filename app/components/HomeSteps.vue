<script setup lang="ts">
import gsap from 'gsap'
import { PhArrowRight } from '@phosphor-icons/vue'
import type { GlobalMascotPose } from './BearMascot.vue'

const POSES: GlobalMascotPose[] = ['signup', 'verify', 'trade']
const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  q('[data-seg]').forEach((s) => {
    gsap.fromTo(s, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: s.parentElement, start: 'top 80%', end: 'bottom 45%', scrub: 0.4 } })
  })
  q('[data-step]').forEach((s) => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: s, start: 'top 78%', once: true } })
    tl.from(s.querySelector('[data-dot]'), { scale: 0, rotate: -180, duration: 0.8, ease: 'back.out(1.8)' }, 0)
      .fromTo(s.querySelector('[data-ripple]'), { scale: 0.65, autoAlpha: 0.8 }, { scale: 1.85, autoAlpha: 0, duration: 1.05, ease: 'power2.out' }, 0.15)
      .from(s.querySelector('[data-card]'), { y: 32, scale: 0.96, autoAlpha: 0, duration: 0.9, ease: 'expo.out' }, 0.12)
      .from(s.querySelectorAll('[data-in]'), { y: 18, autoAlpha: 0, stagger: 0.07, duration: 0.8 }, 0.22)

    const bear = s.querySelector('[data-bear]')
    if (bear) {
      gsap.fromTo(bear, { yPercent: 10 }, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'bottom top', scrub: true } })
    }
  })
  gsap.from(q('[data-head] > *'), { y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.95, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
})
</script>

<template>
  <section ref="root" data-scene="1" class="relative isolate overflow-hidden border-y border-line bg-ink/50 py-16 sm:py-24 md:py-36" aria-labelledby="st-h">
    <div class="steps-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[28rem]" aria-hidden="true" />
    <SideLabel n="05" text="Get started" />
    <div data-head class="wrap flex flex-col items-center text-center">
      <p class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        Three easy steps
      </p>
      <h2 id="st-h" class="display mt-4 max-w-[14ch] text-[length:var(--text-h2)]">Open your account in <em class="text-red-2">minutes</em></h2>
    </div>

    <ol class="wrap mt-12 flex max-w-5xl flex-col items-center text-center sm:mt-16 md:mt-20">
      <li v-for="(s, i) in STEPS" :key="s.n" data-step class="relative flex w-full flex-col items-center md:grid md:grid-cols-[1fr_auto_1fr] md:items-center md:gap-x-10">
        <div class="relative grid place-items-center md:col-start-2 md:row-start-1">
          <span data-ripple class="pointer-events-none absolute size-14 rotate-45 border border-gold/60 opacity-0 sm:size-16" aria-hidden="true" />
          <span data-dot class="node-diamond relative grid size-12 rotate-45 place-items-center border border-gold bg-ink-2 sm:size-14">
            <span class="-rotate-45 font-mono text-xs font-medium text-gold-2 sm:text-sm">{{ s.n }}</span>
          </span>
        </div>

        <div
          v-spot
          data-card
          class="card spot relative mt-5 flex w-full max-w-md flex-col items-center p-6 text-center md:row-start-1 md:mt-0 md:max-w-none md:p-8"
          :class="i % 2 ? 'md:col-start-3 md:items-start md:text-left' : 'md:col-start-1 md:items-end md:text-right'"
        >
          <span class="display pointer-events-none absolute -top-5 select-none text-[6.5rem] leading-none text-fg/[0.04] sm:-top-7 sm:text-[8.5rem]" :class="i % 2 ? 'right-4' : 'left-4'" aria-hidden="true">{{ s.n }}</span>
          <span data-in class="font-mono text-[0.68rem] tracking-[0.18em] text-gold uppercase">Step {{ s.n }}</span>
          <h3 data-in class="display relative mt-2 text-3xl sm:text-4xl">{{ s.title }}</h3>
          <p data-in class="relative mt-2.5 max-w-sm text-sm leading-relaxed text-mute sm:mt-3 sm:text-[0.95rem]">{{ s.body }}</p>
        </div>

        <div
          data-bear
          class="mt-4 flex justify-center sm:mt-6 md:row-start-1 md:mt-0"
          :class="i % 2 ? 'md:col-start-1 md:justify-end' : 'md:col-start-3 md:justify-start'"
        >
          <BearMascot :pose="POSES[i] ?? 'stand'" decorative class="w-32 sm:w-40 md:w-48" />
        </div>

        <div v-if="i < STEPS.length - 1" class="my-5 h-12 w-px bg-line sm:my-7 sm:h-16 md:col-start-2 md:row-start-2 md:my-3 md:h-28 md:justify-self-center">
          <div data-seg class="h-full w-full origin-top bg-gradient-to-b from-gold via-gold-2 to-red" />
        </div>
      </li>
    </ol>

    <div class="wrap mt-12 flex justify-center sm:mt-16 md:mt-20">
      <a v-magnetic :href="SIGNUP" class="btn btn-gold btn-lg w-full max-w-xs sm:w-auto sm:max-w-none">Open Account <PhArrowRight :size="18" aria-hidden="true" /></a>
    </div>
  </section>
</template>

<style scoped>
.steps-glow {
  background: radial-gradient(ellipse 55% 65% at 50% 0%, color-mix(in oklab, var(--color-gold) 8%, transparent), transparent 72%);
}
.node-diamond {
  box-shadow: 0 0 28px -6px color-mix(in oklab, var(--color-gold) 55%, transparent);
}
</style>
