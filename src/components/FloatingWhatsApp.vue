<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUiStore } from '@/stores/ui'
import { useSettingsStore } from '@/stores/settings'
import { usePrefersReducedMotion } from '@/composables/useScrollReveal'
import { useAnalytics } from '@/composables/useAnalytics'

const { t } = useI18n()
const uiStore = useUiStore()
const isReducedMotion = usePrefersReducedMotion()
const { trackWhatsappClick } = useAnalytics()

const showTooltip = ref(false)

const settingsStore = useSettingsStore()
const phoneNumber = computed(() => {
  const phone = settingsStore.contactInfo?.phone || '0791692130'
  const cleaned = phone.replace(/\D/g, '')
  if (cleaned.startsWith('0')) {
    return '213' + cleaned.substring(1)
  }
  if (!cleaned.startsWith('213')) {
    return '213' + cleaned
  }
  return cleaned
})

const waLink = computed(() => `https://wa.me/${phoneNumber.value}?text=${encodeURIComponent(t('whatsapp.greeting'))}`)

onMounted(() => {
  const tooltipShown = sessionStorage.getItem('waTooltipShown')
  if (!tooltipShown) {
    // Small delay before showing
    setTimeout(() => {
      showTooltip.value = true
      sessionStorage.setItem('waTooltipShown', 'true')
      
      // Auto hide after 6 seconds
      setTimeout(() => {
        showTooltip.value = false
      }, 6000)
    }, 2000)
  }
})

const dismissTooltip = () => {
  showTooltip.value = false
}
</script>

<template>
  <!-- Hide when mobile menu is open (avoids z-index overlap on small screens) -->
  <transition
    enter-active-class="transition-all duration-300 ease-out"
    enter-from-class="opacity-0 translate-y-8 scale-90"
    enter-to-class="opacity-100 translate-y-0 scale-100"
    leave-active-class="transition-all duration-200 ease-in"
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 translate-y-8 scale-90"
  >
    <div 
      v-show="!uiStore.isMobileMenuOpen"
      class="fixed z-40 end-6 flex flex-col items-end rtl:items-start rtl:end-auto rtl:start-6"
      style="bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));"
    >
      <!-- Tooltip -->
      <transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 translate-y-2"
      >
        <div 
          v-if="showTooltip" 
          class="mb-3 relative bg-white dark:bg-dark-light text-gray-800 dark:text-gray-100 px-4 py-3 rounded-lg shadow-lg text-sm font-medium border border-gray-200 dark:border-secondary-800 flex items-center space-x-2 rtl:space-x-reverse shadow-glow-sm"
        >
          <span>{{ t('whatsapp.tooltip') }}</span>
          <button 
            @click.stop="dismissTooltip"
            class="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1 rounded focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Dismiss tooltip"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <!-- Small triangle pointer -->
          <div class="absolute -bottom-2 end-5 rtl:end-auto rtl:start-5 w-4 h-4 bg-white dark:bg-dark-light border-b border-e border-gray-200 dark:border-secondary-800 transform rotate-45"></div>
        </div>
      </transition>

      <!-- WhatsApp Button -->
      <a 
        :href="waLink"
        @click="trackWhatsappClick"
        target="_blank"
        rel="noopener noreferrer"
        class="group relative flex items-center justify-center w-14 h-14 bg-[#25D366] text-white rounded-full shadow-lg hover:shadow-xl focus:outline-none focus:ring-4 focus:ring-primary focus:ring-offset-2 dark:focus:ring-offset-dark transition-all duration-300 ring-2 ring-primary ring-offset-2 dark:ring-offset-dark"
        :class="[!isReducedMotion ? 'animate-wa-breathe' : 'hover:scale-110']"
        :aria-label="t('whatsapp.ariaLabel')"
      >
        <!-- SVG WhatsApp Icon -->
        <svg class="w-8 h-8 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path d="M12.031 0C5.385 0 0 5.385 0 12.031c0 2.651.83 5.148 2.378 7.228L.471 24l4.91-1.282A11.97 11.97 0 0012.03 24c6.647 0 12.031-5.385 12.031-12.031S18.678 0 12.031 0zm0 22.016a9.92 9.92 0 01-5.068-1.385l-.364-.216-3.766.982.998-3.673-.237-.376A9.914 9.914 0 012.062 12.03c0-5.511 4.484-9.994 9.97-9.994 5.485 0 9.97 4.483 9.97 9.994s-4.485 9.986-9.971 9.986zm5.474-7.464c-.301-.151-1.782-.879-2.059-.979-.278-.1-.479-.151-.68.151-.201.301-.782.979-.958 1.18-.176.201-.352.226-.653.075-2.01-.758-3.563-2.316-4.321-4.331-.082-.22.12-.204.417-.801.075-.15.037-.278-.038-.429-.075-.151-.68-1.642-.932-2.25-.246-.595-.494-.515-.68-.524-.176-.008-.376-.008-.578-.008-.201 0-.527.075-.803.376-.277.301-1.054 1.029-1.054 2.508 0 1.48 1.079 2.91 1.229 3.111.15.2 2.122 3.238 5.14 4.542.719.31 1.28.495 1.718.634.721.228 1.378.196 1.895.119.582-.087 1.782-.728 2.034-1.431.251-.703.251-1.306.176-1.431-.075-.125-.276-.201-.577-.352z"/>
        </svg>
      </a>
    </div>
  </transition>
</template>

<style scoped>
.animate-wa-breathe {
  animation: wa-breathe 5s var(--ease-out-smooth, cubic-bezier(0.16, 1, 0.3, 1)) infinite;
}

@keyframes wa-breathe {
  0%, 100% {
    transform: scale(1);
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  }
  50% {
    transform: scale(1.08);
    box-shadow: 0 0 20px rgba(255, 184, 0, 0.5);
  }
}
</style>
