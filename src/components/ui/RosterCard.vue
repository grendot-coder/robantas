<script setup>
import { computed, ref } from 'vue'
import RosterAvatarSvg from '@/components/ui/RosterAvatarSvg.vue'

const props = defineProps({
  member: { type: Object, required: true }
})

const emit = defineEmits(['select'])
const photoBroken = ref(false)

const displayName = computed(() => {
  const first = props.member.firstName?.trim() || ''
  const last = props.member.lastName?.trim() || ''
  if (!first) return last
  if (!last) return first
  return `${first} ${last}`
})
</script>

<template>
  <article
    class="roster-card group relative bg-[#0F0E0E] border border-white/15 hover:border-[#FFC72C] transition-colors overflow-hidden"
  >
    <button
      type="button"
      :aria-label="`Buka profil ${displayName}`"
      class="w-full text-left block focus-visible:outline-offset-[-3px]"
      @click="emit('select', member)"
    >
      <div class="roster-media-box relative aspect-[3/4] overflow-hidden">
        <div
          class="roster-photo absolute inset-0 w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
        >
          <img
            v-if="member.photoUrl && !photoBroken"
            :src="member.photoUrl"
            :alt="displayName"
            width="600"
            height="800"
            loading="lazy"
            class="roster-portrait w-full h-full object-cover object-top"
            @error="photoBroken = true"
          />
          <div v-else class="w-full h-full pt-10 px-4 flex items-end justify-center">
            <RosterAvatarSvg :variant="member.avatarVariant" />
          </div>

          <div
            class="absolute inset-0 bg-gradient-to-t from-[#0F0E0E] via-[#0F0E0E]/45 to-transparent pointer-events-none"
          />
        </div>

        <div class="roster-name-frame absolute inset-x-0 bottom-0 z-20 p-5 sm:p-6">
          <div class="overflow-hidden mb-2.5 flex items-center gap-2.5">
            <span
              class="roster-num inline-block px-2.5 py-0.5 bg-[#FFC72C] text-[#141414] font-display font-black text-xl sm:text-2xl leading-none"
            >
              {{ member.num }}
            </span>
            <span class="font-body font-bold text-[11px] uppercase tracking-[0.18em] text-[#FFC72C]">
              {{ member.squadLabel }}
            </span>
          </div>

          <h3
            class="font-display font-black text-3xl sm:text-4xl text-white leading-[0.88] group-hover:text-[#FFC72C] transition-colors"
          >
            {{ displayName }}
          </h3>

          <div
            class="mt-2.5 pt-2.5 border-t border-white/15 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/80"
          >
            <span class="truncate">{{ member.role }}</span>
            <span
              aria-hidden="true"
              class="text-[#FFC72C] text-base leading-none shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              ↗
            </span>
          </div>
        </div>
      </div>
    </button>
  </article>
</template>

<style scoped>
.roster-media-box {
  background-color: #160d0e;
  background-image:
    radial-gradient(circle at 50% 24%, rgba(158, 11, 26, 0.28) 0%, rgba(15, 14, 14, 0.9) 76%),
    repeating-linear-gradient(
      -45deg,
      rgba(255, 199, 44, 0.04) 0px,
      rgba(255, 199, 44, 0.04) 1px,
      transparent 1px,
      transparent 18px
    );
}

.roster-portrait {
  filter: grayscale(100%) contrast(1.14) brightness(0.92);
  transition: transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), filter 0.4s ease;
}

.roster-card:hover .roster-portrait {
  filter: grayscale(20%) contrast(1.1) brightness(0.98);
}
</style>
