<script setup>
import { ref, onMounted } from 'vue'
import ServiceBookingForm from '@/components/ServiceBookingForm.vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase'
import { useSettingsStore } from '@/stores/settings'
import IconBadge from '@/components/IconBadge.vue'
import { useHead } from '@unhead/vue'
import { useJsonLd } from '@/composables/useJsonLd'
import { computed } from 'vue'

const { t, tm, locale } = useI18n()
const { getServiceSchema } = useJsonLd()

const services = ref([])
const loading = ref(true)

const settingsStore = useSettingsStore()

const fetchServicesAndSettings = async () => {
  loading.value = true
  try {
    const [servicesRes, settingsRes] = await Promise.all([
      supabase.from('service_packages').select('*').eq('is_active', true).order('position'),
      supabase.from('site_settings').select('*')
    ])

    if (servicesRes.error) throw servicesRes.error
    if (settingsRes.error) throw settingsRes.error

    const dropletsIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M7 16.3c2.2 0 4-1.83 4-4.05 0-1.16-.57-2.26-1.71-3.19S7 2.9 7 2.9s-2.29 6.16-3.29 7.16c-1.14.93-1.71 2.03-1.71 3.19 0 2.22 1.8 4.05 4 4.05z"/><path d="M12.56 6.6A10.97 10.97 0 0 1 14 8c2 2.5 4 5.5 4 8 0 3.31-2.69 6-6 6s-6-2.69-6-6"/></svg>`
    const zapIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`
    const wrenchIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-full h-full"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`

    const iconMap = {
      'basic-maintenance': dropletsIcon,
      'synthetic-oil-change': zapIcon,
      'full-service-and-inspection': wrenchIcon
    }

    services.value = servicesRes.data.map(s => ({
      ...s,
      icon: iconMap[s.slug] || wrenchIcon,
      features: [] // Placeholder for now
    }))

    if (settingsRes.data && settingsRes.data.length > 0) {
      settingsStore.fetchSettings() // Just trigger the global fetch to cache it
    }

  } catch (error) {
    console.error('Error fetching services or settings:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchServicesAndSettings()
})

const selectedService = ref(null)
const showBookingForm = ref(false)

const selectService = (service) => {
  selectedService.value = service
  showBookingForm.value = true
  setTimeout(() => {
    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })
  }, 100)
}

useHead({
  title: computed(() => t('seo.services.title')),
  meta: [
    { name: 'description', content: computed(() => t('seo.services.description')) },
    { property: 'og:title', content: computed(() => t('seo.services.title')) },
    { property: 'og:description', content: computed(() => t('seo.services.description')) },
    { property: 'og:type', content: 'website' }
  ],
  script: computed(() => {
    const scripts = []
    const schema = getServiceSchema(services.value, locale.value)
    if (schema) {
      scripts.push({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema)
      })
    }
    return scripts
  })
})
</script>

