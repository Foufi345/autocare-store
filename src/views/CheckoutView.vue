<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import wilayasData from '@/Wilaya-Of-Algeria-master/Wilaya_Of_Algeria.json'
import communesData from '@/Wilaya-Of-Algeria-master/Commune_Of_Algeria.json'

const router = useRouter()
const { t } = useI18n()
const cartStore = useCartStore()

const startOrder = ref(false)
const loading = ref(false)

const formData = ref({
      fullName: '',
      phone: '',
      wilaya: '',
      commune: '',
      address: '',
      deliveryType: 'stop_desk', // 'stop_desk' or 'home'
      notes: ''
})

const wilayas = ref(wilayasData)
const filteredCommunes = computed(() => {
      if (!formData.value.wilaya) return []
      return communesData.filter(c => c.wilaya_id === formData.value.wilaya)
})

// Define zones and pricing
const zones = {
      north: ['16', '09', '35', '42', '25', '31', '06', '13', '15', '18', '19', '21', '23', '24', '43', '36', '34', '04', '05', '44', '48', '27', '29', '22', '46', '26', '10'], // Coastal & Near Coastal
      highlands: ['14', '20', '32', '28', '40', '41', '03', '17', '45', '12', '07', '02', '38'], // Highlands
      south: ['01', '08', '11', '30', '33', '37', '39', '47', '49', '50', '51', '52', '53', '54', '55', '56', '57', '58'] // South
}

const baseRates = {
      north: 600,
      highlands: 800,
      south: 1200
}

const getBaseShippingRate = (wilayaId) => {
      if (!wilayaId) return 0
      const idStr = String(wilayaId).padStart(2, '0') // Ensure 2-digit format string for matching

      if (zones.north.includes(idStr) || zones.north.includes(String(Number(idStr)))) return baseRates.north
      if (zones.highlands.includes(idStr) || zones.highlands.includes(String(Number(idStr)))) return baseRates.highlands
      if (zones.south.includes(idStr) || zones.south.includes(String(Number(idStr)))) return baseRates.south

      return 800 // Default fallback
}


watch(() => formData.value.wilaya, () => {
      formData.value.commune = ''
})

const totalAmount = computed(() => {
      return cartStore.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
})

const shippingCost = computed(() => {
      // Free shipping logic removed or modified as per "specific price for each wilaya" request
      // But let's keep a high threshold for free shipping if desired, or strictly follow new rules.
      // User asked for specific price per wilaya.

      const baseRate = getBaseShippingRate(formData.value.wilaya)

      if (baseRate === 0) return 0

      return formData.value.deliveryType === 'home' ? baseRate * 1.2 : baseRate
})

const finalTotal = computed(() => {
      return totalAmount.value + shippingCost.value
})

const allowOnlyLetters = (e) => {
      const char = String.fromCharCode(e.keyCode);
      if (/^[A-Za-z\s]+$/.test(char)) return true;
      else e.preventDefault();
}

const allowOnlyNumbers = (e) => {
      const char = String.fromCharCode(e.keyCode);
      if (/^[0-9]+$/.test(char)) return true;
      else e.preventDefault();
}

const spamCheck = ref('') // Honeypot
const formLoadTime = Date.now()

