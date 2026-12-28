<script setup lang="ts">
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { largest } from '../data/photos'
import type { Piece } from '../data/pieces'
import { useReducedMotion } from '../lib/view'
import Picture from './Picture.vue'

/**
 * A photograph with an oval glass (the shape of the logo) over it. At rest the glass sits on
 * the edge of the picture and shows a chosen detail; with a mouse it follows the pointer and
 * magnifies the cloth beneath, and with a finger it goes to where the picture is tapped.
 */
const props = defineProps<{ piece: Piece; sizes: string }>()
const ZOOM = 2.3

const box = useTemplateRef('box')
const glass = useTemplateRef('glass')
const img = useTemplateRef('img')
const reduce = useReducedMotion()

const { at, on } = props.piece.glass
const rest = { x: at[0], y: at[1], u: on[0], v: on[1] }
let now = { ...rest }
let goal = { ...rest }
let [w, h, gw, gh] = [0, 0, 0, 0]
/** How far the glass may go before it leaves the screen, across the box in pixels. */
let [min, max] = [0, 0]
let raf = 0

function draw() {
  if (!glass.value || !img.value) return
  const x = Math.min(max, Math.max(min, now.x * w))
  glass.value.style.transform = `translate3d(${x - gw / 2}px, ${now.y * h - gh / 2}px, 0)`
  img.value.style.transform = `translate3d(${gw / 2 - now.u * w * ZOOM}px, ${gh / 2 - now.v * h * ZOOM}px, 0)`
}

function go(to: typeof rest) {
  goal = to
  if (raf) return
  let last = performance.now()
  const tick = (t: number) => {
    // The same feel at any refresh rate.
    const k = reduce.value ? 1 : 1 - Math.exp(-Math.max(0, t - last) / 95)
    last = t
    let far = 0
    for (const key of ['x', 'y', 'u', 'v'] as const) {
      const d = goal[key] - now[key]
      now[key] += d * k
      far = Math.max(far, Math.abs(d))
    }
    if (far < 0.0005) now = { ...goal }
    draw()
    raf = far < 0.0005 ? 0 : requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)
}

function look(e: PointerEvent) {
  const r = box.value!.getBoundingClientRect()
  const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))
  const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))
  go({ x, y, u: x, v: y })
}
const mouse = (e: PointerEvent) => e.pointerType === 'mouse'
const tap = (e: MouseEvent) => !mouse(e as PointerEvent) && look(e as PointerEvent)

let ro: ResizeObserver
onMounted(() => {
  ro = new ResizeObserver(() => {
    ;[w, h] = [box.value!.clientWidth, box.value!.clientHeight]
    ;[gw, gh] = [glass.value!.offsetWidth, glass.value!.offsetHeight]
    const { left } = box.value!.getBoundingClientRect()
    min = gw / 2 + 12 - left
    max = document.documentElement.clientWidth - left - gw / 2 - 12
    img.value!.style.width = `${w * ZOOM}px`
    draw()
  })
  ro.observe(box.value!)
})
onBeforeUnmount(() => {
  ro.disconnect()
  cancelAnimationFrame(raf)
})
</script>

<template>
  <div
    ref="box"
    class="glass-box"
    :style="{ aspectRatio: `${piece.photo.width} / ${piece.photo.height}` }"
    @pointermove="mouse($event) && look($event)"
    @pointerleave="mouse($event) && go({ ...rest })"
    @click="tap"
  >
    <Picture :photo="piece.photo" :alt="piece.alt" :sizes="sizes" reveal />
    <div ref="glass" class="glass" aria-hidden="true">
      <img ref="img" :src="largest(piece.photo)" alt="" loading="lazy" decoding="async" draggable="false" />
    </div>
  </div>
</template>
