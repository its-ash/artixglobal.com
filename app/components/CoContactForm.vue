<script setup lang="ts">
import { PhCheck, PhCopy, PhPaperPlaneTilt, PhWarningCircle } from '@phosphor-icons/vue'
import { EMAIL } from '~/utils/site'

type Key = 'first' | 'last' | 'email' | 'phone' | 'msg'
interface Field { k: Key, label: string, type: string, auto: string, max: number, hint?: string, wide?: boolean }

const FIELDS: Field[] = [
  { k: 'first', label: 'First name', type: 'text', auto: 'given-name', max: 80 },
  { k: 'last', label: 'Last name', type: 'text', auto: 'family-name', max: 80 },
  { k: 'email', label: 'Email', type: 'email', auto: 'email', max: 254, hint: 'Format: name@example.com' },
  { k: 'phone', label: 'Phone', type: 'tel', auto: 'tel', max: 32, hint: 'Include country code, e.g. +27 21 000 0000' },
  { k: 'msg', label: 'Message', type: 'textarea', auto: 'off', max: 1500, wide: true }
]
const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const RE_PHONE = /^\+?[\d\s().-]{6,}$/

const form = reactive<Record<Key, string>>({ first: '', last: '', email: '', phone: '', msg: '' })
const touched = reactive<Partial<Record<Key, boolean>>>({})
const sent = ref(false)
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const check = ({ k, label }: Field): string => {
  const v = form[k].trim()
  if (!v) return `Enter your ${label.toLowerCase()}.`
  if (k === 'email' && !RE_EMAIL.test(v)) return 'Enter a valid email address, for example name@example.com.'
  if (k === 'phone' && !RE_PHONE.test(v)) return 'Enter a valid phone number, for example +27 21 000 0000.'
  return ''
}
const errs = computed(() => Object.fromEntries(FIELDS.map(f => [f.k, touched[f.k] ? check(f) : ''])) as Record<Key, string>)
const describedBy = (f: Field) => {
  const ids = [f.hint ? `h-${f.k}` : '', errs.value[f.k] ? `e-${f.k}` : ''].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
}

const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(EMAIL)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => { copied.value = false }, 2500)
  } catch {}
}

const submit = () => {
  FIELDS.forEach(f => (touched[f.k] = true))
  const bad = FIELDS.find(f => check(f))
  if (bad) {
    sent.value = false
    document.getElementById(`f-${bad.k}`)?.focus()
    return
  }
  const name = `${form.first.trim()} ${form.last.trim()}`
  const subject = `Enquiry from ${name}`
  const body = `Name: ${name}\nEmail: ${form.email.trim()}\nPhone: ${form.phone.trim()}\n\n${form.msg.trim()}`
  window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  sent.value = true
}

onBeforeUnmount(() => clearTimeout(copyTimer))
</script>

<template>
  <form class="card grid gap-5 p-5 text-left sm:p-6 md:grid-cols-2 md:p-9" novalidate aria-labelledby="enq-h" @submit.prevent="submit">
    <h3 id="enq-h" class="display text-3xl sm:text-4xl md:col-span-2">Enquiry Form</h3>
    <p class="-mt-2 text-sm text-mute md:col-span-2">All fields are required. Your email app opens with the message ready to send to {{ EMAIL }}.</p>
    <div v-for="f in FIELDS" :key="f.k" class="flex flex-col gap-1.5" :class="{ 'md:col-span-2': f.wide }">
      <label :for="`f-${f.k}`" class="text-sm font-medium">{{ f.label }} <span class="text-red-2" aria-hidden="true">*</span></label>
      <span v-if="f.hint" :id="`h-${f.k}`" class="text-xs text-dim">{{ f.hint }}</span>
      <textarea
        v-if="f.type === 'textarea'"
        :id="`f-${f.k}`"
        v-model="form[f.k]"
        :name="f.k"
        rows="5"
        required
        :maxlength="f.max"
        :aria-invalid="errs[f.k] ? 'true' : 'false'"
        :aria-describedby="describedBy(f)"
        class="fld min-h-32 resize-y py-3"
        @blur="touched[f.k] = true"
      />
      <input
        v-else
        :id="`f-${f.k}`"
        v-model="form[f.k]"
        :name="f.k"
        :type="f.type"
        :autocomplete="f.auto"
        required
        :maxlength="f.max"
        :inputmode="f.type === 'tel' ? 'tel' : f.type === 'email' ? 'email' : undefined"
        :aria-invalid="errs[f.k] ? 'true' : 'false'"
        :aria-describedby="describedBy(f)"
        class="fld min-h-12"
        @blur="touched[f.k] = true"
      >
      <p v-if="errs[f.k]" :id="`e-${f.k}`" class="flex items-start gap-2 text-sm text-red-2">
        <PhWarningCircle :size="16" weight="bold" class="mt-0.5 shrink-0" aria-hidden="true" />
        <span><span class="sr-only">Error: </span>{{ errs[f.k] }}</span>
      </p>
    </div>
    <div class="flex flex-col gap-3 md:col-span-2 md:flex-row md:flex-wrap md:items-center">
      <button type="submit" class="btn btn-gold btn-lg w-full md:w-auto">Send Message <PhPaperPlaneTilt :size="18" aria-hidden="true" /></button>
      <button type="button" class="btn btn-ghost btn-lg w-full md:w-auto" @click="copyEmail">
        <component :is="copied ? PhCheck : PhCopy" :size="17" class="text-gold" aria-hidden="true" />
        {{ copied ? 'Email copied' : 'Copy email' }}
      </button>
      <p role="status" class="w-full text-sm text-gold-2">{{ sent ? 'Your email app opened with the message. Send it from there to finish.' : '' }}</p>
    </div>
  </form>
</template>

<style scoped>
.fld {
  width: 100%; padding-inline: 1rem; border-radius: 0.875rem; background: var(--color-ink);
  border: 1px solid var(--color-line-strong); color: var(--color-fg); font-size: 1rem;
  transition: border-color 200ms, background-color 200ms;
}
.fld:hover { border-color: color-mix(in oklab, var(--color-gold) 45%, transparent); }
.fld:focus-visible { outline: 2px solid var(--color-gold-2); outline-offset: 2px; border-color: var(--color-gold); }
.fld:user-valid { border-color: color-mix(in oklab, var(--color-gold) 55%, transparent); }
.fld[aria-invalid="true"], .fld:user-invalid {
  border-color: var(--color-red-2);
  background: color-mix(in oklab, var(--color-red) 6%, var(--color-ink));
}
</style>
