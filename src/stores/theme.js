import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
      // Initialize from localStorage or default to dark
      const isClient = typeof window !== 'undefined'
      const isDark = ref(isClient ? (localStorage.getItem('theme') === 'light' ? false : true) : true)

      // Watch for changes and update localStorage + html class
      watch(isDark, (newValue) => {
            if (isClient) {
                  localStorage.setItem('theme', newValue ? 'dark' : 'light')
            }
            if (isClient && document) {
                  updateThemeClass(newValue)
            }
      }, { immediate: true })

      function updateThemeClass(dark) {
            if (dark) {
                  document.documentElement.classList.add('dark')
            } else {
                  document.documentElement.classList.remove('dark')
            }
      }

      function toggleTheme() {
            isDark.value = !isDark.value
      }

      return {
            isDark,
            toggleTheme
      }
})
