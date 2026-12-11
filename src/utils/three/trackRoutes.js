export const BOARD_X = 23.0
export const BOARD_Z = 13.0
export const TEX_W = 2048
export const TEX_H = 1158

/**
 * Generates the exact 23:13 horizontal line follower competition track canvas
 * matching reference/TrackFeature.html.
 */
export function createHorizontalTrackCanvas() {
  const canvas = document.createElement('canvas')
  canvas.width = TEX_W
  canvas.height = TEX_H
  const ctx = canvas.getContext('2d')

  // Crisp arena mat (#F4F6F5)
  ctx.fillStyle = '#F4F6F5'
  ctx.fillRect(0, 0, TEX_W, TEX_H)

  ctx.save()
  ctx.scale(TEX_W / BOARD_X, TEX_H / BOARD_Z)
  ctx.translate(BOARD_X / 2, BOARD_Z / 2)

  const LINE_W = 0.24
  ctx.lineWidth = LINE_W
  ctx.lineCap = 'butt'
  ctx.lineJoin = 'miter'

  const lineV = (vx1, vz1, vx2, vz2, color = '#111315') => {
    ctx.beginPath()
    ctx.strokeStyle = color
    ctx.moveTo(-vz1, vx1)
    ctx.lineTo(-vz2, vx2)
    ctx.stroke()
  }

  const arcV = (vcx, vcz, r, a0, a1, color = '#111315') => {
    ctx.beginPath()
    ctx.strokeStyle = color
    const steps = 28
    for (let i = 0; i <= steps; i++) {
      const ang = a0 + (a1 - a0) * (i / steps)
      const vx = vcx + Math.cos(ang) * r
      const vz = vcz + Math.sin(ang) * r
      const wx = -vz
      const wz = vx
      if (i === 0) ctx.moveTo(wx, wz)
      else ctx.lineTo(wx, wz)
    }
    ctx.stroke()
  }

  // 1. START T-BAR & ENTRY STEM (Left)
  lineV(-0.9, 10.2, 0.9, 10.2)
  lineV(0.0, 10.2, 0.0, 8.4)

  // 2. ENTRY BASE & LOWER-LEFT CURVED D-LOOP
  lineV(-1.0, 8.4, 2.1, 8.4)
  arcV(2.1, 6.5, 1.9, Math.PI / 2, 0)

  // 3. TWO CENTRAL HORIZONTAL SPINES
  lineV(-1.0, 8.4, -1.0, 3.2)
  lineV(0.9, 8.4, 0.9, 3.2)

  // 4. UPPER ENTRY WING
  lineV(-1.0, 6.8, -4.0, 6.8)
  lineV(-4.0, 6.8, -4.0, 5.1)
  arcV(-2.1, 5.1, 1.9, Math.PI, 1.5 * Math.PI)
  lineV(-2.1, 3.2, -1.0, 3.2)

  // 5. LOWER ENTRY WING
  lineV(4.0, 6.5, 4.0, 5.1)
  arcV(2.1, 5.1, 1.9, 0, -Math.PI / 2)
  lineV(2.1, 3.2, -1.0, 3.2)
  lineV(0.9, 5.8, 4.0, 5.8)

  // 6. MIDDLE SECTION + INVERTED BLACK BOX ZONE
  arcV(-2.1, 1.3, 1.9, Math.PI / 2, Math.PI)
  lineV(-4.0, 1.3, -4.0, -2.4)
  lineV(-4.0, -2.4, 2.1, -2.4)
  lineV(0.9, 3.2, 0.9, -2.4)
  lineV(-4.0, 0.4, 4.9, 0.4)
  lineV(4.9, -0.6, 4.9, 1.4)

  // Solid Black Inverted Rectangle: wx in [-1.7, +0.9], wz in [-1.5, +3.3]
  ctx.fillStyle = '#111315'
  ctx.fillRect(-1.7, -1.5, 2.6, 4.8)

  // White Crosshairs inside Inverted Box
  lineV(0.9, -0.9, 0.9, 1.7, '#F4F6F5')
  lineV(-1.5, 0.4, 3.3, 0.4, '#F4F6F5')

  // 7. RIGHT SECTION (Inner Grid + Outer Rounded U-Arch)
  lineV(0.0, -2.4, 0.0, -10.2)
  lineV(-2.1, -2.4, -2.1, -6.7)
  lineV(2.1, -2.4, 2.1, -6.7)
  lineV(-2.1, -6.7, 2.1, -6.7)
  lineV(-4.0, -4.6, 4.0, -4.6)
  lineV(-4.0, -4.6, -4.0, -6.7)
  arcV(-2.1, -6.7, 1.9, Math.PI, 1.5 * Math.PI)
  lineV(-2.1, -8.6, 2.1, -8.6)
  arcV(2.1, -6.7, 1.9, -Math.PI / 2, 0)
  lineV(4.0, -6.7, 4.0, -4.6)

  // 8. FINISH T-BAR (Right)
  lineV(-0.9, -10.2, 0.9, -10.2)

  // Square caps at 90-degree junctions
  const junctions = [
    [-1.0, 8.4],
    [0.9, 8.4],
    [-4.0, 6.8],
    [-4.0, -2.4],
    [2.1, -2.4],
    [-2.1, -6.7],
    [2.1, -6.7],
    [-4.0, -4.6],
    [4.0, -4.6]
  ]
  ctx.fillStyle = '#111315'
  for (const [vx, vz] of junctions) {
    ctx.fillRect(-vz - LINE_W / 2, vx - LINE_W / 2, LINE_W, LINE_W)
  }

  ctx.restore()

  // START (left) & FINISH (right) labels
  ctx.fillStyle = '#111315'
  ctx.font = '800 32px "JetBrains Mono", monospace'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const startX = ((-10.9 + BOARD_X / 2) / BOARD_X) * TEX_W
  const finishX = ((10.9 + BOARD_X / 2) / BOARD_X) * TEX_W
  const centerY = TEX_H / 2

  ctx.save()
  ctx.translate(startX, centerY)
  ctx.rotate(-Math.PI / 2)
  ctx.fillText('START', 0, 0)
  ctx.restore()

  ctx.save()
  ctx.translate(finishX, centerY)
  ctx.rotate(Math.PI / 2)
  ctx.fillText('FINISH', 0, 0)
  ctx.restore()

  return canvas
}

