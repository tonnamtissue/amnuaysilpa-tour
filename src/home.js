import '@fontsource-variable/anuphan'
import { T, SITE, CHAPTERS, HERO, NIGHT, OPEN_DAY, VISITS, NEWS, YEARS, DIRECTORY } from './school.js'
import { Spring } from './spring.js'

const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s)
const calm = matchMedia('(prefers-reduced-motion: reduce)'), phone = matchMedia('(max-width: 47.99rem)')
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p
const h = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n }

/* ==================== words ==================== */
let lang = 'en'
const tr = (o) => o[lang] ?? o.en
// the Thai site keeps the same pages under th/… and th-section/…
const page = (p) => (p.startsWith('http') ? p : SITE + (lang === 'en' ? p : p.includes('/') ? 'th-' + p : 'th/' + p))
const day = (d, o) => new Date(d + 'T00:00').toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', o)

function setLang(l) {
  lang = l
  try { localStorage.lang = l } catch {}
  document.documentElement.lang = l
  document.title = tr(T.title)
  $$('[data-t]').forEach((n) => (n.textContent = tr(T[n.dataset.t])))
  $$('[data-label]').forEach((n) => (n.ariaLabel = tr(T[n.dataset.label])))
  $$('[data-page]').forEach((n) => (n.href = page(n.dataset.page)))
  $$('[data-lang]').forEach((n) => n.setAttribute('aria-pressed', n.dataset.lang === l))

  CHAPTERS.forEach((c, i) => {
    const title = h('h2', {}, tr(c.name))
    if (c.ages) title.append(' ', h('span', {}, tr(c.ages)))
    chapters[i].replaceChildren(title, h('p', {}, tr(c.body)),
      h('ul', { className: 'more' }, ...c.links.map(([t, p]) => h('li', {}, h('a', { href: page(p) }, tr(t))))),
      h('a', { className: 'ghost look', href: '/tour#' + c.link }, tr(c.look)))
  })

  const o = OPEN_DAY
  $('#openday').replaceChildren(...(new Date() < new Date(o.day + 'T23:59') ? [h('article', { className: 'open' },
    h('time', { dateTime: o.day }, h('b', {}, day(o.day, { day: 'numeric' })), h('span', {}, day(o.day, { month: 'long', year: 'numeric' })), h('span', {}, day(o.day, { weekday: 'long' }))),
    h('div', {}, h('h3', {}, tr(o.name)), h('p', {}, tr(o.body))), h('a', { className: 'primary', href: o.url }, tr(o.cta)))] : []))
  $('#visits').replaceChildren(...VISITS.map((v) => h('article', {}, h('h3', {}, tr(v.name)), h('p', { className: 'when' }, tr(v.when)), h('p', {}, tr(v.body)), h('a', { href: v.url }, tr(v.cta)))))

  const row = ([d, en, enPage, th, thPage]) => h('li', {}, h('a', { href: SITE + (lang === 'th' && thPage ? 'th-news/' + thPage : 'news/' + enPage) },
    h('time', { dateTime: d }, day(d, { day: 'numeric', month: 'short', year: 'numeric' })), h('span', {}, lang === 'th' ? th : en)))
  const wasOpen = $('#articles details')?.open ?? false
  $('#articles').replaceChildren(h('ul', {}, ...NEWS.slice(0, 5).map(row)),
    h('details', { open: wasOpen }, h('summary', {}, tr(T.newsOld)), h('ul', {}, ...NEWS.slice(5).map(row))))

  $('#years ol').replaceChildren(...YEARS.map(([y, t]) => {
    const tick = $('.ruler').children[y - 1926], hot = (on) => () => tick.classList.toggle('hot', on)
    return h('li', { onpointerenter: hot(true), onpointerleave: hot(false) }, h('b', {}, lang === 'th' ? y + 543 : y), tr(t))
  }))
  $('#directory').replaceChildren(...DIRECTORY.map((col) => h('ul', {}, ...col.map(([t, p]) => h('li', {}, p ? h('a', { href: page(p) }, tr(t)) : h('span', {}, tr(t)))))))
}

const chapters = CHAPTERS.map((c) => h('section', { id: c.id }))
$('#chapters').append(...chapters)
$('.ruler').append(...Array.from({ length: 101 }, (_, i) => h('i', { className: YEARS.some(([y]) => y === 1926 + i) ? 'mark' : '' })))
$$('[data-lang]').forEach((b) => (b.onclick = () => setLang(b.dataset.lang)))
$('#menu').onclick = (e) => e.target.closest('a') && $('#menu').hidePopover()
let saved
try { saved = localStorage.lang } catch {}
setLang(saved || (navigator.language.startsWith('th') ? 'th' : 'en'))
// the sections above were empty when the browser first looked for the link's target
if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })

/* ==================== the model follows the page ==================== */
const view = $('#view'), top = $('#top'), sheet = $('.sheet'), end = $('#contact'), note = $('.note')
const FLY = 1.5
const rig = Object.fromEntries(Object.entries({ x: HERO.at[0], y: HERO.at[1], z: HERO.at[2], d: 470, az: HERO.az - 0.5, pol: 0.75 }).map(([k, v]) => [k, new Spring(v, FLY)]))
const night = new Spring(0, 0.9)
let rem = 1, now = null, base = 0, turn = 0

