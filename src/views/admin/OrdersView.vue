<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const toastStore = useToastStore()
const authStore = useAuthStore()

const orders = ref([])
const loading = ref(true)
let realtimeChannel = null

// Filters
const searchQuery = ref('')
const selectedStatus = ref('')
const dateFrom = ref('')
const dateTo = ref('')

// Pagination
const page = ref(1)
const pageSize = 15
const totalOrders = ref(0)

const fetchOrders = async () => {
  loading.value = true
  try {
    let query = supabase
      .from('orders')
      .select('*', { count: 'exact' })

    if (searchQuery.value) {
      query = query.or(`order_number.ilike.%${searchQuery.value}%,customer_name.ilike.%${searchQuery.value}%,phone.ilike.%${searchQuery.value}%`)
    }
    if (selectedStatus.value) {
      query = query.eq('status', selectedStatus.value)
    }
    if (dateFrom.value) {
      query = query.gte('created_at', new Date(dateFrom.value).toISOString())
    }
    if (dateTo.value) {
      const to = new Date(dateTo.value)
      to.setHours(23, 59, 59, 999)
      query = query.lte('created_at', to.toISOString())
    }

    query = query.order('created_at', { ascending: false })
    
    // Pagination
    const from = (page.value - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, count, error } = await query
    
    if (error) throw error
    orders.value = data
    totalOrders.value = count
  } catch (error) {
    console.error('Error fetching orders:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchOrders()
  
  // Realtime subscription
  realtimeChannel = supabase
    .channel('public:orders')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders' }, payload => {
      const newOrder = payload.new
      toastStore.addToast(`New order #${newOrder.order_number} received from ${newOrder.customer_name}!`, 'success', 8000)
      
      // If we are on page 1 and no strict filters, just prepend it
      if (page.value === 1 && !searchQuery.value && !selectedStatus.value && !dateFrom.value && !dateTo.value) {
        orders.value.unshift(newOrder)
        if (orders.value.length > pageSize) orders.value.pop()
        totalOrders.value++
      }
    })
    .subscribe()
})

onUnmounted(() => {
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel)
  }
})

watch([searchQuery, selectedStatus, dateFrom, dateTo], () => {
  page.value = 1
  fetchOrders()
})

const getStatusClass = (status) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    processing: 'bg-indigo-100 text-indigo-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const deleteModal = ref({
  isOpen: false,
  orderId: null,
  orderNumber: null,
  isDeleting: false
})

const openDeleteModal = (id, orderNumber) => {
  deleteModal.value = { isOpen: true, orderId: id, orderNumber: orderNumber, isDeleting: false }
}

const closeDeleteModal = () => {
  if (deleteModal.value.isDeleting) return
  deleteModal.value = { isOpen: false, orderId: null, orderNumber: null, isDeleting: false }
}

