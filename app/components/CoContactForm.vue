<script setup lang="ts">
import { PhCheck, PhCheckCircle, PhCircleNotch, PhCopy, PhPaperPlaneTilt, PhWarningCircle } from '@phosphor-icons/vue'
import { EMAIL } from '~/utils/site'

type Key = 'first' | 'last' | 'email' | 'phone' | 'msg'
type Status = 'idle' | 'sending' | 'sent' | 'error'
interface Field { k: Key, name: string, label: string, type: string, auto: string, max: number, hint?: string, wide?: boolean }
interface SubmittedEnquiry { name: string, email: string, phone: string }

const FORM_NAME = 'enquiry'
const TIMEOUT_MS = 15000
const FIELDS: Field[] = [
  { k: 'first', name: 'first_name', label: 'First name', type: 'text', auto: 'given-name', max: 80 },
  { k: 'last', name: 'last_name', label: 'Last name', type: 'text', auto: 'family-name', max: 80 },
  { k: 'email', name: 'email', label: 'Email', type: 'email', auto: 'email', max: 254, hint: 'Format: name@example.com' },
  { k: 'phone', name: 'phone', label: 'Phone', type: 'tel', auto: 'tel', max: 24, hint: 'Include country code, e.g. +27 21 000 0000' },
  { k: 'msg', name: 'message', label: 'Message', type: 'textarea', auto: 'off', max: 1500, wide: true }
]
const RE_NAME = /^[\p{L}][\p{L}\s'’.-]*$/u
const RE_EMAIL = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,24}$/
const RE_PHONE = /^\+?[\d\s().-]{7,24}$/
const RE_CONTROL = /[\p{C}]/u
const RE_MSG_CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/
const RE_REPEAT = /(.)\1{4,}/u

const isValidEmail = (v: string) => {
  if (v.length > 254 || RE_CONTROL.test(v) || !RE_EMAIL.test(v)) return false
  const local = v.slice(0, v.indexOf('@'))
  return local.length <= 64 && !local.startsWith('.') && !local.endsWith('.') && !local.includes('..')
}

const isValidPhone = (v: string) => {
  if (!RE_PHONE.test(v)) return false
  const digits = v.replace(/\D/g, '')
  return digits.length >= 7 && digits.length <= 15 && !/^(\d)\1+$/.test(digits)
}

const runtimeConfig = useRuntimeConfig()
const endpoint = computed(() => String(runtimeConfig.public.leadsEndpoint || '').trim())
const formKey = computed(() => String(runtimeConfig.public.leadsFormKey || '').trim())

const form = reactive<Record<Key, string>>({ first: '', last: '', email: '', phone: '', msg: '' })
const honeypot = ref('')
const touched = reactive<Partial<Record<Key, boolean>>>({})
const status = ref<Status>('idle')
const submitError = ref('')
const submitted = ref<SubmittedEnquiry | null>(null)
const doneHeading = useTemplateRef<HTMLHeadingElement>('doneHeading')
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | undefined

