<script setup>
import { usePageMeta } from '@/composables/usePageMeta'
import HeroStage from '@/components/home/HeroStage.vue'
import NewsSection from '@/components/home/NewsSection.vue'
import NextCompHub from '@/components/home/NextCompHub.vue'
import RosterSection from '@/components/home/RosterSection.vue'
import AchievementHighlight from '@/components/home/AchievementHighlight.vue'

usePageMeta({
  title: 'Beranda',
  description:
    'Portal resmi Ekstrakurikuler Robotik SMK Brantas Karangkates (Tim Neko & Tim Leko). Berita tim, Next Comp, Team Roster, dan pencapaian.'
})
</script>

<template>
  <div>
    <HeroStage />
    <NewsSection />
    <NextCompHub />
    <RosterSection />
    <AchievementHighlight />
  </div>
</template>
