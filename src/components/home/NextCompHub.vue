<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { gsap } from 'gsap'
import { nextCompTabs } from '@/data/competitions'
import { useTeamContent } from '@/composables/useTeamContent'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import ActionButton from '@/components/ui/ActionButton.vue'

const activeTab = ref('semua')
const listRef = ref(null)
const tabRefs = ref([])
const indicatorRef = ref(null)

const { nextEvent, scheduleItems, loading } = useTeamContent()

const currentItems = computed(() =>
  activeTab.value === 'semua'
    ? scheduleItems.value
    : scheduleItems.value.filter((item) => item.squad === activeTab.value || item.squad === 'semua')
)

function moveIndicator(instant = false) {
  if (typeof window === 'undefined' || !indicatorRef.value) return
  const idx = nextCompTabs.findIndex((t) => t.id === activeTab.value)
  const el = tabRefs.value[idx]
  if (!el) return

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const x = el.offsetLeft
  const width = el.offsetWidth
  if (instant || prefersReduced) {
    gsap.set(indicatorRef.value, { x, width })
  } else {
    gsap.to(indicatorRef.value, { x, width, duration: 0.3, ease: 'power3.out' })
  }
}

function handleResize() {
  moveIndicator(true)
}

onMounted(() => {
  nextTick(() => moveIndicator(true))
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    document.fonts.ready.then(() => moveIndicator(true))
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize)
  }
})

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleResize)
  }
})

function onTabKeydown(e, index) {
  let nextIdx = index
  if (e.key === 'ArrowRight') nextIdx = (index + 1) % nextCompTabs.length
  else if (e.key === 'ArrowLeft') nextIdx = (index - 1 + nextCompTabs.length) % nextCompTabs.length
  else if (e.key === 'Home') nextIdx = 0
  else if (e.key === 'End') nextIdx = nextCompTabs.length - 1
  else return

  e.preventDefault()
  activeTab.value = nextCompTabs[nextIdx].id
  tabRefs.value[nextIdx]?.focus()
}

watch(activeTab, async () => {
  await nextTick()
  moveIndicator(false)

  if (typeof window === 'undefined' || !listRef.value) return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

  const rows = listRef.value.querySelectorAll('.comp-row')
  if (!rows.length) return
  gsap.fromTo(
    rows,
    { y: 12, autoAlpha: 0 },
    {
      y: 0,
      autoAlpha: 1,
      duration: 0.35,
      stagger: 0.05,
      ease: 'power2.out',
      overwrite: true
    }
  )
})
</script>

<template>
  <section class="bg-white text-[#141414] py-16 lg:py-24 border-b border-[#141414]/15">
    <div class="container-editorial">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div>
          <SectionTitle
            eyebrow="MATCHCENTER SKUAD ROBOTIK"
            title="NEXT COMP"
          />
          <p class="font-body text-sm sm:text-base text-[#404650] mt-3 max-w-xl">
            {{ nextEvent.title }}. {{ nextEvent.note }}
          </p>
        </div>

        <div role="tablist" aria-label="Filter jadwal berdasarkan skuad" class="relative flex flex-wrap border-b-2 border-[#141414]/15 pb-1">
          <button
            v-for="(tab, idx) in nextCompTabs"
            :key="tab.id"
            :ref="(el) => (tabRefs[idx] = el)"
            role="tab"
            type="button"
            :id="`comp-tab-${tab.id}`"
            :aria-selected="activeTab === tab.id"
            :aria-controls="`comp-panel-${tab.id}`"
            :tabindex="activeTab === tab.id ? 0 : -1"
            class="px-5 py-3 min-h-[44px] font-display font-black uppercase text-xl sm:text-2xl tracking-wide transition-colors"
            :class="
              activeTab === tab.id
                ? 'text-[#9E0B1A]'
                : 'text-[#404650] hover:text-[#9E0B1A]'
            "
            @click="activeTab = tab.id"
            @keydown="onTabKeydown($event, idx)"
          >
            {{ tab.label }}
          </button>

          <span
            ref="indicatorRef"
            aria-hidden="true"
            class="absolute bottom-[-2px] left-0 h-1 bg-[#9E0B1A] pointer-events-none"
            style="width: 0px;"
          />
        </div>
      </div>

      <div
        ref="listRef"
        role="tabpanel"
        :id="`comp-panel-${activeTab}`"
        :aria-labelledby="`comp-tab-${activeTab}`"
        class="border-t-2 border-[#9E0B1A]"
      >
        <div v-if="loading && currentItems.length === 0" class="py-10 px-4 text-center border-b border-[#141414]/15">
          <p class="font-body font-semibold text-[#404650]">Memuat jadwal Next Comp...</p>
        </div>

        <div v-else-if="currentItems.length === 0" class="py-10 px-4 text-center border-b border-[#141414]/15">
          <p class="font-body font-semibold text-[#404650]">
            Belum ada jadwal yang tercatat untuk kategori ini.
          </p>
        </div>

        <div
          v-for="row in currentItems"
          :key="row.id"
          class="comp-row grid grid-cols-1 md:grid-cols-12 items-center gap-4 py-5 px-3 border-b border-[#141414]/15 hover:bg-[#F6F7F9] transition-colors"
        >
          <div class="md:col-span-2">
            <span class="font-display font-black text-2xl text-[#9E0B1A] tracking-wide">
              {{ row.date }}
            </span>
          </div>

          <div class="md:col-span-2">
            <span class="inline-block bg-[#FFC72C] text-[#141414] font-display font-black text-sm uppercase tracking-wider px-2.5 py-1">
              {{ row.tag }}
            </span>
          </div>

          <div class="md:col-span-6">
            <h3 class="font-body font-bold text-base sm:text-lg text-[#141414]">
              {{ row.title }}
            </h3>
            <p class="font-body text-sm text-[#404650] mt-0.5">
              {{ row.meta }}
            </p>
          </div>

          <div class="md:col-span-2 md:text-right">
            <ActionButton to="/next-comp" variant="secondary" size="sm">
              LIHAT DETAIL
            </ActionButton>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
