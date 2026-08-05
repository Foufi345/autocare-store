import { useMediaQuery } from '@vueuse/core'

/**
 * Reusable animation foundation using @vueuse/motion
 * Respects 'prefers-reduced-motion: reduce'
 */

// Singleton to detect reduced motion globally
let _isReducedMotion = null

export function usePrefersReducedMotion() {
  if (!_isReducedMotion) {
    _isReducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  }
  return _isReducedMotion
}

export function useScrollReveal(options = {}) {
  const isReducedMotion = usePrefersReducedMotion()

  const {
    defaultDelay = 0,
    defaultDuration = 600,
  } = options

  const getVariants = (type = 'fade-up', customDelay = defaultDelay) => {
    // If user prefers reduced motion, return static visible variants
    if (isReducedMotion.value) {
      return {
        initial: { opacity: 1, y: 0, x: 0 },
        visibleOnce: { opacity: 1, y: 0, x: 0 }
      }
    }

    const transition = {
      type: 'keyframes',
      ease: [0.16, 1, 0.3, 1], // matches --ease-out-smooth
      duration: defaultDuration,
      delay: customDelay
    }

    switch (type) {
      case 'fade-up':
        return {
          initial: { opacity: 0, y: 40 },
          visibleOnce: { opacity: 1, y: 0, transition }
        }
      case 'fade-in':
        return {
          initial: { opacity: 0 },
          visibleOnce: { opacity: 1, transition }
        }
      case 'slide-in-left': {
        const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
        return {
          initial: { opacity: 0, x: isRtl ? 40 : -40 },
          visibleOnce: { opacity: 1, x: 0, transition }
        }
      }
      case 'slide-in-right': {
        const isRtl = typeof document !== 'undefined' && document.documentElement.dir === 'rtl'
        return {
          initial: { opacity: 0, x: isRtl ? -40 : 40 },
          visibleOnce: { opacity: 1, x: 0, transition }
        }
      }
      default:
        return {
          initial: { opacity: 0 },
          visibleOnce: { opacity: 1, transition }
        }
    }
  }

  const getStaggerVariants = (type = 'fade-up', index = 0, staggerDelay = 100) => {
    return getVariants(type, defaultDelay + (index * staggerDelay))
  }

  return {
    isReducedMotion,
    getVariants,
    getStaggerVariants
  }
}
