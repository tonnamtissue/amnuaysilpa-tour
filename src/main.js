import '@fontsource-variable/anuphan'
import * as THREE from 'three'
import { STOPS, UI } from './data.js'
import { Spring, project, rubber } from './spring.js'
import { setup3d, light, aim, pacer, scale } from './stage.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#stage'), card = $('#card'), body = $('#body'), dock = $('#dock'), pins = $('#pins')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const phone = matchMedia('(max-width: 47.99rem)')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))

/* ==================== state ==================== */
let mode = 'intro' // intro | overview | stop
let stop = -1
let lang = localStorage.lang || (navigator.language.startsWith('th') ? 'th' : 'en')
const tr = (o) => o[lang] ?? o.en

/* ==================== camera: every value is a spring ==================== */
const FLY = 1.5, FREE = 0.5
const OVERVIEW = { wide: true, at: [0, 0, -2], d: 402, az: Math.PI + 0.62, pol: 0.92 }
const INTRO = { wide: true, at: [2, 0, 4], d: 405, az: Math.PI + 0.72, pol: 1.0 }
const rig = {
  x: new Spring(0, FLY), y: new Spring(0, FLY), z: new Spring(0, FLY),
  d: new Spring(480, FLY), az: new Spring(INTRO.az - 0.7, FLY), pol: new Spring(0.6, FLY),
  ox: new Spring(0, 0.9), oy: new Spring(0, 0.9), // shifts the picture away from the card
}
const night = new Spring(0, 0.9)
let home = OVERVIEW
const LIMIT = { pol: [0.12, 1.36], d: [30, 420] }

// Portrait screens need to stand further back to fit the same width
const fit = (v = OVERVIEW) => { const a = innerWidth / innerHeight; return a < 1.25 ? Math.pow(1.25 / a, v.wide ? 0.88 : 0.72) : 1 }

function fly(v) {
  home = v
  for (const k of ['x', 'y', 'z', 'd', 'az', 'pol']) rig[k].response = FLY
  const travel = Math.hypot(v.at[0] - rig.x.x, v.at[2] - rig.z.x)
  ;[rig.x.t, rig.y.t, rig.z.t] = v.at
  rig.d.t = v.d * fit(v)
  rig.pol.t = v.pol
  // turn the short way round
  const turn = v.az - rig.az.x
  rig.az.t = rig.az.x + turn - Math.round(turn / (2 * Math.PI)) * 2 * Math.PI
  // a push outwards on long hops, so the path arcs like a real flight
  if (mode === 'stop' && travel > 20) rig.d.v += travel * 2.2
  if (calm.matches) for (const k of ['x', 'y', 'z', 'd', 'az', 'pol']) rig[k].jump(rig[k].t)
  layout()
}
function layout() {
  const open = mode === 'stop'
  if (phone.matches) {
    rig.ox.t = 0
    rig.oy.t = open ? -Math.min(card.offsetHeight, innerHeight * 0.62) / 2 + 20 : mode === 'intro' ? -innerHeight * 0.17 : 0
  } else {
    rig.ox.t = open ? 190 * scale() : mode === 'intro' ? innerWidth * 0.165 : 0
    rig.oy.t = open ? -24 : mode === 'intro' ? -innerHeight * 0.07 : -18
  }
}

/* ==================== scene ==================== */
let gl = null
let pace = null
try { gl = setup3d(canvas, phone.matches); pace = pacer(gl, phone.matches) } catch (e) { console.warn('3D unavailable', e) }

