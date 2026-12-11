<script setup>
import { ref, computed, watch, nextTick, onMounted, onUnmounted } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import schoolLogo from '@/assets/logos/smk-brantas-logo.png'
import { navLinks } from '@/data/team'
import { useTeamContent } from '@/composables/useTeamContent'

const route = useRoute()
const { siteSettings } = useTeamContent()

const footerRef = ref(null)
const robotStageRef = ref(null)
const streaksCanvasRef = ref(null)
const webglError = ref(false)
const isRevving = ref(false)
const instagramUrl = 'https://www.instagram.com/roban_tas?knvt=MTR6c2gweWh0cjI5bA=='
const tiktokUrl = ''

const currentYear = computed(() => new Date().getFullYear())

let stageController = null
let isDisposed = false

function scrollToTop() {
  if (typeof window === 'undefined') return
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
}

function onFooterLinkClick(to) {
  if (route.path === to) scrollToTop()
}

function handleStageActivate() {
  stageController?.triggerPulse()
}

watch(
  () => route.fullPath,
  async () => {
    await nextTick()
    setTimeout(() => stageController?.resetForRoute(), 140)
  }
)

onMounted(async () => {
  const footerEl = footerRef.value
  const stageEl = robotStageRef.value
  const streaksCanvas = streaksCanvasRef.value
  if (!footerEl || !streaksCanvas) return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { mountFooterRobotStage } = await import('@/utils/three/footerRobotStage')
  if (isDisposed) return

  stageController = mountFooterRobotStage({
    footerEl,
    stageEl,
    streaksCanvas,
    reduceMotion,
    onRevChange: (revving) => {
      isRevving.value = revving
    },
    onWebglError: () => {
      webglError.value = true
    }
  })

  // Trigger immediately if page opened or scrolled directly onto footer
  stageController.resetForRoute()
})

onUnmounted(() => {
  isDisposed = true
  stageController?.dispose()
  stageController = null
})
</script>

<template>
  <footer ref="footerRef" id="site-footer" class="site-footer">
    <!-- Editorial Left & Middle Columns -->
    <div class="footer-editorial">
      <!-- LEFT COLUMN: Primary Navigation -->
      <div class="footer-col-nav">
        <p class="footer-label">
          <span class="label-dot" aria-hidden="true" />
          <span>NAVIGASI</span>
        </p>
        <nav aria-label="Navigasi footer">
          <ul class="footer-nav-list">
            <li v-for="link in navLinks" :key="link.to">
              <RouterLink
                :to="link.to"
                class="footer-nav-link"
                :class="{ 'is-highlight': link.highlight }"
                @click="onFooterLinkClick(link.to)"
              >
                {{ link.label }}
              </RouterLink>
            </li>
          </ul>
        </nav>
      </div>

      <!-- MIDDLE COLUMN: Team Identity, Squad Shortcuts & Lab Contact -->
      <div class="footer-col-info">
        <div class="info-block">
          <p class="footer-label">
            <span class="label-dot" aria-hidden="true" />
            <span>TIM RESMI</span>
          </p>

          <div class="brand-card">
            <img
              :src="schoolLogo"
              alt="Logo SMK Brantas Karangkates"
              width="52"
              height="52"
              loading="lazy"
              class="brand-logo-img"
            />
            <div>
              <p class="brand-eyebrow">TIM NEKO &amp; TIM LEKO</p>
              <h2 class="brand-title">{{ siteSettings.teamName }}</h2>
              <p class="brand-school">{{ siteSettings.schoolName }}</p>
            </div>
          </div>

          <div class="social-links" aria-label="Media sosial Brantas Robotics">
            <a
              :href="instagramUrl"
              class="social-link"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka Instagram Brantas Robotics"
              title="Instagram"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <rect x="2.25" y="2.25" width="19.5" height="19.5" rx="5" />
                <circle cx="12" cy="12" r="4.25" />
                <circle cx="17.65" cy="6.35" r="1.15" class="social-dot" />
              </svg>
            </a>
            <a
              v-if="tiktokUrl"
              :href="tiktokUrl"
              class="social-link"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Buka TikTok Brantas Robotics"
              title="TikTok"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M16.8 3c.25 2.12 1.38 3.46 3.2 3.78v3.08a8.18 8.18 0 0 1-3.2-.76v6.02a6.35 6.35 0 1 1-5.48-6.28v3.17a3.16 3.16 0 1 0 2.4 3.07V3h3.08Z" />
              </svg>
            </a>
          </div>
        </div>

        <div class="info-block">
          <a :href="`mailto:${siteSettings.email}`" class="contact-email">
            {{ siteSettings.email }}
          </a>
          <p class="contact-address">
            {{ siteSettings.address }}
          </p>
        </div>
      </div>
    </div>

    <!-- Right-Side Stripe Band + Three.js 3D Line Follower Stage -->
    <div class="robot-stage-wrap">
      <!-- Far-Right Vertical Motion-Blur Stripe Band (25vw on desktop) -->
      <div class="stripe-band" aria-hidden="true">
        <div class="stripe-blur-layer" />
        <canvas ref="streaksCanvasRef" class="stripe-streaks-canvas" />
      </div>

      <div
        v-if="!webglError"
        ref="robotStageRef"
        role="button"
        tabindex="0"
        :aria-pressed="isRevving"
        aria-label="Unit 3D Robot Line Follower Brantas Robotics, klik atau tekan Enter untuk memacu roda"
        class="robot-stage"
        @click="handleStageActivate"
        @keydown.enter.prevent="handleStageActivate"
        @keydown.space.prevent="handleStageActivate"
      />
    </div>

    <!-- Bottom-Left Legal & Utility Bar -->
    <div class="footer-legal">
      <span>© {{ currentYear }} {{ siteSettings.teamName }}, SMK BRANTAS KARANGKATES</span>
      <span class="legal-sep" aria-hidden="true">|</span>
      <RouterLink to="/next-comp">NEXT COMP</RouterLink>
      <span class="legal-sep" aria-hidden="true">•</span>
      <RouterLink to="/achievements">PENCAPAIAN</RouterLink>
      <span class="legal-sep" aria-hidden="true">•</span>
      <button type="button" class="legal-top-btn" @click="scrollToTop">
        KE ATAS ↑
      </button>
    </div>
  </footer>
