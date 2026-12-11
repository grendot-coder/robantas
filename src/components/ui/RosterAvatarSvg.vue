<script setup>
defineProps({
  variant: {
    type: String,
    default: 'visor',
    validator: (v) => ['visor', 'goggles', 'coder', 'mentor'].includes(v)
  }
})
</script>

<template>
  <!-- Simple Duotone Crimson / Gold / Carbon Avatar Placeholder -->
  <svg
    viewBox="0 0 260 300"
    preserveAspectRatio="xMidYMax meet"
    class="w-full h-full block"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <circle cx="130" cy="112" r="74" fill="#9E0B1A" fill-opacity="0.32" />

    <!-- Shoulders / Team Jersey -->
    <path
      d="M24 300 C32 224 68 204 130 204 C192 204 228 224 236 300 Z"
      fill="#1A1314"
      stroke="#FFC72C"
      stroke-width="2.5"
    />
    <path d="M98 205 L130 248 L162 205" stroke="#FFC72C" stroke-width="2" fill="#0F0E0E" />

    <!-- Neck & Head Silhouette -->
    <rect x="112" y="166" width="36" height="42" fill="#261416" />
    <path
      d="M84 114 C84 74 102 58 130 58 C158 58 176 74 176 114 C176 154 156 178 130 178 C104 178 84 154 84 114 Z"
      fill="#261416"
      stroke="#FFC72C"
      stroke-width="2"
    />

    <!-- Variant: Visor -->
    <template v-if="variant === 'visor'">
      <path d="M82 98 H178 L170 122 H90 Z" fill="#0F0E0E" stroke="#FFC72C" stroke-width="3" />
      <path d="M98 110 H124 L130 104 H160" stroke="#FFC72C" stroke-width="2" />
    </template>

    <!-- Variant: Safety Goggles -->
    <template v-else-if="variant === 'goggles'">
      <rect x="86" y="96" width="40" height="24" fill="#0F0E0E" stroke="#FFC72C" stroke-width="3" />
      <rect x="134" y="96" width="40" height="24" fill="#0F0E0E" stroke="#FFC72C" stroke-width="3" />
      <line x1="126" y1="108" x2="134" y2="108" stroke="#FFC72C" stroke-width="3" />
      <path d="M92 102 L106 102" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2" />
      <path d="M140 102 L154 102" stroke="#FFFFFF" stroke-opacity="0.65" stroke-width="2" />
    </template>

    <!-- Variant: Mentor / Guru Pembina -->
    <template v-else-if="variant === 'mentor'">
      <rect x="84" y="96" width="42" height="22" rx="3" fill="#0F0E0E" stroke="#FFC72C" stroke-width="2.5" />
      <rect x="134" y="96" width="42" height="22" rx="3" fill="#0F0E0E" stroke="#FFC72C" stroke-width="2.5" />
      <line x1="126" y1="106" x2="134" y2="106" stroke="#FFC72C" stroke-width="2.5" />
      <path d="M104 205 L130 264 L156 205" stroke="#FFC72C" stroke-width="2.5" fill="#9E0B1A" fill-opacity="0.45" />
      <circle cx="174" cy="242" r="10" fill="#FFC72C" />
      <circle cx="174" cy="242" r="4" fill="#0F0E0E" />
    </template>

    <!-- Variant: Coder Headphones -->
    <template v-else>
      <path d="M74 118 C74 62 96 44 130 44 C164 44 186 62 186 118" stroke="#FFC72C" stroke-width="5" />
      <rect x="68" y="104" width="14" height="36" fill="#FFC72C" />
      <rect x="178" y="104" width="14" height="36" fill="#FFC72C" />
      <path d="M108 244 L94 258 L108 272" stroke="#FFC72C" stroke-width="3" />
      <path d="M152 244 L166 258 L152 272" stroke="#FFC72C" stroke-width="3" />
    </template>
  </svg>
</template>
