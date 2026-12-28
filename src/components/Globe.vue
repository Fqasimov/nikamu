<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { LAND_DOTS } from '../data/globe-dots'
import { useReducedMotion } from '../lib/view'

/**
 * A dotted globe with Baku at its heart (after the one on Saint Aslan). It turns slowly;
 * lines leave Baku in every direction, one after another. Drag to turn it.
 */
const INK = '#232150'
/** Sky blue, a little deeper than elsewhere, so a thin line of it holds on grey. */
const SKY = '#69aeea'
const BAKU = [49.87, 40.41] as const
/** Where the lines land. Directions, not claims about customers, so they carry no names. */
const ENDS = [
  [2.35, 48.86], [-0.13, 51.5], [55.27, 25.2], [28.98, 41.01], [77.2, 28.6], [103.8, 1.35], [139.7, 35.7],
  [-74, 40.7], [-118.2, 34], [31.2, 30], [-46.6, -23.5], [151.2, -33.9], [18.4, -33.9],
] as const
const RAD = Math.PI / 180
const canvas = useTemplateRef('canvas')
const reduce = useReducedMotion()

const N = LAND_DOTS.length / 2
const lonOf = new Float32Array(N)
const sinLat = new Float32Array(N)
const cosLat = new Float32Array(N)
for (let i = 0; i < N; i++) {
  const lat = (LAND_DOTS[i * 2 + 1] / 10) * RAD
  lonOf[i] = (LAND_DOTS[i * 2] / 10) * RAD
  sinLat[i] = Math.sin(lat)
  cosLat[i] = Math.cos(lat)
}

type Vec = [number, number, number]
const vec = ([lon, lat]: readonly [number, number]): Vec => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)]
const home = vec(BAKU)
const STEPS = 48
/** Every line as points lifted off the sphere, worked out once. */
const lines = ENDS.map((e) => {
  const to = vec(e)
  const d = Math.acos(home[0] * to[0] + home[1] * to[1] + home[2] * to[2])
  return Array.from({ length: STEPS + 1 }, (_, i): Vec => {
    const t = i / STEPS
    const a = Math.sin((1 - t) * d) / Math.sin(d)
    const b = Math.sin(t * d) / Math.sin(d)
    const lift = 1 + Math.sin(t * Math.PI) * Math.min(0.17, d * 0.12)
    return [0, 1, 2].map((k) => (a * home[k] + b * to[k]) * lift) as Vec
  })
})

let raf = 0
let io: IntersectionObserver
let ro: ResizeObserver
let turn = 0
let tilt = 24
let drag: { x: number; y: number; turn: number; tilt: number } | null = null

function down(e: PointerEvent) {
  drag = { x: e.clientX, y: e.clientY, turn, tilt }
  canvas.value!.setPointerCapture(e.pointerId)
}
function move(e: PointerEvent) {
  if (!drag) return
  turn = drag.turn - (e.clientX - drag.x) * 0.3
  if (e.pointerType === 'mouse') tilt = Math.max(-50, Math.min(60, drag.tilt + (e.clientY - drag.y) * 0.3))
}

