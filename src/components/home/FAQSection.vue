<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t, tm } = useI18n()
const activeIndex = ref(null)

const toggleFaq = (index) => {
  if (activeIndex.value === index) {
    activeIndex.value = null
  } else {
    activeIndex.value = index
  }
}
</script>

<template>
  <section class="py-20 bg-gray-50 dark:bg-dark relative overflow-hidden border-t border-gray-200 dark:border-white/5">
    <div class="container mx-auto px-4 relative z-10">
      <div class="max-w-3xl mx-auto text-center mb-12">
        <h2 class="text-4xl md:text-5xl font-heading font-bold text-gray-900 dark:text-white mb-4">
          {{ t('faq.title') }}
        </h2>
        <p class="text-xl text-gray-600 dark:text-gray-400">
          {{ t('faq.subtitle') }}
        </p>
      </div>
      
      <div class="max-w-3xl mx-auto">
        <div class="space-y-4">
          <div 
            v-for="(item, index) in tm('faq.items')" 
            :key="index"
            class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 overflow-hidden transition-all duration-300"
            :class="{'shadow-md border-primary/30': activeIndex === index}"
          >
            <button 
              @click="toggleFaq(index)"
              class="w-full px-6 py-4 flex justify-between items-center focus:outline-none focus:bg-gray-50 dark:focus:bg-gray-800 transition-colors duration-200"
            >
              <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100 text-start">{{ item.q }}</h3>
              <svg 
                class="w-5 h-5 text-primary transform transition-transform duration-200 flex-shrink-0 ms-4"
                :class="{'rotate-180': activeIndex === index}"
                fill="none" viewBox="0 0 24 24" stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            
            <div 
              v-show="activeIndex === index"
              class="px-6 pb-4 pt-0 text-gray-600 dark:text-gray-400 text-start"
            >
              {{ item.a }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
