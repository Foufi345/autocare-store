<script setup>
import { useRoute, useRouter } from 'vue-router'
import { ref, computed } from 'vue'
import { useProductStore } from '@/stores/products'
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import { cldUrl } from '@/lib/cloudinary'
import { getLocalized } from '@/utils/localize'
import { useHead } from '@unhead/vue'
import { useJsonLd } from '@/composables/useJsonLd'
import ProductCard from '@/components/ProductCard.vue'

const route = useRoute()
const router = useRouter()
const { t, locale } = useI18n()
const productStore = useProductStore()
const cartStore = useCartStore()
const { getProductSchema } = useJsonLd()

const product = ref(await productStore.getProductBySlug(route.params.slug))

const relatedProducts = ref([])
if (product.value && product.value.category_id) {
  relatedProducts.value = await productStore.getRelatedProducts(product.value.category_id, product.value.id)
}

const optimizedImage = computed(() => {
      return product.value?.image ? cldUrl(product.value.image, { width: 800, crop: 'fit' }) : ''
})

const localizedName = computed(() => product.value ? getLocalized(product.value.name, locale.value) : '')
const localizedDescription = computed(() => product.value ? getLocalized(product.value.description, locale.value) : '')

useHead({
  title: () => `${localizedName.value} - Yacine Lubrifiants`,
  meta: [
    { name: 'description', content: () => localizedDescription.value },
    { property: 'og:title', content: () => localizedName.value },
    { property: 'og:description', content: () => localizedDescription.value },
    { property: 'og:image', content: () => optimizedImage.value },
    { property: 'og:type', content: 'product' },
    { name: 'twitter:card', content: 'summary_large_image' }
  ],
  link: [
    { rel: 'canonical', href: () => `https://yacine-lubrifiants-webstore.vercel.app/shop/${route.params.slug}` }
  ],
  script: computed(() => {
    const scripts = []
    const schema = getProductSchema(product.value, locale.value)
    if (schema) {
      scripts.push({
        type: 'application/ld+json',
        innerHTML: JSON.stringify(schema)
      })
    }
    return scripts
  })
})

const addToCart = () => {
      if (product.value) {
            cartStore.addToCart(product.value)
            router.push({ name: 'cart', params: { locale: route.params.locale } })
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
                  <!-- Breadcrumb -->
                  <nav v-if="product" class="text-sm mb-6" aria-label="Breadcrumb">
                        <ol class="list-none p-0 inline-flex">
                              <li class="flex items-center">
                                    <router-link :to="{ name: 'home', params: { locale: $i18n.locale } }" class="text-gray-500 hover:text-primary capitalize">{{ t('nav.home') }}</router-link>
                                    <svg class="fill-current w-3 h-3 mx-3 text-gray-400 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
                              </li>
                              <li class="flex items-center">
                                    <router-link :to="{ name: 'shop', params: { locale: $i18n.locale } }" class="text-gray-500 hover:text-primary capitalize">{{ t('nav.shop') }}</router-link>
                                    <svg class="fill-current w-3 h-3 mx-3 text-gray-400 rtl:rotate-180" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 512"><path d="M285.476 272.971L91.132 467.314c-9.373 9.373-24.569 9.373-33.941 0l-22.667-22.667c-9.357-9.357-9.375-24.522-.04-33.901L188.505 256 34.484 101.255c-9.335-9.379-9.317-24.544.04-33.901l22.667-22.667c9.373-9.373 24.569-9.373 33.941 0L285.475 239.03c9.373 9.372 9.373 24.568.001 33.941z"/></svg>
                              </li>
                              <li>
                                    <span class="text-gray-900 dark:text-gray-100" aria-current="page">{{ localizedName }}</span>
                              </li>
                        </ol>
                  </nav>

                  <div v-if="product" class="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <!-- Product Image -->
                        <div class="bg-gray-100 dark:bg-dark-light rounded-lg p-8 flex items-center justify-center">
                              <img v-if="optimizedImage" :src="optimizedImage" :alt="product.image_alt || localizedName"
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

                  <!-- Related Products -->
                  <div v-if="relatedProducts.length > 0" class="mt-20 border-t border-gray-200 dark:border-secondary-800 pt-12">
                        <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-8">{{ t('product.relatedProducts') || 'Related Products' }}</h2>
                        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                              <ProductCard v-for="related in relatedProducts" :key="related.id" :product="related" />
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