const check = ({ k, label, max }: Field): string => {
  const v = form[k].trim()
  if (!v) return `Enter your ${label.toLowerCase()}.`
  if (v.length > max) return `Use ${max} characters or fewer.`
  if (k === 'first' || k === 'last') {
    if (v.length < 2 || RE_CONTROL.test(v) || !RE_NAME.test(v) || (v.match(/\p{L}/gu)?.length ?? 0) < 2 || RE_REPEAT.test(v)) {
      return `Enter a valid ${label.toLowerCase()} using letters only.`
    }
  }
  if (k === 'email' && !isValidEmail(v)) return 'Enter a valid email address, for example name@example.com.'
  if (k === 'phone' && !isValidPhone(v)) return 'Enter a valid phone number (7–15 digits), for example +27 21 000 0000.'
  if (k === 'msg') {
    if (v.length < 10) return 'Enter a message of at least 10 characters.'
    if (RE_MSG_CONTROL.test(v) || (v.match(/\p{L}/gu)?.length ?? 0) < 3) return 'Enter a clear message with valid text.'
  }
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

const resetFields = () => {
  for (const f of FIELDS) {
    form[f.k] = ''
    touched[f.k] = false
  }
  honeypot.value = ''
}

const resetForm = () => {
  resetFields()
  submitted.value = null
  submitError.value = ''
  status.value = 'idle'
}

const submit = async () => {
  if (status.value === 'sending') return
  submitError.value = ''
  FIELDS.forEach(f => (touched[f.k] = true))
  const bad = FIELDS.find(f => check(f))
  if (bad) {
    status.value = 'idle'
    document.getElementById(`f-${bad.k}`)?.focus()
    return
  }

  const firstName = form.first.trim()
  const lastName = form.last.trim()
  const name = `${firstName} ${lastName}`.trim()
  const email = form.email.trim()
  const phone = form.phone.trim()

  if (honeypot.value.trim()) {
    submitted.value = { name, email, phone }
    resetFields()
    status.value = 'sent'
    await nextTick()
    doneHeading.value?.focus()
    return
  }

  if (!endpoint.value || !formKey.value) {
    status.value = 'error'
    submitError.value = `The enquiry form is temporarily unavailable. Email ${EMAIL} directly.`
    return
  }

  status.value = 'sending'
  try {
    const res = await fetch(endpoint.value, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Form-Key': formKey.value
      },
      body: JSON.stringify({
        _form_name: FORM_NAME,
        name,
        first_name: firstName,
        last_name: lastName,
        email,
        phone,
        subject: `Enquiry from ${name}`,
        message: form.msg.trim()
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    const data = await res.json().catch(() => null) as { ok?: boolean; error?: string; message?: string } | null
    if (!res.ok || data?.ok === false) {
      throw new Error(data?.error || data?.message || `HTTP ${res.status}`)
    }
    submitted.value = { name, email, phone }
    resetFields()
    status.value = 'sent'
    await nextTick()
    doneHeading.value?.focus()
  } catch (err) {
    status.value = 'error'
    const isTimeout = err instanceof DOMException && err.name === 'TimeoutError'
    submitError.value = isTimeout
      ? `The request timed out. Try again, or email ${EMAIL} directly.`
      : `We could not send your message right now. Try again, or email ${EMAIL} directly.`
  }
}

onBeforeUnmount(() => clearTimeout(copyTimer))
</script>

<template>
  <div v-if="status === 'sent' && submitted" role="status" class="card flex flex-col items-start p-5 text-left sm:p-6 md:p-9">
    <span class="grid size-12 place-items-center rounded-2xl border border-[color-mix(in_oklab,var(--color-gold)_40%,transparent)] bg-[color-mix(in_oklab,var(--color-gold)_12%,transparent)] text-gold">
      <PhCheckCircle :size="26" weight="duotone" aria-hidden="true" />
    </span>
    <h3 id="enq-done-h" ref="doneHeading" tabindex="-1" class="display mt-5 scroll-mt-32 text-3xl outline-none sm:text-4xl">
      Message sent
    </h3>
    <p class="mt-3 max-w-[54ch] text-base leading-relaxed text-mute">
      Thank you, <strong class="font-medium text-fg">{{ submitted.name }}</strong>. Our desk received your enquiry and will reply to
      <span class="font-mono text-fg">{{ submitted.email }}</span>.
    </p>
    <dl class="mt-6 grid w-full gap-4 rounded-xl border border-line bg-ink/70 p-4 text-sm sm:grid-cols-2">
      <div>
        <dt class="text-xs text-dim">Reply to</dt>
        <dd class="mt-1 break-all font-mono text-fg">{{ submitted.email }}</dd>
      </div>
      <div>
        <dt class="text-xs text-dim">Phone</dt>
        <dd class="mt-1 font-mono text-fg">{{ submitted.phone }}</dd>
      </div>
    </dl>
    <div class="mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
      <button type="button" class="btn btn-gold btn-lg w-full sm:w-auto" @click="resetForm">
        Send another message
      </button>
      <button type="button" class="btn btn-ghost btn-lg w-full sm:w-auto" @click="copyEmail">
        <component :is="copied ? PhCheck : PhCopy" :size="17" class="text-gold" aria-hidden="true" />
        {{ copied ? 'Email copied' : 'Copy email' }}
      </button>
    </div>
  </div>

  <form
    v-else
    class="card grid gap-5 p-5 text-left sm:p-6 md:grid-cols-2 md:p-9"
    novalidate
    aria-labelledby="enq-h"
    @submit.prevent="submit"
  >
    <h3 id="enq-h" class="display text-3xl sm:text-4xl md:col-span-2">Enquiry Form</h3>
    <p class="-mt-2 text-sm text-mute md:col-span-2">All fields are required. Our team will review your enquiry and reply to your email.</p>
    <div v-for="f in FIELDS" :key="f.k" class="flex flex-col gap-1.5" :class="{ 'md:col-span-2': f.wide }">
      <label :for="`f-${f.k}`" class="text-sm font-medium">{{ f.label }} <span class="text-red-2" aria-hidden="true">*</span></label>
      <span v-if="f.hint" :id="`h-${f.k}`" class="text-xs text-dim">{{ f.hint }}</span>
      <textarea
        v-if="f.type === 'textarea'"
        :id="`f-${f.k}`"
        v-model="form[f.k]"
        :name="f.name"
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
        :name="f.name"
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
    <div class="sr-only" aria-hidden="true">
      <label for="f-company-url">Company website</label>
      <input id="f-company-url" v-model="honeypot" name="_hp" type="text" tabindex="-1" autocomplete="off">
    </div>
    <div v-if="status === 'error' && submitError" role="alert" class="flex items-start gap-2 rounded-xl border border-[color-mix(in_oklab,var(--color-red)_45%,transparent)] bg-[color-mix(in_oklab,var(--color-red)_10%,var(--color-ink))] p-4 text-sm text-fg md:col-span-2">
      <PhWarningCircle :size="18" weight="bold" class="mt-0.5 shrink-0 text-red-2" aria-hidden="true" />
      <span>{{ submitError }}</span>
    </div>
    <div class="flex flex-col gap-3 md:col-span-2 md:flex-row md:flex-wrap md:items-center">
      <button type="submit" class="btn btn-gold btn-lg w-full disabled:cursor-not-allowed disabled:opacity-65 md:w-auto" :disabled="status === 'sending'">
        <PhCircleNotch v-if="status === 'sending'" :size="18" class="animate-spin" aria-hidden="true" />
        <span>{{ status === 'sending' ? 'Sending...' : 'Send Message' }}</span>
        <PhPaperPlaneTilt v-if="status !== 'sending'" :size="18" aria-hidden="true" />
      </button>
      <button type="button" class="btn btn-ghost btn-lg w-full md:w-auto" @click="copyEmail">
        <component :is="copied ? PhCheck : PhCopy" :size="17" class="text-gold" aria-hidden="true" />
        {{ copied ? 'Email copied' : 'Copy email' }}
      </button>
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
