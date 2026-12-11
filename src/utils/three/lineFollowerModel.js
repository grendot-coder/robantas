import * as THREE from 'three'

export const ROBOT_SCALE = 0.105
export const ROBOT_WHEEL_RADIUS = 1.13 * ROBOT_SCALE

function canvasTexture(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'))
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/**
 * Exact procedural 3D Line Follower robot from reference/LineFollower3D.vue,
 * wrapped in a scaled root group oriented along -Z to match TrackFeature routes.
 */
export function buildLineFollowerRobot() {
  const robotRoot = new THREE.Group()
  const robot = new THREE.Group()
  robot.scale.setScalar(ROBOT_SCALE)
  // Slight Z offset places the robot wheelbase comfortably over the track stem
  robot.position.set(0, 0.004, 0.2)
  robotRoot.add(robot)

  const mat = (color, roughness = 0.6, metalness = 0.1) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness })

  const mBody = mat('#27292d', 0.55, 0.3)
  const mPcb = mat('#4b4f55', 0.5, 0.3)
  const mBlack = mat('#0b0c0e', 0.45)
  const mMetal = mat('#d4d8dd', 0.3, 0.85)
  const mRed = mat('#e11d2e', 0.4)
  const mWhite = mat('#f1f5f9', 0.5)
  const mOrange = mat('#d9653b', 0.5)

  function add(geo, material, x, y, z, parent = robot) {
    const m = new THREE.Mesh(geo, material)
    m.position.set(x, y, z)
    m.castShadow = true
    m.receiveShadow = true
    parent.add(m)
    return m
  }

  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d)
  const cyl = (r, h, s = 24) => new THREE.CylinderGeometry(r, r, h, s)

  const X = (px) => (px - 350) / 40
  const Z = (py) => (py - 370) / 40

  function plate(pts, material, y, h) {
    const shape = new THREE.Shape(pts.map(([px, py]) => new THREE.Vector2(X(px), -Z(py))))
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: h,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 1
    })
    geo.rotateX(-Math.PI / 2)
    return add(geo, material, 0, y, 0)
  }

  const mirror = (half) => [...half, ...half.map(([x, y]) => [700 - x, y]).reverse()]
  const block = (px, py, w, d, y, h, m) => add(box(w / 40, h, d / 40), m, X(px), y, Z(py))
  const disc = (px, py, r, y, h, m, s = 24) => add(cyl(r / 40, h, s), m, X(px), y, Z(py))

  // --- KEPALA SENSOR BENTUK JANGKAR ---
  plate(
    mirror([
      [350, 12],
      [297, 27],
      [292, 22],
      [222, 41],
      [215, 52],
      [171, 125],
      [145, 235],
      [185, 187],
      [208, 148],
      [215, 128],
      [228, 106],
      [298, 96],
      [322, 125]
    ]),
    mBody,
    0.3,
    0.35
  )

  for (const s of [1, -1]) {
    const pts = [
      [186, 170],
      [208, 125],
      [203, 116],
      [222, 90],
      [296, 82],
      [292, 68],
      [310, 52]
    ].map(([x, y]) => new THREE.Vector3(X(s === 1 ? x : 700 - x), 0.7, Z(y)))
    const path = new THREE.CurvePath()
    for (let i = 1; i < pts.length; i++) {
      path.add(new THREE.LineCurve3(pts[i - 1], pts[i]))
    }
    add(new THREE.TubeGeometry(path, 120, 0.05, 6), mBlack, 0, 0, 0)
  }

  disc(340, 30, 12, 0.76, 0.18, mWhite)

  // 14 sensor garis di bawah kepala
  const sensorLeds = []
  const sensorLocalOffsets = []
  const sensorLocalZ = Z(70) * ROBOT_SCALE + robot.position.z
  for (let i = 0; i < 14; i++) {
    const px = 252 + i * (196 / 13)
    const led = new THREE.MeshStandardMaterial({ color: '#7f1d1d', emissive: '#ef4444' })
    sensorLeds.push(led)
    sensorLocalOffsets.push({
      x: X(px) * ROBOT_SCALE,
      z: sensorLocalZ
    })
    block(px, 70, 8, 10, 0.22, 0.12, mBlack)
    add(new THREE.SphereGeometry(0.065, 12, 8), led, X(px), 0.7, Z(70))
  }

  // --- BATANG TENGAH ---
  plate(mirror([[307, 90], [307, 290]]), mPcb, 0.42, 0.22)
  block(340, 197, 20, 110, 0.7, 0.07, mWhite)
  for (let i = 0; i < 7; i++) {
    for (const px of [317, 363]) {
      disc(px, 143 + i * 17, 4.5, 0.68, 0.04, mBlack)
    }
  }

  // --- PCB UTAMA SEGITIGA ---
  plate(
    mirror([
      [307, 258],
      [290, 270],
      [205, 385],
      [196, 408],
      [215, 432],
      [215, 470],
      [190, 500],
      [190, 545],
      [260, 550]
    ]),
    mPcb,
    0.55,
    0.22
  )
  block(340, 275, 24, 22, 0.94, 0.2, mBlack)
  block(340, 256, 22, 12, 0.9, 0.12, mWhite)
  for (const px of [308, 372]) {
    disc(px, 261, 10, 0.9, 0.16, mMetal)
    disc(px, 261, 5, 1.0, 0.1, mat('#2563eb'))
  }

  // --- OLED ---
  block(340, 345, 114, 98, 1.0, 0.28, mBlack)
  block(342, 307, 46, 16, 1.2, 0.14, mOrange)
  const screenTex = canvasTexture(256, 144, (c) => {
    c.fillStyle = '#050505'
    c.fillRect(0, 0, 256, 144)
    c.strokeStyle = '#e5e7eb'
    c.fillStyle = '#e5e7eb'
    c.lineWidth = 2
    c.font = 'bold 16px monospace'
    ;[
      ['WIFI', 8],
      ['KD:7820', 74],
      ['LS_ab', 160]
    ].forEach(([t, x]) => {
      c.strokeRect(x, 6, t.length * 11 + 6, 24)
      c.fillText(t, x + 4, 24)
    })
    for (let i = 0; i < 14; i++) c.fillRect(8 + i * 17, 40, 14, 20)
    c.font = 'bold 40px monospace'
    c.fillText('V:138', 68, 101)
    c.font = 'bold 16px monospace'
    ;[
      ['SPE', 8],
      ['708', 60],
      ['BLADE', 118],
      ['GAS', 200]
    ].forEach(([t, x]) => {
      c.strokeRect(x, 112, t.length * 11 + 6, 24)
      c.fillText(t, x + 4, 130)
    })
  })
  add(
    new THREE.PlaneGeometry(104 / 40, 60 / 40),
    new THREE.MeshBasicMaterial({ map: screenTex }),
    0,
    1.15,
    Z(345)
  ).rotation.x = -Math.PI / 2

  // --- TOMBOL, ENKODER, USB, BAUT ---
  for (const [px, py] of [
    [268, 325],
    [251, 344],
    [269, 361],
    [432, 325],
    [449, 344],
    [431, 361]
  ]) {
    block(px, py, 18, 18, 0.86, 0.12, mMetal)
    disc(px, py, 8, 0.97, 0.14, mBlack)
  }
  disc(238, 385, 13, 0.95, 0.3, mBlack)
  disc(238, 385, 6, 1.15, 0.14, mMetal)
  block(465, 382, 30, 24, 0.92, 0.2, mWhite).rotation.y = -0.65
  for (const [px, py] of [
    [296, 300],
    [384, 300],
    [215, 430],
    [485, 430]
  ]) {
    disc(px, py, 8, 0.85, 0.12, mMetal, 6)
  }
  for (const px of [245, 455]) {
    disc(px, 405, 11, 0.8, 0.05, mat('#15803d'))
  }

  // --- PAPAN KONEKTOR + SOKET PUTIH ---
  block(340, 413, 108, 32, 1.12, 0.25, mBlack)
  for (let i = 0; i < 8; i++) {
    for (const py of [408, 420]) {
      disc(308 + i * 9, py, 2.5, 1.28, 0.1, mMetal, 8)
    }
  }
  for (const px of [281, 399]) block(px, 413, 20, 36, 1.2, 0.4, mWhite)
  for (const px of [256, 444]) block(px, 468, 14, 40, 1.35, 0.25, mWhite)

  // --- KABEL PELANGI ---
  ;['#2563eb', '#f59e0b', '#16a34a', '#facc15'].forEach((color, i) => {
    for (const s of [1, -1]) {
      const topX = s === 1 ? 272 : 406
      const ctrl1X = s === 1 ? 232 - i * 3 : 446 + i * 3
      const rawPts = [
        [topX, 402 + i * 7, 1.3],
        [ctrl1X, 408 + i * 8, 1.6],
        [s === 1 ? 207 + i * 5 : 700 - (207 + i * 5), 438 + i * 5, 1.7],
        [s === 1 ? 225 + i * 4 : 700 - (225 + i * 4), 460 + i * 4, 1.6],
        [s === 1 ? 254 : 700 - 254, 455 + i * 9, 1.45]
      ]
      const pts = rawPts.map(([x, y, h]) => new THREE.Vector3(X(x), h, Z(y)))
      add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.045, 8), mat(color), 0, 0, 0)
    }
  })

  // --- MOTOR + RODA MERAH ---
  const wheels = []
  const wz = Z(488)
  const along = (geo, m, px, parent = robot) => {
    const o = add(geo, m, X(px), 1.1, wz, parent)
    o.rotation.z = Math.PI / 2
    return o
  }
  for (const s of [-1, 1]) {
    const P = (d) => 350 + s * d
    along(cyl(0.78, 2.2), mBody, P(120))
    along(cyl(0.92, 0.55), mMetal, P(160))
    along(cyl(0.86, 1.1), mat('#6b7078', 0.4, 0.8), P(192))
    for (let i = 0; i < 4; i++) along(cyl(0.89, 0.04), mBlack, P(177 + i * 10))

    const wheel = new THREE.Group()
    wheel.position.set(X(P(254)), 1.1, wz)
    robot.add(wheel)
    for (const [dx, h] of [
      [-0.39, 0.74],
      [0.39, 0.74]
    ]) {
      add(cyl(1.13, h, 48), mRed, dx, 0, 0, wheel).rotation.z = Math.PI / 2
    }
    add(cyl(1.05, 1.55, 48), mat('#991b1b'), 0, 0, 0, wheel).rotation.z = Math.PI / 2
    add(cyl(0.62, 0.2), mMetal, s * 0.84, 0, 0, wheel).rotation.z = Math.PI / 2
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2
      add(new THREE.SphereGeometry(0.13, 12, 8), mMetal, s * 0.93, Math.cos(a) * 0.42, Math.sin(a) * 0.42, wheel)
    }
    wheels.push(wheel)
  }

  // --- RANGKA & SAYAP BELAKANG ---
  plate(mirror([[190, 520], [205, 552], [300, 552], [320, 535]]), mBody, 0.3, 0.3)
  plate(
    mirror([
      [350, 478],
      [322, 438],
      [300, 452],
      [262, 500],
      [215, 512],
      [208, 545],
      [238, 520],
      [300, 505],
      [325, 500]
    ]),
    mBody,
    1.75,
    0.22
  )
  for (const px of [338, 362]) block(px, 475, 14, 52, 2.15, 0.6, mPcb)
  for (const s of [-1, 1]) {
    block(350 + s * 120, 525, 12, 45, 1.2, 1.2, mBody)
    for (const [d, py] of [
      [130, 438],
      [130, 540],
      [75, 548]
    ]) {
      disc(350 + s * d, py, 9, 0.75, 0.3, mMetal, 6)
    }
  }

  return {
    robot: robotRoot,
    wheels,
    sensorLeds,
    sensorLocalOffsets,
    screenTex
  }
}
