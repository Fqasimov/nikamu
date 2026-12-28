<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from 'vue'
import { PIECES } from '../data/pieces'
import { askAbout } from '../lib/contact'
import { lockScroll } from '../lib/scroll'
import CloseView from './CloseView.vue'
import Picture from './Picture.vue'

/** One piece, full screen: its photographs on one side, words and the way to reserve it on the other. */
const dialog = useTemplateRef('dialog')
const scroller = useTemplateRef('scroller')
const index = ref(0)
const closing = ref(false)

function show(i: number) {
  index.value = i
  closing.value = false
  lockScroll(true)
  nextTick(() => {
    dialog.value!.showModal()
    scroller.value!.scrollTop = 0
  })
}
function hide() {
  if (closing.value) return
  closing.value = true
  const ms = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 320
  window.setTimeout(() => {
    dialog.value?.close()
    closing.value = false
    lockScroll(false)
  }, ms)
}
function step(by: number) {
  index.value = (index.value + by + PIECES.length) % PIECES.length
  scroller.value!.scrollTop = 0
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') step(1)
  if (e.key === 'ArrowLeft') step(-1)
}
defineExpose({ show })
</script>

<template>
  <dialog ref="dialog" class="view" :data-closing="closing" aria-labelledby="view-name" data-lenis-prevent @cancel.prevent="hide" @keydown="onKey">
    <div ref="scroller" class="view__scroll">
      <div :key="index" class="view__photos">
        <Picture :photo="PIECES[index].photo" :alt="PIECES[index].alt" sizes="(min-width: 900px) 58vw, 100vw" />
        <CloseView v-for="(c, i) in PIECES[index].close" :key="i" :close="c" />
      </div>
      <div class="view__side">
        <div :key="index" class="view__text">
          <h2 id="view-name" class="name">{{ PIECES[index].name }}</h2>
          <p class="label">{{ PIECES[index].notes }}</p>
          <p>{{ PIECES[index].text }}</p>
          <p class="view__note">Sent worldwide from Baku. Ask us about sizes and price.</p>
        </div>
        <div class="view__act">
          <a class="button" :href="askAbout(PIECES[index].name)" target="_blank" rel="noreferrer">Reserve on WhatsApp</a>
          <div class="view__steps">
            <button type="button" @click="step(-1)">Previous</button>
            <button type="button" @click="step(1)">Next</button>
          </div>
        </div>
      </div>
    </div>
    <button type="button" class="view__close" autofocus @click="hide">Close</button>
  </dialog>
</template>
