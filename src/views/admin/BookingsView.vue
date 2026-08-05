<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'
import { useAuthStore } from '@/stores/auth'

const toastStore = useToastStore()
const authStore = useAuthStore()

const bookings = ref([])
const packages = ref([])
const loading = ref(true)
let realtimeChannel = null

// Filters
const selectedStatus = ref('')
const selectedPackage = ref('')
const dateFrom = ref('')
const dateTo = ref('')

// Editing State
const editingBooking = ref(null)
const editForm = ref({ status: '', notes: '' })
const saving = ref(false)

const fetchPackages = async () => {
  const { data } = await supabase.from('service_packages').select('id, name')
  if (data) packages.value = data
}

const fetchBookings = async () => {
  loading.value = true
  try {
    let query = supabase
      .from('bookings')
      .select('*, service_packages(name)')

    if (selectedStatus.value) {
      query = query.eq('status', selectedStatus.value)
    }
    if (selectedPackage.value) {
      query = query.eq('service_package_id', selectedPackage.value)
    }
    if (dateFrom.value) {
      query = query.gte('preferred_date', dateFrom.value)
    }
    if (dateTo.value) {
      query = query.lte('preferred_date', dateTo.value)
    }

    query = query.order('preferred_date', { ascending: true })
           .order('preferred_time', { ascending: true })

    const { data, error } = await query
    
    if (error) throw error
    bookings.value = data
  } catch (error) {
    console.error('Error fetching bookings:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPackages()
  fetchBookings()
  
  // Realtime subscription
  realtimeChannel = supabase
    .channel('public:bookings')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'bookings' }, payload => {
      const newBooking = payload.new
      toastStore.addToast(`New booking request #${newBooking.booking_number} from ${newBooking.customer_name}!`, 'success', 8000)
      
      // Attempt to place it in the list if filters match broadly
      if (!selectedStatus.value && !selectedPackage.value && !dateFrom.value && !dateTo.value) {
        // We lack the joined package name unless we refetch or find it locally
        const pkg = packages.value.find(p => p.id === newBooking.service_package_id)
        newBooking.service_packages = pkg ? { name: pkg.name } : null
        bookings.value.push(newBooking)
        // re-sort
        bookings.value.sort((a, b) => {
          if (a.preferred_date !== b.preferred_date) return a.preferred_date.localeCompare(b.preferred_date)
          return a.preferred_time.localeCompare(b.preferred_time)
        })
      }
    })
    .subscribe()
})

onUnmounted(() => {
  if (realtimeChannel) {
    supabase.removeChannel(realtimeChannel)
  }
})

watch([selectedStatus, selectedPackage, dateFrom, dateTo], () => {
  fetchBookings()
})

