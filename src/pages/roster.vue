<script setup>
import { computed } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { usePageMeta } from '@/composables/usePageMeta'
import PageHero from '@/components/ui/PageHero.vue'
import RosterSection from '@/components/home/RosterSection.vue'

const route = useRoute()

const viewMode = computed(() => {
  const metaMode = route.meta?.rosterView
  if (metaMode === 'staff' || metaMode === 'member') return metaMode
  const queryView = route.query?.view
  if (queryView === 'staff' || queryView === 'member') return queryView
  return 'all'
})

const heroConfig = computed(() => {
  if (viewMode.value === 'staff') {
    return {
      eyebrow: 'PEMBINA & PENDUKUNG TIM',
      title: 'STAFF',
      subtitle: 'Guru pembina dan staf pendukung yang membimbing serta mendanai aktivitas Ekstrakurikuler Robotik SMK Brantas Karangkates.',
      metaTitle: 'Staff & Pembina'
    }
  }
  if (viewMode.value === 'member') {
    return {
      eyebrow: 'TIM NEKO & TIM LEKO',
      title: 'MEMBER',
      subtitle: 'Anggota aktif Ekstrakurikuler Robotik SMK Brantas Karangkates yang terbagi dalam dua skuad: Tim Neko dan Tim Leko.',
      metaTitle: 'Member Tim'
    }
  }
  return {
    eyebrow: 'STAFF, TIM NEKO & TIM LEKO',
    title: 'TEAM ROSTER',
    subtitle: 'Daftar lengkap guru pembina serta anggota Tim Neko dan Tim Leko Ekstrakurikuler Robotik SMK Brantas Karangkates.',
    metaTitle: 'Team Roster'
  }
})

usePageMeta({
  title: () => heroConfig.value.metaTitle,
  description: () => heroConfig.value.subtitle
})
</script>

<template>
  <div class="bg-[#9E0B1A] text-white">
    <PageHero
      :key="viewMode"
      :eyebrow="heroConfig.eyebrow"
      :title="heroConfig.title"
      :subtitle="heroConfig.subtitle"
      dark
    />

    <!-- Quick Subpage Switch Bar for Separated Staff / Member Pages -->
    <div class="border-b border-white/20 bg-[#7A0813]">
      <div class="container-editorial flex flex-wrap items-center gap-3 py-3">
        <RouterLink
          to="/roster/staff"
          class="px-4 py-2 min-h-[44px] inline-flex items-center font-display font-black text-xl tracking-wide transition-colors border"
          :class="
            viewMode === 'staff'
              ? 'bg-[#FFC72C] text-[#141414] border-[#FFC72C]'
              : 'bg-[#0F0E0E] text-white border-white/25 hover:border-[#FFC72C] hover:text-[#FFC72C]'
          "
        >
          STAFF
        </RouterLink>
        <RouterLink
          to="/roster/member"
          class="px-4 py-2 min-h-[44px] inline-flex items-center font-display font-black text-xl tracking-wide transition-colors border"
          :class="
            viewMode === 'member'
              ? 'bg-[#FFC72C] text-[#141414] border-[#FFC72C]'
              : 'bg-[#0F0E0E] text-white border-white/25 hover:border-[#FFC72C] hover:text-[#FFC72C]'
          "
        >
          MEMBER
        </RouterLink>
      </div>
    </div>

    <RosterSection :mode="viewMode" :show-header-cta="false" />
  </div>
</template>
