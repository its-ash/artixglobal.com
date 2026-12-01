<script setup lang="ts">
import type { Component } from 'vue'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PhArrowUpRight, PhDesktop, PhDeviceMobile } from '@phosphor-icons/vue'
import BrandNtrader from '~/components/icons/BrandNtrader.vue'
import BrandChrome from '~/components/icons/BrandChrome.vue'
import type { DlIcon } from '~/utils/site'

const ICON: Record<DlIcon, Component> = { desktop: PhDesktop, web: BrandChrome, mobile: PhDeviceMobile }
const CAPS = ['FIX API Bridge', 'Integrated CRM', 'Multi-Device Sync']
const CYCLE = 2.2

const root = ref<HTMLElement | null>(null)
const live = ref(-1)

const local = (href: string) => href.startsWith('/')
const label = (o: { label: string, href: string }) => `nTrader for ${o.label}${local(o.href) ? '' : ' (opens in a new tab)'}`

useMotion(root, ({ reduce, fine }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  gsap.from(q('[data-up]'), { y: 28, autoAlpha: 0, stagger: 0.08, duration: 0.95, scrollTrigger: { trigger: el, start: 'top 75%', once: true } })
  gsap.from(q('.p-card'), { y: 64, scale: 0.96, autoAlpha: 0, duration: 1.15, ease: 'expo.out', scrollTrigger: { trigger: q('.p-card')[0], start: 'top 86%', once: true } })
  gsap.from(q('.p-opt'), { y: 32, scale: 0.96, autoAlpha: 0, stagger: 0.08, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: q('.p-card')[0], start: 'top 72%', once: true } })
  gsap.fromTo(q('[data-ghost]'), { xPercent: 8 }, { xPercent: -8, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } })

  let loop: gsap.core.Tween | undefined
  const next = () => {
    live.value = (live.value + 1) % NTRADER.opts.length
    loop = gsap.delayedCall(CYCLE, next)
  }
  const run = (on: boolean) => {
    loop?.kill()
    live.value = -1
    if (on) loop = gsap.delayedCall(0.6, next)
  }
  const auto = fine ? undefined : ScrollTrigger.create({ trigger: q('.p-card')[0], start: 'top 70%', end: 'bottom 30%', onToggle: s => run(s.isActive) })
  return () => { loop?.kill(); auto?.kill(); live.value = -1 }
})
</script>

