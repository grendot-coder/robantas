<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { gsap } from 'gsap'
import { navLinks, rosterMenuOptions, teamInfo } from '@/data/team'

const props = defineProps({
  open: { type: Boolean, default: false }
})

const emit = defineEmits(['close'])
const route = useRoute()
const rootRef = ref(null)
const backdropRef = ref(null)
const panelRef = ref(null)
const closeBtnRef = ref(null)
const rosterBackRef = ref(null)
const rosterTriggerRef = ref(null)

// Two-step drawer state: 'main' -> click Team Roster -> 'roster' (Staff / Member)
const menuStep = ref('main')

let isTransitioning = false
let resetStepTimer = null
let reduceMotion = false

function onDrawerNavClick(to) {
  emit('close')
  if (route.path === to && typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }
}

function getFocusable() {
  if (!panelRef.value) return []
  return Array.from(
    panelRef.value.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  )
}

function handleKeydown(e) {
  if (!props.open) return
  if (e.key === 'Escape') {
    emit('close')
    return
  }
  if (e.key === 'Tab') {
    const focusables = getFocusable()
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

function animateOpen() {
  if (!backdropRef.value || !panelRef.value) return
  const dur = reduceMotion ? 0 : 0.3
  const items = panelRef.value.querySelectorAll('.drawer-link')

  gsap.killTweensOf([backdropRef.value, panelRef.value, ...items])

  gsap.fromTo(
    backdropRef.value,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: reduceMotion ? 0 : 0.22, ease: 'power2.out' }
  )
  gsap.fromTo(
    panelRef.value,
    { xPercent: 100, autoAlpha: 0 },
    { xPercent: 0, autoAlpha: 1, duration: dur, ease: 'power3.out' }
  )
  if (items.length) {
    gsap.fromTo(
      items,
      { y: 12, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: reduceMotion ? 0 : 0.2,
        stagger: reduceMotion ? 0 : 0.025,
        delay: reduceMotion ? 0 : 0.04,
        ease: 'power2.out'
      }
    )
  }
}

function animateClose() {
  if (!backdropRef.value || !panelRef.value) return
  const dur = reduceMotion ? 0 : 0.26
  const items = panelRef.value.querySelectorAll('.drawer-link, .drawer-step-item')

  gsap.killTweensOf([backdropRef.value, panelRef.value, ...items])

  gsap.to(backdropRef.value, {
    autoAlpha: 0,
    duration: reduceMotion ? 0 : 0.22,
    ease: 'power2.in'
  })
  gsap.to(panelRef.value, {
    xPercent: 100,
    autoAlpha: 0,
    duration: dur,
    ease: 'power3.in'
  })
}

async function openRosterStep() {
  if (menuStep.value === 'roster' || isTransitioning) return
  isTransitioning = true

  try {
    if (!reduceMotion && panelRef.value) {
      const items = panelRef.value.querySelectorAll('.drawer-link')
      if (items.length) {
        gsap.killTweensOf(items)
        await gsap.to(items, {
          y: -10,
          autoAlpha: 0,
          duration: 0.1,
          stagger: 0.01,
          ease: 'power2.in'
        })
      }
    }

    if (!props.open) return
    menuStep.value = 'roster'
    await nextTick()

    if (panelRef.value) {
      const stepItems = panelRef.value.querySelectorAll('.drawer-step-item')
      gsap.killTweensOf(stepItems)
      if (reduceMotion) {
        gsap.set(stepItems, { y: 0, autoAlpha: 1 })
      } else {
        gsap.fromTo(
          stepItems,
          { y: 14, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.2, stagger: 0.04, ease: 'power3.out' }
        )
      }
    }

    rosterBackRef.value?.focus()
  } finally {
    isTransitioning = false
  }
}

async function backToMainStep() {
  if (menuStep.value === 'main' || isTransitioning) return
  isTransitioning = true

  try {
    if (!reduceMotion && panelRef.value) {
      const stepItems = panelRef.value.querySelectorAll('.drawer-step-item')
      if (stepItems.length) {
        gsap.killTweensOf(stepItems)
        await gsap.to(stepItems, {
          y: 8,
          autoAlpha: 0,
          duration: 0.08,
          stagger: 0.01,
          ease: 'power2.in'
        })
      }
    }

    if (!props.open) return
    menuStep.value = 'main'
    await nextTick()

    if (panelRef.value) {
      const mainItems = panelRef.value.querySelectorAll('.drawer-link')
      gsap.killTweensOf(mainItems)
      if (reduceMotion) {
        gsap.set(mainItems, { y: 0, autoAlpha: 1 })
      } else {
        gsap.fromTo(
          mainItems,
          { y: -10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.16, stagger: 0.02, ease: 'power3.out' }
        )
      }
    }

    const triggerBtn = Array.isArray(rosterTriggerRef.value)
      ? rosterTriggerRef.value[0]
      : rosterTriggerRef.value
    triggerBtn?.focus()
  } finally {
    isTransitioning = false
  }
}

onMounted(() => {
  if (typeof window === 'undefined' || !rootRef.value) return
  window.addEventListener('keydown', handleKeydown)
  reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  if (backdropRef.value) gsap.set(backdropRef.value, { autoAlpha: 0 })
  if (panelRef.value) gsap.set(panelRef.value, { xPercent: 100, autoAlpha: 0 })
})

watch(
  () => props.open,
  async (isOpen, wasOpen) => {
    if (resetStepTimer) {
      clearTimeout(resetStepTimer)
      resetStepTimer = null
    }
    isTransitioning = false

    if (typeof document !== 'undefined') {
      document.body.style.overflow = isOpen ? 'hidden' : ''
    }

    if (isOpen) {
      menuStep.value = 'main'
      await nextTick()
      animateOpen()
      closeBtnRef.value?.focus()
    } else if (wasOpen) {
      animateClose()
      resetStepTimer = setTimeout(() => {
        if (!props.open) menuStep.value = 'main'
        resetStepTimer = null
      }, 280)
      await nextTick()
      document.getElementById('nav-drawer-trigger')?.focus()
    }
  }
)

onUnmounted(() => {
  if (resetStepTimer) clearTimeout(resetStepTimer)
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleKeydown)
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
  if (backdropRef.value && panelRef.value) {
    gsap.killTweensOf([backdropRef.value, panelRef.value])
  }
})
</script>

