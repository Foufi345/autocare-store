<script setup>
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'
import { cldUrl } from '@/lib/cloudinary'
import { getLocalized } from '@/utils/localize'

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()

const props = defineProps({
  product: {
    type: Object,
    required: true
  }
})

const optimizedImage = computed(() => {
  return cldUrl(props.product.image, { width: 400, height: 400, crop: 'fill' })
})

const localizedName = computed(() => getLocalized(props.product.name, locale.value))

const cartStore = useCartStore()

const addToCart = () => {
  cartStore.addToCart(props.product)
  router.push({ name: 'cart', params: { locale: route.params.locale } })
}

const goToProduct = () => {
  router.push({ name: 'product', params: { slug: props.product.slug, locale: route.params.locale } })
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
  <div @click="goToProduct" class="card group cursor-pointer hover:-translate-y-2 transition-all duration-300">
    <!-- Product Image -->
    <div
      class="relative mb-4 bg-gray-100 dark:bg-dark-light rounded-lg h-48 flex items-center justify-center overflow-hidden">
      <img :src="optimizedImage" :alt="product.image_alt || localizedName" loading="lazy"
        class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" />

      <!-- Quick View Badge -->
      <div class="absolute top-3 end-3 bg-primary text-white text-xs font-bold px-2 py-1 rounded">
        NEW
      </div>
    </div>

    <!-- Product Info -->
    <div class="space-y-3">
      <!-- Category -->
      <div class="text-xs text-gray-500 dark:text-gray-500 uppercase tracking-wider">
        {{ product.category }}
      </div>

      <!-- Name -->
      <h3
        class="text-lg font-semibold text-gray-900 dark:text-gray-100 group-hover:text-primary transition-colors duration-300">
        {{ localizedName }}
      </h3>

      <!-- Rating -->
      <div class="flex items-center space-x-2 rtl:space-x-reverse">
        <div class="text-yellow-400">
          {{ renderStars(product.rating) }}
        </div>
        <span class="text-sm text-gray-500 dark:text-gray-400">({{ product.reviews }})</span>
      </div>

      <!-- Price and Cart -->
      <div class="flex items-center justify-between pt-3 border-t border-gray-200 dark:border-secondary-800">
        <div class="text-2xl font-bold text-primary">
          <span dir="ltr">{{ product.price.toFixed(2) }} DA</span>
        </div>

        <button @click.stop="addToCart"
          class="bg-primary hover:bg-primary-600 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 flex items-center space-x-2 rtl:space-x-reverse">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
          </svg>
          <span>{{ t('shop.add') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>
