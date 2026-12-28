<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { travel, useReducedMotion, useScroll } from '../lib/view'

/** What the house is, beside its own embossed card, which turns to face you as you scroll. */
const TEXT =
  'nika mu is Nigar’s house in Baku. Long, easy shapes in cloth that does the talking: velvet, lace, jacquard, sequins. From across the room you see the line. Up close you see everything else.'
const words = TEXT.split(' ')

const text = useTemplateRef<HTMLElement>('text')
const lit = useTemplateRef<HTMLElement[]>('lit')
const plaque = useTemplateRef<HTMLElement>('plaque')
const card = useTemplateRef('card')
const reduce = useReducedMotion()

// The statement comes up word by word as it is read down the page.
useScroll(
  text,
  (r, vh) => (vh * 0.88 - r.top) / (r.height + vh * 0.36),
  (p) => {
    const n = words.length
    lit.value!.forEach((w, i) => (w.style.opacity = reduce.value ? '1' : String(0.16 + 0.84 * Math.min(1, Math.max(0, (p * (n + 3) - i) / 3)))))
  },
)
useScroll(plaque, travel.across, (p) => {
  if (reduce.value) return
  const t = (0.5 - p) * 2
  card.value!.style.transform = `rotateY(${(-46 * t).toFixed(2)}deg) rotateX(${(14 * t).toFixed(2)}deg)`
})
</script>

<template>
  <section class="house" data-ground="plaster" aria-label="The house">
    <p ref="text" class="house__text">
      <span class="sr-only">{{ TEXT }}</span>
      <span aria-hidden="true"><template v-for="(w, i) in words" :key="i"><span ref="lit">{{ w }}</span>{{ ' ' }}</template></span>
    </p>
    <div ref="plaque" class="plaque">
      <img ref="card" :src="'plaque.webp'" alt="The nika mu logo pressed into pale card, among embossed flowers" width="786" height="790" />
    </div>
  </section>
</template>
