<script setup lang="ts">
import gsap from 'gsap'
import { PhArrowUpRight, PhEnvelopeSimple, PhFilePdf, PhWarning } from '@phosphor-icons/vue'
import { DOCS, EMAIL, RISK } from '~/utils/site'
import { LEGAL } from '~/utils/pages/partners'

const root = ref<HTMLElement | null>(null)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  gsap.from(q('[data-head] > *'), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
  gsap.from(q('[data-doc]'), { y: 30, autoAlpha: 0, stagger: 0.07, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: q('[data-list]')[0], start: 'top 82%', once: true } })
  gsap.from(q('[data-aside] > *'), { y: 30, autoAlpha: 0, stagger: 0.1, duration: 1, scrollTrigger: { trigger: q('[data-aside]')[0], start: 'top 85%', once: true } })
})
</script>

<template>
  <section ref="root" data-scene="2" class="relative pb-16 sm:pb-24 md:pb-36" aria-labelledby="lg-h">
    <SideLabel n="01" text="Documents" />
    <PtHead id="lg-h" :copy="LEGAL.head" />
    <div class="wrap mt-6 grid max-w-6xl gap-8 lg:grid-cols-[1fr_22rem]">
      <ol data-list class="flex flex-col">
        <li v-for="(d, i) in DOCS" :key="d.href" data-doc class="border-b border-line first:border-t">
          <a
            :href="d.href" target="_blank" rel="noopener noreferrer" :aria-label="`${d.label} (PDF, opens in a new tab)`"
            class="group flex min-h-20 items-center gap-3.5 py-4 sm:gap-5 sm:py-5 md:gap-8"
          >
            <span class="num w-6 shrink-0 font-mono text-xs text-red-2 sm:w-8 sm:text-sm">{{ String(i + 1).padStart(2, '0') }}</span>
            <PhFilePdf :size="24" weight="duotone" class="shrink-0 text-gold sm:size-[26px]" aria-hidden="true" />
            <span class="min-w-0 flex-1">
              <span class="display block text-xl transition-colors duration-300 group-hover:text-gold-2 sm:text-2xl md:text-3xl">{{ d.label }}</span>
              <span class="mt-0.5 block font-mono text-[0.65rem] tracking-[0.16em] text-dim uppercase sm:hidden">PDF document</span>
            </span>
            <span class="hidden font-mono text-xs tracking-[0.2em] text-dim uppercase sm:block">PDF</span>
            <span class="grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-mute transition-colors duration-300 group-hover:border-gold group-hover:bg-gold group-hover:text-on-gold sm:size-10" aria-hidden="true">
              <PhArrowUpRight :size="16" weight="bold" />
            </span>
          </a>
        </li>
      </ol>
      <aside data-aside class="flex flex-col gap-5">
        <div class="card p-6 sm:p-7">
          <PhEnvelopeSimple :size="26" weight="duotone" class="text-gold" aria-hidden="true" />
          <h3 class="display mt-4 text-3xl sm:mt-5">{{ LEGAL.support.title }}</h3>
          <p class="mt-3 text-sm text-mute sm:text-base">
            {{ LEGAL.support.body }}
            <a :href="`mailto:${EMAIL}`" class="text-gold-2 underline decoration-gold/40 underline-offset-4 hover:decoration-gold">{{ EMAIL }}</a>.
          </p>
        </div>
        <div class="card border-red/30 p-6 sm:p-7">
          <PhWarning :size="26" weight="duotone" class="text-red-2" aria-hidden="true" />
          <h3 class="mt-4 font-mono text-xs tracking-[0.2em] text-red-2 uppercase sm:mt-5">{{ LEGAL.risk }}</h3>
          <p class="mt-3 text-sm leading-relaxed text-mute">{{ RISK }}</p>
        </div>
      </aside>
    </div>
  </section>
</template>
