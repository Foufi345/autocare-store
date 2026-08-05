import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const isMobileMenuOpen = ref(false)
  const isCartDrawerOpen = ref(false)

  function toggleMobileMenu() {
    isMobileMenuOpen.value = !isMobileMenuOpen.value
  }

  function toggleCartDrawer() {
    isCartDrawerOpen.value = !isCartDrawerOpen.value
  }

  return {
    isMobileMenuOpen,
    isCartDrawerOpen,
    toggleMobileMenu,
    toggleCartDrawer
  }
})
