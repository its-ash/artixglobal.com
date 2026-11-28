<script setup lang="ts">
import { PhCaretUp, PhCaretDown, PhPause, PhPlay } from '@phosphor-icons/vue'
import type { Quote } from '~/composables/useFeed'

const quotes = useFeed()
const paused = ref(false)
const fmt = (q: Quote) => q.px.toLocaleString('en-US', { minimumFractionDigits: q.dp, maximumFractionDigits: q.dp })
</script>

<template>
  <section id="ticker" class="relative border-y border-line bg-ink-2/60" aria-label="Indicative market prices">
    <div class="flex items-stretch">
      <div class="z-10 flex shrink-0 items-center border-r border-line bg-ink-2">
        <p class="px-3 font-mono text-[0.62rem] tracking-[0.14em] text-dim uppercase md:px-4 md:text-[0.7rem]">
          Indicative
        </p>
        <button
          type="button"
          class="grid size-11 shrink-0 place-items-center border-l border-line text-mute transition-colors hover:text-fg active:bg-ink-3 motion-reduce:hidden"
          :aria-pressed="paused"
          :aria-label="paused ? 'Resume price ticker' : 'Pause price ticker'"
          @click="paused = !paused"
        >
          <component :is="paused ? PhPlay : PhPause" :size="13" weight="fill" aria-hidden="true" />
        </button>
      </div>
      <div class="fade relative flex-1 overflow-hidden" :class="{ paused }">
        <div class="track flex w-max">
          <ul v-for="k in 2" :key="k" class="flex shrink-0" :aria-hidden="k === 2">
            <li v-for="q in quotes" :key="q.sym" class="flex h-12 items-center gap-2.5 border-r border-line px-4 sm:h-14 sm:gap-3 sm:px-6">
              <span class="font-mono text-xs text-mute sm:text-[0.8rem]">{{ q.sym }}</span>
              <span class="num text-sm transition-colors duration-500 sm:text-[0.95rem]" :class="q.dir > 0 ? 'text-up' : q.dir < 0 ? 'text-down' : 'text-fg'">{{ fmt(q) }}</span>
              <span class="num flex items-center text-xs" :class="q.chg >= 0 ? 'text-up' : 'text-down'">
                <component :is="q.chg >= 0 ? PhCaretUp : PhCaretDown" :size="11" weight="fill" aria-hidden="true" />
                <span class="sr-only">{{ q.chg >= 0 ? 'Up' : 'Down' }}</span>{{ Math.abs(q.chg).toFixed(2) }}%
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
    <p class="sr-only">Prices are indicative for display only and are not live quotes.</p>
  </section>
</template>

<style scoped>
.track { animation: marquee 60s linear infinite; }
.fade:hover .track, .fade.paused .track { animation-play-state: paused; }
.fade { mask-image: linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent); }
@keyframes marquee { to { transform: translateX(-50%); } }
@media (prefers-reduced-motion: reduce) { .track { animation: none; } .fade { overflow-x: auto; } }
</style>