const confirmDeleteOrder = async () => {
  const id = deleteModal.value.orderId
  deleteModal.value.isDeleting = true
  try {
    const { error } = await supabase.from('orders').delete().eq('id', id)
    if (error) throw error
    toastStore.addToast('Order deleted successfully', 'success')
    orders.value = orders.value.filter(o => o.id !== id)
    totalOrders.value--
    closeDeleteModal()
  } catch (err) {
    console.error('Error deleting order:', err)
    toastStore.addToast('Failed to delete order', 'error')
    deleteModal.value.isDeleting = false
  }
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Orders</h1>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-dark-lighter p-4 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
      <input v-model.lazy="searchQuery" @keyup.enter="fetchOrders" type="text" placeholder="Search ref, name, phone..." class="input-field" />
      
      <select v-model="selectedStatus" class="input-field">
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
      
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-500">From</span>
        <input v-model="dateFrom" type="date" class="input-field flex-1" />
      </div>
      
      <div class="flex items-center gap-2">
        <span class="text-sm text-gray-500">To</span>
        <input v-model="dateTo" type="date" class="input-field flex-1" />
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start border-collapse">
          <thead>
            <tr class="bg-gray-50 dark:bg-secondary-800 border-b border-gray-200 dark:border-secondary-700">
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Order Ref</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Date</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Customer</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Total</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
              <th v-if="authStore.role === 'super_admin'" class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-secondary-700">
            <tr v-if="loading">
              <td colspan="5" class="px-6 py-8 text-center text-gray-500">
                <span class="animate-spin text-2xl inline-block">⏳</span>
              </td>
            </tr>
            <tr v-else-if="orders.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No orders found.</td>
            </tr>
            <tr v-for="order in orders" :key="order.id" @click="router.push(`/admin/orders/${order.id}`)" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50 cursor-pointer">
              <td class="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">
                {{ order.order_number }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {{ new Date(order.created_at).toLocaleString() }}
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ order.customer_name }}</div>
                <div class="text-xs text-gray-500">{{ order.phone }}</div>
              </td>
              <td class="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span dir="ltr">{{ order.total.toLocaleString() }} DA</span>
              </td>
              <td class="px-6 py-4">
                <span :class="getStatusClass(order.status)" class="px-2 py-1 text-xs font-semibold rounded-full capitalize">
                  {{ order.status }}
                </span>
              </td>
              <td v-if="authStore.role === 'super_admin'" class="px-6 py-4 text-end whitespace-nowrap">
                <button @click.stop="openDeleteModal(order.id, order.order_number)" class="text-red-500 hover:text-red-700 transition-colors p-1 align-middle" title="Delete Order">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Pagination -->
      <div v-if="totalOrders > pageSize" class="bg-white dark:bg-dark-lighter px-4 py-3 border-t border-gray-200 dark:border-secondary-800 flex items-center justify-between sm:px-6">
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-700 dark:text-gray-300">
              Showing <span class="font-medium">{{ (page - 1) * pageSize + 1 }}</span> to <span class="font-medium">{{ Math.min(page * pageSize, totalOrders) }}</span> of <span class="font-medium">{{ totalOrders }}</span> results
            </p>
          </div>
          <div>
            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px rtl:space-x-reverse" aria-label="Pagination">
              <button @click="page--; fetchOrders()" :disabled="page === 1" class="relative inline-flex items-center px-2 py-2 rounded-s-md border border-gray-300 dark:border-secondary-700 bg-white dark:bg-dark text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                Previous
              </button>
              <button @click="page++; fetchOrders()" :disabled="page * pageSize >= totalOrders" class="relative inline-flex items-center px-2 py-2 rounded-e-md border border-gray-300 dark:border-secondary-700 bg-white dark:bg-dark text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="deleteModal.isOpen" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75 dark:bg-gray-900 dark:bg-opacity-75" @click="closeDeleteModal"></div>
        
        <div class="relative inline-block w-full max-w-md p-6 overflow-hidden text-start align-middle transition-all transform bg-white dark:bg-dark shadow-xl rounded-2xl">
          <div class="flex flex-col items-center text-center">
            <div class="w-12 h-12 mb-4 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <svg class="w-6 h-6 text-red-600 dark:text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Delete Order</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete order <span class="font-bold text-gray-700 dark:text-gray-300">#{{ deleteModal.orderNumber }}</span>? This action cannot be undone.
            </p>
            
            <div class="flex justify-center gap-3 w-full">
              <button @click="closeDeleteModal" :disabled="deleteModal.isDeleting" class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-secondary-800 dark:text-gray-300 dark:hover:bg-secondary-700 rounded-lg transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button @click="confirmDeleteOrder" :disabled="deleteModal.isDeleting" class="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex justify-center items-center">
                <span v-if="deleteModal.isDeleting" class="animate-spin me-2">⏳</span>
                {{ deleteModal.isDeleting ? 'Deleting...' : 'Delete Order' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
