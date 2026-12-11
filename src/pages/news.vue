<script setup>
import { ref, computed, watch } from 'vue'
import { usePageMeta } from '@/composables/usePageMeta'
import { useTeamContent } from '@/composables/useTeamContent'
import PageHero from '@/components/ui/PageHero.vue'
import ActionButton from '@/components/ui/ActionButton.vue'

usePageMeta({
  title: 'News',
  description: 'Kabar kompetisi, catatan riset Tim Neko & Tim Leko, dan pengumuman Ekskul Robotik SMK Brantas Karangkates.'
})

const { newsItems, loading, error, refreshContent } = useTeamContent()
const activeCategory = ref('SEMUA')

const categories = computed(() => {
  const unique = []
  for (const item of newsItems.value) {
    const cat = item.category?.trim()
    if (cat && !unique.includes(cat)) {
      unique.push(cat)
    }
  }
  return ['SEMUA', ...unique]
})

watch(categories, (nextCats) => {
  if (!nextCats.includes(activeCategory.value)) {
    activeCategory.value = 'SEMUA'
  }
})

const filteredNews = computed(() =>
  activeCategory.value === 'SEMUA'
    ? newsItems.value
    : newsItems.value.filter((item) => item.category === activeCategory.value)
)

const isSinglePost = computed(() => filteredNews.value.length === 1)
</script>

