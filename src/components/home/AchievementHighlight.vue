<script setup>
import { ref, computed } from 'vue'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { useTeamContent } from '@/composables/useTeamContent'
import { splitToChars } from '@/utils/splitChars'
import ActionButton from '@/components/ui/ActionButton.vue'

const sectionRef = ref(null)
const headlineRef = ref(null)
const { primaryAchievement } = useTeamContent()

const scorePercent = computed(() => {
  const max = primaryAchievement.value.maxScore || 1
  return ((primaryAchievement.value.score / max) * 100).toFixed(1)
})

useGsapMatchMedia(sectionRef, ({ gsap, conditions }) => {
  if (conditions.reduceMotion) return

  const chars = splitToChars(headlineRef.value)

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: sectionRef.value,
      start: 'top 82%',
      once: true
    }
  })

  tl.from('.achievement-brush', {
    scale: 0.85,
    autoAlpha: 0,
    duration: 0.5,
    ease: 'power3.out'
  })
    .from(
      chars,
      {
        yPercent: 115,
        duration: 0.6,
        stagger: 0.025,
        ease: 'power3.out'
      },
      '-=0.3'
    )
    .from(
      '.score-fill-bar',
      {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.85,
        ease: 'power3.out'
      },
      '-=0.3'
    )
    .from(
      '.achievement-copy',
      {
        y: 16,
        autoAlpha: 0,
        duration: 0.45,
        ease: 'power2.out'
      },
      '-=0.4'
    )
})
</script>

<template>
  <section ref="sectionRef" class="relative bg-[#0F0E0E] text-white pt-24 pb-32 lg:pt-32 lg:pb-44 overflow-hidden">
    <div
      class="absolute inset-0 pointer-events-none"
      style="background: radial-gradient(circle at 50% 45%, rgba(158, 11, 26, 0.56) 0%, rgba(15, 14, 14, 0.96) 66%);"
    />

    <div class="relative z-10 container-editorial text-center max-w-4xl mx-auto">
      <p class="achievement-brush font-brush text-[#FFC72C] text-3xl sm:text-4xl md:text-5xl -rotate-2 mb-2">
        {{ primaryAchievement.subtitle }}
      </p>

      <h2 ref="headlineRef" class="font-display font-black text-white text-[clamp(4.2rem,11vw,8.5rem)] leading-[0.86]">
        {{ primaryAchievement.headline }}
      </h2>

      <div class="max-w-md mx-auto mt-6 mb-6 text-left">
        <div class="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-[#FFC72C] mb-2">
          <span>{{ primaryAchievement.squads }}</span>
          <span>{{ scorePercent }}% SKOR MAKSIMAL</span>
        </div>
        <div class="h-3 w-full bg-white/15 border border-white/25 overflow-hidden">
          <div
            class="score-fill-bar h-full bg-[#FFC72C]"
            :style="{ width: `${scorePercent}%` }"
          />
        </div>
      </div>

      <p class="achievement-copy font-body text-sm sm:text-base md:text-lg text-white/85 max-w-2xl mx-auto leading-relaxed mb-8">
        {{ primaryAchievement.note }}
      </p>

      <div class="achievement-copy">
        <ActionButton to="/achievements" variant="secondary" size="lg">
          CATATAN PENCAPAIAN
        </ActionButton>
      </div>
    </div>

    <div
      aria-hidden="true"
      class="absolute bottom-0 left-0 w-24 h-16 sm:w-40 sm:h-24 md:w-52 md:h-32 bg-[#9E0B1A] diag-cut-left z-10 pointer-events-none"
    />
    <div
      aria-hidden="true"
      class="absolute bottom-0 right-0 w-24 h-16 sm:w-40 sm:h-24 md:w-52 md:h-32 bg-[#9E0B1A] diag-cut-right z-10 pointer-events-none"
    />
  </section>
</template>