</template>

<style scoped>
/* =========================================================
   JAGUAR-INSPIRED WHITE EDITORIAL FOOTER
   Uses existing tokens: Crimson (#9E0B1A), Signal Gold (#FFC72C),
   Carbon (#0F0E0E), Plus Jakarta Sans & Sofia Sans Extra Condensed
   ========================================================= */
.site-footer {
  position: relative;
  z-index: 10;
  min-height: 100svh;
  background-color: var(--color-surface);
  color: var(--color-primary);
  border-top: 4px solid var(--color-secondary);
  overflow: hidden;
  box-shadow: 0 -24px 64px rgba(0, 0, 0, 0.34);
}

.footer-editorial {
  position: relative;
  z-index: 6;
  width: 100%;
  min-height: 100svh;
  pointer-events: none;
}

.footer-editorial a,
.footer-editorial button {
  pointer-events: auto;
}

.footer-label {
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 18px;
}

.label-dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  background-color: var(--color-primary);
  flex-shrink: 0;
}

/* LEFT COLUMN (~25% width) */
.footer-col-nav {
  position: absolute;
  top: 19vh;
  left: 6%;
  width: 25%;
}

.footer-nav-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.footer-nav-link {
  position: relative;
  font-family: var(--font-body);
  font-size: clamp(1.5rem, 2.25vw, 2.2rem);
  font-weight: 700;
  line-height: 1.48;
  letter-spacing: -0.02em;
  text-transform: uppercase;
  color: var(--color-primary);
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease;
}

.footer-nav-link::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 6px;
  width: 0;
  height: 3px;
  background-color: var(--color-secondary);
  transition: width 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.footer-nav-link:hover,
.footer-nav-link:focus-visible {
  transform: translateX(6px);
  color: var(--color-ink);
}

.footer-nav-link:hover::after,
.footer-nav-link:focus-visible::after {
  width: 100%;
}

.footer-nav-link.is-highlight::after {
  width: 28px;
}

.footer-nav-link.is-highlight:hover::after,
.footer-nav-link.is-highlight:focus-visible::after {
  width: 100%;
}

/* MIDDLE COLUMN (~23% width) */
.footer-col-info {
  position: absolute;
  top: 19vh;
  left: 33.5%;
  width: 23%;
  display: flex;
  flex-direction: column;
  gap: 36px;
}

.brand-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  margin-bottom: 18px;
}

.brand-logo-img {
  width: 48px;
  height: 48px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-eyebrow {
  margin: 0;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--color-primary);
}

.brand-title {
  margin: 2px 0 0;
  font-family: var(--font-display);
  font-size: clamp(2rem, 2.8vw, 2.75rem);
  font-weight: 900;
  line-height: 0.9;
  text-transform: uppercase;
  color: var(--color-ink);
}

