// The 3D stage shared by the homepage and the tour.
import * as THREE from 'three'
import { buildCampus } from './campus.js'

export function setup3d(canvas, small) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.shadowMap.enabled = true
  renderer.shadowMap.autoUpdate = false

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(30, 1, 5, 1500)
  const sun = new THREE.DirectionalLight('#fff', 3)
  sun.position.set(-62, 120, -60)
  sun.target.position.set(8, 0, 20)
  sun.castShadow = true
  const s = small ? 2048 : 4096
  sun.shadow.mapSize.set(s, s)
  Object.assign(sun.shadow.camera, { left: -132, right: 132, top: 132, bottom: -132, near: 10, far: 360 })
  sun.shadow.bias = -0.0004
  sun.shadow.normalBias = 0.12
  sun.shadow.radius = 3
  const sky = new THREE.HemisphereLight('#fff', '#d9c9ea', 1)
  const campus = buildCampus()
  const lamp = new THREE.PointLight('#ffcf8a', 0, 90, 1.1) // lights an opened room at night
  scene.add(sun, sun.target, sky, lamp, campus.root)

  // soft shadow under the whole model
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 20, 64, 64, 64)
  gr.addColorStop(0, 'rgba(60,45,120,.5)'); gr.addColorStop(1, 'rgba(60,45,120,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  const under = new THREE.Mesh(new THREE.PlaneGeometry(350, 400).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }))
  under.position.set(14, -16, 24)
  scene.add(under)

  renderer.shadowMap.needsUpdate = true
  return { renderer, scene, camera, sun, sky, lamp, campus }
}

// n: 0 = day, 1 = night
const DAY = { sun: new THREE.Color('#fff1dc'), sky: new THREE.Color('#ffffff'), ground: new THREE.Color('#d9c9ea') }
const DARK = { sun: new THREE.Color('#8f9dff'), sky: new THREE.Color('#6a70c8'), ground: new THREE.Color('#2c2a63') }
export function light(gl, n) {
  gl.sun.color.lerpColors(DAY.sun, DARK.sun, n)
  gl.sun.intensity = 2.35 - 1.6 * n
  gl.sky.color.lerpColors(DAY.sky, DARK.sky, n)
  gl.sky.groundColor.lerpColors(DAY.ground, DARK.ground, n)
  gl.sky.intensity = 1.9 - 0.85 * n
  for (const m of gl.campus.glassMats) m.emissiveIntensity = 1.5 * n * n
}

// How much bigger than normal the interface is (see the font size in base.css)
export const scale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16

// Orbit camera from the springs; ox, oy move the picture off centre, in pixels
export function aim(camera, rig, ox, oy) {
  const d = rig.d.x, sp = Math.sin(rig.pol.x)
  camera.position.set(rig.x.x + d * sp * Math.sin(rig.az.x), rig.y.x + d * Math.cos(rig.pol.x), rig.z.x + d * sp * Math.cos(rig.az.x))
  camera.lookAt(rig.x.x, rig.y.x, rig.z.x)
  camera.setViewOffset(innerWidth, innerHeight, -ox, -oy, innerWidth, innerHeight)
  camera.updateMatrixWorld()
}

// Sizes the picture, and makes it a little less sharp whenever the graphics chip cannot keep up
export function pacer({ renderer, camera }, small) {
  let ratio = Math.min(devicePixelRatio, small ? 2 : 1.75), avg = 16, n = 0
  const size = () => {
    renderer.setPixelRatio(ratio)
    renderer.setSize(innerWidth, innerHeight, false)
    camera.aspect = innerWidth / innerHeight
  }
  const tick = (ms) => {
    // one long frame is a hiccup or a hidden tab, not a slow chip
    if (ms < 70) avg += (ms - avg) * 0.05
    if (++n < 60 || avg < 24 || ratio <= 0.8) return
    ratio = Math.max(0.8, ratio * 0.85); avg = 16; n = 0
    size()
  }
  return { size, tick }
}
