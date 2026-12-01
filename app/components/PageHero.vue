<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import type { GlobalMascotPose } from '~/components/BearMascot.vue'

const props = withDefaults(defineProps<{ eyebrow: string, title: string, em?: string, lead?: string, scene?: number, label?: string, mascot?: GlobalMascotPose }>(), { scene: 0 })
const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  const split = SplitText.create(q('[data-h]'), { type: 'lines,words', mask: 'lines', linesClass: 'pb-[0.06em]' })
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.08 })
    .from(q('[data-glow]'), { scale: 0.82, autoAlpha: 0, duration: 1.4 }, 0)
    .from(q('[data-k]'), { y: 18, scale: 0.94, autoAlpha: 0, duration: 0.85 }, 0.04)
    .from(split.words, { yPercent: 118, rotateX: -24, transformPerspective: 800, duration: 1.15, stagger: 0.04 }, 0.1)
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, duration: 0.95, stagger: 0.08 }, 0.34)
    .from(q('[data-rule]'), { scaleY: 0, transformOrigin: 'top', duration: 1.1, ease: 'expo.inOut' }, 0.48)
  return () => split.revert()
})
</script>

<template>
  <section ref="root" :data-scene="props.scene" class="relative isolate overflow-hidden pb-10 pt-[calc(5.75rem+env(safe-area-inset-top,0px))] text-center sm:pt-32 md:pb-16 md:pt-44" aria-labelledby="page-h">
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div data-glow class="ph-glow absolute left-1/2 top-0 h-[32rem] w-[min(92vw,64rem)] -translate-x-1/2 rounded-full" />
      <div class="ph-grid absolute inset-0" />
    </div>
    <SideLabel v-if="label" :text="label" />
    <div class="wrap flex flex-col items-center">
      <p data-k class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        {{ eyebrow }}
      </p>
      <h1 id="page-h" data-h class="display mt-5 max-w-[16ch] text-[clamp(2.5rem,1.5rem+4.6vw,6.5rem)] sm:mt-6">
        {{ title }}<template v-if="em"> <em class="text-red-2">{{ em }}</em></template>
      </h1>
      <p v-if="lead" data-r class="mt-4 max-w-2xl text-sm leading-relaxed text-mute sm:mt-6 sm:text-base md:text-lg">{{ lead }}</p>
      <div v-if="$slots.default" data-r class="mt-7 flex w-full max-w-xs flex-col gap-2.5 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3 [&>.btn]:w-full sm:[&>.btn]:w-auto"><slot /></div>
      <BearMascot v-if="mascot" :pose="mascot" eager data-r class="float-ambient mt-8 w-44 sm:mt-10 sm:w-52 md:w-60" />
      <div data-rule class="mt-8 h-14 w-px bg-gradient-to-b from-gold via-red/60 to-transparent sm:mt-10 sm:h-16" />
    </div>
  </section>
</template>

<style scoped>
.ph-glow {
  background:
    radial-gradient(ellipse 56% 52% at 50% 18%, color-mix(in oklab, var(--color-gold) 11%, transparent), transparent 72%),
    radial-gradient(ellipse 38% 36% at 64% 26%, color-mix(in oklab, var(--color-red) 7%, transparent), transparent 70%);
}
.ph-grid {
  background-image: linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 68% 60% at 50% 24%, #0a0b0d 10%, transparent 78%);
  opacity: 0.42;
}
</style>
