<script setup>
import { ref, computed, onMounted, onUnmounted, defineAsyncComponent } from 'vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { squads } from '@/data/team'
import { nextCompTabs } from '@/data/competitions'
import { useTeamContent } from '@/composables/useTeamContent'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import PageHero from '@/components/ui/PageHero.vue'

const TestTrackSection = defineAsyncComponent(() => import('@/components/comp/TestTrackSection.vue'))

usePageMeta({
  title: 'Next Comp',
  description: 'Jadwal pertandingan berikutnya, status persiapan Tim Neko dan Tim Leko, serta agenda latihan Brantas Robotics.'
})

const { nextEvent, scheduleItems, loading } = useTeamContent()
const selectedSquad = ref('semua')
const nowMs = ref(Date.now())
let timerId = null

onMounted(() => {
  timerId = setInterval(() => {
    nowMs.value = Date.now()
  }, 60000)
})

onUnmounted(() => {
  if (timerId) clearInterval(timerId)
})

const countdownLabel = computed(() => {
  if (!nextEvent.value.targetDate) return null
  const target = new Date(nextEvent.value.targetDate).getTime()
  if (Number.isNaN(target)) return null
  const diff = Math.max(0, target - nowMs.value)
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
  return `${days} HARI ${hours} JAM`
})

const filteredSchedule = computed(() =>
  selectedSquad.value === 'semua'
    ? scheduleItems.value
    : scheduleItems.value.filter((item) => item.squad === selectedSquad.value || item.squad === 'semua')
)
</script>

<template>
  <div class="bg-white text-[#141414]">
    <PageHero
      eyebrow="MATCHDAY HUB | TIM NEKO & TIM LEKO"
      title="NEXT COMP"
      :subtitle="nextEvent.note"
    />

    <section class="container-editorial py-12 lg:py-16">
      <div class="bg-[#0F0E0E] text-white p-8 lg:p-12 border-t-4 border-[#FFC72C] grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div class="lg:col-span-8">
          <span class="inline-block bg-[#FFC72C] text-[#141414] font-display font-black uppercase text-base tracking-wider px-3 py-1 mb-4">
            {{ nextEvent.status }}
          </span>
          <h2 class="font-display font-black text-4xl sm:text-6xl leading-[0.9] text-white">
            {{ nextEvent.title }}
          </h2>
          <p class="font-body text-sm sm:text-base text-white/80 mt-3">
            Skuad Terdaftar: <strong class="text-white">{{ nextEvent.division }}</strong>
          </p>
          <p class="font-body text-sm text-[#FFC72C] mt-1">
            Lokasi: {{ nextEvent.venue }}
          </p>
        </div>

        <div class="lg:col-span-4 border border-white/20 p-6 text-center bg-[#9E0B1A]/25">
          <p class="font-body text-xs font-bold uppercase tracking-[0.2em] text-[#FFC72C]">
            COUNTDOWN LOMBA
          </p>
          <p class="font-display font-black text-5xl sm:text-6xl text-white mt-2">
            {{ countdownLabel || 'TBD' }}
          </p>
          <p class="font-body text-xs text-white/75 mt-2">
            {{ countdownLabel ? 'Menuju hari tanding resmi' : 'Menunggu tanggal resmi panitia kompetisi' }}
          </p>
        </div>
      </div>
    </section>

    <section class="container-editorial pb-14">
      <SectionTitle eyebrow="DUA SKUAD RESMI" title="TIM NEKO & TIM LEKO" />

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div
          v-for="squad in squads"
          :key="squad.id"
          class="border-2 border-[#9E0B1A] p-7 bg-[#F6F7F9]"
        >
          <div class="flex items-center justify-between gap-4 mb-4">
            <span class="bg-[#9E0B1A] text-[#FFC72C] font-display font-black text-2xl px-3 py-1">
              {{ squad.code }}
            </span>
            <span class="bg-[#FFC72C] text-[#141414] font-display font-black text-sm px-3 py-1 uppercase">
              {{ squad.status }}
            </span>
          </div>
          <h3 class="font-display font-black text-4xl text-[#141414]">{{ squad.name }}</h3>
          <p class="font-body text-xs font-bold uppercase tracking-wider text-[#9E0B1A] mt-1">
            {{ squad.role }}
          </p>
          <p class="font-body text-sm text-[#404650] mt-3 leading-relaxed">
            {{ squad.focus }}
          </p>
        </div>
      </div>
    </section>

    <section class="container-editorial pb-16 lg:pb-24">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <h2 class="font-display font-black text-4xl sm:text-5xl text-[#9E0B1A]">
          AGENDA PERSIAPAN
        </h2>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="tab in nextCompTabs"
            :key="tab.id"
            type="button"
            class="px-4 py-2.5 min-h-[44px] border-2 border-[#9E0B1A] font-display font-black uppercase text-base tracking-wide transition-colors"
            :class="
              selectedSquad === tab.id
                ? 'bg-[#9E0B1A] text-[#FFC72C]'
                : 'bg-white text-[#9E0B1A] hover:bg-[#F6F7F9]'
            "
            @click="selectedSquad = tab.id"
          >
            {{ tab.label }}
          </button>
        </div>
      </div>

      <div class="border-t-2 border-[#9E0B1A]">
        <div v-if="loading && filteredSchedule.length === 0" class="py-10 text-center border-b border-[#141414]/15">
          <p class="font-body font-semibold text-[#404650]">Memuat agenda persiapan...</p>
        </div>

        <div v-else-if="filteredSchedule.length === 0" class="py-10 text-center border-b border-[#141414]/15">
          <p class="font-body font-semibold text-[#404650]">
            Belum ada jadwal persiapan untuk filter ini.
          </p>
        </div>

        <div
          v-for="row in filteredSchedule"
          :key="row.id"
          class="py-5 px-3 border-b border-[#141414]/15 grid grid-cols-1 md:grid-cols-12 gap-3 items-center hover:bg-[#F6F7F9]"
        >
          <span class="md:col-span-2 font-display font-black text-2xl text-[#9E0B1A]">
            {{ row.date }}
          </span>
          <div class="md:col-span-2">
            <span class="inline-block bg-[#FFC72C] text-[#141414] font-display font-black text-sm px-2.5 py-0.5 uppercase">
              {{ row.tag }}
            </span>
          </div>
          <div class="md:col-span-8">
            <h3 class="font-body font-bold text-base text-[#141414]">{{ row.title }}</h3>
            <p class="font-body text-sm text-[#404650] mt-0.5">{{ row.meta }}</p>
          </div>
        </div>
      </div>
    </section>

    <TestTrackSection />
  </div>
</template>
