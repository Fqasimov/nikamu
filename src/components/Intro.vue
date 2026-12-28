<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import { EDGE, easeInOut, FILM_END, FPS, INK, lockup, GROUND, PRESS, SITE_SPEED } from '../film/mark'
import LogoFilm from './LogoFilm.vue'
import Mark from './Mark.vue'
import Word from './Word.vue'

/**
 * The opening. The logo film plays on indigo; then the ground inside the oval clears and the
 * house's film is already running behind it. The oval grows until it is the whole screen,
 * while the name travels down to become the title of the page.
 * Any click, key, wheel or touch goes straight to the opening.
 */
const emit = defineEmits<{ opening: []; done: [] }>()

const CLEAR_MS = 520
const GROW_MS = 1250
const GROW_AT = CLEAR_MS - 80

const W = window.innerWidth
const H = window.innerHeight
const { s, x, y } = lockup(W, H)
const cx = x + 730 * s
const cy = y + 410 * s
const place = `translate(${x} ${y}) scale(${s})`
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const frame = ref(reduce ? FILM_END : 0)
const leaving = ref(false)
const root = useTemplateRef('root')
const paper = useTemplateRef('paper')
const plate = useTemplateRef('plate')
const oval = useTemplateRef('oval')
const word = useTemplateRef('word')
const wordOnGrey = useTemplateRef('wordOnGrey')
const inkClip = useTemplateRef('inkClip')
const greyClip = useTemplateRef('greyClip')

const mix = (a: number, b: number, t: number) => a + (b - a) * t

/** The oval of the logo as a closed path: half-width a, half-height b, corner reach kx, ky. */
function ovalPath(mx: number, my: number, a: number, b: number, kx: number, ky: number) {
  const corner = (sx: number, sy: number, toSide: boolean) => {
    const p = [
      [mx + sx * (a - kx), my + sy * b],
      [mx + sx * (a - kx * 0.43), my + sy * (b - ky * 0.03)],
      [mx + sx * a, my + sy * (b - ky * 0.41)],
      [mx + sx * a, my + sy * (b - ky)],
    ].map(([px, py]) => `${px.toFixed(1)} ${py.toFixed(1)}`)
    if (!toSide) p.reverse()
    return `L${p[0]}C${p[1]} ${p[2]} ${p[3]}`
  }
  return `M${mx} ${my - b}${corner(1, -1, true)}${corner(1, 1, false)}${corner(-1, 1, true)}${corner(-1, -1, false)}Z`
}
const A = 224 * s
const B = 354 * s
const KX = 182 * s
const KY = 212 * s

let raf = 0
let timer = 0
let gone = false

function open() {
  if (leaving.value) return
  cancelAnimationFrame(raf)
  clearTimeout(timer)
  emit('opening')
  const finish = () => !gone && emit('done')

  if (reduce) {
    root.value!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: 'ease', fill: 'forwards' }).finished.then(finish, () => {})
    return
  }

  const hole = (t: number) => {
    const a = mix(A, W / 2 + 2, t)
    const b = mix(B, H / 2 + 2, t)
    const [mx, my] = [mix(cx, W / 2, t), mix(cy, H / 2, t)]
    const round = 1 - t ** 3
    const path = ovalPath(mx, my, a, b, KX * mix(1, a / A, 0.5) * round, KY * mix(1, b / B, 0.5) * round)
    paper.value!.style.clipPath = `path(evenodd, 'M-9 -9H${W + 9}V${H + 9}H-9Z${path}')`
    // The drawn line rides on the edge of the window and thins out as it goes.
    oval.value!.style.transform = `translate(${mx - cx}px, ${my - cy}px) scale(${a / A}, ${b / B})`
    oval.value!.style.opacity = String(Math.max(0, 1 - t / 0.14))
  }
  hole(0)
  leaving.value = true
  plate.value!.animate([{ opacity: 1 }, { opacity: 0 }], { duration: CLEAR_MS, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' })

  // The name goes to where the page keeps it: the same drawing, so the hand-over cannot be seen.
  // Over the grey field it is indigo, as on the page: a second copy, let in as the oval grows.
  const goal = document.querySelector('.hero__name .word')?.getBoundingClientRect()
  if (goal) {
    const dx = x + 57 * s - goal.left
    const dy = y + 857 * s - goal.top
    const timing = { duration: GROW_MS, delay: GROW_AT, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'both' } as const
    for (const el of [word.value!, wordOnGrey.value!]) {
      el.style.cssText = `left:${goal.left}px;top:${goal.top}px;width:${goal.width}px`
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${(1352 * s) / goal.width})` }, { transform: 'translate(0, 0) scale(1)' }], timing)
    }
    const grey = document.querySelector('.hero__grey')!.getBoundingClientRect()
    const edge = grey.width ? grey.left : W
    greyClip.value!.animate([{ clipPath: `inset(0 0 0 ${W}px)` }, { clipPath: `inset(0 0 0 ${edge}px)` }], timing)
    inkClip.value!.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: `inset(0 ${W - edge}px 0 0)` }], timing)
  }

  let start = 0
  const tick = (now: number) => {
    start ||= now
    const t = Math.max(0, (now - start - GROW_AT) / GROW_MS)
    if (t > 0) hole(easeInOut(t))
    if (t < 1) raf = requestAnimationFrame(tick)
    else finish()
  }
  raf = requestAnimationFrame(tick)
}

const EVENTS = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const

onMounted(() => {
  if (reduce) timer = window.setTimeout(open, 1100)
  else {
    let start = 0
    const tick = (now: number) => {
      start ||= now
      frame.value = Math.min(FILM_END, ((now - start) / 1000) * FPS * SITE_SPEED)
      if (frame.value < FILM_END) raf = requestAnimationFrame(tick)
      else timer = window.setTimeout(open, 180)
    }
    raf = requestAnimationFrame(tick)
  }
  EVENTS.forEach((e) => window.addEventListener(e, open, { passive: true }))
})
onBeforeUnmount(() => {
  gone = true
  cancelAnimationFrame(raf)
  clearTimeout(timer)
  EVENTS.forEach((e) => window.removeEventListener(e, open))
})
</script>

<template>
  <div ref="root" class="intro" aria-hidden="true">
    <div ref="paper" class="intro__paper" />
    <LogoFilm v-if="!leaving" :frame="frame" :width="W" :height="H" />
    <!-- What the film leaves behind, in parts that can move. -->
    <div v-show="leaving" class="intro__parts">
      <svg ref="plate" :width="W" :height="H">
        <path :d="ovalPath(cx, cy, A + s, B + s, KX, KY)" :fill="GROUND" />
        <g :transform="`translate(${PRESS.x * s} ${PRESS.y * s}) ${place}`" :fill="EDGE"><Mark part="monogram" /></g>
        <g :transform="place" :fill="INK"><Mark part="monogram" /></g>
      </svg>
      <svg ref="oval" :width="W" :height="H" :fill="INK" :style="{ transformOrigin: `${cx}px ${cy}px` }">
        <g :transform="place"><Mark part="oval" /></g>
      </svg>
      <div ref="inkClip"><div ref="word" class="intro__word"><Word /></div></div>
      <div ref="greyClip" class="intro__grey"><div ref="wordOnGrey" class="intro__word"><Word /></div></div>
    </div>
  </div>
</template>
