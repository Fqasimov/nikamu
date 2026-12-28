<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import Picture from '../components/Picture.vue'
import { JACQUARD, STILLS } from '../data/pieces'
import { askAbout } from '../lib/contact'
import { travel, useMedia, useReducedMotion, useScroll } from '../lib/view'

/**
 * The set from the film, frame by frame: a strip that runs sideways as the page scrolls.
 * On phones, and with reduced motion, the title stands above an ordinary strip to swipe.
 */
const run = useTemplateRef<HTMLElement>('run')
const strip = useTemplateRef('strip')
const wide = useMedia('(min-width: 900px)')
const reduce = useReducedMotion()
const pinned = computed(() => wide.value && !reduce.value)
const distance = ref(0)

const redraw = useScroll(run, travel.pinned, (p) => {
  strip.value!.style.transform = pinned.value ? `translate3d(${-p * distance.value}px, 0, 0)` : ''
})
const measure = () => {
  distance.value = Math.max(0, strip.value!.scrollWidth - document.documentElement.clientWidth)
}
watch([pinned, distance], redraw, { flush: 'post' })

let ro: ResizeObserver
onMounted(() => {
  measure()
  ro = new ResizeObserver(measure)
  ro.observe(strip.value!)
})
onBeforeUnmount(() => ro.disconnect())
</script>

<template>
  <section id="jacquard" class="jacquard" data-ground="pale" aria-labelledby="jacquard-title">
    <div ref="run" class="strip" :data-pinned="pinned" :style="pinned ? { height: `calc(100vh + ${distance}px)` } : undefined">
      <div class="strip__stage">
        <div ref="strip" class="strip__track">
          <div class="strip__intro">
            <h2 id="jacquard-title" class="title">Jacquard<br />Set</h2>
            <p>The jacket and trousers from the film, one frame at a time.</p>
            <a class="link" :href="askAbout(JACQUARD)" target="_blank" rel="noreferrer">Ask about this set</a>
          </div>
          <div class="strip__frames" :tabindex="pinned ? undefined : 0" :role="pinned ? undefined : 'region'" :aria-label="pinned ? undefined : 'Frames of the Jacquard Set, scroll sideways'">
          <figure v-for="s in STILLS" :key="s.photo.name" class="still">
            <Picture :photo="s.photo" :alt="s.alt" sizes="(min-width: 900px) 40vh, 80vw" />
            <figcaption>{{ s.line }}</figcaption>
          </figure>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