/**
 * Samples pixel luminance at world (wx, wz) so the robot's 14 LED sensors
 * respond accurately to lines and junctions on the board.
 */
export function createTrackSampler(canvas) {
  const ctx = canvas.getContext('2d')
  const { data } = ctx.getImageData(0, 0, TEX_W, TEX_H)

  return function isDarkAt(wx, wz) {
    const px = Math.round(((wx + BOARD_X / 2) / BOARD_X) * TEX_W)
    const py = Math.round(((wz + BOARD_Z / 2) / BOARD_Z) * TEX_H)
    if (px < 0 || px >= TEX_W || py < 0 || py >= TEX_H) return false
    const idx = (py * TEX_W + px) * 4
    return data[idx] < 128
  }
}

const ROUTES_DEF = [
  {
    id: '01',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [-1.0, 8.4] },
      { type: 'line', to: [-1.0, 6.8] },
      { type: 'line', to: [-4.0, 6.8] },
      { type: 'line', to: [-4.0, 5.1] },
      { type: 'arc', cx: -2.1, cz: 5.1, r: 1.9, a0: Math.PI, a1: 1.5 * Math.PI },
      { type: 'line', to: [0.9, 3.2] },
      { type: 'line', to: [0.9, -2.4] },
      { type: 'line', to: [-2.1, -2.4] },
      { type: 'line', to: [-2.1, -4.6] },
      { type: 'line', to: [-4.0, -4.6] },
      { type: 'line', to: [-4.0, -6.7] },
      { type: 'arc', cx: -2.1, cz: -6.7, r: 1.9, a0: Math.PI, a1: 1.5 * Math.PI },
      { type: 'line', to: [0, -8.6] },
      { type: 'line', to: [0, -10.2] }
    ]
  },
  {
    id: '02',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [2.1, 8.4] },
      { type: 'arc', cx: 2.1, cz: 6.5, r: 1.9, a0: Math.PI / 2, a1: 0 },
      { type: 'line', to: [4.0, 5.1] },
      { type: 'arc', cx: 2.1, cz: 5.1, r: 1.9, a0: 0, a1: -Math.PI / 2 },
      { type: 'line', to: [0.9, 3.2] },
      { type: 'line', to: [0.9, -2.4] },
      { type: 'line', to: [2.1, -2.4] },
      { type: 'line', to: [2.1, -6.7] },
      { type: 'line', to: [0, -6.7] },
      { type: 'line', to: [0, -10.2] }
    ]
  },
  {
    id: '03',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [-1.0, 8.4] },
      { type: 'line', to: [-1.0, 3.2] },
      { type: 'line', to: [0.9, 3.2] },
      { type: 'line', to: [0.9, -2.4] },
      { type: 'line', to: [2.1, -2.4] },
      { type: 'line', to: [2.1, -4.6] },
      { type: 'line', to: [4.0, -4.6] },
      { type: 'line', to: [4.0, -6.7] },
      { type: 'arc', cx: 2.1, cz: -6.7, r: 1.9, a0: 0, a1: -Math.PI / 2 },
      { type: 'line', to: [0, -8.6] },
      { type: 'line', to: [0, -10.2] }
    ]
  },
  {
    id: '04',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [0.9, 8.4] },
      { type: 'line', to: [0.9, 5.8] },
      { type: 'line', to: [4.0, 5.8] },
      { type: 'line', to: [4.0, 5.1] },
      { type: 'arc', cx: 2.1, cz: 5.1, r: 1.9, a0: 0, a1: -Math.PI / 2 },
      { type: 'line', to: [-2.1, 3.2] },
      { type: 'arc', cx: -2.1, cz: 1.3, r: 1.9, a0: Math.PI / 2, a1: Math.PI },
      { type: 'line', to: [-4.0, 0.4] },
      { type: 'line', to: [0.9, 0.4] },
      { type: 'line', to: [0.9, -2.4] },
      { type: 'line', to: [-2.1, -2.4] },
      { type: 'line', to: [-2.1, -6.7] },
      { type: 'line', to: [0, -6.7] },
      { type: 'line', to: [0, -10.2] }
    ]
  },
  {
    id: '05',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [0.9, 8.4] },
      { type: 'line', to: [0.9, 3.2] },
      { type: 'line', to: [0.9, -2.4] },
      { type: 'line', to: [0, -2.4] },
      { type: 'line', to: [0, -10.2] }
    ]
  },
  {
    id: '06',
    segments: [
      { type: 'line', to: [0, 8.4] },
      { type: 'line', to: [-1.0, 8.4] },
      { type: 'line', to: [-1.0, 6.8] },
      { type: 'line', to: [-4.0, 6.8] },
      { type: 'line', to: [-4.0, 5.1] },
      { type: 'arc', cx: -2.1, cz: 5.1, r: 1.9, a0: Math.PI, a1: 1.5 * Math.PI },
      { type: 'arc', cx: -2.1, cz: 1.3, r: 1.9, a0: Math.PI / 2, a1: Math.PI },
      { type: 'line', to: [-4.0, -2.4] },
      { type: 'line', to: [2.1, -2.4] },
      { type: 'line', to: [2.1, -4.6] },
      { type: 'line', to: [4.0, -4.6] },
      { type: 'line', to: [4.0, -6.7] },
      { type: 'arc', cx: 2.1, cz: -6.7, r: 1.9, a0: 0, a1: -Math.PI / 2 },
      { type: 'line', to: [0, -8.6] },
      { type: 'line', to: [0, -10.2] }
    ]
  }
]

