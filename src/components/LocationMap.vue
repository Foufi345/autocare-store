<script setup>
import { ref, onMounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useIntersectionObserver } from '@vueuse/core'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const settings = useSettingsStore()

const mapContainer = ref(null)
const shouldLoad = ref(false)

onMounted(() => {
  // Ensure settings are fetched 
  settings.fetchSettings()

  // Wait until we are within 500px of the map to inject the iframe
  const { stop } = useIntersectionObserver(
    mapContainer,
    ([{ isIntersecting }]) => {
      if (isIntersecting) {
        shouldLoad.value = true
        stop() // Only trigger once
      }
    },
    { rootMargin: '500px' }
  )
})
</script>

<template>
  <div ref="mapContainer" class="w-full bg-gray-50 dark:bg-dark-lighter border-t border-gray-200 dark:border-white/5 py-12 relative z-10">
    <div class="container mx-auto px-4">
      <div class="text-center mb-8">
        <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-2">
          {{ t('services.location') || 'Our Location' }}
        </h2>
        <p class="text-gray-600 dark:text-gray-400 max-w-xl mx-auto">
          {{ settings.contactInfo?.address }}
        </p>
      </div>
      
      <div class="w-full h-80 md:h-[400px] rounded-2xl overflow-hidden relative shadow-lg border border-gray-200 dark:border-white/10 bg-gray-200 dark:bg-gray-800 flex items-center justify-center">
        <!-- Skeleton spinner before lazy-load -->
        <div v-if="!shouldLoad" class="absolute inset-0 flex items-center justify-center">
          <svg class="animate-spin h-8 w-8 text-primary opacity-50" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>

        <!-- The iframe is completely omitted from DOM until shouldLoad is true -->
        <iframe
          v-if="shouldLoad"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3205.952733674686!2d2.9623030107234225!3d36.53113468270632!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x128f07839871245d%3A0xdbc946cbbf334f38!2sYacine%20lubrifiants!5e0!3m2!1sen!2sdz!4v1785356521576!5m2!1sen!2sdz"
          width="100%" 
          height="100%" 
          style="border:0;" 
          allowfullscreen="" 
          loading="lazy"
          referrerpolicy="strict-origin-when-cross-origin"
          class="map-iframe w-full h-full relative z-10 transition-opacity duration-1000 animate-fade-in"
        ></iframe>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fade-in {
  animation: fadeIn 1s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
</style>
