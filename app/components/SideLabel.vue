<script setup lang="ts">
withDefaults(defineProps<{ n?: string, text: string, side?: 'start' | 'end', tone?: 'light' | 'ink' }>(), { side: 'start', tone: 'light' })
</script>

<template>
  <div class="pointer-events-none absolute inset-y-0 z-10 hidden w-10 md:block" :class="side === 'start' ? 'left-2 lg:left-5' : 'right-2 lg:right-5'" aria-hidden="true">
    <div class="sticky top-[50svh] -translate-y-1/2">
      <p class="vlabel flex items-center gap-3.5 font-mono text-[0.66rem] tracking-[0.3em] uppercase" :class="[{ flip: side === 'start' }, tone === 'ink' ? 'text-ink/70' : 'text-dim']">
        <span v-if="n" :class="tone === 'ink' ? 'text-ink' : 'text-gold-2'">{{ n }}</span>
        <span class="block h-11 w-px" :class="tone === 'ink' ? 'bg-ink/30' : 'bg-gradient-to-b from-gold/70 via-line-strong to-transparent'" />
        <span>{{ text }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.vlabel { writing-mode: vertical-rl; white-space: nowrap; }
.vlabel.flip { rotate: 180deg; }
</style>