<template>
  <div class="services-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Breadcrumb -->
      <nav class="text-sm mb-6" aria-label="Breadcrumb">
        <ol class="list-none p-0 inline-flex">
          <li class="flex items-center">
            <router-link :to="{ name: 'home', params: { locale: $i18n.locale } }" class="text-gray-500 hover:text-primary capitalize">{{ t('nav.home') }}</router-link>
            <svg class="fill-current w-3 h-3 mx-3 text-gray-400 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
          </li>
          <li>
            <span class="text-gray-900 dark:text-gray-100 capitalize" aria-current="page">{{ t('nav.services') }}</span>
          </li>
        </ol>
      </nav>

      <!-- Header -->
      <div class="mb-12 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
          {{ t('services.title') }} <span class="text-primary">{{ t('services.services') }}</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400">{{ t('services.subtitle') }}</p>
      </div>

      <div v-if="loading" class="text-center py-20">
        <span class="animate-spin text-4xl inline-block">⏳</span>
      </div>

      <template v-else>
        <!-- Services Grid -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16 items-stretch">
          <div v-for="service in services" :key="service.id"
            class="card group cursor-pointer hover:-translate-y-2 flex flex-col"
            @click="selectService(service)">

            <!-- Icon -->
            <div class="mb-6 flex justify-center">
              <IconBadge size="lg">
                <span v-html="service.icon" class="w-full h-full flex items-center justify-center"></span>
              </IconBadge>
            </div>

            <!-- Name -->
            <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-2 text-center group-hover:text-primary transition-colors duration-300">
              {{ service.name }}
            </h3>

            <!-- Description — grows to fill space, pushing button down -->
            <p class="text-gray-600 dark:text-gray-400 mb-4 text-center flex-1">{{ service.description }}</p>

            <!-- Features -->
            <ul v-if="service.features.length > 0" class="space-y-2 mb-6 text-start">
              <li v-for="(feature, index) in service.features" :key="index"
                class="flex items-center text-gray-700 dark:text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary me-2 flex-shrink-0" fill="none"
                  viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                </svg>
                {{ feature }}
              </li>
            </ul>

            <!-- Price & Duration -->
            <div class="border-t border-gray-200 dark:border-secondary-800 pt-4 mb-4">
              <div class="flex justify-between items-center mb-2">
                <span class="text-gray-600 dark:text-gray-400">{{ t('services.duration') }}:</span>
                <span class="text-gray-900 dark:text-gray-100 font-semibold">{{ service.duration_minutes }} minutes</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600 dark:text-gray-400">{{ t('services.price') }}:</span>
                <span class="text-3xl font-bold text-primary"><span dir="ltr">{{ service.price }} DA</span></span>
              </div>
            </div>

            <!-- Book Button — always at the bottom -->
            <button class="btn-primary w-full mt-auto">
              {{ t('services.bookNow') }}
            </button>
          </div>
        </div>

        <!-- Location & Hours -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          <!-- Location Card -->
          <div class="card">
            <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary me-2" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              {{ t('services.location') }}
            </h3>
            <div class="space-y-3 text-gray-700 dark:text-gray-300 mb-4">
              <p class="flex items-start">
                <span class="font-semibold text-gray-900 dark:text-gray-100 w-24">{{ t('services.address') }}:</span>
                <span>{{ settingsStore.contactInfo?.address }}</span>
              </p>
              <p class="flex items-start">
                <span class="font-semibold text-gray-900 dark:text-gray-100 w-24">{{ t('services.phone') }}:</span>
                <a :href="'tel:' + settingsStore.contactInfo?.phone?.replace(/\s/g, '')" class="hover:text-primary transition-colors duration-300">{{ settingsStore.contactInfo?.phone }}</a>
              </p>
              <p class="flex items-start">
                <span class="font-semibold text-gray-900 dark:text-gray-100 w-24">{{ t('services.email') }}:</span>
                <a :href="'mailto:' + settingsStore.contactInfo?.email"
                  class="hover:text-primary transition-colors duration-300">{{ settingsStore.contactInfo?.email }}</a>
              </p>
            </div>

            <!-- Google Maps Embed -->
            <div class="mt-4 rounded-lg overflow-hidden border border-gray-200 dark:border-secondary-800 h-64">
              <iframe v-if="settingsStore.mapLocation?.embed_url"
                :src="settingsStore.mapLocation.embed_url"
                width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
            </div>
          </div>

          <!-- Hours Card -->
          <div class="card">
            <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary me-2" fill="none" viewBox="0 0 24 24"
                stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ t('services.hours') }}
            </h3>
            <div class="space-y-3">
              <div v-for="hour in settingsStore.businessHours" :key="hour.label" class="flex justify-between items-center py-3 border-b border-gray-200 dark:border-secondary-800">
                <span class="text-gray-700 dark:text-gray-300">{{ t('footer.' + hour.label.toLowerCase()) || hour.label }}</span>
                <span class="font-semibold text-gray-900 dark:text-gray-100">{{ hour.value }}</span>
              </div>
            </div>

            <!-- Additional Info -->
            <div class="mt-6 p-4 bg-primary/10 border border-primary/30 rounded-lg">
              <p class="text-sm text-gray-700 dark:text-gray-300">
                💡 <span class="font-semibold text-gray-900 dark:text-gray-100">{{ t('services.proTip') }}</span> {{
                  t('services.tipText') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Internal Linking Banner -->
        <div class="mb-16 mt-8">
          <div class="bg-gradient-to-r from-primary-900 to-primary-700 rounded-xl p-8 text-center text-white shadow-xl">
            <h3 class="text-2xl md:text-3xl font-heading font-bold mb-4">Need high-quality parts for your service?</h3>
            <p class="text-lg text-white/90 mb-6">Browse our shop for premium engine oils, reliable spare parts, and auto accessories.</p>
            <router-link :to="{ name: 'shop', params: { locale: $i18n.locale } }" class="inline-block bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105">
              {{ t('nav.shop') }}
            </router-link>
          </div>
        </div>

        <!-- Booking Form Section -->
        <div id="booking-form" class="scroll-mt-20">
          <ServiceBookingForm :selected-service="selectedService" :services="services" />
        </div>
      </template>
    </div>
  </div>
</template>
