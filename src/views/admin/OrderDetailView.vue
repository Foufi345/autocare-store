<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'

const route = useRoute()
const router = useRouter()
const toastStore = useToastStore()

const orderId = route.params.id
const loading = ref(true)
const order = ref(null)
const items = ref([])

const fetchOrder = async () => {
  loading.value = true
  try {
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .select('*')
      .eq('id', orderId)
      .single()
      
    if (orderError) throw orderError
    order.value = orderData

    const { data: itemsData, error: itemsError } = await supabase
      .from('order_items')
      .select('*')
      .eq('order_id', orderId)

    if (itemsError) throw itemsError
    items.value = itemsData
    
  } catch (error) {
    console.error('Error fetching order details:', error)
    toastStore.addToast('Error loading order details', 'error')
    router.push('/admin/orders')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchOrder()
})

const updateStatus = async (newStatus) => {
  try {
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', orderId)

    if (error) throw error
    
    order.value.status = newStatus
    order.value.updated_at = new Date().toISOString()
    toastStore.addToast(`Order status updated to ${newStatus}`, 'success')
  } catch (error) {
    console.error('Error updating order status:', error)
    toastStore.addToast('Failed to update status', 'error')
  }
}

const getStatusClass = (status) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    confirmed: 'bg-blue-100 text-blue-800 border-blue-200',
    processing: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    shipped: 'bg-purple-100 text-purple-800 border-purple-200',
    delivered: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200'
  }
  return map[status] || 'bg-gray-100 text-gray-800 border-gray-200'
}

const availableStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']
</script>

<template>
  <div v-if="loading" class="flex justify-center items-center h-64">
    <span class="animate-spin text-4xl">⏳</span>
  </div>
  
  <div v-else-if="order" class="space-y-6">
    <div class="flex items-center justify-between mb-6">
      <div class="flex items-center">
        <button @click="router.back()" class="me-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
        </button>
        <div>
          <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Order #{{ order.order_number }}</h1>
          <p class="text-sm text-gray-500">Placed on {{ new Date(order.created_at).toLocaleString() }}</p>
        </div>
      </div>

      <div class="flex items-center gap-4">
        <div class="text-end">
          <p class="text-xs text-gray-500 mb-1">Last Updated</p>
          <p class="text-sm font-medium">{{ new Date(order.updated_at).toLocaleString() }}</p>
        </div>
        
        <div class="relative">
          <select 
            :value="order.status" 
            @change="updateStatus($event.target.value)"
            class="appearance-none ps-4 pe-10 py-2 border rounded-full font-semibold capitalize text-sm outline-none cursor-pointer"
            :class="getStatusClass(order.status)"
          >
            <option v-for="status in availableStatuses" :key="status" :value="status">{{ status }}</option>
          </select>
          <div class="pointer-events-none absolute inset-y-0 end-0 flex items-center px-3 text-gray-700">
            <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
          </div>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      <!-- Order Items -->
      <div class="lg:col-span-2 space-y-6">
        <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
          <h2 class="text-lg font-bold mb-4">Line Items</h2>
          
          <div class="overflow-x-auto">
            <table class="w-full text-start border-collapse">
              <thead>
                <tr class="border-b border-gray-200 dark:border-secondary-700 text-sm text-gray-500">
                  <th class="py-2 font-medium">Product</th>
                  <th class="py-2 font-medium text-center">Qty</th>
                  <th class="py-2 font-medium text-end">Unit Price</th>
                  <th class="py-2 font-medium text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-gray-200 dark:divide-secondary-700">
                <tr v-for="item in items" :key="item.id" class="text-sm text-gray-900 dark:text-gray-100">
                  <td class="py-4">{{ item.product_name }}</td>
                  <td class="py-4 text-center">{{ item.quantity }}</td>
                  <td class="py-4 text-end"><span dir="ltr">{{ item.unit_price.toLocaleString() }} DA</span></td>
                  <td class="py-4 text-end font-medium"><span dir="ltr">{{ item.subtotal.toLocaleString() }} DA</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
          <h2 class="text-lg font-bold mb-4">Financial Summary</h2>
          
          <div class="space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <div class="flex justify-between">
              <span>Subtotal</span>
              <span><span dir="ltr">{{ order.subtotal.toLocaleString() }} DA</span></span>
            </div>
            <div class="flex justify-between" v-if="order.discount > 0">
              <span>Discount <span v-if="order.promo_code" class="text-xs bg-gray-200 dark:bg-secondary-700 px-1 rounded ms-1">{{ order.promo_code }}</span></span>
              <span class="text-red-500">-<span dir="ltr">{{ order.discount.toLocaleString() }} DA</span></span>
            </div>
            <div class="flex justify-between">
              <span>Tax</span>
              <span><span dir="ltr">{{ order.tax.toLocaleString() }} DA</span></span>
            </div>
            <div class="flex justify-between text-lg font-bold text-gray-900 dark:text-gray-100 mt-4 pt-4 border-t border-gray-200 dark:border-secondary-700">
              <span>Total</span>
              <span class="text-primary"><span dir="ltr">{{ order.total.toLocaleString() }} DA</span></span>
            </div>
          </div>
        </div>
      </div>

      <!-- Customer Details -->
      <div class="space-y-6">
        <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
          <h2 class="text-lg font-bold mb-4">Customer Details</h2>
          <div class="text-sm space-y-3">
            <div>
              <p class="text-gray-500 text-xs">Name</p>
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ order.customer_name }}</p>
            </div>
            <div>
              <p class="text-gray-500 text-xs">Email</p>
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ order.email || 'N/A' }}</p>
            </div>
            <div>
              <p class="text-gray-500 text-xs">Phone</p>
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ order.phone }}</p>
            </div>
          </div>
        </div>

        <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
          <h2 class="text-lg font-bold mb-4">Shipping Address</h2>
          <div class="text-sm text-gray-900 dark:text-gray-100">
            <p v-if="order.address || order.city">
              {{ order.address }}<br v-if="order.address" />
              {{ order.city }}
            </p>
            <p v-else class="text-gray-500 italic">No address provided</p>
          </div>
        </div>

        <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
          <h2 class="text-lg font-bold mb-4">Order Notes</h2>
          <p class="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
            {{ order.notes || 'No notes left by customer.' }}
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
