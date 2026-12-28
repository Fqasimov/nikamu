<script setup lang="ts">
import { useTemplateRef } from 'vue'
import Picture from '../components/Picture.vue'
import { photo } from '../data/photos'
import { travel, useReducedMotion, useScroll } from '../lib/view'

/** What the house is: one sentence between two photographs that drift at their own pace. */
const root = useTemplateRef<HTMLElement>('root')
const left = useTemplateRef('left')
const right = useTemplateRef('right')
const reduce = useReducedMotion()

useScroll(root, travel.across, (p) => {
  if (reduce.value) return
  left.value!.style.transform = `translate3d(0, ${(0.5 - p) * 26}%, 0)`
  right.value!.style.transform = `translate3d(0, ${(0.5 - p) * -22}%, 0)`
})
</script>

<template>
  <section ref="root" class="house" aria-label="The house">
    <div ref="left" class="house__left">
      <Picture :photo="photo('film-street')" alt="The jacquard set worn on a stone street" sizes="(min-width: 900px) 22vw, 46vw" reveal />
    </div>
    <div class="house__text">
      <p class="house__say">Long, easy shapes in cloth that does the talking.</p>
      <p>nika mu is Nigar’s house in Baku. Velvet, lace, jacquard and sequins, cut simply. From across the room you see the line; up close you see everything else.</p>
    </div>
    <div ref="right" class="house__right">
      <Picture :photo="photo('film-hands')" alt="A hand on the front of the jacquard jacket" sizes="(min-width: 900px) 18vw, 38vw" reveal />
    </div>
  </section>
</template>
