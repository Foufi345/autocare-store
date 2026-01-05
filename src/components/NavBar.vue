<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useThemeStore } from '@/stores/theme'
import { useI18n } from 'vue-i18n'

const cartStore = useCartStore()
const themeStore = useThemeStore()
const { locale, t } = useI18n()

const mobileMenuOpen = ref(false)
const languageMenuOpen = ref(false)

const toggleMobileMenu = () => {
  mobileMenuOpen.value = !mobileMenuOpen.value
}

const toggleLanguageMenu = () => {
  languageMenuOpen.value = !languageMenuOpen.value
}

const currentLanguage = computed(() => {
  const langs = {
    en: { name: 'English', flag: '🇬🇧' },
    fr: { name: 'Français', flag: '🇫🇷' },
    ar: { name: 'العربية', flag: '🇸🇦' }
  }
  return langs[locale.value] || langs.en
})

const changeLanguage = (lang) => {
  locale.value = lang
  localStorage.setItem('locale', lang)
  
  // Update document direction for RTL support
  if (lang === 'ar') {
    document.documentElement.setAttribute('dir', 'rtl')
  } else {
    document.documentElement.setAttribute('dir', 'ltr')
  }
  
  languageMenuOpen.value = false
}

// Initialize RTL on mount if Arabic
if (locale.value === 'ar') {
  document.documentElement.setAttribute('dir', 'rtl')
}
</script>