/* ==================== labels ==================== */
const pinEls = STOPS.map((s, i) => {
  const el = document.createElement('div')
  el.className = 'pin off'
  const b = document.createElement('button')
  b.onclick = () => goto(i)
  el.append(b)
  pins.append(el)
  return { el, b, p: new THREE.Vector3(...s.pin), x: 0, y: 0, w: 0, off: true }
})
const V = new THREE.Vector3()
let tick = 0
function placePins() {
  if (mode !== 'overview') return
  for (const p of pinEls) {
    V.copy(p.p).project(gl.camera)
    p.x = (V.x * 0.5 + 0.5) * innerWidth
    p.y = (-V.y * 0.5 + 0.5) * innerHeight
    p.z = V.z
    p.el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`
  }
  if (tick++ % 8) return
  // nearest label wins a spot; the rest step aside until there is room
  const kept = []
  for (const p of [...pinEls].sort((a, b) => a.z - b.z)) {
    const slack = p.off ? 6 : 0 // hysteresis, so labels do not flicker at the edge
    const hit = kept.some((q) => Math.abs(p.x - q.x) < (p.w + q.w) / 2 + slack && Math.abs(p.y - q.y) < 36 + slack)
    const out = p.x < p.w / 2 || p.x > innerWidth - p.w / 2 || p.y < 100 || p.y > innerHeight - 70
    p.off = hit || out
    p.el.classList.toggle('off', p.off)
    if (!p.off) kept.push(p)
  }
}

/* ==================== picking: simple boxes, no mesh raycasts ==================== */
const FOOT = {
  gate: [-54, -64, -24, -52, 5], office: [-45, -49, 43, -36, 13], canteen: [-42, -27, -16, 34, 4.4], hall: [-42, -27, -20, 34, 12.4], field: [-15.6, -25, 25.6, 36, 1],
  playground: [0, -36, 27, -25, 4], classrooms: [28, -35, 41, 38, 15], turf: [45, -56, 65.5, -8, 4], courts: [46, -5, 66, 33.5, 10], tower: [31, 36, 76, 83, 17],
  exam: [48, 84, 99, 135, 9], history: [-41, 40, 35, 55, 12], gym: [-76, 24, -44, 62, 4.3], pool: [-76, 24, -44, 62, 11],
}
const boxes = STOPS.map((s) => { const [a, b, c, d, h] = FOOT[s.id]; return new THREE.Box3(new THREE.Vector3(a, 0, b), new THREE.Vector3(c, h, d)) })
const ray = new THREE.Raycaster(), hit = new THREE.Vector3()
function pick(e) {
  ray.setFromCamera({ x: (e.clientX / innerWidth) * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 }, gl.camera)
  let best = -1, dist = Infinity
  boxes.forEach((b, i) => {
    if (!ray.ray.intersectBox(b, hit)) return
    const d = hit.distanceTo(ray.ray.origin)
    if (d < dist) { dist = d; best = i }
  })
  return best
}

/* ==================== gestures ==================== */
const touches = new Map()
let moved = 0, pinch = 0, vx = 0, vy = 0, last = 0, hot = -1
function setHot(i) {
  if (i === hot) return
  pinEls[hot]?.el.classList.remove('hot')
  pinEls[(hot = i)]?.el.classList.add('hot')
  canvas.classList.toggle('hot', i >= 0)
}
const grabCamera = () => { for (const k of ['az', 'pol', 'd']) { rig[k].response = FREE; rig[k].jump(rig[k].x) } }

canvas.addEventListener('pointerdown', (e) => {
  if (!gl || touches.size >= 2) return
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, { x: e.clientX, y: e.clientY })
  if (touches.size === 1) moved = 0
  pinch = vx = vy = 0
  last = e.timeStamp
})
canvas.addEventListener('pointermove', (e) => {
  if (!gl) return
  const p = touches.get(e.pointerId)
  if (!p) { if (e.pointerType === 'mouse') setHot(mode === 'overview' ? pick(e) : -1); return }
  const dx = e.clientX - p.x, dy = e.clientY - p.y
  if (moved < 6) {
    moved += Math.hypot(dx, dy)
    p.x = e.clientX; p.y = e.clientY
    if (moved < 6) return
    grabCamera()
    canvas.classList.add('drag')
    setHot(-1)
    return
  }
  p.x = e.clientX; p.y = e.clientY
  if (touches.size === 2) {
    const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y)
    if (pinch) rig.d.jump(clamp(rig.d.x * (pinch / d), 24, 400))
    pinch = d
    rig.az.jump(rig.az.x - (dx / innerWidth) * 1.6)
    return
  }
  const k = 3.4 / Math.max(700, innerWidth), dt = Math.max(1, e.timeStamp - last)
  last = e.timeStamp
  rig.az.jump(rig.az.x - dx * k)
  // past the limits the camera follows less and less
  const pol = rig.pol.x, next = pol - dy * k
  rig.pol.jump(next < LIMIT.pol[0] || next > LIMIT.pol[1] ? rubber(next, ...LIMIT.pol, 0.12) : next)
  const mix = Math.min(1, dt / 40)
  vx += ((-dx * k * 1000) / dt - vx) * mix
  vy += ((-dy * k * 1000) / dt - vy) * mix
})
function release(e) {
  if (!touches.delete(e.pointerId)) return
  pinch = 0
  if (touches.size) return
  canvas.classList.remove('drag')
  if (moved < 6) {
    if (e.type !== 'pointerup') return
    const i = pick(e)
    if (i >= 0 && i !== stop) goto(i)
    return
  }
  if (e.timeStamp - last > 80) vx = vy = 0 // held still before letting go
  // keep the finger's speed, and settle where the flick was heading
  rig.az.v = vx
  rig.pol.v = vy
  rig.az.t = rig.az.x + project(vx)
  rig.pol.t = clamp(rig.pol.x + project(vy), ...LIMIT.pol)
  rig.d.t = clamp(rig.d.x, LIMIT.d[0], LIMIT.d[1] * fit())
  if (mode === 'intro') setMode('overview')
}
canvas.addEventListener('pointerup', release)
canvas.addEventListener('pointercancel', release)
canvas.addEventListener('wheel', (e) => {
  e.preventDefault()
  rig.d.response = FREE
  rig.d.t = clamp(rig.d.t * Math.exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1), -120, 120) * (e.ctrlKey ? 0.01 : 0.0016)), LIMIT.d[0], LIMIT.d[1] * fit())
}, { passive: false })

/* ==================== moving between stops ==================== */
function setMode(m) {
  mode = m
  document.body.dataset.mode = m
  card.inert = m !== 'stop'
  sheet.t = m === 'stop' ? 1 : 0
  if (calm.matches) sheet.jump(sheet.t)
  layout()
}
function goto(i, push = true) {
  stop = i
  const s = STOPS[i]
  renderCard(true)
  setMode('stop')
  setHot(-1)
  gl?.campus.open(s.id)
  fly(s.cam)
  markDock()
  if (push) history.replaceState(null, '', '#' + s.id)
}
function overview() {
  stop = -1
  gl?.campus.open(null)
  setMode('overview')
  fly(OVERVIEW)
  markDock()
  history.replaceState(null, '', location.pathname + location.search)
}
const step = (n) => {
  const i = stop + n
  if (i < 0 || i >= STOPS.length) return overview()
  goto(i)
}

/* ==================== card ==================== */
const sheet = new Spring(0, 0.38) // 0 = away, 1 = open
let dragY = null
const el = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }

function renderCard(swap) {
  const s = STOPS[stop]
  if (!s) return
  const kids = [el('h2', { textContent: tr(s.name) }), el('p', { textContent: tr(s.body) })]
  if (s.facts) kids.push(el('dl', {}, ...s.facts.map(([k, v]) => el('div', {}, el('dt', { textContent: tr(k) }), el('dd', { textContent: tr(v) })))))
  if (s.photos?.length) kids.push(el('div', { className: 'photos' }, ...s.photos.map((f, i) => el('img', { src: '/photos/' + f, alt: `${tr(s.name)} ${i + 1}`, loading: 'lazy' }))))
  if (s.action && gl) kids.push(el('button', { className: 'ghost', textContent: tr(s.action.label), onclick: () => gl.campus.play(s.action.id) }))
  if (!gl) kids.push(el('p', { textContent: tr(UI.noGl) }))
  body.replaceChildren(...kids)
  card.scrollTop = 0
  const nxt = STOPS[stop + 1]
  $('#next').textContent = nxt ? `${tr(UI.next)}: ${tr(nxt.name)}` : tr(UI.finish)
  if (swap && sheet.x > 0.3 && !calm.matches)
    body.animate([{ opacity: 0, filter: 'blur(3px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' })
}
function placeCard() {
  const p = sheet.x
  if (phone.matches) {
    card.style.opacity = 1
    card.style.transform = calm.matches && !dragY ? `translateY(${p > 0.5 ? 0 : 110}%)` : `translateY(${((1 - p) * 108).toFixed(2)}%)`
  } else {
    card.style.opacity = clamp(p, 0, 1).toFixed(3)
    card.style.transform = p === 1 ? 'none' : `translateX(${((1 - p) * -28).toFixed(2)}px)`
  }
  card.style.visibility = p < 0.004 && sheet.t === 0 ? 'hidden' : 'visible'
}
// phones: pull the sheet down to put it away
card.addEventListener('pointerdown', (e) => {
  if (!phone.matches || dragY || !e.target.closest('.grab, h2')) return
  card.setPointerCapture(e.pointerId)
  dragY = { id: e.pointerId, y: e.clientY, from: sheet.x, py: e.clientY, pt: e.timeStamp, v: 0 }
})
card.addEventListener('pointermove', (e) => {
  if (dragY?.id !== e.pointerId) return
  const h = card.offsetHeight * 1.08
  const p = dragY.from - (e.clientY - dragY.y) / h
  sheet.jump(rubber(p, 0, 1, 0.12))
  const dt = Math.max(1, e.timeStamp - dragY.pt)
  dragY.v += ((-(e.clientY - dragY.py) / h) * 1000 / dt - dragY.v) * Math.min(1, dt / 40)
  dragY.py = e.clientY; dragY.pt = e.timeStamp
})
const drop = (e) => {
  if (dragY?.id !== e.pointerId) return
  const v = e.timeStamp - dragY.pt > 80 ? 0 : dragY.v
  dragY = null
  sheet.v = v
  if (e.type === 'pointerup' && sheet.x + project(v) < 0.55) overview()
  else sheet.t = 1
}
card.addEventListener('pointerup', drop)
card.addEventListener('pointercancel', drop)

/* ==================== dock ==================== */
function buildDock() {
  const list = el('div', { className: 'list' }, ...STOPS.map((s, i) => el('button', { textContent: tr(s.name), onclick: () => goto(i) })))
  const on = el('div', { className: 'list on', ariaHidden: 'true' }, ...STOPS.map((s) => el('span', { textContent: tr(s.name) })))
  dock.replaceChildren(el('div', { className: 'strip' }, list, on))
}
function markDock() {
  const [list, on] = dock.firstChild.children
  ;[...list.children].forEach((b, i) => (i === stop ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')))
  dock.classList.toggle('none', stop < 0)
  const b = list.children[stop]
  if (!b) return
  on.style.clipPath = `inset(0 ${list.offsetWidth - b.offsetLeft - b.offsetWidth}px 0 ${b.offsetLeft}px round 1.375rem)`
  dock.scrollTo({ left: b.offsetLeft - (dock.clientWidth - b.offsetWidth) / 2, behavior: calm.matches ? 'auto' : 'smooth' })
}

/* ==================== language, night, about ==================== */
function setLang(l) {
  lang = localStorage.lang = l
  document.documentElement.lang = l
  document.title = tr(UI.title)
  document.querySelectorAll('[data-t]').forEach((n) => (n.textContent = tr(UI[n.dataset.t])))
  document.querySelectorAll('[data-label]').forEach((n) => { n.ariaLabel = tr(UI[n.dataset.label]); if (n.matches('button')) n.title = n.ariaLabel })
  document.querySelectorAll('[data-lang]').forEach((n) => n.setAttribute('aria-pressed', n.dataset.lang === l))
  $('#about-body').replaceChildren(...tr(UI.aboutBody).map((t) => el('p', { textContent: t })))
  pinEls.forEach((p, i) => { p.b.textContent = tr(STOPS[i].name) })
  measure()
  buildDock()
  markDock()
  renderCard(false)
}
const measure = () => pinEls.forEach((p) => (p.w = p.b.offsetWidth + 8))
function setNight(on) {
  document.documentElement.classList.toggle('night', on)
  $('#night').setAttribute('aria-pressed', on)
  $('meta[name=theme-color]').content = on ? '#1d1f4d' : '#e6e0f3'
  night.t = on ? 1 : 0
}

document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)))
$('#night').onclick = () => setNight(night.t === 0)
$('#info').onclick = () => $('#about').showModal()
$('#about').addEventListener('click', (e) => { if (e.target === e.currentTarget) e.currentTarget.close() })
$('#start').onclick = () => goto(0)
$('#explore').onclick = $('#close').onclick = overview
$('#prev').onclick = () => step(-1)
$('#next').onclick = () => step(1)
addEventListener('keydown', (e) => {
  if ($('#about').open || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'ArrowRight') mode === 'stop' ? step(1) : goto(0)
  else if (e.key === 'ArrowLeft' && mode === 'stop') step(-1)
  else if (e.key === 'Escape' && mode === 'stop') overview()
})
const fromHash = () => STOPS.findIndex((s) => '#' + s.id === location.hash)
addEventListener('hashchange', () => { const i = fromHash(); if (i >= 0 && i !== stop) goto(i, false) })

/* ==================== run ==================== */
function resize() {
  pace?.size()
  rig.d.t = home.d * fit(home)
  measure()
  markDock()
  layout()
}

let prev = performance.now(), clock = 0
function frame(now) {
  requestAnimationFrame(frame)
  const dt = Math.min(0.05, (now - prev) / 1000)
  pace?.tick(now - prev)
  prev = now
  clock += dt
  if (!dragY) sheet.step(dt)
  placeCard()
  if (!gl) return
  if (mode === 'intro' && !touches.size && !calm.matches) rig.az.t += dt * 0.035
  for (const k in rig) rig[k].step(dt)
  if (Math.abs(night.x - night.t) > 0.001 || clock === dt) light(gl, clamp(night.step(dt), 0, 1))

  const { camera, renderer, scene, campus } = gl
  aim(camera, rig, rig.ox.x, rig.oy.x)
  const room = campus.lids[STOPS[stop]?.id]
  if (room) gl.lamp.position.set(STOPS[stop].cam.at[0], 13, STOPS[stop].cam.at[2])
  gl.lamp.intensity = room ? 62 * clamp(night.x, 0, 1) * clamp(room.s.x, 0, 1) : 0
  campus.still = calm.matches
  if (campus.update(clock, dt)) renderer.shadowMap.needsUpdate = true
  renderer.render(scene, camera)
  placePins()
}

setLang(lang)
resize()
addEventListener('resize', resize)
document.fonts.ready.then(() => { measure(); markDock(); requestAnimationFrame(() => dock.classList.add('ready')) })
const first = fromHash()
if (first >= 0) goto(first, false)
else fly(INTRO)
requestAnimationFrame(frame)
