<script setup>
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import schoolLogo from '@/assets/logos/smk-brantas-logo.png'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'

defineProps({
  isDrawerOpen: { type: Boolean, default: false }
})

const emit = defineEmits(['toggle-drawer'])
const route = useRoute()
const headerRef = ref(null)

function onNextCompClick() {
  if (route.path === '/next-comp' && typeof window !== 'undefined') {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  }
}

useGsapMatchMedia(headerRef, ({ gsap, conditions }) => {
  if (!conditions.isDesktop || conditions.reduceMotion) return

  gsap.to('.brand-logo', {
    scale: 0.78,
    transformOrigin: 'left top',
    duration: 0.3,
    ease: 'power2.out',
    scrollTrigger: {
      trigger: document.documentElement,
      start: '120px top',
      toggleActions: 'play none none reverse'
    }
  })
})
</script>

<template>
  <header
    ref="headerRef"
    class="fixed top-0 inset-x-0 z-50 pointer-events-none"
  >
    <div
      class="flex items-center md:items-start justify-between bg-[#9E0B1A]/95 md:bg-transparent px-4 py-2.5 md:px-8 md:py-5 border-b border-[#FFC72C]/25 md:border-none"
    >
      <!-- Top-Left: Real School Emblem -->
      <RouterLink
        to="/"
        aria-label="Beranda Brantas Robotics"
        class="brand-logo pointer-events-auto inline-block shrink-0 transition-transform hover:scale-105"
      >
        <img
          :src="schoolLogo"
          alt="Logo SMK Brantas Karangkates"
          width="108"
          height="108"
          fetchpriority="high"
          class="w-11 h-11 sm:w-14 sm:h-14 md:w-[108px] md:h-[108px] object-contain drop-shadow-[0_6px_16px_rgba(0,0,0,0.45)]"
        />
      </RouterLink>

      <!-- Top-Right: Joined Two-Color Cambuur Action Block -->
      <div class="pointer-events-auto flex items-stretch shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
        <RouterLink
          to="/next-comp"
          class="inline-flex items-center justify-center min-h-[44px] bg-[#FFC72C] hover:bg-[#E5B01F] text-[#9E0B1A] font-display font-black uppercase text-xl md:text-2xl px-4 md:px-6 py-2.5 md:py-3 tracking-wide transition-colors"
          @click="onNextCompClick"
        >
          NEXT COMP
        </RouterLink>
        <button
          id="nav-drawer-trigger"
          type="button"
          :aria-expanded="isDrawerOpen"
          aria-controls="site-nav-drawer"
          aria-label="Buka menu navigasi"
          class="inline-flex items-center justify-center gap-2 min-h-[44px] bg-[#9E0B1A] hover:bg-[#7A0813] text-[#FFC72C] border border-[#FFC72C]/35 font-display font-black uppercase text-xl md:text-2xl px-4 md:px-6 py-2.5 md:py-3 tracking-wide transition-colors"
          @click="emit('toggle-drawer')"
        >
          <span class="hidden sm:inline">{{ isDrawerOpen ? 'CLOSE' : 'MENU' }}</span>
          <span aria-hidden="true" class="font-body font-bold text-lg leading-none">
            {{ isDrawerOpen ? '×' : '=' }}
          </span>
        </button>
      </div>
    </div>
  </header>
</template>
