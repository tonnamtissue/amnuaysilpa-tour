// The miniature campus, built from code. Units are metres.
// +x runs east along Si Ayutthaya Road, +z runs south, away from it.
// Footprints come from OpenStreetMap; names and rooms from a student's own Google Earth map.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { Spring } from './spring.js'

const C = {
  slab: '#efeaf4', pave: '#ddd6e6', path: '#f4f0f7', asphalt: '#6f6b82', line: '#ffffff',
  wall: '#fbf9f6', trim: '#e4dfe9', shade: '#c9c3d4', dark: '#4a4763', navy: '#1b2357',
  redroof: '#c9614c', greyroof: '#8d97b0', cream: '#f5d99a', solar: '#28335f',
  grass: '#79bb63', grass2: '#86c76f', hedge: '#5d9f58', leaf: ['#5fa35a', '#74b566', '#4f9155', '#8cc474'],
  trunk: '#8a6b55', purple: '#6b4db3', lilac: '#a48ad6', pink: '#f0a8c8',
  wood: '#d9a878', wood2: '#c48f60', yellow: '#f7c948', green: '#3f9b6d', blue: '#4aa3df', red: '#e2574c',
  water: '#38b6d8',
}
const HOUSE = [C.red, C.blue, C.yellow, C.green]
let seed = 7
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const pick = (a) => a[Math.floor(rnd() * a.length)]

/* ---------- a tiny modelling kit: collect shapes, merge into one mesh ---------- */
class Kit {
  solid = []
  glass = []
  geo(g, color, x = 0, y = 0, z = 0, ry = 0, into = this.solid) {
    g = g.index ? g.toNonIndexed() : g
    g.deleteAttribute('uv')
    if (ry) g.rotateY(ry)
    g.translate(x, y, z)
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) c.toArray(a, i * 3)
    g.setAttribute('color', new THREE.BufferAttribute(a, 3))
    into.push(g)
    return this
  }
  // x, z = centre; y = underside
  box(x, y, z, w, h, d, color, ry = 0) {
    return this.geo(new THREE.BoxGeometry(w, h, d), color, x, y + h / 2, z, ry)
  }
  pane(x, y, z, w, h, d) {
    // a few windows are lit differently at night
    return this.geo(new THREE.BoxGeometry(w, h, d), pick(['#ffffff', '#ffffff', '#d8dcf0', '#8f97bb']), x, y + h / 2, z, 0, this.glass)
  }
  cyl(x, y, z, r, h, color, r2 = r, seg = 14) {
    return this.geo(new THREE.CylinderGeometry(r2, r, h, seg), color, x, y + h / 2, z)
  }
  ball(x, y, z, r, color, detail = 1) {
    return this.geo(new THREE.IcosahedronGeometry(r, detail), color, x, y, z)
  }
  // extrude a [across, up] outline along x or z
  prism(pts, x, y, z, len, axis, color) {
    const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(...p)))
    const g = new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false })
    g.translate(0, 0, -len / 2)
    return this.geo(g, color, x, y, z, axis === 'x' ? Math.PI / 2 : 0)
  }
  roof(x, y, z, len, span, h, axis, color, over = 0.9) {
    const s = span / 2 + over
    return this.prism([[-s, 0], [s, 0], [s, 0.35], [0, h], [-s, 0.35]], x, y, z, len + over * 2, axis, color)
  }
  arch(x, y, z, len, span, h, axis, color, thick = 0.5) {
    const out = [], inn = []
    for (let i = 0; i <= 20; i++) {
      const a = (i / 20) * Math.PI
      out.push([(Math.cos(a) * span) / 2, Math.sin(a) * h])
      inn.unshift([Math.cos(a) * (span / 2 - thick), Math.sin(a) * (h - thick)])
    }
    return this.prism([...out, ...inn], x, y, z, len, axis, color)
  }
  build(mats) {
    const g = new THREE.Group()
    for (const k of ['solid', 'glass']) {
      if (!this[k].length) continue
      const m = new THREE.Mesh(mergeGeometries(this[k]), mats[k])
      m.castShadow = m.receiveShadow = true
      g.add(m)
    }
    return g
  }
}

/* ---------- buildings ---------- */
// Rows of windows on the chosen sides of a rectangle
function windows(k, [x0, z0, x1, z1], y, h, { bay = 4, sides = 'nsew', sill = 0.9, gap = 0.9 } = {}) {
  const wh = h - sill - 0.7
  const run = (a, b, put) => {
    const n = Math.max(1, Math.round((b - a) / bay)), w = (b - a) / n
    for (let i = 0; i < n; i++) put(a + w * (i + 0.5), w - gap)
  }
  if (sides.includes('n')) run(x0, x1, (x, w) => k.pane(x, y + sill, z0, w, wh, 0.16))
  if (sides.includes('s')) run(x0, x1, (x, w) => k.pane(x, y + sill, z1, w, wh, 0.16))
  if (sides.includes('w')) run(z0, z1, (z, w) => k.pane(x0, y + sill, z, 0.16, wh, w))
  if (sides.includes('e')) run(z0, z1, (z, w) => k.pane(x1, y + sill, z, 0.16, wh, w))
}
// A hollow storey you can look into
function shell(k, r, h, color, o = {}) {
  const [x0, z0, x1, z1] = r, t = 0.4, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, y = o.y ?? 0
  k.box(cx, y + 0.02, cz, x1 - x0, 0.2, z1 - z0, o.floor ?? C.wood)
  k.box(cx, y, z0 + t / 2, x1 - x0, h, t, color).box(cx, y, z1 - t / 2, x1 - x0, h, t, color)
  k.box(x0 + t / 2, y, cz, t, h, z1 - z0, color).box(x1 - t / 2, y, cz, t, h, z1 - z0, color)
  windows(k, r, y, h, o)
}
// A closed storey
function storey(k, r, y, h, color, o = {}) {
  const [x0, z0, x1, z1] = r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  k.box(cx, y, cz, x1 - x0, h, z1 - z0, color)
  k.box(cx, y - 0.15, cz, x1 - x0 + 0.9, 0.35, z1 - z0 + 0.9, o.ledge ?? C.trim)
  windows(k, r, y, h, o)
}
function tree(k, x, z, s = 1) {
  k.cyl(x, 0, z, 0.28 * s, 2.6 * s, C.trunk, 0.2 * s, 6)
  for (let i = 0; i < 4; i++) {
    const a = rnd() * 7, r = i ? 1.1 * s : 0
    k.ball(x + Math.cos(a) * r, (3.4 + i * 0.5 + rnd()) * s, z + Math.sin(a) * r, (1.9 - i * 0.18) * s, pick(C.leaf))
  }
}
function table(k, x, z, w = 2.4, d = 1.1, top = C.wall, seat = C.blue) {
  k.box(x, 0.95, z, w, 0.14, d, top).box(x, 0.2, z, w * 0.7, 0.75, 0.12, C.shade)
  for (const s of [-1, 1]) k.box(x, 0.2, z + s * (d / 2 + 0.5), w * 0.9, 0.42, 0.4, seat)
}
function hoop(k, x, z, dir, alongZ) {
  const b = (o, y, w, h, d, c) => (alongZ ? k.box(x, y, z + o, d, h, w, c) : k.box(x + o, y, z, w, h, d, c))
  b(0, 0.1, 0.7, 0.5, 1.2, C.dark); b(0, 0.4, 0.3, 3.1, 0.3, C.dark)
  b(dir * 0.7, 3.2, 1.4, 0.2, 0.2, C.dark); b(dir * 1.4, 2.9, 0.12, 1.3, 2, C.wall)
  const g = new THREE.TorusGeometry(0.42, 0.07, 6, 16).rotateX(Math.PI / 2), o = dir * 1.95
  k.geo(g, C.red, x + (alongZ ? 0 : o), 3.1, z + (alongZ ? o : 0))
}
// a full basketball court running north to south
function court(k, x, z, w, d) {
  k.box(x, 0, z, w + 2.4, 0.09, d + 4, '#7d66c4').box(x, 0.06, z, w, 0.06, d, '#c6c6d0')
  for (const s of [-1, 1]) {
    k.box(x, 0.1, z + s * (d / 2 - 2.9), 4.9, 0.05, 5.8, C.purple)
    ring(k, x, z + s * (d / 2 - 5.8), 1.8, 0.13, s > 0 ? 0 : Math.PI, Math.PI)
    ring(k, x, z + s * (d / 2 - 1.6), w * 0.44, 0.13, s > 0 ? 0 : Math.PI, Math.PI)
    hoop(k, x, z + s * (d / 2 + 0.4), -s, true)
  }
  k.box(x, 0.1, z, w, 0.06, 0.16, C.line)
  ring(k, x, z, 1.8, 0.13)
  rect(k, x - w / 2, z - d / 2, x + w / 2, z + d / 2, 0.11)
}
function rect(k, x0, z0, x1, z1, y, color = C.line, t = 0.16) {
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2
  k.box(cx, y, z0, x1 - x0 + t, 0.03, t, color).box(cx, y, z1, x1 - x0 + t, 0.03, t, color)
  k.box(x0, y, cz, t, 0.03, z1 - z0, color).box(x1, y, cz, t, 0.03, z1 - z0, color)
}
function ring(k, x, z, r, y, from = 0, len = Math.PI * 2, t = 0.16) {
  k.geo(new THREE.RingGeometry(r - t / 2, r + t / 2, 40, 1, from, len).rotateX(-Math.PI / 2), C.line, x, y + 0.03, z)
}

