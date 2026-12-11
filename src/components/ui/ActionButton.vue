<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

const props = defineProps({
  to: { type: [String, Object], default: null },
  href: { type: String, default: null },
  variant: {
    type: String,
    default: 'secondary',
    validator: (v) => ['secondary', 'primary', 'outline-light', 'outline-crimson'].includes(v)
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md', 'lg'].includes(v)
  },
  type: { type: String, default: 'button' }
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'primary':
      // Chassis Crimson (#9E0B1A) + Signal Gold (#FFC72C) = 5.35:1 AA
      return 'bg-[#9E0B1A] text-[#FFC72C] border border-[#9E0B1A] hover:bg-[#7A0813] hover:border-[#7A0813] active:scale-[0.98]'
    case 'outline-light':
      return 'bg-transparent text-white border border-white hover:bg-[#FFC72C] hover:text-[#141414] hover:border-[#FFC72C] active:scale-[0.98]'
    case 'outline-crimson':
      return 'bg-transparent text-[#9E0B1A] border border-[#9E0B1A] hover:bg-[#9E0B1A] hover:text-[#FFC72C] active:scale-[0.98]'
    case 'secondary':
    default:
      // Signal Gold (#FFC72C) + Chassis Crimson (#9E0B1A) = 5.35:1 AA
      return 'bg-[#FFC72C] text-[#9E0B1A] border border-[#FFC72C] hover:bg-[#E5B01F] hover:border-[#E5B01F] active:scale-[0.98]'
  }
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-4 py-2.5 min-h-[44px] text-base tracking-wide'
    case 'lg':
      return 'px-7 py-3.5 min-h-[48px] text-2xl tracking-wide'
    case 'md':
    default:
      return 'px-5 py-2.5 min-h-[44px] text-xl tracking-wide'
  }
})

const baseClasses =
  'inline-flex items-center justify-center gap-2 rounded-none font-display font-black uppercase transition-colors duration-200 select-none whitespace-nowrap'
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="[baseClasses, variantClasses, sizeClasses]">
    <slot />
  </RouterLink>
  <a
    v-else-if="href"
    :href="href"
    target="_blank"
    rel="noopener noreferrer"
    :class="[baseClasses, variantClasses, sizeClasses]"
  >
    <slot />
  </a>
  <button v-else :type="type" :class="[baseClasses, variantClasses, sizeClasses]">
    <slot />
  </button>
</template>
