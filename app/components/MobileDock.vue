<script setup lang="ts">
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PhArrowRight } from '@phosphor-icons/vue'

const route = useRoute()
const menuOpen = useState('menu-open', () => false)
const active = ref(false)
const low = ref(false)
const hidden = computed(() => low.value || menuOpen.value)
const visible = computed(() => active.value && !hidden.value)
let st: ScrollTrigger | null = null

watch(() => route.fullPath, () => {
  active.value = false
  low.value = false
})

onMounted(() => {
  st = ScrollTrigger.create({
    start: () => innerHeight * 0.55,
    end: 'max',
    onToggle: (s) => { active.value = s.isActive },
    onUpdate: (s) => { low.value = s.progress > 0.975 }
  })
})
onBeforeUnmount(() => st?.kill())
</script>

<template>
  <aside
    aria-label="Quick account actions"
    :aria-hidden="!visible"
    :inert="!visible"
    class="dock fixed inset-x-[max(0.75rem,env(safe-area-inset-left,0px))] bottom-[max(0.75rem,env(safe-area-inset-bottom,0px))] z-40 mx-auto max-w-md lg:hidden"
    :class="{ on: active, low: hidden }"
  >
    <div class="flex items-center gap-1.5 rounded-full border border-line-strong bg-ink-2/92 p-1.5 shadow-[0_18px_40px_-10px_rgb(0_0_0/.85)] backdrop-blur-xl">
      <a :href="LOGIN" class="flex min-h-11 flex-1 items-center justify-center rounded-full px-3 text-sm font-medium text-fg/85 transition-colors active:bg-ink-3">Login</a>
      <a :href="SIGNUP" class="btn btn-gold !min-h-11 flex-[1.6] !px-4 text-sm">Open Account <PhArrowRight :size="16" aria-hidden="true" /></a>
    </div>
  </aside>
</template>

<style scoped>
.dock { transform: translateY(140%); opacity: 0; transition: transform 420ms var(--ease-out-expo), opacity 260ms; pointer-events: none; }
.dock.on { transform: none; opacity: 1; pointer-events: auto; }
.dock.on.low { transform: translateY(140%); opacity: 0; pointer-events: none; }
@media (prefers-reduced-motion: reduce) { .dock { transition: opacity 200ms; transform: none; } .dock.on.low { transform: none; } }
@media (prefers-reduced-transparency: reduce) { .dock > div { background: var(--color-ink-2); backdrop-filter: none; } }
</style>
