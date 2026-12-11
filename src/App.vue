<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import FloatingHeader from '@/components/layout/FloatingHeader.vue'
import NavDrawer from '@/components/layout/NavDrawer.vue'
import PageCurtain from '@/components/layout/PageCurtain.vue'
import AppFooter from '@/components/layout/AppFooter.vue'
import { ensureGsapPlugins } from '@/composables/useGsapMatchMedia'

const route = useRoute()
const isDrawerOpen = ref(false)
const shellRef = ref(null)
const stageRef = ref(null)
const pageContentRef = ref(null)
const curtainScrimRef = ref(null)

let mm = null
let stageResizeObserver = null
let refreshRafId = null

function updateStageStickyOffset(triggerRefresh = false) {
  if (typeof window === 'undefined' || !stageRef.value) return
  const vh = window.innerHeight || 0
  const stageH = stageRef.value.offsetHeight || 0
  // Pin bottom of the normal page cleanly to the bottom of the viewport while footer slides over it
  const stickyTop = Math.min(0, vh - stageH)
  stageRef.value.style.top = `${stickyTop}px`

  if (triggerRefresh) {
    if (refreshRafId !== null) cancelAnimationFrame(refreshRafId)
    refreshRafId = requestAnimationFrame(() => {
      refreshRafId = null
      ScrollTrigger.refresh()
    })
  }
}

watch(
  () => route.fullPath,
  async () => {
    isDrawerOpen.value = false
    if (pageContentRef.value) {
      gsap.set(pageContentRef.value, { clearProps: 'transform' })
    }
    if (curtainScrimRef.value) {
      gsap.set(curtainScrimRef.value, { opacity: 0 })
    }
    await nextTick()
    updateStageStickyOffset(true)
    setTimeout(() => updateStageStickyOffset(true), 160)
  }
)

onMounted(() => {
  if (typeof window === 'undefined' || !shellRef.value) return
  ensureGsapPlugins()

  updateStageStickyOffset(false)
  if (stageRef.value) {
    stageResizeObserver = new ResizeObserver(() => updateStageStickyOffset(true))
    stageResizeObserver.observe(stageRef.value)
  }
  window.addEventListener('resize', handleWindowResize)

  mm = gsap.matchMedia()
  mm.add(
    {
      all: '(min-width: 0px)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      if (context.conditions?.reduceMotion) return
      const footerEl = shellRef.value?.querySelector('#site-footer')
      if (!footerEl || !pageContentRef.value || !curtainScrimRef.value) return

      gsap.fromTo(
        curtainScrimRef.value,
        { opacity: 0 },
        {
          opacity: 0.45,
          ease: 'none',
          scrollTrigger: {
            trigger: footerEl,
            start: 'top bottom',
            end: 'top top',
            scrub: true,
            invalidateOnRefresh: true
          }
        }
      )
    },
    shellRef.value
  )
})

function handleWindowResize() {
  updateStageStickyOffset(true)
}

onUnmounted(() => {
  if (refreshRafId !== null) cancelAnimationFrame(refreshRafId)
  stageResizeObserver?.disconnect()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleWindowResize)
  }
  mm?.revert()
  mm = null
})
</script>

<template>
  <div ref="shellRef" class="min-h-screen bg-[#0F0E0E] text-[#141414]">
    <PageCurtain />
    <FloatingHeader :is-drawer-open="isDrawerOpen" @toggle-drawer="isDrawerOpen = !isDrawerOpen" />
    <NavDrawer :open="isDrawerOpen" @close="isDrawerOpen = false" />

    <div ref="stageRef" class="page-curtain-stage">
      <main ref="pageContentRef" class="page-curtain-content min-h-[100svh] bg-white">
        <RouterView />
      </main>
      <div ref="curtainScrimRef" aria-hidden="true" class="page-curtain-scrim" />
    </div>

    <AppFooter />
  </div>
</template>

<style scoped>
.page-curtain-stage {
  position: sticky;
  top: 0;
  z-index: 1;
}

.page-curtain-content {
  position: relative;
  will-change: transform;
}

.page-curtain-scrim {
  position: absolute;
  inset: 0;
  z-index: 30;
  background-color: #0f0e0e;
  opacity: 0;
  pointer-events: none;
}
</style>