// Where the picture is on screen: p = 0 is the whole window, p = 1 the panel beside the text
function frameAt(p) {
  const W = innerWidth, H = innerHeight, pad = phone.matches ? 0 : 20 * rem
  const to = phone.matches ? { l: 0, t: 0, r: 0, b: H * 0.54 } : { l: W * 0.46, t: 84 * rem, r: pad, b: pad }
  const [l, t, r, b] = ['l', 't', 'r', 'b'].map((k) => to[k] * p)
  return { l, t, r, b, w: W - l - r, h: H - t - b, cx: (l - r) / 2, cy: (t - b) / 2, round: 32 * rem * p }
}
function go(v, area) {
  // stand back far enough for the shape of the space
  const a = area.w / area.h, fit = (innerHeight / area.h) * (a < 1.2 ? (1.2 / a) ** 0.75 : 1) * 0.92
  const aim = v.d * (v.wide ? Math.max(1, (1.5 / (innerWidth / innerHeight)) ** 0.9) : fit)
  if (v !== now) {
    const hop = Math.hypot(v.at[0] - rig.x.x, v.at[2] - rig.z.x), first = !now
    now = v; turn = 0
    ;[rig.x.t, rig.y.t, rig.z.t] = v.at
    rig.pol.t = v.pol
    const by = v.az - rig.az.x
    base = rig.az.x + by - Math.round(by / (2 * Math.PI)) * 2 * Math.PI // the short way round
    if (!v.wide && !first && hop > 20) rig.d.v += hop * 1.8 // rise a little on long hops
  }
  rig.d.t = aim
  rig.az.t = base + turn
}

async function start3d() {
  const { setup3d, light, aim, pacer, scale } = await import('./stage.js')
  const canvas = $('#stage'), gl = setup3d(canvas, phone.matches), { campus, renderer, camera, scene } = gl, pace = pacer(gl, phone.matches)
  const hero = { ...HERO, wide: true }, dusk = { ...NIGHT, wide: true }
  let W = 0, H = 0, prev = performance.now(), clock = 0, lit = -1, away = false
  function size() {
    // phones resize the window whenever the address bar hides; only follow real changes
    if (innerWidth === W && Math.abs(innerHeight - H) < 120 && phone.matches) return
    W = innerWidth; H = innerHeight
    pace.size()
    rem = scale()
  }
  size()
  addEventListener('resize', size)

  function frame(t) {
    requestAnimationFrame(frame)
    const dt = Math.min(0.05, (t - prev) / 1000)
    pace.tick(t - prev)
    prev = t
    const endTop = end.getBoundingClientRect().top, last = endTop < innerHeight
    const covered = !last && sheet.getBoundingClientRect().top < 0
    if (covered || end.getBoundingClientRect().bottom < 0 || document.hidden) return void (away = true)
    clock += dt

    const s = clamp(scrollY / (top.offsetHeight * 0.6)), p = last ? 0 : s * s * (3 - 2 * s), f = frameAt(p)
    view.style.clipPath = p ? `inset(${f.t.toFixed(1)}px ${f.r.toFixed(1)}px ${(f.b + view.offsetHeight - innerHeight).toFixed(1)}px ${f.l.toFixed(1)}px round ${f.round.toFixed(1)}px)` : 'none'
    if (!phone.matches) top.style.opacity = clamp(1.15 - s * 1.9) // gone before the shrinking picture reaches the words
    let i = -1
    if (!last && s > 0.45) {
      const mid = phone.matches ? innerHeight * 0.4 : innerHeight * 0.55
      i = chapters.findLastIndex((c) => c.getBoundingClientRect().top < mid)
      i = Math.max(0, i)
    }
    go(last ? dusk : i < 0 ? hero : CHAPTERS[i].cam, frameAt(1))
    campus.open(CHAPTERS[i]?.open ?? null)
    if (!calm.matches) turn += dt * (now.wide ? 0.03 : 0.018) // never quite still
    night.t = last ? 1 : 0
    // back in view after being covered: be there already instead of flying across the campus
    if (away) night.jump(night.t)
    for (const k in rig) calm.matches || away ? rig[k].jump(rig[k].t) : rig[k].step(dt)
    away = false
    document.documentElement.classList.toggle('dusk', last)
    const n = clamp(night.step(dt))
    if (Math.abs(n - lit) > 0.001) light(gl, (lit = n))
    // the hero model hangs just below the last line of text, whatever the screen or language
    const below = note.offsetTop + note.offsetHeight + (phone.matches ? innerWidth * 0.45 : innerHeight * 0.31) - innerHeight / 2
    const wide = phone.matches ? [0, last ? innerHeight * 0.32 : below] : last ? [innerWidth * 0.27, innerHeight * 0.04] : [0, below]
    aim(camera, rig, mix(wide[0], f.cx, p), mix(wide[1], f.cy, p))
    campus.still = calm.matches
    if (campus.update(clock, dt)) renderer.shadowMap.needsUpdate = true
    renderer.setScissorTest(p > 0) // only draw the part that shows
    renderer.setScissor(f.l, innerHeight - f.t - f.h, f.w, f.h)
    renderer.render(scene, camera)
    canvas.classList.add('on')
  }
  requestAnimationFrame(frame)
}
start3d().catch((e) => { console.warn('3D unavailable', e); document.body.classList.add('flat') })
