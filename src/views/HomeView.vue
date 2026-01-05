<script setup>
import { RouterLink } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const features = computed(() => [
  {
    icon: '🏎️',
    title: t('features.premium.title'),
    description: t('features.premium.desc')
  },
  {
    icon: '🔧',
    title: t('features.expert.title'),
    description: t('features.expert.desc')
  },
  {
    icon: '⚡',
    title: t('features.fast.title'),
    description: t('features.fast.desc')
  },
  {
    icon: '💯',
    title: t('features.prices.title'),
    description: t('features.prices.desc')
  }
])

const categories = computed(() => [
  { name: t('categories.exterior'), icon: '🚗', link: '/shop?category=exterior' },
  { name: t('categories.interior'), icon: '🪑', link: '/shop?category=interior' },
  { name: t('categories.lighting'), icon: '💡', link: '/shop?category=lighting' },
  { name: t('categories.performance'), icon: '⚙️', link: '/shop?category=performance' },
  { name: t('categories.wheels'), icon: '🛞', link: '/shop?category=wheels' },
  { name: t('categories.audio'), icon: '🔊', link: '/shop?category=audio' }
])

const isVisible = ref(false)

onMounted(() => {
  setTimeout(() => {
    isVisible.value = true
  }, 100)
})
</script>

<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="relative bg-gradient-to-br from-gray-100 via-white to-gray-50 dark:bg-dark dark:bg-none min-h-[90vh] flex items-center overflow-hidden">
      <!-- Animated Background Elements -->
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute -top-1/2 -right-1/4 w-96 h-96 bg-primary rounded-full opacity-10 blur-3xl animate-pulse"></div>
        <div class="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-secondary rounded-full opacity-10 blur-3xl animate-pulse delay-1000"></div>
      </div>

      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-4xl mx-auto text-center">
          <transition
            enter-active-class="transition-all duration-1000 ease-out"
            enter-from-class="opacity-0 translate-y-8"
            enter-to-class="opacity-100 translate-y-0"
          >
            <div v-if="isVisible">
              <h1 class="text-5xl md:text-7xl font-heading font-black text-gray-900 dark:text-gray-100 mb-6 leading-tight">
                {{ t('hero.welcome') }}
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-400">
                  Yacine Autox
                </span>
              </h1>
              <p class="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
                {{ t('hero.subtitle') }} <span class="text-primary font-semibold">{{ t('hero.accessories') }}</span> 
                {{ t('hero.and') }} <span class="text-primary font-semibold">{{ t('hero.professionalServices') }}</span>
              </p>

              <!-- Dual CTAs -->
              <div class="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
                <RouterLink to="/shop" class="btn-primary text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center group">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  {{ t('hero.shopBtn') }}
                </RouterLink>
                
                <RouterLink to="/services" class="btn-secondary text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center group">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 mr-2 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {{ t('hero.bookBtn') }}
                </RouterLink>
              </div>

              <!-- Stats -->
              <div class="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">500+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.products') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">2000+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.clients') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">10+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.experience') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">5★</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.rating') }}</div>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div class="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-gray-100 dark:bg-dark-lighter">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl md:text-5xl font-heading font-bold text-center text-gray-900 dark:text-white mb-16">
          {{ t('features.title') }} <span class="text-primary">{{ t('features.brandName') }}</span>
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div 
            v-for="(feature, index) in features" 
            :key="index"
            class="card text-center group cursor-pointer"
          >
            <div class="text-6xl mb-4 transform group-hover:scale-110 transition-transform duration-300">
              {{ feature.icon }}
            </div>
            <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-white mb-3">{{ feature.title }}</h3>
            <p class="text-gray-600 dark:text-gray-400">{{ feature.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="py-20 bg-white dark:bg-dark">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl md:text-5xl font-heading font-bold text-center text-gray-900 dark:text-white mb-4">
          {{ t('categories.title') }} <span class="text-primary">{{ t('categories.category') }}</span>
        </h2>
        <p class="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg">{{ t('categories.subtitle') }}</p>
        
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <a 
            v-for="(category, index) in categories" 
            :key="index"
            :href="category.link"
            class="card text-center group cursor-pointer hover:scale-105"
          >
            <div class="text-5xl mb-4">{{ category.icon }}</div>
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors duration-300">
              {{ category.name }}
            </h3>
          </a>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-20 bg-gradient-to-r from-primary-900 via-primary to-primary-600 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-0 left-0 w-40 h-40 bg-white rounded-full -translate-x-1/2 -translate-y-1/2"></div>
        <div class="absolute bottom-0 right-0 w-60 h-60 bg-white rounded-full translate-x-1/3 translate-y-1/3"></div>
      </div>
      
      <div class="container mx-auto px-4 relative z-10">
        <div class="max-w-3xl mx-auto text-center">
          <h2 class="text-4xl md:text-5xl font-heading font-bold text-white mb-6">
            {{ t('cta.ready') }}
          </h2>
          <p class="text-xl text-white/90 mb-10">
            {{ t('cta.subtitle') }}
          </p>
          <div class="flex flex-col sm:flex-row gap-6 justify-center">
            <RouterLink to="/shop" class="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105">
              {{ t('cta.browse') }}
            </RouterLink>
            <RouterLink to="/services" class="bg-dark text-white hover:bg-dark-lighter font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 border-2 border-white">
              {{ t('cta.schedule') }}
            </RouterLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
@keyframes pulse {
  0%, 100% {
    opacity: 0.1;
  }
  50% {
    opacity: 0.2;
  }
}

.animate-pulse {
  animation: pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.delay-1000 {
  animation-delay: 1s;
}
</style>
