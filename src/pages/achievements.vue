<script setup>
import { usePageMeta } from '@/composables/usePageMeta'
import { futureSlot } from '@/data/achievements'
import { useTeamContent } from '@/composables/useTeamContent'
import ActionButton from '@/components/ui/ActionButton.vue'
import PageHero from '@/components/ui/PageHero.vue'

usePageMeta({
  title: 'Achievements',
  description: 'Catatan resmi pencapaian Ekskul Robotik SMK Brantas Karangkates (Tim Neko & Tim Leko): 30 dari 210 poin pada pertandingan pertama dalam 10 tahun.'
})

const { achievementsList } = useTeamContent()

function getPercent(item) {
  const max = item.maxScore || 1
  return ((item.score / max) * 100).toFixed(1)
}
</script>

<template>
  <div class="bg-white text-[#141414]">
    <PageHero
      eyebrow="REKAM JEJAK JUJUR | TIM NEKO & TIM LEKO"
      title="ACHIEVEMENTS"
      subtitle="Halaman ini mencatat hasil resmi yang benar-benar diraih oleh ekstrakurikuler robotik SMK Brantas Karangkates."
    />

    <section class="container-editorial py-16 lg:py-24 max-w-4xl space-y-8">
      <article
        v-for="item in achievementsList"
        :key="item.id || item.headline"
        class="bg-[#0F0E0E] text-white p-8 sm:p-12 border-t-4 border-[#FFC72C]"
      >
        <p class="font-brush text-[#FFC72C] text-3xl sm:text-4xl -rotate-2 mb-2">
          {{ item.subtitle }}
        </p>
        <h2 class="font-display font-black text-white text-[clamp(4rem,10vw,7.5rem)] leading-[0.86]">
          {{ item.headline }}
        </h2>

        <div class="mt-6 mb-6">
          <div class="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#FFC72C] mb-2">
            <span>{{ item.squads }}</span>
            <span>{{ getPercent(item) }}% DARI {{ item.maxScore }} POIN</span>
          </div>
          <div class="h-3.5 w-full bg-white/15 border border-white/25 overflow-hidden">
            <div class="h-full bg-[#FFC72C]" :style="{ width: `${getPercent(item)}%` }" />
          </div>
        </div>

        <p class="font-body text-base text-white/85 leading-relaxed">
          {{ item.note }}
        </p>

        <div class="mt-8 flex flex-wrap gap-3">
          <ActionButton to="/next-comp" variant="secondary" size="md">
            CEK NEXT COMP
          </ActionButton>
          <ActionButton to="/news" variant="outline-light" size="md">
            BACA KABAR TIM
          </ActionButton>
        </div>
      </article>

      <div class="border border-[#141414]/20 bg-[#F6F7F9] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p class="font-body text-xs font-bold uppercase tracking-[0.2em] text-[#9E0B1A]">
            {{ futureSlot.label }}
          </p>
          <p class="font-body text-sm sm:text-base text-[#404650] mt-1">
            {{ futureSlot.note }}
          </p>
        </div>
        <span class="inline-block bg-[#FFC72C] text-[#141414] font-display font-black text-xl px-4 py-1.5 shrink-0">
          {{ futureSlot.status }}
        </span>
      </div>
    </section>

    <!-- Colored Pre-Footer Buffer Block -->
    <section class="bg-[#9E0B1A] chevron-watermark text-white py-20 lg:py-28 border-t-4 border-[#FFC72C]">
      <div class="container-editorial flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p class="font-body text-xs font-bold uppercase tracking-[0.2em] text-[#FFC72C]">
            LANGKAH BERIKUTNYA
          </p>
          <h2 class="font-display font-black text-4xl sm:text-5xl text-white leading-[0.9] mt-2">
            PERSIAPAN MENUJU NEXT COMP
          </h2>
        </div>
        <ActionButton to="/next-comp" variant="secondary" size="lg">
          BUKA NEXT COMP
        </ActionButton>
      </div>
    </section>
  </div>
</template>
