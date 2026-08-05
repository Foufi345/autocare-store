<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const containerRef = ref(null)
const mouseX = ref(-1000)
const mouseY = ref(-1000)
let ticking = false
const isTouch = ref(false)

const handleMouseMove = (e) => {
  if (isTouch.value) return
  
  if (!ticking && containerRef.value) {
    window.requestAnimationFrame(() => {
      const rect = containerRef.value.getBoundingClientRect()
      mouseX.value = e.clientX - rect.left
      mouseY.value = e.clientY - rect.top
      ticking = false
    })
    ticking = true
  }
}

onMounted(() => {
  isTouch.value = window.matchMedia('(hover: none)').matches
  if (!isTouch.value) {
    window.addEventListener('mousemove', handleMouseMove)
  }
})

onUnmounted(() => {
  if (!isTouch.value) {
    window.removeEventListener('mousemove', handleMouseMove)
  }
})
</script>

<template>
  <div 
    ref="containerRef"
    class="absolute inset-0 overflow-hidden z-0 bg-gray-50 dark:bg-[radial-gradient(ellipse_at_center,_#1A1C21_0%,_#0A0B0D_100%)] pointer-events-none"
    :style="{
      '--mouse-x': `${mouseX}px`,
      '--mouse-y': `${mouseY}px`
    }"
  >
    <!-- Base Layer -->
    <div class="absolute inset-0">
      <div class="absolute bg-grid text-gray-300 dark:text-gray-800 opacity-50 dark:opacity-40 animate-ambient-drift"></div>
    </div>
    
    <!-- Hot Layer -->
    <div 
      class="absolute inset-0 transition-opacity duration-500"
      :class="isTouch ? 'opacity-0' : 'opacity-100'"
      style="mask-image: radial-gradient(circle 400px at var(--mouse-x) var(--mouse-y), black 0%, transparent 100%); -webkit-mask-image: radial-gradient(circle 400px at var(--mouse-x) var(--mouse-y), black 0%, transparent 100%);"
    >
      <div class="absolute bg-grid text-primary animate-ambient-drift"></div>
    </div>

    <!-- Ambient Touch Fallback Hot Layer (gentle glow for mobile) -->
    <div 
      v-if="isTouch"
      class="absolute inset-0 opacity-30"
      style="mask-image: radial-gradient(circle at 50% 50%, black 0%, transparent 80%); -webkit-mask-image: radial-gradient(circle at 50% 50%, black 0%, transparent 80%);"
    >
      <div class="absolute bg-grid text-primary animate-ambient-drift"></div>
    </div>
  </div>
</template>

<style scoped>
.bg-grid {
  /* 40px grid spacing */
  background-image: 
    repeating-linear-gradient(45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 40px),
    repeating-linear-gradient(-45deg, currentColor 0, currentColor 1px, transparent 1px, transparent 40px);
  /* Make the background slightly larger than container so the ambient drift doesn't clip */
  width: calc(100% + 120px);
  height: calc(100% + 120px);
  left: -60px;
  top: -60px;
}

@keyframes ambient-drift {
  0% {
    transform: translate(0, 0);
  }
  100% {
    /* 56.5685px is the horizontal/vertical distance to complete one cycle of a 40px 45-deg grid (40 / cos(45deg)) */
    transform: translate(56.5685px, 56.5685px);
  }
}

.animate-ambient-drift {
  animation: ambient-drift 40s linear infinite;
}

@media (prefers-reduced-motion: reduce) {
  .animate-ambient-drift {
    animation: none;
  }
}
</style>
