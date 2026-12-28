<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import Word from '../components/Word.vue'
import { scrollToId } from '../lib/scroll'
import { travel, useMedia, useReducedMotion, useScroll } from '../lib/view'

/**
 * The house's film, full screen: one frame on a phone, three side by side on a wide screen
 * (the same reel, each panel a third further on). It starts the moment the opening lets go.
 */
const props = defineProps<{ playing: boolean }>()

const root = useTemplateRef<HTMLElement>('root')
const film = useTemplateRef('film')
const name = useTemplateRef('name')
const video = useTemplateRef('video')
const tall = useMedia('(max-aspect-ratio: 1/1)')
const reduce = useReducedMotion()
const paused = ref(reduce.value)
const onScreen = ref(true)

useScroll(root, travel.leave, (p) => {
  if (reduce.value) return
  film.value!.style.transform = `translate3d(0, ${p * 16}%, 0)`
  name.value!.style.transform = `translate3d(0, ${p * -45}%, 0)`
})

// Runs while it is wanted and on screen, and rests otherwise.
function sync() {
  const v = video.value
  if (!v) return
  if (props.playing && !paused.value && onScreen.value) v.play().catch(() => {})
  else v.pause()
}
watch([() => props.playing, paused, onScreen, tall], sync, { flush: 'post' })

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
  <section id="top" ref="root" class="hero" data-ground="film" aria-label="nika mu">
    <div ref="film" class="hero__film">
      <video
        ref="video"
        :src="tall ? 'film/film-tall.mp4' : 'film/film-wide.mp4'"
        :poster="tall ? 'film/poster-tall.webp' : 'film/poster-wide.webp'"
        muted
        loop
        playsinline
        preload="auto"
        aria-label="A woman in a pale blue jacquard jacket and wide silver trousers, in front of old wooden doors"
      />
    </div>
    <h1 ref="name" class="hero__name"><Word title="nika mu" /></h1>
    <div class="hero__foot">
      <p>Clothing from Baku, sent worldwide.</p>
      <a class="button" href="#drape" @click.prevent="scrollToId('drape')">See the pieces</a>
      <button type="button" class="hero__pause" @click="paused = !paused">{{ paused ? 'Play film' : 'Pause film' }}</button>
    </div>
  </section>
</template>
