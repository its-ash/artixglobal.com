<script setup lang="ts">
import { PhArrowRight } from '@phosphor-icons/vue'
import { EMAIL, SIGNUP } from '~/utils/site'
import { PRIME } from '~/utils/pages/partners'

usePageSeo({ slug: 'artix-prime', title: PRIME.seo.title, desc: PRIME.seo.description, crumb: 'Artix Prime' })
</script>

<template>
  <div>
    <PageHero
      :eyebrow="PRIME.hero.eyebrow"
      :title="PRIME.hero.title"
      :em="PRIME.hero.em"
      :lead="PRIME.hero.lead"
      :scene="0"
      label="Artix Prime"
      mascot="prime"
    >
      <a v-magnetic :href="`mailto:${EMAIL}?subject=Artix%20Prime%20Institutional%20Enquiry`" class="btn btn-gold btn-lg">{{ PRIME.hero.cta }} <PhArrowRight :size="18" /></a>
      <a :href="SIGNUP" class="btn btn-ghost btn-lg">Open Account</a>
    </PageHero>
    <PtSplit id="pr-in" n="01" label="Liquidity" :scene="1" :head="PRIME.intro.head" :body="PRIME.intro.body" :img="PRIME.intro.img" flip />
    <PtFeatures id="pr-of" n="02" label="Capabilities" :scene="2" :head="PRIME.offer.head" :items="PRIME.offer.items" />
    <PtBand id="pr-bd" n="03" label="Artix Prime" :scene="3" v-bind="PRIME.band" :href="`mailto:${EMAIL}?subject=Artix%20Prime%20Institutional%20Enquiry`" />
    <PtSteps id="pr-st" n="04" label="Onboarding" :scene="1" :head="PRIME.steps.head" :items="PRIME.steps.items" :cta="PRIME.steps.cta" :href="`mailto:${EMAIL}?subject=Artix%20Prime%20Institutional%20Enquiry`" />
    <PtAccounts id="pr-ac" n="05" label="Accounts" :scene="4" :head="PRIME.accounts.head" />
    <HomeCta />
  </div>
</template>
