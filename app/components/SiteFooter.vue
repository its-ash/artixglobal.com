<script setup lang="ts">
import { PhEnvelopeSimple, PhMapPin, PhFilePdf, PhArrowUpRight } from '@phosphor-icons/vue'

const year = new Date().getFullYear()
const markets = NAV.find(g => g.label === 'Markets')!.links
const company = NAV.find(g => g.label === 'Company')!.links
</script>

<template>
  <footer class="relative isolate overflow-hidden border-t border-line bg-ink-2/65 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] pt-16 lg:pb-0 lg:pt-24">
    <div class="ft-glow pointer-events-none absolute inset-x-0 top-0 -z-10 h-80" aria-hidden="true" />
    <div class="wrap flex flex-col items-center text-center">
      <div class="flex flex-col items-center">
        <BrandLogo class="h-12 sm:h-14" />
        <p class="mt-5 max-w-md text-sm text-mute sm:mt-6 sm:text-base">Artix Global is a global forex and CFD broker that gives traders strong access to global financial markets.</p>
        <ul class="mt-5 grid justify-items-center gap-2 text-sm sm:mt-6">
          <li class="flex flex-col items-center gap-1.5 text-mute sm:flex-row sm:gap-2"><PhMapPin :size="18" class="shrink-0 text-gold" aria-hidden="true" /><address class="not-italic">{{ ADDRESS }}</address></li>
          <li><a :href="`mailto:${EMAIL}`" class="flex min-h-11 items-center gap-2 text-mute transition-colors hover:text-gold-2"><PhEnvelopeSimple :size="18" class="text-gold" aria-hidden="true" />{{ EMAIL }}</a></li>
        </ul>
        <div class="shimmer-rule mt-10 w-48 sm:mt-12" />
      </div>
      <nav class="mt-10 grid w-full max-w-4xl grid-cols-2 gap-x-6 gap-y-8 sm:mt-12 sm:grid-cols-3 sm:gap-10 [&_a]:justify-center" aria-label="Footer">
        <div>
          <h2 class="eyebrow !text-dim">Markets</h2>
          <ul class="mt-4 grid gap-0.5 sm:mt-5">
            <li v-for="l in markets" :key="l.href"><NuxtLink :to="l.href" class="flex min-h-11 items-center text-sm text-mute transition-colors hover:text-gold-2 sm:text-base">{{ l.label }}</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h2 class="eyebrow !text-dim">Company</h2>
          <ul class="mt-4 grid gap-0.5 sm:mt-5">
            <li v-for="l in company" :key="l.href"><NuxtLink :to="l.href" class="flex min-h-11 items-center text-sm text-mute transition-colors hover:text-gold-2 sm:text-base">{{ l.label }}</NuxtLink></li>
          </ul>
        </div>
        <div class="col-span-2 sm:col-span-1">
          <h2 class="eyebrow !text-dim">Documents</h2>
          <ul class="mt-4 grid gap-0.5 sm:mt-5">
            <li v-for="d in DOCS" :key="d.href">
              <a :href="d.href" target="_blank" rel="noopener noreferrer" class="flex min-h-11 items-center gap-2 text-sm text-mute transition-colors hover:text-gold-2 sm:text-base">
                <PhFilePdf :size="16" class="shrink-0 text-gold" aria-hidden="true" />{{ d.label }}
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </div>

    <div class="wrap mt-12 sm:mt-16">
      <div class="card mx-auto max-w-4xl p-4 text-center text-xs leading-relaxed text-dim sm:p-5 sm:text-[0.82rem] md:p-6">
        <strong class="font-medium text-mute">Risk warning:</strong> {{ RISK }}
      </div>
      <div class="mt-7 flex flex-col items-center gap-2.5 text-center text-xs text-dim sm:mt-8 sm:gap-3">
        <p>© {{ year }} Artix Global. All rights reserved.</p>
        <p>Saturn textures: <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer" class="hover:text-mute hover:underline">Solar System Scope</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" class="hover:text-mute hover:underline">CC BY 4.0</a></p>
        <a :href="SIGNUP" class="group inline-flex min-h-11 items-center gap-1.5 rounded-full border border-gold/25 bg-gold/10 px-4 text-gold-2 transition-colors hover:border-gold hover:bg-gold hover:text-on-gold">
          Open an account
          <PhArrowUpRight :size="14" weight="bold" class="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
        </a>
      </div>
    </div>

    <div class="relative z-0 mt-2 sm:mt-4">
      <ClientOnly>
        <FooterWordmark />
        <template #fallback>
          <div class="ft-word-fb" aria-hidden="true">ARTIX</div>
        </template>
      </ClientOnly>
    </div>
  </footer>
</template>

<style scoped>
.ft-glow {
  background: radial-gradient(ellipse 65% 85% at 50% 0%, color-mix(in oklab, var(--color-gold) 10%, transparent), transparent 72%);
}
.ft-word-fb {
  display: grid;
  place-items: center;
  height: clamp(185px, 25vw, 380px);
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: clamp(88px, 20vw, 260px);
  letter-spacing: 0.08em;
  color: rgb(245 247 250 / 0.92);
}
</style>
