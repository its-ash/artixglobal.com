<script setup lang="ts">
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { PhArrowUpRight, PhCaretDown, PhEnvelopeSimple } from '@phosphor-icons/vue'
import type { NavGroup } from '~/utils/site'

const route = useRoute()
const bar = ref<HTMLElement | null>(null)
const sheet = ref<HTMLElement | null>(null)
const open = ref(-1)
const menu = useState('menu-open', () => false)
const sub = ref(-1)
const { $lenis } = useNuxtApp()
let st: ScrollTrigger | null = null
let close: ReturnType<typeof setTimeout> | undefined

const norm = (path: string) => path.endsWith('/') ? path : `${path}/`
const isCurrent = (href: string) => norm(route.path) === norm(href)
const hasCurrent = (g: NavGroup) => g.links.some(l => isCurrent(l.href))

const enter = (i: number) => { clearTimeout(close); open.value = i }
const leave = () => { close = setTimeout(() => { open.value = -1 }, 140) }
const onGroupFocusOut = (e: FocusEvent, i: number) => {
  const cur = e.currentTarget as HTMLElement | null
  const next = e.relatedTarget as Node | null
  if (open.value === i && cur && (!next || !cur.contains(next))) open.value = -1
}
const onKey = (e: KeyboardEvent) => {
  if (e.key !== 'Escape') return
  open.value = -1
  menu.value = false
}

watch(() => route.fullPath, () => {
  open.value = -1
  menu.value = false
})

watch(menu, async (v) => {
  document.documentElement.classList.toggle('menu-open', v)
  v ? $lenis?.stop() : $lenis?.start()
  if (!v) { sub.value = -1; return }
  const activeIdx = NAV.findIndex(g => g.links.length > 1 && hasCurrent(g))
  sub.value = activeIdx
  await nextTick()
  if (!sheet.value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const q = gsap.utils.selector(sheet.value)
  gsap.fromTo(q('[data-m]'), { yPercent: 32, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, stagger: 0.035, ease: 'expo.out', delay: 0.04 })
})

onMounted(() => {
  addEventListener('keydown', onKey)
  let wasSolid = false
  let wasTuck = false
  st = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (s) => {
      const el = bar.value
      if (!el) return
      const y = s.scroll()
      const solid = y > 24
      if (solid !== wasSolid) {
        wasSolid = solid
        el.classList.toggle('solid', solid)
      }
      const wantTuck = s.direction === 1 && y > 320 && open.value < 0 && !menu.value
      const tuck = wantTuck && !el.matches(':focus-within')
      if (tuck !== wasTuck) {
        wasTuck = tuck
        el.classList.toggle('tuck', tuck)
      }
    }
  })
})
onBeforeUnmount(() => {
  clearTimeout(close)
  removeEventListener('keydown', onKey)
  st?.kill()
  $lenis?.start()
  document.documentElement.classList.remove('menu-open')
})
</script>

