<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, tm } = useI18n()

const team = computed(() => [
  { name: 'Yacine', role: t('about.roles.founder'), icon: '👨‍💼' },
  { name: 'Sidahmed', role: t('about.roles.mechanic'), icon: '👨‍🔧' },
  { name: 'Mehdi', role: t('about.roles.service'), icon: '👤' },
  { name: 'Ahmed', role: t('about.roles.parts'), icon: '📦' }
])

const values = computed(() => [
  { title: t('about.valuesList.quality.title'), description: t('about.valuesList.quality.desc'), icon: '⭐' },
  { title: t('about.valuesList.customer.title'), description: t('about.valuesList.customer.desc'), icon: '❤️' },
  { title: t('about.valuesList.fair.title'), description: t('about.valuesList.fair.desc'), icon: '💰' },
  { title: t('about.valuesList.expert.title'), description: t('about.valuesList.expert.desc'), icon: '🎓' }
])
</script>

<template>
  <div class="about-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Hero Section -->
      <div class="mb-16 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">
          {{ t('about.title') }} <span class="text-primary">Yacine Autox</span>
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
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2 flex-shrink-0" fill="none"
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
          <div v-for="value in values" :key="value.title" class="card text-center group hover:-translate-y-2">
            <div class="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
              {{ value.icon }}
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

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="member in team" :key="member.name" class="card text-center group hover:-translate-y-2">
            <div class="text-7xl mb-4">{{ member.icon }}</div>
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
