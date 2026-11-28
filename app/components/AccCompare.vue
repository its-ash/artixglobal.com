<script setup lang="ts">
import gsap from 'gsap'
import { PhCheck, PhArrowRight } from '@phosphor-icons/vue'
import { SIGNUP, fmtUsd } from '~/utils/site'
import { TIERS, COMPARE, type TierId } from '~/utils/pages/accounts'

const root = ref<HTMLElement | null>(null)
const selected = ref<TierId>('retail')
const activeTier = computed(() => TIERS.find(t => t.id === selected.value) ?? TIERS[0]!)
const shortName = (name: string) => name.replace(/\s+Trader$/i, '')

useMotion(root, ({ reduce, desktop }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  gsap.from(q('[data-head] > *'), { y: 30, autoAlpha: 0, stagger: 0.08, duration: 1, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
  gsap.from(q('[data-box]'), { y: 40, autoAlpha: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: q('[data-box]')[0], start: 'top 88%', once: true } })
  if (desktop) gsap.from(q('tbody tr'), { y: 16, autoAlpha: 0, stagger: 0.04, duration: 0.65, scrollTrigger: { trigger: q('[data-box]')[0], start: 'top 75%', once: true } })
})
</script>

<template>
  <section ref="root" data-scene="2" class="relative py-16 sm:py-24 md:py-32" aria-labelledby="cmp-h">
    <SideLabel n="02" text="Compare" side="end" />
    <NtHead id="cmp-h" eyebrow="Side by side" title="Compare every" em="account" />

    <div data-box class="wrap mt-6 max-w-6xl">
      <div class="md:hidden">
        <div role="tablist" aria-label="Choose account tier" class="grid grid-cols-2 gap-1.5 rounded-2xl border border-line bg-ink-2 p-1.5">
          <button
            v-for="t in TIERS"
            :id="`tab-${t.id}`"
            :key="t.id"
            type="button"
            role="tab"
            :aria-selected="selected === t.id"
            :aria-controls="`panel-${t.id}`"
            class="min-h-11 rounded-xl px-3 py-2 text-sm font-medium transition-colors"
            :class="selected === t.id ? 'bg-gold text-on-gold shadow-sm' : 'text-mute hover:text-fg active:bg-ink-3'"
            @click="selected = t.id"
          >
            {{ shortName(t.name) }}
          </button>
        </div>

        <div
          :id="`panel-${activeTier.id}`"
          role="tabpanel"
          :aria-labelledby="`tab-${activeTier.id}`"
          class="card mt-4 p-5"
        >
          <div class="flex items-end justify-between gap-4 border-b border-line pb-4">
            <div>
              <h3 class="display text-3xl text-fg">{{ activeTier.name }}</h3>
              <p class="mt-1 font-mono text-[0.65rem] tracking-[0.14em] text-dim uppercase">Min. deposit</p>
              <p class="num display mt-0.5 text-3xl text-gold-2">{{ fmtUsd(activeTier.deposit) }}</p>
            </div>
            <a :href="SIGNUP" class="btn btn-gold !min-h-11 shrink-0 !px-4 text-sm" :aria-label="`Open ${activeTier.name} account`">
              Open <PhArrowRight :size="15" aria-hidden="true" />
            </a>
          </div>
          <dl class="divide-y divide-line">
            <div v-for="r in COMPARE" :key="r.k" class="flex items-start justify-between gap-4 py-3 text-sm">
              <dt class="font-mono text-[0.68rem] tracking-[0.1em] text-dim uppercase">{{ r.k }}</dt>
              <dd class="text-right text-fg/90">
                <span v-if="r.v[activeTier.id] === true" class="inline-flex items-center gap-1.5 text-gold"><PhCheck :size="16" weight="bold" aria-hidden="true" /><span>Included</span></span>
                <span v-else-if="r.v[activeTier.id] === false" class="text-dim">Not listed</span>
                <template v-else>{{ r.v[activeTier.id] }}</template>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div class="card hidden bg-ink-2/90 md:block">
        <div class="overflow-x-auto" role="region" aria-labelledby="cmp-h" tabindex="0">
          <table class="w-full min-w-[46rem] border-collapse text-left text-[0.92rem]">
            <caption class="sr-only">Artix Global account types compared</caption>
            <thead>
              <tr class="border-b border-line-strong">
                <th scope="col" class="sticky left-0 z-10 border-r border-line bg-ink-2 p-5 align-bottom font-mono text-[0.68rem] font-normal tracking-[0.16em] text-dim uppercase">Account</th>
                <th v-for="t in TIERS" :key="t.id" scope="col" class="p-5 align-bottom font-normal">
                  <span class="display block text-2xl text-fg md:text-3xl">{{ t.name }}</span>
                  <span class="mt-2 block font-mono text-[0.65rem] tracking-[0.14em] text-dim uppercase">Min. deposit</span>
                  <span class="num display block text-3xl text-gold-2">{{ fmtUsd(t.deposit) }}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in COMPARE" :key="r.k" class="border-b border-line">
                <th scope="row" class="sticky left-0 z-10 border-r border-line bg-ink-2 px-5 py-4 font-mono text-[0.7rem] font-normal tracking-[0.12em] text-dim uppercase">{{ r.k }}</th>
                <td v-for="t in TIERS" :key="t.id" class="px-5 py-4 text-fg/90">
                  <span v-if="r.v[t.id] === true" class="inline-flex items-center gap-2 text-gold"><PhCheck :size="16" weight="bold" aria-hidden="true" /><span class="sr-only">Included</span></span>
                  <span v-else-if="r.v[t.id] === false" class="text-dim">Not listed</span>
                  <template v-else>{{ r.v[t.id] }}</template>
                </td>
              </tr>
              <tr>
                <th scope="row" class="sticky left-0 z-10 border-r border-line bg-ink-2 p-5"><span class="sr-only">Open account</span></th>
                <td v-for="t in TIERS" :key="t.id" class="p-5">
                  <a :href="SIGNUP" class="btn btn-ghost" :aria-label="`Open ${t.name} account`">Open <PhArrowRight :size="14" aria-hidden="true" /></a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </section>
</template>
