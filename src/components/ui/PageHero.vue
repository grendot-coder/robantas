<script setup>
import { ref } from 'vue'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { splitToChars } from '@/utils/splitChars'

defineProps({
  eyebrow: { type: String, required: true },
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  dark: { type: Boolean, default: false }
})

const heroRef = ref(null)
const titleRef = ref(null)

useGsapMatchMedia(heroRef, ({ gsap, conditions }) => {
  if (conditions.reduceMotion || !titleRef.value) return

  const chars = splitToChars(titleRef.value)
  const tl = gsap.timeline({ delay: 0.3, defaults: { ease: 'power3.out' } })

  tl.from(chars, {
    yPercent: 115,
    duration: 0.6,
    stagger: 0.025
  }).from(
    '.page-hero-meta',
    {
      y: 16,
      autoAlpha: 0,
      duration: 0.45,
      stagger: 0.08,
      ease: 'power2.out'
    },
    '-=0.35'
  )
})
</script>

<template>
  <section
    ref="heroRef"
    class="text-white pt-32 pb-16 lg:pt-40 lg:pb-20 clip-diagonal-bottom"
    :class="dark ? 'bg-[#0F0E0E]' : 'bg-[#9E0B1A] chevron-watermark'"
  >
    <div class="container-editorial">
      <p class="page-hero-meta font-body text-xs sm:text-sm font-bold uppercase tracking-[0.2em] text-[#FFC72C] mb-3">
        {{ eyebrow }}
      </p>
      <h1 ref="titleRef" class="font-display text-hero leading-[0.88]">
        {{ title }}
      </h1>
      <p v-if="subtitle" class="page-hero-meta font-body text-white/90 text-base sm:text-lg max-w-2xl mt-4">
        {{ subtitle }}
      </p>
    </div>
  </section>
</template>
