<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import Word from '../components/Word.vue'
import { scrollToId } from '../lib/scroll'
import { travel, useReducedMotion, useScroll } from '../lib/view'

/**
 * Three upright fields: indigo, the house's film, grey. The name crosses all three and
 * changes colour over the grey. On a phone the film stands between two bands of indigo.
 * The film starts the moment the opening lets go.
 */
const props = defineProps<{ playing: boolean }>()

const root = useTemplateRef<HTMLElement>('root')
const video = useTemplateRef('video')
const names = new Set<HTMLElement>()
const keep = (el: unknown) => void (el && names.add(el as HTMLElement))
const reduce = useReducedMotion()
const paused = ref(reduce.value)
const onScreen = ref(true)

useScroll(root, travel.leave, (p) => {
  if (reduce.value) return
  names.forEach((n) => (n.style.transform = `translate3d(0, ${p * -90}%, 0)`))
  video.value!.style.transform = `translate3d(0, ${p * 12}%, 0)`
})

// Runs while it is wanted and on screen, and rests otherwise.
function sync() {
  const v = video.value
  if (!v) return
  if (props.playing && !paused.value && onScreen.value) v.play().catch(() => {})
  else v.pause()
}
watch([() => props.playing, paused, onScreen], sync, { flush: 'post' })

let io: IntersectionObserver
onMounted(() => {
  // Vue sets `muted` as an attribute too late for some phones to allow autoplay.
  video.value!.muted = true
  io = new IntersectionObserver(([e]) => (onScreen.value = e.isIntersecting))
  io.observe(root.value!)
  sync()
})
onBeforeUnmount(() => io.disconnect())
</script>

<template>
  <section id="top" ref="root" class="hero" aria-label="nika mu">
    <div class="hero__film">
      <video
        ref="video"
        :src="'film/film-tall.mp4'"
        :poster="'film/poster-tall.webp'"
        muted
        loop
        playsinline
        preload="auto"
        aria-label="A woman in a pale blue jacquard jacket and wide silver trousers, in front of old wooden doors"
      />
    </div>
    <div class="hero__grey" />
    <h1 class="hero__name"><span :ref="keep"><Word title="nika mu" /></span></h1>
    <div class="hero__name hero__name--grey" aria-hidden="true"><span :ref="keep"><Word /></span></div>
    <p class="hero__line">Clothing from Baku, <br />sent worldwide.</p>
    <div class="hero__act">
      <a class="button" href="#collection" @click.prevent="scrollToId('collection')">See the collection</a>
      <button type="button" class="hero__pause" @click="paused = !paused">{{ paused ? 'Play film' : 'Pause film' }}</button>
    </div>
  </section>
</template>
