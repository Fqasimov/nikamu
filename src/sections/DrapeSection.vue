<script setup lang="ts">
import { useTemplateRef } from 'vue'
import Picture from '../components/Picture.vue'
import { largest } from '../data/photos'
import { DRAPE } from '../data/pieces'
import { easeInOut, easeOut } from '../film/mark'
import { askAbout } from '../lib/contact'
import { part, travel, useMedia, useReducedMotion, useScroll } from '../lib/view'

/**
 * One gown, alone. It is first seen through the oval of the logo; scrolling opens the oval
 * to the whole figure and draws the two halves of its name apart.
 */
const run = useTemplateRef<HTMLElement>('run')
const win = useTemplateRef('win')
const pic = useTemplateRef('pic')
const left = useTemplateRef('left')
const right = useTemplateRef('right')
const text = useTemplateRef('text')
const detail = useTemplateRef('detail')
const wide = useMedia('(min-width: 900px)')
const reduce = useReducedMotion()

useScroll(run, travel.enter, (p) => {
  if (reduce.value) return
  // Mostly the scroll itself, softened at both ends.
  const t = part(p, 0.36, 0.84)
  const o = 1 - (0.5 * t + 0.5 * easeInOut(t))
  win.value!.style.clipPath = `inset(${17 * o}% ${21 * o}% ${27 * o}% ${21 * o}% round ${400 * o}px)`
  pic.value!.style.transform = `scale(${1 + 0.16 * o})`
  // Each half of the name keeps its distance from the oval's edge. On phones it sits above.
  const apart = wide.value ? win.value!.offsetWidth * 0.19 * o : 0
  left.value!.style.transform = `translate3d(${apart}px, 0, 0)`
  right.value!.style.transform = `translate3d(${-apart}px, 0, 0)`
  const seen = easeOut(part(p, 0.76, 0.96))
  text.value!.style.opacity = detail.value!.style.opacity = String(seen)
  text.value!.style.transform = `translate3d(0, ${28 * (1 - seen)}px, 0)`
  detail.value!.style.clipPath = `inset(${20 * (1 - seen)}% ${20 * (1 - seen)}% round 400px)`
})
</script>

<template>
  <section id="drape" class="drape" data-ground="indigo" aria-labelledby="drape-title">
    <div ref="run" class="drape__run">
      <div class="drape__stage">
        <h2 id="drape-title" class="drape__name"><span ref="left">Champagne</span>{{ ' ' }}<span ref="right">Drape</span></h2>
        <div ref="win" class="drape__window">
          <div ref="pic"><Picture :photo="DRAPE.photo" :alt="DRAPE.alt" sizes="(min-width: 900px) 57vh, 100vw" /></div>
        </div>
        <div ref="text" class="drape__text">
          <p>{{ DRAPE.text }}</p>
          <a class="link" :href="askAbout(DRAPE.name)" target="_blank" rel="noreferrer">Ask about this piece</a>
        </div>
        <div ref="detail" class="drape__detail" aria-hidden="true"><img :src="largest(DRAPE.photo)" alt="" loading="lazy" /></div>
      </div>
    </div>
  </section>
</template>
