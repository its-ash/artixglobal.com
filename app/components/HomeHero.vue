<script setup lang="ts">
import gsap from 'gsap'
import { SplitText } from 'gsap/SplitText'
import { PhArrowRight, PhCaretDown } from '@phosphor-icons/vue'

const root = ref<HTMLElement | null>(null)
const intro = useState('intro', () => false)
const inView = useInView(root, { rootMargin: '60px' })

const FACTS = [
  { v: '0.0', u: 'pips', l: 'Raw spreads from', anim: { from: 1.8, to: 0.0, fmt: (n: number) => n.toFixed(1) } },
  { v: '1:200', u: '', l: 'Leverage up to', anim: { from: 20, to: 200, fmt: (n: number) => `1:${Math.round(n)}` } },
  { v: '$50', u: '', l: 'Start trading with', anim: { from: 0, to: 50, fmt: (n: number) => `$${Math.round(n)}` } }
]

let enter: gsap.core.Timeline | null = null

useMotion(root, ({ reduce }, el) => {
  const q = gsap.utils.selector(el)
  if (reduce) return
  const split = SplitText.create(q('[data-h]'), { type: 'lines,chars', mask: 'lines', linesClass: 'pb-[0.06em]' })
  const brand = SplitText.create(q('[data-brand]'), { type: 'chars' })
  const statEls = q('[data-stat]')

  enter = gsap.timeline({ paused: true, defaults: { ease: 'expo.out' } })
    .from(q('[data-rings]'), { scale: 0.84, autoAlpha: 0, duration: 1.8, ease: 'power3.out' }, 0)
    .from(q('[data-g]'), { yPercent: 26, scale: 0.94, autoAlpha: 0, duration: 2.2, ease: 'power3.out' }, 0)
    .from(q('[data-k]'), { y: 18, scale: 0.92, autoAlpha: 0, duration: 0.85 }, 0.08)
    .fromTo(
      brand.chars,
      { z: -1200, autoAlpha: 0, transformPerspective: 900 },
      { z: 0, autoAlpha: 1, transformPerspective: 900, duration: 1.5, ease: 'expo.out', stagger: { each: 0.055, from: 'start' } },
      0.06
    )
    .from(split.chars, { yPercent: 118, rotateX: -28, transformPerspective: 900, duration: 1.15, stagger: { each: 0.02, from: 'center' } }, 0.16)
    .from(q('[data-line]'), { scaleX: 0, duration: 1.2, ease: 'expo.inOut' }, 0.34)
    .from(q('[data-r]'), { y: 24, autoAlpha: 0, duration: 0.95, stagger: 0.09 }, 0.56)
    .from(q('[data-v]'), { autoAlpha: 0, yPercent: 32, duration: 1.1, stagger: 0.1 }, 0.72)

  statEls.forEach((node, idx) => {
    const spec = FACTS[idx]?.anim
    if (!spec) return
    const o = { val: spec.from }
    enter!.to(o, {
      val: spec.to,
      duration: 1.35,
      ease: 'power3.out',
      onUpdate: () => { node.textContent = spec.fmt(o.val) }
    }, 0.65 + idx * 0.08)
  })

  if (intro.value) enter.play()

  gsap.timeline({ scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true } })
    .to(q('[data-copy]'), { yPercent: -28, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('[data-g]'), { yPercent: -34, scale: 1.38, ease: 'none' }, 0)
    .to(q('[data-rings]'), { yPercent: -18, scale: 1.18, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('[data-v]'), { yPercent: -55, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('[data-dock]'), { yPercent: -18, autoAlpha: 0, ease: 'none' }, 0)
    .to(q('[data-cue]'), { autoAlpha: 0, y: 12, ease: 'none' }, 0)
  return () => { split.revert(); brand.revert() }
})

watch(intro, v => v && enter?.play())
</script>

<template>
  <section ref="root" data-scene="0" class="hero relative isolate flex min-h-[100svh] min-h-[100dvh] flex-col items-center overflow-hidden pt-[calc(4rem+env(safe-area-inset-top,0px))] text-center md:pt-[calc(4.5rem+env(safe-area-inset-top,0px))]" aria-labelledby="hero-h">
    <div class="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
      <div class="glow-a absolute inset-x-0 top-[14%] mx-auto h-[72svh] w-[min(125vw,96rem)]" />
      <div class="glow-flare absolute -right-[10%] bottom-[-8%] h-[42svh] w-[62vw]" />
      <div class="grid-bg absolute inset-0" />
      <div data-rings class="orbital-stage pointer-events-none absolute left-1/2 top-[68%] size-[min(120vw,70rem)] -translate-x-1/2 -translate-y-1/2" :class="{ paused: !inView }">
        <div class="ring-cw absolute inset-[10%] rounded-full border border-dashed border-gold/22">
          <span class="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-gold" />
          <span class="absolute -bottom-1 left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-gold-2" />
        </div>
        <div class="ring-ccw absolute inset-[2%] rounded-full border border-dashed border-line-strong/45">
          <span class="absolute left-0 top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-2" />
          <span class="absolute right-0 top-1/2 size-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-gold" />
        </div>
      </div>
    </div>

    <div data-g class="absolute inset-x-0 bottom-0 top-[34%] -z-[5] mx-auto md:top-[28%]">
      <ClientOnly><HeroGlobe /></ClientOnly>
    </div>
    <div class="hero-bottom-fade pointer-events-none absolute inset-x-0 bottom-0 -z-[4] h-32 sm:h-40" aria-hidden="true" />

    <p data-v class="vtext pointer-events-none absolute left-4 top-1/2 hidden -translate-y-1/2 lg:block xl:left-8" aria-hidden="true">Forex · Metals · Commodities · Stocks · Indices · Crypto</p>
    <p data-v class="vtext right pointer-events-none absolute right-4 top-1/2 hidden -translate-y-1/2 lg:block xl:right-8" aria-hidden="true">Scroll to explore</p>

    <div data-copy class="wrap pointer-events-none relative flex flex-1 flex-col items-center pt-[3.5svh] sm:pt-[5.5svh] md:pt-[7.5svh] [&_a]:pointer-events-auto">
      <p data-k class="eyebrow-pill">
        <span class="size-1.5 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
        Forex and CFD broker on nTrader
      </p>
      <p data-brand class="brand mt-4 text-[clamp(1.7rem,1rem+3.3vw,4.15rem)] sm:mt-5">Artix Global</p>
      <h1 id="hero-h" data-h class="display mt-3.5 max-w-[14ch] text-[length:var(--text-hero)] sm:mt-4">
        Built for the <em class="hero-em text-red-2">best execution</em>
      </h1>
      <div data-line class="shimmer-rule mt-5 w-44 sm:mt-6 sm:w-52" />
      <div data-r class="mt-6 flex w-full max-w-xs flex-col gap-2.5 sm:mt-8 sm:w-auto sm:max-w-none sm:flex-row sm:justify-center sm:gap-3">
        <a v-magnetic :href="SIGNUP" class="btn btn-gold btn-lg w-full sm:w-auto">Start Trading <PhArrowRight :size="18" aria-hidden="true" /></a>
        <a :href="SIGNUP" class="btn btn-ghost btn-lg w-full !bg-ink/78 sm:w-auto">Try Demo Account</a>
      </div>
    </div>

    <div data-dock class="relative mb-5 mt-7 flex w-full flex-col items-center gap-3 px-4 sm:mb-7 sm:mt-9 md:mb-10">
      <dl data-r class="metrics-dock grid w-[min(100%,39rem)] grid-cols-3 gap-1 rounded-2xl border border-line-strong bg-ink-2/90 p-1.5 sm:rounded-full sm:p-2">
        <div v-for="(f, idx) in FACTS" :key="f.l" class="metric-cell relative rounded-xl px-2 py-2.5 transition-colors duration-200 hover:bg-ink-3/70 sm:rounded-full sm:px-4 sm:py-2.5" :class="{ 'with-sep': idx > 0 }">
          <dt class="text-[0.65rem] leading-tight text-dim sm:text-xs">{{ f.l }}</dt>
          <dd class="num mt-1 text-base font-medium text-fg sm:text-lg md:text-xl">
            <span data-stat>{{ f.v }}</span>
            <span v-if="f.u" class="ml-1 text-[0.7rem] font-normal text-gold-2 sm:text-xs">{{ f.u }}</span>
          </dd>
        </div>
      </dl>
      <a data-cue href="#ticker" class="scroll-cue hidden items-center gap-1.5 font-mono text-[0.65rem] tracking-[0.22em] text-dim uppercase transition-colors hover:text-gold-2 md:inline-flex" aria-label="Scroll to market overview">
        <span>Explore</span>
        <PhCaretDown :size="13" weight="bold" class="cue-icon text-gold" aria-hidden="true" />
      </a>
    </div>
  </section>
</template>

<style scoped>
.glow-a {
  background:
    radial-gradient(ellipse 38% 34% at 50% 42%, color-mix(in oklab, var(--color-gold-2) 26%, transparent), transparent 68%),
    radial-gradient(ellipse 68% 58% at 50% 56%, color-mix(in oklab, var(--color-gold) 18%, transparent), transparent 76%);
}
.glow-flare {
  background: radial-gradient(ellipse 75% 42% at 62% 62%, color-mix(in oklab, var(--color-gold) 24%, transparent), transparent 72%);
  transform: rotate(-18deg);
}
.hero-bottom-fade {
  background: linear-gradient(180deg, transparent, color-mix(in oklab, var(--color-ink) 72%, transparent) 62%, var(--color-ink));
}
.grid-bg {
  background-image: linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px);
  background-size: 72px 72px;
  mask-image: radial-gradient(ellipse 62% 56% at 50% 34%, #0a0b0d 15%, transparent 76%);
  opacity: 0.48;
}
.orbital-stage { opacity: 0.45; }
.ring-cw { will-change: transform; animation: spin-cw 68s linear infinite; }
.ring-ccw { will-change: transform; animation: spin-ccw 92s linear infinite; }
.orbital-stage.paused .ring-cw, .orbital-stage.paused .ring-ccw { animation-play-state: paused; }
@keyframes spin-cw { to { transform: rotate(360deg); } }
@keyframes spin-ccw { to { transform: rotate(-360deg); } }

.brand {
  font-family: var(--font-brand);
  font-weight: 900;
  letter-spacing: 0.14em;
  margin-right: -0.14em;
  text-transform: uppercase;
  line-height: 1;
  color: color-mix(in oklab, var(--color-fg) 76%, var(--color-gold-2));
  text-shadow: 0 2px 28px var(--color-ink);
  opacity: 0.72;
}
.hero-em { text-shadow: 0 0 38px color-mix(in oklab, var(--color-red) 28%, transparent); }

.metrics-dock {
  box-shadow:
    0 1px 0 rgb(232 238 233 / 0.1) inset,
    0 20px 50px -22px rgb(6 8 10 / 0.92),
    0 0 42px -24px color-mix(in oklab, var(--color-gold) 45%, transparent);
}
.metric-cell.with-sep::before {
  content: "";
  position: absolute;
  left: -0.125rem;
  top: 22%;
  bottom: 22%;
  width: 1px;
  background: var(--color-line);
  pointer-events: none;
}
.cue-icon { animation: cue-bob 2.2s var(--ease-out-quart) infinite; }
@keyframes cue-bob {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(4px); }
}

.vtext { writing-mode: vertical-rl; rotate: 180deg; font-family: var(--font-mono); font-size: 0.68rem; letter-spacing: 0.34em; text-transform: uppercase; color: var(--color-dim); white-space: nowrap; }
.vtext.right { rotate: none; }

@media (prefers-reduced-transparency: reduce) { .metrics-dock { background: var(--color-ink-2); backdrop-filter: none; } }
@media (prefers-reduced-motion: reduce) {
  .ring-cw, .ring-ccw, .cue-icon { animation: none; }
}
</style>
