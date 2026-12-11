<script setup>
import { ref } from 'vue'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { splitToChars } from '@/utils/splitChars'

defineProps({
  title: { type: String, required: true },
  eyebrow: { type: String, default: '' },
  brush: { type: String, default: '' },
  inverse: { type: Boolean, default: false }
})

const rootRef = ref(null)
const headingRef = ref(null)

useGsapMatchMedia(rootRef, ({ gsap, conditions }) => {
  if (conditions.reduceMotion || !headingRef.value) return

  const chars = splitToChars(headingRef.value)
  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: rootRef.value,
      start: 'top 90%',
      once: true
    }
  })

  tl.from(chars, {
    yPercent: 115,
    duration: 0.6,
    stagger: 0.025,
    ease: 'power3.out'
  }).from(
    '.section-underline',
    {
      scaleX: 0,
      transformOrigin: 'left center',
      duration: 0.45,
      ease: 'power2.out'
    },
    '-=0.35'
  )
})
</script>

<template>
  <div ref="rootRef" class="relative inline-block">
    <p
      v-if="eyebrow"
      class="font-body text-xs sm:text-sm font-bold uppercase tracking-[0.2em] mb-2"
      :class="inverse ? 'text-[#FFC72C]' : 'text-[#9E0B1A]'"
    >
      {{ eyebrow }}
    </p>

    <div class="relative inline-block">
      <span
        v-if="brush"
        aria-hidden="true"
        class="font-brush text-[#FFC72C] text-3xl sm:text-4xl md:text-5xl -rotate-3 block -mb-2 select-none relative z-10"
      >
        {{ brush }}
      </span>
      <h2
        ref="headingRef"
        class="font-display text-section relative z-0"
        :class="inverse ? 'text-white' : 'text-[#9E0B1A]'"
      >
        {{ title }}
      </h2>
      <span
        aria-hidden="true"
        class="section-underline block h-1.5 w-20 bg-[#FFC72C] mt-3"
      />
    </div>
  </div>
</template>