function sign() {
  const c = document.createElement('canvas')
  c.width = 1024; c.height = 288
  const g = c.getContext('2d'), tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const draw = () => {
    g.fillStyle = '#f3f0f2'; g.fillRect(0, 0, 1024, 288)
    g.strokeStyle = 'rgba(70,64,96,.13)'; g.lineWidth = 2
    for (let y = 0; y < 288; y += 24) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke()
      for (let x = (y % 48) * 1.5; x < 1024; x += 88) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 24); g.stroke() }
    }
    g.fillStyle = C.navy; g.textAlign = 'center'
    g.font = '600 92px "Anuphan Variable", sans-serif'; g.fillText('โรงเรียนอำนวยศิลป์', 512, 134)
    g.font = '700 74px "Anuphan Variable", sans-serif'; g.fillText('AMNUAY SILPA', 512, 230)
    tex.needsUpdate = true
  }
  draw()
  Promise.all(['ก', 'A'].map((s) => document.fonts.load('600 92px "Anuphan Variable"', s))).then(draw, () => {})
  return tex
}

export function buildCampus() {
  const root = new THREE.Group()
  const mats = {
    solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
    glass: new THREE.MeshLambertMaterial({ vertexColors: true, color: '#7f93c4', emissive: '#ffc56b', emissiveIntensity: 0 }),
  }
  const glassMats = [mats.glass]
  const k = new Kit() // everything that never moves
  const lids = {} // the part of each building that lifts away
  const add = (id, kit) => {
    // each lid has its own materials so it can fade on its own
    const m = { solid: mats.solid.clone(), glass: mats.glass.clone() }
    m.solid.transparent = m.glass.transparent = false
    glassMats.push(m.glass)
    const group = kit.build(m)
    group.userData.stop = id
    root.add(group)
    lids[id] = { group, mats: [m.solid, m.glass], s: new Spring(0, 0.7), shown: true }
  }

  /* ----- ground ----- */
  const plate = (x0, z0, x1, z1, r, y, h, color) => {
    const s = new THREE.Shape(), w = x1 - x0, d = z1 - z0
    s.moveTo(r, 0).lineTo(w - r, 0).quadraticCurveTo(w, 0, w, r).lineTo(w, d - r).quadraticCurveTo(w, d, w - r, d)
      .lineTo(r, d).quadraticCurveTo(0, d, 0, d - r).lineTo(0, r).quadraticCurveTo(0, 0, r, 0)
    const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 3, curveSegments: 10 })
    k.geo(g.rotateX(Math.PI / 2), color, x0, y, z0)
  }
  plate(-86, -96, 86, 86, 9, -0.6, 4, C.slab)
  plate(30, 70, 108, 144, 9, -0.6, 4, C.slab) // the corner for building 14
  k.box(0, -0.1, -78, 171, 0.12, 22, C.asphalt)
  k.box(0, -0.1, -78, 171, 0.3, 1.6, C.hedge)
  for (let x = -82; x < 84; x += 7) for (const z of [-83.4, -72.6]) k.box(x, 0.02, z, 3, 0.03, 0.22, C.line)
  for (const [x, z, w, d] of [[0, 7, 156, 138], [68, 106, 64, 64]]) k.geo(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), C.pave, x, -0.07, z) // flat, so its edge cannot flicker

  /* ----- front wall: cars in at the west end, out at the east end ----- */
  const DRIVE = '#8a8699'
  for (const [a, b] of [[-80, -53], [-24, 1], [7, 38.5], [50.5, 80]]) k.box((a + b) / 2, 0, -61.6, b - a, 1.5, 0.5, C.wall)
  for (const x of [-52.4, -40.6, 39.1, 49.9]) k.box(x, 0, -61.6, 1.3, 4.2, 1.3, C.wall).box(x, 4.2, -61.6, 1.7, 0.3, 1.7, C.navy)
  for (const x of [1, 7]) k.box(x, 0, -61.6, 0.8, 2.8, 0.8, C.wall).box(x, 2.8, -61.6, 1.1, 0.25, 1.1, C.navy)
  k.box(-58, 0, -61, 9, 1.7, 0.2, C.navy).box(55.5, 0, -61, 9, 1.7, 0.2, C.navy) // sliding gates, open
  k.box(-32.5, 0, -60.6, 15, 4.6, 0.9, C.wall).box(-32.5, 0, -62.2, 16, 0.8, 2, C.hedge)
  const board = new THREE.Mesh(new THREE.PlaneGeometry(14.6, 4.1), new THREE.MeshLambertMaterial({ map: sign() }))
  board.position.set(-32.5, 2.45, -61.07)
  board.rotation.y = Math.PI
  root.add(board)
  // guard house
  k.box(-71.5, 0, -56, 8, 3.2, 7, C.wall).box(-71.5, 3.2, -56, 9, 0.35, 8, C.trim)
  windows(k, [-75.5, -59.5, -67.5, -52.5], 0, 3.2, { bay: 3 })
  // drive along the front, with parking against the wall
  k.box(-1, -0.02, -55.3, 100, 0.08, 6.6, DRIVE).box(-46.5, -0.02, -59, 10.6, 0.08, 16, DRIVE).box(44.5, -0.02, -59, 9.6, 0.08, 16, DRIVE)
  k.box(6, -0.02, -59.4, 58, 0.08, 3.8, DRIVE)
  for (const [a, b] of [[-20, 0], [10, 34]]) for (let x = a; x < b; x += 2.9) {
    k.box(x, 0.06, -59.2, 0.14, 0.03, 4, C.line)
    if (x + 2.9 <= b && rnd() > 0.4) car(k, x + 1.45, 0.06, -59.1, 0, true)
  }
  for (let i = 0; i < 5; i++) k.box(2 + i, 0.06, -55, 0.5, 0.03, 5.6, C.line) // to the main door
  for (let z = -50; z < -39; z += 1.1) k.box(-45.9, 0.06, z, 2.6, 0.03, 0.5, C.line)
  for (const [x, w] of [[-24, 38], [27, 32]]) k.box(x, 0, -50.5, w, 0.9, 1, C.hedge)
  // keep-clear box on the road at the entrance
  rect(k, -51.5, -76.2, -41.5, -67.4, 0.03, C.yellow, 0.2)
  for (const s of [-1, 1]) for (const o of [-3.3, 0, 3.3]) k.box(-46.5 + o, 0.03, -71.8, 0.18, 0.03, o ? 4.6 : 12, C.yellow, s * 0.75)

  /* ----- footbridge and bus stop ----- */
  {
    const x = -64.5, beige = '#e6d9c3'
    k.box(x, 5.4, -78.5, 3.2, 0.4, 30, C.shade).box(x, 8.5, -78.5, 3.8, 0.25, 30.6, beige)
    for (const s of [-1.5, 1.5]) {
      k.box(x + s, 5.8, -78.5, 0.12, 1.1, 30, C.wall)
      for (let i = 0; i < 10; i++) k.geo(new THREE.BoxGeometry(0.14, 0.14, 3.9).rotateX(i % 2 ? 0.7 : -0.7), beige, x + s, 7.15, -92 + i * 3)
    }
    for (const z of [-91.8, -78, -65]) k.box(x, 0, z, 1.2, 5.4, 1, C.shade)
    for (const z of [-91.8, -64.8]) for (const s of [-1, 1]) {
      for (let i = 0; i < 14; i++) k.box(x + s * (1.9 + i * 0.56), 5.1 - i * 0.39, z, 0.6, 0.3, 1.8, C.trim)
      for (const w of [-0.9, 0.9]) k.geo(new THREE.BoxGeometry(9.2, 0.9, 0.1).rotateZ(-s * 0.61), C.wall, x + s * 5.4, 3.7, z + w)
    }
    k.box(-79, 3, -64.4, 7, 0.25, 2.6, '#2f7fb8').box(-79, 0, -63.3, 6.6, 2.4, 0.12, C.trim).box(-79, 0.35, -64, 6, 0.2, 0.7, C.blue)
    for (const a of [-3.2, 3.2]) k.box(-79 + a, 0, -63.6, 0.2, 3, 0.2, C.greyroof)
  }

  /* ----- car park: one-way loop around a planted middle ----- */
  k.box(-60, -0.02, -14, 31, 0.08, 78, DRIVE).box(-58, 0, -19, 1.8, 0.25, 42, C.hedge)
  for (const [x, a, b] of [[-73, -46, 11], [-61.3, -39, 1], [-54.7, -39, 1]]) for (let z = a; z < b; z += 3) {
    k.box(x, 0.06, z, 4.4, 0.03, 0.14, C.line)
    if (z + 3 < b && rnd() > 0.35) car(k, x, 0.06, z + 1.5, 0)
  }
  for (const [x, z, r] of [[-66.7, -20, 0], [-48.5, -8, Math.PI], [-10, -54.2, Math.PI / 2]]) { // arrows on the lane
    k.box(x, 0.06, z, r % Math.PI ? 2.4 : 0.3, 0.03, r % Math.PI ? 0.3 : 2.4, C.line)
    const t = new THREE.CircleGeometry(0.8, 3).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2 + r)
    k.geo(t, C.line, x + (r % Math.PI ? 1.5 : 0), 0.09, z + (r % Math.PI ? 0 : r ? -1.5 : 1.5))
  }
  // the little house by the west wall
  k.box(-70, 0, 17.5, 8, 3, 6, C.cream).roof(-70, 3, 17.5, 8, 6, 2, 'x', C.greyroof, 0.6)
  windows(k, [-74, 14.5, -66, 20.5], 0, 3, { bay: 2.6 })

  /* ----- red roof building: front office ----- */
  {
    const r = [-45, -48.5, 43, -36.5], l = new Kit()
    shell(k, r, 4, C.wall)
    storey(l, r, 4, 3.6, C.wall)
    l.roof(-1, 7.6, -42.5, 88, 12, 5, 'x', C.redroof)
    // white cross gable
    l.box(4, 0.1, -42.5, 13, 8.6, 18.4, C.wall).roof(4, 8.6, -42.5, 18.8, 13, 5.4, 'z', C.redroof, 0.7)
    for (const z of [-52.3, -32.7]) l.prism([[-6.5, 0], [6.5, 0], [0, 4.9]], 4, 8.6, z + (z < -42 ? 0.05 : -0.05), 0.9, 'z', C.wall)
    windows(l, [-2.5, -51.7, 10.5, -33.3], 4.4, 4, { bay: 2.2, sides: 'ns', gap: 0.5 })
    l.box(4, 0.1, -51.8, 3.6, 3, 0.2, C.navy).box(4, 3.4, -52.5, 5.4, 0.25, 1.8, C.trim) // main door
    add('office', l)
    for (const x of [-19, 25]) k.box(x, 0, -42.5, 0.35, 3.4, 11.4, C.wall)
    k.box(3, 0.2, -42.5, 43, 0.06, 11, '#cdb5ea')
    // lobby: front desk, sofas, trophy cabinets
    k.box(4, 0.2, -39.4, 9, 1.1, 1, C.purple).box(4, 1.3, -39.4, 9.4, 0.12, 1.4, C.wall)
    for (const x of [-15, -9.5, 14, 19.5]) k.box(x, 0.2, -42.6, 3.4, 0.5, 1.2, C.lilac).box(x, 0.2, -42.1, 3.4, 1.1, 0.35, C.purple).box(x, 0.2, -44.6, 1.8, 0.45, 0.9, C.wood)
    for (const x of [-15.5, -10.5, 18, 22.5]) {
      k.box(x, 0.2, -37.6, 4, 2.2, 0.7, C.wood2)
      for (let i = 0; i < 6; i++) k.cyl(x - 1.5 + i * 0.6, 1.1 + (i % 2) * 0.75, -38, 0.1, 0.45, C.yellow, 0.18, 7)
    }
    desks(k, -43, -46, -29, -39, C.wood, C.purple)
    desks(k, 27, -46, 41, -39, C.wood, C.blue)
  }
  // waiting area behind it: a flat white roof over benches, with the side gate to the car park
  k.box(-24, 3.6, -31.5, 37, 0.5, 8, C.wall).box(-43.6, 3.2, -31.5, 4, 0.35, 6, C.trim)
  for (const x of [-41, -32.5, -24, -15.5, -7]) for (const z of [-34.8, -28.2]) k.box(x, 0, z, 0.4, 3.6, 0.4, C.wall)
  for (let x = -38; x < -8; x += 4.2) for (const z of [-33.2, -30]) k.box(x, 0.1, z, 3, 0.45, 0.8, C.purple).box(x, 0.55, z + 0.35, 3, 0.6, 0.12, C.lilac)
  for (const z of [-34.3, -28.7]) k.box(-45, 0, z, 0.5, 3.2, 0.5, C.navy)

  /* ----- solar roof building: canteen, main hall upstairs ----- */
  {
    const r = [-42, -27, -20, 34], l = new Kit(), top = new Kit()
    shell(k, r, 4, C.wall, { floor: '#f3eff7' })
    shell(l, r, 3.6, C.wall, { y: 4.2, sides: '' })
    l.box(-31, 4, 3.5, 22.9, 0.35, 61.9, C.trim)
    storey(top, r, 7.8, 3.4, C.wall, { sill: 1 })
    top.box(-31, 11.2, 3.5, 23.4, 0.7, 62.4, C.wall)
    for (let z = -23.6; z < 33; z += 4.5) for (const [x, w] of [[-35.6, 9], [-25.4, 7]]) top.box(x, 12, z, w, 0.18, 3.9, C.solar).box(x, 12.05, z, 0.12, 0.2, 3.9, C.trim)
    add('hall', top)
    // the hall itself: stage, seats, climbing wall
    for (let x = -40; x < -20.5; x += 2) l.box(x, 4.41, 3.5, 0.14, 0.02, 60, '#d09c69')
    l.box(-31, 4.4, -23.4, 20, 1.1, 6, C.wood2).box(-31, 5.5, -23.4, 19.6, 0.1, 5.7, C.wood)
    l.box(-31, 5.5, -26.2, 9, 2.6, 0.25, C.navy)
    for (const x of [-38, -24]) l.box(x, 5.5, -25.8, 2.6, 2.3, 0.6, C.purple)
    piano(l, -36, -23, 5.6)
    for (let z = -16.5; z < 14; z += 2.1) for (let x = -39; x < -22; x += 1.5) if (Math.abs(x + 31) > 1) l.box(x, 4.4, z, 0.8, 0.5, 0.75, C.lilac).box(x, 4.9, z + 0.34, 0.8, 0.65, 0.12, C.purple)
    l.box(-31, 4.4, 33.4, 21, 3.4, 0.4, C.wall)
    for (let i = 0; i < 80; i++) l.ball(-40.5 + rnd() * 19, 4.8 + rnd() * 2.8, 33.1, 0.22 + rnd() * 0.16, pick([...HOUSE, C.pink]), 0)
    l.box(-31, 4.4, 31.6, 21, 0.3, 3, C.blue)
    add('canteen', l)
    for (let z = -1.5; z < 24; z += 3.6) for (const x of [-34.5, -29.8, -25.1]) table(k, x, z, 3.4, 1, C.wood, HOUSE[Math.abs(Math.round(z)) % 4])
    k.box(-40, 0.2, 11, 1.6, 1.3, 25, C.wall).box(-40, 1.5, 11, 1.9, 0.12, 25, C.dark)
    for (let z = 0; z < 23; z += 2.2) k.box(-40, 1.62, z, 1, 0.16, 1.4, pick([C.yellow, C.red, C.green, '#f1ece4']))
    // school shop, Bobby's Shop and the music department share the north end
    k.box(-27.4, 0, -4.8, 14.4, 3.4, 0.3, C.wall).box(-34.6, 0, -15.8, 0.3, 3.4, 21.6, C.wall)
    k.box(-39.2, 0, -17.2, 5, 3.4, 0.3, C.wall).box(-39.2, 0, -11, 5, 3.4, 0.3, C.wall).box(-39.2, 0, -4.8, 5, 3.4, 0.3, C.wall)
    k.box(-27.5, 0.2, -15.8, 13.8, 0.05, 21.4, '#ddd3f2').box(-39.2, 0.2, -14.1, 4.8, 0.05, 5.9, '#d4e7f5').box(-39.2, 0.2, -7.9, 4.8, 0.05, 5.9, '#f9dce8')
    k.box(-39.2, 1.75, -13.6, 3.6, 0.1, 0.1, C.dark) // uniforms on a rail
    for (const s of [-1.7, 1.7]) k.box(-39.2 + s, 0.2, -13.6, 0.1, 1.6, 0.1, C.dark)
    for (let i = 0; i < 8; i++) k.box(-40.6 + i * 0.4, 0.85, -13.6, 0.16, 0.9, 0.9, pick(['#ffffff', '#dfe3f2', C.purple, C.navy]))
    shelf(k, -39.2, -16.6, 3.8, false)
    shelf(k, -39.2, -10.3, 3.8, false) // snacks
    k.box(-37.4, 0.2, -7.6, 0.8, 1, 3.4, C.red).box(-41, 0.2, -7, 0.9, 2.2, 2.2, C.blue)
    for (const z of [-14.1, -7.9]) k.box(-36.4, 2.7, z, 1.4, 0.16, 5.4, z < -10 ? C.navy : C.red)
    piano(k, -30, -22.5)
    for (const [x, z] of [[-24, -23.5], [-22.6, -21.6], [-24.4, -20.6]]) k.cyl(x, 0.2, z, 0.7, 1, pick(HOUSE)).cyl(x, 1.2, z, 0.72, 0.06, C.wall)
    for (let z = -16.5; z < -6; z += 2.4) for (let x = -32; x < -21; x += 2.2) k.box(x, 0.2, z, 0.7, 0.6, 0.7, C.purple).box(x, 1.2, z - 0.8, 0.7, 0.5, 0.06, C.dark).box(x, 0.2, z - 0.8, 0.08, 1, 0.08, C.dark)
    k.box(-31, 0.2, 29, 20, 2.6, 0.3, C.green)
    for (let x = -38; x < -22; x += 4) k.box(x, 0.2, 31.4, 2.6, 1.3, 1.4, C.shade)
    // the stands, facing the field
    // four long blocks of benches in house colours, stairs between them, one flat white roof
    ;[C.green, C.yellow, C.blue, C.red].forEach((c, j) => {
      const z = -7 + j * 8
      for (let i = 0; i < 5; i++) k.box(-20.1 + i * 0.95, 0, z, 0.95, 2.3 - i * 0.5, 7.9, C.shade).box(-20.2 + i * 0.95, 2.3 - i * 0.5, z, 0.5, 0.28, 6.7, c)
    })
    k.geo(new THREE.BoxGeometry(6, 0.2, 33.5).rotateZ(-0.07), '#ffffff', -18, 5.3, 5)
    for (let z = -11; z < 22; z += 8) k.cyl(-15.5, 0, z, 0.1, 5.1, C.shade).box(-18, 5, z, 5.6, 0.14, 0.14, C.shade)
    k.box(-18.6, 0, 23.7, 4, 4.4, 4, C.wall).pane(-16.55, 1.9, 23.7, 0.14, 1.4, 2.6) // the white booth at the end
  }

  /* ----- football field ----- */
  const F = [-13, -22.5, 23, 34]
  k.box(5, -0.02, 5.75, 41.2, 0.08, 61.7, '#cf7a63') // running track around it
  for (const o of [1.3, 2.4]) rect(k, F[0] - o, F[1] - o, F[2] + o, F[3] + o, 0.06, C.line, 0.1)
  for (let i = 0; i < 10; i++) k.box(5, 0, F[1] + 2.825 + i * 5.65, 36, 0.09, 5.65, i % 2 ? C.grass : C.grass2)
  const [fx0, fz0, fx1, fz1] = [-11, -21, 21, 32.5], fcx = 5, fcz = 5.75, fy = 0.07
  rect(k, fx0, fz0, fx1, fz1, fy)
  k.box(fcx, fy, fcz, fx1 - fx0, 0.03, 0.16, C.line)
  ring(k, fcx, fcz, 5, fy)
  for (const s of [-1, 1]) {
    const z = s < 0 ? fz0 : fz1, inn = -s
    rect(k, fcx - 8, Math.min(z, z + inn * 8), fcx + 8, Math.max(z, z + inn * 8), fy)
    rect(k, fcx - 4, Math.min(z, z + inn * 3), fcx + 4, Math.max(z, z + inn * 3), fy)
    for (const x of [-3, 3]) k.cyl(fcx + x, 0, z, 0.09, 2.4, C.line)
    k.box(fcx, 2.34, z, 6.18, 0.16, 0.16, C.line).box(fcx, 0, z + s * 1.4, 6, 0.1, 0.1, C.line)
    for (const x of [-3, 3]) k.box(fcx + x, 0.05, z + s * 0.7, 0.08, 0.08, 1.4, C.line)
    for (let i = -6; i <= 6; i++) k.box(fcx + i * 0.5, 0, z + s * 1.4, 0.03, 2.3, 0.03, C.trim)
    for (let i = 1; i < 5; i++) k.box(fcx, i * 0.5, z + s * 1.4, 6, 0.03, 0.03, C.trim)
  }

  /* ----- primary building ----- */
  {
    const r = [28, -35, 41, 38], l = new Kit()
    shell(k, r, 4, C.wall, { floor: '#ece4f3' })
    for (let f = 0; f < 3; f++) storey(l, r, 4 + f * 3.6, 3.6, C.wall)
    l.box(34.5, 14.8, 1.5, 14.4, 0.6, 74.4, C.greyroof)
    for (let z = -30; z < 36; z += 11) l.box(36, 15.4, z, 4, 1.2, 3, C.trim)
    // ivy on the field side
    for (let i = 0; i < 760; i++) {
      const z = -34 + rnd() * 71
      if (Math.abs(z + 1) < 3) continue
      const top = 8.5 + Math.sin(z * 0.23) * 2.8 + Math.sin(z * 0.71) * 1.6
      l.ball(27.7 - rnd() * 0.3, 0.4 + Math.pow(rnd(), 0.8) * top, z, 0.38 + rnd() * 0.45, pick(C.leaf), 0)
    }
    l.box(27, 0, -1, 2.4, 9.6, 4.4, C.wall).box(25.75, 0.2, -1, 0.2, 2.8, 2.6, C.navy).pane(25.75, 4.4, -1, 0.16, 4, 2.8)
    add('classrooms', l)
    const rooms = [-35, -20.4, -5.8, 8.8, 23.4, 38]
    rooms.slice(1, -1).forEach((z) => k.box(34.5, 0, z, 12.2, 3.5, 0.3, C.wall))
    const rug = ['#d9ecd4', '#d4e7f5', '#ddd3f2', '#f9dce8', '#fbeec4']
    rooms.slice(0, 5).forEach((z, i) => k.box(34.5, 0.2, z + 7.3, 12, 0.05, 14, rug[i]))
    desks(k, 30, -33, 38, -23, C.wood, C.green)
    k.box(40.4, 1.2, -28, 0.15, 1.7, 7, '#2f5b49')
    desks(k, 30, -19, 40, -9, C.wood, C.yellow)
    k.box(40.4, 1.2, -13, 0.15, 1.7, 7, '#2f5b49')
    for (const x of [30.5, 33.5, 36.5]) for (let z = -3; z < 8; z += 2.4) { // computers
      k.box(x, 0.95, z, 1.2, 0.12, 2, C.wall).box(x, 0.2, z, 0.2, 0.8, 1.6, C.shade).box(x + 0.2, 1.07, z, 0.12, 0.85, 1.3, C.navy).box(x - 1, 0.2, z, 0.6, 0.55, 0.6, C.purple)
    }
    desks(k, 30, 10, 40, 22, C.wood, C.blue)
    for (const [x, z] of [[31, 28], [35, 27], [38, 30], [33, 33], [37, 35]]) { // art
      k.box(x, 0.2, z, 0.1, 2.1, 0.1, C.wood2).box(x, 1, z + 0.1, 1.5, 1.2, 0.08, C.wall)
      for (let i = 0; i < 3; i++) k.box(x - 0.4 + i * 0.4, 1.2 + rnd() * 0.4, z + 0.16, 0.35, 0.4, 0.04, pick(HOUSE))
    }
  }
  k.box(27, 0, 1.5, 2.6, 0.1, 74, C.path)
  // covered link to building 3
  k.box(31.5, 0, 39.2, 6, 0.3, 3.4, C.path).box(31.5, 3.9, 39.2, 6, 0.35, 3.4, C.wood2).box(31.5, 7.2, 39.2, 6.8, 0.35, 3.6, C.greyroof)
  for (const x of [28.7, 34.3]) k.box(x, 4.25, 39.2, 0.14, 1, 3.4, C.wood2).box(x, 0, 39.2, 0.3, 7.2, 0.3, C.wall)

  /* ----- playground, between the red roof building and the north goal ----- */
  const pg = new Kit()
  pg.box(8, 0, -29.2, 27, 0.09, 7.4, '#7cc7dd').box(16.2, 0, -34.4, 10.6, 0.09, 3, '#7cc7dd')
  for (const [x, z, r, c] of [[-2, -29.2, 3.2, C.lilac], [15.5, -30.5, 4.2, C.pink], [6, -28.4, 2.5, C.yellow], [9.6, -30.6, 1.8, '#8fd3a5']])
    pg.geo(new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), c, x, 0.12, z)
  { // slide tower, climbing arches, seesaw, stepping stones
    for (const x of [16.2, 19.4]) for (const z of [-32.4, -29.2]) pg.cyl(x, 0, z, 0.16, 5, C.purple)
    pg.box(17.8, 2.2, -30.8, 3.7, 0.25, 3.7, C.wood).geo(new THREE.ConeGeometry(3, 2, 4).rotateY(Math.PI / 4), C.yellow, 17.8, 5.9, -30.8)
    pg.geo(new THREE.BoxGeometry(5.2, 0.2, 1.4).rotateZ(0.45), C.red, 13.8, 1.2, -30.8)
    for (const z of [-30.6, -29.2, -27.8]) pg.geo(new THREE.TorusGeometry(2, 0.12, 8, 24, Math.PI), pick(HOUSE), -2, 0, z)
    pg.geo(new THREE.BoxGeometry(4, 0.2, 0.6).rotateZ(0.18), C.green, 6, 0.8, -28.4).ball(6, 0.4, -28.4, 0.45, C.dark)
    for (let i = 0; i < 6; i++) pg.cyl(9 + i * 1.2, 0, -27 + Math.sin(i * 1.4) * 0.6, 0.45, 0.3 + (i % 3) * 0.2, HOUSE[i % 4])
    // ball fence towards the pitch, with red climbing panels
    for (let x = -5.5; x <= 21.6; x += 3) pg.cyl(x, 0, -25.4, 0.08, 4.2, C.greyroof, 0.08, 6)
    for (const y of [0.3, 1.6, 2.9, 4.1]) pg.box(8, y, -25.4, 27, 0.07, 0.07, C.greyroof)
    for (const x of [0.5, 3.5]) {
      pg.box(x, 0.3, -25.5, 2.7, 1.9, 0.12, C.red)
      for (let i = 0; i < 7; i++) pg.ball(x - 1 + rnd() * 2, 0.6 + rnd() * 1.3, -25.62, 0.15, pick([C.yellow, C.blue, C.green, C.pink]), 0)
    }
  }
  const pgm = pg.build(mats)
  pgm.position.x = 5.5
  root.add(pgm)

  /* ----- astroturf and adventure playground ----- */
  // one carpet from the trees by the red roof, past the primary court, up to the secondary one
  k.box(54.3, -0.04, -10, 24, 0.08, 92, '#54b04f')
  // long jump: a red run-up between the hedge and the canopy, then the sandpit
  k.box(44.4, 0.03, 8, 1.5, 0.05, 20, '#dc4b38').box(44.4, 0.07, 17.4, 1.5, 0.03, 0.18, C.line)
  k.box(44.4, 0.02, 21.6, 3.2, 0.1, 7, C.wall).box(44.4, 0.05, 21.6, 2.8, 0.1, 6.6, '#ecd2a0')
  k.box(41.9, 0, 11, 0.9, 1.7, 30, C.hedge)
  { // two timber towers joined by a rope bridge, a net to climb and a tyre swing
    for (const x of [51.8, 60.2]) {
      for (const a of [-1.2, 1.2]) for (const b of [-1.2, 1.2]) k.cyl(x + a, 0, -44 + b, 0.16, 4.6, C.wood2)
      k.box(x, 2.3, -44, 2.8, 0.2, 2.8, C.wood).geo(new THREE.ConeGeometry(2.5, 1.5, 4).rotateY(Math.PI / 4), C.green, x, 5.3, -44)
    }
    for (let i = 0; i < 9; i++) k.box(53.6 + i * 0.6, 2.2 - Math.sin(((i + 0.5) / 9) * Math.PI) * 0.6, -44, 0.42, 0.1, 1.3, C.wood)
    for (const b of [-0.7, 0.7]) k.box(56, 3, -44 + b, 5.6, 0.07, 0.07, C.trunk)
    for (let i = 0; i < 6; i++) k.box(59 + i * 0.5, 0.2, -42.3, 0.06, 2.2, 0.06, C.trim).box(60.2, 0.4 + i * 0.36, -42.3, 2.6, 0.06, 0.06, C.trim)
    k.geo(new THREE.BoxGeometry(1.2, 0.16, 4).rotateX(0.55), C.yellow, 51.8, 1.2, -40.9)
    for (const x of [54.5, 58.5]) k.cyl(x, 0, -51, 0.14, 3.4, C.wood2)
    k.box(56.5, 3.3, -51, 4.4, 0.2, 0.2, C.wood2).box(56.5, 1.2, -51, 0.05, 2.1, 0.05, C.dark).geo(new THREE.TorusGeometry(0.6, 0.2, 8, 18), C.dark, 56.5, 0.9, -51)
    for (let i = 0; i < 6; i++) k.cyl(50.6 + (i % 2) * 0.9, 0, -53.5 + i * 1.2, 0.36, 0.4 + (i % 3) * 0.25, C.wood2)
  }
  // three-storey block along the east edge, with striped awnings
  for (const f of [0, 1, 2]) {
    storey(k, [70, -50, 78, 32], f * 3.5, 3.5, C.wall, { sides: f ? 'nsew' : 'nsw' })
    for (let i = 0; i < 80; i++) k.geo(new THREE.BoxGeometry(1.7, 0.1, 1).rotateZ(0.5), i % 2 ? C.wall : '#a9a3b8', 69.2, f * 3.5 + 2.95, -48.5 + i)
  }
  k.box(74, 10.5, -9, 9, 0.6, 83, C.greyroof)
  for (let z = -46; z < 31; z += 3.1) for (const x of [72.2, 75.8]) k.box(x, 11.2, z, 3, 0.14, 2.8, C.solar)

  /* ----- primary court under its canopy ----- */
  {
    const l = new Kit()
    court(k, 56, 14, 15, 28)
    for (let z = -4; z < 33; z += 6) for (const x of [46.8, 65.2]) l.cyl(x, 0, z, 0.24, 9.2, '#6d7285')
    l.arch(56, 9, 14, 38, 19, 4.6, 'z', C.wall, 0.25)
    for (let z = -4; z < 33; z += 6) l.arch(56, 8.7, z, 0.35, 18.8, 4.6, 'z', '#6d7285', 0.35) // steel ribs under the white cloth
    add('courts', l)
  }

  const labs = (kk, x, z) => {
    kk.box(x, 0.2, z, 3.4, 0.95, 1.4, C.wall).box(x, 1.15, z, 3.6, 0.1, 1.6, C.dark)
    for (let i = 0; i < 3; i++) kk.cyl(x - 1.1 + i, 1.25, z, 0.17, 0.45, pick([C.pink, C.blue, C.green, C.yellow]), 0.08, 8)
  }
  /* ----- building 12: a U around the secondary court ----- */
  {
    const l = new Kit(), E = [62, 37, 75.5, 80.5], S = [46.5, 65, 62, 83], W = [38.5, 46, 46.5, 72], B = [31, 57, 38.5, 71.5]
    shell(k, E, 5, C.wall, { sill: 2, bay: 4.5, sides: 'new' })
    shell(k, W, 5, C.wall, { sill: 2, bay: 4, sides: 'ne' })
    shell(k, B, 5, C.wall, { sill: 2, bay: 4, sides: 'nsw' })
    for (let f = 0; f < 3; f++) {
      const y = 5 + f * 3.7
      storey(l, E, y, 3.7, C.wall, { bay: 3 })
      storey(l, S, y, 3.7, C.wall, { bay: 3, sides: 'ns' })
      storey(l, W, y, 3.7, C.wall, { bay: 3, sides: 'new' })
      storey(l, B, y, 3.7, C.wall, { bay: 3, sides: 'nsw' })
    }
    for (const [x0, z0, x1, z1] of [E, S, W, B]) {
      l.box((x0 + x1) / 2, 16.1, (z0 + z1) / 2, x1 - x0 + 0.8, 0.6, z1 - z0 + 0.8, C.greyroof)
      for (let z = z0 + 2.4; z < z1 - 1.4; z += 3.1) for (let x = x0 + 2.4; x < x1 - 1.6; x += 3.6) l.box(x, 16.8, z, 3.2, 0.14, 2.7, C.solar)
    }
    // steel screen towards the courts
    for (let y = 5; y < 16; y += 0.9) l.box(68.75, y, 36.1, 14, 0.12, 0.12, C.shade).box(61.1, y, 51, 0.12, 0.12, 28, C.shade)
    for (let i = 0; i <= 4; i++) l.box(61.8 + i * 3.5, 5, 36.1, 0.14, 11, 0.14, C.shade)
    for (let i = 0; i <= 7; i++) l.box(61.1, 5, 37 + i * 4, 0.14, 11, 0.14, C.shade)
    // three grey sails at roof height, edges pulled in so there are gaps between them
    for (const z0 of [41.6, 50.8, 60]) {
      const g = new THREE.PlaneGeometry(2, 2, 16, 12).rotateX(-Math.PI / 2), v = g.attributes.position
      for (let i = 0; i < v.count; i++) {
        const a = v.getX(i), b = v.getZ(i)
        v.setXYZ(i, a * 7.5 * (1 - 0.1 * (1 - b * b)), 0.7 * (1 - b * b) - 1.5 * (1 - a * a), b * 4.6 * (1 - 0.24 * (1 - a * a)))
      }
      g.computeVertexNormals()
      l.geo(g, '#b9b5bd', 54.2, 15.9, z0)
    }
    add('tower', l)
    court(k, 54.2, 50, 13, 24)
    // covered area under the south side: open at ground level
    for (const x of [47, 54.2, 61.5]) for (const z of [65.6, 74, 82.4]) k.box(x, 0, z, 0.8, 5, 0.8, C.wall)
    k.box(54.2, 0, 74, 15.4, 0.1, 17.8, '#ddd3f2')
    for (const x of [50.6, 57.8]) for (const z of [68.5, 73, 77.5]) table(k, x, z, 3.4, 1.2, C.wood, pick(HOUSE))
    // rooms along the east side
    for (const z of [51.5, 66]) k.box(68.75, 0, z, 13, 3.8, 0.35, C.wall)
    k.box(68.75, 0.2, 44.3, 12.8, 0.05, 14, '#fbeec4').box(68.75, 0.2, 58.8, 12.8, 0.05, 14, '#d4e7f5').box(68.75, 0.2, 73.2, 12.8, 0.05, 14, '#d9ecd4')
    for (const x of [66, 71.5]) for (const z of [40.5, 44.3, 48.1]) { // kitchens
      k.box(x, 0.2, z, 3.2, 0.95, 1.7, C.wall).box(x, 1.15, z, 3.4, 0.1, 1.9, '#f0a35e')
      for (const s of [-0.8, 0.1]) k.cyl(x + s, 1.25, z, 0.34, 0.05, C.dark)
      k.cyl(x - 0.8, 1.3, z, 0.3, 0.32, pick([C.red, C.shade, C.blue])).box(x + 1.1, 1.25, z, 0.7, 0.05, 0.8, C.shade)
    }
    for (const x of [66, 71.5]) for (const z of [55, 58.8, 62.6]) bench(k, x, z)
    for (const x of [66, 71.5]) for (const z of [69.5, 73.2, 77]) labs(k, x, z)
    desks(k, 39.5, 48, 46, 56, C.wood, C.green); desks(k, 39.5, 60, 46, 70, C.wood, C.blue); desks(k, 32, 59, 37, 70, C.wood, C.yellow)
  }

  /* ----- building 14 and the exam hall, turned ten degrees from the rest ----- */
  {
    const l = new Kit(), b = new Kit(), L = [0, 0, 12.5, 47.5], H = [12.5, 34, 43, 47.5]
    shell(b, L, 3.8, C.wall, { sides: 'nsw' }); shell(b, H, 3.8, C.wall, { floor: '#ece4f3', sides: 'nse' })
    storey(l, L, 3.8, 3.6, C.wall); storey(l, H, 3.8, 3.6, C.wall, { sides: 'nse' })
    l.roof(6.25, 7.4, 23.75, 47.5, 12.5, 2, 'z', '#eef0f5', 0.7).roof(27.75, 7.4, 40.75, 30.5, 13.5, 2, 'x', '#e3e6ee', 0.7)
    for (const z of [12, 24, 36]) b.box(6.25, 0, z, 12, 3.4, 0.3, C.wall)
    desks(b, 1.2, 1.5, 11.5, 10, C.wood, C.blue); desks(b, 1.2, 14, 11.5, 22, C.wood, C.green); desks(b, 1.2, 26, 11.5, 34, C.wood, C.yellow); desks(b, 1.2, 38, 11.5, 46, C.wood, C.purple)
    for (let x = 16; x < 40; x += 2.6) for (let z = 36.4; z < 46; z += 2.3) b.box(x, 0.95, z, 1.1, 0.1, 0.8, C.wood).box(x, 0.2, z, 0.8, 0.75, 0.08, C.shade).box(x, 0.2, z + 0.8, 0.6, 0.5, 0.5, C.navy).box(x, 1.05, z, 0.45, 0.02, 0.55, C.line)
    b.box(41.4, 1.2, 40.75, 0.15, 1.6, 6, '#2f5b49').box(39.6, 0.2, 40.75, 0.9, 1, 2.4, C.wood2)
    // the walled plot in the corner of the L belongs to someone else: plain ground under old trees
    b.box(28.5, -0.02, 15.5, 29, 0.08, 34, '#c4bfce')
    for (const [x, z, w, d] of [[13.9, 15.5, 0.3, 34], [43, 15.5, 0.3, 34], [28.5, -1.5, 29.4, 0.3], [28.5, 32.5, 29.4, 0.3]]) b.box(x, 0, z, w, 2, d, C.shade)
    for (let i = 0; i < 20; i++) tree(b, 17 + (i % 5) * 5.7 + rnd() * 1.6, 2.5 + Math.floor(i / 5) * 8.4 + rnd() * 2, 1 + rnd() * 0.45)
    add('exam', l)
    const bg = b.build(mats)
    root.add(bg)
    for (const g of [lids.exam.group, bg]) { g.position.set(48, 0, 88); g.rotation.y = Math.PI / 18 }
  }

  /* ----- building 3, the wood building: library upstairs, craft and music rooms below ----- */
  {
    const l = new Kit(), Z0 = 43, Z1 = 55, X = [-41, -22, 35] // the library end keeps its floor when the rest lifts
    const deck = (kk, a, b, y) => {
      kk.box((a + b) / 2, y - 0.05, 48, b - a, 0.35, 15.6, C.wood2)
      for (let x = a + 1; x < b; x += 5.3) kk.box(x, y, 41, 0.4, 4, 0.4, C.wood2)
    }
    const rail = (kk, a, b) => { kk.box((a + b) / 2, 5.2, 41, b - a, 0.16, 0.16, C.wood2); for (let x = a + 0.4; x < b; x += 0.75) kk.box(x, 4.2, 41, 0.1, 1, 0.1, C.wood) }
    shell(k, [X[1], Z0, X[2], Z1], 4, C.cream, { bay: 3.8, sides: 'ns' })
    storey(k, [X[0], Z0, X[1], Z1], 0, 4, C.cream, { bay: 3.8, sides: 'nsw' })
    deck(k, X[0] - 1, X[2] + 1, 0)
    k.box(-31.5, 3.95, 48, 21, 0.35, 15.6, C.wood2)
    rail(k, X[0], X[1])
    shell(k, [X[0], Z0, X[1], Z1], 3.7, C.cream, { y: 4.1, bay: 3.8, sides: 'nsw' })
    storey(l, [X[1], Z0, X[2], Z1], 4, 4, C.cream, { bay: 3.8, sides: 'nse', ledge: C.wood2 })
    deck(l, X[1], X[2] + 1, 4)
    rail(l, X[1], X[2])
    // grey tiles to the north, red-brown to the south
    l.prism([[-8.2, 0], [0, 0], [0, 4.4], [-8.2, 0.35]], -3, 8, 48.4, 78, 'x', '#a4603f').prism([[0, 0], [8.2, 0], [8.2, 0.35], [0, 4.4]], -3, 8, 48.4, 78, 'x', C.greyroof)
    l.prism([[-6, 0], [6, 0], [0, 4.1]], -3, 8, 40.6, 0.5, 'z', C.cream).roof(-3, 8, 44, 7.6, 12, 4.6, 'z', C.greyroof, 0.6)
    add('history', l)
    for (const z of [45, 48.2, 51.4]) for (const x of [-37.6, -31.6]) lift(k, 4, (kk) => shelf(kk, x, z, 4.4, true))
    lift(k, 4, (kk) => { for (const z of [45.8, 51]) table(kk, -25.6, z, 3, 1.4, C.wood, C.lilac) })
    for (const x of [-9, 3, 17]) k.box(x, 0, 49, 0.3, 3.6, 11.6, C.wood)
    k.box(-15.5, 0.2, 49, 12.6, 0.05, 11.4, '#f9dce8').box(-3, 0.2, 49, 11.6, 0.05, 11.4, '#fbeec4').box(10, 0.2, 49, 13.6, 0.05, 11.4, '#d9ecd4')
    for (let i = 0; i < 4; i++) { // ranat: Thai xylophones on boat-shaped stands, and gongs
      const x = -20 + i * 2.9
      k.box(x, 0.2, 47, 0.7, 0.5, 0.7, C.wood2).geo(new THREE.CylinderGeometry(1.2, 1.2, 0.7, 16, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2), '#8a4b2c', x, 1.45, 47)
      for (let j = -4; j <= 4; j++) k.box(x + j * 0.24, 1.45, 47, 0.18, 0.08, 1, C.yellow)
      k.cyl(x, 0.2, 51.5, 0.5, 0.35, C.yellow, 0.42).ball(x, 0.6, 51.5, 0.16, C.wood2, 1)
    }
    for (const x of [-6.2, -0.4]) for (const z of [46.5, 51]) bench(k, x, z) // DT room
    for (const x of [6.4, 10.4, 14.2]) for (const z of [46.4, 51]) { // crafts: garlands and folded banana leaf
      k.box(x, 0.55, z, 2.6, 0.14, 1.6, C.wood)
      for (let i = 0; i < 4; i++) k.cyl(x - 0.9 + i * 0.6, 0.7, z, 0.2, 0.3, pick([C.pink, C.yellow, C.green, C.wall]), 0.06, 8)
    }
    desks(k, 19, 44.5, 34, 53, C.wood, C.blue)
    k.box(-3, 0, 38.6, 5, 0.5, 2.4, C.redroof).cyl(-3, 0.5, 38.6, 0.12, 15, C.wall, 0.08)
    for (const x of [-30, -22, -13, 8, 17, 27]) k.box(x, 0, 38.6, 2.6, 0.8, 1.6, C.redroof), tree(k, x, 38.6, 0.62)
    k.box(4, 0, 64, 48, 3, 6, C.trim).roof(4, 3, 64, 48, 6, 1.2, 'x', C.greyroof, 0.6) // low sheds behind
  }

  /* ----- pool building: gym below, pool upstairs ----- */
  {
    const r = [-76, 24, -44, 62], l = new Kit(), f = new Kit()
    shell(k, r, 4.2, C.wall, { floor: '#cfd3e2', sill: 1.4 })
    // gym
    for (const [x, z, c] of [[-69, 32, C.blue], [-69, 41, C.purple], [-69, 50, C.green]]) k.box(x, 0.2, z, 8, 0.25, 6.6, c)
    for (let i = 0; i < 6; i++) { // treadmills
      const z = 29 + i * 3.2
      k.box(-49, 0.2, z, 2.6, 0.3, 1.3, C.dark).box(-47.9, 0.5, z, 0.12, 1.3, 1.1, C.shade).box(-48, 1.7, z, 0.25, 0.4, 0.9, C.navy)
    }
    for (const z of [29, 33.5, 38, 42.5]) { // weight benches
      k.box(-58, 0.5, z, 2.6, 0.25, 0.8, C.red).box(-58, 0.2, z, 0.3, 0.3, 0.6, C.dark)
      for (const s of [-1, 1]) k.box(-59.1, 0.2, z + s * 0.7, 0.14, 1.3, 0.14, C.dark).geo(new THREE.CylinderGeometry(0.42, 0.42, 0.2, 14).rotateX(Math.PI / 2), C.dark, -59.1, 1.5, z + s * 1.25)
      k.box(-59.1, 1.45, z, 0.08, 0.08, 3, C.shade)
    }
    k.box(-59, 0.2, 60.6, 24, 1.1, 0.8, C.wood2)
    for (let i = 0; i < 18; i++) k.ball(-70 + i * 1.3, 1.6, 60.6, 0.32, pick([...HOUSE, C.pink]), 1)
    for (let i = 0; i < 4; i++) k.box(-54, 0.2 + i * 0.35, 52, 2 - i * 0.2, 0.33, 1.1, i === 3 ? C.wood : C.cream) // vaulting box
    for (const x of [-67, -53]) for (const z of [36, 46, 55.5]) k.box(x, 0, z, 0.6, 4.2, 0.6, C.wall)
    // pool floor
    f.box(-60, 4.1, 43, 32.6, 0.4, 38.6, C.trim)
    shell(f, r, 3.4, C.wall, { y: 4.4, floor: '#e6eef6', sill: 0.8 })
    rect(f, -69.5, 29.5, -52.5, 55.5, 4.6, C.wall, 1.2)
    rect(f, -69.5, 29.5, -52.5, 55.5, 4.63, C.blue, 0.4)
    for (let i = 0; i < 6; i++) f.box(-67.6 + i * 2.85, 4.6, 57, 1.1, 0.8, 1.1, C.wall).box(-67.6 + i * 2.85, 5.4, 57, 1.15, 0.1, 1.2, C.navy)
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) f.box(-45.4 - i * 1.1, 4.6, 31 + j * 8, 1.1, 1.9 - i * 0.6, 7.6, HOUSE[j])
    for (let i = 1; i < 6; i++) for (let z = 29.8; z < 55.4; z += 0.8) f.box(-69.5 + i * 2.85, 4.72, z, 0.16, 0.14, 0.62, i % 2 ? C.red : C.wall)
    add('gym', f)
    // roof: grey sheets with clear strips, and a small pale barrel at the south-east corner
    l.box(-60, 7.8, 43, 33, 0.9, 39, C.wall)
    l.roof(-64.5, 8.7, 43, 38, 23, 2.6, 'z', '#a9b2c6', 0.4)
    for (let z = 28; z < 60; z += 6) l.roof(-64.5, 8.78, z, 1.1, 23, 2.6, 'z', '#9fd0ea', 0.35)
    l.arch(-48.4, 8.7, 50, 23, 8, 2.6, 'z', '#eef0f5', 0.4).box(-48.4, 8.7, 33, 8, 1.3, 9, C.greyroof)
    add('pool', l)
  }

  /* ----- trees ----- */
  for (let x = -40; x < 44; x += 7) if (Math.abs(x - 4) > 9) tree(k, x, -50.9, 0.6 + rnd() * 0.15)
  for (let x = -22; x < 82; x += 8) if (Math.abs(x - 4) > 4 && Math.abs(x - 44.5) > 8) tree(k, x, -64.4, 0.75 + rnd() * 0.2)
  for (let z = -37; z < 1; z += 6.2) tree(k, -58, z, 0.8 + rnd() * 0.2)
  for (const [x, z, s] of [[18, -34.6, 1], [25, -34.6, 1.1], [-54, 19, 1.4], [-49, 20, 1.1], [44, -41, 1.1], [45, -47, 1], [52.5, -53.8, 1.1], [64, -54, 1.2], [64.6, -48, 1], [64, -41, 1.1], [59.5, -54.5, 0.9], [64, -33, 1.1], [64, -26, 0.95], [64.2, -18, 1.1], [44, -20, 0.9], [44, -10, 1], [-74.5, -48.5, 0.9], [-39, 64, 1.1], [-31, 66, 1], [-24, 64, 0.9], [-60, 68, 1], [-73, 68, 1.2], [36, 80, 1], [78, 66, 1.1], [80, 78, 1], [40, 100, 1.1], [42, 116, 1], [100, 100, 0.9], [66, 138, 1.1], [80, 136, 1], [94, 134, 1.1]]) tree(k, x, z, s)

  root.add(k.build(mats))

  /* ---------- things that move ---------- */
  const water = new THREE.Mesh(new THREE.PlaneGeometry(17, 26, 34, 52).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: C.water, flatShading: true }))
  water.position.set(-61, 4.77, 42.5)
  water.receiveShadow = true
  lids.gym.group.add(water) // the pool is the gym's ceiling, so it lifts with that floor
  lids.gym.mats.push(water.material)

  const flagTex = (() => {
    const c = document.createElement('canvas'); c.width = 9; c.height = 6
    const g = c.getContext('2d')
    ;['#d9364a', '#fff', '#2b2f77', '#2b2f77', '#fff', '#d9364a'].forEach((f, i) => { g.fillStyle = f; g.fillRect(0, i, 9, 1) })
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = THREE.NearestFilter
    return t
  })()
  const flagGeo = new THREE.PlaneGeometry(4.2, 2.8, 14, 1).translate(2.1, 0, 0)
  const flag = new THREE.Mesh(flagGeo, new THREE.MeshLambertMaterial({ map: flagTex, side: THREE.DoubleSide }))
  flag.position.set(-3, 13.9, 38.6)
  root.add(flag)

  // traffic
  const cars = []
  for (let i = 0; i < 12; i++) {
    const kk = new Kit()
    car(kk, 0, 0, 0, i)
    const g = kk.build(mats)
    g.children.forEach((c) => (c.castShadow = false))
    root.add(g)
    cars.push({ g, lane: [-86.6, -80.6, -75.4][i % 3], o: ((i / 3) | 0) * 43 + (i % 3) * 19, v: 7 + (i % 3) * 1.4 })
  }
  // school run: along the road, in at the west gate, around the car park, past the front, out at the east gate
  const way = new THREE.CurvePath(), stopsAt = [[86, -69.8], [-46.5, -69.8], [-46.5, -52], [-66.7, -47], [-66.7, 11], [-48.5, 11], [-48.5, -54.2], [44.5, -54.2], [44.5, -69.8], [-86, -69.8]].map(([x, z]) => new THREE.Vector3(x, 0.04, z))
  let at = stopsAt[0]
  for (let i = 1; i < stopsAt.length - 1; i++) { // straight lines with rounded corners
    const c = stopsAt[i], a = c.clone().add(at.clone().sub(c).setLength(4)), b = c.clone().add(stopsAt[i + 1].clone().sub(c).setLength(4))
    way.add(new THREE.LineCurve3(at, a)); way.add(new THREE.QuadraticBezierCurve3(a, c, b))
    at = b
  }
  way.add(new THREE.LineCurve3(at, stopsAt.at(-1)))
  const run = way.getLength(), school = []
  for (let i = 0; i < 5; i++) {
    const kk = new Kit()
    car(kk, 0, 0, 0, i + 2)
    const g = kk.build(mats)
    g.children.forEach((c) => (c.castShadow = false))
    root.add(g)
    school.push(g)
  }

  /* ---------- the two mini games ---------- */
  const ball = (r, color) => {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 3), new THREE.MeshLambertMaterial({ color }))
    root.add(m)
    return m
  }
  const games = {
    kick: { stop: 'field', m: ball(0.55, '#ffffff'), from: [fcx, 0.65, fz0 + 13], to: () => [fcx + (rnd() - 0.5) * 4.6, 0.8 + rnd() * 1.1, fz0 - 0.6], arc: 2.4, time: 0.75 },
    shoot: { stop: 'courts', m: ball(0.4, '#ee8640'), from: [56, 1.5, 15], to: () => [56, 3.1, 26.45], arc: 3.4, time: 1.05 },
  }
  for (const g of Object.values(games)) g.m.position.set(...g.from)
  function play(id) {
    const g = games[id]
    g.t = 0
    g.a = [...g.from]
    g.b = g.to()
  }
  function runGame(g, dt) {
    if (g.t === undefined) return
    g.t += dt
    const p = g.m.position, u = Math.min(1, g.t / g.time)
    if (u < 1) {
      p.set(...g.a.map((a, i) => a + (g.b[i] - a) * u))
      p.y += Math.sin(u * Math.PI) * g.arc
    } else if (g.t < g.time + 1.1) {
      // drop out of the net and bounce to a stop
      const s = g.t - g.time, floor = 0.5
      p.y = Math.max(floor, g.b[1] - 9 * s * s)
      if (p.y === floor) p.y += Math.abs(Math.sin(s * 9)) * Math.max(0, 0.9 - s)
    } else {
      p.set(...g.from)
      g.t = undefined
    }
    g.m.rotation.x -= dt * 9
  }

  let open = null, still = false
  const wp = water.geometry.attributes.position

  function update(t, dt) {
    let dirty = false
    for (const id in lids) {
      const l = lids[id]
      l.s.t = id === open || (id === 'hall' && open === 'canteen') || (id === 'pool' && open === 'gym') || (id === 'courts' && open === 'turf') ? 1 : 0 // upstairs rooms lift off first
      if (l.s.x !== l.s.t && Math.abs(l.s.x - l.s.t) < 1e-3 && Math.abs(l.s.v) < 1e-2) { l.s.jump(l.s.t); dirty = true } // landed: redraw its shadow in the right place
      const p = l.s.step(dt)
      l.group.position.y = still ? 0 : p * 16
      const a = 1 - Math.min(1, Math.max(0, p * 1.35 - 0.1))
      for (const m of l.mats) {
        if (m.transparent !== a < 1) { m.transparent = a < 1; m.needsUpdate = true }
        m.opacity = a
      }
      l.group.visible = a > 0.01
      const shown = p < 0.35
      if (shown !== l.shown) {
        l.shown = shown
        l.group.children.forEach((c) => (c.castShadow = shown))
        dirty = true
      }
    }
    for (const g of Object.values(games)) runGame(g, dt)
    const time = still ? 0 : t

    if (open === 'pool' || lids.pool.s.x > 0) {
      for (let i = 0; i < wp.count; i++) wp.setY(i, Math.sin(wp.getX(i) * 1.7 + time * 1.8) * 0.035 + Math.sin(wp.getZ(i) * 1.3 - time * 1.4) * 0.045)
      wp.needsUpdate = true
    }
    const fp = flagGeo.attributes.position
    for (let i = 0; i < fp.count; i++) { const x = fp.getX(i); fp.setZ(i, Math.sin(x * 1.7 - time * 4.5) * 0.11 * x) }
    fp.needsUpdate = true
    flagGeo.computeVertexNormals()

    for (const c of cars) {
      const east = c.lane < -78 // traffic keeps left
      const x = (((time * c.v + c.o) % 171) + 171) % 171 - 85.5
      // shrink at the edges of the model instead of popping
      const s = Math.min(1, (85.5 - Math.abs(x)) / 5)
      c.g.position.set(east ? x : -x, 0.02, c.lane)
      c.g.scale.setScalar(Math.max(0.001, s))
      c.g.visible = s > 0.02
    }
    school.forEach((g, i) => {
      const u = ((time * 6.5) / run + i / school.length + 0.13) % 1, t = way.getTangentAt(u)
      way.getPointAt(u, g.position)
      g.rotation.y = Math.atan2(-t.z, t.x)
      const s = Math.min(1, (86 - Math.abs(g.position.x)) / 5)
      g.scale.setScalar(Math.max(0.001, s))
      g.visible = s > 0.02
    })
    return dirty
  }

  return {
    root, update, play, glassMats, lids,
    open: (id) => (open = id),
    set still(v) { still = v },
  }
}

