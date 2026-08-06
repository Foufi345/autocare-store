<script setup>
import { useCartStore } from '@/stores/cart'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { getLocalized } from '@/utils/localize'

const { t, locale } = useI18n()
const cartStore = useCartStore()

const updateQuantity = (productId, newQuantity) => {
  if (newQuantity > 0) {
    cartStore.updateQuantity(productId, newQuantity)
  }
}

const removeItem = (productId) => {
  cartStore.removeFromCart(productId)
}
</script>

<template>
  <div class="cart-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Header -->
      <div class="mb-12">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
          {{ t('cart.title') }} <span class="text-primary">{{ t('cart.cart') }}</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400">{{ t('cart.subtitle') }}</p>
      </div>

      <div v-if="cartStore.items.length > 0" class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Cart Items -->
        <div class="lg:col-span-2 space-y-4">
          <transition-group enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-x-4 rtl:-translate-x-4 rtl:translate-x-4" enter-to-class="opacity-100 translate-x-0 rtl:-translate-x-0 rtl:translate-x-0"
            leave-active-class="transition-all duration-200 ease-in" leave-from-class="opacity-100 translate-x-0 rtl:-translate-x-0 rtl:translate-x-0"
            leave-to-class="opacity-0 -translate-x-4 rtl:translate-x-4">
            <div v-for="item in cartStore.items" :key="item.id"
              class="card flex flex-col sm:flex-row items-center gap-6">
              <!-- Product Image -->
              <div
                class="bg-gray-100 dark:bg-dark-light rounded-lg w-32 h-32 flex items-center justify-center flex-shrink-0 overflow-hidden">
                <img :src="item.image" :alt="getLocalized(item.name, locale)" class="w-full h-full object-cover" loading="lazy" />
              </div>

              <!-- Product Info -->
              <div class="flex-1 text-center sm:text-start">
                <h3 class="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">{{ getLocalized(item.name, locale) }}</h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 capitalize mb-2">{{ item.category }}</p>
                <p class="text-2xl font-bold text-primary"><span dir="ltr">{{ item.price.toFixed(2) }} DA</span></p>
              </div>

              <!-- Quantity Controls -->
              <div class="flex items-center gap-4">
                <div class="flex items-center bg-gray-100 dark:bg-dark-light rounded-lg">
                  <button @click="updateQuantity(item.id, item.quantity - 1)"
                    class="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-primary transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 12H4" />
                    </svg>
                  </button>
                  <span class="px-4 py-2 text-gray-900 dark:text-gray-100 font-semibold min-w-[3rem] text-center">
                    {{ item.quantity }}
                  </span>
                  <button @click="updateQuantity(item.id, item.quantity + 1)"
                    class="px-4 py-2 text-gray-600 dark:text-gray-300 hover:text-primary transition-colors duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                    </svg>
                  </button>
                </div>

                <!-- Remove Button -->
                <button @click="removeItem(item.id)"
                  class="p-2 text-gray-400 hover:text-red-500 transition-colors duration-300" title="Remove item">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>

              <!-- Item Subtotal -->
              <div class="text-end min-w-[100px]">
                <p class="text-sm text-gray-500 dark:text-gray-400 mb-1">{{ t('cart.subtotal') }}</p>
                <p class="text-2xl font-bold text-gray-900 dark:text-gray-100">{{ (item.price *
                  item.quantity).toFixed(2) }} DA</p>
              </div>
            </div>
          </transition-group>

          <!-- Clear Cart Button -->
          <button @click="cartStore.clearCart"
            class="text-gray-500 dark:text-gray-400 hover:text-red-500 transition-colors duration-300 flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" fill="none" viewBox="0 0 24 24"
              stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
            {{ t('cart.clearCart') }}
          </button>
        </div>

        <!-- Order Summary -->
        <div class="lg:col-span-1">
          <div class="card sticky top-24">
            <h3 class="text-2xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-6">Order Summary</h3>

            <div class="space-y-4 mb-6">
              <div class="flex justify-between text-gray-700 dark:text-gray-300">
                <span>{{ t('cart.items') }} ({{ cartStore.itemCount }})</span>
                <span><span dir="ltr">{{ cartStore.totalPrice.toFixed(2) }} DA</span></span>
              </div>
              <div class="flex justify-between text-gray-700 dark:text-gray-300">
                <span>{{ t('cart.shipping') }}</span>
                <span class="text-green-500">{{ t('cart.free') }}</span>
              </div>
              <div class="flex justify-between text-gray-700 dark:text-gray-300">
                <span>{{ t('cart.tax') }}</span>
                <span><span dir="ltr">{{ (cartStore.totalPrice * 0.08).toFixed(2) }} DA</span></span>
              </div>

              <div class="border-t border-gray-200 dark:border-secondary-800 pt-4">
                <div class="flex justify-between text-xl font-bold">
                  <span class="text-gray-900 dark:text-gray-100">{{ t('cart.total') }}</span>
                  <span class="text-primary"><span dir="ltr">{{ (cartStore.totalPrice * 1.08).toFixed(2) }} DA</span></span>
                </div>
              </div>
            </div>

            <RouterLink :to="{ name: 'checkout', params: { locale: $route.params.locale } }" class="btn-primary w-full mb-4 text-center block">
              {{ t('cart.checkout') }}
            </RouterLink>

            <RouterLink :to="{ name: 'shop', params: { locale: $route.params.locale } }" class="btn-secondary w-full text-center block">
              {{ t('cart.continueShopping') }}
            </RouterLink>

            <!-- Promo Code -->
            <div class="mt-6 pt-6 border-t border-gray-200 dark:border-secondary-800">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{ t('cart.promoCode')
              }}</label>
              <div class="flex gap-2">
                <input type="text" :placeholder="t('cart.enterCode')" class="input-field flex-1" />
                <button
                  class="bg-secondary hover:bg-secondary-600 text-dark font-semibold px-4 rounded-lg transition-colors duration-300">
                  {{ t('cart.apply') }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty Cart -->
      <div v-else class="text-center py-20">
        <div class="text-8xl mb-6">🛒</div>
        <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-white mb-4">{{ t('cart.empty') }}</h2>
        <p class="text-gray-600 dark:text-gray-400 mb-8 text-lg">{{ t('cart.emptyDesc') }}</p>
        <RouterLink :to="{ name: 'shop', params: { locale: $route.params.locale } }" class="btn-primary">
          {{ t('cart.startShopping') }}
        </RouterLink>
      </div>
    </div>
  </div>
</template>