const submitOrder = () => {
      // 1. Honeypot check
      if (spamCheck.value) {
            console.log("Spam detected: Honeypot filled")
            return
      }

      // 2. Minimum time check (e.g. 2 seconds)
      const timeElapsed = Date.now() - formLoadTime
      if (timeElapsed < 2000) {
            console.log("Spam detected: Form submitted too quickly")
            return
      }

      if (cartStore.items.length === 0) return

      loading.value = true

      // Prepare data for Google Sheet
      const getWilayaName = (id) => {
            const w = wilayas.value.find(w => w.id === id)
            return w ? w.name : id
      }

      const orderData = {
            order_id: `ORD-${Math.floor(Math.random() * 100000)}`,
            date: new Date().toLocaleString(),
            full_name: formData.value.fullName,
            phone: "'" + formData.value.phone, // Force string to prevent truncation
            wilaya: getWilayaName(formData.value.wilaya),
            commune: formData.value.commune,
            address: formData.value.address || 'N/A',
            delivery_type: formData.value.deliveryType === 'home' ? 'Home Delivery' : 'Stop Desk',
            notes: formData.value.notes || '-',
            items: cartStore.items.map(i => `${i.name} (x${i.quantity})`).join(', '),
            subtotal: totalAmount.value.toFixed(2),
            shipping_cost: shippingCost.value.toFixed(2),
            total_amount: finalTotal.value.toFixed(2)
      }

      // Send to Google Sheets (Replace YOUR_SCRIPT_URL_HERE with actual deployment URL)
      const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz-pBZuX6tEirqyfvtdo5jt-kjsM7uomjMGcsleMgznCcv6LXOPlmgXBQ4kp5PYHDJ2/exec'

      fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Essential for Google Apps Script
            headers: {
                  'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
      })
            .then(() => {
                  loading.value = false
                  startOrder.value = true

                  // Clear cart and redirect
                  setTimeout(() => {
                        cartStore.items = []
                        router.push('/')
                  }, 5000)
            })
            .catch(error => {
                  console.error('Error submitting order:', error)
                  loading.value = false
                  alert('There was an error submitting your order. Please try again.')
            })
}
</script>