<template>
  <div ref="rootRef" id="site-nav-drawer" :aria-hidden="!open" :inert="!open">
    <div
      ref="backdropRef"
      class="drawer-backdrop fixed inset-0 z-[55] bg-black/75"
      @click="emit('close')"
    />

    <aside
      ref="panelRef"
      role="dialog"
      aria-modal="true"
      aria-label="Navigasi Brantas Robotics"
      class="drawer-panel fixed top-0 right-0 bottom-0 z-[60] w-full sm:w-[400px] lg:w-[32vw] max-w-[480px] bg-[#7A0813] text-white border-l-4 border-[#FFC72C] flex flex-col justify-between overflow-y-auto"
    >
      <div>
        <div class="flex items-center justify-between px-7 py-5 border-b border-white/20">
          <span class="font-display font-black text-3xl tracking-wide text-[#FFC72C]">
            BRANTAS ROBOTICS
          </span>
          <button
            ref="closeBtnRef"
            type="button"
            aria-label="Tutup menu"
            class="w-11 h-11 bg-[#FFC72C] text-[#9E0B1A] hover:bg-[#E5B01F] font-body font-bold text-2xl flex items-center justify-center transition-colors"
            @click="emit('close')"
          >
            ×
          </button>
        </div>

        <!-- Step 1: Primary Menu -->
        <nav v-if="menuStep === 'main'" class="px-7 py-6" aria-label="Menu utama">
          <ul class="divide-y divide-white/15">
            <li v-for="item in navLinks" :key="item.to" class="drawer-link">
              <button
                v-if="item.hasRosterSubmenu"
                id="drawer-roster-trigger"
                ref="rosterTriggerRef"
                type="button"
                class="w-full py-4 min-h-[44px] flex items-center justify-between text-left font-display font-black text-5xl sm:text-6xl uppercase text-white hover:text-[#FFC72C] transition-colors cursor-pointer"
                @click="openRosterStep"
              >
                <span>{{ item.label }}</span>
                <span aria-hidden="true" class="text-3xl sm:text-4xl text-[#FFC72C]">-></span>
              </button>

              <RouterLink
                v-else
                :to="item.to"
                class="block py-4 min-h-[44px] font-display font-black text-5xl sm:text-6xl uppercase transition-colors"
                :class="item.highlight ? 'text-[#FFC72C]' : 'text-white hover:text-[#FFC72C]'"
                @click="onDrawerNavClick(item.to)"
              >
                {{ item.label }}
              </RouterLink>
            </li>
          </ul>
        </nav>

        <!-- Step 2: Roster Submenu (Staff or Member) -->
        <nav v-else class="px-7 py-6" aria-label="Pilihan kategori Team Roster">
          <button
            id="drawer-roster-back"
            ref="rosterBackRef"
            type="button"
            class="drawer-step-item inline-flex items-center gap-2 min-h-[44px] px-3 py-2 mb-5 bg-[#0F0E0E] border border-white/25 text-xs font-body font-bold uppercase tracking-[0.2em] text-[#FFC72C] hover:border-[#FFC72C] hover:text-white transition-colors cursor-pointer"
            @click="backToMainStep"
          >
            <span>&lt;-</span>
            <span>KEMBALI KE MENU</span>
          </button>

          <p class="drawer-step-item font-body text-xs font-bold uppercase tracking-[0.2em] text-white/75 mb-4">
            PILIH KATEGORI ROSTER
          </p>

          <ul class="divide-y divide-white/15 border-t border-white/15">
            <li v-for="option in rosterMenuOptions" :key="option.id" class="drawer-step-item">
              <RouterLink
                :id="`drawer-roster-${option.id}`"
                :to="option.to"
                class="group block py-5 min-h-[44px]"
                @click="onDrawerNavClick(option.to)"
              >
                <span class="block font-display font-black text-5xl sm:text-6xl uppercase text-white group-hover:text-[#FFC72C] transition-colors leading-[0.88]">
                  {{ option.label }}
                </span>
                <span class="block font-body text-xs uppercase tracking-[0.18em] text-[#FFC72C] mt-2">
                  {{ option.subtitle }}
                </span>
              </RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <div class="px-7 py-6 bg-[#0F0E0E] border-t border-white/15 text-xs uppercase tracking-widest space-y-1.5">
        <p class="text-[#FFC72C] font-bold">TIM NEKO & TIM LEKO</p>
        <p class="text-white/85">{{ teamInfo.school }}</p>
        <p class="text-white/65">Karangkates, Kab. Malang</p>
      </div>
    </aside>
  </div>
</template>
