<script setup>
import { RouterView } from 'vue-router'
import NavBar from '@/components/NavBar.vue'
import Footer from '@/components/Footer.vue'
import LocationMap from '@/components/LocationMap.vue'
</script>

<template>
  <div class="public-layout min-h-screen bg-dark flex flex-col">
    <NavBar />
    <main class="flex-1" :class="{ 'pt-[80px]': $route.name !== 'home' }">
      <slot>
        <RouterView />
      </slot>
    </main>
    <LocationMap />
    <Footer />
  </div>
</template>
