<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import wilayasData from '@/Wilaya-Of-Algeria-master/Wilaya_Of_Algeria.json'
import communesData from '@/Wilaya-Of-Algeria-master/Commune_Of_Algeria.json'
import { supabase } from '@/lib/supabase'
import { getLocalized } from '@/utils/localize'
import { useAnalytics } from '@/composables/useAnalytics'

const router = useRouter()
const route = useRoute()
const { t, locale } = useI18n()
const cartStore = useCartStore()
const { trackCheckout } = useAnalytics()

const startOrder = ref(false)
const loading = ref(false)
const orderRef = ref('')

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
      north: ['16', '09', '35', '42', '25', '31', '06', '13', '15', '18', '19', '21', '23', '24', '43', '36', '34', '04', '05', '44', '48', '27', '29', '22', '46', '26', '10'],
      highlands: ['14', '20', '32', '28', '40', '41', '03', '17', '45', '12', '07', '02', '38'],
      south: ['01', '08', '11', '30', '33', '37', '39', '47', '49', '50', '51', '52', '53', '54', '55', '56', '57', '58']
}

const baseRates = {
      north: 600,
      highlands: 800,
      south: 1200
}

const getBaseShippingRate = (wilayaId) => {
      if (!wilayaId) return 0
      const idStr = String(wilayaId).padStart(2, '0')

      if (zones.north.includes(idStr) || zones.north.includes(String(Number(idStr)))) return baseRates.north
      if (zones.highlands.includes(idStr) || zones.highlands.includes(String(Number(idStr)))) return baseRates.highlands
      if (zones.south.includes(idStr) || zones.south.includes(String(Number(idStr)))) return baseRates.south

      return 800
}

watch(() => formData.value.wilaya, () => {
      formData.value.commune = ''
})

const totalAmount = computed(() => {
      return cartStore.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)
})

const shippingCost = computed(() => {
      const baseRate = getBaseShippingRate(formData.value.wilaya)
      if (baseRate === 0) return 0
      return formData.value.deliveryType === 'home' ? baseRate * 1.2 : baseRate
})

// Promo Code Logic
const promoCodeInput = ref('')
const appliedPromo = ref(null)
const promoError = ref('')
const applyingPromo = ref(false)

const applyPromoCode = async () => {
      promoError.value = ''
      if (!promoCodeInput.value.trim()) return

      applyingPromo.value = true
      try {
            const { data, error } = await supabase
                  .from('promo_codes')
                  .select('*')
                  .ilike('code', promoCodeInput.value.trim())
                  .eq('is_active', true)
                  .single()

            if (error || !data) {
                  promoError.value = 'Invalid or expired promo code.'
                  return
            }

            const now = new Date()
            if (data.valid_from && new Date(data.valid_from) > now) {
                  promoError.value = 'This promo code is not active yet.'
                  return
            }
            if (data.valid_until && new Date(data.valid_until) < now) {
                  promoError.value = 'This promo code has expired.'
                  return
            }
            if (data.max_uses && data.used_count >= data.max_uses) {
                  promoError.value = 'This promo code has reached its usage limit.'
                  return
            }
            if (data.min_order_amount && totalAmount.value < data.min_order_amount) {
                  promoError.value = `Minimum order amount for this code is ${data.min_order_amount} DA.`
                  return
            }

            appliedPromo.value = data
            promoCodeInput.value = ''
      } catch (err) {
            console.error('Error applying promo code:', err)
            promoError.value = 'An error occurred while verifying the code.'
      } finally {
            applyingPromo.value = false
      }
}

const removePromoCode = () => {
      appliedPromo.value = null
}

const discountAmount = computed(() => {
      if (!appliedPromo.value) return 0
      if (appliedPromo.value.discount_type === 'percentage') {
            return totalAmount.value * (appliedPromo.value.discount_value / 100)
      }
      return appliedPromo.value.discount_value
})