function car(k, x, y, z, i, turned) {
  const c = i === 0 ? pick(['#ffffff', '#ffffff', C.shade, C.dark, C.red, C.blue]) : ['#ffffff', C.pink, C.green, '#ffffff', C.yellow, C.dark, C.blue][i % 7]
  const b = (o, h0, w, h, d, col) => (turned ? k.box(x, y + h0, z + o, d, h, w, col) : k.box(x + o, y + h0, z, w, h, d, col))
  b(0, 0.35, 4.2, 0.75, 1.8, c); b(-0.2, 1.1, 2.3, 0.65, 1.6, C.navy); b(-0.2, 1.7, 2.1, 0.1, 1.5, c)
  for (const a of [-1.3, 1.3]) b(a, 0, 0.7, 0.6, 1.84, C.dark)
}
// build something on a higher floor
function lift(k, y, make) {
  const n = k.solid.length
  make(k)
  k.solid.slice(n).forEach((g) => g.translate(0, y, 0))
}
function bench(k, x, z) {
  k.box(x, 1, z, 3.2, 0.2, 1.7, C.wood)
  for (const a of [-1.3, 1.3]) k.box(x + a, 0.2, z, 0.25, 0.8, 1.4, C.wood2)
  k.box(x + 1.2, 1.2, z, 0.5, 0.4, 0.5, C.blue).box(x - 0.6, 1.2, z + 0.2, 1.2, 0.1, 0.3, C.wood2)
}
function shelf(k, x, z, w, twoSided) {
  k.box(x, 0.2, z, w, 2.3, twoSided ? 1 : 0.6, C.wood2)
  for (const s of twoSided ? [-1, 1] : [1]) for (let y = 0; y < 3; y++) {
    let b = -w / 2 + 0.15
    while (b < w / 2 - 0.3) {
      const bw = 0.16 + rnd() * 0.22
      k.box(x + b + bw / 2, 0.36 + y * 0.72, z + s * (twoSided ? 0.5 : 0.3), bw - 0.03, 0.42 + rnd() * 0.16, 0.14, pick([...HOUSE, C.pink, C.purple, C.wall, C.navy]))
      b += bw
    }
  }
}
function desks(k, x0, z0, x1, z1, top, seat) {
  for (let x = x0 + 1; x < x1; x += 2.8) for (let z = z0 + 1; z < z1; z += 2.4) {
    k.box(x, 0.95, z, 1.8, 0.12, 1, top).box(x, 0.2, z, 1.4, 0.75, 0.1, C.shade).box(x, 0.2, z + 0.95, 0.7, 0.55, 0.6, seat)
  }
}
function piano(k, x, z, y = 0.2) {
  k.box(x, y + 0.7, z, 2.2, 0.45, 2.6, '#232038').box(x - 1.3, y + 0.75, z, 0.5, 0.14, 2.2, C.wall)
  for (const [a, b] of [[-0.8, -1], [-0.8, 1], [0.8, 0]]) k.cyl(x + a, y, z + b, 0.1, 0.7, '#232038')
  k.box(x - 2.3, y, z, 0.6, 0.55, 1.2, C.dark)
}
