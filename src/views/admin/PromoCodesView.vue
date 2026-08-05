<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()

const promos = ref([])
const loading = ref(true)

const showModal = ref(false)
const modalMode = ref('create') // 'create' or 'edit'
const currentPromo = ref({
  id: null,
  code: '',
  discount_type: 'percentage',
  discount_value: 0,
  min_order_amount: 0,
  max_uses: null,
  valid_from: null,
  valid_until: null,
  is_active: true
})

const fetchPromos = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('promo_codes')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (error) throw error
    promos.value = data
  } catch (error) {
    console.error('Error fetching promos:', error)
    toastStore.addToast('Failed to load promo codes', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchPromos()
})

const openCreateModal = () => {
  modalMode.value = 'create'
  currentPromo.value = { 
    id: null, 
    code: '', 
    discount_type: 'percentage', 
    discount_value: 0, 
    min_order_amount: 0, 
    max_uses: null, 
    valid_from: null, 
    valid_until: null, 
    is_active: true 
  }
  showModal.value = true
}

const openEditModal = (promo) => {
  modalMode.value = 'edit'
  // Convert timestamps to date strings for inputs if needed, though html date input needs YYYY-MM-DD
  const formatForInput = (isoString) => {
    if (!isoString) return null
    return isoString.split('T')[0] // simplistic date formatting for <input type="date">
  }

  currentPromo.value = { 
    ...promo,
    valid_from: formatForInput(promo.valid_from),
    valid_until: formatForInput(promo.valid_until)
  }
  showModal.value = true
}

const savePromo = async () => {
  if (!currentPromo.value.code) return

  try {
    const payload = {
      code: currentPromo.value.code.toUpperCase(),
      discount_type: currentPromo.value.discount_type,
      discount_value: currentPromo.value.discount_value,
      min_order_amount: currentPromo.value.min_order_amount,
      max_uses: currentPromo.value.max_uses || null,
      valid_from: currentPromo.value.valid_from ? new Date(currentPromo.value.valid_from).toISOString() : null,
      valid_until: currentPromo.value.valid_until ? new Date(currentPromo.value.valid_until).toISOString() : null,
      is_active: currentPromo.value.is_active
    }

    if (modalMode.value === 'create') {
      const { error } = await supabase.from('promo_codes').insert([payload])
      if (error) throw error
      toastStore.addToast('Promo code created successfully', 'success')
    } else {
      const { error } = await supabase.from('promo_codes').update(payload).eq('id', currentPromo.value.id)
      if (error) throw error
      toastStore.addToast('Promo code updated successfully', 'success')
    }
    showModal.value = false
    fetchPromos()
  } catch (error) {
    console.error('Error saving promo:', error)
    toastStore.addToast(error.message || 'Failed to save promo code. Code must be unique.', 'error')
  }
}

