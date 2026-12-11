<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { rosterTabs } from '@/data/team'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { useTeamContent } from '@/composables/useTeamContent'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import ActionButton from '@/components/ui/ActionButton.vue'
import RosterCard from '@/components/ui/RosterCard.vue'
import RosterMemberModal from '@/components/ui/RosterMemberModal.vue'

const props = defineProps({
  /**
   * 'unified' -> Home page single mixed grid with Semua/Staff/Neko/Leko tabs
   * 'staff'   -> Dedicated /roster/staff view (Pembina & Staf only)
   * 'member'  -> Dedicated /roster/member view (Tim Neko & Tim Leko separated cleanly)
   * 'all'     -> Separated overview for bare /roster route
   */
  mode: {
    type: String,
    default: 'unified',
    validator: (v) => ['unified', 'staff', 'member', 'all'].includes(v)
  },
  showHeaderCta: { type: Boolean, default: true }
})

const sectionRef = ref(null)
const activeTab = ref('semua')
const tabRefs = ref([])
const indicatorRef = ref(null)
const selectedMember = ref(null)

const { rosterMembers, loading } = useTeamContent()

const visibleTabs = computed(() => {
  if (props.mode === 'staff') return []
  if (props.mode === 'member') {
    return [
      { id: 'semua', label: 'SEMUA MEMBER' },
      { id: 'neko', label: 'TIM NEKO' },
      { id: 'leko', label: 'TIM LEKO' }
    ]
  }
  return rosterTabs
})

const staffMembers = computed(() =>
  rosterMembers.value.filter((m) => m.squad === 'pembina')
)

const nekoMembers = computed(() =>
  rosterMembers.value.filter((m) => m.squad === 'neko')
)

const lekoMembers = computed(() =>
  rosterMembers.value.filter((m) => m.squad === 'leko')
)

const unifiedMembers = computed(() => {
  if (activeTab.value === 'semua') return rosterMembers.value
  return rosterMembers.value.filter((m) => m.squad === activeTab.value)
})

const separatedGroups = computed(() => {
  if (props.mode === 'staff') {
    return [
      {
        id: 'pembina',
        heading: 'STAFF & PEMBINA',
        subtitle: 'Guru Pembina & Pendukung Pendanaan Ekskul Robotik',
        members: staffMembers.value
      }
    ]
  }

  if (props.mode === 'member') {
    const groups = []
    if (activeTab.value === 'semua' || activeTab.value === 'neko') {
      groups.push({
        id: 'neko',
        heading: 'TIM NEKO',
        subtitle: 'Skuad I Ekskul Robotik SMK Brantas Karangkates',
        members: nekoMembers.value
      })
    }
    if (activeTab.value === 'semua' || activeTab.value === 'leko') {
      groups.push({
        id: 'leko',
        heading: 'TIM LEKO',
        subtitle: 'Skuad II Ekskul Robotik SMK Brantas Karangkates',
        members: lekoMembers.value
      })
    }
    return groups
  }

  if (props.mode === 'all') {
    const groups = []
    if (activeTab.value === 'semua' || activeTab.value === 'pembina') {
      groups.push({
        id: 'pembina',
        heading: 'STAFF & PEMBINA',
        subtitle: 'Guru Pembina & Pendukung Pendanaan Ekskul Robotik',
        members: staffMembers.value
      })
    }
    if (activeTab.value === 'semua' || activeTab.value === 'neko') {
      groups.push({
        id: 'neko',
        heading: 'TIM NEKO',
        subtitle: 'Skuad I Ekskul Robotik SMK Brantas Karangkates',
        members: nekoMembers.value
      })
    }
    if (activeTab.value === 'semua' || activeTab.value === 'leko') {
      groups.push({
        id: 'leko',
        heading: 'TIM LEKO',
        subtitle: 'Skuad II Ekskul Robotik SMK Brantas Karangkates',
        members: lekoMembers.value
      })
    }
    return groups
  }

  return []
})

function formatCount(count) {
  return String(count).padStart(2, '0')
}