<template>
  <div>
    <header ref="bar" class="bar fixed inset-x-0 top-0 z-50 border-b border-transparent pt-[env(safe-area-inset-top,0px)]" :class="{ open: menu }" @mouseleave="leave">
      <a href="#main" class="sr-only z-50 rounded-full bg-gold px-4 py-3 font-medium text-on-gold focus:not-sr-only focus:absolute focus:left-4 focus:top-3">Skip to content</a>
      <div class="wrap flex h-16 items-center gap-4 md:h-[4.5rem] md:gap-6">
        <NuxtLink to="/" class="-ml-1 flex h-11 shrink-0 items-center px-1" aria-label="Artix Global home" :aria-current="route.path === '/' ? 'page' : undefined">
          <BrandLogo class="h-8 sm:h-9 md:h-10" />
        </NuxtLink>

        <nav class="ml-5 hidden h-full items-center gap-1 lg:flex" aria-label="Main">
          <div
            v-for="(g, i) in NAV"
            :key="g.label"
            class="relative flex h-full items-center"
            @mouseenter="g.links.length > 1 ? enter(i) : (open = -1)"
            @focusout="onGroupFocusOut($event, i)"
          >
            <NuxtLink
              v-if="g.links.length === 1"
              :to="g.links[0]!.href"
              class="flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[0.9rem] transition-colors duration-200"
              :class="hasCurrent(g) ? 'border-gold/30 bg-gold/10 font-medium text-gold-2' : 'border-transparent text-mute hover:bg-ink-3/70 hover:text-fg'"
              :aria-current="isCurrent(g.links[0]!.href) ? 'page' : undefined"
            >
              {{ g.label }}
            </NuxtLink>
            <template v-else>
              <button
                type="button"
                class="flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 text-[0.9rem] transition-colors duration-200"
                :class="open === i || hasCurrent(g) ? 'border-gold/30 bg-gold/10 font-medium text-gold-2' : 'border-transparent text-mute hover:bg-ink-3/70 hover:text-fg'"
                :aria-expanded="open === i"
                :aria-controls="`dd-${i}`"
                @click="open = open === i ? -1 : i"
              >
                {{ g.label }}
                <PhCaretDown :size="12" weight="bold" class="transition-transform duration-200" :class="{ 'rotate-180': open === i }" aria-hidden="true" />
              </button>
              <Transition name="dd">
                <div v-show="open === i" :id="`dd-${i}`" class="absolute left-0 top-full pt-2" @mouseenter="enter(i)">
                  <ul class="card grid min-w-[20rem] gap-1.5 bg-ink-2/95 p-2.5 backdrop-blur-xl" :class="{ 'min-w-[35rem] grid-cols-2': g.links.length > 4 }">
                    <li v-for="l in g.links" :key="l.href">
                      <NuxtLink
                        :to="l.href"
                        :aria-current="isCurrent(l.href) ? 'page' : undefined"
                        class="group flex min-h-12 flex-col justify-center rounded-[0.85rem] border px-3.5 py-2.5 transition-colors duration-200"
                        :class="isCurrent(l.href) ? 'border-gold/35 bg-gold/10 text-fg' : 'border-transparent hover:border-line-strong hover:bg-ink-3/85'"
                        @click="open = -1"
                      >
                        <span class="flex items-center justify-between gap-2 text-[0.92rem]" :class="isCurrent(l.href) ? 'font-medium text-gold-2' : 'text-fg group-hover:text-gold-2'">
                          <span>{{ l.label }}</span>
                          <PhArrowUpRight :size="13" class="-translate-x-1 text-gold opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                        </span>
                        <span v-if="l.note" class="mt-0.5 text-[0.78rem] text-dim">{{ l.note }}</span>
                      </NuxtLink>
                    </li>
                  </ul>
                </div>
              </Transition>
            </template>
          </div>
        </nav>

        <div class="ml-auto flex items-center gap-2">
          <a :href="LOGIN" class="hidden min-h-10 items-center rounded-full px-3.5 text-[0.9rem] text-mute transition-colors hover:bg-ink-3/70 hover:text-fg sm:flex">Login</a>
          <a v-magnetic="0.12" :href="SIGNUP" class="btn btn-gold hidden !min-h-10 !px-5 text-[0.9rem] sm:inline-flex">Open Account</a>
          <button
            type="button"
            class="relative grid size-11 place-items-center rounded-full border border-line-strong bg-ink-2/75 transition-colors active:bg-ink-3 lg:hidden"
            :aria-expanded="menu"
            aria-controls="mnav"
            :aria-label="menu ? 'Close menu' : 'Open menu'"
            @click="menu = !menu"
          >
            <span class="burger" :class="{ x: menu }" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>
      <div class="pointer-events-none absolute inset-x-0 bottom-0 h-[1.5px] overflow-hidden" aria-hidden="true">
        <div class="prog-bar h-full w-full origin-left" />
      </div>
    </header>

    <Transition name="sheet">
      <div
        v-if="menu"
        id="mnav"
        ref="sheet"
        class="fixed inset-x-0 bottom-0 top-[calc(4rem+env(safe-area-inset-top,0px))] z-40 flex flex-col overflow-y-auto overscroll-contain bg-ink md:top-[calc(4.5rem+env(safe-area-inset-top,0px))] lg:hidden"
        data-lenis-prevent
      >
        <nav class="wrap flex-1 py-3" aria-label="Mobile">
          <div v-for="(g, i) in NAV" :key="g.label" class="border-b border-line">
            <div data-m>
              <NuxtLink
                v-if="g.links.length === 1"
                :to="g.links[0]!.href"
                :aria-current="isCurrent(g.links[0]!.href) ? 'page' : undefined"
                class="flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left transition-colors active:text-gold"
                @click="menu = false"
              >
                <div>
                  <span class="display flex items-center gap-2.5 text-[1.85rem]" :class="isCurrent(g.links[0]!.href) ? 'text-gold-2' : 'text-fg'">
                    {{ g.label }}
                  </span>
                  <span v-if="g.links[0]!.note" class="mt-0.5 block text-xs text-dim">{{ g.links[0]!.note }}</span>
                </div>
                <PhArrowUpRight :size="18" class="shrink-0 text-gold" aria-hidden="true" />
              </NuxtLink>
              <template v-else>
                <button
                  type="button"
                  class="flex min-h-16 w-full items-center justify-between gap-4 py-3 text-left"
                  :aria-expanded="sub === i"
                  :aria-controls="`mdd-${i}`"
                  @click="sub = sub === i ? -1 : i"
                >
                  <span class="display flex items-center gap-2.5 text-[1.85rem]" :class="hasCurrent(g) ? 'text-gold-2' : 'text-fg'">
                    {{ g.label }}
                  </span>
                  <span class="grid size-9 shrink-0 place-items-center rounded-full border border-line-strong text-gold">
                    <PhCaretDown :size="16" class="transition-transform duration-300" :class="{ 'rotate-180': sub === i }" aria-hidden="true" />
                  </span>
                </button>
                <div :id="`mdd-${i}`" class="acc" :class="{ on: sub === i }">
                  <ul class="min-h-0 overflow-hidden">
                    <li v-for="l in g.links" :key="l.href" class="pb-1">
                      <NuxtLink
                        :to="l.href"
                        :aria-current="isCurrent(l.href) ? 'page' : undefined"
                        class="flex min-h-12 items-center justify-between gap-3 rounded-xl border px-3 py-2.5 transition-colors active:bg-ink-3"
                        :class="isCurrent(l.href) ? 'border-gold/35 bg-gold/10 text-gold-2' : 'border-transparent text-fg/90 hover:bg-ink-2'"
                        @click="menu = false"
                      >
                        <span class="min-w-0">
                          <span class="block text-[0.95rem] font-medium">{{ l.label }}</span>
                          <span v-if="l.note" class="mt-0.5 block text-xs text-dim">{{ l.note }}</span>
                        </span>
                        <PhArrowUpRight :size="16" class="shrink-0 text-gold" aria-hidden="true" />
                      </NuxtLink>
                    </li>
                    <li class="h-2.5" aria-hidden="true" />
                  </ul>
                </div>
              </template>
            </div>
          </div>
          <a :href="`mailto:${EMAIL}`" class="mt-4 flex min-h-12 items-center gap-2.5 text-sm text-mute active:text-fg">
            <PhEnvelopeSimple :size="18" class="shrink-0 text-gold" aria-hidden="true" />
            <span>{{ EMAIL }}</span>
          </a>
        </nav>
        <div class="wrap sticky bottom-0 grid grid-cols-2 gap-2.5 border-t border-line bg-ink/95 py-3.5 pb-[max(1rem,env(safe-area-inset-bottom,0px))] backdrop-blur-md">
          <a :href="LOGIN" class="btn btn-ghost !px-3 text-sm">Login</a>
          <a :href="SIGNUP" class="btn btn-gold !px-3 text-sm">Open Account</a>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.bar { transition: transform 420ms var(--ease-out-expo), background-color 280ms, border-color 280ms; }
