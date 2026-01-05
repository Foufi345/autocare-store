import { defineStore } from 'pinia'
import { ref, watch } from 'vue'

export const useThemeStore = defineStore('theme', () => {
      // Initialize from localStorage or default to dark
      const isDark = ref(localStorage.getItem('theme') === 'light' ? false : true)

      // Watch for changes and update localStorage + html class
      watch(isDark, (newValue) => {
            localStorage.setItem('theme', newValue ? 'dark' : 'light')
            updateThemeClass(newValue)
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
