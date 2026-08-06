<script setup>
import { RouterLink } from 'vue-router'
import { ref, onMounted, computed, defineAsyncComponent, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '@/stores/settings'
import { cldUrl } from '@/lib/cloudinary'
import { useTransition, useElementVisibility, TransitionPresets } from '@vueuse/core'
import { usePrefersReducedMotion } from '@/composables/useScrollReveal'
import FeatureCard from '@/components/home/FeatureCard.vue'
import IconBadge from '@/components/IconBadge.vue'
import HeroGrid from '@/components/home/HeroGrid.vue'
import FAQSection from '@/components/home/FAQSection.vue'

const { t, tm } = useI18n()
const settingsStore = useSettingsStore()
import { useHead } from '@unhead/vue'
import { useJsonLd } from '@/composables/useJsonLd'

const { getLocalBusinessSchema, getFaqSchema } = useJsonLd()

useHead({
  title: () => t('seo.home.title'),
  meta: [
    { name: 'description', content: () => t('seo.home.description') },
    { property: 'og:title', content: () => t('seo.home.title') },
    { property: 'og:description', content: () => t('seo.home.description') },
    { property: 'og:type', content: 'website' }
  ],
  link: [
    { rel: 'canonical', href: 'https://yacine-lubrifiants-webstore.vercel.app/' }
  ],
  script: computed(() => {
    const scripts = []
    const schema = getLocalBusinessSchema(settingsStore)
    if (schema) {
      scripts.push({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema)
      })
    }
    const faqSchema = getFaqSchema(tm)
    if (faqSchema) {
      scripts.push({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(faqSchema)
      })
    }
    return scripts
  })
})

const premiumIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" fill="none" stroke="currentColor"/></svg>`
const expertIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" fill="none" stroke="currentColor"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" fill="none" stroke="currentColor"/></svg>`
const fastIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z" fill="none" stroke="currentColor"/></svg>`
const priceIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" fill="none" stroke="currentColor"/></svg>`

const activeCategory = ref(null)

const features = computed(() => [
  {
    icon: premiumIcon,
    title: t('features.premium.title'),
    description: t('features.premium.desc')
  },
  {
    icon: expertIcon,
    title: t('features.expert.title'),
    description: t('features.expert.desc')
  },
  {
    icon: fastIcon,
    title: t('features.fast.title'),
    description: t('features.fast.desc')
  },
  {
    icon: priceIcon,
    title: t('features.prices.title'),
    description: t('features.prices.desc')
  }
])

const categories = computed(() => [
  { id: 'spare-parts', name: t('categories.spareParts'), link: '/shop?category=spare-parts', imageId: 'yacine-lubrifiants/categories/spare-parts' },
  { id: 'batteries', name: t('categories.batteries'), link: '/shop?category=batteries', imageId: 'yacine-lubrifiants/categories/batteries' },
  { id: 'oil-change', name: t('categories.oilChange'), link: '/services', imageId: 'yacine-lubrifiants/categories/oil-change' }
])

const isVisible = ref(false)

onMounted(() => {
  settingsStore.fetchSettings()
  setTimeout(() => {
    isVisible.value = true
  }, 100)
})

const optimizedHeroBanner = computed(() => {
  return settingsStore.heroBanner?.url ? cldUrl(settingsStore.heroBanner.url, { width: 1920, crop: 'fill', quality: 80 }) : null
})

