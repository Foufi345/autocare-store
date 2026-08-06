<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import IconBadge from '@/components/IconBadge.vue'
import { useHead } from '@unhead/vue'

const { t, tm } = useI18n()

useHead({
  title: computed(() => t('seo.about.title')),
  meta: [
    { name: 'description', content: computed(() => t('seo.about.description')) },
    { property: 'og:title', content: computed(() => t('seo.about.title')) },
    { property: 'og:description', content: computed(() => t('seo.about.description')) },
    { property: 'og:type', content: 'website' }
  ]
})

const shieldIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`
const headsetIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/><path d="M21 12v4a5 5 0 0 1-5 5H7"/></svg>`
const tagIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/><path d="m10 13 2 2 4-4"/></svg>`
const awardIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.89"/></svg>`

const team = computed(() => [
  { name: 'Yacine', role: t('about.roles.founder'), photo: null, initials: 'Y' },
  { name: 'Ayoub', role: t('about.roles.mechanic'), photo: null, initials: 'A' },
  { name: 'Mehdi', role: t('about.roles.service'), photo: null, initials: 'M' },
])

const values = computed(() => [
  { title: t('about.valuesList.quality.title'), description: t('about.valuesList.quality.desc'), icon: shieldIcon },
  { title: t('about.valuesList.customer.title'), description: t('about.valuesList.customer.desc'), icon: headsetIcon },
  { title: t('about.valuesList.fair.title'), description: t('about.valuesList.fair.desc'), icon: tagIcon },
  { title: t('about.valuesList.expert.title'), description: t('about.valuesList.expert.desc'), icon: awardIcon }
])
</script>

<template>
  <div class="about-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Breadcrumb -->
      <nav class="text-sm mb-6" aria-label="Breadcrumb">
        <ol class="list-none p-0 inline-flex">
          <li class="flex items-center">
            <router-link :to="{ name: 'home', params: { locale: $i18n.locale } }" class="text-gray-500 hover:text-primary capitalize">{{ t('nav.home') }}</router-link>
            <svg class="fill-current w-3 h-3 mx-3 text-gray-400 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
          </li>
          <li>
            <span class="text-gray-900 dark:text-gray-100 capitalize" aria-current="page">{{ t('nav.about') }}</span>
          </li>
        </ol>
      </nav>

      <!-- Hero Section -->
      <div class="mb-16 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">
          {{ t('about.title') }} <span class="text-primary">Yacine Lubrifiants</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          {{ t('about.subtitle') }}
        </p>
      </div>

      <!-- Story Section -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
        <div class="card">
          <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">{{ t('about.story') }}</h2>
          <div class="space-y-4 text-gray-700 dark:text-gray-300">
            <p>{{ t('about.storyText.p1') }}</p>
            <p>{{ t('about.storyText.p2') }}</p>
            <p>{{ t('about.storyText.p3') }}</p>
          </div>
        </div>

        <div class="card">
          <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">{{ t('about.mission') }}
          </h2>
          <div class="text-gray-700 dark:text-gray-300 space-y-4">
            <p class="text-lg font-semibold text-primary">
              "{{ t('about.missionQuote') }}"
            </p>
            <p>
              {{ t('about.missionText.intro') }}
            </p>
            <ul class="space-y-3">
              <li v-for="(item, index) in tm('about.missionText.list')" :key="index" class="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary me-2 flex-shrink-0" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                {{ item }}
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Values Section -->
      <div class="mb-20">
        <h2 class="text-4xl font-heading font-bold text-center text-gray-900 dark:text-gray-100 mb-12">
          {{ t('about.values') }} <span class="text-primary">{{ t('about.valuesTitle') }}</span>
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="value in values" :key="value.title" class="card text-center group hover:-translate-y-2 flex flex-col items-center">
            <div class="mb-6 transform group-hover:scale-110 transition-transform duration-300">
              <IconBadge size="lg">
                <span v-html="value.icon" class="w-full h-full flex items-center justify-center"></span>
              </IconBadge>
            </div>
            <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-gray-100 mb-3">{{ value.title }}</h3>
            <p class="text-gray-600 dark:text-gray-400">{{ value.description }}</p>
          </div>
        </div>
      </div>

      <!-- Team Section -->
      <div class="mb-20">
        <h2 class="text-4xl font-heading font-bold text-center text-gray-900 dark:text-gray-100 mb-4">
          {{ t('about.team') }} <span class="text-primary">{{ t('about.teamTitle') }}</span>
        </h2>
        <p class="text-center text-gray-600 dark:text-gray-400 mb-12 text-lg">{{ t('about.teamSubtitle') }}</p>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          <div v-for="member in team" :key="member.name" class="card text-center group hover:-translate-y-2 flex flex-col items-center border border-gray-200 dark:border-secondary-800 hover:border-primary/50 transition-all duration-300">
            <div class="mb-6 relative w-24 h-24 rounded-full overflow-hidden bg-gray-100  flex items-center justify-center ring-2 ring-transparent group-hover:ring-primary transition-all duration-300 shadow-lg group-hover:shadow-glow-sm transform group-hover:scale-105">
              <img v-if="member.photo" :src="member.photo" :alt="member.name" class="w-full h-full object-cover" />
              <span v-else class="text-4xl font-heading font-bold text-primary">{{ member.initials }}</span>
            </div>
            <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{{ member.name }}</h3>
            <p class="text-primary font-medium">{{ member.role }}</p>
          </div>
        </div>
      </div>

      <!-- CTA Section -->
      <div class="card text-center bg-gradient-to-r from-primary-900 to-primary-700 border-primary">
        <h2 class="text-3xl md:text-4xl font-heading font-bold text-white mb-4">
          {{ t('about.ready') }}
        </h2>
        <p class="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
          {{ t('about.readySubtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="/shop" class="btn-secondary">{{ t('cta.browse') }}</a>
          <a href="/services"
            class="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105">
            {{ t('cta.schedule') }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