function onTabKeydown(e, index) {
  const list = visibleTabs.value
  if (!list.length) return
  let nextIdx = index
  if (e.key === 'ArrowRight') nextIdx = (index + 1) % list.length
  else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + list.length) % list.length
  else if (e.key === 'Home') nextIdx = 0
  else if (e.key === 'End') nextIdx = list.length - 1
  else return

  e.preventDefault()
  activeTab.value = list[nextIdx].id
  tabRefs.value[nextIdx]?.focus()
}

let gsapRef = null
let scrollTriggerRef = null
let reduceMotionFlag = false
let activeTimelines = []

function clearCardAnimations() {
  activeTimelines.forEach((tl) => {
    tl.scrollTrigger?.kill()
    tl.kill()
  })
  activeTimelines = []
}

function moveIndicator(instant = false) {
  if (typeof window === 'undefined' || !indicatorRef.value || !gsapRef) return
  const list = visibleTabs.value
  if (!list.length) return
  const idx = list.findIndex((t) => t.id === activeTab.value)
  const el = tabRefs.value[idx]
  if (!el) return

  const x = el.offsetLeft
  const width = el.offsetWidth
  if (instant || reduceMotionFlag) {
    gsapRef.set(indicatorRef.value, { x, width })
  } else {
    gsapRef.to(indicatorRef.value, { x, width, duration: 0.3, ease: 'power3.out' })
  }
}

function setupCardScrollReveals() {
  if (typeof window === 'undefined' || !sectionRef.value || !gsapRef || !scrollTriggerRef) return
  clearCardAnimations()
  if (reduceMotionFlag) return

  const cards = sectionRef.value.querySelectorAll('.roster-card')
  cards.forEach((card) => {
    const photo = card.querySelector('.roster-photo')
    const nameFrame = card.querySelector('.roster-name-frame')
    const numTag = card.querySelector('.roster-num')

    if (photo) gsapRef.set(photo, { autoAlpha: 0, yPercent: 45, scale: 1.06 })
    if (nameFrame) gsapRef.set(nameFrame, { autoAlpha: 0, x: -12, clipPath: 'inset(0 100% 0 0)' })
    if (numTag) gsapRef.set(numTag, { autoAlpha: 0, yPercent: 100 })

    const tl = gsapRef.timeline({
      scrollTrigger: {
        trigger: card,
        start: 'top 88%',
        once: true
      }
    })

    if (photo) {
      tl.to(photo, {
        autoAlpha: 1,
        yPercent: 0,
        scale: 1,
        duration: 0.65,
        ease: 'power3.out'
      })
    }
    if (numTag) {
      tl.to(
        numTag,
        {
          autoAlpha: 1,
          yPercent: 0,
          duration: 0.4,
          ease: 'power3.out'
        },
        '-=0.4'
      )
    }
    if (nameFrame) {
      tl.to(
        nameFrame,
        {
          autoAlpha: 1,
          x: 0,
          clipPath: 'inset(0 0% 0 0)',
          duration: 0.6,
          ease: 'power3.out'
        },
        '-=0.25'
      )
    }

    activeTimelines.push(tl)
  })
}

function handleResize() {
  moveIndicator(true)
}

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  clearCardAnimations()
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleResize)
  }
})

useGsapMatchMedia(sectionRef, ({ gsap, ScrollTrigger, conditions }) => {
  gsapRef = gsap
  scrollTriggerRef = ScrollTrigger
  reduceMotionFlag = conditions.reduceMotion

  setupCardScrollReveals()
  nextTick(() => moveIndicator(true))
})

watch(
  () => props.mode,
  () => {
    activeTab.value = 'semua'
  }
)

watch([activeTab, rosterMembers, () => props.mode], async () => {
  await nextTick()
  moveIndicator(false)
  if (reduceMotionFlag || !gsapRef || !scrollTriggerRef) return
  setupCardScrollReveals()
  scrollTriggerRef.refresh()
})
</script>

