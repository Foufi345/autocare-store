<script setup>
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { usePrefersReducedMotion } from '@/composables/useScrollReveal'

// ─── Refs & state ────────────────────────────────────────────────────────────
const containerRef = ref(null)
const mouseX = ref(-9999) // Off-screen so the glow starts invisible
const mouseY = ref(-9999)
const isTouch = ref(false)
const isDark = ref(false)
const isReducedMotion = usePrefersReducedMotion()

// ─── Mouse tracking (rAF-throttled) ──────────────────────────────────────────
let ticking = false

function handleMouseMove(e) {
  if (isTouch.value || isReducedMotion.value) return
  if (ticking) return

  ticking = true
  window.requestAnimationFrame(() => {
    if (containerRef.value) {
      const rect = containerRef.value.getBoundingClientRect()
      mouseX.value = e.clientX - rect.left
      mouseY.value = e.clientY - rect.top
    }
    ticking = false
  })
}

// Reset glow when cursor leaves the hero section
function handleMouseLeave() {
  mouseX.value = -9999
  mouseY.value = -9999
}

// Watch for dark class changes on <html>
let darkObserver = null

function syncDarkMode() {
  isDark.value = document.documentElement.classList.contains('dark')
}

// ─── Lifecycle ────────────────────────────────────────────────────────────────
onMounted(() => {
  // Use pointer:fine as the canonical "has a real cursor" heuristic
  isTouch.value = !window.matchMedia('(pointer: fine)').matches

  // Sync dark mode state
  syncDarkMode()
  darkObserver = new MutationObserver(syncDarkMode)
  darkObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

  if (!isTouch.value && !isReducedMotion.value) {
    window.addEventListener('mousemove', handleMouseMove, { passive: true })
    containerRef.value?.parentElement?.addEventListener('mouseleave', handleMouseLeave)
  }
})

onUnmounted(() => {
  window.removeEventListener('mousemove', handleMouseMove)
  if (containerRef.value?.parentElement) {
    containerRef.value.parentElement.removeEventListener('mouseleave', handleMouseLeave)
  }
  darkObserver?.disconnect()
})

// ─── Computed styles ─────────────────────────────────────────────────────────
const containerStyle = computed(() => ({
  '--mouse-x': `${mouseX.value}px`,
  '--mouse-y': `${mouseY.value}px`,
  // Drive background via inline style so it wins over all CSS specificity
  background: isDark.value
    ? 'radial-gradient(ellipse at center, #1a1c21 0%, #0a0b0d 100%)'
    : '#f9fafb',
}))
</script>

