<script setup lang="ts">
import gsap from 'gsap'
import { PhPlus } from '@phosphor-icons/vue'

const { n = '06' } = defineProps<{ n?: string }>()
const root = ref<HTMLElement | null>(null)
const open = ref(0)

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  gsap.from(q('[data-head] > *'), { y: 26, autoAlpha: 0, stagger: 0.08, duration: 0.9, scrollTrigger: { trigger: el, start: 'top 76%', once: true } })
  gsap.from(q('[data-q]'), { y: 24, autoAlpha: 0, stagger: 0.055, duration: 0.85, ease: 'expo.out', scrollTrigger: { trigger: q('[data-list]')[0], start: 'top 82%', once: true } })
})

useHead({ script: [ldJson({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) })] })
</script>

<template>
  <section ref="root" data-scene="0" class="relative py-16 text-center sm:py-24 md:py-36" aria-labelledby="fq-h">
    <SideLabel :n="n" text="FAQ" />
    <div class="wrap flex flex-col items-center">
      <div data-head class="flex flex-col items-center">
        <p class="eyebrow-pill">
          <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
          FAQ
        </p>
        <h2 id="fq-h" class="display mt-4 text-[length:var(--text-h2)]">Questions, <em class="text-red-2">answered</em></h2>
        <p class="mt-4 max-w-sm text-sm text-mute sm:mt-5 sm:text-base">Need more help? Write to <a :href="`mailto:${EMAIL}`" class="text-gold-2 underline decoration-gold/40 underline-offset-4 hover:decoration-gold">{{ EMAIL }}</a>.</p>
        <div class="mt-8 h-12 w-px bg-gradient-to-b from-gold via-red/60 to-transparent sm:mt-10 sm:h-14" />
      </div>
      <div data-list class="mt-5 grid w-full max-w-3xl gap-2.5 text-left">
        <div
          v-for="(f, i) in FAQ"
          :key="f.q"
          data-q
          class="faq-row rounded-2xl border px-4 transition-colors duration-250 sm:px-6"
          :class="open === i ? 'border-gold/35 bg-ink-2/92 shadow-[0_16px_38px_-22px_rgb(6_8_10/.9)]' : 'border-line bg-ink-2/45 hover:border-line-strong hover:bg-ink-2/75'"
        >
          <h3>
            <button
              :id="`fq-b-${i}`"
              type="button"
              class="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-medium leading-snug sm:min-h-16 sm:py-5 sm:text-lg md:gap-6 md:text-[1.12rem]"
              :aria-expanded="open === i"
              :aria-controls="`fq-p-${i}`"
              @click="open = open === i ? -1 : i"
            >
              <span class="flex items-center gap-3.5">
                <span class="num hidden font-mono text-xs text-dim sm:inline">0{{ i + 1 }}</span>
                <span :class="open === i ? 'text-gold-2' : 'text-fg'">{{ f.q }}</span>
              </span>
              <span class="grid size-9 shrink-0 place-items-center rounded-full border transition-colors duration-200 sm:size-10" :class="open === i ? 'border-gold bg-gold text-on-gold' : 'border-line-strong text-mute'" aria-hidden="true">
                <PhPlus :size="15" weight="bold" class="transition-transform duration-250" :class="{ 'rotate-45': open === i }" />
              </span>
            </button>
          </h3>
          <div :id="`fq-p-${i}`" role="region" :aria-labelledby="`fq-b-${i}`" class="acc" :class="{ on: open === i }">
            <div class="acc-in min-h-0 overflow-hidden">
              <p class="max-w-2xl pb-5 pr-2 text-sm leading-relaxed text-mute sm:pb-6 sm:pl-8 sm:text-[0.95rem] md:pr-14">{{ f.a }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq-row { contain: layout style; }
.acc { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 210ms cubic-bezier(0.2, 0, 0, 1); }
.acc.on { grid-template-rows: 1fr; }
.acc:not(.on) { visibility: hidden; transition: grid-template-rows 210ms cubic-bezier(0.2, 0, 0, 1), visibility 0s 210ms; }
.acc-in { opacity: 0; transform: translate3d(0, -4px, 0); transition: opacity 160ms ease-out, transform 210ms cubic-bezier(0.2, 0, 0, 1); }
.acc.on .acc-in { opacity: 1; transform: translate3d(0, 0, 0); }
@media (prefers-reduced-motion: reduce) { .acc, .acc:not(.on), .acc-in { transition: none; transform: none; } }
</style>