.bar.solid, .bar.open {
  background: rgb(10 11 13 / 0.84);
  backdrop-filter: blur(18px) saturate(1.45);
  border-color: var(--color-line);
}
.bar.tuck { transform: translateY(-100%); }
.prog-bar {
  transform: scaleX(0);
  background: linear-gradient(90deg, var(--color-gold), var(--color-gold-2) 65%, var(--color-red));
  opacity: 0.85;
}
@supports (animation-timeline: scroll()) {
  .prog-bar {
    animation: nav-progress linear both;
    animation-timeline: scroll(root);
  }
}
@keyframes nav-progress {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
@media (prefers-reduced-transparency: reduce) { .bar.solid, .bar.open { background: var(--color-ink); backdrop-filter: none; } }

.burger { position: relative; width: 18px; height: 10px; }
.burger i { position: absolute; left: 0; width: 100%; height: 1.5px; background: currentColor; border-radius: 2px; transition: transform 280ms var(--ease-out-expo); }
.burger i:first-child { top: 0; }
.burger i:last-child { bottom: 0; }
.burger.x i:first-child { transform: translateY(4.25px) rotate(45deg); }
.burger.x i:last-child { transform: translateY(-4.25px) rotate(-45deg); }

.acc { display: grid; grid-template-rows: 0fr; transition: grid-template-rows 280ms var(--ease-out-quart); }
.acc.on { grid-template-rows: 1fr; }

.dd-enter-active, .dd-leave-active { transition: opacity 180ms var(--ease-out-quart), transform 220ms var(--ease-out-expo); }
.dd-enter-from, .dd-leave-to { opacity: 0; transform: translateY(-8px) scale(0.98); }
.sheet-enter-active, .sheet-leave-active { transition: opacity 220ms var(--ease-out-quart), transform 220ms var(--ease-out-quart); }
.sheet-enter-from, .sheet-leave-to { opacity: 0; transform: translateY(-10px); }
</style>
