<script setup>
import { ref } from 'vue'
import { useTilt } from '@/composables/useTilt'
import IconBadge from '@/components/IconBadge.vue'

const props = defineProps({
  feature: {
    type: Object,
    required: true
  },
  index: {
    type: Number,
    required: true
  }
})

const cardRef = ref(null)
const { tiltStyle, isHovered } = useTilt(cardRef, { maxTilt: 12 })
</script>

<template>
  <div 
    ref="cardRef"
    class="relative group isolate rounded-2xl cursor-pointer"
    :style="tiltStyle"
    v-motion
    :initial="{ opacity: 0, y: 30 }"
    :enter="{ opacity: 1, y: 0, transition: { delay: index * 100, duration: 600, ease: [0.25, 1, 0.5, 1] } }"
  >
    <!-- Glow behind the card that tracks the mouse -->
    <div 
      class="absolute inset-0 z-0 transition-opacity duration-300 rounded-2xl pointer-events-none"
      :class="isHovered ? 'opacity-100' : 'opacity-0'"
      style="background: radial-gradient(600px circle at var(--mouse-x) var(--mouse-y), rgba(255, 184, 0, 0.15), transparent 40%);"
    ></div>

    <!-- Thin glowing border tracking mouse -->
    <div 
      class="absolute -inset-[1px] z-0 rounded-2xl pointer-events-none transition-opacity duration-300"
      :class="isHovered ? 'opacity-100' : 'opacity-0'"
      style="background: radial-gradient(300px circle at var(--mouse-x) var(--mouse-y), rgba(255, 184, 0, 0.8), transparent 40%);"
    ></div>

    <!-- Main Glassmorphism Card Content -->
    <div class="relative z-10 h-full p-8 rounded-2xl bg-white/80 dark:bg-dark-light/60 backdrop-blur-md border border-gray-200/50 dark:border-white/10 flex flex-col items-center text-center shadow-lg transition-colors duration-300">
      
      <!-- Icon Container using IconBadge -->
      <div class="mb-6">
        <IconBadge size="lg">
          <span v-html="feature.icon" class="w-full h-full fill-current"></span>
        </IconBadge>
      </div>
      
      <h3 class="text-xl font-heading font-semibold text-gray-900 dark:text-white mb-3 group-hover:text-primary transition-colors duration-300">
        {{ feature.title }}
      </h3>
      
      <p class="text-gray-600 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-300 transition-colors duration-300">
        {{ feature.description }}
      </p>
    </div>
  </div>
</template>
