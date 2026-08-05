<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { deleteImage } from '@/lib/cloudinary'
import { getLocalized } from '@/utils/localize'

const router = useRouter()

const products = ref([])
const categories = ref([])
const loading = ref(true)

// Filters
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedStatus = ref('')
const sortBy = ref('created_at')
const sortOrder = ref('desc')

// Pagination
const page = ref(1)
const pageSize = 10
const totalProducts = ref(0)

const fetchCategories = async () => {
  const { data } = await supabase.from('categories').select('id, name')
  if (data) categories.value = data
}

const fetchProducts = async () => {
  loading.value = true
  try {
    let query = supabase
      .from('products')
      .select('*, categories(name), product_images(url)', { count: 'exact' })

    if (searchQuery.value) {
      query = query.or(`name.ilike.%${searchQuery.value}%,sku.ilike.%${searchQuery.value}%`)
    }
    if (selectedCategory.value) {
      query = query.eq('category_id', selectedCategory.value)
    }
    if (selectedStatus.value !== '') {
      query = query.eq('is_active', selectedStatus.value === 'active')
    }

    query = query.order(sortBy.value, { ascending: sortOrder.value === 'asc' })
    
    // Range for pagination (0-indexed)
    const from = (page.value - 1) * pageSize
    const to = from + pageSize - 1
    query = query.range(from, to)

    const { data, count, error } = await query
    
    if (error) throw error
    products.value = data
    totalProducts.value = count
  } catch (error) {
    console.error('Error fetching products:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchCategories()
  fetchProducts()
})

watch([searchQuery, selectedCategory, selectedStatus, sortBy, sortOrder], () => {
  page.value = 1 // Reset to first page on filter change
  fetchProducts()
})

const toggleStatus = async (product, field) => {
  const newValue = !product[field]
  try {
    const { error } = await supabase
      .from('products')
      .update({ [field]: newValue })
      .eq('id', product.id)
    if (error) throw error
    product[field] = newValue
  } catch (error) {
    console.error(`Error updating ${field}:`, error)
    alert(`Failed to update ${field}`)
  }
}

const confirmDelete = async (product) => {
  if (!confirm(`Are you sure you want to delete ${getLocalized(product.name)}? This will permanently remove its images as well.`)) {
    return
  }
  
  try {
    // 1. Fetch images to delete from Cloudinary
    const { data: images } = await supabase
      .from('product_images')
      .select('url, public_id')
      .eq('product_id', product.id)
      
    // 2. Delete product (cascade deletes DB product_images)
    const { error: dbError } = await supabase
      .from('products')
      .delete()
      .eq('id', product.id)
      
    if (dbError) throw dbError

    // 3. Delete from Cloudinary
    if (images && images.length > 0) {
      for (const img of images) {
        if (img.public_id) {
          try {
            await deleteImage(img.public_id)
          } catch (err) {
            console.error('Failed to delete from Cloudinary:', err)
          }
        }
      }
    }

    fetchProducts()
  } catch (error) {
    console.error('Error deleting product:', error)
    alert('Failed to delete product.')
  }
}
</script>

<template>
  <div>
    <!-- Header -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">Products</h1>
      <button @click="router.push('/admin/products/new')" class="btn-primary text-sm px-4 py-2 flex items-center">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 me-2" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd" />
        </svg>
        Add Product
      </button>
    </div>

    <!-- Filters -->
    <div class="bg-white dark:bg-dark-lighter p-4 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 mb-6 flex flex-col md:flex-row gap-4">
      <input v-model.lazy="searchQuery" @keyup.enter="fetchProducts" type="text" placeholder="Search name or SKU..." class="input-field md:w-64" />
      
      <select v-model="selectedCategory" class="input-field md:w-48">
        <option value="">All Categories</option>
        <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
      </select>
      
      <select v-model="selectedStatus" class="input-field md:w-48">
        <option value="">All Statuses</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>

      <div class="flex-1"></div>

      <div class="flex gap-2">
        <select v-model="sortBy" class="input-field w-32">
          <option value="created_at">Date Added</option>
          <option value="name">Name</option>
          <option value="price">Price</option>
          <option value="stock_quantity">Stock</option>
        </select>
        <button @click="sortOrder = sortOrder === 'asc' ? 'desc' : 'asc'" class="p-2 border border-gray-300 dark:border-secondary-700 rounded-md bg-white dark:bg-dark">
          {{ sortOrder === 'asc' ? '↑' : '↓' }}
        </button>
      </div>
    </div>

    <!-- Data Table -->
    <div class="bg-white dark:bg-dark-lighter rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800 overflow-hidden">
      <div class="overflow-x-auto">
        <table class="w-full text-start border-collapse">
          <thead>
            <tr class="bg-gray-50 dark:bg-secondary-800 border-b border-gray-200 dark:border-secondary-700">
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Product</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Category</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Price</th>
              <th class="px-6 py-3 text-sm font-semibold text-gray-600 dark:text-gray-400">Stock</th>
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
            <tr v-else-if="products.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">No products found.</td>
            </tr>
            <tr v-for="product in products" :key="product.id" class="hover:bg-gray-50 dark:hover:bg-secondary-800/50">
              <td class="px-6 py-4">
                <div class="flex items-center">
                  <div class="h-10 w-10 flex-shrink-0 bg-gray-100 dark:bg-dark rounded-md overflow-hidden me-3">
                    <img v-if="product.product_images?.length" :src="product.product_images[0].url" class="h-full w-full object-cover" />
                    <div v-else class="h-full w-full flex items-center justify-center text-gray-400">📦</div>
                  </div>
                  <div>
                    <div class="text-sm font-medium text-gray-900 dark:text-gray-100">{{ getLocalized(product.name) }}</div>
                    <div class="text-xs text-gray-500">SKU: {{ product.sku || 'N/A' }}</div>
                  </div>
                </div>
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {{ product.categories?.name || 'Uncategorized' }}
              </td>
              <td class="px-6 py-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                <span dir="ltr">{{ product.price }} DA</span>
              </td>
              <td class="px-6 py-4">
                <span :class="{'text-red-600 font-bold': product.stock_quantity === 0, 'text-yellow-600': product.stock_quantity > 0 && product.stock_quantity < 5, 'text-green-600': product.stock_quantity >= 5}" class="text-sm">
                  {{ product.stock_quantity }}
                </span>
              </td>
              <td class="px-6 py-4">
                <div class="flex flex-col gap-2">
                  <button @click="toggleStatus(product, 'is_active')" :class="product.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'" class="px-2 py-1 text-xs font-semibold rounded-full w-20 text-center transition-colors">
                    {{ product.is_active ? 'Active' : 'Inactive' }}
                  </button>
                  <button @click="toggleStatus(product, 'is_featured')" :class="product.is_featured ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'" class="px-2 py-1 text-xs font-semibold rounded-full w-20 text-center transition-colors">
                    {{ product.is_featured ? 'Featured' : 'Standard' }}
                  </button>
                </div>
              </td>
              <td class="px-6 py-4 text-end text-sm font-medium">
                <button @click="router.push(`/admin/products/${product.id}/edit`)" class="text-primary hover:text-red-700 me-3">Edit</button>
                <button @click="confirmDelete(product)" class="text-red-600 hover:text-red-900">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      
      <!-- Pagination -->
      <div v-if="totalProducts > pageSize" class="bg-white dark:bg-dark-lighter px-4 py-3 border-t border-gray-200 dark:border-secondary-800 flex items-center justify-between sm:px-6">
        <div class="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p class="text-sm text-gray-700 dark:text-gray-300">
              Showing <span class="font-medium">{{ (page - 1) * pageSize + 1 }}</span> to <span class="font-medium">{{ Math.min(page * pageSize, totalProducts) }}</span> of <span class="font-medium">{{ totalProducts }}</span> results
            </p>
          </div>
          <div>
            <nav class="relative z-0 inline-flex rounded-md shadow-sm -space-x-px rtl:space-x-reverse" aria-label="Pagination">
              <button @click="page--" :disabled="page === 1" class="relative inline-flex items-center px-2 py-2 rounded-s-md border border-gray-300 dark:border-secondary-700 bg-white dark:bg-dark text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                Previous
              </button>
              <button @click="page++" :disabled="page * pageSize >= totalProducts" class="relative inline-flex items-center px-2 py-2 rounded-e-md border border-gray-300 dark:border-secondary-700 bg-white dark:bg-dark text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
                Next
              </button>
            </nav>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