const getStatusClass = (status) => {
  const map = {
    pending: 'bg-yellow-100 text-yellow-800',
    confirmed: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return map[status] || 'bg-gray-100 text-gray-800'
}

const formatTime = (timeString) => {
  if (!timeString) return ''
  // timeString is like "14:30:00"
  const [hours, minutes] = timeString.split(':')
  return `${hours}:${minutes}`
}

const openEdit = (booking) => {
  editingBooking.value = booking
  editForm.value = {
    status: booking.status,
    notes: booking.notes || ''
  }
}

const saveEdit = async () => {
  saving.value = true
  try {
    const { error } = await supabase
      .from('bookings')
      .update({ 
        status: editForm.value.status, 
        notes: editForm.value.notes
      })
      .eq('id', editingBooking.value.id)

    if (error) throw error
    
    // Optimistic update
    editingBooking.value.status = editForm.value.status
    editingBooking.value.notes = editForm.value.notes
    toastStore.addToast(`Booking ${editingBooking.value.booking_number} updated`, 'success')
    
    editingBooking.value = null
  } catch (error) {
    console.error('Error updating booking:', error)
    toastStore.addToast('Failed to update booking', 'error')
  } finally {
    saving.value = false
  }
}

const deleteModal = ref({
  isOpen: false,
  bookingId: null,
  bookingNumber: null,
  isDeleting: false
})

const openDeleteModal = (id, bookingNumber) => {
  deleteModal.value = { isOpen: true, bookingId: id, bookingNumber: bookingNumber, isDeleting: false }
}

const closeDeleteModal = () => {
  if (deleteModal.value.isDeleting) return
  deleteModal.value = { isOpen: false, bookingId: null, bookingNumber: null, isDeleting: false }
}

const confirmDeleteBooking = async () => {
  const id = deleteModal.value.bookingId
  deleteModal.value.isDeleting = true
  try {
    const { error } = await supabase.from('bookings').delete().eq('id', id)
    if (error) throw error
    toastStore.addToast('Booking deleted successfully', 'success')
    bookings.value = bookings.value.filter(b => b.id !== id)
    closeDeleteModal()
  } catch (err) {
    console.error('Error deleting booking:', err)
    toastStore.addToast('Failed to delete booking', 'error')
    deleteModal.value.isDeleting = false
  }
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Service Bookings</h1>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-dark-lighter p-4 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
      <select v-model="selectedStatus" class="input-field">
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <select v-model="selectedPackage" class="input-field">
        <option value="">All Services</option>
        <option v-for="pkg in packages" :key="pkg.id" :value="pkg.id">{{ pkg.name }}</option>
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
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Date / Time</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Customer</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Vehicle</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Service</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-secondary-700">
            <tr v-if="loading">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                <span class="animate-spin text-2xl inline-block">⏳</span>
              </td>
            </tr>
            <tr v-else-if="bookings.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No bookings found for the selected filters.</td>
            </tr>
            <template v-for="booking in bookings" :key="booking.id">
              <tr class="hover:bg-gray-50 dark:hover:bg-secondary-800/50">
                <td class="px-6 py-4">
                  <div class="text-sm font-bold text-gray-900 dark:text-gray-100">{{ new Date(booking.preferred_date).toLocaleDateString() }}</div>
                  <div class="text-sm text-gray-500 font-medium">{{ formatTime(booking.preferred_time) }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ booking.customer_name }}</div>
                  <div class="text-xs text-gray-500">{{ booking.phone }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="text-sm text-gray-900 dark:text-gray-100">{{ booking.vehicle_make }} {{ booking.vehicle_model }}</div>
                  <div class="text-xs text-gray-500">Year: {{ booking.vehicle_year || 'N/A' }} | Plate: {{ booking.license_plate }}</div>
                </td>
                <td class="px-6 py-4 text-sm text-gray-900 dark:text-gray-100">
                  {{ booking.service_packages?.name || 'Unknown' }}
                </td>
                <td class="px-6 py-4">
                  <span :class="getStatusClass(booking.status)" class="px-2 py-1 text-xs font-semibold rounded-full capitalize">
                    {{ booking.status }}
                  </span>
                </td>
                <td class="px-6 py-4 text-end whitespace-nowrap">
                  <button @click.stop="openEdit(booking)" class="text-primary hover:text-red-700 text-sm font-medium transition-colors me-3">
                    Manage
                  </button>
                  <button v-if="authStore.role === 'super_admin'" @click.stop="openDeleteModal(booking.id, booking.booking_number)" class="text-red-500 hover:text-red-700 transition-colors p-1 align-middle" title="Delete Booking">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Manage Modal -->
    <div v-if="editingBooking" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" @click="editingBooking = null"></div>
        <div class="relative inline-block w-full max-w-lg p-6 overflow-hidden text-start align-middle transition-all transform bg-white dark:bg-dark shadow-xl rounded-2xl">
          
          <div class="flex justify-between items-center mb-5">
            <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100">
              Manage Booking #{{ editingBooking.booking_number }}
            </h3>
            <button @click="editingBooking = null" class="text-gray-400 hover:text-gray-500">
              <svg class="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </div>

          <!-- Customer Note (Read-only) -->
          <div v-if="editingBooking.notes && !editingBooking.notes.startsWith('INTERNAL:')" class="mb-5 bg-gray-50 dark:bg-secondary-800 p-4 rounded-lg">
            <h4 class="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Customer Request</h4>
            <p class="text-sm text-gray-700 dark:text-gray-300">{{ editingBooking.notes }}</p>
          </div>

          <form @submit.prevent="saveEdit" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Update Status</label>
              <select v-model="editForm.status" class="mt-1 input-field w-full">
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 flex justify-between">
                <span>Internal Notes</span>
                <span class="text-xs text-gray-400 font-normal">Customer won't see this</span>
              </label>
              <textarea v-model="editForm.notes" rows="4" class="mt-1 input-field w-full" placeholder="Add private notes here..."></textarea>
            </div>
            
            <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-secondary-800">
              <button type="button" @click="editingBooking = null" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
              <button type="submit" :disabled="saving" class="px-6 py-2 text-sm font-medium text-white bg-primary hover:bg-red-700 rounded-md flex items-center disabled:opacity-70">
                <span v-if="saving" class="animate-spin me-2">⏳</span>
                {{ saving ? 'Saving...' : 'Save Changes' }}
              </button>
            </div>
          </form>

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
            <h3 class="text-lg font-bold text-gray-900 dark:text-gray-100 mb-2">Delete Booking</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Are you sure you want to delete booking <span class="font-bold text-gray-700 dark:text-gray-300">#{{ deleteModal.bookingNumber }}</span>? This action cannot be undone.
            </p>
            
            <div class="flex justify-center gap-3 w-full">
              <button @click="closeDeleteModal" :disabled="deleteModal.isDeleting" class="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-secondary-800 dark:text-gray-300 dark:hover:bg-secondary-700 rounded-lg transition-colors disabled:opacity-50">
                Cancel
              </button>
              <button @click="confirmDeleteBooking" :disabled="deleteModal.isDeleting" class="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors disabled:opacity-50 flex justify-center items-center">
                <span v-if="deleteModal.isDeleting" class="animate-spin me-2">⏳</span>
                {{ deleteModal.isDeleting ? 'Deleting...' : 'Delete Booking' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
</template>
