<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { uploadImage, deleteImage } from '@/lib/cloudinary'

const route = useRoute()
const router = useRouter()

const isEdit = computed(() => route.path.includes('/edit'))
const productId = route.params.id

const loading = ref(false)
const fetching = ref(isEdit.value)
const categories = ref([])

const currentLang = ref('en')
const languages = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'ar', label: 'العربية' }
]

const form = ref({
  name: { en: '', fr: '', ar: '' },
  slug: '',
  category_id: '',
  description: { en: '', fr: '', ar: '' },
  price: 0,
  compare_at_price: null,
  sku: '',
  make: '',
  model: '',
  year_from: null,
  year_to: null,
  stock_quantity: 0,
  is_featured: false,
  is_active: true
})

// Image Management
const images = ref([]) // Array of { id, url, position, file (optional if new), isDeleted (optional) }
const fileInput = ref(null)

const generateSlug = (name) => {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
}

const handleNameInput = () => {
  if (!isEdit.value && currentLang.value === 'en') {
    form.value.slug = generateSlug(form.value.name.en)
  }
}

const fetchCategories = async () => {
  const { data } = await supabase.from('categories').select('id, name')
  if (data) categories.value = data
}

const fetchProduct = async () => {
  try {
    const { data: product, error } = await supabase
      .from('products')
      .select('*, product_images(*)')
      .eq('id', productId)
      .single()
      
    if (error) throw error
    
    // Populate form
    Object.keys(form.value).forEach(key => {
      if (product[key] !== undefined) {
        if (key === 'name' || key === 'description') {
          try {
            const parsed = JSON.parse(product[key])
            if (typeof parsed === 'object' && (parsed.en !== undefined || parsed.fr !== undefined || parsed.ar !== undefined)) {
              form.value[key] = { en: parsed.en || '', fr: parsed.fr || '', ar: parsed.ar || '' }
            } else {
              form.value[key] = { en: product[key] || '', fr: '', ar: '' }
            }
          } catch(e) {
            form.value[key] = { en: product[key] || '', fr: '', ar: '' }
          }
        } else {
          form.value[key] = product[key]
        }
      }
    })
    
    // Populate images
    if (product.product_images) {
      images.value = product.product_images
        .sort((a, b) => a.position - b.position)
        .map(img => ({ ...img, alt_text: img.alt_text || '' }))
    }
  } catch (error) {
    console.error('Error fetching product:', error)
    alert('Failed to load product.')
    router.push('/admin/products')
  } finally {
    fetching.value = false
  }
}

onMounted(() => {
  fetchCategories()
  if (isEdit.value) {
    fetchProduct()
  }
})

// Image Handlers
const handleFileSelect = (event) => {
  const files = Array.from(event.target.files)
  addFilesToImages(files)
}

const handleDrop = (event) => {
  const files = Array.from(event.dataTransfer.files).filter(f => f.type.startsWith('image/'))
  addFilesToImages(files)
}

const addFilesToImages = (files) => {
  files.forEach(file => {
    const url = URL.createObjectURL(file)
    images.value.push({
      id: `temp_${Date.now()}_${Math.random()}`,
      url,
      file,
      position: images.value.length,
      progress: 0,
      alt_text: ''
    })
  })
}

const removeImage = (index) => {
  const img = images.value[index]
  if (img.file) {
    // Just remove from array if it hasn't been uploaded yet
    images.value.splice(index, 1)
  } else {
    // Mark as deleted for existing images
    img.isDeleted = true
  }
  // Re-calc positions
  let pos = 0
  images.value.forEach(i => {
    if (!i.isDeleted) {
      i.position = pos++
    }
  })
}

let draggedImgIndex = null
const dragImgStart = (index) => { draggedImgIndex = index }
const dropImg = (index) => {
  if (draggedImgIndex === null || draggedImgIndex === index) return
  const itemToMove = images.value.splice(draggedImgIndex, 1)[0]
  images.value.splice(index, 0, itemToMove)
  
  // Re-calc positions
  let pos = 0
  images.value.forEach(i => {
    if (!i.isDeleted) i.position = pos++
  })
  draggedImgIndex = null
}

const makePrimary = (index) => {
  if (index === 0) return
  const itemToMove = images.value.splice(index, 1)[0]
  images.value.unshift(itemToMove)
  
  let pos = 0
  images.value.forEach(i => {
    if (!i.isDeleted) i.position = pos++
  })
}