function buildHorizontalRoute(def) {
  const raw = [{ x: -10.2, z: 0 }]
  for (const seg of def.segments) {
    if (seg.type === 'line') {
      const wx = -seg.to[1]
      const wz = seg.to[0]
      const prev = raw[raw.length - 1]
      if (Math.hypot(wx - prev.x, wz - prev.z) > 0.001) {
        raw.push({ x: wx, z: wz })
      }
    } else if (seg.type === 'arc') {
      const steps = 26
      for (let i = 1; i <= steps; i++) {
        const ang = seg.a0 + (seg.a1 - seg.a0) * (i / steps)
        const vx = seg.cx + Math.cos(ang) * seg.r
        const vz = seg.cz + Math.sin(ang) * seg.r
        raw.push({ x: -vz, z: vx })
      }
    }
  }

  const smooth = [raw[0]]
  const FILLET = 0.18
  for (let i = 1; i < raw.length - 1; i++) {
    const p0 = raw[i - 1]
    const p1 = raw[i]
    const p2 = raw[i + 1]
    const v1x = p1.x - p0.x
    const v1z = p1.z - p0.z
    const v2x = p2.x - p1.x
    const v2z = p2.z - p1.z
    const l1 = Math.hypot(v1x, v1z)
    const l2 = Math.hypot(v2x, v2z)
    if (l1 > 0.01 && l2 > 0.01) {
      const dot = (v1x * v2x + v1z * v2z) / (l1 * l2)
      if (dot < 0.9) {
        const f = Math.min(FILLET, l1 * 0.4, l2 * 0.4)
        const a = { x: p1.x - (v1x / l1) * f, z: p1.z - (v1z / l1) * f }
        const b = { x: p1.x + (v2x / l2) * f, z: p1.z + (v2z / l2) * f }
        for (let s = 0; s <= 8; s++) {
          const t = s / 8
          const mt = 1 - t
          smooth.push({
            x: mt * mt * a.x + 2 * mt * t * p1.x + t * t * b.x,
            z: mt * mt * a.z + 2 * mt * t * p1.z + t * t * b.z
          })
        }
        continue
      }
    }
    smooth.push(p1)
  }
  smooth.push(raw[raw.length - 1])

  let totalLen = 0
  const cum = [0]
  for (let i = 1; i < smooth.length; i++) {
    totalLen += Math.hypot(smooth[i].x - smooth[i - 1].x, smooth[i].z - smooth[i - 1].z)
    cum.push(totalLen)
  }

  const samples = []
  const count = Math.max(2, Math.ceil(totalLen / 0.04))
  let idx = 0
  for (let i = 0; i <= count; i++) {
    const d = (i / count) * totalLen
    while (idx < cum.length - 2 && cum[idx + 1] < d) idx++
    const frac = (d - cum[idx]) / (cum[idx + 1] - cum[idx] || 1e-6)
    samples.push({
      x: smooth[idx].x + (smooth[idx + 1].x - smooth[idx].x) * frac,
      z: smooth[idx].z + (smooth[idx + 1].z - smooth[idx].z) * frac,
      dist: d,
      yaw: -Math.PI / 2,
      curvature: 0
    })
  }

  for (let i = 0; i < samples.length; i++) {
    const a = samples[Math.max(0, i - 1)]
    const b = samples[Math.min(samples.length - 1, i + 1)]
    samples[i].yaw = Math.atan2(-(b.x - a.x), -(b.z - a.z))
  }
  for (let i = 0; i < samples.length; i++) {
    const a = samples[Math.max(0, i - 6)]
    const b = samples[Math.min(samples.length - 1, i + 10)]
    let dy = b.yaw - a.yaw
    while (dy > Math.PI) dy -= 2 * Math.PI
    while (dy < -Math.PI) dy += 2 * Math.PI
    samples[i].curvature = Math.abs(dy)
  }

  return { id: def.id, samples, totalLen }
}

