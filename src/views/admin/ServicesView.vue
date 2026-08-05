<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useToastStore } from '@/stores/toast'

const toastStore = useToastStore()

const services = ref([])
const loading = ref(true)

const showModal = ref(false)
const modalMode = ref('create') // 'create' or 'edit'
const currentService = ref({
  id: null,
  name: '',
  slug: '',
  description: '',
  price: 0,
  duration_minutes: 60,
  is_active: true
})

const fetchServices = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('service_packages')
      .select('*')
      .order('position', { ascending: true })
    
    if (error) throw error
    services.value = data
  } catch (error) {
    console.error('Error fetching services:', error)
    toastStore.addToast('Failed to load services', 'error')
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchServices()
})

const generateSlug = (name) => {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
}

const handleNameInput = () => {
  if (modalMode.value === 'create') {
    currentService.value.slug = generateSlug(currentService.value.name)
  }
}

const openCreateModal = () => {
  modalMode.value = 'create'
  currentService.value = { id: null, name: '', slug: '', description: '', price: 0, duration_minutes: 60, is_active: true }
  showModal.value = true
}

const openEditModal = (service) => {
  modalMode.value = 'edit'
  currentService.value = { ...service }
  showModal.value = true
}

const saveService = async () => {
  if (!currentService.value.name || !currentService.value.slug) return

  try {
    const payload = {
      name: currentService.value.name,
      slug: currentService.value.slug,
      description: currentService.value.description,
      price: currentService.value.price,
      duration_minutes: currentService.value.duration_minutes,
      is_active: currentService.value.is_active
    }

    if (modalMode.value === 'create') {
      payload.position = services.value.length
      const { error } = await supabase.from('service_packages').insert([payload])
      if (error) throw error
      toastStore.addToast('Service created successfully', 'success')
    } else {
      const { error } = await supabase.from('service_packages').update(payload).eq('id', currentService.value.id)
      if (error) throw error
      toastStore.addToast('Service updated successfully', 'success')
    }
    showModal.value = false
    fetchServices()
  } catch (error) {
    console.error('Error saving service:', error)
    toastStore.addToast(error.message || 'Failed to save service', 'error')
  }
}

const toggleStatus = async (service) => {
  const newValue = !service.is_active
  try {
    const { error } = await supabase
      .from('service_packages')
      .update({ is_active: newValue })
      .eq('id', service.id)
      
    if (error) throw error
    service.is_active = newValue
    toastStore.addToast(`Service marked as ${newValue ? 'active' : 'inactive'}`, 'success')
  } catch (error) {
    console.error('Error updating status:', error)
    toastStore.addToast('Failed to update status', 'error')
  }
}

// Drag and drop reordering
let draggedItemIndex = null

const dragStart = (index) => {
  draggedItemIndex = index
}

const drop = async (index) => {
  if (draggedItemIndex === null || draggedItemIndex === index) return
  
  const itemToMove = services.value.splice(draggedItemIndex, 1)[0]
  services.value.splice(index, 0, itemToMove)
  
  // Update positions in DB
  const updates = services.value.map((srv, i) => ({
    id: srv.id,
    name: srv.name,
    slug: srv.slug,
    price: srv.price,
    position: i
  }))
  
  try {
    const { error } = await supabase.from('service_packages').upsert(updates)
    if (error) throw error
    toastStore.addToast('Order saved', 'success')
  } catch (err) {
    console.error('Error updating order:', err)
    toastStore.addToast('Failed to reorder', 'error')
    fetchServices() // Revert on failure
  }
  
  draggedItemIndex = null
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Service Packages</h1>
      <button @click="openCreateModal" class="btn-primary text-sm px-4 py-2 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        New Service
      </button>
    </div>

    <div class="bg-white dark:bg-dark-lighter shadow-sm rounded-lg border border-gray-200 dark:border-secondary-800">
      <div v-if="loading" class="p-8 text-center text-gray-500">
        <span class="animate-spin text-2xl inline-block">⏳</span>
      </div>
      
      <div v-else-if="services.length === 0" class="p-8 text-center text-gray-500">
        No service packages found. Create one to get started.
      </div>

      <ul v-else class="divide-y divide-gray-200 dark:divide-secondary-800">
        <li 
          v-for="(service, index) in services" 
          :key="service.id"
          draggable="true"
          @dragstart="dragStart(index)"
          @dragover.prevent
          @drop="drop(index)"
          class="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-secondary-800 cursor-move transition-colors"
        >
          <div class="flex items-center">
            <svg class="h-5 w-5 text-gray-400 me-4 flex-shrink-0 cursor-grab" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
            </svg>
            <div>
              <h3 class="text-sm font-bold text-gray-900 dark:text-gray-100">{{ service.name }}</h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                <span dir="ltr">{{ service.duration_minutes }} min &bull; {{ service.price.toLocaleString() }} DA</span>
              </p>
            </div>
          </div>
          <div class="flex items-center space-x-4 rtl:space-x-reverse">
            <button @click="toggleStatus(service)" :class="service.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'" class="px-2 py-1 text-xs font-semibold rounded-full transition-colors w-20 text-center">
              {{ service.is_active ? 'Active' : 'Inactive' }}
            </button>
            <button @click="openEditModal(service)" class="p-2 text-gray-400 hover:text-primary transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
          </div>
        </li>
      </ul>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="showModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" @click="showModal = false"></div>
        <div class="relative inline-block w-full max-w-md p-6 overflow-hidden text-start align-middle transition-all transform bg-white dark:bg-dark shadow-xl rounded-2xl">
          <h3 class="text-lg font-bold leading-6 text-gray-900 dark:text-gray-100 mb-4">
            {{ modalMode === 'create' ? 'Create Service' : 'Edit Service' }}
          </h3>
          <form @submit.prevent="saveService" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Name *</label>
              <input v-model="currentService.name" @input="handleNameInput" type="text" required class="mt-1 input-field w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Slug *</label>
              <input v-model="currentService.slug" type="text" required class="mt-1 input-field w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
              <textarea v-model="currentService.description" rows="3" class="mt-1 input-field w-full"></textarea>
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (DA) *</label>
                <input v-model="currentService.price" type="number" step="0.01" min="0" required class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Duration (mins) *</label>
                <input v-model="currentService.duration_minutes" type="number" min="1" required class="mt-1 input-field w-full" />
              </div>
            </div>
            <div class="flex items-center pt-2">
              <input v-model="currentService.is_active" type="checkbox" id="is_active" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
              <label for="is_active" class="ms-2 block text-sm text-gray-900 dark:text-gray-100">
                Active (Visible on public site)
              </label>
            </div>
            
            <div class="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-secondary-800">
              <button type="button" @click="showModal = false" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
              <button type="submit" class="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-red-700 rounded-md">Save Service</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