const finalTotal = computed(() => {
      return Math.max(0, totalAmount.value - discountAmount.value) + shippingCost.value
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

const submitOrder = async () => {
      if (spamCheck.value) return
      const timeElapsed = Date.now() - formLoadTime
      if (timeElapsed < 2000) return
      if (cartStore.items.length === 0) return

      loading.value = true

      // Verify stock before proceeding
      try {
            const productIds = cartStore.items.map(i => i.id)
            const { data: currentProducts, error: stockError } = await supabase
                  .from('products')
                  .select('id, name, stock_quantity')
                  .in('id', productIds)

            if (stockError) throw stockError

            for (const cartItem of cartStore.items) {
                  const p = currentProducts.find(prod => prod.id === cartItem.id)
                  if (!p || cartItem.quantity > p.stock_quantity) {
                        alert(`Sorry, "${getLocalized(cartItem.name, locale.value)}" is out of stock or requested quantity exceeds available stock.`)
                        loading.value = false
                        return
                  }
            }
      } catch (err) {
            console.error('Stock verification failed:', err)
            alert('Could not verify stock. Please try again.')
            loading.value = false
            return
      }

      const getWilayaName = (id) => {
            const w = wilayas.value.find(w => w.id === id)
            return w ? w.name : id
      }

      const generatedOrderNumber = `YA-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`

      const orderData = {
            order_number: generatedOrderNumber,
            customer_name: formData.value.fullName,
            phone: formData.value.phone,
            address: formData.value.address || '-',
            city: getWilayaName(formData.value.wilaya) + ' - ' + formData.value.commune,
            subtotal: totalAmount.value,
            tax: 0,
            discount: discountAmount.value,
            total: finalTotal.value,
            promo_code: appliedPromo.value ? appliedPromo.value.code : null,
            status: 'pending',
            notes: `Delivery: ${formData.value.deliveryType === 'home' ? 'Home Delivery' : 'Stop Desk'}. ${formData.value.notes}`
      }

      try {
            // 1. Insert Order
            const { data: order, error: orderError } = await supabase
                  .from('orders')
                  .insert(orderData)
                  .select()
                  .single()

            if (orderError) throw orderError

            // 2. Insert Order Items
            const orderItems = cartStore.items.map(item => ({
                  order_id: order.id,
                  product_id: item.id,
                  product_name: getLocalized(item.name, locale.value),
                  unit_price: item.price,
                  quantity: item.quantity,
                  subtotal: item.price * item.quantity
            }))

            const { error: itemsError } = await supabase
                  .from('order_items')
                  .insert(orderItems)

            if (itemsError) throw itemsError

            // 3. Optional: Increment promo code usage
            if (appliedPromo.value) {
                  // If we had an RPC, we could call it. For now, we rely on a backend trigger or admin update since anon might not have UPDATE access to promo_codes. 
                  // If anon can't update promo_codes, this will silently fail or throw, so let's ignore for anon for now.
            }

            orderRef.value = generatedOrderNumber
            startOrder.value = true
            
            // Track conversion
            trackCheckout(order.id, finalTotal.value)
            
            // Clear cart
            cartStore.clearCart()

            setTimeout(() => {
                  router.push({ name: 'home', params: { locale: route.params.locale || 'en' } })
            }, 8000)

      } catch (error) {
            console.error('Error submitting order:', error)
            alert('There was an error submitting your order. Please try again.')
      } finally {
            loading.value = false
      }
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
                        <div class="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg inline-block text-start">
                              <p class="font-bold text-green-700 dark:text-green-400">{{ t('cart.orderRef') }}: {{ orderRef }}</p>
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

                                    <div class="space-y-4 mb-6 max-h-96 overflow-y-auto pe-2">
                                          <div v-for="item in cartStore.items" :key="item.id"
                                                class="flex gap-4 items-center">
                                                <div
                                                      class="w-16 h-16 bg-gray-100 dark:bg-dark-light rounded-md overflow-hidden flex-shrink-0">
                                                      <img :src="item.image" :alt="getLocalized(item.name, locale.value)" loading="lazy" class="w-full h-full object-cover">
                                                </div>
                                                <div class="flex-1">
                                                      <h4
                                                            class="font-semibold text-gray-900 dark:text-gray-100 text-sm">
                                                            {{ getLocalized(item.name, locale.value) }}</h4>
                                                      <p class="text-xs text-gray-500">{{ item.quantity }} x {{
                                                            item.price.toFixed(2) }} DA</p>
                                                </div>
                                                <div class="font-bold text-gray-900 dark:text-gray-100 text-sm">
                                                      <span dir="ltr">{{ (item.price * item.quantity).toFixed(2) }} DA</span>
                                                </div>
                                          </div>
                                    </div>

                                    <!-- Promo Code Section -->
                                    <div class="border-t border-gray-200 dark:border-secondary-800 py-4">
                                          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Promo Code</label>
                                          <div v-if="!appliedPromo" class="flex gap-2">
                                                <input v-model="promoCodeInput" type="text" placeholder="Enter code" class="input-field flex-1" />
                                                <button @click="applyPromoCode" :disabled="applyingPromo || !promoCodeInput"
                                                      class="bg-secondary hover:bg-secondary-600 text-dark font-semibold px-4 rounded-lg transition-colors duration-300 disabled:opacity-50">
                                                      {{ applyingPromo ? '...' : 'Apply' }}
                                                </button>
                                          </div>
                                          <div v-else class="flex justify-between items-center bg-green-50 dark:bg-green-900/20 p-3 rounded-lg border border-green-200 dark:border-green-800">
                                                <div class="flex items-center text-green-700 dark:text-green-400">
                                                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" viewBox="0 0 20 20" fill="currentColor">
                                                            <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                                                      </svg>
                                                      <span class="font-bold">{{ appliedPromo.code }}</span> applied
                                                </div>
                                                <button @click="removePromoCode" class="text-red-500 hover:text-red-700 text-sm">Remove</button>
                                          </div>
                                          <p v-if="promoError" class="text-red-500 text-xs mt-2">{{ promoError }}</p>
                                    </div>

                                    <div
                                          class="border-t border-b border-gray-200 dark:border-secondary-800 py-4 space-y-2">
                                          <div class="flex justify-between text-gray-600 dark:text-gray-400">
                                                <span>{{ t('cart.subtotal') }}</span>
                                                <span><span dir="ltr">{{ totalAmount.toFixed(2) }} DA</span></span>
                                          </div>
                                          <div v-if="appliedPromo" class="flex justify-between text-green-600 dark:text-green-400 font-medium">
                                                <span>Discount ({{ appliedPromo.code }})</span>
                                                <span>-<span dir="ltr">{{ discountAmount.toFixed(2) }} DA</span></span>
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
                                          <span dir="ltr">{{ t('cart.baseRate') }}: {{ getBaseShippingRate(formData.wilaya) }} DA</span>
                                          <span v-if="formData.deliveryType === 'home'">{{ t('cart.homeFee') }}</span>
                                    </div>
                                    <div class="flex justify-between items-center py-6">
                                          <span class="text-xl font-bold text-gray-900 dark:text-gray-100">{{
                                                t('cart.total') }}</span>
                                          <span class="text-2xl font-bold text-primary"><span dir="ltr">{{ finalTotal.toFixed(2) }}
                                                DA</span></span>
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
                                          <span v-else><span dir="ltr">{{ t('cart.confirmOrder') }} ({{ finalTotal.toFixed(2) }}
                                                DA</span>)</span>
                                    </button>

                                    <!-- Honeypot Field (Hidden from users, visible to bots) -->
                                    <div class="opacity-0 absolute top-0 start-0 h-0 w-0 overflow-hidden -z-10">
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
