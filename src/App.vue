<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import PublicLayout from '@/layouts/PublicLayout.vue'
import AdminLayout from '@/layouts/AdminLayout.vue'
import FloatingWhatsApp from '@/components/FloatingWhatsApp.vue'

const route = useRoute()
const layout = computed(() => {
  return route.meta.layout === 'admin' ? AdminLayout : PublicLayout
})
</script>

<template>
  <component :is="layout">
    <RouterView v-slot="{ Component }">
      <Suspense>
        <component :is="Component" />
        <template #fallback>
          <div class="flex items-center justify-center min-h-screen text-4xl">⏳</div>
        </template>
      </Suspense>
    </RouterView>
  </component>
  <FloatingWhatsApp v-if="route.meta.layout !== 'admin'" />
</template>

<style>
/* Global styles can stay here if needed */
</style>
