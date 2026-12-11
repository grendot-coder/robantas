import { onMounted, onUnmounted } from 'vue'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

let pluginRegistered = false

export function ensureGsapPlugins() {
  if (typeof window === 'undefined' || pluginRegistered) return
  gsap.registerPlugin(ScrollTrigger)
  pluginRegistered = true
}

/**
 * Nuxt 3-friendly composable for scoped GSAP + ScrollTrigger animations.
 * Uses gsap.matchMedia() directly (which manages its own context) and reverts on unmount.
 */
export function useGsapMatchMedia(rootRef, setupCallback) {
  let mm = null

  onMounted(() => {
    if (typeof window === 'undefined' || !rootRef.value) return
    ensureGsapPlugins()

    mm = gsap.matchMedia()
    mm.add(
      {
        isDesktop: '(min-width: 1024px)',
        isMobile: '(max-width: 1023px)',
        reduceMotion: '(prefers-reduced-motion: reduce)'
      },
      (context) => {
        return setupCallback({
          gsap,
          ScrollTrigger,
          conditions: context.conditions,
          root: rootRef.value
        })
      },
      rootRef.value
    )
  })

  onUnmounted(() => {
    mm?.revert()
    mm = null
  })
}

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return
  ensureGsapPlugins()
  ScrollTrigger.refresh()
}
