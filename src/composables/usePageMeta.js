import { watchEffect } from 'vue'

/**
 * Nuxt 3-friendly metadata helper.
 * When migrating to Nuxt 3, replace calls with useHead().
 */
export function usePageMeta({ title, description }) {
  watchEffect(() => {
    if (typeof document === 'undefined') return
    const resolvedTitle = typeof title === 'function' ? title() : title
    if (resolvedTitle) {
      document.title = `${resolvedTitle} | Brantas Robotics`
    }
    const resolvedDesc = typeof description === 'function' ? description() : description
    if (resolvedDesc) {
      const meta = document.querySelector('meta[name="description"]')
      if (meta) meta.setAttribute('content', resolvedDesc)
    }
  })
}