<template>
      <div class="checkout-view py-12 bg-white dark:bg-dark min-h-screen">
            <div class="container mx-auto px-4">
                  <div v-if="startOrder" class="text-center py-20">
                        <div class="text-6xl mb-4">🎉</div>
                        <h2 class="text-4xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
                              {{ t('cart.successTitle') }}
                        </h2>
                        <p class="text-xl text-gray-600 dark:text-gray-400 mb-8"
                              v-html="t('cart.successMsg', { name: formData.fullName, phone: formData.phone })">
                        </p>
                        <div class="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg inline-block text-left">
                              <p class="font-bold text-green-700 dark:text-green-400">{{ t('cart.orderRef') }}: #ORD-{{
                                    Math.floor(Math.random() * 10000) }}</p>
                              <p class="text-sm text-green-600 dark:text-green-500 mt-2">{{ t('cart.saveRef') }}</p>
                        </div>
                  </div>

                  <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <!-- Order Summary -->
                        <div class="lg:order-2">
                              <div class="bg-gray-50 dark:bg-dark-lighter p-8 rounded-lg sticky top-24">
                                    <h2 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">{{
                                          t('cart.summary') }}
                                    </h2>

                                    <div class="space-y-4 mb-6 max-h-96 overflow-y-auto pr-2">
                                          <div v-for="item in cartStore.items" :key="item.id"
                                                class="flex gap-4 items-center">
                                                <div
                                                      class="w-16 h-16 bg-white rounded overflow-hidden flex-shrink-0 border border-gray-200 dark:border-secondary-800">
                                                      <img :src="item.image" :alt="item.name"
                                                            class="w-full h-full object-cover">
                                                </div>
                                                <div class="flex-1">
                                                      <h4
                                                            class="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                                                            {{ item.name }}</h4>
                                                      <p class="text-xs text-gray-500">{{ item.quantity }} x {{
                                                            item.price.toFixed(2) }} DA</p>
                                                </div>
                                                <div class="font-bold text-gray-900 dark:text-gray-100 text-sm">
                                                      {{ (item.price * item.quantity).toFixed(2) }} DA
                                                </div>
                                          </div>
                                    </div>

                                    <div
                                          class="border-t border-b border-gray-200 dark:border-secondary-800 py-4 space-y-2">
                                          <div class="flex justify-between text-gray-600 dark:text-gray-400">
                                                <span>{{ t('cart.subtotal') }}</span>
                                                <span>{{ totalAmount.toFixed(2) }} DA</span>
                                          </div>
                                          <div class="flex justify-between text-gray-600 dark:text-gray-400">
                                                <span>{{ t('cart.shipping') }} ({{ formData.deliveryType === 'home' ?
                                                      t('cart.homeDelivery') : t('cart.stopDesk') }})</span>
                                                <span :class="{ 'text-green-500': shippingCost === 0 }">
                                                      {{ shippingCost === 0 ? t('cart.calculated') :
                                                            shippingCost.toFixed(2) + ' DA' }}
                                                </span>
                                          </div>
                                    </div>

                                    <div v-if="formData.wilaya"
                                          class="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg mb-4 text-sm text-blue-800 dark:text-blue-300">
                                          {{ t('cart.baseRate') }}: {{ getBaseShippingRate(formData.wilaya) }} DA
                                          <span v-if="formData.deliveryType === 'home'">{{ t('cart.homeFee') }}</span>
                                    </div>
                                    <div class="flex justify-between items-center py-6">
                                          <span class="text-xl font-bold text-gray-900 dark:text-gray-100">{{
                                                t('cart.total') }}</span>
                                          <span class="text-2xl font-bold text-primary">{{ finalTotal.toFixed(2) }}
                                                DA</span>
                                    </div>

                                    <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg flex items-start gap-3">
                                          <span class="text-2xl">💵</span>
                                          <div>
                                                <h4 class="font-bold text-blue-700 dark:text-blue-400 text-sm">{{
                                                      t('cart.cod') }}</h4>
                                                <p class="text-xs text-blue-600 dark:text-blue-500 mt-1">{{
                                                      t('cart.codDesc') }}</p>
                                          </div>
                                    </div>
                              </div>
                        </div>

                        <!-- Checkout Form -->
                        <div class="lg:order-1">
                              <h2 class="text-3xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-8">{{
                                    t('cart.shippingInfo') }}</h2>

                              <form @submit.prevent="submitOrder" class="space-y-6">
                                    <!-- Contact Info -->
                                    <div class="space-y-4">
                                          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">{{
                                                t('cart.contactDetails') }}</h3>

                                          <div>
                                                <label
                                                      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                            t('cart.name') }} <span class="text-red-500">*</span></label>
                                                <input v-model="formData.fullName" type="text" required
                                                      class="input-field w-full" placeholder="Fella Yahiaoui"
                                                      maxlength="50" @keypress="allowOnlyLetters" @paste.prevent />
                                          </div>

                                          <div>
                                                <label
                                                      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                            t('cart.phoneNumber') }} <span
                                                            class="text-red-500">*</span></label>
                                                <input v-model="formData.phone" type="tel" required
                                                      class="input-field w-full" placeholder="05 XX XX XX XX"
                                                      maxlength="10" @keypress="allowOnlyNumbers" @paste.prevent />
                                          </div>
                                    </div>

                                    <!-- Address Info -->
                                    <div class="space-y-4 pt-4 border-t border-gray-100 dark:border-secondary-800">
                                          <h3 class="text-lg font-semibold text-gray-900 dark:text-gray-100">{{
                                                t('cart.deliveryAddress') }}</h3>

                                          <div class="grid grid-cols-2 gap-4">
                                                <div>
                                                      <label
                                                            class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                                  t('cart.wilaya') }} <span
                                                                  class="text-red-500">*</span></label>
                                                      <select v-model="formData.wilaya" required
                                                            class="input-field w-full">
                                                            <option value="">{{ t('cart.selectWilaya') }}</option>
                                                            <option v-for="w in wilayas" :key="w.id" :value="w.id">{{
                                                                  w.id }} - {{ w.name }}</option>
                                                      </select>
                                                </div>

                                                <div>
                                                      <label
                                                            class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                                  t('cart.commune') }} <span
                                                                  class="text-red-500">*</span></label>
                                                      <select v-model="formData.commune" required
                                                            class="input-field w-full" :disabled="!formData.wilaya">
                                                            <option value="">{{ t('cart.selectCommune') }}</option>
                                                            <option v-for="c in filteredCommunes" :key="c.id"
                                                                  :value="c.name">{{ c.name }}</option>
                                                      </select>
                                                </div>
                                          </div>

                                          <!-- Delivery Type -->
                                          <div>
                                                <label
                                                      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                            t('cart.deliveryMethod') }}</label>
                                                <div class="grid grid-cols-2 gap-4">
                                                      <label class="border rounded-lg p-4 cursor-pointer hover:border-primary transition-all flex flex-col items-center gap-2"
                                                            :class="{ 'border-primary bg-primary/5 ring-2 ring-primary/20': formData.deliveryType === 'stop_desk', 'border-gray-200 dark:border-secondary-700': formData.deliveryType !== 'stop_desk' }">
                                                            <input type="radio" v-model="formData.deliveryType"
                                                                  value="stop_desk" class="hidden">
                                                            <span class="text-2xl">🏢</span>
                                                            <span class="font-bold text-gray-900 dark:text-gray-100">{{
                                                                  t('cart.stopDesk') }}</span>
                                                            <span class="text-xs text-gray-500">{{
                                                                  t('cart.stopDeskDesc') }}</span>
                                                      </label>

                                                      <label class="border rounded-lg p-4 cursor-pointer hover:border-primary transition-all flex flex-col items-center gap-2"
                                                            :class="{ 'border-primary bg-primary/5 ring-2 ring-primary/20': formData.deliveryType === 'home', 'border-gray-200 dark:border-secondary-700': formData.deliveryType !== 'home' }">
                                                            <input type="radio" v-model="formData.deliveryType"
                                                                  value="home" class="hidden">
                                                            <span class="text-2xl">🚛</span>
                                                            <span class="font-bold text-gray-900 dark:text-gray-100">{{
                                                                  t('cart.homeDelivery') }}</span>
                                                            <span class="text-xs text-gray-500">{{ t('cart.extraFee')
                                                            }}</span>
                                                      </label>
                                                </div>
                                          </div>

                                          <div v-if="formData.deliveryType === 'home'">
                                                <label
                                                      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                            t('cart.address') }} <span class="text-red-500">*</span></label>
                                                <textarea v-model="formData.address" required rows="3"
                                                      class="input-field w-full resize-none"
                                                      :placeholder="t('cart.addressPlaceholder')" maxlength="50"
                                                      @paste.prevent></textarea>
                                          </div>

                                          <div>
                                                <label
                                                      class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{{
                                                            t('cart.notes') }}</label>
                                                <textarea v-model="formData.notes" rows="2"
                                                      class="input-field w-full resize-none"
                                                      :placeholder="t('cart.notesPlaceholder')" maxlength="50"
                                                      @paste.prevent></textarea>
                                          </div>
                                    </div>

                                    <button type="submit"
                                          class="btn-primary w-full py-4 text-lg font-bold mt-8 flex items-center justify-center gap-2"
                                          :disabled="loading || cartStore.items.length === 0">
                                          <span v-if="loading" class="animate-spin text-2xl">⏳</span>
                                          <span v-else>{{ t('cart.confirmOrder') }} ({{ finalTotal.toFixed(2) }}
                                                DA)</span>
                                    </button>

                                    <!-- Honeypot Field (Hidden from users, visible to bots) -->
                                    <div class="opacity-0 absolute top-0 left-0 h-0 w-0 overflow-hidden -z-10">
                                          <label for="website_url">Website URL</label>
                                          <input type="text" id="website_url" v-model="spamCheck" tabindex="-1"
                                                autocomplete="off">
                                    </div>
                              </form>
                        </div>
                  </div>
            </div>
      </div>
</template>