<template>
  <section id="platform" ref="root" data-scene="4" class="relative isolate overflow-hidden py-16 sm:py-24 md:py-36" aria-labelledby="pf-h">
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div class="grid-lines absolute inset-0" />
      <div data-ghost class="absolute inset-x-0 top-[42%] grid justify-items-center will-change-transform">
        <span class="display whitespace-nowrap text-[clamp(7rem,26vw,24rem)] leading-none text-fg/[0.05]">nTrader</span>
      </div>
    </div>
    <SideLabel n="03" text="Platforms" />

    <div class="wrap flex flex-col items-center text-center">
      <p data-up class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        nTrader Terminal
      </p>
      <h2 id="pf-h" data-up class="display mt-4 max-w-[16ch] text-[length:var(--text-h2)]">Built for precision, speed and <em class="text-red-2">simplicity</em></h2>
      <p data-up class="mt-4 max-w-2xl text-sm text-mute sm:mt-6 sm:text-base">Trade on nTrader. Get it on your device.</p>
    </div>

    <div class="wrap mt-8 md:mt-11">
      <div class="p-card beam-shell w-full rounded-[1.6rem] shadow-[0_32px_72px_-28px_rgb(6_8_10/.92)] sm:rounded-[2rem]">
        <div class="relative z-10 isolate w-full overflow-hidden rounded-[calc(1.6rem-1px)] bg-ink p-4 text-fg sm:rounded-[calc(2rem-1px)] sm:p-8 lg:p-12">
          <span class="shimmer-rule pointer-events-none absolute inset-x-0 top-0 z-20" aria-hidden="true" />
          <span class="shimmer-rule rev pointer-events-none absolute inset-x-0 bottom-0 z-20" aria-hidden="true" />
          <ClientOnly><PlatformField /></ClientOnly>
          <span class="p-shade pointer-events-none absolute inset-0 -z-[5]" aria-hidden="true" />

          <div class="relative flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
            <div class="flex flex-col items-center gap-4 sm:gap-5 lg:flex-row">
              <div class="float-ambient rounded-2xl border border-line-strong bg-ink-2/92 p-2.5">
                <BrandNtrader :size="56" class="block shrink-0 sm:size-16" aria-hidden="true" />
              </div>
              <div>
                <p class="display text-3xl sm:text-4xl md:text-5xl">{{ NTRADER.label }}</p>
                <p class="mt-2 max-w-md text-sm leading-relaxed text-fg/80 md:text-base">{{ NTRADER.desc }}</p>
              </div>
            </div>
            <ul class="flex flex-wrap justify-center gap-2 lg:justify-end">
              <li v-for="c in CAPS" :key="c" class="rounded-full border border-gold/25 bg-ink-2/92 px-3 py-1.5 font-mono text-[0.68rem] tracking-wider text-gold-2 uppercase">{{ c }}</li>
            </ul>
          </div>

          <div class="shimmer-rule my-6 sm:my-8 lg:my-10" />

          <ul class="grid w-full gap-3 sm:grid-cols-3 sm:gap-4">
            <li v-for="(o, i) in NTRADER.opts" :key="o.id" class="p-opt min-w-0">
              <NuxtLink
                :to="o.href"
                :external="!local(o.href)"
                :target="local(o.href) ? undefined : '_blank'"
                :rel="local(o.href) ? undefined : 'noopener noreferrer'"
                class="dl relative isolate flex h-full items-center gap-3.5 overflow-hidden rounded-[1.15rem] border border-line-strong bg-ink/88 p-4 text-left sm:min-h-[14.5rem] sm:flex-col sm:items-start sm:justify-between sm:gap-4 sm:rounded-[1.3rem] sm:p-6"
                :data-live="live === i || undefined"
                :aria-label="label(o)"
              >
                <span class="dl-glow pointer-events-none absolute inset-0 -z-[1]" aria-hidden="true" />
                <component :is="ICON[o.icon]" :size="170" weight="thin" class="dl-ghost pointer-events-none absolute -bottom-10 -right-10 -z-[1] max-sm:-bottom-8 max-sm:size-28" aria-hidden="true" />
                <span class="dl-ico relative grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line-strong bg-ink-2 text-gold-2 sm:size-14">
                  <component :is="ICON[o.icon]" :size="24" weight="duotone" class="dl-i1" aria-hidden="true" />
                  <component :is="ICON[o.icon]" :size="24" weight="fill" class="dl-i2 absolute" aria-hidden="true" />
                </span>
                <span class="min-w-0 flex-1 sm:flex-none">
                  <span class="block font-mono text-[0.65rem] tracking-[0.16em] text-fg/60 uppercase max-sm:hidden">Launch</span>
                  <span class="block text-base font-semibold sm:mt-1 sm:font-[family-name:var(--font-display)] sm:text-3xl sm:font-normal sm:leading-none sm:tracking-[-0.02em]">{{ o.label }}</span>
                  <span class="mt-0.5 block line-clamp-2 text-xs text-fg/75 sm:truncate sm:text-sm">{{ o.title }}</span>
                </span>
                <span class="dl-arrow grid size-11 shrink-0 place-items-center rounded-full border border-line-strong text-fg/80 sm:absolute sm:right-5 sm:top-5 sm:size-10" aria-hidden="true">
                  <PhArrowUpRight :size="16" weight="bold" />
                </span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.grid-lines {
  background-image: linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px);
  background-size: 64px 64px;
  mask-image: radial-gradient(ellipse 75% 70% at 50% 40%, #0a0b0d 30%, transparent 85%);
}
.p-shade { background: linear-gradient(180deg, color-mix(in oklab, var(--color-ink) 72%, transparent), color-mix(in oklab, var(--color-ink) 18%, transparent) 55%, color-mix(in oklab, var(--color-ink) 62%, transparent)); }