<template>
  <!--
    Two-layer diagonal line-grid background:
      Layer 1 (base) — low-contrast neutral, always visible, slowly drifting
      Layer 2 (hot)  — brand gold (#FFB800), revealed near cursor via mask-image

    pointer-events: none so hero clicks/interactions are unaffected.
    Window-level mousemove listener tracks cursor even when hovering
    foreground elements (headline, buttons, etc.).
  -->
  <div
    ref="containerRef"
    class="hero-grid"
    :style="containerStyle"
    aria-hidden="true"
  >
    <!-- Base layer: low-contrast neutral grid, always visible -->
    <div
      class="grid-layer grid-layer--base"
      :class="{ 'no-drift': isReducedMotion, 'dark-base': isDark }"
    ></div>

    <!-- Gold hot layer: cursor-revealed via radial mask (desktop only, no reduced motion) -->
    <div
      v-if="!isTouch && !isReducedMotion"
      class="grid-layer grid-layer--hot grid-layer--cursor-mask"
    ></div>

    <!-- Touch ambient glow: static centered soft glow for mobile (no finger-tracking) -->
    <div
      v-if="isTouch && !isReducedMotion"
      class="grid-layer grid-layer--hot grid-layer--ambient-mask"
    ></div>
  </div>
</template>

<style scoped>
/* ─── Container ──────────────────────────────────────────────────────────────── */
.hero-grid {
  position: absolute;
  inset: 0;
  overflow: hidden;
  z-index: 0;
  pointer-events: none;
  /* Background is driven by inline style (computed) to avoid dark-mode specificity issues */
}

/* ─── Shared grid layer ──────────────────────────────────────────────────────── */
.grid-layer {
  position: absolute;
  /*
    Slightly larger than 100% so the ambient drift translation never clips.
    One full period of the 45-deg, 40px grid: 40px / cos(45deg) ≈ 56.57px
    Use 65px bleed each side for comfort.
  */
  width: calc(100% + 130px);
  height: calc(100% + 130px);
  top: -65px;
  left: -65px;

  /*
    Diagonal line-grid: two offset repeating-linear-gradients at +45° and -45°.
    Uses currentColor so each variant just sets `color`.
    Grid spacing: 40px   Line width: 1px
  */
  background-image:
    repeating-linear-gradient(
      45deg,
      currentColor 0px,
      currentColor 1px,
      transparent 1px,
      transparent 40px
    ),
    repeating-linear-gradient(
      -45deg,
      currentColor 0px,
      currentColor 1px,
      transparent 1px,
      transparent 40px
    );

  /* Both layers share the same keyframe so they stay perfectly in register */
  animation: ambient-drift 50s linear infinite;
}

.grid-layer.no-drift {
  animation: none;
}

/* ─── Base variant (always visible, low-contrast neutral) ──────────────────── */
.grid-layer--base {
  /* Light mode: very soft gray lines */
  color: rgb(156 163 175); /* gray-400 */
  opacity: 0.32;
}

/* Dark mode base: driven via class bound from isDark watcher */
.grid-layer--base.dark-base {
  color: rgb(75 85 99); /* gray-600 */
  opacity: 0.45;
}

/* ─── Gold "hot" variant ─────────────────────────────────────────────────────── */
.grid-layer--hot {
  color: #FFB800; /* brand gold */
  opacity: 1;
}

/* ─── Desktop cursor mask ────────────────────────────────────────────────────── */
.grid-layer--cursor-mask {
  /*
    Radial mask centred on --mouse-x / --mouse-y.
    Multi-stop fade gives a warm luminous penumbra instead of a hard spotlight.
    Using both prefixed and unprefixed for Safari compat.
  */
  mask-image: radial-gradient(
    circle 380px at var(--mouse-x) var(--mouse-y),
    black           0%,
    black          20%,
    rgba(0,0,0,0.6) 55%,
    rgba(0,0,0,0.1) 80%,
    transparent    100%
  );
  -webkit-mask-image: radial-gradient(
    circle 380px at var(--mouse-x) var(--mouse-y),
    black           0%,
    black          20%,
    rgba(0,0,0,0.6) 55%,
    rgba(0,0,0,0.1) 80%,
    transparent    100%
  );
}

/* ─── Touch ambient mask (mobile, no cursor) ─────────────────────────────────── */
.grid-layer--ambient-mask {
  /*
    Static soft elliptical glow centred on the hero.
    Low opacity so it reads as a warm ambient tint, not a distracting spotlight.
    No finger-tracking on touch devices.
  */
  opacity: 0.28;
  mask-image: radial-gradient(
    ellipse 70% 60% at 50% 50%,
    black           0%,
    rgba(0,0,0,0.5) 55%,
    transparent    100%
  );
  -webkit-mask-image: radial-gradient(
    ellipse 70% 60% at 50% 50%,
    black           0%,
    rgba(0,0,0,0.5) 55%,
    transparent    100%
  );
}

/* ─── Ambient drift keyframe ─────────────────────────────────────────────────── */
@keyframes ambient-drift {
  /*
    Translate exactly one diagonal grid period (56.57px) over the full duration.
    The pattern tiles seamlessly at this exact distance — the loop is imperceptible.
    Very slow (50s) to stay ambient, not distracting.
  */
  0%   { transform: translate(0px, 0px); }
  100% { transform: translate(56.57px, 56.57px); }
}

/* ─── Prefers-reduced-motion: static base grid only ─────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  .grid-layer {
    animation: none !important;
  }

  .grid-layer--cursor-mask,
  .grid-layer--ambient-mask {
    /* Suppress both animated glow layers — leave only the static base grid */
    display: none;
  }
}
</style>
