<script setup>
import { ref, computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { useTeamContent } from '@/composables/useTeamContent'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import ActionButton from '@/components/ui/ActionButton.vue'

const sectionRef = ref(null)
const { newsItems, loading, error, refreshContent } = useTeamContent()
const leadNews = computed(() => newsItems.value[0] || null)
const secondaryNews = computed(() => newsItems.value.slice(1, 4))
const hasSecondary = computed(() => secondaryNews.value.length > 0)

useGsapMatchMedia(sectionRef, ({ gsap, ScrollTrigger, conditions }) => {
  if (conditions.reduceMotion) return

  gsap.set('.news-card', { y: 32, autoAlpha: 0 })
  gsap.set('.news-media-inner', { yPercent: 100 })

  ScrollTrigger.batch('.news-card', {
    start: 'top 88%',
    once: true,
    onEnter: (batch) => {
      gsap.to(batch, {
        y: 0,
        autoAlpha: 1,
        duration: 0.55,
        stagger: 0.09,
        ease: 'power3.out',
        overwrite: true
      })
      const inners = batch.map((card) => card.querySelector('.news-media-inner')).filter(Boolean)
      if (inners.length) {
        gsap.to(inners, {
          yPercent: 0,
          duration: 0.75,
          stagger: 0.09,
          ease: 'power3.out',
          overwrite: true
        })
      }
    }
  })
})
</script>

<template>
  <section ref="sectionRef" class="relative bg-[#9E0B1A] chevron-watermark text-white py-16 lg:py-24">
    <div class="container-editorial">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
        <SectionTitle
          eyebrow="TIM NEKO & TIM LEKO"
          title="NEWS"
          brush="Kabar Tim"
          inverse
        />
        <ActionButton to="/news" variant="secondary">
          SEMUA BERITA
        </ActionButton>
      </div>

      <!-- Error State (R-27) -->
      <div v-if="error" class="mb-6 p-4 bg-[#0F0E0E] border border-[#FFC72C] flex flex-wrap items-center justify-between gap-4">
        <p class="font-body text-sm text-white">{{ error }}</p>
        <button
          type="button"
          class="px-4 py-2 min-h-[44px] bg-[#FFC72C] text-[#141414] font-display font-black uppercase text-base"
          @click="refreshContent"
        >
          COBA LAGI
        </button>
      </div>

      <!-- Loading State (R-27) -->
      <div v-if="loading && newsItems.length === 0" class="p-10 bg-[#0F0E0E] border border-white/20 text-center">
        <p class="font-body text-white/85">Memuat kabar tim terbaru...</p>
      </div>

      <!-- Empty State (R-27) -->
      <div v-else-if="newsItems.length === 0" class="p-10 bg-[#0F0E0E] border border-white/20 text-center">
        <p class="font-body text-white/85">Belum ada berita tim yang diterbitkan.</p>
      </div>

      <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <article
          v-if="leadNews"
          class="news-card group bg-[#0F0E0E] border border-white/15 overflow-hidden"
          :class="
            hasSecondary
              ? 'lg:col-span-6 flex flex-col justify-between'
              : 'lg:col-span-12 grid grid-cols-1 lg:grid-cols-12'
          "
        >
          <div
            class="relative aspect-[16/10] overflow-hidden bg-[#0F0E0E]"
            :class="{ 'lg:col-span-6 lg:aspect-auto lg:min-h-[340px]': !hasSecondary }"
          >
            <div class="news-media-inner w-full h-full">
              <img
                v-if="leadNews.imageUrl"
                :src="leadNews.imageUrl"
                :alt="leadNews.title"
                width="640"
                height="400"
                loading="lazy"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <svg v-else viewBox="0 0 640 400" class="w-full h-full opacity-75 transition-transform duration-500 group-hover:scale-105" fill="none" aria-hidden="true">
                <rect width="640" height="400" fill="#0F0E0E" />
                <circle cx="320" cy="185" r="120" stroke="#FFC72C" stroke-width="2" stroke-dasharray="10 6" />
                <circle cx="320" cy="185" r="78" stroke="#9E0B1A" stroke-width="4" />
                <path d="M180 185H460M320 65V305" stroke="#FFC72C" stroke-width="1.5" stroke-opacity="0.7" />
                <polygon points="320,125 375,220 265,220" fill="#9E0B1A" fill-opacity="0.65" stroke="#FFC72C" stroke-width="2.5" />
              </svg>
            </div>
            <div class="absolute inset-0 bg-gradient-to-t from-[#0F0E0E] via-[#0F0E0E]/45 to-transparent pointer-events-none" />

            <span class="absolute bottom-0 left-0 bg-[#FFC72C] text-[#141414] font-display font-black uppercase text-base tracking-wider px-3.5 py-1">
              {{ leadNews.category }}
            </span>
          </div>

          <div
            class="p-6 flex-1 flex flex-col justify-between bg-white text-[#141414]"
            :class="{ 'lg:col-span-6 lg:p-8 xl:p-10': !hasSecondary }"
          >
            <div>
              <p class="font-body text-xs font-bold uppercase tracking-widest text-[#404650] mb-2">
                {{ leadNews.date }}
              </p>
              <h3 class="font-display font-black text-3xl sm:text-4xl leading-[0.95] text-[#141414] group-hover:text-[#9E0B1A] group-hover:underline transition-colors">
                {{ leadNews.title }}
              </h3>
              <p class="font-body text-sm sm:text-base text-[#404650] mt-3 leading-relaxed">
                {{ leadNews.excerpt }}
              </p>
            </div>

            <RouterLink
              :to="`/news#${leadNews.id}`"
              class="inline-flex items-center min-h-[44px] font-display font-black text-xl uppercase tracking-wide text-[#9E0B1A] hover:underline mt-5 pt-3 border-t border-[#141414]/15"
            >
              BACA SELENGKAPNYA
            </RouterLink>
          </div>
        </article>

        <div v-if="hasSecondary" class="lg:col-span-6 flex flex-col gap-5">
          <article
            v-for="item in secondaryNews"
            :key="item.id"
            class="news-card group bg-white text-[#141414] border border-white/20 grid grid-cols-1 sm:grid-cols-12 overflow-hidden flex-1"
          >
            <div class="sm:col-span-5 relative aspect-[4/3] sm:aspect-auto bg-[#0F0E0E] overflow-hidden">
              <div class="news-media-inner w-full h-full">
                <img
                  v-if="item.imageUrl"
                  :src="item.imageUrl"
                  :alt="item.title"
                  width="320"
                  height="240"
                  loading="lazy"
                  class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div v-else-if="item.visual === 'circuit'" class="w-full h-full min-h-[150px] bg-[#0F0E0E] relative">
                  <svg viewBox="0 0 320 240" class="w-full h-full opacity-80 transition-transform duration-500 group-hover:scale-105" fill="none" aria-hidden="true">
                    <path d="M20 180 L110 90 L205 125 L295 45" stroke="#FFC72C" stroke-width="3" />
                    <circle cx="110" cy="90" r="12" fill="#9E0B1A" stroke="#FFC72C" stroke-width="3" />
                    <circle cx="205" cy="125" r="12" fill="#9E0B1A" stroke="#FFC72C" stroke-width="3" />
                    <circle cx="295" cy="45" r="9" fill="#FFC72C" />
                    <rect x="35" y="40" width="90" height="45" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5" />
                  </svg>
                </div>
                <div
                  v-else
                  class="w-full h-full min-h-[150px] p-4 flex flex-col justify-between bg-[#0F0E0E] text-white border-r border-[#FFC72C]/25"
                >
                  <span class="font-brush text-[#FFC72C] text-base -rotate-2">Brantas Log</span>
                  <p class="font-display font-black text-2xl leading-[0.92] text-[#FFC72C] line-clamp-3">
                    {{ item.title }}
                  </p>
                </div>
              </div>

              <span class="absolute bottom-0 left-0 bg-[#FFC72C] text-[#141414] font-display font-black uppercase text-xs tracking-wider px-2.5 py-1">
                {{ item.category }}
              </span>
            </div>

            <div class="sm:col-span-7 p-4 sm:p-5 flex flex-col justify-between">
              <div>
                <p class="font-body text-[11px] font-bold uppercase tracking-widest text-[#404650] mb-1">
                  {{ item.date }}
                </p>
                <h3 class="font-display font-black text-2xl sm:text-3xl leading-[0.95] text-[#141414] group-hover:text-[#9E0B1A] group-hover:underline line-clamp-2 transition-colors">
                  {{ item.title }}
                </h3>
                <p class="font-body text-sm text-[#404650] mt-2 line-clamp-2 leading-relaxed">
                  {{ item.excerpt }}
                </p>
              </div>

              <RouterLink
                :to="`/news#${item.id}`"
                class="inline-flex items-center min-h-[44px] font-display font-black text-lg uppercase tracking-wide text-[#9E0B1A] hover:underline mt-2"
              >
                BUKA CATATAN
              </RouterLink>
            </div>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
