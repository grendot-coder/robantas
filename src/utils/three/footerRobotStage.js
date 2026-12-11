import * as THREE from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  buildLineFollowerRobot,
  ROBOT_SCALE,
  ROBOT_WHEEL_RADIUS
} from '@/utils/three/lineFollowerModel'

/**
 * Standalone Three.js + Speed-Streak controller for the footer stage.
 * Renders the LineFollower3D robot strictly top-down (-Z pointing 12 o'clock),
 * driving in smoothly from below when #site-footer covers 3/4 of the viewport.
 */
export function mountFooterRobotStage({
  footerEl,
  stageEl,
  streaksCanvas,
  reduceMotion = false,
  onRevChange = () => {},
  onWebglError = () => {}
}) {
  if (typeof window === 'undefined' || !footerEl || !streaksCanvas) {
    return {
      triggerPulse: () => {},
      resetForRoute: () => {},
      dispose: () => {}
    }
  }

  /* 1. Vertical Motion-Blur Speed Streaks (Right 25vw band) */
  const sCtx = streaksCanvas.getContext('2d')
  const streakState = { intensity: 0, speed: 0 }
  const streaks = Array.from({ length: 22 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    len: 0.18 + Math.random() * 0.34,
    w: i % 3 === 0 ? 2.6 : 1.3,
    speed: 0.9 + Math.random() * 1.4,
    color: i % 2 === 0 ? '#FFC72C' : '#FFFFFF'
  }))

  function resizeStreaks() {
    if (!streaksCanvas || !sCtx) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = streaksCanvas.clientWidth || 1
    const h = streaksCanvas.clientHeight || 1
    streaksCanvas.width = Math.floor(w * dpr)
    streaksCanvas.height = Math.floor(h * dpr)
    sCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  const streaksResizeObserver = new ResizeObserver(resizeStreaks)
  streaksResizeObserver.observe(streaksCanvas)
  resizeStreaks()

  function drawStreaks(dt) {
    if (!sCtx) return
    const w = streaksCanvas.clientWidth || 1
    const h = streaksCanvas.clientHeight || 1
    sCtx.clearRect(0, 0, w, h)
    if (streakState.intensity <= 0.005) return

    for (const s of streaks) {
      s.y += s.speed * streakState.speed * dt
      if (s.y > 1.3) {
        s.y = -s.len
        s.x = Math.random()
      }
      sCtx.globalAlpha = streakState.intensity * (s.color === '#FFC72C' ? 0.72 : 0.38)
      sCtx.fillStyle = s.color
      sCtx.fillRect(s.x * w, s.y * h, s.w, s.len * h)
    }
    sCtx.globalAlpha = 1
  }

  /* 2. Three.js Line Follower Scene */
  let renderer = null
  try {
    if (stageEl) {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      })
    }
  } catch {
    onWebglError()
    renderer = null
  }

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
  camera.up.set(0, 0, -1)

  const ROBOT_WID = 14.8 * ROBOT_SCALE
  const BASE_CAM_Y = 28.5 * ROBOT_SCALE
  const START_Z = 26 * ROBOT_SCALE
  const PARK_Z = 0.035

  let bot = null
  let stageResizeObserver = null
  let visibilityObserver = null
  let isFooterVisible = false
  let rafId = null
  let driveTl = null
  let pulseTl = null
  let isParked = reduceMotion
  let isPulsing = false
  let prevZ = reduceMotion ? PARK_Z : START_Z
  let extraWheelVel = 0
  let lastFrameMs = performance.now()

  if (renderer && stageEl) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFShadowMap
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    stageEl.appendChild(renderer.domElement)

    scene.add(new THREE.HemisphereLight('#ffffff', '#334155', 1.35))

    const sun = new THREE.DirectionalLight('#ffffff', 2.3)
    sun.position.set(0.8, 4.5, 1.2)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    Object.assign(sun.shadow.camera, {
      near: 0.5,
      far: 14,
      left: -2.4,
      right: 2.4,
      top: 2.4,
      bottom: -2.4
    })
    sun.shadow.bias = -0.0005
    scene.add(sun)

    bot = buildLineFollowerRobot()
    bot.robot.rotation.set(0, 0, 0)
    bot.robot.position.set(0, 0, reduceMotion ? PARK_Z : START_Z)
    scene.add(bot.robot)

    bot.sensorLeds.forEach((led, i) => {
      const isCenter = i >= 5 && i <= 8
      led.color.set(isCenter ? '#9E0B1A' : '#451a03')
      led.emissive.set(isCenter ? '#ef4444' : '#FFC72C')
      led.emissiveIntensity = isCenter ? 1.8 : 0.35
    })

    const floorMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 12),
      new THREE.ShadowMaterial({ opacity: 0.28 })
    )
    floorMesh.rotation.x = -Math.PI / 2
    floorMesh.position.set(0, -0.005, 0)
    floorMesh.receiveShadow = true
    scene.add(floorMesh)

    function updateCameraFraming() {
      if (!stageEl || !renderer) return
      const w = stageEl.clientWidth || 1
      const h = stageEl.clientHeight || 1
      const aspect = w / h
      camera.aspect = aspect

      const vFovRad = THREE.MathUtils.degToRad(camera.fov)
      const tanHalfV = Math.tan(vFovRad / 2)
      const camYForWidth = (ROBOT_WID / 0.86) / (2 * tanHalfV * aspect)
      const camY = Math.max(BASE_CAM_Y, camYForWidth)

      camera.position.set(0, camY, 0)
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }

    stageResizeObserver = new ResizeObserver(updateCameraFraming)
    stageResizeObserver.observe(stageEl)
    updateCameraFraming()
  }

  function triggerDriveIn() {
    if (!bot || reduceMotion) return
    if (driveTl) driveTl.kill()
    isParked = false
    prevZ = bot.robot.position.z

    driveTl = gsap.timeline({
      onComplete: () => {
        isParked = true
        if (bot) {
          bot.robot.position.set(0, 0, PARK_Z)
          bot.robot.rotation.set(0, 0, 0)
        }
      }
    })

    driveTl.to(
      bot.robot.position,
      {
        z: PARK_Z,
        duration: 1.45,
        ease: 'power3.out',
        onUpdate: () => {
          if (!bot) return
          const deltaZ = prevZ - bot.robot.position.z
          prevZ = bot.robot.position.z
          for (const wh of bot.wheels) wh.rotation.x -= deltaZ / ROBOT_WHEEL_RADIUS
        }
      },
      0
    )

    driveTl.fromTo(
      streakState,
      { intensity: 0.9, speed: 3.4 },
      { intensity: 0, speed: 0, duration: 1.45, ease: 'power3.out' },
      0
    )
  }

  function triggerDriveReset() {
    if (!bot || reduceMotion) return
    if (driveTl) driveTl.kill()
    isParked = false
    prevZ = bot.robot.position.z

    driveTl = gsap.to(bot.robot.position, {
      z: START_Z,
      duration: 0.55,
      ease: 'power2.in',
      onUpdate: () => {
        if (!bot) return
        const deltaZ = prevZ - bot.robot.position.z
        prevZ = bot.robot.position.z
        for (const wh of bot.wheels) wh.rotation.x -= deltaZ / ROBOT_WHEEL_RADIUS
      }
    })
    gsap.to(streakState, { intensity: 0, speed: 0, duration: 0.25 })
  }

  function triggerPulse() {
    if (!bot || !isParked || isPulsing || reduceMotion) return
    isPulsing = true
    onRevChange(true)

    if (pulseTl) pulseTl.kill()
    const rev = { v: 2.6 }

    pulseTl = gsap.timeline({
      onComplete: () => {
        isPulsing = false
        onRevChange(false)
        extraWheelVel = 0
      }
    })

    pulseTl
      .to(
        rev,
        {
          v: 0,
          duration: 1.0,
          ease: 'power2.out',
          onUpdate: () => {
            extraWheelVel = rev.v
          }
        },
        0
      )
      .fromTo(
        streakState,
        { intensity: 0.9, speed: 3.6 },
        { intensity: 0, speed: 0, duration: 1.0, ease: 'power2.out' },
        0
      )
  }

  /* 3. ScrollTrigger: Drive-In after 3/4 page covered (top reaches 25% of viewport) */
  const mm = gsap.matchMedia()
  mm.add(
    {
      all: '(min-width: 0px)',
      reduceMotion: '(prefers-reduced-motion: reduce)'
    },
    (context) => {
      if (context.conditions?.reduceMotion) {
        if (bot) {
          bot.robot.position.set(0, 0, PARK_Z)
          bot.robot.rotation.set(0, 0, 0)
        }
        isParked = true
        return
      }

      ScrollTrigger.create({
        trigger: footerEl,
        start: 'top 25%',
        invalidateOnRefresh: true,
        onEnter: () => triggerDriveIn(),
        onLeaveBack: () => triggerDriveReset()
      })
    },
    footerEl
  )

  function resetForRoute() {
    ScrollTrigger.refresh()
    if (!bot || reduceMotion) return
    const rect = footerEl.getBoundingClientRect()
    const inTriggerZone = rect.top <= window.innerHeight * 0.25
    if (inTriggerZone) {
      if (!isParked) triggerDriveIn()
    } else {
      if (driveTl) driveTl.kill()
      isParked = false
      bot.robot.position.set(0, 0, START_Z)
      prevZ = START_Z
      streakState.intensity = 0
      streakState.speed = 0
    }
  }

  function animate(nowMs) {
    if (!isFooterVisible) {
      rafId = null
      return
    }
    rafId = requestAnimationFrame(animate)

    const dt = Math.min((nowMs - lastFrameMs) / 1000, 0.05)
    lastFrameMs = nowMs

    drawStreaks(dt)

    if (bot && renderer) {
      if (extraWheelVel > 0.005) {
        for (const wh of bot.wheels) {
          wh.rotation.x -= (extraWheelVel / ROBOT_WHEEL_RADIUS) * dt
        }
      }

      bot.robot.position.x = 0
      bot.robot.rotation.set(0, 0, 0)
      renderer.render(scene, camera)
    }
  }

  visibilityObserver = new IntersectionObserver(
    (entries) => {
      isFooterVisible = entries[0]?.isIntersecting ?? false
      if (isFooterVisible && rafId === null) {
        lastFrameMs = performance.now()
        rafId = requestAnimationFrame(animate)
      }
    },
    { threshold: 0.01 }
  )
  visibilityObserver.observe(footerEl)

  return {
    triggerPulse,
    resetForRoute,
    dispose() {
      if (rafId !== null) cancelAnimationFrame(rafId)
      driveTl?.kill()
      pulseTl?.kill()
      mm.revert()
      streaksResizeObserver.disconnect()
      stageResizeObserver?.disconnect()
      visibilityObserver?.disconnect()

      if (renderer) {
        scene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry.dispose()
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material]
            mats.forEach((m) => m.dispose())
          }
        })
        bot?.screenTex.dispose()
        renderer.dispose()
        renderer.domElement.remove()
      }
    }
  }
}
