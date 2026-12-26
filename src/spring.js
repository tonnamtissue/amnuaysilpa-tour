// Critically damped spring, solved exactly: stable at any frame rate, and it
// keeps its velocity when the target changes, so motion can always be redirected.
export class Spring {
  constructor(x = 0, response = 0.4) {
    this.x = this.t = x
    this.v = 0
    this.response = response
  }
  step(dt) {
    const w = (2 * Math.PI) / this.response
    const d = this.x - this.t
    const k = (this.v + w * d) * dt
    const e = Math.exp(-w * dt)
    this.v = (this.v - w * k) * e
    this.x = this.t + (d + k) * e
    return this.x
  }
  jump(x) {
    this.x = this.t = x
    this.v = 0
  }
}

// Where a flick would come to rest (Apple's exponential-decay projection).
export const project = (v, rate = 0.99) => ((v / 1000) * rate) / (1 - rate)

// Resistance past a limit: the further you pull, the less it follows.
export const rubber = (x, min, max, give) => {
  const past = x < min ? x - min : x > max ? x - max : 0
  return past ? x - past + (past * give) / (give + Math.abs(past)) : x
}

// `npm test`
if (globalThis.process?.argv[1]?.endsWith('spring.js')) {
  const ok = (c, m) => { if (!c) throw new Error(m) }
  const s = new Spring(0, 0.4)
  s.t = 10
  let peak = 0
  for (let i = 0; i < 120; i++) peak = Math.max(peak, s.step(1 / 60))
  ok(Math.abs(s.x - 10) < 1e-3, 'settles on target')
  ok(peak <= 10 + 1e-6, 'never overshoots from rest')
  const a = new Spring(0, 0.4), b = new Spring(0, 0.4)
  a.t = b.t = 1
  a.step(0.1)
  for (let i = 0; i < 10; i++) b.step(0.01)
  ok(Math.abs(a.x - b.x) < 1e-9, 'frame-rate independent')
  ok(rubber(5, 0, 10, 3) === 5 && rubber(1000, 0, 10, 3) < 13, 'rubber band is bounded')
  console.log('spring ok')
}
