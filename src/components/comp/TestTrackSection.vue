<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { gsap } from 'gsap'
import SectionTitle from '@/components/ui/SectionTitle.vue'
import {
  BOARD_X,
  BOARD_Z,
  createHorizontalTrackCanvas,
  createTrackSampler,
  createRouteQueue,
  sampleRoute
} from '@/utils/three/trackRoutes'
import { buildLineFollowerRobot, ROBOT_WHEEL_RADIUS } from '@/utils/three/lineFollowerModel'

const sectionRef = ref(null)
const canvasHostRef = ref(null)
const simState = ref('IDLE') // 'IDLE' | 'RUNNING' | 'FINISHED'
const elapsedSec = ref(0)
const is3DView = ref(false)
const webglError = ref(false)

const statusLabel = computed(() => {
  if (simState.value === 'RUNNING') return `RUNNING ${elapsedSec.value.toFixed(2).padStart(5, '0')}s`
  if (simState.value === 'FINISHED') return `FINISH ${elapsedSec.value.toFixed(2).padStart(5, '0')}s`
  return 'STATUS: STANDBY'
})

const startButtonLabel = computed(() => {
  if (simState.value === 'RUNNING') return 'RESET'
  if (simState.value === 'FINISHED') return 'START LAGI'
  return 'START'
})

let toggleRunFn = null
let toggleCamFn = null
let cleanupFn = null

const handleStartClick = () => toggleRunFn?.()
const handleCamClick = () => toggleCamFn?.()