.dl {
  box-shadow: 0 1px 0 rgb(232 238 233 / 0.08) inset, 0 16px 36px -22px rgb(6 8 10 / 0.88);
  transition: border-color 260ms ease, translate 360ms var(--ease-out-expo), scale 160ms var(--ease-out-quart), box-shadow 300ms ease;
}
.dl:active { scale: 0.98; }
.dl-glow { opacity: 0; background: radial-gradient(120% 90% at 50% 100%, color-mix(in oklab, var(--color-gold) 22%, transparent), transparent 62%); transition: opacity 360ms ease; }
.dl-ghost { opacity: 0.08; transition: opacity 500ms ease, rotate 700ms var(--ease-out-expo), scale 700ms var(--ease-out-expo), translate 700ms var(--ease-out-expo); }
.dl-ico, .dl-arrow { transition: background-color 240ms ease, border-color 240ms ease, color 240ms ease, rotate 420ms var(--ease-out-expo), translate 360ms var(--ease-out-expo), scale 420ms var(--ease-out-expo); }
.dl-i1, .dl-i2 { transition: translate 420ms var(--ease-out-expo), opacity 240ms ease; }
.dl-i2 { translate: 0 140%; opacity: 0; }

.dl[data-live] { border-color: color-mix(in oklab, var(--color-gold) 65%, transparent); translate: 0 -4px; }
.dl[data-live] .dl-glow { opacity: 1; }
.dl[data-live] .dl-ghost { opacity: 0.24; rotate: -10deg; scale: 1.08; translate: -6px -6px; }
.dl[data-live] .dl-ico { background: var(--color-gold); border-color: var(--color-gold); color: var(--color-on-gold); rotate: -6deg; scale: 1.06; }
.dl[data-live] .dl-i1 { translate: 0 -140%; opacity: 0; }
.dl[data-live] .dl-i2 { translate: 0 0; opacity: 1; }
.dl[data-live] .dl-arrow { background: var(--color-gold); border-color: var(--color-gold); color: var(--color-on-gold); translate: 2px -2px; }

@media (hover: hover) and (pointer: fine) {
  .dl:hover {
    border-color: color-mix(in oklab, var(--color-gold) 65%, transparent);
    translate: 0 -4px;
    box-shadow: 0 1px 0 rgb(232 238 233 / 0.14) inset, 0 22px 44px -20px color-mix(in oklab, var(--color-gold) 32%, rgb(6 8 10));
  }
  .dl:hover .dl-glow { opacity: 1; }
  .dl:hover .dl-ghost { opacity: 0.24; rotate: -10deg; scale: 1.08; translate: -6px -6px; }
  .dl:hover .dl-ico { background: var(--color-gold); border-color: var(--color-gold); color: var(--color-on-gold); rotate: -6deg; scale: 1.06; }
  .dl:hover .dl-i1 { translate: 0 -140%; opacity: 0; }
  .dl:hover .dl-i2 { translate: 0 0; opacity: 1; }
  .dl:hover .dl-arrow { background: var(--color-gold); border-color: var(--color-gold); color: var(--color-on-gold); translate: 2px -2px; }
}

@media (prefers-reduced-transparency: reduce) { .dl { background: var(--color-ink-2); backdrop-filter: none; } }
@media (prefers-reduced-motion: reduce) {
  .dl, .dl-ghost, .dl-ico, .dl-arrow, .dl-i1, .dl-i2 { transition-property: opacity, background-color, border-color, color; }
  .dl:hover, .dl:active, .dl:hover .dl-ghost, .dl:hover .dl-ico, .dl:hover .dl-arrow { translate: none; rotate: none; scale: none; }
  .dl:hover .dl-i1, .dl:hover .dl-i2 { translate: 0 0; }
}
</style>