const toggleStatus = async (promo) => {
  const newValue = !promo.is_active
  try {
    const { error } = await supabase
      .from('promo_codes')
      .update({ is_active: newValue })
      .eq('id', promo.id)
      
    if (error) throw error
    promo.is_active = newValue
    toastStore.addToast(`Promo marked as ${newValue ? 'active' : 'inactive'}`, 'success')
  } catch (error) {
    console.error('Error updating status:', error)
    toastStore.addToast('Failed to update status', 'error')
  }
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Promo Codes</h1>
      <button @click="openCreateModal" class="btn-primary text-sm px-4 py-2 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        New Code
      </button>
    </div>

    <!-- Data Table -->
    <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start border-collapse">
          <thead>
            <tr class="bg-gray-50 dark:bg-secondary-800 border-b border-gray-200 dark:border-secondary-700">
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Code</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Discount</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Usage</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Validity</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400 text-end">Actions</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200 dark:divide-secondary-700">
            <tr v-if="loading">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                <span class="animate-spin text-2xl inline-block">⏳</span>
              </td>
            </tr>
            <tr v-else-if="promos.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No promo codes found.</td>
            </tr>
            <tr v-for="promo in promos" :key="promo.id" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50">
              <td class="px-6 py-4">
                <span class="font-mono font-bold text-gray-900 dark:text-gray-100 bg-gray-100 dark:bg-secondary-700 px-2 py-1 rounded border border-gray-200 dark:border-secondary-600 tracking-wider">
                  {{ promo.code }}
                </span>
                <div v-if="promo.min_order_amount > 0" class="text-xs text-gray-500 mt-1">Min <span dir="ltr">{{ promo.min_order_amount }} DA</span></div>
              </td>
              <td class="px-6 py-4">
                <span class="font-semibold text-primary">
                  {{ promo.discount_value }}{{ promo.discount_type === 'percentage' ? '%' : ' DA' }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="flex items-center text-sm">
                  <span class="font-medium text-gray-900 dark:text-gray-100">{{ promo.used_count }}</span>
                  <span v-if="promo.max_uses" class="text-gray-500 ms-1">/ {{ promo.max_uses }} uses</span>
                  <span v-else class="text-gray-500 ms-1">uses</span>
                </div>
                <!-- Progress bar if max uses set -->
                <div v-if="promo.max_uses" class="w-24 h-1.5 bg-gray-200 dark:bg-secondary-700 rounded-full mt-1 overflow-hidden">
                  <div class="h-full bg-primary" :style="`width: ${Math.min((promo.used_count / promo.max_uses) * 100, 100)}%`"></div>
                </div>
              </td>
              <td class="px-6 py-4 text-xs text-gray-500 dark:text-gray-400">
                <div v-if="!promo.valid_from && !promo.valid_until">Never expires</div>
                <div v-else>
                  <span v-if="promo.valid_from">From: {{ new Date(promo.valid_from).toLocaleDateString() }}</span>
                  <br v-if="promo.valid_from && promo.valid_until" />
                  <span v-if="promo.valid_until">Until: {{ new Date(promo.valid_until).toLocaleDateString() }}</span>
                </div>
              </td>
              <td class="px-6 py-4">
                <button @click="toggleStatus(promo)" :class="promo.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'" class="px-2 py-1 text-xs font-semibold rounded-full w-20 text-center transition-colors">
                  {{ promo.is_active ? 'Active' : 'Inactive' }}
                </button>
              </td>
              <td class="px-6 py-4 text-end">
                <button @click="openEditModal(promo)" class="text-primary hover:text-red-700 text-sm font-medium">Edit</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" @click="showModal = false"></div>
        <div class="relative inline-block w-full max-w-md p-6 overflow-hidden text-start align-middle transition-all transform bg-white dark:bg-dark shadow-xl rounded-2xl">
          <h3 class="text-lg font-bold leading-6 text-gray-900 dark:text-gray-100 mb-4">
            {{ modalMode === 'create' ? 'Create Promo Code' : 'Edit Promo Code' }}
          </h3>
          <form @submit.prevent="savePromo" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Code *</label>
              <input v-model="currentPromo.code" type="text" required class="mt-1 input-field w-full font-mono uppercase" placeholder="e.g. SUMMER24" />
            </div>
            
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Type *</label>
                <select v-model="currentPromo.discount_type" required class="mt-1 input-field w-full">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (DA)</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Value *</label>
                <input v-model="currentPromo.discount_value" type="number" step="0.01" min="0" required class="mt-1 input-field w-full" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Min Order (DA)</label>
                <input v-model="currentPromo.min_order_amount" type="number" step="0.01" min="0" class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Max Uses</label>
                <input v-model="currentPromo.max_uses" type="number" min="1" placeholder="Unlimited" class="mt-1 input-field w-full" />
              </div>
            </div>

            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Valid From</label>
                <input v-model="currentPromo.valid_from" type="date" class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Valid Until</label>
                <input v-model="currentPromo.valid_until" type="date" class="mt-1 input-field w-full" />
              </div>
            </div>

            <div v-if="modalMode === 'edit'" class="pt-2">
              <p class="text-sm text-gray-500">Currently used: <span class="font-bold">{{ currentPromo.used_count }}</span> times</p>
            </div>

            <div class="flex items-center pt-2">
              <input v-model="currentPromo.is_active" type="checkbox" id="is_active_promo" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
              <label for="is_active_promo" class="ms-2 block text-sm text-gray-900 dark:text-gray-100">
                Active (Can be used by customers)
              </label>
            </div>
            
            <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-secondary-800">
              <button type="button" @click="showModal = false" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
              <button type="submit" class="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-red-700 rounded-md">Save Code</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