.brand-school {
  margin: 4px 0 0;
  font-family: var(--font-body);
  font-size: 12.5px;
  font-weight: 500;
  color: var(--color-ink-muted);
  line-height: 1.4;
}

.social-links {
  display: flex;
  align-items: center;
  gap: 10px;
}

.social-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  color: var(--color-ink);
  transition: color 0.2s ease, transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
}

.social-link svg {
  width: 28px;
  height: 28px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.social-link svg path {
  fill: currentColor;
  stroke: none;
}

.social-link svg .social-dot {
  fill: currentColor;
  stroke: none;
}

.social-link:hover,
.social-link:focus-visible {
  color: var(--color-primary);
  transform: translateY(-3px);
}

.contact-email {
  display: inline-block;
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 700;
  color: var(--color-primary);
  border-bottom: 2px solid var(--color-secondary);
  padding-bottom: 2px;
  margin-bottom: 14px;
  word-break: break-word;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.contact-email:hover,
.contact-email:focus-visible {
  color: var(--color-ink);
  border-bottom-color: var(--color-primary);
}

.contact-address {
  margin: 0;
  font-family: var(--font-body);
  font-size: 13px;
  line-height: 1.65;
  color: var(--color-ink-muted);
}

/* BOTTOM-LEFT LEGAL BAR */
.footer-legal {
  position: absolute;
  bottom: 24px;
  left: 6%;
  z-index: 6;
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--color-ink-muted);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 12px;
  max-width: 48%;
}

.footer-legal a,
.legal-top-btn {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: inherit;
  transition: color 0.2s ease;
}

.footer-legal a:hover,
.legal-top-btn:hover {
  color: var(--color-primary);
}

.legal-top-btn {
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  background: none;
  border: none;
  padding: 0;
}

.legal-sep {
  color: rgba(64, 70, 80, 0.4);
}

/* =========================================================
   RIGHT-SIDE STRIPE BAND + THREE.JS 3D LINE FOLLOWER STAGE (52vw)
   Robot straddles the crisp white / 25vw stripe boundary
   ========================================================= */
.robot-stage-wrap {
  position: absolute;
  top: 0;
  right: 0;
  width: 52vw;
  height: 100%;
  z-index: 5;
  pointer-events: none;
}

.stripe-band {
  position: absolute;
  top: 0;
  right: 0;
  width: 25vw;
  height: 100%;
  z-index: 1;
  overflow: hidden;
  background: linear-gradient(
    90deg,
    #c41628 0%,
    #9e0b1a 18%,
    #ffffff 27%,
    #ffc72c 34%,
    #7a0813 46%,
    #0f0e0e 62%,
    #9e0b1a 78%,
    #58060e 100%
  );
}

.stripe-blur-layer {
  position: absolute;
  inset: -10% -8%;
  background: linear-gradient(
    90deg,
    transparent 0%,
    rgba(255, 255, 255, 0.72) 18%,
    transparent 30%,
    rgba(255, 199, 44, 0.48) 38%,
    transparent 48%,
    rgba(255, 255, 255, 0.28) 62%,
    rgba(15, 14, 14, 0.92) 82%,
    #0f0e0e 100%
  );
  filter: blur(18px);
  pointer-events: none;
}

.stripe-streaks-canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.robot-stage {
  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: auto;
  cursor: pointer;
}

.robot-stage :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
  outline: none;
}

/* =========================================================
   RESPONSIVE TABLET & MOBILE LAYOUT (< 960px)
   ========================================================= */
@media (max-width: 960px) {
  .site-footer {
    min-height: auto;
    display: flex;
    flex-direction: column;
  }

  .footer-editorial {
    min-height: auto;
    padding: 56px 24px 28px;
    display: flex;
    flex-direction: column;
    gap: 36px;
    pointer-events: auto;
  }

  .footer-col-nav,
  .footer-col-info,
  .footer-legal {
    position: static;
    width: 100%;
    max-width: 100%;
  }

  .footer-legal {
    padding: 20px 24px 28px;
    border-top: 1px solid var(--color-border-dark);
    order: 3;
    background-color: var(--color-surface);
  }

  .robot-stage-wrap {
    position: relative;
    width: 100%;
    height: 460px;
    order: 2;
  }

  .stripe-band {
    width: 50%;
    height: 100%;
  }

  .robot-stage {
    position: relative;
    width: 100%;
    height: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .footer-nav-link,
  .footer-nav-link::after,
  .social-link,
  .contact-email {
    transition: none;
  }
}
</style>