onMounted(() => {
  const host = canvasHostRef.value
  const rootEl = sectionRef.value
  if (!host || !rootEl) return

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  let renderer = null
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
  } catch {
    webglError.value = true
    return
  }

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#0F0E0E')

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 120)
  const TOP_CAM_POS = { x: 0, y: 22, z: 2.2 }
  const ANGLED_CAM_POS = { x: -9.5, y: 9.8, z: 14.2 }
  function getTopCamPos() {
    const w = host.clientWidth || 1
    const h = host.clientHeight || 1
    const aspect = w / h
    const yScale = aspect < 1.35 ? Math.min(1.55, 1.35 / aspect) : 1
    return { x: TOP_CAM_POS.x, y: TOP_CAM_POS.y * yScale, z: TOP_CAM_POS.z }
  }
  const initCam = getTopCamPos()
  camera.position.set(initCam.x, initCam.y, initCam.z)

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.08
  host.appendChild(renderer.domElement)

  const controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.07
  // Disable wheel zoom so scrolling the Next Comp page is never trapped
  controls.enableZoom = false
  controls.enablePan = false
  controls.maxPolarAngle = Math.PI / 2 - 0.1
  controls.minPolarAngle = 0.05
  controls.target.set(0, 0, 0)
  controls.update()

  // Lighting
  const hemiLight = new THREE.HemisphereLight('#ffffff', '#334155', 1.15)
  scene.add(hemiLight)

  const keyLight = new THREE.DirectionalLight('#ffffff', 1.85)
  keyLight.position.set(6, 20, 9)
  keyLight.castShadow = true
  keyLight.shadow.mapSize.set(2048, 2048)
  keyLight.shadow.camera.near = 2
  keyLight.shadow.camera.far = 48
  keyLight.shadow.camera.left = -14
  keyLight.shadow.camera.right = 14
  keyLight.shadow.camera.top = 10
  keyLight.shadow.camera.bottom = -10
  keyLight.shadow.bias = -0.0005
  scene.add(keyLight)

  // Track mat from TrackFeature.html mounted on dark slab
  const trackCanvas = createHorizontalTrackCanvas()
  const isDarkTrackAt = createTrackSampler(trackCanvas)
  const trackTex = new THREE.CanvasTexture(trackCanvas)
  trackTex.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
  trackTex.colorSpace = THREE.SRGBColorSpace

  const matMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(BOARD_X, BOARD_Z),
    new THREE.MeshStandardMaterial({ map: trackTex, roughness: 0.86, metalness: 0.02 })
  )
  matMesh.rotation.x = -Math.PI / 2
  matMesh.position.y = 0.003
  matMesh.receiveShadow = true
  scene.add(matMesh)

  const slabMesh = new THREE.Mesh(
    new THREE.BoxGeometry(BOARD_X + 0.6, 0.45, BOARD_Z + 0.6),
    new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.55, metalness: 0.35 })
  )
  slabMesh.position.y = -0.23
  slabMesh.receiveShadow = true
  scene.add(slabMesh)

  // Exact procedural robot from LineFollower3D.vue
  const bot = buildLineFollowerRobot()
  bot.robot.position.set(-10.2, 0.006, 0)
  bot.robot.rotation.y = -Math.PI / 2
  scene.add(bot.robot)

  // Signal Gold trail ribbon
  const MAX_TRAIL = 2200
  const trailPos = new Float32Array(MAX_TRAIL * 2 * 3)
  const trailGeo = new THREE.BufferGeometry()
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3))
  const trailIdx = []
  for (let i = 0; i < MAX_TRAIL - 1; i++) {
    const a = i * 2
    const b = a + 1
    const c = a + 2
    const d = a + 3
    trailIdx.push(a, b, c, b, d, c)
  }
  trailGeo.setIndex(trailIdx)
  trailGeo.setDrawRange(0, 0)

  const trailMesh = new THREE.Mesh(
    trailGeo,
    new THREE.MeshBasicMaterial({ color: '#FFC72C', side: THREE.DoubleSide })
  )
  trailMesh.frustumCulled = false
  scene.add(trailMesh)

  let trailCount = 0
  function resetTrail() {
    trailCount = 0
    trailGeo.setDrawRange(0, 0)
    trailGeo.attributes.position.needsUpdate = true
  }

  function pushTrail(x, z, yaw) {
    if (trailCount >= MAX_TRAIL) return
    const hw = 0.065
    const rx = Math.cos(yaw) * hw
    const rz = -Math.sin(yaw) * hw
    const o = trailCount * 6
    trailPos[o + 0] = x - rx
    trailPos[o + 1] = 0.04
    trailPos[o + 2] = z - rz
    trailPos[o + 3] = x + rx
    trailPos[o + 4] = 0.04
    trailPos[o + 5] = z + rz
    trailCount++
    trailGeo.setDrawRange(0, Math.max(0, (trailCount - 1) * 6))
    trailGeo.attributes.position.needsUpdate = true
  }

  const pickNextRoute = createRouteQueue()
  let activeRoute = null
  let distAlong = 0
  let speed = 0
  let lastTrailDist = -1

  function updateSensorLeds(rx, rz, yaw, now) {
    const cosY = Math.cos(yaw)
    const sinY = Math.sin(yaw)
    const pulse = reduceMotion ? 0.85 : 0.45 + 0.55 * Math.sin(now * 2.4)

    bot.sensorLeds.forEach((led, i) => {
      const off = bot.sensorLocalOffsets[i]
      // Three.js Y-rotation maps local (lx, lz) -> world (lx*cos + lz*sin, -lx*sin + lz*cos)
      const wx = rx + (off.x * cosY + off.z * sinY)
      const wz = rz + (-off.x * sinY + off.z * cosY)
      const detected = isDarkTrackAt(wx, wz)

      if (simState.value === 'IDLE') {
        led.emissiveIntensity = detected ? 2.2 : 0.25 + 0.35 * pulse
      } else {
        led.emissiveIntensity = detected ? 2.8 : 0.08
      }
    })
  }

  function resetToStart() {
    simState.value = 'IDLE'
    activeRoute = null
    distAlong = 0
    speed = 0
    elapsedSec.value = 0
    lastTrailDist = -1
    bot.robot.position.set(-10.2, 0.006, 0)
    bot.robot.rotation.set(0, -Math.PI / 2, 0)
    resetTrail()
    updateSensorLeds(-10.2, 0, -Math.PI / 2, 0)
  }

  function startRun() {
    activeRoute = pickNextRoute()
    simState.value = 'RUNNING'
    distAlong = 0
    speed = 0.6
    elapsedSec.value = 0
    lastTrailDist = -1
    bot.robot.position.set(-10.2, 0.006, 0)
    bot.robot.rotation.set(0, -Math.PI / 2, 0)
    resetTrail()
    pushTrail(-10.2, 0, -Math.PI / 2)
  }

  toggleRunFn = () => {
    if (simState.value === 'RUNNING') resetToStart()
    else startRun()
  }

  toggleCamFn = () => {
    is3DView.value = !is3DView.value
    const targetPos = is3DView.value ? ANGLED_CAM_POS : getTopCamPos()

    if (reduceMotion) {
      camera.position.set(targetPos.x, targetPos.y, targetPos.z)
      controls.target.set(0, 0, 0)
      controls.update()
      return
    }

    gsap.to(camera.position, {
      x: targetPos.x,
      y: targetPos.y,
      z: targetPos.z,
      duration: 0.9,
      ease: 'power3.inOut',
      onUpdate: () => controls.update()
    })
    gsap.to(controls.target, {
      x: 0,
      y: 0,
      z: 0,
      duration: 0.9,
      ease: 'power3.inOut'
    })
  }

  function handleResize() {
    const w = host.clientWidth || 1
    const h = host.clientHeight || 1
    camera.aspect = w / h
    if (!is3DView.value) {
      camera.position.y = getTopCamPos().y
    }
    camera.updateProjectionMatrix()
    renderer.setSize(w, h, false)
  }

  const resizeObserver = new ResizeObserver(handleResize)
  resizeObserver.observe(host)
  handleResize()

  let isVisible = true
  let rafId = null
  const clock = new THREE.Clock()

  function animate() {
    if (!isVisible) {
      rafId = null
      return
    }
    rafId = requestAnimationFrame(animate)

    const dt = Math.min(clock.getDelta(), 0.05)
    const now = clock.elapsedTime

    if (simState.value === 'RUNNING' && activeRoute) {
      elapsedSec.value += dt
      const pose = sampleRoute(activeRoute, distAlong)
      const rem = activeRoute.totalLen - distAlong

      let targetSpeed = 5.4 - Math.min(1, pose.curvature * 1.15) * 3.3
      if (rem < 1.8) targetSpeed = Math.min(targetSpeed, Math.max(0.55, rem * 2.4))

      speed =
        speed < targetSpeed
          ? Math.min(targetSpeed, speed + 9.0 * dt)
          : Math.max(targetSpeed, speed - 12.5 * dt)

      distAlong += speed * dt

      if (distAlong >= activeRoute.totalLen) {
        distAlong = activeRoute.totalLen
        simState.value = 'FINISHED'
        speed = 0
        const end = activeRoute.samples[activeRoute.samples.length - 1]
        bot.robot.position.set(end.x, 0.006, end.z)
        bot.robot.rotation.y = end.yaw
        pushTrail(end.x, end.z, end.yaw)
        updateSensorLeds(end.x, end.z, end.yaw, now)
      } else {
        const next = sampleRoute(activeRoute, distAlong)
        bot.robot.position.set(next.x, 0.006, next.z)
        bot.robot.rotation.y = next.yaw

        const spin = (speed * dt) / ROBOT_WHEEL_RADIUS
        for (const wh of bot.wheels) wh.rotation.x -= spin

        if (distAlong - lastTrailDist >= 0.08) {
          pushTrail(next.x, next.z, next.yaw)
          lastTrailDist = distAlong
        }
        updateSensorLeds(next.x, next.z, next.yaw, now)
      }
    } else {
      updateSensorLeds(bot.robot.position.x, bot.robot.position.z, bot.robot.rotation.y, now)
    }

    controls.update()
    renderer.render(scene, camera)
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      isVisible = entries[0]?.isIntersecting ?? true
      if (isVisible && rafId === null) {
        clock.getDelta()
        animate()
      }
    },
    { threshold: 0.05 }
  )
  intersectionObserver.observe(rootEl)

  updateSensorLeds(-10.2, 0, -Math.PI / 2, 0)
  animate()

  cleanupFn = () => {
    if (rafId !== null) cancelAnimationFrame(rafId)
    resizeObserver.disconnect()
    intersectionObserver.disconnect()
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose()
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
        mats.forEach((m) => m.dispose())
      }
    })
    bot.screenTex.dispose()
    trackTex.dispose()
    controls.dispose()
    renderer.dispose()
    renderer.domElement.remove()
    toggleRunFn = null
    toggleCamFn = null
  }
})

