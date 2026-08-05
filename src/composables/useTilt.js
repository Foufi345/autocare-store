import { computed } from 'vue'
import { useMouseInElement } from '@vueuse/core'
import { usePrefersReducedMotion } from '@/composables/useScrollReveal'

export function useTilt(targetRef, options = {}) {
  const { maxTilt = 10 } = options
  const isReducedMotion = usePrefersReducedMotion()
  
  const { elementX, elementY, elementWidth, elementHeight, isOutside } = useMouseInElement(targetRef)

  const isHovered = computed(() => !isOutside.value)

  const tiltStyle = computed(() => {
    // Safe check for window to support SSR if needed, though this is client-side only
    const isTouch = typeof window !== 'undefined' ? window.matchMedia('(hover: none) and (pointer: coarse)').matches : false
    
    if (isReducedMotion.value || isOutside.value || isTouch || !elementWidth.value) {
      return {
        '--rotate-x': '0deg',
        '--rotate-y': '0deg',
        '--mouse-x': '50%',
        '--mouse-y': '50%',
        'transition': 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)'
      }
    }

    // Calculate rotation (-1 to 1) relative to center
    const normalizedX = (elementX.value / elementWidth.value) * 2 - 1
    const normalizedY = (elementY.value / elementHeight.value) * 2 - 1

    // Reverse Y so mouse up tilts element up
    const rotateX = normalizedY * maxTilt * -1
    const rotateY = normalizedX * maxTilt

    return {
      '--rotate-x': `${rotateX}deg`,
      '--rotate-y': `${rotateY}deg`,
      '--mouse-x': `${elementX.value}px`,
      '--mouse-y': `${elementY.value}px`,
      'transition': 'transform 0.1s ease-out'
    }
  })

  return {
    tiltStyle,
    isHovered
  }
}
