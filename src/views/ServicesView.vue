<script setup>
import { ref } from 'vue'
import ServiceBookingForm from '@/components/ServiceBookingForm.vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const services = ref([
  {
    id: 1,
    name: 'Basic Oil Change',
    description: 'Standard oil change with conventional oil and new filter',
    duration: '30 minutes',
    price: 39.99,
    icon: '🛢️',
    features: ['Oil drain & refill', 'New oil filter', 'Fluid level check']
  },
  {
    id: 2,
    name: 'Synthetic Oil Change',
    description: 'Premium synthetic oil change for better engine protection',
    duration: '30 minutes',
    price: 69.99,
    icon: '⚡',
    features: ['Synthetic oil', 'Premium filter', 'Fluid level check', 'Tire pressure check']
  },
  {
    id: 3,
    name: 'Full Service Package',
    description: 'Comprehensive maintenance including oil change and inspection',
    duration: '90 minutes',
    price: 129.99,
    icon: '🔧',
    features: ['Synthetic oil change', 'Multi-point inspection', 'Brake check', 'Battery test', 'Tire rotation']
  }
])

const selectedService = ref(null)
const showBookingForm = ref(false)

const selectService = (service) => {
  selectedService.value = service
  showBookingForm.value = true
  setTimeout(() => {
    document.getElementById('booking-form')?.scrollIntoView({ behavior: 'smooth' })
  }, 100)
}
</script>

<template>
  <div class="services-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Header -->
      <div class="mb-12 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
          {{ t('services.title') }} <span class="text-primary">{{ t('services.services') }}</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400">{{ t('services.subtitle') }}</p>
      </div>

      <!-- Services Grid -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <div v-for="service in services" :key="service.id" class="card group cursor-pointer hover:-translate-y-2"
          @click="selectService(service)">
          <div class="text-center">
            <div class="text-6xl mb-4">{{ service.icon }}</div>
            <h3
              class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-2 group-hover:text-primary transition-colors duration-300">
              {{ service.name }}
            </h3>
            <p class="text-gray-600 dark:text-gray-400 mb-4">{{ service.description }}</p>

            <!-- Features -->
            <ul class="space-y-2 mb-6 text-left">
              <li v-for="(feature, index) in service.features" :key="index"
                class="flex items-center text-gray-700 dark:text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary mr-2 flex-shrink-0" fill="none"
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
                <span class="text-gray-900 dark:text-gray-100 font-semibold">{{ service.duration }}</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-gray-600 dark:text-gray-400">{{ t('services.price') }}:</span>
                <span class="text-3xl font-bold text-primary">{{ service.price }} DA</span>
              </div>
            </div>

            <!-- Book Button -->
            <button class="btn-primary w-full">
              {{ t('services.bookNow') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Location & Hours -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
        <!-- Location Card -->
        <div class="card">
          <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2" fill="none" viewBox="0 0 24 24"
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
              <span>N29, Bouinan</span>
            </p>
            <p class="flex items-start">
              <span class="font-semibold text-gray-900 dark:text-gray-100 w-24">{{ t('services.phone') }}:</span>
              <a href="tel:+213540567890" class="hover:text-primary transition-colors duration-300">+213 540 567 890</a>
            </p>
            <p class="flex items-start">
              <span class="font-semibold text-gray-900 dark:text-gray-100 w-24">{{ t('services.email') }}:</span>
              <a href="mailto:info@yacineautox.com"
                class="hover:text-primary transition-colors duration-300">info@yacineautox.com</a>
            </p>
          </div>

          <!-- Google Maps Embed -->
          <div class="mt-4 rounded-lg overflow-hidden border border-gray-200 dark:border-secondary-800 h-64">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d931.885070331275!2d2.98780076916304!3d36.5322886032777!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128f071cda9108ab%3A0xb1519efe056a27bf!2sN29%2C%20Bouinan!5e0!3m2!1sen!2sdz!4v1765672327188!5m2!1sen!2sdz"
              width="100%" height="100%" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
          </div>
        </div>

        <!-- Hours Card -->
        <div class="card">
          <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-primary mr-2" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {{ t('services.hours') }}
          </h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center py-3 border-b border-gray-200 dark:border-secondary-800">
              <span class="text-gray-700 dark:text-gray-300">{{ t('footer.weekdays') }}</span>
              <span class="font-semibold text-gray-900 dark:text-gray-100">8:00 AM - 6:00 PM</span>
            </div>
            <div class="flex justify-between items-center py-3 border-b border-gray-200 dark:border-secondary-800">
              <span class="text-gray-700 dark:text-gray-300">{{ t('footer.friday') }}</span>
              <span class="font-semibold text-gray-900 dark:text-gray-100">9:00 AM - 11:00 AM</span>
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

      <!-- Booking Form Section -->
      <div id="booking-form" class="scroll-mt-20">
        <ServiceBookingForm :selected-service="selectedService" />
      </div>
    </div>
  </div>
</template>