const uploadImages = async (prodId) => {
  const finalImages = []
  
  for (const img of images.value) {
    if (img.isDeleted) {
      // If it exists in DB, delete it from Cloudinary and DB
      if (!img.id.startsWith('temp_')) {
        if (img.public_id) {
          try {
            await deleteImage(img.public_id)
          } catch (err) {
            console.error('Failed to delete from Cloudinary:', err)
          }
        }
        await supabase.from('product_images').delete().eq('id', img.id)
      }
      continue
    }

    if (img.file) {
      // Upload new file to Cloudinary
      const folderPath = `yacine-lubrifiants/products/${form.value.slug}`
      
      const { url, public_id } = await uploadImage(img.file, {
        folder: folderPath,
        onProgress: (percent) => {
          img.progress = percent
        }
      })
        
      finalImages.push({
        product_id: prodId,
        url: url,
        public_id: public_id,
        position: img.position,
        alt_text: img.alt_text || ''
      })
    } else {
      // Existing image, just update position if needed
      finalImages.push({
        id: img.id,
        product_id: prodId,
        url: img.url,
        public_id: img.public_id,
        position: img.position,
        alt_text: img.alt_text || ''
      })
    }
  }
  
  return finalImages
}

const submitForm = async () => {
  loading.value = true
  try {
    let savedProductId = productId
    
    // 1. Upsert Product
    const productPayload = { ...form.value }
    productPayload.name = JSON.stringify(productPayload.name)
    productPayload.description = JSON.stringify(productPayload.description)
    
    // Clean up empty optional fields
    if (!productPayload.category_id) productPayload.category_id = null
    if (!productPayload.compare_at_price) productPayload.compare_at_price = null
    if (!productPayload.year_from) productPayload.year_from = null
    if (!productPayload.year_to) productPayload.year_to = null
    if (!productPayload.sku) productPayload.sku = null

    if (isEdit.value) {
      const { error } = await supabase
        .from('products')
        .update(productPayload)
        .eq('id', productId)
      if (error) throw error
    } else {
      const { data, error } = await supabase
        .from('products')
        .insert([productPayload])
        .select('id')
        .single()
      if (error) throw error
      savedProductId = data.id
    }

    // 2. Process Images
    const dbImages = await uploadImages(savedProductId)
    if (dbImages.length > 0) {
      const { error: imgError } = await supabase
        .from('product_images')
        .upsert(dbImages)
      if (imgError) throw imgError
    }

    router.push('/admin/products')
  } catch (error) {
    console.error('Error saving product:', error)
    alert(error.message || 'Failed to save product. Ensure slug and SKU are unique.')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="fetching" class="flex justify-center items-center h-64">
    <span class="animate-spin text-4xl">⏳</span>
  </div>
  <div v-else>
    <div class="flex items-center mb-6">
      <button @click="router.back()" class="me-4 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
      </button>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">
        {{ isEdit ? 'Edit Product' : 'Add New Product' }}
      </h1>
    </div>

    <form @submit.prevent="submitForm" class="space-y-8">
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        <!-- Main Form Details -->
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
            <div class="flex justify-between items-center mb-4">
              <h2 class="text-lg font-bold">Basic Information</h2>
              <select v-model="currentLang" class="input-field text-sm py-1 px-3 w-32 bg-gray-50 dark:bg-dark border-gray-200 dark:border-secondary-700">
                <option v-for="lang in languages" :key="lang.code" :value="lang.code">{{ lang.label }}</option>
              </select>
            </div>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Name * ({{ currentLang.toUpperCase() }})</label>
                <input v-model="form.name[currentLang]" @input="handleNameInput" type="text" :required="currentLang === 'en'" :dir="currentLang === 'ar' ? 'rtl' : 'ltr'" class="mt-1 input-field w-full" />
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Slug *</label>
                  <input v-model="form.slug" type="text" required class="mt-1 input-field w-full" />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">SKU</label>
                  <input v-model="form.sku" type="text" class="mt-1 input-field w-full" />
                </div>
              </div>

              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Description ({{ currentLang.toUpperCase() }})</label>
                <textarea v-model="form.description[currentLang]" rows="4" :dir="currentLang === 'ar' ? 'rtl' : 'ltr'" class="mt-1 input-field w-full"></textarea>
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
            <h2 class="text-lg font-bold mb-4">Pricing & Inventory</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (DA) *</label>
                <input v-model="form.price" type="number" step="0.01" min="0" required class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Compare at Price</label>
                <input v-model="form.compare_at_price" type="number" step="0.01" min="0" class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Stock Quantity *</label>
                <input v-model="form.stock_quantity" type="number" min="0" required class="mt-1 input-field w-full" />
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
            <h2 class="text-lg font-bold mb-4">Vehicle Compatibility</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Make</label>
                <input v-model="form.make" type="text" class="mt-1 input-field w-full" placeholder="e.g. Toyota" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Model</label>
                <input v-model="form.model" type="text" class="mt-1 input-field w-full" placeholder="e.g. Corolla" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Year From</label>
                <input v-model="form.year_from" type="number" min="1900" max="2100" class="mt-1 input-field w-full" />
              </div>
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Year To</label>
                <input v-model="form.year_to" type="number" min="1900" max="2100" class="mt-1 input-field w-full" />
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="space-y-6">
          
          <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
            <h2 class="text-lg font-bold mb-4">Organization</h2>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Category</label>
                <select v-model="form.category_id" class="mt-1 input-field w-full">
                  <option value="">No Category</option>
                  <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
                </select>
              </div>

              <div class="flex items-center">
                <input v-model="form.is_active" type="checkbox" id="is_active" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
                <label for="is_active" class="ms-2 block text-sm text-gray-900 dark:text-gray-100">
                  Active (Visible in store)
                </label>
              </div>

              <div class="flex items-center">
                <input v-model="form.is_featured" type="checkbox" id="is_featured" class="h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded">
                <label for="is_featured" class="ms-2 block text-sm text-gray-900 dark:text-gray-100">
                  Featured Product
                </label>
              </div>
            </div>
          </div>

          <div class="bg-white dark:bg-dark-lighter p-6 rounded-lg shadow-sm border border-gray-200 dark:border-secondary-800">
            <h2 class="text-lg font-bold mb-4">Images</h2>
            
            <div 
              @dragover.prevent 
              @drop.prevent="handleDrop"
              class="border-2 border-dashed border-gray-300 dark:border-secondary-700 rounded-lg p-6 text-center hover:bg-gray-50 dark:hover:bg-secondary-800 transition-colors"
            >
              <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
              </svg>
              <div class="mt-4 flex text-sm justify-center text-gray-600 dark:text-gray-400">
                <label class="relative cursor-pointer bg-transparent rounded-md font-medium text-primary hover:text-red-700 focus-within:outline-none">
                  <span>Upload a file</span>
                  <input ref="fileInput" type="file" multiple accept="image/*" class="sr-only" @change="handleFileSelect">
                </label>
                <p class="ps-1">or drag and drop</p>
              </div>
              <p class="text-xs text-gray-500 mt-2">PNG, JPG up to 10MB</p>
            </div>

            <!-- Image Previews -->
            <div v-if="images.some(i => !i.isDeleted)" class="mt-4 grid grid-cols-2 gap-4">
              <div 
                v-for="(img, index) in images.filter(i => !i.isDeleted)" 
                :key="img.id"
                draggable="true"
                @dragstart="dragImgStart(index)"
                @dragover.prevent
                @drop="dropImg(index)"
                class="relative rounded-lg overflow-hidden border border-gray-200 dark:border-secondary-700 flex flex-col group cursor-move bg-white dark:bg-dark"
              >
                <div class="relative w-full aspect-square">
                  <img :src="img.url" class="object-cover w-full h-full" />
                  
                  <div v-if="index === 0" class="absolute top-0 start-0 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-br-lg z-10">
                    PRIMARY
                  </div>

                  <div v-if="img.file && img.progress > 0 && img.progress < 100" class="absolute bottom-0 start-0 end-0 h-1 bg-gray-200 z-10">
                    <div class="h-full bg-primary transition-all duration-300" :style="`width: ${img.progress}%`"></div>
                  </div>

                  <div class="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center gap-2 z-20">
                    <button type="button" @click.prevent="makePrimary(index)" v-if="index !== 0" class="text-white text-xs bg-gray-800/80 px-2 py-1 rounded hover:bg-gray-700">Make Primary</button>
                    <button type="button" @click.prevent="removeImage(index)" class="text-white text-xs bg-red-600/80 px-2 py-1 rounded hover:bg-red-500">Delete</button>
                  </div>
                </div>
                <div class="p-2 border-t border-gray-200 dark:border-secondary-700">
                  <input v-model="img.alt_text" type="text" placeholder="Alt Text (SEO)" class="input-field text-xs w-full py-1 px-2 mb-0" />
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div class="flex justify-end pt-6">
        <button type="button" @click="router.back()" class="bg-white dark:bg-dark-lighter py-2 px-4 border border-gray-300 dark:border-secondary-700 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-secondary-800 me-3">
          Cancel
        </button>
        <button type="submit" :disabled="loading" class="btn-primary py-2 px-8 flex items-center justify-center min-w-[120px] disabled:opacity-70">
          <span v-if="loading" class="animate-spin me-2">⏳</span>
          {{ loading ? 'Saving...' : 'Save Product' }}
        </button>
      </div>
    </form>
  </div>
</template>