onUnmounted(() => cleanupFn?.())
</script>

<template>
  <section ref="sectionRef" id="test-track" class="relative w-full bg-[#9E0B1A] chevron-watermark text-white pt-20 pb-32 lg:pt-28 lg:pb-44">
    <div class="container-editorial">
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <SectionTitle
          eyebrow="SIMULASI LINE FOLLOWER"
          title="TEST TRACK"
          brush="Live 3D"
          inverse
        />

        <p class="font-body text-sm sm:text-base text-white/85 max-w-md md:text-right leading-snug">
          Klik start buat gimmick web ini. Apa fungsinya? idk.
        </p>
      </div>

      <div class="relative w-full h-[420px] md:h-[540px] bg-[#0F0E0E] border-2 border-white/25 overflow-hidden">
        <div
          v-if="webglError"
          class="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#0F0E0E]"
        >
          <p class="font-display font-black text-3xl text-[#FFC72C]">WEBGL TIDAK TERSEDIA</p>
          <p class="font-body text-sm text-white/80 mt-2 max-w-md">
            Perangkat atau browser Anda belum mendukung rendering WebGL 3D untuk menampilkan lintasan interaktif.
          </p>
        </div>

        <div
          v-else
          ref="canvasHostRef"
          role="img"
          aria-label="Simulasi 3D robot Line Follower melewati lintasan kompetisi Brantas Robotics"
          class="test-track-canvas w-full h-full"
        />

        <div
          v-if="!webglError"
          class="pointer-events-none absolute bottom-4 left-4 md:bottom-5 md:left-5 z-10 bg-[#0F0E0E]/90 border border-white/25 px-3.5 py-2"
        >
          <span class="font-mono text-xs md:text-sm font-medium uppercase tracking-wider text-white">
            {{ statusLabel }}
          </span>
        </div>

        <div
          v-if="!webglError"
          class="absolute bottom-4 right-4 md:bottom-5 md:right-5 z-10 flex items-stretch gap-2"
        >
          <button
            id="btn-track-start"
            type="button"
            class="px-6 md:px-8 py-2.5 min-h-[44px] bg-[#FFC72C] text-[#141414] font-display font-black text-2xl md:text-3xl tracking-wide hover:bg-white transition-colors cursor-pointer"
            @click="handleStartClick"
          >
            {{ startButtonLabel }}
          </button>
          <button
            id="btn-track-cam"
            type="button"
            class="px-4 md:px-6 py-2.5 min-h-[44px] bg-[#0F0E0E] text-white border border-white/40 font-display font-black text-2xl md:text-3xl tracking-wide hover:border-[#FFC72C] hover:text-[#FFC72C] transition-colors cursor-pointer"
            @click="handleCamClick"
          >
            {{ is3DView ? 'TOP VIEW' : '3D VIEW' }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.test-track-canvas {
  cursor: grab;
}
.test-track-canvas:active {
  cursor: grabbing;
}
.test-track-canvas :deep(canvas) {
  display: block;
  width: 100% !important;
  height: 100% !important;
  outline: none;
}
</style>
