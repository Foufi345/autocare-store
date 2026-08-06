<script setup>
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import { onMounted, computed } from 'vue'
import { cldUrl } from '@/lib/cloudinary'
import { useAnalytics } from '@/composables/useAnalytics'

const { t, locale } = useI18n()
const settings = useSettingsStore()

onMounted(() => {
  settings.fetchSettings()
})

const optimizedLogo = computed(() => {
  return settings.logo?.url ? cldUrl(settings.logo.url, { height: 100, crop: 'fit' }) : null
})

const { trackGoogleReviewClick } = useAnalytics()
</script>

<template>
  <footer class="bg-gray-100 dark:bg-dark-lighter border-t border-gray-200 dark:border-secondary-800">
    <div class="container mx-auto px-4 py-12">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <!-- Brand -->
        <div class="lg:col-span-1">
          <RouterLink :to="{ name: 'home', params: { locale } }" class="flex items-center space-x-3 rtl:space-x-reverse mb-4">
            <img v-if="optimizedLogo" :src="optimizedLogo" alt="Yacine Lubrifiants" class="h-10 w-auto" loading="lazy" />
            <img v-else src="@/assets/logo-yacine.svg" alt="Yacine Lubrifiants" class="h-10 w-auto" loading="lazy" />
          </RouterLink>
          <p class="text-gray-600 dark:text-gray-400 mb-6">
            {{ t('footer.description') }}
          </p>
          
          <!-- Social Links -->
          <div class="flex space-x-4 rtl:space-x-reverse">
            <a v-if="settings.socialLinks?.facebook" :href="settings.socialLinks.facebook" target="_blank" rel="noopener noreferrer" class="bg-white dark:bg-dark-light hover:bg-primary hover:text-white p-2 rounded-lg text-gray-500 dark:text-gray-400 transition-all duration-300 shadow-sm">
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a v-if="settings.socialLinks?.instagram" :href="settings.socialLinks.instagram" target="_blank" rel="noopener noreferrer" class="bg-white dark:bg-dark-light hover:bg-primary hover:text-white p-2 rounded-lg text-gray-500 dark:text-gray-400 transition-all duration-300 shadow-sm">
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
            </a>
            <a v-if="settings.socialLinks?.tiktok" :href="settings.socialLinks.tiktok" target="_blank" rel="noopener noreferrer" class="bg-white dark:bg-dark-light hover:bg-primary hover:text-white p-2 rounded-lg text-gray-500 dark:text-gray-400 transition-all duration-300 shadow-sm">
              <svg class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.97v7.2c0 1.73-.42 3.47-1.32 4.95-1.47 2.45-4.14 3.98-7.01 3.94-2.58-.02-5.06-1.12-6.71-3.09-1.78-2.12-2.39-5.07-1.62-7.76.77-2.69 2.84-4.83 5.51-5.6 1.48-.43 3.06-.41 4.54.04V12.7c-1.07-.37-2.28-.27-3.26.29-.98.56-1.66 1.55-1.84 2.66-.23 1.42.27 2.89 1.3 3.82.95.87 2.3 1.25 3.56.97 1.26-.28 2.3-1.22 2.7-2.43.23-.71.28-1.48.28-2.23V.02z"/></svg>
            </a>
          </div>
          
          <div class="mt-4">
            <a href="https://g.page/r/your-google-review-link" @click="trackGoogleReviewClick" target="_blank" rel="noopener noreferrer" class="inline-flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-primary transition-colors">
              <span class="text-yellow-400 me-2 text-lg">★★★★★</span>
              {{ t('footer.leaveReview', 'Leave us a review on Google') }}
            </a>
          </div>
        </div>

        <!-- Quick Links -->
        <div>
          <h3 class="text-lg font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{ t('footer.quickLinks') }}</h3>
          <ul class="space-y-3">
            <li>
              <RouterLink :to="{ name: 'home', params: { locale } }" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">
                {{ t('nav.home') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'shop', params: { locale } }" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">
                {{ t('nav.shop') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'services', params: { locale } }" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">
                {{ t('nav.services') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'about', params: { locale } }" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">
                {{ t('nav.about') }}
              </RouterLink>
            </li>
            <li>
              <RouterLink :to="{ name: 'contact', params: { locale } }" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">
                {{ t('nav.contact') }}
              </RouterLink>
            </li>
          </ul>
        </div>

        <!-- Contact Us -->
        <div>
          <h3 class="text-lg font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{ t('footer.contactUs') }}</h3>
          <ul class="space-y-3 text-gray-600 dark:text-gray-400">
            <li class="flex items-start">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary me-2 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{{ settings.contactInfo.address }}</span>
            </li>
            <li class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary me-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
              <a :href="'tel:' + settings.contactInfo.phone.replace(/\\s/g, '')" class="hover:text-primary transition-colors duration-300">{{ settings.contactInfo.phone }}</a>
            </li>
            <li class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-primary me-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <a :href="'mailto:' + settings.contactInfo.email" class="hover:text-primary transition-colors duration-300">{{ settings.contactInfo.email }}</a>
            </li>
          </ul>

          <!-- Service Area -->
          <div class="mt-6 pt-4 border-t border-gray-200/50 dark:border-secondary-800/50">
            <h4 class="text-sm font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center">
              <svg class="h-4 w-4 text-primary me-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {{ t('footer.serviceArea') }}
            </h4>
            <p class="text-sm text-gray-600 dark:text-gray-400">
              {{ t('footer.serviceAreaText') }}
            </p>
          </div>
        </div>

        <!-- Opening Hours -->
        <div>
          <h3 class="text-lg font-heading font-semibold text-gray-900 dark:text-gray-100 mb-4">{{ t('footer.openingHours') }}</h3>
          <ul class="space-y-2 text-xs text-gray-600 dark:text-gray-400">
            <li v-for="hour in settings.businessHours" :key="hour.label" class="flex justify-between items-center border-b border-gray-200/50 dark:border-secondary-800/50 pb-1">
              <span class="font-medium text-gray-700 dark:text-gray-300 capitalize">{{ hour.label }}</span>
              <span class="font-semibold" :class="hour.value.toLowerCase() === 'closed' ? 'text-red-500 dark:text-red-400' : 'text-gray-900 dark:text-gray-100'">{{ hour.value }}</span>
            </li>
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-gray-200 dark:border-secondary-800 mt-12 pt-8">
        <div class="flex flex-col md:flex-row justify-between items-center">
          <p class="text-gray-600 dark:text-gray-400 text-sm mb-4 md:mb-0">
            © {{ new Date().getFullYear() }} Yacine Lubrifiants. {{ t('footer.rights') }}
          </p>
          <div class="flex space-x-6 rtl:space-x-reverse text-sm">
            <a href="#" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">{{ t('footer.privacy') }}</a>
            <a href="#" class="text-gray-600 dark:text-gray-400 hover:text-primary transition-colors duration-300">{{ t('footer.terms') }}</a>
          </div>
        </div>
        <div class="text-center mt-4">
          <a href="https://miss-yahiaoui-portfolio.vercel.app/" target="_blank" rel="noopener noreferrer" class="signature-link">By Miss Yahiaoui</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.signature-link {
  font-family: 'Caveat', cursive;
  font-size: 1.4rem;
  font-weight: 700;
  color: #9ca3af;
  letter-spacing: 0.04em;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: inline-block;
  text-decoration: none;
}

.signature-link:hover,
.signature-link:focus,
.signature-link:active {
  color: #fbbf24;
  text-shadow: 
    0 0 6px rgba(251, 191, 36, 0.9), 
    0 0 16px rgba(245, 158, 11, 0.7),
    0 0 30px rgba(234, 179, 8, 0.5);
  transform: scale(1.1) rotate(-1deg);
}
</style>
