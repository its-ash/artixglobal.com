<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { PhLightning, PhShieldCheck, PhCrosshair, PhArrowUpRight } from '@phosphor-icons/vue'

const root = ref<HTMLElement | null>(null)

const PILLARS = [
  { icon: PhLightning, tag: 'FIX API', t: 'Speed', d: 'Ultra-fast order execution on nTrader, with deep liquidity through a FIX API bridge.' },
  { icon: PhShieldCheck, tag: 'Segregated', t: 'Reliability', d: 'A secure, scalable platform with safeguarded client funds and clear risk policies.' },
  { icon: PhCrosshair, tag: '0.0 Pips', t: 'Precision', d: 'Raw spreads from 0.0 pips and advanced charting, exactly where it matters.' }
]

useMotion(root, ({ reduce }, el) => {
  if (reduce) return
  const q = gsap.utils.selector(el)
  const split = SplitText.create(q('[data-say]'), { type: 'words' })
  gsap.from(q('[data-k]'), { y: 18, scale: 0.94, autoAlpha: 0, duration: 0.85, scrollTrigger: { trigger: el, start: 'top 80%', once: true } })
  gsap.fromTo(q('[data-vline]'), { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 78%', end: 'top 25%', scrub: true } })
  gsap.fromTo(split.words, { opacity: 0.14 }, {
    opacity: 1, stagger: 0.08, ease: 'none',
    scrollTrigger: { trigger: q('[data-say]')[0], start: 'top 82%', end: 'bottom 48%', scrub: 0.55 }
  })
  gsap.from(q('[data-sub]'), { y: 20, autoAlpha: 0, stagger: 0.1, duration: 0.9, scrollTrigger: { trigger: q('[data-sub]')[0], start: 'top 88%', once: true } })
  q('[data-p]').forEach((p, idx) => {
    gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 88%', once: true }, delay: idx * 0.08 })
      .from(p, { y: 40, scale: 0.96, autoAlpha: 0, duration: 0.95, ease: 'expo.out' }, 0)
      .from(p.querySelector('[data-rule]'), { scaleX: 0, transformOrigin: 'left', duration: 1.05, ease: 'expo.inOut' }, 0.12)
      .from(p.querySelectorAll('[data-in]'), { y: 18, autoAlpha: 0, stagger: 0.06, duration: 0.75, ease: 'power3.out' }, 0.22)
  })
  return () => split.revert()
})
</script>

<template>
  <section ref="root" data-scene="1" class="relative isolate overflow-hidden py-16 text-center sm:py-24 md:py-40" aria-labelledby="why-h">
    <div class="why-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-[34rem]" aria-hidden="true" />
    <SideLabel n="01" text="Why Artix" />
    <div class="wrap flex flex-col items-center">
      <h2 id="why-h" data-k class="eyebrow-pill">
        <span class="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
        Why trade with Artix
      </h2>
      <div class="my-6 h-14 w-px bg-line sm:my-8 sm:h-20 md:h-28"><div data-vline class="h-full w-full origin-top bg-gradient-to-b from-gold via-gold-2 to-red" /></div>
      <p data-say class="display max-w-5xl text-[length:var(--text-h3)] leading-[1.12] md:text-[clamp(2rem,1rem+2.6vw,3.6rem)]">
        Join professional traders and access forex, shares and indices with a broker built on
        <em class="text-red-2">proven industry experience</em> and a passion for innovation.
      </p>
      <p data-sub class="mt-7 max-w-2xl text-sm leading-relaxed text-mute sm:mt-10 sm:text-base">
        At Artix, we created a trading environment for real-world performance. Whether you are new to the markets or you scale advanced strategies, the nTrader platform gives you speed, reliability and precision.
      </p>
      <NuxtLink data-sub to="/about-us/" class="group mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-line-strong bg-ink-2/70 px-5 text-sm font-medium text-gold-2 transition-colors hover:border-gold/50 hover:bg-gold/10 sm:mt-7">
        About Artix Global
        <PhArrowUpRight :size="16" class="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
      </NuxtLink>
    </div>

    <ul class="wrap mt-14 grid max-w-6xl gap-4 sm:mt-20 sm:gap-5 md:mt-28 md:grid-cols-3 md:gap-6">
      <li
        v-for="(p, i) in PILLARS"
        :key="p.t"
        v-spot
        data-p
        class="pillar card spot group flex flex-col items-start p-6 text-left sm:p-8"
      >
        <div data-rule class="pillar-beam pointer-events-none absolute inset-x-0 top-0 h-[1.5px]" aria-hidden="true" />
        <div class="pillar-halo pointer-events-none absolute -right-16 -top-16 size-48 rounded-full" aria-hidden="true" />

        <div data-in class="relative flex w-full items-center justify-between gap-3">
          <span class="num font-mono text-xs tracking-widest text-dim">0{{ i + 1 }}</span>
          <span class="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 font-mono text-[0.65rem] tracking-[0.14em] text-gold-2 uppercase">{{ p.tag }}</span>
        </div>

        <div data-in class="ico-wrap relative mt-7 grid size-14 place-items-center rounded-2xl border border-line-strong bg-ink-3/70 text-gold sm:mt-8 sm:size-16">
          <span class="ico-ring pointer-events-none absolute -inset-1.5 rounded-[1.15rem] border border-dashed border-gold/25" aria-hidden="true" />
          <component :is="p.icon" :size="26" weight="duotone" class="ico-svg relative" aria-hidden="true" />
        </div>

        <h3 data-in class="display relative mt-6 text-3xl text-fg sm:mt-7 sm:text-4xl">{{ p.t }}</h3>
        <p data-in class="relative mt-2.5 text-sm leading-relaxed text-mute sm:mt-3 sm:text-[0.95rem]">{{ p.d }}</p>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.why-glow {
  background: radial-gradient(ellipse 58% 60% at 50% 10%, color-mix(in oklab, var(--color-gold) 8%, transparent), transparent 72%);
}
.pillar {
  transition: border-color 280ms var(--ease-out-quart), box-shadow 320ms var(--ease-out-quart), translate 340ms var(--ease-out-expo);
}
.pillar-beam {
  background: linear-gradient(90deg, var(--color-gold), color-mix(in oklab, var(--color-red) 70%, transparent) 60%, transparent);
  opacity: 0.72;
}
.pillar-halo {
  background: radial-gradient(closest-side, color-mix(in oklab, var(--color-gold) 15%, transparent), transparent 72%);
  opacity: 0.55;
  transition: opacity 360ms ease, scale 500ms var(--ease-out-expo);
}
.ico-wrap {
  transition: background-color 260ms ease, border-color 260ms ease, color 260ms ease, scale 380ms var(--ease-out-expo);
}
.ico-ring {
  opacity: 0.4;
  transition: opacity 320ms ease, rotate 650ms var(--ease-out-expo), scale 420ms var(--ease-out-expo);
}
.ico-svg { transition: scale 380ms var(--ease-out-expo); }

@media (hover: hover) {
  .pillar:hover { translate: 0 -4px; }
  .pillar:hover .pillar-halo { opacity: 1; scale: 1.15; }
  .pillar:hover .ico-wrap { background: var(--color-gold); border-color: var(--color-gold); color: var(--color-on-gold); scale: 1.04; }
  .pillar:hover .ico-ring { opacity: 0.9; rotate: 18deg; scale: 1.08; }
  .pillar:hover .ico-svg { scale: 1.08; }
}
@media (prefers-reduced-motion: reduce) {
  .pillar, .pillar-halo, .ico-wrap, .ico-ring, .ico-svg { transition: none; }
  .pillar:hover, .pillar:hover .pillar-halo, .pillar:hover .ico-wrap, .pillar:hover .ico-ring, .pillar:hover .ico-svg { translate: none; scale: none; rotate: none; }
}
</style>
