<script setup>
import { ref, watch, nextTick } from 'vue'
import { RouterLink } from 'vue-router'
import schoolLogo from '@/assets/logos/smk-brantas-logo.png'
import { useGsapMatchMedia } from '@/composables/useGsapMatchMedia'
import { useTeamContent } from '@/composables/useTeamContent'
import { splitToChars } from '@/utils/splitChars'

const heroRef = ref(null)
const titleRef = ref(null)
const { siteSettings } = useTeamContent()

let gsapRef = null
let reduceMotionFlag = false

watch(
  () => siteSettings.value.heroTitle,
  async (newTitle) => {
    await nextTick()
    if (!titleRef.value) return
    titleRef.value.dataset.rawText = newTitle
    titleRef.value.textContent = newTitle
    if (!reduceMotionFlag && gsapRef) {
      const chars = splitToChars(titleRef.value)
      gsapRef.from(chars, {
        yPercent: 115,
        duration: 0.55,
        stagger: 0.02,
        ease: 'power3.out'
      })
    }
  }
)

useGsapMatchMedia(heroRef, ({ gsap, conditions }) => {
  gsapRef = gsap
  reduceMotionFlag = conditions.reduceMotion
  if (conditions.reduceMotion) return

  const chars = splitToChars(titleRef.value)

  const tl = gsap.timeline({ delay: 0.32, defaults: { ease: 'power3.out' } })

  tl.from(chars, {
    yPercent: 115,
    duration: 0.65,
    stagger: 0.025
  })
    .from(
      '.hero-brush',
      {
        scale: 0.84,
        autoAlpha: 0,
        duration: 0.55
      },
      '-=0.45'
    )
    .from(
      '.hero-teaser',
      {
        y: 22,
        autoAlpha: 0,
        duration: 0.5,
        ease: 'power2.out'
      },
      '-=0.3'
    )

  if (conditions.isDesktop) {
    gsap.to('.hero-spotlight-ring', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: heroRef.value,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    })
  }
})
</script>

<template>
  <section
    ref="heroRef"
    class="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#0F0E0E] text-white"
  >
    <div class="absolute inset-0 pointer-events-none select-none">
      <div
        class="hero-spotlight-ring absolute inset-0"
        style="background: radial-gradient(circle at 50% 42%, rgba(158, 11, 26, 0.58) 0%, rgba(15, 14, 14, 0.94) 68%, #0F0E0E 100%);"
      />
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[68vw] h-[68vw] max-w-[780px] max-h-[780px] border border-[#FFC72C]/15 rotate-45"
      />
    </div>

    <div class="h-24 shrink-0" />

    <div class="relative z-10 container-editorial flex-1 flex flex-col items-center justify-center text-center py-8">
      <div class="relative inline-flex items-center justify-center max-w-5xl">
        <span
          aria-hidden="true"
          class="hero-brush font-brush text-[#FFC72C] text-[clamp(3.6rem,11vw,9rem)] -rotate-6 select-none pointer-events-none absolute inset-0 flex items-center justify-center opacity-95 z-0"
          style="text-shadow: 0 8px 30px rgba(15, 14, 14, 0.9);"
        >
          {{ siteSettings.heroBrush }}
        </span>

        <h1
          ref="titleRef"
          class="hero-title relative z-10 font-display text-hero text-white drop-shadow-[0_10px_25px_rgba(0,0,0,0.85)]"
        >
          {{ siteSettings.heroTitle }}
        </h1>
      </div>
    </div>

    <div class="hero-teaser relative z-20 container-editorial pb-12 sm:pb-14 text-center">
      <RouterLink
        to="/next-comp"
        class="group inline-flex flex-col items-center gap-1.5 min-h-[44px] py-1"
      >
        <p class="font-body font-bold text-[11px] sm:text-xs uppercase tracking-[0.2em] text-[#FFC72C]">
          {{ siteSettings.heroEyebrow }}
        </p>
        <div class="inline-flex items-center justify-center gap-3 sm:gap-4">
          <img
            :src="schoolLogo"
            alt=""
            aria-hidden="true"
            width="28"
            height="28"
            class="w-6 h-6 sm:w-7 sm:h-7 object-contain shrink-0"
          />
          <p class="font-display font-black text-2xl sm:text-4xl text-white tracking-wide group-hover:text-[#FFC72C] transition-colors">
            {{ siteSettings.heroTeaser }}
          </p>
        </div>
      </RouterLink>
    </div>

    <div
      aria-hidden="true"
      class="absolute bottom-0 left-0 w-24 h-20 sm:w-40 sm:h-28 md:w-56 md:h-36 bg-[#9E0B1A] diag-cut-left z-10 pointer-events-none"
    />
    <div
      aria-hidden="true"
      class="absolute bottom-0 right-0 w-24 h-20 sm:w-40 sm:h-28 md:w-56 md:h-36 bg-[#9E0B1A] diag-cut-right z-10 pointer-events-none"
    />
  </section>
</template>
