<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue'
import Picture from '../components/Picture.vue'
import SectionTitle from '../components/SectionTitle.vue'
import { photo } from '../data/photos'
import { askAbout } from '../lib/contact'
import { useReducedMotion } from '../lib/view'

/**
 * The jacquard set from two distances at once: the look on one side of a line, the cloth on
 * the other (after the divider on Saint Aslan). The line follows the mouse, a finger or the
 * arrow keys, easing towards where it is wanted.
 */
const box = useTemplateRef('box')
const reduce = useReducedMotion()
const value = ref(50)
let now = 50
let raf = 0
let last = 0

function tick(t: number) {
  const k = reduce.value ? 1 : 1 - Math.exp(-Math.min(64, t - last) / 90)
  last = t
  now += (value.value - now) * k
  const done = Math.abs(value.value - now) < 0.05
  if (done) now = value.value
  box.value?.style.setProperty('--x', `${now}%`)
  raf = done ? 0 : requestAnimationFrame(tick)
}
function go(v: number) {
  value.value = Math.min(100, Math.max(0, v))
  if (raf) return
  last = performance.now()
  raf = requestAnimationFrame(tick)
}
let held = false
function follow(e: PointerEvent) {
  if (e.pointerType !== 'mouse' && !held) return
  const r = box.value!.getBoundingClientRect()
  go(((e.clientX - r.left) / r.width) * 100)
}
function down(e: PointerEvent) {
  held = true
  follow(e)
}

// Seen for the first time, the line sweeps once, to show that it moves.
let io: IntersectionObserver
const timers: number[] = []
onMounted(() => {
  io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      if (reduce.value) return
      ;[78, 26, 50].forEach((v, i) => timers.push(window.setTimeout(() => !held && go(v), 500 + i * 620)))
    },
    { threshold: 0.6 },
  )
  io.observe(box.value!)
})
onBeforeUnmount(() => {
  io.disconnect()
  timers.forEach(clearTimeout)
  cancelAnimationFrame(raf)
})
</script>

<template>
  <section id="jacquard" class="compare" aria-label="The look and the cloth">
    <SectionTitle text="the look" class="compare__look" />
    <div ref="box" class="compare__box" @pointermove="follow" @pointerdown="down" @pointerup="held = false" @pointercancel="held = false">
      <Picture :photo="photo('film-door')" alt="The jacquard jacket and wide silver trousers in front of a carved wooden door" sizes="(min-width: 900px) 52vh, 100vw" />
      <Picture class="compare__cloth" :photo="photo('film-buttons')" alt="The same jacquard up close: blue flowers and hammered silver buttons" sizes="(min-width: 900px) 52vh, 100vw" />
      <span class="compare__line" aria-hidden="true"><span><svg viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6 1 1 6l5 5M18 1l5 5-5 5" /></svg></span></span>
      <input type="range" min="0" max="100" :value="value" aria-label="Move between the look and the cloth" @input="go(+($event.target as HTMLInputElement).value)" />
    </div>
    <SectionTitle text="the cloth" class="compare__close" />
    <div class="compare__text">
      <h3 class="name">Jacquard Set</h3>
      <p>Blue flowers raised from the cloth, buttons like hammered silver, trousers with room to walk.</p>
      <a class="button" :href="askAbout('Jacquard Set')" target="_blank" rel="noreferrer">Reserve on WhatsApp</a>
    </div>
  </section>
</template>
