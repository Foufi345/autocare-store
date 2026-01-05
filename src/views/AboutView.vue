<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const team = [
  { name: 'Yacine', role: 'Founder & CEO', icon: '👨‍💼' },
  { name: 'Ali', role: 'Head Mechanic', icon: '🔧' },
  { name: 'Sara', role: 'Customer Service', icon: '💁‍♀️' },
  { name: 'Ahmed', role: 'Parts Specialist', icon: '📦' }
]

const values = [
  { title: 'Quality First', description: 'We never compromise on the quality of our products and services', icon: '⭐' },
  { title: 'Customer Focus', description: 'Your satisfaction is our top priority', icon: '❤️' },
  { title: 'Fair Pricing', description: 'Competitive prices without hidden fees', icon: '💰' },
  { title: 'Expert Team', description: 'Certified professionals with years of experience', icon: '🎓' }
]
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
            <p>
              Founded in 2013, Yacine Autox started as a small garage with a big dream: to provide 
              car enthusiasts and everyday drivers with access to premium automotive products and 
              expert service they can trust.
            </p>
            <p>
              Over the years, we've grown from a single-bay shop to a comprehensive automotive 
              destination, serving thousands of satisfied customers. Our commitment to quality, 
              fair pricing, and exceptional customer service has made us a trusted name in the community.
            </p>
            <p>
              Today, we offer an extensive range of accessories and professional maintenance services, 
              all backed by our dedication to automotive excellence.
            </p>
          </div>
        </div>

        <div class="card">
          <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">{{ t('about.mission') }}</h2>
          <div class="text-gray-700 dark:text-gray-300 space-y-4">
            <p class="text-lg font-semibold text-primary">
              "{{ t('about.missionQuote') }}"
            </p>
            <p>
              We believe that every vehicle deserves the best care, and every driver deserves 
              transparency and honesty. That's why we:
            </p>
            <ul class="space-y-3">
              <li class="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Source only the highest quality parts and accessories
              </li>
              <li class="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Provide transparent, upfront pricing with no hidden fees
              </li>
              <li class="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Employ certified technicians who love what they do
              </li>
              <li class="flex items-start">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                Build lasting relationships with our customers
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
          <div 
            v-for="value in values" 
            :key="value.title"
            class="card text-center group hover:-translate-y-2"
          >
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
          <div 
            v-for="member in team" 
            :key="member.name"
            class="card text-center group hover:-translate-y-2"
          >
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
          <a href="/services" class="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105">
            {{ t('cta.schedule') }}
          </a>
        </div>
      </div>
    </div>
  </div>
</template>