<template>
  <div class="bg-white text-[#141414]">
    <PageHero
      eyebrow="TIM NEKO & TIM LEKO | SMK BRANTAS KARANGKATES"
      title="NEWS"
      subtitle="Arsip laporan pertandingan, catatan bengkel Tim Neko dan Tim Leko, serta pengumuman agenda latihan."
    />

    <section class="container-editorial py-14 lg:py-20">
      <!-- Category filters appear automatically once posts span 2+ categories -->
      <div v-if="categories.length > 2" class="flex flex-wrap gap-2 mb-10">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="px-5 py-2.5 min-h-[44px] border-2 border-[#9E0B1A] font-display font-black uppercase text-xl tracking-wide transition-colors"
          :class="
            activeCategory === cat
              ? 'bg-[#FFC72C] text-[#9E0B1A]'
              : 'bg-white text-[#9E0B1A] hover:bg-[#F6F7F9]'
          "
          @click="activeCategory = cat"
        >
          {{ cat }}
        </button>
      </div>

      <div v-if="error" class="mb-8 p-5 border border-[#9E0B1A] bg-[#F6F7F9] flex flex-wrap items-center justify-between gap-4">
        <p class="font-body text-sm text-[#141414]">{{ error }}</p>
        <button
          type="button"
          class="px-4 py-2 min-h-[44px] bg-[#9E0B1A] text-[#FFC72C] font-display font-black uppercase text-base"
          @click="refreshContent"
        >
          MUAT ULANG
        </button>
      </div>

      <div v-if="loading && filteredNews.length === 0" class="p-10 border border-[#141414]/20 text-center bg-[#F6F7F9]">
        <p class="font-body font-semibold text-[#404650]">Memuat daftar berita...</p>
      </div>

      <div v-else-if="filteredNews.length === 0" class="p-10 border border-[#141414]/20 text-center bg-[#F6F7F9]">
        <p class="font-body font-semibold text-[#404650]">
          Belum ada berita yang diterbitkan saat ini.
        </p>
      </div>

      <div
        v-else
        :class="
          isSinglePost
            ? 'grid grid-cols-1 gap-6'
            : 'grid grid-cols-1 md:grid-cols-2 gap-6'
        "
      >
        <article
          v-for="item in filteredNews"
          :key="item.id"
          :id="item.id"
          class="border border-[#141414]/20 bg-white overflow-hidden scroll-mt-28"
          :class="isSinglePost ? 'grid grid-cols-1 lg:grid-cols-12' : 'flex flex-col'"
        >
          <div
            class="relative aspect-[16/9] bg-[#0F0E0E] overflow-hidden"
            :class="{ 'lg:col-span-6 lg:aspect-auto lg:min-h-[340px]': isSinglePost }"
          >
            <img
              v-if="item.imageUrl"
              :src="item.imageUrl"
              :alt="item.title"
              width="640"
              height="360"
              loading="lazy"
              class="w-full h-full object-cover"
            />
            <svg
              v-else-if="item.visual === 'telemetry'"
              viewBox="0 0 640 360"
              class="w-full h-full opacity-80"
              fill="none"
              aria-hidden="true"
            >
              <rect width="640" height="360" fill="#0F0E0E" />
              <circle cx="320" cy="180" r="110" stroke="#FFC72C" stroke-width="2" stroke-dasharray="10 6" />
              <circle cx="320" cy="180" r="70" stroke="#9E0B1A" stroke-width="4" />
              <polygon points="320,120 375,215 265,215" fill="#9E0B1A" fill-opacity="0.65" stroke="#FFC72C" stroke-width="2.5" />
            </svg>

            <svg
              v-else-if="item.visual === 'circuit'"
              viewBox="0 0 640 360"
              class="w-full h-full opacity-85"
              fill="none"
              aria-hidden="true"
            >
              <rect width="640" height="360" fill="#0F0E0E" />
              <path d="M50 280 L210 140 L390 190 L570 70" stroke="#FFC72C" stroke-width="4" />
              <circle cx="210" cy="140" r="16" fill="#9E0B1A" stroke="#FFC72C" stroke-width="3" />
              <circle cx="390" cy="190" r="16" fill="#9E0B1A" stroke="#FFC72C" stroke-width="3" />
              <circle cx="570" cy="70" r="11" fill="#FFC72C" />
            </svg>

            <div v-else class="w-full h-full p-6 flex flex-col justify-between bg-[#0F0E0E] text-white">
              <span class="font-brush text-[#FFC72C] text-xl -rotate-2">Brantas Log</span>
              <p class="font-display font-black text-4xl leading-[0.92] text-[#FFC72C] line-clamp-2">
                {{ item.title }}
              </p>
              <span class="block h-1.5 w-16 bg-[#9E0B1A]" />
            </div>

            <span class="absolute bottom-0 left-0 bg-[#FFC72C] text-[#141414] font-display font-black text-base px-3 py-1">
              {{ item.category }}
            </span>
          </div>

          <div
            class="p-6 sm:p-8 flex-1 flex flex-col justify-center"
            :class="{ 'lg:col-span-6 lg:p-10': isSinglePost }"
          >
            <p class="font-body text-xs font-bold uppercase tracking-widest text-[#404650] mb-2">
              {{ item.date }}
            </p>
            <h2
              class="font-display font-black leading-[0.95] text-[#141414]"
              :class="isSinglePost ? 'text-4xl sm:text-5xl' : 'text-3xl sm:text-4xl'"
            >
              {{ item.title }}
            </h2>
            <p class="font-body text-sm sm:text-base text-[#404650] mt-3 leading-relaxed">
              {{ item.excerpt }}
            </p>
            <p v-if="item.body" class="font-body text-sm sm:text-base text-[#141414] mt-4 leading-relaxed whitespace-pre-line">
              {{ item.body }}
            </p>
          </div>
        </article>
      </div>
    </section>

    <!-- Colored Pre-Footer Buffer Block -->
    <section class="bg-[#9E0B1A] chevron-watermark text-white py-20 lg:py-28 border-t-4 border-[#FFC72C]">
      <div class="container-editorial flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <p class="font-body text-xs font-bold uppercase tracking-[0.2em] text-[#FFC72C]">
            AGENDA & SIMULASI LINTASAN
          </p>
          <h2 class="font-display font-black text-4xl sm:text-5xl text-white leading-[0.9] mt-2">
            CEK PERSIAPAN NEXT COMP
          </h2>
        </div>
        <ActionButton to="/next-comp" variant="secondary" size="lg">
          BUKA NEXT COMP
        </ActionButton>
      </div>
    </section>
  </div>
</template>