onMounted(() => {
  const el = canvas.value!
  const ctx = el.getContext('2d')!
  let [w, h, dpr] = [0, 0, 1]
  let last = 0
  let clock = 0

  function draw(now: number) {
    const dt = Math.min(64, now - (last || now)) / 1000
    last = now
    clock += dt
    if (!drag && !reduce.value) turn += dt * 4
    const R = Math.min(w, h) * 0.42
    const l0 = (BAKU[0] - 12 + turn) * RAD
    const [sp, cp] = [Math.sin(tilt * RAD), Math.cos(tilt * RAD)]
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    ctx.translate(w / 2, h / 2)

    ctx.strokeStyle = ctx.fillStyle = INK
    ctx.globalAlpha = 0.35
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.arc(0, 0, R, 0, Math.PI * 2)
    ctx.stroke()

    // Dots shrink and fade towards the rim, which is what makes it round.
    const size = Math.max(0.9, R / 230)
    for (let i = 0; i < N; i++) {
      const l = lonOf[i] - l0
      const c = Math.cos(l)
      const z = sp * sinLat[i] + cp * cosLat[i] * c
      if (z < 0.03) continue
      const r = size * (0.5 + z * 0.7)
      ctx.globalAlpha = 0.25 + z * 0.6
      ctx.fillRect(R * cosLat[i] * Math.sin(l) - r, -R * (cp * sinLat[i] - sp * cosLat[i] * c) - r, r * 2, r * 2)
    }

    const [cl, sl] = [Math.cos(l0), Math.sin(l0)]
    const at = ([x, y, z]: Vec) => {
      const f = x * cl + y * sl
      return [R * (y * cl - x * sl), -R * (cp * z - sp * f), sp * z + cp * f]
    }
    ctx.globalAlpha = 1
    ctx.lineWidth = 1.8
    ctx.strokeStyle = ctx.fillStyle = SKY
    lines.forEach((line, i) => {
      // Each line is drawn, stays, and lets go from its start, a beat after the one before.
      const t = reduce.value ? 0.5 : (clock * 0.16 + i / lines.length) % 1
      const head = Math.min(1, t / 0.35)
      const tail = Math.max(0, (t - 0.62) / 0.38)
      const [from, to] = [Math.round(tail * STEPS), Math.round((1 - (1 - head) ** 3) * STEPS)]
      // A line fades as either of its ends turns away, so no loose piece hangs over the rim.
      ctx.globalAlpha = Math.max(0, Math.min(1, Math.min(at(line[0])[2], at(line[STEPS])[2]) * 6))
      if (!ctx.globalAlpha) return
      ctx.beginPath()
      let on = false
      for (let k = from; k <= to; k++) {
        const [x, y, z] = at(line[k])
        // Gone once it passes over the rim to the far side.
        if (z < 0) on = false
        else if (on) ctx.lineTo(x, y)
        else {
          ctx.moveTo(x, y)
          on = true
        }
      }
      ctx.stroke()
      if (on && to === STEPS && tail < 1) {
        const [x, y] = at(line[STEPS])
        ctx.fillRect(x - 2.5, y - 2.5, 5, 5)
      }
    })

    ctx.globalAlpha = 1
    ctx.fillStyle = INK
    const [bx, by, bz] = at(home)
    if (bz > 0) {
      ctx.beginPath()
      ctx.arc(bx, by, 5, 0, Math.PI * 2)
      ctx.fill()
      ctx.font = `500 ${w < 500 ? 13 : 15}px "Mona Sans Variable", sans-serif`
      ctx.fillStyle = '#f5f6fa'
      const tw = ctx.measureText('Baku').width
      ctx.fillStyle = INK
      ctx.fillRect(bx + 12, by - 13, tw + 18, 26)
      ctx.fillStyle = '#f5f6fa'
      ctx.textBaseline = 'middle'
      ctx.fillText('Baku', bx + 21, by + 1)
    }
  }
  const loop = (now: number) => {
    draw(now)
    raf = requestAnimationFrame(loop)
  }
  ro = new ResizeObserver(() => {
    dpr = Math.min(window.devicePixelRatio || 1, 2)
    ;[w, h] = [el.clientWidth, el.clientHeight]
    ;[el.width, el.height] = [Math.round(w * dpr), Math.round(h * dpr)]
    draw(last || performance.now())
  })
  ro.observe(el)
  // Runs only while it can be seen.
  io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf)
    last = 0
    if (e.isIntersecting) raf = requestAnimationFrame(loop)
  })
  io.observe(el)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
  io.disconnect()
  ro.disconnect()
})
</script>

<template>
  <canvas ref="canvas" class="globe" role="img" aria-label="A globe with lines leaving Baku in every direction" @pointerdown="down" @pointermove="move" @pointerup="drag = null" @pointercancel="drag = null" />
</template>
