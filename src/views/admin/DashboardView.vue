<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'

const loading = ref(true)

const stats = ref({
  ordersToday: 0,
  revenueToday: 0,
  ordersMonth: 0,
  revenueMonth: 0,
  pendingBookings: 0,
  lowStockItems: 0
})

const recentOrders = ref([])
const recentBookings = ref([])

onMounted(async () => {
  loading.value = true
  try {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    
    // Revenue and Orders
    // We fetch all orders to calculate total revenue
    const { data: monthOrders, error: ordersError } = await supabase
      .from('orders')
      .select('created_at, updated_at, total, status')
      
    if (ordersError) throw ordersError

    let oToday = 0
    let rToday = 0
    let oMonth = 0
    let rMonth = 0
    
    monthOrders.forEach(order => {
      const orderDate = new Date(order.updated_at || order.created_at)
      const isToday = orderDate >= today
      if (order.status === 'delivered') {
        oMonth++
        rMonth += order.total
        if (isToday) {
          oToday++
          rToday += order.total
        }
      }
    })

    const { data: packages } = await supabase.from('service_packages').select('id, price')
    const packagePrices = {}
    if (packages) {
      packages.forEach(p => {
        packagePrices[p.id] = p.price
      })
    }

    const { data: monthBookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('created_at, status, service_package_id')
      
    if (!bookingsError && monthBookings) {
      monthBookings.forEach(booking => {
        const bookingDate = new Date(booking.created_at)
        const isToday = bookingDate >= today
        if (booking.status === 'completed') {
          const price = packagePrices[booking.service_package_id] || 0
          oMonth++
          rMonth += price
          if (isToday) {
            oToday++
            rToday += price
          }
        }
      })
    }

    stats.value.ordersToday = oToday
    stats.value.revenueToday = rToday
    stats.value.ordersMonth = oMonth
    stats.value.revenueMonth = rMonth

    // Pending Bookings
    const { count: pendingBookingsCount, error: pbError } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending')
      
    if (pbError) throw pbError
    stats.value.pendingBookings = pendingBookingsCount || 0

    // Low Stock Products
    const { count: lowStockCount, error: lsError } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .lt('stock_quantity', 5)
      
    if (lsError) throw lsError
    stats.value.lowStockItems = lowStockCount || 0

    // Recent Orders (last 5)
    const { data: latestOrders, error: loError } = await supabase
      .from('orders')
      .select('id, order_number, customer_name, total, status, created_at')
      .order('created_at', { ascending: false })
      .limit(5)
      
    if (loError) throw loError
    recentOrders.value = latestOrders

    // Recent Bookings (last 5)
    const { data: latestBookings, error: lbError } = await supabase
      .from('bookings')
      .select('id, booking_number, customer_name, preferred_date, status')
      .order('created_at', { ascending: false })
      .limit(5)
      
    if (lbError) throw lbError
    recentBookings.value = latestBookings

  } catch (error) {
    console.error('Error fetching dashboard data:', error)
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div v-if="loading" class="flex justify-center items-center h-64">
    <span class="animate-spin text-4xl">⏳</span>
  </div>
  
  <div v-else class="space-y-6">
    <div class="flex items-center justify-between mb-8">
      <h1 class="text-3xl font-bold text-gray-900 dark:text-gray-100">Dashboard</h1>
    </div>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Today's Revenue</h3>
        <p class="mt-2 text-3xl font-bold text-gray-900 dark:text-gray-100"><span dir="ltr">{{ stats.revenueToday.toLocaleString() }} DA</span></p>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ stats.ordersToday }} orders today</p>
      </div>
      
      <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</h3>
        <p class="mt-2 text-3xl font-bold text-gray-900 dark:text-gray-100"><span dir="ltr">{{ stats.revenueMonth.toLocaleString() }} DA</span></p>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ stats.ordersMonth }} total orders</p>
      </div>
      
      <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Pending Bookings</h3>
        <p class="mt-2 text-3xl font-bold text-primary">{{ stats.pendingBookings }}</p>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Require attention</p>
      </div>
      
      <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <h3 class="text-sm font-medium text-gray-500 dark:text-gray-400">Low Stock Items</h3>
        <p class="mt-2 text-3xl font-bold text-yellow-500">{{ stats.lowStockItems }}</p>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">Products &lt; 5 in stock</p>
      </div>
    </div>

    <!-- Lists -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
      <!-- Recent Orders -->
      <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <div class="p-6 border-b border-gray-200 dark:border-secondary-800 flex justify-between items-center">
          <h2 class="text-lg font-bold text-gray-900 dark:text-gray-100">Recent Orders</h2>
          <router-link to="/admin/orders" class="text-sm text-primary hover:underline">View All</router-link>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-start border-collapse">
            <thead>
              <tr class="bg-gray-50 dark:bg-secondary-800">
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Order Ref</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Customer</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Total</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in recentOrders" :key="order.id" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50 cursor-pointer" @click="$router.push(`/admin/orders/${order.id}`)">
                <td class="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{{ order.order_number }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ order.customer_name }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400"><span dir="ltr">{{ order.total.toLocaleString() }} DA</span></td>
                <td class="px-6 py-4">
                  <span :class="{'bg-green-100 text-green-800': order.status === 'delivered', 'bg-yellow-100 text-yellow-800': order.status === 'pending', 'bg-red-100 text-red-800': order.status === 'cancelled'}" class="px-2 py-1 text-xs font-semibold rounded-full capitalize">
                    {{ order.status }}
                  </span>
                </td>
              </tr>
              <tr v-if="recentOrders.length === 0">
                <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No orders found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Recent Bookings -->
      <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
        <div class="p-6 border-b border-gray-200 dark:border-secondary-800 flex justify-between items-center">
          <h2 class="text-lg font-bold text-gray-900 dark:text-gray-100">Recent Bookings</h2>
          <router-link to="/admin/bookings" class="text-sm text-primary hover:underline">View All</router-link>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-start border-collapse">
            <thead>
              <tr class="bg-gray-50 dark:bg-secondary-800">
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Booking Ref</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Customer</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Date</th>
                <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-secondary-700">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="booking in recentBookings" :key="booking.id" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50 cursor-pointer" @click="$router.push(`/admin/bookings`)">
                <td class="px-6 py-4 text-sm font-medium text-gray-900 dark:text-gray-100">{{ booking.booking_number }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ booking.customer_name }}</td>
                <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">{{ new Date(booking.preferred_date).toLocaleDateString() }}</td>
                <td class="px-6 py-4">
                  <span :class="{'bg-green-100 text-green-800': booking.status === 'confirmed', 'bg-yellow-100 text-yellow-800': booking.status === 'pending', 'bg-blue-100 text-blue-800': booking.status === 'completed'}" class="px-2 py-1 text-xs font-semibold rounded-full capitalize">
                    {{ booking.status }}
                  </span>
                </td>
              </tr>
              <tr v-if="recentBookings.length === 0">
                <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No bookings found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>
