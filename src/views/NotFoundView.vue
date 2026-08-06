<template>
  <div class="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
    <h1 class="text-6xl font-bold text-gray-900 dark:text-white mb-4">404</h1>
    <h2 class="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-6">Page Not Found</h2>
    <p class="text-gray-500 dark:text-gray-400 mb-8 max-w-md">
      Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
    </p>
    <router-link 
      to="/" 
      class="px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium"
    >
      Return to Home
    </router-link>
  </div>
</template>

<script setup>
import { useHead } from '@unhead/vue'

useHead({
  title: 'Page Not Found - Yacine Lubrifiants',
  meta: [
    { name: 'description', content: 'The page you are looking for does not exist.' }
  ]
})
</script>
