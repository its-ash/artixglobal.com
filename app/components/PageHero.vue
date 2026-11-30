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
  gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 })
    .from(q('[data-k]'), { y: 16, autoAlpha: 0, duration: 0.8 }, 0)
    .from(split.words, { yPercent: 115, duration: 1.2, stagger: 0.04 }, 0.05)
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.35)
    .from(q('[data-rule]'), { scaleY: 0, transformOrigin: 'top', duration: 1.2, ease: 'expo.inOut' }, 0.5)
  return () => split.revert()
})
</script>

<template>
  <section ref="root" :data-scene="props.scene" class="relative pb-8 pt-[calc(5.5rem+env(safe-area-inset-top,0px))] text-center sm:pt-32 md:pb-14 md:pt-44" aria-labelledby="page-h">
    <SideLabel v-if="label" :text="label" />
    <div class="wrap flex flex-col items-center">
      <p data-k class="eyebrow flex items-center gap-3">
        <span class="size-1.5 rounded-full bg-gold" aria-hidden="true" />{{ eyebrow }}<span class="size-1.5 rounded-full bg-gold" aria-hidden="true" />
      </p>
      <h1 id="page-h" data-h class="display mt-4 max-w-[16ch] text-[clamp(2.5rem,1.5rem+4.6vw,6.5rem)] sm:mt-5">
        {{ title }}<template v-if="em"> <em class="text-red-2">{{ em }}</em></template>
      </h1>
      <p v-if="lead" data-r class="mt-4 max-w-2xl text-sm leading-relaxed text-mute sm:mt-6 sm:text-base md:text-lg">{{ lead }}</p>
      <div v-if="$slots.default" data-r class="mt-7 flex w-full max-w-xs flex-col gap-2.5 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3 [&>.btn]:w-full sm:[&>.btn]:w-auto"><slot /></div>
      <BearMascot v-if="mascot" :pose="mascot" eager data-r class="mt-8 w-44 sm:mt-10 sm:w-52 md:w-60" />
      <div data-rule class="mt-8 h-12 w-px bg-gradient-to-b from-gold to-transparent sm:mt-10 sm:h-16" />
    </div>
  </section>
</template>
