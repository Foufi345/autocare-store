<script setup>
defineProps({
  size: {
    type: String,
    default: 'md', // sm, md, lg
  }
})
</script>

<template>
  <div 
    class="inline-flex items-center justify-center bg-primary/10 text-primary shadow-glow-sm rounded-xl transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/20"
    :class="{
      'p-2': size === 'sm',
      'p-4': size === 'md',
      'p-5': size === 'lg'
    }"
  >
    <div :class="{
      'w-5 h-5': size === 'sm',
      'w-8 h-8': size === 'md',
      'w-10 h-10': size === 'lg'
    }">
      <slot></slot>
    </div>
  </div>
</template>
