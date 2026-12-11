<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { gsap } from 'gsap'
import RosterAvatarSvg from '@/components/ui/RosterAvatarSvg.vue'

const props = defineProps({
  member: { type: Object, default: null }
})

const emit = defineEmits(['close'])
const dialogRef = ref(null)
const closeBtnRef = ref(null)
const photoBroken = ref(false)
let lastTriggerEl = null

function getFocusables() {
  if (!dialogRef.value) return []
  return Array.from(
    dialogRef.value.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  )
}

function onKeydown(e) {
  if (!props.member) return
  if (e.key === 'Escape') {
    emit('close')
    return
  }
  if (e.key === 'Tab') {
    const items = getFocusables()
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      first.focus()
    }
  }
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeydown)
  }
})

watch(
  () => props.member,
  async (nextVal, prevVal) => {
    photoBroken.value = false
    if (typeof document === 'undefined') return
    if (nextVal && !prevVal) {
      lastTriggerEl = document.activeElement
      document.body.style.overflow = 'hidden'
      await nextTick()
      closeBtnRef.value?.focus()

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!prefersReduced && dialogRef.value) {
        gsap.fromTo(
          dialogRef.value,
          { scale: 0.94, y: 18, autoAlpha: 0 },
          { scale: 1, y: 0, autoAlpha: 1, duration: 0.28, ease: 'power3.out' }
        )
      }
    } else if (!nextVal && prevVal) {
      document.body.style.overflow = ''
      await nextTick()
      lastTriggerEl?.focus?.()
    }
  }
)

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
  if (typeof document !== 'undefined') {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="member"
      class="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-modal-title"
      @click.self="emit('close')"
    >
      <div
        ref="dialogRef"
        class="relative w-full max-w-2xl bg-[#0F0E0E] text-white border-2 border-[#FFC72C] overflow-hidden shadow-2xl"
      >
      <button
        ref="closeBtnRef"
        type="button"
        aria-label="Tutup profil anggota"
        class="absolute top-0 right-0 z-20 min-h-[44px] px-5 py-2.5 bg-[#FFC72C] text-[#9E0B1A] font-display font-black text-2xl hover:bg-white transition-colors"
        @click="emit('close')"
      >
        CLOSE ×
      </button>

      <div class="grid grid-cols-1 sm:grid-cols-12">
        <div class="sm:col-span-5 relative bg-[#160D0E] min-h-[260px] flex items-end justify-center pt-10 border-b sm:border-b-0 sm:border-r border-white/15 overflow-hidden">
          <span class="absolute top-3 left-4 z-10 font-display font-black text-6xl text-[#FFC72C] leading-none">
            {{ member.num }}
          </span>
          <div class="w-[82%] h-60 flex items-end justify-center">
            <img
              v-if="member.photoUrl && !photoBroken"
              :src="member.photoUrl"
              :alt="`${member.firstName} ${member.lastName}`"
              width="600"
              height="800"
              class="w-full h-full object-cover object-top"
              @error="photoBroken = true"
            />
            <RosterAvatarSvg v-else :variant="member.avatarVariant" />
          </div>
        </div>

        <div class="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[#9E0B1A]">
          <div>
            <div class="flex flex-wrap items-center gap-2 mb-3 pr-20">
              <span class="px-2.5 py-1 bg-[#FFC72C] text-[#141414] font-display font-black text-sm tracking-wide">
                {{ member.role }}
              </span>
              <span class="px-2.5 py-1 bg-[#0F0E0E] text-white font-body font-bold text-xs uppercase tracking-wider">
                {{ member.squadLabel }}
              </span>
            </div>

            <p class="font-body text-xs font-bold uppercase tracking-[0.18em] text-[#FFC72C]">
              {{ member.firstName }}
            </p>
            <h3 id="roster-modal-title" class="font-display font-black text-5xl text-white leading-[0.88] mt-1">
              {{ member.lastName }}
            </h3>
            <p class="font-body text-xs font-semibold uppercase tracking-widest text-white/85 mt-2">
              {{ member.dept }}
            </p>

            <div class="mt-6 p-3.5 bg-[#0F0E0E] border-l-4 border-[#FFC72C]">
              <p class="text-[11px] font-bold uppercase tracking-[0.18em] text-[#FFC72C]">
                {{ member.squad === 'pembina' ? 'PERAN & DUKUNGAN TIM' : 'UNIT ROBOT' }}
              </p>
              <p class="font-display font-black text-2xl text-white mt-0.5">
                {{ member.unit }}
              </p>
            </div>
          </div>

          <div class="mt-6 pt-4 border-t border-white/20 flex items-center justify-between text-xs uppercase tracking-widest text-white/85">
            <span>{{ member.squad === 'pembina' ? 'KONTRIBUSI' : 'FOKUS' }}: {{ member.focus }}</span>
            <span class="text-[#FFC72C] font-bold">SMK BRANTAS</span>
          </div>
        </div>
      </div>
    </div>
    </div>
  </Teleport>
</template>