<template>
  <nav class="bg-white dark:bg-dark-lighter border-b border-gray-200 dark:border-secondary-800 sticky top-0 z-50 backdrop-blur-lg bg-opacity-95 dark:bg-opacity-95">
    <div class="container mx-auto px-4 py-4">
      <div class="flex items-center justify-between">
        <!-- Logo -->
        <RouterLink to="/" class="flex items-center space-x-3 group">
          <img src="@/assets/logo-yacine.svg" alt="Yacine Autox" class="h-12 w-auto transition-transform duration-300 group-hover:scale-105" />
        </RouterLink>

        <!-- Desktop Navigation -->
        <div class="hidden md:flex items-center space-x-6">
          <RouterLink to="/" class="nav-link">{{ t('nav.home') }}</RouterLink>
          <RouterLink to="/shop" class="nav-link">{{ t('nav.shop') }}</RouterLink>
          <RouterLink to="/services" class="nav-link">{{ t('nav.services') }}</RouterLink>
          <RouterLink to="/about" class="nav-link">{{ t('nav.about') }}</RouterLink>
          <RouterLink to="/contact" class="nav-link">{{ t('nav.contact') }}</RouterLink>
          
          <!-- Theme Toggle -->
          <button 
            @click="themeStore.toggleTheme"
            class="p-2 rounded-lg bg-gray-100 dark:bg-dark-light hover:bg-gray-200 dark:hover:bg-dark text-gray-700 dark:text-gray-300 transition-all duration-300 transform hover:scale-110"
            :title="themeStore.isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
          >
            <svg v-if="themeStore.isDark" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
            </svg>
          </button>

          <!-- Language Switcher -->
          <div class="relative">
            <button 
              @click="toggleLanguageMenu"
              class="flex items-center space-x-2 p-2 rounded-lg bg-gray-100 dark:bg-dark-light hover:bg-gray-200 dark:hover:bg-dark text-gray-700 dark:text-gray-300 transition-all duration-300"
            >
              <span class="text-xl">{{ currentLanguage.flag }}</span>
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            <!-- Language Dropdown -->
            <transition
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="opacity-0 scale-95 -translate-y-2"
              enter-to-class="opacity-100 scale-100 translate-y-0"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="opacity-100 scale-100 translate-y-0"
              leave-to-class="opacity-0 scale-95 -translate-y-2"
            >
              <div v-if="languageMenuOpen" class="absolute right-0 mt-2 w-48 bg-white dark:bg-dark-lighter border border-gray-200 dark:border-secondary-800 rounded-lg shadow-lg overflow-hidden">
                <button 
                  @click="changeLanguage('en')"
                  class="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-dark-light transition-colors duration-200 text-gray-800 dark:text-gray-200"
                  :class="{ 'bg-primary/10': locale === 'en' }"
                >
                  <span class="text-xl">🇬🇧</span>
                  <span>English</span>
                </button>
                <button 
                  @click="changeLanguage('fr')"
                  class="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-dark-light transition-colors duration-200 text-gray-800 dark:text-gray-200"
                  :class="{ 'bg-primary/10': locale === 'fr' }"
                >
                  <span class="text-xl">🇫🇷</span>
                  <span>Français</span>
                </button>
                <button 
                  @click="changeLanguage('ar')"
                  class="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-100 dark:hover:bg-dark-light transition-colors duration-200 text-gray-800 dark:text-gray-200"
                  :class="{ 'bg-primary/10': locale === 'ar' }"
                >
                  <span class="text-xl">🇸🇦</span>
                  <span>العربية</span>
                </button>
              </div>
            </transition>
          </div>
          
          <!-- Cart Icon -->
          <RouterLink to="/cart" class="relative">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-600 dark:text-gray-300 hover:text-primary transition-colors duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span v-if="cartStore.itemCount > 0" class="absolute -top-2 -right-2 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {{ cartStore.itemCount }}
            </span>
          </RouterLink>
        </div>

        <!-- Mobile Menu Button -->
        <button @click="toggleMobileMenu" class="md:hidden text-gray-600 dark:text-gray-300 hover:text-primary transition-colors duration-300">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path v-if="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            <path v-else stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Mobile Navigation -->
      <transition
        enter-active-class="transition-all duration-300 ease-out"
        enter-from-class="opacity-0 -translate-y-4"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-200 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-4"
      >
        <div v-if="mobileMenuOpen" class="md:hidden mt-4 pb-4 space-y-3">
          <RouterLink to="/" class="block nav-link" @click="toggleMobileMenu">{{ t('nav.home') }}</RouterLink>
          <RouterLink to="/shop" class="block nav-link" @click="toggleMobileMenu">{{ t('nav.shop') }}</RouterLink>
          <RouterLink to="/services" class="block nav-link" @click="toggleMobileMenu">{{ t('nav.services') }}</RouterLink>
          <RouterLink to="/about" class="block nav-link" @click="toggleMobileMenu">{{ t('nav.about') }}</RouterLink>
          <RouterLink to="/contact" class="block nav-link" @click="toggleMobileMenu">{{ t('nav.contact') }}</RouterLink>
          
          <!-- Mobile Theme & Language Toggle -->
          <div class="flex items-center space-x-4 pt-4 border-t border-gray-200 dark:border-secondary-800">
            <button 
              @click="themeStore.toggleTheme"
              class="flex-1 flex items-center justify-center space-x-2 p-3 rounded-lg bg-gray-100 dark:bg-dark-light hover:bg-gray-200 dark:hover:bg-dark text-gray-700 dark:text-gray-300 transition-all duration-300"
            >
              <svg v-if="themeStore.isDark" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
              <span class="text-sm">{{ themeStore.isDark ? 'Light' : 'Dark' }}</span>
            </button>
            
            <div class="flex-1 flex items-center space-x-2">
              <button 
                @click="changeLanguage('en')"
                class="flex-1 p-3 rounded-lg text-xl transition-all duration-200"
                :class="locale === 'en' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-dark-light'"
              >🇬🇧</button>
              <button 
                @click="changeLanguage('fr')"
                class="flex-1 p-3 rounded-lg text-xl transition-all duration-200"
                :class="locale === 'fr' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-dark-light'"
              >🇫🇷</button>
              <button 
                @click="changeLanguage('ar')"
                class="flex-1 p-3 rounded-lg text-xl transition-all duration-200"
                :class="locale === 'ar' ? 'bg-primary text-white' : 'bg-gray-100 dark:bg-dark-light'"
              >🇸🇦</button>
            </div>
          </div>
          
          <RouterLink to="/cart" class="block nav-link flex items-center" @click="toggleMobileMenu">
            {{ t('nav.cart') }}
            <span v-if="cartStore.itemCount > 0" class="ml-2 bg-primary text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
              {{ cartStore.itemCount }}
            </span>
          </RouterLink>
        </div>
      </transition>
    </div>
  </nav>
</template>

<style scoped>
.nav-link {
  @apply text-gray-700 dark:text-gray-300 hover:text-primary font-medium transition-colors duration-300 relative;
}

.nav-link::after {
  content: '';
  @apply absolute left-0 bottom-0 w-0 h-0.5 bg-primary transition-all duration-300;
}

.nav-link:hover::after {
  @apply w-full;
}

.router-link-active {
  @apply text-primary;
}
</style>
