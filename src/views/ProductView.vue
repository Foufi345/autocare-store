<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, onMounted, computed } from 'vue'
import { useProductStore } from '@/stores/products'
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import { cldUrl } from '@/lib/cloudinary'
import { getLocalized } from '@/utils/localize'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const productStore = useProductStore()
const cartStore = useCartStore()

const product = ref(null)
const loading = ref(true)

onMounted(async () => {
      product.value = await productStore.getProductById(route.params.id)
      loading.value = false
})

const optimizedImage = computed(() => {
      return product.value?.image ? cldUrl(product.value.image, { width: 800, crop: 'fit' }) : ''
})

const localizedName = computed(() => product.value ? getLocalized(product.value.name, locale.value) : '')
const localizedDescription = computed(() => product.value ? getLocalized(product.value.description, locale.value) : '')

const addToCart = () => {
      if (product.value) {
            cartStore.addToCart(product.value)
            router.push('/cart')
      }
}

const renderStars = (rating) => {
      const fullStars = Math.floor(rating)
      const hasHalfStar = rating % 1 !== 0
      let stars = '★'.repeat(fullStars)
      if (hasHalfStar) stars += '½'
      return stars
}
</script>

<template>
      <div class="product-view py-12 bg-white dark:bg-dark min-h-screen">
            <div class="container mx-auto px-4">
                  <div v-if="loading" class="text-center py-20">
                        <span class="animate-spin text-4xl inline-block">⏳</span>
                  </div>
                  <div v-else-if="product" class="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <!-- Product Image -->
                        <div class="bg-gray-100 dark:bg-dark-light rounded-lg p-8 flex items-center justify-center">
                              <img v-if="optimizedImage" :src="optimizedImage" :alt="localizedName"
                                    class="w-full h-auto object-cover rounded-lg shadow-lg" />
                              <div v-else class="text-6xl">📦</div>
                        </div>

                        <!-- Product Details -->
                        <div>
                              <div class="mb-6">
                                    <span class="text-sm text-primary font-bold tracking-wider uppercase">{{
                                          product.category }}</span>
                                    <h1
                                          class="text-4xl font-heading font-bold text-gray-900 dark:text-gray-100 mt-2 mb-4">
                                          {{ localizedName }}</h1>

                                    <div class="flex items-center space-x-4 rtl:space-x-reverse mb-4">
                                          <div class="text-yellow-400 text-xl">
                                                {{ renderStars(product.rating) }}
                                          </div>
                                          <span class="text-gray-600 dark:text-gray-400">({{ product.reviews }}
                                                {{ t('product.reviews') }})</span>
                                    </div>

                                    <div class="text-3xl font-bold text-primary mb-6">
                                          <span dir="ltr">{{ product.price.toFixed(2) }} DA</span>
                                    </div>

                                    <p class="text-gray-600 dark:text-gray-300 text-lg leading-relaxed mb-6">
                                          {{ localizedDescription }}
                                    </p>

                                    <div class="mb-8">
                                          <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100 mb-3">{{
                                                t('product.keyFeatures') }}:</h3>
                                          <ul class="space-y-2">
                                                <li v-for="feature in product.features" :key="feature"
                                                      class="flex items-center text-gray-600 dark:text-gray-300">
                                                      <svg class="w-5 h-5 text-green-500 me-2" fill="none"
                                                            stroke="currentColor" viewBox="0 0 24 24">
                                                            <path stroke-linecap="round" stroke-linejoin="round"
                                                                  stroke-width="2" d="M5 13l4 4L19 7"></path>
                                                      </svg>
                                                      {{ feature }}
                                                </li>
                                          </ul>
                                    </div>

                                    <div class="flex gap-4">
                                          <button @click="addToCart"
                                                class="flex-1 bg-primary hover:bg-primary-600 text-white px-8 py-4 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-2 rtl:space-x-reverse font-bold text-lg">
                                                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
                                                      viewBox="0 0 24 24" stroke="currentColor">
                                                      <path stroke-linecap="round" stroke-linejoin="round"
                                                            stroke-width="2"
                                                            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                                </svg>
                                                <span>{{ t('product.addToCart') }}</span>
                                          </button>
                                    </div>
                              </div>

                              <div class="border-t border-gray-200 dark:border-secondary-800 pt-6">
                                    <div class="flex items-center text-gray-500 dark:text-gray-400 text-sm">
                                          <span class="me-4">{{ t('product.make') }}: {{ product.make }}</span>
                                          <span>{{ t('product.id') }}: {{ product.id }}</span>
                                    </div>
                              </div>
                        </div>
                  </div>

                  <!-- Product Not Found -->
                  <div v-else class="text-center py-20">
                        <h2 class="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">{{ t('product.notFound') }}
                        </h2>
                        <router-link to="/shop" class="text-primary hover:underline">{{ t('product.returnToShop')
                              }}</router-link>
                  </div>
            </div>
      </div>
</template>