const heroStyle = computed(() => {
  if (optimizedHeroBanner.value) {
    return { backgroundImage: `url(${optimizedHeroBanner.value})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  }
  return {}
})

const isReducedMotion = usePrefersReducedMotion()



// Animated Stats
const statsRef = ref(null)
const isStatsVisible = useElementVisibility(statsRef)
const hasStatsAnimated = ref(false)

watch(isStatsVisible, (visible) => {
  if (visible && !hasStatsAnimated.value) {
    hasStatsAnimated.value = true
  }
})

const baseStats = ref({ products: 0, clients: 0, exp: 0, rating: 0 })

watch(hasStatsAnimated, (animated) => {
  if (animated) {
    baseStats.value = { products: 500, clients: 2000, exp: 10, rating: 5 }
  }
})

const animatedProducts = useTransition(computed(() => baseStats.value.products), {
  duration: 1500,
  transition: TransitionPresets.easeOutCubic
})
const animatedClients = useTransition(computed(() => baseStats.value.clients), {
  duration: 1500,
  transition: TransitionPresets.easeOutCubic
})
const animatedExp = useTransition(computed(() => baseStats.value.exp), {
  duration: 1500,
  transition: TransitionPresets.easeOutCubic
})
const animatedRating = useTransition(computed(() => baseStats.value.rating), {
  duration: 1500,
  transition: TransitionPresets.easeOutCubic
})
</script>

<template>
  <div class="home">
    <!-- Hero Section -->
    <section :style="heroStyle" class="relative bg-white dark:bg-dark min-h-screen flex items-center overflow-hidden">
      <!-- Overlay if background image is present for readability -->
      <div v-if="optimizedHeroBanner" class="absolute inset-0 bg-white/70 dark:bg-black/60 z-0"></div>
      
      <!-- Animated Background Component -->
      <HeroGrid v-if="!optimizedHeroBanner" />

      <div class="container mx-auto px-4 relative z-10 pt-24 md:pt-26">
        <div class="max-w-4xl mx-auto text-center">
          <transition
            enter-active-class="transition-all duration-1000 ease-out"
            enter-from-class="opacity-0 translate-y-8"
            enter-to-class="opacity-100 translate-y-0"
          >
            <div v-if="isVisible">
              <h1 class="text-5xl md:text-7xl font-heading font-black text-gray-900 dark:text-white mb-6 leading-tight">
                {{ t('hero.welcome') }}
                <span class="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary-400">
                  Yacine Lubrifiants
                </span>
              </h1>
              <p class="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-12 max-w-2xl mx-auto">
                {{ t('hero.subtitle') }} <span class="text-primary font-semibold">{{ t('hero.accessories') }}</span> 
                {{ t('hero.and') }} <span class="text-primary font-semibold">{{ t('hero.professionalServices') }}</span>
              </p>

              <!-- Dual CTAs -->
              <div class="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
                <RouterLink :to="{ name: 'shop', params: { locale: $i18n.locale } }" class="btn-primary text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center group">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 me-2 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  {{ t('hero.shopBtn') }}
                </RouterLink>
                
                <RouterLink :to="{ name: 'services', params: { locale: $i18n.locale } }" class="btn-secondary text-lg px-8 py-4 w-full sm:w-auto flex items-center justify-center group">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 me-2 group-hover:rotate-12 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {{ t('hero.bookBtn') }}
                </RouterLink>
              </div>

              <!-- Stats -->
              <div ref="statsRef" class="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-3xl mx-auto">
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">{{ Math.round(animatedProducts) }}+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.products') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">{{ Math.round(animatedClients) }}+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.clients') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">{{ Math.round(animatedExp) }}+</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.experience') }}</div>
                </div>
                <div class="text-center">
                  <div class="text-4xl font-bold text-primary mb-2">{{ Math.round(animatedRating) }}★</div>
                  <div class="text-gray-500 dark:text-gray-400 text-sm">{{ t('hero.stats.rating') }}</div>
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- Scroll Indicator -->
      <div 
        class="absolute bottom-8 start-1/2 transform -translate-x-1 rtl:translate-x-1/2"
        v-motion
        :initial="{ y: -10, opacity: 0.5 }"
        :enter="{ y: 0, opacity: 1, transition: { repeat: Infinity, repeatType: 'reverse', duration: 1000, ease: 'easeInOut' } }"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
        </svg>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-20 bg-gray-50 dark:bg-dark-lighter bg-pattern-tire relative overflow-hidden">
      <!-- Background decorative gradients -->
      <div class="absolute top-0 start-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
      <div class="absolute bottom-0 end-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl pointer-events-none"></div>
      
      <div class="container mx-auto px-4 relative z-10">
        <h2 class="text-4xl md:text-5xl font-heading font-bold text-center text-gray-900 dark:text-white mb-16">
          {{ t('features.title') }} <span class="text-primary">{{ t('features.brandName') }}</span>
        </h2>
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard 
            v-for="(feature, index) in features" 
            :key="index"
            :feature="feature"
            :index="index"
          />
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="py-20 bg-white dark:bg-dark relative overflow-hidden">
      <div class="container mx-auto px-4">
        <h2 class="text-4xl md:text-5xl font-heading font-bold text-center text-gray-900 dark:text-white mb-4">
          {{ t('categories.title') }} <span class="text-primary">{{ t('categories.category') }}</span>
        </h2>
        <p class="text-center text-gray-600 dark:text-gray-400 mb-16 text-lg">{{ t('categories.subtitle') }}</p>
        
        <div class="w-full max-w-6xl mx-auto">
          
          <!-- Mobile: Snap Carousel / Desktop: Grid List -->
          <div class="flex overflow-x-auto md:grid md:grid-cols-3 gap-6 pb-6 md:pb-0 snap-x snap-mandatory hide-scrollbar">
            <a 
              v-for="(category, index) in categories" 
              :key="index"
              :href="category.link"
              class="relative min-w-[75vw] md:min-w-0 h-48 md:h-32 snap-center rounded-2xl overflow-hidden group cursor-pointer border-2 transition-all duration-200"
              :class="activeCategory === category.id ? 'border-primary shadow-xl shadow-primary/20 scale-[1.02]' : 'border-transparent dark:border-white/5'"
              @mouseenter="activeCategory = category.id"
              @mouseleave="activeCategory = null"
              v-motion
              :initial="{ opacity: 0, y: 20 }"
              :enter="{ opacity: 1, y: 0, transition: { delay: index * 50, duration: 400, ease: 'easeOut' } }"
            >
              <!-- Background Image fallback color so it doesn't look broken while empty -->
              <div class="absolute inset-0 bg-gray-200 dark:bg-gray-800"></div>

              <div 
                class="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                :style="{ backgroundImage: `url(${cldUrl(category.imageId, { width: 400, height: 300, crop: 'fill', quality: 'auto' })})` }"
              ></div>
              
              <!-- Gradient Overlay for readability -->
              <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 transition-opacity duration-300" :class="activeCategory === category.id ? 'opacity-80' : 'opacity-100'"></div>
              
              <!-- Content -->
              <div class="absolute inset-0 flex flex-col justify-end p-5">
                <h3 class="text-xl font-bold text-white group-hover:text-primary transition-colors duration-300 flex items-center justify-between">
                  {{ category.name }}
                  <div class="transform translate-x-4 rtl:-translate-x-4 opacity-0 group-hover:translate-x-0 rtl:group-hover:-translate-x-0 group-hover:opacity-100 transition-all duration-300">
                    <IconBadge size="sm">
                      <svg xmlns="http://www.w3.org/2000/svg" class="w-full h-full" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </IconBadge>
                  </div>
                </h3>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <FAQSection />

    <!-- CTA Section -->
    <section class="py-20 bg-gradient-to-r from-black via-primary-900 to-primary-700 relative overflow-hidden">
      <div class="absolute inset-0 opacity-10">
        <div class="absolute top-0 start-0 w-40 h-40 bg-white rounded-full -translate-x-1 rtl:translate-x-1/2 -translate-y-1/2"></div>
        <div class="absolute bottom-0 end-0 w-60 h-60 bg-white rounded-full translate-x-1 rtl:-translate-x-1 rtl:translate-x-1/3 translate-y-1/3"></div>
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
            <RouterLink :to="{ name: 'shop', params: { locale: $i18n.locale } }" class="bg-white text-primary hover:bg-gray-100 font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105">
              {{ t('cta.browse') }}
            </RouterLink>
            <RouterLink :to="{ name: 'services', params: { locale: $i18n.locale } }" class="bg-dark text-white hover:bg-dark-lighter font-semibold px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 border-2 border-white">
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

.hide-scrollbar::-webkit-scrollbar {
  display: none;
}
.hide-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>