<template>
  <section ref="sectionRef" class="bg-[#9E0B1A] chevron-watermark text-white py-16 lg:py-24">
    <div class="container-editorial">
      <!-- Unified Header (Home) or Filter Controls (Dedicated Pages) -->
      <div
        v-if="mode === 'unified' || visibleTabs.length > 0"
        class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
      >
        <SectionTitle
          v-if="mode === 'unified'"
          eyebrow="STAFF & SKUAD INTI"
          title="TEAM ROSTER"
          brush="Pembina & Tim"
          inverse
        />

        <div v-else>
          <p class="font-body text-xs font-bold uppercase tracking-[0.2em] text-[#FFC72C]">
            FILTER SKUAD
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-6">
          <div
            v-if="visibleTabs.length > 0"
            role="tablist"
            aria-label="Filter roster tim robotik"
            class="relative flex flex-wrap border-b border-white/25 pb-1"
          >
            <button
              v-for="(tab, idx) in visibleTabs"
              :key="tab.id"
              :ref="(el) => (tabRefs[idx] = el)"
              role="tab"
              type="button"
              :id="`roster-tab-${tab.id}`"
              :aria-selected="activeTab === tab.id"
              :tabindex="activeTab === tab.id ? 0 : -1"
              class="px-4 py-2.5 min-h-[44px] font-display font-black uppercase text-xl sm:text-2xl tracking-wide transition-colors cursor-pointer"
              :class="
                activeTab === tab.id
                  ? 'text-[#FFC72C]'
                  : 'text-white/80 hover:text-[#FFC72C]'
              "
              @click="activeTab = tab.id"
              @keydown="onTabKeydown($event, idx)"
            >
              {{ tab.label }}
            </button>

            <span
              ref="indicatorRef"
              aria-hidden="true"
              class="absolute bottom-[-1px] left-0 h-1 bg-[#FFC72C] pointer-events-none"
              style="width: 0px;"
            />
          </div>

          <ActionButton v-if="showHeaderCta && mode === 'unified'" to="/roster/member" variant="secondary">
            HALAMAN ROSTER
          </ActionButton>
        </div>
      </div>

      <!-- Loading State -->
      <div
        v-if="loading && rosterMembers.length === 0"
        class="p-10 bg-[#0F0E0E] border border-white/20 text-center"
      >
        <p class="font-body text-white/85">Memuat daftar roster tim...</p>
      </div>

      <!-- UNIFIED VIEW (Home Page) -->
      <template v-else-if="mode === 'unified'">
        <div
          v-if="unifiedMembers.length === 0"
          class="p-10 bg-[#0F0E0E] border border-white/20 text-center"
        >
          <p class="font-body text-white/85">Belum ada anggota terdaftar pada kategori ini.</p>
        </div>

        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <RosterCard
            v-for="member in unifiedMembers"
            :key="member.id"
            :member="member"
            @select="selectedMember = $event"
          />
        </div>
      </template>

      <!-- SEPARATED VIEW (Dedicated /roster/staff, /roster/member, /roster) -->
      <div v-else class="space-y-16">
        <div
          v-for="group in separatedGroups"
          :key="group.id"
          class="roster-division"
        >
          <div class="flex flex-wrap items-end justify-between gap-4 mb-8 pb-4 border-b border-white/20">
            <div>
              <h2 class="font-display font-black text-white text-5xl sm:text-6xl leading-[0.88]">
                {{ group.heading }}
              </h2>
              <p class="font-body text-xs sm:text-sm text-white/80 mt-2">
                {{ group.subtitle }}
              </p>
            </div>
            <span class="px-3 py-1 bg-[#0F0E0E] border border-[#FFC72C] font-display font-black text-xl text-[#FFC72C] tracking-wider">
              {{ formatCount(group.members.length) }} PERSONIL
            </span>
          </div>

          <div
            v-if="group.members.length === 0"
            class="p-10 bg-[#0F0E0E] border border-white/20 text-center"
          >
            <p class="font-body text-white/85">Belum ada data pada bagian ini.</p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <RosterCard
              v-for="member in group.members"
              :key="member.id"
              :member="member"
              @select="selectedMember = $event"
            />
          </div>
        </div>
      </div>
    </div>

    <RosterMemberModal :member="selectedMember" @close="selectedMember = null" />
  </section>
</template>