const BUILT_ROUTES = ROUTES_DEF.map(buildHorizontalRoute)

export function createRouteQueue() {
  let bag = []
  let lastIdx = -1

  return function pickNextRoute() {
    if (bag.length === 0) {
      bag = [0, 1, 2, 3, 4, 5]
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        ;[bag[i], bag[j]] = [bag[j], bag[i]]
      }
      if (bag[bag.length - 1] === lastIdx) {
        ;[bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]]
      }
    }
    const next = bag.pop()
    lastIdx = next
    return BUILT_ROUTES[next]
  }
}

export function sampleRoute(route, d) {
  const s = route.samples
  if (d <= 0) return s[0]
  if (d >= route.totalLen) return s[s.length - 1]
  const i = Math.min(s.length - 2, Math.floor((d / route.totalLen) * (s.length - 1)))
  const a = s[i]
  const b = s[i + 1]
  const t = Math.max(0, Math.min(1, (d - a.dist) / (b.dist - a.dist || 1e-6)))
  let dy = b.yaw - a.yaw
  while (dy > Math.PI) dy -= 2 * Math.PI
  while (dy < -Math.PI) dy += 2 * Math.PI
  return {
    x: a.x + (b.x - a.x) * t,
    z: a.z + (b.z - a.z) * t,
    yaw: a.yaw + dy * t,
    curvature: a.curvature + (b.curvature - a.curvature) * t
  }
}
