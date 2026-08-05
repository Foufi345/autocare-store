<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="bg-white dark:bg-dark-lighter rounded-lg shadow p-6">
    <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-4 capitalize">
      {{ route.name?.replace('-', ' ') }} Management
    </h1>
    <p class="text-gray-600 dark:text-gray-400">
      This is a placeholder for the {{ route.path }} route.
    </p>
  </div>
</template>
