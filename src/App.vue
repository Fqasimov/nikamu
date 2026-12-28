<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watchEffect } from 'vue'
import Intro from './components/Intro.vue'
import SiteHeader from './components/SiteHeader.vue'
import { startSmoothScroll } from './lib/scroll'
import { watchGround, watchReveals } from './lib/view'
import BoardSection from './sections/BoardSection.vue'
import DrapeSection from './sections/DrapeSection.vue'
import HeroSection from './sections/HeroSection.vue'
import HouseSection from './sections/HouseSection.vue'
import JacquardSection from './sections/JacquardSection.vue'
import OrderSection from './sections/OrderSection.vue'
import PiecesSection from './sections/PiecesSection.vue'

const KEY = 'nika-mu:intro-seen'

/** Once per visit: a reload in the same tab goes straight to the page. ?nointro skips it too. */
function seen() {
  try {
    return sessionStorage.getItem(KEY) === '1' || new URLSearchParams(location.search).has('nointro')
  } catch {
    return false
  }
}

const phase = ref<'intro' | 'opening' | 'open'>(seen() ? 'open' : 'intro')

function done() {
  phase.value = 'open'
  try {
    sessionStorage.setItem(KEY, '1')
  } catch {
    // Private mode: the opening plays again next time.
  }
}

watchEffect(() => {
  document.documentElement.classList.toggle('is-intro', phase.value !== 'open')
  document.documentElement.dataset.phase = phase.value
})

let stop = () => {}
let rescue = 0
onMounted(() => {
  stop = startSmoothScroll()
  watchGround()
  watchReveals()
  // Whatever happens to the opening, the site opens: nobody is left in front of blank paper.
  if (phase.value !== 'open') rescue = window.setTimeout(done, 9000)
})
onBeforeUnmount(() => {
  stop()
  clearTimeout(rescue)
})
</script>

<template>
  <Intro v-if="phase !== 'open'" @opening="phase = 'opening'" @done="done" />
  <a class="skip-link" href="#pieces">Skip to the pieces</a>
  <SiteHeader />
  <main>
    <HeroSection :playing="phase !== 'intro'" />
    <HouseSection />
    <DrapeSection />
    <PiecesSection />
    <JacquardSection />
    <OrderSection />
  </main>
  <BoardSection />
</template>
