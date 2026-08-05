import { defineStore } from 'pinia'
import { supabase } from '@/lib/supabase'

export const useProductStore = defineStore('products', () => {
  const getProductById = async (id) => {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(slug), product_images(url)')
      .eq('id', id)
      .single()

    if (error) {
      console.error('Error fetching product by id:', error)
      return null
    }

    if (!data) return null

    return {
      ...data,
      category: data.categories?.slug || 'uncategorized',
      image: data.product_images?.[0]?.url || '', // Fallback image if none
      features: [] // Currently not in schema, placeholder
    }
  }

  return { getProductById }
})
