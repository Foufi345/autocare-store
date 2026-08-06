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
      image: data.product_images?.[0]?.url || '',
      image_alt: data.product_images?.[0]?.alt_text || '',
      features: [] // Currently not in schema, placeholder
    }
  }

  const getProductBySlug = async (slug) => {
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(slug), product_images(url)')
      .eq('slug', slug)
      .single()

    if (error) {
      console.error('Error fetching product by slug:', error)
      return null
    }

    if (!data) return null

    return {
      ...data,
      category: data.categories?.slug || 'uncategorized',
      image: data.product_images?.[0]?.url || '',
      image_alt: data.product_images?.[0]?.alt_text || '',
      features: []
    }
  }

  const getRelatedProducts = async (categoryId, excludeProductId, limit = 4) => {
    if (!categoryId) return []
    
    const { data, error } = await supabase
      .from('products')
      .select('*, categories(slug), product_images(url, alt_text)')
      .eq('category_id', categoryId)
      .neq('id', excludeProductId)
      .eq('is_active', true)
      .limit(limit)

    if (error) {
      console.error('Error fetching related products:', error)
      return []
    }

    return data.map(p => ({
      ...p,
      category: p.categories?.slug || 'uncategorized',
      image: p.product_images?.[0]?.url || '',
      image_alt: p.product_images?.[0]?.alt_text || '',
      features: []
    }))
  }

  return { getProductById, getProductBySlug, getRelatedProducts }
})
