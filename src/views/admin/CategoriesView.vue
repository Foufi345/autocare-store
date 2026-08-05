<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'

const categories = ref([])
const loading = ref(true)

const showModal = ref(false)
const modalMode = ref('create') // 'create' or 'edit'
const currentCategory = ref({ id: null, name: '', slug: '' })

const showDeleteModal = ref(false)
const categoryToDelete = ref(null)
const productsLinkedCount = ref(0)
const deleteLoading = ref(false)

const fetchCategories = async () => {
  loading.value = true
  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('position', { ascending: true })
    
    if (error) throw error
    categories.value = data
  } catch (error) {
    console.error('Error fetching categories:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
})

const generateSlug = (name) => {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
}

const openCreateModal = () => {
  modalMode.value = 'create'
  currentCategory.value = { id: null, name: '', slug: '' }
  showModal.value = true
}

const openEditModal = (category) => {
  modalMode.value = 'edit'
  currentCategory.value = { ...category }
  showModal.value = true
}

const saveCategory = async () => {
  if (!currentCategory.value.name) return
  if (!currentCategory.value.slug) {
    currentCategory.value.slug = generateSlug(currentCategory.value.name)
  }

  try {
    if (modalMode.value === 'create') {
      const position = categories.value.length
      const { error } = await supabase
        .from('categories')
        .insert([{ name: currentCategory.value.name, slug: currentCategory.value.slug, position }])
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('categories')
        .update({ name: currentCategory.value.name, slug: currentCategory.value.slug })
        .eq('id', currentCategory.value.id)
      if (error) throw error
    }
    showModal.value = false
    fetchCategories()
  } catch (error) {
    console.error('Error saving category:', error)
    alert(error.message)
  }
}

const confirmDelete = async (category) => {
  categoryToDelete.value = category
  productsLinkedCount.value = 0
  
  try {
    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', category.id)
      
    if (error) throw error
    productsLinkedCount.value = count || 0
    showDeleteModal.value = true
  } catch (error) {
    console.error('Error checking linked products:', error)
  }
}

const deleteCategory = async () => {
  deleteLoading.value = true
  try {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', categoryToDelete.value.id)
      
    if (error) throw error
    showDeleteModal.value = false
    fetchCategories()
  } catch (error) {
    console.error('Error deleting category:', error)
    alert('Failed to delete category.')
  } finally {
    deleteLoading.value = false
  }
}

// Drag and drop reordering
let draggedItemIndex = null

const dragStart = (index) => {
  draggedItemIndex = index
}

const drop = async (index) => {
  if (draggedItemIndex === null || draggedItemIndex === index) return
  
  const itemToMove = categories.value.splice(draggedItemIndex, 1)[0]
  categories.value.splice(index, 0, itemToMove)
  
  // Update positions in DB
  const updates = categories.value.map((cat, i) => ({
    id: cat.id,
    name: cat.name,
    slug: cat.slug,
    position: i
  }))
  
  try {
    const { error } = await supabase.from('categories').upsert(updates)
    if (error) throw error
  } catch (err) {
    console.error('Error updating order:', err)
    fetchCategories() // Revert on failure
  }
  
  draggedItemIndex = null
}
</script>

<template>
  <div>
    <div class="flex justify-between items-center mb-6">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Categories</h1>
      <button @click="openCreateModal" class="btn-primary text-sm px-4 py-2 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        New Category
      </button>
    </div>

    <div class="bg-white dark:bg-dark-lighter shadow-sm rounded-lg border border-gray-200 dark:border-secondary-800">
      <div v-if="loading" class="p-8 text-center text-gray-500">
        <span class="animate-spin text-2xl inline-block">⏳</span>
      </div>
      
      <div v-else-if="categories.length === 0" class="p-8 text-center text-gray-500">
        No categories found. Create one to get started.
      </div>

      <ul v-else class="divide-y divide-gray-200 dark:divide-secondary-800">
        <li 
          v-for="(category, index) in categories" 
          :key="category.id"
          draggable="true"
          @dragstart="dragStart(index)"
          @dragover.prevent
          @drop="drop(index)"
          class="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-secondary-800 cursor-move transition-colors"
        >
          <div class="flex items-center">
            <svg class="h-5 w-5 text-gray-400 me-4 flex-shrink-0" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z" />
            </svg>
            <div>
              <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ category.name }}</h3>
              <p class="text-xs text-gray-500 dark:text-gray-400">/{{ category.slug }}</p>
            </div>
          </div>
          <div class="flex space-x-2 rtl:space-x-reverse">
            <button @click="openEditModal(category)" class="p-2 text-gray-400 hover:text-primary transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button @click="confirmDelete(category)" class="p-2 text-gray-400 hover:text-red-500 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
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
          <h3 class="text-lg font-medium leading-6 text-gray-900 dark:text-gray-100 mb-4">
            {{ modalMode === 'create' ? 'Create Category' : 'Edit Category' }}
          </h3>
          <form @submit.prevent="saveCategory" class="space-y-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
              <input v-model="currentCategory.name" @input="currentCategory.slug = generateSlug(currentCategory.name)" type="text" required class="mt-1 input-field w-full" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Slug</label>
              <input v-model="currentCategory.slug" type="text" required class="mt-1 input-field w-full" />
            </div>
            <div class="flex justify-end gap-3 mt-6">
              <button type="button" @click="showModal = false" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
              <button type="submit" class="px-4 py-2 text-sm font-medium text-white bg-primary hover:bg-red-700 rounded-md">Save</button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div v-if="showDeleteModal" class="fixed inset-0 z-50 overflow-y-auto">
      <div class="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:p-0">
        <div class="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" @click="showDeleteModal = false"></div>
        <div class="relative inline-block w-full max-w-md p-6 overflow-hidden text-start align-middle transition-all transform bg-white dark:bg-dark shadow-xl rounded-2xl">
          <div class="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 rounded-full mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h3 class="text-lg font-medium text-center text-gray-900 dark:text-gray-100 mb-2">Delete Category</h3>
          <p class="text-sm text-center text-gray-500 mb-6">
            Are you sure you want to delete "{{ categoryToDelete?.name }}"? 
            <span v-if="productsLinkedCount > 0" class="block mt-2 font-bold text-red-500">
              Warning: There are {{ productsLinkedCount }} products linked to this category. They will become uncategorized.
            </span>
          </p>
          <div class="flex justify-center gap-3">
            <button type="button" @click="showDeleteModal = false" class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md">Cancel</button>
            <button type="button" @click="deleteCategory" :disabled="deleteLoading" class="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md disabled:opacity-50">
              {{ deleteLoading ? 'Deleting...' : 'Delete' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
