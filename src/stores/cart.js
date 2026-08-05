import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCartStore = defineStore('cart', () => {
      // State
      const items = ref([])

      // Getters
      const itemCount = computed(() => {
            return items.value.reduce((total, item) => total + item.quantity, 0)
      })

      const totalPrice = computed(() => {
            return items.value.reduce((total, item) => total + (item.price * item.quantity), 0)
      })

      // Actions
      function addToCart(product) {
            const existingItem = items.value.find(item => item.id === product.id)
            const currentStock = product.stock_quantity || 0

            if (existingItem) {
                  if (existingItem.quantity < currentStock) {
                        existingItem.quantity++
                  } else {
                        console.warn('Cannot add more of this item, stock limit reached')
                  }
            } else {
                  if (currentStock > 0) {
                        items.value.push({
                              ...product,
                              quantity: 1
                        })
                  } else {
                        console.warn('Item is out of stock')
                  }
            }
      }

      function removeFromCart(productId) {
            const index = items.value.findIndex(item => item.id === productId)
            if (index > -1) {
                  items.value.splice(index, 1)
            }
      }

      function updateQuantity(productId, quantity) {
            const item = items.value.find(item => item.id === productId)
            if (item) {
                  const newQuantity = Math.max(0, quantity)
                  const currentStock = item.stock_quantity || 0
                  
                  if (newQuantity <= currentStock) {
                        item.quantity = newQuantity
                  } else {
                        item.quantity = currentStock // Max out at stock limit
                  }
                  
                  if (item.quantity === 0) {
                        removeFromCart(productId)
                  }
            }
      }

      function clearCart() {
            items.value = []
      }

      return {
            items,
            itemCount,
            totalPrice,
            addToCart,
            removeFromCart,
            updateQuantity,
            clearCart
      }
})
