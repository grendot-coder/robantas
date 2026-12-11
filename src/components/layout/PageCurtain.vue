<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { gsap } from 'gsap'

const curtainRef = ref(null)
const labelText = ref('BRANTAS ROBOTICS')
const router = useRouter()
let ctx = null
let activeTween = null

const routeLabels = {
  '/': 'BRANTAS ROBOTICS',
  '/news': 'NEWS',
  '/next-comp': 'NEXT COMP',
  '/roster': 'TEAM ROSTER',
  '/roster/staff': 'STAFF',
  '/roster/member': 'MEMBER',
  '/achievements': 'ACHIEVEMENTS'
}

function playReveal(label) {
  if (typeof window === 'undefined' || !curtainRef.value) return
  labelText.value = label || 'BRANTAS ROBOTICS'

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  if (prefersReduced) {
    gsap.set(curtainRef.value, { yPercent: -100 })
    return
  }

  activeTween?.kill()
  activeTween = gsap.fromTo(
    curtainRef.value,
    { yPercent: 0 },
    { yPercent: -100, duration: 0.8, ease: 'power4.inOut' }
  )
}

onMounted(() => {
  if (typeof window === 'undefined' || !curtainRef.value) return
  ctx = gsap.context(() => {
    playReveal(routeLabels[router.currentRoute.value.path] || 'BRANTAS ROBOTICS')
  }, curtainRef.value)

  router.afterEach((to, from) => {
    if (to.path !== from.path) {
      playReveal(routeLabels[to.path] || 'BRANTAS ROBOTICS')
    }
  })
})

onUnmounted(() => {
  activeTween?.kill()
  ctx?.revert()
})
</script>

<template>
  <!-- Page Transition Curtain (z-45: below fixed header z-50 & drawer z-60) -->
  <div
    ref="curtainRef"
    aria-hidden="true"
    class="fixed inset-0 z-[45] bg-[#9E0B1A] pointer-events-none flex items-center justify-center will-change-transform"
  >
    <span class="font-display font-black text-[#7A0813] text-[clamp(4.5rem,16vw,14rem)] select-none tracking-tight text-center px-4">
      {{ labelText }}
    </span>
  </div>
</template>
