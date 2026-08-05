<script setup>
import { ref, watch, onMounted } from 'vue'
import ProductCard from '@/components/ProductCard.vue'
import { useCartStore } from '@/stores/cart'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase'

const { t } = useI18n()
const cartStore = useCartStore()

// Filters
const searchQuery = ref('')
const selectedCategory = ref('')
const selectedMake = ref('')
const sortBy = ref('name')

const categories = ['All', 'exterior', 'interior', 'lighting', 'performance', 'wheels', 'audio']
const makes = ['All', 'Universal', 'Toyota', 'Honda', 'Ford', 'BMW', 'Mercedes']

const products = ref([])
const loading = ref(false)

const fetchProducts = async () => {
  loading.value = true
  try {
    let query = supabase
      .from('products')
      .select('*, categories(slug), product_images(url)')
      .eq('is_active', true)

    if (searchQuery.value) {
      query = query.ilike('name', `%${searchQuery.value}%`)
    }

    if (selectedCategory.value && selectedCategory.value !== 'All') {
      // Need to filter by category slug. Since categories is a joined table, we use inner join filtering syntax in Supabase:
      query = query.eq('categories.slug', selectedCategory.value)
    }

    if (selectedMake.value && selectedMake.value !== 'All') {
      query = query.eq('make', selectedMake.value)
    }

    // Sort
    if (sortBy.value === 'price-low') {
      query = query.order('price', { ascending: true })
    } else if (sortBy.value === 'price-high') {
      query = query.order('price', { ascending: false })
    } else if (sortBy.value === 'rating') {
      query = query.order('rating', { ascending: false })
    } else {
      query = query.order('name', { ascending: true })
    }

    const { data, error } = await query

    if (error) throw error

    // Map data to match component expectations
    products.value = data
      .filter(p => p.categories !== null) // Ensure inner join works correctly for category filter
      .map(p => ({
        ...p,
        category: p.categories?.slug || 'uncategorized',
        image: p.product_images?.[0]?.url || ''
      }))
      
  } catch (err) {
    console.error('Error fetching products:', err)
  } finally {
    loading.value = false
  }
}

watch([searchQuery, selectedCategory, selectedMake, sortBy], () => {
  fetchProducts()
}, { deep: true })

onMounted(() => {
  fetchProducts()
})

const resetFilters = () => {
  searchQuery.value = ''
  selectedCategory.value = ''
  selectedMake.value = ''
  sortBy.value = 'name'
}
</script>

<template>
  <div class="shop-view py-12 bg-white dark:bg-dark min-h-screen">
    <div class="container mx-auto px-4">
      <!-- Header -->
      <div class="mb-12 text-center">
        <h1 class="text-5xl md:text-6xl font-heading font-bold text-gray-900 dark:text-gray-100 mb-4">
          {{ t('shop.title') }} <span class="text-primary">{{ t('shop.accessories') }}</span>
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-400">{{ t('shop.subtitle') }}</p>
      </div>

      <!-- Filters Bar -->
      <div class="bg-gray-50 dark:bg-dark-lighter border border-gray-200 dark:border-secondary-800 rounded-lg p-6 mb-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <!-- Search -->
          <div class="lg:col-span-2">
            <label class="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{{ t('shop.search')
              }}</label>
            <input v-model.lazy="searchQuery" @keyup.enter="fetchProducts" type="text" :placeholder="t('shop.searchPlaceholder')" class="input-field" />
          </div>

          <!-- Category Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{{ t('shop.category')
              }}</label>
            <select v-model="selectedCategory" class="input-field capitalize">
              <option v-for="cat in categories" :key="cat" :value="cat === 'All' ? '' : cat">
                {{ cat === 'All' ? t('shop.all') : cat }}
              </option>
            </select>
          </div>

          <!-- Make Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{{ t('shop.make') }}</label>
            <select v-model="selectedMake" class="input-field">
              <option v-for="make in makes" :key="make" :value="make === 'All' ? '' : make">
                {{ make === 'All' ? t('shop.all') : make }}
              </option>
            </select>
          </div>

          <!-- Sort Filter -->
          <div>
            <label class="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">{{ t('shop.sortBy')
              }}</label>
            <select v-model="sortBy" class="input-field">
              <option value="name">Name</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="rating">Rating</option>
            </select>
          </div>
        </div>

        <!-- Reset Button -->
        <div class="mt-4 flex justify-end">
          <button @click="resetFilters"
            class="text-sm text-gray-500 dark:text-gray-400 hover:text-primary transition-colors duration-300">
            {{ t('shop.resetFilters') }}
          </button>
        </div>
      </div>

      <!-- Results Count -->
      <div class="mb-6 text-gray-600 dark:text-gray-400" v-if="!loading">
        {{ t('shop.showing') }} <span class="text-gray-900 dark:text-gray-100 font-semibold">{{ products.length
          }}</span> {{ t('shop.products') }}
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-20">
        <span class="animate-spin text-4xl inline-block">⏳</span>
      </div>
      
      <!-- Products Grid -->
      <div v-else-if="products.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <ProductCard v-for="product in products" :key="product.id" :product="product" />
      </div>

      <!-- No Results -->
      <div v-else class="text-center py-20">
        <div class="text-6xl mb-4">😔</div>
        <h3 class="text-2xl font-heading font-semibold text-gray-900 dark:text-gray-100 mb-2">{{ t('shop.noResults') }}
        </h3>
        <p class="text-gray-600 dark:text-gray-400 mb-6">{{ t('shop.noResultsDesc') }}</p>
        <button @click="resetFilters" class="btn-primary">
          {{ t('shop.resetFilters') }}
        </button>
      </div>
    </div>
  </div>
</template>
